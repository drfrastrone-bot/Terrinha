'use strict';
// ============================================================
// frente.js — a frente da fazenda: avenida com curva, calçada, praça do mural, orla do lago e travessia
// ============================================================
model('floreira', g => { g.b(1.5, 0.34, 0.56, 0, 0, 0, [0xb06a44, 0xcf8a5c], { r: 0.03 }); g.b(1.6, 0.08, 0.66, 0, 0.32, 0, 0xe0a070, { r: 0.02 }); g.b(1.4, 0.05, 0.46, 0, 0.37, 0, 0x5b3a22, { r: 0 }); const C = [0xf0629a, 0xffd23f, 0xffffff, 0xe5533f]; for (let i = 0; i < 9; i++) { const x = -0.6 + i * 0.15, z = (i % 3 - 1) * 0.13; g.blob(0.1, x, 0.44, z, [0x3f8f3f, 0x7dbb48], { det: 1, amp: 0.4, seed: i % 4 }); g.s(0.1, x, 0.6, z + 0.02, C[i % 4], { det: 1 }); } });
model('lixeira', g => { g.c(0.2, 0.17, 0.56, 0, 0, 0, [0x2f6b50, 0x3f8a6a], { seg: 12 }); g.c(0.22, 0.22, 0.07, 0, 0.54, 0, 0x2a5a44, { seg: 12 }); g.b(0.18, 0.18, 0.02, 0, 0.2, 0.19, 0xeaffd8, { r: 0 }); });
model('balaustre', g => { for (const x of [-0.95, 0, 0.95]) { g.b(0.14, 0.62, 0.14, x, 0, 0, 0xf4efe4, { r: 0.02 }); g.b(0.2, 0.07, 0.2, x, 0.6, 0, 0xffffff, { r: 0.01 }); } for (const y of [0.18, 0.42]) g.b(1.9, 0.09, 0.07, 0, y, 0, 0xe6decf, { r: 0 }); });
model('entradap', g => { for (const s of [-1, 1]) { g.b(0.62, 0.9, 0.62, s * 2.1, 0, 0, [0xb08a68, 0xd8b894], { r: 0.04 }); g.b(0.76, 0.12, 0.76, s * 2.1, 0.88, 0, 0xf4efe4, { r: 0.02 }); g.s(0.2, s * 2.1, 1.16, 0, 0xffe6ac, { det: 1, glow: 2 }); g.blob(0.34, s * 2.72, 0.24, 0.1, [0x3f8f3f, 0x8bc95c], { det: 1, amp: 0.4 }); } });
const Frente = {
  // faixa que acompanha a curva: f = meio, a e b = distância para cada lado (número ou função de x)
  faixa(x0, x1, f, a, b, cor, lvl, y, passo, teto) {
    const v = q => typeof q === 'function' ? q : () => q, A = v(a), B = v(b), n = Math.max(1, Math.ceil((x1 - x0) / (passo || 0.5))), P = [], N = [], I = []; for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n), s = (f(x + 0.05) - f(x - 0.05)) / 0.1, L = Math.hypot(1, s), z = f(x); for (const o of [A(x), B(x)]) { const px = x - s / L * o, pz = z + o / L; P.push(px, 0, teto ? Math.min(pz, teto(px)) : pz); N.push(0, 1, 0); } if (i < n) { const k = i * 2; I.push(k, k + 1, k + 2, k + 2, k + 1, k + 3); } }
    for (let x = x0; x < x1; x += 2) { const e = Math.min(2, x1 - x); World.flats.push([x, f(x + e / 2) + A(x), x + e, f(x + e / 2) + B(x), cor, lvl]); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('bd', new THREE.Float32BufferAttribute(new Float32Array(P.length), 3)); g.setIndex(I); const m = new THREE.Mesh(g, flatMat(cor, lvl)); m.position.y = y === undefined ? 0.008 * lvl : y; m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); m.userData.fk = cor + ':' + lvl; World.scene.add(m); return m;
  },
  rua() {
    const M = meiaRua; this.faixa(-62, 37.6, rz, x => -M(x) - 0.26, x => M(x) + 0.26, 0xc9b98f, 1); this.faixa(-62, 37.6, rz, x => -M(x), M, 0x6d7080, 2);
    for (let x = -61; x < 36.5; x += 2.6) this.faixa(x, x + 1.3, rz, -0.08, 0.08, 0xffe9a8, 3, undefined, 0.65);
    // calçada do lado da fazenda, com meio-fio, da mata até o acesso do pátio
    this.faixa(-62, 26.4, rz, x => -M(x) - 1.72, x => -M(x) - 0.24, 0xcfc5b2, 2); this.faixa(-62, 26.2, rz, x => -M(x) - 1.6, x => -M(x) - 0.4, 0xe6decf, 3);
    // calçada estreita da orla
    this.faixa(-33, 21, rz, x => M(x) + 0.24, x => M(x) + 1.5, 0xcfc5b2, 2); this.faixa(-32.8, 20.8, rz, x => M(x) + 0.4, x => M(x) + 1.38, 0xe6decf, 3);
    // travessia para o lago, na frente do mural
    for (let i = 0; i < 6; i++) flat(-15.1, rz(-14) - 1.86 + i * 0.66, -12.9, rz(-14) - 1.86 + i * 0.66 + 0.36, 0.03, 0xffffff, 4);
  },
  chao() {
    const c = rz(-18) - 2.1; dirt(-19.6, 13.1, -16.4, c - 1.55, 0.3); flat(-19.6, c - 1.62, -16.4, c + 0.02, 0.05, 0x6d7080, 4); // entrada de carros
    // praça do mural
    flat(-15.9, 14, -9.9, c - 1.4, 0.7, 0xcfc5b2, 2); flat(-15.75, 14.15, -10.05, c - 1.3, 0.6, 0xe6decf, 3); flat(-14.4, 15.9, -11.4, 18.9, 1.5, 0xe2cfae, 4);
    // caminho da banca até a calçada
    dirt(-9.7, 13.1, -6.3, c - 1.55, 0.3);
    // caminho do píer
    dirt(-14.75, rz(-14) + 3.35, -13.25, 20.2 + LAGO, 0.3);
    // lado oeste: descanso com banco, na sombra
    flat(-25.4, 17.4, -21.4, c - 1.4, 0.6, 0xe2cfae, 2); dirt(RX - 0.8, 17.2, RX + 0.8, c - 1.5, 0.3);
  },
  // plantas e mobiliário da rua: sorteio próprio, que não mexe no da fazenda
  planta(put, T, S2) {
    put.novo = 1; const r = mulberry32(1909), R = (a, b) => a + r() * (b - a), c = rz(-18) - 2.1;
    for (const [x, z] of [[-36, c - 1.95], [-24.9, c - 1.95], [-11.2, c - 1.95], [-4.9, 15.2]]) { put('poste', x, z, 0, 1, 0.14); World.lamps.push({ x, z: z + 0.56 }); } for (const x of [-20, -8, 2, 12]) { put('poste', x, rz(x) + meiaRua(x) + 1.7, Math.PI, 1, 0.14); World.lamps.push({ x, z: rz(x) + meiaRua(x) + 1.7 - 0.56 }); }
    // praça do mural: bancos, flores e sombra
    for (const [n, x, z, ry, col] of [['banco', -15.1, 17.4, Math.PI / 2, [0.3, 0.7]], ['banco', -10.7, 17.4, -Math.PI / 2, [0.3, 0.7]], ['floreira', -15.1, 14.75, 0, [0.7, 0.28]], ['floreira', -10.65, 19.6, 0, [0.7, 0.28]], ['lixeira', -10.5, 15.2, 0, 0.2], ['banco', -23.6, 18.2, 0, [0.7, 0.3]], ['floreira', -21.9, 18.1, 0, [0.7, 0.28]]]) put(n, x, z, ry, 1, col);
    for (const [x, z, n, s] of [[-20.9, 16.4, 'ipe1', 0.8], [-3.4, 14.2, 'ipe0', 0.85]]) put(n, x, z, R(0, 6), s, 0.35, T);
    // orla: mureta branca, bancos olhando para o lago e coqueiros
    const o = rz(-20) + 4.05; for (let x = -31; x < 0; x += 1.98) if (Math.abs(x + 14) > 1.6) { put('balaustre', x, o, 0, 1); addCol(x, o, 0.98, 0.1); } for (const x of [-27, -20, -7.4, -1.4]) put('banco', x, rz(x) + 3.1, Math.PI, 1, [0.7, 0.3]); for (const x of [-30.4, -23.6, -17.2, -10.8, -4.2]) put('palm', x, o + 0.75, R(0, 6), R(0.85, 1), 0.28, T);
    // mata fechando o lado oeste
    for (const [x, z, n, s] of [[-39.2, 14.2, 'oak0', 1.1], [-42.4, 16.4, 'pine0', 1.15], [-39.8, 18.4, 'birch', 1], [-44.6, 13.6, 'oak1', 1.2], [-46.2, 18, 'araucaria', 1.15], [-43, 19.6, 'oak2', 1], [-49.6, 15.6, 'pine1', 1.2], [-50.4, 19.4, 'oak0', 1.1], [-38.6, 20.0, 'bush1', 1.2], [-41.4, 14.4, 'bush0', 1.2], [-46, 20.2, 'bush2', 1.2], [-53.6, 17.4, 'oak1', 1.2]]) put(n, x, z, R(0, 6), s, 0.35, T);
    // bosque ao sul, onde antes era o lago
    const L = [], ok = (x, z, d) => z > rz(x) + (x > -4 && x < 24 ? 6.8 : 5) && margem(x, z) > 0.9 && !(Math.abs(x + 14) < 1.7 && z < 33) && L.every(q => Math.hypot(q[0] - x, q[1] - z) > d);
    for (let i = 0; i < 900; i++) { const far = i > 420, x = far ? R(-58, 48) : R(-36, 37), z = far ? R(41, 57) : R(28, 42); if (!ok(x, z, 2.3) || (z < 38 && margem(x, z) > 4 && x < 30 && r() < 0.35)) continue; L.push([x, z]); put(['ipe0', 'oak0', 'mango', 'ipe1', 'oak1', 'birch', 'ipe2', 'araucaria', 'oak2'][(r() * 9) | 0], x, z, R(0, 6), R(0.85, 1.25), 0.35, T); }
    for (let i = 0; i < 170; i++) { const x = R(-60, 38), z = R(13.6, 44); if ((z < rz(x) + 3.6 && !(x < -20.4 && z < 17 && z > 15.4 && x > -36)) || margem(x, z) < 0.7 || (Math.abs(x + 14) < 1.6 && z < 33)) continue; put(['bush0', 'bush1', 'bush2', 'rock0', 'bush1'][i % 5], x, z, R(0, 6), R(0.75, 1.1), 0.36); }
    const S = (n, x, z) => { const v = PX.snap(new THREE.Vector3(x, relevo(x, z), z)); S2.add(spr(n, 0.6), v.x, v.y, v.z, 0, 1); }; for (let i = 0; i < 1100; i++) { const x = R(-46, 38), z = R(13.6, 40), n = i % 4 ? 'tufo' + (i % 3) : 'flor' + ((r() * 4) | 0); if (margem(x, z) < 0.35 || World.flats.some(f => x > f[0] - 0.2 && x < f[2] + 0.2 && z > f[1] - 0.2 && z < f[3] + 0.2)) continue; if (x > -3 && x < 27 && z < rz(x)) continue; S(n, x, z); }
    for (let i = 0; i < 40; i++) { const a = R(0, TAU), x = -20 + Math.cos(a) * 15.8, z = 27 + LAGO + Math.sin(a) * 6.9; if (z > rz(x) + 4.6 && margem(x, z) > -0.3) S('junco', x, z); }
    put.novo = 0;
  },
};
