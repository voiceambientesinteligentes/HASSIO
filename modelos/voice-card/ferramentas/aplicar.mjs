// APLICAR o modelo no cliente: troca as entidades da casa pelas do cliente.
//
// Uso (PowerShell, dentro da pasta modelos\voice-card):
//   1) Só gerar o arquivo (não precisa de acesso ao HA do cliente):
//        node ferramentas/aplicar.mjs --cliente joao-silva
//      -> cria clientes\joao-silva\dashboard-cliente.json (pode colar no "Editor de configuração bruta")
//
//   2) Conferir no HA do cliente (somente leitura):
//        $env:HA_URL="http://IP-DO-CLIENTE:8123"; $env:HA_TOKEN="<token do cliente>"
//        node ferramentas/aplicar.mjs --cliente joao-silva --verificar
//
//   3) Criar a dashboard no HA do cliente (cria uma dashboard NOVA; não mexe nas outras):
//        node ferramentas/aplicar.mjs --cliente joao-silva --instalar --url voice-card --titulo "VOICE"
//      Para substituir uma dashboard que já existe com o mesmo endereço, acrescente --sobrescrever.
//      Se faltar alguma entidade no cliente ele não instala (acrescente --mesmo-com-faltas para forçar).

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  lerAmbiente, conectar, entidadesUsadas, cardsCustom, trocarEntidades, trocarTextos,
} from './ha.mjs';

const args = {};
const lista = process.argv.slice(2);
for (let i = 0; i < lista.length; i++) {
  if (!lista[i].startsWith('--')) continue;
  const chave = lista[i].slice(2);
  const prox = lista[i + 1];
  if (prox && !prox.startsWith('--')) { args[chave] = prox; i++; } else args[chave] = true;
}
if (typeof args.cliente !== 'string') {
  console.error('Informe o cliente: node ferramentas/aplicar.mjs --cliente <pasta-do-cliente>');
  process.exit(1);
}

const base = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pastaCliente = path.join(base, 'clientes', args.cliente);
const ler = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));

const modeloArq = path.join(base, 'modelo', 'dashboard-modelo.json');
if (!fs.existsSync(modeloArq)) {
  console.error('Falta modelo/dashboard-modelo.json. Rode antes: node ferramentas/exportar.mjs');
  process.exit(1);
}
const mapaArq = path.join(pastaCliente, 'mapa-entidades.json');
if (!fs.existsSync(mapaArq)) {
  console.error(`Falta ${mapaArq}. Copie modelo/mapa-entidades.exemplo.json para lá e preencha.`);
  process.exit(1);
}

const modelo = ler(modeloArq);
const mapa = ler(mapaArq);
const ent = mapa.entidades || {};
const usadas = entidadesUsadas(modelo);

// 1) Conferir o mapa
const semPar = usadas.filter((e) => !ent[e]);
const naoUsadas = Object.keys(ent).filter((e) => !usadas.includes(e));
const dominioDiferente = Object.entries(ent)
  .filter(([de, para]) => para && de.split('.')[0] !== para.split('.')[0])
  .map(([de, para]) => `${de} -> ${para}`);

if (semPar.length) {
  console.log(`\nAINDA SEM ENTIDADE DO CLIENTE (${semPar.length}). Elas ficam com a entidade da casa e o card vai mostrar "entidade não encontrada":`);
  semPar.forEach((e) => console.log('  -', e));
}
if (naoUsadas.length) console.log('\nNo mapa mas não usadas pela dashboard (pode ignorar):', naoUsadas.join(', '));
if (dominioDiferente.length) {
  console.log('\nATENÇÃO, tipos diferentes (ex.: light trocada por switch). Confira se o card aceita:');
  dominioDiferente.forEach((l) => console.log('  -', l));
}

