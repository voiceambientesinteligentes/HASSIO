/*
 * VOICE · VITRINE — v2.0 (interativa)
 * Apresentacao da VOICE em apartamento decorado. Paginas lado a lado (deslizar ou tocar no menu):
 *   1 VOICE      renders em sequencia, assinatura, numeros reais e "a casa agora" ao vivo
 *   2 Experimente cenas de demonstracao (script.vitrine_demo), voltam sozinhas ao estado anterior
 *   3 Ambientes  tour: toque no comodo -> o que tem automatizado + acender/apagar ao vivo
 *   4 Arquitetos o que a VOICE entrega para o projeto
 *   5 Contato    QR "Quero isso na minha casa" (WhatsApp/Instagram/site)
 * Volta sozinha para a pagina 1 apos "home_timeout" s sem toque.
 */
const VV_CSS = `
:host { display:block; --sand:#d8c3a2; --warm:255,196,128; }
* { box-sizing:border-box; }
.root { position:relative; height:var(--vv-h,100vh); overflow:hidden; background:#0b0b0c; color:#f3efe8; touch-action:none;
  font-family:'Plus Jakarta Sans',system-ui,-apple-system,'Segoe UI',Roboto,sans-serif; -webkit-font-smoothing:antialiased; user-select:none; -webkit-tap-highlight-color:transparent; }
ha-icon { display:inline-flex; }
.sl { position:absolute; inset:0; background-size:cover; background-position:center; opacity:0; transition:opacity 2.4s ease; transform:scale(1.04); }
.sl.on { opacity:1; animation:kb 16s linear forwards; }
@keyframes kb { from { transform:scale(1.04) translate(0,0); } to { transform:scale(1.14) translate(-1.5%,-1%); } }
.sh { position:absolute; inset:0; background:linear-gradient(90deg, rgba(5,5,6,.9) 0%, rgba(5,5,6,.66) 40%, rgba(5,5,6,.2) 72%, rgba(5,5,6,.4) 100%), linear-gradient(0deg, rgba(5,5,6,.8) 0%, transparent 38%); transition:background .6s; }
.root.deep .sh { background:rgba(5,5,6,.82); }
.top { position:absolute; left:0; right:0; top:0; z-index:4; display:flex; align-items:center; gap:18px; padding:clamp(18px,3.6vmin,44px) clamp(22px,5vmin,64px) 0; }
.brand { display:flex; align-items:center; gap:14px; }
.brand b { font-size:clamp(20px,3.6vmin,40px); font-weight:800; letter-spacing:.5em; color:#fff; }
.brand span { font-size:clamp(8px,1.3vmin,12px); letter-spacing:.45em; text-transform:uppercase; color:var(--sand); border-left:1px solid rgba(255,255,255,.3); padding-left:14px; line-height:1.5; }
.menu { margin-left:auto; display:flex; gap:4px; background:rgba(0,0,0,.35); border:1px solid rgba(255,255,255,.18); border-radius:999px; padding:4px; }
.menu a { padding:clamp(6px,1.1vmin,10px) clamp(10px,1.8vmin,18px); border-radius:999px; font-size:clamp(11px,1.6vmin,14px); color:rgba(255,255,255,.7); cursor:pointer; white-space:nowrap; }
.menu a.act { background:#fff; color:#111; font-weight:600; }
.track { position:absolute; inset:0; display:flex; transition:transform .45s cubic-bezier(.2,.7,.2,1); will-change:transform; }
.track.drag { transition:none; }
.pg { flex:0 0 100%; height:100%; position:relative; padding:clamp(80px,13vmin,150px) clamp(22px,5vmin,64px) clamp(22px,5vmin,56px); display:flex; flex-direction:column; gap:clamp(12px,2.2vmin,26px); overflow:hidden; }
.kick { font-size:clamp(10px,1.5vmin,14px); letter-spacing:.4em; text-transform:uppercase; color:rgba(255,255,255,.7); }
h1 { margin:0; font-size:clamp(32px,7.4vmin,88px); font-weight:200; line-height:1.03; letter-spacing:-.03em; }
h1 em { font-style:normal; color:var(--sand); }
h2 { margin:0; font-size:clamp(26px,5.4vmin,60px); font-weight:200; line-height:1.05; letter-spacing:-.02em; }
h2 em { font-style:normal; color:var(--sand); }
.lead { font-size:clamp(13px,2vmin,19px); color:rgba(255,255,255,.82); line-height:1.55; max-width:620px; }
.col { max-width:min(740px,64%); display:flex; flex-direction:column; gap:clamp(12px,2.2vmin,24px); flex:1; justify-content:center; }
.nums { display:flex; flex-wrap:wrap; gap:clamp(16px,3.4vmin,44px); }
.nums div b { display:block; font-size:clamp(26px,5.6vmin,60px); font-weight:200; line-height:1; color:#fff; }
.nums div span { font-size:clamp(9px,1.4vmin,12px); letter-spacing:.12em; text-transform:uppercase; color:rgba(255,255,255,.65); }
.live { display:flex; flex-wrap:wrap; gap:8px; align-items:center; }
.live .dot { width:9px; height:9px; border-radius:50%; background:#5ee08a; box-shadow:0 0 10px #5ee08a; animation:pl 1.6s ease-in-out infinite; }
@keyframes pl { 50% { opacity:.35; } }
.live i { font-style:normal; font-size:clamp(11px,1.6vmin,14px); padding:7px 13px; border-radius:999px; background:rgba(0,0,0,.35); border:1px solid rgba(255,255,255,.22); display:flex; align-items:center; gap:7px; transition:background .4s; }
.live i ha-icon { --mdc-icon-size:15px; color:var(--sand); }
.live i.flash { background:rgba(var(--warm),.45); }
.live .lb { font-size:clamp(10px,1.4vmin,12px); letter-spacing:.3em; text-transform:uppercase; color:#5ee08a; margin-right:4px; }
.feat { display:flex; flex-wrap:wrap; gap:8px; }
.feat i { font-style:normal; font-size:clamp(11px,1.5vmin,13px); padding:7px 13px; border-radius:999px; border:1px solid rgba(255,255,255,.3); color:rgba(255,255,255,.85); display:flex; align-items:center; gap:7px; }
.feat i ha-icon { --mdc-icon-size:15px; color:var(--sand); }
.btns { display:flex; flex-wrap:wrap; gap:10px; }
.cta { display:flex; align-items:center; gap:10px; padding:clamp(11px,1.8vmin,15px) clamp(18px,2.8vmin,26px); border-radius:999px; background:#fff; color:#111; font-weight:600; font-size:clamp(12px,1.8vmin,16px); cursor:pointer; }
.cta.ghost { background:transparent; color:#fff; border:1px solid rgba(255,255,255,.55); }
.cta ha-icon { --mdc-icon-size:18px; }
.sig { position:absolute; left:clamp(22px,5vmin,64px); bottom:clamp(18px,3.4vmin,40px); font-size:clamp(9px,1.4vmin,12px); color:rgba(255,255,255,.6); line-height:1.7; }
.sig b { color:#fff; font-weight:600; letter-spacing:.06em; }

/* experimente */
.demos { display:grid; grid-template-columns:repeat(4,1fr); gap:clamp(10px,2vmin,22px); flex:1; min-height:0; max-height:46vh; }
.dm { position:relative; border-radius:clamp(16px,2.6vmin,28px); overflow:hidden; cursor:pointer; border:1px solid rgba(255,255,255,.3); display:flex; flex-direction:column; justify-content:flex-end; padding:clamp(14px,2.4vmin,26px); background:rgba(0,0,0,.35); transition:transform .25s, border-color .25s; }
.dm:active { transform:scale(.97); }
.dm .im { position:absolute; inset:0; background-size:cover; background-position:center; opacity:.55; transition:opacity .4s; }
.dm::after { content:""; position:absolute; inset:0; background:linear-gradient(0deg, rgba(0,0,0,.85), rgba(0,0,0,.05) 70%); }
.dm > * { position:relative; z-index:1; }
.dm ha-icon { --mdc-icon-size:clamp(26px,4.6vmin,46px); color:var(--sand); margin-bottom:auto; }
.dm b { font-size:clamp(16px,2.8vmin,28px); font-weight:500; }
.dm span { font-size:clamp(11px,1.5vmin,14px); color:rgba(255,255,255,.75); margin-top:4px; }
.dm.on { border-color:rgb(var(--warm)); box-shadow:0 0 30px rgba(var(--warm),.35); }
.dm.on .im { opacity:.9; }
.dm.on ha-icon { color:rgb(var(--warm)); }
.dstat { display:flex; align-items:center; gap:14px; font-size:clamp(12px,1.7vmin,15px); color:rgba(255,255,255,.8); min-height:44px; }

/* ambientes */
.rooms { flex:1; min-height:0; display:grid; grid-template-columns:repeat(5,1fr); grid-auto-rows:minmax(0,1fr); gap:clamp(8px,1.4vmin,14px); }
.rm { position:relative; border-radius:clamp(12px,2vmin,20px); overflow:hidden; cursor:pointer; background:#000; }
.rm .im { position:absolute; inset:0; background-size:cover; background-position:center; transition:filter 1.2s; }
.rm::after { content:""; position:absolute; inset:0; background:linear-gradient(0deg, rgba(0,0,0,.8), transparent 60%); }
.rm b { position:absolute; left:12px; bottom:10px; right:10px; z-index:1; font-size:clamp(11px,1.7vmin,16px); font-weight:500; }
.rm i { position:absolute; top:10px; right:10px; z-index:1; width:10px; height:10px; border-radius:50%; background:rgba(255,255,255,.3); }
.rm i.on { background:rgb(var(--warm)); box-shadow:0 0 10px rgb(var(--warm)); }
.ov { position:absolute; inset:0; z-index:6; display:none; }
.ov.show { display:block; animation:fd .35s ease; }
@keyframes fd { from { opacity:0; } }
.ov .im { position:absolute; inset:0; background-size:cover; background-position:center; transition:filter 1.2s; }
.ov .sh2 { position:absolute; inset:0; background:linear-gradient(90deg, rgba(5,5,6,.92) 0%, rgba(5,5,6,.6) 45%, rgba(5,5,6,.1) 80%); }
.ov .bx { position:absolute; inset:0; padding:clamp(24px,5vmin,64px); display:flex; flex-direction:column; justify-content:center; gap:clamp(10px,2vmin,22px); max-width:min(640px,60%); }
.ov .x { position:absolute; top:clamp(18px,3.4vmin,40px); right:clamp(18px,3.4vmin,40px); width:52px; height:52px; border-radius:50%; border:1px solid rgba(255,255,255,.6); display:grid; place-items:center; cursor:pointer; z-index:2; --mdc-icon-size:24px; }
.pts { display:flex; flex-direction:column; gap:8px; max-width:420px; }
.pts div { display:flex; align-items:center; gap:12px; font-size:clamp(13px,1.9vmin,17px); }
.pts div ha-icon { width:38px; height:38px; border-radius:12px; display:grid; place-items:center; border:1px solid rgba(255,255,255,.45); --mdc-icon-size:18px; }
.pts div.on ha-icon { background:rgb(var(--warm)); color:#2a1a08; border-color:transparent; box-shadow:0 0 14px rgba(var(--warm),.5); }
.pts div span { margin-left:auto; font-size:12px; color:rgba(255,255,255,.6); }

/* arquitetos / contato */
.cards3 { display:grid; grid-template-columns:repeat(3,1fr); gap:clamp(10px,2vmin,20px); }
.c3 { border:1px solid rgba(255,255,255,.22); border-radius:clamp(14px,2.2vmin,24px); padding:clamp(14px,2.4vmin,24px); background:rgba(0,0,0,.35); }
.c3 ha-icon { --mdc-icon-size:28px; color:var(--sand); }
.c3 b { display:block; margin:10px 0 6px; font-size:clamp(14px,2vmin,18px); font-weight:600; }
.c3 p { margin:0; font-size:clamp(12px,1.6vmin,14px); color:rgba(255,255,255,.72); line-height:1.5; }
.ctc { display:flex; gap:clamp(18px,4vmin,48px); align-items:center; flex-wrap:wrap; }
.qr { width:clamp(150px,30vmin,300px); aspect-ratio:1; border-radius:18px; background:#fff; padding:12px; display:grid; place-items:center; color:#111; text-align:center; font-size:13px; }
.qr img { width:100%; height:100%; object-fit:contain; }
.qr.na { background:rgba(255,255,255,.08); color:rgba(255,255,255,.6); border:1px dashed rgba(255,255,255,.35); }
.cl { display:flex; flex-direction:column; gap:12px; font-size:clamp(14px,2.2vmin,20px); }
.cl ha-icon { --mdc-icon-size:22px; color:var(--sand); margin-right:10px; vertical-align:-4px; }
.root.narrow .col, .root.narrow .ov .bx { max-width:100%; }
.root.narrow .demos { grid-template-columns:repeat(2,1fr); max-height:none; }
.root.narrow .rooms { grid-template-columns:repeat(3,1fr); }
.root.narrow .cards3 { grid-template-columns:1fr; }
.root.narrow .menu a { padding:6px 9px; font-size:11px; }
.root.narrow .brand span { display:none; }
.root.narrow .sh { background:linear-gradient(0deg, rgba(5,5,6,.92) 0%, rgba(5,5,6,.6) 55%, rgba(5,5,6,.45) 100%); }
`;

