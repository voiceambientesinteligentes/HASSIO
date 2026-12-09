// EXPORTAR o modelo a partir do Home Assistant da CASA (somente leitura: nada é alterado no HA).
//
// Uso (PowerShell, dentro da pasta modelos\voice-casa):
//   $env:HA_URL="http://192.168.100.229:8123"     (o HA_TOKEN já está salvo no PC VOICE)
//   node ferramentas/exportar.mjs --dashboard voice-casa --view casa
//
// Gera na pasta modelo/:
//   dashboard-modelo.json        a dashboard com as entidades da casa (o "molde")
//   www/...                      o card JS próprio (ex.: voice-casa) e as imagens/renders de /local
//   mapa-entidades.exemplo.json  todas as entidades usadas (na dashboard E dentro do card JS)
//   entidades-da-casa.json       nome, cômodo e integração de cada entidade (referência)
//   pre-requisitos.json          cards próprios, Marketplace, recursos, temas e arquivos necessários
//   temas/<nome>.json            temas usados

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  lerAmbiente, conectar, entidadesUsadas, cardsCustom, arquivosLocal, temasUsados, RE_ENTIDADE,
} from './ha.mjs';

const args = {};
const lista = process.argv.slice(2);
for (let i = 0; i < lista.length; i++) {
  if (!lista[i].startsWith('--')) continue;
  const prox = lista[i + 1];
  if (prox && !prox.startsWith('--')) { args[lista[i].slice(2)] = prox; i++; } else args[lista[i].slice(2)] = true;
}
const dashboard = args.dashboard || 'voice-casa';
const viewsEscolhidas = typeof args.view === 'string' ? args.view.split(',').map((s) => s.trim()) : null;

