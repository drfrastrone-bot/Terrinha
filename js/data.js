'use strict';
// ============================================================
// data.js — tudo o que dá para balancear: tempos, níveis, tamanhos. Os preços em reais ficam em js/reais.js, que manda nos que estão aqui
// ============================================================
// Lavouras: custo por canteiro, segundos para crescer, preço base, experiência, nível
const CROPS = [
  { id: 'trigo', nm: 'Trigo', c: 5, t: 26, v: 12, xp: 2, lv: 1 },
  { id: 'cenoura', nm: 'Cenoura', c: 10, t: 42, v: 25, xp: 3, lv: 2 },
  { id: 'milho', nm: 'Milho', c: 18, t: 62, v: 46, xp: 5, lv: 3 },
  { id: 'morango', nm: 'Morango', c: 31, t: 85, v: 80, xp: 7, lv: 5 },
  { id: 'tomate', nm: 'Tomate', c: 47, t: 108, v: 122, xp: 9, lv: 7 },
  { id: 'girassol', nm: 'Girassol', c: 72, t: 136, v: 185, xp: 12, lv: 9 },
  { id: 'abobora', nm: 'Abóbora', c: 112, t: 170, v: 290, xp: 15, lv: 12 },
  { id: 'cafe', nm: 'Café', c: 172, t: 214, v: 455, xp: 19, lv: 15 },
  { id: 'cana', nm: 'Cana', c: 262, t: 262, v: 700, xp: 24, lv: 18 },
  { id: 'uva', nm: 'Uva', c: 405, t: 320, v: 1080, xp: 30, lv: 21 },
  { id: 'cacau', nm: 'Cacau', c: 630, t: 390, v: 1690, xp: 38, lv: 25 },
  { id: 'acai', nm: 'Açaí', c: 960, t: 470, v: 2620, xp: 48, lv: 29 },
  // só plantam na própria estação; preço, custo e tempo acompanham a melhor semente que você já tem (Est.ajusta)
  { id: 'rosa', nm: 'Rosa', c: 20, t: 70, v: 60, xp: 6, lv: 3, es: 0 }, { id: 'melancia', nm: 'Melancia', c: 20, t: 70, v: 60, xp: 6, lv: 3, es: 1 }, { id: 'mandioca', nm: 'Mandioca', c: 20, t: 70, v: 60, xp: 6, lv: 3, es: 2 }, { id: 'couve', nm: 'Couve-flor', c: 20, t: 70, v: 60, xp: 6, lv: 3, es: 3 },
  // só nasce em roça alagada (js/varzea.js)
  { id: 'arroz', nm: 'Arroz vermelho', c: 225, t: 240, v: 590, xp: 22, lv: 17, ag: 1 },
  // a semente só chega com a história da Lia (js/caphist3.js). hi: [de quem é a história, a partir de que capítulo]
  { id: 'algodao', nm: 'Algodão', c: 430, t: 335, v: 1180, xp: 31, lv: 22, hi: ['lia', 5] }]; // novas sempre no fim: a posição fica salva
// o que só aparece depois de uma história: a semente do algodão, a Casa do Tear. Quem ainda não viveu não vê nem trancado
const daHist = o => !o || !o.hi || !!(S && S.vz && S.vz[o.hi[0]] && S.vz[o.hi[0]].h >= o.hi[1]);
const CROP = {}; CROPS.forEach((c, i) => { c.i = i; CROP[c.id] = c; });
const ANIMALS = [
  { id: 'galinha', nm: 'Galinha', p: 240, out: 'ovo', t: 40, feed: 9, lv: 2, sp: 0.8, r: 0.28 },
  { id: 'pato', nm: 'Pato', p: 900, out: 'ovopato', t: 54, feed: 21, lv: 4, sp: 0.75, r: 0.28 },
  { id: 'vaca', nm: 'Vaca', p: 2200, out: 'leite', t: 68, feed: 42, lv: 5, sp: 0.45, r: 0.6 },
  { id: 'ovelha', nm: 'Ovelha', p: 5200, out: 'la', t: 96, feed: 65, lv: 8, sp: 0.5, r: 0.45 },
  { id: 'porco', nm: 'Porco', p: 14000, out: 'trufa', t: 135, feed: 130, lv: 11, sp: 0.6, r: 0.45 },
  { id: 'cabra', nm: 'Cabra', p: 46000, out: 'leitecabra', t: 165, feed: 230, lv: 14, sp: 0.7, r: 0.42 },
  { id: 'avestruz', nm: 'Avestruz', p: 190000, out: 'pluma', t: 225, feed: 520, lv: 20, sp: 1.1, r: 0.45 }];
const AN = {}; ANIMALS.forEach(a => AN[a.id] = a);
const ITEMS = { ovo: { nm: 'Ovo', v: 26, xp: 2 }, ovopato: { nm: 'Ovo de pato', v: 50, xp: 3 }, leite: { nm: 'Leite', v: 95, xp: 5 }, la: { nm: 'Lã', v: 210, xp: 8 }, trufa: { nm: 'Trufa', v: 520, xp: 13 }, farinha: { nm: 'Farinha', v: 78, xp: 4 }, queijo: { nm: 'Queijo', v: 330, xp: 9 }, geleia: { nm: 'Geleia', v: 460, xp: 11 }, especial: { nm: 'Café especial', v: 1650, xp: 24 }, leitecabra: { nm: 'Leite de cabra', v: 880, xp: 18 }, pluma: { nm: 'Pluma', v: 2100, xp: 30 }, rapadura: { nm: 'Rapadura', v: 2850, xp: 32 }, suco: { nm: 'Suco de uva', v: 3050, xp: 36 }, chocolate: { nm: 'Chocolate', v: 5200, xp: 50 },
  cremel: { nm: 'Creme de leite', v: 165, xp: 6 }, manteiga: { nm: 'Manteiga', v: 560, xp: 13 }, bala: { nm: 'Bala de morango', v: 300, xp: 8 }, pirulito: { nm: 'Pirulito', v: 350, xp: 9 }, // feitos à mão, na Leiteria e na Banquinha de Doces (oficio.js)
  buque: { nm: 'Buquê', v: 40, xp: 8 } }; // amarrado à mão, com as flores dos canteiros (buque.js)
