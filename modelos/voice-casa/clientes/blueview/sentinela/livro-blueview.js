// VOICE Sentinela - Livro de incidentes Blue View
// Copia o livro do HA (\\192.168.2.22\media\sentinela\incidentes.csv) para o VOICESERVER
// e gera o relatorio dos ultimos N dias (padrao 30).
// Uso: node livro-blueview.js [dias]
// So LE o arquivo no HA; nao grava nada la.
const fs = require('fs');
const path = require('path');

const ORIGEM = '\\\\192.168.2.22\\media\\sentinela\\incidentes.csv';
const DESTINO = 'C:\\Users\\voice\\HASSIO\\backups-clientes\\blueview\\sentinela';
const dias = parseInt(process.argv[2] || '30', 10);

fs.mkdirSync(DESTINO, { recursive: true });
const hoje = new Date();
const carimbo = hoje.toISOString().slice(0, 10);
const txt = fs.readFileSync(ORIGEM, 'utf8');
fs.writeFileSync(path.join(DESTINO, 'incidentes.csv'), txt);            // copia mais recente
fs.writeFileSync(path.join(DESTINO, `incidentes_${carimbo}.csv`), txt); // historico semanal

const linhas = txt.split(/\r?\n/).filter(l => /^\d{4}-\d{2}-\d{2} /.test(l));
const ev = linhas.map(l => {
  const [dh, camada, sev, tipo, amb, disp, evento, det] = l.split(';');
  return { dh, d: new Date(dh.replace(' ', 'T')), camada, sev, tipo, amb, disp, evento, det };
});
const ini = new Date(hoje.getTime() - dias * 86400000);
const iniAnt = new Date(ini.getTime() - dias * 86400000);
const per = ev.filter(e => e.d >= ini && e.tipo !== 'resumo-diario' && e.camada !== 'TESTE');
const ant = ev.filter(e => e.d >= iniAnt && e.d < ini && e.tipo !== 'resumo-diario' && e.camada !== 'TESTE');
const antena = ev.filter(e => e.d >= ini && e.tipo === 'resumo-diario');

const conta = (arr, k) => {
  const m = {};
  arr.forEach(e => { const v = (typeof k === 'function' ? k(e) : e[k]) || '(sem)'; m[v] = (m[v] || 0) + 1; });
  return Object.entries(m).sort((a, b) => b[1] - a[1]);
};
const tab = (rows, h) => rows.length
  ? `| ${h.join(' | ')} |\n|${h.map(() => '---').join('|')}|\n` + rows.map(r => `| ${r.join(' | ')} |`).join('\n')
  : '_nada no periodo_';

const alvo = e => e.disp || e.evento;
const topDisp = conta(per, alvo).slice(0, 10);
const antMap = Object.fromEntries(conta(ant, alvo));
const errosAntena = {};
antena.forEach(e => {
  const m = /Antena: (\d+) erros e (\d+)/.exec(e.evento) || [0, 0, 0];
  const o = errosAntena[e.disp] || { e: 0, w: 0, dias: 0 };
  o.e += +m[1]; o.w += +m[2]; o.dias++; errosAntena[e.disp] = o;
});
const sozinho = per.filter(e => e.tipo === 'auto-correcao').length;
const pessoa = per.filter(e => e.tipo === 'alerta' || e.tipo === 'acao-manual').length;

const ruido = topDisp.filter(([k, n]) => {
  const evs = per.filter(e => alvo(e) === k);
  return evs.every(e => e.tipo === 'auto-correcao' || e.sev === 'P4' || e.sev === 'INFO');
});
const visita = topDisp.filter(([k, n]) => n >= 3 && per.some(e => alvo(e) === k && ['P1', 'P2', 'P3'].includes(e.sev)));

const md = `# Sentinela Blue View - Livro de incidentes
Periodo: ultimos ${dias} dias (ate ${carimbo}) | ${per.length} eventos (periodo anterior: ${ant.length})

## Resumo
- Resolvidos sozinhos pelo Sentinela: **${sozinho}**
- Alertas e acoes manuais: **${pessoa}**

## Por gravidade
${tab(conta(per, 'sev').map(([k, n]) => [k, n]), ['Gravidade', 'Eventos'])}

## Por camada
${tab(conta(per, 'camada').map(([k, n]) => [k, n]), ['Camada', 'Eventos'])}

## Ranking de dispositivos / pontos
${tab(topDisp.map(([k, n]) => [k, n, antMap[k] || 0, n > (antMap[k] || 0) ? 'piorou' : n < (antMap[k] || 0) ? 'melhorou' : 'igual']), ['Dispositivo', 'Eventos', 'Periodo anterior', 'Tendencia'])}

## Por ambiente
${tab(conta(per.filter(e => e.amb), 'amb').map(([k, n]) => [k, n]), ['Ambiente', 'Eventos'])}

## Antena Zigbee (soma dos resumos diarios)
${tab(Object.entries(errosAntena).sort((a, b) => b[1].e - a[1].e || b[1].w - a[1].w).slice(0, 10).map(([k, o]) => [k, o.e, o.w, o.dias]), ['Dispositivo', 'Erros', 'Avisos', 'Dias com registro'])}

## Pode sair do radar (so ruido, resolve sozinho)
${ruido.length ? ruido.map(([k, n]) => `- ${k} (${n})`).join('\n') : '_nenhum_'}

## Pede visita tecnica (falha que se repete)
${visita.length ? visita.map(([k, n]) => `- ${k} (${n})`).join('\n') : '_nenhum_'}
`;
const rel = path.join(DESTINO, `RELATORIO-livro_${carimbo}.md`);
fs.writeFileSync(rel, md);
console.log('copiado:', linhas.length, 'linhas | relatorio:', rel);
