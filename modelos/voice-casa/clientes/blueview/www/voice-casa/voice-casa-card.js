/*
 * VOICE · CASA — v8 (cliente)
 * Adaptado da VOICE Casa v7 (demo) mantendo o visual: mosaico de cômodos, render que escurece com a luz,
 * botões giratórios (Luz / Clima / Volume), pontos de luz, modo do ar e player.
 * Diferente da demo: cômodos e entidades vêm da configuração do card (YAML) e tudo usa os estados
 * e serviços reais do Home Assistant. Pontos liga/desliga aparecem como botão; sem entidade = "a vincular".
 * VOICE Ambientes Inteligentes
 *   type: custom:voice-casa-card
 */

const VK_CSS = `
:host { display:block; --sand:#d8c3a2; --sand2:216,195,162; --warm:255,196,128; --ink:#0f0f10; --card:#19191b; --line:rgba(255,255,255,.08); }
* { box-sizing:border-box; }
.root { position:relative; height:var(--vk-h,100vh); min-height:320px; overflow:hidden; background:var(--ink); color:#f3efe8;
  font-family:'Plus Jakarta Sans',system-ui,-apple-system,'Segoe UI',Roboto,sans-serif; -webkit-font-smoothing:antialiased; user-select:none; }
ha-icon { --mdc-icon-size:20px; display:inline-flex; }
.page { position:absolute; inset:0; display:grid; animation:fade .45s ease; }
@keyframes fade { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:none; } }

/* ---------- visão da casa ---------- */
.casa { grid-template-columns:320px 1fr; }
.side { padding:30px 26px 26px; border-right:1px solid var(--line); display:flex; flex-direction:column; gap:22px; overflow-y:auto; scrollbar-width:none; }
.side::-webkit-scrollbar { display:none; }
.brand { display:flex; align-items:center; gap:10px; font-size:11px; letter-spacing:3px; color:rgba(255,255,255,.55); }
.brand b { color:#fff; font-weight:800; letter-spacing:6px; font-size:14px; }
.brand i { font-style:normal; border:1px solid rgba(255,255,255,.2); border-radius:999px; padding:3px 8px; font-size:9px; letter-spacing:2px; margin-left:auto; }
.hello { font-size:13px; color:rgba(255,255,255,.55); }
.hello h2 { margin:6px 0 0; font-size:36px; font-weight:300; color:#fff; letter-spacing:-1px; line-height:1.05; }
.hello h2 em { font-style:normal; color:var(--sand); }
.now { display:grid; grid-template-columns:1fr 1fr; gap:10px; }
.now div { background:var(--card); border:1px solid var(--line); border-radius:18px; padding:14px; }
.now b { display:block; font-size:24px; font-weight:300; }
.now span { font-size:11px; color:rgba(255,255,255,.5); }
.now ha-icon { --mdc-icon-size:18px; color:var(--sand); float:right; }
.lbl { font-size:10px; letter-spacing:3px; text-transform:uppercase; color:rgba(255,255,255,.4); margin-bottom:-10px; }
.scn { display:flex; flex-direction:column; gap:6px; }
.scn a { display:flex; align-items:center; gap:12px; padding:10px 12px; border-radius:14px; cursor:pointer; border:1px solid transparent; transition:all .25s; }
.scn a:hover { background:var(--card); }
.scn a .ic { width:38px; height:38px; border-radius:12px; background:var(--card); display:grid; place-items:center; color:var(--sand); border:1px solid var(--line); transition:all .25s; }
.scn a b { display:block; font-size:14px; font-weight:600; }
.scn a span { font-size:11px; color:rgba(255,255,255,.45); }
.scn a.act { background:rgba(var(--sand2),.12); border-color:rgba(var(--sand2),.35); }
.scn a.act .ic { background:var(--sand); color:#1a1611; }
.player { background:var(--card); border:1px solid var(--line); border-radius:20px; padding:16px; display:flex; gap:12px; align-items:center; }
.player .art { width:48px; height:48px; border-radius:12px; flex:none; background:linear-gradient(135deg,#d8c3a2,#7a5c3e); display:grid; place-items:center; color:#1a1611; }
.player .tx { flex:1; min-width:0; }
.player .tx b { display:block; font-size:13px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.player .tx span { font-size:11px; color:rgba(255,255,255,.5); }
.pbtn { width:40px; height:40px; border-radius:50%; display:grid; place-items:center; cursor:pointer; background:#fff; color:#111; flex:none; transition:transform .2s; }
.pbtn:hover { transform:scale(1.06); }
.eq { display:inline-flex; gap:2px; align-items:flex-end; height:10px; margin-right:6px; }
.eq i { width:2px; background:var(--sand); animation:eq 1s ease-in-out infinite; }
.eq i:nth-child(2) { animation-delay:.2s; } .eq i:nth-child(3) { animation-delay:.4s; }
@keyframes eq { 0%,100% { height:3px; } 50% { height:10px; } }

.main { padding:26px 30px 30px; display:flex; flex-direction:column; gap:18px; min-height:0; }
.bar { display:flex; align-items:center; gap:14px; }
.zones { display:flex; gap:4px; background:var(--card); border:1px solid var(--line); border-radius:999px; padding:4px; }
.zones a { padding:8px 16px; border-radius:999px; font-size:13px; cursor:pointer; color:rgba(255,255,255,.6); transition:all .25s; }
.zones a.act { background:#fff; color:#111; font-weight:600; }
.bar .clock { margin-left:auto; text-align:right; }
.bar .clock b { font-size:26px; font-weight:300; display:block; line-height:1; }
.bar .clock span { font-size:11px; color:rgba(255,255,255,.5); }
.allbtn { display:flex; align-items:center; gap:8px; padding:10px 16px; border-radius:999px; border:1px solid var(--line); font-size:13px; cursor:pointer; color:rgba(255,255,255,.75); }
.allbtn:hover { border-color:rgba(255,255,255,.3); color:#fff; }
.mosaic { flex:1; min-height:0; overflow-y:auto; scrollbar-width:none; display:grid; grid-template-columns:repeat(4,1fr); grid-auto-rows:minmax(150px,1fr); grid-auto-flow:dense; gap:14px; padding-bottom:4px; }
.mosaic::-webkit-scrollbar { display:none; }
.tile { position:relative; border-radius:22px; overflow:hidden; cursor:pointer; background:#000; isolation:isolate; transition:transform .35s cubic-bezier(.2,.7,.2,1); }
.tile:hover { transform:translateY(-3px); }
.tile.big { grid-column:span 2; grid-row:span 2; }
.tile.wide { grid-column:span 2; }
.tile .im { position:absolute; inset:0; background-size:cover; background-position:center; transition:filter 1.8s cubic-bezier(.45,0,.25,1), transform .8s ease; }
.tile:hover .im { transform:scale(1.04); }
.tile .nt { position:absolute; inset:0; background:linear-gradient(180deg, rgba(8,14,30,.35), rgba(5,8,18,.7)); opacity:0; transition:opacity 1.8s cubic-bezier(.45,0,.25,1); }
.tile.off .nt { opacity:1; }
.tile::after { content:""; position:absolute; inset:0; background:linear-gradient(180deg, rgba(0,0,0,.35) 0%, transparent 35%, transparent 55%, rgba(0,0,0,.75) 100%); }
.tile .tp { position:absolute; top:14px; left:16px; right:14px; display:flex; justify-content:space-between; align-items:center; z-index:2; font-size:12px; }
.tile .tp span { background:rgba(0,0,0,.35); backdrop-filter:blur(8px); -webkit-backdrop-filter:blur(8px); padding:5px 10px; border-radius:999px; }
.tile .qt { width:38px; height:38px; border-radius:50%; display:grid; place-items:center; background:rgba(0,0,0,.35); backdrop-filter:blur(8px); -webkit-backdrop-filter:blur(8px); border:1px solid rgba(255,255,255,.18); transition:all .25s; }
.tile .qt ha-icon { --mdc-icon-size:18px; }
.tile .qt.on { background:rgb(var(--warm)); color:#2a1a08; border-color:transparent; box-shadow:0 0 18px rgba(var(--warm),.6); }
.tile .bt { position:absolute; left:18px; right:16px; bottom:16px; z-index:2; display:flex; align-items:flex-end; justify-content:space-between; gap:10px; }
.tile .bt h3 { margin:0; font-size:20px; font-weight:500; letter-spacing:-.3px; }
.tile.big .bt h3 { font-size:40px; font-weight:300; letter-spacing:-1.5px; }
.tile .bt p { margin:3px 0 0; font-size:12px; color:rgba(255,255,255,.7); }
.tile .lv { font-size:12px; color:rgba(255,255,255,.75); text-align:right; white-space:nowrap; }
.tile .lv b { display:block; font-size:22px; font-weight:300; color:#fff; }
.tile.off .lv b { color:rgba(255,255,255,.45); }
.chips { display:flex; gap:6px; margin-top:8px; flex-wrap:wrap; }
.chips i { font-style:normal; font-size:11px; padding:4px 9px; border-radius:999px; background:rgba(0,0,0,.35); backdrop-filter:blur(8px); -webkit-backdrop-filter:blur(8px); display:flex; align-items:center; gap:5px; }
.chips i ha-icon { --mdc-icon-size:13px; }

/* ---------- console do cômodo ---------- */
.sala { grid-template-columns:1fr 440px; gap:22px; padding:22px; }
.frame { position:relative; border-radius:30px; overflow:hidden; background:#000; min-height:0; }
.frame .im { position:absolute; inset:0; background-size:cover; background-position:center; transition:filter 1.8s cubic-bezier(.45,0,.25,1); }
.frame .warm, .frame .nt { transition:opacity 1.8s cubic-bezier(.45,0,.25,1) !important; }
.frame.live .im { transition:filter .12s linear; }
.frame.live .warm, .frame.live .nt { transition:opacity .12s linear !important; }
.frame .warm { position:absolute; inset:0; pointer-events:none; transition:opacity .8s; background:radial-gradient(70% 60% at 50% 45%, rgba(var(--warm),.25), transparent 70%); mix-blend-mode:soft-light; }
.frame .nt { position:absolute; inset:0; pointer-events:none; transition:opacity .8s; background:linear-gradient(180deg, rgba(8,14,30,.5), rgba(5,8,18,.75)); }
.frame .sh { position:absolute; inset:0; pointer-events:none; background:linear-gradient(180deg, rgba(0,0,0,.45) 0%, transparent 25%, transparent 55%, rgba(0,0,0,.8) 100%); }
.ftop { position:absolute; top:20px; left:20px; right:20px; display:flex; gap:10px; align-items:center; z-index:2; }
.rbtn { height:44px; min-width:44px; padding:0 16px; border-radius:999px; display:flex; align-items:center; gap:8px; cursor:pointer; font-size:13px;
  background:rgba(0,0,0,.35); backdrop-filter:blur(10px); -webkit-backdrop-filter:blur(10px); border:1px solid rgba(255,255,255,.18); transition:all .2s; }
.rbtn:hover { background:#fff; color:#111; }
.rbtn.sq { padding:0; justify-content:center; }
.ftop .sp { flex:1; }
.fbot { position:absolute; left:30px; right:30px; bottom:28px; z-index:2; }
.fbot .meta { font-size:12px; letter-spacing:3px; text-transform:uppercase; color:rgba(255,255,255,.7); }
.fbot h1 { margin:8px 0 0; font-size:84px; line-height:.95; font-weight:200; letter-spacing:-3.5px; animation:fade .5s ease; }
.fbot .facts { display:flex; gap:24px; margin-top:16px; font-size:13px; color:rgba(255,255,255,.85); }
.fbot .facts b { font-weight:600; color:#fff; }

.console { display:flex; flex-direction:column; gap:14px; min-height:0; overflow-y:auto; scrollbar-width:none; }
.console::-webkit-scrollbar { display:none; }
.box { background:var(--card); border:1px solid var(--line); border-radius:26px; padding:20px; }
.box h4 { margin:0 0 14px; font-size:10px; letter-spacing:3px; text-transform:uppercase; color:rgba(255,255,255,.45); font-weight:600; display:flex; justify-content:space-between; }
.box h4 a { cursor:pointer; color:var(--sand); letter-spacing:1px; text-transform:none; font-size:12px; }
.knobs { display:grid; grid-template-columns:repeat(3,1fr); gap:6px; }
.knob { display:flex; flex-direction:column; align-items:center; gap:8px; }
.kw { position:relative; width:118px; height:118px; touch-action:none; cursor:grab; }
.kw svg { width:100%; height:100%; display:block; overflow:visible; }
.kw .core { position:absolute; inset:18px; border-radius:50%; display:flex; flex-direction:column; align-items:center; justify-content:center; cursor:pointer;
  background:radial-gradient(circle at 50% 30%, #2a2a2d, #141416); box-shadow:inset 0 1px 0 rgba(255,255,255,.08), 0 8px 18px rgba(0,0,0,.45); transition:background .3s; }
.kw .core:hover { background:radial-gradient(circle at 50% 30%, #333337, #161618); }
.kw .core b { font-size:26px; font-weight:300; line-height:1; letter-spacing:-.5px; }
.kw .core b small { font-size:12px; }
.kw .core span { font-size:9px; letter-spacing:2px; text-transform:uppercase; color:rgba(255,255,255,.5); margin-top:5px; }
.kw.off .core b { opacity:.4; }
.kw.na { opacity:.3; pointer-events:none; }
.knob > div:last-child { font-size:11px; color:rgba(255,255,255,.55); text-align:center; line-height:1.35; }
.knob > div:last-child b { display:block; color:#fff; font-weight:600; font-size:12px; }
.row { display:flex; align-items:center; gap:12px; padding:9px 0; border-top:1px solid var(--line); }
.row:first-of-type { border-top:none; }
.row .lt { width:36px; height:36px; border-radius:12px; display:grid; place-items:center; cursor:pointer; background:#232326; transition:all .25s; flex:none; }
.row .lt ha-icon { --mdc-icon-size:18px; }
.row .lt.on { background:rgb(var(--warm)); color:#2a1a08; box-shadow:0 0 14px rgba(var(--warm),.45); }
.row .nm { width:92px; font-size:13px; flex:none; }
.row input { flex:1; -webkit-appearance:none; appearance:none; height:6px; border-radius:999px; outline:none; cursor:pointer;
  background:linear-gradient(90deg, rgb(var(--warm)) var(--p), #2c2c30 var(--p)); }
.row input.dis { background:#2c2c30; }
.row input::-webkit-slider-thumb { -webkit-appearance:none; width:18px; height:18px; border-radius:50%; background:#fff; box-shadow:0 2px 6px rgba(0,0,0,.5); }
.row input::-moz-range-thumb { width:18px; height:18px; border-radius:50%; background:#fff; border:none; }
.row .pc { width:40px; text-align:right; font-size:12px; color:rgba(255,255,255,.6); flex:none; }
.modes { display:flex; gap:6px; }
.modes a { flex:1; text-align:center; padding:9px 0; border-radius:12px; font-size:12px; cursor:pointer; background:#232326; color:rgba(255,255,255,.65); transition:all .2s; }
.modes a.act { background:#9fd3ff; color:#0b1b29; font-weight:600; }
.nav2 { display:flex; gap:8px; }
.nav2 a { flex:1; display:flex; align-items:center; gap:10px; padding:10px; border-radius:16px; cursor:pointer; background:var(--card); border:1px solid var(--line); font-size:12px; color:rgba(255,255,255,.7); }
.nav2 a i { width:44px; height:32px; border-radius:8px; background-size:cover; background-position:center; flex:none; }
.nav2 a:last-child { flex-direction:row-reverse; text-align:right; }
.nav2 a:hover { border-color:rgba(255,255,255,.25); color:#fff; }

/* ---------- responsivo ---------- */
.root.tablet .casa { grid-template-columns:1fr; grid-template-rows:auto 1fr; }
.root.tablet .side { border-right:none; border-bottom:1px solid var(--line); flex-direction:row; flex-wrap:wrap; align-items:center; padding:18px 24px; gap:14px 22px; overflow:visible; }
.root.tablet .side .lbl, .root.tablet .side .scn, .root.tablet .side .hello { display:none; }
.root.tablet .side .now { flex:1; grid-template-columns:repeat(4,1fr); min-width:420px; }
.root.tablet .side .player { flex:1; min-width:260px; }
.root.tablet .main { padding:18px 24px 24px; }
.root.tablet .mosaic { grid-template-columns:repeat(3,1fr); }
.root.tablet .sala { grid-template-columns:1fr; grid-template-rows:minmax(300px,44%) 1fr; }
.root.tablet .fbot h1 { font-size:60px; letter-spacing:-2px; }
.root.mobile { overflow-y:auto; }
.root.mobile .page { position:relative; inset:auto; min-height:100%; }
.root.mobile .side { padding:16px; gap:12px; }
.root.mobile .side .now { min-width:0; grid-template-columns:repeat(2,1fr); flex-basis:100%; }
.root.mobile .side .player { flex-basis:100%; }
.root.mobile .main { padding:14px 16px 20px; }
.root.mobile .bar { flex-wrap:wrap; }
.root.mobile .bar .clock, .root.mobile .allbtn span { display:none; }
.root.mobile .zones a { padding:7px 11px; font-size:12px; }
.root.mobile .mosaic { grid-template-columns:repeat(2,1fr); grid-auto-rows:140px; overflow:visible; }
.root.mobile .tile.big { grid-row:span 2; }
.root.mobile .tile.big .bt h3 { font-size:28px; }
.root.mobile .tile .bt h3 { font-size:16px; }
.root.mobile .tile .lv b { font-size:17px; }
.root.mobile .tile .chips { display:none; }
.root.mobile .sala { padding:12px; gap:12px; grid-template-rows:360px auto; }
.root.mobile .console { overflow:visible; }
.root.mobile .fbot { left:20px; right:20px; bottom:20px; }
.root.mobile .fbot h1 { font-size:46px; letter-spacing:-1.5px; }
.root.mobile .fbot .facts { gap:14px; flex-wrap:wrap; }
.root.mobile .kw { width:96px; height:96px; }
.root.mobile .kw .core { inset:14px; }
.root.mobile .kw .core b { font-size:20px; }
.root.mobile .box { padding:16px; }

/* ---------- v2: console sobreposto à imagem, botões com fundo transparente ---------- */
.sala { display:block; padding:0; }
.frame { position:absolute; inset:0; border-radius:0; }
.frame .sh { background:linear-gradient(180deg, rgba(0,0,0,.35) 0%, transparent 22%, transparent 58%, rgba(0,0,0,.65) 100%),
  linear-gradient(270deg, rgba(0,0,0,.42) 0%, rgba(0,0,0,.12) 32%, transparent 50%); }
.ftop { top:26px; left:30px; right:500px; }
.rbtn, .tile .qt { background:transparent; backdrop-filter:none; -webkit-backdrop-filter:none; border:1px solid rgba(255,255,255,.55); }
.rbtn:hover { background:rgba(255,255,255,.14); color:#fff; }
.fbot { left:40px; right:500px; bottom:36px; }
.console { position:absolute; top:26px; right:34px; bottom:26px; width:420px; z-index:3; gap:6px; text-shadow:0 1px 10px rgba(0,0,0,.65); }
.box { background:transparent; border:none; border-radius:0; padding:14px 0 18px; border-bottom:1px solid rgba(255,255,255,.18); }
.box:last-of-type { border-bottom:none; }
.box h4 { color:rgba(255,255,255,.75); }
.kw .core, .kw .core:hover { background:transparent; box-shadow:none; border:1px solid rgba(255,255,255,.4); }
.kw .core:hover { border-color:#fff; }
.kw .core span { color:rgba(255,255,255,.75); }
.knob > div:last-child { color:rgba(255,255,255,.8); }
.row { border-top-color:rgba(255,255,255,.14); }
.row .lt { background:transparent; border:1px solid rgba(255,255,255,.5); }
.row .lt.on { border-color:transparent; }
.row .pc { color:rgba(255,255,255,.85); }
.row input { background:linear-gradient(90deg, rgb(var(--warm)) var(--p), rgba(255,255,255,.28) var(--p)); }
.row input.dis { background:rgba(255,255,255,.28); }
.modes a { background:transparent; border:1px solid rgba(255,255,255,.45); color:#fff; }
.modes a.act { background:#9fd3ff; border-color:#9fd3ff; color:#0b1b29; text-shadow:none; }
.player .tx span { color:rgba(255,255,255,.75); }
.nav2 a { background:transparent; border:1px solid rgba(255,255,255,.4); color:#fff; }
.nav2 a:hover { border-color:#fff; }

.root.tablet .sala, .root.mobile .sala { display:block; }
.root.tablet .frame .sh { background:linear-gradient(180deg, rgba(0,0,0,.35) 0%, transparent 18%, rgba(0,0,0,.15) 40%, rgba(0,0,0,.6) 100%); }
.root.tablet .ftop { right:24px; left:24px; }
.root.tablet .fbot { top:90px; bottom:auto; left:28px; right:28px; }
.root.tablet .console { top:auto; bottom:0; left:28px; right:28px; width:auto; height:56%; padding-bottom:20px; }
.root.mobile .sala { position:absolute; inset:0; min-height:0; }
.root.mobile .ftop { top:16px; left:16px; right:16px; }
.root.mobile .fbot { top:72px; left:18px; right:18px; bottom:auto; }
.root.mobile .console { left:16px; right:16px; height:62%; overflow-y:auto; }
.root.mobile .box { padding:12px 0 14px; }

/* ---------- v4: reorganização por aparelho ---------- */
.scn2 { display:none; gap:8px; overflow-x:auto; scrollbar-width:none; flex:none; padding:2px 0; }
.scn2::-webkit-scrollbar { display:none; }
.scn2 a { flex:none; display:flex; align-items:center; gap:8px; padding:9px 15px; border-radius:999px; font-size:13px; cursor:pointer; border:1px solid var(--line); background:var(--card); color:rgba(255,255,255,.8); transition:all .25s; }
.scn2 a ha-icon { --mdc-icon-size:16px; color:var(--sand); }
.scn2 a.act { background:var(--sand); color:#1a1611; border-color:var(--sand); }
.scn2 a.act ha-icon { color:#1a1611; }
.root.tablet .scn2 { display:flex; }

.main, .side { min-width:0; }
.zones a, .allbtn { white-space:nowrap; }
.root.tablet .casa { grid-template-columns:minmax(0,1fr); }
.root.tland .zones a { padding:7px 11px; font-size:12px; }
.root.tland .allbtn span, .root.tland .bar .clock { display:none; }

/* celular em pé */
.root.mobile .brand { flex-basis:100%; }
.root.mobile .side .now { grid-template-columns:repeat(4,1fr); gap:6px; }
.root.mobile .side .now div { padding:10px 8px; border-radius:14px; }
.root.mobile .side .now b { font-size:19px; }
.root.mobile .side .now span { font-size:10px; line-height:1.2; display:block; }
.root.mobile .side .now ha-icon { display:none; }
.root.mobile .side .player { padding:10px 12px; border-radius:16px; }
.root.mobile .side .player .art { width:38px; height:38px; }
.root.mobile .side .pbtn { width:36px; height:36px; }
.root.mobile .main { gap:12px; }
.root.mobile .bar { flex-wrap:nowrap; gap:8px; }
.root.mobile .zones { flex:1; min-width:0; justify-content:space-between; overflow-x:auto; scrollbar-width:none; }
.root.mobile .zones a { padding:7px 10px; }
.root.mobile .allbtn { padding:10px; flex:none; }
.root.mobile .box h4 span { display:none; }
.root.mobile .row .nm { width:74px; }
.root.mobile .modes a { font-size:11px; }

/* tablet deitado: coluna lateral e console à direita, como no computador */
.root.tland .casa { grid-template-columns:270px minmax(0,1fr); grid-template-rows:none; }
.root.tland .side { border-bottom:none; border-right:1px solid var(--line); flex-direction:column; flex-wrap:nowrap; align-items:stretch; padding:22px 18px; gap:18px; overflow-y:auto; }
.root.tland .side .hello { display:block; }
.root.tland .side .hello h2 { font-size:28px; }
.root.tland .side .lbl { display:block; }
.root.tland .side .scn { display:flex; }
.root.tland .side .now { flex:none; min-width:0; grid-template-columns:1fr 1fr; }
.root.tland .side .player { flex:none; min-width:0; }
.root.tland .scn2 { display:none; }
.root.tland .main { padding:20px 22px 22px; }
.root.tland .frame .sh { background:linear-gradient(180deg, rgba(0,0,0,.35) 0%, transparent 22%, transparent 58%, rgba(0,0,0,.65) 100%), linear-gradient(270deg, rgba(0,0,0,.45) 0%, rgba(0,0,0,.12) 38%, transparent 55%); }
.root.tland .ftop { left:24px; right:396px; }
.root.tland .fbot { top:auto; bottom:28px; left:28px; right:400px; }
.root.tland .fbot h1 { font-size:56px; }
.root.tland .console { top:20px; bottom:20px; right:24px; left:auto; width:350px; height:auto; padding-bottom:0; }
.root.tland .kw { width:100px; height:100px; }
.root.tland .kw .core { inset:15px; }
.root.tland .kw .core b { font-size:21px; }
.root.tland .box h4 span { display:none; }
.root.tland .row .nm { width:72px; }

/* celular deitado: tudo compacto, controles à direita da foto */
.root.pland { overflow-y:auto; }
.root.pland .page.casa { position:relative; inset:auto; min-height:100%; }
.root.pland .side { padding:12px 18px; gap:10px 16px; flex-wrap:nowrap; }
.root.pland .side .player { display:none; }
.root.pland .side .now { min-width:0; gap:6px; }
.root.pland .side .now div { padding:8px 10px; border-radius:12px; }
.root.pland .side .now b { font-size:17px; display:inline; margin-right:6px; }
.root.pland .side .now span { font-size:10px; }
.root.pland .side .now ha-icon { display:none; }
.root.pland .main { padding:12px 18px 18px; gap:10px; }
.root.pland .bar .clock { display:none; }
.root.pland .zones a { padding:6px 12px; font-size:12px; }
.root.pland .allbtn { padding:8px 12px; }
.root.pland .scn2 a { padding:7px 12px; font-size:12px; }
.root.pland .mosaic { grid-template-columns:repeat(4,1fr); grid-auto-rows:118px; overflow:visible; gap:10px; }
.root.pland .tile .bt h3 { font-size:15px; }
.root.pland .tile.big .bt h3 { font-size:28px; }
.root.pland .tile .lv b { font-size:16px; }
.root.pland .tile .chips, .root.pland .tile .bt p { display:none; }
.root.pland .tile .tp { top:8px; left:10px; right:8px; }
.root.pland .tile .qt { width:32px; height:32px; }
.root.pland .frame .sh { background:linear-gradient(180deg, rgba(0,0,0,.4) 0%, transparent 30%, transparent 55%, rgba(0,0,0,.6) 100%), linear-gradient(270deg, rgba(0,0,0,.5) 0%, rgba(0,0,0,.2) 45%, transparent 60%); }
.root.pland .ftop { top:12px; left:16px; right:16px; }
.root.pland .rbtn { height:38px; min-width:38px; }
.root.pland .fbot { top:auto; bottom:16px; left:20px; right:54%; }
.root.pland .fbot .meta { font-size:10px; }
.root.pland .fbot h1 { font-size:40px; letter-spacing:-1.5px; }
.root.pland .fbot .facts { gap:12px; flex-wrap:wrap; font-size:12px; margin-top:8px; }
.root.pland .console { top:58px; bottom:0; right:16px; left:auto; width:50%; height:auto; padding-bottom:12px; overflow-y:auto; }
.root.pland .box { padding:8px 0 12px; }
.root.pland .box h4 { margin-bottom:8px; }
.root.pland .box h4 span { display:none; }
.root.pland .kw { width:84px; height:84px; }
.root.pland .kw .core { inset:12px; }
.root.pland .kw .core b { font-size:18px; }
.root.pland .kw .core span { font-size:8px; letter-spacing:1px; }
.root.pland .row { padding:5px 0; }
.root.pland .row .lt { width:30px; height:30px; }
`;







