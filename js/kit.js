'use strict';
// ============================================================
// kit.js — matemática, construtor de modelos 3D e materiais
// ============================================================
const TAU = Math.PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const angTo = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
function mulberry32(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function hash2(x, y, s) { let h = Math.imul(x | 0, 0x27d4eb2d) ^ Math.imul(y | 0, 0x165667b1) ^ Math.imul(s | 0, 0x9e3779b1); h = Math.imul(h ^ (h >>> 15), 0x85ebca6b); h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function vnoise(x, y, s) { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy); return lerp(lerp(hash2(xi, yi, s), hash2(xi + 1, yi, s), u), lerp(hash2(xi, yi + 1, s), hash2(xi + 1, yi + 1, s), u), v); }

// Uniformes compartilhados por todos os materiais
const U = {
  time: { value: 0 }, night: { value: 0 }, tarde: { value: 0 }, wind: { value: 1 },
  rim: { value: new THREE.Color(0xcfe8ff) }, light: { value: new THREE.Color(1, 1, 1) },
  est: { value: new THREE.Vector4(0, 0, 0, 0) }, nevoa: { value: 0 }, // peso de cada estação do ano; neblina
  molha: { value: 0 }, espelho: { value: 0 }, chuva: { value: 0 }, // quanto o chão está molhado (enche devagar, seca depois); força da chuva
  kf: { value: 1 }, // quantas vezes o desenho de agora é mais fino que o de sempre: 1 ou 2 (PX.fino)
  foto: { value: 0 }, // 1 enquanto desenha miniaturas e fotos: ali o alfa é transparência, não o contorno do mundo
};

// ---------- geometrias básicas (guardadas em cache) ----------
const _gc = {};
function cached(k, f) { return _gc[k] || (_gc[k] = f()); }
function gBox(w, h, d) { return cached(`b${w},${h},${d}`, () => new THREE.BoxGeometry(w, h, d).toNonIndexed()); }
// Caixa com cantos arredondados: o "acabamento" de todo o jogo
function gRBox(w, h, d, r, seg) {
  seg = seg || 1;
  return cached(`r${w.toFixed(3)},${h.toFixed(3)},${d.toFixed(3)},${r.toFixed(3)},${seg}`, () => {
    const s = seg * 2 + 1, g = new THREE.BoxGeometry(1, 1, 1, s, s, s).toNonIndexed(), P = g.attributes.position, N = g.attributes.normal;
    const bx = w / 2 - r, by = h / 2 - r, bz = d / 2 - r, hs = 0.5 / s, v = new THREE.Vector3(), n = new THREE.Vector3();
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i); n.copy(v);
      n.x -= Math.sign(n.x) * hs; n.y -= Math.sign(n.y) * hs; n.z -= Math.sign(n.z) * hs; n.normalize();
      P.setXYZ(i, bx * Math.sign(v.x) + n.x * r, by * Math.sign(v.y) + n.y * r, bz * Math.sign(v.z) + n.z * r); N.setXYZ(i, n.x, n.y, n.z);
    }
    return g;
  });
}
function gCyl(rt, rb, h, seg, open) { return cached(`c${rt},${rb},${h},${seg},${open ? 1 : 0}`, () => new THREE.CylinderGeometry(rt, rb, h, seg, 1, !!open).toNonIndexed()); }
function gBall(det) { return cached('s' + det, () => { const g = new THREE.IcosahedronGeometry(1, det); const N = g.attributes.normal, P = g.attributes.position; for (let i = 0; i < P.count; i++) N.setXYZ(i, P.getX(i), P.getY(i), P.getZ(i)); return g; }); }
function gBlob(det, seed, amp) { // bola irregular para copas de árvore
  return cached(`o${det},${seed},${amp}`, () => {
    const g = gBall(det).clone(), P = g.attributes.position;
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), k = 1 + (vnoise(x * 2.3 + seed * 7 + 20, (y + z) * 2.3 + 20, seed) - 0.5) * amp; P.setXYZ(i, x * k, y * k, z * k); }
    return g;
  });
}
function gTorus(R, r, a, b) { return cached(`t${R},${r},${a},${b}`, () => new THREE.TorusGeometry(R, r, a, b).toNonIndexed()); }
function gExtrude(key, pts, depth) { return cached('x' + key, () => { const s = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1]))); const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, steps: 1 }); g.translate(0, 0, -depth / 2); return g.index ? g.toNonIndexed() : g; }); }

