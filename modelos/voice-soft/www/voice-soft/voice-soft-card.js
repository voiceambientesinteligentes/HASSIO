/*
 * VOICE Soft · v1.1
 * Card próprio no estilo "soft UI" (neumorfismo): superfície única cinza-sálvia, sombras suaves,
 * um só laranja de destaque, modo claro e escuro, widgets "líquidos".
 *
 * Usa a MESMA configuração da VOICE Casa v8 (rooms, lights, climate/climates, media, extras, scenes),
 * então serve para qualquer cliente trocando só a config. Entidade que não existe no HA vira
 * "demonstração" (estado guardado no próprio card) quando demo: true.
 *
 * type: custom:voice-soft-card
 * brand: VOICE · name: Fernando · theme: auto | light | dark · demo: true
 * rooms: [{ id, name, zone: social|intima|servico, climate, media, media_name,
 *           temperature_sensor, humidity_sensor,
 *           lights: [{ name, group, icon, entity }], extras: [{ name, icon, entity, on_label, off_label }] }]
 * scenes: [{ name, sub, icon, entity }]
 */

const VS_CSS = `
:host { display:block; }
* { box-sizing:border-box; -webkit-tap-highlight-color:transparent; }
.root {
  --bg:#E4E8E2; --t1:#2B2F2C; --t2:#7B847C; --t3:#A3ABA3;
  --hi:rgba(255,255,255,.95); --lo:rgba(150,163,148,.55);
  --in-hi:rgba(255,255,255,.9); --in-lo:rgba(150,163,148,.6);
  --ac1:#FF8A4C; --ac2:#FF6A2B; --acg:rgba(255,110,50,.35);
  --dark-tile:#2E3331;
  font-family:'Inter','Plus Jakarta Sans',system-ui,sans-serif; color:var(--t1); background:var(--bg);
  min-height:var(--vs-h,100vh); padding:22px; transition:background .6s, color .6s;
  user-select:none; -webkit-user-select:none; position:relative;
}
.root.dark {
  --bg:#202325; --t1:#ECEEEC; --t2:#8C9490; --t3:#5D6461;
  --hi:rgba(255,255,255,.06); --lo:rgba(0,0,0,.6);
  --in-hi:rgba(255,255,255,.05); --in-lo:rgba(0,0,0,.65);
  --dark-tile:#16181A;
}
.up { background:var(--bg); border-radius:28px; box-shadow:-9px -9px 18px var(--hi), 10px 10px 22px var(--lo); transition:box-shadow .6s, background .6s; }
.in { background:var(--bg); border-radius:22px; box-shadow:inset -6px -6px 12px var(--in-hi), inset 6px 6px 12px var(--in-lo); transition:box-shadow .6s, background .6s; }
.btn { width:46px; height:46px; border-radius:50%; display:grid; place-items:center; cursor:pointer; color:var(--t2); flex:none;
  box-shadow:-5px -5px 10px var(--hi), 6px 6px 12px var(--lo); background:var(--bg); transition:box-shadow .25s, color .25s, transform .15s; }
.btn:active, .btn.pr { box-shadow:inset -4px -4px 8px var(--in-hi), inset 4px 4px 8px var(--in-lo); transform:scale(.97); }
.btn svg { width:20px; height:20px; }
.btn.sm { width:38px; height:38px; } .btn.sm svg { width:17px; height:17px; }
.btn.on { color:var(--ac2); }
a { cursor:pointer; }
.lbl { font-size:11px; letter-spacing:1.6px; text-transform:uppercase; color:var(--t3); font-weight:600; }
.mut { color:var(--t2); font-size:12px; }

/* ---------- layout ---------- */
.grid { display:grid; gap:22px; grid-template-columns:300px 1fr; align-items:start; max-width:1500px; margin:0 auto; }
.col { display:flex; flex-direction:column; gap:22px; min-width:0; }
.mob .grid { grid-template-columns:1fr; gap:20px; }
.mob.root { padding:18px 16px 30px; }
.tab .grid { grid-template-columns:280px 1fr; gap:20px; }
.tab.root { padding:20px; }

/* ---------- cabeçalho (relógio) ---------- */
.head { padding:22px 22px 18px; }
.head .top { display:flex; justify-content:space-between; align-items:flex-start; }
.head .date { font-size:34px; font-weight:600; letter-spacing:-1px; line-height:1.05; }
.head .date span { display:block; }
.head .brand { font-size:10px; letter-spacing:2.4px; color:var(--t3); font-weight:700; margin-bottom:8px; }
.head .hello { margin-top:10px; font-size:14px; color:var(--t2); }
.head .hello b { color:var(--t1); font-weight:600; }
.bar { margin-top:16px; padding:12px 12px 12px 18px; display:flex; align-items:center; gap:10px; }
.bar .tx { flex:1; min-width:0; }
.bar .tx small { display:block; font-size:10px; color:var(--t3); letter-spacing:.4px; }
.bar .tx b { font-size:22px; font-weight:600; letter-spacing:-.5px; }
.bar .tx b em { font-style:normal; font-size:10px; letter-spacing:1.4px; color:var(--t3); margin-left:6px; font-weight:700; }

/* tema: chave gosmenta sol/lua */
.tg { position:relative; width:64px; height:32px; border-radius:20px; cursor:pointer; flex:none; background:var(--bg); box-shadow:inset -3px -3px 6px var(--in-hi), inset 3px 3px 6px var(--in-lo); transition:background .4s, box-shadow .4s; }
.tg i { position:absolute; top:4px; left:4px; width:24px; height:24px; border-radius:50%; background:var(--bg);
  box-shadow:-3px -3px 6px var(--hi), 3px 3px 7px var(--lo); transition:left .45s cubic-bezier(.68,-0.55,.27,1.55), width .45s, background .4s; }
.tg.on { background:linear-gradient(90deg,var(--ac1),var(--ac2)); box-shadow:inset 3px 3px 7px rgba(170,60,10,.45), inset -2px -2px 5px rgba(255,190,150,.5); }
.tg.on i { left:36px; background:#fff; box-shadow:2px 2px 6px rgba(140,50,10,.4); }
.tg.go i { animation:goo .45s; }
@keyframes goo { 40% { width:38px; } 100% { width:24px; } }
.tg.th i::after { content:''; position:absolute; inset:6px; border-radius:50%; box-shadow:inset 4px -3px 0 0 var(--t3); }
.tg.th.on i::after { inset:7px; box-shadow:none; background:radial-gradient(circle,#FFB27A 45%,transparent 50%); }

/* ---------- lista de ambientes ---------- */
.rooms { padding:16px; display:flex; flex-direction:column; gap:6px; }
.rooms .zn { display:flex; gap:6px; padding:5px; margin-bottom:8px; border-radius:18px; }
.rooms .zn a { flex:1; text-align:center; font-size:11px; padding:8px 0; border-radius:14px; color:var(--t2); font-weight:600; transition:all .3s; }
.rooms .zn a.act { color:var(--t1); box-shadow:-3px -3px 7px var(--hi), 4px 4px 9px var(--lo); }
.rm { display:flex; align-items:center; gap:12px; padding:10px 12px; border-radius:18px; transition:box-shadow .3s; }
.rm.act { box-shadow:inset -4px -4px 9px var(--in-hi), inset 4px 4px 9px var(--in-lo); }
.rm .dot { width:8px; height:8px; border-radius:50%; background:var(--t3); opacity:.5; flex:none; transition:all .3s; }
.rm .dot.on { background:var(--ac2); opacity:1; box-shadow:0 0 10px var(--acg); }
.rm b { flex:1; font-size:14px; font-weight:500; }
.rm span { font-size:11px; color:var(--t2); }
.mob .rooms { flex-direction:row; overflow-x:auto; padding:10px; scrollbar-width:none; }
.mob .rooms::-webkit-scrollbar { display:none; }
.mob .rooms .zn { display:none; }
.mob .rm { flex:none; padding:10px 14px; }
.mob .rm span { display:none; }
.mob.inroom .head .date span:first-child, .mob.inroom .head .hello, .mob.inroom .head .bar { display:none; }
.mob.inroom .head { padding:14px 18px; } .mob.inroom .head .date { font-size:22px; } .mob.inroom .head .brand { margin-bottom:2px; }
.mob .rhead .nav { display:none; }
.mob .rhead { gap:12px; } .mob .rhead .st { gap:10px; flex-wrap:wrap; font-size:12px; }

/* ---------- pílula de cena (estilo "focusing") ---------- */
.pillrow { display:flex; gap:16px; align-items:center; padding:12px; }
.pill { flex:1; height:52px; border-radius:26px; display:flex; align-items:center; justify-content:center; gap:10px; font-size:14px; font-weight:500; color:var(--t2); cursor:pointer; transition:all .4s; }
.pill.on { color:#fff; background:linear-gradient(90deg,var(--ac1),var(--ac2)); box-shadow:0 8px 20px var(--acg), inset 0 1px 0 rgba(255,255,255,.35); }
.pill .pd { width:7px; height:7px; border-radius:50%; background:currentColor; }
.pill.on .pd { animation:pulse 1.6s infinite; }
@keyframes pulse { 50% { opacity:.3; transform:scale(.7); } }

/* ---------- mosaico da casa ---------- */
.mosaic { display:grid; grid-template-columns:repeat(auto-fill,minmax(190px,1fr)); gap:22px; }
.mob .mosaic { grid-template-columns:1fr 1fr; gap:14px; }
.tile { padding:18px; min-height:170px; display:flex; flex-direction:column; gap:10px; cursor:pointer; position:relative; transition:transform .2s; }
.tile:active { transform:scale(.98); }
.tile .tp { display:flex; justify-content:space-between; align-items:flex-start; }
.tile h3 { margin:0; font-size:16px; font-weight:600; letter-spacing:-.2px; }
.tile .zn { font-size:10px; letter-spacing:1.4px; text-transform:uppercase; color:var(--t3); font-weight:700; }
.tile .ft { margin-top:auto; display:flex; align-items:flex-end; justify-content:space-between; }
.tile .big { font-size:26px; font-weight:600; letter-spacing:-.8px; }
.tile .big small { font-size:12px; color:var(--t2); font-weight:500; margin-left:2px; }
.ring { width:58px; height:58px; position:relative; flex:none; }
.ring svg { position:absolute; inset:0; transform:rotate(-90deg); }
.ring b { position:absolute; inset:0; display:grid; place-items:center; font-size:12px; font-weight:600; }
.mob .tile { min-height:150px; padding:14px; }

/* ---------- cenas (orbes com anel, estilo "biometria") ---------- */
.scenes { padding:20px; }
.scenes .row { display:flex; gap:18px; flex-wrap:wrap; margin-top:14px; }
.orb { display:flex; flex-direction:column; align-items:center; gap:8px; cursor:pointer; width:84px; text-align:center; }
.orb .o { width:74px; height:74px; border-radius:50%; position:relative; display:grid; place-items:center; color:var(--t2);
  box-shadow:-6px -6px 12px var(--hi), 7px 7px 14px var(--lo); }
.orb .o .c { width:50px; height:50px; border-radius:50%; display:grid; place-items:center;
  box-shadow:inset -4px -4px 8px var(--in-hi), inset 4px 4px 8px var(--in-lo); }
.orb .o svg.r { position:absolute; inset:-4px; width:82px; height:82px; transform:rotate(-90deg); pointer-events:none; }
.orb .o svg.r circle { fill:none; stroke:var(--ac2); stroke-width:3; stroke-linecap:round; stroke-dasharray:245; stroke-dashoffset:245; transition:stroke-dashoffset .9s cubic-bezier(.4,0,.2,1); }
.orb.act .o svg.r circle { stroke-dashoffset:0; }
.orb.act .o { color:var(--ac2); }
.orb b { font-size:12px; font-weight:600; } .orb span { font-size:10px; color:var(--t2); margin-top:-6px; }
.orb ha-icon { --mdc-icon-size:22px; }
.mob .scenes .row { gap:8px; justify-content:space-between; flex-wrap:nowrap; }
.mob .orb { width:72px; } .mob .orb .o { width:60px; height:60px; } .mob .orb .o .c { width:40px; height:40px; }
.mob .orb .o svg.r { inset:-4px; width:68px; height:68px; } .mob .orb b { font-size:11px; }
.mob .pill { font-size:12px; height:46px; } .mob .pillrow { gap:10px; padding:10px; }

/* ---------- ambiente ---------- */
.rhead { display:flex; align-items:center; gap:16px; }
.rhead h1 { margin:0; font-size:44px; font-weight:600; letter-spacing:-1.6px; line-height:1; }
.rhead .st { display:flex; gap:18px; margin-top:8px; font-size:13px; color:var(--t2); }
.rhead .st b { color:var(--t1); font-weight:600; }
.rhead .sp { flex:1; }
.mob .rhead h1 { font-size:32px; }
.rgrid { display:grid; gap:22px; grid-template-columns:repeat(3,minmax(0,1fr)); }
.rgrid { grid-auto-flow:row dense; align-items:start; } .rgrid .wide { grid-column:span 2; }
.tab .rgrid { grid-template-columns:repeat(2,minmax(0,1fr)); gap:20px; }
.mob .rgrid .wide { grid-column:auto; }
.mob .rgrid { grid-template-columns:1fr; gap:18px; }
.card { padding:20px; display:flex; flex-direction:column; gap:12px; min-width:0; }
.card .ch { display:flex; justify-content:space-between; align-items:center; }
.card .ch b { font-size:15px; font-weight:600; }

/* botão giratório */
.knob { position:relative; width:190px; height:190px; margin:4px auto 0; touch-action:none; cursor:grab; }
.knob .disc { position:absolute; inset:19px; border-radius:50%; box-shadow:-8px -8px 16px var(--hi), 10px 10px 20px var(--lo); }
.knob .core { position:absolute; inset:45px; border-radius:50%; display:flex; flex-direction:column; align-items:center; justify-content:center; cursor:pointer;
  box-shadow:inset -5px -5px 10px var(--in-hi), inset 5px 5px 10px var(--in-lo); }
.knob .core b { font-size:38px; font-weight:600; letter-spacing:-1.5px; line-height:1; }
.knob .core b sup { font-size:15px; font-weight:500; margin-left:1px; }
.knob .core span { font-size:10px; letter-spacing:1.6px; text-transform:uppercase; color:var(--t3); margin-top:6px; font-weight:700; }
.knob svg { position:absolute; inset:0; overflow:visible; pointer-events:none; }
.knob .trk { fill:none; stroke:var(--t3); stroke-opacity:.25; stroke-width:4; stroke-linecap:round; }
.knob .val { fill:none; stroke:url(#vsg); stroke-width:5; stroke-linecap:round; filter:drop-shadow(0 0 6px var(--acg)); }
.knob .val.cool { stroke:#6FB6FF; filter:drop-shadow(0 0 6px rgba(111,182,255,.45)); }
.knob .tick { stroke:var(--t3); stroke-width:2; stroke-linecap:round; }
.knob .hand { stroke:var(--t1); stroke-width:2; stroke-linecap:round; }
.knob .hd { fill:#fff; stroke:var(--ac2); stroke-width:3; }
.knob.off .val, .knob.off .hd { opacity:.25; }
.mob .knob { width:200px; height:200px; } .mob .knob .disc { inset:20px; } .mob .knob .core { inset:47px; }

/* modo do ar */
.seg { display:flex; padding:5px; gap:4px; border-radius:18px; }
.seg a { flex:1; text-align:center; padding:10px 0; border-radius:14px; font-size:12px; color:var(--t2); font-weight:600; transition:all .35s; }
.seg a.act { color:#fff; background:linear-gradient(90deg,var(--ac1),var(--ac2)); box-shadow:0 6px 14px var(--acg); }
.seg a.act.cool { background:linear-gradient(90deg,#8CC6FF,#5AA6F5); box-shadow:0 6px 14px rgba(90,166,245,.35); }

/* tubos líquidos (pontos de luz / volume) */
.tubes { display:flex; gap:16px; justify-content:space-around; flex-wrap:wrap; }
.tb { display:flex; flex-direction:column; align-items:center; gap:8px; width:64px; }
.tb .pct { font-size:15px; font-weight:600; }
.tb .pct small { font-size:10px; color:var(--t2); }
.tube { position:relative; width:44px; height:140px; border-radius:24px; overflow:hidden; touch-action:none; cursor:ns-resize; }
.tube .fill { position:absolute; left:4px; right:4px; bottom:4px; border-radius:0 0 20px 20px; background:linear-gradient(180deg,var(--ac1),var(--ac2));
  box-shadow:0 0 14px var(--acg); transition:height .5s cubic-bezier(.34,1.56,.64,1); }
.tube.drag .fill { transition:none; }
.tube .fill svg { position:absolute; left:0; top:-7px; width:200%; height:8px; animation:wave 2.2s linear infinite; }
.tube .fill svg path { fill:var(--ac1); }
.tube.off .fill { height:0 !important; }
@keyframes wave { to { transform:translateX(-50%); } }
.tb b { font-size:12px; font-weight:500; text-align:center; line-height:1.2; }
.tb .g { font-size:9px; letter-spacing:1px; text-transform:uppercase; color:var(--t3); }
.tb ha-icon { --mdc-icon-size:18px; color:var(--t3); }
.tb.on ha-icon { color:var(--ac2); }
.mob .tube { height:140px; }

/* chave de ponto liga/desliga (sem dimmer) */
.sw { display:flex; align-items:center; gap:12px; padding:12px 14px; border-radius:18px; cursor:pointer; }
.sw b { flex:1; font-size:13px; font-weight:500; } .sw span { font-size:11px; color:var(--t2); }
.sw ha-icon { --mdc-icon-size:20px; color:var(--t3); } .sw.on ha-icon { color:var(--ac2); }

/* som: bolha líquida */
.mus { display:flex; gap:14px; align-items:center; }
.art { width:96px; height:96px; border-radius:24px; background:var(--dark-tile); position:relative; overflow:hidden; flex:none;
  box-shadow:-6px -6px 12px var(--hi), 8px 8px 16px var(--lo); }
.art svg { width:100%; height:100%; }
.art .bl { animation:blob 6s ease-in-out infinite; transform-origin:55px 55px; }
.art .bl2 { animation:blob2 5s ease-in-out infinite; transform-origin:55px 55px; }
.art .bl3 { animation:blob3 7s ease-in-out infinite; transform-origin:55px 55px; }
.art.pause .bl, .art.pause .bl2, .art.pause .bl3 { animation-play-state:paused; }
@keyframes blob { 50% { transform:translate(10px,-8px) scale(1.12); } }
@keyframes blob2 { 50% { transform:translate(-12px,10px) scale(.86); } }
@keyframes blob3 { 50% { transform:translate(6px,12px) scale(1.1); } }
.art i { position:absolute; top:10px; right:10px; width:9px; height:9px; border-radius:50%; background:#FF5A1F; box-shadow:0 0 0 3px rgba(255,255,255,.85); }
.mus .mt { flex:1; min-width:0; }
.mus .mt b { display:block; font-size:16px; font-weight:600; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.mus .mt span { font-size:12px; color:var(--t2); } .mus .mt .lbl { font-size:9px; display:block; margin-bottom:4px; }
.ctl { display:flex; gap:12px; justify-content:center; align-items:center; margin-top:4px; }
.vol { display:flex; align-items:center; gap:14px; }
.hbar { flex:1; height:16px; border-radius:10px; position:relative; touch-action:none; cursor:ew-resize; }
.hbar .fill { position:absolute; left:3px; top:3px; bottom:3px; border-radius:8px; background:linear-gradient(90deg,var(--ac1),var(--ac2)); box-shadow:0 0 10px var(--acg); transition:width .4s; }
.hbar.drag .fill { transition:none; }
.vol b { font-size:15px; font-weight:600; width:34px; text-align:right; }

/* extras (cortina, flap...) */
.ex { display:flex; align-items:center; gap:12px; padding:10px 4px; }
.ex b { flex:1; font-size:13px; font-weight:500; }
.ex span { font-size:11px; color:var(--t2); }
.ex ha-icon { --mdc-icon-size:20px; color:var(--t3); }
.demo { position:fixed; right:14px; bottom:12px; font-size:10px; letter-spacing:1.4px; color:var(--t3); font-weight:700; opacity:.7; pointer-events:none; }
.fade { animation:fd .45s ease; }
@keyframes fd { from { opacity:0; transform:translateY(8px); } }
`;

