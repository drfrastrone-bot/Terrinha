'use strict';
// ============================================================
// forno.js — uma coisa puxa a outra: o Forno a Lenha e as fábricas fazem vários produtos, e quem joga escolhe a fila
//   O que se planta vira ingrediente, o ingrediente vira produto, e o produto vai para o quadro de pedidos (quadro.js)
// Peça de Arrumar: 'forno'. S.ofi.forno = onde fica, em quem não começou do zero
// S.fn = { lugar: { q: ['d:pao', 'farinha'...] a fila, t: segundos do primeiro, p: [...] prontos à espera, v: lugares a mais na fila } }
//   'd:pao' é um prato: mora em S.pt, junto com o que se cozinha em casa. Sem 'd:' é produto de ITEMS: mora no celeiro
//   Coisa nova no forno: uma receita em RECEITAS e o nome em PRODL.forno. Coisa nova em uma fábrica: uma linha em PRODI e o nome em PRODL
//   Fábrica sem fila continua como sempre foi: ligada, faz sozinha o primeiro produto dela com o que sobra
// ============================================================
IC.forno = icPx(['.......xx...', '.......xx...', '...xxxxxx...', '..xxxxxxxx..', '.xxxxxxxxxx.', '.xxx....xxx.', 'xxx..xx..xxx', 'xxx.xxxx.xxx', 'xxx.xxxx.xxx', 'xxxxxxxxxxxx', '.xxxxxxxxxx.', '.xx......xx.']);
// ---------- produtos novos ----------
model('i_fuba', g => { g.b(0.62, 0.56, 0.4, 0, 0, 0, [0xd9b27a, 0xf6deaa], { r: 0.12, seg: 2 }); g.b(0.46, 0.16, 0.3, 0, 0.52, 0, [0xc99a5c, 0xe8c48a], { r: 0.06 }); g.put(gBlob(2, 1, 0), [0xf2b01e, 0xffdd5a], 0, 0.66, 0, { sx: 0.22, sy: 0.12, sz: 0.15 }); g.b(0.34, 0.26, 0.03, 0, 0.14, 0.2, 0xfff6dc, { r: 0 }); g.put(gBlob(1, 1, 0), 0xf6b51f, 0, 0.27, 0.215, { sx: 0.07, sy: 0.1, sz: 0.03 }); });
model('i_melado', g => { g.c(0.25, 0.27, 0.44, 0, 0, 0, [0x6b2f10, 0xb8621e], { seg: 16 }); g.c(0.2, 0.25, 0.1, 0, 0.44, 0, [0x8a4416, 0xd9822e], { seg: 16 }); g.c(0.22, 0.22, 0.1, 0, 0.54, 0, [0xe9dcc0, 0xffffff], { seg: 16 }); g.b(0.32, 0.2, 0.03, 0, 0.12, 0.255, 0xfff6dc, { r: 0 }); g.b(0.05, 0.13, 0.035, 0, 0.155, 0.26, 0x7fb84a, { r: 0 }); });
ITEMS.fuba = { nm: 'Fubá', v: 189.90, xp: 5 }; ITEMS.melado = { nm: 'Melado de cana', v: 1090, xp: 26 }; UNID.fuba = 'o saco'; UNID.melado = 'a caixa';
ALTAS.fuba = ['A Padaria fará broa a semana inteira.', 'A Escola fará bolo de fubá para a merenda.']; ALTAS.melado = ['A Pousada quer melado no café da manhã.', 'A Padaria fará pão de mel.'];
for (const [c, L] of [['padaria', ['fuba', 'melado']], ['escola', ['fuba']], ['pousada', ['melado']], ['mercado', ['fuba', 'melado']]]) if (CLI[c]) CLI[c].w.push(...L);
// ---------- o que sai do forno ----------
model('d_paozinho', g => { g.c(0.42, 0.32, 0.2, 0, 0, 0, [0xa86a34, 0xd99f5c], { seg: 18 }); g.tor(0.41, 0.035, 0, 0.2, 0, 0xe6b571, { rx: Math.PI / 2 }); g.c(0.37, 0.37, 0.03, 0, 0.18, 0, 0xfff6e4, { seg: 18 }); for (const [x, y, z, r] of [[-0.17, 0.27, 0.1, 0.5], [0.17, 0.27, 0.12, -0.4], [0.02, 0.27, -0.15, 0.1], [0, 0.42, 0.03, 0.9]]) { g.push(x, y, z, r); g.put(gBlob(2, 1, 0), [0xc47a34, 0xf0b466], 0, 0, 0, { sx: 0.18, sy: 0.12, sz: 0.12 }); g.b(0.2, 0.03, 0.035, 0, 0.09, 0, 0xffe6b8, { r: 0 }); g.pop(); } });
model('d_bolofuba', g => { prato(g); g.c(0.36, 0.33, 0.26, 0, 0.07, 0, [0xd9921e, 0xffd04a], { seg: 20 }); g.c(0.3, 0.36, 0.05, 0, 0.33, 0, [0xb8701a, 0xe8a432], { seg: 20 }); g.c(0.1, 0.1, 0.06, 0, 0.34, 0, 0x8a4c14, { seg: 12 }); const r = mulberry32(5); for (let i = 0; i < 12; i++) { const a = r() * TAU, d = 0.15 + r() * 0.12; g.b(0.04, 0.02, 0.04, Math.cos(a) * d, 0.38, Math.sin(a) * d, 0xfff6dc, { r: 0 }); } });
model('d_pudim', g => { prato(g); g.c(0.37, 0.37, 0.03, 0, 0.07, 0, 0x8a3f10, { seg: 20 }); g.c(0.24, 0.33, 0.28, 0, 0.09, 0, [0xe0a03a, 0xffdc86], { seg: 20 }); g.c(0.25, 0.25, 0.06, 0, 0.36, 0, [0x7a3408, 0xc06a1c], { seg: 20 }); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; g.b(0.07, 0.13, 0.05, Math.cos(a) * 0.27, 0.25, Math.sin(a) * 0.27, 0xa04f14, { r: 0.02 }); } g.c(0.08, 0.08, 0.02, 0, 0.42, 0, 0x5a2606, { seg: 10 }); });
model('d_biscoito', g => { g.c(0.4, 0.36, 0.1, 0, 0, 0, [0x5aa6e0, 0x9fd0f4], { seg: 20 }); g.c(0.36, 0.36, 0.02, 0, 0.09, 0, 0xffffff, { seg: 20 }); for (const [x, y, z] of [[-0.17, 0.11, 0.08], [0.16, 0.11, 0.1], [0, 0.11, -0.17], [0.02, 0.19, 0.0]]) { g.c(0.16, 0.16, 0.08, x, y, z, [0xd99a48, 0xffd48a], { seg: 14 }); g.c(0.06, 0.06, 0.03, x, y + 0.08, z, 0xc42f4a, { seg: 10 }); } });
model('d_torrada', g => { g.b(0.86, 0.07, 0.5, 0, 0, 0, PAL.woodL, { r: 0.02 }); for (const [x, r] of [[-0.24, 0.2], [0.14, -0.12]]) { g.push(x, 0.07, 0, r); g.b(0.34, 0.1, 0.34, 0, 0, 0, [0xb8702a, 0xe8ac5a], { r: 0.05 }); g.b(0.28, 0.04, 0.28, 0, 0.1, 0, 0xf6dc9a, { r: 0.02 }); for (const [a, b] of [[-0.06, 0.04], [0.07, -0.05], [0.02, 0.09]]) g.c(0.055, 0.055, 0.025, a, 0.135, b, 0x3a2418, { seg: 8 }); g.pop(); } g.b(0.05, 0.12, 0.05, 0.38, 0.07, 0.08, 0x4da43c, { r: 0 }); });
model('d_queijadinha', g => { prato(g, 0xffe9c4); for (const [x, z] of [[-0.17, 0.09], [0.17, 0.09], [0, -0.16]]) { g.c(0.17, 0.12, 0.14, x, 0.08, z, [0xe8dcc0, 0xffffff], { seg: 12 }); g.c(0.15, 0.16, 0.07, x, 0.2, z, [0xe0a02a, 0xffd866], { seg: 12 }); g.b(0.07, 0.03, 0.05, x + 0.03, 0.27, z, 0xb8701a, { r: 0 }); } });
model('d_bolocafe', g => { prato(g); g.b(0.62, 0.2, 0.42, 0, 0.07, 0, [0x7a4a28, 0xa8703e], { r: 0.03 }); g.b(0.64, 0.06, 0.44, 0, 0.27, 0, 0xf0dcb4, { r: 0.02 }); g.b(0.62, 0.05, 0.42, 0, 0.16, 0, 0xf0dcb4, { r: 0 }); for (const [x, z] of [[-0.2, 0.08], [0, -0.06], [0.2, 0.08]]) { g.put(gBlob(1, 1, 0), 0x3a2014, x, 0.36, z, { sx: 0.06, sy: 0.04, sz: 0.085 }); } });
model('d_bolorapa', g => { prato(g); g.c(0.34, 0.31, 0.22, 0, 0.07, 0, [0x7a3f16, 0xb8702c], { seg: 20 }); g.c(0.35, 0.33, 0.07, 0, 0.28, 0, [0x9c4f16, 0xe09a3e], { seg: 20 }); for (const [x, z, r] of [[-0.12, 0.05, 0.3], [0.12, 0.08, -0.5], [0.02, -0.13, 0.9]]) g.b(0.12, 0.09, 0.09, x, 0.35, z, [0x8a4a1a, 0xc8803a], { r: 0.01, ry: r }); });
model('d_paomel', g => { prato(g, 0xf4e2c0); for (const [x, y, z] of [[-0.16, 0.08, 0.06], [0.16, 0.08, 0.08], [0, 0.08, -0.16], [0.02, 0.24, 0]]) { g.c(0.17, 0.17, 0.14, x, y, z, [0x4a2412, 0x7a4020], { seg: 14 }); g.b(0.2, 0.02, 0.04, x, y + 0.14, z, 0xf6e6c8, { r: 0, ry: 0.5 }); g.b(0.2, 0.02, 0.04, x, y + 0.14, z, 0xf6e6c8, { r: 0, ry: -0.9 }); } });
model('d_cuca', g => { g.b(0.86, 0.06, 0.54, 0, 0, 0, PAL.woodL, { r: 0.02 }); g.b(0.7, 0.18, 0.4, 0, 0.06, 0, [0xc88a42, 0xf0c078], { r: 0.05 }); const r = mulberry32(9); for (let i = 0; i < 9; i++) g.s(0.055, -0.27 + (i % 5) * 0.135, 0.255, (i > 4 ? 0.09 : -0.09), [0x5a2a7a, 0x9a5ac0], { det: 1 }); for (let i = 0; i < 16; i++) g.b(0.07, 0.05, 0.06, -0.3 + r() * 0.6, 0.23, -0.15 + r() * 0.3, 0xffe6b4, { r: 0.01 }); });
RECEITAS.push(
  { id: 'paozinho', nm: 'Pãozinho da roça', i: { trigo: 3 }, lv: 1, fo: 1, ef: 'passo', ds: 'Trigo, água e paciência. Sai estalando.' },
  { id: 'bolofuba', nm: 'Bolo de fubá', i: { fuba: 1, ovo: 1, leite: 1 }, lv: 6, fo: 1, ef: 'exp', ds: 'Pede um café e uma janela aberta.' },
  { id: 'pudim', nm: 'Pudim da fazenda', i: { ovopato: 2, leite: 1 }, lv: 7, fo: 1, ef: 'sorte', ds: 'Ovo de pata deixa bem amarelinho.' },
  { id: 'biscoito', nm: 'Biscoito amanteigado', i: { manteiga: 1, farinha: 2 }, lv: 8, fo: 1, ef: 'passo', ds: 'Derrete antes de dar tempo de mastigar.' },
  { id: 'torrada', nm: 'Torrada trufada', i: { trufa: 1, farinha: 1 }, lv: 11, fo: 1, ef: 'sorte', ds: 'Um tiquinho de trufa perfuma a casa toda.' },
  { id: 'queijadinha', nm: 'Queijadinha', i: { leitecabra: 1, ovo: 2 }, lv: 14, fo: 1, ef: 'mao', ds: 'Dourada em cima, molhadinha por dentro.' },
  { id: 'bolocafe', nm: 'Bolo de café', i: { especial: 1, farinha: 2, ovo: 2 }, lv: 15, fo: 1, ef: 'exp', ds: 'Para quem gosta de café até no bolo.' },
  { id: 'bolorapa', nm: 'Bolo de rapadura', i: { rapadura: 1, farinha: 2, ovo: 2 }, lv: 18, fo: 1, ef: 'mao', ds: 'Escuro, úmido e com casquinha.' },
  { id: 'paomel', nm: 'Pão de mel', i: { melado: 1, farinha: 2, leite: 1 }, lv: 19, fo: 1, ef: 'passo', ds: 'Com melado da própria cana.' },
  { id: 'cuca', nm: 'Cuca de uva', i: { suco: 1, farinha: 2, manteiga: 1 }, lv: 22, fo: 1, ef: 'sorte', ds: 'Farofinha crocante e uva por cima.' });