CROPS.forEach(c => ITEMS[c.id] = { nm: c.nm, v: c.v, xp: c.xp });
// como cada produto é vendido no vale: o preço é sempre do volume inteiro, e não de uma fruta só
const UNID = { trigo: 'o feixe', cenoura: 'o maço', milho: 'o saco', morango: 'a caixa', tomate: 'a caixa', girassol: 'o buquê', abobora: 'o cesto', cafe: 'a saca', cana: 'o fardo', uva: 'a caixa', cacau: 'a saca', acai: 'a lata', rosa: 'o buquê', melancia: 'o cesto', mandioca: 'a caixa', couve: 'a caixa', arroz: 'o saco', ovo: 'a dúzia', ovopato: 'a dúzia', leite: 'o latão', la: 'o fardo', trufa: 'o pote', leitecabra: 'o latão', pluma: 'o maço', farinha: 'o saco', queijo: 'a peça', geleia: 'a caixa', especial: 'a saca', rapadura: 'a caixa', suco: 'a caixa', chocolate: 'a caixa', cremel: 'o pote', manteiga: 'a barra', bala: 'o pacote', pirulito: 'a dúzia' };
const FACT = [
  { id: 'moinho', nm: 'Moinho', p: 5600, lv: 5, in: 'trigo', n: 4, out: 'farinha', t: 8, ds: '4 feixes de trigo viram 1 saco de farinha' },
  { id: 'queijaria', nm: 'Queijaria', p: 44000, lv: 8, in: 'leite', n: 2, out: 'queijo', t: 14, ds: '2 latões de leite viram 1 queijo' },
  { id: 'doceria', nm: 'Doceria', p: 150000, lv: 10, in: 'morango', n: 3, out: 'geleia', t: 12, ds: '3 caixas de morango viram 1 de geleia' },
  { id: 'torrefacao', nm: 'Torrefação', p: 1100000, lv: 15, in: 'cafe', n: 2, out: 'especial', t: 14, ds: '2 sacas de café viram 1 de café especial' },
  { id: 'engenho', nm: 'Engenho', p: 3200000, lv: 18, in: 'cana', n: 3, out: 'rapadura', t: 15, ds: '3 fardos de cana viram 1 caixa de rapadura', nova: 1 },
  { id: 'sucos', nm: 'Casa de sucos', p: 7500000, lv: 22, in: 'uva', n: 2, out: 'suco', t: 15, ds: '2 caixas de uva viram 1 de suco', nova: 1 },
  { id: 'chocolateria', nm: 'Chocolateria', p: 18000000, lv: 26, in: 'cacau', n: 2, out: 'chocolate', t: 17, ds: '2 sacas de cacau viram 1 caixa de chocolate', nova: 1 }];
// Veículos: velocidade, carga, seguidores por estilo
const PAINTS = [0xe5533f, 0x3f86c9, 0xf6bf36, 0x3fa66b, 0xfffaf0, 0x2f3240, 0xff8a3d, 0x8f63d0];
const VEHS = [
  { id: 'bike', nm: 'Bicicleta Vagalume', m: 'vagalume', tp: 'duas', p: 380, lv: 2, sp: 6.6, cap: 8, kind: 'leve', ds: 'Tem cestinha na frente e não gasta nada.', w: ['b', 0, 0.55, 0.34], pc: 3 },
  { id: 'quad', nm: 'Quadriciclo Grilo', m: 'grilo', tp: 'duas', p: 1300, lv: 3, sp: 7.2, cap: 25, kind: 'carga', ds: 'Rápido e barato. Leva 25 produtos para a cidade.', w: ['p', 0.42, 0.55, 0.3], pc: 0 },
  { id: 'moto', nm: 'Moto Grilo 125', m: 'grilo', tp: 'duas', p: 3400, lv: 4, sp: 9.6, cap: 15, kind: 'leve', ds: 'Ligeira na estrada. O baú leva 15 produtos.', w: ['mt', 0, 0.66, 0.36], pc: 6 },
  { id: 'picape', nm: 'Picape Jacaré 79', m: 'jacare', tp: 'carga', p: 6500, lv: 5, sp: 8.6, cap: 80, kind: 'carga', ds: 'A clássica da roça. Leva 80 produtos.', w: ['m', 0.6, 0.98, 0.38], pc: 1 },
  { id: 'caju', nm: 'Caju Mil', m: 'caju', tp: 'carro', p: 14500, lv: 6, sp: 10, cap: 35, kind: 'carro', ds: 'O carrinho de todo mundo. Leva 35 produtos no porta-malas.', w: ['p', 0.54, 0.78, 0.32], pc: 2 },
  { id: 'ticotico', nm: 'Moto Tico-tico', m: 'heranca', tp: 'duas', p: 18000, lv: 6, sp: 9.4, cap: 25, kind: 'leve', ds: 'Vem com carrinho ao lado. Se ninguém for de carona, o cachorro vai. Leva 25 produtos.', w: { l: [['mt', 0.4, 0.38, 0.68, 1], ['mt', 0.4, 0.38, -0.7], ['mt', -0.86, 0.36, -0.06]] }, pc: 3, rz: 1 },
  { id: 'trator', nm: 'Trator Sabiá', m: 'sabia', tp: 'maq', p: 27000, lv: 6, sp: 4.6, cap: 0, kind: 'maq', ds: 'Ara e planta 3 fileiras de uma vez.', w: ['t'], pc: 3 },
  { id: 'garoa', nm: 'Pulverizador Garoa', m: 'sabia', tp: 'maq', p: 38000, lv: 7, sp: 5.4, cap: 0, kind: 'maq', ds: 'Passe pela lavoura e regue 3 fileiras de uma vez.', w: ['m', 0.62, 0.95, 0.38], pc: 1 },
  { id: 'capivara', nm: 'Perua Capivara', m: 'capivara', tp: 'carga', p: 52000, lv: 7, sp: 8.8, cap: 130, kind: 'carga', ds: 'Mansa e espaçosa. Leva 130 produtos.', w: ['m', 0.64, 1.05, 0.38], pc: 5 },
  { id: 'beijaflor', nm: 'Conversível Beija-flor', m: 'heranca', tp: 'carro', p: 95000, lv: 8, sp: 12.4, cap: 40, kind: 'carro', ds: 'De 1958, sem capota e com banco de couro. Cabem quatro. Leva 40 produtos.', w: ['fb', 0.68, 1.08, 0.36, -1.12], pc: 0, rz: 1 },
  { id: 'onca', nm: 'Picape Onça 4x4', m: 'onca', tp: 'carga', p: 165000, lv: 9, sp: 10.8, cap: 200, kind: 'carga', ds: 'Forte e confortável. Leva 200 produtos.', w: ['g', 0.7, 1.14, 0.46], pc: 5 },
  { id: 'colheitadeira', nm: 'Colheitadeira Tucano', m: 'tucano', tp: 'maq', p: 300000, lv: 10, sp: 4.2, cap: 0, kind: 'maq', ds: 'Colhe 3 fileiras de uma vez.', w: ['h'], pc: 2 },
  { id: 'gt', nm: 'Vento GT', m: 'vento', tp: 'carro', p: 1900000, lv: 13, sp: 16, cap: 15, kind: 'carro', ds: 'Esportivo. Seus posts rendem 30% mais seguidores.', w: ['c', 0.62, 1.0, 0.36], pc: 0 },
  { id: 'caminhao', nm: 'Caminhão Touro', m: 'touro', tp: 'carga', p: 1500000, lv: 14, sp: 9.6, cap: 700, kind: 'carga', ds: 'Leva 700 produtos por viagem.', w: ['g', 0.78, 1.7, 0.46, -1.9], pc: 1 },
  { id: 'carreta', nm: 'Carreta Touro Bravo', m: 'touro', tp: 'carga', p: 9800000, lv: 19, sp: 10.4, cap: 2200, kind: 'carga', ds: 'A rainha da estrada. Leva 2.200 produtos por viagem.', w: ['g', 0.8, 1.85, 0.46, -1.75, -2.8], pc: 0 },
  { id: 'heli', nm: 'Helicóptero Gavião', m: 'gaviao', tp: 'maq', p: 32000000, lv: 24, sp: 19, cap: 300, kind: 'heli', ds: 'Voa por cima de tudo. O topo da fazenda.', w: [], pc: 4 }];