const VV_DEMOS = [
  { id: "receber", icon: "mdi:account-group-outline", name: "Receber visitas", sub: "acende o social em sequência", img: "sala_jantar" },
  { id: "cinema", icon: "mdi:movie-open-outline", name: "Cinema", sub: "luz baixa só com os LEDs", img: "sala_tv" },
  { id: "musica", icon: "mdi:music-note-outline", name: "Música", sub: "som ambiente e luz aconchegante", img: "gourmet" },
  { id: "boa_noite", icon: "mdi:weather-night", name: "Boa noite", sub: "apaga tudo aos poucos", img: "suite_master" },
];

class VoiceVitrineCard extends HTMLElement {
  setConfig(c) { this._c = c || {}; this._k = 0; this._p = this._p || 0; this._room = null; this._ents = null; if (!this.shadowRoot) this._build(); this._draw(); }
  set hass(h) {
    const old = this._h; this._h = h;
    if (!old) { this._live(); return; }
    const ch = this._watch().filter((e) => old.states[e] !== h.states[e]);
    if (ch.length) { this._flash = ch; this._live(); }
  }
  getCardSize() { return 10; }
  getGridOptions() { return { columns: "full", rows: "auto" }; }
  connectedCallback() {
    if (!document.getElementById("vk-font")) {
      const l = document.createElement("link"); l.id = "vk-font"; l.rel = "stylesheet";
      l.href = "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@200;300;400;500;600;800&display=swap";
      document.head.appendChild(l);
    }
    this._fit = () => {
      if (!this._r) return;
      const top = Math.max(0, this.getBoundingClientRect().top);
      this._r.style.setProperty("--vv-h", `${Math.max(320, window.innerHeight - top)}px`);
      this._r.classList.toggle("narrow", this._r.clientWidth < 820);
    };
    window.addEventListener("resize", this._fit);
    requestAnimationFrame(this._fit); setTimeout(this._fit, 400);
    clearInterval(this._iv); this._iv = setInterval(() => this._slide(), (this._c.interval || 9) * 1000);
    clearInterval(this._iv2); this._iv2 = setInterval(() => this._live(), 1000);
    this._touch();
  }
  disconnectedCallback() { clearInterval(this._iv); clearInterval(this._iv2); clearTimeout(this._homeT); window.removeEventListener("resize", this._fit); }

