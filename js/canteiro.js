'use strict';
// ============================================================
// canteiro.js — nada aparece pronto: paga, leva o material até o canteiro e constrói com o martelo. Vale para prédio novo e para melhoria
// S.obz[id] entre 0 e 1 (quem começou do zero) ou S.obt[id] (o resto) = quanto já foi construído · S.obf[id] = material que ainda falta entregar
// ids: 'moinho', 'leiteria', 'c_vaca'... são prédios novos; 'm:celeiro', 'm:casa', 'm:irr:3'... são melhorias
// ============================================================
model('cx_m', g => { // o que a Guará traz: material amarrado em um estrado
  for (const z of [-0.26, 0.26]) g.b(1, 0.07, 0.1, 0, 0, z, PAL.woodD, { r: 0 }); for (let i = 0; i < 5; i++) g.b(0.17, 0.05, 0.66, -0.4 + i * 0.2, 0.07, 0, PAL.wood, { r: 0 }); for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) g.b(0.94, 0.09, 0.17, 0, 0.12 + j * 0.095, -0.2 + i * 0.2, (i + j) % 2 ? [0xc98d54, 0xe8b878] : [0xb87a44, 0xd9a262], { r: 0 });
  g.b(0.3, 0.17, 0.26, -0.24, 0.41, 0.03, [0xcfa468, 0xefcf98], { r: 0.02 }); for (let i = 0; i < 2; i++) g.b(0.24, 0.11, 0.15, 0.2, 0.41 + i * 0.115, 0.02, i ? 0xc4694a : 0xb0553a, { r: 0 }); for (const x of [-0.36, 0.38]) g.b(0.06, 0.31, 0.64, x, 0.115, 0, 0xf07a28, { r: 0 });
});
model('cx_mg', g => { // carga de obra grande: pilha alta, tijolo e viga, que vem de caminhão
  for (const z of [-0.36, 0, 0.36]) g.b(1.5, 0.09, 0.12, 0, 0, z, PAL.woodD, { r: 0 }); for (let i = 0; i < 7; i++) g.b(0.18, 0.05, 0.9, -0.66 + i * 0.22, 0.09, 0, PAL.wood, { r: 0 }); for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) g.b(0.86, 0.1, 0.26, -0.28, 0.14 + j * 0.105, -0.29 + i * 0.29, (i + j) % 2 ? [0xc98d54, 0xe8b878] : [0xb87a44, 0xd9a262], { r: 0 });
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) g.b(0.5, 0.125, 0.205, 0.46, 0.14 + j * 0.135, -0.32 + i * 0.215, (i + j) % 2 ? 0xc4694a : 0xb0553a, { r: 0 }); for (const z of [-0.2, 0.02, 0.24]) { g.b(1.62, 0.035, 0.17, 0, 0.69, z, 0x8fb2da, { r: 0 }); g.b(1.62, 0.11, 0.045, 0, 0.715, z, 0x6d8db4, { r: 0 }); g.b(1.62, 0.035, 0.17, 0, 0.82, z, 0xb9d2ee, { r: 0 }); }
  for (const x of [-0.58, 0.02]) g.b(0.07, 0.57, 0.9, x, 0.135, 0, 0xf07a28, { r: 0 }); g.b(0.07, 0.57, 0.9, 0.62, 0.135, 0, 0xf07a28, { r: 0 });
});
const OBRAK = { barn: ['celeiro', 14], house: ['casa', 18], stand: ['banca', 10], pen: ['pasto', 12], cur: ['', 12], irr: ['', 8], len: ['lenhador', 14], gar: ['garagem', 14], pat: ['patio', 14], upg: ['celeiro', 16], fei: ['', 10] }; // melhoria: ao lado de qual construção e de quantas marteladas ela parte
const Canteiro = {
  // ---------- quanto já foi construído ----------
  dic: id => S.obz && !id.startsWith('m:') ? S.obz : S.obt || (S.obt = {}),
  v(id) { return !S ? 0 : S.obz && !id.startsWith('m:') ? S.obz[id] || 0 : S.obt && S.obt[id] || 0; },
  em(id) { const v = this.v(id); return v > 0 && v < 1; }, poe(id, v) { this.dic(id)[id] = v; },
  tira(id) { delete this.dic(id)[id]; if (S.obf) delete S.obf[id]; if (S.obt && !Object.keys(S.obt).length) delete S.obt; if (S.obf && !Object.keys(S.obf).length) delete S.obf; },
  lista() { const L = S.obz ? Object.keys(S.obz).filter(k => (OBZB[k] || LOC.fab[k]) && this.em(k)) : []; return S.obt ? L.concat(Object.keys(S.obt).filter(k => this.em(k) && (k.startsWith('m:') || PECAS[k]))) : L; },
  // ---------- que obra é essa ----------
  quer(kind, id) { return kind === 'upg' ? id === 'silo2' : kind === 'fact' || (!!OBRAK[kind] && Object.keys(Mate.custo(kind, id)).length > 0); },
  chave: (kind, id) => kind === 'fact' ? id : kind === 'cur' && !Cur.tem(id) ? 'c_' + id : 'm:' + kind + (id === undefined || id === '' ? '' : ':' + id),
  le(id) { const [, k, i] = id.split(':'); return [k, i === undefined ? undefined : k === 'irr' ? +i : i]; },
  custo(id) { return id.startsWith('m:') ? Mate.custo(...this.le(id)) : Mate.custo('obz', id); },
  nome(id) { return id.startsWith('m:') ? nomeCompra(...this.le(id)) : OBZB[id] ? OBZB[id].nm : LOC.fab[id] ? FACT.find(f => f.id === id).nm : PECAS[id].nm; },
  valor(id) { const m = id.startsWith('m:'), [k, i] = m ? this.le(id) : ['fact', id]; return m || LOC.fab[id] ? offer(k, i).p || 0 : OBZB[id] && OBZB[id].p || 0; },
  // obra de até R$ 10 mil tem poucas marteladas. Daí em diante, cada vez que o preço fica dez vezes maior vêm mais seis
  golpes(id) { const m = id.startsWith('m:'), k = m ? this.le(id)[0] : ''; return Math.round((temRaiz() ? 0.75 : 1) * ((m ? OBRAK[k][1] : OBZB[id] && OBZB[id].g || 14) + (k === 'irr' ? 3 : 6) * Math.max(0, Math.log10(Real.era(this.valor(id)) / 10000)))); },
  base(id) { const [k, i] = this.le(id); return k === 'fei' ? i : k === 'cur' ? 'c_' + i : k === 'irr' ? 'p' + i : OBRAK[k][0]; },
  falta: id => S.obf && S.obf[id] || null,
  // ---------- melhoria: o andaime fica encostado na construção, longe da porta ----------
  lt: {}, // onde cada andaime ficou: não muda de lugar a cada passo da obra
  lote(id) {
    const pt = id.startsWith('m:pat:'), f = Sitio.foot(pt ? 'posto' : this.base(id)), x0 = f[0] + FZ.x0, z0 = f[1] + FZ.z0, x1 = f[2] + FZ.x0, z1 = f[3] + FZ.z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, L = [], q = (x, z, w) => L.push([x, z, w]), fr = x1 - x0 < 6 ? 5 : 0; q(x0 + 0.9, z1 + 0.65, fr); q(x1 - 0.9, z1 + 0.65, fr + 1); // de frente só nas largas, para não tapar a fachada das pequenas
    q(x0 - 1, z1 - 0.6, 2); q(x1 + 1, z1 - 0.6, 2); q(x0 - 1, cz, 3); q(x1 + 1, cz, 3); q(x0 + 0.9, z0 - 0.7, 6); q(x1 - 0.9, z0 - 0.7, 6); for (let r = 1; r < 5; r++) for (const s of [-1, 1]) { q(cx + s * ((x1 - x0) / 2 + 1 + r), z1 + 0.65, 7 + r); q(cx + s * r * 1.6, z1 + 1.4 + r, 9 + r); }
    const kf = f.join(), g = this.lt[id]; if (g && g.k === kf && Terras.minha(g.x, g.z) && ![-0.8, 0, 0.8].some(a => blocked(g.x + a, g.z, 0.25) || tileAt(g.x + a, g.z) >= 0)) return [g.x, g.z, 0.85, 0.42];
    let b = null, bd = 1e9; const p = Zero.tem('casa') && this.base(id) === 'casa' ? Sitio.pt('casa', 0, 3) : null; for (const [x, z, w0] of L) { const w = w0 + ([-0.5, 0, 0.5].every(a => blocked(x + a, z + 1, 0.27)) ? 4.5 : 0); if (w >= bd) continue; let ok = true; for (const a of [-0.8, 0, 0.8]) for (const c of [-0.35, 0.35]) if (blocked(x + a, z + c, 0.2) || tileAt(x + a, z + c) >= 0 || isWater(x + a, z + c) || !Terras.minha(x + a, z + c) || z + c > LOC.porteira.z0N) ok = false; if (!ok || Math.abs(x - LOC.porteira.x) < 1.7 && z > 10 || (p && Math.abs(x - p[0]) < 1.6 && Math.abs(z - p[1]) < 2)) continue; if (POI.some(o => (!o.on || o.on()) && Math.abs(o.x - x) < 1.3 && Math.abs(o.z - z) < 1.1)) { if (w + 5 >= bd) continue; b = [x, z]; bd = w + 5; continue; } b = [x, z]; bd = w; }
    if (!b) b = Sitio.perto(x0 + 0.9, z1 + 0.9); this.lt[id] = { k: kf, x: b[0], z: b[1] }; return [b[0], b[1], 0.85, 0.42];
  },
  // ---------- desenho do que já chegou ----------
  pilhas(id, M, x, z, a, b) { // cada material tem o seu canto. Só aparece depois que a pessoa entrega
    const c = this.custo(id), f = this.falta(id) || {}, m = id.startsWith('m:'), ha = k => c[k] && !(f[k] >= c[k]), px = m ? 1.25 : a * 0.5, pz = m ? 0.15 : b * 0.45; if (ha('madeira') || ha('tabua')) M('zmadeira', x - px, z + pz, 0.2, m ? 0.6 : 1, m ? 0.8 : 1); if (ha('tijolo')) M('ztijolo', x + px, z + (m ? -0.05 : b * 0.4), -0.2, m ? 0.8 : 1, m ? 0.8 : 1); if (ha('pedra') && !(m && ha('tijolo'))) M('zpedras', x + (m ? px : a * 0.12), z + (m ? -0.05 : b * 0.62), 0, 0.9, 0.9); if (ha('viga')) M('zvigas', x + (m ? 0 : -a * 0.1), z + (m ? 0.62 : -b * 0.45), 0.1, m ? 0.8 : 1, 1); if (ha('prego')) M('zcaixap', x + (m ? 0.62 : a * 0.12 + 0.55), z + (m ? 0.55 : b * 0.2), 0.3);
  },
  balao(s) { // em cima do canteiro: o que ainda falta trazer
    const f = this.falta(s.id); if (!f) return; const q = Mate.balao(f), m = s.id.startsWith('m:'); PX.snap(q.position.set(s.x, m ? 2.35 : 1.15, s.z + (m ? 0 : s.b * 0.5))); q.userData.y = q.position.y; s.g.add(q); s.q = q;
  },
  // ---------- comprou: abre o canteiro ----------
  abre(kind, id) {
    const k = this.chave(kind, id), nm = this.nome(k); if (sheetOn) closeSheet(); this.pede(k); if (kind === 'fact' && !S.obz) { if (FACT.find(f => f.id === id).nova && !(S.lay && S.lay.it && S.lay.it[id])) Sitio.novaFab(id); const f = Sitio.foot(id), m = Sitio.moles(f, Sitio.ocupa(id)); if (m.length) { Sitio.DE = Sitio.DE.filter((_, i) => !m.includes(i)); Sitio.grava('de'); Sitio.monta('d'); } }
    refreshBld(); Zero.montaObras(); this.livra(); Snd.play('compra'); buzz(16); saveLocal(); saveCloud(true); const s = Zero.sit.find(q => q.id === k), tx = this.recado(k); if (Phone.on) Phone.close(true); setTimeout(() => { if (mode !== 'play') return; toast(nm + ': ' + tx); if (s && P.x < 40 && !P.veh && !Dentro.on && !P.path && !Pesca.st) Zero.ate(s); }, 380);
  },
  nova(k) { // obra paga em outra tela: abre o canteiro no lugar de sempre
    this.pede(k); Zero.montaObras(); this.livra(); Snd.play('compra'); buzz(16); saveLocal(); saveCloud(true); const s = Zero.sit.find(q => q.id === k), r = this.recado(k); toast(r[0].toUpperCase() + r.slice(1)); if (s && mode === 'play' && !P.veh && !Dentro.on) setTimeout(() => { if (mode === 'play' && !P.path) Zero.ate(s); }, 380);
  },
  arruma() { // trocar a planta pronta da fazenda: as obras abertas acham outro lugar
    if (S.obz || !S.obt) return; for (const k in S.obt) if (!k.startsWith('m:') && this.em(k) && !(S.lay.it && S.lay.it[k]) && (AVULSA[k] || /^c_/.test(k) || PECAS[k].nova)) { if (PECAS[k].nova) { Sitio.novaFab(k); continue; } const q = AVULSA[k] ? Oficio.acha(k) : this.comeca(k); if (q) S.lay.it = Object.assign({}, S.lay.it, { [k]: q.slice() }); Sitio.aplica(); } Sitio.monta();
  },
  pede(k) { const c = this.custo(k); this.poe(k, 0.02); if (Object.keys(c).length) { S.obf = S.obf || {}; S.obf[k] = Object.assign({}, c); } },
  recado(k) { const f = this.falta(k), g = f && Mate.falta(f); return !f ? 'vá até a marca e construa.' : g ? `faltam ${Mate.txt(g)}.` : 'leve o material até lá e construa.'; },
  livra() { if (P.x < 40 && !P.veh && !Dentro.on && blocked(P.x, P.z, 0.27)) [P.x, P.z] = Sitio.perto(P.x, P.z); },
  // ---------- entregar ----------
  pode(id) { const f = this.falta(id); return !!f && Object.keys(f).some(k => Mate.n(k) > 0); },
  botao(id) { const f = this.falta(id); return !f ? { t: id === 'poco' ? 'Cavar' : 'Construir', ic: id === 'poco' ? 'arar' : 'martelo' } : this.pode(id) ? { t: 'Entregar', ic: 'caixa' } : { t: 'Ver lista', ic: 'tora' }; },
  entrega(id) {
    const f = this.falta(id), s = Zero.sit.find(q => q.id === id); if (!f || !s) return; stopAll(); P.ry = Math.atan2(s.x - P.x, s.z - P.z); if (!this.pode(id)) { this.tela(id); return; } let n = 0; const deu = {};
    for (const k in f) { const q = Math.min(f[k], Mate.n(k)); if (!q) continue; Mate.poe(k, -q); deu[k] = q; f[k] -= q; if (!f[k]) delete f[k]; for (let i = 0; i < Math.min(4, q); i++) { const a = P.x, b = P.z; Gesto.depois(n++ * 0.06, () => { flyItem(k, a, 1, b, () => [s.x, 0.4, s.z]); if (i % 2 === 0) Snd.play('colhe'); }); } }
    const falta = Object.keys(f).length; if (!falta) { delete S.obf[id]; if (!Object.keys(S.obf).length) delete S.obf; } P.body.do('entrega', '', 0.8); buzz([10, 30, 10]); P.cd = 0.5; this.ocup = 1; saveLocal();
    Gesto.depois(0.5 + n * 0.03, () => { this.ocup = 0; Snd.play('bate'); Zero.montaObras(); this.livra(); spark(s.x, 0.4, s.z, [0xffffff, 0xf0e4c8, 0xffe27a], 14, { s: 1.8, up: 2, r: 0.09, l: 0.7, w: s.a }); if (mode !== 'play') return; if (falta) setTimeout(() => { if (mode === 'play' && !P.path && inp.m < 0.2) this.tela(id); }, 420); else { toast('Material completo. Agora é construir!'); if (inp.m < 0.2 && !P.path) Zero.martela(id); } });
  },
  tela(id) { Mate.tela(this.nome(id), this.custo(id), this.falta(id) || {}, { vai: id }); },
  // ---------- pronto! ----------
  pronto(id) {
    const m = id.startsWith('m:'), [kind, i] = m ? this.le(id) : ['fact', id], nm = this.nome(id), l = m ? Zero.lugar(this.base(id)) : Zero.lugar(id), [x, z, a, b] = l; this.tira(id); recebe(kind, i); stat('obras0', 1); Falas.fez(id); if (kind !== 'cur' && kind !== 'fei') Ev.emit('buy', { kind, id: i, feito: 1 }); Zero.montaObras(); refreshBld(); if (kind === 'pen') clearAnimals();
    if (kind === 'upg') { Sitio.aplica(); Sitio.monta(); } if (kind !== 'cur' && kind !== 'pat') { for (let n = 0; n < clamp(a * b * 6, 24, 60); n++) spark(x + (Math.random() - 0.5) * a * 2.2, 0.4 + Math.random() * 1.8, z + (Math.random() - 0.5) * b * 2, [0xf0e4c8, 0xffffff, 0xffe27a], 1, { s: 2, up: 3, r: 0.16, grow: 1.4, l: 0.9 }); Snd.play('nivel'); if (kind !== 'house') toast(kind === 'irr' ? 'Aspersores ligados! Esta roça se rega sozinha.' : kind === 'len' ? Lenhador.e().ok : kind === 'fei' ? 'Reforma pronta! Ficou do jeito que você escolheu.' : nm + ': pronto!'); } buzz([20, 40, 30, 40, 40]); Gesto.festeja('pula', 1); this.livra(); saveLocal(); saveCloud(true);
  },
  // ---------- quem já tem a fazenda pronta também constrói: a lista de Obras em Arrumar ----------
  cartas() {
    if (S.obz) return []; const L = OBZ.filter(o => o.nat || !daHist(o) ? false : AVULSA[o.id] ? !(S.ofi && S.ofi[o.id]) && (!o.need || Zero.tem(o.need)) : /^c_/.test(o.id) && !Cur.velho() && Cur.algum() && !Cur.tem(o.id.slice(2))).filter(o => o.lv <= S.lv + 3); for (const id in S.obt || {}) if (LOC.fab[id] && this.em(id)) { const f = FACT.find(f => f.id === id); L.push({ id, nm: f.nm, p: f.p, lv: f.lv, im: 'm:' + id, fab: 1 }); }
    return L.sort((a, b) => (a.lv > S.lv) - (b.lv > S.lv) || this.v(b.id) - this.v(a.id) || a.lv - b.lv);
  },
  // de onde começa a procurar lugar para mostrar
  comeca(k) { if (S.lay && S.lay.it && S.lay.it[k]) return Sitio.onde(k); if (AVULSA[k] && (!S.obz || PECAS[k].alvo)) return Oficio.acha(k) || Sitio.onde(k); if (!S.obz && /^c_/.test(k)) { const t = CURT.find(t => Cur.tem(t)), q = Cur.acha(k.slice(2), t ? Cur.meio(t) : [LOC.casa.x + 6, LOC.casa.z + 9]); return q || Sitio.onde(k); } return Sitio.onde(k); },
  // ---------- o que falta fazer nas obras abertas ----------
  espera(c) { // o canteiro que está esperando este material: o último que pediu ou o mais perto
    const L = this.lista().filter(k => { const f = this.falta(k); return f && (!c || Object.keys(c).some(q => f[q])); }); if (!L.length) return ''; if (S.mq && L.includes(S.mq)) return S.mq; const q = L.map(k => Zero.sit.find(s => s.id === k)).filter(Boolean).sort((a, b) => dist(a.x, a.z, P.x, P.z) - dist(b.x, b.z, P.x, P.z))[0]; return q ? q.id : '';
  },
  vai(id) { if (Phone.on) Phone.close(true); id = id || this.espera() || this.lista()[0]; if (!id) { Zero.abre(); return; } if (Dentro.on) { Dentro.sai(() => this.vai(id)); return; } if (P.veh || P.x > 40) { toast('A obra fica na sua fazenda.' + (P.veh ? ' Vá até lá e saia do veículo.' : '')); return; } Zero.vaiObra(id); },
  // quanto ferro e carvão pede tudo o que ainda vai ser forjado para esta obra: uma viagem só à lavra
  minerio(f) { const o = {}; for (const k in f) { const r = RECFB[k], n = r && !Degrau.mat(k) ? Math.ceil((f[k] - Mate.n(k)) / r.q) : 0; if (n > 0) for (const i in r.i) o[i] = Math.min(8, (o[i] || 0) + r.i[i] * n); } return o; },
  // guia das metas que passam por uma construção
  guia(k, T) {
    const L = this.lista(); if (!L.length) return undefined; const fz = k.startsWith('fact_') ? k.slice(5) : '', id = L.find(q => k === 'obz_' + q || (k === 'obz_banca' && q === 'calcada') || (fz ? q === fz : (k === 'facts' || k === 'factory') && LOC.fab[q]) || (k === 'cargo' && q === 'garagem') || (k === 'sponsors' && /^placa/.test(q)) || (k === 'animals' && (q === 'pasto' || /^c_/.test(q))) || q === 'm:' + k || q.startsWith('m:' + k + ':')); if (!id) return undefined; const s = Zero.sit.find(q => q.id === id); if (!s) return undefined; const f = this.falta(id), b = this.botao(id);
    if (mode === 'phone' && Phone.cur === 'trem' && f) return null; if (mode === 'phone') return { el: '#ph [data-a=close]', t: 'Feche o celular.' }; const jaDa = q => { const i = q === 'tabua' ? { madeira: 1 } : (RECFB[q] || {}).i; return i && Object.keys(i).every(m => Mate.n(m) >= i[m]); }, mq = f && (P.x > 40 || !this.pode(id)) && Object.keys(f).find(q => !/^(madeira|pedra)$/.test(q) && !Degrau.mat(q) && Mate.n(q) < f[q] && (P.x > 40 && (q === 'tabua' || this.pode(id)) ? jaDa(q) : true)), mg = () => Velha.guia(mq === 'tabua' ? mq : 'fj_' + mq, T, f[mq] - Mate.n(mq), this.minerio(f)); if (P.x > 40) return mq ? mg() : Guia.volta(''); /* já do outro lado da ponte: aproveita a lavra e a forja velha */ if (P.veh) return { el: '#b-car', t: 'Saia do veículo.' }; const e = f && S.enc.find(e => e.k === 'mat' && Object.keys(Mate.le(e.i)).some(q => f[q])); if (e && !this.pode(id)) return e.st === 2 ? Ctx.k === 'caixa' || Ctx.t === 'Abrir' ? { el: '#b-act', t: T + ' Abrir.' } : { w: [e.x, e.z], t: 'O material chegou. Vá buscar a caixa.' } : { t: 'O material está vindo. Daqui a pouco a caixa chega na entrada.' };
    if (mq && !f.madeira && !f.pedra) return mg(); // a loja ainda não vende: primeiro com as próprias mãos
    { const g = f && !this.pode(id) && Degrau.parte(Mate.falta(f) || {})[0], v = g ? Mate.preco(g) - S.cash : 0; if (v > 0 && !g.madeira && !g.pedra) return Zero.vender(`Faltam ${rs(v)} para o material da obra.`); } // sem dinheiro para a encomenda, abrir a lista de novo não resolve
    if (Ctx.k === 'poi' && Ctx.o.id === 'z:' + id && (!f || this.pode(id) || !f.madeira && !f.pedra)) return { el: '#b-act', t: T + ' ' + b.t + '.' };
    if (f && !this.pode(id)) { if (f.madeira || f.pedra) return this.mao(f.madeira ? 'madeira' : 'pedra', T, `A obra precisa de ${f.madeira ? 'madeira' : 'pedra'}. `); } return { w: [s.x, s.z + s.b + 0.4], t: f ? this.pode(id) ? 'Leve o material até o canteiro.' : 'Vá até o canteiro ver o que falta.' : id === 'poco' ? 'Vá até a marca no chão e cave.' : 'Material no lugar. Vá até lá e construa.' };
  },
  mao(k, T, pq) { // a árvore ou a pedra mais perto
    if (mode === 'phone') return Phone.cur ? null : { el: '#ph [data-a=close]', t: 'Feche o celular.' }; if (P.x > 45) return Guia.volta(''); if (P.veh) return { el: '#b-car', t: 'Saia do veículo.' }; const q = Ctx.k === 'poi' && /^z:/.test(Ctx.o.id) ? Ctx.o.id.slice(2) : '', fz = Lenha.FAZ[q]; if (q === 'lenha') return null; if ((fz ? !Mate.falta(fz) : (k === 'pedra' ? ['quebra', 'cata'] : ['corta', 'galho']).includes(q))) return { el: '#b-act', t: T + ' ' + Ctx.t + '.' }; const e = Lenha.perto(k); if (e) Lenha.nada(e); return e ? { w: [e[1], e[2] + 0.5], t: (pq || '') + (k !== 'pedra' ? 'Vá até uma árvore.' : e[6] !== undefined ? 'Vá até a pedra na beira do rio.' : 'Vá até uma pedra.') } : { t: k === 'pedra' ? 'As pedras acabaram. Amanhã o rio traz outras.' : 'Por hoje acabou. Amanhã tem mais.' };
  },
};
