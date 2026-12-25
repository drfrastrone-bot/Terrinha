'use strict';
// ============================================================
// museu.js — o Museu do Vale por dentro: o saguão com a escadaria e as passagens para as alas
// Cada ala é um lugar de Dentro com "mae: 'museu'": a porta dela volta para o saguão, e não para a rua.
// As alas ficam em js/alas.js; os fósseis, em js/fosseis.js; quem trabalha e quem visita, em js/musgente.js.
// ============================================================
const Mus = {
  // passagens do saguão: lugar, onde fica o arco, nome, cor da luz que sai dele, ícone
  ALAS: [['mu_tempo', 2.9, 'Salão do Tempo', 0xffb45a, 'osso'], ['mu_aguas', 7.5, 'Ala das Águas', 0x4ab8ff, 'peixe'], ['mu_jardim', 19.5, 'Jardim das Borboletas', 0x8aff7a, 'borbo'], ['mu_pedras', 24.1, 'Sala das Pedras', 0xb47aff, 'gema']],
  fx: [], // o que se mexe: cada um é uma função (segundos desde a última vez, tempo da sala)
  dentro: () => !!Dentro.on && /^mu/.test(Dentro.on),
  // ---------- telas pintadas ----------
  tela(W, H, f) { const t = textTex(W, H, f); t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; t.anisotropy = 1; return t; },
  // um recorte: a máscara diz onde a tinta pega
  recorte(W, H, masc, f) { const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); masc(x); x.globalCompositeOperation = 'source-atop'; f(x); return c; },
  // vão em arco, linha por linha, sem borrar: centro, base, largura e altura
  vao(c, cor, cx, yb, w, h) { const r = w / 2; c.fillStyle = cor; for (let j = 0; j < h; j++) { const u = h - j, a = u > h - r ? Math.sqrt(Math.max(0, r * r - Math.pow(u - (h - r), 2))) : r; const k = Math.round(a); if (k > 0) c.fillRect(cx - k, yb - h + j, k * 2, 1); } },
  // figura em pé com luz própria (não escurece com a sala); o.t deixa ver através
  quadro(W, H, f, o) {
    o = o || {}; const n = o.n || 1, t = f.isTexture ? f : this.tela(W * n, H, (c, w, h) => { if (n === 1) f(c, W, H, 0); else for (let i = 0; i < n; i++) { c.save(); c.translate(i * W, 0); f(c, W, H, i); c.restore(); } });
    if (n > 1) t.repeat.x = 1 / n; const m = new THREE.Mesh(new THREE.PlaneGeometry(W / PX.ppu, H / PX.ppu / PX.cos), this.aceso(new THREE.MeshBasicMaterial({ map: t, alphaTest: o.t ? 0 : 0.5, transparent: !!o.t, depthWrite: !o.t, side: o.dois ? THREE.DoubleSide : THREE.FrontSide }), o.ref ? 0.3 : 0.02));
    if (o.cor) m.material.color.set(o.cor); m.userData.px = [W, H]; m.userData.n = n; return m;
  },
  aceso(m, al) { al = al || 0.02; const tr = m.transparent; if (tr) { m.blending = THREE.CustomBlending; m.blendSrc = THREE.SrcAlphaFactor; m.blendDst = THREE.OneMinusSrcAlphaFactor; m.blendSrcAlpha = THREE.ZeroFactor; m.blendDstAlpha = THREE.OneFactor; } else { m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor.a=' + al.toFixed(2) + ';'); }; m.customProgramCacheKey = () => 'mu_aceso' + al; } return m; },
  quadroN(m, i) { m.material.map.offset.x = (i % m.userData.n) / m.userData.n; },
  poe(o, x, y, z) { o.position.set(x, y, z); Dentro.g.add(o); return o; },
  // um modelo no lugar: o.ry gira, o.s aumenta, o.b = [meia largura, meia fundura] barra a passagem
  bota(n, x, y, z, o) { o = o || {}; const m = mesh(geo(n), MAT.std, !o.leve); m.position.set(x, y, z); if (o.ry) m.rotation.y = o.ry; if (o.s) m.scale.setScalar(o.s); Dentro.g.add(m); if (o.b) Dentro.bate(x, z, o.b[0], o.b[1]); return m; },
  junta(B) { for (const m of B.finish(Dentro.g, true)) m.userData.junto = 1; },
  // plaquinha inclinada, em pé ou em cima da mureta: mostra a peça (ou um ponto de interrogação)
  placa(x, y, z, k, W, H, f) { const t = Museu.tem(k), m = signMesh(W, H, (c, w, h) => { pxPlate(c, w, h, t ? '#fff8e4' : '#cdbfa4', '#5b3a1a', t ? '#ffe9b0' : '#d8ccb0', '#c79a3a'); if (t) f(c, w, h); else pxText(c, '?', w / 2, h / 2 + 4, '#8f7c5c', F5); }, 0.8); m.rotation.x = -0.8; return this.poe(m, x, y, z); },
  // ---------- luzes coloridas: [x, z, meia largura, meia fundura, cor, força, jeito, altura] ----------
  // jeito 0 poça no chão · 1 luz que sai de uma porta · 2 facho em pé, do teto até o chão · 3 cortina de luz dentro da água · 4 poça na parede
  luzes(L, f) {
    if (!L.length) return null; if (!this.luzM) this.luzM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, premultipliedAlpha: true, uniforms: { uTime: U.time }, polygonOffset: true, polygonOffsetFactor: -12, polygonOffsetUnits: -24,
      vertexShader: 'attribute vec4 aC; attribute float aK; varying vec2 vU; varying vec4 vC; varying float vK; void main(){ vU=uv; vC=aC; vK=aK; gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.); }',
      fragmentShader: `varying vec2 vU; varying vec4 vC; varying float vK; uniform float uTime; float h1(float p){ return fract(sin(p*127.1)*43758.5453); } float n1(float p){ float i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(h1(i),h1(i+1.),f); }
        void main(){ vec2 u=vU*2.-1.; float d; if(vK<.5||vK>3.5){ d=max(0.,1.-length(u)); d=d*d*(3.-2.*d); }
          else if(vK<1.5){ float v=vU.y, w=mix(1.,.5,v); d=smoothstep(w,w*.5,abs(u.x))*v*v; }
          else if(vK<2.5){ float v=vU.y, w=mix(1.,.13,v); d=smoothstep(w,w*.3,abs(u.x))*mix(.3,1.,v*v)*smoothstep(0.,.10,v); }
          else { float x=u.x*vC.a*9., v=vU.y; d=smoothstep(.45,.95,n1(x+v*1.6+uTime*.25)*.6+n1(x*2.3+v*2.-uTime*.33+9.)*.4)*v; gl_FragColor=vec4(vC.rgb*d*.42,0.); return; }
          gl_FragColor=vec4(vC.rgb*d*vC.a,0.); }` });
    const g = new THREE.PlaneGeometry(2, 2), n = L.length, C = new Float32Array(n * 4), K = new Float32Array(n), m = new THREE.InstancedMesh(g, this.luzM, n), o = new THREE.Object3D(); L.forEach((l, i) => { const k = l[6] || 0; _ca.set(l[4]); C.set([_ca.r, _ca.g, _ca.b, l[5] === undefined ? 0.4 : l[5]], i * 4); K[i] = k; o.rotation.set(0, 0, 0); if (k === 2 || k === 3 || k === 4) { const h = l[7] || 6; o.position.set(l[0], (l[8] || 0) + h / 2, l[1]); o.scale.set(l[2], h / 2, 1); } else { o.position.set(l[0], 0.045, l[1]); o.rotation.x = -Math.PI / 2; o.scale.set(l[2], l[3], 1); } o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
    g.setAttribute('aC', new THREE.InstancedBufferAttribute(C, 4)); g.setAttribute('aK', new THREE.InstancedBufferAttribute(K, 1)); m.frustumCulled = false; m.renderOrder = 3; m.userData.muda = q => { L.forEach((l, i) => { C[i * 4 + 3] = (l[5] === undefined ? 0.4 : l[5]) * q; }); g.attributes.aC.needsUpdate = true; }; m.userData.vivo = 1; Dentro.g.add(m); return m;
  },
  // rede de luz que a água joga no chão e nas paredes, em pixels
  tremula(x, z, w, d, cor, f, pe) {
    const M = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, premultipliedAlpha: true, polygonOffset: true, polygonOffsetFactor: -10, polygonOffsetUnits: -20, uniforms: { uTime: U.time, uC: { value: new THREE.Color(cor) }, uF: { value: f || 0.3 }, uT: { value: new THREE.Vector2(w * PX.ppu, pe ? d * PX.ppu * PX.cos : d * PX.ppu * PX.sin) } }, vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `varying vec2 vU; uniform float uTime,uF; uniform vec3 uC; uniform vec2 uT; vec2 h2(vec2 p){ return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453); }
        float ce(vec2 p,float t){ vec2 i=floor(p),f=fract(p); float a=9.,b=9.; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 g=vec2(float(x),float(y)),o=h2(i+g); o=.5+.42*sin(t+6.2831*o); float d=length(g+o-f); if(d<a){ b=a; a=d; } else if(d<b) b=d; } return b-a; }
        void main(){ vec2 q=floor(vU*uT); float e=ce(q*vec2(.052,.074)+vec2(uTime*.05,0.),uTime*.55), k=1.-smoothstep(.03,.15,e); vec2 m=min(vU,1.-vU)*uT; k*=smoothstep(0.,14.,min(m.x,m.y)); gl_FragColor=vec4(uC*k*uF,0.); }` });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), M); if (pe) m.position.set(x + w / 2, d / 2, z); else { m.rotation.x = -Math.PI / 2; m.position.set(x + w / 2, 0.05, z + d / 2); } m.renderOrder = 3; m.userData.vivo = 1; Dentro.g.add(m); return m;
  },
  // ---------- andar entre as salas ----------
  entra(id) { const f = { mu_tempo: () => Mus.abriuTempo(), mu_pedras: () => Pedras.abriu() }[id]; if (f && !f()) { this.fechada(id); return; } Dentro.passa(id); },
  abriuTempo: () => true, fechada(id) { toast(id === 'mu_pedras' ? 'A Sala das Pedras abre quando a primeira pedra bonita sair da lavra.' : 'Esta ala ainda está fechada.'); },
  // volta para o saguão, na frente do arco por onde a pessoa entrou
  volta(id) { const a = this.ALAS.find(q => q[0] === (id || Dentro.on)); Dentro.passa('museu', a ? a[1] : 13.5, a ? 1.35 : 11, 0); },
  porta(D, x, z) { D.porta = [x, z]; const g = new Geo(); g.b(2.3, 0.03, 0.8, 0, 0, 0, 0xc79a3a, { r: 0 }); g.b(2.14, 0.035, 0.66, 0, 0, 0, 0x7a2f3a, { r: 0 }); for (let i = 0; i < 5; i++) g.b(0.2, 0.04, 0.2, -0.8 + i * 0.4, 0, 0, 0xe0b85a, { r: 0, ry: Math.PI / 4 }); const m = mesh(g.build(), MAT.std, false); m.position.set(x, 0.01, z - 0.35); D.g.add(m); D.pts.push({ x, z: z - 0.1, hx: 0.9, hz: 0.2, t: D.def.mae ? 'Saguão' : 'Sair', ic: 'sair', f: () => D.def.mae ? Mus.volta() : D.sai(), alt: 0.2 }); },
  // câmera das salas altas: quem chega perto da parede vê a parede inteira
  // a sala inteira cabe na altura da tela, da porta até o alto da parede, sem a gente ficar pequena demais
  zoom() { const D = Dentro, b = PX.base, s = clamp(Math.round(PX.dh / (D.H + D.D * PX.ppu * PX.sin)), Math.ceil(b * 0.6), b); return b / s; },
  cam(hx, hz) { const D = Dentro, m = PX.wide() / 2 - 0.7, h = gHalf(), sobe = (D.H + 3) / PX.ppu / PX.sin, t = D.D + 0.9; const cx = D.W < m * 2 ? D.X + D.W / 2 : clamp(P.x, D.X + m, D.X + D.W - m + (D.on === 'mu_tempo' ? 3.4 : 0)), a = h - sobe, b = t - h; return [cx + (hx || 0), (a > b ? (a + b) / 2 : clamp(P.z - 1.1 + (hz || 0), a, b)) + (D.on === 'museu' && sheetOn && Balcao.perto() && $('sheet-b').className.indexOf('fala') >= 0 ? 4.6 : 0)]; }, // conversando no balcão, a sala sobe para a caixa de fala não cobrir ninguém
  // luz das salas: q = { sol, ceu, chao, forca, noite } — noite 0 (igual de dia) a 1 (escurece com a hora)
  luz(q) { const n = U.night.value * (q.noite === undefined ? 1 : q.noite); fogCol.set(q.fora || 0x1a1420); sun.color.set(q.sol || 0xfff0d8).lerp(_ca.set(0xa9bcff), n * 0.8); sun.intensity = (q.forca || 2.2) * (1 - n * 0.52); hemi.color.set(q.ceu || 0xfff6e8).lerp(_ca.set(0x8fa2e8), n * 0.8); hemi.groundColor.set(q.chao || 0xb09a80).lerp(_ca.set(0x4a4a72), n * 0.7); hemi.intensity = (q.amb || 1.5) * (1 - n * 0.34); U.rim.value.set(q.rim || 0xffe9c8); U.nevoa.value = 0; sun.position.copy(sun.target.position).add(_sz.set(-13, 34, 24)); sun.target.updateMatrixWorld(); },
};
IC.osso = icPx(['.xx......xx.', 'xxxx....xxxx', 'xxxxx..xxxxx', '.xxxxxxxxxx.', '..xxxxxxxx..', '....xxxx....', '..xxxxxxxx..', '.xxxxxxxxxx.', 'xxxxx..xxxxx', 'xxxx....xxxx', '.xx......xx.', '............']);