  _build() {
    const sr = this.attachShadow({ mode: "open" });
    sr.innerHTML = `<style>${VV_CSS}</style><div class="root"><div class="sls"></div><div class="sh"></div><div class="track"></div><div class="top"></div><div class="ov"></div></div>`;
    this._r = sr.querySelector(".root");
    this._tr = sr.querySelector(".track");
    this._r.addEventListener("pointerdown", (e) => this._down(e));
    this._r.addEventListener("click", (e) => this._click(e));
  }
  _url(id) { return `${this._c.image_base || "/local/voice-casa/fundos/r06/"}${id}.jpg?v=3`; }
  _rooms() { return this._c.rooms_tour || []; }
  _watch() {
    if (this._ents) return this._ents;
    const o = ["input_text.vitrine_demo_ativa"];
    this._rooms().forEach((r) => (r.lights || []).forEach((l) => l.entity && o.push(l.entity)));
    Object.keys((this._h && this._h.states) || {}).forEach((e) => { if (e.startsWith("climate.") || /^media_player\.soundsmart_[0-9a-f]+_2$/.test(e)) o.push(e); });
    return (this._ents = o);
  }
  _st(e) { return this._h && this._h.states[e]; }
  _on(e) { const s = this._st(e); return !!(s && s.state === "on"); }
  _pages() { return ["VOICE", "Experimente", "Ambientes", "Arquitetos", "Contato"]; }
  _touch() {
    clearTimeout(this._homeT);
    const t = this._c.home_timeout != null ? +this._c.home_timeout : 90;
    if (t > 0) this._homeT = setTimeout(() => { this._room = null; this._ov(); if (this._p) { this._p = 0; this._go(); } }, t * 1000);
  }
  _go() {
    this._tr.style.transform = `translateX(${-this._p * 100}%)`;
    this.shadowRoot.querySelectorAll(".menu a").forEach((a, k) => a.classList.toggle("act", k === this._p));
    this._r.classList.toggle("deep", this._p > 0);
  }
  _slide() {
    const s = this.shadowRoot.querySelectorAll(".sl"); if (s.length < 2) return;
    s[this._k].classList.remove("on"); this._k = (this._k + 1) % s.length; s[this._k].classList.add("on");
  }

