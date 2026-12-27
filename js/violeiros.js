'use strict';
// ============================================================
// violeiros.js — a roda de viola na beira do lago (3.36). De noite, sem chuva, o fogo aceso chama os vizinhos: a Jacira toca e a Neusa canta.
// A letra e a melodia foram feitas para o jogo. A cena fica em CAPH.rodav, e a câmera é a das cenas (Cap.corta, em capitulos.js).
// Ninguém é obrigado a nada: o convite espera, a roda volta sempre, e quem quiser só ouvir, só ouve.
// ============================================================
// ---------- peças: tudo pequeno, para contar quem está ali ----------
model('rd_viola', g => {
  const T = [0xb8662a, 0xe09a4c], L = 0x7a3d1c; g.c(0.21, 0.21, 0.1, 0, 0, 0, L, { axis: 'z', seg: 18 }); g.c(0.16, 0.16, 0.1, 0, 0.25, 0, L, { axis: 'z', seg: 16 }); g.c(0.195, 0.195, 0.03, 0, 0, 0.05, T, { axis: 'z', seg: 18 }); g.c(0.145, 0.145, 0.03, 0, 0.25, 0.05, T, { axis: 'z', seg: 16 }); g.b(0.2, 0.12, 0.03, 0, 0.09, 0.05, T, { r: 0 });
  g.c(0.075, 0.075, 0.01, 0, 0.2, 0.068, 0xfff0c8, { axis: 'z', seg: 14 }); g.c(0.055, 0.055, 0.012, 0, 0.2, 0.07, 0x2a1610, { axis: 'z', seg: 12 }); g.b(0.15, 0.03, 0.03, 0, -0.07, 0.07, 0x4a2614, { r: 0 }); g.b(0.055, 0.62, 0.05, 0, 0.36, 0.04, 0x4a2a1a, { r: 0 }); for (let i = 0; i < 5; i++) g.b(0.058, 0.012, 0.01, 0, 0.48 + i * 0.1, 0.068, 0xe8d8a8, { r: 0 });
  for (const x of [-0.016, 0.016]) g.b(0.008, 1.02, 0.006, x, -0.06, 0.078, 0xfff6dc, { r: 0 }); g.b(0.1, 0.17, 0.045, 0, 0.97, 0.03, [0x5a2e18, 0x7a4426], { r: 0.01 }); for (const s of [-1, 1]) for (const y of [1.01, 1.07]) g.b(0.03, 0.022, 0.03, s * 0.062, y, 0.03, 0xf0d890, { r: 0 }); g.b(0.03, 0.2, 0.012, 0.07, 0.8, 0.05, 0xd8302c, { r: 0, rz: 0.4 }); g.b(0.03, 0.16, 0.012, 0.09, 0.84, 0.05, 0xf6bf36, { r: 0, rz: 0.75 });
});
model('rd_caneca', g => { g.c(0.075, 0.07, 0.12, 0, 0, 0, [0xd6dee8, 0xffffff], { seg: 12 }); g.c(0.078, 0.078, 0.018, 0, 0.11, 0, 0x2f6fc0, { seg: 12 }); g.c(0.06, 0.06, 0.01, 0, 0.121, 0, 0x4a2a18, { seg: 12 }); g.b(0.05, 0.02, 0.02, 0.09, 0.08, 0, 0x2f6fc0, { r: 0 }); g.b(0.02, 0.06, 0.02, 0.11, 0.03, 0, 0xffffff, { r: 0 }); });
model('rd_cesta', g => { g.c(0.26, 0.2, 0.2, 0, 0, 0, [0x9a6430, 0xcf9a58], { seg: 14 }); for (const y of [0.05, 0.12]) g.c(0.262, 0.25, 0.02, 0, y, 0, 0x7a4a24, { seg: 14 }); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) g.b(0.09, 0.03, 0.09, -0.13 + i * 0.09, 0.19 + ((i + j) % 2) * 0.004, 0.1 + j * 0.09, (i + j) % 2 ? 0xffffff : 0xe0403a, { r: 0 }); for (const [x, z, a] of [[-0.1, -0.06, 0.3], [0.04, -0.1, -0.2], [0.13, -0.02, 0.5]]) { g.push(x, 0.16, z, a); g.c(0.05, 0.06, 0.22, 0, 0, 0, [0xe8a81e, 0xffd850], { seg: 8 }); for (const s of [-1, 1]) g.b(0.04, 0.17, 0.03, s * 0.055, 0, 0, [0x4a8a30, 0x7fbf4a], { r: 0, rz: s * -0.3 }); g.pop(); } });
model('rd_estojo', g => { g.b(0.46, 0.1, 1.12, 0, 0, 0, [0x3a2014, 0x5c3522], { r: 0.05 }); g.b(0.36, 0.02, 1, 0, 0.09, 0, [0x8a1c2c, 0xc83048], { r: 0.03 }); g.b(0.46, 0.44, 0.06, -0.25, 0.06, 0, [0x3a2014, 0x5c3522], { r: 0.03, ry: 1.571 }); g.b(0.16, 0.012, 0.22, 0.04, 0.11, 0.2, 0xfff3d6, { r: 0, ry: 0.3 }); for (let i = 0; i < 4; i++) g.b(0.1, 0.006, 0.012, 0.04, 0.121, 0.13 + i * 0.045, 0x5a4a3a, { r: 0, ry: 0.3 }); for (const [x, z] of [[-0.08, -0.3], [0.03, -0.36], [0.08, -0.22]]) g.c(0.03, 0.03, 0.012, x, 0.108, z, 0xf6cf4a, { seg: 8 }); });
model('rd_manta', g => { const C = [0xc8364a, 0xf6bf36, 0x2f7a8a, 0xfff0d0]; for (let i = 0; i < 9; i++) g.b(1.5, 0.025, 0.13, 0, 0, -0.52 + i * 0.13, C[[0, 3, 0, 1, 2, 1, 0, 3, 0][i]], { r: 0 }); for (const s of [-1, 1]) for (let i = 0; i < 9; i++) g.b(0.07, 0.015, 0.03, s * 0.78, 0, -0.52 + i * 0.13, 0xfff0d0, { r: 0 }); });
model('rd_espeto', g => { g.push(0, 0, 0, 0, 1, 1); g.c(0.014, 0.018, 0.74, 0, 0, 0, 0x7a5234, { seg: 6 }); g.c(0.05, 0.055, 0.24, 0, 0.46, 0, [0xd8902a, 0xffcf50], { seg: 8 }); for (const y of [0.5, 0.6]) g.b(0.06, 0.03, 0.03, 0.01, y, 0.045, 0x7a4014, { r: 0 }); g.pop(); });
// a pilha de lenha rachada: o miolo claro virado para a frente, para dar para ver o que é
model('rd_lenha', g => { const P = [[-0.36, 0], [-0.12, 0], [0.12, 0], [0.36, 0], [-0.24, 0.2], [0, 0.2], [0.24, 0.2], [-0.12, 0.4], [0.12, 0.4]]; P.forEach(([x, y], i) => { const q = (i * 7 % 3 - 1) * 0.03; g.c(0.115, 0.115, 0.62, x, y + 0.115, q, [0x5a3420, 0x8a5634], { axis: 'z', seg: 10 }); g.c(0.092, 0.092, 0.02, x, y + 0.115, q + 0.31, [0xd8a868, 0xf4d09a], { axis: 'z', seg: 10, glow: -0.22 }); g.c(0.04, 0.04, 0.012, x, y + 0.115, q + 0.325, 0xb8803c, { axis: 'z', seg: 8 }); }); for (const s of [-1, 1]) g.b(0.05, 0.5, 0.05, s * 0.52, 0, 0, [PAL.woodD, PAL.wood], { r: 0 }); });
for (let i = 0; i < 4; i++) model('rd_lua' + i, g => { const W = [0.5, 0.92, 1.16, 1.2, 1.02, 0.66, 0.9, 0.42, 0.6], D = [[0, 0.04, -0.03, 0.02, -0.05, 0.08, -0.12, 0.16, -0.2], [0.03, -0.03, 0.04, -0.04, 0.06, -0.08, 0.14, -0.1, 0.12], [-0.02, 0.03, 0.03, 0.05, -0.02, 0.12, -0.05, -0.18, 0.06], [0.02, -0.02, -0.05, 0.03, 0.04, -0.12, 0.08, 0.12, -0.1]][i]; W.forEach((w, k) => g.b(w * (0.94 + ((i + k) % 3) * 0.06), 0.012, k < 5 ? 0.13 : 0.075, D[k], 0, -0.36 + k * 0.17, k < 5 ? 0xfff8dc : 0xf4ecc8, { r: 0, glow: 0.7 })); });
// a lembrança: a roda inteira dentro de uma redoma de vidro, com o fogo aceso
model('mv_rodinha', g => {
  g.c(0.21, 0.23, 0.06, 0, 0, 0, [0x5a3420, 0x8a5634], { seg: 20 }); g.c(0.19, 0.19, 0.02, 0, 0.055, 0, [0x3f7f3a, 0x6fb04a], { seg: 20 }); g.c(0.07, 0.07, 0.012, 0, 0.07, 0, 0xc89a62, { seg: 12 }); for (let i = 0; i < 5; i++) { const a = -1.9 + i * 0.95; g.c(0.022, 0.026, 0.035, Math.sin(a) * 0.13, 0.072, -Math.cos(a) * 0.1, [0x7a4a2a, 0xd0a068], { seg: 8 }); }
  g.b(0.075, 0.018, 0.02, 0, 0.078, 0, 0x5a3420, { r: 0, ry: 0.5 }); g.b(0.075, 0.018, 0.02, 0, 0.078, 0, 0x5a3420, { r: 0, ry: -0.6 }); g.c(0.004, 0.03, 0.1, 0, 0.09, 0, [0xe8481c, 0xffa030], { seg: 8, glow: 1.5 }); g.c(0.003, 0.016, 0.055, 0, 0.092, 0.018, 0xffe88a, { seg: 6, glow: 1.6 }); g.b(0.022, 0.05, 0.012, 0.11, 0.09, -0.02, [0xb8662a, 0xe09a4c], { r: 0, rz: -0.3 }); g.b(0.01, 0.06, 0.008, 0.122, 0.13, -0.02, 0x4a2a1a, { r: 0, rz: -0.3 });
  for (let i = 0; i < 16; i++) { const a = (i + 0.5) / 16 * Math.PI, x = Math.cos(a) * 0.187, y = 0.07 + Math.sin(a) * 0.27; g.b(0.014, 0.056, 0.014, x, y - 0.028, 0, 0xbfe2f0, { r: 0, rz: Math.atan2(Math.sin(a) * 0.187, Math.cos(a) * 0.27) }); } g.b(0.016, 0.09, 0.01, -0.125, 0.17, 0.03, 0xffffff, { r: 0, rz: -0.28 }); g.b(0.016, 0.03, 0.01, -0.142, 0.12, 0.03, 0xffffff, { r: 0, rz: -0.1 }); g.s(0.024, 0, 0.375, 0, 0xf6cf4a, { det: 1 }); g.c(0.03, 0.045, 0.02, 0, 0.335, 0, 0xf6cf4a, { seg: 10 });
});
MOV.rodinha = { id: 'rodinha', nm: 'Roda na redoma', w: 1, h: 1, p: 0, lv: 1, o: { g: 'ano', m: 1, luz: 1.1 }, g: 'ano', ds: 'Uma noite inteira de viola, do tamanho da palma da mão.' };

