'use strict';
// ============================================================
// garagem.js — a garagem da fazenda em três etapas, com oficina (3.42)
// Quem já tinha a garagem fica com a primeira etapa pronta: a parede do fundo, o beiral e a prateleira. As vagas são as mesmas de sempre.
// S.gar = { n: etapa, de 1 a 3 } · S.veh[id].m = { mo, ec, ca } (melhorias, de 0 a 2) · S.veh[id].lv = dia em que o veículo foi lavado. Tudo opcional.
// Nada aqui pune ninguém: veículo sem lavar e sem melhoria é igual ao de sempre.
// O carro chamado vem andando até a pessoa, e o guardado vai andando até a vaga (Gar.traz). S.veh já guarda o lugar de chegada: só o desenho faz o caminho.
// ============================================================
IC.oficina = icPx(['........xx..', '.......xx...', '.......xx..x', '.......xxxxx', '......xxxxx.', '.....xxx....', '....xxx.....', '...xxx......', '.xxxx.......', 'xxxxx.......', 'x..xx.......', '...x........']);
IC.lavar = icPx(['...xx.......', '..x..x...x..', '..x..x..x.x.', '...xx....x..', '............', '..xxxxxxxx..', '.xxxxxxxxxx.', '.xxxxxxxxxx.', '.xxxxxxxxxx.', '..xxxxxxxx..', '............', '............']);
const GARE = [null, { nm: 'Garagem', dz: 'As vagas, a parede do fundo e o beiral.' }, { nm: 'Garagem com oficina', p: 8900, lv: 6, dz: 'Melhorias nos veículos e manutenção 20% mais barata.' }, { nm: 'Garagem completa', p: 48900, lv: 11, dz: 'Melhorias maiores, lava-jato e manutenção 35% mais barata.' }];
// o que dá para melhorar em cada veículo
const MELV = {
  mo: { nm: 'Motor', nb: 'Corrente e marchas', ic: 'raio', x: 5, tx: n => n ? `${n}% mais rápido` : 'Fica mais rápido' },
  ec: { nm: 'Economia', ic: 'bomba', x: 15, tx: n => n ? `Gasta ${n}% menos` : 'Gasta menos combustível' },
  ca: { nm: 'Carga', ic: 'caixa', x: 15, tx: n => n ? `Leva ${n}% a mais` : 'Leva mais produtos' },
};
{
  // letras de parede: cada x é um ponto da tela
  const F = { O: ['.xxx.', 'xx.xx', 'xx.xx', 'xx.xx', 'xx.xx', 'xx.xx', '.xxx.'], F: ['xxxxx', 'xx...', 'xx...', 'xxxx.', 'xx...', 'xx...', 'xx...'], I: ['xx', 'xx', 'xx', 'xx', 'xx', 'xx', 'xx'], C: ['.xxxx', 'xx...', 'xx...', 'xx...', 'xx...', 'xx...', '.xxxx'], N: ['xx..xx', 'xxx.xx', 'xxxxxx', 'xxxxxx', 'xx.xxx', 'xx..xx', 'xx..xx'], A: ['.xxx.', 'xx.xx', 'xx.xx', 'xxxxx', 'xx.xx', 'xx.xx', 'xx.xx'], G: ['.xxxx', 'xx...', 'xx...', 'xx.xx', 'xx.xx', 'xx.xx', '.xxxx'], R: ['xxxx.', 'xx.xx', 'xx.xx', 'xxxx.', 'xx.xx', 'xx.xx', 'xx.xx'], E: ['xxxxx', 'xx...', 'xx...', 'xxxx.', 'xx...', 'xx...', 'xxxxx'], M: ['xx...xx', 'xxx.xxx', 'xxxxxxx', 'xx.x.xx', 'xx...xx', 'xx...xx', 'xx...xx'] };
  const escreve = (g, t, x, y, z, c) => { const L = Array.from({ length: 7 }, (_, j) => t.split('').map(k => F[k][j]).join('.')), W = L[0].length; L.forEach((r, j) => { for (let i = 0; i < W; i++) { if (r[i] !== 'x') continue; let n = 1; while (r[i + n] === 'x') n++; g.b(n / 16, 0.0935, 0.03, x + (i + n / 2 - W / 2) / 16, y + (6 - j) * 0.092, z, c, { r: 0 }); i += n; } }); };
  const Z = -2.35, FR = Z + 0.07, ME = [PAL.woodD, PAL.woodL], cinz = [0x7d8696, 0xb9c4d2], pneu = 0x2b2d3a, W = 13.9;
  const pneuP = (g, x, y, z, r, a) => { g.c(r, r, 0.17, x, y, z, [0x23252f, 0x3a3d4a], { axis: a || 'z', seg: 14 }); g.c(r * 0.56, r * 0.56, 0.18, x, y, z, cinz, { axis: a || 'z', seg: 10 }); g.c(r * 0.2, r * 0.2, 0.19, x, y, z, 0x4a5262, { axis: a || 'z', seg: 8 }); };
  const lata = (g, x, y, z, c, h) => { g.c(0.085, 0.085, h || 0.17, x, y, z, c, { seg: 9 }); g.c(0.075, 0.075, 0.015, x, y + (h || 0.17), z, 0xe8ecf2, { seg: 9 }); };
  const prat = (g, x, y, w, L) => { g.b(w, 0.06, 0.3, x, y, FR + 0.12, ME, { r: 0 }); for (const s of [-1, 1]) g.b(0.05, 0.16, 0.2, x + s * (w / 2 - 0.12), y - 0.16, FR + 0.08, PAL.woodD, { r: 0 }); L.forEach(([c, h], i) => lata(g, x - w / 2 + 0.17 + i * (w - 0.34) / Math.max(1, L.length - 1), y + 0.06, FR + 0.13, c, h)); };
  // parede do fundo em tábuas de pé, com os esteios
  const parede = (g, h, c1, c2, est, viga) => { const n = 36, q = W / n; for (let i = 0; i < n; i++) g.b(q - 0.03, h, 0.1, -W / 2 + (i + 0.5) * q, 0.04, Z, i % 2 ? c1 : c2, { r: 0 }); g.b(W, h - 0.04, 0.06, 0, 0.02, Z - 0.04, shade(c1, 0.6), { r: 0 }); for (const x of [-6.9, -3.6, -2, 0.5, 3.55, 6.9]) { g.b(0.17, h + 0.14, 0.17, x, 0, Z + 0.02, est, { r: 0 }); g.b(0.27, 0.12, 0.27, x, 0, Z + 0.02, [0x8d877c, 0xb9b2a4], { r: 0.02 }); } for (const y of [0.42, h - 0.12]) g.b(W, 0.09, 0.07, 0, y, Z + 0.08, viga, { r: 0 }); };
  // beiral raso: deixa ver a parede por cima dos carros
  const beiral = (g, h, d, c, cd, cap) => { const n = 38, w = W + 0.5, q = w / n; for (const x of [-6.9, -3.6, -2, 0.5, 3.55, 6.9]) g.b(0.09, 0.09, d * 0.92, x, h - 0.2, Z + d * 0.36, PAL.woodD, { r: 0, rx: 0.42 }); for (let i = 0; i < n; i++) g.b(q + 0.004, 0.1, d, -w / 2 + (i + 0.5) * q, h, Z + d * 0.3, i % 2 ? c : cd, { r: 0, rx: 0.42 }); for (let j = 1; j < 3; j++) g.b(w, 0.03, 0.05, 0, h + 0.11 - (j / 3 - 0.5) * d * 0.42, Z + d * 0.3 + (j / 3 - 0.5) * d * 0.92, shade(cd, 0.8), { r: 0, rx: 0.42 }); g.b(w + 0.08, 0.13, 0.17, 0, h + d * 0.21, Z - d * 0.16, cap, { r: 0.02 }); };
  // placa por cima do beiral
  const placa = (g, t, w, y, fundo, letra, borda) => { for (const s of [-1, 1]) g.b(0.1, 0.7, 0.1, s * (w / 2 - 0.35), y - 0.42, Z + 0.06, PAL.woodD, { r: 0 }); g.b(w, 0.98, 0.12, 0, y, Z + 0.1, borda, { r: 0.03 }); g.b(w - 0.18, 0.8, 0.04, 0, y + 0.09, Z + 0.165, fundo, { r: 0 }); escreve(g, t, 0, y + 0.17, Z + 0.195, letra); };
  const roda = (g, x, z, n) => { for (let i = 0; i < n; i++) { g.c(0.29, 0.29, 0.17, x + (i % 2) * 0.03, i * 0.175, z, [0x23252f, 0x3a3d4a], { seg: 14 }); g.c(0.15, 0.15, 0.012, x + (i % 2) * 0.03, i * 0.175 + 0.17, z, i === n - 1 ? 0x14151c : 0x3a3d4a, { seg: 10 }); } };
  // painel de ferramentas, com cada uma no seu gancho
  const painel = (g, x, y) => { g.b(1.28, 0.86, 0.05, x, y, FR + 0.02, 0xc9a06a, { r: 0 }); g.b(1.36, 0.07, 0.07, x, y + 0.84, FR + 0.02, PAL.woodD, { r: 0 }); const f = FR + 0.06; [[-0.5, 0.42], [-0.34, 0.36], [-0.2, 0.3]].forEach(([a, h]) => { g.b(0.055, h, 0.03, x + a, y + 0.72 - h, f, 0xb9c4d2, { r: 0 }); g.b(0.11, 0.09, 0.035, x + a, y + 0.72, f, 0xdde4ee, { r: 0 }); }); g.b(0.05, 0.4, 0.03, x + 0.02, y + 0.26, f, PAL.wood, { r: 0 }); g.b(0.2, 0.11, 0.05, x + 0.02, y + 0.62, f, 0x7d8696, { r: 0 }); for (const [a, c] of [[0.2, 0xe5533f], [0.31, 0xf6bf36], [0.42, 0x3f86c9]]) { g.b(0.06, 0.16, 0.05, x + a, y + 0.56, f, c, { r: 0 }); g.b(0.025, 0.24, 0.025, x + a, y + 0.32, f, 0xdde4ee, { r: 0 }); } g.b(0.36, 0.1, 0.05, x + 0.32, y + 0.12, f, 0xe5533f, { r: 0 }); };
  const bancada = (g, x, w) => { g.b(w, 0.09, 0.5, x, 0.74, Z + 0.34, ME, { r: 0.01 }); for (const s of [-1, 1]) for (const q of [-1, 1]) g.b(0.09, 0.74, 0.09, x + s * (w / 2 - 0.08), 0, Z + 0.34 + q * 0.18, PAL.woodD, { r: 0 }); g.b(w - 0.1, 0.05, 0.4, x, 0.26, Z + 0.34, PAL.wood, { r: 0 }); g.b(0.34, 0.2, 0.26, x - w / 2 + 0.26, 0.31, Z + 0.34, 0xc8473a, { r: 0.02 }); g.b(0.22, 0.12, 0.16, x + w / 2 - 0.2, 0.83, Z + 0.4, cinz, { r: 0.01 }); g.b(0.08, 0.2, 0.08, x + w / 2 - 0.2, 0.83, Z + 0.44, 0x4a5262, { r: 0 }); };
  const lamp = (g, x, h) => { g.b(0.05, 0.05, 0.42, x, h - 0.02, Z + 0.26, 0x3a3d4a, { r: 0 }); g.c(0.2, 0.09, 0.13, x, h - 0.16, Z + 0.46, [0x2f3340, 0x4a5262], { seg: 12 }); g.c(0.13, 0.13, 0.05, x, h - 0.2, Z + 0.46, 0xffe9a8, { seg: 10, glow: 2.6 }); };
  // ---------- etapa 1: parede de tábuas, beiral de telha e uma prateleira ----------
  model('garagem1', g => {
    parede(g, 1.94, 0xb58350, 0xc89560, PAL.woodD, 0x7a5236); beiral(g, 2.06, 0.74, PAL.tile, PAL.tileD, shade(PAL.tileD, 0.86));
    prat(g, 3.55, 1.12, 1.3, [[0x3f86c9, 0.2], [0xf6bf36, 0.16], [0x4f9a4a, 0.2], [0xc8473a, 0.15]]); pneuP(g, -0.02, 1.22, FR + 0.09, 0.27); pneuP(g, 6.25, 1.2, FR + 0.09, 0.27); for (const [x, h] of [[-4.95, 0.9], [-4.72, 0.82]]) g.b(0.05, h, 0.05, x, 0.6, FR + 0.03, 0x8a6a48, { r: 0 }); g.b(0.3, 0.2, 0.04, -4.95, 1.42, FR + 0.03, cinz, { r: 0 }); g.tor(0.17, 0.04, -3, 1.2, FR + 0.05, 0xe8dcc0, {}); roda(g, 6.45, Z + 0.52, 2); g.ao(0.5, 0.86);
  });
  // ---------- etapa 2: base de tijolo, bancada, ferramentas e a placa ----------
  const tijolo = (g, h) => { g.b(W, h, 0.14, 0, 0, Z + 0.03, 0xa5583c, { r: 0 }); for (let j = 0; j < Math.round(h / 0.17); j++) for (let i = 0; i < 28; i++) if ((i * 7 + j * 5) % 3) g.b(0.42, 0.13, 0.02, -W / 2 + 0.25 + i * 0.495 + (j % 2) * 0.2 - 0.1, 0.03 + j * 0.17, Z + 0.105, (i + j * 3) % 4 ? 0xb9644a : 0xc87a5c, { r: 0 }); };
  model('garagem2', g => {
    parede(g, 2.18, 0xe6cfa0, 0xf2dfb6, 0x8a5a34, 0x9c6a40); tijolo(g, 0.56); beiral(g, 2.3, 0.74, PAL.tile, PAL.tileD, shade(PAL.tileD, 0.86)); placa(g, 'OFICINA', 3.3, 2.62, 0x2f5f8c, 0xfff3d6, 0xf0b428);
    bancada(g, 3.55, 1.3); painel(g, 3.55, 0.94); prat(g, 0.5, 1.34, 1.2, [[0x3f86c9, 0.2], [0xf6bf36, 0.16], [0x4f9a4a, 0.2], [0xc8473a, 0.15]]); prat(g, -3.6, 1.34, 1.1, [[0xe8ecf2, 0.16], [0x8f63d0, 0.2], [0xf07a28, 0.16]]); for (const [x, y] of [[-0.95, 1.36], [6.2, 1.34]]) pneuP(g, x, y, FR + 0.09, 0.28);
    roda(g, 6.5, Z + 0.52, 3); g.c(0.24, 0.24, 0.66, -6.5, 0, Z + 0.5, [0x2f6aa8, 0x3f86c9], { seg: 14 }); for (const y of [0.16, 0.46]) g.c(0.25, 0.25, 0.04, -6.5, y, Z + 0.5, 0x2a4f7a, { seg: 14 }); for (const x of [-5.3, 1.9]) lamp(g, x, 2.16); g.ao(0.5, 0.86);
  });
  // ---------- etapa 3: parede clara com faixa, lava-jato, compressor e muita luz ----------
  model('garagem3', g => {
    parede(g, 2.34, 0xf0e2c0, 0xfbf1d8, 0x5a6a86, 0x7d8ca6); g.b(W, 0.6, 0.14, 0, 0, Z + 0.03, [0x33506e, 0x44688c], { r: 0 }); g.b(W, 0.1, 0.15, 0, 0.6, Z + 0.03, 0xf0b428, { r: 0 }); for (let i = 0; i < 28; i++) if (i % 2) g.b(0.25, 0.1, 0.02, -W / 2 + 0.25 + i * 0.5, 0.6, Z + 0.115, 0x2b2d3a, { r: 0 });
    beiral(g, 2.46, 0.76, PAL.tile, PAL.tileD, shade(PAL.tileD, 0.86)); placa(g, 'GARAGEM', 3.6, 2.78, 0xb23c2c, 0xfff3d6, 0xf0b428); for (const s of [-1, 1]) { g.b(0.05, 0.3, 0.3, s * 1.62, 3.78, Z + 0.1, 0x3a3d4a, { r: 0 }); g.b(0.3, 0.12, 0.16, s * 1.5, 3.9, Z + 0.24, 0xffe9a8, { r: 0, glow: 2.4 }); }
    bancada(g, 3.55, 1.34); painel(g, 3.55, 0.96); prat(g, 0.5, 1.5, 1.2, [[0x3f86c9, 0.2], [0xf6bf36, 0.16], [0x4f9a4a, 0.2], [0xc8473a, 0.15]]); prat(g, 0.5, 1.08, 1.2, [[0xe8ecf2, 0.16], [0xf07a28, 0.18], [0x8f63d0, 0.16]]); for (const [x, y] of [[-1.05, 1.44], [1.95, 1.44], [5.2, 1.44], [5.95, 1.44]]) pneuP(g, x, y, FR + 0.09, 0.29);
    // lava-jato: a caixa azul, a mangueira enrolada e a escova
    g.b(0.6, 0.78, 0.4, -3.6, 0, Z + 0.38, [0x2f8fb8, 0x57b8dc], { r: 0.04 }); g.b(0.44, 0.24, 0.03, -3.6, 0.42, Z + 0.59, 0xe8f6ff, { r: 0 }); for (const s of [-1, 1]) g.c(0.1, 0.1, 0.1, -3.6 + s * 0.3, 0.1, Z + 0.52, pneu, { axis: 'x', seg: 10 }); g.tor(0.2, 0.05, -3.6, 1.42, FR + 0.08, 0xf0b428, {}); g.b(0.06, 0.62, 0.06, -4.12, 1, FR + 0.05, PAL.woodL, { r: 0 }); g.b(0.3, 0.12, 0.1, -4.12, 1.6, FR + 0.06, 0x57b8dc, { r: 0 });
    // compressor vermelho
    g.c(0.23, 0.23, 0.78, -6.35, 0.34, Z + 0.46, [0xa8382c, 0xd9483b], { axis: 'x', seg: 14 }); g.b(0.3, 0.26, 0.26, -6.45, 0.56, Z + 0.46, 0x3a3d4a, { r: 0.03 }); for (const s of [-1, 1]) g.c(0.09, 0.09, 0.08, -6.35 + s * 0.28, 0.09, Z + 0.62, pneu, { axis: 'z', seg: 10 });
    roda(g, 6.55, Z + 0.52, 3); for (const x of [-5.3, -0.5, 1.7, 5.4]) lamp(g, x, 2.32); g.ao(0.5, 0.88);
  });
}
// a esponja e o pano na mão
{ const g = new Geo(); g.b(0.2, 0.1, 0.14, 0, -0.42, 0.06, [0xf0b428, 0xffd860], { r: 0.02 }); g.b(0.2, 0.035, 0.14, 0, -0.33, 0.06, 0x4f9a4a, { r: 0 }); _toolG.esponja = g.build(); TINC.esponja = 0.5; }
PARTES.garagem = ['Telhado', 'Paredes'];
PINTA.push([/^garagem\d$/, telha, (h, s, l, y) => y > 0.04 && h > 29 && h < 47 && s > 0.36 && s < 0.86 && l > 0.44 && l < 0.965]);
const Gar = {
  mv: {}, sel: '', cz: [], ult: {}, // ult: quando este aparelho mexeu em cada veículo
  n() { return S && Zero.tem('garagem') ? clamp(S.gar && S.gar.n || 1, 1, 3) : 0; },
  manu() { return [1, 1, 0.8, 0.65][this.n()]; },
  // ---------- melhorias ----------
  m(id, k) { const v = S && S.veh[id]; return v && v.m && v.m[k] || 0; },
  sp(id) { return VEH_BY[id].sp * (1 + 0.05 * this.m(id, 'mo')); },
  cap(id) { return Math.round(VEH_BY[id].cap * (1 + 0.15 * this.m(id, 'ca'))); },
  eco(id) { return 1 - 0.15 * this.m(id, 'ec'); },
  quais(id) { const L = ['mo']; if (Comb.usa(id)) L.push('ec'); if (VEH_BY[id].cap) L.push('ca'); return L; },
  nome: (id, k) => id === 'bike' && k === 'mo' ? MELV.mo.nb : MELV[k].nm,
  preco(id, k) { return Real.vitrine(VEH_BY[id].p * [0.05, 0.1][this.m(id, k)]); },
  limpo: id => !!(S.veh[id] && S.veh[id].lv === S.day),
  extra(id) { return id && this.limpo(id) ? 1.03 : 1; }, // veículo limpo: 3% a mais na venda da cidade, naquele dia
  casa(id) { const v = S.veh[id], s = SPOT[id]; return !!v && v.x !== null && (dist(v.x, v.z, s[0], s[1]) < 3.4 || ['garagem', 'maquinas'].some(k => Zero.tem(k) && dist(v.x, v.z, LOC[k].x, LOC[k].z) < 8.5)); },
  // ---------- trabalho com as próprias mãos ----------
  // onde a pessoa fica: na frente do veículo ou ao lado dele
  ponto(id, k) {
    const v = S.veh[id], q = Laco.med(id), c = Math.cos(v.ry), s = Math.sin(v.ry), at = (x, z) => [v.x + x * c + z * s, v.z - x * s + z * c], w = q.w / 2 + 0.4, l = q.l / 2 + 0.42, D = { f: [[0, l]], e: [[-w, l * 0.42], [-w, 0]], d: [[w, l * 0.42], [w, 0]], t: [[w, -l * 0.42], [-w, -l * 0.42], [w, 0], [-w, 0]] }[k];
    for (const [x, z] of D) { const p = at(x, z); if (!blocked(p[0], p[1], 0.27) && !plBlock(p[0], p[1])) return p; } return null;
  },
  passos(id, L, faz, fim) { // vai de ponto em ponto e trabalha um pouco em cada um. Andar para outro lado desiste
    const v = S.veh[id], M = this.obr = { id, x: v.x, z: v.z }; let i = -1, ok = 0; const prox = () => {
      if (this.obr !== M || P.veh || !S.veh[id] || S.veh[id].x !== M.x) return; i++; if (i >= L.length) { this.obr = null; if (ok) fim(); else { toast('Falta espaço em volta do veículo.'); Snd.play('erro'); } return; }
      const p = this.ponto(id, L[i][0]); if (!p) { prox(); return; } const ir = () => { if (this.obr !== M || P.path || dist(P.x, P.z, p[0], p[1]) > 1.6) return; if (mode !== 'play') { setTimeout(ir, 250); return; } ok++; P.ry = Math.atan2(v.x - P.x, v.z - P.z); const q = this.alvo(id); P.ry = Math.atan2(q[0] - P.x, q[1] - P.z); let feito = 0; Lenha.J = { k: 'garagem', ic: L[i][3] || 'oficina', tt: L[i][2], pare: 1, t: 0, n: 0, o: (J, dt) => { J.t += dt; faz(J, dt, L[i], i); if (J.t >= L[i][1]) { feito = 1; Lenha.para(); } }, fim: () => { this.solta(id); if (feito) prox(); else if (this.obr === M) { this.obr = null; toast('Você parou o serviço. Nada foi cobrado.'); } } }; };
      if (dist(P.x, P.z, p[0], p[1]) < 0.3) ir(); else if (!goTo(p[0], p[1], 0.3, ir)) prox();
    }; prox();
  },
  alvo(id) { const v = S.veh[id], q = Laco.med(id), c = Math.cos(v.ry), s = Math.sin(v.ry), dx = P.x - v.x, dz = P.z - v.z, z = clamp(dx * s + dz * c, -q.l / 2, q.l / 2), x = clamp(dx * c - dz * s, -q.w / 2, q.w / 2); return [v.x + x * c * 0.6 + z * s, v.z - x * s * 0.6 + z * c]; },
  solta(id) { const c = cars[id]; if (c && P.veh !== id && !this.mv[id]) { c.g.rotation.z = 0; c.g.rotation.x = 0; placeCar(id); } },
  // lavar: espuma dos dois lados e na frente, e no fim ele brilha
  lava(id) {
    if (!this.pode(id)) return; const t = this.n() > 2 ? 1 : 1.5, A = 'Lavando';
    this.passos(id, [['e', t, A, 'lavar'], ['f', t, A, 'lavar'], ['d', t, A, 'lavar']], (J, dt) => { if (P.body.act <= 0) P.body.do('limpa', 'esponja', 1.2); J.n -= dt; if (J.n <= 0) { J.n = 0.09; const q = this.alvo(id), a = Math.random() * TAU; spark(q[0] + Math.cos(a) * 0.4, 0.4 + Math.random() * 0.8, q[1] + Math.sin(a) * 0.4, [0xffffff, 0xd8f2ff, 0xa8dcf4], 1, { s: 0.35, up: 0.7, r: 0.09, g: 0.5, grow: 1.3, l: 0.8 }); if (Math.random() < 0.12) Som.perto('agua', P.x, P.z, 9, 0.4); } }, () => { this.limpa(id); toast(VEH_BY[id].cap ? 'Limpinho! Hoje, a venda na cidade rende 3% a mais.' : 'Limpinho! Dá gosto de ver.'); });
  },
  limpa(id) { const v = S.veh[id], nv = !this.limpo(id); v.lv = S.day; if (nv) stat('lavou', 1); this.brilha(id); Snd.play('plim'); saveLocal(); },
  brilha(id) { const v = S.veh[id], q = Laco.med(id); for (let i = 0; i < 12; i++) spark(v.x + (Math.random() - 0.5) * q.w * 1.2, 0.5 + Math.random() * q.h * 0.8, v.z + (Math.random() - 0.5) * q.l * 0.8, [0xffffff, 0xfff2b0], 1, { s: 0.2, up: 0.5, r: 0.06, g: 0, l: 0.7 + Math.random() * 0.4 }); },
  // lava-jato da etapa 3: todos os que estão na garagem de uma vez
  todos() { const L = Object.keys(S.veh).filter(id => id !== P.veh && this.casa(id) && !this.limpo(id)); return L; },
  jato() {
    const L = this.todos(); if (!L.length) { toast('Todos já estão limpos.'); return; } if (!this.perto()) return; const f = Sitio.pt('garagem', 0, 3.1); goTo(f[0], f[1], 0.8, () => { P.ry = Math.atan2(LOC.garagem.x - P.x, LOC.garagem.z - P.z); let feito = 0; Lenha.J = { k: 'garagem', ic: 'lavar', tt: 'Lavando', pare: 1, t: 0, n: 0, i: 0, o: (J, dt) => {
      J.t += dt; if (P.body.act <= 0) P.body.do('aceno', '', 1); const v = S.veh[L[Math.min(L.length - 1, Math.floor(J.t / 0.7))]]; J.n -= dt; if (v && J.n <= 0) { J.n = 0.04; spark(v.x + (Math.random() - 0.5) * 1.7, 0.3 + Math.random() * 1.3, v.z + (Math.random() - 0.5) * 2.4, [0xffffff, 0xd8f2ff, 0x9ad8f4], 1, { s: 0.5, up: 1, r: 0.09, g: 1, grow: 1.2, l: 0.7 }); if (Math.random() < 0.06) Som.perto('agua', v.x, v.z, 14, 0.5); }
      const i = Math.floor(J.t / 0.7); while (J.i < i && J.i < L.length) this.limpa(L[J.i++]); if (J.i >= L.length) { feito = 1; Lenha.para(); } }, fim: () => { if (feito) toast('Todos limpinhos! Hoje, a venda na cidade rende 3% a mais.'); } }; });
  },
  // melhoria: levanta o veículo no macaco, trabalha e desce. Só cobra quando fica pronto
  melhora(id, k) {
    const n = this.m(id, k); if (n >= 2 || !this.pode(id)) return; if (n + 1 >= this.n()) { toast(this.n() < 2 ? 'Primeiro, faça a oficina.' : 'Essa melhoria pede a garagem completa.'); return; } const p = this.preco(id, k); if (!Mes.pode(p)) return; const c = cars[id], T = id === 'bike' ? [['d', 2.6, 'Montando']] : { mo: [['f', 2.4, 'Montando'], ['f', 1.8, 'Montando']], ec: [['e', 2.2, 'Montando'], ['f', 1.8, 'Montando']], ca: [['t', 2.2, 'Montando', 'martelo'], ['e', 1.8, 'Montando', 'martelo']] }[k]; let u = 0;
    this.passos(id, T, (J, dt, q, i) => {
      if (P.body.act <= 0) { P.body.do(k === 'ca' ? 'martela' : 'aperta', k === 'ca' ? 'martelo' : 'chave', k === 'ca' ? 0.55 : 0.8); J.b = k === 'ca' ? 0.3 : 0.25; } if (J.b > 0 && (J.b -= dt) <= 0) { const a = this.alvo(id); Som.perto('bate', P.x, P.z, 12, 0.45); spark(a[0], 0.7, a[1], [0xffe27a, 0xffb03a, 0xffffff], 4, { s: 1.1, up: 1, r: 0.04, l: 0.35 }); buzz(6); }
      u = Math.min(1, u + dt * 2.2); if (c && P.veh !== id && id !== 'heli') { c.g.position.y = (c.y || 0) + 0.13 * u; c.g.rotation.x = (i || k !== 'mo' ? 0.03 : -0.05) * u; }
    }, () => {
      if (!S.veh[id] || this.m(id, k) !== n || !Mes.pode(p)) return; cash(-p, 'inv', { w: this.nome(id, k) + ' · ' + VEH_BY[id].nm, x: 'Garagem da fazenda' }); S.st.spent = cent((S.st.spent || 0) + p); const v = S.veh[id]; v.m = Object.assign({}, v.m, { [k]: n + 1 }); addXp(Math.round(4 + Math.pow(Real.era(p), 0.48) * 0.6)); stat('melhorou', 1); this.brilha(id); Snd.play('obra'); buzz([20, 30, 20]); P.body.do('palmas', '', 1); toast(`${VEH_BY[id].nm}: ${MELV[k].tx(MELV[k].x * (n + 1)).toLowerCase()}!`); refreshLoad(id); saveLocal(); });
  },
  perto() { if (Visita.on) { toast('Isso é com quem mora aqui.'); return false; } if (P.x > 45 || Dentro.on) { toast('Volte para a fazenda primeiro.'); Snd.play('erro'); return false; } if (P.veh) { toast('Desça do veículo primeiro.'); Snd.play('erro'); return false; } return true; },
  pode(id) { if (!S.veh[id] || !this.perto()) return false; if (this.mv[id]) this.acaba(id); if (this.casa(id)) return true; this.guarda(id); toast('Levando para a garagem. Peça de novo quando ele chegar.'); return false; },
  // ---------- o veículo vem e vai andando ----------
  gente(i) { const L = [[{ skin: 2, hair: 2, hc: 1, boca: 1 }, { hat: 'bone', top: 'macacao', bottom: 'jeans', shoes: 'botina', face: 'nada', cor: { hat: 1, top: 1 } }], [{ skin: 4, hair: 5, hc: 0, cil: 1, boca: 2 }, { hat: 'nada', top: 'macacao', bottom: 'jeans', shoes: 'botina', face: 'nada', cor: { top: 1 } }], [{ skin: 1, hair: 1, hc: 3, boca: 1, corpo: 2 }, { hat: 'bone', top: 'macacao', bottom: 'jeans', shoes: 'botina', face: 'nada', cor: { hat: 1, top: 1 } }]]; const E = this.eq || (this.eq = []); return E[i] || (E[i] = { p: new Person(...L[i]), x: 0, z: 0, ry: 0, v: 0, L: null, vis: 0 }); },
  livreG() { for (let i = 0; i < 3; i++) { const m = this.gente(i); if (!m.vis && !m.oc) return m; } return null; },
  fora: (x, z, f) => Math.abs(x - camX) > PX.wide() / 2 + (f || 2.4) || Math.abs(z - camZ) > gHalf() + (f || 2.4) + 1,
  // por onde passa: ruas e chão livre da fazenda; fora dela, a rua ou uma linha reta que venha de fora da tela
  caminho(id, x0, z0, x1, z1) {
    const g = GRANDE[id] ? 0.95 : MONTA[id] ? 0.5 : 0.78, den = (x, z) => x > FZ.x0 + 0.5 && x < FZ.x0 + FZ.w - 0.5 && z > FZ.z0 + 0.5 && z < FZ.z0 + FZ.h - 0.5;
    if (den(x0, z0) && den(x1, z1)) { const cu = new Map(), ini = Vias.celula([x0, z0]), al = Vias.celula([x1, z1]), custo = k => { if (cu.has(k)) return cu.get(k); const [x, z] = Vias.centro(k); let c = Sitio.RU[k] ? 1 : 2; if (k !== al && k !== ini && (blocked(x, z, g) || tileAt(x, z) >= 0 || carBlocked(id, x, z, g))) c = 0; cu.set(k, c); return c; }, q = Vias.procura(ini, custo, k => k === al ? 'ok' : ''); if (q && q.L.length > 1) { const C = Vias.reto(q.L); C[0] = [x0, z0]; C[C.length - 1] = [x1, z1]; return C; } }
    const V = PX.wide() / 2 + 6; for (const [a, b, n] of [[1, 0, V], [-1, 0, V], [0, 1, gHalf() + 6], [0, -1, gHalf() + 6]]) { let ok = true; for (let d = 1; d < n && ok; d += 0.6) if (carBlocked(id, x1 + a * d, z1 + b * d, g)) ok = false; if (ok) return [[x1 + a * n, z1 + b * n], [x1, z1]]; } return null;
  },
  // leva o desenho do veículo de onde ele estava até onde S.veh já diz que ele está. re: termina de ré, para caber na vaga
  traz(id, de, re, o) {
    const v = S.veh[id], c = cars[id]; o = o || {}; this.ult[id] = performance.now(); if (!c || Dentro.on || !re && this.fora(v.x, v.z, 0) || re && this.fora(v.x, v.z, 1) && this.fora(de[0], de[1], 1)) return false; if (id === 'heli') { const M = { id, o, voa: 1, k: 'voa', sv: S, c, x: de[0], z: de[1], y: 0, ry: v.ry, v: 0, tx: v.x, tz: v.z }; c.y = 0; this.mv[id] = { M, g: this.ceu(M) }; this.mv[id].g.next(); return true; } let X = v.x, Z = v.z, B = null; const hx = Math.sin(v.ry), hz = Math.cos(v.ry), g = MONTA[id] ? 0.5 : 0.8; if (re) { const fx = v.x + hx * 3.3, fz = v.z + hz * 3.3, l = (de[0] - fx) * hz - (de[1] - fz) * hx > 0 ? -1 : 1; for (const s of [l, -l]) { const ax = fx + hz * s * 2.3, az = fz - hx * s * 2.3; if (!carBlocked(id, ax, az, g) && !carBlocked(id, fx, fz, g)) { B = [[ax, az], [fx, fz], [v.x, v.z]]; X = ax; Z = az; break; } } }
    const C = this.caminho(id, de[0], de[1], X, Z); if (!C) return false; if (B) { const e = C[C.length - 2], f = B[0], ex = f[0] - B[1][0], ez = f[1] - B[1][1]; if (Math.hypot(e[0] - f[0], e[1] - f[1]) > 1.2 && (f[0] - e[0]) * ex + (f[1] - e[1]) * ez < -0.2) C.splice(C.length - 1, 0, [f[0] - ex * 0.3 + hx * 1.2, f[1] - ez * 0.3 + hz * 1.2]); }
    const R = Vias.rota(C); let s0 = 0; for (let s = R.fim; s > 0; s -= 0.8) { const q = R.em(s); if (this.fora(q[0], q[1])) { s0 = s; break; } } const M = { id, R, s: s0, B, re, o, v: 0, m: null, k: 'roda', c, x: 0, z: 0, ry: 0, tx: v.x, tz: v.z }; if (R.fim - s0 < 1 && !B) return false; M.sv = S; M.sp = Math.max(6.4, (R.fim - s0) / 3.4); M.m = this.livreG(); if (!M.m && assento(id)) return false; if (M.m) M.m.oc = 1; this.mv[id] = { M, g: this.anda(M) }; this.mv[id].g.next(); this.poe(M, 0); return true;
  },
  poe(M, dt, tu) { const c = cars[M.id]; if (!c) return; c.anim(dt, M.v, tu || 0, false); c.g.position.set(M.x, 0, M.z); c.g.rotation.y = M.ry; const q = assento(M.id), m = M.m; if (q && m) { if (!m.vis) { m.vis = 1; scene.add(m.p.g); m.p.sit = true; } senta(m.p.g, q, M.x, 0, M.z, M.ry); m.p.anim(dt, 0); } },
  *anda(M) {
    const R = M.R; let pr = 0; const olha = () => { const a = R.em(Math.min(R.fim, M.s + 0.9)), b = R.em(Math.max(0, M.s - 0.7)); return Math.atan2(a[0] - b[0], a[1] - b[1]); }; { const p = R.em(M.s); M.x = p[0]; M.z = p[1]; M.ry = olha(); } let dt = yield; Som.perto('porta', M.x, M.z, 18);
    while (M.s < R.fim - 0.03) { const f = R.fim - M.s; let tv = Math.min(M.sp, f * 2.4 + 0.35); { const ux = Math.sin(M.ry), uz = Math.cos(M.ry), a = (P.x - M.x) * ux + (P.z - M.z) * uz, l = Math.abs((P.x - M.x) * uz - (P.z - M.z) * ux); if (!P.veh && a > 0 && a < 3.6 && l < 1.1 && pr < 4) { tv = Math.min(tv, Math.max(0, (a - 2.1) * 2.4)); if (tv < 0.2) { if (!pr) Som.perto('buzina', M.x, M.z, 22, 0.6); pr += dt; if (pr > 0.5) Frota.licenca(M.x, M.z, M.ry, 1.5); } } } M.v += (tv - M.v) * Math.min(1, dt * 4.5); M.s = Math.min(R.fim, M.s + M.v * dt); const p = R.em(M.s), y0 = M.ry; M.x = p[0]; M.z = p[1]; M.ry += angTo(M.ry, olha()) * Math.min(1, dt * 12); this.poe(M, dt, clamp(angTo(y0, M.ry) * 14, -1, 1)); dt = yield; }
    if (M.B) { // de ré até a vaga: uma curva só
      M.v = 0; let w = 0.22; while (w > 0) { w -= dt; this.poe(M, dt); dt = yield; } const B = M.B, ry0 = M.ry, v = S.veh[M.id]; let u = 0; const L = Math.hypot(B[1][0] - B[0][0], B[1][1] - B[0][1]) + Math.hypot(B[2][0] - B[1][0], B[2][1] - B[1][1]); while (u < 1) { const k = Math.min(1, u * 6 + 0.25, (1 - u) * 6 + 0.12); M.v = -2.9 * k; u = Math.min(1, u - M.v * dt / L * 1.12); const a = 1 - u; M.x = a * a * B[0][0] + 2 * a * u * B[1][0] + u * u * B[2][0]; M.z = a * a * B[0][1] + 2 * a * u * B[1][1] + u * u * B[2][1]; const tx = 2 * a * (B[1][0] - B[0][0]) + 2 * u * (B[2][0] - B[1][0]), tz = 2 * a * (B[1][1] - B[0][1]) + 2 * u * (B[2][1] - B[1][1]), al = Math.atan2(-tx, -tz); M.ry += angTo(M.ry, al) * Math.min(1, dt * 9); this.poe(M, dt, 0.5 * (1 - u)); dt = yield; } M.ry = v ? v.ry : ry0;
    }
    M.v = 0; const id = M.id; delete this.mv[id]; Frota.cala(M); if (S.veh[id] && P.veh !== id) placeCar(id); Som.perto('porta', M.x, M.z, 18); const m = M.m; if (!m) { if (M.o.fim) M.o.fim(); return; }
    // quem trouxe desce, acena e vai embora
    const q = Laco.med(id), c = Math.cos(M.ry), s = Math.sin(M.ry); let p = null; for (const [x, z] of [[q.w / 2 + 0.5, 0.3], [-q.w / 2 - 0.5, 0.3], [0, q.l / 2 + 0.6]]) { const a = [M.x + x * c + z * s, M.z - x * s + z * c]; if (!blocked(a[0], a[1], 0.27)) { p = a; break; } } if (!p) { this.some(m); if (M.o.fim) M.o.fim(); return; }
    m.p.sit = false; m.p.body.position.y = 0; m.x = p[0]; m.z = p[1]; m.ry = M.ry; m.v = 0; if (!m.vis) { m.vis = 1; scene.add(m.p.g); } if (M.o.fim) M.o.fim(); if (dist(P.x, P.z, m.x, m.z) < 9) { m.ry = Math.atan2(P.x - m.x, P.z - m.z); if (!M.o.quieto) { say(() => m.vis ? [m.x, m.z] : null, pick(M.o.fala || ['Está aqui! Boa viagem.', 'Prontinho, é todo seu!', 'Trouxe com cuidado!'])); m.p.do('aceno', '', 1); } } let t = 0; while (t < (M.o.quieto ? 0.3 : 1.2)) { t += dt; Frota.pe(m, dt); dt = yield; }
    const l = m.x < camX ? -1 : 1; let g = null; for (const [ax, az] of [[l * 14, 0], [-l * 14, 0], [l * 8, 9], [-l * 8, 9]]) { const x = m.x + ax, z = m.z + az; if (!blocked(x, z, 0.3) && findPath(m.x, m.z, x, z, 0.8)) { g = Frota.vai(m, x, z, 0.8, 3.1); break; } } g && g.next(); t = 0; while (g && t < 14 && !this.fora(m.x, m.z, 1)) { t += dt; const f = g.next(dt).done; Frota.pe(m, dt); if (f) break; dt = yield; } this.some(m);
  },
  // o helicóptero sobe, vem pelo ar e pousa
  *ceu(M) {
    const c = M.c, W = PX.wide() / 2 + 7, H = gHalf() + 8, x1 = M.tx, z1 = M.tz, poe = dt => { c.g.position.set(M.x, M.y, M.z); c.g.rotation.y = M.ry; c.anim(dt, 0, 0); }, longe = Math.abs(M.x - camX) > W || Math.abs(M.z - camZ) > H; let t = 0, dt = 0;
    if (longe) { const a = Math.atan2(M.x > 9e3 ? 1 : M.x - x1, M.x > 9e3 ? 0.2 : M.z - z1); M.x = x1 + Math.sin(a) * W * 1.1; M.z = z1 + Math.cos(a) * Math.min(H, W); M.y = 6; c.power = 1; poe(0); dt = yield; } else { poe(0); dt = yield; while (t < 1.3) { t += dt; c.power = Math.min(1, t / 0.9); M.y = 6 * smooth(0.45, 1.3, t) * 0.5; poe(dt); dt = yield; } }
    const x0 = M.x, z0 = M.z, y0 = M.y, T = clamp(dist(x0, z0, x1, z1) / 9, 1.2, 3.6), rf = M.ry; t = 0; while (t < T) { t += dt; const k = smooth(0, 1, t / T), a = M.x, b = M.z; M.x = lerp(x0, x1, k); M.z = lerp(z0, z1, k); M.y = lerp(y0, 6, smooth(0, 0.5, k)) + Math.sin(t * 2) * 0.08; const v = dist(a, b, M.x, M.z) / Math.max(dt, 0.001); if (v > 0.6) M.ry += angTo(M.ry, Math.atan2(M.x - a, M.z - b)) * Math.min(1, dt * 5); c.g.rotation.x = Math.min(0.18, v * 0.02); poe(dt); dt = yield; }
    const yT = M.y; t = 0; while (t < 2.2) { t += dt; M.y = yT * (1 - smooth(0, 1, t / 2.2)); M.ry += angTo(M.ry, rf) * Math.min(1, dt * 2.4); c.g.rotation.x = 0; if (M.y < 2.2 && Math.random() < dt * 26) { const a = Math.random() * TAU; spark(M.x + Math.sin(a) * 1.7, 0.1, M.z + Math.cos(a) * 1.7, [0xf0e4c8, 0xffffff], 1, { s: 2.4, up: 0.5, r: 0.12, grow: 1.5, l: 0.6 }); } if (M.y < 3.4) Frota.livra(M.x, M.z, 1.7, 2.2); poe(dt); dt = yield; }
    c.power = 0.8; delete this.mv.heli; Frota.cala(M); if (S.veh.heli && P.veh !== 'heli') placeCar('heli'); Som.perto('bate', M.x, M.z, 16, 0.4); t = 0; while (t < 1.4 && P.veh !== 'heli' && !this.mv.heli) { t += dt; c.power = Math.max(0, 0.8 - t / 1.75); c.anim(dt, 0, 0); dt = yield; } if (P.veh !== 'heli' && !this.mv.heli) c.power = 0;
  },
  some(m) { if (m.vis) scene.remove(m.p.g); m.vis = 0; m.oc = 0; m.p.sit = false; },
  acaba(id) { const q = this.mv[id]; if (!q) return; delete this.mv[id]; Frota.cala(q.M); if (q.M.voa) { q.M.c.power = 0; q.M.c.g.rotation.x = 0; } if (q.M.m) this.some(q.M.m); if (S.veh[id] && cars[id] && P.veh !== id) placeCar(id); },
  passo(dt) {
    for (const id in this.mv) { const q = this.mv[id]; if (q.M.sv !== S || P.veh === id || !S.veh[id] || Dentro.on || !cars[id] || Math.abs(S.veh[id].x - q.M.tx) + Math.abs(S.veh[id].z - q.M.tz) > 0.4) { this.acaba(id); continue; } q.M.st = (q.M.st || 0) - dt; if (q.M.st <= 0) { q.M.st = 0.12; Frota.som(q.M); } if (q.g.next(dt).done) { delete this.mv[id]; Frota.cala(q.M); } else if (!this.mv[id]) this.cz.push({ g: q.g, sv: S, m: q.M.m }); }
    for (let i = this.cz.length - 1; i >= 0; i--) { const c = this.cz[i]; if (c.sv !== S && c.m) this.some(c.m); if (c.sv !== S || c.g.next(dt).done) this.cz.splice(i, 1); }
  },
  zera() { for (const id in this.mv) this.acaba(id); this.cz = []; for (const m of this.eq || []) this.some(m); this.obr = null; },
  // chamar: vem alguém dirigindo até perto da pessoa
  // no jogo a dois, o lugar novo vai para todo mundo, e cada aparelho mostra o veículo andando
  avisa(L) { if (!Dupla.on() || !L.length) return; const V = Vivo.on; if (V.vt) for (const e of L) V.vt[e[0]] = [e[1], e[2], e[3]]; Dupla.diz('v', L.slice(0, 20)); },
  linha: (id, re) => { const v = S.veh[id]; return [id, +v.x.toFixed(2), +v.z.toFixed(2), +v.ry.toFixed(2), re ? 1 : 0]; },
  recado(q) { for (const e of q.slice(0, 20)) { if (!Array.isArray(e)) continue; const [id, x, z, ry, re] = e, v = typeof id === 'string' && VEH_BY[id] ? S.veh[id] : null; if (!v || !cars[id] || ![x, z, ry].every(Number.isFinite) || Math.abs(x) > 400 || Math.abs(z) > 200 || id === P.veh || Vivo.guia(id)) continue; const de = [v.x === null ? 1e4 : v.x, v.z || 0]; v.x = x; v.z = z; v.ry = ry; cars[id].v = 0; cars[id].y = 0; if (Vivo.on.vt) Vivo.on.vt[id] = [x, z, ry]; if (Auto[id]) Auto[id].st = 'off'; if (!this.traz(id, de, re ? 1 : 0, { quieto: 1 })) placeCar(id); } },
  chama(id, x, z, de) { const c = cars[id]; this.avisa([this.linha(id)]); c.v = 0; c.y = 0; if (this.traz(id, de)) { toast(VEH_BY[id].nm + ' está vindo'); return; } placeCar(id); spark(x, 0.6, z, [0xffffff, 0xf0e4c8], 26, { s: 3, up: 2, r: 0.2, grow: 1.6, g: 2, l: 0.8, w: 1.6 }); Snd.play('porta'); toast(VEH_BY[id].nm + ' está ao seu lado'); },
  // guardar um só
  guarda(id) { const v = S.veh[id]; if (id === P.veh || !cars[id]) return 0; const de = [v.x, v.z], s = SPOT[id]; if (dist(v.x, v.z, s[0], s[1]) < 1.6) return 0; if (Auto[id] && Auto[id].st !== 'off' && Auto[id].st !== 'idle') return 0; if (VEH_BY[id].cap && cargoN(v) && atFarm(v.x)) unload(id); v.x = null; this.vaga(id, de); this.avisa([this.linha(id, 1)]); return 1; },
  vaga(id, de) { const v = S.veh[id]; [v.x, v.z, v.ry] = vaga(id); cars[id].v = 0; cars[id].y = 0; if (!this.traz(id, de, 1, { quieto: 1 })) placeCar(id); },
  // ---------- a obra ----------
  cresce() { S.gar = { n: Math.min(3, this.n() + 1) }; this.abreEspaco(); Sitio.aplica(); Sitio.monta(); },
  // árvore ou moita que já nasceu dentro da garagem taparia a parede nova: vai para o lugar livre mais perto. As que a pessoa plantou não saem
  abreEspaco() {
    const F = Sitio.foot('garagem'), L = Sitio.DE.filter(e => { if (e[5]) return false; const f = Sitio.footD(e); return (f.so || [f]).some(q => q[0] < F[2] && F[0] < q[2] && q[1] < F[3] && F[1] < q[3]); }); let n = 0;
    for (const e of L) { const O = Sitio.ocupa(Sitio.DE.indexOf(e)), k0 = Lenha.chave(e); for (let j = F[1]; j < F[3]; j++) for (let i = F[0]; i < F[2]; i++) if (i >= 0 && j >= 0 && i < FZ.w && j < FZ.h) O[j * FZ.w + i] = 1; for (const [a, b] of _longe) { const x = e[1] + a, z = e[2] + b, q = [e[0], x, z, e[3], e[4], e[5]], f = Sitio.footD(q), G = Gar.lado(x, z); if (G || isWater(x, z) || !Sitio.livre(f, O) || Sitio.moles(f, O).length) continue; e[1] = x; e[2] = z; n++; const k1 = Lenha.chave(e); for (const T of [S.toco, S.gal && S.gal.k]) if (T && T[k0] !== undefined) { T[k1] = T[k0]; delete T[k0]; } break; } }
    if (n) Sitio.grava('de');
  },
  // na frente da garagem a copa também taparia os carros
  lado(x, z) { const q = Sitio.local('garagem', x, z); return Math.abs(q[0]) < 8 && q[1] > -2.6 && q[1] < 6; },
  luz() { const n = this.n(); if (n < 2 || Sitio.lift === 'garagem') return []; return (n > 2 ? [-5.3, -0.5, 1.7, 5.4] : [-5.3, 1.9]).map(x => { const q = Sitio.pt('garagem', x, -1.5); return [q[0], q[1], 2.9, 2.1]; }); },
  // ---------- a tela Meus ----------
  tela() {
    const L = VEHS.filter(v => S.veh[v.id]).sort((a, b) => b.p - a.p), n = this.n(), nx = GARE[n + 1], o = offer('gar'), lug = Phone.lug; if (!L.length) return `<div class="empty">${svg('volante')}<b>Garagem vazia</b><span>Que tal começar por uma bicicleta?</span></div>`; if (!S.veh[this.sel]) this.sel = P.veh || L[0].id;
    const id = this.sel, v = VEH_BY[id], q = S.veh[id], gp = id === 'trator' ? has('gpsT') : id === 'colheitadeira' ? has('gpsC') : 0, des = S.autoOff && S.autoOff[id], bt = (k, ic, t, off) => `<button class="gab" data-a="ga" data-id="${k}" ${off ? 'disabled' : ''}>${svg(ic)}<span>${t}</span></button>`;
    const etapa = n && nx ? `<div class="gae"><i>${svg('oficina')}</i><div class="tx"><b>${nx.nm}</b><span>${nx.dz}</span>${o.obra ? '' : Mate.da('gar')}</div>${Phone.buyBtn('gar')}</div>` : '';
    const mel = this.quais(id).map(k => { const a = this.m(id, k), M = MELV[k], pip = [0, 1].map(i => `<i class="${i < a ? 'on' : ''}"></i>`).join(''), p = a < 2 ? this.preco(id, k) : 0, b = a > 1 ? `<span class="own">${svg('ok', 2.6)}</span>` : a + 1 >= n ? `<span class="lock">${svg('cad')}${n < 2 ? 'Na oficina' : 'Na completa'}</span>` : `<button class="pr ${Mes.livre() >= p ? '' : 'no'}" data-a="ga" data-id="m:${k}">${rsk(p)}</button>`; return `<div class="gam"><i>${svg(M.ic)}</i><div class="tx"><b>${this.nome(id, k)}<u>${pip}</u></b><span>${M.tx(a * M.x)}</span></div>${b}</div>`; }).join('');
    return `<div class="gar ${lug ? 'lar2' : ''}"><div class="gal">${L.map(w => `<button data-a="ga" data-id="v:${w.id}" class="${w.id === id ? 'on' : ''}" aria-label="${w.nm}">${img('v:' + w.id + ':' + S.veh[w.id].pc)}<span>${w.nm}</span></button>`).join('')}</div>
      <div class="gad"><div class="card vc2">${faixaMarca(v.m)}<div class="vl"><div class="vf">${img('v:' + id + ':' + q.pc)}</div><div class="tx"><b>${v.nm}</b><span>${v.cap ? `Leva ${fmt(this.cap(id))} · ` : ''}${(t => v.cap ? t : t[0].toUpperCase() + t.slice(1))(veloz({ sp: this.sp(id) }))}${this.limpo(id) ? ' · limpo hoje' : ''}</span>${Comb.usa(id) ? `<button class="vgz" data-a="tab" data-id="comb">${Comb.medidor(Comb.g(id))}<span>${fmt(Comb.g(id) * TANQ[id][0])} de ${TANQ[id][0]} L</span></button>` : ''}</div></div>
        <div class="gbs">${bt('chama', 'pin', P.veh === id ? 'Dirigindo' : 'Chamar', P.veh === id)}${bt('guarda', 'casa', 'Guardar', P.veh === id)}${bt('lava', 'lavar', this.limpo(id) ? 'Limpo' : 'Lavar', P.veh === id || this.limpo(id))}${bt('pinta', 'pincel', Phone.arg.vx ? 'Fechar' : 'Pintar')}</div>
        ${Phone.arg.vx ? `<div class="pal">${PAINTS.map((c, i) => `<button data-a="paint" data-id="${id}" data-n="${i}" class="${q.pc === i ? 'on' : ''}" style="background:#${c.toString(16).padStart(6, '0')}" aria-label="Cor ${i + 1}"></button>`).join('')}</div>` : ''}
        ${gp ? `<div class="ln"><span class="act">Piloto automático</span><button class="sw ${des ? '' : 'on'}" data-a="auto" data-id="${id}" role="switch" aria-checked="${!des}" aria-label="Piloto automático"><i></i></button></div>` : ''}${mel}<small class="mnt">${manuVeh(id) ? `Manutenção: ${rs(manuVeh(id))} por dia` : 'Sem manutenção'}</small></div>
      ${etapa}<div class="gbt"><button class="wide" data-a="estaciona">${svg('casa')}Guardar todos</button>${n > 2 ? `<button class="wide" data-a="ga" data-id="jato" ${this.todos().length ? '' : 'disabled'}>${svg('lavar')}Lavar todos</button>` : ''}</div></div></div>`;
  },
  toca(a) {
    const [k, x] = a.split(':'), id = this.sel; if (k === 'v') { this.sel = x; Phone.arg.vx = 0; Snd.play('ui'); Phone.draw(); return; } if (k === 'pinta') { Phone.arg.vx = Phone.arg.vx ? 0 : 1; Snd.play('ui'); Phone.draw(); return; } if (k === 'chama') { callCar(id); return; }
    if (k === 'm') { const p = this.preco(id, x); if (Mes.livre() < p) { phToast('Falta dinheiro: custa ' + rs(p) + '.', 1); Snd.play('erro'); return; } Phone.close(true); this.melhora(id, x); return; } Phone.close(true); if (k === 'guarda') { if (this.guarda(id)) Snd.play('porta'); else toast('Já está na garagem.'); } else if (k === 'lava') this.lava(id); else if (k === 'jato') this.jato();
  },
  // fazenda com algo trocado de tipo
  // o tanque da fazenda: litros de verdade e, se houver, o pedido que está a caminho
  tqOk: c => c === undefined || !!(c && typeof c === 'object' && !Array.isArray(c) && (c.l === undefined || (Number.isFinite(c.l) && c.l >= 0)) && (c.v === undefined || (Array.isArray(c.v) && c.v.length > 1 && c.v.every(n => Number.isFinite(n))))),
  torta: o => !Gar.tqOk(o.comb) || (o.gar !== undefined && !(o.gar && typeof o.gar === 'object' && !Array.isArray(o.gar) && (o.gar.n === 1 || o.gar.n === 2 || o.gar.n === 3))) || (o.qt !== undefined && !Quintal.limpa(o.qt)) || Object.values(o.veh || {}).some(v => v && ((v.m !== undefined && (!v.m || typeof v.m !== 'object')) || (v.lv !== undefined && !Number.isFinite(v.lv)))),
  // o que vem de fora
  poda(o) { if (!this.tqOk(o.comb)) { const c = o.comb; if (!c || typeof c !== 'object' || Array.isArray(c)) delete o.comb; else { if (!(Number.isFinite(c.l) && c.l >= 0)) c.l = 0; if (!this.tqOk(c)) delete c.v; } } if (o.qt !== undefined) { const q = Quintal.limpa(o.qt); if (q) o.qt = q; else delete o.qt; } if (o.gar !== undefined) { const n = o.gar && o.gar.n; if (n === 2 || n === 3) o.gar = { n }; else delete o.gar; } for (const id in o.veh || {}) { const v = o.veh[id]; if (!v || typeof v !== 'object') continue; if (v.m !== undefined) { const m = {}; if (v.m && typeof v.m === 'object') for (const k in MELV) if (v.m[k] === 1 || v.m[k] === 2) m[k] = v.m[k]; if (Object.keys(m).length) v.m = m; else delete v.m; } if (v.lv !== undefined && !Number.isFinite(v.lv)) delete v.lv; } },
};
{ const p0 = Quintal.passo; Quintal.passo = function (dt) { p0.call(this, dt); if (Gar.cz.length || Object.keys(Gar.mv).length) Gar.passo(dt); }; }
