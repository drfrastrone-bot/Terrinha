'use strict';
// ============================================================
// arvores.js — árvores e moitas desenhadas em placas que olham sempre para a câmera
//   O jeito da Terrinha (3.16): copa grande e fofa, poucos tufos bem redondos, contorno fechado e quase nenhum pontinho solto
//   O modelo de antes continua existindo só para fazer a sombra: nada muda de tamanho nem de lugar no jogo
//   Espécie nova: um nome em N, uma receita em S (ou um desenho próprio em PROPRIO) e o nome do modelo na lista do fim
//   Linhas 0 a 2 do quadro mudam de cor com a estação. Da linha 3 em diante, folha que fica verde o ano todo
// ============================================================
const Arv = { W: 80, H: 88, nx: 8, at: {}, cv: null, tex: null };
(() => {
  const N = ['oak0', 'oak1', 'oak2', 'ipe0', 'ipe1', 'ipe2', 'mango', 'birch', 'bush0', 'bush1', 'bush2', 'pet0', 'pet1', 'pet2', 'pet3', 'pet4', 'ipeb', 'manaca', 'pitangueira', 'jabuticabeira', 'ipe3c', 'hortensia', 'mt_capim', 'mt_taboa', 'pine0', 'pine1', 'araucaria', 'palm', 'eucal', 'euc_3', 'euc_2', 'mt_samambaia'], W = Arv.W, H = Arv.H, c = document.createElement('canvas'); c.width = W * Arv.nx; c.height = H * Math.ceil(N.length / Arv.nx);
  const x = c.getContext('2d'), D = x.createImageData(c.width, c.height), d = D.data, hx = h => [h >> 16, h >> 8 & 255, h & 255], CH0 = H - 3;
  // rampas: do fundo frio e escuro até a ponta quente e clara
  const R = {
    v0: [0x1f5a36, 0x2c723a, 0x3f8d41, 0x55a848, 0x70bf52, 0x92d264, 0xbde58c], v1: [0x3c6a30, 0x4f8438, 0x689f42, 0x81b84e, 0x9bcc60, 0xb9de7c, 0xdbefa8], v2: [0x184a35, 0x216039, 0x2d7b3e, 0x3d9644, 0x56b04c, 0x79c85a, 0xa5de7c],
    am: [0x8a5a14, 0xb37a1a, 0xd6a026, 0xeec032, 0xf9d448, 0xffe36e, 0xfff0a4], ro: [0x8f456e, 0xb8648d, 0xd884a6, 0xea9fba, 0xf5b5c8, 0xfccad6, 0xffe2e8], li: [0x54408f, 0x7259b0, 0x9176cc, 0xad91e0, 0xc5abed, 0xd9c5f6, 0xede0ff], be: [0x55782f, 0x6d9139, 0x88ab48, 0xa3c25b, 0xbcd372, 0xd3e291, 0xe9f2ba],
    br: [0x8486b4, 0xa4a6cd, 0xc2c4e2, 0xd8daf0, 0xe8eaf8, 0xf5f6fd, 0xffffff], pi: [0x123c34, 0x1a5140, 0x246a4a, 0x328453, 0x47a05e, 0x6aba6d, 0x9bd58a], ar: [0x173f35, 0x20573f, 0x2b7148, 0x3a8c50, 0x52a659, 0x78c067, 0xa8d980], eu: [0x2c5650, 0x3b705c, 0x4d8a6b, 0x66a57c, 0x86be94, 0xacd6ad, 0xd4edca], pa: [0x14363a, 0x1c5143, 0x28704a, 0x3b8f4e, 0x5aad54, 0x8bc963, 0xc3e384],
  };
  const casca = [0x2e1d1b, 0x4a2f25, 0x6b4630, 0x8d6242, 0xb0835a], bet = [0x4a4540, 0x8d877c, 0xc4bdad, 0xe6e0d0, 0xfbf7ea], jab = [0x5a4238, 0x8a6a56, 0xb49078, 0xd2ae92, 0xecd2ba], euc = [0x7a6a58, 0xa8977c, 0xd0c2a4, 0xeae0c8, 0xfffaf0];
  // R raio da copa, y altura dela no quadro (menor é mais alto), n tufos, s semente, b moita, tw largura do tronco
  const S = {
    oak0: { r: 'v0', R: 24, y: 49, n: 9, s: 3 }, oak1: { r: 'v1', R: 24, y: 49, n: 9, s: 7 }, oak2: { r: 'v2', R: 25, y: 48, n: 10, s: 12 },
    ipe0: { r: 'am', R: 24, y: 48, n: 9, s: 31, flor: 1 }, ipe1: { r: 'ro', R: 24, y: 48, n: 9, s: 37, flor: 1 }, ipe2: { r: 'li', R: 23, y: 49, n: 9, s: 41, flor: 1 }, mango: { r: 'v2', R: 26, y: 48, n: 10, s: 52, fr: 1 }, birch: { r: 'be', R: 19, y: 42, n: 8, s: 61, cas: bet, tw: 2.6, fx: 1 },
    bush0: { r: 'v0', R: 10, y: 75, n: 6, s: 71, b: 1 }, bush1: { r: 'v0', R: 11, y: 74, n: 6, s: 75, b: 1, pt: [0xff8fb8, 0xffd0e0] }, bush2: { r: 'v2', R: 11, y: 74, n: 6, s: 79, b: 1, pt: [0xffffff, 0xffe27a] },
    ipeb: { r: 'br', R: 23, y: 48, n: 9, s: 83, flor: 1 }, manaca: { r: 'v1', R: 18, y: 56, n: 8, s: 89, tw: 3, mist: [0xffffff, 0xcfa6f0, 0x8a55cc] }, pitangueira: { r: 'v1', R: 17, y: 59, n: 8, s: 97, tw: 2.8, bg: [0x9c1f1a, 0xe8352f, 0xff8a5a] }, jabuticabeira: { r: 'v2', R: 21, y: 42, n: 9, s: 101, cas: jab, tw: 4.6, jb: 1 }, ipe3c: { r: 'br', R: 25, y: 47, n: 10, s: 103, flor: 1, tri: ['ro', 'br', 'am'] },
    hortensia: { r: 'v2', R: 11, y: 74, n: 6, s: 107, b: 1, hor: 1 }, eucal: { r: 'eu', y: 30, R: 20, s: 113, cas: euc, tw: 2.9, V: [[-9, -14, 9], [8, -19, 9.5], [-1, -23, 8], [13, -6, 8.5], [-14, -2, 8.5], [2, -8, 10], [-5, 6, 7.5], [10, 6, 7]], alto: 1 }, euc_3: { r: 'eu', y: 46, R: 13, s: 117, cas: euc, tw: 1.9, V: [[-4, -8, 6.5], [5, -12, 6.5], [0, -17, 5], [7, -1, 6], [-6, 2, 6], [1, -3, 7]], alto: 1 }, euc_2: { r: 'eu', y: 62, R: 9, s: 121, cas: euc, tw: 1.3, V: [[-2, -5, 4.6], [3, -9, 4.4], [2, 1, 5], [-3, 3, 4.4]], alto: 1 },
  };
  // desenhos próprios: pinheiro, araucária e palmeira
  const TR = [0x2e1d1b, 0x4a2f25, 0x6b4630, 0x8d6242, 0xb0835a], tora = (set, cx, y0, w, B, f) => { for (let j = y0; j < H - 3; j++) { const m = f ? f(j) : 0, l = w + (j > H - 8 ? (j - H + 8) * .5 : 0); for (let i = -Math.ceil(l); i <= l; i++) { const u = i / l; let t = u < -.15 ? 3 : u < .45 ? 2 : 1; if ((i * 5 + j * 3) % 7 === 0) t--; set(cx + m + i, j, B[clamp(t, 0, 4)]); } } };
  const pinho = (alt, larg, n) => (set, rnd, cx, R) => { // saias de galhos, uma por cima da outra
    const C = R.pi; tora(set, cx, H - 16, 2.6, TR); const topo = H - 3 - alt; for (let k = 0; k < n; k++) { const q = k / (n - 1), w = larg * (1 - q * .80), h = alt * .34 * (1 - q * .28), yb = H - 9 - (alt - h - 5) * q; for (let i = -Math.ceil(w); i <= w; i++) { const u = i / w, au = Math.abs(u), y0 = yb - h * (1 - au * .94), y1 = yb + (1 - au) * 2.4 + Math.abs(Math.sin((i + k * 2) * .55)) * 1.8 - au * au * 1.5; for (let j = Math.round(y0); j <= y1; j++) { const v = (j - y0) / Math.max(1, y1 - y0); let l = .62 - u * .55 - v * 1.05 ; if (v > .8) l -= .35; if (au > .8 && u < 0) l += .25; let t = l > .62 ? 6 : l > .38 ? 5 : l > .12 ? 4 : l > -.2 ? 3 : l > -.55 ? 2 : l > -.9 ? 1 : 0; if (rnd() < .035) t = clamp(t + 1, 0, 6); set(cx + i, j, C[t]); } } } set(cx, topo - 1, C[4]); set(cx, topo, C[5]);
  };
  // uma folha comprida: nasce larga, afina e tomba para um lado
  const folhaC = (set, x0, y0, h, lean, w, C, t0) => { const n = Math.ceil(h * 1.5); for (let k = 0; k <= n; k++) { const u = k / n, x = x0 + lean * u * u, y = y0 - h * (u - .16 * Math.abs(lean) / h * u * u * u), l = Math.max(.5, w * (1 - u * .85)); for (let i = -l; i <= l; i += .5) set(x + i, y, C[clamp(Math.round(t0 + u * 1.7 + (i < 0 ? .6 : -.5)), 0, 6)]); } };
  const PROPRIO = {
    // 3.35: as plantas da mata. Capim alto para se esconder, taboa do brejo e samambaia
    mt_capim(set, rnd, cx, R) {
      const C = R.v0, D2 = [0x6d6a2a, 0x8f8a34, 0xb0a844, 0xcfc65c, 0xe6dc7c, 0xf4eca0, 0xfffac8]; for (let j = 0; j < 7; j++) { const l = 16 - j - (j ? 0 : 5) - (j === 1 ? 2 : 0); for (let i = -l; i <= l; i++) set(cx + i, H - 3 - j, C[j < 2 ? 0 : 1]); }
      for (let L = 0; L < 4; L++) { const m = 10 - L; for (let i = 0; i < m; i++) { const u = (i + .5) / m * 2 - 1, x = cx + u * (15 - L * .6) + (rnd() - .5) * 2, h = (24 - L * 4) * (1 - .3 * u * u) + rnd() * 5 - 2, sec = L < 3 && rnd() < .16; folhaC(set, x, H - 3 - (3 - L) * 1.2 - Math.abs(u) * 2.4, h, u * 8 + (rnd() - .5) * 5, 1.6, sec ? D2 : C, L * .85 + .7); if (sec && L < 2) { const x1 = x + u * 8, y1 = H - 5 - h; for (let k = 0; k < 6; k++) { set(x1 + u * k * .3, y1 - k, D2[k % 2 ? 3 : 5]); set(x1 + 1 + u * k * .3, y1 - k, D2[k % 2 ? 2 : 4]); } } } }
    },
    mt_taboa(set, rnd, cx, R) {
      const C = [0x1f4a34, 0x2c6440, 0x3d8048, 0x579c50, 0x7cb85c, 0xa6d072, 0xd2e89a], M = [0x3a1d10, 0x5c3018, 0x8a4c26, 0xb87038]; for (let j = 0; j < 4; j++) { const l = j ? 10 - j : 6; for (let i = -l; i <= l; i++) set(cx + i, H - 3 - j, C[0]); }
      const esp = (x, h) => { for (let j = 0; j < h; j++) set(x, H - 4 - j, C[4]); for (let j = 0; j < 9; j++) for (let i = -1; i <= 1; i++) if (!((j === 0 || j === 8) && i)) set(x + i, H - 4 - h - j, M[i < 0 ? 3 : i ? 1 : 2]); for (let j = 0; j < 4; j++) set(x, H - 13 - h - j, C[5]); };
      for (let L = 0; L < 3; L++) { const m = 6 - L; for (let i = 0; i < m; i++) { const u = (i + .5) / m * 2 - 1; folhaC(set, cx + u * (9 - L) + (rnd() - .5) * 2, H - 4 - (2 - L) - Math.abs(u) * 1.5, 36 - L * 8 - Math.abs(u) * 7 + rnd() * 4, u * 8 + (rnd() - .5) * 4, 1.5, C, L * 1.1 + .6); } if (L === 0) { esp(cx - 7, 25); esp(cx + 6, 29); } if (L === 1) esp(cx, 21); }
    },
    // samambaia: folhas em arco que saem do meio, cada uma feita de folhinhas aos pares
    mt_samambaia(set, rnd, cx, R) {
      const C = R.v2, y0 = H - 7; for (let j = 0; j < 5; j++) { const l = [3, 5, 6, 5, 3][j]; for (let i = -l; i <= l; i++) set(cx + i, H - 3 - j, C[0]); }
      for (const [dx, up, tom] of [[-9, 21, 0], [9, 21, 0], [0, 22, 0], [-18, 17, 1], [18, 17, 1], [-24, 10, 1], [24, 10, 1], [-13, 13, 2], [13, 13, 2], [-22, 4, 2], [22, 4, 2], [-4, 12, 2], [6, 9, 3], [-10, 5, 3], [12, 4, 3]]) { const P = k => [cx + dx * k, y0 - up * Math.sin(k * 1.9) * 1.06 + k * k * 4]; const n = 9; for (let q = n; q >= 1; q--) { const k = q / n, [x, y] = P(k), g = 4.6 * Math.sin(Math.PI * clamp(k * .82 + .16, 0, 1)); for (const s of [-1, 1]) for (let e = 0; e <= g; e += .5) { const t = clamp(2 + tom + (s < 0 ? 1 : 0) + (e > g - 1.2 ? 1 : 0) - (q % 2), 0, 6); if (y + s * e * .75 <= H - 4) { set(x + e * .3 * Math.sign(dx || .1), y + s * e * .75, C[t]); set(x + 1 + e * .3 * Math.sign(dx || .1), y + s * e * .75, C[t]); } } } for (let k = .05; k <= 1; k += .03) { const [x, y] = P(k); set(x, y, C[clamp(4 + tom, 0, 6)]); } }
    },
    pine0: pinho(52, 18, 6), pine1: pinho(60, 20, 7),
    araucaria(set, rnd, cx, R) { // o pinheiro do sul: tronco alto e braços virados para o céu, como um candelabro
      const C = R.ar; tora(set, cx, 24, 2.4, TR); const tufo = (x0, y0, w, h, cl) => { for (let j = -h; j <= h; j++) for (let i = -w; i <= w; i++) { const q = (i / w) * (i / w) + (j / h) * (j / h); if (q > 1.04) continue; const l = -i / w * .4 - j / h * .75 + cl; let t = l > .72 ? 6 : l > .42 ? 5 : l > .1 ? 4 : l > -.25 ? 3 : l > -.6 ? 2 : 1; if (rnd() < .05) t = clamp(t + 1, 0, 6); set(x0 + i, y0 + j, C[t]); } };
      const L = []; for (const [yb, al, m, cl] of [[45, 25, 9, -.16], [36, 21, 8, 0], [28, 14, 6, .14]]) for (let i = 0; i < m; i++) { const a = i / m * TAU + yb, s = Math.sin(a), cs = Math.cos(a); L.push([s, yb, cx + cs * al, yb - 13 + s * 5, cl + s * .06]); } L.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      for (const [s, yb, x1, y1, cl] of L) { for (let k = 0; k <= 1; k += .035) { const e = k * k; set(cx + (x1 - cx) * k, yb + (y1 - yb) * e, TR[s < 0 ? 1 : 2]); set(cx + (x1 - cx) * k, yb + (y1 - yb) * e + 1, TR[0]); } tufo(Math.round(x1), Math.round(y1 - 1), 6, 4, cl); } tufo(cx, 16, 7, 5, .2);
    },
    palm(set, rnd, cx, R) { // coqueiro: tronco com anéis e folhas que caem em arco
      const C = R.pa, B = [0x4a3324, 0x6f5036, 0x977049, 0xbd9464, 0xdcb98a], cv = j => Math.sin((H - 3 - j) / 48 * 1.25) * 5.5; for (let j = 34; j < H - 3; j++) { const m = cv(j), w = 2 + (j > H - 9 ? (j - H + 9) * .4 : 0); for (let i = -Math.round(w); i <= Math.round(w); i++) { let t = i < 0 ? 3 : i < 1 ? 2 : 1; if (j % 5 === 0) t = Math.max(0, t - 2); else if (j % 5 === 1 && i < 1) t = 4; set(cx + m + i, j, B[t]); } }
      const x0 = cx + cv(34), y0 = 33;
      for (const [dx, up, cai, L, tom] of [[-.55, 1.35, 1.0, 19, -1], [.5, 1.4, 1.05, 19, -1], [.05, 1.15, .5, 14, -1], [-.95, 1.05, 1.35, 24, 0], [.95, 1.0, 1.35, 24, 0], [-1, .55, 1.35, 23, 0], [1, .5, 1.35, 23, 0], [-.72, .05, 1.0, 19, 1], [.7, .0, 1.0, 19, 1], [-.22, -.1, .85, 14, 1], [.24, -.15, .85, 14, 1]]) {
        const P = k => [x0 + dx * L * k, y0 + (-up * k + cai * k * k) * L * .8]; let pi = 0; for (let k = 0; k <= 1; k += .012) { const [px, py] = P(k), [qx, qy] = P(k + .02), dl = Math.hypot(qx - px, qy - py) || 1, nx = -(qy - py) / dl, ny = (qx - px) / dl, s = ny < 0 ? -1 : 1, g = 5.6 * Math.pow(Math.sin(Math.PI * clamp(k * .93 + .07, 0, 1)), .7), den = ((pi++ / 3) | 0) % 2; for (let e = -g * .55; e <= g; e += .5) { if (e > g * .62 && den || e < -g * .3 && !den) continue; const t = 3 + tom + (e < -.6 ? 1 : e > g * .4 ? -2 : -1) + (k > .55 ? 1 : 0); set(px + nx * s * e, py + ny * s * e + Math.abs(e) * .16, C[clamp(t, 0, 6)]); } } for (let k = .04; k <= .97; k += .012) { const [px, py] = P(k); set(px, py, C[clamp(5 + tom, 2, 6)]); } }
      for (const [a, b] of [[-3, 1], [1, 2], [4, 0], [-1, 4]]) for (const [p, q, t] of [[0, 0, 3], [1, 0, 2], [0, 1, 2], [1, 1, 1], [-1, 0, 2], [0, -1, 3], [2, 1, 0], [0, 2, 1], [1, 2, 0]]) set(x0 + a + p, y0 + b + q, B[t]);
    },
  };
  // contorno de um ponto, no tom escuro da própria planta: separa uma copa da outra, como em todo o resto do desenho
  const risca = (X0, Y0) => { const L = [], at = (i, j) => i < 0 || j < 0 || i >= W || j >= H ? -1 : ((Y0 + j) * c.width + X0 + i) * 4; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const o = at(i, j); if (d[o + 3]) continue; for (const [p, q] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) { const s = at(i + p, j + q); if (s >= 0 && d[s + 3]) { L.push([o, d[s], d[s + 1], d[s + 2]]); break; } } } for (const [o, r, g, b] of L) { const m = Math.max(r, g, b) || 1, k = 74 / m; d[o] = r * k * .92; d[o + 1] = g * k; d[o + 2] = b * k + 10; d[o + 3] = 255; } };
  N.forEach((n, k) => {
    if (!n) return; const X0 = (k % Arv.nx) * W, Y0 = Math.floor(k / Arv.nx) * H, set = (i, j, h) => { i = Math.round(i); j = Math.round(j); if (i < 0 || j < 0 || i >= W || j >= H) return; const o = ((Y0 + j) * c.width + X0 + i) * 4, q = hx(h); d[o] = q[0]; d[o + 1] = q[1]; d[o + 2] = q[2]; d[o + 3] = 255; };
    Arv.at[n] = [X0, Y0]; const o = S[n], rnd = mulberry32(o ? o.s : k * 9 + 5), cx = W / 2;
    if (n.startsWith('pet')) { // tapete de pétalas no chão
      const P = [R.am, R.ro, R.li, R.br, null][+n[3]]; for (let i = 0; i < 74; i++) { const a = rnd() * TAU, q = Math.sqrt(rnd()), px = Math.round(cx + Math.cos(a) * q * 28), py = Math.round(H / 2 + Math.sin(a) * q * 18), C = P || [R.ro, R.br, R.am][clamp(Math.floor((px - cx + 28) / 19), 0, 2)]; if (rnd() < q * q * .55) continue; const t = 4 + ((rnd() * 3) | 0); set(px, py, C[Math.min(6, t)]); if (rnd() < .7) set(px + 1, py, C[t - 1]); } return;
    }
    if (PROPRIO[n]) { PROPRIO[n](set, rnd, cx, R); if (n !== 'palm') risca(X0, Y0); return; }
    const cor = R[o.r], T = new Int8Array(W * H).fill(-1); let V = [];
    // tronco e galhos
    if (!o.b) { const B = o.cas || casca, tw = o.tw || 3.5, y0 = o.alto ? o.y - 14 : o.y + 4; for (let j = y0; j < CH0; j++) { const q = (j - o.y) / (H - o.y), fl = j > H - 8 ? (j - (H - 8)) * .5 : 0, w = tw * (.72 + clamp(q, -.3, 1) * .4) + fl, m = Math.sin(j * .13 + o.s) * 1.1; for (let i = Math.round(cx + m - w); i <= Math.round(cx + m + w); i++) { const u = (i - cx - m) / w; let t = u < -.1 ? 3 : u < .45 ? 2 : 1; if ((i * 3 + ((j / 5) | 0) * 7 + ((j * .7) | 0)) % 6 === 0) t--; if (u < -.5 && rnd() < .3) t = 4; if (!o.alto && j < o.y + o.R * .82 + 5) t = Math.max(0, t - 2); if (o.fx && (j + ((o.s + j / 9) | 0)) % 9 < 1 && u > -.4) t = 0; set(i, j, B[clamp(t, 0, 4)]); } }
      if (o.alto) for (const [vx, vy, r] of o.V) { const x1 = cx + vx * .8, y1 = o.y + vy + r * .3, yb = y1 + Math.abs(vx) * 1.1 + 4; for (let s = 0; s <= 1; s += .04) { const e = s * s * (3 - 2 * s); set(cx + (x1 - cx) * e, yb + (y1 - yb) * s, B[s < .5 ? 2 : 3]); if (tw > 2) set(cx + (x1 - cx) * e + 1, yb + (y1 - yb) * s, B[1]); } } }
    // tufos: os de trás em cima, os da frente embaixo
    if (o.V) V = o.V.map(v => v.slice()); else { // colmeia de tufos redondos, com um fundo por baixo
      const g = o.R; V.push([0, -g * .60, g * .46, 1], [0, 0, g * .80, 1]); for (const [y, L] of o.n > 8 ? [[-.62, [-.40, .04, .46]], [-.30, [-.72, -.24, .26, .72]], [.04, [-.80, -.46, 0, .47, .80]], [.36, [-.66, -.22, .24, .68]], [.60, [-.38, .06, .46]]] : o.n > 6 ? [[-.56, [-.34, .36]], [-.16, [-.70, 0, .70]], [.24, [-.66, -.2, .3, .70]], [.56, [-.34, .36]]] : [[-.45, [-.34, .36]], [.05, [-.72, 0, .72]], [.48, [-.38, .40]]]) for (const u of L) V.push([(u + rnd() * .10 - .05) * g, (y + rnd() * .08 - .04) * g, g * ((o.n > 8 ? .27 : o.n > 6 ? .33 : .40) + rnd() * .06)]); }
    V.sort((a, b) => (b[3] || 0) - (a[3] || 0) || a[1] - b[1]); const Q = new Int8Array(W * H);
    V.forEach(([vx, vy, r]) => { const fase = rnd() * 9, Rr = Math.ceil(r + 3), qual = o.tri ? clamp(Math.floor((vx + o.R * .5) / (o.R * .36)), 0, 2) : 0; for (let j = -Rr; j <= Rr; j++) for (let i = -Rr; i <= Rr; i++) {
      const a = Math.atan2(j, i), rr = r * (1 + .05 * Math.sin(a * 4 + fase)), q = Math.hypot(i, j * 1.06); if (q > rr) continue; const px = Math.round(cx + vx + i), py = Math.round(o.y + vy + j); if (px < 1 || py < 1 || px >= W - 1 || py >= H - 1) continue;
      const u = i / rr, v = j / rr, gl = ((vx + i) * -.45 + (vy + j) * -.95) / o.R, l = o.alto ? (-.55 * u - .85 * v) * .8 + gl * .16 + .06 : (-.42 * u - .80 * v) * .60 + gl * .42 + .12; let t = l > .80 ? 6 : l > .50 ? 5 : l > .16 ? 4 : l > -.20 ? 3 : l > -.56 ? 2 : 1; if (q > rr - 1.2 && v > -.1) t = Math.max(1, t - 1); T[py * W + px] = t; Q[py * W + px] = qual; } });
    // folhas: pontinhas claras no lado do sol, vãos escuros entre os tufos
    const M = Int8Array.from(T), dentro = (i, j) => T[j * W + i] >= 0; for (let j = 2; j < H - 2; j += 5) for (let i = 2 + (j % 2) * 4; i < W - 3; i += 8) { const a = i + ((rnd() * 3) | 0) - 1, b = j + ((rnd() * 3) | 0) - 1; if (!dentro(a, b)) continue; const t = T[b * W + a], up = rnd() < .52 + (t > 3 ? .12 : 0), nt = clamp(t + (up ? 1 : -1), 0, 6), F = rnd() < .5 ? [[0, 0], [1, 0], [1, 1]] : [[0, 0], [1, 0], [0, 1]]; for (const [p, q] of F) if (dentro(a + p, b + q)) M[(b + q) * W + a + p] = nt; }
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const t = M[j * W + i]; if (t >= 0) set(i, j, (o.tri ? R[o.tri[Q[j * W + i]]] : cor)[t]); }
    const solto = (m, f) => { for (let i = 0; i < m; i++) { const a = rnd() * TAU, q = o.R * .82 * Math.sqrt(rnd()), px = Math.round(cx + Math.cos(a) * q), py = Math.round(o.y + Math.sin(a) * q * .8); if (M[py * W + px] >= 0) f(px, py, M[py * W + px], i); } };
    if (o.flor) solto(5, (px, py, t) => { if (t < 3) { set(px, py, 0x3f6a34); set(px + 1, py, 0x5a8c3c); set(px, py + 1, 0x2f5230); } });
    const bola = (px, py, g) => { set(px, py - 2, 0x2f5230); for (const [p, q2, t] of [[0, -1, 1], [1, -1, 1], [-1, 0, 1], [0, 0, 2], [1, 0, 1], [2, 0, 0], [-1, 1, 1], [0, 1, 1], [1, 1, 1], [2, 1, 0], [0, 2, 0], [1, 2, 0]]) set(px + p, py + q2, g[t]); };
    if (o.fr) for (let i = 0; i < 8; i++) { const a = rnd() * TAU, q = o.R * (.35 + .5 * rnd()), px = Math.round(cx + Math.cos(a) * q), py = Math.round(o.y + 3 + Math.sin(a) * q * .72); if (M[py * W + px] >= 0) bola(px, py, [[0xc9481f, 0xf07a2a, 0xffc04a], [0xb0701a, 0xf0a52a, 0xffe07a], [0x6c8f2a, 0xc9b03a, 0xf6de6a]][i % 3]); }
    if (o.bg) solto(26, (px, py) => { set(px, py, o.bg[2]); set(px + 1, py, o.bg[1]); set(px, py + 1, o.bg[1]); set(px + 1, py + 1, o.bg[0]); });
    if (o.mist) solto(44, (px, py, t, i) => { const q = o.mist[i % 3]; set(px, py, q); set(px + 1, py, q); set(px, py - 1, q); set(px - 1, py, q); set(px, py + 1, 0x5b3a8c); });
    if (o.jb) for (let i = 0; i < 26; i++) { const py = o.y + 17 + rnd() * 24, px = cx - 4 + rnd() * 8; set(px, py, 0x2a1438); set(px + 1, py, 0x2a1438); set(px, py + 1, 0x1b0c26); set(px + 1, py + 1, 0x1b0c26); set(px, py, i % 2 ? 0x6b4a86 : 0x4a2a62); }
    if (o.hor) for (const [a, b, K] of [[0, -7, [0x3f5fc4, 0x6f95ee, 0xbccdff]], [-7, -2, [0x7a4fb8, 0xa878dc, 0xe8d0ff]], [7, -3, [0x4a72d0, 0x7f8fee, 0xd4d8ff]], [-2, 3, [0x9b5cb8, 0xc48ae0, 0xf2dcff]], [5, 4, [0x3f5fc4, 0x6f95ee, 0xcfdcff]]]) for (let j = -3; j <= 3; j++) for (let i = -4; i <= 4; i++) if (i * i * .7 + j * j < 9.5) { const l = -i * .5 - j; set(cx + a + i, o.y + b + j, K[l > 1.2 ? 2 : l > -1.4 ? ((i + j) & 1 ? 1 : 2) : 0]); }
    if (o.pt) for (let i = 0; i < 9; i++) { const a = rnd() * TAU, q = o.R * .75 * Math.sqrt(rnd()), px = Math.round(cx + Math.cos(a) * q), py = Math.round(o.y + Math.sin(a) * q * .75); set(px, py, o.pt[1]); set(px + 1, py, o.pt[0]); set(px, py + 1, o.pt[0]); set(px - 1, py, o.pt[0]); set(px, py - 1, o.pt[1]); }
    risca(X0, Y0);
  });
  x.putImageData(D, 0, 0); Arv.cv = c; const t = Arv.tex = new THREE.CanvasTexture(c); t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; t.colorSpace = THREE.NoColorSpace;
  // o modelo antigo vira só sombra; na frente entra a placa desenhada
  // retrato para os menus: o desenho inteiro, e não a placa, que a câmera das miniaturas cortava
  Arv.icone = (n, q) => { if (!Thumb.r) thumbInit(); const [ax, ay] = Arv.at[n], o = document.createElement('canvas'), y = o.getContext('2d'); o.width = o.height = THN; y.imageSmoothingEnabled = false; y.drawImage(c, ax, ay, W, H, (THN - W * 2) / 2, THN - H * 2, W * 2, H * 2); return pixelate(o, q).toDataURL(); };
  // das plantas da mata só existia o nome: a forma simples é para a sombra
  model('mt_capim', g => { g.s(1, 0, 0.2, 0, 0x3f8d41, { det: 1, sx: 1.4, sy: 0.7, sz: 0.5 }); }); model('mt_taboa', g => { g.b(1, 1.3, 0.2, 0, 0, 0, 0x3f8d41, { r: 0 }); }); model('mt_samambaia', g => { g.s(0.8, 0, 0.15, 0, 0x3f8d41, { det: 1, sx: 1.3, sy: 0.5, sz: 0.7 }); });
  const placa = (g, n, tipo) => { const [ax, ay] = Arv.at[n], CW = c.width, CH = c.height, q = [[0, 0], [1, 0], [1, 1], [0, 1]], e = .004; for (const i of [0, 1, 2, 0, 2, 3]) { const [u, v] = q[i]; const P = [[-e, e], [e, e], [e, -e], [-e, -e]][i]; g.pos.push(P[0], .012, P[1]); g.nor.push(0, 1, 0); g.col.push((ax + u * W) / CW, 1 - (ay + H - v * H) / CH, 0); g.aux.push(tipo ? .5 : 1, (tipo ? 70 : 50) + i); } };
  const novo = (n, l) => { const f0 = MODELS[n]; model(n, g => { f0(g); for (let i = 1; i < g.aux.length; i += 2) g.aux[i] = 60; l(g); }); delete _tpl[n]; delete _geo[n]; };
  for (const n of ['oak0', 'oak1', 'oak2', 'birch', 'mango', 'bush0', 'bush1', 'bush2', 'manaca', 'pitangueira', 'jabuticabeira', 'hortensia', 'pine0', 'pine1', 'araucaria', 'palm', 'eucal', 'euc_3', 'euc_2', 'mt_capim', 'mt_taboa', 'mt_samambaia']) if (MODELS[n]) novo(n, g => placa(g, n)); for (const [n, p] of [['ipe0', 0], ['ipe1', 1], ['ipe2', 2], ['ipeb', 3], ['ipe3c', 4]]) if (MODELS[n]) novo(n, g => { placa(g, 'pet' + p, 1); placa(g, n); });
  const m = MAT.std, b0 = m.onBeforeCompile; m.onBeforeCompile = sh => { b0(sh); sh.uniforms.uArv = { value: Arv.tex }; sh.uniforms.uFu = PX.furo; sh.uniforms.uFu2 = PX.furo2; sh.uniforms.uAb = PX.abre;
    sh.vertexShader = sh.vertexShader.replace('attribute vec2 aux;', 'attribute vec2 aux; uniform float uFoto; uniform vec4 uAb; varying vec2 vAr; varying float vPl,vBz,vRl; ').replace('vGlow=aux.y;', 'vPl=0.; vBz=0.; vRl=0.; vAr=vec2(0.); vGlow=aux.y>40.?0.:aux.y;').replace('if(aux.y>19.)', 'if(aux.y>19.&&aux.y<40.)').replace('else if(aux.y>9.)', 'else if(aux.y>9.&&aux.y<40.)')
      .replace('#include <project_vertex>', `if(aux.y>59.&&aux.y<69.) transformed=vec3(0.,-400.,0.); else if(aux.y>49.){
        #ifdef USE_INSTANCING
          mat3 mm=mat3(instanceMatrix); vec3 bs=(modelMatrix*instanceMatrix*vec4(0.,position.y,0.,1.)).xyz;
        #else
          mat3 mm=mat3(modelMatrix); vec3 bs=(modelMatrix*vec4(position,1.)).xyz;
        #endif
        vAr=color.xy; bool ch=aux.y>69.; float k=floor(aux.y-(ch?70.:50.)+.5); vec2 q=k<.5?vec2(0.):k<1.5?vec2(1.,0.):k<2.5?vec2(1.):vec2(0.,1.); vPl=ch?2.:1.; vBz=bs.z; vRl=uAb.z>uAb.x&&!ch&&bs.x+1.6>uAb.x&&bs.x-1.6<uAb.z&&bs.z>uAb.w-.05&&bs.z-${(4.7 / PX.sin).toFixed(3)}<uAb.w?1.:0.;
        const float C=${PX.cos.toFixed(6)}, SN=${PX.sin.toFixed(6)}; bs.xz=floor(bs.xz*50.+.5)/50.; float xx=floor(bs.x*16.+.5)/16.-bs.x, uu=bs.y*C-bs.z*SN, du=floor(uu*16.+.5)/16.-uu;
        float es=length(mm[0]); es=es<.8?es:1.; vec3 up=normalize(mm[1]); vec2 sd=vec2(up.x,(up.y*C-up.z*SN)/C),nn=normalize(vec2(sd.y,-sd.x)+vec2(1e-5,0.)),pp=nn*(q.x-.5)*80.*es/16.+sd*(q.y*88.-3.)*es/16.; // tombando ou tremendo, a placa acompanha
        vec3 w=ch?vec3((q.x-.5)*${(80 / 16).toFixed(3)}*es+xx,.035,(.5-q.y)*es*${(88 / 16 / Math.sin(PX.tilt)).toFixed(4)}):vec3(pp.x+xx,(pp.y+du)/C,0.);
        if(uFoto>.5) w=ch?vec3(0.,-400.,0.):vec3((q.x-.5)*4.1*es,(q.y*88.-3.)*es*.0512,0.); /* nos cartões do Prosa a câmera fica de frente: a árvore não estica e não tem pétala no chão */
        transformed=position+transpose(mm)*w/dot(mm[0],mm[0]); }
      #include <project_vertex>`);
    sh.fragmentShader = sh.fragmentShader.replace('varying float vGlow,vFol;', 'varying float vGlow,vFol; varying vec2 vAr; varying float vPl,vBz,vRl; uniform sampler2D uArv; uniform vec4 uFu,uFu2;').replace('if(vFol>.5){', `if(vPl>.5){ vec2 tz=vec2(textureSize(uArv,0)); vec2 px=floor(vAr*tz); float al=mod(px.y,88.); if(vRl>.5&&mod(floor(gl_FragCoord.x)+floor(gl_FragCoord.y)*2.,4.)>.5) discard;
        if(vPl<1.5&&uFu.w>0.&&vBz>uFu.z+.25){ vec2 fd=(floor(gl_FragCoord.xy)+.5-uFu.xy)*vec2(1.,.86); float fr=uFu.w+floor(hsh3(vec3(floor(px/3.),7.))*3.)*1.5; if(dot(fd,fd)<fr*fr) discard; } // as copas abrem espaço para quem passa por trás
        if(vPl<1.5&&uFu2.w>0.&&vBz>uFu2.z+.25){ vec2 fd=(floor(gl_FragCoord.xy)+.5-uFu2.xy)*vec2(1.,.86); float fr=uFu2.w+floor(hsh3(vec3(floor(px/3.),7.))*3.)*1.5; if(dot(fd,fd)<fr*fr) discard; } // e para o bicho na mira

        if(vPl<1.5&&al>22.){ float g=sin(uTime*1.5+vWp.x*.55+vWp.z*.35)*.5+.5; vec2 ce=floor(px/vec2(7.,5.)); float h=hsh3(vec3(ce,3.)); float s=sin(uTime*(2.2+h*1.4)+h*6.283); px.x+=s*g>.42?1.:s*g<-.55?-1.:0.; }
        vec4 tx=texture2D(uArv,(px+.5)/tz); if(tx.a<.5) discard; diffuseColor=vec4(pow(tx.rgb,vec3(2.2)),1.); { float am=uNight*smoothstep(.02,.16,tx.g-tx.b)*step(tx.g,tx.r+.01)*smoothstep(.46,.60,tx.g); vec3 c0=diffuseColor.rgb; diffuseColor.rgb=mix(c0,vec3(1.,.62,.07)*dot(c0,vec3(.3,.6,.1))*1.42,am*.88); } /* de noite a copa amarela fica toda no mesmo dourado: sem isso, as pontas claras saíam cinza */ if(tx.g>tx.r&&tx.g>tx.b&&tz.y-px.y<264.) diffuseColor.rgb*=vec3(1.)*(1.-min(1.,uEst.y+uEst.z+uEst.w)+uEst.x)+vec3(1.1,1.03,.7)*uEst.y+vec3(2.1,.92,.8)*uEst.z+vec3(1.3,.86,2.1)*uEst.w; } else if(vFol>.5){`)
      .replace('k=k/gk;', 'k=k/gk; if(vPl>.5&&vPl<1.5) k=1.;').replace('if(vFol>.5) gl_FragColor.a=uFoto>.5?1.:.15;', 'if(vPl>1.5) gl_FragColor.a=.02; else if(vFol>.5) gl_FragColor.a=uFoto>.5?1.:.15;'); };
})();