const VS_MODES = { off: "Desligado", cool: "Frio", heat: "Quente", dry: "Seco", fan_only: "Ventilar", auto: "Auto", heat_cool: "Auto" };
const VS_ORDER = ["auto", "heat_cool", "cool", "dry", "fan_only", "heat"];
const VS_ZONES = [["todos", "Todos"], ["social", "Social"], ["intima", "Íntima"], ["servico", "Serviço"]];
const VS_ICON = {
  back: '<path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
  next: '<path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
  power: '<path d="M12 3v8M6.3 6.8a8 8 0 1 0 11.4 0" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  play: '<path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/>',
  pause: '<path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="currentColor"/>',
  prev: '<path d="M7 6v12M18 6l-8 6 8 6z" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>',
  nextt: '<path d="M17 6v12M6 6l8 6-8 6z" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>',
  grid: '<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
};
const vsI = (n) => `<svg viewBox="0 0 24 24">${VS_ICON[n]}</svg>`;

/* atualiza o DOM existente para ficar igual ao novo HTML, mexendo só no que mudou */
function vsMorph(a, b) {
  if (a.nodeType !== b.nodeType || a.nodeName !== b.nodeName) { a.replaceWith(b.cloneNode(true)); return; }
  if (a.nodeType === 3 || a.nodeType === 8) { if (a.nodeValue !== b.nodeValue) a.nodeValue = b.nodeValue; return; }
  if (a.nodeType !== 1) return;
  for (const at of Array.from(a.attributes)) if (!b.hasAttribute(at.name)) a.removeAttribute(at.name);
  for (const at of Array.from(b.attributes)) if (a.getAttribute(at.name) !== at.value) a.setAttribute(at.name, at.value);
  vsMorphKids(a, b);
}
function vsMorphKids(a, b) {
  const ak = Array.from(a.childNodes), bk = Array.from(b.childNodes);
  bk.forEach((n, i) => { if (ak[i]) vsMorph(ak[i], n); else a.appendChild(n.cloneNode(true)); });
  for (let i = bk.length; i < ak.length; i++) ak[i].remove();
}

