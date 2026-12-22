'use strict';
// ============================================================
// chars.js — pessoas, roupas, veículos montados e miniaturas
// ============================================================
const TOPS = {
  xadrez: { c: 0xd9483b, p: 'xadrez', k: 0x9c2c26 }, xadrezAzul: { c: 0x4a8fd6, p: 'xadrez', k: 0x2c5f9c }, basica: { c: 0xffffff }, basicaVerde: { c: 0x63b559 }, macacao: { c: 0xf6bf36, p: 'macacao', k: 0x3f6db8 }, florida: { c: 0xff7f8f, p: 'florida', k: 0xffe27a }, jaqueta: { c: 0x6b3f28, p: 'jaqueta', k: 0xffffff }, colete: { c: 0xf5efe0, p: 'colete', k: 0xff8a2f }, terno: { c: 0x2c3348, p: 'terno', k: 0xffffff }, dourado: { c: 0xf0b429, p: 'terno', k: 0xffffff },
};
const BOTS = { jeans: 0x3f6db8, bege: 0xd2b48a, preta: 0x34363f, vermelha: 0xb93a36, social: 0x2c3348 };
const SHOES = { botina: 0x7a4a2c, galocha: 0xf6bf36, tenis: 0xffffff, texana: 0xa65a2c };
function legGeo(w, s) { const g = new Geo(), c = BOTS[w.bottom] || BOTS.jeans; const sh = SHOES[w.shoes], hi = w.shoes === 'galocha' || w.shoes === 'texana'; g.b(0.17, 0.32, 0.19, 0, -0.34, 0, c, { r: 0.045 }); g.b(0.185, hi ? 0.2 : 0.11, 0.2, 0, -0.38, 0, sh, { r: 0.04 }); g.b(0.18, 0.09, 0.28, 0, -0.4, 0.045, sh, { r: 0.04 }); if (w.shoes === 'tenis') g.b(0.185, 0.03, 0.29, 0, -0.4, 0.045, 0xe5533f, { r: 0 }); if (w.shoes === 'texana') g.b(0.19, 0.03, 0.205, 0, -0.21, 0, 0xf0c46a, { r: 0 }); return g.build(); }
function armGeo(w, look, side) { const g = new Geo(), T = TOPS[w.top] || TOPS.basica, long = ['jaqueta', 'terno', 'dourado', 'xadrez', 'xadrezAzul', 'colete'].includes(w.top), sk = SKINS[look.skin]; g.b(0.13, long ? 0.27 : 0.15, 0.15, 0, long ? -0.26 : -0.14, 0, T.c, { r: 0.045 }); if (!long) g.b(0.11, 0.2, 0.12, 0, -0.28, 0, sk, { r: 0.04 }); g.s(0.072, 0, -0.3, 0, sk, { det: 1 }); if (T.p === 'xadrez') for (const y of [-0.08, -0.18]) g.b(0.135, 0.025, 0.155, 0, y, 0, T.k, { r: 0 }); return g.build(); }
function torsoGeo(w, look) {
  const g = new Geo(), T = TOPS[w.top] || TOPS.basica, sk = SKINS[look.skin]; g.b(0.42, 0.42, 0.27, 0, 0, 0, T.c, { r: 0.09, seg: 2 }); g.b(0.4, 0.08, 0.26, 0, -0.02, 0, BOTS[w.bottom], { r: 0.03 }); g.b(0.14, 0.08, 0.13, 0, 0.39, 0, sk, { r: 0.03 });
  if (T.p === 'xadrez') { for (const y of [0.1, 0.22, 0.34]) g.b(0.43, 0.028, 0.282, 0, y, 0, T.k, { r: 0 }); for (const x of [-0.12, 0, 0.12]) g.b(0.028, 0.36, 0.28, x, 0.05, 0, T.k, { r: 0 }); g.b(0.03, 0.36, 0.01, 0, 0.05, 0.142, 0xfff3dc, { r: 0 }); }
  if (T.p === 'macacao') { g.b(0.43, 0.2, 0.285, 0, -0.02, 0, T.k, { r: 0.05 }); g.b(0.26, 0.17, 0.02, 0, 0.15, 0.135, T.k, { r: 0 }); for (const s of [-1, 1]) { g.b(0.05, 0.3, 0.285, s * 0.12, 0.13, 0, T.k, { r: 0.01 }); g.s(0.018, s * 0.12, 0.3, 0.147, 0xffe27a, { det: 1 }); } }
  if (T.p === 'florida') { const r = mulberry32(4); for (let i = 0; i < 16; i++) { const f = i % 2 ? 1 : -1; g.s(0.03, (r() - 0.5) * 0.34, 0.06 + r() * 0.3, f * 0.136, i % 3 ? T.k : 0x7ed0c0, { det: 1, sz: 0.3 }); } }
  if (T.p === 'jaqueta' || T.p === 'terno') { g.b(0.13, 0.3, 0.012, 0, 0.1, 0.133, T.k, { r: 0 }); for (const s of [-1, 1]) g.b(0.05, 0.2, 0.014, s * 0.075, 0.2, 0.137, shade(T.c, T.p === 'terno' ? 1.35 : 0.75), { r: 0, rz: s * 0.3 }); if (T.p === 'terno') { g.b(0.035, 0.22, 0.012, 0, 0.13, 0.142, 0xd9483b, { r: 0 }); g.b(0.05, 0.035, 0.01, 0.13, 0.26, 0.138, 0xffffff, { r: 0 }); } else { g.b(0.42, 0.05, 0.275, 0, 0.02, 0, shade(T.c, 0.7), { r: 0.01 }); g.b(0.3, 0.06, 0.24, 0, 0.36, 0, shade(T.c, 0.75), { r: 0.02 }); } }
  if (T.p === 'colete') { for (const s of [-1, 1]) { g.b(0.15, 0.38, 0.285, s * 0.14, 0.01, 0, T.k, { r: 0.03 }); g.b(0.152, 0.035, 0.29, s * 0.14, 0.14, 0, 0xfff7d8, { r: 0, glow: 0.4 }); } }
  return g.build();
}
function headGeo(w, look) {
  const g = new Geo(), sk = SKINS[look.skin], hc = HAIRC[look.hc]; g.b(0.44, 0.4, 0.4, 0, 0, 0, sk, { r: 0.14, seg: 3 }); for (const s of [-1, 1]) { g.s(0.045, s * 0.225, 0.17, 0, sk, { det: 1 }); if (look.skin > 2) g.put(gBlob(1, 1, 0), 0xfff4e4, s * 0.1, 0.192, 0.19, { sx: 0.066, sy: 0.088, sz: 0.022 }); g.put(gBlob(1, 1, 0), 0x2b2430, s * (look.skin > 2 ? 0.088 : 0.095), 0.19, 0.2, { sx: 0.042, sy: 0.075, sz: 0.02 }); g.put(gBlob(1, 1, 0), 0xf58d7e, s * 0.148, 0.118, 0.178, { sx: 0.03, sy: 0.018, sz: 0.012 });  } g.s(0.026, 0, 0.145, 0.208, shade(sk, 0.93), { det: 1 }); g.b(0.07, 0.03, 0.012, 0, 0.066, 0.197, 0x9c3f38, { r: 0 });
  const big = ['palha', 'boiadeiro', 'panama', 'bone', 'gorro', 'bandana'].includes(w.hat), H = look.hair;
  if (H !== 6) { g.b(0.47, big ? 0.13 : 0.17, 0.44, 0, big ? 0.25 : 0.26, -0.012, hc, { r: 0.08, seg: 2 }); g.b(0.47, 0.26, 0.14, 0, 0.1, -0.15, hc, { r: 0.06 }); for (const s of [-1, 1]) g.b(0.05, 0.13, 0.12, s * 0.215, 0.19, -0.03, hc, { r: 0.02 });
    if (H === 0 && !big) g.b(0.38, 0.07, 0.09, 0, 0.3, 0.17, hc, { r: 0.03 }); if (H === 1 && !big) { g.b(0.34, 0.14, 0.2, 0.02, 0.38, 0.12, hc, { r: 0.06, rx: -0.25 }); } if (H === 2) { g.s(0.09, 0, 0.3, -0.25, hc, { det: 1 }); g.b(0.13, 0.32, 0.12, 0, -0.03, -0.27, hc, { r: 0.05, rx: 0.12 }); g.b(0.1, 0.04, 0.05, 0, 0.27, -0.25, 0xe5533f, { r: 0 }); } if (H === 3) { g.b(0.46, 0.44, 0.13, 0, -0.14, -0.16, hc, { r: 0.05 }); for (const s of [-1, 1]) g.b(0.07, 0.36, 0.2, s * 0.22, -0.08, -0.06, hc, { r: 0.03 }); } if (H === 4) { for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; if (big && Math.sin(a) > 0.2) continue; g.s(0.1, Math.cos(a) * 0.2, big ? 0.2 : 0.34, Math.sin(a) * 0.17 - 0.03, hc, { det: 1 }); } if (!big) g.s(0.16, 0, 0.4, -0.02, hc, { det: 1 }); g.s(0.12, -0.17, 0.1, -0.17, hc, { det: 1 }); g.s(0.12, 0.17, 0.1, -0.17, hc, { det: 1 }); } if (H === 5) g.s(0.12, 0, big ? 0.22 : 0.46, big ? -0.27 : -0.08, hc, { det: 2 });
    if (!big && H !== 1) for (let i = 0; i < 4; i++) g.b(0.1, 0.07, 0.05, -0.15 + i * 0.1, 0.285, 0.195, hc, { r: 0.02, rz: (i - 1.5) * 0.12 }); }
  const y = 0.32, tb = ['palha', 'boiadeiro', 'panama', 'bone'].includes(w.hat); if (tb) { g.push(0, y - 0.03, -0.05, 0, 0.94, -0.17); g.push(0, -y + 0.03, 0.03); } if (w.hat === 'palha') { g.c(0.375, 0.39, 0.05, 0, y - 0.01, 0, [0xd9ad4e, 0xf3d37c], { seg: 22 }); g.c(0.2, 0.245, 0.17, 0, y + 0.02, 0, [0xe2b85a, 0xf7dd90], { seg: 18 }); g.c(0.246, 0.25, 0.05, 0, y + 0.035, 0, 0xd9483b, { seg: 18 }); }
  if (w.hat === 'boiadeiro' || w.hat === 'panama') { const c = w.hat === 'panama' ? 0xfff6e2 : 0x8a5530; g.put(gBlob(2, 1, 0), c, 0, y + 0.02, 0, { sx: 0.45, sy: 0.03, sz: 0.37 }); for (const s of [-1, 1]) g.b(0.05, 0.08, 0.44, s * 0.39, y + 0.0, 0, c, { r: 0.02, rz: s * 0.5 }); g.b(0.36, 0.23, 0.38, 0, y + 0.02, 0, c, { r: 0.09, seg: 2 }); g.b(0.06, 0.05, 0.3, 0, y + 0.23, 0, shade(c, 0.8), { r: 0.02 }); g.b(0.375, 0.05, 0.395, 0, y + 0.04, 0, w.hat === 'panama' ? 0x2c3348 : 0x4a2c18, { r: 0.02 }); }
  if (w.hat === 'bone') { g.b(0.47, 0.17, 0.44, 0, y - 0.04, -0.01, 0xe5533f, { r: 0.09, seg: 2 }); g.b(0.36, 0.035, 0.24, 0, y - 0.03, 0.28, 0xc23c30, { r: 0.015 }); g.b(0.16, 0.09, 0.02, 0, y + 0.02, 0.212, 0xffffff, { r: 0.01 }); } if (w.hat === 'gorro') { g.b(0.48, 0.2, 0.45, 0, y - 0.05, -0.01, 0x3fa6a0, { r: 0.1, seg: 2 }); g.b(0.495, 0.075, 0.465, 0, y - 0.07, -0.01, 0xfff6e2, { r: 0.03 }); g.s(0.08, 0, y + 0.19, 0, 0xfff6e2, { det: 1 }); } if (w.hat === 'bandana') { g.b(0.48, 0.13, 0.45, 0, y - 0.04, -0.01, 0xd9483b, { r: 0.06, seg: 2 }); g.b(0.12, 0.05, 0.05, 0, y - 0.05, -0.24, 0xd9483b, { r: 0.02 }); for (let i = 0; i < 6; i++) g.s(0.018, -0.2 + i * 0.08, y + 0.02, 0.215, 0xffffff, { det: 1 }); }
  if (w.hat === 'coroa') { g.c(0.23, 0.21, 0.09, 0, y + 0.06, 0, 0xf6bf36, { seg: 16 }); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; g.c(0, 0.055, 0.12, Math.sin(a) * 0.2, y + 0.14, Math.cos(a) * 0.2, 0xffd65a, { seg: 6 }); g.s(0.025, Math.sin(a) * 0.215, y + 0.1, Math.cos(a) * 0.215, i % 2 ? 0xe5533f : 0x3f86c9, { det: 1, glow: 0.5 }); } }
  if (tb) { g.pop(); g.pop(); }
  if (w.face !== 'nada') { const c = { redondo: 0x3a3d4a, escuro: 0x23252f, ouro: 0xf0b429 }[w.face], dk = w.face !== 'redondo'; for (const s of [-1, 1]) { if (dk) g.b(0.15, 0.1, 0.03, s * 0.095, 0.145, 0.205, w.face === 'ouro' ? 0x5a3a1c : 0x23252f, { r: 0.012 }); g.tor(0.066, 0.012, s * 0.095, 0.19, 0.218, c, dk ? { s: 0.001 } : {}); if (w.face === 'ouro') g.b(0.16, 0.02, 0.035, s * 0.095, 0.235, 0.205, c, { r: 0 }); g.b(0.012, 0.016, 0.2, s * 0.222, 0.195, 0.1, c, { r: 0 }); } g.b(0.05, 0.016, 0.02, 0, 0.2, 0.218, c, { r: 0 }); }
  return g.build();
}
const _toolG = {};
function toolGeo(n) { return _toolG[n] || (_toolG[n] = (() => { const g = new Geo(); if (n === 'rega') { g.c(0.1, 0.12, 0.2, 0, -0.3, 0.12, [0x2f9be0, 0x7cc8f5], { seg: 14 }); g.push(0, -0.22, 0.2, 0, 1, 0.95); g.c(0.02, 0.028, 0.22, 0, 0, 0, 0x2f9be0, { seg: 8 }); g.c(0.055, 0.03, 0.05, 0, 0.21, 0, 0xffe27a, { seg: 10 }); g.pop(); g.b(0.03, 0.03, 0.16, 0, -0.06, 0.1, 0x2f7ab0, { r: 0 }); } else if (n === 'enxada') { g.push(0, -0.3, 0.05, 0, 1, 0.9); g.b(0.04, 0.95, 0.04, 0, -0.2, 0, PAL.woodL, { r: 0 }); g.b(0.24, 0.035, 0.17, 0, 0.73, 0.07, PAL.metal, { r: 0.01, rx: 0.3 }); g.pop(); } else if (n === 'cesto') { g.c(0.17, 0.12, 0.15, 0.16, -0.4, 0.14, [PAL.wood, PAL.woodL], { seg: 12 }); g.tor(0.15, 0.015, 0.16, -0.25, 0.14, PAL.woodD, {}); } return g.build(); })()); }