/* ---------- v8 (cliente): CSS extra para pontos liga/desliga, extras e "a vincular" ---------- */
const VK_CSS_V8 = `
.row .st { flex:1; font-size:12px; color:rgba(255,255,255,.7); }
.row.tg .nm { flex:1; width:auto; }
.row.tg .pc { width:auto; }
.row.na { opacity:.45; }
.row.na .lt { border-style:dashed; cursor:default; }
.grp { font-size:10px; letter-spacing:2px; text-transform:uppercase; color:rgba(255,255,255,.55); padding:10px 0 2px; }
.grp:first-of-type { padding-top:0; }
.row .lt.ex.on { background:#9fd3ff; color:#0b1b29; box-shadow:0 0 14px rgba(159,211,255,.45); }
`;

/* escala de temperatura do ar: 18 azul > 21 ciano > 24 ambar > 27 laranja > 30 vermelho */
const VK_TS = [[0, [40, 120, 255]], [0.25, [80, 210, 255]], [0.5, [255, 205, 110]], [0.75, [255, 130, 50]], [1, [255, 45, 45]]];
const VK_MODES = { off: "Desligado", cool: "Frio", heat: "Quente", dry: "Seco", fan_only: "Ventilar", auto: "Auto", heat_cool: "Auto" };
const VK_DIAS = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];