// ---------- a beira do lago, à noite ----------
const RDF = [12, 7.7]; // o fogo
CENAR.rodav = capCampo({
  W: 24, D: 14, sem: 47, terra: [[8.3, 5.2, 15.7, 10.7, 2.5], [-30, 13, 54, 15, 0.5]], agua: [12.4, 0.1, 17, 3.7], mata: (x, z) => _campoAgua([12.4, 0.1, 17, 3.7], x, z) > 1.5 && (z < 0 || Math.abs(x - 12) > 12.6),
  arv: [['ipe1', 3.6, 6, 1.25], ['mango', 20.9, 5.8, 1.15], ['palm', 1.2, 9, 1.15], ['ipe0', 23.4, 9.4, 1.1]],
  m: [['rock0', 5.9, 5.1, 0.6, 1.1], ['rock1', 18.6, 4.9, 0.3, 0.9], ['bush2', 5, 9.9], ['bush1', 19.4, 9.7], ['canoa', 7.3, 3.1, 0.32, 1.15], ['tronco', 17.6, 8.8, 0.5, 0.95, [0.7, 0.34]]], vago: (x, z) => Math.hypot(x - 12, (z - 7.9) * 1.25) < 4.6,
  f(c, D) { for (const [n, x, z] of [['junco', 4.2, 4.5], ['junco', 3.5, 4.8], ['junco', 16.9, 4.2], ['junco', 17.6, 4.4], ['junco', 20.6, 4], ['flor2', 6.4, 8.3], ['flor0', 6.9, 9], ['flor1', 17.4, 6.9], ['flor3', 18.2, 7.4]]) { const q = PX.snap(new THREE.Vector3(x + Dentro.X, 0, z)), m = new THREE.Mesh(c.sg(n), Spr.mat); m.position.set(q.x - Dentro.X, 0, q.z); D.g.add(m); } },
});

