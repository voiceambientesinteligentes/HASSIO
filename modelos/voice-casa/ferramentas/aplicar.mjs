// APLICAR o modelo no cliente: troca as entidades da casa pelas do cliente
// (na dashboard E dentro do card JS próprio).
//
// Uso (PowerShell, dentro da pasta modelos\voice-casa):
//   1) Só gerar os arquivos (não precisa de acesso ao HA do cliente):
//        node ferramentas/aplicar.mjs --cliente joao-silva
//      -> clientes\joao-silva\dashboard-cliente.json  (a dashboard)
//      -> clientes\joao-silva\www\...                 (card e imagens: copiar para /config/www do cliente)
//
//   2) Conferir no HA do cliente (somente leitura):
//        $env:HA_URL="http://IP-DO-CLIENTE:8123"; $env:HA_TOKEN="<token do cliente>"
//        node ferramentas/aplicar.mjs --cliente joao-silva --verificar
//
//   3) Cadastrar o card e criar a dashboard no cliente (cria uma dashboard NOVA; não mexe nas outras):
//        node ferramentas/aplicar.mjs --cliente joao-silva --instalar --url voice-casa --titulo "VOICE"
//      Para substituir uma dashboard que já existe com o mesmo endereço, acrescente --sobrescrever.
//      Se faltar alguma entidade ou arquivo no cliente ele não instala (--mesmo-com-faltas força).

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  lerAmbiente, conectar, entidadesUsadas, cardsCustom, trocarEntidades, trocarTextos, RE_ENTIDADE,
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
const pastaModelo = path.join(base, 'modelo');
const pastaCliente = path.join(base, 'clientes', args.cliente);
const ler = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const semVersao = (u) => u.split('?')[0];

const modeloArq = path.join(pastaModelo, 'dashboard-modelo.json');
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
const prereqArq = path.join(pastaModelo, 'pre-requisitos.json');
const prereq = fs.existsSync(prereqArq) ? ler(prereqArq) : {};
const textosMapa = Object.fromEntries(Object.entries(mapa.textos || {}).filter(([k]) => !k.startsWith('_')));
const urlPath = typeof args.url === 'string' ? args.url : 'voice-casa';

// Arquivos de texto do card que recebem a troca de entidades/textos
const EXT_TEXTO = /\.(m?js|json|css|html|ya?ml)$/i;
function listar(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    const p = path.join(dir, d.name);
    return d.isDirectory() ? listar(p) : [p];
  });
}
const wwwModelo = path.join(pastaModelo, 'www');
const arquivosWww = listar(wwwModelo);

// Entidades usadas: dashboard + arquivos de texto do card
const usadasSet = new Set(entidadesUsadas(modelo));
for (const f of arquivosWww.filter((f) => EXT_TEXTO.test(f))) {
  (fs.readFileSync(f, 'utf8').match(RE_ENTIDADE) || []).forEach((e) => usadasSet.add(e));
}
const usadas = [...usadasSet].sort();

// 1) Conferir o mapa
const semPar = usadas.filter((e) => !ent[e]);
const dominioDiferente = Object.entries(ent)
  .filter(([de, para]) => para && de.split('.')[0] !== para.split('.')[0])
  .map(([de, para]) => `${de} -> ${para}`);
if (semPar.length) {
  console.log(`\nAINDA SEM ENTIDADE DO CLIENTE (${semPar.length}). Ficam com a entidade da casa:`);
  semPar.forEach((e) => console.log('  -', e));
}
if (dominioDiferente.length) {
  console.log('\nATENÇÃO, tipos diferentes (ex.: light trocada por switch). Confira se o card aceita:');
  dominioDiferente.forEach((l) => console.log('  -', l));
}

// 2) Gerar a dashboard do cliente
let final = trocarTextos(trocarEntidades(modelo, ent), textosMapa);
const dashCasa = prereq.exportado_de?.dashboard;
if (dashCasa && dashCasa !== urlPath) {
  final = JSON.parse(JSON.stringify(final).split(`"/${dashCasa}/`).join(`"/${urlPath}/`));
}
fs.mkdirSync(pastaCliente, { recursive: true });
fs.writeFileSync(path.join(pastaCliente, 'dashboard-cliente.json'), JSON.stringify(final, null, 2) + '\n');