const MANU = { veh: 0.012, fact: 0.01 }, manu = (p, k) => cent(Math.max(5, (Math.min(p, 1e5) + Math.min(9e5, Math.max(0, p - 1e5)) * 0.5 + Math.max(0, p - 1e6) * 0.16) * k)); // manutenção por dia, em parte do preço
const VEH_BY = {}; VEHS.forEach(v => VEH_BY[v.id] = v);
const MONTA = { quad: [0.25, 0.46], bike: [0.24, 0.42], moto: [0.36, 0.44] }, GRANDE = { caminhao: 1, carreta: 1 }; // quem anda por fora, à vista · os compridos
// veículo aberto, em que todo mundo aparece. Um lugar por pessoa: [para a esquerda, para trás, altura]. O primeiro é de quem dirige
const ABERTO = { ticotico: [[0.4, 0.36, 0.44], [-0.42, 0.24, 0.24]], beijaflor: [[0.35, 0.1, 0.3], [-0.35, 0.1, 0.3], [0.35, 0.7, 0.3], [-0.35, 0.7, 0.3]] };
const assento = (id, n) => { if (ABERTO[id]) return ABERTO[id][n || 0] || null; const q = n ? Dupla.GAR[id] : MONTA[id]; return q ? [0, q[0], q[1]] : null; }; // null: a pessoa vai lá dentro e não aparece
const senta = (g, q, x, y, z, ry) => { const s = Math.sin(ry), c = Math.cos(ry); g.position.set(x + c * q[0] - s * q[1], y + q[2], z - s * q[0] - c * q[1]); g.rotation.y = ry; };
const temRaiz = () => !!(S && S.raiz), paraTi = q => !q.rz || temRaiz(); // o que é da Herança do vô só aparece para quem recomeçou (js/heranca.js)
const UPG = [
  { id: 'luvas1', nm: 'Ferramentas de aço', p: 850, lv: 3, ds: 'Você trabalha 3 canteiros de cada vez.' },
  { id: 'luvas2', nm: 'Ferramentas profissionais', p: 15000, lv: 7, ds: 'Você trabalha 9 canteiros de cada vez.', need: 'luvas1' },
  { id: 'tanque', nm: 'Tanque de irrigação', p: 20000, lv: 7, ds: 'O trator já rega enquanto planta.', needV: 'trator' },
  { id: 'gpsT', nm: 'Piloto automático do trator', p: 230000, lv: 9, ds: 'O trator planta as roças sozinho.', needV: 'trator' },
  { id: 'gpsC', nm: 'Piloto automático da colheitadeira', p: 720000, lv: 12, ds: 'A colheitadeira colhe sozinha quando está maduro.', needV: 'colheitadeira' },
  { id: 'adubo', nm: 'Adubo premium', p: 72000, lv: 8, ds: 'As plantas crescem 20% mais rápido.' },
  { id: 'drone', nm: 'Drone coletor', p: 400000, lv: 11, ds: 'Recolhe tudo dos animais sozinho.' },
  { id: 'vara2', nm: 'Vara de fibra', p: 5200, lv: 6, ds: 'A barra da pesca fica maior.' },
  { id: 'vara3', nm: 'Vara de campeão', p: 130000, lv: 12, ds: 'Barra bem maior e mais peixes raros.', need: 'vara2' },
  { id: 'silo2', nm: 'Silo de aço', p: 1900000, lv: 16, ds: 'Guarda mais 3.000 produtos.' },
  { id: 'estufa', nm: 'Clima controlado', p: 5200000, lv: 19, ds: 'As plantas crescem mais 15% rápido.' },
  { id: 'selecao', nm: 'Sementes selecionadas', p: 14000000, lv: 23, ds: 'Chance de 12% de colher em dobro.' }];
const PLOTS = [{ p: 0, lv: 1 }, { p: 950, lv: 2 }, { p: 5800, lv: 4 }, { p: 24000, lv: 6 }, { p: 95000, lv: 8 }, { p: 330000, lv: 10 }, { p: 1100000, lv: 13 }, { p: 3400000, lv: 16 }, { p: 9800000, lv: 19 }, { p: 18000000, lv: 22 }, { p: 30000000, lv: 25 }, { p: 48000000, lv: 28 }];
const IRR = p => Real.vitrine(Real.de(2300 * Math.pow(2.2, p)));   // irrigação por terreno
// ---------- celulares: s = segundos para abrir um aplicativo, cam = seguidores por foto, ant = quanto a antena ajuda, tr = chance de travar ----------
const CELS = [
  { id: 'tatu1', m: 'tatu', nm: 'Tatu Tijolinho', p: 0, lv: 1, s: 0.8, cam: 1, ant: 0, tr: 0.07, v: [1, 1, 1], c: 0x8c9486, ds: 'Era do seu avô. Liga quando quer.' },
  { id: 'tatu2', m: 'tatu', nm: 'Tatu Roça', p: 800, lv: 2, s: 0.5, cam: 1.15, ant: 0.15, v: [2, 1, 2], c: 0xe07a2c, ds: 'Cai no chão e continua funcionando.' },
  { id: 'arara1', m: 'arara', nm: 'Arara Canto', p: 2600, lv: 4, s: 0.32, cam: 1.35, ant: 0.15, v: [3, 2, 2], c: 0x2f8fd0, ds: 'Tela colorida e câmera decente.' },
  { id: 'tatu3', m: 'tatu', nm: 'Tatu Trator', p: 6200, lv: 5, s: 0.24, cam: 1.4, ant: 0.45, v: [3, 2, 5], c: 0x5a7a34, ds: 'A melhor antena da roça.' },
  { id: 'arara2', m: 'arara', nm: 'Arara Voo', p: 13000, lv: 7, s: 0.14, cam: 1.65, ant: 0.25, v: [4, 3, 3], c: 0x2aa58a, ds: 'Leve, rápido e com três câmeras.' },
  { id: 'pit1', m: 'pitanga', nm: 'Pitanga Flor', p: 27000, lv: 8, s: 0.1, cam: 1.85, ant: 0.25, v: [4, 4, 3], c: 0xf08fa8, ds: 'Bonito, macio e bom de foto.' },
  { id: 'arara3', m: 'arara', nm: 'Arara Voo Max', p: 62000, lv: 10, s: 0.04, cam: 2.1, ant: 0.45, v: [5, 4, 5], c: 0x5b4bc4, ds: 'Tela enorme e sinal em todo lugar.' },
  { id: 'pit2', m: 'pitanga', nm: 'Pitanga Doce', p: 135000, lv: 12, s: 0, cam: 2.5, ant: 0.4, v: [5, 5, 4], c: 0xc8283c, ds: 'Abre tudo na hora. Foto de revista.' },
  { id: 'pit3', m: 'pitanga', nm: 'Pitanga Ouro', p: 900000, lv: 15, s: 0, cam: 3, ant: 0.6, v: [5, 5, 5], c: 0xf0b428, ds: 'Folheado a ouro. Só para quem pode.' }];
