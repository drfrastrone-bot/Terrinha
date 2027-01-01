'use strict';
// ============================================================
// world.js — terreno, água, estradas, fazenda, cidade e luz do dia
// ============================================================
const PLOT = { x0: -12, z0: -4.5, w: 8, h: 6, gx: 9, gz: 7, cols: 4, rows: 2 };   // talhões
// a fazenda é uma grade de 1 metro; talhões, curral e construções podem mudar de lugar (ver sitio.js)
const FZ = { x0: -84, z0: -40.5, w: 121, h: 60 }, FZ0 = 53; // toda a terra que a fazenda pode ter um dia (terras.js) e a linha onde começa a frente
const F1 = { x0: -36, z0: -16.5, w: 73, h: 29 }; // a fazenda das primeiras versões: os sorteios do mundo dependem dela e não podem mudar
const Terras = { R: [], X0: -36, Z0: -16.5,
  minha(x, z, m) { if (x > -36.5 && z > -17) return true; for (const t of this.R) if (x > t.x0 - 0.5 + (m || 0) && x < t.x1 + 0.5 - (m || 0) && z > t.z0 - 0.5 + (m || 0) && z < t.z1 + 0.5 - (m || 0)) return true; return false; }, // dá para andar aqui?
  plano(x, z) { let d = 1e9; for (const t of this.R) d = Math.min(d, Math.hypot(Math.max(t.x0 - x, x - (t.x1 > 36 ? 53 : t.x1), 0), Math.max(t.z0 - z, z - t.z1, 0))); return smooth(0.6, 9.5, d); }, // 0 em cima da terra comprada, 1 longe dela
};
const NP = 12; // roças: as oito de sempre e mais quatro para quem compra terra em volta
const PLOTP = Array.from({ length: NP }, (_, p) => ({ x: PLOT.x0 + (p % PLOT.cols) * PLOT.gx, z: PLOT.z0 + Math.floor(p / PLOT.cols) * PLOT.gz, r: 0 }));
const plotW = p => PLOTP[p].r ? 6 : 8, plotH = p => PLOTP[p].r ? 8 : 6, plotMid = p => [PLOTP[p].x + plotW(p) / 2, PLOTP[p].z + plotH(p) / 2]; // roça em pé ou deitada
const plotPos = p => PLOTP[p], plotG = new Int8Array(FZ.w * FZ.h);
function plotGrid() { plotG.fill(-1); for (let p = 0; p < NP; p++) { if (p > 7 && !(typeof S !== 'undefined' && S && S.plots && (S.plots[p] || Zero.pondo === 'p' + p))) continue; const o = PLOTP[p], cx = Math.round(o.x - FZ.x0), cz = Math.round(o.z - FZ.z0); for (let j = 0; j < plotH(p); j++) for (let i = 0; i < plotW(p); i++) if (cx + i >= 0 && cx + i < FZ.w && cz + j >= 0 && cz + j < FZ.h) plotG[(cz + j) * FZ.w + cx + i] = p; } } plotGrid();
const TILES = NP * 48;
const tileX = i => { const o = plotPos(Math.floor(i / 48)); return o.x + (o.r ? Math.floor((i % 48) / 8) : i % 8) + 0.5; };
const tileZ = i => { const o = plotPos(Math.floor(i / 48)); return o.z + (o.r ? i % 8 : Math.floor((i % 48) / 8)) + 0.5; };
function tileAt(x, z) { const cx = Math.floor(x - FZ.x0), cz = Math.floor(z - FZ.z0); if (cx < 0 || cz < 0 || cx >= FZ.w || cz >= FZ.h) return -1; const p = plotG[cz * FZ.w + cx]; if (p < 0) return -1; const o = plotPos(p), a = o.r ? x - o.x : z - o.z, b = o.r ? z - o.z : x - o.x; return p * 48 + clamp(Math.floor(a), 0, 5) * 8 + clamp(Math.floor(b), 0, 7); }

// a fazenda fica no interior; depois do rio vem a estrada do campo e só então o centro, CID unidades mais longe
const CID = 60, LX = 58, SX = 58, naCidade = x => x > CID + 47 && x < 300;
// o norte: depois da ponte, o vale sobe até o pé da serra. x é a margem do rio, z é até onde se anda (js/norte.js)
const NORTE = { x: 47, z: -91 };
const ROAD_Z = 15.5, WORLD = { x0: -85, x1: CID + 112 + LX + SX, z0: -97, z1: 58 };
// a avenida passa longe da fazenda, faz uma curva e chega à ponte: rz(x) é o meio dela, meiaRua(x) a metade da largura
const RZF = 23.7, rz = x => ROAD_Z + (RZF - ROAD_Z) * smooth(38, 23, x), meiaRua = x => 1.7 + 0.4 * smooth(38, 23, x);
const pista = d => x => rz(x) + d * (0.9 + 0.12 * smooth(38, 23, x)); // meio de cada mão
const LAGO = 8.3; // quanto o lago fica mais ao sul do que nas primeiras versões
const LOC = {
  casa: { x: -25.5, z: -11.5 }, celeiro: { x: -12.5, z: -12.2 }, silo: { x: -7.8, z: -12.8 }, banca: { x: -10, z: 11.7 }, poco: { x: -19.8, z: -9.6 }, caixadagua: { x: -17.4, z: -14.2 }, antena: { x: -30.5, z: -6 }, garagem: { x: 3, z: -9 }, maquinas: { x: 32, z: 10.5 }, heli: { x: 32.4, z: 2.6 },
  pasto: { x0: -34, z0: -4.6, x1: -21.4, z1: 8.6 }, patio: { x: 1.5, z: -9.2 },
  fab: { moinho: { x: 14.5, z: -11.6 }, queijaria: { x: 20.6, z: -11.8 }, doceria: { x: 26.4, z: -11.8 }, torrefacao: { x: 32.2, z: -11.8 }, engenho: { x: 27.2, z: -4.3 }, sucos: { x: 27.2, z: 1.7 }, chocolateria: { x: 32.2, z: -4.3 } },
  outdoor: [{ x: -22.2, z: 15.5 }, { x: -26.6, z: 15.5 }, { x: 29.0, z: 15.1 }, { x: 33.4, z: 14.5 }],
  padaria: { x: CID + 54.5, z: 9.6 }, restaurante: { x: CID + 60.6, z: 9.5 }, boutique: { x: CID + 66.6, z: 9.6 }, mercado: { x: CID + 75, z: 9 }, banco: { x: CID + 83.4, z: 9.2 }, concessionaria: { x: CID + 92, z: 8.7 }, museu: { x: CID + 105.8, z: 8.6 }, feira: { x: CID + 105.8, z: 21.6 },
};
const RIVER = z => 42.5 + Math.sin(z * 0.16) * 1.3;
// a lagoa na entrada da cidade: distância até a margem (negativa dentro)
const lagoa = (x, z) => x < CID + 26 || x > CID + 56 ? 9 : Math.hypot(x - (RIVER(z) + CID - 1.6), Math.min(0, z - 24.6)) - 6.2;
// o poço da cachoeira, onde o rio do vale começa
const POCO = [44.3, -79.6, 8.8, 5], poco = (x, z) => Math.hypot((x - POCO[0]) / POCO[2], (z - POCO[1]) / POCO[3]) + (vnoise(x * 0.4 + 7, z * 0.4 + 90, 3) - 0.5) * 0.12;
function terrainH(x, z, corte, velho) { // velho: o terreno das primeiras versões, para o sorteio das plantas não mudar em nenhuma fazenda
  let h = 0; const rd = Math.abs(x - RIVER(z)); h -= smooth(4.6, 2.6, rd) * 1.3 * (velho || z > NORTE.z + 9 ? 1 : 0); if (!velho && z < -70) h -= smooth(1.06, 0.82, poco(x, z)) * 1.3;
  const lx = (x + 20) / 15, zl = velho ? z : z - LAGO, lz = (zl - 27) / 6.4, ld = Math.sqrt(lx * lx + lz * lz) + (vnoise(x * 0.35 + 50, zl * 0.35 + 50, 3) - 0.5) * 0.16; h -= smooth(1.08, 0.86, ld) * 1.3;
  const est = corte ? x < 40 ? smooth(8, 17, Math.abs(z - rz(x))) : smooth(2.3, 6, Math.abs(z - rz(x))) * smooth(2.8, 7, x < CID + 50 ? 9 : Math.abs(z - 42.5)) * smooth(2.4, 6, x < CID + 50 ? 9 : Math.abs(z - 55.4)) : 1, LE = velho ? 113 : CID + 113 + LX + SX, e = Math.max(smooth(-17.5, -27, z) * 2.6 * (velho ? 1 : 1 - (z < -64 ? smooth(34 - smooth(-64, -76, z) * 7, 38 - smooth(-64, -76, z) * 7, x) : smooth(34, 38, x))), velho ? 0 : smooth(NORTE.z - 1.5, NORTE.z - 8, z) * 3.4 * smooth(30, 36, x), smooth(-38, -46, x) * 2.2 * est, smooth(LE, LE + 8, x) * 2.2 * est, velho ? 0 : smooth(28, 38, z) * smooth(51, 57, x) * smooth(CID + 33, CID + 26, x) * 2.4); if (!velho) h -= smooth(-0.35, -2.2, lagoa(x, z)) * 1.3; h += (velho || !e || !Terras.R.length || x > 64 ? e : e * Terras.plano(x, z)) * (0.6 + vnoise(x * 0.12 + 90, z * 0.12 + 90, 5) * 0.9);
  return h;
}
// distância até a beira da água (negativa dentro): a areia acompanha a curva, sem dentes
const margem = (x, z) => { const zl = z - LAGO, lx = (x + 20) / 15, lz = (zl - 27) / 6.4, ld = Math.sqrt(lx * lx + lz * lz) + (vnoise(x * 0.35 + 50, zl * 0.35 + 50, 3) - 0.5) * 0.16; return Math.min((ld - 1.05) * 6.4, z > NORTE.z + 9 ? Math.abs(x - RIVER(z)) - 4.3 : 9, lagoa(x, z) + 0.3, z < -70 ? (poco(x, z) - 1.03) * 6 : 9); };
// a prainha: areia seca que entra pela margem do rio, do lado da cidade
const praiaW = (x, z) => x < CID + 40 ? 0 : smooth(CID + 55.4, CID + 53.8, x) * smooth(28.8, 30.8, z) * smooth(45.4, 43.2, z);
const relevo = (x, z) => terrainH(x, z, true); // altura desenhada: a estrada passa entre os morros. O sorteio das árvores usa terrainH, para nenhuma fazenda mudar
const WATER_Y = -0.34;
const isWater = (x, z) => Terreno.agua(x, z) || rioOuLago(x, z), rioOuLago = (x, z) => !(x > 58 && z < -20) && terrainH(x, z) < WATER_Y + 0.16 && !(Math.abs(x - 42.5) < 6.2 && Math.abs(z - ROAD_Z) < 1.75) && !(Math.abs(x + 14) < 0.7 && z > 19.6 + LAGO && z < 23.8 + LAGO) && !(S && S.ponte !== undefined && Math.abs(x - 42.5) < 6.2 && Math.abs(z - S.ponte) < 1.6) && !(Vale.dq && x > Vale.dq[0] && x < Vale.dq[2] && z > Vale.dq[1] && z < Vale.dq[3]);