  _draw() {
    const c = this._c;
    this.shadowRoot.querySelector(".sls").innerHTML = (c.images || []).map((u, i) => `<div class="sl ${i === 0 ? "on" : ""}" style="background-image:url('${u}')"></div>`).join("");
    this.shadowRoot.querySelector(".top").innerHTML = `<div class="brand"><b>VOICE</b><span>Ambientes<br>Inteligentes</span></div>
      <div class="menu">${this._pages().map((p, i) => `<a data-act="page" data-v="${i}" class="${i === this._p ? "act" : ""}">${p}</a>`).join("")}</div>`;
    const feats = (c.features || []).map((f) => `<i><ha-icon icon="${f.icon || "mdi:check"}"></ha-icon>${f.name}</i>`).join("");
    const ct = c.contact || {};
    const has = ct.whatsapp || ct.instagram || ct.site;
    const sig = `<div class="sig">Projeto de automação e tecnologia<br><b>VOICE AMBIENTES INTELIGENTES</b>${c.partner ? `<br>${c.partner}` : ""}</div>`;
    const arch = c.architects || [];
    this._tr.innerHTML = `
      <div class="pg"><div class="col">
        <div class="kick">${c.kicker || "Automação residencial"}</div>
        <h1>${c.headline || "Este apartamento<br><em>responde a você.</em>"}</h1>
        <div class="lead">${c.lead || ""}</div>
        <div class="nums"></div>
        <div class="live"></div>
        ${feats ? `<div class="feat">${feats}</div>` : ""}
        <div class="btns"><a class="cta" data-act="page" data-v="1"><ha-icon icon="mdi:gesture-tap"></ha-icon>Experimente agora</a>
          <a class="cta ghost" data-act="page" data-v="2"><ha-icon icon="mdi:floor-plan"></ha-icon>Ver os ambientes</a></div>
      </div>${sig}</div>

      <div class="pg"><div class="kick">Experimente agora</div><h2>Toque e veja o apartamento <em>reagir.</em></h2>
        <div class="lead">Cada demonstração volta sozinha ao normal em poucos minutos.</div>
        <div class="demos">${VV_DEMOS.map((d) => `<div class="dm" data-act="demo" data-v="${d.id}"><div class="im" style="background-image:url('${this._url(d.img)}')"></div>
          <ha-icon icon="${d.icon}"></ha-icon><b>${d.name}</b><span>${d.sub}</span></div>`).join("")}</div>
        <div class="dstat"></div></div>

      <div class="pg"><div class="kick">Os ambientes</div><h2>Toque em um ambiente para ver <em>o que ele faz.</em></h2>
        <div class="rooms">${this._rooms().map((r, i) => `<div class="rm" data-act="room" data-v="${i}"><div class="im" style="background-image:url('${this._url(r.id)}')"></div><i></i><b>${r.name}</b></div>`).join("")}</div></div>

      <div class="pg"><div class="col" style="max-width:min(1000px,100%)">
        <div class="kick">Para arquitetos e designers</div>
        <h2>A tecnologia some.<br><em>O projeto aparece.</em></h2>
        <div class="lead">${c.architects_lead || "A VOICE entra junto com o projeto de arquitetura e iluminação, para que a automação respeite o desenho de cada ambiente."}</div>
        <div class="cards3">${arch.map((a) => `<div class="c3"><ha-icon icon="${a.icon}"></ha-icon><b>${a.name}</b><p>${a.text}</p></div>`).join("")}</div>
        <div class="btns"><a class="cta" data-act="page" data-v="4"><ha-icon icon="mdi:message-text-outline"></ha-icon>Fale com a VOICE</a></div>
      </div></div>

      <div class="pg"><div class="col" style="max-width:min(1000px,100%)">
        <div class="kick">Quero isso na minha casa</div>
        <h2>Leve esta experiência<br><em>para o seu projeto.</em></h2>
        <div class="ctc">
          ${c.qr ? `<div class="qr"><img src="${c.qr}" alt=""></div>` : `<div class="qr na">QR code<br>a configurar</div>`}
          <div class="cl">${has ? [ct.whatsapp ? `<div><ha-icon icon="mdi:whatsapp"></ha-icon>${ct.whatsapp}</div>` : "", ct.instagram ? `<div><ha-icon icon="mdi:instagram"></ha-icon>${ct.instagram}</div>` : "", ct.site ? `<div><ha-icon icon="mdi:web"></ha-icon>${ct.site}</div>` : ""].join("") : `<div style="opacity:.6">Contatos da VOICE a configurar</div>`}
            <div style="font-size:13px;color:rgba(255,255,255,.6);max-width:360px">${c.qr_hint || "Aponte a câmera do celular para o código e fale com a VOICE pelo WhatsApp."}</div></div>
        </div></div>${sig}</div>`;
    this._go();
    this._live();
  }