const CELB = {}; CELS.forEach(c => CELB[c.id] = c);
const CAPAS = [0x20242e, 0xe5533f, 0xf6bf36, 0x3fa66b, 0x3f86c9, 0x8f63d0, 0xf08fb8, 0xf4efe4];
// internet: t = segundos de espera, f = chance de cair, r = alcance em metros a partir da casa, d = conta por dia
const WIFI = [{ nm: 'Sem Wi-Fi', p: 0, d: 0, r: 0, t: 9, f: 0, lv: 1 }, { nm: 'Wi-Fi via rádio', mb: '5 Mega', p: 900, d: 14, lv: 3, r: 18, t: 0.75, f: 0.06, ds: 'Pega até o celeiro' }, { nm: 'Fibra do Vale', mb: '300 Mega', p: 13000, d: 55, lv: 6, r: 42, t: 0.16, f: 0, ds: 'Pega em quase toda a fazenda' }, { nm: 'Fibra com antenas', mb: '1 Giga', p: 68000, d: 160, lv: 9, r: 78, t: 0, f: 0, ds: 'Pega até a ponte, sem espera' }];
const PLANO = [{ nm: 'Pré-pago', g: '2G', p: 0, d: 0, t: 1.5, f: 0.14, lv: 1 }, { nm: 'Plano Controle', g: '4G', p: 450, d: 18, lv: 3, t: 0.5, f: 0.03, ds: 'Boa na cidade e na estrada' }, { nm: 'Plano Ilimitado', g: '5G', p: 19000, d: 80, lv: 8, t: 0, f: 0, ds: 'Rápida em qualquer lugar' }];
const netBill = () => cent((WIFI[S.wifi].d + PLANO[S.plano].d) * (Viz.amigo('nando') ? 0.5 : 1));
const BARN = [{ cap: 80, p: 0, lv: 1, nm: 'Celeiro pequeno' }, { cap: 200, p: 1300, lv: 3, nm: 'Celeiro médio' }, { cap: 600, p: 18000, lv: 7, nm: 'Celeiro grande' }, { cap: 2000, p: 360000, lv: 11, nm: 'Armazém' }];
const HOUSE = [{ p: 0, lv: 1, nm: 'Casinha' }, { p: 42000, lv: 6, nm: 'Casa de campo', f: 40 }, { p: 720000, lv: 11, nm: 'Sobrado', f: 250 }, { p: 9500000, lv: 17, nm: 'Casarão', f: 1500 }];
const STAND = [{ p: 0, lv: 1, nm: 'Banca simples', s: 1 }, { p: 2800, lv: 4, nm: 'Banca da estrada', s: 1.7 }, { p: 120000, lv: 9, nm: 'Empório', s: 3 }];
const PEN = [{ cap: 6, p: 0, lv: 1 }, { cap: 12, p: 5400, lv: 5 }, { cap: 20, p: 150000, lv: 10 }, { cap: 30, p: 2200000, lv: 17 }];
// lv: o nível em que a função abria antes da 3.26.1 (vale para quem já tinha chegado lá) · vg: o nível que abre cada vaga
const STAFF = [
  { id: 'peao', nm: 'Zeca', job: 'Colhedor', w: 230, lv: 4, vg: [7, 10, 12, 14, 16, 18], more: [['Tonho', 3, 1, 0], ['Juca', 0, 0, 3], ['Bento', 4, 4, 0], ['Lino', 1, 5, 2], ['Chico', 2, 6, 0]], ds: 'Colhe o que estiver maduro.', look: { skin: 2, hair: 0, hc: 0, hat: 'palha', top: 'xadrezAzul', bottom: 'jeans', shoes: 'botina', face: 'nada' } },
  { id: 'planta', nm: 'Rosa', job: 'Plantadora', w: 370, lv: 6, vg: [8, 11, 13, 15, 17, 19], more: [['Zilda', 2, 3, 0], ['Nair', 1, 2, 3], ['Iara', 4, 4, 0], ['Dirce', 0, 3, 1], ['Luzia', 3, 5, 0]], ds: 'Planta e rega com a semente escolhida.', look: { skin: 3, hair: 2, hc: 1, hat: 'bandana', top: 'macacao', bottom: 'jeans', shoes: 'galocha', face: 'nada' } },
  { id: 'tratador', nm: 'Nino', job: 'Tratador', w: 290, lv: 5, vg: [9, 12, 15, 18], more: [['Duda', 3, 2, 0], ['Beto', 0, 0, 3], ['Noca', 2, 3, 1]], ds: 'Recolhe a produção dos animais.', look: { skin: 1, hair: 1, hc: 2, hat: 'bone', top: 'basicaVerde', bottom: 'bege', shoes: 'botina', face: 'nada' } },
  { id: 'motorista', nm: 'Dalva', job: 'Motorista', w: 1300, lv: 8, vg: [10, 13, 16], more: [['Ramiro', 2, 0, 0], ['Neide', 3, 2, 1]], ds: 'Leva parte do estoque para a cidade a cada 2 horas.', look: { skin: 0, hair: 3, hc: 3, hat: 'nada', top: 'jaqueta', bottom: 'jeans', shoes: 'botina', face: 'escuro' }, needV: 'picape' },
  { id: 'midia', nm: 'Kiko', job: 'Redes sociais', w: 2000, lv: 9, vg: [11, 15], ds: 'Publica uma foto por dia e atrai seguidores.', more: [['Malu', 3, 3, 0]], look: { skin: 1, hair: 4, hc: 4, hat: 'nada', top: 'florida', bottom: 'bege', shoes: 'tenis', face: 'redondo' } },
  { id: 'carregador', nm: 'Dito', job: 'Carregador', w: 420, lv: 6, vg: [10, 14, 17], more: [['Naldo', 1, 0, 2], ['Cleusa', 3, 3, 0]], ds: 'Leva as caixas até os caminhões, no pátio de carga.', look: { skin: 4, hair: 0, hc: 0, hat: 'bone', top: 'xadrez', bottom: 'jeans', shoes: 'botina', face: 'nada' } },
  { id: 'despacha', nm: 'Moacir', job: 'Despachante', w: 950, lv: 7, vg: [11], more: [], ds: 'Aceita os pedidos prontos, chama o caminhão e recebe as suas encomendas.', look: { skin: 2, hair: 1, hc: 0, barba: 1, hat: 'nada', top: 'basicaVerde', bottom: 'bege', shoes: 'botina', face: 'redondo' } },
  { id: 'gerente', nm: 'Olga', job: 'Gerente', w: 5200, lv: 13, vg: [14], more: [], ds: 'Recebe os prêmios e vende a sobra antes de o celeiro encher.', look: { skin: 1, hair: 3, hc: 2, cil: 1, boca: 1, hat: 'nada', top: 'jaqueta', bottom: 'preta', shoes: 'botina', face: 'redondo' } }];
