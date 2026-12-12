/*
 * VOICE · PAINEL — v1.0 (tela touch de parede, 4")
 * Mesmo visual da VOICE Casa (render do comodo que escurece com a luz, giratorio do ar com a escala
 * de cor 18 azul > 30 vermelho, botoes ambar quando acesos). Paginas lado a lado: desliza o dedo
 * para trocar. A primeira pagina e sempre o ar e a tela volta sozinha para ela apos "home_timeout" s.
 * VOICE Ambientes Inteligentes
 *   type: custom:voice-painel-card
 *   title: Suíte Master
 *   image: /local/voice-casa/fundos/r06/suite_master.jpg
 *   home_timeout: 60
 *   climate: climate.ar_suite_master
 *   pages:
 *     - name: Suíte
 *       items: [{ name: Luz, icon: mdi:ceiling-light-outline, entity: switch.x }, ...]
 */

const VP_TS = [[0, [40, 120, 255]], [0.25, [80, 210, 255]], [0.5, [255, 205, 110]], [0.75, [255, 130, 50]], [1, [255, 45, 45]]];
const VP_MODES = { off: "Desligado", cool: "Frio", heat: "Quente", dry: "Seco", fan_only: "Ventilar", auto: "Auto", heat_cool: "Auto" };
const VP_MICON = { cool: "mdi:snowflake", heat: "mdi:fire", dry: "mdi:water-percent", fan_only: "mdi:fan", auto: "mdi:autorenew", heat_cool: "mdi:autorenew" };

