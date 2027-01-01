'use strict';
// ============================================================
// figura.js: o corpo de quem mora no vale. Cada pessoa é modelada inteira, com ombro, cintura, quadril, joelho, cotovelo, mão e pé,
// e a roupa é pintada em cima do corpo, quadradinho por quadradinho: costura, botão, bolso, dobra e estampa.
//   Fig      constrói a malha (loft: anéis empilhados · cobra: um tubo que faz curva) e diz de que osso é cada pedaço
//   medida()  as medidas de cada um: ombro, cintura, barriga, quadril, braço, perna, rosto. Vizinho com medidas próprias tem `f` na aparência
//   Traje    a cor de cada quadradinho da roupa
//   Cabelo   os penteados, mecha por mecha
// O corpo é uma peça só (SkinnedMesh), e a cabeça é outra, porque o rosto troca de expressão. Medidas em altura de pessoa: pé no zero, quadril em 0,4, ombro em 0,75
// ============================================================
const _lin = new Map(), corLin = c => { let v = _lin.get(c); if (!v) { _col.set(c); v = [_col.r, _col.g, _col.b]; _lin.set(c, v); } return v; };
const misto = (a, b, t) => { const f = s => Math.round(lerp(a >> s & 255, b >> s & 255, t)); return f(16) << 16 | f(8) << 8 | f(0); };
// sombra puxa para o roxo e luz puxa para o creme, como em uma pintura: escurecer só a claridade deixava o branco amarelo e o vermelho sujo
const tomP = (c, f) => f < 1 ? misto(c, 0x3a2446, Math.min(1, (1 - f) * 1.15)) : misto(c, 0xfff4dc, Math.min(1, (f - 1) * 1.1));
const fra = v => v - Math.floor(v);
const OSSO = { qu: 0, to: 1, lL: 2, kL: 3, fL: 4, lR: 5, kR: 6, fR: 7, aL: 8, eL: 9, aR: 10, eR: 11, sk: 12 };

// em passos (function*): um corpo inteiro demora mais que um quadro. Na fila (Fila.D) cada quadro faz um pedaço; quem precisa na hora chama a de sempre (corpoGeo, solda), que faz tudo de uma vez
const inteiro = g => { let r = g.next(); while (!r.done) r = g.next(); return r.value; };
// junta os cantos iguais de quadradinhos vizinhos: sobra um terço dos pontos, e a placa de vídeo faz um terço das contas. Quem repete está sempre por perto, então basta olhar os últimos
const solda = G => inteiro(soldaPassos(G));
function* soldaPassos(G) {
  const N = G.attributes.position.count, A = Object.keys(G.attributes).map(n => [n, G.attributes[n].array, G.attributes[n].itemSize]), P = G.attributes.position.array, C = G.attributes.color.array, R = G.attributes.normal.array, I = new Uint16Array(N), U = new Int32Array(N), J = 14; let u = 0; if (N > 65000) return G;
  for (let i = 0; i < N; i++) { if (!(i + 1 & 4095)) yield; const p = i * 3; let a = -1; for (let k = u - 1; k >= 0 && k > u - J; k--) { const q = U[k] * 3; if (P[p] === P[q] && P[p + 1] === P[q + 1] && P[p + 2] === P[q + 2] && C[p] === C[q] && C[p + 1] === C[q + 1] && C[p + 2] === C[q + 2] && Math.abs(R[p] - R[q]) + Math.abs(R[p + 1] - R[q + 1]) + Math.abs(R[p + 2] - R[q + 2]) < 0.02) { a = k; break; } } if (a < 0) { a = u; U[u++] = i; } I[i] = a; }
  yield; for (const [n, a, z] of A) { const B = new a.constructor(u * z); for (let k = 0; k < u; k++) for (let j = 0; j < z; j++) B[k * z + j] = a[U[k] * z + j]; G.setAttribute(n, new THREE.BufferAttribute(B, z, G.attributes[n].normalized)); } G.setIndex(new THREE.BufferAttribute(I, 1)); return G;
}

