'use strict';
// ============================================================
// terras.js — a fazenda cresce: terras vizinhas que dá para comprar, com o morro e a mata saindo do caminho
// S.terra = { o1: 1, … } (o que já foi comprado). Sem isso, tudo fica como sempre foi.
// S.tn = { o1: 'nome' } (o nome que a pessoa deu). Antes da compra a terra não tem nome: quem batiza é quem compra. O nm da lista é só a sugestão.
// ============================================================
const TERRAS = [
  { id: 'o1', nm: 'Baixada do Ingá', x0: -60, z0: -16.5, x1: -36, z1: 19.5, p: 14000, lv: 5, pl: { '': [-37.35, -6.4] }, ds: 'Terra plana na beira da avenida.' },
  { id: 'n1', nm: 'Chapada dos Ipês', x0: -36, z0: -40.5, x1: 0, z1: -16.5, p: 68000, lv: 8, pl: { '': [-3.5, -17.35] }, ds: 'O morro atrás da casa, do lado do poente.' },
  { id: 'n2', nm: 'Beira do Rio', x0: 0, z0: -40.5, x1: 37, z1: -16.5, p: 260000, lv: 10, pl: { '': [17.6, -17.35], n1: [0.85, -29] }, ds: 'Acompanha o rio acima, com vista para a água.' },
  { id: 'no1', nm: 'Mata do Sabiá', x0: -60, z0: -40.5, x1: -36, z1: -16.5, p: 820000, lv: 12, pl: { o1: [-48, -17.35], n1: [-37.35, -29] }, ds: 'Onde o sabiá canta mais cedo.' },
  { id: 'o2', nm: 'Campo das Garças', x0: -84, z0: -16.5, x1: -60, z1: 19.5, p: 2600000, lv: 15, pl: { o1: [-61.35, 4] }, ds: 'O maior trecho de frente para a avenida.' },
  { id: 'no2', nm: 'Alto da Serra', x0: -84, z0: -40.5, x1: -60, z1: -16.5, p: 7800000, lv: 18, pl: { o2: [-72, -17.35], no1: [-61.35, -29] }, ds: 'O último pedaço, lá onde a estrada some.' },
];
const TERRAB = {}; TERRAS.forEach(t => TERRAB[t.id] = t);
Object.assign(Terras, {
  M: new Uint8Array(FZ.w * FZ.h), sig: null, pl: [], arv: [], gr: null,
  nome: id => (S && S.tn && S.tn[id]) || TERRAB[id].nm, batiza(id, t) { askName(t || 'Que nome você dá para esta terra?', this.nome(id), v => { v = limpo(v).slice(0, 20); if (!v) return; S.tn = Object.assign({}, S.tn, { [id]: v }); Snd.play('fita'); toast(v + ' agora é sua!'); saveLocal(); if (Phone.on) Phone.draw(true); }, 20); },
  tem: id => !!(S && S.terra && S.terra[id]), n() { return TERRAS.filter(t => this.tem(t.id)).length; },
  area() { return Math.round(F1.w * FZ.h * 0 + 73 * 36 + this.R.reduce((a, t) => a + (t.x1 - t.x0) * (t.z1 - t.z0), 0)); },
  // vizinha de alguma coisa que já é sua
  perto(t) { return Object.keys(t.pl).filter(k => !k || this.tem(k)); }, livres() { return TERRAS.filter(t => !this.tem(t.id) && this.perto(t).length); },
  dono(i, j) { return i >= 0 && j >= 0 && i < FZ.w && j < FZ.h && this.M[j * FZ.w + i] === 1; }, de(x, z) { return TERRAS.find(t => x > t.x0 && x < t.x1 && z > t.z0 && z < t.z1); },
  cobre(f) { for (let j = Math.max(0, f[1]); j < Math.min(FZ.h, f[3]); j++) for (let i = Math.max(0, f[0]); i < Math.min(FZ.w, f[2]); i++) if (!this.M[j * FZ.w + i]) return false; return true; },
  aplica() { // chamado sempre que uma fazenda abre ou cresce
    const L = TERRAS.filter(t => this.tem(t.id)), s = L.map(t => t.id).join(); if (s === this.sig) return false; const era = this.sig; this.sig = s; this.R = L; this.X0 = Math.min(-36, ...L.map(t => t.x0)); this.Z0 = Math.min(-16.5, ...L.map(t => t.z0));
    this.M.fill(0); for (const r of [{ x0: -36, z0: -16.5, x1: 37, z1: 19.5 }, ...L]) for (let j = Math.round(r.z0 - FZ.z0); j < Math.round(r.z1 - FZ.z0); j++) this.M.fill(1, j * FZ.w + r.x0 - FZ.x0, j * FZ.w + r.x1 - FZ.x0);
    passDirty = true; if (scene && World.scene && (era !== null || s)) this.chao(); if (scene && World.scene) this.mata(); this.placas(); MapV.base = null; return true;
  },
  chao() { // o morro abaixa onde a terra é sua, e o mundo continua além dela
    const O = this.X0 < -36, N = this.Z0 < -16.5, T = World.ter; if (O && !T.o) T.o = pedacoTerra(World.scene, -111.6, -62, -44, 74); if (N && !T.n) T.n = pedacoTerra(World.scene, -111.6, 62, -68, -44); if (!O && T.o) { T.o.fora(); T.o = null; } if (!N && T.n) { T.n.fora(); T.n = null; } for (const k in T) if (T[k]) T[k].refaz();
    const rio = this.tem('n2'); if (rio !== !!World.agua.alto) World.agua.refaz(rio); if (O && !this.rua) { const sc = World.scene, g = this.rua = new THREE.Group(), n = World.flats.length; World.scene = g; Frente.oeste(); World.scene = sc; for (let i = n; i < World.flats.length; i++) World.flats[i].oe = 1; sc.add(g); g.updateMatrixWorld(true); } else if (!O && this.rua) { World.scene.remove(this.rua); this.rua.traverse(o => o.geometry && o.geometry.dispose()); this.rua = null; World.flats = World.flats.filter(f => !f.oe); }
  },
  // a mata em volta: só existe até onde a vista alcança
  extra() { // árvores além do que o mundo antigo já tinha
    if (this.ex) return this.ex; const r = mulberry32(5150), L = [], K = ['oak0', 'oak1', 'oak2', 'pine0', 'pine1', 'araucaria', 'birch', 'ipe0', 'oak0', 'ipe1', 'pine0', 'oak1', 'ipe2', 'mango'], tuf = []; const F = (n, x, z) => tuf.push([n, x, z]);
    for (let z = -64; z < 20; z += 2.5) for (let x = -108; x < 52; x += 2.7) { const X = x + r() * 1.9, Z = z + r() * 1.7, n = K[(r() * K.length) | 0], ry = r() * 6, s = 0.95 + r() * 0.4, moita = r(), q = r(); if (!((X < -47 && Z < 19.6) || (Z < -29.5 && X < 39)) || (Math.abs(X - RIVER(Z)) < 5.6)) continue; if (moita < 0.16) L.push([['bush0', 'bush1', 'bush2', 'rock0'][(q * 4) | 0], X, Z, ry, 0.9 + q * 0.3]); else L.push([n, X, Z, ry, s]); }
    for (let i = 0; i < 2600; i++) { const x = -86 + r() * 123, z = -42 + r() * 61.5, k = r(); if (x > -46 && z > -17.6) continue; if (x > -36.5 && z > -16.5) continue; F(k < 0.7 ? 'tufo' + ((k * 100 | 0) % 3) : 'flor' + ((r() * 4) | 0), x, z); } World.tuf.push(...tuf); return this.ex = L;
  },
  mata() {
    if (this.gr) { World.scene.remove(this.gr); for (const m of this.gr.children) m.geometry.dispose(); this.gr = null; } for (const c of this.cols || []) delCol(c); this.cols = []; const placa = TERRAS.flatMap(t => this.tem(t.id) ? [] : Object.values(t.pl)), G = this.gr = new THREE.Group(), B = new Batch(14), vz = [{ x0: -36, z0: -16.5, x1: 53, z1: 19.5 }, ...this.R]; this.arv = []; World.scene.add(G); const cedo = !this.jaFoi; this.jaFoi = 1;
    for (const e of [...World.mata, ...this.extra()]) { const [n, x, z, ry, s, col] = e, leste = x > 46 && z > -16.5; if (!leste && this.minha(x, z, 0.4)) continue; if (leste && S && S.ponte !== undefined && x > 47 && z > S.ponte - 2.6) continue; if (placa.some(q => Math.abs(q[0] - x) < 2.4 && z > q[1] - 0.9 && z < q[1] + 3.4)) continue; if (z < -16.5 && x > 37 && (x > 46.6 || margem(x, z) < 0.9)) continue; let d = 1e9; for (const r of vz) d = Math.min(d, Math.max(Math.max(r.x0 - x, x - r.x1, 0) / 1.35, Math.max(r.z0 - z, z - r.z1, 0))); if (d > 18 && !(x > 20 && z > -64)) continue; if (Math.abs(x - RIVER(z)) < 5.2 && this.tem('n2') && z < -15) continue; const h = relevo(x, z); if (h < -0.05) continue; B.add(tpl(n), x, Math.max(h, -0.02), z, ry || 0, s || 1); if (leste && col) this.cols.push(Array.isArray(col) ? addCol(x, z, ...col) : addCol(x, z, col)); if (!/bush|rock/.test(n)) this.arv.push([x, z, n]); }
    B.finish(G, true, null, cedo ? 1 : 0);
  },
  // o que já nasce na terra comprada: umas árvores e moitas, que saem de graça se atrapalharem
  brota(t) { const r = mulberry32(t.x0 * 31 + t.z0 * 7 + 9000), D = []; for (const e of [...World.mata, ...this.extra()].sort((a, b) => ((a[1] * 7.3 + a[2] * 3.1) % 1) - ((b[1] * 7.3 + b[2] * 3.1) % 1))) { const [n, x, z, ry, s] = e, d = DECB[n]; if (!d || x < t.x0 + 1 || x > t.x1 - 1 || z < t.z0 + 1.5 || z > Math.min(t.z1 - 1, 16) || r() < 0.25) continue; const X = Math.floor(x) + 0.5, Z = Math.floor(z); if (D.some(q => Math.hypot(q[1] - X, q[2] - Z) < (d.o.mole ? 3 : 5.4))) continue; D.push([n, X, Z, +(ry || 0).toFixed(2), Math.min(1.15, +(s || 1).toFixed(2)), 0]); if (D.length > 17) break; } return D; },
  // ---------- placas de venda no limite da fazenda ----------
  placas() {
    for (const p of this.pl) { scene.remove(p.g); if (p.c) delCol(p.c); const i = POI.indexOf(p.poi); if (i >= 0) POI.splice(i, 1); } this.pl = []; if (!scene || !S || !S.made || Visita.on) return;
    for (const t of this.livres()) { if (S.lv < t.lv - 3 && t.id !== 'o1') continue; const k = this.perto(t).pop(), [x, z] = t.pl[k], g = new THREE.Group(), ok = S.lv >= t.lv; g.position.set(x, 0, z); g.add(mesh(geo('placa'), MAT.std)); const m = signMesh(72, 25, (c, W, H) => { pxPlate(c, W, H, ok ? '#fdf2d3' : '#dcc79c', '#5b2d14', ok ? '#ffffff' : '#ecdcb8', ok ? '#e2c58e' : '#bfa67a'); pxText(c, ok ? 'TERRA À VENDA' : 'TERRA VIZINHA', W / 2, 9, ok ? '#2f7f34' : '#7a5f3c', F5); pxText(c, ok ? rsk(t.p) : 'Nível ' + t.lv, W / 2, 20, '#3b1f10', F5); }); m.position.set(0, 1.72, 0.09); g.add(m); scene.add(g); pinSign(m);
      const poi = { id: 't:' + t.id, x: x < -36 && k !== 'n1' && k !== 'no1' ? x + 1.6 : x < -36 && (k === 'n1' || k === 'no1') ? x + 1.6 : t.id === 'n2' && k ? x - 1.9 : x, z: Math.abs(z + 17.35) < 0.1 ? z + 1.7 : z + 0.3, r: 2, t: () => 'Ver terra', ic: 'mapa', on: () => !Visita.on, f: () => this.ficha(t.id) }; POI.push(poi); this.pl.push({ g, poi, id: t.id, lv: ok }); }
  },
  confere() { if (this.pl.some(p => p.lv !== (S.lv >= TERRAB[p.id].lv)) || this.livres().some(t => (S.lv >= t.lv - 3 || t.id === 'o1') && !this.pl.some(p => p.id === t.id))) this.placas(); },
  // desenho da fazenda e das terras em volta
  mapinha(foco) { const c = document.createElement('canvas'), k = 2; c.width = 121 * k; c.height = 64 * k; const g = c.getContext('2d'), R = (x0, z0, x1, z1, col) => { g.fillStyle = col; g.fillRect((x0 + 84) * k, (z0 + 40.5) * k, (x1 - x0) * k, (z1 - z0) * k); }; R(-84, -40.5, 37, 24, '#3f7d45'); for (let i = 0; i < 260; i++) R(-84 + (i * 37 % 121), -40 + (i * 23 % 60), -82.5 + (i * 37 % 121), -38.8 + (i * 23 % 60), i % 2 ? '#4a8c4e' : '#356e3e'); R(-84, 21, 37, 24, '#6d7080'); R(-36, -16.5, 37, 19.5, '#8cc757'); for (const t of TERRAS) { const m = this.tem(t.id), v = !m && this.perto(t).length; if (m) R(t.x0, t.z0, t.x1, t.z1, '#8cc757'); if (t.id === foco || (!foco && v)) { R(t.x0, t.z0, t.x1, t.z1, '#ffd23f'); R(t.x0 + 1, t.z0 + 1, t.x1 - 1, t.z1 - 1, m ? '#a4d862' : '#f2b431'); } } const o = plotPos(0); R(LOC.casa.x - 3, LOC.casa.z - 2.5, LOC.casa.x + 3, LOC.casa.z + 2.5, '#d8613a'); for (let p = 0; p < NP; p++) if (S.plots[p]) R(plotPos(p).x, plotPos(p).z, plotPos(p).x + plotW(p), plotPos(p).z + plotH(p), '#8f5130'); return c.toDataURL(); },
  ficha(id) {
    const t = TERRAB[id], ok = S.lv >= t.lv && S.cash >= t.p, a = (t.x1 - t.x0) * (t.z1 - t.z0); sheet(`<div class="day unb ter"><small>Terra vizinha</small><img alt="" class="term" src="${this.mapinha(id)}"><h2>Terra à venda</h2><p>${t.ds} São mais ${a} metros de chão para plantar, construir e enfeitar.</p><div class="two"><button class="btn" data-s="x">Depois</button><button class="btn go" data-s="ok" ${ok ? '' : 'disabled'}>${S.lv < t.lv ? 'Libera no nível ' + t.lv : S.cash < t.p ? 'Falta ' + rs(t.p - S.cash) : 'Comprar por ' + rsk(t.p)}</button></div></div>`, { f: k => { closeSheet(); if (k === 'ok') this.compra(id); } });
  },
  compra(id) {
    const t = TERRAB[id]; if (this.tem(id) || S.lv < t.lv || S.cash < t.p || !this.perto(t).length) return false; cash(-t.p, 'inv', { w: 'Prefeitura do Vale', x: 'Terra nova' }); S.terra = Object.assign({}, S.terra, { [id]: 1 }); addXp(Math.round(20 + Math.pow(Real.velho(t), 0.48) * 0.7)); stat('terra', 1); if (!S.lay) S.lay = { m: 0 }; if (!S.lay.g) S.lay.g = 2; this.aplica(); Sitio.DE.push(...this.brota(t)); Sitio.grava('de'); Sitio.monta(); buildPass();
    Snd.play('nivel'); buzz([20, 40, 30, 40, 60]); Confete.solta(70); for (let i = 0; i < 50; i++) spark(clamp(P.x + (Math.random() - 0.5) * 22, t.x0, t.x1), 0.5, clamp(P.z + (Math.random() - 0.5) * 14, t.z0, t.z1), [0x8bc95c, 0xffe27a, 0xffffff], 1, { s: 2.4, up: 3.4, r: 0.12, grow: 1.3, l: 1 }); saveLocal(); saveCloud(true); setTimeout(() => { if (mode === 'play' || mode === 'phone') this.batiza(id); }, 1100); return true;
  },
  // na tela Terras do celular
  tela() { const L = this.livres(), n = this.n(); return `<p class="sec">Terras vizinhas</p><div class="card terc"><img alt="" src="${this.mapinha()}"><div class="tx"><b>${n ? n + ' de ' + TERRAS.length + ' compradas' : 'A fazenda pode crescer'}</b><span>${n === TERRAS.length ? 'Tudo em volta já é seu.' : 'Em amarelo, o que dá para comprar agora.'}</span></div></div>` + TERRAS.filter(t => this.tem(t.id)).map(t => `<div class="card ptm"><i class="terq">${svg('ok')}</i><div class="tx"><b>${esc(this.nome(t.id))}</b><span>É sua. ${(t.x1 - t.x0) * (t.z1 - t.z0)} metros de chão.</span></div><button class="pr alt" data-a="terran" data-id="${t.id}">Dar nome</button></div>`).join('') + L.map(t => `<div class="card ptm"><i class="terq">${svg('mapa')}</i><div class="tx"><b>Terra à venda</b><span>${t.ds} Mais ${(t.x1 - t.x0) * (t.z1 - t.z0)} metros de chão.</span></div>${S.lv < t.lv ? `<span class="lock">${svg('cad')}Nível ${t.lv}</span>` : `<button class="pr" data-a="terra" data-id="${t.id}">${rsk(t.p)}</button>`}</div>`).join(''); },
});
Ev.on('level', () => { if (S.made) Terras.confere(); });
