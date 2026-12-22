"""VOICE Portal Wi-Fi: portal de captura do UniFi servido pelo Home Assistant.

O UniFi (External Portal Server) manda o visitante para
http://<IP do HA>/guest/s/<site>/?id=<MAC>&ap=..&ssid=..&url=..
Esta integracao entrega a pagina da VOICE nesse endereco e, quando o
visitante toca em "Acessar o Wi-Fi", chama a API Integration do UniFi
para liberar aquele aparelho (AUTHORIZE_GUEST_ACCESS).

configuration.yaml:
  voice_portal:
    unifi_host: 192.168.2.1            # console UniFi (UCG Ultra)
    api_key: !secret unifi_portal_api_key
    tempo_minutos: 240                 # opcional (0 = sem limite)
    redes_permitidas:                  # SO estas redes locais veem o portal
      - 192.168.2.0/24                 # (colocar a sub-rede dos visitantes)
    apos_conectar: https://monocard.me/voice-ambientes-inteligentes  # opcional
"""
from __future__ import annotations

import asyncio
from ipaddress import ip_address, ip_network
import logging
import re
import time
from pathlib import Path
from urllib.parse import quote

import voluptuous as vol
from aiohttp import web

from homeassistant.components.http import HomeAssistantView
from homeassistant.core import HomeAssistant
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.network import is_cloud_connection
from homeassistant.helpers.typing import ConfigType

_LOGGER = logging.getLogger(__name__)
DOMAIN = "voice_portal"
EVENT = "voice_portal_conexao"

CONFIG_SCHEMA = vol.Schema(
    {
        DOMAIN: vol.Schema(
            {
                vol.Required("unifi_host"): cv.string,
                vol.Required("api_key"): cv.string,
                vol.Optional("site", default=""): cv.string,
                vol.Optional("tempo_minutos", default=240): vol.All(int, vol.Range(min=0)),
                vol.Optional("apos_conectar", default=""): cv.string,
                vol.Optional(
                    "redes_permitidas", default=["192.168.0.0/16", "10.0.0.0/8"]
                ): vol.All(cv.ensure_list, [vol.All(cv.string, ip_network)]),
            }
        )
    },
    extra=vol.ALLOW_EXTRA,
)

MAC_RE = re.compile(r"^([0-9a-f]{2}:){5}[0-9a-f]{2}$")
PAGINA = Path(__file__).parent / "portal" / "index.html"
PROXY_HEADERS = ("X-Forwarded-For", "X-Real-IP", "Forwarded", "CF-Connecting-IP")


def acesso_local(hass: HomeAssistant, request: web.Request, redes: list) -> bool:
    """SO aceita quem esta na rede local, nunca acesso remoto.

    Recusa: Nabu Casa (nuvem), qualquer proxy/tunel (cabecalhos de
    encaminhamento), loopback e IPs fora das redes permitidas.
    """
    if is_cloud_connection(hass):
        return False
    if any(h in request.headers for h in PROXY_HEADERS):
        return False
    try:
        ip = ip_address(request.remote or "")
    except ValueError:
        return False
    if ip.is_loopback:
        return False
    return any(ip in rede for rede in redes)


def bloqueado() -> web.Response:
    return web.Response(status=404, text="Not Found")


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    conf = config[DOMAIN]
    html = await hass.async_add_executor_job(PAGINA.read_text, "utf-8")
    api = UnifiApi(hass, conf)
    redes = conf["redes_permitidas"]
    hass.http.register_view(PaginaView(hass, html, conf["apos_conectar"], redes))
    hass.http.register_view(ConectarView(hass, api, redes))
    _LOGGER.info("VOICE Portal Wi-Fi ativo em /guest/s/<site>/")
    return True


