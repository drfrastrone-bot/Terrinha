'use strict';
// ============================================================
// norpedra.js — a serra que fecha o norte do vale: os paredões, os morros de pedra e a cachoeira
//   São placas pintadas por código, com o mesmo traço da entrada da lavra (Gruta.U e Traco). Penha.Q são os desenhos e Penha.TAM o tamanho de cada um
//   Penha.L diz onde cada placa fica: [desenho, x, z, virado?, quanto fecha atrás]. Quem anda esbarra no pé da pedra, e nunca passa por trás dela
//   A água que cai é uma faixa só, que desce de ponto em ponto (Penha.passo)
// ============================================================
const Penha = { L: [], TAM: { par0: [264, 142], par1: [264, 150], morro: [176, 104], queda: [272, 168], seixo: [58, 30], espuma: [104, 30], mirante: [216, 156] } };
{
  const U = Gruta.U, rn = Traco.rn, { copa, copas, cipo, borda, V0, V2, MU, PE } = U, FU = [0x1c1b24, 0x2f2d38, 0x44424c, 0x5c5a62, 0x77747a, 0x928e8c, 0xb0aaa0];
  // um paredão: fileira de pedras escuras no fundo, a serra na frente, mato em cima e pedra solta no pé
  // en é o quanto ela desce nas pontas: 0 fica reta, 1 vira um morro
  const paredao = (p, s, alt, en, fura) => {
    const r = rn(s), W = p.w, H = p.h, y0 = H - 6, L = [], ab = (x, m) => fura && Math.abs(x - fura[0]) < fura[1] + m, k = x => 1 - en * Math.pow(Math.abs(x / W * 2 - 1), 2.4) * 0.72;
    copas(p, r, V2, Array.from({ length: Math.round(W / 30) }, (_, i) => { const x = 24 + i * (W - 48) / Math.max(1, Math.round(W / 30) - 1) + r() * 6 - 3; return [x, y0 - alt * k(x) * 1.02 + r() * 12, 15 + r() * 5]; }).filter(q => !ab(q[0], 8)));
    for (let x = 27; x < W - 24; x += 24) { const q = x + r() * 6 - 3; L.push([q, 21 + r() * 5, alt * k(q) * (0.86 + r() * 0.12), 1]); } for (let x = 26; x < W - 22; x += 27) { const q = x + r() * 8 - 4; L.push([q, 21 + r() * 5, alt * k(q) * (0.6 + r() * 0.26), 0]); }
    L.forEach(([x, w, h, fd], i) => { if (ab(x, fd ? 0 : w * 0.55)) return; const m = Math.min(w, x - 2, W - 3 - x); Traco.pedra(p, Math.round(x), y0 - (fd ? 3 : ((i * 5) % 4) - 2), Math.round(m), Math.round(h), fd ? FU : PE, MU, s + i * 7); });
    for (let i = 0; i < W / 42; i++) { const x = 26 + i * 40 + r() * 16; if (x > W - 14 || ab(x, 6)) continue; cipo(p, x, y0 - alt * k(x) * (0.5 + r() * 0.3), 10 + r() * 20, V0, i); }
    for (let i = 0; i < W / 30; i++) { const x = 20 + i * 29 + r() * 14, y = y0 - alt * k(x) * (0.42 + r() * 0.42), w = 7 + r() * 3; if (x > W - 18 || ab(x, 12)) continue; copa(p, [[x - w * 0.7, y + 1, w * 0.62], [x + w * 0.7, y + 1, w * 0.6], [x, y - 2, w * 0.72]], V0, [x, y, w * 1.4], r); }
    for (let x = 16; x < W - 14; x += 22 + r() * 24) { if (ab(x, 0)) continue; Traco.pedra(p, Math.round(x), y0 + 2 + ((r() * 3) | 0), Math.round(7 + r() * 7), Math.round(8 + r() * 12), PE, MU, s + 400 + (x | 0)); }
    for (let x = 18; x < W - 16; x += 30 + r() * 28) { if (ab(x, 8)) continue; const w = 6 + r() * 3, y = y0 - 3 + r() * 3; copa(p, [[x - w * 0.7, y, w * 0.62], [x + w * 0.7, y, w * 0.6], [x, y - 3, w * 0.72]], V0, [x, y - 1, w * 1.4], r); }
    return p;
  };
  Penha.Q = {
    par0: p => borda(paredao(p, 11, 112, 0.18)), par1: p => borda(paredao(p, 57, 120, 0.18)), morro: p => borda(paredao(p, 83, 80, 1)),
    // a cachoeira: a serra se abre no meio, e a água passa por trás das pedras da beirada
    queda(p) { paredao(p, 131, 140, 0.4, [136, 44]); for (const [x, w, h, s] of [[76, 26, 96, 3], [94, 16, 62, 21], [104, 11, 26, 9], [196, 26, 92, 14], [179, 16, 56, 33], [168, 10, 22, 38], [60, 18, 40, 41], [214, 19, 44, 47]]) Traco.pedra(p, x, p.h - 2, w, h, PE, MU, s); cipo(p, 88, 74, 26, V0, 2); cipo(p, 186, 80, 22, V0, 5); return borda(p); },
    seixo(p) { Traco.pedra(p, 20, p.h - 2, 15, 20, PE, MU, 63); Traco.pedra(p, 43, p.h - 2, 10, 12, PE, MU, 66); return borda(p); },
    // o mirante: a escada de madeira sobe em dois lances, encostada na pedra, até o tablado lá de cima
    mirante(p) {
      const W = p.w, y0 = p.h - 6, T = U.TR, cl = v => Math.max(0, Math.min(6, Math.round(v))); paredao(p, 211, 104, 0.5); const viga = (x0, a, x1, b, w, k) => { const n = Math.ceil(Math.hypot(x1 - x0, b - a) * 1.6), g = Math.atan2(b - a, x1 - x0); for (let i = 0; i <= n; i++) for (let e = -w; e <= w; e += 0.5) p.set(x0 + (x1 - x0) * i / n - Math.sin(g) * e, a + (b - a) * i / n + Math.cos(g) * e, T[Math.abs(e / w) > 0.8 ? 0 : cl((k || 4) - e / w * 1.4 + (Traco.vn2(i * 0.08, e, x0 | 0) - 0.5) * 2)]); };
      const lance = (x0, a, x1, b) => { const n = Math.round(Math.abs(b - a) / 5); for (let y = 0; y < 10; y++) for (let i = 0; i <= 60; i++) { const x = x0 + (x1 - x0) * i / 60, yy = a + (b - a) * i / 60; p.set(x, yy + y - 2, 0x2a1a18); p.set(x + 1, yy + y - 2, 0x2a1a18); } for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = a + (b - a) * i / n; for (let q = -7; q <= 7; q++) { p.set(x + q, y - 1, T[5]); p.set(x + q, y, T[4]); p.set(x + q, y + 1, T[1]); } } viga(x0, a - 12, x1, b - 12, 1.3, 5); for (let i = 0; i <= 3; i++) { const x = x0 + (x1 - x0) * i / 3, y = a + (b - a) * i / 3; viga(x, y - 1, x, y - 12, 1, 4); } };
      const tab = (x0, x1, y, h) => { for (let x = x0; x <= x1; x++) for (let j = 0; j < h; j++) p.set(x, y + j, j === 0 ? T[6] : j === h - 1 ? T[0] : T[cl(4 - j * 0.5 - ((x - x0) % 9 === 8 ? 2 : 0))]); };
      viga(52, y0 - 40, 52, y0, 1.6, 3); viga(78, y0 - 40, 78, y0, 1.6, 3); viga(136, y0 - 92, 136, y0 - 4, 1.8, 3); viga(196, y0 - 92, 196, y0 - 16, 1.8, 3); lance(112, y0 - 3, 74, y0 - 42); tab(46, 82, y0 - 46, 6); lance(64, y0 - 49, 128, y0 - 92); tab(122, 204, y0 - 98, 8); for (const x of [124, 150, 176, 202]) viga(x, y0 - 99, x, y0 - 113, 1.3, 5); viga(122, y0 - 113, 204, y0 - 113, 1.3, 5); for (const [x, y] of [[0, 0], [1, 0], [0, 1], [1, 1], [2, 1], [2, 0], [3, 1], [0, 2], [1, 2], [2, 2]]) p.set(203 + x, y0 - 122 + y, 0xe5533f); return borda(p);
    },
    espuma(p) { const r = rn(8), W = p.w; for (let i = 0; i < 70; i++) { const u = r() * 2 - 1, x = W / 2 + u * (W / 2 - 8), y = p.h - 5 - r() * r() * (1 - u * u * 0.8) * 20, R = 2 + r() * 4; for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) if (a * a + b * b < R * R) p.set(x + a, y + b, b < -R * 0.2 ? 0xffffff : b < R * 0.45 ? 0xdff6ff : 0xa9e2f6); } return p; },
  };
  // o paredão do norte inteiro, de uma ponta à outra. Os pés não ficam em linha reta
  const r = rn(77), N = Penha.L; N.push(['queda', 43.4, NORTE.z + 7.4, 0, 14]);
  for (let x = 58.6, i = 0; x < 297; i++) { N.push([i % 2 ? 'par1' : 'par0', x, NORTE.z + 0.6 + Math.sin(x * 0.045) * 1.5 + (r() - 0.5) * 0.8, r() < 0.5 ? 1 : 0, 9]); x += 11.6 + r() * 1.6; } N.push(['par0', 28.6, NORTE.z + 5.4, 1, 9], ['par1', 15, NORTE.z + 3.4, 0, 9]);
  // os morros soltos no meio da mata
  N.push(['morro', 63.8, -48.2, 0, 6], ['morro', 86.2, -47.6, 1, 6], ['morro', 152.4, -51.4, 0, 6], ['morro', 160.4, -63.4, 1, 6], ['morro', 192.6, -56.8, 0, 6], ['morro', 236, -52, 1, 6], ['morro', 262, -40, 0, 6], ['morro', 96, -76, 1, 6], ['morro', 247, -72, 0, 6], ['mirante', 181.6, -80.6, 0, 12]);
  N.push(['seixo', 54.2, -82.4, 0, 0.5], ['seixo', 34.2, -82, 1, 0.5], ['seixo', 51.6, -83, 1, 0.4]);
}
Object.assign(Penha, {
  AW: 548, AH: 486, ONDE: { par0: [0, 0], par1: [270, 0], queda: [0, 154], morro: [276, 154], seixo: [276, 262], espuma: [276, 296], mirante: [0, 326] },
  // o que está fechado: o pé de cada paredão e o que fica atrás dele
  // consultado muitas vezes por quadro: a lista fica separada em faixas de 8 de largura
  FX: null, fecha(x, z) { if (z > -38) return false; if (!this.FX) { const F = this.FX = {}; for (const [n, a, b, , f] of this.L) if (f > 4) { const m = this.TAM[n][0] / 32 - 0.5; for (let k = Math.floor((a - m) / 8); k <= Math.floor((a + m) / 8); k++) (F[k] = F[k] || []).push([a, m, b - f, b + 0.15]); } } const L = this.FX[Math.floor(x / 8)]; if (L) for (const q of L) if (z < q[3] && z > q[2] && Math.abs(x - q[0]) < q[1]) return true; return false; },
  atras(x, z, m) { for (const [n, a, b, , f] of this.L) if (f > 0 && z < b + (m || 0) && z > b - f - 1.4 && Math.abs(x - a) < this.TAM[n][0] / 32 + (m || 0)) return true; return false; },
  face(P0, U0, N0, I, n, x, z, vi, y) { const [w, h] = this.TAM[n], [ax, ay] = this.ONDE[n], C = PX.cos, SN = PX.sin, x0 = (Math.round(x * 16) - w / 2) / 16, yb = (Math.round(((y || 0.02) * C - z * SN) * 16) / 16 + z * SN) / C, k = P0.length / 3; P0.push(x0, yb, z, x0 + w / 16, yb, z, x0 + w / 16, yb + h / 16 / C, z, x0, yb + h / 16 / C, z); const u0 = ax / this.AW, u1 = (ax + w) / this.AW, v0 = (ay + h) / this.AH, v1 = ay / this.AH; U0.push(vi ? u1 : u0, v0, vi ? u0 : u1, v0, vi ? u0 : u1, v1, vi ? u1 : u0, v1); for (let i = 0; i < 4; i++) N0.push(0, 1, 0); I.push(k, k + 1, k + 2, k, k + 2, k + 3); },
  malha(L) { const P0 = [], U0 = [], N0 = [], I = []; for (const [n, x, z, vi, , y] of L) this.face(P0, U0, N0, I, n, x, z, vi, y); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P0, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U0, 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N0, 3)); g.setIndex(I); const m = new THREE.Mesh(g, this.mt); m.castShadow = m.receiveShadow = false; m.matrixAutoUpdate = false; World.scene.add(m); return m; },
  planta() {
    this.dd = new Uint8Array(this.AW * this.AH * 4); this.tx = Traco.dado(this.dd, this.AW, this.AH); this.tx.colorSpace = THREE.SRGBColorSpace; this.mt = PX.liso(new THREE.MeshLambertMaterial({ map: this.tx, alphaTest: 0.5 }));
    // em pedaços, para só desenhar o que está perto da câmera
    const G = {}; for (const q of this.L) { const k = Math.floor(q[1] / 48); (G[k] = G[k] || []).push(q); } for (const k in G) this.malha(G[k]);
    for (const [n, x, z, , f] of this.L) if (f > 0) { const w = this.TAM[n][0] / 32; addCol(x, z - f / 2, w - 0.5, f / 2); }
    Fila.D.unshift(...Object.keys(this.ONDE).map(n => Object.assign(() => this.pinta1(n), { vale: 1 })));
    this.agua();
  },
  pinta1(n) { const [w, h] = this.TAM[n], [ax, ay] = this.ONDE[n], p = new Traco.Tela(w, h), d = this.dd; this.Q[n](p); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = p.c[y * w + x], o = ((ay + y) * this.AW + ax + x) * 4; if (c < 0) continue; d[o] = c >> 16; d[o + 1] = c >> 8 & 255; d[o + 2] = c & 255; d[o + 3] = 255; } this.tx.needsUpdate = true; },
  // ---------- a água que cai ----------
  X: 43.4, Z: NORTE.z + 7.3, W: 96, H: 136,
  agua() {
    const W = this.W, H = 64, d = new Uint8Array(W * H * 4), K = [0x2f86bd, 0x4aa6d8, 0x6cc4ea, 0x9fdef6, 0xd4f3fd, 0xffffff], v = (x, y, s) => { const T = 64; const a = Traco.vn2(x, y, s), b = Traco.vn2(x, y - T * 0.0625, s), k = (y / (T * 0.0625)) % 1; return a * (1 - k) + b * k; };
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const e = Math.min(x, W - 1 - x) / 22, q = v(x * 0.24, y * 0.0625, 3) * 0.55 + v(x * 0.6 + 9, y * 0.0625, 7) * 0.45, t = q * 6.6 - 1.1 + (e < 1 ? (1 - e) * 1.2 : 0), c = K[Math.max(0, Math.min(5, Math.floor(t)))], o = (y * W + x) * 4; d[o] = c >> 16; d[o + 1] = c >> 8 & 255; d[o + 2] = c & 255; d[o + 3] = 255; }
    const t = this.ta = Traco.dado(d, W, H); t.colorSpace = THREE.SRGBColorSpace; t.wrapT = THREE.RepeatWrapping; const C = PX.cos, SN = PX.sin, z = this.Z, x0 = Math.round(this.X * 16 - W / 2) / 16, yb = (Math.round((-0.1 * C - z * SN) * 16) / 16 + z * SN) / C, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([x0, yb, z, x0 + W / 16, yb, z, x0 + W / 16, yb + this.H / 16 / C, z, x0, yb + this.H / 16 / C, z], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, this.H / 64, 0, this.H / 64], 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    const m = new THREE.Mesh(g, PX.liso(new THREE.MeshLambertMaterial({ map: t }))); m.matrixAutoUpdate = false; World.scene.add(m); this.es = [0, 1].map(i => this.malha([['espuma', this.X + i * 0.25, this.Z + 0.35 + i * 0.1, i, 0, -0.02]])); this.es[1].visible = false;
  },
  t: 0, passo(dt) { if (!this.ta || Dentro.on || P.z > -40 || P.x > 90) return; this.t += dt; const k = Math.floor(this.t * 14); if (k !== this.k) { this.k = k; this.ta.offset.y = k * 3 % 64 / 64; const a = (k >> 2) % 2; this.es[0].visible = !a; this.es[1].visible = !!a; } },
});
Norte.D.push(() => Penha.planta()); { const v = Norte.vaga, l = Norte.livre; Norte.vaga = (x, z) => v.call(Norte, x, z) || Penha.atras(x, z, 0.6); Norte.livre = (x, z) => l.call(Norte, x, z) && !Penha.fecha(x, z); }
