// ============================================================
// Caderno da fazenda: duas páginas de verdade (3.48)
//   Num caderno, ninguém escreve onde as folhas são coladas. Metas e Coleções, abertas na fazenda, passam por aqui
//   depois de montadas: cada coisa vai inteira para a página da esquerda ou da direita, e a dobra fica livre. As abas também param antes dela.
//   Tela nova do caderno: diga em REG o que fica em cada página. Sem regra, vale a de Coleções: um assunto em cada página
// ============================================================
const Caderno = {
  tem: app => app === 'metas' || app === 'pesca',
  // divide a tela pronta: s é a parte que rola, h é o cabeçalho
  abre(v, app) {
    const s = v.querySelector('.scr'), h = v.querySelector('header'); if (!s || !h || !s.children.length) return; this.abas(h);
    const E = [...s.children], R = this.REG[app === 'metas' ? Phone.tab.metas || '' : 'pesca'] || this.REG.pesca, a = this.cx('pag'), b = this.cx('pag'), q = this.cx('cdp'); q.appendChild(a); q.appendChild(b); s.appendChild(q);
    R.call(this, E, (...L) => L.forEach(e => e && a.appendChild(e)), (...L) => L.forEach(e => e && b.appendChild(e))); for (const e of E) if (e.parentNode === s && e !== q) a.appendChild(e);
  },
  cx(c) { const e = document.createElement('div'); e.className = c; return e; }, e: (E, c) => E.filter(x => x.classList.contains(c)),
  // as abas de índice: metade em cada página
  abas(h) { const t = h.querySelector('.tabs'); if (!t) return; const B = [...t.children], n = B.length > 4 ? 2 : B.length >> 1, a = this.cx('cda'), b = this.cx('cda'); B.forEach((e, i) => (i < n ? a : b).appendChild(e)); t.appendChild(a); t.appendChild(b); t.classList.add('cdt'); },
  // uma lista repartida: um para cada página, na ordem de leitura
  reparte(e) { const a = e.cloneNode(false), b = e.cloneNode(false); [...e.children].forEach((x, i) => (i % 2 ? b : a).appendChild(x)); e.remove(); return [a, b]; },
  metade(e) { const b = e.cloneNode(false), L = [...e.children]; L.slice(Math.ceil(L.length / 2)).forEach(x => b.appendChild(x)); return [e, b]; },
  REG: {
    // à esquerda, o recado e o dia; à direita, as tarefas
    hoje(E, a, b) { a(...this.e(E, 'enm'), ...this.e(E, 'sqc'), ...this.e(E, 'bau')); b(...this.e(E, 'tdc'), ...this.e(E, 'empty')); },
    // à esquerda, o índice e o nível; à direita, a meta escolhida
    caminho(E, a, b) { const sp = this.e(E, 'split')[0], C = sp ? [...sp.children] : []; a(...this.e(E, 'cmw')); if (C[0]) a(...C[0].children); b(...this.e(E, 'enm'), ...this.e(E, 'meta1'), ...this.e(E, 'cmc'), ...this.e(E, 'cml')); if (C[1]) b(...C[1].children); if (sp) sp.remove(); },
    maestria(E, a, b) { a(...this.e(E, 'mst')); const g = this.e(E, 'grp')[0]; if (g) { const [x, y] = this.reparte(g); a(x); b(y); } },
    conq(E, a, b) { const g = this.e(E, 'ach')[0]; if (g) { const [x, y] = this.reparte(g); a(x); b(y); } },
    pesca(E, a, b) {
      const i0 = E.findIndex(e => e.matches('.sec,.alb')), cv = E.filter(e => e.matches('.cvd')), M = E.filter(e => !cv.includes(e)), n = i0 < 0 ? M.length : M.indexOf(E[i0]); a(...M.slice(0, n)); b(...cv);
      const B = []; let g = null; for (const e of M.slice(n)) { if (e.matches('.sec') || !g || (e.matches('.alb') && g.some(x => x.matches('.alb')))) B.push(g = []); g.push(e); }
      if (B.length === 1) { const k = B[0].find(e => e.matches('.alb')); if (k) { const [, y] = this.metade(k); a(...B[0]); b(y); return; } } B.forEach((L, i) => (i % 2 ? b : a)(...L));
    },
  },
};