class VoiceSoftCard extends HTMLElement {
  setConfig(config) {
    if (!config || !Array.isArray(config.rooms) || !config.rooms.length) throw new Error("voice-soft-card: informe rooms: [...] na configuração do card");
    this._config = config;
    this._demoOn = config.demo !== false;
    if (!this._s) this._s = { view: "casa", zone: "todos", i: 0, scene: null };
    if (!this._demo) this._demo = {};
    this._entList = null;
    if (!this.shadowRoot) this._build();
    this._render();
  }
  set hass(h) {
    const old = this._hass;
    this._hass = h;
    if (!this._config) return;
    if (!old || this._ents().some((e) => old.states[e] !== h.states[e])) this._queue();
  }
  getCardSize() { return 12; }
  getGridOptions() { return { columns: "full", rows: "auto" }; }

  connectedCallback() {
    if (!document.getElementById("vs-font")) {
      const l = document.createElement("link");
      l.id = "vs-font"; l.rel = "stylesheet";
      l.href = "https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap";
      document.head.appendChild(l);
    }
    this._clock = setInterval(() => this._queue(), 30000);
    this._onResize = () => this._fit();
    window.addEventListener("resize", this._onResize);
    if (!this._ro && window.ResizeObserver) { this._ro = new ResizeObserver(() => this._fit()); this._ro.observe(this); }
    requestAnimationFrame(() => this._fit());
  }
  disconnectedCallback() { clearInterval(this._clock); window.removeEventListener("resize", this._onResize); }