const VP_CSS = `
:host { display:block; --warm:255,196,128; --ink:#0f0f10; }
* { box-sizing:border-box; }
.root { position:relative; width:100%; height:var(--vp-h,100vh); overflow:hidden; background:var(--ink); color:#f3efe8; touch-action:none;
  font-family:'Plus Jakarta Sans',system-ui,-apple-system,'Segoe UI',Roboto,sans-serif; -webkit-font-smoothing:antialiased; user-select:none; -webkit-tap-highlight-color:transparent; }
ha-icon { display:inline-flex; }
.bg { position:absolute; inset:0; background-size:cover; background-position:center; transition:filter 1.6s cubic-bezier(.45,0,.25,1); }
.nt { position:absolute; inset:0; background:linear-gradient(180deg, rgba(8,14,30,.55), rgba(5,8,18,.8)); transition:opacity 1.6s; }
.sh { position:absolute; inset:0; background:radial-gradient(120% 90% at 50% 50%, rgba(0,0,0,.15), rgba(0,0,0,.72)); }
.track { position:absolute; inset:0; display:flex; transition:transform .38s cubic-bezier(.2,.7,.2,1); will-change:transform; }
.track.drag { transition:none; }
.pg { flex:0 0 100%; height:100%; position:relative; display:flex; flex-direction:column; align-items:center; padding:5.5vmin 6vmin 11vmin; text-shadow:0 1px 10px rgba(0,0,0,.6); }
.hd { width:100%; display:flex; justify-content:space-between; align-items:baseline; }
.hd .t { font-size:3vmin; letter-spacing:.6vmin; text-transform:uppercase; color:rgba(255,255,255,.72); }
.hd .h { font-size:3.4vmin; color:rgba(255,255,255,.8); }
h1 { margin:1.2vmin 0 0; width:100%; font-size:9vmin; font-weight:200; letter-spacing:-.3vmin; line-height:1; }
.sub { width:100%; font-size:3.4vmin; color:rgba(255,255,255,.75); margin-top:1vmin; }

/* ar */
.dialw { flex:1; min-height:0; width:100%; display:flex; align-items:center; justify-content:center; gap:3vmin; }
.kw { position:relative; height:min(100%, 56vmin); aspect-ratio:1; touch-action:none; }
.kw svg { width:100%; height:100%; display:block; overflow:visible; }
.core { position:absolute; inset:14%; border-radius:50%; display:flex; flex-direction:column; align-items:center; justify-content:center; cursor:pointer;
  border:1px solid rgba(255,255,255,.4); transition:background .3s, box-shadow .3s; }
.core b { font-size:15vmin; font-weight:200; line-height:1; letter-spacing:-.5vmin; }
.core b small { font-size:5vmin; }
.core span { font-size:2.8vmin; letter-spacing:.5vmin; text-transform:uppercase; color:rgba(255,255,255,.8); margin-top:1.2vmin; }
.kw.off .core b { opacity:.45; }
.pm { width:12vmin; height:12vmin; border-radius:50%; display:grid; place-items:center; border:1px solid rgba(255,255,255,.55); cursor:pointer; flex:none; --mdc-icon-size:6vmin; }
.pm:active { background:rgba(255,255,255,.18); }
.pm.dis { opacity:.25; pointer-events:none; }
.modes { width:100%; display:flex; gap:1.6vmin; }
.modes a { flex:1; display:flex; flex-direction:column; align-items:center; gap:.6vmin; padding:1.8vmin 0; border-radius:2.6vmin; font-size:2.8vmin; cursor:pointer;
  border:1px solid rgba(255,255,255,.45); color:#fff; --mdc-icon-size:4.6vmin; }
.modes a.act { background:#9fd3ff; border-color:#9fd3ff; color:#0b1b29; text-shadow:none; font-weight:600; }

/* luzes */
.grid { flex:1; min-height:0; width:100%; display:grid; gap:3vmin; margin-top:4vmin; grid-template-columns:1fr 1fr; grid-auto-rows:1fr; }
.grid.n1 { grid-template-columns:1fr; }
.grid.n3 > :first-child { grid-column:span 2; }
.bt { border-radius:4vmin; border:1px solid rgba(255,255,255,.5); display:flex; flex-direction:column; justify-content:space-between; padding:3.4vmin; cursor:pointer;
  background:rgba(0,0,0,.18); transition:background .25s, box-shadow .25s, color .25s; min-height:0; }
.bt .ic { --mdc-icon-size:8vmin; }
.bt b { font-size:4.4vmin; font-weight:600; display:block; line-height:1.1; }
.bt span { font-size:3vmin; color:rgba(255,255,255,.75); }
.bt.on { background:rgb(var(--warm)); border-color:transparent; color:#2a1a08; text-shadow:none; box-shadow:0 0 5vmin rgba(var(--warm),.45); }
.bt.on span { color:rgba(42,26,8,.75); }
.bt.ex.on { background:#9fd3ff; color:#0b1b29; box-shadow:0 0 5vmin rgba(159,211,255,.4); }
.bt.ex.on span { color:rgba(11,27,41,.75); }
.bt.na { opacity:.4; border-style:dashed; pointer-events:none; }
.bt.un { opacity:.55; }
.all { margin-top:3vmin; width:100%; display:flex; justify-content:center; }
.all a { display:flex; align-items:center; gap:1.6vmin; padding:2vmin 5vmin; border-radius:999px; border:1px solid rgba(255,255,255,.5); font-size:3.2vmin; cursor:pointer; --mdc-icon-size:4.4vmin; }
.all a:active { background:rgba(255,255,255,.18); }

/* paginador */
.dots { position:absolute; left:0; right:0; bottom:3.6vmin; display:flex; justify-content:center; gap:2.2vmin; z-index:3; }
.dots a { display:flex; align-items:center; gap:1vmin; padding:1.2vmin 2.4vmin; border-radius:999px; font-size:2.7vmin; color:rgba(255,255,255,.6); cursor:pointer; --mdc-icon-size:3.6vmin; }
.dots a.act { background:rgba(255,255,255,.92); color:#111; font-weight:600; }
`;

class VoicePainelCard extends HTMLElement {
  setConfig(config) {
    if (!config || !config.climate && !(config.pages || []).length) throw new Error("voice-painel-card: informe climate e/ou pages");
    this._config = config;
    this._p = this._p || 0;
    this._ents = null;
    if (!this.shadowRoot) this._build();
    this._render(true);
  }
  set hass(h) {
    const old = this._hass;
    this._hass = h;
    if (!this._config) return;
    if (!old || this._list().some((e) => old.states[e] !== h.states[e])) this._queue();
  }
  getCardSize() { return 8; }
  getGridOptions() { return { columns: "full", rows: "auto" }; }