const agua0 = (x, z) => terrainH(x, z, 0, 1) < WATER_Y + 0.16 && !(Math.abs(x - 42.5) < 6.2 && Math.abs(z - ROAD_Z) < 1.75) && !(Math.abs(x + 14) < 0.7 && z > 19.6 && z < 23.8);
// lugares que mudaram: a frente da fazenda, a avenida e o lago novo
const mudou = (x, z) => x < 40 && z > 13.05 && (z < rz(x) + (x > -4 && x < 34 ? 6.6 : 2.7) || terrainH(x, z) < -0.05);
const World = { base: [], tuf: [], mata: [], ter: {}, arv: [], scene: null, flats: [], trees: [], night: [], lamps: [], colliders: [], animated: [] };
// ---------- colisão ----------
const colGrid = {}; const CGS = 4;
// peças da frente da fazenda que são decisão de quem joga: cada zona guarda o que é dela e pode sumir e voltar
const Zona = {
  z: {}, cur: null,
  em(k, f) { const z = this.z[k] || (this.z[k] = { g: new THREE.Group(), B: new Batch(14), c: [], on: true }), s = World.scene, n = World.flats.length, l = World.lamps.length; this.cur = z; World.scene = z.g; f(); World.scene = s; this.cur = null; for (let i = n; i < World.flats.length; i++) World.flats[i].zn = k; for (let i = l; i < World.lamps.length; i++) World.lamps[i].zn = k; },
  fim(sc) { for (const k in this.z) { const z = this.z[k]; z.B.finish(z.g); sc.add(z.g); } },
  vale(k) { return !k || (this.z[k] ? this.z[k].on : Parte.vale(k)); },
  mostra(k, on) { const z = this.z[k]; if (!z || z.on === !!on) return false; z.on = !!on; z.g.visible = z.on; for (const q of z.c) { if (z.on) q.c = addCol(...q.a); else { delCol(q.c); q.c = null; } } return true; },
};
function addCol(x, z, hx, hz) { const c = { x, z, hx, hz: hz === undefined ? hx : hz, r: hz === undefined ? hx : 0 }; const ex = c.hx + 1.4, ez = c.hz + 1.4; c.cells = []; for (let i = Math.floor((x - ex) / CGS); i <= Math.floor((x + ex) / CGS); i++) for (let j = Math.floor((z - ez) / CGS); j <= Math.floor((z + ez) / CGS); j++) { const k = i + ',' + j; (colGrid[k] = colGrid[k] || []).push(c); c.cells.push(k); } sujaPass(c); if (Parte.ob && !Zona.cur) { const k = Parte.de('col', x, z); if (k) Parte.bate(k, [x, z, hx, hz], c); } return c; }
const addCol0 = addCol;
function delCol(c) { if (!c) return; for (const k of c.cells) { const a = colGrid[k], i = a.indexOf(c); if (i >= 0) a.splice(i, 1); } sujaPass(c); }
// só o pedaço que mudou é conferido de novo; passDirty = true ainda refaz tudo
let passR = null; function sujaPass(c) { if (passDirty === true) return; const e = 0.9, x0 = c.x - c.hx - e, x1 = c.x + c.hx + e, z0 = c.z - c.hz - e, z1 = c.z + c.hz + e; if (passDirty === 2) passR = [Math.min(passR[0], x0), Math.min(passR[1], z0), Math.max(passR[2], x1), Math.max(passR[3], z1)]; else { passDirty = 2; passR = [x0, z0, x1, z1]; } }
function blocked(x, z, r, veic) { // veic: portão da garagem deixa passar veículo, mas não quem anda a pé (c.pe)
  if (x > 300) return Dentro.bloq(x, z, r);
  if (x > WORLD.x1 || z > WORLD.z1 || (z < -17 && (x > 37.5 ? x < NORTE.x || !Norte.livre(x, z) : !Terras.minha(x, z))) || (x < -37 && !Terras.minha(x, z)) || (x < 42 && z > 35.5) || (x >= 42 && x < CID + 45 && z > 27.6) || (x > CID + 55 && z > 57)) return true;
  if (isWater(x, z) || Terreno.buraco(x, z)) return true;
  const a = colGrid[Math.floor(x / CGS) + ',' + Math.floor(z / CGS)]; if (!a) return false;
  for (const c of a) { if (veic && c.pe) continue; const dx = Math.abs(x - c.x), dz = Math.abs(z - c.z); if (c.r) { if (dx * dx + dz * dz < (c.r + r) * (c.r + r)) return true; } else if (dx < c.hx + r && dz < c.hz + r) return true; }
  return false;
}
// ---------- caminhos ----------
const PG = { s: 0.5, w: Math.round((WORLD.x1 - WORLD.x0) / 0.5), h: Math.round((WORLD.z1 - WORLD.z0) / 0.5) }; let pass = null, passDirty = true, passN = 0, _veic = false;
function buildPass() { let i0 = 0, i1 = PG.w - 1, j0 = 0, j1 = PG.h - 1; if (passDirty === 2 && pass) { i0 = clamp(Math.floor((passR[0] - WORLD.x0) * 2), 0, PG.w - 1); i1 = clamp(Math.ceil((passR[2] - WORLD.x0) * 2), 0, PG.w - 1); j0 = clamp(Math.floor((passR[1] - WORLD.z0) * 2), 0, PG.h - 1); j1 = clamp(Math.ceil((passR[3] - WORLD.z0) * 2), 0, PG.h - 1); } else pass = new Uint8Array(PG.w * PG.h); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) pass[j * PG.w + i] = blocked(WORLD.x0 + (i + 0.5) * 0.5, WORLD.z0 + (j + 0.5) * 0.5, 0.3) ? 0 : 1; passDirty = false; passN++; }
// quem joga também desvia dos veículos parados: eles entram no mapa só durante a busca
function caminhoPe(ax, az, bx, bz, reach) {
  if (ax > 300 || bx > 300) return findPath(ax, az, bx, bz, reach); if (passDirty) buildPass(); const L = [];
  for (const k in S.veh) { const o = S.veh[k]; if (o.x === null || o.x > 300 || Gar.gd(k)) continue; const i = Math.floor((o.x - WORLD.x0) * 2), j = Math.floor((o.z - WORLD.z0) * 2); for (let b = -7; b <= 7; b++) for (let a = -7; a <= 7; a++) { const u = i + a, v = j + b, n = v * PG.w + u; if (u >= 0 && v >= 0 && u < PG.w && v < PG.h && pass[n] && plBlock(WORLD.x0 + (u + 0.5) * 0.5, WORLD.z0 + (v + 0.5) * 0.5)) { pass[n] = 0; L.push(n); } } }
  _veic = L.length > 0; const r = findPath(ax, az, bx, bz, reach); _veic = false; for (const n of L) pass[n] = 1; return r || (L.length ? findPath(ax, az, bx, bz, reach) : null);
}
const _prev = new Int32Array(PG.w * PG.h), _q = new Int32Array(PG.w * PG.h);
function findPath(ax, az, bx, bz, reach) {
  if (ax > 300) return bx > 300 ? Dentro.caminho(ax, az, bx, bz, reach) : null; if (bx > 300) return null;
  if (passDirty) buildPass(); const W = PG.w, H = PG.h, cl = (v, m) => clamp(Math.floor(v), 0, m - 1);
  const s = cl((az - WORLD.z0) / 0.5, H) * W + cl((ax - WORLD.x0) / 0.5, W); _prev.fill(-1); let h = 0, t = 0, f = -1; _q[t++] = s; _prev[s] = s;
  while (h < t) { const c = _q[h++], i = c % W, j = (c / W) | 0, x = WORLD.x0 + (i + 0.5) * 0.5, z = WORLD.z0 + (j + 0.5) * 0.5; if (Math.hypot(x - bx, z - bz) <= reach) { f = c; break; }
    for (let d = 0; d < 8; d++) { const di = [1, -1, 0, 0, 1, -1, 1, -1][d], dj = [0, 0, 1, -1, 1, 1, -1, -1][d], ni = i + di, nj = j + dj; if (ni < 0 || nj < 0 || ni >= W || nj >= H) continue; const n = nj * W + ni; if (_prev[n] >= 0 || !pass[n]) continue; if (d > 3 && (!pass[j * W + ni] || !pass[nj * W + i])) continue; _prev[n] = c; _q[t++] = n; } }
  if (f < 0) return null; const pts = []; let c = f; while (c !== s) { pts.push([WORLD.x0 + (c % W + 0.5) * 0.5, WORLD.z0 + (((c / W) | 0) + 0.5) * 0.5]); c = _prev[c]; } pts.reverse();
  const out = []; let cx = ax, cz = az, i = 0; const clear = (x, z) => { const d = Math.hypot(x - cx, z - cz), n = Math.ceil(d / 0.25); for (let k = 1; k <= n; k++) { const u = lerp(cx, x, k / n), v = lerp(cz, z, k / n); if (_veic ? plBlock(u, v) : blocked(u, v, 0.27)) return false; } return true; };
  while (i < pts.length) { let j = pts.length - 1; if (j - i > 60) j = i + 60; while (j > i && !clear(pts[j][0], pts[j][1])) j--; out.push(pts[j]); cx = pts[j][0]; cz = pts[j][1]; i = j + 1; } return out;
}

