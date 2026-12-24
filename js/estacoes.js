'use strict';
// ============================================================
// estacoes.js — primavera, verão, outono e inverno: cores, luz, neblina, plantações e peixes de cada época
// Cada estação dura 10 dias. Nada precisa ser guardado: a estação sai do número do dia.
// ============================================================
IC.flor = icPx(['....xxxx....', '...xxxxxx...', '..xxxxxxxx..', 'xxxxx..xxxxx', 'xxxx....xxxx', 'xxxx....xxxx', 'xxxxx..xxxxx', '..xxxxxxxx..', '...xxxxxx...', '....xxxx....', '............', '............']);
IC.folha = icPx(['.........xxx', '.....xxxxxxx', '...xxxxxxxx.', '..xxxxxx.xx.', '.xxxxxx.xxx.', '.xxxxx.xxxx.', '.xxxx.xxxxx.', '.xxx.xxxxx..', '..x.xxxxx...', '..xx.xxx....', '.xx.........', 'xx..........']);
IC.floco = icPx(['.....xx.....', '..x..xx..x..', '...x.xx.x...', '....xxxx....', '.x...xx...x.', 'xxxxxxxxxxxx', 'xxxxxxxxxxxx', '.x...xx...x.', '....xxxx....', '...x.xx.x...', '..x..xx..x..', '.....xx.....']);
IC.museu = icPx(['.....xx.....', '...xxxxxx...', '.xxxxxxxxxx.', 'xxxxxxxxxxxx', '............', '.xx..xx..xx.', '.xx..xx..xx.', '.xx..xx..xx.', '.xx..xx..xx.', '............', 'xxxxxxxxxxxx', 'xxxxxxxxxxxx']);
IC.picole = icPx(['...xxxxxx...', '..xxxxxxxx..', '..x.xxxx.x..', '..x.xxxx.x..', '..x.xxxx.x..', '..x.xxxx.x..', '..xxxxxxxx..', '..xxxxxxxx..', '.....xx.....', '.....xx.....', '.....xx.....', '............']);
const ESTS = [
  { nm: 'Primavera', ic: 'flor', c: '#e0567e', boas: ['cenoura', 'morango', 'girassol'], so: 'rosa', ch: 0.2, t: 'O vale floresceu', x: 'Os ipês soltam pétalas e as borboletas voltaram.', fala: ['A praça está cheia de flor.', 'Adoro o cheiro de primavera.'] },
  { nm: 'Verão', ic: 'picole', c: '#e08a1e', boas: ['milho', 'tomate', 'acai'], so: 'melancia', ch: 0.4, t: 'O sol chegou forte', x: 'Chove mais, e as plantas agradecem.', fala: ['Que calor! Bora para o rio.', 'Hoje pede uma melancia gelada.'] },
  { nm: 'Outono', ic: 'folha', c: '#c8601a', boas: ['abobora', 'uva', 'cana'], so: 'mandioca', ch: 0.18, t: 'As folhas viraram ouro', x: 'O mato dourou e o vento ficou mais fresco.', fala: ['Olha a cor dessas árvores.', 'Outono é tempo de fartura.'] },
  { nm: 'Inverno', ic: 'floco', c: '#3f86c9', boas: ['trigo', 'cafe', 'cacau'], so: 'couve', ch: 0.14, t: 'O frio desceu a serra', x: 'As manhãs têm neblina. Bom para café e fogão aceso.', fala: ['Que friozinho bom.', 'De manhã a neblina cobre tudo.'] }];
