'use strict';
// ============================================================
// terreno.js — o chão do seu jeito (3.54): água, canteiros de flores e pisos novos, todos pintados com o dedo em Arrumar
//   Tudo mora no mesmo desenho do chão (Sitio.CH, meio metro por casa), do 6 em diante, e em um segundo desenho com o detalhe de cada casa (Sitio.CB, guardado em S.lay.cb):
//     piso      detalhe = a cor (PISOC), 0 é a de sempre. Vale também para calçada, tijolinho e madeira
//     água      detalhe = para onde corre (0 parada, 1 a 8 em volta, de 45 em 45 graus) + 9 * margem (MARG)
//     passarela detalhe = 1 se atravessa de cima para baixo, + 2 se a casa é a beirada em terra
//     canteiro  detalhe = flor (FLORC) + 13 * borda (BORDC)
//   Não mude a ordem de nenhuma destas listas: o salvamento guarda a posição.
//   A água também tem um terceiro desenho, Sitio.AG (S.lay.ag): 0 marcada no chão, 1 cavada, 2 com água. Quem cuida disso é js/lago.js
// O desenho: uma folha de cobertura (uC2), uma do que é cada casa (uId) e uma da água (uAg). Sem nada novo na fazenda, vale o material de antes, intocado.
// ============================================================
Object.assign(CHAOS, {
  6: { nm: 'Areia', p: 14.9, c: '#e6cd96' }, 7: { nm: 'Laje no gramado', p: 26.9, c: '#c9c4b8' }, 8: { nm: 'Espinha de peixe', p: 44.9, c: '#b8604a' }, 9: { nm: 'Passarela', p: 59.9, c: '#a97748' }, 10: { nm: 'Água', p: 39.9, c: '#3f9fc8' },
  11: { nm: 'Cascalho', p: 19.9, c: '#b9b1a2' }, 12: { nm: 'Caco de pedra', p: 36.9, c: '#a9a294' }, 13: { nm: 'Ladrilho', p: 64.9, c: '#5f8fc4' }, 14: { nm: 'Deque', p: 52.9, c: '#a87646' }, 15: { nm: 'Canteiro', p: 29.9, c: '#6a4630' },
});
Object.assign(TRECHO.chao, { 5: 0, 6: 0, 7: [M6(0, 1), 3], 8: [M6(0, 0, 0, 0, 5), 4], 9: [M6(1, 0, 3, 6), 2], 10: [M6(0, 1), 4], 11: [M6(0, 1), 5], 12: [M6(0, 1), 2], 13: [M6(0, 0, 0, 0, 3), 2], 14: [M6(0, 0, 2, 4), 3], 15: 0 });
// as cores de piso: a primeira é a de cada um
const PISOC = [null, ['Creme', 0xe8dcc2], ['Cinza', 0xb9bdbf], ['Grafite', 0x646a78], ['Terracota', 0xc4694a], ['Vermelho', 0xb0403a], ['Rosa', 0xe0a0aa], ['Areia', 0xdcbf8a], ['Amarelo', 0xe6bf58], ['Verde', 0x7fae6a], ['Musgo', 0x647f50], ['Turquesa', 0x5fb3ac], ['Azul', 0x5f8fc4], ['Lilás', 0xa08cc8], ['Marrom', 0x8a5f3e], ['Branco', 0xf2eee4]];
const MARG = ['Capim', 'Pedra', 'Areia'], BORDC = ['Sem borda', 'Pedra', 'Tijolo', 'Madeira'];
const FLORC = ['Do campo', 'Margarida', 'Rosa', 'Tulipa', 'Lavanda', 'Girassol', 'Hortênsia', 'Amor-perfeito', 'Gérbera', 'Onze-horas', 'Copo-de-leite', 'Dália', 'Samambaia'];
Object.assign(Sitio, { CB: new Uint8Array(CW * CHH), AG: new Uint8Array(CW * CHH) });
const Terreno = {
  PIN: new Set([1, 2, 3, 4, 6, 7, 8, 11, 12, 13, 14]), // o que é piso
  LET: 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ', wl: 0, on: false,
  // ---------- guardar e abrir ----------
  enc(A) { let o = '', i = 0; while (i < A.length) { let n = 1; while (i + n < A.length && A[i + n] === A[i]) n++; o += this.LET[A[i]] + (n > 1 ? n : ''); i += n; } return o; },
  dec(t, A) { if (Array.isArray(t)) t = t.join(''); A.fill(0); if (typeof t !== 'string') return; let i = 0; for (const m of t.matchAll(/([a-zA-Z])(\d*)/g)) { const n = +m[2] || 1; A.fill(this.LET.indexOf(m[1]), i, i + n); i += n; if (i >= A.length) break; } },
  pele: c => c === 5 ? 0 : c, // 5 é “aqui é só capim” (js/piso.js)
  guarda(L) { this.limpa(); for (const [k, A] of [['cb', Sitio.CB], ['ag', Sitio.AG]]) if (this.on && A.some(Boolean)) L[k] = Sitio.corta(this.enc(A)); else delete L[k]; },
  max: c => c === 15 ? 51 : c === 10 ? 26 : c === 9 ? 3 : c === 2 || c === 3 || c === 4 || c > 5 ? 15 : 0,
  // tira o detalhe que não combina com a casa: fazenda antiga, código mexido ou piso que saiu
  limpa() { const { CH, CB, AG } = Sitio; let n = 0; for (let i = 0; i < CH.length; i++) { const c = CH[i]; if (c > 5) n = 1; if (CB[i] && CB[i] > this.max(c)) CB[i] = 0; if (AG[i] && c !== 10 && c !== 9) AG[i] = 0; if (AG[i] > 2) AG[i] = 2; if (CB[i]) n = 1; } this.on = !!n; },
  // ---------- perguntas ----------
  casa(x, z) { const i = Math.floor((x - FZ.x0) * 2), j = Math.floor((z - FZ.z0) * 2); return i < 0 || j < 0 || i >= CW || j >= CHH ? -1 : j * CW + i; },
  // aqui tem água de verdade? É o que a colisão, a pesca e os bichos perguntam
  agua(x, z) { if (!this.on || x > 40) return false; const o = this.casa(x, z); return o >= 0 && Sitio.CH[o] === 10 && (Sitio.AG[o] === 2 || mode === 'obra'); }, // em Arrumar já vale o que está desenhado: é assim que se vê quem ficou sem caminho
  // buraco aberto, com ou sem água: ninguém anda por cima
  buraco(x, z) { if (!this.on || x > 40 || Lago.eu) return false; const o = this.casa(x, z); return o >= 0 && Sitio.CH[o] === 10 && Sitio.AG[o] > 0; }, // Lago.eu: quem está cavando fica dentro dele
  // quantos metros até a beira, de dentro da água: 0 fora dela
  fundo(x, z) { const f = this.sd; if (!f || !this.agua(x, z)) return 0; const i = Math.round((x - FZ.x0) * 4 - 0.5) - f.a, j = Math.round((z - FZ.z0) * 4 - 0.5) - f.b; return i < 0 || j < 0 || i >= f.w || j >= f.h ? 0 : Math.max(0, f.D[j * f.w + i] / 4); },
  molhada: c => c === 10 || c === 9,
  // para quem procura lugar livre: metro com água, com buraco ou com passarela está ocupado
  enche(O) { const CH = Sitio.CH; for (let j = 0; j < FZ.h * 2; j++) for (let i = 0; i < CW; i++) { const c = CH[j * CW + i]; if (c === 10 || c === 9) O[(j >> 1) * FZ.w + (i >> 1)] = 1; } },
  // ---------- as folhas do desenho ----------
  cria() { const W = this.W = CW * 2, H = this.H = (CHH + SOBRA) * 2, t = (k, fil) => { const b = this['b' + k] = new Uint8Array(W * H * 4), x = this['t' + k] = new THREE.DataTexture(b, W, H, THREE.RGBAFormat); x.magFilter = x.minFilter = fil; return x; }; t('c', THREE.LinearFilter); t('g', THREE.LinearFilter); t('i', THREE.NearestFilter); this.A = new Float32Array(W * H); this.B = new Float32Array(W * H); this.K = new Uint8Array(CW * (CHH + SOBRA)); this.uf = { value: 0 }; this.up = { value: 0 }; },
  // borra uma cobertura, do mesmo jeito que o chão de sempre
  borra(x0, y0, x1, y1, n) { const { A, B, W } = this; for (let r = 0; r < n; r++) { for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) { const o = j * W + i; B[o] = (A[i > x0 ? o - 1 : o] + A[o] + A[i < x1 - 1 ? o + 1 : o]) / 3; } for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) { const o = j * W + i; A[o] = (B[j > y0 ? o - W : o] + B[o] + B[j < y1 - 1 ? o + W : o]) / 3; } } },
  // distância até a beira, em quartos de metro: positiva dentro. dentro(i, j) recebe casas de meio metro
  dist(x0, y0, x1, y1, dentro) {
    const w = x1 - x0, h = y1 - y0, D = new Float32Array(w * h), N = new Uint8Array(w * h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) N[j * w + i] = dentro((i + x0) >> 1, (j + y0) >> 1) ? 1 : 0;
    const E = new Float32Array(w * h), F = v => { for (let k = 0; k < E.length; k++) E[k] = N[k] === v ? 99 : 0; const p = (k, q, c) => { if (E[q] + c < E[k]) E[k] = E[q] + c; }, d = 1.4142; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = j * w + i; if (i) p(k, k - 1, 1); if (j) { p(k, k - w, 1); if (i) p(k, k - w - 1, d); if (i < w - 1) p(k, k - w + 1, d); } } for (let j = h - 1; j >= 0; j--) for (let i = w - 1; i >= 0; i--) { const k = j * w + i; if (i < w - 1) p(k, k + 1, 1); if (j < h - 1) { p(k, k + w, 1); if (i) p(k, k + w - 1, d); if (i < w - 1) p(k, k + w + 1, d); } } };
    F(1); for (let k = 0; k < D.length; k++) if (N[k]) D[k] = E[k] - 0.5; F(0); for (let k = 0; k < D.length; k++) if (!N[k]) D[k] = 0.5 - E[k];
    for (let r = 0; r < 3; r++) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = j * w + i; E[k] = (D[i ? k - 1 : k] + D[k] + D[i < w - 1 ? k + 1 : k]) / 3; } for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = j * w + i; D[k] = (E[j ? k - w : k] + E[k] + E[j < h - 1 ? k + w : k]) / 3; } } return { a: x0, b: y0, w, h, D };
  },
  // T: o tipo visível em cada casa, já calculado por Sitio.pinta. so: só a água mudou de etapa (cavar, encher), e o resto fica como está
  pinta(T, ci, cj, so) {
    if (!this.on) { if (this.liga0) { this.liga0 = 0; this.sd = this.jan = null; this.mostra(); } return; } if (!this.bc) this.cria(); const { A, W, H, K, bc, bg, bi } = this, HH = CHH + SOBRA, CB = Sitio.CB, AG = Sitio.AG, pv = mode === 'obra' || !!Sitio.tudo; this.liga0 = 1; let nn = 0, nb = 0, np = 0, na = 0, nm = 0, a0 = 1e9, b0 = 1e9, a1 = -1, b1 = -1;
    const base = o => o >= CH0 ? (CHH - 1) * CW + o % CW : o, CH0 = CW * CHH; if (!so) bi.fill(0); for (let j = cj; j < HH; j++) for (let i = ci; i < CW; i++) { const o = j * CW + i, v = T[o], b = base(o); K[o] = 0; if (!v || (so && v !== 10 && v !== 9)) continue; const cb = Sitio.CH[b] === v ? CB[b] : 0; if (v > 5 && v !== 10 && v !== 15 && v !== 9) nn = 1; if (v === 15) nb = 1; if (v === 9) np = 1; let q = 0; if (v === 10 || (v === 9 && !(cb & 2))) { q = pv ? 3 : AG[b] + 1; K[o] = q; if (i < a0) a0 = i; if (i > a1) a1 = i; if (j < b0) b0 = j; if (j > b1) b1 = j; na = 1; if (q === 1) nm = 1; }
      for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { const k = ((j * 2 + y) * W + i * 2 + x) * 4; if (q === 1 && v === 10) { bi[k] = 0; continue; } /* só marcada: ainda é capim */ bi[k] = v; if (v === 15) { bi[k + 1] = cb % 13; bi[k + 2] = (cb / 13) | 0; } else if (v === 10) { bi[k + 1] = cb % 9; bi[k + 2] = (cb / 9) | 0; } else bi[k + 1] = cb; } }
    // coberturas: piso novo, canteiro e passarela
    const wi = ci * 2, hj = cj * 2, cob = (n, k, f) => { if (!n) { for (let q = k; q < bc.length; q += 4) bc[q] = 0; return; } for (let j = hj; j < H; j++) for (let i = wi; i < W; i++) A[j * W + i] = f(T[(j >> 1) * CW + (i >> 1)]) ? 1 : 0; this.borra(wi, hj, W, H, 2); for (let j = hj; j < H; j++) for (let i = wi; i < W; i++) bc[(j * W + i) * 4 + k] = A[j * W + i] * 255 + 0.5; };
    if (!so) { cob(nn, 0, v => v > 5 && v !== 10 && v !== 9 && v !== 15); cob(nb, 1, v => v === 15); cob(np, 3, v => v === 9); }
    // a água: distância até a beira, o que está seco e para onde corre
    for (let q = 2; q < bc.length; q += 4) bc[q] = 0; for (let q = 0; q < bg.length; q += 4) { bg[q] = bg[q + 1] = 128; bg[q + 2] = bg[q + 3] = 0; } this.sd = null; this.jan = null;
    if (na) {
      const x0 = Math.max(0, a0 * 2 - 10), y0 = Math.max(0, b0 * 2 - 10), x1 = Math.min(W, a1 * 2 + 12), y1 = Math.min(H, b1 * 2 + 12), cas = (i, j) => K[j * CW + i], s = this.sd = this.dist(x0, y0, x1, y1, (i, j) => cas(i, j) > 1), por = (D, buf, c) => { for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) buf[((j + y0) * W + i + x0) * 4 + c] = clamp(Math.round(128 + D[j * s.w + i] * 16), 1, 255); }; por(s.D, bc, 2); if (nm) por(this.dist(x0, y0, x1, y1, (i, j) => cas(i, j) === 1).D, bg, 3);
      for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) A[j * W + i] = cas(i >> 1, j >> 1) === 2 ? 1 : 0; this.borra(x0, y0, x1, y1, 1); for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) bg[(j * W + i) * 4 + 2] = A[j * W + i] * 255;
      for (const [c, f] of [[0, Math.cos], [1, Math.sin]]) { for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) { const o = base((j >> 1) * CW + (i >> 1)), d = Sitio.CH[o] === 10 ? CB[o] % 9 : 0; A[j * W + i] = d ? f((d - 1) * Math.PI / 4) : 0; } this.borra(x0, y0, x1, y1, 2); for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) bg[(j * W + i) * 4 + c] = 128 + A[j * W + i] * 126; }
      // a margem de cada trecho, espalhada em volta: é ela que diz se a beira é de capim, pedra ou areia
      { const Q = this.Q || (this.Q = new Uint8Array(W * H)), R = this.R || (this.R = new Uint8Array(W * H)); for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) { const o = base((j >> 1) * CW + (i >> 1)); Q[j * W + i] = cas(i >> 1, j >> 1) && Sitio.CH[o] === 10 ? 1 + ((CB[o] / 9) | 0) : 0; } for (let r = 0; r < 6; r++) { for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) { const o = j * W + i; R[o] = Q[o] || (i > x0 && Q[o - 1]) || (i < x1 - 1 && Q[o + 1]) || (j > y0 && Q[o - W]) || (j < y1 - 1 && Q[o + W]) || 0; } for (let j = y0; j < y1; j++) Q.set(R.subarray(j * W + x0, j * W + x1), j * W + x0); } for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) bi[(j * W + i) * 4 + 3] = Q[j * W + i]; }
      this.jan = [FZ.x0 + x0 / 4, FZ.z0 + y0 / 4, FZ.x0 + x1 / 4, FZ.z0 + y1 / 4]; let mx = 0; for (const v of s.D) if (v > mx) mx = v; this.mx = mx / 4;
    }
    this.up.value = pv ? 1 : 0; this.tc.needsUpdate = this.tg.needsUpdate = this.ti.needsUpdate = true; this.mostra();
  },
  // liga o material novo só em fazenda que usa alguma coisa daqui, e põe o plano da água no lugar
  mostra() {
    const p = Sitio.plano; if (!p) return; if (this.on && !this.m) this.material(); if (!this.m0) this.m0 = p.material; p.material = this.on && this.m ? this.m : this.m0; const j = this.on && this.jan; if (!j) { if (this.pl) this.pl.visible = false; return; }
    if (!this.pl) { this.pl = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), this.ma); this.pl.rotation.x = -Math.PI / 2; this.pl.renderOrder = 1; this.pl.matrixAutoUpdate = false; this.pl.frustumCulled = true; scene.add(this.pl); } this.pl.visible = true; this.pl.position.set((j[0] + j[2]) / 2, 0.013, (j[1] + j[3]) / 2); this.pl.scale.set(j[2] - j[0], j[3] - j[1], 1); this.pl.updateMatrix(); this.pl.updateMatrixWorld(true);
  },
};
