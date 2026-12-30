'use strict';
// ============================================================
// fachada.js — a garagem por fora (3.43): um prédio com telhado, quatro portões que sobem e o letreiro com o nome que a pessoa quiser
// O lugar e o tamanho são os de sempre (14 por 5). As vagas também: cada veículo fica atrás do portão da vaga dele.
// garagem1 a garagem3 são os modelos inteiros, com os portões fechados (miniatura, mudar de lugar, obra). No mapa entra só o corpo (garagemN_c), e Portao cuida dos portões.
// 3.44: a garagem cresce aos poucos (S.gar.b): 1 cobertura aberta (garagema), 2 galpão com porta de abrir com as mãos (garagemb), 3 oficina com portão erguido com as mãos.
// Só a garagem completa tem portão que sobe sozinho. garagem1 ficou para a fazenda de quem ainda joga na versão antiga.
// ============================================================
// [centro, largura] de cada portão, da esquerda para a direita. O primeiro é o das duas rodas
const GVAO = [[-4.58, 3.94], [-1, 2.6], [2.02, 2.74], [5.12, 2.86]], GZF = 1.62, GPH = 2.02;
const Fach = {}; // o desenho dos portões, para Portao
// cor dos portões: [nome, cor, detalhe]
const GPORT = [['Azul-petróleo', 0x3a7f94, 0xfff3d6], ['Vermelho', 0xc8453a, 0xfff3d6], ['Verde', 0x4a8a54, 0xfff3d6], ['Amarelo', 0xeeb23a, 0x6b3f22], ['Creme', 0xf2e2bd, 0x8a5a36], ['Azul', 0x3c6fb8, 0xfff3d6], ['Laranja', 0xe5782f, 0xfff3d6], ['Vinho', 0x7a2f45, 0xffd9a0], ['Grafite', 0x474c5c, 0xf0b428], ['Rosa', 0xe87a9c, 0xfff6ea], ['Branco', 0xfbf6ea, 0x3c6fb8], ['Turquesa', 0x3fb0a4, 0xfff6ea], ['Madeira', 0xb27c44, 0x6b4526]];
{
  // ---------- portões ----------
  // y vai de 0 a GPH. Cada folha é uma fileira de réguas, para a subida aparecer
  // meia porta de madeira: a dobradiça fica no zero, e a folha vai para o lado s
  const meia = (g, w, s, i) => {
    const [, c, d] = GPORT[i], H = GPH - 0.05, n = Math.max(3, Math.round(w / 0.34)), a = w / n, fe = 0x3a3d4a, z = 0.05; g.b(w - 0.02, H - 0.04, 0.05, s * w / 2, 0.06, 0, shade(c, 0.74), { r: 0 });
    for (let j = 0; j < n; j++) g.b(a - 0.035, H - (j * 7 % 3) * 0.03, 0.07, s * (j + 0.5) * a, 0.05, 0.005, j % 2 ? c : shade(c, 0.91), { r: 0 });
    for (const q of [-1, 1]) { for (const y of [0.24, H - 0.34]) { g.b(w - 0.08, 0.15, 0.04, s * w / 2, y, q * z, d, { r: 0 }); if (q > 0) { g.b(w * 0.52, 0.06, 0.02, s * w * 0.26, y + 0.045, 0.08, fe, { r: 0 }); g.b(0.1, 0.12, 0.05, s * 0.05, y + 0.015, 0.075, fe, { r: 0 }); } } const h = H - 0.58, L = Math.hypot(w - 0.2, h) - 0.12; g.b(L, 0.12, 0.035, s * w / 2, 0.39 + h / 2 - 0.06, q * z, d, { r: 0, rz: s * q * 0 + s * Math.atan2(h, w - 0.2) }); }
    g.b(0.07, 0.34, 0.07, s * (w - 0.14), 0.94, 0.08, fe, { r: 0 });
  };
  const folha = (g, k, x, z, w, i) => {
    if (k === 4) { for (const s of [-1, 1]) { g.push(x + s * w / 2, 0, z); meia(g, w / 2, -s, i); g.pop(); } return; }
    const [, c, d] = GPORT[i], e = shade(c, 0.8), l = shade(c, 1.12), H = GPH; g.b(w, H, 0.05, x, 0, z - 0.02, e, { r: 0 });
    if (k === 1) { // madeira com travessas em X
      const n = Math.round(w / 0.33); for (let j = 0; j < n; j++) g.b(w / n - 0.03, H, 0.05, x - w / 2 + (j + 0.5) * w / n, 0, z + 0.01, j % 2 ? c : shade(c, 0.93), { r: 0 });
      const q = Math.round(w / 1.35), a = w / q; for (let j = 0; j < q; j++) { const X = x - w / 2 + (j + 0.5) * a, L = Math.hypot(a - 0.16, H * 0.62 - 0.12); for (const s of [-1, 1]) g.b(0.09, H, 0.05, X + s * (a / 2 - 0.045), 0, z + 0.05, d, { r: 0 }); for (const y of [0, H * 0.62, H - 0.1]) g.b(a, 0.1, 0.05, X, y, z + 0.055, d, { r: 0 }); for (const s of [-1, 1]) g.b(L, 0.075, 0.03, X, H * 0.31 + 0.02, z + 0.05, d, { r: 0, rz: s * Math.atan2(H * 0.62 - 0.12, a - 0.16) }); g.b(a - 0.24, H * 0.26, 0.02, X, H * 0.62 + 0.13, z + 0.04, 0x9fd3ea, { r: 0, glow: 1 }); g.b(0.05, H * 0.26, 0.03, X, H * 0.62 + 0.13, z + 0.05, d, { r: 0 }); }
    } else if (k === 2) { // aço em painéis, com uma faixa de vidro
      for (let j = 0; j < 4; j++) { const y = 0.05 + j * 0.5, n = Math.round(w / 0.86), a = (w - 0.08) / n; if (j === 2) { for (let i2 = 0; i2 < n; i2++) { const X = x - w / 2 + 0.04 + (i2 + 0.5) * a; g.b(a - 0.1, 0.38, 0.04, X, y + 0.04, z + 0.02, d, { r: 0 }); g.b(a - 0.2, 0.28, 0.03, X, y + 0.09, z + 0.045, 0x9fd3ea, { r: 0, glow: 1.2 }); } } else for (let i2 = 0; i2 < n; i2++) { const X = x - w / 2 + 0.04 + (i2 + 0.5) * a; g.b(a - 0.07, 0.42, 0.04, X, y, z + 0.02, c, { r: 0 }); g.b(a - 0.07, 0.05, 0.045, X, y + 0.37, z + 0.02, l, { r: 0 }); g.b(a - 0.26, 0.2, 0.05, X, y + 0.1, z + 0.02, shade(c, 0.92), { r: 0 }); } } g.b(0.34, 0.07, 0.08, x, 0.3, z + 0.06, d, { r: 0 });
    } else { // vidro em quadros, com a cor na moldura
      const n = Math.round(w / 0.7), a = w / n, m = 4, b = H / m; for (let j = 0; j < m; j++) for (let i2 = 0; i2 < n; i2++) g.b(a - 0.09, b - 0.09, 0.04, x - w / 2 + (i2 + 0.5) * a, j * b + 0.045, z + 0.02, j ? 0x9fd3ea : c, { r: 0, glow: j ? 1.5 : 0 }); for (let j = 0; j <= m; j++) g.b(w, 0.09, 0.07, x, clamp(j * b - 0.045, 0, H - 0.09), z + 0.025, c, { r: 0 }); for (let i2 = 0; i2 <= n; i2++) g.b(0.09, H, 0.07, clamp(x - w / 2 + i2 * a, x - w / 2 + 0.045, x + w / 2 - 0.045), 0, z + 0.025, c, { r: 0 }); for (let i2 = 1; i2 < n; i2 += 2) g.b(0.06, 0.34, 0.02, x - w / 2 + (i2 + 0.5) * a, b * 2 + 0.08, z + 0.05, 0xffffff, { r: 0, rz: -0.5 });
    }
    g.b(w, 0.07, 0.09, x, 0, z + 0.03, 0x3a3d4a, { r: 0 });
  };
  const S1 = [-6.75, -2.46, 0.475, 3.55, 6.75], S1W = [0.4, 0.3, 0.35, 0.3, 0.4], BK = -2.4, LG = 13.9;
  // paredes dos lados e do fundo, em cor lisa, e o chão escuro de dentro
  const caixa = (g, h, c, c2) => { for (const s of [-1, 1]) g.b(0.16, h, GZF - BK, s * 6.87, 0, (GZF + BK) / 2, [c2, c], { r: 0 }); g.b(LG, h, 0.12, 0, 0, BK, c2, { r: 0 }); for (let i = 0; i < 3; i++) g.b(0.06, h - 0.3, 0.05, [-2.46, 0.475, 3.55][i], 0, -0.6, shade(c2, 0.7), { r: 0 }); };
  // o piso de dentro, que aparece quando o portão sobe
  const PZ = GZF - 0.06, pisoG = (g, k) => {
    const D = PZ - BK, m = (PZ + BK) / 2; g.b(LG - 0.3, 0.05, D, 0, 0, m, [0x6e4a2c, 0x7b8290, 0x39455c][k], { r: 0 });
    if (k === 0) for (let i = 0; i < 34; i++) g.b(0.36, 0.02, D - 0.02, -6.75 + i * 0.409, 0.05, m, i % 3 ? 0x9a6c42 : 0x8b5f38, { r: 0 });
    if (k === 1) { g.b(LG - 0.34, 0.02, D - 0.02, 0, 0.05, m, 0x9aa1ac, { r: 0 }); for (const [x, w] of GVAO) for (const s of [-1, 1]) g.b(0.1, 0.01, D - 0.1, x + s * (w / 2 - 0.12), 0.07, m, 0xf0b428, { r: 0 }); }
    if (k === 2) for (let i = 0; i < 27; i++) for (let j = 0; j < 8; j++) g.b(0.49, 0.02, 0.48, -6.5 + i * 0.5, 0.05, PZ - 0.26 - j * 0.5, (i + j) % 2 ? 0xe6dfcd : 0x52617c, { r: 0 });
    g.b(LG - 0.3, 0.03, 0.12, 0, 0.05, PZ - 0.02, 0x565d6c, { r: 0 });
  };
  const tabuas = (g, x, w, y, h, a, b, n) => { n = n || Math.round(w / 0.36); for (let i = 0; i < n; i++) g.b(w / n - 0.025, h, 0.1, x - w / 2 + (i + 0.5) * w / n, y, GZF - 0.02, i % 2 ? a : b, { r: 0 }); g.b(w, h, 0.06, x, y, GZF - 0.04, shade(a, 0.62), { r: 0 }); };
  const lanterna = (g, x, y, c) => { g.b(0.06, 0.06, 0.22, x, y + 0.3, GZF + 0.12, 0x2f3340, { r: 0 }); g.b(0.24, 0.06, 0.22, x, y + 0.22, GZF + 0.22, c || 0x2f3340, { r: 0 }); g.b(0.17, 0.2, 0.15, x, y + 0.02, GZF + 0.22, 0xffe0a0, { r: 0, glow: 2 }); };
  const pilha = (g, x, z, n) => { for (let i = 0; i < n; i++) { const q = x + (i % 2) * 0.04; g.c(0.31, 0.31, 0.18, q, i * 0.185, z, [0x23252f, 0x3f4252], { seg: 14 }); g.c(0.16, 0.16, 0.012, q, i * 0.185 + 0.18, z, i === n - 1 ? 0x14151c : 0x3a3d4a, { seg: 10 }); } };
  const vaso = (g, x, z, c) => { g.c(0.2, 0.15, 0.26, x, 0, z, 0xc8693f, { seg: 12 }); g.c(0.22, 0.22, 0.06, x, 0.24, z, 0xe08552, { seg: 12 }); g.s(0.22, x, 0.42, z, [0x3f8f3f, 0x7cc05a], { det: 1 }); for (const [a, b] of [[-0.1, 0.06], [0.1, 0.1], [0, -0.06]]) g.s(0.07, x + a, 0.56, z + b, c, { det: 1 }); };
  const janelaR = (g, x, y, r, z) => { g.c(r + 0.09, r + 0.09, 0.09, x, y, z, 0xfff3d6, { axis: 'z', seg: 18 }); g.c(r, r, 0.12, x, y, z, 0x9fd3ea, { axis: 'z', seg: 18, glow: 1.4 }); g.b(r * 2, 0.05, 0.03, x, y - 0.025, z + 0.07, 0xfff3d6, { r: 0 }); g.b(0.05, r * 2, 0.03, x, y - r, z + 0.07, 0xfff3d6, { r: 0 }); };
  // janelas nas paredes dos lados e do fundo, que aparecem quando a garagem gira. k: 0 madeira, 1 tijolo, 2 completa
  const jan = (g, k, dy) => {
    const m = [0xfff3d6, 0xfff3d6, 0xf0b428][k], p = [PAL.woodD, 0x7a4c2c, 0x2f4f74][k], v = 0x9fd3ea, y = 1.02 + (dy || 0);
    for (const s of [-1, 1]) for (const z of [-1.42, 0.5]) { const x = s * 6.96; g.b(0.07, 0.86, 1.1, x, y - 0.08, z, m, { r: 0 }); g.b(0.09, 0.66, 0.9, x, y + 0.02, z, v, { r: 0, glow: 1.4 }); g.b(0.11, 0.66, 0.06, x, y + 0.02, z, m, { r: 0 }); g.b(0.11, 0.06, 0.9, x, y + 0.32, z, m, { r: 0 }); g.b(0.24, 0.09, 1.24, x + s * 0.04, y - 0.16, z, p, { r: 0 }); }
    for (const [x] of GVAO) { const z = BK - 0.07; g.b(1.3, 0.86, 0.07, x, y - 0.08, z, m, { r: 0 }); g.b(1.1, 0.66, 0.09, x, y + 0.02, z, v, { r: 0, glow: 1.4 }); g.b(0.06, 0.66, 0.11, x, y + 0.02, z, m, { r: 0 }); g.b(1.1, 0.06, 0.11, x, y + 0.32, z, m, { r: 0 }); g.b(1.44, 0.09, 0.24, x, y - 0.16, z - 0.04, p, { r: 0 }); }
    for (const x of [-2.46, 0.475, 3.55]) { g.b(0.16, 2.1 + (k === 2 ? 0.2 : 0.4), 0.1, x, 0, BK - 0.08, [PAL.woodD, 0xa8593c, 0x2f4f74][k], { r: 0 }); } if (k) g.b(LG, k > 1 ? 0.62 : 0.8, 0.1, 0, 0, BK - 0.05, k > 1 ? 0x2f4f74 : 0xa8593c, { r: 0 });
  };
  // ---------- etapa 1: galpão de madeira ----------
  const C1 = g => {
    const H = 2.52, a = 0xc08a50, b = 0xd09a5e; pisoG(g, 0); caixa(g, H, a, 0xa87442); S1.forEach((x, i) => { g.b(S1W[i], GPH + 0.06, 0.2, x, 0, GZF - 0.04, i % 4 ? b : a, { r: 0 }); g.b(0.17, H, 0.14, x, 0, GZF + 0.06, PAL.woodD, { r: 0 }); g.b(0.36, 0.2, 0.3, x, 0, GZF + 0.04, [0x8d877c, 0xb9b2a4], { r: 0.02 }); });
    tabuas(g, 0, LG, GPH, H - GPH, a, b); g.b(LG + 0.02, 0.13, 0.13, 0, GPH - 0.02, GZF + 0.05, PAL.woodD, { r: 0 }); jan(g, 0);
    g.gable(LG - 0.06, 3.76, 1.18, 0, H, -0.55, a); g.roof(LG - 0.1, 3.76, 1.18, 0, H, -0.55, [PAL.tileD, PAL.tile], { ov: 0.34, rib: PAL.tileD, cap: 0xb94f2a, gap: 0.42 });
    // frontão do meio, onde fica a placa
    g.push(0.475, 0, 0); const w = 5.2, y = H, h = 1.66, zf = GZF + 0.16; g.put(gExtrude('gfr1', [[-w / 2, 0], [w / 2, 0], [0, h]], 1.9), a, 0, y, zf - 0.95); for (let i = 0; i < 12; i++) { const x = -w / 2 + (i + 0.5) * w / 12, t = h * (1 - Math.abs(x) / (w / 2)) - 0.06; if (t > 0.1) g.b(w / 12 - 0.03, t, 0.05, x, y, zf, i % 2 ? a : b, { r: 0 }); }
    { const L = Math.hypot(w / 2 + 0.22, h + 0.14), an = Math.atan2(h, w / 2); for (const s of [-1, 1]) { g.b(L, 0.15, 2.3, s * (w / 4 + 0.05), y + h / 2 + 0.02, zf - 0.98, s > 0 ? PAL.tile : shade(PAL.tile, 0.94), { r: 0, rz: -s * an }); for (let j = 0; j < 5; j++) g.b(L, 0.05, 0.1, s * (w / 4 + 0.05), y + h / 2 + 0.1, zf + 0.1 - j * 0.46, PAL.tileD, { r: 0, rz: -s * an }); g.b(L, 0.17, 0.09, s * (w / 4 + 0.05), y + h / 2, zf + 0.19, 0xfff3d6, { r: 0, rz: -s * an }); } g.b(0.26, 0.16, 2.36, 0, y + h + 0.12, zf - 0.96, 0xb94f2a, { r: 0.02 }); } g.pop();
    for (const X of [-3.6, 4.55]) { // lanternins, por onde o ar e a luz entram
      g.b(1.5, 0.62, 1.1, X, H + 0.92, -0.55, a, { r: 0 }); for (let i = 0; i < 5; i++) g.b(0.24, 0.3, 0.05, X - 0.56 + i * 0.28, H + 1.16, 0.01, 0x5a3a24, { r: 0 }); for (const y of [H + 1.12, H + 1.44]) g.b(1.5, 0.05, 0.07, X, y, 0.02, 0xfff3d6, { r: 0 }); g.roof(1.5, 1.1, 0.42, X, H + 1.54, -0.55, [PAL.tileD, PAL.tile], { ov: 0.18, rib: PAL.tileD, cap: 0xb94f2a, gap: 0.34 }); }
    janelaR(g, 0.475, H + 1.04, 0.2, GZF + 0.2); for (const x of [-2.46, 3.55]) lanterna(g, x, 1.3); pilha(g, -6.6, GZF + 0.62, 2); vaso(g, 6.62, GZF + 0.55, 0xffd84a);
    g.b(0.05, 0.66, 0.05, 6.62, 0.9, GZF + 0.12, PAL.woodL, { r: 0 }); g.b(0.24, 0.14, 0.05, 6.62, 1.5, GZF + 0.14, [0x7d8696, 0xb9c4d2], { r: 0 }); g.ao(0.55, 0.84);
  };
  // ---------- do começo (3.44): cobertura aberta de zinco, de uma água só, com chão de terra e um canto para cuidar ----------
  const CA = g => {
    const D = 0.72, B = BK + 0.12, HF = 2.72, HB = 1.92, es = [0x8a5c36, 0xb07c4c], a = Math.atan2(HF - HB, D - B); // esteios de tronco, com pé de pedra e mão-francesa
    S1.forEach(x => { const X = clamp(x, -6.7, 6.7); for (const [z, h] of [[D, HF], [B, HB]]) { g.c(0.1, 0.13, h, X, 0, z, es, { seg: 9 }); g.b(0.34, 0.14, 0.32, X, 0, z, [0x8d877c, 0xb9b2a4], { r: 0.03 }); } for (const q of [-1, 1]) if (Math.abs(X + q * 0.4) < 6.8) g.b(0.56, 0.09, 0.09, X + q * 0.22, HF - 0.38, D, 0x9a6c42, { r: 0, rz: q * 0.86 }); });
    g.b(LG - 0.1, 0.16, 0.17, 0, HF - 0.05, D, [0x8a5c36, 0xa87444], { r: 0 }); g.b(LG - 0.1, 0.16, 0.17, 0, HB - 0.05, B, [0x7a4f2e, 0x946440], { r: 0 });
    // o telhado: folhas de zinco, umas mais velhas que as outras, com três pedras segurando
    const n = 17, w = (LG + 0.3) / n, L = Math.hypot(D - B, HF - HB) + 0.62, zc = (D + B) / 2 + 0.06, yc = (HF + HB) / 2 + 0.12, em = (x, k, h, d, X, c) => g.b(d, h, L * k, X, yc + x * Math.tan(a), zc + x, c, { r: 0, rx: -a });
    for (let i = 0; i < n; i++) { const X = -(LG + 0.3) / 2 + (i + 0.5) * w, v = [3, 9, 14].includes(i), c = v ? 0xb98660 : i % 3 === 1 ? 0xa3b3bc : 0xb2c1c9; em(0, 1, 0.05, w - 0.01, X, c); for (const q of [-0.26, 0, 0.26]) em(0, 1, 0.11, 0.09, X + q, v ? 0xcb9a72 : 0xc7d4da); }
    g.b(1.7, 0.06, 0.9, -1.2, yc + 0.02 - 0.5 * Math.tan(a), zc - 0.5, [0x9a6c42, 0xb58348], { r: 0, rx: -a }); // um remendo de tábua
    for (const [x, z, r] of [[-5.2, 0.9, 0.17], [2.6, -0.9, 0.2], [5.9, 0.7, 0.15]]) g.s(r, x, yc + 0.16 + z * Math.tan(a), zc + z, [0x8d877c, 0xbdb6a8], { det: 1 });
    // no fundo, só duas ripas entre os esteios
    for (const y of [0.52, 1.06]) for (let i = 0; i < 4; i++) { const u = clamp(S1[i], -6.7, 6.7), v = clamp(S1[i + 1], -6.7, 6.7); g.b(v - u, 0.13, 0.05, (u + v) / 2, y + (i % 2) * 0.04, BK + 0.1, i % 2 ? 0xb58348 : 0xa9783f, { r: 0, rz: (i % 2 ? 1 : -1) * 0.012 }); }
    // marcas de roda na terra, um pouco de palha
    for (const [x, w] of GVAO) for (const q of w > 3 ? [-1.1, 0, 1.1] : [-0.5, 0.5]) for (let i = 0; i < 9; i++) if ((i * 7 + Math.round(q * 10) + Math.round(x)) % 5) g.b(0.2, 0.012, 0.3, x + q, 0.022, -1.9 + i * 0.44, 0xcf9f64, { r: 0 }); for (let i = 0; i < 26; i++) g.b(0.24, 0.02, 0.04, -6.4 + (i * 2.71) % 12.8, 0.03, -2 + (i * 1.37) % 3.2, i % 2 ? 0xf0cf7a : 0xdcb45a, { r: 0, ry: i * 1.9 });
    // canto de cuidar: a mangueira enrolada, o balde e a vassoura, no esteio da direita
    g.tor(0.2, 0.045, 6.7, 1.24, D + 0.16, 0x3f9a5a, {}); g.tor(0.13, 0.04, 6.7, 1.24, D + 0.2, 0x57b673, {}); g.b(0.06, 0.1, 0.12, 6.7, 1.42, D + 0.16, 0x3a3d4a, { r: 0 }); g.c(0.17, 0.13, 0.26, 6.36, 0, D + 0.42, [0x3b6ea0, 0x5a94cc], { seg: 14 }); g.c(0.15, 0.15, 0.02, 6.36, 0.24, D + 0.42, 0xd8f2ff, { seg: 14 });
    g.push(6.98, 0, D + 0.24, 0, 1, 0, 0.12); g.c(0.028, 0.028, 1.3, 0, 0.3, 0, 0xd0a064, { seg: 7 }); g.b(0.26, 0.34, 0.12, 0, 0, 0, [0xd9a844, 0xf0cf7a], { r: 0.02 }); g.b(0.2, 0.06, 0.14, 0, 0.3, 0, 0xb23a2e, { r: 0 }); g.pop();
    g.push(0, 0, D - GZF - 0.04); for (const x of [-2.46, 3.55]) lanterna(g, x, 1.42, 0x5b4632); g.pop(); // um lampião em dois esteios
    pilha(g, -6.5, 1.3, 2); g.ao(0.62, 0.7);
  };
  // ---------- depois (3.44): galpão de tábua, com quatro portas de abrir para fora ----------
  const CB = g => {
    const H = 2.46, a = 0xb58348, b = 0xa9783f; { const D = PZ - BK, m = (PZ + BK) / 2; g.b(LG - 0.3, 0.03, D, 0, 0, m, 0x9a6d42, { r: 0 }); for (let i = 0; i < 40; i++) g.b(0.3, 0.012, 0.16, -6.5 + (i * 3.17) % 13, 0.03, BK + 0.2 + (i * 1.71) % (D - 0.4), i % 2 ? 0xa97848 : 0x8b6038, { r: 0 }); }
    caixa(g, H, b, 0x8f6334); S1.forEach((x, i) => { g.b(S1W[i], GPH + 0.06, 0.18, x, 0, GZF - 0.05, i % 2 ? a : b, { r: 0 }); g.b(0.2, H, 0.16, x, 0, GZF + 0.05, [0x6b4526, 0x8a5c36], { r: 0 }); });
    for (let i = 0; i < 38; i++) g.b(LG / 38 - 0.03, H - GPH + (i * 5 % 3) * 0.02, 0.1, -LG / 2 + (i + 0.5) * LG / 38, GPH - (i * 5 % 3) * 0.02, GZF - 0.02, i % 2 ? a : b, { r: 0 }); g.b(LG, H - GPH, 0.06, 0, GPH, GZF - 0.05, 0x6b4526, { r: 0 }); g.b(LG + 0.04, 0.16, 0.13, 0, GPH - 0.03, GZF + 0.06, [0x6b4526, 0x8a5c36], { r: 0 });
    // tábuas dos lados e do fundo, que aparecem quando ele gira
    for (const s of [-1, 1]) { for (let i = 0; i < 11; i++) g.b(0.05, H - 0.04, 0.32, s * 6.96, 0, BK + 0.2 + i * 0.365, i % 2 ? a : b, { r: 0 }); for (const y of [0.5, 1.9]) g.b(0.05, 0.13, GZF - BK, s * 7, y, (GZF + BK) / 2, 0x6b4526, { r: 0 }); } for (let i = 0; i < 38; i++) g.b(LG / 38 - 0.03, H - 0.04, 0.05, -LG / 2 + (i + 0.5) * LG / 38, 0, BK - 0.07, i % 2 ? a : b, { r: 0 }); for (const y of [0.5, 1.9]) g.b(LG, 0.13, 0.05, 0, y, BK - 0.11, 0x6b4526, { r: 0 });
    g.gable(LG - 0.06, 3.76, 1.06, 0, H, -0.55, a); g.roof(LG - 0.1, 3.76, 1.06, 0, H, -0.55, [0x74503a, 0x93694a], { ov: 0.32, rib: 0x805a40, cap: 0x5e4030, gap: 0.3 }); // telha de madeira
    lanterna(g, 3.55, 1.3); // roda de carroça encostada, fardo e balde
    g.push(-6.72, 0.46, GZF + 0.34, 0, 1, -0.18); g.tor(0.42, 0.05, 0, 0, 0, 0x8a5c36, {}); g.c(0.09, 0.09, 0.12, 0, 0, 0, 0x5a3a24, { axis: 'z', seg: 10 }); for (let i = 0; i < 4; i++) g.b(0.84, 0.05, 0.05, 0, -0.025, 0, 0xa87444, { r: 0, rz: i * Math.PI / 4 }); g.pop();
    g.b(0.62, 0.36, 0.4, 6.6, 0, GZF + 0.5, [0xd0a040, 0xf0cc6a], { r: 0.03 }); for (const x of [-0.17, 0.17]) g.b(0.04, 0.38, 0.42, 6.6 + x, 0, GZF + 0.5, 0xb23a2e, { r: 0 }); g.ao(0.55, 0.8);
  };
  // ---------- etapa 2: tijolo e reboco, com claraboia, chaminé e a oficina ----------
  const tij = (g, x, w, h, z) => { g.b(w, h, 0.24, x, 0, z, 0xa8593c, { r: 0 }); const m = Math.round(h / 0.17), n = Math.max(1, Math.round(w / 0.3)); for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) if ((i * 7 + j * 5 + n) % 4) g.b(w / n - 0.05, 0.13, 0.02, x - w / 2 + (i + 0.5) * w / n, 0.02 + j * 0.17, z + 0.125, (i + j * 3) % 3 ? 0xbf6a4c : 0xcd8060, { r: 0 }); };
  const C2 = g => {
    const H = 2.74, a = 0xf0d9a6, b = 0xe2c68e; pisoG(g, 1); caixa(g, H, a, b); for (const s of [-1, 1]) g.b(0.2, 0.8, GZF - BK + 0.04, s * 6.88, 0, (GZF + BK) / 2, 0xa8593c, { r: 0 }); S1.forEach((x, i) => { g.b(S1W[i], H, 0.16, x, 0, GZF - 0.03, a, { r: 0 }); tij(g, x, S1W[i] + 0.1, 1.02, GZF - 0.02); g.b(S1W[i] + 0.16, 0.09, 0.3, x, 1.02, GZF - 0.01, 0xfff3d6, { r: 0 }); });
    g.b(LG, H - GPH, 0.12, 0, GPH, GZF - 0.03, a, { r: 0 }); g.b(LG + 0.04, 0.14, 0.16, 0, GPH, GZF + 0.02, 0x7a4c2c, { r: 0 }); for (const [x, w] of GVAO) for (const s of [-1, 1]) g.b(0.09, GPH, 0.12, x + s * (w / 2 + 0.02), 0, GZF + 0.02, 0x7a4c2c, { r: 0 });
    g.gable(LG - 0.06, 3.76, 1.28, 0, H, -0.55, a); g.roof(LG - 0.1, 3.76, 1.28, 0, H, -0.55, [PAL.tileD, PAL.tile], { ov: 0.36, rib: PAL.tileD, cap: 0xb94f2a, gap: 0.42 });
    jan(g, 1, 0.16); // claraboias nas duas pontas
    const an = Math.atan2(1.28, 1.88); for (const x of [-5.55, -3.6, 5.5]) { g.push(x, H + 0.72, 0.42, 0, 1, an); g.b(1.12, 0.12, 0.92, 0, 0, 0, 0xfff3d6, { r: 0 }); g.b(0.94, 0.05, 0.74, 0, 0.1, 0, 0x9fd3ea, { r: 0, glow: 1.3 }); g.b(0.06, 0.07, 0.74, 0, 0.1, 0, 0xfff3d6, { r: 0 }); g.b(0.26, 0.02, 0.1, -0.26, 0.15, -0.16, 0xffffff, { r: 0, ry: 0.6 }); g.pop(); }
    // frontão reto, com ombros, e a placa
    g.push(0.475, 0, 0); const zf = GZF + 0.1; g.b(5.5, 0.74, 0.34, 0, H - 0.1, zf - 0.1, a, { r: 0 }); g.b(4.3, 1.5, 0.34, 0, H - 0.1, zf - 0.1, a, { r: 0 }); for (const s of [-1, 1]) { g.b(0.68, 0.12, 0.46, s * 2.46, H + 0.62, zf - 0.09, 0x7a4c2c, { r: 0 }); g.b(0.14, 0.76, 0.4, s * 2.13, H + 0.66, zf - 0.08, b, { r: 0 }); } g.b(4.56, 0.15, 0.5, 0, H + 1.38, zf - 0.08, 0x7a4c2c, { r: 0 }); g.b(4.3, 0.06, 0.52, 0, H + 1.53, zf - 0.08, 0x9c6a40, { r: 0 }); g.pop();
    // chaminé da forja, com o chapéu
    g.c(0.2, 0.2, 1.1, 4, H + 0.7, -1.1, [0x5a6276, 0x8b95a8], { seg: 12 }); g.c(0.27, 0.27, 0.07, 4, H + 1.1, -1.1, 0x4a5262, { seg: 12 }); g.c(0.05, 0.36, 0.2, 4, H + 1.84, -1.1, [0x5a6276, 0x8b95a8], { seg: 12 });
    for (const x of [-2.46, 0.475, 3.55]) lanterna(g, x, 1.32, 0xb23a2e); pilha(g, -6.6, GZF + 0.64, 3); pilha(g, -5.94, GZF + 0.78, 1);
    // tambor e carrinho de ferramentas
    g.c(0.25, 0.25, 0.7, 6.66, 0, GZF + 0.56, [0x2f6aa8, 0x4a90d0], { seg: 14 }); for (const y of [0.18, 0.48]) g.c(0.262, 0.262, 0.045, 6.66, y, GZF + 0.56, 0x2a4f7a, { seg: 14 }); g.ao(0.55, 0.84);
  };
  // ---------- etapa 3: quatro galpões em arco e o luminoso no telhado ----------
  const C3 = g => {
    const H = 2.3, a = 0xfbeecb, b = 0xecd7a4, AZ = 0x2f4f74; pisoG(g, 2); caixa(g, H, a, b); g.b(LG, H - GPH + 0.02, 0.14, 0, GPH, GZF - 0.03, a, { r: 0 });
    S1.forEach((x, i) => { const w = S1W[i]; g.b(w, H, 0.2, x, 0, GZF - 0.02, a, { r: 0 }); g.b(w + 0.06, 0.62, 0.26, x, 0, GZF - 0.01, [0x28456a, 0x3b608c], { r: 0 }); g.b(w + 0.07, 0.09, 0.27, x, 0.62, GZF - 0.01, 0xf0b428, { r: 0 }); }); for (const s of [-1, 1]) g.b(0.2, 0.62, GZF - BK + 0.04, s * 6.88, 0, (GZF + BK) / 2, AZ, { r: 0 });
    const vao = [[-6.95, -2.46], [-2.46, 0.475], [0.475, 3.55], [3.55, 6.95]], dz = GZF - BK + 0.02; vao.forEach(([x0, x1], k) => {
      const c = (x0 + x1) / 2, r = (x1 - x0) / 2, h = k ? 1.12 : 1.22, n = 12, P0 = Array.from({ length: n + 1 }, (_, i) => { const t = Math.PI * i / n; return [-Math.cos(t), Math.sin(t)]; }), pt = P0.map(([x, y]) => [x * (r - 0.05), y * h]);
      g.put(gExtrude('gar3p' + k, pt, dz - 0.1), a, c, H, (GZF + BK) / 2); // miolo do arco
      const ov = 0.3, fora = P0.map(([x, y]) => [x * r, y * (h + 0.14)]), den = P0.map(([x, y]) => [x * (r - 0.13), y * h]).reverse(); g.put(gExtrude('gar3t' + k, fora.concat(den), dz + ov * 2), k % 2 ? PAL.tile : shade(PAL.tile, 0.95), c, H, (GZF + BK) / 2);
      for (let j = 0; j < 8; j++) { const z = BK - ov + 0.1 + j * (dz + ov * 2 - 0.2) / 7, o2 = P0.map(([x, y]) => [x * (r + 0.02), y * (h + 0.19)]), i2 = P0.map(([x, y]) => [x * (r - 0.06), y * (h + 0.1)]).reverse(); g.put(gExtrude('gar3r' + k, o2.concat(i2), 0.09), j === 7 ? 0xfff3d6 : PAL.tileD, c, H, z + (j === 7 ? 0.06 : 0)); }
      janelaR(g, c, H + 0.52, 0.3, GZF + 0.03); // olho de vidro
      { const o2 = P0.map(([x, y]) => [x * (r - 0.16), y * (h - 0.05)]), i2 = P0.map(([x, y]) => [x * (r - 0.24), y * (h - 0.14)]).reverse(); g.put(gExtrude('gar3n' + k, o2.concat(i2), 0.05), [0xff5a4a, 0xffc23a, 0x3fd0c0, 0xff7ab0][k], c, H, GZF + 0.05, { glow: -0.9 }); } // fio de luz
    });
    g.b(LG + 0.06, 0.1, 0.18, 0, H - 0.04, GZF + 0.02, AZ, { r: 0 }); for (let i = 0; i < 40; i++) if (i % 2) g.b(LG / 40, 0.1, 0.02, -LG / 2 + (i + 0.5) * LG / 40, H - 0.04, GZF + 0.12, 0xfff8e6, { r: 0 });
    jan(g, 2, 0.04); // armação do luminoso
    g.b(2.8, 1.06, 0.1, 0.475, H + 1.48, GZF - 0.1, 0x26384f, { r: 0 }); for (const x of [-1.95, -1.05, 1.05, 1.95]) { g.b(0.1, 1.5, 0.1, 0.475 + x, H + 0.7, GZF - 0.12, 0x3a3d4a, { r: 0 }); g.b(0.07, 1.3, 0.07, 0.475 + x, H + 0.72, GZF - 0.5, 0x3a3d4a, { r: 0, rx: 0.4 }); }
    for (const x of [-2.46, 0.475, 3.55]) lanterna(g, x, 1.3, 0xf0b428); pilha(g, -6.62, GZF + 0.62, 3); vaso(g, 6.62, GZF + 0.55, 0xff7ab0); g.ao(0.5, 0.86);
  };
  [C1, C2, C3].forEach((f, i) => { const n = i + 1; model('garagem' + n + '_c', f); model('garagem' + n, g => { f(g); GVAO.forEach(([x, w]) => folha(g, n, x, GZF - 0.12, w, [0, 1, 5][i])); g.b(4.2, 0.74, 0.08, 0.475, n < 3 ? 2.72 : 3.7, n < 3 ? GZF + 0.32 : -0.1, n < 3 ? 0x5a3a24 : 0x2b2d3a, { r: 0 }); g.b(4, 0.56, 0.05, 0.475, n < 3 ? 2.81 : 3.79, n < 3 ? GZF + 0.36 : -0.06, [0x2f6f86, 0xb23a2e, 0x33506e][i], { r: 0 }); for (let k = 0; k < 7; k++) g.b(0.3, 0.32, 0.03, 0.475 - 1.35 + k * 0.45, n < 3 ? 2.93 : 3.91, n < 3 ? GZF + 0.39 : -0.03, 0xfff3d6, { r: 0 }); }); });
  // a cobertura não tem porta: só a placa pintada à mão, pendurada na viga
  const plz = (g, y, z) => { g.b(3.4, 0.6, 0.08, 0.475, y, z, 0x5a3a24, { r: 0 }); g.b(3.24, 0.46, 0.05, 0.475, y + 0.07, z + 0.04, 0xc08a50, { r: 0 }); for (let k = 0; k < 7; k++) g.b(0.26, 0.26, 0.03, 0.475 - 1.2 + k * 0.4, y + 0.17, z + 0.07, 0xfff3d6, { r: 0 }); };
  model('garagema_c', CA); model('garagema', g => { CA(g); plz(g, 2.58, 1.12); }); model('garagemb_c', CB); model('garagemb', g => { CB(g); GVAO.forEach(([x, w]) => folha(g, 4, x, GZF - 0.06, w, 12)); plz(g, 2.06, GZF + 0.36); });
  Fach.folha = folha; Fach.meia = meia;
}