// ---------- peças do saguão ----------
model('mu_coluna', g => { const A = [0xd8c9a8, 0xfff8e8]; g.b(0.9, 0.18, 0.62, 0, 0, 0, [0xb8a888, 0xe0d2b4], { r: 0.02 }); g.b(0.78, 0.2, 0.54, 0, 0.18, 0, A, { r: 0.03 }); g.c(0.27, 0.3, 5.3, 0, 0.38, 0, A, { seg: 14 }); for (const x of [-0.14, 0, 0.14]) g.b(0.035, 5.1, 0.04, x, 0.46, 0.285 - Math.abs(x) * 0.28, 0xcbbb98, { r: 0 }); g.c(0.36, 0.28, 0.16, 0, 5.66, 0, PAL.gold, { seg: 14 }); g.b(0.86, 0.2, 0.6, 0, 5.82, 0, A, { r: 0.03 }); g.b(0.98, 0.16, 0.68, 0, 6.02, 0, [0xe8dcc0, 0xfffaf0], { r: 0.02 }); for (const s of [-1, 1]) g.c(0.13, 0.13, 0.62, s * 0.3, 5.78, 0, PAL.gold, { axis: 'z', seg: 10 }); });
model('mu_escada', g => { // patamar e escadaria, com a frente virada para a entrada
  const M = [0xcdbd9c, 0xf2e6cc], N = [0xb7a583, 0xd9c9a8], h = 1.6, z1 = 2.2, z2 = 4.6; g.b(6.6, h - 0.12, z1, 0, 0, z1 / 2, [0x8c4a34, 0xb4654a], { r: 0 }); g.b(6.8, 0.14, z1 + 0.12, 0, h - 0.12, z1 / 2 + 0.02, [0xe6d8b8, 0xfff6e2], { r: 0.02 });
  for (const s of [-1, 1]) for (const x of [2.05, 2.85]) { g.b(0.58, 0.78, 0.04, s * x, 0.38, z1 + 0.01, 0xd9a24e, { r: 0 }); g.b(0.46, 0.66, 0.05, s * x, 0.44, z1 + 0.015, 0x9a5038, { r: 0 }); }
  for (let i = 0; i < 8; i++) { const y = h * (8 - i) / 9 - 0.02, z = z1 + (i + 0.5) * (z2 - z1) / 8; g.b(3.2, y, 0.31, 0, 0, z, i % 2 ? M : N, { r: 0 }); g.b(3.24, 0.05, 0.33, 0, y - 0.03, z + 0.01, 0xfff6e2, { r: 0 }); g.b(1.7, 0.03, 0.34, 0, y + 0.012, z + 0.01, 0xa8323a, { r: 0 }); g.b(1.7, y - 0.02, 0.03, 0, 0.02, z + 0.165, 0x8f2832, { r: 0 }); for (const s of [-1, 1]) g.b(0.08, 0.035, 0.35, s * 0.84, y + 0.013, z + 0.01, PAL.gold, { r: 0 }); }
  g.b(6.2, 0.02, 1.5, 0, h + 0.015, 1.25, 0xa8323a, { r: 0 }); g.b(6.0, 0.024, 1.34, 0, h + 0.015, 1.25, 0xb8424a, { r: 0 });
  // corrimão: mármore com balaústres, bolas de luz nas pontas
  const pil = (x, z, y0, b) => { g.b(0.36, 0.86, 0.36, x, y0, z, M, { r: 0.02 }); g.b(0.46, 0.1, 0.46, x, y0 + 0.86, z, 0xfff6e2, { r: 0.01 }); if (b) { g.c(0.06, 0.08, 0.12, x, y0 + 0.96, z, PAL.gold, { seg: 10 }); g.s(0.21, x, y0 + 1.26, z, [0xffe6a8, 0xfffbe8], { det: 2, glow: 1.4 }); } };
  for (const s of [-1, 1]) { pil(s * 1.78, z2 - 0.1, 0, 1); pil(s * 1.78, z1, h, 1); pil(s * 3.22, z1, h, 0); g.b(1.2, 0.09, 0.2, s * 2.5, h + 0.72, z1, 0xfff6e2, { r: 0.02 }); for (let i = 0; i < 4; i++) g.c(0.055, 0.075, 0.68, s * (2.1 + i * 0.27), h + 0.02, z1, M, { seg: 8 }); g.push(s * 1.78, 0, 0); for (let i = 1; i < 7; i++) { const t = i / 7, z = lerp(z2 - 0.1, z1, t), y = h * t; g.c(0.05, 0.07, 0.62, 0, y + 0.06, z, M, { seg: 8 }); g.b(0.2, 0.1, 0.4, 0, y + 0.68, z, 0xfff6e2, { r: 0.02 }); } g.b(0.2, h * 0.5, 2, 0, 0, z1 + 0.7, N, { r: 0 }); g.b(0.2, h * 0.3, 1, 0, 0, z2 - 0.7, N, { r: 0 }); g.pop(); g.b(0.2, 0.09, z1 - 0.2, s * 3.22, h + 0.72, z1 / 2, 0xfff6e2, { r: 0.02 }); for (let i = 0; i < 5; i++) g.c(0.055, 0.075, 0.68, s * 3.22, h + 0.02, 0.3 + i * 0.38, M, { seg: 8 }); }
});
model('mu_balcao', g => { // onde a Helena recebe as peças
  const T = [0x7a3f2c, 0xa85c40]; g.b(3.6, 0.1, 0.94, 0, 0, 0, 0x5a2f22, { r: 0.02 }); g.b(3.5, 0.72, 0.8, 0, 0.1, 0, T, { r: 0.03 }); for (const s of [-1, 1]) { g.c(0.46, 0.46, 0.72, s * 1.72, 0.1, -0.04, T, { seg: 14 }); g.c(0.54, 0.54, 0.1, s * 1.72, 0.82, -0.04, [0xe6d8b8, 0xfffaf0], { seg: 16 }); } g.b(3.56, 0.1, 0.96, 0, 0.82, 0, [0xe6d8b8, 0xfffaf0], { r: 0.02 });
  for (let i = 0; i < 5; i++) { const x = -1.36 + i * 0.68; g.b(0.54, 0.5, 0.03, x, 0.2, 0.41, PAL.gold, { r: 0 }); g.b(0.44, 0.4, 0.04, x, 0.25, 0.415, 0x8c4a34, { r: 0 }); } for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; g.s(0.085, Math.sin(a) * 0.1, 0.45 + Math.cos(a) * 0.1, 0.45, 0xffd23f, { det: 1 }); } g.s(0.06, 0, 0.45, 0.5, 0xe8842a, { det: 1 });
  g.c(0.1, 0.12, 0.05, -0.62, 0.92, 0.18, PAL.wood, { seg: 10 }); g.c(0.02, 0.11, 0.09, -0.62, 0.97, 0.18, PAL.gold, { seg: 12 }); g.s(0.03, -0.62, 1.07, 0.18, 0xffe9a0, { det: 1 }); // sineta
  g.b(0.52, 0.05, 0.36, 0.5, 0.92, 0.1, 0x7a2f3a, { r: 0 }); g.b(0.48, 0.04, 0.32, 0.5, 0.96, 0.1, 0xfff6dc, { r: 0 }); g.b(0.02, 0.05, 0.32, 0.5, 0.965, 0.1, 0xc8b890, { r: 0 }); // livro aberto
  g.c(0.12, 0.14, 0.04, 1.5, 0.92, -0.02, PAL.gold, { seg: 12 }); g.b(0.05, 0.34, 0.05, 1.5, 0.95, -0.06, PAL.gold, { r: 0 }); g.b(0.44, 0.13, 0.2, 1.5, 1.26, 0.02, [0x3fae7a, 0x1f7a50], { r: 0.05 }); g.b(0.36, 0.03, 0.14, 1.5, 1.24, 0.03, 0xfff0b0, { r: 0, glow: 1.6 }); // abajur
  g.c(0.1, 0.08, 0.16, -1.6, 0.92, 0, [0x2f6f8f, 0x4f9ac0], { seg: 10 }); for (const [x, y, z, k] of [[0, 0.34, 0, 0xffd23f], [-0.12, 0.26, 0.05, 0xf0629a], [0.12, 0.28, 0.03, 0xffffff]]) { g.b(0.03, 0.2, 0.03, -1.6 + x * 0.6, 1.04, z, 0x4a8a3a, { r: 0 }); g.s(0.085, -1.6 + x, 0.92 + y, z, k, { det: 1 }); }
});
model('mu_vaso', g => { g.c(0.44, 0.32, 0.56, 0, 0, 0, [0x1f5f6a, 0x3f93a0], { seg: 14 }); g.c(0.48, 0.48, 0.09, 0, 0.52, 0, PAL.gold, { seg: 14 }); g.c(0.4, 0.4, 0.04, 0, 0.58, 0, 0x4a3020, { seg: 12 }); g.c(0.07, 0.1, 1.1, 0, 0.6, 0, [0x7a5a34, 0xa88250], { seg: 8 }); for (let i = 0; i < 11; i++) folha(g, 0, 1.62 + (i % 3) * 0.1, 0, i * 0.571 * 2, 0.95 + (i % 2) * 0.16, 0.17, -0.55 + (i % 3) * 0.42, [0x2f7a3a, 0x86cc58]); });
model('mu_banco', g => { g.b(2.2, 0.16, 0.7, 0, 0.36, 0, [0x9a2f3a, 0xc84a52], { r: 0.05, seg: 2 }); g.b(2.24, 0.06, 0.74, 0, 0.32, 0, PAL.gold, { r: 0.01 }); for (const x of [-0.92, 0.92]) for (const z of [-0.24, 0.24]) g.c(0.05, 0.035, 0.32, x, 0, z, PAL.woodD, { seg: 8 }); for (const x of [-0.6, 0, 0.6]) g.s(0.04, x, 0.53, 0, 0xffd27a, { det: 1 }); });
model('mu_lampada', g => { g.b(0.1, 0.34, 0.1, 0, 0, 0.02, PAL.gold, { r: 0.01 }); g.b(0.3, 0.06, 0.24, 0, 0.3, 0.1, PAL.gold, { r: 0 }); g.s(0.16, 0, 0.5, 0.14, [0xffe0a0, 0xfffbe8], { det: 2, glow: 1.5 }); });
model('mu_cordao', g => { for (const x of [-0.8, 0.8]) { g.c(0.15, 0.17, 0.05, x, 0, 0, PAL.gold, { seg: 10 }); g.c(0.035, 0.035, 0.74, x, 0.04, 0, PAL.gold, { seg: 7 }); g.s(0.075, x, 0.82, 0, 0xffe9a0, { det: 1 }); } for (let i = 0; i < 7; i++) { const t = (i + 0.5) / 7; g.b(0.24, 0.08, 0.08, lerp(-0.8, 0.8, t), 0.68 - Math.sin(t * Math.PI) * 0.24, 0, 0xb8323c, { r: 0.02 }); } });
model('mu_atril', g => { g.b(0.6, 0.08, 0.46, 0, 0, 0, PAL.woodD, { r: 0.02 }); g.c(0.07, 0.1, 0.7, 0, 0.08, 0, [PAL.woodD, PAL.wood], { seg: 10 }); g.push(0, 0.78, 0, 0, 1, 0.42); g.b(0.92, 0.06, 0.62, 0, 0, 0, [PAL.wood, PAL.woodL], { r: 0.01 }); for (const s of [-1, 1]) { g.b(0.4, 0.05, 0.52, s * 0.21, 0.06, 0, 0xfffaf0, { r: 0 }); for (let i = 0; i < 4; i++) g.b(0.28, 0.01, 0.03, s * 0.21, 0.108, -0.16 + i * 0.1, 0xc8b08a, { r: 0 }); } g.b(0.92, 0.09, 0.05, 0, 0.03, 0.32, PAL.woodL, { r: 0 }); g.pop(); });
model('mu_maquete', g => { // o vale em miniatura, na mesa
  g.b(3.4, 0.5, 2.2, 0, 0, 0, [0x6b3f26, 0x96603a], { r: 0.03 }); g.b(3.56, 0.1, 2.36, 0, 0.5, 0, PAL.gold, { r: 0.01 }); g.b(3.36, 0.1, 2.16, 0, 0.54, 0, [0x5a9a3e, 0x8ccf5a], { r: 0 }); const y = 0.64; g.b(0.34, 0.02, 2.16, 0.45, y, 0, 0x4aa8e0, { r: 0 }); g.b(3.36, 0.022, 0.18, 0, y, 0.35, 0xd8b078, { r: 0 }); g.b(0.5, 0.05, 0.24, 0.45, y + 0.02, 0.35, 0xa8743f, { r: 0 });
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) g.b(0.24, 0.05, 0.2, -1.4 + i * 0.3, y, -0.6 + j * 0.28, [0x9a6236, i % 2 ? 0xe8c03a : 0x5fae3a], { r: 0 }); g.b(0.3, 0.2, 0.24, -0.7, y, 0.75, 0xfff0d8, { r: 0 }); g.gable(0.32, 0.3, 0.14, -0.7, y + 0.2, 0.75, 0xd05a3a); g.b(0.3, 0.26, 0.3, -1.3, y, 0.72, 0xc83a2e, { r: 0 }); g.gable(0.32, 0.36, 0.16, -1.3, y + 0.26, 0.72, 0x5a3a2a);
  for (const [x, z, h, c] of [[0.95, -0.1, 0.34, 0xe8c08a], [1.25, -0.1, 0.26, 0x9ac0d8], [1.52, -0.12, 0.4, 0xd88a6a], [0.95, 0.75, 0.24, 0xa8d08a], [1.3, 0.8, 0.32, 0xf0d070]]) { g.b(0.24, h, 0.22, x, y, z, [shade(c, 0.85), c], { r: 0 }); g.b(0.27, 0.05, 0.25, x, y + h, z, 0xfffaf0, { r: 0 }); } for (const [x, z, k] of [[-0.2, -0.8, 0xf0c03a], [-0.1, 0.85, 0x3f9a3f], [-1.55, 0.2, 0x3f9a3f], [0.95, -0.8, 0xc080d8], [1.5, -0.7, 0x3f9a3f], [1.55, 0.35, 0xf0a0c0], [-0.45, -0.2, 0x3f9a3f]]) { g.c(0.025, 0.03, 0.12, x, y, z, PAL.woodD, { seg: 6 }); g.s(0.11, x, y + 0.2, z, [shade(k, 0.8), k], { det: 1 }); }
});
// cantinho do café: balcão com garrafa térmica, bolo e xícaras, mesinha redonda e cadeira
model('mu_cafe', g => { g.b(2.3, 0.78, 0.66, 0, 0, 0, [0x3f6f5a, 0x5a9a7c], { r: 0.02 }); for (let i = 0; i < 6; i++) g.b(0.05, 0.64, 0.02, -0.95 + i * 0.38, 0.06, 0.335, 0x33604c, { r: 0 }); g.b(2.44, 0.09, 0.8, 0, 0.78, 0, [PAL.wood, PAL.woodL], { r: 0.02 }); g.c(0.15, 0.17, 0.44, -0.78, 0.87, 0, [0xb0302a, 0xe05a44], { seg: 14 }); g.c(0.1, 0.13, 0.12, -0.78, 1.31, 0, 0x33333c, { seg: 12 }); g.b(0.12, 0.05, 0.08, -0.62, 1.2, 0, 0x33333c, { r: 0 }); g.c(0.32, 0.26, 0.05, 0.02, 0.87, 0, 0xfffaf0, { seg: 16 }); g.c(0.24, 0.24, 0.17, 0.02, 0.92, 0, [0xc8843a, 0xf0c070], { seg: 16 }); g.c(0.25, 0.25, 0.04, 0.02, 1.08, 0, 0xfff3dc, { seg: 16 }); for (const [x, z] of [[0.55, 0.12], [0.76, -0.08], [0.95, 0.12]]) { g.c(0.12, 0.1, 0.02, x, 0.87, z, 0xffffff, { seg: 12 }); g.c(0.075, 0.055, 0.1, x, 0.89, z, 0xffffff, { seg: 12 }); g.c(0.055, 0.055, 0.01, x, 0.985, z, 0x4a2a18, { seg: 10 }); } });
model('mu_mesinha', g => { g.c(0.3, 0.34, 0.05, 0, 0, 0, PAL.metalD, { seg: 14 }); g.c(0.05, 0.05, 0.6, 0, 0.04, 0, PAL.metalD, { seg: 8 }); g.c(0.56, 0.52, 0.07, 0, 0.62, 0, [0xe6d8b8, 0xfffaf0], { seg: 18 }); g.c(0.07, 0.055, 0.1, 0.2, 0.69, 0.14, 0xffffff, { seg: 10 }); g.c(0.05, 0.05, 0.01, 0.2, 0.785, 0.14, 0x4a2a18, { seg: 8 }); });
model('mu_cadeira', g => { g.b(0.5, 0.06, 0.48, 0, 0.36, 0, [0x3f6f5a, 0x5a9a7c], { r: 0.02 }); for (const x of [-0.2, 0.2]) for (const z of [-0.18, 0.18]) g.b(0.05, 0.36, 0.05, x, 0, z, PAL.woodD, { r: 0 }); for (const x of [-0.2, 0.2]) g.b(0.05, 0.56, 0.05, x, 0.4, -0.2, PAL.woodD, { r: 0 }); g.b(0.48, 0.16, 0.05, 0, 0.78, -0.2, PAL.wood, { r: 0.01 }); });

