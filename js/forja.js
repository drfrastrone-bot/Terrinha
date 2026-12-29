'use strict';
// ============================================================
// forja.js — Ferraria: com o ferro e o carvão da lavra a pessoa faz os próprios pregos, as vigas e as ferramentas de ferro
// Sopra o fole, tira o ferro na cor certa, malha na bigorna e esfria na água. Nada se perde: parar devolve tudo
// Usa o painel e o botão da mão na massa (oficio.js): enquanto a pessoa forja, Oficio.on tem fz = 1 e quem manda é a Forja
// Peça de Arrumar: 'forja', só depois da lavra. S.ofi.forja = onde fica, em quem não começou do zero
// Forja.vl = 1: a pessoa está na forja velha, na frente da lavra (velha.js). O jeito de trabalhar é o mesmo; muda o lugar, a lista e quantos cabem por vez
// S.fj = { r: receita, n: quantas } o que está no fogo, devolvido se o jogo fechar · S.fer.machado e S.fer.picareta = 2, de ferro
// ============================================================
IC.bigorna = icPx(['............', '..xxxxxxxxx.', 'xxxxxxxxxxx.', '.xxxxxxxxxx.', '...xxxxxxx..', '....xxxxx...', '.....xxx....', '.....xxx....', '....xxxxx...', '...xxxxxxx..', '..xxxxxxxxx.', '............']);
IC.fogo = icPx(['.....x......', '.....xx.....', '....xxx.....', '...xxxx..x..', '..xxxxx.xx..', '..xxxxxxxxx.', '.xxxxx.xxxx.', '.xxxx..xxxx.', '.xxx....xxx.', '.xxx....xxx.', '..xxx..xxx..', '...xxxxxx...']);
// i: material de uma vez só · q: quantos saem · fer: ferramenta, uma só
const RECF = [
  { id: 'prego', nm: 'Pregos', i: { ferro: 1, carvao: 1 }, q: 25, ds: 'Um ferro vira uma mão cheia de pregos.' },
  { id: 'parafuso', nm: 'Parafusos', i: { ferro: 1, carvao: 1 }, q: 8, ds: 'Segura o que balança: portão, máquina e motor.' },
  { id: 'viga', nm: 'Viga de aço', i: { ferro: 4, carvao: 2 }, q: 1, ds: 'Segura galpão, fábrica e galeria funda.' },
  { id: 'picareta2', nm: 'Picareta de ferro', i: { ferro: 6, carvao: 3, madeira: 4 }, q: 1, fer: 'picareta', ds: 'Quebra qualquer pedra com uma batida a menos.' },
  { id: 'machado2', nm: 'Machado de ferro', i: { ferro: 6, carvao: 3, madeira: 4 }, q: 1, fer: 'machado', ds: 'Derruba qualquer árvore com uma machadada a menos.' }];
