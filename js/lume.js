'use strict';
// ============================================================
// lume.js — a luz do fogo e dos lampiões (3.36): clareia só o lado que está virado para ela e faz sombra comprida de quem está por perto.
// Até três luzes valem ao mesmo tempo, as mais próximas do meio da tela. Cada uma é [x, z, raio x, raio z, altura, brilho]. Sem altura (vitrine, janela), a luz fica só espalhada no chão, como antes.
// A sombra é o próprio desenho de quem está perto, deitado no chão a partir da luz. Sai em PX.ls e tira só a claridade daquela luz (blit, em js/pixel.js). Lugar novo por dentro com luz própria: Lume.dentro(lista).
// Nada disso roda de dia, na imagem leve da televisão nem em aparelho que não segura os 60 quadros.
// ============================================================
const Lume = {
  N: 3, ALT: 2.7, ALTC: 3.3, FOGO: { lenha: 1, lareira: 1, hfogao: 1, castical: 1 }, L: [], fora: [], din: [], t: 0, pool: [], usa: 0, sc: null, mt: null, casa: 0.3,
  // todas as luzes acesas no mapa (js/world.js, brilho) e as do lugar onde a pessoa está
  mapa(gl) { this.fora = gl; this.t = 0; this.arruma(); },
  dentro(L) { this.din = L || []; const q = this.din.length, D = Dentro; PX.quarto.value.set(...(q ? [D.X - 0.1, -4, D.X + D.W + 0.1, D.D + 0.1] : [-1e5, -1e5, 1e5, 1e5])); /* a luz e a sombra não atravessam a parede */ this.t = 0; if (scene) this.arruma(); },
  movel(id, x, z, q) { return [x, z, q * 1.25, q * 1.1, this.FOGO[id] ? 0.55 : 1.3, this.FOGO[id] ? 1.2 : 0]; },
  arruma() { luzesDaTela(this.din.length ? this.fora.concat(this.din) : this.fora); this.L = []; },
  on() { return !PX.leve && Ritmo.nivel() < 2 && U.night.value > 0.12 && (!Dentro.on || Dentro.ar() || Avo.on || this.din.length > 0 || Cap.on); },
  // escolhe as luzes que valem agora. Quem já valia só sai se outra estiver bem mais perto: a sombra não fica trocando de dono
  escolhe() {
    const w = PX.wide() / 2, h = gHalf(), C = []; for (const T of [this.fora, this.din]) for (const l of T) { if (!l[4]) continue; const dx = Math.abs(l[0] - camX), dz = Math.abs(l[1] - camZ); if (dx > w + l[2] * 1.4 || dz > h + l[3] * 1.4) continue; C.push([Math.hypot(dx, dz * 1.2) - (l[4] < 0.8 ? 2 : 0) - (this.L.includes(l) ? 1.6 : 0), l]); }
    C.sort((a, b) => a[0] - b[0]); const N = C.slice(0, this.N).map(q => q[1]), fica = this.L.map(l => N.includes(l) ? l : null); for (const l of N) if (!fica.includes(l)) { const k = fica.indexOf(null); if (k < 0 && fica.length < this.N) fica.push(l); else fica[k] = l; } const antes = this.L; this.L = fica.filter(Boolean); if (this.L.length !== antes.length || this.L.some((l, i) => l !== antes[i])) this.marca();
  },
  marca() { const a = PX.luzI && PX.luzI.geometry.attributes.fo; if (!a) return; const T = PX.luzL; for (let i = 0; i < T.length; i++) a.array[i] = this.L.includes(T[i]) ? 1 : 0; a.needsUpdate = true; },
  mat() {
    return new THREE.ShaderMaterial({ side: THREE.DoubleSide, depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendEquation: THREE.MaxEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, uniforms: { uL: { value: new THREE.Vector3() }, uR: { value: new THREE.Vector2(1, 1) }, uF: { value: 1 }, uA: { value: 0.5 }, uQ: PX.quarto },
      vertexShader: 'uniform vec3 uL; varying vec2 vP; varying float vT; varying vec2 vQ; \n#include <skinning_pars_vertex>\nvoid main(){ vec3 transformed=position;\n#ifdef USE_SKINNING\n#include <skinbase_vertex>\n#include <skinning_vertex>\n#endif\nvec4 w=modelMatrix*vec4(transformed,1.); float y=max(w.y,0.), t=uL.y/max(uL.y-y,uL.y*.02); vT=t; t=min(t,3.4); vP=(w.xz-uL.xz)*t; vQ=uL.xz+vP; gl_Position=projectionMatrix*viewMatrix*vec4(uL.x+vP.x,.03,uL.z+vP.y,1.); }',
      fragmentShader: 'uniform vec2 uR; uniform float uF; uniform float uA; uniform vec4 uQ; varying vec2 vP; varying float vT; varying vec2 vQ; void main(){ if(vT>14.||vQ.x<uQ.x||vQ.y<uQ.y||vQ.x>uQ.z||vQ.y>uQ.w) discard; float d=smoothstep(0.,.8,max(0.,1.-length(vP/uR)))*.68*uF; gl_FragColor=vec4(d*(1.-uA*smoothstep(1.2,mix(5.,2.2,uA),vT)),0.,0.,1.); }' });
  },
  // o fogo que sai de dentro do próprio móvel (fogão, forno) não faz a sombra dele no chão da frente
  dele(o, l) { if (l[4] >= 0.8 || o.geometry.boundingSphere.radius < 0.7) return false; const g = o.geometry, v = this.v2 || (this.v2 = new THREE.Vector3()); if (!g.boundingBox) g.computeBoundingBox(); v.set(l[0], 0, l[1]).applyMatrix4((this.m4 || (this.m4 = new THREE.Matrix4())).copy(o.matrixWorld).invert()); const b = g.boundingBox; return v.x > b.min.x - 0.2 && v.x < b.max.x + 0.2 && v.z > b.min.z - 0.2 && v.z < b.max.z + 0.2; },
  // quem está perto o bastante de uma das luzes para fazer sombra
  junta() {
    const L = this.L, S2 = [], v = this.v || (this.v = new THREE.Vector3()), sp = this.sp || (this.sp = new THREE.Sphere()); const anda = o => { if (!o.visible) return; if (o.isMesh && o.castShadow && !o.isInstancedMesh && o.geometry.attributes.position) { const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); sp.copy(g.boundingSphere).applyMatrix4(o.matrixWorld); if (sp.radius < 1.9 && sp.center.y < 2.6) for (let i = 0; i < L.length; i++) { const l = L[i], d = Math.hypot((sp.center.x - l[0]) / l[2], (sp.center.z - l[1]) / l[3]); if (d < 1.45 && d * l[2] > 0.34 && !this.dele(o, l)) S2.push([d, o, i]); } } for (const c of o.children) anda(c); };
    if (L.length) for (const c of scene.children) anda(c); // o que não anda fica junto num desenho só: bancos e enfeites em volta do fogo entram um por um
    const fx = (nm, x, z, ry, s) => { const g = geo(nm); if (!g.boundingSphere) g.computeBoundingSphere(); if (g.boundingSphere.radius > 1.7) return; for (let i = 0; i < L.length; i++) { const l = L[i], d = Math.hypot((x - l[0]) / l[2], (z - l[1]) / l[3]); if (d < 1.2 && d * l[2] > 0.5) { const m = this.fixo(nm + x + '|' + z, g, x, z, ry, s); S2.push([d + 0.2, m, i]); } } };
    if (!Dentro.on && !Avo.on && L.length) { for (const e of Sitio.DE) { const d = DECB[e[0]]; if (!d || d.g === 'arv' || d.g === 'luz' || d.o.est || e[0] === 'cancela' || e[0] === 'catavento') continue; if (L.some(l => Math.abs(e[1] - l[0]) < 6 && Math.abs(e[2] - l[1]) < 6)) { const q = Lenha.molde(e); fx(q[0], e[1], e[2], e[3], q[1]); } } if (Livre.existe('fogo')) for (const [n, x, z, ry, s] of Livre.P.fogo) if (n === 'toco') { const q = Sitio.pt('fogo', x, z); fx(n, q[0], q[1], ry, s); } }
    S2.sort((a, b) => a[0] - b[0]); S2.length = Math.min(S2.length, 72); this.usa = S2.length; const us = [0, 0], PO = [this.pool, this.poolS || (this.poolS = [])]; S2.forEach(([, o, i]) => { const e = o.isSkinnedMesh ? 1 : 0, k = us[e]++; let p = PO[e][k]; if (!p) { p = PO[e][k] = e ? new THREE.SkinnedMesh(o.geometry, this.mtS[i]) : new THREE.Mesh(o.geometry, this.mt[i]); p.frustumCulled = false; p.matrixAutoUpdate = false; p.matrixWorldAutoUpdate = false; this.sc.add(p); } p.material = (e ? this.mtS : this.mt)[i]; if (e) { p.skeleton = o.skeleton; p.bindMatrixInverse = o.bindMatrixInverse; } /* gente é uma malha com ossos: a sombra dobra o joelho junto */ p.userData.o = o; p.matrixWorld = o.matrixWorld; p.geometry = o.geometry; }); PO.forEach((L, e) => { for (let k = us[e]; k < L.length; k++) { L[k].visible = false; L[k].userData.o = null; } });
  },
  fixo(k, g, x, z, ry, s) { const F = this.fx || (this.fx = new Map()); let m = F.get(k); if (!m) { if (F.size > 90) F.clear(); m = { geometry: g, visible: true, matrixWorld: new THREE.Matrix4().compose(new THREE.Vector3(x, 0, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry || 0), new THREE.Vector3(1, 1, 1).multiplyScalar(s || 1)), parent: null }; F.set(k, m); } return m; },
  monta() { if (this.sc) return; this.sc = new THREE.Scene(); this.sc.matrixAutoUpdate = this.sc.matrixWorldAutoUpdate = false; /* a matriz de cada sombra é a mesma da pessoa: ninguém pode refazer */ this.mt = [0, 1, 2].map(() => this.mat()); this.mtS = this.mt.map(m => { const s = this.mat(); s.uniforms = m.uniforms; return s; }); },
  // a cada quadro, antes de desenhar
  passo(dt) {
    const F = PX.fg.value; if (!this.on()) { for (const f of F) f.w = 0; this.n = 0; if (this.L.length) { this.L = []; this.marca(); } return; }
    this.monta(); if ((this.t -= dt) <= 0) { this.t = 0.22; this.escolhe(); this.junta(); }
    const T = U.time.value, L = this.L; this.n = L.length; for (let i = 0; i < this.N; i++) { const l = L[i], f = F[i]; if (!l) { f.w = 0; continue; } const fogo = l[4] < 0.8 || l[5] === 1.2, q = fogo ? 1 + 0.05 * Math.sin(T * 9.1 + i) + 0.035 * Math.sin(T * 15.7 + l[0]) : 1; const m = this.mt[i].uniforms; m.uL.value.set(l[0], this.din.length ? this.ALTC : this.ALT, l[1]); m.uR.value.set(l[2] * 1.95, l[3] * 1.95); m.uF.value = q; m.uA.value = fogo ? 0.5 : 0.92; /* luz pendurada: o que está quase na altura dela (a aba do chapéu) faz só uma sombra leve, e não uma mancha */ f.set(l[0], Math.max(l[4], 0.55), l[1], 1 / (l[2] * 1.7 * q)); }
  },
  // as sombras deitadas, na mesma grade de pontos do desenho
  desenha(R, cam) { if (!this.n || !this.usa) return false; let n = 0; for (const L of [this.pool, this.poolS || []]) for (const p of L) { const o = p.userData.o; let v = !!o; for (let q = o; q; q = q.parent) if (!q.visible) { v = false; break; } p.visible = v; if (v) { p.geometry = o.geometry; n++; } } if (n) R.render(this.sc, cam); return n > 0; },
};
