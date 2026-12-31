'use strict';
// ============================================================
// precos.js — o preço tem motivo: a cada dia alguém da cidade precisa mais de um produto, ou sobra outro. Vender muito de uma coisa só enche o mercado.
// S.mt = { produto: [1 alta | -1 baixa, motivo] } · S.ch = { produto: 0..1 } quanto do mercado você já encheu
// ============================================================
IC.sobe = icPx(['............', '.......xxxxx', '........xxxx', '.......xxxxx', '......xxx.xx', '.x...xxx...x', 'xxx.xxx.....', '.xxxxx......', '..xxx.......', '...x........', '............', 'xxxxxxxxxxxx']);
IC.desce = icPx(['............', '...x........', '..xxx.......', '.xxxxx......', 'xxx.xxx.....', '.x...xxx...x', '......xxx.xx', '.......xxxxx', '........xxxx', '.......xxxxx', '............', 'xxxxxxxxxxxx']);
IC.pausa = icPx(['............', '............', '..xxx..xxx..', '..xxx..xxx..', '..xxx..xxx..', '..xxx..xxx..', '..xxx..xxx..', '..xxx..xxx..', '..xxx..xxx..', '..xxx..xxx..', '............', '............']); // o relógio do celular: o dia está parado
// motivos de alta: texto, ou [texto, estações em que vale]
const ALTAS = {
  trigo: ['A Padaria recebeu uma encomenda de cem pães.', 'O Mercado ficou sem trigo na prateleira.'], cenoura: ['A Escola fará bolo de cenoura para a merenda.', 'O Tempero da Serra fará sopa de legumes.'], milho: ['O Tempero da Serra fará pamonha o dia inteiro.', 'O Cinema está sem milho para a pipoca.'],
  morango: ['A Sorveteria lançou o sabor morango.', 'A Padaria fará torta de morango.'], tomate: ['O Tempero da Serra mudou o molho da casa.', 'Meia cidade resolveu fazer macarronada.'], girassol: ['A Boutique vai encher a vitrine de girassóis.', 'A praça vai ganhar flores novas.'],
  abobora: ['O Tempero da Serra fará doce no tacho.', 'A Escola fará um concurso de abóboras.'], cafe: ['A Pousada está cheia e o café acabou cedo.', 'O Banco terá reunião o dia todo.', ['Com esse frio, todo mundo quer café.', [3]]], cana: ['A praça vai ter caldo de cana.', 'O Mercado quer cana fresca para o balcão.'],
  uva: ['O Mercado vai montar cestas de frutas.', 'A Pousada quer uva no café da manhã.'], cacau: ['A Sorveteria fará casquinha de chocolate.', 'A Padaria quer aprender a fazer bombom.'], acai: ['A Sorveteria vendeu todo o açaí ontem.', ['Com esse calor, todo mundo quer açaí.', [1]]], arroz: ['O Tempero da Serra pôs arroz vermelho no cardápio.', 'A Pousada quer servir o arroz que só tem aqui.'],
  rosa: ['Tem casamento na cidade e faltam flores.', 'A Boutique vai perfumar a loja com rosas.'], melancia: ['Com esse calor, a melancia sumiu das bancas.', 'A Escola fará um piquenique.'], mandioca: ['O Tempero da Serra fará escondidinho.', 'A Pousada vai servir tapioca.'], couve: ['O Tempero da Serra fará creme de couve-flor.', 'A Escola pôs verdura nova na merenda.'],
  ovo: ['A Padaria fará bolo de festa.', 'A Pousada vai servir omelete no café da manhã.'], ovopato: ['A Padaria quer fazer um pão de ló bem alto.', 'O Tempero da Serra fará massa fresca.'], leite: ['A Sorveteria fará sorvete de creme.', 'A Escola pediu leite para a merenda.'], la: ['A Boutique começou uma coleção de cachecóis.', 'A Pousada quer mantas novas nos quartos.'],
  trufa: ['O Tempero da Serra vai receber um crítico famoso.', 'O Tempero da Serra criou um prato com trufa.'], leitecabra: ['O Tempero da Serra fará queijo de cabra.', 'A Padaria quer testar um pão com leite de cabra.'], pluma: ['A Boutique fará chapéus com plumas.', 'O Cinema vai enfeitar a noite de estreia.'],
  farinha: ['A Padaria vai assar pão a noite toda.', 'A Escola fará uma oficina de pizza.'], queijo: ['A Padaria fará pão de queijo em dobro.', 'A Pousada quer uma tábua de queijos.'], geleia: ['A Pousada quer geleia no café da manhã.', 'A Padaria fará rosquinhas recheadas.'], especial: ['O Banco trocou a cafeteira e quer café especial.', 'A Pousada recebeu gente que entende de café.'],
  rapadura: ['A praça vai ter um dia de doces.', 'A Padaria fará pé de moleque.'], suco: ['O Cinema está sem suco para a sessão de hoje.', 'A Escola fará gincana, e gincana dá sede.'], chocolate: ['A Padaria fará bolo de chocolate.', 'O Cinema quer bombons para a estreia.'],
  cremel: ['A Sorveteria fará chantili para as taças.', 'O Tempero da Serra fará sopa cremosa.'], manteiga: ['A Padaria fará pão na chapa a manhã toda.', 'A Pousada quer manteiga fresca no café da manhã.'], bala: ['O Cinema quer balas para vender na entrada.', 'A Boutique vai dar balas de brinde.'], pirulito: ['A Escola fará a festa do pirulito.', 'A Sorveteria quer pirulitos para enfeitar as taças.'],
};
const Preco = {
  // ---------- 6 h: o que a cidade quer hoje ----------
  dia() {
    const n = Est.n(), an = S.mt || {}, I = Object.keys(ITEMS).filter(k => k !== 'buque' && canMake(k)), novo = I.filter(k => !an[k]), L = (novo.length > 1 ? novo : I).sort(() => Math.random() - 0.5), M = {}, alta = L.length < 2 ? L.length : L.length < 8 ? 1 : 2;
    for (const k of L.slice(0, alta)) { const T = (ALTAS[k] || []).filter(t => typeof t === 'string' || t[1].includes(n)), t = pick(T); if (!t) continue; M[k] = [1, typeof t === 'string' ? t : t[0]]; S.tg[k] = 1.34 + Math.random() * 0.16; this.vai(k); }
    if (L.length > 3) { const k = L[alta], nm = ITEMS[k].nm.toLowerCase(), T = ['Chegou um caminhão de ' + nm + ' de fora.', 'O Mercado ainda tem bastante ' + nm + ' na prateleira.']; if (CROP[k]) T.push('A safra de ' + nm + ' foi boa em todo o vale.'); M[k] = [-1, pick(T)]; S.tg[k] = 0.74 + Math.random() * 0.08; this.vai(k); }
    S.mt = M; for (const k in S.ch) { S.ch[k] *= 0.3; if (S.ch[k] < 0.04) delete S.ch[k]; }
  },
  vai: k => { S.pr[k] += (S.tg[k] - S.pr[k]) * 0.8; }, // a notícia já amanhece no preço
  // ---------- mercado cheio ----------
  enche(k, n) { if (S.lv < 4) return; S.ch = S.ch || {}; S.ch[k] = Math.min(1, (S.ch[k] || 0) + n / (320 + S.lv * 95)); }, // no começo só há um ou dois produtos: não pesa
  folga: k => S.ch && S.ch[k] ? 1 - S.ch[k] * 0.25 : 1,
  passo(dt) { for (const k in S.ch) { S.ch[k] -= S.ch[k] * dt / 420; if (S.ch[k] < 0.02) delete S.ch[k]; } },
  cheio: k => !!(S.ch && S.ch[k] > 0.34),
  // ---------- em palavras ----------
  de(k) { if (this.cheio(k)) return { s: -1, c: 1, t: 'Você vendeu muito e o mercado encheu.' }; const m = S.mt && S.mt[k]; return m ? { s: m[0], t: m[1] } : null; },
  alta: k => !!(S.mt && S.mt[k] && S.mt[k][0] > 0 && !Preco.cheio(k)),
  tit(k) { const m = this.de(k); return `${ITEMS[k].nm} em ${m.s > 0 ? 'alta' : 'baixa'}`; },
  // a notícia do dia: a maior alta entre o que você produz
  dodia() { const L = Object.keys(S.mt || {}).filter(k => this.alta(k) && canMake(k)); return L.sort((a, b) => ITEMS[b].v - ITEMS[a].v)[0] || ''; },
  manchete() { const k = this.dodia(); return k ? `${this.tit(k)}. ${S.mt[k][1]}` : ''; },
  // embaixo do preço, na lista do celeiro e na carga do mercado
  selo(k) { const m = this.de(k); return m ? `<span class="mtv ${m.s > 0 ? 'up' : 'dn'}">${svg(m.c ? 'caixa' : m.s > 0 ? 'sobe' : 'desce')}<span>${m.t}</span></span>` : ''; },
  // o que está em alta ou em baixa e ainda não está no celeiro
  mural() {
    const L = Object.keys(S.mt || {}).filter(k => canMake(k) && !(S.stock[k] > 0)).sort((a, b) => S.mt[b][0] - S.mt[a][0]); if (!L.length) return '';
    return `<p class="sec">Hoje na cidade</p><div class="grp mtg">${L.map(k => `<div class="row">${img('i:' + k)}<div class="tx"><b>${this.tit(k)}</b><span>${S.mt[k][1]}</span></div><i class="mts ${S.mt[k][0] > 0 ? 'up' : 'dn'}">${svg(S.mt[k][0] > 0 ? 'sobe' : 'desce')}</i></div>`).join('')}</div>`;
  },
};
