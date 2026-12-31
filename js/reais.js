'use strict';
// ============================================================
// reais.js — quanto custa cada coisa, em reais e centavos. TODO PREÇO DO JOGO SE MUDA AQUI.
// Os catálogos continuam nos próprios arquivos (nome, nível, tamanho); este, carregado depois deles, põe o preço de verdade em cada um.
// De onde vêm os números: cotação do produtor e do atacado (café, milho, trigo, cenoura, tomate, uva, cacau, cana, melancia), tabela Fipe
// (carros, tratores e caminhões usados), salário médio registrado, preço da terra e da obra por metro quadrado e lojas do Brasil, em dezembro de 2026.
// O que não tem preço de loja, ou levaria anos de jogo para juntar, segue uma régua só (Real.de), para o ritmo da fazenda não mudar.
// O valor que valia até a 3.40 fica guardado ao lado, com um zero no nome (p0, v0): ele ainda diz a experiência de uma compra e o material de uma obra.
// Coisa nova: ponha o preço no catálogo já em reais. Sem p0, vale a conta de volta (Real.era).
// ============================================================
const Real = {
  // ---------- a régua ----------
  de: p => p <= 0 ? 0 : p * Math.min(2, 5.24 * Math.pow(p, -0.16)), // o valor de até a 3.40, em reais de agora: coisa pequena dobra, coisa enorme cai para um terço
  era: n => n <= 0 ? 0 : n <= 822 ? n / 2 : Math.pow(n / 5.24, 1 / 0.84), // e o caminho de volta
  velho: (o, k) => o[(k = k || 'p') + '0'] === undefined ? Real.era(o[k]) : o[k + '0'],
  // preço de vitrine: 24,90 · 649,90 · 1.690,00 · 24.900,00 · 225.900,00 · 3.890.000,00
  vitrine(n) { const f = (d, t) => Math.max(d, Math.round(n / d) * d) - t; return n <= 0 ? 0 : cent(n < 10 ? f(1, 0.1) : n < 100 ? f(1, 0.1) : n < 1000 ? f(10, 0.1) : n < 1e4 ? f(100, 10) : n < 1e6 ? f(1000, 100) : n < 1e7 ? f(1e5, 1e4) : f(1e6, 1e4)); },
  // número redondo, de prêmio, doação e empréstimo: 25 · 130 · 2.400 · 58.000
  redondo(n) { if (n <= 0) return 0; const d = n < 100 ? 5 : n < 1000 ? 10 : Math.pow(10, Math.floor(Math.log10(n)) - 1); return Math.max(d, Math.round(n / d) * d); },
  poe(o, k, n) { if (!o) return; if (o[k + '0'] === undefined) o[k + '0'] = o[k]; o[k] = n; },
  // põe a tabela T em um catálogo: o que está escrito vale, e o resto sai da régua
  lista(L, T, k, f) { k = k || 'p'; for (const o of L) if (o && o[k]) this.poe(o, k, T && T[o.id] !== undefined ? T[o.id] : (f || this.vitrine)(this.de(o[k]))); },
  // ---------- a passagem de uma fazenda de antes da 3.41 ----------
  // Uma vez só, com a fazenda ainda como foi guardada. Ninguém fica com menos: o que a pessoa tem não diminui, e dobra quando é pouco; o que ela deve não aumenta
  passa(o) {
    if (!o || typeof o !== 'object' || o.rl) return; o.rl = 1; const n = v => Number.isFinite(+v) ? +v : 0, mais = v => cent(Math.max(n(v), this.de(n(v)))), menos = v => cent(Math.min(n(v), this.de(n(v)))), L = v => Array.isArray(v) ? v.filter(q => q && typeof q === 'object') : [], ob = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
    const c = n(o.cash); o.cash = c < 0 ? -menos(-c) : mais(c); if (ob(o.ban).rec) o.ban.rec = mais(o.ban.rec); if (ob(ob(o.te).c).v) o.te.c.v = mais(o.te.c.v); if (ob(o.te).b) o.te.b = menos(o.te.b);
    if (Array.isArray(ob(o.mata).dv)) o.mata.dv = o.mata.dv.map(v => c > 0 ? cent(n(v) * o.cash / c) : n(v)); // o recado da mata mostra o que entrou, já nos valores de agora
    for (const l of L(o.loans)) { const q = LOANS[l.k], k = q ? Math.min(1, q.v / q.v0) : 1; l.left = cent(n(l.left) * k); l.day = cent(n(l.day) * k); }
    const m = ob(o.mes); if (m.a) { const t = sum(ob(m.a)), k = t > 0 ? Math.min(1, this.de(t) / t) : 1; for (const q in ob(m.a)) m.a[q] = cent(n(m.a[q]) * k); } for (const f of L(m.f)) { f.v = menos(f.v); f.v0 = menos(f.v0); }
    for (const q of L(o.contracts)) { let a = 0, b = 0; for (const i in ob(q.need)) if (ITEMS[i]) { a += ITEMS[i].v * n(q.need[i]); b += this.velho(ITEMS[i], 'v') * n(q.need[i]); } if (b) q.pay = cent(n(q.pay) * Math.max(1, a / b)); }
    for (const t of L(ob(o.td).L)) t.g = this.redondo(mais(t.g)); if (ob(o.cid).g) o.cid.g = Math.ceil(mais(o.cid.g)); for (const i in ob(o.lot)) { const q = ob(o.lot[i]); if (q.d !== 'eu') q.v = menos(q.v); }
    for (const id in ob(o.ob)) { const q = OBRA[id], d = ob(o.ob[id]); if (!q || d.ok || !d.g) continue; d.g = Math.ceil(Math.max(d.g, d.g * q.g / q.g0)); if (d.g >= q.g && Object.keys(q.i).every(k => n(ob(d.i)[k]) >= q.i[k])) d.g = q.g - 1; /* falta 1 real, para a pessoa terminar a obra com a própria mão */ }
    if (n(o.best) > 0) { const k = menos(o.best) / o.best; if (k < 1) { o.best = cent(o.best * k); for (const d of L(o.days)) { for (const q of [ob(d.in), ob(d.out)]) for (const i in q) q[i] = cent(n(q[i]) * k); d.inv = cent(n(d.inv) * k); d.p = cent(n(d.p) * k); } } } // o melhor dia continua sendo o melhor, e dá para bater
    if (o.made && n(o.mi) > 0) { if (!Array.isArray(o.msgs)) o.msgs = []; o.msgs.push({ who: 'banco', t: `O vale agora usa preço de verdade, até os centavos! Semente, colheita, carro, terra e salário mudaram juntos. ${o.cash > c && c > 0 ? `O seu saldo acompanhou: de ${rs(c)} para ${rs(o.cash)}.` : c > 0 ? 'O seu saldo não diminuiu, e as coisas grandes ficaram mais baratas.' : 'O que você devia não aumentou.'} Tudo o que você construiu continua seu.`, d: n(o.day), n: 1 }); while (o.msgs.length > 40) o.msgs.shift(); }
  },
  prato: k => REALG[k] || 19.90, // receita nova sem preço na tabela ainda vale alguma coisa
  fora(o) { if (o) o.rl = 1; return o; }, // a fazenda de outra pessoa abre como veio: quem passa é o aparelho dela
  // prêmio em dinheiro que acompanha o nível: 65 no começo, uns 1.100 no nível 10, uns 3.000 no 20
  nivel: (lv, m) => { const v = (30 + 34 * Math.pow(lv, 1.5)) * m; return Math.max(5, Math.round(v / 5) * 5); },
};

