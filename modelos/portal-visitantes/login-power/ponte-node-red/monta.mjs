/* node monta.mjs <endereço do UniFi> <id do servidor do Home Assistant no Node-RED>
   Gera fluxo.json: recebe o evento "visitantes_liberar" do HA e libera o visitante pela API local do UniFi.
   A chave fica só no Node-RED, na variável de credencial UNIFI_KEY da aba. */
import { writeFileSync } from 'node:fs';
const [base = 'https://192.168.100.1', servidor = 'SERVIDOR_HA'] = process.argv.slice(2);
const raiz = base + '/proxy/network/integration/v1/sites';
const pede = `
const chave = env.get('UNIFI_KEY');
if (!chave) return fim('falta colar a chave', 'yellow');
const pede = (metodo, caminho, corpo) => { msg.method = metodo; msg.url = '${raiz}' + caminho; msg.headers = { 'X-API-KEY': chave, 'Accept': 'application/json', 'Content-Type': 'application/json' }; msg.payload = corpo || ''; return msg; };`;
const fim = `const fim = (texto, cor) => { node.status({ fill: cor || 'red', shape: 'dot', text: texto + ' ' + new Date().toLocaleTimeString('pt-BR', { timeZone: 'America/Sao_Paulo' }) }); return null; };`;
const f = (id, name, func, x, y, wires, outputs = 1) => ({ id, type: 'function', name, func: fim + '\n' + func, outputs, timeout: 0, noerr: 0, initialize: '', finalize: '', libs: [], x, y, wires });
const http = (id, name, x, y, w) => ({ id, type: 'http request', name, method: 'use', ret: 'obj', paytoqs: 'ignore', url: '', tls: 'visit-tls', persist: false, proxy: '', insecureHTTPParser: false, authType: '', senderr: false, headers: [], x, y, wires: [[w]] });
const nodes = [
  { id: 'visit-ev', type: 'server-events', name: 'Pedido do portal', server: servidor, version: 3, exposeAsEntityConfig: '', eventType: 'visitantes_liberar', eventData: '', waitForRunning: true, outputProperties: [{ property: 'payload', propertyType: 'msg', value: '', valueType: 'eventData' }], x: 130, y: 80, wires: [['visit-1']] },
  f('visit-1', 'Confere e busca o site', `
const e = msg.payload && msg.payload.event ? msg.payload.event : msg.payload;
const mac = String((e && e.mac) || '').toLowerCase();
if (!/^([0-9a-f]{2}:){5}[0-9a-f]{2}$/.test(mac)) return fim('pedido inválido');
${pede}
msg = { mac, volta: 0 };
return pede('GET', '');`, 340, 80, [['visit-h1']]),
  http('visit-h1', 'UniFi: sites', 540, 80, 'visit-2'),
  f('visit-2', 'Busca o aparelho', `
if (msg.statusCode !== 200) return fim('UniFi recusou: ' + msg.statusCode);
${pede}
if (!msg.site) { const s = msg.payload.data || []; msg.site = (s.find(x => x.internalReference === 'default') || s[0] || {}).id; }
if (!msg.site) return fim('site não encontrado');
return pede('GET', '/' + msg.site + '/clients?filter=' + encodeURIComponent("macAddress.eq('" + msg.mac + "')"));`, 130, 160, [['visit-h2']]),
  http('visit-h2', 'UniFi: aparelho', 330, 160, 'visit-3'),
  f('visit-3', 'Só libera visitante', `
if (msg.statusCode !== 200) return fim('UniFi recusou: ' + msg.statusCode);
const c = (msg.payload.data || []).find(x => String(x.macAddress).toLowerCase() === msg.mac);
if (!c) { if (++msg.volta < 5) return [null, msg]; return fim('aparelho não apareceu'); }
if (!c.access || c.access.type !== 'GUEST') return fim('não é visitante, nada feito', 'yellow');
if (c.access.authorized) return fim('já estava liberado', 'green');
${pede}
return [pede('POST', '/' + msg.site + '/clients/' + c.id + '/actions', { action: 'AUTHORIZE_GUEST_ACCESS', timeLimitMinutes: 480 }), null];`, 530, 160, [['visit-h3'], ['visit-esp']], 2),
  { id: 'visit-esp', type: 'delay', name: 'Espera 1 s', pauseType: 'delay', timeout: '1', timeoutUnits: 'seconds', rate: '1', nbRateUnits: '1', rateUnits: 'second', randomFirst: '1', randomLast: '5', randomUnits: 'seconds', drop: false, allowrate: false, outputs: 1, x: 530, y: 240, wires: [['visit-de-novo']] },
  f('visit-de-novo', 'Tenta de novo', `msg.statusCode = 200; return msg;`, 330, 240, [['visit-2']]),
  http('visit-h3', 'UniFi: libera', 730, 160, 'visit-4'),
  f('visit-4', 'Resultado', `return fim(msg.statusCode >= 200 && msg.statusCode < 300 ? 'liberado' : 'UniFi recusou: ' + msg.statusCode, msg.statusCode < 300 ? 'green' : 'red');`, 910, 160, [[]]),
];
const aba = { label: 'Wi-Fi Visitantes', disabled: false, info: 'Libera o visitante quando ele toca no power da página. Apagar esta aba desfaz tudo.', env: [{ name: 'UNIFI_KEY', type: 'cred', value: '' }], nodes, configs: [{ id: 'visit-tls', type: 'tls-config', name: 'UniFi local', cert: '', key: '', ca: '', certname: '', keyname: '', caname: '', servername: '', verifyservercert: false, alpnprotocol: '' }] };
writeFileSync(new URL('./fluxo.json', import.meta.url), JSON.stringify(aba, null, 1) + '\n');
