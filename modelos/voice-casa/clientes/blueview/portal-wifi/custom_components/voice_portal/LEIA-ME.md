# VOICE Portal Wi-Fi (Decorado Blue View)

Portal de captura do Wi-Fi de visitantes servido pelo próprio Home Assistant.
O UniFi manda o visitante para a página da VOICE; o botão **Acessar o Wi-Fi**
pede ao HA para liberar aquele celular pela API do UniFi.

```
Celular ──Wi-Fi visitante──► UniFi (Hotspot, External Portal Server)
   │  redireciona para http://192.168.2.22/guest/s/default/?id=<MAC>&...
   ▼
HA (integração voice_portal) ── entrega a página VOICE
   │  toque no botão → POST /api/voice_portal/conectar
   ▼
HA → API do UniFi (X-API-KEY) → AUTHORIZE_GUEST_ACCESS → internet liberada
```

## 1. UniFi: criar a chave da API (Fernando)
1. UniFi Network > Settings > Control Plane > **Integrations** > criar API key (nome: `HA portal`).
2. Copiar a chave. **Não mandar pelo chat**: ela vai direto no `secrets.yaml` do HA.
3. Conferir a versão do UniFi Network no UCG Ultra (a API de clientes com
   `AUTHORIZE_GUEST_ACCESS` é da versão 9.x em diante).

## 2. HA: instalar a integração
1. Copiar a pasta `voice_portal` inteira para `/config/custom_components/voice_portal/`
   (Studio Code Server). Ela leva `portal/index.html` junto.
2. Em `/config/secrets.yaml`:
   ```yaml
   unifi_portal_api_key: "COLE_A_CHAVE_AQUI"
   ```
3. Em `/config/configuration.yaml`:
   ```yaml
   voice_portal:
     unifi_host: 192.168.2.1        # IP do UCG Ultra (confirmar)
     api_key: !secret unifi_portal_api_key
     tempo_minutos: 240             # quanto tempo o visitante fica liberado (0 = sem limite)
     apos_conectar: ""              # opcional: página aberta depois de conectar
     redes_permitidas:              # SÓ quem está nestas redes locais vê o portal
       - 192.168.X.0/24             # sub-rede da rede de visitantes (conferir no UniFi)
   ```
4. Verificar a configuração e reiniciar o HA.
5. Teste rápido de um PC da rede: abrir `http://192.168.2.22/voice-portal`.
   A página aparece; o botão só simula (sem MAC no endereço).

## 3. UniFi: ligar o portal na rede de visitantes
1. WiFi de visitantes > **Hotspot** ligado.
2. Hotspot > Landing Page > Authentication: **External Portal Server**,
   endereço `http://192.168.2.22`.
3. Pré-autorização (acesso antes do login): liberar o IP **192.168.2.22**
   (porta 80), senão o celular do visitante não consegue abrir a página.
4. Se a rede de visitantes for isolada, permitir só o 192.168.2.22.

## 4. Teste com um celular
1. Conectar no Wi-Fi de visitantes. A página da VOICE deve abrir sozinha.
2. Tocar em **Acessar o Wi-Fi** → "Pronto! Você já está conectado".
3. No HA, cada liberação gera o evento `voice_portal_conexao`
   (`mac`, `ok`, `ap`, `ssid`), útil para contar visitantes (leads) e
   para o Sentinela registrar falhas.
4. Para editar a página: mexer em `portal/index.html` e reiniciar o HA
   (a página é lida na inicialização).

## Só funciona localmente
- A página e o botão só respondem a quem está **dentro da rede local**, nas
  redes de `redes_permitidas`. Para qualquer outro, respondem "Not Found".
- São recusados: acesso pelo Nabu Casa (nuvem), qualquer proxy ou túnel
  (cabeçalhos X-Forwarded-For, Forwarded etc.), o próprio HA (loopback) e
  IPs de fora das redes permitidas.
- Isto vale para a fase de controle da casa também: o acesso do visitante à
  automação vai usar a mesma trava, mais um usuário do HA marcado como
  "só pode entrar pela rede local".

## Observações
- A chave da API fica só no HA; a página nunca vê a chave.
- O endereço `/api/voice_portal/conectar` é aberto (sem login), como todo
  portal: no pior caso alguém libera outro aparelho da própria rede de visitantes.
  Há trava de 5 s por aparelho.
- O certificado do UCG é próprio, por isso a integração não confere SSL
  nas chamadas ao UniFi (só dentro da rede local).