const Est = {
  DIAS: 10, alvo: [0, 0, 0, 0],
  n(d) { return S ? Math.floor(((d || S.day) - 1) / this.DIAS) % 4 : 0; }, dia(d) { return ((d || S.day) - 1) % this.DIAS + 1; }, falta() { return this.DIAS - this.dia() + 1; }, e(d) { return ESTS[this.n(d)]; },
  boa(id) { return ESTS[this.n()].boas.includes(id); },
  planta(c) { return S.lv >= c.lv && (c.es === undefined || c.es === this.n()); },
  sementes() { return CROPS.filter(c => this.planta(c)); },
  melhor() { let b = CROPS[0]; for (const c of CROPS) if (c.es === undefined && S.lv >= c.lv) b = c; return b; },
  // a plantação da época vale sempre um pouco mais que a sua melhor semente
  ajusta() { const b = this.melhor(), q = n => n < 100 ? Math.round(n) : Math.round(n / 5) * 5; for (const c of CROPS) if (c.es !== undefined) { c.c = q(b.c * 1.25); c.t = Math.round(b.t * 1.2); c.v = q(b.v * 1.32); c.xp = Math.round(b.xp * 1.2); ITEMS[c.id].v = c.v; ITEMS[c.id].xp = c.xp; } if (!this.planta(CROP[S.sel] || CROPS[0])) S.sel = b.id; },
  // ---------- aparência ----------
  passo(dt, ja) { const n = this.n(), w = U.est.value, k = ja ? 1 : Math.min(1, dt * 0.6); ['x', 'y', 'z', 'w'].forEach((e, i) => { const a = i === n ? 1 : 0; w[e] = Math.abs(a - w[e]) < 0.004 ? a : w[e] + (a - w[e]) * k; }); const h = S.time, m = smooth(4.2, 5.6, h) * (1 - smooth(7.8, 10.2, h)), q = (n === 3 ? 0.95 * m + 0.1 : n === 2 ? 0.42 * m : 0) * (1 - U.night.value * 0.45) + (n === 3 ? S.rain * 0.3 : 0); U.nevoa.value += (q - U.nevoa.value) * (ja ? 1 : Math.min(1, dt * 0.8)); },
  luz(sol, ceu) { const w = U.est.value; if (w.z > 0.01) sol.color.lerp(_ca.set(0xffb066), 0.2 * w.z); if (w.w > 0.01) { sol.color.lerp(_ca.set(0xd8e6ff), 0.34 * w.w); sol.intensity *= 1 - 0.12 * w.w; ceu.color.lerp(_ca.set(0xcfe0ff), 0.3 * w.w); } if (w.y > 0.01) sol.intensity *= 1 + 0.05 * w.y; },
  folhaCor() { return pick([[0xffb3d1, 0xffffff, 0xa8cf5a], [0xa8cf5a, 0xb8dc6a], [0xe8842a, 0xd9601f, 0xf0b03a, 0xc8481e], [0xa8b890, 0xc8d2b8]][this.n()]); },
  mapa(k) { return [[[112, 172, 70], [126, 186, 78], [142, 200, 88]], [[118, 172, 56], [134, 186, 62], [152, 200, 72]], [[168, 160, 62], [186, 176, 70], [204, 190, 84]], [[118, 158, 104], [134, 172, 120], [152, 186, 138]]][this.n()][k]; },
  // ---------- virada da estação ----------
  cartao() { const e = this.e(), P2 = PEIXES.find(p => p.es === this.n()); return `<div class="day unb estc e${this.n()}"><small>${e.nm} no vale</small><div class="esi">${svg(e.ic)}</div><h2>${e.t}</h2><p>${e.x}</p><div class="esb"><div><small>Crescem mais rápido e valem mais</small><span>${e.boas.map(k => `<i>${img('i:' + k)}${CROP[k].nm}</i>`).join('')}</span></div><div><small>Só nesta estação</small><span><i>${img('i:' + e.so)}${CROP[e.so].nm}</i>${P2 ? `<i><img alt="" src="${fotoPeixe(P2.id, !(S.alb || {})[P2.id])}">${P2.nm}</i>` : ''}</span></div></div><button class="btn go" data-s="x">Aproveitar</button></div>`; },
  vira() { MapV.base = null; Field.dirty = true; this.ajusta(); if (S.lv >= 2) sheet(this.cartao(), { keep: 1, c: 'esx' }); },
};
Ev.on('day', () => { S.rainNext = S.rain2 === undefined ? Math.random() < ESTS[Est.n(S.day + 1)].ch : !!S.rain2; S.rain2 = Math.random() < ESTS[Est.n(S.day + 2)].ch; Est.ajusta(); if (Est.dia() === 1) Est.vira(); });
Ev.on('level', () => Est.ajusta());

