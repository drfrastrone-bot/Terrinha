'use strict';
// ============================================================
// acerto.js — o que ficou da trilha da mata, que saiu do jogo na 3.40 a pedido do dono
//   Ninguém perde nada: tudo o que a pessoa comprou, construiu, guardou ou ainda ia receber por causa da mata vira dinheiro, uma vez só, ao abrir a fazenda
//   faz(o) troca e limpa · tira(o) só limpa, para a fazenda de outra pessoa · limpa(m) confere S.mata do que vem de fora
//   O que já estava na casa de alguém continua lá e continua funcionando: os quatro entalhes e o retrato da mesa cheia, no fim deste arquivo
//   As contas são as da 3.39.1. S.mata guarda só o que foi vivido, e dv, o recado do dinheiro, some depois de lido
// ============================================================
const Acerto = {
  // o que valia cada ingrediente e cada material
  V: { mt_ave: 70, mt_caca: 110, mt_porco: 150, mt_jacare: 210, mt_couro: 90, mt_cogu: 45, mt_erva: 25, mt_jabu: 32, mt_palmito: 75, mt_mel: 95 },
  M: { madeira: 8, pedra: 7, tabua: 14, prego: 2, viga: 260, ferro: 50, carvao: 12 },
  // o que cada nível de equipamento custou: mochila, lampião, arma, munição, cano, gatilho e cartucheira
  Q: {
    moc: [{ mt_couro: 5 }, { mt_couro: 14, tabua: 6 }, { mt_couro: 26, tabua: 14, ferro: 6 }], luz: [{ mt_couro: 4, ferro: 6, carvao: 6 }], arco: [{ madeira: 20, mt_couro: 4 }, { madeira: 40, ferro: 8, mt_couro: 12 }], flecha: [{ madeira: 10, pedra: 24, mt_couro: 2 }, { madeira: 20, ferro: 14, mt_couro: 8 }],
    cano: [{ ferro: 4, mt_couro: 2 }, { ferro: 12, mt_couro: 6 }], gat: [{ ferro: 3, madeira: 10 }, { ferro: 9, mt_couro: 4 }], cart: [{ mt_couro: 5 }, { mt_couro: 12, ferro: 4 }],
  },
  P: [{ madeira: 8, prego: 8 }, { tabua: 10, prego: 20 }, { tabua: 16, viga: 1, prego: 30 }, { madeira: 24, viga: 2, prego: 40, mt_couro: 6 }], // as passagens da trilha
  A: { w: [0, 600, 900, 1200, 1200, 1600, 1600, 1600, 1600, 2200], m: [0, 800, 1800, 1800, 2400, 6000], g: [0, 700, 900, 1200, 1200], e: [0, 1100, 400, 700] }, // os acabamentos comprados
  E: 5522, // a entrada na fazenda, com o material
  // os dez pratos
  R: { galinhada: { mt_ave: 2, milho: 2, mt_erva: 1 }, pacocap: { mt_caca: 2, farinha: 1 }, geleiajabu: { mt_jabu: 6 }, caldocogu: { mt_cogu: 3, leite: 1, mt_erva: 1 }, empadao: { mt_palmito: 2, farinha: 2, ovo: 2 }, ensopado: { mt_caca: 3, cenoura: 2, mt_cogu: 1 }, tucupi: { mt_ave: 3, mandioca: 2, mt_erva: 1 }, pernil: { mt_porco: 2, mt_mel: 1, mt_erva: 1 }, jacareb: { mt_jacare: 2, mt_erva: 1 }, banquetem: { mt_caca: 3, mt_porco: 2, mt_jacare: 1, mt_palmito: 2, mt_mel: 1 } },
  // as conquistas, com o prêmio de cada etapa
  C: { mata: ['cacou', [5, 40, 150, 500, 1500], [3000, 22000, 130000, 700000, 3000000]], limpo: ['limpo', [3, 20, 80, 250, 800], [2000, 16000, 90000, 500000, 2200000]], mesav: ['mesap', [1, 3, 5, 8, 10], [2000, 12000, 60000, 250000, 900000]] },
  ob: v => !!v && typeof v === 'object' && !Array.isArray(v),
  n: (v, t) => { v = Math.floor(+v); return v > 0 && Number.isFinite(v) ? Math.min(v, t) : 0; },
  val(k, lv) { return this.V[k] ? Math.round(this.V[k] * (0.6 + lv * 0.09)) : this.M[k] || (ITEMS[k] ? Real.velho(ITEMS[k], 'v') : 0); },
  soma(c, lv) { let v = 0; for (const k in c) v += this.val(k, lv) * c[k]; return v; },
  prato(k, lv) { return Math.round(this.soma(this.R[k], lv) * 1.45 + 12); },
  // ---------- a troca ----------
  // o é a fazenda como foi guardada, antes de abrir. Rodar duas vezes não paga duas vezes: o que foi pago sai na mesma hora
  faz(o) {
    if (!this.ob(o) || !this.velha(o)) return 0; const m = this.ob(o.mata) ? o.mata : {}, lv = Math.max(1, this.n(o.lv, 99)), eq = m.q || {}, D = [0, 0, 0, 0]; // armas e mochila, obras, despensa, prêmios
    for (const k in this.Q) for (let i = 0; i < this.n(eq[k], this.Q[k].length); i++) D[0] += this.soma(this.Q[k][i], lv);
    for (const k in this.ob(m.ac) ? m.ac : {}) { const L = this.A[k[0]]; if (L && m.ac[k]) D[0] += L[+k.slice(1)] || 0; }
    if (!o.mtv) for (let i = 0; i < this.n(m.n, 5) - 1; i++) D[1] += this.soma(this.P[i], lv); /* mtv: as passagens e os prêmios já foram pagos. Um aparelho com o jogo antigo pode devolver a trilha à mesma fazenda */ if (this.entrada(o)) D[1] += this.E;
    for (const q of [m.g, m.c, o.te && o.te.c && o.te.c.i]) if (this.ob(q)) for (const k in this.V) D[2] += this.n(q[k], 99999) * this.val(k, lv);
    if (this.ob(o.pt)) for (const k in this.R) D[2] += this.n(o.pt[k], 9999) * this.prato(k, lv);
    const st = this.ob(o.st) ? o.st : {}, ach = this.ob(o.ach) ? o.ach : {}; if (!o.mtv) for (const k in this.C) { const [s, N, R] = this.C[k]; for (let i = this.n(ach[k], 5); i < 5 && this.n(st[s], 1e9) >= N[i]; i++) { D[3] += R[i]; ach[k] = i + 1; o.ach = ach; } }
    const t = D.reduce((a, b) => a + b, 0), era = this.n(m.v, 1e6); this.tira(o); o.mtv = 1; if (!t) return 0; o.cash = (Number.isFinite(o.cash) ? o.cash : 0) + (o.rl ? Math.max(t, cent(Real.de(t))) : t); /* sem rl, quem passa o dinheiro para os valores de agora é Real.passa, logo em seguida */ if (!o.mata) o.mata = { v: era, n: 1 }; const a = Array.isArray(o.mata.dv) ? o.mata.dv : []; o.mata.dv = D.map((v, i) => v + (a[i] || 0)); return t;
  },
  entrada: o => ['obz', 'ofi', 'obt'].some(k => o[k] && o[k].trilhamata !== undefined),
  // ainda tem alguma coisa da mata?
  velha(o) {
    const m = o.mata, T = (q, L) => this.ob(q) && Object.keys(L).some(k => q[k] !== undefined); if (this.ob(m) && (m.g || m.q || m.c || m.ac || m.ar || m.p || m.w !== undefined) || this.entrada(o)) return true; if (T(o.pt, this.R) || o.te && o.te.c && T(o.te.c.i, this.V)) return true;
    return o.td && Array.isArray(o.td.L) && o.td.L.some(q => q && this.TD.has(q.k)) || o.te && (this.R[o.te.p] || Array.isArray(o.te.r) && o.te.r.some(q => q && this.R[q.k])) || !!o.ef && (o.ef.k === 'mira' || !!this.R[o.ef.p]) || Array.isArray(o.msgs) && o.msgs.some(q => q && this.recado(q)) || this.ob(o.vz) && Object.keys(o.vz).some(w => o.vz[w] && this.ob(o.vz[w].k) && Object.keys(o.vz[w].k).some(k => this.gosto(k)));
  },
  TD: new Set(['cacou', 'colheum']), gosto: k => k.startsWith('mt_') || (k.startsWith('d:') && !!Acerto.R[k.slice(2)]), recado: q => q.who === 'zulmira' || (typeof q.t === 'string' && q.t.includes('na boca da mata')),
  // ---------- a limpeza ----------
  tira(o) {
    if (!this.ob(o)) return o; const id = 'trilhamata', fora = (q, k) => { if (this.ob(q)) delete q[k]; };
    if (o.mata !== undefined) { const m = this.limpa(o.mata), r = {}; if (m) { for (const k of ['v', 'n', 'b', 'a', 'gr', 'gu', 'pg', 'dv']) if (m[k] !== undefined) r[k] = m[k]; o.mata = r; } else delete o.mata; }
    for (const k of ['ofi', 'obz', 'obt', 'obf', 'ob']) fora(o[k], id); if (this.ob(o.lay)) { for (const k of ['it', 'off']) fora(o.lay[k], id); for (const k of [id, 'p_' + id]) fora(o.lay.cor, k); }
    if (typeof o.mq === 'string' && o.mq.includes(id)) o.mq = ''; if (Array.isArray(o.obl)) o.obl = o.obl.filter(q => q && q[0] !== id);
    for (const k in this.R) fora(o.pt, k); if (this.ob(o.ef) && (o.ef.k === 'mira' || this.R[o.ef.p])) o.ef = null; if (Array.isArray(o.msgs)) o.msgs = o.msgs.filter(q => !(q && this.recado(q)));
    if (this.ob(o.te)) { const t = o.te; if (this.R[t.p]) delete t.p; if (Array.isArray(t.r)) for (const q of t.r) if (q && this.R[q.k]) q.k = 'pf'; if (this.ob(t.c)) for (const k in this.V) fora(t.c.i, k); }
    if (this.ob(o.vz)) for (const w in o.vz) if (o.vz[w] && this.ob(o.vz[w].k)) for (const k of Object.keys(o.vz[w].k)) if (this.gosto(k)) delete o.vz[w].k[k];
    // a tarefa do dia que pedia caça vira outra, do mesmo valor. A que já estava feita continua feita
    if (this.ob(o.td) && Array.isArray(o.td.L)) for (const q of o.td.L) { if (!q || !this.TD.has(q.k)) continue; const st = this.ob(o.st) ? o.st : {}, [k, n, t, ic] = [['harvest', 10, 'Colha 10 plantas', 'colher'], ['sales', 10, 'Venda 10 produtos', 'moeda'], ['conversas', 2, 'Converse com 2 vizinhos', 'msg']].find(a => !o.td.L.some(z => z && (z.k === a[0] || a[0] === 'harvest' && String(z.k).startsWith('crop_')))); Object.assign(q, { k, n, t, ic, b: +st[k] || 0 }); }
    return o;
  },
  // S.mata que chega por link ou por código: só nomes conhecidos e números de verdade
  limpa(o) {
    if (!this.ob(o)) return null; const c = (q, T, t) => { const r = {}; if (this.ob(q)) for (const k of Object.keys(q)) if (T(k)) { const v = this.n(q[k], t); if (v) r[k] = v; } return r; }, I = k => !!this.V[k], B = k => /^[a-z]{2,16}$/.test(k), r = { v: this.n(o.v, 1e6), n: Math.max(1, this.n(o.n, 5)) };
    for (const [k, T, t] of [['g', I, 9999], ['c', I, 999], ['a', I, 1], ['b', B, 1e6], ['gu', B, 1e6], ['q', k => !!this.Q[k], 3], ['ac', k => /^[wmge][0-9]$/.test(k), 1]]) { const q = c(o[k], T, t); if (Object.keys(q).length) r[k] = q; }
    if (this.ob(o.gr)) { const q = {}; for (const k in ENTALHE) if (Array.isArray(o.gr[k])) q[k] = [this.n(o.gr[k][0], 1e6), this.n(o.gr[k][1], 1e9)]; if (Object.keys(q).length) r.gr = q; }
    if (this.ob(o.pg) && this.ob(o.pg.p)) { const p = c(o.pg.p, k => !!this.R[k], 1e9); if (Object.keys(p).length) r.pg = { i: 1, p }; } if (Array.isArray(o.dv) && o.dv.length === 4) r.dv = o.dv.map(v => this.n(v, 1e9)); return r;
  },
  // ---------- o recado, uma vez só ----------
  t: 0, passo(dt) {
    if ((this.t += dt) < 1.5) return; this.t = 0; if (!S.mata || !S.mata.dv || !S.made || mode !== 'play' || Visita.on || Duo.socio() || !Login.folga()) return; const D = S.mata.dv, t = D.reduce((a, b) => a + b, 0), c = S.casa || {}, tem = k => c.gu && c.gu[k] || (c.mv || []).some(e => e[0] === k), l = ['Armas, mochila e lampião', 'Entrada e passagens', 'Ingredientes e pratos', 'Conquistas que esperavam você'], fica = tem('mesafoto') || Object.keys(ENTALHE).some(k => tem('gm_' + k)); delete S.mata.dv; saveLocal(); if (!t) return;
    Snd.play('pix'); sheet(`<div class="day unb acm"><small>A trilha da mata saiu do jogo</small><h2 class="pos">+${rs(t)}</h2><p>Tudo o que você fez e guardou para ela virou dinheiro.${fica ? ' O que está na sua casa continua lá.' : ''}</p><div class="acl">${D.map((v, i) => v ? `<span>${l[i]}<b>${rs(v)}</b></span>` : '').join('')}</div><button class="btn go" data-s="x">Entendi</button></div>`);
  },
};
{ const p = Viz.passo; Viz.passo = function (dt) { p.call(this, dt); Acerto.passo(dt); }; }
// ---------- o que já estava na parede de alguém ----------
// os entalhes: cada letra é um ponto da madeira, de 0, o mais escuro, a 4, o mais claro. O ponto final é vazio
const ENTALHE = {
    queixo: ['Bate-Queixo entalhado', 2, 0.035, ['...........00001................', '..........0010010000............', '........00000000000010..........', '.......0001000000000100.........', '.....00000000000331033322.......', '.....000133333333333212331......', '..0333003332333332333222220.....', '.0333233323222322222221222220...', '03332222222222222221111122221...', '32222122112112211111111411111230', '22211322111111111111111444444230', '2111212111111211110000144444423.', '0111221111111111100000000040030.', '.01121110000111100000...........', '..102111000001110000............', '...021110000011100..............', '....11100....21100..............', '....011000...2110...............', '.....000000..00000..............', '.....000000..00000..............']],
    toco: ['Toco Velho entalhado', 3, 0.07235, ['............3...010.00..0.........', '...........333333333333333........', '.......00333332322333233333330..3.', '...0003322322222222222222222223323', '..13222121222212121224324444344444', '444433333333113344434323.......0..', '..............00......10..........']],
    trovao: ['Trovão entalhado', 2, 0.035, ['............00000...............', '...........1000000100...........', '.........10001010000310.........', '.......100000403010203230.......', '......00000003030131213212......', '.....0003313332332232222230.....', '....021333333222223222222230....', '..333333222212222222222222222...', '.3332222222212222222212222242230', '03322222222222222111111122122230', '2221122121221221111111111111123.', '2221222221222222111111011111120.', '1222222211112221110000..........', '.2112222110012221110............', '.011222100010222100.............', '..002220101002221...............', '....22210....2210...............', '....02210....2210...............', '.....2210....2210...............', '.....0000....0000...............']],
    dona: ['Dona da Mata entalhada', 2, 0.04294, ['...........................4.0....', '01........................01213...', '10.......................40203440.', '.03......0044044440040444044304430', '.320....04444444404404444443333424', '..2040..40304343443000433344444444', '...020314433444333033033333444444.', '.....022003444303033004402304.....', '........30043320303033333000......', '.........403334440004131340.......', '..........0333440004004330........', '..........03332.......4330........', '...........3332.......333.........', '...........3332.......312.........', '...........44440.....0444.........', '...........0000.......000.........']],
};
for (const k in ENTALHE) {
  const [nm, w, s, L] = ENTALHE[k], id = 'gm_' + k; model('mv_' + id, g => {
    const W2 = w - 0.24, H = 0.98, T = [0x3c1f0e, 0x6b3d1c, 0xa8703c, 0xd8a468, 0xf0cc92], ny = L.length, nx = L[0].length; g.b(W2, H, 0.07, 0, 0, 0, [0x5a3218, 0x7a4826], { r: 0.03 }); g.b(W2 - 0.1, H - 0.1, 0.08, 0, 0.05, 0, [0x8a5630, 0xb07a48], { r: 0.02 }); for (const q of [-1, 1]) g.s(0.035, q * (W2 / 2 - 0.09), H - 0.09, 0.05, 0xd8a838, { det: 1 });
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx;) { const q = L[j][i]; let n = 1; while (L[j][i + n] === q) n++; if (q !== '.') g.b(n * s, s, 0.05 + q * 0.01, (i + n / 2 - nx / 2) * s, 0.49 + (ny / 2 - j - 1) * s, 0.05, T[q], { r: 0 }); i += n; }
  }); MOV[id] = { id, nm, w: w * 2, h: 1, p: 9000, lv: 1, o: { p: 0.95, g: 'parede' }, g: 'parede' };
}
model('mv_mesafoto', g => { // o retrato da noite da mesa cheia
  g.b(1.66, 0.98, 0.07, 0, 0, 0, [0x6a4020, 0xa06c34], { r: 0.02 }); g.b(1.5, 0.82, 0.03, 0, 0.08, 0.035, 0xfff3d6, { r: 0 }); g.b(1.4, 0.72, 0.02, 0, 0.13, 0.05, [0x27406a, 0x35507e], { r: 0 }); g.b(1.4, 0.2, 0.022, 0, 0.13, 0.052, 0x3f6a3a, { r: 0 }); for (let i = 0; i < 9; i++) { const x = -0.6 + i * 0.15, y = 0.72 - (1 - Math.pow(x / 0.6, 2)) * 0.06; g.b(0.15, 0.012, 0.02, x, y + 0.05, 0.062, 0x1c1420, { r: 0 }); g.b(0.06, 0.06, 0.02, x, y - 0.01, 0.066, i % 2 ? 0xffd878 : 0xffb84a, { r: 0, glow: 0.7 }); }
  const H = [0x3a2416, 0xe8d8c0, 0x8a4a24, 0x20161c, 0xc8a868, 0x5a3a22, 0xd8d8dc], R = [0xe0584a, 0x3f86c9, 0xf080ac, 0x3f9a8a, 0x8f63d0, 0x5fae42, 0xf0a030], P1 = [0xf0c8a0, 0xc88a5c, 0xe8b48a, 0x9a6440, 0xf4d4b4, 0xd8a074, 0x7a4c30]; for (let i = 0; i < 7; i++) { const x = -0.54 + i * 0.18; g.b(0.13, 0.12, 0.02, x, 0.33, 0.06, R[i], { r: 0 }); g.b(0.1, 0.1, 0.022, x, 0.44, 0.062, P1[i], { r: 0 }); g.b(0.12, 0.045, 0.024, x, 0.51, 0.064, H[i], { r: 0 }); for (const s of [-1, 1]) g.b(0.016, 0.02, 0.01, x + s * 0.024, 0.47, 0.078, 0x2a1a14, { r: 0 }); } g.b(1.24, 0.08, 0.03, 0, 0.27, 0.066, 0xfff3d6, { r: 0 }); for (let i = 0; i < 9; i++) g.b(0.138, 0.1, 0.03, -0.552 + i * 0.138, 0.18, 0.068, R[i % 7], { r: 0 }); for (let i = 0; i < 6; i++) g.b(0.09, 0.035, 0.03, -0.46 + i * 0.184, 0.345, 0.072, [0xe8a83a, 0xc8562a, 0x8cab3c][i % 3], { r: 0 });
});
MOV.mesafoto = { id: 'mesafoto', nm: 'Retrato da mesa cheia', w: 4, h: 1, p: 0, lv: 1, o: { p: 0.95, g: 'ano' }, g: 'ano', ds: 'O vale inteiro, uma noite, em volta da mesma toalha.' };
