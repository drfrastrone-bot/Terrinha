'use strict';
// ============================================================
// pixel.js — a identidade em pixels: o mundo 3D é desenhado numa
// tela pequenina, com contorno, sombra em degraus e cores em faixas,
// e só depois ampliado sem borrar. A câmera desliza lisa: o que anda em
// outro passo que o chão (quem a câmera segue e as camadas do fundo da
// mata) ganha na ampliação o pedacinho de ponto que falta. Sem isso,
// vai e volta um ponto a cada passo e a imagem parece tremer.
// ============================================================
const PX = {
  ppu: 16,                       // pixels de arte por unidade do mundo (1 canteiro = 16 px)
  tilt: 47 * Math.PI / 180,      // inclinação da câmera
  s: 6, sT: 6, base: 6,          // tamanho de cada pixel de arte, em pixels da tela
  k: 1, pp: 16, b0: 6,           // desenho fino: k = 2 põe o dobro de pontos em cada unidade (pp = 32). Vale dentro das casas e nos planos de perto das cenas. ppu continua 16: é a medida das figuras desenhadas à mão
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
    float gk=max(.25,dot(directionalLights[0].direction,vec3(0.,${PX.cos.toFixed(5)},${PX.sin.toFixed(5)}))); k=k/gk; k=k<.24?0.:k<.68?.38:k<1.18?.74:.92; reflectedLight.directDiffuse=dd*k; }
  // fogo e lampião: o lado virado para a luz fica quente, o outro escurece (lume.js)
  if(PXFLAT<.5&&uFg[0].w+uFg[1].w+uFg[2].w>0.){ float fc=0., fs=0.; for(int i=0;i<3;i++){ vec4 f=uFg[i]; if(f.w<=0.) continue; vec3 v=(viewMatrix*vec4(f.xyz,1.)).xyz+vViewPosition; float a=smoothstep(0.,.62,1.-length(v)*f.w); if(a<=0.) continue; float n=dot(normal,normalize(v)); n=n>.52?1.:n>.10?.56:0.; fc=max(fc,a*n); fs=max(fs,a); } float es=1.-.5*max(0.,fs-fc); reflectedLight.directDiffuse*=es; reflectedLight.indirectDiffuse*=es; reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(1.,.60,.28)*fc*.26; }
  #endif`;
  const code = `#include <opaque_fragment>
  #ifdef OPAQUE
    gl_FragColor.a=PXFLAT>.5?(5.+uQm)/255.:(51.+floor(clamp(dot(normal,vec3(.35,.75,.55))*.5+.5,0.,1.)*33.+.5)*6.+uQm)/255.; // para que lado a face olha e, no resto da divisão por seis, de quem é o ponto: 0 é do mundo, de 1 a 5 é de quem está em PX.seg
  #endif`;
  PX.fg = { value: [new THREE.Vector4(), new THREE.Vector4(), new THREE.Vector4()] }; for (const k of ['lambert', 'standard', 'physical']) { const L = THREE.ShaderLib[k]; L.uniforms.uFg = PX.fg; L.uniforms.uQm = { value: 0 }; L.fragmentShader = L.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec4 uFg[3]; uniform float uQm;\n#ifndef PXFLAT\n#define PXFLAT 0.\n#endif\n' + bay).replace('#include <aomap_fragment>', toon).replace('#include <opaque_fragment>', code); }
  // a borda da sombra é lida em cinco pontos, e não em dezessete: o degrau de luz esconde a diferença, e cada pixel da tela faz um terço das contas
  { const k = 'shadowmap_pars_fragment', t = C[k], a = t.indexOf('vec2 texelSize'), b = t.indexOf('( 1.0 / 17.0 );'); if (a > 0 && b > a) C[k] = t.slice(0, a) + 'vec2 tq = vec2( .72 ) / shadowMapSize; shadow = ( texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) + ' + ['- tq', '+ tq', '+ vec2( tq.x, - tq.y )', '+ vec2( - tq.x, tq.y )'].map(o => 'texture2DCompare( shadowMap, shadowCoord.xy ' + o + ', shadowCoord.z )').join(' + ') + ' ) * .2;' + t.slice(b + 15); C[k] = C[k].replace('bool frustumTest = inFrustum && shadowCoord.z <= 1.0;', 'bool frustumTest = shadowRadius > 0. && inFrustum && shadowCoord.z <= 1.0;'); /* raio 0: sem sombra, e sem ler o mapa */ }
  PX.bayer = bay;
})();