// ---------- colheitas da época ----------
model('i_rosa', g => { for (const [x, z, h, c] of [[-0.14, 0.02, 0.5, 0xdc3343], [0.14, 0, 0.56, 0xf0629a], [0, 0.12, 0.44, 0xffb3d1]]) { g.c(0.025, 0.03, h, x * 0.7, 0, z, 0x3f8a36, { seg: 6 }); g.put(gBlob(2, 3, 0.35), [shade(c, 0.72), c], x, h + 0.08, z, { sx: 0.15, sy: 0.14, sz: 0.15 }); g.tor(0.07, 0.03, x, h + 0.17, z, shade(c, 1.14), { rx: Math.PI / 2 }); g.b(0.14, 0.04, 0.08, x * 0.7 + 0.08, h * 0.45, z + 0.03, 0x5fae42, { r: 0, rz: 0.4 }); } g.b(0.26, 0.12, 0.2, 0, 0.08, 0.04, 0xfff3dc, { r: 0.04 }); });
model('i_melancia', g => { const casca = (x, y) => Math.abs(Math.sin(x * 15)) > 0.62 ? 0x1d6a30 : 0x5fb95c; g.put(gBlob(3, 1, 0), casca, -0.12, 0.27, -0.12, { sx: 0.38, sy: 0.27, sz: 0.27 }); g.push(0.2, 0.02, 0.22, -0.35); g.put(gExtrude('fatia', [[-0.3, 0.3], [0.3, 0.3], [0.2, 0.09], [0, 0], [-0.2, 0.09]], 0.14), 0x3fa04a, 0, 0, 0); g.put(gExtrude('fatia2', [[-0.25, 0.32], [0.25, 0.32], [0.16, 0.13], [0, 0.06], [-0.16, 0.13]], 0.16), 0xf0405a, 0, 0, 0); for (const [x, y] of [[-0.1, 0.22], [0.06, 0.16], [0.13, 0.26], [-0.01, 0.27]]) g.b(0.03, 0.045, 0.19, x, y, 0, 0x2b1a1a, { r: 0 }); g.pop(); });
model('i_mandioca', g => { for (const [x, z, r, l] of [[-0.12, 0.08, 0.3, 0.72], [0.1, -0.02, -0.2, 0.8], [0.02, 0.16, 0.05, 0.62]]) { g.push(x, 0.12, z, r); g.c(0.05, 0.11, l * 0.55, l * 0.2, 0, 0, [0x7a4a2c, 0x9a6238], { axis: 'x', seg: 9 }); g.c(0.11, 0.09, l * 0.5, -l * 0.28, 0, 0, [0x8a5632, 0xa86e42], { axis: 'x', seg: 9 }); g.c(0.085, 0.085, 0.03, -l * 0.54, 0, 0, 0xfff6e4, { axis: 'x', seg: 9 }); g.pop(); } });
model('i_couve', g => { for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + 0.2; g.put(gBlob(2, 1, 0), [0x2f7a34, 0x86cc58], Math.cos(a) * 0.3, 0.19, Math.sin(a) * 0.26, { sx: 0.15, sy: 0.2, sz: 0.07, ry: -a + Math.PI / 2, rx: 0.4 }); } g.put(gBlob(2, 1, 0), 0xe9dfc4, 0, 0.32, 0, { sx: 0.32, sy: 0.24, sz: 0.28 }); const r = mulberry32(8); for (let i = 0; i < 26; i++) { const u = i / 26, a = i * 2.4, d = Math.sqrt(u) * 0.3; g.blob(0.1, Math.cos(a) * d, 0.32 + Math.sqrt(Math.max(0, 0.1 - d * d)) * 0.82, Math.sin(a) * d * 0.9, i % 3 ? [0xe9dfc4, 0xfffdf4] : [0xdccfae, 0xf6eed8], { det: 1, seed: i % 5, amp: 0.3 }); } });