class VoiceCasaCard extends HTMLElement {
  setConfig(config) {
    if (!config || !Array.isArray(config.rooms) || !config.rooms.length) throw new Error("voice-casa-card: informe rooms: [...] na configuração do card");
    this._config = config;
    if (!this._s) this._s = { view: config.start_room ? "sala" : "casa", zone: "todos", i: 0, scene: null, ovr: null };
    if (config.start_room) { const k = config.rooms.findIndex((r) => r.id === config.start_room); if (k >= 0) this._s.i = k; }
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
    if (!document.getElementById("vk-font")) {
      const l = document.createElement("link");
      l.id = "vk-font"; l.rel = "stylesheet";
      l.href = "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@200;300;400;500;600;800&display=swap";
      document.head.appendChild(l);
    }
    this._clock = setInterval(() => { const c = this.shadowRoot && this.shadowRoot.querySelector(".clock b"); if (c) c.textContent = this._time(); }, 20000);
    this._onResize = () => this._fit();
    window.addEventListener("resize", this._onResize);
    if (!this._ro && window.ResizeObserver) { this._ro = new ResizeObserver(() => this._fit()); this._ro.observe(this); }
    requestAnimationFrame(() => this._fit());
    setTimeout(() => this._fit(), 400);
    if (!this._pre && this._config) { this._pre = true; this._config.rooms.forEach((r) => { const im = new Image(); im.src = this._img(r, true); }); }
  }
  disconnectedCallback() { clearInterval(this._clock); window.removeEventListener("resize", this._onResize); }