// ---------- formas planas (estradas, pátios) ----------
function rrShape(w, h, r) { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; r = Math.min(r, w / 2, h / 2); s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0); s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2); s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5); return s; }
const flatMats = {};
// textura do chão desenhada na grade de pixels: g = coordenada do pixel de arte
const GPX = `uniform float uKf; const vec3 GA=vec3(.180,.440,.105), GB=vec3(.222,.505,.118), GC=vec3(.276,.575,.135);
  float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
  // tufinhos de capim, em grupos, com ponta clara e pé escuro
  float tufo(vec2 G){ G=floor(G); vec2 cs=vec2(13.,9.), ci=floor(G/cs), l=G-ci*cs; float r=h21(ci+3.); if(r<.72||vn(ci*.23+31.)<.46) return 1.; l-=floor(vec2(h21(ci+7.)*8.,h21(ci+13.)*6.)); if(l.x<0.||l.x>4.||l.y<0.||l.y>2.) return 1.; return l.y==0.?(l.x==2.?1.30:1.):l.y==1.?(l.x==0.||l.x==2.||l.x==4.?1.22:1.):(l.x>0.&&l.x<4.?.80:1.); }
  // em que ponto do chão se está. No desenho fino há dois pontos onde havia um, e as manchas e beiradas ganham curva
  vec2 gpx(vec2 p){return floor(p*vec2(${PX.ppu.toFixed(1)},${(PX.ppu * PX.sin).toFixed(5)})*uKf+.001)/uKf;}
  // miudezas do capim: florzinhas em grupos, trevos, folhas caídas no outono e geada no inverno
  vec3 mimo(vec2 G, vec3 c, vec4 e){ G=floor(G); float z=vn(G*.017+83.);
    { vec2 cs=vec2(7.,6.), ci=floor(G/cs), l=G-ci*cs-floor(vec2(h21(ci+17.)*4.,h21(ci+29.)*4.)); float r=h21(ci+41.); if(r>.88&&z<.50&&l.x>=0.&&l.x<=2.&&l.y>=0.&&l.y<=1.) c*=(l.y<1.&&l.x!=1.)||(l.y>0.&&l.x==1.)?1.17:.86; }
    { vec2 cs=vec2(11.,8.), ci=floor(G/cs), l=G-ci*cs-1.-floor(vec2(h21(ci+67.)*8.,h21(ci+71.)*5.)); float r=h21(ci+61.), q=(.055+.075*e.x+.02*e.y)*smoothstep(.56,.72,z)*2.4*(1.-e.w)*(1.-e.z*.75);
      if(r<q*.5&&abs(l.x)+abs(l.y)<1.5){ float k=h21(ci+73.); vec3 p=k<.46?vec3(.88,.88,.80):k<.68?vec3(.92,.60,.07):k<.86?vec3(.82,.24,.45):vec3(.45,.29,.78); c=abs(l.x)+abs(l.y)<.5?(k<.46?vec3(.90,.52,.05):vec3(.96,.80,.32)):l.y>0.?p*.74:p; } }
    if(e.z>.02){ vec2 cs=vec2(9.,7.), ci=floor(G/cs), l=G-ci*cs-floor(vec2(h21(ci+7.)*6.,h21(ci+3.)*5.)); float r=h21(ci+91.); if(r>1.-.30*e.z&&l.y>=0.&&l.y<=1.&&l.x>=0.&&l.x<=1.+l.y){ float k=h21(ci+99.); c=mix(c,(k<.4?vec3(.72,.24,.03):k<.7?vec3(.78,.42,.05):vec3(.42,.16,.04))*(l.y<1.?1.1:.8),.9); } }
    return c; }
  // a cor do capim em cada estação
  vec3 capimE(vec4 e){ return vec3(1.)*e.x+vec3(1.10,1.03,.70)*e.y+vec3(1.86,.98,.86)*e.z+vec3(1.16,.86,1.95)*e.w+vec3(1.)*(1.-min(1.,e.x+e.y+e.z+e.w)); }
  // a beirada do caminho de terra: d são os pontos desde o capim. Do lado de cima (no) o gramado fica mais alto e faz um degrau
  vec3 orla(float d, float no, vec2 G, vec4 e){ if(d<0.) return GA*.50*capimE(e); return no>.5?(d<1.2?vec3(.150,.062,.024):d<2.6?vec3(.275,.122,.043):vec3(.430,.215,.076)):d<1.1?vec3(.300,.138,.048):vec3(.505,.268,.098); }\n`;
// chão molhado: escurece, junta poça com reflexo do céu e, enquanto chove, cada pingo abre um anel
const MOLHA = `if(uMolha>.01){ vec2 G=gpx(vXz); diffuseColor.rgb*=mix(vec3(1.),vec3(.78,.82,.90),uMolha); float p=vn(G*vec2(.026,.044)+11.)*.76+vn(G*vec2(.12,.19)+3.)*.24, k=p-(1.-.37*uMolha);
  if(k>0.){ vec3 a=mix(diffuseColor.rgb*.55,vec3(.20,.30,.43),.62); if(k<.016) a=diffuseColor.rgb*.62; else { if(vn(G*vec2(.055,.42)+vec2(uTime*.35,0.))>.70) a*=1.38; if(uChuva>.05){ vec2 cs=vec2(15.,11.), ci=floor(G/cs), q=G-ci*cs; float s=h21(ci+5.), t=fract(uTime*(1.1+s*.5)+s*9.), n=floor(uTime*(1.1+s*.5)+s*9.); vec2 o=vec2(4.)+vec2(h21(ci+n)*7.,h21(ci+n+17.)*3.); float d=length((q-o)*vec2(1.,1.45)); if(abs(d-t*4.6)<.62) a+=vec3(.26,.32,.36)*(1.-t)*uChuva; } } diffuseColor.rgb=a; } }`;