// ---------- construtor de modelos ----------
const _col = new THREE.Color(), _col2 = new THREE.Color(), _mA = new THREE.Matrix4(), _mB = new THREE.Matrix4(), _n3 = new THREE.Matrix3(), _eu = new THREE.Euler(), _qt = new THREE.Quaternion(), _v1 = new THREE.Vector3(), _v2 = new THREE.Vector3(), _v3 = new THREE.Vector3();
class Geo {
  constructor() { this.pos = []; this.nor = []; this.col = []; this.aux = []; this.mat = new THREE.Matrix4(); this.st = []; this.tint = null; }
  push(x, y, z, ry, s, rx, rz) { this.st.push(this.mat.clone()); s = s === undefined ? 1 : s; _mA.compose(_v1.set(x || 0, y || 0, z || 0), _qt.setFromEuler(_eu.set(rx || 0, ry || 0, rz || 0, 'YXZ')), _v2.set(s, s, s)); this.mat.multiply(_mA); return this; }
  pop() { this.mat = this.st.pop(); return this; }
  // color: número, [base, topo] em degradê, ou função(x,y,z) em coordenadas locais
  put(g, color, x, y, z, o) {
    o = o || {}; if (Geo.tinge) color = Geo.tinge(color, o); /* o mesmo modelo com outra tinta: js/pintar.js */ const P = g.attributes.position, N = g.attributes.normal, s = o.s || 1;
    _mA.compose(_v1.set(x, y, z), _qt.setFromEuler(_eu.set(o.rx || 0, o.ry || 0, o.rz || 0, o.ord || 'YXZ')), _v2.set(s * (o.sx || 1), s * (o.sy || 1), s * (o.sz || 1)));
    _mB.multiplyMatrices(this.mat, _mA); _n3.getNormalMatrix(_mB);
    const grad = Array.isArray(color), fn = typeof color === 'function'; let y0 = 0, y1 = 1;
    if (grad) { g.computeBoundingBox(); y0 = g.boundingBox.min.y; y1 = g.boundingBox.max.y; }
    let r, gg, b; if (!grad && !fn) { _col.set(color); r = _col.r; gg = _col.g; b = _col.b; }
    const sway = o.sway || 0, glow = o.glow || 0, sph = o.sph;
    for (let i = 0; i < P.count; i++) {
      const lx = P.getX(i), ly = P.getY(i), lz = P.getZ(i);
      _v1.set(lx, ly, lz).applyMatrix4(_mB); this.pos.push(_v1.x, _v1.y, _v1.z);
      if (sph) { _v3.set(sph[0], sph[1], sph[2]).applyMatrix4(this.mat); _v2.copy(_v1).sub(_v3).normalize(); }
      else _v2.set(N.getX(i), N.getY(i), N.getZ(i)).applyMatrix3(_n3).normalize();
      this.nor.push(_v2.x, _v2.y, _v2.z);
      if (grad) { const t = (ly - y0) / (y1 - y0 || 1); _col.set(color[0]).lerp(_col2.set(color[1]), t); r = _col.r; gg = _col.g; b = _col.b; }
      else if (fn) { _col.set(color(lx, ly, lz)); r = _col.r; gg = _col.g; b = _col.b; }
      this.col.push(r, gg, b); this.aux.push(typeof sway === 'function' ? sway(ly) : sway, glow);
    }
    return this;
  }
  // atalhos: x,z = centro, y = base
  b(w, h, d, x, y, z, c, o) { o = o || {}; const r = o.r === undefined ? Math.min(0.05, Math.min(w, h, d) * 0.3) : o.r; return this.put(r > 0.004 ? gRBox(w, h, d, Math.min(r, w / 2, h / 2, d / 2), o.seg || 1) : gBox(w, h, d), c, x, y + h / 2, z, o); }
  c(rt, rb, h, x, y, z, c, o) { o = o || {}; const ax = o.axis; const g = gCyl(rt, rb, h, o.seg || 12, o.open); if (ax === 'x') return this.put(g, c, x, y, z, Object.assign({}, o, { rz: Math.PI / 2 })); if (ax === 'z') return this.put(g, c, x, y, z, Object.assign({}, o, { rx: Math.PI / 2 })); return this.put(g, c, x, y + h / 2, z, o); }
  s(r, x, y, z, c, o) { o = o || {}; return this.put(gBall(o.det === undefined ? 2 : o.det), c, x, y, z, Object.assign({}, o, { s: r })); }
  blob(r, x, y, z, c, o) { o = o || {}; return this.put(gBlob(o.det === undefined ? 2 : o.det, o.seed || 1, o.amp === undefined ? 0.3 : o.amp), c, x, y, z, Object.assign({}, o, { s: r })); }
  tor(R, r, x, y, z, c, o) { return this.put(gTorus(R, r, 6, 16), c, x, y, z, o); }
  // telhado de duas águas, cumeeira ao longo de x
  roof(w, d, h, x, y, z, c, o) {
    o = o || {}; const th = o.th || 0.14, ov = o.ov === undefined ? 0.3 : o.ov, D = d / 2 + ov, H = h * D / (d / 2), y0 = y - (H - h), W = w + ov * 2;
    const g = gExtrude(`rf${D.toFixed(2)},${H.toFixed(2)},${W.toFixed(2)},${th}`, [[-D, 0], [0, H], [D, 0], [D, th], [0, H + th * 1.15], [-D, th]], W);
    this.put(g, c, x, y0, z, { ry: Math.PI / 2 });
    const sl = Math.hypot(D, H), a = Math.atan2(H, D), dark = o.rib || c, n = Math.round(W / (o.gap || 0.36));
    if (o.ribs !== false) for (let i = 0; i <= n; i++) { const px = x - W / 2 + i * W / n; for (const sg of [-1, 1]) this.put(gBox(0.12, 0.075, sl), dark, px, y0 + H / 2 + th + 0.015, z + sg * D / 2, { rx: sg * a }); }
    if (o.ribs !== false) { const m = Math.max(2, Math.round(sl / 0.46)), cor = shade(Array.isArray(dark) ? dark[0] : dark, 0.80); for (let j = 0; j < m; j++) { const t = (j + 0.02) / m; for (const sg of [-1, 1]) this.put(gBox(W, 0.002, 0.055), cor, x, y0 + H * t + th + 0.072, z + sg * D * (1 - t), { rx: sg * a }); } } // fiadas de telha
    this.put(gRBox(W + 0.06, 0.16, 0.26, 0.05), o.cap || dark, x, y0 + H + th * 1.1, z);
    return this;
  }
  gable(w, d, h, x, y, z, c) { this.put(gExtrude(`gb${d},${h},${w}`, [[-d / 2, 0], [d / 2, 0], [0, h]], w), c, x, y, z, { ry: Math.PI / 2 }); return this; }
  // escurece a base do modelo (sombra de contato pintada)
  ao(h, amt, y0) { y0 = y0 || 0; for (let i = 0; i < this.pos.length; i += 3) { const k = lerp(amt, 1, smooth(y0, y0 + h, this.pos[i + 1])); this.col[i] *= k; this.col[i + 1] *= k; this.col[i + 2] *= k; } return this; }
  tpl() { return { pos: new Float32Array(this.pos), nor: new Float32Array(this.nor), col: new Float32Array(this.col), aux: new Float32Array(this.aux) }; }
  build() { return tplGeo(this.tpl()); }
}
function tplGeo(t) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(t.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(t.nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(t.col, 3)); g.setAttribute('aux', new THREE.BufferAttribute(t.aux, 2)); return g; }