  _build() {
    const sr = this.attachShadow({ mode: "open" });
    sr.innerHTML = `<style>${VS_CSS}</style><svg width="0" height="0" style="position:absolute"><defs>
      <linearGradient id="vsg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFA066"/><stop offset="1" stop-color="#FF5A1F"/></linearGradient>
      <filter id="goo"><feGaussianBlur in="SourceGraphic" stdDeviation="7"/><feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"/></filter>
      <radialGradient id="blobg" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#FFC9A3"/><stop offset=".55" stop-color="#FF8A4C"/><stop offset="1" stop-color="#F0561C"/></radialGradient>
    </defs></svg><div class="root"></div>`;
    this._root = sr.querySelector(".root");
    sr.addEventListener("click", (e) => this._click(e));
    sr.addEventListener("pointerdown", (e) => this._down(e));
  }

  _fit() {
    if (!this._root) return;
    const top = Math.max(0, this.getBoundingClientRect().top);
    this._root.style.setProperty("--vs-h", `${Math.max(400, window.innerHeight - top)}px`);
    const w = this._root.clientWidth || this.clientWidth;
    const mode = w < 720 ? "mob" : w < 1180 ? "tab" : "desk";
    if (mode !== this._mode) {
      this._mode = mode;
      ["mob", "tab", "desk"].forEach((m) => this._root.classList.toggle(m, m === mode));
    }
  }

  /* ---------- tema ---------- */
  _dark() {
    let t = null;
    try { t = localStorage.getItem("voice-soft-theme"); } catch (e) { /* sem localStorage */ }
    if (t) return t === "dark";
    const c = this._config.theme || "auto";
    if (c === "dark") return true;
    if (c === "light") return false;
    const h = new Date().getHours();
    return h >= 18 || h < 6;
  }

  /* ---------- estados: HA real ou demonstração ---------- */
  _ents() {
    if (this._entList) return this._entList;
    const c = this._config, out = [];
    c.rooms.forEach((r) => {
      (r.lights || []).forEach((l) => l.entity && out.push(l.entity));
      (r.extras || []).forEach((x) => x.entity && out.push(x.entity));
      ["climate", "media", "temperature_sensor", "humidity_sensor"].forEach((k) => r[k] && out.push(r[k]));
      (r.climates || []).forEach((x) => x.entity && out.push(x.entity));
    });
    (c.scenes || []).forEach((x) => x.entity && out.push(x.entity));
    return (this._entList = out);
  }
  _hash(s) { let h = 0; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; }
  _fake(e) {
    if (this._demo[e]) return this._demo[e];
    const d = e.split(".")[0], h = this._hash(e);
    let st;
    if (d === "light") st = { state: h % 3 ? "on" : "off", attributes: { brightness: Math.round(255 * (0.35 + (h % 50) / 100)), supported_color_modes: ["brightness"] } };
    else if (d === "climate") st = { state: h % 4 ? "cool" : "off", attributes: { temperature: 21 + (h % 4), current_temperature: 22.5 + (h % 20) / 10, min_temp: 16, max_temp: 30, target_temp_step: 1, hvac_modes: ["off", "auto", "cool", "dry", "fan_only"] } };
    else if (d === "media_player") st = { state: h % 2 ? "playing" : "paused", attributes: { volume_level: 0.28, media_title: "Bossa Nova Lounge", media_artist: "Playlist VOICE" } };
    else if (d === "sensor") st = { state: e.includes("hum") ? String(50 + (h % 15)) : (22 + (h % 30) / 10).toFixed(1), attributes: {} };
    else st = { state: h % 2 ? "on" : "off", attributes: {} };
    st.entity_id = e; st.demo = true;
    return (this._demo[e] = st);
  }
  _st(e) {
    if (!e) return undefined;
    const real = this._hass && this._hass.states[e];
    if (real) return real;
    return this._demoOn ? this._fake(e) : undefined;
  }
  _isDemo(e) { const s = this._st(e); return !!(s && s.demo); }
  _call(domain, service, data) {
    const ids = [].concat(data.entity_id || []);
    const real = ids.filter((e) => !this._isDemo(e));
    const fake = ids.filter((e) => this._isDemo(e));
    if (real.length && this._hass) this._hass.callService(domain, service, { ...data, entity_id: real });
    fake.forEach((e) => this._fakeCall(e, domain, service, data));
    if (fake.length) this._queue();
  }
  _fakeCall(e, domain, service, data) {
    const st = this._fake(e), a = st.attributes;
    if (service === "turn_on") { st.state = domain === "climate" ? (st._last || "cool") : "on"; if (data.brightness_pct != null) a.brightness = Math.round(data.brightness_pct * 2.55); }
    else if (service === "turn_off") { if (domain === "climate") st._last = st.state; st.state = "off"; }
    else if (service === "toggle") st.state = st.state === "on" ? "off" : "on";
    else if (service === "set_hvac_mode") st.state = data.hvac_mode;
    else if (service === "set_temperature") a.temperature = data.temperature;
    else if (service === "media_play_pause") st.state = st.state === "playing" ? "paused" : "playing";
    else if (service === "volume_set") a.volume_level = data.volume_level;
    this._demo[e] = { ...st, attributes: { ...a } };
  }