class Fig extends Geo {
  constructor() { super(); this.oi = []; this.ow = []; this.os = 1; }
  // de quem é o que vem a seguir: um osso, ou uma função (x, y, z) que devolve [osso, peso, osso, peso] em medidas do corpo
  osso(o) { this.os = o; return this; }
  put(g, c, x, y, z, o) { super.put(g, c, x, y, z, o); this.pesa(); return this; }
  pesa() { for (let i = this.oi.length / 4 * 3; i < this.pos.length; i += 3) { const q = typeof this.os === 'function' ? this.os(this.pos[i], this.pos[i + 1], this.pos[i + 2]) : null; if (q) { this.oi.push(q[0], q[2] || 0, 0, 0); this.ow.push(q[1], q[3] || 0, 0, 0); } else { this.oi.push(this.os, 0, 0, 0); this.ow.push(1, 0, 0, 0); } } }
  // uma malha em grade, fechada em volta. c: cor, ou função (coluna, linha, ponto) que devolve a cor, [cor, brilho] ou null (buraco)
  grade(P, c, vira) {
    const nj = P.length - 1, ni = P[0].length, N = [], M = this.mat, fn = typeof c === 'function', nm = _n3.getNormalMatrix(M).clone();
    for (let j = 0; j <= nj; j++) { const L = []; for (let i = 0; i < ni; i++) { const a = P[j][(i + 1) % ni], b = P[j][(i + ni - 1) % ni], u = P[Math.min(nj, j + 1)][i], d = P[Math.max(0, j - 1)][i], ax = a[0] - b[0], ay = a[1] - b[1], az = a[2] - b[2], bx = u[0] - d[0], by = u[1] - d[1], bz = u[2] - d[2]; _v1.set(ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx); if (vira) _v1.negate(); if (_v1.lengthSq() < 1e-14) _v1.set(0, j ? 1 : -1, 0); _v1.normalize().applyMatrix3(nm).normalize(); L.push([_v1.x, _v1.y, _v1.z]); } N.push(L); }
    const W = P.map(L => L.map(p => { _v1.set(p[0], p[1], p[2]).applyMatrix4(M); return [_v1.x, _v1.y, _v1.z]; })), pos = this.pos, nor = this.nor, col = this.col, aux = this.aux;
    for (let j = 0; j < nj; j++) for (let i = 0; i < ni; i++) {
      const i2 = (i + 1) % ni; let k = c, gl = 0; if (fn) { const a = P[j][i], b = P[j][i2], d = P[j + 1][i], e = P[j + 1][i2]; k = c(i, j, (a[0] + b[0] + d[0] + e[0]) / 4, (a[1] + b[1] + d[1] + e[1]) / 4, (a[2] + b[2] + d[2] + e[2]) / 4); if (k === null || k === undefined) continue; if (Array.isArray(k)) { gl = k[1]; k = k[0]; } }
      const q = corLin(k), A = [j, i], B = [j, i2], C = [j + 1, i2], D = [j + 1, i]; for (const [y, x] of vira ? [A, C, B, A, D, C] : [A, B, C, A, C, D]) { const p = W[y][x], n = N[y][x]; pos.push(p[0], p[1], p[2]); nor.push(n[0], n[1], n[2]); col.push(q[0], q[1], q[2]); aux.push(0, gl); }
    } this.pesa(); return this;
  }
  // anéis empilhados de baixo para cima ou de cima para baixo: [y, meia largura, meia fundura, x, z]. o: seg, n (fatias), q (2 é oval, 3 é mais quadrado), r(a, t) aumenta ou diminui · c(ângulo, t, x, y, z), com 0 na frente
  loft(K, c, o) {
    o = o || {}; const ni = o.seg || 18, n = o.n || K.length * 2, e = 2 / (o.q || 2.2), P = [], S = [], m = K.length - 1, ps = v => Math.sign(v) * Math.pow(Math.abs(v), e);
    for (let i = 0; i < ni; i++) { const a = (i + (o.meio ? 0.5 : 0)) / ni * TAU; S.push([ps(Math.sin(a)), ps(Math.cos(a)), a]); }
    for (let j = 0; j <= n; j++) { const u = j / n * m, k = Math.min(m - 1, Math.floor(u)), t = u - k, a = K[Math.max(0, k - 1)], b = K[k], d = K[k + 1], f = K[Math.min(m, k + 2)], h = i => { const p = a[i] || 0, q = b[i] || 0, r = d[i] || 0, s = f[i] || 0; return o.reto ? lerp(q, r, t) : 0.5 * (2 * q + (r - p) * t + (2 * p - 5 * q + 4 * r - s) * t * t + (3 * q - p - 3 * r + s) * t * t * t); }, y = h(0), rx = Math.max(0.001, h(1)), rz = Math.max(0.001, h(2)), x = h(3), z = h(4); P.push(S.map(([s, w, g]) => { const r = o.r ? o.r(g, j / n) : 1; return [x + s * rx * r, y, z + w * rz * r]; })); }
    const f = typeof c === 'function' ? (i, j, x, y, z) => { let a = (i + (o.meio ? 1 : 0.5)) / ni * TAU; if (a > Math.PI) a -= TAU; return c(a, (j + 0.5) / n, x, y, z); } : c; return this.grade(P, f, K[m][0] < K[0][0]);
  }
  // um tubo que passa pelos pontos [x, y, z, grossura]. o: seg, n, chato (achata para a frente) · c(t, ângulo)
  cobra(K, c, o) {
    o = o || {}; const ni = o.seg || 7, m = K.length - 1, n = o.n || m * 3, C = [], P = []; for (let j = 0; j <= n; j++) { const u = j / n * m, k = Math.min(m - 1, Math.floor(u)), t = u - k, a = K[Math.max(0, k - 1)], b = K[k], d = K[k + 1], f = K[Math.min(m, k + 2)]; C.push([0, 1, 2, 3].map(i => 0.5 * (2 * b[i] + (d[i] - a[i]) * t + (2 * a[i] - 5 * b[i] + 4 * d[i] - f[i]) * t * t + (3 * b[i] - a[i] - 3 * d[i] + f[i]) * t * t * t))); }
    const T = new THREE.Vector3(), U = new THREE.Vector3(o.lx || 1, 0, 0), V = new THREE.Vector3(); for (let j = 0; j <= n; j++) { const a = C[Math.max(0, j - 1)], b = C[Math.min(n, j + 1)], p = C[j]; T.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(); U.addScaledVector(T, -U.dot(T)); if (U.lengthSq() < 1e-6) U.set(0, 0, 1).addScaledVector(T, -T.z); U.normalize(); V.crossVectors(T, U); const r = Math.max(0.0015, p[3]), L = []; for (let i = 0; i < ni; i++) { const g = i / ni * TAU, s = Math.cos(g) * r, w = Math.sin(g) * r * (o.chato || 1); L.push([p[0] + U.x * s + V.x * w, p[1] + U.y * s + V.y * w, p[2] + U.z * s + V.z * w]); } P.push(L); }
    const f = typeof c === 'function' ? (i, j) => c((j + 0.5) / n, (i + 0.5) / ni) : c; P.unshift(P[0].map(() => C[0].slice(0, 3))); P.push(P[0].map(() => C[n].slice(0, 3))); return this.grade(P, typeof f === 'function' ? (i, j) => f(i, clamp(j - 1, 0, n - 1)) : f);
  }
  corpo() { return inteiro(this.corpoP()); }
  *corpoP() {
    const t = { pos: new Float32Array(this.pos) }; yield; t.nor = new Float32Array(this.nor); yield; t.col = new Float32Array(this.col); yield; t.aux = new Float32Array(this.aux); const g = tplGeo(t); yield; g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint8Array(this.oi), 4)); yield; const n = this.ow.length, W = new Uint8Array(n); for (let i = 0; i < n; i++) W[i] = Math.round(this.ow[i] * 255);
    g.setAttribute('skinWeight', new THREE.BufferAttribute(W, 4, true)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.7, 0), 1.5); return g;
  }
}

// ---------- as medidas ----------
// om ombro · pe peito · ci cintura · ba barriga · qu quadril · br braço · pn perna · pt o quanto curva para a frente · ro rosto (0 oval, 1 redondo, 2 quadrado, 3 comprido) · na nariz · so sobrancelha (1 fina, 2 grossa) · ol olho (1 grande, 0,85 miúdo) · mo mexe mais ou menos ao andar · pa passo
const MEDID = [{}, { om: 0.92, ci: 0.84, qu: 0.94, br: 0.86, pn: 0.88 }, { om: 1.17, ci: 1.08, qu: 1.04, br: 1.2, pn: 1.12, ro: 2 }, { om: 1.06, ci: 1.26, ba: 0.04, qu: 1.22, br: 1.14, pn: 1.17, ro: 1 }];
const MEDZ = { om: 1, pe: 0, ci: 1, ba: 0, qu: 1, br: 1, pn: 1, pt: 0, ro: 0, na: 1, so: 1.4, ol: 1, mo: 1, pa: 1 };
const medida = l => { const m = Object.assign({}, MEDZ, MEDID[l.corpo || 0], l.f); if (l.f) { for (const k in MEDZ) { const z = MEDZ[k]; m[k] = +m[k] === m[k] ? k === 'ro' ? clamp(m[k] | 0, 0, 3) : z ? clamp(m[k], 0.6, k === 'so' ? 2.4 : 1.6) : clamp(m[k], 0, 0.1) : z; } if (m.al !== undefined) m.al = clamp(+m.al || 1, 0.85, 1.15); } return m; };
// quem não tem medida própria ganha uma, sempre a mesma para a mesma pessoa. s: a semente · k: 1 para criança, 2 para quem já tem idade
function varia(l, s, k) {
  const h = i => hash2(s * 13 + i, s + i * 7, 5), v = (i, a, b) => Math.round(lerp(a, b, h(i)) * 100) / 100, M = Object.assign({}, MEDZ, MEDID[l.corpo || 0]), x = (n, i, a, b) => Math.round(M[n] * lerp(a, b, h(i)) * 100) / 100;
  l.f = k === 1 ? { om: v(0, 0.86, 0.97), ci: v(1, 0.9, 1.1), qu: 0.95, br: 0.88, pn: 0.92, ro: h(2) < 0.7 ? 1 : 0, na: 0.75, so: 0.95, ol: 1.1, mo: 1.35, pa: 1.1 }
    : { om: x('om', 0, 0.94, 1.06), ci: x('ci', 1, 0.92, 1.1), qu: x('qu', 2, 0.95, 1.08), br: x('br', 3, 0.92, 1.08), pn: x('pn', 4, 0.94, 1.06), ba: M.ba + (h(5) > 0.68 ? v(6, 0.01, 0.035) : 0), pt: k === 2 ? 0.05 : h(7) > 0.8 ? 0.03 : 0, ro: M.ro || Math.floor(h(8) * 3.99), na: l.cil ? v(9, 0.85, 1.15) : v(9, 0.95, 1.4), so: l.cil ? v(10, 0.9, 1.4) : v(10, 1.2, 2.1), ol: v(11, 0.9, 1.07), al: v(12, 0.96, 1.04), mo: v(13, 0.85, 1.25), pa: k === 2 ? 0.86 : v(14, 0.9, 1.1), ve: k === 2 ? 1 : 0 };
  return l;
}