// ============================================================
// Portao: os quatro portões, o letreiro e a parede que segura quem anda a pé (os veículos passam pelos portões)
// S.gar.p cor dos portões · S.gar.l cor do letreiro · S.gar.t nome no letreiro. Tudo opcional, junto com a etapa em S.gar.n
// ============================================================
const Portao = {
  st: [0, 0, 0, 0], pc: [], sS: null, vt: 0, // portas de abrir com as mãos (3.44): st diz quais ficaram abertas, e pc, o que segura veículo na porta fechada
  g: null, L: [], col: [], a: [0, 0, 0, 0], ab: [0, 0, 0, 0], seg: [0, 0, 0, 0], sn: 0, cor0: [12, 0, 1, 5, 12],
  d: () => S && S.gar || {}, on: () => !!S && Zero.tem('garagem'),
  cor(n) { const c = this.d().p; return GPORT[c] ? c : this.cor0[n === undefined ? Gar.kd() : n]; },
  // o nome do letreiro, em maiúsculas, com o que cabe na placa
  LT: 14, limpaT(t) { return typeof t === 'string' ? t.replace(/[^0-9A-Za-zÀ-ÖØ-öø-ÿ '&.!-]/g, '').replace(/\s+/g, ' ').trim().slice(0, this.LT) : ''; },
  nome() { return this.limpaT(this.d().t) || ['', 'Garagem', 'Oficina', 'Garagem'][Gar.n() || 1]; },
  // modelo de um portão só, com a borda de cima no zero: subir é encolher para cima
  geo(k, i, c) { const n = 'gport' + k + '_' + i + '_' + c; if (!MODELS[n]) model(n, g => { g.push(0, -GPH, 0); Fach.folha(g, k, 0, 0, GVAO[i][1] + 0.06, c); g.pop(); }); return geo(n); },
  // meia porta de madeira, com a dobradiça no zero. s: para que lado ela vai
  geoF(i, s, c) { const n = 'gfolha_' + i + (s > 0 ? 'a_' : 'b_') + c; if (!MODELS[n]) model(n, g => Fach.meia(g, GVAO[i][1] / 2 + 0.02, s, c)); return geo(n); },
  // o letreiro: tábua pintada na cobertura e no galpão, tábua na etapa 1, ferro na 2 e luminoso na 3
  placa(n, lg) {
    const tb = n === 0 || n === 4; if (tb) n = 1;
    const t = this.nome().toUpperCase(), q = this.d().l, W = lg ? pxW(t, F5) + 10 : clamp(pxW(t, F10) + (n > 2 ? 14 : 10), 46, n > 2 ? 78 : 66), H = n > 2 ? 19 : n > 1 ? 15 : 13, m = signMesh(W, H, (c, w, h) => { const C = q ? tomPlaca(q) : tb ? ['#a8713c', '#4a2f1c', '#c48f58', '#8a5a2e', '#4a2f1c', '#fff3d6'] : n === 1 ? ['#2f6f86', '#23323c', '#4a93ab', '#24586b', '#1d4757', '#fff3d6'] : n === 2 ? ['#b23a2e', '#4a1a16', '#d65a48', '#8f2c22', '#74211a', '#fff3d6'] : ['#26384f', '#141c2a', '#3b5575', '#1b293b', '#0f1722', '#ffe27a']; pxPlate(c, w, h, C[0], C[1], C[2], C[3]); if (n > 2) for (let x = 3; x < w - 3; x += 4) { c.fillStyle = (x >> 2) % 2 ? '#fff3b0' : '#ffb84a'; c.fillRect(x, 2, 2, 1); c.fillRect(x, h - 3, 2, 1); } const f = pxFit(t, w - 6), y = f === F5 ? Math.round(h / 2) + 3 : Math.round(h / 2) + 5; pxText(c, t, w / 2, y + 1, C[4], f); pxText(c, t, w / 2, y, C[5], f); }); if (n > 2) { m.material.emissiveIntensity = 0.5; m.userData.luz = 1; } return m;
  },
  // o conjunto que vai no mapa ou acompanha o dedo ao mudar de lugar
  grupo() {
    const k = Gar.kd(), n = Gar.n() || 1, G = new THREE.Group(), c = this.cor(k); G.position.set(LOC.garagem.x, 0, LOC.garagem.z); G.rotation.y = Sitio.dir('garagem'); G.userData.L = !k ? [] : k === 4 ? GVAO.map(([x, w], i) => [1, -1].map(s => { const m = mesh(this.geoF(i, s, c), MAT.std); m.position.set(x - s * w / 2, 0, GZF - 0.02); m.fixa = 1; G.add(m); return m; })) : GVAO.map(([x], i) => { const m = mesh(this.geo(n, i, c), MAT.std); m.position.set(x, GPH, GZF - 0.12); m.fixa = 1; G.add(m); return m; });
    const p = this.placa(k), q = new THREE.Group(); p.fixa = 1; q.position.set(0.475, ...(!k ? [2.5, 1.12] : k === 4 ? [1.94, GZF + 0.4] : n === 1 ? [2.42, GZF + 0.3] : n === 2 ? [3.3, GZF + 0.24] : [4.34, GZF])); q.add(p); G.add(q); G.userData.pl = p; return G;
  },
  solta(G) { if (!G) return; scene.remove(G); const p = G.userData.pl; if (p) { p.geometry.dispose(); p.material.map.dispose(); p.material.dispose(); } },
  monta() {
    this.solta(this.g); this.g = null; for (const c of this.col) delCol(c); this.col = []; this.pc = []; if (!this.on() || Sitio.noAr('garagem')) return; const G = this.g = this.grupo(); scene.add(G); this.L = G.userData.L; if (!(Sitio.gi('garagem') & 3)) pinSign(G.userData.pl, G.userData.pl.parent); G.updateMatrixWorld(true);
    // quem anda a pé esbarra no prédio inteiro. Veículo só esbarra nas paredes e nos pilares
    const od = Sitio.gi('garagem') & 1, bate = (x, z, a, b, pe) => { const q = Sitio.pt('garagem', x, z), c = addCol(q[0], q[1], od ? b : a, od ? a : b); if (pe) c.pe = 1; this.col.push(c); }; if (Gar.aberta()) { for (const x of [-6.7, -2.46, 0.475, 3.55, 6.7]) for (const z of [0.72, -2.28]) bate(x, z, 0.13, 0.13); bate(0, -2.3, 6.7, 0.05); return; } bate(0, (GZF - 2.46) / 2, 6.95, (GZF + 2.46) / 2, 1); bate(0, -2.4, 6.95, 0.1); for (const s of [-1, 1]) bate(s * 6.87, -0.4, 0.1, 2); for (const [x, w] of [[-6.72, 0.2], [-2.46, 0.15], [0.475, 0.17], [3.55, 0.15], [6.72, 0.2]]) bate(x, GZF - 0.05, w, 0.12); this.poe();
  },
  local: (x, z) => Sitio.local('garagem', x, z),
  // em qual vão este ponto está (de 0 a 3), ou -1
  vao(x) { let b = -1, bd = 9; GVAO.forEach(([c, w], i) => { const d = Math.abs(x - c); if (d < w / 2 + 0.35 && d < bd) { bd = d; b = i; } }); return b; },
  dentro(x, z) { if (!this.on()) return false; const q = this.local(x, z); return Math.abs(q[0]) < 6.95 && q[1] > -2.5 && q[1] < GZF; },
  // se o ponto está dentro da garagem, devolve o lugar na frente do portão dele
  frente(x, z) { return Gar.aberta() ? null : this.saida(x, z); }, // na cobertura, a pessoa anda entre os veículos
  saida(x, z) { if (!this.dentro(x, z)) return null; const q = this.local(x, z); return Sitio.pt('garagem', clamp(q[0], -6.1, 6.1), GZF + 0.62); },
  // o ponto da fachada mais perto de quem joga: dá para entrar por qualquer portão
  meio() { if (Gar.aberta()) return Sitio.pt('garagem', 6.55, 1.95); let x = 0.475; if (this.on() && P.x < 300) { const q = this.local(P.x, P.z); if (Math.abs(q[0]) < 8 && q[1] > GZF - 0.5 && q[1] < 6) x = clamp(q[0], -5.9, 5.9); } return Sitio.pt('garagem', x, 2.5); },
  // no volante, na frente da garagem: guardar
  ctx() { const id = P.veh, v = S.veh[id]; if (!v || P.caro || !this.on() || !this.dentro(SPOT[id][0], SPOT[id][1]) || Visita.on || Math.abs(cars[id].v) > 3.4) return null; const q = this.local(v.x, v.z); return Math.abs(q[0]) < 8.2 && q[1] > -2.4 && q[1] < 8 ? { k: 'poi', o: { f: () => Gar.guardaEu() }, t: 'Guardar', ic: 'casa' } : null; },
  // toque no prédio: entra. Portão aberto com um veículo na frente: dirige
  tocaMundo(at) {
    if (!this.on() || Sitio.noAr('garagem')) return false; if (Gar.aberta()) { // na cobertura: o veículo primeiro; o telhado e o canto da mangueira abrem os cuidados
      for (const h of [0.3, 0.8]) { const q = at(h); for (const id in S.veh) if (dist(q[0], q[1], S.veh[id].x, S.veh[id].z) < 1.3) return false; } if (![0.4, 1.2, 2.5, 2.9].some((h, j) => { const q = this.local(...at(h)); return j < 2 ? Math.abs(q[0] - 6.7) < 0.5 && Math.abs(q[1] - 1) < 0.5 : Math.abs(q[0]) < 7 && q[1] > -2.5 && q[1] < 1; })) return false; const o = POI.find(p => p.id === 'garagem'); if (o.on && !o.on()) return false; goTo(o.x, o.z, 0.5, () => o.f()); return true; }
    let i = -1, tx = 0; for (const h of [0.3, 1, 1.7]) { const q = this.local(...at(h)); if (Math.abs(q[0]) < 6.95 && q[1] > GZF - 0.35 && q[1] < GZF + 0.45) { i = this.vao(q[0]); tx = q[0]; break; } } if (i < 0) for (const h of [2.4, 3.2]) { const q = this.local(...at(h)); if (Math.abs(q[0]) < 7 && q[1] > -2.4 && q[1] < 1.9) { i = this.vao(q[0]); tx = q[0]; if (i < 0) i = 2; break; } } if (i < 0) return false;
    if (this.a[i] > 0.6) for (const id in S.veh) { const v = S.veh[id]; if (v.x === null || Gar.gd(id) || !this.dentro(v.x, v.z)) continue; const q = this.local(v.x, v.z); if (Math.abs(q[0] - tx) < Laco.med(id).w / 2) { const f = this.frente(v.x, v.z); goTo(f[0], f[1], 0.5, () => enterCar(id)); return true; } }
    const o = POI.find(p => p.id === 'garagem'), f = Sitio.pt('garagem', GVAO[i][0], GZF + 0.7); if (o.on && !o.on()) return false; goTo(f[0], f[1], 0.5, () => o.f()); return true;
  },
  // o prédio agora tem paredes: o que estava no lugar delas anda para o lado. Veículo encostado em um pilar vai para a vaga certa
  bate(id) { const v = S.veh[id], b = Laco.med(id), c = Math.cos(v.ry), s = Math.sin(v.ry), w = (b.w - 0.55) / 2, l = (b.l - 0.5) / 2; for (const x of Gar.aberta() ? [-1, -0.8, -0.6, -0.4, -0.2, 0, 0.2, 0.4, 0.6, 0.8, 1].map(k => k * w) : [-w, 0, w]) /* esteio é fino */ for (const z of [-l, -l / 2, 0, l / 2, l]) if (blocked(v.x + x * c + z * s, v.z - x * s + z * c, 0.01, 1)) return true; return false; },
  cabe() {
    if (this.cb === S || !this.on() || Duo.socio()) return; this.cb = S; if (Gar.abreEspaco()) { Sitio.aplica(); Sitio.monta(); } if (Visita.on) return; for (const id in S.veh) { const v = S.veh[id]; if (v.x === null || id === P.veh || !this.dentro(SPOT[id][0], SPOT[id][1]) || dist(v.x, v.z, SPOT[id][0], SPOT[id][1]) < 0.02 || Math.abs(v.x - LOC.garagem.x) > 9 || Math.abs(v.z - LOC.garagem.z) > 9) continue; const q = this.local(v.x, v.z); if (Math.abs(q[0]) < 8.2 && Math.abs(q[1]) < 4.2 && this.bate(id)) { Gar.poeVaga(id); if (cars[id]) placeCar(id); } }
  },
  poe() { this.L.forEach((m, i) => { if (Array.isArray(m)) { const u = this.a[i], k = u * u * (3 - 2 * u); m[0].rotation.y = -k * 1.78; m[1].rotation.y = k * 1.78; return; } const a = this.a[i], k = a * a * (3 - 2 * a), s = Math.max(0.035, 1 - k); m.scale.y = s; }); },
  abre(i, t) { if (i >= 0) this.seg[i] = Math.max(this.seg[i], t || 1.2); },
  passo(dt) {
    if (!this.g || this.g !== this.g0) { this.g0 = this.g; if (this.g) this.poe(); } if (!this.g || Dentro.on || P.x > 300) return; this.cabe(); if (Gar.aberta()) return; const mao = Gar.mao(); if (mao) this.lembra(); const Q = this.ab; Q.fill(0); const G = LOC.garagem, v = (x, z, f, m) => { if (Math.abs(x - G.x) > 14 || Math.abs(z - G.z) > 14) return; const q = this.local(x, z); if (q[1] < GZF - 2.6 || q[1] > GZF + f) return; GVAO.forEach(([c, w], i) => { if (Math.abs(q[0] - c) < w / 2 + m) Q[i] = 1; }); };
    if (mao) for (let i = 0; i < 4; i++) Q[i] = this.st[i]; else { if (P.veh) { const c = S.veh[P.veh]; if (c && !P.caro) v(c.x, c.z, 4.6, 0.3); } else v(P.x, P.z, 2.1, 0.25); for (const id in Gar.mv) { const M = Gar.mv[id].M; if (M.k !== 'voa') v(M.x, M.z, 4.8, 0.2); } } if (Vivo.on && Vivo.on.G) for (const k in Vivo.on.G) { const p = Vivo.on.G[k]; if (p && p.vis && Number.isFinite(p.x)) v(p.x, p.z, p.veh ? 4.6 : mao ? 0.8 : 2.1, 0.25); }
    // veículo parado no meio do portão segura ele aberto
    for (const id in S.veh) { const c = S.veh[id]; if (c.x === null || Gar.gd(id) || GRANDE[id] || Math.abs(c.x - G.x) > 9 || Math.abs(c.z - G.z) > 9) continue; const q = this.local(c.x, c.z), l = Laco.med(id).z1; if (Math.abs(q[0]) < 6.9 && q[1] + l > GZF - 0.1 && q[1] - l < GZF) { const i = this.vao(q[0]); if (i >= 0) Q[i] = 1; } }
    let mv = 0; for (let i = 0; i < 4; i++) { this.seg[i] -= dt; if (Q[i]) this.seg[i] = Math.max(this.seg[i], mao ? 0.05 : 0.7); const al = this.seg[i] > 0 ? 1 : 0, a = this.a[i]; if (a === al) continue; if ((a === 0 || a === 1) && this.sn <= 0) { const q = Sitio.pt('garagem', GVAO[i][0], GZF); Som.perto('porta', q[0], q[1], 9, 0.35); this.sn = 0.5; } this.a[i] = al ? Math.min(1, a + dt * (mao ? 1.35 : 1.9)) : Math.max(0, a - dt * (mao ? 1.7 : 1.3)); mv = 1; } this.sn -= dt; if (mv) this.poe();
    if (mao) for (let i = 0; i < 4; i++) { const f = this.a[i] < 0.6; if (f && !this.pc[i]) { const q = Sitio.pt('garagem', GVAO[i][0], GZF), od = Sitio.gi('garagem') & 1, w = GVAO[i][1] / 2; this.col.push(this.pc[i] = addCol(q[0], q[1], od ? 0.08 : w, od ? w : 0.08)); } else if (!f && this.pc[i]) { const c = this.pc[i]; delCol(c); this.col = this.col.filter(o => o !== c); this.pc[i] = null; } }
  },
  // ---------- portas que se abrem com as mãos (3.44) ----------
  // porta de vaga vazia, com o dono dela na rua, fica aberta. As outras ficam como alguém deixou
  descanso(i) { let fora = 0; for (const id in S.veh) { if (!Boxe.mora(id)) continue; const v = S.veh[id]; if (v.x !== null && this.dentro(v.x, v.z)) { if (this.vao(this.local(v.x, v.z)[0]) === i) return 0; } else if (this.vao(this.local(SPOT[id][0], SPOT[id][1])[0]) === i) fora = 1; } return fora; },
  lembra() {
    if (this.sS !== S) { this.sS = S; this.vt = 0; for (let i = 0; i < 4; i++) { this.st[i] = this.descanso(i); this.a[i] = this.st[i]; this.seg[i] = 0; } this.poe(); return; }
    if (this.vt && mode === 'play') { this.vt = 0; if (P.veh || Gar.eu) return; const i = this.minha(); if (this.a[i] > 0.5) [P.x, P.z] = Sitio.pt('garagem', GVAO[i][0], GZF + (Gar.kd() === 4 ? 1.36 : 0.46)); for (let j = 0; j < 4; j++) if (j !== i) { this.st[j] = this.descanso(j); this.a[j] = this.st[j]; } this.poe(); if (this.a[i] > 0.5 && !this.descanso(i)) this.fechaPe(i); else this.st[i] = this.a[i] > 0.5 ? 1 : 0; }
  },
  minha() { const q = this.local(P.x, P.z), i = this.vao(q[0]); if (i >= 0) return i; let b = 0, bd = 99; GVAO.forEach(([c], j) => { const d = Math.abs(c - q[0]); if (d < bd) { bd = d; b = j; } }); return b; },
  // a pessoa abre a porta e só então acontece o que ela pediu
  maos(i, f) { if (!Gar.mao() || this.a[i] > 0.85) { f(); return; } if (Gar.eu || mode !== 'play') return; stopAll(); const e = Gar.eu = { pe: 1, sv: S, M: {}, g: null }; e.g = this.abrePe(i, () => { if (Gar.eu === e) Gar.eu = null; f(); }); e.g.next(); },
  corpo(dt, v) { const b = P.body; P.v = v; b.g.position.set(P.x, 0, P.z); b.gira(dt, P.ry); b.anim(dt, v); },
  *andaPe(x, z, sp) { let t = 0; while (t < 2.5) { const dt = yield, d = dist(P.x, P.z, x, z), s = Math.min(d, sp * dt); t += dt; if (d > 0.02) { P.ry = Math.atan2(x - P.x, z - P.z); P.x += (x - P.x) / d * s; P.z += (z - P.z) / d * s; } this.corpo(dt, sp); if (d - s < 0.05) break; } P.v = 0; },
  // porta de madeira: puxa e recua, para a folha passar. Portão de aço: agacha e ergue
  *puxaPe(i) { const at = z => Sitio.pt('garagem', GVAO[i][0], z), k = Gar.kd() === 4, T = k ? 0.9 : 0.86, z0 = GZF + 0.44; yield* this.andaPe(...at(z0), 3.6); P.body.do(k ? 'puxap' : 'erguep', '', T); let t = 0; while (t < T) { const dt = yield; t += dt; P.ry = Sitio.dir('garagem') + Math.PI; if (t > 0.14) this.st[i] = 1; if (k) [P.x, P.z] = at(z0 + 1.02 * smooth(0.05, 0.72, t / T)); this.corpo(dt, 0); } },
  *abrePe(i, fim) { yield* this.puxaPe(i); yield* this.andaPe(...Sitio.pt('garagem', GVAO[i][0], GZF + 0.12), 3.6); fim(); },
  fechaPe(i) { const k = Gar.kd() === 4; P.ry = Sitio.dir('garagem') + Math.PI; P.body.do(k ? 'fechap' : 'baixap', '', 0.62); this.st[i] = 0; },
  // no volante, com a porta fechada: a pessoa desce, abre e volta
  *desce(M, i) {
    if (this.a[i] > 0.85) return; const b = P.body, q = Laco.med(M.id), c = Math.cos(M.ry), s = Math.sin(M.ry), d = Sitio.pt('garagem', GVAO[i][0], GZF + 0.44), L = [-1, 1].map(l => { const w = l * (q.w / 2 + 0.34); return [M.x + w * c, M.z - w * s]; }).sort((a, e) => dist(...a, ...d) - dist(...e, ...d))[0]; M.v = 0; M.c.v = 0; M.c.anim(0.016, 0, 0, false);
    b.sit = false; b.g.visible = true; b.body.position.y = 0; P.x = L[0]; P.z = L[1]; Snd.play('porta'); yield* this.puxaPe(i); yield* this.andaPe(L[0], L[1], 4); b.sit = b.g.visible = !!assento(M.id); P.x = M.x; P.z = M.z; P.ry = M.ry;
  },
  // quem traz e leva os veículos também abre e fecha a porta
  *porta(M, abre) {
    const v = S.veh[M.id], m = M.m; if (!v) return; const q = abre === 2 ? [M.x, M.z] : [v.x, v.z]; if (!this.dentro(...q)) return; const i = this.vao(this.local(...q)[0]); if (i < 0) return; const T = Gar.kd() === 4 ? 0.9 : 0.86, k = Gar.kd() === 4, dir = Sitio.dir('garagem'), at = z => Sitio.pt('garagem', GVAO[i][0], z); let dt = 0, t = 0;
    if (!abre) { if (m && m.vis && this.a[i] > 0.4) { m.ry = dir + Math.PI; m.v = 0; m.p.do(k ? 'fechap' : 'baixap', '', 0.62); } this.st[i] = this.descanso(i); while (m && t < 0.66) { t += dt = yield; Frota.pe(m, dt); } return; }
    if (this.a[i] > 0.85) return; if (!m || !this.g || Gar.fora(...at(GZF), 0)) { this.st[i] = 1; while (t < 0.3) t += yield; return; }
    m.p.sit = false; m.p.body.position.y = 0; m.v = 0; if (!m.vis) { m.vis = 1; scene.add(m.p.g); }
    if (abre === 2) { // saindo: ela já estava lá dentro, e a porta se abre por onde ela vem
      [m.x, m.z] = at(GZF - 0.34); m.ry = dir; m.p.do(k ? 'empurra' : 'erguep', '', T); Frota.pe(m, 0.016); while (t < T) { t += dt = yield; if (t > 0.1) this.st[i] = 1; Frota.pe(m, dt); } t = 0; while (t < 0.22) { t += dt = yield; Frota.pe(m, dt); } return; }
    const w = Laco.med(M.id).w / 2 + 0.4, c = Math.cos(M.ry), s = Math.sin(M.ry), L = [-1, 1].map(l => [M.x + l * w * c, M.z - l * w * s]).sort((a, e) => dist(...a, ...at(2)) - dist(...e, ...at(2)))[0], anda = function* (x, z) { let n = 0; while (n < 2.4) { const e = yield, d = dist(m.x, m.z, x, z), u = Math.min(d, 3.6 * e); n += e; if (d > 0.02) { m.ry = Math.atan2(x - m.x, z - m.z); m.x += (x - m.x) / d * u; m.z += (z - m.z) / d * u; } m.v = 3.6; Frota.pe(m, e); if (d - u < 0.05) break; } m.v = 0; };
    [m.x, m.z] = L; yield* anda(...at(GZF + 0.44)); m.p.do(k ? 'puxap' : 'erguep', '', T); while (t < T) { t += dt = yield; if (t > 0.14) this.st[i] = 1; m.ry = dir + Math.PI; if (k) [m.x, m.z] = at(GZF + 0.44 + 1.02 * smooth(0.05, 0.72, t / T)); Frota.pe(m, dt); } yield* anda(...L); m.p.sit = true;
  },
};
Object.assign(GESTO, {
  puxap: poses([[0, { R: [0.12, 0.72, 0.44], L: [-0.12, 0.72, 0.44], cu: 0.2, ag: 0.03, dz: 0.03, eL: 0.12, eR: -0.12, ab: 0.04, hx: 0 }], [0.22, { cu: -0.1, ag: 0.1, dz: -0.04 }, 's'], [0.7, { R: [0.32, 0.74, 0.42], L: [-0.32, 0.74, 0.42], cu: -0.12, ag: 0.05, eL: -0.08, eR: 0.1 }], [1, { R: [0.36, 0.62, 0.22], L: [-0.36, 0.62, 0.22], cu: 0.02, ag: 0, dz: 0, eL: 0, eR: 0 }]]),
  fechap: poses([[0, { R: [0.38, 0.74, 0.36], L: [-0.38, 0.74, 0.36], cu: 0.06, ag: 0.02, dz: 0, eL: 0.1, eR: -0.1, ab: 0.03, hx: 0 }], [0.62, { R: [0.09, 0.72, 0.48], L: [-0.09, 0.72, 0.48], cu: 0.26, ag: 0.05, dz: 0.05 }, 's'], [0.78, {}], [1, { R: [0.16, 0.58, 0.24], L: [-0.16, 0.58, 0.24], cu: 0.03, ag: 0, dz: 0 }]]),
  erguep: poses([[0, { R: [0.17, 0.2, 0.36], L: [-0.17, 0.2, 0.36], cu: 0.52, ag: 0.2, dz: 0.03, eL: 0.1, eR: -0.1, ab: 0.06, hx: -0.1 }], [0.18, { cu: 0.46, ag: 0.23 }], [0.55, { R: [0.17, 0.84, 0.32], L: [-0.17, 0.84, 0.32], cu: 0.04, ag: 0.04, hx: 0 }, 's'], [0.84, { R: [0.17, 1.3, 0.2], L: [-0.17, 1.3, 0.2], cu: -0.12, ag: 0, y: 0.02, hx: -0.1 }], [1, { R: [0.2, 0.8, 0.22], L: [-0.2, 0.8, 0.22], cu: 0, y: 0, dz: 0, hx: 0 }]]),
  baixap: poses([[0, { R: [0.17, 1.2, 0.26], L: [-0.17, 1.2, 0.26], cu: -0.08, ag: 0, dz: 0.02, eL: 0.1, eR: -0.1, ab: 0.05, hx: -0.06 }], [0.7, { R: [0.17, 0.2, 0.36], L: [-0.17, 0.2, 0.36], cu: 0.5, ag: 0.2, hx: 0.05 }, 'c'], [1, { R: [0.18, 0.56, 0.22], L: [-0.18, 0.56, 0.22], cu: 0.04, ag: 0, dz: 0, hx: 0 }]]),
});
