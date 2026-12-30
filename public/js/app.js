/* Montagem da tela, toques, login e gesto de voltar */
'use strict';
{
  const $ = i => document.getElementById(i), largo = matchMedia('(min-width:1000px)'), calmo = matchMedia('(prefers-reduced-motion:reduce)');
  let tAv; const antes = {};
  window.aviso = m => { const t = $('toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tAv); tAv = setTimeout(() => t.classList.remove('on'), 2800); };
  window.foco = i => setTimeout(() => { const e = $(i); if (e) { e.focus(); e.classList.add('ruim'); } }, 30);

  /* quem muda de horário desliza até o lugar novo */
  const pontos = el => { const m = {}; el.querySelectorAll('[data-k]').forEach(e => { m[e.dataset.k] = e.getBoundingClientRect().top; }); return m; };
  const desliza = (el, a) => { if (calmo.matches) return; el.querySelectorAll('[data-k]').forEach(e => { const y = a[e.dataset.k], n = e.getBoundingClientRect().top; if (y === undefined) { if (Object.keys(a).length) e.animate([{ opacity: 0, transform: 'translateX(30px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' }); } else if (Math.abs(y - n) > 1) e.animate([{ transform: `translateY(${y - n}px)` }, { transform: 'none' }], { duration: 620, easing: 'cubic-bezier(.3,1.25,.4,1)' }); }); };

  function troca(el, html, chave, k, sentido) {
    if (el.__h === html && antes[k] === chave) return false;
    const mudou = antes[k] !== chave, y = el.scrollTop, a = mudou ? {} : pontos(el), n0 = el.querySelector('[data-n]')?.dataset.n;
    el.innerHTML = `<div class="tela">${html}</div>`; el.__h = html;
    if (mudou) { el.scrollTop = 0; if (antes[k] && sentido) el.firstChild.classList.add(sentido); }
    else { el.scrollTop = y; desliza(el, a); const n = el.querySelector('[data-n]'); if (n && n0 && n0 !== n.dataset.n) n.classList.add('muda'); }
    antes[k] = chave; return mudou;
  }
  window.pinta = function (sentido = 'entra') {
    const fora = S.view !== 'app'; document.body.dataset.view = fora ? 'tv' : 'app'; document.body.dataset.papel = S.papel || '';
    if (fora) { if (S.view === 'fora' && antes.tv === 'fora') return; troca($('tv'), S.view === 'tv' ? telaTv() : S.view === 'fora' ? telaFora() : telaEspera(), S.view, 'tv', ''); return; } antes.tv = '';
    const dx0 = $('dias')?.scrollLeft, gv = $('dr').querySelector('.gv-m')?.scrollTop; $('eh').innerHTML = cabecaT(); $('eq').dataset.p = pes() ? 'pes' : 'neg'; troca($('es'), TE[aba()](), S.t.modo + aba() + (aba() === 'fila' ? S.t.dia || '' : ''), 't', sentido);
    if ($('dias')) $('dias').scrollLeft = dx0 ?? $('dhoje').offsetLeft - $('dhoje').offsetWidth - 9 - $('dias').offsetLeft; $('et').innerHTML = abasT(); $('dr').innerHTML = gaveta(); $('dr').classList.toggle('on', !!S.t.gav); const gm = $('dr').querySelector('.gv-m'); if (gv && gm) gm.scrollTop = gv;
    if (S.t.sh && ['ficha', 'muda', 'avisa', 'oferece'].includes(S.t.sh.t) && !acha(S.t.sh.v)) S.t.sh = null; if (S.t.sh?.t === 'foto' && !fotoId(S.t.sh.v)) S.t.sh = null; if (S.t.sh?.t === 'fim' && !S.cad[S.t.sh.v]) S.t.sh = null; if (S.t.sh?.t === 'feito' && !S.ag.some(x => x.id === S.t.sh.v)) S.t.sh = null;
    const sh = S.t.sh ? S.t.sh.t + S.t.sh.v : '', y = $('sh').querySelector('.folha')?.scrollTop, dt = $('sh').querySelector('details')?.open; $('sh').innerHTML = folha(); $('sh').classList.toggle('on', !!sh);
    if (sh && sh === antes.s) { const f = $('sh').querySelector('.folha'); f.classList.add('ja'); f.scrollTop = y || 0; const d = f.querySelector('details'); if (d && dt) d.open = true; } antes.s = sh;
  };

  /* um toque por vez: enquanto grava, o botão espera */
  let gravando = false;
  async function faz(f, b) {
    if (gravando) return; let r; try { r = f(); } catch (e) { console.error(e); return aviso('Algo deu errado. Tente de novo'); }
    if (r?.then) { gravando = true; b?.classList.add('indo'); try { r = await r; } catch (e) { r = undefined; aviso(motivo(e)); if (e?.code === '23P01' || e?.code === 'P0001') try { await atual('agenda', 'assinaturas'); } catch { /* sem internet */ } } finally { gravando = false; b?.classList.remove('indo'); } }
    if (r !== false) pinta();
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const a = b.dataset.a; if (!AT[a]) return; $('toast').classList.remove('on'); faz(() => AT[a](b.dataset.v || ''), b);
  });
  document.addEventListener('input', e => {
    const t = e.target, d = t.dataset; t.classList.remove('ruim');
    if (d.m) { const fim = t.selectionStart === t.value.length, x = mascara(t.value); if (fim || dig(x) !== dig(t.value)) t.value = x; }
    if (d.f) S.t.f[d.f] = t.value; if (d.obs !== undefined) S.obs[d.obs] = t.value;
    if (d.b) { S.t.b[d.b] = t.tagName === 'SELECT' ? +t.value : t.value; if (t.tagName === 'SELECT') pinta(''); }
    if (d.h) { const [w, k] = d.h.split('|'), h = S.t.f[w]; h[k] = +t.value; if (h[1] < h[0] + 60) h[1] = h[0] + 60; pinta(''); }
    if (d.al) { const [p, k] = d.al.split('|'), al = prof(p).almoco; al[k] = +t.value; if (al[1] <= al[0]) al[1] = al[0] + 60; faz(async () => { await grava(muda('equipe', p, { almoco_ini: al[0], almoco_fim: al[1] }), 'equipe'); }); }
    if (d.f && t.tagName !== 'SELECT') { if (d.f === 'nome' || d.f === 'zap') { S.t.f.pick = false; S.t.f.cid = null; } vivo(); }
    if (d.q) { S.t[d.q] = t.value; const n = document.createElement('template'), es = $('es'); es.__h = TE[aba()](); n.innerHTML = es.__h; $('lista').innerHTML = n.content.getElementById('lista').innerHTML; es.scrollTop = 0; }
  });
  /* anotação do cliente: grava quando sai do campo */
  document.addEventListener('change', e => { const id = e.target.dataset.obs; if (id) grava(muda('clientes', id, { nota: e.target.value.trim().slice(0, 1000) }), 'clientes_resumo').then(() => aviso('Anotação salva'), x => aviso(motivo(x))); });
  /* a foto escolhida é recortada e reduzida no próprio aparelho antes de subir */
  document.addEventListener('change', e => {
    const t = e.target, id = t.dataset.foto, a = t.files?.[0]; if (!id || !a) return; const u = URL.createObjectURL(a), im = new Image(); aviso('Enviando a foto');
    im.onerror = () => { URL.revokeObjectURL(u); aviso('Não consegui abrir essa foto. Tente outra'); };
    im.onload = () => {
      const l = Math.min(im.naturalWidth, im.naturalHeight), c = document.createElement('canvas'); c.width = c.height = 600; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 600, 600); x.drawImage(im, (im.naturalWidth - l) / 2, (im.naturalHeight - l) / 2, l, l, 0, 0, 600, 600); URL.revokeObjectURL(u);
      c.toBlob(b => faz(async () => { const url = await guardaFoto(b); if (id === 'novo') S.t.f.foto = url; else await grava(muda('produtos', id, { foto: url }), 'produtos'); aviso('Foto colocada'); }), 'image/jpeg', .84);
    };
    im.src = u;
  });
  /* foto do corte: inteira, só reduzida */
  document.addEventListener('change', e => {
    const t = e.target, cid = t.dataset.corte, a = t.files?.[0]; if (!cid || !a) return; const u = URL.createObjectURL(a), im = new Image(); aviso('Enviando a foto');
    im.onerror = () => { URL.revokeObjectURL(u); aviso('Não consegui abrir essa foto. Tente outra'); };
    im.onload = () => {
      const k = Math.min(1, 1100 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
      const vai = b => faz(async () => { await guardaCorte(cid, b); aviso('Foto guardada'); }); c.toBlob(b => b.size > 1000000 ? c.toBlob(vai, 'image/jpeg', .55) : vai(b), 'image/jpeg', .82);
    };
    im.src = u;
  });
  document.addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (typeof AULA !== 'undefined' && AULA.aberta) AULA.fecha(); else if (S.view === 'tv') S.view = 'app'; else if (S.t.sh || S.t.gav) { S.t.sh = null; S.t.gav = false; } else return; pinta(''); });

  /* entrar */
  document.addEventListener('submit', async e => {
    e.preventDefault(); if (e.target.id !== 'login') return; const m = $('l-email').value.trim().toLowerCase(), s = $('l-senha').value, er = $('l-erro'), b = $('l-ok'); if (!m || !s) { er.textContent = 'Preencha o e-mail e a senha'; return; }
    er.textContent = ''; b.disabled = true; b.textContent = 'Entrando'; const { error } = await SB.auth.signInWithPassword({ email: m, password: s });
    if (error) { b.disabled = false; b.textContent = 'Entrar'; er.textContent = /invalid/i.test(error.message) ? 'E-mail ou senha errados' : /fetch|network|load failed/i.test(error.message) ? 'Sem internet' : 'Não deu para entrar. Tente de novo'; return; } abreApp();
  });
  window.abreApp = async () => {
    S.view = 'abrindo'; S.falha = ''; pinta(''); const { data } = await SB.auth.getSession(), uid = data.session?.user.id; if (!uid) { S.view = 'fora'; pinta(''); return; }
    try {
      await atual(); const eu = BRUTO.equipe.find(x => x.user_id === uid); if (!eu) { await SB.auth.signOut({ scope: 'local' }); S.view = 'fora'; pinta(''); $('l-erro').textContent = 'Esse login não tem acesso ao painel. Fale com o dono'; return; }
      S.eu = eu.id; S.papel = eu.papel; vaiPara('pes', 'fila'); if (location.hash === '#tv') S.view = 'tv'; aoVivo(); pinta('');
    } catch (x) { console.error(x); S.falha = /fetch|network|load failed/i.test(x?.message || '') ? 'Sem internet' : 'Não consegui abrir a agenda'; pinta(''); }
  };

  /* iPhone, app na Tela de Início: ele às vezes encurta a tela e deixa uma faixa vazia embaixo.
     Se encurtou, a barra não precisa de folga extra. Se foi o teclado, faz ele medir a tela de novo. */
  const salvo = navigator.standalone === true; let maior = 0, larg = 0;
  const mede = () => { const topo = parseFloat(getComputedStyle(document.body).paddingTop) || 0; if (larg !== innerWidth) { larg = innerWidth; maior = 0; } maior = Math.max(maior, innerHeight);
    if (salvo && innerHeight > innerWidth && topo > 0 && innerHeight <= screen.height - topo + 2) document.documentElement.style.setProperty('--pe', '0px'); else document.documentElement.style.removeProperty('--pe'); };
  mede(); addEventListener('resize', mede); addEventListener('pageshow', mede); if (salvo) [300, 1000, 2500].forEach(t => setTimeout(mede, t));   // a tela cresce logo depois de abrir
  if (salvo) document.addEventListener('focusout', () => setTimeout(() => {
    if (document.activeElement?.matches('input,textarea,select') || innerHeight > maior - 5) return; const p = document.querySelector('.palco'), rola = [...document.querySelectorAll('#es,.folha')].map(e => [e, e.scrollTop]);
    p.style.display = 'none'; void p.offsetHeight; p.style.display = ''; rola.forEach(([e, y]) => { e.scrollTop = y; }); mede();
  }, 160));

  /* arrastar da esquerda pra direita volta uma tela */
  function gesto(raiz, volta, pode) {
    let x0, y0, dx = 0, el = null, on = false, morto = false;
    raiz.addEventListener('touchstart', e => { const sc = e.target.closest('.hs'); if (e.touches.length > 1 || (sc && sc.scrollLeft > 2)) { morto = true; return; } x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; dx = 0; on = false; morto = (e.target.matches('input,textarea') && e.target === document.activeElement) || !pode(); }, { passive: true });
    raiz.addEventListener('touchmove', e => {
      if (morto) return; dx = e.touches[0].clientX - x0; const dy = e.touches[0].clientY - y0;
      if (!on) { if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { morto = true; return; } if (dx > 14 && dx > Math.abs(dy) * 1.6) { on = true; el = raiz.querySelector('.aula .tela') || raiz.querySelector('#sh.on .folha') || raiz.querySelector('.dr.on .gav') || raiz.querySelector('.tela'); el.style.transition = 'none'; } else return; }
      el.style.transform = `translateX(${Math.max(0, dx)}px)`; el.style.opacity = String(1 - Math.min(.5, dx / 700));
    }, { passive: true });
    const fim = () => { if (!on) return; on = false; if (dx > 80 && volta()) return pinta('sai'); el.style.transition = 'transform .22s ease,opacity .22s'; el.style.transform = ''; el.style.opacity = ''; };
    raiz.addEventListener('touchend', fim); raiz.addEventListener('touchcancel', () => { dx = 0; fim(); });
  }

  gesto($('eq'), () => voltaT(), () => AULA.aberta || S.t.sh || S.t.gav || S.t.prev.length); largo.addEventListener('change', () => pinta(''));
  let saiu = 0; document.addEventListener('visibilitychange', () => { if (document.hidden) { saiu = Date.now(); return; } if (S.eu && Date.now() - saiu > 20000) atual().then(() => { aoVivo(); if (!document.activeElement?.matches('input,textarea,select')) pinta(''); }, () => {}); });
  setInterval(() => { if (!document.hidden && S.eu && !S.t.sh && !document.activeElement?.matches('input,textarea,select')) pinta(''); }, 20000);
  SB.auth.onAuthStateChange(ev => { if (ev === 'SIGNED_OUT' && S.eu) { S.eu = null; S.view = 'fora'; S.t.sh = null; pinta(''); } });
  abreApp();
}
