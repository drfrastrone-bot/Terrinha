'use strict';
// ============================================================
// lago.js — o lago e o riacho nascem na frente da pessoa (3.54)
//   1. Em Arrumar ela desenha. Ao sair, o desenho fica marcado com cal no chão (Sitio.AG = 0)
//   2. Ela cava com a pá: chega perto, toca em Cavar e segue de um ponto ao outro até abrir tudo (AG = 1). Pode parar e voltar outro dia
//   3. O caminhão-pipa entra pela porteira, estica a mangueira e a água sobe (AG = 2). Longe, termina na hora
//   Nada vence e nada se perde. O que falta sai do próprio desenho guardado (S.lay.ag): não há outro campo no salvamento
//   Terreno.uf é quanto a água já subiu nos buracos secos, de 0 a 1
// ============================================================
VEH.agua = (g, c) => { const t = Geo.tinge, M = { 0xc42f28: 0x2f6fb0, 0xe8483c: 0x4a94d6, 0xf2c22a: 0xffffff }; Geo.tinge = q => Array.isArray(q) ? q.map(v => M[v] || v) : M[q] || q; try { VEH.pipa(g, c); } finally { Geo.tinge = t; } };
const Lago = {
  on: 0, k: '', N: [0, 0, 0], prx: 0, eu: 0, // N: quantos pontinhos de água em cada etapa · eu: a pessoa está dentro do buraco que está abrindo
  agua: o => Sitio.CH[o] === 10 || (Sitio.CH[o] === 9 && !(Sitio.CB[o] & 2)),
  conta() { const N = [0, 0, 0], { CH, AG } = Sitio; if (Terreno.on) for (let o = 0; o < CH.length; o++) if (CH[o] > 8 && this.agua(o)) N[AG[o]]++; this.N = N; return N; },
  jaTem() { return this.conta()[2] > 0; },
  // o pedaço ligado a um pontinho
  grupo(o0) { const V = new Set([o0]), F = [o0]; while (F.length) { const o = F.pop(), i = o % CW; for (const [d, ok] of [[1, i < CW - 1], [-1, i > 0], [CW, 1], [-CW, 1]]) { const n = o + d; if (ok && n >= 0 && n < CW * CHH && !V.has(n) && this.agua(n)) { V.add(n); F.push(n); } } } return V; },
  // tem buraco aberto inteiro, esperando água?
  pronto() { const { CH, AG } = Sitio, V = new Set(); for (let o = 0; o < CH.length; o++) if (AG[o] === 1 && !V.has(o) && this.agua(o)) { const G = this.grupo(o); let ok = 1; for (const q of G) { V.add(q); if (!AG[q]) ok = 0; } if (ok) return G; } return null; },
  // a marca de cal mais perto da pessoa
  marca(x, z, r) { const { CH, AG } = Sitio, q = Math.ceil(r * 2), i0 = Math.floor((x - FZ.x0) * 2), j0 = Math.floor((z - FZ.z0) * 2); let b = -1, bd = r; for (let j = Math.max(0, j0 - q); j <= Math.min(CHH - 1, j0 + q); j++) for (let i = Math.max(0, i0 - q); i <= Math.min(CW - 1, i0 + q); i++) { const o = j * CW + i; if (CH[o] < 9 || AG[o] || !this.agua(o)) continue; const d = dist(x, z, FZ.x0 + (i + 0.5) / 2, FZ.z0 + (j + 0.5) / 2); if (d < bd) { bd = d; b = o; } } return b; },
  // o barulho da água para quem está perto: o riacho se ouve mais que o lago
  ouve(x, z) { let m = 0; for (const [a, b] of [[0, 0], [2, 0], [-2, 0], [0, 2], [0, -2], [4, 0], [-4, 0], [0, 4], [0, -4]]) { const o = Terreno.casa(x + a, z + b); if (o >= 0 && Sitio.CH[o] === 10 && Sitio.AG[o] === 2) m = Math.max(m, (Sitio.CB[o] % 9 ? 0.62 : 0.32) * (1 - (Math.abs(a) + Math.abs(b)) / 7)); } return m; },
  livre: () => mode === 'play' && !Dentro.on && !P.veh && !Visita.on && Terreno.on,
  ctx() { if (!this.livre() || !this.N[0]) return null; const o = this.marca(P.x + Math.sin(P.ry) * 0.3, P.z + Math.cos(P.ry) * 0.3, 1.25); if (o < 0) return null; const [x, z] = Piso.meioM(o); return { k: 'poi', o: { id: 'z:lago', x, z, r: 1.4, f: () => this.cava(o) }, t: 'Cavar', ic: 'pa' }; },
  toca(x, z) { if (!this.livre() || !this.N[0]) return false; const o = this.marca(x, z, 0.5); if (o < 0) return false; const ir = () => this.cava(this.marca(P.x, P.z, 3)); if (this.marca(P.x, P.z, 1.3) >= 0) ir(); else goTo(x, z, 1, ir); buzz(8); return true; },
  // ---------- cavar ----------
  cava(o) {
    if (o < 0 || Lenha.J) return; stopAll(); const G = [...this.grupo(o)].filter(q => !Sitio.AG[q]), m2 = G.length / 4, R = clamp(Math.sqrt(m2 / (Math.PI * 13)) * 1.3, 0.85, 2.2); this.eu = 1; if (Duo.on || !S.seen.lgc) S.seen.lgc = 1;
    Lenha.J = { k: 'lago', ic: 'pa', tt: 'Parar', pare: 1, t: 0, R, S: new Set(G), n: 0, o: (J, dt) => this.pa(J, dt), fim: () => this.para1() };
  },
  // o próximo ponto: perto de quem cava e com bastante terra em volta
  prox(J) { let b = null, bv = 1e9; const L = [...J.S], r = J.R, st = Math.max(1, (L.length / 70) | 0); for (let i = 0; i < L.length; i += st) { const [x, z] = Piso.meioM(L[i]); let n = 0; for (let k = 0; k < L.length; k += st) { const q = Piso.meioM(L[k]); if (Math.abs(q[0] - x) < r && Math.abs(q[1] - z) < r) n++; } const v = dist(P.x, P.z, x, z) - n * st * 0.16 / r; if (v < bv) { bv = v; b = [x, z]; } } return b; },
  pa(J, dt) {
    if (!J.S.size) { Lenha.J = null; this.para1(1); return; } if (!J.a) { J.a = this.prox(J); J.t = 0; J.an = 0; }
    if (!J.b) { const d = dist(P.x, P.z, J.a[0], J.a[1]); J.an += dt; if (d > 0.72 && J.an < 3) { const q = Math.min(d - 0.6, walkSp() * 0.86 * dt), u = (J.a[0] - P.x) / d, w = (J.a[1] - P.z) / d; P.x += u * q; P.z += w * q; P.ry += angTo(P.ry, Math.atan2(u, w)) * Math.min(1, dt * 12); P.v = walkSp() * 0.86; return; } J.b = 1; J.t = 0; P.v = 0; P.ry = Math.atan2(J.a[0] - P.x, J.a[1] - P.z); P.body.do('usa', 'pa', 0.52); }
    J.t += dt; if (J.b === 1 && J.t > 0.2) { J.b = 2; this.abre(J); } if (J.t > 0.54) { J.a = J.b = null; }
  },
  // uma pazada: abre um pedaço redondo em volta do ponto
  abre(J) {
    const [x, z] = J.a, r = J.R; let n = 0; for (const o of [...J.S]) { const q = Piso.meioM(o); if (dist(q[0], q[1], x, z) > r) continue; Sitio.AG[o] = 1; J.S.delete(o); n++; } if (!n) { const o = [...J.S][0]; Sitio.AG[o] = 1; J.S.delete(o); }
    J.n++; Snd.play('terra'); buzz(10); this.solta(x, z, 12); if (J.n % 3 === 0) stat('cavou', 1); Sitio.grava('ch'); Terreno.redo(); this.conta();
  },
  solta(x, z, n) { spark(x, 0.12, z, [0x6a4024, 0x8a5a34, 0x4a2a18, 0xa8784a], n, { s: 1.9, up: 2.4, r: 0.08, l: 0.6 }); },
  // parou ou terminou: a pessoa sai do buraco andando, pelo lado mais perto
  para1(fim) {
    P.body.act = 0; P.body.hold(''); this.conta(); this.suja(); const q = this.saida(); if (q && dist(P.x, P.z, q[0], q[1]) > 0.3) { P.path = [q]; P.goal = null; } if (Dog.ha() && Terreno.buraco0(Dog.x, Dog.z)) { this.eu = 0; Dog.path = [Sitio.perto(Dog.x, Dog.z)]; this.eu = 1; } if (fim) { P.body.sente('feliz', 2.5); toast('Tudo cavado! O caminhão-pipa já está a caminho.'); this.prx = 2.2; Snd.play('meta'); } else if (this.N[0]) toast('Dá para continuar depois: o que falta segue marcado no chão.'); saveLocal();
  },
  saida() { if (!Terreno.buraco0(P.x, P.z)) return null; this.eu = 0; let b = null; for (let r = 0.5; r < 16 && !b; r += 0.5) for (let a = 0; a < 20 && !b; a++) { const x = P.x + Math.sin(a * 0.314) * r, z = P.z + Math.cos(a * 0.314) * r; if (!blocked(x, z, 0.3) && this.marca(x, z, 0.6) < 0) b = [x, z]; } this.eu = 1; return b; },
  suja() { const j = Terreno.jan; if (j) sujaPass({ x: (j[0] + j[2]) / 2, z: (j[1] + j[3]) / 2, hx: (j[2] - j[0]) / 2, hz: (j[3] - j[1]) / 2 }); else passDirty = true; },
  // ---------- o caminhão-pipa ----------
  chama(G) {
    const px = LOC.porteira.x, C = []; for (const o of G) if ((o & 1) && (((o / CW) | 0) & 1)) C.push(Piso.meioM(o)); if (!C.length) C.push(Piso.meioM([...G][0])); const perto = (x, z) => { let m = 1e9; for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [0, 2.4], [0, -2.4], [2.4, 0], [-2.4, 0]]) if (Florada.em(x + a, z + b)) return m; /* ninguém estaciona em cima das flores */ for (const q of C) { const d = Math.hypot(q[0] - x, q[1] - z); if (d < m) m = d; } return m; };
    const F = Frota.novo('agua', 0x3a78bc, 'agua', { e: null, gr: G, soVer: Duo.socio() }); F.R = Frota.caminho(perto, [4.4, 6, 9, 14, 24]); if (F.R) { let s = 0; for (let i = 0; i < F.R.P.length; i++) if (F.R.P[i][1] > 22) s = F.R.L[i]; F.s0 = Math.max(0, s - 4); } else F.R = Frota.rota(Vias.avenida(Math.max(px + 13, Math.min(62, camX + PX.wide() / 2 + 5)), px - 5)); F.s = F.fr; Frota.bota(F, 0); Frota.comeca(F, Frota.agua(F), C[0][0]);
  },
  // o melhor lugar para a mangueira: em pé na beira, com o bico para dentro
  beira(F) { let b = null, bd = 1e9; for (const o of F.gr) { const [x, z] = Piso.meioM(o); for (const [a, c] of [[0, -1], [1, 0], [-1, 0], [0, 1]]) { const X = x + a * 0.8, Z = z + c * 0.8; if (this.agua(Terreno.casa(X, Z)) || blocked(X, Z, 0.27)) continue; const d = dist(X, Z, F.x, F.z) + (c > 0 ? 1.5 : 0); if (d < bd) { bd = d; b = [X, Z, x - a * 0.35, z - c * 0.35]; } } } return b; },
  // quanto falta para a parte mais funda, para a água subir do fundo para a beira em qualquer tamanho de lago
  sobe(u) { let m = 0; const f = Terreno.sd; if (f) { const { CH, AG } = Sitio; for (let j = 0; j < f.h; j += 2) for (let i = 0; i < f.w; i += 2) { const o = ((j + f.b) >> 1) * CW + ((i + f.a) >> 1); if (o < CH.length && CH[o] === 10 && AG[o] === 1) m = Math.max(m, f.D[j * f.w + i] / 4); } } this.mm = Math.min(1.98, m) + 0.35; Terreno.uf.value = u <= 0 ? 0 : clamp(1 - (1 - u) * this.mm / 3.2, 0.002, 1); },
  cheio(mudo) { const { CH, AG } = Sitio; let n = 0; for (let o = 0; o < CH.length; o++) if (AG[o] === 1) { AG[o] = 2; n++; } Terreno.uf.value = 0; if (!n) return; const novo = !S.st.lagos; Sitio.grava('ch'); Terreno.redo(1); this.conta(); this.suja(); stat('lagos', 1); if (!P.veh && !Dentro.on) [P.x, P.z] = Sitio.perto(P.x, P.z); if (Dog.ha()) { [Dog.x, Dog.z] = Sitio.perto(Dog.x, Dog.z); Dog.path = null; } for (const k in Crew) { const c = Crew[k];[c.x, c.z] = Sitio.perto(c.x, c.z); } if (!mudo) { Snd.play('nivel'); P.body.sente('feliz', 3); toast(novo ? 'Sua fazenda tem água! Agora aparecem bichos na beira, e dá para soltar peixes aqui.' : 'Cheio até a beira!'); if (novo) { Confete.solta(50); Falas.fez('lago'); } } Vulto.L = Vulto.L.filter(q => rioOuLago(q.x, q.z)); saveLocal(); },
  passo(dt) {
    if (!S || !S.made || !Terreno.on) { this.eu = 0; return; } if (this.sv !== S) { this.sv = S; this.conta(); this.eu = 0; } if (this.eu && !Lenha.J && !Terreno.buraco0(P.x, P.z)) { this.eu = 0; this.suja(); } if ((this.prx -= dt) > 0) return; this.prx = 1.5; if (!this.N[1] || Lenha.J || mode === 'obra' || mode === 'fade' || Cap.on || Avo.on || Visita.on || Duo.socio()) return; const G = this.pronto(); if (!G) return;
    const [x] = Piso.meioM([...G][0]); if (Frota.longe(LOC.porteira.x) && Frota.longe(x)) { this.cheio(1); return; } if (Frota.ocupada()) return; this.chama(G);
  },
};
Object.assign(Terreno, {
  buraco0(x, z) { const o = this.casa(x, z); return o >= 0 && Sitio.CH[o] === 10 && Sitio.AG[o] > 0; },
  // refaz só o desenho do terreno, sem mexer no resto da fazenda
  redo(tudo) { if (tudo) Sitio.monta('c'); const T = Sitio.TT; if (T) this.pinta(T, Math.max(0, (Terras.X0 - FZ.x0) * 2 - 1), Math.max(0, (Terras.Z0 - FZ.z0) * 2 - 1), this.bc && !tudo ? 1 : 0); },
});
Frota.agua = function* (F) {
  const [A, B] = this.gente('posto'); yield* this.anda(F, F.R.fim, 7); this.parou(F); Som.perto('porta', F.x, F.z, 16); if (F.perto()) toast('O caminhão-pipa chegou!'); yield* this.espera(0.4); const b = Lago.beira(F) || [F.x, F.z + 2, F.x, F.z + 3];
  const q = Math.sign((b[0] - F.x) * Math.cos(F.ry) - (b[1] - F.z) * Math.sin(F.ry)) || 1, V = this.mundo(F, q * 0.9, -2.62), n = [Math.cos(F.ry) * q, -Math.sin(F.ry) * q]; F.valv = [V[0], V[1], n[0], n[1]];
  this.desce(A, ...this.mundo(F, q * 1.25, 1.7), F.ry); this.desce(B, ...this.mundo(F, -q * 1.25, 1.7), F.ry); yield* this.espera(0.3); const vA = this.mundo(F, q * 1.5, -2.62), vB = this.mundo(F, q * 1.62, -1.62); yield* this.junto(this.vai(A, vA[0], vA[1], 0.3), this.vai(B, vB[0], vB[1], 0.3)); this.olha(A, V[0], V[1]); this.olha(B, V[0], V[1]); A.p.do('cata', '', 0.7); yield* this.espera(0.55);
  const mg = this.mang(F); mg.L = A.rastro = [[A.x, A.z]]; F.fimM = () => { const a = A.p.g.rotation.y; return [A.x - Math.sin(a) * 0.12 + Math.cos(a) * 0.3, 0.92, A.z - Math.cos(a) * 0.12 - Math.sin(a) * 0.3]; }; F.puxa = 1; yield* this.vai(A, b[0], b[1], 0.35, 2.3); A.rastro = null; F.puxa = 0; this.olha(A, b[2], b[3]);
  const bico = () => { const a = A.ry; return [A.x + Math.sin(a) * 0.42, 0.62, A.z + Math.cos(a) * 0.42]; }; F.fimM = bico; this.fala(A, ['Pode abrir a água!', 'Manda ver!', 'Aqui está bom!']); A.p.do('aceno', '', 0.8); yield* this.espera(1); B.p.do('aperta', '', 0.9); this.olha(B, V[0], V[1]); Som.perto('bate', B.x, B.z, 12, 0.4); yield* this.espera(0.6); mg.fl = 1; mg.u = 0;
  const d = clamp(4 + Lago.N[1] / 90, 5, 10); let t = 0, sm = 0, ja = 0; while (t < d) { const dt = yield; t += dt; sm -= dt; if (!F.soVer) Lago.sobe(t / d); const p = bico(), a = A.ry; if (Math.random() < dt * 50) spark(p[0], 0.58, p[2], [0xbfe8f6, 0xffffff, 0x7cc4e8], 1, { s: 0.25, up: 0.5, r: 0.06, l: 0.42, dir: [Math.sin(a) * 1.9, Math.cos(a) * 1.9] }); if (sm <= 0) { sm = 0.5; Som.perto('agua', b[2], b[3], 16, 0.55); if (A.p.act <= 0.1) A.p.do('usa', '', 1.2); } if (!ja && t > d * 0.55) { ja = 1; this.fala(B, ['Está subindo!', 'Olha que beleza!', 'Falta pouco!']); } } mg.fl = 0; if (!F.soVer) Lago.cheio(0); B.p.do('aperta', '', 0.7); yield* this.espera(0.6); this.fala(A, ['Ficou lindo!', 'Isso vai encher de bicho!', 'Que lugar bom para descansar!']);
  const L = mg.L; let ac = 0, li = 0; F.fimM = () => [A.x + Math.sin(A.p.g.rotation.y) * 0.3, 0.86, A.z + Math.cos(A.p.g.rotation.y) * 0.3]; A.v = 0.65; while (L.length > 1 && li < 14) { const dt = yield; li += dt; ac += dt * 2.9; while (ac > 0 && L.length > 1) { const [x, z] = L[L.length - 1], e = dist(A.x, A.z, x, z); if (e > 0.01) A.ry = Math.atan2(x - A.x, z - A.z); if (e > ac) { A.x += (x - A.x) / e * ac; A.z += (z - A.z) / e * ac; ac = 0; } else { A.x = x; A.z = z; ac -= e; L.pop(); } } if (B.p.act <= 0) B.p.do('enrola', '', 0.9); } A.v = 0; this.olha(A, V[0], V[1]); A.p.do('mao', '', 0.5); yield* this.espera(0.4); this.mgSome(F); Som.perto('bate', V[0], V[1], 12, 0.4);
  if (F.perto() && !P.veh) { this.olha(B, P.x, P.z); B.p.do('aceno', '', 1.1); yield* this.espera(1); } yield* this.junto(this.vai(A, ...this.mundo(F, q * 1.25, 1.7), 0.3), this.vai(B, ...this.mundo(F, -q * 1.25, 1.7), 0.3)); this.sobe(A); this.sobe(B); Som.perto('porta', F.x, F.z, 16); yield* this.espera(0.4); this.partiu(F); if (F.s0 !== undefined) yield* this.anda(F, F.s0, 6); yield* this.embora(F);
};
{ const c = Frota.conclui; Frota.conclui = function () { const F = this.on; if (F && F.k === 'agua') { F.mudo = 1; if (!F.soVer && Lago.N[1]) Lago.cheio(1); this.fim(); return; } c.call(this); }; const f = Frota.fim; Frota.fim = function () { const F = this.on; f.call(this); if (F && F.k === 'agua') { if (Terreno.uf) Terreno.uf.value = 0; Lago.prx = 1.5; } }; const a = Frota.adianta; Frota.adianta = function (b) { a.call(this, b); if (Terreno.on) b(() => vehGeo('agua', 0x3a78bc)); }; }
{ const p = Quintal.passo; Quintal.passo = function (dt) { p.call(this, dt); Lago.passo(dt); }; const s = Obra.sai; Obra.sai = function (ok) { const a = Lago.N[0]; s.call(this, ok); if (mode !== 'play') return; if (Terreno.on) Terreno.redo(); /* agora sim aparece como está de verdade: marcado, cavado ou cheio */ const n = Lago.conta(); if (ok && n[0] > 0 && n[0] !== a) setTimeout(() => { if (mode === 'play') toast('O desenho está marcado no chão. Chegue perto e toque em Cavar.'); }, 900); }; }