// 3) Gerar a pasta www do cliente (card próprio com as entidades trocadas + imagens)
const wwwCliente = path.join(pastaCliente, 'www');
let trocadosJs = 0;
for (const f of arquivosWww) {
  const destino = path.join(wwwCliente, path.relative(wwwModelo, f));
  fs.mkdirSync(path.dirname(destino), { recursive: true });
  if (EXT_TEXTO.test(f)) {
    let t = fs.readFileSync(f, 'utf8');
    const antes = t;
    t = t.replace(RE_ENTIDADE, (e) => ent[e] || e);
    for (const [de, para] of Object.entries(textosMapa)) t = t.split(de).join(para);
    if (t !== antes) trocadosJs++;
    fs.writeFileSync(destino, t);
  } else fs.copyFileSync(f, destino);
}
console.log(`\nGerado: ${path.join(pastaCliente, 'dashboard-cliente.json')}`);
if (arquivosWww.length) console.log(`Gerado: ${wwwCliente} (${arquivosWww.length} arquivos, ${trocadosJs} com trocas). Copie para /config/www do cliente.`);
console.log(`Trocadas ${usadas.length - semPar.length} de ${usadas.length} entidades.`);

if (!args.verificar && !args.instalar) process.exit(0);

// 4) Conferir no HA do cliente
const { url, token } = lerAmbiente();
const ha = await conectar(url, token);
console.log('\nConectado no HA do cliente:', url);
const versao = (await ha.enviar({ type: 'get_config' })).version;
console.log('Versão do HA do cliente:', versao);

const estados = await ha.enviar({ type: 'get_states' });
const existentes = new Set(estados.map((s) => s.entity_id));
const usadasCliente = usadas.map((e) => ent[e] || e);
const faltando = [...new Set(usadasCliente)].filter((e) => !existentes.has(e));
if (faltando.length) {
  console.log(`\nENTIDADES QUE NÃO EXISTEM NO CLIENTE (${faltando.length}):`);
  faltando.forEach((e) => console.log('  -', e));
} else console.log('OK: todas as entidades existem no cliente.');

const recursos = await ha.tentar({ type: 'lovelace/resources' });
const urlsCliente = Array.isArray(recursos) ? recursos.map((r) => semVersao(r.url)) : [];

// Card próprio: arquivo copiado? recurso cadastrado?
const proprios = (prereq.cards_proprios || []).filter((c) => c.tipo !== 'importado pelo card');
const semArquivo = [];
for (const c of prereq.cards_proprios || []) {
  const r = await fetch(url + semVersao(c.recurso)).catch(() => null);
  if (!r || !r.ok) semArquivo.push(semVersao(c.recurso));
}
if (semArquivo.length) {
  console.log('\nARQUIVOS DO CARD QUE AINDA NÃO ESTÃO NO CLIENTE (copie clientes\\<nome>\\www para /config/www):');
  semArquivo.forEach((u) => console.log('  -', u));
} else if (proprios.length) console.log('OK: arquivos do card próprio estão no cliente.');
const semRecurso = proprios.filter((c) => !urlsCliente.includes(semVersao(c.recurso)));
if (semRecurso.length) console.log('Recursos a cadastrar (o --instalar faz isso):', semRecurso.map((c) => c.recurso).join(', '));

const marketCasa = (prereq.recursos_marketplace_cadastrados || []).map((r) => semVersao(r.url));
const faltaMarket = marketCasa.filter((u) => !urlsCliente.includes(u));
if (faltaMarket.length) {
  console.log('\nItens do Marketplace que a casa tem e o cliente não (confira se a dashboard usa):');
  faltaMarket.forEach((u) => console.log('  -', u));
}
console.log('Cards custom que a dashboard usa:', cardsCustom(final).join(', ') || 'nenhum');

if (!args.instalar) { ha.fechar(); process.exit(0); }

// 5) Instalar: cadastrar o card próprio e criar a dashboard
if ((faltando.length || semArquivo.length) && !args['mesmo-com-faltas']) {
  console.error('\nNão instalei: resolva as faltas acima (ou acrescente --mesmo-com-faltas).');
  process.exit(1);
}
if (!urlPath.includes('-')) {
  console.error('O endereço da dashboard precisa ter um hífen (regra do HA). Ex.: --url voice-casa');
  process.exit(1);
}
for (const c of semRecurso) {
  await ha.enviar({ type: 'lovelace/resources/create', res_type: c.tipo || 'module', url: c.recurso });
  console.log('Recurso cadastrado:', c.recurso);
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
console.log(`Configuração salva. Abra: ${url}/${urlPath}  (Ctrl+F5 na primeira vez)`);
ha.fechar();
