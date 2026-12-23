'use strict';
// ============================================================
// quanto.js — escolher a quantidade: menos, mais, barra de arrastar e atalhos. Usado no app Vender e no mercado da cidade.
// ============================================================
const Qtd = {
  k: '', n: 1, max: 1, un: 0, f: null, pega: 0, h: 0,
  // k: produto · max: quantos tem · un: preço de cada · txt(n): frase de baixo · f(k, n): vender
  abre(k, max, un, txt, f, n) { if (this.k !== k || !this.n) this.n = Math.min(max, n || 10); this.k = k; this.max = max; this.un = un; this.txt = txt; this.f = f; this.n = clamp(this.n, 1, max); },
  html() { const m = this.max, C = [[10, '10'], [25, '25'], [50, '50'], [100, '100'], [500, '500']].filter(([v]) => v < m && v >= m / 12).slice(0, 2); return `<div class="qtd"><div class="qtl"><button data-q="-1" aria-label="Menos">${svg('menos')}</button><div><b class="qn">${fmt(this.n)}</b><small>de ${fmt(m)}</small></div><button data-q="1" aria-label="Mais">${svg('mais')}</button></div><div class="qbar" role="slider" tabindex="0" aria-label="Quantidade" aria-valuemin="1" aria-valuemax="${m}" aria-valuenow="${this.n}"><i style="width:${this.pct()}%"></i><u style="left:${this.pct()}%"></u></div><div class="qch">${C.map(([v, t]) => `<button data-qs="${v}">${t}</button>`).join('')}<button data-qs="m">Metade</button><button data-qs="t">Tudo</button></div><button class="wide btn go" data-qv="1">${this.rot()}</button><p class="qtx">${this.txt(this.n)}</p></div>`; },
  pct() { return this.max > 1 ? (this.n - 1) / (this.max - 1) * 100 : 100; }, rot() { return `<span>Vender ${fmt(this.n)}</span> <b>${rs(Math.round(this.un * this.n))}</b>`; },
  poe(n) { n = clamp(Math.round(n), 1, this.max); if (n === this.n) return; this.n = n; for (const e of document.querySelectorAll('.qtd')) { e.querySelector('.qn').textContent = fmt(n); const p = this.pct() + '%'; e.querySelector('.qbar i').style.width = p; e.querySelector('.qbar u').style.left = p; e.querySelector('.qbar').setAttribute('aria-valuenow', n); e.querySelector('[data-qv]').innerHTML = this.rot(); e.querySelector('.qtx').innerHTML = this.txt(n); } },
  arrasta(e) { const r = this.el.getBoundingClientRect(), [x] = Stage.at(e), [c] = Stage.at({ clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 }), w = (Stage.rot ? r.height : r.width) - 20; this.poe(1 + clamp((x - c) / w + 0.5, 0, 1) * (this.max - 1)); },
  solta() { this.pega = 0; clearTimeout(this.h); },
};
IC.menos = icPx(['............', '............', '............', '............', '............', 'xxxxxxxxxxxx', 'xxxxxxxxxxxx', '............', '............', '............', '............', '............']); if (!IC.mais) IC.mais = icPx(['.....xx.....', '.....xx.....', '.....xx.....', '.....xx.....', '.....xx.....', 'xxxxxxxxxxxx', 'xxxxxxxxxxxx', '.....xx.....', '.....xx.....', '.....xx.....', '.....xx.....', '.....xx.....']);
Stage.el.addEventListener('pointerdown', e => {
  const b = e.target.closest('.qbar'), q = e.target.closest('[data-q]'); if (b) { e.preventDefault(); Qtd.el = b; Qtd.pega = 1; try { b.setPointerCapture(e.pointerId); } catch (x) { } Qtd.arrasta(e); Snd.play('ui'); return; }
  if (q) { const d = +q.dataset.q; Qtd.pega = 2; Qtd.poe(Qtd.n + d); Snd.play('ui'); buzz(6); let t = 380, s = 1, k = 0; const go = () => { if (Qtd.pega !== 2) return; Qtd.poe(Qtd.n + d * s); if (++k % 8 === 0) s = Math.min(50, s * 2); t = 70; Qtd.h = setTimeout(go, t); }; clearTimeout(Qtd.h); Qtd.h = setTimeout(go, t); } // segurar anda mais rápido
});
addEventListener('pointermove', e => { if (Qtd.pega === 1) Qtd.arrasta(e); }); for (const v of ['pointerup', 'pointercancel']) addEventListener(v, () => Qtd.solta());
Stage.el.addEventListener('click', e => { const s = e.target.closest('[data-qs]'), v = e.target.closest('[data-qv]'); if (s) { const k = s.dataset.qs; Qtd.poe(k === 't' ? Qtd.max : k === 'm' ? Qtd.max / 2 : +k); Snd.play('ui'); } else if (v) { const { k, n } = Qtd; Qtd.k = ''; Qtd.f(k, n); } });
Stage.el.addEventListener('keydown', e => { if (!e.target.classList || !e.target.classList.contains('qbar')) return; const d = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageUp: 10, PageDown: -10 }[e.key]; if (d) { e.preventDefault(); e.stopPropagation(); Qtd.poe(Qtd.n + d); } });