const molhado = sh => { sh.uniforms.uMolha = U.molha; sh.uniforms.uChuva = U.chuva; sh.uniforms.uTime = U.time; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uMolha,uChuva,uTime;'); };
const FLATK = { 0xdcae74: 'terra', 0xd7a86e: 'terra', 0xb98a55: 'borda', 0x6d7080: 'asfalto', 0xe6decf: 'calcada', 0xe2cfae: 'calcada', 0xddd6c8: 'calcada', 0xe0d6c3: 'calcada', 0xe9e4d8: 'onda', 0x8cc757: 'grama' };
const FLATS = {
  terra: `{ vec2 G=gpx(vXz); float n=vn(G*.05)*.6+vn(G*.19+4.)*.4; float t=n+(h21(G)-.5)*.06; diffuseColor.rgb*=t<.38?.955:t>.64?1.045:1.; vec2 ci=floor(G/vec2(9.,7.)), l=G-ci*vec2(9.,7.)-floor(vec2(h21(ci)*6.,h21(ci+5.)*5.)); float r=h21(ci+11.); if(r>.80&&l.y>=0.&&l.y<=1.&&l.x>=0.&&l.x<=1.+step(.8,r)){ diffuseColor.rgb*=l.y<.5?1.13:.80; } { G=floor(G); vec2 cs=vec2(29.,21.), cj=floor(G/cs), m=G-cj*cs-1.-floor(vec2(h21(cj+2.)*22.,h21(cj+8.)*16.)); float q=h21(cj+44.); if(q>.80&&m.x>=0.&&m.x<=3.&&m.y>=0.&&m.y<=2.&&!(m.y==0.&&(m.x==0.||m.x==3.))) diffuseColor.rgb=m.y==0.?vec3(.62,.53,.42):m.y==1.?vec3(.47,.39,.30):vec3(.27,.19,.12); else if(q<.10&&m.y>=0.&&m.y<=2.&&m.x>=0.&&m.x<=4.&&(m.y==2.?m.x>0.&&m.x<4.:m.y==1.?m.x!=2.||q<.05:m.x==0.||m.x==4.)) diffuseColor.rgb=(m.y==0.?vec3(.40,.66,.16):m.y==1.?vec3(.22,.48,.10):vec3(.11,.30,.07)); } }`,
  borda: `{ vec2 G=gpx(vXz); vec2 q=abs(vBd.xy)-vBd.zw+vBr; float sd=length(max(q,0.))+min(max(q.x,q.y),0.)-vBr, nz=vn(G*.30)*.65+h21(floor(G/vec2(2.,2.)))*.35, f=-.38+nz*.30, dp=(f-sd)*16.; if(dp<-1.05) discard; diffuseColor.rgb=orla(dp,q.y>=q.x&&vBd.y>0.?1.:0.,G,uEst); }`,
  asfalto: `{ vec2 G=gpx(vXz); float r=h21(G); diffuseColor.rgb*=vec3(.84,.85,.95)*(r>.95?1.10:r<.05?.92:1.); if(vn(G*vec2(.012,.10))>.60) diffuseColor.rgb*=.955; { vec2 cs=vec2(126.,46.), ci=floor(G/cs), l=G-ci*cs-floor(vec2(40.*h21(ci+3.),12.*h21(ci+4.))), b=floor(vec2(34.+30.*h21(ci+5.),13.+8.*h21(ci+9.))); if(h21(ci+23.)>.70&&l.x>=0.&&l.y>=0.&&l.x<b.x&&l.y<b.y) diffuseColor.rgb*=l.x<1.||l.y<1.||l.x>b.x-2.||l.y>b.y-2.?.91:.95; } if(abs(vn(G*vec2(.023,.031)+140.)+.18*vn(G*.13+7.)-.59)<.0052&&vn(G*.009+9.)>.66) diffuseColor.rgb*=.88; }`,
  calcada: `{ vec2 G=gpx(vXz); float r=h21(G); vec2 t=mod(G,vec2(20.,14.)); vec2 id=floor(G/vec2(20.,14.)); diffuseColor.rgb*=vec3(.86,.86,.88)*(.97+.05*h21(id)); float hq=h21(id+9.); diffuseColor.rgb*=hq>.88?vec3(.94,.93,.92):hq<.09?vec3(1.03,1.0,.95):vec3(1.); if(t.x<1.||t.y<1.) diffuseColor.rgb*=.86; else if(t.y<2.) diffuseColor.rgb*=1.05; if(h21(id+15.)>.955&&abs((t.x-10.)-(t.y-7.)*(h21(id)>.5?1.1:-1.3)-floor(h21(G+1.)*2.))<.7) diffuseColor.rgb*=.80; if(h21(id+33.)>.955&&t.y<2.&&t.x<(t.y<1.?4.:3.)) diffuseColor.rgb=t.y<1.?vec3(.24,.46,.12):vec3(.15,.33,.08); }`,
  onda: `{ vec2 G=gpx(vXz); float s=h21(floor(G/vec2(2.,2.))), y=mod(G.y+floor(sin(G.x*.1309)*4.5+.5),18.); vec3 a=y<8.?vec3(.135,.14,.17):vec3(.70,.67,.60); diffuseColor.rgb=a*(.88+.24*s); if(y<1.||(y>=8.&&y<9.)) diffuseColor.rgb*=.86; }`,
  grama: `{ vec2 G=gpx(vXz); float n=vn(G*.021)*.62+vn(G*.074+9.)*.38; diffuseColor.rgb=n<.40?GA:n<.60?GB:GC; { vec3 grass=vec3(1.); grass*=vec3(1.)*uEst.x+vec3(1.10,1.03,.70)*uEst.y+vec3(1.86,.98,.86)*uEst.z+vec3(1.16,.86,1.95)*uEst.w+vec3(1.)*(1.-min(1.,uEst.x+uEst.y+uEst.z+uEst.w)); diffuseColor.rgb*=grass; } diffuseColor.rgb*=tufo(G); diffuseColor.rgb=mimo(G,diffuseColor.rgb,uEst); }`,
};
function flatMat(color, lvl) {
  const k = color + ':' + lvl; if (flatMats[k]) return flatMats[k]; const m = flatMats[k] = PX.liso(new THREE.MeshLambertMaterial({ color, polygonOffset: true, polygonOffsetFactor: -0.4 - lvl * 0.1, polygonOffsetUnits: -lvl * 4 })), f = FLATS[FLATK[color]];
  if (f) { const poca = /terra|asfalto|calcada|onda/.test(FLATK[color]) ? MOLHA : ''; m.onBeforeCompile = sh => { if (poca) molhado(sh); sh.uniforms.uEst = U.est; sh.uniforms.uKf = U.kf; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vXz; varying vec4 vBd; varying float vBr; attribute vec3 bd;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvXz=(modelMatrix*vec4(position,1.)).xz; vBd=vec4(position.xy,bd.xy); vBr=bd.z;'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vXz; varying vec4 vBd; varying float vBr; uniform vec4 uEst;\n' + GPX).replace('#include <color_fragment>', f + poca); }; m.customProgramCacheKey = () => 'chao' + FLATK[color]; }
  return m;
}
function flat(x0, z0, x1, z1, r, color, lvl, y) { const pk = Zona.cur ? '' : Parte.de('chao', (x0 + x1) / 2, (z0 + z1) / 2, x1 - x0), fl = [x0, z0, x1, z1, color, lvl || 1]; if (pk) { fl.zn = pk; Parte.L[pk] = 1; } World.flats.push(fl); const g = new THREE.ShapeGeometry(rrShape(x1 - x0, z1 - z0, r), 8); const m = new THREE.Mesh(g, flatMat(color, lvl || 1)); m.rotation.x = -Math.PI / 2; m.position.set((x0 + x1) / 2, y === undefined ? 0.008 * (lvl || 1) : y, (z0 + z1) / 2); m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); m.userData.fk = color + ':' + (lvl || 1); m.fxg = g; m.fxv = 0; m.fxo = 1; if (Parte.ob) m.userData.pk = pk; World.scene.add(m); return m; }
const flat0 = flat, dirt0 = (...a) => dirt(...a);
// a beira do caminho é recortada como terra de verdade, sem linha reta
function beira(m, w, h, r) { m.userData.bd = 1; const k = 0.36, g = new THREE.ShapeGeometry(rrShape(w + k * 2, h + k * 2, r + k), 8), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = w / 2 + k; a[i * 3 + 1] = h / 2 + k; a[i * 3 + 2] = Math.min(r + k, w / 2 + k, h / 2 + k); } g.setAttribute('bd', new THREE.BufferAttribute(a, 3)); m.geometry.dispose(); m.geometry = g; }
function dirt(x0, z0, x1, z1, r, c, e) { beira(flat(x0 - 0.16, z0 - 0.16, x1 + 0.16, z1 + 0.16, r + 0.16, e || 0xb98a55, 1), x1 - x0, z1 - z0, r); return flat(x0, z0, x1, z1, r, c || 0xdcae74, 2); }