const STAFF_BY = {}; STAFF.forEach(s => { STAFF_BY[s.id] = s; s.max = 1 + s.more.length; });
// a pessoa número n de uma função: mesmo uniforme, rosto e cabelo próprios
const CREW = {}, CREWEX = { peao: ['arregaca', 'lenco'], planta: ['luva'], tratador: ['arregaca', 'luva'], motorista: ['relogio'], midia: ['crachafone'], carregador: ['arregaca', 'suspensorio'], despacha: ['lapis', 'relogio'], gerente: ['broche', 'relogio'], lenha: ['suspensorio', 'luva'], serra: ['luva', 'lapis'], muda: ['arregaca', 'luva'] };
const CREWF = 'Rosa Zilda Nair Iara Dirce Luzia Noca Dalva Neide Malu Cleusa Olga Jandira Creusa'.split(' ');
function crewOf(id, n) {
  n = n | 0; const c = CREW[id + n]; if (c) return c; const s = STAFF_BY[id], m = n ? s.more[n - 1] : null, nm = m ? m[0] : s.nm, l = Object.assign({}, s.look, m ? { skin: m[1], hair: m[2], hc: m[3], barba: 0 } : {}, { ex: CREWEX[id] || [] }), p = STAFF.indexOf(s) * 17 + n * 5;
  if (CREWF.indexOf(nm) >= 0) { l.cil = 1; l.corpo = 1; } else if (n % 3 === 1 && !l.barba) l.barba = 1; return CREW[id + n] = { nm, look: varia(l, p, l.hc === 5 ? 2 : 0) };
}
const LOANS = [{ v: 4000, lv: 4 }, { v: 25000, lv: 8 }, { v: 120000, lv: 12 }, { v: 600000, lv: 16 }];
// Patrocinadores (marcas inventadas)
const SPONS = [
  { id: 'raiz', nm: 'Raiz Viva', tag: 'Sementes que dão certo', c: ['#2f8f4e', '#e9ffd8'], ic: 'folha', day: 180, lv: 4, f: 0, perk: 'Chance de 12% de colheita dupla', goal: { k: 'harvest', n: 120, t: 'Colher 120 plantas' } },
  { id: 'trilheiro', nm: 'Botas Trilheiro', tag: 'Pé no chão, passo firme', c: ['#8a4a22', '#ffe2b8'], ic: 'bota', day: 380, lv: 6, f: 260, perk: 'Você anda 15% mais rápido', goal: { k: 'contract', n: 5, t: 'Entregar 5 pedidos' } },
  { id: 'jabuti', nm: 'Refri Jabuti', tag: 'Refresca devagarinho', c: ['#e0452f', '#fff3d6'], ic: 'copo', day: 1000, lv: 8, f: 900, perk: 'A banca recebe 30% mais clientes', goal: { k: 'standSale', n: 120, t: 'Vender 120 itens na banca' } },
  { id: 'jacare', nm: 'Motores Jacaré', tag: 'Força que não empaca', c: ['#23252f', '#ff8a2f'], ic: 'motor', day: 2600, lv: 10, f: 2600, perk: 'Veículos e máquinas 12% mais baratos', goal: { k: 'citySale', n: 600, t: 'Vender 600 itens na cidade' } },
  { id: 'ipe', nm: 'Ipê Solar', tag: 'Energia do nosso sol', c: ['#f2a81d', '#fffbe6'], ic: 'sol', day: 6200, lv: 12, f: 6500, perk: 'Fábricas 25% mais rápidas', goal: { k: 'factory', n: 160, t: 'Produzir 160 itens nas fábricas' } },
  { id: 'manaca', nm: 'Banco Manacá', tag: 'Seu negócio floresce', c: ['#7a3fa8', '#ffe3fb'], ic: 'flor', day: 15500, lv: 15, f: 16000, perk: '+8% em todas as vendas', goal: { k: 'income', n: 500000, t: 'Faturar R$ 500 mil' } }];
const SPON = {}; SPONS.forEach(s => SPON[s.id] = s);
const slotsFor = lv => lv >= 14 ? 4 : lv >= 10 ? 3 : lv >= 7 ? 2 : lv >= 4 ? 1 : 0;
// Clientes de contrato
const CLIENTS = [
  { id: 'padaria', nm: 'Padaria da Praça', c: '#d98a3a', w: ['trigo', 'ovo', 'farinha', 'leite', 'geleia', 'rapadura', 'chocolate', 'ovopato', 'cremel', 'manteiga'] },
  { id: 'restaurante', nm: 'Tempero da Serra', c: '#c8473a', w: ['cenoura', 'milho', 'tomate', 'queijo', 'trufa', 'abobora', 'suco', 'leitecabra', 'acai', 'mandioca', 'couve', 'melancia', 'ovopato', 'cremel', 'manteiga'] },
  { id: 'mercado', nm: 'Mercado Municipal', c: '#3f8a6a', w: ['trigo', 'cenoura', 'milho', 'morango', 'tomate', 'girassol', 'abobora', 'ovo', 'leite', 'cafe', 'cana', 'uva', 'cacau', 'acai', 'melancia', 'mandioca', 'couve', 'bala', 'pirulito'] },
  { id: 'boutique', nm: 'Boutique Flor', c: '#b35cc0', w: ['la', 'girassol', 'morango', 'pluma', 'rosa', 'bala'] },
  { id: 'banco', nm: 'Banco do Vale', c: '#3f8474', w: ['cafe', 'especial', 'geleia', 'queijo', 'girassol', 'chocolate', 'suco'] }];
const CLI = {}; CLIENTS.forEach(c => CLI[c.id] = c);

