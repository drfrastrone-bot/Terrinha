'use strict';
// ============================================================
// frente.js — a frente da fazenda: avenida com curva, calçada, praça do mural, orla do lago e travessia
// ============================================================
model('floreira', g => { g.b(1.5, 0.34, 0.56, 0, 0, 0, [0xb06a44, 0xcf8a5c], { r: 0.03 }); g.b(1.6, 0.08, 0.66, 0, 0.32, 0, 0xe0a070, { r: 0.02 }); g.b(1.4, 0.05, 0.46, 0, 0.37, 0, 0x5b3a22, { r: 0 }); const C = [0xf0629a, 0xffd23f, 0xffffff, 0xe5533f]; for (let i = 0; i < 9; i++) { const x = -0.6 + i * 0.15, z = (i % 3 - 1) * 0.13; g.blob(0.1, x, 0.44, z, [0x3f8f3f, 0x7dbb48], { det: 1, amp: 0.4, seed: i % 4 }); g.s(0.1, x, 0.6, z + 0.02, C[i % 4], { det: 1 }); } });
model('lixeira', g => { g.c(0.2, 0.17, 0.56, 0, 0, 0, [0x2f6b50, 0x3f8a6a], { seg: 12 }); g.c(0.22, 0.22, 0.07, 0, 0.54, 0, 0x2a5a44, { seg: 12 }); g.b(0.18, 0.18, 0.02, 0, 0.2, 0.19, 0xeaffd8, { r: 0 }); });
model('balaustre', g => { for (const x of [-0.95, 0, 0.95]) { g.b(0.14, 0.62, 0.14, x, 0, 0, 0xf4efe4, { r: 0.02 }); g.b(0.2, 0.07, 0.2, x, 0.6, 0, 0xffffff, { r: 0.01 }); } for (const y of [0.18, 0.42]) g.b(1.9, 0.09, 0.07, 0, y, 0, 0xe6decf, { r: 0 }); });
model('entradap', g => { for (const s of [-1, 1]) { g.b(0.62, 0.9, 0.62, s * 2.1, 0, 0, [0xb08a68, 0xd8b894], { r: 0.04 }); g.b(0.76, 0.12, 0.76, s * 2.1, 0.88, 0, 0xf4efe4, { r: 0.02 }); g.s(0.2, s * 2.1, 1.16, 0, 0xffe6ac, { det: 1, glow: 2 }); g.blob(0.34, s * 2.72, 0.24, 0.1, [0x3f8f3f, 0x8bc95c], { det: 1, amp: 0.4 }); } });
// posto de entregas: mural dos pedidos, balcão do despachante e o banco onde os carregadores esperam o caminhão
const POSTO = { x: -3.3, z: 14.3, lug: [[-2.08, 13.5], [-1.32, 13.5], [-0.56, 13.5]], mesa: [-3.2, 14.02] }, CERF = 20.2; // CERF: linha da cerca que separa a fazenda da rua
model('posto', g => {
  const W = 6.2, vd = 0x2f6b56, cr = 0xfff3dc, md = PAL.woodD, mm = PAL.wood; g.b(W + 0.1, 0.09, 3.1, 0, 0, 0, 0xa89c88, { r: 0 }); for (let i = 0; i < 16; i++) g.b(W / 16 - 0.03, 0.05, 2.96, -W / 2 + W / 32 + i * W / 16, 0.08, 0, i % 2 ? 0xc99a62 : 0xbf9058, { r: 0 });
  g.b(W, 2.2, 0.16, 0, 0.1, -1.36, [0xe6d8ba, cr], { r: 0 }); g.b(W + 0.04, 0.42, 0.2, 0, 0.1, -1.35, [shade(vd, 0.86), vd], { r: 0 }); g.b(W + 0.06, 0.07, 0.22, 0, 0.52, -1.35, 0xf0c25a, { r: 0 });
  for (const x of [-W / 2 + 0.1, 0.72, W / 2 - 0.1]) { g.b(0.17, 2.45, 0.17, x, 0.1, -0.72, [md, mm], { r: 0 }); g.b(0.28, 0.14, 0.28, x, 0.1, -0.72, PAL.stone, { r: 0 }); }
  g.push(0, 2.56, -1.0, 0, 1, 0.3); for (let i = 0; i < 20; i++) g.b(0.34, 0.1, 1.2, -3.23 + i * 0.34, 0, 0, i % 2 ? 0xe5533f : 0xc23a2c, { r: 0 }); g.b(6.84, 0.14, 0.08, 0, -0.04, 0.6, 0xfff3dc, { r: 0 }); g.pop();
  // mural dos pedidos
  g.push(-1.95, -0.02, -1.38); g.b(2.34, 1.2, 0.12, 0, 0.62, 0.08, md, { r: 0 }); g.b(2.12, 0.98, 0.06, 0, 0.73, 0.14, [0xc89a5e, 0xdcb478], { r: 0 }); papel(g, -0.7, 0.92, 0.5, 0.62, 0xfffaf0, 0.05, 0.19); papel(g, 0, 0.82, 0.52, 0.72, 0xfff0b8, -0.03, 0.19); papel(g, 0.69, 0.96, 0.48, 0.58, 0xd8f0ff, 0.04, 0.19); g.pop();
  // balcão do despachante
  g.b(1.16, 0.74, 0.44, 0.1, 0.1, 0.42, [shade(vd, 0.86), vd], { r: 0 }); g.b(1.3, 0.09, 0.58, 0.1, 0.84, 0.42, 0xd9a868, { r: 0 }); g.b(0.26, 0.03, 0.34, -0.2, 0.93, 0.42, 0x8a5a2c, { r: 0 }); g.b(0.2, 0.02, 0.27, -0.2, 0.96, 0.44, 0xffffff, { r: 0 }); g.c(0.1, 0.12, 0.07, 0.48, 0.93, 0.46, 0xf0c25a, { seg: 10 }); g.s(0.03, 0.48, 1.03, 0.46, 0xf0c25a, { det: 1 }); g.b(0.16, 0.3, 0.12, 0.22, 0.93, 0.34, 0x3a3d4a, { r: 0 }); g.b(0.03, 0.22, 0.03, 0.27, 1.22, 0.34, 0x3a3d4a, { r: 0 });
  g.c(0.24, 0.24, 0.05, 0.1, 1.62, -1.24, 0x3a2418, { axis: 'z', seg: 16 }); g.c(0.2, 0.2, 0.06, 0.1, 1.62, -1.23, 0xfffaf0, { axis: 'z', seg: 16 }); g.b(0.03, 0.14, 0.02, 0.1, 1.64, -1.19, 0x2b2430, { r: 0 }); g.b(0.1, 0.03, 0.02, 0.14, 1.62, -1.19, 0x2b2430, { r: 0 });
  // banco de espera, capacetes e bebedouro
  g.b(2.2, 0.09, 0.44, 1.98, 0.4, -0.86, 0xd9a868, { r: 0 }); for (const x of [0.98, 1.98, 2.98]) g.b(0.1, 0.32, 0.36, x, 0.1, -0.86, md, { r: 0 }); g.b(2.2, 0.24, 0.06, 1.98, 0.72, -1.22, 0xd9a868, { r: 0 }); g.b(2.0, 0.08, 0.06, 2.0, 1.42, -1.24, md, { r: 0 }); for (const [x, c] of [[1.38, 0xf2b81d], [2, 0xf2b81d], [2.62, 0xf28a2c]]) { g.s(0.17, x, 1.36, -1.14, c, { det: 1, sy: 0.8 }); g.b(0.4, 0.05, 0.2, x, 1.27, -1.1, c, { r: 0 }); }
});
model('pontob', g => { // ponto de ônibus
  const az = 0x2f6fae, cz = 0x5b6270; g.b(3, 0.08, 1.2, 0, 0, 0, 0xc9c2b4, { r: 0 }); for (const x of [-1.36, 1.36]) for (const z of [-0.44, 0.44]) g.b(0.09, 2.0, 0.09, x, 0.06, z, cz, { r: 0 }); g.b(2.64, 1.05, 0.04, 0, 0.62, -0.46, 0xbfe4f2, { r: 0, glow: 0.2 }); for (const y of [0.58, 1.66]) g.b(2.72, 0.07, 0.07, 0, y, -0.46, cz, { r: 0 }); g.b(3.2, 0.12, 1.34, 0, 2.04, 0, [shade(az, 0.84), az], { r: 0.02 }); g.b(3.2, 0.1, 0.06, 0, 2.05, 0.68, 0xffd23f, { r: 0 });
  g.b(2.1, 0.08, 0.4, 0, 0.44, -0.16, 0xd9a868, { r: 0 }); for (const x of [-0.84, 0.84]) g.b(0.08, 0.38, 0.32, x, 0.06, -0.16, cz, { r: 0 }); g.b(0.56, 0.78, 0.05, -0.86, 0.76, -0.41, 0xfffaf0, { r: 0 }); g.b(0.42, 0.24, 0.02, -0.86, 1.2, -0.37, 0x4fb06a, { r: 0 }); for (let i = 0; i < 3; i++) g.b(0.38, 0.04, 0.02, -0.86, 0.86 + i * 0.1, -0.37, 0x8a92a2, { r: 0 });
  g.b(0.09, 2.5, 0.09, 1.86, 0, 0.3, cz, { r: 0 }); g.b(0.66, 0.66, 0.08, 1.86, 2.2, 0.32, 0xffd23f, { r: 0.02 }); g.b(0.44, 0.3, 0.03, 1.86, 2.42, 0.37, az, { r: 0 }); for (const x of [-0.12, 0.12]) g.b(0.08, 0.08, 0.03, 1.86 + x, 2.34, 0.37, 0x2b2430, { r: 0 }); g.b(0.36, 0.1, 0.02, 1.86, 2.56, 0.39, 0xdff2fb, { r: 0 });
});
model('setas', g => { g.b(0.16, 2.3, 0.16, 0, 0, 0, [PAL.woodD, PAL.wood], { r: 0 }); g.b(0.34, 0.14, 0.34, 0, 0, 0, PAL.stone, { r: 0 }); g.b(0.24, 0.1, 0.24, 0, 2.28, 0, 0xe5533f, { r: 0 }); });
// placa em forma de seta: k = -1 esquerda, 1 direita
const setaP = (t, k, bg, bd) => { const w = pxW(t, F5) + 15, H = 11, m = signMesh(w, H, (c, W) => { for (let j = 0; j < H; j++) { const d = Math.abs(j - 5), a = k > 0 ? 0 : d, b = k > 0 ? W - d : W; c.fillStyle = bd; c.fillRect(a, j, b - a, 1); if (j && j < H - 1) { c.fillStyle = bg; c.fillRect(a + 1, j, b - a - 2, 1); } } pxText(c, t, W / 2 - k * 2, 8, '#fff6dc', F5); }); return m; };
const Frente = {
  // faixa que acompanha a curva: f = meio, a e b = distância para cada lado (número ou função de x)
  faixa(x0, x1, f, a, b, cor, lvl, y, passo, teto) {
    const v = q => typeof q === 'function' ? q : () => q, A = v(a), B = v(b), n = Math.max(1, Math.ceil((x1 - x0) / (passo || 0.5))), P = [], N = [], I = []; for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n), s = (f(x + 0.05) - f(x - 0.05)) / 0.1, L = Math.hypot(1, s), z = f(x); for (const o of [A(x), B(x)]) { const px = x - s / L * o, pz = z + o / L; P.push(px, 0, teto ? Math.min(pz, teto(px)) : pz); N.push(0, 1, 0); } if (i < n) { const k = i * 2; I.push(k, k + 1, k + 2, k + 2, k + 1, k + 3); } }
    for (let x = x0; x < x1; x += 2) { const e = Math.min(2, x1 - x); World.flats.push([x, f(x + e / 2) + A(x), x + e, f(x + e / 2) + B(x), cor, lvl]); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('bd', new THREE.Float32BufferAttribute(new Float32Array(P.length), 3)); g.setIndex(I); const m = new THREE.Mesh(g, flatMat(cor, lvl)); m.position.y = y === undefined ? 0.008 * lvl : y; m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); m.userData.fk = cor + ':' + lvl; World.scene.add(m); return m;
  },
  rua() {
    const M = meiaRua; this.faixa(-62, 37.6, rz, x => -M(x) - 0.26, x => M(x) + 0.26, 0xc9b98f, 1); this.faixa(-62, 37.6, rz, x => -M(x), M, 0x6d7080, 2);
    for (let x = -61; x < 36.5; x += 2.6) if (x > -12.7 || x < -16.6) this.faixa(x, x + 1.3, rz, -0.08, 0.08, 0xffe9a8, 3, undefined, 0.65);
    // calçada do lado da fazenda, com meio-fio, da mata até o acesso do pátio
    Zona.em('calcada', () => { this.faixa(-62, 26.4, rz, x => -M(x) - 1.32, x => -M(x) - 0.24, 0xcfc5b2, 2); this.faixa(-62, 26.2, rz, x => -M(x) - 1.22, x => -M(x) - 0.4, 0xe6decf, 3); });
    // calçada estreita da orla
    this.faixa(-33, 21, rz, x => M(x) + 0.24, x => M(x) + 1.5, 0xcfc5b2, 2); this.faixa(-32.8, 20.8, rz, x => M(x) + 0.4, x => M(x) + 1.38, 0xe6decf, 3);
    // travessia para o lago, na frente do mural
    Zona.em('praca', () => { for (let i = 0; i < 6; i++) flat(-15.1, rz(-14) - 1.86 + i * 0.66, -12.9, rz(-14) - 1.86 + i * 0.66 + 0.36, 0.03, 0xffffff, 4); });
  },
  chao() {
    const c = rz(-18) - 2.1; Zona.em('trilha', () => dirt(-19.05, 13.1, -16.95, c + 0.3, 0.3)); Zona.em('portal', () => dirt(-19.6, 13.1, -16.4, c - 1.2, 0.3)); Zona.em('portal', () => flat(-19.6, c - 1.3, -16.4, c + 0.02, 0.05, 0x6d7080, 4)); // entrada de carros
    Zona.em('ranchoc', () => { dirt(-33.9, 16.9, -25.4, 19.5, 1.3); dirt(-26.4, 16.9, -19.3, 18.4, 0.5); }); Zona.em('posto', () => dirt(-10.1, 14.6, -5.9, 16.1, 0.5)); // caminho de dentro: rancho de um lado, posto do outro
    // pracinha da entrada
    Zona.em('praca', () => { flat(-16.3, 13.5, -10.0, 18.9, 0.3, 0xcfc5b2, 3); flat(-16.15, 13.65, -10.15, 18.75, 0.2, 0xe6decf, 4); flat(-14.5, 14.7, -11.5, 17.7, 1.5, 0xe2cfae, 5); });
    // caminho da banca até a calçada
    Zona.em('bancac', () => { dirt(-12.6, 12.9, -7.4, 13.9, 0.3); dirt(-10.1, 13.1, -6.2, c - 1.2, 0.3); });
    // caminho do píer
    dirt(-14.75, rz(-14) + 3.35, -13.25, 20.2 + LAGO, 0.3);
  },
  // plantas e mobiliário da rua: sorteio próprio, que não mexe no da fazenda
  planta(put, T, S2) {
    put.novo = 1; const r = mulberry32(1909), R = (a, b) => a + r() * (b - a), c = rz(-18) - 2.1;
    Zona.em('calcada', () => { for (const [x, z] of [[-23.4, 19.3]]) { put('poste', x, z, 0, 1, 0.14); World.lamps.push({ x, z: z + 0.56 }); } }); for (const x of [-20, -8, 2, 12]) { put('poste', x, rz(x) + meiaRua(x) + 1.7, Math.PI, 1, 0.14); World.lamps.push({ x, z: rz(x) + meiaRua(x) + 1.7 - 0.56 }); }
    // pracinha: um ipê no meio, bancos e flores; e o ponto de ônibus virado para a rua
    Zona.em('praca', () => { for (const [n, x, z, ry, col] of [['banco', -15.0, 16.2, Math.PI / 2, [0.3, 0.7]], ['banco', -11.0, 16.2, -Math.PI / 2, [0.3, 0.7]], ['floreira', -13.2, 14.05, 0, [0.7, 0.28]], ['floreira', -15.0, 14.05, 0, [0.7, 0.28]], ['lixeira', -14.95, 18.3, 0, 0.2]]) put(n, x, z, ry, 1, col); }); Zona.em('ponto', () => put('pontob', -11.9, 19.75, 0, 1, [1.5, 0.5]));
    { const r0 = R(0, 6); Zona.em('praca', () => { put('ipe0', -13, 16.4, r0, 0.82, 0.35, T); }); Zona.em('setas', () => put('setas', -16.0, 13.4, 0, 1, 0.14)); }
    { let y = 2.05; for (const [t, k, bg, bd] of [['RANCHO', -1, '#3f7f8e', '#1f4650'], ['ENTREGAS', 1, '#c23a2c', '#5b1f16']]) { const m = setaP(t, k, bg, bd); m.position.set(-16.0 + k * 0.34, y, 13.52); Zona.em(k < 0 ? 'setaR' : 'setaE', () => World.scene.add(m)); pinSign(m); y -= 0.78; } }
    // posto de entregas
    Zona.em('ponto', () => World.lamps.push({ x: -11.9, z: 20, y: 0 })); Zona.em('posto', () => {
    put('posto', POSTO.x, POSTO.z, 0, 1); colZ(POSTO.x, POSTO.z - 1.36, 3.1, 0.12); colZ(POSTO.x + 0.1, POSTO.z + 0.42, 0.6, 0.26); colZ(POSTO.x + 1.98, POSTO.z - 0.88, 1.1, 0.22); for (const x of [-3, 0.72, 3]) colZ(POSTO.x + x, POSTO.z - 0.72, 0.1); World.lamps.push({ x: POSTO.x - 1.9, z: POSTO.z + 0.2, y: 0 }, { x: POSTO.x + 1.9, z: POSTO.z + 0.2, y: 0 });
    { const t = 'ENTREGAS', w = pxW(t, F10) + 14, m = signMesh(w, 18, (c, W, H) => { pxPlate(c, W, H, '#2f6b56', '#16382c', '#4f957a', '#22503f'); pxText(c, t, W / 2 + 1, 15, '#16382c', F10); pxText(c, t, W / 2, 14, '#fff6dc', F10); }); m.position.set(POSTO.x, 2.92, POSTO.z - 0.28); World.scene.add(m); pinSign(m); } });
    // orla: mureta branca, bancos olhando para o lago e coqueiros
    const o = rz(-20) + 4.05; for (let x = -31; x < 0; x += 1.98) if (Math.abs(x + 14) > 1.6) { put('balaustre', x, o, 0, 1); addCol(x, o, 0.98, 0.1); } for (const x of [-27, -20, -7.4, -1.4]) put('banco', x, rz(x) + 3.1, Math.PI, 1, [0.7, 0.3]); for (const x of [-30.4, -23.6, -17.2, -10.8, -4.2]) put('palm', x, o + 0.75, R(0, 6), R(0.85, 1), 0.28, T);
    // mata fechando o lado oeste
    for (const [x, z, n, s] of [[-39.2, 14.2, 'oak0', 1.1], [-42.4, 16.4, 'pine0', 1.15], [-39.8, 18.4, 'birch', 1], [-44.6, 13.6, 'oak1', 1.2], [-46.2, 18, 'araucaria', 1.15], [-43, 19.6, 'oak2', 1], [-49.6, 15.6, 'pine1', 1.2], [-50.4, 19.4, 'oak0', 1.1], [-38.6, 20.0, 'bush1', 1.2], [-41.4, 14.4, 'bush0', 1.2], [-46, 20.2, 'bush2', 1.2], [-53.6, 17.4, 'oak1', 1.2]]) put(n, x, z, R(0, 6), s, 0.35, T);
    // bosque ao sul, onde antes era o lago
    const L = [], ok = (x, z, d) => z > rz(x) + 8.4 && margem(x, z) > 0.9 && !(Math.abs(x + 14) < 1.7 && z < 33) && L.every(q => Math.hypot(q[0] - x, q[1] - z) > d);
    for (let i = 0; i < 900; i++) { const far = i > 420, x = far ? R(-58, 48) : R(-36, 37), z = far ? R(41, 57) : R(28, 42); if (!ok(x, z, 2.3) || (z < 38 && margem(x, z) > 4 && x < 30 && r() < 0.35)) continue; L.push([x, z]); put(['ipe0', 'oak0', 'mango', 'ipe1', 'oak1', 'birch', 'ipe2', 'araucaria', 'oak2'][(r() * 9) | 0], x, z, R(0, 6), R(0.85, 1.25), 0.35, T); }
    for (let i = 0; i < 170; i++) { const x = R(-60, 38), z = R(13.6, 44); if (z < rz(x) + 5.2 || margem(x, z) < 0.7 || (Math.abs(x + 14) < 1.6 && z < 33)) continue; put(['bush0', 'bush1', 'bush2', 'rock0', 'bush1'][i % 5], x, z, R(0, 6), R(0.75, 1.1), 0.36); }
    const S = (n, x, z) => { const v = PX.snap(new THREE.Vector3(x, relevo(x, z), z)); S2.add(spr(n, 0.6), v.x, v.y, v.z, 0, 1); }; for (let i = 0; i < 1100; i++) { const x = R(-46, 38), z = R(13.6, 40), n = i % 4 ? 'tufo' + (i % 3) : 'flor' + ((r() * 4) | 0); if (margem(x, z) < 0.35 || World.flats.some(f => x > f[0] - 0.2 && x < f[2] + 0.2 && z > f[1] - 0.2 && z < f[3] + 0.2)) continue; if ((x > -7 && x < 37 && z < rz(x)) || (x > -14 && x < -9 && z > 18.8 && z < 20.6) || (x > -36.2 && x < -28.9 && z > 13.4 && z < 17)) continue; S(n, x, z); }
    for (let i = 0; i < 40; i++) { const a = R(0, TAU), x = -20 + Math.cos(a) * 15.8, z = 27 + LAGO + Math.sin(a) * 6.9; if (z > rz(x) + 4.6 && margem(x, z) > -0.3) S('junco', x, z); }
    put.novo = 0;
  },
};