  _sync() {
    const c = this._config, s = this._s;
    if (this._demoOn && !this._primed) {
      this._primed = true;
      const r0 = c.rooms[0];
      [72, 55, 40, 60].forEach((b, k) => { const l = (r0.lights || [])[k]; const st = l && this._st(l.entity); if (st && st.demo) { st.state = "on"; if (st.attributes.brightness != null) st.attributes.brightness = Math.round(b * 2.55); } });
      const m0 = r0.media && this._st(r0.media); if (m0 && m0.demo) m0.state = "playing";
      const c0 = r0.climate && this._st(r0.climate); if (c0 && c0.demo) { c0.state = "cool"; c0.attributes.temperature = 22; }
    }
    s.lights = []; s.extras = []; s.climates = []; s.media = [];
    s.rooms = c.rooms.map((r) => {
      const cl = this._st(r.climate || (r.climates && r.climates[0] && r.climates[0].entity));
      const num = (e) => { const x = this._st(e); const n = x ? parseFloat(x.state) : NaN; return isNaN(n) ? null : n; };
      const temp = r.temperature_sensor ? num(r.temperature_sensor) : cl && cl.attributes.current_temperature != null ? cl.attributes.current_temperature : null;
      return { id: r.id, name: r.name, zone: r.zone || "todos", temp, hum: r.humidity_sensor ? num(r.humidity_sensor) : null, cfg: r };
    });
    c.rooms.forEach((r) => {
      (r.lights || []).forEach((l, j) => {
        const st = this._st(l.entity);
        const dim = !!(st && st.entity_id.startsWith("light.") && (st.attributes.supported_color_modes || ["brightness"]).some((m) => m !== "onoff"));
        const id = `${r.id}:${j}`;
        let bri = dim && st.attributes.brightness != null ? Math.max(1, Math.round(st.attributes.brightness / 2.55)) : 100;
        let on = !!(st && st.state === "on");
        const hl = this._held(id, on && bri);
        if (hl != null) { bri = hl; on = true; }
        s.lights.push({ id, name: l.name, icon: l.icon || "mdi:lightbulb-outline", group: l.group || "", room: r.id, entity: l.entity || null, linked: !!st, dim, on, bri });
      });
      (r.extras || []).forEach((x, j) => {
        const st = this._st(x.entity);
        s.extras.push({ id: `${r.id}:x${j}`, name: x.name, on_label: x.on_label || "ligado", off_label: x.off_label || "desligado", icon: x.icon || "mdi:toggle-switch-outline", room: r.id, entity: x.entity || null, linked: !!st, on: !!(st && ["on", "open", "playing"].includes(st.state)) });
      });
      const acs = r.climates ? r.climates.filter((x) => x.entity) : r.climate ? [{ entity: r.climate }] : [];
      acs.forEach((ac, k) => {
        const cl = this._st(ac.entity), a = cl ? cl.attributes : {};
        let target = a.temperature != null ? a.temperature : 22;
        const ht = this._held("clima:" + ac.entity, target);
        if (ht != null) target = ht;
        s.climates.push({ id: ac.entity, k, name: ac.name || "Ar", room: r.id, linked: !!cl, on: !!(cl && !["off", "unavailable"].includes(cl.state)), target, hvac: cl ? cl.state : "off",
          min: a.min_temp != null ? a.min_temp : 16, max: a.max_temp != null ? a.max_temp : 30, step: a.target_temp_step || 1,
          modes: VS_ORDER.filter((m) => (a.hvac_modes || []).includes(m)).filter((m, i, arr) => !(m === "heat_cool" && arr.includes("auto"))) });
      });
      if (r.media) {
        const mp = this._st(r.media), a = mp ? mp.attributes : {};
        let vol = a.volume_level != null ? Math.round(a.volume_level * 100) : 0;
        const hv = this._held("vol:" + r.media, vol);
        if (hv != null) vol = hv;
        s.media.push({ id: r.media, room: r.id, name: r.media_name || "Som Invisible", linked: !!mp, playing: !!(mp && mp.state === "playing"), vol,
          title: a.media_title || (mp ? (mp.state === "playing" ? "Tocando" : "Pausado") : "—"), artist: a.media_artist || a.media_album_name || "" });
      }
    });
  }

  /* valor escolhido no arraste fica valendo até o HA confirmar (ou 5 s), para o controle não "voltar" */
  _hold(k, v) { (this._s.hold = this._s.hold || {})[k] = { v, t: Date.now() + 5000 }; }
  _held(k, real) {
    const h = this._s.hold && this._s.hold[k];
    if (!h) return null;
    if (Date.now() > h.t || (real != null && real !== false && Math.abs(real - h.v) <= 1)) { delete this._s.hold[k]; return null; }
    return h.v;
  }