// ---------- a moda ----------
// cada linha: a letra, as durações (em colcheias, doze por linha) e as notas (semitons a partir do dó central)
const MODA = {
  b: 0.262, L: [
    ['Acende o fogo, que a noite', [1, 2, 1, 2, 1, 1, 3, 1], [2, 7, 9, 11, 9, 11, 14, 11], 'G G'], ['vem descendo devagar.', [1, 1, 2, 1, 1, 2, 4], [12, 12, 16, 14, 12, 11, 9], 'C D'], ['Quem tem pressa perde a lua', [1, 1, 2, 1, 2, 1, 3, 1], [11, 11, 14, 11, 12, 11, 16, 12], 'Em C'], ['que veio se debruçar.', [1, 2, 1, 1, 1, 2, 4], [9, 14, 12, 11, 9, 9, 7], 'D G'],
    ['Terra boa é onde a gente', [1, 1, 2, 1, 2, 1, 3, 1], [2, 7, 11, 9, 11, 9, 14, 11], 'G G'], ['planta junto e vê nascer.', [1, 1, 2, 1, 2, 1, 4], [12, 12, 16, 14, 12, 11, 9], 'C D'], ['Quem chegou de mala e cuia', [1, 1, 2, 1, 2, 1, 3, 1], [11, 11, 14, 11, 12, 11, 16, 12], 'Em C'], ['hoje é daqui sem saber.', [1, 1, 1, 2, 1, 2, 4], [9, 9, 11, 14, 12, 9, 7], 'D G'],
    ['Deixa a brasa conversando', [1, 1, 2, 1, 1, 2, 3, 1], [16, 16, 19, 16, 14, 12, 14, 11], 'C G'], ['com o que a gente guardou.', [1, 1, 1, 2, 1, 2, 4], [12, 12, 11, 12, 9, 11, 14], 'Am D'], ['Fogo pequeno alumia', [2, 1, 1, 2, 1, 1, 3, 1], [14, 11, 9, 11, 12, 14, 16, 12], 'G C'], ['o rumo de quem voltou.', [1, 2, 1, 1, 2, 1, 4], [12, 14, 12, 11, 9, 6, 7], 'D G']],
  SOLO: [['', [12], [null], 'G C'], ['', [12], [null], 'G D']],
};

