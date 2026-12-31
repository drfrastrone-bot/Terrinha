'use strict';
// ============================================================
// norte.js — o norte do vale: a outra metade do mapa, do bosque atrás da estrada até o pé da serra
//   NORTE (world.js) diz onde ele começa e até onde se anda. Aqui moram as estradas (Norte.R), as clareiras (Norte.A) e a mata em volta
//   Estrada nova: uma linha em R, com a largura e os pontos. As curvas saem sozinhas. Clareira nova: uma linha em A. Nenhuma árvore nasce em cima delas
//   Lugar novo: uma linha em LUGN, no fim do arquivo norlug.js. Os paredões, as pedras e a cachoeira são placas pintadas por código (norpedra.js)
// ============================================================
const naSerra = (x, z) => x > 44 && x < 300 && z < -17; // do bosque atrás da estrada para cima
const Norte = {
  // [largura, pontos]. Todas saem de uma estrada que já existe
  R: {
    lavra: [2.1, [[66.6, -0.6], [66.6, -7], [67.6, -13], [71.2, -20], [73.6, -27], [73.6, -35]]],
    rio: [1.7, [[69, -37.4], [62.5, -39.5], [57.6, -46], [57.2, -55], [54.6, -63], [56.8, -70], [55.6, -75.6]]],
    cima: [2.2, [[78, -36.6], [88, -37.6], [98, -43], [109.5, -46.6], [122, -44], [135.6, -42.4], [150, -46.4], [166, -50], [182, -47.2], [198, -42.4], [212, -40.4], [223, -35], [230.4, -26], [232.4, -14], [232.4, -4], [232.4, 13]]],
    centro: [2, [[109.5, -46.6], [107.6, -38], [104.8, -29], [105.6, -19.6], [108.3, -11], [108.7, -2], [109.3, 5.2]]],
    campina: [1.6, [[109.5, -46.6], [111.6, -52], [111, -58]]],
    brejo: [1.7, [[135.6, -42.4], [137.4, -48.6], [139.4, -54.4]]],
    mirante: [1.7, [[166, -50], [169.6, -58.4], [177.4, -65], [180.6, -73], [180.6, -79]]],
    sitio: [1.8, [[198, -42.4], [201, -49.4], [207.6, -55], [209, -59]]],
  },
  // clareiras: [x, z, raio x, raio z]
  A: { lavra: [73.6, -39, 13, 7.6], poco: [54.4, -78.4, 8.8, 7], campina: [111.6, -66, 13.6, 8.8], brejo: [142, -62.6, 13.4, 8.4], mirante: [180.6, -82, 6.4, 4.8], sitio: [209.6, -67.4, 12.4, 9] },
  P: null, // os pontos de cada estrada, de meio em meio metro
  curva(k) { const [w, L] = this.R[k], C = new THREE.CatmullRomCurve3(L.map(q => new THREE.Vector3(q[0], 0, q[1])), false, 'centripetal'), n = Math.ceil(C.getLength() / 0.5), O = []; for (let i = 0; i <= n; i++) { const p = C.getPointAt(i / n), t = C.getTangentAt(i / n); O.push([p.x, p.z, t.x, t.z, w]); } return O; },
  pontos() { if (!this.P) { this.P = {}; for (const k in this.R) this.P[k] = this.curva(k); this.G = {}; for (const k in this.P) for (const q of this.P[k]) { const g = Math.floor(q[0] / 4) + ',' + Math.floor(q[1] / 4); (this.G[g] = this.G[g] || []).push(q); } } return this.P; },
  // distância até a beira da estrada mais perto (negativa em cima dela). Longe de todas, 9
  via(x, z) { this.pontos(); let d = 9; const a = Math.floor(x / 4), b = Math.floor(z / 4); for (let i = a - 1; i <= a + 1; i++) for (let j = b - 1; j <= b + 1; j++) for (const q of this.G[i + ',' + j] || []) d = Math.min(d, Math.hypot(q[0] - x, q[1] - z) - q[4] / 2); return d; },
  clareira(x, z, m) { for (const k in this.A) { const [cx, cz, rx, rz] = this.A[k]; if (Math.hypot((x - cx) / (rx + (m || 0)), (z - cz) / (rz + (m || 0))) < 1) return k; } return ''; },
  // onde nenhuma árvore do sorteio entra
  vaga(x, z) { return this.via(x, z) < 1 || !!this.clareira(x, z); },
  // a copa cobre o que está logo acima do pé: nem a estrada, nem as placas ficam escondidas atrás dela
  tapa(x, z) { return this.PD.some(q => x > q[0] - 0.9 && x < q[2] + 0.9 && z > q[1] - 0.6 && z < q[3] + 3.6) || this.via(x, z - 2.1) < 0.35 || this.via(x, z - 3.4) < -0.2 || this.PL.some(q => Math.abs(x - q[0]) < 2.3 && z > q[1] - 0.8 && z < q[1] + 5.2); }, PL: [], PD: [],
  livre(x, z) { return z > NORTE.z && x < WORLD.x1; },
  // ---------- o chão ----------
  mat: null, mats() {
    if (this.mat) return this.mat; const faz = (nm, cor, lvl, f) => { const m = PX.liso(new THREE.MeshLambertMaterial({ color: cor, polygonOffset: true, polygonOffsetFactor: -0.4 - lvl * 0.1, polygonOffsetUnits: -lvl * 4 })); m.onBeforeCompile = sh => { molhado(sh); sh.uniforms.uEst = U.est; sh.uniforms.uKf = U.kf; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vXz; varying vec3 vLa; attribute vec3 la;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvXz=(modelMatrix*vec4(position,1.)).xz; vLa=la;'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vXz; varying vec3 vLa; uniform vec4 uEst;\n' + GPX).replace('#include <color_fragment>', f + MOLHA); }; m.customProgramCacheKey = () => 'trilha' + nm; return m; };
    // la: quanto se está para o lado, metade da largura e se esse lado olha para o norte
    return this.mat = [faz('b', 0xb98a55, 1, `{ vec2 G=gpx(vXz); float di=vLa.y+.36-abs(vLa.x), nz=vn(G*.30)*.65+h21(floor(G/vec2(2.,2.)))*.35, dp=(di-.38+nz*.30)*16.; if(dp<-1.05||di>.62) discard; diffuseColor.rgb=orla(dp,vLa.x*vLa.z>0.?1.:0.,G,uEst); }`), faz('m', 0xdcae74, 2, 'if(vLa.y+.36-abs(vLa.x)<.52) discard;' + FLATS.terra)];
  },
  trilha(k) {
    const O = this.pontos()[k], n = O.length, P = new Float32Array(n * 6), N = new Float32Array(n * 6), L = new Float32Array(n * 6), I = []; O.forEach(([x, z, tx, tz, w], i) => { for (const s of [0, 1]) { const e = (s ? 1 : -1) * (w / 2 + 0.4), o = (i * 2 + s) * 3; P[o] = x - tz * e; P[o + 2] = z + tx * e; N[o + 1] = 1; L[o] = e; L[o + 1] = w / 2; L[o + 2] = tx < 0 ? 1 : -1; } if (i < n - 1) { const a = i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } });
    this.mats().forEach((m, l) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('la', new THREE.BufferAttribute(L, 3)); g.setIndex(I); const q = new THREE.Mesh(g, m); q.position.y = 0.008 * (l + 1); q.receiveShadow = true; q.matrixAutoUpdate = false; q.updateMatrix(); World.scene.add(q); });
    for (const i of [0, n - 1]) { const [x, z, , , w] = O[i], e = w / 2; dirt(x - e, z - e, x + e, z + e, e); }
    for (let i = 0; i < n; i += 2) { const [x, z, , , w] = O[i], e = w / 2 - 0.1; World.flats.push([x - e, z - e, x + e, z + e, 0xdcae74, 2]); }
  },
  chao() { for (const k in this.R) this.trilha(k); for (const f of this.C) f(); },
  luz: [], C: [], D: [], // o que cada lugar põe no chão e em pé
  // ---------- a mata ----------
  // a árvore do norte é o mesmo desenho das outras, com uma sombra de poucos lados: são muitas, e assim quase não pesam
  leve(n) {
    const k = 'nl_' + n; if (MODELS[k]) return k; const t = tpl(n), S0 = []; let y1 = 0, r = 0; for (let i = 0; i < t.pos.length / 3; i++) if (t.aux[i * 2 + 1] === 60 && t.pos[i * 3 + 1] > 0) { const y = t.pos[i * 3 + 1]; y1 = Math.max(y1, y); if (y > 1) r = Math.max(r, Math.hypot(t.pos[i * 3], t.pos[i * 3 + 2])); }
    if (!(r > 0)) r = 0.7; model(k, g => { const pi = /pine/.test(n), ar = /arauc/.test(n), mo = y1 < 1.6; if (mo) g.s(Math.max(0.3, r * 0.8), 0, y1 * 0.4, 0, 0xffffff, { det: 1 }); else { g.c(0.1, 0.13, y1 * 0.5, 0, 0, 0, 0xffffff, { seg: 5 }); if (pi) g.c(0.05, r * 0.95, y1 * 0.72, 0, y1 * 0.26, 0, 0xffffff, { seg: 9 }); else g.put(gBlob(2, 1, 0), 0xffffff, 0, y1 * (ar ? 0.82 : 0.66), 0, { sx: r * 0.92, sy: y1 * (ar ? 0.17 : 0.33), sz: r * 0.92 }); } for (let i = 1; i < g.aux.length; i += 2) g.aux[i] = 60;
      for (let i = 0; i < t.pos.length / 3; i++) { const a = t.aux[i * 2 + 1]; if (a < 50 || a >= 60 && a < 69) continue; for (let q = 0; q < 3; q++) { g.pos.push(t.pos[i * 3 + q]); g.nor.push(t.nor[i * 3 + q]); g.col.push(t.col[i * 3 + q]); } g.aux.push(t.aux[i * 2], a); } }); return k;
  },
  arv(T, n, x, z, ry, s) { const q = [x, z, n]; q.zn = ''; World.trees.push(q); T.add(tpl(this.leve(n)), x, Math.max(relevo(x, z), -0.02), z, ry, s); if (z > NORTE.z - 1) addCol(x, z, 0.35); },
  mata(T) {
    const r = mulberry32(6157), R = (a, b) => a + r() * (b - a), G = {}, perto = (x, z, m) => { const a = Math.floor(x / 3), b = Math.floor(z / 3); for (let i = a - 1; i <= a + 1; i++) for (let j = b - 1; j <= b + 1; j++) for (const q of G[i + ',' + j] || []) if (Math.hypot(q[0] - x, q[1] - z) < m) return true; return false; }, anota = (x, z) => { const k = Math.floor(x / 3) + ',' + Math.floor(z / 3); (G[k] = G[k] || []).push([x, z]); }; for (const q of World.trees) if (q[1] < -8 && q[0] > 44) anota(q[0], q[1]);
    // bosques fechados e campos abertos se alternam. Perto da serra só há pinheiro e araucária; perto do rio, folha larga
    const K = [['oak0', 'oak1', 'mango', 'ipe0', 'oak2', 'ipe1', 'birch', 'oak0'], ['oak0', 'pine0', 'ipe2', 'oak1', 'birch', 'pine1', 'ipe0', 'araucaria'], ['pine0', 'pine1', 'araucaria', 'pine0', 'araucaria', 'birch']], mu = (x, z) => vnoise(x * 0.055 + 210, z * 0.07 + 40, 6);
    for (let i = 0; i < 5200; i++) { const x = R(48, 292), z = R(-98, -15), f = mu(x, z), v = this.via(x, z), al = z < -76 ? 2 : z < -48 ? 1 : 0, d = f < 0.42 ? 6 : f < 0.58 ? 4 : 3, g = R(0, 6), s = R(0.95, 1.32), k = K[al][(r() * K[al].length) | 0]; if (v < 1.1 || this.tapa(x, z) || this.clareira(x, z, 1) || Penha.atras(x, z, 0.8) || margem(x, z) < 1 || perto(x, z, d) || z > -30 && x > 110 && x < 288 && blocked(x, z, 1.2)) continue; anota(x, z); this.arv(T, k, x, z, g, s); }
    // do lado de lá do rio, só para olhar
    for (let i = 0; i < 420; i++) { const x = R(17, 37.4), z = R(-108, -62), g = R(0, 6), s = R(0.95, 1.35), k = K[z < -84 ? 2 : 1][(r() * 6) | 0]; if (margem(x, z) < 1.2 || perto(x, z, 2.5) || Penha.atras(x, z, 0.8)) continue; anota(x, z); this.arv(T, k, x, z, g, s); }
  },
  miudo(B, S2) {
    const r = mulberry32(9021), R = (a, b) => a + r() * (b - a), f = (x, z) => margem(x, z) > 0.4 && this.via(x, z) > 0.2 && !World.flats.some(q => x > q[0] - 0.2 && x < q[2] + 0.2 && z > q[1] - 0.2 && z < q[3] + 0.2);
    for (let i = 0; i < 420; i++) { const x = R(48, 288), z = R(-89, -16), n = ['bush0', 'bush1', 'bush2', 'rock0', 'rock1', 'bush1', 'hortensia'][i % 7], g = R(0, 6), s = R(0.75, 1.15); if (!f(x, z) || this.via(x, z) < 0.9 || this.clareira(x, z, 0.4) || Penha.atras(x, z, 0.5) || blocked(x, z, 0.7)) continue; B.add(tpl(MODELS['nl_' + n] || /bush|horte/.test(n) ? this.leve(n) : n), x, 0, z, g, s); addCol(x, z, 0.36); }
    for (let i = 0; i < 5200; i++) { const x = R(47.6, 289), z = R(-90, -13), n = i % 5 ? 'tufo' + (i % 3) : 'flor' + ((r() * 4) | 0); if (ralo(n, x, z) || !f(x, z) || Penha.atras(x, z)) continue; const v = PX.snap(new THREE.Vector3(x, relevo(x, z), z)); S2.add(spr(n, 0.6), v.x, v.y, v.z, 0, 1); }
    for (let i = 0; i < 90; i++) { const z = R(-74, -17), s = r() < 0.5 ? -1 : 1, x = RIVER(z) + s * R(3.7, 4.5), v = PX.snap(new THREE.Vector3(x, relevo(x, z), z)); S2.add(spr('junco', 0.6), v.x, v.y, v.z, 0, 1); }
  },
  // o noroeste fica além de onde se anda. Só o mapa do celular o vê: nasce na primeira vez que ele abre e some da frente depois
  fundo() {
    if (this.gf) return this.gf; const g = this.gf = new THREE.Group(), sc = World.scene, B = new Batch(20), r = mulberry32(404), K = ['oak0', 'oak1', 'pine0', 'ipe2', 'oak2', 'araucaria', 'pine1', 'ipe0', 'birch', 'pine0']; g.visible = false; World.scene = g; pedacoTerra(g, -111.6, 14, -112, -44);
    for (let z = -99; z < -38; z += 3.1) for (let x = -110; x < 18; x += 3.3) { const X = x + r() * 2.2, Z = z + r() * 2, n = K[(r() * (Z < -72 ? 5 : 10) | 0) + (Z < -72 ? 5 : 0)], k = r(); if (vnoise(X * 0.07 + 9, Z * 0.08 + 9, 4) < 0.3 || Penha.atras(X, Z, 0.8) || Z > -46 && k < 0.5) continue; B.add(tpl(this.leve(n)), X, relevo(X, Z), Z, k * 6, 0.95 + k * 0.35); }
    B.finish(g); const L = []; for (let x = 2, i = 0; x > -118; x -= 12.2, i++) L.push(['par' + i % 2, x, NORTE.z + 1.6 + Math.sin(x * 0.05) * 1.6, i % 3 ? 1 : 0]); Penha.malha(L); World.scene = sc; sc.add(g); g.updateMatrixWorld(true); return g;
  },
  planta(B, T, S2) { for (const f of this.D) f(B, T, S2); this.mata(T); this.miudo(B, S2); },
};
