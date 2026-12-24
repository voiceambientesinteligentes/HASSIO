/* Login do Wi-Fi de visitantes da VOICE.
   O UniFi manda o visitante para /guest/s/<site>/?id=<MAC>; aqui ele segue para a página,
   e o toque no power chama /entrar, que pede ao UniFi para liberar só aquele aparelho.
   Variáveis: PAGINA, CONSOLE_ID e MINUTOS. Segredo: UNIFI_KEY. */
const MAC = /^([0-9a-f]{2}:){5}[0-9a-f]{2}$/;
const espera = ms => new Promise(r => setTimeout(r, ms));
let site; // o endereço do site não muda: guarda entre visitas

async function unifi(env, caminho, corpo) {
  const r = await fetch(`https://api.ui.com/v1/connector/consoles/${env.CONSOLE_ID}/proxy/network/integration/v1${caminho}`, {
    method: corpo ? 'POST' : 'GET',
    headers: { 'X-API-KEY': env.UNIFI_KEY, Accept: 'application/json', ...(corpo && { 'Content-Type': 'application/json' }) },
    body: corpo && JSON.stringify(corpo),
    signal: AbortSignal.timeout(8000),
  });
  if (!r.ok) throw new Error(`UniFi ${r.status} em ${caminho.split('?')[0]}`);
  return r.json().catch(() => ({}));
}

async function libera(env, mac) {
  if (!site) {
    const { data = [] } = await unifi(env, '/sites');
    site = (data.find(s => s.internalReference === 'default') || data[0])?.id;
    if (!site) throw new Error('site não encontrado');
  }
  const filtro = encodeURIComponent(`macAddress.eq('${mac}')`);
  // o aparelho acabou de entrar no Wi-Fi: pode levar alguns segundos para aparecer
  for (let i = 0; i < 5; i++) {
    const { data = [] } = await unifi(env, `/sites/${site}/clients?filter=${filtro}`);
    const c = data.find(x => x.macAddress?.toLowerCase() === mac);
    if (c) {
      if (c.access?.type !== 'GUEST') return 'fora';
      if (!c.access.authorized) await unifi(env, `/sites/${site}/clients/${c.id}/actions`, { action: 'AUTHORIZE_GUEST_ACCESS', timeLimitMinutes: Number(env.MINUTOS) || 480 });
      return 'ok';
    }
    await espera(1200);
  }
  return 'ausente';
}

export default {
  async fetch(req, env) {
    const u = new URL(req.url), pagina = new URL(env.PAGINA);
    if (u.pathname.startsWith('/guest/')) {
      const mac = (u.searchParams.get('id') || '').toLowerCase();
      if (MAC.test(mac)) pagina.searchParams.set('id', mac);
      return new Response(null, { status: 302, headers: { Location: pagina.href, 'Cache-Control': 'no-store' } });
    }
    if (u.pathname !== '/entrar') return Response.redirect(pagina.href, 302);

    const cors = { 'Access-Control-Allow-Origin': pagina.origin, 'Access-Control-Allow-Headers': 'content-type', Vary: 'Origin', 'Cache-Control': 'no-store' };
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    const diz = (estado, status = 200) => Response.json({ estado }, { status, headers: cors });
    if (req.method !== 'POST' || req.headers.get('Origin') !== pagina.origin) return diz('recusado', 403);
    const mac = String((await req.json().catch(() => ({})))?.id || '').toLowerCase();
    if (!MAC.test(mac)) return diz('recusado', 400);
    try {
      return diz(await libera(env, mac));
    } catch (e) {
      console.error(e.message);
      return diz('falha', 502);
    }
  },
};
