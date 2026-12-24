'use strict';
// confete.js — 3.15: bandeirinhas juninas, fitas, pétalas de ipê e brilhos, desenhados na mesma grade do jogo
const Conf = {
  L: [], raf: 0, e: 3, cor: [[0xd9361f, 0xff6a3a, 0x9c1f1a], [0xf2a81d, 0xffdc5c, 0xb8700f], [0x2f8fd0, 0x7fd0ff, 0x1c5c94], [0x3f9a3c, 0x92d85a, 0x25652f], [0xd64c8c, 0xff9cc4, 0x96305f], [0xf4ead2, 0xffffff, 0xc4b493]].map(c => c.map(h => '#' + h.toString(16).padStart(6, '0'))),
  cv() { if (this.c) { if (!this.c.isConnected) $('confete').appendChild(this.c); return this.c; } const c = this.c = document.createElement('canvas'); c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated;pointer-events:none'; $('confete').appendChild(c); this.x = c.getContext('2d'); return c; },
  solta(n) {
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) return; const c = this.cv(), w = $('confete'), W = c.width = Math.ceil(w.clientWidth / this.e), H = c.height = Math.ceil(w.clientHeight / this.e), R = Math.random, f = clamp(n / 26, .45, 2); this.W = W; this.H = H;
    const canhao = (x, d) => { for (let i = 0; i < 17 * f; i++) { const a = -Math.PI / 2 + d * (.16 + R() * .62), v = H * (1.25 + R() * 1.05); this.L.push({ k: R() < .58 ? 'b' : 'p', x, y: H + 4, vx: Math.cos(a) * v * .72, vy: Math.sin(a) * v, t: -R() * .16, a: R() * 6, va: 5 + R() * 7, g: H * (.62 + R() * .3), ar: 1.5 + R() * .7, c: this.cor[(R() * 6) | 0], q: R() * 6 }); } for (let i = 0; i < 3 * f; i++) { const a = -Math.PI / 2 + d * (.12 + R() * .5), v = H * (1.5 + R() * .7); this.L.push({ k: 'f', x, y: H + 4, vx: Math.cos(a) * v * .72, vy: Math.sin(a) * v, t: -R() * .1, g: H * .55, ar: 1.6, c: this.cor[(R() * 5) | 0], r: [], q: R() * 6 }); } };
    canhao(-3, 1); canhao(W + 3, -1); for (let i = 0; i < 16 * f; i++) this.L.push({ k: 'i', x: R() * W, y: -4 - R() * H * .4, vx: 0, vy: H * (.10 + R() * .09), t: -.5 - R() * 1.3, q: R() * 6, a: R() * 6, va: 2 + R() * 2, c: R() < .6 ? this.cor[1] : this.cor[4] }); for (let i = 0; i < 12 * f; i++) this.L.push({ k: 's', x: W * (.12 + R() * .76), y: H * (.08 + R() * .6), t: -.15 - R() * 1.5, d: .5 + R() * .4 });
    if (!this.raf) { this.u = performance.now(); this.raf = requestAnimationFrame(() => this.passo()); }
  },
  passo() {
    const n = performance.now(), dt = Math.min(.05, (n - this.u) / 1000); this.u = n; const x = this.x, W = this.W, H = this.H; x.clearRect(0, 0, W, H); const px = (a, b, w, h, c) => { x.fillStyle = c; x.fillRect(Math.round(a), Math.round(b), w, h); };
    this.L = this.L.filter(p => { p.t += dt; if (p.t < 0) return true;
      if (p.k === 's') { const k = p.t / p.d; if (k >= 1) return false; const r = Math.round(Math.sin(k * Math.PI) * 4); px(p.x - r, p.y, r * 2 + 1, 1, '#fff6cf'); px(p.x, p.y - r, 1, r * 2 + 1, '#fff6cf'); if (r > 1) { px(p.x - 1, p.y - 1, 3, 3, '#ffe27a'); px(p.x, p.y, 1, 1, '#ffffff'); } return true; }
      if (p.k === 'i') { p.a += dt * p.va; p.x += Math.sin(p.a) * W * .045 * dt * 2; p.y += p.vy * dt; const s = Math.sin(p.a * 1.3) > 0; px(p.x, p.y, s ? 3 : 2, s ? 1 : 2, p.c[1]); px(p.x + 1, p.y + (s ? 1 : 0), s ? 2 : 1, 1, p.c[0]); return p.y < H + 6; }
      const d = Math.exp(-p.ar * dt); p.vx *= d; p.vy = p.vy * d + p.g * dt; p.x += (p.vx + Math.sin(p.t * 3 + p.q) * W * .03) * dt; p.y += p.vy * dt;
      if (p.k === 'f') { p.r.unshift([p.x, p.y]); if (p.r.length > 15) p.r.pop(); { let u = null; p.r.forEach(([a, b], i) => { const w = i * .62 + p.t * 7, A = a + Math.sin(w) * 3, B = b, q = p.c[Math.cos(w) > .25 ? 1 : Math.cos(w) > -.5 ? 0 : 2]; if (u) { const m = Math.min(24, Math.max(1, Math.ceil(Math.max(Math.abs(A - u[0]), Math.abs(B - u[1]))))); for (let k = 0; k < m; k++) px(lerp(u[0], A, k / m), lerp(u[1], B, k / m), 2, 2, q); } u = [A, B]; }); } return p.y < H + 70; }
      p.a += dt * p.va; const cs = Math.cos(p.a), w = Math.max(1, Math.round(Math.abs(cs) * 6)), c = p.c, fr = cs > 0; if (p.k === 'p') { px(p.x, p.y, Math.max(1, Math.round(Math.abs(cs) * 4)), 3, fr ? c[1] : c[2]); px(p.x, p.y + 2, Math.max(1, Math.round(Math.abs(cs) * 4)), 1, c[0]); return p.y < H + 8; }
      // bandeirinha: pano com a ponta recortada
      px(p.x - w / 2, p.y, w, 1, c[1]); px(p.x - w / 2, p.y + 1, w, 4, fr ? c[0] : c[2]); if (w > 3) { const m = Math.floor(w / 2); px(p.x - w / 2, p.y + 5, m - (w % 2 ? 0 : 1), 2, fr ? c[0] : c[2]); px(p.x - w / 2 + m + 1, p.y + 5, w - m - 1, 2, fr ? c[0] : c[2]); px(p.x - w / 2 + 1, p.y + 1, 1, 3, fr ? c[1] : c[0]); } else px(p.x - w / 2, p.y + 5, w, 2, c[2]); return p.y < H + 10; });
    // nada passa por cima do que se lê: o confete abre espaço para a janela que estiver aberta
    if (sheetOn) { const b = $('sheet-b'); if (b) { const r = Stage.ret(b), q = Stage.ret($('confete')), e = q.w / W || this.e; x.clearRect(Math.floor((r.x - q.x) / e), Math.floor((r.y - q.y) / e), Math.ceil(r.w / e), Math.ceil(r.h / e)); } }
    if (this.L.length) this.raf = requestAnimationFrame(() => this.passo()); else { this.raf = 0; x.clearRect(0, 0, W, H); }
  },
};
coinRain = n => Conf.solta(n);
