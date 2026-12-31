'use strict';
// ============================================================
// lenha.js — cortar árvore e quebrar pedra com as próprias mãos, como quem planta e colhe: chegou perto, é só tocar
// A árvore volta. A pedra do terreno não: as novas vêm do rio, em beira.js
// S.fer = { machado: 1, picareta: 1 } ferramentas que a pessoa fez (2: de ferro, forjada em forja.js) · S.toco = { 'x|z': quando a árvore caiu } · S.gal = { d: dia, k: { 'x|z': 1 } } galhos já juntados hoje
// ============================================================
{
  // o que cai e o que fica: ipê, araucária, mangueira e tudo o que a pessoa plantou não se corta
  const toco = (n, r, c, d) => model(n, g => { g.c(r, r * 1.12, 0.26, 0, 0, 0, [c, d], { seg: 10 }); for (let i = 0; i < 4; i++) g.b(0.12, 0.09, 0.2, Math.sin(i * 1.7 + 0.5) * r, 0, Math.cos(i * 1.7 + 0.5) * r, c, { r: 0, ry: i * 1.7 + 0.5 }); g.c(r * 0.94, r * 0.94, 0.02, 0, 0.26, 0, 0xf0cd92, { seg: 10 }); g.c(r * 0.62, r * 0.62, 0.012, 0, 0.275, 0, 0xd9a462, { seg: 10 }); g.c(r * 0.32, r * 0.32, 0.012, 0, 0.284, 0, 0xf0cd92, { seg: 8 }); });
  toco('toco_a', 0.2, 0x7a5236, 0x9a6d48); toco('toco_b', 0.13, 0xd8d2c0, 0xf3efe2); toco('toco_p', 0.16, 0x6a4530, 0x8a6044);
  const broto = (n, t, c, y) => model(n, g => { g.c(t, t * 1.1, 0.14, 0, 0, 0, 0x7a5236, { seg: 10 }); g.c(t * 0.9, t * 0.9, 0.02, 0, 0.14, 0, 0xc89a5e, { seg: 10 }); g.c(0.035, 0.05, y, 0.06, 0.08, 0.05, 0x8a6a44, { seg: 6 }); for (const [x, h, z, r] of [[0.06, y + 0.1, 0.05, 0.24], [-0.1, y - 0.06, 0.1, 0.17], [0.22, y - 0.03, -0.02, 0.17]]) g.blob(r, x, h, z, c, { det: 1, seed: 2, sway: 0.4 }); });
  broto('broto_a', 0.19, [0x4b953c, 0xa8dc68], 0.5); broto('broto_b', 0.12, [0x7ab648, 0xcfe886], 0.46); broto('broto_p', 0.15, [0x2f7a4c, 0x7cc484], 0.44);
  // ferramentas: cabo de madeira que a pessoa mesma cortou e lâmina de pedra amarrada
  const cabo = (g, h) => { g.push(0, -0.3, 0.05, 0, 1, 0.9); g.b(0.05, h, 0.05, 0, -0.2, 0, [PAL.wood, PAL.woodL], { r: 0 }); }, corda = (g, y) => { for (let i = 0; i < 3; i++) g.b(0.085, 0.022, 0.085, 0, y + i * 0.032, 0, i % 2 ? 0xe8cf9a : 0xd0ae6c, { r: 0 }); };
  const PED = [[0x8f99a8, 0xc3cad8], [0xc3cad8, 0xf0f4fa], 0x7d8696], ACO = [[0x2f3646, 0x5d6880], [0xb8d2ea, 0xffffff], 0xd9893a]; // lâmina de pedra e, forjada na Ferraria, de ferro
  const lamina = (g, y, c) => { c = c || PED; g.b(0.06, 0.24, 0.21, 0, y - 0.02, -0.13, c[0], { r: 0.01 }); g.b(0.045, 0.34, 0.09, 0, y - 0.07, -0.275, c[1], { r: 0.01 }); g.b(0.07, 0.13, 0.09, 0, y + 0.03, 0.04, c[2], { r: 0.01 }); }, bico = (g, y, c) => { c = c || PED; for (const s of [-1, 1]) { g.push(0, y, 0, 0, 1, s * 0.34); g.b(0.06, 0.07, 0.22, 0, 0, s * 0.12, c[0], { r: 0.01 }); g.b(0.04, 0.045, 0.14, 0, 0.012, s * 0.28, c[1], { r: 0 }); g.pop(); } g.b(0.09, 0.11, 0.11, 0, y - 0.02, 0, c[2], { r: 0.01 }); };
  const T = (n, f) => { const g = new Geo(); f(g); _toolG[n] = g.build(); }; T('machado', g => { cabo(g, 0.78); g.push(0, 0, 0, Math.PI / 2, 1); lamina(g, 0.36); g.pop(); corda(g, 0.31); g.pop(); }); T('picareta', g => { cabo(g, 0.82); bico(g, 0.5); corda(g, 0.38); g.pop(); }); T('machado2', g => { cabo(g, 0.78); g.push(0, 0, 0, Math.PI / 2, 1); lamina(g, 0.36, ACO); g.pop(); g.b(0.075, 0.1, 0.075, 0, 0.26, 0, 0xb5452f, { r: 0 }); g.pop(); }); T('picareta2', g => { cabo(g, 0.82); bico(g, 0.5, ACO); g.b(0.075, 0.1, 0.075, 0, 0.36, 0, 0xb5452f, { r: 0 }); g.pop(); });
  // grandes, para mostrar na mão, na ficha e no Trem Bão
  const G = (n, f, w, c) => model(n, g => { g.push(-0.26, 0.05, 0, 0, 1, 0, -0.55); g.b(0.075, 0.95, 0.075, 0, 0, 0, [PAL.wood, PAL.woodL], { r: 0.01 }); if (c) { g.b(0.09, 0.12, 0.09, 0, 0.5, 0, 0xb5452f, { r: 0 }); g.b(0.09, 0.05, 0.09, 0, 0, 0, 0xb5452f, { r: 0 }); } g.push(0, w, 0, Math.PI / 2, 1.55); f(g, 0, c); if (!c) corda(g, -0.07); g.pop(); g.pop(); }); G('i_machado', lamina, 0.66); G('i_picareta', bico, 0.8); G('i_machado2', lamina, 0.66, ACO); G('i_picareta2', bico, 0.8, ACO);
}
const Lenha = {
  CAI: { oak0: ['a', 4], oak1: ['a', 4], oak2: ['a', 5], birch: ['b', 3], pine0: ['p', 4], pine1: ['p', 5], eucal: ['e', 8] }, PED: { rock0: 3, rock1: 5, seixo0: 3, seixo1: 5 }, FAZ: { machado: { madeira: 3, pedra: 2 }, picareta: { madeira: 3, pedra: 3 } },
  NMF: { machado: ['Machado', 'Cabo de madeira, lâmina de pedra e um bom nó. Chegue perto de uma árvore e ele já vem para a sua mão.'], picareta: ['Picareta', 'Boa para quebrar pedra. Chegue perto de uma e ela já vem para a sua mão.'] },
  FOL: { oak0: [0x3f8a3c, 0x92cf5c], oak1: [0x4b953c, 0xa3d561], oak2: [0x37833f, 0x82c65c], birch: [0x7ab648, 0xc6e27a], pine0: [0x2c6e4a, 0x6ab872], pine1: [0x2c6e4a, 0x6ab872], ipe0: [0xf0a81e, 0xffe25a], ipe1: [0xe0629a, 0xffb4d2], ipe2: [0x8f63d0, 0xc9a4f5], ipe3c: [0xe0629a, 0xffe25a], eucal: [0x5f9c7c, 0xb4dcae] },
  J: null, q: null, cai: [], t: 0, ass: '', // J: o trabalho de agora · q: a árvore ou pedra que está levando as batidas · cai: árvores tombando
  tem: k => !!(S && S.fer && S.fer[k]), ferr: k => S && S.fer && S.fer[k] > 1 ? k + '2' : k, forte: k => S && S.fer && S.fer[k] > 1 ? 1 : 0, hoje: () => S.day + S.time / 24, chave: e => e[1] + '|' + e[2],
  arv: e => Lenha.COPA.has(e[0]), COPA: new Set(['oak0', 'oak1', 'oak2', 'ipe0', 'ipe1', 'ipe2', 'ipe3c', 'mango', 'birch', 'pine0', 'pine1', 'araucaria', 'palm', 'eucal']), serve: e => !!(Lenha.PED[e[0]] || e.cv || Lenha.arv(e)), // e.bq: cova do Bosque de Corte · e.cv: cova vazia
  // ---------- quanto falta para crescer de novo: 0 inteira, 1 toco, 2 broto, 3 árvore nova ----------
  fase(e) { if (e.bq !== undefined) return 0; const t = S && S.toco && S.toco[this.chave(e)]; if (!t || e[5] || this.PED[e[0]]) return 0; const d = this.hoje() - t; return d < 0.9 ? 1 : d < 1.9 ? 2 : d < 3 ? 3 : 0; },
  // o que desenhar no lugar: [modelo, tamanho]
  molde(e) { const f = this.fase(e); if (!f) return [e[0], e[4]]; const c = this.CAI[e[0]]; return !c ? [e[0], e[4]] : f === 1 ? ['toco_' + c[0], e[4]] : f === 2 ? ['broto_' + c[0], e[4]] : [e[0], e[4] * 0.56]; },
  corta(e) { return !e[5] && !!this.CAI[e[0]]; },
  // refaz só o pedaço do mapa onde ela está. vaza: tira do desenho, porque ela está solta, levando batida
  troca(e, vaza) {
    if (e.bq !== undefined) { Bosque.mostra(e, !vaza); return; } if (e[6] !== undefined) { Beira.mostra(e, !vaza); return; } const g = Sitio.gd; if (!g) return; const k = Math.floor(e[1] / 20) + ',' + Math.floor(e[2] / 20), m = g.children.find(m => m.userData.k === k); if (!m) return; const L = m.userData.L.filter(q => !(q[1] === e[1] && q[3] === e[2])); if (!vaza) { const [n, s] = this.molde(e); L.push([tpl(n), e[1], 0, e[2], e[3], s]); }
    g.remove(m); m.geometry.dispose(); if (L.length) { const B = new Batch(20); B.ch[k] = L; B.finish(g); }
  },
  // ---------- o que está perto ----------
  galho: e => !(S.gal && S.gal.d === S.day && S.gal.k[Lenha.chave(e)]),
  // dá para fazer alguma coisa aqui? devolve o que o botão mostra
  acao(e) {
    if (e.cv) return { k: 'planta', t: 'Plantar', ic: 'eucalipto' }; if (this.PED[e[0]]) { if (this.tem('picareta')) return e[5] ? null : { k: 'quebra', t: 'Quebrar', ic: 'picareta' }; if (!Mate.falta(this.FAZ.picareta)) return { k: 'picareta', t: 'Fazer picareta', ic: 'picareta' }; return !e[5] && this.galho(e) ? { k: 'cata', t: 'Catar pedras', ic: 'pedra' } : { k: 'picareta', t: 'Fazer picareta', ic: 'picareta' }; }
    if (this.fase(e)) return null; if (this.tem('machado') && this.corta(e)) return { k: 'corta', t: 'Cortar', ic: 'machado' }; if (!this.tem('machado') && !Mate.falta(this.FAZ.machado)) return { k: 'machado', t: 'Fazer machado', ic: 'machado' }; return this.galho(e) ? { k: 'galho', t: 'Juntar galhos', ic: 'tora' } : this.tem('machado') ? null : { k: 'machado', t: 'Fazer machado', ic: 'machado' };
  },
  // tudo o que dá para tocar: o que está no terreno e o que o rio trouxe
  todas: () => Beira.L.length || Bosque.g ? Sitio.DE.concat(Beira.L, Bosque.L, Bosque.cv) : Sitio.DE,
  alvo(r) { const x = P.x + Math.sin(P.ry) * 0.3, z = P.z + Math.cos(P.ry) * 0.3; let b = null, bd = r || 1.3; for (const e of this.todas()) { if (Math.abs(e[1] - x) > 2 || Math.abs(e[2] - z) > 2 || !this.serve(e)) continue; const d = dist(x, z, e[1], e[2]); if (d < bd && this.acao(e)) { bd = d; b = e; } } return b; },
  ctx() {
    if (this.J) return { k: 'poi', o: this.oj || (this.oj = { id: 'z:lenha', x: 0, z: 0, r: 2, f: () => { if (this.J && this.J.pare) this.para(); } }), t: this.J.tt ? this.J.tt : this.J.k === 'corta' ? 'Cortando' : this.J.k === 'quebra' ? 'Quebrando' : 'Fazendo', ic: this.J.ic }; if (P.x > 45) return null; const e = this.alvo(); if (!e) return null; const a = this.acao(e); return { k: 'poi', o: { id: 'z:' + a.k, x: e[1], z: e[2], r: 1.6, f: () => this.age(e) }, t: a.t, ic: a.ic };
  },
  mira(at) { // a árvore ou a pedra debaixo do dedo: pelo tronco ou pela copa
    let b = null, bd = 1; for (const [h, r] of [[0.35, 0.55], [0.8, 0.5], [2, 0.85]]) { const q = at(h); for (const e of this.todas()) { const p = this.PED[e[0]] || e.cv; if (Math.abs(e[1] - q[0]) > 1 || Math.abs(e[2] - q[1]) > 1 || (p && h > 1) || !this.serve(e)) continue; const d = dist(q[0], q[1], e[1], e[2]) / r; if (d < bd && this.acao(e)) { bd = d; b = e; } } } return b;
  },
  toca(at) { const b = this.mira(at); if (!b) return false; this.vai(b); return true; },
  // o melhor lado para bater: ao lado do tronco, para a pessoa e a lâmina aparecerem
  lado(e, o) { let b = null, bd = 1e9; const p = this.PED[e[0]]; o = o || P; for (const [a, c, w] of e.cv ? [[-0.6, 0.1, 0], [0.6, 0.1, 0], [0, 0.66, 0.2], [0, -0.66, 0.4]] : p ? [[-0.8, 0.1, 0], [0.8, 0.1, 0], [0, 0.85, 0.3], [0, -0.85, 0.6]] : [[-0.86, 0.1, 0], [0.86, 0.1, 0], [-0.62, 0.66, 0.5], [0.62, 0.66, 0.5], [0, 0.95, 1.1], [0, -0.9, 2.4]]) { const x = e[1] + a, z = e[2] + c; if (blocked(x, z, 0.28)) continue; const d = dist(o.x, o.z, x, z) + w; if (d < bd) { bd = d; b = [x, z]; } } return b; },
  vai(e) { const a = this.acao(e); if (!a) return false; const l = this.lado(e); if (!l) { if (dist(P.x, P.z, e[1], e[2]) < 1.4) { this.age(e, 1); return true; } return false; } return this.anda(e, l); },
  // o mapa do caminho é de meio em meio metro: quando nenhum ponto cai bem perto, serve o seguinte
  anda(e, l) { return goTo(l[0], l[1], caminhoPe(P.x, P.z, l[0], l[1], 0.2) ? 0.2 : 0.45, () => { if (this.acao(e)) this.age(e, 1); }); },
  // já está bem colocado, ou precisa dar um passo para o lado?
  age(e, ja) {
    const a = this.acao(e); if (!a || this.J) return; if (!ja && (a.k === 'corta' || a.k === 'quebra')) { const d = dist(P.x, P.z, e[1], e[2]), l = (d > 1.08 || P.z < e[2] - 0.45) && this.lado(e); if (l && dist(P.x, P.z, l[0], l[1]) > 0.25 && this.anda(e, l)) return; } stopAll(); P.ry = Math.atan2(e[1] - P.x, e[2] - P.z);
    if (a.k === 'machado' || a.k === 'picareta') { this.faz(a.k); return; } if (a.k === 'galho' || a.k === 'cata') { this.junta(e, a.k); return; } if (a.k === 'planta') { Bosque.planta(e); return; }
    const n = Math.max(1, (a.k === 'corta' ? [4, 3, 2][reach()] - this.forte('machado') : [3, 3, 2][reach()] - this.forte('picareta')) - (temRaiz() ? 1 : 0)); // com a lâmina do vô, uma batida a menos
    this.J = { k: a.k, e, n, n0: n, t: 0.12, ic: a.ic }; if (this.q) this.solta();
  },
  junta(e, k) {
    const g = k === 'galho', it = g ? 'madeira' : 'pedra'; if (!S.gal || S.gal.d !== S.day) S.gal = { d: S.day, k: {} }; if (e[6] !== undefined) Beira.tira(e); else S.gal.k[this.chave(e)] = 1; P.body.do(g ? 'apanha' : 'cata', '', 0.52); Gesto.depois(g ? 0.24 : 0.17, () => { buzz(8); Snd.play(g ? 'corta' : 'terra'); spark(e[1], g ? 1.9 : 0.4, e[2], g ? this.FOL[e[0]] || [0x3f8a3c, 0x92cf5c] : [0xcfc8ba, 0x9d978c], 9, { s: 1.4, up: 1.2, r: 0.08, l: 0.9, w: 1.2 }); }); Mate.ganha(it, 2, e[1], g ? 0.7 : 0.3, e[2]); stat('galhos', 1); this.dicaF(g ? 'machado' : 'picareta');
  },
  dicaF(k) { if (this.tem(k) || Mate.falta(this.FAZ[k]) || S.seen['fz_' + k]) return; S.seen['fz_' + k] = 1; toast(k === 'machado' ? 'Já dá para fazer um machado: chegue perto de uma árvore.' : 'Já dá para fazer uma picareta: chegue perto de uma pedra.'); },
  // ---------- fazer a ferramenta ----------
  faz(k) {
    if (this.tem(k)) return; const c = this.FAZ[k], f = Mate.falta(c); if (f) { Snd.play('erro'); const o = Object.keys(f)[0]; toast(`${this.NMF[k][0]}: ${Mate.txt(c)}. ${f[o] > 1 || Object.keys(f).length > 1 ? 'Faltam' : 'Falta'} ${Mate.txt(f)}. ${o === 'pedra' ? 'Procure uma pedra no chão.' : 'Junte galhos nas árvores.'}`); return; } Mate.gasta(c); this.J = { k: 'faz', f: k, n: 3, t: 0.05, ic: k };
  },
  pronta(k) {
    S.fer = S.fer || {}; S.fer[k] = 1; stat('fer_' + k, 1); addXp(8); const de = [P.x + Math.sin(P.ry) * 0.5, 0.4, P.z + Math.cos(P.ry) * 0.5]; saveLocal();
    Gesto.ergue(Gesto.coisa(k), de, () => sheet(Gesto.ficha({ tag: 'Ferramenta feita por você!', c: '#cfe6a8', im: img('i:' + k), nm: this.NMF[k][0], tx: this.NMF[k][1], bt: '<button class="btn go" data-s="x">Vamos lá</button>' }), { c: 'fala', f: () => closeSheet() }), 1);
  },
  // ---------- batidas ----------
  prende(e) { this.q = this.solto(e); },
  solto(e) { // tira a árvore do desenho do mapa e deixa uma só dela, solta, para balançar
    const g = new THREE.Group(), m = mesh(geo(e[0]), MAT.std); m.rotation.y = e[3]; m.scale.setScalar(e[4]); g.position.set(e[1], 0, e[2]); g.add(m); scene.add(g); this.troca(e, 1); return { e, g, m, b: 0, dx: 0, dz: 0, ped: !!this.PED[e[0]] };
  },
  solta() { const q = this.q; if (!q) return; this.q = null; scene.remove(q.g); if (!q.caiu) this.troca(q.e); },
  para() { const J = this.J; this.J = null; if (J && J.k === 'faz') for (const k in this.FAZ[J.f]) Mate.poe(k, this.FAZ[J.f][k]); if (J && J.fim) J.fim(); if (this.q && !this.q.caiu) this.solta(); },
  bate(J) {
    const e = J.e, q = this.q, a = J.k === 'corta', ux = e[1] - P.x, uz = e[2] - P.z, d = Math.hypot(ux, uz) || 1; if (!q) return; q.b = 1; q.dx = ux / d; q.dz = uz / d; J.n--; const px = e[1] - q.dx * 0.24, pz = e[2] - q.dz * 0.24; Snd.play(a ? 'machada' : 'picareta'); buzz(12);
    spark(px, a ? 0.55 : 0.4, pz, a ? [0xf0cd92, 0xd9a462, 0xfff0cc] : [0xffffff, 0xcfc8ba, 0x9d978c, 0xffe9a0], a ? 8 : 10, { s: 1.9, up: 2.2, r: 0.065, l: 0.55 }); if (a) spark(e[1], 2.5 * e[4], e[2], this.FOL[e[0]], 5, { s: 0.7, up: 0.3, r: 0.085, g: 1.6, l: 1.3, w: 1.7 }); if (J.n <= 0) { this.J = null; if (a) this.derruba(q); else this.quebra(q); }
  },
  derruba(q) { this.q = null; this.tomba(q); stat('arvores', 1); addXp(3); P.body.sente('feliz', 1.8); },
  tomba(q, fim) { // tomba para o lado contrário de quem corta, quase sempre de lado, para dar para ver. fim: o que a turma faz com a árvore no chão
    const e = q.e, sx = q.dx >= 0 ? 1 : -1, z = clamp(q.dz, -0.3, 0.3), l = Math.hypot(1, z); q.caiu = 1; q.ax = new THREE.Vector3(z / l, 0, -sx / l); q.fx = sx / l; q.fz = z / l; q.t = 0; q.fim = fim; this.cai.push(q); if (e.bq !== undefined) Bosque.cortou(e.bq); else { S.toco = S.toco || {}; S.toco[this.chave(e)] = +this.hoje().toFixed(3); this.troca(e); this.ass = this.assina(); } if (!q.longe) Snd.play('tomba');
  },
  quebra(q) {
    const e = q.e, n = this.PED[e[0]] + (Zero.raiz('mata') ? 1 : 0); q.caiu = 1; this.q = null; scene.remove(q.g); if (e[6] !== undefined) Beira.tira(e); else { Sitio.DE = Sitio.DE.filter(p => p !== e); Sitio.grava('de'); this.choque(e); } Snd.play('racha'); buzz([14, 20, 26]); spark(e[1], 0.3, e[2], [0xd8d2c6, 0x9d978c, 0xf4f0e8], 20, { s: 2.4, up: 2.6, r: 0.1, l: 0.7 }); spark(e[1], 0.1, e[2], 0xe6dfd0, 6, { s: 0.9, up: 0.5, r: 0.2, grow: 1.6, g: 0.3, l: 0.7 }); Mate.ganha('pedra', n, e[1], 0.4, e[2]); stat('pedras', 1); addXp(3); P.body.sente('feliz', 1.4); if (e[6] === undefined && !S.seen.rio) { S.seen.rio = 1; toast('Pedra do terreno não volta. Quem traz outras é o rio, na beira, depois da chuva.'); } else this.dicaF('machado');
  },
  // pedra quebrada não tranca mais o caminho
  choque(e) { const L = Sitio.cols.d, i = L.findIndex(c => c && Math.abs(c.x - e[1]) < 0.01 && Math.abs(c.z - e[2]) < 0.01); if (i >= 0) { delCol(L[i]); L.splice(i, 1); } },
  // ---------- relógio ----------
  assina() { if (!S || !S.toco) return ''; let s = ''; const t = this.hoje(); for (const k in S.toco) { const d = t - S.toco[k]; s += d < 0.9 ? 1 : d < 1.9 ? 2 : d < 3 ? 3 : 4; } return s; },
  confere() { // passou o dia: o toco brota, o broto vira árvore
    if (!S.toco || mode === 'obra') return; const a = this.assina(); if (a === this.ass) return; const v = this.ass; this.ass = a; if (!v) return; const t = this.hoje(); for (const e of Sitio.DE) { const k = this.chave(e); if (e[5] || S.toco[k] === undefined) continue; if (!this.fase(e)) delete S.toco[k]; this.troca(e); } for (const k in S.toco) if (t - S.toco[k] > 3) delete S.toco[k]; this.ass = this.assina();
  },
  passo(dt) {
    for (let i = this.cai.length - 1; i >= 0; i--) { const q = this.cai[i], e = q.e; q.t += dt; const k = Math.min(1, q.t / 0.78), a = k * k * 1.42 + (k >= 1 ? Math.sin(Math.min(1, (q.t - 0.78) / 0.24) * Math.PI) * -0.09 : 0); q.g.quaternion.setFromAxisAngle(q.ax, a); q.g.position.set(e[1] + q.fx * 0.12 * k, 0.24 * (1 - k * 0.4), e[2] + q.fz * 0.12 * k);
      if (k >= 1 && !q.bum) { q.bum = 1; if (!q.longe) { Snd.play('baque'); if (!q.fim) buzz([26, 20, 14]); } for (const h of [0.8, 1.6, 2.4, 3]) { const x = e[1] + q.fx * h, z = e[2] + q.fz * h; spark(x, 0.25, z, this.FOL[e[0]], 8, { s: 2, up: 2.2, r: 0.1, g: 3, l: 1, w: 0.9 }); spark(x, 0.08, z, 0xe6d3ac, 2, { s: 0.8, up: 0.5, r: 0.2, grow: 1.7, g: 0.3, l: 0.8 }); } }
      if (q.t > 1.12) { this.cai.splice(i, 1); scene.remove(q.g); const n = this.CAI[e[0]][1] + (Zero.raiz('mata') ? 1 : 0), x = e[1] + q.fx * 1.4, z = e[2] + q.fz * 1.4; for (let j = 0; j < 3; j++) spark(e[1] + q.fx * (0.7 + j), 0.4, e[2] + q.fz * (0.7 + j), [0xffffff, 0xffe27a, 0xf0cd92], 5, { s: 1.3, up: 2, r: 0.12, grow: 1.4, l: 0.6 }); if (q.fim) { q.fim(x, z); continue; } Mate.ganha('madeira', n, x, 0.4, z); if (e.bq !== undefined) Bosque.segue('L'); else if (S.st.arvores === 1) toast('O toco fica ali e brota sozinho. Em poucos dias a árvore volta.'); this.dicaF('picareta'); } }
    const treme = q => { q.b = Math.max(0, q.b - dt * 2.6); const w = Math.sin(simT * 34) * q.b * q.b; if (q.ped) { q.g.position.x = q.e[1] + w * 0.05; q.g.scale.setScalar(1 - q.b * 0.05); } else { q.g.rotation.z = -w * 0.045 * (q.dx || 1); q.g.rotation.x = w * 0.045 * q.dz; } }; if (this.q) treme(this.q); for (const k in Crew) { const j = Crew[k].j; if (j && j.q && !j.q.caiu) treme(j.q); }
    const J = this.J; if (J) { if (mode !== 'play' || P.veh || Dentro.on || inp.m > 0.2 || P.path || Gesto.on) { this.para(); return; } if (J.o) J.o(J, dt); else if ((J.t -= dt) <= 0) {
      if (J.k === 'faz') { if (J.n-- <= 0) { this.J = null; this.pronta(J.f); return; } P.body.do('usa', 'martelo', 0.34); J.t = 0.38; const x = P.x + Math.sin(P.ry) * 0.5, z = P.z + Math.cos(P.ry) * 0.5; Gesto.depois(0.14, () => { Snd.play('martelo'); buzz(9); spark(x, 0.4, z, [0xf0cd92, 0xcfc8ba, 0xffffff], 8, { s: 1.5, up: 2.2, r: 0.07, l: 0.5 }); }); }
      else { const ped = J.k === 'quebra', d = ped ? 0.46 : 0.44; if (!this.q || this.q.e !== J.e) this.prende(J.e); P.ry = Math.atan2(J.e[1] - P.x, J.e[2] - P.z); P.body.do(ped ? 'picareta' : 'machada', this.ferr(J.ic), d); J.t = d + 0.03; Gesto.depois(ped ? 0.2 : 0.19, () => { if (this.J === J) this.bate(J); }); } } }
    if ((this.t -= dt) < 0) { this.t = 1.4; if (!J && !Dentro.on && mode !== 'obra') Beira.passo(); if (!J && !Dentro.on && !Visita.on) this.confere(); if (mode === 'play' && !Visita.on && !Avo.on && !sheetOn) Mate.garante(); }
    Lenhador.passo(dt); Bosque.passo(dt); Turma.passo(dt); Lavra.confere(dt); Tempero.ronda(dt); Degrau.passo(dt); Usado.passo(dt); Pregao.ronda(dt);
  },
  guia(k, T) { // o machado pede madeira e pedra: primeiro o que falta, depois uma árvore
    const f = this.tem('machado') ? null : Mate.falta(this.FAZ.machado); return Canteiro.mao(f && f.pedra && !f.madeira ? 'pedra' : 'madeira', T);
  },
  // ---------- quando falta material: levar até a árvore ou a pedra mais perto ----------
  // a pessoa chegou aonde a ajuda mandou, mas quem ficou com o botão foi outra coisa (uma moita, uma obra ao lado): por hoje, a ajuda escolhe outra
  ev: {}, ne: '', nv: 0, nada(e) { const c = this.chave(e); if (this.ne !== c || P.path || dist(P.x, P.z, e[1], e[2] + 0.5) > 0.9) { this.ne = c; this.nv = 0; } else if (++this.nv > 7) { this.ev[c] = S.day; this.nv = 0; } },
  perto(k) { let b = null, bd = 1e9; for (const e of this.todas()) { const p = !!this.PED[e[0]]; if (p !== (k === 'pedra') || !(p || this.arv(e))) continue; const a = this.acao(e); if (!a || (this.FAZ[a.k] && Mate.falta(this.FAZ[a.k]))) continue; const d = dist(P.x, P.z, e[1], e[2]) + (a.k === 'galho' && this.tem('machado') ? 60 : 0) + ([[-1, 0], [1, 0], [0, 1], [0, -1]].some(q => tileAt(e[1] + q[0], e[2] + q[1]) >= 0) ? 30 : 0) + (this.ev[this.chave(e)] === S.day ? 60 : 0); /* encostada na roça, o canteiro ao lado fica com o botão: a ajuda manda para lá só se não houver outra */ if (d < bd) { bd = d; b = e; } } return b; },
  leva(k) {
    if (Dentro.on) { Dentro.sai(() => this.leva(k)); return; } if (P.veh) { toast('Saia do veículo para trabalhar.'); return; } if (P.x > 45) { toast(k === 'pedra' ? 'As pedras ficam na sua fazenda.' : 'As árvores ficam na sua fazenda.'); return; } const e = this.perto(k); if (!e && k === 'pedra' && Lavra.tem()) { Lavra.vai(); return; } if (!e || !this.vai(e)) toast(k === 'pedra' ? 'As pedras daqui acabaram. O rio traz mais, principalmente depois da chuva.' + (Mate.loja() ? ' O Trem Bão entrega.' : '') : 'Por hoje as árvores acabaram. Os tocos brotam em poucos dias.' + (Mate.loja() ? ' O Trem Bão entrega madeira.' : ''));
  },
  zera() { this.J = null; if (this.q) scene.remove(this.q.g); this.q = null; for (const q of this.cai) scene.remove(q.g); this.cai = []; this.ass = this.assina(); this.t = 0; Beira.limpa(); Bosque.k = Lenhador.k = Lavra.k = Forja.k = 'x'; Lenhador.pr = 0; for (const k in Crew) if (Crew[k].j) Turma.livra(Crew[k]); },
};