  connectedCallback() {
    if (!document.getElementById("vk-font")) {
      const l = document.createElement("link");
      l.id = "vk-font"; l.rel = "stylesheet";
      l.href = "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@200;300;400;500;600;800&display=swap";
      document.head.appendChild(l);
    }
    this._onResize = () => this._fit();
    window.addEventListener("resize", this._onResize);
    if (!this._ro && window.ResizeObserver) { this._ro = new ResizeObserver(() => this._fit()); this._ro.observe(this); }
    requestAnimationFrame(() => this._fit());
    setTimeout(() => this._fit(), 400);
    this._clock = setInterval(() => { this.shadowRoot.querySelectorAll(".hd .h").forEach((n) => (n.textContent = this._time())); }, 20000);
    this._touch();
  }
  disconnectedCallback() { window.removeEventListener("resize", this._onResize); clearInterval(this._clock); clearTimeout(this._homeT); }

  _build() {
    const sr = this.attachShadow({ mode: "open" });
    sr.innerHTML = `<style>${VP_CSS}</style><div class="root"><div class="bg"></div><div class="nt"></div><div class="sh"></div><div class="track"></div><div class="dots"></div></div>`;
    this._root = sr.querySelector(".root");
    this._track = sr.querySelector(".track");
    this._root.addEventListener("pointerdown", (e) => this._down(e));
    this._root.addEventListener("click", (e) => this._click(e));
  }
  _fit() {
    if (!this._root) return;
    const top = Math.max(0, this.getBoundingClientRect().top);
    this._root.style.setProperty("--vp-h", `${Math.max(240, window.innerHeight - top)}px`);
  }
  _time() { const d = new Date(); return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`; }
  _list() {
    if (this._ents) return this._ents;
    const c = this._config, o = [];
    if (c.climate) o.push(c.climate);
    if (c.temperature_sensor) o.push(c.temperature_sensor);
    (c.pages || []).forEach((p) => (p.items || []).forEach((x) => x.entity && o.push(x.entity)));
    return (this._ents = o);
  }
  _st(e) { return e && this._hass ? this._hass.states[e] : undefined; }
  _call(d, s, data) { if (this._hass) this._hass.callService(d, s, data); }
  _f(n) { return String(n).replace(".", ","); }
  _pages() { return (this._config.climate ? [{ ar: true, name: "Ar", icon: "mdi:snowflake" }] : []).concat(this._config.pages || []); }
  _queue() { if (this._qt || this._drag) return; this._qt = requestAnimationFrame(() => { this._qt = null; this._render(); }); }
  _touch() {
    clearTimeout(this._homeT);
    const t = this._config && this._config.home_timeout != null ? +this._config.home_timeout : 60;
    if (t > 0) this._homeT = setTimeout(() => { if (this._p !== 0) { this._p = 0; this._go(); } }, t * 1000);
  }
  _go() {
    this._track.style.transform = `translateX(${-this._p * 100}%)`;
    this.shadowRoot.querySelectorAll(".dots a").forEach((a, k) => a.classList.toggle("act", k === this._p));
  }

  /* ---------- estado ---------- */
  _clima() {
    const c = this._config, cl = this._st(c.climate);
    if (!cl) return null;
    const a = cl.attributes;
    const ts = this._st(c.temperature_sensor);
    const cur = ts && !isNaN(parseFloat(ts.state)) ? parseFloat(ts.state) : a.current_temperature;
    let target = a.temperature != null ? a.temperature : 22;
    if (this._ovr != null) target = this._ovr;
    return { on: cl.state !== "off" && cl.state !== "unavailable", unav: cl.state === "unavailable", hvac: cl.state, target, cur,
      min: a.min_temp != null ? a.min_temp : 16, max: a.max_temp != null ? a.max_temp : 30, step: a.target_temp_step || 1,
      modes: (a.hvac_modes || []).filter((m) => m !== "off") };
  }
  _item(x) {
    const st = this._st(x.entity);
    return { ...x, linked: !!st, on: !!(st && ["on", "open", "playing"].includes(st.state)), unav: !!(st && st.state === "unavailable") };
  }
  _lit() { const p = (this._config.pages || [])[this._config.image_page || 0]; return !!p && (p.items || []).some((x) => !x.extra && this._item(x).on); }

  _tc(v) { v = Math.max(0, Math.min(1, v)); for (let i = 1; i < VP_TS.length; i++) { const [p0, c0] = VP_TS[i - 1], [p1, c1] = VP_TS[i]; if (v <= p1) { const f = (v - p0) / (p1 - p0); return c0.map((x, k) => Math.round(x + (c1[k] - x) * f)); } } return VP_TS[VP_TS.length - 1][1]; }
  _arc(val) {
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
    const glow = `rgb(${this._tc(val).join(",")})`;
    return `<svg viewBox="0 0 150 150"><defs><linearGradient id="vpTemp" gradientUnits="userSpaceOnUse" x1="7" y1="0" x2="143" y2="0">${VP_TS.map(([o, c]) => `<stop offset="${o}" stop-color="rgb(${c.join(",")})"/>`).join("")}</linearGradient></defs>
      <path d="${path(135, 405)}" fill="none" stroke="url(#vpTemp)" stroke-opacity=".28" stroke-width="4" stroke-linecap="round"/>${ticks}
      ${val > 0 ? `<path d="${path(135, end)}" fill="none" stroke="url(#vpTemp)" stroke-width="6" stroke-linecap="round" style="filter:drop-shadow(0 0 6px ${glow})"/>` : ""}
      <circle cx="${dx.toFixed(1)}" cy="${dy.toFixed(1)}" r="${val > 0 ? 7 : 5}" fill="${val > 0 ? "#fff" : "rgba(255,255,255,.45)"}"/></svg>`;
  }

