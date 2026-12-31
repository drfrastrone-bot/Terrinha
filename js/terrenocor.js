'use strict';
// ============================================================
// terrenocor.js — a pintura do chão novo, ponto por ponto: pisos com cor, canteiros, o barranco, a margem e a água (3.54)
//   Terreno.m: o plano do chão com tudo o que a fazenda pintou · Terreno.ma: a água, no mesmo jeito do rio e do lago, com reflexo
//   G é o ponto de arte (js/world.js, GPX) e wp o lugar no mundo. sd é a distância até a beira, em metros: positiva dentro do buraco
// ============================================================
{
  const PY = PX.ppu * PX.sin, f1 = n => n.toFixed(5), v = h => { const c = new THREE.Color(h); return `vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`; }, WT = CW * 2, HT = (CHH + SOBRA) * 2;
  // o que os dois materiais usam: onde está cada ponto, a distância da beira e o que é cada casa
  const LE = `
  uniform sampler2D uC2,uId,uAg; uniform float uFill,uPv;
  vec2 uvT(vec2 p){ return (p-vec2(${f1(FZ.x0)},${f1(FZ.z0)}))/vec2(${f1(FZ.w)},${f1(ALT + SOBRA / 2)}); }
  // a casa que manda neste ponto: as quatro mais perto votam, e a divisa sai em curva
  vec4 vota(vec2 wp){ vec2 p=uvT(wp)*vec2(${f1(WT)},${f1(HT)})-.5, i=floor(p), f=p-i; ivec2 q=ivec2(i); vec4 a=texelFetch(uId,q,0), b=texelFetch(uId,q+ivec2(1,0),0), c=texelFetch(uId,q+ivec2(0,1),0), d=texelFetch(uId,q+ivec2(1,1),0); vec4 w=vec4((1.-f.x)*(1.-f.y),f.x*(1.-f.y),(1.-f.x)*f.y,f.x*f.y);
    #define IG(m,n) step(distance(m,n),.001)
    vec4 s=vec4(w.x+w.y*IG(a,b)+w.z*IG(a,c)+w.w*IG(a,d), w.y+w.x*IG(b,a)+w.z*IG(b,c)+w.w*IG(b,d), w.z+w.x*IG(c,a)+w.y*IG(c,b)+w.w*IG(c,d), w.w+w.x*IG(d,a)+w.y*IG(d,b)+w.z*IG(d,c));
    if(s.x>=s.y&&s.x>=s.z&&s.x>=s.w) return a*255.; if(s.y>=s.z&&s.y>=s.w) return b*255.; return s.z>=s.w?c*255.:d*255.; }
  // igual, mas só entre as casas do tipo pedido: 1 piso de sempre, 2 piso novo, 3 canteiro, 4 água
  float gen(float t){ return t<.5?0.:t<4.5?1.:t<8.5?2.:t<9.5?5.:t<10.5?4.:t<14.5?2.:3.; }
  vec4 votaG(vec2 wp, float g){ vec2 p=uvT(wp)*vec2(${f1(WT)},${f1(HT)})-.5, i=floor(p), f=p-i; ivec2 q=ivec2(i); vec4 m=vec4(0.); float mw=-1.; for(int y=-1;y<=2;y++) for(int x=-1;x<=2;x++){ vec4 a=texelFetch(uId,q+ivec2(x,y),0)*255.; if(gen(a.r)!=g) continue; float w=-distance(vec2(float(x),float(y)),f); if(mw==-1.||w>mw){ mw=w; m=a; } } return m; }
  float sdA(vec2 wp){ return (texture2D(uC2,uvT(wp)).b*255.-128.)/64.; }
  float margA(vec2 wp){ return max(0.,texture2D(uId,uvT(wp)).a*255.-1.); }
  // a beira nunca é uma linha reta: a de capim e a de areia balançam mais que a de pedra
  float ondA(vec2 G, float mg){ return (vn(G*.16+7.)-.5)*(mg>.5&&mg<1.5?.10:.24)+(vn(G*.5+31.)-.5)*(mg>.5&&mg<1.5?.03:.07); }
  const float PZ=${f1(1 / PY)}; // um ponto de arte para cima, em metros
  `;
  const PAL = `uniform vec3 uPal[16]; vec3 tom(float c, vec3 b){ return c<.5?b:uPal[int(c+.5)]; }
  // pedrinhas de tamanhos diferentes: x é a distância até a divisa, y o sorteio de cada pedra
  vec2 seixo(vec2 g, vec2 e, float j){ vec2 q=g/e, i=floor(q), f=q-i; float a=9., b=9., id=0.; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 o=vec2(float(x),float(y)), h=vec2(h21(i+o+3.),h21(i+o+19.)); vec2 r=o+.5+(h-.5)*j-f; float d=dot(r,r); if(d<a){ b=a; a=d; id=h21(i+o+57.); } else if(d<b) b=d; } return vec2(sqrt(b)-sqrt(a),id); }
  `;
  // cada piso novo: c é a cor escolhida, bd a beirada, t quanto o ponto está dentro
  const NOVO = `
  vec3 pisoN(float ti, float c, vec2 G, vec2 wp, bool bd, float t, float su){ float r=h21(G); vec3 o;
    if(ti<6.5){ /* areia */ vec3 b=tom(c,${v(0xe8cf98)}); if(bd) return b*(su>.5?.70:.82); o=b; float n=vn(G*.045)*.6+vn(G*.17+4.)*.4; o*=n<.36?.955:n>.66?1.04:1.; float w=fract(G.y*.115+vn(G*vec2(.035,.09))*2.6); if(w<.13&&vn(G*.06+40.)>.42) o*=.93; else if(w<.24&&vn(G*.06+40.)>.42) o*=1.045; if(r>.975) o*=1.13; else if(r<.02) o*=.86;
      vec2 cs=vec2(37.,29.), ci=floor(G/cs), l=floor(G)-ci*cs-floor(vec2(h21(ci+2.)*30.,h21(ci+8.)*24.)); if(h21(ci+44.)>.80&&l.x>=0.&&l.x<=2.&&l.y>=0.&&l.y<=1.&&!(l.y<.5&&l.x!=1.)) o=l.y<.5?vec3(.93,.83,.74):vec3(.80,.56,.48); return o; }
    if(ti<7.5){ /* laje no gramado: cada pedra inteira, com o capim entre elas */ vec2 cs=vec2(17.,13.); float li=floor(G.y/cs.y); vec2 g=vec2(G.x+mod(li,2.)*8.+floor(h21(vec2(li,5.))*5.),G.y), id=vec2(floor(g.x/cs.x),li), q=g-id*cs; vec2 m=(id+.5)*cs; m.x-=mod(li,2.)*8.+floor(h21(vec2(li,5.))*5.); if(texture2D(uC2,uvT(m/vec2(${f1(PX.ppu)},${f1(PY)}))).r<.56) discard;
      float a=1.+floor(h21(id+3.)*2.5), e=1.+floor(h21(id+9.)*2.5), x=q.x-a, y=q.y-e, w=cs.x-a-1.-floor(h21(id+13.)*2.5), h=cs.y-e-1.-floor(h21(id+17.)*1.6); float R=3.2, dx=max(abs(x-w*.5)-(w*.5-R),0.), dy=max(abs(y-h*.5)-(h*.5-R*.8),0.), s=length(vec2(dx,dy*1.25))-R; if(s>.35) discard; if(x<0.||y<0.) discard; o=tom(c,${v(0xc4bfb2)})*(.88+.24*h21(id+23.)); if(s>-.75) o*=y>h*.5?.52:.72; else if(y<1.6) o*=1.13; else if(y>h-2.6) o*=.86; else { float n=vn(G*.24+id*7.); o*=n<.34?.93:n>.70?1.05:1.; if(r>.965) o*=.84; } return o; }
    if(ti<8.5){ /* espinha de peixe */ vec3 b=tom(c,${v(0xbb5f45)}); if(bd) return b*(su>.5?.36:.50); vec2 g=vec2(G.x/4.,G.y/3.), i=floor(g), f=(g-i)*vec2(4.,3.); float k=mod(i.x-i.y,4.); vec2 id=k<.5?i:k<1.5?i-vec2(1.,0.):k<2.5?i-vec2(0.,1.):i; if(k>2.5) id=i; o=b*(.80+.36*h21(id+(k<1.5?0.:50.))); bool jt=k<1.5?(f.y<1.||(k<.5&&f.x<1.)):(f.x<1.||(k>2.5&&f.y<1.)); if(jt) o=b*.42+vec3(.07,.065,.055); else if(k<1.5?f.y<2.:(k>2.5&&f.y<2.)) o*=1.10; return o; }
    if(ti<11.5){ /* cascalho */ vec3 b=tom(c,${v(0xbdb5a6)}); vec2 s=seixo(G,vec2(4.6,3.6),.9); o=b*(.74+.44*s.y); if(s.x<.17) o=b*.40; else { vec2 s2=seixo(G+vec2(0.,1.),vec2(4.6,3.6),.9); if(s2.y!=s.y||s2.x<.17) o*=.84; vec2 s3=seixo(G-vec2(0.,1.),vec2(4.6,3.6),.9); if(s3.x<.17) o*=1.13; } if(bd) o*=su>.5?.60:.76; return o; }
    if(ti<12.5){ /* caco de pedra */ vec3 b=tom(c,${v(0xada697)}); if(bd) return b*(su>.5?.42:.56); vec2 s=seixo(G,vec2(14.,10.5),.82); if(s.x<.085) return b*.46+vec3(.02,.018,.012); o=b*(.82+.32*s.y); vec2 s3=seixo(G-vec2(0.,1.),vec2(14.,10.5),.82); if(s3.x<.085) o*=1.12; else { float n=vn(G*.21+s.y*40.); o*=n<.33?.94:n>.70?1.045:1.; } if(r>.975) o*=.85; return o; }
    if(ti<13.5){ /* ladrilho hidráulico: um desenho por metro */ vec3 b=tom(c,${v(0x4f7fb8)}), cr=vec3(.86,.80,.67); if(bd) return b*(su>.5?.34:.48); vec2 cs=vec2(16.,12.), id=floor(G/cs), q=floor(G-id*cs), p=(q+.5)/cs*2.-1.; vec2 a=abs(p); if(q.x<1.||q.y<1.) return cr*.62; float d=a.x+a.y, k=length(1.-a); o=cr*(.95+.08*h21(id)); if(k<.42) o=b*.80; else if(k<.58) o=cr*.97; else if(k<.74) o=b; if(d<.30) o=vec3(.78,.42,.16); else if(d<.52) o=b*.86; else if(d<.66) o=cr; if(q.y<2.) o*=1.06; if(h21(id+5.)>.90) o*=.94; return o; }
    /* deque de tábuas largas */ vec3 b=tom(c,${v(0xa8744a)}); float ro=floor(G.x/6.), of=floor(h21(vec2(ro,3.))*34.); vec2 q=vec2(mod(G.x,6.),mod(G.y+of,38.)), id=vec2(ro,floor((G.y+of)/38.)); if(bd) return b*(su>.5?.34:.46); o=b*(.86+.26*h21(id)); if(q.x<1.) o*=.56; else if(q.y<1.) o*=.60; else if(q.x<2.) o*=1.10; else { if(vn(vec2(G.x*.9+id.x*3.,G.y*.13+id.y*9.))>.66) o*=.90; if((q.y>1.&&q.y<3.||q.y>35.)&&(q.x==2.||q.x==5.)) o*=.62; } return o; }
  // tábuas da passarela: atravessadas no sentido de quem anda
  vec3 tabP(vec2 G, float dv){ float k=dv>.5?G.y:G.x, l=dv>.5?4.:5., ro=floor(k/l), q=k-ro*l; vec3 o=${v(0xa97748)}*(.84+.30*h21(vec2(ro,17.))); if(q<1.) o*=.50; else if(q<2.) o*=1.12; else if(vn(dv>.5?vec2(G.x*.12,ro*3.):vec2(ro*3.,G.y*.14))>.64) o*=.90; return o; }
  // canteiro: terra fofa em leiras, e a borda escolhida
  vec3 terraC(vec2 G, vec2 wp, float bo, float t, float su){ float r=h21(G); vec3 o=${v(0x6a4630)}; float n=vn(G*.11)*.6+vn(G*.31+9.)*.4; o*=n<.38?.84:n>.62?1.14:1.; float y=mod(G.y,7.); o*=y<1.?1.16:y>5.?.82:1.; if(r>.965) o*=1.32; else if(r<.03) o*=.70;
    if(bo<.5) return t<.52?GA*.42+vec3(.05,.022,.008):o; if(t<.80&&t>.52) return o*.62; if(t>=.80) return o;
    if(bo<1.5){ vec2 s=seixo(G,vec2(5.,3.8),.6); vec3 p=vec3(.62,.59,.53)*(.80+.40*s.y); vec2 s3=seixo(G-vec2(0.,1.),vec2(5.,3.8),.6), s2=seixo(G+vec2(0.,1.),vec2(5.,3.8),.6); if(s.x<.14) p=vec3(.17,.14,.11); else if(s3.x<.14) p*=1.18; else if(s2.x<.14) p*=.74; return p; }
    if(bo<2.5){ float k=mod(floor(G.x)+floor(G.y*1.0),4.); vec3 p=${v(0xbc5a40)}*(.84+.30*h21(vec2(floor((G.x+G.y)/4.),3.))); return k<1.?p*.45:k<2.?p*1.16:p; }
    float k=mod(floor(G.x),3.); vec3 p=${v(0x9a6a3e)}*(.82+.34*h21(vec2(floor(G.x/3.),9.))); if(su>.5&&t<.44) return p*.46; return k<1.?p*.56:k<2.?p*1.10:p; }
  `;
  Terreno.GLN = PAL + NOVO.replace(/if\(texture2D\(uC2[^;]*discard;/, ''); // para as miniaturas (js/pincel.js)
  // ---------- o chão ----------
  Terreno.material = function () {
    const cores = PISOC.map(c => c ? new THREE.Color(c[1]) : new THREE.Color(0xffffff)), C0 = `vec2(${f1(FZ.x0)},${f1(FZ.z0)})`, TM = `vec2(${f1(FZ.w)},${f1(ALT + SOBRA / 2)})`, m = this.m = PX.liso(new THREE.MeshLambertMaterial({ color: 0xffffff, polygonOffset: true, polygonOffsetFactor: -0.75, polygonOffsetUnits: -8 })), un = sh => { sh.uniforms.uC2 = { value: this.tc }; sh.uniforms.uId = { value: this.ti }; sh.uniforms.uAg = { value: this.tg }; sh.uniforms.uFill = this.uf; sh.uniforms.uPv = this.up; sh.uniforms.uKf = U.kf; };
    m.onBeforeCompile = sh => { molhado(sh); un(sh); sh.uniforms.uCh = { value: Sitio.tex }; sh.uniforms.uEst = U.est; sh.uniforms.uPal = { value: cores }; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vXz;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvXz=(modelMatrix*vec4(position,1.)).xz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vXz; uniform sampler2D uCh; uniform vec4 uEst;\n' + GPX + LE + PAL + NOVO).replace('#include <color_fragment>', `
      { vec2 G=gpx(vXz), wp=(G+.5/uKf)/vec2(${PX.ppu.toFixed(1)},${f1(PY)}); { float s=1.-smoothstep(23.,38.,wp.x); if(wp.y>${ROAD_Z.toFixed(2)}+${(RZF - ROAD_Z).toFixed(2)}*s-1.96-.4*s) discard; }
        vec4 c=texture2D(uCh,uvT(wp)), e=texture2D(uC2,uvT(wp)), id=vota(wp); vec3 o; bool feito=false, seco=true; float r=h21(G);
        // ---- a passarela fica por cima da água
        if(gen(id.r)==5.){ float dv=mod(id.g,2.); o=tabP(floor(G),dv); vec4 a=vota(wp-vec2(1.1/${f1(PX.ppu)},0.)), b=vota(wp+vec2(1.1/${f1(PX.ppu)},0.)), n=vota(wp-vec2(0.,PZ*1.1)), s=vota(wp+vec2(0.,PZ*1.1)); if(gen(a.r)==4.||gen(b.r)==4.||gen(n.r)==4.) o*=.66; if(gen(s.r)==4.) o*=1.16; feito=true; seco=false; }
        else {
          // ---- o buraco, o barranco e a margem
          float sd=sdA(wp); if(sd>-1.2){ float mg=margA(wp), w=ondA(G,mg); sd+=w; if(gen(id.r)==4.&&sd<=0.) sd=max(sd,-.02);
            if(sd>0.){ vec4 g=texture2D(uAg,uvT(wp)); bool dr=g.b>.5&&uPv<.5; float H=mg<.5?5.:mg<1.5?6.:3., n=0.; if(dr) H=9.; for(float k=1.;k<=9.;k+=1.){ if(k>H) break; vec2 q=wp-vec2(0.,PZ*k); if(sdA(q)+ondA(G-vec2(0.,k),mg)<=0.){ n=k; break; } }
              // debaixo da passarela não há barranco à vista: só a sombra dela, e a tábua da frente
              vec4 up=vota(wp-vec2(0.,PZ*1.2)); if(gen(up.r)==5.){ o=${v(0x5a3a20)}; feito=true; }
              else if(n>.5){ feito=true; if(mg<.5){ o=n<1.5?GA*.62*capimE(uEst):n<2.5?(h21(vec2(floor(G.x),3.))>.52?GA*.44*capimE(uEst):vec3(.120,.050,.020)):n<4.5?vec3(.245,.112,.042):vec3(.175,.080,.034); if(n>2.5&&h21(floor(G/vec2(3.,2.)))>.80) o*=1.32; }
                else if(mg<1.5){ float li=floor((n-1.)/3.), of=li*4.+floor(h21(vec2(li,2.))*3.), q=mod(floor(G.x)+of,8.); float i=floor((floor(G.x)+of)/8.); o=vec3(.44,.42,.38)*(.80+.40*h21(vec2(i,li+4.))); float y=mod(n-1.,3.); if(q<1.||y>1.5) o*=.50; else if(y<.5) o*=1.22; }
                else o=n<1.5?vec3(.62,.47,.24):n<2.5?vec3(.50,.36,.17):vec3(.37,.26,.12); if(dr&&n>H-3.5) o*=.80; if(dr&&mg>=.5&&n>3.5) o=vec3(.175,.080,.034); }
              else if(dr){ // cavado e ainda seco: terra úmida, com as marcas da pá
                if(uFill>.001&&sd>max(0.,(1.-uFill)*3.2-.3)) discard; o=vec3(.165,.078,.036); float n=vn(G*.10)*.55+vn(G*.27+9.)*.45; o*=n<.36?.78:n<.50?.92:n>.68?1.26:1.06; vec2 cs=vec2(9.,7.), ci=floor(G/cs), l=floor(G)-ci*cs-floor(vec2(h21(ci+5.)*6.,h21(ci+15.)*5.)); float z=h21(ci+25.); if(z>.52&&l.x>=0.&&l.x<=1.+step(.8,z)&&l.y>=0.&&l.y<=1.) o*=l.y<.5?1.45:.66; else if(r>.985) o*=1.4; if(uFill>.001&&sd>max(0.,(1.-uFill)*3.2-.3)-.12) o*=.62; feito=true; }
              else discard; }
            else { // a margem, por fora
              float dk=e.a; if(dk<.22){ if(mg<.5){ if(sd>-1.25/${f1(PX.ppu)}){ o=GA*.52*capimE(uEst); feito=true; } }
                else if(mg<1.5){ if(sd>-.30){ vec2 s=seixo(G,vec2(6.4,4.8),.55); vec3 p=vec3(.60,.575,.52)*(.76+.44*s.y); vec2 s3=seixo(G-vec2(0.,1.),vec2(6.4,4.8),.55), s2=seixo(G+vec2(0.,1.),vec2(6.4,4.8),.55); if(s.x<.13) p=sd>-.24?vec3(.15,.13,.10):GA*.5*capimE(uEst); else if(s3.x<.13) p*=1.20; else if(s2.x<.13) p*=.72; o=p; feito=true; } }
                else if(sd>-.62){ vec3 a=${v(0xe8cf98)}; o=sd>-.14?a*.74:sd>-.54?a*(vn(G*.17)<.38?.95:1.):vec3(.505,.268,.098)*.9; if(r>.97) o*=1.1; feito=true; } } } } }
        // ---- a marca de cal de quem ainda vai cavar
        if(!feito&&uPv<.5){ float sm=(texture2D(uAg,uvT(wp)).a*255.-128.)/64.; if(texture2D(uAg,uvT(wp)).a>.004&&sm>-.10){ float w=ondA(G,0.)*.5; if(abs(sm+w)<.055&&mod(floor(G.x)+floor(G.y),7.)<5.){ o=vec3(.86,.85,.80); feito=true; } else if(sm+w>0.){ float n=vn(G*.021)*.62+vn(G*.074+9.)*.38; o=(n<.40?GB:n<.60?GC:GC*1.06)*capimE(uEst)*(mod(floor(G.x)+floor(G.y*1.4),6.)<1.?1.10:1.); feito=true; } } }
        if(!feito){
          float mo=max(c.r,max(c.g,max(c.b,c.a))), t=c.r+c.g+c.b+c.a+e.r+e.g+e.a; bool canto=e.g>=max(mo,e.r), novo=!canto&&e.r>mo, te=!canto&&!novo&&c.r>=mo; if(max(mo,max(e.r,e.g))<.04) discard; vec4 cn=texture2D(uCh,uvT(wp-vec2(0.,.30))), en=texture2D(uC2,uvT(wp-vec2(0.,.30))); float su=cn.r+cn.g+cn.b+cn.a+en.r+en.g+en.a>t+.10?1.:0.;
          if(te) t+=(vn(G*.30)*.65+h21(floor(G/2.))*.35-.5)*.20*step(t,.75); if(canto){ vec4 q=votaG(wp,3.); if(q.b<.5) t+=(vn(G*.30)-.5)*.22*step(t,.75); } if(t<(te?.31:.37)) discard; bool bd=t<(te?.60:.52); vec4 iv=votaG(wp,novo?2.:1.);
          if(canto){ vec4 q=votaG(wp,3.); o=terraC(G,wp,q.b,min(t,.37+(e.g-max(mo,e.r))*.9),su); }
          else if(novo) o=pisoN(iv.r,iv.g,floor(G),wp,bd,t,su);
          else if(te){ if(bd) o=orla((t-.37)*17.,su<.5&&cn.r+cn.g+cn.b+cn.a+en.r+en.g+en.a<t-.16?1.:0.,G,uEst); else { o=${v(0xdcae74)}; float n=vn(G*.05)*.6+vn(G*.19+4.)*.4, q=n+(r-.5)*.06; o*=q<.38?.955:q>.64?1.045:1.; vec2 ci=floor(G/vec2(9.,7.)), l=G-ci*vec2(9.,7.)-floor(vec2(h21(ci)*6.,h21(ci+5.)*5.)); float z=h21(ci+11.); if(z>.80&&l.y>=0.&&l.y<=1.&&l.x>=0.&&l.x<=1.+step(.8,z)) o*=l.y<.5?1.13:.80; } }
          else if(c.g>=c.b&&c.g>=c.a){ vec3 b=tom(iv.g,${v(0xddd6c8)}); if(bd) o=iv.g<.5?${v(0xb7ae9c)}:b*.68; else { o=b; vec2 t2=mod(G,vec2(20.,14.)), id2=floor(G/vec2(20.,14.)); o*=vec3(.86,.86,.88)*(.97+.05*h21(id2)); if(t2.x<1.||t2.y<1.) o*=.86; else if(t2.y<2.) o*=1.05; } }
          else if(c.b>=c.a){ vec3 b=tom(iv.g,${v(0xc4694a)}); if(bd) o=iv.g<.5?${v(0x7c3d28)}:b*.42; else { float ro=floor(G.y/4.); vec2 q=vec2(mod(G.x+mod(ro,2.)*4.,8.),mod(G.y,4.)); vec2 id2=vec2(floor((G.x+mod(ro,2.)*4.)/8.),ro); o=b*(.84+.30*h21(id2)); if(q.x<1.||q.y<1.) o=iv.g<.5?${v(0xa58a72)}:b*.55+vec3(.05); else if(q.y<2.) o*=1.10; } }
          else { vec3 b=tom(iv.g,${v(0xb9834a)}); if(bd) o=iv.g<.5?${v(0x6b4323)}:b*.38; else { float ro=floor(G.y/5.), w=26., of=floor(h21(vec2(ro,3.))*w); vec2 q=vec2(mod(G.x+of,w),mod(G.y,5.)); vec2 id2=vec2(floor((G.x+of)/w),ro); o=b*(.86+.24*h21(id2)); if(q.y<1.) o*=.62; else if(q.x<1.) o*=.68; else if(q.y<2.) o*=1.10; else if(h21(floor(G/vec2(4.,1.)))>.88) o*=.90; } } }
        diffuseColor.rgb*=o; }` + MOLHA); }; m.customProgramCacheKey = () => 'soloterreno';
    // ---------- a água: as mesmas cores, a mesma malha de luz e o mesmo reflexo do rio (js/world.js) ----------
    this.ma = new THREE.ShaderMaterial({ transparent: true, blending: THREE.NoBlending, polygonOffset: true, polygonOffsetFactor: -0.6, polygonOffsetUnits: -6, uniforms: { uKf: U.kf, uTime: U.time, uLight: U.light, uNight: U.night, uC2: { value: this.tc }, uId: { value: this.ti }, uAg: { value: this.tg }, uFill: this.uf, uPv: this.up }, vertexShader: 'varying vec2 vP; void main(){vP=(modelMatrix*vec4(position,1.)).xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec2 vP; uniform float uTime,uNight; uniform vec3 uLight; ${PX.bayer} ${GPX} ${LE}
      void main(){ vec2 G=gpx(vP), wp=(G+.5/uKf)/vec2(${PX.ppu.toFixed(1)},${f1(PY)}); float sd=sdA(wp); if(sd<-.4) discard; float mg=margA(wp); sd+=ondA(G,mg); if(sd<-.02) discard; vec4 g=texture2D(uAg,uvT(wp)); bool dr=g.b>.5&&uPv<.5; float d=sd; if(dr){ if(uFill<.001) discard; d=sd-max(0.,(1.-uFill)*3.2-.3); if(d<0.) discard; }
        float T=floor(uTime*5.)/5., by=(pxB(gl_FragCoord.xy)-.5), dn=dr?9.:mg<.5?5.:mg<1.5?6.:3.; // quanto falta para o barranco de cima: ali a água fica na sombra dele
        float pe=9.; for(float k=1.;k<=3.;k+=1.){ vec2 q=wp-vec2(0.,PZ*(dn+k)); if(sdA(q)+ondA(G-vec2(0.,dn+k),mg)<=0.){ pe=k; break; } } vec4 cima=vota(wp-vec2(0.,PZ*4.2)); bool so=gen(cima.r)==5.;
        float dd=d*.40+by*.045+(vn(G*vec2(.045,.065)+60.)-.5)*.12; vec3 col=dd<.24?vec3(.24,.70,.76):dd<.56?vec3(.115,.50,.68):vec3(.066,.375,.60);
        vec2 fl=(g.rg*255.-128.)/126.; float fm=length(fl); vec2 dq=fm>.12?fl/fm:vec2(1.,0.); float ang=floor(atan(dq.y,dq.x)/.7853982+.5)*.7853982; dq=vec2(cos(ang),sin(ang)); bool co=fm>.30;
        vec2 F=co?dq*T*vec2(7.,5.5):vec2(0.); vec2 GF=G-F;
        float w=vn(vec2(GF.x*.055+T*.10,GF.y*.30-T*.16)), w2=vn(vec2(GF.x*.075-T*.14+20.,GF.y*.34+T*.1));
        { vec2 q=GF*vec2(.115,.165)+vec2(sin(uTime*.35+G.y*.05)*.5,uTime*.06), qi=floor(q), qf=q-qi; float a=9.,b=9.; for(int i=-1;i<=1;i++) for(int j=-1;j<=1;j++){ vec2 o=vec2(i,j); vec2 h=vec2(h21(qi+o+3.),h21(qi+o+19.)); h=.5+.38*sin(uTime*.55+6.283*h); vec2 r=o+h-qf; float e=dot(r,r); if(e<a){ b=a; a=e; } else if(e<b) b=e; } float cl=sqrt(b)-sqrt(a); if(cl<.085) col=mix(col,col*1.22+vec3(.02,.05,.05),dd<.30?1.:dd<.60?.7:.4); }
        if(w<.22&&w2<.55) col*=.90; if(w>.80&&w2>.52) col=mix(col,vec3(.72,.93,.97),.55); if(w>.86&&w2>.60) col=vec3(.90,.99,1.);
        // riacho: riscos compridos que descem com a corrente
        if(co){ vec2 P=vec2(dot(G,dq),dot(G,vec2(-dq.y,dq.x))); float li=floor(P.y/3.), s=h21(vec2(li,ang*7.+3.)), x=mod(P.x-uTime*(9.+s*7.)+s*90.,34.); if(P.y-li*3.<1.&&x<7.+s*8.&&s>.34) col=mix(col,vec3(.80,.96,.98),x<2.?.45:.80); else if(P.y-li*3.>=1.&&P.y-li*3.<2.&&x>3.&&x<9.+s*8.&&s>.5) col*=.93; }
        if(pe<8.) col*=pe<1.5?.62:pe<2.5?.72:.86; if(so) col*=.64;
        float k=.045+.035*sin(uTime*1.4+G.x*.07+G.y*.05); if(pe>8.&&!so){ if(d<k) col=vec3(.86,.96,.97); else if(d>k+.13&&d<k+.19&&vn(vec2(G.x*.10+uTime*.12,G.y*.10))>.44) col=mix(col,vec3(.75,.93,.96),.70); } else if(pe<1.5&&sin(uTime*1.7+G.x*.21)>.2) col=mix(col,vec3(.80,.95,.97),.55);
        vec3 cw=col*uLight; if(uNight>.05){ vec2 c=vec2(floor(G.x/7.),floor(G.y/3.)); float h=h21(c+41.), l=sin(uTime*(.7+h*1.3)+h*60.), fx=smoothstep(.50,.78,vn(vec2(G.x*.018-uTime*.02,G.y*.006+3.))); vec2 q=vec2(mod(G.x,7.),mod(G.y,3.)); float o=floor(h*37.-floor(h*37./4.)*4.); if(q.y<1.&&q.x>=o&&q.x<o+3.&&h>.62-.30*fx&&d>.25) cw+=vec3(.55,.72,.95)*max(0.,l)*uNight*(.30+.75*fx); cw+=vec3(.05,.10,.18)*fx*uNight; }
        gl_FragColor=vec4(cw,.06);
        #include <colorspace_fragment>
      }` });
  };
}
