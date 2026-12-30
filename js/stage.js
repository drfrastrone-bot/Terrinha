'use strict';
// ============================================================
// stage.js — o jogo roda sempre na horizontal
// Com o aparelho em pé, o palco inteiro é girado por CSS: basta
// virar o celular. Toques, rolagem e áreas seguras são convertidos.
// ============================================================
// Modo TV: o palco é desenhado em tamanho de sofá (960 por 540) e ampliado até encher a tela, com letras e botões grandes.
// Liga sozinho em televisões e videogames, em Ajustes, ou com ?tv=1 no endereço. Guardado neste aparelho em vale-tv: 1 ligado, 0 desligado.
const TV = {
  app: /[?&]app=1/.test(location.search), // aberto pelo aplicativo da televisão, que fica na pasta tv/
  eh: /[?&]app=1/.test(location.search) || /Tizen|SMART-?TV|Web0S|WebOS|NetCast|BRAVIA|Android TV|GoogleTV|Google TV|CrKey|HbbTV|VIDAA|Viera|PlayStation|Xbox/i.test(navigator.userAgent) || /\bAFT[A-Z]/.test(navigator.userAgent), on: false, folga: 0,
  le() { const q = /[?&]tv=([01])/.exec(location.search); if (q) return q[1] === '1'; try { const v = localStorage.getItem('vale-tv'); if (v) return v === '1'; } catch (e) { } return this.eh; },
  poe(v) { this.on = !!v; try { localStorage.setItem('vale-tv', v ? '1' : '0'); } catch (e) { } dispatchEvent(new Event('resize')); },
  acha() { const e = document.querySelector('#phone [data-a=tv]'), s = e && Pad.rolo(e, 1); if (s) { const a = Stage.ret(e), b = Stage.ret(s); s.scrollTop += (a.y - b.y - b.h * 0.4) / Stage.k.phone; } }, // deixa a chave à vista, em Ajustes
  // dentro do aplicativo a televisão não fecha nada sozinha: Voltar na abertura pergunta, e quem fecha é o jogo ou a primeira página do aplicativo
  pergunta() { sheet('<div class="day unb"><h2>Sair da Terrinha?</h2><p>Sua fazenda fica guardada nesta televisão.</p><button class="btn go" data-s="sai">Sair</button><button class="btn" data-s="x">Continuar no jogo</button></div>', { f: () => { closeSheet(); this.sai(); } }); },
  sai() {
    if (S && S.made && mode !== 'title') saveLocal(); try { tizen.application.getCurrentApplication().exit(); return; } catch (e) { } history.go(-1 - (history.state && history.state.v || 0)); // pula as páginas que o Pad.prende() criou
    setTimeout(() => toast('Para fechar, segure o botão Voltar do controle remoto.'), 1500);
  },
  // imagem leve: um ponto do palco vira um ponto do desenho, sem brilho, névoa nem raios de sol. O chip de vídeo de uma televisão não dá conta de mais que isso.
  // Em Automática vale para televisões e para quem ficar lento; Leve liga sempre e Alta desliga. Videogames e computadores no modo TV começam com tudo
  fraca: /[?&]app=1/.test(location.search) || /Tizen|SMART-?TV|Web0S|WebOS|NetCast|BRAVIA|Android TV|GoogleTV|Google TV|CrKey|HbbTV|VIDAA|Viera/i.test(navigator.userAgent) || /\bAFT[A-Z]/.test(navigator.userAgent),
  leve() { const q = typeof S !== 'undefined' && S && S.set ? S.set.q : 'auto'; return this.on && (q === 'leve' || (q === 'auto' && (this.fraca || this.folga > 1))); },
  // quantos pontos da tela cabem em um ponto do palco. Nas medidas comuns de televisão o resultado é um número redondo
  escala(W, H) { const x = Math.max(1, Math.min(H / 540, W / 960)); return x < 1.5 ? x : Math.round(x * 4) / 4; },
};
TV.on = TV.le();
// no aplicativo da televisão, "Sair" fica à vista na abertura e embaixo do relógio, a um toque do celular.
for (const i of ['t-sai', 'b-sai']) { const b = document.getElementById(i); b.hidden = !TV.app; b.addEventListener('click', () => { Snd.init(); Snd.play('ui'); TV.pergunta(); }); }
// controle remoto: setas, OK e Voltar chegam como teclas. No modo TV viram um controle de poucos botões, em controle.js
for (const t of ['keydown', 'keyup']) addEventListener(t, e => { if (!TV.on || typeof Pad === 'undefined' || /^(INPUT|TEXTAREA)$/.test(e.target.tagName) || !Pad.tecla(e.keyCode, t === 'keydown')) return; e.preventDefault(); e.stopImmediatePropagation(); }, true);
const Stage = {
  el: document.getElementById('stage'), f: 1, rot: false, k: {}, tel: 300, tam: 1, letra: 1, margem: 14, obw: 250, w: 800, h: 400, ox: 0, oy: 0, W: 0, hold: false, touch: matchMedia('(pointer:coarse)').matches,
  // iPhone em pé, com o jogo aberto pelo ícone da tela de início: o aparelho conta a tela sem a altura da barra de cima, e sobrava uma faixa escura no pé.
  // O desenho vai até o fim de verdade; os botões continuam só na parte que o aparelho garante
  falta() { const a = Math.min(screen.width, screen.height), b = Math.max(screen.width, screen.height), d = b - innerHeight; return navigator.standalone === true && innerWidth === a && innerHeight > a && d > 0 && d < 80 ? d : 0; },
  fit() {
    if (this.hold) return false; if (!innerWidth || !innerHeight) return false; const f = this.f = TV.on ? TV.escala(innerWidth, innerHeight) : 1, pe = this.falta(), W = Math.ceil(innerWidth / f), H = Math.ceil((innerHeight + pe) / f); const port = H > W, s = this.el.style; this.touch = matchMedia('(pointer:coarse)').matches; this.W = W; this.rot = port && this.touch; this.ox = this.oy = 0;
    if (this.rot) { this.w = H; this.h = W; } else { this.w = W; this.h = port ? Math.round(W / 1.5) : H; this.oy = Math.floor((H - this.h) / 2); }
    if (pe) s.setProperty('--sr', `max(${Math.ceil((pe + 3) / Math.max(0.82, Math.min(1, W / 440)))}px,env(safe-area-inset-bottom,0px))`); else s.removeProperty('--sr'); if (pe || innerWidth > innerHeight) document.documentElement.style.minHeight = pe ? Math.ceil(innerHeight + pe) + 'px' : ''; // em pé, a página alta fica: tirar e pôr faria a tela tremer
    s.width = this.w + 'px'; s.height = this.h + 'px'; s.left = (this.rot ? W : 0) + 'px'; s.top = this.oy * f + 'px'; s.transform = this.rot ? 'rotate(90deg)' : f > 1 ? `scale(${f})` : 'none'; document.documentElement.style.setProperty('--tvf', f); s.setProperty('--vw', this.w / 100 + 'px'); s.setProperty('--vh', this.h / 100 + 'px');
    const c = this.el.classList; c.toggle('rot', this.rot); c.toggle('tv', TV.on); c.toggle('lg', this.w >= 1000 && this.h >= 560); c.toggle('sm', this.w < 700 || this.h < 350);
    // telas muito baixas: o celular do jogo e as janelas encolhem por igual, sem cortar nada
    c.toggle('xs', this.w < 640);
    { const e = document.getElementById('sheet').style, k = this.k.sheet = Math.max(0.68, Math.min(1, this.h / 390, this.w / 740)); e.zoom = k; e.setProperty('--vw', this.w / k / 100 + 'px'); e.setProperty('--vh', this.h / k / 100 + 'px'); }
    // celular do jogo: sempre em pé, com respiro em volta. Em tela baixa ocupa quase nove décimos da altura; em tela grande, três quartos
    { const e = document.getElementById('phone').style, h = this.h, f = h <= 440 ? 0.975 : h >= 760 ? 0.80 : 0.975 - (h - 440) / 320 * 0.175, A = Math.min(h - 8, 760, Math.min(h * f, 700) * [0.88, 1, 1.13][this.tam]), G = A >= 560, W = this.letra ? (G ? 286 : 262) : (G ? 306 : 284), k = this.k.phone = A * (G ? 0.545 : 0.575) / W, H = A / k; // corpo alto e estreito, como um celular de verdade
      e.zoom = k; e.setProperty('--pw', W + 'px'); e.setProperty('--phh', H + 'px'); c.toggle('alto', A >= 560); const m = this.margem = Math.round(Math.max(10, Math.min(34, this.w * 0.018))); e.setProperty('--pm0', m / k + 'px'); this.tel = Math.round(W * k + m * 2); s.setProperty('--tel', this.tel + 'px'); }
    // painel: discreto em tela pequena, legível em tela grande
    this.hz = this.h >= 560 && this.w >= 1000 ? Math.max(1.15, Math.min(1.7, this.h / 640)) : Math.max(0.82, Math.min(1, this.h / 440)); s.setProperty('--hz', this.hz.toFixed(3));
    { const e = document.getElementById('obra').style, k = this.h < 372 ? Math.max(0.72, this.h / 372) : this.h > 600 ? Math.min(1.35, this.h / 600) : 1, wz = this.w / k, p = Math.round(Math.max(Math.min(306, wz * 0.52), Math.min(400, wz * 0.462))), n = p >= 372 ? 4 : 3; e.zoom = k; e.setProperty('--obp', p + 'px'); e.setProperty('--obn', n); e.setProperty('--obt', (n > 3 ? 58 : 54) + 'px'); this.obw = Math.round((p + 8) * k); }
    if (Antigo.on) Antigo.mede(this.w, this.h); return true;
  },
  // ponto da tela -> ponto do palco
  at(e) { const f = this.f; return this.rot ? [e.clientY / f, this.W - e.clientX / f] : [e.clientX / f - this.ox, e.clientY / f - this.oy]; },
  // ponto do palco -> ponto da tela
  tela(x, y) { const f = this.f; return this.rot ? [(this.W - y) * f, x * f] : [(x + this.ox) * f, (y + this.oy) * f]; },
  // lugar e tamanho de um elemento, em pontos do palco. Navegadores mais antigos e o Safari medem quem está dentro de um zoom sem contar o zoom
  zv: (() => { const d = document.createElement('div'); d.style.cssText = 'position:absolute;left:0;top:0;width:10px;height:1px;zoom:2'; document.documentElement.appendChild(d); const w = d.getBoundingClientRect().width; d.remove(); return w < 15; })(),
  ret(e) {
    const r = e.getBoundingClientRect(), f = this.f; let z = 1; if (this.zv) for (let p = e; p && p !== this.el; p = p.parentElement) z *= parseFloat(getComputedStyle(p).zoom) || 1; const L = r.left * z / f, T = r.top * z / f, w = r.width * z / f, h = r.height * z / f;
    return this.rot ? { x: T, y: this.W - L - w, w: h, h: w } : { x: L - this.ox, y: T - this.oy, w, h };
  },
  // tela cheia e trava do sistema, onde o navegador deixa (Android)
  full() { if (!this.touch && !TV.on) return; const d = document, el = d.documentElement, f = el.requestFullscreen || el.webkitRequestFullscreen, lock = () => { try { const p = screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape'); if (p && p.catch) p.catch(() => { }); } catch (e) { } }; try { if (f && !d.fullscreenElement) { const p = f.call(el, { navigationUI: 'hide' }); if (p && p.then) p.then(lock, lock); else lock(); } else lock(); } catch (e) { lock(); } },
  unfull() { try { if (document.fullscreenElement) document.exitFullscreen().catch(() => { }); } catch (e) { } },
  canFull: !!(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen),
};
Stage.fit();

// ---------- rolagem com o palco girado: o arrasto segue o que se vê ----------
// data-arr: lista que sempre rola por aqui, girada ou não, com o dedo ou com o mouse. No iPhone, lista dentro de uma camada que não recebe toque não rola sozinha
(() => {
  let d = null, run = 0, solta = null; const can = (el, y) => { const s = getComputedStyle(el), o = y ? s.overflowY : s.overflowX; return (o === 'auto' || o === 'scroll') && (y ? el.scrollHeight - el.clientHeight : el.scrollWidth - el.clientWidth) > 1; };
  // a conta guarda a parte quebrada: alguns navegadores só aceitam número inteiro, e o arrasto devagar se perdia
  const lado = (e, y) => y ? e.scrollTop : e.scrollLeft, rola = (e, y, s) => { s = Math.max(0, Math.min(y ? e.scrollHeight - e.clientHeight : e.scrollWidth - e.clientWidth, s)); if (y) e.scrollTop = s; else e.scrollLeft = s; return s; };
  const find = (t, y) => { for (let e = t; e && e !== Stage.el; e = e.parentElement) if (can(e, y)) return e; return null; };
  Stage.el.addEventListener('pointerdown', e => { cancelAnimationFrame(run); if (solta) solta(); if (d && d.id === e.pointerId) d = null; const a = e.target.closest && e.target.closest('[data-arr]'); if ((!a && (!Stage.rot || e.pointerType === 'mouse')) || e.button > 0 || e.target.id === 'game' || d) return; const [x, y] = Stage.at(e); d = { id: e.pointerId, t: e.target, a, x, y, x0: x, y0: y, el: null, v: 0, tm: performance.now() }; }, true);
  addEventListener('pointermove', e => {
    if (!d || d.id !== e.pointerId) return; const [x, y] = Stage.at(e), now = performance.now();
    if (!d.el) { const ax = Math.abs(x - d.x0), ay = Math.abs(y - d.y0); if (Math.max(ax, ay) < (d.a ? 9 : 7)) return; d.vert = !d.a && ay >= ax; d.el = d.a || find(d.t, d.vert); if (!d.el) { d = null; return; } d.drag = true; const z = d.el.closest('#phone,#sheet'); d.k = z && Stage.k[z.id] || 1; d.s = lado(d.el, d.vert); }
    const q = (d.vert ? d.y - y : d.x - x) / d.k; d.s = rola(d.el, d.vert, d.s + q); const dt = Math.max(1, now - d.tm); d.v = d.v * 0.6 + q / dt * 0.4; d.x = x; d.y = y; d.tm = now;
  }, true);
  const up = e => {
    if (!d || d.id !== e.pointerId) return; const o = d; d = null; if (!o.drag) return; const stop = ev => { ev.stopPropagation(); ev.preventDefault(); }; Stage.el.addEventListener('click', stop, { capture: true, once: true }); solta = () => { Stage.el.removeEventListener('click', stop, true); solta = null; }; setTimeout(solta, o.a ? 260 : 60); // o clique do fim do arrasto não escolhe nada
    if (performance.now() - o.tm > 80) return; let v = o.v, last = performance.now(), s = o.s; const go = n => { const dt = Math.min(40, n - last); last = n; s = rola(o.el, o.vert, s + v * dt); v *= Math.pow(0.996, dt); if (Math.abs(v) > 0.02) run = requestAnimationFrame(go); }; run = requestAnimationFrame(go);
  }; addEventListener('pointerup', up, true); addEventListener('pointercancel', up, true);
})();

// ---------- caixa de nome: fica fora do palco, reta em relação ao teclado ----------
function askName(title, val, cb, max) {
  const b = document.getElementById('namebox'), i = document.getElementById('nb-i'); document.getElementById('nb-t').textContent = title; i.maxLength = max || 22; i.value = val; Stage.hold = true; b.classList.add('on'); i.focus(); i.select();
  const end = ok => { b.classList.remove('on'); i.blur(); Stage.hold = false; b.onclick = i.onkeydown = null; scrollTo(0, 0); setTimeout(() => dispatchEvent(new Event('resize')), 250); if (ok) cb(i.value.trim().slice(0, max || 22)); };
  b.onclick = e => { const k = e.target.closest('[data-n]'); if (k) end(k.dataset.n === 'ok'); else if (e.target === b) end(false); }; i.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') end(true); if (e.key === 'Escape') end(false); };
}
