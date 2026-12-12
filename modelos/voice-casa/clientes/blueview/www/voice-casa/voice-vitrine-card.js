/*
 * VOICE · VITRINE — v1.0
 * Tela de apresentacao da VOICE em apartamento decorado: renders do projeto em sequencia (zoom lento),
 * assinatura VOICE, numeros reais da automacao (lidos do HA na hora) e contato da VOICE.
 * Nao comanda nada: so le estados e, no botao, abre outra dashboard.
 *   type: custom:voice-vitrine-card
 *   images: [ /local/..jpg, ... ]
 *   headline: "..."
 *   partner: "Decorado Blue View · FG Empreendimentos"
 *   contact: { whatsapp: "", instagram: "", site: "" }   (vazios = nao aparecem)
 *   qr: /local/voice/qr.png                                (opcional)
 *   cta: { label: "Conheça os ambientes", path: /voice-casa/casa }
 */
const VV_CSS = `
:host { display:block; --sand:#d8c3a2; --warm:255,196,128; }
* { box-sizing:border-box; }
.root { position:relative; height:var(--vv-h,100vh); overflow:hidden; background:#0b0b0c; color:#f3efe8;
  font-family:'Plus Jakarta Sans',system-ui,-apple-system,'Segoe UI',Roboto,sans-serif; -webkit-font-smoothing:antialiased; user-select:none; }
.sl { position:absolute; inset:0; background-size:cover; background-position:center; opacity:0; transition:opacity 2.4s ease; transform:scale(1.04); }
.sl.on { opacity:1; animation:kb 16s linear forwards; }
@keyframes kb { from { transform:scale(1.04) translate(0,0); } to { transform:scale(1.14) translate(-1.5%,-1%); } }
.sh { position:absolute; inset:0; background:linear-gradient(90deg, rgba(5,5,6,.88) 0%, rgba(5,5,6,.62) 38%, rgba(5,5,6,.12) 70%, rgba(5,5,6,.35) 100%),
  linear-gradient(0deg, rgba(5,5,6,.75) 0%, transparent 35%); }
.in { position:absolute; inset:0; display:flex; flex-direction:column; padding:clamp(22px,5vmin,64px); gap:clamp(14px,2.6vmin,30px); }
.brand { display:flex; align-items:center; gap:14px; }
.brand b { font-size:clamp(22px,4.2vmin,46px); font-weight:800; letter-spacing:.5em; color:#fff; }
.brand span { font-size:clamp(9px,1.5vmin,14px); letter-spacing:.45em; text-transform:uppercase; color:var(--sand); border-left:1px solid rgba(255,255,255,.3); padding-left:14px; line-height:1.5; }
.mid { flex:1; display:flex; flex-direction:column; justify-content:center; max-width:min(720px, 62%); gap:clamp(12px,2.2vmin,26px); }
.kick { font-size:clamp(10px,1.6vmin,15px); letter-spacing:.4em; text-transform:uppercase; color:rgba(255,255,255,.7); }
h1 { margin:0; font-size:clamp(34px,8vmin,92px); font-weight:200; line-height:1.02; letter-spacing:-.03em; }
h1 em { font-style:normal; color:var(--sand); }
.lead { font-size:clamp(13px,2.1vmin,20px); color:rgba(255,255,255,.8); line-height:1.5; max-width:560px; }
.nums { display:flex; flex-wrap:wrap; gap:clamp(16px,3.4vmin,44px); margin-top:6px; }
.nums div b { display:block; font-size:clamp(28px,6vmin,64px); font-weight:200; line-height:1; color:#fff; }
.nums div span { font-size:clamp(10px,1.5vmin,13px); letter-spacing:.12em; text-transform:uppercase; color:rgba(255,255,255,.65); }
.feat { display:flex; flex-wrap:wrap; gap:8px; }
.feat i { font-style:normal; font-size:clamp(11px,1.6vmin,14px); padding:8px 14px; border-radius:999px; border:1px solid rgba(255,255,255,.35); color:rgba(255,255,255,.88); display:flex; align-items:center; gap:8px; }
.feat i ha-icon { --mdc-icon-size:16px; color:var(--sand); }
.cta { align-self:flex-start; display:flex; align-items:center; gap:10px; margin-top:4px; padding:14px 24px; border-radius:999px; background:#fff; color:#111; font-weight:600; font-size:clamp(13px,1.9vmin,16px); cursor:pointer; }
.cta ha-icon { --mdc-icon-size:18px; }
.foot { display:flex; align-items:flex-end; justify-content:space-between; gap:20px; }
.sig { font-size:clamp(10px,1.5vmin,13px); color:rgba(255,255,255,.65); line-height:1.7; }
.sig b { color:#fff; font-weight:600; letter-spacing:.06em; }
.ct { display:flex; align-items:flex-end; gap:16px; text-align:right; font-size:clamp(11px,1.6vmin,14px); color:rgba(255,255,255,.85); line-height:1.8; }
.ct ha-icon { --mdc-icon-size:15px; color:var(--sand); margin-right:6px; vertical-align:-2px; }
.ct img { width:clamp(70px,13vmin,130px); height:auto; border-radius:10px; background:#fff; padding:6px; }
.dots { display:flex; gap:6px; }
.dots i { width:22px; height:2px; background:rgba(255,255,255,.3); }
.dots i.on { background:#fff; }
.root.narrow .mid { max-width:100%; }
.root.narrow .sh { background:linear-gradient(0deg, rgba(5,5,6,.9) 0%, rgba(5,5,6,.55) 55%, rgba(5,5,6,.35) 100%); }
.root.narrow .foot { flex-direction:column; align-items:flex-start; }
.root.narrow .ct { text-align:left; }
`;

