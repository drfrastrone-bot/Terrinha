'use strict';
// ============================================================
// sprites.js — plantas, capim e flores desenhados pixel por pixel
// ============================================================
const SPAL = { K: 0x1d4428, g: 0x2f7a34, G: 0x4da43c, L: 0x93d653, k: 0x7a4a16, y: 0xc98a26, Y: 0xf4c33c, W: 0xfff2a6, r: 0x8e1d30, R: 0xdc3343, P: 0xff8d86, o: 0xb9500f, O: 0xef8420, Q: 0xffbd58, b: 0x573519, B: 0x8a5a2c, w: 0xffffff, d: 0x1d562d, D: 0x2f7f3a, E: 0x5fb95c, t: 0xb0aa4c, T: 0xe0d978, u: 0x7d9340, p: 0xf0629a, q: 0xffb3d1, v: 0x8c5fd6, V: 0xc6a2f6, x: 0x3f1f56 };
const SPRS = {
  broto: ['...L.L....L.L...', '...GLG....GLG...', '....g......g....', '................', '.L.L....L.L.....', '.GLG....GLG...L.', '..g......g....G.'],
  trigo1: ['...L.....L......', '.L.L..L..L..L...', '.G.GL.G..GL.GL..', 'LG.GG.GL.GG.G...', '.GLG..GG.G.LG...', '.GGG.LG..GL.GG..', '.gG.LgG..gG.gG..', '..g..g..gg..g...', '..gg.g..g..gg...', '..KgKg.KgK.gK...'],
  trigo2: ['....Y.....Y.....', '...YWk...YWk.Y..', '.Y.YYk.Y.YYkYWk.', 'YWkWYkYWkWYkYYk.', 'YYkYWkYYkYWkWYk.', 'WYkYYkWYkYYkYWk.', 'YWkWYkYWkWYkYYk.', 'YYkYykYYkYykYyk.', 'yYk.y.yYk.y..y..', '.y..y..y..y..y..', '.y..yy.y..y.yy..', '.yy.y..yy.y..y..', '.y..y..y..yy.y..', '.y.yy..y..y..y..', '..y.y.yy.y..y...', '..kykk.kykk.k...'],
  cenoura1: ['....L......L....', '..L.G.L..L.G.L..', '..GLGLG..GLGLG..', '...GGG....GGG...', '....g..L...g....', '.....L.G.L......', '.....GLGLG......', '......GGG.......', '.......g........'],
  cenoura2: ['...L...L...L....', '.L.G.L.G.L.G.L..', '.GLGLGLGLGLGLG..', '..GGGGG.GGGGG...', '..gGGGg.gGGGg...', '...OQO...OQO....', '...oOo.L.oOo....', '....L..G..L.....', '....GL.G.LG.....', '.....GLGLG......', '.....gGGGg......', '......OQO.......', '......OOO.......', '......oOo.......'],
  milho1: ['.......L........', '..LL...G..LL....', '.LGGL..G.LGGL...', '.G..GL.GLG..G...', '.g...GLGG...g...', '......GG........', '...LL..G.LL.....', '..LGGL.GLGGL....', '.LG..GLGG..GL...', '.g....GG....g...', '.......G........', '......gGg.......'],
  milho2: ['......YWY.......', '.....Y.Y.Y......', '.......G........', '..LL...G...LL...', '.LGGL..G..LGGL..', '.G..GL.G.LG..G..', '.g...GLGLG...g..', '......GGG.......', '..LL...GWYk.....', '.LGGL..GYWYk....', 'LG..GL.GWYWk....', 'G....GLGYWYkL...', 'g.....GGGYGkGL..', '.......GGGG..GL.', '...LL..GGG....G.', '..LGGL.G......g.', '.LG..GLG........', '.G....GG.LL.....', '.g.....GLGGL....', '.......GG..GL...', '.......G....g...', '......gGg.......'],
  morango1: ['......LL........', '...LLGGGLLL.....', '..LGGLGGGLGGL...', '.LGGGGGLGGGGGL..', '.GGLGGGGGLGGGG..', '.gGGGLGGGGGLGg..', '..gGGGGGGGGGg...', '...ggGgGgGgg....'],
  morango2: ['......LLL.......', '...LLGGGGLLL....', '..LGGLGGGGLGGL..', '.LGRRGGwGGGGGGL.', '.GRPRrGGGGRRGGG.', '.GRRRrGLGRPRrGG.', '.gGRrGGGGRRRrGg.', '..gGGRRGGGRrGg..', '...gRPRrGGggg...', '....RRRr.Rr.....', '.....Rr.RPRr....', '........RRRr....', '.........Rr.....'],
  tomate1: ['.......LL.......', '......LGGL......', '.....LGGGGL.....', '....LGGLGGGL....', '....GGGGGLGG....', '.....gGBGGg.....', '....LGGBGLL.....', '...LGGGBGGGL....', '...GGLGBGLGG....', '....gGGBGGg.....', '.......B........', '......bBb.......'],
  tomate2: ['.......B.L......', '.....LLBGGL.....', '....LGGGGGGL....', '...LGRRGGLGGL...', '...GRPRrGGGGG...', '...GRRRrGRRGG...', '...gGRrGRPRrg...', '....GGGGRRRrL...', '...LGGLGGRrGGL..', '..LGRRGGGGGGGG..', '..GRPRrGLGRRGG..', '..GRRRrGGRPRrg..', '..gGRrGGGRRRr...', '...gGGgBgGRr....', '.......B........', '......bBb.......'],
  girassol1: ['.......LL.......', '......LGGL......', '.....LGYYGL.....', '.....GGYYGG.....', '......gGGg......', '.......GG.LL....', '...LL..GGLGGL...', '..LGGL.GGGGg....', '..gGGGLGG.......', '....gGGGG.......', '.......GG.......', '......gGGg......'],
  girassol2: ['......YYYY......', '....YYYyyYYY....', '...YYyBBBByYY...', '...YyBbBbBByY...', '..YYBBBBbBBBYY..', '..YYBbBBBBbBYY..', '..YYBBBbBBBBYY..', '...YyBBBBbByY...', '...YYyBBBByYY...', '....YYYyyYYY....', '......YYYY......', '.......GG.......', '.......GG..LL...', '...LL..GG.LGGL..', '..LGGL.GGLGGGg..', '..gGGGLGGGGg....', '....gGGGG.......', '.......GG.......', '.......GG.......', '......gGGg......'],
  abobora1: ['...LL....LL.....', '..LGGL..LGGL....', '.LGGGGLLGGGGL...', '.GGGgGGGGgGGG...', '..gGGLLLGGGg....', '...gLGGGLg.LL...', '.LL.GLGLG.LGGL..', 'LGGLgGGGgLGGGg..', 'gGGGg...gGGg....'],
  abobora2: ['.......gG.......', '......bG........', '...ooOOOOoo.....', '..oOOQOOQOOo....', '.oOQOOQOOQOOo...', '.oOQOOQOOQOOo...', 'LoOQOOQOOQOOoL..', 'GoOQOOQOOQOOoGL.', 'GooOOQOOQOOooGG.', 'gGooOOOOOOooGGg.', '.gGGooooooGGGg..', '..ggGGLLGGGgg...', '....gggggg......'],
  cafe1: ['.......EE.......', '.....EEDDEE.....', '....EDDEDDDE....', '...EDDDDDEDDE...', '...DDEDDDDDDD...', '...dDDDDEDDDd...', '....dDDDDDDd....', '.....dDbBDd.....', '.......bB.......', '......bbBb......'],
  cafe2: ['.......EE.......', '.....EEDDEE.....', '....EDDRDDDE....', '...EDRPDDERDE...', '...DDRDEDDDDD...', '..EDRDDDRPDRDE..', '..DDDEDDRDDDDD..', '.EDDDRPDEDRPDDE.', '.DDRDDRDRDDRDDD.', '.DDDDEDDDDRDDDD.', '.dDRPDDRPDEDDDd.', '..dDRDDDRDDRDd..', '...dDDRDDDDDd...', '.....ddbBdd.....', '.......bB.......', '......bbBb......'],
  cana1: ['...L.....L......', '..LG..L.LG..L...', '.L.G.LG..G.LG...', '...GLG...GLG....', '...GG.L..GG.L...', '..LGT.GL.GTLG...', '.L.GT.G..GTG....', '...Tu....Tu.....', '...T.....T......', '..gtg...gtg.....'],
  cana2: ['..L....L...L....', '.LGL..LGL.LGL...', 'L.G.LL.GLL.G.L..', '..GL..LG..LGL...', '..TGL.LTG..TGL..', '.LT..G.T.GLT..G.', '..T..G.T..GT....', '..u....u...u....', '..T.L..T...T.L..', '..TLG..T.L.TLG..', '..TG...TLG.TG...', '..u....uG..u....', '..T....T...T....', '..T.L..T...T....', '..TLG..T...T....', '..uG...u...u....', '..T....T...T....', '..T....T...T....', '..tg..gtg.gtg...'],
  uva1: ['.b............b.', '.B..LL..LL....B.', '.BLLGGLLGGLL..B.', '.BBBBBBBBBBBBBB.', '.BgGGgGGgGGg..B.', '.B.gg..gg..g..B.', '.B....k.......B.', '.B....k.......B.', '.B....k.......B.', '.B...bkb......B.'],
  uva2: ['.b............b.', '.BLL..LLL..LL.B.', '.BGGLLGGGLLGGLB.', 'LGGGGGGGGGGGGGGL', 'GBBGBBGBBBGBBBBG', 'gGGgVvGGgGGVvGGg', '.gVvvvg.VvgvvvV.', '.BvvxvV.vvvvxvB.', '.B.vvv.Vvxv.vvB.', '.B.Vx..vvvv..vB.', '.B..v...xv...xB.', '.B......v.....B.', '.B....k.......B.', '.B....k.......B.', '.B....k.......B.', '.B...bkb......B.'],
  cacau1: ['......EEE.......', '....EEDDDE......', '...EDDEDDDE.....', '..EDDDDDEDDE....', '..DDEDDDDDDD....', '..dDDDDEDDDd....', '...ddDDDDdd.....', '......bB........', '......bB........', '.....bbBb.......'],
  cacau2: ['......EEE.......', '....EEDDDEE.....', '...EDDDEDDDE....', '..EDDEDDDDEDE...', '.EDDDDDEDDDDDE..', '.DDEDDDDDDEDDD..', '.dDDDDEDDDDDDd..', '..dDDdDDdDDDd...', '...dOQ.bB.dd....', '....OO.bBOQ.....', '....oO.bBOO.....', '...OQ..bBoO.....', '...OO..bB.......', '...oO..bBQO.....', '.......bBOO.....', '.......bBoO.....', '......bbBb......'],
  acai1: ['....L...L.......', '.L...GL.LG..L...', '..GGL.GGG.LGG...', '....GGGgGGG.....', '..LGG.GgG.GGL...', '.LG..G.b.G..GL..', '.G..G..b..G..G..', '.......B........', '.......b........', '......gBg.......'],
  acai2: ['.L...L..L...L...', '..GL.GL.LG.LG...', 'L..GG.GGG.GG..L.', '.GGGGGGGGGGGGG..', '...GGLGgGLGG....', '.LGG.gGbGg.GGL..', 'LG..G.xbx.G..GL.', 'G..G.xvbvx.G..G.', '...g.vxbxv.g....', '.....xvbvx......', '......xbx.......', '.......b........', '.......B........', '.......b........', '.......B........', '.......b........', '.......B........', '.......b........', '......bBb.......', '.....gbBbg......'],
  rosa1: ['......L.........', '..L..LGL...L....', '.LGL..G...LGL...', '..G.LLG.L..G....', '..GLGGLGG.LG....', '...GGGGGGGG.....', '.LLGgGGGgGGLL...', '.GGG.gGGg.GGG...', '..gg..gg...gg...', '......gg........'],
  rosa2: ['....RP....RR....', '...RPqR..RPqR...', '...RrRR..RrRR...', '.RR.RR.RR.RR....', 'RPqRL.RPqR.L.RR.', 'RrRRGLRrRRLGRPqR', '.RRgGGGRRgGGRrRR', '.LGGGGLGGGGLGRR.', '..GGgGGGGgGGGGL.', '.LGGGGGgGGGGgG..', '.GG.gGGGGGg.GGL.', '..g..gGGGg...g..', '......gGg.......', '.......g........'],
  melancia1: ['..LL.....LL.....', '.LGGL...LGGL....', '.GGgGL.LGgGG....', '..gG.GLG.Gg..LL.', '....LGGGL...LGGL', '..LLGgGgGLLLGGg.', '.LGGG.G.GGGGGg..', '.gGg..g...gg....', '..g.............'],
  melancia2: ['...LL.....LL....', '..LGGL...LGGL...', '..GgGG.LLGGgG...', '...g.GLGGG.g....', '....ddEdEdd.....', '..ddEEdEEdEdd...', '.dEEdEEdEEdEEd..', 'dEEdEEEdEEEdEEdL', 'dEdEEEdEEEdEEEdG', 'dEdEEEdEEEdEEEdG', 'dEEdEEEdEEEdEEd.', '.dEEdEEdEEdEEd..', '..ddEEdEEdEdd...', '....dddddddd....'],
  mandioca1: ['....L..L..L.....', '.L..GL.G.LG..L..', '..GL.GLGLG.LG...', '...GG.GGG.GG....', '.LL..GGbGG..LL..', '...GG..b..GG....', '.......B........', '...LL..b..LL....', '.LG..GLbLG..GL..', '.......B........', '......bBb.......'],
  mandioca2: ['...L..L.L..L....', 'L..G..G.G..G..L.', '.G.GL.GLG.LG.G..', '..GGGL.G.LGGG...', '.LL..GGbGG..LL..', 'L..GG..b..GG..L.', '..G....B....G...', '..LLL..b..LLL...', '.L.GGGLbLGGG.L..', '....G..B..G.....', '.......b........', '.......B........', '..BBb.bBb.bBB...', '.BtTBbBbBbBTtB..', '.bBtTBb.bBTtBb..', '..bBtB...BtBb...', '...bb.....bb....'],
  couve1: ['.....L....L.....', '..L.LGL..LGL.L..', '.LGL.GGLLGG.LGL.', '..GGLgGGGGgLGG..', '.LgGGGgGGgGGGgL.', '.GGgGGLGGLGGgGG.', '..gGGGGggGGGGg..', '...gggGGGGggg...', '.....gggggg.....'],
  couve2: ['....L......L....', '..LLG.wwww.GLL..', '.LGGwwWwwWwwGGL.', '.GGwWwwwwwwWwGG.', 'LGgwwwWwwWwwwgGL', 'GGwwWwwwwwwWwwGG', 'gGgwwwwWWwwwwgGg', '.GGwWwwwwwwWwGG.', '.LGGwwwwwwwwGGL.', 'LGGgGGwwwwGGgGGL', 'GGgGGgGGGGgGGgGG', '.gGGgGGggGGgGGg.', '..gggGGGGGGggg..', '....gggggggg....'],
  tufo0: ['.L...L.', '.GL.LG.', '..GLG..', '..gGg..'], tufo1: ['L..L..', 'GL.G.L', '.GLGLG', '..gGg.'], tufo2: ['..L..', 'L.G.L', '.GGG.', '..g..'],
  flor0: ['.w.....', 'wYw..w.', '.w..wYw', '.g...w.', '.gL..g.', '..g.Lg.'], flor1: ['.Y.....', 'YOY..Y.', '.Y..YOY', '.g...Y.', '.gL..g.', '..g.Lg.'], flor2: ['.q.....', 'qpq..q.', '.q..qpq', '.g...q.', '.gL..g.', '..g.Lg.'], flor3: ['.V.....', 'VvV..V.', '.V..VvV', '.g...V.', '.gL..g.', '..g.Lg.'],
  capim0: ['...T....T...', '.T.T.T..T.T.', '.tTtTt.TtTt.', '..ttt.T.tt..', '..uttutttu..', '...uutuuu...'], capim1: ['....T.....', 'T..T..T.T.', 't.Tt.Tt.Tt', '.ttut.ttt.', '..uuttuu..'], junco: ['..B....B...', '..B.T..B..T', '..b.T..b.T.', 'T.u.t..u.T.', 't.u.u.Tu.t.', '.uu.u.tu.u.', '.uu.uuuuuu.', '..uuuuuuu..'],
};
const Spr = { cw: 20, ch: 28, nx: 8, at: {}, tex: null, mat: null };
(() => {
  const N = Object.keys(SPRS), ny = Math.ceil(N.length / Spr.nx), W = Spr.nx * Spr.cw, H = ny * Spr.ch, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), D = x.createImageData(W, H), d = D.data;
  const set = (i, j, r, g, b) => { const o = (j * W + i) * 4; d[o] = r; d[o + 1] = g; d[o + 2] = b; d[o + 3] = 255; };
  N.forEach((n, k) => {
    const R = SPRS[n], h = R.length, w = Math.max(...R.map(r => r.length)), cx = (k % Spr.nx) * Spr.cw, cy = Math.floor(k / Spr.nx) * Spr.ch, x0 = cx + ((Spr.cw - w) >> 1), y0 = cy + Spr.ch - 1 - h, on = (i, j) => { const q = R[j] && R[j][i]; return q && q !== '.' ? q : 0; };
    for (let j = -1; j <= h; j++) for (let i = -1; i <= w; i++) { const q = on(i, j); if (q) { const v = SPAL[q]; set(x0 + i, y0 + j, v >> 16, v >> 8 & 255, v & 255); } else if (h > 6 && j < h) { const e = on(i - 1, j) || on(i + 1, j) || on(i, j + 1) || on(i, j - 1); if (e && !'bB'.includes(e)) { const v = SPAL[e], m = 0.36; set(x0 + i, y0 + j, (v >> 16) * m + 14, (v >> 8 & 255) * m + 6, (v & 255) * m + 12); } } }
    Spr.at[n] = { x0: cx, y0: cy, w, h };
  });
  x.putImageData(D, 0, 0); Spr.cv = c; Spr.W = W; Spr.H = H; const t = Spr.tex = new THREE.CanvasTexture(c); t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; t.flipY = true; t.colorSpace = THREE.NoColorSpace;
})();
// placa em pé, de tamanho exato na grade: a cor do vértice guarda a posição no atlas
function sprTpl(n, sway) {
  const a = Spr.at[n], w = Spr.cw / 2 / PX.ppu, h = PX.vh(Spr.ch / PX.ppu), y0 = -PX.vh(1 / PX.ppu), u0 = a.x0 / Spr.W, u1 = (a.x0 + Spr.cw) / Spr.W, v1 = 1 - a.y0 / Spr.H, v0 = 1 - (a.y0 + Spr.ch) / Spr.H, V = [[-w, y0, u0, v0, 0], [w, y0, u1, v0, 0], [w, y0 + h, u1, v1, 1], [-w, y0 + h, u0, v1, 1]], t = { pos: [], nor: [], col: [], aux: [] };
  for (const i of [0, 1, 2, 0, 2, 3]) { const q = V[i]; t.pos.push(q[0], q[1], 0); t.nor.push(0, 1, 0); t.col.push(q[2], q[3], 0); t.aux.push(q[4] * (sway === undefined ? 1 : sway), 0); } for (const k in t) t[k] = new Float32Array(t[k]); return t;
}
const _spT = {}, spr = (n, s) => _spT[n] || (_spT[n] = sprTpl(n, s));
function initSprMat() {
  const vs = sh => { sh.uniforms.uTime = U.time; sh.uniforms.uEst = U.est; sh.uniforms.uWind = U.wind; sh.uniforms.uAt = { value: Spr.tex }; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aux; uniform float uTime,uWind; varying vec2 vAt; varying float vMato;' + (sh.vertexShader.includes('color_pars_vertex') ? '' : '\nattribute vec3 color;')).replace('#include <begin_vertex>', `#include <begin_vertex>
    vAt=color.xy;
    #ifdef USE_INSTANCING
      vec3 wo=instanceMatrix[3].xyz; vMato=0.;
    #else
      vec3 wo=position; vMato=1.;
    #endif
    float tq=floor(uTime*6.)/6.; transformed.x+=floor((sin(tq*1.6+wo.x*.6+wo.z*.45)*.5+sin(tq*.55+wo.x*.09)*.6)*aux.x*uWind*2.+.5)/${PX.ppu.toFixed(1)};`); };
  const m = Spr.mat = PX.liso(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); m.onBeforeCompile = sh => { vs(sh); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uAt; uniform vec4 uEst; varying vec2 vAt; varying float vMato;').replace('#include <color_fragment>', 'vec4 tx=texture2D(uAt,vAt); if(tx.a<.5) discard; diffuseColor=vec4(pow(tx.rgb,vec3(2.2)),1.); if(vMato>.5&&tx.g>tx.r&&tx.g>tx.b) diffuseColor.rgb*=vec3(1.)*(1.-min(1.,uEst.y+uEst.z+uEst.w))+vec3(1.1,1.03,.7)*uEst.y+vec3(2.1,.92,.8)*uEst.z+vec3(1.3,.86,2.1)*uEst.w;').replace('normal *= faceDirection;', ''); sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection=1.; vec3 normal=normalize(vNormal); vec3 nonPerturbedNormal=normal;'); };
  const z = Spr.depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }); z.onBeforeCompile = sh => { vs(sh); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uAt; varying vec2 vAt;').replace('#include <map_fragment>', 'if(texture2D(uAt,vAt).a<.5) discard;'); };
}
initSprMat();
