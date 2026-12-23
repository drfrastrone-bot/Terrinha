'use strict';
// ============================================================
// patio.js — área de carga e descarga: começa de terra e cresce até ter distribuidora, máquinas e três vagas
// S.pat = { cimento, sinal, carrinho, galpao, empilha, asfalto, esteira } (o que já foi construído)
// pedido.cx = { n: caixas, k: já no caminhão, b: vaga } · pedido.gr = 1 grande, 2 gigante
// ============================================================
IC.vaga = icPx(['x..........x', 'x..........x', 'x.xxxxxxxx.x', 'x.x......x.x', 'x.x.xxxx.x.x', 'x.x.xxxx.x.x', 'x.x......x.x', 'x.xxxxxxxx.x', 'x.xx....xx.x', 'x..........x', 'x..........x', 'xxxxxxxxxxxx']);
model('palete', g => { for (const z of [-0.36, 0, 0.36]) g.b(1.3, 0.08, 0.14, 0, 0, z, PAL.wood, { r: 0 }); for (let i = 0; i < 5; i++) g.b(0.2, 0.05, 0.96, -0.54 + i * 0.27, 0.08, 0, i % 2 ? PAL.woodL : 0xd8a868, { r: 0 }); });
model('cone', g => { g.b(0.36, 0.05, 0.36, 0, 0, 0, 0xd9601c, { r: 0 }); g.c(0.04, 0.14, 0.46, 0, 0.05, 0, 0xf28a2c, { seg: 10 }); g.c(0.085, 0.105, 0.1, 0, 0.24, 0, 0xffffff, { seg: 10 }); });
model('carrinho', g => { g.b(0.62, 0.07, 0.9, 0, 0.2, 0.05, 0x3f86c9, { r: 0.01 }); for (const x of [-0.24, 0.24]) for (const z of [-0.28, 0.38]) g.c(0.09, 0.09, 0.07, x, 0.09, z, 0x22222a, { axis: 'x', seg: 10 }); for (const x of [-0.25, 0.25]) g.b(0.05, 0.72, 0.05, x, 0.24, -0.4, 0xc3cad8, { r: 0 }); g.b(0.55, 0.05, 0.05, 0, 0.94, -0.4, 0xc3cad8, { r: 0 }); });
model('empilhadeira', g => { const c = 0xf2a81d, k = 0x3a3d4a; g.b(0.86, 0.5, 1.06, 0, 0.2, -0.2, [shade(c, 0.86), c], { r: 0.06, seg: 2 }); g.b(0.8, 0.2, 0.36, 0, 0.66, -0.52, k, { r: 0.05 }); g.b(0.4, 0.12, 0.36, 0, 0.7, -0.12, k, { r: 0.03 }); for (const x of [-0.38, 0.38]) { g.b(0.06, 1.0, 0.06, x, 0.68, -0.6, k, { r: 0 }); g.b(0.06, 0.96, 0.06, x, 0.68, 0.24, k, { r: 0 }); } g.b(0.88, 0.07, 1, 0, 1.66, -0.18, c, { r: 0.02 }); for (const x of [-0.2, 0.2]) { g.b(0.08, 1.55, 0.1, x, 0.1, 0.4, 0x8a92a2, { r: 0 }); g.b(0.1, 0.05, 0.72, x, 0.12, 0.78, 0x5b6270, { r: 0 }); } g.b(0.5, 0.07, 0.06, 0, 1.6, 0.4, 0x8a92a2, { r: 0 }); for (const x of [-0.4, 0.4]) for (const z of [-0.52, 0.16]) { g.c(0.2, 0.2, 0.16, x, 0.2, z, 0x22222a, { axis: 'x', seg: 12 }); g.c(0.09, 0.09, 0.18, x, 0.2, z, 0xc3cad8, { axis: 'x', seg: 10 }); } g.s(0.07, 0, 1.76, -0.18, 0xff8a2a, { det: 1, glow: 1.8 }); });
model('esteira', g => { for (const x of [-0.42, 0.42]) g.b(0.08, 0.2, 1.6, x, 0.42, 0, 0xf2a81d, { r: 0 }); g.b(0.78, 0.08, 1.6, 0, 0.5, 0, 0x33384a, { r: 0 }); for (let i = 0; i < 9; i++) g.b(0.76, 0.03, 0.05, 0, 0.57, -0.72 + i * 0.18, 0x5b6270, { r: 0 }); for (const x of [-0.38, 0.38]) for (const z of [-0.66, 0.66]) g.b(0.08, 0.44, 0.08, x, 0, z, 0x5b6270, { r: 0 }); g.b(0.14, 0.16, 0.12, 0.52, 0.5, 0.5, 0xe0403c, { r: 0.02 }); });
model('distribuidora', g => {
  const W = 22.2, a = 0xdfe6ee, b = 0xc6d0dc, L = 0xe07a2c; g.b(W, 2.5, 1.9, 0, 0, 0, b, { r: 0.02 }); for (let i = 0; i < 56; i++) g.b(0.2, 2.2, 0.04, -W / 2 + 0.24 + i * 0.396, 0.24, 0.96, i % 2 ? a : b, { r: 0 }); g.b(W + 0.06, 0.26, 1.96, 0, 0, 0, 0x8a92a2, { r: 0 }); g.b(W + 0.1, 0.5, 2.0, 0, 2.3, 0, [0xc8641c, L], { r: 0.02 });
  g.b(W + 0.3, 0.16, 2.24, 0, 2.8, 0, 0x5b6270, { r: 0.02 }); for (let i = 0; i < 36; i++) g.b(0.46, 0.05, 2.1, -W / 2 + 0.5 + i * 0.605, 2.94, 0, i % 2 ? 0x7f8a9c : 0x6f7a8c, { r: 0 }); for (const x of [-8.4, -4.2, 4.2, 8.4]) { g.b(1.5, 0.08, 1.2, x, 2.98, 0, 0xffffff, { r: 0 }); g.b(1.34, 0.06, 1.04, x, 3.04, 0, 0x9fd8f0, { r: 0, glow: 0.25 }); }
  for (const x of [-7.6, 5]) { g.b(0.7, 0.4, 0.6, x + 1.3, 2.98, -0.3, 0xc3cad8, { r: 0.03 }); g.c(0.16, 0.16, 0.05, x + 1.3, 3.38, -0.3, 0x5b6270, { seg: 12 }); }
});
model('porta_doca', g => { g.b(2.2, 1.96, 0.1, 0, 0, 0, 0x3a3d4a, { r: 0 }); for (let i = 0; i < 6; i++) g.b(1.9, 0.27, 0.05, 0, 0.1 + i * 0.29, 0.05, i % 2 ? 0xf4f6f8 : 0xe2e8ee, { r: 0 }); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) g.b(0.14, 0.19, 0.12, s * 1.04, i * 0.38, 0.03, 0xf2c81d, { r: 0 }); });
model('poste_patio', g => { const d = 0x5b6270; g.c(0.07, 0.11, 3.2, 0, 0, 0, d, { seg: 8 }); g.b(0.44, 0.3, 0.44, 0, 0, 0, 0xf2c81d, { r: 0.02 }); g.b(1.1, 0.08, 0.08, 0, 3.12, 0, d, { r: 0 }); for (const s of [-1, 1]) { g.push(s * 0.42, 3.14, 0.08, 0, 1, 0.6); g.b(0.4, 0.26, 0.16, 0, 0, 0, 0x33384a, { r: 0.02 }); g.b(0.32, 0.18, 0.04, 0, 0.04, 0.1, 0xfff6d8, { r: 0, glow: 2.3 }); g.pop(); } });
const PATIO = [
  { id: 'cimento', nm: 'Piso de cimento', p: 9000, lv: 5, im: 'palete', ds: 'Chão firme e a segunda vaga para caminhão.' }, { id: 'sinal', nm: 'Sinalização', p: 28000, lv: 7, need: 'cimento', im: 'cone', ds: 'Vagas pintadas, placas e luz. O caminhão chega na metade do tempo.' }, { id: 'carrinho', nm: 'Carrinho de carga', p: 60000, lv: 8, im: 'carrinho', ds: 'Você e os carregadores levam duas caixas de uma vez.' },
  { id: 'galpao', nm: 'Distribuidora', p: 240000, lv: 10, need: 'cimento', im: 'distribuidora', ds: 'Um galpão de verdade. Os comércios passam a mandar pedidos grandes, que pagam mais.' }, { id: 'empilha', nm: 'Empilhadeira', p: 700000, lv: 12, need: 'galpao', im: 'empilhadeira', ds: 'Carrega os caminhões sozinha, uma caixa por vez.' }, { id: 'asfalto', nm: 'Terceira vaga', p: 1900000, lv: 14, need: 'galpao', im: 'v:carreta:0', ds: 'Pátio de asfalto, mais uma vaga e carretas para pedidos gigantes.' }, { id: 'esteira', nm: 'Esteiras', p: 6000000, lv: 17, need: 'empilha', im: 'esteira', ds: 'As caixas saem do galpão direto para os caminhões.' }];
