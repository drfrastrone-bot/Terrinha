'use strict';
// ============================================================
// norlug.js — os lugares da serra: a cachoeira, a campina, o brejo da Dona Raimunda, o mirante e a tapera
//   LUGN: [nome, ícone, x, z de onde a pessoa para, cor, o que o mapa diz, raio de quem chega]. Lugar novo: uma linha aqui, o chão em Norte.C e as peças em Norte.D
//   Quem chega a um lugar pela primeira vez ganha a visita anotada em S.st ('nor_' + id). Nada aqui é obrigação, e nada acaba
//   Lugar que é bom de foto vale na câmera do Prosa (Norte.cena). Mira é a vista do alto do mirante
// ============================================================
IC.cachoeira = icPx(['xxx.xxxx.xxx', 'xxx.x.xx.xxx', 'xx..x.x..xxx', 'xx.xx.xx..xx', 'xx.x.xx.x.xx', 'x..x.xx.x..x', 'x.xx.x.xx..x', '..x.xx.xx...', '.xxxx.xxxxx.', 'xx..xxx..xxx', '..xxx..xxx..', '............']);
IC.luneta = icPx(['.........xx.', '.......xxxxx', '.....xxxxxxx', '...xxxxxxxx.', '..xxxxxxx...', '.xxxxxx.....', 'xxxxx.......', '.xx.xx......', '....xx......', '...x..x.....', '..xx..xx....', '..x....x....']);
const LUGN = {
  cachoeira: ['Cachoeira do Cafundó', 'cachoeira', 54.6, -76.6, '#2f8fc0', 'Água gelada, sombra e peixe', 8],
  campina: ['Campina das Flores', 'flor', 111.4, -60.4, '#c0508a', 'Flores até perder de vista, e muito inseto', 11],
  brejo: ['Brejo da Raimunda', 'folha', 139.6, -56.4, '#4f8f3a', 'Onde o arroz vermelho nasceu', 10],
  mirante: ['Mirante da Serra', 'luneta', 181.6, -76.6, '#a8622c', 'Lá de cima dá para ver o vale inteiro', 5],
  tapera: ['Tapera do Alto', 'casa', 208.8, -61.6, '#8a6a4a', 'Alguém já morou aqui', 8],
};
// ---------- as peças ----------
{
  const W1 = [0x5f3c22, 0xa8733f], W2 = [0x6f4828, 0xbd854c], TA = [0xb98a5a, 0xe0b684], rr = s => mulberry32(s);
  model('nor_tora', g => { g.c(0.27, 0.27, 2, 0, 0.27, 0, [0x5a3a24, 0x8a6040], { axis: 'x', seg: 10 }); for (const s of [-1, 1]) { g.c(0.23, 0.23, 0.05, s * 1.0, 0.27, 0, 0xe0b880, { axis: 'x', seg: 10 }); g.c(0.12, 0.12, 0.06, s * 1.0, 0.27, 0, 0xb98a55, { axis: 'x', seg: 10 }); } g.b(1.5, 0.05, 0.26, 0, 0.5, 0, [0xb98a55, 0xe0b880], { r: 0.01 }); for (const [x, z] of [[-0.62, 0.2], [0.7, -0.18]]) g.blob(0.13, x, 0.3, z, [0x3f8d41, 0x92d264], { det: 1, amp: 0.4, seed: 2 }); });
  model('nor_seta', g => { g.b(0.14, 2.3, 0.14, 0, 0, 0, W1, { r: 0.01 }); g.b(0.2, 0.08, 0.2, 0, 2.28, 0, 0xe0b880, { r: 0 }); for (const s of [-1, 1]) g.blob(0.12, s * 0.14, 0.06, 0.05, [0x3f8d41, 0x92d264], { det: 1, amp: 0.4, seed: s + 2 }); });
  // a casa de taipa da Dona Raimunda, com telhado de sapê
  model('nor_casa', g => {
    const w = 3.8, d = 2.5, f = d / 2 + 0.02; g.b(w + 0.4, 0.16, d + 1.6, 0, 0, 0.6, [0x7d6a58, 0xa8937c], { r: 0.03 }); g.b(w, 1.9, d, 0, 0.14, 0, TA, { r: 0.03 }); g.b(w + 0.03, 0.34, d + 0.03, 0, 0.14, 0, 0xa8502e, { r: 0 }); for (const x of [-1.8, 1.8]) g.b(0.14, 1.95, 0.06, x, 0.14, f, 0x6b4322, { r: 0 });
    g.gable(w, d, 1.2, 0, 2.02, 0, TA[1]); g.roof(w, d, 1.3, 0, 2.02, 0, [0x9a7434, 0xd8b45a], { rib: 0xb08a40, ov: 0.42 }); door(g, -0.75, 0.16, f, 0.78, 1.4, 0x2f8a8a, 0xf4e6c8); win(g, 0.95, 0.85, f, 0.72, 0.66, 0xf4e6c8, { sh: 0x2f8a8a, box: 1 });
    for (const x of [-1.8, 0.05, 1.8]) g.b(0.12, 1.66, 0.12, x, 0.14, f + 1.05, W1, { r: 0 }); g.push(0, 1.86, f + 0.6, 0, 1, 0.2); for (let i = 0; i < 9; i++) g.b(0.5, 0.1, 1.5, -2 + i * 0.5, 0, 0, i % 2 ? 0xc9a24c : 0xb08a40, { r: 0 }); g.pop(); g.b(1.1, 0.08, 0.4, 0.95, 0.5, f + 0.5, W2, { r: 0.01 }); for (const x of [0.5, 1.4]) g.b(0.09, 0.36, 0.34, x, 0.14, f + 0.5, W1, { r: 0 });
    for (const [x, c] of [[-1.5, 0xe0503f], [-1.25, 0xf0c040]]) { g.c(0.02, 0.02, 0.22, x, 1.5, f + 1.05, 0x6b4322, { seg: 4 }); g.c(0.1, 0.08, 0.16, x, 1.36, f + 1.05, c, { seg: 8, glow: 1 }); } g.ao(0.5, 0.86);
  });
  // o arrozal: seco, com a terra rachada, e depois com água outra vez
  const Q = [[-5.1, 0], [0, 0], [5.1, 0], [-5.1, 3.5], [0, 3.5], [5.1, 3.5]];
  model('nor_seco', g => { const r = rr(4); for (const [x, z] of Q) { g.b(4.6, 0.02, 3, x, 0, z, 0x8f6540, { r: 0 }); g.b(4.2, 0.02, 2.6, x, 0.015, z, 0xc79d70, { r: 0 }); for (let i = 0; i < 5; i++) for (let k = 0; k < 3; k++) { const a = x - 1.7 + i * 0.85 + r() * 0.2, b = z - 0.9 + k * 0.85 + r() * 0.2; g.b(0.62 + r() * 0.2, 0.02, 0.07, a, 0.03, b, 0x8f6540, { r: 0, ry: r() * 1.2 - 0.6 }); g.b(0.07, 0.02, 0.5 + r() * 0.2, a + 0.3, 0.03, b + 0.3, 0x8f6540, { r: 0, ry: r() * 0.9 - 0.45 }); } } });
  model('nor_agua', g => { const r = rr(9); for (const [x, z] of Q) { g.b(4.7, 0.09, 3.1, x, 0, z, [0x6b4628, 0x9a6c42], { r: 0.02 }); g.b(4.2, 0.02, 2.6, x, 0.085, z, 0x3f92bd, { r: 0 }); g.b(4.2, 0.02, 0.34, x, 0.09, z - 1.13, 0x2f7ba8, { r: 0 }); for (let i = 0; i < 6; i++) g.b(0.3 + r() * 0.5, 0.01, 0.06, x - 1.6 + r() * 3.2, 0.105, z - 0.9 + r() * 2, 0xbfe8f6, { r: 0 }); } });
  // a tapera: quatro paredes de barro pela metade, uma viga caída e a cerca que o tempo levou
  model('nor_tapera', g => {
    const r = rr(21), L = (x, z, h, a) => g.b(a ? 0.3 : 0.62, h, a ? 0.62 : 0.3, x, 0, z, TA, { r: 0.03 }); for (let i = 0; i < 8; i++) L(-2.17 + i * 0.62, -1.5, [1.9, 1.7, 1.3, 0.9, 1.1, 1.6, 1.9, 1.5][i]); for (let i = 0; i < 4; i++) { L(-2.32, -1.1 + i * 0.62, [1.6, 1.2, 0.8, 0.7][i], 1); L(2.32, -1.1 + i * 0.62, [1.5, 1.5, 1.2, 0.9][i], 1); } for (const [i, h] of [[0, 0.8], [1, 0.6], [2, 0.5], [5, 0.7], [6, 0.9], [7, 1.1]]) L(-2.17 + i * 0.62, 1.3, h);
    g.b(4.4, 0.03, 2.5, 0, 0, -0.1, [0x8a6a48, 0xa8845a], { r: 0 }); g.push(0.4, 0.3, 0.1, 0.5, 1, 0.16); g.b(3.2, 0.16, 0.16, 0, 0, 0, W1, { r: 0.01 }); g.pop(); g.b(0.7, 0.5, 0.6, 1.5, 0, -1, [0x6b6470, 0x9a939c], { r: 0.04 }); g.b(0.4, 0.06, 0.34, 1.5, 0.5, -1, 0x2c2a34, { r: 0 }); for (let i = 0; i < 9; i++) g.b(0.3, 0.1, 0.2, -1.8 + r() * 3.6, 0.02, 1.7 + r() * 0.6, [0x8a4a30, 0xc8704a], { r: 0.02, ry: r() * 3 });
    for (const [x, z, s] of [[-2.2, 1.6, 0.36], [2.3, 1.5, 0.3], [-1, -1.1, 0.26], [0.2, -1.2, 0.3], [2.1, -1.9, 0.3]]) g.blob(s, x, s * 0.6, z, [0x3f8d41, 0x92d264], { det: 1, amp: 0.4, seed: 3 });
  });
  model('nor_poco', g => { g.c(0.7, 0.76, 0.5, 0, 0, 0, [0x64626a, 0xa6a2a2], { seg: 12 }); g.c(0.54, 0.54, 0.05, 0, 0.48, 0, 0x1c1b24, { seg: 12 }); g.b(0.12, 1.5, 0.12, -0.72, 0, 0, W1, { r: 0 }); g.push(0.62, 0, 0, 0, 1, 0, 0.42); g.b(0.12, 1.2, 0.12, 0, 0, 0, W1, { r: 0 }); g.pop(); g.blob(0.24, 0.6, 0.14, 0.42, [0x3f8d41, 0x92d264], { det: 1, amp: 0.4, seed: 1 }); });
}
// ---------- o chão e as peças de cada lugar ----------
{
  const N = Norte, A = N.A; delete A.sitio; A.tapera = [208.8, -66.4, 12.4, 8.6]; A.brejo = [142, -63.4, 14, 9]; A.mirante = [181, -75, 7.4, 5.4]; A.casa = [129.6, -60, 5, 5]; Object.assign(N.R.mirante[1], [[166, -50], [169.6, -58.4], [176.6, -63.4], [180.6, -68.6], [181.6, -75.4]]); N.R.tapera = N.R.sitio; delete N.R.sitio;
  const bota = (B, n, x, z, ry, s, a, b) => { B.add(tpl(n), x, 0, z, ry || 0, s || 1); if (a) addCol(x, z, a, b || a); };
  // as placas de madeira: [x, z, o que diz, lado da seta]
  N.PL = [[70.4, -33.6, 'CACHOEIRA', -1], [81.4, -33.8, 'CAMPINA', 1], [106.4, -43.6, 'LAVRA', -1], [112.6, -43.4, 'BREJO', 1], [113.4, -51, 'CAMPINA', 0], [106.8, 7.6, 'SERRA', 0], [133.4, -40, 'BREJO', 0], [163.4, -46.6, 'MIRANTE', 0], [200.6, -39.6, 'TAPERA', 0], [230, 9.6, 'SERRA', 0]];
  N.placa = (t, s) => { const w = pxW(t, F5) + 12 + (s ? 10 : 0); return signMesh(w, 13, (c, W, H) => { pxPlate(c, W, H, '#8a5a30', '#43230f', '#c08a52', '#6b4220'); const x = W / 2 + (s ? -s * 5 : 0); pxText(c, t, x + 1, 11, '#43230f', F5); pxText(c, t, x, 10, '#fff3d6', F5); if (s) pxGrid(c, s > 0 ? ['..x..', '...x.', 'xxxxx', '...x.', '..x..'] : ['..x..', '.x...', 'xxxxx', '.x...', '..x..'], { x: '#ffe08a' }, s > 0 ? W - 11 : 6, 4); }); };
  N.PD = [[124.6, -55.6, 141, -53.6, 0.5], [127, -61, 131.4, -56.6, 0.8], [205.6, -61.6, 212, -58.4, 0.9]]; N.C.push(() => { for (const q of N.PD) dirt(...q); }); // os terreiros
  N.D.push((B, T, S2) => {
    const r = mulberry32(3341), R = (a, b) => a + r() * (b - a);
    for (const [x, z, t, s] of N.PL) { bota(B, 'nor_seta', x, z - 0.1, 0, 1, 0.14); const m = N.placa(t, s); m.position.set(x, 1.92, z + 0.02); World.scene.add(m); pinSign(m); }
    // a cachoeira: dois troncos para sentar de frente para a água
    bota(B, 'nor_tora', 56.4, -79.2, 1.25, 1, 0.3, 0.8); bota(B, 'nor_tora', 52.2, -73.2, 0.2, 1, 0.9, 0.24); for (const [x, z, n] of [[58.6, -82, 'rock0'], [50.9, -72.4, 'rock1'], [59.6, -76.4, 'bush1']]) bota(B, n, x, z, x, 1, 0.4);
    // a campina: faixas de flor que dão voltas em torno do caminho
    { const [cx, cz, rx, rz] = A.campina, F = ['cf_lavanda', 'cf_margarida', 'cf_girassol', 'cf_papoula', 'cf_campo', 'cf_tulipa', 'cf_hortensia', 'cf_margarida', 'cf_perfeito']; for (let z = cz - rz + 0.4; z < cz + rz; z += 0.52) for (let x = cx - rx; x < cx + rx; x += 0.56) { const u = (x - cx) / rx, v = (z - cz) / rz, d = Math.hypot(u, v); if (d > 0.96 + vnoise(x * 0.4, z * 0.4, 5) * 0.12) continue; const t = Math.abs(x - 111 - Math.sin((z + 58) * 0.42) * 2.4); if (z > cz - rz * 0.62 && t < 0.95) continue; const k = Math.floor((d * 3.4 + Math.atan2(v, u) / TAU * 2 + vnoise(x * 0.16, z * 0.2, 9) * 0.9) * 1.5 + 40) % F.length, f = F[k]; if (r() < 0.12) continue; const p = PX.snap(new THREE.Vector3(x + R(-0.12, 0.12), 0, z + R(-0.08, 0.08))); S2.add(spr(f, 0.6), p.x, 0, p.z, 0, 1); }
      bota(B, 'nor_tora', 113.4, -58.8, -0.3, 1, 0.9, 0.26); N.arv(T, 'ipe0', 100.6, -73.4, 1, 1.3); N.arv(T, 'ipe1', 123.4, -72.6, 2, 1.3); N.arv(T, 'ipe2', 98.8, -61, 3, 1.25); }
    // o brejo: a casa da Dona Raimunda, a horta e a cerca
    bota(B, 'nor_casa', 129.6, -62.4, 0, 1); addCol(129.6, -62.4, 1.95, 1.3); for (const x of [127.8, 129.65, 131.4]) addCol(x, -60.05, 0.14); for (const [n, x, z] of [['bush1', 126.6, -61.2], ['hortensia', 132.6, -61], ['bush0', 126.4, -64.4], ['rock0', 134.6, -58.6]]) bota(B, n, x, z, x, 0.95, 0.4); N.arv(T, 'mango', 125.4, -66.6, 1, 1.15); N.arv(T, 'palm' in MODELS ? 'palm' : 'oak0', 134.4, -71, 2, 1.1);
    for (let i = 0; i < 16; i++) { const p = PX.snap(new THREE.Vector3(R(135.4, 152.6), 0, i % 2 ? R(-71.6, -70.4) : R(-59.2, -57.8))); S2.add(spr('junco', 0.6), p.x, 0, p.z, 0, 1); }
    for (const [x, z] of [[110.9, -43], [58.4, -75.4], [185.6, -77.4], [133, -58.4], [85.6, -34.6]]) { bota(B, 'lampiao', x, z, 0, 1, 0.16); N.luz.push([x, z, 3, 2.4, 1.9, 1]); }
    // a tapera
    bota(B, 'nor_tapera', 206.4, -68, 0, 1); for (const [x, z, a, b] of [[206.4, -69.5, 2.5, 0.2], [204.1, -68.2, 0.2, 1.4], [208.7, -68.2, 0.2, 1.4], [204.9, -66.7, 0.9, 0.2], [208, -66.7, 0.9, 0.2]]) addCol(x, z, a, b); bota(B, 'nor_poco', 213.4, -65.4, 0, 1, 0.78); N.arv(T, 'ipe0', 202, -70.4, 2, 1.3); for (const x of [200.6, 202.6, 204.6, 212.6, 214.6]) bota(B, 'cercap', x, -57.8, 0, 1, 1, 0.12);
    for (let i = 0; i < 3; i++) bota(B, 'cercap', 217.2, -61 - i * 2, Math.PI / 2, 1, 0.12, 1);
  });
}
// ---------- quem vive e o que se faz ----------
{
  const pe = (id, x, z, v) => POI.push(Object.assign({ id, x, z, rt: 0.5, on: () => !Lenha.J && !Quintal.s }, v)), sen = (id, x, z, ry, dz) => pe(id, x, z, { r: 1.45, t: () => 'Sentar', ic: 'banco' in IC ? 'banco' : 'cadeira' in IC ? 'cadeira' : 'folha', f: () => Quintal.senta({ x, z, ry, u: { as: [[-0.45, dz || 0.06, 0.3, 0], [0.45, dz || 0.06, 0.3, 0]] } }) });
  sen('nor_tora0', 56.4, -79.2, 1.25 + Math.PI); sen('nor_tora1', 52.2, -73.2, 0.2 + Math.PI); sen('nor_tora2', 113.4, -58.8, -0.3 + Math.PI);
  for (const k in LUGN) { const [nm, ic, x, z, c, ds] = LUGN[k]; PLACES.push([k, nm, ic, x, z, c]); MAPL.serra[0][1].push([k, ds]); }
  Pesca.PTS.push([53.4, -78], [48.4, -60]);
  { const z = Cava.Z; Cava.Z = () => [...z(), [100, -73, 123, -59.6], [54, -84, 62, -70], [198, -73, 219, -60]]; }
  // o arroz do brejo só volta depois da última história da Jacira (js/caphist2.js)
  const volta = () => !!(S && S.vz && S.vz.jacira && S.vz.jacira.h >= 6), vale = () => S.time > 7 && S.time < 18.4, RA = GENTE.raimunda, arroz = (q, L) => { const g0 = Cap.sg('arroz2'), n = g0.attributes.position.count, G = new THREE.BufferGeometry(); for (const k in g0.attributes) { const a = g0.attributes[k], b = new Float32Array(L.length * n * a.itemSize); L.forEach(([x, z], i) => { const p = k === 'position' ? PX.snap(new THREE.Vector3(q.x + x, 0, q.z + z)) : null; for (let j = 0; j < n; j++) for (let c = 0; c < a.itemSize; c++) b[(i * n + j) * a.itemSize + c] = a.array[j * a.itemSize + c] + (p ? c === 0 ? p.x : c === 2 ? p.z : 0.1 : 0); }); G.setAttribute(k, new THREE.BufferAttribute(b, a.itemSize)); } if (g0.index) { const I = []; for (let i = 0; i < L.length; i++) for (const v of g0.index.array) I.push(v + i * n); G.setIndex(I); } const m = new THREE.Mesh(G, Spr.mat); scene.add(m); q.M.push(m); q.ge = G; };
  // quem aparece por lá: a Dona Raimunda, a menina e a mãe na cachoeira, e o pintor
  const GE = Norte.GE = [[RA.l, RA.w], [{ skin: 3, hair: 2, hc: 5, corpo: 0, alt: 0 }, { top: 'regata', bottom: 'short', shoes: 'chinelo' }], [{ skin: 2, hair: 5, hc: 2, cil: 1, boca: 1, corpo: 1 }, { dress: 'chita', shoes: 'sapatilha', hat: 'palha' }], [{ skin: 1, hair: 8, hc: 6, corpo: 1 }, { top: 'listrada', bottom: 'jeans', shoes: 'botina', hat: 'palha' }]];
  const NM = {
    nor_seco: { x: 143.4, z: -66.6, on: () => !volta(), vis: 1, monta(q) { q.poe('nor_seco', 0, 0, 0); }, le: [0, 5.6, 'Aqui já foi arrozal. A água foi embora, e a terra rachou.'] },
    nor_arroz: { x: 143.4, z: -66.6, on: volta, vis: 1, monta(q) { q.poe('nor_agua', 0, 0, 0); const L = []; for (const [x, z] of [[-5.1, 0], [0, 0], [5.1, 0], [-5.1, 3.5], [0, 3.5], [5.1, 3.5]]) for (let k = 0; k < 3; k++) for (let i = 0; i < 6; i++) L.push([x - 1.7 + i * 0.68, z - 0.7 + k * 0.8]); arroz(q, L); }, passo(q, dt) { if (S.time > 18.2 || S.time < 5.4) if ((q.t = (q.t || 1) - dt) <= 0) { q.t = 1 + Math.random() * 2.2; Som.canta('sapo', q.x + (Math.random() - 0.5) * 10 - P.x, q.z + (Math.random() - 0.5) * 6 - P.z, 15); } } },
    nor_raimunda: { x: 131.6, z: -57.6, on: () => vale() && S.rain < 0.4, monta(q) { q.gente(...GE[0], 0, 0, 0.3); }, le: [0, 0, () => volta() ? pick(['Limparam a nascente quando abriram a estrada. A água voltou, e eu voltei junto.', 'Aquele punhado de arroz encheu o brejo inteiro. Olhe só!', 'De noite os sapos não me deixam dormir. Que saudade eu tinha!', 'Leve um abraço para a Jacira. Diga que o arroz está pegando cor.']) : pick(['O meu brejo secou, mas eu fiquei. Um dia a água acha o caminho de volta.', 'Dei as minhas últimas sementes para uma moça lá da beira da estrada. Espero que tenham vingado.', 'Pode olhar à vontade. Visita aqui em cima é coisa boa.'])] },
    nor_tapera: { x: 206.4, z: -65.6, on: () => 1, vis: 1, monta() { }, le: [0, 0, () => pick(['Uma casa de barro, sem telhado. A terra em volta ainda é boa.', 'O fogão ficou. Quem morava aqui gostava de cozinhar olhando para o vale.'])] },
    nor_banho: { x: 57.6, z: -74.6, on: () => S.time > 10 && S.time < 16.5 && S.rain < 0.2 && S.day % 3 === 1, monta(q) { q.gente(...GE[1], 0, 0, -1.9, { esc: 0.76 }); q.gente(...GE[2], 1.1, 0.5, -1.8); }, le: [0.4, 0, () => pick(['A água está um gelo! Só o pé, mãe, só o pé!', 'Aqui o tempo passa mais devagar, já reparou?', 'Eu conto até três e pulo. Um… dois… dois e meio…'])] },
    nor_pintor: { x: 107.4, z: -62.2, on: () => S.time > 7.5 && S.time < 17 && S.rain < 0.2 && S.day % 4 === 2, monta(q) { q.gente(...GE[3], 0, 0, 2.7); }, le: [0, 0, () => pick(['Vim pintar as flores e já gastei três tons de roxo.', 'Fique parado um instante! Pronto, você entrou no quadro.'])] },
  }; for (const k in NM) NM[k].vl = () => true; Object.assign(Memoria.C, NM);
  // ---------- quem chega, para onde olha a câmera e o que vale foto ----------
  const N = Norte; Object.assign(N, {
    tl: 0, em(x, z, m) { if (z > -50) return ''; for (const k in LUGN) { const q = LUGN[k]; if (Math.hypot(x - q[2], (z - q[3]) * 1.1) < q[6] + (m || 0)) return k; } return ''; }, foi: () => S && S.st ? Object.keys(LUGN).filter(k => S.st['nor_' + k]).length : 0,
    olha: () => P.z < -72 && P.x > 45 && P.x < 62 ? -2.4 * smooth(-72, -77, P.z) : 0,
    passo(dt) { Penha.passo(dt); if ((this.tl -= dt) > 0) return; this.tl = 0.5; if (P.z > -50 || Dentro.on || Visita.on || mode !== 'play') return; const k = this.em(P.x, P.z); if (!k || S.st['nor_' + k]) return; stat('nor_' + k, 1); addXp(30); Snd.play('fita'); note({ app: 'mapa' in Phone.apps ? 'mapa' : 'metas', ic: LUGN[k][1], t: LUGN[k][0], x: `${LUGN[k][5]}. Está no seu mapa.` }); saveLocal(); },
  });
  { const c = Quintal.cenario; Quintal.cenario = function () { if (!Dentro.on && !Visita.on) { const k = N.em(camX, camZ, 1); if (k) return LUGN[k][0]; } return c.call(this); }; }
}
{ const g = Fazer.L.find(q => q[0] === 'Se divertir'); if (g) g[1].push(['Passear na cachoeira', 'serra agua poco banho passeio natureza', 'cachoeira', '#2f8fc0', () => goPlace('cachoeira')], ['Ver o vale do alto', 'serra mirante luzes vista passeio', 'luneta', '#a8622c', () => goPlace('mirante')], ['Ver a campina de flores', 'serra flor inseto borboleta passeio', 'flor', '#c0508a', () => goPlace('campina')]); }
// ---------- a vista do mirante: a câmera sai lá de cima, passa pelo vale e volta ----------
const Mira = {
  on: 0, t: 0, V: 17, X: 184.6, Z: -80.4, Y: 9.52,
  rota() { const c = Sitio.pt('casa', 0, 3), L = [[184.6, -88], [184.6, -87], [166, -50], [112, -50], [74, -38], [50, -72], [47, -20], [c[0], c[1]], [c[0], c[1]], [60, 8], [CID + 72, 20], [CID + 150, 20], [181, -40], [184.6, -86]]; let s = 0; return L.map((q, i) => { if (i) s += Math.max(6, Math.hypot(q[0] - L[i - 1][0], q[1] - L[i - 1][1])) / this.V * (i === 1 ? 5 : i === 8 ? 6 : 1); return [q[0], q[1], s]; }); },
  sobe() { if (this.on || mode !== 'play') return; stopAll(); this.troca(() => { Quintal.senta({ x: this.X, z: this.Z, ry: 0, u: { as: [[0, 0, this.Y, 0]] } }); this.on = 1; this.t = -1.6; stat('subiu', 1); this.L = this.rota(); this.C = new THREE.CatmullRomCurve3(this.L.map(q => new THREE.Vector3(q[0], 0, q[1])), false, 'centripetal'); setTimeout(() => { if (this.on) { const n = Lampi.n(), T = LAMP.length; toast(S.lz && n ? n === T ? 'As vinte luzes, todas acesas. Era assim que o vô contava.' : `Daqui de cima você conta ${n} de ${T} luzes.` : 'Daqui de cima dá para ver o vale inteiro.'); } }, 900); }); },
  troca(f) { mode = 'fade'; const e = $('fade'); e.classList.add('on'); Snd.play('passo'); setTimeout(() => { mode = 'play'; f(); stepCam(0, true); setTimeout(() => e.classList.remove('on'), 90); }, 480); },
  desce() { if (!this.on) return; this.on = 0; this.troca(() => { if (Quintal.s) Quintal.levanta(); P.x = 181.8; P.z = -77.4; P.ry = 0; P.body.g.position.set(P.x, 0, P.z); }); },
  // em que ponto do passeio a câmera está. Entre um ponto e outro ela sai e chega devagar
  onde() { const L = this.L, T = L[L.length - 1][2], t = clamp(this.t, 0, T); let i = 0; while (i < L.length - 2 && t > L[i + 1][2]) i++; const k = (t - L[i][2]) / (L[i + 1][2] - L[i][2]); const p = this.C.getPoint((i + k) / (L.length - 1)); return [p.x, p.z, this.t > T + 0.8]; },
  cam(dt, snap) { this.t += dt; if (!Quintal.s) { this.on = 0; P.x = 181.8; P.z = -77.4; return false; } const [x, z, fim] = this.onde(); PX.zoom(Lente.z(), dt, snap); Rumo.vai(clamp(x, Terras.X0 + 2, WORLD.x1 - 3), clamp(z, NORTE.z + 3.5, WORLD.z1 - 2), 7, dt, snap); camLift = 0; PX.look(camX, 0, camZ); if (fim) this.t = -5; return true; },
};
POI.push({ id: 'nor_mira', x: 182, z: -78.2, r: 1.4, rt: 0.5, on: () => !Quintal.s && !Lenha.J, t: () => 'Subir', ic: 'escada', f: () => Mira.sobe() });
{ const c = Quintal.ctx; Quintal.ctx = function () { const q = c.call(this); if (q && Mira.on && this.s) { q.t = 'Descer'; q.o.f = () => Mira.desce(); } return q; }; const s = stepCam; stepCam = function (dt, snap) { if (Mira.on && !Dentro.on && !Cap.on && !Avo.on) { Rumo.n++; PX.fino(PX.vale()); Tarja.passo(dt); if (Mira.cam(dt, snap)) return; } s(dt, snap); }; }
