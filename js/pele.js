'use strict';
// ============================================================
// pele.js — a cara de cada menu, pintada ponto por ponto no tamanho exato da janela (nada de ladrilho que se repete)
//   Cada ponto tem um material (RAMPA, do escuro ao claro), um tom e uma altura. A luz vem de cima e da esquerda, e o relevo
//   sai da diferença de altura entre vizinhos: é isso que dá volume à madeira, à telha, ao couro e à costura.
//   Menu novo de um lugar: uma linha em Pele.T (o que pintar e quanto passa para fora) e o desenho dele em Pele.F
//   As peças pequenas (papel, alfinete, aba, traço de lápis e de giz) são pintadas uma vez e viram variáveis de estilo (--pp-)
// ============================================================
const RAMPA = {
  vidro: ['#4f7c96', '#6b98ae', '#89b2c4', '#a6c8d6', '#bdd8e3', '#cfe4ec', '#def0f4', '#ecf7f9', '#fafeff'],
  perf: ['#6b5232', '#86683f', '#a3814f', '#bc9860', '#cba970', '#d7b880', '#e2c792', '#edd6a8'],
  aco: ['#141b24', '#1f2a36', '#2c3a48', '#3b4b5b', '#4c5f70', '#617688', '#7c92a3', '#a0b3c1', '#cfdce4'],
  xver: ['#7c1f1c', '#982a24', '#b2382e', '#c54639', '#d35646', '#de6a58', '#e88372', '#f2a596'],
  xmei: ['#b06a5c', '#c6806f', '#d89684', '#e4a897', '#ecb8a8', '#f2c6b8', '#f7d5c9', '#fbe4db'],
  xbr: ['#b9a994', '#cfc1ac', '#e0d5c2', '#ece3d3', '#f5eee1', '#faf5ea', '#fdfaf3', '#fffefa'],
  perigo: ['#6b4a08', '#936a0e', '#bb8b18', '#dba726', '#f0bd36', '#f9cd52', '#fddd7a', '#ffedaa'],
  viga: ['#2a150b', '#40200f', '#573017', '#6f4120', '#87542b', '#a06a38', '#b98048', '#d09a5e', '#e6b87e'],
  tabua: ['#8d5f35', '#a87545', '#bf8c58', '#d2a26b', '#deb27c', '#e8c18d', '#efcd9d', '#f6dab0', '#fce8c8'],
  cort: ['#7d5029', '#976536', '#ac7743', '#bc8650', '#c8935c', '#d2a06a', '#dcae7a', '#e8c092'],
  lousa: ['#122722', '#18332b', '#1f4036', '#264c40', '#2d584a', '#366555', '#437565', '#5a8a79', '#7da596'],
  papel: ['#b49a68', '#cab283', '#dcc89e', '#ebdab6', '#f5e8ca', '#fbf2da', '#fef8e8', '#fffdf6'],
  pauta: ['#8f97a0', '#a3adb4', '#b4c0c6', '#c2d0d4', '#ccdadd', '#d3e2e6', '#dceaec', '#e4f0f0'],
  margem: ['#a86a58', '#bd7c66', '#cf8f76', '#dd9f86', '#e6ab92', '#ecb59c', '#f2c2aa', '#f8d0ba'],
  verde: ['#5f8a34', '#7aa648', '#97bf60', '#b4d57c', '#c9e396', '#d8edab', '#e4f5bf', '#f0fbd4'],
  telha: ['#3f110c', '#5e1a12', '#82261a', '#a43424', '#c04630', '#d65c42', '#e87a5c', '#f7a184', '#ffc8ae'],
  telhaz: ['#10233c', '#193556', '#254b76', '#326295', '#417ab2', '#5692c9', '#74abdc', '#9cc7ec', '#c6e0f8'],
  couro: ['#1f0b06', '#33130b', '#4a1d11', '#612919', '#783623', '#8e452e', '#a4583d', '#bd7152', '#d8936f'],
  latao: ['#3a2106', '#5f3a0b', '#8a5a14', '#b47e22', '#d6a035', '#eec052', '#fbdc82', '#fff2bc', '#fffbe8'],
  linha: ['#6e4a28', '#94693c', '#b98d58', '#d8b07a', '#ecca98', '#f8dfb6', '#fff0d2', '#fffaec'],
  ferro: ['#12161c', '#232a34', '#38424e', '#505c6a', '#6c7a88', '#8b99a6', '#acb8c2', '#ced7dd', '#eef3f5'],
  celeiro: ['#3a0e0a', '#561610', '#742017', '#922c20', '#ab382a', '#c04a39', '#d3634f', '#e68570', '#f6ae9a'],
  branca: ['#8a7a62', '#a89878', '#c4b694', '#dacfb0', '#ebe2c8', '#f6efdc', '#fdf9ec', '#fffef8'],
  toldov: ['#123d20', '#1a5530', '#246e3f', '#2f884e', '#3e9f5d', '#55b471', '#78c98c', '#a4deae', '#ccf0d0'],
  toldob: ['#8f8268', '#b1a485', '#cdc2a4', '#e2d9c0', '#f0e9d6', '#f9f5e8', '#fefcf4', '#ffffff', '#ffffff'],
  banco: ['#0a1f1c', '#112e29', '#1a4039', '#24534a', '#30675c', '#417d70', '#5a9587', '#7eb1a4', '#aacfc4'],
  marm: ['#a9ada0', '#bfc3b5', '#d2d6c9', '#e1e4d9', '#ebeee4', '#f2f4ec', '#f8f9f3', '#fdfefa'],
  placa: ['#9aa39a', '#b4bcb0', '#cad1c4', '#dce1d5', '#e8ece2', '#f1f3ea', '#f9f6e2', '#fffbe2', '#fffdf0'],
  tijolo: ['#3a1610', '#562318', '#743323', '#91452f', '#a9563c', '#bd694c', '#cf8062', '#e19c7e', '#f2bca2'],
  massa: ['#4b382c', '#63493a', '#7a5d4b', '#927460', '#a88a75', '#bb9f8a', '#cbb29e', '#dac6b4', '#e8d8c8'],
  barro: ['#c59a66', '#d5ae7c', '#e2c092', '#ecd0a6', '#f4dfba', '#f9e8c9', '#fdf0d8', '#fff7e6'],
  fita: ['#4e0c10', '#6f1418', '#921f22', '#b32e2e', '#cc443e', '#e06456', '#f08c7a', '#fbb9a8'],
  giz: ['#8d9489', '#adb4a8', '#cbd0c4', '#e0e4d8', '#eff1e8', '#f8f9f2', '#fefef9', '#ffffff'],
  gizam: ['#8a6a18', '#b08a24', '#d2aa34', '#ebc648', '#f8d85e', '#fee67e', '#fff1a6', '#fff9d4'],
  gizro: ['#8f3a58', '#b2506f', '#cf6a88', '#e488a0', '#f2a6b8', '#fac2ce', '#ffdbe2', '#fff0f3'],
  feltro: ['#23262c', '#30343c', '#40454e', '#525862', '#676d77', '#7e848c', '#989da4', '#b4b8bd'],
  pino: ['#4a0a0c', '#7a1416', '#a82222', '#cf3630', '#ea5248', '#f97c6c', '#ffb0a2', '#ffe6de'],
  pinov: ['#0e3a18', '#175526', '#237536', '#339648', '#4db35e', '#78cc84', '#aee6b4', '#e2fae4'],
  correioa: ['#17304f', '#204068', '#2c5486', '#3b6ba4', '#4e82bd', '#6a9ad0', '#8fb6e0', '#b8d2ee'],
  sombra: ['#1a0c04', '#1a0c04', '#1a0c04', '#1a0c04', '#1a0c04', '#1a0c04', '#1a0c04', '#1a0c04'],
};
const Pele = {
  RN: Object.keys(RAMPA), RC: null, u: 1.5, d: 0, guarda: {}, F: {},
  // ---------- ruído: uma tabela só, lida com meio-termo entre os pontos ----------
  tab: null, tabela() { if (this.tab) return; const r = mulberry32(77), t = this.tab = new Float32Array(65536); for (let i = 0; i < 65536; i++) t[i] = r(); this.RC = {}; for (const k of this.RN) this.RC[k] = RAMPA[k].map(c => { const n = parseInt(c.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; }); this.graos(); },
  h(x, y) { return this.tab[((y & 255) << 8) | (x & 255)]; },
  n(x, y) { const X = Math.floor(x), Y = Math.floor(y); let a = x - X, b = y - Y; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); const t = this.tab, i = X & 255, j = X + 1 & 255, k = (Y & 255) << 8, l = (Y + 1 & 255) << 8, p = t[k | i], q = t[l | i]; return p + (t[k | j] - p) * a + (q + (t[l | j] - q) * a - p - (t[k | j] - p) * a) * b; },
  // grão de cortiça e de couro: cada célula tem um tom, e a divisa entre elas é funda. Um pedaço de 128 por 128 que emenda em si mesmo
  gc: null, gd: null, graos() {
    const N = 128, C = this.gc = new Float32Array(N * N), D = this.gd = new Float32Array(N * N), q = 4, M = N / q; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const cx = Math.floor(x / q), cy = Math.floor(y / q); let a = 99, b = 99, id = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const u = (cx + i + M) % M, v = (cy + j + M) % M, px = (cx + i + 0.15 + this.h(u + 40, v + 9) * 0.7) * q, py = (cy + j + 0.15 + this.h(u + 90, v + 70) * 0.7) * q, d = Math.hypot(x + 0.5 - px, y + 0.5 - py); if (d < a) { b = a; a = d; id = this.h(u + 11, v + 131); } else if (d < b) b = d; } C[y * N + x] = id; D[y * N + x] = Math.min(1, (b - a) / 1.6);
    }
  },
  // ---------- a prancha ----------
  nova(w, h) { return { w, h, r: new Uint8Array(w * h), t: new Float32Array(w * h), z: new Float32Array(w * h), a: new Uint8Array(w * h).fill(255) }; },
  id(k) { return this.RN.indexOf(k) + 1; },
  // caixa de pontos: f(x, y, i) decide; só dentro da prancha
  cx(g, x, y, w, h, f) { const x0 = Math.max(0, Math.round(x)), y0 = Math.max(0, Math.round(y)), x1 = Math.min(g.w, Math.round(x + w)), y1 = Math.min(g.h, Math.round(y + h)); for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) f(i, j, j * g.w + i); },
  // escurece o que já está pintado (sombra que cai de uma peça em outra)
  esc(g, x, y, w, h, f) { this.cx(g, x, y, w, h, (i, j, k) => { if (g.r[k]) g.t[k] -= f(i - x, j - y); }); },
  // sombra no chão, por fora da peça
  fora(g, x, y, w, h, a) { const s = this.id('sombra'); this.cx(g, x, y, w, h, (i, j, k) => { if (!g.r[k]) { g.r[k] = s; g.a[k] = a; } }); },
  pronta(g, c) {
    const { w, h, r, t, z, a } = g; c = c || document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), im = x.createImageData(w, h), o = im.data, R = this.RN.map(k => this.RC[k]);
    for (let j = 0, k = 0; j < h; j++) for (let i = 0; i < w; i++, k++) {
      if (!r[k]) continue; const q = z[k], e = i && r[k - 1] ? z[k - 1] : q, d = i < w - 1 && r[k + 1] ? z[k + 1] : q, c2 = j && r[k - w] ? z[k - w] : q, b = j < h - 1 && r[k + w] ? z[k + w] : q, L = R[r[k] - 1];
      let s = Math.round(t[k] + (d - e) * 0.75 + (b - c2) * 0.95); s = s < 0 ? 0 : s >= L.length ? L.length - 1 : s; const p = L[s], n = k * 4; o[n] = p[0]; o[n + 1] = p[1]; o[n + 2] = p[2]; o[n + 3] = a[k];
    } x.putImageData(im, 0, 0); return c;
  },
  // ---------- materiais ----------
  // madeira: o veio corre no comprido, abre em volta do nó, e a quina é arredondada
  pau(g, x, y, w, h, o) {
    o = o || {}; const v = o.v, id = this.id(o.r || 'viga'), t0 = o.t === undefined ? 4 : o.t, sd = o.s || 0, L = v ? h : w, A = v ? w : h, bv = o.b === undefined ? 2 : o.b, K = [], f = o.f || 1; for (let p = 20 + this.h(sd, 7) * 60; p < L; p += 110 + this.h(sd, Math.floor(p)) * 170) K.push([p, A * (0.25 + this.h(sd + 3, Math.floor(p)) * 0.5), 1 + this.h(sd + 5, Math.floor(p)) * 0.8]);
    this.cx(g, x, y, w, h, (i, j, k) => {
      const a = v ? j - y : i - x, c = v ? i - x : j - y; let q = c * 0.36 + this.n(a * 0.011 + sd, c * 0.07 + sd) * 3, no = 0; for (const n of K) { const da = (a - n[0]) / (9 * n[2]), dc = (c - n[1]) / (3.4 * n[2]), d = da * da + dc * dc; if (d < 6) { q += (c > n[1] ? 1 : -1) * 1.7 * Math.exp(-d); if (d < 0.32) no = 1 + (d < 0.1 ? 1 : 0); } }
      const fr = q - Math.floor(q), li = fr < 0.2 && this.n(a * 0.05 + sd * 7, Math.floor(q) * 5.3) > 0.32 ? 1 : 0, e = Math.min(c, A - 1 - c), m = Math.min(a, L - 1 - a); let t = t0 + (this.n(a * 0.02 + sd * 3, c * 0.3) - 0.5) * 1.8 * f + (this.n(a * 0.07 + sd, c * 1.1) - 0.5) * 0.8 * f - li * 0.8 * f; if (no) t -= no * 0.8 * f;
      g.r[k] = id; g.t[k] = t; g.a[k] = 255; g.z[k] = (o.z || 0) + (e < bv ? -(bv - e) * (bv - e) * 0.32 : 0) + (o.p && m < 2 ? -(2 - m) * 0.7 : 0) - li * 0.12;
    });
  },
  // tampa redonda: prego, parafuso, rebite. fd: fenda
  bola(g, x, y, r, k, t, fd) { this.cx(g, x - r - 1, y - r - 1, r * 2 + 4, r * 2 + 4, (i, j, n) => { const dx = i + 0.5 - x, dy = j + 0.5 - y, d = Math.hypot(dx, dy); if (d > r) { if (g.r[n] && Math.hypot(dx - 1, dy - 1.3) < r + 0.3) g.t[n] -= 1.6; return; } g.r[n] = this.id(k); g.a[n] = 255; g.z[n] = 0; const q = Math.sqrt(Math.max(0, 1 - d * d / (r * r))); g.t[n] = (t || 4) + (-dx * 0.62 - dy * 0.85) / r * 2.6 * (0.55 + 0.45 * d / r) + (q > 0.8 ? 0.5 : 0) - (fd && Math.abs(dx + dy) < 0.8 ? 2 : 0); }); },
  cortica(g, x, y, w, h) { const id = this.id('cort'), N = 128; this.cx(g, x, y, w, h, (i, j, k) => { const q = (j % N) * N + i % N, q2 = ((j >> 1) + 37) % N * N + ((i >> 1) + 53) % N, id2 = this.gc[q], b = this.gd[q]; g.r[k] = id; g.a[k] = 255; g.t[k] = 4.3 + (this.n(i * 0.012, j * 0.02) - 0.5) * 0.7 + (id2 - 0.5) * 1.25 + (this.gc[q2] - 0.5) * 0.5 - (id2 > 0.972 ? 1.7 : 0); g.z[k] = b * 0.3; }); },
  // a moldura faz sombra no que está dentro dela
  dentro(g, x, y, w, h, f) { f = f || 1; const p = 9 * f, q = 6 * f; this.esc(g, x, y, w, p, (i, j) => (1 - j / p) * (1 - j / p) * 2.6); this.esc(g, x, y, q, h, (i, j) => (1 - i / q) * (1 - i / q) * 2); this.esc(g, x, y + h - 3, w, 3, () => -0.5); },
  // moldura de quatro vigas: as de cima e de baixo passam por cima das do lado, com cavilha nas emendas
  moldura(g, x, y, w, h, e, o) {
    o = o || {}; const r = o.r || 'viga', t = o.t === undefined ? 4.4 : o.t, s = o.s || 5; this.pau(g, x, y + e - 2, e, h - e * 2 + 4, { v: 1, r, t: t - 0.3, s: s + 1, b: 3 }); this.pau(g, x + w - e, y + e - 2, e, h - e * 2 + 4, { v: 1, r, t: t - 0.5, s: s + 2, b: 3 });
    for (const [yy, k] of [[y, 3], [y + h - e, 4]]) { this.pau(g, x, yy, w, e, { r, t: t + (k === 3 ? 0.25 : -0.1), s: s + k, b: 3, p: 1 }); } this.esc(g, x + 1, y + e, e - 2, 4, (i, j) => 1.8 - j * 0.45); this.esc(g, x + w - e + 1, y + e, e - 2, 4, (i, j) => 1.8 - j * 0.45); this.contorno(g, x, y, w, h, 2);
    if (o.pg !== 0) for (const px of [x + e / 2, x + w - e / 2]) for (const py of [y + e / 2, y + h - e / 2]) this.bola(g, px, py, o.pg || 2.6, o.pm || 'ferro', 5, 1);
  },
  contorno(g, x, y, w, h, n) { x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); this.cx(g, x, y, w, h, (i, j, k) => { const e = Math.min(i - x, j - y, x + w - 1 - i, y + h - 1 - j); if (e < 1) { g.t[k] = 0; g.z[k] = 0; } }); for (const [i, j] of [[x, y], [x + w - 1, y], [x, y + h - 1], [x + w - 1, y + h - 1]]) if (i >= 0 && j >= 0 && i < g.w && j < g.h) g.r[j * g.w + i] = 0; },
  // telhado: telhas redondas em duas fileiras, cada uma com o seu tom, e a sombra que ele faz embaixo
  telhado(g, x, y, w, rp, fl) {
    const T = 17, A = 12, id = this.id(rp), n = Math.ceil(w / T) + 1; fl = fl || 2; this.cx(g, x + 3, y + 3, w - 6, 3, (i, j, k) => { g.r[k] = this.id('viga'); g.t[k] = 2; g.a[k] = 255; });
    for (let f = 0; f < fl; f++) { const oy = y + 3 + f * (A - 4), of = f % 2 ? 0 : -Math.round(T / 2); for (let c = 0; c <= n; c++) { const x0 = Math.round(x + of + c * T), tt = 4.3 + (this.h(c + f * 31, 60) - 0.5) * 1.1; this.cx(g, Math.max(x, x0), oy, Math.min(x0 + T, x + w) - Math.max(x, x0), A, (i, j, k) => { const p = i - x0, u = (p + 0.5) / T * 2 - 1, v = j - oy, m = Math.min(p, T - 1 - p), fim = A - 1 - (m === 0 ? 4 : m === 1 ? 2 : m < 4 ? 1 : 0); if (v > fim) return; const bd = v === fim || (m === 0 && v > 1); g.r[k] = id; g.a[k] = 255; g.z[k] = 0; g.t[k] = bd ? (v === fim ? 0.7 : 1.5) : tt + (p < 5 ? 0.6 : p < 8 ? 0.2 : p > T - 5 ? -1.6 : p > T - 8 ? -0.7 : -0.2) + (p === 3 && v > 2 && v < A - 4 ? 1.8 : p === 4 && v > 2 && v < A - 5 ? 0.9 : 0) + (v === fim - 1 ? 0.9 : v === fim - 2 ? 0.3 : 0) - (f ? (v < 2 ? 2 : v < 3 ? 1 : 0) : v < 4 ? 1.4 : 0); }); } }
    // cumeeira
    this.cx(g, x, y, w, 5, (i, j, k) => { const v = j - y, m = (i - x) % 26; g.r[k] = id; g.a[k] = 255; g.z[k] = 0; g.t[k] = (v === 0 || v === 4 ? 0.4 : [0, 7, 5.6, 4][v]) + (this.h(Math.floor((i - x) / 26), 5) - 0.5) - (m === 0 ? 2.6 : m === 1 ? -0.8 : 0); });
    return 3 + (fl - 1) * (A - 4) + A;
  },
  // tábuas claras deitadas, com emenda desencontrada, vão escuro e dois pregos em cada ponta
  tabuado(g, x, y, w, h, al, o) {
    o = o || {}; let s = o.s || 0; for (let yy = y, l = 0; yy < y + h; yy += al, l++) { let xx = x - Math.round(this.h(l, 200 + s) * 110); for (let c = 0; xx < x + w; c++) { const cw = 150 + Math.round(this.h(l * 7 + c, 210 + s) * 120), x0 = Math.max(x, xx), x1 = Math.min(x + w, xx + cw), a = Math.min(al, y + h - yy); if (x1 > x0) { this.pau(g, x0, yy, x1 - x0, a, { r: o.r || 'tabua', t: (o.t || 5) + (this.h(l * 3 + c, 220 + s) - 0.5) * 0.8, s: l * 13 + c * 5 + s, b: 1, f: o.f || 0.6 }); this.esc(g, x0, yy + a - 1, x1 - x0, 1, () => 2.2); this.esc(g, x0, yy, x1 - x0, 1, () => -0.7); if (xx + cw < x + w) { this.esc(g, x1 - 1, yy, 1, a, () => 2.2); for (const py of [yy + a * 0.28, yy + a * 0.72]) for (const px of [x1 - 5, x1 + 4]) this.furo(g, px, py); } } xx += cw; } }
  },
  furo(g, x, y) { x = Math.round(x); y = Math.round(y); this.esc(g, x, y, 2, 2, (i, j) => i + j === 0 ? 3.4 : 2.4); this.esc(g, x + 1, y + 2, 2, 1, () => -0.8); },
};
// ---------- os menus ----------
// g: prancha · m: medidas em pontos (w e h da janela, l e c quanto sobra à esquerda e em cima, e grossura da moldura, cab altura do título, u quantos pontos de tela vale um ponto)
Object.assign(Pele.F, {
  mural(g, m, o) {
    o = o || {}; const P = Pele, { l, c, w, h, e } = m, rp = o.rp || 'telha'; P.cortica(g, l + e - 1, c + e - 1, w - e * 2 + 2, h - e * 2 + 2); for (let i = 0; i < 22; i++) P.furo(g, l + e + 6 + P.h(i, 300) * (w - e * 2 - 12), c + e + 16 + P.h(i, 301) * (h - e * 2 - 24)); P.moldura(g, l, c, w, h, e, { s: 5 }); P.aba(g, m, rp);
  },
  muralz(g, m) { this.mural(g, m, { rp: 'telhaz' }); },
  // lousa: ardósia com o pó do giz que foi apagado, e o apoio com giz e apagador
  lousa(g, m) {
    const P = Pele, { l, c, w, h, e } = m, id = P.id('lousa'); P.cx(g, l + e - 1, c + e - 1, w - e * 2 + 2, h - e * 2 + 2, (i, j, k) => { const a = i - l, b = j - c, q = P.n(a * 0.008 + 3, b * 0.014 + 8), v = P.n((a + b * 0.5) * 0.007 + 9, (b - a * 0.28) * 0.075 + 40), pe = Math.max(0, 1 - (c + h - e - j) / 46); g.r[k] = id; g.a[k] = 255; g.t[k] = 2.75 + (q - 0.5) * 1.1 + Math.max(0, v - 0.45) * 2.1 + pe * 0.9 + P.po(i, j) * 0.95; });
    P.moldura(g, l, c, w, h, e, { s: 21, t: 4.8 }); P.dentro(g, l + e, c + e, w - e * 2, h - e * 2, 1);
    const x = l + w - e - 118, y = c + h - e - 1; P.pau(g, x - 8, y, 112, 6, { t: 6, s: 60, b: 1 }); P.esc(g, x - 8, y + 6, 114, 4, (i, j) => 2.4 - j * 0.6); P.apagador(g, x + 70, y - 7); P.toco(g, x, y - 4, 26, 'giz'); P.toco(g, x + 32, y - 4, 17, 'gizam'); P.toco(g, x + 53, y - 4, 11, 'gizro');
  },
  // caderno: capa de couro costurado, miolo de folhas, a página que curva até a cola, a fita marcadora
  caderno(g, m) {
    const P = Pele, { l, c, w, h, e, u } = m, pp = P.id('papel'), pt = P.id('pauta'), mg = P.id('margem'), cx = l + w / 2, L = Math.round(30 / u * 1000) / 1000; P.couro(g, l, c, w, h);
    const x = l + e - 3, y = c + e - 3, W = w - e * 2 + 6, H = h - e * 2 + 6; for (let f = 3; f >= 0; f--) P.cx(g, x - f, y + (f ? 1 : 0), W + f * 2, H + f, (i, j, k) => { g.r[k] = pp; g.z[k] = 0; g.t[k] = f % 2 ? 1.6 : 3.4; }); // as folhas de baixo aparecem na beirada
    P.esc(g, x - 5, y + H + 4, W + 10, 3, (i, j) => 1.6 - j * 0.5); P.cx(g, x, y, W, H, (i, j, k) => {
      const d = i + 0.5 - cx, a = Math.abs(d), b = j - y; let t = 5.35 + P.fibra(i, j); t -= d < 0 ? (a < 34 ? Math.pow(1 - a / 34, 1.7) * 4.6 : 0) : a < 17 ? Math.pow(1 - a / 17, 1.2) * 4.2 : a < 34 ? -Math.sin((a - 17) / 17 * Math.PI) * 0.7 : 0; if (a < 1) t = 0.4; // a folha da esquerda desce para a dobra e escurece; a da direita nasce da sombra e pega luz
      const on = Math.round(a < 34 ? Math.pow(1 - a / 34, 2) * 5 : 0), q = b - m.cab - on, ln = q > 4 && Math.round(Math.round(q / L) * L) === q; g.r[k] = ln && a > 3 ? pt : pp; if (Math.abs(i - (x + 9)) < 0.6 || Math.abs(i - (x + W - 10)) < 0.6) g.r[k] = mg; g.t[k] = t; g.z[k] = 0; g.a[k] = 255;
    }); P.cx(g, x, y, W, H, (i, j, k) => { if (i === x || j === y) g.t[k] += 1; else if (i === x + W - 1 || j === y + H - 1) g.t[k] -= 1.6; });
    for (let q = y + 14; q < y + H - 12; q += 40) { P.cx(g, cx - 1, q, 2, 9, (i, j, k) => { g.r[k] = P.id('linha'); g.t[k] = i < cx ? 5 : 3; }); }
    P.fita(g, cx + 3, c + 2, 7, h + 5);
  },
  // a capa do caderno, que abre: couro, filete dourado e a flor do ipê gravada
  capa(g, m) {
    const P = Pele, { l, c, w, h } = m, id = P.id('latao'); P.couro(g, l, c, w, h); P.esc(g, l, c, 9, h, i => (1 - i / 9) * 2.4); for (const [q, t] of [[15, 4.4], [18, 3.4]]) P.cx(g, l + q, c + q, w - q * 2, h - q * 2, (i, j, k) => { const a = i - l - q, b = j - c - q, A = w - q * 2 - 1 - a, B = h - q * 2 - 1 - b; if (Math.min(a, b, A, B) || (Math.min(a, A) < 7 && Math.min(b, B) < 7)) return; g.r[k] = id; g.z[k] = 0; g.t[k] = t + (a === 0 || b === 0 ? -0.8 : 0.9); });
    for (const [x, y] of [[l + 21, c + 21], [l + w - 22, c + 21], [l + 21, c + h - 22], [l + w - 22, c + h - 22]]) P.bola(g, x, y, 1.6, 'latao', 4.6); const x = l + w / 2, y = c + h * 0.66; for (let f = 0; f < 5; f++) { const a = f / 5 * Math.PI * 2 - Math.PI / 2; P.bola(g, x + Math.cos(a) * 7, y + Math.sin(a) * 7, 4.6, 'latao', 4); } P.bola(g, x, y, 3, 'latao', 5.6);
  },
  // celeiro: tábuas vermelhas, friso branco e os cantos em xis
  celeiro(g, m) {
    const P = Pele, { l, c, w, h, e } = m; P.tabuado(g, l + e - 1, c + e - 1, w - e * 2 + 2, h - e * 2 + 2, 21, { s: 3 });
    const f = (x, y, W, H, v) => { P.pau(g, x, y, W, H, { v, r: 'celeiro', t: 4.3, s: x + y, b: 1 }); const N = v ? H : W; for (let q = 34; q < N - 20; q += 34) v ? P.esc(g, x, y + q, W, 1, () => 2.4) : P.esc(g, x + q, y, 1, H, () => 2.4); }; f(l, c + e, e, h - e * 2, 1); f(l + w - e, c + e, e, h - e * 2, 1); f(l, c, w, e); f(l, c + h - e, w, e);
    P.friso(g, l + e - 3, c + e - 3, w - e * 2 + 6, h - e * 2 + 6, 3, 'branca'); P.contorno(g, l, c, w, h); P.dentro(g, l + e, c + e, w - e * 2, h - e * 2, 1);
    for (const [x, y] of [[l, c], [l + w - 24, c], [l, c + h - 24], [l + w - 24, c + h - 24]]) P.xis(g, x, y, 24);
  },
  banca(g, m) { const P = Pele, { l, c, w, h, e } = m; P.tabuado(g, l + e - 1, c + e - 1, w - e * 2 + 2, h - e * 2 + 2, 21, { s: 9 }); P.moldura(g, l, c, w, h, e, { s: 31, t: 4.9 }); P.dentro(g, l + e, c + e, w - e * 2, h - e * 2, 1); P.toldo(g, 0, 0, g.w, Math.round(36 / m.u)); },
  placa(g, m) { const P = Pele, { l, c, w, h, e } = m; P.tabuado(g, l + e - 1, c + e - 1, w - e * 2 + 2, h - e * 2 + 2, 21, { s: 17 }); P.moldura(g, l, c, w, h, e, { s: 41, t: 4.4 }); P.dentro(g, l + e, c + e, w - e * 2, h - e * 2, 1); },
  fabrica(g, m) { const P = Pele, { l, c, w, h, e } = m; P.tabuado(g, l + e - 1, c + e - 1, w - e * 2 + 2, h - e * 2 + 2, 21, { s: 27 }); P.moldura(g, l, c, w, h, e, { s: 51, t: 3.9, pg: 0 }); P.dentro(g, l + e, c + e, w - e * 2, h - e * 2, 1); for (const [x, y, a, b] of [[l, c, 1, 1], [l + w, c, -1, 1], [l, c + h, 1, -1], [l + w, c + h, -1, -1]]) P.chapa(g, x, y, a, b, 26, e); },
  // banco: madeira verde laqueada, filete de latão e mármore
  banco(g, m) {
    const P = Pele, { l, c, w, h, e } = m, id = P.id('marm'); P.cx(g, l + e - 1, c + e - 1, w - e * 2 + 2, h - e * 2 + 2, (i, j, k) => { const q = P.n((i + j * 0.7) * 0.0045 + 5, (j - i * 0.42) * 0.021 + 5) + P.n(i * 0.045, j * 0.05) * 0.16 + P.n(i * 0.014 + 60, j * 0.014) * 0.2, so = P.n(i * 0.012 + 90, j * 0.018 + 20), v = Math.abs(q - 0.72) + (so < 0.42 ? 1 : 0), v2 = Math.abs(q - 0.86) + (so > 0.62 ? 1 : 0); g.r[k] = id; g.a[k] = 255; g.t[k] = 5 - (v < 0.02 ? 0.9 - v * 30 : 0) - (v < 0.003 ? 0.7 : 0) - (v2 < 0.0024 ? 0.9 : 0) + P.po(i, j) * 0.35; });
    P.moldura(g, l, c, w, h, e, { r: 'banco', t: 3.6, s: 71, pg: 0 }); P.friso(g, l + 4, c + 4, w - 8, h - 8, 2, 'latao'); P.dentro(g, l + e, c + e, w - e * 2, h - e * 2, 0.9); for (const x of [l + e / 2, l + w - e / 2]) for (const y of [c + e / 2, c + h - e / 2]) { P.bola(g, x, y, 4.4, 'latao', 4.6); P.bola(g, x, y, 1.6, 'latao', 6); }
  },
  // outdoor: chapa clara, moldura de ferro e as lâmpadas acesas em cima
  outdoor(g, m) {
    const P = Pele, { l, c, w, h, e } = m, id = P.id('placa'); P.cx(g, l + e - 1, c + e - 1, w - e * 2 + 2, h - e * 2 + 2, (i, j, k) => { g.r[k] = id; g.a[k] = 255; g.t[k] = 4.35 + (P.n(i * 0.06, j * 0.9) - 0.5) * 0.3; });
    for (const [x, y, W, H, v] of [[l, c + e, e, h - e * 2, 1], [l + w - e, c + e, e, h - e * 2, 1], [l, c, w, e, 0], [l, c + h - e, w, e, 0]]) P.cx(g, x, y, W, H, (i, j, k) => { const a = v ? j - y : i - x, b = v ? i - x : j - y, E = Math.min(b, e - 1 - b); g.r[k] = P.id('ferro'); g.a[k] = 255; g.t[k] = 4.5 + (P.n(a * 0.03, b * 1.6 + v * 30) - 0.5) * 1.1; g.z[k] = E < 3 ? -(3 - E) * 0.55 : 0; });
    P.contorno(g, l, c, w, h); P.dentro(g, l + e, c + e, w - e * 2, h - e * 2, 1); const n = Math.max(2, Math.round(w / 180)); for (let q = 0; q < n; q++) { const x = Math.round(l + w * (q + 0.5) / n); P.lampada(g, x, 0, c + e, w / n * 0.62, h); } for (const x of [l + e / 2, l + w / 2, l + w - e / 2]) for (const y of [c + e / 2, c + h - e / 2]) P.bola(g, x, y, 2.6, 'ferro', 6, 1);
  },
  // forno: parede de tijolo assentado, com o barro liso por dentro
  forno(g, m) {
    const P = Pele, { l, c, w, h, e } = m, H = Math.max(m.cab, e + 4), bi = P.id('barro'); P.tijolos(g, l, c, w, h); P.cx(g, l + e, c + H, w - e * 2, h - H - e, (i, j, k) => { g.r[k] = bi; g.z[k] = 0; g.t[k] = 4.9 + P.fibra(i, j) - P.beira(Math.min(i - l - e, l + w - e - 1 - i, c + h - e - 1 - j), 40); }); P.friso(g, l + e - 2, c + H - 2, w - e * 2 + 4, h - H - e + 4, 2, 'tijolo', 1); P.dentro(g, l + e, c + H, w - e * 2, h - H - e, 1.1); P.contorno(g, l, c, w, h);
  },
  // vagão do Trem Bão: teto de lata, tábuas vermelhas de pé, filete de latão e as rodas aparecendo embaixo
  vagao(g, m) {
    const P = Pele, { l, c, w, h, e } = m, F = P.id('aco'), R = Math.round(11 / m.u); for (const q of [0.13, 0.2, 0.8, 0.87]) { const x = Math.round(l + w * q), y = c + h - 2; P.bola(g, x, y, R, 'aco', 3); P.bola(g, x, y, R - 3, 'celeiro', 4); P.bola(g, x, y, 2.4, 'latao', 5); }
    P.tabuado(g, l + e - 1, c + e - 1, w - e * 2 + 2, h - e * 2 + 2, 21, { s: 61 }); const f = (x, y, W, H, v) => { P.pau(g, x, y, W, H, { v: 1, r: 'celeiro', t: 4.1, s: x + y + 9, b: 0 }); if (!v) for (let q = 12; q < W - 4; q += 12) { P.esc(g, x + q, y, 1, H, () => 2.2); P.esc(g, x + q + 1, y, 1, H, () => -0.8); } }; f(l, c, w, e); f(l, c + h - e, w, e); f(l, c + e, e, h - e * 2, 1); f(l + w - e, c + e, e, h - e * 2, 1);
    P.friso(g, l + e - 3, c + e - 3, w - e * 2 + 6, h - e * 2 + 6, 3, 'latao'); P.contorno(g, l, c, w, h); P.dentro(g, l + e, c + e, w - e * 2, h - e * 2, 1); for (const x of [l, l + w - 1]) for (const y of [c + e + 2, c + h - 1]) P.canto(g, x, y, x === l ? 1 : -1, -1, 13);
    const H = c + 4; P.cx(g, 0, 0, g.w, H, (i, j, k) => { const b = Math.min(i, g.w - 1 - i), sobe = b < 22 ? Math.round((22 - b) * (22 - b) * 0.011) : 0, v = j - sobe; if (v < 0) return; const ri = i % 46, d = H - 1 - j; g.r[k] = F; g.a[k] = 255; g.z[k] = 0; g.t[k] = v === 0 ? 0.6 : d === 0 ? 0.8 : d === 1 ? 2.4 : 6.6 - (v / H) * 3.4 + (v === 2 ? 1 : 0) + (ri === 0 ? -1.8 : ri === 1 ? 1.2 : 0) + (P.n(i * 0.05, j * 0.4) - 0.5) * 0.9; }); P.esc(g, l, H, w, 6, (i, j) => 2.4 - j * 0.4);
  },
  // quiosque do Nando: toldo azul e balcão de vidro com as prateleiras acesas
  quiosque(g, m) {
    const P = Pele, { l, c, w, h, e } = m, V = P.id('vidro'), A = P.id('aco'); P.cx(g, l + e - 1, c + e - 1, w - e * 2 + 2, h - e * 2 + 2, (i, j, k) => { const a = i - l, b = j - c, d = (a + b * 0.9) % 210, d2 = (a + b * 0.9 + 60) % 330; g.r[k] = V; g.a[k] = 255; g.z[k] = 0; g.t[k] = 4.5 + (1 - b / h) * 0.9 + (d < 26 ? 0.9 : d > 30 && d < 36 ? 0.9 : 0) + (d2 < 12 ? 0.7 : 0) + P.po(i, j) * 0.5; });
    for (const [x, y, W, H, v] of [[l, c + e, e, h - e * 2, 1], [l + w - e, c + e, e, h - e * 2, 1], [l, c, w, e, 0], [l, c + h - e, w, e, 0]]) P.cx(g, x, y, W, H, (i, j, k) => { const a = v ? j - y : i - x, b = v ? i - x : j - y, E = Math.min(b, e - 1 - b); g.r[k] = A; g.a[k] = 255; g.t[k] = 5.4 + (P.n(a * 0.02, b * 1.8 + v * 40) - 0.5) * 1.2 + (b === Math.floor(e / 2) ? 1 : 0); g.z[k] = E < 3 ? -(3 - E) * 0.6 : 0; });
    P.friso(g, l + e - 2, c + e - 2, w - e * 2 + 4, h - e * 2 + 4, 2, 'telhaz', 1); P.contorno(g, l, c, w, h); P.dentro(g, l + e, c + e, w - e * 2, h - e * 2, 0.8); for (const x of [l + e / 2, l + w - e / 2]) P.bola(g, x, c + h - e / 2, 2.4, 'aco', 6.4, 1); P.toldo(g, 0, 0, g.w, Math.round(33 / m.u), 'telhaz');
  },
  // garagem: a porta de aço enrolada em cima, a faixa amarela e preta, e o painel furado das ferramentas
  oficina(g, m) {
    const P = Pele, { l, c, w, h, e } = m, H = Math.max(m.cab, e + 20) + Math.round(8 / m.u), A = P.id('aco'), F = P.id('perf'), Y = P.id('perigo'); P.cx(g, l + e - 1, c + H, w - e * 2 + 2, h - H - e + 1, (i, j, k) => { g.r[k] = F; g.a[k] = 255; g.z[k] = 0; g.t[k] = 5 + (P.n(i * 0.05, j * 0.05) - 0.5) * 0.7 + (P.h(i, j) - 0.5) * 0.5; });
    for (let y = c + H + 11; y < c + h - e - 3; y += 13) for (let x = l + e + 8; x < l + w - e - 3; x += 13) P.furo(g, x, y);
    for (const [x, y, W, U, v] of [[l, c, e, h, 1], [l + w - e, c, e, h, 1], [l, c + h - e, w, e, 0]]) P.cx(g, x, y, W, U, (i, j, k) => { const a = v ? j - y : i - x, b = v ? i - x : j - y, E = Math.min(b, e - 1 - b); g.r[k] = A; g.a[k] = 255; g.t[k] = 4 + (P.n(a * 0.03, b * 1.6 + v * 30) - 0.5) * 1.2; g.z[k] = E < 3 ? -(3 - E) * 0.55 : 0; });
    P.cx(g, l + 3, c + 1, w - 6, H - 8, (i, j, k) => { const b = (j - c) % 9; g.r[k] = A; g.a[k] = 255; g.z[k] = 0; g.t[k] = [5.4, 4.6, 3.9, 3.5, 3.2, 2.9, 2.5, 1.5, 0.7][b] + (P.n(i * 0.012, Math.floor((j - c) / 9) * 7) - 0.5) * 0.9; }); P.cx(g, l + 3, c + H - 7, w - 6, 7, (i, j, k) => { const b = j - c - H + 7, d = (i + b) % 18; g.r[k] = d < 9 ? Y : A; g.a[k] = 255; g.z[k] = 0; g.t[k] = (d < 9 ? 4.6 : 1.4) + (b === 0 ? 1.4 : b === 6 ? -2.4 : b === 5 ? -1 : 0) + (P.n(i * 0.1, b) - 0.5) * 0.8; });
    P.contorno(g, l, c, w, h); P.dentro(g, l + e, c + H, w - e * 2, h - H - e, 1.1); for (const x of [l + e / 2, l + w - e / 2]) for (const y of [c + H + 14, c + h - e / 2]) P.bola(g, x, y, 2.6, 'aco', 6.4, 1);
  },
  // cardápio da Dona Zefa: papel preso na prancheta, em cima da toalha xadrez
  cardapio(g, m) {
    const P = Pele, { l, c, w, h, e } = m, T = 13, X = [P.id('xbr'), P.id('xmei'), P.id('xver')], pa = P.id('papel'), x0 = l + e - 1, y0 = c + e - 2, W = w - e * 2 + 2, H = h - e * 2 + 4; P.cx(g, l, c, w, h, (i, j, k) => { const a = Math.floor((i - l) / T) & 1, b = Math.floor((j - c) / T) & 1; g.r[k] = X[a + b]; g.a[k] = 255; g.z[k] = 0; g.t[k] = 4.4 + ((i + j) & 1 ? 0.35 : -0.35) + ((i - l) % T === 0 || (j - c) % T === 0 ? -0.7 : 0) + (P.n(i * 0.03, j * 0.03) - 0.5) * 1.3; });
    P.contorno(g, l, c, w, h); P.esc(g, x0 + 3, y0 + 4, W, H, (i, j) => i > W - 4 || j > H - 5 ? 1.7 : 0); P.cx(g, x0, y0, W, H, (i, j, k) => { const E = Math.min(i - x0, j - y0, x0 + W - 1 - i, y0 + H - 1 - j); g.r[k] = pa; g.a[k] = 255; g.z[k] = 0; g.t[k] = 5 + P.fibra(i, j) - P.beira(E, 26) - (E === 0 ? 2.2 : 0); });
    const n = 58, cx = Math.round(l + w / 2); P.esc(g, cx - n / 2 + 2, y0 + 6, n, 5, () => 1.4); P.cx(g, cx - n / 2, y0 - 3, n, 10, (i, j, k) => { const a = i - cx + n / 2, b = j - y0 + 3, E = Math.min(a, n - 1 - a, b, 9 - b); if (E === 0 && (a < 1 || a > n - 2) && (b < 1 || b > 8)) return; g.r[k] = P.id('latao'); g.a[k] = 255; g.z[k] = 0; g.t[k] = E === 0 ? 0.7 : 6.2 - b * 0.42 + (P.n(a * 0.08, b) - 0.5); }); P.bola(g, cx - 18, y0 + 2, 2, 'latao', 6, 1); P.bola(g, cx + 18, y0 + 2, 2, 'latao', 6, 1);
  },
  // bancada de flores: tábuas de trabalho, a folha de papel pardo estendida, o rolo dela em cima e o carretel de fita
  bancada(g, m) {
    const P = Pele, { l, c, w, h, e, u } = m; P.tinta('kraft', '#cfa066'); P.tabuado(g, l + e - 1, c + e - 1, w - e * 2 + 2, h - e * 2 + 2, 27, { s: 63, r: 'viga', t: 5.2, f: 0.8 }); P.moldura(g, l, c, w, h, e, { s: 71, t: 4.2 }); P.dentro(g, l + e, c + e, w - e * 2, h - e * 2, 1);
    const kr = P.id('kraft'), pw = Math.round(232 / u), x0 = Math.round(l + w - e - pw - 12 / u), y0 = Math.round(c + e + 6 / u), H = h - e * 2 - Math.round(16 / u), bo = i => Math.round((P.n(i * 0.16, 7.7) - 0.5) * 3); P.esc(g, x0 + 3, y0 + 8, pw, H - 2, () => 2);
    P.cx(g, x0, y0 + 4, pw, H, (i, j, k) => { const a = i - x0, b = j - y0 - 4; if (b > H - 5 + bo(i)) return; const E = Math.min(a, pw - 1 - a); g.r[k] = kr; g.a[k] = 255; g.z[k] = 0; g.t[k] = 5 + P.fibra(i, j) * 1.5 + (P.n(i * 0.02, j * 0.05) - 0.5) * 1.2 - (E === 0 ? 1.8 : 0) - (b > H - 7 + bo(i) ? 1.2 : 0) + (a % 9 === 4 ? 0.22 : 0); });
    P.esc(g, x0, y0 + 12, pw, 5, (i, j) => 2 - j * 0.4); P.cx(g, x0 - 5, y0 - 1, pw + 10, 13, (i, j, k) => { const a = i - x0 + 5, b = j - y0 + 1, N = pw + 10, t = a < 5 || a > N - 6; if (t && (b < 3 || b > 9)) return; g.r[k] = t ? P.id('viga') : kr; g.a[k] = 255; g.z[k] = 0; g.t[k] = [2.6, 5.4, 7, 7.2, 6.4, 5.6, 5, 4.4, 3.8, 3.2, 2.6, 1.8, 0.8][b] + (P.n(a * 0.05, b * 0.8) - 0.5) * 0.9 - (t ? 0.6 : 0); });
    const X = l + e + 15, Y = c + h - e - 13, ft = P.id('fita'); P.cx(g, X - 9, Y - 8, 20, 17, (i, j, k) => { const a = i - X, b = j - Y; if (Math.abs(b) > 5 ? Math.abs(a) > 8 : Math.abs(a) > 6) return; const ta = Math.abs(b) > 5; g.r[k] = ta ? P.id('tabua') : ft; g.a[k] = 255; g.z[k] = 0; g.t[k] = (ta ? (b < 0 ? 6 : 4) : 4.4 + (b % 2 ? 0.8 : -0.8)) - a * 0.22; }); P.cx(g, X + 6, Y + 2, 40, 7, (i, j, k) => { const a = i - X - 6, y = Math.round(2.4 + Math.sin(a * 0.24) * 2.2); if (j - Y - 2 !== y && j - Y - 3 !== y) return; g.r[k] = ft; g.a[k] = 255; g.t[k] = j - Y - 2 === y ? 5.4 : 3; });
  },
  // mesa de desenho da prefeitura: a planta azul da cidade, com a grade, a margem dupla e a rosa dos ventos a traço branco
  planta(g, m) {
    const P = Pele, { l, c, w, h, e } = m; P.tinta('azulp', '#2f679c'); const az = P.id('azulp'), x0 = l + e - 1, y0 = c + e - 1, W = w - e * 2 + 2, H = h - e * 2 + 2, G = 9, tr = (k, v) => { g.t[k] += v; };
    P.cx(g, x0, y0, W, H, (i, j, k) => { const a = i - x0, b = j - y0, E = Math.min(a, b, W - 1 - a, H - 1 - b), fo = Math.min(Math.abs(a - W * 0.333), Math.abs(a - W * 0.666)); g.r[k] = az; g.a[k] = 255; g.z[k] = 0; g.t[k] = 3.1 + P.fibra(i, j) * 0.8 + (P.n(i * 0.012 + 4, j * 0.016) - 0.5) * 1.2 + (a % G === 4 || b % G === 4 ? 0.62 : 0) + (a % (G * 5) === 4 || b % (G * 5) === 4 ? 0.5 : 0) + (fo < 1 ? -0.5 : fo < 2 ? 0.4 : 0); if (E === 2 || E === 4) g.t[k] = 6.2 - (P.h(i, j) > 0.8 ? 0.9 : 0); });
    // a rosa dos ventos e o começo de uma rua, no canto que fica vazio
    const cx = x0 + Math.round(W * 0.355), cy = y0 + H - 27, R = 12; P.cx(g, cx - R - 6, cy - R - 6, R * 2 + 12, R * 2 + 12, (i, j, k) => { const a = i - cx, b = j - cy, d = Math.hypot(a, b); if (Math.abs(d - R) < 0.6 || (Math.abs(a) < 0.6 || Math.abs(b) < 0.6) && d < R + 4 || (b < 0 && Math.abs(a) < (R + 3 + b) * 0.26 && a <= 0)) g.t[k] = 6.4; });
    const ry = y0 + H - 27, rx = x0 + 15, rw = Math.round(W * 0.27); P.cx(g, rx, ry - 11, rw, 24, (i, j, k) => { const a = i - rx, b = j - ry; if (b === -4 || b === 4) g.t[k] = 6.2; else if (b === 0 && a % 9 < 5) g.t[k] = 5.6; else { const q = a % 24, n = b < 0 ? -b : b; if (n >= 7 && n <= 11 && (q === 3 || q === 18 || n === 7 || n === 11) && q >= 3 && q <= 18) g.t[k] = 5.7; } });
    P.moldura(g, l, c, w, h, e, { s: 83, t: 4.6 }); P.dentro(g, l + e, c + e, w - e * 2, h - e * 2, 0.8); for (const px of [x0 + 4, x0 + W - 5]) for (const py of [y0 + 4, y0 + H - 5]) P.bola(g, px, py, 2.4, 'latao', 6);
  },
  // parede do reservatório: tijolo em volta, reboco caiado por dentro, um pouco úmido, e a barra de azulejo embaixo
  cisterna(g, m) {
    const P = Pele, { l, c, w, h, e } = m, H = Math.max(m.cab, e + 4); P.tinta('cal', '#e6eef0'); P.tinta('azul3', '#3f86c9'); const ca = P.id('cal'), az = P.id('azul3'), br = P.id('branca'), x0 = l + e, y0 = c + H, W = w - e * 2, A = h - H - e; P.tijolos(g, l, c, w, h);
    P.cx(g, x0, y0, W, A, (i, j, k) => { const a = i - x0, b = j - y0, E = Math.min(a, W - 1 - a), u = P.n(i * 0.03 + 7, j * 0.05); g.r[k] = ca; g.z[k] = 0; g.t[k] = 5 + P.fibra(i, j) * 0.7 + (u - 0.5) * 1.1 - P.beira(Math.min(E, b, A - 1 - b), 34) - Math.max(0, b - A * 0.62) / A * 1.6; if (P.h(i >> 1, j) > 0.985) g.t[k] -= 0.8; });
    const T = 9, by = y0 + A - T - 1; P.cx(g, x0, by - 1, W, T + 2, (i, j, k) => { const a = (i - x0) % T, b = j - by, q = ((i - x0) / T | 0) & 1; if (b < 0 || b >= T) { g.r[k] = az; g.t[k] = b < 0 ? 5.6 : 2.4; return; } const d = Math.abs(a - 4) + Math.abs(b - 4); g.r[k] = (d < 3) !== !!q ? az : br; g.t[k] = (a === 0 || b === 0 ? 5.8 : a === T - 1 || b === T - 1 ? 3.6 : 4.8); });
    P.friso(g, l + e - 2, c + H - 2, w - e * 2 + 4, h - H - e + 4, 2, 'tijolo', 1); P.dentro(g, x0, y0, W, A, 1.1); P.contorno(g, l, c, w, h);
  },
  // pano ainda no tear: a travessa de madeira em cima, os fios esticados logo abaixo dela e o tecido cru, com a ourela colorida dos dois lados
  tear(g, m) {
    const P = Pele, { l, c, w, h, e } = m, H = Math.max(m.cab, e + 6); P.tinta('cru', '#ecdfc0'); P.tinta('lilas', '#96589f'); P.tinta('anil', '#3f74b8'); const cr = P.id('cru'), li = P.id('lilas'), an = P.id('anil'), x0 = l + e, y0 = c + H, W = w - e * 2, A = h - H - e; P.pau(g, l, c, w, H, { s: 91, t: 3.6, b: 3 });
    P.cx(g, x0, y0, W, A, (i, j, k) => { const a = i - x0, b = j - y0, E = Math.min(a, W - 1 - a), q = (i >> 1) + (j >> 1) & 1, f = b < 9; g.a[k] = 255; g.z[k] = 0; if (f) { const n = a % 4; g.r[k] = n < 2 ? cr : P.id('viga'); g.t[k] = n < 2 ? 4.4 - (n ? 1 : 0) + b * 0.14 : 0.6; return; } g.r[k] = E > 4 && E < 9 ? li : E === 11 || E === 12 ? an : E > 15 && E < 18 ? li : cr; g.t[k] = 5 + (q ? 0.55 : -0.45) + ((i & 1) ? 0.12 : -0.12) + (P.n(i * 0.02, j * 0.2) - 0.5) * 0.7 + (P.n(i * 0.24, j * 0.02) - 0.5) * 0.5 - (b === 9 ? 1.6 : 0); });
    P.pau(g, l, c, e, h, { v: 1, s: 93, t: 4, b: 3 }); P.pau(g, l + w - e, c, e, h, { v: 1, s: 94, t: 3.8, b: 3 }); P.pau(g, l, c + h - e, w, e, { s: 95, t: 4, b: 3, p: 1 }); P.pau(g, l, c + H - 5, w, 6, { s: 96, t: 5.6, r: 'tabua', b: 2 }); P.esc(g, x0, y0 + 1, W, 7, (i, j) => 2.2 - j * 0.3); P.esc(g, x0, y0, 4, A, (i) => 1.6 - i * 0.4); for (const px of [l + e / 2, l + w - e / 2]) for (const py of [c + e / 2 + 1, c + h - e / 2]) P.bola(g, px, py, 2.6, 'latao', 5, 1); P.contorno(g, l, c, w, h, 2);
  },
  // balcão de embalar: moldura pintada de verde, o papel pardo estendido com as dobras, o barbante atravessado e o carimbo da balança no canto
  balcao(g, m) {
    const P = Pele, { l, c, w, h, e } = m; P.tinta('kraft', '#cfa066'); P.tinta('balcv', '#3f7f64'); const kr = P.id('kraft'), li = P.id('linha'), x0 = l + e - 1, y0 = c + e - 1, W = w - e * 2 + 2, H = h - e * 2 + 2, by = Math.max(m.cab, e + 20) - e + 1;
    P.cx(g, x0, y0, W, H, (i, j, k) => { const a = i - x0, b = j - y0, E = Math.min(a, W - 1 - a, b, H - 1 - b), dv = Math.min(Math.abs(a - W * 0.34), Math.abs(a - W * 0.67)), dh = Math.abs(b - by - (H - by) * 0.52); g.r[k] = kr; g.a[k] = 255; g.z[k] = 0; g.t[k] = 5.1 + P.fibra(i, j) * 1.4 + (P.n(i * 0.02, j * 0.05) - 0.5) * 1.3 + (a % 7 === 3 ? 0.22 : 0) + (dv < 1 ? -0.9 : dv < 2 ? 0.7 : 0) + (dh < 1 ? -0.8 : dh < 2 ? 0.6 : 0) - P.beira(E, 20) * 0.6; if (b < by) g.t[k] -= 1.5; });
    P.cx(g, x0, y0 + by - 2, W, 5, (i, j, k) => { const b = j - y0 - by + 2, a = i - x0; if (b === 4) { g.t[k] -= 1.6; return; } g.r[k] = li; g.t[k] = [5, 6.4, 5, 2.6][b] + ((a + b * 2) % 6 < 3 ? 0.8 : -1); });
    P.moldura(g, l, c, w, h, e, { s: 101, t: 4, r: 'balcv', pm: 'latao' }); P.dentro(g, l + e, c + e, w - e * 2, h - e * 2, 0.9);
  },
  // rádio de madeira: a caixa envernizada, o tecido do alto-falante, o visor comprido com a escala e os botões de latão
  radio(g, m) {
    const P = Pele, { l, c, w, h, e, u } = m, H = Math.max(m.cab, 40); P.tinta('tecr', '#b89a62'); P.tinta('visor', '#f2d78c'); const te = P.id('tecr'), R = 16, K = (a, b) => { const A = Math.min(a, w - 1 - a); return b < R && A < R && Math.hypot(R - A, R - b) > R + 0.4; };
    P.pau(g, l, c, w, h, { s: 111, t: 4.3, b: 4, f: 1.2 }); P.cx(g, l, c, w, R, (i, j, k) => { if (K(i - l, j - c)) { g.r[k] = 0; g.a[k] = 0; } });
    const x0 = l + e, y0 = c + H, W = w - e * 2, A = h - H - e; P.cx(g, x0, y0, W, A, (i, j, k) => { const a = i - x0, b = j - y0, q = ((i >> 1) + (j >> 1)) & 1, d = (i % 8 < 2) !== (j % 8 < 2); g.r[k] = te; g.a[k] = 255; g.z[k] = 0; g.t[k] = 4.6 + (q ? 0.7 : -0.6) + (d ? 0.6 : -0.2) + (P.n(i * 0.03, j * 0.04) - 0.5) * 0.8 - P.beira(Math.min(a, W - 1 - a, b, A - 1 - b), 22) * 0.8; });
    P.friso(g, x0 - 4, y0 - 4, W + 8, A + 8, 4, 'latao', 1); P.dentro(g, x0, y0, W, A, 1.2); for (const s of [0, 1]) { const X = s ? l + w - e / 2 : l + e / 2; for (const y of [y0 + 6, c + h - e - 6]) P.bola(g, X, y, 2.2, 'latao', 5, 1); } P.cx(g, l, c, w, h, (i, j, k) => { const a = i - l, b = j - c, ed = Math.min(a, w - 1 - a, b, h - 1 - b); if (g.r[k] && (ed < 1 || (b < R && !K(a, b) && (K(a - 1, b) || K(a + 1, b) || K(a, b - 1))))) { g.t[k] = 0; g.z[k] = 0; } });
  },
  // toalha de domingo: linho com as marcas da dobra, renda em toda a volta e uma barra de flores em ponto-cruz
  toalha(g, m) {
    const P = Pele, { l, c, w, h, e } = m, br = P.id('branca'), li = P.id('papel'), R = 5, T = R * 2, nx = Math.round(w / T), ny = Math.round(h / T), tx = w / nx, ty = h / ny;
    P.cx(g, l, c, w, h, (i, j, k) => {
      const a = i - l + 0.5, b = j - c + 0.5, A = Math.min(a, w - a), B = Math.min(b, h - b); if (A < R || B < R) { // a renda: um arco ao lado do outro, com um furinho em cada um
        const px = Math.max(tx / 2, Math.min(w - tx / 2, (Math.floor(a / tx) + 0.5) * tx)), py = Math.max(ty / 2, Math.min(h - ty / 2, (Math.floor(b / ty) + 0.5) * ty)), q = Math.min(Math.hypot(a - px, B - R), Math.hypot(A - R, b - py), Math.hypot(A - R, B - R)); if (q > R) return; if (q > 1.6 && q < 2.7) return; g.r[k] = br; g.a[k] = 255; g.z[k] = 0; g.t[k] = q > R - 1 ? 4 : 5.8; return;
      }
      g.r[k] = br; g.a[k] = 255; g.z[k] = 0; const dv = Math.min(Math.abs(a - w * 0.25), Math.abs(a - w * 0.5), Math.abs(a - w * 0.75)), dh = Math.abs(b - h * 0.5), do_ = (dv < 1 ? -0.5 : dv < 2 ? 0.4 : 0) + (dh < 1 ? -0.5 : dh < 2 ? 0.4 : 0); g.t[k] = 5 + ((i & 1) === (j & 1) ? 0.3 : -0.3) + (P.n(i * 0.02, j * 0.03) - 0.5) * 0.9 + (P.h(i >> 3, j) - 0.5) * 0.35 + do_; const s = Math.min(A - R, B - R); if (s < 1) g.t[k] = 3.4; else if (s > 3 && s < 4 && ((i + j) & 1)) { g.r[k] = P.id('telhaz'); g.t[k] = 4.6; }
    });
    const M = ['...RR.RR...', '..RRRYRRR..', '...RYYYR...', '..RRRYRRR..', '...RR.RR...', '.G...G...G.', '..GG.G.GG..', '....GGG....'], C = { R: ['fita', 3.8], Y: ['latao', 5], G: ['toldov', 3.6] }, z = (x, y) => { x = Math.round(x); y = Math.round(y); M.forEach((r, j) => { for (let i = 0; i < 11; i++) { const q = C[r[i]], o = (y + j) * g.w + x + i; if (q) { g.r[o] = P.id(q[0]); g.t[o] = q[1] + ((i + j) & 1 ? 0.7 : -0.3); } } }); }, pt = (x, y) => { x = Math.round(x); y = Math.round(y); for (const [i, j] of [[0, -1], [-1, 0], [1, 0], [0, 1], [0, 0]]) { const o = (y + j) * g.w + x + i; g.r[o] = P.id('telhaz'); g.t[o] = i || j ? 4 : 6; } };
    const f = R + 6, U = w - f * 2 - 11, V = h - f * 2 - 8, a = Math.max(2, Math.round(U / 27)), b = Math.max(2, Math.round(V / 25)); for (let i = 0; i <= a; i++) for (const y of [c + f, c + f + V]) { z(l + f + U * i / a, y); if (i < a) pt(l + f + 5 + U * (i + 0.5) / a, y + 4); } for (let j = 1; j < b; j++) for (const x of [l + f, l + f + U]) z(x, c + f + V * j / b); for (let j = 0; j < b; j++) for (const x of [l + f + 5, l + f + U + 5]) pt(x, c + f + 4 + V * (j + 0.5) / b);
  },
  // envelope de carta aérea
  carta(g, m) {
    const P = Pele, { l, c, w, h } = m, pp = P.id('papel'), e = 9; P.cx(g, l, c, w, h, (i, j, k) => { const a = i - l, b = j - c, E = Math.min(a, b, w - 1 - a, h - 1 - b); g.r[k] = pp; g.a[k] = 255; g.t[k] = 5 + P.fibra(i, j) - P.beira(E, 26); if (E < e && E > 1) { const q = ((a + b) % 30 + 30) % 30; if (q < 10) { g.r[k] = P.id('fita'); g.t[k] = 4 + (P.n(i * 0.4, j * 0.4) - 0.5); } else if (q >= 15 && q < 25) { g.r[k] = P.id('correioa'); g.t[k] = 3.8 + (P.n(i * 0.4, j * 0.4) - 0.5); } } if (E === e) g.t[k] -= 1; if (E === e + 1) g.t[k] += 0.7; if (E === 0) g.t[k] = 0.6; if (E === 1) g.t[k] += a <= b ? 1 : -0.6; });
    for (const y of [c + Math.round(h / 3), c + Math.round(h * 2 / 3)]) { P.esc(g, l + e + 1, y, w - e * 2 - 2, 1, () => 0.55); P.esc(g, l + e + 1, y + 1, w - e * 2 - 2, 1, () => -0.6); } for (const [x, y] of [[l, c], [l + w - 1, c], [l, c + h - 1], [l + w - 1, c + h - 1]]) g.r[y * g.w + x] = 0;
  },
  // folhinha: o bloco de folhas preso pelo arame
  folhinha(g, m) {
    const P = Pele, { l, c, w, h } = m, pp = P.id('papel'); for (let f = 4; f >= 0; f--) P.cx(g, l, c + 6, w, h - 6 + f - 4, (i, j, k) => { g.r[k] = pp; g.a[k] = 255; g.t[k] = f % 2 ? 1.4 : 3.2; if (i === l || i === l + w - 1) g.t[k] = 0.3; }); P.cx(g, l + 1, c + 6, w - 2, h - 11, (i, j, k) => { g.t[k] = 5.2 + P.fibra(i, j) - P.beira(Math.min(i - l, l + w - 1 - i, c + h - 5 - j), 26) - (j < c + 20 ? (c + 20 - j) * 0.07 : 0); }); P.cx(g, l, c + 6, w, 1, (i, j, k) => { g.t[k] = 1; }); P.cx(g, l, c + h - 1, w, 1, (i, j, k) => { g.t[k] = 0.2; });
    for (let x = l + 13; x < l + w - 9; x += 18) { P.bola(g, x, c + 13, 2.8, 'viga', 0.6); P.cx(g, x - 2, c, 5, 13, (i, j, k) => { const a = i - x + 2, b = j - c; if ((b === 0 && (a === 0 || a === 4)) || (b > 11 && a > 3)) return; g.r[k] = P.id('ferro'); g.a[k] = 255; g.z[k] = 0; g.t[k] = b === 0 ? 2 : [3, 7, 8, 5, 2][a] - (b > 9 ? 1.6 : 0); }); P.esc(g, x + 3, c + 7, 2, 7, () => 1.2); }
  },
});
// ---------- as peças dos menus ----------
Object.assign(Pele, {
  aba(g, m, rp) { const { l, c, w, h, e } = m, H = this.telhado(g, 0, 0, g.w, rp, 2), t = this.id(rp); this.cx(g, l + 1, H - 5, w - 2, 12, (i, j, k) => { if (g.r[k] && g.r[k] !== t) g.t[k] -= 2.7 - Math.max(0, j - H + 2) * 0.3; }); this.esc(g, l + e, H + 6, 6, h - e - H, i => (1 - i / 6) * 1.9); this.esc(g, l + e, c + h - e - 2, w - e * 2, 2, () => -0.5); },
  toco(g, x, y, w, k) { const id = this.id(k); this.cx(g, x, y, w, 5, (i, j, n) => { const a = i - x, b = j - y; if ((a === 0 || a === w - 1) && (b === 0 || b === 4)) return; g.r[n] = id; g.a[n] = 255; g.z[n] = 0; g.t[n] = [5.5, 7, 5, 3.4, 1.8][b] - (a === w - 1 ? 1.4 : 0) + (a === 0 ? 0.8 : 0) - (this.h(a, b + 90) > 0.86 ? 0.8 : 0); }); },
  apagador(g, x, y) { this.cx(g, x, y, 28, 5, (i, j, k) => { const a = i - x, b = j - y; if (b === 0 && (a === 0 || a === 27)) return; g.r[k] = this.id('viga'); g.a[k] = 255; g.z[k] = 0; g.t[k] = [7.4, 6.2, 5.4, 4.6, 2.4][b] + (this.n(a * 0.1, b * 2) - 0.5) * 1.4 - (a > 25 ? 1.4 : 0); }); this.cx(g, x + 1, y + 5, 26, 4, (i, j, k) => { const b = j - y - 5; g.r[k] = this.id('feltro'); g.a[k] = 255; g.z[k] = 0; g.t[k] = 4.4 - b * 0.9 + ((i - x) % 5 === 0 ? -1 : 0) + (b > 1 ? 1.6 * this.h(i, 5) : 0); }); },
  couro(g, x, y, w, h) {
    const id = this.id('couro'), N = 128; this.cx(g, x, y, w, h, (i, j, k) => { const a = i - x, b = j - y, E = Math.min(a, b, w - 1 - a, h - 1 - b), q = ((j * 2) % N) * N + (i * 2) % N; g.r[k] = id; g.a[k] = 255; g.t[k] = 4.2 + (this.gc[q] - 0.5) * 0.7 + (this.n(i * 0.016, j * 0.016) - 0.5) * 0.9 + this.po(i, j) * 0.7; g.z[k] = (E < 4 ? -(4 - E) * (4 - E) * 0.17 : 0) + this.gd[q] * 0.25; }); this.contorno(g, x, y, w, h);
    const S = this.id('linha'), p = 4, pt = (i, j, v, a) => { const k = Math.round(j) * g.w + Math.round(i); if (a < 5) { g.r[k] = S; g.z[k] = 0; g.t[k] = a === 0 ? 3 : 4.6 - (a === 4 ? 1.4 : 0); const k2 = v ? k + 1 : k + g.w; g.r[k2] = S; g.z[k2] = 0; g.t[k2] = 2.4; const k3 = v ? k + 2 : k + g.w * 2; if (g.r[k3] === id) g.t[k3] -= 1.5; } else { g.t[k] -= 2.6; } };
    for (let i = 16; i < w - 16; i++) { pt(x + i, y + p, 0, i % 7); pt(x + i, y + h - p - 2, 0, i % 7); } for (let j = 16; j < h - 16; j++) { pt(x + p, y + j, 1, j % 7); pt(x + w - p - 2, y + j, 1, j % 7); }
    for (const [X, Y, a, b] of [[x, y, 1, 1], [x + w - 1, y, -1, 1], [x, y + h - 1, 1, -1], [x + w - 1, y + h - 1, -1, -1]]) this.canto(g, X, Y, a, b, 17);
  },
  // cantoneira de latão
  canto(g, X, Y, a, b, n) { const id = this.id('latao'); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const d = i + j, bo = n + 2 - (Math.abs(i - j) < 4 ? 2 : 0); if (d > bo || (i === 0 && j === 0)) continue; const x = X + i * a, y = Y + j * b, k = y * g.w + x; if (x < 0 || y < 0 || x >= g.w || y >= g.h) continue; g.r[k] = id; g.a[k] = 255; g.z[k] = 0; const lu = (a > 0 ? 1 : -1) + (b > 0 ? 1 : -1); g.t[k] = i === 0 || j === 0 ? 0.6 : d === bo ? 1.6 : d === bo - 1 ? 6.6 : i === 1 || j === 1 ? 5.4 + lu * 0.7 : i === 3 && j > 2 && d < bo - 3 || j === 3 && i > 2 && d < bo - 3 ? 2.6 : 4.4 + (this.n(i * 0.3 + X, j * 0.3) - 0.5) * 1.6; } this.bola(g, X + a * 6.5, Y + b * 6.5, 2, 'latao', 5.4); for (let i = 2; i < n; i++) { const x = X + i * a, y = Y + (n + 3 - i) * b, k = y * g.w + x; if (x >= 0 && y >= 0 && x < g.w && y < g.h && g.r[k] && g.r[k] !== id) g.t[k] -= 1.7; } },
  fita(g, x, y, w, h) { x = Math.round(x); const id = this.id('fita'); this.esc(g, x + w, y + 3, 3, h - 6, i => 1.7 - i * 0.5); this.cx(g, x, y, w, h, (i, j, k) => { const a = i - x, b = j - y, r = h - 1 - b, V = Math.abs(a - (w - 1) / 2); if (r < 6 && r < 6 - V * 1.5) return; g.r[k] = id; g.a[k] = 255; g.z[k] = 0; g.t[k] = a === 0 ? 2.2 : a === w - 1 ? 1.6 : a === 1 || a === w - 2 ? 4.8 : 3.8 + (a < w / 2 ? 0.5 : -0.3) + (this.n(a * 0.2, b * 0.035) - 0.5) * 2.4 - (b < 5 ? 1.4 : 0); }); },
  // filete em relevo em volta de uma caixa
  friso(g, x, y, w, h, n, k, inv) { const id = this.id(k); x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); this.cx(g, x, y, w, h, (i, j, q) => { const a = i - x, b = j - y, A = w - 1 - a, B = h - 1 - b, E = Math.min(a, b, A, B); if (E >= n) return; const cima = Math.min(a, b) <= Math.min(A, B); g.r[q] = id; g.a[q] = 255; g.z[q] = 0; g.t[q] = (cima !== !!inv ? 5.6 : 3.8) + (E === 0 ? (cima ? 1.2 : -1.6) : E === n - 1 ? (cima ? -2 : 1.4) : 0) + (this.n(i * 0.1, j * 0.1) - 0.5) * 0.9; }); this.esc(g, x + n, y - 0, w - n * 2, 0, () => 0); },
  xis(g, x, y, n) { this.pau(g, x, y, n, n, { r: 'celeiro', t: 3.4, s: x, b: 0 }); const id = this.id('branca'); this.cx(g, x, y, n, n, (i, j, k) => { const a = i - x, b = j - y, E = Math.min(a, b, n - 1 - a, n - 1 - b), p = Math.abs(a - b), q = Math.abs(a + b - n + 1), so = (a - b === 3 || a + b - n + 1 === 4 || a + b - n + 1 === 5) && E > 3; if (E < 4) { g.r[k] = id; g.t[k] = E === 0 ? 0.6 : E === 3 ? 2.6 : 5 + (a <= b ? 0.4 : -0.3) + (E === 1 ? 0.8 : 0) + (this.n(i * 0.3, j * 0.3) - 0.5); } else if (p < 3 || q < 3) { g.r[k] = id; g.t[k] = (p < 3 && q >= 3 ? 4.7 + (b - a) * 0.5 : 4.9 - (a + b - n + 1) * 0.5) + (this.n(i * 0.3, j * 0.3) - 0.5) * 0.7; } else if (so) g.t[k] -= 1.8; g.z[k] = 0; }); this.esc(g, x + (x < g.w / 2 ? n : -2), y, 2, n, () => 1.2); this.bola(g, x + n / 2, y + n / 2, 2, 'ferro', 4.6); },
  // chapa de ferro no canto, com três parafusos
  chapa(g, X, Y, a, b, n, e) { const id = this.id('ferro'), x0 = a > 0 ? X : X - n, y0 = b > 0 ? Y : Y - n; this.cx(g, x0, y0, n, n, (i, j, k) => { const p = a > 0 ? i - X : X - 1 - i, q = b > 0 ? j - Y : Y - 1 - j; if (p >= e + 1 && q >= e + 1) return; const E = Math.min(p, q, n - 1 - p, n - 1 - q, p >= e + 1 ? e - q : 99, q >= e + 1 ? e - p : 99); g.r[k] = id; g.a[k] = 255; g.t[k] = E === 0 ? 0.8 : 4 + (this.n(i * 0.2, j * 0.2) - 0.5) * 1.6; g.z[k] = E < 3 ? -(3 - E) * 0.5 : 0; }); for (const [p, q] of [[e / 2, e / 2], [n - 6, e / 2], [e / 2, n - 6]]) this.bola(g, X + a * p, Y + b * q, 1.9, 'ferro', 6, 1); },
  toldo(g, x, y, w, h, cor) {
    const n = Math.round(w / 38) * 2 + 1, T = w / n, r = 6; for (let i0 = 0; i0 < n; i0++) { const id = this.id(i0 % 2 ? 'toldob' : cor || 'toldov'), x0 = Math.round(x + i0 * T); this.cx(g, x0, y, Math.round(x + (i0 + 1) * T) - x0, h, (i, j, k) => { const a = i - x0, b = j - y, u = (a + 0.5) / T * 2 - 1, cu = h - r + Math.sqrt(Math.max(0, 1 - u * u)) * r - 0.5; if (b > cu) return; const bd = b > cu - 1.1, bai = h - r - 4; g.r[k] = id; g.a[k] = 255; g.z[k] = 0; g.t[k] = bd ? 1.4 : 4.7 - u * 0.9 + (a === 0 ? -1.6 : a === 1 ? 0.7 : 0) - (b < 4 ? (4 - b) * 0.8 : 0) + (b > 5 && b < 12 ? 0.8 : 0) + (b === bai ? -2 : b === bai + 1 ? 1.1 : b > bai + 1 ? -0.5 : 0) + (this.n(a * 0.12 + i0, b * 0.05) - 0.5) * 1.1; }); }
    this.cx(g, x, y + h - r, w, r + 7, (i, j, k) => { const a = (i - x) % T, u = (a + 0.5) / T * 2 - 1, cu = y + h - r + Math.sqrt(Math.max(0, 1 - u * u)) * r - 0.5, d = j - cu; if (d > 0 && g.r[k] && d < 6) g.t[k] -= 2.8 - d * 0.42; }); this.cx(g, x, y, w, 3, (i, j, k) => { g.r[k] = this.id('ferro'); g.a[k] = 255; g.z[k] = 0; g.t[k] = [2, 7, 3][j - y]; });
  },
  lampada(g, x, y, y1, r, h) {
    this.cx(g, x - r, y1, r * 2, h * 0.86, (i, j, k) => { if (g.r[k] !== this.id('placa')) return; const b = (j - y1) / (h * 0.86), a = Math.abs(i - x) / (r * (0.3 + b * 0.9)); if (a < 1) g.t[k] += (1 - a * a) * (1 - b) * (1 - b) * 3.2 + this.po(i, j) * 0.9; }); const f = this.id('ferro'), p = (i, j, t) => { const k = j * g.w + i; if (i >= 0 && j >= 0 && i < g.w && j < g.h) { g.r[k] = f; g.a[k] = 255; g.z[k] = 0; g.t[k] = t; } };
    for (let j = y1 - 4; j > y + 6; j--) { p(x - 9, j, 6); p(x - 8, j, 3); } for (let i = 0; i < 9; i++) { p(x - 9 + i, y + 5 - (i > 1 && i < 7 ? 2 : i > 0 && i < 8 ? 1 : 0), 7); p(x - 9 + i, y + 6 - (i > 1 && i < 7 ? 2 : i > 0 && i < 8 ? 1 : 0), 3); }
    for (let j = 0; j < 6; j++) for (let i = -3 - j; i <= 3 + j; i++) p(x + i, y + 6 + j, j === 5 ? 1 : i === -3 - j || i === 3 + j ? 1.4 : 5.4 - i * 0.5 + (i === -1 - (j >> 1) ? 1.8 : 0)); for (let i = -5; i <= 5; i++) { const k = (y + 12) * g.w + x + i; if (k < g.r.length) { g.r[k] = this.id('latao'); g.a[k] = 255; g.z[k] = 0; g.t[k] = Math.abs(i) > 3 ? 5.6 : 8; } }
  },
  tijolos(g, x, y, w, h) { const T = 26, A = 11, a = this.id('tijolo'), mm = this.id('massa'); this.cx(g, x, y, w, h, (i, j, k) => { const l = Math.floor((j - y) / A), p = i - x + (l % 2 ? T / 2 : 0) + 3, c = Math.floor(p / T), u = p - c * T, v = j - y - l * A, E = Math.min(u, v, T - 2 - u, A - 2 - v); g.a[k] = 255; if (E < 0) { g.r[k] = mm; g.t[k] = 2.4 + (this.n(i * 0.4, j * 0.4) - 0.5) * 1.4; g.z[k] = -1; return; } if (E === 0 && (u === 0 || u === T - 2) && (v === 0 || v === A - 2)) { g.r[k] = mm; g.t[k] = 1.8; g.z[k] = -1; return; } g.r[k] = a; g.t[k] = 4 + (this.h(c * 3 + 7, l * 5 + 3) - 0.5) * 2 + (this.n(i * 0.14, j * 0.2) - 0.5) * 1.1 + (this.n(i * 0.6, j * 0.6) - 0.5) * 0.9 - (this.h(i * 7, j * 3) > 0.975 ? 1.4 : 0); g.z[k] = Math.min(E, 2) * 0.5; }); },
});
// ---------- as peças pequenas: papel, alfinete, abas, riscos. Pintadas uma vez, viram estilo ----------
Object.assign(Pele, {
  BA: [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], po(i, j) { return this.BA[((j & 3) << 2) | (i & 3)] / 16 - 0.47; }, // pontilhado: a passagem de um tom para o outro sem mancha
  fibra(i, j) { const q = this.h(i >> 2, j * 3 + 7), r = this.h(i * 5 + 1, j * 7 + 3); return (q > 0.965 ? -0.8 : q < 0.03 ? 0.7 : 0) - (r > 0.994 ? 1 : 0); }, beira(E, n) { return E < n ? (1 - E / n) * (1 - E / n) * 1.7 + (E % 2 ? 0.2 : -0.2) : 0; },
  // rampa de nove tons a partir de uma cor só: sombra mais fria, luz mais quente
  tinta(nm, cor) { if (this.RC[nm]) return; const n = parseInt(cor.slice(1), 16), c = [n >> 16, n >> 8 & 255, n & 255], S = [26, 14, 30], L = [255, 246, 214]; this.RN.push(nm); this.RC[nm] = [0.72, 0.52, 0.34, 0.16, 0, 0.16, 0.34, 0.56, 0.8].map((f, i) => c.map((v, q) => Math.round(v + ((i < 4 ? S : L)[q] - v) * f))); },
  // papel solto: beirada irregular, luz em cima, dobra embaixo e a sombra no fundo. on: escolhido (fica mais alto)
  papelzinho(rp, on) {
    const N = 92, g = this.nova(N, N), id = this.id(rp), a0 = 2, b0 = 2, W = N - 9, H = N - 9, so = on ? 5 : 3; this.cx(g, a0, b0, W, H, (i, j, k) => { const a = i - a0, b = j - b0, E = Math.min(a, b, W - 1 - a, H - 1 - b); if (E === 0 && (this.h((a + b) >> 1, a > b ? 5 : 9) > 0.93 || (a % (W - 1) === 0 && b % (H - 1) === 0))) return; g.r[k] = id; g.t[k] = 5.2 + this.fibra(i, j) + (b === 0 ? 1.4 : 0) - (b === H - 1 ? 3 : b === H - 2 ? 1.5 : b === H - 3 ? 0.7 : 0) - (a === W - 1 ? 1.8 : a === W - 2 ? 0.5 : 0) + (a === 0 ? 0.6 : 0); });
    if (on) this.cx(g, a0, b0, W, H, (i, j, k) => { const E = Math.min(i - a0, j - b0, a0 + W - 1 - i, b0 + H - 1 - j); if (E < 2 && g.r[k]) { g.r[k] = this.id('latao'); g.t[k] = (E ? 5.4 : 3.4) - (j - b0 > H / 2 ? 1 : 0); } }); const s = this.id('sombra'); for (let j = N - 1; j >= 0; j--) for (let i = 0; i < N; i++) { const k = j * N + i; if (g.r[k]) continue; const f = (d, e) => { const x = i - d, y = j - e; return x >= a0 && y >= b0 && x < a0 + W && y < b0 + H; }; if (f(so - 1, so)) { g.r[k] = s; g.a[k] = on ? 96 : 84; } else if (f(so, so + 1) || f(so - 2, so + 1)) { g.r[k] = s; g.a[k] = 38; } } return g;
  },
  alfinete(k) { const g = this.nova(15, 17), s = this.id('sombra'); for (let i = 0; i < 6; i++) { const n = (9 + i) * 15 + 7 + i; g.r[n] = s; g.a[n] = 110 - i * 12; g.r[n + 1] = s; g.a[n + 1] = 60; } for (let i = 0; i < 4; i++) { const n = (9 + i) * 15 + 6 + (i >> 1); g.r[n] = this.id('ferro'); g.t[n] = 6; } this.bola(g, 6, 5.6, 5, k, 3.7); for (const [x, y, t] of [[4, 3, 7], [5, 3, 7], [4, 4, 7], [3, 4, 6]]) { const n = y * 15 + x; g.t[n] = t; } this.cx(g, 0, 0, 15, 17, (i, j, n) => { if (g.r[n] === this.id(k)) { const d = Math.hypot(i + 0.5 - 6, j + 0.5 - 5.6); if (d > 4.1) g.t[n] = i + j > 11 ? 0.4 : 1.8; } }); return g; },
  // caixa riscada à mão: um traço só, que treme pouco, falha aqui e ali e passa um tiquinho do canto
  risco(rp, t, gr) {
    const N = 108, g = this.nova(N, N), id = this.id(rp), A = 5, B = N - 6, p = (i, j, a) => { if (i < 0 || j < 0 || i >= N || j >= N) return; const k = j * N + i; if (g.r[k] && g.a[k] >= a) return; g.r[k] = id; g.t[k] = t; g.a[k] = a; };
    for (const [y, s, f] of [[A, 2, 11], [B, 3, 47]]) for (let q = 2; q < N - 4 + s; q++) { const m = q > 14 && q < N - 15, o = m && this.n(q * 0.06, f) > 0.6 ? 1 : 0, r = m && this.n(q * 0.06, f + 9) > 0.6 ? 1 : 0, h = this.h(q >> 1, f), v = this.h(q >> 1, f + 5), a = h > gr ? 130 : 235, b = v > gr ? 130 : 235; p(q, y + o, a); p(y + r, q, b); if (this.n(q * 0.11, f + 3) > 0.55) p(q, y + o + 1, 84); if (this.n(q * 0.11, f + 17) > 0.55) p(y + r + 1, q, 84); } return g;
  },
  // vão da produção: a boca do forno (fo: com brasa acesa) ou o caixote da fábrica. rp: a beirada
  nicho(rp, fo) {
    const N = 76, g = this.nova(N, N), a = this.id(rp), f = this.id('fuli'), br = this.id('brasa'), R = 5; this.cx(g, 0, 0, N, N, (i, j, k) => { const p = Math.min(i, N - 1 - i), q = Math.min(j, N - 1 - j), E = Math.min(p, q); if (p + q < 2) return; if (E < R) { g.r[k] = a; g.t[k] = E === 0 ? 0.6 : E === R - 1 ? (j < N / 2 && q <= p ? 1 : 2.4) : 4.4 + (j < R || i < R ? 1 : -0.7) + (E === 1 && (j === 1 || i === 1) ? 1.4 : 0) + (this.n(i * 0.5, j * 0.5) - 0.5) * 1.2; if ((q === E ? i : j) % 15 === 7) g.t[k] -= 2; return; }
      const b = N - R - 1 - j; g.r[k] = f; g.t[k] = 3.1 - (E < R + 3 && (j < N / 2 || p === E) ? (R + 3 - E) * 0.7 : 0) - (j - R < 8 ? (8 - j + R) * 0.14 : 0) + (this.n(i * 0.3, j * 0.3) - 0.5) * 0.8 + this.po(i, j) * 0.5; if (!fo || b > 15) return; const m = this.n(i * 0.42, j * 0.42 + 9), l = 4.6 + (this.n(i * 0.16, 5) - 0.5) * 4; if (b < l) { g.r[k] = br; g.t[k] = m > 0.62 ? 7 : m > 0.42 ? 4.6 : m > 0.26 ? 2.4 : 0.6; } else { const u = (15 - b) / 10; if (u + this.po(i, j) * 1.1 > 0.62) { g.r[k] = br; g.t[k] = 0.4 + u * 1.2; } } }); return g;
  },
  // aba de índice: cartão com o canto redondo, que entra atrás da folha
  orelha(nm, on) {
    const W = 40, H = 34, g = this.nova(W, H), id = this.id(on ? 'papel' : nm), ic = this.id(nm), R = 5; this.cx(g, 0, 0, W, H, (i, j, k) => { const p = Math.min(i, W - 1 - i), d = p < R && j < R ? R - Math.hypot(R - p - 0.5, R - j - 0.5) : 9; if (d < 0) return; const E = Math.min(p, j), bd = E === 0 || d < 1; g.r[k] = bd && !on ? ic : on && j < 5 ? ic : id; g.t[k] = bd ? (on ? (j < 5 ? 2 : 1.4) : 1.2) : on ? (j < 5 ? (j === 1 ? 6 : j === 4 ? 2.6 : 4.4) : j === 5 ? 3.6 : 5.3 + this.fibra(i, j)) : 4 + (j === 1 ? 2 : j === 2 ? 0.8 : 0) + (i === 1 ? 1 : 0) - (i === W - 2 ? 1.4 : 0) - (j > H - 9 ? (j - H + 9) * 0.32 : 0) + this.fibra(i, j) * 0.8 + (this.n(i * 0.25, j * 0.25) - 0.5) * 0.7; }); return g;
  },
  url(g) { return `url(${this.pronta(g).toDataURL()})`; },
  pecas() {
    if (this.pc) return; this.pc = 1; const s = Stage.el.style, p = (k, g) => s.setProperty('--pp-' + k, this.url(g)); this.tinta('amar', '#f6dc8c'); this.tinta('grafite', '#6d563c'); this.tinta('azul', '#cfe4f4'); this.tinta('fuli', '#5a3626'); this.tinta('brasa', '#ee6c22'); p('boca', this.nicho('tijolo')); p('fogo', this.nicho('tijolo', 1)); p('caixa', this.nicho('viga')); p('azul', this.papelzinho('azul')); this.tinta('verdel', '#4f8f3a'); p('papel', this.papelzinho('papel')); p('verde', this.papelzinho('verde')); p('amar', this.papelzinho('amar')); p('sel', this.papelzinho('papel', 1)); p('selv', this.papelzinho('verde', 1)); p('pino', this.alfinete('pino')); p('pinov', this.alfinete('pinov')); p('lap', this.risco('grafite', 3.4, 0.8)); p('lapv', this.risco('verdel', 3.6, 0.85)); p('giz', this.risco('giz', 5, 0.62)); p('gizam', this.risco('gizam', 4.6, 0.66));
    [['a1', '#cf8f2c'], ['a2', '#c2553a'], ['a3', '#7c5a92'], ['a4', '#4a8c52'], ['a5', '#3c78b4']].forEach(([k, c]) => { this.tinta(k, c); p(k, this.orelha(k)); p(k + 'o', this.orelha(k, 1)); });
  },
  // ---------- vestir a janela ----------
  // T: [desenho, sobra à esquerda, em cima, à direita, embaixo (em pontos de tela), grossura da moldura]
  T: { plantio: ['lousa', 0, 0, 0, 0, 15], contratos: ['mural', 7, 9, 7, 0, 15], equipe: ['mural', 7, 9, 7, 0, 15], auto: ['mural', 7, 9, 7, 0, 15], vale: ['muralz', 7, 9, 7, 0, 15], banca: ['banca', 7, 9, 7, 0, 15], mercado: ['celeiro', 0, 0, 0, 0, 15], metas: ['caderno', 0, 0, 0, 10, 13], pesca: ['caderno', 0, 0, 0, 10, 13], patrocinios: ['outdoor', 0, 13, 0, 0, 14], banco: ['banco', 0, 0, 0, 0, 15], terras: ['placa', 0, 0, 0, 0, 15], patio: ['placa', 0, 0, 0, 0, 15], trem: ['vagao', 5, 9, 5, 9, 15], celular: ['quiosque', 7, 9, 7, 0, 14], garagem: ['oficina', 0, 0, 0, 0, 15] },
  J: [['qdz', ['mural', 7, 11, 7, 0, 15]], ['fnm', ['fabrica', 0, 0, 0, 0, 15]], ['fnz', ['forno', 0, 0, 0, 0, 16]], ['carta', ['carta', 0, 0, 0, 0, 12]], ['anf', ['folhinha', 0, 6, 0, 0, 0]], ['tps', ['cardapio', 0, 0, 0, 0, 19]], ['bqs', ['bancada', 0, 0, 0, 0, 15]], ['dmz', ['toalha', 0, 0, 0, 0, 0]], ['obr', ['planta', 0, 0, 0, 0, 13]], ['cisz', ['cisterna', 0, 0, 0, 0, 15]], ['teaz', ['tear', 0, 0, 0, 0, 13]], ['rotz', ['balcao', 0, 0, 0, 0, 12]], ['radz', ['radio', 0, 0, 0, 0, 15]], ['hpz', ['caderno', 0, 0, 0, 10, 13]]],
  medida() { const k = (window.devicePixelRatio || 1) * (Stage.f || 1), d = Math.max(1, Math.round(k * 1.35)); if (this.d !== d + '|' + k) { this.d = d + '|' + k; this.u = d / k; this.guarda = {}; } Stage.el.style.setProperty('--u', this.u + 'px'); },
  pinta(q, W, H, cab) {
    const u = this.u, k = [q[0], W, H, cab].join('|'), G = this.guarda; if (G[k]) { G[k].uso = performance.now(); return G[k]; } const V = Object.keys(G); if (V.length > 15) delete G[V.sort((a, b) => G[a].uso - G[b].uso)[0]]; this.tabela();
    const L = Math.round(q[1] / u), C = Math.round(q[2] / u), D = Math.round(q[3] / u), B = Math.round(q[4] / u), w = Math.round(W / u), h = Math.round(H / u), g = this.nova(w + L + D, h + C + B); this.F[q[0]](g, { w, h, l: L, c: C, e: Math.round(q[5] / u), cab: Math.round(cab / u), u }); const c = this.pronta(g); c.className = 'pele'; c.style.cssText = `left:${-L * u}px;top:${-C * u}px;width:${c.width * u}px;height:${c.height * u}px`; c.uso = performance.now(); return G[k] = c;
  },
  // e: a janela · q: a linha de T. O desenho entra como primeiro filho, atrás do conteúdo
  veste(e, q) {
    const v = e.firstElementChild; if (!q) { if (v && v.classList.contains('pele')) v.remove(); if (e.classList.contains('vest')) e.classList.remove('vest'); return; } this.medida(); this.tabela(); this.pecas(); if (!e.classList.contains('vest')) e.classList.add('vest'); const W = e.offsetWidth, H = e.offsetHeight; if (!W || !H) return; const n = e.querySelector('.nth,.app header'), cab = n ? n.offsetTop + n.offsetHeight + (n.offsetParent && n.offsetParent !== e ? n.offsetParent.offsetTop : 0) : 0, c = this.pinta(q, W, H, cab); if (v === c) return; if (v && v.classList.contains('pele')) v.remove(); e.insertBefore(c, e.firstChild);
  },
  lugar() { const e = $('ph'), q = Phone.lug && this.T[Phone.cur]; this.veste(e, q || null); if (q && q[0] === 'caderno') this.livro(e); },
  // a capa fica por cima da página da direita e vira para o lado (a animação está no estilo)
  livro(e) { let k = document.querySelector('.cdk'); if (!k) { k = document.createElement('div'); k.className = 'cdk'; k.innerHTML = '<b>Caderno da fazenda</b>'; $('phone').appendChild(k); } const W = Math.round(e.offsetWidth / 2), H = e.offsetHeight, c = this.pinta(['capa', 0, 0, 0, 0, 13], W, H, 0); if (k.firstChild !== c) { if (k.firstChild.classList.contains('pele')) k.firstChild.remove(); k.insertBefore(c, k.firstChild); } k.style.cssText = `left:${e.offsetLeft + W}px;top:${e.offsetTop}px;width:${W}px;height:${H}px`; }, janela() { const e = $('sheet-b'), a = this.J.find(j => e.classList.contains(j[0])); this.veste(e, a && a[1]); },
});
new MutationObserver(() => { if (sheetOn) Pele.janela(); }).observe($('sheet-b'), { childList: true, attributes: true, attributeFilter: ['class'] });
addEventListener('resize', () => setTimeout(() => { if (Phone.on) Pele.lugar(); if (sheetOn) Pele.janela(); }, 260));