  _build() {
    const sr = this.attachShadow({ mode: "open" });
    sr.innerHTML = `<style>${VK_CSS}${VK_CSS_V8}</style><div class="root"></div>`;
    this._root = sr.querySelector(".root");
    sr.addEventListener("click", (e) => this._click(e));
    sr.addEventListener("pointerdown", (e) => this._drag(e));
    sr.addEventListener("input", (e) => this._slide(e, false));
    sr.addEventListener("change", (e) => this._slide(e, true));
  }

  _fit() {
    if (!this._root) return;
    const top = Math.max(0, this.getBoundingClientRect().top + window.scrollY);
    const h = Math.max(320, window.innerHeight - top);
    this._root.style.setProperty("--vk-h", `${h}px`);
    const w = this._root.clientWidth || this.clientWidth;
    const land = w > h;
    const pland = land && h < 520 && w < 1100;
    const tland = land && !pland && w >= 700 && w < 1100;
    const mode = w < 700 && !land ? "mobile" : pland ? "pland" : tland ? "tland" : w < 1100 ? "tablet" : "desk";
    if (mode !== this._mode) {
      this._mode = mode;
      this._root.classList.toggle("tablet", mode !== "desk");
      this._root.classList.toggle("mobile", mode === "mobile");
      this._root.classList.toggle("pland", mode === "pland");
      this._root.classList.toggle("tland", mode === "tland");
    }
  }

