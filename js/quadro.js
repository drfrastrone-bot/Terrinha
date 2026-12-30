'use strict';
// ============================================================
// quadro.js — o Quadro de Pedidos: é ele que diz por que plantar, colher e assar
//   Cada bilhete é de alguém do vale e mistura o que a fazenda faz: colheita, produto dos bichos, pão do forno. Não vence e ninguém cobra
//   Quem entrega recebe dinheiro e, quase sempre, material de construção: é com ele que o celeiro e a fila do forno crescem
//   O que foi separado fica em caixotes ao lado do quadro, e o triciclo vem buscar
// Peça de Arrumar: 'quadro'. S.ofi.quadro = onde fica, em quem não começou do zero
// S.qd = { L: os bilhetes [{ id, q: quem pede, k: { 'trigo': 6, 'd:pao': 2 }, p: dinheiro, x: experiência, m: { prego: 6 } }, ou { id, v: segundos até chegar outro }],
//          r: já separados, à espera do triciclo [{ id, q, p, x, m }], t: segundos até ele chegar, f: o bilhete que a placa da tela segue, n: quantos já foram entregues }
// S.bx = [quantas vezes o celeiro ganhou espaço, quantos lugares a mais] · S.qv = 1: as metas novas do começo já foram encaixadas nesta fazenda
//   Quem pede novo entra sozinho: vizinho de VIZ ou comércio de CLIENTS. Frase nova: QFALA
// ============================================================
IC.quadro = icPx(['.xxxxxxxxxx.', 'xxxxxxxxxxxx', 'xx........xx', 'xx.xxx.xx.xx', 'xx.xxx.xx.xx', 'xx.xxx....xx', 'xx.....xx.xx', 'xx.xx..xx.xx', 'xx.xx..xx.xx', 'xxxxxxxxxxxx', '.xx......xx.', '.xx......xx.']);
IC.triciclo = icPx(['............', 'xxxxxx...xx.', 'xxxxxx...x..', 'xxxxxx..xx..', 'xxxxxxxxx...', 'xxxxxx..xx..', '.xxxx...xxx.', 'xx..xx.xx.xx', 'x.xx.xxx...x', 'xx..xx.xx.xx', '.xxxx...xxx.', '............']);
model('quadro', g => {
  const md = [PAL.woodD, PAL.wood]; for (const s of [-1, 1]) { g.b(0.18, 2.24, 0.18, s * 1.3, 0, 0, md, { r: 0.01 }); g.b(0.34, 0.14, 0.34, s * 1.3, 0, 0, PAL.stone, { r: 0.03 }); } g.b(2.7, 1.42, 0.12, 0, 0.62, 0, md, { r: 0.02 }); g.b(2.44, 1.2, 0.05, 0, 0.73, 0.06, [0xb8834a, 0xdcaa6c], { r: 0 });
  g.b(2.5, 0.06, 0.14, 0, 0.62, 0.1, PAL.woodL, { r: 0 }); for (const s of [-1, 1]) { g.push(0, 2.2, s * 0.17, 0, 1, s * 0.5); for (let i = 0; i < 9; i++) g.b(0.35, 0.08, 0.56, -1.4 + i * 0.35, 0, 0, i % 2 ? [0xb8482e, 0xe06a48] : [0xa03c26, 0xcf5a3a], { r: 0 }); g.pop(); } g.b(3.2, 0.1, 0.16, 0, 2.33, 0, [0x8a3420, 0xb84e32], { r: 0.02 });
  g.c(0.13, 0.16, 0.13, -1.0, 2.36, 0, [0xc8921e, 0xffd95a], { seg: 10 }); g.b(0.05, 0.2, 0.05, -1.0, 2.46, 0, PAL.woodD, { r: 0 }); // o sininho
  g.c(0.2, 0.16, 0.22, 1.62, 0, 0.26, [0xb0553a, 0xe07a52], { seg: 12 }); for (const [x, z, c] of [[1.54, 0.2, 0xffd23f], [1.7, 0.24, 0xf0629a], [1.62, 0.36, 0xffffff]]) { g.b(0.04, 0.2, 0.04, x, 0.2, z, 0x3f8f3f, { r: 0 }); g.s(0.08, x, 0.42, z, c, { det: 1 }); } g.ao(0.4, 0.86);
});
model('qd_cx', g => { g.b(0.56, 0.36, 0.42, 0, 0, 0, [0xb87a44, 0xe0ac6a], { r: 0.01 }); for (const y of [0.05, 0.18, 0.3]) g.b(0.58, 0.03, 0.44, 0, y, 0, 0x8a5a30, { r: 0 }); g.b(0.46, 0.05, 0.32, 0, 0.34, 0, 0x6b4424, { r: 0 }); for (const [x, z, c] of [[-0.13, 0.05, 0xf0b030], [0.05, -0.06, 0xe5533f], [0.15, 0.07, 0x7fc24a]]) g.s(0.1, x, 0.4, z, c, { det: 1 }); });
model('qd_tric', g => { // o triciclo da entrega: a caixa vai na frente
  const v = [0x2f7fb8, 0x5ab4e8], roda = (x, z, r) => { g.push(x, r, z); g.c(r, r, 0.07, 0, 0, 0, PAL.tyre, { axis: 'x', seg: 16 }); g.c(r * 0.72, r * 0.72, 0.075, 0, 0, 0, 0xd8dee8, { axis: 'x', seg: 14 }); g.c(r * 0.2, r * 0.2, 0.09, 0, 0, 0, 0x4a5262, { axis: 'x', seg: 8 }); g.pop(); };
  roda(-0.44, 0.62, 0.3); roda(0.44, 0.62, 0.3); roda(0, -0.66, 0.33); g.b(0.8, 0.44, 0.74, 0, 0.42, 0.62, v, { r: 0.02 }); g.b(0.86, 0.06, 0.8, 0, 0.84, 0.62, [0xe8e2d4, 0xffffff], { r: 0.01 }); g.b(0.7, 0.05, 0.64, 0, 0.8, 0.62, 0x24506e, { r: 0 }); g.b(0.44, 0.2, 0.03, 0, 0.54, 1.0, 0xfff6dc, { r: 0 }); g.b(0.26, 0.06, 0.035, 0, 0.61, 1.0, 0xe5533f, { r: 0 });
  g.b(0.07, 0.07, 1.1, 0, 0.42, -0.1, 0xe5533f, { r: 0 }); g.b(0.07, 0.42, 0.07, 0, 0.42, -0.42, 0xe5533f, { r: 0 }); g.b(0.24, 0.08, 0.3, 0, 0.82, -0.44, 0x3a2a22, { r: 0.03 }); g.b(0.07, 0.5, 0.07, 0, 0.6, 0.2, 0xe5533f, { r: 0 }); g.b(0.62, 0.06, 0.06, 0, 1.08, 0.16, 0x4a5262, { r: 0 }); for (const s of [-1, 1]) g.b(0.14, 0.07, 0.07, s * 0.28, 1.075, 0.16, 0x26262e, { r: 0 }); g.s(0.06, 0.14, 1.16, 0.16, PAL.gold, { det: 1 });
});
// por que alguém pede aquilo. O primeiro que servir ao pedido é o que sai
const QFALA = {
  'd:paozinho': ['Café da manhã sem pãozinho não é café.', 'É para levar quentinho para casa.'], 'd:broa': ['Broa e café coado, hoje à tarde.', 'Minha mãe pergunta dela todo dia.'], 'd:bolo': ['É aniversário lá em casa!', 'Um pedaço para cada criança da escola.'], 'd:pao': ['Vou fazer sanduíche para o piquenique.', 'O pão de casa acabou, e o seu é melhor.'], 'd:bolofuba': ['Chove, e bolo de fubá combina.', 'É para a reunião da praça.'], 'd:pudim': ['Domingo tem almoço de família.', 'Prometi sobremesa.'], 'd:biscoito': ['Para a lata em cima da geladeira.', 'Some antes de esfriar.'], 'd:torta': ['A vitrine precisa de uma torta bonita.', 'Hoje eu mereço.'], 'd:paoqueijo': ['Às três da tarde, sem falta.', 'Quentinho, para a turma toda.'],
  trigo: ['A farinha de casa está no fim.', 'É para as galinhas lá de casa.'], cenoura: ['Sopa de legumes hoje.', 'Os cavalos também gostam.'], milho: ['Vai ter pamonha!', 'Milho assado na praça, à noite.'], morango: ['É para fazer geleia.', 'As crianças pediram morango.'], tomate: ['Hoje tem macarronada.', 'Molho bom começa no tomate.'], abobora: ['Doce no tacho, com cravo.', 'Vou fazer caldo de abóbora.'], girassol: ['Um buquê para a sala.', 'A vitrine pede amarelo.'], cafe: ['O café acabou, e o dia nem começou.', 'Visita chegando!'],
  ovo: ['Omelete para o jantar.', 'Uma dúzia salva a semana.'], ovopato: ['Dizem que o bolo fica mais alto.', 'Vou tentar uma receita nova.'], leite: ['A criançada toma tudo.', 'Mingau para o friozinho.'], la: ['Vou tricotar um cachecol.', 'O inverno não avisa.'], farinha: ['Vou fazer massa em casa.', 'Dia de assar pão.'], fuba: ['Polenta com queijo, já pensou?', 'Angu para o almoço.'], queijo: ['Queijo com goiabada, à noite.', 'Uma peça inteira some em um dia.'], geleia: ['Para passar no pão.', 'Um presente para uma amiga.'], manteiga: ['Pão na chapa pede manteiga.', 'Acabou bem na hora do café.'],
  _: ['Se puder, eu fico feliz.', 'Pode ser no seu tempo.', 'Lembrei de você na hora.', 'Só confio na sua fazenda.'],
};
const Quadro = {
  T: 0, sel: '', E: null, FILA: 7, // segundos entre separar e o triciclo chegar
  tem: () => !!S && S.made && Oficio.tem('quadro'), d: () => S.qd || (S.qd = { L: [], r: [], t: 0, n: 0 }), L: () => S.qd ? S.qd.L.filter(b => b.k) : [],
  lugares: () => S.lv < 3 ? 3 : S.lv < 6 ? 4 : S.lv < 10 ? 5 : 6,
  // ---------- quem está pedindo ----------
  nome: q => VIZ[q] ? VIZ[q].nm : CLI[q] ? (typeof Cresce.nome === 'function' ? Cresce.nome(q, CLI[q].nm) : CLI[q].nm) : 'Vale', rosto: q => VIZ[q] ? img('f:' + q) : `<i class="qdr" style="--c:${CLI[q] ? CLI[q].c : '#8a5a34'}">${ini(CLI[q] ? CLI[q].nm : 'Vale')}</i>`,
  fala(b) { const K = Object.keys(b.k), k = K.find(i => i[1] === ':' && QFALA[i]) || K.find(i => QFALA[i]), L = QFALA[k] || QFALA._; return L[(String(b.id).charCodeAt(0) + String(b.id).length) % L.length]; },
  // ---------- um bilhete novo ----------
  // o que a fazenda consegue fazer hoje, com um peso para cada tipo
  opcoes() {
    const O = [], np = S.plots.reduce((a, b) => a + b, 0), usa = {}; for (const b of this.L()) for (const k in b.k) usa[k] = (usa[k] || 0) + 1; const poe = (k, t, w) => { if (Prod.faz(k)) O.push({ k, t, w: w / (1 + 2.4 * (usa[k] || 0)) }); };
    for (const c of CROPS) poe(c.id, 'p', c.lv > S.lv - 6 ? 1 : 0.45); for (const a of ANIMALS) poe(a.out, 'b', 1.3); for (const id in PRODL) if (Prod.tem(id)) for (const k of PRODL[id]) if (Prod.sabe(k)) poe(k, 'f', id === 'forno' ? 1.9 : 1.3); for (const r of RECO) if (Oficio.tem(r.em) && !Prod.onde(r.id)) poe(r.id, 'f', 1); if (S.st.pratos > 2) for (const r of RECEITAS) if (!r.fo && !Prod.casaDe('d:' + r.id)) poe('d:' + r.id, 'c', 0.35); O.np = np; return O;
  },
  quanto(o, np) {
    const R = (a, b) => a + Math.random() * (b - a), t = o.t; let n = t === 'p' ? R(3, 8) * (0.75 + np * 0.2) : t === 'b' ? 1 + R(0, 0.85) * S.animals.filter(a => AN[a.type].out === o.k).length : 1 + (Math.random() < 0.3 + np * 0.07 ? 1 : 0) + (np > 5 && Math.random() < 0.35 ? 1 : 0); return Math.max(1, Math.min(Math.round(n), t === 'p' ? 24 : 8, Math.max(2, Math.round(barnCap() * 0.3))));
  },
  novo() {
    const O = this.opcoes(); if (!O.length) return null; const k = {}, N = S.lv < 2 ? 1 + (Math.random() < 0.5 ? 1 : 0) : 1 + (Math.random() < 0.8 ? 1 : 0) + (S.lv >= 4 && Math.random() < 0.5 ? 1 : 0), T = {}; let v = 0, era = 0;
    for (let i = 0; i < N; i++) { const L = O.filter(o => k[o.k] === undefined && !(T[o.t] && O.some(q => !T[q.t] && k[q.k] === undefined))); if (!L.length) break; let s = Math.random() * L.reduce((a, o) => a + o.w, 0), o = L[L.length - 1]; for (const q of L) if ((s -= q.w) <= 0) { o = q; break; } const n = this.quanto(o, O.np); k[o.k] = n; T[o.t] = 1; v += Prod.val(o.k) * n; era += Prod.era(o.k) * n; }
    const K = Object.keys(k), pede = this.L().map(b => b.q), lj = CLIENTS.filter(c => Cresce.lugar(c.id) && !pede.includes(c.id) && K.some(i => c.w.includes(i))), vz = Object.keys(VIZ).filter(i => !pede.includes(i)), q = lj.length && (Math.random() < 0.38 || !vz.length) ? pick(lj).id : pick(vz.length ? vz : Object.keys(VIZ)), p = cent(v * (1.12 + Math.random() * 0.16) * (S.obz ? 0.87 + Zero.estagio() * 0.026 : 1) + 5); // quem está começando ainda não tem nome na praça
    const b = { id: uid(), q, k, p, x: Math.round(6 + Math.pow(era, 0.53)) }, m = Math.random() < 0.74 || !(S.qd && S.qd.n > 2) ? this.peca(p) : null; if (m) b.m = m; return b;
  },
  // o material que vem junto: primeiro, o que a obra aberta ou o próximo espaço do celeiro está esperando
  peca(p) {
    const F = {}, soma = c => { for (const k in c || {}) if (MATRB[k] && !MATRB[k].mina) F[k] = 1; }; for (const id in S.obf || {}) soma(S.obf[id]); if (!Object.keys(F).length || Math.random() < 0.35) soma(Mate.falta(this.preco())); const J = this.L().map(b => Object.keys(b.m || {})[0]), base = ['madeira', 'pedra', 'tabua', 'prego', ...(S.lv > 2 ? ['parafuso', 'tijolo'] : []), ...(S.lv > 8 ? ['viga'] : [])]; let C = Object.keys(F).filter(k => J.filter(j => j === k).length < 2); if (!C.length || Math.random() < 0.3) C = base;
    const k = pick(C), mx = { madeira: 5, pedra: 6, tabua: 6, prego: 14, parafuso: 9, tijolo: 16, viga: 2 }[k] || 2, mn = { prego: 4, parafuso: 2, tijolo: 4, pedra: 2, madeira: 1, tabua: 1 }[k] || 1; return { [k]: clamp(Math.round(p * (0.12 + Math.random() * 0.08) / MATRB[k].p), mn, mx) };
  },
  // ---------- está completo? ----------
  ok: b => !!b && !!b.k && Object.keys(b.k).every(k => Prod.qt(k) >= b.k[k]),
  quase(b) { let t = 0, n = 0; for (const k in b.k) { t += Math.min(1, Prod.qt(k) / b.k[k]); n++; } return n ? t / n : 0; },
  pede() { const o = {}; if (this.tem()) for (const b of this.L()) for (const k in b.k) o[k] = (o[k] || 0) + b.k[k]; for (const k in o) { o[k] -= Prod.qt(k); if (o[k] <= 0) delete o[k]; } return o; }, // o que ainda falta, somando todos
  // a banca, a venda direta e a fábrica no automático não levam o que está prometido, nem o ingrediente do que ainda vai ser feito
  guarda(k) { if (!S || !S.qd || !S.qd.L || !this.tem()) return 0; const n = performance.now(); if (!this.gm || this.gs !== S || n - this.gt > 300) { this.gt = n; this.gs = S; this.gm = this.prende(); } return this.gm[k] || 0; },
  prende() {
    const M = {}, cap = (Zero.tem('celeiro') ? BARN[S.barn].cap : Zero.CAIXOTE) * 0.5; let t = 0; const poe = (k, n) => { if (k === 'peixe') return; M[k] = (M[k] || 0) + n; t += n; }, so = k => FACT.some(f => f.out === k && S.fact[f.id] && S.fact[f.id].on), abre = (k, n, p) => { if (n <= 0 || p > 4 || CROP[k] || so(k)) return; const i = k[1] === ':' ? RECB[k.slice(2)].i : PRODI[k] ? PRODI[k][0] : RECOB[k] ? RECOB[k].i : null; for (const q in i || {}) { poe(q, i[q] * n); abre(q, i[q] * n - Prod.qt(q), p + 1); } };
    for (const b of S.qd.L) { if (!b.k) continue; if (t > cap) break; for (const k in b.k) { if (k[1] !== ':') poe(k, b.k[k]); abre(k, b.k[k] - Prod.qt(k), 0); } } return M;
  },
  // em plantas: quanto semear para dar conta de tudo, do pão até o trigo
  planta(T) { const F = this.pede(), usa = {}, abre = (k, n, p) => { if (p > 5 || n <= 0) return; if (CROP[k]) { T[k] = (T[k] || 0) + n; return; } const i = k[1] === ':' ? RECB[k.slice(2)].i : PRODI[k] ? PRODI[k][0] : RECOB[k] ? RECOB[k].i : null; if (i) for (const q in i) { const pr = i[q] * n; if (CROP[q]) { T[q] = (T[q] || 0) + pr; continue; } const li = Math.max(0, Prod.qt(q) - (usa[q] || 0)); usa[q] = (usa[q] || 0) + Math.min(li, pr); abre(q, pr - li, p + 1); } }; for (const k in F) abre(k, F[k] + (CROP[k] ? qty(k) : 0), 0); return T; },
  melhor() { const L = this.L(); if (!L.length) return null; const f = S.qd.f && L.find(b => b.id === S.qd.f); if (f) return f; return L.slice().sort((a, b) => this.quase(b) - this.quase(a) || a.p - b.p)[0]; },
  // ---------- separar e mandar ----------
  manda(id) {
    const D = S.qd, i = D ? D.L.findIndex(b => b.id === id) : -1, b = D && D.L[i]; if (!b || !this.ok(b) || Visita.on) return false; for (const k in b.k) { const d = Prod.id(k); if (Prod.prato(k)) { S.pt[d] -= b.k[k]; if (!S.pt[d]) delete S.pt[d]; } else Coz.poe(k, -b.k[k]); }
    const o = { id: b.id, q: b.q, p: b.p, x: b.x }; if (b.m) o.m = b.m; D.r.push(o); this.vaga(b, 9 + Math.round(Math.random() * 6)); if (D.f === id) delete D.f; if (!(D.t > 0)) D.t = this.FILA; Ev.emit('stock'); this.mk = ''; saveT = Math.min(saveT, 3); return true;
  },
  vaga(b, v) { for (const k of ['q', 'k', 'p', 'x', 'm']) delete b[k]; b.v = v; }, // o lugar fica com o mesmo id: no jogo a dois, é assim que se vê quem entregou primeiro
  larga(id) { const D = S.qd, b = D.L.find(b => b.id === id); if (!b) return; this.vaga(b, 45); if (D.f === id) delete D.f; this.mk = ''; saveLocal(); },
  // o triciclo levou: o dinheiro cai e o material vai para o galpão. Só no aparelho de quem é dono
  paga() {
    const D = S.qd, R = D.r; if (!R.length) { D.t = 0; return; } D.r = []; D.t = 0; let v = 0, x = 0; const M = {}; for (const o of R) { v += o.p; x += o.x; for (const k in o.m || {}) M[k] = (M[k] || 0) + o.m[k]; D.n = (D.n || 0) + 1; stat('bilhetes', 1); if (VIZ[o.q]) Viz.d(o.q).p += 2; if (S.obz) Zero.ganha(4); }
    cash(cent(v), 'contratos', { w: R.length > 1 ? R.length + ' pedidos do quadro' : this.nome(R[0].q), x: 'Pedido entregue' }); addXp(x); for (const k in M) Mate.poe(k, M[k]); Ev.emit('buscou', { n: R.length, M, v }); saveT = Math.min(saveT, 2);
  },
  corre(dt) { // o tempo do quadro: bilhete que chega e triciclo que vem
    if (!this.tem() || Visita.on) return; this.chega(dt); const D = S.qd; if (D.r.length) { if (!D.t) D.t = this.FILA; D.t -= dt; if (D.t <= 0) this.paga(); }
  },
  chega(dt) {
    const D = this.d(), n = this.lugares(); while (D.L.length < n) D.L.push({ id: uid(), v: D.n || D.L.some(b => b.k) ? 6 : D.L.length * 1.2 }); for (let i = 0; i < D.L.length; i++) { const b = D.L[i]; if (b.k) continue; b.v -= dt; if (b.v <= 0) { const o = this.novo(); if (o) D.L[i] = o; else b.v = 8; } }
  },
  // ---------- a janela ----------
  abre(id) {
    if (!this.tem()) { Zero.abre('quadro'); return; } if (Visita.on) return; if (Phone.on) Phone.close(true); if (!Duo.socio()) this.chega(0); else if (!S.qd) return; const m = this.melhor(); this.sel = id || (m && m.id) || ''; this.hd = 0; Snd.play('abre'); S.seen.qd = 1;
    sheet(this.html(), { c: 'xl qdz', f: (a, b) => this.clica(a, b), on: () => { clearInterval(this.iv); let u = performance.now(); this.iv = setInterval(() => { if (!sheetOn || !document.querySelector('.qdz .qdw')) { clearInterval(this.iv); this.T = 0; return; } const n = performance.now(), dt = Math.min(1, (n - u) / 1000); u = n; if (parado() && !Duo.socio()) this.chega(dt); const c = this.chave(); if (c !== this.ck) this.redraw(); }, 300); } });
  },
  chave() { return this.sel + '|' + (S.qd.f || '') + '|' + S.qd.L.map(b => b.k ? b.id + (this.ok(b) ? 1 : 0) : '-').join() + '|' + S.qd.r.length; },
  premio: b => `<span class="qdm"><b>${rs(b.p)}</b>${b.m ? Object.keys(b.m).map(k => `<i>${img('i:' + k)}${b.m[k]}</i>`).join('') : ''}</span>`,
  html() {
    const D = S.qd, L = D.L; this.ck = this.chave(); if (!L.some(b => b.k && b.id === this.sel)) { const m = this.melhor(); this.sel = m ? m.id : ''; } const s = L.find(b => b.id === this.sel && b.k), M = MISSIONS[S.mi], C = this.preco(), v = M ? Math.min(M.n, missionVal(M.k)) : 0;
    const pap = L.map((b, i) => !b.k ? `<div class="qdp qvz" style="--g:${[-1, 1, -0.6, 0.8, -1.2, 0.5][i % 6]}deg"><i>${svg('relogio')}</i><small>Chegando</small></div>` : `<button class="qdp ${b.id === this.sel ? 'on' : ''} ${this.ok(b) ? 'ok' : ''}" data-s="ver" data-i="${b.id}" style="--g:${[-1, 1, -0.6, 0.8, -1.2, 0.5][i % 6]}deg" aria-label="${this.nome(b.q)}">${this.rosto(b.q)}<div class="qdg">${Object.keys(b.k).map(k => `<span class="${Prod.qt(k) >= b.k[k] ? 'ok' : ''}">${Prod.im(k)}<b>${b.k[k]}</b></span>`).join('')}</div>${this.ok(b) ? `<u>${svg('ok')}</u>` : D.f === b.id ? `<u class="se">${svg('pin')}</u>` : ''}</button>`).join('');
    const det = !s ? `<div class="fim">${svg('quadro')}<span>Os bilhetes já estão chegando.</span></div>` : `<div class="qdh">${this.rosto(s.q)}<div><b>${this.nome(s.q)}</b><span>${this.fala(s)}</span></div></div><div class="qdk">${Object.keys(s.k).map(k => { const t = Prod.qt(k), n = s.k[k], ok = t >= n; return `<button class="${ok ? 'ok' : ''}" data-s="${ok ? 'nada' : 'leva'}" data-i="${k}">${Prod.im(k)}<span><b>${Prod.nome(k)}</b><small>${ok ? 'Separado' : Prod.dica(k)}</small></span><em>${fmt(Math.min(t, 9999))}/${n}</em></button>`; }).join('')}</div><div class="qdf">${this.premio(s)}<div class="qdb"><button class="btn sm fxx" data-s="deixa" aria-label="Deixar para lá">${svg('lixo')}</button>${this.ok(s) ? `<button class="btn go" data-s="manda" data-ok="1">Mandar</button>` : `<button class="btn ${D.f === s.id ? 'on' : 'go'}" data-s="segue" data-ok="1">${D.f === s.id ? 'Seguindo' : 'Seguir'}</button>`}</div></div>`;
    return `<div class="qdw"><div class="nth"><h2><i>${svg('quadro')}</i>Pedidos</h2>${Zero.tem('posto') ? `<button class="btn sm qdc" data-s="cam">${svg('contratos')}Caminhão${S.contracts.length ? ` <em class="bdg">${S.contracts.length}</em>` : ''}</button>` : ''}<button class="btn sm fxx" data-s="x" aria-label="Fechar">${svg('x')}</button></div><div class="qd2"><div class="qdl n${L.length}">${pap}</div><div class="qdd">${det}</div></div>
    ${M ? `<button class="qdo" data-s="meta">${svg('bandeira')}<span>${M.t}</span>${M.n > 1 ? `<b>${fk(v)}/${fk(M.n)}</b>` : ''}<i>${svg('dir')}</i></button>` : ''}</div>`;
  },
  redraw() { const e = $('sheet-b'); if (!e.querySelector('.qdw')) return; e.innerHTML = this.html(); },
  clica(a, b) {
    const i = b.dataset.i; if (a === 'ver') { this.sel = i; this.redraw(); } else if (a === 'segue') { if (S.qd.f === this.sel) delete S.qd.f; else S.qd.f = this.sel; this.mk = ''; this.redraw(); saveT = Math.min(saveT, 4); }
    else if (a === 'deixa') { Snd.play('fecha'); this.larga(this.sel); this.redraw(); } else if (a === 'manda') { const c = document.querySelector('.qdp.on'); if (!this.manda(this.sel)) return; Snd.play('meta'); buzz([18, 40, 26]); if (c) { c.classList.add('foi'); setTimeout(() => this.redraw(), 420); } else this.redraw(); toast(S.qd.r.length > 1 ? `${S.qd.r.length} pedidos separados. O triciclo já vem.` : 'Separado! O triciclo já vem buscar.'); }
    else if (a === 'leva') { closeSheet(); this.rumo(i); } else if (a === 'cam') { closeSheet(); openApp('contratos', { now: 1 }); } else if (a === 'meta') { closeSheet(); Guia.ir(); }
  },
  // do que falta até o lugar onde se faz
  passoDe(k, n) {
    const T = Guia.toque(); if ((n = n || 0) > 5) return null; if (k === 'peixe') return Guia.pescar(''); if (CROP[k]) return Guia.campo(k, ''); const a = ANIMALS.find(q => q.out === k); if (a) return Guia.item0(k, '');
    const id = Prod.onde(k), c = Prod.casaDe(k); if (id) { const s = Prod.le(id), q = Prod.lugar(id), an = s.p.includes(k) ? 'Está pronto! Passe lá para pegar.' : ''; if (an) return Guia.fora(() => ({ w: q, t: an })); if (s.q.includes(k)) return Guia.campo(null, id === 'forno' ? 'Já está assando.' : 'Já está na máquina.'); const f = Prod.falta(k); if (f) return this.passoDe(Object.keys(f)[0], n + 1); return Guia.fora(() => Guia.poi(id, id === 'forno' ? 'Vá até o forno.' : `Vá até ${artigo(Prod.nm(id))}.`, `${T} ${id === 'forno' ? 'Assar' : 'Produzir'}.`)); }
    if (c === 'forno') return Zero.leva('forno', T, ''); if (RECOB[k] && Oficio.tem(RECOB[k].em)) return Guia.fora(() => Guia.poi(RECOB[k].em, `Vá até ${artigo(OFI[RECOB[k].em].nm)}.`, T + ' Preparar.')); if (k[1] === ':') return Guia.fora(() => Guia.poi('casa', 'Cozinhe no fogão de casa.', T + ' Entrar.')); return Guia.item0(k, '');
  },
  rumo(k, n) { // toque no que falta: leva direto até lá
    if (P.veh || P.x > 60 || Dentro.on) { const p = this.passoDe(k); if (p && p.t) toast(p.t); return; } const vai = (x, z, r, f) => { if (dist(P.x, P.z, x, z) < r + 0.4) { if (f) f(); } else goTo(x, z, r, f); };
    if (CROP[k]) { // roça: colhe a madura, mostra a que está crescendo ou já deixa a semente na mão
      const c = CROP[k].i; let a = -1, b = -1, v = -1, da = 1e9, dv = 1e9; for (let i = 0; i < TILES; i++) { if (tileX(i) > 60 || !S.plots[(i / 48) | 0]) continue; const d = dist(P.x, P.z, tileX(i), tileZ(i)); if (crop[i] === c) { if (ripe(i)) { if (d < da) { da = d; a = i; } } else if (b < 0) b = i; } else if (crop[i] < 0 && d < dv) { dv = d; v = i; } }
      if (a >= 0) { goTo(tileX(a), tileZ(a), 1); toast(`${Prod.nome(k)} no ponto de colher!`); } else if (b >= 0) { goTo(tileX(b), tileZ(b), 1.2); toast(`${Prod.nome(k)} já está crescendo.`); } else if (S.lv >= CROP[k].lv && Est.planta(CROP[k])) { S.sel = k; if (v >= 0) goTo(tileX(v), tileZ(v), 1); toast(`Semente de ${Prod.nome(k).toLowerCase()} na mão. É só plantar!`); } else toast(S.lv < CROP[k].lv ? `${CROP[k].nm} libera no nível ${CROP[k].lv}.` : `${CROP[k].nm} não é desta estação.`); return;
    }
    const an = ANIMALS.find(q => q.out === k); if (an) { const L = S.animals.filter(q => q.type === an.id); if (L.some(q => q.rdy)) { const g = !Cur.velho() && Cur.tem(an.id) ? Cur.loc(an.id).gate : LOC.pasto.gate; goTo(g[0], g[1], 0.8, () => { P.auto = { k: 'animal' }; }); return; } if (L.length) { toast(`${Prod.dica(k)} Logo tem mais.`); return; } }
    const id = Prod.onde(k); if (id) { const f = Prod.falta(k), s = Prod.le(id); if (f && !s.q.includes(k) && !s.p.includes(k) && (n || 0) < 4) { this.rumo(Object.keys(f)[0], (n || 0) + 1); return; } const q = Prod.lugar(id); vai(q[0], q[1], 1.2, () => Prod.toca(id)); return; }
    const p = this.passoDe(k); if (!p) return; if (p.w) goTo(p.w[0], p.w[1], 1.2); if (p.t) toast(p.t);
  },
  guia(m) { // as metas do começo que falam do quadro e do forno
    const T = Guia.toque(); if (mode === 'phone') return { el: '#ph [data-a=close]', t: 'Feche o celular.' }; if (m.k === 'bilhetes') { const b = this.L().find(q => this.ok(q)); if (b) return Guia.fora(() => Guia.poi('quadro', 'Um pedido está completo! Vá até o quadro.', T + ' Pedidos.')); if (!S.seen.qd) return Guia.fora(() => Guia.poi('quadro', 'Veja o que estão pedindo no quadro.', T + ' Pedidos.')); const q = this.melhor(), k = q && Object.keys(q.k).find(i => Prod.qt(i) < q.k[i]); const p = k && this.passoDe(k); return p ? Object.assign({}, p, { t: `${Prod.nome(k)} para ${this.nome(q.q)}. ${p.t}` }) : Guia.campo(null, S.qd && S.qd.r.length ? 'O triciclo já vem buscar.' : ''); }
    return this.passoDe('d:paozinho');
  },
  // ---------- a placa do alto da tela: o pedido de agora, no lugar da meta ----------
  hud() { return !!S && S.made && S.mi >= 0 && !Visita.on && this.tem() && !Caminho.meta(); },
  placa() {
    const on = this.hud(), e = $('h-qd'); if (this.on !== on) { this.on = on; e.hidden = !on; Stage.el.classList.toggle('cqd', on); this.mk = ''; } if (!on) return; const b = this.melhor(), ok = b && this.ok(b), n = this.L().filter(q => this.ok(q)).length, k = b ? b.id + (ok ? 'k' : '') + n + Object.keys(b.k).map(i => Math.min(b.k[i], Prod.qt(i))).join() : '-' + S.qd.r.length; if (this.mk === k) return; this.mk = k;
    e.classList.toggle('ok', !!ok); e.innerHTML = b ? `${this.rosto(b.q)}<span class="qhg">${Object.keys(b.k).map(i => { const t = Math.min(b.k[i], Prod.qt(i)); return `<span class="${t >= b.k[i] ? 'ok' : ''}">${Prod.im(i)}<b>${t}/${b.k[i]}</b></span>`; }).join('')}</span>${ok ? `<em>${svg('ok')}${n > 1 ? n : ''}</em>` : `<i class="irr">${svg('dir')}</i>`}` : `<i class="qhq">${svg('quadro')}</i><span class="qhg"><b>${S.qd && S.qd.r.length ? 'Triciclo a caminho' : 'Bilhetes chegando'}</b></span>`; if (ok && !this.fo) { e.classList.remove('bate'); void e.offsetWidth; e.classList.add('bate'); } this.fo = ok;
  },
  // ---------- celeiro: mais espaço, um pedaço por vez ----------
  passoC: () => [10, 20, 40, 100][S.barn], cabe: () => S && S.bx && Number.isFinite(S.bx[1]) ? S.bx[1] : 0,
  preco() { const n = S.bx ? S.bx[0] : 0, m = [1, 2, 4, 8][S.barn]; return M6(0, 0, (3 + n) * m, (6 + n * 2) * m, 0, 0, n > 1 ? n * 2 * m : 0); },
  linha() { if (!Zero.tem('celeiro')) return ''; const c = this.preco(), f = Mate.falta(c); return `<div class="grp"><div class="row qdx">${img('m:celeiro' + S.barn)}<div class="tx"><b>Mais ${this.passoC()} lugares</b><span>O celeiro cresce um pedaço por vez${Mate.tags(c)}</span></div><button class="pr ${f ? 'no' : ''}" data-a="espaco">Aumentar</button></div></div>`; },
  aumenta() {
    const c = this.preco(), f = Mate.falta(c); if (f) { Snd.play('erro'); phToast(`Falta ${Mate.txt(f)}. Os pedidos do quadro trazem material.`); return; } Mate.gasta(c); const n = this.passoC(); S.bx = [(S.bx ? S.bx[0] : 0) + 1, this.cabe() + n]; stat('espaco', 1); addXp(8 + S.lv * 2); Ev.emit('stock'); saveLocal(); Phone.close(true); const q = Sitio.pt('celeiro', 0, 3), fim = () => toast(`Pronto! Cabem mais ${n} produtos no celeiro.`), bate = () => { P.ry = Math.PI; for (let i = 0; i < 3; i++) Gesto.depois(i * 0.42, () => { P.body.do('martela', 'martelo', 0.4); P.ry = Math.atan2(Sitio.onde('celeiro')[0] - P.x, Sitio.onde('celeiro')[1] - P.z); Gesto.depois(0.16, () => { Snd.play('martelo'); buzz(9); spark(P.x + Math.sin(P.ry) * 0.6, 0.9, P.z + Math.cos(P.ry) * 0.6, [0xffe9a8, 0xd9a868, 0xffffff], 8, { s: 1.5, up: 2.2, r: 0.08, l: 0.6 }); }); }); Gesto.depois(1.4, fim); };
    if (P.x > 44 || P.veh || Dentro.on) fim(); else setTimeout(() => { if (mode !== 'play') { fim(); return; } if (dist(P.x, P.z, q[0], q[1]) < 1.6) bate(); else if (!goTo(q[0], q[1], 1.1, bate)) fim(); }, 260);
  },
  // ---------- desenho: papéis no quadro, caixotes e o triciclo ----------
  arte() { // os bilhetes de verdade, pregados na cortiça
    const D = S.qd, L = D ? D.L : [], me = this, m = signMesh(38, 18, c => { L.slice(0, 6).forEach((b, i) => { const x = 1 + (i % 3) * 13 + (i > 2 ? 1 : 0), y = i > 2 ? 10 : 1, w = 10, h = i > 2 ? 7 : 8; if (!b.k) return; const ok = me.ok(b); c.fillStyle = '#7a4c24'; c.fillRect(x + 1, y + 1, w, h); c.fillStyle = ok ? '#e6f7b8' : ['#fff8e2', '#ffeec2', '#fdf3d6'][i % 3]; c.fillRect(x, y, w, h); c.fillStyle = ok ? '#4f9a34' : '#c9a877'; for (let j = 0; j < 2; j++) c.fillRect(x + 4, y + 3 + j * 2, 4 - j, 1); c.fillStyle = VIZ[b.q] ? VIZ[b.q].c : CLI[b.q] ? CLI[b.q].c : '#8a5a34'; c.fillRect(x + 1, y + 3, 2, 3); c.fillStyle = ok ? '#2f7f28' : '#e5432f'; c.fillRect(x + 4, y, 2, 2); }); }); m.userData.placa = 1; return m;
  },
  monta() {
    if (!scene || !World.scene) return; const on = !!S && S.made && this.tem() && Livre.existe('quadro'), D = S && S.qd, k = on ? Sitio.onde('quadro').join() + '|' + (D ? D.L.map(b => b.k ? b.id.slice(-3) + (this.ok(b) ? 1 : 0) : '-').join() + '|' + D.r.length : '') : ''; if (this.gk === k) return; this.gk = k; if (this.g) { scene.remove(this.g); this.g.traverse(o => { if (o.userData.placa) { o.geometry.dispose(); o.material.map.dispose(); o.material.dispose(); } }); this.g = null; } if (!on) return;
    const G = this.g = new THREE.Group(), s = this.arte(), q = Sitio.pt('quadro', -0.35, 0.12); s.position.set(q[0], 1.34, q[1]); G.add(s); if (D) for (let i = 0; i < Math.min(4, D.r.length); i++) { const m = mesh(geo('qd_cx'), MAT.std), z = Sitio.pt('quadro', 1.75 + (i % 2) * 0.1, 0.5 - (i % 2) * 0.46); m.position.set(z[0], i > 1 ? 0.38 : 0, z[1]); m.rotation.y = i * 0.3 - 0.2; G.add(m); } scene.add(G); G.updateMatrixWorld(true); pinSign(s);
  },
  quem() { return this.pes || (this.pes = new Person({ skin: 3, hair: 4, hc: 1, boca: 2, alt: 1 }, { hat: 'bone', top: 'basica', bottom: 'short', shoes: 'tenis', face: 'nada', cor: { hat: 3, top: 6 } })); },
  // vem pela estrada, para ao lado do quadro, carrega, paga e vai embora
  rota() { const a = Sitio.pt('quadro', 2.5, 1), e = [a[0], rz(a[0]) - 1.75], L = findPath(a[0], a[1], e[0], e[1], 0.9); if (!L) return null; const f = L.length ? L[L.length - 1] : a, d = 1, x1 = Math.max(f[0] + 9, Math.min(f[0] + 34, camX + PX.wide() / 2 + 3)); return [a, ...L, [f[0] + d * 1.4, rz(f[0] + 1.4) - 1.3], [x1, rz(x1) - 1.3]].filter((q, i, A) => !i || dist(q[0], q[1], A[i - 1][0], A[i - 1][1]) > 0.2); },
  chama() {
    if (this.E || !S.qd || !S.qd.r.length || Visita.on || Dentro.on || document.hidden) return; const q = Sitio.onde('quadro'); if (dist(P.x, P.z, q[0], q[1]) > 34) return; const R = this.rota(); if (!R) return; let c = 0; const M = [0]; for (let i = 1; i < R.length; i++) M.push(c += dist(R[i][0], R[i][1], R[i - 1][0], R[i - 1][1])); const g = new THREE.Group(), m = mesh(geo('qd_tric'), MAT.std); g.add(m); scene.add(g); const p = this.quem(); p.sit = true; scene.add(p.g); this.E = { R, M, c, s: c, st: 0, g, p, v: Math.max(4.6, c / Math.max(1.5, (S.qd.t || 2) - 0.4)), t: 0, cx: 0 }; Som.perto('sino', q[0], q[1], 26);
  },
  tira() { const E = this.E; if (!E) return; scene.remove(E.g); scene.remove(E.p.g); this.E = null; },
  em(E, s) { let i = 1; while (i < E.M.length - 1 && E.M[i] < s) i++; const u = clamp((s - E.M[i - 1]) / Math.max(0.01, E.M[i] - E.M[i - 1]), 0, 1); return [lerp(E.R[i - 1][0], E.R[i][0], u), lerp(E.R[i - 1][1], E.R[i][1], u)]; },
  anda(dt) {
    const E = this.E; if (!E) return; if (Dentro.on || P.x > 60 || Visita.on) { this.tira(); return; } E.t += dt; let v = 0; if (E.st === 0) { v = Math.min(E.v, 1.2 + E.s * 2.4); E.s = Math.max(0, E.s - v * dt); if (E.s <= 0.02) { E.st = 1; E.t = 0; if (!Duo.socio() && S.qd.r.length) S.qd.t = Math.min(S.qd.t, 0.55); } } else if (E.st === 1) { if (E.t > 1.7 && !S.qd.r.length) { E.st = 2; E.t = 0; } else if (E.t > 6) { E.st = 2; E.t = 0; } } else { v = Math.min(5.4, 1 + E.t * 3); E.s += v * dt; if (E.s >= E.c) { this.tira(); return; } }
    const a = this.em(E, E.s), b = this.em(E, clamp(E.s + (E.st === 2 ? 0.7 : -0.7), 0, E.c)), d = Math.hypot(b[0] - a[0], b[1] - a[1]), al = d > 0.1 ? Math.atan2(b[0] - a[0], b[1] - a[1]) : E.ry === undefined ? 0 : E.ry; E.ry = E.ry === undefined ? al : E.ry + angTo(E.ry, al) * Math.min(1, dt * 7); E.g.position.set(a[0], 0, a[1]); E.g.rotation.y = E.ry; senta(E.p.g, [0, -0.44, 0.52], a[0], 0, a[1], E.ry); E.p.anim(dt, 0); const f = E.s * 2.6; E.p.lL.rotation.x = -1.05 + Math.sin(f) * 0.42; E.p.lR.rotation.x = -1.05 - Math.sin(f) * 0.42;
  },
  buscou({ n, M }) { // o que veio em troca voa até a pessoa
    const q = Sitio.pt('quadro', 2.4, 0.9), pe = !Dentro.on && P.x < 60 && dist(P.x, P.z, q[0], q[1]) < 16; if (pe) { let j = 0; for (const k in M) for (let i = 0; i < Math.min(4, M[k]); i++) setTimeout(() => flyItem(k, q[0], 0.9, q[1]), 200 + j++ * 80); Snd.play('compra'); } const T = Object.keys(M).map(k => Mate.qt(k, M[k])); toast(`${n > 1 ? n + ' pedidos entregues' : 'Pedido entregue'}!${T.length ? ' Veio ' + T.join(', ') + '.' : ''}`); this.T = 0;
  },
  passo(dt) { if (!S || !S.made) return; this.anda(dt); if ((this.T -= dt) > 0) return; this.T = 0.4; this.placa(); this.monta(); if (mode === 'play' && S.qd && S.qd.r.length) this.chama(); this.convida(); },
  // quem já joga descobre o quadro e o forno por um recado, uma vez só
  convida() { if (S.seen.qdc || !S.made || mode !== 'play' || sheetOn || Dentro.on || Visita.on || Avo.on || Cap.on || Gesto.on || S.mi < 0 || Duo.socio()) return; S.seen.qdc = 1; if (this.tem()) return; message('cida', 'O povo do vale vive me perguntando o que a sua fazenda tem. Que tal um Quadro de Pedidos? Cada um deixa o bilhete, você junta tudo e o triciclo vem buscar. E faça também um forno a lenha: pão vale muito mais que trigo! Os dois ficam em ' + (S.obz ? 'Construir.' : 'Arrumar, na aba Obras.')); },
  // ---------- guarda ----------
  garante() { if (!S || !S.made || S.qv || Visita.on || Duo.socio()) return; S.qv = 1; if (S.obz && S.mi < 0) { const i = S.mi + ZM.length - 4; S.mi = i + (i >= this.ZA ? 2 : 0) - ZM.length; } }, // quatro metas novas no começo: duas no meio e duas no fim
  limpa(o) {
    const n = (v, m) => clamp(Number.isFinite(+v) ? +v : 0, 0, m); if (!o || typeof o !== 'object' || Array.isArray(o)) return null; const qm = q => typeof q === 'string' && (VIZ[q] || CLI[q]), mt = m => { const r = {}; if (m && typeof m === 'object') for (const k in m) if (MATRB[k] && m[k] > 0) r[k] = Math.floor(n(m[k], 99)); return Object.keys(r).length ? r : null; }, id = v => typeof v === 'string' && /^[\w-]{1,24}$/.test(v) ? v : uid();
    const b = q => { if (!q || typeof q !== 'object') return null; if (!q.k) return { id: id(q.id), v: n(q.v, 99) }; const k = {}; for (const i of Object.keys(q.k).slice(0, 4)) if (this.vale(i) && q.k[i] > 0) k[i] = Math.max(1, Math.floor(n(q.k[i], 999))); if (!Object.keys(k).length || !qm(q.q)) return null; const r = { id: id(q.id), q: q.q, k, p: cent(n(q.p, 1e7)), x: Math.floor(n(q.x, 1e6)) }, m = mt(q.m); if (m) r.m = m; return r; };
    const r = { L: (Array.isArray(o.L) ? o.L : []).slice(0, 6).map(b).filter(Boolean), r: (Array.isArray(o.r) ? o.r : []).slice(0, 12).filter(q => q && qm(q.q)).map(q => { const z = { id: id(q.id), q: q.q, p: cent(n(q.p, 1e7)), x: Math.floor(n(q.x, 1e6)) }, m = mt(q.m); if (m) z.m = m; return z; }), t: n(o.t, 60), n: Math.floor(n(o.n, 1e7)) }; if (typeof o.f === 'string' && r.L.some(q => q.id === o.f)) r.f = o.f; return r;
  },
  // no jogo a dois: a outra pessoa já tinha entregado este bilhete ou pegado isto
  tarde(o) { const [p, t, v] = o; if (p[0] === 'qd' && p[1] === 'r' && t === 'i') return !!v && !(S.qd && S.qd.L.some(b => b.id === v.id && b.k)); if (p[0] === 'fn' && p[2] === 'p' && t === 'x') return !(S.fn && S.fn[p[1]] && S.fn[p[1]].p.some(k => JSON.stringify(k) === v)); return false; },
  vale: k => k[1] === ':' ? k[0] === 'd' && !!RECB[k.slice(2)] : !!ITEMS[k],
  torta(o) { const ob = v => !!v && typeof v === 'object' && !Array.isArray(v), q = o.qd; return (q !== undefined && !(ob(q) && Array.isArray(q.L) && Array.isArray(q.r) && Number.isFinite(q.t) && q.L.every(b => ob(b) && (b.k ? ob(b.k) && Object.keys(b.k).every(k => this.vale(k)) && (VIZ[b.q] || CLI[b.q]) && Number.isFinite(b.p) : Number.isFinite(b.v))) && q.r.every(b => ob(b) && Number.isFinite(b.p)))) || (o.bx !== undefined && !(Array.isArray(o.bx) && Number.isFinite(o.bx[0]) && Number.isFinite(o.bx[1]))) || Prod.torta(o.fn); },
  poda(o) { if (o.qd !== undefined) { const q = this.limpa(o.qd); if (q) o.qd = q; else delete o.qd; } if (o.fn !== undefined) { const q = Prod.limpa(o.fn); if (q) o.fn = q; else delete o.fn; } if (o.bx !== undefined) { if (Array.isArray(o.bx) && o.bx.every(Number.isFinite)) o.bx = [clamp(Math.floor(o.bx[0]), 0, 999), clamp(Math.floor(o.bx[1]), 0, 1e5)]; else delete o.bx; } },
};
// ---------- ligações com o resto da fazenda ----------
Object.assign(AVULSA, { quadro: 1 }); RECM.quadro = M6(4);
{
  const id = 'quadro', o = { nm: 'Quadro de Pedidos', ic: 'quadro', c: '#b8482e' }; PECAS[id] = { nm: o.nm, ic: o.ic, get p() { return S && S.ofi && S.ofi[id] || [-12, -6]; }, f: () => [-2, -1, 3, 1], gira: 0, alvo: () => Zero.tem('banca') ? Zero.tem('posto') ? Sitio.pt('banca', -4, -3) : Sitio.pt('banca', 5, -1) : [-13, 13], larg: 0.8 }; LOC[id] = { x: -12, z: -6 }; Livre.IDS.push(id); Livre.TODAS.push(id); Livre.GUARDA.push(id);
  OBZ.push(OBZB[id] = { id, nm: o.nm, p: 60, lv: 1, g: 6, im: 'm:quadro', ds: 'O povo do vale deixa um bilhete com o que precisa. Quem atende ganha dinheiro e material de construção.', ok: 'Quadro pronto! Os primeiros bilhetes já estão chegando.' });
  const fr = i => () => Quadro.tem() ? Sitio.pt(id, -0.35, 1.1)[i] : [-12, -6][i], p = [id, o.nm, o.ic, 0, 0, o.c]; Object.defineProperty(p, 3, { enumerable: true, get: fr(0) }); Object.defineProperty(p, 4, { enumerable: true, get: fr(1) }); PLACES.push(p);
  Livre.M[id] = [['quadro', -0.35, 0, 0, 1]]; Livre.L[id] = [[-0.35, 0.6]]; Livre.C[id] = [[-0.35, 0, 1.42, 0.2], [1.27, 0.26, 0.18, 0.18]];
  const lug = i => () => Quadro.tem() ? Sitio.pt(id, -0.35, 0.95)[i] : -999; POI.push(Object.defineProperties({ id, r: 1.7, rt: 0.6, t: () => 'Pedidos', ic: 'quadro', on: () => Quadro.tem() && !Visita.on && !Oficio.on, f: () => Quadro.abre() }, { x: { get: lug(0) }, z: { get: lug(1) } }));
  const L = MAPL.faz[0][1]; L.splice(L.findIndex(q => q[0] === 'forno'), 0, ['quadro', 'O que o povo do vale está pedindo']);
  Fazer.L[1][1].push(['Ver os pedidos do quadro', 'quadro pedido pedidos bilhete encomenda entregar triciclo material prego tábua', 'quadro', '#b8482e', () => Quadro.abre(), () => Quadro.tem()]);
  ACH.push({ id: 'bilhetes', nm: 'Pode contar comigo', ic: 'm:quadro', k: 'bilhetes', un: 'pedidos do quadro', n: [5, 40, 200, 800, 3000], r: [400, 6000, 60000, 400000, 2500000] });
  FALOB.quadro = ['Um quadro só para pedidos? Já vou deixar o meu bilhete!', 'Agora ficou fácil. Eu penso, escrevo e prego lá.'];
  Ev.on('buscou', e => Quadro.buscou(e)); Ev.on('stock', () => { Quadro.T = Math.min(Quadro.T, 0.05); });
  // as metas do começo: o quadro logo depois da banca, e o forno quando já existe galinha
  const A = ZM.findIndex(m => m.k === 'ferroc'); Quadro.ZA = A; ZM.splice(A, 0,
    { t: 'Construa o Quadro de Pedidos', who: 'cida', m: 'Todo mundo me pergunta o que você tem! Faça um quadro na frente da fazenda. Cada um deixa um bilhete, e você já sabe o que plantar.', k: 'obz_quadro', n: 1, r: 30, x: 12 },
    { t: 'Atenda 2 pedidos do quadro', who: 'cida', m: 'Olhe os bilhetes e junte o que estão pedindo. Quando completar, toque em Mandar, que o triciclo vem buscar. Quem atende ganha dinheiro e material!', k: 'bilhetes', n: 2, r: 40, x: 18 });
  ZM.push({ t: 'Construa o forno a lenha', who: 'cida', m: 'Trigo é bom. Pão é muito melhor! Com um forno, o que você planta vira pão, broa e bolo.', k: 'obz_forno', n: 1, r: 90, x: 24 },
    { t: 'Asse 3 pãezinhos', who: 'cida', m: 'Escolha o pãozinho e ponha na fila. Enquanto ele assa, você cuida da roça. Depois é só passar e pegar.', k: 'fez_d:paozinho', n: 3, r: 110, x: 30 });
  ZM.forEach((m, i) => { MISSIONS[i - ZM.length] = m; });
  const ini0 = Zero.inicia; Zero.inicia = function () { ini0.call(this); S.qv = 1; }; const ga = Degrau.garante; Degrau.garante = function () { ga.call(this); Quadro.garante(); };
  const it = Guia.item; Guia.item0 = it; Guia.item = function (i, pq) { return !CROP[i] && !ANIMALS.some(a => a.out === i) && !FACT.some(f => f.out === i) && PRODI[i] ? Quadro.passoDe(i) : it.call(this, i, pq); };
  const p0 = Guia.passo0; Guia.passo0 = function () { const m = this.meta(); if (m && (m.k === 'bilhetes' || m.k === 'fez_d:paozinho') && missionVal(m.k) < m.n && !Field.cam) return Quadro.guia(m); return p0.call(this); };
  // com o quadro na tela, a ajuda só fala da meta quando a pessoa pede
  const q0 = Guia.quieto, f0 = Guia.fim; Guia.quieto = function () { return Quadro.hud() && this.on !== this.id() ? true : q0.call(this); }; Guia.fim = function () { return !Quadro.hud() && f0.call(this); };
  const r0 = runFactories; runFactories = function (dt) { r0(dt); Quadro.corre(dt); }; const a0 = awayGains; awayGains = function (sec) { const r = a0(sec); if (r && S.qd) for (let i = 0; i < 12; i++) Quadro.corre(Math.min(sec, 600) / 12); return r; };
  const m0 = Livre.monta, s0 = Livre.soltos; Livre.monta = function () { m0.call(this); Quadro.gk = undefined; Quadro.monta(); }; Livre.soltos = function (k) { const v = s0.call(this, k); if (k === id && Quadro.g) v.push(Quadro.g); return v; };
  const o0 = Oficio.passo; Oficio.passo = function (dt) { o0.call(this, dt); Quadro.passo(dt); };
  const cv = Phone.V.contratos; Phone.V.contratos = function () { return (Quadro.tem() ? `<button class="card cvd" data-a="qdab">${img('m:quadro')}<div class="tx"><b>Quadro de Pedidos</b><span>${Quadro.L().filter(b => Quadro.ok(b)).length || 'Nenhum'} completo${Quadro.L().filter(b => Quadro.ok(b)).length > 1 ? 's' : ''} de ${Quadro.L().length}</span></div></button>` : '') + cv.call(this); };
  $('h-qd').addEventListener('click', () => { Snd.init(); if (mode === 'play' || mode === 'phone') Quadro.abre(); });
}