// Roupas
const SKINS = [0xffd9b8, 0xf0b98d, 0xc98a5e, 0xa26a46, 0x7d4f38, 0xffe8d8, 0xdda578, 0x5e3a28]; // a ordem não muda: fica salva
const HAIRC = [0x2b2220, 0x6b4028, 0xb8783a, 0xf0c25a, 0xd9563f, 0x8a8f9c, 0xe07bb0, 0x7a2233, 0xf4ecdc, 0x3f7fd0, 0x8a5bd0, 0x3fae8a];
const HAIRS = ['Curto', 'Topete', 'Rabo de cavalo', 'Longo', 'Cachos', 'Coque', 'Careca', 'Longo solto', 'Maria-chiquinha', 'Trança', 'Duas tranças', 'Black power', 'Chanel', 'Ondulado', 'Coque alto', 'Moicano', 'Raspado'];
const WEAR = [
  { s: 'hat', id: 'nada', nm: 'Sem chapéu', p: 0 }, { s: 'hat', id: 'palha', nm: 'Chapéu de palha', p: 0 }, { s: 'hat', id: 'bandana', nm: 'Bandana', p: 120, lv: 2 }, { s: 'hat', id: 'bone', nm: 'Boné', p: 180, lv: 2 }, { s: 'hat', id: 'gorro', nm: 'Gorro', p: 260, lv: 3 }, { s: 'hat', id: 'boiadeiro', nm: 'Chapéu boiadeiro', p: 1400, lv: 5 }, { s: 'hat', id: 'panama', nm: 'Panamá', p: 6500, lv: 9 }, { s: 'hat', id: 'coroa', nm: 'Coroa do agro', p: 250000, lv: 15 },
  { s: 'top', id: 'xadrez', nm: 'Camisa xadrez', p: 0 }, { s: 'top', id: 'basica', nm: 'Camiseta branca', p: 0 }, { s: 'top', id: 'xadrezAzul', nm: 'Xadrez azul', p: 150, lv: 2 }, { s: 'top', id: 'basicaVerde', nm: 'Camiseta verde', p: 90, lv: 2 }, { s: 'top', id: 'macacao', nm: 'Macacão jeans', p: 420, lv: 3 }, { s: 'top', id: 'florida', nm: 'Camisa florida', p: 900, lv: 5 }, { s: 'top', id: 'jaqueta', nm: 'Jaqueta de couro', p: 4800, lv: 8 }, { s: 'top', id: 'colete', nm: 'Colete de tratorista', p: 2200, lv: 6 }, { s: 'top', id: 'terno', nm: 'Terno do agro', p: 28000, lv: 11 }, { s: 'top', id: 'dourado', nm: 'Blazer dourado', p: 180000, lv: 14 },
  { s: 'bottom', id: 'jeans', nm: 'Jeans', p: 0 }, { s: 'bottom', id: 'bege', nm: 'Calça bege', p: 110, lv: 2 }, { s: 'bottom', id: 'preta', nm: 'Calça preta', p: 380, lv: 4 }, { s: 'bottom', id: 'vermelha', nm: 'Calça vermelha', p: 700, lv: 5 }, { s: 'bottom', id: 'social', nm: 'Calça social', p: 9000, lv: 10 },
  { s: 'shoes', id: 'botina', nm: 'Botina', p: 0 }, { s: 'shoes', id: 'galocha', nm: 'Galocha amarela', p: 140, lv: 2 }, { s: 'shoes', id: 'tenis', nm: 'Tênis de corrida', p: 850, lv: 4, ds: 'Anda 10% mais rápido' }, { s: 'shoes', id: 'texana', nm: 'Bota texana', p: 5200, lv: 8, ds: 'Anda 10% mais rápido' },
  { s: 'face', id: 'nada', nm: 'Sem óculos', p: 0 }, { s: 'face', id: 'redondo', nm: 'Óculos redondo', p: 220, lv: 3 }, { s: 'face', id: 'escuro', nm: 'Óculos escuro', p: 1100, lv: 6 }, { s: 'face', id: 'ouro', nm: 'Óculos de ouro', p: 45000, lv: 12 },
  { s: 'dress', id: 'nada', nm: 'Sem vestido', p: 0 }, { s: 'dress', id: 'basico', nm: 'Vestido simples', p: 0 }, { s: 'dress', id: 'jardim', nm: 'Jardineira de saia', p: 380, lv: 2 }, { s: 'dress', id: 'chita', nm: 'Vestido de chita', p: 760, lv: 3 }, { s: 'dress', id: 'verao', nm: 'Vestido de bolinhas', p: 1500, lv: 5 }, { s: 'dress', id: 'junino', nm: 'Vestido junino', p: 2900, lv: 6 }, { s: 'dress', id: 'cigana', nm: 'Vestido ciganinha', p: 6400, lv: 8 }, { s: 'dress', id: 'longo', nm: 'Vestido longo', p: 13000, lv: 10 }, { s: 'dress', id: 'renda', nm: 'Vestido de renda', p: 24000, lv: 11 }, { s: 'dress', id: 'festa', nm: 'Vestido de festa', p: 68000, lv: 13 }, { s: 'dress', id: 'princesa', nm: 'Vestido de princesa', p: 190000, lv: 15 }, { s: 'dress', id: 'noiva', nm: 'Vestido de noiva', p: 600000, lv: 18 },
  { s: 'top', id: 'regata', nm: 'Regata', p: 0 }, { s: 'top', id: 'listrada', nm: 'Camiseta listrada', p: 160, lv: 2 }, { s: 'top', id: 'bolinhas', nm: 'Blusa de bolinhas', p: 320, lv: 3 }, { s: 'top', id: 'time', nm: 'Camisa de futebol', p: 580, lv: 4 }, { s: 'top', id: 'crop', nm: 'Cropped', p: 720, lv: 4 }, { s: 'top', id: 'ciganinha', nm: 'Blusa ciganinha', p: 1250, lv: 5 }, { s: 'top', id: 'moletom', nm: 'Moletom', p: 1700, lv: 6 }, { s: 'top', id: 'poncho', nm: 'Poncho', p: 5600, lv: 8 }, { s: 'top', id: 'renda', nm: 'Blusa de renda', p: 11000, lv: 9 }, { s: 'top', id: 'noivo', nm: 'Terno claro', p: 420000, lv: 18 },
  { s: 'bottom', id: 'saia', nm: 'Saia rodada', p: 0 }, { s: 'bottom', id: 'short', nm: 'Short jeans', p: 130, lv: 2 }, { s: 'bottom', id: 'saiaJeans', nm: 'Saia jeans', p: 240, lv: 3 }, { s: 'bottom', id: 'legging', nm: 'Legging', p: 300, lv: 3 }, { s: 'bottom', id: 'saiaXadrez', nm: 'Saia xadrez', p: 560, lv: 4 }, { s: 'bottom', id: 'bombacha', nm: 'Bombacha', p: 1900, lv: 6 }, { s: 'bottom', id: 'saiaLonga', nm: 'Saia longa', p: 3200, lv: 7 }, { s: 'bottom', id: 'saiaCouro', nm: 'Saia de couro', p: 8800, lv: 9 }, { s: 'bottom', id: 'saiaTule', nm: 'Saia de tule', p: 21000, lv: 11 },
  { s: 'hat', id: 'laco', nm: 'Laço', p: 90, lv: 2 }, { s: 'hat', id: 'flor', nm: 'Flor no cabelo', p: 150, lv: 2 }, { s: 'hat', id: 'tiara', nm: 'Tiara', p: 240, lv: 3 }, { s: 'hat', id: 'natal', nm: 'Gorro de Natal', p: 500, lv: 3 }, { s: 'hat', id: 'florida', nm: 'Coroa de flores', p: 1200, lv: 5 }, { s: 'hat', id: 'gato', nm: 'Orelhas de gato', p: 2100, lv: 6 }, { s: 'hat', id: 'fone', nm: 'Fone de ouvido', p: 3600, lv: 7 }, { s: 'hat', id: 'praia', nm: 'Chapéu de praia', p: 5200, lv: 8 }, { s: 'hat', id: 'cozinha', nm: 'Chapéu de mestre-cuca', p: 9000, lv: 10 }, { s: 'hat', id: 'tiaraouro', nm: 'Tiara de brilhantes', p: 120000, lv: 14 }, { s: 'hat', id: 'veu', nm: 'Véu', p: 210000, lv: 18 },
  { s: 'shoes', id: 'sapatilha', nm: 'Sapatilha', p: 0 }, { s: 'shoes', id: 'chinelo', nm: 'Chinelo', p: 70, lv: 2 }, { s: 'shoes', id: 'canoalto', nm: 'Tênis de cano alto', p: 640, lv: 4 }, { s: 'shoes', id: 'sandalia', nm: 'Sandália', p: 1400, lv: 5 }, { s: 'shoes', id: 'salto', nm: 'Salto alto', p: 9800, lv: 10 }, { s: 'shoes', id: 'patins', nm: 'Patins', p: 26000, lv: 11, ds: 'Anda 10% mais rápido' }, { s: 'shoes', id: 'brilhosa', nm: 'Sapatilha dourada', p: 75000, lv: 13 },
  { s: 'face', id: 'coracao', nm: 'Óculos de coração', p: 700, lv: 4 }, { s: 'face', id: 'gatinho', nm: 'Óculos gatinho', p: 1900, lv: 7 }, { s: 'face', id: 'esporte', nm: 'Óculos esportivo', p: 4200, lv: 8 },
  { s: 'neck', id: 'nada', nm: 'Sem colar', p: 0 }, { s: 'neck', id: 'lenco', nm: 'Lenço', p: 140, lv: 2 }, { s: 'neck', id: 'cachecol', nm: 'Cachecol', p: 480, lv: 4 }, { s: 'neck', id: 'borboleta', nm: 'Gravata-borboleta', p: 900, lv: 5 }, { s: 'neck', id: 'perolas', nm: 'Colar de pérolas', p: 8200, lv: 9 }, { s: 'neck', id: 'corrente', nm: 'Corrente de ouro', p: 48000, lv: 12 },
  { s: 'ear', id: 'nada', nm: 'Sem brinco', p: 0 }, { s: 'ear', id: 'argola', nm: 'Argola', p: 260, lv: 3 }, { s: 'ear', id: 'florzinha', nm: 'Brinco de flor', p: 820, lv: 5 }, { s: 'ear', id: 'perola', nm: 'Brinco de pérola', p: 2600, lv: 7 }, { s: 'ear', id: 'brilhante', nm: 'Brinco de brilhante', p: 39000, lv: 12 },
  { s: 'back', id: 'nada', nm: 'Sem nada', p: 0 }, { s: 'back', id: 'mochila', nm: 'Mochila', p: 740, lv: 4 }, { s: 'back', id: 'cesto', nm: 'Cesto da feira', p: 1600, lv: 6 }, { s: 'back', id: 'viola', nm: 'Viola caipira', p: 7600, lv: 9 }, { s: 'back', id: 'capa', nm: 'Capa', p: 18000, lv: 10 }, { s: 'back', id: 'borboleta', nm: 'Asas de borboleta', p: 85000, lv: 14 }, { s: 'back', id: 'asas', nm: 'Asas de anjo', p: 260000, lv: 16 }];
