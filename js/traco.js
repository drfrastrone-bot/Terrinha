'use strict';
// ============================================================
// traco.js — as ferramentas do desenho ponto por ponto: papel, sorteio, folha, samambaia, musgo e pedra
//   Quem usa: a entrada da lavra no vale (gruta.js) e as paisagens da tela de carregamento (paisagens.js)
//   Tudo é figura pintada por código: Tela é o papel, e cada função pinta uma coisa nele. R é a lista de tons, do mais escuro ao mais claro
// ============================================================
const Traco = {};
{
  const PI = Math.PI, cl = (v, a, b) => v < a ? a : v > b ? b : v;
  const rn = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const h2 = (x, y, s) => { let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1274126177); n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
  const vn2 = (x, y, s) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g); return (h2(i, j, s) * (1 - a) + h2(i + 1, j, s) * a) * (1 - b) + (h2(i, j + 1, s) * (1 - a) + h2(i + 1, j + 1, s) * a) * b; };
  // o papel: c guarda a cor, -1 é vazio
  class Tela {
    constructor(w, h) { this.w = w; this.h = h; this.c = new Int32Array(w * h).fill(-1); }
    set(x, y, k) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.c[y * this.w + x] = k; }
    get(x, y) { x = Math.round(x); y = Math.round(y); return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.c[y * this.w + x] : -1; }
    // contorno por fora de tudo o que foi desenhado
    borda(k) { const o = this.c.slice(), W = this.w, H = this.h; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (o[y * W + x] < 0 && ((x && o[y * W + x - 1] >= 0) || (x < W - 1 && o[y * W + x + 1] >= 0) || (y && o[y * W - W + x] >= 0) || (y < H - 1 && o[y * W + W + x] >= 0))) this.c[y * W + x] = k; return this; }
  }
  // uma folha comprida, com nervura, um lado no sol e o outro na sombra. ang 0 é para a direita, -PI/2 é para cima; cur faz tombar
  const folhaT = (p, x, y, ang, len, wid, R, t, o) => {
    o = o || {}; const n = Math.ceil(len * 1.7), cur = o.cur || 0, pw = o.pw || 0.75, L = []; let a = ang, qx = x, qy = y; for (let i = 0; i <= n; i++) { const k = i / n; L.push([qx, qy, a, k]); a = ang + cur * k * k; qx += Math.cos(a) * len / n; qy += Math.sin(a) * len / n; }
    const larg = k => wid * Math.pow(Math.sin(Math.PI * Math.min(1, Math.pow(k, pw) * 0.97 + 0.03)), 0.8), esc = o.esc === undefined ? R[0] : o.esc; if (esc >= 0) for (const [u, v, b, k] of L) { const w = larg(k) + 1; for (let s = -w; s <= w; s += 0.6) p.set(u - Math.sin(b) * s, v + Math.cos(b) * s, esc); }
    for (const [u, v, b, k] of L) { const w = larg(k); for (let s = -w; s <= w; s += 0.5) { const nx = -Math.sin(b) * Math.sign(s), ny = Math.cos(b) * Math.sign(s), lz = -nx * 0.5 - ny * 0.86; let q = t + (Math.abs(s) < 0.55 && wid > 1.6 ? 1.5 : lz * 1.05) + (k > 0.55 ? 0.5 : -0.35) + (o.nerv && Math.abs(s) > 1 && ((k * len - Math.abs(s) * 0.8) % o.nerv + o.nerv) % o.nerv < 1 ? -0.8 : 0); p.set(u - Math.sin(b) * s, v + Math.cos(b) * s, R[cl(Math.round(q), 1, 6)]); } }
  };
  // fronde de samambaia: um arco com folhinhas aos pares
  const fronde = (p, x, y, ang, len, g, R, t, cur) => { const n = Math.ceil(len / 2.1), L = []; let a = ang, qx = x, qy = y; for (let i = 0; i <= n; i++) { const k = i / n; L.push([qx, qy, a, k]); a = ang + cur * k * k; qx += Math.cos(a) * len / n; qy += Math.sin(a) * len / n; } const gl = k => g * Math.pow(Math.sin(Math.PI * cl(k * 0.86 + 0.1, 0, 1)), 0.8); for (const [u, v, b, k] of L) for (let s = -gl(k) - 1; s <= gl(k) + 1; s += 0.7) p.set(u - Math.sin(b) * s + Math.cos(b) * Math.abs(s) * 0.45, v + Math.cos(b) * s + Math.sin(b) * Math.abs(s) * 0.45, R[0]);
    L.forEach(([u, v, b, k], i) => { for (const sd of [-1, 1]) { const w = gl(k), lz = -(-Math.sin(b) * sd) * 0.5 - Math.cos(b) * sd * 0.86; for (let e = 0; e <= w; e += 0.5) { const q = t + lz * 1.1 + (e > w - 1.4 ? 0.9 : 0) - (i % 2 ? 1.1 : 0) + k * 0.6; const X = u - Math.sin(b) * sd * e + Math.cos(b) * e * 0.45, Y = v + Math.cos(b) * sd * e + Math.sin(b) * e * 0.45; if (i % 2 && e > w - 1) continue; p.set(X, Y, R[cl(Math.round(q), 1, 6)]); } } p.set(u, v, R[cl(Math.round(t + 1.4), 1, 6)]); }); };
  // musgo: almofadinhas redondas, umas por cima das outras, claras no alto. ok(x, y) diz, pelo meio de cada uma, se ali tem musgo: por isso a beirada sai em gominhos
  const musgo = (i, j, s, ok) => { const A = 5.2, B = 3.6, a = Math.floor(i / A), b = Math.floor(j / B); let q = null, y0 = 1e9; for (let u = -1; u <= 1; u++) for (let v = -1; v <= 1; v++) { const cx = (a + u + 0.2 + h2(a + u, b + v, s + 31) * 0.6) * A, cy = (b + v + 0.2 + h2(a + u, b + v, s + 47) * 0.6) * B, R = 2.7 + h2(a + u, b + v, s + 5) * 1.5, dx = i - cx, dy = j - cy; if (cy >= y0 || dx * dx + dy * dy * 1.3 > R * R || !ok(cx, cy)) continue; y0 = cy; q = (dy * 1.1 - dx * 0.55) / R; } return q; };
  // pedra: contorno de quinas gastas, faces planas com a luz de cima e da esquerda, rachas finas e musgo nos ombros
  const pedra = (p, cx, y0, w, h, R, M, s) => {
    const N = 11, V = []; for (let k = 0; k <= N; k++) V.push(0.84 + h2(k, s, 71) * 0.16); const A = Math.max(8, Math.min(w, h) * 0.42), raio = a => { const k = cl(a / PI * N, 0, N - 0.001), f = k % 1; return V[k | 0] * (1 - f) + V[(k | 0) + 1] * f; }, mm = Math.min(w, h);
    const mus = (a, b) => { const X = a / w; return b / h > 0.5 + vn2(a * 0.12, 3, s + 4) * 0.42 + X * 0.12 || (b > 4 && b / h > 0.16 && vn2(a * 0.1 + 40, b * 0.1, s + 6) > 0.8); };
    for (let j = 0; j <= h; j++) for (let i = -w; i <= w; i++) {
      const X = i / w, Y = j / h, q = Math.hypot(X, Y) / raio(Math.atan2(Y, X)) + (j < 5 ? (5 - j) * (5 - j) * 0.0035 : 0); if (q > 1) continue; let d1 = 1e9, d2 = 1e9, ka = 0, kb = 0, x1 = 0, y1 = 0; const u0 = Math.floor(i / A), v0 = Math.floor(j / A / 0.8); for (let u = -1; u <= 1; u++) for (let v = -1; v <= 1; v++) { const px = (u0 + u + h2(u0 + u, v0 + v, s + 11)) * A, py = (v0 + v + h2(u0 + u, v0 + v, s + 13)) * A * 0.8, d = Math.hypot(i - px, (j - py) * 1.15); if (d < d1) { d2 = d1; d1 = d; ka = u0 + u; kb = v0 + v; x1 = px; y1 = py; } else if (d < d2) d2 = d; }
      const e = d2 - d1, dx = i - x1, dy = j - y1; let t = 2.7 + Y * 1.7 - X * 1.15 + (h2(ka, kb, s + 17) - 0.5) * 2.1 + (dy - dx * 0.7) / A * 0.7 - (j < 4 ? 0.9 : 0); if (e < 1.05 && h2(ka + kb, 3, s) > 0.25) t -= 1.7; else if (e < 2.3 && dy - dx > 0) t += 0.9; if (h2(i, j, s + 2) > 0.988) t -= 1.1; const bo = (1 - q) * mm; if (bo < 1.15) t = 0; else if (bo < 2.6 && Y - X > 0.35) t += 0.9; let c = R[cl(Math.round(t), 0, 6)];
      if (M && bo >= 0.8) { const m = musgo(i, j, s, mus); if (m !== null) c = M[cl(Math.round(Y * 1.9 - 0.1 - X * 0.8 + m * 1.35), 0, 3)]; else if (musgo(i, j + 2, s, mus) !== null) c = R[cl(Math.round(t - 1.7), 0, 6)]; } p.set(cx + i, y0 - j, c); }
  };
  // o papel pronto vira figura para a placa de vídeo, sem borrar os pontos
  const dado = (d, W, H) => { const t = new THREE.DataTexture(d, W, H, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true; return t; };
  Object.assign(Traco, { Tela, rn, h2, vn2, folhaT, fronde, musgo, pedra, dado });
}
