'use strict';
// ============================================================
// leveza.js: a mesma imagem, com muito menos trabalho em cada quadro
//   A sombra do que não se mexe é desenhada uma vez só
//   Casa, árvore, cerca e poste ficam em uma folha à parte (S), refeita quando o sol anda (de 10 em 10 minutos do vale), quando a câmera sai da folga ou quando alguma dessas coisas muda
//   Em cada quadro, a folha é copiada para a de verdade (sun.shadow.map) e só quem se mexe é desenhado por cima: gente, bicho, veículo e planta ao vento. A imagem é a mesma, ponto por ponto
//   Ninguém precisa avisar nada: Fixa.ve confere cada peça. O que ficou uns 30 quadros igual passa para a folha, e o que mudou sai dela na mesma hora
//   A folha é maior que a tela: enquanto quem joga anda dentro dela, a luz fica parada
//   magra e frente fazem listas menores de triângulos para o que já existe: o desenho é o mesmo, e a placa de vídeo trabalha menos. Quem escolhe é R.renderBufferDirect, em js/pixel.js
// ============================================================
const _b3 = new THREE.Box3();
const Fixa = {
  LX: 1280, LY: 1536, cx: 0, cz: 0, cw: Infinity, ch: Infinity, S: null, M: null, L: [], D: [], raiz: { visible: true, isMesh: false, layers: { test: () => false }, children: null }, q: 0, fq: 0, nl: 0, nd: 0, cs: 0, ns: 0, val: 0, vez: 0, an: null, ux: 0, uz: 0, sol: '', din: 0, nx: 0, ny: 0, r: [0, 0, 0, 0], ST: 1 << 29, DY: 1 << 28, nada() { },
  // onde a luz fica centrada. f é o centro da tela; X e Y, os lados da folha; lx, cima e baixo, até onde ela vai. A conta é o que a tela mostra, com os cantos: no fim da tarde a luz vem torta, e a sombra faltava ali
  ancora(f, X, Y, lx, cima, baixo, sol) {
    const w = PX.wide() / 2 + 0.6, g = gHalf() + 0.6, nx = this.nx = Math.abs(X.x) * w + Math.abs(X.z) * g, ny = this.ny = Math.abs(Y.x) * w + Math.abs(Y.z) * g, a = this.an, vx = f.x - this.ux, vz = f.z - this.uz; this.up = ny + 3.6 * Y.y; this.ux = f.x; this.uz = f.z;
    const mx = lx - nx - 0.2, ma = cima - this.up - 0.2, mb = baixo - ny - 0.2; if (a && sol === this.sol) { const dx = f.x - a.x, dz = f.z - a.z, y = dx * Y.x + dz * Y.z; if (Math.abs(dx * X.x + dz * X.z) < mx && y < ma && y > -mb) return a; }
    this.sol = sol; const d = Math.hypot(vx, vz), m = Math.min(mx, (ma + mb) / 2), k = d > 0.004 && d < 1.5 && m > 0.5 ? m * 0.7 / d : 0; return this.an = { x: f.x + vx * k, z: f.z + vz * k - (ma - mb) / 2 / Y.z }; // andando, a folga fica quase toda para a frente
  },
  // o pedaço da folha que a tela usa agora: só ele é copiado
  parte(f, X, Y, ts, ty, baixo) { const t = sun.target.position, dx = f.x - t.x, dz = f.z - t.z, x = this.LX / 2 + (dx * X.x + dz * X.z - t.y * X.y) / ts, y = (baixo + dx * Y.x + dz * Y.z - t.y * Y.y) / ty, r = this.r; r[0] = Math.max(0, Math.floor(x - this.nx / ts) - 3); r[1] = Math.max(0, Math.floor(y - this.ny / ty) - 3); r[2] = Math.min(this.LX, Math.ceil(x + this.nx / ts) + 3); r[3] = Math.min(this.LY, Math.ceil(y + this.up / ty) + 3); },
  ve(o) {
    const f = o.fxs || (o.fxs = { n: 0, p: o.matrixAutoUpdate ? 120 : 15, s: 0, g: null, v: 0, r: 0, m: new Float64Array(8), viva: o.isSkinnedMesh || o.customDepthMaterial ? 1 : 0 }); this.L[this.nl++] = o; if (f.viva) return; if (f.s) this.cs++;
    const g = o.geometry, e = o.matrixWorld.elements, m = f.m, ix = g.index, v = (ix ? ix.version : 0) + g.attributes.position.version * 1024 + (o.isInstancedMesh ? o.instanceMatrix.version * 1048576 + o.count / 1024 : 0), r = o.userData.dr ? o.userData.dr.t : g.drawRange.count;
    if (g === f.g && v === f.v && r === f.r && e[12] === m[0] && e[13] === m[1] && e[14] === m[2] && e[0] === m[3] && e[5] === m[4] && e[10] === m[5] && e[8] === m[6] && e[6] === m[7]) { f.n++; return; }
    f.g = g; f.v = v; f.r = r; m[0] = e[12]; m[1] = e[13]; m[2] = e[14]; m[3] = e[0]; m[4] = e[5]; m[5] = e[10]; m[6] = e[8]; m[7] = e[6]; f.n = 0; if (f.s) { this.val = 0; f.p = f.p < 99 ? f.p * 8 : 9999; } // quem estava na folha e saiu do lugar (um pombo) demora muito mais para voltar a contar como parado
  },
  // D: quem se mexe, sem repetir quem vai dentro de outro (a cabeça vai com o corpo)
  anda(o, dentro) { if (o.visible === false) return; if (o.castShadow && o.isMesh) { this.ve(o); if (!dentro && !o.fxs.s) { if (this.cabe(o)) this.D[this.nd++] = o; dentro = 1; } } const c = o.children; for (let i = 0, n = c.length; i < n; i++) this.anda(c[i], dentro); },
  // quem se mexe longe da tela não faz sombra nela. No ponto zero fica o que já vem com o lugar escrito no próprio modelo
  cabe(o) { const e = o.matrixWorld.elements, x = e[12], z = e[14]; return o.isInstancedMesh || (!x && !z) || (Math.abs(x - this.cx) < this.cw + 6 && Math.abs(z - this.cz) < this.ch + 8); },
  // as duas listas são sempre as mesmas, escritas por cima
  olha(sc) { this.nl = this.nd = 0; this.cs = 0; this.anda(sc, 0); if (this.L.length !== this.nl) this.L.length = this.nl; if (this.D.length !== this.nd) this.D.length = this.nd; },
  folha() { const s = sun.shadow; return new THREE.WebGLRenderTarget(s.mapSize.x, s.mapSize.y, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); },
  luz() { const p = sun.position, t = sun.target.position, c = sun.shadow.camera, k = this.k || (this.k = new Float64Array(10)); if (k[0] === p.x && k[1] === p.y && k[2] === p.z && k[3] === t.x && k[4] === t.y && k[5] === t.z && k[6] === c.left && k[7] === c.right && k[8] === c.top && k[9] === c.bottom) return; k.set([p.x, p.y, p.z, t.x, t.y, t.z, c.left, c.right, c.top, c.bottom]); this.val = 0; },
  passo(faz, L, sc, cam) {
    const C = sc.children; if (this.T) sc.children = this.T; /* a sombra de quem está fora da tela também cai aqui dentro */ try { this.passo0(faz, L, sc, cam); } finally { sc.children = C; }
  },
  passo0(faz, L, sc, cam) {
    const y = R3.shadowMap, sh = sun.shadow; if (!y.enabled || (!y.autoUpdate && !y.needsUpdate)) return; if (L.length !== 1 || L[0] !== sun || sc !== scene) { faz.call(y, L, sc, cam); return; }
    if (!this.M || this.M.width !== sh.mapSize.x) { if (this.M) { this.M.dispose(); this.S.dispose(); } if (sh.map && sh.map !== this.M) sh.map.dispose(); this.M = this.folha(); this.S = this.folha(); this.val = 0; }
    this.luz(); if (!this.val || (this.q ^= 1)) { this.olha(sc); if (this.cs < this.ns) this.val = 0; } /* um quadro sim, outro não: quem apareceu agora espera um quadro pela sombra */ const m0 = cam.layers.mask, cw = this.cw; this.cw = Infinity;
    if (!this.val) { this.ns = 0; for (const o of this.L) { const f = o.fxs; f.s = !f.viva && f.n >= f.p ? 1 : 0; if (f.s) this.ns++; o.layers.mask = 1 | (f.s ? this.ST : this.DY); } sh.map = this.S; cam.layers.mask = this.ST; y.needsUpdate = true; faz.call(y, L, sc, cam); this.val = 1; this.vez++; this.olha(sc); }
    else for (const o of this.L) if (!o.fxs.s && !(o.layers.mask & this.DY)) o.layers.mask = 1 | this.DY; // quem acabou de aparecer
    const gl = R3.getContext(), rt = R3.getRenderTarget(), [a, b, c, d] = Dentro.on ? [0, 0, this.LX, this.LY] : this.r; R3.setRenderTarget(this.M); R3.state.setScissorTest(false); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, R3.properties.get(this.S).__webglFramebuffer); gl.blitFramebuffer(a, b, c, d, a, b, c, d, gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT, gl.NEAREST); R3.setRenderTarget(rt);
    sh.map = this.M; cam.layers.mask = this.DY; const limpa = R3.clear; R3.clear = this.nada; y.needsUpdate = true; this.din = 1; this.FAZ = 0; this.raiz.children = this.D; try { faz.call(y, L, this.raiz, cam); } finally { this.din = 0; R3.clear = limpa; cam.layers.mask = m0; this.cw = cw; }
  },
  // ---------- modelos mais leves, com os mesmos vértices e uma lista de triângulos menor ----------
  FAZ: 0, // quantas listas já foram feitas neste quadro: o resto fica para os próximos
  outra(g, I) { const h = new THREE.BufferGeometry(); for (const k in g.attributes) h.setAttribute(k, g.attributes[k]); const n = g.attributes.position.count; h.setIndex(new THREE.BufferAttribute(n > 65535 ? Uint32Array.from(I) : Uint16Array.from(I), 1)); h.pl = 0; return h; },
  // para a sombra de quem se mexe: cantos que caem no mesmo ponto da folha viram um só. A sombra tem uns 4 centímetros por ponto, e um rosto tem seis mil triângulos
  magra(g) {
    if (g.mg !== undefined) return g.mg || g; if (this.FAZ > 0) return g; this.FAZ += 2; return this.emagrece(g);
  },
  emagrece(g) {
    const P = g.attributes.position, A = P.array, n = P.count, X = g.index ? g.index.array : null, t = X ? X.length : n; if (t < 900 || P.isInterleavedBufferAttribute) { g.mg = 0; return g; }
    const C = 0.05, H = new Map(), R = new Uint32Array(n); for (let i = 0; i < n; i++) { const k = (Math.round(A[i * 3] / C) + 512) * 1048576 + (Math.round(A[i * 3 + 1] / C) + 512) * 1024 + Math.round(A[i * 3 + 2] / C) + 512; let q = H.get(k); if (q === undefined) H.set(k, q = i); R[i] = q; }
    const I = []; for (let i = 0; i < t; i += 3) { const a = R[X ? X[i] : i], b = R[X ? X[i + 1] : i + 1], c = R[X ? X[i + 2] : i + 2]; if (a !== b && b !== c && a !== c) I.push(a, b, c); } g.mg = I.length < t * 0.8 ? this.outra(g, I) : 0; return g.mg || g;
  },
  // para o que está parado: a câmera nunca gira, e o que fica de costas para ela não precisa nem ser contado
  frente(o, g) {
    const e = o.matrixWorld.elements, L = g.vf; if (L === 0) return g; if (L) { for (let i = 0; i < L.length; i++) { const q = L[i]; if (q.a === e[0] && q.b === e[8] && q.c === e[5]) return q.h; } if (L.length > 5) return g; /* o mesmo modelo virado para lados diferentes: uma lista para cada */ } if (this.FAZ > 1) return g; const P = g.attributes.position, A = P.array, X = g.index ? g.index.array : null, t = X ? X.length : P.count, ax = g.attributes.aux; if (t < 300 || !ax || o.userData.dr || P.isInterleavedBufferAttribute || g.drawRange.count !== Infinity) { g.vf = 0; return g; } this.FAZ++;
    const W = ax.array, I = [], vy = PX.sin, vz = PX.cos, dx = e[1] * vy + e[2] * vz, dy = e[5] * vy + e[6] * vz, dz = e[9] * vy + e[10] * vz; // para onde a câmera olha, na medida do próprio modelo
    for (let i = 0; i < t; i += 3) { const p = X ? X[i] : i, q = X ? X[i + 1] : i + 1, r = X ? X[i + 2] : i + 2, a = p * 3, b = q * 3, c = r * 3, ux = A[b] - A[a], uy = A[b + 1] - A[a + 1], uz = A[b + 2] - A[a + 2], wx = A[c] - A[a], wy = A[c + 1] - A[a + 1], wz = A[c + 2] - A[a + 2], nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx, d = Math.sqrt(nx * nx + ny * ny + nz * nz); if (d && (nx * dx + ny * dy + nz * dz) / d > (W[p * 2] !== 0 ? -0.12 : 0.012)) I.push(p, q, r); }
    const q = { a: e[0], b: e[8], c: e[5], h: this.outra(g, I) }; if (L) L.push(q); else g.vf = [q]; return q.h;
  },
  // ---------- quem está por perto ----------
  // o vale tem mais de mil peças soltas, e quase todas estão longe. Na hora de desenhar, a cena mostra só as que podem aparecer.
  // Mv: quem pode se mexer, sempre na lista. Fx: o que é fixo, com o lugar e o tamanho anotados em A (três números para cada). As anotações são refeitas quando algo entra ou sai da cena e conferidas aos poucos, quarenta por quadro
  C: [], Mv: [], Fx: [], A: new Float64Array(6000), nf: 0, k0: 0, suja: 1,
  perto(sc) {
    const T = sc.children, C = this.C, M = this.Mv, X = this.Fx;
    if (this.suja) {
      this.suja = 0; let m = 0, n = 0; if (this.A.length < T.length * 3) this.A = new Float64Array(T.length * 4);
      for (let i = 0; i < T.length; i++) { const o = T[i]; if (!o.matrixAutoUpdate && o.isMesh && o.frustumCulled && !o.isInstancedMesh && !o.isSkinnedMesh) { this.anota(o, n); X[n++] = o; } else M[m++] = o; } if (M.length !== m) M.length = m; if (X.length !== n) X.length = n; this.nf = n;
    } else for (let i = Math.min(40, this.nf); i--;) { if (++this.k0 >= this.nf) this.k0 = 0; this.anota(X[this.k0], this.k0); }
    const A = this.A, cx = this.cx, cz = this.cz, w = this.cw, h = this.ch; let n = M.length; for (let i = 0; i < n; i++) C[i] = M[i];
    for (let i = 0, k = 0, N = this.nf; i < N; i++, k += 3) { const r = A[k + 2]; if (Math.abs(A[k] - cx) <= w + r && Math.abs(A[k + 1] - cz) <= h + r * 2) C[n++] = X[i]; } if (C.length !== n) C.length = n; return C;
  },
  anota(o, i) { if (o.matrixWorldNeedsUpdate) o.updateMatrixWorld(); const f = this.onde(o), A = this.A; i *= 3; A[i] = f.a; A[i + 1] = f.b; A[i + 2] = f.r; },
  // o meio e o tamanho de uma peça, na medida do vale. Só refaz a conta se ela mudou
  onde(o) {
    const e = o.matrixWorld.elements, g = o.geometry; let f = o.fxc; if (f === undefined) f = o.fxc = { g: null, x: 0, y: 0, z: 0, a: 0, b: 0, r: 0 }; if (f.g === g && f.x === e[12] && f.y === e[13] && f.z === e[14]) return f;
    f.g = g; f.x = e[12]; f.y = e[13]; f.z = e[14]; if (!g.boundingSphere && !o.isSkinnedMesh && !o.isInstancedMesh) g.computeBoundingSphere(); const s = g.boundingSphere;
    if (o.isInstancedMesh || o.isSkinnedMesh || !s) { f.r = Infinity; f.a = f.b = 0; } else if (o.matrixAutoUpdate) { f.a = f.x; f.b = f.z; f.r = (s.radius + s.center.length()) * 1.5 * o.matrixWorld.getMaxScaleOnAxis() + Math.abs(f.y); } else { _v1.copy(s.center).applyMatrix4(o.matrixWorld); f.a = _v1.x; f.b = _v1.z; f.r = s.radius * o.matrixWorld.getMaxScaleOnAxis() + Math.abs(_v1.y); } return f;
  },
  // a cena principal, só com quem está por perto
  T: null, desenha(sc, cam) { const T = this.T = sc.children; sc.children = this.perto(sc); try { R3.render(sc, cam); } finally { sc.children = T; this.T = null; } },
  // ---------- a ordem de pintar ----------
  // primeiro o que está em pé, do mais perto para o mais longe, e só depois o chão: os pisos, na ordem de sempre, e por último o gramado. A placa de vídeo não gasta conta com o que já está tapado: na cidade, cada ponto da tela era pintado mais de três vezes
  chao(o) {
    const g = o.geometry; if (o.fxo !== undefined && o.fxg === g) return o.fxo; const c = g.attributes.color; o.fxv = (c && c.itemSize === 4 ? 0 : 4) + (o.isInstancedMesh ? 2 : 0) + (o.isSkinnedMesh ? 1 : 0); /* peças do mesmo tipo juntas: a placa de vídeo troca menos de programa */ if (o.material === MAT.std || o.material === MAT.arv) { o.fxg = g; return o.fxo = 0; } o.fxg = g; if (o.isInstancedMesh || o.isSkinnedMesh || o.isSprite || !g.attributes.position) return o.fxo = 0; if (!g.boundingBox) g.computeBoundingBox(); const b = _b3.copy(g.boundingBox).applyMatrix4(o.matrixWorld);
    const h = b.max.y - b.min.y; return o.fxo = h < 0.02 ? b.max.x - b.min.x > 1 && b.max.z - b.min.z > 0.4 ? 1 : 0 : h < 8 && b.max.x - b.min.x > 100 ? 2 : 0; // 1 é piso, 2 é o gramado do vale, o último de todos
  },
  // no computador, as peças grandes do mapa passam antes só marcando a distância, sem cor nenhuma. Depois, só o ponto que fica à vista tem a cor calculada: parede atrás de telhado não custa mais nada. O celular já faz isso sozinho, dentro da placa de vídeo dele
  marca(m, g) { if (Stage.touch) return; if (!this.mz) this.mz = new THREE.ShaderMaterial({ uniforms: { uTime: U.time, uWind: U.wind }, vertexShader: `attribute vec2 aux; uniform float uTime,uWind; varying vec3 vWp; void main(){ vec3 transformed = vec3( position ); ${BALANCO} vec4 mvPosition = modelViewMatrix * vec4( transformed, 1. ); gl_Position = projectionMatrix * mvPosition; }`, fragmentShader: 'void main(){ gl_FragColor = vec4( 1. ); }', colorWrite: false, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 40 }); const z = mesh(g, this.mz, false, false); z.renderOrder = -9; z.matrixAutoUpdate = false; m.add(z); },
  // o que está mais perto da câmera tem o número menor. Um pedaço do mapa vale pelo meio dele
  longe(o) { if (o.fxq === this.fq) return o.fxk; o.fxq = this.fq; const e = o.matrixWorld.elements, s = o.geometry.boundingSphere; return o.fxk = 128 * ( !o.matrixAutoUpdate && s && !e[12] && !e[14] ? -s.center.y * PX.sin - s.center.z * PX.cos : -e[13] * PX.sin - e[14] * PX.cos) | 0; },
  liga() { R3.setOpaqueSort((a, b) => a.groupOrder - b.groupOrder || a.renderOrder - b.renderOrder || this.chao(a.object) - this.chao(b.object) || a.material.id - b.material.id || a.object.fxv - b.object.fxv || (this.chao(a.object) ? a.z - b.z : this.longe(a.object) - this.longe(b.object)) || a.z - b.z || a.id - b.id); const y = R3.shadowMap, faz = y.render; y.render = (L, sc, cam) => this.passo(faz, L, sc, cam); for (const n of ['add', 'remove']) { const f = scene[n]; scene[n] = function () { Fixa.suja = 1; return f.apply(this, arguments); }; } },
};
// ---------- contas a menos para o processador ----------
// o que não saiu do lugar não refaz a própria conta: são mais de mil peças por quadro. Quem troca de pai (uma coisa que vai para a mão de alguém) refaz
{
  const O = THREE.Object3D.prototype, faz = O.updateMatrix; O.updateMatrix = function () {
    const p = this.position, q = this.quaternion, s = this.scale; let c = this._ct; if (c === undefined) c = this._ct = new Float64Array(10).fill(NaN);
    if (c[0] === p.x && c[1] === p.y && c[2] === p.z && c[3] === q._x && c[4] === q._y && c[5] === q._z && c[6] === q._w && c[7] === s.x && c[8] === s.y && c[9] === s.z && this._pa === this.parent) return;
    c[0] = p.x; c[1] = p.y; c[2] = p.z; c[3] = q._x; c[4] = q._y; c[5] = q._z; c[6] = q._w; c[7] = s.x; c[8] = s.y; c[9] = s.z; this._pa = this.parent; faz.call(this);
  };
  // o que está longe da tela sai da fila com duas comparações, antes da conta inteira. cw e ch são a meia largura e a meia altura de chão que interessam; infinito não corta nada (fotos do mapa, sombra)
  const F = THREE.Frustum.prototype, ve = F.intersectsObject; F.intersectsObject = function (o) {
    if (Fixa.cw === Infinity) return ve.call(this, o); const f = Fixa.onde(o);
    if (Math.abs(f.a - Fixa.cx) > Fixa.cw + f.r || Math.abs(f.b - Fixa.cz) > Fixa.ch + f.r * 2) return false; return ve.call(this, o);
  };
}
