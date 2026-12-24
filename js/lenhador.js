'use strict';
// ============================================================
// lenhador.js — Rancho do Lenhador: a madeira do vale vira tábua aqui, serrada com as próprias mãos ou por quem trabalha com você
// Duas peças de Arrumar: 'lenhador' (a cabana com a serra) e 'bosque' (os eucaliptos plantados para o corte)
// S.ofi.lenhador e S.ofi.bosque = onde ficam, em quem não começou do zero
// S.len = { n: etapa (1 a 3), t, d, c: ver bosque.js, g: madeira que fica sem serrar, v: [dia, tábuas vendidas no dia], av e vt: dias do último aviso e da última venda da turma }
// ============================================================
IC.serra = icPx(['............', 'xx..........', 'xxxx........', 'x.xxxx......', 'x..xxxxx....', 'xx.xxxxxxx..', '.xxxxxxxxxxx', '..xxxxxxxxxx', '...x.x.x.x.x', '............', '............', '............']);
IC.eucalipto = icPx(['.....xx.....', '....xxxx....', '...xxxxx....', '....xxxxx...', '...xxxxxx...', '..xxxxxxx...', '...xxxxx....', '.....xx.....', '.....xx.....', '.....xx.....', '.....xx.....', '...xxxxxx...']);
{
  const BX = 1.55; // o meio da bancada
  const CS = [0xc4b496, 0xf0e6d0], CSE = 0xf0cd92, CSM = 0xd9a462; // casca clara do eucalipto, cerne e anel
  const tora = (g, x, y, z, L, r, ax) => { ax = ax || 'x'; const d = ax === 'x' ? [1, 0] : [0, 1]; g.c(r, r, L, x, y, z, CS, { axis: ax, seg: 9 }); for (const s of [-1, 1]) { g.c(r * 0.84, r * 0.84, 0.02, x + d[0] * s * L / 2, y, z + d[1] * s * L / 2, CSE, { axis: ax, seg: 9 }); g.c(r * 0.42, r * 0.42, 0.024, x + d[0] * s * L / 2, y, z + d[1] * s * L / 2, CSM, { axis: ax, seg: 8 }); } };
  // parede de troncos encaixados, com as pontas aparecendo nos cantos
  const troncos = (g, x, z, w, d, h, c1, c2, ce) => { const p = 0.25, n = Math.round(h / p); for (let j = 0; j < n; j++) { const y = 0.13 + j * p, c = j % 2 ? c1 : c2; for (const s of [-1, 1]) { g.c(0.14, 0.14, w + 0.42, x, y, z + s * d / 2, c, { axis: 'x', seg: 8 }); for (const q of [-1, 1]) g.c(0.105, 0.105, 0.02, x + q * (w / 2 + 0.215), y, z + s * d / 2, ce, { axis: 'x', seg: 8 }); if (j < n - 1) { g.c(0.14, 0.14, d + 0.42, x + s * w / 2, y + 0.12, z, c, { axis: 'z', seg: 8 }); g.c(0.105, 0.105, 0.02, x + s * w / 2, y + 0.12, z + d / 2 + 0.215, ce, { axis: 'z', seg: 8 }); } } } g.b(w, h, d, x, 0, z, c1, { r: 0 }); };
  const janela = (g, x, y, z, w, h, q) => { g.b(w + 0.2, h + 0.2, 0.06, x, y - 0.1, z, PAL.woodL, { r: 0 }); g.b(w, h, 0.08, x, y, z, 0xffe0a0, { r: 0, glow: 0.7 }); g.b(0.05, h, 0.1, x, y, z + 0.01, PAL.woodL, { r: 0 }); g.b(w, 0.05, 0.1, x, y + h / 2 - 0.02, z + 0.01, PAL.woodL, { r: 0 }); if (q) for (const s of [-1, 1]) { g.b(0.22, h + 0.14, 0.07, x + s * (w / 2 + 0.2), y - 0.07, z + 0.02, q, { r: 0 }); g.b(0.16, 0.05, 0.09, x + s * (w / 2 + 0.2), y + h * 0.7, z + 0.03, shade(q, 1.25), { r: 0 }); } };
  const porta = (g, x, z, c) => { g.b(0.96, 1.62, 0.08, x, 0, z, PAL.woodL, { r: 0 }); g.b(0.76, 1.5, 0.1, x, 0, z + 0.01, c, { r: 0 }); for (const i of [-1, 0, 1]) g.b(0.03, 1.44, 0.11, x + i * 0.2, 0.03, z + 0.015, shade(c, 0.72), { r: 0 }); g.s(0.05, x + 0.26, 0.72, z + 0.08, PAL.gold, { det: 1 }); g.b(1.06, 0.1, 0.42, x, 0, z + 0.24, PAL.stone, { r: 0.02 }); };
  // machado cravado no cepo
  const cepo = (g, x, z, s) => { g.push(x, 0, z, 0.4, s || 1); g.c(0.24, 0.28, 0.4, 0, 0, 0, [0x7a5236, 0xa87a50], { seg: 10 }); g.c(0.225, 0.225, 0.02, 0, 0.4, 0, CSE, { seg: 10 }); g.c(0.13, 0.13, 0.014, 0, 0.42, 0, CSM, { seg: 9 }); g.push(0.06, 0.44, 0, 0, 1, 0, -0.7); g.b(0.05, 0.62, 0.05, 0, 0, 0, [PAL.wood, PAL.woodL], { r: 0 }); g.b(0.24, 0.15, 0.06, -0.06, -0.06, 0, [0x8f99a8, 0xdde4ee], { r: 0 }); g.pop(); g.pop(); };
  const vasoFlor = (g, x, y, z, c) => { g.b(0.7, 0.18, 0.22, x, y, z, 0x8a5a34, { r: 0 }); for (let i = 0; i < 5; i++) { g.b(0.05, 0.1, 0.05, x - 0.26 + i * 0.13, y + 0.16, z, 0x3f8f3f, { r: 0 }); g.s(0.085, x - 0.26 + i * 0.13, y + 0.3, z + 0.02, i % 2 ? c : 0xffffff, { det: 1 }); } };
  // barracão da serra: fica atrás da bancada e guarda as tábuas prontas
  const barracao = (g, h, c, cb, cap) => { const x0 = 0.2, x1 = 2.86, w = x1 - x0, xm = (x0 + x1) / 2; g.b(w, 0.07, 1.5, xm, 0, -1.2, 0xcdb084, { r: 0 }); for (const x of [x0 + 0.06, x1 - 0.06]) { g.c(0.08, 0.09, h, x, 0, -1.86, [0x7a5236, 0xa87a50], { seg: 8 }); g.c(0.08, 0.09, h - 0.42, x, 0, -0.52, [0x7a5236, 0xa87a50], { seg: 8 }); } for (let i = 0; i < 6; i++) g.b(w - 0.1, 0.24, 0.05, xm, 0.1 + i * 0.27, -1.88, i % 2 ? 0x6a4a30 : 0x765438, { r: 0 }); const n = 8, q = (w + 0.34) / n; for (let i = 0; i < n; i++) g.b(q - 0.02, 0.09, 1.86, x0 - 0.17 + (i + 0.5) * q, h - 0.28, -1.16, i % 2 ? c : shade(c, 0.9), { r: 0, rx: 0.3 }); for (let j = 0; j < 4; j++) g.b(w + 0.34, 0.035, 0.05, xm, h - 0.055 - j * 0.133, -1.84 + j * 0.43, shade(c, 0.74), { r: 0, rx: 0.3 }); g.b(w + 0.4, 0.09, 0.14, xm, h + 0.04, -2.0, cap, { r: 0 }); g.b(w + 0.34, 0.08, 0.08, xm, h - 0.5, -0.34, cb, { r: 0 }); };
  const chamine = (g, x, z, y0, h) => { const r = mulberry32(8); g.b(0.5, h, 0.46, x, y0, z, 0x8d877c, { r: 0.02 }); for (let j = 0; j < Math.round(h / 0.2); j++) for (let i = 0; i < 2; i++) g.b(0.2 + r() * 0.05, 0.15, 0.03, x - 0.12 + i * 0.24, y0 + 0.03 + j * 0.2, z + 0.235, [0xa59d8f, 0xb9b1a3, 0x978f82][(r() * 3) | 0], { r: 0 }); g.b(0.62, 0.1, 0.58, x, y0 + h, z, 0xa59d8f, { r: 0.02 }); };
  // ---------- etapa 1: cabana de troncos e serrote ----------
  model('lenhador1', g => {
    troncos(g, -1.45, -0.72, 2.46, 2.16, 1.75, 0x9a6a42, 0xaf7d50, 0xe0b880); for (const s of [-1, 1]) for (let j = 0; j < 3; j++) g.b(0.1, 0.2, 1.7 - j * 0.6, -1.45 + s * 1.2, 1.74 + j * 0.24, -0.72, j % 2 ? 0x9a6a42 : 0xaf7d50, { r: 0 });
    g.roof(2.7, 2.36, 0.94, -1.45, 1.76, -0.72, [0x6f5a44, 0x9a8062], { ov: 0.24, rib: 0x7d684f, cap: 0x5f4c39 }); porta(g, -1.86, 0.5, 0x4f8a6a); janela(g, -0.86, 0.78, 0.52, 0.52, 0.5); barracao(g, 2.02, 0xa58e6c, 0x7a6248, 0x6f5a44);
    for (const s of [-1, 1]) { g.push(BX, 0, 0.42 + s * 0.34); for (const a of [-1, 1]) g.b(0.1, 0.98, 0.09, 0, -0.03, 0, [PAL.woodD, PAL.woodL], { r: 0, rz: a * 0.56 }); g.b(0.5, 0.07, 0.07, 0, 0.14, 0, PAL.wood, { r: 0 }); g.pop(); } g.b(0.08, 0.08, 0.76, BX, 0.4, 0.42, PAL.wood, { r: 0 }); // cavalete
    cepo(g, 2.5, 1.5, 1); g.ao(0.55, 0.86);
  });
  // ---------- etapa 2: engenho de serra ----------
  model('lenhador2', g => {
    troncos(g, -1.45, -0.72, 2.46, 2.16, 2, 0xa8703e, 0xc08a52, 0xf0cd92); g.b(2.8, 0.34, 2.5, -1.45, 0, -0.72, 0x9d978c, { r: 0.02 }); for (const s of [-1, 1]) for (let j = 0; j < 3; j++) g.b(0.1, 0.2, 1.7 - j * 0.6, -1.45 + s * 1.2, 1.98 + j * 0.24, -0.72, j % 2 ? 0xa8703e : 0xc08a52, { r: 0 });
    g.roof(2.7, 2.36, 1, -1.45, 2, -0.72, [PAL.tileD, PAL.tile], { ov: 0.26 }); chamine(g, -2.3, -1.2, 2.3, 0.95); porta(g, -1.86, 0.5, 0x3f7fa0); janela(g, -0.84, 0.9, 0.52, 0.56, 0.54, 0x3f7fa0); vasoFlor(g, -0.84, 0.6, 0.66, 0xe5533f); barracao(g, 2.24, 0xd0683c, 0xa8482a, 0x9c4426);
    g.b(1.74, 0.1, 0.66, BX, 0.52, 0.42, [0x7d8696, 0xb9c4d2], { r: 0.01 }); for (const x of [BX - 0.77, BX + 0.77]) for (const z of [0.18, 0.66]) g.b(0.1, 0.54, 0.1, x, 0, z, 0x3f7a56, { r: 0 }); g.b(1.56, 0.1, 0.08, BX, 0.36, 0.7, 0x3f7a56, { r: 0 }); g.b(0.5, 0.36, 0.4, BX + 0.6, 0, 0.42, [0x2f5f44, 0x4f9a6c], { r: 0.03 }); g.c(0.12, 0.12, 0.1, BX + 0.6, 0.22, 0.64, 0xf6bf36, { axis: 'z', seg: 12 });
    cepo(g, 2.5, 1.5, 1); g.ao(0.55, 0.86);
  });
  // ---------- etapa 3: serraria de serra de fita ----------
  model('lenhador3', g => {
    troncos(g, -1.45, -0.72, 2.46, 2.16, 2.25, 0xb8783e, 0xd29a5c, 0xffe2ae); g.b(2.84, 0.5, 2.54, -1.45, 0, -0.72, 0xa85a40, { r: 0.02 }); for (let j = 0; j < 2; j++) for (let i = 0; i < 6; i++) if (Math.abs(-2.65 + i * 0.48 + 1.86) > 0.5) g.b(0.4, 0.18, 0.02, -2.65 + i * 0.48 + (j ? 0.1 : 0), 0.05 + j * 0.23, 0.56, (i + j) % 2 ? 0xc4694a : 0xb0553a, { r: 0 });
    for (const s of [-1, 1]) for (let j = 0; j < 4; j++) g.b(0.1, 0.24, 1.8 - j * 0.46, -1.45 + s * 1.2, 2.2 + j * 0.24, -0.72, j % 2 ? 0xb8783e : 0xd29a5c, { r: 0 }); g.roof(2.7, 2.36, 1.2, -1.45, 2.25, -0.72, [0x2f6b56, 0x4f9a7c], { ov: 0.28, rib: 0x3f8468, cap: 0x24513f }); chamine(g, -2.3, -1.2, 2.6, 1.05);
    g.push(-1.45, 0, 0.42); g.b(1, 0.7, 0.5, 0, 2.42, 0, 0xffe9c0, { r: 0 }); g.b(0.52, 0.44, 0.06, 0, 2.52, 0.25, 0xffe0a0, { r: 0, glow: 0.7 }); g.b(0.05, 0.44, 0.07, 0, 2.52, 0.26, PAL.woodL, { r: 0 }); for (const s of [-1, 1]) g.b(0.78, 0.09, 0.72, s * 0.32, 3.16, 0.02, 0x3f8468, { r: 0, rz: -s * 0.55 }); g.pop(); // janelinha do sótão
    porta(g, -1.86, 0.56, 0xc8473a); janela(g, -0.84, 1.02, 0.54, 0.56, 0.56, 0xc8473a); vasoFlor(g, -0.84, 0.7, 0.7, 0xffd23f); barracao(g, 2.46, 0x4f9a7c, 0x24513f, 0x24513f);
    g.b(1.9, 0.1, 0.62, BX, 0.5, 0.42, [0x7d8696, 0xc3cad8], { r: 0.01 }); for (const x of [BX - 0.83, BX + 0.83]) g.b(0.14, 0.52, 0.5, x, 0, 0.42, 0xc8473a, { r: 0 }); g.b(0.56, 0.5, 0.52, BX + 0.27, 0, 0.42, [0x9c3426, 0xd9483b], { r: 0.03 }); g.b(0.2, 1.86, 0.24, BX + 0.57, 0.5, 0.3, [0x9c3426, 0xd9483b], { r: 0.03 }); g.b(0.66, 0.2, 0.24, BX + 0.31, 2.2, 0.3, 0xd9483b, { r: 0.04 }); g.b(0.3, 0.16, 0.03, BX + 0.58, 1.4, 0.43, 0xfff3dc, { r: 0 }); // corpo da serra de fita
    cepo(g, 2.5, 1.5, 1); g.ao(0.55, 0.86);
  });
  // ---------- o que se mexe na bancada ----------
  model('len_tora', g => tora(g, 0, 0, 0, 1.06, 0.15)); model('len_tabua', g => { g.b(1.06, 0.055, 0.24, 0, 0, 0, [0xd9a262, 0xf0c486], { r: 0 }); for (const s of [-1, 1]) g.b(0.02, 0.058, 0.24, s * 0.52, 0, 0, 0xb87a44, { r: 0 }); });
  model('len_torz', g => tora(g, 0, 0, 0, 1.06, 0.19, 'z')); model('len_serrote', g => { g.b(1.5, 0.17, 0.035, 0, 0.03, 0, [0xc4ced9, 0xf4f7fb], { r: 0 }); g.b(0.9, 0.05, 0.036, 0, 0.19, 0, 0x9aa6b4, { r: 0 }); for (let i = 0; i < 17; i++) g.b(0.05, 0.06, 0.035, -0.72 + i * 0.09, -0.02, 0, i % 2 ? 0x8a96a4 : 0xdde4ee, { r: 0 }); for (const s of [-1, 1]) { g.b(0.08, 0.42, 0.08, s * 0.78, 0, 0, [PAL.woodD, PAL.woodL], { r: 0 }); g.s(0.06, s * 0.78, 0.44, 0, 0xd9483b, { det: 1 }); } }); // traçador: um cabo de cada lado
  model('len_disco', g => { g.c(0.36, 0.36, 0.03, 0, 0, 0, [0xb4bfcb, 0xf0f4fa], { axis: 'z', seg: 24 }); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; g.b(0.075, 0.075, 0.032, Math.cos(a) * 0.365, Math.sin(a) * 0.365 - 0.037, 0, i % 2 ? 0xdde4ee : 0x9aa6b4, { r: 0, rz: a }); } g.c(0.1, 0.1, 0.045, 0, 0, 0, 0xd9483b, { axis: 'z', seg: 12 }); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; g.b(0.05, 0.05, 0.036, Math.cos(a) * 0.22, Math.sin(a) * 0.22 - 0.025, 0, 0x7d8696, { r: 0 }); } });
  model('len_roda', g => { g.c(0.3, 0.3, 0.1, 0, 0, 0, [0x4a5262, 0x7d8696], { axis: 'z', seg: 20 }); g.c(0.235, 0.235, 0.104, 0, 0, 0, 0xf6bf36, { axis: 'z', seg: 18 }); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU; g.b(0.22, 0.06, 0.112, Math.cos(a) * 0.12, Math.sin(a) * 0.12 - 0.03, 0, 0xc48f1e, { r: 0, rz: a }); } g.c(0.07, 0.07, 0.13, 0, 0, 0, 0x4a5262, { axis: 'z', seg: 10 }); });
  model('len_fita', g => { g.b(0.05, 1.5, 0.05, 0, 0, 0, 0xeef3f7, { r: 0 }); for (let i = 0; i < 10; i++) g.b(0.03, 0.06, 0.05, -0.035, 0.05 + i * 0.15, 0, 0xc4ced9, { r: 0 }); });
  // ---------- pilhas: crescem com o que está guardado ----------
  const PT = [[-0.36, 0], [0, 0], [0.36, 0], [-0.18, 1], [0.18, 1], [0, 2]];
  for (let n = 1; n < 7; n++) model('len_pt' + n, g => { for (const s of [-1, 1]) { g.b(1.3, 0.05, 0.1, 0, 0, s * 0.3, PAL.woodD, { r: 0 }); for (const q of [-1, 1]) g.b(0.08, 0.56, 0.08, q * 0.6, 0, s * 0.3, PAL.wood, { r: 0 }); } for (let i = 0; i < n; i++) tora(g, PT[i][0], 0.23 + PT[i][1] * 0.31, (i % 2) * 0.06 - 0.02, 1.0 - (i % 3) * 0.05, 0.18, 'z'); });
  for (let n = 1; n < 6; n++) model('len_pb' + n, g => { const c = [[0xc98d54, 0xe8b878], [0xb87a44, 0xd9a262], [0xd9a262, 0xf4cc92]]; for (let j = 0; j < n * 2; j++) { for (let i = 0; i < 3; i++) g.b(1.12 - ((i + j) % 3) * 0.03, 0.075, 0.23, ((i * 2 + j) % 3) * 0.02 - 0.02, 0.06 + j * 0.115, -0.25 + i * 0.25, c[(i + j) % 3], { r: 0 }); if (j) for (const s of [-1, 1]) g.b(0.06, 0.04, 0.74, s * 0.38, 0.02 + j * 0.115, 0, PAL.woodD, { r: 0 }); } for (const s of [-1, 1]) g.b(0.1, 0.06, 0.76, s * 0.4, 0, 0, PAL.woodD, { r: 0 }); });
  // no ombro de quem carrega
  model('len_leva', g => { g.push(0, 0, 0); tora(g, 0, 0, 0, 1.5, 0.125, 'z'); g.pop(); });
  // ---------- eucalipto: cova, muda, arvorezinha, quase pronto e pronto para o corte ----------
  const F1 = [0x5f9f8c, 0xaad8c0], F2 = [0x4a8a62, 0x9ccc92], F3 = [0x3f7f56, 0x8fc284], monte = (g, c) => { g.c(0.3, 0.4, 0.07, 0, 0, 0, [0x7a4a2c, 0xa8693f], { seg: 12 }); g.c(0.19, 0.22, 0.012, 0, 0.066, 0, c, { seg: 12 }); };
  model('euc_cova', g => { monte(g, 0x4a2c1a); for (const [x, z] of [[-0.3, 0.2], [0.28, 0.24], [0.1, -0.3]]) g.blob(0.08, x, 0.05, z, [0x7a4a2c, 0xa8693f], { det: 0 }); g.b(0.05, 0.56, 0.05, 0.3, 0, -0.18, PAL.woodL, { r: 0 }); g.b(0.055, 0.1, 0.055, 0.3, 0.46, -0.18, 0xe5533f, { r: 0 }); });
  const folha = (g, x, y, z, s, c, a, t) => { g.push(x, y, z, a, s, 0, t); g.b(0.07, 0.22, 0.03, 0, 0, 0, c, { r: 0, sway: 0.4 }); g.pop(); };
  model('euc_1', g => { monte(g, 0x5b3622); g.b(0.045, 0.62, 0.045, 0.13, 0, -0.06, PAL.woodL, { r: 0 }); g.c(0.022, 0.03, 0.5, 0, 0.05, 0, 0x8a7a5a, { seg: 6, sway: 0.2 }); for (let i = 0; i < 7; i++) folha(g, Math.cos(i * 2.4) * 0.05, 0.16 + i * 0.05, Math.sin(i * 2.4) * 0.05, 1.05 - i * 0.05, F1[1], i * 2.4, 0.9); for (const [x, y, z, r] of [[-0.12, 0.34, 0.08, 0.13], [0.13, 0.4, 0.06, 0.13], [0, 0.56, 0.02, 0.15]]) g.blob(r, x, y, z, F1, { det: 1, seed: 5, amp: 0.3, sway: 0.4 }); });
  const copa = (g, L, c, sd) => { for (const [x, y, z, r, sy] of L) g.blob(r, x, y, z, c, { det: 1, seed: sd++, amp: 0.36, sy: sy || 1.05, sway: 0.35, sph: [0, y - 0.3, 0] }); };
  model('euc_2', g => { monte(g, 0x5b3622); g.c(0.04, 0.06, 1.1, 0, 0, 0, [0xa89878, 0xd8ccb0], { seg: 7 }); copa(g, [[0, 0.86, 0, 0.3], [0.08, 1.22, 0.02, 0.27], [-0.03, 1.56, 0, 0.19, 1.3]], F1, 3); });
  model('euc_3', g => { g.c(0.055, 0.09, 2.1, 0, 0, 0, [0xb0a080, 0xe4d9bf], { seg: 8 }); for (const [y, a] of [[0.4, 0.5], [0.9, 2.6], [1.3, 4.4]]) g.b(0.05, 0.26, 0.03, Math.cos(a) * 0.065, y, Math.sin(a) * 0.065, 0xa27a56, { r: 0, ry: -a }); copa(g, [[0.02, 1.5, 0, 0.36], [-0.12, 1.95, 0.05, 0.36], [0.12, 2.35, 0, 0.33], [0, 2.78, 0, 0.23, 1.3]], F2, 11); });
  model('eucal', g => {
    g.c(0.085, 0.135, 3.1, 0, 0, 0, [0xe0d4b8, 0xfffaf0], { seg: 9 }); for (let i = 0; i < 4; i++) g.b(0.1, 0.08, 0.16, Math.sin(i * 1.7) * 0.12, 0, Math.cos(i * 1.7) * 0.12, 0xb0a080, { r: 0, ry: i * 1.7 }); for (const [y, h, a] of [[0.25, 0.34, 0.7], [0.8, 0.26, 2.2], [1.2, 0.4, 0.9], [1.7, 0.3, 2.1], [0.5, 0.36, 4.4]]) g.b(0.06, h, 0.03, Math.cos(a) * 0.115, y, Math.sin(a) * 0.115, 0xb08460, { r: 0, ry: Math.PI / 2 - a }); // casca soltando em tiras
    g.b(0.04, 0.5, 0.04, 0.14, 2.05, 0.02, 0xd8ccb0, { r: 0, rz: -0.75 }); g.b(0.04, 0.44, 0.04, -0.12, 2.35, 0.02, 0xd8ccb0, { r: 0, rz: 0.75 }); copa(g, [[0.32, 2.5, 0.04, 0.36], [-0.3, 2.8, 0.05, 0.38], [0.04, 2.75, -0.14, 0.36], [0.2, 3.2, 0, 0.4], [-0.12, 3.6, 0.04, 0.36], [0.08, 4.0, 0, 0.27, 1.35]], F3, 21);
  });
  model('toco_e', g => { g.c(0.13, 0.17, 0.24, 0, 0, 0, [0xa89878, 0xdccfb2], { seg: 10 }); g.c(0.12, 0.12, 0.02, 0, 0.24, 0, CSE, { seg: 10 }); g.c(0.07, 0.07, 0.012, 0, 0.255, 0, CSM, { seg: 9 }); for (const [x, z, a] of [[0.24, 0.12, 0.4], [-0.2, 0.2, 1.8], [-0.12, -0.24, 2.7]]) g.b(0.14, 0.03, 0.05, x, 0, z, 0xf0cd92, { r: 0, ry: a }); });
  model('i_muda', g => { g.c(0.2, 0.15, 0.34, 0, 0, 0, [0x2b2d3a, 0x4a4d5e], { seg: 12 }); g.c(0.185, 0.185, 0.02, 0, 0.33, 0, 0x6b3c26, { seg: 12 }); g.c(0.025, 0.03, 0.4, 0, 0.33, 0, 0x8a7a5a, { seg: 6 }); for (let i = 0; i < 9; i++) folha(g, Math.cos(i * 2.4) * 0.04, 0.42 + i * 0.045, Math.sin(i * 2.4) * 0.04, 1.35 - i * 0.05, i % 2 ? F1[0] : F1[1], i * 2.4, 0.95); g.blob(0.13, 0, 0.88, 0, F1, { det: 1 }); });
  model('i_eucal', g => { g.push(0, 0, 0, 0, 0.27); MODELS.eucal(g); g.pop(); });
  // cercado baixo do bosque: mourões nos cantos, corda e a placa de muda
  model('bosque', g => { for (const [x, z] of [[-2.86, -2.86], [2.86, -2.86], [-2.86, 1.86], [2.86, 1.86]]) { g.c(0.07, 0.08, 0.6, x, 0, z, [0x7a5236, 0xb0815a], { seg: 8 }); g.c(0.085, 0.085, 0.05, x, 0.58, z, CSE, { seg: 8 }); } });
}
// ---------- as três etapas ----------
// y: tábuas de cada madeira · s: segundos por madeira, serrando à mão · h: os mesmos segundos para quem trabalha aqui
// cap: tábuas que cabem na pilha antes de a turma parar · v: tábuas que a cidade compra por dia
const LENE = [null,
  { nm: 'Cabana de troncos', se: 'Traçador de dois cabos', y: 2, s: 1.15, h: 3.4, cap: 300, v: 150 },
  { nm: 'Barracão da Serra', se: 'Serra circular', y: 3, s: 0.85, h: 2.5, cap: 1000, v: 300, p: 14000, lv: 10, ok: 'Barracão da Serra pronto! Cada madeira rende 3 tábuas, e o bosque ganhou 3 covas.' },
  { nm: 'Serraria', se: 'Serra de fita', y: 4, s: 0.6, h: 1.75, cap: 3000, v: 600, p: 72000, lv: 14, ok: 'Serraria pronta! Cada madeira rende 4 tábuas, e o bosque ganhou mais 3 covas.' }];
