'use strict';
// ============================================================
// luzes.js — iluminação da fazenda: postes, lanternas, refletores e varais. A luz ilumina de verdade tudo o que está em volta.
// Vendidas no Trem Bão e na aba Luzes do modo de arrumar.
// ============================================================
IC.lampada = icPx(['....xxxx....', '...x....x...', '..x..xx..x..', '..x.xxxx.x..', '..x..xx..x..', '..x..xx..x..', '...x.xx.x...', '....xxxx....', '............', '....xxxx....', '....xxxx....', '.....xx.....']);
model('estaca', g => { g.b(0.07, 0.4, 0.07, 0, 0, 0, 0x3d4152, { r: 0 }); g.b(0.22, 0.15, 0.22, 0, 0.36, 0, 0xffe6ac, { r: 0, glow: 2 }); g.b(0.32, 0.07, 0.32, 0, 0.5, 0, 0x3d4152, { r: 0.01 }); });
model('tocha', g => { for (let i = 0; i < 4; i++) g.b(0.11, 0.3, 0.11, 0, i * 0.3, 0, i % 2 ? 0xc99a4a : 0xb3843a, { r: 0.02 }); g.c(0.15, 0.09, 0.22, 0, 1.18, 0, 0x7a4a22, { seg: 8 }); g.s(0.13, 0, 1.52, 0, 0xffb43a, { det: 1, glow: 20.4, sy: 1.5 }); g.s(0.07, 0, 1.5, 0.05, 0xfff0a0, { det: 1, glow: 21, sy: 1.4 }); });
model('pote', g => { g.c(0.25, 0.25, 0.5, 0, 0.02, 0, [0x7fb8c8, 0xc4e6ec], { seg: 14 }); g.c(0.19, 0.24, 0.06, 0, 0.52, 0, 0xc4e6ec, { seg: 14 }); g.c(0.2, 0.2, 0.07, 0, 0.57, 0, [0x8a93a3, 0xdfe5ee], { seg: 14 }); g.b(0.05, 0.34, 0.03, -0.17, 0.12, 0.19, 0xffffff, { r: 0 }); for (const [x, y, z, s] of [[0.03, 0.18, 0.24, 0.12], [0.13, 0.36, 0.21, 0.07], [-0.07, 0.38, 0.24, 0.06]]) g.b(s, s, 0.05, x, y, z, 0xf4ff8a, { r: 0, glow: 2.4 }); });
model('lampiao', g => { peF(g, 1.78, 0.05); for (const l of [-1, 1]) curvo(g, [[0.02 * l, 1.42], [0.13 * l, 1.5], [0.2 * l, 1.62], [0.17 * l, 1.74], [0.09 * l, 1.76]], 'x', 0.036, FERROV[1]); lantF(g, 0, 1.88, 0, 1.12); });
model('poste2', g => {
  peF(g, 2.5, 0.05); for (const l of [-1, 1]) { curvo(g, [[0.02 * l, 1.94], [0.2 * l, 1.86], [0.4 * l, 1.88], [0.55 * l, 1.98], [0.62 * l, 2.14]], 'x', 0.055, FERROV[1]); curvo(g, [[0.03 * l, 2.3], [0.16 * l, 2.26], [0.24 * l, 2.14], [0.2 * l, 2.02], [0.12 * l, 2.02]], 'x', 0.036, FERROV[1]); g.c(0.12, 0.05, 0.08, l * 0.62, 2.13, 0, LATAOV, { seg: 8 }); g.s(0.185, l * 0.62, 2.38, 0, 0xffecc0, { det: 2, glow: 2.2 }); g.b(0.07, 0.09, 0.02, l * 0.62 - 0.05, 2.42, 0.17, 0xffffff, { r: 0, glow: 2 }); g.c(0.04, 0.085, 0.05, l * 0.62, 2.54, 0, LATAOV, { seg: 8 }); }
  g.c(0.03, 0.09, 0.16, 0, 2.48, 0, FERROV, { seg: 7 }); g.s(0.06, 0, 2.7, 0, LATAOV, { det: 1 });
});
model('refletor', g => { const d = 0x8a92a2, k = 0x3d4152; g.c(0.08, 0.13, 3.3, 0, 0, 0, d, { seg: 8 }); g.b(0.5, 0.16, 0.5, 0, 0, 0, PAL.stoneD, { r: 0.02 }); g.b(1.5, 0.1, 0.1, 0, 3.2, 0, k, { r: 0 }); for (const s of [-1, 0, 1]) { g.push(s * 0.52, 3.3, 0.1, 0, 1, 0.7); g.b(0.4, 0.32, 0.2, 0, 0, 0, k, { r: 0.03 }); g.b(0.32, 0.24, 0.05, 0, 0.04, 0.12, 0xfff6d8, { r: 0, glow: 2.4 }); g.pop(); } });
model('varal', g => { for (const s of [-1, 1]) { g.c(0.06, 0.08, 2.3, s * 1.9, 0, 0, PAL.woodD, { seg: 7 }); g.s(0.09, s * 1.9, 2.36, 0, PAL.wood, { det: 1 }); } const C = [0xffe08a, 0xffc85a, 0xffe08a, 0xffb84a]; for (let i = 0; i <= 14; i++) { const t = i / 14, x = -1.85 + t * 3.7, y = 2.26 - Math.sin(t * Math.PI) * 0.55; g.b(0.29, 0.03, 0.03, x, y, 0, 0x3d2818, { r: 0 }); if (i % 2) { g.b(0.04, 0.07, 0.04, x, y - 0.08, 0, 0x3d2818, { r: 0 }); g.s(0.085, x, y - 0.14, 0, C[(i >> 1) % 4], { det: 1, glow: 2 }); } } });
// luz: [raio x, raio z] · alt: altura da lâmpada · pts: várias lâmpadas no mesmo enfeite, [lado, frente, rx, rz]
{
  const N = (id, nm, w, p, lv, c, o) => { const d = { id, nm, w, h: 1, p, lv, c, o, g: 'luz' }; DECO.push(d); DECB[id] = d; };
  N('estaca', 'Luminária de caminho', 1, 90, 1, 0.12, { luz: [1.8, 1.6], alt: 0.5, hs: 0.55 }); N('tocha', 'Tocha de bambu', 1, 150, 1, 0.14, { luz: [2.3, 2], alt: 1.55, hs: 0.8 }); N('pote', 'Pote de vaga-lumes', 1, 260, 2, 0.2, { luz: [1.9, 1.6], alt: 0.3, hs: 0.6 }); N('lampiao', 'Lampião antigo', 1, 650, 3, 0.18, { luz: [3.6, 3.2], alt: 2.15, hs: 0.9 }); N('varal', 'Varal de luzes', 4, 1100, 4, 0, { r: 1, pe: [[-1.9, 0], [1.9, 0]], pts: [[-1.2, 0.2, 2.2, 1.9], [0, 0.2, 2.2, 1.9], [1.2, 0.2, 2.2, 1.9]] }); N('poste2', 'Poste duplo', 1, 1400, 5, 0.16, { r: 1, pts: [[-0.62, 0, 3.4, 3.1], [0.62, 0, 3.4, 3.1]], alt: 2.42, hs: 1 }); N('refletor', 'Refletor', 1, 4800, 7, 0.2, { r: 1, pts: [[0, 2.4, 6.4, 5.2]], alt: 0 });
  for (const [id, alt, hs] of [['poste', 2.42, 1], ['lanterna', 0.95, 0.7], ['fogueira', 0.5, 1.2]]) { DECB[id].g = 'luz'; DECB[id].o.alt = alt; DECB[id].o.hs = hs; } DECB.poste.o.luz = [3.4, 3]; DECB.lanterna.o.luz = [2.5, 2.2]; DECB.fogueira.o.luz = [4, 3.4];
}
const Luzes = {
  // pontos de luz de um enfeite: [x, z, rx, rz, altura da lâmpada, tamanho do brilho]
  de(e) { const o = DECB[e[0]].o, r = e[3], q = (a, b) => [e[1] + a * Math.cos(r) + b * Math.sin(r), e[2] - a * Math.sin(r) + b * Math.cos(r)]; if (o.pts) return o.pts.map(p => [...q(p[0], p[1]), p[2], p[3], o.alt || 0, o.hs || 0]); return [[...q(0, e[0] === 'poste' ? 0.56 : 0), o.luz[0], o.luz[1], o.alt || 0, o.hs || 0]]; },
  // melhores lugares na beira dos caminhos, longe das luzes que já existem
  lugares(n) {
    const O = Sitio.ocupa(), T = Sitio.luz.map(l => [l[0], l[1]]), C = [], V = [[0, -1], [0, 1], [-1, 0], [1, 0]]; for (let j = 0; j < FZ.h; j++) for (let i = 0; i < FZ.w; i++) { const x = FZ.x0 + i + 0.5, z = FZ.z0 + j + 0.5; if (O[j * FZ.w + i] || Sitio.chao(x, z) || tileAt(x, z) >= 0 || blocked(x, z, 0.3)) continue; const v = V.find(q => Sitio.chao(x + q[0], z + q[1])); if (v) C.push([x, z, Math.atan2(v[0], v[1])]); }
    const R = []; const casa = Sitio.pt('casa', 0, 5); while (R.length < n && C.length) { let b = null, bd = 5.2; for (const c of C) { let d = 99; for (const t of T) d = Math.min(d, dist(c[0], c[1], t[0], t[1])); d = Math.min(d, 9) - dist(c[0], c[1], casa[0], casa[1]) * 0.03; if (d > bd) { bd = d; b = c; } } if (!b) break; R.push(b); T.push([b[0], b[1]]); } return R;
  },
  // o kit chega na caixa e já fica nos melhores lugares; o que sobrar vai para o estoque
  instala(n) { const L = this.lugares(n); for (const [x, z, r] of L) { Sitio.DE.push(['poste', x, z, Math.round(r / (Math.PI / 2)) * Math.PI / 2, 1, 2]); if (S.dg && S.dg.poste > 0 && !--S.dg.poste) delete S.dg.poste; spark(x, 2.3, z, [0xffe27a, 0xffffff], 8, { s: 1, up: 1.4, r: 0.07 }); } if (L.length) { Sitio.grava('de'); Sitio.monta('d'); } },
  poe(id) { Phone.close(true); Obra.abre('luz'); if (mode !== 'obra') return; Obra.tool = { k: 'deco', id }; Obra.painel(); Obra.barra(); },
};
$('b-obra').innerHTML = svg('martelo');
