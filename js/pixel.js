'use strict';
// ============================================================
// pixel.js — a identidade em pixels: o mundo 3D é desenhado numa
// tela pequenina, com contorno, sombra em degraus e cores em faixas,
// e só depois ampliado sem borrar. A câmera anda presa à grade de
// pixels, por isso nada treme quando você caminha.
// ============================================================
const PX = {
  ppu: 16,                       // pixels de arte por unidade do mundo (1 canteiro = 16 px)
  tilt: 47 * Math.PI / 180,      // inclinação da câmera
  s: 6, sT: 6, base: 6,          // tamanho de cada pixel de arte, em pixels da tela
  W: 2, H: 2, fx: 0, fy: 0, dw: 1, dh: 1, dpr: 1, rt: null,
};
PX.sin = Math.sin(PX.tilt); PX.cos = Math.cos(PX.tilt);
PX.right = new THREE.Vector3(1, 0, 0); PX.up = new THREE.Vector3(0, PX.cos, -PX.sin); PX.fwd = new THREE.Vector3(0, -PX.sin, -PX.cos);
PX.liso = m => { m.defines = Object.assign(m.defines || {}, { PXFLAT: '1.' }); return m; }; // sem contorno
PX.vh = h => h / PX.cos;         // altura de uma placa em pé para aparecer com h na tela
// encaixa um ponto fixo do mundo na grade de pixels
PX.snap = (v) => { const p = PX.ppu, a = Math.round(v.x * p) / p - v.x, u = v.dot(PX.up), b = Math.round(u * p) / p - u; v.x += a; v.y += b / PX.cos; return v; };

// --- luz em degraus e contorno: entra em todos os materiais iluminados
(() => {
  const C = THREE.ShaderChunk; C.colorspace_fragment = 'gl_FragColor = sRGBTransferOETF( gl_FragColor );';
  const bay = `float pxB(vec2 p){ p=mod(floor(p),4.); float a=mod(p.x+2.*p.y,4.); vec2 q=floor(p*.5), r=mod(p,2.); float hi=mod(r.x*2.+r.y*3.,4.), lo=mod(q.x*2.+q.y*3.,4.); return (hi*4.+lo+.5)/16.; }\n`;
  const toon = `#include <aomap_fragment>
  #if NUM_DIR_LIGHTS > 0
  { vec3 dd=diffuseColor.rgb*RECIPROCAL_PI*directionalLights[0].color; float k=dot(reflectedLight.directDiffuse,vec3(1.))/max(dot(dd,vec3(1.)),1e-4);
    float gk=max(.25,dot(directionalLights[0].direction,vec3(0.,${PX.cos.toFixed(5)},${PX.sin.toFixed(5)}))); k=k/gk+(pxB(gl_FragCoord.xy)-.5)*.07; k=k<.24?0.:k<.68?.38:k<1.18?.74:.92; reflectedLight.directDiffuse=dd*k; }
  #endif`;
  const code = `#include <opaque_fragment>
  #ifdef OPAQUE
    gl_FragColor.a=PXFLAT>.5?.02:.2+.8*clamp(dot(normal,vec3(.35,.75,.55))*.5+.5,0.,1.);
  #endif`;
  for (const k of ['lambert', 'standard', 'physical']) { const L = THREE.ShaderLib[k]; L.fragmentShader = L.fragmentShader.replace('#include <common>', '#include <common>\n#ifndef PXFLAT\n#define PXFLAT 0.\n#endif\n' + bay).replace('#include <aomap_fragment>', toon).replace('#include <opaque_fragment>', code); }
  PX.bayer = bay;
})();