// 2) Gerar a dashboard do cliente
const textosMapa = Object.fromEntries(Object.entries(mapa.textos || {}).filter(([k]) => !k.startsWith('_')));
let final = trocarEntidades(modelo, ent);
final = trocarTextos(final, textosMapa);
// Links internos (navigation_path) passam a apontar para o endereço novo da dashboard no cliente.
const urlPath = typeof args.url === 'string' ? args.url : 'voice-card';
const prereqArq = path.join(base, 'modelo', 'pre-requisitos.json');
const prereq = fs.existsSync(prereqArq) ? ler(prereqArq) : {};
const dashCasa = prereq.exportado_de?.dashboard;
if (dashCasa && dashCasa !== urlPath) {
  final = JSON.parse(JSON.stringify(final).split(`"/${dashCasa}/`).join(`"/${urlPath}/`));
}
const saida = path.join(pastaCliente, 'dashboard-cliente.json');
fs.writeFileSync(saida, JSON.stringify(final, null, 2) + '\n');
console.log(`\nGerado: ${saida}`);
console.log(`Trocadas ${usadas.length - semPar.length} de ${usadas.length} entidades.`);

if (!args.verificar && !args.instalar) process.exit(0);

// 3) Conferir no HA do cliente
const { url, token } = lerAmbiente();
const ha = await conectar(url, token);
console.log('\nConectado no HA do cliente:', url);

const estados = await ha.enviar({ type: 'get_states' });
const existentes = new Set(estados.map((s) => s.entity_id));
const faltando = entidadesUsadas(final).filter((e) => !existentes.has(e));
if (faltando.length) {
  console.log(`\nENTIDADES QUE NÃO EXISTEM NO CLIENTE (${faltando.length}):`);
  faltando.forEach((e) => console.log('  -', e));
} else console.log('OK: todas as entidades existem no cliente.');

const recursos = await ha.tentar({ type: 'lovelace/resources' });
const urls = Array.isArray(recursos) ? recursos.map((r) => r.url).join(' ') : '';
const faltamRecursos = (prereq.recursos_da_dashboard || [])
  .map((r) => r.url.split('?')[0])
  .filter((u) => !urls.includes(u.split('/').slice(-2).join('/')));
if (faltamRecursos.length) {
  console.log('\nRECURSOS (cards) QUE FALTAM NO CLIENTE: instale pelo Marketplace ou copie para /config/www:');
  faltamRecursos.forEach((u) => console.log('  -', u));
} else console.log('OK: todos os recursos de cards estão cadastrados.');
console.log('Cards custom que a dashboard usa:', cardsCustom(final).join(', ') || 'nenhum');

if (!args.instalar) { ha.fechar(); process.exit(0); }

// 4) Criar a dashboard no cliente
if (faltando.length && !args['mesmo-com-faltas']) {
  console.error('\nNão instalei: corrija o mapa (ou acrescente --mesmo-com-faltas para instalar assim mesmo).');
  process.exit(1);
}
if (!urlPath.includes('-')) {
  console.error('O endereço da dashboard precisa ter um hífen (regra do HA). Ex.: --url voice-card');
  process.exit(1);
}
const titulo = typeof args.titulo === 'string' ? args.titulo : 'VOICE';
const dashboards = await ha.enviar({ type: 'lovelace/dashboards/list' });
const ja = dashboards.find((d) => d.url_path === urlPath);
if (ja && !args.sobrescrever) {
  console.error(`\nJá existe a dashboard /${urlPath} no cliente. Use outro --url ou acrescente --sobrescrever.`);
  process.exit(1);
}
if (!ja) {
  await ha.enviar({
    type: 'lovelace/dashboards/create', url_path: urlPath, title: titulo,
    icon: 'mdi:home-circle', show_in_sidebar: true, require_admin: false, mode: 'storage',
  });
  console.log(`Dashboard criada: /${urlPath}`);
}
await ha.enviar({ type: 'lovelace/config/save', url_path: urlPath, config: final });
console.log(`Configuração salva. Abra: ${url}/${urlPath}`);
ha.fechar();
