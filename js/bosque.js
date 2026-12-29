'use strict';
// ============================================================
// bosque.js — o Bosque de Corte e a turma do Rancho do Lenhador
// O bosque tem doze covas: seis no começo e mais três a cada etapa do rancho. Eucalipto cresce em um dia; com o mateiro, um pouco antes.
// A turma trabalha de verdade: corta, traz a tora no ombro, serra e replanta. O que ela faz vai para a mesma pilha da pessoa.
// S.len.t = crescimento de cada cova (-1 toco, 0 vazia, 1 pronta) · S.len.d = até quando o crescimento já foi contado
// S.len.c = madeira cortada pela turma que ainda não chegou à pilha
// ============================================================
const Bosque = {
  g: null, k: '', m: [], c: [], L: [], cv: [], t: 0, COV: [], RITMO: 1,
  tem: () => Oficio.tem('bosque'), n: () => 3 + Lenhador.n() * 3, aberta: i => Bosque.COV[i][2] < Bosque.n(), pt(i) { return Sitio.pt('bosque', this.COV[i][0], this.COV[i][1]); },
  T() { const d = Lenhador.d(); if (!d.t || d.t.length !== 12) d.t = Array.from({ length: 12 }, (_, i) => d.t && d.t[i] || 0); return d.t; },
  fase: v => v < 0 ? 'toco_e' : v === 0 ? 'euc_cova' : v < 0.34 ? 'euc_1' : v < 0.68 ? 'euc_2' : v < 1 ? 'euc_3' : 'eucal',
  prontas() { return this.tem() ? this.T().filter((v, i) => v >= 1 && this.aberta(i)).length : 0; }, vazias() { return this.tem() ? this.T().filter((v, i) => v <= 0 && this.aberta(i)).length : 0; },
  some() { if (this.g) scene.remove(this.g); for (const c of this.c) delCol(c); this.g = null; this.m = []; this.c = []; this.L = []; this.cv = []; },
  monta() {
    if (!scene || !World.scene) return; const on = !!S && Livre.existe('bosque'), k = on ? Sitio.onde('bosque').join() + '|' + this.n() : ''; if (this.k === k) return; this.k = k; this.some(); if (!on) return; this.g = new THREE.Group(); scene.add(this.g); for (let i = 0; i < 12; i++) if (this.aberta(i)) this.poe(i);
  },
  // desenha uma cova do jeito que ela está e põe na lista de cortar ou na de plantar
  poe(i) {
    const v = this.T()[i], f = this.fase(v), [x, z] = this.pt(i), r = i * 2.4; let m = this.m[i]; if (!m) { m = this.m[i] = mesh(geo(f), MAT.std); m.position.set(x, 0, z); m.rotation.y = r; this.g.add(m); } else if (m.geometry !== geo(f)) m.geometry = geo(f); m.userData.f = f; m.visible = true; m.scale.setScalar(v >= 1 ? 0.94 + (i % 3) * 0.05 : 1);
    this.L = this.L.filter(e => e.bq !== i); this.cv = this.cv.filter(e => e.bq !== i); if (this.c[i]) { delCol(this.c[i]); this.c[i] = null; } if (v >= 1) { const e = ['eucal', x, z, r, 0.94 + (i % 3) * 0.05, 0]; e.bq = i; this.L.push(e); this.c[i] = addCol(x, z, 0.2); } else if (v <= 0) { const e = ['euc_cova', x, z, r, 1, 0]; e.bq = i; e.cv = 1; this.cv.push(e); }
  },
  mostra(e, on) { if (this.m[e.bq]) { this.m[e.bq].visible = !!on; if (on) this.poe(e.bq); } },
  cortou(i) { this.T()[i] = -1; if (this.g) this.poe(i); }, nasce(i) { this.T()[i] = 0.001; if (this.g) this.poe(i); stat('mudas', 1); },
  cuida: () => staffN('muda') > 0 && Autom.liga('replanta'),
  cresce(dd) { const T = this.T(), v = dd / (this.cuida() ? 0.75 : 1); let n = 0; for (let i = 0; i < 12; i++) if (T[i] > 0 && T[i] < 1 && this.aberta(i)) { T[i] = Math.min(1, T[i] + v); if (T[i] >= 1) n++; if (this.g && this.m[i] && this.m[i].userData.f !== this.fase(T[i])) { this.poe(i); if (Lenhador.perto(...this.pt(i)) > 0.2) { const [x, z] = this.pt(i); spark(x, 0.7, z, [0xbfe88a, 0xf2ffd0], 7, { s: 0.9, up: 1.4, r: 0.08, g: 0.6, l: 0.9 }); } } } return n; },
  passo(dt) { if ((this.t -= dt) > 0) return; this.t = 0.8; this.monta(); if (!this.tem() || Visita.on) return; const d = Lenhador.d(), h = Lenha.hoje(), q = d.d === undefined ? 0 : h - d.d; if (q === 0) { d.d = h; return; } if (q < 0 || q > 0.004) { d.d = h; if (q > 0) this.cresce(q); } },
  // ---------- plantar: um toque, e a pessoa segue de cova em cova ----------
  planta(e) { const x = e[1], z = e[2]; Lenha.J = { k: 'planta', ic: 'eucalipto', tt: 'Plantando', pare: 1, t: 0, p: 0, e, o: (J, dt) => this.mao(J, dt, x, z) }; },
  mao(J, dt, x, z) {
    J.t += dt; P.ry += angTo(P.ry, Math.atan2(x - P.x, z - P.z)) * Math.min(1, dt * 10); const T = this.T(), i = J.e.bq; if (!this.tem() || (J.p < 3 && T[i] > 0)) { Lenha.para(); return; }
    if (J.p === 0) { J.p = 1; P.body.do('usa', 'enxada', 0.4); Gesto.depois(0.17, () => this.terra(x, z, 1)); } else if (J.p === 1 && J.t > 0.46) { J.p = 2; P.body.do('semeia', 'semente', 0.36); } else if (J.p === 2 && J.t > 0.72) { J.p = 3; this.nasce(i); Snd.play('planta'); buzz(8); spark(x, 0.3, z, [0x8fd05a, 0xd6f5a0], 8, { s: 1.1, up: 1.5, r: 0.07, l: 0.7 }); addXp(1); } else if (J.p === 3 && J.t > 0.86) { Lenha.J = null; saveLocal(); this.segue('cv'); }
  },
  terra(x, z, v) { if (v > 0) Snd.play('terra'); spark(x, 0.12, z, [0x7a4a2c, 0x9a6440, 0x5d3520], 8, { s: 1.5, up: 1.9, r: 0.085, l: 0.6 }); },
  // o próximo do mesmo trabalho, se a pessoa não saiu andando
  segue(k) { if (Lenha.J || Lenha.q || P.path || inp.m > 0.2 || mode !== 'play' || P.veh || Dentro.on) return; const L = this[k].filter(e => !Turma.dela(e)).sort((a, b) => dist(P.x, P.z, a[1], a[2]) - dist(P.x, P.z, b[1], b[2])); for (const e of L.slice(0, 4)) if (Lenha.vai(e)) return; if (k === 'cv' && !L.length) toast(this.prontas() ? 'Bosque plantado!' : 'Bosque plantado! Amanhã já dá para cortar.'); },
  vai() { if (Phone.on) Phone.close(true); if (!this.tem()) { Zero.abre('bosque'); return; } if (P.veh || P.x > CID + 30 || Dentro.on || Visita.on) { goPlace('bosque'); return; } const L = this.prontas() && Lenha.tem('machado') ? this.L : this.cv.length ? this.cv : this.L, e = L.slice().sort((a, b) => dist(P.x, P.z, a[1], a[2]) - dist(P.x, P.z, b[1], b[2]))[0]; if (e && Lenha.vai(e)) return; const q = Sitio.pt('bosque', 0, 2.3); goTo(q[0], q[1], 0.6); },
  linha() {
    const T = this.T().filter((v, i) => this.aberta(i)), a = T.filter(v => v >= 1).length, c = T.filter(v => v > 0 && v < 1).length, z = T.length - a - c, P2 = [a && `${a} ${a > 1 ? 'prontos' : 'pronto'}`, c && `${c} crescendo`, z && `${z} ${z > 1 ? 'covas vazias' : 'cova vazia'}`].filter(Boolean).join(', ');
    return `<button class="cub lnb" data-s="bosque">${img('m:i_eucal')}<span><b>Bosque de Corte</b><small>${P2[0].toUpperCase() + P2.slice(1)}.</small></span>${svg('seta')}</button>`;
  },
};
// covas na ordem em que abrem: seis alternadas, depois três e mais três
for (const [r, c, o] of [[0, 0, 0], [0, 2, 1], [1, 1, 2], [1, 3, 3], [2, 0, 4], [2, 2, 5], [0, 1, 6], [1, 2, 7], [2, 3, 8], [0, 3, 9], [1, 0, 10], [2, 1, 11]]) Bosque.COV[r * 4 + c] = [-2.25 + c * 1.5, -2.2 + r * 1.6, o];
// ============================================================
// a turma
// ============================================================
STAFF.push(
  { id: 'lenha', nm: 'Biu', job: 'Lenhador', w: 240, lv: 7, vg: [9, 13], more: [['Valdir', 3, 1, 0]], ds: 'Corta o que estiver pronto no bosque e traz as toras até o rancho.', look: { skin: 2, hair: 0, hc: 0, barba: 1, hat: 'palha', top: 'xadrez', bottom: 'jeans', shoes: 'botina', face: 'nada' } },
  { id: 'serra', nm: 'Jandira', job: 'Serradora', w: 280, lv: 7, vg: [10, 14], more: [['Creusa', 2, 5, 1]], ds: 'Serra a madeira e empilha as tábuas.', look: { skin: 4, hair: 2, hc: 0, cil: 1, hat: 'bandana', top: 'macacao', bottom: 'jeans', shoes: 'botina', face: 'nada' } },
  { id: 'muda', nm: 'Damião', job: 'Mateiro', w: 180, lv: 7, vg: [11], more: [], ds: 'Planta as covas vazias e cuida das mudas. Com ele, o bosque cresce mais rápido.', look: { skin: 3, hair: 4, hc: 0, hat: 'boiadeiro', top: 'basicaVerde', bottom: 'bege', shoes: 'galocha', face: 'nada' } });