  /* ---------- desenho ---------- */
  _pgAr() {
    const c = this._clima(), cfg = this._config;
    const hd = `<div class="hd"><div class="t">${cfg.title || ""}</div><div class="h">${this._time()}</div></div>`;
    if (!c) return `<div class="pg" data-pg="ar">${hd}<h1>Ar-condicionado</h1><div class="sub">não vinculado</div></div>`;
    const v = (c.target - c.min) / (c.max - c.min), cc = this._tc(v).join(",");
    const core = c.on ? ` style="color:#fff;text-shadow:0 0 8px rgb(${cc});background:radial-gradient(circle at 50% 35%, rgba(${cc},.55), rgba(${cc},.18) 72%);box-shadow:inset 0 0 0 2px rgb(${cc}), 0 0 6vmin rgba(${cc},.55)"` : "";
    const sub = c.unav ? "sem sinal" : c.on ? `${VP_MODES[c.hvac] || c.hvac} · ${c.cur != null ? this._f(c.cur) + "° no ambiente" : "ligado"}` : `desligado${c.cur != null ? " · " + this._f(c.cur) + "° no ambiente" : ""}`;
    const modes = c.modes.map((m) => `<a data-act="mode" data-v="${m}" class="${c.on && c.hvac === m ? "act" : ""}"><ha-icon icon="${VP_MICON[m] || "mdi:tune"}"></ha-icon>${VP_MODES[m] || m}</a>`).join("");
    return `<div class="pg" data-pg="ar">${hd}<h1>Ar-condicionado</h1><div class="sub">${sub}</div>
      <div class="dialw"><div class="pm ${c.on ? "" : "dis"}" data-act="step" data-v="-1"><ha-icon icon="mdi:minus"></ha-icon></div>
        <div class="kw ${c.on ? "" : "off"}" data-knob="1">${this._arc(c.on ? Math.max(0.02, v) : 0)}
          <div class="core" data-act="power"${core}><b>${c.on ? c.target : "Off"}${c.on ? "<small>°</small>" : ""}</b><span>${c.on ? "toque p/ desligar" : "toque p/ ligar"}</span></div></div>
        <div class="pm ${c.on ? "" : "dis"}" data-act="step" data-v="1"><ha-icon icon="mdi:plus"></ha-icon></div></div>
      ${modes ? `<div class="modes">${modes}</div>` : ""}</div>`;
  }
  _pgLuz(p, k) {
    const items = (p.items || []).map((x) => this._item(x));
    const lit = items.filter((x) => !x.extra && x.linked);
    const on = lit.filter((x) => x.on).length;
    const n = items.length;
    const bt = (x, j) => {
      const cls = ["bt", x.extra ? "ex" : "", x.on ? "on" : "", x.linked ? "" : "na", x.unav ? "un" : ""].join(" ");
      const st = !x.linked ? "a vincular" : x.unav ? "sem sinal" : x.on ? (x.on_label || "ligado") : (x.off_label || "desligado");
      return `<div class="${cls}" data-act="tog" data-v="${k}:${j}"><ha-icon class="ic" icon="${x.icon || (x.on ? "mdi:lightbulb" : "mdi:lightbulb-outline")}"></ha-icon><div><b>${x.name}</b><span>${st}</span></div></div>`;
    };
    return `<div class="pg" data-pg="${k}"><div class="hd"><div class="t">${this._config.title || ""}</div><div class="h">${this._time()}</div></div>
      <h1>${p.name}</h1><div class="sub">${lit.length ? (on ? `${on} de ${lit.length} acesas` : "tudo apagado") : ""}</div>
      <div class="grid n${n}">${items.map(bt).join("")}</div>
      ${lit.length > 1 ? `<div class="all"><a data-act="all" data-v="${k}"><ha-icon icon="mdi:power"></ha-icon>${on ? "Apagar tudo" : "Acender tudo"}</a></div>` : ""}</div>`;
  }
  _render(full) {
    if (!this._root || !this._config) return;
    const pages = this._pages();
    const html = pages.map((p, i) => (p.ar ? this._pgAr() : this._pgLuz(p, i - (this._config.climate ? 1 : 0)))).join("");
    if (this._p >= pages.length) this._p = 0;
    this._track.innerHTML = html;
    this.shadowRoot.querySelector(".dots").innerHTML = pages.map((p, i) => `<a data-act="page" data-v="${i}" class="${i === this._p ? "act" : ""}"><ha-icon icon="${p.icon || "mdi:lightbulb-group-outline"}"></ha-icon>${p.name}</a>`).join("");
    const bg = this.shadowRoot.querySelector(".bg");
    if (this._config.image && bg.dataset.im !== this._config.image) { bg.style.backgroundImage = `url('${this._config.image}')`; bg.dataset.im = this._config.image; }
    const lit = this._lit();
    bg.style.filter = lit ? "brightness(.95) saturate(1)" : "brightness(.45) saturate(.75)";
    this.shadowRoot.querySelector(".nt").style.opacity = lit ? 0 : 1;
    if (full) this._track.style.transform = `translateX(${-this._p * 100}%)`;
  }