const PATB = {}; PATIO.forEach(p => PATB[p.id] = p);
const BAIA = [1.5, 10, 18.5], VIA = 17.7, PASSA = 19.75, TRAS = { picape: 1.75, caminhao: 2.75, carreta: 3.6 };
const temPat = k => !!(S && S.pat && S.pat[k]);
const Patio = {
  gr: null, luz: [], cols: [], nf: 0, em: null,
  vagas: () => 1 + (temPat('cimento') ? 1 : 0) + (temPat('asfalto') ? 1 : 0), n: () => PATIO.filter(p => temPat(p.id)).length,
  piso: () => temPat('asfalto') ? 2 : temPat('cimento') ? 1 : 0,
  // ---------- caminhos dos caminhões: chegam pela curva da avenida e saem mais à frente ----------
  chega: (i, passa) => x => { if (x > 34) return pista(-1)(x); let z = lerp(pista(-1)(Math.max(x, 34)), VIA, smooth(34, 26.5, x)); if (passa) z = lerp(lerp(z, PASSA, smooth(29, 24.6, x)), VIA, smooth(BAIA[i] + 5.4, BAIA[i] + 0.6, x)); return z; },
  sai: (i, passa) => x => { let z = passa ? lerp(VIA, PASSA, smooth(BAIA[i] - 0.4, BAIA[i] - 5, x)) : VIA; return lerp(z, pista(-1)(x), smooth(-2.6, -11, x)); },
  // ---------- montar o pátio no nível atual ----------
  monta() {
    if (this.gr) { scene.remove(this.gr); this.gr.traverse(o => { if (o.geometry && !o.userData.fixo) o.geometry.dispose(); }); World.flats = World.flats.filter(f => !f.pat); } for (const c of this.cols) delCol(c); this.cols = []; this.luz = [];
    const sc = World.scene, G = this.gr = new THREE.Group(), nf = World.flats.length, N = this.piso(), P = [[0xdcae74, 0xb98a55], [0xc9cbc6, 0x9da09c], [0x6d7080, 0x565969]][N], M = (n, x, z, ry, y) => { const m = mesh(geo(n), MAT.std); m.userData.fixo = 1; m.position.set(x, y || 0, z); m.rotation.y = ry || 0; G.add(m); return m; }, C = (x, z, a, b) => this.cols.push(addCol(x, z, a, b)); World.scene = G;
    const beiraR = x => rz(x) - meiaRua(x) + 0.02, via = (x0, x1, f, a, b, cor, l) => Frente.faixa(x0, x1, f, a, b, cor, l, undefined, 0.5, beiraR); via(23.8, 33.8, this.chega(0), N ? -1.42 : -1.3, N ? 1.42 : 1.3, P[1], 3); via(23.8, 33.6, this.chega(0), -1.26, 1.26, P[0], 4); via(-11.4, -1.4, this.sai(0), N ? -1.42 : -1.3, N ? 1.42 : 1.3, P[1], 3); via(-11.2, -1.4, this.sai(0), -1.26, 1.26, P[0], 4);
    if (N) { flat(-2.6, 13.2, 25, 20.5, 0.35, P[1], 3); flat(-2.45, 13.35, 24.85, 20.36, 0.3, P[0], 4); dirt(24.1, 13.1, 26.4, 16.6, 0.3); } else { dirt(-2.4, 14.3, 24.8, 20.3, 0.9); dirt(24.1, 13.1, 26.4, 17.2, 0.3); }
    for (let i = 0; i < this.vagas(); i++) { // cada vaga
      const x = BAIA[i]; if (temPat('sinal')) { const A = 0xf2c81d; for (const z of [VIA - 1.28, VIA + 1.2]) flat(x - 3.5, z, x + 3.7, z + 0.1, 0.02, A, 6); flat(x - 3.5, VIA - 1.28, x - 3.4, VIA + 1.3, 0.02, A, 6); for (let k = 0; k < 4; k++) Frente.faixa(x - 1.9 + k * 0.9, x - 1.7 + k * 0.9, q => VIA, -0.62, 0.62, 0xffffff, 6); const nx = x + 5.75, t = signMesh(13, 11, (c, W, H) => { pxPlate(c, W, H, '#2a5fae', '#16305c'); pxText(c, String(i + 1), W / 2 + 0.5, 9, '#ffffff', F5); }, 0.5); if (temPat('galpao')) t.position.set(x + 4.5, 2.06, 15.22); else { t.position.set(nx, 1.36, 15.35); const p = M('estaca', nx, 15.3); p.scale.set(0.8, 2.2, 0.8); C(nx, 15.3, 0.12, 0.12); } G.add(t); M('cone', x - 3.9, VIA - 1.35); M('cone', x - 3.9, VIA + 1.3); }
      if (temPat('esteira')) { M('esteira', x + 4.5, 15.95); C(x + 4.5, 15.9, 0.5, 0.85); } else { M('palete', x + 4.5, 15.75); C(x + 4.5, 15.75, 0.66, 0.42); }
    }
    { const y = temPat('sinal') ? 1 : 0, m = signMesh(y ? 84 : 58, y ? 18 : 13, (c, W, H) => { if (y) { pxPlate(c, W, H, '#f2c81d', '#3a2a10'); pxText(c, 'CARGA E DESCARGA', W / 2, 12, '#3a2a10', F5); } else { pxPlate(c, W, H, '#a86c36', '#4f2710'); pxText(c, 'CARGA', W / 2, 9, '#fff3d6', F5); } }, 0.5), x = -1.6, z = 14.6; m.position.set(x, 1.7, z + 0.1); G.add(m); for (const s of [-1, 1]) { const q = M('ce2p', x + s * (y ? 1.5 : 0.95), z); q.scale.set(0.8, 2.3, 0.8); } C(x, z, y ? 1.6 : 1.05, 0.14); }
    if (temPat('sinal')) for (const x of [-1.9, 7.7, 16.2, 24.4]) { M('poste_patio', x, 20.1); C(x, 20.1, 0.24, 0.24); this.luz.push([x, 18, 5.6, 4.2, 0, 0]); }
    if (temPat('carrinho')) M('carrinho', 7.6, 16.1, 0.4);
    if (temPat('galpao')) { M('distribuidora', 12.6, 14.05); C(12.6, 14.05, 11.15, 1.0); for (let i = 0; i < 3; i++) M('porta_doca', BAIA[i] + 4.5, 15.03); const m = signMesh(112, 18, (c, W, H) => { pxPlate(c, W, H, '#e07a2c', '#5b2d14'); pxText(c, 'DISTRIBUIDORA', W / 2 + 1, 14, '#5b2d14', F10); pxText(c, 'DISTRIBUIDORA', W / 2, 13, '#fff6dc', F10); }, 0.5); m.position.set(12.2, 2.92, 15.18); G.add(m); }
    if (this.em) { scene.remove(this.em.m); this.em = null; } if (temPat('empilha')) { const m = mesh(geo('empilhadeira'), MAT.std); scene.add(m); this.em = { m, x: 7.6, z: 19.2, ry: 0, cd: 0, cx: null }; }
    World.scene = sc; for (let k = nf; k < World.flats.length; k++) World.flats[k].pat = 1; scene.add(G); MapV.base = null; passDirty = true;
  },
  // quem carrega sozinho: leva da pilha para o caminhão. c: { x, z, ry, v, lv: pedido que leva, nl }
  tarefa() { return Carga.B.find(b => b && b.st === 1 && Carga.sobraNa(b) > 0); },
  leva(c, dt, sp, cap, mexe) { // devolve o que está fazendo
    const b = c.lv ? Carga.B.find(q => q && q.c === c.lv) : null; if (c.lv && !b) { c.lv = null; c.nl = 0; mexe(0); }
    if (c.lv) { const [x, z] = Carga.porta(b); if (this.vai(c, x + (c.of || 0), z - 0.35, dt, sp)) { Carga.entra(b, c.nl); c.lv = null; c.nl = 0; mexe(0); c.cd = 0.5; } return 1; }
    const t = this.tarefa(); if (!t) return 0; const [x, z] = Carga.monte(t); if (this.vai(c, x + (c.of || 0), z + 0.1, dt, sp)) { const n = Math.min(cap, Carga.sobraNa(t)); if (n > 0) { c.lv = t.c; c.nl = n; t.mao += n; mexe(n); Carga.pilha(t); c.cd = 0.4; } } return 1;
  },
  vai(c, x, z, dt, sp) { const d = dist(c.x, c.z, x, z); if (d < 0.16) { c.v = 0; return true; } const s = Math.min(d, sp * dt); c.x += (x - c.x) / d * s; c.z += (z - c.z) / d * s; c.ry += angTo(c.ry, Math.atan2(x - c.x, z - c.z)) * Math.min(1, dt * 10); c.v = sp; return false; },
  // carregador contratado
  trabalha(c, n, dt) {
    if (S.time > 21.5 || S.time < 5.5) { if (c.lv) this.larga(c); return false; } c.of = (n - 1) * 0.42; const perto = c.x > -4 && c.x < 27 && c.z > 13.2 && c.z < 21; if (!c.lv && !this.tarefa()) return false;
    if (!perto) { crewGo(c, 25.2, 14.6, dt, 0.5); if (dist(c.x, c.z, 25.2, 14.6) < 0.7) { c.x = 25.2; c.z = 14.7; c.pt = null; } return true; }
    this.leva(c, dt, 2.7, temPat('carrinho') ? 2 : 1, k => this.caixaNa(c, k)); if (c.lv) { c.b.act = 0.3; c.b.actK = 'carrega'; } return true;
  },
  larga(c) { const b = Carga.B.find(q => q && q.c === c.lv); if (b) { b.mao -= c.nl; Carga.pilha(b); } c.lv = null; c.nl = 0; this.caixaNa(c, 0); },
  caixaNa(c, k) { for (const m of c.cxs || []) c.b.body.remove(m); c.cxs = []; for (let i = 0; i < k; i++) { const m = mesh(geo('cx_p'), MAT.std); m.scale.setScalar(0.8); m.position.set(0, 0.46 + i * 0.36, 0.4); c.b.body.add(m); c.cxs.push(m); } },
  passo(dt) {
    const e = this.em; if (e) { e.cd -= dt; const inS = this.leva(e, e.cd > 0 ? 0 : dt, 3, 1, k => { if (e.c1) { e.m.remove(e.c1); e.c1 = null; } if (k) { e.c1 = mesh(geo('cx_p'), MAT.std); e.c1.position.set(0, 0.2, 0.86); e.m.add(e.c1); Snd.play('ui'); } }); if (!inS) this.vai(e, 7.6, 19.2, dt, 2); e.m.position.set(e.x, e.v ? (Math.sin(simT * 26) > 0 ? 0.5 / PX.ppu : 0) : 0, e.z); e.m.rotation.y = e.ry; if (e.c1) e.c1.position.y = lerp(e.c1.position.y, e.cd > 0 ? 0.2 : 0.45, Math.min(1, dt * 4)); }
    if (temPat('esteira')) for (const b of Carga.B) if (b && b.st === 1 && Carga.sobraNa(b) > 0) { b.et = (b.et || 0) + dt; if (b.et > 2.4) { b.et = 0; b.mao++; Carga.pilha(b); const m = mesh(geo('cx_p'), MAT.std); m.scale.setScalar(0.85); scene.add(m); const X = BAIA[b.i] + 4.5; let t = 0; const z = setInterval(() => { t += 0.033; const k = t / 1.5; if (k < 1) m.position.set(X, 0.6, lerp(15.2, 16.7, k)); else { const q = Math.min(1, (k - 1) * 4), p = Carga.porta(b); m.position.set(lerp(X, BAIA[b.i] + TRAS[b.k] - 0.5, q), 0.6 + Math.sin(q * Math.PI) * 0.7 + q * 0.3, lerp(16.7, p[1], q)); if (q >= 1) { clearInterval(z); scene.remove(m); if (Carga.B[b.i] === b) Carga.entra(b, 1); } } }, 33); } }
  },
  // ---------- painel ----------
  tela() {
    const n = this.n(), prox = PATIO.filter(p => !temPat(p.id)), ja = PATIO.filter(p => temPat(p.id)), im = p => img(p.im.startsWith('v:') ? p.im : 'm:' + p.im), mx = STAFF_BY.carregador, nc = staffN('carregador');
    return `<div class="card pth"><i>${svg('vaga')}</i><div class="tx"><b>${['Pátio de terra', 'Pátio de cimento', 'Pátio de asfalto'][this.piso()]}</b><span>${this.vagas()} ${this.vagas() > 1 ? 'vagas' : 'vaga'} · ${n} de ${PATIO.length} melhorias</span><div class="bar"><i style="width:${n / PATIO.length * 100}%"></i></div></div></div>` +
      `<div class="card vc2 ptc"><div class="vl"><div class="vf">${img('p:carregador:0')}</div><div class="tx"><b>Carregadores</b><span>${nc ? `${nc} de ${mx.max} na equipe` : 'Levam as caixas para você'}</span></div></div>${nc < mx.max ? S.lv < mx.lv ? `<div class="ln"><span class="lock">${svg('cad')}Nível ${mx.lv}</span></div>` : `<div class="ln"><small class="mnt">${rs(mx.w)} por dia</small><button class="pr" data-a="hire" data-id="carregador">Contratar</button></div>` : ''}</div>` +
      (prox.length ? `<p class="sec">Próximas melhorias</p>` : '') + prox.map(p => `<div class="card ptm">${im(p)}<div class="tx"><b>${p.nm}</b><span>${p.ds}</span></div>${Phone.buyBtn('pat', p.id)}</div>`).join('') + (ja.length ? `<p class="sec">Já construído</p>` + ja.map(p => `<div class="card ptm ja">${im(p)}<div class="tx"><b>${p.nm}</b><span>${p.ds}</span></div>${svg('ok')}</div>`).join('') : '');
  },
};
// ---------- os caminhões e as caixas ----------
const Carga = {
  B: [null, null, null], mao: null, nm: 0, m: [], g: [], T: null,
  L: () => S.contracts.filter(c => c.cx), de: id => S.contracts.find(c => c.id === id), falta() { return this.L().reduce((n, c) => n + c.cx.n - c.cx.k, 0); },
  sobraNa(b) { const c = this.de(b.c); return c ? c.cx.n - c.cx.k - b.mao : 0; }, porta: b => [BAIA[b.i] + TRAS[b.k] + 0.65, VIA], monte: b => temPat('esteira') ? [BAIA[b.i] + 5.35, 16.3] : [BAIA[b.i] + 4.5, 16.55],
  alvo() { if (this.mao) return this.B.find(b => b && b.c === this.mao); let r = null, bd = 1e9; for (const b of this.B) if (b && b.st === 1 && this.sobraNa(b) > 0) { const d = dist(P.x, P.z, ...this.monte(b)); if (d < bd) { bd = d; r = b; } } return r; },
  prox() { return !!this.alvo(); }, pronto() { return this.B.some(b => b && b.st === 1); },
  caixas(c) { const q = Object.values(c.need).reduce((a, b) => a + b, 0); return c.gr === 2 ? 10 : c.gr ? 7 : temPat('cimento') ? clamp(Math.round(2 + q / 45), 2, 5) : clamp(Math.round(2 + q / 60), 2, 3); },
  tipo(c) { return c.gr === 2 && temPat('asfalto') ? 'carreta' : temPat('cimento') ? 'caminhao' : 'picape'; },
  chama(id) { const c = this.de(id); if (!c || c.cx || !contractOk(c)) return false; for (const k in c.need) S.stock[k] -= c.need[k]; c.cx = { n: this.caixas(c), k: 0 }; Ev.emit('stock'); Ev.emit('contracts'); this.aloca(); Snd.play('buzina'); saveLocal(); saveCloud(true); return c.cx.b === undefined ? 2 : 1; },
  aloca(ja) { for (const c of this.L()) { if (c.cx.b !== undefined && this.B[c.cx.b] && this.B[c.cx.b].c === c.id) continue; let i = c.cx.b !== undefined && !this.B[c.cx.b] && c.cx.b < Patio.vagas() ? c.cx.b : -1; if (i < 0) for (let k = 0; k < Patio.vagas(); k++) if (!this.B[k]) { i = k; break; } if (i < 0) { delete c.cx.b; continue; } c.cx.b = i; this.vem(c, i, ja); } },
  vem(c, i, ja) {
    const k = this.tipo(c), cor = { picape: 0x4fa67e, caminhao: [0x3f86c9, 0xd9601c, 0x8f63d0][i], carreta: 0xc8283c }[k], car = new Car(k, cor, {}), x = ja ? BAIA[i] : Math.max(BAIA[i] + 16, Math.min(62, camX + PX.wide() / 2 + 6)), passa = this.B.some((b, j) => b && j > i), o = { c: car, dir: -1, x, z: 0, v: ja ? 0 : 6, sp: temPat('sinal') ? 9.5 : 6.4, alvo: BAIA[i], van: 1, frete: 1, tam: TRAS[k], st: 0 }; o.f = Patio.chega(i, passa); o.z = o.f(x); scene.add(car.g); Tr.cars.push(o);
    const b = this.B[i] = { i, c: c.id, k, T: o, st: 0, tt: 0, mao: 0, g: [] }; car.g.position.set(o.x, 0, o.z); car.g.rotation.y = -Math.PI / 2; this.pilha(b); if (ja) this.para(b, 1);
  },
  para(b, q) {
    const T = b.T; T.x = BAIA[b.i]; T.z = VIA; T.v = 0; T.f = () => VIA; b.st = 1; b.tt = 0; b.col = addCol(BAIA[b.i], VIA, TRAS[b.k] + 0.05, 0.95); T.c.g.position.set(T.x, 0, VIA); T.c.g.rotation.y = -Math.PI / 2; this.sai(b); const p = new Passante({ skin: [3, 1, 4][b.i], hair: b.i * 3, hc: 5 - b.i, barba: 2 - b.i, corpo: 2 }, { hat: ['boiadeiro', 'bone', 'palha'][b.i], top: ['xadrezAzul', 'basica', 'xadrez'][b.i], bottom: 'jeans', shoes: 'botina', face: 'nada' }); scene.add(p.g); b.dr = { p, x: BAIA[b.i] - 1.6, z: 16.2, ry: 0.4 }; this.enche(b); if (q) return; p.do('aceno', '', 1.6);
    if (Dentro.on || Visita.on) return; if (Math.abs(P.x - BAIA[b.i]) < 24 && P.z > 4) { Snd.play('buzina'); toast(this.ajuda() ? 'O caminhão chegou. A carga já começou!' : 'O caminhão chegou! Leve as caixas até ele.'); } else if (!this.ajuda()) note({ app: 'contratos', t: 'O caminhão chegou', x: 'Vá carregar as caixas no pátio.', big: 1, f: () => this.vai() });
  },
  // ninguém fica preso embaixo do caminhão
  sai(b) { if (P.veh || Dentro.on) return; const T = b.T, dx = Math.abs(P.x - T.x), dz = P.z - T.z; if (dx < TRAS[b.k] + 0.4 && Math.abs(dz) < 1.3) { const s = dz < 0 ? -1 : 1; P.z = T.z + s * 1.34; if (blocked(P.x, P.z, 0.27)) P.z = T.z - s * 1.34; P.path = null; } },
  ajuda: () => staffN('carregador') > 0 || temPat('empilha'),
  enche(b) { const c = this.de(b.c); b.T.c.load(c ? c.cx.k / c.cx.n * 0.9 : 0.9); },
  pilha(b) { for (const m of b.g) scene.remove(m); b.g = []; const n = clamp(this.sobraNa(b), 0, 10); for (let i = 0; i < n; i++) { const E = temPat('esteira'), m = mesh(geo('cx_p'), MAT.std); if (E && i > 2) break; if (E) m.position.set(BAIA[b.i] + 4.5, 0.6, 16.4 - i * 0.52); else { const c = i % 4, h = i >> 2; m.position.set(BAIA[b.i] + 4.18 + (c % 2) * 0.66, 0.13 + h * 0.46, 15.55 + (c >> 1) * 0.42); } m.rotation.y = (i % 3 - 1) * 0.07; scene.add(m); b.g.push(m); } },
  some(b) { for (const m of b.g) scene.remove(m); if (b.col) delCol(b.col); if (b.dr) scene.remove(b.dr.p.g); scene.remove(b.T.c.g); const i = Tr.cars.indexOf(b.T); if (i >= 0) Tr.cars.splice(i, 1); if (this.B[b.i] === b) this.B[b.i] = null; },
  limpa() { this.solta(1); for (const b of this.B) if (b) this.some(b); this.B = [null, null, null]; for (const k in Crew) if (Crew[k].lv) { Crew[k].lv = null; Crew[k].nl = 0; } if (Patio.em) Patio.em.lv = null; },
  carrega() { this.limpa(); if (!S.pat) S.pat = {}; Patio.monta(); this.aloca(1); },
  solta(q) { if (!this.mao) return; const b = this.B.find(x => x && x.c === this.mao); if (b && !q) { b.mao -= this.nm; } this.mao = null; this.nm = 0; for (const m of this.m) P.body.body.remove(m); this.m = []; if (b) this.pilha(b); },
  pega() { const b = this.alvo(); if (!b || this.mao) return; const n = Math.min(temPat('carrinho') ? 2 : 1, this.sobraNa(b)); if (n < 1) return; this.mao = b.c; this.nm = n; b.mao += n; for (let i = 0; i < n; i++) { const m = mesh(geo('cx_p'), MAT.std); m.scale.setScalar(0.8); m.position.set(0, 0.46 + i * 0.36, 0.4); P.body.body.add(m); this.m.push(m); } this.pilha(b); Snd.play('colhe'); buzz(12); P.body.do('carrega', '', 0.3); },
  poe() { const b = this.alvo(), n = this.nm; if (!b) { this.solta(); return; } this.solta(1); P.ry = -Math.PI / 2; P.body.do('mao', '', 0.35); buzz([14, 20, 14]); this.entra(b, n, 1); },
  // n caixas entram no caminhão da vaga b
  entra(b, n, eu) { b.mao = Math.max(0, b.mao - n); const c = this.de(b.c); if (!c || !c.cx) return; c.cx.k = Math.min(c.cx.n, c.cx.k + n); const [x, z] = this.porta(b), perto = Math.abs(P.x - x) < 20 && !Dentro.on; if (perto) { Snd.play('bate'); spark(x - 0.6, 1.3, z, [0xd9a866, 0xffe27a, 0xffffff], 12, { s: 1.6, up: 2, r: 0.07 }); if (eu) floatText(P.x, 2.6, P.z, `${c.cx.k} de ${c.cx.n}`, c.cx.k === c.cx.n ? 'ouro' : ''); } this.enche(b); if (c.cx.k >= c.cx.n) this.paga(c, b); else saveLocal(); },
  paga(c, b) { const v = Math.round(c.pay * sellMul() * (Vale.tem('parque') ? 1.05 : 1)); S.contracts.splice(S.contracts.indexOf(c), 1); b.st = 2; b.tt = 0; cash(v, 'contratos', { w: CLI[c.cl].nm }); addXp(c.xp); S.fol += c.fol; stat('contract', 1); Ev.emit('contracts'); if (!Dentro.on && Math.abs(P.x - BAIA[b.i]) < 26) setTimeout(() => { celebrate(v, CLI[c.cl].nm + ': pedido entregue!'); coinRain(16); }, 260); saveLocal(); saveCloud(true); },
  passo(dt) {
    if (this.mao && (P.veh || Dentro.on || P.x > 34 || mode === 'fade' || P.body.sit)) this.solta(); this.aloca(); const longe = Dentro.on || Math.abs(P.x - 11) > 46;
    for (const b of this.B) { if (!b) continue; const T = b.T; b.tt += dt; if (!this.de(b.c) && b.st < 2) { b.st = 2; b.tt = 0; } if ((b.st === 0 || b.st === 3) && T.v > 0.4) this.sai(b);
      if (b.st === 0 && ((T.x - T.alvo < 0.25 && T.v < 0.3) || (longe && b.tt > 5) || b.tt > 30)) this.para(b);
      else if (b.st === 2 && b.tt > 1.6) { b.st = 3; b.tt = 0; T.alvo = undefined; T.van = 2; T.sp = 7; T.f = Patio.sai(b.i, this.B.some((q, j) => q && j < b.i && q.st < 3)); if (b.col) { delCol(b.col); b.col = null; } if (b.dr) { scene.remove(b.dr.p.g); b.dr = null; } if (!longe) { Snd.play('porta'); setTimeout(() => Snd.play('buzina'), 700); } }
      else if (b.st === 3 && (longe || T.x < BAIA[b.i] - 9)) { if (longe) this.some(b); else { this.B[b.i] = null; T.frete = 0; } } const D = b.dr; if (D) { const d = dist(D.x, D.z, P.x, P.z); D.p.g.position.set(D.x, 0, D.z); D.p.gira(dt, d < 5 ? Math.atan2(P.x - D.x, P.z - D.z) : 0.4); D.p.anim(dt, 0); } }
    Patio.passo(dt);
  },
  // o botão grande sempre sabe o próximo passo: pegar, levar, colocar
  aqui() { const b = this.alvo(); if (!b) return false; const [x, z] = this.mao ? this.porta(b) : this.monte(b); return dist(P.x, P.z, x, z) < 1.3; },
  ctx() { if (P.veh || Dentro.on) return null; if (this.mao) return { k: 'cg', t: this.aqui() ? 'Colocar' : 'Levar', ic: this.aqui() ? 'caixa' : 'caminhao' }; const b = this.alvo(); if (!b) return null; return this.aqui() ? { k: 'cg', t: 'Pegar', ic: 'caixa' } : P.z > 13 && P.x > -4 && P.x < 27 ? { k: 'cg', t: 'Carregar', ic: 'caixa' } : null; },
  age() { if (this.aqui()) { if (this.mao) this.poe(); else this.pega(); } else this.vai(); },
  vai() { if (Phone.on) Phone.close(true); const b = this.alvo(); if (!b) return; const [x, z] = this.mao ? this.porta(b) : this.monte(b); if (P.veh || P.x > CID + 40) { Onibus.vai(x, z, 'Pátio de carga'); return; } goTo(x, z, 0.5, () => { if (this.aqui()) { if (this.mao) this.poe(); else this.pega(); } }); },
  guia() { if (!this.L().length || mode !== 'play') return null; if (!this.pronto()) return { t: 'O caminhão está vindo pela avenida.' }; const b = this.alvo(); if (!b) return { t: 'A equipe está carregando o caminhão.' }; if (P.veh) return { el: '#b-car', t: 'Saia do veículo para carregar.' }; if (Ctx.k === 'cg') return { el: '#b-act', t: Guia.toque() + ' ' + Ctx.t + '.' }; return { w: this.monte(b), t: 'Pegue as caixas no pátio de carga.' }; },
};
// ---------- lugar no mapa e na tela ----------
LUGAR.patio = { p: 'patio', t: 'Pátio de carga', v: 'Vá até a placa do pátio, na frente da fazenda.', a: 'Pátio' }; Phone.apps.patio = { nm: 'Pátio', ic: 'vaga', g: gr('#f2c04a', '#c8801c') }; Phone.V.patio = () => Patio.tela(); APPQ.patio = () => S.mi >= 3 || S.contracts.length > 0;
POI.push({ id: 'patio', x: -1.6, z: 15.5, r: 1.6, t: () => 'Pátio', ic: 'vaga', on: () => S.lv >= 4, f: () => openApp('patio', { now: 1, lug: 1 }) }); PLACES.push(['patio', 'Pátio de carga', 'vaga', 11.5, 16, '#c8801c']);
Ev.on('buy', b => { if (b.kind !== 'pat') return; if (Phone.on) Phone.close(true); Patio.monta(); Sitio.monta('d'); Carga.aloca(); Snd.play('nivel'); buzz([20, 40, 30]); for (let i = 0; i < 40; i++) spark(-2 + Math.random() * 27, 0.2, 13.6 + Math.random() * 6.6, [0xf0e4c8, 0xffffff, 0xffe27a], 1, { s: 1.4, up: 2, r: 0.13, grow: 1.4, l: 0.8 }); toast(PATB[b.id].nm + ': pronto!'); });
