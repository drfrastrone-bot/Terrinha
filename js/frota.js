'use strict';
// ============================================================
// frota.js — nada aparece sozinho (3.42): o que se compra chega, e dá para ver chegar.
// Caminhão-tanque: entra na fazenda, duas pessoas descem, puxam a mangueira até o tanque, enchem e vão embora.
// Caminhão com guindaste: passa a caixa de vidro com o veículo, ou a carga de obra, por cima da cerca.
// Máquina e caminhão vêm dirigidos, com um laço no teto. O helicóptero vem voando.
// Frota.on = o serviço de agora, um por vez. Cada serviço é uma função em passos (function*): uma linha embaixo da outra, na ordem em que as coisas acontecem.
// Nada daqui vai para o salvamento: se a pessoa sai de perto ou fecha o jogo, o serviço termina na hora e o que foi pago está lá.
// ============================================================
{
  const vm = [0xc42f28, 0xe8483c], am = 0xf2c22a, br = [0xe9e4d8, 0xffffff], cz = 0xc6ccd8, W = 1.62;
  const cab = (g, c) => {
    g.b(W - 0.3, 0.24, 5.5, 0, 0.55, -0.32, 0x3a3d4a, { r: 0.04 }); g.b(W, 1.42, 1.35, 0, 0.62, 1.8, c, { r: 0.16, seg: 2 }); g.b(W - 0.14, 0.6, 0.1, 0, 1.3, 2.45, 0x26334a, { r: 0.04 }); g.b(W + 0.03, 0.13, 1.38, 0, 0.98, 1.8, 0xfff3dc, { r: 0 });
    for (const s of [-1, 1]) { g.b(0.06, 0.52, 0.7, s * (W / 2), 1.32, 1.9, 0x26334a, { r: 0.02 }); g.b(0.3, 0.2, 0.08, s * 0.56, 0.72, 2.47, 0xfff6d0, { r: 0.04, glow: 2.2 }); g.b(0.16, 0.2, 0.05, s * 0.62, 0.56, -3.08, 0xe5352c, { r: 0.02, glow: 0.9 }); g.b(0.1, 0.34, 0.12, s * (W / 2 + 0.13), 1.42, 2.32, 0x2b2d3a, { r: 0.03 }); }
    g.b(W + 0.08, 0.2, 0.16, 0, 0.42, 2.47, 0xe8ecf2, { r: 0.05 }); g.b(0.8, 0.26, 0.05, 0, 0.72, 2.47, 0x2b2d3a, { r: 0.03 }); for (const x of [-0.5, 0, 0.5]) g.b(0.16, 0.09, 0.12, x, 2.04, 2, 0xf7a02c, { r: 0.02, glow: 1.6 });
  };
  VEH.pipa = (g, c) => {
    cab(g, c); for (const z of [-2.35, -0.95, 0.45]) g.b(1.2, 0.3, 0.2, 0, 0.74, z, 0x5a6072, { r: 0 }); g.c(0.8, 0.8, 3.7, 0, 1.6, -0.95, br, { axis: 'z', seg: 18 }); for (const z of [-2.2, 0.3]) g.c(0.82, 0.82, 0.42, 0, 1.6, z, vm[1], { axis: 'z', seg: 18 }); g.c(0.815, 0.815, 0.12, 0, 1.6, -0.95, am, { axis: 'z', seg: 18 });
    for (const s of [-1, 1]) g.c(0.66, 0.66, 0.08, 0, 1.6, -0.95 + s * 1.87, cz, { axis: 'z', seg: 16 }); for (const z of [-1.7, -0.2]) g.c(0.2, 0.2, 0.12, 0, 2.36, z, 0x5a6072, { seg: 10 }); g.b(0.5, 0.05, 2.6, 0, 2.42, -0.95, cz, { r: 0 });
    for (const s of [-1, 1]) { g.b(0.34, 0.5, 0.7, s * 0.66, 0.5, -2.62, vm, { r: 0.02 }); g.c(0.13, 0.13, 0.12, s * 0.88, 0.76, -2.62, 0x26262e, { axis: 'x', seg: 10 }); g.b(0.05, 0.26, 0.05, s * 0.86, 0.98, -2.4, am, { r: 0 }); } g.b(0.3, 1.3, 0.05, 0.4, 0.8, -2.94, cz, { r: 0 });
    g.c(0.3, 0.3, 0.56, 0, 0.86, -3.02, 0x26262e, { axis: 'x', seg: 12 }); // carretel da mangueira
  };
  VEH.munck = (g, c) => {
    cab(g, c); g.b(W + 0.12, 0.16, 3.75, 0, 0.74, -1.22, PAL.woodD, { r: 0.02 }); for (let i = 0; i < 9; i++) g.b(W + 0.06, 0.03, 0.34, 0, 0.9, 0.42 - i * 0.41, i % 2 ? PAL.wood : PAL.woodL, { r: 0 }); for (const s of [-1, 1]) g.b(0.06, 0.12, 3.75, s * (W / 2 + 0.05), 0.86, -1.22, am, { r: 0 });
    g.b(0.7, 0.36, 0.5, 0, 0.78, 0.9, 0x3a3d4a, { r: 0.03 }); g.c(0.2, 0.26, 1.7, 0, 1, 0.9, am, { seg: 12 }); g.c(0.28, 0.28, 0.24, 0, 2.52, 0.9, 0x3a3d4a, { seg: 12 }); for (const s of [-1, 1]) { g.b(0.34, 0.14, 0.24, s * 0.78, 0.5, 0.9, am, { r: 0 }); g.b(0.12, 0.5, 0.12, s * 0.92, 0.04, 0.9, 0x3a3d4a, { r: 0 }); g.b(0.3, 0.06, 0.3, s * 0.92, 0, 0.9, 0x26262e, { r: 0 }); } g.b(0.22, 0.34, 0.12, -0.72, 0.98, 0.62, 0x3a3d4a, { r: 0.02 }); for (const y of [1.36, 1.44]) g.b(0.04, 0.12, 0.04, -0.72, y, 0.62, 0xe8483c, { r: 0 });
  };
  model('mk_b1', g => { g.b(0.26, 0.26, 1, 0, -0.13, 0.5, [0xd8a81c, am], { r: 0 }); }); model('mk_b2', g => { g.b(0.17, 0.17, 1, 0, -0.085, 0.5, 0xfff3dc, { r: 0 }); }); model('mk_g', g => { g.b(0.14, 0.2, 0.14, 0, 0, 0, 0x3a3d4a, { r: 0 }); g.b(0.2, 0.06, 0.08, 0.02, -0.06, 0, 0xe8483c, { r: 0 }); });
  model('mg_seg', g => { g.c(0.075, 0.075, 0.27, 0, 0, 0, 0x2f3340, { axis: 'z', seg: 7 }); g.b(0.07, 0.03, 0.27, 0, 0.055, 0, 0x5a6072, { r: 0 }); }); model('mg_bico', g => { g.c(0.1, 0.1, 0.26, 0, 0, 0, am, { axis: 'z', seg: 8 }); g.c(0.06, 0.06, 0.2, 0, 0, 0.2, cz, { axis: 'z', seg: 8 }); });
  // o laço grande: quatro alças, o nó e as pontas
  model('laco', g => { const c = [0xc42f3a, 0xf0525c], e = 0xa8242f; for (const s of [-1, 1]) { g.b(0.46, 0.34, 0.24, s * 0.36, 0.06, 0, c, { r: 0.08, seg: 2, rz: s * 0.24 }); g.b(0.2, 0.14, 0.25, s * 0.4, 0.2, 0, e, { r: 0.02, rz: s * 0.24 }); g.b(0.24, 0.26, 0.4, s * 0.16, 0.04, 0.24, c, { r: 0.07, seg: 2, ry: s * 0.5 }); g.b(0.15, 0.04, 0.44, s * 0.3, 0, 0.42, c, { r: 0, ry: s * 0.5 }); } g.b(0.24, 0.26, 0.3, 0, 0.1, 0.06, 0xff7a80, { r: 0.06, seg: 2 }); });
}
// ---------- o presente: caixa de vidro com fita e laço, ou só o laço no teto dos grandes ----------
const Laco = {
  C: {}, vm: null, dirige: id => VEH_BY[id].kind === 'maq' || !!GRANDE[id], voa: id => id === 'heli',
  // quanto o veículo ocupa, medido no próprio desenho
  med(id) { if (this.C[id]) return this.C[id]; const g = vehGeo(id, PAINTS[VEH_BY[id].pc]); g.computeBoundingBox(); const b = g.boundingBox, p = g.attributes.position; let n = 0, x = 0, z = 0; for (let i = 0; i < p.count; i++) if (p.getY(i) > b.max.y - 0.14) { n++; x += p.getX(i); z += p.getZ(i); } return this.C[id] = { w: Math.max(b.max.x, -b.min.x) * 2 + 0.55, h: b.max.y + 0.42, l: Math.max(b.max.z, -b.min.z) * 2 + 0.5, z1: b.max.z, topo: [x / n, b.max.y, z / n] }; },
  vidro() { // reflexos em diagonal, na grade da arte, e um azul bem leve
    return this.vm || (this.vm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, premultipliedAlpha: true, uniforms: { uL: U.light }, vertexShader: 'varying vec2 vU; varying vec2 vT; void main(){ vU=uv; vT=vec2(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz))*16.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: 'varying vec2 vU; varying vec2 vT; void main(){ vec2 q=floor(vU*vT); float d=mod(q.x+q.y,34.); float k=.10; if(d<3.) k=.46; else if(d>5.&&d<7.) k=.28; gl_FragColor=vec4(vec3(.62,.86,1.)*k,0.); }' }));
  },
  // devolve o grupo inteiro e as partes que se mexem na hora de abrir
  monta(id) {
    const G = new THREE.Group(), q = this.med(id), car = new Car(id, PAINTS[VEH_BY[id].pc]); G.add(car.g); const R = { g: G, car, par: [], id, q }; if (car.beam) car.beam.visible = false; const laco = mesh(geo('laco'), MAT.std);
    if (this.dirige(id) || this.voa(id)) { const t = q.topo; laco.position.set(this.voa(id) ? 0 : t[0], this.voa(id) ? 1.5 : t[1], this.voa(id) ? 1.3 : t[2]); laco.scale.setScalar(1.7); car.body.add(laco); R.laco = laco; if (car.rotor) car.power = 0; return R; }
    const w = q.w, h = q.h, l = q.l, F = 0xe8483c, mk = f => { const g = new Geo(); f(g); const m = mesh(g.build(), MAT.std); m.userData.meu = 1; return m; }, fio = [0xb8c4d0, 0xeaf2f8]; G.add(R.base = mk(g => { g.b(w + 0.3, 0.14, l + 0.3, 0, 0, 0, [PAL.woodD, PAL.wood], { r: 0.02 }); g.b(w + 0.12, 0.05, l + 0.12, 0, 0.12, 0, 0xfff3dc, { r: 0 }); })); car.g.position.y = 0.16;
    const lado = (L, px, pz, ry) => { const p = new THREE.Group(); p.position.set(px, 0.15, pz); p.rotation.y = ry; p.rotation.order = 'YXZ'; p.add(mk(g => { for (const s of [-1, 1]) g.b(0.08, h, 0.07, s * (L / 2 - 0.04), 0, 0, fio, { r: 0 }); g.b(L, 0.08, 0.07, 0, h - 0.08, 0, fio, { r: 0 }); g.b(L, 0.07, 0.07, 0, 0, 0, fio, { r: 0 }); g.b(0.24, h, 0.09, 0, 0, 0.01, F, { r: 0 }); })); const v = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), this.vidro()); v.scale.set(L - 0.1, h - 0.1, 1); v.position.y = h / 2; v.renderOrder = 4; v.userData.meu = 1; p.add(v); G.add(p); R.par.push(p); };
    lado(w, 0, l / 2, 0); lado(w, 0, -l / 2, Math.PI); lado(l, w / 2, 0, Math.PI / 2); lado(l, -w / 2, 0, -Math.PI / 2); const t = R.tampa = new THREE.Group(); t.position.y = 0.15 + h; t.add(mk(g => { for (const s of [-1, 1]) { g.b(w + 0.04, 0.08, 0.08, 0, -0.04, s * l / 2, fio, { r: 0 }); g.b(0.08, 0.08, l + 0.04, s * w / 2, -0.04, 0, fio, { r: 0 }); } g.b(0.24, 0.09, l + 0.06, 0, -0.03, 0, F, { r: 0 }); g.b(w + 0.06, 0.1, 0.24, 0, -0.03, 0, F, { r: 0 }); })); const v = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), this.vidro()); v.rotation.x = -Math.PI / 2; v.scale.set(w - 0.1, l - 0.1, 1); v.renderOrder = 4; v.userData.meu = 1; t.add(v); laco.scale.setScalar(clamp(w / 1.5, 0.9, 1.6)); laco.position.y = 0.05; laco.rotation.y = R.ly = -Math.PI / 2; t.add(laco); R.laco = laco; G.add(t); return R;
  },
  larga(R) { if (!R) return; scene.remove(R.g); if (R.g.parent) R.g.parent.remove(R.g); R.g.traverse(o => { if (o.userData.meu && o.geometry) o.geometry.dispose(); }); },
  alt(R) { return R.tampa ? R.q.h + 0.15 : R.q.h; },
  // u de 0 a 1: a fita solta, a tampa sobe, as paredes deitam e tudo some. O veículo fica
  abre(R, u) {
    const e = (a, b) => smooth(a, b, u), f = 1 - e(0.05, 0.28); R.laco.scale.setScalar((R.l0 || (R.l0 = R.laco.scale.x)) * Math.max(0.001, u < 0.12 ? 1 + u * 2.4 : 1.29 * f)); R.laco.rotation.y = (R.ly || 0) + u * 5; if (!R.tampa) return; const s = Math.max(0.001, 1 - e(0.34, 0.56)); R.tampa.position.y = 0.15 + R.q.h + e(0.2, 0.55) * 1.5; R.tampa.scale.setScalar(s);
    R.par.forEach((p, i) => { const k = clamp((u - 0.32 - i * 0.045) / 0.3, 0, 1), c = k * k * 1.55, q = k >= 1 ? Math.abs(Math.sin((u - 0.62 - i * 0.045) * 22)) * 0.07 * Math.max(0, 1 - (u - 0.62) * 6) : 0; p.rotation.x = Math.min(1.55, c) - q; p.scale.setScalar(Math.max(0.001, 1 - e(0.8, 1))); }); R.base.scale.setScalar(Math.max(0.001, 1 - e(0.86, 1) * 0.999)); R.car.g.position.y = 0.16 * (1 - e(0.86, 1));
  },
};
const Frota = {
  on: null, eq: {}, prx: 0,
  // ---------- pessoas do serviço ----------
  gente(k) { const U = { posto: [[{ skin: 3, hair: 1, hc: 1, boca: 1, corpo: 2 }, { hat: 'bone', top: 'macacao', bottom: 'preta', shoes: 'botina', face: 'nada', cor: { hat: 6, top: 1 } }], [{ skin: 1, hair: 3, hc: 3, cil: 1, boca: 2 }, { hat: 'bone', top: 'macacao', bottom: 'preta', shoes: 'botina', face: 'nada', cor: { hat: 6, top: 1 } }]], loja: [[{ skin: 4, hair: 0, hc: 0, boca: 1 }, { hat: 'bone', top: 'macacao', bottom: 'jeans', shoes: 'botina', face: 'nada', cor: { hat: 10 } }], [{ skin: 2, hair: 5, hc: 4, cil: 1, boca: 1, corpo: 1 }, { hat: 'bone', top: 'basica', bottom: 'jeans', shoes: 'botina', face: 'nada', cor: { hat: 10, top: 10 } }]] }[k]; return this.eq[k] || (this.eq[k] = U.map(q => ({ p: new Person(q[0], q[1]), k, x: 0, z: 0, ry: 0, v: 0, L: null, vis: 0 }))); },
  // tudo montado aos poucos, enquanto a pessoa anda, para nada travar na hora em que o caminhão entra
  adianta(bota) { for (const [k, c] of [['pipa', 0xe8483c], ['munck', 0xf07a28], ['caminhao', 0xf07a28], ['van', 0xf07a28]]) bota(() => vehGeo(k, c)); for (const n of ['laco', 'mk_b1', 'mk_b2', 'mk_g', 'mg_bico', 'mg_seg', 'cx_p', 'empilhadeira', 'qt_balde', 'qt_corda']) bota(() => geo(n)); for (const k of ['posto', 'loja']) bota(() => this.gente(k)); if (Zero.tem('garagem')) for (let i = 0; i < 3; i++) bota(() => Gar.gente(i)); },
  desce(m, x, z, ry) { m.x = x; m.z = z; m.ry = ry || 0; m.p.ry = m.ry; m.v = 0; m.L = null; m.vis = 1; scene.add(m.p.g); m.p.act = 0; m.p.hold(''); this.on.G.push(m); this.pe(m, 0); },
  sobe(m) { scene.remove(m.p.g); m.vis = 0; const G = this.on.G, i = G.indexOf(m); if (i >= 0) G.splice(i, 1); },
  pe(m, dt) { m.p.g.position.set(m.x, 0, m.z); m.p.gira(dt, m.ry); m.p.anim(dt, m.v); },
  olha(m, x, z) { m.ry = Math.atan2(x - m.x, z - m.z); },
  *vai(m, x, z, r, sp) { m.L = dist(m.x, m.z, x, z) < 0.12 ? [] : findPath(m.x, m.z, x, z, r || 0.5) || []; if (!m.L.length || dist(...m.L[m.L.length - 1], x, z) > 0.1) m.L.push([x, z]); let t = 0; while (m.L.length && t < 26) { const dt = yield; t += dt; const [a, b] = m.L[0], d = dist(m.x, m.z, a, b), s = Math.min(d, (sp || 2.9) * dt); if (d > 0.02) { m.x += (a - m.x) / d * s; m.z += (b - m.z) / d * s; m.ry = Math.atan2(a - m.x + 1e-6, b - m.z) || m.ry; } if (d - s < 0.06) m.L.shift(); m.v = (sp || 2.9) / 4.2; if (m.rastro) { const q = m.rastro[m.rastro.length - 1]; if (dist(q[0], q[1], m.x, m.z) > 0.24) m.rastro.push([m.x, m.z]); } } m.x = x; m.z = z; m.v = 0; m.L = null; },
  *espera(s) { while (s > 0) s -= yield; },
  *junto(...L) { let v = L.map(() => 1); while (v.some(Boolean)) { const dt = yield; L.forEach((g, i) => { if (v[i] && g.next(dt).done) v[i] = 0; }); } },
  fala(m, L) { if (this.on && !this.on.mudo && dist(P.x, P.z, m.x, m.z) < 22) say(() => m.vis ? [m.x, m.z] : null, pick(L)); },
  // ---------- o caminhão ----------
  // a rota é por onde passa a frente; o corpo vem atrás e faz a curva sozinho. De ré, volta pelo mesmo caminho
  novo(id, cor, k, o) { const c = id.g ? id : new Car(id, cor, { w: ['g', 0.72, 1.75, 0.46, -2] }), T = { c, dir: -1, x: 0, z: 0, v: 0, sp: 6, st: 0, rota: { para: 1 }, frota: 1, tam: 2.6 }; c.g.rotation.order = 'YXZ'; scene.add(c.g); Tr.cars.push(T); return this.on = Object.assign({ k, c, T, G: [], s: 0, v: 0, fr: 2, tr: 2.7, x: 0, z: 0, ry: -Math.PI / 2, pr: 0 }, o); },
  rota(P0) { const L = P0.filter((q, n) => !n || Math.hypot(q[0] - P0[n - 1][0], q[1] - P0[n - 1][1]) > 0.05); return Vias.rota(L); },
  bota(F, dt) { const R = F.R, s = Math.max(1.5, F.s - F.fr), q = R.em(s), a = R.em(Math.min(R.fim, s + 1.7)), b = R.em(s - 1.4), T = F.T; F.x = T.x = q[0]; F.z = T.z = q[1]; F.ry = Math.atan2(a[0] - b[0], a[1] - b[1]); F.c.g.position.set(F.x, Math.abs(F.x - 42.5) < 6 ? 0.05 : 0, F.z); F.c.g.rotation.y = F.ry; F.c.ligado = 1; F.c.anim(dt, F.v, 0); },
  mundo(F, lx, lz) { const c = Math.cos(F.ry), s = Math.sin(F.ry); return [F.x + lx * c + lz * s, F.z - lx * s + lz * c]; },
  *anda(F, alvo, sp) { // até alvo, na rota. Quem estiver na frente faz o caminhão parar; se ninguém sair, ele buzina e contorna
    F.pr = 0; for (;;) {
      const dt = yield, d = alvo - F.s, q = d < 0 ? -1 : 1, falta = Math.abs(d); if (falta < 0.04) break; const dentro = F.z < 20.4; let tv = Math.min(sp, dentro ? (falta > 14 ? 5.6 : 3.7) : 9, falta * 1.5 + 0.3); if (q < 0) tv = Math.min(tv, falta > 14 ? 5 : 3.1);
      { const ux = Math.sin(F.ry) * q, uz = Math.cos(F.ry) * q, lim = (x, z) => { const a = (x - F.x) * ux + (z - F.z) * uz, l = Math.abs((x - F.x) * uz - (z - F.z) * ux); return a > 0 && a < 6.6 && l < 1.35 ? Math.max(0, (a - 3.7) * 2) : 9; }; let k = 9; if (P.veh !== 'heli') k = lim(P.x, P.z); if (F.pr < 5) { if (q > 0 && !dentro) for (const c of Tr.cars) if (c !== F.T && c.dir === F.T.dir) k = Math.min(k, lim(c.x + 2.4, c.z)); tv = Math.min(tv, k); } }
      if (tv < 0.15) { F.pr += dt; if (F.pr > 1.2 && !F.bz) { F.bz = 1; Som.perto('buzina', F.x, F.z, 26); } if (F.pr > 1.7) this.licenca(F.x, F.z, F.ry, 1.75); } else F.pr = Math.max(0, F.pr - dt * 0.5); F.v += (tv - F.v) * Math.min(1, dt * 3.4); F.s += q * Math.min(falta, F.v * dt); this.bota(F, dt); this.empurra(F);
      if (dentro && F.v > 1.4 && Math.random() < dt * 6) { const p = this.mundo(F, (Math.random() - 0.5) * 1.2, -2.6 * q); spark(p[0], 0.12, p[1], [0xe0c090, 0xd0ac78], 1, { s: 0.6, up: 0.6, g: 1, r: 0.13, grow: 1.6, l: 0.6, w: 0.9 }); }
    } F.v = 0; F.bz = 0; this.bota(F, 0);
  },
  // quem está parado no caminho dá uns passos para o lado, andando
  licenca(x, z, ry, w) {
    if (P.veh || Dentro.on || P.path || P.auto || Lenha.J || Oficio.on || Gesto.on || inp.m > 0.1 || mode !== 'play') return; if (Quintal.s) Quintal.levanta(); const c = Math.cos(ry), s = Math.sin(ry), lx = (P.x - x) * c - (P.z - z) * s; for (const q of lx < 0 ? [-1, 1] : [1, -1]) for (const k of [w, w + 0.7]) { const d = q * k - lx, a = P.x + d * c, b = P.z - d * s; if (!plBlock(a, b) && findPath(P.x, P.z, a, b, 0.3)) { P.path = [[a, b]]; return; } }
  },
  // ninguém fica debaixo do caminhão
  empurra(F) { if (P.veh || Dentro.on || Quintal.s) return; const c = Math.cos(F.ry), s = Math.sin(F.ry), dx = P.x - F.x, dz = P.z - F.z, lx = dx * c - dz * s, lz = dx * s + dz * c; if (Math.abs(lx) > 1.2 || lz > 2.9 || lz < -3.4) return; for (const q of lx < 0 ? [-1, 1] : [1, -1]) { const [x, z] = this.mundo(F, q * 1.24, lz); if (!blocked(x, z, 0.27) || q === (lx < 0 ? 1 : -1)) { P.x = x; P.z = z; P.path = null; break; } } },
  parou(F) { const d = Math.abs(Math.sin(F.ry)) > 0.7, m = this.mundo(F, 0, -0.25); F.col = addCol(m[0], m[1], d ? 2.85 : 0.86, d ? 0.86 : 2.85); }, partiu(F) { if (F.col) { delCol(F.col); F.col = null; } },
  avenida(px) { const a = Math.max(px + 13, Math.min(62, camX + PX.wide() / 2 + 5)); return Vias.avenida(a, px); },
  *embora(F) { const x = F.x; F.R = this.rota(Vias.avenida(x + 5.4, x - 62)); F.s = 5.4 + F.fr; this.bota(F, 0); let t = 0; const g = this.anda(F, F.R.fim, 7.5); while (t < 14 && !g.next(yield).done) { t += 0.02; if (Math.abs(F.x - camX) > PX.wide() / 2 + 6 || F.x < Terras.X0 - 22) break; } },
  // por onde o caminhão entra: da porteira até perto do ponto pedido, sem pisar em roça, cerca, árvore ou enfeite
  caminho(perto, r0, max) {
    const W = FZ.w, px = LOC.porteira.x, cu = new Map(), en = new Set(); for (const e of Sitio.DE) { const f = Sitio.footD(e); for (let j = f[1]; j < f[3]; j++) for (let i = f[0]; i < f[2]; i++) en.add(j * W + i); }
    const custo = k => { if (cu.has(k)) return cu.get(k); const [x, z] = Vias.centro(k); let c = Sitio.RU[k] ? 1 : 2; if (blocked(x, z, 0.93)) c = 0; else { for (const [a, b] of [[0, 0], [-0.8, 0], [0.8, 0], [0, -0.8], [0, 0.8]]) if (tileAt(x + a, z + b) >= 0) { c = 0; break; } if (c && (en.has(k) || Florada.em(x, z))) c += 7; /* não passa por cima das flores */ if (c) for (const id in S.veh) { const v = S.veh[id]; if (v.x !== null && !v.gd && id !== P.veh && Math.abs(v.x - x) < 2.1 && Math.abs(v.z - z) < 2.1) { c = 0; break; } } } cu.set(k, c); return c; };
    const ini = Vias.celula([px - 0.4, 18.9]); if (!custo(ini)) return null; for (const r of r0) { const q = Vias.procura(ini, custo, k => { const [x, z] = Vias.centro(k); return z < 17.4 && perto(x, z) <= r ? 'ok' : ''; }); if (q && q.d < (max || 400)) { const C = Vias.reto(q.L); C.shift(); return this.rota([...this.avenida(px), [px, 20.6], [px, 18.4], ...C]); } } return null;
  },
  // o motor de longe: baixinho, e some com a distância
  som(F) { const K = Snd.K(), d = dist(P.x, P.z, F.x, F.z), v = !S.set.snd || S.set.sv || Dentro.on || F.k === 'voa' && !F.c.power ? 0 : (F.k === 'voa' ? 0.34 : 0.26) * Math.pow(Math.max(0, 1 - d / 26), 1.6) * (F.k === 'voa' ? F.c.power : 0.45 + 0.55 * Math.min(1, F.v / 4)); let e = F.mo; if (!K || !Grav.B.motores) return; const a = K.ac; if (!e) { if (v < 0.01) return; const m = Grav.MOT[F.k === 'voa' ? 'heli' : 'caminhao'], [t, l] = SOMM[m[0]], s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = Grav.B.motores; s.loop = true; s.loopStart = t + Grav.D.motores; s.loopEnd = s.loopStart + l; f.type = 'lowpass'; f.frequency.value = 1500; g.gain.value = 0.0001; s.connect(f); f.connect(g); g.connect(K.out); s.start(0, s.loopStart); e = F.mo = { s, g, m }; } e.g.gain.setTargetAtTime(Math.max(0.0001, v), a.currentTime, 0.2); e.s.playbackRate.setTargetAtTime(e.m[1] + Math.min(1, F.v / 7) * e.m[2], a.currentTime, 0.25); },
  cala(F) { const e = F.mo; if (!e) return; F.mo = null; const a = Snd.K().ac; e.g.gain.setTargetAtTime(0.0001, a.currentTime, 0.2); setTimeout(() => { try { e.s.stop(); e.g.disconnect(); } catch (x) { } }, 1200); },
  // ---------- mangueira ----------
  mang(F) { const m = F.mg = { i: inst(geo('mg_seg'), 170, true), b: mesh(geo('mg_bico'), MAT.std), L: [], u: 0, o: new THREE.Object3D() }; scene.add(m.b); return m; },
  mgSome(F) { const m = F.mg; if (!m) return; scene.remove(m.i); m.i.dispose(); scene.remove(m.b); F.mg = null; },
  // sai da válvula, encosta no chão, segue o rastro de quem puxou e sobe até a mão ou até o tanque. Com o líquido passando, um calombo corre por ela
  mgFaz(F, dt) {
    const m = F.mg; if (!m) return; m.u += dt; const v = F.valv, A = F.fimM(), Q = [[v[0], 0.8, v[1]], [v[0] + v[2] * 0.34, 0.5, v[1] + v[3] * 0.34], [v[0] + v[2] * 0.62, 0.06, v[1] + v[3] * 0.62]]; m.L.forEach((q, i) => { const w = i > 1 && i < m.L.length - 2 ? Math.sin(i * 0.8) * 0.1 : 0; Q.push([q[0] + w, 0.06, q[1] + w * 0.6]); }); if (m.L.length > 2) { Q.length = Math.max(3, Q.length - 2); } Q.push(A);
    const T = 0.25, D = m.o; let n = 0, ac = 0, tot = 0; for (let i = 1; i < Q.length; i++) tot += Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1], Q[i][2] - Q[i - 1][2]); const st = Math.max(T, tot / 168); let u = 0; for (let i = 1; i < Q.length && n < 170; i++) { const a = Q[i - 1], b = Q[i], l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); if (l < 0.001) continue; while (ac <= l && n < 170) { const k = ac / l; D.position.set(lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)); D.lookAt(b[0] + (b[0] - a[0]) * 9, b[1] + (b[1] - a[1]) * 9, b[2] + (b[2] - a[2]) * 9); const g = m.fl ? 1 + 0.55 * Math.max(0, Math.cos((u - m.u * 4.2) * 2.3) - 0.45) : 1; D.scale.set(g, g, st / T); D.updateMatrix(); m.i.setMatrixAt(n++, D.matrix); ac += st; u += st; } ac -= l; }
    m.i.count = n; m.i.instanceMatrix.needsUpdate = true; m.b.position.set(A[0], A[1], A[2]); const p = Q[Q.length - 2]; m.b.lookAt(A[0] + (A[0] - p[0]), A[1], A[2] + (A[2] - p[2]));
  },
  // ============================================================
  // caminhão-tanque
  // ============================================================
  // o tanque que vai receber: o que a pessoa escolheu, ou o primeiro
  tanque(v) { const L = Sitio.DE.filter(e => DECB[e[0]] && DECB[e[0]].o.tq); return v && v.length > 3 && L.find(e => dist(e[1], e[2], v[2], v[3]) < 0.4) || L[0]; },
  *pipa(F) {
    const [A, B] = this.gente('posto'), e = F.e, g2 = e[0] === 'tanqueg2', c = Math.cos(e[3]), s = Math.sin(e[3]), lo = (x, z) => [e[1] + x * c + z * s, e[2] - x * s + z * c], bo = lo(g2 ? 1.7 : 1.2, g2 ? 1.22 : 0.68); let pe = lo(g2 ? 1.7 : 1.2, g2 ? 1.86 : 1.3); if (blocked(pe[0], pe[1], 0.27)) pe = Sitio.perto(pe[0], pe[1]);
    yield* this.anda(F, F.R.fim, 7); this.parou(F); Som.perto('porta', F.x, F.z, 16); if (F.perto()) toast('O caminhão-tanque chegou!'); yield* this.espera(0.4);
    const q = Math.sign((bo[0] - F.x) * Math.cos(F.ry) - (bo[1] - F.z) * Math.sin(F.ry)) || 1, V = this.mundo(F, q * 0.9, -2.62), n = [Math.cos(F.ry) * q, -Math.sin(F.ry) * q]; F.valv = [V[0], V[1], n[0], n[1]];
    this.desce(A, ...this.mundo(F, q * 1.25, 1.7), F.ry); this.desce(B, ...this.mundo(F, -q * 1.25, 1.7), F.ry); yield* this.espera(0.3); const vA = this.mundo(F, q * 1.5, -2.62), vB = this.mundo(F, q * 1.62, -1.62);
    yield* this.junto(this.vai(A, vA[0], vA[1], 0.3), this.vai(B, vB[0], vB[1], 0.3)); this.olha(A, V[0], V[1]); this.olha(B, V[0], V[1]); A.p.do('cata', '', 0.7); yield* this.espera(0.55);
    // puxa a mangueira até o tanque: o rastro fica no chão
    const mg = this.mang(F); mg.L = A.rastro = [[A.x, A.z]]; F.fimM = () => { const a = A.p.g.rotation.y; return [A.x - Math.sin(a) * 0.12 + Math.cos(a) * 0.3, 0.92, A.z - Math.cos(a) * 0.12 - Math.sin(a) * 0.3]; }; F.puxa = 1; Som.perto('passo', A.x, A.z, 9);
    yield* this.vai(A, pe[0], pe[1], 0.35, 2.3); A.rastro = null; F.puxa = 0; this.olha(A, bo[0], bo[1]); A.p.do('aperta', '', 1); Som.perto('bate', A.x, A.z, 12, 0.5); yield* this.espera(0.7); F.fimM = () => [bo[0], g2 ? 0.86 : 0.6, bo[1]]; yield* this.espera(0.35);
    let vez = 0; for (;;) {
      const l = F.soVer ? (vez ? 0 : 1) : Comb.falta1(); if (!l) break; this.fala(A, vez ? ['Chegou mais um pedido!'] : ['Pode mandar!', 'Encaixou! Pode abrir!', 'Tudo firme aqui!']); A.p.do('aceno', '', 0.8); yield* this.espera(1); B.p.do('aperta', '', 0.9); this.olha(B, V[0], V[1]); Som.perto('bate', B.x, B.z, 12, 0.4); yield* this.espera(0.6); mg.fl = 1; mg.u = 0;
      const d = F.soVer ? 5 : Comb.entra(e); let t = 0, sm = 0; while (t < d) { const dt = yield; t += dt; sm -= dt; if (sm <= 0) { sm = 0.5; Som.perto('agua', e[1], e[2], 10, 0.55); if (A.p.act <= 0.1) A.p.do('usa', '', 1.2); } } mg.fl = 0; vez++; B.p.do('aperta', '', 0.7); yield* this.espera(0.5);
    }
    A.p.do('cata', '', 0.6); yield* this.espera(0.45); F.fimM = () => [A.x + Math.sin(A.p.g.rotation.y) * 0.3, 0.86, A.z + Math.cos(A.p.g.rotation.y) * 0.3]; if (vez) this.fala(A, ['Tanque abastecido!', 'Prontinho! Boa colheita!', 'Serviço feito!']);
    // enrola: a mangueira encurta enquanto a pessoa volta
    const L = mg.L; let ac = 0, li = 0; A.v = 0.65; while (L.length > 1 && li < 14) { const dt = yield; li += dt; ac += dt * 2.9; while (ac > 0 && L.length > 1) { const [a, b] = L[L.length - 1], d = dist(A.x, A.z, a, b); if (d > 0.01) A.ry = Math.atan2(a - A.x, b - A.z); if (d > ac) { A.x += (a - A.x) / d * ac; A.z += (b - A.z) / d * ac; ac = 0; } else { A.x = a; A.z = b; ac -= d; L.pop(); } } if (B.p.act <= 0) B.p.do('enrola', '', 0.9); } A.v = 0; this.olha(A, V[0], V[1]); A.p.do('mao', '', 0.5); yield* this.espera(0.4); this.mgSome(F); Som.perto('bate', V[0], V[1], 12, 0.4);
    if (F.perto() && !P.veh) { this.olha(B, P.x, P.z); B.p.do('aceno', '', 1.1); if (dist(P.x, P.z, B.x, B.z) < 9) Gesto.depois(0.3, () => { if (!P.veh && P.body.act <= 0 && !P.path) P.body.do('aceno', '', 0.9); }); yield* this.espera(1); }
    yield* this.junto(this.vai(A, ...this.mundo(F, q * 1.25, 1.7), 0.3), this.vai(B, ...this.mundo(F, -q * 1.25, 1.7), 0.3)); this.sobe(A); this.sobe(B); Som.perto('porta', F.x, F.z, 16); yield* this.espera(0.4); this.partiu(F);
    if (F.s0 !== undefined) yield* this.anda(F, F.s0, 6); yield* this.embora(F);
  },
  // ============================================================
  // caminhão com guindaste: a caixa passa por cima da cerca
  // ============================================================
  braco(F) { const g = new THREE.Group(), a = mesh(geo('mk_b1'), MAT.std), b = mesh(geo('mk_b2'), MAT.std), c = mesh(geo('qt_corda'), MAT.std, false), k = mesh(geo('mk_g'), MAT.std); g.add(a, b); scene.add(g, c, k); g.rotation.order = 'YXZ'; F.br = { g, a, b, c, k, p: [0, 3.5, -1.6], h: 0.5 }; },
  // p: onde está a ponta do braço, contando do caminhão; h: quanto o cabo desceu
  brPoe(F) { const B = F.br; if (!B) return; const [x, z] = this.mundo(F, 0, 0.9), y = 2.66, t = this.mundo(F, B.p[0], B.p[2]), dx = t[0] - x, dz = t[1] - z, dy = B.p[1] - y, l = Math.hypot(dx, dy, dz); B.g.position.set(x, y, z); B.g.rotation.y = Math.atan2(dx, dz); B.g.rotation.x = -Math.asin(clamp(dy / l, -1, 1)); const m = Math.min(l, 2.5); B.a.scale.z = m; B.b.scale.z = Math.max(0.01, l); B.c.position.set(t[0], B.p[1] - B.h, t[1]); B.c.scale.y = B.h; B.k.position.set(t[0], B.p[1] - B.h - 0.1, t[1]); F.pt = [t[0], B.p[1] - B.h, t[1]]; },
  *move(F, p, h, d) { const B = F.br, a = B.p.slice(), h0 = B.h; let t = 0; while (t < d) { t += yield; const k = smooth(0, 1, Math.min(1, t / d)); B.p = a.map((v, i) => lerp(v, p[i], k)); B.h = lerp(h0, h, k); } B.p = p.slice(); B.h = h; },
  *munck(F) {
    const e = F.e, C = F.cg, [A, B] = this.gente('loja'), q = F.q, veh = e.k === 'veh', H = F.H; yield* this.anda(F, F.R.fim, 7); this.parou(F); Som.perto('porta', F.x, F.z, 16); if (F.perto()) toast(veh ? 'O caminhão da entrega chegou!' : 'O material da obra chegou!'); yield* this.espera(0.3);
    this.desce(A, ...this.mundo(F, 1.3, 1.6), F.ry); this.desce(B, ...this.mundo(F, 1.3, 2.3), F.ry); const pa = this.mundo(F, 1.45, 0.6), pb = [q[0] + (F.hx + 0.75), q[1] + 0.2]; if (blocked(pb[0], pb[1], 0.27)) [pb[0], pb[1]] = Sitio.perto(pb[0], pb[1]);
    // o braço pega a caixa enquanto quem orienta entra na fazenda
    const pega = function* (s) { yield* s.vai(A, pa[0], pa[1], 0.3); s.olha(A, F.x, F.z); A.p.do('aperta', '', 1); const y0 = 0.93 + H; yield* s.move(F, [0, y0 + 1.1, -1.4], 0.45, 1.1); yield* s.move(F, [0, y0 + 1.1, -1.4], 1.1, 0.5); Som.perto('bate', F.x, F.z, 12, 0.5); }; yield* this.junto(pega(this), this.vai(B, pb[0], pb[1], 0.4, 3.3)); this.olha(B, q[0], q[1]); this.fala(B, ['Pode trazer!', 'Vem vindo!', 'Aqui, ó!']); B.p.do('aceno', '', 1.4);
    // sobe, gira por cima da cerca e desce
    const w = C.parent === F.c.g ? this.mundo(F, 0, -1.4) : [C.position.x, C.position.z], ry = C.rotation.y + F.ry; F.c.g.remove(C); scene.add(C); C.position.set(w[0], 0.93, w[1]); C.rotation.y = ry; F.pen = 1; Som.perto('bate', F.x, F.z, 12, 0.4);
    const top = Math.max(0.93 + H, H + 1.35) + 1.35, lc = Math.cos(F.ry), ls = Math.sin(F.ry), dx = q[0] - F.x, dz = q[1] - F.z, al = [dx * lc - dz * ls, dx * ls + dz * lc]; yield* this.move(F, [0, top, -1.4], 1.1, 0.8);
    { const B0 = F.br, a0 = Math.atan2(0, -2.3), a1 = Math.atan2(al[0], al[1] - 0.9), r1 = Math.hypot(al[0], al[1] - 0.9), da = angTo(a0, a1); let t = 0; const d = 2.7; while (t < d) { const dt = yield; t += dt; const k = smooth(0, 1, Math.min(1, t / d)), a = a0 + da * k, r = lerp(2.3, r1, k); B0.p = [Math.sin(a) * r, top, 0.9 + Math.cos(a) * r]; F.bal = Math.sin(t * 3.2) * 0.05 * (1 - k * 0.4); C.rotation.y = ry + angTo(ry, F.ryf) * k; if (A.p.act <= 0.1) A.p.do('aperta', '', 0.9); } B0.p = [al[0], top, al[1]]; }
    this.fala(B, ['Devagar... mais um pouco...', 'Desce, desce... aí!', 'Isso, bem de leve!']); const lon = top - H; { const h0 = F.br.h; let t = 0; while (t < 1.7) { const dt = yield; t += dt; F.br.h = lerp(h0, lon, smooth(0, 1, Math.min(1, t / 1.7))); F.bal = Math.sin(t * 4) * 0.03 * (1 - t / 1.7); if (B.p.act <= 0.1) B.p.do('aceno', '', 0.8); this.livra(q[0], q[1], F.hx + 0.3, F.hz + 0.3); } } F.pen = 0; F.bal = 0;
    this.chegou(F); yield* this.espera(0.35); yield* this.junto(this.move(F, [al[0], top + 0.2, al[1]], 0.6, 0.7), this.vai(B, pb[0], pb[1], 0.3)); this.fala(B, veh ? ['É só puxar o laço!', 'Presente entregue!', 'Boa estrada!'] : ['Tudo conferido!', 'Boa obra!', 'Material entregue!']); if (F.perto()) { this.olha(B, P.x, P.z); B.p.do('aceno', '', 1); }
    const d = this.mundo(F, 1.3, 1.9); yield* this.junto(this.move(F, [0, 3.5, -1.6], 0.5, 1.6), this.vai(B, d[0], d[1], 0.3, 3.3), this.vai(A, ...this.mundo(F, 1.3, 1.2), 0.3)); this.sobe(A); this.sobe(B); Som.perto('porta', F.x, F.z, 16); yield* this.espera(0.3); this.partiu(F); yield* this.embora(F);
  },
  livra(x, z, hx, hz) { if (P.veh || Dentro.on || Math.abs(P.x - x) > hx || Math.abs(P.z - z) > hz) return; for (const [a, b] of [[P.x, z + hz + 0.1], [x + hx + 0.1, P.z], [x - hx - 0.1, P.z], [P.x, z - hz - 0.1]]) if (!blocked(a, b, 0.27)) { P.x = a; P.z = b; P.path = null; if (Quintal.s) Quintal.levanta(); return; } },
  // a caixa encostou no chão: daqui em diante ela é da pessoa
  chegou(F) { if (F.ok) return; F.ok = 1; const e = F.e; if (F.cg) { if (F.R1) Laco.larga(F.R1); else { scene.remove(F.cg); if (F.cg.parent) F.cg.parent.remove(F.cg); } F.cg = null; } if (S.enc.includes(e) && e.st === 1) { Entrega.poe(e, !F.mudo, F.q); if (!F.mudo) buzz([20, 40, 20]); Entrega.avisa(1, e); saveLocal(); } },
  // ============================================================
  // quem vem dirigindo, e quem vem voando
  // ============================================================
  *guia(F) {
    const [, B] = this.gente('loja'), e = F.e; yield* this.anda(F, F.R.fim, 6); F.q = [F.x, F.z, F.ry]; Som.perto('buzina', F.x, F.z, 30); yield* this.espera(0.5); let p = this.mundo(F, 1.7, 0.4); if (blocked(p[0], p[1], 0.27)) p = Sitio.perto(p[0], p[1]); this.desce(B, p[0], p[1], F.ry + Math.PI / 2); Som.perto('porta', F.x, F.z, 16); this.chegou(F); F.c.g.visible = false; yield* this.sai(F, B);
  },
  *voa(F) {
    const [, B] = this.gente('loja'), c = F.c, x1 = F.q[0], z1 = F.q[1]; let t = 0; const x0 = Math.min(150, Math.max(x1 + 24, camX + PX.wide() / 2 + 8)), z0 = z1 + 5; c.power = 1; F.x = x0; F.z = z0; let n0 = 0;
    const poe = dt => { n0++; c.g.position.set(F.x, F.y, F.z); c.g.rotation.y = F.ry; c.anim(dt, 0, 0); }; F.y = 7; while (t < 5) { const dt = yield; t += dt; const k = smooth(0, 1, t / 5), a = [F.x, F.z]; F.x = lerp(x0, x1, k); F.z = lerp(z0, z1, k) + Math.sin(k * Math.PI) * 1.4; F.y = 7 + Math.sin(t * 2) * 0.12; const v = dist(a[0], a[1], F.x, F.z) / Math.max(dt, 0.001); if (v > 0.6) F.ry += angTo(F.ry, Math.atan2(F.x - a[0], F.z - a[1])) * Math.min(1, dt * 4); c.g.rotation.x = Math.min(0.2, v * 0.02); poe(dt); }
    t = 0; while (t < 3.2) { const dt = yield; t += dt; const k = smooth(0, 1, t / 3.2); F.y = 7 * (1 - k); F.ry += angTo(F.ry, F.q[2]) * Math.min(1, dt * 2); c.g.rotation.x = 0.0; if (F.y < 2.4 && Math.random() < dt * 30) { const a = Math.random() * TAU; spark(F.x + Math.sin(a) * 1.8, 0.1, F.z + Math.cos(a) * 1.8, [0xf0e4c8, 0xffffff], 1, { s: 2.6, up: 0.5, r: 0.12, grow: 1.5, l: 0.6 }); } this.livra(F.x, F.z, 2, 2.4); poe(dt); } F.y = 0; Som.perto('bate', F.x, F.z, 16, 0.5); t = 0; while (t < 1.6) { const dt = yield; t += dt; c.power = 1 - t / 1.6; poe(dt); }
    let p = this.mundo(F, 1.8, 0.8); if (blocked(p[0], p[1], 0.27)) p = Sitio.perto(p[0], p[1]); this.desce(B, p[0], p[1], F.ry + Math.PI / 2); Som.perto('porta', F.x, F.z, 16); this.chegou(F); F.c.g.visible = false; yield* this.sai(F, B);
  },
  // entrega a chave, acena e vai embora a pé pela porteira
  *sai(F, B) { if (F.perto()) this.olha(B, P.x, P.z); this.fala(B, ['Aqui está a chave. É só tirar o laço!', 'Entregue! Cuide bem dele!', 'Saiu da loja agorinha!']); B.p.do('aceno', '', 1.6); yield* this.espera(1.9); const px = LOC.porteira.x, g = this.vai(B, px, 21, 0.5, 3); let t = 0; while (!g.next(yield).done && t < 40) { t += 0.016; if (Math.abs(B.x - camX) > PX.wide() / 2 + 2) break; } const h = this.vai(B, px - 40, 21.2, 0.5, 3); while (Math.abs(B.x - camX) < PX.wide() / 2 + 2 && !h.next(yield).done) t += 0.016; this.sobe(B); },
  // ============================================================
  // quem manda
  // ============================================================
  ocupada: () => !!Frota.on || !!Entrega.van || !!Entrega.ent, longe: x => Dentro.on || Math.abs(P.x - x) > 46 || Visita.on,
  comeca(F, g, x) { F.g = g; F.perto = () => !Dentro.on && dist(P.x, P.z, F.x, F.z) < 26; F.lx = x; if (Math.abs(F.x - P.x) < 40) setTimeout(() => { if (this.on === F) Som.perto('buzina', LOC.porteira.x + 4, 22, 40); }, 700); },
  chamaPipa() { // o pedido está pago e chegou a hora
    const v = S.comb.v, e = this.tanque(v), px = LOC.porteira.x, x = e[1], z = e[2]; const f = Sitio.footD(e), x0 = FZ.x0 + f[0], x1 = FZ.x0 + f[2], z0 = FZ.z0 + f[1], z1 = FZ.z0 + f[3], b = (X, Z) => Math.hypot(Math.max(0, x0 - X, X - x1), Math.max(0, z0 - Z, Z - z1)); const F = this.novo('pipa', 0xe8483c, 'pipa', { e, soVer: Duo.socio(), ch: v[1] }); F.R = this.caminho(b, [2.6, 4, 6, 9, 14]); if (F.R) { let s = 0; for (let i = 0; i < F.R.P.length; i++) if (F.R.P[i][1] > 22) s = F.R.L[i]; F.s0 = Math.max(0, s - 4); } else F.R = this.rota(Vias.avenida(Math.max(px + 13, Math.min(62, camX + PX.wide() / 2 + 5)), px - 5)); F.s = F.fr; this.bota(F, 0); this.comeca(F, this.pipa(F), x);
  },
  entrega(e) { // veículo ou carga de obra: devolve 0 se não der para mostrar, e aí a caixa só aparece
    const id = e.k === 'veh' ? e.i : ''; if (id === 'heli') { const c = new Car('heli', PAINTS[VEH_BY.heli.pc]), F = this.novo(c, 0, 'voa', { e, q: vaga('heli'), y: 7 }); this.poeLaco(c, id); this.comeca(F, this.voa(F), F.q[0]); return 1; }
    if (id && Laco.dirige(id)) { const s = vaga(id), m = Laco.med(id), c = new Car(id, PAINTS[VEH_BY[id].pc]), F = this.novo(c, 0, 'guia', { e, fr: m.z1 - 0.3 }); F.R = this.caminho((x, z) => dist(x, z, s[0], s[1]), [2, 4, 8, 14, 60]); if (!F.R) { this.fim(); return 0; } this.poeLaco(c, id); F.s = F.fr; this.bota(F, 0); this.comeca(F, this.guia(F), s[0]); return 1; }
    const m = id ? Laco.med(id) : { w: 1.5, l: 1.9, h: 1.5 }, hx = id ? m.l / 2 + 0.15 : 0.95, hz = id ? m.w / 2 + 0.15 : 0.75, q = this.canto(e, hx, hz); if (!q) return 0; const F = this.novo('munck', 0xf07a28, 'munck', { e, q, hx, hz, ryf: id ? Math.PI / 2 : 0 }); F.R = this.rota(Vias.avenida(Math.max(q[0] + 14, Math.min(62, camX + PX.wide() / 2 + 5)), q[0] + 0.9 - F.fr)); F.s = F.fr; this.bota(F, 0); this.braco(F);
    if (id) { F.R1 = Laco.monta(id); F.cg = F.R1.g; F.H = Laco.alt(F.R1) + 0.35; F.cg.rotation.y = Math.PI; } else { F.cg = mesh(geo(Entrega.modelo(e)), MAT.std); F.H = 1.35; F.cg.rotation.y = Math.PI / 2; } F.cg.position.set(0, 0.93, -1.4); F.c.g.add(F.cg); this.comeca(F, this.munck(F), q[0]); return 1;
  },
  poeLaco(c, id) { const t = Laco.med(id).topo, l = mesh(geo('laco'), MAT.std), h = id === 'heli'; l.position.set(h ? 0 : t[0], h ? 1.5 : t[1], h ? 1.3 : t[2]); l.scale.setScalar(1.7); c.body.add(l); },
  // um canto livre logo depois da cerca, perto da porteira
  canto(e, hx, hz) {
    const px = LOC.porteira.x, ok = (x, z) => { if (x - hx < Terras.X0 + 1 || x + hx > 24 || Math.abs(x - px) < 1.9 + hx || Patio.dentro(x, z, hx) && Zero.tem('posto') || (Zero.tem('banca') && LOC.banca.z > 11 && Math.abs(x - LOC.banca.x) < 3 + hx)) return false; for (let a = -hx; a <= hx + 0.01; a += hx / 4) for (let b = -hz; b <= hz + 0.01; b += hz / 2) if (blocked(x + a, z + b, 0.1) || tileAt(x + a, z + b) >= 0) return false; for (const o of S.enc) if (o !== e && o.x !== undefined && Math.abs(o.x - x) < hx + (o.k === 'veh' ? 2.2 : 0.7) && Math.abs(o.z - z) < hz + 1.4) return false; for (const id in S.veh) { const v = S.veh[id]; if (v.x !== null && Math.abs(v.x - x) < hx + 1.6 && Math.abs(v.z - z) < hz + 1.7) return false; } return true; };
    for (let d = 3.5 + hx; d < 34; d += 0.8) for (const s of [-1, 1]) for (const z of [17.6, 16.8]) if (ok(px + s * d, z)) return [px + s * d, z]; return null;
  },
  passo(dt) {
    const F = this.on; if (!F) { this.vez(dt); return; } if (F.sv !== undefined && F.sv !== S) { this.limpa(); return; } F.sv = S; if (this.longe(F.x) && this.longe(F.lx)) { this.conclui(); return; }
    let r; try { r = F.g.next(dt); } catch (err) { console.error(err); this.conclui(); return; } if (this.on !== F) return; if (r.done) { this.fim(); return; }
    if ((F.st = (F.st || 0) - dt) <= 0) { F.st = 0.12; this.som(F); } for (const m of F.G) { if (F.puxa && m.rastro) { m.p.act = 0.3; m.p.actK = 'ombro'; } this.pe(m, dt); } this.mgFaz(F, dt); if (F.br) { this.brPoe(F); if (F.pen && F.cg) { F.cg.position.set(F.pt[0] + F.bal, F.pt[1] - F.H, F.pt[2]); F.cg.rotation.z = F.bal; } }
  },
  // hora do próximo serviço
  vez(dt) {
    if ((this.prx -= dt) > 0 || mode === 'obra' || Cap.on || Avo.on || Visita.on || !S.made) return; this.prx = 0.5; const v = S.comb && S.comb.v; if (!v || !v[0]) return; const agora = S.day * 24 + S.time; if (agora < v[1] || Duo.socio() && this.vi === v[1]) return; const e = this.tanque(v); if (!e) { if (!Duo.socio()) Comb.entra(null, 1); return; }
    if (this.longe(LOC.porteira.x) && this.longe(e[1])) { if (!Duo.socio()) Comb.entra(e, 1); return; } if (this.ocupada() || mode === 'fade') return; this.vi = v[1]; this.chamaPipa();
  },
  // a pessoa foi para longe: o que falta acontece na hora
  conclui() { const F = this.on; if (!F) return; F.mudo = 1; if (F.k === 'pipa') { if (!F.soVer && Comb.falta1()) Comb.entra(F.e, 1); } else this.chegou(F); this.fim(); },
  fim() { const F = this.on; if (!F) return; this.on = null; this.cala(F); for (const m of F.G) { scene.remove(m.p.g); m.vis = 0; m.rastro = null; } this.mgSome(F); this.partiu(F); if (F.br) { scene.remove(F.br.g); scene.remove(F.br.c); scene.remove(F.br.k); } if (F.R1) Laco.larga(F.R1); else if (F.cg) { scene.remove(F.cg); if (F.cg.parent) F.cg.parent.remove(F.cg); } scene.remove(F.c.g); const i = Tr.cars.indexOf(F.T); if (i >= 0) Tr.cars.splice(i, 1); },
  limpa() { this.fim(); this.prx = 1.5; this.vi = 0; },
};
