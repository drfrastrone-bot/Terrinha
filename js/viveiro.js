'use strict';
// ============================================================
// viveiro.js — a vida do lago de cada fazenda (3.54)
//   Peixe: quem pesca no rio ou no lago do vale pode levar o peixe para o próprio lago. Ele aparece nadando, e dá para pescar de volta quando quiser
//     S.lgp = { peixe: quantos }. Ninguém nasce ali sozinho, e peixe pescado de volta não dá experiência e vale o menor preço dele: assim, levar para casa nunca rende mais do que vender no rio
//   Beira: taboa e vitória-régia nascem sozinhas onde a margem é de capim. Os bichos da água e das flores (js/fauna.js) vêm também para cá
// ============================================================
const Viveiro = {
  L: () => S && S.lgp || {}, n() { let n = 0; for (const k in this.L()) n += this.L()[k]; return n; },
  cabe: () => clamp(Math.floor(Lago.N[2] / 4 / 3), 2, 24), // um peixe a cada três metros de água
  aberto() { if (Visita.on || Lago.sv !== S) return false; return Lago.N[2] > 12; },
  poe(id) { S.lgp = Object.assign({}, S.lgp, { [id]: (this.L()[id] || 0) + 1 }); stat('povoou', 1); },
  tira(id) { const o = Object.assign({}, S.lgp); if (!o[id]) return; if (!--o[id]) delete o[id]; if (Object.keys(o).length) S.lgp = o; else delete S.lgp; },
  escolhe() { const T = []; for (const k in this.L()) for (let i = 0; i < this.L()[k]; i++) T.push(k); return T.length ? PEIXE[pick(T)] : null; },
  // vem de cópia ou de código: só peixe que existe, e em quantidade que cabe em um lago
  limpa(o) { const L = o.lgp; if (L === undefined) return; if (!L || typeof L !== 'object' || Array.isArray(L)) { delete o.lgp; return; } let t = 0; for (const k of Object.keys(L)) { const n = Math.min(24 - t, Math.floor(+L[k])); if (!PEIXE[k] || !(n > 0)) delete L[k]; else { L[k] = n; t += n; } } if (!t) delete o.lgp; },
  torta(o) { if (o.lgp === undefined) return false; const q = { lgp: o.lgp && typeof o.lgp === 'object' ? JSON.parse(JSON.stringify(o.lgp)) : o.lgp }; this.limpa(q); return JSON.stringify(q.lgp) !== JSON.stringify(o.lgp); },
  nivel: (x, z) => Terreno.agua(x, z) ? 0.0 : WATER_Y,
};
// ---------- pescar no próprio lago ----------
{
  Pesca.funda = (x, z) => Terreno.agua(x, z) ? Terreno.fundo(x, z) > 0.42 && Viveiro.n() > 0 && !Visita.on : terrainH(x, z) < WATER_Y - 0.1;
  Pesca.meu = function () { return this.a && Terreno.agua(this.a[0], this.a[1]); };
  const s = Pesca.sorteia; Pesca.sorteia = function (onde) { return onde === 'meu' || !onde && this.st && this.meu() ? Viveiro.escolhe() || PEIXES[0] : s.call(this, onde); };
  const f = Pesca.fisga; Pesca.fisga = function () { f.call(this); if (this.meu() && this.p.id === 'garrafa') this.p = Viveiro.escolhe() || PEIXES[0]; };
  const c = Pesca.comeca; Pesca.comeca = function (a) { c.call(this, a); if (this.a) this.wy = Viveiro.nivel(this.a[0], this.a[1]); };
  const g = Pesca.pegou; Pesca.pegou = function () {
    if (!this.meu() || Dupla.du) { g.call(this); return; } const p = this.p, v = cent(p.v * 0.75 * (1 + S.lv * 0.05)), v0 = Real.velho(p, 'v'), cm = Math.round(lerp(p.cm[0], p.cm[1], 0.2)), [x, z] = this.a; this.para(); Viveiro.tira(p.id); spark(P.x, 1.7, P.z, [0xffe27a, 0xffffff, 0xa8e0f4], 14, { s: 2.2, up: 2.6, r: 0.06, l: 0.8 });
    Gesto.ergue(Gesto.figura(42, 24, q => pintaPeixe(q, p, Math.round((42 - p.L - 6) / 2), Math.round((24 - p.H - 6) / 2))), [x, 0.2, z], () => sheet(Gesto.ficha({ tag: 'Do seu lago', cl: 'pei', im: `<img alt="" src="${fotoPeixe(p.id)}">`, nm: p.nm, tx: `${cm} cm. Ele já é seu: pode voltar para a água quando quiser.`, bt: `<button class="btn go" data-s="volta" data-v>Devolver ao lago</button><button class="btn" data-s="guarda">${svg('panela')}Para a cozinha</button><button class="btn" data-s="vende">Vender ${rs(v)}</button>` }), { c: 'fala', lock: true, f: q => { closeSheet(); if (q === 'guarda') { S.pf = (S.pf || 0) + (v0 > 200 ? 2 : 1); Snd.play('compra'); toast('Peixe fresco guardado para cozinhar.'); } else if (q === 'vende') cash(v, 'pesca'); else { Viveiro.poe(p.id); spark(x, 0.1, z, [0xffffff, 0xa8e0f4], 14, { s: 1.6, up: 2, r: 0.07, l: 0.5 }); Snd.play('peixe'); } saveLocal(); } })); if (Gesto.on) Gesto.on.px = p.id;
  };
}
// o botão a mais na ficha de quem pescou fora: levar para casa
{ const f = Gesto.ficha; Gesto.ficha = function (o) { const p = Pesca.p; if (o.cl === 'pei' && p && PEIXE[p.id] && /data-s="solta"/.test(o.bt) && Viveiro.aberto()) o = Object.assign({}, o, { bt: o.bt.replace('<button class="btn" data-s="guarda"', `<button class="btn" data-s="lago" ${Viveiro.n() < Viveiro.cabe() ? '' : 'disabled'}>${Viveiro.n() < Viveiro.cabe() ? 'Levar para o seu lago' : 'Seu lago está cheio'}</button><button class="btn" data-s="guarda"`), cl: 'pei q4' }); return f.call(this, o); }; }
// ---------- os vultos na água de casa ----------
{
  const o = Vulto.onde, a = Vulto.agua, b = Vulto.beira; Vulto.onde = (x, z) => Terreno.agua(x, z) ? 'meu' : o(x, z); Vulto.agua = (x, z, r) => Terreno.on && x < 40 && Terreno.agua(x, z) ? Terreno.fundo(x, z) > 0.3 && Viveiro.n() > 0 && [[r, 0], [-r, 0], [0, r], [0, -r]].every(([u, v]) => Terreno.fundo(x + u, z + v) > 0.12) : a(x, z, r); Vulto.beira = function (x, z) { return Terreno.agua(x, z) || b.call(this, x, z); };
  const q = Pesca.pode; Pesca.pode = function (p, lg) { return lg === 'meu' ? !!Viveiro.L()[p.id] : q.call(this, p, lg); };
}
Object.assign(Florada, {
  // taboa na beirada de capim e vitória-régia no fundo, sempre nos mesmos lugares
  beira() { const L = [], { CH, CB, AG } = Sitio, pv = mode === 'obra'; if (!Terreno.sd) return L; for (let j = 0; j < CHH; j++) for (let i = 0; i < CW; i++) { const o = j * CW + i; if (CH[o] !== 10 || CB[o] > 8 || (!pv && AG[o] !== 2)) continue; const h = ((i * 73856093) ^ (j * 19349663)) >>> 0, x = FZ.x0 + (i + 0.5) / 2, z = FZ.z0 + (j + 0.5) / 2, f = Terreno.fundo(x, z), k = h % 100, tu = ((((i >> 2) * 83492791) ^ ((j >> 2) * 297657976)) >>> 0) % 10; if (f < 0.42 && tu < 4 && k < 34) { let pa = 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [-2, 0], [0, 2], [0, -2]]) if (CH[o + a + b * CW] === 9) pa = 1; if (!pa) L.push([-1 - o, k % 2 ? 'ag_taboa' : 'ag_taboa2', x, z + 0.16, k % 3 ? 1 : -1]); } else if (f > 0.85 && !CB[o] && tu > 4 && k < 11) L.push([-1 - o, k < 5 ? 'ag_vitoria2' : 'ag_vitoria', x, z + 0.1, k % 2 ? 1 : -1]); }
    // um mourão em cada canto da passarela
    const p = (i, j) => i >= 0 && j >= 0 && i < CW && j < CHH && CH[j * CW + i] === 9; for (let j = 0; j < CHH; j++) for (let i = 0; i < CW; i++) if (p(i, j)) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) if (!p(i + a, j) && !p(i, j + b)) L.push([-1 - (j * CW + i), 'ag_mourao', FZ.x0 + (i + 0.5 + a * 0.36) / 2, FZ.z0 + (j + 0.5 + b * 0.5) / 2 + 0.12, 1]); return L; },
});
{ const l = Florada.lista; Florada.lista = function () { return Terreno.on && Sitio.TT ? l.call(this).concat(this.beira()) : l.call(this); }; }
// ---------- onde mais o terreno novo conta ----------
{ const f = Quintal.flores; Quintal.flores = function () { const n = this.fl; const r = f.call(this); if (n === null && Terreno.on && Zero.tem('banca')) { this.fl = Math.min(8, this.fl + Math.floor(Florada.perto(LOC.banca.x, LOC.banca.z, 7))); return this.fl * 0.015; } return r; }; }
{ const c = Quintal.cenario; Quintal.cenario = function () { const b = c.call(this); if (b || !Terreno.on || Dentro.on || Visita.on) return b; for (const [x, z] of [[0, 0], [2, 0], [-2, 0], [0, 1.6], [0, -1.6], [3.4, 0.6], [-3.4, 0.6]]) if (Terreno.agua(camX + x, camZ + z)) return 'Lago da fazenda'; return Florada.perto(camX, camZ, 3.4) >= 3 ? 'Canteiro' : ''; }; }
// a dois: enquanto uma pessoa cava, a outra vê o buraco crescer sem refazer a fazenda inteira a cada pazada
{ const r = Duo.renova; Duo.renova = function (R, ob) { if (R.has('lay')) { const L = Object.assign({}, S.lay), ag = L.ag; delete L.ag; const k = JSON.stringify(L); if (k === this.lyk && Terreno.on) { R = new Set(R); R.delete('lay'); Terreno.dec(ag, Sitio.AG); Terreno.limpa(); Terreno.redo(1); Lago.conta(); Lago.suja(); } this.lyk = k; } return r.call(this, R, ob); }; }
