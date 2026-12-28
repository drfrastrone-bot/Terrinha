// ============================================================
// Terrinha 3.26 — o jeito de fazer cada coisa. Cada atividade tem o seu movimento: prepara, faz força, solta e volta.
// O corpo inteiro trabalha junto (Person.corpo, em chars.js). Medidas em altura de pessoa: ombro em 0,75, quadril em 0,4, pés no zero, z para a frente
// ============================================================
const MACIO = x => x * x * (3 - 2 * x), JEITO = { c: x => x * x, s: x => 1 - (1 - x) * (1 - x), r: x => x }; // c: cai com força · s: solta rápido e chega devagar · r: sempre igual
// poses com hora marcada: [hora de 0 a 1, o que muda, jeito de chegar]. O que não é dito continua como estava. R e L: onde vai cada mão
function poses(L, f) {
  const N = [], K = []; let a = {}; for (const [t, p, j] of L) { const o = Object.assign({}, a, p); for (const [g, m] of [['R', 'r'], ['L', 'l']]) if (p[g]) { o[m + 'x'] = p[g][0]; o[m + 'y'] = p[g][1]; o[m + 'z'] = p[g][2]; } delete o.R; delete o.L; for (const k in o) if (!N.includes(k)) N.push(k); K.push([t, JEITO[j] || MACIO, a = o]); }
  const V = K.map(k => N.map(n => k[2][n] || 0)), q = {}; return (u, t, p) => { let i = 1; while (i < K.length - 1 && u > K[i][0]) i++; const A = K[i - 1], x = K[i][1](clamp((u - A[0]) / (K[i][0] - A[0]), 0, 1)); for (let n = 0; n < N.length; n++) q[N[n]] = V[i - 1][n] + (V[i][n] - V[i - 1][n]) * x; if (f) f(q, u, t, p); return q; };
}
// a cada batida, o outro pé vai à frente
const TROCAPE = (q, u, t, p) => { if (p.vz & 1) { const e = q.eL; q.eL = q.eR; q.eR = e; } };
const gEntra = (t, d) => MACIO(clamp(t / d, 0, 1)), gSai = (u, a) => 1 - MACIO(clamp((u - a) / (1 - a), 0, 1));
// ---------- ferramentas que faltavam ----------
{ const T = (n, f) => { const g = new Geo(); f(g); _toolG[n] = g.build(); };
  // foice de mão: a lâmina faz a curva para o lado do corte
  T('foice', g => { g.push(0, -0.3, 0.05, 0, 1, 0.9); g.b(0.05, 0.28, 0.05, 0, -0.1, 0, [PAL.woodD, PAL.wood], { r: 0.01 }); const P = [[0, 0.19], [0.1, 0.3], [0.08, 0.46], [-0.03, 0.57], [-0.17, 0.6], [-0.28, 0.54]]; for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], [c, d] = P[i], l = Math.hypot(c - a, d - b); g.push((a + c) / 2, (b + d) / 2, 0, 0, 1, 0, Math.atan2(-(c - a), d - b)); g.b(0.055 + 0.03 * Math.sin(i / 5 * Math.PI), l + 0.03, 0.03, 0, -(l + 0.03) / 2, 0, i % 2 ? 0xb8c4d0 : 0xd6dfe8, { r: 0 }); g.pop(); } g.pop(); });
}
Object.assign(GESTO, {
  // ============ roça ============
  // enxada: sobe com as duas mãos, desce com o corpo, morde a terra e puxa
  ara: poses([
    [0, { R: [0.1, 0.74, 0.24], cu: 0.1, gi: 0, ag: 0.02, dz: 0, eL: 0.08, eR: -0.08, ab: 0.03, hx: 0, y: 0, fi: 0.7, md: -0.17 }], [0.16, { R: [0.12, 1.1, 0.06], cu: -0.14, ag: 0, dz: -0.05, eL: 0.13, eR: -0.11, hx: -0.06, y: 0.02, fi: -0.5 }, 's'],
    [0.31, { R: [0.08, 0.52, 0.36], cu: 0.42, ag: 0.09, dz: 0.05, y: 0, hx: 0.05, fi: 2.25 }, 'c'], [0.48, { ag: 0.1, fi: 2.32 }], [0.76, { R: [0.09, 0.56, 0.2], cu: 0.3, dz: -0.04, ag: 0.05, fi: 2.15 }], [1, { R: [0.12, 0.66, 0.2], cu: 0.1, dz: 0, ag: 0.01, hx: 0, fi: 1.8 }]], TROCAPE),
  // foice: agacha, segura o mato com uma mão, corta com a outra e joga para o lado
  ceifa: poses([
    [0, { R: [0.32, 0.54, 0.2], L: [-0.12, 0.44, 0.3], cu: 0.28, gi: 0.2, ag: 0.07, dx: 0, dz: 0, eL: 0.12, eR: -0.1, ab: 0.05, hx: 0.02, fi: 1.5, yw: 0.3 }], [0.2, { R: [0.44, 0.38, 0.14], L: [-0.06, 0.27, 0.38], cu: 0.46, gi: 0.5, ag: 0.13, dx: 0.04, dz: 0.03, yw: 0.95 }, 's'],
    [0.4, { R: [-0.02, 0.28, 0.42], gi: -0.36, dx: -0.03, fi: 1.75, yw: -0.35 }, 'c'], [0.62, { R: [-0.06, 0.38, 0.36], L: [-0.34, 0.56, 0.3], cu: 0.32, gi: -0.5, ag: 0.09, yw: -0.8 }, 's'], [1, { R: [0.24, 0.56, 0.2], L: [-0.26, 0.52, 0.14], cu: 0.12, gi: 0, ag: 0.02, dx: 0, dz: 0, fi: 1.4, yw: 0.1 }]]),
  // regador: uma mão na alça, a outra embaixo, a água vai de um lado para o outro
  rega: (u, t) => { const a = gEntra(t, 0.16) * gSai(u, 0.8), s = Math.sin(t * 6.4); return { rx: 0.1 + s * 0.15, ry: 0.7, rz: 0.34, lx: -0.06 + s * 0.15, ly: 0.58, lz: 0.34, cu: 0.08 + 0.12 * a, gi: s * 0.26 * a, ag: 0.02 + 0.03 * a, dx: s * 0.035, eL: 0.09, eR: -0.08, ab: 0.03, hx: 0.04, hz: -s * 0.05, fi: 0.85 + 0.8 * a, yw: s * 0.3 }; },
  // semente: enche a mão no saquinho e joga em leque
  semeia: poses([
    [0, { R: [-0.12, 0.62, 0.28], L: [-0.25, 0.64, 0.27], cu: 0.12, gi: 0.24, ag: 0.02, dz: 0, eL: 0.1, eR: -0.08, ab: 0.02, hx: 0.08, fi: 0 }], [0.16, { R: [-0.18, 0.55, 0.27], cu: 0.18, gi: 0.36, ag: 0.04 }],
    [0.38, { R: [0.34, 0.68, 0.42], cu: 0.16, gi: -0.3, ag: 0.02, dz: 0.05, hx: 0 }, 'c'], [0.62, { R: [0.52, 0.72, 0.18], gi: -0.46 }, 's'], [1, { R: [0.3, 0.6, 0.18], cu: 0.08, gi: 0, dz: 0 }]], TROCAPE),
  // colheita: agacha, segura no pé da planta, puxa com o corpo e põe na cesta
  colhe: poses([
    [0, { R: [0.14, 0.48, 0.34], L: [-0.36, 0.7, 0.2], cu: 0.26, gi: -0.1, ag: 0.07, dz: 0, eL: 0.11, eR: -0.1, ab: 0.04, y: 0, hx: 0.04, fi: 0 }], [0.17, { R: [0.07, 0.17, 0.44], L: [-0.4, 0.58, 0.18], cu: 0.56, gi: -0.24, ag: 0.15, dz: 0.03 }, 's'], [0.27, { R: [0.07, 0.2, 0.42], ag: 0.14 }],
    [0.42, { R: [0.12, 0.78, 0.34], L: [-0.34, 0.72, 0.22], cu: 0.02, gi: 0.12, ag: 0.01, dz: -0.04, y: 0.02, hx: -0.06 }, 's'], [0.7, { R: [-0.18, 0.7, 0.3], L: [-0.28, 0.72, 0.26], cu: 0.14, gi: 0.36, y: 0, hx: 0.1, dz: 0 }], [1, { R: [0.24, 0.54, 0.12], L: [-0.36, 0.68, 0.16], cu: 0.04, gi: 0, ag: 0, hx: 0 }]]),
  // planta com as mãos: ajoelha, abre a terra, assenta e aperta em volta
  finca: poses([
    [0, { R: [0.12, 0.4, 0.38], L: [-0.12, 0.4, 0.38], cu: 0.3, ag: 0.1, dz: 0, eL: 0.14, eR: -0.14, ab: 0.03, hx: 0.04 }], [0.35, { R: [0.06, 0.12, 0.42], L: [-0.06, 0.12, 0.42], cu: 0.58, ag: 0.17, dz: 0.02 }, 's'], [0.5, { R: [0.16, 0.16, 0.42], L: [-0.16, 0.16, 0.42] }], [0.66, { R: [0.07, 0.1, 0.43], L: [-0.07, 0.1, 0.43] }, 'c'], [1, { R: [0.16, 0.36, 0.34], L: [-0.16, 0.36, 0.34], cu: 0.28, ag: 0.08 }]]),
  // galho: fica na ponta dos pés, agarra e quebra para baixo
  apanha: poses([
    [0, { R: [0.12, 0.9, 0.26], L: [-0.12, 0.88, 0.26], cu: 0, ag: 0.04, y: 0, dz: 0, eL: 0.05, eR: -0.04, hx: -0.12 }], [0.26, { R: [0.34, 1.14, 0.12], L: [-0.32, 1.08, 0.14], cu: -0.08, ag: 0, y: 0.05, hx: -0.18 }, 's'], [0.4, { R: [0.36, 1.16, 0.12], y: 0.07 }], [0.56, { R: [0.2, 0.62, 0.34], L: [-0.2, 0.6, 0.34], cu: 0.24, ag: 0.09, y: 0, dz: -0.04, hx: 0.08 }, 'c'], [1, { R: [0.16, 0.62, 0.28], L: [-0.16, 0.62, 0.28], cu: 0.04, ag: 0.01, dz: 0, hx: 0 }]]),
  // pedra do chão: dobra os joelhos, abraça e levanta com as pernas
  cata: poses([
    [0, { R: [0.18, 0.44, 0.34], L: [-0.18, 0.44, 0.34], cu: 0.3, ag: 0.08, dz: 0, eL: 0.07, eR: -0.03, ab: 0.07, y: 0, hx: 0.04 }], [0.3, { R: [0.13, 0.14, 0.4], L: [-0.13, 0.14, 0.4], cu: 0.56, ag: 0.18 }, 's'], [0.42, { R: [0.1, 0.16, 0.4], L: [-0.1, 0.16, 0.4] }], [0.74, { R: [0.12, 0.62, 0.34], L: [-0.12, 0.62, 0.34], cu: -0.04, ag: 0.02, dz: -0.03, hx: -0.04 }, 's'], [1, { R: [0.16, 0.56, 0.28], L: [-0.16, 0.56, 0.28], cu: 0.02, ag: 0, dz: 0, hx: 0 }]]),
  // ============ madeira e pedra ============
  // machado: carrega o peso para trás, gira o corpo e a lâmina prende um instante
  machada: poses([
    [0, { R: [0.16, 0.72, 0.28], cu: 0.06, gi: 0.1, ag: 0.03, dx: 0, dz: 0, eL: 0.14, eR: -0.12, ab: 0.05, hx: 0, fi: 1.1, yw: 0.2, md: -0.17 }], [0.27, { R: [0.32, 0.9, -0.02], cu: -0.06, gi: 0.8, dx: 0.04, dz: -0.06, fi: 0.75, yw: 1.9 }, 's'],
    [0.43, { R: [0.02, 0.6, 0.38], cu: 0.16, gi: -0.34, ag: 0.07, dx: -0.02, dz: 0.07, hx: 0.04, fi: 1.62, yw: -0.05 }, 'c'], [0.52, { R: [0.04, 0.62, 0.35], gi: -0.27, yw: 0.05 }], [0.6, { R: [0.03, 0.61, 0.36], gi: -0.31, yw: -0.02 }], [0.8, { gi: -0.24 }], [1, { R: [0.14, 0.7, 0.28], cu: 0.06, gi: 0.05, ag: 0.03, dx: 0, dz: 0, hx: 0, fi: 1.2, yw: 0.2 }]]),
  // picareta: lá no alto, na ponta dos pés, desce com tudo e volta um pouco na pancada
  picareta: poses([
    [0, { R: [0.08, 0.72, 0.26], cu: 0.1, ag: 0.02, dz: 0, eL: 0.12, eR: -0.1, ab: 0.05, hx: 0, y: 0, fi: 1, md: -0.17 }], [0.25, { R: [0.08, 1.12, 0.05], cu: -0.18, ag: 0, dz: -0.07, y: 0.04, hx: -0.08, fi: -0.6 }, 's'],
    [0.43, { R: [0.05, 0.54, 0.38], cu: 0.44, ag: 0.1, dz: 0.06, y: 0, hx: 0.05, fi: 2.1 }, 'c'], [0.52, { R: [0.05, 0.6, 0.36], cu: 0.38, fi: 1.95 }, 's'], [0.62, { R: [0.05, 0.55, 0.37], cu: 0.43, fi: 2.08 }], [1, { R: [0.08, 0.68, 0.26], cu: 0.12, ag: 0.02, dz: 0, hx: 0, fi: 1.5 }]], TROCAPE),
  // martelo: uma mão firma o prego, a outra bate com o cotovelo. De três em três, muda de altura
  martela: poses([
    [0, { R: [0.2, 0.62, 0.3], L: [-0.08, 0.36, 0.42], cu: 0.32, gi: 0.1, ag: 0.12, dz: 0, eL: 0.14, eR: -0.14, ab: 0.04, hx: 0, fi: 0.8, yw: -0.2 }], [0.2, { R: [0.28, 0.86, 0.14], cu: 0.22, gi: 0.36, fi: -0.2 }, 's'], [0.41, { R: [0.05, 0.44, 0.42], cu: 0.42, gi: -0.14, ag: 0.14, fi: 1.75 }, 'c'], [0.52, { R: [0.06, 0.52, 0.41], fi: 1.5 }, 's'], [1, { R: [0.18, 0.6, 0.32], cu: 0.3, gi: 0.1, ag: 0.12, fi: 0.9 }]],
    (q, u, t, p) => { if (((p.vz || 0) / 3 | 0) & 1) { q.ry += 0.26; q.ly += 0.28; q.ag -= 0.1; q.cu -= 0.18; } }),
  // pá: pisa para entrar, faz alavanca e joga a terra para o lado
  cava: poses([
    [0, { R: [0.08, 0.88, 0.2], cu: 0.06, gi: 0, ag: 0, dz: 0, eL: 0.02, eR: 0.02, ab: 0.03, lR: 0, hx: 0, fi: 2.6, yw: 0, md: 0.3 }], [0.14, { R: [0.08, 0.98, 0.22], cu: -0.04, eR: 0.16, lR: 0.16, fi: 2.75 }, 's'], [0.33, { R: [0.06, 0.66, 0.28], cu: 0.32, ag: 0.07, dz: 0.06, eR: 0.26, lR: 0.07, hx: 0.05, fi: 2.7 }, 'c'],
    [0.5, { R: [0.08, 0.52, 0.18], cu: 0.4, ag: 0.12, dz: -0.02, eR: -0.08, lR: 0, fi: 2.15 }], [0.7, { R: [0.22, 0.78, 0.26], cu: 0, gi: 0.6, ag: 0.02, hx: 0, fi: 1.35, yw: 0.8 }, 's'], [1, { R: [0.1, 0.86, 0.22], cu: 0.06, gi: 0, dz: 0, eR: 0.02, fi: 2.3, yw: 0 }]]),
  // pincel: vai e vem na altura do peito, com o corpo acompanhando
  pincela: (u, t) => { const s = Math.sin(t * 11), a = Math.sin(u * Math.PI); return { rx: 0.1 + s * 0.12, ry: 0.72 + 0.14 * a, rz: 0.4, lx: -0.24, ly: 0.5, lz: 0.1, cu: 0.08, gi: -s * 0.16, eL: 0.07, eR: -0.06, ab: 0.03, dx: s * 0.02, fi: 1.35 + s * 0.12, hx: -0.02 }; },
  // ============ rede e vara ============
  rede: poses([
    [0, { R: [0.16, 0.8, 0.22], cu: 0.14, gi: 0.2, ag: 0.09, dz: -0.02, eL: 0.14, eR: -0.12, ab: 0.03, hx: 0, fi: 0.6, yw: 0.3, md: -0.17 }], [0.22, { R: [0.28, 1, 0], cu: -0.08, gi: 0.66, ag: 0.07, dz: -0.07, fi: 0.5, yw: 1.8 }, 's'], [0.42, { R: [0.04, 0.58, 0.42], cu: 0.4, gi: -0.36, ag: 0.11, dz: 0.11, eL: 0.22, eR: -0.2, hx: 0.03, fi: 1.95, yw: -0.1 }, 'c'], [0.72, { cu: 0.42, gi: -0.3 }], [1, { R: [0.12, 0.66, 0.28], cu: 0.12, gi: 0, ag: 0.02, dz: 0, eL: 0.08, eR: -0.08, fi: 1.4, yw: 0.1 }]]),
  // vara: p.ps diz em que pé está a pescaria: 1 lança · 2 espera · 3 mordeu · 4 puxa
  pesca: (u, t, p) => {
    const n = p.ps || 2, k = p.pt || 0; if (n === 1) return GESTO.lanca(clamp(k / 0.62, 0, 1), k, p);
    if (n === 4) { const f = p.pf || 0, g = Math.sin(t * (6 + f * 6)), s = Math.sin(t * 2.3); return { rx: 0.1 + s * 0.05, ry: 0.72 + f * 0.05, rz: 0.24, lx: 0 + Math.cos(t * 13) * 0.05, ly: 0.7 + Math.sin(t * 13) * 0.05, lz: 0.32, cu: -0.1 - f * 0.12 + g * 0.02, gi: s * 0.2, ag: 0.07 + f * 0.05, dz: -0.05 - f * 0.05, dx: s * 0.04, eL: 0.18, eR: -0.1, ab: 0.07, bz: s * 0.05, hx: 0.02, fi: 0.62 - f * 0.22 + g * 0.05, yw: s * 0.35 }; }
    const v = Math.sin(t * 1.3), b = n === 3 ? Math.sin(t * 34) * 0.012 : 0; return { rx: 0.1, ry: 0.66 + v * 0.008 + b, rz: 0.3, md: -0.12, cu: n === 3 ? 0.18 : 0.03, ag: n === 3 ? 0.07 : 0.01, dz: n === 3 ? 0.05 : 0, dx: Math.sin(t * 0.5) * 0.02, eL: 0.09, eR: -0.06, ab: 0.04, hx: 0.04, fi: (n === 3 ? 1.45 : 1.1) + v * 0.02 + b * 3 };
  },
  lanca: poses([
    [0, { R: [0.12, 0.72, 0.26], cu: 0.04, gi: 0, ag: 0.02, dz: 0, eL: 0.1, eR: -0.08, ab: 0.03, hx: 0, fi: 0.8, md: -0.12 }], [0.3, { R: [0.26, 1, -0.02], cu: -0.12, gi: 0.5, ag: 0.03, dz: -0.08, fi: -0.75 }, 's'], [0.5, { R: [0.08, 0.86, 0.38], cu: 0.2, gi: -0.16, dz: 0.09, eL: 0.16, eR: -0.14, fi: 1.35 }, 'c'], [0.7, { R: [0.1, 0.74, 0.36], fi: 1.25 }], [1, { R: [0.1, 0.66, 0.3], cu: 0.03, gi: 0, ag: 0.01, dz: 0, eL: 0.09, eR: -0.06, fi: 1.1 }]]),
  // ============ bichos ============
  // ordenha: sentada nos calcanhares, uma mão desce enquanto a outra sobe
  ordenha: (u, t) => { const s = Math.sin(t * 13); return { rx: 0.09, ry: 0.4 + s * 0.08, rz: 0.42, lx: -0.09, ly: 0.4 - s * 0.08, lz: 0.42, cu: 0.3, ag: 0.2, eL: 0.17, eR: 0.1, ab: 0.09, bz: s * 0.035, hx: -0.08, hz: Math.sin(t * 3) * 0.06 }; },
  // carinho: p.alvo é a altura da cabeça do bicho
  afaga: (u, t, p) => { const h = p.alvo || 0.42, a = gEntra(t, 0.2) * gSai(u, 0.86), s = Math.sin(t * 8.5); return { rx: 0.08 + s * 0.1, ry: h + Math.cos(t * 8.5) * 0.03, rz: 0.42, lx: h < 0.6 ? -0.17 : -0.1 - s * 0.04, ly: h < 0.6 ? 0.34 : h - 0.08, lz: h < 0.6 ? 0.2 : 0.38, cu: (0.12 + clamp(0.8 - h, 0, 0.4) * 0.7) * a, gi: -s * 0.08, ag: clamp((0.72 - h) * 0.6, 0, 0.18) * a, eL: 0.12, eR: -0.12, ab: 0.05, hx: 0, hz: 0.08 + Math.sin(t * 4.2) * 0.06 }; },
  // ============ mãos ============
  mao: poses([[0, { R: [0.15, 0.6, 0.3], L: [-0.15, 0.6, 0.3], cu: 0.08, ag: 0.01, dz: 0, eL: 0.09, eR: -0.08, ab: 0.02, hx: 0 }], [0.38, { R: [0.11, 0.5, 0.45], L: [-0.11, 0.5, 0.45], cu: 0.32, ag: 0.06, dz: 0.04, hx: 0.05 }, 's'], [0.6, { R: [0.13, 0.52, 0.44], L: [-0.13, 0.52, 0.44] }], [1, { R: [0.18, 0.6, 0.26], L: [-0.18, 0.6, 0.26], cu: 0.04, ag: 0, dz: 0, hx: 0 }]]),
  // abrir, puxar, girar: pega, firma o pé e puxa para si
  usa: poses([[0, { R: [0.12, 0.72, 0.36], L: [-0.12, 0.62, 0.3], cu: 0.1, gi: -0.1, ag: 0.01, dz: 0, eL: 0.1, eR: -0.08, ab: 0.02, hx: 0 }], [0.3, { R: [0.06, 0.66, 0.46], L: [-0.1, 0.62, 0.42], cu: 0.22, gi: -0.24, ag: 0.04, dz: 0.05 }, 's'], [0.62, { R: [0.18, 0.74, 0.22], L: [-0.14, 0.66, 0.24], cu: -0.06, gi: 0.3, ag: 0.05, dz: -0.06, hx: -0.03 }], [1, { R: [0.16, 0.66, 0.26], cu: 0.04, gi: 0, ag: 0, dz: 0, hx: 0 }]]),
  // o que vai nas mãos anda preso ao corpo (Person.leva): os braços acompanham
  carrega: (u, t, p) => { const v = Math.min(1, p.vv || 0); if (p.pr) p.pr.rotation.x = 0; return { aR: -1.2, aL: -1.2, zR: -0.1, zL: 0.1, cu: -0.06, bz: Math.sin(p.tp) * 0.05 * v, ag: 0.02, eL: 0.05, eR: -0.04, ab: 0.04, hx: 0.02 }; },
  entrega: poses([[0, { aR: -0.9, aL: -0.9, zR: -0.12, zL: 0.12, cu: -0.02, ag: 0.02, dz: 0, eL: 0.04, eR: -0.04, hx: 0 }], [0.4, { aR: -1.42, aL: -1.42, cu: 0.14, dz: 0.06, eL: 0.16, eR: -0.08, hx: -0.04 }, 's'], [0.8, {}], [1, { aR: -1.2, aL: -1.2, cu: 0.06, dz: 0.02 }]]),
  ergue: (u, t) => { const s = t < 0.12 ? t / 0.12 : Math.max(0, 1 - (t - 0.12) / 0.1); return { aR: -2.95, aL: -2.95, zR: 0.12, zL: -0.12, cu: -0.06, y: t > 0.12 && t < 0.46 ? Math.sin((t - 0.12) / 0.34 * Math.PI) * 0.2 : 0, ag: s * 0.12, eL: 0.05, eR: -0.03, ab: 0.07, dx: Math.sin(t * 3) * 0.02, hx: -0.06, hz: Math.sin(t * 3) * 0.05 }; },
  chuta: poses([[0, { aR: -0.5, aL: 0.3, zR: 0.5, zL: -0.5, cu: 0.08, gi: 0.1, ag: 0.04, dz: -0.02, eL: 0.08, eR: -0.16, ab: 0.02, lR: 0.02, hx: 0.05 }], [0.24, { aR: -0.9, aL: 0.7, gi: 0.3, eR: -0.3, lR: 0.14, dz: 0.04 }, 's'], [0.46, { aR: 0.7, aL: -0.9, cu: -0.12, gi: -0.34, eR: 0.42, lR: 0.16, dz: 0.03, hx: 0 }, 'c'], [0.7, { eR: 0.36, lR: 0.2 }], [1, { aR: 0, aL: 0, zR: 0.2, zL: -0.2, cu: 0, gi: 0, ag: 0, eR: 0, lR: 0, eL: 0, dz: 0 }]]),
  // sorvete: de vez em quando leva à boca
  lambe: (u, t, p) => { const b = Math.pow(Math.max(0, Math.sin(p.gt * 1.7)), 2); return { aR: -1.05 - b * 1.05, zR: 0.05 - b * 0.4, hx: -0.04 + b * 0.1, hz: -b * 0.08, eL: 0.04, eR: -0.02, ab: 0.02 }; },
  // ============ sentimentos, com o corpo todo ============
  palmas: (u, t) => { const c = Math.abs(Math.sin(t * 11)), b = Math.abs(Math.sin(t * 5.5)); return { aR: -1.55, aL: -1.55, zR: lerp(0.3, -0.38, c), zL: lerp(-0.3, 0.38, c), ag: 0.05 * b, dx: Math.sin(t * 5.5) * 0.03, eL: 0.03, eR: -0.02, ab: 0.05, hz: Math.sin(t * 5.5) * 0.09 }; },
  pula: (u, t) => { const h = Math.abs(Math.sin(t * 7)), c = Math.max(0, 0.34 - h) * 0.42; return { aR: -2.75 + c * 4, aL: -2.75 + c * 4, zR: 0.35 + h * 0.2, zL: -0.35 - h * 0.2, y: h * 0.26, ag: c, lL: h * 0.07, lR: h * 0.05, eL: -0.05 * h, eR: 0.05 * h, ab: 0.04, hx: -0.1 }; },
  susto: (u, t) => ({ aR: -0.9, aL: -0.9, zR: 1.05, zL: -1.05, cu: -0.14, y: t < 0.22 ? Math.sin(t / 0.22 * Math.PI) * 0.16 : 0, ag: 0.03, dz: -0.06, eL: 0.08, eR: -0.12, ab: 0.05, hx: -0.1 }),
  triste: (u, t) => ({ aR: -0.16, aL: -0.16, zR: 0.02, zL: -0.02, cu: 0.16, ag: 0.03, eL: 0.03, eR: -0.02, hx: 0.24, hz: Math.sin(t * 1.6) * 0.06 }),
  pensa: (u, t) => ({ aR: -2.05, zR: -0.62, aL: -0.75, zL: 0.5, dx: 0.04, bz: -0.04, eL: 0.09, eR: 0, ab: 0.02, gi: -0.1, hz: 0.13 + Math.sin(t * 1.4) * 0.04, hx: -0.08 }),
  conta: (u, t) => ({ aR: -0.8 - Math.sin(t * 4.2) * 0.42, aL: -0.62 + Math.sin(t * 4.2 + 1) * 0.34, zR: 0.28, zL: -0.28, gi: Math.sin(t * 2.1) * 0.12, dx: Math.sin(t * 2.1) * 0.02, eL: 0.04, eR: -0.04, ab: 0.02, hz: Math.sin(t * 3.1) * 0.06 }),
  boceja: u => { const b = Math.sin(u * Math.PI); return { aR: -2.25 * b, zR: -0.5 * b, aL: -2.6 * b * (u > 0.4 ? 1 : 0.2), zL: -0.6 * b, hx: -0.24 * b, cu: -0.12 * b, y: 0.02 * b, ab: 0.04 * b }; },
  estica: (u, t) => { const b = Math.sin(u * Math.PI); return { aR: -2.95 * b, aL: -2.95 * b, zR: 0.3 * b, zL: -0.3 * b, hx: -0.2 * b, cu: -0.14 * b, bz: Math.sin(u * Math.PI * 2) * 0.12, y: 0.05 * b, ab: 0.04 * b }; },
  frio: (u, t) => { const s = Math.sin(t * 15) * 0.1; return { aR: -1.25 + s, aL: -1.25 - s, zR: -0.7, zL: 0.7, cu: 0.12, ag: 0.05, ab: -0.03, dx: Math.sin(t * 22) * 0.012, hx: 0.08 }; },
  aceno: (u, t) => ({ aR: -2.75, zR: 0.32 + Math.sin(t * 13) * 0.32, dx: -0.02, bz: 0.05, eL: 0.03, eR: -0.03, ab: 0.03, hz: Math.sin(t * 6.5) * 0.06 }),
  // ============ ofícios dos vizinhos ============
  varre: (u, t) => { const s = Math.sin(t * 3.4); return { rx: 0.06 + s * 0.12, ry: 0.8, rz: 0.24, cu: 0.14, gi: s * 0.36, ag: 0.02, dx: s * 0.04, eL: 0.1, eR: -0.08, ab: 0.04, hx: 0.1, fi: 2.55, yw: s * 0.55, md: 0.28 }; },
  limpa: (u, t) => { const c = Math.cos(t * 6.4), s = Math.sin(t * 6.4); return { rx: 0.08 + c * 0.17, ry: 0.68, rz: 0.4 + s * 0.05, lx: -0.2, ly: 0.64, lz: 0.32, cu: 0.18, gi: -c * 0.14, dx: c * 0.03, eL: 0.07, eR: -0.06, ab: 0.03, hx: 0.06 }; },
  aperta: (u, t) => { const s = Math.max(0, Math.sin(t * 5)); return { rx: 0.14 - s * 0.1, ry: 0.62 + s * 0.12, rz: 0.4, lx: -0.08, ly: 0.58, lz: 0.42, cu: 0.24, gi: -s * 0.2, ag: 0.07, dz: s * 0.02, eL: 0.13, eR: -0.12, ab: 0.05, hx: 0.05, fi: 1.35 - s * 0.7 }; },
  costura: (u, t) => ({ aR: -1.35 + Math.sin(t * 6) * 0.22, zR: -0.2 + Math.sin(t * 6) * 0.2, aL: -1.2, zL: 0.24, gi: Math.sin(t * 6) * 0.05, dx: 0.02, eL: 0.05, eR: -0.02, hx: 0.24 }),
  digita: (u, t) => ({ aR: -1.45 + (Math.sin(t * 17) > 0.6 ? 0.08 : 0), zR: -0.22, aL: -1.2, zL: 0.36, dx: 0.03, bz: -0.03, eL: 0.07, eR: 0, hx: 0.24, hz: Math.sin(t * 0.9) * 0.05 }),
  anota: (u, t) => ({ aR: -1.25 + Math.sin(t * 9) * 0.07, zR: -0.34 + Math.sin(t * 2.3) * 0.12, aL: -1.3, zL: 0.2, dx: -0.02, eL: 0, eR: 0.06, hx: 0.24 }),
  le: (u, t) => ({ aR: -1.35, zR: -0.24, aL: -1.35, zL: 0.24, dx: Math.sin(t * 0.5) * 0.02, eL: 0.05, eR: -0.02, hx: 0.24, hz: Math.sin(t * 0.7) * 0.08 }),
  // ============ Leiteria e Banquinha ============
  // despeja: levanta e vira de verdade o que está nas mãos
  despeja: (u, t, p) => { const b = p.dur > 3 ? gEntra(t, 0.4) * 0.85 : Math.sin(Math.min(1, u * 1.1) * Math.PI); if (p.pr) p.pr.rotation.x = b * 0.95; return { aR: -1.3 - b * 0.4, aL: -1.3 - b * 0.4, zR: -0.1, zL: 0.1, cu: 0.04 + b * 0.1, y: 0.02 * b, dz: b * 0.04, eL: 0.1, eR: -0.08, ab: 0.03, hx: 0.08 }; },
  mexe: (u, t) => { const c = Math.cos(t * 5.4), s = Math.sin(t * 5.4); return { rx: 0.05 + c * 0.11, ry: 0.82, rz: 0.36 + s * 0.06, lx: -0.2, ly: 0.64, lz: 0.32, cu: 0.12, gi: -c * 0.12, dx: c * 0.03, dz: s * 0.02, eL: 0.07, eR: -0.06, ab: 0.03, hx: 0.12, fi: 3 - s * 0.16 }; },
  bate: (u, t) => { const c = Math.cos(t * 15), s = Math.sin(t * 15); return { rx: 0.02 + c * 0.06, ry: 0.78 + s * 0.04, rz: 0.36, lx: -0.14, ly: 0.6, lz: 0.36, cu: 0.16, gi: 0.12 + c * 0.03, ag: 0.02, dx: c * 0.008, eL: 0.09, eR: -0.07, ab: 0.04, hx: 0.12, fi: 2.7 + s * 0.12 }; },
  prensa: poses([[0, { R: [0.1, 0.92, 0.3], L: [-0.1, 0.92, 0.3], cu: 0, ag: 0, y: 0.03, dz: 0, eL: 0.1, eR: -0.1, ab: 0.03, hx: 0 }], [0.42, { R: [0.09, 0.62, 0.38], L: [-0.09, 0.62, 0.38], cu: 0.32, ag: 0.07, y: 0, dz: 0.04, hx: 0.06 }, 'c'], [0.66, { R: [0.09, 0.6, 0.38], L: [-0.09, 0.6, 0.38] }], [1, { R: [0.12, 0.78, 0.3], L: [-0.12, 0.78, 0.3], cu: 0.06, ag: 0, dz: 0, hx: 0 }]]),
  enrola: (u, t) => { const s = Math.sin(t * 17); return { rx: 0.07 + s * 0.05, ry: 0.7 - s * 0.03, rz: 0.36, lx: -0.07 + s * 0.05, ly: 0.7 + s * 0.03, lz: 0.36, cu: 0.1, bz: s * 0.02, ag: 0.01, eL: 0.05, eR: -0.04, ab: 0.02, hx: 0.16 }; },
  enche: poses([[0, { R: [0.18, 0.78, 0.32], L: [-0.14, 0.62, 0.36], cu: 0.1, gi: 0.14, ag: 0, eL: 0.07, eR: -0.06, ab: 0.02, hx: 0.12, fi: 2.8 }], [0.34, { R: [0.22, 0.7, 0.34], gi: 0.26, cu: 0.16 }], [0.62, { R: [-0.08, 0.84, 0.36], gi: -0.12, fi: 2.3 }], [1, { R: [0.1, 0.76, 0.32], gi: 0, cu: 0.1, fi: 2.7 }]]),
  // ============ ferraria ============
  // fole: pendura o peso do corpo no cabo
  fole: poses([[0, { R: [0.06, 1.06, 0.28], L: [-0.06, 1, 0.28], cu: 0, ag: 0, y: 0.03, dz: 0, eL: 0.09, eR: -0.1, ab: 0.05, hx: -0.06 }], [0.42, { R: [0.06, 0.62, 0.32], L: [-0.06, 0.56, 0.32], cu: 0.28, ag: 0.14, y: 0, dz: -0.05, hx: 0.05 }, 'c'], [0.58, { ag: 0.15 }], [1, { R: [0.06, 1, 0.28], L: [-0.06, 0.94, 0.28], cu: 0.02, ag: 0.01, dz: 0, hx: 0 }]]),
  // bigorna: a esquerda segura o ferro na tenaz, a direita desce o martelo de cima
  malha: poses([[0, { R: [0.22, 0.78, 0.28], L: [-0.16, 0.6, 0.38], cu: 0.1, gi: 0.12, ag: 0.03, dz: 0, eL: 0.13, eR: -0.13, ab: 0.06, hx: 0, fi: 0.7 }], [0.24, { R: [0.3, 1.08, 0.04], cu: -0.06, gi: 0.42, dz: -0.05, fi: -0.7 }, 's'], [0.45, { R: [0.04, 0.68, 0.42], cu: 0.24, gi: -0.16, ag: 0.06, dz: 0.04, hx: 0.04, fi: 1.7 }, 'c'], [0.56, { R: [0.06, 0.8, 0.38], cu: 0.18, fi: 1.35 }, 's'], [1, { R: [0.2, 0.78, 0.28], cu: 0.1, gi: 0.12, ag: 0.03, dz: 0, hx: 0, fi: 0.8 }]]),
  mergulha: poses([[0, { aR: -1.3, aL: -1.3, zR: -0.1, zL: 0.1, cu: 0, ag: 0, dz: 0, eL: 0.08, eR: -0.08, ab: 0.05, hx: 0 }], [0.32, { aR: -0.72, aL: -0.72, cu: 0.34, ag: 0.1, dz: 0.03, hx: -0.08 }], [0.8, { cu: 0.36, ag: 0.11 }], [1, { aR: -0.9, aL: -0.9, cu: 0.1, ag: 0.02, dz: 0 }]]),
  // ============ Rancho do Lenhador ============
  // serra de dois: um puxa enquanto o outro empurra. O pé da frente firma e o corpo inteiro vai e volta
  serrar: () => vaivem(Math.sin(Lenhador.fs * 8)), serrar2: () => vaivem(-Math.sin(Lenhador.fs * 8)),
  empurra: (u, t) => { const s = Math.sin(t * 4.4); return { aR: -1.4 - s * 0.1, aL: -1.4 - s * 0.1, zR: -0.1, zL: 0.1, cu: 0.28 + s * 0.06, ag: 0.07 + s * 0.02, dz: 0.03 + s * 0.03, eL: 0.16, eR: -0.22, ab: 0.02, hx: 0.04 }; },
  ombro: (u, t, p) => { const v = Math.min(1, p.vv || 0); return { aR: -2.5, zR: 0.12, aL: -0.35 + Math.sin(p.tp) * 0.3 * v, zL: -0.1, cu: 0.06, ag: 0.03, dx: 0.02, bz: 0.05 + Math.sin(p.tp) * 0.04 * v, hx: 0, hz: -0.12 }; },
});
function vaivem(s) { return { aR: -1.18 - s * 0.34, aL: -1.18 - s * 0.34, zR: -0.24, zL: 0.24, cu: 0.2 + s * 0.12, gi: -0.16, ag: 0.06, dz: s * 0.06, eL: 0.17, eR: -0.18, ab: 0.02, hx: 0.02 }; }
