'use strict';
// ============================================================
// tarja.js — as cenas com jeito de filme: barras pretas em cima e embaixo e cartões de título em fundo preto.
// Quem está em cena é o Avo (o sítio do vô), o Cap (capítulos dos vizinhos) e a Volta (a chegada).
// ============================================================
const Tarja = {
  v: 0, e: null, q: 0,
  // a cada quadro: as barras só ficam enquanto a história acontece sozinha (fala, título, gente andando). Quando chega a vez de quem joga, elas saem e a tela fica inteira.
  // Entre uma tarefa e outra há um instante parado: ele não conta, para as barras não irem e voltarem
  passo(dt) {
    const h = Avo.on ? Avo : Cap.on ? Cap : null; let v = h ? h.livre ? 0 : 1 : Volta.on ? 1 : 0; if (v && !this.v && h && this.h === h && !h.dl && !h.el.p.classList.contains('on')) { this.q += dt || 0.016; if (this.q < 0.7) v = 0; } else this.q = 0; this.h = h; if (v === this.v) return; this.v = v;
    if (!this.e) { const e = this.e = document.createElement('div'); e.id = 'tarja'; e.innerHTML = '<i></i><i></i>'; $('stage').insertBefore(e, $('fade')); void e.offsetWidth; } this.e.className = v ? 'on' : ''; $('stage').classList.toggle('filme', !!v);
  },
  // a tela escurece devagar, mostra um título e clareia já no lugar novo. Quem chama é o Avo ou o Cap: this é um deles.
  // f troca o cenário no escuro · html é o título · s, quanto tempo ele fica · o.fica: continua escuro, porque outro cartão vem em seguida
  async cartao(f, html, s, o) {
    this.trava(); const p = this.el.p; if (!p.classList.contains('on')) { p.innerHTML = ''; p.className = 'avp'; void p.offsetWidth; p.classList.add('on'); await this.espera(0.8); } else p.classList.remove('vai');
    if (f) f(); p.innerHTML = html ? `<div>${html}</div>` : ''; stepCam(0, true); await this.espera(s || (html ? 2.3 : 0.4)); if (html) { p.classList.add('vai'); await this.espera(0.4); p.innerHTML = ''; p.classList.remove('vai'); } if (o && o.fica) return; p.classList.remove('on', 'ja'); await this.espera(0.65);
  },
  // tarefa cumprida: a própria frase da tarefa vira "Concluído", sem confete nem janela
  feito(e) { e.className = 'avj on feito'; e.innerHTML = `${svg('ok')}<span>Concluído</span>`; Snd.play('feito'); buzz(12); },
};