const _fsG = new THREE.BufferGeometry(); _fsG.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
const _fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), _fsV = 'void main(){gl_Position=vec4(position.xy,0.,1.);}';
PX.lamp = new THREE.Vector3(); // lanterna do jogador à noite
PX.init = function (R) {
  const mk = () => new THREE.WebGLRenderTarget(4, 4, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, generateMipmaps: false, depthBuffer: true });
  this.rt = mk(); this.rt.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType); this.rt2 = new THREE.WebGLRenderTarget(4, 4, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false });
  this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 190);
  this.post = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, glslVersion: THREE.GLSL3, uniforms: { tC: { value: this.rt.texture }, tD: { value: this.rt.depthTexture }, uR: { value: 189 }, uN: U.night, uL: { value: this.lamp } }, vertexShader: _fsV, fragmentShader: `
    uniform sampler2D tC,tD; uniform float uR,uN; uniform vec3 uL; out vec4 o; ${this.bayer}
    float D(ivec2 p){ return texelFetch(tD,p,0).r*uR; }
    void main(){ ivec2 p=ivec2(gl_FragCoord.xy); vec4 c=texelFetch(tC,p,0); vec3 col=c.rgb; float d=D(p);
      if(c.a>.1){ float l=D(p+ivec2(-1,0))-d, r=D(p+ivec2(1,0))-d, u=D(p+ivec2(0,1))-d, b=D(p+ivec2(0,-1))-d; const float T=.26;
        float el=step(T,l), er=step(T,r), eu=step(T,u), eb=step(T,b); el*=1.-.8*step(T,D(p+ivec2(2,0))-d); er*=1.-.8*step(T,D(p+ivec2(-2,0))-d); eu*=1.-.8*step(T,D(p+ivec2(0,-2))-d); eb*=1.-.8*step(T,D(p+ivec2(0,2))-d); float e=max(max(el,er),max(eu,eb));
        if(e>.05) col=mix(col, col*col*vec3(.50,.40,.52)+vec3(.035,.018,.045), e*.86);
        else { float nb=texelFetch(tC,p+ivec2(0,-1),0).a, nu=texelFetch(tC,p+ivec2(0,1),0).a;
          if(nb>.1&&abs(b)<T&&c.a-nb>.17) col=min(vec3(1.),col*1.13+.03);
          else if(nu>.1&&abs(u)<T&&nu-c.a>.17) col*=.80; } }
      if(uN>.05&&uL.z>0.){ float r=length((vec2(p)-uL.xy)*vec2(1.,1.25))+(pxB(gl_FragCoord.xy)-.5)*5.; float k=r<uL.z*.42?1.:r<uL.z*.72?.62:r<uL.z?.28:0.; float gg=dot(col,vec3(.3,.55,.15)); col*=1.+k*uN*(1.-smoothstep(.30,.62,gg))*vec3(1.05,.78,.42); }
      float g=dot(col,vec3(.3,.55,.15)); const float N=17.; float q=(floor(g*N+(c.a>.1?(pxB(gl_FragCoord.xy)-.5)*.16:0.)+.5))/N; col*=clamp(q/max(g,.004),.72,1.4); 
      col=mix(vec3(dot(col,vec3(.3,.55,.15))),col,1.10); o=vec4(clamp(col,0.,1.),1.); }` });
  this.blit = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, glslVersion: THREE.GLSL3, uniforms: { t: { value: this.rt2.texture }, uS: { value: 1 }, uO: { value: new THREE.Vector2() }, uB: { value: new THREE.Vector2() }, uM: { value: new THREE.Vector2() } }, vertexShader: _fsV, fragmentShader: 'uniform sampler2D t; uniform float uS; uniform vec2 uO,uB,uM; out vec4 o; void main(){ vec2 a=floor((gl_FragCoord.xy+uO)/uS)+uB; o=vec4(texelFetch(t,ivec2(clamp(a,vec2(0.),uM)),0).rgb,1.); }' });
  this.sc = new THREE.Scene(); this.q = new THREE.Mesh(_fsG, this.post); this.q.frustumCulled = false; this.sc.add(this.q); this.R = R; R.autoClear = false;
};
// quantas unidades do mundo cabem na largura, conforme a tela
PX.resize = function (vw, vh) {
  const dpr = Math.min(3, window.devicePixelRatio || 1), a = vw / vh, wide = Math.min(30, 13 * a); this.dpr = dpr; this.dw = Math.round(vw * dpr); this.dh = Math.round(vh * dpr);
  this.R.setPixelRatio(1); this.R.setSize(this.dw, this.dh, false); this.base = Math.max(1, Math.round(this.dw / wide / this.ppu)); const m = Math.max(1, this.base * 0.5), W = Math.ceil(this.dw / m) + 12, H = Math.ceil(this.dh / m) + 12; this.rt.setSize(W, H); this.rt2.setSize(W, H); this.first = 1; this.fit();
};
PX.fit = function () { const s = this.s; this.W = (Math.ceil(this.dw / s / 2) + 1) * 2; this.H = (Math.ceil(this.dh / s / 2) + 1) * 2; };
PX.zoom = function (z, dt, snap) { // o zoom muda o tamanho do pixel, nunca o desenho
  this.sT = clamp(Math.round(this.base / z), Math.max(1, Math.ceil(this.base * 0.5)), Math.ceil(this.base * 1.7)); if (snap || this.first) { this.s = this.sT; this.first = 0; } else if (this.s !== this.sT) { const d = this.sT - this.s, k = Math.max(Math.abs(d) * dt * 6, this.base * dt * 0.35); this.s = Math.abs(d) <= k ? this.sT : this.s + Math.sign(d) * k; } this.fit();
};
PX.wide = function () { return this.dw / this.s / this.ppu; }; PX.tall = function () { return this.dh / this.s / this.ppu; };
PX.look = function (x, y, z) {
  const p = this.ppu, c = this.cam, X = x * p, Y = (y * this.cos - z * this.sin) * p, F = -y * this.sin - z * this.cos, sx = Math.floor(X), sy = Math.floor(Y); this.fx = X - sx; this.fy = Y - sy; this.sx = sx; this.sy = sy; const D = 95;
  c.position.set(sx / p, 0, 0).addScaledVector(this.up, sy / p).addScaledVector(this.fwd, F - D); c.up.set(0, 1, 0); c.rotation.set(-this.tilt, 0, 0); const w = this.W / 2 / p, h = this.H / 2 / p; c.left = -w; c.right = w; c.top = h; c.bottom = -h; c.updateProjectionMatrix(); c.updateMatrixWorld();
};
const _pp = new THREE.Vector3();
PX.toScreen = function (x, y, z) { _pp.set(x, y, z).project(this.cam); return [((_pp.x * this.W / 2 - this.fx) * this.s + this.dw / 2) / this.dpr, (this.dh / 2 - (_pp.y * this.H / 2 - this.fy) * this.s) / this.dpr, _pp.z]; };
PX.toNdc = function (cx, cy) { return { x: ((cx * this.dpr - this.dw / 2) / this.s + this.fx) / (this.W / 2), y: ((this.dh / 2 - cy * this.dpr) / this.s + this.fy) / (this.H / 2) }; };
const md4 = v => ((v % 4) + 4) % 4;
PX.render = function (scene) {
  const R = this.R, W = this.W, H = this.H, ox = 2 + md4(this.sx - W / 2 - 2), oy = 2 + md4(this.sy - H / 2 - 2);
  for (const t of [this.rt, this.rt2]) { t.viewport.set(ox, oy, W, H); t.scissor.set(ox - 1, oy - 1, W + 2, H + 2); t.scissorTest = true; }
  if (U.night.value > 0.05 && this.who) { _pp.set(this.who.x, 0.9, this.who.z).project(this.cam); this.lamp.set(ox + (_pp.x + 1) * W / 2, oy + (_pp.y + 1) * H / 2, this.who.veh ? 74 : 52); } else this.lamp.z = 0;
  R.setRenderTarget(this.rt); R.setClearColor(scene.fog ? scene.fog.color : 0x88bd58, 1); R.clear(); R.render(scene, this.cam);
  this.q.material = this.post; this.rt2.viewport.set(0, 0, this.rt2.width, this.rt2.height); R.setRenderTarget(this.rt2); R.render(this.sc, _fsCam);
  this.q.material = this.blit; const u = this.blit.uniforms, s = this.s, hx = Math.floor(this.dw / 2), hy = Math.floor(this.dh / 2); u.uS.value = s; u.uO.value.set(Math.round(this.fx * s) - hx, Math.round(this.fy * s) - hy); u.uB.value.set(ox + W / 2, oy + H / 2); u.uM.value.set(this.rt2.width - 1, this.rt2.height - 1); R.setRenderTarget(null); R.render(this.sc, _fsCam);
};