class Person {
  constructor(look, wear) { this.g = new THREE.Group(); this.body = new THREE.Group(); this.g.add(this.body); this.t = Math.random() * 9; this.act = 0; this.actK = ''; this.sit = false; this.tip = -0.24; this.dress(look, wear); }
  dress(look, wear) {
    this.body.clear(); this.look = look; this.wear = wear; const add = (g, y, x) => { const m = mesh(g, MAT.std); m.position.set(x || 0, y, 0); this.body.add(m); return m; };
    const lg = legGeo(wear); this.lL = add(lg, 0.4, -0.1); this.lR = add(lg, 0.4, 0.1); this.to = add(torsoGeo(wear, look), 0.38); this.aL = add(armGeo(wear, look), 0.75, -0.275); this.aR = add(armGeo(wear, look), 0.75, 0.275); this.he = add(headGeo(wear, look), 0.8); this.he.scale.setScalar(1.16); this.aL.rotation.z = -0.14; this.aR.rotation.z = 0.14;
    this.tool = mesh(toolGeo('enxada'), MAT.std); this.tool.visible = false; this.aR.add(this.tool); this.g.scale.setScalar(1.3);
  }
  hold(n) { if (!n) { this.tool.visible = false; return; } this.tool.geometry = toolGeo(n); this.tool.visible = true; }
  // v = velocidade (0..1+), act: tempo restante da ação
  anim(dt, v0) {
    const v = this.vv = Math.abs(v0 - (this.vv || 0)) < 0.02 ? v0 : (this.vv || 0) + (v0 - (this.vv || 0)) * Math.min(1, dt * (v0 ? 18 : 13)), m = Math.min(1, dt * 24); this.t += dt * (4 + v * 9); const t = this.t, s = Math.sin(t), k = Math.min(1, v * 1.4), pe = Math.floor(t / Math.PI + 0.5); this.pisou = v0 > 0.3 && pe !== this.pe; this.pe = pe;
    if (this.sit) { this.lL.rotation.x = this.lR.rotation.x = -1.45; this.aL.rotation.x = this.aR.rotation.x = -1.1; this.body.position.y = -0.3; this.he.rotation.x = this.tip; return; }
    this.lL.rotation.x = s * 0.85 * k; this.lR.rotation.x = -s * 0.85 * k; let aL = -s * 0.8 * k, aR = s * 0.8 * k, cu = 0.07 * k; this.body.position.y = Math.abs(Math.cos(t)) * 0.055 * k + (k < 0.1 ? Math.sin(t * 0.55) * 0.006 : 0); this.to.scale.y = 1 + (k < 0.1 ? Math.sin(t * 0.55) * 0.012 : 0); this.he.rotation.z = s * 0.03 * k; this.he.rotation.x = this.tip;
    if (this.act > 0) { this.act -= dt; const q = clamp(this.act / 0.26, 0, 1); if (this.actK === 'aceno') { aR = -2.7; this.aR.rotation.z = 0.3 + Math.sin(t * 3) * 0.35; } else { aR = this.actK === 'rega' ? -1.05 : -0.35 - Math.sin(q * Math.PI) * 1.5; this.aR.rotation.z = 0.05; if (this.actK === 'mao') { aL = aR; cu = 0.3; } } if (this.act <= 0) { this.aR.rotation.z = 0.14; if (!this.keep) this.hold(''); } }
    this.aR.rotation.x += (aR - this.aR.rotation.x) * m; this.aL.rotation.x += (aL - this.aL.rotation.x) * m; this.body.rotation.x += (cu - this.body.rotation.x) * m;
  }
  // vira aos poucos, nunca de uma vez
  gira(dt, ry) { this.ry = this.ry === undefined ? ry : this.ry + angTo(this.ry, ry) * Math.min(1, dt * 12); this.g.rotation.y = this.ry; }
  do(kind, tool, dur) { this.actK = kind; this.act = dur || 0.26; this.hold(tool); }
}
function randLook(r) { r = r || Math.random; const p = a => a[(r() * a.length) | 0]; return [{ skin: (r() * 5) | 0, hair: (r() * 6) | 0, hc: (r() * 6) | 0 }, { hat: p(['nada', 'nada', 'nada', 'palha', 'bone', 'gorro', 'boiadeiro']), top: p(['xadrez', 'basica', 'xadrezAzul', 'basicaVerde', 'florida', 'macacao', 'jaqueta']), bottom: p(['jeans', 'bege', 'preta', 'vermelha']), shoes: p(['botina', 'tenis', 'galocha']), face: p(['nada', 'nada', 'nada', 'redondo', 'escuro']) }]; }

