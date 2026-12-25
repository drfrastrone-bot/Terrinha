'use strict';
// ============================================================
// papo.js — escrever para um amigo: a conversa inteira, o campo embaixo e o teclado aberto entre uma mensagem e outra
// Fica fora do palco, como a caixa de nome, para acompanhar o teclado do celular (visualViewport). Com controle ou na televisão, abre uma lista de frases prontas.
// ============================================================
const Papo = {
  u: '', el: null, FR: ['Oi!', 'Vamos jogar?', 'Vem para cá!', 'Já vou!', 'Valeu!', 'Adorei!', 'Que lindo!', 'Até mais!'],
  abre(u) {
    const a = Amigos.D.A[u]; if (!a || a.e !== 1) return; if (Pad.on) { this.frases(u); return; } const e = this.monta(); this.u = u; this.ht = ''; e.querySelector('.vzf').innerHTML = Amigos.cara(u); e.querySelector('.pah b').textContent = Amigos.nome(u); const i = e.querySelector('input'); i.value = ''; i.setAttribute('aria-label', 'Mensagem para ' + Amigos.nome(u)); Stage.hold = true; e.classList.add('on'); this.ve(1); this.mede(); i.focus();
  },
  monta() {
    if (this.el) return this.el; const e = this.el = document.createElement('div'); e.id = 'papo'; e.innerHTML = `<div class="pap"><div class="pah"><div class="vzf"></div><span class="amh"><b></b><small></small></span><button data-p="x" aria-label="Fechar">${svg('x')}</button></div><div class="pal"></div><div class="paf">${this.FR.map(t => `<button data-p="f">${t}</button>`).join('')}</div><div class="pae"><input maxlength="140" autocomplete="off" enterkeyhint="send" placeholder="Escreva aqui"><button class="btn go" data-p="ok" aria-label="Enviar">${svg('enviar')}</button></div></div>`; document.body.appendChild(e);
    // o botão não tira o foco do campo: assim o teclado do celular continua aberto
    e.addEventListener('pointerdown', q => { if (q.target.closest('[data-p=ok],[data-p=f]')) q.preventDefault(); }); e.addEventListener('mousedown', q => { if (q.target.closest('[data-p=ok],[data-p=f]')) q.preventDefault(); });
    e.addEventListener('click', q => { const am = q.target.closest('[data-a=am]'), b = q.target.closest('[data-p]'); if (am) { this.fecha(); Amigos.clica(am.dataset.id, am); } else if (q.target === e || (b && b.dataset.p === 'x')) { this.fecha(); Snd.play('fecha'); } else if (b) this.manda(b.dataset.p === 'f' ? b.textContent : ''); });
    const v = window.visualViewport, f = () => { if (this.u) this.mede(); }; if (v) { v.addEventListener('resize', f); v.addEventListener('scroll', f); } addEventListener('resize', f); return e;
  },
  // ocupa só o pedaço da tela que o teclado deixou livre
  mede() { const v = window.visualViewport, h = v ? v.height : innerHeight, s = this.el.style, c = this.el.classList; s.height = Math.round(h) + 'px'; s.top = Math.round(v ? v.offsetTop : 0) + 'px'; c.toggle('baixo', h < 330); c.toggle('largo', innerWidth > 760 && h > 560); this.fim(); },
  fim() { const l = this.el.querySelector('.pal'); l.scrollTop = 1e6; },
  manda(t) { const i = this.el.querySelector('input'), x = Amigos.limpa(t || i.value); if (!x || !this.u) return; if (!t) i.value = ''; Amigos.envia(this.u, 'm', x); Snd.play('fala'); this.ve(1); },
  // chamado a cada novidade da conversa
  ve(fim) {
    if (!this.u) return; const a = Amigos.D.A[this.u]; if (!a || a.e !== 1) { this.fecha(); return; } const l = this.el.querySelector('.pal'), h = Amigos.baloes(this.u), s = this.el.querySelector('.pah small'), g = Amigos.G[this.u], c = Amigos.lig ? Amigos.como(this.u) : 'Procurando a internet'; if (s.textContent !== c) s.textContent = c; s.className = g && g.on ? 'on' : ''; if (h === this.ht) return; const perto = fim || l.scrollHeight - l.scrollTop - l.clientHeight < 60; this.ht = h; l.innerHTML = h; if (perto) this.fim();
  },
  fecha() { if (!this.u) return; this.u = ''; this.el.classList.remove('on'); this.el.querySelector('input').blur(); Stage.hold = false; scrollTo(0, 0); setTimeout(() => dispatchEvent(new Event('resize')), 250); Amigos.desce(); },
  // com o controle: um toque manda a frase, e escrever outra coisa abre o teclado da tela
  frases(u) {
    const nm = Amigos.nome(u), vai = t => { t = Amigos.limpa(t); if (t && Amigos.D.A[u]) { Amigos.envia(u, 'm', t); Snd.play('fala'); } Amigos.abre(u); };
    sheet(`<div class="prm"><div class="nth"><div><small>Escolha uma frase, e ela vai na hora</small><h2>Mensagem para ${esc(nm)}</h2></div><button class="btn sm fxx" data-s="x" aria-label="Fechar">${svg('x')}</button></div><div class="vvs">${this.FR.map(t => `<button data-s="f">${t}</button>`).join('')}</div><button class="btn paw" data-s="esc">${svg('lapis')}Escrever outra coisa</button></div>`, { c: 'xl', f: (k, b) => { const t = b.textContent; closeSheet(); if (k === 'f') vai(t); else { Amigos.abre(u); askName('Mensagem para ' + nm, '', vai, 140); } } });
  },
};
// com a conversa aberta, o teclado é todo dela
addEventListener('keydown', e => { if (!Papo.u) return; e.stopPropagation(); if (e.key === 'Escape') { e.preventDefault(); Papo.fecha(); } else if (e.key === 'Enter' && !e.isComposing) { const b = document.activeElement; if (b && b.closest && b.closest('#papo button')) return; e.preventDefault(); Papo.manda(); } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) { const i = Papo.el.querySelector('input'); if (document.activeElement !== i) i.focus(); } }, true);
