'use strict';
// ============================================================
// seta.js: o cursor do mouse, desenhado ponto por ponto como o resto do jogo. Só existe para quem joga com mouse.
//   D       os desenhos, em 16 por 16. Os do mundo têm sempre a mesma pontinha no canto, que é onde o clique acontece
//   em()    o que está embaixo do mouse, pela mesma ordem do toque (tapWorld, em js/game.js): só olha, não faz nada
// Os estilos usam --c-seta, --c-mao, --c-pega, --c-fecha e --c-mira. Sem mouse, valem os cursores comuns.
// ============================================================
const Seta = {
  P: { k: '#3b1f10', w: '#fffaf0', s: '#ecd3a0', o: '#c99a55', g: '#5fb84a', G: '#2f7f34', r: '#e8643c', R: '#b23c22', b: '#58b4ea', B: '#2a74b8', y: '#ffd23f', Y: '#d9921c', m: '#a8642f', M: '#6f3d1c', c: '#c3ccd8', C: '#7f8b9d', p: '#f0506a', P: '#ffc4d0', e: '#17323a' },
  D: {
    seta: ['k...............', 'kk..............', 'kwk.............', 'kwwk............', 'kwwwk...........', 'kwwwwk..........', 'kwwwwwk.........', 'kwwwwwwk........', 'kwwwwwwwk.......', 'kwwwwwwwwk......', 'kwwwwwssskk.....', 'kwwkwwk..kkkkk..', 'kwk.kwskkgggggk.', 'kk..kwskgggGGk..', '.....kwskGGGk...', '.....kkkkkkk....'],
    mao: ['....kk..........', '...kwwk.........', '...kwwk.........', '...kwwk.........', '...kwwkkk.......', '...kwwkwwkkk....', '...kwwkwwkwwkk..', '.kkkwwwwwwwwkwk.', 'kwwkwwwwwwwwwwk.', 'kwwwwwwwwwwwwsk.', '.kwwwwwwwwwwwsk.', '..kwwwwwwwwwssk.', '...kwwwwwwwssk..', '...krrrrrrrrk...', '...kRRRRRRRRk...', '...kkkkkkkkkk...'],
    aperta: ['................', '....kk..........', '...kwwk.........', '...kwwk.........', '...kwwkkk.......', '...kwwkwwkkk....', '...kwwkwwkwwkk..', '.kkkwwwwwwwwkwk.', 'kwwkwwwwwwwwwsk.', '.kwwwwwwwwwwwsk.', '..kwwwwwwwwwssk.', '...kwwwwwwwssk..', '...kssssssssk...', '...krrrrrrrrk...', '...kRRRRRRRRk...', '...kkkkkkkkkk...'],
    pega: ['................', '......kkkk......', '...kkkwwkwkk....', '..kwwkwwkwwkkk..', '..kwwkwwkwwkwwk.', '...kwwwwwwwkwwk.', '.kkkwwwwwwwwwwk.', 'kwwkwwwwwwwwwwk.', 'kwwwwwwwwwwwwsk.', '.kwwwwwwwwwwwsk.', '..kwwwwwwwwwssk.', '...kwwwwwwwssk..', '...kwwwwwwwsk...', '...krrrrrrrrk...', '...kRRRRRRRRk...', '...kkkkkkkkkk...'],
    fecha: ['................', '................', '................', '................', '....kkkkkkkk....', '...kwwkwwkwwkk..', '...kwwwwwwwkwwk.', '..kkwwwwwwwwwwk.', '.kwwwwwwwwwwwwk.', '.kwwwwwwwwwwwsk.', '..kwwwwwwwwwssk.', '...kwwwwwwwssk..', '...kwwwwwwwsk...', '...krrrrrrrrk...', '...kRRRRRRRRk...', '...kkkkkkkkkk...'],
    mira: ['......kkk.......', '......kwk.......', '......kwk.......', '......kwk.......', '......kkk.......', '................', 'kkkkk.....kkkkk.', 'kwwwk..k..kwwwk.', 'kkkkk.....kkkkk.', '................', '......kkk.......', '......kwk.......', '......kwk.......', '......kwk.......', '......kkk.......', '................'],
    colhe: ['kkk.............', 'kwwkkkkkk.......', 'kwkkoooookk.....', '.kkok...kkokk...', '..kok.....kok...', '..kok.yyk.kok...', '.kkokyyYkgkokk..', 'kyykyyYkgGgkpk..', 'koooooooooooook.', 'kmomomomomomomk.', '.komomomomomok..', '.kmomomomomomk..', '..komomomomok...', '..kMmMmMmMmMk...', '...kkkkkkkkk....', '................'],
    rega: ['kkk.............', 'kwwk............', 'kwk....kkkkk....', '.k....kBBBBBk...', '.kk...kB...kBk..', 'kbbk..kbbbbkkBk.', '.kbbk.kbbbbbk.Bk', '..kbbkkbbbbbk.Bk', '...kbbbbbbbbkkBk', '....kbbbbbbBkBk.', '.b...kbbbbbBkk..', 'b.b..kbbbbBBk...', '.b.b.kbbbBBBk...', 'b.b..kBBBBBBk...', '......kkkkkk....', '................'],
    planta: ['kkk.............', 'kwwk............', 'kwk.............', '.k..kkk...kkk...', '...kgggk.kgggk..', '...kGgggkgggGk..', '....kGggkggGk...', '.....kkGkGkk....', '.......kGk......', '.......kGk......', '....kkkkGkkkk...', '..kkmmmmmmmmmkk.', '.kmmMmmmMmmmmmmk', '.kMMMMMMMMMMMMMk', '..kkkkkkkkkkkkk.', '................'],
    ara: ['kkk.............', 'kwwk............', 'kwk..........kk.', '.k..........kook', '...........kook.', '..........kook..', '..kk.....kook...', '.kcck...kook....', 'kcccCk.kook.....', 'kcccCCkook......', '.kccCCkkk.......', '..kcCCCk........', '...kkCCk........', '.....kk.........', '................', '................'],
    corta: ['kkk.............', 'kwwk....kk......', 'kwk....kcckk....', '.k....kcccCkk...', '.....kwcccCrrk..', '....kwccccCrok..', '....kwcccCkook..', '.....kwcCkkook..', '......kkkkook...', '........kook....', '.......kook.....', '......kook......', '.....kook.......', '.....kok........', '......k.........', '................'],
    pedra: ['kkk.............', 'kwwk.kkkkk......', 'kwk.kcccccck....', '.k...kkkCCCCk...', '........kkoCCk..', '.........kookCk.', '........kookkCk.', '.......kook.kck.', '......kook..kck.', '.....kook...kck.', '....kook.....k..', '...kook.........', '..kook..........', '..kok...........', '...k............', '................'],
    fala: ['kkk.............', 'kwwkkkkkkkkkk...', 'kwkwwwwwwwwwwk..', '.kwwwwwwwwwwwwk.', '.kwwwwwwwwwwwwk.', '.kwwrrwrrwrrwwk.', '.kwwrrwrrwrrwwk.', '.kwwwwwwwwwwwwk.', '.kwwwwwwwwwwwwk.', '..kssssssssssk..', '...kkkkksskkk...', '.......kssk.....', '........ksk.....', '.........kk.....', '................', '................'],
    porta: ['kkk.............', 'kwwkkkkkkkk.....', 'kwkooooooook....', '.kkommmmmmokk...', '..kommmmmmok....', '..komMMMMmok....', '..komMmmMmok....', '..komMmmMmok....', '..kommmmmyok....', '..kommmmmYok....', '..komMMMMmok....', '..komMmmMmok....', '..komMMMMmok....', '.kkommmmmmokk...', 'ksssssssssssk...', 'kkkkkkkkkkkkk...'],
    carro: ['kkk.............', 'kwwk.kkkkkk.....', 'kwkkkeeeeeekk...', '.kkeekkkkkkeek..', '.keekk....kkeek.', '.keek......keek.', 'keekk......kkeek', 'keeekkkkkkkkeeek', 'keeeeeekkeeeeeek', 'keekkkkrrkkkkeek', 'keek..kRRk..keek', '.keek..kek.keek.', '.keekk.kek.keek.', '..keekkkekkeek..', '...kkeeeeeekk...', '.....kkkkkk.....'],
    amor: ['kkk.............', 'kwwk............', 'kwk.kkk...kkk...', '.k.kpppk.kpppk..', '..kpPPppkpppppk.', '..kpPpppppppppk.', '..kppppppppppRk.', '..kpppppppppRRk.', '...kppppppppRk..', '....kppppppRk...', '.....kppppRk....', '......kppRk.....', '.......kRk......', '........k.......', '................', '................'],
  },
  HOT: { mao: [5, 0], aperta: [5, 1], pega: [8, 8], fecha: [8, 8], mira: [7, 7] }, // onde fica o clique. Nos outros, no canto
  CS: {}, on: false, k: '', x: -1, y: 0, t: 0, dp: 0,
  // um ponto do desenho ocupa sempre um número inteiro de pontos da tela, em qualquer monitor
  faz(n) {
    const r = window.devicePixelRatio || 1, u = Math.max(1, Math.round(2 * r)), c = document.createElement('canvas'); c.width = c.height = 16 * u; const g = c.getContext('2d'); this.D[n].forEach((l, y) => { for (let x = 0; x < 16; x++) if (l[x] !== '.') { g.fillStyle = this.P[l[x]]; g.fillRect(x * u, y * u, u, u); } });
    const h = this.HOT[n] || [0, 0], q = `url(${c.toDataURL()})`, pt = `${Math.round((h[0] + 0.5) * u / r)} ${Math.round((h[1] + 0.5) * u / r)}`, fim = { mao: 'pointer', aperta: 'pointer', pega: 'grab', fecha: 'grabbing', mira: 'crosshair', seta: 'default' }[n] || 'pointer';
    for (const s of [`image-set(${q} ${r}x)`, `-webkit-image-set(${q} ${r}x)`]) { const v = `${s} ${pt}, ${fim}`; if (window.CSS && CSS.supports && CSS.supports('cursor', v)) return v; } return r === 1 ? `${q} ${pt}, ${fim}` : fim;
  },
  de(n) { return this.CS[n] || (this.CS[n] = this.faz(n)); },
  liga() {
    this.on = true; this.CS = {}; this.dp = window.devicePixelRatio || 1; const e = document.documentElement.style; for (const n of ['seta', 'mao', 'pega', 'fecha', 'mira']) e.setProperty('--c-' + n, this.de(n)); this.k = ''; cv.style.cursor = this.de('seta');
  },
  aperta(q) { if (this.on) document.documentElement.style.setProperty('--c-mao', this.de(q ? 'aperta' : 'mao')); },
  poe(n) { if (this.k === n) return; this.k = n; cv.style.cursor = this.de(n); },
  // ---------- o que está embaixo do mouse ----------
  em(sx, sy) {
    if (mode === 'title' || !S) return 'seta'; if (mode === 'obra' || mode === 'deco') return Colo.on ? 'fecha' : 'pega'; if (Field.cam) return 'mira'; if (mode !== 'play' || P.veh || Cap.on || Avo.on || Feira.on || Gesto.on || Oficio.on || Oficio.or || Gar.eu || Lenha.J) return 'seta';
    _ray.setFromCamera(PX.toNdc(sx, sy), cam); const R = _ray.ray, at = h => { const t = (h - R.origin.y) / R.direction.y; return [R.origin.x + R.direction.x * t, R.origin.z + R.direction.z * t]; }, [x, z] = at(0), passa = t => /^(entrar|abrir|bater)/i.test(t) ? 'porta' : /conversar|falar|café/i.test(t) ? 'fala' : 'mao';
    for (const id in Viz.g) { const o = Viz.g[id]; for (const h of [0.3, 1, 1.6]) { const q = at(h); if (dist(q[0], q[1], o.x, o.z) < 0.75) return 'fala'; } }
    if (Dentro.on) { if (Salao.on || (Dentro.def.trava && Dentro.def.trava())) return 'seta'; let b = null, bd = 0.45; for (const p of Dentro.pts) { if (p.on && !p.on()) continue; for (const h of [0, 0.5, 1]) { const q = at(h * (p.alt || 1.1)), d = Dentro.dist(p, q[0], q[1]); if (d < bd) { bd = d; b = p; } } } return b ? b.ic === 'porta' || b.ic === 'sair' ? 'porta' : passa(String(typeof b.t === 'function' ? b.t() : b.t)) : 'seta'; }
    { const q = at(0.45); if (Dog.m && Dog.m.visible && dist(q[0], q[1], Dog.x, Dog.z) < 0.8) return 'amor'; } if (Visita.on) return 'seta';
    const i = tileAt(x, z); if (i >= 0 && S.plots[(i / 48) | 0]) return { colher: 'colhe', regar: 'rega', plantar: 'planta', arar: 'ara' }[tileNeed(i)] || 'seta';
    for (const id in S.veh) { if (Gar.gd(id)) continue; const v = S.veh[id]; for (const h of [0.2, 0.9]) { const q = at(h); if (dist(q[0], q[1], v.x, v.z) < (id === 'caminhao' ? 2 : 1.3)) return 'carro'; } }
    { const q = at(0.5); for (const a of S.animals) { const m = animM[a.id]; if (m && Math.min(dist(q[0], q[1], m.x, m.z), dist(q[0], q[1], m.x, m.z - 0.6)) < 0.9) return a.rdy ? 'colhe' : 'amor'; } }
    { const e = Lenha.mira(at), a = e && Lenha.acao(e); if (a) return { corta: 'corta', machado: 'corta', quebra: 'pedra', picareta: 'pedra', planta: 'planta' }[a.k] || 'mao'; }
    const o = poiEm(at); return o ? passa(String(typeof o.t === 'function' ? o.t() : o.t)) : 'seta';
  },
  // confere seis vezes por segundo, e só se o mouse estiver em cima do jogo
  passo(dt) { if (!this.on || this.x < 0 || (this.t -= dt) > 0) return; this.t = 0.16; if (this.dp !== (window.devicePixelRatio || 1)) this.liga(); let k = 'seta'; try { k = this.em(this.x, this.y); } catch (e) { } this.poe(k); },
};
addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || TV.on) return; if (!Seta.on) Seta.liga(); if (e.target === cv) [Seta.x, Seta.y] = Stage.at(e); else Seta.x = -1; }, { passive: true });
for (const n of ['pointerdown', 'pointerup', 'pointercancel']) addEventListener(n, e => { if (e.pointerType === 'mouse') Seta.aperta(n === 'pointerdown'); }, { passive: true, capture: true });