STAFF.slice(-3).forEach(s => { STAFF_BY[s.id] = s; s.max = 1 + s.more.length; });
AUT.splice(2, 0, ['Rancho do Lenhador', [{ k: 'corta', s: 'lenha', t: 'Cortar o bosque', x: 'Derruba os eucaliptos prontos e leva a madeira para a pilha.' }, { k: 'arvfaz', s: 'lenha', t: 'Cortar as árvores da fazenda', x: 'Quando o bosque não tem nada pronto. Ipê, mangueira, araucária e o que você plantou ninguém corta.', z: 1 }, { k: 'serra', s: 'serra', t: 'Serrar tábuas', x: 'Serra o que passar da madeira que você quer guardar.' }, { k: 'vtab', s: 'serra', t: 'Vender tábuas', x: 'No fim da tarde, manda para a cidade o que passar de 100 tábuas.', z: 1 }, { k: 'replanta', s: 'muda', t: 'Plantar e cuidar do bosque', x: 'Planta as covas vazias e rega as mudas.' }]]);
for (const a of AUT[2][1]) AUTB[a.k] = a;
const Turma = {
  R: { lenha: 'lenhador', serra: 'lenhador', muda: 'bosque' }, CAPM: [0, 150, 400, 1000], t: 0,
  // o que a pessoa ou um colega já está fazendo
  dela: e => !!(Lenha.J && Lenha.J.e === e || Lenha.q && Lenha.q.e === e) || Object.values(Crew).some(c => c.j && c.j.e === e),
  noite: () => S.time > 21 || S.time < 5.5, guarda: () => Lenhador.reserva() + Canteiro.lista().reduce((a, id) => { const f = Canteiro.falta(id); return a + (f && f.madeira || 0); }, 0),
  solta(c) { if (c.sr) { c.sr = 0; c.b.act = 0; c.b.hold(''); } }, livra(c) { this.solta(c); const j = c.j; c.j = null; if (j && j.q && !j.q.caiu) { scene.remove(j.q.g); Lenha.troca(j.q.e); } if (c.cg) { c.cg = 0; c.b.leva(null); } },
  larga() { for (const k in Crew) if (this.R[Crew[k].k]) { const c = Crew[k], j = c.j; if (j && j.k === 'leva') this.chega(c, 1); this.livra(c); } },
  gente(s, n, c, dt) {
    const ok = Lenhador.tem('lenhador'); if (!ok) { this.livra(c); if (c.ca) { c.ca = 0; c.b.g.visible = true; } const q = c.lg || (c.lg = Sitio.perto(...Sitio.pt('celeiro', -3 - n, 5.4))); crewGo(c, q[0], q[1], dt, 0.4); return; } c.lg = null;
    if (this.noite() && !(c.j && c.j.k !== 'vai')) { this.livra(c); if (c.ca) return; const q = Lenhador.pt(-1.86, 1.1); if (dist(c.x, c.z, q[0], q[1]) < 0.5) { c.ca = 1; c.b.g.visible = false; } else crewGo(c, q[0], q[1], dt, 0.3); return; }
    if (c.ca) { c.ca = 0; c.b.g.visible = true; [c.x, c.z] = Lenhador.pt(-1.86, 1.1); c.pt = null; c.cd = n * 0.9 + (s.id === 'serra' ? 0.5 : s.id === 'muda' ? 1.4 : 0); return; } this[s.id](n, c, dt);
  },
  // sem serviço, cada um tem o seu canto na frente do rancho
  espera(c, x, z, dt, id) { const q = Sitio.pt(id || 'lenhador', x, z); this.solta(c); if (dist(c.x, c.z, q[0], q[1]) > 0.45) crewGo(c, q[0], q[1], dt, 0.35); else { c.ry += angTo(c.ry, dist(P.x, P.z, c.x, c.z) < 3 ? Math.atan2(P.x - c.x, P.z - c.z) : 0) * Math.min(1, dt * 5); } },
  // ---------- cortar ----------
  escolhe(c) {
    let b = null, bd = 1e9; const ve = (L, f) => { for (const e of L) { if (e[1] > 44 || (f && !f(e)) || this.dela(e)) continue; const d = dist(c.x, c.z, e[1], e[2]); if (d < bd) { bd = d; b = e; } } }; ve(Bosque.L); if (!b && Autom.liga('arvfaz') && (c.ta = (c.ta || 0) - 1) <= 0) { ve(Sitio.DE, e => Lenha.corta(e) && !Lenha.fase(e) && !(c.nao && c.nao.has(e))); if (!b) c.ta = 6; } return b;
  },
  lenha(n, c, dt) {
    const j = c.j; if (j && j.k === 'leva') { const q = Lenhador.pt(-0.75 + n * 0.55, 2.3); if (dist(c.x, c.z, q[0], q[1]) > 0.6 && (j.t += dt) < 30) { if (c.b.act <= 0.1 || c.b.actK !== 'ombro') c.b.do('ombro', '', 9); crewGo(c, q[0], q[1], dt * 0.82, 0.4); return; } this.chega(c); return; }
    if (j && j.k === 'cai') { if ((j.t += dt) > 6) c.j = null; return; } const cheio = Mate.n('madeira') >= this.CAPM[Lenhador.n()];
    if (j) { const e = j.e; if (e.bq !== undefined ? Bosque.T()[e.bq] < 1 || !Bosque.L.includes(e) : !Sitio.DE.includes(e) || Lenha.fase(e)) { this.livra(c); return; }
      if (j.k === 'vai') { if (dist(c.x, c.z, j.x, j.z) > 0.3) { if ((j.t += dt) > 26) { (c.nao || (c.nao = new Set())).add(e); c.j = null; return; } crewGo(c, j.x, j.z, dt, 0.22); return; } j.k = 'corta'; j.n = 6; c.pt = null; }
      c.ry = Math.atan2(e[1] - c.x, e[2] - c.z); if (!j.q) j.q = Lenha.solto(e); if (Lenha.J && Lenha.J.e === e) { this.livra(c); return; } c.b.do('machada', 'machado', 0.46); c.cd = 0.78; Gesto.depois(0.2, () => { if (c.j === j) this.bate(c, j); }); return; }
    if (!Autom.liga('corta') || cheio || (c.pr = (c.pr || 0) - dt) > 0) { this.espera(c, -2.55 + n * 0.75, 1.95, dt); return; } const e = this.escolhe(c); if (!e) { c.pr = 1.2; this.espera(c, -2.55 + n * 0.75, 1.95, dt); return; } const l = Lenha.lado(e, c); if (!l) { c.pr = 1; (c.nao || (c.nao = new Set())).add(e); return; } c.pt = null; c.j = { k: 'vai', e, x: l[0], z: l[1], t: 0 };
  },
  bate(c, j) {
    const e = j.e, q = j.q, v = Lenhador.perto(e[1], e[2]); if (!q) return; const ux = e[1] - c.x, uz = e[2] - c.z, d = Math.hypot(ux, uz) || 1; q.b = 1; q.dx = ux / d; q.dz = uz / d; if (v > 0.35) Snd.play('machada'); if (v > 0) { spark(e[1] - q.dx * 0.24, 0.55, e[2] - q.dz * 0.24, [0xf0cd92, 0xd9a462, 0xfff0cc], 5, { s: 1.8, up: 2, r: 0.06, l: 0.5 }); spark(e[1], 2.4 * e[4], e[2], Lenha.FOL[e[0]], 3, { s: 0.7, up: 0.3, r: 0.085, g: 1.6, l: 1.2, w: 1.7 }); }
    if (--j.n > 0) return; const n = Lenha.CAI[e[0]][1], D = Lenhador.d(); D.c = (D.c || 0) + n; stat('turma', 1); c.j = { k: 'cai', t: 0 }; const eu = c.j; q.longe = v < 0.35; Lenha.tomba(q, (x, z) => { if (c.j !== eu) return; c.j = { k: 'leva', n, t: 0 }; c.cd = 0.5; c.b.do('colhe', '', 0.42); Gesto.depois(0.3, () => { if (!c.j || c.j.k !== 'leva') return; const m = mesh(geo('len_leva'), MAT.std, false); c.b.leva(m); m.position.set(-0.27, 0.98, 0.06); c.cg = 1; }); });
  },
  chega(c, seco) { // a tora chegou à pilha
    const n = c.j.n, D = Lenhador.d(), [x, z] = Lenhador.pt(-0.62, 1.55); c.j = null; if (c.cg) { c.cg = 0; c.b.leva(null); } c.b.act = 0; c.b.hold(''); D.c = Math.max(0, (D.c || 0) - n); Mate.poe('madeira', n); if (seco) return; c.b.do('colhe', '', 0.4); c.cd = 0.5; Lenhador.T = 0; if (Lenhador.perto(x, z) > 0) { for (let i = 0; i < 2; i++) flyItem('madeira', c.x, 1.1, c.z, () => [x, 0.4, z]); if (Lenhador.perto(x, z) > 0.4) Snd.play('caixa'); spark(x, 0.3, z, 0xe6d3ac, 4, { s: 0.8, up: 0.5, r: 0.16, grow: 1.6, g: 0.3, l: 0.6 }); }
  },
  // ---------- serrar ----------
  serra(n, c, dt) {
    const l = n ? 0 : 1, m = Mate.n('madeira'), e = Lenhador.e(), pode = Autom.liga('serra') && Mate.n('tabua') < e.cap && (m > this.guarda() || (Lenhador.pr > 0 && m > 0)) && !(l === 0 && Lenha.J && Lenha.J.k === 'serra'); if (!pode) { this.espera(c, 0.1 + n * 0.75, 2.2, dt); return; }
    const q = Lenhador.banco(l), d = dist(c.x, c.z, q[0], q[1]); if (d > 0.9) { this.solta(c); crewGo(c, q[0], q[1], dt, 0.3); return; } if (d > 0.04) { const v = Math.min(d, 1.8 * dt); c.x += (q[0] - c.x) / d * v; c.z += (q[1] - c.z) / d * v; c.v = d > 0.3 ? 1.8 : 0; c.pt = null; }
    c.ry += angTo(c.ry, l ? -Math.PI / 2 : Math.PI / 2) * Math.min(1, dt * 9); if (d > 0.3) return; const g = Lenhador.n() > 1 ? 'empurra' : l ? 'serrar2' : 'serrar'; if (c.b.act <= 0.1 || c.b.actK !== g) c.b.do(g, '', 9); c.sr = 1; Lenhador.golpe(dt / e.h, 0);
  },
  // ---------- plantar e regar ----------
  muda(n, c, dt) {
    const j = c.j; if (!Bosque.tem() || !Autom.liga('replanta')) { c.j = null; this.espera(c, 2.7, 2.2, dt); return; }
    if (j) { const e = j.e; if (j.k === 'planta' && !Bosque.cv.includes(e)) { c.j = null; return; } if (dist(c.x, c.z, j.x, j.z) > 0.3 && !j.p) { if ((j.t += dt) > 20) { c.j = null; return; } crewGo(c, j.x, j.z, dt, 0.22); return; } c.ry = Math.atan2(e[1] - c.x, e[2] - c.z); const v = Lenhador.perto(e[1], e[2]);
      if (j.k === 'rega') { c.b.do('rega', 'rega', 0.9); c.cd = 1.3; c.rg[e.bq] = simT; c.j = null; if (v > 0) Gesto.depois(0.3, () => spark(e[1], 0.45, e[2], [0x8fd6f5, 0xd6f2ff], 8, { s: 0.5, up: 0.4, r: 0.05, g: 5, l: 0.6 })); return; }
      j.p = (j.p || 0) + 1; if (j.p < 3) { c.b.do('usa', 'enxada', 0.42); c.cd = 0.62; if (v > 0) Gesto.depois(0.18, () => Bosque.terra(e[1], e[2], v > 0.45 ? 1 : 0)); } else { c.b.do('semeia', 'semente', 0.4); c.cd = 0.7; c.j = null; Bosque.nasce(e.bq); if (v > 0) spark(e[1], 0.3, e[2], [0x8fd05a, 0xd6f5a0], 7, { s: 1, up: 1.4, r: 0.07, l: 0.7 }); } return; }
    let b = null, bd = 1e9; for (const e of Bosque.cv) { if (this.dela(e)) continue; const d = dist(c.x, c.z, e[1], e[2]); if (d < bd) { bd = d; b = e; } } let k = 'planta'; if (!b) { c.rg = c.rg || {}; k = 'rega'; const T = Bosque.T(); for (let i = 0; i < 12; i++) if (T[i] > 0 && T[i] < 1 && Bosque.aberta(i) && simT - (c.rg[i] || -99) > 40) { const [x, z] = Bosque.pt(i), d = dist(c.x, c.z, x, z); if (d < bd) { bd = d; b = ['euc_cova', x, z]; b.bq = i; b.cv = 1; } } }
    const l = b && Lenha.lado(b, c); if (!l) { this.espera(c, 2.55, 2.35, dt, 'bosque'); return; } c.pt = null; c.j = { k, e: b, x: l[0], z: l[1], t: 0 };
  },
  // o que cada um diz quando a pessoa chega perto
  fala(c) {
    const m = Mate.n('madeira'), t = Mate.n('tabua'), L = { lenha: ['Árvore boa cai para onde a gente pede.', 'Machado bem amolado faz metade do serviço.', Bosque.tem() ? 'Esse bosque está ficando bonito!' : 'Com um Bosque de Corte, eu não precisava mexer nas suas árvores.', m > 60 ? 'Olha o tamanho dessa pilha!' : 'Já, já tem mais madeira na pilha.'], serra: ['Sente esse cheiro de madeira cortada!', 'Tábua reta é tábua com calma.', m < 2 ? 'Acabou a madeira. Bora buscar mais?' : 'Essa tora vai render.', t > 100 ? 'Tem tábua para levantar uma casa inteira.' : 'Pode levar quantas tábuas precisar.', Lenhador.n() > 1 ? 'Essa serra nova canta bonito.' : 'No braço também sai coisa boa.'], muda: ['Muda gosta de água e de conversa.', 'Eucalipto cresce tão rápido que dá para ouvir.', 'Cortou, plantou. É assim que o bosque nunca acaba.', Bosque.vazias() ? 'Já vou cuidar daquela cova vazia.' : 'Todas as covas plantadas!'] }[c.k]; return pick(L);
  },
  // ---------- avisos e venda do fim da tarde ----------
  passo(dt) {
    if (mode === 'obra') { if (!this.ob) { this.ob = 1; this.larga(); } } else this.ob = 0; if ((this.t -= dt) > 0) return; this.t = 2; if (!S || !S.made || Visita.on || !S.len) return; const D = S.len; if (D.c && !Object.values(Crew).some(c => c.j && (c.j.k === 'cai' || c.j.k === 'leva'))) { if (D.c > 0) Mate.poe('madeira', D.c | 0); D.c = 0; } // o jogo fechou com a tora no ombro
    if (!Lenhador.tem('lenhador')) return; const ch = Mate.n('tabua') >= Lenhador.e().cap; if (ch && staffN('serra') && Autom.liga('serra') && D.av !== S.day && !this.noite()) { D.av = S.day; note({ app: 'equipe', leve: 1, t: 'A pilha de tábuas encheu', x: 'A turma do rancho espera até sobrar lugar.', f: () => Lenhador.vai('porta', () => Lenhador.abre('serra')) }); }
    if (Autom.on('vtab') && S.time > 17 && S.time < 21 && D.vt !== S.day) { D.vt = S.day; const n = Math.min(Lenhador.max(), Mate.n('tabua') - 100); if (n > 0) { const v = n * Lenhador.preco(); Conta.mudo++; Lenhador.vende(n); Conta.mudo--; Autom.avisa('serra', 'vendeu tábuas', `${fmt(n)} por ${rs(v)}`, 'equipe'); } }
  },
  // o que rendeu com o jogo fechado: no máximo um dia de trabalho
  fora(sec) {
    if (!Lenhador.tem('lenhador')) return null; const d = Math.min(1, sec / 290), T = Bosque.T(), corta = staffN('lenha') && Autom.liga('corta'), pl = Bosque.tem() && Bosque.cuida(), m0 = Mate.n('madeira'), t0 = Mate.n('tabua'); if (Bosque.tem()) { Bosque.cresce(sec / 290); if (corta) { let n = 0; for (let i = 0; i < 12; i++) if (T[i] >= 1 && Bosque.aberta(i)) { n++; T[i] = pl ? 0.5 : -1; } const cb = Math.max(0, this.CAPM[Lenhador.n()] - m0); Mate.poe('madeira', Math.min(cb, n * Lenha.CAI.eucal[1])); } if (pl) for (let i = 0; i < 12; i++) if (T[i] <= 0 && Bosque.aberta(i)) T[i] = Math.min(1, 0.001 + d); }
    if (staffN('serra') && Autom.liga('serra')) { const e = Lenhador.e(), n = Math.max(0, Math.min(Mate.n('madeira') - this.guarda(), Math.floor(staffN('serra') * 220 * d / e.h), Math.ceil((e.cap - t0) / e.y))); if (n > 0) { Mate.poe('madeira', -n); Mate.poe('tabua', n * e.y); stat('tabuas', n * e.y); } } const m = Mate.n('madeira') - m0, t = Mate.n('tabua') - t0; return m > 0 || t > 0 ? { m: Math.max(0, m), t: Math.max(0, t) } : null;
  },
  conta: g => [[g.m, 'madeira'], [g.t, 'tábua']].filter(q => q[0] > 0).map(q => `${fmt(q[0])} ${q[1]}${q[0] === 1 ? '' : 's'}`).join(' e '),
  // ---------- a aba Turma da janela do rancho ----------
  html(bq) {
    const L = ['lenha', 'serra', 'muda'].map(id => { const s = STAFF_BY[id], n = staffN(id), lk = Zero.trava('staff', id) || (staffVagas(id) ? '' : 'Nível ' + staffLv(id)), f = i => img('p:' + id + ':' + i); return `<div class="cub lnp"><div class="lnf">${f(0)}${s.max > 1 ? `<i class="${n > 1 ? '' : 'no'}">${f(1)}</i>` : ''}</div><div class="tx"><b>${s.job}</b><small>${n ? Array.from({ length: n }, (_, i) => crewOf(id, i).nm).join(' e ') + ' · ' + rs(s.w * n) + '/dia' : rs(s.w) + '/dia'}</small></div>${lk && Turma.R[id] === 'bosque' && !bq ? `<div class="lnm"><button class="btn" data-s="bosque">Construir o bosque</button></div>` : lk ? `<span class="lock">${svg('cad')}${lk}</span>` : `<div class="lnm">${n ? `<button class="btn" data-s="tira" data-i="${id}" aria-label="Dispensar ${crewOf(id, n - 1).nm}">−</button>` : ''}${n < staffMax(id) ? `<button class="btn go" data-s="chama" data-i="${id}" aria-label="Contratar ${crewOf(id, n).nm}">${n ? '+' : 'Contratar'}</button>` : staffLv(id) ? `<span class="lock">${svg('cad')}Nível ${staffLv(id)}</span>` : ''}</div>`}</div>`; }).join(''), g = Lenhador.reserva();
    return `${L}<div class="cub lnp lng"><div class="tx"><b>Guardar sem serrar</b><small>${g ? `${g} madeiras para as obras` : 'A turma serra toda a madeira'}</small></div><div class="lnm"><button class="btn" data-s="gmenos" aria-label="Guardar menos madeira" ${g ? '' : 'disabled'}>−</button><button class="btn" data-s="gmais" aria-label="Guardar mais madeira" ${g < 300 ? '' : 'disabled'}>+</button></div></div><button class="btn cuu" data-s="tarefas">Escolher as tarefas</button>`;
  },
  clica(k, i) {
    if (k === 'chama') { const nm = hire(i); if (nm) { Snd.play('compra'); buzz(12); toast(Chegada.pode() ? nm + ' vem no próximo ônibus!' : nm + ' chegou para trabalhar!'); Ev.emit('buy', { kind: 'staff', id: i }); saveLocal(); } else Snd.play('erro'); Lenhador.redraw(); } else if (k === 'tira') { const nm = fire(i); if (nm) { Snd.play('ui'); toast(Chegada.pode() ? nm + ' vai se despedir e pegar o ônibus.' : nm + ' saiu da equipe.'); saveLocal(); } Lenhador.redraw(); }
    else if (k === 'gmenos' || k === 'gmais') { const g = Lenhador.reserva(), p = k === 'gmais' ? g >= 100 ? 50 : 20 : g > 100 ? 50 : 20; Lenhador.d().g = clamp(g + (k === 'gmais' ? p : -p), 0, 300); Snd.play('ui'); saveLocal(); Lenhador.redraw(); } else if (k === 'tarefas') { closeSheet(); openApp('auto'); }
  },
};
{
  const trava = Zero.trava; Zero.trava = function (k, id) { return k === 'staff' && Turma.R[id] && !Oficio.tem(Turma.R[id]) ? Turma.R[id] === 'bosque' ? 'Precisa do Bosque de Corte' : 'Precisa do Rancho do Lenhador' : trava.call(this, k, id); };
  const monta = Livre.monta, soltos = Livre.soltos; Livre.monta = function () { monta.call(this); Bosque.monta(); }; Livre.soltos = function (id) { const o = soltos.call(this, id); if (id === 'bosque' && Bosque.g) o.push(Bosque.g); return o; };
}
