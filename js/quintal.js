'use strict';
// ============================================================
// quintal.js — tudo na fazenda serve para alguma coisa (3.42): sentar, balançar, puxar água do poço, encher o regador, tocar o sino, guardar mais, espantar passarinho.
// S.qt = { a: litros guardados na caixa-d'água e nos barris, c: dia da última chuva contada, si: até que hora vale o toque do sino }. Tudo opcional.
// Peça nova entra em Quintal.USO: diz (o que ela faz, em uma frase) e, se dá para usar, t (o nome do botão), ic e f(u). vis: 1 vale também para quem visita.
// ============================================================
// o balanço em duas partes: a armação fica parada e cada assento vai e vem, pendurado na viga
model('balanco_b', g => { for (const x of [-0.85, 0.85]) for (const s of [-1, 1]) g.b(0.1, 2.05, 0.1, x, 0, s * 0.42, PAL.wood, { r: 0, rx: -s * 0.2 }); g.b(2, 0.12, 0.12, 0, 1.96, 0, PAL.woodD, { r: 0 }); });
for (const [n, c] of [['balanco_1', 0x3f86c9], ['balanco_2', 0xe5533f]]) model(n, g => { for (const q of [-0.17, 0.17]) g.b(0.03, 1.42, 0.03, q, -1.46, 0, 0xe8dcc0, { r: 0 }); g.b(0.44, 0.07, 0.26, 0, -1.52, 0, c, { r: 0 }); });
// o balde do poço e a corda dele
model('qt_balde', g => { g.c(0.15, 0.115, 0.2, 0, 0, 0, [0x7a4a26, 0xb07a44], { seg: 10 }); g.c(0.16, 0.16, 0.035, 0, 0.15, 0, 0x5b6270, { seg: 10 }); g.c(0.12, 0.12, 0.02, 0, 0.17, 0, 0x7cc4ea, { seg: 10 }); for (const s of [-1, 1]) g.b(0.02, 0.14, 0.02, s * 0.12, 0.18, 0, 0x5b6270, { r: 0, rz: s * 0.7 }); });
model('qt_corda', g => { g.b(0.035, 1, 0.035, 0, 0, 0, 0xe8dcc0, { r: 0 }); });
const Quintal = {
  L: [], N: null, s: null, sg: [], gp: null, bal: [], reg: 0, fo: 0, T: 0, j: null, pz: {},
  CAIXA: 1000, BARRIL: 100, BALDE: 50, REG: 12,
  d() { return S.qt || (S.qt = {}); }, agora: () => S.day * 24 + S.time, meu: () => !Visita.on && !Duo.socio(),
  // ---------- quantas peças de cada tipo existem ----------
  conta(id) { const D = Sitio.DE; if (this.N0 !== D || this.Nn !== D.length || this.Ns !== S) { this.N0 = D; this.Nn = D.length; this.Ns = S; this.N = {}; for (const e of D) this.N[e[0]] = (this.N[e[0]] || 0) + 1; this.fl = null; } return this.N[id] || 0; },
  // ---------- o que as peças rendem só de estar ali. Sempre a favor: nada piora para quem não tem ----------
  espaco() { return S ? Math.min(10, this.conta('caixote')) * 5 + Math.min(3, this.conta('carroca')) * 40 : 0; },
  racao() { return Math.min(0.15, this.conta('fardo') * 0.01 + this.conta('fardos') * 0.03); },
  FLOR: new Set(['vagonete', 'cavcard', 'vaso', 'flA', 'flR', 'flB', 'flM', 'girassois', 'hortensia', 'manaca']),
  flores() { this.conta('vaso'); if (this.fl === null) { const b = LOC.banca; let n = 0; if (Zero.tem('banca')) for (const e of Sitio.DE) if (this.FLOR.has(e[0]) && dist(e[1], e[2], b.x, b.z) < 7) n++; this.fl = Math.min(8, n); } return this.fl * 0.015; },
  guarda(p) { this.conta('vaso'); const G = this.N.g || (this.N.g = {}); if (G[p] === undefined) { const o = plotPos(p), cx = o.x + (o.r ? 3 : 4), cz = o.z + (o.r ? 4 : 3); G[p] = Sitio.DE.some(e => e[0] === 'espantalho' && Math.abs(e[1] - cx) < 10 && Math.abs(e[2] - cz) < 9) ? 1 : 0; } return G[p]; },
  sino() { return S.qt && S.qt.si > this.agora() ? 1.15 : 1; },
  leve() { return this.fo > this.agora() && this.fs === S ? 1.1 : 1; },
  // ---------- água ----------
  cap() { return (Zero.tem('caixadagua') ? this.CAIXA : 0) + Math.min(5, this.conta('barril')) * this.BARRIL; },
  agua() { return Math.min(this.cap(), (S.qt && S.qt.a) || 0); }, usou: () => (S.qt && S.qt.u) || 0,
  // o pinga-pinga e a casa baixam o nível da caixa ao longo do dia. O que já saiu dela continua contando na conta de hoje (S.qt.u)
  pinga(l) { const a = this.agua(), p = Math.min(a, l); if (!this.cap() || p <= 0 || !this.meu()) return; const d = this.d(); d.a = Math.round((a - p) * 10) / 10; d.u = Math.round(((d.u || 0) + p) * 10) / 10; },
  cs: 0, lt: 0, casa() { const dh = this.lS === S ? (S.time - this.lt + 24) % 24 : 0; this.lt = S.time; this.lS = S; if (dh > 15 || Cisterna.on() || !this.cap()) return; this.cs += dh * Cisterna.base() / 24; if (this.cs > 3) { const l = Math.floor(this.cs); this.cs -= l; this.pinga(l); } },
  guardaAgua(l) { const c = this.cap(), a = this.agua(), n = Math.min(l, c - a); if (n <= 0) return 0; this.d().a = Math.round(a + n); return n; },
  // quanto da conta de hoje a água guardada paga: até a metade com a caixa cheia, um pouco mais com barris
  poupa(v) { return cent(v * Math.min(0.75, 0.5 * (this.agua() + this.usou()) / this.CAIXA)); },
  paga(v) { const p = this.poupa(v); if (p > 0) this.d().a = 0; if (S.qt) delete S.qt.u; return p; },
  dia() { if (!this.meu() || !S.made) return; const v = Math.min(2, this.conta('catavento')); if (v && Zero.tem('poco')) this.guardaAgua(v * 300); },
  // ---------- regador cheio: as próximas regadas alcançam mais ----------
  rega() { if (this.reg <= 0) return false; this.reg--; return true; },
  enche() { this.reg = this.REG; P.body.do('enche', 'rega', 0.9); Gesto.depois(0.25, () => { Snd.play('agua'); spark(P.x + Math.sin(P.ry) * 0.5, 0.7, P.z + Math.cos(P.ry) * 0.5, [0xa8e0f4, 0xffffff], 6, { s: 0.7, up: 1.4, r: 0.05, l: 0.45 }); }); toast(`Regador cheio! As próximas ${this.REG} regadas molham mais longe.`); },
  // o galo aponta o vento, e o vento conta da chuva
  galo() { P.body.do('usa', '', 0.6); Snd.play('ui'); const a = S.rainNext, b = S.rain2; toast(a && b ? 'O galo virou para a serra: vem chuva amanhã e depois também.' : a ? 'O galo virou para a serra: amanhã chove. Depois, o sol volta.' : b ? 'Amanhã faz sol. A chuva chega depois de amanhã.' : 'O galo está sossegado: sol amanhã e depois também.'); },
  // ---------- o que cada peça faz ----------
  USO: {
    banco: { diz: 'Dá para sentar e descansar.', t: 'Sentar', ic: 'cadeira', vis: 1, as: [[-0.34, 0.04, 0.36, 0], [0.34, 0.04, 0.36, 0]] },
    tronco: { diz: 'Dá para sentar e descansar.', t: 'Sentar', ic: 'cadeira', vis: 1, as: [[-0.46, 0.16, 0.42, 0.32]] },
    mesa: { diz: 'Dá para sentar e descansar.', t: 'Sentar', ic: 'cadeira', vis: 1, as: [[-0.42, -0.62, 0.36, 0], [0.42, -0.62, 0.36, 0]] },
    guardasol: { diz: 'Sombra boa para descansar.', t: 'Descansar', ic: 'sol', vis: 1, as: [[-0.4, 0.8, 0.02, 0], [0.4, 0.8, 0.02, 0]] },
    balanco: { diz: 'Dá para balançar de verdade.', t: 'Balançar', ic: 'cadeira', vis: 1, bal: 1, as: [[-0.42, 0, 0.42, 0], [0.42, 0, 0.42, 0]] },
    balpneu: { diz: 'Dá para sentar no pneu.', t: 'Sentar', ic: 'cadeira', vis: 1, as: [[0, 0.06, 0.42, 0]] },
    fogueira: { diz: 'Dá para cozinhar nela.', t: 'Cozinhar', ic: 'panela', f: () => Coz.abre('rec') },
    espantalho: { diz: 'Perto da roça, a colheita às vezes vem em dobro.' },
    caixote: { diz: 'Guarda mais 5 produtos (até 10 caixotes).' },
    carroca: { diz: 'Guarda mais 40 produtos (até 3 carroças).' },
    fardo: { diz: 'A ração dos bichos sai 1% mais barata.' }, fardos: { diz: 'A ração dos bichos sai 3% mais barata.' },
    barril: { diz: 'Junta 60 litros quando chove e enche o regador.', t: 'Regador', ic: 'balde', on: () => Quintal.reg < Quintal.REG, f: () => Quintal.enche() },
    catavento: { diz: 'Com o poço, puxa água o dia inteiro (até 2).' },
    lago: { diz: 'Enche o regador na hora.', t: 'Regador', ic: 'balde', on: () => Quintal.reg < Quintal.REG, f: () => Quintal.enche() },
    fonte: { diz: 'Enche o regador, e na foto rende mais seguidores.', t: 'Regador', ic: 'balde', on: () => Quintal.reg < Quintal.REG, f: () => Quintal.enche(), foto: 1 },
    fontesab: { diz: 'Enche o regador, e na foto rende mais seguidores.', t: 'Regador', ic: 'balde', on: () => Quintal.reg < Quintal.REG, f: () => Quintal.enche(), foto: 1 },
    fontecris: { diz: 'Enche o regador, e na foto rende mais seguidores.', t: 'Regador', ic: 'balde', on: () => Quintal.reg < Quintal.REG, f: () => Quintal.enche(), foto: 1 },
    bancoferro: { diz: 'Dá para sentar e descansar.', t: 'Sentar', ic: 'cadeira', vis: 1, as: [[-0.34, 0.04, 0.36, 0], [0.34, 0.04, 0.36, 0]] },
    caramanch: { diz: 'Dá para descansar na sombra, e na foto rende mais seguidores.', t: 'Sentar', ic: 'cadeira', vis: 1, as: [[-0.6, -0.46, 0.36, 0], [0, -0.46, 0.36, 0], [0.6, -0.46, 0.36, 0]] },
    mesinhast: { diz: 'Quatro lugares para sentar e conversar.', t: 'Sentar', ic: 'cadeira', vis: 1, as: [[-1.62, 0.1, 0.36, Math.PI / 2], [-0.95, -0.64, 0.36, 0], [0.95, -0.64, 0.36, 0], [1.62, 0.1, 0.36, -Math.PI / 2]] },
    fornobar: { diz: 'Dá para cozinhar nele, ao ar livre.', t: 'Cozinhar', ic: 'panela', f: () => Coz.abre('rec') },
    galovento: { diz: 'Diz se vai chover amanhã e depois de amanhã.', t: 'Ver o tempo', ic: 'folha', f: u => Quintal.galo(u) },
    relpraca: { diz: 'Marca a hora do vale. Também ajuda na foto.', t: 'Que horas são', ic: 'relogio', f: () => sheetHora() },
    sinofaz: { diz: 'Um toque, e a equipe anda mais rápido por duas horas.', t: 'Tocar', ic: 'sino', f: u => Quintal.toque(u) },
    estrado: { diz: 'A van deixa as suas caixas aqui, e não mais na porteira.' },
    correio: { diz: 'As cartas chegam nela.' },
    tanqueg: { diz: 'Guarda combustível. Dá para encher ali mesmo.', t: () => Comb.falta() >= 10 ? 'Encher' : 'Tanque', ic: 'bomba', lon: 1.2, f: u => Comb.janela(u) },
    tanqueg2: { diz: 'Guarda mais combustível. Dá para encher ali mesmo.', t: () => Comb.falta() >= 10 ? 'Encher' : 'Tanque', ic: 'bomba', lon: 1.2, f: u => Comb.janela(u) },
    // peças da fazenda, e não de Arrumar
    'p:poco': { t: 'Puxar água', ic: 'balde', lon: 1.15, f: u => Quintal.puxa(u) },
    'p:caixadagua': { t: 'Água', ic: 'gota', lon: 1.15, f: () => Quintal.janela() },
    'p:fogo': { t: 'Cozinhar', ic: 'panela', f: () => Coz.abre('rec') },
    'p:toco': { t: 'Sentar', ic: 'cadeira', vis: 1, as: [[0, 0, 0.26, 0]] },
    'p:bancop': { t: 'Sentar', ic: 'cadeira', vis: 1, as: [[-0.34, 0.04, 0.36, 0], [0.34, 0.04, 0.36, 0]] },
  },
  DIZP: { poco: 'Dá água para o regador e para a caixa-d\'água.', caixadagua: 'Guarda água e paga parte da conta do mês.', garagem: 'Dá para entrar, lavar, pintar e melhorar os veículos.', fogo: 'Dá para cozinhar e sentar no toco.', praca: 'Dá para sentar no banco.', plantio: 'Mostra o que plantar em cada roça.' },
  FLORT: 'Perto da banca, chama mais fregueses.', FOTOT: 'Na foto do Prosa, rende 15% mais seguidores.', ALEGRA: 'Deixa a fazenda mais bonita e traz seguidores.',
  FOTO: new Set(['fontecris', 'caramanch', 'relpraca', 'arco', 'aboborao', 'estatua', 'coreto', 'arcoipe', 'fonte', 'fontesab', 'arvnatal', 'treno', 'arconatal', 'noivos', 'palco', 'arcobex', 'coelhop', 'mesabolo', 'cestao']),
  // enfeite bonito no meio da foto: 15% mais seguidores. Devolve o nome dele
  cenario() { if (Dentro.on || Visita.on) return ''; let b = '', bd = 5.2; for (const e of Sitio.DE) if (this.FOTO.has(e[0])) { const d = Math.hypot(e[1] - camX, (e[2] - camZ) * 1.25); if (d < bd) { bd = d; b = DECB[e[0]].nm; } } return b; },
  // uma frase para a barrinha de Arrumar e para a loja
  diz(id, p) { if (p) return id === 'garagem' && Gar.aberta() ? 'Protege os veículos. Dá para lavar e pintar ali mesmo.' : this.DIZP[id] || ''; const u = this.USO[id]; if (u && u.diz) return u.diz; if (this.FLOR.has(id)) return this.FLORT; if (this.FOTO.has(id)) return this.FOTOT; const d = DECB[id]; return !d || d.g === 'via' ? '' : d.o.luz || d.g === 'luz' ? 'Ilumina a noite e alegra a fazenda.' : this.ALEGRA; },
  // ---------- a lista de onde dá para usar alguma coisa ----------
  lista() {
    const L = [], poe = (id, u, x, z, hw, hh, ry, e) => L.push({ id, u, x, z, hw, hh, ry: ry || 0, e }); Sitio.DE.forEach((e, i) => {
      let u = this.USO[e[0]]; if (!(u && (u.f || u.as)) && this.FOTO.has(e[0])) u = this.pose; if (!u || !(u.f || u.as)) return; const d = DECB[e[0]], v = d.o.r && Math.abs(Math.sin(e[3])) > 0.7, w = d.w / 2 - 0.12, h = d.h / 2 - 0.12; poe(e[0], u, e[1], e[2], v ? h : w, v ? w : h, e[3], e); });
    const U = this.USO; if (Zero.tem('poco')) poe('p:poco', U['p:poco'], LOC.poco.x, LOC.poco.z, 0.62, 0.62); if (Zero.tem('caixadagua')) poe('p:caixadagua', U['p:caixadagua'], LOC.caixadagua.x, LOC.caixadagua.z, 0.62, 0.62);
    if (Livre.existe('fogo')) { const r = Sitio.dir('fogo'); for (const [n, x, z] of Livre.M.fogo) { const q = Sitio.pt('fogo', x, z); if (n === 'toco') { const c = Sitio.pt('fogo', 0, 0); poe('p:toco', U['p:toco'], q[0], q[1], 0.26, 0.26, Math.atan2(c[0] - q[0], c[1] - q[1])); } else poe('p:fogo', U['p:fogo'], q[0], q[1], 0.5, 0.5, r); } }
    if (Livre.existe('praca')) { const r = Sitio.dir('praca'); for (const [n, x, z, ry] of Livre.M.praca) if (n === 'banco') { const q = Sitio.pt('praca', x, z), a = r + ry, v = Math.abs(Math.sin(a)) > 0.7; poe('p:bancop', U['p:bancop'], q[0], q[1], v ? 0.25 : 0.62, v ? 0.62 : 0.25, a); } }
    this.L = L;
  },
  pose: { t: 'Foto', ic: 'camera', vis: 0, on: () => S.lv >= 3 && Prosa.modos().length > 0, f: u => { P.ry = 0; startPhoto(Prosa.modos()[0]); } },
  beira: (u, x, z) => Math.hypot(Math.max(0, Math.abs(x - u.x) - u.hw), Math.max(0, Math.abs(z - u.z) - u.hh)),
  serve(u) { return !(u.u.on && !u.u.on()) && (!Visita.on || u.u.vis); },
  perto() { let b = null, bd = 9; for (const u of this.L) { const d = this.beira(u, P.x, P.z); if (d < (u.u.lon || 0.85) && d < bd && this.serve(u)) { bd = d; b = u; } } if (b) b.d = bd; return b; },
  ctx() {
    if (this.s) return { k: 'poi', o: { id: 'q:levanta', x: P.x, z: P.z, f: () => this.levanta() }, t: this.s.bal ? 'Descer' : 'Levantar', ic: 'cima' }; if (Dentro.on || P.x > 45 || mode !== 'play') return null; const u = this.perto(); if (!u) return null;
    return { k: 'poi', o: { id: 'q:' + u.id, x: u.x, z: u.z, r: 1, f: () => this.usa(u) }, t: typeof u.u.t === 'function' ? u.u.t(u) : u.u.t, ic: u.u.ic, d: u.d };
  },
  // entre um carro, uma árvore e uma peça, vale o que está mais perto
  antes(x, z, folga) { const u = this.L.length && !this.s && !Dentro.on ? this.perto() : null; return !!u && u.d + 0.1 < dist(P.x, P.z, x, z) - folga; },
  usa(u) { if (u.u.as) this.senta(u); else { if (u.id !== 'p:poco') P.ry = Math.atan2(u.x - P.x, u.z - P.z); u.u.f(u); } },
  // toque direto na peça: a pessoa vai até lá e usa
  tocaMundo(at) {
    let b = null, bd = 0.32; for (const u of this.L) { if (!this.serve(u)) continue; for (const h of u.id === 'p:caixadagua' ? [0.4, 1.2, 2.2] : [0.1, 0.6]) { const q = at(h), d = this.beira(u, q[0], q[1]); if (d < bd) { bd = d; b = u; } } } if (!b) return false;
    if (this.beira(b, P.x, P.z) < (b.u.lon || 0.85)) this.usa(b); else goTo(b.x, b.z, Math.max(b.hw, b.hh) + 0.62, () => { if (this.beira(b, P.x, P.z) < 1.5) this.usa(b); }); return true;
  },
  // ---------- sentar e balançar ----------
  livreA(u, i) { if (!Vivo.on) return true; const q = this.lugar(u, u.u.as[i]); for (const k in Vivo.on.G) { const g = Vivo.on.G[k]; if (g.vis && dist(g.x, g.z, q[0], q[1]) < 0.45) return false; } return true; },
  lugar(u, a) { const c = Math.cos(u.ry), s = Math.sin(u.ry); return [u.x + a[0] * c + a[1] * s, u.z - a[0] * s + a[1] * c]; },
  senta(u) {
    const A = u.u.as; let b = -1, bd = 1e9; A.forEach((a, i) => { const q = this.lugar(u, a), d = dist(P.x, P.z, q[0], q[1]); if (d < bd && this.livreA(u, i)) { bd = d; b = i; } }); if (b < 0) { toast('Este lugar já tem gente.'); return; } stopAll(); const a = A[b], q = this.lugar(u, a);
    this.s = { x: q[0], z: q[1], y: a[2], ry: u.ry + a[3], t: 0, bal: u.u.bal ? this.bal.find(m => m.e === u.e && m.i === b) || null : null, de: [P.x, P.z] }; P.body.sit = true; P.body.g.rotation.order = 'YXZ'; Snd.play(u.u.bal ? 'passo' : 'fecha'); buzz(8); this.prende(0);
  },
  levanta() { const s = this.s; if (!s) return; this.s = null; const g = P.body.g; P.body.sit = false; P.body.body.position.y = 0; g.rotation.set(0, P.ry, 0, 'XYZ'); if (s.bal) s.bal.v = s.a || 0; g.position.set(P.x, 0, P.z); Snd.play('passo'); },
  prende(dt) {
    const s = this.s; if (!s) return false; if (Dentro.on || P.veh || mode === 'obra' || (s.t > 0.3 && (inp.m > 0.4 || P.path))) { this.levanta(); return false; }
    s.t += dt; const g = P.body.g; let y = s.y, x = s.x, z = s.z, a = 0; if (s.bal) { a = Math.sin(s.t * 2.45) * Math.min(0.62, s.t * 0.13); s.a = a; const R = 1.5; s.bal.m.rotation.x = -a; y += R * (1 - Math.cos(a)); x += Math.sin(s.ry) * Math.sin(a) * R; z += Math.cos(s.ry) * Math.sin(a) * R; }
    P.ry = s.ry; g.position.set(x, y, z); g.rotation.y = P.body.ry = s.ry; g.rotation.x = -a * 0.7; P.body.anim(dt, 0); if (s.bal) { const l = P.body, k = Math.cos(s.t * 2.45); l.lL.rotation.x = l.lR.rotation.x = -1.2 - k * 0.35; }
    if (s.t > 4 && !s.ok) { s.ok = 1; P.body.sente('feliz', 2.5); if (this.fo < this.agora() + 1) toast(s.bal ? 'Que delícia! Agora o passo fica mais leve por quatro horas.' : 'Descanso bom. Agora o passo fica mais leve por quatro horas.'); this.fo = this.agora() + 4; this.fs = S; stat('descansou', 1); }
    return true;
  },
  // ---------- o sino ----------
  toque(u) { const d = this.d(), ja = this.sino() > 1; Snd.play('sino'); buzz([20, 40, 20]); P.body.do('mao', '', 0.6); spark(u.x, 1.5, u.z, [0xffe27a, 0xffffff], 6, { s: 1.2, up: 1.4, r: 0.05, l: 0.5 }); if (ja) return; d.si = this.agora() + 2; toast(S.staff.length ? 'A equipe ouviu! Todo mundo anda mais rápido por duas horas.' : 'O sino ecoou pelo vale inteiro.'); saveLocal(); },
  // ---------- o poço: um toque, e a pessoa segue puxando balde por balde ----------
  puxa(u) {
    const c = this.cap(), a = this.agua(); if (c && a >= c && this.reg >= this.REG) { toast(`Está tudo cheio: ${fmt(c)} litros guardados.`); return; }
    const lado = P.x < u.x ? -1 : 1, X = u.x + lado * 0.05, Z = u.z + 1.08, ir = () => { P.ry = Math.PI; Lenha.J = { k: 'agua', ic: 'balde', tt: 'Parar', pare: 1, t: 0, n: 0, l: 0, u, o: (J, dt) => this.balde(J, dt), fim: () => this.solta() }; };
    if (dist(P.x, P.z, X, Z) < 0.35 || blocked(X, Z, 0.27)) ir(); else if (!goTo(X, Z, 0.4, ir)) ir();
  },
  balde(J, dt) {
    if (!this.j) { const g = new THREE.Group(), b = mesh(geo('qt_balde'), MAT.std), c = mesh(geo('qt_corda'), MAT.std, false); g.add(b, c); scene.add(g); this.j = { g, b, c }; } const D = 1.35, a = J.t; J.t += dt; const u = J.u, k = J.t / D; if (Math.abs(P.x - u.x) < 1.4) P.ry = Math.atan2(u.x - P.x, u.z - P.z - 0.4);
    const y = k < 0.34 ? lerp(1.28, 0.42, k / 0.34) : k < 0.44 ? 0.42 : k < 0.86 ? lerp(0.42, 1.28, smooth(0, 1, (k - 0.44) / 0.42)) : 1.28; this.j.g.position.set(u.x, 0, u.z + 0.12); this.j.b.position.y = y; this.j.c.position.y = y + 0.24; this.j.c.scale.y = Math.max(0.05, 1.86 - y - 0.24);
    if (!a) P.body.do('fole', '', D); if (a < D * 0.36 && J.t >= D * 0.36) { Som.perto('agua', u.x, u.z, 9, 0.55); spark(u.x, 0.64, u.z + 0.1, [0xa8e0f4, 0xffffff], 5, { s: 0.7, up: 1.3, r: 0.05, l: 0.4 }); }
    if (J.t < D) return; J.t = 0; J.n++; buzz(8); if (this.reg < this.REG) { this.reg = this.REG; if (J.n === 1) J.rg = 1; } const n = this.guardaAgua(this.BALDE), c = this.cap(); J.l += n; stat('baldes', 1); if (n) floatText(u.x + 0.5, 2, u.z, `+${n} L`, ''); if (!c || this.agua() >= c) { Lenha.para(); Snd.play('plim'); }
  },
  solta() { const j = this.j, c = this.cap(); if (j) { scene.remove(j.g); this.j = null; } if (this.reg >= this.REG && !c) toast(`Regador cheio! As próximas ${this.REG} regadas molham mais longe.`); else if (c) toast(this.agua() >= c ? `Tudo cheio: ${fmt(c)} litros. Isso paga uma parte da conta de água de hoje.` : `${fmt(this.agua())} de ${fmt(c)} litros guardados, e o regador cheio.`); saveLocal(); },
  // ---------- a caixa-d'água ----------
  janela() {
    const c = this.cap(), a = Math.round(this.agua()), v = Mes.custos().agua, p = this.poupa(v), cv = Math.min(2, this.conta('catavento')), br = Math.min(5, this.conta('barril')), li = (ic, t) => `<li>${svg(ic)}<span>${t}</span></li>`;
    sheet(`<div class="gfo qtj"><div class="gfi"><img alt="" src="${icon('m:caixadagua')}">${this.barra(a / c)}</div><div><h2>${fmt(a)} de ${fmt(c)} litros</h2><p>${v > 0 ? a > 0 || this.usou() > 0 ? `A água de hoje custa ${rs(v)}. A da caixa paga ${rs(p)}.` : `A água de hoje custa ${rs(v)}. Com a caixa cheia, a fazenda paga ${rs(cent(v * Math.min(0.75, 0.5 * c / this.CAIXA)))} a menos.` : 'Água guardada diminui a conta do fim do dia.'}</p><ul class="qtl">${li('balde', 'No poço, cada balde traz 50 litros')}${li('gira', cv ? `O cata-vento puxa ${cv * 300} litros por dia` : 'Um cata-vento puxa 300 litros por dia')}${li('chuva', br ? `Na chuva, ${br > 1 ? br + ' barris juntam' : 'o barril junta'} ${br * 60} litros` : 'Um barril junta 60 litros quando chove')}</ul><div class="two">${a >= c ? '' : '<button class="btn go" data-s="poco">Ir ao poço</button>'}<button class="btn" data-s="rega" ${this.reg >= this.REG || a < 20 ? 'disabled' : ''}>Encher o regador</button><button class="btn" data-s="x">Fechar</button></div></div></div>`, { c: 'gfs', f: k => { closeSheet(); if (k === 'poco') { const u = this.L.find(q => q.id === 'p:poco'); if (u) this.puxa(u); else toast('Falta construir o poço.'); } else if (k === 'rega') { this.d().a = Math.max(0, this.agua() - 20); this.enche(); } } });
  },
  barra(g) { return `<i class="gmd gr ag" role="img" aria-label="Água: ${Math.round(g * 100)}%"><u style="width:${Math.round(g * 100)}%"></u></i>`; },
  // ---------- visores: o tanque e a caixa mostram quanto têm ----------
  some() { for (const q of this.sg) { scene.remove(q.m); q.m.geometry.dispose(); q.m.material.map.dispose(); q.m.material.dispose(); } this.sg = []; },
  poe(W, H, x, y, z, f, v) { const m = signMesh(W, H, c => f(c, W, H, 0)); m.position.set(x, y, z); scene.add(m); pinSign(m); this.sg.push({ m, W, H, f, v, k: '' }); },
  monta() {
    if (!scene || !World.scene) return; this.some(); this.N0 = null; this.lista(); if (!S) return;
    Sitio.DE.forEach((e, i) => { const d = DECB[e[0]]; if (Sitio.noAr(i) || !d || !d.o.tq) return; const g = d.o.tq > 1000, v = Math.abs(Math.sin(e[3])) > 0.7, r = g ? 0.95 : 0.56, l = g ? 3.4 : 2, y = g ? 1.32 : 0.86; this.poe(g ? 34 : 28, 13, e[1], y, e[2] + (v ? l / 2 + 0.16 : r + 0.08), Comb.visor, () => Comb.nivel() / Math.max(1, Comb.cap()) * d.o.tq); });
    if (!Sitio.noAr('caixadagua') && Zero.tem('caixadagua')) this.poe(18, 8, LOC.caixadagua.x, 2.28, LOC.caixadagua.z + 0.66, this.visor, () => this.agua() / this.cap() * 1000); this.pinta();
  },
  visor(c, W, H, l) { pxPlate(c, W, H, '#1c3a55', '#12283c', '', ''); const n = Math.round((W - 4) * Math.min(1, l / 1000)); if (n) { c.fillStyle = '#4fb0ea'; c.fillRect(2, 2, n, H - 4); c.fillStyle = '#b8e6ff'; c.fillRect(2, 2, n, 1); } },
  pinta() { for (const q of this.sg) { const l = q.v(), k = Math.round(l) + ''; if (q.k === k) continue; q.k = k; const t = q.m.material.map, c = t.image.getContext('2d'); c.clearRect(0, 0, q.W, q.H); q.f(c, q.W, q.H, l); t.needsUpdate = true; } },
  // ---------- a cada quadro ----------
  passo(dt) {
    for (const b of this.bal) if (!(this.s && this.s.bal === b) && b.v !== undefined) { b.t = (b.t || 0) + dt; const a = b.v * Math.exp(-b.t * 0.9); b.m.rotation.x = -a * Math.cos(b.t * 2.45); if (Math.abs(a) < 0.01) { b.m.rotation.x = 0; b.v = undefined; b.t = 0; } }
    if ((this.T -= dt) > 0) return; this.T = 0.12; if (S.made) this.casa(); if (S.rain > 0.2 && this.meu() && !Avo.on && !Cap.on) { const d = this.d(); if (d.c !== S.day) { const n = Math.min(5, this.conta('barril')); d.c = S.day; if (n) this.guardaAgua(n * 60); } } this.pinta();
  },
  poeBal(g, e) { for (const [i, x] of [[0, -0.42], [1, 0.42]]) { const h = new THREE.Group(), m = mesh(geo('balanco_' + (i + 1)), MAT.std), c = Math.cos(e[3]), s = Math.sin(e[3]), k = e[4] || 1; h.position.set(e[1] + x * k * c, 2.02 * k, e[2] - x * k * s); h.rotation.y = e[3]; h.scale.setScalar(k); h.add(m); h.fixa = 1; g.add(h); this.bal.push({ m, e, i }); } },
  // o que vem de fora: só números de verdade
  limpa(q) { if (!q || typeof q !== 'object' || Array.isArray(q)) return undefined; const o = {}; if (Number.isFinite(q.a)) o.a = clamp(Math.round(q.a), 0, 2000); if (Number.isFinite(q.u)) o.u = clamp(Math.round(q.u), 0, 1e5); for (const k of ['c', 'si']) if (Number.isFinite(q[k])) o[k] = q[k]; return o; },
};
// a cada vez que o terreno é montado, a lista e os visores são refeitos
{ const m0 = Sitio.monta; Sitio.monta = function (so) { if (!so || so.includes('d')) { Quintal.bal = []; if (Quintal.s) Quintal.levanta(); } m0.call(this, so); if (!so || so.includes('d') || so.includes('f')) Quintal.monta(); }; }
Ev.on('day', () => Quintal.dia());