const Violeiros = {
  bt: 0, li: null, i: 0, jt: 0, vl: 1, sl: 0, noi: null, ch: 0,
  dur: L => L[1].reduce((a, b) => a + b, 0) * MODA.b,
  // ---------- som: a viola dedilha o tempo todo, e a voz entra quando há letra. Chamada pela música de audio.js ----------
  toca(next, ac) {
    if (!Som.liga()) return next; const mus = Som.K.mus, hz = n => 261.63 * Math.pow(2, n / 12); if (this.pe) { this.pe = 0; next = Math.max(ac.currentTime + 0.04, Math.min(next, ac.currentTime + 0.3)); }
    while (next < ac.currentTime + 0.5) {
      const L = this.li || MODA.SOLO[this.sl], at = next - ac.currentTime, i = this.i, c = i % 6, H = L[3].split(' '), A = Som.AC[H[(i / 6 | 0) % H.length]], v = this.vl, hum = () => at + Math.random() * 0.012;
      if (v) { if (c === 0) Som.viola(hz(A[0] - 24 < -17 ? A[0] - 12 : A[0] - 24), at, 0.1 * v, mus, 1.5); else Som.viola(hz([0, A[1], A[2], A[0] + 12, A[2], A[1]][c] - 12), hum(), (c === 3 ? 0.05 : 0.036) * v, mus, 0.8); }
      if (this.li && i === 0) { let t = at; L[1].forEach((d, k) => { const f = hz(L[2][k]), s = d * MODA.b; Som.sopra(f / 2, s * 0.96, t, 0.05, mus); Som.sopra(f, s * 0.96, t, 0.014, mus); if (this.jt) { const q = Som.terca(L[2][k], A); Som.sopra(hz(q) / 2, s * 0.94, t + 0.01, 0.026, mus); } t += s; }); }
      next += MODA.b; if (++this.i >= 12) { this.i = 0; if (this.li) { this.li = null; this.sl = 0; } else this.sl = (this.sl + 1) % MODA.SOLO.length; }
    } return next;
  },
  // ---------- quem está sentado também tem gesto. Cada um segue a música, um pouco antes ou um pouco depois ----------
  // aL, zL: braço esquerdo para a frente e para o lado · aR, zR: braço direito · bz, bx: o corpo · hz: a cabeça
  G: {
    viola: (b, f) => { const s = Math.sin(b * Math.PI * 2); return { aL: -1.18, zL: -0.62 + Math.sin(b * 0.7) * 0.04, aR: -0.98 + s * 0.13, zR: -0.7 + s * 0.07, bz: Math.sin(b * 1.05) * 0.05, bx: 0.08, hz: Math.sin(b * 1.05 + 0.4) * 0.09, hx: 0.1 }; },
    canta: b => ({ aL: -0.95 + Math.sin(b * 0.52) * 0.3, zL: -0.34, aR: -1.42, zR: -0.86, bz: Math.sin(b * 1.05) * 0.06, bx: -0.05, hz: Math.sin(b * 1.05) * 0.1, hx: -0.12 }),
    ouve: (b, f) => ({ aL: -1.1, zL: 0.14, aR: -1.1, zR: -0.14, bz: Math.sin(b * 1.05 + f) * 0.055, bx: 0.02, hz: Math.sin(b * 1.05 + f) * 0.07, hx: 0 }),
    palma: (b, f) => { const c = Math.pow(Math.abs(Math.sin((b + f * 0.05) * Math.PI)), 0.6); return { aL: -1.45, zL: lerp(0.42, -0.2, c), aR: -1.45, zR: lerp(-0.42, 0.2, c), bz: Math.sin(b * 1.05) * 0.05, bx: 0.03, hz: Math.sin(b * 1.05) * 0.06, hx: 0 }; },
    queixo: (b, f) => ({ aL: -1.0, zL: 0.42, aR: -2.02, zR: -0.5, bz: 0.03, bx: 0.1, hz: 0.12 + Math.sin(b * 0.5 + f) * 0.03, hx: 0.05 }),
    fogo: (b, f) => ({ aL: -1.42 + Math.sin(b * 1.4 + f) * 0.05, zL: 0.12, aR: -1.42 - Math.sin(b * 1.4 + f) * 0.05, zR: -0.12, bz: 0, bx: 0.12, hz: 0, hx: 0.04 }),
    cafe: (b, f) => { const u = (b * 0.13 + f) % 1, k = smooth(0.1, 0.2, u) * (1 - smooth(0.42, 0.52, u)); return { aL: -1.05, zL: 0.2, aR: lerp(-1.2, -2.05, k), zR: lerp(-0.3, -0.46, k), bz: Math.sin(b * 1.05 + f) * 0.03, bx: 0, hz: 0, hx: k * -0.12 }; },
    ceu: (b, f) => ({ aL: -0.7, zL: -0.24, aR: -0.7, zR: 0.24, bz: Math.sin(b * 0.6 + f) * 0.03, bx: -0.12, hz: Math.sin(b * 0.4 + f) * 0.06, hx: -0.34 }),
    perto: (b, f) => ({ aL: -1.1, zL: 0.3, aR: -1.1, zR: -0.3, bz: 0.13 + Math.sin(b * 1.05) * 0.03, bx: 0.02, hz: 0.24, hx: 0.02 }),
  },
  senta(p, k, f, ja) { // troca o gesto devagar, sem pulo
    p.rdk = k; p.rdf = f || 0; if (p.gsen) return; const q = {}; let w = ja ? 1 : 0; p.gsen = (p, dt) => { const g = Violeiros.G[p.rdk](Violeiros.bt, p.rdf), m = 1 - Math.exp(-dt * (w ? 7 : 400)); w = 1; for (const n in g) q[n] = (q[n] === undefined ? g[n] : q[n] + (g[n] - q[n]) * (p.rdk === 'palma' || p.rdk === 'viola' ? Math.max(m, 0.5) : m)); p.aL.rotation.x = q.aL; p.aL.rotation.z = q.zL; p.aR.rotation.x = q.aR; p.aR.rotation.z = q.zR; p.body.rotation.z = q.bz; p.body.rotation.x = q.bx; p.he.rotation.z = q.hz; p.he.rotation.x += q.hx; };
  },
  solta(p) { if (!p.gsen) return; p.gsen = null; p.body.rotation.z = p.body.rotation.x = 0; p.he.rotation.z = 0; p.aL.rotation.z = p.aR.rotation.z = 0; },
  gesto(L, k, h, s) { L.forEach((n, i) => { const a = n === 'p' ? null : Cap.A[n], p = a ? a.p : n === 'p' ? P.body : null; if (!p) return; this.fila.push({ t: i * 0.23 + Math.random() * 0.2, f: () => { this.senta(p, k, p.rdf || i * 1.7); if (h) p.sente(h, s || 5); } }); }); },
  fila: [],
  // ---------- a letra na tela: só texto, na faixa de baixo ----------
  letra(t) { let e = document.getElementById('rdl'); if (t === null) { if (e) e.remove(); return; } if (!e) { e = document.createElement('div'); e.id = 'rdl'; $('cap').appendChild(e); } if (!t) { e.classList.remove('on'); return; } e.innerHTML = `${svg('musica')}<span>${esc(t)}</span>`; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); },
  // canta uma linha inteira e espera por ela
  async canta(c, n, quem) { const L = MODA.L[n]; this.li = L; this.i = 0; this.pe = 1; this.bt = Math.round(this.bt / 6) * 6; this.letra(L[0]); const s = this.dur(L); for (const q of quem) { const p = q === 'p' ? P.body : c.A[q] && c.A[q].p; if (p) p.fala(s * 0.86); } await c.espera(s); },
  async ponte(c, n) { this.li = null; this.i = 0; this.sl = 0; this.pe = 1; this.letra(''); await c.espera(12 * MODA.b * (n || 1)); },
  // ---------- quando a roda existe, no vale de verdade ----------
  LUG: [-34.6, 27.2],
  viveu: () => !!(S.rv && S.rv.n), pode: () => S.made && S.lv >= 4 && (S.mi | 0) >= 4 && Object.keys(VIZ).filter(id => Viz.cor(id) > 0).length >= 3,
  // o convite que ainda não foi aceito vale em qualquer noite sem chuva. Depois, a roda se junta uma noite em cada cinco
  noite(h) { h = h === undefined ? S.time : h; return !!S.rv && h >= 18.6 && h < 22.6 && S.rain < 0.2 && (!S.rv.n || S.day % 5 === 2); },
  ronda() { // chamada de tempos em tempos. Um convite só, e outro aviso apenas nas noites de roda
    if (Duo.socio() || mode !== 'play' || sheetOn || Visita.on || Cap.on || Avo.on) return; const V = S.rv;
    if (!V) { if (S.time < 15 || S.time > 21 || S.rain > 0.1 || !this.pode()) return; S.rv = { c: S.day, n: 0 }; message('jacira', 'Hoje à noite tem fogo e viola na beira do lago, do outro lado da estrada. Leve só a vontade. Se não der hoje, a gente acende de novo amanhã.'); saveLocal(); return; }
    if (V.n && V.v !== S.day && this.noite() && S.time < 21) { V.v = S.day; message('jacira', 'Noite de roda! O fogo já está aceso na beira do lago.', 1); }
  },
  abre() { const e = Cap.impede(); if (e) { toast(e); return; } Cap.abre('rodav', 0, this.viveu() ? 1 : 0); },
  // o que vem de fora: só três números
  limpa(o) { if (!o || typeof o !== 'object' || Array.isArray(o)) return undefined; const n = v => typeof v === 'number' && isFinite(v) ? Math.max(0, Math.min(1e6, Math.round(v))) : 0, r = { c: n(o.c), n: n(o.n) }; if (o.v !== undefined) r.v = n(o.v); if (o.d !== undefined) r.d = n(o.d); return r; },
};