// ---------- materiais ----------
const PANO = ly => ly < 0 ? -1 : 0; // bandeirinha: presa em cima, solta embaixo
// o vento: pano, folha e labareda balançam aqui. Quem desenha o mesmo modelo de outro jeito (Fixa.marca, em leveza.js) usa este mesmo texto, para as duas imagens caírem no mesmo lugar
const BALANCO = `vec3 wp0=vec3(0.);
      #ifdef USE_INSTANCING
        wp0=(instanceMatrix*vec4(position,1.)).xyz;
      #else
        wp0=(modelMatrix*vec4(position,1.)).xyz;
      #endif
      vWp=wp0;
      if(aux.y>29.&&aux.y<40.){ float h=position.y, a=smoothstep(.1,1.3,h); transformed.x+=(sin(uTime*7.3+h*5.2+aux.y*2.3)*.11+sin(uTime*12.1+h*8.+aux.y)*.05)*a; transformed.y+=(sin(uTime*9.7+aux.y*3.1)*.10+sin(uTime*15.3+aux.y)*.05)*a; } // labareda: a ponta balança e sobe
      if(aux.x<0.){ float ph=wp0.x*1.7+wp0.z*1.1, g2=.7+.3*sin(uTime*.6+wp0.x*.1); transformed.z+=sin(uTime*4.2+ph)*.10*-aux.x*uWind*g2; transformed.x+=sin(uTime*3.1+ph*1.3)*.06*-aux.x*uWind*g2; }
      if(aux.x>0.){ float ph=wp0.x*.55+wp0.z*.4; float gust=.65+.35*sin(uTime*.5+wp0.x*.07);
        transformed.x+=(sin(uTime*1.7+ph)*.055+sin(uTime*3.9+ph*2.3)*.016)*aux.x*uWind*gust; transformed.z+=cos(uTime*1.3+ph)*.03*aux.x*uWind*gust; }`;
