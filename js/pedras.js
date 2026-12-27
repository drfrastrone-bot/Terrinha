'use strict';
// ============================================================
// pedras.js — as pedras bonitas no Museu do Vale: contas e prêmios. A sala abre quando a primeira sai da lavra (js/alas.js)
// S.mu['m:<pedra>'] = dia em que foi doada (conta separada das 48 peças) · S.pq = prêmios da sala já entregues
// ============================================================
model('mv_cristal', g => { g.b(0.34, 0.34, 0.34, 0, 0, 0, PAL.wood, { r: 0.02 }); g.b(0.4, 0.05, 0.4, 0, 0.34, 0, PAL.woodD, { r: 0.01 }); for (const [x, z, h, r, a] of [[0, 0, 0.62, 0.11, 0.04], [0.13, 0.05, 0.4, 0.085, -0.34], [-0.13, 0.04, 0.44, 0.085, 0.32], [0.03, 0.13, 0.27, 0.06, -0.08]]) { g.push(x, 0.38, z, 0, 1, 0, a); g.c(r, r * 1.05, h * 0.74, 0, 0, 0, [0x8a5ad8, 0xe8c8ff], { seg: 6, glow: -1.1 }); g.c(0.01, r, h * 0.26, 0, h * 0.74, 0, [0xc090ff, 0xffffff], { seg: 6, glow: -1.1 }); g.pop(); } });
MOV.cristal = { id: 'cristal', nm: 'Luminária de cristal', w: 1, h: 1, p: 6400, lv: 1, o: { luz: 2.2, g: 'enfeite' }, g: 'enfeite' }; // só sai do museu: não está em MOVEIS, a lista da loja
const Pedras = {
  PQ: [[3, 'din', 8], [6, 'din', 24], [10, 'cristal']],
  tot: () => GEMAS.length, n: () => GEMAS.filter(a => Museu.tem('m:' + a.id)).length, abriu: () => !!(S && S.lav && S.lav.g && Object.keys(S.lav.g).length) || Pedras.n() > 0,
  // a Helena conta da sala, uma vez só, quando a primeira pedra sobe da lavra
  garante() { if (!S || !S.lav || S.seen.lvh || mode !== 'play' || sheetOn || Dentro.on || Visita.on || Avo.on || Gesto.on || !this.abriu()) return; S.seen.lvh = 1; if (!this.n()) message('helena', 'O Tião me contou que você achou uma pedra das bonitas lá embaixo! Desocupei uma sala inteira do museu, pintei de cor de noite e pus dez pedestais. É a Sala das Pedras. Só falta a sua.'); },
  premios() { const n = this.n(), pr = []; for (const [k, t, m] of this.PQ) if (k > (S.pq || 0) && n >= k) { S.pq = k; if (t === 'din') { const v = valeNv(m); cash(v, 'metas'); pr.push([svg('moeda'), '+' + rs(v)]); } else { const c = Casa.d(); c.gu[t] = (c.gu[t] || 0) + 1; pr.push([img('m:mv_' + t), MOV[t].nm + ' para a sua casa']); } } return pr; },
};
// ---------- o museu aprende a receber pedras ----------
{
  const O = {}; for (const k of ['itens', 'nome', 'foto', 'premios', 'deve', 'tela']) O[k] = Museu[k];
  const gem = k => k.slice(0, 2) === 'm:', G = () => S.lav && S.lav.g || {};
  Museu.n = () => S.mu ? Object.keys(S.mu).filter(k => 'piq'.includes(k[0]) && !(k[0] === 'p' ? PEIXE[k.slice(2)] || {} : k[0] === 'i' ? INSB[k.slice(2)] || {} : {}).nv).length : 0; // só as 48 peças: pedra e fóssil têm conta própria
  Museu.itens = function () { return [...O.itens.call(this), ...GEMAS.map(a => ['m:' + a.id, !!G()[a.id]])]; };
  Museu.nome = function (k) { return gem(k) ? GEMB[k.slice(2)].nm : O.nome.call(this, k); };
  Museu.foto = function (k, nd) { if (!gem(k)) return O.foto.call(this, k, nd); const i = 'm:q_' + k.slice(2); return nd ? `<img class="ndq" alt="" src="${icon(i)}">` : img(i); };
  Museu.deve = function () { return O.deve.call(this) || Pedras.PQ.some(([n]) => n > (S.pq || 0) && Pedras.n() >= n); };
  Museu.premios = function () { return [...O.premios.call(this), ...Pedras.premios()]; };
  Museu.tela = function () {
    const h = O.tela.call(this); if ((Phone.tab.pesca || 'peixes') !== 'achados' || !Lavra.tem()) return h; const Q = G(), k = GEMAS.filter(a => Q[a.id]).length, i = h.lastIndexOf('<button class="card cvd"'), s = `<p class="sec">Pedras da lavra <small>${k} de ${GEMAS.length}</small></p><div class="alb">${GEMAS.map(a => `<div class="${Q[a.id] ? '' : 'nd'}">${this.foto('m:' + a.id, !Q[a.id])}<b>${Q[a.id] ? a.nm : '???'}</b><span>${Q[a.id] ? '×' + fmt(Q[a.id].n) : Lavra.fundo(a.g) + ' m'}</span></div>`).join('')}</div>`; return i < 0 ? h + s : h.slice(0, i) + s + h.slice(i);
  };
}