// ---------- o que a fazenda produz ----------
// planta: [semente e trato de um canteiro, quanto vale a colheita, o que é essa colheita]
const REALP = {
  trigo: [7.90, 21.29, 'saco 15 kg'], cenoura: [22.50, 50.20, 'caixa 20 kg'], milho: [19.90, 65.92, 'saca 60 kg'], morango: [31.90, 97.90, 'caixa 4 kg'], tomate: [41.90, 128.04, 'caixa 12 kg'], girassol: [46.90, 159.90, 'dez maços'],
  abobora: [56.90, 203.00, 'carga 70 kg'], cafe: [91.90, 284.07, 'saco 10 kg'], cana: [121.90, 373.60, 'carga 2,5 t'], uva: [119.90, 450.00, 'carga 30 kg'], cacau: [229.90, 666.67, 'saco 40 kg'], acai: [284.90, 860.00, 'quatro latas'],
  arroz: [104.90, 329.70, 'saco 30 kg'], algodao: [138.90, 516.00, 'fardo 60 kg'],
};
// as da estação valem sempre um pouco mais que a melhor semente: o que muda é a quantidade, porque o preço do quilo é um só
const REALE = { rosa: [36.00, n => n === 1 ? 'dúzia' : n + ' dúzias'], melancia: [2.72, n => n + ' kg'], mandioca: [4.00, n => n + ' kg'], couve: [6.88, n => n + ' couves'] };
const REALI = {
  ovo: [36.90, 'bandeja de 30'], ovopato: [69.90, 'bandeja de 30'], leite: [139.50, 'latão 50 L'], la: [219.90, 'fardo 20 kg'], trufa: [459.90, 'pote 50 g'], leitecabra: [549.50, 'latão 50 L'], pluma: [879.90, 'maço'],
  farinha: [149.90, 'saco 50 kg'], queijo: [459.00, 'peça 10 kg'], geleia: [525.60, '24 potes'], especial: [1038.40, 'caixa 16 kg'], rapadura: [1494.00, '60 unidades'], suco: [1339.20, '48 garrafas'], chocolate: [2080.80, '72 barras'],
  cremel: [238.80, '12 potes'], manteiga: [778.80, 'caixa 12 kg'], bala: [407.40, 'pacote 6 kg'], pirulito: [444.00, '5 dúzias'], buque: [59.90, 'um buquê'],
};
const REALA = { galinha: [89.90, 9.90], pato: [149.90, 21.90], vaca: [4290, 59.90], ovelha: [2490, 54.90], porco: [5900, 109.90], cabra: [7900, 94.90], avestruz: [14900, 129.90] }; // [o animal, a ração de um dia]
// quem doma um lugar bom gasta mais com a casa do bicho do que com ele
const REALC = { galinha: 990, pato: 4290, vaca: 8900, ovelha: 19900, porco: 45900, cabra: 129900, avestruz: 419900 };

