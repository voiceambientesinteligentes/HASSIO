// EXPORTAR o modelo a partir do Home Assistant da CASA (somente leitura: nada é alterado no HA).
//
// Uso (PowerShell, dentro da pasta modelos\voice-card):
//   $env:HA_URL="http://192.168.100.229:8123"; $env:HA_TOKEN="<token>"   (ou deixe o HA_TOKEN que já está salvo)
//   node ferramentas/exportar.mjs --dashboard voice-casa --view voice-card
//
// Gera na pasta modelo/:
//   dashboard-modelo.json        a dashboard com as entidades da casa (o "molde")
//   mapa-entidades.exemplo.json  lista de todas as entidades usadas, para preencher com as do cliente
//   entidades-da-casa.json       nome, cômodo e integração de cada entidade usada (referência)
//   pre-requisitos.json          cards custom, itens do Marketplace, recursos, temas e imagens necessários
//   www/...                      cópia das imagens e arquivos de /local usados pela dashboard
//   temas/<nome>.json            temas usados (para recriar no cliente)

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  lerAmbiente, conectar, entidadesUsadas, cardsCustom, arquivosLocal, temasUsados,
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

// Avisa sobre links para views que ficaram de fora
const links = new Set();
JSON.stringify(modelo).replace(/"navigation_path":"([^"]+)"/g, (_, p) => links.add(p));
const fora = [...links].filter((l) => !l.startsWith('#') && !views.some((v) => l.endsWith('/' + v.path)));
if (fora.length) console.log('ATENÇÃO: a dashboard aponta para páginas que não foram exportadas:', fora.join(', '));

// 2) Entidades
const ids = entidadesUsadas(modelo);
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
    auxiliar: /^(input_|timer|counter)/.test(id.split('.')[0]) || integracao === 'template' || integracao === 'group',
    existe: !!s,
  };
});
gravar('entidades-da-casa.json', detalhes);

const exemplo = {
  _como_usar: 'Copie para clientes/<nome-do-cliente>/mapa-entidades.json e escreva, ao lado de cada entidade da casa, a entidade do cliente. Deixe "" só se for apagar o card depois.',
  textos: { _exemplo_Fernando: 'Nome do cliente' },
  entidades: Object.fromEntries(ids.map((id) => [id, ''])),
  _referencia: Object.fromEntries(detalhes.map((d) => [d.entidade,
    [d.nome, d.comodo && `cômodo: ${d.comodo}`, d.integracao && `integração: ${d.integracao}`, d.auxiliar && 'AUXILIAR (criar no cliente ou trocar por real)', !d.existe && 'NÃO EXISTE NA CASA']
      .filter(Boolean).join(' | ')])),
};
gravar('mapa-entidades.exemplo.json', exemplo);
console.log(`${ids.length} entidades encontradas (${detalhes.filter((d) => d.auxiliar).length} auxiliares).`);

// 3) Recursos, Marketplace e temas
const recursos = await ha.tentar({ type: 'lovelace/resources' });
const listaRecursos = Array.isArray(recursos) ? recursos.map((r) => ({ url: r.url, tipo: r.type })) : [];
const hacs = await ha.tentar({ type: 'hacs/repositories/list' });
const instalados = Array.isArray(hacs) ? hacs.filter((r) => r.installed) : [];
let marketplace = instalados
  .filter((r) => ['plugin', 'theme'].includes(r.category))
  .map((r) => {
    const pasta = (r.full_name || '').split('/').pop();
    const usado = listaRecursos.some((x) => x.url.includes(`/hacsfiles/${pasta}/`));
    return {
      nome: r.name, repositorio: r.full_name, tipo: r.category === 'plugin' ? 'card/plugin' : 'tema',
      versao: r.installed_version || r.version_installed || null, usado_pela_dashboard: usado,
    };
  });

// Se o comando do Marketplace não responder (versão diferente do HA), deduz pelos endereços /hacsfiles/<pasta>/.
if (!instalados.length) {
  console.log('Não consegui ler a lista do Marketplace; deduzindo pelos recursos cadastrados.');
  for (const r of listaRecursos) {
    const m = r.url.match(/\/hacsfiles\/([^/]+)\//);
    if (m) marketplace.push({ nome: m[1], repositorio: `(procure por "${m[1]}" no Marketplace)/${m[1]}`, tipo: 'card/plugin', versao: null, usado_pela_dashboard: true });
  }
}

const temas = temasUsados(modelo);
const todosTemas = await ha.tentar({ type: 'frontend/get_themes' });
if (todosTemas?.themes) {
  fs.mkdirSync(path.join(saida, 'temas'), { recursive: true });
  for (const t of temas) {
    if (todosTemas.themes[t]) {
      fs.writeFileSync(path.join(saida, 'temas', `${t}.json`), JSON.stringify({ [t]: todosTemas.themes[t] }, null, 2) + '\n');
    }
  }
}

// 4) Imagens e arquivos em /local (a pasta /config/www do HA; não precisa de login)
const locais = arquivosLocal(modelo);
const baixados = [];
for (const p of locais) {
  try {
    const r = await fetch(url + p);
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const destino = path.join(saida, 'www', decodeURIComponent(p.replace(/^\/local\//, '')));
    fs.mkdirSync(path.dirname(destino), { recursive: true });
    fs.writeFileSync(destino, Buffer.from(await r.arrayBuffer()));
    baixados.push(p);
  } catch (e) {
    console.log('Não consegui baixar', p, '-', e.message);
  }
}

gravar('pre-requisitos.json', {
  exportado_de: { dashboard, views: views.map((v) => v.path), versao_ha: (await ha.enviar({ type: 'get_config' })).version, data: new Date().toISOString() },
  cards_custom_usados: cardsCustom(modelo),
  marketplace_usado: marketplace.filter((m) => m.usado_pela_dashboard),
  marketplace_instalado_na_casa: marketplace.filter((m) => !m.usado_pela_dashboard),
  recursos_da_dashboard: listaRecursos.filter((x) => marketplace.some((m) => m.usado_pela_dashboard
    && x.url.includes(`/hacsfiles/${m.repositorio.split('/').pop()}/`))),
  outros_recursos_na_casa_conferir: listaRecursos.filter((x) => !x.url.includes('/hacsfiles/')),
  temas_usados: temas,
  arquivos_local: locais.map((p) => ({ caminho: p, copia: baixados.includes(p) ? 'modelo/www/' + p.replace(/^\/local\//, '') : 'FALTOU' })),
  integracoes_das_entidades_na_casa: [...new Set(detalhes.map((d) => d.integracao).filter(Boolean))].sort(),
  usa_kiosk_mode: !!modelo.kiosk_mode,
});

console.log('Pronto. Arquivos em', saida);
ha.fechar();
