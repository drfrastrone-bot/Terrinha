'use strict';
// ============================================================
// sprites.js — plantas, capim e flores desenhados pixel por pixel
// ============================================================
const SPAL = { K: 0x1d4428, g: 0x2f7a34, G: 0x4da43c, L: 0x93d653, k: 0x7a4a16, y: 0xc98a26, Y: 0xf4c33c, W: 0xfff2a6, r: 0x8e1d30, R: 0xdc3343, P: 0xff8d86, o: 0xb9500f, O: 0xef8420, Q: 0xffbd58, b: 0x573519, B: 0x8a5a2c, w: 0xffffff, d: 0x1d562d, D: 0x2f7f3a, E: 0x5fb95c, t: 0xb0aa4c, T: 0xe0d978, u: 0x7d9340, p: 0xf0629a, q: 0xffb3d1, v: 0x8c5fd6, V: 0xc6a2f6, x: 0x3f1f56, s: 0x8f8a80, S: 0xc9c4b8, z: 0x5f5b55, h: 0x4a78d0, H: 0x8ab8f6, j: 0x2f4f9e, m: 0xd23a86, M: 0xf78cc4, f: 0xb4e272, c: 0xea6250, C: 0xffa68c, a: 0xa33a20, A: 0xdc6e3c, e: 0x6e1f1a }; // de h em diante, os canteiros de flores (js/canteiros.js)
const SPRS = {
  broto: ['...L.L....L.L...', '...GLG....GLG...', '....g......g....', '................', '.L.L....L.L.....', '.GLG....GLG...L.', '..g......g....G.'],
  trigo1: ['..L....L....L..', '..GL..LG...LG..', 'L.GG..GG.L.GG.L', 'GLgG.LgG.GLgG.G', '.GgGLGgGLGgGGG.', '.gGg.gGg.gGgg..', '..g...g...g....'],
  trigo2: ['.......W.......', '..W...YWy...W..', '.YWy..YYy..YWy.', '.YYy..YWy..YYy.', '.YWy..YYy..YWy.', '.YYy..YWy..YYy.', '.YWy...T...YWy.', '..T....T....T..', '..Tt...T...tT..', '...T...T...T...', '...Tt..T..tT...', '....uL.uL.u....'],
  cenoura1: ['....L..L..L....', '..L.GL.G.LG.L..', '..GL.GLGLG.LG..', '...GGLGGGLGG...', '....gGGGGGg....', '.....ggggg.....'],
  cenoura2: ['....L..L..L....', '..L.GL.G.LG.L..', '..GL.GLGLG.LG..', '...GGLGGGLGG...', '....gGGGGGg....', '....QQOOOOo....', '....QOOOooo....', '....QOOOOOo....', '....OooOOOo....', '.....OOOOo.....', '.....OOooo.....', '......OOo......', '.......o.......'],
  milho1: ['.......L.......', '..LL...G..LL...', '.LGGL.LG.LGGL..', '.G..GLGGLG..G..', '......GGG......', '..LLL.GG.LLL...', '.LGGGLGGLGGGL..', '.G...gGG....G..', '......GG.......', '.....gGGg......'],
  milho2: ['......YWY......', '.....YWYYy.....', '.....WYWYy.....', '.....YWYYy.....', '.LL..WYWYy..LL.', 'LGGL.YWYYy.LGGL', 'G.GGLWYWYyLGG.G', '...GGLYYyLGg...', '....GGLYLGg....', '..LLLGGLGgLLL..', '.LGGGGGGgGGGGL.', '.G...gGGg...gG.', '......GG.......', '......GG.......', '.....gGGg......'],
  morango1: ['.....LL..LL.....', '..LL.LGLLGL.LL..', '.LGGLgGGGGgLGGL.', '.GGgGGgGGgGGgGG.', 'LGGGgGGLLGGgGGGL', 'gGLGGgGGGGgGGLGg', '.gGGGGggggGGGGg.', '..ggg.gGGg.ggg..'],
  morango2: ['....LL...LL....', '..LLGGL.LGGLL..', '.LGGgGGLGGgGGL.', '.GgGGGGgGGGGgG.', '.ggLLgGGGgLLgg.', '.RLggLr.RLggLr.', '.PRRWRr.PRRWRr.', '.RWRRRr.RWRRRr.', '..RRWr...RRWr..', '...Rr.....Rr...'],
  tomate1: ['.......LL.......', '......LGGL......', '.....LGGGGL.....', '....LGGLGGGL....', '....GGGGGLGG....', '.....gGBGGg.....', '....LGGBGLL.....', '...LGGGBGGGL....', '...GGLGBGLGG....', '....gGGBGGg.....', '.......B........', '......bBb.......'],
  tomate2: ['......LLL......', '....LLGGGLL....', '...LGGRRRGGL...', '..LGGRPRRrGGL..', '..GGGRRRRrGGG..', '..GGLgRRrgLGG..', '.LRRRGGGGRRRGL.', '.RPRRrGGRPRRrG.', '.RRRRrGGRRRRrG.', '.gRRrGGGgRRrGg.', '..gGGGLGGGGGg..', '...ggGGGGGgg...', '......bBb......', '......bBb......'],
  girassol1: ['.......LL.......', '......LGGL......', '.....LGYYGL.....', '.....GGYYGG.....', '......gGGg......', '.......GG.LL....', '...LL..GGLGGL...', '..LGGL.GGGGg....', '..gGGGLGG.......', '....gGGGG.......', '.......GG.......', '......gGGg......'],
  girassol2: ['.....YY.YY.....', '...Y.YYYYY.Y...', '..YYYybbbyYYY..', '...YybBBBbyY...', '.YYYbBQBBBbYYY.', '.YYYbBBBQBbYYY.', '...YybBBBbyY...', '..YYYybbbyYYY..', '...Y.YYYYY.Y...', '.....YYGYY.....', '.......G.......', '..LL...G..LL...', '..GGGL.GLGGG...', '...gGGGGGGg....', '.......G.......', '......gGg......'],
  abobora1: ['...LL....LL.....', '..LGGL..LGGL....', '.LGGGGLLGGGGL...', '.GGGgGGGGgGGG...', '..gGGLLLGGGg....', '...gLGGGLg.LL...', '.LL.GLGLG.LGGL..', 'LGGLgGGGgLGGGg..', 'gGGGg...gGGg....'],
  abobora2: ['.......gG.......', '......bG........', '...ooOOOOoo.....', '..oOOQOOQOOo....', '.oOQOOQOOQOOo...', '.oOQOOQOOQOOo...', 'LoOQOOQOOQOOoL..', 'GoOQOOQOOQOOoGL.', 'GooOOQOOQOOooGG.', 'gGooOOOOOOooGGg.', '.gGGooooooGGGg..', '..ggGGLLGGGgg...', '....gggggg......'],
  cafe1: ['.......EE.......', '.....EEDDEE.....', '....EDDEDDDE....', '...EDDDDDEDDE...', '...DDEDDDDDDD...', '...dDDDDEDDDd...', '....dDDDDDDd....', '.....dDbBDd.....', '.......bB.......', '......bbBb......'],
  cafe2: ['......EEE......', '....EEDDDEE....', '...EDDDEDDDE...', '..EDRRDDDRRDE..', '..DDPRrDDPRrD..', '..DDDrDRRDrDD..', '.EDRRDDPRrRRDE.', '.DDPRrDDrDPRrD.', '.dDDrDDDDDDrDd.', '..dDDDDDDDDDd..', '...ddDDdDDdd...', '.....dbBd......', '......bB.......', '.....bbBb......'],
  cana1: ['.L..L...L..L...', '..G.G.L.G.G..L.', '..GLG.G.GLG.G..', '.L.GG.GL.GGLG..', '..GGT.GG.TGG...', '...WT.WT.WT....', '...WT.WT.WT....', '...uu.uu.uu....'],
  cana2: ['L..L..L.L..L..L', '.G.GL.GLG.LG.G.', '..GGLGGGGGLGG..', '.LGGGGGGGGGGGL.', 'G..Tt.GTtG.Tt.G', '...Tt..Tt..Tt..', '...uu..Wt..uu..', '...Wt..uu..Wt..', '...Tt..Wt..Tt..', '...Tt..Tt..Tt..', '...uu..Tt..uu..', '...Wt..uu..Wt..', '...Tt..Wt..Tt..', '...uu..uu..uu..', '..ggg.ggg.ggg..'],
  uva1: ['.b............b.', '.B..LL..LL....B.', '.BLLGGLLGGLL..B.', '.BBBBBBBBBBBBBB.', '.BgGGgGGgGGg..B.', '.B.gg..gg..g..B.', '.B....k.......B.', '.B....k.......B.', '.B....k.......B.', '.B...bkb......B.'],
  uva2: ['..LLL..LLL..LL..', '.LGGGLLGGGLLGGL.', 'BBBBBBBBBBBBBBBB', '.BGVvVvVvVvGGgB.', '.BgvxvxvxvxgG.B.', '.B..VvVvVv..g.B.', '.B..vxvxvx....B.', '.B...VvVv.....B.', '.B...vxvx.....B.', '.B....Vv......B.', '.B....vx......B.', '.B............B.', 'bBb..........bBb'],
  cacau1: ['......EEE.......', '....EEDDDE......', '...EDDEDDDE.....', '..EDDDDDEDDE....', '..DDEDDDDDDD....', '..dDDDDEDDDd....', '...ddDDDDdd.....', '......bB........', '......bB........', '.....bbBb.......'],
  cacau2: ['.....EEEEE......', '...EEDDDDDEE....', '..EDDDEDDDDDE...', '.EDDDDDDDEDDDE..', '.DDdDDDDDDDdDD..', '..dkddbBddkdd...', '..OQO.bB.OQO....', '.OQOQobBOQOQo...', '.OQOQobBOQOQo...', '.OQOQobBOQOQo...', '..QOo.bB.QOo....', '..oo..bB.oo.....', '......bB........', '.....bbBb.......'],
  arroz1: ['...L....L...L..', '.L.G.L..G.L.G..', '..GG.GL.GG..G.L', '.LGgLG.GGgL.GG.', '..GGgG.gGG.gG..', '...gGg.gGg.g...', '....g...g..g...'],
  arroz2: ['...aAa....aA...', '..aAQAa..aAQa..', '..AQ.eAa.AQeAa.', '.aA.aAeQaA..eAa', '.A.aAQAaAG.aA.e', '.G.AQ.eAG.aAQa.', '.G.A.G.eG.AQ.Aa', '.GLG.GL.GLA...e', '.gTG.TGLGTG.L..', '..TGLTGgGTGLG..', '..gTgTGTgTgTg..', '...ugTuTgTug...', '....u.u.u.u....'],
  algodao1: ['......L....L....', '..L..LGL..LGL.L.', '.LGL.GgL..LgGLGL', '..GGL.GGLLGG.GG.', '...gGLgGGGgLGg..', '..LL.GGgGgGG.LL.', '.LGGLgGGGGgLGGGL', '..gGGgGbbGgGGg..', '....gg.bb.gg....', '......gbbg......'],
  algodao2: ['.....ww...ww....', '....wwSw.wwSw...', '.ww.wSwwLwSww...', 'wwSw.bGbGGbb.ww.', 'wSwwLGGgGGgLwwSw', '.bbGgwwGGwwgwSww', '..GGwwSwwwSwwbb.', '.LGgwSwwGwSwwGL.', 'wwGGgbbGGgbbGgG.', 'wSwwGgGbBGgGwwG.', 'SwwbgGGbBGGwwSw.', '.bbgg.gBBg.gwSw.', '.......BB...bb..', '......gbBg......'],
  acai1: ['..LL.....LL....', '.LGGL.L.LGGL...', '.G..GLGLG..G...', '..LLLGGGLLL....', '.LGGGgGgGGGL...', '.G...gBg...G...', '......b........', '......B........', '.....gbg.......'],
  acai2: ['.L...L.L...L...', 'L.GL.GLG.LG.L..', '..GGLGGGLGG....', '.LGGGGGGGGGL...', 'LG.gVvVvVvg.GL.', 'G..vxvxvxvx..G.', '...VvVBbVvV....', '...vxvBbxvx....', '....VvBbVv.....', '....vxBbvx.....', '.....vBbv......', '......Bb.......', '......Bb.......', '......Bb.......', '.....gBbg......'],
  rosa1: ['......L.........', '..L..LGL...L....', '.LGL..G...LGL...', '..G.LLG.L..G....', '..GLGGLGG.LG....', '...GGGGGGGG.....', '.LLGgGGGgGGLL...', '.GGG.gGGg.GGG...', '..gg..gg...gg...', '......gg........'],
  rosa2: ['.....RRR........', '....RPqRr..RR...', '....RqPRr.RPqR..', '.RR.RrRRr.RqPRr.', 'RPqR.rrr..RrRRr.', 'RqPRr.G....rrr..', 'RrRRrLGL.L.G....', '.rrrLGGGLGLGL...', '..G.GGgGGGGgGGL.', '.LGLGGGgGGgGGGG.', '.GGgGGGGgGGGgGg.', '..gggGGGGGGggg..', '....gggggggg....'],
  melancia1: ['..LL.....LL.....', '.LGGL...LGGL....', '.GGgGL.LGgGG....', '..gG.GLG.Gg..LL.', '....LGGGL...LGGL', '..LLGgGgGLLLGGg.', '.LGGG.G.GGGGGg..', '.gGg..g...gg....', '..g.............'],
  melancia2: ['..LL...........', '.LGGL..kk......', '..gGGL.k.......', '....ddEEEdd....', '..dEEdEEEdEEd..', '.dEEdEEEEEdEEd.', '.dLEdwwwwwdEEd.', 'dELEwRRRRRwEEEd', 'dEEEwRkRkRwEEEd', 'dEEEdwRRRwdEEEd', '.dEEdEwRwEdEEd.', '.dEEEdEwEdEEEd.', '..ddEdEEEdEdd..', '....ddddddd....'],
  mandioca1: ['.....L.L.L.....', '......GLG......', '.L.L.L.g.L.L.L.', '..GLG..B..GLG..', '...g...b...g...', '....BB.B.BB....', '......BbB......', '.......b.......', '......bBb......'],
  mandioca2: ['...L.L.L.L.L...', '.L.GLGLGLGLG.L.', '..GLGGLGLGGLG..', '...gGGGGGGGg...', '..kyykgBgkyyk..', '.kyTyyk.kyyTyk.', '.yTTyk...kyTTy.', '.yTyyk...kyyTy.', '.yyyk.....kyyy.', '.wwk.......kww.', '.Sw.........wS.'],
  couve1: ['.....L....L.....', '..L.LGL..LGL.L..', '.LGL.GGLLGG.LGL.', '..GGLgGGGGgLGG..', '.LgGGGgGGgGGGgL.', '.GGgGGLGGLGGgGG.', '..gGGGGggGGGGg..', '...gggGGGGggg...', '.....gggggg.....'],
  couve2: ['....L......L....', '..LLG.wwww.GLL..', '.LGGwwWwwWwwGGL.', '.GGwWwwwwwwWwGG.', 'LGgwwwWwwWwwwgGL', 'GGwwWwwwwwwWwwGG', 'gGgwwwwWWwwwwgGg', '.GGwWwwwwwwWwGG.', '.LGGwwwwwwwwGGL.', 'LGGgGGwwwwGGgGGL', 'GGgGGgGGGGgGGgGG', '.gGGgGGggGGgGGg.', '..gggGGGGGGggg..', '....gggggggg....'],
  cogu0: ['..rRRr..', '.RwRRwR.', 'RRRRRRRr', 'rRwRRRrr', '..tTTt..', '..tTTt..'], cogu1: ['..bBBb...', '.BQBBBb..', 'BBBBBBBb.', '...TT.bBb', '...TT.BBB', '...tT..T.'],
  samam: ['..L...L...L..', 'L.GL..G..LG.L', '.GLGL.G.LGLG.', 'LG.GGLGLGG.GL', '.GG.gGGGg.GG.', '..gGGgGgGGg..', '....ggggg....'], samam1: ['.L...L...', '..GL.G.L.', 'L.gGLGLG.', '.GG.GGG.G', '..gGgGg..', '...ggg...'],
  lavan: ['.V...V....', '.vV..vV.V.', '.Vv.VVv.vV', '..v..v..V.', '.Lg.Lg.Lg.', '..gL.gLg..'], dente: ['.wSw....', 'wSwSw...', '.wSw..Y.', '..g..YOY', '..gL..g.', '.Lg.Lg..'], margar: ['.w....w..', 'wYw..wYw.', '.w.w..w..', '.gwYw.g..', 'Lg.w..gL.', '.gLg.Lg..'],
  hibis: ['...LLL.....', '..LRPGLL...', '.LGRRGGRL..', '.GGGGLRPRL.', 'GRPGGGGRGG.', '.RRgGGGGGg.', '..gggggg...'], brome: ['L...R...L', '.L.RPR.L.', 'GGLRRRLGG', '.gGGRGGg.', '..gGGGg..'],
  folhas: ['..o....y..', '.oO.oy.Oo.', '..oyOo.yo.', 'o.yo.Oo...'], pedras: ['..SS......', '.SSss.SS..', '.sszz.ssz.', '..zz...z..'], graveto: ['.......B.', '..B.BBb..', 'BbbBb..B.', '...b.Bb..'], toquinho: ['..BBBB..', '.BTttTB.', '.BtTTtB.', '.bBBBBb.', '.bBbBBb.', '..bbbb..'],
  tufo0: ['.L...L.', '.GL.LG.', '..GLG..', '..gGg..'], tufo1: ['L..L..', 'GL.G.L', '.GLGLG', '..gGg.'], tufo2: ['..L..', 'L.G.L', '.GGG.', '..g..'],
  flor0: ['.w.....', 'wYw..w.', '.w..wYw', '.g...w.', '.gL..g.', '..g.Lg.'], flor1: ['.Y.....', 'YOY..Y.', '.Y..YOY', '.g...Y.', '.gL..g.', '..g.Lg.'], flor2: ['.q.....', 'qpq..q.', '.q..qpq', '.g...q.', '.gL..g.', '..g.Lg.'], flor3: ['.V.....', 'VvV..V.', '.V..VvV', '.g...V.', '.gL..g.', '..g.Lg.'],
  capim0: ['...T....T...', '.T.T.T..T.T.', '.tTtTt.TtTt.', '..ttt.T.tt..', '..uttutttu..', '...uutuuu...'], capim1: ['....T.....', 'T..T..T.T.', 't.Tt.Tt.Tt', '.ttut.ttt.', '..uuttuu..'], junco: ['...b.......', '...B....b..', '...B....B..', 'L..b..L.B..', 'G..G..G.b.L', 'GL.G.LG.G.G', '.G.GLG..GLG', '.gGGG.G.GG.', '..gGgGgGg..', '..gggggg...'],
  mato0: ['....T.....T...', '..T.t..T..t.T.', '..t.GT.t.TG.t.', '..GLGt.G.tGLG.', '.LGGGGLGLGGGG.', '.GGLGGGGGGLGGL', 'LGgGGLGGLGGgGG', 'GGgGgGGGGgGgGG', 'GgGGgGgGGgGGgG', '.GgGggGggGgGg.', '.ggGgggggggGg.', '..gdggdggdgg..', '...dddddddd...'],
  mato1: ['......L.......', '..L..LG..L....', '..GL.GG.LG..T.', '..GG.GGLGG.Lt.', '.LGGLGGGGGLGG.', '.GGGGGgGGGGGGL', 'LGGgGGgGGgGGGG', 'GGgGGgGGGgGGgG', '.GgGgGgGgGgGg.', '.ggGggGggGggg.', '..dggdggdggd..', '...dddddddd...'],
};
// o meio do caminho: a planta floresce antes de dar fruto. Cada uma nasce do desenho que já existe, com flores e frutos verdes por cima
{
  const poe = (n, L) => { const G = SPRS[n].map(r => r.padEnd(16, '.').split('')); for (const [x, y, t] of L) t.forEach((r, j) => [...r].forEach((c, i) => { if (c !== '.' && G[y + j] && x + i < 16) G[y + j][x + i] = c; })); return G.map(r => r.join('')); }, cor = (n, de, pa) => SPRS[n].map(r => [...r].map(c => { const i = de.indexOf(c); return i < 0 ? c : pa[i]; }).join(''));
  const br = ['.w.', 'wYw', '.w.'], bq = ['ww', 'wY'], am = ['.Y.', 'YOY', '.Y.'], aq = ['YY', 'YO'], bt = ['RP', 'rR'];
  Object.assign(SPRS, {
    trigom: cor('trigo2', 'WYyTtu', 'TLGGGg'), cenouram: [...SPRS.cenoura2.slice(0, 6), '.....OOooo.....', '......ooo......'], milhorx: cor('milho2', 'WYy', 'Vvx'), milhom: ['.......Y.......', '.....Y.Y.Y.....', '......YyY......', ...SPRS.milho1.slice(1)], morangom: poe('morango1', [[2, 2, br], [8, 1, bq], [11, 3, br], [6, 5, bq]]), tomatem: poe('tomate1', [[6, 2, aq], [9, 4, aq], [4, 6, aq], [9, 8, aq]]),
    girassolm: ['......YYY......', '....YYyyyYY....', '....YybBbyY....', '....YybBbyY....', '....YYyyyYY....', '......YYY......', ...SPRS.girassol2.slice(10)], aboboram: poe('abobora1', [[4, 1, am], [10, 3, am], [2, 5, aq]]), cafem: poe('cafe1', [[7, 1, bq], [5, 3, bq], [9, 4, bq], [3, 5, bq], [6, 6, bq], [10, 6, bq]]), canam: SPRS.cana2.slice(0, 7).concat(SPRS.cana2.slice(12)), algodaom: poe('algodao1', [[4, 1, ['qq', 'qp']], [10, 1, ['qq', 'qp']], [1, 4, ['ww', 'wY']], [13, 3, ['ww', 'wY']], [6, 4, ['qq', 'qp']], [9, 6, ['ww', 'wY']]]), arrozm: cor('arroz2', 'aAeQT', 'LfGWG').slice(1),
    uvam: cor('uva2', 'vVx', 'GLg'), cacaum: cor('cacau2', 'OQo', 'GLg'), acaim: cor('acai2', 'vVx', 'GLg'), rosam: poe('rosa1', [[3, 0, bt], [7, 0, bt], [11, 1, bt], [5, 3, bt]]), melanciam: poe('melancia1', [[3, 0, aq], [10, 0, aq], [6, 5, aq], [11, 5, ['dEd', 'EdE']]]), mandiocam: [...SPRS.mandioca2.slice(0, 4), '....gBgbgBg....', '......BbB......', '.....bbBbb.....'], couvem: poe('couve1', [[6, 2, ['.ww.', 'wWww', '.ww.']]]),
  });
}
// ---------- os canteiros de flores (3.54): cada muda ocupa meio metro, e juntas fecham o canteiro ----------
{
  const cor = (n, de, pa) => SPRS[n].map(r => [...r].map(c => { const i = de.indexOf(c); return i < 0 ? c : pa[i]; }).join(''));
  Object.assign(SPRS, {
    cf_margarida: ['...www......', '..wwYww.....', '..wYYyw.www.', '..wwyww wwYww'.replace(' ', ''), '...www.wYYyw', '....g..wwyww', '.L..g...www.', '.GL.gL...g..', '..GLgGL.LgL.', '..gGGGGLGGG.', '...ggGGgGg..'],
    cf_rosa: ['....rRr.....', '...RPRRr....', '..rRPRPRr...', '..rRRPRRr...', '...rRRrr....', 'L...rgr..RR.', 'GL...g..RPRr', '.GGL.gL.rRRr', '..gGLGGL.rr.', '..LGGgGGLg..', '.GGgGGGgGGL.', '..ggGggGgg..'],
    cf_tulipa: ['..m..m......', '..mMmm......', '..mMMm..m..m', '..mMmm..mMmm', '...mm...mMMm', '...g....mMmm', '.L.g.L...mm.', '.G.gLG...g.L', '.GLgGG.L.gLG', '..GgGg.GLgGG', '..GGg...GGg.', '...gg....g..'],
    cf_lavanda: ['..V.........', '..vV....V...', '.Vv..V..vV..', '..vV.vV.Vv..', '.Vv.Vv..vV..', '..vV.vV.Vv.V', '..v.Vv..vVvV', '..g..v..v..v', '..gL.g..g..g', '.LgG.gL.gLLg', '..gGgGgGgGg.', '...ggggggg..'],
    cf_girassol: ['...YY.Y.....', '.Y.YYYYY....', '.YYYbbYYY...', '..YbBBbY....', '.YYbBBbYY...', '..YYbbYY....', '.Y.YYYY.Y...', '...Y.GY.....', '.LL..G..LL..', 'LGGL.G.LGGL.', '.gGGLGLGGg..', '...gGGGg....', '.....G......', '....gGg.....'],
    cf_hortensia: ['....HHH.....', '..HHhHhHH...', '.HhHHhHHhH..', '.hHhHHhHHh..', 'HHhHhHHhHHh.', 'hHHhHhHhHhj.', '.jhHjhHhjj..', '.GLjhjjGLG..', 'LGGGjGGGGGL.', 'GGgGGLGGgGG.', '.gGGgGGgGg..', '...gggggg...'],
    cf_perfeito: ['..VVV.......', '.VxxxV..VVV.', '.VxYxV.VxxxV', '..vYv..VxYxV', '...vvv..vYv.', '..VVxVV..v..', '.LVxYxVLg...', '.GLvYvLGGL..', '.gGGvGGgGG..', '..gggGggg...'],
    cf_gerbera: ['...c.c......', '..cCcCc.....', '.cCCYCCc....', '..cYYyc..c.c', '.cCCyCCccCcC', '..cCcCccCCYC', '...c.cg.cYYy', '.L...gL.cCyC', '.GL..gG..cCc', '..GLLgGLLg..', '..gGGGGGGg..', '...gggggg...'],
    cf_onzehoras: ['....M.......', '..MmMm..M...', '..mYYm.MmMm.', '.M.mm..mYYm.', 'mMm.L.L.mmLM', 'mYmLGLGL.LmM', '.mGGgGGgGGmY', '.LGgGGgGGgGm', '..gGgGgGgGg.', '...gggggggg.'],
    cf_copoleite: ['...ww.......', '..wwwS......', '..wwYwS..ww.', '..SwYwS.wwwS', '...SwS..wYwS', '....g...SwS.', 'LL..g.LL.g..', 'GGL.gLGG.gLL', '.GGLgGGgLgGG', '.gGGgGGGGGGg', '..gGGgGGgGg.', '...gggggggg.'],
    cf_dalia: ['...oOo......', '..oOQOOo....', '.oOQWQOOo...', '.OQWYWQOo.oO', '.oOQWQOOooOQ', '..oOQOOooOQW', '...oOoo.oOQO', '.LL..gL..oOo', 'LGGL.gGLL.g.', '.gGGGgGGGLg.', '..gGGGGgGGg.', '...ggggggg..'],
    cf_samambaia: ['...f....f...', '.f.Lf..fL.f.', '.Lf.Lf.L.fL.', 'f.LfGLfGfL.f', '.L.GLGGLG.L.', '..LGfGGfGL..', 'fLG.LGGL.GLf', '.LGGgGGgGGL.', '..gGGggGGg..', '...ggg.gg...'],
  });
  SPRS.cf_tulipa2 = cor('cf_tulipa', 'mM', 'yY'); SPRS.cf_tulipa3 = cor('cf_tulipa', 'mM', 'RP'); SPRS.cf_dalia2 = cor('cf_dalia', 'oOQ', 'rRP'); SPRS.cf_campo = cor('cf_margarida', 'w', 'Y').map(r => r.replace(/Yy|yY/g, m => m === 'Yy' ? 'Oo' : 'oO')); SPRS.cf_papoula = cor('cf_margarida', 'wYy', 'Rkk');
}
// a beira do lago: taboa e vitória-régia
Object.assign(SPRS, {
  ag_mourao: ['.BBB.', 'BbbbB', '.bBb.', '.bbk.', '.wwS.', '.bBk.', '.bbk.', '.bBk.', '.bbk.', '..bk.'],
  ag_taboa: ['....b......', '....B...b..', '....B...B..', '.L..b...B..', '.L..G...b..', '.G..G.L.G..', '.GL.g.L.G.L', '..G.G.G.g.L', '..GLG.GLG.G', '..gGGLGGG.G', '...GgGGgGG.', '...gGGGgGg.', '....ggGgg..'],
  ag_taboa2: ['......b....', '..b...B....', '..B...B..L.', '..B.L.b..G.', '..b.L.G..G.', 'L.G.G.G.LG.', 'G.G.GLG.G..', '.GGLGGgLG..', '..gGGGGGg..', '...ggGgg...'],
  ag_vitoria: ['...LLGG....', '.LGGGGGGG..', 'LGGGGgGGGGg', 'GGGGg.GGGgg', '.gGGg.gGgg.', '...gg..g...'], ag_vitoria2: ['.....PM....', '...MPWPM...', '.LGmMPMmG..', 'LGGGmmGGGg.', 'GGGgGGGGgg.', '.ggGGggg...'],
});
const Spr = { cw: 20, ch: 28, nx: 8, at: {}, tex: null, mat: null };
(() => {
  const N = Object.keys(SPRS), ny = Math.ceil(N.length / Spr.nx), W = Spr.nx * Spr.cw, H = ny * Spr.ch, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), D = x.createImageData(W, H), d = D.data;
  const set = (i, j, r, g, b) => { const o = (j * W + i) * 4; d[o] = r; d[o + 1] = g; d[o + 2] = b; d[o + 3] = 255; };
  N.forEach((n, k) => {
    const R = SPRS[n], h = R.length, w = Math.max(...R.map(r => r.length)), cx = (k % Spr.nx) * Spr.cw, cy = Math.floor(k / Spr.nx) * Spr.ch, x0 = cx + ((Spr.cw - w) >> 1), y0 = cy + Spr.ch - 1 - h, on = (i, j) => { const q = R[j] && R[j][i]; return q && q !== '.' ? q : 0; };
    for (let j = -1; j <= h; j++) for (let i = -1; i <= w; i++) { const q = on(i, j); if (q) { const v = SPAL[q]; set(x0 + i, y0 + j, v >> 16, v >> 8 & 255, v & 255); } else if (h > 6 && j < h) { const e = on(i - 1, j) || on(i + 1, j) || on(i, j + 1) || on(i, j - 1); if (e && !'bB'.includes(e)) { const v = SPAL[e], m = 0.36; set(x0 + i, y0 + j, (v >> 16) * m + 14, (v >> 8 & 255) * m + 6, (v & 255) * m + 12); } } }
    Spr.at[n] = { x0: cx, y0: cy, w, h };
  });
  x.putImageData(D, 0, 0); Spr.cv = c; Spr.W = W; Spr.H = H; const t = Spr.tex = new THREE.CanvasTexture(c); t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; t.flipY = true; t.colorSpace = THREE.NoColorSpace; Spr.tex2 = PX.arredonda(c);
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
  const m = Spr.mat = PX.liso(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); m.onBeforeCompile = sh => { vs(sh); sh.uniforms.uKf = U.kf; sh.uniforms.uAt2 = { value: Spr.tex2 }; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uAt,uAt2; uniform vec4 uEst; uniform float uKf; varying vec2 vAt; varying float vMato; ' + PX.quina).replace('#include <color_fragment>', 'vec4 tx=quina(uAt,uAt2,vAt*vec2(textureSize(uAt,0)),uKf); if(tx.a<.5) discard; diffuseColor=vec4(pow(tx.rgb,vec3(2.2)),1.); if(vMato>.5&&tx.g>tx.r&&tx.g>tx.b) diffuseColor.rgb*=vec3(1.)*(1.-min(1.,uEst.y+uEst.z+uEst.w))+vec3(1.1,1.03,.7)*uEst.y+vec3(2.1,.92,.8)*uEst.z+vec3(1.3,.86,2.1)*uEst.w;').replace('normal *= faceDirection;', ''); sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection=1.; vec3 normal=normalize(vNormal); vec3 nonPerturbedNormal=normal;'); };
  const z = Spr.depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }); z.onBeforeCompile = sh => { vs(sh); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uAt; varying vec2 vAt;').replace('#include <map_fragment>', 'if(texture2D(uAt,vAt).a<.5) discard;'); };
}
initSprMat();
