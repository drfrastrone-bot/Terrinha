'use strict';
// ============================================================
// material.js — nada se constrói só com dinheiro: madeira, pedra, tábua, prego, parafuso, tijolo e viga, e quanto cada obra pede
// O Trem Bão só vende o que a pessoa já sabe fazer: Degrau.mat, em js/degraus.js
// S.mat = { madeira: quantas... } — fica em um canto do galpão e não ocupa lugar no celeiro
// S.obf = { obra: { madeira: quantas ainda faltam } } — o que cada canteiro está esperando
// ============================================================
IC.tora = icPx(['............', '..xxxxxxxx..', '.x..xxxxxxx.', 'x....xxxxxxx', 'x.xx.xxxxxxx', 'x....xxxxxxx', '.x..xxxxxxx.', '..xxxxxxxx..', '............', 'x.xxxxxxxxxx', '..x.....x...', '............']);
IC.machado = icPx(['....x.......', '...xxx......', '..xxxxx.xx..', '.xxxxxxxxxx.', '.xxxxxxxxx..', '..xxx.xxx...', '...x.xxx.x..', '....xxx.....', '...xxx......', '..xxx.......', '.xxx........', '.xx.........']);
IC.pedra = icPx(['............', '.....xxxx...', '...xxx.xxx..', '..xxxx.xxxx.', '..xxx.xxxxx.', '.xxxx.xxx.xx', '.xxxxx.x.xxx', 'xxxxxxx.xxxx', 'xxxxxx.xxxxx', 'xxxxxx.xxxxx', '.xxxxx.xxxx.', '............']);
IC.picareta = icPx(['...xxxxxx...', '..xxxxxxxx..', '.xxx.xx..xx.', '.xx..xxx..x.', 'xx...xxxx.xx', 'x.....xxx..x', '......xxx...', '.....xxx....', '....xxx.....', '...xxx......', '..xxx.......', '..xx........']);
{
  const tora = (g, x, y, z, L, r) => { g.c(r, r, L, x, y, z, [0x7a4c2a, 0xa8703e], { axis: 'x', seg: 12 }); for (const s of [-1, 1]) { g.c(r * 0.82, r * 0.82, 0.02, x + s * L / 2, y, z, 0xf0cd92, { axis: 'x', seg: 12 }); g.c(r * 0.4, r * 0.4, 0.024, x + s * L / 2, y, z, 0xd9a462, { axis: 'x', seg: 10 }); } };
  model('i_madeira', g => { g.push(0, 0, 0, -0.42); tora(g, 0, 0.17, 0.18, 0.96, 0.17); tora(g, 0.03, 0.17, -0.18, 0.92, 0.17); tora(g, -0.02, 0.46, 0, 0.94, 0.17); g.pop(); });
  model('i_pedra', g => { const c = [0x9d978c, 0xd8d2c6]; g.blob(0.3, -0.14, 0.17, 0.04, c, { det: 1, seed: 3, amp: 0.6, sy: 0.78 }); g.blob(0.22, 0.24, 0.13, 0.12, [0x8d877c, 0xcac3b5], { det: 1, seed: 7, amp: 0.6, sy: 0.8 }); g.blob(0.17, 0.08, 0.44, 0, [0xa8a296, 0xe2dcd0], { det: 1, seed: 5, amp: 0.6, sy: 0.8 }); });
  model('i_tabua', g => { g.push(0, 0, 0, -0.32); for (let i = 0; i < 4; i++) { g.push(0, i * 0.115, 0, (i % 2 ? 0.07 : -0.05)); g.b(1.06, 0.09, 0.36, 0, 0, 0, i % 2 ? [0xc98d54, 0xe8b878] : [0xb87a44, 0xd9a262], { r: 0.01 }); for (const s of [-1, 1]) g.b(0.02, 0.02, 0.02, s * 0.44, 0.088, 0.08, 0x6b3f20, { r: 0 }); g.pop(); } g.pop(); });
  model('i_prego', g => { const m = [0x8792a2, 0xdde4ee], P = (x, z, a, t, h) => { g.push(x, 0, z, a, 1, 0, t); g.c(0.115, 0.115, 0.05, 0, h, 0, [0xb4bfcd, 0xf4f7fb], { seg: 12 }); g.c(0.045, 0.045, h - 0.12, 0, 0.12, 0, m, { seg: 8 }); g.c(0.045, 0.006, 0.13, 0, 0, 0, m, { seg: 8 }); g.pop(); }; P(-0.16, 0.02, 0, 0.2, 0.78); P(0.18, 0.06, 0, -0.26, 0.7); P(0.02, -0.1, 0, 0.02, 0.86); });
  model('i_parafuso', g => { const m = [0x7f8a9a, 0xd4dce8], P = (x, z, a, t, h) => { g.push(x, 0, z, a, 1, 0, t); g.c(0.15, 0.15, 0.1, 0, h, 0, [0x9aa6b6, 0xeef2f8], { seg: 6 }); g.c(0.062, 0.062, h, 0, 0, 0, m, { seg: 8 }); for (let i = 0; i < 6; i++) g.c(0.084, 0.07, 0.035, 0, 0.03 + i * 0.075, 0, i % 2 ? 0x6b7686 : 0xb8c3d2, { seg: 8 }); g.pop(); }; P(-0.2, 0.04, 0, 0.22, 0.62); P(0.12, -0.08, 0, -0.1, 0.74); g.c(0.15, 0.15, 0.1, 0.3, 0, 0.2, [0x8d98a8, 0xe4eaf2], { seg: 6 }); g.c(0.07, 0.07, 0.012, 0.3, 0.1, 0.2, 0x3a4152, { seg: 10 }); }); // dois parafusos e uma porca
  model('i_tijolo', g => { g.push(0, 0, 0, 0.36); for (let j = 0; j < 3; j++) for (let i = 0; i < (j === 2 ? 1 : 2); i++) { const x = j === 1 ? -0.2 + i * 0.42 : j === 2 ? 0.02 : -0.24 + i * 0.46; g.b(0.44, 0.18, 0.28, x, j * 0.19, 0, (i + j) % 2 ? [0xb0553a, 0xd9805c] : [0xa04a32, 0xc96a48], { r: 0.015 }); for (const s of [-0.1, 0.1]) g.b(0.09, 0.09, 0.02, x + s, j * 0.19 + 0.045, 0.14, 0x6e2f1f, { r: 0 }); } g.pop(); });
  model('i_viga', g => { const V = (y, z, a) => { g.push(0, y, z, a); const c = [0x4f6f96, 0x8fb2da]; g.b(1.14, 0.05, 0.28, 0, 0, 0, c, { r: 0 }); g.b(1.14, 0.18, 0.07, 0, 0.05, 0, 0x5f82ae, { r: 0 }); g.b(1.14, 0.05, 0.28, 0, 0.23, 0, [0x6b8fbc, 0xb4d0ee], { r: 0 }); g.pop(); }; g.push(0, 0, 0, -0.5); V(0, 0.16, 0); V(0, -0.17, 0.02); V(0.29, 0, -0.05); g.pop(); });
  // na obra: a pilha de material, o andaime e a caixa de pregos
  model('zpedras', g => { const c = [0x9d978c, 0xd8d2c6]; for (const [x, y, z, r, s] of [[-0.24, 0.12, 0.05, 0.24, 1], [0.2, 0.11, 0.12, 0.22, 2], [0.02, 0.12, -0.18, 0.23, 3], [0, 0.36, 0, 0.2, 4]]) g.blob(r, x, y, z, c, { det: 1, seed: s, amp: 0.6, sy: 0.78 }); });
  model('zvigas', g => { for (let i = 0; i < 3; i++) { const z = (i % 2 ? 0.17 : -0.17) * (i < 2 ? 1 : 0), y = i < 2 ? 0 : 0.2; g.b(1.5, 0.04, 0.24, 0, y, z, 0x5f82ae, { r: 0 }); g.b(1.5, 0.12, 0.06, 0, y + 0.04, z, 0x4f6f96, { r: 0 }); g.b(1.5, 0.04, 0.24, 0, y + 0.16, z, 0x9cc0e6, { r: 0 }); } });
  model('zcaixap', g => { g.b(0.4, 0.2, 0.3, 0, 0, 0, [PAL.wood, PAL.woodL], { r: 0.01 }); g.b(0.33, 0.02, 0.23, 0, 0.19, 0, 0x5b6270, { r: 0 }); const r = mulberry32(5); for (let i = 0; i < 12; i++) g.b(0.11, 0.02, 0.02, (r() - 0.5) * 0.24, 0.205 + r() * 0.03, (r() - 0.5) * 0.16, 0xdde4ee, { r: 0, ry: r() * 3 }); g.c(0.03, 0.03, 0.3, 0.34, 0.02, 0.05, PAL.woodL, { axis: 'z', seg: 6 }); g.b(0.17, 0.08, 0.08, 0.34, 0, -0.1, 0x7d8998, { r: 0 }); });
  model('zandaime', g => { // duas escadas, duas pranchas e o balde pendurado
    for (const x of [-0.72, 0.72]) for (const z of [-0.3, 0.3]) g.b(0.1, 2.05, 0.1, x, 0, z, [PAL.woodD, PAL.wood], { r: 0 }); for (const x of [-0.72, 0.72]) for (let i = 0; i < 5; i++) g.b(0.07, 0.06, 0.6, x, 0.22 + i * 0.38, 0, PAL.woodL, { r: 0 }); for (const y of [0.98, 1.86]) for (let i = 0; i < 3; i++) g.b(1.72, 0.06, 0.2, 0, y, -0.22 + i * 0.22, i % 2 ? PAL.woodL : 0xe0b070, { r: 0 });
    g.b(0.06, 1.7, 0.05, 0, 0.12, -0.31, PAL.wood, { r: 0, rz: 0.72 }); g.b(0.03, 0.36, 0.03, 0.42, 1.5, 0.34, 0xfff3dc, { r: 0 }); g.c(0.13, 0.1, 0.17, 0.42, 1.3, 0.34, [0x8792a2, 0xdde4ee], { seg: 10 }); g.b(0.3, 0.14, 0.18, -0.36, 1.04, 0.02, 0xc4694a, { r: 0 }); g.b(0.3, 0.14, 0.18, -0.3, 1.18, 0.02, 0xb0553a, { r: 0 });
  });
}
// p: preço de uma no Trem Bão
const MATR = [
  { id: 'madeira', nm: 'Madeira', um: 'madeira', ms: 'madeiras', p: 8, ds: 'Tora boa de serra. Também dá para cortar na sua fazenda.' },
  { id: 'pedra', nm: 'Pedra', um: 'pedra', ms: 'pedras', p: 7, ds: 'Para alicerce e calçada. Tem no seu chão e na beira do rio.' },
  { id: 'tabua', nm: 'Tábua', um: 'tábua', ms: 'tábuas', p: 14, ds: 'Aplainada e reta. Parede, piso e balcão começam aqui.' },
  { id: 'prego', nm: 'Prego', um: 'prego', ms: 'pregos', p: 2, ds: 'Segura tudo no lugar. Compre um punhado.' },
  { id: 'parafuso', nm: 'Parafuso', um: 'parafuso', ms: 'parafusos', p: 4, ds: 'Segura o que balança: portão, máquina e motor.' },
  { id: 'tijolo', nm: 'Tijolo', um: 'tijolo', ms: 'tijolos', p: 4, ds: 'Bem queimado, da olaria do vale.' },
  { id: 'viga', nm: 'Viga de aço', um: 'viga de aço', ms: 'vigas de aço', p: 260, ds: 'Para construção grande, que precisa de força.' },
];
const MATRB = {}; MATR.forEach(m => MATRB[m.id] = m);
// a receita das primeiras obras, escolhida uma por uma. O resto sai da conta em Mate.conta, pelo tamanho da obra
const M6 = (madeira, pedra, tabua, prego, tijolo, viga, parafuso) => { const o = { madeira, pedra, tabua, prego, parafuso, tijolo, viga }; for (const k in o) if (!o[k]) delete o[k]; return o; };
const RECM = {
  poco: M6(3, 2), calcada: M6(0, 3), banca: M6(5), porteira: M6(8, 2), celeiro: M6(12, 4, 0, 10), pasto: M6(14, 0, 0, 14), garagem: M6(8, 4, 0, 12), garb: M6(6, 0, 14, 26, 0, 0, 8), posto: M6(4, 0, 12, 24, 20), praca: M6(6, 10, 0, 0, 12), maquinas: M6(6, 12, 10, 20, 24, 0, 12), rancho: M6(12, 0, 20, 40, 30), ponto: M6(4, 0, 6, 12, 10),
  placa1: M6(4, 0, 4, 8), placa2: M6(4, 4, 8, 14), placa3: M6(6, 20, 24, 50, 0, 5), placa4: M6(0, 60, 60, 140, 0, 22), leiteria: M6(6, 8, 10, 16), banquinha: M6(3, 0, 6, 10),
  c_galinha: M6(8, 0, 0, 10), c_pato: M6(8, 8, 0, 12), c_vaca: M6(14, 0, 8, 24), c_ovelha: M6(16, 20, 24, 50), c_porco: M6(36, 12, 40, 90, 60, 2),
  barn1: M6(16, 0, 10, 20), barn2: M6(20, 0, 40, 80, 60), barn3: M6(60, 0, 240, 450, 560, 36), house1: M6(24, 20, 70, 140, 240, 3), house2: M6(0, 60, 320, 700, 1100, 40), house3: M6(0, 300, 1600, 3600, 6000, 280), stand1: M6(8, 0, 14, 30), stand2: M6(20, 0, 140, 280, 260, 10),
  pen1: M6(14, 0, 8, 30), pen2: M6(90, 0, 140, 360, 160, 10), pen3: M6(300, 0, 800, 2000, 1500, 70), moinho: M6(10, 12, 16, 30, 0, 0, 12), silo2: M6(0, 200, 0, 1200, 900, 130),
  cimento: M6(0, 30, 0, 0, 60), sinal: M6(10, 10, 10, 20, 20, 2), galpao: M6(0, 50, 140, 380, 580, 38), asfalto: M6(0, 1500, 0, 0, 0, 20), esteira: M6(0, 0, 460, 2300, 780, 310), ponte: M6(0, 1200, 400, 2000, 2400, 500),
  lenhador: M6(18, 8, 14, 30), bosque: M6(4, 0, 0, 8), lavra: M6(24, 20, 20, 40), gar2: M6(12, 20, 40, 80, 180, 2, 30), gar3: M6(0, 60, 90, 200, 420, 16, 80), len2: M6(30, 20, 40, 90, 60, 2), len3: M6(60, 0, 160, 320, 340, 16),
};
// em Arrumar também: cerca, chão e rua gastam material por trecho, e cada peça tem a sua lista. Planta, terra batida e cerca viva não pedem
const TRECHO = { // na ordem de CERCAS, CHAOS e VIAS: [o que pede, quantos metros faz com isso]
  cerca: [0, [M6(1, 0, 0, 2), 2], [M6(1, 0, 0, 2), 2], 0, [M6(0, 3), 2], [M6(2, 0, 0, 4), 1]], chao: [0, 0, [M6(0, 1), 4], [M6(0, 0, 0, 0, 4), 4], [M6(0, 0, 1, 2), 4]], vias: [0, 0, [M6(0, 3), 3], [M6(0, 2), 3]],
};
const PECAM = {
  rock0: M6(0, 3), rock1: M6(0, 5), banco: M6(0, 0, 4, 6), mesa: M6(0, 0, 8, 12), tronco: M6(4), vaso: M6(0, 0, 0, 0, 3), barril: M6(0, 0, 4, 4), caixote: M6(0, 0, 2, 4), correio: M6(1, 0, 1, 4), estrado: M6(2, 0, 4, 10), espantalho: M6(3, 0, 0, 2), bandeiras: M6(3, 0, 0, 4), arco: M6(4, 0, 4, 8), guardasol: M6(2, 0, 2, 6), balanco: M6(5, 0, 2, 10), carroca: M6(4, 0, 10, 20), catavento: M6(6, 0, 4, 16), lago: M6(0, 20), estatua: M6(0, 12), fonte: M6(0, 30, 0, 0, 40), coreto: M6(20, 0, 30, 80, 40),
  poste: M6(3, 0, 0, 4), lanterna: M6(0, 2, 0, 2), fogueira: M6(4, 6), estaca: M6(1, 0, 0, 2), tocha: M6(1), lampiao: M6(0, 3, 0, 2), varal: M6(4, 0, 0, 6), poste2: M6(4, 0, 0, 8), refletor: M6(0, 4, 0, 0, 0, 1),
  arvnatal: M6(2, 0, 0, 4), nataluz: M6(2, 0, 0, 4), estguia: M6(2, 0, 0, 4), rena: M6(2, 0, 0, 6), arconatal: M6(4, 0, 0, 8), presepio: M6(4, 0, 8, 16), treno: M6(0, 0, 8, 14), fogueirao: M6(10), mastro: M6(3, 0, 0, 2), correioel: M6(0, 0, 3, 6), tacho: M6(2, 4), noivos: M6(0, 0, 3, 4), arraial: M6(8, 0, 0, 12), barpesca: M6(6, 0, 8, 20), barcomida: M6(6, 0, 10, 24), palco: M6(14, 0, 24, 60),
  cancela: M6(0, 2, 3, 6), v_cavalete: M6(0, 0, 3, 6), v_pare: M6(1, 0, 1, 4), v_seta: M6(1, 0, 1, 4), v_40: M6(1, 0, 1, 4), v_bicho: M6(1, 0, 1, 4), v_lombada: M6(0, 4), v_posterua: M6(0, 2, 0, 0, 0, 1), v_semaforo: M6(0, 3, 0, 0, 0, 1), tanqueg: M6(0, 0, 0, 0, 60, 1, 12), tanqueg2: M6(0, 40, 0, 0, 240, 8, 40),
};
const Mate = {
  n: k => S && S.mat && S.mat[k] || 0,
  total: () => MATR.reduce((a, m) => a + Mate.n(m.id), 0),
  poe(k, n) { S.mat = S.mat || {}; S.mat[k] = Math.max(0, (S.mat[k] || 0) + n); if (!S.mat[k]) delete S.mat[k]; },
  // ---------- quanto uma obra pede ----------
  // p é o preço que a obra tinha até a 3.40 (p0): o material pedido não muda quando o preço muda
  conta(p) { const q = Math.pow(p, 0.3) * (p > 20000 ? Math.pow(p / 20000, 0.36) : 1), r = (v, d) => { d = v > 1000 ? 50 : v > 200 ? 10 : d; return Math.max(d, Math.round(v / d) * d); }; /* obra grande cresce mais depressa */ return M6(r(q * 0.5, 2), 0, r(q * 1.2, 2), r(q * 2.5, 5), r(q * 3, 5), p > 20000 ? r(q * 0.25, 1) : 0); },
  custo(kind, id) {
    if (kind === 'obz') return RECM[id] || (/^c_/.test(id) ? this.conta(Real.velho(CURR[id.slice(2)])) : LOC.fab[id] ? this.custo('fact', id) : {}); if (kind === 'fact') return RECM[id] || this.motor(this.conta(Real.velho(FACT.find(f => f.id === id))));
    if (kind === 'barn' || kind === 'house' || kind === 'stand' || kind === 'pen') return RECM[kind + (S[kind] + 1)] || {}; if (kind === 'cur') return Cur.tem(id) ? this.conta(Cur.preco(id).p0) : this.custo('obz', 'c_' + id); if (kind === 'len') return RECM['len' + (Lenhador.n() + 1)] || {}; if (kind === 'gar') return RECM[Gar.obr1()] || {}; if (kind === 'irr') return M6(4 + id * 2, 0, 0, 10 + id * 8, 0, [0, 0, 0, 1, 2, 5, 10, 18, 32, 55, 90, 150][id]);
    if (kind === 'pat') return RECM[id] || {}; if (kind === 'fei') return Fe.custo(id); if (kind === 'upg') return id === 'silo2' ? RECM.silo2 : {}; if (kind === 'canto') return this.conta(id * 0.4); return {};
  },
  motor(c) { c.parafuso = Math.max(12, Math.round((c.prego || 0) * 0.3 / 4) * 4); return c; }, // fábrica tem máquina, e máquina leva parafuso
  falta(c) { const o = {}; let t = 0; for (const k in c) { const n = c[k] - this.n(k); if (n > 0) { o[k] = n; t++; } } return t ? o : null; },
  gasta(c) { for (const k in c) this.poe(k, -c[k]); },
  preco(c) { let t = 0; for (const k in c) t += MATRB[k].p * c[k]; return cent(t); },
  // ---------- texto e etiquetas ----------
  qt: (k, n) => `${fmt(n)} ${n === 1 ? MATRB[k].um : MATRB[k].ms}`,
  txt(c) { const L = Object.keys(c).map(k => this.qt(k, c[k])); return L.length > 1 ? L.slice(0, -1).join(', ') + ' e ' + L[L.length - 1] : L[0] || ''; },
  // cada material com quanto precisa. Verde quando já tem
  tags(c, f) { const L = Object.keys(c); return L.length ? `<span class="mti">${L.map(k => `<i class="${(f ? !f[k] : this.n(k) >= c[k]) ? 'ok' : ''}" title="${MATRB[k].nm}">${img('i:' + k)}${fmt(c[k])}</i>`).join('')}</span>` : ''; },
  // o que a próxima construção pede, para a linha da loja
  da(kind, id) { const o = offer(kind, id); return o.own || o.obra || S.lv < o.lv || !Canteiro.quer(kind, id) ? '' : this.tags(this.custo(kind, id)); },
  // ---------- em Arrumar: por trecho ou por peça ----------
  peca: id => PECAM[id] || {}, soma(o, c, n) { for (const k in c) { o[k] = (o[k] || 0) + c[k] * n; if (!o[k]) delete o[k]; } return o; }, junta(c, n) { for (const k in c) this.poe(k, c[k] * (n || 1)); },
  lotes: (k, t, n) => Math.ceil(n / (TRECHO[k][t][1] * (k === 'chao' ? 4 : 1))), // o chão é pintado em quartos de metro
  conta5(k) { const N = new Array(16).fill(0); for (const v of k === 'cerca' ? Sitio.CE : k === 'vias' ? Sitio.RU : Sitio.CH) N[v]++; if (k === 'chao' && N[9]) for (let i = 0; i < Sitio.CH.length; i++) if (Sitio.CH[i] === 9 && !(Sitio.CB[i] & 2)) N[10]++; /* debaixo da passarela continua tendo água */ return N; },
  // uma casa da grade passa do tipo a para o b. R.mt é o que o traço já gastou. Devolve o material que acabou, ou vazio
  risca(R, k, a, b) {
    const N = R.N || (R.N = this.conta5(k)), L = TRECHO[k], u = t => L[t] ? this.lotes(k, t, N[t]) : 0, a0 = u(a), b0 = u(b); N[a]--; N[b]++; const da = u(a) - a0, db = u(b) - b0; if (!da && !db) return ''; const m = Object.assign({}, R.mt); if (da) this.soma(m, L[a][0], da); if (db) this.soma(m, L[b][0], db);
    for (const q in m) if (m[q] > this.n(q)) { N[a]++; N[b]--; return q; } R.mt = m; return '';
  },
  rua(t, n) { const L = TRECHO.vias[t]; if (!L) return {}; const N = this.conta5('vias')[t]; return this.soma({}, L[0], this.lotes('vias', t, N + n) - this.lotes('vias', t, N)); }, // abrir uma rua inteira de uma vez
  desmonta() { for (const k in TRECHO) this.conta5(k).forEach((n, t) => { if (n && TRECHO[k][t]) this.junta(TRECHO[k][t][0], this.lotes(k, t, n)); }); }, // trocar a planta da fazenda devolve cerca, chão e rua
  ACA: { madeira: 'Acabou a madeira', pedra: 'Acabou a pedra', tabua: 'Acabaram as tábuas', prego: 'Acabaram os pregos', parafuso: 'Acabaram os parafusos', tijolo: 'Acabaram os tijolos', viga: 'Acabaram as vigas' },
  // ---------- juntar com as próprias mãos ----------
  ganha(k, n, x, y, z, so) { this.poe(k, n); for (let i = 0; i < Math.min(6, n); i++) Gesto.depois(i * 0.07, () => { flyItem(k, x + (Math.random() - 0.5) * 0.7, y, z + (Math.random() - 0.5) * 0.4); if (i % 2 === 0) Snd.play('colhe'); }); combo[k] = (combo[k] || 0) + n; comboT = 2; HUD.combo(combo); if (!so) saveLocal(); },
  // ---------- balão em cima da obra: o que ela ainda espera ----------
  PX: {
    madeira: ['.kkkkkkk.', 'keekbbbbk', 'kekekbbbk', 'keekbbbbk', '.kkkkkkk.'], pedra: ['..kkkk...', '.kggwwk..', 'kgggggwk.', 'kddggggk.', '.kkkkkk..'], tabua: ['.........', 'kkkkkkkkk', 'koooooook', 'kyyyyyyyk', 'kkkkkkkkk'], prego: ['.kkkkkkk.', '.kwwwwgk.', '.kkkkkkk.', '...kwk...', '...kwk...', '...kgk...', '...kgk...', '....k....'], parafuso: ['..kkkkk..', '..kwwgk..', '..kkkkk..', '...kwk...', '..kkkgk..', '...kwk...', '..kgkkk..', '...kkk...'], tijolo: ['kkkkkkkkk', 'krrkrrrrk', 'kkkkkkkkk', 'krrrrkrrk', 'kkkkkkkkk'], viga: ['kkkkkkkkk', 'kvvvvvvvk', '.kkvvvkk.', 'kvvvvvvvk', 'kkkkkkkkk'],
  },
  PC: { k: '#3b1f10', e: '#f0cd92', b: '#a8703e', g: '#a8a296', w: '#f4f0e8', d: '#7d776c', o: '#d9a262', y: '#b87a44', r: '#c4694a', v: '#8fb2da' },
  curto: n => n > 999 ? n > 9949 ? Math.round(n / 1000) + 'k' : (Math.round(n / 100) / 10 + 'k').replace('.', ',') : String(n),
  balao(f) { // o que falta, em figurinhas e números
    const L = Object.keys(f), T = L.map(k => this.curto(f[k])), w = L.map((k, i) => 10 + pxW(T[i], F5) + 3), W = w.reduce((a, b) => a + b, 0) + 7, H = 17; const s = pxSprite(W, H + 4, c => { pxPlate(c, W, H, '#fffaf0', '#5a3418', '#ffffff', '#ead9b8'); c.fillStyle = '#5a3418'; c.fillRect((W >> 1) - 3, H, 7, 1); c.fillRect((W >> 1) - 2, H + 1, 5, 1); c.fillRect((W >> 1) - 1, H + 2, 3, 1); c.fillStyle = '#fffaf0'; c.fillRect((W >> 1) - 2, H - 1, 5, 1); c.fillRect((W >> 1) - 1, H, 3, 1); c.fillRect(W >> 1, H + 1, 1, 1); let x = 4; L.forEach((k, i) => { pxGrid(c, this.PX[k], this.PC, x, Math.round(8.4 - this.PX[k].length / 2)); pxText(c, T[i], x + 11, 12, '#6b3f1c', F5, 'l'); x += w[i]; }); }, 7), m = s.material; m.depthTest = m.depthWrite = true; m.depthFunc = THREE.AlwaysDepth; m.alphaTest = 0.5; s.center.set(0.5, 0); return s; // grava a profundidade, para o contorno das coisas de trás não riscar o balão
  },
  // ---------- quando falta material: comprar tudo de uma vez ou ir buscar ----------
  pede(c) { return Object.keys(c).filter(k => c[k] > 0).map(k => k + ':' + c[k]).join('+'); },
  le(i) { const o = {}; for (const q of String(i).split('+')) { const [k, n] = q.split(':'); if (MATRB[k] && +n > 0) o[k] = +n; } return o; },
  loja: () => APPQ.trem(), sabe: k => Degrau.mat(k),
  // o que a pessoa consegue fazer com as próprias mãos. A forja e a serra velhas, na frente da lavra, servem para quem ainda não tem as suas
  FAZ: ['prego', 'parafuso', 'viga', 'tabua', 'madeira', 'pedra'],
  jeito(k) {
    if (k === 'madeira') return { t: 'Cortar madeira', ic: 'machado', f: () => Lenha.leva('madeira') }; if (k === 'pedra') return { t: 'Quebrar pedra', ic: 'picareta', f: () => !Dentro.on && P.x < 45 && Lenha.perto('pedra') || !Lavra.tem() ? Lenha.leva('pedra') : Lavra.vai() };
    if (k === 'tabua') return this.n('madeira') > 0 ? { t: 'Serrar tábuas', ic: 'serra', f: () => Lenhador.tem('lenhador') ? Lenhador.vai('serra') : Velha.vai('serra') } : { t: 'Cortar madeira', ic: 'machado', f: () => Lenha.leva('madeira') };
    const r = RECFB[k]; if (!r) return null; if (Object.keys(r.i).some(q => this.n(q) < r.i[q])) return { t: 'Buscar ferro', ic: 'picareta', f: () => Lavra.vai() }; return { t: { prego: 'Fazer pregos', parafuso: 'Fazer parafusos', viga: 'Fazer vigas' }[k], ic: 'bigorna', f: () => Forja.tem() ? Forja.vai(() => Forja.abre(k)) : Velha.vai('forja', k) };
  },
  // c: o que a obra pede · f: o que falta trazer · o.vai: para onde voltar com o material
  tela(nm, c, f, o) {
    o = o || {}; const fl = {}; for (const k in f) { const n = f[k] - this.n(k) - this.vindo(k); if (n > 0) fl[k] = n; } const [fv, fm] = Degrau.parte(fl), cam = Object.keys(f).some(k => this.vindo(k) > 0), vazio = !Object.keys(fl).length, cx = vazio && S.enc.find(e => e.k === 'mat' && e.st === 2 && !e.ab), p = this.preco(fv), so = Object.keys(fm), tl = Object.keys(fv).length > 0, cel = this.loja(), qm = so.length ? fm : fl, mao = vazio ? '' : this.FAZ.find(k => qm[k]) || '', mo = mao && this.jeito(mao), ok = S.cash >= p; Snd.play('ui');
    const ex = { prego: 'na forja', parafuso: 'na forja', viga: 'na forja', tabua: 'na serra', madeira: 'das árvores', pedra: 'das pedras' }, nl = L => L.length > 1 ? L.slice(0, -1).join(', ') + ' e ' + L[L.length - 1] : L[0], L0 = so.map(k => MATRB[k].ms), tx = cx ? `A caixa está ${Entrega.porta()}. É só abrir e trazer para cá.` : vazio ? 'A caixa da Guará chega já. É só abrir e trazer para cá.' : so.length ? `${nl(L0)[0].toUpperCase() + nl(L0).slice(1)}: ${so.every(k => ex[k] === ex[so[0]]) ? /^das/.test(ex[so[0]]) ? 'você tira ' + ex[so[0]] : 'você faz ' + ex[so[0]] : 'saem das suas mãos'}.${Forja.tem() || !so.some(k => RECFB[k]) ? '' : ' Tem uma forja velha na frente da lavra.'}` : cam ? 'Uma parte já vem vindo. O resto dá para pedir agora.' : mo ? `Compre ${cel ? 'no Trem Bão' : 'na estação'} ou ${/^(prego|parafuso|viga|tabua)$/.test(mao) ? 'faça' : 'junte'} com as próprias mãos.` : cel ? 'Tem no Trem Bão, em Construção.' : 'Tem na estação, no Trem Bão.', compra = !tl ? '' : cel ? `<button class="btn ${so.length ? '' : 'go'}" data-s="cp" ${ok ? '' : 'disabled'}>${ok ? 'Comprar por ' + (p > 99999 ? rsk(p) : rs(p)) : 'Faltam ' + (p - S.cash > 99999 ? rsk(p - S.cash) : rs(p - S.cash))}</button>` : `<button class="btn ${so.length ? '' : 'go'}" data-s="es">Ir até a estação</button>`;
    if (Phone.on) Phone.close(true); sheet(`<div class="day mfa"><small>${esc(nm)}</small><h2>${cx ? 'O material chegou' : vazio ? 'O material está a caminho' : 'Falta material'}</h2><div class="mls n${Object.keys(c).length}">${Object.keys(c).map(k => { const n = c[k] - (f[k] || 0) + Math.min(f[k] || 0, this.n(k)); return `<div class="${n >= c[k] ? 'ok' : ''}">${img('i:' + k)}<b>${MATRB[k].nm}</b><span>${fmt(n)} de ${fmt(c[k])}</span></div>`; }).join('')}</div><p>${tx}</p><div class="two">${cx ? '<button class="btn" data-s="x">Depois</button><button class="btn go" data-s="cx">Buscar a caixa</button>' : vazio ? '<button class="btn go" data-s="x">Entendi</button>' : so.length ? `${compra || '<button class="btn" data-s="x">Depois</button>'}<button class="btn go" data-s="mao">${svg(mo.ic)}${mo.t}</button>` : `${mo ? `<button class="btn ${tl && (ok || !cel) ? '' : 'go'}" data-s="mao">${svg(mo.ic)}${mo.t}</button>` : '<button class="btn" data-s="x">Depois</button>'}${compra}`}</div></div>`, { f: k => { closeSheet(); if (k === 'cp') { S.mq = o.vai || ''; if (buy('mat', this.pede(fv))) { saveLocal(); /* o aviso do pedido já diz a que horas a caixa chega */ } else { Snd.play('erro'); toast('Não deu para comprar agora.'); } } else if (k === 'mao') mo.f(); else if (k === 'es') { S.mq = o.vai || ''; Degrau.vai('trem', 'mat'); } else if (k === 'cx') Entrega.vai(cx); } });
  },
  // abriu a caixa: o que veio e o canteiro que estava esperando
  chegou(e) {
    const c = this.le(e.i), ar = /^ob:/.test(S.mq || '') ? S.mq : '', v = ar ? '' : Canteiro.espera(c), nm = v ? Canteiro.nome(v) : ''; S.mq = ''; sheet(`<div class="day unb mfa"><small>Chegou!</small><h2>Material de construção</h2><div class="mls">${Object.keys(c).map(k => `<div class="ok">${img('i:' + k)}<b>${MATRB[k].nm}</b><span>${fmt(c[k])}</span></div>`).join('')}</div><p>${v ? `${esc(nm)}: tem uma obra esperando por isto.` : ar ? 'Agora dá para continuar de onde você parou.' : 'Guardado no galpão até a próxima obra.'}</p>${v || ar ? `<div class="two"><button class="btn" data-s="x">Depois</button><button class="btn go" data-s="ir">${v ? 'Levar para a obra' : 'Voltar a Arrumar'}</button></div>` : '<button class="btn go" data-s="x">Muito bom</button>'}</div>`, { f: k => { closeSheet(); if (k === 'ir') { if (v) Canteiro.vai(v); else Obra.retoma(ar); } } });
  },
  vindo: k => S.enc ? S.enc.reduce((a, e) => a + (e.k === 'mat' ? Mate.le(e.i)[k] || 0 : 0), 0) : 0,
  // para o que se faz na hora, sem canteiro: ou tem tudo, ou abre a tela do que falta
  precisa(nm, c) { if (!this.falta(c)) return true; this.tela(nm, c, c); return false; }, // a tela já desconta o que a pessoa tem
  // ---------- Construção, no Trem Bão: a lista de compras ----------
  PASSO: { madeira: 5, pedra: 5, tabua: 5, prego: 10, parafuso: 5, tijolo: 10, viga: 1 }, car: {}, feito: 0,
  resta(id) { const f = Canteiro.falta(id); if (!f) return null; const o = {}; for (const k in f) { const n = f[k] - this.n(k) - this.vindo(k); if (n > 0) o[k] = n; } return Object.keys(o).length ? o : null; },
  foto(id) { if (id.startsWith('m:fei:')) return Fe.foto(id.slice(6)); const m = id.startsWith('m:'), b = m ? Canteiro.base(id) : id, o = OBZB[b]; return img(/^p\d/.test(b) ? 'm:aspersor' : /^(pasto|c_)/.test(b) || !o ? /^c_/.test(b) ? 'a:' + b.slice(2) : 'm:' + (b === 'casa' ? 'casa' + (S.house + 1) : b === 'patio' ? 'posto' : b === 'pasto' ? 'galinheiro' : b) : id === 'm:barn' ? 'm:celeiro' + (S.barn + 1) : id === 'm:stand' ? 'm:banca' + (S.stand + 1) : /^t:/.test(o.im) ? 'm:poco' : o.im); },
  depto() {
    const V = VAGAO.mat, ob = Canteiro.lista().map(id => [id, this.resta(id)]).filter(q => q[1]).slice(0, 4), c = this.car, p = this.preco(c), n = Object.keys(c).length, u = S.enc.filter(e => e.k === 'mat').pop();
    return `<div class="ljb" style="--a:${V[2]};--b:#fff6dc"><i>${svg(V[1])}</i><div><b>${V[3]}</b><span>Tudo para a sua obra</span></div></div>${this.feito ? `<div class="tok">${svg('ok')}<span><b>${Trem.aqui() ? 'É seu!' : 'Pedido embarcado!'}</b>${Trem.aqui() || !u ? 'Já foi para a sua fazenda' : 'Guarde o celular e ele chega ' + Hora.as(u.t)}</span></div>` : ''}
    ${ob.map(([id, f]) => { const [fv, fm] = Degrau.parte(f), v = this.preco(fv), ok = S.cash >= v, so = Object.keys(fm).length; return `<div class="card mob">${this.foto(id)}<div class="tx"><b>${esc(Canteiro.nome(id))}</b><small>Ainda falta para a obra:</small></div>${this.tags(f, f)}${Object.keys(fv).length ? `<button class="wide ${ok ? '' : 'dis'}" data-a="tr" data-id="mtf" data-p="${id}">${ok ? (so ? 'Comprar o que tem por ' : 'Comprar tudo por ') + rs(v) : 'Faltam ' + rs(v - S.cash)}</button>` : ''}</div>`; }).join('')}
    <div class="grp mrg">${MATR.map(m => !Degrau.mat(m.id) ? `<div class="mrw mrt">${img('i:' + m.id)}<div class="tx"><b>${svg('cad')}${m.nm}</b></div><div class="mrq"><span>${Degrau.FEZ[m.id].t} e a gente passa a trazer.</span><div class="bar"><i style="width:${Math.min(100, Degrau.quanto(m.id) / Degrau.FEZ[m.id].n * 100)}%"></i></div><small>${fmt(Degrau.quanto(m.id))} de ${fmt(Degrau.FEZ[m.id].n)}</small></div></div>` : `<div class="mrw">${img('i:' + m.id)}<div class="tx"><b>${m.nm}</b><span>${rs(m.p)}</span></div><div class="mqt">${c[m.id] ? `<button data-a="tr" data-id="mtl" data-p="${m.id}" aria-label="Menos ${m.nm}">${svg('menos')}</button><b>${fmt(c[m.id])}</b>` : `<small>${this.n(m.id) ? 'você tem ' + fmt(this.n(m.id)) : ''}</small>`}<button data-a="tr" data-id="mtm" data-p="${m.id}" aria-label="Mais ${m.nm}">${svg('mais')}</button></div></div>`).join('')}</div>
    <div class="mbr"><button class="wide btn go ${n && S.cash >= p ? '' : 'dis'}" data-a="tr" data-id="mtc">${!n ? 'Escolha a quantidade' : S.cash >= p ? 'Comprar por ' + rs(p) : 'Faltam ' + rs(p - S.cash)}</button></div>`;
  },
  clica(a, k) {
    if ((a === 'mtm' || a === 'mtl') && !Degrau.mat(k)) { Snd.play('erro'); return; } if (a === 'mtm' || a === 'mtl') { const s = this.PASSO[k], v = (this.car[k] || 0) + (a === 'mtm' ? s * (this.car[k] >= s * 10 ? 5 : 1) : -s * (this.car[k] > s * 10 ? 5 : 1)); if (v > 0) this.car[k] = Math.min(2000, v); else delete this.car[k]; this.feito = 0; Snd.play('ui'); buzz(6); Phone.draw(); return; }
    const c = a === 'mtf' ? Degrau.parte(this.resta(k) || {})[0] : this.car; if (!c || !Object.keys(c).length) { Snd.play('ui'); phToast('Escolha a quantidade em mais e menos.'); return; } const i = this.pede(c); if (!buy('mat', i)) { Snd.play('erro'); phToast(porque('mat', i), 1); return; }
    if (a === 'mtf') S.mq = k; else this.car = {}; this.feito = 1; Snd.play('compra'); buzz([14, 30, 20]); saveLocal(); Phone.draw(); const s = $('ph-view').querySelector('.scr'); if (s) s.scrollTop = 0;
  },
  // ---------- o que está guardado ----------
  cartao() { const L = [...MATR, MATRB.ferro, MATRB.carvao].filter(m => this.n(m.id) > 0); return `<p class="sec">Material de construção</p><div class="grp">${L.length ? `<div class="mto">${L.map(m => `<span>${img('i:' + m.id)}<b>${fmt(this.n(m.id))}</b><small>${m.nm}</small></span>`).join('')}</div>` : ''}${this.loja() ? `<button class="row" data-a="obmat">${img('i:tijolo')}<div class="tx"><b>${L.length ? 'Comprar mais' : 'Comprar material'}</b><span>Trem Bão, Construção</span></div>${svg('seta')}</button>` : L.length ? '' : `<div class="row">${img('i:madeira')}<div class="tx"><b>Nada guardado</b><span>Corte uma árvore para começar</span></div></div>`}</div>`; },
  abre() { if (Degrau.on() && Degrau.fechado('trem')) { Degrau.porta('trem', 'mat'); return; } this.feito = 0; this.car = {}; if (mode !== 'phone') openApp('trem', { now: 1 }); else Phone.go('trem'); Trem.zera(); Trem.vai('cat', { cat: 'mat' }); },
  // fazendas de antes: o que sobrou das obras que já estão de pé
  garante() {
    if (S.obz && !Lenha.tem('machado') && (MISSIONS[S.mi] || {}).k === 'arvores') Zero.proxima(); // quem estava nas primeiras metas antes da 3.10
    if (!S || S.mat) return; const v = S.lv > 1 || S.mi > 0 || (S.st.obras0 || 0) > 0; S.mat = {}; if (!v || !S.made) return; const k = Math.min(4, 1 + S.lv / 6); Object.assign(S.mat, { madeira: Math.round(12 * k), pedra: Math.round(6 * k), tabua: Math.round(10 * k), prego: Math.round(24 * k), tijolo: Math.round(20 * k) }); if (S.lv > 9) S.mat.viga = 4;
    message('tiao', 'Limpei o galpão e achei as sobras das suas obras: madeira, tábua, prego e tijolo. Guardei tudo, porque agora cada construção pede o seu material. O que faltar, o Trem Bão entrega. Madeira e pedra dá para tirar da sua terra mesmo.');
  },
};
