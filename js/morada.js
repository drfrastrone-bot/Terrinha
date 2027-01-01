'use strict';
// ============================================================
// morada.js — a vida de cada vizinho fora da fazenda: a rotina da Dona Cida e da Jacira, quem chega e quem sai andando,
// e a frente das casas, que mostra quem mora ali sem precisar de nome escrito
// ============================================================
const Morada = {
  // ---------- a rotina ----------
  // 1: ainda sem banca nem cesto, a vó ajuda o dia todo · 2: sem celeiro, ela passa de manhã para comprar · 3: a fazenda anda sozinha e ela só visita
  fase: () => !S || !S.obz || Zero.tem('celeiro') ? 3 : Zero.tem('banca') || S.ces ? 2 : 1,
  visita: d => d % 3 === 1 && d % 5 !== 0, // os dias em que ela vem tomar um café na fazenda
  cantos() { // lugares da fazenda onde ela gosta de ficar
    const L = [['casa', 5.5, 4.4], ['casa', 9.2, 7.4]], tem = id => Zero.tem(id) && !Zero.off(id), p = S.plots.findIndex(Boolean); if (p >= 0) { const o = plotPos(p); L.push([o.x - 0.9, o.z + plotH(p) / 2]); } if (tem('poco')) L.push(['poco', 1.7, 1.9]); const t = CURT.find(q => Cur.tem(q)); if (t) { const g = Cur.loc(t).gate; L.push([g[0] + 1.2, g[1] + 0.6]); } return L;
  },
  CASAC: [[56, 25.6], [58.8, 22.6], [55.2, 25.9]], CASAJ: [[59.6, 3.7], [57.2, 8.2]],
  cida() {
    const d = S.day, f = this.fase(), C = this.cantos(), c = n => C[n % C.length], u = C[C.length - 1], H = this.CASAC, R = [[CID + 73.4, 13], [CID + 74.2, 20.4], [CID + 62.3, 13.4]][d % 3];
    if (f === 1) return [[7, 9.5, ...C[0]], [9.5, 12.5, ...u], [12.5, 15.5, ...C[C.length - 2]], [15.5, 18, ...C[0]]];
    if (f === 2) return [[7, 9.3, ...C[0]], [9.3, 11.5, ...u], [11.5, 15, ...H[0]], [15, 17.5, ...R], [17.5, 20.5, ...H[2]]];
    if (this.visita(d)) return [[7, 8.5, ...H[1]], [8.5, 10.4, ...c(d)], [10.4, 12, ...c(d + 1)], [12, 16.6, ...R], [16.6, 20.5, ...H[0]]];
    return [[7, 10.5, ...H[d % 2]], [10.5, 15, ...R], [15, 17.8, ...H[1]], [17.8, 20.5, ...H[2]]];
  },
  jacira() {
    const d = S.day, H = this.CASAJ, m = MISSIONS[S.mi], v = !!m && m.k === 'conversas';
    return [v || d % 4 === 2 ? [7, 11.5, -26.4, 12.7] : [7, 11.5, ...H[d % 2]], [11.5, 16, CID + 61.2, 20.4], d % 4 === 0 ? [16, 19.5, -23.4, 13] : [16, 19.5, ...H[(d + 1) % 2]]];
  },
  gd: {}, lug(id) { const g = this.gd[id]; if (g && g.d === S.day && g.t <= simT && simT - g.t < 0.4 && g.s === S) return g.L; const L = this[id](); this.gd[id] = { d: S.day, t: simT, s: S, L }; return L; },
  // ---------- chegar e sair andando ----------
  ag: {},
  visto: (x, z) => Math.abs(x - camX) < PX.wide() / 2 + 0.8 && z - camZ < gHalf() + 2.6 && camZ - z < gHalf() + 0.7,
  anota(id, q) { const m = this.ag[id]; if (!m) { this.ag[id] = { q, t: -99, lj: q ? null : Loja.porta(id) }; return; } const lj = m.lj; m.lj = q ? null : Loja.porta(id); if (!!q === !!m.q && (!q || dist(q[0], q[1], m.q[0], m.q[1]) < 0.3)) return; m.de = m.q || lj || Lares.porta(id); m.q = q; m.t = simT; },
  beira(x) { for (const k of [-0.7, 0.7]) { const z = rz(x) + k * (meiaRua(x) + 0.6) / 0.7; if (!blocked(x, z, 0.3)) return [x, z]; } return [x, rz(x)]; }, // a calçada da estrada
  // longe demais para achar o caminho todo de uma vez: anda pela estrada, um pedaço por vez
  rota(ax, az, bx, bz) { if (Math.abs(bx - ax) < 32) return findPath(ax, az, bx, bz, 0.5) || [[bx, bz]]; const [x, z] = this.beira(ax + Math.sign(bx - ax) * 24), p = findPath(ax, az, x, z, 1) || [[x, z]]; p.longe = 1; return p; },
  // quem acabou de mudar de lugar entra pela beirada da tela, e não aparece do nada
  chega(id, q) {
    const m = this.ag[id]; if (!m || !m.de || simT - m.t > 0.6) return null; const s = Math.abs(m.de[0] - q[0]) < 32 ? m.de : this.beira(q[0] + Math.sign(m.de[0] - q[0]) * 24), L = findPath(s[0], s[1], q[0], q[1], 0.5); if (!L || !L.length) return null; const T = [s, ...L];
    for (let i = T.length - 1; i > 0; i--) { const [x1, z1] = T[i], [x0, z0] = T[i - 1], n = Math.max(1, Math.ceil(dist(x0, z0, x1, z1) / 0.4)); for (let k = 0; k <= n; k++) { const x = lerp(x1, x0, k / n), z = lerp(z1, z0, k / n); if (!this.visto(x, z)) return i === T.length - 1 && !k ? null : { x, z, pt: T.slice(i) }; } } return { x: s[0], z: s[1], pt: L };
  },
  // ---------- ela conta que vai ficar mais em casa, uma vez só ----------
  t: 0,
  recado(dt) {
    if ((this.t -= dt) > 0) return; this.t = 1.5; if (!S.made || S.seen.cidaq || mode !== 'play' || Visita.on || Dentro.on || Duo.socio() || this.fase() < 3 || S.time < 7 || S.time > 20 || Cap.on || Avo.on || Oficio.on || Gesto.on || Lenha.J) return; S.seen.cidaq = 1;
    message('cida', 'A fazenda já anda com as próprias pernas! Vou cuidar mais do meu quintal. De três em três dias passo aí para um café, e a minha casa é a primeira depois da ponte.'); saveLocal();
  },
  // ---------- onde dá para vender para ela ----------
  perto() { const q = Viz.lug0('cida'); return q && q[0] < 44 ? q : null; }, emCasa() { const q = Viz.lug0('cida'); return q && q[0] > 44 && q[0] < 66 ? q : null; },
  // ---------- a frente das casas ----------
  FRENTE: { osvaldo: [1.75, -0.12, 0.85, 0.26], neusa: [1.7, -0.12, 0.8, 0.22], lia: [1.65, -0.12, 0.75, 0.26], helena: [1.7, -0.12, 0.8, 0.26], nando: [1.45, -0.12, 0.8, 0.26], tiao: [1.6, -0.12, 0.8, 0.28], cida: [3.5, 1.05, 0.7, 0.3], jacira: [2.75, -0.35, 0.8, 0.28] },
  monta() { for (const id in this.FRENTE) { const [a, b, u, v] = this.FRENTE[id], [x, z] = LARES[id].d, m = mesh(geo('fr_' + id), MAT.std); m.position.set(x + a, 0.02, z + b); scene.add(m); addCol(x + a, z + b, u, v); } },
};
// o quitandeiro, as contas em ordem, a costura, os livros, a internet, a oficina, o crochê e a horta
model('fr_osvaldo', g => {
  const cx = (x, w) => { g.b(w, 0.4, 0.46, x, 0, 0, [PAL.woodD, PAL.wood], { r: 0.02 }); for (const y of [0.06, 0.22]) g.b(w + 0.03, 0.09, 0.02, x, y, 0.235, PAL.woodL, { r: 0 }); }; cx(-0.42, 0.78); cx(0.42, 0.74);
  for (let i = 0; i < 6; i++) g.s(0.14, -0.66 + (i % 3) * 0.24, 0.44 + (i > 2 ? 0.02 : 0.1), i > 2 ? 0.1 : -0.1, i % 2 ? 0xffb03a : 0xff8a2a, { det: 1 });
  g.b(0.42, 0.3, 0.32, 0.42, 0.4, 0, [0xb8322a, 0xe5533f], { r: 0.03 }); g.c(0.12, 0.12, 0.03, 0.42, 0.56, 0.17, 0xfffaf0, { seg: 12, axis: 'z' }); g.b(0.03, 0.09, 0.02, 0.42, 0.56, 0.2, 0x2b2430, { r: 0 }); g.b(0.06, 0.08, 0.06, 0.42, 0.7, 0, 0x8a94a6, { r: 0 }); g.c(0.28, 0.2, 0.07, 0.42, 0.78, 0, [0x9aa6b8, 0xdfe6ee], { seg: 12 }); for (let i = 0; i < 3; i++) g.s(0.09, 0.32 + i * 0.1, 0.9, i % 2 * 0.05, 0xe5432f, { det: 1 }); g.ao(0.4, 0.86);
});
model('fr_neusa', g => { for (const [x, h, c] of [[-0.6, 0.62, 0], [0, 0.88, 1], [0.6, 1.14, 2]]) { g.c(0.23, 0.17, 0.36, x, 0, 0, [0x1f5a50, 0x3f8f80], { seg: 10 }); g.c(0.26, 0.26, 0.07, x, 0.34, 0, 0xf0c04a, { seg: 10 }); g.b(0.06, h - 0.4, 0.06, x, 0.36, 0, 0x6a4426, { r: 0 }); g.s(0.25, x, h, 0, [0x2f7a3a, 0x7fcc5a], { det: 2 }); } g.ao(0.4, 0.86); });
model('fr_lia', g => {
  g.c(0.2, 0.24, 0.05, -0.45, 0, 0, 0x5b3a22, { seg: 10 }); g.b(0.05, 0.5, 0.05, -0.45, 0.04, 0, 0x5b3a22, { r: 0 }); g.c(0.13, 0.36, 0.5, -0.45, 0.36, 0, [0xd9487c, 0xff8ab4], { seg: 12 }); g.c(0.17, 0.13, 0.32, -0.45, 0.85, 0, [0xe85a90, 0xff9cc0], { seg: 10 }); g.c(0.14, 0.14, 0.06, -0.45, 0.83, 0, 0xfff3d6, { seg: 10 }); g.s(0.07, -0.45, 1.22, 0, 0x5b3a22, { det: 1 });
  g.c(0.34, 0.27, 0.36, 0.4, 0, 0, [0xa87a40, 0xe0b46a], { seg: 12 }); g.c(0.36, 0.36, 0.06, 0.4, 0.34, 0, 0xf0cc88, { seg: 12 }); [[0x3f8fd8, 0.24, 0.1, 0.26], [0xf6bf36, 0.42, -0.08, 0.02], [0x4fb58a, 0.56, 0.08, -0.24]].forEach(([c, x, z, a]) => { g.push(x, 0.26, z, 0, 1, 0, a); g.c(0.095, 0.095, 0.62, 0, 0, 0, [shade(c, 0.86), c], { seg: 8 }); g.c(0.045, 0.045, 0.02, 0, 0.62, 0, 0xfff3d6, { seg: 6 }); g.pop(); }); g.ao(0.4, 0.86);
});
model('fr_helena', g => {
  g.b(0.72, 0.07, 0.42, -0.42, 0.3, 0, PAL.woodL, { r: 0.01 }); for (const s of [-1, 1]) g.b(0.08, 0.3, 0.36, -0.42 + s * 0.28, 0, 0, PAL.woodD, { r: 0 }); [[0x9a4632, 0.6, 0.02], [0x3f6fa8, 0.52, -0.04], [0xf0c04a, 0.44, 0.03]].forEach(([c, w, x], i) => { g.b(w, 0.12, 0.32, -0.42 + x, 0.37 + i * 0.13, 0, c, { r: 0.01 }); g.b(w - 0.06, 0.07, 0.02, -0.42 + x, 0.395 + i * 0.13, 0.16, 0xfff8e6, { r: 0 }); });
  g.push(0.46, 0, 0, 0, 1, -0.14); g.b(0.76, 0.8, 0.16, 0, 0, 0, [0xa08a70, 0xcdb898], { r: 0.06 }); g.tor(0.24, 0.055, 0, 0.42, 0.09, 0x7a5a3c); g.tor(0.12, 0.05, 0.03, 0.42, 0.1, 0x7a5a3c); g.s(0.05, 0.03, 0.42, 0.11, 0x5b3a22, { det: 1 }); g.pop(); g.ao(0.4, 0.86);
});
model('fr_nando', g => {
  g.b(0.56, 0.78, 0.42, -0.44, 0, 0, [0x20242e, 0x3a4150], { r: 0.03 }); g.c(0.19, 0.19, 0.03, -0.44, 0.26, 0.22, 0x9fe0ff, { seg: 14, axis: 'z' }); g.c(0.1, 0.1, 0.03, -0.44, 0.26, 0.24, 0x20242e, { seg: 12, axis: 'z' }); g.c(0.1, 0.1, 0.03, -0.44, 0.58, 0.22, 0xf6bf36, { seg: 12, axis: 'z' });
  for (const a of [-0.32, 0, 0.32]) { g.push(0.44, 0.44, 0, 0, 1, a ? 0.1 : -0.34, a); g.b(0.05, 0.48, 0.05, 0, -0.44, 0, 0x2b2430, { r: 0 }); g.pop(); } g.b(0.05, 0.3, 0.05, 0.44, 0.42, 0, 0x2b2430, { r: 0 }); g.tor(0.27, 0.055, 0.44, 0.88, 0, 0xffffff, { glow: 1.6 }); g.b(0.17, 0.3, 0.05, 0.44, 0.73, 0.02, 0x2f8fd0, { r: 0.01 }); g.ao(0.4, 0.86);
});
model('fr_tiao', g => {
  for (let i = 0; i < 3; i++) { g.c(0.37, 0.37, 0.2, -0.42 + (i === 1 ? 0.03 : 0), i * 0.23, 0, [0x23262e, 0x4a4f5c], { seg: 14 }); g.c(0.31, 0.31, 0.03, -0.42 + (i === 1 ? 0.03 : 0), i * 0.23 + 0.2, 0, 0x15171c, { seg: 14 }); } g.c(0.22, 0.22, 0.03, -0.42, 0.67, 0, 0x5b3a22, { seg: 10 }); const C = [0xffd23f, 0xff8a2f, 0xffffff, 0xffd23f, 0xe8486e]; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; g.blob(0.13, -0.42 + Math.cos(a) * 0.15, 0.78, Math.sin(a) * 0.13, [0x3f8f3f, 0x7dbb48], { det: 1, amp: 0.4, seed: i }); g.s(0.085, -0.42 + Math.cos(a) * 0.17, 0.92, Math.sin(a) * 0.14 + 0.03, C[i], { det: 1 }); }
  g.b(0.68, 0.3, 0.34, 0.42, 0, 0, [0xb8322a, 0xe5533f], { r: 0.02 }); g.b(0.72, 0.08, 0.38, 0.42, 0.3, 0, 0xd8402f, { r: 0.01 }); for (const s of [-1, 1]) g.b(0.05, 0.16, 0.05, 0.42 + s * 0.17, 0.38, 0, 0x2b2430, { r: 0 }); g.b(0.39, 0.05, 0.05, 0.42, 0.52, 0, 0x2b2430, { r: 0 }); g.b(0.12, 0.1, 0.02, 0.42, 0.17, 0.18, 0xf6d05a, { r: 0 }); g.ao(0.4, 0.86);
});
model('fr_cida', g => {
  g.push(-0.38, 0, 0, 0.25); cadeira(PAL.woodL, 0xe0567e)(g); for (const x of [-0.2, 0.2]) { g.b(0.06, 0.07, 0.5, x, 0.02, 0, PAL.woodD, { r: 0 }); g.b(0.06, 0.07, 0.22, x, 0.06, 0.32, PAL.woodD, { r: 0, rx: -0.4 }); g.b(0.06, 0.07, 0.22, x, 0.06, -0.32, PAL.woodD, { r: 0, rx: 0.4 }); g.b(0.06, 0.05, 0.4, x * 1.1, 0.64, 0, PAL.wood, { r: 0 }); } g.pop();
  g.c(0.3, 0.23, 0.27, 0.42, 0, 0.05, [0xa87a40, 0xe0b46a], { seg: 12 }); g.c(0.32, 0.32, 0.05, 0.42, 0.25, 0.05, 0xf0cc88, { seg: 12 }); g.s(0.14, 0.32, 0.36, 0.08, [0xd9487c, 0xff8ab4], { det: 2 }); g.s(0.14, 0.54, 0.36, 0.06, [0x3f8fd8, 0x8fd0ff], { det: 2 }); g.s(0.12, 0.43, 0.42, -0.06, [0xe0a030, 0xffdc6a], { det: 2 }); for (const s of [-1, 1]) g.b(0.03, 0.42, 0.03, 0.43 + s * 0.07, 0.36, 0, 0xfff3d6, { r: 0, rz: s * -0.42 }); g.ao(0.4, 0.86);
});
model('fr_jacira', g => {
  g.b(0.9, 0.07, 0.44, -0.3, 0.38, 0, PAL.woodL, { r: 0.01 }); for (const s of [-1, 1]) g.b(0.08, 0.38, 0.36, -0.3 + s * 0.36, 0, 0, PAL.woodD, { r: 0 }); for (let i = 0; i < 3; i++) { const x = -0.6 + i * 0.3; g.c(0.12, 0.09, 0.17, x, 0.45, 0, [0xb0603a, 0xe08a5a], { seg: 8 }); g.b(0.03, 0.14, 0.03, x, 0.6, 0, 0x5fa346, { r: 0 }); for (const s of [-1, 1]) g.put(gBlob(1, 1, 0), [0x4a9a3a, 0x9ade5a], x + s * 0.08, 0.74 + (i % 2) * 0.05, 0, { sx: 0.1, sy: 0.05, sz: 0.07, rz: s * 0.5 }); }
  g.c(0.19, 0.22, 0.36, 0.52, 0, 0.02, [0x2f7fb8, 0x6fc0ee], { seg: 12 }); g.c(0.16, 0.16, 0.02, 0.52, 0.36, 0.02, 0x1d4f80, { seg: 12 }); g.push(0.68, 0.14, 0.02, 0, 1, 0, -0.9); g.c(0.035, 0.05, 0.36, 0, 0, 0, 0x4a9ad0, { seg: 6 }); g.c(0.09, 0.05, 0.07, 0, 0.36, 0, 0xc9e6f8, { seg: 8 }); g.pop(); g.tor(0.13, 0.03, 0.36, 0.36, 0.02, 0x2f7fb8); g.ao(0.4, 0.86);
});
{ const p0 = Viz.passo; Viz.passo = function (dt) { p0.call(this, dt); Morada.recado(dt); }; }
for (const id of ['cida', 'jacira']) Object.defineProperty(VIZ[id], 'lug', { get: () => Morada.lug(id), configurable: true, enumerable: true });