// ---------- na loja ----------
const REALV = { bike: 799.90, quad: 2890, moto: 5990, picape: 9900, caju: 16900, ticotico: 18990, trator: 32900, garoa: 34900, capivara: 44900, beijaflor: 89900, onca: 129900, colheitadeira: 189000, gt: 849900, caminhao: 589900, carreta: 1890000, heli: 10490000 };
const REALU = { luvas1: 1290, luvas2: 13900, tanque: 18900, gpsT: 148900, gpsC: 349000, adubo: 59900, drone: 219900, vara2: 2490, vara3: 14900, silo2: 890000, estufa: 1990000, selecao: 4690000 };
const REALF = { moinho: 7890, queijaria: 42900, doceria: 109900, torrefacao: 589000, engenho: 1390000, sucos: 2790000, chocolateria: 5490000 };
const REALT = { tatu2: 699.90, arara1: 1099, tatu3: 1799, arara2: 2799, pit1: 4299, arara3: 6499, pit2: 9999, pit3: 34900 };
// o prato, por pessoa. A panela gasta sacas e caixas inteiras: o que passa do prato servido sai em encomendas (Tempero) ou em porções (Feira)
const REALG = { pf: 24.90, omelete: 22.90, pamonha: 12.90, peixe: 44.90, bolo: 11.90, rosas: 9.90, melancia: 10.90, vitamina: 14.90, pao: 8.90, creme: 24.90, moqueca: 59.90, escondido: 38.90, paoqueijo: 12.90, torta: 16.90, doce: 10.90, coado: 6.90, banquete: 119.90, brigadeiro: 7.90, acai: 22.90, broa: 8.90, bolinho: 9.90, canjica: 10.90, caldo: 22.90, salada: 19.90, arrozdoce: 11.90, arrozab: 32.90, bemcasado: 6.90 };
// por dia de jogo. O mês das contas tem dez dias: é o salário do mês dividido por dez
const REALS = { peao: 222.68, planta: 233.42, tratador: 224.90, motorista: 348.60, midia: 382.50, carregador: 208.40, despacha: 364.20, gerente: 984.70, lenha: 226.30, serra: 238.90, muda: 198.70 };
const REALM = { madeira: 15.90, pedra: 6.90, tabua: 26.90, prego: 0.90, parafuso: 1.90, tijolo: 1.90, viga: 489.90, ferro: 69.90, carvao: 16.90 };
const REALR = { // roupa: a mesma peça no corpo e na cabeça não se confunde, porque o nome leva o lugar
  'hat:bandana': 19.90, 'hat:bone': 59.90, 'hat:gorro': 39.90, 'hat:boiadeiro': 189.90, 'hat:panama': 349.90, 'hat:coroa': 12900, 'hat:laco': 9.90, 'hat:flor': 12.90, 'hat:tiara': 19.90, 'hat:natal': 19.90, 'hat:florida': 49.90, 'hat:gato': 24.90, 'hat:fone': 349.90, 'hat:praia': 79.90, 'hat:cozinha': 34.90, 'hat:tiaraouro': 6990, 'hat:veu': 489.90, 'hat:feltro': 289.90,
  'top:xadrezAzul': 89.90, 'top:basicaVerde': 39.90, 'top:macacao': 189.90, 'top:florida': 99.90, 'top:jaqueta': 890, 'top:colete': 149.90, 'top:terno': 1290, 'top:dourado': 2490, 'top:listrada': 49.90, 'top:bolinhas': 69.90, 'top:time': 299.90, 'top:crop': 44.90, 'top:ciganinha': 59.90, 'top:moletom': 149.90, 'top:poncho': 289.90, 'top:renda': 159.90, 'top:noivo': 1890, 'top:estampada': 79.90,
  'bottom:bege': 99.90, 'bottom:preta': 119.90, 'bottom:vermelha': 129.90, 'bottom:social': 189.90, 'bottom:short': 79.90, 'bottom:saiaJeans': 99.90, 'bottom:legging': 59.90, 'bottom:saiaXadrez': 79.90, 'bottom:bombacha': 189.90, 'bottom:saiaLonga': 119.90, 'bottom:saiaCouro': 289.90, 'bottom:saiaTule': 199.90,
  'shoes:galocha': 79.90, 'shoes:tenis': 299.90, 'shoes:texana': 489.90, 'shoes:chinelo': 34.90, 'shoes:canoalto': 249.90, 'shoes:sandalia': 119.90, 'shoes:salto': 199.90, 'shoes:patins': 389.90, 'shoes:brilhosa': 159.90, 'face:redondo': 129.90, 'face:escuro': 249.90, 'face:ouro': 2890, 'face:coracao': 49.90, 'face:gatinho': 89.90, 'face:esporte': 289.90,
  'dress:jardim': 139.90, 'dress:chita': 89.90, 'dress:verao': 129.90, 'dress:junino': 149.90, 'dress:cigana': 169.90, 'dress:longo': 249.90, 'dress:renda': 389.90, 'dress:festa': 890, 'dress:princesa': 1890, 'dress:noiva': 4890, 'dress:estampado': 149.90,
  'neck:lenco': 29.90, 'neck:cachecol': 49.90, 'neck:borboleta': 39.90, 'neck:perolas': 590, 'neck:corrente': 3490, 'ear:argola': 29.90, 'ear:florzinha': 24.90, 'ear:perola': 189.90, 'ear:brilhante': 2890, 'back:mochila': 149.90, 'back:cesto': 49.90, 'back:viola': 1190, 'back:capa': 199.90, 'back:borboleta': 129.90, 'back:asas': 189.90,
};
const REALH = { // móveis
  cama: 399.90, casal: 899.90, camarei: 8990, caminha: 79.90, roupeiro: 649.90, comoda: 589.90, criado: 189.90, fogao: 599.90, lenha: 2890, geladeira: 2390, pia: 459.90, filtro: 189.90, cristaleira: 2490, mesa: 449.90, mesared: 649.90, cadeira: 119.90, cadeirab: 149.90, sofa: 1399, sofar: 1899, poltrona: 549.90, balanco: 489.90, rede: 129.90, centro: 249.90, tv: 1899, estante: 389.90, vitrola: 899.90, piano: 36900, lareira: 5490, aquario: 449.90, costura: 1199, planta: 39.90, costela: 89.90, luminaria: 189.90, lampiao: 99.90, bau: 379.90,
  tapete: 149.90, tapazul: 219.90, taplis: 119.90, tapredondo: 259.90, tapvaca: 1290, foto: 29.90, quadro: 119.90, relogio: 69.90, espelho: 489.90, viola: 749.90, prateleira: 89.90, galhos: 14.90, liquid: 189.90, batedeira: 449.90, forno: 549.90, microondas: 649.90, cafeteira: 179.90, fritadeira: 449.90, pressao: 399.90, lavar: 2299, ventilador: 189.90, escriv: 399.90, puff: 129.90, beliche: 1099, penteadeira: 649.90, arcond: 2399, arandela: 119.90, pisca: 39.90, cristal: 1490,
  amonite: 489.90, tita: 1890, chavecid: 2490, htapete: 890, hluz: 690, hpoltrona: 1890, hradio: 1290, hrelogio: 4890, hcama: 7990, hfogao: 9890, moringa: 59.90, balaio: 49.90, angola: 89.90, fuxico: 189.90, cabaca: 149.90, carranca: 249.90, cuco: 690, radioc: 890, vs_cida: 89.90, vs_osvaldo: 189.90, vs_tiao: 129.90, vs_lia: 119.90, vs_nando: 149.90, vs_bia: 89.90, vs_neusa: 49.90, vs_jacira: 59.90, vs_helena: 249.90, quadest: 99.90, tapest: 289.90, almest: 69.90,
  banheira: 4890, lavat: 529.90, vaso: 389.90, toalheiro: 59.90, cesto: 69.90, tapbanho: 34.90, toalhas: 79.90, mesaxad: 369.90, banqueta: 129.90, ilha: 1590, fruteira: 119.90, armaereo: 329.90, panelas: 489.90, biombo: 349.90, cabideiro: 119.90, bancobau: 299.90, diva: 1690, suspensa: 799.90, pebolim: 1290, fliper: 3490, trenz: 690, globo: 189.90, telesc: 1290, caixasom: 399.90, mesaj: 589.90, aparador: 459.90, carrinho: 389.90, sanfona: 4890, zabumba: 790,
  samamb: 44.90, cactos: 36.90, girass: 29.90, orquid: 69.90, bonsai: 189.90, lava: 129.90, castical: 89.90, papelum: 59.90, porquinho: 29.90, ursao: 249.90, tapfelp: 279.90, tapsisal: 179.90, tapestr: 199.90, passad: 99.90, pendente: 39.90, chapeus: 129.90, pratos: 159.90, neon: 349.90, nichos: 99.90, mapam: 119.90, lousa: 79.90,
  xicara: 19.90, caderninho: 16.90, livrinhos: 89.90, violeta: 14.90, velinha: 12.90, vasinho: 19.90, frutinhas: 34.90, paezinhos: 29.90, bulee: 59.90, temperos: 39.90, compotas: 49.90, portaret: 29.90, sucul: 12.90, despert: 39.90, lamparina: 49.90, queijinho: 59.90, bolinho: 45.00, biscoitos: 39.90, caixacost: 64.90, carrinhom: 79.90, galob: 69.90, cuiac: 159.90, radinho: 79.90, perfumes: 139.90, ampulheta: 34.90, camera: 349.90, notebook: 3299,
  potevaga: 49.90, quadroborb: 189.90, terrario: 259.90, aqgrande: 12900, gm_queixo: 489.90, gm_toco: 489.90, gm_trovao: 489.90, gm_dona: 489.90,
};
// a parte do vale em cada obra da cidade. O custo inteiro, e quem paga o resto, ficam em verba.js
const REALO = { posto: 6900, mercado: 12900, museu: 17900, ruas: 26900, praca: 32900, comercio: 46900, restaurante: 52900, escola: 79900, banco: 89900, lazer: 129000, cinema: 149000, guara: 189000, conce: 219000, pousada: 340000, bairro: 460000, serra: 890000 };
const REALD = { // jardim, enfeites, luzes, festas e sinalização
  oak0: 89.90, oak1: 99.90, oak2: 99.90, ipe0: 149.90, ipe1: 149.90, ipe2: 149.90, ipe3c: 189.90, ipeb: 159.90, mango: 129.90, birch: 109.90, pine0: 69.90, araucaria: 189.90, palm: 259.90, jabuticabeira: 249.90, pitangueira: 69.90, manaca: 89.90, hortensia: 24.90, bush0: 24.90, bush1: 29.90, bush2: 29.90, rock0: 19.90, rock1: 39.90, flA: 14.90, flR: 14.90, flB: 14.90, flM: 19.90, girassois: 29.90,
  banco: 289.90, mesa: 489.90, tronco: 39.90, vaso: 34.90, barril: 89.90, caixote: 24.90, fardo: 29.90, fardos: 149.90, correio: 89.90, estrado: 119.90, poste: 349.90, lanterna: 79.90, fogueira: 59.90, espantalho: 69.90, bandeiras: 39.90, arco: 249.90, guardasol: 189.90, balanco: 349.90, carroca: 1890, aboborao: 119.90, catavento: 589.90, lago: 2490, estatua: 1890, fonte: 4890, coreto: 28900,
  arvnatal: 399.90, presentes: 39.90, nataluz: 59.90, bengala: 34.90, bonecon: 129.90, noel: 249.90, estguia: 99.90, rena: 289.90, arconatal: 349.90, presepio: 389.90, treno: 589.90, fogueirao: 149.90, balao: 9.90, mastro: 89.90, correioel: 39.90, tacho: 159.90, noivos: 189.90, arraial: 129.90, barpesca: 389.90, barcomida: 489.90, palco: 3890, varalfita: 39.90, lantpap: 59.90, cestao: 89.90, coelhop: 59.90, pipam: 34.90, balpneu: 99.90, arcobex: 129.90, mesabolo: 289.90, estandarte: 79.90,
  estaca: 29.90, tocha: 24.90, pote: 34.90, lampiao: 189.90, varal: 149.90, poste2: 689.90, refletor: 890, cancela: 2890, cone: 34.90, v_tambor: 129.90, v_cavalete: 89.90, v_pare: 119.90, v_seta: 99.90, v_40: 119.90, v_bicho: 119.90, v_lombada: 219.90, v_faixa: 149.90, v_posterua: 989.90, v_semaforo: 3890, tanqueg: 4990, tanqueg2: 24900, lampcobre: 389.90, sinofaz: 890, arcoipe: 1290, fontesab: 3890,
};