const RECFB = {}; RECF.forEach(r => RECFB[r.id] = r);
{
  const pd = [0x6e6878, 0xb0a8b6], fe = [0x3a4256, 0x8b97ac], W1 = [0x6f4828, 0xb07a44], W2 = [0x7f542e, 0xc89058], tj = [0x9a4630, 0xc46a4a];
  model('fj_bigorna', g => { g.c(0.27, 0.31, 0.4, 0, 0, 0, [0x6a4228, 0xa8703e], { seg: 12 }); g.c(0.275, 0.29, 0.05, 0, 0.1, 0, 0x3a4256, { seg: 12 }); g.c(0.25, 0.25, 0.015, 0, 0.4, 0, 0xd9a462, { seg: 12 }); g.b(0.42, 0.08, 0.26, 0, 0.41, 0, fe, { r: 0.01 }); g.b(0.22, 0.12, 0.17, 0, 0.48, 0, 0x3a4256, { r: 0.01 }); g.b(0.56, 0.15, 0.25, 0.06, 0.59, 0, [0x4a5468, 0x9aa6bc], { r: 0.02 }); g.b(0.56, 0.02, 0.25, 0.06, 0.735, 0, 0xd4deea, { r: 0 }); g.c(0.015, 0.1, 0.32, -0.36, 0.67, 0, [0x9aa6bc, 0x5d6880], { seg: 10, axis: 'x', sz: 1 }); });
  model('fj_fole', g => { g.b(0.62, 0.05, 0.44, 0, 0, 0, W1, { r: 0.01 }); for (let i = 0; i < 4; i++) g.b(0.54 - (i % 2) * 0.07, 0.075, 0.38 - (i % 2) * 0.06, 0, 0.05 + i * 0.07, 0, i % 2 ? 0x5a2c22 : 0x8a4632, { r: 0 }); g.b(0.64, 0.05, 0.46, 0, 0.33, 0, W2, { r: 0.01 }); g.b(0.08, 0.05, 0.3, 0.2, 0.36, 0.32, W2, { r: 0 }); for (const s of [-1, 1]) g.b(0.05, 0.055, 0.05, s * 0.24, 0.34, 0.16, 0xd9b04a, { r: 0 }); });
  model('forja', g => {
    g.b(3.7, 0.05, 2.9, 0, 0, -0.42, 0x7d766c, { r: 0 }); for (let j = 0; j < 5; j++) for (let i = 0; i < 6; i++) g.b(0.56, 0.02, 0.52, -1.52 + i * 0.61 + (j % 2 ? 0.1 : -0.06), 0.04, -1.56 + j * 0.58, [0xa39a8d, 0xb3aa9c, 0x958c80, 0xaba293][(i * 3 + j * 2) % 4], { r: 0 });
    g.b(3.4, 1.9, 0.12, 0, 0.05, -1.78, 0x6a4228, { r: 0 }); for (let i = 0; i < 11; i++) g.b(0.28, 1.86, 0.05, -1.54 + i * 0.308, 0.07, -1.71, i % 3 ? [0x8a5a34, 0xb9824c] : [0x7d5030, 0xa87342], { r: 0 }); for (const s of [-1, 1]) { g.b(0.18, 2.1, 0.18, s * 1.7, 0, -1.74, W1, { r: 0.01 }); g.b(0.15, 1.95, 0.15, s * 1.72, 0, -0.66, W1, { r: 0.01 }); g.b(0.1, 0.1, 1.2, s * 1.71, 1.9, -1.2, W2, { r: 0 }); } g.b(3.6, 0.14, 0.14, 0, 1.94, -0.66, W2, { r: 0 });
    // telhado de telha de barro, uma água só
    g.push(0, 2.36, -1.24, 0, 1, 0.3); g.b(3.86, 0.07, 1.5, 0, -0.05, 0, 0x7a3a24, { r: 0 }); for (let i = 0; i < 16; i++) { g.c(0.13, 0.13, 1.52, -1.83 + i * 0.244, 0.05, 0, i % 3 === 1 ? [0xb0502f, 0xdc7f52] : [0xa8482a, 0xd07048], { axis: 'z', seg: 8 }); g.c(0.135, 0.135, 0.03, -1.83 + i * 0.244, 0.05, 0.3, 0x8a3a22, { axis: 'z', seg: 8 }); g.c(0.135, 0.135, 0.03, -1.83 + i * 0.244, 0.05, -0.2, 0x8a3a22, { axis: 'z', seg: 8 }); } g.pop();
    // fornalha: tijolo, a boca em arco com a brasa, a coifa e a chaminé que passa do telhado
    g.b(1.24, 0.94, 0.9, -1.02, 0.05, -1.24, 0x7a3626, { r: 0 }); for (let j = 0; j < 6; j++) for (let i = 0; i < 5; i++) { const x = -1.5 + i * 0.25 + (j % 2 ? 0.06 : -0.05); if (j > 1 && j < 5 && Math.abs(x + 1.02) < 0.3) continue; g.b(0.22, 0.125, 0.03, x, 0.09 + j * 0.15, -0.785, (i + j) % 3 ? tj : [0xae5638, 0xd9805c], { r: 0 }); } g.b(0.62, 0.44, 0.05, -1.02, 0.34, -0.79, 0x1a0c0c, { r: 0 }); for (let i = 0; i < 5; i++) { const a = (i / 4 - 0.5) * 2; g.b(0.15, 0.13, 0.05, -1.02 + a * 0.28, 0.76 - Math.abs(a) * 0.05, -0.765, 0xe0a080, { r: 0, rz: -a * 0.5 }); }
    for (let i = 0; i < 6; i++) g.b(0.1, 0.06 + (i % 2) * 0.03, 0.05, -1.25 + i * 0.092, 0.35, -0.775, [0xe0481c, 0xff8a2a, 0xf0641e][i % 3], { r: 0, glow: -0.9 }); g.b(1.32, 0.08, 0.98, -1.02, 0.97, -1.24, [0x8d857c, 0xb8b0a4], { r: 0.01 }); g.b(0.86, 0.4, 0.66, -1.02, 1.05, -1.32, tj, { r: 0 }); g.b(0.56, 1.75, 0.5, -1.02, 1.4, -1.36, tj, { r: 0 }); for (let j = 0; j < 10; j++) for (const s of [-1, 1]) g.b(0.2, 0.09, 0.02, -1.02 + s * 0.13 + (j % 2 ? 0.05 : -0.03), 1.5 + j * 0.16, -1.105, (j + s) % 3 ? 0xd9805c : 0xae5638, { r: 0 }); g.b(0.68, 0.12, 0.62, -1.02, 3.12, -1.36, [0x8d857c, 0xb8b0a4], { r: 0 }); g.b(0.36, 0.05, 0.3, -1.02, 3.23, -1.36, 0x241418, { r: 0 });
    // base do fole, encostada na fornalha
    g.b(0.6, 0.42, 0.4, 0.0, 0.05, -1.3, W1, { r: 0.01 }); g.b(0.24, 0.1, 0.1, -0.4, 0.5, -1.3, fe, { r: 0 });
    // ferramentas na parede: tenaz, martelos e uma ferradura
    g.b(1.5, 0.07, 0.07, 0.95, 1.5, -1.65, W2, { r: 0 }); for (const [x, h, k] of [[0.42, 0.62, 0], [0.72, 0.5, 1], [1.0, 0.56, 1], [1.28, 0.44, 2]]) { if (k === 1) { g.b(0.05, h, 0.04, x, 1.48 - h, -1.61, W2, { r: 0 }); g.b(0.2, 0.12, 0.09, x, 1.44 - h, -1.6, fe, { r: 0.01 }); } else if (k === 0) for (const s of [-1, 1]) { g.b(0.035, h, 0.03, x + s * 0.04, 1.48 - h, -1.61, 0x5d6880, { r: 0, rz: s * 0.1 }); g.b(0.05, 0.12, 0.03, x + s * 0.05, 1.42 - h, -1.61, 0x5d6880, { r: 0, rz: -s * 0.5 }); } else g.tor(0.13, 0.035, x, 1.28, -1.61, 0xb8c4d4, { rx: 0 }); }
    // carvão no caixote, a tina d'água e um feixe de barras
    g.b(0.72, 0.34, 0.6, 1.28, 0.05, -1.26, W1, { r: 0.01 }); g.b(0.74, 0.05, 0.62, 1.28, 0.32, -1.26, W2, { r: 0 }); for (let i = 0; i < 9; i++) g.b(0.17, 0.15, 0.17, 1.05 + (i % 3) * 0.22, 0.34 + (i === 4 ? 0.1 : 0), -1.44 + (i / 3 | 0) * 0.18, i % 2 ? [0x17151f, 0x45424f] : [0x232130, 0x55525f], { r: 0.02, ry: i });
    g.c(0.31, 0.27, 0.5, 1.34, 0.05, 0.42, W2, { seg: 14 }); for (const y of [0.13, 0.4]) g.c(0.318, 0.31, 0.05, 1.34, y, 0.42, 0x4a5468, { seg: 14 }); g.c(0.275, 0.275, 0.02, 1.34, 0.535, 0.42, 0x3f94c4, { seg: 14 }); g.b(0.2, 0.012, 0.05, 1.28, 0.55, 0.4, 0xbfe8f8, { r: 0 });
    for (let i = 0; i < 3; i++) g.b(0.9, 0.07, 0.07, -1.3, 0.05 + (i === 2 ? 0.07 : 0), 0.62 + (i === 2 ? 0.05 : i * 0.1), fe, { r: 0 });
    g.push(0.25, 0.05, 0.5, 0, 1.22); MODELS.fj_bigorna(g); g.pop(); g.ao(0.55, 0.86);
  });
  // o ferro, do frio ao quase branco
  [[[0x3a4256, 0x8b97ac], 0], [[0x8a1f16, 0xc83a20], -0.5], [[0xf0641a, 0xffa23c], -0.9], [[0xffc83a, 0xfff6b8], -1.2]].forEach(([c, w], i) => model('fj_ferro' + i, g => { g.b(0.34, 0.11, 0.12, 0, 0, 0, c, { r: 0.015, glow: w }); }));
  model('fj_tenaz', g => { for (const s of [-1, 1]) { g.b(0.03, 0.03, 0.5, s * 0.03, 0, -0.3, 0x5d6880, { r: 0, ry: s * 0.08 }); g.b(0.03, 0.05, 0.14, s * 0.055, 0, 0, 0x4a5468, { r: 0 }); } });
}
const Forja = {
  sel: 'prego', n: 1, k: '', T: 0, vl: 0,
  tem: () => Oficio.tem('forja'), aqui: () => Forja.vl ? !Visita.on : Forja.tem(), pt: (x, z) => Forja.vl ? [Velha.F[0] + x, Velha.F[1] + z] : Sitio.pt('forja', x, z), fole: () => Forja.vl ? Velha.fo : Forja.fo, topo: () => Forja.vl ? 2.86 : 3.4, on: () => Oficio.on && Oficio.on.fz ? Oficio.on : null,
  // onde a pessoa fica: no fole, na bigorna e na tina
  LUG: { fole: [-0.22, -0.5, -2.2], big: [0.25, -0.04, 0], tina: [0.98, 0.06, 0.78] },
  da(r) { let n = 1e9; for (const k in r.i) n = Math.min(n, Math.floor(Mate.n(k) / r.i[k])); return n; }, max(r) { return r.fer ? Lenha.forte(r.fer) ? 0 : Math.min(1, this.da(r)) : Math.min(this.vl ? r.id === 'viga' ? 1 : 3 : 20, this.da(r)); },
  lista() { return this.vl ? RECF.filter(r => !r.fer) : RECF; },
  pode(id) { return this.tem() && (this.max(RECFB[id]) > 0 || Lavra.tem()); }, im: r => img('i:' + r.id), qtd: (r, n) => r.q * n,
  // ---------- a janela ----------
  abre(id, vl) { if (Oficio.on) return; this.vl = vl ? 1 : 0; if (!this.aqui()) return; if (vl && RECFB[this.sel].fer) this.sel = 'prego'; const m = this.lista().find(r => this.max(r) > 0), pe = !id && this.pede(); if (pe) { this.pega(pe[0]); this.n = Math.min(this.max(RECFB[pe[0]]), Math.max(1, pe[1])); } else if (id) this.pega(id); else if (!this.max(RECFB[this.sel]) && m) this.pega(m.id); else this.pega(this.sel); Snd.play('abre'); sheet(this.html(), { c: 'xl coz ofz fjz', f: (k, b) => this.clica(k, b.dataset.i) }); },
  // o que a meta, uma obra ou um conserto está esperando já vem escolhido, na quantidade certa
  pede() {
    const L = [], m = Guia.meta(), po = (k, n) => { if (RECFB[k] && n > 0) L.push([k, Math.ceil(n / RECFB[k].q)]); }; if (m && m.k.startsWith('fj_')) po(m.k.slice(3), m.n - missionVal(m.k)); if (m && m.fj) po(m.fj, m.fj === 'viga' ? m.n - missionVal(m.k) : 1); for (const id of Canteiro.lista()) { const f = Canteiro.falta(id) || {}; for (const k in f) po(k, f[k] - Mate.n(k)); }
    for (const id in S.veh) for (const c of Usado.falta(id)) po('parafuso', (Usado.mat(id, c.b).parafuso || 0) - Mate.n('parafuso')); return L.find(q => this.max(RECFB[q[0]]) > 0) || null;
  },
  pega(id) { this.sel = id; this.n = Math.max(1, Math.min(this.max(RECFB[id]), this.n > 1 ? this.n : 2)); },
  html() {
    const r = RECFB[this.sel], ja = r.fer && Lenha.forte(r.fer), m = this.max(r), n = Math.min(this.n, Math.max(1, m)), f = m || ja ? null : Object.keys(r.i).find(k => Mate.n(k) < r.i[k]), b = f && this.busca(f);
    return `<div class="czz"><div class="nth"><button class="btn sm fxx" data-s="x" aria-label="Fechar">${svg('x')}</button><h2 style="--c:#a8442c"><i>${svg('bigorna')}</i>${this.vl ? 'Forja velha' : 'Ferraria'}</h2></div><div class="czw"><div class="ofl fjl">${this.lista().map(q => { const d = this.max(q), t = q.fer && Lenha.forte(q.fer), x = Object.keys(q.i).filter(k => Mate.n(k) < q.i[k]); return `<button data-s="ver" data-i="${q.id}" class="${q.id === r.id ? 'on' : ''} ${d || t ? 'ok' : ''}">${this.im(q)}<span><b>${q.nm}</b><small>${t ? 'É sua' : d ? q.fer ? 'Dá para fazer' : `Dá para fazer ${fmt(this.qtd(q, d))}` : 'Falta ' + x.map(k => MATRB[k].nm.toLowerCase()).join(', ').replace(/, ([^,]*)$/, ' e $1')}</small></span></button>`; }).join('')}</div>
    <div class="czd"><div class="czf">${this.im(r)}</div><h2>${r.nm}</h2><p>${b ? b.t : r.ds}</p>${ja ? `<span class="fjj">${svg('ok')}Já vem sozinha para a sua mão</span>` : `<div class="need">${Object.keys(r.i).map(k => `<span class="${Mate.n(k) >= r.i[k] * n ? 'ok' : ''}">${img('i:' + k)}<b>${Math.min(Mate.n(k), r.i[k] * n)}/${r.i[k] * n}</b></span>`).join('')}</div>${m ? `<div class="ofn">${r.fer ? '' : `<button class="btn" data-s="menos" aria-label="Fazer menos" ${n > 1 ? '' : 'disabled'}>−</button>`}<button class="btn go" data-s="faz">${r.fer ? 'Forjar' : `Forjar ${fmt(this.qtd(r, n))}`}</button>${r.fer ? '' : `<button class="btn" data-s="mais" aria-label="Fazer mais" ${n < m ? '' : 'disabled'}>+</button>`}</div>` : `<button class="btn go" data-s="busca" data-i="${f}">${b.b}</button>`}`}</div></div></div>`;
  },
  redraw() { $('sheet-b').innerHTML = this.html(); },
  busca(k) { return k === 'madeira' ? { t: 'O cabo é de madeira. Corte uma árvore.', b: 'Cortar madeira', f: () => Lenha.leva('madeira') } : { t: `${MATRB[k].nm} sai da pedra, lá embaixo na lavra.`, b: 'Ir até a lavra', f: () => Lavra.vai() }; },
  clica(k, i) {
    const r = RECFB[this.sel], m = this.max(r); if (k === 'ver') { this.pega(i); Snd.play('ui'); this.redraw(); } else if (k === 'menos') { this.n = Math.max(1, Math.min(this.n, m) - 1); this.redraw(); } else if (k === 'mais') { this.n = Math.min(m, this.n + 1); this.redraw(); } else if (k === 'faz') { const n = Math.min(this.n, m); if (n < 1) return; closeSheet(); this.comeca(r, n); } else if (k === 'busca') { const b = this.busca(i); closeSheet(); b.f(); }
  },
  vai(f) { if (!Oficio.on) this.vl = 0; if (Phone.on) Phone.close(true); if (!this.tem()) { Zero.abre('forja'); return; } if (P.veh || P.x > CID + 30 || Dentro.on || Visita.on) { goPlace('forja'); return; } const q = this.pt(0.25, -0.04), o = this.pt(0.25, 1.3), ac = f || (() => this.abre()); if (dist(P.x, P.z, q[0], q[1]) < 0.6) ac(); else if (!(caminhoPe(P.x, P.z, q[0], q[1], 0.35) ? goTo(q[0], q[1], 0.35, ac) : goTo(o[0], o[1], 0.7, ac))) ac(); },
  tocaMundo(at) { if (!this.tem()) return false; const c = Sitio.onde('forja'); for (const h of [0.5, 1.3, 2.1]) { const q = at(h), x = q[0] - c[0], z = q[1] - c[1]; if (Math.abs(x) < 1.9 && z > -1.9 && z < 0.9) { this.vai(); return true; } } return false; },
  // ---------- desenho que se mexe: o fole e a placa ----------
  monta() {
    if (!scene || !World.scene) return; const on = !!S && Livre.existe('forja'), k = on ? Sitio.onde('forja').join() : ''; if (this.k === k) return; this.k = k; if (this.g) { scene.remove(this.g); this.g.traverse(o => { if (o.userData.px) { o.geometry.dispose(); o.material.map.dispose(); o.material.dispose(); } }); this.g = null; } if (!on) return;
    const pt = (x, z) => Sitio.pt('forja', x, z), G = this.g = new THREE.Group(), f = this.fo = mesh(geo('fj_fole'), MAT.std), q = pt(0, -1.3), s = Lenhador.placa('FERRARIA'), p = pt(0.5, -0.45); f.position.set(q[0], 0.47, q[1]); G.add(f); s.position.set(p[0], 2.24, p[1]); G.add(s); scene.add(G); G.updateMatrixWorld(true); pinSign(s);
  },
  // ---------- mão na massa: 0 fole, 1 esquentar, 2 tirou, 3 malhar, 4 esfriar, 5 pronto ----------
  comeca(r, n) {
    this.devolve(); for (const k in r.i) S.mat[k] = Mate.n(k) - r.i[k] * n; S.fj = { r: r.id, n }; saveLocal(); const L = this.LUG.fole, q = this.pt(L[0], L[1]), vai = () => {
      if (!S.fj || Oficio.on) return; Oficio.larga(); stopAll(); const c = Oficio.on = { fz: 1, r, n, em: 'forja', st: 0, t: 0, mv: 0, l: 'fole', f: 0, h: 0, ex: 0, G: new THREE.Group() }, b = this.pt(-1.02, -0.72); c.b = b; c.fg = new THREE.Group(); for (const [x, e] of [[-0.16, 1.5], [0.02, 1.9], [0.18, 1.5]]) { const m = mesh(geo('of_fogo'), MAT.std, false, false); m.position.x = x; m.scale.setScalar(e); c.fg.add(m); } c.fg.position.set(b[0], 0.38, b[1]); c.fg.scale.setScalar(0.35); c.G.add(c.fg); scene.add(c.G); $('stage').classList.add('ofic'); this.painel(); Snd.play('fogo');
    }; if (dist(P.x, P.z, q[0], q[1]) < 0.5) vai(); else if (!goTo(q[0], q[1], 0.35, vai)) vai();
  },
  devolve() { const o = S && S.fj; if (!o) return; const r = RECFB[o.r]; delete S.fj; if (r) for (const k in r.i) Mate.poe(k, r.i[k] * o.n); },
  cancela(q) { if (!this.on()) return; this.fim(); this.devolve(); if (!q) { Snd.play('fecha'); toast('O material voltou inteiro para o galpão.'); } saveLocal(); },
  fim() { const c = this.on(); if (!c) return; Oficio.on = null; scene.remove(c.G); for (const f of [this.fo, Velha.fo]) if (f) f.scale.y = 1; const b = P.body; b.act = 0; b.hold(''); b.leva(null); $('stage').classList.remove('ofic'); const e = $('ofi'); if (e) e.hidden = true; inp.act = false; },
  painel() {
    let e = $('ofi'); if (!e) { e = document.createElement('div'); e.id = 'ofi'; $('stage').append(e); e.addEventListener('click', v => { if (v.target.closest('button')) Oficio.cancela(); }); } const c = this.on(), r = c.r; e.hidden = false;
    e.innerHTML = `${this.im(r)}<div class="oft"><b>${r.nm}${r.fer ? '' : ` <small>×${fmt(this.qtd(r, c.n))}</small>`}</b><span></span><div class="ofb"><div class="ofp"><i></i><i></i><i></i><i></i></div><div class="fbar fjb" hidden><u></u><i></i></div></div></div><button type="button" aria-label="Parar e guardar tudo de volta">${svg('x')}</button>`; c.e = { s: e.querySelector('.oft>span'), p: [...e.querySelectorAll('.ofp i')], P: e.querySelector('.ofp'), b: e.querySelector('.fbar'), u: e.querySelector('.fbar u'), i: e.querySelector('.fbar i') }; this.diz();
  },
  diz() { const c = this.on(), s = [0, 1, 1, 2, 3, 4][c.st]; c.e.s.textContent = ['Sopre o fole para acender o fogo', 'Espere ficar laranja e aperte no verde', c.pt ? 'No ponto certo!' : 'Dá para malhar!', 'Malhe o ferro na bigorna', 'Esfrie na água', 'Pronto!'][c.st]; c.e.p.forEach((e, i) => { e.className = i < s ? 'ok' : i === s ? 'on' : ''; }); c.e.b.hidden = c.st !== 1; c.e.P.hidden = c.st === 1; },
  muda(st) { const c = this.on(); c.st = st; c.t = 0; this.diz(); },
  ctx() { const c = this.on(); return { k: 'ofi', t: ['Soprar', 'Tirar', 'Tirar', 'Malhar', 'Esfriar', 'Esfriar'][c.st], ic: ['fogo', 'fogo', 'fogo', 'martelo', 'gota', 'gota'][c.st] }; },
  toque() { const c = this.on(); if (!c || mode !== 'play') return; buzz(10); if (c.st === 0) this.sopra(); else if (c.st === 1) this.tira(); else if (c.st === 3) this.malha(); else if (c.st === 4) this.esfria(); },
  sopra() { const c = this.on(); if (c.b0 > 0 || c.f >= 3 || !this.chegou()) return; c.b0 = 0.5; c.t = 0; P.body.do('fole', '', 0.5); c.so = 1; Gesto.depois(0.16, () => { if (this.on() !== c) return; c.f++; const K = Snd.K(), q = this.pt(-1.02, -1.36); if (K && S.set.snd) K.noise(0.34, 0.16, 420, 0.8, { f2: 1300, a: 0.06 }); Snd.play('fogo'); spark(c.b[0], 0.6, c.b[1] + 0.1, [0xff8a2a, 0xffd050, 0xffffff], 7 + c.f * 3, { s: 1, up: 2, r: 0.05, l: 0.6 }); spark(q[0], this.topo(), q[1], [0xff9a3a, 0xffe08a], 4 + c.f * 3, { s: 0.7, up: 2.4, r: 0.05, l: 0.9, g: 0.6 }); }); },
  // a cor do ferro acompanha a barra: escuro, vermelho, laranja no ponto, quase branco
  cor(c, i) { if (c.ci === i) return; c.ci = i; if (c.fe) c.fe.geometry = geo('fj_ferro' + i); },
  tira() { const c = this.on(); if (!c || c.st !== 1) return; const d = c.p - c.z0; c.pt = d >= -0.015 && d <= c.zw + 0.015; if (c.pt) { Snd.play('meta'); buzz([14, 24, 30]); spark(c.b[0], 0.7, c.b[1] + 0.2, [0xffe27a, 0xffffff, 0xffb02e], 18, { s: 1.6, up: 2.6, r: 0.06, l: 0.7 }); P.body.sente('feliz', 1.6); const r = c.r; if (r.id === 'prego' || r.id === 'parafuso') { c.ex = (r.id === 'prego' ? 5 : 2) * Math.max(1, Math.round(c.n * 0.8)); floatText(P.x, 2.5, P.z, `No ponto! +${c.ex}`, 'ouro'); } else { c.so2 = r.fer ? { carvao: 1 } : { ferro: c.n }; floatText(P.x, 2.5, P.z, 'No ponto!', 'ouro'); } } else Snd.play('panela'); this.muda(2); },
  segura() { const g = new THREE.Group(), c = this.on(), t = mesh(geo('fj_tenaz'), MAT.std), f = mesh(geo('fj_ferro' + c.ci), MAT.std); t.position.set(0, 0.1, 0.05); f.position.set(0, 0.06, 0.2); f.scale.set(1.3, 1.3, 1.2); g.add(t, f); return g; },
  malha() {
    const c = this.on(); if (c.b0 > 0 || c.h >= 5 || !this.chegou()) return; c.b0 = 0.46; c.t = 0; P.body.do('malha', 'martelo', 0.44); Gesto.depois(0.2, () => { if (this.on() !== c || c.st !== 3) return; c.h++; const q = this.pt(0.31, 0.5), K = Snd.K(), k = 0.97 + Math.random() * 0.06; if (K && S.set.snd) { K.tone(1240 * k, 0.5, { v: 0.05, a: 0.002, rev: true }); K.tone(2790 * k, 0.34, { v: 0.026, a: 0.002, rev: true }); K.tone(4130 * k, 0.16, { v: 0.012, a: 0.002 }); K.noise(0.04, 0.3, 2600, 1.4); } buzz(14); spark(q[0], 1.12, q[1] + 0.05, [0xffe27a, 0xffa23c, 0xffffff], 16, { s: 2.7, up: 2, r: 0.045, l: 0.42 }); c.tr = 1; this.cor(c, c.h > 3 ? 1 : c.h > 1 ? 2 : Math.max(2, c.ci)); });
  },
  esfria() {
    const c = this.on(); if (c.b0 > 0 || c.mg || !this.chegou()) return; c.mg = 1; c.t = 0; P.body.do('mergulha', '', 0.95); Gesto.depois(0.3, () => { if (this.on() !== c) return; const q = this.pt(1.34, 0.42), K = Snd.K(); if (K && S.set.snd) { K.noise(1.1, 0.2, 5200, 0.7, { f2: 2400, a: 0.02 }); K.noise(0.25, 0.2, 900, 1, { f2: 380 }); } buzz([10, 20, 10]); P.body.leva(null); for (let i = 0; i < 5; i++) Gesto.depois(i * 0.11, () => spark(q[0] + (Math.random() - 0.5) * 0.3, 0.7, q[1], 0xffffff, 4, { s: 0.35, up: 1.5, r: 0.12, grow: 2.2, g: -0.5, l: 1, w: 0.12 })); spark(q[0], 0.62, q[1], [0xbfe8f8, 0xffffff], 12, { s: 1.2, up: 1.8, r: 0.05, l: 0.5 }); });
  },
  guarda() {
    const c = this.on(), r = c.r, n = this.qtd(r, c.n) + c.ex, q = this.pt(1.34, 0.42), nova = !S.st['fj_' + r.id]; delete S.fj; stat('fj_' + r.id, n); stat('forjou', c.n); addXp(r.fer ? 40 : r.id === 'viga' ? 10 * c.n : 4 * c.n); if (c.so2) for (const k in c.so2) Mate.poe(k, c.so2[k]); this.fim();
    if (r.fer) { S.fer = S.fer || {}; S.fer[r.fer] = 2; } else Mate.ganha(r.id, n, q[0], 0.9, q[1], 1); saveLocal(); saveCloud(); if (c.so2 && !nova) toast(`Tirou no ponto e sobrou ${Mate.txt(c.so2)}.`);
    if (r.fer || nova) Gesto.depois(r.fer ? 0.05 : 0.4, () => Gesto.ergue(Gesto.coisa(r.id), [q[0], 0.7, q[1]], () => sheet(Gesto.ficha({ tag: r.fer ? 'Ferramenta forjada por você!' : 'Feito por você!', c: '#ffd2a0', im: this.im(r), nm: r.nm, tx: r.fer ? `${r.ds} Vem sozinha para a sua mão.` : r.id !== 'viga' ? `Saíram ${fmt(n)} ${MATRB[r.id].ms} do seu ferro e do seu suor. Já estão guardados para as próximas obras.` : 'Aço da sua terra, feito pelas suas mãos. Já está guardado para as próximas obras.', bt: '<button class="btn go" data-s="x">Que orgulho!</button>' }), { c: 'fala', f: () => closeSheet() }), 1)); else { P.body.sente('feliz', 1.6); Gesto.festeja('palmas', 0.8); }
  },
  chegou() { const c = this.on(), L = this.LUG[c.l], q = this.pt(L[0], L[1]); return dist(P.x, P.z, q[0], q[1]) < 0.16; },
  prende(dt) { // vai de um lado para o outro da ferraria; andar de verdade desiste e devolve tudo
    const c = this.on(), b = P.body, L = this.LUG[c.l], q = this.pt(L[0], L[1]); if (Visita.on || Dentro.on || Feira.on || Avo.on || !S.fj) { this.fim(); return false; } if (mode === 'play' && inp.m > 0.3) { c.mv += dt; if (c.mv > 0.4) { this.cancela(); return false; } } else c.mv = 0;
    const dx = q[0] - P.x, dz = q[1] - P.z, d = Math.hypot(dx, dz), s = Math.min(d, dt * 2.6); if (d > 0.02) { P.x += dx / d * s; P.z += dz / d * s; } const ry = d > 0.16 ? Math.atan2(dx, dz) : L[2]; P.ry += angTo(P.ry, ry) * Math.min(1, dt * 12); b.g.position.set(P.x, 0, P.z); b.g.rotation.y = P.ry; b.anim(dt, d > 0.1 ? 2.4 : 0); return true;
  },
  trabalha(dt) {
    const c = this.on(); if (!c) return; if (P.veh || Dentro.on || Visita.on || Avo.on || Manha.on || !this.aqui()) { this.cancela(1); return; } if (mode !== 'play') return; c.t += dt; if (c.b0 > 0) c.b0 -= dt; const b = P.body, al = 0.35 + c.f * 0.22;
    c.fv = (c.fv || 0.35) + ((c.st > 2 ? 0.45 : al) - (c.fv || 0.35)) * Math.min(1, dt * 5); c.fg.scale.set(0.7 + c.fv * 0.35, c.fv * (0.85 + Math.abs(Math.sin(simT * 9)) * 0.4), 1); if (this.fole()) { const k = c.b0 > 0 && c.st === 0 ? Math.sin(clamp(1 - c.b0 / 0.5, 0, 1) * Math.PI) : 0; this.fole().scale.y = 1 - k * 0.55; } // a base fica, a tampa desce
    if ((c.br = (c.br || 0) - dt) < 0) { c.br = 0.22; if (c.f > 1 && c.st < 3) { const q = this.pt(-1.02, -1.36); spark(q[0], this.topo() - 0.05, q[1], Math.random() < 0.4 ? 0xffb050 : 0xe8e0dc, 1, { s: 0.25, up: 1.3, r: 0.07, grow: 1.6, g: -0.2, l: 1.1, w: 0.1 }); } }
    if (c.st === 0) { if (c.f >= 3 && c.t > 0.5) { c.z0 = 0.46 + Math.random() * 0.24; c.zw = 0.2; c.p = 0; c.e.u.style.left = c.z0 * 100 + '%'; c.e.u.style.width = c.zw * 100 + '%'; c.fe = mesh(geo('fj_ferro0'), MAT.std); c.ci = 0; c.fe.position.set(c.b[0] + 0.02, 0.47, c.b[1] + 0.12); c.fe.scale.set(1.35, 1.5, 1.2); c.G.add(c.fe); this.muda(1); } else if (c.f < 3 && c.t > 1.5) this.sopra(); }
    else if (c.st === 1) { c.p = Math.min(1, c.t / 3); c.e.i.style.left = c.p * 100 + '%'; this.cor(c, c.p < c.z0 - 0.26 ? 0 : c.p < c.z0 ? 1 : c.p <= c.zw + c.z0 ? 2 : 3); if (c.p >= 1) this.tira(); }
    else if (c.st === 2) { if (c.t > 0.45 && !c.pg) { c.pg = 1; if (c.ci < 2) this.cor(c, 2); c.fe.visible = false; b.leva(this.segura()); c.l = 'big'; Snd.play('ui'); } if (c.pg && this.chegou() && c.t > 0.9) { b.leva(null); c.fe.visible = true; const q = this.pt(0.31, 0.5); c.fe.position.set(q[0], 0.97, q[1]); Snd.play('chute'); this.muda(3); } }
    else if (c.st === 3) { c.tr = Math.max(0, (c.tr || 0) - dt * 5); const k = c.h / 5; c.fe.scale.set(1.25 + k * 0.85 + c.tr * 0.1, 1.5 - k * 0.6 - c.tr * 0.3, 1.45 + k * 0.15); if (c.h < 5 && c.t > 1.3) this.malha(); if (c.h >= 5 && c.t > 0.6) { c.fe.visible = false; b.leva(this.segura()); c.l = 'tina'; this.muda(4); } }
    else if (c.st === 4) { if (!c.mg && c.t > 1.7) this.esfria(); if (c.mg && c.t > 1.25) { this.muda(5); } } else if (c.st === 5 && c.t > 0.2) this.guarda();
  },
  // o primeiro ferro pede uma ferraria: um recado, uma vez só
  garante() { if (S.seen.fj || S.lv < OBZB.forja.lv || mode !== 'play' || sheetOn || Dentro.on || Visita.on || Avo.on || Gesto.on || !S.st.forjou && !Mate.n('ferro')) return; S.seen.fj = 1; if (!this.tem()) message('tiao', 'Você já pegou o jeito naquela forja velha! Então chegou a hora da sua Ferraria. Nela cabem vinte ferros de uma vez, e dá até para fazer picareta e machado de ferro. É em Arrumar, na aba Obras.'); },
  passo(dt) { if ((this.T -= dt) > 0) return; this.T = 0.8; if (!S || !S.made) return; this.garante(); this.monta(); if (S && S.fj && !Oficio.on && !P.goal && !P.path && mode === 'play') { this.devolve(); saveLocal(); } },
};
// ---------- ligações com o resto da fazenda ----------
Object.assign(AVULSA, { forja: 1 });
RECM.forja = M6(10, 24, 8, 20, 40);
{
  for (const k of ['ctx', 'toque', 'cancela', 'fim', 'prende']) { const o = Oficio[k]; Oficio[k] = function (a) { return this.on && this.on.fz ? Forja[k](a) : o.call(this, a); }; }
  { const o = Oficio.passo; Oficio.passo = function (dt) { if (this.on && this.on.fz) { Forja.trabalha(dt); return; } o.call(this, dt); Forja.passo(dt); }; }
  const id = 'forja', o = { nm: 'Ferraria', ic: 'bigorna', c: '#a8442c' }; PECAS[id] = { nm: o.nm, ic: o.ic, get p() { return S && S.ofi && S.ofi[id] || [-12, -6]; }, f: () => [-2, -2, 2, 2], gira: 0, alvo: () => { const q = Sitio.onde('lavra'); return [q[0] - 6, q[1] + 1]; }, alto: 1 }; LOC[id] = { x: -12, z: -6 }; Livre.IDS.push(id); Livre.TODAS.push(id); Livre.GUARDA.push(id);
  OBZ.push(OBZB[id] = { id, nm: o.nm, p: 3600, lv: 9, g: 16, im: 'm:forja', ds: 'Com o ferro da lavra, faça os seus pregos, as suas vigas e ferramentas de ferro.', ok: 'A Ferraria está pronta! Traga ferro e carvão e acenda o fogo.' });
  const fr = i => () => Forja.tem() ? Sitio.pt('forja', 0.25, 1.4)[i] : [-12, -6][i], p = [id, o.nm, o.ic, 0, 0, o.c]; Object.defineProperty(p, 3, { enumerable: true, get: fr(0) }); Object.defineProperty(p, 4, { enumerable: true, get: fr(1) }); PLACES.push(p);
  Livre.M[id] = [['forja', 0, 0, 0, 1], ['fj_fole', 0, -1.3, 0, 1]]; Livre.L[id] = [[-1.0, -0.1]]; Livre.C[id] = [[0, -1.78, 1.76, 0.14], [-1.02, -1.24, 0.66, 0.48], [0, -1.3, 0.32, 0.24], [1.28, -1.26, 0.38, 0.32], [0.28, 0.5, 0.42, 0.18], [1.34, 0.42, 0.3, 0.26], [-1.3, 0.67, 0.46, 0.12]];
  POI.push(Object.defineProperties({ id, r: 1.7, rt: 0.5, t: () => 'Forjar', ic: 'bigorna', on: () => Forja.tem() && !Oficio.on && !Lenha.J, f: () => Forja.abre() }, { x: { get: () => Forja.tem() ? Sitio.pt('forja', 0.25, -0.04)[0] : -999 }, z: { get: () => Forja.tem() ? Sitio.pt('forja', 0.25, -0.04)[1] : -999 } }));
  const L = MAPL.faz[0][1]; L.splice(L.findIndex(q => q[0] === 'lavra') + 1, 0, ['forja', 'Pregos, parafusos, vigas e ferramentas de ferro']);
  const monta = Livre.monta, soltos = Livre.soltos; Livre.monta = function () { monta.call(this); Forja.monta(); Lavra.mostra(); }; Livre.soltos = function (k) { const v = soltos.call(this, k); if (k === id && Forja.g) v.push(Forja.g); if (k === 'lavra' && Lavra.sg) v.push(Lavra.sg); return v; };
  Fazer.L[1][1].push(['Fazer pregos e parafusos', 'prego parafuso viga aço ferro ferraria forja forjar bigorna fornalha', 'bigorna', '#a8442c', () => Forja.tem() ? Forja.vai() : Velha.vai('forja')], ['Fazer ferramentas de ferro', 'machado picareta ferro ferraria forja ferramenta', 'bigorna', '#a8442c', () => Forja.vai(() => Forja.abre(Lenha.forte('picareta') ? 'machado2' : 'picareta2')), () => Forja.tem()]);
  ACH.push({ id: 'forja', nm: 'Mão de ferro', ic: 'm:forja', k: 'forjou', un: 'fornadas de ferro', n: [5, 40, 200, 800, 3000], r: [2500, 25000, 150000, 800000, 4000000] });
}