// ---------- a cena ----------
Object.defineProperty(GENTE, 'rodav', { value: Object.assign({}, GENTE.jacira, { c: '#d9713a' }), enumerable: false }); // quem aparece na pausa
{
  const T = 0.3, LUGR = { jacira: [9.75, 5.95, 0.78], neusa: [12, 5.2, 0], cida: [14.25, 5.95, -0.78], osvaldo: [8.75, 7.75, 1.3], lia: [15.25, 7.75, -1.3], nando: [9.3, 9.65, 2.25], tiao: [14.7, 9.65, -2.25] }, VAGO = [[10.75, 10.35, 2.72], [12, 10.65, Math.PI], [13.25, 10.35, -2.72]], EMPE = { bia: [7.35, 6.1, 1.1], helena: [16.65, 6.1, -1.1] };
  const V = Violeiros, luzes = (c, k) => { c.luz = [[c.ox + RDF[0], c.oz + RDF[1], 3 + k * 3.4, 2.4 + k * 2.9, 0.5, 0.8 + k * 0.55], [c.ox + 14, 1.3, 3.4, 1.5, 0, 0]]; c.brilha(); };
  const chega = async (c, n, x, z, t, g) => { await c.espera(t); const L = LUGR[n] || EMPE[n], a = c.ator(n, x, z, 0, { olha: 0 }); await a.vai(L[0], L[1], L[2], { reto: 1, v: 2.2 }); if (LUGR[n]) { c.som('ui'); a.poe(L[0], L[1], L[2], { sit: 1, y: T }); V.senta(a.p, g || 'fogo', x); } a.sente('feliz', 4); };
  Object.defineProperty(CAPH, 'rodav', { enumerable: false, value: [{
    ic: 'rd_viola', icb: 'musica', h: [0, 0], hc: 20.6, fica: 1, sub: 'Noite no vale', cap: { t: 'A roda de viola' }, set: 'rodav', tema: 'rodav', p: [12, 12.2, Math.PI], z: 0.9,
    zera() { V.fila = []; V.li = null; V.i = V.sl = V.jt = 0; V.vl = 0.7; V.pe = 1; this.lg = 0.25; },
    ini(c) {
      const t = (x, z, i) => c.poe('t' + i, 'toco', x, z, { ry: i, s: 1.12 }); let i = 0; for (const k in LUGR) t(LUGR[k][0], LUGR[k][1] - 0.02, i++); for (const [x, z] of VAGO) t(x, z, i++);
      for (const k of ['jacira', 'neusa', 'cida', 'osvaldo']) { const [x, z, r] = LUGR[k], a = c.ator(k, x, z, r, { sit: 1, y: T }); V.senta(a.p, { jacira: 'viola', neusa: 'fogo', cida: 'fogo', osvaldo: 'cafe' }[k], i++, 1); c.bate(x, z, 0.28, 0.24); }
      const v = mesh(geo('rd_viola'), MAT.std); v.scale.setScalar(0.92); v.position.set(0.17, 0.46, 0.31); v.rotation.set(-0.3, 0.05, 0.8); c.A.jacira.p.body.add(v); const m = mesh(geo('rd_caneca'), MAT.std); m.position.set(0, -0.36, 0.05); m.scale.setScalar(1.3); m.rotation.x = 1.3; c.A.osvaldo.p.aR.add(m);
      c.poe('fog', 'fogueira', RDF[0], RDF[1], { s: 0.6, bate: [0.42, 0.36] }); for (const [k, x, z, r] of [['e0', 11.25, 7.1, 0.6], ['e1', 12.72, 7.05, -0.5]]) { const e = c.poe(k, 'rd_espeto', x, z, { s: 1 }); e.rotation.z = r * -0.75; e.rotation.x = 0.16; }
      c.poe('lenha', 'rd_lenha', 15.1, 11.75, { ry: -0.2, s: 1.1, bate: [0.5, 0.3] }); c.poe('cesta', 'rd_cesta', 15.25, 6.35, { ry: 0.4, s: 1.05 }); c.poe('est', 'rd_estojo', 8.55, 5.0, { ry: 0.55 }); c.poe('man', 'rd_manta', 16.9, 7.7, { ry: -0.5, s: 0.95 }); c.poe('bul', 'mv_bulee', 13.05, 8.1, { s: 1.15 }); c.poe('c0', 'rd_caneca', 13.45, 8.35, { ry: 1, s: 1.4 }); c.poe('c1', 'rd_caneca', 13.6, 6.35, { ry: -0.6, s: 1.4 }); c.poe('c2', 'rd_caneca', 11.4, 5.5, { ry: 2, s: 1.4 }); c.poe('vio', 'mv_violeta', 16.3, 7.45, { s: 1 });
      this.lu = [0, 1, 2, 3].map(k => c.poe('lu' + k, 'rd_lua' + k, 14, 1.35, { y: 0.05, s: 1.25, leve: 1 })); this.lg = c.ja ? 1 : 0.25; luzes(c, this.lg); if (c.ja) { c.pega('fog').scale.setScalar(1.12); for (const k of ['lia', 'nando', 'tiao']) { const [x, z, r] = LUGR[k]; V.senta(c.ator(k, x, z, r, { sit: 1, y: T }).p, 'ouve', i++, 1); } for (const k in EMPE) c.ator(k, EMPE[k][0], EMPE[k][1], EMPE[k][2], { olha: 0 }); c.sentar(VAGO[1][0], VAGO[1][1], T, VAGO[1][2]); V.senta(P.body, 'ouve', 2, 1); }
    },
    passo(c, dt) {
      V.bt += dt / (MODA.b * 2); this.tl = (this.tl || 0) + dt; if (this.lu) { const k = (this.tl / 0.32 | 0) % 4; this.lu.forEach((m, i) => { m.visible = i === k; }); } for (let i = V.fila.length - 1; i >= 0; i--) { const q = V.fila[i]; if ((q.t -= dt) <= 0) { V.fila.splice(i, 1); q.f(); } }
      if ((this.ts = (this.ts || 0) - dt) <= 0 && c.tem('fog')) { this.ts = 0.5 - this.lg * 0.22 + Math.random() * 0.3; spark(RDF[0] + c.ox + (Math.random() - 0.5) * 0.4, 0.7, RDF[1] + c.oz, [0xffb040, 0xff7a20, 0xffe08a], 1, { s: 0.35, up: 2, r: 0.045, l: 1.3, w: 0 }); }
    },
    sai() { V.letra(null); V.fila = []; V.li = null; V.solta(P.body); },
    async f(c) {
      const me = this, cresce = k => { me.lg = k; luzes(c, k); const m = c.o.fog; m.s = 0.6 + k * 0.52; c.pula1('fog'); };
      await c.espera(1.5); await c.fala('cida', 'Olha quem veio! Chega mais. O fogo está fraquinho, mas o abraço está quente.', null, 'feliz');
      await c.tarefa('Dê lenha ao fogo', 'brilho', [{ x: 15.1, z: 11.75, hx: 0.5, hz: 0.3, t: 'Pegar lenha', mk: 1.5, a: 'pega', fim() { c.leva('len_tora'); } }, { x: RDF[0], z: RDF[1], hx: 0.4, hz: 0.35, r: 0.9, n: 3, on: () => c.pts.length < 2, t: 'Pôr no fogo', mk: 2, a: { k: 'entrega', n: 1, d: 0.5, som: 'machado' }, bate(k) { if (k === 1) c.leva(0); cresce([0.25, 0.5, 0.75, 1][k]); c.faisca(RDF[0], 0.6, RDF[1], [0xffb040, 0xffe08a, 0xff7a20], 9, { up: 3, s: 1.3, r: 0.05, l: 1 }); } }]);
      c.balao('osvaldo', 'Agora sim!'); V.gesto(['cida', 'neusa'], 'fogo', 'feliz'); const vem = c.juntos(chega(c, 'tiao', 17.6, 13.4, 0.1), chega(c, 'nando', 6, 13.2, 0.7), chega(c, 'lia', 19.6, 10.2, 1.1), chega(c, 'bia', 3.4, 8.6, 1.6), chega(c, 'helena', 21, 8, 0.5)); await c.vai(11.6, 9.3, Math.PI); await c.espera(1.6); await c.fala('tiao', 'Eu vi o clarão lá da estrada! Parei o caminhão no meio da curva. Brincadeira. Parei no acostamento.', null, 'feliz'); await vem;
      await c.fala('jacira', 'Fogo bom chama gente. E gente boa chama moda. Escolha um lugar na roda!', null, 'feliz');
      const l = await c.tarefa('Escolha um lugar', 'brilho', VAGO.map(([x, z, r], i) => ({ x, z, i, r: 0.7, t: 'Sentar aqui', mk: 1.2, a: { k: 'mao', n: 1, d: 0.25 }, sr: r })), { um: 1 }); c.sentar(l.x, l.z, T, l.sr); V.senta(P.body, 'fogo', 1); c.foco(12, 7.6); await c.espera(0.7); c.foco();
      const ja = S.vz && S.vz.neusa && S.vz.neusa.h > 3; const r = await c.fala('neusa', ja ? 'Depois do coreto, ninguém me segura. Mas aqui é diferente. Aqui dá para ver o rosto de vocês.' : 'Eu? Eu só canto no chuveiro. E com a porta trancada.', ['Canta, Neusa!', 'Olha só para o fogo'], ja ? 'calma' : 'surpresa');
      await c.fala('neusa', r ? 'Só para o fogo. Isso eu consigo. Jacira, no tom de sempre?' : 'Se eu desafinar, a culpa é do sereno. Jacira, no tom de sempre?', null, 'feliz'); await c.fala('jacira', 'No tom de sempre. Respira e entra quando quiser.', null, 'calma');
      // a moda: cada linha tem o seu plano. Aberto, mão, rosto, fogo, lago
      await c.espera(0.35); V.gesto(['cida', 'osvaldo', 'nando', 'tiao', 'lia', 'p'], 'ouve'); V.vl = 1; const O = ['cida', 'osvaldo', 'nando', 'tiao', 'lia'];
      c.corta(9.85, 5.6); await V.ponte(c, 1); V.senta(c.A.neusa.p, 'canta'); c.A.neusa.sente('calma', 20);
      c.corta(11.4, 6.1, 'meio'); await V.canta(c, 0, ['neusa']); await V.canta(c, 1, ['neusa']); c.corta(13.4, 2.2, 'meio'); await V.canta(c, 2, ['neusa']); c.corta('neusa'); await V.canta(c, 3, ['neusa']);
      V.gesto(['nando'], 'queixo', 'calma', 12); V.gesto(['osvaldo'], 'cafe', 'calma', 12); c.corta(12, 7.3); await V.ponte(c, 1);
      c.corta(12, 9, 'meio'); await V.canta(c, 4, ['neusa']); await V.canta(c, 5, ['neusa']); c.A.lia.sente('amor', 9); V.senta(c.A.lia.p, 'queixo', 2); c.corta('lia'); await V.canta(c, 6, ['neusa']); c.corta(13.6, 7, 'meio'); await V.canta(c, 7, ['neusa']);
      V.letra(''); V.li = null; c.longe(); const k = await c.fala('neusa', 'A última é de todo mundo. Vem comigo?', ['Cantar junto', 'Só ouvir'], 'feliz'); V.jt = 1; if (!k) P.body.sente('feliz', 20); V.gesto(O.concat(['p']), 'palma', 'feliz', 14); for (const n in EMPE) c.A[n].faz('palmas', '', 9); await c.espera(0.3); await V.ponte(c, 0.5);
      const J = k ? ['neusa'].concat(O) : ['neusa', 'p'].concat(O); c.corta(12, 7.9, 'meio'); await V.canta(c, 8, J); V.senta(c.A.cida.p, 'perto', 1); c.A.cida.sente('amor', 9); c.corta('cida'); await V.canta(c, 9, J); c.longe(); c.foco(12, 7.4); await V.canta(c, 10, J); await V.canta(c, 11, J); V.letra(''); V.vl = 0.6; V.sl = 1; V.gesto(O.concat(['p']), 'ceu', 'calma', 6); c.corta(12, 7.3); await c.espera(1.9); c.longe();
      // cada um reage no seu tempo
      c.foco(12, 7.4); V.senta(c.A.tiao.p, 'palma'); c.A.tiao.sente('feliz', 6); c.som('torcida'); await c.espera(0.5); V.gesto(['osvaldo', 'lia', 'cida', 'nando', 'p'], 'palma', 'feliz', 6); for (const n in EMPE) c.A[n].faz('palmas', '', 2.4); await c.espera(1.7); c.foco();
      await c.fala('neusa', 'Fui eu? Fui eu mesma que cantei isso?', null, 'surpresa'); V.gesto(O.concat(['p']), 'ouve'); await c.fala('osvaldo', 'Foi. Até o peixe parou de pular para escutar.', null, 'feliz'); await c.fala('lia', 'Eu vim para passar um mês. Olha eu aqui, sabendo a letra.', null, 'amor');
      await c.fala('cida', 'O meu Firmino sentava bem aí, nesse toco. Errava a letra inteira e cantava mais alto que todo mundo.', null, 'calma'); await c.fala('jacira', 'Então o lugar já tem dono de novo. Quem vai puxar a próxima?', null, 'feliz'); V.vl = 0.8; c.foco(12, 6.4); await c.conta('A roda só acabou quando a lenha acabou. E a lenha era muita.');
    },
    premia(c) {
      const R = S.rv || (S.rv = { c: S.day, n: 0 }), xp = 50 + S.lv * 12, h1 = S.time, r = c.r0, nv = !R.n; R.n = 1; if (nv) recebe('mov', 'rodinha'); stat('rodas', 1); addXp(xp); S.time = r.t; S.rain = r.r; c.livreSalva = 1; saveLocal(); saveCloud(true); c.livreSalva = 0; S.time = h1; S.rain = 0; Snd.play('meta'); buzz([20, 40, 40]);
      sheet(`<div class="cfim"><div class="cfi" style="--c:#d9713a">${img('m:mv_rodinha')}</div><small>Noite no vale</small><h2>${esc(MOV.rodinha.nm)}</h2><div class="flp dtl"><span><i>${svg('estrela')}</i>${xp} XP</span></div><p class="cmar">${svg('caixa')}<span>${esc(MOV.rodinha.ds)} Está em Decorar a casa, nos guardados. Nas noites de roda, o fogo volta a acender na beira do lago.</span></p><button class="btn go" data-s="x">Guardar com carinho</button></div>`, { c: 'capf', lock: 1 });
    },
  }] });
}
// ---------- no vale: o fogo aceso na beira do lago, do outro lado da estrada, nas noites de roda ----------
Memoria.C.rodav = {
  x: Violeiros.LUG[0], z: Violeiros.LUG[1], vl: () => !!S.rv, on: () => Violeiros.noite(), luz: [[0, 0, 4.6, 3.8, 0.5, 1.2]],
  monta(q) { q.poe('fogueira', 0, 0, 0, 0.9); q.col(0, 0, 0.45, 0.4); [[-1.75, 0.4], [-1.05, 1.15], [0, 1.4], [1.05, 1.15], [1.75, 0.4]].forEach(([x, z], i) => { q.poe('toco', x, z, i, 1.05); }); q.poe('rd_cesta', 2.35, -0.5, 0.4); const v = q.poe('rd_viola', -2.4, -0.1, 0.5, 0.85, 0.16); v.rotation.x = -0.35; q.poe('rd_lenha', 0.9, 2.5, -0.2, 0.9); q.col(0.9, 2.5, 0.5, 0.3); brilho(World.faz || []); }, fim() { brilho(World.faz || []); },
  passo(q, dt) { if ((q.t = (q.t || 0) - dt) < 0) { q.t = 0.4 + Math.random() * 0.4; spark(q.x + (Math.random() - 0.5) * 0.3, 0.7, q.z, [0xffb040, 0xff7a20, 0xffe08a], 1, { s: 0.3, up: 1.8, r: 0.045, l: 1.2, w: 0 }); } },
};
POI.push({ id: 'rodav', x: Violeiros.LUG[0], z: Violeiros.LUG[1] + 0.5, r: 1.7, t: () => 'Sentar na roda', ic: 'musica', on: () => Violeiros.noite() && !Duo.socio() && !Visita.on, f: () => Violeiros.abre() });