class UnifiApi:
    """Cliente minimo da API Integration do UniFi Network."""

    def __init__(self, hass: HomeAssistant, conf: dict) -> None:
        self._session = async_get_clientsession(hass, verify_ssl=False)  # UCG usa certificado proprio
        self._base = f"https://{conf['unifi_host']}/proxy/network/integration/v1"
        self._headers = {"X-API-KEY": conf["api_key"], "Accept": "application/json"}
        self._site_nome = conf["site"]
        self._tempo = conf["tempo_minutos"]
        self._site_id: str | None = None

    async def _get(self, path: str) -> dict:
        async with self._session.get(self._base + path, headers=self._headers, timeout=10) as r:
            r.raise_for_status()
            return await r.json()

    async def _site(self) -> str:
        if self._site_id:
            return self._site_id
        sites = (await self._get("/sites")).get("data", [])
        if not sites:
            raise RuntimeError("Nenhum site retornado pelo UniFi")
        escolhido = sites[0]
        if self._site_nome:
            for s in sites:
                if self._site_nome in (s.get("name"), s.get("internalReference"), s.get("id")):
                    escolhido = s
        self._site_id = escolhido["id"]
        return self._site_id

    async def autorizar(self, mac: str) -> None:
        site = await self._site()
        filtro = quote(f"macAddress.eq('{mac}')")
        clientes = (await self._get(f"/sites/{site}/clients?filter={filtro}")).get("data", [])
        if not clientes:
            raise LookupError(f"Aparelho {mac} nao encontrado no UniFi")
        corpo = {"action": "AUTHORIZE_GUEST_ACCESS"}
        if self._tempo:
            corpo["timeLimitMinutes"] = self._tempo
        url = f"{self._base}/sites/{site}/clients/{clientes[0]['id']}/actions"
        async with self._session.post(url, headers=self._headers, json=corpo, timeout=10) as r:
            if r.status >= 400:
                raise RuntimeError(f"UniFi recusou ({r.status}): {await r.text()}")


class PaginaView(HomeAssistantView):
    """Entrega a pagina do portal (sem login)."""

    url = "/guest/s/{site}/"
    extra_urls = ["/guest/s/{site}", "/voice-portal"]
    name = "voice_portal:pagina"
    requires_auth = False

    def __init__(self, hass: HomeAssistant, html: str, apos: str, redes: list) -> None:
        self._hass = hass
        self._redes = redes
        self._html = html.replace("{{APOS_CONECTAR}}", apos)

    async def get(self, request: web.Request, site: str | None = None) -> web.Response:
        if not acesso_local(self._hass, request, self._redes):
            return bloqueado()
        return web.Response(
            text=self._html,
            content_type="text/html",
            headers={"Cache-Control": "no-store"},
        )


class ConectarView(HomeAssistantView):
    """Recebe o toque no botao e libera o aparelho no UniFi."""

    url = "/api/voice_portal/conectar"
    name = "api:voice_portal:conectar"
    requires_auth = False

    def __init__(self, hass: HomeAssistant, api: UnifiApi, redes: list) -> None:
        self._hass = hass
        self._api = api
        self._redes = redes
        self._ultimo: dict[str, float] = {}
        self._lock = asyncio.Lock()

    async def post(self, request: web.Request) -> web.Response:
        if not acesso_local(self._hass, request, self._redes):
            _LOGGER.warning("Portal: pedido recusado de fora da rede local (%s)", request.remote)
            return bloqueado()
        try:
            dados = await request.json()
        except ValueError:
            return self.json({"ok": False, "erro": "pedido invalido"}, 400)
        mac = str(dados.get("id", "")).strip().lower().replace("-", ":")
        if not MAC_RE.match(mac):
            return self.json({"ok": False, "erro": "aparelho nao identificado"}, 400)

        async with self._lock:  # evita rajadas do mesmo aparelho
            agora = time.monotonic()
            if agora - self._ultimo.get(mac, 0) < 5:
                return self.json({"ok": False, "erro": "aguarde alguns segundos"}, 429)
            self._ultimo[mac] = agora

        try:
            await self._api.autorizar(mac)
        except Exception as err:  # noqa: BLE001
            _LOGGER.warning("Portal: falha ao liberar %s: %s", mac, err)
            self._hass.bus.async_fire(EVENT, {"mac": mac, "ok": False, "erro": str(err)})
            return self.json({"ok": False, "erro": "nao foi possivel liberar agora"}, 502)

        _LOGGER.info("Portal: aparelho %s liberado", mac)
        self._hass.bus.async_fire(
            EVENT, {"mac": mac, "ok": True, "ap": dados.get("ap"), "ssid": dados.get("ssid")}
        )
        return self.json({"ok": True})