// ---------- veículos montados ----------
const _vg = {};
function vehGeo(id, col) { const k = id + col; if (!_vg[k]) { const g = new Geo(); VEH[id](g, col); _vg[k] = g.build(); } return _vg[k]; }
class Car {
  constructor(id, paint, opt) {
    this.id = id; this.g = new THREE.Group(); this.body = new THREE.Group(); this.g.add(this.body); this.wh = []; this.st = []; this.spin = 0; this.steer = 0; this.roll = 0; this.shell = mesh(vehGeo(id, paint), MAT.paint); this.body.add(this.shell);
    const W = (n, x, y, z, steer) => { const p = new THREE.Group(), m = mesh(geo(n), MAT.std); p.position.set(x, y, z); p.add(m); this.g.add(p); this.wh.push(m); if (steer) this.st.push(p); m.userData.r = y; };
    const w = (VEH_BY[id] || opt || {}).w;
    if (id === 'trator') { for (const s of [-1, 1]) { W('roda_t', s * 0.76, 0.78, -0.52); W('roda_tf', s * 0.58, 0.44, 1.12, 1); } this.impl = mesh(geo('plantadeira'), MAT.std); this.impl.position.set(0, 0, -1.75); this.body.add(this.impl); this.tank = mesh(geo('tanque'), MAT.std); this.tank.position.set(0, 0, -1.5); this.tank.visible = false; this.body.add(this.tank); }
    else if (id === 'colheitadeira') { for (const s of [-1, 1]) { W('roda_t', s * 1.0, 0.78, 0.55); W('roda_tf', s * 0.78, 0.44, -1.25, 1); } this.reel = mesh(geo('molinete'), MAT.std); this.reel.position.set(0, 0.62, 2.62); this.body.add(this.reel); }
    else if (id === 'heli') { this.rotor = mesh(geo('rotor'), MAT.std); this.rotor.position.set(0, 2.15, 0.2); this.body.add(this.rotor); this.tail = mesh(geo('rotor'), MAT.std); this.tail.scale.setScalar(0.24); this.tail.rotation.z = Math.PI / 2; this.tail.position.set(0.16, 1.75, -2.75); this.body.add(this.tail); }
    else if (w) { const n = 'roda_' + w[0]; for (const s of [-1, 1]) { W(n, s * w[1], w[3], w[2], 1); W(n, s * w[1], w[3], w[4] || -w[2]); } }
    if (id !== 'heli' && World.glowMat) { if (!Car.beam) { const g = new THREE.PlaneGeometry(1, 1); g.rotateX(-Math.PI / 2); Car.beamG = g; Car.beam = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uNight: U.night }, polygonOffset: true, polygonOffsetFactor: -22, polygonOffsetUnits: -44, vertexShader: 'varying vec2 vU; void main(){vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 vU; uniform float uNight; void main(){float t=1.-vU.y; float w=.16+t*.34; float d=smoothstep(w,w*.35,abs(vU.x-.5))*smoothstep(0.,.08,t)*pow(1.-t,1.5); gl_FragColor=vec4(vec3(1.,.8,.5)*d*.6*uNight,1.);}' }); } this.beam = new THREE.Mesh(Car.beamG, Car.beam); this.beam.scale.set(4.4, 1, 6.4); this.beam.rotation.y = Math.PI; this.beam.position.set(0, 0.09, 4.4); this.beam.renderOrder = 2; this.beam.visible = false; this.g.add(this.beam); }
    // caixas na caçamba
    this.cargo = null;
  }
  paint(c) { this.shell.geometry = vehGeo(this.id, c); }
  load(frac) { // mostra os caixotes conforme a carga
    if (this.cargo) { this.body.remove(this.cargo); this.cargo = null; } if (!frac) return; const g = new Geo(), n = Math.ceil(frac * 6), P = { quad: [[0, 1.05, -0.66, 0.6]], picape: null, onca: null }[this.id]; const z0 = { picape: -0.96, onca: -1.26 }[this.id], y0 = { picape: 0.76, onca: 0.97 }[this.id]; const cs = [0xe5533f, 0xf39a2f, 0xf7cf4a, 0x7bbf4a, 0xef6f9a, 0x9a6ad8]; const box = (x, y, z, s, i) => { g.push(x, y, z, (i % 3 - 1) * 0.08, s); g.b(0.6, 0.34, 0.46, 0, 0, 0, i % 2 ? PAL.woodL : PAL.wood, { r: 0.03 }); for (let a = 0; a < 6; a++) g.s(0.1, -0.2 + (a % 3) * 0.2, 0.36, a > 2 ? 0.1 : -0.1, cs[i % 6], { det: 1 }); g.pop(); };
    if (P) P.forEach((q, i) => box(q[0], q[1], q[2], q[3], i)); else if (z0) for (let i = 0; i < n; i++) box((i % 2 ? 1 : -1) * 0.29, y0 + Math.floor(i / 4) * 0.36, z0 + (Math.floor(i / 2) % 2 ? 0.25 : -0.25), 0.82, i); else return; this.cargo = mesh(g.build(), MAT.std); this.body.add(this.cargo);
  }
  anim(dt, v, turn, work) { if (this.beam) this.beam.visible = U.night.value > 0.15 && (Math.abs(v) > 0.05 || !!this.ligado); this.spin += v * dt; for (const w of this.wh) w.rotation.x = this.spin / w.userData.r; this.steer += (clamp(turn * 0.5, -0.5, 0.5) - this.steer) * Math.min(1, dt * 9); for (const s of this.st) s.rotation.y = this.id === 'colheitadeira' ? -this.steer : this.steer; this.roll += (clamp(-turn * v * 0.012, -0.09, 0.09) - this.roll) * Math.min(1, dt * 6); this.body.rotation.z = this.roll; this.body.position.y = Math.abs(v) > 0.4 ? Math.sin(U.time.value * 22) * 0.008 : 0; if (this.reel) this.reel.rotation.x += dt * (work ? 5 : Math.abs(v) > 0.3 ? 2 : 0); if (this.rotor) { const k = this.power || 0; this.rotor.rotation.y += dt * k * 26; this.tail.rotation.x += dt * k * 34; } }
}
function setGfx(v) { }

