'use strict';
// ============================================================
// oficio.js — feito à mão: a Leiteria e a Banquinha de Doces. Quem joga colhe, leva nas mãos e prepara ali mesmo, passo a passo.
// O leite vira queijo, creme e manteiga; morango, leite e milho viram bala, pirulito e geleia.
// S.ofi = onde as duas foram construídas [x, z, giro], nas fazendas prontas · S.of = o que está no tacho, para nada se perder se o jogo fechar no meio
// ============================================================
// ---------- produtos ----------
model('i_cremel', g => { g.c(0.27, 0.23, 0.4, 0, 0, 0, [0xe9e2d4, 0xffffff], { seg: 18 }); g.c(0.275, 0.27, 0.14, 0, 0.13, 0, 0x5aa6e0, { seg: 18 }); g.b(0.2, 0.09, 0.05, 0, 0.155, 0.25, 0xffffff, { r: 0.01 }); g.c(0.295, 0.285, 0.06, 0, 0.39, 0, 0xf4efe4, { seg: 18 }); g.c(0.17, 0.25, 0.09, 0, 0.44, 0, [0xfff2d0, 0xfffdf4], { seg: 14 }); g.c(0.09, 0.17, 0.09, 0.01, 0.52, 0, [0xfff2d0, 0xfffdf4], { seg: 12 }); g.c(0.02, 0.09, 0.11, 0.03, 0.6, 0, 0xfffdf4, { seg: 8, rz: -0.25 }); });
model('i_manteiga', g => { g.push(0, 0, 0, -0.42); g.b(0.98, 0.07, 0.62, 0, 0, 0, [0x5aa6e0, 0x9fd0f4], { r: 0.03 }); g.b(0.62, 0.32, 0.4, -0.1, 0.07, 0, [0xf2c23c, 0xffe88f], { r: 0.03 }); g.push(0.32, 0.1, 0, 0, 1, 0, -0.34); g.b(0.1, 0.32, 0.4, 0, 0, 0, [0xf2c23c, 0xffee9e], { r: 0.02 }); g.pop(); for (let i = 0; i < 3; i++) g.b(0.02, 0.012, 0.36, -0.28 + i * 0.16, 0.387, 0, 0xe2ac2a, { r: 0 }); g.pop(); });
{ // bala embrulhada: miolo redondo e as duas pontas torcidas
  const bala = (g, x, y, z, ry, rz, c, c2) => { g.push(x, y, z, ry, 1, 0, rz); g.put(gBlob(2, 1, 0), [shade(c, 0.82), c], 0, 0, 0, { sx: 0.18, sy: 0.14, sz: 0.14 }); for (const k of [-0.07, 0.06]) g.tor(0.136, 0.018, k, 0, 0, c2, { ry: Math.PI / 2 }); for (const s of [-1, 1]) { g.c(s < 0 ? 0.03 : 0.12, s < 0 ? 0.12 : 0.03, 0.15, s * 0.235, 0, 0, [c2, c], { axis: 'x', seg: 8 }); } g.pop(); };
  model('i_bala', g => { bala(g, -0.18, 0.14, 0.1, 0.35, 0, 0xf46a94, 0xffffff); bala(g, 0.24, 0.14, -0.04, -0.6, 0, 0xffffff, 0xf0506a); bala(g, 0.02, 0.38, 0.02, 0.1, 0.22, 0xffcf4a, 0xffffff); });
  const pir = (g, x, z, ry, rz, a, b, h) => { g.push(x, 0, z, ry, 1, 0, rz); g.c(0.028, 0.028, h, 0, 0, 0, 0xffffff, { seg: 8 }); g.push(0, h + 0.2, 0); g.c(0.25, 0.25, 0.1, 0, 0, 0, b, { axis: 'z', seg: 20 }); for (const r of [0.2, 0.09]) g.tor(r, 0.05, 0, 0, 0.03, a, {}); g.s(0.04, 0, 0, 0.07, b, { det: 1 }); g.pop(); g.pop(); };
  model('i_pirulito', g => { pir(g, -0.12, -0.04, 0.1, 0.24, 0xe8324f, 0xffffff, 0.42); pir(g, 0.14, 0.08, -0.12, -0.26, 0xff7fb0, 0xfff3c4, 0.3); });
  // ---------- a Banquinha de Doces ----------
  model('banquinha', g => {
    const R = 0xf07aa2, B = 0xfffaf0, M = 0x8fd8c2, w = [PAL.woodD, PAL.wood]; g.b(3.5, 0.07, 1.04, 0, 0, -1.42, 0xe9c9a0, { r: 0.02 });
    for (const x of [-1.6, 1.6]) { g.b(0.14, 2.3, 0.14, x, 0, -1.78, w, { r: 0 }); g.b(0.14, 1.98, 0.14, x, 0, -0.96, B, { r: 0 }); for (let i = 0; i < 5; i++) g.b(0.15, 0.13, 0.15, x, 0.18 + i * 0.36, -0.96, R, { r: 0 }); }
    g.b(3.16, 1.96, 0.08, 0, 0.06, -1.8, [0xffd3df, 0xffeef3], { r: 0 }); for (let i = 0; i < 9; i++) g.b(0.05, 1.96, 0.02, -1.4 + i * 0.35, 0.06, -1.75, 0xffc0d2, { r: 0 }); g.b(3.2, 0.42, 0.12, 0, 0.06, -1.78, R, { r: 0 });
    for (const [y, z] of [[0.36, -1.2], [1, -1.56]]) { g.b(3.02, 0.08, 0.44, 0, y, z, 0xffffff, { r: 0 }); g.b(3.02, 0.06, 0.03, 0, y - 0.02, z + 0.22, M, { r: 0 }); } for (const x of [-1.3, 0, 1.3]) g.b(0.08, 0.36, 0.36, x, 0.02, -1.2, 0xffffff, { r: 0 }); // prateleiras: os doces prontos aparecem nelas
    { const n = 10, q = 3.6 / n; for (let i = 0; i < n; i++) { const c = i % 2 ? B : R, x = -1.8 + (i + 0.5) * q; g.b(q, 0.08, 1.06, x, 2.04, -1.4, c, { r: 0, rx: 0.36 }); g.b(q, 0.2, 0.06, x, 1.66, -0.9, c, { r: 0 }); g.c(q / 2, q / 2, 0.06, x, 1.66, -0.9, c, { axis: 'z', seg: 10 }); } } g.b(3.66, 0.1, 0.14, 0, 2.22, -1.86, PAL.woodL, { r: 0 });
    for (const [x, y, z, a, b, e] of [[-1.66, 0, 0.45, 0xe8324f, 0xffffff, 1], [-1.36, 2.1, -1.5, 0x55b8a0, 0xffffff, 0.62], [1.36, 2.1, -1.5, 0xe8324f, 0xffffff, 0.62]]) { g.push(x, y, z, 0, e); g.c(0.04, 0.04, 1.2, 0, 0, 0, 0xffffff, { seg: 8 }); g.push(0, 1.46, 0); g.c(0.34, 0.34, 0.12, 0, 0, 0, b, { axis: 'z', seg: 22 }); for (const r of [0.28, 0.15]) g.tor(r, 0.062, 0, 0, 0.04, a, {}); g.s(0.06, 0, 0, 0.08, a, { det: 1 }); g.pop(); g.b(0.24, 0.06, 0.05, 0, 1.0, 0.04, a, { r: 0 }); if (e === 1) g.c(0.12, 0.17, 0.12, 0, 0, 0, PAL.stone, { seg: 10 }); g.pop(); }
    balcao(g, B, R, M); g.ao(0.6, 0.86);
  });
  // ---------- a Leiteria ----------
  model('leiteria', g => {
    const cal = [0xefe6d2, 0xfffaf0], az = 0x4a90cf; g.b(3.6, 0.08, 1.16, 0, 0, -1.42, PAL.stoneD, { r: 0.02 }); g.b(3.3, 1.96, 0.16, 0, 0.06, -1.82, cal, { r: 0 }); for (const x of [-1.6, 1.6]) { g.b(0.16, 1.96, 0.9, x, 0.06, -1.42, cal, { r: 0 }); g.b(0.18, 0.5, 0.92, x, 0.06, -1.42, az, { r: 0 }); } g.b(3.32, 0.5, 0.18, 0, 0.06, -1.82, az, { r: 0 }); g.b(3.06, 0.05, 0.03, 0, 0.54, -1.72, 0xffffff, { r: 0 });
    for (let i = 0; i < 15; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2) g.b(0.2, 0.2, 0.02, -1.4 + i * 0.2, 0.1 + j * 0.21, -1.72, 0x9cc9ee, { r: 0 }); // barrado de azulejo
    for (const [y, z] of [[0.36, -1.18], [1.1, -1.54]]) { g.b(2.98, 0.09, 0.44, 0, y, z, [PAL.wood, PAL.woodL], { r: 0 }); for (const x of [-1.25, 0, 1.25]) g.b(0.09, y > 1 ? 0.14 : 0.36, 0.34, x, y > 1 ? y - 0.13 : 0.02, z - 0.02, PAL.woodD, { r: 0 }); } // prateleiras de curar queijo
    g.roof(3.5, 1.24, 0.5, 0, 2.02, -1.42, [PAL.tileD, PAL.tile], { ov: 0.14 }); g.push(1.2, 2.5, -1.62); g.b(0.3, 0.62, 0.3, 0, 0, 0, cal, { r: 0 }); g.b(0.4, 0.1, 0.4, 0, 0.58, 0, PAL.tileD, { r: 0 }); g.pop();
    for (const [x, z, s] of [[-1.74, 0.08, 1], [-1.48, 0.5, 0.86], [-1.84, 0.62, 0.7]]) { g.push(x, 0, z, 0.3, s); latao(g); g.pop(); }
    balcao(g, 0xfffaf0, az, PAL.woodL); g.push(0.68, 0.62, 0.56); prensa(g); g.pop(); g.ao(0.6, 0.86);
  });
}
// latão de leite: o que se leva nas mãos depois da ordenha
function latao(g) { const m = [0x9aa6b4, 0xe2e9f0]; g.c(0.2, 0.21, 0.42, 0, 0, 0, m, { seg: 16 }); for (const y of [0.05, 0.34]) g.c(0.216, 0.216, 0.035, 0, y, 0, 0x7d8998, { seg: 16 }); g.c(0.12, 0.2, 0.13, 0, 0.42, 0, [0xc4ced9, 0xeef3f7], { seg: 16 }); g.c(0.125, 0.125, 0.07, 0, 0.55, 0, 0xb4bfcb, { seg: 14 }); g.c(0.15, 0.15, 0.05, 0, 0.62, 0, 0xe8eef4, { seg: 14 }); g.c(0.05, 0.05, 0.05, 0, 0.67, 0, 0x8a96a4, { seg: 8 }); for (const s of [-1, 1]) { g.b(0.04, 0.16, 0.05, s * 0.2, 0.4, 0, 0x8a96a4, { r: 0 }); g.b(0.08, 0.04, 0.05, s * 0.17, 0.54, 0, 0x8a96a4, { r: 0 }); } }
// balcão dos dois lugares: o fogão a lenha no meio, com tacho, e um lado livre para o que vai ficando pronto
function balcao(g, c, c2, top) {
  const tj = [0xa84f36, 0xc96a48]; for (const s of [-1, 1]) { g.b(0.62, 0.52, 0.56, s * 0.66, 0, 0.55, c, { r: 0 }); for (let i = 0; i < 3; i++) g.b(0.1, 0.5, 0.02, s * 0.66 + (i - 1) * 0.2, 0.01, 0.835, c2, { r: 0 }); g.b(0.7, 0.08, 0.66, s * 0.67, 0.52, 0.55, top, { r: 0 }); }
  g.b(0.74, 0.54, 0.62, 0, 0, 0.55, tj, { r: 0 }); for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) if (!(j < 3 && i === 1)) g.b(0.2, 0.1, 0.02, -0.24 + i * 0.24 + (j % 2 ? 0.05 : -0.03), 0.03 + j * 0.128, 0.862, (i + j) % 2 ? 0xd9805c : 0xb85a3e, { r: 0 }); g.b(0.34, 0.3, 0.04, 0, 0.05, 0.86, 0x2a1512, { r: 0 }); g.b(0.44, 0.06, 0.06, 0, 0.35, 0.86, 0xe0a080, { r: 0 }); g.b(0.78, 0.07, 0.68, 0, 0.53, 0.55, 0x5a5f6b, { r: 0 }); for (const x of [-0.07, 0.07]) g.c(0.045, 0.045, 0.26, x, 0.09, 0.85, 0x7a4a2c, { axis: 'x', seg: 6, rx: 0 });
}
// prensa de queijo: forma redonda e rosca de madeira
function prensa(g) { g.b(0.42, 0.05, 0.36, 0, 0, 0, PAL.woodD, { r: 0 }); for (const s of [-1, 1]) g.b(0.05, 0.52, 0.06, s * 0.18, 0, 0, PAL.wood, { r: 0 }); g.b(0.44, 0.07, 0.1, 0, 0.5, 0, PAL.woodL, { r: 0 }); g.c(0.12, 0.12, 0.13, 0, 0.05, 0, [0xd9b27a, 0xf2d6a4], { seg: 14 }); g.c(0.115, 0.115, 0.03, 0, 0.19, 0, PAL.woodD, { seg: 14 }); g.c(0.03, 0.03, 0.42, 0, 0.21, 0, 0xc9905a, { seg: 8 }); g.b(0.26, 0.035, 0.04, 0, 0.62, 0, PAL.woodD, { r: 0 }); }
model('of_latao', latao);
{ // cestas de vime com o que foi colhido
  const cesta = f => g => { g.c(0.36, 0.27, 0.26, 0, 0, 0, [0xa86a34, 0xd99f5c], { seg: 16 }); for (const y of [0.06, 0.15]) g.c(0.34 + y * 0.1, 0.33 + y * 0.1, 0.025, 0, y, 0, 0x8a5526, { seg: 16 }); g.tor(0.355, 0.035, 0, 0.26, 0, 0xe6b571, { rx: Math.PI / 2 }); f(g); };
  model('of_morango', cesta(g => { const r = mulberry32(4); for (let i = 0; i < 15; i++) { const a = i * 2.4, d = Math.sqrt(i / 15) * 0.27, x = Math.cos(a) * d, z = Math.sin(a) * d, y = 0.36 - d * 0.42; g.push(x, y, z, a, 1, r() * 0.5); g.put(gBlob(1, 1, 0), [0xc41c38, 0xff5468], 0, 0, 0, { sx: 0.085, sy: 0.1, sz: 0.085 }); g.b(0.1, 0.03, 0.1, 0, 0.07, 0, 0x4fa03c, { r: 0 }); g.pop(); } }));
  model('of_milho', cesta(g => { for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, d = i ? 0.17 : 0; g.push(Math.cos(a) * d, 0.24, Math.sin(a) * d, a, 1, 0.16, -0.3); g.put(gBlob(1, 1, 0), [0xf0a820, 0xffe27a], 0, 0.14, 0, { sx: 0.075, sy: 0.2, sz: 0.075 }); g.b(0.12, 0.14, 0.05, 0.04, -0.02, 0.04, 0x6fb84a, { r: 0, rz: -0.2 }); g.pop(); } }));
}
// tacho de cobre e o que ferve dentro dele, uma cor para cada receita
model('of_tacho', g => { g.c(0.31, 0.22, 0.2, 0, 0, 0, [0x9a4a22, 0xe08a4a], { seg: 20, open: true }); g.c(0.22, 0.22, 0.03, 0, 0, 0, 0x7a3618, { seg: 18 }); g.c(0.275, 0.2, 0.17, 0, 0.03, 0, 0x6b3216, { seg: 18 }); g.tor(0.305, 0.026, 0, 0.2, 0, 0xf6b070, { rx: Math.PI / 2 }); for (const s of [-1, 1]) g.tor(0.06, 0.02, s * 0.35, 0.17, 0, 0xc4703a, { rx: Math.PI / 2 }); });
const OFCOR = { leite: [0xf2ecdc, 0xffffff], coalho: [0xf0dfae, 0xfff6d8], nata: [0xf4ead0, 0xfffdf4], manteiga: [0xf0c850, 0xffe88f], bala: [0xf07aa0, 0xffc0d4], calda: [0xc41c38, 0xff5a70], geleia: [0x8a1430, 0xd63352] };
for (const k in OFCOR) { const [a, b] = OFCOR[k]; model('of_c_' + k, g => { g.c(0.27, 0.27, 0.03, 0, 0, 0, a, { seg: 20 }); for (const [x, z, r] of [[0.1, 0.06, 0.1], [-0.11, -0.05, 0.08], [0.0, -0.15, 0.06], [-0.07, 0.14, 0.06]]) g.tor(r, 0.018, x, 0.03, z, b, { rx: Math.PI / 2 }); }); }
model('of_fogo', g => { for (const [x, h, c] of [[-0.08, 0.15, 0xff8a2a], [0.07, 0.17, 0xffb030], [0, 0.21, 0xffe27a]]) g.c(0.008, 0.055, h, x, 0, 0, c, { seg: 6, glow: 1.8 }); });
{ // o que se segura na hora do trabalho
  const T = (n, f) => { const g = new Geo(); f(g); _toolG[n] = g.build(); };
  T('colherpau', g => { g.push(0, -0.3, 0.05, 0, 1, 2.62); g.b(0.045, 0.5, 0.045, 0, -0.1, 0, [0xe0b070, 0xb87a40], { r: 0 }); g.put(gBlob(1, 1, 0), 0xb87a40, 0, 0.44, 0, { sx: 0.075, sy: 0.1, sz: 0.04 }); g.pop(); });
  T('balde', g => { g.push(0, -0.34, 0.12, 0, 1, 0.9); g.c(0.15, 0.115, 0.2, 0, -0.2, 0, [0x9aa6b4, 0xe2e9f0], { seg: 14 }); g.c(0.13, 0.13, 0.02, 0, -0.03, 0, 0xffffff, { seg: 14 }); g.tor(0.14, 0.012, 0, 0, 0, 0x7d8998, {}); g.pop(); });
}
model('of_balde', g => { g.c(0.17, 0.13, 0.22, 0, 0, 0, [0x9aa6b4, 0xe2e9f0], { seg: 14 }); g.c(0.15, 0.15, 0.02, 0, 0.19, 0, 0xffffff, { seg: 14 }); g.c(0.178, 0.178, 0.03, 0, 0.2, 0, 0x7d8998, { seg: 14, open: true }); });
Object.assign(GESTO, {
  ordenha: (u, t) => { const s = Math.sin(t * 15); return { aR: -1.05 + s * 0.3, aL: -1.05 - s * 0.3, zR: -0.16, zL: 0.16, cu: 0.42, y: -0.1, hx: -0.1 }; },
  despeja: (u, t) => { const b = Math.sin(Math.min(1, u * 1.15) * Math.PI); return { aR: -1.3 - b * 0.5, aL: -1.3 - b * 0.5, cu: 0.05 + b * 0.16, hx: 0.16 }; },
  mexe: (u, t) => ({ aR: -1.12 + Math.cos(t * 5.4) * 0.2, zR: -0.3 + Math.sin(t * 5.4) * 0.26, aL: -0.75, zL: 0.2, cu: 0.12, hx: 0.2, bz: Math.sin(t * 5.4) * 0.03 }),
  bate: (u, t) => ({ aR: -1.12 + Math.cos(t * 15) * 0.13, zR: -0.3 + Math.sin(t * 15) * 0.13, aL: -1.0, zL: 0.36, cu: 0.14, hx: 0.2 }),
  prensa: (u, t) => { const b = Math.sin(u * Math.PI); return { aR: -1.65 + b * 0.62, aL: -1.65 + b * 0.62, zR: -0.12, zL: 0.12, cu: 0.04 + b * 0.24, y: -0.05 * b, hx: 0.14 }; },
  enrola: (u, t) => { const s = Math.sin(t * 20); return { aR: -1.3 + s * 0.12, aL: -1.3 - s * 0.12, zR: -0.42, zL: 0.42, cu: 0.1, hx: 0.24 }; },
  enche: (u, t) => { const b = Math.sin(u * Math.PI); return { aR: -1.0 - b * 0.45, zR: -0.34 + b * 0.5, aL: -1.05, zL: 0.2, cu: 0.1, hx: 0.2 }; },
});
IC.pote = icPx(['...xxxxxx...', '..xxxxxxxx..', '..xxxxxxxx..', '............', '..xxxxxxxx..', '.xxxxxxxxxx.', '.xx......xx.', '.xx.xxxx.xx.', '.xx......xx.', '.xxxxxxxxxx.', '.xxxxxxxxxx.', '..xxxxxxxx..']);
IC.doce = icPx(['............', 'x..........x', 'xx........xx', '.xxxxxxxxxx.', '..xx.xx.xx..', '..x.xx.xxx..', '..xxx.xx.x..', '..xx.xx.xx..', '.xxxxxxxxxx.', 'xx........xx', 'x..........x', '............']);
// ---------- os dois lugares ----------
// k: o que se leva até lá · d: lado do balcão onde o produto fica pronto
const OFI = {
  leiteria: { nm: 'Leiteria', t: 'LEITERIA', ic: 'pote', c: '#4a90cf', k: ['leite'], d: -1, p: 1500, bg: ['#2f6ea8', '#173c60', '#6aa8dc', '#24578a'], pl: [0, 2.02, -0.62], ds: 'Faça queijo, creme de leite e manteiga com as próprias mãos.', ok: 'A Leiteria está pronta! Tire o leite das vacas e leve até lá.' },
  banquinha: { nm: 'Banquinha de Doces', t: 'DOCES', ic: 'doce', c: '#e0568a', k: ['morango', 'milho', 'leite'], d: 1, p: 1200, bg: ['#c23a6a', '#5e1734', '#ec7aa4', '#9c2a52'], pl: [0, 2.5, -1.2], ds: 'Faça balas, pirulitos e geleia com o que você colher.', ok: 'A Banquinha está pronta! Colha morangos e leve até lá.' },
};
// peças que a pessoa constrói em qualquer canto da fazenda. Em quem não começou do zero, o lugar fica em S.ofi
const AVULSA = { leiteria: 1, banquinha: 1 }; // lenhador.js acrescenta as dele
// i: ingredientes de um produto · c: cor no tacho · b: [o que se faz, botão, gesto, tem fogo] · a: [o que se faz, botão, gesto, som]
const RECO = [
  { id: 'queijo', em: 'leiteria', i: { leite: 2 }, c: 'coalho', b: ['Mexa o leite', 'Tirar', 'mexe', 1], a: ['Prense a massa', 'Prensar', 'prensa', 'bate'], ds: 'Coalhado no tacho e prensado na madeira.' },
  { id: 'cremel', em: 'leiteria', i: { leite: 1 }, c: 'nata', b: ['Bata a nata', 'Parar', 'bate', 0], a: ['Encha os potes', 'Encher', 'enche', 'colhe'], ds: 'A nata do leite, batida até ficar cremosa.' },
  { id: 'manteiga', em: 'leiteria', i: { cremel: 2 }, c: 'manteiga', b: ['Bata o creme', 'Parar', 'bate', 0], a: ['Molde as barras', 'Moldar', 'prensa', 'planta'], ds: 'Creme de leite batido até virar ouro.' },
  { id: 'bala', em: 'banquinha', i: { morango: 1, leite: 1 }, c: 'bala', b: ['Mexa a calda', 'Tirar', 'mexe', 1], a: ['Embrulhe as balas', 'Embrulhar', 'enrola', 'ui'], ds: 'Macia, rosada e embrulhada uma por uma.' },
  { id: 'pirulito', em: 'banquinha', i: { morango: 2, milho: 1 }, c: 'calda', b: ['Mexa a calda', 'Tirar', 'mexe', 1], a: ['Enrole no palito', 'Enrolar', 'enrola', 'ui'], ds: 'Morango com xarope de milho, no palito.' },
  { id: 'geleia', em: 'banquinha', i: { morango: 3 }, c: 'geleia', b: ['Mexa o tacho', 'Tirar', 'mexe', 1], a: ['Encha os potes', 'Encher', 'enche', 'colhe'], ds: 'Morango cozido devagar, com pedaços de fruta.' },
];
const RECOB = {}; RECO.forEach(r => RECOB[r.id] = r);
const Oficio = {
  on: null, or: null, mao: null, g: {}, k: {}, T: 0, em: 'leiteria', sel: {},
  // ---------- existe? cabe? ----------
  tem(id) { if (!S || !AVULSA[id] || Zero.off(id)) return false; return S.obz ? S.obz[id] >= 1 : !!(S.ofi && S.ofi[id]); },
  receitas: em => RECO.filter(r => r.em === em),
  teto: () => Math.min(40, 6 + 2 * Math.max(0, S.lv - 5)),
  da(r) { let n = 1e9; for (const k in r.i) n = Math.min(n, Math.floor(qty(k) / r.i[k])); return n; }, max(r) { return Math.min(this.teto(), this.da(r)); },
  // os pedidos só querem o que a pessoa já aprendeu a fazer
  pode(id) { const r = RECOB[id]; return !!r && this.tem(r.em) && S.st['mao_' + id] > 0 && Object.keys(r.i).every(k => canMake(k)); },
  // ---------- nada aparece pronto: a pessoa escolhe o lugar, leva o material e constrói ----------
  // as que a 3.9 deixou montadas e ninguém usou nem mudou de lugar saem; as outras continuam de quem joga
  garante() {
    if (!S || !S.made || S.obz || Visita.on || Avo.on || mode !== 'play' || Dentro.on || sheetOn) return; let tirou = 0;
    if (!S.seen.of10) { S.seen.of10 = 1; if (S.ofi && !S.of) for (const id in OFI) if (S.ofi[id] && !(S.lay && S.lay.it && S.lay.it[id]) && !this.receitas(id).some(r => S.st['mao_' + r.id] > 0)) { delete S.ofi[id]; if (S.lay && S.lay.off) delete S.lay.off[id]; tirou++; } if (tirou) { if (!Object.keys(S.ofi).length) delete S.ofi; Sitio.aplica(); Sitio.monta(); passDirty = true; saveLocal(); } }
    if (S.lv < 5 || S.seen.ofm) return; S.seen.ofm = 1; if (this.tem('leiteria') && this.tem('banquinha')) return;
    message('cida', (tirou ? 'Aquela Leiteria e a Banquinha de Doces eu só tinha deixado de amostra. Bom mesmo é construir do seu jeito, onde você quiser! ' : 'Já pensou em fazer o seu queijo e a sua geleia? Dá para construir uma Leiteria e uma Banquinha de Doces aí na fazenda. ') + 'É em Arrumar, na aba Obras: escolha o lugar, leve a madeira e os pregos e mãos à obra.');
  },
  // as linhas da Loja, em Prédios
  linhas(R) { return S.obz ? '' : Object.keys(AVULSA).filter(id => !this.tem(id) && !Zero.off(id) && (!OBZB[id].need || this.tem(OBZB[id].need) || S.lv < OBZB[id].lv)).map(id => { const o = OBZB[id], p = Zero.preco(o), an = Canteiro.em(id), lk = S.lv < o.lv; return R(img(o.im), o.nm, o.ds + (an || lk ? '' : Mate.tags(RECM[id])), an ? `<button class="pr obr" data-a="obir" data-id="${id}">Ver obra</button>` : lk ? `<span class="lock">${svg('cad')}Nível ${o.lv}</span>` : `<button class="pr ${S.cash < p ? 'no' : ''}" data-a="obfaz" data-id="${id}">${rsk(p)}</button>`); }).join(''); },
  alvo(id) { if (PECAS[id].alvo) return PECAS[id].alvo(); if (id === 'leiteria') { const h = Cur.casa('vaca'), l = h ? Cur.loc(h) : LOC.pasto; return l.fora || l.gate; } const q = S.ofi && S.ofi.leiteria && !Zero.off('leiteria') ? S.ofi.leiteria : null; return q ? [q[0], q[1] + 6] : Sitio.pt('casa', 4, 6); }, // uma perto do curral, a outra logo adiante
  acha(id, sem) { // o canto vazio mais perto; se precisar, tira uma árvore nativa do caminho, nunca o que a pessoa plantou
    const O = Sitio.ocupa(id), [cx, cz] = this.alvo(id), [fa, fb, fc, fd] = PECAS[id].f(), W = FZ.w, PT = POI.filter(o => (!o.on || o.on()) && o.x < 40 && o.x > -100).map(o => [o.x, o.z]), out = Object.keys(AVULSA).filter(k => k !== id && this.tem(k)).map(k => { const f = PECAS[k].f(), q = Sitio.onde(k); return [q[0], q[1], (f[2] - f[0]) / 2 + 1, (f[3] - f[1]) / 2 + 1]; }); let b = null, bd = 1e9;
    for (let z = -fb; z <= FZ.h - fd; z++) for (let x = -fa; x <= W - fc; x++) {
      const X = FZ.x0 + x, Z = FZ.z0 + z; let d = Math.hypot(X - cx, (Z - cz) * 1.2); if (d >= bd) continue; let ok = true;
      for (let j = z + fb; ok && j < z + fd; j++) for (let i = x + fa; i < x + fc; i++) { const k = j * W + i, v = O[k], wx = FZ.x0 + i + 0.5, wz = FZ.z0 + j + 0.5; if (v === 1 || (v > 1 && Sitio.DE[v - 2] && Sitio.DE[v - 2][5]) || Sitio.RU[k] || Sitio.CE[k] || !Terras.minha(wx, wz) || isWater(wx, wz) || tileAt(wx, wz) >= 0) { ok = false; break; } if (v > 1) d += 0.5; if (Sitio.CH[j * 2 * CW + i * 2] || Sitio.auto(wx, wz)) d += 3; }
      if (!ok || d >= bd || PT.some(q => Math.abs(q[0] - X) < 1.6 + fc && q[1] - Z > -1.6 + fb && q[1] - Z < 1.4 + fd) || out.some(q => Math.abs(q[0] - X) < fc + q[2] && Math.abs(q[1] - Z) < fd + q[3])) continue; for (let i = x + fa; i < x + fc; i++) { if (tileAt(FZ.x0 + i + 0.5, FZ.z0 + z + fb - 0.5) >= 0) d += 0.8; for (let j = 0; j < 4; j++) if (O[(z + fd + j) * W + i] === 1) d += 1.6 - j * 0.3; if (PECAS[id].alto) for (let j = 1; j < 4; j++) if (O[(z + fb - j) * W + i] === 1) d += 1.2; } if (d < bd) { bd = d; b = [X, Z, 0]; } // sem esconder a roça de trás nem nascer atrás de uma construção
    } return b;
  },
  limpa(id) { const m = Sitio.moles(Sitio.foot(id), Sitio.ocupa(id)); if (m.length) { Sitio.DE = Sitio.DE.filter((_, i) => !m.includes(i)); Sitio.grava('de'); } },
  confere() { // trocar a planta pronta pode pôr outra coisa em cima do lugar em que elas nasceram
    if (S.obz || !S.ofi || Visita.on || mode !== 'play') return; const k = Sitio.rv + '|' + (S.lay ? JSON.stringify(S.lay.it || 0).length + '|' + S.lay.m : 0) + '|' + S.plots.join(''); if (this.cf === k) return; this.cf = k; let mudou = 0;
    for (const id in AVULSA) if (S.ofi[id] && !Zero.off(id) && !(S.lay && S.lay.it && S.lay.it[id]) && !Sitio.livre(Sitio.foot(id), Sitio.ocupa(id))) { const b = this.acha(id); if (b) { S.ofi[id] = b; this.limpa(id); mudou = 1; } } if (mudou) { Sitio.aplica(); Sitio.monta(); passDirty = true; }
  },
  // ---------- desenho: placa, tacho e os produtos que já estão prontos ----------
  placa(id) { const o = OFI[id], w = pxW(o.t, F5) + 12, m = signMesh(w, 13, (c, W, H) => { pxPlate(c, W, H, ...o.bg); pxText(c, o.t, W / 2 + 1, 11, o.bg[1], F5); pxText(c, o.t, W / 2, 10, '#fff6dc', F5); }); m.userData.placa = 1; return m; },
  prat: id => RECO.filter(r => r.em === id).map(r => { const n = qty(r.id); return n > 14 ? 3 : n > 4 ? 2 : n ? 1 : 0; }).join(''),
  monta() {
    if (!scene || !World.scene) return; for (const id in OFI) {
      const on = !!S && Livre.existe(id), k = on ? Sitio.onde(id).join() + '|' + this.prat(id) : ''; if (this.k[id] === k) continue; this.k[id] = k; const v = this.g[id]; if (v) { scene.remove(v); v.traverse(o => { if (o.userData.placa) { o.geometry.dispose(); o.material.map.dispose(); o.material.dispose(); } }); delete this.g[id]; } if (!on) continue;
      const G = this.g[id] = new THREE.Group(), bota = (n, x, y, z, e, ry) => { const m = mesh(geo(n), MAT.std), q = Sitio.pt(id, x, z); m.position.set(q[0], y, q[1]); m.scale.setScalar(e || 1); m.rotation.y = ry || 0; G.add(m); return m; }; bota('of_tacho', 0, 0.6, 0.55);
      const N = this.prat(id), L = id === 'leiteria' ? [[-0.98, 0.45, 'queijo', 0.42], [0.04, 0.45, 'cremel', 0.44], [1.0, 0.45, 'manteiga', 0.4]] : [[-1.0, 0.44, 'bala', 0.44], [0.02, 0.44, 'pirulito', 0.5], [1.0, 0.44, 'geleia', 0.42]];
      for (const [x, y, p, e] of L) { const n = +N[RECO.filter(r => r.em === id).findIndex(r => r.id === p)]; for (let i = 0; i < n; i++) bota('i_' + p, x + (i - (n - 1) / 2) * 0.32, y, -1.2 + (i % 2) * 0.08, e, (i - 1) * 0.3); }
      const s = this.placa(id), o = OFI[id].pl, q = Sitio.pt(id, o[0], o[2]); s.position.set(q[0], o[1], q[1]); G.add(s); scene.add(G); G.updateMatrixWorld(true); pinSign(s);
    }
  },
  // ---------- nas mãos: o latão ou a cesta, até chegar lá ----------
  lugarDe(k) { return k === 'leite' && this.tem('leiteria') ? 'leiteria' : this.tem('banquinha') ? 'banquinha' : ''; },
  pega(k) {
    if (!S || P.veh || Dentro.on || Visita.on || Carga.mao || P.x > 40 || this.on) return; const em = this.lugarDe(k); if (!em || !this.receitas(em).some(r => r.i[k] && this.da(r) > 0)) return;
    if (this.mao && this.mao.k === k) { this.mao.t = 0; return; } this.larga(); const o = mesh(geo('of_' + (k === 'leite' ? 'latao' : k)), MAT.std); o.position.set(0, k === 'leite' ? 0.36 : 0.44, 0.42); o.scale.setScalar(k === 'leite' ? 0.8 : 0.86); o.visible = false; P.body.body.add(o); this.mao = { k, em, o, t: 0 };
    const v = k === 'leite' ? 'ofl' : 'ofd'; if (!S.seen[v]) { S.seen[v] = 1; const q = Sitio.pt(em, 0, 0.4); Way.on = { x: q[0], z: q[1], nm: OFI[em].nm }; setTimeout(() => { if (this.mao) toast(k === 'leite' ? 'Leve o leite até a Leiteria para fazer queijo e creme.' : 'Leve a colheita até a Banquinha de Doces.'); }, 700); }
  },
  larga() { const m = this.mao; if (!m) return; this.mao = null; if (this.bl) this.bl.visible = false; if (m.o.parent) m.o.parent.remove(m.o); if (Way.on && Way.on.nm === OFI[m.em].nm) Way.on = null; },
  leva() { if (this.mao) this.vai(this.mao.em); },
  vai(em) { if (Phone.on) Phone.close(true); if (P.veh || P.x > CID + 30 || Dentro.on || Visita.on) { goPlace(em); return; } const [x, z] = Sitio.pt(em, 0, -0.3); const f = Sitio.pt(em, 0, 1.4), abre = () => this.abre(em); if (!caminhoPe(P.x, P.z, x, z, 0.35) ? !goTo(f[0], f[1], 0.9, abre) : !goTo(x, z, 0.35, abre)) abre(); },
  // ---------- ordenha: agachar, tirar o leite e só então sair com o latão ----------
  ordenha(a, m, r) { stopWalk(); const x = P.x, z = P.z, ry = Math.atan2(m.x - x, m.z - z), o = mesh(geo('of_balde'), MAT.std); o.position.set(x + Math.sin(ry) * 0.52, 0, z + Math.cos(ry) * 0.52); scene.add(o); m.w = Math.max(m.w, 1); m.mv = 0; this.or = { t: 0.62, ry, o, m, r, s: 0 }; P.body.do('ordenha', '', 0.62); if (this.mao) this.mao.o.visible = false; },
  jato(o) { const q = o.o.position; spark(q.x, 0.34, q.z, 0xffffff, 3, { s: 0.35, up: 1.1, r: 0.045, l: 0.35 }); const k = Snd.K(); if (k && S.set.snd) k.noise(0.09, 0.09, 3400, 1.6, { f2: 5200 }); },
  // ---------- a tela de receitas ----------
  abre(em) {
    if (this.on || !this.tem(em)) return; this.em = em; const L = this.receitas(em), m = this.mao; let s = this.sel[em]; if (!s || !this.da(RECOB[s])) { const q = L.find(r => (!m || r.i[m.k]) && this.da(r) > 0) || L.find(r => this.da(r) > 0) || L[0]; s = q.id; } this.pick(s); Snd.play('abre'); sheet(this.html(), { c: 'xl coz ofz', f: (k, b) => this.clica(k, b.dataset.i) });
  },
  pick(id) { this.sel[this.em] = id; const r = RECOB[id]; let n = 1e9; for (const k in r.i) n = Math.min(n, Math.floor(sobra(k) / r.i[k])); this.n = Math.max(1, Math.min(this.max(r), n || this.max(r))); }, // o que os pedidos precisam fica guardado
  html() {
    const o = OFI[this.em], r = RECOB[this.sel[this.em]], m = this.max(r), n = Math.min(this.n, Math.max(1, m)), f = m ? null : Object.keys(r.i).find(k => qty(k) < r.i[k]), b = f && this.busca(f);
    return `<div class="czz"><div class="nth"><button class="btn sm fxx" data-s="x" aria-label="Fechar">${svg('x')}</button><h2 style="--c:${o.c}"><i>${svg(o.ic)}</i>${o.nm}</h2></div><div class="czw"><div class="ofl">${this.receitas(this.em).map(q => { const d = this.max(q), x = Object.keys(q.i).filter(k => qty(k) < q.i[k]); return `<button data-s="ver" data-i="${q.id}" class="${q.id === r.id ? 'on' : ''} ${d ? 'ok' : ''}">${img('i:' + q.id)}<span><b>${ITEMS[q.id].nm}</b><small>${d ? `Dá para fazer ${d}` : 'Falta ' + x.map(k => ITEMS[k].nm.toLowerCase()).join(' e ')}</small></span></button>`; }).join('')}</div>
    <div class="czd"><div class="czf">${img('i:' + r.id)}</div><h2>${ITEMS[r.id].nm}</h2><p>${b ? b.t : r.ds}</p><div class="need">${Object.keys(r.i).map(k => `<span class="${qty(k) >= r.i[k] * n ? 'ok' : ''}">${img('i:' + k)}<b>${Math.min(qty(k), r.i[k] * n)}/${r.i[k] * n}</b></span>`).join('')}<span class="ofv">${svg('moeda')}<b>${rs(price(r.id) * n)}</b></span></div>${m ? `<div class="ofn"><button class="btn" data-s="menos" aria-label="Fazer menos" ${n > 1 ? '' : 'disabled'}>−</button><button class="btn go" data-s="faz">Fazer ${n}</button><button class="btn" data-s="mais" aria-label="Fazer mais" ${n < m ? '' : 'disabled'}>+</button></div>` : `<button class="btn go" data-s="busca" data-i="${f}" ${b.b ? '' : 'disabled'}>${b.b || 'Falta ' + ITEMS[f].nm.toLowerCase()}</button>`}</div></div></div>`;
  },
  redraw() { $('sheet-b').innerHTML = this.html(); },
  clica(k, i) {
    const r = RECOB[this.sel[this.em]], m = this.max(r); if (k === 'ver') { this.pick(i); this.redraw(); } else if (k === 'menos') { this.n = Math.max(1, this.n > 10 ? Math.ceil(this.n / 5 - 1) * 5 : this.n - 1); this.redraw(); } else if (k === 'mais') { this.n = Math.min(m, this.n >= 10 ? Math.floor(this.n / 5 + 1) * 5 : this.n + 1); this.redraw(); }
    else if (k === 'faz') { const n = Math.min(this.n, m); if (n < 1) return; closeSheet(); this.comeca(r, n); } else if (k === 'busca') { const b = this.busca(i); if (b.f) b.f(); }
  },
  // falta um ingrediente: diz por quê e leva até ele
  busca(k) {
    if (RECOB[k]) return { t: `Leva ${ITEMS[k].nm.toLowerCase()}, que você também faz aqui.`, b: 'Ver ' + ITEMS[k].nm.toLowerCase(), f: () => { this.pick(k); this.redraw(); } };
    if (k === 'leite') { const V = S.animals.filter(a => a.type === 'vaca'), h = Cur.casa('vaca'); return !V.length ? { t: 'Para ter leite, traga uma vaca para a fazenda.', b: 'Ver na Loja', f: () => { closeSheet(); openApp('loja', { tab: 'animais' }); } } : V.some(a => a.rdy) ? { t: 'Tem vaca com leite esperando no curral.', b: 'Tirar leite', f: () => { closeSheet(); if (!h) { goPets(); return; } const g = Cur.loc(h).gate; goTo(g[0], g[1], 0.8, () => { P.auto = { k: 'animal', h }; }); } } : { t: 'As vacas estão preparando o leite. Volte daqui a pouco.' }; }
    const c = CROP[k], nm = c.nm.toLowerCase(); let p = -1, g = 1e9; for (let i = 0; i < TILES; i++) if (crop[i] === c.i) { if (tileNeed(i) === 'colher') { p = i; break; } g = Math.min(g, (1 - grow[i]) * growTime(crop[i])); }
    if (p >= 0) return { t: `Tem ${nm} no ponto de colher.`, b: 'Colher ' + nm, f: () => { closeSheet(); goTo(tileX(p), tileZ(p), 1, () => { P.auto = { k: 'colher', p: (p / 48) | 0 }; }); } }; if (g < 1e9) return { t: `O ${nm} já está plantado. Fica maduro ${Hora.as(g)}.` }; if (S.lv < c.lv) return { t: `Leva ${nm}, que libera no nível ${c.lv}.` };
    return { t: `Plante ${nm} em uma roça para fazer esta receita.`, b: 'Pegar semente', f: () => { closeSheet(); S.sel = k; Snd.play('planta'); toast(`Semente de ${nm} na mão. Agora é só plantar.`); } };
  },
  // ---------- mão na massa ----------
  comeca(r, n) {
    for (const k in r.i) S.stock[k] -= r.i[k] * n; S.of = { r: r.id, n }; Ev.emit('stock'); saveLocal(); const vai = () => { if (!S.of || this.on) return; this.larga(); stopAll(); this.on = { r, n, em: r.em, st: 0, t: 0, mv: 0, dx: 0, L: [], ex: 0, ni: 0, G: new THREE.Group() }; const c = this.on, q = Sitio.pt(c.em, 0, 0.55); c.q = q; c.cal = mesh(geo('of_c_' + (r.i.leite ? 'leite' : r.i.cremel ? 'nata' : r.c)), MAT.std); c.cal.visible = false; c.cal.position.set(q[0], 0.64, q[1]); c.G.add(c.cal); if (r.b[3]) { c.fg = mesh(geo('of_fogo'), MAT.std, false, false); c.fg.position.set(q[0], 0.1, q[1] + 0.3); c.G.add(c.fg); } scene.add(c.G); $('stage').classList.add('ofic'); this.painel(); Snd.play('ui'); };
    const [x, z] = Sitio.pt(r.em, 0, -0.3); if (dist(P.x, P.z, x, z) < 0.5) vai(); else if (!goTo(x, z, 0.3, vai)) vai();
  },
  preso() { const o = S && S.of, r = o && RECOB[o.r]; return r ? sum(r.i) * o.n : 0; },
  devolve() { const o = S && S.of; if (!o) return; const r = RECOB[o.r]; delete S.of; if (r) for (const k in r.i) S.stock[k] = qty(k) + r.i[k] * o.n; Ev.emit('stock'); },
  cancela(q) { if (!this.on) return; this.fim(); this.devolve(); if (!q) { Snd.play('fecha'); toast('Tudo de volta no celeiro.'); } saveLocal(); },
  fim() { const c = this.on; if (!c) return; this.on = null; scene.remove(c.G); const b = P.body; b.act = 0; b.hold(''); b.leva(null); $('stage').classList.remove('ofic'); const e = $('ofi'); if (e) e.hidden = true; inp.act = false; },
  painel() {
    let e = $('ofi'); if (!e) { e = document.createElement('div'); e.id = 'ofi'; $('stage').append(e); e.addEventListener('click', v => { if (v.target.closest('button')) this.cancela(); }); } const c = this.on; e.hidden = false;
    e.innerHTML = `${img('i:' + c.r.id)}<div class="oft"><b>${ITEMS[c.r.id].nm} <small>×${c.n}</small></b><span></span><div class="ofb"><div class="ofp"><i></i><i></i><i></i></div><div class="fbar" hidden><u></u><i></i></div></div></div><button type="button" aria-label="Parar e guardar tudo de volta">${svg('x')}</button>`; c.e = { s: e.querySelector('.oft>span'), p: [...e.querySelectorAll('.ofp i')], P: e.querySelector('.ofp'), b: e.querySelector('.fbar'), u: e.querySelector('.fbar u'), i: e.querySelector('.fbar i') }; this.diz();
  },
  diz() { const c = this.on, k = Object.keys(c.r.i).map(k => ITEMS[k].nm.toLowerCase()).join(' e '), s = c.st < 3 ? 0 : c.st < 5 ? 1 : 2; c.e.s.textContent = s === 0 ? `Despeje ${k} no tacho` : s === 1 ? c.st === 4 ? c.pt ? 'No ponto certo!' : 'Ficou bom!' : `${c.r.b[0]} e aperte no verde` : c.r.a[0]; c.e.p.forEach((e, i) => { e.className = i < s || c.st > 5 ? 'ok' : i === s ? 'on' : ''; }); c.e.b.hidden = c.st !== 3; c.e.P.hidden = c.st === 3; },
  muda(st) { const c = this.on; c.st = st; c.t = 0; this.diz(); },
  ctx() { const c = this.on; return { k: 'ofi', t: c.st < 3 ? 'Despejar' : c.st < 5 ? c.r.b[1] : c.r.a[1], ic: c.st < 3 ? 'gota' : c.st < 5 ? c.r.b[3] ? 'panela' : 'pote' : OFI[c.em].ic }; },
  toque() { const c = this.on; if (!c || mode !== 'play') return; buzz(10); if (c.st === 0 || c.st === 1) this.despeja(); else if (c.st === 3) this.tira(); else if (c.st === 5) this.arte(); },
  despeja() { const c = this.on, K = Object.keys(c.r.i), k = K[c.ni]; c.ing = k; P.body.leva(k === 'leite' ? this.latao() : Gesto.coisa(k)); P.body.do('despeja', '', 0.95); c.caiu = 0; this.muda(2); },
  latao() { const g = new THREE.Group(), m = mesh(geo('of_latao'), MAT.std); m.scale.setScalar(0.72); g.add(m); return g; },
  tira() { const c = this.on; if (!c || c.st !== 3) return; const d = c.p - c.z0; c.pt = d >= -0.015 && d <= c.zw + 0.015; if (c.pt) { c.ex = Math.max(1, Math.round(c.n / 6)); Snd.play('meta'); buzz([14, 24, 30]); spark(c.q[0], 1, c.q[1], [0xffe27a, 0xffffff, 0xffb02e], 18, { s: 1.6, up: 2.6, r: 0.06, l: 0.7 }); floatText(P.x, 2.5, P.z, `No ponto! +${c.ex}`, 'ouro'); P.body.sente('feliz', 1.6); } else Snd.play('panela'); P.body.act = 0; P.body.hold(''); this.muda(4); },
  arte() { // cada toque deixa um produto pronto no balcão
    const c = this.on; if (c.b > 0 || c.L.length >= c.N) return; const a = c.r.a; c.b = 0.44; P.body.do(a[2], a[2] === 'enche' ? 'colherpau' : '', 0.42); Gesto.depois(0.17, () => {
      if (this.on !== c) return; const i = c.L.length, m = mesh(geo('i_' + c.r.id), MAT.std), d = OFI[c.em].d, q = Sitio.pt(c.em, d * (0.42 + i * 0.24), 0.62), de = c.r.id === 'queijo' ? Sitio.pt(c.em, 0.68, 0.56) : c.q; m.scale.setScalar(0.42); c.G.add(m); c.L.push({ m, t: 0, de, q }); Snd.play(a[3]); buzz(12); spark(de[0], 0.95, de[1], [0xffffff, 0xffe27a], 5, { s: 0.9, up: 1.6, r: 0.05, l: 0.4 }); c.cal.position.y = 0.72 - 0.08 * c.L.length / c.N; if (c.L.length >= c.N) c.cal.visible = false; });
  },
  guarda() { // vai tudo para o celeiro
    const c = this.on, id = c.r.id, n = c.n + c.ex, nova = !S.st['mao_' + id], C = c.L.map(o => o.m.position.clone()); delete S.of; S.stock[id] = qty(id) + n; Ev.emit('stock'); C.forEach((p, i) => Gesto.depois(i * 0.09, () => { flyItem(id, p.x, p.y, p.z); Snd.play('colhe'); })); addXp(ITEMS[id].xp * n); stat('fez_' + id, n); stat('mao_' + id, n); stat('oficio', n); combo[id] = (combo[id] || 0) + n; comboT = 2; HUD.combo(combo); const de = C[0] || new THREE.Vector3(P.x, 1, P.z); this.fim(); saveLocal(); saveCloud();
    if (nova) Gesto.depois(0.35, () => Gesto.ergue(Gesto.coisa(id), [de.x, de.y, de.z], () => { sheet(Gesto.ficha({ tag: 'Feito por você!', c: id === 'geleia' || id === 'pirulito' || id === 'bala' ? '#ffc4d6' : '#bfe0f8', im: img('i:' + id), nm: ITEMS[id].nm, tx: `${RECOB[id].ds} ${n > 1 ? `Rendeu ${n}, e cada um vale` : 'Vale'} ${rs(price(id))}.`, bt: '<button class="btn go" data-s="x">Que delícia!</button>' }), { c: 'fala', f: () => closeSheet() }); }, 1)); else { P.body.sente('feliz', 1.6); Gesto.festeja('palmas', 0.8); }
  },
  passo(dt) {
    if ((this.T -= dt) <= 0) { this.T = 1.5; if (S && S.of && !this.on && !P.goal) this.devolve(); this.garante(); this.confere(); this.monta(); } const m = this.mao;
    if (m) { m.t += dt; if (P.veh || Dentro.on || Carga.mao || P.x > 40 || P.x < Terras.X0 - 2 || Pesca.st || Manha.on || P.body.sit || m.t > 45 || (P.auto && /regar|plantar|arar/.test(P.auto.k))) this.larga(); else m.o.visible = !this.or && (P.body.act <= 0 || P.body.actK === 'carrega'); }
    this.balao(m); const c = this.on; if (!c) return; if (P.veh || Dentro.on || Visita.on || Avo.on || Manha.on || !this.tem(c.em)) { this.cancela(1); return; } if (mode !== 'play') return;
    c.t += dt; if (c.b > 0) c.b -= dt; const b = P.body, q = c.q, y0 = 0.64;
    if (c.fg) { c.fg.scale.set(1, 0.8 + Math.abs(Math.sin(simT * 9)) * 0.45, 1); if (c.st > 2 && c.st < 5 && (c.va = (c.va || 0) - dt) < 0) { c.va = 0.3; const s = c.vl = -(c.vl || 1); spark(q[0] + s * (0.26 + Math.random() * 0.1), 0.95, q[1] + 0.05, 0xffffff, 1, { s: 0.06, up: 0.8, r: 0.045, grow: 1.4, g: -0.2, l: 0.75, w: 0.05 }); } }
    for (const o of c.L) if (o.t < 1) { o.t = Math.min(1, o.t + dt / 0.32); o.m.position.set(lerp(o.de[0], o.q[0], o.t), 0.8 - 0.2 * o.t + Math.sin(o.t * Math.PI) * 0.42, lerp(o.de[1], o.q[1], o.t)); }
    if (c.st === 0) { if (c.t > 0.3) this.muda(1); } else if (c.st === 1) { if (c.t > 2.4) this.despeja(); }
    else if (c.st === 2) { if (c.t > 0.3 && c.t < 0.82 && (c.go = (c.go || 0) - dt) < 0) { c.go = 0.05; const lq = c.ing === 'leite' || c.ing === 'cremel', cs = { leite: 0xffffff, cremel: 0xfff6dc, morango: 0xf0405a, milho: 0xffd23f }[c.ing]; spark(q[0], 1.15, q[1] - 0.1, cs, 1, { s: lq ? 0.08 : 0.3, up: 0.1, r: lq ? 0.075 : 0.1, l: 0.35, w: 0.1 }); if (!c.caiu) { c.caiu = 1; const K = Snd.K(); if (K && S.set.snd) K.noise(0.42, 0.12, lq ? 900 : 420, 1.2, { f2: lq ? 2100 : 700 }); } } if (c.caiu) { const n = Object.keys(c.r.i).length, k = (c.ni + clamp((c.t - 0.3) / 0.5, 0, 1)) / n; c.cal.visible = true; c.cal.position.y = y0 + 0.08 * k; c.cal.scale.set(0.8 + 0.2 * k, 1, 0.8 + 0.2 * k); } if (c.t >= 0.98) { b.leva(null); if (++c.ni < Object.keys(c.r.i).length) this.despeja(); else { c.z0 = 0.5 + Math.random() * 0.22; c.zw = 0.2; c.p = 0; c.e.u.style.left = c.z0 * 100 + '%'; c.e.u.style.width = c.zw * 100 + '%'; c.cal.geometry = geo('of_c_' + c.r.c); this.muda(3); } } }
    else if (c.st === 3) { c.p = Math.min(1, c.t / 2.7); c.e.i.style.left = c.p * 100 + '%'; c.cal.rotation.y += dt * (c.r.b[2] === 'bate' ? 9 : 4.6); if (b.act <= 0.1) b.do(c.r.b[2], 'colherpau', 9); if ((c.sm = (c.sm || 0) - dt) < 0) { c.sm = c.r.b[2] === 'bate' ? 0.24 : 0.56; const K = Snd.K(); if (K && S.set.snd) K.noise(0.12, 0.05, 1500, 1.4, { f2: 900 }); } if (c.p >= 1) this.tira(); }
    else if (c.st === 4) { if (c.t > 0.75) { c.N = Math.min(3, c.n); c.dx = c.r.id === 'queijo' ? 0.42 : OFI[c.em].d * 0.3; c.b = 0.2; this.muda(5); } }
    else if (c.st === 5) { if (c.t > 1.5 * (c.L.length + 1) && c.b <= 0) this.arte(); if (c.L.length >= c.N && c.L[c.N - 1].t >= 1) this.muda(6); } else if (c.st === 6 && c.t > 0.35) this.guarda();
  },
  // em cima do lugar, o que dá para fazer com o que está nas mãos
  balao(m) { let s = this.bl; const k = m && mode === 'play' ? { leite: 'queijo', morango: 'geleia', milho: 'pirulito' }[m.k] : ''; if (!k) { if (s) s.visible = false; return; } if (!s) { s = this.bl = new THREE.Sprite(bubble(k)); s.renderOrder = 6; scene.add(s); } if (s.k !== k) { s.k = k; s.material = bubble(k); } const q = Sitio.pt(m.em, 0, -1); s.visible = true; s.scale.set(27 / PX.ppu, 30 / PX.ppu, 1); s.position.set(q[0], 3.7 + (Math.sin(simT * 3) > 0 ? 1 : 0) / PX.ppu, q[1]); },
  // enquanto trabalha, a pessoa fica no lugar; andar de verdade desiste e devolve tudo
  prende(dt) {
    if ((this.on || this.mao) && (Visita.on || Dentro.on || Feira.on || Avo.on || (this.on && !S.of))) { this.fim(); this.larga(); } // saiu da fazenda: o que estava no tacho volta sozinho
    const b = P.body, o = this.or, fica = v => { b.g.position.set(P.x, 0, P.z); b.g.rotation.y = P.ry; b.anim(dt, v); };
    if (o) { o.t -= dt; P.ry += angTo(P.ry, o.ry) * Math.min(1, dt * 16); if (o.t < 0.46 - o.s * 0.16 && o.s < 3) { o.s++; this.jato(o); } if (o.t <= 0) { this.or = null; scene.remove(o.o); flyItem(o.r, o.o.position.x, 0.5, o.o.position.z); Snd.play('colhe'); if (o.r === 'leite') this.pega('leite'); } fica(0); return true; }
    const c = this.on; if (!c) return false; if (mode === 'play' && inp.m > 0.3) { c.mv += dt; if (c.mv > 0.4) { this.cancela(); return false; } } else c.mv = 0; const q = Sitio.pt(c.em, c.dx, -0.26), k = Math.min(1, dt * 8), d = dist(P.x, P.z, q[0], q[1]); P.x += (q[0] - P.x) * k; P.z += (q[1] - P.z) * k; P.ry += angTo(P.ry, 0) * k; fica(d > 0.12 ? 0.5 : 0); return true;
  },
  tocaMundo(at) { for (const id in OFI) { if (!this.tem(id)) continue; const c = Sitio.onde(id); for (const h of [0.5, 1.3, 2.1]) { const q = at(h); if (Math.abs(q[0] - c[0]) < 1.9 && q[1] - c[1] > -1.9 && q[1] - c[1] < 0.95) { const s = Sitio.pt(id, 0, -0.3); if (dist(P.x, P.z, s[0], s[1]) < 0.9) this.abre(id); else this.vai(id); return true; } } } return false; },
};
const stopWalk = () => { P.path = null; P.goal = null; };
// ---------- ligações com o resto da fazenda ----------
{
  for (const id in OFI) {
    const o = OFI[id]; PECAS[id] = { nm: o.nm, ic: o.ic, get p() { return S && S.ofi && S.ofi[id] || [-12, -6]; }, f: () => [-2, -2, 2, 2], gira: 0 }; LOC[id] = { x: -12, z: -6 }; Livre.IDS.push(id); Livre.TODAS.push(id); Livre.GUARDA.push(id); Livre.M[id] = [[id, 0, 0, 0, 1]]; Livre.L[id] = [[0, 0.7]];
    Livre.C[id] = [[0, -1.42, 1.72, 0.5], [0, 0.55, 0.98, 0.27], ...(id === 'leiteria' ? [[-1.74, 0.08, 0.2], [-1.48, 0.5, 0.18], [-1.84, 0.62, 0.15]] : [[-1.66, 0.45, 0.14]])];
    OBZ.push(OBZB[id] = { id, nm: o.nm, p: o.p, lv: 5, g: 10, im: 'm:' + id, ds: o.ds, ok: o.ok });
    const lug = i => () => Oficio.tem(id) ? Sitio.pt(id, 0, -0.3)[i] : -999, frente = i => () => Oficio.tem(id) ? Sitio.pt(id, 0, 1.4)[i] : [-12, -6][i];
    POI.push(Object.defineProperties({ id, r: 1.7, rt: 0.5, t: () => 'Preparar', ic: o.ic, on: () => Oficio.tem(id) && !Oficio.on, f: () => Oficio.abre(id) }, { x: { get: lug(0) }, z: { get: lug(1) } }));
    const p = [id, o.nm, o.ic, 0, 0, o.c]; Object.defineProperty(p, 3, { enumerable: true, get: frente(0) }); Object.defineProperty(p, 4, { enumerable: true, get: frente(1) }); PLACES.push(p);
  }
  const tem = Zero.tem, ocupa = Zero.ocupa, monta = Livre.monta, soltos = Livre.soltos, perto = Gesto.perto;
  Zero.tem = function (id) { return AVULSA[id] ? Oficio.tem(id) : tem.call(this, id); };
  Zero.ocupa = function (id) { return !AVULSA[id] ? ocupa.call(this, id) : this.pondo === id || (!Zero.off(id) && (Oficio.tem(id) || Canteiro.em(id))); };
  Livre.monta = function () { monta.call(this); Oficio.monta(); };
  Livre.soltos = function (id) { const o = soltos.call(this, id); if (Oficio.g[id]) o.push(Oficio.g[id]); return o; };
  Gesto.perto = function () { const c = Oficio.on; if (!c) return perto.call(this); const q = Sitio.pt(c.em, 0, c.fz ? -0.7 : 0.35); return [q[0], q[1], 0.5]; }; // a ferraria é mais alta
  const L = MAPL.faz[0][1]; L.splice(L.findIndex(q => q[0] === 'pasto') + 1, 0, ['leiteria', 'Queijo, creme e manteiga'], ['banquinha', 'Balas, pirulitos e geleia']);
  Fazer.L[1][1].push(['Fazer queijo, creme e manteiga', 'leite leiteria tacho prensa preparar', 'pote', '#4a90cf', () => Oficio.vai('leiteria'), () => Oficio.tem('leiteria')], ['Fazer balas, pirulitos e geleia', 'doce doces banquinha bala pirulito morango tacho preparar', 'doce', '#e0568a', () => Oficio.vai('banquinha'), () => Oficio.tem('banquinha')]);
  ACH.push({ id: 'oficio', nm: 'Feito à mão', ic: 'i:pirulito', k: 'oficio', un: 'produtos feitos à mão', n: [10, 100, 600, 2500, 8000], r: [500, 9000, 100000, 700000, 4000000] });
}
