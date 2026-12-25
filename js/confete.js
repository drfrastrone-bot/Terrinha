'use strict';
// ============================================================
// confete.js — papel picado para as conquistas grandes: sobe de uma vez, perde a força no ar e desce balançando.
// Só vale para: subir de nível, abrir ou ampliar um negócio, terra nova, ponte, obra da cidade, prêmio do museu e noite de três estrelas.
// O resto comemora com o aviso, o som e as faíscas. Nas cenas de história não entra confete.
// ============================================================
const Confete = {
  L: [], raf: 0, e: 2, u: 0, W: 0, H: 0,
  COR: [['#f8cb4a', '#c98f1c'], ['#f2805f', '#b84d35'], ['#83c95f', '#4c8f37'], ['#7fc4ee', '#4485b5'], ['#fff3d2', '#d2bf93'], ['#f49fbb', '#bb6283']], // frente e verso de cada papel
  tela() { let c = this.c; if (!c) { c = this.c = document.createElement('canvas'); this.x = c.getContext('2d'); } const w = $('confete'); if (!c.isConnected) w.appendChild(c); this.e = Math.max(2, Math.round(w.clientHeight / 230)); const W = Math.ceil(w.clientWidth / this.e), H = Math.ceil(w.clientHeight / this.e); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } this.W = W; this.H = H; },
  solta(n) {
    if (matchMedia('(prefers-reduced-motion:reduce)').matches || Avo.on || Cap.on || Volta.on) return; this.tela(); const R = Math.random, { W, H } = this; n = Math.min(n, PX.leve ? 36 : 90);
    for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (R() + R() - 1) * 1.25, v = H * (1.5 + R() * 1.7); this.L.push({ x: W * (0.5 + (R() - 0.5) * 0.16), y: H * 0.62, vx: Math.cos(a) * v * 1.25, vy: Math.sin(a) * v, d: 2.5 + R() * 1.1, q: H * (0.2 + R() * 0.16), t: -R() * 0.1, f: 3 + R() * 0.9, g: R() * 6.3, vg: (R() < 0.5 ? -1 : 1) * (4 + R() * 6), b: R() * 6.3, vb: 1.6 + R() * 1.6, w: R() < 0.3 ? 4 : 6, h: R() < 0.5 ? 4 : 3, c: this.COR[i % 6] }); }
    if (!this.raf) { this.u = performance.now(); this.raf = requestAnimationFrame(() => this.passo()); }
  },
  passo() {
    const n = performance.now(), dt = clamp((n - this.u) / 1000, 0, 0.05), x = this.x, { W, H } = this; this.u = n; x.clearRect(0, 0, W, H);
    this.L = this.L.filter(p => {
      p.t += dt; if (p.t < 0) return true; const k = Math.min(1, p.d * dt); p.vx -= p.vx * k; p.vy += (p.q - p.vy) * k; p.g += p.vg * dt; p.b += p.vb * dt; p.x += (p.vx + Math.sin(p.b) * W * 0.035) * dt; p.y += p.vy * dt; if (p.t > p.f || p.y > H + 4) return false;
      const c = Math.cos(p.g), w = Math.max(1, Math.round(Math.abs(c) * p.w)), X = Math.round(p.x - w / 2), Y = Math.round(p.y); x.globalAlpha = Math.min(1, (p.f - p.t) * 1.6); x.fillStyle = c > 0 ? p.c[0] : p.c[1]; x.fillRect(X, Y, w, p.h); x.fillStyle = w < 3 ? '#fffdf2' : p.c[1]; x.fillRect(X, w < 3 ? Y : Y + p.h - 1, w, 1); return true;
    });
    x.globalAlpha = 1;
    if (this.L.length) this.raf = requestAnimationFrame(() => this.passo()); else { this.raf = 0; x.clearRect(0, 0, W, H); if (this.c.parentNode) this.c.parentNode.removeChild(this.c); }
  },
};
