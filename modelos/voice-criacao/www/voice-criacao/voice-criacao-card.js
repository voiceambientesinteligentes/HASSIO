/*
 * VOICE · Criação  v1.1.2  ("a casa que fala")
 * Visual original da VOICE, sem referência externa.
 *
 * Ideia: em vez de botões e ícones, a casa se descreve numa FRASE. As palavras coloridas são vivas:
 * toque em "luz a 60%" e aparece o fio para dimerizar; toque em "resfriando a 22°" e ajusta o ar;
 * toque no nome da música e pausa. Ao lado, cada ambiente é uma ESTRELA da constelação da casa
 * (brilho = luz, halo azul = ar ligado, ondas lilás = música). Embaixo, a LINHA DO DIA mostra o céu
 * de 24 h, o "agora" e as cenas no horário em que costumam acontecer. O fundo acompanha o céu real.
 * Nenhum ícone: só tipografia, luz e cor. Cores têm significado: âmbar = luz, azul = ar, lilás = som.
 *
 * Usa a MESMA configuração da VOICE Casa v8 / VOICE Soft (rooms, lights, climate/climates, media,
 * extras, scenes). Extras opcionais: weather (entidade weather.*), scenes[].at ("20:00"),
 * sky: auto | day | night, demo: true | false, assist: true | false.
 *
 * type: custom:voice-criacao-card
 * brand: VOICE · name: Fernando · weather: weather.casa
 * rooms: [{ id, name, article: no|na, climate, media, temperature_sensor,
 *           lights: [{ name, entity }], extras: [{ name, entity, on_label, off_label }] }]
 * scenes: [{ name, entity, at }]
 *
 * v1.1: efeitos inspirados nos componentes do Magic UI (magicui.design, licença MIT), reescritos sem React:
 * Aurora Text (nome), Blur Fade / Text Animate (frase entra palavra por palavra), Number Ticker (números contam),
 * Magic Card (luz que segue o dedo/mouse), Border Beam (feixe na borda do balão), Animated Beam (luz correndo nas
 * linhas da constelação), Orbiting Circles (as luzes do ambiente orbitam a estrela), Ripple (onda no toque),
 * Meteors + estrelas à noite, Light Rays de dia, Sparkles Text (brilhos na cena), Shine Border (selo).
 * Fontes do Google: fonts: editorial | elegante | moderno | classico | suave, ou font_serif / font_sans com
 * qualquer família do Google Fonts. Botão "Aa" no topo troca a fonte (fica salvo no aparelho).
 * effects: false desliga os efeitos (tablet fraco).
 */

const VC_VERSION = "1.1.2";

/* pares de fontes do Google (título serifado + texto sem serifa) */
const VC_FONTS = {
  editorial: ["Fraunces", "Inter"],
  elegante: ["Cormorant Garamond", "Manrope"],
  moderno: ["Instrument Serif", "Space Grotesk"],
  classico: ["Playfair Display", "Plus Jakarta Sans"],
  suave: ["DM Serif Display", "Outfit"],
};
const VC_FONT_W = { Fraunces: "ital,opsz,wght@0,9..144,300;0,9..144,400;1,9..144,300;1,9..144,400", "Cormorant Garamond": "ital,wght@0,300;0,400;1,300;1,400",
  "Instrument Serif": "ital@0;1", "Playfair Display": "ital,wght@0,400;1,400", "DM Serif Display": "ital@0;1" };
