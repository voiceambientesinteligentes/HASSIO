// Funções comuns: conexão WebSocket com o Home Assistant e busca de entidades no YAML/JSON.
// Sem dependências: precisa do Node 22 ou mais novo (WebSocket já vem embutido).

export const DOMINIOS = [
  'alarm_control_panel', 'automation', 'binary_sensor', 'button', 'calendar', 'camera', 'climate',
  'cover', 'device_tracker', 'event', 'fan', 'group', 'humidifier', 'image', 'input_boolean',
  'input_button', 'input_datetime', 'input_number', 'input_select', 'input_text', 'lawn_mower',
  'light', 'lock', 'media_player', 'number', 'person', 'remote', 'scene', 'script', 'select',
  'sensor', 'siren', 'sun', 'switch', 'text', 'timer', 'todo', 'update', 'vacuum', 'valve',
  'water_heater', 'weather', 'zone',
];

// Encontra "dominio.objeto" em qualquer texto (inclusive dentro de templates JS/Jinja).
export const RE_ENTIDADE = new RegExp(
  `(?<![a-z0-9_.])(?:${DOMINIOS.join('|')})\\.[a-z0-9_]+(?![a-z0-9_])`, 'g');

export function lerAmbiente() {
  const url = (process.env.HA_URL || '').replace(/\/+$/, '');
  const token = process.env.HA_TOKEN || '';
  if (!url || !token) {
    console.error('Defina as variáveis HA_URL (ex.: http://192.168.100.229:8123) e HA_TOKEN (token de longa duração).');
    process.exit(1);
  }
  return { url, token };
}

export async function conectar(url, token) {
  if (typeof WebSocket === 'undefined') {
    console.error('Este Node não tem WebSocket embutido. Instale o Node 22 ou mais novo (nodejs.org).');
    process.exit(1);
  }
  const wsUrl = url.replace(/^http/, 'ws') + '/api/websocket';
  const ws = new WebSocket(wsUrl);
  let id = 0;
  const pendentes = new Map();
  await new Promise((ok, falha) => {
    ws.onerror = () => falha(new Error('Não consegui conectar em ' + wsUrl));
    ws.onmessage = (ev) => {
      const m = JSON.parse(ev.data);
      if (m.type === 'auth_required') ws.send(JSON.stringify({ type: 'auth', access_token: token }));
      else if (m.type === 'auth_ok') ok();
      else if (m.type === 'auth_invalid') falha(new Error('Token recusado pelo Home Assistant.'));
    };
  });
  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data);
    const p = pendentes.get(m.id);
    if (!p) return;
    pendentes.delete(m.id);
    if (m.success === false) p.falha(new Error(m.error?.message || JSON.stringify(m.error)));
    else p.ok(m.result);
  };
  const enviar = (msg) => new Promise((ok, falha) => {
    const n = ++id;
    pendentes.set(n, { ok, falha });
    ws.send(JSON.stringify({ ...msg, id: n }));
  });
  // Versão que não derruba o script se o comando não existir (ex.: Marketplace ausente).
  const tentar = (msg) => enviar(msg).catch((e) => ({ __erro: e.message }));
  return { enviar, tentar, fechar: () => ws.close() };
}

// Percorre todos os textos de um objeto JSON.
export function textos(obj, fn) {
  if (typeof obj === 'string') fn(obj);
  else if (Array.isArray(obj)) obj.forEach((x) => textos(x, fn));
  else if (obj && typeof obj === 'object') Object.entries(obj).forEach(([k, v]) => { fn(k); textos(v, fn); });
}

export function entidadesUsadas(config) {
  const set = new Set();
  textos(config, (t) => (t.match(RE_ENTIDADE) || []).forEach((e) => set.add(e)));
  return [...set].sort();
}

export function cardsCustom(config) {
  const set = new Set();
  textos(config, (t) => { const m = t.match(/^custom:([\w-]+)$/); if (m) set.add(m[1]); });
  return [...set].sort();
}

export function arquivosLocal(config) {
  const set = new Set();
  textos(config, (t) => (t.match(/\/local\/[^\s"'()?#]+/g) || []).forEach((p) => set.add(p)));
  return [...set].sort();
}

export function temasUsados(config) {
  const set = new Set();
  const andar = (o) => {
    if (Array.isArray(o)) o.forEach(andar);
    else if (o && typeof o === 'object') {
      if (typeof o.theme === 'string') set.add(o.theme);
      Object.values(o).forEach(andar);
    }
  };
  andar(config);
  return [...set];
}

// Troca entidades usando o mapa { antiga: nova }. Só troca o id inteiro (light.sala não mexe em light.sala_2).
export function trocarEntidades(config, mapa) {
  let json = JSON.stringify(config);
  json = json.replace(RE_ENTIDADE, (e) => (mapa[e] ? mapa[e] : e));
  return JSON.parse(json);
}

export function trocarTextos(config, textosMapa = {}) {
  let json = JSON.stringify(config);
  for (const [de, para] of Object.entries(textosMapa)) {
    json = json.split(JSON.stringify(de).slice(1, -1)).join(JSON.stringify(para).slice(1, -1));
  }
  return JSON.parse(json);
}