{
  // ---------- produtos ----------
  for (const k in REALP) { const [c, v, u] = REALP[k]; Real.poe(CROP[k], 'c', c); Real.poe(CROP[k], 'v', v); Real.poe(ITEMS[k], 'v', v); UNID[k] = u; }
  for (const k in REALI) { Real.poe(ITEMS[k], 'v', REALI[k][0]); UNID[k] = REALI[k][1]; }
  for (const k in REALE) { Real.poe(CROP[k], 'c', CROP[k].c); Real.poe(CROP[k], 'v', CROP[k].v); Real.poe(ITEMS[k], 'v', ITEMS[k].v); }
  // ---------- animais e currais ----------
  for (const k in REALA) { Real.poe(AN[k], 'p', REALA[k][0]); Real.poe(AN[k], 'feed', REALA[k][1]); Real.poe(CURR[k], 'p', REALC[k]); }
  // ---------- lojas ----------
  Real.lista(VEHS, REALV); Real.lista(UPG, REALU); Real.lista(FACT, REALF); Real.lista(CELS, REALT); Real.lista(MATR, REALM); Real.lista([MATRB.ferro, MATRB.carvao], REALM); Real.lista(Object.values(DECB), REALD);
  for (const w of WEAR) if (w.p > 1) Real.poe(w, 'p', REALR[w.s + ':' + w.id] || Real.vitrine(Real.de(w.p) * 0.2)); // as de 1 real são presente da Terrinha
  Real.lista(Object.values(MOV), REALH);
  // ---------- terra, casa e obras ----------
  for (const L of [PLOTS, BARN, HOUSE, STAND, PEN, PATIO, LENE, TERRAS]) Real.lista(L);
  for (const o of OBZ) if (o.p) { const q = /^c_/.test(o.id) && REALC[o.id.slice(2)], z = { calcada: 39.90, banca: 189.90, porteira: 249.90, celeiro: 649.90, pasto: 990, garagem: 590 }[o.id]; Real.poe(o, 'p', q || z || Real.vitrine(Real.de(o.p))); }
  Real.poe(PONTE, 'p', Real.vitrine(Real.de(PONTE.p)));
  for (const k in CANTO) for (const e of CANTO[k][2]) { e[4] = e[1]; e[1] = Real.vitrine(Real.de(e[1])); }
  // por metro: cerca, chão e rua
  [0, 34.90, 24.90, 39.90, 89.90, 119.90].forEach((p, i) => Real.poe(CERCAS[i], 'p', p)); [0, 0, 24.90, 34.90, 39.90].forEach((p, i) => Real.poe(CHAOS[i], 'p', p)); [0, 9.90, 39.90, 69.90].forEach((p, i) => Real.poe(VIAS[i], 'p', p));
  [0, 189.90, 249.90, 349.90, 489.90, 689.90, 890, 1890, 2890].forEach((p, i) => Real.poe(PAREDES[i], 'p', p)); [0, 149.90, 289.90, 689.90, 990, 1490, 3890].forEach((p, i) => Real.poe(PISOS[i], 'p', p));
  // ---------- por mês ----------
  for (const s of STAFF) Real.poe(s, 'w', REALS[s.id]);
  [[0, 0], [1290, 9.99], [9890, 14.99], [38900, 29.99]].forEach(([p, d], i) => { Real.poe(WIFI[i], 'p', p); Real.poe(WIFI[i], 'd', d); }); [[0, 0], [49.90, 5.99], [149.90, 15.99]].forEach(([p, d], i) => { Real.poe(PLANO[i], 'p', p); Real.poe(PLANO[i], 'd', d); });
  { const D = { raiz: 289.90, trilheiro: 549.90, jabuti: 1190, jacare: 2490, ipe: 4890, manaca: 9890 }; for (const s of SPONS) { Real.poe(s, 'day', D[s.id] || cent(Real.de(s.day))); } }
  // ---------- banco, cidade e negócios ----------
  [5000, 25000, 90000, 350000].forEach((v, i) => Real.poe(LOANS[i], 'v', v));
  for (const o of OBRAS) if (o.g) Real.poe(o, 'g', Real.redondo(Real.de(o.g))); for (const o of CIDO) { o.p1 = Real.redondo(Real.de(o.p)); /* o preço até a 3.55 */ Real.poe(o, 'p', REALO[o.id]); } for (const o of TPOB) Real.poe(o, 'p', Real.vitrine(Real.de(o.p)));
  for (const k in NEG) for (const t of NEG[k].et) { Real.poe(t, 'p', Real.vitrine(Real.de(t.p))); Real.poe(t, 'r', cent(t.r * t.p / t.p0)); } // paga-se no mesmo tempo de antes
  // ---------- rio, mato e lavra ----------
  { const f = v => cent(2.4 * Math.pow(v, 0.88)); for (const L of [PEIXES, INSETOS, ACHADOS, GEMAS]) for (const o of L) if (o.v) Real.poe(o, 'v', f(o.v)); }
  // ---------- prêmios ----------
  for (const m of [...MISSIONS, ...ZM]) if (m.r) Real.poe(m, 'r', Real.redondo(Real.de(m.r)));
  for (const a of ACH) { a.r0 = a.r; a.r = a.r.map(r => Real.redondo(Real.de(r))); if (a.k === 'income') { a.n0 = a.n; a.n = a.n.map(n => Math.min(n, Real.redondo(Real.de(n)))); } }
}