const aqui = path.dirname(fileURLToPath(import.meta.url));
const saida = path.resolve(aqui, '..', 'modelo');
fs.mkdirSync(saida, { recursive: true });
const gravar = (nome, dados) => fs.writeFileSync(path.join(saida, nome), JSON.stringify(dados, null, 2) + '\n');
const semVersao = (u) => u.split('?')[0];
const destinoLocal = (p) => path.join(saida, 'www', decodeURIComponent(semVersao(p).replace(/^\/local\//, '')));

const { url, token } = lerAmbiente();
const ha = await conectar(url, token);
console.log('Conectado em', url);

// 1) Dashboard
const config = await ha.enviar({ type: 'lovelace/config', url_path: dashboard === 'lovelace' ? null : dashboard });
let views = config.views || [];
if (viewsEscolhidas) {
  views = views.filter((v) => viewsEscolhidas.includes(v.path) || viewsEscolhidas.includes(v.title));
  if (!views.length) {
    console.error('Não achei a view', viewsEscolhidas.join(','), '. Views existentes:',
      (config.views || []).map((v) => v.path || v.title).join(', '));
    process.exit(1);
  }
}
const modelo = { ...config, views };
gravar('dashboard-modelo.json', modelo);
console.log(`Dashboard "${dashboard}": ${views.length} view(s) exportada(s):`, views.map((v) => v.path).join(', '));

const links = new Set();
JSON.stringify(modelo).replace(/"navigation_path":"([^"]+)"/g, (_, p) => links.add(p));
const fora = [...links].filter((l) => !l.startsWith('#') && !views.some((v) => l.endsWith('/' + v.path)));
if (fora.length) console.log('ATENÇÃO: a dashboard aponta para páginas que não foram exportadas:', fora.join(', '));

// 2) Recursos: Marketplace (/hacsfiles) e cards próprios (/local)
const recursos = await ha.tentar({ type: 'lovelace/resources' });
const listaRecursos = Array.isArray(recursos) ? recursos.map((r) => ({ url: r.url, tipo: r.type })) : [];
const tiposCustom = cardsCustom(modelo);

async function baixar(p) {
  const r = await fetch(url + semVersao(p));
  if (!r.ok) throw new Error('HTTP ' + r.status);
  const buf = Buffer.from(await r.arrayBuffer());
  const destino = destinoLocal(p);
  fs.mkdirSync(path.dirname(destino), { recursive: true });
  fs.writeFileSync(destino, buf);
  return buf;
}

// Cards próprios: recursos em /local cujo JS registra um dos cards custom usados na dashboard.
const cardsProprios = [];
const entidadesNoJs = new Map(); // entidade -> arquivo
const arquivosDoJs = new Set();
for (const r of listaRecursos.filter((x) => x.url.startsWith('/local/'))) {
  let texto;
  try { texto = (await (await fetch(url + semVersao(r.url))).text()); } catch { continue; }
  const define = tiposCustom.filter((t) => texto.includes(`'${t}'`) || texto.includes(`"${t}"`) || texto.includes(`\`${t}\``));
  if (!define.length) continue;
  await baixar(r.url);
  cardsProprios.push({ recurso: r.url, tipo: r.tipo, cards: define, arquivo: 'modelo/www/' + semVersao(r.url).replace(/^\/local\//, '') });
  (texto.match(RE_ENTIDADE) || []).forEach((e) => entidadesNoJs.set(e, semVersao(r.url)));
  (texto.match(/\/local\/[^\s"'`()?#]+/g) || []).forEach((p) => arquivosDoJs.add(p));
  // Módulos importados pelo card (ex.: import './rooms.mjs')
  for (const m of texto.matchAll(/import\s[^'"`]*['"](\.{1,2}\/[^'"]+)['"]/g)) {
    const rel = new URL(m[1], url + semVersao(r.url)).pathname;
    try {
      const t2 = (await baixar(rel)).toString('utf8');
      (t2.match(RE_ENTIDADE) || []).forEach((e) => entidadesNoJs.set(e, rel));
      (t2.match(/\/local\/[^\s"'`()?#]+/g) || []).forEach((p) => arquivosDoJs.add(p));
      cardsProprios.push({ recurso: rel, tipo: 'importado pelo card', cards: define, arquivo: 'modelo/www/' + rel.replace(/^\/local\//, '') });
    } catch (e) { console.log('Não consegui baixar o módulo', rel, '-', e.message); }
  }
}
if (cardsProprios.length) console.log('Card(s) próprio(s):', cardsProprios.map((c) => `${c.cards.join(',')} (${c.recurso})`).join('; '));

// 3) Imagens e arquivos em /local (dashboard + citados dentro do card)
const locais = [...new Set([...arquivosLocal(modelo), ...arquivosDoJs])].sort();
const baixados = [];
for (const p of locais) {
  if (/\$\{/.test(p)) continue; // caminho montado no código, sem nome fixo
  try { await baixar(p); baixados.push(p); } catch (e) { console.log('Não consegui baixar', p, '-', e.message); }
}
const pastasDoCard = [...new Set(cardsProprios.map((c) => path.posix.dirname(semVersao(c.recurso))))];

// 4) Entidades (dashboard + card JS)
const ids = [...new Set([...entidadesUsadas(modelo), ...entidadesNoJs.keys()])].sort();
const [estados, registro, areas, dispositivos] = await Promise.all([
  ha.enviar({ type: 'get_states' }),
  ha.tentar({ type: 'config/entity_registry/list' }),
  ha.tentar({ type: 'config/area_registry/list' }),
  ha.tentar({ type: 'config/device_registry/list' }),
]);
const est = Object.fromEntries(estados.map((s) => [s.entity_id, s]));
const reg = Object.fromEntries((Array.isArray(registro) ? registro : []).map((r) => [r.entity_id, r]));
const nomeArea = Object.fromEntries((Array.isArray(areas) ? areas : []).map((a) => [a.area_id, a.name]));
const areaDisp = Object.fromEntries((Array.isArray(dispositivos) ? dispositivos : []).map((d) => [d.id, d.area_id]));

const detalhes = ids.map((id) => {
  const s = est[id];
  const r = reg[id];
  const area = r?.area_id || (r?.device_id && areaDisp[r.device_id]) || null;
  const integracao = r?.platform || (s ? 'yaml/sem registro' : null);
  return {
    entidade: id,
    nome: s?.attributes?.friendly_name || null,
    comodo: area ? nomeArea[area] || area : null,
    integracao,
    onde: entidadesNoJs.has(id) ? `card JS (${entidadesNoJs.get(id)})` : 'dashboard',
    auxiliar: /^(input_|timer|counter)/.test(id.split('.')[0]) || integracao === 'template' || integracao === 'group',
    existe: !!s,
  };
});
gravar('entidades-da-casa.json', detalhes);

gravar('mapa-entidades.exemplo.json', {
  _como_usar: 'Copie para clientes/<nome-do-cliente>/mapa-entidades.json e escreva, ao lado de cada entidade da casa, a entidade do cliente.',
  textos: { _exemplo_Fernando: 'Nome do cliente' },
  entidades: Object.fromEntries(ids.map((id) => [id, ''])),
  _referencia: Object.fromEntries(detalhes.map((d) => [d.entidade,
    [d.nome, d.comodo && `cômodo: ${d.comodo}`, d.integracao && `integração: ${d.integracao}`, `em: ${d.onde}`,
      d.auxiliar && 'AUXILIAR (criar no cliente ou trocar por real)', !d.existe && 'NÃO EXISTE NA CASA']
      .filter(Boolean).join(' | ')])),
});
console.log(`${ids.length} entidades (${entidadesNoJs.size} dentro do card JS, ${detalhes.filter((d) => d.auxiliar).length} auxiliares).`);
if (cardsProprios.length && !entidadesNoJs.size && !entidadesUsadas(modelo).length) {
  console.log('ATENÇÃO: não achei nenhuma entidade. O card próprio pode estar usando dados falsos internos;'
    + ' nesse caso ele precisa ser adaptado para receber as entidades pela configuração do card.');
}

// 5) Marketplace e temas
const hacs = await ha.tentar({ type: 'hacs/repositories/list' });
const instalados = Array.isArray(hacs) ? hacs.filter((r) => r.installed) : [];
const marketplace = instalados
  .filter((r) => ['plugin', 'theme'].includes(r.category))
  .map((r) => {
    const pasta = (r.full_name || '').split('/').pop();
    return {
      nome: r.name, repositorio: r.full_name, tipo: r.category === 'plugin' ? 'card/plugin' : 'tema',
      versao: r.installed_version || r.version_installed || null,
      recurso_cadastrado: listaRecursos.some((x) => x.url.includes(`/hacsfiles/${pasta}/`)),
    };
  });
if (!instalados.length) {
  console.log('Não consegui ler a lista do Marketplace; deduzindo pelos recursos cadastrados.');
  for (const r of listaRecursos) {
    const m = r.url.match(/\/hacsfiles\/([^/]+)\//);
    if (m) marketplace.push({ nome: m[1], repositorio: `(procure por "${m[1]}" no Marketplace)`, tipo: 'card/plugin', versao: null, recurso_cadastrado: true });
  }
}

const temas = temasUsados(modelo);
const todosTemas = await ha.tentar({ type: 'frontend/get_themes' });
if (todosTemas?.themes && temas.length) {
  fs.mkdirSync(path.join(saida, 'temas'), { recursive: true });
  for (const t of temas) {
    if (todosTemas.themes[t]) {
      fs.writeFileSync(path.join(saida, 'temas', `${t}.json`), JSON.stringify({ [t]: todosTemas.themes[t] }, null, 2) + '\n');
    }
  }
}

gravar('pre-requisitos.json', {
  exportado_de: { dashboard, views: views.map((v) => v.path), versao_ha: (await ha.enviar({ type: 'get_config' })).version, data: new Date().toISOString() },
  cards_custom_usados: tiposCustom,
  cards_proprios: cardsProprios,
  pastas_do_card_para_copiar_inteiras: pastasDoCard.map((p) => ({ na_casa: p.replace(/^\/local\//, '/config/www/'), copia: 'modelo/www/' + p.replace(/^\/local\//, '') })),
  marketplace_instalado_na_casa: marketplace,
  recursos_marketplace_cadastrados: listaRecursos.filter((x) => x.url.includes('/hacsfiles/')),
  temas_usados: temas,
  arquivos_local: locais.map((p) => ({ caminho: p, copia: baixados.includes(p) ? 'modelo/www/' + semVersao(p).replace(/^\/local\//, '') : 'FALTOU (copiar a pasta inteira)' })),
  integracoes_das_entidades_na_casa: [...new Set(detalhes.map((d) => d.integracao).filter(Boolean))].sort(),
  usa_kiosk_mode: !!modelo.kiosk_mode,
});

console.log('Pronto. Arquivos em', saida);
if (pastasDoCard.length) {
  console.log('IMPORTANTE: copie também a(s) pasta(s) inteira(s) do card pelo Samba (Z:):',
    pastasDoCard.map((p) => p.replace(/^\/local\//, 'Z:\\www\\').replace(/\//g, '\\')).join(', '),
    '-> modelo\\www\\ (assim vão junto renders que o código monta pelo nome).');
}
ha.fechar();