// ---------- miniaturas: ícones feitos com os próprios modelos ----------
const Thumb = { r: null, cache: {} };
const THN = 256; function thumbInit() { const r = new THREE.WebGLRenderer({ alpha: true, antialias: false, preserveDrawingBuffer: true }); r.setSize(THN, THN, false); r.setClearColor(0, 0); Thumb.r = r; Thumb.s = new THREE.Scene(); const d = new THREE.DirectionalLight(0xfff6ea, 1.4); d.position.set(-0.9, 3.4, 5); Thumb.s.add(d, new THREE.HemisphereLight(0xeaf2ff, 0xb9a78c, 1.45)); Thumb.c = new THREE.PerspectiveCamera(20, 1, 0.1, 100); Thumb.rd = document.createElement('canvas'); Thumb.rd.width = Thumb.rd.height = THN; }
// tamanho do desenho em pixels de arte: item 24, bicho 28, veículo e casa 44...
const TPX = { i: 24, a: 28, v: 44, m: 44, w: 30, p: 30 };
function thumbObj(key, obj, ry, tilt, pad) {
  if (Thumb.cache[key]) return Thumb.cache[key]; if (!Thumb.r) thumbInit(); obj.rotation.y = ry; const bb = new THREE.Box3().setFromObject(obj), c = bb.getCenter(new THREE.Vector3()), R = bb.getSize(new THREE.Vector3()).length() / 2 * (pad || 0.92), D = R / Math.sin(10 * Math.PI / 180), a = tilt === undefined ? 0.38 : tilt;
  Thumb.c.position.set(c.x, c.y + Math.sin(a) * D, c.z + Math.cos(a) * D); Thumb.c.lookAt(c); Thumb.c.near = D - R * 2; Thumb.c.far = D + R * 2.5; Thumb.c.updateProjectionMatrix(); Thumb.s.add(obj); const n = U.night.value; U.night.value = 0; Thumb.r.render(Thumb.s, Thumb.c); U.night.value = n; Thumb.s.remove(obj); return Thumb.cache[key] = pixelate(Thumb.r.domElement, Thumb.n || TPX[key[0]] || 28).toDataURL();
}
// reduz a imagem para n×n pixels de verdade, reforça as cores e desenha o contorno
function pixelate(src, n, box) {
  const N = THN, x = Thumb.rd.getContext('2d', { willReadFrequently: true }); x.clearRect(0, 0, N, N); x.drawImage(src, 0, 0); const d = x.getImageData(0, 0, N, N).data; let x0 = N, y0 = N, x1 = 0, y1 = 0;
  if (box) { x0 = box[0]; y0 = box[1]; x1 = box[0] + box[2]; y1 = box[1] + box[2]; } else for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (d[(j * N + i) * 4 + 3] > 40) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (j < y0) y0 = j; if (j > y1) y1 = j; } const o = document.createElement('canvas'); o.width = o.height = n; if (x1 <= x0) return o;
  const m = n - 2, s = Math.max(x1 - x0, y1 - y0) + 1, q = s / m, ox = (x0 + x1 + 1) / 2 - s / 2, oy = box ? y0 : y1 + 1 - s + Math.max(0, (s - (y1 - y0 + 1)) / 2), C = new Float32Array(n * n * 4);
  for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) { let r = 0, g = 0, b = 0, a = 0, k = 0; for (let v = Math.floor(oy + j * q); v < oy + (j + 1) * q; v++) for (let u = Math.floor(ox + i * q); u < ox + (i + 1) * q; u++) { k++; if (u < 0 || v < 0 || u >= N || v >= N) continue; const p = (v * N + u) * 4, w = d[p + 3] / 255; r += d[p] * w; g += d[p + 1] * w; b += d[p + 2] * w; a += w; } if (a > k * 0.42) { const p = ((j + 1) * n + i + 1) * 4, z = (clamp(Math.floor(oy + (j + 0.5) * q), 0, N - 1) * N + clamp(Math.floor(ox + (i + 0.5) * q), 0, N - 1)) * 4, f = d[z + 3] > 200 ? 0.6 : 0; C[p] = lerp(r / a, d[z], f); C[p + 1] = lerp(g / a, d[z + 1], f); C[p + 2] = lerp(b / a, d[z + 2], f); C[p + 3] = 1; } }
  const y = o.getContext('2d'), D = y.createImageData(n, n), e = D.data, on = (i, j) => i >= 0 && j >= 0 && i < n && j < n && C[(j * n + i) * 4 + 3];
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const p = (j * n + i) * 4; if (C[p + 3]) { const l = C[p] * 0.3 + C[p + 1] * 0.55 + C[p + 2] * 0.15, t = clamp((Math.round(l / 17) * 17) / Math.max(l, 1), 0.85, 1.18); for (let k = 0; k < 3; k++) e[p + k] = clamp((l + (C[p + k] - l) * 1.18) * t, 0, 255); e[p + 3] = 255; } else { let z = -1; for (const [a, b] of [[1, 0], [-1, 0], [0, -1], [0, 1]]) if (on(i + a, j + b)) { z = ((j + b) * n + i + a) * 4; break; } if (z >= 0) { e[p] = C[z] * 0.30 + 16; e[p + 1] = C[z + 1] * 0.22 + 8; e[p + 2] = C[z + 2] * 0.28 + 14; e[p + 3] = 255; } } }
  y.putImageData(D, 0, 0); return o;
}
function iconPx(k, n) { const c = Thumb.cache[k + '@' + n]; if (c) return c; const o = Thumb.cache[k]; delete Thumb.cache[k]; Thumb.n = n; const r = icon(k); Thumb.n = 0; Thumb.cache[k + '@' + n] = r; if (o) Thumb.cache[k] = o; else delete Thumb.cache[k]; return r; }
const NEUTRAL = { skin: 1, hair: 0, hc: 1 };
function icon(k) { // 'i:trigo' item, 'a:vaca' animal, 'v:picape' veículo, 'm:moinho' modelo, 'w:top:xadrez' roupa, 'p:zeca' pessoa
  if (Thumb.cache[k]) return Thumb.cache[k]; const [t, a, b] = k.split(':');
  if (t === 'i') return thumbObj(k, mesh(geo('i_' + a), MAT.std), -0.35, 0.3, 0.84); if (t === 'a') return thumbObj(k, mesh(geo(a), MAT.std), 0.75, 0.28, 0.86);
  if (t === 'v') { const c = new Car(a, PAINTS[b === undefined ? VEH_BY[a].pc : +b]); if (a === 'picape' || a === 'onca') c.load(0.9); return thumbObj(k, c.g, 0.72, 0.36, 0.8); }
  if (t === 'm') return thumbObj(k, mesh(+b ? geoCor(a, +b) : geo(a), MAT.std), 0.5, 0.42, 0.8);
  if (t === 'w') { const w = { hat: 'nada', top: 'basica', bottom: 'jeans', shoes: 'botina', face: 'nada' }; w[a] = b; const L = { skin: 1, hair: a === 'hat' ? 0 : 1, hc: 1 }; let o; if (a === 'hat' || a === 'face') o = mesh(headGeo(w, L), MAT.std); else { o = new THREE.Group(); if (a === 'top') { o.add(mesh(torsoGeo(w, L), MAT.std)); for (const s of [-1, 1]) { const m = mesh(armGeo(w, L), MAT.std); m.position.set(s * 0.275, 0.37, 0); m.rotation.z = s * 0.3; o.add(m); } } else for (const s of [-1, 1]) { const m = mesh(legGeo(w), MAT.std); m.position.x = s * 0.12; o.add(m); } } return thumbObj(k, o, 0.45, a === 'shoes' ? 0.5 : 0.18, a === 'top' ? 0.8 : 0.84); }
  if (t === 'p') { const lk = a === 'cida' ? { skin: 2, hair: 5, hc: 5, hat: 'nada', top: 'florida', bottom: 'jeans', shoes: 'botina', face: 'nada' } : crewOf(a, +b || 0).look, p = new Person(lk, lk); return thumbObj(k, p.he.clone(), 0.35, 0.12, 0.84); }
  return '';
}

