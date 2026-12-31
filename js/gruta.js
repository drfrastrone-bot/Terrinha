'use strict';
// ============================================================
// gruta.js — a entrada da Lavra do Cafundó no vale, que existe desde sempre
//   Ninguém constrói esta: fica no norte do vale, no pé do morro, aberta para todo mundo. Até a 3.56 ficava na beira da avenida
//   GZ é quanto ela subiu: tudo aqui se mede a partir dele
//   Gruta.Q são os desenhos (placas de 16 pontos por unidade, com o jeito das árvores do vale). L diz onde cada placa fica
//   Quem fez a lavra em Obras continua com a dela, no mesmo lugar, como atalho dentro da fazenda
// ============================================================
const GZ = -38.6, Gruta = { em: [73.6, -4.5 + GZ] }; // onde a pessoa para
{
  const cl = (v, a, b) => v < a ? a : v > b ? b : v;
  const mix = (a, b, k) => { k = cl(k, 0, 1); const f = s => Math.round((a >> s & 255) * (1 - k) + (b >> s & 255) * k); return f(16) << 16 | f(8) << 8 | f(0); };
  // as mesmas rampas das árvores do vale
  const V0 = [0x1f5a36, 0x2c723a, 0x3f8d41, 0x55a848, 0x70bf52, 0x92d264, 0xbde58c], V2 = [0x184a35, 0x216039, 0x2d7b3e, 0x3d9644, 0x56b04c, 0x79c85a, 0xa5de7c];
  const TR = [0x2a1a18, 0x452b22, 0x64412e, 0x83593c, 0xa37450, 0xc0926a, 0xdcb58a], MU = [0x2f6a34, 0x4d8f3e, 0x7cb54c, 0xb0d868], PE = [0x2c2a34, 0x46444e, 0x64626a, 0x858288, 0xa6a2a2, 0xc6c1ba, 0xe4dfd4];
  const rn = Traco.rn, vn = Traco.vn2;
  // contorno de um ponto no tom escuro da própria coisa, como em Arv
  const borda = p => { const o = p.c.slice(), W = p.w, H = p.h; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { if (o[y * W + x] >= 0) continue; for (const [a, b] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) { const i = x + a, j = y + b; if (i < 0 || j < 0 || i >= W || j >= H || o[j * W + i] < 0) continue; const c = o[j * W + i], r = c >> 16, g = c >> 8 & 255, z = c & 255, m = Math.max(r, g, z) || 1, k = Math.min(1, 66 / m); p.c[y * W + x] = Math.round(r * k * 0.92) << 16 | Math.round(g * k) << 8 | Math.min(255, Math.round(z * k + 10)); break; } } return p; };
  // copa de tufos redondos: V é a lista [x, y, raio, fundo?]. G é o meio e o tamanho da copa inteira, que manda na luz
  const copa = (p, V, R, G, r) => {
    const W = p.w, H = p.h, M = new Int8Array(W * H).fill(-1), L = V.slice().sort((a, b) => (b[3] || 0) - (a[3] || 0) || a[1] - b[1]);
    for (const [vx, vy, rr0, fd, dt, g] of L) { const Q = g || G, fase = r() * 9, Rr = Math.ceil(rr0 + 2); for (let j = -Rr; j <= Rr; j++) for (let i = -Rr; i <= Rr; i++) { const a = Math.atan2(j, i), rr = rr0 * (1 + 0.05 * Math.sin(a * 4 + fase)), q = Math.hypot(i, j * 1.06); if (q > rr) continue; const X = Math.round(vx + i), Y = Math.round(vy + j); if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const u = i / rr, v = j / rr, gl = ((X - Q[0]) * -0.45 + (Y - Q[1]) * -0.95) / Q[2], l = (-0.42 * u - 0.8 * v) * 0.62 + gl * 0.42 + 0.1 + (dt || 0) - (fd ? 0.5 : 0); let t = l > 0.8 ? 6 : l > 0.5 ? 5 : l > 0.16 ? 4 : l > -0.2 ? 3 : l > -0.56 ? 2 : l > -0.95 ? 1 : 0; if (q > rr - 1.2 && v > -0.1) t = Math.max(0, t - 1); M[Y * W + X] = t; } }
    const K = Int8Array.from(M); for (let j = 2; j < H - 2; j += 5) for (let i = 2 + (j % 2) * 4; i < W - 3; i += 8) { const a = i + ((r() * 3) | 0) - 1, b = j + ((r() * 3) | 0) - 1; if (a < 0 || b < 0 || M[b * W + a] < 0) continue; const t = M[b * W + a], n = cl(t + (r() < 0.52 + (t > 3 ? 0.12 : 0) ? 1 : -1), 0, 6); for (const [e, f] of r() < 0.5 ? [[0, 0], [1, 0], [1, 1]] : [[0, 0], [1, 0], [0, 1]]) if (a + e < W && b + f < H && M[(b + f) * W + a + e] >= 0) K[(b + f) * W + a + e] = n; }
    for (let i = 0; i < W * H; i++) if (K[i] >= 0) p.c[i] = R[K[i]];
  };
  // uma copa inteira, igual às do vale: uma colmeia de tufos em volta do meio. z é a ordem: quem tem z maior fica na frente
  const arv = (r, x, y, R, dt) => { const L = [[x, y - R * 0.6, R * 0.46, 1, dt, [x, y, R]], [x, y, R * 0.8, 1, dt, [x, y, R]]]; for (const [v, U] of [[-0.62, [-0.4, 0.04, 0.46]], [-0.3, [-0.72, -0.24, 0.26, 0.72]], [0.04, [-0.8, -0.46, 0, 0.47, 0.8]], [0.36, [-0.66, -0.22, 0.24, 0.68]], [0.6, [-0.38, 0.06, 0.46]]]) for (const u of U) L.push([x + (u + r() * 0.1 - 0.05) * R, y + (v + r() * 0.08 - 0.04) * R, R * (0.29 + r() * 0.06), 0, dt, [x, y, R]]); return L; };
  const copas = (p, r, R, L) => { for (const [x, y, q] of L) copa(p, arv(r, x, y, q, 0), R, [x, y, q], r); };
  const cipo = (p, x, y, n, R, s) => { for (let j = 0; j < n; j++) { const a = x + Math.sin(j * 0.16 + s) * 1.6; p.set(a, y + j, R[2]); if (j % 5 === 2) { p.set(a - 1, y + j, R[4]); p.set(a - 2, y + j + 1, R[3]); } if (j % 5 === 4) { p.set(a + 1, y + j, R[3]); p.set(a + 2, y + j + 1, R[2]); } } p.set(x + Math.sin(n * 0.16 + s) * 1.6, y + n, R[5]); };
  // ---------- os desenhos ----------
  Gruta.Q = {
    samam(p) { const W = p.w, H = p.h, R = V0; for (const [a, l, t] of [[-0.95, 17, 1.6], [0.95, 17, 1.4], [-0.5, 21, 2.2], [0.55, 20, 2.1], [0.02, 20, 2.8], [-1.3, 12, 2.6], [1.3, 12, 2.5]]) Traco.fronde(p, W / 2 + a * 2, H - 3, -Math.PI / 2 + a, l, 4, R, t, a * 1.1); return borda(p); },
    folhona(p) { const W = p.w, H = p.h; for (const [a, l, w, t] of [[-0.9, 17, 4.4, 2], [0.95, 16, 4.2, 1.8], [-0.4, 21, 4.8, 2.6], [0.45, 19, 4.6, 2.4], [0, 15, 4.4, 3.4]]) Traco.folhaT(p, W / 2 + a * 3, H - 3, -Math.PI / 2 + a, l, w, V2, t, { cur: a * 0.8, nerv: 5, esc: V2[0] }); return borda(p); },
    pedram(p) { Traco.pedra(p, p.w / 2 - 6, p.h - 2, 11, 15, PE, MU, 5); Traco.pedra(p, p.w / 2 + 8, p.h - 2, 7, 9, PE, MU, 8); return borda(p); },
    // a caverna: pedra viva, com o escoramento que alguém deixou há muito tempo
    gruta(p) {
      const r = rn(41), W = p.w, H = p.h, cx = W / 2, y0 = H - 2; copas(p, r, V2, [[cx - 50, 44, 20], [cx + 50, 46, 20], [cx - 20, 30, 22], [cx + 24, 31, 22]]);
      for (const [x, w, h, s] of [[-46, 23, 60, 3], [45, 23, 56, 9], [2, 44, 84, 12], [-22, 25, 66, 16], [26, 24, 64, 17], [-61, 13, 28, 19], [62, 12, 24, 22]]) Traco.pedra(p, cx + x, y0, w, h, PE, MU, s);
      // o buraco: a pedra vai escurecendo para dentro, em degraus
      const f = (x, y) => { const dx = (x - cx) / 21, dy = (y0 - y) / 44; return dy < 0 ? 9 : Math.pow(Math.abs(dx), 2.3) + Math.pow(dy, 2.7) + (vn(x * 0.16, y * 0.16, 9) - 0.5) * 0.26; };
      for (let y = y0 - 52; y <= y0; y++) for (let x = Math.round(cx - 28); x <= cx + 28; x++) { const q = f(x, y); if (q > 1.16) continue; p.set(x, y, q > 1 ? PE[1] : q > 0.84 ? 0x2e2832 : q > 0.62 ? 0x211b27 : q > 0.4 ? 0x17121d : 0x100c15); }
      for (let y = y0 - 9; y <= y0; y++) for (let x = Math.round(cx - 17); x <= cx + 17; x++) if (f(x, y) < 0.95) p.set(x, y, mix(0x5a4636, 0x100c15, (y0 - y) / 10 + vn(x * 0.3, y * 0.4, 2) * 0.3));
      const viga = (x0, y0, x1, y1, w) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5), a = Math.atan2(y1 - y0, x1 - x0); for (let k = 0; k <= n; k++) for (let e = -w; e <= w; e += 0.5) { const u = e / w, x = x0 + (x1 - x0) * k / n - Math.sin(a) * e, y = y0 + (y1 - y0) * k / n + Math.cos(a) * e; let t = 3.7 - (Math.abs(Math.sin(a)) > 0.7 ? -u : u) * 1.7 + (vn(k * 0.05, e * 0.9, x0 | 0) - 0.5) * 2; if (Math.abs(u) > 0.86) t = 0.6; p.set(x, y, TR[cl(Math.round(t), 0, 6)]); } };
      viga(cx - 18, y0, cx - 16, y0 - 41, 3.2); viga(cx + 18, y0, cx + 16.5, y0 - 40, 3.2); viga(cx - 25, y0 - 41, cx + 25, y0 - 43, 3.8); viga(cx - 15, y0 - 30, cx - 7, y0 - 38, 1.8); viga(cx + 15, y0 - 30, cx + 8, y0 - 38, 1.8);
      for (const [x, y] of [[-17, -41], [17, -42]]) { p.set(cx + x, y0 + y, 0xc8d0da); p.set(cx + x + 1, y0 + y, 0x5b6474); }
      for (const [x, y, c] of [[0, 0, 0x2b2d3a], [0, 1, 0x2b2d3a], [-1, 2, 0x3a4152], [0, 2, 0x5b6474], [1, 2, 0x3a4152]]) p.set(cx - 22 + x, y0 - 37 + y, c); for (let j = 0; j < 6; j++) for (let i = -2; i <= 2; i++) p.set(cx - 22 + i, y0 - 34 + j, Math.abs(i) === 2 || j === 5 ? 0x3a4152 : j === 0 ? 0x5b6474 : i === 0 ? 0xfff0b0 : 0xffcf5a);
      // folhagem que desce da pedra
      for (const [x, y, n, s] of [[-27, 48, 20, 1], [-22, 44, 12, 2], [24, 47, 15, 4], [31, 50, 22, 3], [3, 34, 11, 6]]) cipo(p, cx + x, y, n, V0, s);
      for (const [x, y, w] of [[-34, 46, 9], [36, 50, 9], [-3, 26, 10], [12, 30, 8], [-58, 74, 7], [58, 78, 7]]) copa(p, [[cx + x - w * 0.7, y + 1, w * 0.62], [cx + x + w * 0.7, y + 1, w * 0.6], [cx + x, y - 2, w * 0.72]], V0, [cx + x, y, w * 1.4], r);
      return borda(p);
    },
  };
  Gruta.U = { copa, arv, copas, cipo, borda, V0, V2, TR, MU, PE };
  Gruta.TAM = { samam: [52, 34], folhona: [50, 32], pedram: [44, 24], gruta: [160, 118] };
}
// ---------- no vale ----------
{
  // onde cada desenho fica: [nome, x, z, virado?]. O que tem z maior está mais perto de quem olha
  const L = [['gruta', 73.6, -5.4], ['samam', 67.5, -4.8, 1], ['folhona', 66.3, -4.4], ['pedram', 69.0, -4.6, 1], ['samam', 69.9, -4.9], ['folhona', 77.6, -4.9], ['pedram', 78.7, -4.3], ['samam', 70.6, -4.4, 1]].map(q => [q[0], q[1], q[2] + GZ, q[3]]);
  const LG = 160, AL = 156, ONDE = { gruta: [0, 0], samam: [0, 120], folhona: [54, 120], pedram: [106, 120] }; // o lugar de cada desenho na folha
  Object.assign(Gruta, {
    // em volta da pedra e do caminho até ela, as árvores do sorteio não entram. Quem sorteia não percebe, e as outras ficam onde sempre ficaram
    vaga: (x, z) => x > 68.4 && x < 79.6 && z > -9 && z < 6 || x > 64 && x < 69.6 && z > -5.6 && z < 13,
    chao() { dirt(65.7, -2.2, 67.5, 13.4, 0.3); dirt(64.2, -3.9 + GZ, 83.2, 4.2 + GZ, 2.2); dirt(72.5, -4.9 + GZ, 74.7, -1.0 + GZ, 0.4); },
    // as placas entram já no lugar, vazias; a figura é pintada aos poucos, na abertura
    planta() {
      const g = new THREE.BufferGeometry(), P0 = [], U0 = [], N0 = [], I = [], C = PX.cos, SN = PX.sin; for (const [n, x, z, vi] of L) { const [w, h] = this.TAM[n], [ax, ay] = ONDE[n], x0 = (Math.round(x * 16) - w / 2) / 16, yb = (Math.round((0.02 * C - z * SN) * 16) / 16 + z * SN) / C, k = P0.length / 3; P0.push(x0, yb, z, x0 + w / 16, yb, z, x0 + w / 16, yb + h / 16 / C, z, x0, yb + h / 16 / C, z); const u0 = ax / LG, u1 = (ax + w) / LG, v0 = (ay + h) / AL, v1 = ay / AL; U0.push(vi ? u1 : u0, v0, vi ? u0 : u1, v0, vi ? u0 : u1, v1, vi ? u1 : u0, v1); for (let i = 0; i < 4; i++) N0.push(0, 1, 0); I.push(k, k + 1, k + 2, k, k + 2, k + 3); }
      g.setAttribute('position', new THREE.Float32BufferAttribute(P0, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U0, 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N0, 3)); g.setIndex(I);
      const d = this.dd = new Uint8Array(LG * AL * 4), t = this.tx = Traco.dado(d, LG, AL); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(g, PX.liso(new THREE.MeshLambertMaterial({ map: t, alphaTest: 0.5 }))); m.castShadow = false; m.receiveShadow = false; m.matrixAutoUpdate = false; World.scene.add(m); Fila.D.unshift(...Object.keys(ONDE).map(n => Object.assign(() => this.pinta1(n), { vale: 1 })));
      const s = mesh(geo('gruta_sombra'), MAT.std, true, false); s.position.z = GZ; s.updateMatrix(); s.matrixAutoUpdate = false; World.scene.add(s);
      const c = mesh(geo('gruta_coisas'), MAT.std); c.position.z = GZ; c.updateMatrix(); c.matrixAutoUpdate = false; World.scene.add(c); { const q = mesh(geo('gruta_poste'), MAT.std); q.matrixAutoUpdate = false; World.scene.add(q); }
      for (const [t, x, y, z] of [['LAVRA', 73.6, 3.42, -5.3 + GZ], ['LAVRA', 64.7, 2.4, 11.8]]) { const q = Lenhador.placa(t); q.position.set(x, y, z); World.scene.add(q); pinSign(q); }
      addCol(76.2, -3.5 + GZ, 0.56, 0.42); addCol(77.5, -3.2 + GZ, 0.36, 0.28); addCol(64.7, 11.7, 0.14, 0.14); Campo.luz.push([72.3, -4.5 + GZ, 2.3, 1.5], [65, 12, 1.9, 1.4]);
      addCol(73.6, -8.6 + GZ, 5.1, 3.2); addCol(66.6, -4.5 + GZ, 0.7, 0.3); addCol(69.6, -4.8 + GZ, 1.3, 0.3); addCol(77.9, -4.8 + GZ, 1.2, 0.4);
    },
    pinta1(n) { const [w, h] = this.TAM[n], [ax, ay] = ONDE[n], p = new Traco.Tela(w, h), d = this.dd; this.Q[n](p); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = p.c[y * w + x], o = ((ay + y) * LG + ax + x) * 4; if (c < 0) continue; d[o] = c >> 16; d[o + 1] = c >> 8 & 255; d[o + 2] = c & 255; d[o + 3] = 255; } this.tx.needsUpdate = true; },
    // ---------- entrar ----------
    desce() { const f = () => Lavra.desce(); if (P.z < -4.7 + GZ || !goTo(this.em[0], -4.9 + GZ, 0.36, f)) f(); },
    toca(at) { for (let h = 0.4; h < 4.8; h += 0.35) { const q = at(h); if (Math.abs(q[1] + 5.4 - GZ) < 0.34 && Math.abs(q[0] - 73.6) < 4.6) return true; } return false; },
  });
  // o que as pessoas deixaram por ali: o trilho, o vagonete e a caixa de pedras bonitas
  model('gruta_coisas', g => {
    const W1 = [0x5f3c22, 0xa8733f], W2 = [0x6f4828, 0xbd854c];
    for (let i = 0; i < 6; i++) g.b(0.9, 0.035, 0.14, 73.6, 0, -5.1 + i * 0.42, i % 2 ? 0x6f4828 : 0x5f3c22, { r: 0 }); for (const s of [-1, 1]) g.b(0.06, 0.06, 2.4, 73.6 + s * 0.27, 0.03, -4.05, [0x5b6474, 0xb4bfcb], { r: 0 });
    g.push(76.2, 0, -3.5, 0.24, 0.95); MODELS.lv_vagao(g); MODELS.lv_carga3(g); g.pop();
    g.push(77.5, 0, -3.2); g.b(0.66, 0.34, 0.46, 0, 0, 0, [PAL.wood, PAL.woodL], { r: 0.01 }); for (const y of [0.09, 0.22]) g.b(0.68, 0.025, 0.47, 0, y, 0, PAL.woodD, { r: 0 }); g.b(0.56, 0.02, 0.36, 0, 0.33, 0, 0x4a2c1a, { r: 0 }); for (const [x, z, h, c, a] of [[-0.15, 0, 0.3, [0xb05ae0, 0xf0b8ff], 0.2], [0.02, 0.05, 0.36, [0x3fb0e0, 0xc0f4ff], -0.1], [0.17, -0.02, 0.28, [0xf0a020, 0xffe090], -0.35]]) { g.push(x, 0.32, z, 0, 1, 0, a); g.c(0.07, 0.07, h * 0.7, 0, 0, 0, c, { seg: 6 }); g.c(0.001, 0.07, h * 0.3, 0, h * 0.7, 0, [c[1], 0xffffff], { seg: 6 }); g.pop(); } g.pop();
    // a chama do lampião da caverna
    g.c(0.09, 0.09, 0.26, 72.24, 2.92, -5.32, 0xffd878, { seg: 6, glow: 1 });
  });
  model('gruta_poste', g => { const W1 = [0x5f3c22, 0xa8733f], W2 = [0x6f4828, 0xbd854c]; // na beira da avenida, onde a estrada da lavra começa
    g.b(0.15, 3.0, 0.15, 64.7, 0, 11.7, W1, { r: 0.01 }); g.b(0.21, 0.08, 0.21, 64.7, 2.98, 11.7, 0xe0b880, { r: 0 }); g.b(0.34, 0.06, 0.06, 64.88, 2.08, 11.75, W2, { r: 0 }); g.c(0.05, 0.1, 0.06, 65.02, 1.96, 11.76, 0x3a4152, { seg: 8 }); g.c(0.09, 0.09, 0.2, 65.02, 1.76, 11.76, 0xffd878, { seg: 8, glow: 1 }); g.c(0.1, 0.1, 0.04, 65.02, 1.72, 11.76, 0x3a4152, { seg: 8 });
  });
  // a sombra no chão sai de pedras que não aparecem
  model('gruta_sombra', g => { for (const [x, y, r] of [[-2.8, 1.6, 2], [0, 2.4, 2.4], [2.8, 1.6, 2]]) g.s(r, 73.6 + x, y, -6.4, 0xffffff, { det: 1 }); for (let i = 1; i < g.aux.length; i += 2) g.aux[i] = 60; });
}
// ---------- ligações com o resto do jogo ----------
{
  const pe = (id, x, z, v) => POI.push(Object.assign({ id, x, z, rt: 0.5, on: () => !Lenha.J }, v));
  pe('gruta', 73.6, -4.9 + GZ, { r: 1.4, t: () => 'Descer', ic: 'escada', f: () => Gruta.desce() }); pe('grutap', 77.2, -2.6 + GZ, { r: 1.1, t: () => 'Pedras', ic: 'gema', f: () => Lavra.abre() });
  PLACES.push(['gruta', 'Lavra do Cafundó', 'picareta', Gruta.em[0], Gruta.em[1], '#7a5a8c']);
  // no mapa do celular, o outro lado da ponte tem a sua própria parte
  MAPR.campo = ['Campo', 'folha', 44, 92, -13, 30]; MAPL.campo = [['Depois da ponte', []]]; MAPR.serra = ['Serra', 'pinheiro', 46, 224, -96, -13]; MAPL.serra = [['No pé da serra', [['gruta', 'Pedra, carvão, ferro e pedras bonitas']]]]; if (!IC.pinheiro) IC.pinheiro = icPx(['.....xx.....', '....xxxx....', '...xxxxxx...', '....xxxx....', '...xxxxxx...', '..xxxxxxxx..', '...xxxxxx...', '..xxxxxxxx..', '.xxxxxxxxxx.', '.....xx.....', '.....xx.....', '....xxxx....']);
}