// ---------- a roupa: a cor de cada quadradinho ----------
const Traje = {
  // estampa: s é a distância em volta do corpo, y a altura
  de(p, c, k) {
    if (p === 'xadrez') { const m = misto(c, k, 0.55), l = tomP(c, 1.22); return (s, y) => { const u = fra(s / 0.074 + 0.21), v = fra(y / 0.07), a = u < 0.44, b = v < 0.44; return a && b ? k : a || b ? m : u > 0.66 && u < 0.8 || v > 0.66 && v < 0.8 ? l : c; }; }
    if (p === 'listras') return (s, y) => fra(y / 0.066) < 0.46 ? k : c;
    if (p === 'florida') { const f = tomP(c, 0.86); return (s, y) => { const C = 0.118, i = Math.floor(s / C), v = y / C + (i & 1) * 0.5, j = Math.floor(v), x = Math.abs(s / C - i - 0.5), w = Math.abs(v - j - 0.5), h = hash2(i + 9, j + 40, 3), cor = h < 0.4 ? 0xffffff : h < 0.78 ? k : 0; if (!cor) return x < 0.15 && w < 0.15 ? f : c; return x < 0.14 && w < 0.14 ? (cor === k ? 0xffffff : 0xffc83a) : (x < 0.14 && w < 0.38) || (w < 0.14 && x < 0.38) ? cor : c; }; }
    if (p === 'bolinhas') return (s, y) => { const C = 0.068, i = Math.floor(s / C), v = y / C + (i & 1) * 0.5; return Math.hypot(s / C - i - 0.5, v - Math.floor(v) - 0.5) < 0.31 ? k : c; };
    if (p === 'renda') return (s, y) => (Math.floor(s / 0.03) + Math.floor(y / 0.03)) & 1 && fra(y / 0.13) < 0.55 ? k : c;
    if (p === 'brilho') return (s, y) => { const h = hash2(Math.floor(s / 0.03) + 30, Math.floor(y / 0.03), 5); return h > 0.88 ? [k, 0.5] : h > 0.76 ? tomP(c, 1.2) : c; };
    return () => c;
  },
  // a dobra do pano: riscos mais escuros perto da cintura, da axila, do cotovelo e do joelho
  dobra: (c, a, y, y0, f) => Array.isArray(c) ? c : Math.abs(y - y0) < 0.05 && Math.sin(a * 5 + (y - y0) * 46) > 0.62 ? tomP(c, f || 0.86) : c,
  tronco(T, w, S0, sk, cb, F) {
    const pt = this.de(T.p, T.c, T.k), solta = !veste(w) && !S0 && (!T.p || /listras|florida|bolinhas|moletom|time|est/.test(T.p)), cam = /xadrez|jaqueta|terno/.test(T.p || ''), CB = S0 ? S0.c : cb, mac = T.p === 'macacao', D = !!veste(w), cinto = tomP(0x6b4028, D ? 1 : 0.9);
    return (a, t, x, y, z) => {
      const fr = Math.cos(a) > 0.02, X = Math.abs(x), s = a * 0.19; let c = null;
      // pescoço e decote
      if (T.m === 'n' && T.p !== 'terno' && T.p !== 'crop') { if (y > 0.712 && X < (fr ? 0.075 : 0.06)) return sk; if (y > 0.69 && X > 0.125) return sk; if (y > 0.772) return sk; }
      else if (T.p === 'crop') { if (y > 0.745 && X < 0.07) return sk; if (y > 0.72 && X > 0.125 || y > 0.775) return sk; } else if (T.m === 'o') { if (y > 0.685) return sk; }
      else if (cam) { if (fr ? y > 0.728 + X * 1.05 : y > 0.796) return sk; } else if (T.p !== 'moletom' && (fr ? y > 0.748 + X * X * 6 : y > 0.782)) return sk; else if (y > 0.8) return sk;
      // da cintura para baixo
      const cin = mac ? 0.3 : solta ? 0.432 : 0.468; if (T.p === 'crop' && y < 0.575 && y > 0.47) return fr && X < 0.012 && y < 0.525 && y > 0.505 ? tomP(sk, 0.7) : sk; if (y < cin) return S0 ? CB : this.calca(CB, w)(a, t, x, y, z);
      if (mac) { const K = T.k, lado = Math.abs(a) > 1.1 && Math.abs(a) < 2.2; if (y < 0.5 && !D) return this.calca(K, w)(a, t, x, y, z); if (y < (lado ? 0.56 : fr ? 0.69 : 0.62) && (lado || X < 0.118)) { if (fr && y > 0.665) return tomP(K, 1.18); if (fr && X < 0.062 && y > 0.565 && y < 0.64) return y > 0.622 ? 0xffe27a : tomP(K, 0.84); return y < 0.525 && y > 0.5 ? tomP(K, 0.78) : K; } if (Math.abs(X - 0.088) < 0.024 && y > 0.5) return tomP(K, 1.08); return pt(s, y); }
      if (!solta && !D && !S0 && T.p !== 'jaqueta' && T.p !== 'moletom' && y < 0.494) return fr && X < 0.026 ? 0xf0c04a : cinto; if (D && y < 0.496 && T.p !== 'cinto') return tomP(T.c, 0.74);
      if (T.p === 'cinto' && y < 0.52 && y > 0.476) return fr && X < 0.02 ? tomP(T.k, 1.3) : T.k;
      if (T.p === 'jaqueta' || T.p === 'terno') { const v = 0.034 + Math.max(0, y - 0.5) * (T.p === 'terno' ? 0.2 : 0.26); if (fr && X < v) return T.p === 'terno' ? (X < 0.017 && y < 0.73 ? (y > 0.7 ? tomP(T.g || 0xd9483b, 0.7) : T.g || 0xd9483b) : T.k) : X < 0.01 ? tomP(T.k, 0.86) : T.k; if (fr && X < v + 0.03 && y > 0.56) return tomP(T.c, T.p === 'terno' ? (T.g ? 0.86 : 1.42) : 0.72); if (y < 0.5) return T.p === 'jaqueta' ? tomP(T.c, 0.68) : tomP(T.c, 0.9); if (fr && Math.abs(X - 0.115) < 0.036 && y > 0.53 && y < 0.548) return tomP(T.c, 0.62); if (T.p === 'terno' && fr && x > 0.075 && x < 0.115 && y > 0.662 && y < 0.684) return T.g ? 0xf0629a : 0xffffff; if (T.p === 'jaqueta' && !fr && y > 0.7 && y < 0.72) return tomP(T.c, 0.8); return this.dobra(T.c, a, y, 0.54); }
      if (T.p === 'colete') { if (!fr || X > 0.05) { if (y > 0.775) return T.c; if (y > 0.578 && y < 0.606) return [0xfff7d8, 0.35]; if (fr && X < 0.068) return tomP(T.k, 0.72); if (fr && X > 0.08 && X < 0.15 && y > 0.51 && y < 0.565) return y > 0.548 ? tomP(T.k, 1.2) : tomP(T.k, 0.82); return this.dobra(T.k, a, y, 0.52); } return this.dobra(T.c, a, y, 0.54); }
      if (T.p === 'moletom') { if (y < 0.47) return tomP(T.c, 0.78); if (fr && X < 0.112 && y < 0.578 && y > 0.485 && X < 0.112 - Math.max(0, y - 0.53) * 1.1) return y > 0.562 ? tomP(T.c, 0.74) : tomP(T.c, 0.88); if (fr && Math.abs(X - 0.036) < 0.009 && y > 0.63 && y < 0.765) return T.k; if (y > 0.765) return tomP(T.c, 0.8); return this.dobra(T.c, a, y, 0.6); }
      if (T.p === 'time') { if (Math.abs(Math.abs(a) - Math.PI / 2) < 0.3) return T.k; if (y > 0.735 && fr && X < 0.09) return T.k; if (!fr && y > 0.56 && y < 0.68 && (Math.abs(x + 0.045) < 0.016 || (Math.abs(x - 0.03) < 0.036 && !(Math.abs(x - 0.03) < 0.014 && y > 0.585 && y < 0.655)))) return T.k; if (fr && x > 0.05 && x < 0.095 && y > 0.655 && y < 0.7) return T.k; return this.dobra(T.c, a, y, 0.5); }
      if (T.p === 'est') { const E = this.est || (this.est = {}); if (!E.t || E.p !== w.est) { E.p = w.est; E.t = Arte.est(w); E.f = Arte.fundo(E.t); } const i = Math.floor((fr ? x : -x) / 0.041 + 4), j = Math.floor((0.735 - y) / 0.036); if (i >= 0 && i < 8 && j >= 0 && j < 8 && Math.abs(Math.cos(a)) > 0.3) return ARTN[E.t.charCodeAt(j * 8 + i) - 97]; return T.c; }
      c = pt(s, y);
      if (cam || (T.p === undefined && T.gola)) { if (fr && X < 0.017) return fra(y / 0.062) < 0.36 ? 0xfff3dc : tomP(T.c, 0.9); if (fr && x > 0.062 && x < 0.128 && y > 0.61 && y < 0.682) return y > 0.664 ? tomP(T.k || T.c, 0.86) : x < 0.072 || x > 0.118 || y < 0.62 ? tomP(T.c, 0.72) : c; }
      if (T.p === 'babado' && y > 0.56) return c; if (solta && y < 0.452) return tomP(Array.isArray(c) ? c[0] : c, 0.82); return this.dobra(c, a, y, T.p ? 0.52 : 0.55);
    };
  },
  calca(c, w) { // o cós e o bolso
    const j = !w.bottom || w.bottom === 'jeans' || w.bottom === 'short'; return (a, t, x, y) => { const fr = Math.cos(a) > 0, X = Math.abs(x); if (fr && X < 0.009 && y > 0.4) return tomP(c, 0.76); if (fr && X > 0.085 && X < 0.15 && Math.abs(y - 0.445 + (X - 0.085) * 0.3) < 0.011) return j ? 0xd9a35a : tomP(c, 0.74); if (!fr && X > 0.04 && X < 0.115 && y < 0.45 && y > 0.4) return y > 0.436 || X < 0.05 || X > 0.105 ? tomP(c, 0.78) : tomP(c, 0.94); return c; };
  },
  // a perna, da coxa (t = 0) ao tornozelo
  perna(c, w) {
    const b = w.bottom, j = !b || b === 'jeans', liso = b === 'legging'; return (a, t, x, y) => { if (liso) return y > -0.2 && y < -0.17 && Math.cos(a) > 0.2 ? tomP(c, 1.16) : c; if (Math.abs(Math.abs(a) - Math.PI / 2) < 0.17) return tomP(c, j ? 0.76 : 0.86); if (Math.cos(a) > 0.55 && y < -0.15 && y > -0.235) return j ? tomP(c, 1.17) : tomP(c, 1.07); if (y < -0.312) return j ? tomP(c, 1.34) : tomP(c, 0.84); return Traje.dobra(c, a, y, Math.cos(a) > 0 ? -0.29 : -0.2, 0.84); };
  },
};