  /* ---------- utilidades ---------- */
  _queue() { if (this._qt || this._dragging) return; this._qt = requestAnimationFrame(() => { this._qt = null; this._render(); }); }
  _ls(r) { return this._s.lights.filter((l) => l.room === r && l.linked); }
  _level(r) { const on = this._ls(r).filter((l) => l.on); return on.length ? Math.round(on.reduce((a, l) => a + (l.dim ? l.bri : 100), 0) / on.length) : 0; }
  _cl(r) { return this._s.climates.find((x) => x.room === r); }
  _f(n) { return String(n).replace(".", ","); }
  _name() {
    if (this._config.name) return this._config.name;
    const n = this._hass && this._hass.user && this._hass.user.name;
    return n ? n.split(/[\s.]+/)[0].replace(/^./, (x) => x.toUpperCase()) : "";
  }
  _greet() { const h = new Date().getHours(); return h < 5 ? "Boa noite" : h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite"; }
  _onoff(ents, on) {
    this._s.hold = {};
    const by = {};
    ents.filter(Boolean).forEach((e) => { const d = e.split(".")[0]; (by[d] = by[d] || []).push(e); });
    Object.entries(by).forEach(([d, list]) => this._call(["light", "switch", "fan", "input_boolean"].includes(d) ? d : "homeassistant", on ? "turn_on" : "turn_off", { entity_id: list }));
  }
  _ring(p, size = 58, sw = 4) {
    const r = (size - sw) / 2 - 2, C = 2 * Math.PI * r;
    return `<svg viewBox="0 0 ${size} ${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--t3)" stroke-opacity=".25" stroke-width="${sw}"/>
      <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="url(#vsg)" stroke-width="${sw}" stroke-linecap="round" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${(C * (1 - p)).toFixed(1)}" style="transition:stroke-dashoffset .6s"/></svg>`;
  }
  /* arco do botão giratório: 270°, de 135° a 405° */
  _knob(kind, val, txt, unit, label, off, cool) {
    const cx = 110, cy = 110, R = 100;
    const pt = (a, rr = R) => [cx + rr * Math.cos((a * Math.PI) / 180), cy + rr * Math.sin((a * Math.PI) / 180)];
    const arc = (a0, a1) => { const [x0, y0] = pt(a0), [x1, y1] = pt(a1); return `M${x0.toFixed(1)} ${y0.toFixed(1)}A${R} ${R} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`; };
    const v = Math.max(0.002, Math.min(1, val)), end = 135 + 270 * v;
    const [hx, hy] = pt(end);
    let ticks = "";
    for (let k = 0; k <= 4; k++) { const a = 135 + k * 67.5; const [x0, y0] = pt(a, 70), [x1, y1] = pt(a, 78); ticks += `<line class="tick" x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${x1.toFixed(1)}" y2="${y1.toFixed(1)}"/>`; }
    return `<div class="knob ${off ? "off" : ""}" data-knob="${kind}">
      <div class="disc"></div>
      <svg viewBox="0 0 220 220"><path class="trk" d="${arc(135, 405)}"/><path class="val ${cool ? "cool" : ""}" d="${arc(135, end)}"/>${ticks}
        <circle class="hd" cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="7"/></svg>
      <div class="core" data-act="ktap" data-v="${kind}"><b>${txt}<sup>${unit}</sup></b><span>${label}</span></div>
    </div>`;
  }
  _wave() { return `<svg viewBox="0 0 120 8" preserveAspectRatio="none"><path d="M0 8V4Q7.5 0 15 4T30 4T45 4T60 4T75 4T90 4T105 4T120 4V8Z"/></svg>`; }

  /* ---------- desenho ---------- */
  _render() {
    if (!this._root || !this._config) return;
    this._sync();
    const s = this._s, dark = this._dark();
    const room = s.view === "sala" ? s.rooms[s.i] : null;
    this._root.classList.toggle("dark", dark);
    this._root.classList.toggle("inroom", !!room);
    const demo = this._demoOn && this._ents().some((e) => this._isDemo(e));
    const key = `${s.view}${s.view === "sala" ? s.i : s.zone}`;
    const html = `<div class="grid">
      <div class="col">${this._side(dark)}</div>
      <div class="col${key !== this._key ? " fade" : ""}">${room ? this._room(room) : this._casa()}</div>
    </div>${demo ? '<div class="demo">DEMONSTRAÇÃO</div>' : ""}`;
    if (key !== this._key || !this._root.firstElementChild) {
      // troca de tela (ambiente/casa): redesenha com a transição suave
      this._key = key;
      this._root.innerHTML = html;
    } else {
      // mesma tela: só atualiza o que mudou, sem piscar nem reiniciar animações
      const t = document.createElement("template");
      t.innerHTML = html;
      vsMorphKids(this._root, t.content);
    }
    this._fit();
  }

  _side(dark) {
    const s = this._s, c = this._config, d = new Date();
    const dd = `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`;
    const hh = `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
    const lit = s.rooms.filter((r) => this._ls(r.id).some((l) => l.on)).length;
    const nm = this._name();
    const zs = VS_ZONES.filter(([z]) => z === "todos" || s.rooms.some((r) => r.zone === z));
    const list = s.rooms.map((r, k) => ({ r, k })).filter(({ r }) => s.zone === "todos" || r.zone === s.zone);
    return `<div class="up head">
        <div class="top"><div><div class="brand">${c.brand || "VOICE"}</div><div class="date"><span>${dd}</span><span>${hh}</span></div></div>
          <div class="tg th ${dark ? "on" : ""}" data-act="theme" title="Claro / escuro"><i></i></div></div>
        <div class="hello">${this._greet()}${nm ? `, <b>${nm}</b>` : ""}</div>
        <div class="in bar"><div class="tx"><small>Ambientes acesos</small><b>${lit}<em>de ${s.rooms.length}</em></b></div>
          <a class="btn sm" data-act="home" title="Casa">${vsI("grid")}</a>
          <a class="btn sm" data-act="alloff" title="Apagar tudo">${vsI("power")}</a></div>
      </div>
      <div class="up rooms">
        ${zs.length > 2 ? `<div class="in zn">${zs.map(([z, t]) => `<a data-act="zone" data-v="${z}" class="${s.zone === z ? "act" : ""}">${t}</a>`).join("")}</div>` : ""}
        ${list.map(({ r, k }) => {
          const on = this._ls(r.id).filter((l) => l.on).length, tot = this._ls(r.id).length;
          return `<a class="rm ${s.view === "sala" && s.i === k ? "act" : ""}" data-act="room" data-v="${k}"><i class="dot ${on ? "on" : ""}"></i><b>${r.name}</b><span>${tot ? `${on}/${tot}` : ""}</span></a>`;
        }).join("")}
      </div>`;
  }

  _scenes() {
    const sc = this._config.scenes || [];
    if (!sc.length) return "";
    return `<div class="up scenes"><div class="lbl">Cenas</div><div class="row">${sc.map((x, k) => `
      <a class="orb ${this._s.scene === k ? "act" : ""}" data-act="scene" data-v="${k}"><div class="o"><div class="c"><ha-icon icon="${x.icon || "mdi:palette-outline"}"></ha-icon></div>
      <svg class="r" viewBox="0 0 82 82"><circle cx="41" cy="41" r="39"/></svg></div><b>${x.name}</b>${x.sub ? `<span>${x.sub}</span>` : ""}</a>`).join("")}</div></div>`;
  }

  _casa() {
    const s = this._s;
    const list = s.rooms.map((r, k) => ({ r, k })).filter(({ r }) => s.zone === "todos" || r.zone === s.zone);
    const playing = s.media.filter((m) => m.playing);
    const lit = s.lights.filter((l) => l.linked && l.on).length;
    return `
      <div class="up pillrow">
        <a class="pill ${lit ? "on" : ""}" data-act="alloff"><i class="pd"></i>${lit ? `${lit} ${lit === 1 ? "ponto aceso" : "pontos acesos"} · toque para apagar` : "Casa apagada"}</a>
        <a class="btn ${playing.length ? "on" : ""}" data-act="playall" title="Som">${vsI(playing.length ? "pause" : "play")}</a>
      </div>
      ${this._scenes()}
      <div class="mosaic">${list.map(({ r, k }) => {
        const lv = this._level(r.id), on = this._ls(r.id).filter((l) => l.on).length, tot = this._ls(r.id).length;
        const cl = this._cl(r.id);
        return `<div class="up tile" data-act="room" data-v="${k}">
          <div class="tp"><div><div class="zn">${{ social: "Social", intima: "Íntima", servico: "Serviço" }[r.zone] || ""}</div><h3>${r.name}</h3></div>
            ${tot ? `<a class="btn sm ${on ? "on" : ""}" data-act="quick" data-v="${r.id}">${vsI("power")}</a>` : ""}</div>
          <div class="ft"><div class="big">${r.temp != null ? `${this._f(Math.round(r.temp * 10) / 10)}<small>°</small>` : tot ? `${on}<small>/${tot} luzes</small>` : ""}
            ${cl ? `<div class="mut">${cl.on ? VS_MODES[cl.hvac] || cl.hvac : "ar desligado"}</div>` : ""}</div>
            ${tot ? `<div class="ring">${this._ring(lv / 100)}<b>${lv}%</b></div>` : ""}</div>
        </div>`;
      }).join("")}</div>`;
  }

  _room(r) {
    const s = this._s, ls = this._ls(r.id), lv = this._level(r.id), onN = ls.filter((l) => l.on).length;
    const cl = this._cl(r.id), m = s.media.find((x) => x.room === r.id), ex = s.extras.filter((x) => x.room === r.id);
    const dims = ls.filter((l) => l.dim), sws = ls.filter((l) => !l.dim);
    const cards = [];
    if (ls.length) {
      cards.push(`<div class="up card"><div class="ch"><b>Iluminação</b><span class="mut">${onN} de ${ls.length} pontos</span></div>
        ${this._knob("luz", lv / 100, lv, "%", "luz", !onN)}</div>`);
    }
    if (cl) {
      const span = cl.max - cl.min, cool = cl.hvac === "cool" || cl.hvac === "dry";
      cards.push(`<div class="up card"><div class="ch"><b>Climatização</b><span class="mut">${cl.on ? (VS_MODES[cl.hvac] || cl.hvac) : "desligado"}${r.temp != null ? ` · ${this._f(r.temp)}°` : ""}</span></div>
        ${this._knob("clima", (cl.target - cl.min) / span, this._f(cl.target), "°", cl.on ? VS_MODES[cl.hvac] || "" : "toque p/ ligar", !cl.on, cool)}
        ${cl.modes.length ? `<div class="in seg">${cl.modes.map((x) => `<a data-act="mode" data-v="${x}" class="${cl.on && cl.hvac === x ? "act" : ""} ${x === "cool" || x === "dry" ? "cool" : ""}">${VS_MODES[x]}</a>`).join("")}</div>` : ""}</div>`);
    }
    if (m) {
      cards.push(`<div class="up card"><div class="ch"><b>${m.name}</b><span class="mut">vol ${m.vol}</span></div>
        <div class="mus"><div class="art ${m.playing ? "" : "pause"}"><svg viewBox="0 0 110 110"><g filter="url(#goo)">
          <circle class="bl" cx="48" cy="58" r="26" fill="url(#blobg)"/><circle class="bl2" cx="66" cy="46" r="20" fill="url(#blobg)"/><circle class="bl3" cx="58" cy="66" r="16" fill="url(#blobg)"/></g></svg><i></i></div>
          <div class="mt"><span class="lbl">${m.playing ? "tocando agora" : "pausado"}</span><b>${m.title}</b><span>${m.artist || "&nbsp;"}</span></div></div>
        <div class="ctl"><a class="btn sm" data-act="mprev">${vsI("prev")}</a><a class="btn ${m.playing ? "on pr" : ""}" data-act="mplay">${vsI(m.playing ? "pause" : "play")}</a><a class="btn sm" data-act="mnext">${vsI("nextt")}</a></div>
        <div class="vol"><span class="lbl">Vol</span><div class="in hbar" data-hbar="vol"><div class="fill" style="width:calc(${m.vol}% - 6px)"></div></div><b>${m.vol}</b></div></div>`);
    }
    if (dims.length) {
      cards.push(`<div class="up card wide"><div class="ch"><b>Pontos de luz</b><a class="mut" data-act="roomoff">${onN ? "apagar todos" : ""}</a></div>
        <div class="tubes">${dims.map((l) => `<div class="tb ${l.on ? "on" : ""}"><div class="pct">${l.on ? l.bri : 0}<small>%</small></div>
          <div class="in tube ${l.on ? "" : "off"}" data-tube="${l.id}"><div class="fill" style="height:calc(${l.bri}% - 8px)">${this._wave()}</div></div>
          <ha-icon icon="${l.icon}"></ha-icon>${l.group ? `<span class="g">${l.group}</span>` : ""}<b>${l.name}</b></div>`).join("")}</div></div>`);
    }
    if (sws.length || ex.length) {
      let grp = null;
      cards.push(`<div class="up card"><div class="ch"><b>${sws.length ? "Pontos" : "Equipamentos"}</b><a class="mut" data-act="roomoff">${!dims.length && onN ? "apagar todos" : ""}</a></div>
        ${sws.map((l) => { const g = l.group && l.group !== grp ? `<div class="lbl" style="margin-top:6px">${(grp = l.group)}</div>` : "";
          return `${g}<div class="ex"><ha-icon icon="${l.icon}" style="${l.on ? "color:var(--ac2)" : ""}"></ha-icon><b>${l.name}</b><span>${l.on ? "aceso" : "apagado"}</span>
          <div class="tg ${l.on ? "on" : ""}" data-act="light" data-v="${l.id}"><i></i></div></div>`; }).join("")}
        ${ex.map((x) => `<div class="ex"><ha-icon icon="${x.icon}" style="${x.on ? "color:var(--ac2)" : ""}"></ha-icon><b>${x.name}</b><span>${x.on ? x.on_label : x.off_label}</span>
          <div class="tg ${x.on ? "on" : ""}" data-act="extra" data-v="${x.id}"><i></i></div></div>`).join("")}</div>`);
    }
    const n = s.rooms.length;
    return `<div class="rhead">
        <a class="btn" data-act="home">${vsI("back")}</a>
        <div><h1>${r.name}</h1><div class="st">${r.temp != null ? `<span><b>${this._f(r.temp)}°</b> temperatura</span>` : ""}${r.hum != null ? `<span><b>${Math.round(r.hum)}%</b> umidade</span>` : ""}${ls.length ? `<span><b>${lv}%</b> de luz</span>` : ""}</div></div>
        <div class="sp"></div>
        ${n > 1 ? `<a class="btn sm nav" data-act="go" data-v="-1">${vsI("back")}</a><a class="btn sm nav" data-act="go" data-v="1">${vsI("next")}</a>` : ""}
      </div>
      <div class="rgrid">${cards.join("")}</div>`;
  }

  /* ---------- toques ---------- */
  _click(e) {
    if (this._moved) { this._moved = false; return; }
    const t = e.target.closest("[data-act]");
    if (!t) return;
    const s = this._s, act = t.dataset.act, v = t.dataset.v;
    const room = s.rooms[s.i];
    switch (act) {
      case "theme": {
        const nd = !this._dark();
        try { localStorage.setItem("voice-soft-theme", nd ? "dark" : "light"); } catch (er) { /* ok */ }
        t.classList.toggle("on", nd); t.classList.add("go");
        this._root.classList.toggle("dark", nd);
        setTimeout(() => this._render(), 450);
        return;
      }
      case "home": s.view = "casa"; break;
      case "zone": s.zone = v; s.view = "casa"; break;
      case "room": s.i = +v; s.view = "sala"; break;
      case "go": { const n = s.rooms.length; s.i = (s.i + +v + n) % n; break; }
      case "quick": { e.stopPropagation(); const ls = this._ls(v); this._onoff(ls.map((l) => l.entity), !ls.some((l) => l.on)); s.scene = null; return; }
      case "alloff": { const ents = s.lights.filter((l) => l.linked && l.on).map((l) => l.entity); if (ents.length) this._onoff(ents, false); s.scene = null; return; }
      case "roomoff": { const ents = this._ls(room.id).filter((l) => l.on).map((l) => l.entity); if (ents.length) this._onoff(ents, false); return; }
      case "playall": { const p = s.media.filter((m) => m.playing); if (p.length) this._call("media_player", "media_pause", { entity_id: p.map((m) => m.id) }); else if (s.media[0]) this._call("media_player", "media_play", { entity_id: s.media[0].id }); return; }
      case "light": { const l = s.lights.find((x) => x.id === v); if (l) this._onoff([l.entity], !l.on); t.classList.toggle("on"); t.classList.add("go"); return; }
      case "extra": { const x = s.extras.find((y) => y.id === v); if (x && x.entity) this._call(x.entity.split(".")[0] === "cover" ? "cover" : "homeassistant", x.entity.startsWith("cover.") ? (x.on ? "close_cover" : "open_cover") : x.on ? "turn_off" : "turn_on", { entity_id: x.entity }); t.classList.toggle("on"); t.classList.add("go"); return; }
      case "mode": { const c = this._cl(room.id); if (c) this._call("climate", "set_hvac_mode", { entity_id: c.id, hvac_mode: v }); return; }
      case "ktap": {
        if (v === "luz") { const ls = this._ls(room.id); this._onoff(ls.map((l) => l.entity), !ls.some((l) => l.on)); s.scene = null; }
        if (v === "clima") { const c = this._cl(room.id); if (c) { if (c.on) this._call("climate", "turn_off", { entity_id: c.id }); else if (c.modes.includes("cool")) this._call("climate", "set_hvac_mode", { entity_id: c.id, hvac_mode: "cool" }); else this._call("climate", "turn_on", { entity_id: c.id }); } }
        return;
      }
      case "mplay": case "mprev": case "mnext": {
        const m = s.media.find((x) => x.room === room.id);
        if (m) this._call("media_player", { mplay: "media_play_pause", mprev: "media_previous_track", mnext: "media_next_track" }[act], { entity_id: m.id });
        return;
      }
      case "scene": {
        const sc = (this._config.scenes || [])[+v];
        if (sc && sc.entity && !this._isDemo(sc.entity)) { const d = sc.entity.split(".")[0]; this._call(d === "script" ? "script" : "scene", "turn_on", { entity_id: sc.entity }); }
        s.scene = +v; t.classList.add("act");
        setTimeout(() => this._render(), 900);
        return;
      }
      default: return;
    }
    this._render();
  }

  /* arrastar: botões giratórios, tubos e barra de volume */
  _down(e) {
    const knob = e.target.closest("[data-knob]"), tube = e.target.closest("[data-tube]"), bar = e.target.closest("[data-hbar]");
    const el = knob || tube || bar;
    if (!el) return;
    const s = this._s, room = s.rooms[s.i];
    const start = [e.clientX, e.clientY];
    let val = null, moved = false;
    const calc = (ev) => {
      const b = el.getBoundingClientRect();
      if (knob) {
        let a = (Math.atan2(ev.clientY - (b.top + b.height / 2), ev.clientX - (b.left + b.width / 2)) * 180) / Math.PI;
        a = (a - 135 + 360) % 360;
        if (a > 270) a = a > 315 ? 0 : 270;
        return a / 270;
      }
      if (tube) return 1 - Math.max(0, Math.min(1, (ev.clientY - b.top - 6) / (b.height - 12)));
      return Math.max(0, Math.min(1, (ev.clientX - b.left - 4) / (b.width - 8)));
    };
    const apply = (p, final) => {
      if (knob && knob.dataset.knob === "luz") {
        val = Math.max(1, Math.round(p * 100));
        if (final) { const ls = this._ls(room.id).filter((l) => l.dim); ls.forEach((l) => this._hold(l.id, val)); if (ls.length) this._call("light", "turn_on", { entity_id: ls.map((l) => l.entity), brightness_pct: val }); }
        else this._livKnob(knob, p, val, "%");
      } else if (knob && knob.dataset.knob === "clima") {
        const c = this._cl(room.id); if (!c) return;
        val = Math.round((c.min + p * (c.max - c.min)) / c.step) * c.step;
        if (final) { this._hold("clima:" + c.id, val); this._call("climate", "set_temperature", { entity_id: c.id, temperature: val }); }
        else this._livKnob(knob, (val - c.min) / (c.max - c.min), this._f(val), "°");
      } else if (tube) {
        val = Math.max(1, Math.round(p * 100));
        const l = s.lights.find((x) => x.id === tube.dataset.tube);
        if (final) { if (l) { this._hold(l.id, val); this._call("light", "turn_on", { entity_id: l.entity, brightness_pct: val }); } }
        else { tube.classList.remove("off"); tube.querySelector(".fill").style.height = `calc(${val}% - 8px)`; const pc = tube.parentElement.querySelector(".pct"); if (pc) pc.innerHTML = `${val}<small>%</small>`; }
      } else if (bar) {
        val = Math.round(p * 100);
        const m = s.media.find((x) => x.room === room.id);
        if (final) { if (m) { this._hold("vol:" + m.id, val); this._call("media_player", "volume_set", { entity_id: m.id, volume_level: val / 100 }); } }
        else { bar.querySelector(".fill").style.width = `calc(${val}% - 6px)`; const b = bar.parentElement.querySelector("b"); if (b) b.textContent = val; }
      }
    };
    const mv = (ev) => {
      if (!moved && Math.hypot(ev.clientX - start[0], ev.clientY - start[1]) < 6) return;
      if (!moved) { moved = true; this._dragging = true; el.classList.add("drag"); try { el.setPointerCapture(e.pointerId); } catch (er) { /* ok */ } }
      ev.preventDefault();
      apply(calc(ev), false);
    };
    const up = (ev) => {
      window.removeEventListener("pointermove", mv);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      el.classList.remove("drag");
      if (moved) {
        this._moved = true; setTimeout(() => { this._moved = false; }, 50);
        apply(calc(ev), true);
        this._dragging = false;
        setTimeout(() => this._render(), 60);
        setTimeout(() => this._queue(), 5200);
      } else if (tube) {
        const l = s.lights.find((x) => x.id === tube.dataset.tube);
        if (l) this._onoff([l.entity], !l.on);
      }
    };
    window.addEventListener("pointermove", mv, { passive: false });
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  }
  _livKnob(knob, p, txt, unit) {
    knob.classList.remove("off");
    const cx = 110, cy = 110, R = 100, v = Math.max(0.002, Math.min(1, p)), end = 135 + 270 * v;
    const pt = (a) => [cx + R * Math.cos((a * Math.PI) / 180), cy + R * Math.sin((a * Math.PI) / 180)];
    const [x0, y0] = pt(135), [x1, y1] = pt(end);
    knob.querySelector(".val").setAttribute("d", `M${x0.toFixed(1)} ${y0.toFixed(1)}A${R} ${R} 0 ${end - 135 > 180 ? 1 : 0} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`);
    const hd = knob.querySelector(".hd"); hd.setAttribute("cx", x1.toFixed(1)); hd.setAttribute("cy", y1.toFixed(1));
    knob.querySelector(".core b").innerHTML = `${txt}<sup>${unit}</sup>`;
  }
}

if (!customElements.get("voice-soft-card")) customElements.define("voice-soft-card", VoiceSoftCard);
window.customCards = window.customCards || [];
window.customCards.push({ type: "voice-soft-card", name: "VOICE Soft", description: "Painel VOICE no estilo soft UI (neumorfismo), claro e escuro." });