const _fsG = new THREE.BufferGeometry(); _fsG.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
const _fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), _fsV = 'void main(){gl_Position=vec4(position.xy,0.,1.);}';
PX.abre = { value: new THREE.Vector4(1, 0, 0, 0) }; // onde se está construindo: a árvore que tapa este pedaço de chão fica rala (colocar.js)
PX.furo2 = { value: new THREE.Vector4(0, 0, 0, 0) }; // outra coisa que as copas também devem deixar ver, por PX.mira (nenhum lugar usa hoje)
PX.furo = { value: new THREE.Vector4(0, 0, 0, 0) }; // onde está quem joga: as copas da frente abrem espaço (arvores.js)
PX.quarto = { value: new THREE.Vector4(-1e5, -1e5, 1e5, 1e5) }; // até onde vai a luz de um lugar fechado (lume.js)
PX.lamp = new THREE.Vector3(); // lanterna do jogador à noite
PX.lq = { value: 0 }; // luz quente em volta de quem joga (nenhum lugar usa hoje)
PX.init = function (R) {
  const mk = () => new THREE.WebGLRenderTarget(4, 4, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, generateMipmaps: false, depthBuffer: true });
  this.rt = mk(); this.rt.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType); this.rt2 = new THREE.WebGLRenderTarget(4, 4, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false });
  this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 190);
  this.post = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, glslVersion: THREE.GLSL3, uniforms: { tC: { value: this.rt.texture }, tD: { value: this.rt.depthTexture }, uR: { value: 189 }, uN: U.night, uL: { value: this.lamp }, uNe: U.nevoa, uT: U.time, uS: { value: new THREE.Vector2() }, uAo: { value: 1 }, uMo: U.espelho, uTo: { value: 9999 }, uK: { value: 1 }, uCh: { value: new THREE.Vector3() }, uCx: { value: 0 }, uPn: { value: 0 }, uPe: { value: [0, 1, 2, 3, 4].map(() => new THREE.Vector4()) }, uPm: { value: [0, 1, 2, 3, 4].map(() => new THREE.Vector4()) }, uFa: { value: 999 } }, vertexShader: _fsV, fragmentShader: `
    uniform sampler2D tC,tD; uniform float uR,uN,uNe,uT,uAo,uMo,uTo,uCx,uFa; uniform int uK,uPn; uniform vec4 uPe[5],uPm[5]; uniform vec3 uL,uCh; uniform vec2 uS; out vec4 o; ${this.bayer}
    float nh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);} float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(nh(i),nh(i+vec2(1,0)),f.x),mix(nh(i+vec2(0,1)),nh(i+vec2(1,1)),f.x),f.y);}
    float D(ivec2 p){ return texelFetch(tD,p,0).r*uR; }
    float A(ivec2 p){ return texelFetch(tC,p,0).a; } float ch(ivec2 p,ivec2 o,float d){ float e=d+float(o.y)*${(1 / PX.ppu / Math.tan(PX.tilt)).toFixed(5)}-D(p+o*uK); return step(.09,e)*step(e,1.1); }
    void main(){ ivec2 p=ivec2(gl_FragCoord.xy); vec4 c=texelFetch(tC,p,0); vec3 col=c.rgb; float d=D(p); float T=uK>1?.15:.26, dec=${(1 / PX.ppu / Math.tan(PX.tilt)).toFixed(5)}/float(uK);
      if(c.a>.1){ float l=D(p+ivec2(-1,0))-d, r=D(p+ivec2(1,0))-d, u=D(p+ivec2(0,1))-d, b=D(p+ivec2(0,-1))-d;
        float el=step(T,l), er=step(T,r), eu=step(T,u), eb=step(T,b);
        if(c.a<.18){ // copa: contorno só por fora, na cor da própria folha
          float al=A(p+ivec2(-1,0)), ar=A(p+ivec2(1,0)), au=A(p+ivec2(0,1)), ab=A(p+ivec2(0,-1)); el*=1.-step(.1,al)*step(al,.18); er*=1.-step(.1,ar)*step(ar,.18); eu*=1.-step(.1,au)*step(au,.18); eb*=1.-step(.1,ab)*step(ab,.18);
          float e=max(max(el,er),max(eu,eb)); col=mix(col,col*vec3(.34,.42,.46),e*.78); }
        else { el*=1.-.8*step(T,D(p+ivec2(2,0))-d); er*=1.-.8*step(T,D(p+ivec2(-2,0))-d); eu*=1.-.8*step(T,D(p+ivec2(0,-2))-d); eb*=1.-.8*step(T,D(p+ivec2(0,2))-d); float e=max(max(el,er),max(eu,eb));
        if(e>.05) col=mix(col, col*col*vec3(.50,.40,.52)+vec3(.035,.018,.045), e*.86);
        else { float nb=A(p+ivec2(0,-1)), nu=A(p+ivec2(0,1));
          if(nb>.1&&abs(b)<T&&c.a-nb>.17) col=min(vec3(1.),col*1.15+.035);
          else if(nu>.1&&abs(u)<T&&nu-c.a>.17) col*=.80; } } }
      else if(abs(d-D(p+ivec2(0,-1))-dec)<.02){ // chão plano: sombra de contato ao pé das coisas
        float k=ch(p,ivec2(0,2),d)+ch(p,ivec2(-1,1),d)+ch(p,ivec2(1,1),d)+(ch(p,ivec2(0,3),d)+ch(p,ivec2(-2,2),d)+ch(p,ivec2(2,2),d))*.7+(ch(p,ivec2(0,4),d)+ch(p,ivec2(-3,2),d)+ch(p,ivec2(3,2),d)+ch(p,ivec2(0,5),d))*.4;
        col*=mix(vec3(1.),vec3(.62,.66,.72),min(1.,k*.34)*uAo); }
#ifndef LEVE
      // espelho: rio, lagoa e chão molhado devolvem o que está em pé logo acima. A imagem leve da televisão fica sem ele
      bool ag=c.a>.045&&c.a<.08; float mo=ag?1.:uMo>.05&&c.a<.045&&abs(d-D(p+ivec2(0,-1))-dec)<.02&&abs(D(p+ivec2(0,1))-d-dec)<.02?uMo:0.;
      if(mo>.05){ vec2 w=vec2(float(p.x)+uS.x,-(float(p.y)+uS.y))/float(uK); float ve=c.rgb.g>max(c.rgb.r,c.rgb.b)*1.12?.0:1., pc=nn(w*vec2(.026,.044)+11.)*.76+nn(w*vec2(.12,.19)+3.)*.24, po=smoothstep(-.02,.03,pc-(1.-.37*uMo));
        if(ag||ve>.5){ int M=(ag?54:40)*uK, t=0; for(int i=1;i<54*uK;i+=2){ if(i>=M||float(p.y+i)>uTo) break; if(A(p+ivec2(0,i))>.1){ t=i>1&&A(p+ivec2(0,i-1))>.1?i-1:i; break; } }
          if(t>0){ float f=1.-float(t)/float(M); int rx=ag?int(floor(sin(w.y*.85+uT*2.3)*(.7+float(t)*.045)+.5)):int(floor(sin(w.y*1.7+uT*1.1)*.7*po+.5)); ivec2 q=p+ivec2(rx,2*t); vec4 r=texelFetch(tC,q,0), r2=texelFetch(tC,q+ivec2(0,ag?1:3),0), r3=texelFetch(tC,q-ivec2(0,ag?1:3),0); if(ag){ int l=17*uK; if(max(A(p+ivec2(-l,t+1)),A(p+ivec2(l,t+1)))<.1&&max(A(q+ivec2(-l,0)),A(q+ivec2(l,0)))>.1){ int tc=M; for(int i=t+1;i<M;i+=3*uK) if(max(A(p+ivec2(-l,i)),A(p+ivec2(l,i)))>.1){ tc=i; break; } f=min(f,1.-float(tc)/float(M)); } } /* a copa em cima do tronco vale o mesmo que a copa ao lado: sem isto, sobrava uma tira de copa da largura do tronco */ float yq=float(q.y), z=step(.1,r.a)*step(yq,uTo), z2=step(.1,r2.a)*step(yq+(ag?1.:3.),uTo), z3=step(.1,r3.a)*step(yq,uTo), zz=z+z2+z3; /* acima da tela sobra desenho velho na memória: ele não pode aparecer na água */
            if(zz>.5){ vec3 e=(r.rgb*z+r2.rgb*z2+r3.rgb*z3)/zz; float lu=dot(e,vec3(.3,.55,.15)); if(ag){ e=e*vec3(.62,.86,.98)+vec3(.0,.03,.05); col=mix(col,e,.80*smoothstep(0.,.45,f)*(mod(w.y+floor(uT*3.),9.)<1.?.55:1.)); } else { float kk=uMo>1.01?(uMo-1.)*smoothstep(0.,.8,f):mo*(.26+.50*po+.55*uN*smoothstep(.30,.7,lu))*smoothstep(0.,.55,f); col=mix(col,uMo>1.01?e:e*mix(.8,1.,po)+e*uN*.18,min(kk,.8)); } } } } }
#endif
      float g=dot(col,vec3(.3,.55,.15)); const float N=22.; float q=floor(g*N+.5)/N; col*=mix(1.,clamp(q/max(g,.004),.72,1.4),.6);
      col=mix(vec3(dot(col,vec3(.3,.55,.15))),col,1.08); float cU=(float(p.y)+.5)*uCh.x+uCh.y, cF=d+uCh.z, cz=-cU*${this.sin.toFixed(5)}-cF*${this.cos.toFixed(5)}, k=cU*${this.cos.toFixed(5)}-cF*${this.sin.toFixed(5)}<.13?.5:1.;
      if(uFa<900.) k=cz>uFa?.92:cz<-.51?.88:cz<-.36?.84:k; // lugar com camadas (PX.fa): frente, fundo longe e fundo perto
      int a8=int(c.a*255.+.5), dq=a8>254?-1:a8>50?(a8-51)%6:a8>5&&a8<11?a8-5:0; /* de quem é o ponto. Letra e balão, que não levam luz, valem para quem estiver na caixa */ if(uPn>0&&dq!=0) for(int n=0;n<5;n++){ if(n>=uPn) break; if(dq>0&&dq!=n+1) continue; vec4 e=uPe[n], m=uPm[n]; vec2 q=vec2((float(p.x)+.5)*uCh.x+uCx,cz)-e.xy; q=abs(vec2(q.x*e.z-q.y*e.w,q.x*e.w+q.y*e.z)-m.xy); if(dq>0) q*=.6; /* braço esticado, vara, espingarda */ if(q.x<m.z&&q.y<m.w){ k=.80-float(n)*.04; break; } } // quem anda por conta própria: a pessoa, o veículo, o cachorro
      o=vec4(clamp(col,0.,1.),k); }` /* o alfa diz de quem é o ponto. Abaixo de 0,6 é chão: só nele cai a sombra do fogo. Os outros valores dizem a amplia que passo ele segue */ });
  this.postL = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, glslVersion: THREE.GLSL3, defines: { LEVE: 1 }, uniforms: this.post.uniforms, vertexShader: _fsV, fragmentShader: this.post.fragmentShader });
  // luz moderna por cima do pixel: brilho, sombra de nuvem, raios de sol, profundidade e cor. Tudo suave, em resolução cheia.
  const lin = () => new THREE.WebGLRenderTarget(4, 4, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, generateMipmaps: false }), fs = (u, f) => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, glslVersion: THREE.GLSL3, uniforms: u, vertexShader: _fsV, fragmentShader: f }), V2 = () => ({ value: new THREE.Vector2() }), V4 = () => ({ value: new THREE.Vector4() });
  this.a1 = lin(); this.a2 = lin(); this.b1 = lin(); this.b2 = lin(); this.lz = lin(); this.lg = lin(); this.ls = new THREE.WebGLRenderTarget(4, 4, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false, generateMipmaps: false }); this.lim = V4(); // lim: parte válida da tela, em pixels de arte
  this.desce = fs({ t: { value: this.rt2.texture }, uTh: { value: .8 }, uLim: this.lim, uK: { value: 1 } }, `uniform sampler2D t; uniform float uTh; uniform vec4 uLim; uniform int uK; out vec4 o; void main(){ ivec2 p=ivec2(gl_FragCoord.xy)*2*uK; vec3 c=vec3(0.); float m=0.; for(int i=0;i<4;i++){ vec2 q=clamp(vec2(p+ivec2(i&1,i>>1)*uK),uLim.xy,uLim.zw); vec3 k=texelFetch(t,ivec2(q),0).rgb; c+=k; m=max(m,max(k.r,max(k.g,k.b))-.25*(max(k.r,max(k.g,k.b))-min(k.r,min(k.g,k.b)))); } c*=.25; o=vec4(c,smoothstep(uTh,uTh+.22,m)); }`);
  this.mancha = fs({ t: { value: null }, uD: V2(), uP: { value: 0 } }, `uniform sampler2D t; uniform vec2 uD; uniform float uP; out vec4 o; vec4 g(vec2 u){ vec4 c=texture(t,u); return uP>.5?vec4(c.rgb*c.a,1.):c; } void main(){ vec2 u=gl_FragCoord.xy/vec2(textureSize(t,0))*(uP>.5?2.:1.); o=g(u)*.227+(g(u+uD*1.385)+g(u-uD*1.385))*.316+(g(u+uD*3.231)+g(u-uD*3.231))*.0703; }`);
  this.ceu = fs({ uS: V2(), uW: V2(), uPp: { value: 16 }, uT: U.time, uC: { value: 0 }, uR: { value: 0 }, uA: { value: 0 }, uH: { value: 8 }, uE: { value: 1 }, uP: V2(), uF: V2(), uFr: Nublado.U, uNe: U.nevoa }, `uniform vec3 uFr; uniform vec2 uS,uW,uF,uP; uniform float uT,uC,uR,uNe,uA,uH,uE,uPp; out vec4 o; float nh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);} float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(nh(i),nh(i+vec2(1,0)),f.x),mix(nh(i+vec2(0,1)),nh(i+vec2(1,1)),f.x),f.y);}
    void main(){ vec2 w=(gl_FragCoord.xy*4.+uS)/uPp; float c=0.,s=0.,n=0.,e=0.;
      if(uC>.01){ vec2 q=w*vec2(.052,.075)+vec2(uT*.016,-uT*.005); c=smoothstep(.50,.72,nn(q)*.62+nn(q*2.1+7.)*.38)*uC; }
      if(uFr.y>.01){ /* a nuvem de chuva chega de um lado e sai pelo outro: uFr = borda, quanto escurece, chegando ou indo */ vec2 q=(w-uW)/uP; float u=q.x*.5+.5+q.y*.12+(nn(w*vec2(.11,.17)+vec2(uT*.12,3.))-.5)*.34, d=smoothstep(uFr.x-.10,uFr.x+.10,u); c=max(c,(uFr.z>0.?1.-d:d)*uFr.y); }
      if(uR>.01){ // raios de sol e luar: feixes largos, com veios finos por dentro, que entram pelo lado de onde vem a luz e se abrem um pouco em leque. Cada um desce até uma altura. uE deixa o feixe do mesmo tamanho na tela, com a câmera perto ou longe
        vec2 r=w-uW, n=vec2(cos(uA),-sin(uA)); float y=.5-r.y/uH*.5; r*=uE; float k=dot(r,n.yx*vec2(-1.,1.)), u=dot(r,n)*26./(26.-min(k,16.))+uF.x; k+=uF.y;
        float a=smoothstep(.34,.80,nn(vec2(u*.27+uT*.014,3.))), b=smoothstep(.40,.78,nn(vec2(u*.80-uT*.022,9.))), f=nn(vec2(u*2.7+uT*.045,17.)), fim=.55+.75*nn(vec2(u*.42+uT*.01,31.));
        s=a*(.34+.66*b)+b*b*.30; s*=.66+.52*f; s*=1.-smoothstep(fim-.42,fim+.22,y)*.86; s*=.80+.34*nn(vec2(u*.35,k*.16-uT*.05)); s*=uR; { vec2 q=(w-uW)/uP-vec2(sin(uA)*1.9,1.12); e=exp(-dot(q,q)*1.15)*uR; } }
      if(uNe>.01){ vec2 q=w*vec2(.10,.20); n=smoothstep(.25,.85,nn(q+vec2(uT*.045,0.))*.62+nn(q*2.2+vec2(-uT*.03,4.))*.38)*uNe; }
      o=vec4(c,s,n,e); }`);
  this.blit = fs({ t: { value: this.rt2.texture }, tA: { value: this.a1.texture }, tB: { value: this.b1.texture }, tL: { value: this.lz.texture }, tG: { value: this.lg.texture }, tS: { value: this.ls.texture }, uFs: { value: 0 }, uPi: { value: 0 }, uS: { value: 1 }, uO: V2(), uB: V2(), uM: V2(), uK: V4(), uLim: this.lim, uTam: V2(), uLa: { value: this.lamp }, uLq: this.lq, uN: U.night, uSol: { value: new THREE.Color(1, .9, .7) }, uBr: { value: .5 }, uQ: { value: 0 }, uIn: { value: 0 }, uDf: { value: 1 }, uRn: { value: 0 }, uW: V2(), uT: U.time, uRa: { value: 0 }, uVi: { value: 1 }, uLe: { value: 0 }, uFo: V2(.5, .5), uDl: V2(), uBk: { value: 1 } }, `precision highp float;
    uniform sampler2D t,tA,tB,tL,tG,tS; uniform float uVi,uLe,uFs,uPi,uS,uN,uBr,uQ,uIn,uDf,uRn,uT,uRa,uLq,uBk; uniform vec2 uO,uB,uM,uTam,uW,uFo,uDl; uniform vec4 uLim; uniform vec3 uLa,uSol; out vec4 o; float hh(vec2 p){p=fract(p*vec2(.1234,.3456)+.17);p+=dot(p,p.yx+19.19);return fract((p.x+p.y)*p.x*7.31);}
    // poeirinha dourada boiando dentro dos raios: um pixel de arte cada uma
    float po(vec2 a,float t,float z,float m){ a+=vec2(sin(uT*.21+z)*7.,-uT*t); vec2 c=floor(a/z); float h=hh(c+z), g=hh(c+z*3.); vec2 q=floor(a-c*z-z*(.22+.56*vec2(h,g))-3.*vec2(sin(uT*.7+h*40.),cos(uT*.6+g*40.))); return (q.x>=0.&&q.y>=0.&&q.x<m&&q.y<m?1.:0.)*step(.34,g)*(.35+.65*sin(uT*1.6+h*50.)*sin(uT*.9+g*30.)); }
    void main(){ vec2 s=(gl_FragCoord.xy+uO)/uS+uB; ivec2 pi=ivec2(clamp(floor(s),vec2(0.),uM)); vec4 co=texelFetch(t,pi,0); vec3 col=co.rgb; vec2 q=clamp(s,uLim.xy+1.,uLim.zw)/uTam, v=(gl_FragCoord.xy-uLim.xy)/(uLim.zw-uLim.xy+1.);
      #ifdef LEVE
      vec3 bl=col, br=vec3(0.);
      #else
      vec3 bl=texture(tA,q*uBk).rgb, br=texture(tB,q*uBk).rgb;
      #endif
      vec4 L=texture(tL,q+uDl); // nuvem, raio, névoa e o clarão por onde a luz entra
      col=mix(col,bl,(smoothstep(.90,1.03,v.y)*.7+smoothstep(.06,-.02,v.y)*.5)*uDf);
      col*=mix(vec3(1.),vec3(.76,.82,.94),L.r);
      float g=dot(col,vec3(.3,.55,.15));
      if(uN>.05&&uLa.z>0.){ float r=length((s-uLa.xy)*vec2(1.,1.25))/uLa.z, k=1.-smoothstep(0.,1.,r); /* o que já é claro (chapéu, rosto) acende menos, para não estourar */ float jc=1.-.72*smoothstep(.12,.62,max(col.r,max(col.g,col.b))); col+=(col*1.35*jc*vec3(1.1,.80,.46)+vec3(.085,.048,.006))*k*k*uN*(1.-smoothstep(.45,.85,g)); if(uLq>0.) col=mix(col,dot(col,vec3(.34,.48,.18))*vec3(1.72,1.06,.46),uLq*uN*k*(1.-.45*k)*(1.-smoothstep(.5,.9,g))); }
      float ac=0.; col=mix(col,1.-(1.-col)*(1.-bl*bl*.5),.22); if(uN>0.){ /* de dia, nada disto muda a cor: as contas ficam para a noite */ float nz=uN*(1.-uIn*(uPi>.01?.36:.7)), w=smoothstep(.10,.36,col.r-col.b)*smoothstep(.22,.60,max(col.r,col.g)), lu=0., so=0.; { vec2 G=texture(tG,q).rg; if(uFs>.5&&co.a<.6) so=min(G.g,texelFetch(tS,pi,0).r); lu=1.-exp(-1.7*(G.r+G.g-so)); lu=max(lu,uPi*(1.-.55*smoothstep(0.,.3,so))); so=smoothstep(0.,.22,so); } col*=mix(vec3(1.),vec3(.52,.64,.92),so*uN*.85); ac=lu*uN; vec3 fu=pow(max(col,vec3(0.)),vec3(1.30,1.21,1.13))*vec3(.80,.89,1.03)+vec3(.004,.014,.030); fu+=vec3(.060,.040,.052)*smoothstep(.05,.20,col.r-col.b)*(1.-smoothstep(.10,.34,max(col.r,col.g)-.10))*(1.-w); { float sa=max(fu.r,max(fu.g,fu.b))-min(fu.r,min(fu.g,fu.b)); fu=mix(vec3(dot(fu,vec3(.3,.55,.15)))*vec3(.92,1.,1.12),fu,mix(.92,.80,smoothstep(.18,.62,sa))); } { float lz=smoothstep(.16,.62,dot(col,vec3(.25,.45,.30))); fu=fu*mix(vec3(1.05,1.08,1.10),vec3(.93,.97,1.02),smoothstep(.45,.80,lz))+vec3(.022,.040,.082)*lz*(1.-lz*.55)*(1.-w)*(1.-uRn*.7); } // a lua prateia o que é claro
         col=mix(col,mix(mix(fu,col*vec3(1.04,.98,.84),w),pow(max(col,vec3(0.)),vec3(.94))*vec3(1.18,1.04,.82)+vec3(.045,.022,0.),lu),nz); } // luz macia; à noite tudo escurece e só o que está aceso fica claro
      col=mix(col,vec3(.86,.91,.97),L.b*.52);
      if(uRa>.01){ float ray=L.g*(1.-.66*smoothstep(.44,.80,g)*uDf*(1.-uN))*(1.-.82*ac); L.a*=1.-.7*ac; /* perto do poste a luz continua dourada */ col*=1.-mix(.10,.16,uN)*uRa*(1.-smoothstep(0.,.35,ray))*uDf; vec3 so=mix(mix(uSol,vec3(1.,.93,.80),.38),vec3(.60,.76,1.),uN); col*=vec3(1.)+so*(ray*mix(.34,.80,uN)+L.a*.14); col+=so*(ray*mix(.12+.20*(1.-g),.10+.17*(1.-g),uN)+L.a*.13); { vec3 k=max(col-.79,0.); col=min(col,vec3(.79))+.20*(1.-exp(-k/.20)); }
        if(ray>.12){ vec2 a=floor(s)+uW; float p;
          #ifdef LEVE
          a.y-=floor(uT*3.1); vec2 c=floor(a/31.); float h=hh(c+31.); vec2 z=a-c*31.-floor(h*vec2(29.,13.)+vec2(0.,9.)); p=(z.x==0.&&z.y==0.)?max(0.,sin(uT*1.4+h*50.)):0.;
          #else
          p=max(0.,po(a,3.1,29.,1.))+max(0.,po(a,5.3,53.,2.))*.8;
          #endif
          col+=mix(vec3(1.,.90,.62),vec3(.66,.82,1.),uN)*p*smoothstep(.12,.42,ray)*.85; } } // o chão acende e o ar brilha
      col=1.-(1.-clamp(col,0.,1.))*(1.-min(br*uBr,vec3(.95)));
      vec3 cu=col*col*(3.-2.*col); col=mix(col,cu,.24); g=dot(col,vec3(.3,.55,.15)); col=mix(vec3(g),col,1.04);
      col+=mix(vec3(-.012,.000,.022),vec3(.022,.008,-.020),smoothstep(.15,.8,g))*(1.-uN*.5); col=mix(col,col*vec3(1.07,1.0,.88)+vec3(.02,.004,0.),uQ);
      col=mix(col,mix(vec3(dot(col,vec3(.3,.55,.15))),col,.80)*vec3(.80,.87,.95),uRn);
      vec2 c=(v-.5)*vec2(1.,.92); float vi=uVi*smoothstep(.34,.86,length(c)); col*=1.-vi*mix(.26,.42,max(uN*.6,uIn));
      if(uLe>.01){ float le=uLe*smoothstep(.13,.52,length((v-uFo)*vec2(1.,.74))); col=mix(col,vec3(dot(col,vec3(.3,.55,.15)))*vec3(.58,.70,.88),le*.66); } // câmera lenta, enquanto se mira
      float dz=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453); o=vec4(clamp(col,0.,1.)+(dz-.5)/255.,co.a); }`);
  this.blitL = fs(this.blit.uniforms, this.blit.fragmentShader); this.blitL.defines = { LEVE: 1 }; // imagem leve: a mesma cor, de dia e de noite, sem os passos de brilho, névoa e raios
  // a cor é calculada uma vez por pixel de arte, em rt3, e a tela só amplia o resultado: um celular de tela fina faz um nono das contas, e nenhum degradê corta um pixel no meio
  this.rt3 = new THREE.WebGLRenderTarget(4, 4, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, generateMipmaps: false });
  // uA: a câmera está entre um ponto e outro da tela. Sem isto o chão só andava de ponto em ponto: 1, 2, 2, 1, 2, 2 por quadro, e no monitor do computador o vale inteiro tremia.
  // Aqui o ponto da tela que fica em cima da divisa de dois pontos da arte leva um pouco de cada cor, na medida certa. Parada, a câmera volta a cair em cheio na tela (PX.lisa), e nada é misturado
  this.amplia = fs({ t: { value: this.rt3.texture }, uS: { value: 1 }, uA: { value: 0 }, uO: V2(), uB: V2(), uM: V2(), uN: { value: 0 }, uC: { value: [0, 1, 2, 3, 4, 5, 6, 7, 8].map(() => new THREE.Vector3()) }, uX: { value: [0, 1, 2, 3, 4, 5, 6, 7, 8].map(() => new THREE.Vector4()) } }, `precision highp float; uniform sampler2D t; uniform float uS,uA; uniform int uN; uniform vec3 uC[9]; uniform vec4 uX[9]; uniform vec2 uO,uB,uM; out vec4 o; vec4 l4(vec2 p){ return texelFetch(t,ivec2(clamp(floor(p),vec2(0.),uM)),0); } bool eh(float a,float k){ return k>.96?a>.96||a<.6:abs(a-k)<.02; }
    bool perto(vec2 g){ for(int n=0;n<9;n++){ if(n>=uN) break; vec4 x=uX[n]; if(g.x>=x.x&&g.y>=x.y&&g.x<=x.z&&g.y<=x.w) return true; } return false; } // uX é o pedaço da tela em que cada camada está
    vec4 ve(vec2 g){ vec2 p=g/uS+uB; vec4 c=l4(p); float a0=c.a; // cada camada no seu passo, da frente para o fundo. Onde uma saiu do lugar, vale o vizinho
      for(int n=0;n<9;n++){ if(n>=uN) break; vec4 x=uX[n]; if(g.x<x.x||g.y<x.y||g.x>x.z||g.y>x.w) continue; vec4 q=l4((g+uC[n].xy)/uS+uB); if(eh(q.a,uC[n].z)) return q; if(eh(a0,uC[n].z)) c=q; }
      return c; }
    vec2 divisa(vec2 p){ vec2 a=floor(p-.5/uS), b=floor(p+.5/uS), k=clamp((p+.5/uS-b)*uS,0.,1.)*step(a+.5,b); return k*step(.004,k)*step(k,vec2(.996)); } // quanto deste ponto da tela já é do ponto de arte seguinte
    void main(){ vec2 g=gl_FragCoord.xy+uO, p=g/uS+uB;
      if(!perto(g)){ vec2 b=floor(p+.5); o=vec4(texture(t,clamp(b+clamp((p-b)*uS,-.5,.5),vec2(.5),uM+.5)/vec2(textureSize(t,0))).rgb,1.); return; } // só o chão: a placa de vídeo mistura as duas cores da divisa em uma leitura só. No meio do ponto, a cor sai inteira
      if(uA>.5||fract(uS+.001)>.01){ vec2 k=divisa(p); for(int n=0;n<9;n++){ if(n>=uN) break; vec2 q=(g+uC[n].xy)/uS+uB; if(eh(l4(q).a,uC[n].z)){ vec2 m=divisa(q); k=mix(k,m,step(.001,m)); break; } } // em cima de uma camada, vale a divisa dela
        if(k.x+k.y>0.){ vec2 h=.49*step(.001,k), a=g-h, b=g+h; vec3 A=ve(a).rgb, D=ve(b).rgb; if(k.x>0.&&k.y>0.){ A=mix(A,ve(vec2(b.x,a.y)).rgb,k.x); D=mix(ve(vec2(a.x,b.y)).rgb,D,k.x); o=vec4(mix(A,D,k.y),1.); } else o=vec4(mix(A,D,max(k.x,k.y)),1.); return; } }
      o=vec4(ve(g).rgb,1.); }`);
  // a mesma ampliação, só com a parte do chão
  this.ampliaC = fs(this.amplia.uniforms, `precision highp float; uniform sampler2D t; uniform float uS; uniform vec2 uO,uB,uM; out vec4 o; void main(){ vec2 p=(gl_FragCoord.xy+uO)/uS+uB, b=floor(p+.5); o=vec4(texture(t,clamp(b+clamp((p-b)*uS,-.5,.5),vec2(.5),uM+.5)/vec2(textureSize(t,0))).rgb,1.); }`);
  this.sc = new THREE.Scene(); this.q = new THREE.Mesh(_fsG, this.post); this.q.frustumCulled = false; this.sc.add(this.q); this.R = R; R.autoClear = false;
  // o mesmo material desenha peças soltas, peças repetidas (InstancedMesh) e pedaços do mapa. Cada tipo pede um programa, e o three.js refazia a escolha a cada troca, dezenas de vezes por quadro.
  // Aqui cada tipo ganha a sua cópia, que herda tudo do material de verdade: cor, opacidade e versão continuam sendo as dele
  // pl: o modelo tem placa de árvore? Só ela precisa do material que recorta pontos (MAT.arv). O resto usa o liso, que é mais leve
  const temPlaca = g => { const a = g.attributes.aux; if (!a) return g.pl = 0; const A = a.array; for (let i = 1; i < A.length; i += 2) if (A[i] > 49 && A[i] < 79) return g.pl = 1; return g.pl = 0; };
  const desenha = R.renderBufferDirect; let nid = 1e7; R.renderBufferDirect = function (cam, sc, geo, m, ob, gr) {
    if (Fixa.din) { if (!ob.isInstancedMesh && cam === sun.shadow.camera) geo = Fixa.magra(geo); }
    else if (m === MAT.std) { if (geo.pl === undefined ? temPlaca(geo) : geo.pl) m = MAT.arv; else if (sc === scene && ob.fxs && ob.fxs.s && !ob.isInstancedMesh) geo = Fixa.frente(ob, geo); }
    const c = geo.attributes.color, k = (ob.isInstancedMesh ? ob.instanceColor ? 3 : 1 : 0) + (m.vertexColors && c && c.itemSize === 4 ? 4 : 0) + (ob.isSkinnedMesh ? 64 : 0); if (m.pxk === undefined) { m.pxk = k; m.pxv = {}; } 
    // qm: de quem é a peça (PX.render marca quem está em PX.seg). A cópia usa o mesmo programa e só leva outro número
    const qm = ob.qm && (m.isMeshLambertMaterial || m.isMeshStandardMaterial) ? ob.qm : 0; if (qm || m.pxk !== k) { const e = k + qm * 8; let v = m.pxv[e]; if (!v) { const m0 = m; v = m.pxv[e] = Object.create(m); Object.defineProperty(v, 'id', { value: nid++ }); if (qm) { v.onBeforeCompile = (sh, r) => { m0.onBeforeCompile(sh, r); sh.uniforms.uQm = { value: qm }; }; v.customProgramCacheKey = () => m0.customProgramCacheKey(); } } m = v; }
    desenha.call(this, cam, sc, geo, m, ob, gr);
  };
};
// quantas unidades do mundo cabem na largura, conforme a tela
PX.resize = function (vw, vh) {
  const lv = this.leve = TV.leve(), dpr = lv ? Math.min(1, (window.devicePixelRatio || 1) * Stage.f) : TV.on ? Math.min(2, (window.devicePixelRatio || 1) * Stage.f) * (TV.folga ? 0.67 : 1) : Math.min(3, window.devicePixelRatio || 1), a = vw / vh, wide = Math.min(30, 13 * a); this.dpr = dpr; this.dw = Math.round(vw * dpr); this.dh = Math.round(vh * dpr);
  this.R.setPixelRatio(1); this.R.setSize(this.dw, this.dh, false); this.b0 = Math.max(1, Math.round(this.dw / wide / this.ppu)); this.base = this.b0 / this.k; this.min = Math.max(1, this.b0 * 0.5); const m = lv || TV.on ? this.min : Math.max(1, Math.min(this.min, this.longe() / 2, this.dela() / 2)); this.mn = m; /* o menor ponto que a folha do desenho alcança: menor que isto, a imagem não cobre a tela e a beirada estica */ const W = Math.ceil(this.dw / m) + 12, H = Math.ceil(this.dh / m) + 12; const e = n => Math.ceil(n / 4) * 4, W4 = e(W), H4 = e(H); this.rt.setSize(W4, H4); this.rt2.setSize(W4, H4); this.rt3.setSize(W4, H4); this.a1.setSize(W4 / 2, H4 / 2); this.a2.setSize(W4 / 2, H4 / 2); this.b1.setSize(W4 / 4, H4 / 4); this.b2.setSize(W4 / 4, H4 / 4); this.lz.setSize(W4 / 4, H4 / 4); this.lg.setSize(W4 / 4, H4 / 4); this.ls.setSize(W4, H4); this.blit.uniforms.uTam.value.set(W4, H4); this.first = 1; this.fit();
};
// com ponto de tamanho quebrado (2,5, por exemplo), a câmera anda de dois em dois pontos, e o resto fica para a ampliação: assim cada ponto do chão é sempre misturado do mesmo jeito, e o cenário não cintila enquanto anda
// placa desenhada ponto por ponto (árvore, planta), no desenho fino: cada ponto vira quatro, e o canto leva a cor de quem o cerca. O desenho é o mesmo, com a curva mais redonda. t é a folha de sempre, t2 a arredondada (PX.arredonda) e p o lugar na folha, em pontos
PX.quina = 'vec4 quina(sampler2D t, sampler2D t2, vec2 p, float k){ return k<1.5?texelFetch(t,ivec2(floor(p)),0):texelFetch(t2,ivec2(floor(p*2.)),0); }';
// a folha com a curva já arredondada, feita uma vez na abertura. Antes a placa de vídeo refazia esta conta, com cinco leituras, em cada ponto de cada copa e em todo quadro. c: a folha de sempre
PX.arredonda = function (c) {
  const W = c.width, H = c.height, A = c.getContext('2d').getImageData(0, 0, W, H), P = new Uint32Array(A.data.buffer), o = document.createElement('canvas'); o.width = W * 2; o.height = H * 2; const x = o.getContext('2d'), D = x.createImageData(W * 2, H * 2), Q = new Uint32Array(D.data.buffer);
  const em = (i, j) => { const v = P[clamp(j, 0, H - 1) * W + clamp(i, 0, W - 1)]; return v >>> 24 < 128 ? 0 : v; }, outro = (a, b) => { if (a === b) return false; const r = (a & 255) - (b & 255), g = (a >> 8 & 255) - (b >> 8 & 255), z = (a >> 16 & 255) - (b >> 16 & 255), t = (a >>> 24) - (b >>> 24); return r * r + g * g + z * z + t * t > 6.5; };
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const v = P[j * W + i], l = em(i - 1, j), r = em(i + 1, j), u = em(i, j - 1), d = em(i, j + 1), k = (j * W * 2 + i) * 2, um = (a, b, d0, e) => !outro(a, b) && outro(a, e) && outro(b, d0) ? a : v; if (l === r && u === d && l === u) { Q[k] = Q[k + 1] = Q[k + W * 2] = Q[k + W * 2 + 1] = v; continue; } Q[k] = um(l, u, r, d); Q[k + 1] = um(r, u, l, d); Q[k + W * 2] = um(l, d, r, u); Q[k + W * 2 + 1] = um(r, d, l, u); }
  x.putImageData(D, 0, 0); const t = new THREE.CanvasTexture(o); t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; t.colorSpace = THREE.NoColorSpace; return t;
};
PX.meio = function () { return Math.abs(this.s % 1 - 0.5) < 0.01 ? 2 : 1; };
PX.fit = function () { const s = this.s, q = this.meio(); this.W = (Math.ceil(this.dw / s / 2) + q) * 2; this.H = (Math.ceil(this.dh / s / 2) + q) * 2; };
PX.zoom = function (z, dt, snap) { // o zoom muda o tamanho do pixel, nunca o desenho. No desenho fino o ponto pode ter meio: 2,5, por exemplo, e amplia alisa a sobra
  this.sT = clamp(Math.round(this.b0 / z), Math.max(1, Math.ceil(this.b0 * 0.5)), Math.ceil(this.b0 * (z < 0.56 ? 2.6 : 1.7))) / this.k; if (this.k > 1 && this.sT < this.mn - 0.001) { this.fino(1, 1); this.zoom(z, dt, snap); return; } if (snap || this.first) { this.s = this.sT; this.first = 0; } else if (this.s !== this.sT) { const d = this.sT - this.s, k = Math.max(Math.abs(d) * dt * 6, this.base * dt * 0.35); this.s = Math.abs(d) <= k ? this.sT : this.s + Math.sign(d) * k; } this.fit();
};
PX.wide = function () { return this.dw / this.s / this.pp; }; PX.tall = function () { return this.dh / this.s / this.pp; };
// liga ou desliga o desenho fino. O enquadramento não muda: cada ponto fica com metade do tamanho
// liso: a câmera está se afastando ou chegando perto, e o movimento segue de onde estava
PX.fino = function (k, liso) { k = k > 1 ? 2 : 1; if (k === this.k) return; if (liso) this.s *= this.k / k; this.k = k; this.pp = this.ppu * k; this.base = this.b0 / k; this.post.uniforms.uK.value = U.kf.value = k; if (!liso) this.first = 1; };
// o desenho para uma distância que a pessoa escolhe com os dedos (Arrumar): de longe vale o de sempre, porque a folha do desenho fino não cobre a tela inteira
PX.finoEm = function (z) { const t = Math.round(this.b0 / z) / 2, m = this.mn - 0.001; this.fino(this.vale() > 1 && t >= m && (this.k > 1 || this.s / 2 >= m) ? 2 : 1, 1); };
// só com folga: a imagem leve da televisão e o aparelho que não segura os 60 quadros ficam com o desenho de sempre. z é a aproximação da câmera
// sem z, só importa se o aparelho aguenta
PX.cabe = function (z) { return !this.leve && !TV.on && Ritmo.nivel() < 2 && (z === undefined || this.ve2(Math.max(this.dela(), Math.round(this.b0 / z)) / 2)); };
// s: o tamanho do ponto. Menor que meio ponto de tela, ninguém enxerga
PX.ve2 = function (s) { return s >= 1 && s * viewW >= this.dw * 0.49; };
// o vale também tem o desenho fino (3.52), onde o ponto não fica pequeno demais para se ver. É a primeira coisa que sai quando o aparelho não segura os 60 quadros
PX.dela = function () { return Math.max(1, Math.round(this.b0 / Lente.LONGE)); };
PX.vale = function () { return !this.leve && !TV.on && Ritmo.nivel() < 1 && this.ve2(this.dela() / 2) ? 2 : 1; };
// o tamanho do ponto na distância do vale, sem mostrar mais que 44 unidades de largura nem 22,6 de altura
PX.longe = function () { return Math.max(1, Math.round(this.b0 / Lente.LONGE), Math.ceil(this.dw / this.ppu / 44), Math.ceil(this.dh / this.ppu / 22.6)); };
PX.look = function (x, y, z) {
  Fixa.cx = x; Fixa.cz = z - y * this.cos / this.sin;
  const p = this.pp, c = this.cam, X = x * p, Y = (y * this.cos - z * this.sin) * p, F = -y * this.sin - z * this.cos, q = this.meio(), sx = Math.floor(X / q) * q, sy = Math.floor(Y / q) * q; this.fx = X - sx; this.fy = Y - sy; this.sx = sx; this.sy = sy; const D = 95;
  c.position.set(sx / p, 0, 0).addScaledVector(this.up, sy / p).addScaledVector(this.fwd, F - D); c.up.set(0, 1, 0); c.rotation.set(-this.tilt, 0, 0); const w = this.W / 2 / p, h = this.H / 2 / p; c.left = -w; c.right = w; c.top = h; c.bottom = -h; c.updateProjectionMatrix(); c.updateMatrixWorld();
};
const _pp = new THREE.Vector3(), _p0 = new THREE.Vector3();
PX.toScreen = function (x, y, z) { _pp.set(x, y, z).project(this.cam); return [((_pp.x * this.W / 2 - this.fx) * this.s + this.dw / 2) / this.dpr, (this.dh / 2 - (_pp.y * this.H / 2 - this.fy) * this.s) / this.dpr, _pp.z]; };
PX.toNdc = function (cx, cy) { return { x: ((cx * this.dpr - this.dw / 2) / this.s + this.fx) / (this.W / 2), y: ((this.dh / 2 - cy * this.dpr) / this.s + this.fy) / (this.H / 2) }; };
// compila de uma vez, ainda na tela de carregamento, os programas de tudo o que já existe no mapa: senão cada um travaria um quadro na primeira vez que aparecesse
// amostra: um exemplo de cada desenho que só aparece depois (vulto de peixe, pombo, sombra do fogo). No Windows, montar um programa novo no meio do jogo parava a tela por um bom instante
PX.prepara = function (scene) { try { const am = new THREE.Group(), sp = pxSprite(2, 2, () => { }), pl = new THREE.PlaneGeometry(1, 1), pm = new THREE.Mesh(pl, new THREE.MeshBasicMaterial({ map: sp.material.map, transparent: true, depthWrite: false })); sp.material.depthTest = true; sp.material.alphaTest = 0.5; am.add(sp, pm); scene.add(am); this.R.setRenderTarget(this.rt); this.R.compile(scene, this.cam); scene.remove(am);
  { Lume.monta(); const c = new THREE.Scene(), o = P.body.cp, k = new THREE.SkinnedMesh(o.geometry, Lume.mtS[0]); k.skeleton = o.skeleton; c.add(new THREE.Mesh(pl, Lume.mt[0]), k); this.R.setRenderTarget(this.ls); this.R.compile(c, this.cam); } if (this.luzSc) { this.R.setRenderTarget(this.lg); this.R.compile(this.luzSc, this.cam); } this.R.setRenderTarget(null); } catch (e) { } };
