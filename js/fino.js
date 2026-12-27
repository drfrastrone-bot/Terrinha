'use strict';
// ============================================================
// fino.js — o desenho fino de paredes e pisos (3.36). Dentro das casas cada unidade do mundo tem 32 pontos, e não 16 (PX.fino, em js/pixel.js).
// Cada papel de parede e cada piso continua com o desenho de sempre em f(c, W, H), usado na televisão e em aparelho lento, e ganha o fino em g(c, W, H), já na medida dobrada.
// Quem não tem g é ampliado por Fino.dobra, que arredonda os cantos. Regra do desenho: parede e chão calmos, sem pontinho solto. Quem aparece são os objetos.
// ============================================================
const Fino = {
  p(c, r, x, y, w, h) { c.fillStyle = r; c.fillRect(x | 0, y | 0, w, h); },
  // a mesma cor um pouco mais clara (k > 0) ou mais escura (k < 0)
  tom(h, k) { const n = parseInt(h.slice(1, 7), 16), f = v => { const q = Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)); return (q < 16 ? '0' : '') + q.toString(16); }; return '#' + f(n >> 16) + f(n >> 8 & 255) + f(n & 255); },
  faz(q, W, H, k) { return k < 2 ? q.f : (c, w, h) => { if (q.g) q.g(c, w, h); else this.dobra(c, q.f, W, H); }; },
  // amplia um desenho antigo para o dobro, alisando os degraus das diagonais (o truque se chama Scale2x)
  dobra(c, f, W, H) {
    const e = document.createElement('canvas'); e.width = W; e.height = H; const q = e.getContext('2d'); f(q, W, H); const a = new Uint32Array(q.getImageData(0, 0, W, H).data.buffer), I = c.createImageData(W * 2, H * 2), b = new Uint32Array(I.data.buffer);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, P0 = a[i], A = y ? a[i - W] : P0, D = y < H - 1 ? a[i + W] : P0, C = x ? a[i - 1] : P0, B = x < W - 1 ? a[i + 1] : P0, o = y * 4 * W + x * 2, v = A !== D && C !== B; b[o] = v && C === A ? A : P0; b[o + 1] = v && A === B ? B : P0; b[o + W * 2] = v && D === C ? C : P0; b[o + W * 2 + 1] = v && B === D ? D : P0; }
    c.putImageData(I, 0, 0);
  },
  // sombra macia do chão ao pé da parede e nos cantos: três degraus
  canto(c, W, H) { for (const [h, a] of [[14, .07], [8, .09], [3, .12]]) { c.fillStyle = `rgba(58,24,10,${a})`; c.fillRect(0, 0, W, h); c.fillRect(0, 0, h >> 1, H); c.fillRect(W - (h >> 1), 0, h >> 1, H); } },
  // o alto da parede com moldura, a sombra dela e o rodapé com friso
  fecha(c, W, H, a, b) {
    const p = this.p, d = this.tom(a, -.22); p(c, d, 0, H - 11, W, 1); p(c, b, 0, H - 10, W, 1); p(c, a, 0, H - 9, W, 9); p(c, b, 0, H - 7, W, 1); p(c, d, 0, H - 6, W, 1); p(c, d, 0, H - 1, W, 1);
    p(c, this.tom(a, .2), 0, 0, W, 3); p(c, a, 0, 2, W, 1); p(c, d, 0, 3, W, 1); for (const [y, h, k] of [[4, 6, .06], [4, 3, .08]]) { c.fillStyle = `rgba(58,24,10,${k})`; c.fillRect(0, y, W, h); } c.fillStyle = 'rgba(58,24,10,.08)'; c.fillRect(0, H - 14, W, 3); for (const h of [10, 5]) { c.fillStyle = 'rgba(58,24,10,.05)'; c.fillRect(0, 0, h, H); c.fillRect(W - h, 0, h, H); }
  },
  // desenho pequeno em letras: cada letra é uma cor
  selo(c, L, cor, x, y, esp) { for (let j = 0; j < L.length; j++) for (let i = 0; i < L[j].length; i++) { const k = cor[L[j][i]]; if (k) this.p(c, k, x + (esp ? L[j].length - 1 - i : i), y + j, 1, 1); } },
  // ---------- pisos ----------
  tabua(A, jt, h) {
    h = h || 9; return (c, W, H) => { const r = mulberry32(W * 7 + H), p = this.p; for (let y = 0, n = 0; y < H; y += h, n++) { let x = -((n * 29) % 53); while (x < W) { const L = 46 + (r() * 42 | 0), t = this.tom(A[r() * A.length | 0], (r() - .5) * .07), e = this.tom(t, -.075), m = this.tom(t, .1); p(c, t, x, y, L, h); p(c, m, x + 1, y + 1, L - 2, 1); for (let k = 0; k < 3; k++) { const g = 7 + (r() * 16 | 0), gx = x + 3 + (r() * Math.max(1, L - g - 6) | 0); p(c, e, gx, y + 3 + (r() * (h - 4) | 0), g, 1); }
      if (r() < .13) { const kx = x + 8 + (r() * (L - 20) | 0), ky = y + (h >> 1); p(c, e, kx - 2, ky - 1, 7, 3); p(c, this.tom(t, -.24), kx, ky, 3, 1); } p(c, jt, x, y, L, 1); p(c, jt, x + L - 1, y, 1, h); p(c, this.tom(t, -.2), x + 2, y + (h >> 1), 1, 1); p(c, this.tom(t, -.2), x + L - 4, y + (h >> 1), 1, 1); x += L; } } this.canto(c, W, H); };
  },
  // ladrilho de cor lisa: junta clara, brilho em cima e sombra embaixo. cor(i, j) devolve a cor
  ladrilho(w, h, cor, jt, o) {
    o = o || {}; return (c, W, H) => { const p = this.p; p(c, jt, 0, 0, W, H); for (let j = 0; j * h < H; j++) for (let i = -1; i * w < W; i++) { const x = i * w + (o.meio && j % 2 ? w >> 1 : 0), y = j * h, k = hash2(i, j, 7), t = this.tom(cor(i, j), (k - .5) * (o.v || .05)); p(c, t, x, y, w - 1, h - 1); p(c, this.tom(t, .22), x, y, w - 1, 1); p(c, this.tom(t, .13), x, y, 1, h - 1); p(c, this.tom(t, -.12), x, y + h - 2, w - 1, 1); if (o.luz && k > .45) { const q = this.tom(t, .28); for (let n = 0; n < 3; n++) p(c, q, x + 4 + n, y + 5 - n, 1, 1); } if (o.f) o.f(c, x, y, i, j); } this.canto(c, W, H); };
  },
  taco(A, jt) {
    return (c, W, H) => { const p = this.p, n = 14, e = 5; p(c, jt, 0, 0, W, H); for (let j = -4; j * e < H + n; j++) for (let i = -1; i * n * 2 < W + n; i++) { const k = hash2(i, j, 3), t = this.tom(A[k * A.length | 0], (hash2(j, i, 5) - .5) * .06), u = this.tom(A[(k * 7 | 0) % A.length], (hash2(i, j, 9) - .5) * .06 - .05); for (let q = 0; q < n; q++) { const x = i * n * 2 + q, y = j * e + (q >> 1); p(c, t, x, y, 1, e - 1); p(c, this.tom(t, .11), x, y, 1, 1); if (q % 5 > 1) p(c, this.tom(t, -.06), x, y + 2, 1, 1); p(c, u, x + n, y + (n >> 1) - (q >> 1) * 2 + (q >> 1), 1, e - 1); p(c, this.tom(u, .09), x + n, y + (n >> 1) - (q >> 1), 1, 1); } } this.canto(c, W, H); };
  },
  // ---------- paredes ----------
  listra(a, b, w, rod, rod2, fio) { return (c, W, H) => { const p = this.p; p(c, a, 0, 0, W, H); for (let x = 0; x < W; x += w * 2) { p(c, b, x, 0, w, H); if (fio) { p(c, fio, x + w + (w >> 1), 0, 1, H); } p(c, this.tom(b, -.05), x, 0, 1, H); p(c, this.tom(b, -.05), x + w - 1, 0, 1, H); } this.fecha(c, W, H, rod, rod2); }; },
  estampa(a, L, cor, px, py, rod, rod2) { return (c, W, H) => { this.p(c, a, 0, 0, W, H); for (let j = 0; j * py < H; j++) for (let x = (j % 2) * (px >> 1) + 3; x < W; x += px) this.selo(c, L, cor, x, 7 + j * py, j % 2); this.fecha(c, W, H, rod, rod2); }; },
  // metade de baixo com ripas (ou azulejo), metade de cima com papel
  meia(a, b, fio, cx) {
    return (c, W, H) => { const p = this.p, h = 27, y = H - h, clara = parseInt(b.slice(1, 3), 16) > 214; p(c, a, 0, 0, W, H); if (cx) for (let j = 0; j < 2; j++) for (let x = (j % 2) * 12 + 5; x < W; x += 24) this.selo(c, ['..a..', '.aba.', 'ab.ba', '.aba.', '..a..'], { a: this.tom(cx, .28), b: cx }, x, 8 + j * 12);
      if (clara) for (let j = 0; j * 9 < h; j++) for (let x = 0; x < W; x += 12) { const t = this.tom(b, hash2(x, j, 4) * -.035); p(c, t, x, y + j * 9, 12, 9); p(c, this.tom(b, .6), x + 1, y + j * 9 + 1, 10, 1); p(c, fio, x, y + j * 9, 12, 1); p(c, fio, x + 11, y + j * 9, 1, 9); } else { p(c, b, 0, y, W, h); for (let x = 0; x < W; x += 9) { p(c, fio, x, y + 3, 1, h); p(c, this.tom(b, .13), x + 1, y + 3, 1, h); p(c, this.tom(b, -.06), x + 7, y + 3, 1, h); } }
      this.fecha(c, W, H, clara ? this.tom(fio, .1) : this.tom(b, -.12), this.tom(b, .22)); p(c, '#fff6e2', 0, y - 1, W, 2); p(c, this.tom(b, .3), 0, y + 1, W, 1); p(c, 'rgba(58,24,10,.18)', 0, y + 2, W, 1); };
  },
};