class VoiceVitrineCard extends HTMLElement {
  setConfig(c) { this._c = c || {}; this._k = 0; if (!this.shadowRoot) this._build(); this._draw(); }
  set hass(h) { const first = !this._h; this._h = h; if (first || !this._t2 ) { this._t2 = setTimeout(() => { this._t2 = null; this._nums(); }, first ? 0 : 30000); } }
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
      this._r.classList.toggle("narrow", this._r.clientWidth < 760);
    };
    window.addEventListener("resize", this._fit);
    requestAnimationFrame(this._fit); setTimeout(this._fit, 400);
    clearInterval(this._iv);
    this._iv = setInterval(() => this._next(), (this._c.interval || 9) * 1000);
  }
  disconnectedCallback() { clearInterval(this._iv); window.removeEventListener("resize", this._fit); }

  _build() {
    const sr = this.attachShadow({ mode: "open" });
    sr.innerHTML = `<style>${VV_CSS}</style><div class="root"><div class="sls"></div><div class="sh"></div><div class="in"></div></div>`;
    this._r = sr.querySelector(".root");
    sr.addEventListener("click", (e) => {
      const el = e.composedPath().find((n) => n.dataset && n.dataset.go);
      if (!el) return;
      history.pushState(null, "", el.dataset.go);
      window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } }));
    });
  }
  _next() {
    const s = this.shadowRoot.querySelectorAll(".sl");
    if (s.length < 2) return;
    s[this._k].classList.remove("on");
    this._k = (this._k + 1) % s.length;
    s[this._k].classList.add("on");
    this.shadowRoot.querySelectorAll(".dots i").forEach((d, i) => d.classList.toggle("on", i === this._k));
  }
  _draw() {
    const c = this._c, ims = c.images || [];
    this.shadowRoot.querySelector(".sls").innerHTML = ims.map((u, i) => `<div class="sl ${i === 0 ? "on" : ""}" style="background-image:url('${u}')"></div>`).join("");
    const ct = c.contact || {};
    const lines = [
      ct.whatsapp ? `<div><ha-icon icon="mdi:whatsapp"></ha-icon>${ct.whatsapp}</div>` : "",
      ct.instagram ? `<div><ha-icon icon="mdi:instagram"></ha-icon>${ct.instagram}</div>` : "",
      ct.site ? `<div><ha-icon icon="mdi:web"></ha-icon>${ct.site}</div>` : "",
    ].join("");
    const feats = (c.features || []).map((f) => `<i><ha-icon icon="${f.icon || "mdi:check"}"></ha-icon>${f.name}</i>`).join("");
    this.shadowRoot.querySelector(".in").innerHTML = `
      <div class="brand"><b>VOICE</b><span>Ambientes<br>Inteligentes</span></div>
      <div class="mid">
        <div class="kick">${c.kicker || "Automação residencial"}</div>
        <h1>${c.headline || "Este apartamento<br><em>responde a você.</em>"}</h1>
        <div class="lead">${c.lead || ""}</div>
        <div class="nums"></div>
        ${feats ? `<div class="feat">${feats}</div>` : ""}
        ${c.cta ? `<a class="cta" data-go="${c.cta.path}"><ha-icon icon="mdi:gesture-tap"></ha-icon>${c.cta.label}</a>` : ""}
      </div>
      <div class="foot">
        <div><div class="sig">Projeto de automação e tecnologia<br><b>VOICE AMBIENTES INTELIGENTES</b>${c.partner ? `<br>${c.partner}` : ""}</div>
          ${ims.length > 1 ? `<div class="dots" style="margin-top:14px">${ims.map((_, i) => `<i class="${i === 0 ? "on" : ""}"></i>`).join("")}</div>` : ""}</div>
        ${lines || c.qr ? `<div class="ct"><div>${lines}</div>${c.qr ? `<img src="${c.qr}" alt="">` : ""}</div>` : ""}
      </div>`;
    this._nums();
  }
  /* numeros reais, contados no HA */
  _nums() {
    const box = this.shadowRoot && this.shadowRoot.querySelector(".nums");
    if (!box || !this._h) return;
    const st = Object.values(this._h.states);
    const rx = new RegExp(this._c.lights_match || "^switch\\.int_.*_l\\d+$|^switch\\.int_\\d+_");
    const luz = st.filter((s) => rx.test(s.entity_id) && !/(^|\s)V\./.test(s.attributes.friendly_name || "")).length;
    const ar = st.filter((s) => s.entity_id.startsWith("climate.")).length;
    const som = st.filter((s) => /^media_player\.soundsmart_[0-9a-f]+$/.test(s.entity_id)).length;
    const amb = (this._c.rooms != null) ? this._c.rooms : null;
    const it = [[luz, "circuitos de luz"], [ar, "ares no painel"], [som, "zonas de som"], [amb, "ambientes"]].filter(([n]) => n);
    box.innerHTML = it.map(([n, t]) => `<div><b>${n}</b><span>${t}</span></div>`).join("");
  }
}
if (!customElements.get("voice-vitrine-card")) {
  customElements.define("voice-vitrine-card", VoiceVitrineCard);
  window.customCards = window.customCards || [];
  window.customCards.push({ type: "voice-vitrine-card", name: "VOICE Vitrine", description: "Tela de apresentacao da VOICE para decorados" });
}