Object.assign(AVULSA, { lenhador: 1, bosque: 1 });
const vaivem = s => ({ aR: -1.18 - s * 0.34, aL: -1.18 - s * 0.34, zR: -0.2, zL: 0.2, cu: 0.17 + s * 0.13, hx: 0.12, y: -0.02 });
Object.assign(GESTO, {
  // traçador e serra: o corpo vai e volta com os braços
  serrar: () => vaivem(Math.sin(Lenhador.fs * 8)), serrar2: () => vaivem(-Math.sin(Lenhador.fs * 8)), // um de cada lado: quando um puxa, o outro empurra
  empurra: (u, t) => { const s = Math.sin(t * 4.4); return { aR: -1.4 - s * 0.1, aL: -1.4 - s * 0.1, zR: -0.1, zL: 0.1, cu: 0.2 + s * 0.07, hx: 0.16 }; },
  ombro: (u, t) => ({ aR: -2.5, zR: 0.12, aL: -0.35 + Math.sin(t * 9) * 0.3, zL: -0.1, cu: 0.06, hx: 0, hz: -0.12 }),
});
const Lenhador = {
  g: null, k: '', mv: {}, v: 0, eu: 0, pr: 0, fs: 0, T: 0, sv: 0, q: 1, aba: 'serra', // v: quanto a serra andou neste instante · eu: 1 quando é a pessoa que serra · pr: quanto da tora já virou tábua
  tem: id => Oficio.tem(id), n: () => S && S.len ? clamp(S.len.n | 0, 1, 3) : 1, e() { return LENE[this.n()]; }, d: () => S.len || (S.len = { n: 1 }), reserva: () => S.len && S.len.g !== undefined ? S.len.g : 20,
  pt: (x, z) => Sitio.pt('lenhador', x, z), banco(l) { return this.pt(this.n() === 1 ? l ? 2.68 : 0.42 : l ? 2.8 : 0.3, 0.56); }, // de que lado da bancada: 0 à esquerda, 1 à direita
  cresce() { const d = this.d(); d.n = Math.min(3, this.n() + 1); this.monta(); Livre.monta(); Bosque.monta(); },
  // ---------- pilhas: mostram o que está guardado de verdade ----------
  nivel: (n, L) => { let i = 0; while (i < L.length && n >= L[i]) i++; return i; }, pt0() { return this.nivel(Mate.n('madeira'), [1, 8, 18, 32, 55, 90]); }, pb0() { return this.nivel(Mate.n('tabua'), [1, 16, 36, 64, 100, 160, 260, 420, 700, 1200]); },
  placa(t) { const w = pxW(t, F5) + 12, m = signMesh(w, 13, (c, W, H) => { pxPlate(c, W, H, '#8a5a30', '#43230f', '#c08a52', '#6b4220'); pxText(c, t, W / 2 + 1, 11, '#43230f', F5); pxText(c, t, W / 2, 10, '#fff3d6', F5); }); m.userData.placa = 1; return m; },
  some() { const g = this.g; if (!g) return; scene.remove(g); g.traverse(o => { if (o.userData.placa) { o.geometry.dispose(); o.material.map.dispose(); o.material.dispose(); } }); this.g = null; this.mv = {}; },
  monta() {
    if (!scene || !World.scene) return; const on = !!S && Livre.existe('lenhador'), n = this.n(), k = on ? Sitio.onde('lenhador').join() + '|' + n + '|' + this.pt0() + '|' + this.pb0() : ''; if (this.k === k) return; this.k = k; this.some(); if (!on) return;
    const G = this.g = new THREE.Group(), M = this.mv = {}, bota = (nm, x, y, z, ry) => { const m = mesh(geo(nm), MAT.std), q = this.pt(x, z); m.position.set(q[0], y, q[1]); m.rotation.y = ry || 0; G.add(m); return m; }, a = this.pt0(), b = this.pb0(); M.x0 = this.pt(0, 0)[0]; M.z0 = this.pt(0, 0)[1];
    if (a) bota('len_pt' + a, -0.62, 0, 1.52); if (b) bota('len_pb' + Math.min(5, b), 0.92, 0.07, -1.12); if (b > 5) bota('len_pb' + (b - 5), 2.16, 0.07, -1.12);
    if (n === 1) { M.tora = bota('len_torz', 1.55, 0.8, 0.42); M.serra = bota('len_serrote', 1.55, 0.98, 0.62); } else { M.tora = bota('len_tora', 1.02, 0.78, 0.42); M.tab = bota('len_tabua', 2.1, 0.63, 0.42); if (n === 2) M.disco = bota('len_disco', 1.55, 0.72, 0.36); else { M.r1 = bota('len_roda', 1.62, 2.12, 0.5); M.r2 = bota('len_roda', 1.62, 0.4, 0.7); M.fita = bota('len_fita', 1.55, 0.6, 0.56); } }
    const s = this.placa(n === 3 ? 'SERRARIA' : 'LENHADOR'), q = this.pt(1.55, -0.26); s.position.set(q[0], [0, 1.42, 1.64, 1.86][n], q[1]); G.add(s); scene.add(G); G.updateMatrixWorld(true); pinSign(s); this.pose(0);
  },
  // a tora vira tábua conforme a serra anda
  pose(dt) {
    const M = this.mv, p = this.pr, has = Mate.n('madeira') > 0 || p > 0; if (!M.tora) return; M.tora.visible = has; if (M.serra) { const s = Math.sin(this.fs * 8); M.serra.position.x = M.x0 + 1.55 + s * 0.2; M.serra.position.y = has ? 0.94 - p * 0.32 : 0.62; M.serra.visible = true; return; }
    const c = Math.max(0.02, 1 - p); M.tora.scale.x = c; M.tora.position.x = M.x0 + 1.55 - c * 0.53; M.tab.visible = has && p > 0.03; M.tab.scale.x = Math.max(0.02, p); M.tab.position.x = M.x0 + 1.55 + p * 0.53; if (M.disco) M.disco.rotation.z -= dt * 20; if (M.r1) { M.r1.rotation.z -= dt * 13; M.r2.rotation.z -= dt * 13; M.fita.position.y = 0.6 + (dt ? Math.random() * 0.03 : 0); }
  },
  // ---------- serrar: quem trabalha empurra a serra um pouco a cada instante ----------
  golpe(v, eu) { this.v += v; if (eu) this.eu = 1; },
  perto(x, z) { return Math.max(0, 1 - dist(P.x, P.z, x, z) / 13); }, // o som da turma some com a distância
  som(v) { const K = Snd.K(); if (!K || !S.set.snd || v < 0.04) return; const n = this.n(); if (n === 1) { const s = this.vai1 = -(this.vai1 || 1); K.noise(0.3, 0.11 * v, s > 0 ? 1500 : 1150, 1.5, { f2: s > 0 ? 2300 : 800 }); } else { K.noise(0.34, 0.05 * v, n === 2 ? 3300 : 2500, 2.4, { f2: n === 2 ? 2900 : 2300 }); K.tone(n === 2 ? 410 : 300, 0.34, { ty: 'sawtooth', v: 0.012 * v, f2: n === 2 ? 380 : 286, a: 0.04 }); } },
  passo(dt) {
    if ((this.T -= dt) <= 0) { this.T = 0.5; this.monta(); this.garante(); } if (!this.g) { this.v = 0; this.eu = 0; return; } const v = this.v, eu = this.eu; this.v = 0; this.eu = 0; if (this.sv > 0 && (this.sv -= dt) <= 0) saveLocal(); if (v <= 0) return;
    this.pr += v; this.fs += dt; const x = this.mv.x0 + 1.55, z = this.mv.z0 + 0.5, pt = eu ? 1 : this.perto(x, z); if ((this.tp = (this.tp || 0) - dt) <= 0) { this.tp = 0.07; if (pt > 0) spark(x + 0.1, 0.72, z + 0.12, [0xf6d9a0, 0xfff0cc, 0xe8b878], 1, { s: 0.7, up: 1.1, r: 0.055, g: 5, l: 0.55 }); } if ((this.ts = (this.ts || 0) - dt) <= 0) { this.ts = this.n() === 1 ? 0.39 : 0.3; this.som(eu ? 1 : pt * 0.45); if (eu && this.n() === 1) buzz(6); }
    while (this.pr >= 1) { this.pr -= 1; if (Mate.n('madeira') < 1) { this.pr = 0; break; } this.sai(eu, x, z); } this.pose(dt);
  },
  sai(eu, x, z) { // uma tora acabou
    const y = this.e().y; Mate.poe('madeira', -1); Mate.poe('tabua', y); stat('tabuas', y); if (!Mate.n('madeira')) this.pr = 0; this.sv = this.sv > 0 ? this.sv : 4; const pl = this.pt(1.5, -1.1), alvo = eu ? null : () => [pl[0], 0.8, pl[1]];
    if (eu) { stat('serrou', y); addXp(1); combo.tabua = (combo.tabua || 0) + y; comboT = 1.6; HUD.combo(combo); for (let i = 0; i < Math.min(2, y); i++) Gesto.depois(i * 0.07, () => flyItem('tabua', x + 0.4, 0.8, z, alvo)); Snd.play('colhe'); buzz(10); } else if (Fx.fly.length < 10 && this.perto(x, z) > 0.05) flyItem('tabua', x + 0.4, 0.8, z, () => [pl[0], 0.8, pl[1]]);
  },
  // a pessoa: um toque e a serra segue, tora depois de tora, até ela andar ou tocar de novo
  serrar() {
    if (!this.tem('lenhador') || Lenha.J) return; if (Mate.n('madeira') < 1) { this.abre(); return; } stopAll(); Lenha.J = { k: 'serra', ic: 'serra', tt: 'Parar', pare: 1, t: 0, n: 0, o: (J, dt) => this.mao(J, dt), fim: () => this.larga() }; if (!S.seen.lsr) { S.seen.lsr = 1; toast('A serra continua sozinha. Para parar, ande ou toque de novo.'); }
  },
  mao(J, dt) {
    const e = this.e(), q = this.banco(0), k = Math.min(1, dt * 9), b = P.body; J.t += dt; P.x += (q[0] + (this.n() === 1 ? Math.sin(this.fs * 8) * 0.035 : 0) - P.x) * k; P.z += (q[1] - P.z) * k; P.ry += angTo(P.ry, Math.PI / 2) * k; if (!this.tem('lenhador')) { Lenha.para(); return; } if (J.t < 0.22) return; const g = this.n() === 1 ? 'serrar' : 'empurra'; if (b.act <= 0.1 || b.actK !== g) b.do(g, '', 9);
    if (Mate.n('madeira') < 1) { Lenha.para(); b.sente('feliz', 1.4); toast(`A madeira acabou. Você tem ${Mate.qt('tabua', Mate.n('tabua'))}.`); return; } this.golpe(dt / e.s, 1);
  },
  larga() { const b = P.body; b.act = 0; b.hold(''); saveLocal(); },
  // ---------- ir até lá ----------
  vai(o, f) { // o: 'porta' ou 'serra'
    if (Phone.on) Phone.close(true); if (!this.tem('lenhador')) { Zero.abre('lenhador'); return; } if (P.veh || P.x > CID + 30 || Dentro.on || Visita.on) { goPlace('lenhador'); return; } const q = o === 'serra' ? this.pt(0.95, 1.28) : this.pt(-1.86, 1.2), ac = f || (() => o === 'serra' ? this.serrar() : this.abre()); if (dist(P.x, P.z, q[0], q[1]) < 0.6) ac(); else if (!goTo(q[0], q[1], 0.4, ac)) ac();
  },
  tocaMundo(at) { if (!this.tem('lenhador')) return false; const c = Sitio.onde('lenhador'); for (const h of [0.6, 1.4, 2.2]) { const q = at(h), x = q[0] - c[0], z = q[1] - c[1]; if (z < -2 || z > 0.95 || Math.abs(x) > 2.9) continue; if (x < 0.1) this.vai('porta'); else this.vai('serra'); return true; } return false; },
  // ---------- a janela do rancho ----------
  abre(ab) { if (ab) this.aba = ab; this.q = 1e9; Snd.play('abre'); sheet(this.html(), { c: 'xl lnz', f: (k, b) => this.clica(k, b.dataset.i) }); }, redraw() { if (sheetOn && $('sheet-b').querySelector('.lnw')) $('sheet-b').innerHTML = this.html(); },
  // a cidade compra uma parte por dia; o que as obras abertas pedem fica guardado
  preco: () => Math.round(MATRB.tabua.p * 0.57), hoje: () => S.len && S.len.v && S.len.v[0] === S.day ? S.len.v[1] : 0, presas: () => Canteiro.lista().reduce((a, id) => { const f = Canteiro.falta(id); return a + (f && f.tabua || 0); }, 0), max() { return Math.max(0, Math.min(this.e().v - this.hoje(), Mate.n('tabua') - this.presas())); },
  vende(n) { n = Math.min(n, this.max()); if (n < 1) return; const v = n * this.preco(); Mate.poe('tabua', -n); this.d().v = [S.day, this.hoje() + n]; cash(v, 'cidade', { w: 'Mão na Massa', x: Mate.qt('tabua', n) }); stat('tabv', n); Snd.play('compra'); buzz([10, 20, 10]); saveLocal(); },
  html() {
    const n = this.n(), e = this.e(), o = offer('len'), m = Mate.n('madeira'), t = Mate.n('tabua'), nx = LENE[n + 1], ob = o.obra, bq = this.tem('bosque'), ab = this.aba;
    const sobe = !nx ? `<em>${svg('ok')}<span>É a maior serraria do vale.</span></em>` : `<div class="lnu"><b>${nx.nm}</b><small>Cada madeira rende ${nx.y} tábuas. O bosque ganha 3 covas.</small>${ob ? '<button class="btn cuu" data-s="obra">Ver a obra</button>' : S.lv < o.lv ? `<span class="lock">${svg('cad')}Nível ${o.lv}</span>` : `${Mate.tags(Mate.custo('len'))}<button class="btn go cuu car" data-s="sobe" ${S.cash < o.p ? 'disabled' : ''}>${S.cash < o.p ? 'Faltam ' + rsk(o.p - S.cash) : 'Construir por ' + rsk(o.p)}</button>`}</div>`;
    return `<div class="lnw"><div class="nth"><div><h2><i>${svg('serra')}</i>Rancho do Lenhador</h2></div><div class="tabs lnt"><button data-s="aba" data-i="serra" class="${ab === 'serra' ? 'on' : ''}">Serra</button><button data-s="aba" data-i="turma" class="${ab === 'turma' ? 'on' : ''}">Turma</button></div><button class="btn sm fxx" data-s="x" aria-label="Fechar">${svg('x')}</button></div>
    <div class="cu2"><div class="cua"><div class="cub lnl"><div class="lni">${img('m:lenhador' + n)}</div><div class="lnn"><b>${e.nm}</b><small>${e.se}</small></div>${sobe}</div></div><div class="cua">${ab === 'turma' ? Turma.html(bq) : this.serra(m, t, e, bq)}</div></div></div>`;
  },
  serra(m, t, e, bq) {
    const mx = this.max(), n = this.q = clamp(this.q, 1, Math.max(1, mx)), ps = this.presas(), ch = t >= e.cap, r = e.v - this.hoje();
    return `<div class="cub lns"><div class="lnq"><div>${img('i:madeira')}<b>${fmt(m)}</b><small>${m === 1 ? 'madeira' : 'madeiras'}</small></div><i>${svg('seta')}<small>1 vira ${e.y}</small></i><div>${img('i:tabua')}<b>${fmt(t)}</b><small>${t === 1 ? 'tábua' : 'tábuas'}</small></div></div>${m ? `<button class="btn go cuu" data-s="serrar">${svg('serra')}Serrar</button>` : `<button class="btn go cuu" data-s="corta">${svg('machado')}Cortar madeira</button>`}</div>
    <div class="cub lnv"><b>Vender na cidade</b><small>${mx ? `Hoje ainda compram ${fmt(r)}. Cada tábua, ${rs(this.preco())}.` : r < 1 ? 'Por hoje a cidade já comprou bastante. Amanhã tem mais.' : t && ps ? 'As suas tábuas estão guardadas para a obra.' : 'Serre algumas tábuas para vender.'}${ch ? ' A pilha encheu, e a turma está esperando.' : ''}</small>${mx ? `<div class="ofn"><button class="btn" data-s="menos" aria-label="Vender menos" ${n > 1 ? '' : 'disabled'}>−</button><button class="btn go" data-s="vende">${fmt(n)} por ${rs(n * this.preco())}</button><button class="btn" data-s="mais" aria-label="Vender mais" ${n < mx ? '' : 'disabled'}>+</button></div>` : ''}</div>
    ${bq ? Bosque.linha() : `<button class="cub lnb" data-s="bosque">${img('m:i_eucal')}<span><b>Bosque de Corte</b><small>Plante eucaliptos e corte sem mexer nas suas árvores.</small></span>${svg('seta')}</button>`}`;
  },
  clica(k, i) {
    if (k === 'aba') { this.aba = i; Snd.play('ui'); this.redraw(); } else if (k === 'serrar') { closeSheet(); this.vai('serra'); } else if (k === 'corta') { closeSheet(); Lenha.leva('madeira'); } else if (k === 'obra') { closeSheet(); Canteiro.vai('m:len'); } else if (k === 'sobe') { if (!buy('len')) { Snd.play('erro'); toast(porque('len')); } }
    else if (k === 'bosque') { closeSheet(); if (Canteiro.em('bosque')) Canteiro.vai('bosque'); else if (this.tem('bosque')) Bosque.vai(); else Zero.abre('bosque'); } else if (k === 'menos') { this.q = Math.max(1, this.q > 10 ? Math.ceil(this.q / 10 - 1) * 10 : this.q - 1); this.redraw(); } else if (k === 'mais') { this.q = this.q >= 10 ? Math.floor(this.q / 10 + 1) * 10 : this.q + 1; this.redraw(); } else if (k === 'vende') { this.vende(this.q); this.q = 1e9; this.redraw(); } else Turma.clica(k, i);
  },
  // uma mensagem, uma vez só, quando já dá para construir
  garante() { if (!S || !S.made || Visita.on || Avo.on || mode !== 'play' || Dentro.on || sheetOn || S.lv < OBZB.lenhador.lv || S.seen.len) return; S.seen.len = 1; if (!this.tem('lenhador')) message('tiao', 'Eu vi a sua pilha de madeira e fiquei pensando: já passou da hora de ter um Rancho do Lenhador! Dá para serrar tábua com as próprias mãos, plantar eucalipto só para o corte e chamar gente boa para ajudar. É em Arrumar, na aba Obras: escolha o lugar, leve o material e mãos à obra.'); },
};
// ---------- ligações com o resto da fazenda ----------
{
  const PC = { lenhador: { nm: 'Rancho do Lenhador', ic: 'serra', f: [-3, -2, 3, 2], alvo: () => Sitio.pt('celeiro', -9, 4), c: '#8a5a30', fr: [-1.86, 1.2], p: 4800, g: 16, ds: 'Serre madeira e faça as próprias tábuas. Aqui trabalha a turma do corte.', ok: 'O Rancho do Lenhador está pronto! Traga madeira e venha serrar.' },
    bosque: { nm: 'Bosque de Corte', ic: 'eucalipto', f: [-3, -3, 3, 2], alvo: () => { const q = Sitio.onde('lenhador'); return [q[0], q[1] + 6]; }, c: '#4f8f5c', fr: [0, 2.2], p: 600, g: 10, need: 'lenhador', ds: 'Eucaliptos só para o corte. Crescem em um dia, e as mudas saem de graça.', ok: 'O Bosque de Corte está pronto! Chegue perto das covas e plante.' } };
  for (const id in PC) {
    const o = PC[id]; PECAS[id] = { nm: o.nm, ic: o.ic, get p() { return S && S.ofi && S.ofi[id] || [-12, -6]; }, f: () => o.f, gira: 0, alvo: o.alvo, alto: id === 'bosque' }; LOC[id] = { x: -12, z: -6 }; Livre.IDS.push(id); Livre.TODAS.push(id); Livre.GUARDA.push(id);
    OBZ.push(OBZB[id] = { id, nm: o.nm, p: o.p, lv: 7, g: o.g, im: id === 'bosque' ? 'm:i_eucal' : 'm:lenhador1', ds: o.ds, ok: o.ok, need: o.need, tool: id === 'bosque' ? 'enxada' : undefined, som: id === 'bosque' ? 'terra' : undefined });
    const fr = i => () => Oficio.tem(id) ? Sitio.pt(id, ...o.fr)[i] : [-12, -6][i], p = [id, o.nm, o.ic, 0, 0, o.c]; Object.defineProperty(p, 3, { enumerable: true, get: fr(0) }); Object.defineProperty(p, 4, { enumerable: true, get: fr(1) }); PLACES.push(p);
  }
  Object.defineProperty(Livre.M, 'lenhador', { enumerable: true, get: () => [['lenhador' + Lenhador.n(), 0, 0, 0, 1]] }); Livre.L.lenhador = [[-1.4, 0.9], [1.55, 0.9]];
  Object.defineProperty(Livre.M, 'bosque', { enumerable: true, get: () => [['bosque', 0, 0, 0, 1]].concat(Zero.pondo === 'bosque' ? Bosque.COV.filter((_, i) => Bosque.aberta(i)).map(([x, z], i) => ['euc_3', x, z, i * 2.4, 1]) : []) }); // na hora de escolher o lugar, mostra como vai ficar
  Object.defineProperty(Livre.C, 'lenhador', { enumerable: true, get: () => [[-1.45, -0.72, 1.4, 1.2], [1.53, -1.24, 1.36, 0.66], Lenhador.n() === 1 ? [1.55, 0.42, 0.32, 0.46] : [1.55, 0.42, 0.9, 0.32], [-0.62, 1.52, 0.6, 0.36], [2.5, 1.5, 0.24]] });
  const pe = (id, x, z, o) => POI.push(Object.defineProperties(Object.assign({ id, rt: 0.5, on: () => Lenhador.tem('lenhador') && !Lenha.J }, o), { x: { get: () => Lenhador.tem('lenhador') ? Lenhador.pt(x, z)[0] : -999 }, z: { get: () => Lenhador.tem('lenhador') ? Lenhador.pt(x, z)[1] : -999 } }));
  pe('lenhador', -1.86, 1.2, { r: 1.25, t: () => 'Rancho', ic: 'serra', f: () => Lenhador.abre() }); pe('serra', 1, 1.2, { r: 1.45, t: () => Mate.n('madeira') ? 'Serrar' : 'Rancho', ic: 'serra', f: () => Lenhador.serrar() });
  const monta = Livre.monta, soltos = Livre.soltos; Livre.monta = function () { monta.call(this); Lenhador.monta(); }; Livre.soltos = function (id) { const o = soltos.call(this, id); if (id === 'lenhador' && Lenhador.g) o.push(Lenhador.g); return o; };
  const L = MAPL.faz[0][1]; L.splice(L.findIndex(q => q[0] === 'banquinha') + 1, 0, ['lenhador', 'Madeira, tábuas e a turma do corte'], ['bosque', 'Eucaliptos para plantar e cortar']);
  Fazer.L[1][1].push(['Serrar tábuas', 'madeira serra rancho lenhador serraria', 'serra', '#8a5a30', () => Lenhador.vai('serra'), () => Lenhador.tem('lenhador')], ['Vender tábuas', 'madeira rancho lenhador serraria cidade dinheiro', 'moeda', '#8a5a30', () => Lenhador.vai('porta', () => Lenhador.abre('serra')), () => Lenhador.tem('lenhador')], ['Contratar quem corta e serra madeira', 'lenhador serradora mateiro turma equipe rancho', 'machado', '#8a5a30', () => Lenhador.vai('porta', () => Lenhador.abre('turma')), () => Lenhador.tem('lenhador')]);
  ACH.push({ id: 'tabuas', nm: 'Cheiro de madeira', ic: 'i:tabua', k: 'tabuas', un: 'tábuas serradas', n: [20, 300, 2000, 10000, 50000], r: [400, 6000, 60000, 400000, 2500000] });
}