// prepara as miniaturas aos poucos, para o celular abrir sem engasgar
function warmIcons() { const L = [...Object.keys(ITEMS).map(k => 'i:' + k), ...ANIMALS.map(a => 'a:' + a.id), ...VEHS.map(v => 'v:' + v.id + ':' + v.pc), ...FACT.map(f => 'm:' + f.id), ...STAFF.map(s => 'p:' + s.id + ':0'), 'm:galinheiro', 'm:aspersor', ...[1, 2, 3].flatMap(i => ['m:casa' + i, 'm:celeiro' + i]), 'm:banca0', 'm:banca1', 'm:banca2', ...WEAR.filter(w => w.id !== 'nada').map(w => 'w:' + w.s + ':' + w.id)]; const go = () => { const k = L.shift(); if (!k) return; try { icon(k); } catch (e) { } setTimeout(go, 45); }; setTimeout(go, 900); }

// ---------- passos dos bichos: poses prontas, trocadas como quadros de um desenho ----------
// h = altura das pernas, a = tamanho do passo, c = dobra do pescoço para pastar [z0, z1, y, ângulo]
const PASSO = { vaca: { h: 0.42, a: 0.19, c: [0.4, 0.54, 0.74, 1.12] }, ovelha: { h: 0.3, a: 0.13, c: [0.3, 0.42, 0.62, 1.0] }, porco: { h: 0.24, a: 0.12, c: [0.28, 0.42, 0.42, 0.62] }, galinha: { h: 0.14, a: 0.075, duas: 1 }, caramelo: { h: 0.2, a: 0.13, galope: 1 } };
const _pose = {};
function poseGeo(n, f) { // f: 1 e 2 = pernas abertas, 3 e 4 = pastando, 5 = sentado, 6 = deitado
  if (!f) return geo(n); const k = n + f; if (_pose[k]) return _pose[k]; const b = geo(n), g = new THREE.BufferGeometry(), q = PASSO[n]; for (const a of ['color', 'aux']) g.setAttribute(a, b.attributes[a]); const P = b.attributes.position.clone(), N = b.attributes.normal.clone();
  for (let i = 0; i < P.count; i++) {
    let x = P.getX(i), y = P.getY(i), z = P.getZ(i);
    if (f < 3) { if (y < q.h && Math.abs(x) > 0.03 && !(n === 'vaca' && Math.abs(x) < 0.11)) { const l = q.duas ? Math.sign(x) : q.galope ? Math.sign(z + 0.04) : Math.sign(x) * Math.sign(z); P.setZ(i, z + (f === 1 ? 1 : -1) * l * (q.h - y) / q.h * q.a); } }
    else if (f < 5) { const [z0, z1, py, an] = q.c, w = smooth(z0, z1, z); if (w > 0) { const a = w * an * (f === 4 ? 0.8 : 1), c = Math.cos(a), s = Math.sin(a), dy = y - py, dz = z - z0, ny = N.getY(i), nz = N.getZ(i); P.setY(i, Math.max(0.02, py + dy * c - dz * s)); P.setZ(i, z0 + dz * c + dy * s); N.setY(i, ny * c - nz * s); N.setZ(i, nz * c + ny * s); } }
    else if (f === 5) P.setY(i, y * (1 - 0.44 * smooth(0.12, -0.26, z))); else P.setY(i, y < 0.2 ? y * 0.25 : y - 0.15);
  }
  g.setAttribute('position', P); g.setAttribute('normal', N); return _pose[k] = g;
}
