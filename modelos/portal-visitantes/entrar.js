/* Wi-Fi de visitantes: quando a pessoa chega pelo portal (?id=...), o toque no power também libera a internet.
   No Android a janela do Wi-Fi fecha sozinha assim que a internet é liberada; ali a página espera alguns segundos,
   com a contagem à vista, para a pessoa brincar com a casa. Tocar no aviso ou no WhatsApp libera na hora.
   Sem o id, a página segue como demonstração e este arquivo não faz nada. */
(() => {
  const LOGIN = 'https://visitantes-login.voiceambientesinteligentes.workers.dev/entrar';
  const busca = new URLSearchParams(location.search), id = busca.get('id'), c = busca.get('c') || '', power = document.getElementById('power');
  if (!id || !power) return;
  const janelaAndroid = /Android.*; wv\)/.test(navigator.userAgent), PASSEIO = 40;
  const p = document.createElement('button');
  p.type = 'button';
  p.setAttribute('role', 'status');
  p.style.cssText = 'position:fixed;z-index:50;left:50%;top:18px;transform:translate(-50%,-10px);display:flex;align-items:center;gap:10px;min-height:44px;padding:0 18px;border:1px solid #ffffff2e;border-radius:22px;background:#0b1020f2;color:#fff;font:600 15px/1.2 inherit;font-family:inherit;white-space:nowrap;opacity:0;pointer-events:none;transition:opacity .4s,transform .5s cubic-bezier(.2,.8,.2,1)';
  const luz = document.createElement('span'), txt = document.createElement('span');
  luz.style.cssText = 'width:9px;height:9px;border-radius:50%;flex:none;transition:background .4s,box-shadow .4s';
  p.append(luz, txt);
  document.body.append(p);
  let estado = '', some, relogio;
  const mostra = (t, cor, toca) => {
    clearTimeout(some);
    const h = document.querySelector('header')?.getBoundingClientRect();
    if (h) p.style.top = (innerHeight > innerWidth ? Math.max(18, h.bottom + 12) : 18) + 'px';
    else { p.style.top = 'auto'; p.style.bottom = '18px'; }
    txt.textContent = t;
    luz.style.background = cor;
    luz.style.boxShadow = `0 0 12px ${cor}`;
    p.style.opacity = 1;
    p.style.transform = 'translate(-50%,0)';
    p.style.pointerEvents = toca ? 'auto' : 'none';
  };
  // Pela ponte local não há resposta do UniFi: a prova é a própria internet abrir.
  const temInternet = async () => {
    for (let i = 0; i < 12; i++) {
      try {
        await fetch('https://www.gstatic.com/generate_204?' + Date.now(), { mode: 'no-cors', cache: 'no-store', signal: AbortSignal.timeout(2500) });
        return true;
      } catch { await new Promise(r => setTimeout(r, 1000)); }
    }
    return false;
  };
  const entra = async () => {
    if (estado === 'indo' || estado === 'ok') return;
    clearInterval(relogio);
    estado = 'indo';
    mostra('Conectando ao Wi-Fi…', '#6db5ff');
    for (let i = 0; i < 2 && estado !== 'ok'; i++) {
      try {
        const r = await fetch(LOGIN, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, c }) });
        const e = (await r.json()).estado;
        if (e === 'ok' || (e === 'pedido' && await temInternet())) estado = 'ok';
      } catch {}
      if (estado !== 'ok' && !i) await new Promise(r => setTimeout(r, 1500));
    }
    if (estado === 'ok') {
      mostra('Pronto, você está no Wi-Fi', '#4be08a');
      some = setTimeout(() => { p.style.opacity = 0; p.style.transform = 'translate(-50%,-10px)'; }, 6000);
    } else {
      estado = '';
      mostra('Não conectou. Toque para tentar de novo', '#ffb45c', true);
    }
  };
  const passeia = () => {
    if (estado) return;
    if (!janelaAndroid) return entra();
    estado = 'passeio';
    const fim = Date.now() + PASSEIO * 1000;
    const conta = () => {
      const s = Math.ceil((fim - Date.now()) / 1000);
      if (s > 0) mostra(`Internet em ${s} s · Ligar já`, '#6db5ff', true);
      else entra();
    };
    conta();
    relogio = setInterval(conta, 1000);
  };
  power.addEventListener('click', passeia);
  document.querySelectorAll('a[href*="wa.me"]').forEach(a => a.addEventListener('click', entra));
  // Fechou a janela no meio do passeio: libera mesmo assim.
  addEventListener('pagehide', () => {
    if (estado === 'passeio') navigator.sendBeacon(LOGIN, JSON.stringify({ id, c }));
  });
  p.addEventListener('click', entra);
})();
