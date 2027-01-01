'use strict';
// ============================================================
// livre.js — a frente da fazenda é de quem joga: porteira, posto, pátio de carga, placas, pracinha, rancho, setas e ponto de ônibus mudam de lugar
// Cada peça é desenhada em volta do próprio centro e pode girar. Os lugares ficam em S.lay.it, como os das outras construções.
// ============================================================
const Livre = {
  g: {}, cols: {}, k: {}, lampId: {}, arvId: {},
  // [modelo, x, z, giro, tamanho, colisão (raio ou [x, z])] em relação ao centro da peça
  M: {
    porteira: [['portal', 0, 0, 0, 1]],
    posto: [['posto', 0, 0, 0, 1]],
    ponto: [['pontob', 0, 0, 0, 1, [1.5, 0.5]]],
    setas: [['setas', 0, 0, 0, 1, 0.14]], plantio: [['muralp', 0, 0, 0, 1, [1.35, 0.16]]],
    fogo: [['fogueira', 0, 0, 0, 1, [0.5, 0.5]], ['toco', -1.6, 0.6, 0, 1], ['toco', -1.5, -0.8, 0, 1], ['toco', -0.5, -1.4, 0, 1], ['toco', 0.9, -1.3, 0, 1], ['toco', 1.7, -0.3, 0, 1], ['toco', 1.5, 0.9, 0, 1]],
    get quintal() { const e = Rancho.etapa(), L = []; if (e > 1) L.push(['varalroupa', -2.6, -0.2, 0, 1, [1.35, 0.1]]); if (Rancho.n('laz')) L.push(['mv_rede', 1.7, 0.3, 0, 1, [1.4, 0.3]]); if (e > 2) L.push(['lampiao', -1.2, -1, 0, 1, [0.14, 0.14]]); return L; },
    praca: [['banco', -1.85, 0, Math.PI / 2, 1, [0.3, 0.7]], ['banco', 2.15, 0, -Math.PI / 2, 1, [0.3, 0.7]], ['floreira', -0.05, -2.15, 0, 1, [0.7, 0.28]], ['floreira', -1.85, -2.15, 0, 1, [0.7, 0.28]], ['lixeira', -1.8, 2.1, 0, 1, 0.2], ['ipe0', 0.15, 0.2, 0, 0.82, 0.35]],
  },
  C: { // colisões que não são do tamanho do modelo
    porteira: [[-2.1, 0, 0.28], [2.1, 0, 0.28]], posto: [[0, -1.36, 3.1, 0.12], [0.1, 0.42, 0.6, 0.26], [1.98, -0.88, 1.1, 0.22], [-3, -0.72, 0.1], [0.72, -0.72, 0.1], [3, -0.72, 0.1]],
  },
  L: { posto: [[-1.9, 0.2], [1.9, 0.2]], ponto: [[0, 0.25]] }, // onde a luz cai no chão
  IDS: ['porteira', 'posto', 'praca', 'ponto', 'setas', 'banca', 'rancho', 'fogo', 'quintal', 'plantio'],
  base: id => !(S && S.lay && S.lay.it && S.lay.it[id]), // está no lugar de sempre
  lamps() { return Object.values(this.lampId).flat(); }, arv() { return Object.values(this.arvId).flat(); },
  existe(id) { if (Sitio.noAr(id) || Zero.off(id)) return false; if (id === 'plantio') return Plantio.existe(); if (id === 'fogo') return !!S && Rancho.on(); if (id === 'quintal') return !!S && Rancho.on() && (Rancho.etapa() > 1 || Rancho.n('laz') > 0); if (id === 'rancho') return !S.obz || Rancho.on(); return Zero.tem(id); },
  tira(id) { const g = this.g[id]; if (g) { scene.remove(g); g.traverse(o => { if (o.geometry && o.userData.solto) { o.geometry.dispose(); } if (o.material && o.userData.placa) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } }); delete this.g[id]; } for (const c of this.cols[id] || []) delCol(c); this.cols[id] = []; delete this.lampId[id]; delete this.arvId[id]; const n = World.flats.length; World.flats = World.flats.filter(f => f.liv !== id); if (World.flats.length !== n || g) MapV.base = null; },
  TODAS: ['porteira', 'posto', 'praca', 'ponto', 'setas', 'rancho', 'fogo', 'quintal', 'plantio', 'patio', 'placa1', 'placa2', 'placa3', 'placa4'],
  // espalha os lugares pelas variáveis que o resto do jogo usa
  lugares() {
    const pt = (...a) => Sitio.pt(...a);
    POSTO.lug = [1.22, 1.98, 2.74].map(x => pt('posto', x, -0.8)); POSTO.frente = [1.22, 1.98, 2.74].map(x => pt('posto', x, -0.16)); POSTO.mesa = pt('posto', 0.1, -0.28); [MUR.x, MUR.z] = pt('posto', -1.95, -0.35);
    [FOGO[0], FOGO[1]] = pt('fogo', 0, 0); Rancho.BANCO = this.existe('fogo') || Sitio.noAr('fogo') ? [[-1.6, 0.6], [-1.5, -0.8], [-0.5, -1.4], [0.9, -1.3], [1.7, -0.3], [1.5, 0.9]].map(q => pt('fogo', ...q)) : []; this.bk = null;
    const U = { mural: ['posto', -1.95, 0.4], ponto: ['ponto', 0, 1], rancho: ['rancho', 0, 2.6], plantio: ['plantio', 0, 1] }; for (const o of POI) { if (U[o.id]) [o.x, o.z] = pt(...U[o.id]); else if (o.id === 'patio') [o.x, o.z] = Patio.pt(0.7, 15.4); else if (/^o\d$/.test(o.id)) [o.x, o.z] = pt('placa' + (+o.id[1] + 1), 0, 1.2); }
  },
  mapa: () => ({ mural: Sitio.pt('posto', -1.95, 0.45), patio: Patio.base() ? [11.5, 15.8] : Patio.pt(4, 17.4), rancho: Sitio.pt('rancho', 0, 2.7) }),
  // por onde a cerca da frente abre: porteira, ponto, saída e entrada dos caminhões e banca
  vaos() { const px = LOC.porteira.x, V = [[px - 3.4, px + 3.4]]; if (Zero.tem('ponto') || Zero.tem('praca')) V.push(this.base('ponto') && this.base('praca') && Zero.tem('ponto') ? [-14.6, -10] : Zero.tem('ponto') ? [LOC.ponto.x - 2.7, LOC.ponto.x + 2.7] : [0, 0]); if (Zero.tem('posto') && Patio.beira()) { const X = Sitio.onde('patio')[0], E = X + Patio.larg(); V.push([X - 10.6, X - 2.6]); if (X) V.push([E + 2.4, E + 9]); } if (Zero.tem('banca')) { const [bx, bz] = Sitio.pt('banca', 0, 1.5); if (bz > 9) V.push([bx - 2.6, bx + 2.6]); } for (const e of Vias.bocas()) V.push([e[0] - 1.05, e[1] + 1.05]); return V; },
  // calçamento de cada peça; o chão de terra fica com Sitio.auto
  piso(id) {
    const [X, Z] = Sitio.onde(id), r = Sitio.gi(id), c = rz(-18) - 2.1, R = (f, a, b, d, e, ...o) => { const q = rodaR([a, b, d, e], r); f(X + q[0], Z + q[1], X + q[2], Z + q[3], ...o); };
    if (id === 'porteira') flat(X - 1.6, c - 1.3, X + 1.6, c + 0.02, 0.05, 0x6d7080, 4);
    if (id === 'praca') { R(flat, -3.15, -2.7, 3.15, 2.7, 0.3, 0xcfc5b2, 3); R(flat, -3, -2.55, 3, 2.55, 0.2, 0xe6decf, 4); R(flat, -1.35, -1.5, 1.65, 1.5, 1.5, 0xe2cfae, 5); }
  },
  seta(x, z) { // as duas plaquinhas apontam para onde as coisas estão de verdade
    let y = 2.05; const O = []; for (const [t, id, bg, bd] of [['RANCHO', 'rancho', '#3f7f8e', '#1f4650'], ['ENTREGAS', 'posto', '#c23a2c', '#5b1f16']]) { if (S.obz && !(id === 'rancho' ? Rancho.on() : Zero.tem(id))) { if (id === 'rancho') y -= 0.78; continue; } const k = Sitio.onde(id)[0] < x ? -1 : 1, m = setaP(t, k, bg, bd); m.position.set(x + k * 0.34, y, z + 0.12); m.userData.placa = 1; O.push(m); y -= 0.78; } return O;
  },
  placaPosto() { const t = 'ENTREGAS', w = pxW(t, F10) + 14, m = signMesh(w, 18, (c, W, H) => { pxPlate(c, W, H, '#2f6b56', '#16382c', '#4f957a', '#22503f'); pxText(c, t, W / 2 + 1, 15, '#16382c', F10); pxText(c, t, W / 2, 14, '#fff6dc', F10); }); m.userData.placa = 1; return m; },
  // peças soltas, para carregar no dedo ou mostrar como vai ficar
  desenho(id) {
    const r = Sitio.gi(id), o = []; for (const [n0, x, z, ry, s] of this.M[id] || []) { const n = n0 === 'portal' && S.raiz ? 'portal_r' : n0, m = mesh(geoCor(n, Sitio.cor(id), Sitio.cor2(id)), MAT.std), q = Sitio.pt(id, x, z); m.position.set(q[0], 0, q[1]); m.rotation.y = ry + r * Math.PI / 2; m.scale.setScalar(s); o.push(m); } return o;
  },
  monta() {
    if (!scene || !World.scene) return; const sc = World.scene;
    for (const id of this.IDS) {
      const on = this.existe(id), key = !on ? '' : [...Sitio.onde(id), Sitio.cor(id), Sitio.cor2(id), id === 'setas' ? Sitio.onde('posto')[0] + '|' + Sitio.onde('rancho')[0] + '|' + Zero.tem('posto') + Rancho.on() : '', id === 'quintal' ? Rancho.etapa() + '|' + !!Rancho.n('laz') : id === 'plantio' ? Plantio.chave() : id === 'porteira' ? !!S.raiz : id.startsWith('c_') ? Cur.n(id.slice(2)) : '', S.obz ? 1 : 0].join(); if (this.k[id] === key) continue; this.k[id] = key; this.tira(id); if (!on) continue;
      const G = this.g[id] = new THREE.Group(), nf = World.flats.length, r = Sitio.gi(id), odd = r & 1; World.scene = G; this.piso(id); World.scene = sc; for (const m of G.children) m.userData.solto = 1; for (let i = nf; i < World.flats.length; i++) World.flats[i].liv = id; const cx = (x, z, a, b) => { const q = Sitio.pt(id, x, z); this.cols[id].push(b === undefined ? addCol(q[0], q[1], a) : odd ? addCol(q[0], q[1], b, a) : addCol(q[0], q[1], a, b)); };
      if (id !== 'banca' && id !== 'rancho') this.desenho(id).forEach((m, i) => { const [n, x, z, , , c] = this.M[id][i]; m.position.y = Math.max(relevo(m.position.x, m.position.z), -0.02); G.add(m); if (c) Array.isArray(c) ? cx(x, z, c[0], c[1]) : cx(x, z, c); if (/^ipe/.test(n)) this.arvId[id] = [[m.position.x, m.position.z, n]]; });
      for (const c of this.C[id] || []) cx(...c); if (this.L[id]) this.lampId[id] = this.L[id].map(([x, z]) => { const q = Sitio.pt(id, x, z); return { x: q[0], z: q[1], y: 0 }; });
      const [X, Z] = Sitio.onde(id); if (id === 'posto') { const m = this.placaPosto(), q = Sitio.pt(id, 0, -0.28); m.position.set(q[0], 2.92, odd ? Z + 0.6 : q[1]); G.add(m); } if (id === 'setas') for (const m of this.seta(X, Z)) G.add(m); if (id === 'plantio' && !(r & 1)) { const m = Plantio.quadro(), q = Sitio.pt(id, 0, r ? -0.14 : 0.14); m.position.set(q[0], 1.36, q[1]); if (!r) G.add(m); } scene.add(G); G.updateMatrixWorld(true); for (const m of G.children) if (m.userData.placa) pinSign(m); passDirty = true; MapV.base = null;
    }
    const pk = Patio.chave(); if (Patio.pk !== undefined && Patio.pk !== pk && !Sitio.noAr('patio')) Carga.carrega(); const rk = Rancho.chave(); if (Rancho.rk !== undefined && Rancho.rk !== rk) Rancho.monta(); if (typeof refreshBoards === 'function') refreshBoards(); Raiz.placa();
  },
  // tudo o que se mexe junto quando a peça é arrastada
  soltos(id) {
    const o = []; if (this.g[id]) o.push(this.g[id]); if (id === 'patio' && Patio.gr) o.push(Patio.gr); if (id === 'rancho' && Rancho.gr) o.push(Rancho.gr); if (/^placa/.test(id) && boards[+id[5] - 1]) o.push(boards[+id[5] - 1].g); if (id === 'porteira') { if (farmSign) o.push(farmSign.m); if (Raiz.pl) o.push(Raiz.pl); } return o;
  },
  // aparece na lista de Mover e pode ser tocada
  carta(id) { if (!Zero.ocupa(id)) return false; if (S.obz || id === 'fogo' || id === 'quintal' || id === 'plantio') return true; if (id === 'rancho') return Rancho.on() || S.lv >= ranLv() - 1; return !/^placa/.test(id) || +id[5] <= slotsFor(S.lv); },
  naRua(f) { for (let j = Math.max(FZ0, f[1]); j < Math.min(FZ.h, f[3]); j++) for (let i = Math.max(0, f[0]); i < Math.min(FZ.w, f[2]); i++) if (this.fora(i, j)) return true; return false; },
  // ---------- fregueses: da calçada até a banca, onde quer que ela esteja ----------
  trajeto(at, O) { // caminho a pé, desviando das construções; null quando não dá
    const q = rodaP(0, 1.55, at[2] | 0); if (at[1] + q[1] >= FZ.z0 + FZ.h) return { L: [] }; /* encostada na calçada: o freguês já para na porta dela */ const W = FZ.w, k0 = Vias.celula([at[0] + q[0], at[1] + q[1]]), pat = Zero.tem('posto') ? Sitio.foot('patio') : null, noPat = k => pat && (pat.so || [pat]).some(f => k % W >= f[0] && k % W < f[2] && ((k / W) | 0) >= f[1] && ((k / W) | 0) < f[3]); const gx = Zero.tem('porteira') ? Math.floor(LOC.porteira.x - FZ.x0) : -9, bom = k => { const i = k % W, j = (k / W) | 0; return (Math.abs(i - gx) < 2 && j >= FZ0 - 2) || Sitio.RU[k] || Sitio.CH[j * 2 * CW + i * 2] % 5 ? 2 : 0; }; return Vias.procura(k0, k => !Terras.M[k] ? 0 : bom(k) && (O[k] !== 1 || Math.abs(k % W - gx) < 2 || Sitio.RU[k]) ? 2 : O[k] !== 1 || this.fora(k % W, (k / W) | 0) ? 4 : noPat(k) ? 6 : 0, k => this.fora(k % W, ((k / W) | 0) + 1) || ((k / W) | 0) >= FZ.h - 1 ? 'rua' : '');
  },
  cam() { // guardado até alguma coisa mudar de lugar. Vazio quando a banca está de frente para a rua, sem nada no meio
    const at = Sitio.onde('banca'), key = at.join() + '|' + Sitio.rv + '|' + JSON.stringify(S.lay && S.lay.it || 0).length; if (this.bk === key) return this.bcam; this.bk = key; this.bt = null; this.bcam = null; if (!Zero.tem('banca')) return null; if (at[1] === 11.7 && !(at[2] | 0) && !S.obz) return null; const O = Sitio.ocupa('banca'), r = this.trajeto(at, O); if (!r) return null; const p0 = Sitio.pt('banca', 0, 1.55), P = [p0, ...(r.L.length ? Vias.reto(r.L).slice(1) : [])], f = P[P.length - 1]; f[1] = Math.max(f[1], 19); this.bcam = P.reverse(); return this.bcam;
  },
  pisado(x, z) { // a trilha de terra que os fregueses abrem
    const P = this.cam(); if (!P) return false; if (!this.bt) { this.bt = new Uint8Array(CW * CHH); for (let k = 0; k < P.length; k++) { const a = P[k], b = k ? P[k - 1] : [a[0], 20.5], x0 = Math.min(a[0], b[0]) - 0.95, x1 = Math.max(a[0], b[0]) + 0.95, z0 = Math.min(a[1], b[1]) - 0.95, z1 = Math.max(a[1], b[1]) + 0.95; for (let j = Math.max(0, Math.round((z0 - FZ.z0) * 2)); j < Math.min(CHH, Math.round((z1 - FZ.z0) * 2)); j++) for (let i = Math.max(0, Math.round((x0 - FZ.x0) * 2)); i < Math.min(CW, Math.round((x1 - FZ.x0) * 2)); i++) this.bt[j * CW + i] = 1; } } return this.bt[Math.floor((z - FZ.z0) * 2) * CW + Math.floor((x - FZ.x0) * 2)] === 1;
  },
  // guardar no galpão o que não é essencial: some da fazenda e volta quando a pessoa quiser
  GUARDA: ['praca', 'ponto', 'setas', 'fogo', 'quintal', 'plantio'],
  guardadas() { return this.GUARDA.filter(id => Zero.off(id) && (id === 'plantio' ? !!S.mp : id === 'fogo' || id === 'quintal' ? Rancho.on() : !S.obz || S.obz[id] >= 1 || id === 'setas')); },
  // regras de lugar: o que cada peça precisa para funcionar. Devolve '' quando cabe
  porque(id, at, f, O) {
    if (id === 'banca' && !(at[1] === 11.7 && !at[2] && !S.obz) && !this.trajeto(at, O)) return 'Os fregueses precisam de um caminho até a rua';
    return '';
  },
  fora: (i, j) => j >= FZ0 && FZ.z0 + j + 1 > rz(FZ.x0 + i + 0.5) - 3.35, // já é calçada ou rua
};
