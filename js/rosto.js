'use strict';
// ============================================================
// rosto.js — o rosto de cada um: olhos e boca mudam com o que a pessoa sente, e todo mundo pisca
// humor: '' | feliz | surpresa | triste | pensa | sono · no fim pode vir '+f' (boca falando) ou '+p' (piscando)
// ============================================================
const Rosto = {
  // uma linha curva feita de pedacinhos: sobe nas pontas (c > 0) ou desce (c < 0)
  arco(g, x, y, w, c, e, cor, z, n) { n = n || 5; for (let i = 0; i < n; i++) { const u = i / (n - 1) * 2 - 1; g.b(w / n + 0.006, e, 0.014, x + u * w * 0.42, y + u * u * c, z, cor, { r: 0 }); } },
  bola(g, cor, x, y, z, a, b, p) { g.put(gBlob(1, 1, 0), cor, x, y, z, { sx: a, sy: b, sz: p || 0.016 }); },
  olhos(g, l, ex, esc) {
    const [h, m] = (ex || '').split('+'), R = RETRATO.on, K = 0x2b2430, cor = OLHOS[l.olho || 0], X = R ? esc ? 0.09 : 0.095 : 0.1, Y = R ? 0.183 : 0.172;
    for (const s of [-1, 1]) {
      const x = s * X; if (h === 'feliz' || (l.cara === 1 && !h) || (l.cara === 1 && h === 'pensa')) { this.arco(g, x, Y + 0.022, 0.1, -0.034, R ? 0.024 : 0.028, K, 0.2, 5); if (l.cil) g.b(0.03, 0.02, 0.014, x + s * 0.06, Y + 0.004, 0.2, K, { r: 0, rz: s * -0.5 }); continue; } // olhos fechados de alegria
      if (m === 'p') { if (esc && !R) this.bola(g, shade(SKINS[l.skin], 0.8), x, Y, 0.19, 0.062, 0.05); this.arco(g, x, Y - 0.026, 0.1, 0.014, R ? 0.02 : 0.026, K, 0.202, 5); if (l.cil) g.b(0.03, 0.02, 0.014, x + s * 0.062, Y - 0.018, 0.202, K, { r: 0 }); continue; }
      const gr = h === 'surpresa', sn = h === 'sono', tr = h === 'triste', pe = h === 'pensa', dx = pe ? 0.018 : 0, dy = pe ? 0.018 : tr ? -0.014 : 0;
      if (R) {
        this.bola(g, 0xffffff, x, Y, 0.196, gr ? 0.064 : 0.056, gr ? 0.09 : 0.078); this.bola(g, l.olho ? cor : K, x + dx - s * 0.004, Y + dy, 0.204, gr ? 0.034 : 0.042, gr ? 0.052 : 0.064); if (l.olho) this.bola(g, K, x + dx - s * 0.004, Y + dy, 0.211, 0.02, 0.036, 0.012);
        g.b(0.028, 0.034, 0.012, x + dx + 0.012, Y + dy + 0.014, 0.224, 0xffffff, { r: 0 }); g.b(0.014, 0.016, 0.012, x + dx - 0.016, Y + dy - 0.036, 0.22, 0xd9cfe2, { r: 0 });
      } else { if (esc || gr) { if (gr) this.bola(g, 0xfff4e4, x, Y + 0.002, 0.19, 0.066, 0.094, 0.022); else g.b(0.04, 0.056, 0.012, x + s * 0.026, Y + 0.004, 0.214, 0xfff4e4, { r: 0 }); } this.bola(g, cor, x + dx, Y + dy, 0.2, 0.036, gr ? 0.052 : 0.064, 0.02); if (l.olho) g.b(0.05, 0.05, 0.012, x + dx, Y + dy + 0.025, 0.21, K, { r: 0 }); }
      // pálpebra, cílio e sobrancelha: é aqui que a expressão mora
      const top = Y + (gr ? 0.084 : R ? 0.07 : 0.072), sk = SKINS[l.skin]; if (sn || tr) { g.b(0.14, sn ? 0.085 : 0.044, 0.03, x, sn ? Y : Y + 0.05, 0.206, shade(sk, 0.94), { r: 0, rz: tr ? -s * 0.24 : 0 }); g.b(0.116, 0.018, 0.034, x, sn ? Y - 0.004 : Y + 0.042, 0.206, K, { r: 0, rz: tr ? -s * 0.24 : 0 }); }
      else if (l.cil && !R) { g.b(0.086, 0.02, 0.014, x + s * 0.006, top - 0.012, 0.2, K, { r: 0 }); g.b(0.022, 0.034, 0.014, x + s * 0.056, top - 0.012, 0.196, K, { r: 0 }); } // cílio reto: inclinado, parecia sobrancelha brava
      else if (R) { this.arco(g, x, top, l.cil ? 0.106 : 0.1, -0.018, l.cil ? 0.018 : 0.014, K, R ? 0.21 : 0.2, 5); if (l.cil) g.b(0.03, 0.02, 0.014, x + s * 0.066, top + (R ? -0.004 : -0.002), R ? 0.208 : 0.194, K, { r: 0, rz: s * 0.55 }); }
      if (R && (gr || tr || pe)) { const hc = shade(HAIRC[l.hc], 0.62), up = gr ? 0.066 : pe ? (s > 0 ? 0.06 : 0.024) : 0.03; g.b(0.092, 0.022, 0.016, x, top + up, 0.242, hc, { r: 0, rz: tr ? -s * 0.36 : gr ? s * 0.1 : pe && s < 0 ? 0.14 : 0 }); }
    }
  },
  boca(g, l, ex) {
    const [h, m] = (ex || '').split('+'), R = RETRATO.on, b = l.boca || 0, lab = b > 1, cor = lab ? BOCAS[b] : 0x9c3f38, D = 0x6e1f2c, L = 0xf0797c, f = m === 'f', z = 0.198, abre = (a, c, y) => { if (lab) this.bola(g, cor, 0, y, z - 0.002, a + 0.016, c + 0.014); this.bola(g, D, 0, y, z + 0.003, a, c); if (R && c > 0.022) this.bola(g, L, 0, y - c * 0.5, z + 0.009, a * 0.6, c * 0.38, 0.012); };
    if (h === 'surpresa') { abre(f ? 0.034 : 0.026, f ? 0.042 : 0.034, 0.062); return; }
    if (h === 'feliz') { const w = f ? 0.062 : 0.068, a = f ? 0.05 : 0.036; if (lab) g.b(w * 1.1, 0.02, 0.012, 0, 0.07 - a - (f ? 0.004 : 0), z + 0.001, cor, { r: 0 }); for (let i = 0; i < 4; i++) g.b((w * 2 - 0.006) * Math.sqrt(1 - i * i / 17), a / 4 + 0.004, 0.012, 0, 0.082 - (i + 1) * a / 4 - (f ? 0.004 : 0), z + 0.002, i > 2 && R && !lab ? L : D, { r: 0 }); g.b(w * 1.8, 0.018, 0.014, 0, 0.078, z + 0.003, 0xffffff, { r: 0 }); return; }
    if (f) { abre(R ? 0.038 : 0.04, R ? 0.03 : 0.028, 0.062); return; }
    if (h === 'triste') { this.arco(g, 0, 0.066, 0.088, -0.024, lab ? 0.022 : 0.018, cor, z, 5); return; }
    if (h === 'pensa') { g.b(0.05, lab ? 0.03 : 0.02, 0.012, 0.018, 0.06, z, cor, { r: 0, rz: 0.16 }); return; }
    if (h === 'sono') { abre(0.02, 0.018, 0.064); return; }
    if (b === 1) { g.b(0.13, 0.055, 0.012, 0, 0.045, 0.197, 0x9c3f38, { r: 0 }); g.b(0.11, 0.025, 0.014, 0, 0.075, 0.198, 0xffffff, { r: 0 }); return; }
    if (R) { this.arco(g, 0, 0.054, 0.1, 0.024, lab ? 0.026 : 0.018, cor, z, 5); } else g.b(b ? 0.09 : 0.07, b ? 0.045 : 0.03, 0.012, 0, 0.062, 0.197, cor, { r: 0 });
  },
  // retrato de perto, da cintura para cima, com a expressão pedida
  busto(k, id, ex) {
    const q = GENTE[id] || rosto(id), p = new Person(q.l, vestido(q.w)), h = (ex || '').split('+')[0]; p.anim(0, 0); for (const m of [p.lL, p.lR, p.sk, p.tool]) if (m && m.parent) m.parent.remove(m); p.g.scale.setScalar(1.3); p.cara(ex || '');
    p.he.rotation.set(h === 'triste' ? 0.14 : h === 'surpresa' ? -0.1 : h === 'pensa' ? -0.06 : 0, 0, h === 'feliz' ? 0.07 : h === 'pensa' ? -0.1 : h === 'triste' ? -0.05 : 0); if (h === 'surpresa') p.he.position.y += 0.02; return thumbObj(k, p.g, 0.14, 0.05, 1, { y: 1.3, r: 0.53 });
  },
};