// ---------- o saguão ----------
const Saguao = {
  W: 27, DP: 13.6, H: 96, T: 24, ESC: 13.5, // T: faixa do teto, em pixels
  monta(D) {
    const W = D.W = this.W, DP = D.D = this.DP, X = this.ESC, A = Mus.ALAS; D.H = this.H; Mus.fx = []; Mus.bal = [X, 6.7];
    D.parede(0, W, { f: (c, w, h) => this.pinta(c, w, h) }); D.piso(0, W, DP, { f: (c, w, h) => this.chao(c, w, h) }); D.caixa(W, DP, null, 0xf0e2c4); Mus.porta(D, X, DP);
    for (const x of [0.5, 5.2, 9.75, 17.25, 21.8, 26.5]) { Mus.bota('mu_coluna', x, 0, 0.34); D.bate(x, 0.3, 0.42, 0.3); }
    // escadaria: o patamar tem altura de verdade (veja alt)
    Mus.bota('mu_escada', X, 0, 0); for (const s of [-1, 1]) { D.bate(X + s * 3.3, 1.1, 0.1, 1.16); D.bate(X + s * 2.52, 2.26, 0.78, 0.1); D.bate(X + s * 1.78, 3.42, 0.16, 1.24); }
    Mus.bota('mu_atril', X, 1.6, 1.0); D.bate(X, 0.86, 0.42, 0.26); D.pts.push({ x: X, z: 1.0, hx: 0.4, hz: 0.24, t: 'Livro do museu', ic: 'livro', f: () => Museu.livro(), alt: 2.6 });
    // balcão da Helena, bem na frente de quem entra
    Mus.bota('mu_balcao', X, 0, 6.7); D.bate(X, 6.66, 2.2, 0.42);
    // alas
    for (const [id, x, nm, k, ic] of A) { const ab = id !== 'mu_pedras' || Pedras.abriu(); D.pts.push({ x, z: 0.1, hx: 0.95, hz: 0.25, t: ab ? nm : 'Fechada', ic, f: () => Mus.entra(id), alt: 1.8, ala: id }); if (!ab) { Mus.bota('mu_cordao', x, 0, 0.9); D.bate(x, 0.9, 0.9, 0.1); } }
    // plantas, bancos, maquete e café
    for (const [x, z] of [[1, 5.6], [26, 5.6], [10.7, 12.4], [16.3, 12.4]]) { Mus.bota('mu_vaso', x, 0, z); D.bate(x, z, 0.4, 0.34); } for (const x of [7.4, 19.6]) { Mus.bota('mu_banco', x, 0, 4.4); D.bate(x, 4.4, 1.1, 0.34); D.pts.push({ x, z: 4.4, hx: 1, hz: 0.3, t: 'Sentar', ic: 'cadeira', f: () => D.sentar(x + clamp(P.x - D.X - x, -0.6, 0.6), 4.5, 0.12, 0), alt: 0.5, peso: 0.12 }); }
    Mus.bota('mu_maquete', 4.4, 0, 9.4); D.bate(4.4, 9.4, 1.74, 1.1); D.pts.push({ x: 4.4, z: 9.4, hx: 1.7, hz: 1.1, t: 'Ver o vale', ic: 'mapa', f: () => Museu.maquete(), alt: 0.7 });
    Mus.bota('mu_cafe', 24.6, 0, 8.1); D.bate(24.6, 8.1, 1.2, 0.36); D.pts.push({ x: 24.6, z: 8.1, hx: 1.1, hz: 0.36, t: 'Cafezinho', ic: 'cafe', f: () => Museu.cafe(), alt: 1 }); this.ass = []; for (const [x, z] of [[21.6, 9.6], [24.2, 11.2]]) { Mus.bota('mu_mesinha', x, 0, z); D.bate(x, z, 0.5, 0.42); for (const s of [-1, 1]) { Mus.bota('mu_cadeira', x + s * 0.98, 0, z, { ry: -s * Math.PI / 2 }); D.bate(x + s * 0.98, z, 0.2, 0.2); this.ass.push([x + s * 0.94, z, -s * Math.PI / 2]); } }
    { const s = signMesh(58, 11, (c, w, h) => { pxPlate(c, w, h, '#33604c', '#1f3f30', '#5a9a7c', '#244a3a'); pxText(c, 'CAFEZINHO', w / 2, 8, '#fff0c0', F5); }); Mus.poe(s, 24.6, 0.42, 8.46); }
    for (const x of [5.2, 9.75, 17.25, 21.8]) Mus.bota('mu_lampada', x, 2.6, 0.62, { leve: 1 });
    this.placas(D); this.luz0(D);
  },
  placas(D) { for (const [id, x, nm] of Mus.ALAS) { const n2 = { mu_tempo: 'TEMPO', mu_aguas: 'ÁGUAS', mu_jardim: 'JARDIM', mu_pedras: 'PEDRAS' }[id], w = pxW(n2, F5) + 16, m = signMesh(w, 13, (c, W, H) => { pxPlate(c, W, H, '#fff3d0', '#7a4a1c', '#ffffff', '#e0b85a'); pxText(c, n2, W / 2, 9, '#5a2a18', F5); }); Mus.poe(m, x, 4.62, 0.1); } },
  luz0(D) {
    const L = [], X = this.ESC; for (const [id, x, nm, k] of Mus.ALAS) if (id !== 'mu_pedras' || Pedras.abriu()) L.push([x, 1.75, 1.9, 1.75, k, 0.5, 1]); this.lA = Mus.luzes(L);
    // de noite, o quente das lâmpadas; de dia, quase nada
    this.lN = Mus.luzes([[5.2, 1.6, 2.4, 1.7, 0xff9a3a, 0.5], [9.75, 1.6, 2.2, 1.7, 0xff9a3a, 0.5], [17.25, 1.6, 2.2, 1.7, 0xff9a3a, 0.5], [21.8, 1.6, 2.4, 1.7, 0xff9a3a, 0.5], [X - 1.8, 4.8, 1.7, 1.3, 0xffa84a, 0.6], [X + 1.8, 4.8, 1.7, 1.3, 0xffa84a, 0.6], [X + 1.4, 7.4, 2.4, 1.6, 0xffb45a, 0.7], [X, 1.4, 3, 1.4, 0xffa84a, 0.35]]);
    // o vitral desenhado no chão: anda com a hora
    const v = this.vt = Mus.quadro(72, 48, (c, w, h) => { this.vitral(c, 36, 24, 34, 23, 1); }, { t: 1 }); v.rotation.x = -Math.PI / 2; v.scale.y = PX.cos / PX.sin; v.position.set(X, 0.04, 9.6); v.renderOrder = 2; D.g.add(v); this.hora(true);
  },
  hora() { // o que muda com o relógio do vale
    const n = U.night.value, h = S.time, d = clamp(1 - Math.abs(h - 12.5) / 7, 0, 1); if (this.lN) this.lN.userData.muda(0.12 + n * 0.88); if (this.lA) this.lA.userData.muda(0.55 + n * 0.55); if (this.vt) { const lua = n > 0.6; this.vt.position.x = this.ESC + clamp((12.5 - h) / 6.5, -1, 1) * (lua ? 0 : 3.4); this.vt.material.opacity = (lua ? 0.2 : 0.42 * Math.pow(d, 0.4)) * (1 - S.rain * 0.8); this.vt.material.color.set(lua ? 0x9ab4ff : 0xffffff); }
  },
  // ---------- pintura ----------
  vitral(c, cx, cy, rx, ry, ch) { // flor de ipê no meio de um sol, em cacos coloridos
    const P0 = ['#2f6fd0', '#3f9be0', '#2f9a8a', '#5fc0a0'], S0 = ['#ffb42e', '#ffd86a'], F0 = ['#ffe23f', '#fff08a'];
    for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) { const u = x / rx, v = y / ry, r = Math.hypot(u, v), a = Math.atan2(u, -v); if (r > 1) continue; let k; const se = ((a / TAU + 1) * 12) % 12, fr = se % 1, pe = ((a / TAU + 1) * 5) % 5, pf = Math.abs((pe % 1) - 0.5) * 2; if (r > 0.92) k = ch ? '#5a3a1a' : '#6b4a22'; else { const pr = 0.2 + 0.32 * Math.sqrt(1 - pf * pf * 0.92); if (r < 0.11) k = '#e8762a'; else if (r < pr) k = pf > 0.86 ? '#8a5a10' : r > pr - 0.05 ? '#c8861a' : F0[r > 0.3 ? 1 : 0]; else if (r > 0.86) k = '#5a3a1a'; else if (r > 0.66 && r < 0.71) k = '#4a3018'; else if (fr < (r > 0.7 ? 0.05 : 0.07)) k = '#4a3018'; else k = r > 0.7 ? P0[(se | 0) % 4] : S0[(se | 0) % 2]; } _pp1(c, k, cx + x, cy + y, 1, 1); }
  },
  pinta(c, w, h) {
    this.abobada(c, w, this.T); c.save(); c.translate(0, this.T); this.muro(c, w, h - this.T); c.restore();
  },
  // o teto de madeira pintada, com estrelas e flores de ipê, como o das igrejas antigas de Minas
  abobada(c, w, h) {
    _pp1(c, '#24406e', 0, 0, w, h); _pp1(c, '#1c3258', 0, 0, w, 5); _pp1(c, '#2f5288', 0, h - 7, w, 7); const r = mulberry32(3); for (let i = 0; i < w / 9; i++) { const x = r() * w | 0, y = 2 + r() * (h - 6) | 0; _pp1(c, i % 4 ? '#ffe9a0' : '#ffffff', x, y, 1, 1); if (i % 7 === 0) { _pp1(c, '#ffe9a0', x - 1, y, 3, 1); _pp1(c, '#ffe9a0', x, y - 1, 1, 3); } }
    for (let x = 24; x < w; x += 48) { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; _pp1(c, '#ffd24a', x + Math.round(Math.sin(a) * 4) - 1, 12 - Math.round(Math.cos(a) * 3) - 1, 3, 3); } _pp1(c, '#e8762a', x - 1, 11, 3, 2); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) _pp1(c, '#5fae6a', x + s * (7 + i * 2), 13 + (i % 2) * 2 - i, 2, 1); }
    for (let x = 0; x < w; x += 48) { _pp1(c, '#5a3420', x - 3, 0, 6, h); _pp1(c, '#8a5a34', x - 2, 0, 3, h); _pp1(c, '#c79a3a', x - 3, h - 4, 6, 2); }
  },
  muro(c, w, h) {
    // pedra clara, em blocos, com friso e lambri de terracota
    _pp1(c, '#ecdcb8', 0, 0, w, h); const r = mulberry32(5); for (let j = 0; j < 7; j++) for (let x = -(j % 2) * 9; x < w; x += 18) { const k = r(); _pp1(c, k < 0.3 ? '#e6d3aa' : k < 0.55 ? '#f1e4c4' : '#ecdcb8', x, 8 + j * 7, 18, 7); _pp1(c, '#dcc698', x, 14 + j * 7, 18, 1); _pp1(c, '#dcc698', x + 17, 8 + j * 7, 1, 7); _pp1(c, '#f8eed4', x, 8 + j * 7, 17, 1); }
    _pp1(c, '#6b3f22', 0, 0, w, 2); _pp1(c, '#c79a3a', 0, 2, w, 1); _pp1(c, '#ffe09a', 0, 3, w, 1); _pp1(c, '#a8762a', 0, 4, w, 1); for (let x = 1; x < w; x += 6) { _pp1(c, '#fff6e2', x, 5, 4, 3); _pp1(c, '#c8b080', x, 7, 4, 1); }
    _pp1(c, '#94503a', 0, h - 17, w, 17); _pp1(c, '#ffe09a', 0, h - 18, w, 1); _pp1(c, '#c79a3a', 0, h - 17, w, 1); for (let x = 2; x < w; x += 16) { _pp1(c, '#7a3f2c', x, h - 14, 12, 9); _pp1(c, '#a8604a', x + 1, h - 13, 10, 7); _pp1(c, '#b8705a', x + 1, h - 13, 10, 1); } _pp1(c, '#5a2a1e', 0, h - 3, w, 3);
    // o vitral redondo, por cima do patamar
    const cx = Math.round(this.ESC * 16); { const R = 25; for (let y = -R; y <= R; y++) { const k = Math.round(Math.sqrt(R * R - y * y)); _pp1(c, '#7a5a2a', cx - k, 33 + y, k * 2, 1); } for (let y = -R + 1; y <= R - 1; y++) { const k = Math.round(Math.sqrt((R - 1) * (R - 1) - y * y)); _pp1(c, '#e8c46a', cx - k, 33 + y, k * 2, 1); } for (let y = -R + 3; y <= R - 3; y++) { const k = Math.round(Math.sqrt((R - 3) * (R - 3) - y * y)); _pp1(c, '#a8762a', cx - k, 33 + y, k * 2, 1); } this.vitral(c, cx, 33, 21, 21); }
    // faixas de pano dos dois lados do vitral
    for (const s of [-1, 1]) { const x = cx + s * 38 - 6; _pp1(c, '#c79a3a', x - 2, 13, 16, 2); _pp1(c, '#8f2832', x, 15, 12, 30); _pp1(c, '#a8323a', x + 1, 15, 10, 29); _pp1(c, '#ffd86a', x + 1, 40, 10, 1); for (let i = 0; i < 6; i++) _pp1(c, '#a8323a', x + i, 45, 12 - i * 2, 1); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; _pp1(c, '#ffe23f', x + 5 + Math.round(Math.sin(a) * 3), 27 + Math.round(-Math.cos(a) * 3), 2, 2); } _pp1(c, '#e8762a', x + 5, 27, 2, 2); }
    // os quatro arcos
    for (const [id, x] of Mus.ALAS) this.arco(c, id, Math.round(x * 16), h);
  },
  arco(c, id, cx, h) {
    const w = 34, a = 45; Mus.vao(c, '#5a3a20', cx, h, w + 12, a + 6); Mus.vao(c, '#fff6e2', cx, h, w + 10, a + 5); Mus.vao(c, '#d8c49a', cx, h, w + 4, a + 2); Mus.vao(c, '#8a6a3a', cx, h, w + 2, a + 1); for (let i = -4; i <= 4; i++) { const t = i / 4 * 1.42, X = cx + Math.round(Math.sin(t) * 20), Y = h - a + 17 - Math.round(Math.cos(t) * 20); _pp1(c, '#c8b080', X, Y - 1, 1, 3); }
    { _pp1(c, '#c79a3a', cx - 4, h - a - 8, 8, 8); _pp1(c, '#ffe09a', cx - 3, h - a - 7, 6, 5); }
    const k = Mus.recorte(w, a, x => Mus.vao(x, '#000', w / 2, a, w, a), x => this.vista(x, id, w, a)); c.drawImage(k, cx - w / 2, h - a);
  },
  // o que se vê pelo arco, de longe: um pedacinho de cada ala
  vista(x, id, w, h) {
    const gr = (L, y0, y1) => { const n = L.length; L.forEach((k, i) => _pp1(x, k, 0, Math.round(lerp(y0, y1, i / n)), w, Math.ceil((y1 - y0) / n) + 1)); }, r = mulberry32(id.length * 91 + 7);
    if (id === 'mu_aguas') { gr(['#0f3f7a', '#145a9a', '#1f7ac0', '#1a68aa', '#125088', '#0d3a68'], 0, h); for (const [q, y, L] of [[4, 14, 1], [18, 9, 0], [14, 22, 0]]) { x.save(); x.translate(q, y); const p = PEIXE[L ? 'dourado' : 'tucunare']; pintaPeixe(x, Object.assign({}, p, { L: 9, H: 4 }), 0, 0); x.restore(); } for (let i = 0; i < 9; i++) _pp1(x, '#bfeaff', r() * w | 0, r() * 30 | 0, 1, 1); for (let i = 0; i < 6; i++) { const q = 2 + i * 6 + r() * 3 | 0, k = 5 + r() * 8 | 0; for (let j = 0; j < k; j++) _pp1(x, j % 3 ? '#2f9a6a' : '#4fc08a', q + (j >> 1) % 2, h - 9 - j, 2, 1); } _pp1(x, '#0a2c50', 0, h - 8, w, 8); for (let j = 0; j < 8; j += 2) _pp1(x, '#154a78', 0, h - 8 + j, w, 1); }
    else if (id === 'mu_jardim') { gr(['#bfeaf0', '#d8f4e0', '#e8f8d0', '#c8ecb0', '#98d47a', '#6fb84e'], 0, h); for (const q of [8, 17, 26]) _pp1(x, '#ffffff', q, 0, 1, 24); _pp1(x, '#ffffff', 0, 13, w, 1); for (const [q, y, R] of [[3, 24, 8], [30, 22, 9], [16, 29, 6]]) for (let j = -R; j <= R; j++) { const k = Math.round(Math.sqrt(R * R - j * j)); _pp1(x, j < -R * 0.2 ? '#5fae42' : '#3f8a3a', q - k, y + j, k * 2, 1); } for (let i = 0; i < 12; i++) _pp1(x, ['#ffd23f', '#f0629a', '#ffffff'][i % 3], r() * w | 0, 28 + r() * 8 | 0, 2, 2); _pp1(x, '#e8d4a0', 11, h - 9, 12, 9); _pp1(x, '#6fb84e', 0, h - 9, 11, 9); _pp1(x, '#6fb84e', 23, h - 9, 11, 9); for (const [q, y, k] of [[11, 14, 'capitao'], [22, 20, 'azulao']]) { _pp1(x, INSB[k].c[0], q - 2, y, 2, 2); _pp1(x, INSB[k].c[0], q + 1, y, 2, 2); _pp1(x, '#3a2a1a', q, y, 1, 3); } }
    else if (id === 'mu_tempo') { gr(['#2a1c30', '#3a2838', '#5a3c3a', '#7a543c', '#4a3230', '#2a1c26'], 0, h); for (let j = 0; j < 30; j++) { const k = 3 + (j >> 1); _pp1(x, '#ffd89a22', 17 - (k >> 1), j, k, 1); } const B = '#f0e2bc', b = '#b89c6a'; for (let i = 0; i < 9; i++) { _pp1(x, B, 7 + i * 2, 20 - (i > 6 ? (i - 6) * 2 : 0), 2, 2); if (i > 1 && i < 7) { _pp1(x, b, 7 + i * 2, 22, 1, 6 - Math.abs(i - 4)); } } _pp1(x, B, 25, 13, 6, 4); _pp1(x, b, 26, 17, 5, 1); _pp1(x, '#2a1c26', 27, 14, 1, 1); for (const q of [11, 19]) { _pp1(x, B, q, 27, 2, 7); _pp1(x, b, q - 1, 34, 4, 1); } for (let i = 0; i < 4; i++) _pp1(x, b, 6 - i * 2, 21 + i, 2, 1); _pp1(x, '#6a4a3a', 3, 35, 28, 3); _pp1(x, '#a8764a', 3, 35, 28, 1); }
    else { gr(['#1c1236', '#2a1c50', '#3a2870', '#2c1e56', '#1e1438'], 0, h); for (const [q, y, a, k] of [[5, 34, 14, '#8a5ad8'], [10, 34, 9, '#b48af0'], [24, 34, 17, '#6a8af0'], [29, 34, 10, '#9ad0ff'], [17, 34, 12, '#e08af0']]) for (let j = 0; j < a; j++) { const u = j / a, L = Math.max(1, Math.round((u < 0.7 ? 5 : 5 * (1 - u) / 0.3))); _pp1(x, k, q - (L >> 1), y - j, L, 1); _pp1(x, '#ffffff', q - (L >> 1), y - j, 1, 1); } _pp1(x, '#140c28', 0, 34, w, 12); for (let i = 0; i < 10; i++) _pp1(x, '#e8d8ff', r() * w | 0, r() * 26 | 0, 1, 1); if (!Pedras.abriu()) _pp1(x, '#0008', 0, 0, w, h); }
  },
  chao(c, w, h) { // mármore em xadrez, moldura e, no meio, a flor de ipê em bronze e pedra
    const s = PX.sin, r = mulberry32(12); for (let j = 0; j * 12 < h; j++) for (let i = 0; i * 16 < w; i++) { const o = (i + j) % 2, k = r(), A = o ? ['#efe3ca', '#f3e9d4', '#eadcbf'] : ['#d5bf9c', '#dbc7a6', '#cfb791']; _pp1(c, A[k * 3 | 0], i * 16, j * 12, 16, 12); _pp1(c, o ? '#fbf4e4' : '#e4d2b2', i * 16, j * 12, 16, 1); _pp1(c, '#0000000d', i * 16, j * 12 + 11, 16, 1); _pp1(c, '#0000000a', i * 16 + 15, j * 12, 1, 12); if (k > 0.72) { const x = i * 16 + 3 + (r() * 8 | 0), y = j * 12 + 3 + (r() * 4 | 0), v = o ? '#e0cfae' : '#c4aa82'; _pp1(c, v, x, y, 3, 1); _pp1(c, v, x + 3, y + 1, 2, 1); _pp1(c, v, x + 5, y + 2, 1, 2); } }
    const m = (d, k, g) => { _pp1(c, k, d, d, w - d * 2, g); _pp1(c, k, d, h - d - g, w - d * 2, g); _pp1(c, k, d, d, g, h - d * 2); _pp1(c, k, w - d - g, d, g, h - d * 2); }; m(3, '#8c4a34', 5); m(4, '#a8604a', 1); m(9, '#c79a3a', 1); for (let x = 14; x < w - 14; x += 10) for (const y of [4, h - 8]) { _pp1(c, '#ffe09a', x, y + 1, 3, 1); _pp1(c, '#ffe09a', x + 1, y, 1, 3); }
    // tapete da porta até a flor
    const X = Math.round(this.ESC * 16), Y = Math.round(9.95 * 16 * s); _pp1(c, '#8f2832', X - 20, Y + 24, 40, h - Y - 24); _pp1(c, '#a8323a', X - 18, Y + 24, 36, h - Y - 24); for (const q of [-17, 16]) _pp1(c, '#ffd86a', X + q, Y + 24, 1, h - Y - 24);
    const R = (rx, k) => { const ry = rx * s; for (let y = -Math.round(ry); y <= Math.round(ry); y++) { const q = Math.round(rx * Math.sqrt(Math.max(0, 1 - y * y / ry / ry))); _pp1(c, k, X - q, Y + y, q * 2, 1); } }; R(50, '#8a5a24'); R(49, '#e0b85a'); R(47, '#8c4a34'); R(41, '#c79a3a'); R(40, '#f6ecd6'); R(33, '#d8b26a'); R(32, '#2f6f78');
    for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; _pp1(c, i % 6 ? '#ffe09a' : '#fff6e2', X + Math.round(Math.sin(a) * 44) - 1, Y - Math.round(Math.cos(a) * 44 * s) - 1, 2, 2); }
    for (let y = -24; y <= 24; y++) for (let x = -32; x <= 32; x++) { const q = Math.hypot(x, y / s) / 32, a = Math.atan2(x, -y / s), pe = ((a / TAU + 1) * 5) % 1, pf = Math.abs(pe - 0.5) * 2, pr = 0.30 + 0.56 * Math.sqrt(1 - pf * pf * 0.94), st = ((a / TAU + 1.1) * 5) % 1, sf = Math.abs(st - 0.5) * 2; if (q > 1) continue; if (q < 0.13) _pp1(c, q < 0.08 ? '#fff0b0' : '#d8702a', X + x, Y + y, 1, 1); else if (q < pr) _pp1(c, pf > 0.9 ? '#a8701a' : q > pr - 0.06 ? '#d89a2a' : Math.abs(pf) < 0.1 && q < 0.6 ? '#e8b03a' : '#ffd24a', X + x, Y + y, 1, 1); else if (sf < 0.16 && q < 0.92) _pp1(c, '#6fc0b0', X + x, Y + y, 1, 1); }
  },
};
// ---------- o museu como lugar ----------
Object.assign(Museu, {
  rua: 1, chaoP: 'pedra', lustro: 1.2,
  monta(D) { Saguao.monta(D); if (Museu.gente0) Museu.gente0(D); },
  passo(dt) { Mus.anda(dt); if ((this.hT = (this.hT || 0) - dt) < 0) { this.hT = 0.5; Saguao.hora(); } const y = this.alt(P.x - Dentro.X, P.z); if (y && !Dentro.senta) P.body.g.position.y = y; },
  // altura do chão: patamar e escada
  alt(x, z) { const a = Math.abs(x - Saguao.ESC); if (z < 2.2 && a < 3.3) return 1.6; if (z < 4.62 && a < 1.7) return Math.round((4.62 - z) / 2.42 * 8) / 8 * 1.6; return 0; },
  cam: () => Mus.cam(), zoom: () => Mus.zoom(), luz: () => Mus.luz({ noite: 0.75, forca: 1.85, amb: 1.22, sol: 0xfff4e2, ceu: 0xfaf6f0 }),
  raio: n => ({ raio: n > 0.5 ? 0.5 : (1 - n) * 0.42 * (1 - S.rain), brilho: lerp(0.4, 0.9, n), ouro: 0.1 * (1 - n) }),
});
// anda para cima, na boca de um arco: passa para a ala
Mus.anda = function (dt) {
  const D = Dentro, t = D.t; for (const f of this.fx) f(dt, t); if (mode !== 'play' || D.senta || D.on !== 'museu' || !(inp.m > 0.4) || !(inp.z / inp.m < -0.7) || P.z > 0.62) return; const x = P.x - D.X, a = this.ALAS.find(q => Math.abs(q[1] - x) < 0.8); if (a) this.entra(a[0]);
};
