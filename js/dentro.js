'use strict';
// ============================================================
// dentro.js — lugares fechados: a casa e o museu. Ficam longe do vale, no mesmo mundo, com luz e colisão próprias.
// ============================================================
const Dentro = {
  X: 400, on: '', W: 8, D: 6, H: 29, col: [], pts: [], g: null, porta: [4, 5.6], volta: null, senta: null, def: null, t: 0,
  LUG: {},
  // ---------- entrar e sair ----------
  entra(id, f) {
    if (mode === 'fade' || this.on === id) return; stopAll(); const era = !!this.on; if (!era) this.volta = [P.x, P.z]; const t = Travessia.cabe(era, id); if (!era) { this.vp = t ? null : Embarca.batente(); Embarca.porta(this.vp); } this.troca(() => { this.on = id; this.def = this.LUG[id]; this.refaz(); P.x = this.X + this.porta[0]; P.z = this.porta[1] - 1.5; P.ry = Math.PI; P.body.g.position.set(P.x, 0, P.z); PX.who = null; Stage.el.classList.add('dentro'); Stage.el.dataset.lugar = id; HUD.ak = undefined; if (this.def.chega) this.def.chega(); if (f) f(); if (!t) this.passos(); }, t);
  },
  // de uma sala para outra do mesmo prédio, sem passar pela rua: x e z são onde a pessoa aparece
  passa(id, x, z, ry, f) { if (mode === 'fade' || !this.LUG[id]) return; stopAll(); this.levanta(); this.troca(() => { const d = this.def; if (d && d.sai) d.sai(); this.on = id; this.def = this.LUG[id]; this.refaz(); P.x = this.X + (x === undefined ? this.porta[0] : x); P.z = z === undefined ? this.porta[1] - 1.5 : z; P.ry = ry === undefined ? Math.PI : ry; P.body.g.position.set(P.x, 0, P.z); Stage.el.dataset.lugar = id; HUD.ak = undefined; if (this.def.chega) this.def.chega(); if (f) f(); }); },
  // quem chega dá os primeiros passos para dentro, a partir da porta. Tocar na tela ou andar interrompe
  passos() { const x = this.X + this.porta[0], z = this.porta[1] - 1.5, z0 = Math.min(this.porta[1] - 0.6, this.D - 0.42); if (P.path || P.goal || this.senta || P.veh || dist(P.x, P.z, x, z) > 0.01 || z0 - z < 0.3 || (this.def.trava && this.def.trava())) return; let q = z0; while (q > z && !this.bloq(x, q, 0.275)) q -= 0.1; if (q === z0) return; P.z = z0; P.path = [[x, Math.max(z, q + 0.1)]]; P.body.g.position.set(P.x, 0, P.z); },
  sai(f) { if (!this.on || mode === 'fade' || Salao.on) return; stopAll(); this.levanta(); const t = Travessia.cabe(this.on, ''); this.troca(() => { this.larga(); if (!t) Embarca.daPorta(this.vp); if (f && !t) setTimeout(f, 30); }, t, f); },
  larga() { if (!this.on) return; const d = this.def; this.on = ''; PX.fino(PX.vale()); if (d && d.sai) d.sai(); this.limpa(); [P.x, P.z] = this.volta || Sitio.perto(...Sitio.pt('casa', 0, 4.3)); P.ry = 0; PX.who = P; Stage.el.classList.remove('dentro'); HUD.ak = undefined; P.body.sit = false; P.body.g.position.set(P.x, 0, P.z); Est.passo(0, true); if (S.made) Memoria.ja(); },
  // t: a tela de carregamento, só entre lugares grandes (Travessia.cabe) · g: o que vem depois dela
  troca(f, t, g) { if (t) { Travessia.leva(t, f, g); return; } mode = 'fade'; Snd.play('porta'); Iris.fecha(() => { f(); if (mode === 'fade') mode = 'play'; Ctx = { k: '' }; stepCam(0, true); }); },
  limpa() { if (Lume.din.length) Lume.dentro([]); if (this.g) { scene.remove(this.g); this.g.traverse(o => { if (o.userData.px && o.material.map) { o.geometry.dispose(); o.material.map.dispose(); o.material.dispose(); } else if (o.userData.junto) o.geometry.dispose(); else if (o.userData.vivo) { o.geometry.dispose(); if (o.dispose) o.dispose(); if (o.material !== Mus.luzM) o.material.dispose(); } }); /* as placas são desenhadas de novo a cada entrada */ } this.g = null; this.col = []; this.pts = []; this.gr = null; this.pap = []; this.pk = 1; },
  refaz() { this.limpa(); this.H = 29; this.g = new THREE.Group(); this.g.position.set(this.X, 0, 0); scene.add(this.g); this.def.monta(this); if (!this.def.ceu) this.quintal(); this.gr = null; this.fino(); },
  // desenho fino (PX.fino) em toda sala que couber na tela com pontos de bom tamanho: aí aparecem o veio da madeira, a colcha, o puxador da gaveta. O museu foi desenhado ponto por ponto na medida de sempre
  fino() { let k = 1; const d = this.def; if (this.on && d && !d.grosso) { if (PX.cabe(d.zoom && d.zoom() || 1)) k = 2; } PX.fino(k); this.fv = this.fe(); if (this.pap && this.pk !== k) this.papel(); },
  // a tela girou, o aparelho cansou ou a pessoa mudou Imagem em Ajustes: decide de novo
  fe: () => PX.leve || TV.on || Ritmo.nivel() > 1 ? 0 : PX.dw * 8192 + PX.dh, vigia() { if (this.fv !== this.fe()) this.fino(); },
  papel() { this.pk = PX.k; for (const [m, W, H, q] of this.pap) { const a = m.material, b = this.placa(W * PX.k, H * PX.k, Fino.faz(q, W, H, PX.k)); m.material = b; if (a.map) { a.map.dispose(); a.dispose(); } } },
  // em volta da construção: o gramado do sítio, ou a calçada na cidade, em meia-luz para o cômodo continuar em destaque
  quintal() {
    const rua = !!this.def.rua || this.on === 'tempero' || (this.on === 'cap' && !!Cap.conj.rua), m = PX.liso(new THREE.MeshBasicMaterial({ color: this.def.mae || this.on === 'museu' ? 0x3c3448 : rua ? 0xe6decf : 0xffffff })), v = n => n.toFixed(2);
    m.onBeforeCompile = sh => {
      sh.uniforms.uEst = U.est; sh.uniforms.uNoite = U.night; sh.uniforms.uCasa = { value: new THREE.Vector3(this.W, this.D, this.porta[0]) };
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vXz;').replace('#include <begin_vertex>', `#include <begin_vertex>\nvXz=(modelMatrix*vec4(position,1.)).xz-vec2(${v(this.X)},0.);`);
      sh.uniforms.uKf = U.kf; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vXz; uniform vec4 uEst; uniform vec3 uCasa; uniform float uNoite;\n' + GPX).replace('#include <color_fragment>', (rua ? FLATS.calcada : FLATS.grama + `
        { vec2 G=gpx(vXz); float b=abs(vXz.x-uCasa.z)+(vn(G*.30)-.5)*.30; if(vXz.y>uCasa.y&&b<.86){ diffuseColor.rgb=b>.76?vec3(.33,.20,.08):vec3(.62,.40,.17); vec2 cs=vec2(15.,11.), c=floor(G/cs), l=(G-c*cs-vec2(7.,5.)-floor(vec2(h21(c)*3.,h21(c+5.)*3.)))/vec2(5.4,3.6); float d=dot(l,l); if(d<1.) diffuseColor.rgb=d>.72?vec3(.22,.20,.18):vec3(.55,.52,.46)*(.9+.2*h21(c+9.)); } }`) + `
        { vec2 q=abs(vXz-uCasa.xy*.5)-uCasa.xy*.5; float d=length(max(q,0.)); diffuseColor.rgb*=(.045+.095*floor(smoothstep(0.,2.4,d)*6.)/6.)*vec3(.90,.94,1.08)*mix(vec3(1.),vec3(.42,.52,.90),uNoite); }`).replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor.a=.02;');
    }; m.customProgramCacheKey = () => 'quintal' + rua;
    const p = new THREE.Mesh(new THREE.PlaneGeometry(this.W + 44, this.D + 44), m); p.rotation.x = -Math.PI / 2; p.position.set(this.W / 2, -0.12, this.D / 2); this.g.add(p);
  },
  // ---------- peças do cenário ----------
  placa(W, H, f, mat) { const t = textTex(W, H, f); t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; t.anisotropy = 1; return PX.liso(new THREE.MeshLambertMaterial(Object.assign({ map: t }, mat))); },
  piso(x, w, dp, P2) { const W = Math.round(w * PX.ppu), H = Math.round(dp * PX.ppu * PX.sin), m = new THREE.Mesh(new THREE.PlaneGeometry(W / PX.ppu, H / PX.ppu / PX.sin), this.placa(W, H, P2.f)); m.rotation.x = -Math.PI / 2; m.position.set(x + w / 2, 0, H / PX.ppu / PX.sin / 2); m.receiveShadow = true; m.userData.px = 1; this.pap.push([m, W, H, P2, 1]); this.g.add(m); return m; },
  parede(x, w, P2) { const W = Math.round(w * PX.ppu), H = this.H, m = new THREE.Mesh(new THREE.PlaneGeometry(W / PX.ppu, H / PX.ppu / PX.cos), this.placa(W, H, P2.f)); m.position.set(x + w / 2, H / PX.ppu / PX.cos / 2, 0); m.receiveShadow = true; m.userData.px = 1; this.pap.push([m, W, H, P2]); this.g.add(m); return m; },
  caixa(W, D, meio, cor) { // paredes laterais, topo e beirada; meio = divisórias [x, até z]
    const g = new Geo(), h = this.H / PX.ppu / PX.cos, c = cor || 0xf4e6cc, k = 0x6b3f22; g.b(W + 0.5, 0.12, 0.3, W / 2, h, -0.13, k, { r: 0 }); for (const x of [-0.13, W + 0.13]) { g.b(0.25, h, D + 0.2, x, 0, D / 2, c, { r: 0 }); g.b(0.26, 0.12, D + 0.24, x, h, D / 2, k, { r: 0 }); }
    for (const [x, z, w] of meio || []) { g.b(w || 0.5, h, z, x, 0, z / 2, c, { r: 0 }); g.b((w || 0.5) + 0.02, 0.12, z + 0.04, x, h, z / 2, k, { r: 0 }); this.bate(x, z / 2, (w || 0.5) / 2, z / 2); } g.b(W + 0.5, 0.1, 0.22, W / 2, -0.09, D + 0.08, k, { r: 0 }); const m = mesh(g.build(), MAT.std, false); this.g.add(m); return m;
  },
  janela(x, w, c) { // c: a cor da cortina e a do varão; vista de fora: a cor do céu muda com a hora
    const g = new Geo(), W = w || 1.5; g.b(W + 0.2, 1.24, 0.06, 0, 0, 0, PAL.white, { r: 0.02 }); g.b(W + 0.34, 0.1, 0.22, 0, -0.06, 0.08, PAL.white, { r: 0.02 }); g.b(0.06, 1.1, 0.05, 0, 0.06, 0.05, PAL.white, { r: 0 }); g.b(W, 0.06, 0.05, 0, 0.6, 0.05, PAL.white, { r: 0 }); for (const s of [-1, 1]) { g.b(0.26, 1.3, 0.07, s * (W / 2 + 0.06), 0.02, 0.1, c ? [c[0], c[1]] : [0xe88aa8, 0xf6b8cc], { r: 0.03 }); } g.b(W + 0.6, 0.14, 0.12, 0, 1.28, 0.1, c ? c[2] : 0xe0708f, { r: 0.03 }); const m = mesh(g.build(), MAT.std, false); m.position.set(x, 1.02, 0.03); this.g.add(m);
    const v = new THREE.Mesh(new THREE.PlaneGeometry(W, 1.1), this.ceuM || (this.ceuM = PX.liso(new THREE.MeshBasicMaterial({ color: 0x9fd3ea })))); v.position.set(x, 1.63, 0.065); this.g.add(v);
    if (!this.raioM) { const c = document.createElement('canvas'); c.width = 34; c.height = 20; const q = c.getContext('2d'); for (let j = 0; j < 20; j++) for (const [a, b] of [[1, 14], [17, 14]]) { if (j === 9 || j === 10) continue; q.fillStyle = `rgba(255,236,170,${0.34 - j * 0.012})`; q.fillRect(a + (j >> 2), j, b, 1); } const t = new THREE.CanvasTexture(c); t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; this.raioM = PX.liso(new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -8, polygonOffsetUnits: -16 })); } const r = new THREE.Mesh(new THREE.PlaneGeometry(W * 1.25, 1.5), this.raioM); r.rotation.x = -Math.PI / 2; r.position.set(x + 0.15, 0.03, 1.5); r.renderOrder = 1; this.g.add(r);
  },
  tapeteP(x, z) { const g = new Geo(); g.b(1.3, 0.03, 0.62, 0, 0, 0, 0x8a5a36, { r: 0 }); g.b(1.16, 0.035, 0.48, 0, 0, 0, 0xd9a866, { r: 0 }); for (const s of [-1, 1]) g.b(0.12, 0.04, 0.36, s * 0.46, 0, 0, 0xc8362a, { r: 0 }); const m = mesh(g.build(), MAT.std, false); m.position.set(x, 0.01, z); this.g.add(m); },
  bate(x, z, hx, hz) { const c = { x, z, hx, hz }; this.col.push(c); return c; },
  // ---------- andar ----------
  fora: x => x > 300,
  ar() { return !!Cap.ceu || !!(this.on && this.def && this.def.aberto); }, // lugar a céu aberto: chuva, sol e sons do vale
  bloq(x, z, r) { x -= this.X; if (x < r + 0.04 || x > this.W - r - 0.04 || z < r + 0.12 || z > this.D - r * 0.7) return true; for (const c of this.col) if (Math.abs(x - c.x) < c.hx + r && Math.abs(z - c.z) < c.hz + r) return true; return false; },
  caminho(ax, az, bx, bz, reach) {
    const s = 0.25, w = Math.round(this.W / s), h = Math.round(this.D / s), X = this.X; if (!this.gr) { this.gr = new Uint8Array(w * h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.gr[j * w + i] = this.bloq(X + (i + 0.5) * s, (j + 0.5) * s, 0.275) ? 0 : 1; }
    const cl = (v, m) => clamp(Math.floor(v), 0, m - 1), G = this.gr, pr = new Int32Array(w * h).fill(-1), q = [cl(az / s, h) * w + cl((ax - X) / s, w)]; pr[q[0]] = q[0]; let f = -1, mb = 1e9, mc = -1;
    for (let k = 0; k < q.length; k++) { const c = q[k], i = c % w, j = (c / w) | 0, d = Math.hypot(X + (i + 0.5) * s - bx, (j + 0.5) * s - bz); if (d <= reach) { f = c; break; } if (d < mb) { mb = d; mc = c; } for (let n = 0; n < 8; n++) { const di = [1, -1, 0, 0, 1, -1, 1, -1][n], dj = [0, 0, 1, -1, 1, 1, -1, -1][n], ni = i + di, nj = j + dj, o = nj * w + ni; if (ni < 0 || nj < 0 || ni >= w || nj >= h || pr[o] >= 0 || !G[o]) continue; if (n > 3 && (!G[j * w + ni] || !G[nj * w + i])) continue; pr[o] = c; q.push(o); } }
    if (f < 0) { if (mc < 0) return null; f = mc; } const P2 = []; for (let c = f; c !== q[0]; c = pr[c]) P2.push([X + (c % w + 0.5) * s, (((c / w) | 0) + 0.5) * s]); P2.reverse(); const out = []; let cx = ax, cz = az, i = 0; const reto = (x, z) => { const n = Math.ceil(Math.hypot(x - cx, z - cz) / 0.12); for (let k = 1; k <= n; k++) if (this.bloq(lerp(cx, x, k / n), lerp(cz, z, k / n), 0.275)) return false; return true; }; while (i < P2.length) { let j = P2.length - 1; while (j > i && !reto(P2[j][0], P2[j][1])) j--; out.push(P2[j]); [cx, cz] = P2[j]; i = j + 1; } return out;
  },
  // o que está ao alcance: distância até a beirada da peça
  dist(p, x, z) { const dx = Math.max(0, Math.abs(x - this.X - p.x) - p.hx), dz = Math.max(0, Math.abs(z - p.z) - p.hz); return Math.hypot(dx, dz); },
  perto() { let b = null, bd = 0.72; for (const p of this.pts) { if (p.on && !p.on()) continue; const d = this.dist(p, P.x, P.z) + (p.peso || 0), fr = Math.cos(angTo(P.ry, Math.atan2(this.X + p.x - P.x, p.z - P.z))); if (d < bd + 0.0 && (d - fr * 0.18) < bd) { bd = d - fr * 0.18; b = p; } } return b; },
  ctx() { if (this.def.trava && this.def.trava()) return { k: '' }; { const c = this.def.ctx && this.def.ctx(); if (c) return c; } if (this.senta) return { k: 'poi', o: { f: () => this.levanta() }, t: 'Levantar', ic: 'cima' }; const p = this.perto(); if (p) return { k: 'poi', o: p, t: typeof p.t === 'function' ? p.t() : p.t, ic: p.ic }; const q = this.def.livre && this.def.livre(); return q ? { k: 'poi', o: q, t: q.t, ic: q.ic } : { k: '' }; },
  toca(x, z, at) { // toque na tela: a peça tocada ou o chão
    if (this.def.trava && this.def.trava()) return; if (this.def.toca && this.def.toca(x, z, at)) return;
    let b = null, bd = 0.45; for (const p of this.pts) { if (p.on && !p.on()) continue; for (const h of [0, 0.5, 1]) { const q = at(h * (p.alt || 1.1)), d = this.dist(p, q[0], q[1]); if (d < bd) { bd = d; b = p; } } } if (this.senta) this.levanta(); if (b) { this.vai(b); return; } goTo(clamp(x, this.X + 0.3, this.X + this.W - 0.3), clamp(z, 0.4, this.D - 0.3), 0.3);
  },
  vai(p) { if (this.dist(p, P.x, P.z) < 0.6) { P.ry = Math.atan2(this.X + p.x - P.x, p.z - P.z); p.f(); return; } goTo(this.X + p.x, p.z, Math.hypot(p.hx, p.hz) * 0.72 + 0.55, () => { P.ry = Math.atan2(this.X + p.x - P.x, p.z - P.z); p.f(); }); },
  levanta() { const s = this.senta; if (!s) return; this.senta = null; P.body.sit = false; [P.x, P.z] = s.de; Snd.play('passo'); },
  sentar(x, z, y, ry) { stopAll(); this.senta = { x: x + this.X, z, y, ry, de: [P.x, P.z], t: 0 }; P.body.sit = true; Snd.play('fecha'); },
  passo(dt) {
    this.t += dt; if (Talk.who) stepTalk(dt); // os balões também andam aqui dentro
    if (this.senta) { const s = this.senta; s.t += dt; if (s.t > 0.3 && (inp.m > 0.4 || P.path)) { this.levanta(); return; } P.v = 0; P.body.g.position.set(s.x, s.y, s.z); P.body.g.rotation.y = s.ry; P.ry = s.ry; P.body.anim(dt, 0); }
    if (mode === 'play' && !this.senta && inp.m > 0.4 && inp.z / inp.m > 0.7 && !this.def.poco && Math.abs(P.x - this.X - this.porta[0]) < 0.7 && P.z > this.D - 0.55) { if (this.def.mae) Mus.volta(); else this.sai(); return; } if (this.def && this.def.passo) this.def.passo(dt);
  },
  // ---------- luz e câmera ----------
  luz() { // sempre claro e quente; as lâmpadas aparecem mais à noite. Lugar escuro cuida da própria luz
    if (this.def && this.def.luz) { this.def.luz(); return; } const n = U.night.value; fogCol.set(0x2a1c22); sun.color.set(0xfff0d8).lerp(_ca.set(0xffcf96), n); sun.intensity = 2.35 - n * 0.35; hemi.color.set(0xfff6e8).lerp(_ca.set(0xf2d8c0), n); hemi.groundColor.set(0xb09a80); hemi.intensity = 1.55 - n * 0.2; U.rim.value.set(0xffe9c8); U.nevoa.value = 0; if (this.raioM) this.raioM.opacity = Math.max(0, 1 - n * 2.4) * (1 - S.rain * 0.7); sun.position.copy(sun.target.position).add(_sz.set(-13, 34, 24)); sun.target.updateMatrixWorld();
    if (this.ceuM) { const h = S.time, a = SKY.findIndex((s, i) => i < SKY.length - 1 && SKY[i + 1][0] > h), s0 = SKY[Math.max(0, a)], s1 = SKY[Math.max(0, a) + 1]; this.ceuM.color.set(s0[6]).lerp(_ca.set(s1[6]), clamp((h - s0[0]) / (s1[0] - s0[0]), 0, 1)); if (n < 0.3) this.ceuM.color.lerp(_ca.set(0x8fd0f2), 0.5 * (1 - n * 3)); }
  },
  cam() { const q = !Field.cam && this.def.cam && this.def.cam(); if (q) return q; const m = Field.cam ? Math.min(gHalf(), this.W / 2) : PX.wide() / 2 - 0.8; /* na foto do Prosa, quem joga fica dentro da moldura */ return [this.W < m * 2 ? this.X + this.W / 2 : clamp(P.x, this.X + m, this.X + this.W - m), clamp(P.z - 0.9, Math.min(1.5, this.D / 2 - 0.9), Math.max(this.D / 2 - 0.9, this.D - gHalf() + 1.4))]; },
  guia(m) { if (this.def.guia) { const g = this.def.guia(m); if (g) return g; } if (this.perto() === this.pts[0]) return { el: '#b-act', t: Guia.toque() + ' Sair.' }; return { w: [this.X + this.porta[0], this.porta[1]], t: 'Vá até a porta para sair.' }; },
};
