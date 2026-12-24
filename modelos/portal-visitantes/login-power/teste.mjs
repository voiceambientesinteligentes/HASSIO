/* node teste.mjs : confere o login com um UniFi simulado */
import assert from 'node:assert/strict';
const A = 'https://visitantes-voice.example', env = { PAGINA: A + '/v3-2', CONSOLE_ID: 'c1', UNIFI_KEY: 'k', MINUTOS: '480' };
let chamadas, aparelho, some = 0, quebra = 0;
globalThis.fetch = async (u, o = {}) => {
  chamadas.push([o.method, u, o.body && JSON.parse(o.body)]);
  assert.equal(o.headers['X-API-KEY'], 'k');
  if (quebra) return new Response('', { status: 401 });
  if (u.endsWith('/sites')) return Response.json({ data: [{ id: 's1', internalReference: 'default' }] });
  if (o.method === 'POST') return Response.json({});
  if (some-- > 0) return Response.json({ data: [] });
  return Response.json({ data: aparelho ? [aparelho] : [] });
};
const w = (await import('./worker.js')).default;
const M = 'aa:bb:cc:dd:ee:ff', entra = async (id, origem = A) => { chamadas = []; const r = await w.fetch(new Request('https://l.example/entrar', { method: 'POST', headers: { Origin: origem }, body: JSON.stringify({ id }) }), env); return [r.status, (await r.json()).estado, chamadas.filter(c => c[0] === 'POST')]; };
const g = await w.fetch(new Request('http://l.example/guest/s/default/?id=' + M + '&ap=1&ssid=x'), env);
assert.equal(g.headers.get('Location'), A + '/v3-2?id=' + encodeURIComponent(M));
aparelho = { id: 'cl', macAddress: M.toUpperCase(), access: { type: 'GUEST', authorized: false } };
some = 2; let r = await entra(M); assert.deepEqual(r.slice(0, 2), [200, 'ok']); assert.equal(r[2].length, 1); assert.deepEqual(r[2][0][2], { action: 'AUTHORIZE_GUEST_ACCESS', timeLimitMinutes: 480 }); assert.match(r[2][0][1], /clients\/cl\/actions$/);
aparelho.access.authorized = true; r = await entra(M); assert.deepEqual([r[1], r[2].length], ['ok', 0]);
aparelho.access = { type: 'DEFAULT' }; r = await entra(M); assert.deepEqual([r[1], r[2].length], ['fora', 0]);
assert.equal((await entra("x') or 1"))[0], 400);
assert.equal((await entra(M, 'https://outro.example'))[0], 403);
quebra = 1; assert.deepEqual((await entra(M)).slice(0, 2), [502, 'falha']); quebra = 0;
aparelho = null; assert.equal((await entra(M))[1], 'ausente');
console.log('ok');