const md4 = v => ((v % 4) + 4) % 4;
// v: um lugar na tela, em pontos, com fração. Enquanto anda, vale a fração, e o passo sai igual em todo quadro. Parado, vai de mansinho para o ponto inteiro mais perto, e o desenho fica nítido.
// Na imagem leve da televisão e no aparelho que não segura os 60 quadros, vale sempre o ponto inteiro
PX.lisa = function (k, v) {
  const L = this.lis || (this.lis = {}), q = L[k] || (L[k] = { v, r: Math.round(v), m: 0 }), d = Math.abs(v - q.v); q.v = v; if (q.m === 1 || Math.abs(v - q.r) >= 0.7) q.r = Math.round(v);
  q.m = this.leve || Ritmo.nivel() > 1 ? 0 : clamp(q.m + (d > 0.004 ? 0.25 : -0.1), 0, 1); const o = q.r + (v - q.r) * q.m; if (Math.abs(o - Math.round(o)) > 0.003) this.fra = 1; return o;
};
PX.render = function (scene) {
  Fixa.fq = Fixa.fq + 1 & 0xffffff;
  const R = this.R, W = this.W, H = this.H, ox = 2 + md4(this.sx - W / 2 - 2), oy = 2 + md4(this.sy - H / 2 - 2);
  for (const t of [this.rt, this.rt2]) { t.viewport.set(ox, oy, W, H); t.scissor.set(ox - 1, oy - 1, W + 2, H + 2); t.scissorTest = true; }
  if (U.night.value > 0.05 && this.who) { _pp.set(this.who.x, 0.9, this.who.z).project(this.cam); this.lamp.set(ox + (_pp.x + 1) * W / 2, oy + (_pp.y + 1) * H / 2, (this.who.veh ? 74 : this.raio || 52) * this.k); } else this.lamp.z = 0;
  { const w = this.who, f = this.furo.value; if (w && this.ve && U.foto.value < 0.5) { _pp.set(w.x, w.veh ? 0.8 : 0.95, w.z).project(this.cam); f.set(ox + (_pp.x + 1) * W / 2, oy + (_pp.y + 1) * H / 2, w.z, (w.veh ? 27 : PX.abreMais || 15) * this.k); } else f.w = 0; const a = this.mira, g = this.furo2.value; if (a && this.ve) { _pp.set(a.x, a.y === undefined ? 0.45 : a.y, a.z).project(this.cam); g.set(ox + (_pp.x + 1) * W / 2, oy + (_pp.y + 1) * H / 2, a.z, (a.r || 14) * this.k); } else g.w = 0; }
  // quem anda por conta própria é desenhado em cheio na grade, sempre com os mesmos pontos. O pedacinho que sobrou entra só na ampliação.
  // seg: lista de até cinco { L: peças que andam juntas, a, b: meia largura e meia fundura, h: altura, ry, cx, cz, r: [sobra em x, sobra na altura] de quem já vem em cheio }
  // n: em que ponto da grade a camada foi desenhada. d: o que sobrou. O lugar final na tela sai de PX.lisa, para o chão e para cada camada
  const sg = this.seg, fa = this.fa, au = this.amplia.uniforms, cs = au.uC.value, cx = au.uX.value, pu = this.post.uniforms, s0 = this.s, p0 = this.pp; this.fra = 0; const oX = this.lisa('x', (this.sx + this.fx) * s0) - this.sx * s0, oY = this.lisa('y', (this.sy + this.fy) * s0) - this.sy * s0; let nc = 0; const volta = [], dela = []; this.seg = this.fa = null;
  const um = (n, d, c, f, k, o) => (n - c) * s0 - o - this.lisa(k, (n + d - c - f) * s0), poe = (x, y, k) => { cx[nc].set(-1e5, -1e5, 1e5, 1e5); cs[nc++].set(x, y, k); };
  if (fa) poe(um(fa.n[2], fa.d[2], this.sx, this.fx, 'f2', oX), 0, 0.92); pu.uPn.value = 0;
  if (sg) for (const e of sg) {
    const i = pu.uPn.value; if (i > 4) break; const o = e.L[0], q = o.position, u = o.parent && o.parent !== scene ? o.parent.position : _p0, X = (q.x + u.x) * p0, Y = q.dot(this.up) * p0 + u.dot(this.up) * p0; let gX = Math.round(X), gY = Math.round(Y), gx = X - gX, gy = Y - gY; if (e.r) { [gx, gy] = e.r; } else for (const g of e.L) { const w = g.position, a = gx / p0, b = gy / p0 / this.cos; w.x -= a; w.y -= b; volta.push(w, a, b); }
    const a = e.ry || 0, id = e.id || i, l = (Math.max(e.a, e.b) * (e.ry === undefined ? 1.67 : 2) + Math.hypot(e.cx || 0, e.cz || 0)) * p0 * s0 + 2 * s0, x = (gX - this.sx) * s0, y = (gY - this.sy) * s0; if (Math.abs(x) - l > this.dw / 2) continue;
    for (const g of e.L) g.traverse(m => { if (m.isMesh) { m.qm = i + 1; dela.push(m); } });
    pu.uPn.value++; pu.uPe.value[i].set(q.x + u.x, q.z + u.z, Math.cos(a), Math.sin(a)); pu.uPm.value[i].set(e.cx || 0, e.cz || 0, e.a, e.b); poe(um(gX, gx, this.sx, this.fx, id + 'x', oX), um(gY, gy, this.sy, this.fy, id + 'y', oY), 0.8 - i * 0.04); cx[nc - 1].set(x - l, y - l, x + l, y + l + (e.h || 2.4) * p0 * s0);
  }
  if (fa) { poe(0, 0, 1); poe(um(fa.n[1], fa.d[1], this.sx, this.fx, 'f1', oX), 0, 0.84); poe(um(fa.n[0], fa.d[0], this.sx, this.fx, 'f0', oX), 0, 0.88); } pu.uFa.value = fa ? fa.z : 999; au.uN.value = nc;
  R.setRenderTarget(this.rt); R.setClearColor(scene.fog ? scene.fog.color : 0x88bd58, 1); R.clear(); Fixa.cw = W / 2 / this.pp + 3; Fixa.ch = H / 2 / this.pp / this.sin + 4; Fixa.desenha(scene, this.cam); Fixa.cw = Infinity; for (const o of dela) o.qm = 0; for (let i = 0; i < volta.length; i += 3) { volta[i].x += volta[i + 1]; volta[i].y += volta[i + 2]; }
  this.post.uniforms.uS.value.set(this.sx - ox - W / 2, this.sy - oy - H / 2); this.post.uniforms.uTo.value = oy + H - 1; { const c = this.cam, U0 = c.position.dot(this.up), F0 = c.position.dot(this.fwd), px = 1 / this.pp; pu.uCh.value.set(px, U0 - (oy + H / 2) * px, F0 + 1); pu.uCx.value = c.position.x - (ox + W / 2) * px; } this.q.material = this.leve || Ritmo.nivel() > 1 ? this.postL : this.post; this.rt2.viewport.set(0, 0, this.rt2.width, this.rt2.height); R.setRenderTarget(this.rt2); R.render(this.sc, _fsCam);
  this.lim.value.set(ox, oy, ox + W - 1, oy + H - 1); const go = (m, rt, f) => { this.q.material = m; if (f) f(m.uniforms); R.setRenderTarget(rt); R.render(this.sc, _fsCam); }, a = this.a1, b = this.b1, nt = U.night.value, z = this.clima || {}, nv = Ritmo.nivel(), lv = this.leve || nv > 1; // sem brilho nem reflexo: na televisão e em aparelho que não segura os 60 quadros
  const bk = this.k; this.blit.uniforms.uBk.value = 1 / bk; /* no desenho fino, o brilho usa a mesma medida do vale: um ponto dele para cada quatro */ for (const [t, k] of [[a, 2 * bk], [this.a2, 2 * bk], [b, 4 * bk], [this.b2, 4 * bk], [this.lz, 4]]) { t.scissor.set(0, 0, Math.min(t.width, Math.ceil((ox + W) / k) + 10), Math.min(t.height, Math.ceil((oy + H) / k) + 10)); t.scissorTest = true; } // só a parte que aparece, com uma folga para o borrado
  if (!lv) {
  go(this.desce, a, u => { u.uK.value = bk; u.uTh.value = z.dentro ? .88 : lerp(.86, .70, nt); }); // a1: imagem pela metade, com o brilho guardado no alfa
  go(this.mancha, this.b2, u => { u.t.value = a.texture; u.uP.value = 1; u.uD.value.set(1.6 / a.width, 0); }); go(this.mancha, b, u => { u.t.value = this.b2.texture; u.uP.value = 0; u.uD.value.set(0, 1.5 / b.height); }); go(this.mancha, this.b2, u => { u.t.value = b.texture; u.uD.value.set(2.2 / b.width, 0); }); go(this.mancha, b, u => { u.t.value = this.b2.texture; u.uD.value.set(0, 2 / b.height); });
  go(this.mancha, this.a2, u => { u.t.value = a.texture; u.uD.value.set(.8 / a.width, 0); }); go(this.mancha, a, u => { u.t.value = this.a2.texture; u.uD.value.set(0, .8 / a.height); });
  }
  { const g = this.lg; g.viewport.set(ox / 4, oy / 4, W / 4, H / 4); g.scissorTest = false; R.setRenderTarget(g); R.setClearColor(0, 0); R.clear(); if (nt > .03 && (!z.dentro || Lume.din.length) && this.luzSc) R.render(this.luzSc, this.cam);
    const s = this.ls, B = this.blit.uniforms; B.uFs.value = 0; if (Lume.n) { s.viewport.set(ox, oy, W, H); s.scissor.set(ox - 1, oy - 1, W + 2, H + 2); s.scissorTest = true; R.setRenderTarget(s); R.clear(); if (Lume.desenha(R, this.cam)) B.uFs.value = 1; } }
  { const pp = this.pp, cx = this.sx / pp, cy = this.sy / pp, a = z.ang || 0, dx = cx - (this.rcx || 0), dy = cy - (this.rcy || 0), F = this.rf || (this.rf = new THREE.Vector2()), E = clamp(320 * this.k / Math.sqrt(W * H), .5, 1.1); this.rcx = cx; this.rcy = cy; if (Math.abs(dx) + Math.abs(dy) < 8) { F.x += (dx * Math.cos(a) - dy * Math.sin(a)) * 1.12 * E; F.y += (dx * Math.sin(a) + dy * Math.cos(a)) * 1.12 * E; }
    const us = this.post.uniforms.uS.value, l0 = this.l0 || (this.l0 = new THREE.Vector2()); if (!(lv || nv) || (this.qc = !this.qc)) l0.copy(us), go(this.ceu, this.lz, u => { u.uS.value.copy(this.post.uniforms.uS.value); u.uC.value = lv ? 0 : z.nuvem || 0; u.uR.value = z.raio || 0; u.uA.value = a; u.uPp.value = pp; u.uH.value = H / pp / 2; u.uE.value = E; u.uP.value.set(W / pp / 2, H / pp / 2); u.uW.value.set(cx, cy); u.uF.value.copy(F); }); { const d = this.blit.uniforms.uDl.value.copy(us).sub(l0); if (Math.abs(d.x) + Math.abs(d.y) > 40) d.set(0, 0); d.divide(this.blit.uniforms.uTam.value); } } // quadro em que o céu não foi refeito: a luz do anterior anda junto com o chão
  this.q.material = lv ? this.blitL : this.blit; const s = this.s, V = this.amplia.uniforms, u = this.blit.uniforms, hx = Math.floor(this.dw / 2), hy = Math.floor(this.dh / 2); u.uBr.value = z.brilho === undefined ? .5 : z.brilho; u.uQ.value = z.ouro || 0; u.uIn.value = z.dentro ? 1 : 0; u.uPi.value = z.dentro && Lume.din.length ? Lume.casa : 0; u.uDf.value = z.dentro ? 0 : 1; u.uRn.value = z.chuva || 0; u.uRa.value = z.raio || 0; u.uW.value.copy(this.post.uniforms.uS.value); if (z.sol) u.uSol.value.copy(z.sol);
  { u.uS.value = 1; u.uO.value.set(0, 0); u.uB.value.set(0, 0); u.uM.value.set(this.rt2.width - 1, this.rt2.height - 1); const g = this.rt3; g.viewport.set(0, 0, g.width, g.height); g.scissor.set(ox - 1, oy - 1, W + 2, H + 2); g.scissorTest = true; R.setRenderTarget(g); R.render(this.sc, _fsCam); this.q.material = this.amplia; }
  V.uS.value = s; V.uA.value = this.fra; V.uO.value.set(oX - hx, oY - hy); V.uB.value.set(ox + W / 2, oy + H / 2); V.uM.value.set(Math.min(this.rt2.width, ox + W) - 1, Math.min(this.rt2.height, oy + H) - 1); R.setRenderTarget(null);
  // a tela inteira é ampliada pela conta curta, que serve para tudo o que é chão. A comprida, que separa quem anda do que está atrás, só passa nos pedaços em que há alguém
  const X = V.uX.value, n = V.uN.value, L = []; for (let i = 0; i < n; i++) { const e = X[i], a = Math.max(0, Math.floor(e.x - V.uO.value.x) - 1), b = Math.max(0, Math.floor(e.y - V.uO.value.y) - 1), c = Math.min(this.dw, Math.ceil(e.z - V.uO.value.x) + 2), d = Math.min(this.dh, Math.ceil(e.w - V.uO.value.y) + 2); if (c <= a || d <= b) continue; const q = L.find(q => a < q[2] && c > q[0] && b < q[3] && d > q[1]); if (q) { q[0] = Math.min(q[0], a); q[1] = Math.min(q[1], b); q[2] = Math.max(q[2], c); q[3] = Math.max(q[3], d); } else L.push([a, b, c, d]); }
  if (L.some(q => (q[2] - q[0]) * (q[3] - q[1]) > this.dw * this.dh * .4)) { R.render(this.sc, _fsCam); return; }
  this.q.material = this.ampliaC; R.render(this.sc, _fsCam); if (L.length) { this.q.material = this.amplia; R.setScissorTest(true); for (const q of L) { R.setScissor(q[0], q[1], q[2] - q[0], q[3] - q[1]); R.render(this.sc, _fsCam); } R.setScissorTest(false); }
};