function vcLoadFont(fam, sans) {
  const id = "vc-f-" + fam.replace(/\W/g, "");
  if (document.getElementById(id)) return;
  const l = document.createElement("link");
  l.id = id; l.rel = "stylesheet";
  const spec = sans ? "wght@300;400;500;600" : VC_FONT_W[fam] || "ital,wght@0,300;0,400;1,300;1,400";
  l.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(fam).replace(/%20/g, "+")}:${spec}&display=swap`;
  document.head.appendChild(l);
}

const VC_CSS = `
:host { display:block; }
* { box-sizing:border-box; -webkit-tap-highlight-color:transparent; }
.root {
  --ink:#F4EDE4; --ink2:rgba(244,237,228,.62); --ink3:rgba(244,237,228,.32); --hair:rgba(244,237,228,.14);
  --lz:#FFB547; --ar:#8FD3FF; --som:#C9A7FF; --cena:#FF8C6B;
  --pop:rgba(16,14,28,.82);
  position:relative; overflow:hidden; color:var(--ink);
  min-height:var(--vc-h,100vh); padding:34px 44px 26px;
  --serif:'Fraunces',Georgia,serif; --sans:'Inter',system-ui,sans-serif;
  font-family:var(--sans);
  display:grid; grid-template-columns:minmax(0,1.25fr) minmax(0,1fr); grid-template-rows:auto 1fr auto auto;
  grid-template-areas:"top top" "stage orbs" "ask orbs" "line line"; column-gap:48px;
  user-select:none; -webkit-user-select:none;
}
.root.day { --ink:#1F1B17; --ink2:rgba(31,27,23,.6); --ink3:rgba(31,27,23,.3); --hair:rgba(31,27,23,.12);
  --lz:#B5650A; --ar:#1A78AE; --som:#7446CF; --cena:#C2462A; --pop:rgba(255,250,243,.9); }
.sky { position:absolute; inset:0; z-index:0; transition:background 2s; }
.grain { position:absolute; inset:0; z-index:0; opacity:.16; mix-blend-mode:overlay; pointer-events:none;
  background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='160' height='160' filter='url(%23n)'/></svg>"); }
.root > :not(.sky):not(.grain):not(.fx):not(.spot) { position:relative; z-index:1; }

/* ---- efeitos (inspirados no Magic UI) ---- */
.fx { position:absolute; inset:0; z-index:0; pointer-events:none; overflow:hidden; }
.fx .star { position:absolute; width:2px; height:2px; border-radius:50%; background:#fff; opacity:.2; animation:tw var(--t) ease-in-out infinite; animation-delay:var(--dl); }
@keyframes tw { 50% { opacity:.85; transform:scale(1.4); } }
.fx .met { position:absolute; top:-5%; width:2px; height:2px; border-radius:50%; background:#fff; box-shadow:0 0 0 1px rgba(255,255,255,.08), 0 0 8px 1px rgba(255,255,255,.5);
  transform:rotate(-35deg); animation:meteor var(--t) linear infinite; animation-delay:var(--dl); opacity:0; }
.fx .met::after { content:""; position:absolute; top:50%; left:2px; width:90px; height:1px; transform:translateY(-50%); background:linear-gradient(90deg, rgba(255,255,255,.7), transparent); }
@keyframes meteor { 0% { transform:rotate(-35deg) translateX(0); opacity:0; } 4% { opacity:1; } 60% { opacity:1; } 100% { transform:rotate(-35deg) translateX(-900px); opacity:0; } }
.fx .ray { position:absolute; top:-14%; width:var(--w); height:85%; transform-origin:top center; border-radius:999px;
  background:linear-gradient(180deg, rgba(255,226,170,.55), transparent); filter:blur(28px); mix-blend-mode:screen; opacity:0; animation:ray var(--t) ease-in-out infinite; animation-delay:var(--dl); }
@keyframes ray { 0%,100% { opacity:0; transform:translateX(-50%) rotate(var(--r)); } 50% { opacity:var(--o); transform:translateX(-50%) rotate(calc(var(--r) + var(--sw))); } }
.root.day .fx .star, .root.day .fx .met { display:none; }
.root.night .fx .ray { display:none; }
.spot { position:absolute; inset:0; z-index:0; pointer-events:none; opacity:0; transition:opacity .6s;
  background:radial-gradient(520px circle at var(--mx,50%) var(--my,50%), rgba(255,200,140,.10), transparent 60%); }
.root.day .spot { background:radial-gradient(520px circle at var(--mx,50%) var(--my,50%), rgba(255,170,80,.16), transparent 60%); }
.root.hov .spot { opacity:1; }
.noeff .fx, .noeff .spot { display:none; }

.aur { background-image:linear-gradient(135deg, var(--lz), var(--cena), var(--som), var(--ar), var(--lz)); background-size:220% auto;
  -webkit-background-clip:text; background-clip:text; color:transparent; -webkit-text-fill-color:transparent; animation:aurora 10s ease-in-out infinite alternate; padding-right:.06em; display:inline-block; }
@keyframes aurora { 0% { background-position:0% 50%; } 50% { background-position:100% 50%; } 100% { background-position:0% 50%; } }
.wd { display:inline-block; animation:wd .7s cubic-bezier(.2,.7,.2,1) both; animation-delay:calc(var(--i) * 28ms); white-space:pre; }
@keyframes wd { from { opacity:0; filter:blur(8px); transform:translateY(8px); } to { opacity:1; filter:none; transform:none; } }
.stage.words .txt p, .stage.words .hello { animation:none !important; }
.stage.words .w { animation:ul .9s ease .5s backwards; }
@keyframes ul { from { background-size:0% 1px; } }
.stage.words .aur { animation:aurora 10s ease-in-out infinite alternate, wd .9s cubic-bezier(.2,.7,.2,1) .1s backwards; }

.pop .beam { position:absolute; inset:0; border-radius:inherit; pointer-events:none; padding:1px;
  -webkit-mask:linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite:xor; mask-composite:exclude; }
.pop .beam::before { content:""; position:absolute; width:90px; aspect-ratio:1; background:linear-gradient(to left, var(--c), color-mix(in srgb, var(--c) 40%, #fff), transparent);
  offset-path:rect(0 auto auto 0 round 18px); offset-distance:0%; animation:beam 5s linear infinite; }
@keyframes beam { to { offset-distance:100%; } }
.pop { overflow:visible; }
.pop .glare { position:absolute; inset:0; border-radius:inherit; pointer-events:none; background:radial-gradient(260px circle at var(--px,50%) var(--py,0%), color-mix(in srgb, var(--c) 16%, transparent), transparent 70%); }

.orbs svg.ln line.bm { stroke:var(--lz); stroke-width:2; stroke-dasharray:36 600; stroke-linecap:round; animation:flow 4.5s linear infinite; animation-delay:var(--dl); opacity:.9; }
@keyframes flow { from { stroke-dashoffset:636; } to { stroke-dashoffset:0; } }
.orb .orbit { position:absolute; inset:calc(var(--s) * -0.42); border-radius:50%; border:1px dashed var(--hair); animation:spin 26s linear infinite; }
.orb .orbit i { position:absolute; left:50%; top:50%; width:8px; height:8px; margin:-4px; border-radius:50%; background:var(--lz);
  box-shadow:0 0 12px 2px var(--lz); transform:rotate(var(--ang)) translateX(calc(var(--s) * .92)); opacity:var(--o); }
.orb .orbit i.off { background:transparent; border:1px solid var(--ink3); box-shadow:none; opacity:1; }
.rip { position:absolute; left:50%; top:50%; border-radius:50%; border:1px solid var(--ink2); pointer-events:none; transform:translate(-50%,-50%) scale(.6); animation:rip 1.1s ease-out forwards; }
@keyframes rip { to { transform:translate(-50%,-50%) scale(2.6); opacity:0; } }
.spk { position:absolute; width:14px; height:14px; pointer-events:none; animation:spk .9s ease-in-out forwards; animation-delay:var(--dl); opacity:0; }
.spk path { fill:var(--cena); }
@keyframes spk { 0% { opacity:0; transform:scale(0) rotate(75deg); } 50% { opacity:1; transform:scale(var(--sc)) rotate(120deg); } 100% { opacity:0; transform:scale(0) rotate(150deg); } }
.top .demo { position:relative; overflow:hidden; display:inline-block; }
.top .demo::after { content:""; position:absolute; inset:0; background:linear-gradient(100deg, transparent 30%, rgba(255,255,255,.45) 50%, transparent 70%); transform:translateX(-120%); animation:shine 4.5s ease-in-out infinite; }
@keyframes shine { 60%,100% { transform:translateX(120%); } }
.top .aa { cursor:pointer; margin-left:14px; border-bottom:1px solid var(--ink3); padding-bottom:1px; }
.top .aa:hover { color:var(--ink); }
.ask input::placeholder { background:linear-gradient(100deg, var(--ink3) 40%, var(--ink) 50%, var(--ink3) 60%); background-size:250% 100%; -webkit-background-clip:text; background-clip:text; color:transparent; animation:shiny 5s linear infinite; }
@keyframes shiny { from { background-position:100% 0; } to { background-position:-150% 0; } }
@media (prefers-reduced-motion: reduce) { .fx, .wd, .aur, .orbit, .beam::before { animation:none !important; } }

.top { grid-area:top; display:flex; align-items:baseline; justify-content:space-between; font-size:12px; letter-spacing:.28em; text-transform:uppercase; color:var(--ink2); }
.top b { font-weight:600; color:var(--ink); letter-spacing:.34em; }
.top .demo { border:1px solid var(--ink3); border-radius:99px; padding:3px 10px; letter-spacing:.2em; font-size:10px; margin-left:12px; }

.stage { grid-area:stage; align-self:center; padding:18px 0 6px; position:relative; }
.back { font-size:12px; letter-spacing:.24em; text-transform:uppercase; color:var(--ink2); cursor:pointer; display:inline-block; margin-bottom:18px; }
.back:hover { color:var(--ink); }
.hello { font-family:var(--serif); font-weight:300; font-size:clamp(40px,4.6vw,70px); line-height:1; letter-spacing:-.02em; margin:0 0 22px; }
.hello em { font-style:italic; font-weight:300; }
.txt { font-family:var(--serif); font-weight:300; font-size:clamp(21px,1.95vw,30px); line-height:1.48; letter-spacing:-.005em; max-width:30em; }
.txt p { margin:0 0 .55em; }
.txt .soft { color:var(--ink2); font-style:italic; }
.enter .hello, .enter .txt p { animation:rise .9s cubic-bezier(.2,.7,.2,1) both; }
.enter .txt p:nth-child(2){animation-delay:.08s}.enter .txt p:nth-child(3){animation-delay:.16s}.enter .txt p:nth-child(4){animation-delay:.24s}.enter .txt p:nth-child(5){animation-delay:.32s}.enter .txt p:nth-child(n+6){animation-delay:.4s}
@keyframes rise { from { opacity:0; transform:translateY(14px); filter:blur(4px); } to { opacity:1; transform:none; filter:none; } }

.w { cursor:pointer; white-space:nowrap; position:relative; color:var(--c,var(--ink)); font-style:italic;
  background-image:linear-gradient(var(--c,var(--ink)),var(--c,var(--ink))); background-size:100% 1px; background-repeat:no-repeat; background-position:0 92%;
  transition:background-size .3s, color .3s; padding:0 .04em; }
.w:hover, .w.on { background-size:100% 40%; background-image:linear-gradient(color-mix(in srgb, var(--c,var(--ink)) 22%, transparent),color-mix(in srgb, var(--c,var(--ink)) 22%, transparent)); }
.w.lz{--c:var(--lz)} .w.ar{--c:var(--ar)} .w.som{--c:var(--som)} .w.cena{--c:var(--cena)} .w.amb{--c:var(--ink); font-style:normal; font-weight:400;}
.w.off { opacity:.55; }

.pop { position:absolute; z-index:5; min-width:260px; max-width:340px; padding:18px 20px 16px; border-radius:18px;
  background:var(--pop); backdrop-filter:blur(18px); -webkit-backdrop-filter:blur(18px); border:1px solid var(--hair);
  box-shadow:0 24px 60px rgba(0,0,0,.35); font-family:var(--sans); animation:pin .25s ease both; }
@keyframes pin { from { opacity:0; transform:translateY(-6px); } to { opacity:1; transform:none; } }
.pop .pl { display:flex; justify-content:space-between; align-items:baseline; font-size:11px; letter-spacing:.22em; text-transform:uppercase; color:var(--ink2); margin-bottom:14px; }
.pop .pv { font-family:var(--serif); font-size:30px; letter-spacing:0; text-transform:none; color:var(--c); font-style:italic; }
.sl { position:relative; height:34px; cursor:ew-resize; touch-action:none; }
.sl::before { content:""; position:absolute; left:0; right:0; top:16px; height:2px; background:var(--hair); border-radius:2px; }
.sl i { position:absolute; left:0; top:15px; height:4px; border-radius:4px; background:var(--c); box-shadow:0 0 18px var(--c); }
.sl i::after { content:""; position:absolute; right:-9px; top:-7px; width:18px; height:18px; border-radius:50%; background:var(--c); box-shadow:0 0 0 6px color-mix(in srgb, var(--c) 25%, transparent); }
.pa { display:flex; flex-wrap:wrap; gap:6px 16px; margin-top:12px; font-family:var(--serif); font-size:19px; font-style:italic; }
.pa span { cursor:pointer; color:var(--ink2); border-bottom:1px solid transparent; }
.pa span:hover, .pa span.sel { color:var(--c); border-bottom-color:var(--c); }
.tmp { display:flex; align-items:center; justify-content:space-between; font-family:var(--serif); }
.tmp span { font-size:34px; width:48px; height:48px; border-radius:50%; border:1px solid var(--hair); display:grid; place-items:center; cursor:pointer; color:var(--ink2); line-height:1; }
.tmp span:hover { color:var(--c); border-color:var(--c); }
.tmp big { font-size:54px; font-weight:300; font-style:italic; color:var(--c); }
.pop .sub { font-size:13px; color:var(--ink2); margin:-6px 0 10px; }

.orbs { grid-area:orbs; position:relative; min-height:420px; }
.orbs svg.ln { position:absolute; inset:0; width:100%; height:100%; overflow:visible; }
.orbs svg.ln line { stroke:var(--ink3); stroke-width:1; stroke-dasharray:2 5; vector-effect:non-scaling-stroke; }
.orb { position:absolute; transform:translate(-50%,-50%); cursor:pointer; display:flex; flex-direction:column; align-items:center; gap:30px; }
.orb .glow { position:absolute; inset:-70%; border-radius:50%; background:radial-gradient(circle, rgba(255,170,70,calc(var(--a)*.42)) 0, rgba(255,140,50,calc(var(--a)*.12)) 40%, transparent 68%); pointer-events:none; }
.orb .b { position:relative; width:var(--s); height:var(--s); border-radius:50%; transition:transform .5s; }
.orb .core { position:absolute; inset:0; border-radius:50%; border:1px solid var(--ink3);
  background:radial-gradient(circle at 46% 42%, rgba(255,248,232,var(--a)) 0, rgba(255,206,130,var(--a)) 26%, rgba(255,150,60,calc(var(--a)*.55)) 52%, rgba(255,120,40,calc(var(--a)*.12)) 68%, transparent 71%);
  animation:breathe 7s ease-in-out infinite; animation-delay:var(--d); }
.orb.lit .core { border-color:transparent; }
.orb .core::after { content:""; position:absolute; left:50%; top:50%; width:5px; height:5px; margin:-2.5px; border-radius:50%; background:var(--ink2); opacity:calc(1 - var(--a)*1.6); }
@keyframes breathe { 0%,100% { transform:scale(1); } 50% { transform:scale(1.05); } }
.orb .ac { position:absolute; inset:-12px; border-radius:50%; border:1.5px dashed var(--ar); opacity:.75; animation:spin 22s linear infinite; }
@keyframes spin { to { transform:rotate(360deg); } }
.orb .rp { position:absolute; inset:0; border-radius:50%; border:1px solid var(--som); animation:ripple 3.6s ease-out infinite; opacity:0; }
.orb .rp:nth-child(3){animation-delay:1.2s}.orb .rp:nth-child(4){animation-delay:2.4s}
@keyframes ripple { 0% { transform:scale(1); opacity:.8; } 100% { transform:scale(1.9); opacity:0; } }
.orb .nm { font-size:11px; letter-spacing:.22em; text-transform:uppercase; color:var(--ink2); white-space:nowrap; }
.orb .nm small { display:block; text-align:center; letter-spacing:.1em; color:var(--ink3); font-size:10px; margin-top:3px; }
.orb.sel .b { transform:scale(1.18); }
.orb.sel .nm { color:var(--ink); transform:translateY(12px); }
.orb.sel .b::before { content:""; position:absolute; inset:-22px; border-radius:50%; border:1px solid var(--ink2); }

.ask { grid-area:ask; padding:6px 0 18px; max-width:620px; }
.ask form { display:flex; align-items:center; gap:14px; border-bottom:1px solid var(--ink3); padding:6px 0; }
.ask .vv { display:flex; gap:3px; align-items:center; height:18px; }
.ask .vv i { width:3px; border-radius:2px; background:var(--ink2); animation:vv 1.4s ease-in-out infinite; }
.ask .vv i:nth-child(1){height:6px}.ask .vv i:nth-child(2){height:14px;animation-delay:.2s}.ask .vv i:nth-child(3){height:9px;animation-delay:.4s}.ask .vv i:nth-child(4){height:16px;animation-delay:.6s}.ask .vv i:nth-child(5){height:7px;animation-delay:.8s}
@keyframes vv { 50% { transform:scaleY(.4); } }
.ask input { flex:1; background:none; border:0; outline:0; color:var(--ink); font:italic 300 20px var(--serif); padding:6px 0; }
.ask input::placeholder { color:var(--ink3); }
.ask .rep { margin-top:12px; font-family:var(--serif); font-size:18px; font-style:italic; color:var(--ink2); min-height:1.4em; }
.ask .rep b { font-weight:400; color:var(--ink); font-style:normal; }

.line { grid-area:line; position:relative; height:104px; margin-top:2px; }
.line .rib { position:absolute; left:0; right:0; top:56px; height:10px; border-radius:10px; opacity:.85; }
.line .hr { position:absolute; top:76px; font-size:10px; letter-spacing:.14em; color:var(--ink3); transform:translateX(-50%); }
.line .now { position:absolute; top:49px; width:24px; height:24px; margin-left:-12px; border-radius:50%; background:#FFE7B8; box-shadow:0 0 0 6px rgba(255,231,184,.18), 0 0 30px 8px rgba(255,200,120,.45); }
.root.night .line .now { background:#E9ECFF; box-shadow:0 0 0 6px rgba(233,236,255,.12), 0 0 26px 6px rgba(180,190,255,.35); }
.line .nowt { position:absolute; top:84px; transform:translateX(-50%); font-size:11px; letter-spacing:.16em; color:var(--ink); font-weight:600; }
.line .sc { position:absolute; top:calc(22px - var(--tier,0) * 22px); transform:translateX(-50%); cursor:pointer; text-align:center; white-space:nowrap; }
.line .sc i { display:block; width:1px; height:calc(10px + var(--tier,0) * 22px); margin:4px auto 0; background:var(--cena); }
.line .sc span { font-family:var(--serif); font-style:italic; font-size:17px; color:var(--cena); }
.line .sc small { font-size:10px; letter-spacing:.12em; color:var(--ink3); margin-left:6px; }
.line .sc:hover span { text-decoration:underline; text-underline-offset:4px; }
.line .sc.run span { animation:flash 1.2s ease 2; }
@keyframes flash { 50% { opacity:.2; } }

.root.tab { padding:26px 30px 20px; column-gap:30px; }
.root.tab .orbs { min-height:360px; }
.root.mob { display:flex; flex-direction:column; padding:20px 20px 18px; }
.root.mob .stage { padding:20px 0 6px; order:1; }
.root.mob .top { order:0; }
.root.mob .hello { font-size:42px; margin-bottom:18px; }
.root.mob .txt { font-size:21px; }
.root.mob .orbs { order:2; min-height:400px; margin:10px 8px 8px; }
.root.mob .top { font-size:10px; letter-spacing:.2em; }
.root.mob .orb .nm { font-size:9.5px; letter-spacing:.16em; }
.root.mob .orb { gap:20px; }
.root.mob .ask { order:3; padding-bottom:0; }
.root.mob .line { order:4; overflow-x:auto; overflow-y:hidden; }
.root.mob .line .inner { width:640px; }
.root.mob .pop { min-width:0; width:calc(100% - 4px); max-width:none; }
.line .inner { position:absolute; inset:0; }
`;

/* posições da constelação (caixa 100 x 100) */
const VC_SLOTS = [[30, 26], [66, 16], [82, 44], [50, 50], [22, 64], [60, 80], [86, 78], [10, 34], [38, 90], [92, 16], [8, 88], [72, 60]];
const VC_ZONES = { social: 0, intima: 1, servico: 2 };
const VC_MODES = ["cool", "heat", "dry", "fan_only", "auto", "heat_cool", "off"];
const VC_MODE_TXT = { cool: "frio", heat: "quente", dry: "seco", fan_only: "ventilar", auto: "automático", heat_cool: "automático", off: "desligar" };
const VC_WX = { sunny: "céu limpo", "clear-night": "céu limpo", cloudy: "nublado", partlycloudy: "algumas nuvens", rainy: "chuva", pouring: "chuva forte",
  fog: "neblina", windy: "vento", "windy-variant": "vento", lightning: "trovoadas", "lightning-rainy": "temporal", snowy: "neve", hail: "granizo", exceptional: "tempo instável" };

const vcEsc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const vcJoin = (a) => (a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " e " + a[a.length - 1]);
const vcMix = (a, b, t) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const x = p(a), y = p(b);
  return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join(""); };

/* céu: cores de cima e de baixo por hora do dia */
const VC_SKY = [
  [0, "#070B1A", "#191633"], [4.5, "#0A0F22", "#1E1A3A"], [5.8, "#2A2346", "#D9967A"], [7, "#9FC3D6", "#F3D9BE"],
  [9, "#CFE2EA", "#F4E9DA"], [16, "#D8E3E4", "#F2E2CC"], [17.6, "#5B4A70", "#E59A6B"], [18.6, "#2C1F3D", "#B5583A"],
  [19.6, "#0E1328", "#2A1E3E"], [24, "#070B1A", "#191633"]];
function vcSky(h) {
  for (let i = 0; i < VC_SKY.length - 1; i++) {
    const [h0, a0, b0] = VC_SKY[i], [h1, a1, b1] = VC_SKY[i + 1];
    if (h >= h0 && h <= h1) { const t = (h - h0) / (h1 - h0 || 1); return [vcMix(a0, a1, t), vcMix(b0, b1, t)]; }
  }
  return [VC_SKY[0][1], VC_SKY[0][2]];
}

class VoiceCriacaoCard extends HTMLElement {
  static getStubConfig() { return { brand: "VOICE", demo: true, rooms: [{ id: "living", name: "Living", lights: [{ name: "Sanca", entity: "light.exemplo" }] }] }; }

  setConfig(config) {
    if (!config || !Array.isArray(config.rooms) || !config.rooms.length) throw new Error("voice-criacao-card: informe rooms: [...] na configuração do card");
    this._config = config;
    this._demoOn = config.demo !== false;
    this._s = this._s || { room: null, pop: null, reply: "", run: null };
    this._demo = this._demo || {};
    this._hd = this._hd || {};
    this._ents = null;
    if (!this.shadowRoot) this._build();
    this._applyFonts();
    this._root.classList.toggle("noeff", config.effects === false);
    this._render();
  }
  set hass(h) {
    const old = this._hass;
    this._hass = h;
    if (!this._config) return;
    if (!old || this._list().some((e) => old.states[e] !== h.states[e])) this._queue();
  }
  getCardSize() { return 12; }
  getGridOptions() { return { columns: "full", rows: "auto" }; }

  connectedCallback() {
    this._clock = setInterval(() => this._queue(), 30000);
    this._onResize = () => this._fit();
    window.addEventListener("resize", this._onResize);
    if (!this._ro && window.ResizeObserver) { this._ro = new ResizeObserver(() => this._fit()); this._ro.observe(this); }
    requestAnimationFrame(() => this._fit());
  }
  disconnectedCallback() { clearInterval(this._clock); window.removeEventListener("resize", this._onResize); }

  _build() {
    const sr = this.attachShadow({ mode: "open" });
    sr.innerHTML = `<style>${VC_CSS}</style><div class="root">
      <div class="sky"></div><div class="fx"></div><div class="spot"></div><div class="grain"></div>
      <div class="top"></div><div class="stage"></div><div class="orbs"></div>
      <div class="ask"><form><span class="vv"><i></i><i></i><i></i><i></i><i></i></span>
        <input type="text" enterkeyhint="send" placeholder="Fale com a casa… ex.: apague a luz da sala"></form><div class="rep"></div></div>
      <div class="line"></div></div>`;
    const q = (s) => sr.querySelector(s);
    this._root = q(".root");
    this._el = { fx: q(".fx"), spot: q(".spot"), sky: q(".sky"), top: q(".top"), stage: q(".stage"), orbs: q(".orbs"), line: q(".line"), rep: q(".rep"), inp: q("input"), form: q("form") };
    this._el.form.addEventListener("submit", (e) => { e.preventDefault(); this._ask(this._el.inp.value); });
    sr.addEventListener("click", (e) => this._click(e));
    sr.addEventListener("pointerdown", (e) => this._down(e));
    if (this._config && this._config.assist === false) q(".ask").style.display = "none";
    /* Magic Card: luz que acompanha o mouse/dedo; brilho dentro do balão */
    this._root.addEventListener("pointermove", (e) => {
      const b = this._root.getBoundingClientRect();
      this._root.style.setProperty("--mx", `${e.clientX - b.left}px`); this._root.style.setProperty("--my", `${e.clientY - b.top}px`);
      this._root.classList.add("hov");
      const pop = e.target.closest && e.target.closest(".pop");
      if (pop) { const p = pop.getBoundingClientRect(); pop.style.setProperty("--px", `${e.clientX - p.left}px`); pop.style.setProperty("--py", `${e.clientY - p.top}px`); }
    });
    this._root.addEventListener("pointerleave", () => this._root.classList.remove("hov"));
    this._fx();
  }

  /* céu animado: estrelas + meteoros (noite) e raios de luz (dia) */
  _fx() {
    const rnd = (a, b) => a + Math.random() * (b - a);
    let h = "";
    for (let i = 0; i < 70; i++) h += `<i class="star" style="left:${rnd(0, 100)}%;top:${rnd(0, 70)}%;--t:${rnd(2.5, 6).toFixed(1)}s;--dl:${rnd(0, 6).toFixed(1)}s;${Math.random() < .2 ? "width:3px;height:3px;" : ""}"></i>`;
    for (let i = 0; i < 5; i++) h += `<i class="met" style="left:${rnd(30, 110)}%;--t:${rnd(7, 13).toFixed(1)}s;--dl:${rnd(0, 12).toFixed(1)}s"></i>`;
    for (let i = 0; i < 7; i++) h += `<i class="ray" style="left:${rnd(8, 92)}%;--w:${rnd(140, 300) | 0}px;--r:${rnd(-28, 28).toFixed(0)}deg;--sw:${rnd(-4, 4).toFixed(1)}deg;--o:${rnd(.35, .7).toFixed(2)};--t:${rnd(9, 15).toFixed(1)}s;--dl:${rnd(0, 10).toFixed(1)}s"></i>`;
    this._el.fx.innerHTML = h;
  }

  /* fontes do Google */
  _fontKey() { try { return localStorage.getItem("vc-fonts") || this._config.fonts || "editorial"; } catch (e) { return this._config.fonts || "editorial"; } }
  _applyFonts() {
    const c = this._config, k = this._fontKey();
    const [se, sa] = c.font_serif || c.font_sans ? [c.font_serif || "Fraunces", c.font_sans || "Inter"] : VC_FONTS[k] || VC_FONTS.editorial;
    vcLoadFont(se, false); vcLoadFont(sa, true);
    this._root.style.setProperty("--serif", `'${se}',Georgia,serif`);
    this._root.style.setProperty("--sans", `'${sa}',system-ui,sans-serif`);
  }

  _fit() {
    if (!this._root) return;
    const top = Math.max(0, this.getBoundingClientRect().top);
    this._root.style.setProperty("--vc-h", `${Math.max(480, window.innerHeight - top)}px`);
    const w = this._root.clientWidth || this.clientWidth;
    const mode = w < 760 ? "mob" : w < 1180 ? "tab" : "desk";
    if (mode !== this._mode) { this._mode = mode; ["mob", "tab", "desk"].forEach((m) => this._root.classList.toggle(m, m === mode)); this._queue(); }
  }

  /* ---------- estados (reais ou de demonstração) ---------- */
  _list() {
    if (this._ents) return this._ents;
    const c = this._config, out = [];
    c.rooms.forEach((r) => {
      (r.lights || []).forEach((l) => l.entity && out.push(l.entity));
      (r.extras || []).forEach((x) => x.entity && out.push(x.entity));
      (r.climates || []).forEach((x) => x.entity && out.push(x.entity));
      ["climate", "media", "temperature_sensor"].forEach((k) => r[k] && out.push(r[k]));
    });
    (c.scenes || []).forEach((x) => x.entity && out.push(x.entity));
    if (c.weather) out.push(c.weather);
    return (this._ents = out);
  }
  _hash(s) { let h = 0; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; }
  _fake(e) {
    if (this._demo[e]) return this._demo[e];
    const d = e.split(".")[0], h = this._hash(e);
    let st;
    if (d === "light") st = { state: "off", attributes: { brightness: Math.round(255 * (0.3 + (h % 55) / 100)), supported_color_modes: ["brightness"] } };
    else if (d === "climate") st = { state: "off", attributes: { temperature: 21 + (h % 4), current_temperature: 22.5 + (h % 20) / 10, min_temp: 16, max_temp: 30, target_temp_step: 1, hvac_modes: ["off", "auto", "cool", "dry", "fan_only"] } };
    else if (d === "media_player") st = { state: "paused", attributes: { volume_level: 0.28, media_title: "Bossa Nova Lounge", media_artist: "Playlist VOICE" } };
    else if (d === "sensor") st = { state: (22 + (h % 30) / 10).toFixed(1), attributes: {} };
    else if (d === "weather") { const hr = new Date().getHours(); st = { state: hr >= 6 && hr < 18 ? "partlycloudy" : "clear-night", attributes: { temperature: 23 } }; }
    else st = { state: "off", attributes: {} };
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
    const ids = [].concat(data.entity_id || []).filter(Boolean);
    const real = ids.filter((e) => !this._isDemo(e)), fake = ids.filter((e) => this._isDemo(e));
    if (real.length && this._hass) this._hass.callService(domain, service, { ...data, entity_id: real });
    fake.forEach((e) => this._fakeCall(e, domain, service, data));
    if (fake.length) this._queue();
  }
  _fakeCall(e, domain, service, data) {
    const st = this._fake(e), a = { ...st.attributes };
    let state = st.state;
    if (service === "turn_on") { state = domain === "climate" ? st._last || "cool" : "on"; if (data.brightness_pct != null) a.brightness = Math.round(data.brightness_pct * 2.55); }
    else if (service === "turn_off") { if (domain === "climate" && st.state !== "off") st._last = st.state; state = "off"; }
    else if (service === "toggle") state = st.state === "on" ? "off" : "on";
    else if (service === "set_hvac_mode") state = data.hvac_mode;
    else if (service === "set_temperature") a.temperature = data.temperature;
    else if (service === "media_play_pause") state = st.state === "playing" ? "paused" : "playing";
    else if (service === "media_pause") state = "paused";
    else if (service === "media_play") state = "playing";
    else if (service === "volume_set") a.volume_level = data.volume_level;
    this._demo[e] = { ...st, state, attributes: a };
  }
  /* valor escolhido fica valendo até o HA confirmar (ou 5 s) */
  _hold(k, v) { this._hd[k] = { v, t: Date.now() + 5000 }; }
  _held(k, real) {
    const h = this._hd[k];
    if (!h) return null;
    if (Date.now() > h.t || (real != null && Math.abs(real - h.v) <= 1)) { delete this._hd[k]; return null; }
    return h.v;
  }

  /* ---------- modelo da casa ---------- */
  _model() {
    const c = this._config;
    if (this._demoOn && !this._primed) {
      this._primed = true;
      const r0 = c.rooms[0];
      [62, 45, 30, 50].forEach((b, k) => { const l = (r0.lights || [])[k]; const st = l && this._st(l.entity); if (st && st.demo) { st.state = "on"; st.attributes.brightness = Math.round(b * 2.55); } });
      const m0 = r0.media && this._st(r0.media); if (m0 && m0.demo) m0.state = "playing";
      const c0 = r0.climate && this._st(r0.climate); if (c0 && c0.demo) { c0.state = "cool"; c0.attributes.temperature = 22; }
      /* mais dois ambientes acesos, para a frase ter vida */
      const intima = c.rooms.find((r) => r.zone === "intima"), extra = c.rooms.find((r, i) => i > 0 && r.zone !== "intima" && (r.lights || []).length);
      [[intima, [18, 0, 12]], [extra, [35]]].forEach(([r, bs]) => r && bs.forEach((b, k) => { const l = (r.lights || [])[k]; const st = l && this._st(l.entity); if (st && st.demo && b) { st.state = "on"; st.attributes.brightness = Math.round(b * 2.55); } }));
      const ci = intima && intima.climate && this._st(intima.climate); if (ci && ci.demo) { ci.state = "cool"; ci.attributes.temperature = 23; }
    }
    return c.rooms.map((r, ri) => {
      const id = r.id || "r" + ri;
      const lights = (r.lights || []).map((l, j) => {
        const st = this._st(l.entity);
        const dim = !!(st && st.entity_id.startsWith("light.") && (st.attributes.supported_color_modes || ["brightness"]).some((m) => m !== "onoff"));
        let on = !!(st && st.state === "on");
        let bri = on ? (dim && st.attributes.brightness != null ? Math.max(1, Math.round(st.attributes.brightness / 2.55)) : 100) : 0;
        const hv = this._held(`l:${id}:${j}`, bri);
        if (hv != null) { bri = hv; on = hv > 0; }
        return { j, name: l.name || "Luz", ent: l.entity, ok: !!st, dim, on, bri };
      }).filter((l) => l.ok);
      const acCfg = r.climates ? r.climates.filter((x) => x.entity)[0] : r.climate ? { entity: r.climate } : null;
      let ac = null;
      if (acCfg) {
        const st = this._st(acCfg.entity);
        if (st) {
          const a = st.attributes;
          let target = a.temperature != null ? a.temperature : 22;
          const ht = this._held("t:" + acCfg.entity, target); if (ht != null) target = ht;
          ac = { ent: acCfg.entity, hvac: st.state, on: !["off", "unavailable", "unknown"].includes(st.state), target, cur: a.current_temperature,
            min: a.min_temp != null ? a.min_temp : 16, max: a.max_temp != null ? a.max_temp : 30, step: a.target_temp_step || 1,
            modes: VC_MODES.filter((m) => (a.hvac_modes || []).includes(m)).filter((m, i, arr) => !(m === "heat_cool" && arr.includes("auto"))) };
        }
      }
      let media = null;
      if (r.media) {
        const st = this._st(r.media);
        if (st) {
          const a = st.attributes;
          let vol = a.volume_level != null ? Math.round(a.volume_level * 100) : 0;
          const hv = this._held("v:" + r.media, vol); if (hv != null) vol = hv;
          media = { ent: r.media, playing: st.state === "playing", vol, title: a.media_title || (st.state === "playing" ? "música" : ""), artist: a.media_artist || "" };
        }
      }
      const extras = (r.extras || []).map((x, j) => { const st = this._st(x.entity); return st ? { j, name: x.name, ent: x.entity, on: ["on", "open", "playing"].includes(st.state), on_label: x.on_label || "ligado", off_label: x.off_label || "desligado" } : null; }).filter(Boolean);
      const lit = lights.filter((l) => l.on);
      const level = lit.length ? Math.round(lit.reduce((s, l) => s + l.bri, 0) / lit.length) : 0;
      let temp = null;
      if (r.temperature_sensor) { const t = parseFloat((this._st(r.temperature_sensor) || {}).state); if (!isNaN(t)) temp = t; }
      else if (ac && ac.cur != null) temp = ac.cur;
      return { id, ri, name: r.name || id, article: r.article || this._article(r.name || ""), zone: r.zone || "social", lights, lit, level, ac, media, extras, temp };
    });
  }
  _article(n) { return /^(su[ií]te|sala|cozinha|varanda|[aá]rea|lavanderia|biblioteca|adega|piscina|academia|brinquedoteca)/i.test(n) || /a$/i.test(n) ? "na" : "no"; }
  _f(n) { return String(Math.round(n * 10) / 10).replace(".", ","); }
  _name() {
    if (this._config.name) return this._config.name;
    const n = this._hass && this._hass.user && this._hass.user.name;
    return n ? n.split(/[\s.]+/)[0].replace(/^./, (x) => x.toUpperCase()) : "";
  }
  _hour() { const d = new Date(); return d.getHours() + d.getMinutes() / 60; }
  _isDay() {
    const s = this._config.sky;
    if (s === "day") return true;
    if (s === "night") return false;
    const h = this._hour(); return h >= 7.2 && h < 17.4;
  }

  /* ---------- palavras vivas ---------- */
  _w(kind, ref, label, cls, extra = "") {
    const pk = `${kind}|${ref}`;
    return `<span class="w ${cls}${this._s.pop === pk ? " on" : ""}${extra}" data-pk="${vcEsc(pk)}">${label}</span>`;
  }
  _acTxt(ac) {
    if (!ac.on) return "desligado";
    const t = `${this._f(ac.target)}°`;
    return { cool: `resfriando a ${t}`, heat: `aquecendo a ${t}`, dry: `secando a ${t}`, fan_only: "só ventilando", auto: `no automático a ${t}`, heat_cool: `no automático a ${t}` }[ac.hvac] || `em ${t}`;
  }
  _roomPhrase(r) {
    const parts = [];
    if (r.lit.length) parts.push(this._w("rl", r.id, `luz a ${r.level}%`, "lz"));
    if (r.ac && r.ac.on) parts.push("o ar " + this._w("ac", r.id, this._acTxt(r.ac), "ar"));
    if (r.media && r.media.playing) parts.push(this._w("md", r.id, vcEsc(r.media.title), "som") + " tocando");
    const nm = this._w("room", r.id, vcEsc(r.name), "amb");
    return `${r.article === "na" ? "Na" : "No"} ${nm}, ${vcJoin(parts)}.`;
  }
  _homeText(M) {
    const c = this._config, h = this._hour();
    const greet = h < 5 ? "Boa noite" : h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite";
    const nm = this._name();
    const P = [];
    if (c.weather) {
      const w = this._st(c.weather);
      if (w) { const t = w.attributes.temperature; P.push(`<p class="soft">Lá fora${t != null ? `, ${this._f(t)}°` : ""} e ${VC_WX[w.state] || w.state}.</p>`); }
    }
    const active = M.filter((r) => r.lit.length || (r.ac && r.ac.on) || (r.media && r.media.playing));
    const quiet = M.filter((r) => !active.includes(r));
    const nLit = M.reduce((s, r) => s + r.lit.length, 0);
    if (!active.length) P.push(`<p>A casa está em silêncio: tudo apagado, nada tocando.</p>`);
    else {
      if (nLit) P.push(`<p>Há ${this._w("all", "-", `${nLit} ${nLit > 1 ? "luzes acesas" : "luz acesa"}`, "lz")} em ${active.filter((r) => r.lit.length).length > 1 ? `${active.filter((r) => r.lit.length).length} ambientes` : "um ambiente"}.</p>`);
      active.slice(0, 3).forEach((r) => P.push(`<p>${this._roomPhrase(r)}</p>`));
      const more = active.slice(3);
      if (more.length) P.push(`<p>Também há vida ${more.map((r) => `${r.article} ${this._w("room", r.id, vcEsc(r.name), "amb")}`).reduce((a, x, i, arr) => a + (i ? (i === arr.length - 1 ? " e " : ", ") : "") + x, "")}.</p>`);
    }
    if (quiet.length) {
      const names = quiet.map((r) => this._w("room", r.id, vcEsc(r.name), "amb"));
      P.push(`<p class="soft">${vcJoin(names)} ${quiet.length > 1 ? "descansam" : "descansa"} no escuro.</p>`);
    }
    const sc = c.scenes || [];
    const k = sc.findIndex((x) => /dormir|noite/i.test(x.name || ""));
    if ((h >= 21 || h < 4) && k >= 0) P.push(`<p>Quando quiser, é só dizer ${this._w("sc", k, "boa noite", "cena")}.</p>`);
    else { const k2 = sc.findIndex((x) => /chegar|chegada|bem-vindo/i.test(x.name || "")); if (h >= 16 && h < 21 && k2 >= 0) P.push(`<p>Chegando em casa? ${this._w("sc", k2, vcEsc(sc[k2].name.toLowerCase()), "cena")} prepara tudo.</p>`); }
    return `<h1 class="hello">${greet}${nm ? `, <em class="aur">${vcEsc(nm)}</em>` : ""}.</h1><div class="txt">${P.join("")}</div>`;
  }
  _roomText(r) {
    const P = [];
    if (r.lights.length) {
      const items = r.lights.map((l) => `${vcEsc(l.name.toLowerCase())} ${this._w("l", `${r.id}:${l.j}`, l.on ? `em ${l.bri}%` : "no escuro", "lz", l.on ? "" : " off")}`);
      P.push(`<p>${r.lights.length > 1 ? "A luz está assim: " : "A luz: "}${vcJoin(items)}.</p>`);
    }
    if (r.ac) P.push(`<p>O ar está ${this._w("ac", r.id, this._acTxt(r.ac), "ar", r.ac.on ? "" : " off")}${r.temp != null ? `<span class="soft">, e o ambiente marca ${this._f(r.temp)}°</span>` : ""}.</p>`);
    else if (r.temp != null) P.push(`<p class="soft">O ambiente marca ${this._f(r.temp)}°.</p>`);
    if (r.media) {
      if (r.media.playing) P.push(`<p>Toca ${this._w("md", r.id, vcEsc(r.media.title || "música"), "som")}${r.media.artist ? `<span class="soft">, de ${vcEsc(r.media.artist)},</span>` : ""} em ${this._w("vol", r.id, `volume ${r.media.vol}`, "som")}.</p>`);
      else P.push(`<p>O som está ${this._w("md", r.id, "em pausa", "som", " off")}${r.media.title ? `<span class="soft">, em ${vcEsc(r.media.title)}</span>` : ""}.</p>`);
    }
    r.extras.forEach((x) => P.push(`<p>${vcEsc(x.name.replace(/^./, (s) => s.toUpperCase()))} ${this._w("x", `${r.id}:${x.j}`, vcEsc(x.on ? x.on_label : x.off_label), "amb", x.on ? "" : " off")}.</p>`));
    if (!P.length) P.push(`<p class="soft">Nada para controlar aqui ainda.</p>`);
    return `<span class="back" data-act="home">← a casa toda</span><h1 class="hello"><em>${vcEsc(r.name)}</em></h1><div class="txt">${P.join("")}</div>`;
  }

  /* ---------- balão de ajuste ---------- */
  _popHtml(M) {
    const pk = this._s.pop; if (!pk) return "";
    const [kind, ref] = pk.split("|");
    const room = (id) => M.find((r) => r.id === id);
    if (kind === "l" || kind === "rl") {
      let name, v, dim, key;
      if (kind === "l") { const [rid, j] = ref.split(":"); const r = room(rid); const l = r && r.lights.find((x) => String(x.j) === j); if (!l) return ""; name = `${l.name} · ${r.name}`; v = l.bri; dim = l.dim; key = `l:${ref}`; }
      else { const r = room(ref); if (!r) return ""; name = `Luz · ${r.name}`; v = r.level; dim = r.lights.some((l) => l.dim); key = `rl:${ref}`; }
      return `<div class="pop" style="--c:var(--lz)"><i class="beam"></i><i class="glare"></i><div class="pl"><span>${vcEsc(name)}</span><span class="pv">${v ? v + "%" : "apagada"}</span></div>
        ${dim ? `<div class="sl" data-sl="${vcEsc(key)}"><i style="width:${v}%"></i></div>` : ""}
        <div class="pa"><span data-act="lv:100">acender</span>${dim ? `<span data-act="lv:30">aconchego</span>` : ""}<span data-act="lv:0">apagar</span></div></div>`;
    }
    if (kind === "ac") {
      const r = room(ref); if (!r || !r.ac) return "";
      const a = r.ac;
      return `<div class="pop" style="--c:var(--ar)"><i class="beam"></i><i class="glare"></i><div class="pl"><span>Ar · ${vcEsc(r.name)}</span><span>${a.cur != null ? `agora ${this._f(a.cur)}°` : ""}</span></div>
        <div class="tmp"><span data-act="t:-">−</span><big>${this._f(a.target)}°</big><span data-act="t:+">+</span></div>
        <div class="pa">${a.modes.map((m) => `<span data-act="m:${m}" class="${(a.on ? a.hvac : "off") === m ? "sel" : ""}">${VC_MODE_TXT[m]}</span>`).join("")}</div></div>`;
    }
    if (kind === "md" || kind === "vol") {
      const r = room(ref); if (!r || !r.media) return "";
      const m = r.media;
      return `<div class="pop" style="--c:var(--som)"><i class="beam"></i><i class="glare"></i><div class="pl"><span>Som · ${vcEsc(r.name)}</span><span class="pv">${m.vol}</span></div>
        ${m.title ? `<div class="sub">${vcEsc(m.title)}${m.artist ? " · " + vcEsc(m.artist) : ""}</div>` : ""}
        <div class="sl" data-sl="v:${vcEsc(ref)}"><i style="width:${m.vol}%"></i></div>
        <div class="pa"><span data-act="pp">${m.playing ? "pausar" : "tocar"}</span></div></div>`;
    }
    if (kind === "all") return `<div class="pop" style="--c:var(--lz)"><i class="beam"></i><i class="glare"></i><div class="pl"><span>Todas as luzes</span></div><div class="pa"><span data-act="alloff">apagar a casa inteira</span></div></div>`;
    return "";
  }
  _placePop() {
    const pop = this._el.stage.querySelector(".pop"); if (!pop) return;
    const tok = this._el.stage.querySelector(`.w.on`);
    if (!tok) { pop.remove(); return; }
    const sr = this._el.stage.getBoundingClientRect(), tr = tok.getBoundingClientRect();
    const pw = pop.offsetWidth;
    const x = Math.max(0, Math.min(tr.left - sr.left - 8, sr.width - pw));
    pop.style.left = x + "px";
    pop.style.top = tr.bottom - sr.top + 12 + "px";
  }

  /* ---------- desenho ---------- */
  _queue() { if (this._qt || this._drag) return; this._qt = requestAnimationFrame(() => { this._qt = null; this._render(); }); }
  _render() {
    if (!this._root || !this._config) return;
    const c = this._config, s = this._s, M = this._model();
    const day = this._isDay(), h = this._hour();
    this._root.classList.toggle("day", day);
    this._root.classList.toggle("night", !day);
    const [ska, skb] = c.sky === "day" ? vcSky(12) : c.sky === "night" ? vcSky(22) : vcSky(h);
    this._el.sky.style.background = `radial-gradient(120% 80% at 80% 110%, ${skb} 0%, transparent 60%), linear-gradient(180deg, ${ska} 0%, ${vcMix(ska, skb, 0.45)} 100%)`;

    const anyDemo = this._list().some((e) => this._isDemo(e));
    this._el.top.innerHTML = `<span><b>${vcEsc(c.brand || "VOICE")}</b>${this._mode === "mob" ? "" : " &nbsp;·&nbsp; criação"}</span><span>${new Date().toLocaleDateString("pt-BR", this._mode === "mob" ? { day: "numeric", month: "short" } : { weekday: "long", day: "numeric", month: "long" })}${anyDemo ? `<span class="demo">demonstração</span>` : ""}${c.font_serif || c.font_sans ? "" : `<span class="aa" data-act="font">Aa · ${vcEsc(this._fontKey())}</span>`}</span>`;

    const r = s.room && M.find((x) => x.id === s.room);
    if (s.room && !r) s.room = null;
    const view = r ? "r:" + r.id : "home";
    const st = this._el.stage, entering = view !== this._lastView;
    const sh = (r ? this._roomText(r) : this._homeText(M)) + this._popHtml(M);
    if (sh !== this._lastStage || entering) {
      this._lastStage = sh;
      st.innerHTML = sh;
      const eff = c.effects !== false;
      st.classList.toggle("enter", entering && !eff);
      st.classList.toggle("words", entering && eff);
      if (entering && eff) this._words(st);
    }
    this._lastView = view;
    this._placePop();

    /* constelação */
    const mob = this._mode === "mob";
    const pos = M.map((m, i) => VC_SLOTS[i % VC_SLOTS.length]);
    let lines = "";
    M.forEach((m, i) => {
      const k = M.findIndex((o, j) => j > i && o.zone === m.zone); if (k < 0) return;
      const xy = `x1="${pos[i][0]}%" y1="${pos[i][1]}%" x2="${pos[k][0]}%" y2="${pos[k][1]}%"`;
      lines += `<line ${xy}/>`;
      /* Animated Beam: luz correndo entre ambientes acesos */
      if (m.lit.length || M[k].lit.length) lines += `<line class="bm" ${xy} style="--dl:${-(i * 0.9)}s"/>`;
    });
    const oh = `<svg class="ln">${lines}</svg>` + M.map((m, i) => {
      const size = Math.min(104, 52 + m.lights.length * 10) * (mob ? 0.62 : 1);
      const a = m.lit.length ? Math.min(1, 0.3 + m.level / 110) : 0;
      const sub = [m.lit.length ? `${m.level}%` : "", m.ac && m.ac.on ? `${this._f(m.ac.target)}°` : "", m.media && m.media.playing ? "♪" : ""].filter(Boolean).join(" · ");
      return `<div class="orb${m.lit.length ? " lit" : ""}${s.room === m.id ? " sel" : ""}" data-room="${vcEsc(m.id)}" style="left:${pos[i][0]}%;top:${pos[i][1]}%;--s:${size}px;--a:${a.toFixed(2)};--d:${-(i * 1.3)}s">
        <div class="b"><div class="glow"></div><div class="core"></div>${m.ac && m.ac.on ? `<div class="ac"></div>` : ""}${m.media && m.media.playing ? `<div class="rp"></div><div class="rp"></div><div class="rp"></div>` : ""}${s.room === m.id && m.lights.length && c.effects !== false
          ? `<div class="orbit">${m.lights.map((l, k) => `<i class="${l.on ? "" : "off"}" style="--ang:${(360 / m.lights.length) * k}deg;--o:${(0.35 + l.bri / 155).toFixed(2)}"></i>`).join("")}</div>` : ""}</div>
        <div class="nm">${vcEsc(m.name)}<small>${sub || "&nbsp;"}</small></div></div>`;
    }).join("");
    if (oh !== this._lastOrbs) { this._lastOrbs = oh; this._el.orbs.innerHTML = oh; }

    /* linha do dia */
    const steps = [];
    for (let k = 0; k <= 24; k += 2) { const [a] = vcSky(k); steps.push(`${a} ${(k / 24) * 100}%`); }
    const defaults = { chegar: 18.5, chegada: 18.5, jantar: 20, cinema: 21.5, filme: 21.5, dormir: 23.5, noite: 23.5, acordar: 6.75, "bom dia": 6.75, manhã: 7, almoço: 12.5, festa: 22, sair: 8 };
    const sc = (c.scenes || []).map((x, i, arr) => {
      let at = null;
      if (x.at && /^\d{1,2}:\d{2}$/.test(x.at)) { const [hh, mm] = x.at.split(":").map(Number); at = hh + mm / 60; }
      if (at == null) { const key = Object.keys(defaults).find((k) => (x.name || "").toLowerCase().includes(k)); at = key ? defaults[key] : 8 + (i * 14) / Math.max(1, arr.length); }
      return { i, name: x.name, at };
    });
    /* cenas próximas no horário sobem um degrau para o nome não encavalar */
    sc.slice().sort((a, b) => a.at - b.at).forEach((x, k, arr) => { x.tier = k && arr[k - 1].tier === 0 && x.at - arr[k - 1].at < 2.2 ? 1 : 0; });
    const hhmm = (v) => `${String(Math.floor(v)).padStart(2, "0")}:${String(Math.round((v % 1) * 60)).padStart(2, "0")}`;
    const pct = (v) => `${(v / 24) * 100}%`;
    const lh = `<div class="inner"><div class="rib" style="background:linear-gradient(90deg, ${steps.join(",")})"></div>
      ${[0, 6, 12, 18, 24].map((k) => `<span class="hr" style="left:${pct(k)}">${String(k).padStart(2, "0")}h</span>`).join("")}
      ${sc.map((x) => `<div class="sc${s.run === x.i ? " run" : ""}" data-scene="${x.i}" style="left:${pct(x.at)};--tier:${x.tier}"><span>${vcEsc(x.name)}</span><small>${hhmm(x.at)}</small><i></i>${s.run === x.i && c.effects !== false ? this._sparkles() : ""}</div>`).join("")}
      <div class="now" style="left:${pct(h)}"></div><div class="nowt" style="left:${pct(h)}">${hhmm(h)}</div></div>`;
    if (lh !== this._lastLine) { this._lastLine = lh; this._el.line.innerHTML = lh; }

    if (mob && !this._scrolled) { this._scrolled = true; const L = this._el.line; requestAnimationFrame(() => { L.scrollLeft = (h / 24) * L.scrollWidth - L.clientWidth / 2; }); }
    this._el.rep.innerHTML = s.reply || "";
  }

  /* Blur Fade / Text Animate: a frase entra palavra por palavra; Number Ticker: números contam até o valor */
  _words(st) {
    let i = 0;
    const walk = (n) => {
      if (n.nodeType === 3) {
        if (!n.textContent.trim()) return;
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((w) => {
          if (!w) return;
          if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(w)); return; }
          const sp = document.createElement("span");
          sp.className = "wd"; sp.style.setProperty("--i", i++); sp.textContent = w;
          const m = w.match(/^([1-9]\d{0,2}|0)(%|°)?([.,]?)$/); /* "06" (Suíte 06) não conta, para não virar "6" */
          if (m) { sp.dataset.n = m[1]; sp.dataset.suf = (m[2] || "") + m[3]; }
          frag.appendChild(sp);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && !n.classList.contains("pop") && !n.classList.contains("back") && !n.classList.contains("aur")) [...n.childNodes].forEach(walk);
    };
    st.querySelectorAll(".hello, .txt").forEach(walk);
    st.querySelectorAll(".wd[data-n]").forEach((sp) => {
      const to = +sp.dataset.n, suf = sp.dataset.suf, t0 = performance.now() + (+sp.style.getPropertyValue("--i")) * 28;
      const step = (t) => { const p = Math.max(0, Math.min(1, (t - t0) / 900)); sp.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))) + suf; if (p < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
      /* garantia: se a aba estiver em segundo plano (sem animação), mostra o valor final */
      setTimeout(() => { sp.textContent = to + suf; }, 1300 + (+sp.style.getPropertyValue("--i")) * 28);
    });
  }
  _sparkles() {
    const P = "M9.8 .8c.2-.6 1.1-.6 1.4 0l.7 1.9c.5 1.5.5 3.7 1.6 4.8s3.3 1.1 4.8 1.6l1.9.7c.6.2.6 1.1 0 1.4l-1.9.7c-1.5.5-3.7.5-4.8 1.6s-1.1 3.3-1.6 4.8l-.7 1.9c-.2.6-1.1.6-1.4 0l-.7-1.9c-.5-1.5-.5-3.7-1.6-4.8s-3.3-1.1-4.8-1.6L.8 11.2c-.6-.2-.6-1.1 0-1.4l1.9-.7C4.2 8.6 6.4 8.6 7.5 7.5s1.1-3.3 1.6-4.8z";
    let h = "";
    for (let k = 0; k < 7; k++) h += `<svg class="spk" viewBox="0 0 21 21" style="left:${(Math.random() * 110 - 10).toFixed(0)}%;top:${(Math.random() * 60 - 25).toFixed(0)}px;--sc:${(0.5 + Math.random() * 0.8).toFixed(2)};--dl:${(Math.random() * 0.9).toFixed(2)}s"><path d="${P}"/></svg>`;
    return h;
  }
  _ripple(id) {
    if (this._config.effects === false) return;
    const b = this._el.orbs.querySelector(`.orb[data-room="${CSS.escape(id)}"] .b`); if (!b) return;
    for (let k = 0; k < 3; k++) { const r = document.createElement("i"); r.className = "rip"; r.style.width = r.style.height = b.offsetWidth + "px"; r.style.animationDelay = k * 0.15 + "s"; b.appendChild(r); setTimeout(() => r.remove(), 1600); }
  }

  /* ---------- toques ---------- */
  _click(e) {
    const t = e.target;
    const s = this._s;
    const act = t.closest("[data-act]");
    if (act && act.closest(".pop")) { this._act(act.dataset.act); return; }
    if (act && act.dataset.act === "home") { s.room = null; s.pop = null; this._render(); return; }
    if (act && act.dataset.act === "font") {
      const ks = Object.keys(VC_FONTS), nx = ks[(ks.indexOf(this._fontKey()) + 1) % ks.length];
      try { localStorage.setItem("vc-fonts", nx); } catch (er) { /* sem armazenamento */ }
      this._applyFonts(); this._lastView = null; this._render(); return;
    }
    const w = t.closest(".w");
    if (w) {
      const pk = w.dataset.pk, [kind, ref] = pk.split("|");
      if (kind === "room") { s.room = ref; s.pop = null; }
      else if (kind === "sc") { this._scene(+ref); return; }
      else if (kind === "x") { const [rid, j] = ref.split(":"); const rc = this._config.rooms.find((r, i) => (r.id || "r" + i) === rid); const x = rc && rc.extras[+j]; if (x) this._call(x.entity.split(".")[0], "toggle", { entity_id: x.entity }); return; }
      else s.pop = s.pop === pk ? null : pk;
      this._render(); return;
    }
    const orb = t.closest(".orb");
    if (orb) { const id = orb.dataset.room; s.room = s.room === id ? null : id; s.pop = null; this._render(); this._ripple(id); return; }
    const scn = t.closest(".sc");
    if (scn) { this._scene(+scn.dataset.scene); return; }
    if (s.pop && !t.closest(".pop")) { s.pop = null; this._render(); }
  }
  _roomCfg(id) { const M = this._model(); return M.find((r) => r.id === id); }
  _setLight(l, v) {
    const d = l.ent.split(".")[0];
    if (v <= 0) this._call(d, "turn_off", { entity_id: l.ent });
    else if (l.dim) this._call("light", "turn_on", { entity_id: l.ent, brightness_pct: v });
    else this._call(d, "turn_on", { entity_id: l.ent });
  }
  _applyLight(key, v) {
    const [k, rest] = [key.slice(0, key.indexOf(":")), key.slice(key.indexOf(":") + 1)];
    if (k === "l") { const [rid, j] = rest.split(":"); const r = this._roomCfg(rid); const l = r && r.lights.find((x) => String(x.j) === j); if (l) { this._hold(`l:${rid}:${j}`, v); this._setLight(l, v); } }
    else if (k === "rl") { const r = this._roomCfg(rest); if (r) r.lights.forEach((l) => { this._hold(`l:${rest}:${l.j}`, l.dim || v === 0 ? v : 100); this._setLight(l, v); }); }
    this._queue();
  }
  _act(a) {
    const s = this._s, [kind, ref] = (s.pop || "|").split("|");
    if (a.startsWith("lv:")) { this._applyLight(`${kind}:${ref}`, +a.slice(3)); return; }
    if (a === "alloff") { this._model().forEach((r) => r.lit.forEach((l) => this._setLight(l, 0))); s.pop = null; this._render(); return; }
    const r = this._roomCfg(ref);
    if (!r) return;
    if (a.startsWith("t:") && r.ac) {
      const v = Math.max(r.ac.min, Math.min(r.ac.max, r.ac.target + (a.endsWith("+") ? 1 : -1) * r.ac.step));
      this._hold("t:" + r.ac.ent, v);
      if (!r.ac.on) this._call("climate", "turn_on", { entity_id: r.ac.ent });
      this._call("climate", "set_temperature", { entity_id: r.ac.ent, temperature: v });
      this._queue();
    } else if (a.startsWith("m:") && r.ac) {
      const m = a.slice(2);
      if (m === "off") this._call("climate", "turn_off", { entity_id: r.ac.ent });
      else this._call("climate", "set_hvac_mode", { entity_id: r.ac.ent, hvac_mode: m });
    } else if (a === "pp" && r.media) this._call("media_player", "media_play_pause", { entity_id: r.media.ent });
  }
  _down(e) {
    const sl = e.target.closest(".sl");
    if (!sl) return;
    e.preventDefault();
    const key = sl.dataset.sl, fill = sl.querySelector("i"), pv = sl.closest(".pop").querySelector(".pv");
    const val = (ev) => { const b = sl.getBoundingClientRect(); return Math.round(Math.max(0, Math.min(1, (ev.clientX - b.left) / b.width)) * 100); };
    let v = val(e);
    const show = () => { fill.style.width = v + "%"; if (pv) pv.textContent = key.startsWith("v:") ? String(v) : v ? v + "%" : "apagada"; };
    this._drag = true; show();
    const mv = (ev) => { v = val(ev); show(); };
    const up = () => {
      window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up);
      this._drag = false;
      if (key.startsWith("v:")) { const r = this._roomCfg(key.slice(2)); if (r && r.media) { this._hold("v:" + r.media.ent, v); this._call("media_player", "volume_set", { entity_id: r.media.ent, volume_level: v / 100 }); } this._queue(); }
      else this._applyLight(key, v);
    };
    window.addEventListener("pointermove", mv); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up);
  }

  /* ---------- cenas ---------- */
  _scene(i) {
    const x = (this._config.scenes || [])[i]; if (!x) return;
    const s = this._s;
    s.run = i; s.pop = null;
    setTimeout(() => { if (s.run === i) { s.run = null; this._queue(); } }, 2600);
    if (x.entity && !this._isDemo(x.entity)) {
      const d = x.entity.split(".")[0];
      this._hass && this._hass.callService(d === "automation" ? "automation" : d, d === "automation" ? "trigger" : "turn_on", { entity_id: x.entity });
    } else {
      /* cena de demonstração: mexe só nas entidades de demonstração */
      const n = (x.name || "").toLowerCase(), M = this._model(), demo = (e) => this._isDemo(e);
      M.forEach((r, k) => {
        r.lights.filter((l) => demo(l.ent)).forEach((l) => {
          let v = 0;
          if (/jantar/.test(n)) v = /jantar|gourmet|living|sala/i.test(r.name) ? 35 : 0;
          else if (/cinema|filme/.test(n)) v = k === 0 ? 8 : 0;
          else if (/chegar|chegada/.test(n)) v = k < 3 ? 80 : 0;
          else if (/acordar|bom dia|manh/.test(n)) v = /su[ií]te|quarto|cozinha/i.test(r.name) ? 60 : 0;
          this._setLight(l, v);
        });
        if (r.media && demo(r.media.ent)) this._call("media_player", /cinema|chegar|jantar/.test(n) && k < 3 ? "media_play" : "media_pause", { entity_id: r.media.ent });
        if (r.ac && demo(r.ac.ent) && /dormir|noite/.test(n)) this._call("climate", /su[ií]te|quarto/i.test(r.name) ? "set_hvac_mode" : "turn_off", { entity_id: r.ac.ent, hvac_mode: "cool" });
      });
    }
    s.reply = `<b>${vcEsc(x.name)}</b> — pronto, a casa já está mudando.`;
    this._render();
  }

  /* ---------- falar com a casa (Assist do HA) ---------- */
  async _ask(text) {
    text = (text || "").trim(); if (!text) return;
    this._el.inp.value = "";
    this._s.reply = `<b>“${vcEsc(text)}”</b> …`;
    this._render();
    let ans = "";
    try {
      if (!this._hass || !this._hass.callWS) throw new Error("sem HA");
      const r = await this._hass.callWS({ type: "conversation/process", text, language: this._hass.language || "pt-BR" });
      ans = (r && r.response && r.response.speech && r.response.speech.plain && r.response.speech.plain.speech) || "Feito.";
    } catch (err) { ans = "Não consegui falar com o assistente agora."; }
    this._s.reply = `<b>“${vcEsc(text)}”</b> — ${vcEsc(ans)}`;
    this._render();
  }
}

if (!customElements.get("voice-criacao-card")) customElements.define("voice-criacao-card", VoiceCriacaoCard);
window.customCards = window.customCards || [];
if (!window.customCards.some((c) => c.type === "voice-criacao-card"))
  window.customCards.push({ type: "voice-criacao-card", name: "VOICE · Criação", description: "A casa que fala: frase viva, constelação de ambientes e linha do dia.", preview: false });
console.info(`%c VOICE · CRIAÇÃO %c v${VC_VERSION} `, "background:#1E1A3A;color:#FFB547;padding:2px 6px;border-radius:3px 0 0 3px", "background:#FFB547;color:#1E1A3A;padding:2px 6px;border-radius:0 3px 3px 0");