function patchMat(m, extra, leaf) {
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, { uTime: U.time, uNight: U.night, uTarde: U.tarde, uWind: U.wind, uRim: U.rim, uEst: U.est, uFoto: U.foto });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
      attribute vec2 aux; uniform float uTime,uWind; varying float vGlow,vFol; varying vec3 vWp;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      vGlow=aux.y; if(aux.y>29.&&aux.y<40.) vGlow=.42+.14*sin(uTime*11.+aux.y*2.1)+.08*sin(uTime*17.3+aux.y*4.7); else if(aux.y>19.) vGlow=1.5+.55*sin(uTime*11.+aux.y*2.1)+.35*sin(uTime*17.3+aux.y*4.7); else if(aux.y>9.) vGlow=-(.5+1.9*step(0.,sin(uTime*2.6+(aux.y-10.)*1.5708))); vFol=step(.02,aux.x);
${BALANCO}`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      uniform float uNight,uTime,uFoto,uTarde; uniform vec3 uRim; uniform vec4 uEst; varying float vGlow,vFol; varying vec3 vWp;
      float hsh3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);} ${ACENDE}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      ${leaf||''}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      float nl=vGlow>.2?acd(vWp.xz,uNight):uNight; float jan=1.-.88*uTarde*step(diffuseColor.r+.04,diffuseColor.b)*step(0.,vGlow); vec3 gcol=mix(diffuseColor.rgb,vec3(1.,.66,.26),nl*step(.3,diffuseColor.b)*.92*step(0.,vGlow)); totalEmissiveRadiance+=gcol*abs(vGlow)*(.10+nl*.85)*jan;`)
      .replace('#include <opaque_fragment>', `
      { float fr=1.-clamp(normal.z,0.,1.); outgoingLight+=diffuseColor.rgb*uRim*step(.72,fr)*max(0.,normal.y)*.16; if(vGlow>.2&&nl>.02&&diffuseColor.b>.3) outgoingLight=mix(outgoingLight,vec3(1.,.60,.19)*(.80+.16*min(vGlow,1.6)),nl*.92*jan); }
      ${extra || ''}
      #include <opaque_fragment>`).replace('#include <dithering_fragment>', leaf ? '#include <dithering_fragment>\n if(vFol>.5) gl_FragColor.a=uFoto>.5?1.:.15;' : '#include <dithering_fragment>');
  };
  return m;
}
// terra arada: sulcos desenhados na grade
const SOLO = k => { const m = PX.liso(new THREE.MeshLambertMaterial({ color: 0xffffff })); m.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vL,vI;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvL=position.xz; vI=(instanceMatrix*vec4(0.,0.,0.,1.)).xz;'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
  varying vec2 vL,vI; float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}`).replace('#include <color_fragment>', `#include <color_fragment>
  { vec2 g=floor((vL+.5)*vec2(16.,11.7)); float r=hs(g+vI*7.); ${k ? `float y=mod(g.y,4.); diffuseColor.rgb*=y<1.?.70:y<2.?1.20:y<3.?1.04:.90; if(r>.93) diffuseColor.rgb*=1.18; else if(r<.09) diffuseColor.rgb*=.80; if(g.x<1.||g.x>14.) diffuseColor.rgb*=.86;` : `diffuseColor.rgb*=r>.90?1.14:r<.10?.84:1.; float b=hs(floor(g/vec2(5.,4.))+vI); if(b>.80&&mod(g.x,5.)<2.&&mod(g.y,4.)<1.) diffuseColor.rgb*=.76;`} }`); }; m.customProgramCacheKey = () => 'solo' + k; return m; };
// copas e arbustos: tufos de folha com luz em cima e sombra embaixo, mais a cor da estação
const COPA = `vec3 fq=vWp*vec3(2.15,2.5,2.15)+vec3(0.,.3,0.), fi=floor(fq), fb=vec3(0.); float f1=9., f2=9.; vec3 fo=vec3(0.);
  for(int i=-1;i<=1;i++) for(int j=-1;j<=1;j++) for(int k=-1;k<=1;k++){ vec3 o=vec3(i,j,k), n=fi+o, h=vec3(hsh3(n+1.3),hsh3(n+17.7),hsh3(n+41.1)); vec3 r=o+.2+h*.6-(fq-fi); float dd=dot(r,r); if(dd<f1){ f2=f1; f1=dd; fo=r; fb=n; } else if(dd<f2) f2=dd; }
  float tz=dot(-fo,normalize(vec3(-.42,.78,.50))), gap=sqrt(f2)-sqrt(f1), fh=hsh3(fb+5.), tom=tz>.26?1.30:tz>-.02?1.06:tz>-.26?.84:.66; if(gap<.07) tom*=.80; bool verde=diffuseColor.g>max(diffuseColor.r,diffuseColor.b); float fl=diffuseColor.g;
  diffuseColor.rgb*=tom; if(tz>.26) diffuseColor.rgb+=verde?vec3(.030,.022,-.006):vec3(.02);
  if(verde&&uEst.x+uEst.y+uEst.z+uEst.w>.01){ vec3 c=diffuseColor.rgb; float bt=step(.80,fh)*step(length(fo+vec3(.0,.16,.10)),.21);
    vec3 pr=mix(c*1.03,fh>.90?vec3(1.,.82,.90):vec3(.93,.44,.64),bt), ve=c*vec3(.92,1.05,.80);
    vec3 ou=(fh<.34?vec3(1.02,.30,.05):fh<.66?vec3(1.10,.50,.07):fh<.90?vec3(1.02,.72,.14):vec3(.70,.62,.16))*(.30+1.25*fl)*tom, iv=c*vec3(1.02,.88,1.38)+(tz>.26?.05:0.);
    diffuseColor.rgb=pr*uEst.x+ve*uEst.y+ou*uEst.z+iv*uEst.w; }`;
const MAT = {
  solo: SOLO(1), chao: SOLO(0),
  std: patchMat(new THREE.MeshLambertMaterial({ vertexColors: true, shadowSide: THREE.FrontSide }), '', `if(vFol>.5){ ${COPA} }`),
  flat: PX.liso(patchMat(new THREE.MeshLambertMaterial({ vertexColors: true }))),
  paint: patchMat(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.32, metalness: 0.12, envMapIntensity: 0.75 })),
};
function mesh(g, mat, cast, recv) { const m = new THREE.Mesh(g, mat || MAT.std); m.castShadow = cast !== false; m.receiveShadow = recv !== false; return m; }

// ---------- cenário fixo, juntado em blocos ----------
const Fila = { L: [], D: [], // D com a marca vale: pintura que faz parte da paisagem (os paredões, a boca da lavra)
  // o próximo passo que falta para este retângulo do vale ficar completo. Quem fotografa o vale (js/mapa.js) monta antes
  acha(x, z, a, b) { let i = this.L.findIndex(q => Math.abs(q[0] - x) < a && Math.abs(q[1] - z) < b); if (i >= 0) return this.L.splice(i, 1)[0][2]; i = this.D.findIndex(f => f.vale); return i >= 0 ? this.D.splice(i, 1)[0] : null; },
  perto(x, z, r) { if (this.L.length) this.L = this.L.filter(q => { if (Math.abs(q[0] - x) > r || Math.abs(q[1] - z) > r) return true; q[2](); return false; }); }, passo(x, z) { if (!this.L.length) { this.um(); return; } this.perto(x, z, 34); let b = -1, bd = 1e9; this.L.forEach((q, i) => { const d = Math.abs(q[0] - x) + Math.abs(q[1] - z); if (d < bd) { bd = d; b = i; } }); if (b >= 0) this.L.splice(b, 1)[0][2](); },
  // D: a próxima peça da fila, ou mais um pedaço da que já começou (G). Quem demora mais que um quadro vem em passos (function*)
  G: null, um(i) { if (!this.G) { const f = i ? this.D.splice(i, 1)[0] : this.D.shift(); if (!f) return; try { const r = f(); if (r && r.next) this.G = r; } catch (e) { } return; } try { if (this.G.next().done) this.G = null; } catch (e) { this.G = null; } },
  // com a pessoa andando, só se o quadro anterior sobrou: gente, um pedacinho por vez, e pose de bicho, carro da rua e vulto de peixe, um a cada quatro quadros. O resto da fila espera uma pausa
  anda() { if (Ritmo.cu > 8) return; const t = performance.now(); if (!this.G) { const D = this.D; let i = D.findIndex(f => f.gente); if (i < 0) { if ((this.n = ((this.n || 0) + 1) % 4) || (i = D.findIndex(f => f.rua)) < 0) return; this.um(i); return; } this.um(i); } while (this.G && performance.now() - t < 1.6) this.um(); },
  // na abertura, quantos couberem em alguns milésimos; durante o jogo, um a cada três quadros, para nenhum quadro atrasar
  tudo(x, z, ms) { const t = performance.now(); while ((this.L.length || this.D.length || this.G) && performance.now() - t < ms) this.passo(x, z); },
  quadro(x, z) { if (Mini.calma()) this.tudo(x, z, mode === 'title' ? 9 : 5); else if (this.L.length) { this.perto(x, z, 34); if (!(this.n = ((this.n || 0) + 1) % 3) && this.L.length) this.passo(x, z); } else this.anda(); } }; // D: peças que só fariam falta depois (carros da rua, gente, poses), adiantadas quando nada se mexe
class Batch {
  constructor(size) { this.size = size || 22; this.ch = {}; }
  add(t, x, y, z, ry, s, tint) {
    const k = Math.floor(x / this.size) + ',' + Math.floor(z / this.size); (this.ch[k] = this.ch[k] || []).push([t, x, y, z, ry || 0, s === undefined ? 1 : s, tint, Parte.k]);
  }
  // lento: o que está longe de quem joga é montado aos poucos, nos quadros seguintes
  finish(scene, cast, mat, lento) { // cada pedaço do mapa vira uma peça só, sem repetir vértice
    const out = [], CH = this.ch, um = k => {
      const L = CH[k]; let n = 0, ni = 0; for (const e of L) { const U = unicos(e[0]); n += U.v.length; ni += U.ix.length; }
      const P = new Float32Array(n * 3), N = new Int8Array(n * 4), C = new Uint16Array(n * 4), A = new Float32Array(n * 2), I = new Uint32Array(ni); let o = 0, q = 0;
      const T = []; for (const [t, x, y, z, ry, s, tint, pk] of L) {
        const c = Math.cos(ry), sn = Math.sin(ry), tr = tint ? tint[0] : 1, tg = tint ? tint[1] : 1, tb = tint ? tint[2] : 1, U = unicos(t), v = U.v, ix = U.ix; if (pk) T.push([pk, q, ix.length]); for (let i = 0; i < ix.length; i++) I[q++] = ix[i] + o;
        for (let u = 0; u < v.length; u++, o++) {
          const i = v[u] * 3, a = t.pos[i] * s, b = t.pos[i + 1] * s, d = t.pos[i + 2] * s, p = o * 3, r = o * 4; P[p] = a * c + d * sn + x; P[p + 1] = b + y; P[p + 2] = -a * sn + d * c + z;
          const na = t.nor[i], nd = t.nor[i + 2]; N[r] = Math.round((na * c + nd * sn) * 127); N[r + 1] = Math.round(t.nor[i + 1] * 127); N[r + 2] = Math.round((-na * sn + nd * c) * 127);
          C[r] = Math.min(65535, t.col[i] * tr * 65535); C[r + 1] = Math.min(65535, t.col[i + 1] * tg * 65535); C[r + 2] = Math.min(65535, t.col[i + 2] * tb * 65535); A[o * 2] = t.aux[v[u] * 2]; A[o * 2 + 1] = t.aux[v[u] * 2 + 1];
        }
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 4, true)); g.setAttribute('color', new THREE.BufferAttribute(C, 4, true)); g.setAttribute('aux', new THREE.BufferAttribute(A, 2)); g.setIndex(new THREE.BufferAttribute(n > 65535 ? I : new Uint16Array(I), 1));
      const m = mesh(g, mat || MAT.std, cast !== false); if (!mat) deFrente(m, T); else for (const [pk, a, c] of T) Parte.trecho(pk, m, a, c); if (T.length && !Parte.ob) Parte.arruma(); m.matrixAutoUpdate = false; if (!lento) { m.userData.k = k; m.userData.L = L; } scene.add(m); out.push(m);
    };
    for (const k in CH) { if (lento) { const [a, b] = k.split(',').map(Number); Fila.L.push([(a + 0.5) * this.size, (b + 0.5) * this.size, () => um(k)]); } else um(k); } this.ch = {}; return out;
  }
}
// vértices iguais de um molde contam uma vez só: v = quais ficam, ix = a ordem dos triângulos (guardado no próprio molde)
function unicos(t) {
  if (t.ux) return t.ux; const n = t.pos.length / 3, bits = a => new Int32Array(a.buffer, a.byteOffset, a.length), p = bits(t.pos), r = bits(t.nor), c = bits(t.col), x = bits(t.aux), T = 1 << Math.ceil(Math.log2(n * 2 + 2)), H = new Int32Array(T).fill(-1), v = [], ix = new Uint32Array(n);
  for (let i = 0; i < n; i++) { const i3 = i * 3, i2 = i * 2; let h = 17; for (let k = 0; k < 3; k++) { h = Math.imul(h ^ p[i3 + k], 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h ^ r[i3 + k], 0xc2b2ae35); h ^= h >>> 15; h = Math.imul(h ^ c[i3 + k], 0x27d4eb2d); h ^= h >>> 14; } let s = (h >>> 0) & (T - 1); for (;;) { const u = H[s]; if (u < 0) { H[s] = v.length; ix[i] = v.length; v.push(i); break; } const j = v[u], j3 = j * 3, j2 = j * 2; if (p[j3] === p[i3] && p[j3 + 1] === p[i3 + 1] && p[j3 + 2] === p[i3 + 2] && r[j3] === r[i3] && r[j3 + 1] === r[i3 + 1] && r[j3 + 2] === r[i3 + 2] && c[j3] === c[i3] && c[j3 + 1] === c[i3 + 1] && c[j3 + 2] === c[i3 + 2] && x[j2] === x[i2] && x[j2 + 1] === x[i2 + 1]) { ix[i] = u; break; } s = (s + 1) & (T - 1); } }
  return t.ux = { v: Uint32Array.from(v), ix };
}

// a câmera nunca gira e o sol vem sempre do lado dela: em tudo o que é fixo, o que fica de costas para os dois nem existe,
// e o que só o sol vê (as laterais) vai para o fim da lista e entra apenas na hora da sombra
function deFrente(m, T) {
  const g = m.geometry, P = g.attributes.position.array, A = g.attributes.aux.array, I = g.index.array, n = I.length / 3, cy = Math.sin(47 * Math.PI / 180), cz = Math.cos(47 * Math.PI / 180), F = new Uint8Array(n); let f = 0, l = 0, pl = 0;
  for (let i = 0; i < n; i++) { const a = I[i * 3] * 3, b = I[i * 3 + 1] * 3, c = I[i * 3 + 2] * 3, ax = P[b] - P[a], ay = P[b + 1] - P[a + 1], az = P[b + 2] - P[a + 2], bx = P[c] - P[a], by = P[c + 1] - P[a + 1], bz = P[c + 2] - P[a + 2], nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx, d = Math.sqrt(nx * nx + ny * ny + nz * nz), k = d ? (ny * cy + nz * cz) / d : -1, q = I[i * 3] * 2, w = A[q] !== 0, y = A[q + 1]; if (y > 49 && y < 79 && !(y > 59 && y < 69)) { F[i] = 3; pl++; } else if (k > (w ? -0.12 : 0.012) && !(y > 59 && y < 69)) { F[i] = 1; f++; } else if (k > -0.62) { F[i] = 2; l++; } } // 60 é o modelo antigo da árvore, que só faz a sombra; de 50 em diante, a placa desenhada (js/arvores.js)
  const J = new I.constructor((f + l) * 3), J3 = pl ? new I.constructor(pl * 3) : null, nv = P.length / 3, U = new Int32Array(nv).fill(-1); let i0 = 0, i1 = f * 3, i2 = 0, u = 0; for (let i = 0; i < n; i++) { const c = F[i]; if (!c) continue; for (let k = 0; k < 3; k++) { const q = I[i * 3 + k]; if (U[q] < 0) U[q] = u++; if (c === 1) J[i0++] = U[q]; else if (c === 2) J[i1++] = U[q]; else J3[i2++] = U[q]; } }
  if (u < nv) for (const k in g.attributes) { const a = g.attributes[k], s = a.itemSize, src = a.array, dst = new src.constructor(u * s); for (let i = 0; i < nv; i++) if (U[i] >= 0) for (let q = 0; q < s; q++) dst[U[i] * s + q] = src[i * s + q]; g.setAttribute(k, new THREE.BufferAttribute(dst, s, a.normalized)); }
  g.setIndex(new THREE.BufferAttribute(u > 65535 || J.BYTES_PER_ELEMENT === 2 ? J : new Uint16Array(J), 1)); g.computeBoundingSphere(); if (l) { const r = m.userData.dr = { v: f * 3, t: Infinity }; g.setDrawRange(0, r.v); m.onBeforeShadow = () => { g.drawRange.count = r.t; }; m.onAfterShadow = () => { g.drawRange.count = r.v; }; }
  if (f > 900) Fixa.marca(m, g);
  g.pl = 0; let mp = null; if (pl) { // as placas das árvores ficam em uma peça à parte, com o material delas. Assim o resto do mapa não tem nenhum ponto que some no meio do desenho, e a placa de vídeo pula tudo o que está tapado
    const h = new THREE.BufferGeometry(); for (const k in g.attributes) h.setAttribute(k, g.attributes[k]); h.setIndex(new THREE.BufferAttribute(u > 65535 || J3.BYTES_PER_ELEMENT === 2 ? J3 : new Uint16Array(J3), 1)); h.boundingSphere = g.boundingSphere.clone(); h.boundingSphere.radius += 6; h.pl = 1; mp = mesh(h, MAT.arv, false); mp.matrixAutoUpdate = false; mp.userData.arv = 1; m.add(mp); g.addEventListener('dispose', () => h.dispose()); }
  if (T && T.length) { let i = 0, a = 0, b = 0, c3 = 0; const at = k => { for (; i < k; i++) if (F[i] === 1) a++; else if (F[i] === 2) b++; else if (F[i] === 3) c3++; }; for (const [k, i0, c] of T) { at(i0 / 3); const x = a, y = b, z = c3; at((i0 + c) / 3); if (c3 > z) Parte.trecho(k, mp, z * 3, (c3 - z) * 3); if (a > x) Parte.trecho(k, m, x * 3, (a - x) * 3, f * 3); if (b > y) Parte.trecho(k, m, (f + y) * 3, (b - y) * 3, f * 3); } } // onde foi parar cada pedaço que pode sumir
  return m;
}

// ---------- textos em placas ----------
function textTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
// F10 = letra de 10 px, F5 = letra miúda de 5 px (as duas caem certinho na grade)
const F10 = '18.6667px VD', F5 = '8px VDm', _tc = document.createElement('canvas');
function pxW(str, f) { const x = _tc.getContext('2d', { willReadFrequently: true }); x.font = f; return Math.ceil(x.measureText(str).width); }
function pxText(c, str, x, y, col, f, al) { // y = linha de base; sem borrar as bordas
  const w = pxW(str, f) + 4, h = f === F5 ? 12 : 24, b = f === F5 ? 8 : 16; _tc.width = w; _tc.height = h; const t = _tc.getContext('2d', { willReadFrequently: true }); t.font = f; t.textBaseline = 'alphabetic'; t.fillStyle = '#000'; t.fillText(str, 1, b); const D = t.getImageData(0, 0, w, h), d = D.data; _col.set(col); const k = _col.getHex(); for (let i = 0; i < d.length; i += 4) { const on = d[i + 3] > 110; d[i] = k >> 16; d[i + 1] = k >> 8 & 255; d[i + 2] = k & 255; d[i + 3] = on ? 255 : 0; } t.putImageData(D, 0, 0); c.drawImage(_tc, Math.round(x - (al === 'l' ? 0 : (w - 4) / 2)) - 1, y - b); return w - 4;
}
function pxFit(str, max) { return pxW(str, F10) <= max ? F10 : F5; }
function pxPlate(c, W, H, bg, edge, hi, lo) { c.fillStyle = edge; c.fillRect(1, 0, W - 2, H); c.fillRect(0, 1, W, H - 2); c.fillStyle = bg; c.fillRect(1, 1, W - 2, H - 2); if (hi) { c.fillStyle = hi; c.fillRect(1, 1, W - 2, 1); } if (lo) { c.fillStyle = lo; c.fillRect(1, H - 2, W - 2, 1); } }
// placa com W×H pixels exatos na tela. lean = quanto ela é inclinada para trás
function signMesh(W, H, draw, lean) {
  const t = textTex(W, H, draw); t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; t.anisotropy = 1; const m = new THREE.Mesh(new THREE.PlaneGeometry(W / PX.ppu, H / PX.ppu / Math.cos(PX.tilt - (lean || 0))), PX.liso(new THREE.MeshLambertMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: 0.16, alphaTest: 0.5 }))); m.receiveShadow = true; m.userData.px = [W, H]; return m;
}
// encaixa a placa na grade movendo o objeto "mv" (ela mesma ou o grupo que a segura)
function pinSign(m, mv) { m.updateWorldMatrix(true, false); const p = m.geometry.parameters, v = m.localToWorld(new THREE.Vector3(-p.width / 2, -p.height / 2, 0)), o = v.clone(); PX.snap(v); (mv || m).position.add(v.sub(o)); }
// figura solta (balão, seta, mira) com tamanho exato em pixels
function pxSprite(W, H, draw, order) { const t = textTex(W, H, draw); t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true })); s.scale.set(W / PX.ppu, H / PX.ppu, 1); s.renderOrder = order || 6; return s; }
function pxGrid(c, R, pal, x, y) { R.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const k = pal[r[i]]; if (k) { c.fillStyle = k; c.fillRect((x || 0) + i, (y || 0) + j, 1, 1); } } }); }