  /* numeros, "a casa agora", estado das demos e dos comodos */
  _live() {
    const sr = this.shadowRoot; if (!sr || !this._h) return;
    const st = Object.values(this._h.states);
    const nums = sr.querySelector(".nums");
    if (nums && !this._numsDone) {
      const rx = new RegExp(this._c.lights_match || "^switch\\.int_.*_l\\d+$|^switch\\.int_\\d+_");
      const luz = st.filter((s) => rx.test(s.entity_id) && !/(^|\s)V\./.test(s.attributes.friendly_name || "")).length;
      const ar = st.filter((s) => s.entity_id.startsWith("climate.")).length;
      const som = st.filter((s) => /^media_player\.soundsmart_[0-9a-f]+$/.test(s.entity_id)).length;
      nums.innerHTML = [[luz, "circuitos de luz"], [ar, "ares no painel"], [som, "zonas de som"], [this._c.rooms, "ambientes"]].filter(([n]) => n).map(([n, t]) => `<div><b>${n}</b><span>${t}</span></div>`).join("");
      this._numsDone = true;
    }
    const lv = sr.querySelector(".live");
    if (lv) {
      const lights = []; this._rooms().forEach((r) => (r.lights || []).forEach((l) => lights.push(l.entity)));
      const on = [...new Set(lights)].filter((e) => this._on(e)).length;
      const acs = st.filter((s) => s.entity_id.startsWith("climate.") && !["off", "unavailable", "unknown"].includes(s.state));
      const play = st.filter((s) => /^media_player\.soundsmart_[0-9a-f]+_2$/.test(s.entity_id) && s.state === "playing").length;
      const fl = (this._flash || []).length ? " flash" : "";
      lv.innerHTML = `<span class="dot"></span><span class="lb">A casa agora</span>
        <i class="${fl}"><ha-icon icon="mdi:lightbulb-on-outline"></ha-icon>${on} ${on === 1 ? "luz acesa" : "luzes acesas"}</i>
        <i><ha-icon icon="mdi:snowflake"></ha-icon>${acs.length ? acs.length + (acs.length === 1 ? " ar ligado" : " ares ligados") : "ares desligados"}</i>
        <i><ha-icon icon="mdi:speaker-wireless"></ha-icon>${play ? play + (play === 1 ? " som tocando" : " sons tocando") : "som em pausa"}</i>`;
      if (fl) { clearTimeout(this._flT); this._flT = setTimeout(() => { this._flash = []; }, 1200); }
    }
    const act = (this._st("input_text.vitrine_demo_ativa") || {}).state || "";
    sr.querySelectorAll(".dm").forEach((d) => d.classList.toggle("on", d.dataset.v === act));
    const ds = sr.querySelector(".dstat");
    if (ds) {
      const s = this._st("input_text.vitrine_demo_ativa");
      if (act && act !== "unknown" && s) {
        const dur = parseFloat((this._st("input_number.vitrine_minutos") || {}).state || 4) * 60;
        const left = Math.max(0, Math.round(dur - (Date.now() - new Date(s.last_changed).getTime()) / 1000));
        const d = VV_DEMOS.find((x) => x.id === act);
        ds.innerHTML = `<span class="live"><span class="dot"></span></span>Demonstração <b>&nbsp;${d ? d.name : act}&nbsp;</b> ativa · volta ao normal em ${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}
          <a class="cta ghost" data-act="stop" style="margin-left:auto"><ha-icon icon="mdi:restore"></ha-icon>Encerrar</a>`;
      } else ds.innerHTML = "";
    }
    sr.querySelectorAll(".rm").forEach((el) => {
      const r = this._rooms()[+el.dataset.v]; const lit = (r.lights || []).some((l) => this._on(l.entity));
      el.querySelector("i").classList.toggle("on", lit);
      el.querySelector(".im").style.filter = lit ? "none" : "brightness(.55) saturate(.8)";
    });
    if (this._room != null) this._ov(true);
  }
  _ov(refresh) {
    const ov = this.shadowRoot.querySelector(".ov");
    if (this._room == null) { ov.classList.remove("show"); ov.innerHTML = ""; return; }
    const r = this._rooms()[this._room];
    const ls = (r.lights || []).filter((l) => l.entity);
    const lit = ls.some((l) => this._on(l.entity));
    const html = `<div class="im" style="background-image:url('${this._url(r.id)}');filter:${lit ? "none" : "brightness(.5) saturate(.8)"}"></div><div class="sh2"></div>
      <div class="x" data-act="close"><ha-icon icon="mdi:close"></ha-icon></div>
      <div class="bx"><div class="kick">Ambiente</div><h2>${r.name}</h2>
        <div class="lead">${r.text || `${ls.length} ${ls.length === 1 ? "ponto de luz automatizado" : "pontos de luz automatizados"}${r.climate ? ", ar-condicionado no painel" : ""}${r.extra ? ", " + r.extra : ""}.`}</div>
        <div class="pts">${ls.map((l) => `<div class="${this._on(l.entity) ? "on" : ""}"><ha-icon icon="${l.icon || "mdi:lightbulb-outline"}"></ha-icon>${l.group && l.group !== r.name ? l.group + " · " : ""}${l.name}<span>${this._on(l.entity) ? "acesa" : "apagada"}</span></div>`).join("")}</div>
        ${ls.length ? `<div class="btns"><a class="cta" data-act="roomtog"><ha-icon icon="mdi:lightbulb-${lit ? "off-outline" : "on-outline"}"></ha-icon>${lit ? "Apagar este ambiente" : "Acender este ambiente"}</a></div>` : ""}
      </div>`;
    if (refresh && ov.dataset.h === html) return;
    ov.dataset.h = html; ov.innerHTML = html; ov.classList.add("show");
  }

