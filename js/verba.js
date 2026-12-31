'use strict';
// ============================================================
// verba.js — as contas de cada obra da cidade: quanto custa de verdade, quem paga cada parte e o que ela devolve para a fazenda
//   VERBA[obra] = [custo inteiro, [[quem paga, quanto], ...], quem paga o resto, o que é a parte do vale]
//   A parte do vale (CIDO.p, em reais.js) é a única que sai do caixa da prefeitura, e é para ela que a pessoa doa
//   Custos do Brasil de dezembro de 2026. Rua: perto de 2,2 milhões por quilômetro. Escola: a média das escolas federais novas
//   O caixa também junta sozinho: um pouco por dia (Pref.dia) e 2% do que a fazenda vende na cidade (S.cid.im)
//   VOLTA diz o que a obra pronta devolve. Quem calcula preço, freguês, juro ou combustível pergunta aqui. Vale para toda fazenda
// S.cid.v = 1: já passou para os preços de agora · S.cid.pv = { obra: preço de antes }, para a obra que já tinha dinheiro no caixa
// ============================================================
const VERBA = {
  posto: [1180000, [], 'Rede Beira-Rio', 'O terreno e a calçada'],
  mercado: [4880000, [['Feirantes e Seu Osvaldo', 260000]], 'Estado', 'A terraplanagem e a doca'],
  museu: [3640000, [['Incentivo à cultura', 2600000]], 'Estado', 'As vitrines e as luzes'],
  ruas: [3300000, [['Governo federal', 2200000]], 'Estado', 'O meio-fio e os bueiros'],
  praca: [1260000, [], 'Estado', 'Os bancos e as mudas'],
  comercio: [920000, [['Lia e Nando, pelo banco', 640000]], 'Estado', 'A calçada e os postes'],
  restaurante: [780000, [], 'Dona Zefa, pelo banco', 'A ligação de água e gás'],
  escola: [12100000, [['Governo federal', 9680000]], 'Estado', 'O muro, a horta e a quadra'],
  banco: [2900000, [], 'Banco do Vale', 'O terreno e a calçada'],
  lazer: [1450000, [], 'Estado', 'A escada e os chuveiros'],
  cinema: [4200000, [['Incentivo à cultura', 2900000]], 'Estado', 'As poltronas'],
  guara: [5600000, [], 'Guará Entregas', 'A rua de acesso e a rede de luz'],
  conce: [3900000, [['Tião, pelo banco', 1850000]], 'Fábricas', 'O terreno e a calçada'],
  pousada: [3400000, [['Rosália, pelo banco', 1250000]], 'Estado', 'O jardim e a rede de água'],
  bairro: [9800000, [['Governo federal', 6100000]], 'Estado', 'O parque e as praças'],
  serra: [14300000, [], 'Estado', 'A iluminação e as árvores'],
};
const VOLTA = { // o que volta para a fazenda, na voz da placa
  posto: 'Combustível 26% mais barato', mercado: 'O preço cai menos quando você vende muito', museu: 'Todo domingo, 8% mais fregueses na sua banca', ruas: 'Seus veículos gastam 10% menos combustível', praca: 'Todo dia, 2% mais fregueses na sua banca', comercio: 'Pedidos do caminhão pagam 2% a mais', restaurante: 'Um salão para você abrir de noite', escola: 'Encomendas de merenda para a sua fazenda',
  banco: 'Juros do cheque especial caem de 1,5% para 1%', lazer: 'Frutas valem 4% a mais na cidade', cinema: 'De noite, 5% mais fregueses na sua banca', guara: 'Suas compras saem na hora, sem esperar', conce: 'A oficina do mês custa 15% menos', pousada: 'Mais um cliente fixo para a sua fazenda', bairro: 'Dois terrenos para negócio e 3% mais fregueses', serra: 'Três terrenos para abrir negócio',
};
const Verba = {
  IMP: 0.02, FRUTA: { morango: 1, uva: 1, cacau: 1, acai: 1, melancia: 1 },
  // ---------- quem paga ----------
  tot: k => VERBA[k][0], parte: k => Pref.custo(CIDB[k]),
  // [[quem, quanto, 1 se é a parte do vale]], do maior para o menor, com o vale por último
  quem(k) { const [t, L, r] = VERBA[k], v = this.parte(k), R = L.map(q => [q[0], q[1], 0]); R.push([r, t - v - L.reduce((a, q) => a + q[1], 0), 0]); return R.sort((a, b) => b[1] - a[1]).concat([['O vale', v, 1]]); },
  // a placa de obra: o custo inteiro, a barra dividida e quem paga cada parte
  // al: é a obra da vez, e a parte do vale mostra quanto já entrou no caixa
  placa(k, al) {
    const Q = this.quem(k), t = this.tot(k), vv = q => al ? `<u><i style="width:${Pref.pct(CIDB[k])}%"></i></u><b>${rsk(Math.min(q[1], S.cid.g || 0))} de ${rsk(q[1])}</b>` : `<b>${rs(q[1])}</b>`; return `<div class="vrb"><div class="vrt"><small>Custo da obra</small><b>${rs(t)}</b></div><div class="vrg">${Q.map((q, i) => `<i class="v${q[2] ? 'v' : i}" style="flex:${Math.max(0.05, q[1] / t).toFixed(3)}"></i>`).join('')}</div><div class="vrl">${Q.map((q, i) => `<span class="v${q[2] ? 'v' : i}"><i></i>${q[0]}${q[2] ? vv(q) : `<b>${rs(q[1])}</b>`}</span>`).join('')}</div></div>`;
  },
  // ---------- o que volta. Tudo pequeno: a cidade ajuda, e quem planta continua sendo a pessoa ----------
  tem: k => !!S && Cresce.tem(k),
  povo() { const h = S.time; return (this.tem('museu') && S.day % 5 === 0 ? 1.08 : 1) * (this.tem('praca') ? 1.02 : 1) * (this.tem('bairro') ? 1.03 : 1) * (this.tem('cinema') && (h >= 18 || h < 5) ? 1.05 : 1); },
  pedido() { return this.tem('comercio') ? 1.02 : 1; }, tanque() { return this.tem('ruas') ? 0.9 : 1; }, oficina() { return this.tem('conce') ? 0.85 : 1; }, juro() { return this.tem('banco') ? 0.01 : 0.015; },
  fruta(id, ch) { return this.FRUTA[id] && ch !== 'app' && ch !== 'banca' && this.tem('lazer') ? 1.04 : 1; },
  // ---------- 2% do que a fazenda vende na cidade: quem paga é o comprador ----------
  imposto(n, cat) { if (n > 0 && (cat === 'cidade' || cat === 'contratos') && Cresce.on() && S.cid.am > 1 && !Duo.socio() && !Visita.on) S.cid.im = cent((S.cid.im || 0) + n * this.IMP); },
  // ---------- quem já jogava: a obra que tinha dinheiro no caixa continua pelo preço de antes ----------
  passa() {
    if (!Cresce.on() || S.cid.v || !S.made || Duo.socio() || Visita.on) return; const c = S.cid, o = c.g > 0 && (Pref.alvo() || Pref.prox()); c.v = 1; if (o && o.p1 && o.p1 < o.p) c.pv = { [o.id]: o.p1 }; if (Pref.am() > 1 && Pref.prox()) { c.ex = 1; message('prefeito', `Abri as contas da cidade para todo mundo ver! Cada obra agora mostra quanto custa e quem paga. ${o && c.pv ? `A parte do vale ${Pref.no(o.id)} continua pelo preço combinado.` : ''} Passe aqui que eu explico, com café.`, 1); note({ app: 'mensagens', t: 'As contas da cidade estão abertas', x: 'Quanto custa cada obra e quem paga.', f: () => goPlace('prefeitura') }); } saveLocal();
  },
  limpa(c) { for (const k of ['im', 'v', 'ex']) if (c[k] !== undefined && !(Number.isFinite(c[k]) && c[k] >= 0 && c[k] < 1e10)) delete c[k]; if (c.pv !== undefined) { const r = {}; if (c.pv && typeof c.pv === 'object' && !Array.isArray(c.pv)) for (const o of CIDO) { const v = c.pv[o.id]; if (Number.isFinite(v) && v > 0 && v <= o.p) r[o.id] = Math.round(v); } if (Object.keys(r).length) c.pv = r; else delete c.pv; } },
  torta(c) { const j = JSON.stringify([c.im, c.v, c.ex, c.pv]), q = { im: c.im, v: c.v, ex: c.ex, pv: c.pv && typeof c.pv === 'object' ? Object.assign({}, c.pv) : c.pv }; this.limpa(q); return JSON.stringify([q.im, q.v, q.ex, q.pv]) !== j; },
};
Ev.on('cash', q => Verba.imposto(q.n, q.cat));