// ---------- gestos: u = de 0 a 1, do começo ao fim · t = segundos no gesto · devolve braços, tronco, cabeça e punho ----------
const _on = (a, b, u) => smooth(a, b, u), GESTO = {
  // enxada, martelo, rede: levanta, desce com força e para um instante no fim
  usa: (u, t, p) => { const b = _on(0.3, 0.5, u), f = p.tool.visible; return { aR: u < 0.3 ? -2.35 : lerp(-2.35, f ? -0.95 : -0.5, b), zR: 0.05, cu: lerp(-0.06, 0.24, b), tx: f ? lerp(0.7, 1.75, b) : 0, hx: 0.12 * b }; },
  rega: (u, t) => ({ aR: -1.0 + Math.sin(t * 9) * 0.07, zR: 0.12 + Math.sin(t * 5) * 0.12, cu: 0.14, tx: 1.62, hx: 0.14 }),
  semeia: (u, t) => ({ aR: -0.95 - Math.sin(u * Math.PI) * 0.35, zR: lerp(-0.5, 0.75, _on(0.15, 0.7, u)), aL: -0.85, zL: 0.25, cu: 0.16, hx: 0.16 }),
  mao: u => { const b = _on(0.1, 0.45, u) * (1 - _on(0.6, 1, u)); return { aR: lerp(-1.25, -0.8, b), aL: lerp(-1.25, -0.8, b), cu: lerp(0.08, 0.46, b), hx: 0.12 * b }; },
  colhe: u => { const b = 1 - _on(0.35, 0.8, u); return { aR: lerp(-1.55, -0.7, b), aL: lerp(-1.1, -0.7, b), tx: lerp(1.45, 0.5, b), cu: lerp(0.02, 0.44, b), hx: lerp(-0.08, 0.14, b) }; },
  rede: u => { const b = _on(0.25, 0.5, u); return { aR: lerp(-2.7, -0.85, b), zR: lerp(0.75, -0.35, b), cu: lerp(-0.08, 0.34, b), tx: lerp(-0.2, 1.05, b) }; },
  afaga: (u, t) => ({ aR: -1.0 + Math.sin(t * 13) * 0.2, zR: 0.02 + Math.cos(t * 13) * 0.16, aL: -0.35, cu: 0.42, hx: 0.1, hz: Math.sin(t * 6) * 0.05 }),
  entrega: u => { const b = _on(0, 0.35, u); return { aR: -1.38 * b, aL: -1.38 * b, zR: -0.12, zL: 0.12, cu: 0.16 * b, hx: 0.05 }; },
  ergue: (u, t) => ({ aR: -2.95, aL: -2.95, zR: 0.12, zL: -0.12, cu: -0.05, y: t < 0.34 ? Math.sin(t / 0.34 * Math.PI) * 0.2 : 0, hx: -0.06, hz: Math.sin(t * 3) * 0.05 }),
  palmas: (u, t) => { const c = Math.abs(Math.sin(t * 11)); return { aR: -1.55, aL: -1.55, zR: lerp(0.3, -0.38, c), zL: lerp(-0.3, 0.38, c), y: Math.abs(Math.sin(t * 5.5)) * 0.05, hz: Math.sin(t * 5.5) * 0.08 }; },
  pula: (u, t) => { const h = Math.abs(Math.sin(t * 7)); return { aR: -2.75, aL: -2.75, zR: 0.35 + h * 0.2, zL: -0.35 - h * 0.2, y: h * 0.26, hx: -0.1 }; },
  susto: (u, t) => ({ aR: -0.9, aL: -0.9, zR: 1.05, zL: -1.05, cu: -0.14, y: t < 0.22 ? Math.sin(t / 0.22 * Math.PI) * 0.16 : 0, hx: -0.1 }),
  triste: (u, t) => ({ aR: -0.16, aL: -0.16, zR: 0.02, zL: -0.02, cu: 0.14, hx: 0.3, hz: Math.sin(t * 1.6) * 0.06 }),
  pensa: (u, t) => ({ aR: -2.05, zR: -0.62, aL: -0.75, zL: 0.5, hz: 0.13 + Math.sin(t * 1.4) * 0.04, hx: -0.08 }),
  conta: (u, t) => ({ aR: -0.8 - Math.sin(t * 4.2) * 0.42, aL: -0.62 + Math.sin(t * 4.2 + 1) * 0.34, zR: 0.28, zL: -0.28, hz: Math.sin(t * 3.1) * 0.06 }),
  boceja: (u, t) => { const b = Math.sin(u * Math.PI); return { aR: -2.25 * b, zR: -0.5 * b, aL: -2.6 * b * (u > 0.4 ? 1 : 0.2), zL: -0.6 * b, hx: -0.24 * b, cu: -0.1 * b }; },
  estica: (u, t) => { const b = Math.sin(u * Math.PI); return { aR: -2.95 * b, aL: -2.95 * b, zR: 0.3 * b, zL: -0.3 * b, hx: -0.2 * b, cu: -0.12 * b, y: 0.03 * b }; },
  frio: (u, t) => { const s = Math.sin(t * 15) * 0.1; return { aR: -1.25 + s, aL: -1.25 - s, zR: -0.7, zL: 0.7, cu: 0.1, hx: 0.1, bz: Math.sin(t * 22) * 0.012 }; },
  aceno: (u, t) => ({ aR: -2.75, zR: 0.32 + Math.sin(t * 13) * 0.32, hz: Math.sin(t * 6.5) * 0.06 }),
  carrega: () => ({ aR: -1.2, aL: -1.2 }), pesca: (u, t) => ({ aR: -0.95, aL: -0.75, zR: 0.05 }),
  // ofícios: o que cada vizinho faz quando não tem ninguém por perto
  varre: (u, t) => { const s = Math.sin(t * 3.4); return { aR: -0.95, aL: -1.05, zR: -0.2 + s * 0.38, zL: 0.3 + s * 0.38, cu: 0.16, bz: s * 0.05, hx: 0.2 }; },
  limpa: (u, t) => ({ aR: -1.2 + Math.cos(t * 7) * 0.1, zR: Math.sin(t * 7) * 0.4, aL: -0.4, cu: 0.14, hx: 0.12 }),
  aperta: (u, t) => ({ aR: -1.15 + Math.max(0, Math.sin(t * 5)) * 0.45, aL: -0.95, zL: 0.3, cu: 0.24, hx: 0.16 }),
  costura: (u, t) => ({ aR: -1.35 + Math.sin(t * 6) * 0.22, zR: -0.2 + Math.sin(t * 6) * 0.2, aL: -1.2, zL: 0.24, hx: 0.24 }),
  digita: (u, t) => ({ aR: -1.45 + (Math.sin(t * 17) > 0.6 ? 0.08 : 0), zR: -0.22, aL: -1.2, zL: 0.36, hx: 0.24, hz: Math.sin(t * 0.9) * 0.05 }),
  anota: (u, t) => ({ aR: -1.25 + Math.sin(t * 9) * 0.07, zR: -0.34 + Math.sin(t * 2.3) * 0.12, aL: -1.3, zL: 0.2, hx: 0.24 }),
  le: (u, t) => ({ aR: -1.35, zR: -0.24, aL: -1.35, zL: 0.24, hx: 0.24, hz: Math.sin(t * 0.7) * 0.08 }),
};
// o que cada gesto leva na mão
{
  const T = (n, f) => { const g = new Geo(); f(g); _toolG[n] = g.build(); }, cabo = (g, h, c, a) => { g.push(0, -0.3, 0.05, 0, 1, a === undefined ? 0.9 : a); g.b(0.04, h, 0.04, 0, -0.2, 0, c || PAL.woodL, { r: 0 }); };
  T('rede', g => { cabo(g, 0.85); g.tor(0.2, 0.022, 0, 0.84, 0, 0xe5533f, {}); g.c(0.05, 0.19, 0.34, 0, 0.7, -0.17, [0xffffff, 0xe6f2f4], { axis: 'z', seg: 10 }); g.pop(); });
  T('pa', g => { cabo(g, 0.8); g.b(0.2, 0.28, 0.035, 0, 0.58, 0, PAL.metal, { r: 0.02 }); g.b(0.16, 0.035, 0.05, 0, -0.22, 0, PAL.woodD, { r: 0 }); g.pop(); });
  T('semente', g => { g.push(0.05, -0.34, 0.1, 0, 1, 0.85); g.b(0.21, 0.21, 0.17, 0, -0.14, 0, [0xc98a4a, 0xe8bd7a], { r: 0.05 }); g.b(0.17, 0.03, 0.13, 0, 0.06, 0, 0x8a5232, { r: 0.01 }); for (const [x, z] of [[-0.04, 0.02], [0.04, -0.02], [0, 0.03]]) g.s(0.03, x, 0.1, z, 0xf0d890, { det: 0 }); g.pop(); });
  T('vassoura', g => { cabo(g, 1.0, 0, 2.45); g.c(0.1, 0.17, 0.05, 0, 0.72, 0, 0xc9803a, { seg: 8 }); g.c(0.15, 0.09, 0.24, 0, 0.76, 0, [0xf6d27a, 0xd9a040], { seg: 8 }); g.pop(); });
  T('pano', g => { g.b(0.2, 0.05, 0.16, 0, -0.38, 0.07, 0xfff3d6, { r: 0.02 }); g.b(0.2, 0.052, 0.04, 0, -0.38, 0.07, 0xe5533f, { r: 0 }); });
  T('chave', g => { g.push(0, -0.3, 0.05, 0, 1, 1.2); g.b(0.06, 0.4, 0.035, 0, -0.1, 0, 0x9aa7b6, { r: 0 }); for (const s of [-1, 1]) g.b(0.05, 0.13, 0.04, s * 0.05, 0.28, 0, 0xb8c4d0, { r: 0, rz: s * -0.2 }); g.pop(); });
  T('fita', g => { g.b(0.05, 0.025, 0.3, 0, -0.35, 0.16, 0xffd23f, { r: 0 }); g.b(0.055, 0.2, 0.02, 0, -0.52, 0.3, 0xffd23f, { r: 0 }); g.c(0.06, 0.06, 0.05, -0.02, -0.38, 0.02, 0xf0629a, { seg: 8 }); });
  T('cel', g => { g.push(0, -0.36, 0.07, 0, 1, 1.0); g.b(0.13, 0.24, 0.03, 0, 0, 0, 0x2b2d3a, { r: 0.015 }); g.b(0.1, 0.19, 0.012, 0, 0.025, -0.02, 0x8fe0ff, { r: 0, glow: 0.7 }); g.pop(); });
  T('prancheta', g => { g.push(-0.12, -0.36, 0.1, 0, 1, 0.95); g.b(0.26, 0.34, 0.025, 0, 0, 0, 0xa8683e, { r: 0.01 }); g.b(0.21, 0.27, 0.02, 0, 0.02, -0.014, 0xffffff, { r: 0 }); for (let i = 0; i < 3; i++) g.b(0.15, 0.018, 0.008, 0, 0.08 + i * 0.07, -0.026, 0x9a6ad8, { r: 0 }); g.b(0.09, 0.04, 0.04, 0, 0.31, -0.01, 0x9aa7b6, { r: 0 }); g.pop(); });
  T('livro', g => { g.push(-0.14, -0.36, 0.1, 0, 1, 0.95); for (const s of [-1, 1]) { g.b(0.17, 0.25, 0.025, s * 0.085, 0, 0.012, 0x9a4530, { r: 0, ry: s * 0.24 }); g.b(0.15, 0.22, 0.03, s * 0.08, 0.015, -0.008, 0xfff6e2, { r: 0, ry: s * 0.24 }); } g.pop(); });
  T('caderno', g => { g.push(-0.12, -0.36, 0.1, 0, 1, 0.95); g.b(0.24, 0.3, 0.04, 0, 0, 0, 0x2f8f86, { r: 0.01 }); g.b(0.2, 0.25, 0.02, 0, 0.02, -0.02, 0xfff6e2, { r: 0 }); for (let i = 0; i < 4; i++) g.b(0.14, 0.014, 0.008, 0, 0.06 + i * 0.05, -0.032, i % 2 ? 0xe5533f : 0x5a6a8a, { r: 0 }); g.pop(); });
}
// ---------- rosto vivo: pisca sozinho, mexe a boca quando fala e guarda o sentimento por um tempo ----------
Object.assign(Person.prototype, {
  sente(h, d) { this.hu = h || ''; this.hd = d || 1.4; },
  fala(d) { this.fal = d; }, // segundos mexendo a boca
  mira(a) { this.mi = a; }, // para onde a cabeça olha, em relação ao mundo; sem nada, olha para a frente
  vida(dt, v) {
    if (this.hd > 0 && (this.hd -= dt) <= 0) this.hu = ''; if (this.pi === undefined) this.pi = 0.6 + Math.random() * 3; this.pi -= dt; if (this.pi < -0.12) this.pi = Math.random() < 0.18 ? 0.16 : 2 + Math.random() * 3.6; let m = ''; if (this.fal > 0) { this.fal -= dt; this.ft = (this.ft || 0) + dt; if ((this.ft / 0.11 | 0) % 2) m = '+f'; } else if (this.pi < 0 && this.hu !== 'feliz') m = '+p'; this.cara((this.hu || '') + m);
    let y = 0; if (this.mi !== undefined && this.mi !== null) { y = angTo(this.g.rotation.y, this.mi); y = Math.abs(y) > 2 ? 0 : clamp(y, -0.85, 0.85); } else if (v < 0.05 && this.act <= 0) { this.od = (this.od === undefined ? 2 : this.od) - dt; if (this.od < 0) { this.od = this.oy ? 2.5 + Math.random() * 4 : 0.9 + Math.random() * 1.2; this.oy = this.oy ? 0 : (Math.random() - 0.5) * 1.1; } y = this.oy || 0; } this.he.rotation.y += (y - this.he.rotation.y) * Math.min(1, dt * 7);
  },
  // o que está nas mãos: um objeto preso ao corpo, na frente do peito ou no alto
  leva(o, alto) { if (this.pr) { this.body.remove(this.pr); this.pr = null; } if (!o) return; this.pr = o; const e = 1 / this.g.scale.x; o.userData.e = o.userData.e || o.scale.clone(); o.scale.copy(o.userData.e).multiplyScalar(e); o.position.set(0, alto ? 1.5 : 0.52, alto ? 0.06 : 0.4); this.body.add(o); },
  guarda(dt) { // guarda-chuva, igual ao de quem passa na rua
    const q = S.rain > 0.3 && !this.sit; if (!q && !this.um) return; if (!this.um) { let n = 0; for (const c of JSON.stringify([this.look, this.wear, 1])) n = (n * 31 + c.charCodeAt(0)) & 1023; this.um = mesh(geo('gchuva' + n % 4), MAT.std); const e = 1 / this.g.scale.x; this.ue = e; this.um.position.set(0.3 * e, 0.86 * e, 0.16 * e); this.uk = q ? 1 : 0; this.g.add(this.um); }
    this.uk = clamp(this.uk + (q ? dt : -dt) * 3.4, 0, 1); const k = smooth(0, 1, this.uk), e = this.ue; this.um.scale.set((0.25 + 0.75 * k) * e, e, (0.25 + 0.75 * k) * e); this.um.visible = this.uk > 0.02;
  },
});
// ---------- cenas curtas no mundo: erguer o que achou, entregar um presente e a câmera que chega perto ----------
const Gesto = {
  L: [], on: null, // on = { k: 'ergue' | 'da', t, ... }: por um instante ninguém anda
  depois(t, f) { this.L.push([t, f]); }, // o efeito aparece quando a ferramenta bate, e não antes
  // figura em pixels para levar na mão
  figura(W, H, f) { const s = pxSprite(W, H, f, 8); s.center.set(0.5, 0.14); return s; }, // apoiada nas mãos, e não no meio da cabeça
  coisa(k) { const p = k.startsWith('d:'); return this.peca((p ? 'd_' : 'i_') + (p ? k.slice(2) : k)); },
  peca(n) { const m = mesh(geo(n), MAT.std), bb = new THREE.Box3().setFromObject(m), q = bb.getSize(new THREE.Vector3()), e = 0.62 / Math.max(q.x, q.y, q.z, 0.01); m.scale.setScalar(e); const g = new THREE.Group(), c = bb.getCenter(new THREE.Vector3()); m.position.set(-c.x * e, -bb.min.y * e, -c.z * e); g.add(m); return g; },
  // o que foi pescado, apanhado ou cavado voa até as mãos, a pessoa mostra e só então a ficha abre
  ergue(o, de, abre, nv) {
    stopAll(); inp.act = false; if (this.on) this.fim(); if (P.veh || Dentro.on && !Dentro.def.ergue || !P.body.g.visible) { abre(); return; } const b = P.body; b.act = 0; b.hold(''); b.sente(nv ? 'surpresa' : 'feliz', nv ? 0.5 : 60); scene.add(o); o.position.set(...de); $('stage').classList.add('cena'); this.on = { k: 'ergue', o, de, abre, t: 0, st: 0, nv, r0: P.ry };
  },
  // entrega de mão em mão: a pessoa estende, o vizinho recebe, olha e reage; depois vem a fala
  da(id, k, n, abre) {
    const v = Viz.g[id]; if (!v || P.veh || Dentro.on || !v.p.leva) { setTimeout(abre, 260); return; } stopAll(); const o = this.coisa(k), b = P.body; P.ry = Math.atan2(v.x - P.x, v.z - P.z); v.ry = P.ry + Math.PI; b.do('entrega', '', 0.85); b.leva(o); b.sente('feliz', 1.6); v.p.hold(''); v.p.act = 0; v.p.sente(n > 2 ? 'surpresa' : '', 1.1); Snd.play('ui'); $('stage').classList.add('cena'); this.on = { k: 'da', id, v, o, n, abre, t: 0, st: 0 };
  },
  // a ficha pequena, embaixo, para a pessoa aparecer mostrando o que achou
  ficha(o) { return `<div class="fl pgo"><div class="flr ${o.cl || ''}" style="--c:${o.c || '#8fd0ee'}">${o.im}</div><div class="flt"><small>${o.tag}</small><div class="fln"><b>${o.nm}</b></div><p>${o.tx}</p><div class="flb">${o.bt}</div></div></div>`; },
  fim() { const c = this.on; if (!c) return; this.on = null; $('stage').classList.remove('cena'); const b = P.body; b.act = 0; b.leva(null); if (c.o && c.o.parent) c.o.parent.remove(c.o); if (c.k === 'ergue') b.sente('feliz', 0.8); if (c.v && c.v.p.leva) c.v.p.leva(null); },
  passo(dt) {
    for (let i = this.L.length - 1; i >= 0; i--) if ((this.L[i][0] -= dt) <= 0) this.L.splice(i, 1)[0][1](); const c = this.on; P.body.tip += ((this.perto() ? -0.46 : -0.24) - P.body.tip) * Math.min(1, dt * 6); if (!c) { this.parado(dt); return; } c.t += dt; const b = P.body;
    if (c.k === 'ergue') {
      if (c.st === 0) { P.ry += angTo(P.ry, 0) * Math.min(1, dt * 11); const k = Math.min(1, c.t / 0.42); if (k > 0.45 && b.actK !== 'ergue') { b.do('ergue', '', 999); } c.o.position.set(lerp(c.de[0], P.x, k), lerp(c.de[1], 2.0, k) + Math.sin(k * Math.PI) * 0.7, lerp(c.de[2], P.z + 0.1, k)); if (k >= 1) { c.st = 1; scene.remove(c.o); P.ry = 0; b.leva(c.o, 1); b.sente('feliz', 999); Snd.play(c.nv ? 'nivel' : 'colhe'); buzz([20, 30, 40]); spark(P.x, 2.3, P.z, [0xffe27a, 0xffffff, 0xffb02e], c.nv ? 26 : 12, { s: 2, up: 2, r: 0.07, l: 0.8 }); } }
      else if (c.st === 1) { if (c.t > (c.nv ? 0.95 : 0.72)) { c.st = 2; c.abre(); if (!sheetOn) this.fim(); } } else if (!sheetOn) this.fim();
      if (this.on && c.st > 0 && c.nv && (c.br = (c.br || 0) - dt) < 0) { c.br = 0.28; spark(P.x + (Math.random() - 0.5) * 1.2, 2 + Math.random() * 0.8, P.z, [0xffe27a, 0xffffff], 1, { s: 0.2, up: 0.5, r: 0.06, g: 0.2, l: 0.7 }); }
    } else {
      const v = c.v; if (!Viz.g[c.id] || Viz.g[c.id] !== v || !v.p.leva) { const f = c.abre; this.fim(); f(); return; } v.ry = P.ry + Math.PI; if (c.st === 0 && c.t > 0.42) { c.st = 1; b.leva(null); v.p.leva(c.o); v.p.do('entrega', '', 0.6); Snd.play('colhe'); }
      else if (c.st === 1 && c.t > 0.95) { c.st = 2; const n = c.n; v.p.do(['triste', 'conta', 'palmas', 'pula'][n], '', [1.3, 1, 1.4, 1.6][n]); if (n > 1) v.p.leva(null); v.p.sente(['triste', '', 'feliz', 'feliz'][n], 5); if (n > 1) spark(v.x, 1.9, v.z, [0xf0506a, 0xffd0d8], n * 6, { s: 1.1, up: 2.2, r: 0.08, g: 1.2, l: 1 }); Snd.play(n > 1 ? 'meta' : n ? 'compra' : 'fecha'); if (n > 1) b.do(n > 2 ? 'palmas' : 'mao', '', n > 2 ? 0.9 : 0.01); }
      else if (c.st === 2 && c.t > [1.7, 1.6, 1.8, 2.1][c.n]) { const f = c.abre; this.fim(); f(); }
    }
  },
  // sem nada para fazer: espreguiça, pensa na vida, sente o frio e, tarde da noite, boceja
  parado(dt) {
    const b = P.body; if (mode !== 'play' || P.v > 0.05 || b.act > 0 || P.auto || P.path || P.veh || Pesca.st || Dentro.senta || Manha.on || Feira.on || Vale.pas || Carga.mao || b.sit) { this.oc = 0; return; } this.oc = (this.oc || 0) + dt; if (this.oc < 6.5) return; this.oc = -5 - Math.random() * 7; const h = S.time, no = h >= 21.5 || h < 5, fr = !Dentro.on && (Est.n() === 3 || S.rain > 0.3) && Math.random() < 0.6;
    if (no) { b.do('boceja', '', 1.5); b.sente('sono', 1.7); } else if (fr) b.do('frio', '', 2.2); else if (Math.random() < 0.55) { b.do('estica', '', 1.5); b.sente('feliz', 1.5); } else { b.do('pensa', '', 2.6); b.sente('pensa', 2.6); }
  },
  // uma alegria de corpo inteiro, quando a pessoa está de pé e livre
  festeja(k, d) { const b = P.body; if (P.veh || this.on || Pesca.st || Dentro.senta || b.sit || Carga.mao) return; b.do(k, '', d); b.sente('feliz', d + 0.6); },
  // enquadra a conversa, ou o achado, na parte da tela que está livre. A distância da câmera não muda
  perto() { if (Dentro.on || P.veh || Visita.on || Feira.on) return null; if (this.on) return this.on.v ? [(P.x + this.on.v.x) / 2, (P.z + this.on.v.z) / 2] : [P.x, P.z]; if (!sheetOn || !Viz.con || !$('sheet-b').classList.contains('fala')) return null; const v = Viz.g[Viz.con]; return v && dist(v.x, v.z, P.x, P.z) < 4 ? [(P.x + v.x) / 2, (P.z + v.z) / 2] : null; },
  cam(dt, snap) { const q = this.perto(); if (!q) return false; PX.zoom(Lente.z(), dt, snap); const k = snap ? 1 : 1 - Math.exp(-dt * 5), h = gHalf(), baixo = sheetOn ? Math.min(0.62, $('sheet-b').offsetHeight / Math.max(1, $('stage').clientHeight)) : 0.3; lookX = lookZ = 0; camX += (q[0] - camX) * k; camZ += (q[1] - 0.7 + h * baixo * 0.95 - camZ) * k; camLift += (0 - camLift) * k; PX.look(camX, camLift, camZ); return true; },
};
// a expressão combina com o que está sendo dito
Rosto.humor = t => /n[ãa]o acredito|\?!|!\?|^(nossa|uau|eita|opa|ué|olha só)|quem diria|surpresa!/i.test(t) ? 'surpresa' : /saudade|triste|chor(ei|o|ava|ar|ou)\b|sozinh|perdi\b|perder|fal(ta|tou) d|foi embora|nunca mais|cansad|desculp|vergonha|preocup|\bdói|doeu|que pena|^ah\.\.\./i.test(t) ? 'triste' : /será que|pensando|penso|imagin|lembr(o|ei|ando)|dizia|quando eu era|há (muitos )?anos|sabe\?|hmm|talvez|não sei/i.test(t) && !/!/.test(t) ? 'pensa' : /!|obrigad|feliz|ador(o|ei)|amei|lind[oa]|delícia|orgulh|parabéns|sorri|\bri\b|riu/i.test(t) ? 'feliz' : '';
// nas histórias, cada fala tem a sua expressão, escolhida à mão: falas do capítulo | respostas (n = calma, f = alegria, s = surpresa, t = tristeza, p = pensamento)
const EXPR = {
  cida: ['npf|ff', 'ptp|ff', 'pft|ff', 'ntnp|f'], osvaldo: ['npn|fp', 'ftt|sf', 'fsf|ff', 'fsf|f'], tiao: ['snp|ff', 'fnp|nf', 'ptt|pt', 'sff|f'], lia: ['ptf|fn', 'sff|nf', 'spt|ft', 'nff|f'], nando: ['fpt|ff', 'fsn|ff', 'stp|ff', 'ffp|f'],
  bia: ['tsp|pf', 'nsp|fn', 'pnp|pf', 'fnf|f'], neusa: ['spt|sf', 'fnn|ff', 'tpt|tf', 'ffp|f'], jacira: ['nff|ff', 'fnp|ff', 'nts|ff', 'fsp|f'], helena: ['npf|fp', 'ssf|ff', 'sps|tf', 'fpf|f'],
};
const EXPV = [
  [/^(E eu não subi|Fiquei olhando a poeira|No começo foi medo|Vá logo, antes|Este aqui eu deixei|Aí o mato tomou)/, 'triste'], [/^(Shh|Tem alguém chamando|Ouviu\?|Falta uma coisa)/, 'surpresa'],
  [/^(Eu também quis|Eu ia com o meu|Foi neste pedaço|Espera aí|É aquele pedaço|Esperar\.|Escuta\.\.\.|É um sabiá|Mas hóspede|.{1,24} está olhando para o céu)/, 'pensa'],
  [/^(E paciência a gente|Hoje a janta|Milho cozido|É isso mesmo|O meu amigo foi|E repare em outra|E olha este terreiro|Eu seguro os pregos|Abre\. É|Você levantou|Abra as asas|A sua avó Cida|E pus pão|Passarinho a gente|Com chapéu|Sem chapéu)/, 'feliz'],
];
Rosto.doVo = t => { const e = EXPV.find(q => q[0].test(t)); return e ? e[1] : Rosto.humor(t); };
Rosto.cena = (id, cap, i, resp) => { const c = EXPR[id] && EXPR[id][cap], k = c && c.split('|')[resp ? 1 : 0][i]; return k ? { n: '', f: 'feliz', s: 'surpresa', t: 'triste', p: 'pensa' }[k] : undefined; };
// na conversa: o retrato mexe a boca enquanto o texto aparece, pisca e volta a sorrir
Rosto.conversa = (e, id, h) => { const b = 'f:' + id + ':' + (h || ''), s = k => { if (e.isConnected) e.src = icon(b + k); }; let vez = 0; const pisca = () => { if (!e.isConnected) return; if (!e.fala && h !== 'feliz') { s('+p'); setTimeout(() => { if (!e.fala) s(''); }, 120); } setTimeout(pisca, 1900 + Math.random() * 2600); }; setTimeout(pisca, 1700); return { boca() { vez ^= 1; e.fala = 1; s(vez ? '+f' : ''); }, para() { e.fala = 0; s(''); } }; };
