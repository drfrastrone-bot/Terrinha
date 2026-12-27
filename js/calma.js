'use strict';
// ============================================================
// calma.js — tela calma: os quadros do topo descansam enquanto a pessoa passeia e dentro de casa
// 0: tudo à vista · 1: passeando a pé (volta assim que a pessoa para) · 2: dentro de casa, no museu e na casa dos vizinhos
// O relógio, o celular e o botão de ação ficam sempre. Ajustes: S.set.hc = 1 deixa tudo à vista o tempo todo
// ============================================================
const Calma = {
  n: 0, an: 0, pa: 9, v: null, vt: 9,
  liga: () => !S.set.hc,
  casa: d => !!d && (/^(casa|rancho|vo|museu|mu_.*|lar_.*|lj_.*)$/).test(d),
  // a ajuda na tela aponta para alguma coisa lá de cima
  aponta() { const c = Guia.cur; return !!(Guia.vis && c && c.el && /^#(h-|b-map|b-cons|b-obra)/.test(c.el)); },
  passo(dt) {
    if (!S || !S.made || mode === 'title') { this.poe(0); return; } const v = S.lv + '|' + S.mi; if (this.v !== v) { this.v = v; this.vt = 0; } else this.vt += dt; // subiu de nível ou cumpriu meta: mostra
    const a = mode === 'play' && !P.veh && !P.auto && !Dentro.on && P.v > 0.12; if (a) { this.an += dt; this.pa = 0; } else { this.pa += dt; if (this.pa > 0.45) this.an = 0; }
    if (Dentro.on === 'mata' && !Avo.on && !Cap.on) { this.poe(2); return; } // na mata, só a mochila e a luz do dia
    if (!this.liga() || S.mi < Guia.AUTO || Visita.on || mode === 'obra' || mode === 'deco' || this.aponta() || performance.now() < (HUD.feito || 0)) { this.poe(0); return; }
    if (this.casa(Dentro.on) && !Avo.on && !Cap.on) { this.poe(2); return; } if (mode !== 'play') return; // com uma janela por cima, fica como estava
    this.poe(this.an > 1.8 && this.pa < 0.45 && this.vt > 2.5 && Ctx.k !== 'tile' && !(comboT > 0) ? 1 : 0);
  },
  poe(n) { if (this.n === n) return; const L = Stage.el.classList; L.toggle('calma', n > 0); L.toggle('calma2', n === 2); this.n = n; },
  // dentro de casa os recados comuns esperam a pessoa sair. Quem bate na porta e amigo de verdade passam
  segura() { return this.n === 2 && !noteQ.some(q => q.ami || q.ja); },
};
{ const t0 = HUD.tick; HUD.tick = function (dt) { t0.call(this, dt); Calma.passo(dt); }; }