// capim e flores crescem em grupos, com gramado limpo entre eles: o olho descansa e o que importa aparece
const ralo = (n, x, z) => /^flor/.test(n) ? vnoise(x * 0.13 + 71, z * 0.13 + 17, 5) < 0.56 : /^(tufo|margar|dente|cogu|lavan|pedras|brome)/.test(n) ? vnoise(x * 0.17 + 23, z * 0.17 + 90, 8) < 0.5 : false;
let _matTerra = null;
// um pedaço do terreno: dá para refazer quando a fazenda cresce e o morro abaixa
function pedacoTerra(scene, x0, x1, z0, z1) {
  const s = 0.8, nx = Math.round((x1 - x0) / s), nz = Math.round((z1 - z0) / s);
  const P = new Float32Array((nx + 1) * (nz + 1) * 3), C = new Float32Array(P.length), K = new Float32Array((nx + 1) * (nz + 1)), I = []; 
  const ga = new THREE.Color(0x88bd58), gb = new THREE.Color(0xa6cf6c), sand = new THREE.Color(0xf0d9a0), bed = new THREE.Color(0xc9a86a), gc = new THREE.Color(0x74ab4d), c = new THREE.Color();
  const enche = () => { let o = 0, k = 0;
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
    const x = x0 + i * s, z = z0 + j * s, h = relevo(x, z); P[o] = x; P[o + 1] = h; P[o + 2] = z;
    c.copy(ga).lerp(gb, smooth(0.25, 0.75, vnoise(x * 0.09 + 40, z * 0.09 + 40, 2))); c.lerp(gc, smooth(0.6, 2, h) * 0.8);
    const w = smooth(-0.02, -0.16, h); c.lerp(sand, w); c.lerp(bed, smooth(-0.3, -1, h)); C[o] = c.r; C[o + 1] = c.g; C[o + 2] = c.b; o += 3; { const m = margem(x, z), w = praiaW(x, z); K[k++] = m > 0 && w > 0 ? m * (1 - w) - 0.4 * w : m; }
  }
  }; enche();
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, d = a + nx + 1, e = d + 1; I.push(a, d, b, b, d, e); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setAttribute('gm', new THREE.BufferAttribute(K, 1)); g.setIndex(I); const normais = () => { g.computeVertexNormals(); const N = g.attributes.normal; for (let i = 0; i < N.count; i++) if (P[i * 3 + 1] < 0.02) N.setXYZ(i, 0, 1, 0); N.needsUpdate = true; }; normais(); // margem e fundo sem facetas
  const mat = _matTerra || (_matTerra = matTerra());
  const L = []; { const Q = 30, J = 37; for (let a = 0; a < nx; a += Q) for (let b = 0; b < nz; b += J) { const ii = [], i1 = Math.min(nx, a + Q), j1 = Math.min(nz, b + J); for (let j = b; j < j1; j++) for (let i = a; i < i1; i++) for (let k6 = 0; k6 < 6; k6++) ii.push(I[(j * nx + i) * 6 + k6]); const q = new THREE.BufferGeometry(); for (const n of ['position', 'normal', 'color', 'gm']) q.setAttribute(n, g.attributes[n]); q.setIndex(ii); q.boundingSphere = new THREE.Sphere(new THREE.Vector3(x0 + (a + i1) / 2 * s, 0.6, z0 + (b + j1) / 2 * s), Math.hypot((i1 - a) * s, (j1 - b) * s) / 2 + 3); const m = new THREE.Mesh(q, mat); m.receiveShadow = true; m.matrixAutoUpdate = false; m.fxg = q; m.fxv = 0; m.fxo = 2; /* o último a ser pintado (Fixa.chao) */ scene.add(m); L.push(m); } }
  return { refaz() { enche(); normais(); for (const n of ['position', 'color', 'gm']) g.attributes[n].needsUpdate = true; for (const m of L) m.geometry.attributes.normal = g.attributes.normal; }, fora() { for (const m of L) { scene.remove(m); m.geometry.dispose(); } } };
}
function matTerra() {
  const mat = PX.liso(new THREE.MeshLambertMaterial({ vertexColors: true }));
  mat.onBeforeCompile = sh => { sh.uniforms.uEst = U.est; sh.uniforms.uKf = U.kf;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float gm; varying float vGm; varying vec2 vXz;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGm=gm; vXz=position.xz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vGm; varying vec2 vXz; uniform vec4 uEst;\n' + GPX)
      .replace('#include <color_fragment>', `
      { vec2 G=gpx(vXz); vec3 c=vColor; float n=vn(G*.021)*.62+vn(G*.074+9.)*.38; float gr=step(0.,vGm+(vn(G*.20)-.5)*.34);
        vec3 grass=n<.40?GA:n<.60?GB:GC; grass*=mix(1.,.80,step(c.g,.30));
        grass*=tufo(G);
        grass*=vec3(1.)*uEst.x+vec3(1.10,1.03,.70)*uEst.y+vec3(1.86,.98,.86)*uEst.z+vec3(1.16,.86,1.95)*uEst.w+vec3(1.)*(1.-min(1.,uEst.x+uEst.y+uEst.z+uEst.w)); if(uEst.w>.5){ float nv=vn(G*.055+60.)*.7+vn(G*.16+5.)*.3; if(nv>.50) grass=mix(grass,vec3(.60,.74,.70),nv>.60?.40:.22); } if(vGm>.35) grass=mimo(G,grass,uEst);
        float sp=h21(G+31.); vec3 snd=mix(vec3(.871,.694,.352),vec3(.584,.392,.144),smoothstep(-.7,-2.,vGm)); if(vGm+(vn(G*.20)-.5)*.34>-.12) snd*=.84; snd*=sp>.95?1.07:sp<.04?.92:1.; diffuseColor.rgb*=mix(snd,grass,gr); }`);
  };
  return mat;
}
function buildTerrain(scene) {
  // grama com manchas suaves em dois tons, areia perto da água
  World.ter.b = pedacoTerra(scene, -62, CID + 136 + LX + SX, -44, 74); World.ter.s = pedacoTerra(scene, 14, CID + 136 + LX + SX, -112, -44);
  // água
  const wg = (ax0, ax1, az0, az1, st) => { const n = Math.round((ax1 - ax0) / st), q = Math.round((az1 - az0) / st), p = [], d = [], ix = []; for (let j = 0; j <= q; j++) for (let i = 0; i <= n; i++) { const x = ax0 + i * st, z = az0 + j * st; p.push(x, WATER_Y, z); d.push(WATER_Y - terrainH(x, z)); } for (let j = 0; j < q; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i; if (Math.max(d[a], d[a + 1], d[a + n + 1], d[a + n + 2]) < -0.05) continue; ix.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2); } const w = new THREE.BufferGeometry(); w.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); w.setAttribute('depth', new THREE.Float32BufferAttribute(d, 1)); w.setIndex(ix); return w; };
  const wm = new THREE.ShaderMaterial({ transparent: true, blending: THREE.NoBlending, uniforms: { uKf: U.kf, uTime: U.time, uLight: U.light, uNight: U.night }, vertexShader: 'attribute float depth; varying float vD; varying vec2 vP; void main(){vD=depth;vP=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying float vD; varying vec2 vP; uniform float uTime,uNight; uniform vec3 uLight; ${PX.bayer} ${GPX}
      void main(){ vec2 G=gpx(vP); float T=floor(uTime*5.)/5., d=max(vD,0.), by=(pxB(gl_FragCoord.xy)-.5);
        float dd=d+by*.16; vec3 col=dd<.24?vec3(.24,.70,.76):dd<.52?vec3(.115,.50,.68):vec3(.066,.375,.60);
        float w=vn(vec2(G.x*.055+T*.10,G.y*.30-T*.16)), w2=vn(vec2(G.x*.075-T*.14+20.,G.y*.34+T*.1));
        { vec2 q=G*vec2(.115,.165)+vec2(sin(uTime*.35+G.y*.05)*.5,uTime*.06), qi=floor(q), qf=q-qi; float a=9.,b=9.; for(int i=-1;i<=1;i++) for(int j=-1;j<=1;j++){ vec2 o=vec2(i,j); vec2 h=vec2(h21(qi+o+3.),h21(qi+o+19.)); h=.5+.38*sin(uTime*.55+6.283*h); vec2 r=o+h-qf; float e=dot(r,r); if(e<a){ b=a; a=e; } else if(e<b) b=e; } float cl=sqrt(b)-sqrt(a); if(cl<.085) col=mix(col,col*1.22+vec3(.02,.05,.05),dd<.30?1.:dd<.60?.7:.4); }
        if(w<.22&&w2<.55) col*=.90; if(w>.80&&w2>.52) col=mix(col,vec3(.72,.93,.97),.55); if(w>.86&&w2>.60) col=vec3(.90,.99,1.);
        float k=.10+.055*sin(uTime*1.4+G.x*.07+G.y*.05); if(d<k) col=vec3(.90,.97,.98); else if(d>k+.05&&d<k+.085) col=mix(col,vec3(.75,.93,.96),.75);
        vec3 cw=col*uLight; if(uNight>.05){ // de noite, a lua cintila na água: riscos curtos de prata, que acendem e apagam devagar
          vec2 c=vec2(floor(G.x/7.),floor(G.y/3.)); float h=h21(c+41.), l=sin(uTime*(.7+h*1.3)+h*60.), fx=smoothstep(.50,.78,vn(vec2(G.x*.018-uTime*.02,G.y*.006+3.)));
          vec2 q=vec2(mod(G.x,7.),mod(G.y,3.)); float o=floor(h*37.-floor(h*37./4.)*4.); if(q.y<1.&&q.x>=o&&q.x<o+3.&&h>.62-.30*fx&&d>.14) cw+=vec3(.55,.72,.95)*max(0.,l)*uNight*(.30+.75*fx); cw+=vec3(.05,.10,.18)*fx*uNight; }
        gl_FragColor=vec4(cw,.06);
        #include <colorspace_fragment>
      }` });
  const poe = r => { const w = new THREE.Mesh(wg(...r), wm); w.renderOrder = 1; scene.add(w); return w; }; World.agua = { mat: wm, rio: poe([34, 54, -92, 74, 0.5]), alto: false, refaz(alto) { scene.remove(this.rio); this.rio.geometry.dispose(); this.alto = alto; this.rio = poe([34, 54, -92, 74, 0.5]); } }; for (const r of [[CID + 32, CID + 49, 17, 74, 0.5], [-38, -2, 26, 45, 0.6]]) poe(r);
}

// ruas, calçadas e faixas da mesma cor viram uma peça só por pedaço do mapa
function juntaChao(scene) {
  const G = {}, v = new THREE.Vector3(); for (const m of scene.children.slice()) { if (!m.isMesh || m.isInstancedMesh || !m.material || flatMats[m.userData.fk] !== m.material || m.userData.bd) continue; m.updateMatrix(); const g = m.geometry, p = g.attributes.position; g.computeBoundingBox(); v.addVectors(g.boundingBox.min, g.boundingBox.max).multiplyScalar(0.5).applyMatrix4(m.matrix); const k = m.userData.fk + '|' + Math.floor(v.x / 26) + '|' + Math.floor(v.z / 26); (G[k] = G[k] || []).push(m); }
  for (const k in G) { const L = G[k]; if (L.length < 2) continue; let n = 0, ni = 0; for (const m of L) { n += m.geometry.attributes.position.count; ni += m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count; } const P = new Float32Array(n * 3), N = new Float32Array(n * 3), I = new Uint32Array(ni), T = []; let o = 0, q = 0; for (const m of L) { const p = m.geometry.attributes.position, ix = m.geometry.index; if (m.userData.pk) T.push([m.userData.pk, q, ix ? ix.count : p.count]); if (ix) for (let i = 0; i < ix.count; i++) I[q++] = ix.getX(i) + o; else for (let i = 0; i < p.count; i++) I[q++] = i + o; for (let i = 0; i < p.count; i++, o++) { v.fromBufferAttribute(p, i).applyMatrix4(m.matrix); P[o * 3] = v.x; P[o * 3 + 1] = v.y; P[o * 3 + 2] = v.z; N[o * 3 + 1] = 1; } scene.remove(m); m.geometry.dispose(); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setIndex(new THREE.BufferAttribute(I, 1)); const m = new THREE.Mesh(g, L[0].material); for (const [k, a, n] of T) Parte.trecho(k, m, a, n); m.receiveShadow = true; m.matrixAutoUpdate = false; scene.add(m); }
}

// colisão de uma peça do mapa: se ela é de uma zona, some junto
function colZ(...a) { const c = addCol(...a); if (Zona.cur) Zona.cur.c.push({ a, c }); return c; }
function buildWorld(scene) {
  World.scene = scene; buildTerrain(scene);
  const B = new Batch(14), T = new Batch(14), rnd = mulberry32(777), R = (a, b) => a + rnd() * (b - a);
  const naFaz = (x, z) => x > F1.x0 - 0.5 && x < F1.x0 + F1.w && z > F1.z0 && z < F1.z0 + F1.h + 0.5, naFrente = (x, z) => x > F1.x0 && x < F1.x0 + F1.w && z >= F1.z0 + F1.h && z < 19.5, fora = (x, z) => (x < -36.5 && z < 20.4) || (z < -16.5 && x < 53) || (x > 46.5 && x < 51.6 && z > -16.5 && z < 12.2); // fora: mato em volta, que pode virar terra comprada
  const put = (n, x, z, ry, s, col, batch) => { if (n === 'birch' && Math.abs(x + 35.32) < 0.1 && Math.abs(z - 29.05) < 0.1) return; /* a clareira da roda de viola (js/violeiros.js) */ if (naFaz(x, z) && n !== 'portal') { World.base.push([n, x, z, ry || 0, s || 1]); return; } if (x > 46.5 && z < 12 && (z < -13 ? Norte.vaga(x, z) : batch && Norte.via(x, z) < 0.9)) return; /* as estradas da serra (js/norte.js) */ if (!put.novo && x > 48.4 && ((x > CID + 46 && z > -16) || (z > 4 && lagoa(x, z) < 1.4) || (z > -14.5 && x < CID + 46.1))) return; if (!put.novo && n !== 'ponte' && n !== 'portal' && mudou(x, z)) return; if (fora(x, z) && n !== 'ponte') { World.mata.push([n, x, z, ry || 0, s || 1, col]); return; } if (put.novo !== 2 && x > CID + 112.9 && x < CID + 137 + LX + SX && z > -14 && z < 74) return; const k0 = Parte.k, pk = Zona.cur ? '' : Parte.de(n, x, z); if (batch) { const q = [x, z, n]; q.zn = pk; World.trees.push(q); } Parte.k = pk; (Zona.cur ? Zona.cur.B : batch || B).add(tpl(n), x, Math.max(relevo(x, z), -0.02), z, ry || 0, s || 1); if (col) Array.isArray(col) ? colZ(x, z, col[0], col[1]) : colZ(x, z, col); Parte.k = k0; };
  // --- estrada
  Parte.ob = true; flat(37.2, 13.55, CID + 48.4, 17.45, 0.1, 0xc9b98f, 1); flat(47.8, 13.8, CID + 48.4, 17.2, 0.1, 0x6d7080, 2); flat(CID + 48.1, 13.55, CID + 134 + LX + SX, 17.45, 0.1, 0xc9b98f, 1); flat(CID + 48.1, 13.8, CID + 134 + LX + SX, 17.2, 0.1, 0x6d7080, 2);
  for (let x = 49; x < CID + 132 + LX + SX; x += 2.6) flat(x, 15.42, x + 1.3, 15.58, 0.05, 0xffe9a8, 3); Frente.rua(); Campo.chao(); Norte.chao(); Cidade.chao(); Bairro.chao();
  put('ponte', 42.5, ROAD_Z); flat(36.4, 13.75, 48.6, 17.25, 0.05, 0x6d7080, 4, 0.05); for (let x = 37; x < 48; x += 2.6) flat(x, 15.42, x + 1.3, 15.58, 0.05, 0xffe9a8, 5, 0.055);
  // --- pátios e caminhos da fazenda
  Frente.chao();
  // --- objetos fixos (o que é da fazenda entra na lista World.base e pode ser mudado de lugar)
  put('correio', -22.4, -7.1, 0, 1); put('fardos', -8.3, -9.85, 0, 1); put('fardo', -20.4, 2.4, 0.8, 1); put('caixote', -9.6, -8.6, 0.3, 1); put('caixote', -15.6, -9.4, -0.2, 1); put('banco', -29.6, -8.0, 0.35, 1);

  put.novo = 1; put('doca', -14, 20.1 + LAGO); put('barco', -11.6, 22.6 + LAGO, 0.5); for (let i = 0; i < 9; i++) put('nenufar', -24 + R(-6, 9), 23.4 + LAGO + R(0, 3), R(0, 6), R(0.8, 1.3)); put.novo = 0;
  for (let i = 0; i < 9; i++) { }
  // --- postes (fazenda e cidade)
  const lamp = (x, z, ry) => { put('poste', x, z, ry, 1, 0.14); if (naFaz(x, z)) return; World.lamps.push({ x: x + Math.sin(ry) * 0.56, z: z + Math.cos(ry) * 0.56, zn: Parte.de('poste', x, z) }); };
  lamp(-15.4, -7.4, Math.PI / 2); lamp(-28.6, -8.6, 0); lamp(-21.9, 12.3, 0.4); lamp(10.4, -7.2, -0.8); lamp(23.6, -7.2, 0.4); lamp(-14.4, 12.4, 0.6); lamp(27.0, 8.2, 0.4);
  const put0 = put, lamp0 = lamp;
  { const put = (n, x, ...r) => put0(n, x + CID, ...r), flat = (x0, z0, x1, ...r) => flat0(x0 + CID, z0, x1 + CID, ...r), dirt = (x0, z0, x1, ...r) => dirt0(x0 + CID, z0, x1 + CID, ...r), lamp = (x, ...r) => lamp0(x + CID, ...r); put0.novo = 1;
  for (const x of [51, 57.6, 63.6, 69.4, 80.4, 86.6, 96.7]) lamp(x, 13.0, 0); for (const x of [54, 71, 77.6, 87.4]) lamp(x, 18.6, Math.PI);
  // --- cidade
  const calc = 0xe6decf; flat(49.4, 11.4, 99.4, 13.7, 0.06, 0xcfc5b2, 2); flat(49.6, 11.6, 99.2, 13.5, 0.06, calc, 3); flat(49.4, 17.3, 99.4, 27.6, 0.06, 0xcfc5b2, 1); flat(49.6, 17.5, 99.2, 27.4, 0.06, calc, 2); flat(49.4, 5, 99.4, 12, 0.06, calc, 1);
  for (const [n, hx, hz, m] of [['padaria', 2.4, 2.1], ['restaurante', 2.6, 2.2], ['boutique', 2.5, 2.1], ['mercado', 4.9, 2.9], ['banco', 3, 3, 'banco$'], ['concessionaria', 4.5, 2.9]]) put(m || n, (LOC[n].x - CID), LOC[n].z, 0, 1, [hx, hz]);
  // vagas de carga em frente às lojas
  for (const n of ['padaria', 'restaurante', 'boutique', 'mercado', 'banco', 'concessionaria']) { const w = n === 'mercado' ? 2.4 : 1.7; LOC[n].zx = LOC[n].x; LOC[n].zz = 14.7; flat((LOC[n].x - CID) - w, 13.86, (LOC[n].x - CID) + w, 15.3, 0.15, 0xffffff, 3); flat((LOC[n].x - CID) - w + 0.09, 13.95, (LOC[n].x - CID) + w - 0.09, 15.21, 0.1, n === 'mercado' ? 0x4f8f70 : 0x7b7f92, 4); }
  let sx = 51; let si = 0; while (sx < 99) { const i = si++ % 6, w = 3.6 + (i % 3) * 0.5; put('sobrado' + i, sx + w / 2, 0.6 + (si % 3) * 0.4, 0, 1, [w / 2, 1.7]); sx += w + 0.9; if (si === 3) { put('igreja', sx + 2.6, -1.2, 0, 1.05, [2.6, 3.6]); sx += 6.2; } }
  dirt(50, 3.2, 99, 5, 0.6, 0xe0d6c3, 0xc6baa3);
  sx = 53; while (sx < 97) { const i = si++ % 6; put('sobrado' + i, sx, -9 + (si % 2) * 0.6, 0, 1, [2.2, 1.7]); sx += 6.4 + rnd() * 1.5; }
  // praça
  flat(62.6, 18.6, 82.4, 27, 2.5, 0x8cc757, 5); flat(71.2, 18, 73.8, 27.2, 0.2, calc, 6); flat(62.4, 21.6, 82.6, 23.6, 0.2, calc, 6); { const g = new THREE.Mesh(new THREE.CircleGeometry(3, 40), flatMat(calc, 7)); g.rotation.x = -Math.PI / 2; g.position.set(CID + 72.5, 0.055, 22.6); g.receiveShadow = true; scene.add(g); }
  flat(84.6, 19, 95.2, 26.5, 1.2, 0xe9e4d8, 4); flat(48.9, 18.6, 54.7, 25.6, 1.2, 0xe9e4d8, 4); // calçada de pedrinha, em ondas
  put('fonte', 72.5, 22.6, 0, 1, 1.85); put('coreto', 79.2, 25.2, 0, 1, 2.2); for (const [x, z, r] of [[67.1, 21.1, 0], [78, 21.1, 0], [66.4, 24.2, 0]]) put('banco', x, z, r, 1, [0.7, 0.3]);
  for (const [x, z, n] of [[66.2, 20.1, 'ipe0'], [64.2, 25.9, 'ipe1'], [68.6, 26.7, 'ipe0'], [81, 20.4, 'ipe2'], [79.4, 19.5, 'bush1'], [64.4, 21, 'bush2'], [75.8, 26.7, 'ipe1'], [70.2, 19.3, 'bush1'], [74.9, 19.3, 'bush2']]) put(n, x, z, R(0, 6), n[0] === 'b' ? 0.9 : 0.95, n[0] === 'b' ? 0.4 : 0.35, T);
  for (const [x, z] of [[50.5, 20.6], [61.4, 27.2], [85.6, 20.9], [88.6, 23.6], [90.2, 20.6], [56.6, 28.9], [61.4, 24.2], [52.2, 27.6]]) put('palm', x, z, R(0, 6), R(0.95, 1.15), 0.3, T);
  
  for (const [n, t, y, dz, bg, fg, big] of [['padaria', 'Padaria da Praça', 2.75, 2.2, '#b8702a', '#fff3d6'], ['restaurante', 'Tempero da Serra', 2.75, 2.3, '#a63a2f', '#fff3d6'], ['boutique', 'Boutique Flor', 2.8, 2.2, '#9a4aa8', '#ffeefa'], ['mercado', 'MERCADO', 2.74, 3.02, '#2a6b50', '#fff3d6', 1], ['banco', 'BANCO DO VALE', 3.2, 3.36, '#fff8ea', '#3f8474'], ['concessionaria', 'JACARÉ MULTIMARCAS', 3.2, 3.12, '#23252f', '#f8bf35', 1], ['museu', 'MUSEU DO VALE', 3.16, 3.16, '#fff8ea', '#7a3a2a', 1]]) { const f = big ? F10 : F5, w = pxW(t, f) + 12, m = signMesh(w, big ? 18 : 11, (c, W, H) => { pxPlate(c, W, H, bg, '#2a1a10'); if (big) pxText(c, t, W / 2, 14, fg, f); else pxText(c, t, W / 2, 8, fg, f); }); m.position.set(LOC[n].x, y + 0.2, LOC[n].z + dz); scene.add(m); pinSign(m); Cidade.neon.push([m.material, 0.5, n]); }
  // --- quarteirão novo: museu e largo da feira
   flat(99.4, 11.4, 112.4, 13.7, 0.06, 0xcfc5b2, 2); flat(99.2, 11.6, 112.2, 13.5, 0.06, calc, 3); flat(99.4, 5, 112.4, 12, 0.06, calc, 1); flat(99.4, 17.3, 112.4, 27.6, 0.06, 0xcfc5b2, 1); flat(99.2, 17.5, 112.2, 27.4, 0.06, 0xe2cfae, 2); flat(100.6, 18.3, 111.2, 26.8, 1, calc, 3);
  put('museu', (LOC.museu.x - CID), LOC.museu.z, 0, 1, [4.1, 2.8]); put('sobrado1', 104, 0.8, 0, 1, [2.1, 1.7]); put('sobrado4', 108.6, 0.4, 0, 1, [2.2, 1.7]); dirt(99, 3.2, 112, 5, 0.6, 0xe0d6c3, 0xc6baa3); put('bush1', 111.8, 1.4, 0, 1.1);
  for (let i = 0; i < 3; i++) put('sobrado' + (i + 1) % 6, 101.2 + i * 4.7, -8.8 + (i % 2) * 0.6, 0, 1, [2.2, 1.7]); lamp(110.9, 13.0, 0); lamp(112, 18.4, Math.PI); put('largo', (LOC.feira.x - CID), LOC.feira.z, 0, 1); for (const x of [105.3]) put('floreira', x, 26.7, 0, 1, [0.7, 0.28]); for (const z of [9.2, 11]) put('bush2', 111.2, z, 0, 0.9, 0.36);
  put0.novo = 0; }
  // --- árvores: mata ao fundo e bosque
  const free = (x, z, m) => { if (agua0(x, z) || terrainH(x, z, 0, 1) < -0.05) return false; if (z > 10.4 && z < 20.4) return false; if (x > -36 && x < 36.4 && z > -16.4 && z < 13) return false; if (x > 48.5 && x < 100 && z > -11.8 && z < 28) return false; return true; };
  const KS = ['oak0', 'oak1', 'oak2', 'pine0', 'pine1', 'oak0', 'araucaria', 'birch', 'ipe0', 'ipe1', 'pine0', 'oak1', 'ipe2']; const pts = [];
  const tryT = (x, z, md, kinds, s0, s1) => { if (!free(x, z)) return; for (const q of pts) if (Math.hypot(q[0] - x, q[1] - z) < md) return; pts.push([x, z]); const n = kinds[(rnd() * kinds.length) | 0]; put(n, x, z, R(0, 6), R(s0, s1), 0.35, T); };
  for (let i = 0; i < 560; i++) tryT(R(-52, 114), R(-30, -17), 1.9, KS, 0.95, 1.4);
  for (let i = 0; i < 120; i++) tryT(R(-48, -37), R(-18, 13), 1.9, KS, 0.95, 1.3);
  for (let i = 0; i < 90; i++) tryT(R(-60, 48), R(29, 40), 2.4, KS, 0.9, 1.2);
  for (let i = 0; i < 40; i++) tryT(R(1, 36), R(22.4, 30), 3, ['ipe0', 'ipe1', 'mango', 'oak0', 'birch', 'ipe2'], 0.85, 1.05);
  for (let i = 0; i < 60; i++) tryT(R(47.5, 50), R(-14, 10), 2, KS, 0.9, 1.1); for (let i = 0; i < 60; i++) tryT(R(101, 116), R(-20, 30), 2.2, KS, 0.95, 1.3);
  // pomar entre a lavoura e o rio
  for (const [x, z, n, s] of [[29.4, -2.6, 'mango', 1], [33.2, -1.4, 'mango', 0.95], [28.6, 5.2, 'ipe0', 1.0], [35.2, 6.2, 'ipe1', 1.0], [-34.6, 11.2, 'oak1', 0.95], [-29.6, 11, 'ipe0', 0.95], [-24.4, 11.2, 'birch', 0.85], [-34.6, -9, 'oak0', 1.05], [-33.4, -13.4, 'ipe1', 1.05], [-19.2, -14.8, 'oak2', 1], [-1.4, -14.4, 'ipe0', 1.05], [3.6, -14.8, 'oak1', 1], [8.8, -14.2, 'ipe1', 1], [11.4, -14.8, 'pine0', 1], [35.4, -14.6, 'araucaria', 1], [-30.6, -14.6, 'mango', 1]]) put(n, x, z, R(0, 6), s, 0.4, T);
  // arbustos, pedras, flores, capim
  const gfree = (x, z) => { if (agua0(x, z) || terrainH(x, z, 0, 1) < -0.1) return false; if (z > 13.1 && z < 17.9) return false; if (tileNear(x, z)) return false; if (x > LOC.pasto.x0 - 0.5 && x < LOC.pasto.x1 + 0.6 && z > LOC.pasto.z0 - 0.5 && z < LOC.pasto.z1 + 0.5) return false; const inR = (a, b, c, d) => x > a && x < c && z > b && z < d; if (inR(-20, -11, -16, 14.2) || inR(-31.6, -9.2, 36, -5.4) || inR(23.6, -7.4, 26.9, 14.2) || inR(26, 8, 37, 13.2) || inR(29.6, -0.2, 35.2, 5.4) || inR(-18, -11, -4, -6.6) || inR(-4.4, -12.4, 10, -6.6) || inR(-11.4, 10, -4.8, 14.2) || inR(-28.6, -14.4, -22, -7) || inR(-16, -15, -6.4, -9) || inR(12, -14, 35, -7) || inR(48.8, -11.6, 100, 28)) return false; return true; };
  const tileNear = (x, z) => x > -12.4 && x < 24.2 && z > -5 && z < 8.9;
  for (let i = 0; i < 150; i++) { const x = R(-50, 114), z = R(-24, 30); if (gfree(x, z)) put(['bush0', 'bush1', 'bush2', 'rock0', 'rock1', 'bush0'][i % 6], x, z, R(0, 6), R(0.8, 1.25), 0.4); }
  const S2 = new Batch(20); const sp2 = (n, x, z) => { if (naFaz(x, z) || naFrente(x, z) || (fora(x, z) && x < 37) || (x < -36.5 && z > 19 && z < 21.2) || (n === 'junco' && x < 49 && z < 13)) { World.tuf.push([n, x, z]); return; } if (mudou(x, z) || ralo(n, x, z)) return; const v = PX.snap(new THREE.Vector3(x, relevo(x, z), z)); S2.add(spr(n, 0.6), v.x, v.y, v.z, 0, 1); }; for (let i = 0; i < 1000; i++) { const x = R(-46, 50), z = R(-18, 27); if (naFaz(x, z) || gfree(x, z)) sp2('tufo' + (i % 3), x, z); R(0, 6); R(0, 1); }
  for (let i = 0; i < 460; i++) { const cx = R(-46, 50), cz = R(-18, 27), n = (rnd() * 4) | 0; for (let k = 0; k < 2; k++) { const x = cx + R(-0.9, 0.9), z = cz + R(-0.9, 0.9); if (k === 0 && (naFaz(x, z) || gfree(x, z))) sp2('flor' + n, x, z); } }
  for (let i = 0; i < 80; i++) { const z = R(-18, 26), s = rnd() < 0.5 ? -1 : 1, x = RIVER(z) + s * R(3.6, 4.4); if (Math.abs(z - 15.5) > 2.6) sp2('junco', x, z); }
  Frente.planta(put, T, S2); Cidade.planta(put, T, lamp); Cidade.S(900, S2); Campo.planta(put, T, S2); Bairro.planta(put, T, S2, lamp); Detalhe.planta(put, T, S2); Detalhe.tufos(); Cresce.planta(put, T, S2, lamp);
  Norte.planta(B, T, S2);
  B.finish(scene, true, null, 1); T.finish(scene, true, null, 1); S2.finish(scene, false, Spr.mat, 1);
  Zona.fim(scene); juntaChao(scene); Parte.fecha(scene);
  // poças de luz dos postes e das janelas
  const gm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, premultipliedAlpha: true, uniforms: { uNight: U.night, uF: { value: .42 }, uQ: PX.quarto }, polygonOffset: true, polygonOffsetFactor: -20, polygonOffsetUnits: -40, vertexShader: ACENDE + 'uniform float uNight; varying float vN; varying vec2 vU,vQ; void main(){vU=uv*2.-1.; vec4 w=modelMatrix*instanceMatrix*vec4(position,1.); vQ=w.xz; vN=acd((modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xz,uNight); gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: 'uniform vec4 uQ; varying float vN; varying vec2 vU,vQ; uniform float uF; void main(){ if(vQ.x<uQ.x||vQ.y<uQ.y||vQ.x>uQ.z||vQ.y>uQ.w) discard; float d=max(0.,1.-length(vU)); d=d*d*(3.-2.*d); gl_FragColor=vec4(vec3(1.,.47,.10)*d*uF*vN,0.);}' });
  World.glowMat = gm; brilho([]);
}

// mapa de luz: cada lâmpada clareia de verdade plantas, bichos e gente em volta (lido no quadro final)
function luzesDaTela(gl) {
  if (!PX.luzSc) { PX.luzSc = new THREE.Scene(); PX.luzM = new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, premultipliedAlpha: true, uniforms: { uQ: PX.quarto, uNight: U.night }, vertexShader: ACENDE + 'uniform float uNight; attribute float fo; varying vec2 vU,vQ; varying float vF,vN; void main(){vU=uv*2.-1.; vF=fo; vN=acd((modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xz,uNight)/max(uNight,.01); vec4 w=modelMatrix*instanceMatrix*vec4(position,1.); vQ=w.xz; gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: 'uniform vec4 uQ; varying vec2 vU,vQ; varying float vF,vN; void main(){ if(vQ.x<uQ.x||vQ.y<uQ.y||vQ.x>uQ.z||vQ.y>uQ.w) discard; float d=max(0.,1.-length(vU)); d=smoothstep(0.,.8,d)*.68*vN; gl_FragColor=vec4(d*(1.-vF),d*vF,0.,0.);}' }); PX.luzG = new THREE.PlaneGeometry(2, 2); }
  if (PX.luzI) { PX.luzSc.remove(PX.luzI); PX.luzI.dispose(); PX.luzG.dispose(); PX.luzG = new THREE.PlaneGeometry(2, 2); } PX.luzL = gl; PX.luzG.setAttribute('fo', new THREE.InstancedBufferAttribute(new Float32Array(Math.max(1, gl.length)), 1)); const m = PX.luzI = new THREE.InstancedMesh(PX.luzG, PX.luzM, Math.max(1, gl.length)), o = new THREE.Object3D(); gl.forEach((l, i) => { o.position.set(l[0], 0.5, l[1]); o.rotation.x = -Math.PI / 2; o.scale.set(l[2] * 1.95, l[3] * 1.95, 1); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.count = gl.length; m.frustumCulled = false; PX.luzSc.add(m);
}
function brilho(faz) { // poças de luz no chão, à noite
  World.faz = faz; if (Avo.on) faz = SitioVo.luz; else if (typeof Cap !== 'undefined' && Cap.on && Cap.luz) faz = [...faz, ...Cap.luz]; if (typeof Memoria !== 'undefined' && !Avo.on) faz = [...faz, ...Memoria.luzes()];
  const lz = [...World.lamps.filter(l => Zona.vale(l.zn)), ...(typeof Livre === 'undefined' ? [] : Livre.lamps())], gl = [...lz.map(l => [l.x, l.z, 2.7, 2.4, l.y === undefined ? 2.42 : 0]), ...faz, ...(typeof Patio === 'undefined' ? [] : Patio.luz), ...(typeof Rancho === 'undefined' ? [] : Rancho.luz), ...(typeof Gar === 'undefined' || !S ? [] : Gar.luz()), ...Cidade.luz, ...Campo.luz, ...Norte.luz, ...Bairro.luz, ...(typeof Neg === 'undefined' ? [] : Neg.luz), ...['padaria', 'restaurante', 'boutique'].map(n => [LOC[n].x, 12.7, 3, 1.7]), [LOC.mercado.x, 12.8, 5.6, 2], [LOC.banco.x, 12.8, 3, 1.6], [LOC.concessionaria.x, 12.8, 5.2, 2.2], [LOC.museu.x, 12.8, 4.6, 2]].filter(l => Parte.claro(l[0], l[1])).concat(Cresce.luzes()); if (World.glow) { World.scene.remove(World.glow); World.glow.dispose(); }
  const gi = new THREE.InstancedMesh(World.glowG || (World.glowG = new THREE.PlaneGeometry(2, 2)), World.glowMat, gl.length), o3 = new THREE.Object3D(); Lume.mapa(gl); gl.forEach((l, i) => { o3.position.set(l[0], 0.07, l[1]); o3.rotation.x = -Math.PI / 2; o3.scale.set(l[2], l[3], 1); o3.updateMatrix(); gi.setMatrixAt(i, o3.matrix); }); gi.frustumCulled = false; gi.renderOrder = 2; World.scene.add(gi); World.glow = gi;
  // a lâmpada acesa, vista por cima da cúpula
  if (!World.haloM) { World.haloM = World.glowMat.clone(); World.haloM.uniforms.uNight = U.night; World.haloM.uniforms.uF = { value: 1.5 }; World.haloM.depthTest = false; } if (World.halo) { World.scene.remove(World.halo); World.halo.dispose(); }
  const P = [...lz.filter(l => l.y === undefined).map(l => [l.x, 2.42, l.z]), ...[...faz, ...Norte.luz, ...(typeof Patio === 'undefined' ? [] : Patio.luz), ...(typeof Rancho === 'undefined' ? [] : Rancho.luz)].filter(l => l[4] && l[5]).map(l => [l[0], l[4], l[1], l[5]])], ha = new THREE.InstancedMesh(World.glowG, World.haloM, Math.max(1, P.length)); P.forEach((l, i) => { const q = l[3] || 1; o3.position.set(l[0], l[1], l[2]); o3.rotation.set(-PX.tilt, 0, 0); o3.scale.set(0.42 * q, 0.36 * q, 1); o3.updateMatrix(); ha.setMatrixAt(i, o3.matrix); }); ha.count = P.length; ha.frustumCulled = false; ha.renderOrder = 7; World.scene.add(ha); World.halo = ha;
}

// ---------- luz do dia ----------
const SKY = [ // hora, sol, intensidade, céu, chão, intens. ambiente, névoa
  [0, 0xa9bcff, 1.15, 0x7d95e6, 0x46538a, 1.75, 0x2c3a68, 1], [4.8, 0xb0c2ff, 1.1, 0x889ce8, 0x4c588c, 1.75, 0x36437a, 1], [6.2, 0xffb98a, 1.7, 0xc9c4ee, 0x7d7a80, 1.45, 0xf2c9b0, 0.35], [8, 0xffe6bd, 2.5, 0xcfe6ff, 0x9aa878, 1.6, 0xcfe8f2, 0],
  [12, 0xfff4e0, 2.75, 0xd4ebff, 0xa2b184, 1.65, 0xcdeaf5, 0], [16, 0xffe9c4, 2.6, 0xd2e6ff, 0xa5a884, 1.6, 0xd6e6ea, 0], [17.8, 0xffc487, 2.4, 0xf2dcec, 0xa9a184, 1.62, 0xf8d9b4, 0.12], [19.2, 0xff9f74, 1.6, 0xc3b0ea, 0x7a7190, 1.5, 0xd8a8b8, 0.65], [20.6, 0xaebcff, 1.2, 0x869ae8, 0x4c588c, 1.75, 0x46548e, 1], [24, 0xa9bcff, 1.15, 0x7d95e6, 0x46538a, 1.75, 0x2c3a68, 1]];
// o que a luz faz por cima do desenho: sombra de nuvem, raios de sol, brilho e tom dourado
const _solC = new THREE.Color(), CLIMA = { molhou: -999, ang: 0, nuvem: 0, raio: 0, brilho: .5, ouro: 0, sol: _solC, dentro: false };
function clima(h, rain, sol) {
  const n = U.night.value, d = 1 - n, man = smooth(5.6, 6.8, h) * (1 - smooth(8.6, 11, h)), tar = smooth(15, 17.2, h) * (1 - smooth(18.6, 19.6, h)), T = U.time.value; if (rain > .3) CLIMA.molhou = T; const dT = clamp(T - (CLIMA.t0 || T), 0, .25); CLIMA.t0 = T; U.chuva.value = rain; U.molha.value = clamp(U.molha.value + (rain > .3 ? dT / 9 : -dT / 45), 0, 1); const pos = 1 - smooth(25, 70, T - CLIMA.molhou); CLIMA.ang = h > 5.4 && h < 19.6 ? lerp(.60, -.60, (h - 5.4) / 14.2) : lerp(-.60, .60, ((h + 4.4) % 24) / 9.8); /* de dia o sol, de noite a lua */ const den = Dentro.on && !Avo.on && !Dentro.ar(), esc = den && !!Dentro.def.escuro; CLIMA.dentro = !!den && !esc;
  CLIMA.chuva = den ? 0 : rain; U.espelho.value = den ? Dentro.def.lustro || 0 : U.molha.value; /* chão que reflete: molhado lá fora, polido no museu */ if (den) { CLIMA.nuvem = CLIMA.raio = 0; CLIMA.brilho = esc ? 1.1 : lerp(.55, .8, n); CLIMA.ouro = esc ? 0 : .25; _solC.set(0xffe2b0); if (Dentro.def.raio) Object.assign(CLIMA, Dentro.def.raio(n)); PX.clima = CLIMA; return; }
  CLIMA.nuvem = d * (1 - sol) * .85; CLIMA.raio = (d * .60 + n * .56 + Math.max(man, tar) * .36) * (1 + pos * .3) * (1 - sol) * (1 - U.nevoa.value * .5) * (mode === 'obra' ? .4 : 1) * (Cap.on && Cap.cena && Cap.cena.breu ? 1 - Cap.cena.breu : 1); CLIMA.brilho = lerp(.30, 1.05, n) + Math.max(man, tar) * .18; CLIMA.ouro = Math.max(man * .7, tar) * (1 - sol) * .9; _solC.copy(sun.color).lerp(_ca.set(0xffc27a), Math.max(man, tar) * .6); PX.clima = CLIMA;
}
const _sx = new THREE.Vector3(), _sy = new THREE.Vector3(), _sz = new THREE.Vector3();
const sun = new THREE.DirectionalLight(0xffffff, 2.5), hemi = new THREE.HemisphereLight(0xffffff, 0x888888, 1.5); const _ca = new THREE.Color(), _cb = new THREE.Color(), fogCol = new THREE.Color();
function setupLight(scene) { sun.castShadow = true; sun.shadow.mapSize.set(Fixa.LX, Fixa.LY); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.035; sun.shadow.radius = 1; scene.add(sun, sun.target, hemi); scene.fog = new THREE.Fog(0xcfe8f2, 900, 1000); scene.background = fogCol; }
// ceu e sol: o quanto está nublado (js/nublado.js). Sem eles, só a chuva conta
function setDay(h, rain, focus, half, ceu, sol) { if (ceu === undefined) ceu = sol = rain;
  let i = 0; while (i < SKY.length - 2 && SKY[i + 1][0] <= h) i++; const a = SKY[i], b = SKY[i + 1], t = smooth(0, 1, (h - a[0]) / (b[0] - a[0]));
  sun.color.set(a[1]).lerp(_ca.set(b[1]), t); sun.intensity = lerp(a[2], b[2], t) * (1 - ceu * 0.45); hemi.color.set(a[3]).lerp(_ca.set(b[3]), t); hemi.groundColor.set(a[4]).lerp(_ca.set(b[4]), t); hemi.intensity = lerp(a[5], b[5], t) * (1 - ceu * 0.05);
  fogCol.set(a[6]).lerp(_ca.set(b[6]), t).lerp(_cb.set(0x9fb2c2), ceu * 0.4); World.scene.fog.color.copy(fogCol); U.night.value = lerp(a[7], b[7], t);
  U.light.value.copy(hemi.color).multiplyScalar(hemi.intensity * 0.36).add(_ca.copy(sun.color).multiplyScalar(sun.intensity * 0.2)); U.rim.value.copy(hemi.color).multiplyScalar(0.9);
  Est.luz(sun, hemi); clima(h, rain, sol);
  // o sol anda junto com o relógio, de 10 em 10 minutos, para a sombra não cintilar
  const hq = Math.floor(h * 6) / 6, day = hq > 5.4 && hq < 19.6, k = day ? (hq - 5.4) / 14.2 : ((hq + 4.4) % 24) / 9.8, az = lerp(-0.85, 0.85, k), el = day ? 0.62 + Math.sin(k * Math.PI) * 0.24 : 0.95;
  _sz.set(-Math.sin(az) * Math.cos(el) * 40, Math.sin(el) * 44, (Math.cos(az) * Math.cos(el) * 0.75 + 0.12) * 40); const L = _sz.length(), alto = Math.min(half, Math.ceil(gHalf() * 0.76 + 5.4)), baixo = Math.min(half, Math.ceil(gHalf() * 0.76 + 2.4)), ts = half * 2 / 1024, ty = (alto + baixo) / 1024, lx = Fixa.LX / 2 * ts, ly = (Fixa.LY - 1024) / 2 * ty; _sx.set(0, 1, 0).cross(_sy.copy(_sz).divideScalar(L)).normalize(); _sy.cross(_sx);
  { const a = Fixa.ancora(focus, _sx, _sy, lx, alto + ly, baixo + ly, hq + '|' + half + '|' + alto); sun.target.position.set(a.x, 0, a.z); } // a folha da sombra é maior que a tela, com pontos do mesmo tamanho: a luz só anda quando a câmera sai da folga (js/leveza.js)
  for (const v of [_sx, _sy]) { const q = sun.target.position.dot(v), t1 = v === _sx ? ts : ty; sun.target.position.addScaledVector(v, Math.round(q / t1) * t1 - q); } sun.position.copy(sun.target.position).add(_sz); sun.target.updateMatrixWorld();
  Fixa.parte(focus, _sx, _sy, ts, ty, baixo + ly); const c = sun.shadow.camera; if (c.right !== lx || c.top !== alto + ly) { c.left = -lx; c.right = lx; c.top = alto + ly; c.bottom = -baixo - ly; c.near = 1; c.far = 110; c.updateProjectionMatrix(); }
}