// ---------- quarteirão novo ----------
model('museu', g => {
  const T = 0xc8694a, W = 0xfff6e4, W2 = 0xeadfc6; g.b(8.6, 0.24, 6, 0, 0, 0, PAL.stoneD, { r: 0.05 }); g.b(8, 3.5, 5, 0, 0.22, -0.3, [shade(T, 0.86), T], { r: 0.06 }); g.b(8.2, 0.5, 5.2, 0, 0.22, -0.3, W2, { r: 0.04 }); g.b(8.3, 0.3, 5.3, 0, 3.7, -0.3, W, { r: 0.04 });
  g.b(5, 0.28, 1.5, 0, 0.0, 2.6, PAL.stone, { r: 0.03 }); g.b(5.4, 0.14, 1.9, 0, 0, 2.7, PAL.stoneD, { r: 0.03 }); // escada e pórtico
  for (const x of [-2.1, -0.95, 0.95, 2.1]) { g.b(0.52, 0.16, 0.52, x, 0.28, 2.66, W2, { r: 0.02 }); g.c(0.18, 0.22, 2.7, x, 0.42, 2.66, [W2, W], { seg: 12 }); g.b(0.52, 0.18, 0.52, x, 3.1, 2.66, W, { r: 0.02 }); }
  g.b(5.1, 0.74, 1, 0, 3.26, 2.5, W, { r: 0.03 }); g.put(gExtrude('frontao', [[-2.75, 0], [2.75, 0], [0, 1.15]], 0.95), [W2, W], 0, 4.0, 2.5, {}); g.put(gExtrude('frontao2', [[-2.05, 0], [2.05, 0], [0, 0.82]], 0.06), 0xe3a08a, 0, 4.12, 2.99, {}); g.c(0.24, 0.24, 0.08, 0, 4.42, 3.04, PAL.gold, { axis: 'z', seg: 14 }); // frontão
  g.b(7.9, 0.2, 4.9, 0, 3.98, -0.3, 0x8f8a80, { r: 0.02 }); for (const s of [-1, 1]) g.b(0.26, 0.36, 5.2, s * 4.02, 3.98, -0.3, W, { r: 0.02 }); g.b(8.3, 0.36, 0.26, 0, 3.98, -2.8, W, { r: 0.02 }); g.b(2.2, 0.34, 1.6, 0, 4.12, -0.9, 0x9fd3ea, { r: 0.05, glow: 0.7 }); // claraboia
  door(g, 0, 0.28, 2.2, 1.3, 2.1, 0x2f7a5a, W); for (const x of [-3.2, 3.2]) { win(g, x, 1.35, 2.2, 0.8, 1.4, W); g.b(1.2, 0.2, 0.3, x, 1.02, 2.28, W2, { r: 0.02 }); } for (const x of [-3.35, 3.35]) { g.c(0.3, 0.22, 0.4, x, 0.02, 3.1, [0xb8562f, 0xd9764a], { seg: 12 }); g.blob(0.36, x, 0.7, 3.1, [0x3f8f3f, 0x8bc95c], { det: 1, amp: 0.3, sway: 0.3 }); } g.ao(0.8, 0.82);
});
model('largo', g => { const C = [0xe5533f, 0xffcf2e, 0x2f86d8, 0x35a65c, 0xf0629a, 0xf6efe0], X = 5, N = -2.9, V = 4.9; // postes e bandeirinhas do largo da feira
  for (const [x, z] of [[-X, N], [X, N], [-X, V], [X, V]]) { g.b(0.3, 0.2, 0.3, x, 0, z, PAL.stoneD, { r: 0.02 }); g.b(0.13, 3.5, 0.13, x, 0.1, z, PAL.white, { r: 0 }); g.s(0.14, x, 3.7, z, PAL.gold, { det: 1 }); }
  const vara = (a, b, s) => { const n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.42); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, x = lerp(a[0], b[0], t), z = lerp(a[1], b[1], t), y = 3.45 - Math.sin(t * Math.PI) * s; g.b(0.44, 0.03, 0.03, x, y, z, 0xf4efe4, { r: 0, ry: -Math.atan2(b[1] - a[1], b[0] - a[0]) }); g.put(gExtrude('bnd', [[-0.13, 0], [0.13, 0], [0.13, -0.34], [0, -0.22], [-0.13, -0.34]], 0.04), C[i % 6], x, y, z + 0.02, { sway: PANO }); } }; vara([-X, N], [X, N], 0.5); vara([-X, V], [X, V], 0.62);
  for (const [x, z, k] of [[-4.6, 3.6, 0], [4.5, 3.5, 1]]) { g.b(0.6, 0.42, 0.6, x, 0, z, PAL.woodL, { r: 0.02 }); for (const y of [0.06, 0.26]) g.b(0.62, 0.07, 0.62, x, y, z, PAL.wood, { r: 0 }); for (let i = 0; i < 4; i++) g.s(0.13, x - 0.14 + (i % 2) * 0.28, 0.48, z - 0.14 + (i >> 1) * 0.28, [[0xe5533f, 0xf6bf36], [0x5fae42, 0xef8420]][k][i % 2], { det: 1 }); } });