const WEARK = {}; WEAR.forEach(w => WEARK[w.s + ':' + w.id] = w);
const SLOTS = [['dress', 'Vestidos'], ['top', 'Camisas'], ['bottom', 'Saias e calças'], ['shoes', 'Calçados'], ['hat', 'Cabeça'], ['face', 'Óculos'], ['ear', 'Brincos'], ['neck', 'Pescoço'], ['back', 'Costas']];
const styleScore = w => SLOTS.reduce((s, [k]) => { const it = WEARK[k + ':' + w[k]]; return s + (it && it.p ? Math.round(Math.pow(Real.velho(it), 0.42)) : 0); }, 0);

// Níveis
const xpNeed = lv => Math.round(36 * Math.pow(lv, 2.42) * (lv < 9 ? 1 : 1 + Math.pow((lv - 8) * 0.17, 1.45)));
const TITLES = [[1, 'Sítio'], [4, 'Fazendinha'], [8, 'Fazenda'], [12, 'Fazenda de fartura'], [16, 'Fazenda modelo'], [20, 'Orgulho do Vale'], [25, 'Orgulho do Brasil'], [30, 'Lenda do Vale']];
const titleFor = lv => { let t = TITLES[0][1]; for (const [l, n] of TITLES) if (lv >= l) t = n; return t; };

// Pessoas que mandam mensagem
const PEOPLE = { nando: { nm: 'Nando', r: 'Loja do Nando', c: '#2f8fd0' }, cida: { nm: 'Dona Cida', r: 'Sua avó', c: '#e0567e' }, osvaldo: { nm: 'Seu Osvaldo', r: 'Mercado Municipal', c: '#3f8a6a' }, bia: { nm: 'Bia Prado', r: 'Agente de marcas', c: '#8f63d0' }, tiao: { nm: 'Tião', r: 'Jacaré Multimarcas', c: '#ff8a2f' }, lia: { nm: 'Lia', r: 'Boutique Flor', c: '#b35cc0' }, banco: { nm: 'Banco do Vale', r: 'Gerente Neusa', c: '#3f8474' }, helena: { nm: 'Dona Helena', r: 'Museu do Vale', c: '#9a4632' }, jacira: { nm: 'Jacira', r: 'Sua vizinha', c: '#2f7a5c' } };