RECEITAS.forEach(r => RECB[r.id] = r);
Object.assign(REALG, { paozinho: 2.50, bolofuba: 10.90, pudim: 13.90, biscoito: 12.90, torrada: 29.90, queijadinha: 6.90, bolocafe: 13.90, bolorapa: 14.90, paomel: 7.90, cuca: 24.90 });
// ---------- o que cada lugar sabe fazer ----------
const PRODL = {
  forno: ['d:paozinho', 'd:broa', 'd:bolo', 'd:pao', 'd:bolofuba', 'd:pudim', 'd:biscoito', 'd:torta', 'd:paoqueijo', 'd:torrada', 'd:queijadinha', 'd:bolocafe', 'd:bolorapa', 'd:paomel', 'd:cuca'],
  moinho: ['farinha', 'fuba'], queijaria: ['queijo', 'manteiga'], doceria: ['geleia', 'bala', 'pirulito', 'd:doce'], torrefacao: ['especial', 'd:coado'], engenho: ['rapadura', 'melado'], sucos: ['suco', 'd:melancia', 'd:vitamina', 'd:salada'], chocolateria: ['chocolate', 'd:brigadeiro'],
};
const PRODI = { fuba: [{ milho: 2 }, 8], manteiga: [{ leite: 4 }, 18], bala: [{ morango: 2, leite: 1 }, 12], pirulito: [{ morango: 3, milho: 1 }, 13], melado: [{ cana: 2 }, 13] }; for (const f of FACT) PRODI[f.out] = [{ [f.in]: f.n }, f.t];
const PRODT = { paozinho: 16, broa: 22, bolo: 30, pao: 28, bolofuba: 30, pudim: 34, biscoito: 26, torta: 36, paoqueijo: 30, torrada: 26, queijadinha: 34, bolocafe: 38, bolorapa: 40, paomel: 36, cuca: 42 };
const PRODV = [M6(0, 4, 4, 8), M6(0, 0, 8, 14, 20), M6(0, 0, 12, 24, 40, 1, 8)]; // cada lugar a mais na fila pede material, um depois do outro
const Prod = {
  K: Object.keys(PRODL), T: 0, ab: '', g: {}, sm: 0,
  nm: id => id === 'forno' ? 'Forno a lenha' : FACT.find(f => f.id === id).nm, ic: id => id === 'forno' ? 'forno' : 'fabrica',
  tem: id => id === 'forno' ? Oficio.tem('forno') : !!(S && S.fact[id]), le: id => S && S.fn && S.fn[id] || { q: [], t: 0, p: [], v: 0 },
  d(id) { const o = S.fn || (S.fn = {}); return o[id] || (o[id] = { q: [], t: 0, p: [], v: 0 }); },
  vagas(id) { return (id === 'forno' ? 3 : 2) + (this.le(id).v || 0); }, TETO: 6,
  prato: k => k[1] === ':', id: k => k[1] === ':' ? k.slice(2) : k,
  // a receita de uma coisa: ingredientes, tempo, nome e nível
  R(k) { if (this.prato(k)) { const r = RECB[this.id(k)]; return { k, i: r.i, t: PRODT[r.id] || 20, nm: r.nm, lv: r.lv, r }; } const [i, t] = PRODI[k]; return { k, i, t, nm: ITEMS[k].nm, lv: 1 }; },
  im: k => img(k[1] === ':' ? 'm:d_' + k.slice(2) : 'i:' + k), nome: k => k[1] === ':' ? RECB[k.slice(2)].nm : k === 'peixe' ? 'Peixe fresco' : ITEMS[k].nm,
  qt: k => k[1] === ':' ? (S.pt && S.pt[k.slice(2)]) || 0 : Coz.tem(k), val: k => k[1] === ':' ? Coz.valor(k.slice(2)) : Coz.val(k), era: k => k[1] === ':' ? Coz.valor0(k.slice(2)) : Coz.era(k),
  vindo(k) { let n = 0; for (const id in (S && S.fn) || {}) { const s = S.fn[id]; if (s && s.q) n += s.q.filter(q => q === k).length + s.p.filter(q => q === k).length; } return n; }, // na fila, no fogo ou pronto para pegar
  sabe(k) { const R = this.R(k); return S.lv >= R.lv && (!R.r || Coz.sabe(R.r)); },
  onde(k) { return this.K.find(id => PRODL[id].includes(k) && this.tem(id)) || ''; }, casaDe(k) { return this.K.find(id => PRODL[id].includes(k)) || ''; },
  // dá para fazer hoje, do começo ao fim, com o que a fazenda tem?
  faz(k, n) {
    if ((n = n || 0) > 5 || !S) return false; if (k === 'peixe') return S.lv >= 3; if (CROP[k]) return S.lv >= CROP[k].lv && (CROP[k].ag ? Varzea.tem() : Est.planta(CROP[k])) && S.plots.some(Boolean); if (k === 'buque') return Buque.faz(); const a = ANIMALS.find(q => q.out === k); if (a) return S.animals.some(q => q.type === a.id);
    if (this.prato(k)) { const r = RECB[this.id(k)]; if (!r || !Coz.sabe(r) || (r.fo && !this.onde(k))) return false; return Object.keys(r.i).every(q => this.faz(q, n + 1)); }
    const l = this.onde(k); return l ? Object.keys(PRODI[k][0]).every(q => this.faz(q, n + 1)) : !!RECOB[k] && Oficio.tem(RECOB[k].em) && Object.keys(RECOB[k].i).every(q => this.faz(q, n + 1));
  },
  falta(k) { const i = this.R(k).i, o = {}; let t = 0; for (const q in i) { const n = i[q] - this.qt(q); if (n > 0) { o[q] = n; t++; } } return t ? o : null; },
  // ---------- pôr na fila ----------
  poe(id, k) {
    const s = this.le(id); if (!this.tem(id) || !PRODL[id].includes(k) || !this.sabe(k)) return 'cad'; if (s.q.length >= this.vagas(id)) return 'cheio'; if (this.falta(k)) return 'falta'; const i = this.R(k).i, D = this.d(id); for (const q in i) Coz.poe(q, -i[q]); D.q.push(k); stat('fila', 1); Ev.emit('stock'); saveT = Math.min(saveT, 4); return '';
  },
  tira(id, n) { const s = this.le(id), k = s.q[n]; if (!k || (n === 0 && s.t > 0.6)) return false; const i = this.R(k).i; s.q.splice(n, 1); for (const q in i) Coz.poe(q, i[q]); Ev.emit('stock'); return true; }, // mudou de ideia: o ingrediente volta. O que já está no fogo, não
  // ---------- o tempo passa: só no aparelho de quem é dono ----------
  ritmo: id => id === 'forno' ? 1 + (S.lv || 1) * 0.02 : (hasSp('ipe') ? 1.33 : 1) * (1 + S.lv * 0.05),
  corre(dt) { if (S && Duo.on) for (const id of this.K) if (this.tem(id)) this.d(id); /* a dois, a fila já existe nos dois aparelhos antes do primeiro toque */ if (!S || !S.fn) return; for (const id of this.K) { const s = S.fn[id]; if (!s || !s.q.length || !this.tem(id) || (id !== 'forno' && Mes.corte('luz')) || s.p.length >= this.TETO) continue; s.t += dt * this.ritmo(id); for (let v = 0; v < 12 && s.q.length && s.p.length < this.TETO; v++) { const t = this.R(s.q[0]).t; if (s.t < t) break; s.t -= t; this.sai(id, s); } if (!s.q.length) s.t = 0; else s.t = Math.min(s.t, this.R(s.q[0]).t); } },
  sai(id, s) { const k = s.q.shift(); s.p.push(k); stat(id === 'forno' ? 'assou' : 'factory', 1); stat('fez_' + k, 1); Ev.emit('pronto', [id, k]); },
  // ---------- recolher o que ficou pronto: basta passar perto ----------
  lugar(id) { if (id === 'forno') return Sitio.pt('forno', 0.5, 0.75); const o = POI.find(q => q.id === id); return o ? [o.x, o.z] : [0, 0]; },
  colhe(id) {
    const s = this.le(id); if (!s.p.length || Visita.on) return 0; const [x, z] = id === 'forno' ? Sitio.pt('forno', 1.15, 0.1) : Sitio.pt(id, 0, 1.2), C = {}; let n = 0, x0 = 0, cheio = 0;
    for (let i = 0; i < s.p.length;) { const k = s.p[i], d = this.id(k); if (this.prato(k)) { S.pt = S.pt || {}; S.pt[d] = (S.pt[d] || 0) + 1; if (!RECB[d].fo) { S.rc = S.rc || {}; S.rc[d] = (S.rc[d] || 0) + 1; } x0 += Math.round(4 + Math.pow(Coz.valor0(d), 0.5) * 0.8); } else { if (stockN() >= barnCap()) { cheio = 1; i++; continue; } addStock(k, 1); x0 += ITEMS[k].xp; } s.p.splice(i, 1); C[k] = (C[k] || 0) + 1; n++; }
    if (n) { let j = 0; for (const k in C) for (let i = 0; i < Math.min(3, C[k]); i++) this.voa(k, x + (j - 1) * 0.25, 1, z, null, j++ * 70); addXp(x0); Snd.play('colhe'); buzz(14); const T = Object.keys(C).map(k => `${C[k]} ${this.nome(k).toLowerCase()}`); toast('+ ' + T.join(', ')); Ev.emit('stock'); saveT = Math.min(saveT, 3); this.T = 0; } if (cheio && !n) toast('O celeiro está cheio. Venda alguma coisa e volte.'); return n;
  },
  voa(k, x, y, z, to, em) { setTimeout(() => { if (mode === 'title') return; const p = this.prato(k); flyItem(p ? 'trigo' : k, x, y, z, to || undefined); if (p) { const f = Fx.fly[Fx.fly.length - 1]; if (f) f.m.geometry = geo('d_' + this.id(k)); } }, em || 0); },
  // ---------- a janela ----------
  toca(id) { if (Visita.on) return; if (this.le(id).p.length && this.colhe(id)) return; this.abre(id); },
  abre(id) {
    if (!this.tem(id)) return; if (Phone.on) Phone.close(true); this.ab = id; this.fz = 0; Snd.play('abre'); sheet(this.html(id), { c: 'xl fnz' + (id === 'forno' ? '' : ' fnm'), f: (a, b) => this.clica(a, b), on: () => { clearInterval(this.iv); let u = performance.now(); this.iv = setInterval(() => { if (!sheetOn || !document.querySelector('.fnz .fnq')) { clearInterval(this.iv); this.fecha(id); return; } const n = performance.now(), dt = Math.min(1, (n - u) / 1000); u = n; if (parado() && !Duo.socio()) this.corre(dt); this.anda(id); }, 200); } });
  },
  fecha(id) { this.ab = ''; if (this.fz && mode === 'play' && !Dentro.on) { const q = Sitio.onde(id); if (dist(P.x, P.z, q[0], q[1]) < 5) { P.ry = Math.atan2(q[0] - P.x, q[1] - P.z); P.body.do(id === 'forno' ? 'entrega' : 'mexe', '', 0.7); } } this.T = 0; saveLocal(); },
  seg: s => Hora.curta(s), // no relógio do vale, como a roça: nada de segundo de verdade
  rende(k) { if (!this.prato(k)) return 0; const id = this.id(k), I = RECB[id].i; let v = 0; for (const q in I) v += (ITEMS[q] ? ITEMS[q].v : Coz.val(q)) * I[q]; const n = Coz.porc(id, v); return n > 20 ? Math.round(n / 5) * 5 : n; }, // uma fornada dá para muita gente: é por isso que ela vale mais que o prato servido no Tempero
  chave(id) { const s = this.le(id); return s.q.join() + '|' + s.p.join() + '|' + s.v + '|' + stockN() + '|' + Coz.pratos(); },
  anda(id) { const s = this.le(id), c = this.chave(id); if (c !== this.ck) { this.redraw(); return; } const e = document.querySelector('.fnz .fns.on'); if (e && s.q.length) { const t = this.R(s.q[0]).t; e.querySelector('u').style.width = Math.min(100, s.t / t * 100) + '%'; e.querySelector('b').textContent = s.p.length >= this.TETO ? 'Recolha' : this.seg((t - s.t) / this.ritmo(id)); } },
  html(id) {
    const s = this.le(id), n = this.vagas(id), fo = id === 'forno', f = !fo && FACT.find(q => q.id === id), ped = Quadro.pede(), c = PRODV[s.v || 0]; this.ck = this.chave(id); let q = '';
    for (let i = 0; i < n; i++) { const k = s.q[i]; q += k ? `<button class="fns ${i ? '' : 'on'}" data-s="tira" data-i="${i}" aria-label="${this.nome(k)}">${this.im(k)}${i ? '<b>Na fila</b>' : `<span><u style="width:${Math.min(100, s.t / this.R(k).t * 100)}%"></u></span><b>${this.seg((this.R(k).t - s.t) / this.ritmo(id))}</b>`}</button>` : `<div class="fns qvz"><i>${svg(fo ? 'forno' : 'fabrica')}</i><b>Livre</b></div>`; }
    let ok1 = 0; const L = PRODL[id].map(k => ({ k, R: this.R(k), sb: this.sabe(k) })), V = L.filter(o => o.sb).concat(L.filter(o => !o.sb).slice(0, 2));
    return `<div class="fnq"><div class="nth"><h2 style="--c:${fo ? '#c8602c' : '#5a7fa8'}"><i>${svg(fo ? 'forno' : 'fabrica')}</i>${this.nm(id)}</h2>${f ? `<button class="btn sm fna ${S.fact[id].on ? 'on' : ''}" data-s="auto">${svg(S.fact[id].on ? 'ok' : 'x')}Sem fila, faz ${ITEMS[f.out].nm.toLowerCase()}</button>` : ''}<button class="btn sm fxx" data-s="x" aria-label="Fechar">${svg('x')}</button></div>
    <div class="fnf">${q}${c ? `<button class="fns mais car" data-s="vaga"><b>Mais um lugar</b>${Mate.tags(c)}</button>` : ''}${s.p.length ? `<button class="fnp" data-s="pega"><span>${s.p.slice(0, 6).map(k => this.im(k)).join('')}</span><b>Pegar ${s.p.length}</b></button>` : ''}</div>
    <div class="fnl">${V.map(({ k, R, sb }) => { const F = sb && this.falta(k), pd = sb && ped[k]; return `<button class="fnc ${!sb ? 'lk' : F ? 'nao' : 'ok'}" data-s="faz" data-i="${k}"${sb && !F && !ok1++ ? ' data-ok="1"' : ''}>${pd ? `<em>${svg('quadro')}${fmt(pd)}</em>` : ''}${this.im(k)}<div><b>${sb || !R.r || S.lv < R.lv ? R.nm : 'Receita guardada'}</b>${sb ? `<span class="fni">${Object.keys(R.i).map(q => `<i class="${this.qt(q) >= R.i[q] ? 'ok' : ''}">${this.im(q)}${fmt(Math.min(this.qt(q), 999))}/${R.i[q]}</i>`).join('')}</span><small>${svg('relogio')}${this.seg(R.t / this.ritmo(id))}${this.rende(k) ? ` · rende ${this.rende(k)}` : ''}${this.qt(k) ? ` · tem ${fmt(this.qt(k))}` : ''}</small>` : `<small>${S.lv < R.lv ? 'Nível ' + R.lv : R.r.cx ? 'Vem por carta' : 'Quem ensina: ' + VIZ[R.r.de[0]].nm}</small>`}</div></button>`; }).join('')}</div></div>`;
  },
  redraw() { const e = $('sheet-b'), l = e.querySelector('.fnl'), t = l ? l.scrollTop : 0; if (!this.ab || !e.querySelector('.fnq')) return; const fo = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.i : ''; e.innerHTML = this.html(this.ab); const n = e.querySelector('.fnl'); if (n) n.scrollTop = t; if (fo && Pad.on) { const b = e.querySelector(`.fnc[data-i="${fo}"]`); if (b) b.focus(); } },
  clica(a, b) {
    const id = this.ab, k = b.dataset.i; if (a === 'faz') {
      const e = this.poe(id, k), R = this.R(k); if (!e) { this.fz = 1; Snd.play('planta'); buzz(12); this.redraw(); const c = document.querySelector(`.fnz .fnc[data-i="${k}"]`), v = document.querySelectorAll('.fnz .fnf .fns:not(.qvz):not(.mais)'); if (c) c.classList.add('foi'); if (v.length) v[v.length - 1].classList.add('novo'); return; }
      Snd.play('erro'); b.classList.remove('treme'); void b.offsetWidth; b.classList.add('treme'); if (e === 'cheio') toast('A fila está cheia. Espere um pouco ou abra mais um lugar.'); else if (e === 'cad') toast(S.lv < R.lv ? `${R.nm} libera no nível ${R.lv}.` : R.r && R.r.cx ? 'Esta receita chega por carta.' : 'Um vizinho ensina esta receita. Converse com ele.'); else { const f = this.falta(k), q = Object.keys(f)[0]; toast(`Falta ${f[q] > 1 ? f[q] + ' de ' : ''}${this.nome(q).toLowerCase()}. ${this.dica(q)}`); }
    } else if (a === 'tira') { if (this.tira(id, +k)) { Snd.play('fecha'); this.redraw(); } else toast('Esse já está ' + (id === 'forno' ? 'no fogo.' : 'na máquina.')); } else if (a === 'pega') { this.colhe(id); this.redraw(); } else if (a === 'auto') { S.fact[id].on = S.fact[id].on ? 0 : 1; this.redraw(); }
    else if (a === 'vaga') { const c = PRODV[this.le(id).v || 0], f = c && Mate.falta(c); if (!c) return; if (f) { Snd.play('erro'); toast(`Falta ${Mate.txt(f)}. Os pedidos do quadro ajudam a juntar.`); return; } Mate.gasta(c); this.d(id).v = (this.le(id).v || 0) + 1; Snd.play('martelo'); buzz([14, 40, 14]); toast('Mais um lugar na fila!'); saveLocal(); this.redraw(); }
  },
  // de onde vem cada coisa, em poucas palavras
  dica(k) { if (k === 'arroz') return 'Plante na roça alagada.'; if (k === 'buque') return 'Amarre com as suas flores.'; if (CROP[k]) return 'Plante mais.'; const a = ANIMALS.find(q => q.out === k); if (a) return S.animals.some(q => q.type === a.id) ? `Vem ${a.nm.endsWith('a') ? 'da' : 'do'} ${a.nm.toLowerCase()}.` : `Precisa de ${umNome(a.nm)}.`; if (k === 'peixe') return 'Pesque no rio.'; const l = this.casaDe(k), o = RECOB[k]; return l ? `Faça ${l === 'forno' ? 'no forno' : /^(queijaria|doceria|torrefacao|sucos|chocolateria)$/.test(l) ? 'na ' + this.nm(l).toLowerCase() : 'no ' + this.nm(l).toLowerCase()}.` : o ? `Faça na ${OFI[o.em].nm}.` : this.prato(k) ? 'Cozinhe em casa.' : ''; },
  // ---------- desenho: fogo, fumaça, o que está pronto e o balão ----------
  monta() {
    if (!scene || !World.scene) return; const on = !!S && S.made && this.tem('forno') && Livre.existe('forno'), s = this.le('forno'), k = on ? Sitio.onde('forno').join() + '|' + s.p.join() + '|' + (s.q.length ? 1 : 0) : ''; if (this.gk === k) return; this.gk = k; if (this.gf) { scene.remove(this.gf); this.gf = null; } if (!on) return;
    const G = this.gf = new THREE.Group(), bota = (n, x, y, z, e, ry) => { const m = mesh(geo(n), MAT.std), q = Sitio.pt('forno', x, z); m.position.set(q[0], y, q[1]); m.scale.setScalar(e || 1); m.rotation.y = ry || 0; G.add(m); return m; }; if (s.q.length) bota('fo_fogo', -0.55, 0.69, 0.3); s.p.slice(0, 6).forEach((p, i) => bota(this.prato(p) ? 'd_' + this.id(p) : 'i_' + p, 0.86 + (i % 3) * 0.42, 0.7, 0.02 + (i > 2 ? 0.42 : 0), 0.56)); scene.add(G);
  },
  balao(id) { // o produto em cima do lugar, como nos bichos
    const s = this.tem(id) && !Zero.off(id) ? this.le(id) : null, k = s && s.p.length && !Visita.on ? s.p[0] : '', b = this.g[id]; if (!k) { if (b) b.visible = false; return; } let m = b; if (!m) { m = this.g[id] = new THREE.Sprite(); m.renderOrder = 9; } if (!m.parent) scene.add(m); const mt = this.prato(k) ? this.bolha(k) : bubble(k); if (m.material !== mt) m.material = mt; const q = id === 'forno' ? Sitio.pt('forno', 1.2, 0.1) : Sitio.pt(id, 0, 0.4); m.visible = true; m.position.set(q[0], (id === 'forno' ? 2 : 3.2) + (Math.sin(simT * 3) > 0 ? 1 : 0) / PX.ppu, q[1]); m.scale.set(18 / PX.ppu, 20 / PX.ppu, 1);
  },
  bolha(k) { if (bubT[k]) return bubT[k]; const t = textTex(18, 20, c => pxGrid(c, bubArt, { k: '#4f2710', w: '#fffdf3', e: '#e6d3a4' })); t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; const im = new Image(); im.onload = () => { const x = t.image.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(im, 2, 1, 14, 14); t.needsUpdate = true; }; im.src = iconPx('m:d_' + this.id(k), 14); return bubT[k] = new THREE.SpriteMaterial({ map: t, depthTest: false }); },
  passo(dt) {
    if (!S || !S.made) return; if (P.x < 60 || !this.gk) for (const id of this.K) this.balao(id); if ((this.sm -= dt) < 0) { this.sm = 0.55; if (this.le('forno').q.length && this.tem('forno') && P.x < 60 && !Dentro.on) { const q = Sitio.pt('forno', -0.55, -1.15); spark(q[0], 2.25, q[1], [0xd8d2c8, 0xb9b2a6], 1, { s: 0.12, up: 0.7, r: 0.12, grow: 1.6, g: -0.06, l: 1.5, w: 0.08 }); } }
    if ((this.T -= dt) > 0) return; this.T = 0.35; this.monta(); if (mode !== 'play' || Dentro.on || P.veh || Visita.on || Oficio.on || Gesto.on || Lenha.J) return; for (const id of this.K) { if (!this.tem(id) || !this.le(id).p.length) continue; const q = this.lugar(id); if (dist(P.x, P.z, q[0], q[1]) < 1.5 && (this.nx || 0) < performance.now()) { if (!this.colhe(id)) this.nx = performance.now() + 9000; } } // passou perto, levou
  },
  limpa(o) { // o que vem de fora
    if (!o || typeof o !== 'object' || Array.isArray(o)) return null; const r = {}; for (const id of this.K) { const s = o[id]; if (!s || typeof s !== 'object') continue; const L = v => Array.isArray(v) ? v.filter(k => PRODL[id].includes(k)) : [], v = clamp(Math.floor(+s.v || 0), 0, PRODV.length); r[id] = { q: L(s.q).slice(0, 3 + v), t: clamp(+s.t || 0, 0, 99), p: L(s.p).slice(0, this.TETO), v }; } return r;
  },
  torta(o) { const b = v => !!v && typeof v === 'object' && !Array.isArray(v); return o !== undefined && !(b(o) && Object.keys(o).every(id => PRODL[id] && b(o[id]) && [o[id].q, o[id].p].every(L => Array.isArray(L) && L.length < 9 && L.every(k => PRODL[id].includes(k))) && Number.isFinite(o[id].t) && Number.isFinite(o[id].v))); },
};
// ---------- o desenho do forno ----------
model('fo_fogo', g => { g.b(0.5, 0.07, 0.03, 0, 0, 0, 0xe8501a, { r: 0, glow: 20 }); for (const [x, h, w, c] of [[-0.15, 0.2, 0.15, 0xff8a2a], [0.15, 0.24, 0.15, 0xff9a30], [0, 0.34, 0.2, 0xffb83a], [0, 0.2, 0.1, 0xfff0a0]]) g.b(w, h, 0.02, x, 0.05, c === 0xfff0a0 ? 0.02 : 0, c, { r: 0, glow: 20 }); });
model('forno', g => {
  const tj = [0xa84f36, 0xcf7450], cal = [0xc99a68, 0xf4dcb0], X = -0.55, r = mulberry32(3); g.b(3.5, 0.06, 2.7, 0.1, 0, -0.2, [PAL.stoneD, 0xc9c0ae], { r: 0.02 });
  g.b(2.05, 0.6, 1.75, X, 0.04, -0.62, tj, { r: 0.02 }); for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) { const x = X - 0.8 + i * 0.4 + (j % 2 ? 0.1 : -0.04); if (Math.abs(x - X) < 0.46 && j < 2) continue; if (Math.abs(x - X) < 0.94) g.b(0.34, 0.14, 0.02, x, 0.09 + j * 0.18, 0.262, [0xd9805c, 0xb85a3e, 0xe0946c][(r() * 3) | 0], { r: 0 }); }
  g.b(0.78, 0.4, 0.06, X, 0.05, 0.24, 0x33160e, { r: 0 }); for (const [x, y, k] of [[-0.24, 0.05, 0], [0, 0.05, 1], [0.24, 0.05, 0], [-0.12, 0.2, 1], [0.12, 0.2, 0]]) g.c(0.105, 0.105, 0.24, X + x, y + 0.1, 0.2, k ? [0x8a5a34, 0xb88050] : [0x7a4c2a, 0xa8703e], { axis: 'z', seg: 9 }); // a lenha guardada embaixo
  g.b(2.2, 0.09, 1.9, X, 0.6, -0.6, [0xc8bda4, 0xeee4cc], { r: 0.02 });
  g.put(gBlob(3, 1, 0), cal, X, 0.66, -0.66, { sx: 0.98, sy: 0.98, sz: 0.86 }); g.c(0.985, 1.0, 0.12, X, 0.69, -0.66, 0xd9694a, { seg: 26 });
  g.b(1.04, 0.78, 0.5, X, 0.66, -0.02, cal, { r: 0.1, seg: 2 }); g.b(0.7, 0.46, 0.06, X, 0.68, 0.225, 0x2a120c, { r: 0 }); g.b(0.5, 0.12, 0.06, X, 1.13, 0.225, 0x2a120c, { r: 0 }); for (let i = 0; i < 7; i++) { const a = Math.PI * (0.04 + i * 0.153); g.push(X + Math.cos(a) * 0.45, 0.92 + Math.sin(a) * 0.32, 0.24, 0, 1, 0, a); g.b(0.15, 0.17, 0.06, 0, -0.07, 0, i % 2 ? 0xd9805c : 0xb85a3e, { r: 0 }); g.pop(); }
  g.b(0.4, 0.86, 0.4, X, 1.34, -1.12, tj, { r: 0.01 }); for (const y of [1.44, 1.68, 1.92]) g.b(0.41, 0.03, 0.41, X, y, -1.12, 0xe8b090, { r: 0 }); g.b(0.52, 0.1, 0.52, X, 2.18, -1.12, [0x8a3e28, 0xb85a3e], { r: 0 });
  // a mesa onde o pão espera
  for (const x of [0.78, 1.7]) for (const z of [-0.14, 0.5]) g.b(0.1, 0.6, 0.1, x, 0.04, z, PAL.woodD, { r: 0 }); g.b(1.24, 0.08, 0.92, 1.24, 0.62, 0.18, [PAL.wood, PAL.woodL], { r: 0.01 }); g.b(0.78, 0.02, 0.94, 1.24, 0.7, 0.18, 0xfffaf0, { r: 0 }); for (const z of [-0.26, 0.62]) g.b(0.78, 0.022, 0.06, 1.24, 0.7, z, 0xe5533f, { r: 0 }); g.b(0.78, 0.18, 0.02, 1.24, 0.54, 0.65, 0xfffaf0, { r: 0 }); g.b(0.78, 0.04, 0.022, 1.24, 0.56, 0.652, 0xe5533f, { r: 0 });
  // pá de forno encostada, saco de trigo e um vaso de manjericão
  g.push(0.62, 0.05, -0.92, 0, 1, -0.16, -0.12); g.b(0.06, 1.5, 0.05, 0, 0, 0, [PAL.woodD, PAL.woodL], { r: 0 }); g.b(0.34, 0.42, 0.05, 0, 1.42, 0, [0xc98d54, 0xe8b878], { r: 0.03 }); g.pop();
  g.b(0.46, 0.5, 0.36, 1.36, 0.05, -0.98, [0xd9b27a, 0xf2d6a4], { r: 0.1, seg: 2 }); g.b(0.3, 0.12, 0.24, 1.36, 0.53, -0.98, [0xc99a5c, 0xe8c48a], { r: 0.05 }); g.b(0.2, 0.18, 0.02, 1.36, 0.2, -0.79, 0xfff6dc, { r: 0 }); g.b(0.05, 0.12, 0.025, 1.36, 0.23, -0.785, 0xe8a82a, { r: 0 });
  g.c(0.15, 0.11, 0.2, -1.74, 0.05, 0.5, [0xb0553a, 0xe07a52], { seg: 12 }); g.blob(0.2, -1.74, 0.36, 0.5, [0x3f8f3f, 0x8bd05a], { det: 1, seed: 4, amp: 0.5 }); g.ao(0.5, 0.86);
});
// ---------- ligações com o resto da fazenda ----------
Object.assign(AVULSA, { forno: 1 }); RECM.forno = M6(4, 6);
{
  const id = 'forno', o = { nm: 'Forno a lenha', ic: 'forno', c: '#c8602c' }; PECAS[id] = { nm: o.nm, ic: o.ic, get p() { return S && S.ofi && S.ofi[id] || [-12, -6]; }, f: () => [-2, -2, 2, 2], gira: 0, alvo: () => Sitio.pt('casa', 5, 5), larg: 1.5 }; LOC[id] = { x: -12, z: -6 }; Livre.IDS.push(id); Livre.TODAS.push(id); Livre.GUARDA.push(id);
  OBZ.push(OBZB[id] = { id, nm: o.nm, p: 180, lv: 2, g: 10, im: 'm:forno', ds: 'Trigo vira pão, e pão vale muito mais. Asse várias coisas enquanto cuida da roça.', ok: 'O forno está quente! Comece por um pãozinho da roça.' });
  const fr = i => () => Prod.tem(id) ? Sitio.pt(id, 0.4, 1.4)[i] : [-12, -6][i], p = [id, o.nm, o.ic, 0, 0, o.c]; Object.defineProperty(p, 3, { enumerable: true, get: fr(0) }); Object.defineProperty(p, 4, { enumerable: true, get: fr(1) }); PLACES.push(p);
  Livre.M[id] = [['forno', 0, 0, 0, 1]]; Livre.L[id] = [[-0.55, 0.5]]; Livre.C[id] = [[-0.55, -0.62, 1.04, 0.86], [1.24, 0.18, 0.62, 0.44], [1.36, -0.98, 0.24, 0.2], [-1.74, 0.5, 0.15]];
  const lug = i => () => Prod.tem(id) ? Sitio.pt(id, 0.2, 0.95)[i] : -999; POI.push(Object.defineProperties({ id, r: 1.7, rt: 0.6, t: () => Prod.le(id).p.length ? 'Pegar' : 'Assar', ic: 'forno', on: () => Prod.tem(id) && !Oficio.on && !Lenha.J && !Visita.on, f: () => Prod.toca(id) }, { x: { get: lug(0) }, z: { get: lug(1) } }));
  // de frente para uma fábrica pronta, o botão abre a produção dela, e não a loja
  for (const f of FACT) { const o = POI.find(q => q.id === f.id), t0 = o.t, f0 = o.f; o.t = () => S.fact[f.id] && !Visita.on ? (Prod.le(f.id).p.length ? 'Pegar' : 'Produzir') : t0(); o.f = () => S.fact[f.id] && !Visita.on ? Prod.toca(f.id) : f0(); }
  const L = MAPL.faz[0][1]; L.splice(L.findIndex(q => q[0] === 'pasto') + 1, 0, ['forno', 'Pão, broa, bolo e biscoito']);
  Fazer.L[1][1].push(['Assar pão, broa e bolo', 'forno assar pão pao broa bolo biscoito pudim torta padaria fornada lenha', 'forno', '#c8602c', () => { const q = Prod.lugar('forno'); if (Phone.on) Phone.close(true); goTo(q[0], q[1], 1.2, () => Prod.abre('forno')); }, () => Prod.tem('forno')]);
  ACH.push({ id: 'assou', nm: 'Cheiro de pão', ic: 'm:d_pao', k: 'assou', un: 'fornadas', n: [5, 50, 300, 1200, 4000], r: [300, 4000, 40000, 250000, 1500000] });
  FALOB.forno = ['Senti o cheiro lá da ponte. É forno novo?', 'Forno a lenha dá outro gosto. Guarda um pãozinho para mim!'];
  // as fábricas: com fila, faz a fila; sem fila, continua sozinha como sempre
  const r0 = runFactories; runFactories = function (dt) { Prod.corre(dt); if (!S.fn) { r0(dt); return; } const L = FACT.filter(f => S.fact[f.id] && S.fact[f.id].on && Prod.le(f.id).q.length), on = L.map(f => S.fact[f.id]); for (const s of on) s.on = 0; try { r0(dt); } finally { for (const s of on) { s.on = 1; s.busy = 1; } } };
  const c0 = canMake; canMake = id => c0(id) || !!(PRODI[id] && Prod.onde(id) && Prod.faz(id));
  const a0 = awayGains; awayGains = function (sec) { const r = a0(sec); if (r && S.fn) Prod.corre(Math.min(sec, 7200)); return r; };
  const m0 = Livre.monta, s0 = Livre.soltos; Livre.monta = function () { m0.call(this); Prod.gk = undefined; Prod.monta(); }; Livre.soltos = function (k) { const v = s0.call(this, k); if (k === id && Prod.gf) v.push(Prod.gf); return v; };
  const p0 = Oficio.passo; Oficio.passo = function (dt) { p0.call(this, dt); Prod.passo(dt); };
}