  /* ---------- dados reais: configuração do card + estados do HA ---------- */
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
    if (c.weather) out.push(c.weather);
    return (this._entList = out);
  }
  _st(e) { return e && this._hass ? this._hass.states[e] : undefined; }
  _num(e) { const s = this._st(e); const n = s ? parseFloat(s.state) : NaN; return isNaN(n) ? null : n; }
  _sync() {
    const c = this._config, s = this._s;
    s.rooms = c.rooms.map((r) => {
      const cl = this._st(r.climate || (r.climates && r.climates[0] && r.climates[0].entity));
      const temp = r.temperature_sensor ? this._num(r.temperature_sensor) : cl && cl.attributes.current_temperature != null ? cl.attributes.current_temperature : null;
      return { id: r.id, name: r.name, zone: r.zone || "todos", area: r.area || "", span: r.span || "", temp, hum: r.humidity_sensor ? this._num(r.humidity_sensor) : null, cfg: r };
    });
    s.lights = []; s.extras = []; s.climates = []; s.media = [];
    c.rooms.forEach((r) => {
      (r.lights || []).forEach((l, j) => {
        const st = this._st(l.entity);
        const dim = !!(st && st.entity_id.startsWith("light.") && (st.attributes.supported_color_modes || []).some((m) => m !== "onoff"));
        const on = !!(st && st.state === "on");
        let bri = dim && st.attributes.brightness != null ? Math.max(1, Math.round(st.attributes.brightness / 2.55)) : 100;
        if (s.ovr && s.ovr.kind === "luz" && s.ovr.room === r.id && dim) bri = s.ovr.v;
        if (s.ovr && s.ovr.kind === "slide" && s.ovr.id === `${r.id}:${j}`) bri = s.ovr.v;
        s.lights.push({ id: `${r.id}:${j}`, name: l.name, icon: l.icon, group: l.group || "", room: r.id, entity: l.entity || null, linked: !!st, dim, on: on || !!(s.ovr && dim && ((s.ovr.kind === "luz" && s.ovr.room === r.id) || s.ovr.id === `${r.id}:${j}`)), bri, unav: !!(st && st.state === "unavailable") });
      });
      (r.extras || []).forEach((x, j) => {
        const st = this._st(x.entity);
        s.extras.push({ id: `${r.id}:x${j}`, name: x.name, on_label: x.on_label, off_label: x.off_label, icon: x.icon || "mdi:toggle-switch-outline", room: r.id, entity: x.entity || null, linked: !!st, on: !!(st && ["on", "open", "playing"].includes(st.state)) });
      });
      const acs = r.climates ? r.climates.filter((x) => x.entity) : r.climate ? [{ entity: r.climate }] : [];
      acs.forEach((ac, k) => {
        const cl = this._st(ac.entity);
        const a = cl ? cl.attributes : {};
        let target = a.temperature != null ? a.temperature : 22;
        if (s.ovr && s.ovr.kind === "clima" && s.ovr.id === ac.entity) target = s.ovr.v;
        s.climates.push({ id: ac.entity, k, name: ac.name || "Ar " + String(k + 1).padStart(2, "0"), room: r.id, linked: !!cl, on: !!(cl && cl.state !== "off" && cl.state !== "unavailable"), target, hvac: cl ? cl.state : "off",
          mode: VK_MODES[cl && cl.state] || (cl ? cl.state : ""), min: a.min_temp != null ? a.min_temp : 16, max: a.max_temp != null ? a.max_temp : 30, step: a.target_temp_step || 1,
          modes: (a.hvac_modes || []).filter((m) => m !== "off") });
      });
      const mp = this._st(r.media);
      if (r.media) {
        const a = mp ? mp.attributes : {};
        let vol = a.volume_level != null ? Math.round(a.volume_level * 100) : 0;
        if (s.ovr && s.ovr.kind === "som" && s.ovr.room === r.id) vol = s.ovr.v;
        s.media.push({ id: r.media, room: r.id, name: r.media_name || "Som Invisible", linked: !!mp, on: !!(mp && mp.state !== "off" && mp.state !== "unavailable"), playing: !!(mp && mp.state === "playing"), vol,
          title: a.media_title || (mp ? (mp.state === "playing" ? "Tocando" : "Pausado") : "—"), artist: a.media_artist || a.media_album_name || "" });
      }
    });
  }

  /* ---------- utilidades ---------- */
  _img(r, hd) { const c = r.cfg || r; return hd ? c.image : (c.thumb || c.image); }
  _call(domain, service, data) { if (this._hass) this._hass.callService(domain, service, data); }
  _onoff(ents, on) {
    const by = {};
    ents.filter(Boolean).forEach((e) => { const d = e.split(".")[0]; (by[d] = by[d] || []).push(e); });
    Object.entries(by).forEach(([d, list]) => {
      const dom = ["light", "switch", "fan", "input_boolean"].includes(d) ? d : "homeassistant";
      this._call(dom, on ? "turn_on" : "turn_off", { entity_id: list });
    });
  }
  _queue() { if (this._qt || this._dragging) return; this._qt = requestAnimationFrame(() => { this._qt = null; this._render(); }); }
  _time() { const d = new Date(); return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`; }
  _name() {
    if (this._config.name) return this._config.name;
    const n = this._hass && this._hass.user && this._hass.user.name;
    if (!n) return "";
    const p = n.split(/[\s.]+/)[0];
    return p.charAt(0).toUpperCase() + p.slice(1).toLowerCase();
  }
  _greet() { const h = new Date().getHours(); return h < 5 ? "Boa noite" : h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite"; }
  _when() {
    const d = new Date(), h = d.getHours();
    const per = h < 5 ? "madrugada" : h < 12 ? "manhã" : h < 18 ? "tarde" : "noite";
    let t = `${VK_DIAS[d.getDay()]} ${h < 12 && h >= 5 ? "de" : "à"} ${per}`;
    const w = this._st(this._config.weather);
    if (w && w.attributes.temperature != null) t += ` · ${this._f(Math.round(w.attributes.temperature))}° lá fora`;
    return t;
  }
  _cl(room) { const all = this._s.climates.filter((x) => x.room === room); const k = (this._s.acSel || {})[room] || 0; return all[k] || all[0]; }
  _cls(room) { return this._s.climates.filter((x) => x.room === room); }
  _ls(r) { return this._s.lights.filter((l) => l.room === r); }
  _lx(r) { return this._ls(r).filter((l) => l.linked); }
  _level(r) { const on = this._lx(r).filter((l) => l.on); return on.length ? Math.round(on.reduce((a, l) => a + l.bri, 0) / on.length) : 0; }
  _f(n) { return String(n).replace(".", ","); }
  _pl(n, a, b) { return `${n} ${n === 1 ? a : b}`; }
  /* padrão aprovado: o render acompanha o nível de luz */
  _filter(lvl) { return `brightness(${(0.28 + (lvl / 100) * 0.72).toFixed(2)}) saturate(${(0.7 + lvl / 330).toFixed(2)})`; }

  _tc(val) { const v = Math.max(0, Math.min(1, val)); for (let i = 1; i < VK_TS.length; i++) { const [p0, c0] = VK_TS[i - 1], [p1, c1] = VK_TS[i]; if (v <= p1) { const f = (v - p0) / (p1 - p0); return c0.map((x, k) => Math.round(x + (c1[k] - x) * f)); } } return VK_TS[VK_TS.length - 1][1]; }
  _arc(val, color) {
    const cx = 75, cy = 75, R = 68;
    const p = (a) => [cx + R * Math.cos((a * Math.PI) / 180), cy + R * Math.sin((a * Math.PI) / 180)];
    const path = (a0, a1) => { const [x0, y0] = p(a0), [x1, y1] = p(a1); return `M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${R} ${R} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`; };
    const end = 135 + 270 * Math.max(0.001, Math.min(1, val));
    const [dx, dy] = p(end);
    let ticks = "";
    for (let k = 0; k <= 27; k++) {
      const a = (135 + k * 10) * Math.PI / 180, r1 = k % 9 === 0 ? 54 : 57;
      ticks += `<line x1="${(cx + 60 * Math.cos(a)).toFixed(1)}" y1="${(cy + 60 * Math.sin(a)).toFixed(1)}" x2="${(cx + r1 * Math.cos(a)).toFixed(1)}" y2="${(cy + r1 * Math.sin(a)).toFixed(1)}" stroke="rgba(255,255,255,.22)" stroke-width="1"/>`;
    }
    let defs = "", stroke = color, glow = color;
    if (color === "temp") {
      glow = `rgb(${this._tc(val).join(",")})`;
      defs = `<defs><linearGradient id="vkTemp" gradientUnits="userSpaceOnUse" x1="7" y1="0" x2="143" y2="0">${VK_TS.map(([o, c]) => `<stop offset="${o}" stop-color="rgb(${c.join(",")})"/>`).join("")}</linearGradient></defs>`;
      stroke = "url(#vkTemp)";
    }
    return `<svg viewBox="0 0 150 150">${defs}
      <path d="${path(135, 405)}" fill="none" stroke="${color === "temp" ? "url(#vkTemp)" : "rgba(255,255,255,.12)"}" stroke-opacity="${color === "temp" ? .28 : 1}" stroke-width="4" stroke-linecap="round"/>
      ${ticks}
      ${val > 0 ? `<path d="${path(135, end)}" fill="none" stroke="${stroke}" stroke-width="${color === "temp" ? 6 : 4}" stroke-linecap="round" style="filter:drop-shadow(0 0 6px ${glow})"/>` : ""}
      <circle cx="${dx.toFixed(1)}" cy="${dy.toFixed(1)}" r="${val > 0 ? 7 : 5}" fill="${val > 0 ? "#fff" : "rgba(255,255,255,.45)"}"/>
    </svg>`;
  }

  /* re-render sem recriar a imagem: assim o brilho transita suave e não pisca */
  _render() {
    if (!this._root || !this._config) return;
    this._sync();
    const s = this._s;
    const tmp = document.createElement("div");
    if (s.view === "sala") {
      const page = this._root.querySelector(".page.sala");
      if (page && this._shown === "sala" + s.i) {
        tmp.innerHTML = this._sala();
        const con = page.querySelector(".console"), top = con.scrollTop;
        page.querySelector(".fbot").replaceWith(tmp.querySelector(".fbot"));
        con.replaceWith(tmp.querySelector(".console"));
        page.querySelector(".console").scrollTop = top;
        this._applyFrame();
        return;
      }
      this._root.innerHTML = this._sala();
      this._shown = "sala" + s.i;
      this._root.scrollTop = 0;
      return;
    }
    const page = this._root.querySelector(".page.casa");
    if (page && this._shown === "casa" + s.zone) {
      tmp.innerHTML = this._casa();
      page.querySelector(".side").replaceWith(tmp.querySelector(".side"));
      page.querySelector(".bar").replaceWith(tmp.querySelector(".bar"));
      tmp.querySelectorAll(".tile").forEach((nt) => {
        const old = page.querySelector(`.tile[data-v="${nt.dataset.v}"]`);
        if (!old) return;
        old.className = nt.className;
        old.querySelector(".im").style.filter = nt.querySelector(".im").style.filter;
        old.querySelector(".tp").replaceWith(nt.querySelector(".tp"));
        old.querySelector(".bt").replaceWith(nt.querySelector(".bt"));
      });
      return;
    }
    const back = this._shown && this._shown.startsWith("sala");
    this._root.innerHTML = this._casa();
    this._shown = "casa" + s.zone;
    if (back) this._root.scrollTop = 0;
  }

  _live(on) {
    const f = this.shadowRoot.querySelector(".frame");
    if (!f) return;
    clearTimeout(this._liveT);
    if (on) f.classList.add("live");
    else this._liveT = setTimeout(() => f.classList.remove("live"), 350);
  }

  /* ---------- visão da casa ---------- */
  _zones() {
    const used = new Set(this._s.rooms.map((r) => r.zone));
    const all = [{ id: "todos", name: "Toda a casa" }, { id: "social", name: "Social" }, { id: "intima", name: "Íntima" }, { id: "servico", name: "Serviço" }];
    return all.filter((z) => z.id === "todos" || used.has(z.id));
  }
  _casa() {
    const s = this._s, c = this._config;
    const lx = s.lights.filter((l) => l.linked);
    const on = lx.filter((l) => l.on).length;
    const roomsOn = s.rooms.filter((r) => this._lx(r.id).some((l) => l.on)).length;
    const ac = s.climates.filter((x) => x.on).length;
    const mp = s.media.find((m) => m.playing) || s.media[0];
    const playing = s.media.filter((m) => m.playing).length;
    const scenes = c.scenes || [];
    const nm = this._name();
    const rooms = s.rooms.filter((r) => s.zone === "todos" || r.zone === s.zone);
    const zones = this._zones();
    return `<div class="page casa">
      <div class="side">
        <div class="brand"><b>VOICE</b>${c.brand || ""}${c.badge ? `<i>${c.badge}</i>` : ""}</div>
        <div class="hello">${this._when()}<h2>${this._greet()}${nm ? `,<br><em>${nm}</em>` : ""}</h2></div>
        <div class="now">
          <div><ha-icon icon="mdi:lightbulb-on-outline"></ha-icon><b>${on}</b><span>${on === 1 ? "luz acesa" : "luzes acesas"}</span></div>
          <div><ha-icon icon="mdi:home-outline"></ha-icon><b>${roomsOn}</b><span>${roomsOn === 1 ? "ambiente aceso" : "ambientes acesos"}</span></div>
          <div><ha-icon icon="mdi:snowflake"></ha-icon><b>${ac}</b><span>${ac === 1 ? "ar ligado" : "ares ligados"}</span></div>
          <div><ha-icon icon="mdi:speaker-wireless"></ha-icon><b>${playing}</b><span>${playing === 1 ? "som tocando" : "sons tocando"}</span></div>
        </div>
        ${scenes.length ? `<div class="lbl">Cenas</div>
        <div class="scn">${scenes.map((x, k) => `<a data-act="scene" data-v="${k}" class="${s.scene === k ? "act" : ""}"><div class="ic"><ha-icon icon="${x.icon || "mdi:palette-outline"}"></ha-icon></div><div><b>${x.name}</b><span>${x.sub || ""}</span></div></a>`).join("")}</div>` : ""}
        ${mp ? `<div class="lbl">Tocando agora</div>
        <div class="player"><div class="art"><ha-icon icon="mdi:speaker-wireless"></ha-icon></div>
          <div class="tx"><b>${mp.title}</b><span>${playing ? `<span class="eq"><i></i><i></i><i></i></span>${this._pl(playing, "ambiente", "ambientes")} · ${mp.name}` : "Pausado"}</span></div>
          <div class="pbtn" data-act="playall"><ha-icon icon="${playing ? "mdi:pause" : "mdi:play"}"></ha-icon></div></div>` : ""}
      </div>
      <div class="main">
        <div class="bar">
          ${zones.length > 2 ? `<div class="zones">${zones.map((z) => `<a data-act="zone" data-v="${z.id}" class="${s.zone === z.id ? "act" : ""}">${z.name}</a>`).join("")}</div>` : `<div class="zones"><a class="act">Toda a casa</a></div>`}
          <div class="allbtn" data-act="alloff"><ha-icon icon="mdi:power"></ha-icon><span>Apagar ${s.zone === "todos" ? "tudo" : "a área"}</span></div>
          <div class="clock"><b>${this._time()}</b><span>${c.location || ""}</span></div>
        </div>
        ${scenes.length ? `<div class="scn2">${scenes.map((x, k) => `<a data-act="scene" data-v="${k}" class="${s.scene === k ? "act" : ""}"><ha-icon icon="${x.icon || "mdi:palette-outline"}"></ha-icon>${x.name}</a>`).join("")}</div>` : ""}
        <div class="mosaic">${rooms.map((r) => this._tile(r)).join("")}</div>
      </div>
    </div>`;
  }

  _tile(r) {
    const s = this._s;
    const lvl = this._level(r.id);
    const ls = this._lx(r.id), lon = ls.filter((l) => l.on).length;
    const c = this._cl(r.id);
    const m = s.media.find((x) => x.room === r.id);
    const k = s.rooms.indexOf(r);
    return `<div class="tile ${r.span} ${lvl ? "" : "off"}" data-act="open" data-v="${k}">
      <div class="im" style="background-image:url('${this._img(r, !!r.span)}');filter:${this._filter(lvl)}"></div><div class="nt"></div>
      <div class="tp">${r.temp != null ? `<span>${this._f(r.temp)}°</span>` : "<i></i>"}<div class="qt ${lvl ? "on" : ""}" data-act="quick" data-v="${r.id}"><ha-icon icon="mdi:lightbulb${lvl ? "" : "-outline"}"></ha-icon></div></div>
      <div class="bt"><div><h3>${r.name}</h3>${r.area ? `<p>${r.area}</p>` : ""}
        ${r.span ? `<div class="chips">${c ? `<i><ha-icon icon="mdi:snowflake"></ha-icon>${c.on ? c.target + "°" : "desligado"}</i>` : ""}${m ? `<i><ha-icon icon="mdi:speaker-wireless"></ha-icon>${m.playing ? m.title : m.name}</i>` : ""}</div>` : ""}</div>
        <div class="lv"><b>${lvl ? (ls.some((l) => l.dim) ? lvl + "%" : "On") : "Off"}</b>${lon}/${ls.length} ${ls.length === 1 ? "luz" : "luzes"}</div></div>
    </div>`;
  }

  /* ---------- console do cômodo ---------- */
  _sala() {
    const s = this._s, r = s.rooms[s.i];
    const lvl = this._level(r.id);
    const ls = this._ls(r.id), lx = this._lx(r.id);
    const anyDim = lx.some((l) => l.dim);
    const xs = s.extras.filter((x) => x.room === r.id);
    const c = this._cl(r.id);
    const m = s.media.find((x) => x.room === r.id);
    const n = s.rooms.length;
    const prev = s.rooms[(s.i - 1 + n) % n], next = s.rooms[(s.i + 1) % n];
    const knob = (kind, cls, arc, val, unit, cap, title, sub) => `<div class="knob"><div class="kw ${cls}" data-knob="${kind}">${arc}
        <div class="core" data-act="ktoggle" data-v="${kind}"><b>${val}${unit ? `<small>${unit}</small>` : ""}</b><span>${cap}</span></div></div>
        <div><b>${title}</b>${sub}</div></div>`;
    const lon = lx.filter((l) => l.on).length;
    const kl = lx.length ? knob("luz", lvl ? "" : "off", this._arc(lvl / 100, "rgb(255,196,128)"), lvl ? (anyDim ? lvl : "On") : "Off", lvl && anyDim ? "%" : "", "Luz", "Iluminação", `${lon} de ${this._pl(lx.length, "ponto", "pontos")}`)
      : knob("luz", "na", this._arc(0, "rgb(255,196,128)"), "—", "", "Luz", "Iluminação", "a vincular");
    const cv = c ? (c.target - c.min) / (c.max - c.min) : 0, cc = this._tc(cv).join(",");
    const kc = c ? knob("clima", c.on ? "" : "off", this._arc(c.on ? Math.max(0.02, cv) : 0, "temp"), c.target, "°", c.on ? c.mode : "Desligado", this._cls(r.id).length > 1 ? c.name : "Climatização", c.on ? (r.temp != null ? (r.temp > c.target ? "resfriando" : "mantendo") : "ligado") : "toque p/ ligar")
      .replace('class="core"', c.on ? `class="core" style="color:#fff;text-shadow:0 0 8px rgb(${cc});background:radial-gradient(circle at 50% 35%, rgba(${cc},.55), rgba(${cc},.18) 72%);box-shadow:inset 0 0 0 2px rgb(${cc}), 0 0 22px rgba(${cc},.55)"` : 'class="core"')
      : knob("clima", "na", this._arc(0, "#9fd3ff"), "—", "", "Sem ar", "Climatização", "não previsto");
    const ks = m ? knob("som", m.playing ? "" : "off", this._arc(m.playing ? m.vol / 100 : 0, "#ffffff"), m.vol, "", m.playing ? "Volume" : "Pausado", m.name, m.playing ? "tocando" : "pausado") : "";
    const facts = [];
    if (r.temp != null) facts.push(`<span><b>${this._f(r.temp)}°</b> temperatura</span>`);
    if (r.hum != null) facts.push(`<span><b>${Math.round(r.hum)}%</b> umidade</span>`);
    if (c) facts.push(`<span><b>${c.on ? "ar " + c.target + "°" : "ar desligado"}</b></span>`);
    facts.push(`<span><b>${lvl ? (anyDim ? lvl + "%" : "luz acesa") : "apagado"}</b> ${lvl && anyDim ? "de luz" : ""}</span>`);
    let grp = null;
    const row = (l) => {
      const head = l.group && l.group !== grp ? `<div class="grp">${(grp = l.group)}</div>` : "";
      if (!l.linked) return `${head}<div class="row tg na"><div class="lt"><ha-icon icon="${l.icon || "mdi:lightbulb-outline"}"></ha-icon></div><div class="nm">${l.name}</div><div class="pc">a vincular</div></div>`;
      if (!l.dim) return `${head}<div class="row tg"><div class="lt ${l.on ? "on" : ""}" data-act="light" data-v="${l.id}"><ha-icon icon="${l.icon || `mdi:lightbulb${l.on ? "" : "-outline"}`}"></ha-icon></div>
            <div class="nm" data-act="light" data-v="${l.id}">${l.name}</div><div class="pc">${l.unav ? "sem sinal" : l.on ? "ligado" : "desligado"}</div></div>`;
      return `${head}<div class="row"><div class="lt ${l.on ? "on" : ""}" data-act="light" data-v="${l.id}"><ha-icon icon="${l.icon || `mdi:lightbulb${l.on ? "" : "-outline"}`}"></ha-icon></div>
            <div class="nm">${l.name}</div><input type="range" min="1" max="100" value="${l.bri}" data-l="${l.id}" class="${l.on ? "" : "dis"}" style="--p:${l.bri}%">
            <div class="pc">${l.on ? l.bri + "%" : "off"}</div></div>`;
    };
    const modes = c ? c.modes.map((x) => `<a data-act="mode" data-v="${x}" class="${c.on && c.hvac === x ? "act" : ""}">${VK_MODES[x] || x}</a>`).join("") : "";
    return `<div class="page sala">
      <div class="frame">
        <div class="im" style="background-image:url('${this._img(r, true)}');filter:${this._filter(lvl)}"></div><div class="warm" style="opacity:${lvl ? Math.min(1, lvl / 70) : 0}"></div><div class="nt" style="opacity:${lvl ? 0 : 1}"></div><div class="sh"></div>
        <div class="ftop">${this._config.hide_home ? "" : `<div class="rbtn" data-act="back"><ha-icon icon="mdi:view-grid-outline"></ha-icon>Casa</div>`}<div class="sp"></div>
          ${n > 1 ? `<div class="rbtn sq" data-act="step" data-v="-1"><ha-icon icon="mdi:chevron-left"></ha-icon></div><div class="rbtn sq" data-act="step" data-v="1"><ha-icon icon="mdi:chevron-right"></ha-icon></div>` : ""}</div>
        <div class="fbot"><div class="meta">${n > 1 ? `${String(s.i + 1).padStart(2, "0")} / ${String(n).padStart(2, "0")}` : this._config.brand || ""}${r.area ? ` · ${r.area}` : ""}</div>
          <h1>${r.name}</h1>
          <div class="facts">${facts.join("")}</div></div>
      </div>
      <div class="console">
        <div class="box"><h4>Controles<span>gire ou toque no centro</span></h4><div class="knobs" ${ks ? "" : 'style="grid-template-columns:repeat(2,1fr)"'}>${kl}${kc}${ks}</div></div>
        ${ls.length ? `<div class="box"><h4>Pontos de luz${lx.length ? `<a data-act="ktoggle" data-v="luz">${lvl ? "Apagar todos" : "Acender todos"}</a>` : ""}</h4>
          ${ls.map(row).join("")}</div>` : ""}
        ${xs.length ? `<div class="box"><h4>${this._config.extras_title || "Equipamentos"}</h4>
          ${xs.map((x) => x.linked ? `<div class="row tg"><div class="lt ex ${x.on ? "on" : ""}" data-act="extra" data-v="${x.id}"><ha-icon icon="${x.icon}"></ha-icon></div><div class="nm" data-act="extra" data-v="${x.id}">${x.name}</div><div class="pc">${x.on ? (x.on_label || "ligado") : (x.off_label || "desligado")}</div></div>`
            : `<div class="row tg na"><div class="lt"><ha-icon icon="${x.icon}"></ha-icon></div><div class="nm">${x.name}</div><div class="pc">a vincular</div></div>`).join("")}</div>` : ""}
        ${this._cls(r.id).length > 1 ? `<div class="box"><h4>Ar-condicionado<span>escolha qual controlar</span></h4><div class="modes">${this._cls(r.id).map((x) => `<a data-act="acsel" data-v="${x.k}" class="${x.k === c.k ? "act" : ""}">${x.name}${x.on ? " · " + x.target + "°" : ""}</a>`).join("")}</div></div>` : ""}
        ${c && modes ? `<div class="box"><h4>Modo do ar</h4><div class="modes">${modes}</div></div>` : ""}
        ${m ? `<div class="box"><h4>${m.name}</h4><div class="player" style="padding:0;border:none;background:none"><div class="art"><ha-icon icon="mdi:music"></ha-icon></div>
          <div class="tx"><b>${m.title}</b><span>${m.playing ? '<span class="eq"><i></i><i></i><i></i></span>' : ""}${m.artist}</span></div>
          <div class="pbtn" data-act="ktoggle" data-v="som"><ha-icon icon="${m.playing ? "mdi:pause" : "mdi:play"}"></ha-icon></div></div></div>` : ""}
        ${n > 1 ? `<div class="nav2"><a data-act="step" data-v="-1"><i style="background-image:url('${this._img(prev, false)}')"></i>${prev.name}</a><a data-act="step" data-v="1"><i style="background-image:url('${this._img(next, false)}')"></i>${next.name}</a></div>` : ""}
      </div>
    </div>`;
  }

  _applyFrame() {
    const f = this.shadowRoot.querySelector(".frame");
    if (!f) return;
    const lvl = this._level(this._s.rooms[this._s.i].id);
    f.querySelector(".im").style.filter = this._filter(lvl);
    f.querySelector(".warm").style.opacity = lvl ? Math.min(1, lvl / 70) : 0;
    f.querySelector(".nt").style.opacity = lvl ? 0 : 1;
  }

  /* ---------- interações (chamam os serviços reais do HA) ---------- */
  _click(e) {
    if (this._dragged) { this._dragged = false; return; }
    const el = e.composedPath().find((n) => n.dataset && n.dataset.act);
    if (!el) return;
    const s = this._s, v = el.dataset.v, r = s.rooms[s.i];
    const roomLights = (id) => this._lx(id).map((l) => l.entity);
    switch (el.dataset.act) {
      case "open": s.i = +v; s.view = "sala"; break;
      case "back": s.view = "casa"; break;
      case "step": s.i = (s.i + +v + s.rooms.length) % s.rooms.length; break;
      case "zone": s.zone = v; break;
      case "quick": { e.stopPropagation(); const ls = this._lx(v); this._onoff(roomLights(v), !ls.some((l) => l.on)); s.scene = null; return; }
      case "alloff": { const ents = s.lights.filter((l) => l.linked && l.on && (s.zone === "todos" || s.rooms.find((x) => x.id === l.room).zone === s.zone)).map((l) => l.entity); if (ents.length) this._onoff(ents, false); s.scene = null; return; }
      case "playall": { const any = s.media.filter((m) => m.playing); if (any.length) this._call("media_player", "media_pause", { entity_id: any.map((m) => m.id) }); else if (s.media[0]) this._call("media_player", "media_play", { entity_id: s.media[0].id }); return; }
      case "light": { const l = s.lights.find((x) => x.id === v); if (l && l.linked) this._onoff([l.entity], !l.on); s.scene = null; return; }
      case "extra": { const x = s.extras.find((y) => y.id === v); if (x && x.linked) this._onoff([x.entity], !x.on); return; }
      case "acsel": s.acSel = Object.assign({}, s.acSel, { [r.id]: +v }); break;
      case "mode": { const c = this._cl(r.id); if (c) this._call("climate", "set_hvac_mode", { entity_id: c.id, hvac_mode: v }); return; }
      case "ktoggle": {
        if (v === "luz") { const ls = this._lx(r.id); if (ls.length) this._onoff(roomLights(r.id), !ls.some((l) => l.on)); s.scene = null; }
        if (v === "clima") { const c = this._cl(r.id); if (c && c.linked) { if (c.on) this._call("climate", "turn_off", { entity_id: c.id }); else if (c.modes.includes("heat_cool") || c.modes.includes("auto")) this._call("climate", "set_hvac_mode", { entity_id: c.id, hvac_mode: c.modes.includes("heat_cool") ? "heat_cool" : "auto" }); else this._call("climate", "turn_on", { entity_id: c.id }); } }
        if (v === "som") { const m = s.media.find((x) => x.room === r.id); if (m && m.linked) this._call("media_player", "media_play_pause", { entity_id: m.id }); }
        return;
      }
      case "scene": { const sc = (this._config.scenes || [])[+v]; if (sc && sc.entity) { const d = sc.entity.split(".")[0]; this._call(d === "script" ? "script" : "scene", "turn_on", { entity_id: sc.entity }); s.scene = +v; } break; }
      default: return;
    }
    this._render();
  }

  _slide(e, done) {
    const inp = e.composedPath()[0];
    if (!inp || !inp.dataset || !inp.dataset.l) return;
    const l = this._s.lights.find((x) => x.id === inp.dataset.l);
    if (!l || !l.linked) return;
    const v = +inp.value;
    this._s.scene = null;
    if (done) {
      this._s.ovr = null; this._dragging = false;
      this._call("light", "turn_on", { entity_id: l.entity, brightness_pct: v });
      this._live(false);
      return;
    }
    this._dragging = true;
    this._s.ovr = { kind: "slide", id: l.id, v };
    l.bri = v; l.on = true;
    this._live(true);
    inp.style.setProperty("--p", `${v}%`); inp.classList.remove("dis");
    const row = inp.closest(".row");
    row.querySelector(".pc").textContent = `${v}%`;
    row.querySelector(".lt").classList.add("on");
    this._applyFrame();
  }

  /* botões giratórios (padrão aprovado): arrastar mostra o valor; ao soltar, manda para o HA */
  _drag(e) {
    const kw = e.composedPath().find((n) => n.dataset && n.dataset.knob);
    if (!kw || kw.classList.contains("na")) return;
    const kind = kw.dataset.knob, s = this._s, r = s.rooms[s.i];
    if (kind === "luz" && !this._lx(r.id).some((l) => l.dim)) return; /* pontos liga/desliga: só o toque no centro */
    const sx = e.clientX, sy = e.clientY;
    let moved = false;
    const b = kw.getBoundingClientRect();
    const val = (ev) => {
      let a = (Math.atan2(ev.clientY - (b.top + b.height / 2), ev.clientX - (b.left + b.width / 2)) * 180) / Math.PI;
      if (a < 0) a += 360;
      let t = a - 135; if (t < 0) t += 360;
      if (t > 270) t = t > 315 ? 0 : 270;
      return t / 270;
    };
    const conv = (t) => {
      if (kind === "luz") return Math.max(1, Math.round(t * 100));
      if (kind === "clima") { const c = this._cl(r.id); const st = c.step || 1; return Math.round((c.min + t * (c.max - c.min)) / st) * st; }
      return Math.round(t * 100);
    };
    const move = (ev) => {
      if (!moved && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 5) return;
      if (!moved && kind === "luz") this._live(true);
      moved = true; this._dragging = true;
      s.ovr = { kind, room: r.id, v: conv(val(ev)), id: kind === "clima" ? this._cl(r.id).id : undefined };
      this._dragging = false; this._render(); this._dragging = true;
    };
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      this._dragging = false;
      if (kind === "luz") this._live(false);
      if (moved && s.ovr) {
        const v = s.ovr.v;
        if (kind === "luz") { const ents = this._lx(r.id).filter((l) => l.dim).map((l) => l.entity); this._call("light", "turn_on", { entity_id: ents, brightness_pct: v }); s.scene = null; }
        if (kind === "clima") { const c = this._cl(r.id); if (c && c.linked) this._call("climate", "set_temperature", { entity_id: c.id, temperature: v }); }
        if (kind === "som") { const m = s.media.find((x) => x.room === r.id); if (m && m.linked) this._call("media_player", "volume_set", { entity_id: m.id, volume_level: v / 100 }); }
        setTimeout(() => { s.ovr = null; this._render(); }, 1500);
      }
      if (moved) { this._dragged = true; setTimeout(() => (this._dragged = false), 60); }
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  }
}

if (!customElements.get("voice-casa-card")) {
  customElements.define("voice-casa-card", VoiceCasaCard);
  window.customCards = window.customCards || [];
  window.customCards.push({ type: "voice-casa-card", name: "VOICE · Casa", description: "Mosaico de cômodos que acendem com as luzes e console com botões giratórios — entidades reais pela configuração do card" });
}