// Trilha principal: o jogador sempre sabe o próximo passo
const MISSIONS = [
  { t: 'Colha 10 trigos', who: 'cida', m: 'Que bom ter você aqui! O trigo já está maduro. Vá até ele e toque no botão amarelo para colher. Depois é só plantar e regar de novo.', k: 'crop_trigo', n: 10, r: 60, x: 12, g: 'campo' },
  { t: 'Venda 8 produtos', who: 'osvaldo', m: 'Os carros param na sua banca e compram sozinhos. Com pressa? Vá até o celeiro e venda na hora.', k: 'sales', n: 8, r: 90, x: 15, g: 'app:mercado' },
  { t: 'Plante 12 cenouras', who: 'cida', m: 'Cada semente nova dá mais lucro. Troque a semente no botão ao lado do botão grande.', k: 'plant_cenoura', n: 12, r: 120, x: 20, g: 'semente' },
  { t: 'Entregue um pedido', who: 'osvaldo', m: 'Os comércios da cidade pagam bem mais quando fazem um pedido. Olhe o mural no posto de entregas, perto da rua, chame o caminhão e carregue as caixas.', k: 'contract', n: 1, r: 120, x: 30, g: 'app:contratos' },
  { t: 'Compre 2 galinhas', who: 'cida', m: 'Galinha é dinheiro que cacareja. Tem na Loja do celular, em Animais.', k: 'animals', n: 2, r: 130, x: 30, g: 'app:loja' },
  { t: 'Abra a segunda roça', who: 'cida', m: 'Hora de crescer. Compre a terra ao lado da primeira roça, na placa.', k: 'plots', n: 2, r: 150, x: 40, g: 'app:terras' },
  { t: 'Troque de celular', who: 'nando', m: 'Agora tem gente do vale inteiro querendo falar com você, e o seu Tijolinho engasga. Passe na minha loja, na cidade. Eu aceito o antigo na troca!', k: 'cel', n: 1, r: 150, x: 40, g: 'app:celular' },
  { t: 'Compre uma peça de roupa', who: 'lia', m: 'Desde que a sua fazenda acordou, entra freguês na rua das lojas de novo. Venha escolher uma peça na Boutique Flor. A primeira a gente nunca esquece!', k: 'clothes', n: 1, r: 120, x: 30, g: 'app:estilo' },
  { t: 'Publique uma foto no Prosa', who: 'bia', m: 'Oi! Sou agente de marcas. Mostre sua fazenda no Prosa: sem seguidor não tem patrocínio.', k: 'posts', n: 1, r: 150, x: 40, g: 'app:prosa' },
  { t: 'Assine um patrocínio', who: 'bia', m: 'Todo mundo que passa na estrada pergunta de quem é esta fazenda. Consegui a primeira marca para o seu outdoor! Ela paga todo dia.', k: 'sponsors', n: 1, r: 240, x: 60, g: 'app:patrocinios' },
  { t: 'Instale o Wi-Fi na fazenda', who: 'nando', m: 'Celular bom com internet ruim não adianta. Passe na minha loja, que eu vou até a sua casa e instalo o Wi-Fi.', k: 'wifi', n: 1, r: 210, x: 60, g: 'app:celular' },
  { t: 'Consiga um veículo de carga', who: 'tiao', m: 'A pé não dá, né? Todo dia eu leiloo três usados no meu pátio, na entrada da cidade. Quem dá o lance maior leva. Vem!', k: 'cargo', n: 1, r: 300, x: 70, g: 'app:garagem' },
  { t: 'Venda 80 itens na cidade', who: 'osvaldo', m: 'No Mercado Municipal eu pago preço cheio. Encha a caçamba e atravesse a ponte.', k: 'citySale', n: 80, r: 420, x: 90, g: 'mercado' },
  { t: 'Instale irrigação em uma roça', who: 'cida', m: 'Regar balde por balde cansa. Instale os aspersores e esqueça disso.', k: 'irr', n: 1, r: 540, x: 110, g: 'app:loja' },
  { t: 'Contrate alguém', who: 'banco', m: 'Empresa que cresce precisa de equipe. Veja quem procura trabalho no mural da fazenda.', k: 'staff', n: 1, r: 600, x: 120, g: 'app:equipe' },
  { t: 'Construa o moinho', who: 'cida', m: 'Trigo vale pouco. Farinha vale muito mais. Construa o moinho!', k: 'facts', n: 1, r: 900, x: 150, g: 'app:loja' },
  { t: 'Produza 30 itens na fábrica', who: 'cida', m: 'Plante bastante trigo: o moinho transforma sozinho o que estiver no celeiro.', k: 'factory', n: 30, r: 900, x: 160, g: 'app:mercado' },
  { t: 'Tenha 2 patrocínios ao mesmo tempo', who: 'bia', m: 'As marcas estão de olho em você. Feche a segunda!', k: 'sponsors', n: 2, r: 2400, x: 220, g: 'app:patrocinios' },
  { t: 'Tenha 4 roças', who: 'banco', m: 'Seu negócio está ficando sério. Que tal quatro roças produzindo?', k: 'plots', n: 4, r: 1800, x: 200, g: 'app:terras' },
  { t: 'Compre o trator', who: 'tiao', m: 'O Trator Sabiá planta três fileiras de uma vez! Tem novo na minha loja, e tem usado no leilão, bem mais barato.', k: 'trator', n: 1, r: 720, x: 120, g: 'app:garagem' },
  { t: 'Colha 300 morangos', who: 'osvaldo', m: 'Todo mundo na cidade quer morango. Encha o caminho de vermelho!', k: 'crop_morango', n: 300, r: 3000, x: 260, g: 'semente' },
  { t: 'Lucre R$ 25 mil em um dia', who: 'banco', m: 'Quero ver um dia de R$ 25 mil no seu caixa.', k: 'bestDay', n: 25000, r: 3000, x: 250, g: 'app:banco' },
  { t: 'Tenha 12 animais', who: 'cida', m: 'Essa fazenda está muito quieta. Amplie os currais e traga mais bichos.', k: 'animals', n: 12, r: 3600, x: 280, g: 'app:loja' },
  { t: 'Tenha 2 fábricas', who: 'banco', m: 'Leite vira queijo, e queijo vira lucro. Construa a segunda fábrica.', k: 'facts', n: 2, r: 4800, x: 320, g: 'app:loja' },
  { t: 'Reforme para a casa de campo', who: 'cida', m: 'Aquela casinha já ficou pequena para você.', k: 'house', n: 1, r: 5400, x: 340, g: 'app:loja' },
  { t: 'Compre a colheitadeira', who: 'tiao', m: 'A Colheitadeira Tucano é um espetáculo. Três fileiras por passada!', k: 'colheitadeira', n: 1, r: 5400, x: 300, g: 'app:garagem' },
  { t: 'Ligue um piloto automático', who: 'tiao', m: 'Com o piloto automático, a máquina trabalha enquanto você cuida do negócio.', k: 'gps', n: 1, r: 7200, x: 350, g: 'app:loja' },
  { t: 'Chegue a 5.000 seguidores', who: 'bia', m: 'Cinco mil seguidores abrem a porta das marcas grandes.', k: 'followers', n: 5000, r: 9000, x: 380, g: 'app:prosa' },
  { t: 'Tenha 4 fábricas', who: 'banco', m: 'Quem industrializa fica com o maior lucro.', k: 'facts', n: 4, r: 24000, x: 600, g: 'app:loja' },
  { t: 'Compre o caminhão', who: 'tiao', m: 'Setecentos produtos por viagem. É outro patamar.', k: 'caminhao', n: 1, r: 36000, x: 700, g: 'app:garagem' },
  { t: 'Reforme a casa para o sobrado', who: 'cida', m: 'Você merece uma casa à altura da fazenda.', k: 'house', n: 2, r: 12000, x: 450, g: 'app:loja' },
  { t: 'Tenha 8 roças', who: 'cida', m: 'Seu avô sonhava em ver tudo isso plantado.', k: 'plots', n: 8, r: 60000, x: 900, g: 'app:terras' },
  { t: 'Lucre R$ 150 mil em um dia', who: 'banco', m: 'Hoje quem pede conselho sou eu.', k: 'bestDay', n: 150000, r: 90000, x: 1200, g: 'app:banco' },
  { t: 'Compre o helicóptero', who: 'tiao', m: 'Esse eu só tenho um. Guardei para você.', k: 'heli', n: 1, r: 300000, x: 2000, g: 'app:garagem' }];
const NFB = [0, 1, 2].map(d => new Intl.NumberFormat('pt-BR', { maximumFractionDigits: d })); // prontos: criar um a cada número custava caro, e o painel escreve o saldo em todo quadro
const NFC = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const cent = n => Math.round(n * 100 + (n < 0 ? -1e-6 : 1e-6)) / 100; // todo dinheiro do jogo é guardado em centavos inteiros: conta que divide ou multiplica passa por aqui
const fmt = n => NFB[0].format(Math.round(n));
const rs = n => { n = cent(n); return (n < 0 ? '−' : '') + 'R$\u00a0' + NFC.format(Math.abs(n)); };
const rsk = n => { const a = Math.abs(n), s = n < 0 ? '−' : ''; if (a >= 999950) return s + 'R$\u00a0' + NFB[a >= 1e8 ? 0 : a >= 1e7 ? 1 : 2].format(a / 1e6) + '\u00a0mi'; if (a >= 1e5) return s + 'R$\u00a0' + NFB[1].format(a / 1e3) + '\u00a0mil'; return rs(n); }; // onde o espaço é pouco
const lmen = t => t.length > 15 ? ' c4' : t.length > 13 ? ' c3' : t.length > 11 ? ' c2' : ''; // letra um pouco menor quando o valor é comprido, para caber no cartão
const rst = n => Math.abs(n) < 1e7 ? rs(n) : rsk(n); // o saldo, no alto das telas: inteiro, com centavos, até R$ 9.999.999,99
