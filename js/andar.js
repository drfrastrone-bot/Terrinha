'use strict';
// ============================================================
// andar.js: a pessoa em movimento. O corpo é uma malha só, presa em treze ossos, e a cabeça e a ferramenta são peças à parte.
// Ossos: qu quadril · to tronco · lL kL fL e lR kR fR coxa, canela e pé · aL eL e aR eR braço e antebraço · sk saia · mL e mR onde a mão segura.
// Quem mexe no corpo de fora continua girando lL, lR, aL, aR e he, como antes: joelho e cotovelo acompanham.
//   ANDA    o passo: calcanhar no chão, peso, passagem, ponta do pé. O pé de apoio fica sempre no chão, e o corpo sobe e desce por causa dele
//   corpo   trabalho com as mãos: a mão vai até onde a coisa está, o cotovelo dobra, o joelho agacha e o pé fica plantado
// O tempo do joelho e do cotovelo ao andar foi estudado nos movimentos livres de Kay Lousberg (KayKit, CC0, licencas.txt)
// ============================================================
const PASSOP = Math.PI / 6; // o tamanho de cada pose do passo: doze por volta, como em um desenho animado
const ANDA = (() => { // f: de 0 a 1, com 0 no calcanhar tocando o chão na frente · coxa (menos é para a frente), joelho, inclinação do pé (mais é na ponta)
  const T = [[[0, -0.5], [0.1, -0.36], [0.25, -0.02], [0.4, 0.28], [0.5, 0.42], [0.6, 0.24], [0.72, -0.28], [0.85, -0.6], [0.94, -0.58], [1, -0.5]], [[0, 0.1], [0.1, 0.32], [0.25, 0.14], [0.4, 0.12], [0.5, 0.34], [0.6, 0.86], [0.72, 1.08], [0.85, 0.58], [0.94, 0.14], [1, 0.1]], [[0, -0.3], [0.08, 0], [0.38, 0], [0.5, 0.4], [0.6, 0.72], [0.72, 0.5], [0.85, -0.08], [1, -0.3]]];
  const v = (L, f) => { let i = 0; while (i < L.length - 2 && f > L[i + 1][0]) i++; const A = L[i], B = L[i + 1], a = A[0], p = A[1], b = B[0], q = B[1]; return lerp(p, q, smooth(0, 1, (f - a) / (b - a)) * 0.5 + (f - a) / (b - a) * 0.5); };
  return (f, o) => { f = fra(f); o[0] = v(T[0], f); o[1] = v(T[1], f); o[2] = v(T[2], f); return o; }; // o: onde escrever. Nenhuma lista nova a cada quadro: são dezenas de pessoas, e o navegador para o jogo para jogar fora o que sobra
})();
const _anL = [0, 0, 0], _anR = [0, 0, 0], _perna = (q, a, b, c, P, k) => { a.rotation.x = q[0] * P * k; b.rotation.x = q[1] * k * (0.5 + 0.5 * P); c.rotation.x = q[2] * k - a.rotation.x - b.rotation.x; a.rotation.z = 0; a.rotation.y = 0; };
const _pisa = (a, b, c) => { const x = a.rotation.x, y = x + b.rotation.x, p = y + c.rotation.x, s = Math.sin(p), q = Math.cos(p) * PERN[2]; return 0.4 - (PERN[0] * Math.cos(x) + PERN[1] * Math.cos(y)) * Math.cos(a.rotation.z) - q - Math.max(s * 0.125, -s * 0.05); };
const PERN = [0.195, 0.15, 0.055], BRAC = 0.325; // coxa, canela e altura do tornozelo · do ombro à palma
const _corG = new Map(); // corpos prontos: duas pessoas com a mesma roupa e as mesmas medidas usam o mesmo
const corK = (w, look) => JSON.stringify([look.skin, look.corpo, look.f, w.top, w.bottom, w.dress, w.shoes, w.neck, w.back, w.cor, w.est, w.ex]);
function corpoDe(w, look, G) {
  const k = corK(w, look); let g = _corG.get(k); if (g) { _corG.delete(k); _corG.set(k, g); if (G && G !== g) G.dispose(); return g; } g = G || corpoGeo(w, look); _corG.set(k, g); if (_corG.size > 110) { const [a, b] = _corG.entries().next().value; _corG.delete(a); b.dispose(); } return g;
}
// corpo e cabeça de alguém que vai aparecer daqui a pouco, um pedaço por quadro. Feito inteiro na hora em que a pessoa entrava na tela, o jogo parava por um instante
function* pessoaPassos(w, look) {
  if (!_corG.has(corK(w, look))) corpoDe(w, look, yield* corpoPassos(w, look)); yield; { const g = corpoDe(w, look); if (g.mg === undefined) Fixa.emagrece(g); } yield; const k = cabK(w, look); let t = _cabB.get(k); if (!t) t = yield* cabecaPassos(w, look, k); if (!t.m) { yield; const G = tplGeo(t.g); yield; const m = yield* soldaPassos(G); if (!t.m) t.m = m; } yield; if (t.m.mg === undefined) Fixa.emagrece(t.m);
}
class Person {
  constructor(look, wear) { this.g = new THREE.Group(); this.body = new THREE.Group(); this.g.add(this.body); this.t = Math.random() * 9; this.act = 0; this.actK = ''; this.sit = false; this.tip = -0.24; this.dress(look, wear); }
  dress(look, wear) {
    this.body.clear(); if (this.cp) this.cp.skeleton.dispose(); this.look = look; this.wear = wear; const F = this.F = medida(look), O = [], I = [], hx = 0.084 + 0.03 * (F.qu - 1), osso = (p, x, y, ax, ay) => { const b = new THREE.Bone(); b.position.set(x, y, 0); p.add(b); O.push(b); I.push(new THREE.Matrix4().makeTranslation(-ax, -ay, 0)); return b; }, B = this.body;
    this.hx = hx; this.ox = figOmbro(F); this.qu = osso(B, 0, 0.4, 0, 0.4); this.to = osso(B, 0, 0.44, 0, 0.44); for (const [s, L] of [[-1, 'L'], [1, 'R']]) { const a = this['l' + L] = osso(B, s * hx, 0.4, s * hx, 0.4), k = this['k' + L] = osso(a, 0, -PERN[0], s * hx, 0.4 - PERN[0]); this['f' + L] = osso(k, 0, -PERN[1], s * hx, PERN[2]); }
    for (const [s, L] of [[-1, 'L'], [1, 'R']]) { const a = this['a' + L] = osso(B, s * this.ox, 0.75, s * this.ox, 0.75), e = this['e' + L] = osso(a, 0, -0.155, s * this.ox, 0.595), m = this['m' + L] = new THREE.Object3D(); m.position.y = 0.155; e.add(m); }
    const q = saiaDe(wear), sk = osso(B, 0, 0.462, 0, 0.462); this.sk = q ? sk : null; this.skx = 1; this.cz = 1; const cp = this.cp = new THREE.SkinnedMesh(corpoDe(wear, look), MAT.std); cp.castShadow = cp.receiveShadow = true; cp.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.7, 0), 1.5); B.add(cp); cp.bind(new THREE.Skeleton(O, I), new THREE.Matrix4());
    this.c = null; this.he = mesh(cabecaGeo(wear, look), MAT.std); this.fa = mesh(caraGeo(wear, look), MAT.std); this.fa.receiveShadow = this.fa.castShadow = false; this.he.add(this.fa); this.he.position.set(0, 0.8, 0); B.add(this.he); this.he.scale.setScalar(1.16); this.he.receiveShadow = false; this.hk = PX.k;
    this.pa = (q && q.l ? 0.55 : q ? 0.82 : 1) * F.pa; this.aca = q && q.r > 0.4 ? 0.27 : q ? 0.19 : 0.07 + Math.max(0, Math.max(F.qu * 0.176, F.ci * 0.158) - this.ox + 0.036) * 3; this.aL.rotation.z = -this.aca; this.aR.rotation.z = this.aca; this.tool = mesh(toolGeo('enxada'), MAT.std); this.tool.visible = false; this.mR.add(this.tool); this.g.scale.setScalar(1.3 * [0.93, 1, 1.07][look.alt === undefined ? 1 : look.alt] * (F.al || 1)); if (this.hg) for (const k in this.hg) if (k) this.hg[k].dispose(); this.hg = { '': this.fa.geometry }; this.ex = ''; this.w = 0;
  }
  // da cintura para cima: retratos
  meio() { for (const m of [this.lL, this.lR]) { m.scale.setScalar(0.001); m.position.y = 0.5; } if (this.sk) this.sk.scale.setScalar(0.001); this.tool.visible = false; }
  // o queixo sobe quando a pessoa está de frente para a câmera e desce quando está de costas: assim o rosto aparece debaixo do chapéu
  queixo() { return this.reto ? this.tip : this.tip - 0.2 * Math.cos(this.g.rotation.y); }
  cara(ex) { const n = PX.k !== this.hk; if (this.ex === ex && !n) return; if (n) { for (const k in this.hg) this.hg[k].dispose(); this.hg = {}; this.hk = PX.k; } this.ex = ex; this.fa.geometry = this.hg[ex] || (this.hg[ex] = caraGeo(this.wear, this.look, ex)); }
  hold(n) { this.fo = 0; if (!n) { this.tool.visible = false; return; } this.tool.geometry = this.vivo && _toolG[n + '_v'] && temRaiz() ? _toolG[n + '_v'] : toolGeo(n); this.tool.visible = true; this.inc = TINC[n] === undefined ? 0.9 : TINC[n]; const m = n === 'semente' || n === 'cesto' ? this.mL : this.mR; if (this.tool.parent !== m) m.add(this.tool); if (this.act <= 0) this.punho(0); }
  // quanto o corpo precisa descer ou subir para o pé mais baixo ficar no chão
  chao() { return -Math.min(1, _pisa(this.lL, this.kL, this.fL), _pisa(this.lR, this.kR, this.fR)); }
  // v = velocidade (0..1+), act: tempo restante da ação
  // na bicicleta: cada perna estica quando o pedal desce
  pedala(f) { for (const [a, k, s] of [[this.lL, this.kL, Math.sin(f)], [this.lR, this.kR, -Math.sin(f)]]) { a.rotation.x = -1.12 + s * 0.36; k.rotation.x = 1.06 - s * 0.42; } }
  anim(dt, v0) {
    const v = this.vv = Math.abs(v0 - (this.vv || 0)) < 0.02 ? v0 : (this.vv || 0) + (v0 - (this.vv || 0)) * Math.min(1, dt * (v0 ? 18 : 13)), k = Math.min(1, v * 1.4), F = this.F; this.t += dt * (4 + v * 9);
    // andando, o passo tem doze poses certas por volta. Entre uma e outra a figura não muda nem um ponto: mudando um tantinho a cada quadro, o contorno fervia e parecia tremor
    const anda = v0 > 0.3 && k > 0.96 && (this.act <= 0 || (this.gt || 0) > 0.3), t = anda ? Math.floor(this.t / PASSOP) * PASSOP : this.t, m = anda ? 1 : Math.min(1, dt * 24), s = Math.sin(t), pe = Math.floor(this.t / Math.PI + 0.5), B = this.body; this.tp = t; this.pisou = v0 > 0.3 && pe !== this.pe; this.pe = pe;
    if (this.fo > 0 && (this.fo -= dt) <= 0 && !this.keep) this.hold('');
    if (this.sit) {
      if (this.c) this.solta(); this.lL.rotation.x = this.lR.rotation.x = -1.42; this.lL.rotation.z = -0.07; this.lR.rotation.z = 0.07; this.kL.rotation.x = this.kR.rotation.x = 1.02; this.fL.rotation.x = this.fR.rotation.x = 0.3; this.qu.rotation.set(0, 0, 0); this.to.rotation.set(0.04, 0, 0); this.aL.rotation.x = this.aR.rotation.x = -0.84; this.eL.rotation.x = this.eR.rotation.x = -0.54; B.position.y = -0.3; this.he.rotation.x = this.queixo(); if (this.sk) { this.sk.rotation.x = -0.95; this.sk.position.z = 0.03; } if (this.gsen) this.gsen(this, dt); return;
    }
    // ---- pernas
    const f = t / TAU - 0.75, P = this.pa; _perna(ANDA(f, _anL), this.lL, this.kL, this.fL, P, k); _perna(ANDA(f + 0.5, _anR), this.lR, this.kR, this.fR, P, k);
    // ---- parada, a pessoa descansa em uma perna de cada vez
    let w = 0; if (k < 0.1 && this.act <= 0 && !this.c && dt) { this.wt = (this.wt === undefined ? 1 + Math.random() * 3 : this.wt) - dt; if (this.wt < 0) { this.wt = 3.5 + Math.random() * 5; this.wa = this.wa ? 0 : Math.random() < 0.5 ? -1 : 1; } w = this.wa || 0; } if (dt) this.w += (w - this.w) * Math.min(1, dt * 6); if (Math.abs(this.w - w) < 0.01) this.w = w; w = this.w * (1 - k);
    if (w) { const [a, b, c] = w > 0 ? [this.lL, this.kL, this.fL] : [this.lR, this.kR, this.fR], e = Math.abs(w); a.rotation.x = -0.2 * e; b.rotation.x = 0.42 * e; c.rotation.x = -0.22 * e; a.rotation.y = -Math.sign(w) * 0.3 * e; }
    // ---- quadril, tronco e cabeça: um gira para cada lado
    const co = Math.cos(t), mo = F.mo, ap = -Math.cos(TAU * (f - 0.25)), ty = s * 0.11 * k * mo, rs = Math.sin(t * 0.55), par = k < 0.1; this.qu.rotation.y = -s * 0.13 * k * mo; this.qu.rotation.z = ap * 0.05 * k * mo - w * 0.05; this.to.rotation.set(0, ty, -ap * 0.02 * k + w * 0.02); this.to.scale.set(par ? 1 + rs * 0.008 : 1, par ? 1 + rs * 0.013 : 1, par ? 1 + rs * 0.016 : 1);
    if (this.sk) { this.sk.position.z = 0; this.sk.rotation.x = 0.07 * k + co * 0.04 * k; this.sk.rotation.z = s * 0.07 * k + (par ? Math.sin(t * 0.4) * 0.01 : 0); this.sk.rotation.y = -s * 0.09 * k; this.sk.scale.x = this.skx * (1 + 0.05 * k * Math.abs(co)); }
    let aL = -s * 0.56 * k * mo, aR = s * 0.56 * k * mo, cu = 0.06 * k + F.pt; B.position.y = this.chao(); this.he.rotation.z = s * 0.025 * k - w * 0.03; this.he.rotation.x = this.queixo() - F.pt * 0.7 + Math.cos(t * 2) * 0.026 * k; this.he.position.y = 0.8 + (par ? rs * 0.003 : 0);
    let zL = -this.aca, zR = this.aca, tx = 0, by = 0, bz = -ap * 0.03 * k * mo, q = null; if (this.vivo) this.vida(dt, v0);
    if (this.act > 0) { // cada gesto é uma pequena pose que muda com o tempo (GESTO, em corpo.js)
      this.act -= dt; this.gt = (this.gt || 0) + dt; q = (GESTO[this.actK] || GESTO.usa)(clamp(1 - this.act / (this.dur || 0.26), 0, 1), anda ? Math.floor(this.gt * 4) / 4 : this.gt, this); if (q.aR !== undefined) aR = q.aR; if (q.aL !== undefined) aL = q.aL; if (q.zR !== undefined) zR = q.zR; if (q.zL !== undefined) zL = q.zL; if (q.cu !== undefined) cu = q.cu + F.pt * 0.6; tx = q.tx || 0; by = q.y || 0; bz = q.bz || 0; this.he.rotation.x += q.hx || 0; this.he.rotation.z += q.hz || 0;
      if (this.act <= 0) { this.gt = 0; this.fo = 0.3; } // a ferramenta ainda fica um instante na mão
    }
    if (q || this.c) { this.corpo(q, m, k, aR, zR, aL, zL, cu, by, bz); return; }
    // ---- braços: vão com o ombro, e o cotovelo dobra mais quando a mão vai para a frente
    B.position.x = ap * 0.012 * k * mo + w * 0.014; this.aL.position.set(-this.ox * Math.cos(ty), 0.75 + (par ? rs * 0.004 : 0), this.ox * Math.sin(ty)); this.aR.position.set(this.ox * Math.cos(ty), this.aL.position.y, -this.ox * Math.sin(ty)); const cot = a => -(0.16 + k * (0.16 + 0.62 * clamp(-a, 0, 1)));
    const vai = (A, E, a, z) => { const c = cot(a); A.rotation.x += (a - c * 0.32 - A.rotation.x) * m; A.rotation.z += (z - A.rotation.z) * m; E.rotation.x += (c - E.rotation.x) * m; }; vai(this.aR, this.eR, aR, zR + w * 0.03); vai(this.aL, this.eL, aL, zL + w * 0.03);
    B.rotation.x += (cu - B.rotation.x) * m; B.rotation.z += (bz - w * 0.02 - B.rotation.z) * m; B.position.y += by; if (this.tool.visible || this.txx) this.punho((this.txx || 0) + (tx - (this.txx || 0)) * m);
  }
  // gira a ferramenta na mão, e não no ombro
  punho(a) { this.txx = Math.abs(a) < 0.004 ? 0 : a; this.tool.rotation.set(0, 0, 0); const c = Math.cos(a), s = Math.sin(a), y = -0.3, z = 0.05, t = this.tool; t.rotation.x = a; t.position.set(0, y - (y * c - z * s), z - (y * s + z * c)); }
  // vira aos poucos, nunca de uma vez
  gira(dt, ry) { this.ry = this.ry === undefined ? ry : this.ry + angTo(this.ry, ry) * Math.min(1, dt * 12); this.vira(this.ry); }
  // para que lado a figura é desenhada: trinta e dois lados, e só troca quando já passou da metade do caminho. Assim um dedo que treme não refaz o desenho a cada quadro
  vira(ry) { const p = Math.PI / 16; if (this.la === undefined || Math.abs(angTo(this.la * p, ry)) > p * 0.62) this.la = Math.round(ry / p); this.g.rotation.y = this.la * p; }
  // o corpo todo trabalha: o quadril desce e vai, o tronco dobra e gira, os pés ficam plantados e as mãos vão até onde a coisa está
  // q (de GESTO), além de braços e tronco: gi giro do tronco · ag quanto agacha · dx, dz para onde o peso vai · eL, eR pé à frente ou atrás · ab pés abertos · lL, lR pé no alto · cv quanto o cotovelo dobra
  // rx ry rz e lx ly lz: onde fica cada mão, contando do chão entre os pés · fi inclinação do cabo (0 em pé, 1,57 deitado para a frente) e yw para que lado · md onde a outra mão segura o cabo
  corpo(q, m, k, aR, zR, aL, zL, cu, by, bz) {
    const c = this.c || (this.c = { q: 0, gi: 0, ag: 0, dx: 0, dz: 0, eL: 0, eR: 0, ab: 0, lL: 0, lR: 0, mk: 0, fi: 0, yw: 0, fv: 0, sR: 1, sL: 1 }), R = this.body.rotation, B = this.body.position, o = q || _nada; c.q += ((q ? 1 : 0) - c.q) * (q ? m : m * 0.7); if (!q && c.q < 0.015) { this.solta(); this.anim(0, this.vv); return; }
    const w = c.q * (1 - k); for (const f of _CQ) c[f] += ((o[f] || 0) - c[f]) * m; R.x += (cu - R.x) * m; R.z += (bz - R.z) * m; const g0 = R.y; R.y = c.gi * (1 - 0.6 * k); this.he.rotation.y += (g0 - R.y) * 0.8; this.hof = -R.y * 0.8; this.he.rotation.x -= R.x * 0.42 * c.q; this.to.rotation.y *= 1 - c.q; this.qu.rotation.y = this.qu.rotation.y * (1 - w) - R.y * 0.55 * w;
    const cx = Math.cos(R.x), sx = Math.sin(R.x), cy = Math.cos(R.y), sy = Math.sin(R.y), cz = Math.cos(R.z), sz = Math.sin(R.z);
    // o corpo dobra no quadril, e não no pé
    const hx = -sz * cy * 0.4, h1 = cz * 0.4, h2 = sz * sy * 0.4, hy = h1 * cx - h2 * sx, hz = h1 * sx + h2 * cx, pulo = Math.max(0, by); B.x = (c.dx * (1 - k) - hx) * c.q; B.z = (c.dz * (1 - k) - hz) * c.q; B.y += by + (0.4 - c.ag * (1 - 0.6 * k) - hy) * c.q;
    // de um ponto do chão para as contas do corpo, e o ângulo de um braço ou de uma perna que nasce em (a, b, 0) e quer chegar lá
    const alcanca = (a, b, x, y, z) => { x -= B.x; y -= B.y; z -= B.z; const y2 = y * cx + z * sx, z2 = -y * sx + z * cx, x1 = x * cy - z2 * sy, z1 = x * sy + z2 * cy; x = x1 * cz + y2 * sz - a; y = -x1 * sz + y2 * cz - b; z = z1; const l = Math.hypot(x, y, z) || 0.01; _al.l = l; _al.z = Math.asin(clamp(x / l, -1, 1)); _al.x = Math.atan2(-z, -y); if (_al.x > 1.4) _al.x -= TAU; _al.u = x / l; _al.v = y / l; _al.w = z / l; return _al; };
    // o joelho dobra o que falta para o pé chegar no chão, e a sola fica plana
    for (const s of [-1, 1]) { const [L, K, E] = s < 0 ? [this.lL, this.kL, this.fL] : [this.lR, this.kR, this.fR], p = alcanca(s * this.hx, 0.4, s * (this.hx + 0.01 + c.ab), pulo + (s < 0 ? c.lL : c.lR), s < 0 ? c.eL : c.eR), b = Math.acos(clamp(p.l / 0.4, 0.34, 1)), th = p.x - b; L.rotation.x += (th - L.rotation.x) * w; K.rotation.x += (b * 2 - K.rotation.x) * w; E.rotation.x += (-(R.x + th + b * 2) * (pulo > 0.03 ? 0.4 : 1) - E.rotation.x) * w; L.rotation.z = p.z * w; L.rotation.y = -R.y * w + s * clamp(b, 0, 0.7) * 0.4 * w; L.scale.y = 1 + (clamp(p.l / 0.4, 1, 1.14) - 1) * w; }
    if (this.sk) { this.sk.rotation.x -= R.x * 0.72 * c.q; this.sk.rotation.y = -R.y * 0.7 * c.q; this.sk.scale.y = 1 - clamp(c.ag, 0, 0.3) * 1.5 * c.q; this.sk.scale.z = this.cz * (1 + Math.abs(c.eL - c.eR) * 0.7 * w); }
    // a mão direita; depois a ferramenta; por último a esquerda, que pode segurar no mesmo cabo
    const poe = (A, a, z, l, n) => { const E = A === this.aR ? this.eR : this.eL, d = l ? Math.acos(clamp(l / BRAC, 0.36, 1)) : (o.cv === undefined ? 0.34 : o.cv) / 2, x = a + (l ? d : d * 0.8); A.rotation.x += (x - A.rotation.x) * n; A.rotation.z += (z - A.rotation.z) * n; E.rotation.x += (-d * 2 - E.rotation.x) * n; const f = A === this.aR ? 'sR' : 'sL', b = A.position, s = A === this.aR ? this.ox : -this.ox; c[f] += ((l ? clamp(l / BRAC, 1, 1.12) : 1) - c[f]) * n; A.scale.y = c[f]; const e = l ? clamp(l - BRAC * 1.12, 0, 0.1) : 0; b.x += (s + _al.u * e - b.x) * n; b.y += (0.75 + _al.v * e - b.y) * n; b.z += (_al.w * e - b.z) * n; };
    if (o.rx !== undefined) { const p = alcanca(this.ox, 0.75, o.rx, o.ry, o.rz); poe(this.aR, p.x, p.z, p.l, m); } else poe(this.aR, aR, zR, 0, m);
    // o cabo aponta para onde o gesto manda (fi e yw), não importa como o braço está. Entra e sai aos poucos
    const esq = this.tool.parent === this.mL, cabo = () => {
      const t = this.tool, f = o.fi !== undefined && t.visible; if (f) { if (c.fv < 0.02) { c.fi = o.fi; c.yw = o.yw || 0; } c.fi += (o.fi - c.fi) * m; c.yw += ((o.yw || 0) - c.yw) * m; } c.fv += ((f ? 1 : 0) - c.fv) * m; if (!t.visible) { c.fv = 0; return; } this.txx = 0;
      _q1.setFromAxisAngle(_eY, c.yw).multiply(_q2.setFromAxisAngle(_eX, c.fi - this.inc)); const [A, E] = esq ? [this.aL, this.eL] : [this.aR, this.eR]; _q2.copy(this.body.quaternion).multiply(A.quaternion).multiply(E.quaternion).invert().multiply(_q1); t.quaternion.set(0, 0, 0, 1).slerp(_q2, c.fv); t.position.copy(_pu).applyQuaternion(t.quaternion).negate().add(_pu);
    };
    if (!esq) cabo(); let n = m;
    if (o.md !== undefined) { // a outra mão vai até o cabo, a md da direita
      const A = this.aR, h = _v1.set(0, -0.145, 0.04).applyQuaternion(this.eR.quaternion); h.y -= 0.155; h.y *= A.scale.y; h.applyQuaternion(A.quaternion).add(A.position).applyQuaternion(this.body.quaternion).add(B); const sf = Math.sin(c.fi) * o.md, p = alcanca(-this.ox, 0.75, h.x + sf * Math.sin(c.yw), h.y + Math.cos(c.fi) * o.md, h.z + sf * Math.cos(c.yw)); c.mk += (1 - c.mk) * m * 0.5; n = m + (1 - m) * c.mk; poe(this.aL, p.x, p.z, p.l, n);
    } else { c.mk = 0; if (o.lx !== undefined) { const p = alcanca(-this.ox, 0.75, o.lx, o.ly, o.lz); poe(this.aL, p.x, p.z, p.l, m); } else poe(this.aL, aL, zL, 0, m); }
    if (esq) cabo();
  }
  // o trabalho acabou: tudo volta ao lugar
  solta() { this.c = null; this.hof = 0; this.punho(0); const B = this.body; B.position.x = B.position.z = 0; B.rotation.y = 0; this.to.rotation.set(0, 0, 0); this.qu.rotation.set(0, 0, 0); for (const [L, x] of [[this.lL, -this.hx], [this.lR, this.hx]]) { L.rotation.y = L.rotation.z = 0; L.scale.y = 1; L.position.set(x, 0.4, 0); } for (const [A, s] of [[this.aL, -1], [this.aR, 1]]) { A.scale.y = 1; A.position.set(s * this.ox, 0.75, 0); } if (this.sk) { this.sk.rotation.y = 0; this.sk.scale.y = 1; this.sk.scale.z = this.cz; } }
  do(kind, tool, dur) { kind = kind === 'usa' && GFERR[tool] || kind; this.vz = this.actK === kind && (this.act > 0 || this.fo > 0) ? (this.vz || 0) + 1 : 0; if (this.actK !== kind) this.gt = 0; this.actK = kind; this.act = this.dur = dur || 0.26; this.hold(tool); }
}