  /* ---------- toque: deslizar troca a pagina; arrastar o anel muda a temperatura ---------- */
  _down(e) {
    this._touch();
    const knob = e.composedPath().find((n) => n.dataset && n.dataset.knob);
    if (knob) return this._knob(e, knob);
    const sx = e.clientX, sy = e.clientY, w = this._root.clientWidth, n = this._pages().length;
    let dx = 0, horiz = null;
    const move = (ev) => {
      dx = ev.clientX - sx;
      if (horiz === null && Math.hypot(dx, ev.clientY - sy) > 8) horiz = Math.abs(dx) > Math.abs(ev.clientY - sy);
      if (!horiz) return;
      this._drag = true;
      this._track.classList.add("drag");
      let off = dx;
      if ((this._p === 0 && dx > 0) || (this._p === n - 1 && dx < 0)) off = dx / 3;
      this._track.style.transform = `translateX(calc(${-this._p * 100}% + ${off}px))`;
    };
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      this._track.classList.remove("drag");
      if (horiz) {
        if (dx < -w * 0.18 && this._p < n - 1) this._p++;
        else if (dx > w * 0.18 && this._p > 0) this._p--;
        this._swiped = true; setTimeout(() => (this._swiped = false), 80);
      }
      this._drag = false;
      if (horiz) { this._go(); this._render(); }
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  }
  _knob(e, kw) {
    const c = this._clima();
    if (!c || !c.on) return;
    const b = kw.getBoundingClientRect(), sx = e.clientX, sy = e.clientY;
    const r0 = Math.hypot(sx - (b.left + b.width / 2), sy - (b.top + b.height / 2));
    if (r0 < b.width * 0.36) return; /* centro = toque liga/desliga */
    let moved = false;
    const val = (ev) => {
      let a = (Math.atan2(ev.clientY - (b.top + b.height / 2), ev.clientX - (b.left + b.width / 2)) * 180) / Math.PI;
      if (a < 0) a += 360;
      let t = a - 135; if (t < 0) t += 360;
      if (t > 270) t = t > 315 ? 0 : 270;
      return Math.round((c.min + (t / 270) * (c.max - c.min)) / c.step) * c.step;
    };
    const move = (ev) => {
      if (!moved && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 5) return;
      moved = true; this._ovr = val(ev); this._drag = false; this._render(); this._drag = true;
    };
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      this._drag = false;
      if (moved && this._ovr != null) {
        this._call("climate", "set_temperature", { entity_id: this._config.climate, temperature: this._ovr });
        this._swiped = true; setTimeout(() => (this._swiped = false), 80);
        setTimeout(() => { this._ovr = null; this._render(); }, 1500);
      }
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  }
  _click(e) {
    if (this._swiped) return;
    const el = e.composedPath().find((n) => n.dataset && n.dataset.act);
    if (!el) return;
    this._touch();
    const v = el.dataset.v, cfg = this._config;
    switch (el.dataset.act) {
      case "page": this._p = +v; this._go(); return;
      case "power": {
        const c = this._clima(); if (!c || c.unav) return;
        if (c.on) this._call("climate", "turn_off", { entity_id: cfg.climate });
        else if (c.modes.includes("heat_cool") || c.modes.includes("auto")) this._call("climate", "set_hvac_mode", { entity_id: cfg.climate, hvac_mode: c.modes.includes("heat_cool") ? "heat_cool" : "auto" });
        else this._call("climate", "turn_on", { entity_id: cfg.climate });
        return;
      }
      case "step": {
        const c = this._clima(); if (!c || !c.on) return;
        const t = Math.max(c.min, Math.min(c.max, (this._ovr != null ? this._ovr : c.target) + (+v) * c.step));
        this._ovr = t; this._render();
        clearTimeout(this._stepT);
        this._stepT = setTimeout(() => { this._call("climate", "set_temperature", { entity_id: cfg.climate, temperature: t }); setTimeout(() => { this._ovr = null; this._render(); }, 1500); }, 700);
        return;
      }
      case "mode": this._call("climate", "set_hvac_mode", { entity_id: cfg.climate, hvac_mode: v }); return;
      case "tog": {
        const [k, j] = v.split(":").map(Number);
        const x = this._item(cfg.pages[k].items[j]);
        if (!x.linked) return;
        this._onoff([x.entity], !x.on);
        return;
      }
      case "all": {
        const its = (cfg.pages[+v].items || []).filter((x) => !x.extra).map((x) => this._item(x)).filter((x) => x.linked);
        const any = its.some((x) => x.on);
        this._onoff(its.filter((x) => x.on === any).map((x) => x.entity), !any);
        return;
      }
    }
  }
  _onoff(ents, on) {
    const by = {};
    ents.filter(Boolean).forEach((e) => { const d = e.split(".")[0]; (by[d] = by[d] || []).push(e); });
    Object.entries(by).forEach(([d, list]) => this._call(["light", "switch", "fan", "input_boolean"].includes(d) ? d : "homeassistant", on ? "turn_on" : "turn_off", { entity_id: list }));
  }
}

if (!customElements.get("voice-painel-card")) {
  customElements.define("voice-painel-card", VoicePainelCard);
  window.customCards = window.customCards || [];
  window.customCards.push({ type: "voice-painel-card", name: "VOICE Painel", description: "Tela touch de parede: ar + paginas de luzes, troca deslizando o dedo" });
}
