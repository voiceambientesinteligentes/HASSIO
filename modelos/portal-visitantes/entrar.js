/* Wi-Fi de visitantes: quando a pessoa chega pelo portal (?id=...), o toque no power também libera a internet.
   Sem o id, a página segue como demonstração e este arquivo não faz nada. */
(() => {
  const LOGIN = 'https://visitantes-login.voiceambientesinteligentes.workers.dev/entrar';
  const id = new URLSearchParams(location.search).get('id'), power = document.getElementById('power');
  if (!id || !power) return;
  const p = document.createElement('button');
  p.type = 'button';
  p.setAttribute('role', 'status');
  p.style.cssText = 'position:fixed;z-index:50;left:50%;top:18px;transform:translate(-50%,-10px);display:flex;align-items:center;gap:10px;min-height:44px;padding:0 18px;border:1px solid #ffffff2e;border-radius:22px;background:#0b1020f2;color:#fff;font:600 15px/1.2 inherit;font-family:inherit;white-space:nowrap;opacity:0;pointer-events:none;transition:opacity .4s,transform .5s cubic-bezier(.2,.8,.2,1)';
  const luz = document.createElement('span'), txt = document.createElement('span');
  luz.style.cssText = 'width:9px;height:9px;border-radius:50%;flex:none;transition:background .4s,box-shadow .4s';
  p.append(luz, txt);
  document.body.append(p);
  let estado = '', some;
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
  const entra = async () => {
    if (estado === 'indo' || estado === 'ok') return;
    estado = 'indo';
    mostra('Conectando ao Wi-Fi…', '#6db5ff');
    for (let i = 0; i < 2 && estado !== 'ok'; i++) {
      try {
        const r = await fetch(LOGIN, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) });
        if ((await r.json()).estado === 'ok') estado = 'ok';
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
  power.addEventListener('click', entra);
  p.addEventListener('click', entra);
})();
