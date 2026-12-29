'use strict';
// ============================================================
// fachada.js — a garagem por fora (3.43): um prédio com telhado, quatro portões que sobem e o letreiro com o nome que a pessoa quiser
// O lugar e o tamanho são os de sempre (14 por 5). As vagas também: cada veículo fica atrás do portão da vaga dele.
// garagem1 a garagem3 são os modelos inteiros, com os portões fechados (miniatura, mudar de lugar, obra). No mapa entra só o corpo (garagemN_c), e Portao cuida dos portões.
// ============================================================
// [centro, largura] de cada portão, da esquerda para a direita. O primeiro é o das duas rodas
const GVAO = [[-4.58, 3.94], [-1, 2.6], [2.02, 2.74], [5.12, 2.86]], GZF = 1.62, GPH = 2.02;
const Fach = {}; // o desenho dos portões, para Portao
// cor dos portões: [nome, cor, detalhe]
const GPORT = [['Azul-petróleo', 0x3a7f94, 0xfff3d6], ['Vermelho', 0xc8453a, 0xfff3d6], ['Verde', 0x4a8a54, 0xfff3d6], ['Amarelo', 0xeeb23a, 0x6b3f22], ['Creme', 0xf2e2bd, 0x8a5a36], ['Azul', 0x3c6fb8, 0xfff3d6], ['Laranja', 0xe5782f, 0xfff3d6], ['Vinho', 0x7a2f45, 0xffd9a0], ['Grafite', 0x474c5c, 0xf0b428], ['Rosa', 0xe87a9c, 0xfff6ea], ['Branco', 0xfbf6ea, 0x3c6fb8], ['Turquesa', 0x3fb0a4, 0xfff6ea]];
{
  // ---------- portões ----------
  // y vai de 0 a GPH. Cada folha é uma fileira de réguas, para a subida aparecer
  const folha = (g, k, x, z, w, i) => {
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
  Fach.folha = folha;
}

// ============================================================
// Portao: os quatro portões, o letreiro e a parede que segura quem anda a pé (os veículos passam pelos portões)
// S.gar.p cor dos portões · S.gar.l cor do letreiro · S.gar.t nome no letreiro. Tudo opcional, junto com a etapa em S.gar.n
// ============================================================
const Portao = {
  g: null, L: [], col: [], a: [0, 0, 0, 0], ab: [0, 0, 0, 0], seg: [0, 0, 0, 0], sn: 0, cor0: [0, 0, 1, 5], let0: [0, 0, 9, 0],
  d: () => S && S.gar || {}, on: () => !!S && Zero.tem('garagem'),
  cor(n) { const c = this.d().p; return GPORT[c] ? c : this.cor0[n || Gar.n() || 1]; },
  // o nome do letreiro, em maiúsculas, com o que cabe na placa
  LT: 14, limpaT(t) { return typeof t === 'string' ? t.replace(/[^0-9A-Za-zÀ-ÖØ-öø-ÿ '&.!-]/g, '').replace(/\s+/g, ' ').trim().slice(0, this.LT) : ''; },
  nome() { return this.limpaT(this.d().t) || ['', 'Garagem', 'Oficina', 'Garagem'][Gar.n() || 1]; },
  // modelo de um portão só, com a borda de cima no zero: subir é encolher para cima
  geo(k, i, c) { const n = 'gport' + k + '_' + i + '_' + c; if (!MODELS[n]) model(n, g => { g.push(0, -GPH, 0); Fach.folha(g, k, 0, 0, GVAO[i][1] + 0.06, c); g.pop(); }); return geo(n); },
  // o letreiro: tábua na etapa 1, ferro na 2 e luminoso na 3
  placa(n, lg) {
    const t = this.nome().toUpperCase(), q = this.d().l, W = lg ? pxW(t, F5) + 10 : clamp(pxW(t, F10) + (n > 2 ? 14 : 10), 46, n > 2 ? 78 : 66), H = n > 2 ? 19 : n > 1 ? 15 : 13, m = signMesh(W, H, (c, w, h) => { const C = q ? tomPlaca(q) : n === 1 ? ['#2f6f86', '#23323c', '#4a93ab', '#24586b', '#1d4757', '#fff3d6'] : n === 2 ? ['#b23a2e', '#4a1a16', '#d65a48', '#8f2c22', '#74211a', '#fff3d6'] : ['#26384f', '#141c2a', '#3b5575', '#1b293b', '#0f1722', '#ffe27a']; pxPlate(c, w, h, C[0], C[1], C[2], C[3]); if (n > 2) for (let x = 3; x < w - 3; x += 4) { c.fillStyle = (x >> 2) % 2 ? '#fff3b0' : '#ffb84a'; c.fillRect(x, 2, 2, 1); c.fillRect(x, h - 3, 2, 1); } const f = pxFit(t, w - 6), y = f === F5 ? Math.round(h / 2) + 3 : Math.round(h / 2) + 5; pxText(c, t, w / 2, y + 1, C[4], f); pxText(c, t, w / 2, y, C[5], f); }); if (n > 2) { m.material.emissiveIntensity = 0.5; m.userData.luz = 1; } return m;
  },
  // o conjunto que vai no mapa ou acompanha o dedo ao mudar de lugar
  grupo() {
    const n = Gar.n() || 1, G = new THREE.Group(), c = this.cor(n); G.position.set(LOC.garagem.x, 0, LOC.garagem.z); G.rotation.y = Sitio.dir('garagem'); G.userData.L = GVAO.map(([x], i) => { const m = mesh(this.geo(n, i, c), MAT.std); m.position.set(x, GPH, GZF - 0.12); m.fixa = 1; G.add(m); return m; });
    const p = this.placa(n), q = new THREE.Group(); p.fixa = 1; q.position.set(0.475, n === 1 ? 2.42 : n === 2 ? 3.3 : 4.34, n === 1 ? GZF + 0.3 : n === 2 ? GZF + 0.24 : GZF); q.add(p); G.add(q); G.userData.pl = p; return G;
  },
  solta(G) { if (!G) return; scene.remove(G); const p = G.userData.pl; if (p) { p.geometry.dispose(); p.material.map.dispose(); p.material.dispose(); } },
  monta() {
    this.solta(this.g); this.g = null; for (const c of this.col) delCol(c); this.col = []; if (!this.on() || Sitio.lift === 'garagem') return; const G = this.g = this.grupo(); scene.add(G); this.L = G.userData.L; if (!(Sitio.gi('garagem') & 3)) pinSign(G.userData.pl, G.userData.pl.parent); G.updateMatrixWorld(true);
    // quem anda a pé esbarra no prédio inteiro. Veículo só esbarra nas paredes e nos pilares
    const od = Sitio.gi('garagem') & 1, bate = (x, z, a, b, pe) => { const q = Sitio.pt('garagem', x, z), c = addCol(q[0], q[1], od ? b : a, od ? a : b); if (pe) c.pe = 1; this.col.push(c); }; bate(0, (GZF - 2.46) / 2, 6.95, (GZF + 2.46) / 2, 1); bate(0, -2.4, 6.95, 0.1); for (const s of [-1, 1]) bate(s * 6.87, -0.4, 0.1, 2); for (const [x, w] of [[-6.72, 0.2], [-2.46, 0.15], [0.475, 0.17], [3.55, 0.15], [6.72, 0.2]]) bate(x, GZF - 0.05, w, 0.12); this.poe();
  },
  local: (x, z) => Sitio.local('garagem', x, z),
  // em qual vão este ponto está (de 0 a 3), ou -1
  vao(x) { let b = -1, bd = 9; GVAO.forEach(([c, w], i) => { const d = Math.abs(x - c); if (d < w / 2 + 0.35 && d < bd) { bd = d; b = i; } }); return b; },
  dentro(x, z) { if (!this.on()) return false; const q = this.local(x, z); return Math.abs(q[0]) < 6.95 && q[1] > -2.5 && q[1] < GZF; },
  // se o ponto está dentro da garagem, devolve o lugar na frente do portão dele
  frente(x, z) { if (!this.dentro(x, z)) return null; const q = this.local(x, z); return Sitio.pt('garagem', clamp(q[0], -6.1, 6.1), GZF + 0.62); },
  // o ponto da fachada mais perto de quem joga: dá para entrar por qualquer portão
  meio() { let x = 0.475; if (this.on() && P.x < 300) { const q = this.local(P.x, P.z); if (Math.abs(q[0]) < 8 && q[1] > GZF - 0.5 && q[1] < 6) x = clamp(q[0], -5.9, 5.9); } return Sitio.pt('garagem', x, 2.5); },
  // no volante, na frente da garagem: guardar
  ctx() { const id = P.veh, v = S.veh[id]; if (!v || P.caro || !this.on() || !this.dentro(SPOT[id][0], SPOT[id][1]) || Visita.on || Math.abs(cars[id].v) > 3.4) return null; const q = this.local(v.x, v.z); return Math.abs(q[0]) < 8.2 && q[1] > -2.4 && q[1] < 8 ? { k: 'poi', o: { f: () => Gar.guardaEu() }, t: 'Guardar', ic: 'casa' } : null; },
  // toque no prédio: entra. Portão aberto com um veículo na frente: dirige
  tocaMundo(at) {
    if (!this.on() || Sitio.lift === 'garagem') return false; let i = -1, tx = 0; for (const h of [0.3, 1, 1.7]) { const q = this.local(...at(h)); if (Math.abs(q[0]) < 6.95 && q[1] > GZF - 0.35 && q[1] < GZF + 0.45) { i = this.vao(q[0]); tx = q[0]; break; } } if (i < 0) for (const h of [2.4, 3.2]) { const q = this.local(...at(h)); if (Math.abs(q[0]) < 7 && q[1] > -2.4 && q[1] < 1.9) { i = this.vao(q[0]); tx = q[0]; if (i < 0) i = 2; break; } } if (i < 0) return false;
    if (this.a[i] > 0.6) for (const id in S.veh) { const v = S.veh[id]; if (v.x === null || Gar.gd(id) || !this.dentro(v.x, v.z)) continue; const q = this.local(v.x, v.z); if (Math.abs(q[0] - tx) < Laco.med(id).w / 2) { const f = this.frente(v.x, v.z); goTo(f[0], f[1], 0.5, () => enterCar(id)); return true; } }
    const o = POI.find(p => p.id === 'garagem'), f = Sitio.pt('garagem', GVAO[i][0], GZF + 0.7); if (o.on && !o.on()) return false; goTo(f[0], f[1], 0.5, () => o.f()); return true;
  },
  // o prédio agora tem paredes: o que estava no lugar delas anda para o lado. Veículo encostado em um pilar vai para a vaga certa
  bate(id) { const v = S.veh[id], b = Laco.med(id), c = Math.cos(v.ry), s = Math.sin(v.ry), w = (b.w - 0.55) / 2, l = (b.l - 0.5) / 2; for (const x of [-w, 0, w]) for (const z of [-l, -l / 2, 0, l / 2, l]) if (blocked(v.x + x * c + z * s, v.z - x * s + z * c, 0.01, 1)) return true; return false; },
  cabe() {
    if (this.cb === S || !this.on() || Duo.socio()) return; this.cb = S; if (Gar.abreEspaco()) { Sitio.aplica(); Sitio.monta(); } if (Visita.on) return; for (const id in S.veh) { const v = S.veh[id]; if (v.x === null || id === P.veh || !this.dentro(SPOT[id][0], SPOT[id][1]) || dist(v.x, v.z, SPOT[id][0], SPOT[id][1]) < 0.02 || Math.abs(v.x - LOC.garagem.x) > 9 || Math.abs(v.z - LOC.garagem.z) > 9) continue; const q = this.local(v.x, v.z); if (Math.abs(q[0]) < 8.2 && Math.abs(q[1]) < 4.2 && this.bate(id)) { Gar.poeVaga(id); if (cars[id]) placeCar(id); } }
  },
  poe() { this.L.forEach((m, i) => { const a = this.a[i], k = a * a * (3 - 2 * a), s = Math.max(0.035, 1 - k); m.scale.y = s; }); },
  abre(i, t) { if (i >= 0) this.seg[i] = Math.max(this.seg[i], t || 1.2); },
  passo(dt) {
    if (!this.g || this.g !== this.g0) { this.g0 = this.g; if (this.g) this.poe(); } if (!this.g || Dentro.on || P.x > 300) return; this.cabe(); const Q = this.ab; Q.fill(0); const G = LOC.garagem, v = (x, z, f, m) => { if (Math.abs(x - G.x) > 14 || Math.abs(z - G.z) > 14) return; const q = this.local(x, z); if (q[1] < GZF - 2.6 || q[1] > GZF + f) return; GVAO.forEach(([c, w], i) => { if (Math.abs(q[0] - c) < w / 2 + m) Q[i] = 1; }); };
    if (P.veh) { const c = S.veh[P.veh]; if (c && !P.caro) v(c.x, c.z, 4.6, 0.3); } else v(P.x, P.z, 2.1, 0.25); for (const id in Gar.mv) { const M = Gar.mv[id].M; if (M.k !== 'voa') v(M.x, M.z, 4.8, 0.2); } if (Vivo.on && Vivo.on.G) for (const k in Vivo.on.G) { const p = Vivo.on.G[k]; if (p && p.vis && Number.isFinite(p.x)) v(p.x, p.z, p.veh ? 4.6 : 2.1, 0.25); }
    // veículo parado no meio do portão segura ele aberto
    for (const id in S.veh) { const c = S.veh[id]; if (c.x === null || Gar.gd(id) || GRANDE[id] || Math.abs(c.x - G.x) > 9 || Math.abs(c.z - G.z) > 9) continue; const q = this.local(c.x, c.z), l = Laco.C[id] ? Laco.C[id].z1 : 1.4; if (Math.abs(q[0]) < 6.9 && q[1] + l > GZF - 0.1 && q[1] - l < GZF) { const i = this.vao(q[0]); if (i >= 0) Q[i] = 1; } }
    let mv = 0; for (let i = 0; i < 4; i++) { this.seg[i] -= dt; if (Q[i]) this.seg[i] = Math.max(this.seg[i], 0.7); const al = this.seg[i] > 0 ? 1 : 0, a = this.a[i]; if (a === al) continue; if ((a === 0 || a === 1) && this.sn <= 0) { const q = Sitio.pt('garagem', GVAO[i][0], GZF); Som.perto('porta', q[0], q[1], 9, 0.35); this.sn = 0.5; } this.a[i] = al ? Math.min(1, a + dt * 1.9) : Math.max(0, a - dt * 1.3); mv = 1; } this.sn -= dt; if (mv) this.poe();
  },
};
