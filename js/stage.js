'use strict';
// ============================================================
// stage.js — o jogo roda sempre na horizontal
// Com o aparelho em pé, o palco inteiro é girado por CSS: basta
// virar o celular. Toques, rolagem e áreas seguras são convertidos.
// ============================================================
const Stage = {
  el: document.getElementById('stage'), rot: false, k: {}, tel: 300, tam: 1, letra: 1, margem: 14, obw: 250, w: 800, h: 400, ox: 0, oy: 0, W: 0, hold: false, touch: matchMedia('(pointer:coarse)').matches,
  fit() {
    if (this.hold) return false; const W = innerWidth, H = innerHeight; if (!W || !H) return false; const port = H > W, s = this.el.style; this.touch = matchMedia('(pointer:coarse)').matches; this.W = W; this.rot = port && this.touch; this.ox = this.oy = 0;
    if (this.rot) { this.w = H; this.h = W; } else { this.w = W; this.h = port ? Math.round(W / 1.5) : H; this.oy = Math.floor((H - this.h) / 2); }
    s.width = this.w + 'px'; s.height = this.h + 'px'; s.left = (this.rot ? W : 0) + 'px'; s.top = this.oy + 'px'; s.transform = this.rot ? 'rotate(90deg)' : 'none'; s.setProperty('--vw', this.w / 100 + 'px'); s.setProperty('--vh', this.h / 100 + 'px');
    const c = this.el.classList; c.toggle('rot', this.rot); c.toggle('lg', this.w >= 1000 && this.h >= 560); c.toggle('sm', this.w < 700 || this.h < 350);
    // telas muito baixas: o celular do jogo e as janelas encolhem por igual, sem cortar nada
    c.toggle('xs', this.w < 640);
    { const e = document.getElementById('sheet').style, k = this.k.sheet = Math.max(0.68, Math.min(1, this.h / 390, this.w / 740)); e.zoom = k; e.setProperty('--vw', this.w / k / 100 + 'px'); e.setProperty('--vh', this.h / k / 100 + 'px'); }
    // celular do jogo: sempre em pé, com respiro em volta. Em tela baixa ocupa quase nove décimos da altura; em tela grande, três quartos
    { const e = document.getElementById('phone').style, h = this.h, f = h <= 360 ? 0.93 : h <= 430 ? 0.89 : h >= 700 ? 0.74 : 0.89 - (h - 430) / 270 * 0.15, A = Math.min(h - 8, 780, Math.min(h * f, 700) * [0.88, 1, 1.13][this.tam]), k = this.k.phone = (h <= 430 ? Math.min(1, Math.max(0.78, A / 400)) : Math.min(1.35, Math.max(0.86, A / 540))) * [1, h <= 430 ? 1.16 : 1.1][this.letra], H = A / k, W = Math.round(Math.max(this.letra ? 280 : 268, Math.min(336, H * (H < 470 ? 0.7 : 0.6)))); e.zoom = k; e.setProperty('--pw', W + 'px'); e.setProperty('--phh', H + 'px'); c.toggle('alto', H >= 500); const m = this.margem = Math.round(Math.max(10, Math.min(34, this.w * 0.018))); e.setProperty('--pm0', m / k + 'px'); this.tel = Math.round(W * k + m * 2); s.setProperty('--tel', this.tel + 'px'); }
    // painel: discreto em tela pequena, legível em tela grande
    s.setProperty('--hz', this.h >= 560 && this.w >= 1000 ? Math.max(1.15, Math.min(1.7, this.h / 640)).toFixed(3) : Math.max(0.82, Math.min(1, this.h / 440)).toFixed(3));
    { const e = document.getElementById('obra').style, k = this.h < 372 ? Math.max(0.72, this.h / 372) : this.h > 600 ? Math.min(1.35, this.h / 600) : 1; e.zoom = k; this.obw = Math.round(250 * k); }
    return true;
  },
  // ponto da tela -> ponto do palco
  at(e) { return this.rot ? [e.clientY, this.W - e.clientX] : [e.clientX - this.ox, e.clientY - this.oy]; },
  // tela cheia e trava do sistema, onde o navegador deixa (Android)
  full() { if (!this.touch) return; const d = document, el = d.documentElement, f = el.requestFullscreen || el.webkitRequestFullscreen, lock = () => { try { const p = screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape'); if (p && p.catch) p.catch(() => { }); } catch (e) { } }; try { if (f && !d.fullscreenElement) { const p = f.call(el, { navigationUI: 'hide' }); if (p && p.then) p.then(lock, lock); else lock(); } else lock(); } catch (e) { lock(); } },
  unfull() { try { if (document.fullscreenElement) document.exitFullscreen().catch(() => { }); } catch (e) { } },
  canFull: !!(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen),
};
Stage.fit();

// ---------- rolagem com o palco girado: o arrasto segue o que se vê ----------
(() => {
  let d = null, run = 0; const can = (el, y) => { const s = getComputedStyle(el), o = y ? s.overflowY : s.overflowX; return (o === 'auto' || o === 'scroll') && (y ? el.scrollHeight - el.clientHeight : el.scrollWidth - el.clientWidth) > 1; };
  const find = (t, y) => { for (let e = t; e && e !== Stage.el; e = e.parentElement) if (can(e, y)) return e; return null; };
  Stage.el.addEventListener('pointerdown', e => { cancelAnimationFrame(run); if (!Stage.rot || e.pointerType === 'mouse' || e.target.id === 'game' || d) return; const [x, y] = Stage.at(e); d = { id: e.pointerId, t: e.target, x, y, x0: x, y0: y, el: null, v: 0, tm: performance.now() }; }, true);
  addEventListener('pointermove', e => {
    if (!d || d.id !== e.pointerId) return; const [x, y] = Stage.at(e), now = performance.now();
    if (!d.el) { const ax = Math.abs(x - d.x0), ay = Math.abs(y - d.y0); if (Math.max(ax, ay) < 7) return; d.vert = ay >= ax; d.el = find(d.t, d.vert); if (!d.el) { d = null; return; } d.drag = true; const z = d.el.closest('#phone,#sheet'); d.k = z && Stage.k[z.id] || 1; }
    const q = (d.vert ? d.y - y : d.x - x) / d.k; if (d.vert) d.el.scrollTop += q; else d.el.scrollLeft += q; const dt = Math.max(1, now - d.tm); d.v = d.v * 0.6 + q / dt * 0.4; d.x = x; d.y = y; d.tm = now;
  }, true);
  const up = e => {
    if (!d || d.id !== e.pointerId) return; const o = d; d = null; if (!o.drag) return; const stop = ev => { ev.stopPropagation(); ev.preventDefault(); }; Stage.el.addEventListener('click', stop, { capture: true, once: true }); setTimeout(() => Stage.el.removeEventListener('click', stop, true), 60);
    if (performance.now() - o.tm > 80) return; let v = o.v, last = performance.now(); const go = n => { const dt = Math.min(40, n - last); last = n; if (o.vert) o.el.scrollTop += v * dt; else o.el.scrollLeft += v * dt; v *= Math.pow(0.996, dt); if (Math.abs(v) > 0.02) run = requestAnimationFrame(go); }; run = requestAnimationFrame(go);
  }; addEventListener('pointerup', up, true); addEventListener('pointercancel', up, true);
})();

// ---------- caixa de nome: fica fora do palco, reta em relação ao teclado ----------
function askName(title, val, cb, max) {
  const b = document.getElementById('namebox'), i = document.getElementById('nb-i'); document.getElementById('nb-t').textContent = title; i.maxLength = max || 22; i.value = val; Stage.hold = true; b.classList.add('on'); i.focus(); i.select();
  const end = ok => { b.classList.remove('on'); i.blur(); Stage.hold = false; b.onclick = i.onkeydown = null; scrollTo(0, 0); setTimeout(() => dispatchEvent(new Event('resize')), 250); if (ok) cb(i.value.trim().slice(0, max || 22)); };
  b.onclick = e => { const k = e.target.closest('[data-n]'); if (k) end(k.dataset.n === 'ok'); else if (e.target === b) end(false); }; i.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') end(true); if (e.key === 'Escape') end(false); };
}