// ---------- o corpo inteiro ----------
const corpoGeo = (w, look, cru) => inteiro(corpoPassos(w, look, cru));
function* corpoPassos(w, look, cru) {
  const g = new Fig(), F = medida(look), T = parte(w), S0 = saiaDe(w), sk = SKINS[look.skin], cb = tinta(w, 'bottom', BOTS[w.bottom] || BOTS.jeans), X = (w.ex || []), O = OSSO;
  const HX = 0.084 + 0.03 * (F.qu - 1), SX = figOmbro(F);
  // ---- tronco: do quadril ao pescoço
  g.osso((x, y) => { const k = smooth(0.44, 0.54, y); return [O.qu, 1 - k, O.to, k]; });
  const B = F.ba, C = F.ci, Q = F.qu, M = F.om, sl = T.m === 'l' || T.m === 'c' ? 1 : 0.96, solta = T.p === 'moletom' ? 0.014 : 0;
  g.loft([[0.35, 0.12 * Q, 0.1 * Q], [0.385, 0.158 * Q, 0.12 * Q, 0, B * 0.2], [0.43, 0.176 * Q, 0.126 * Q, 0, B * 0.5], [0.495, 0.158 * C + solta, 0.112 * C + B * 0.5 + solta, 0, B * 0.75], [0.56, (0.166 * C + 0.166 * M) / 2 + solta, 0.118 + B * 0.55 + solta, 0, B * 0.6], [0.64, 0.188 * M * sl + solta, 0.128 + F.pe + B * 0.2, 0, F.pe * 0.6], [0.7, 0.2 * M * sl, 0.126 + F.pe * 0.5, 0, 0], [0.748, 0.178 * M * sl, 0.108, 0, -0.004], [0.782, 0.105, 0.085, 0, -0.004], [0.8, 0.066, 0.066, 0, 0], [0.87, 0.06, 0.06, 0, 0.004]], Traje.tronco(T, w, S0, sk, cb, F), { seg: 36, n: 22, q: 2.45 }); yield;
  // gola e enfeites da camisa
  g.osso(O.to); const cor = c => Array.isArray(c) ? c[0] : c;
  if (T.p === 'xadrez' || T.p === 'jaqueta') { const c = T.p === 'jaqueta' ? tomP(T.c, 0.76) : tomP(T.c, 1.12); for (const s of [-1, 1]) g.b(0.062, 0.05, 0.02, s * 0.058, 0.735, 0.098, c, { r: 0.006, rz: s * 0.62, rx: -0.34 }); g.loft([[0.775, 0.098, 0.09, 0, -0.012], [0.805, 0.08, 0.078, 0, -0.012]], (a) => Math.cos(a) > 0.55 ? null : tomP(c, 0.94), { seg: 18, n: 1 }); }
  if (T.p === 'terno') { const c = T.k; g.loft([[0.772, 0.088, 0.082, 0, -0.004], [0.812, 0.07, 0.07, 0, -0.002]], a => Math.abs(a) < 0.14 ? null : c, { seg: 20, n: 1 }); }
  if (T.p === 'moletom') { g.cobra([[0.1, 0.785, 0.06, 0.022], [0.128, 0.775, -0.03, 0.04], [0.07, 0.765, -0.115, 0.055], [-0.07, 0.765, -0.115, 0.055], [-0.128, 0.775, -0.03, 0.04], [-0.1, 0.785, 0.06, 0.022]], (t, a) => a > 0.3 && a < 0.62 ? tomP(T.c, 0.7) : tomP(T.c, 0.92), { n: 12, seg: 8 }); }
  if (T.p === 'macacao') for (const s of [-1, 1]) g.s(0.015, s * 0.088, 0.688, 0.13 + F.pe * 0.5, 0xffe27a, { det: 1 });
  if (T.p === 'babado') { const R = 0.2 * M; g.loft([[0.7, R, 0.128], [0.655, R + 0.03, 0.15], [0.61, R + 0.052, 0.17]], (a, t) => t > 0.78 ? T.k : Math.sin(a * 14) > 0.5 ? tomP(T.c, 0.84) : T.c, { seg: 44, n: 5, r: (a, t) => 1 + Math.cos(a * 14) * 0.045 * t }); }
  if (T.p === 'poncho') { const P = (a, t) => { const v = t * 9; return t > 0.93 ? (Math.floor((a + 4) * 9) & 1 ? T.k : tomP(T.c, 0.8)) : Math.floor(v) === 3 || Math.floor(v) === 6 ? (Math.floor((a + 4) * 5 + v * 2) & 1 ? T.k : 0xffffff) : Math.floor(v) === 2 || Math.floor(v) === 7 ? T.k : Math.sin(a * 6 + 1) > 0.82 ? tomP(T.c, 0.86) : T.c; }; g.loft([[0.79, 0.09, 0.085], [0.752, 0.19 * M, 0.13], [0.62, 0.262 * M, 0.2], [0.46, 0.325 * M, 0.25]], P, { seg: 44, n: 10, q: 2.2 }); }
  if (T.p === 'renda') g.loft([[0.77, 0.115, 0.1], [0.735, 0.15, 0.128]], (a, t) => t > 0.5 && Math.sin(a * 16) > 0 ? null : t < 0.3 ? T.k : 0xffffff, { seg: 32, n: 3 });
  yield;
  // ---- pernas
  const nu = !!S0, P = F.pn, z = w.shoes, sh = tinta(w, 'shoes', SHOES[z]), alta = z === 'galocha' || z === 'texana' || z === 'canoalto' || z === 'patins', bt = w.bottom;
  for (const s of [-1, 1]) {
    const [L, K, E] = s < 0 ? [O.lL, O.kL, O.fL] : [O.lR, O.kR, O.fR]; g.push(s * HX, 0.4, 0); const dobra = (x, y) => { y -= 0.4; if (y > -0.04) { const k = smooth(-0.06, 0.05, y); return [L, 1 - k * 0.7, O.qu, k * 0.7]; } if (y > -0.28) { const k = smooth(-0.155, -0.235, y); return [L, 1 - k, K, k]; } const k = smooth(-0.315, -0.36, y); return [K, 1 - k, E, k]; }; g.osso(dobra);
    const pele = (a, t, x, y) => Math.cos(a) > 0.6 && y > -0.22 && y < -0.17 ? tomP(sk, 0.92) : sk;
    if (nu || bt === 'short') g.loft([[-0.02, 0.066 * P, 0.07 * P], [-0.12, 0.06 * P, 0.064 * P], [-0.195, 0.05 * P, 0.053 * P, 0, 0.004], [-0.25, 0.05 * P, 0.054 * P, 0, -0.006], [-0.345, 0.036 * P, 0.038 * P]], pele, { seg: 14, n: 10 });
    if (!nu) {
      const c = Traje.perna(cb, w);
      if (bt === 'short') g.loft([[0.03, 0.088 * P, 0.1 * P], [-0.06, 0.09 * P, 0.1 * P], [-0.165, 0.092 * P, 0.1 * P]], (a, t, x, y) => y < -0.15 ? tomP(cb, 1.25) : c(a, t, x, y), { seg: 18, n: 6 });
      else if (bt === 'bombacha') g.loft([[0.03, 0.09 * P, 0.1 * P], [-0.08, 0.105 * P, 0.115 * P], [-0.2, 0.112 * P, 0.12 * P], [-0.29, 0.092 * P, 0.1 * P], [-0.34, 0.058 * P, 0.062 * P]], (a, t, x, y) => y < -0.318 ? tomP(cb, 0.72) : Math.sin(a * 6) > 0.72 ? tomP(cb, 0.86) : cb, { seg: 20, n: 11 });
      else if (bt === 'legging') g.loft([[0.03, 0.08 * P, 0.092 * P], [-0.08, 0.072 * P, 0.082 * P], [-0.195, 0.055 * P, 0.06 * P, 0, 0.004], [-0.26, 0.053 * P, 0.058 * P, 0, -0.005], [-0.345, 0.04 * P, 0.042 * P]], c, { seg: 16, n: 11 });
      else { const b = alta ? 0.05 : 0.068; g.loft([[0.03, 0.086 * P, 0.1 * P], [-0.07, 0.083 * P, 0.095 * P], [-0.19, 0.07 * P, 0.078 * P, 0, 0.004], [-0.27, b * P + 0.003, 0.07 * P], [alta ? -0.3 : -0.35, b * P + 0.004, 0.071 * P]], c, { seg: 18, n: 13 }); }
    }
    // ---- pés. O osso do pé gira no tornozelo
    g.osso(E); sapato(g, z, sh, sk, s, nu); if (alta) { g.osso(dobra); const h = z === 'canoalto' ? -0.27 : -0.2, c = z === 'patins' ? sh : sh; g.loft([[h, 0.066 * P + 0.006, 0.072 * P + 0.006], [h - 0.05, 0.062 * P + 0.004, 0.068 * P + 0.004], [-0.35, 0.052, 0.056]], (a, t) => t < 0.16 ? (z === 'texana' ? 0xf0c46a : tomP(c, 0.76)) : z === 'texana' && Math.abs(Math.abs(a) - 1.57) < 0.4 && t < 0.7 && Math.sin(t * 14 + a * 4) > 0.3 ? tomP(c, 1.35) : z === 'canoalto' && Math.abs(a) < 0.4 ? (Math.floor(t * 9) & 1 ? 0xffffff : tomP(c, 0.8)) : z === 'galocha' && a > 0.5 && a < 0.9 ? tomP(c, 1.3) : c, { seg: 16, n: 7 }); }
    else if (nu && (z === 'botina' || z === 'tenis')) { g.osso(dobra); g.loft([[-0.27, 0.05 * P, 0.053 * P], [-0.35, 0.043, 0.046]], (a, t) => t < 0.25 ? 0xe5533f : 0xfff6e8, { seg: 12, n: 4 }); }
    g.pop(); yield;
  }
  // ---- braços
  const BR = F.br, m = T.m || 'l';
  for (const s of [-1, 1]) {
    const [A, E] = s < 0 ? [O.aL, O.eL] : [O.aR, O.eR]; g.push(s * SX, 0.75, 0); g.osso((x, y) => { y -= 0.75; const k = smooth(-0.115, -0.185, y); if (y > -0.05) { const q = smooth(-0.05, 0.05, y) * 0.45; return [A, 1 - q, O.to, q]; } return [A, 1 - k, E, k]; });
    const braco = [[0.026, 0.022 * BR, 0.026 * BR, -s * 0.02], [0.004, 0.048 * BR, 0.054 * BR, -s * 0.008], [-0.05, 0.056 * BR, 0.06 * BR], [-0.11, 0.048 * BR, 0.051 * BR], [-0.155, 0.043 * BR, 0.046 * BR], [-0.205, 0.045 * BR, 0.048 * BR], [-0.268, 0.032 * BR + 0.003, 0.034 * BR + 0.003]], pele = (a, t, x, y) => sk;
    g.loft(braco, pele, { seg: 14, n: 13 }); yield;
    const pt = Traje.de(T.p, T.p === 'colete' ? T.c : T.c, T.k), man = (y1, ab, f) => { const K = [[0.034, 0.024 * BR, 0.03 * BR, -s * 0.022], [0.012, 0.052 * BR, 0.06 * BR, -s * 0.01], [-0.035, 0.064 * BR, 0.069 * BR], [Math.max(y1 * 0.6, -0.12), 0.06 * BR + ab * 0.5, 0.064 * BR + ab * 0.5]]; if (y1 < -0.15) K.push([-0.155, 0.055 * BR, 0.059 * BR], [-0.21, 0.056 * BR, 0.06 * BR]); K.push([y1, (y1 < -0.15 ? 0.046 : 0.064) * BR + ab, (y1 < -0.15 ? 0.05 : 0.068) * BR + ab]); g.loft(K, f, { seg: 16, n: y1 < -0.15 ? 14 : 7 }); };
    const punho = T.p === 'moletom' ? tomP(T.c, 0.78) : T.p === 'jaqueta' ? tomP(T.c, 0.68) : T.p === 'terno' ? T.k : T.p === 'xadrez' ? tomP(T.k, 0.96) : T.p === 'renda' ? T.k : tomP(T.c, 0.84), arre = X.includes('arregaca');
    const faixa = T.p === 'time' ? T.k : 0, pano = (y1) => (a, t, x, y) => { if (y < y1 + 0.022) return faixa || punho; if (faixa && y > y1 + 0.034 && y < y1 + 0.05) return faixa; return Traje.dobra(T.p === 'est' ? T.c : pt(a * 0.062 + 0.02 * s, y), a, y, Math.cos(a) > 0 ? -0.15 : -0.05, 0.84); };
    if (m === 'l') man(arre ? -0.17 : -0.262, arre ? 0.012 : 0.002, pano(arre ? -0.17 : -0.262)); else if (m === 'c') man(-0.118, 0.006, pano(-0.118));
    else if (m === 'p') { g.loft([[0.05, 0.03, 0.036, -s * 0.014], [0.03, 0.07 * BR, 0.08 * BR], [-0.02, 0.095 * BR, 0.1 * BR, s * 0.006], [-0.07, 0.086 * BR, 0.09 * BR, s * 0.004], [-0.098, 0.056 * BR, 0.06 * BR]], (a, t, x, y) => y < -0.082 ? tomP(T.c, 1.2) : Math.sin(a * 8) > 0.72 ? tomP(T.c, 0.84) : pt(a * 0.09, y), { seg: 22, n: 8 }); }
    else if (m === 'o') g.loft([[-0.055, 0.066 * BR, 0.072 * BR], [-0.085, 0.082 * BR, 0.088 * BR], [-0.13, 0.09 * BR, 0.096 * BR]], (a, t) => t > 0.72 ? T.k || tomP(T.c, 0.8) : Math.sin(a * 9) > 0.6 ? tomP(T.c, 0.84) : T.c, { seg: 22, n: 5, r: (a, t) => 1 + Math.cos(a * 9) * 0.05 * t });
    // mão: palma, dedos fechados e polegar
    g.osso(E); const lv = X.includes('luva') ? 0xf0c04a : 0, mk = lv || sk; if (lv) g.loft([[-0.245, 0.05 * BR, 0.054 * BR], [-0.285, 0.042, 0.044]], tomP(lv, 0.8), { seg: 12, n: 2 }); g.loft([[-0.258, 0.03, 0.032], [-0.285, 0.036, 0.042, 0, 0.006], [-0.318, 0.035, 0.044, 0, 0.012], [-0.345, 0.028, 0.036, 0, 0.02], [-0.36, 0.008, 0.012, 0, 0.024]], (a, t) => t > 0.55 && Math.cos(a) > 0.2 && Math.sin(a * 9) > 0.8 ? tomP(mk, 0.84) : mk, { seg: 14, n: 7 }); g.cobra([[-s * 0.012, -0.28, 0.034, 0.013], [-s * 0.02, -0.3, 0.052, 0.014], [-s * 0.014, -0.324, 0.058, 0.009]], tomP(mk, 0.97), { seg: 6, n: 4 });
    g.pop(); yield;
  }
  // ---- saia
  if (S0) saiaFig(g, S0, F);
  // ---- o que vai no pescoço e nas costas (as medidas ali são as do quadril)
  g.osso(O.to); g.push(0, 0.38, 0); pescoco(g, w); costas(g, w); g.pop();
  for (const x of X) if (ADEREC[x]) ADEREC[x](g, F, w, look, T);
  yield; const G = yield* g.corpoP(); if (cru) return G; yield; return yield* soldaPassos(G);
}
const figOmbro = F => 0.166 * F.om + 0.034 * F.br;
// o sapato, no espaço da perna: sola em -0,4
function sapato(g, z, sh, sk, s, nu) {
  if (z === 'botina' || z === undefined) sh = tomP(sh, 0.74); const sola = (c, h, k) => g.loft([[-0.4, 0.05 * (k || 1), 0.1, 0, 0.036], [-0.4 + h, 0.053 * (k || 1), 0.105, 0, 0.036]], c, { seg: 18, n: 1, q: 2.7 }), cima = (c, h, f) => g.loft([[-0.388, 0.052, 0.102, 0, 0.034], [-0.372, 0.052, 0.1, 0, 0.034], [-0.35, 0.05, 0.078, 0, 0.018], [-0.33, 0.047, 0.056, 0, 0.002], [h, 0.044, 0.048, 0, -0.002]], f || c, { seg: 18, n: 8, q: 2.5 });
  if (z === 'chinelo' || z === 'sandalia') { sola(tomP(sh, 0.8), 0.018); g.loft([[-0.384, 0.044, 0.094, 0, 0.034], [-0.366, 0.042, 0.08, 0, 0.026], [-0.34, 0.036, 0.04, 0, 0], [-0.32, 0.035, 0.037]], sk, { seg: 14, n: 6, q: 2.4 }); if (z === 'sandalia') { g.b(0.098, 0.02, 0.034, 0, -0.374, 0.09, sh, { r: 0.006 }); g.b(0.098, 0.018, 0.028, 0, -0.366, 0.04, sh, { r: 0.006 }); g.loft([[-0.335, 0.04, 0.043], [-0.315, 0.04, 0.043]], sh, { seg: 12, n: 1 }); } else for (const q of [-1, 1]) g.cobra([[0, -0.36, 0.1, 0.009], [q * 0.034, -0.362, 0.058, 0.009], [q * 0.046, -0.378, 0.02, 0.008]], sh, { seg: 5, n: 4 }); return; }
  if (z === 'sapatilha' || z === 'salto' || z === 'brilhosa') { const y = z === 'salto' ? 0.03 : 0, gl = z === 'brilhosa' ? 0.4 : 0; g.push(0, y, 0); sola(tomP(sh, 0.7), 0.014, 0.9); g.loft([[-0.388, 0.044, 0.092, 0, 0.034], [-0.366, 0.043, 0.088, 0, 0.034], [-0.345, 0.034, 0.07, 0, 0.022]], (a, t) => t > 0.55 && Math.cos(a) < 0.72 ? null : gl ? [sh, gl] : Math.abs(a) < 0.35 && t > 0.6 ? tomP(sh, 1.3) : sh, { seg: 18, n: 5, q: 2.3 }); g.loft([[-0.378, 0.038, 0.072, 0, 0.022], [-0.35, 0.036, 0.044, 0, 0.004], [-0.32, 0.035, 0.037]], sk, { seg: 12, n: 5 }); g.s(0.016, 0, -0.35, 0.098, tomP(sh, 1.25), { det: 1, sy: 0.7 }); g.pop(); if (y) { g.c(0.012, 0.009, 0.05, 0, -0.4, -0.05, tomP(sh, 0.6), { seg: 6 }); } return; }
  const botina = z === 'botina' || z === undefined; if (z === 'tenis') { sola(0xf4f1ea, 0.026, 1.06); cima(sh, -0.312, (a, t, x, y, q) => Math.abs(a) < 0.5 && t > 0.3 && t < 0.86 ? (Math.floor(t * 12) & 1 ? 0xffffff : tomP(sh, 0.8)) : Math.abs(a) > 0.9 && Math.abs(a) < 1.9 && y < -0.35 && Math.sin(q * 70) > 0 ? 0xe5533f : t > 0.86 ? 0xe5533f : Math.abs(a) < 0.7 && t < 0.24 ? tomP(sh, 0.92) : sh); return; }
  sola(z === 'galocha' ? tomP(sh, 0.62) : z === 'canoalto' || z === 'patins' ? 0xffffff : 0x3a2418, 0.02, 1.08); cima(sh, -0.31, (a, t, x, y) => z === 'canoalto' ? (Math.abs(a) < 0.55 && t < 0.4 ? 0xffffff : Math.abs(a) < 0.4 ? (Math.floor(t * 12) & 1 ? 0xffffff : tomP(sh, 0.8)) : sh) : z === 'galocha' ? (a > 0.35 && a < 0.8 && t > 0.2 && t < 0.6 ? tomP(sh, 1.35) : sh) : z === 'texana' ? (Math.abs(a) < 0.4 && Math.sin(t * 16) > 0.4 ? tomP(sh, 1.4) : sh) : botina && Math.abs(Math.abs(a) - 1.6) < 0.35 && y > -0.35 ? tomP(sh, 0.6) : t < 0.2 ? tomP(sh, 0.84) : Math.abs(a) < 0.45 && t > 0.25 && t < 0.42 ? tomP(sh, 1.25) : sh);
  if (z === 'patins') for (const q of [-0.05, 0.035, 0.12]) { g.s(0.022, 0, -0.418, q, 0xf0629a, { det: 1 }); }
  if (z === 'texana') g.s(0.03, 0, -0.38, 0.138, tomP(sh, 0.9), { det: 1, sx: 0.8, sy: 0.6, sz: 1 });
}
function saiaFig(g, q, F) {
  const O = OSSO, w0 = 0.462, r0 = 0.168 * F.ci, H = q.h + 0.02, qz = q.r > 0.4 ? 0.9 : 0.8, R = Math.max(q.r * (0.94 + 0.06 * F.qu), 0.2 * F.qu + 0.02), n = q.l ? 14 : 10, np = q.e === 'faixa' || !q.e ? 13 : 9, pt = q.e === 'flor' ? Traje.de('florida', q.c, 0xffe27a) : q.e === 'bola' ? Traje.de('bolinhas', q.c, 0xffffff) : q.e === 'brilho' ? Traje.de('brilho', q.c, q.k || 0xffffff) : null, est = q.est, F0 = est ? Arte.fundo(est) : 0;
  g.osso((x, y) => { const t = clamp((w0 - y) / H, 0, 1), k = 0.42 * t * t, e = smooth(-0.06, 0.06, x); return k < 0.02 ? [O.sk, 1] : [O.sk, 1 - k, x < 0 ? O.lL : O.lR, k * Math.abs(e * 2 - 1)]; });
  g.osso((f => (x, y, z) => { const v = f(x, y, z); if (v.length > 2) v[1] = 1 - v[3]; return v; })(g.os));
  const K = []; for (let i = 0; i <= 5; i++) { const t = i / 5, r = lerp(r0, R, Math.pow(t, 0.72)); K.push([w0 - H * t, r, r * lerp(0.76, qz, t) + F.ba * (1 - t), 0, F.ba * 0.5 * (1 - t)]); }
  g.loft(K, (a, t, x, y) => { if (q.b && t > 1 - 0.052 / H) return t > 1 - 0.02 / H ? tomP(q.b, 0.86) : q.b; if (est) { const i = ((Math.floor((a / TAU) * 24 + 4) % 8) + 8) % 8, j = Math.min(7, Math.floor(t * 8)), c = ARTN[est.charCodeAt(j * 8 + i) - 97]; if (c !== F0) return c; } let c = pt ? pt(a * 0.24, y) : q.c; if (q.e === 'faixa') { const v = Math.floor(t * 5); c = v & 1 ? tomP(q.c, 0.78) : fra(t * 5) > 0.82 ? tomP(q.c, 1.24) : q.c; } if (Array.isArray(c)) return c; const f = Math.sin(a * np + 0.6); return t > 0.12 && f > 0.62 ? tomP(c, 0.82) : t > 0.3 && f < -0.86 ? tomP(c, 1.1) : !q.b && t > 1 - 0.022 / H ? tomP(c, 0.76) : c; }, { seg: 54, n, q: 2, r: (a, t) => 1 + Math.cos(a * np + 0.6 + Math.PI / 2) * 0.055 * t * t });
  if (q.cauda) { g.osso(O.sk); for (let i = 0; i < 4; i++) g.b(0.5 + i * 0.06, 0.03, 0.18, 0, 0.055 - i * 0.012, -0.36 - i * 0.15, i % 2 ? 0xf1ecfa : 0xffffff, { r: 0.012 }); }
}
// ---------- o que só alguns moradores usam (roupa.ex) ----------
const ADEREC = {
  avental(g, F, w) { const O = OSSO, c = 0xfff8ec, k = 0xe5533f, R = 0.168 * F.ci, S0 = saiaDe(w), q = S0 ? Math.max(S0.r * (0.94 + 0.06 * F.qu), 0.2 * F.qu + 0.02) : R + 0.04, H = S0 ? S0.h + 0.02 : 0.3, rs = y => { const t = clamp((0.462 - y) / H, 0, 1); return lerp(0.168 * F.ci, q, Math.pow(t, 0.72)) * 1.07 + 0.016; }, zs = y => { const t = clamp((0.462 - y) / H, 0, 1); return rs(y) * lerp(0.76, 0.84, t) + F.ba * (1 - t) + 0.01; }; g.osso((x, y) => y > 0.5 ? [O.to, 1] : [O.sk, 1]); g.loft([[0.68, 0.19, 0.142 + F.pe, 0, 0.004], [0.56, R + 0.014, 0.128 + F.ba * 0.6, 0, F.ba * 0.6], [0.47, R + 0.022, 0.136 + F.ba, 0, F.ba * 0.7], [0.4, rs(0.4), zs(0.4), 0, F.ba * 0.5], [0.32, rs(0.32), zs(0.32), 0, F.ba * 0.3], [0.22, rs(0.22), zs(0.22), 0, 0.01]], (a, t, x, y) => { const X = Math.abs(x); if (y > 0.5 ? X > 0.1 || Math.cos(a) < 0.3 : Math.abs(a) > 1.02) return null; if (y < 0.49 && y > 0.462) return k; if (y < 0.24) return Math.sin(a * 26) > 0 ? k : c; if (y < 0.4 && y > 0.3 && X < 0.085) return y > 0.384 ? k : tomP(c, 0.88); return Math.sin(a * 7) > 0.88 ? tomP(c, 0.9) : c; }, { seg: 54, n: 18 }); for (const s of [-1, 1]) g.cobra([[s * 0.085, 0.675, 0.13, 0.013], [s * 0.09, 0.76, 0.075, 0.013], [s * 0.06, 0.785, -0.05, 0.013]], c, { seg: 5, n: 6 }); for (const s of [-1, 1]) g.cobra([[0, 0.48, -0.15, 0.012], [s * 0.05, 0.5, -0.175, 0.024], [s * 0.075, 0.455, -0.18, 0.02], [s * 0.02, 0.46, -0.16, 0.01]], k, { seg: 6, n: 8 }); },
  suspensorio(g, F) { g.osso(OSSO.to); for (const s of [-1, 1]) { g.cobra([[s * 0.085, 0.49, 0.122 + F.ba * 1.35, 0.013], [s * 0.088, 0.6, 0.134 + F.ba * 0.8, 0.013], [s * 0.092, 0.7, 0.13, 0.013], [s * 0.098, 0.768, 0.06, 0.013], [s * 0.085, 0.76, -0.08, 0.013], [s * 0.04, 0.64, -0.134, 0.013], [s * 0.02, 0.5, -0.122, 0.013]], 0x7a2233, { seg: 6, n: 16, chato: 0.6 }); g.s(0.016, s * 0.085, 0.5, 0.132 + F.ba * 1.35, 0xf0c04a, { det: 1 }); } },
  ferramentas(g, F) { g.osso(OSSO.qu); const R = 0.17 * F.ci + 0.016, Z = 0.13 + F.ba * 0.6; g.loft([[0.452, R, Z], [0.498, R, Z]], a => Math.abs(a) < 0.14 ? 0xf0c04a : 0x5a3319, { seg: 30, n: 1 }); for (const s of [-1, 1]) { g.b(0.034, 0.1, 0.085, s * (R + 0.012), 0.37, 0.01, 0x8a5530, { r: 0.01 }); g.b(0.036, 0.02, 0.087, s * (R + 0.012), 0.45, 0.01, 0x5a3319, { r: 0.006 }); } g.b(0.014, 0.12, 0.018, R + 0.014, 0.42, 0.03, 0xb8c4d0, { r: 0 }); g.b(0.018, 0.09, 0.022, R + 0.014, 0.44, -0.012, 0xe5533f, { r: 0 }); g.b(0.02, 0.1, 0.024, -R - 0.014, 0.43, 0.012, 0xc9803a, { r: 0 }); g.b(0.03, 0.03, 0.075, -R - 0.014, 0.53, 0.012, 0x9aa7b6, { r: 0.004 }); },
  fitametrica(g) { g.osso(OSSO.to); for (const s of [-1, 1]) g.cobra([[0, 0.792, -0.09, 0.013], [s * 0.088, 0.79, -0.03, 0.013], [s * 0.094, 0.752, 0.09, 0.013], [s * 0.078, 0.66, 0.142, 0.013], [s * 0.074, s > 0 ? 0.54 : 0.585, 0.138, 0.013]], (t, a) => fra(t * 16) < 0.24 ? 0x3a3d4a : 0xffd23f, { seg: 6, n: 26, chato: 0.5 }); },
  crachafone(g) { g.osso(OSSO.to); for (const s of [-1, 1]) g.cobra([[0, 0.79, -0.085, 0.008], [s * 0.08, 0.782, 0.02, 0.008], [s * 0.05, 0.69, 0.135, 0.008], [0, 0.6, 0.142, 0.008]], 0x2f9be0, { seg: 5, n: 10 }); g.b(0.06, 0.086, 0.014, 0, 0.51, 0.142, 0x2b2d3a, { r: 0.006 }); g.b(0.046, 0.066, 0.01, 0, 0.52, 0.15, 0x8fe0ff, { r: 0, glow: 0.4 }); },
  contas(g) { g.osso(OSSO.to); const L = [0xe5533f, 0xf6bf36, 0x3fb8ac, 0xffffff]; for (const [r, y, d] of [[0.092, 0.752, 0.042], [0.122, 0.735, 0.082]]) for (let i = 0; i < 15; i++) { const a = (i - 7) * 0.22; g.s(0.0145, Math.sin(a) * r, y - Math.cos(a) * d, 0.062 + Math.cos(a) * 0.076, L[(i + (d > 0.06 ? 2 : 0)) % 4], { det: 0 }); } },
  broche(g) { g.osso(OSSO.to); g.s(0.02, 0.1, 0.665, 0.132, 0xf0c04a, { det: 1, sz: 0.6 }); g.s(0.01, 0.1, 0.665, 0.146, 0xf0629a, { det: 0 }); },
  xale(g, F) { g.osso((x, y) => [OSSO.to, 1]); const c = 0x2f9d8f, k = 0xf6d27a, R = 0.205 * F.om; g.loft([[0.8, 0.088, 0.086, 0, -0.01], [0.758, 0.186 * F.om, 0.13], [0.68, R + 0.03, 0.158], [0.6, R + 0.052, 0.176]], (a, t, x, y) => { if (Math.cos(a) > 0.2 && Math.abs(x) < 0.012 + (0.79 - y) * 0.42) return null; if (t > 0.9) return Math.floor((a + 4) * 12) & 1 ? k : null; const v = Math.floor(t * 8), u = Math.floor((a + 4) * 7 + v * 0.5); return (u + v) % 4 === 0 ? k : t > 0.8 ? tomP(c, 0.76) : c; }, { seg: 46, n: 11 }); g.s(0.017, 0, 0.742, 0.13, k, { det: 1 }); },
  bolsinho(g, F) { g.osso(OSSO.to); g.cobra([[-0.14, 0.77, -0.02, 0.011], [-0.03, 0.66, 0.14, 0.011], [0.12, 0.53, 0.12, 0.011], [0.19 * F.ci, 0.47, 0.02, 0.011]], 0x8a5530, { seg: 5, n: 10 }); g.osso(OSSO.qu); const x = 0.2 * F.qu + 0.02; g.b(0.075, 0.12, 0.14, x, 0.34, 0.03, 0xc98a4a, { r: 0.022 }); g.b(0.08, 0.05, 0.145, x, 0.415, 0.03, 0x8a5530, { r: 0.014 }); for (const [a, b, c] of [[-0.01, 0.0, 0xf0629a], [0.012, 0.05, 0xffd23f], [0, 0.085, 0xffffff]]) { g.b(0.008, 0.05, 0.008, x + a, 0.44, b - 0.02, 0x4da43c, { r: 0 }); g.s(0.02, x + a, 0.505, b - 0.02, c, { det: 1 }); } },
  relogio(g, F) { g.osso(OSSO.eL); g.push(-figOmbro(F), 0.75, 0); g.loft([[-0.232, 0.044 * F.br, 0.047 * F.br], [-0.254, 0.042 * F.br, 0.045 * F.br]], a => Math.abs(a + 1.57) < 0.5 ? 0xfff6e2 : 0x5a3319, { seg: 12, n: 1 }); g.pop(); },
};
// só a roupa, sem ninguém dentro: as figuras da loja e do guarda-roupa. a: top, dress, bottom, shoes, neck ou back
SKINS.vazio = 0xff00ff;
function roupaGeo(w, a) {
  const G = corpoGeo(w, { skin: 'vazio', hair: 0, hc: 1 }, 1), O = OSSO, at = n => G.attributes[n], p = at('position'), c = at('color'), si = at('skinIndex'), sw = at('skinWeight'), N = p.count, on = [], ox = figOmbro(medida({}));
  const VAI = { top: [O.to, O.aL, O.eL, O.aR, O.eR], neck: [O.to], back: [O.to], dress: [O.qu, O.to, O.aL, O.eL, O.aR, O.eR, O.sk], bottom: saiaDe(w) ? [O.qu, O.sk] : [O.qu, O.lL, O.kL, O.lR, O.kR], shoes: [O.fL, O.fR] }[a], q = [0, 0, 0];
  for (let i = 0; i < N; i += 3) { let r = 0, g = 0, b = 0, y = 0, k = 0; for (let j = i; j < i + 3; j++) { r += c.getX(j); g += c.getY(j); b += c.getZ(j); y += p.getY(j) / 3; if (VAI.includes(sw.getX(j) >= sw.getY(j) ? si.getX(j) : si.getY(j))) k++; } if (k < 2 || (g < 0.13 * Math.min(r, b) && Math.min(r, b) > 0.05)) continue; if (a === 'top' && y < 0.43) continue; if (a === 'bottom' && y > (saiaDe(w) ? 0.47 : 0.424)) continue; on.push(i, i + 1, i + 2); }
  const novo = {}; for (const n in G.attributes) { if (n[0] === 's') continue; const A = G.attributes[n], z = A.itemSize, T = new A.array.constructor(on.length * z); on.forEach((i, j) => { for (let k = 0; k < z; k++) T[j * z + k] = A.array[i * z + k]; }); novo[n] = new THREE.BufferAttribute(T, z, A.normalized); }
  on.forEach((i, j) => { const o = sw.getX(i) >= sw.getY(i) ? si.getX(i) : si.getY(i), s = o === O.aL || o === O.eL ? -1 : o === O.aR || o === O.eR ? 1 : 0; if (!s) return; const P = novo.position, d = s * 0.34, x = P.getX(j) - s * ox, y = P.getY(j) - 0.74; P.setXY(j, s * ox + x * Math.cos(d) - y * Math.sin(d), 0.74 + x * Math.sin(d) + y * Math.cos(d)); });
  G.dispose(); const R = new THREE.BufferGeometry(); for (const n in novo) R.setAttribute(n, novo[n]); return R;
}
