'use strict';
// ============================================================
// canto.js — marcar um pedaço da fazenda e mudar tudo junto de lugar, copiar ou recolher (3.51)
//   Obra.tool.k = 'area': o dedo marca o canto · Obra.sel.t = 'g': o canto marcado · Obra.tool.k = 'gpoe': a cópia na mão
//   O canto: F = [i0, j0, i1, j1] em casas da grade · d = enfeites (os próprios itens de Sitio.DE) · p = construções inteiras lá dentro
//     c = casas com cerca · h = pontinhos de chão pintado (meio metro) · lc = o chão vai junto
//   Rua, porteira, pátio, banca e ponto de ônibus ficam: cada um tem o próprio jeito de mudar. Mudar de lugar não custa nada; copiar custa o mesmo que pôr de novo
// ============================================================
const Canto = {
  FIXO: new Set(['patio', 'porteira', 'banca', 'ponto', 'setas']), ARV: ['silo', 'poco', 'caixadagua', 'pasto', 'garagem', 'maquinas'], D: null, m: null,
  // o que se pode copiar: o que a pessoa compra em Arrumar
  pode: d => !!d && !d.cx && !d.gn && d.p > 0 && d.g !== 'tanq' && paraTi(d) && S.lv >= d.lv,
  casa: g => [clamp(Math.floor(g[0] - FZ.x0), 0, FZ.w - 1), clamp(Math.floor(g[1] - FZ.z0), 0, FZ.h - 1)],
  dentro(g) { const s = Obra.sel; if (!s || s.t !== 'g') return false; const F = s.F, i = g[0] - FZ.x0, j = g[1] - FZ.z0; return i > F[0] - 0.4 && i < F[2] + 0.4 && j > F[1] - 0.4 && j < F[3] + 0.4; },
  // ---------- marcar ----------
  comeca(g) { const a = this.casa(g); this.m = { a, b: a.slice() }; this.quadro(this.F(), 2); buzz(8); },
  F() { const { a, b } = this.m; return [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]) + 1, Math.max(a[1], b[1]) + 1]; },
  risca(g) { const m = this.m; if (!m) return; const b = this.casa(g); if (b[0] === m.b[0] && b[1] === m.b[1]) return; m.b = b; this.quadro(this.F(), 2); buzz(3); },
  fim(desiste) {
    const m = this.m; this.m = null; if (!m) return; const F = this.F.call({ m }); if (desiste) { Obra.some(); return; } if ((F[2] - F[0]) * (F[3] - F[1]) < 3) { Obra.some(); Obra.dica('Arraste o dedo por cima do que quer levar'); return; }
    const s = this.olha(F); if (!s) { Obra.some(); Obra.dica('Aqui não tem nada para levar'); Snd.play('erro'); return; } Obra.tool = null; Obra.sel = s; Snd.play('compra'); buzz(14); Obra.mostra(); Obra.barra(); Colo.livra(); if ((this.n1 = (this.n1 || 0) + 1) < 4) Obra.dica(Pad.on ? 'Leve o canto inteiro para onde quiser' : 'Arraste para mudar tudo de lugar');
  },
  olha(F, lc) {
    const W = FZ.w, s = { t: 'g', F, d: [], p: [], c: [], h: [], lc: false }; for (const e of Sitio.DE) { const i = e[1] - FZ.x0, j = e[2] - FZ.z0; if (i > F[0] && i < F[2] && j > F[1] && j < F[3]) s.d.push(e); }
    for (const id in PECAS) { if (this.FIXO.has(id) || PECAS[id].eixo || !Zero.ocupa(id) || !Livre.carta(id) || (PECAS[id].nova && !S.fact[id]) || Zero.meio(id)) continue; const f = Sitio.foot(id); if ((f.so || [f]).every(q => q[2] > q[0] && q[0] >= F[0] && q[1] >= F[1] && q[2] <= F[2] && q[3] <= F[3])) s.p.push(id); }
    let pago = 0; for (let j = F[1]; j < F[3]; j++) for (let i = F[0]; i < F[2]; i++) { const o = j * W + i; if (Sitio.CE[o]) s.c.push(o); for (let b = 0; b < 2; b++) for (let a = 0; a < 2; a++) { const k = (j * 2 + b) * CW + i * 2 + a, v = Sitio.CH[k]; if (!v || Terreno.molhada(v)) continue; /* a água não sai do lugar */ const [x, z] = Piso.meioM(k), q = Piso.dono(x, z); if (q ? !s.p.includes(q) : v === 5) continue; s.h.push(k); if (v > 1) pago = 1; } }
    s.lc = lc === undefined ? !!pago : lc; return s.d.length || s.p.length || s.c.length || s.h.length ? s : null;
  },
  conta(s) { const um = (n, a, b) => n ? `${fmt(n)} ${n === 1 ? a : b}` : '', np = s.p.filter(id => PECAS[id].pl === undefined || S.plots[PECAS[id].pl]).length, ch = s.lc ? Math.ceil(s.h.length / 4) : 0, L = [um(np, 'construção', 'construções'), um(s.d.length, 'enfeite', 'enfeites'), um(s.c.length, 'pedaço de cerca', 'pedaços de cerca'), um(ch, 'metro de chão', 'metros de chão')].filter(Boolean); return L.length > 1 ? L.slice(0, -1).join(', ') + ' e ' + L[L.length - 1] : L[0] || 'Só chão'; },
  // ---------- a moldura no chão: verde cabe, vermelho não, amarelo marcado ----------
  quadro(F, ok, ruim) {
    const cm = Obra.cm, o = _dm; if (!cm) return; let n = 0; const base = new THREE.Color(ok === 2 ? 0xffe27a : ok ? 0x4fd86a : 0xff5a4a), cl = base.clone().lerp(new THREE.Color(0xffffff), 0.6), verm = new THREE.Color(0xff3a2c), p = (x, z, w, h, c) => { if (n >= 880) return; o.position.set(FZ.x0 + x, 0.075, FZ.z0 + z); o.rotation.set(-Math.PI / 2, 0, 0); o.scale.set(w / 0.92, h / 0.9, 1); o.updateMatrix(); cm.setMatrixAt(n, o.matrix); cm.setColorAt(n++, c); };
    const w = F[2] - F[0], h = F[3] - F[1], cx = (F[0] + F[2]) / 2, cz = (F[1] + F[3]) / 2; if (w * h <= 560) for (let j = F[1]; j < F[3]; j++) for (let i = F[0]; i < F[2]; i++) if (((i + j) & 1) === 0) p(i + 0.5, j + 0.5, 0.98, 0.98, base); for (const q of ruim || []) p(q[0] + 0.5, q[1] + 0.5, 1, 1, verm);
    p(cx, F[1], w + 0.2, 0.2, cl); p(cx, F[3], w + 0.2, 0.2, cl); p(F[0], cz, 0.16, h, cl); p(F[2], cz, 0.16, h, cl); o.scale.setScalar(1); o.rotation.set(0, 0, 0); cm.count = n; cm.instanceMatrix.needsUpdate = true; if (cm.instanceColor) cm.instanceColor.needsUpdate = true; cm.material.depthTest = true;
  },
  mostra() { const s = Obra.sel; if (s && s.t === 'g' && !this.D) this.quadro(s.F, 2); },
  // ---------- cabe ali? ----------
  // o que está ocupado, sem contar o próprio canto. L é a lista de enfeites que a conta usou, para saber quem é pequeno e pode dar lugar
  ocupa(s, via) {
    const D0 = Sitio.DE, C0 = Sitio.CE, dn = new Set(s ? s.d : []); Sitio.DE = D0.filter(e => !dn.has(e)); if (s) { Sitio.CE = C0.slice(); for (const o of s.c) Sitio.CE[o] = 0; Sitio.SG = new Set(s.p); } let O; try { O = Sitio.ocupa(via ? 'via' : undefined); O.L = Sitio.DE; } finally { Sitio.DE = D0; Sitio.CE = C0; Sitio.SG = null; } return O;
  },
  // d: [id, x, z, giro] · c: [casa i, casa j] · p: [id, [x, z, giro]]
  cabe(X, O, s) {
    const W = FZ.w, ruim = [], dar = new Set(); let no = ''; const bate = f => { for (const q of f.so || [f]) for (let j = q[1]; j < q[3]; j++) for (let i = q[0]; i < q[2]; i++) if (i < 0 || j < 0 || i >= W || j >= FZ.h || O[j * W + i] === 1) ruim.push([i, j]); }, ve = (f, o) => { if (Sitio.livre(f, o)) { for (const i of Sitio.moles(f, o)) dar.add(o.L[i]); return; } bate(f); no = no || (!Terras.cobre(f.so ? f.so[0] : f) ? 'Esta terra ainda não é sua' : 'Não cabe aqui: já tem algo no lugar'); };
    let OV = null; for (const e of X.d) { const f = Sitio.footD(e); if (DECB[e[0]].g === 'via') ve(f, OV || (OV = this.ocupa(s, 1))); else ve(f, O); } for (const [i, j] of X.c) ve([i, j, i + 1, j + 1], O);
    for (const [id, at] of X.p) { const f = Sitio.foot(id, at); ve(f, O); if (!no && !Zero.frente(id, at, O)) no = 'Deixe a porta livre para entrar'; } return { no, ruim: ruim.filter(q => q[0] >= 0 && q[1] >= 0 && q[0] < W && q[1] < FZ.h), dar };
  },
  // ---------- levar ----------
  pega(g) {
    const s = Obra.sel, W = FZ.w, D = this.D = { g, dx: 0, dz: 0, G: [], O: this.ocupa(s), no: '', ruim: [] }, add = (o, own) => D.G.push({ o, x: o.position.x, z: o.position.z, own }), sobe = new Set(s.d.map(e => Sitio.DE.indexOf(e))); for (const id of s.p) if (this.ARV.includes(id) || (Festa.luz() && (id === 'casa' || id === 'celeiro'))) sobe.add(id);
    Sitio.lift = sobe; Sitio.CG = new Set(s.c); Sitio.monta(); const G = this.feixe(s.d, s.c.map(o => [o % W, (o / W) | 0, Sitio.CE[o], Sitio.CC[o]])); scene.add(G); add(G, 1); for (const id of s.p) Obra.noAr(id, add, 1); if (s.lc && s.h.length) { D.c0 = Sitio.CH.slice(); D.b0 = Sitio.CB.slice(); D.cb = Sitio.CH.slice(); D.bb = Sitio.CB.slice(); for (const o of s.h) D.cb[o] = D.bb[o] = 0; } Snd.play('ui'); buzz(14);
  },
  // todos os enfeites e cercas do canto em um desenho só
  feixe(d, c) {
    const G = new THREE.Group(), B = new Batch(400), M = new Map(c.map(q => [q[0] + ',' + q[1], q[2]])); for (const e of d) B.add(DECB[e[0]].o.est ? Arte.tpl(e[0], e[6]) : e[7] ? Cord.tpl(e[0], e) : tpl(e[5] ? e[0] : Lenha.molde(e)[0]), e[1], 0, e[2], e[3], e[5] ? e[4] : Lenha.molde(e)[1]);
    for (const [i, j, t, cc] of c) { const x = FZ.x0 + i + 0.5, z = FZ.z0 + j + 0.5, L = [[1, 0], [0, -1], [-1, 0], [0, 1]].map(([a, b]) => M.get((i + a) + ',' + (j + b))); if (t === 5) { B.add(Cord.cerca('porteira', 5, cc), x, 0, z, (L[1] || L[3]) && !(L[0] || L[2]) ? Math.PI / 2 : 0, 1); continue; } B.add(Cord.cerca('ce' + t + 'p', t, cc), x, 0, z, 0, 1); L.forEach((q, k) => { if (q) B.add(Cord.cerca('ce' + t + 'b', t, cc), x, 0, z, k * Math.PI / 2, 1); }); } B.finish(G); return G;
  },
  larga1() { const D = this.D; this.D = null; if (!D) return; if (D.c0) { Sitio.CH.set(D.c0); Sitio.CB.set(D.b0); } for (const q of D.G) { if (q.own) { scene.remove(q.o); if (q.o.isGroup) q.o.traverse(m => { if (m.geometry && m.parent === q.o) m.geometry.dispose(); }); } else { q.o.position.x = q.x; q.o.position.z = q.z; } } Sitio.lift = null; Sitio.CG = null; for (const id of Obra.sel ? Obra.sel.p : []) if (Livre.g[id]) Livre.g[id].visible = true; return D; },
  leva(g) {
    const D = this.D, s = Obra.sel; if (!D) return; const dx = Math.round(g[0] - D.g[0]), dz = Math.round(g[1] - D.g[1]); if (D.n && dx === D.dx && dz === D.dz) return; D.n = 1; D.dx = dx; D.dz = dz; const W = FZ.w, X = { d: s.d.map(e => [e[0], e[1] + dx, e[2] + dz, e[3]]), c: s.c.map(o => [o % W + dx, ((o / W) | 0) + dz]), p: s.p.map(id => { const q = Sitio.onde(id); return [id, [q[0] + dx, q[1] + dz, q[2] | 0]]; }) }, r = dx || dz ? this.cabe(X, D.O, s) : { no: '', ruim: [], dar: new Set() };
    Object.assign(D, r); for (const q of D.G) { q.o.position.x = q.x + dx; q.o.position.z = q.z + dz; if (q.own) q.o.position.y = 0.16; } let pi = 0; for (const [id, at] of X.p) { const pl = PECAS[id].pl; if (pl !== undefined) { Sitio.poeRoca(pl, at); Field.dirty = true; } else if (Piso.NM[id]) { LOC[id].x = at[0]; LOC[id].z = at[1]; pi = 1; } } if (D.cb) { Sitio.CH.set(D.cb); Sitio.CB.set(D.bb); this.chao(s, dx, dz, D.c0, D.b0); pi = 1; } if (pi) Sitio.pinta(); this.quadro(this.para(s.F, dx, dz), !D.no, D.ruim); buzz(4);
  },
  // o chão vai junto com o dedo; o de verdade só muda quando a pessoa solta. Devolve onde ele ficou
  chao(s, dx, dz, de, db) { const n = []; for (const o of s.h) { const x = o % CW + dx * 2, y = ((o / CW) | 0) + dz * 2; if (x < 0 || y < 0 || x >= CW || y >= FZ.h * 2 || !Terras.dono(x >> 1, y >> 1) || Livre.fora(x >> 1, y >> 1) || Terreno.molhada(Sitio.CH[y * CW + x])) continue; Sitio.CH[y * CW + x] = de[o]; Sitio.CB[y * CW + x] = db[o]; n.push(y * CW + x); } return n; },
  para: (F, a, b) => [F[0] + a, F[1] + b, F[2] + a, F[3] + b],
  area() { const s = Obra.sel, D = this.D; return D ? this.para(s.F, D.dx, D.dz) : s.F; },
  solta(desiste) {
    const D = this.larga1(), s = Obra.sel; if (!D) return; const { dx, dz } = D; if (desiste || D.no || (!dx && !dz)) { if (D.no && !desiste) { Obra.dica(D.no); Snd.play('erro'); buzz(30); } Sitio.aplica(); Sitio.monta(); this.mostra(); return; }
    const W = FZ.w; Obra.marca(); const it = Object.assign({}, S.lay.it), T = [S.toco, S.gal && S.gal.k], K = s.d.map(e => [e, Lenha.chave(e)]), V = K.map(([, k]) => T.map(t => { const v = t && t[k]; if (v !== undefined) delete t[k]; return v; })); K.forEach(([e], i) => { e[1] += dx; e[2] += dz; if (!e[5]) T.forEach((t, q) => { if (V[i][q] !== undefined) t[Lenha.chave(e)] = V[i][q]; }); }); // o toco vai junto com a árvore
    for (const id of s.p) { const q = Sitio.onde(id).slice(); q[0] = +(q[0] + dx).toFixed(2); q[1] = +(q[1] + dz).toFixed(2); it[id] = q; } if (s.p.length) S.lay.it = it; const muda = (o, w) => o + dx * (w === W ? 1 : 2) + dz * (w === W ? 1 : 2) * w;
    { const t = s.c.map(o => [Sitio.CE[o], Sitio.CC[o]]); for (const o of s.c) Sitio.CE[o] = Sitio.CC[o] = 0; s.c = s.c.map(o => muda(o, W)); s.c.forEach((o, i) => { Sitio.CE[o] = t[i][0]; Sitio.CC[o] = t[i][1]; }); }
    if (s.lc && s.h.length) { const N = this.foto(), de = Sitio.CH.slice(), db = Sitio.CB.slice(); for (const o of s.h) Sitio.CH[o] = Sitio.CB[o] = 0; s.h = this.chao(s, dx, dz, de, db); this.acerta(this.dif(N, this.foto())); }
    if (s.p.includes('pasto')) for (const k in animM) { const a = animM[k]; a.x += dx; a.z += dz; a.tx += dx; a.tz += dz; } s.F = this.para(s.F, dx, dz); Sitio.aplica(); const m = [...D.dar].map(e => Sitio.DE.indexOf(e)).filter(i => i >= 0); if (m.length) Obra.afasta(m); this.grava(s.d.length, s.c.length, s.lc && s.h.length); Sitio.aplica(); Sitio.monta(); Obra.junta(); for (const c in S.veh) if (Obra.para[c]) placeCar(c); if (!s.lc) { const q = this.olha(s.F, false); if (q) Object.assign(s, { h: q.h }); } Obra.O0 = null; Obra.aviso = 0; this.mostra(); Obra.barra(); Obra.saldo(); Obra.pancada(s.F); Colo.livra();
  },
  grava(d, c, h) { if (d) Sitio.grava('de'); if (c) Sitio.grava('ce'); if (h) Sitio.grava('ch'); }, // só o que mudou
  // desistir no meio: segundo dedo na tela, sair de Arrumar, desfazer
  cancela() { if (this.m) this.fim(true); if (this.D) this.solta(true); },
  // ---------- contas: cerca e chão são cobrados por trecho ----------
  foto: () => ({ cerca: Mate.conta5('cerca'), chao: Mate.conta5('chao') }),
  dif(a, b) { let p = 0; const m = {}; for (const k of ['cerca', 'chao']) for (let t = 1; t < 16; t++) { const L = k === 'cerca' ? CERCAS[t] : CHAOS[t]; if (!L || !(a[k][t] - b[k][t])) continue; p += L.p * (b[k][t] - a[k][t]) / (k === 'chao' ? 4 : 1); if (TRECHO[k][t]) Mate.soma(m, TRECHO[k][t][0], Mate.lotes(k, t, b[k][t]) - Mate.lotes(k, t, a[k][t])); } return { p: cent(p), m }; },
  acerta({ p, m }) { if (Object.keys(m).length) Mate.junta(m, -1); if (p) Piso.dinheiro(p); },
  // ---------- recolher o que a pessoa pôs. Construção e árvore que já era da terra ficam ----------
  tira() {
    const s = Obra.sel, d = s.d.filter(e => e[5]); if (!d.length && !s.c.length && !(s.lc && s.h.length)) { Obra.dica('Aqui só tem construção e o que já era da terra'); Snd.play('erro'); return; } Obra.marca(); const N = this.foto(), sai = new Set(d); let v = 0; for (const e of d) { if (e[7]) Obra.ulC[e[0]] = e[7]; v += Obra.rende(e); } Sitio.DE = Sitio.DE.filter(e => !sai.has(e)); for (const o of s.c) Sitio.CE[o] = Sitio.CC[o] = 0; if (s.lc) for (const o of s.h) Sitio.CH[o] = Sitio.CB[o] = 0; this.acerta(this.dif(N, this.foto())); if (v) Obra.paga(-v);
    this.grava(1, s.c.length, s.lc && s.h.length); Sitio.aplica(); Sitio.monta(); Obra.O0 = null; Obra.aviso = 0; Obra.limpaSel(); Obra.painel(); Obra.saldo(); Snd.play('colhe'); buzz(16); Obra.dica('Recolhido. Dinheiro e material voltaram para você');
  },
  // ---------- copiar ----------
  copia() {
    const s = Obra.sel, W = FZ.w, F = s.F, d = s.d.filter(e => this.pode(DECB[e[0]])).map(e => { const q = [e[0], e[1] - FZ.x0 - F[0], e[2] - FZ.z0 - F[1], e[3], e[4], 1]; if (e[6] || e[7]) q[6] = typeof e[6] === 'string' ? e[6] : ''; if (e[7]) q[7] = e[7]; return q; }), c = s.c.map(o => [o % W - F[0], ((o / W) | 0) - F[1], Sitio.CE[o], Sitio.CC[o]]), h = s.lc ? s.h.filter(o => Sitio.CH[o] !== 5 && !Piso.dono(...Piso.meioM(o))).map(o => [o % CW - F[0] * 2, ((o / CW) | 0) - F[1] * 2, Sitio.CH[o], Sitio.CB[o]]) : [];
    if (!d.length && !c.length && !h.length) return null; return { d, c, h, w: F[2] - F[0], a: F[3] - F[1] };
  },
  // preço e material de mais uma cópia. gu: o que sai do que já está guardado
  custo(C) {
    let p = 0; const m = {}, gu = {}; for (const e of C.d) { const id = e[0]; if ((S.dg && S.dg[id] || 0) > (gu[id] || 0)) { gu[id] = (gu[id] || 0) + 1; continue; } p += DECB[id].p; Mate.soma(m, Mate.peca(id), 1); } const N = this.foto(), B = this.foto(); for (const q of C.c) B.cerca[q[2]]++; for (const q of C.h) B.chao[q[2]]++; const x = this.dif(N, B); for (const k in x.m) if (x.m[k]) m[k] = (m[k] || 0) + x.m[k]; return { p: cent(p + x.p), m, gu };
  },
  onde(C, g) { return [clamp(Math.round(g[0] - FZ.x0 - C.w / 2), 0, Math.max(0, FZ.w - C.w)), clamp(Math.round(g[1] - FZ.z0 - C.a / 2), 0, Math.max(0, FZ.h - C.a))]; },
  fan(g) {
    const T = Obra.tool, C = T.C, [i, j] = this.onde(C, g), k = 'canto' + T.n; if (Obra.ghk !== k) { if (Obra.gh) scene.remove(Obra.gh); Obra.gh = this.feixe(C.d.map(e => { const q = e.slice(); q[1] += FZ.x0; q[2] += FZ.z0; return q; }), C.c); Obra.ghk = k; scene.add(Obra.gh); } Obra.gh.position.set(i, 0.12, j); const O = T.O || (T.O = this.ocupa(null)), r = this.cabe({ d: C.d.map(e => [e[0], e[1] + FZ.x0 + i, e[2] + FZ.z0 + j, e[3]]), c: C.c.map(q => [q[0] + i, q[1] + j]), p: [] }, O); this.quadro([i, j, i + C.w, j + C.a], !r.no, r.ruim); return [i, j, r];
  },
  poe(g) {
    const T = Obra.tool, C = T.C, [i, j, r] = this.fan(g), q = this.custo(C), f = Mate.falta(q.m), nao = t => { Obra.dica(t); Snd.play('erro'); buzz(30); }; if (r.no) { nao(r.no); return; } if (f) { nao('Falta material: ' + Mate.txt(f)); Obra.barra(); return; } if (S.cash < q.p) { nao('Falta dinheiro: ' + rs(cent(q.p - S.cash))); return; }
    const antes = Obra.foto(), W = FZ.w, N = this.foto(); let v = 0; const sai = new Set(r.dar); for (const e of sai) v += Obra.rende(e); if (sai.size) Sitio.DE = Sitio.DE.filter(e => !sai.has(e)); let p = 0; const m = {}; for (const e of C.d) { const n = e.slice(), id = e[0]; n[1] = +(n[1] + FZ.x0 + i).toFixed(2); n[2] = +(n[2] + FZ.z0 + j).toFixed(2); if (S.dg && S.dg[id] > 0) { if (!--S.dg[id]) delete S.dg[id]; n[5] = 2; } else { p += DECB[id].p; Mate.soma(m, Mate.peca(id), 1); } Sitio.DE.push(n); }
    for (const [a, b, t, cc] of C.c) { const o = (b + j) * W + a + i; Sitio.CE[o] = t; Sitio.CC[o] = cc; } for (const [a, b, t, cb] of C.h) { const x = a + i * 2, y = b + j * 2; if (x >= 0 && y >= 0 && x < CW && y < FZ.h * 2 && Terras.dono(x >> 1, y >> 1) && !Livre.fora(x >> 1, y >> 1) && !Piso.dono(...Piso.meioM(y * CW + x)) && !Terreno.molhada(Sitio.CH[y * CW + x])) { Sitio.CH[y * CW + x] = t; Sitio.CB[y * CW + x] = cb; } } this.acerta(this.dif(N, this.foto())); Mate.junta(m, -1); if (p || v) Obra.paga(cent(p - v)); Obra.hist.push(antes);
    this.grava(1, C.c.length, C.h.length); Sitio.aplica(); Obra.some(); Sitio.monta(); T.O = null; Obra.O0 = null; Obra.aviso = 0; Obra.saldo(); Obra.pancada([i, j, i + C.w, j + C.a]); Snd.play('martelo'); Obra.barra();
  },
  // ---------- a barrinha ----------
  barra() {
    const e = $('ob-sel'), s = Obra.sel, T = Obra.tool, ob = (o, ic, nm, ex) => `<button class="ob-b ${ex || ''}" data-o="${o}" aria-label="${nm}">${svg(ic)}</button>`; let h = '';
    if (s) h = `<div class="tx"><b>Canto marcado</b><small class="obdz">${this.conta(s)}</small></div>${s.h.length && (s.d.length || s.p.length || s.c.length) ? `<button class="btn sm gch ${s.lc ? 'on' : ''}" data-o="gchao">${svg(s.lc ? 'ok' : 'x')}Levar o chão</button>` : ''}${this.copia() ? ob('gcop', 'copiar', 'Copiar') : ''}${ob('gtira', 'lixo', 'Recolher')}${ob('larga', 'ok', 'Pronto', 'ok')}`;
    else if (T.k === 'area') h = `<div class="tx"><b>Marcar um canto</b><small>${Pad.on ? Pad.marca === 'rem' ? 'OK começa, as setas levam e OK termina' : 'Segure e leve até o outro lado' : 'Arraste por cima do que quer levar'}</small></div>${ob('larga', 'x', 'Cancelar')}`;
    else { const q = this.custo(T.C), f = Mate.falta(q.m); h = `<div class="tx"><b>Cópia do canto</b><small>${q.p ? rs(q.p) : 'Sem custo'} · você tem <em id="ob-cb">${rst(S.cash)}</em></small>${Object.keys(q.m).length ? `<div class="obm">${Mate.tags(q.m)}</div>` : ''}</div>${f ? '<button class="btn sm go" data-o="gmat">Buscar material</button>' : ''}<button class="ob-b" data-o="undo" aria-label="Desfazer" ${Obra.hist.length ? '' : 'disabled'}>${svg('desfaz')}</button>${ob('larga', 'ok', 'Pronto', 'ok pa')}`; if (this.avT !== T) { this.avT = T; Obra.dica(Pad.on ? `Escolha o lugar e aperte ${Pad.nome('ok')}` : 'Toque onde quer a cópia'); } }
    e.classList.remove('obco', 'obcp', 'obch', 'obpk', 'obfe'); e.classList.toggle('obcn', !!s); e.innerHTML = h; e.classList.add('on');
  },
  clica(k, id) {
    const s = Obra.sel, T = Obra.tool;
    if (k === 'marca') { Zero.larga(); this.cancela(); Obra.sel = null; Obra.some(); Obra.tool = { k: 'area' }; Obra.barra(); Snd.play('ui'); return true; }
    if (k === 'dparte') { Cord.parte = +id; Obra.barra(); Snd.play('ui'); return true; }
    if (k === 'dcor') { if (s && s.t === 'd') { const e = Sitio.DE[s.i], n = Cord.escolhe(e[0], e[7], +id); Obra.marca(); if (n) { if (e[6] === undefined) e[6] = ''; e[7] = n; } else if (e[6]) e.length = 7; else e.length = 6; Obra.ulC[e[0]] = n; Sitio.grava('de'); Sitio.monta('d'); Obra.saldo(); } else if (T && T.k === 'deco') { T.cod = Obra.ulC[T.id] = Cord.escolhe(T.id, T.cod, +id); if (Obra.gh) { const p = Obra.gh.position; Obra.fantasma([p.x, p.z]); } } else return true; Obra.barra(); Snd.play('agua'); return true; }
    if (k === 'copiar') { const e = Sitio.DE[s.i]; Obra.rot = Math.round(e[3] / (Math.PI / 2)) & 3; Obra.sel = null; Obra.some(); Obra.O0 = null; Obra.tool = { k: 'deco', id: e[0], cod: e[7] | 0 }; if (DECB[e[0]].o.est && e[6]) Obra.tool.est = e[6]; Obra.barra(); Snd.play('ui'); return true; }
    if (k === 'gchao') { s.lc = !s.lc; Obra.barra(); Snd.play('ui'); return true; } if (k === 'gtira') { this.tira(); return true; }
    if (k === 'gcop') { const C = this.copia(); if (!C) return true; Obra.sel = null; Obra.some(); Obra.tool = { k: 'gpoe', C, n: (this.nc = (this.nc || 0) + 1) }; Obra.barra(); Snd.play('ui'); return true; }
    if (k === 'gmat') { const q = this.custo(T.C), f = Mate.falta(q.m); Obra.limpaSel(); Obra.tool = null; Obra.sai(true); if (f) Mate.tela('Cópia do canto', q.m, f); return true; } return false;
  },
  // ---------- com o controle (chamado por Colo.pad) ----------
  pad(dx, dz, pa) { if (!dx && !dz) return; const s = Obra.sel, c = [FZ.x0 + (s.F[0] + s.F[2]) / 2, FZ.z0 + (s.F[1] + s.F[3]) / 2]; if (!this.D) { this.g = c.slice(); this.pega(c.slice()); this.leva(this.g); } const D = this.D; if (pa) this.g = [D.g[0] + D.dx, D.g[1] + D.dz]; this.g[0] = clamp(this.g[0] + dx, Terras.X0, FZ.x0 + FZ.w); this.g[1] = clamp(this.g[1] + dz, Terras.Z0, FZ.z0 + FZ.h); this.leva(this.g); const A = this.area(); Obra.alvo = [FZ.x0 + (A[0] + A[2]) / 2, FZ.z0 + (A[1] + A[3]) / 2]; },
};
IC.copiar = icPx(['............', 'xxxxxxxx....', 'x......x....', 'x......x....', 'x..xxxxxxxxx', 'x..xxxxxxxxx', 'x..xxxxxxxxx', 'xxxxxxxxxxxx', '...xxxxxxxxx', '...xxxxxxxxx', '...xxxxxxxxx', '............']);
IC.marcar = icPx(['xxx.xx.xx.xx', 'x..........x', 'x..........x', '............', 'x....xx....x', 'x...xxxx...x', 'x...xxxx...x', 'x....xx....x', '............', 'x..........x', 'x..........x', 'xx.xx.xx.xxx']);
for (const [k, ic] of [['marca', 'marcar'], ['undo', 'desfaz']]) document.querySelector(`#obra>div>[data-o=${k}]`).insertAdjacentHTML('afterbegin', svg(ic));
