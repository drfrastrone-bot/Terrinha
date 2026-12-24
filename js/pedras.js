'use strict';
// ============================================================
// pedras.js — a Sala das Pedras do Museu do Vale: abre quando a primeira pedra bonita sai da lavra
// S.mu['m:<pedra>'] = dia em que foi doada (conta separada das 48 peças) · S.pq = prêmios da sala já entregues
// ============================================================
model('mv_cristal', g => { g.b(0.34, 0.34, 0.34, 0, 0, 0, PAL.wood, { r: 0.02 }); g.b(0.4, 0.05, 0.4, 0, 0.34, 0, PAL.woodD, { r: 0.01 }); for (const [x, z, h, r, a] of [[0, 0, 0.62, 0.11, 0.04], [0.13, 0.05, 0.4, 0.085, -0.34], [-0.13, 0.04, 0.44, 0.085, 0.32], [0.03, 0.13, 0.27, 0.06, -0.08]]) { g.push(x, 0.38, z, 0, 1, 0, a); g.c(r, r * 1.05, h * 0.74, 0, 0, 0, [0x8a5ad8, 0xe8c8ff], { seg: 6, glow: -1.1 }); g.c(0.01, r, h * 0.26, 0, h * 0.74, 0, [0xc090ff, 0xffffff], { seg: 6, glow: -1.1 }); g.pop(); } });
MOV.cristal = { id: 'cristal', nm: 'Luminária de cristal', w: 1, h: 1, p: 6400, lv: 1, o: { luz: 2.2, g: 'enfeite' }, g: 'enfeite' }; // só sai do museu: não está em MOVEIS, a lista da loja
const Pedras = {
  X: 26.4, W: 10.4, PQ: [[3, 'din', 8], [6, 'din', 24], [10, 'cristal']],
  tot: () => GEMAS.length, n: () => GEMAS.filter(a => Museu.tem('m:' + a.id)).length, abriu: () => !!(S && S.lav && S.lav.g && Object.keys(S.lav.g).length) || Pedras.n() > 0,
  // cada pedra no seu pedestal; a última fica no meio da sala
  lugar(i) { const X = this.X, F = [[1.25, 1.9], [3.0, 1.9], [7.5, 1.9], [9.25, 1.9], [1.25, 7.7], [3.0, 7.7], [7.5, 7.7], [9.25, 7.7]], c = this.W / 2; return GEMAS[i].id === 'peixe' ? [X + c, 0.1] : GEMAS[i].id === 'diamante' ? [X + c, 5] : [X + F[i > 5 ? i - 1 : i][0], F[i > 5 ? i - 1 : i][1]]; },
  monta(D) {
    const X = this.X, W = this.W, c = X + W / 2, h = D.H / PX.ppu / PX.cos, g = new Geo(), v = new Geo();
    // parede de noite com veio de cristal, piso de ardósia
    D.parede(X, W, { f(c, W, H) { _pp1(c, '#33284e', 0, 0, W, H); const r = mulberry32(9); for (let i = 0; i < W / 5; i++) { const x = r() * W | 0, y = r() * (H - 8) | 0, k = r(); _pp1(c, k < 0.5 ? '#42346a' : '#2a2042', x, y, 2 + r() * 4 | 0, 1); if (k > 0.86) { _pp1(c, '#8a6ad0', x, y, 1, 3); _pp1(c, '#8a6ad0', x - 1, y + 1, 3, 1); _pp1(c, '#e8d8ff', x, y + 1, 1, 1); } } rodape(c, W, H, '#c79a3a', '#ffe09a'); } });
    D.piso(X, W, 10.6, { f(c, W, H) { for (let j = 0; j * 12 < H; j++) for (let i = 0; i * 18 < W + 18; i++) { const x = i * 18 - (j % 2) * 9; _pp1(c, ['#4c4668', '#544e72', '#464060'][(i * 5 + j * 3) % 3], x, j * 12, 18, 12); _pp1(c, '#5f597e', x, j * 12, 18, 1); _pp1(c, '#37324e', x, j * 12 + 11, 18, 1); _pp1(c, '#37324e', x + 17, j * 12, 1, 12); } } });
    // passagem em arco, com cristais dos dois lados
    for (const z of [3.62, 6.36]) { g.b(0.62, h, 0.42, 26.15, 0, z, [0x57506a, 0x8a83a4], { r: 0.02 }); g.b(0.72, 0.14, 0.52, 26.15, 0, z, PAL.gold, { r: 0 }); g.b(0.72, 0.12, 0.52, 26.15, h - 0.3, z, PAL.gold, { r: 0 }); D.bate(26.15, z, 0.31, 0.21); } g.b(0.5, h, 10.8 - 6.4, 26.15, 0, 6.4 + (10.8 - 6.4) / 2, 0xe8d9c0, { r: 0 }); g.b(0.52, 0.12, 4.4, 26.15, h, 8.6, 0x6b3f22, { r: 0 }); D.bate(26.15, 8.6, 0.25, 2.2);
    for (const [x, z, t, s] of [[X + 0.75, 0.55, 2, 0.9], [X + W - 0.75, 0.55, 3, 0.9], [X + W - 0.6, 9.7, 2, 0.8], [X + 0.85, 9.75, 3, 0.7]]) { const m = mesh(geo('lv_cristal' + t), MAT.std); m.position.set(x, 0, z); m.scale.setScalar(s); D.g.add(m); D.bate(x, z, 0.36, 0.3); }
    // tapete redondo no meio e os pedestais
    [[1.75, 0x5a3f8c], [1.62, PAL.gold], [1.54, 0x6f4fa8], [1.16, 0x5a3f8c]].forEach(([r, k], i) => g.c(r, r, 0.012 + i * 0.004, c, 0.004, 5, k, { seg: 30 }));
    const luz = []; GEMAS.forEach((a, i) => {
      const k = 'm:' + a.id, t = Museu.tem(k), [x, z] = this.lugar(i), meio = a.id === 'diamante';
      if (a.id === 'peixe') { g.b(1.9, 1.18, 0.1, x, 1.0, 0.07, [0x6b4a2a, 0x9a6c3e], { r: 0.02 }); g.b(1.7, 0.98, 0.04, x, 1.1, 0.12, t ? 0xf4e6c8 : 0x4a4262, { r: 0 }); D.pts.push({ x, z: 0.1, hx: 0.9, hz: 0.25, t: 'Ver', ic: 'gema', f: () => Museu.ver(k), alt: 1.7, peso: 0.1 }); if (t) { const m = mesh(geo('q_peixe'), MAT.std, false); m.position.set(x, 1.16, 0.16); m.scale.setScalar(1.42); D.g.add(m); luz.push([x, 0.9, 1.6]); } return; }
      const r = meio ? 0.5 : 0.36, H = meio ? 0.78 : 0.7; g.c(r + 0.1, r + 0.14, 0.12, x, 0, z, [0x57506a, 0x8a83a4], { seg: 14 }); g.c(r - 0.08, r - 0.02, H - 0.2, x, 0.1, z, [0x6a6284, 0xa49cc0], { seg: 14 }); g.c(r + 0.05, r - 0.04, 0.14, x, H - 0.12, z, [0x6a6284, 0xb8b0d4], { seg: 14 }); g.c(r, r, 0.02, x, H + 0.02, z, t ? 0x3a2a5c : 0x2a2240, { seg: 14 }); g.b(0.3, 0.12, 0.03, x, 0.3, z + r - 0.03, PAL.gold, { r: 0 }); D.bate(x, z, r + 0.02, r - 0.04); D.pts.push({ x, z, hx: r, hz: r - 0.04, t: 'Ver', ic: 'gema', f: () => Museu.ver(k), alt: 1.5 });
      if (t) { const m = mesh(geo('q_' + a.id), MAT.std); m.position.set(x, H + 0.05, z); m.scale.setScalar(meio ? 1.5 : 1.25); D.g.add(m); Museu.fx.push({ gira: m }); v.c(r + 0.01, r + 0.01, 0.016, x, H + 0.03, z, a.id === 'diamante' ? 0xdff6ff : 0xb898f0, { seg: 14, glow: -0.7 }); luz.push([x, z + 0.25, meio ? 2.6 : 1.9]); } else g.b(0.16, 0.012, 0.16, x, H + 0.04, z, 0x4a4262, { r: 0 });
    });
    { const s = signMesh(76, 13, (c, W, H) => { pxPlate(c, W, H, '#5a3f8c', '#2a1c46', '#8a6ad0', '#3f2a68'); pxText(c, 'SALA DAS PEDRAS', W / 2, 9, '#ffe9b0', F5); }); s.position.set(X + 2.42, 2.68, 0.09); D.g.add(s); }
    D.g.add(mesh(g.build(), MAT.std)); if (luz.length) { D.g.add(mesh(v.build(), MAT.std, false)); const o = new THREE.Object3D(), M = Pedras.mat || (Pedras.mat = World.glowMat.clone()), m = new THREE.InstancedMesh(World.glowG, M, luz.length); M.uniforms.uNight = { value: 1 }; M.uniforms.uF = { value: 0.55 }; M.uniforms.uC = { value: new THREE.Color(0.62, 0.42, 1) }; if (!M.pd) { M.pd = 1; M.fragmentShader = M.fragmentShader.replace('uniform float uNight,uF;', 'uniform float uNight,uF; uniform vec3 uC;').replace('vec3(1.,.47,.10)', 'uC'); } luz.forEach((l, i) => { o.position.set(l[0], 0.05, l[1]); o.rotation.x = -Math.PI / 2; o.scale.set(l[2] * 1.15, l[2], 1); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.frustumCulled = false; m.renderOrder = 2; D.g.add(m); }
  },
  // a Helena conta da sala, uma vez só, quando a primeira pedra sobe da lavra
  garante() { if (!S || !S.lav || S.seen.lvh || mode !== 'play' || sheetOn || Dentro.on || Visita.on || Avo.on || Gesto.on || !this.abriu()) return; S.seen.lvh = 1; if (!this.n()) message('helena', 'O Tião me contou que você achou uma pedra das bonitas lá embaixo! Desocupei uma sala inteira do museu, pintei de cor de noite e pus dez pedestais. É a Sala das Pedras. Só falta a sua.'); },
  premios() { const n = this.n(), pr = []; for (const [k, t, m] of this.PQ) if (k > (S.pq || 0) && n >= k) { S.pq = k; if (t === 'din') { const v = valeNv(m); cash(v, 'metas'); pr.push([svg('moeda'), '+' + rs(v)]); } else { const c = Casa.d(); c.gu[t] = (c.gu[t] || 0) + 1; pr.push([img('m:mv_' + t), MOV[t].nm + ' para a sua casa']); } } return pr; },
  passo(dt) { // os cristais piscam devagar
    if ((this.T = (this.T || 0) - dt) > 0) return; this.T = 0.3; const x = P.x - Dentro.X; if (x < 20) return; const L = GEMAS.map((a, i) => i).filter(i => Museu.tem('m:' + GEMAS[i].id) && GEMAS[i].id !== 'peixe'); if (!L.length) return; const q = this.lugar(L[Math.random() * L.length | 0]); spark(Dentro.X + q[0] + (Math.random() - 0.5) * 0.4, 0.95 + Math.random() * 0.4, q[1] + 0.1, [0xffffff, 0xe0c8ff, 0xbff0ff], 1, { s: 0.05, up: 0.2, r: 0.05, g: 0, l: 0.7, w: 0.05 });
  },
};
// ---------- o museu aprende a receber pedras ----------
{
  const O = {}; for (const k of ['itens', 'nome', 'foto', 'premios', 'deve', 'doa', 'ver', 'tela', 'monta', 'passo', 'chega']) O[k] = Museu[k];
  const gem = k => k.slice(0, 2) === 'm:', G = () => S.lav && S.lav.g || {};
  Museu.n = () => S.mu ? Object.keys(S.mu).filter(k => !gem(k)).length : 0;
  Museu.itens = function () { return [...O.itens.call(this), ...GEMAS.map(a => ['m:' + a.id, !!G()[a.id]])]; };
  Museu.nome = function (k) { return gem(k) ? GEMB[k.slice(2)].nm : O.nome.call(this, k); };
  Museu.foto = function (k, nd) { if (!gem(k)) return O.foto.call(this, k, nd); const i = 'm:q_' + k.slice(2); return nd ? `<img class="ndq" alt="" src="${icon(i)}">` : img(i); };
  Museu.deve = function () { return O.deve.call(this) || Pedras.PQ.some(([n]) => n > (S.pq || 0) && Pedras.n() >= n); };
  Museu.premios = function () { return [...O.premios.call(this), ...Pedras.premios()]; };
  Museu.doa = function () {
    const g = this.novos().filter(gem).length, a = Pedras.n(); this.so = g && g === this.novos().length; O.doa.call(this); this.so = 0; const b = Pedras.n();
    if (g && b >= Pedras.tot() && a < Pedras.tot()) sheetQ.push([`<div class="day unb"><small>Sala das Pedras</small><div class="unf">${img('m:q_diamante')}</div><h2>A sala inteira brilhou!</h2><p>As ${Pedras.tot()} pedras do Cafundó estão aqui. A Helena apagou a luz só para ver, e ninguém sentiu falta da lâmpada.</p><button class="btn go" data-s="x">Que lindeza</button></div>`, { f: () => closeSheet() }]);
  };
  Museu.resumo = function () { return this.so ? `Sala das Pedras · ${Pedras.n()} de ${Pedras.tot()} pedras` : `Museu do Vale · ${this.n()} de ${this.tot()} peças`; };
  Museu.ver = function (k) {
    if (!gem(k)) { O.ver.call(this, k); return; } const a = GEMB[k.slice(2)], t = this.tem(k), n = !!G()[a.id];
    sheet(`<div class="day unb"><small>${t ? `No museu desde o dia ${S.mu[k]}` : n ? 'Você já tem! Falta doar' : 'Pedestal vazio'}</small><div class="unf">${this.foto(k, !t && !n)}</div><h2>${t || n ? a.nm : '???'}</h2><p>${t || n ? a.ds : `Aparece na lavra, a ${Lavra.fundo(a.g)} metros de fundo ou mais.`}</p>${!t && n ? '<div class="two"><button class="btn" data-s="x">Depois</button><button class="btn go" data-s="d">Doar agora</button></div>' : '<button class="btn go" data-s="x">Fechar</button>'}</div>`, { f: () => { closeSheet(); this.doa(); } });
  };
  Museu.monta = function (D) { this.mais = Pedras.abriu() ? Pedras.X - 26 + Pedras.W : 0; O.monta.call(this, D); if (this.mais) Pedras.monta(D); };
  Museu.passo = function (dt) { O.passo.call(this, dt); if (this.mais) Pedras.passo(dt); };
  Museu.chega = function () { const L = this.novos(), g = L.filter(gem).length; if (g && g === L.length) { setTimeout(() => toast('A Sala das Pedras fica à direita. ' + Guia.toque() + ' Doar para expor o que você achou.'), 650); return; } O.chega.call(this); };
  Museu.tela = function () {
    const h = O.tela.call(this); if ((Phone.tab.pesca || 'peixes') !== 'achados' || !Lavra.tem()) return h; const Q = G(), k = GEMAS.filter(a => Q[a.id]).length, i = h.lastIndexOf('<button class="card cvd"'), s = `<p class="sec">Pedras da lavra <small>${k} de ${GEMAS.length}</small></p><div class="alb">${GEMAS.map(a => `<div class="${Q[a.id] ? '' : 'nd'}">${this.foto('m:' + a.id, !Q[a.id])}<b>${Q[a.id] ? a.nm : '???'}</b><span>${Q[a.id] ? '×' + fmt(Q[a.id].n) : Lavra.fundo(a.g) + ' m'}</span></div>`).join('')}</div>`; return i < 0 ? h + s : h.slice(0, i) + s + h.slice(i);
  };
}