  /* deslizar troca a pagina */
  _down(e) {
    this._touch();
    if (this._room != null) return;
    const sx = e.clientX, sy = e.clientY, w = this._r.clientWidth, n = this._pages().length;
    let dx = 0, horiz = null;
    const move = (ev) => {
      dx = ev.clientX - sx;
      if (horiz === null && Math.hypot(dx, ev.clientY - sy) > 8) horiz = Math.abs(dx) > Math.abs(ev.clientY - sy);
      if (!horiz) return;
      this._tr.classList.add("drag");
      let off = dx; if ((this._p === 0 && dx > 0) || (this._p === n - 1 && dx < 0)) off = dx / 3;
      this._tr.style.transform = `translateX(calc(${-this._p * 100}% + ${off}px))`;
    };
    const up = () => {
      window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up);
      this._tr.classList.remove("drag");
      if (horiz) {
        if (dx < -w * 0.15 && this._p < n - 1) this._p++; else if (dx > w * 0.15 && this._p > 0) this._p--;
        this._swiped = true; setTimeout(() => (this._swiped = false), 80);
        this._go();
      }
    };
    window.addEventListener("pointermove", move); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up);
  }
  _click(e) {
    if (this._swiped) return;
    const el = e.composedPath().find((n) => n.dataset && n.dataset.act);
    if (!el) return;
    this._touch();
    const v = el.dataset.v, call = (d, s, x) => this._h && this._h.callService(d, s, x);
    switch (el.dataset.act) {
      case "page": this._p = +v; this._go(); return;
      case "demo": call("script", "turn_on", { entity_id: "script.vitrine_demo", variables: { cena: v } }); return;
      case "stop": call("script", "turn_on", { entity_id: "script.vitrine_encerrar" }); return;
      case "room": this._room = +v; this._ov(); return;
      case "close": this._room = null; this._ov(); return;
      case "roomtog": {
        const r = this._rooms()[this._room]; const ents = (r.lights || []).map((l) => l.entity).filter(Boolean);
        const lit = ents.some((x) => this._on(x));
        const by = {}; ents.forEach((x) => { const d = x.split(".")[0]; (by[d] = by[d] || []).push(x); });
        Object.entries(by).forEach(([d, l]) => call(["light", "switch"].includes(d) ? d : "homeassistant", lit ? "turn_off" : "turn_on", { entity_id: l }));
        return;
      }
    }
  }
}
if (!customElements.get("voice-vitrine-card")) {
  customElements.define("voice-vitrine-card", VoiceVitrineCard);
  window.customCards = window.customCards || [];
  window.customCards.push({ type: "voice-vitrine-card", name: "VOICE Vitrine", description: "Apresentacao interativa da VOICE para decorados" });
}
