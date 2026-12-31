'use strict';
// ============================================================
// assuntos.js — o assunto do dia no Quadro de Pedidos: três bilhetes que combinam entre si (3.48)
//   Cada dia tem um motivo (choveu, tem feira amanhã, a escola vai fazer uma festa), e cada pessoa cuida de uma parte. Quem usa é o Quadro (quadro.js)
//   Só texto e escolhas: t é o nome, d explica por que os três combinam (d2, o mesmo depois que o motivo passou: o bilhete espera, a chuva não), q diz quando ele pode sair (peso; 0 é nunca) e L são as três partes
//   Cada parte: [quem pode pedir, o que serve para ela, o que a pessoa escreve]. Do que serve, só entra o que a fazenda consegue fazer hoje
//   Assunto novo: uma linha aqui, com três partes, e nada mais. O nome fica no salvamento (S.qd.a.i): não troque o nome de um que já existe
// ============================================================
const ASSU = {
  prova: { t: 'O vale quer provar', d: 'A notícia da sua fazenda está correndo.', q: () => 1, L: [
    [['cida', 'osvaldo'], ['trigo', 'cenoura', 'milho', 'couve', 'mandioca', 'tomate', 'ovo'], 'Ouvi falar da sua colheita. Me manda um pouco para eu provar?'],
    [['jacira', 'tiao'], ['ovo', 'cenoura', 'milho', 'trigo', 'melancia', 'abobora', 'd:paozinho'], 'A minha vizinha já provou e não para de falar.'],
    [['lia', 'nando', 'bia'], ['d:paozinho', 'rosa', 'morango', 'trigo', 'cenoura', 'milho', 'ovo'], 'Todo mundo tem um pouquinho em casa. Só falta eu!']] },
  cafe: { t: 'Café na varanda', d: 'Tem visita chegando, e cada casa leva uma parte.', q: () => 1.2, L: [
    [['bia', 'neusa', 'helena'], ['d:coado', 'cafe', 'especial', 'leite', 'leitecabra', 'd:vitamina', 'suco'], 'Eu cuido do que vai na xícara.'],
    [['cida', 'osvaldo', 'padaria'], ['d:paozinho', 'd:pao', 'd:broa', 'd:paoqueijo', 'd:biscoito', 'd:bolocafe', 'd:torrada', 'farinha', 'trigo'], 'Café sem pão é só uma bebida quente.'],
    [['lia', 'neusa', 'tiao'], ['manteiga', 'geleia', 'queijo', 'cremel', 'd:doce', 'melado', 'morango', 'ovo'], 'Prometi levar o que vai por cima do pão.']] },
  chuva: { t: 'Chuva no telhado', d: 'Com esse barulho lá fora, ninguém quer sair de casa.', d2: 'A chuva passou, mas a vontade ficou.', q: () => S.rain > 0.12 ? 9 : 0, L: [
    [['cida', 'jacira', 'padaria'], ['d:bolofuba', 'd:bolinho', 'd:bolo', 'd:broa', 'fuba', 'farinha', 'milho', 'trigo'], 'Começou a chover, e eu já pensei em bolo.'],
    [['neusa', 'helena', 'bia'], ['d:coado', 'cafe', 'especial', 'chocolate', 'd:canjica', 'leite', 'leitecabra', 'd:caldo', 'ovo'], 'Alguma coisa quente, para olhar a janela.'],
    [['tiao', 'nando', 'osvaldo'], ['queijo', 'manteiga', 'geleia', 'cremel', 'd:paozinho', 'mandioca', 'cenoura', 'abobora'], 'Estou preso em casa, com fome e sem ideia.']] },
  feira: { t: 'Véspera de feira', d: 'A feira é amanhã, e as barracas ainda estão vazias.', d2: 'A feira passou, e as prateleiras ficaram vazias.', q: () => Feira.quando() === 1 ? 6 : 0, L: [
    [['mercado', 'osvaldo'], ['tomate', 'couve', 'cenoura', 'mandioca', 'abobora', 'milho', 'trigo'], 'Verdura fresca na frente da barraca chama o povo.'],
    [['padaria', 'cida'], ['d:pao', 'd:paozinho', 'farinha', 'ovo', 'ovopato', 'rapadura', 'leite', 'd:bolo'], 'Eu abro cedo, e a massa começa na véspera.'],
    [['lia', 'nando', 'boutique'], ['girassol', 'rosa', 'morango', 'uva', 'melancia', 'acai', 'bala', 'pirulito', 'la', 'milho'], 'Barraca bonita vende mais. Eu cuido da cor.']] },
  sopa: { t: 'Sopa para todo mundo', d: 'Um panelão na praça, e cada um põe um pouco.', q: () => Est.n() > 1 ? 1.8 : 0.7, L: [
    [['jacira', 'osvaldo', 'restaurante'], ['cenoura', 'couve', 'mandioca', 'abobora', 'tomate'], 'O legume é por minha conta. Quer dizer, pela sua.'],
    [['cida', 'padaria'], ['d:pao', 'd:paozinho', 'd:broa', 'd:torrada', 'farinha', 'trigo'], 'Sopa sem pão fica pela metade.'],
    [['tiao', 'neusa'], ['queijo', 'cremel', 'manteiga', 'trufa', 'leite', 'milho', 'ovo'], 'Eu levo o que deixa a sopa mais gostosa.']] },
  escola: { t: 'Merenda da escola', d: 'A criançada vai comer na praça.', q: () => 1.2, L: [
    [['cida', 'padaria'], ['d:paozinho', 'd:bolo', 'd:biscoito', 'd:broa', 'd:paoqueijo', 'd:paomel', 'farinha', 'trigo'], 'Um pedaço para cada criança. São muitas!'],
    [['helena', 'jacira'], ['leite', 'd:vitamina', 'suco', 'ovo', 'd:omelete', 'leitecabra'], 'Quem corre a manhã toda precisa se alimentar.'],
    [['nando', 'mercado', 'osvaldo'], ['morango', 'melancia', 'uva', 'd:salada', 'cenoura', 'milho', 'acai'], 'Fruta ou coisa crocante. Eles escolhem pela cor.']] },
  rua: { t: 'A rua faz aniversário', d: 'A Rua das Flores completa mais um ano, com bolo e tudo.', q: () => 1, L: [
    [['cida', 'padaria'], ['d:bolo', 'd:torta', 'd:bolorapa', 'd:cuca', 'd:pudim', 'd:bolofuba', 'farinha', 'trigo'], 'O bolo é comigo. Só me falta uma parte.'],
    [['nando', 'neusa'], ['d:brigadeiro', 'chocolate', 'bala', 'pirulito', 'd:queijadinha', 'd:biscoito', 'geleia', 'morango', 'ovo'], 'Festa sem docinho é reunião.'],
    [['lia', 'bia'], ['girassol', 'rosa', 'suco', 'd:melancia', 'melancia', 'pluma', 'cenoura', 'milho'], 'Quero a mesa mais bonita que esta rua já viu.']] },
  lagoa: { t: 'Piquenique na lagoa', d: 'O dia está bonito, e a toalha já está no cesto.', d2: 'Choveu, e o piquenique ficou para o próximo sol.', q: () => S.rain > 0.05 ? 0 : Est.n() < 2 ? 1.8 : 0.5, L: [
    [['osvaldo', 'cida'], ['d:pao', 'd:paozinho', 'd:paoqueijo', 'd:broa', 'd:torrada', 'farinha', 'trigo'], 'O sanduíche fica por minha conta.'],
    [['jacira', 'helena', 'bia'], ['melancia', 'd:salada', 'uva', 'morango', 'd:melancia', 'suco', 'acai', 'cenoura'], 'Alguma coisa fresca, que dê para comer com a mão.'],
    [['tiao', 'neusa'], ['queijo', 'geleia', 'd:biscoito', 'd:omelete', 'ovo', 'leite', 'manteiga', 'milho'], 'Eu levo a cesta. E um pouco de fome a mais.']] },
  calor: { t: 'Dia de calor', d: 'Ninguém quer ligar o fogão. É tudo gelado.', d2: 'O calor foi embora, mas o gosto por gelado ficou.', q: () => Est.n() === 1 ? 2.2 : 0, L: [
    [['nando', 'jacira'], ['melancia', 'acai', 'd:melancia', 'uva', 'morango', 'd:acai'], 'Vou congelar tudo e ver o que acontece.'],
    [['lia', 'mercado'], ['leite', 'cremel', 'leitecabra', 'd:vitamina', 'ovopato', 'ovo'], 'Para bater com fruta e muito gelo.'],
    [['neusa', 'banco'], ['suco', 'chocolate', 'geleia', 'pirulito', 'bala', 'cana', 'tomate', 'cenoura', 'milho'], 'Banco sem sorvete, com esse calor, não funciona.']] },
  frio: { t: 'Friozinho da serra', d: 'O vento virou, e o vale inteiro procura um cobertor.', d2: 'O frio está indo embora, mas ninguém larga a caneca.', q: () => Est.n() === 3 ? 2.4 : 0, L: [
    [['lia', 'helena', 'boutique'], ['la', 'pluma'], 'Quero tricotar um cachecol antes de o vento aumentar.'],
    [['neusa', 'bia', 'banco'], ['especial', 'cafe', 'd:coado', 'chocolate', 'd:canjica', 'leite', 'leitecabra'], 'As minhas mãos só esquentam com uma caneca.'],
    [['jacira', 'cida'], ['d:caldo', 'd:bolofuba', 'd:paomel', 'fuba', 'abobora', 'mandioca', 'milho', 'couve'], 'Panela no fogo, prosa na cozinha.']] },
  fogueira: { t: 'Fogueira e viola', d: 'Hoje tem roda de viola, e cada um leva um prato.', d2: 'A roda acabou, mas a fome de quem cantou ficou.', q: () => S.rv && Violeiros.noite(20) ? 7 : 0, L: [
    [['tiao', 'jacira'], ['d:pamonha', 'milho', 'd:canjica', 'fuba', 'd:broa'], 'Milho perto do fogo é o meu instrumento.'],
    [['osvaldo', 'nando'], ['mandioca', 'rapadura', 'melado', 'd:paomel', 'cana', 'cenoura', 'trigo'], 'Fico perto da comida, que ali a música chega melhor.'],
    [['cida', 'neusa'], ['queijo', 'd:bolofuba', 'leite', 'cafe', 'ovo', 'd:paozinho'], 'Alguém tem que cuidar de quem só veio cantar.']] },
  vitrine: { t: 'Vitrine nova', d: 'A Lia vai trocar a vitrine, e chamou meio vale para ajudar.', q: () => 1, L: [
    [['lia', 'boutique'], ['girassol', 'rosa'], 'A vitrine pede flor. Muita flor.'],
    [['helena', 'lia', 'cida'], ['la', 'pluma'], 'Eu costuro, desde que alguém me traga o material.'],
    [['bia', 'nando'], ['d:torta', 'bala', 'pirulito', 'chocolate', 'd:biscoito', 'uva', 'morango'], 'Um doce de cada cor, só para a foto. Depois a gente come.']] },
  mesa: { t: 'Mesa de queijos', d: 'O Tião inventou uma competição. Ninguém sabe as regras.', q: () => 1.1, L: [
    [['tiao', 'osvaldo'], ['queijo', 'manteiga', 'cremel'], 'O meu queijo vai ganhar. Só falta o queijo.'],
    [['neusa', 'jacira'], ['d:doce', 'geleia', 'rapadura', 'melado', 'uva', 'abobora', 'morango'], 'Queijo sozinho é triste. Eu levo o doce.'],
    [['cida', 'helena'], ['d:paoqueijo', 'd:broa', 'd:pao', 'd:paozinho', 'fuba', 'farinha', 'milho'], 'Vou de jurada. Jurada leva o pão.']] },
  almoco: { t: 'Almoço de família', d: 'A mesa é comprida, e chegou parente de longe.', q: () => 1, L: [
    [['jacira', 'mercado', 'osvaldo'], ['tomate', 'couve', 'mandioca', 'cenoura', 'abobora'], 'A salada tem que dar para quinze.'],
    [['tiao', 'nando'], ['d:escondido', 'd:omelete', 'trufa', 'ovopato', 'queijo', 'ovo', 'milho'], 'Chegou o meu primo. Ele come por três.'],
    [['cida', 'bia'], ['d:pudim', 'd:torta', 'd:bolo', 'd:cuca', 'd:queijadinha', 'cremel', 'leite', 'd:paozinho', 'trigo'], 'Se faltar sobremesa, ninguém volta no próximo.']] },
  jantar: { t: 'Jantar no Tempero', d: 'A Dona Zefa quer testar um prato novo.', q: () => S.lv > 10 ? 1.2 : 0, L: [
    [['restaurante'], ['trufa', 'd:torrada', 'abobora', 'tomate', 'acai', 'couve'], 'O prato principal ainda não tem nome. Tem ingrediente.'],
    [['bia', 'helena'], ['suco', 'uva', 'especial', 'd:coado', 'cafe'], 'Eu cuido do que vai no copo.'],
    [['neusa', 'lia'], ['d:queijadinha', 'cacau', 'chocolate', 'd:brigadeiro', 'leitecabra', 'd:pudim', 'cremel', 'queijo'], 'Fui convidada para provar a sobremesa. Aceitei antes de perguntarem.']] },
  tacho: { t: 'Dia de tacho', d: 'O cheiro de doce já chegou até a ponte.', q: () => 1, L: [
    [['jacira', 'cida'], ['abobora', 'morango', 'uva', 'd:doce', 'geleia', 'd:rosas'], 'A fruta entra primeiro. Depois é paciência.'],
    [['osvaldo', 'tiao'], ['cana', 'rapadura', 'melado', 'd:bolorapa', 'leite', 'leitecabra'], 'Doce que se preze gruda na colher.'],
    [['nando', 'neusa'], ['ovopato', 'ovo', 'cremel', 'cacau', 'chocolate', 'd:brigadeiro', 'farinha'], 'Fiquei de mexer o tacho. E de raspar também.']] },
  bichos: { t: 'Bicho também almoça', d: 'Os animais do vale estão de olho na sua roça.', q: () => 0.9, L: [
    [['jacira', 'mercado'], ['milho', 'trigo'], 'As minhas galinhas reconhecem o seu milho de longe.'],
    [['tiao', 'nando'], ['cenoura', 'cana', 'abobora', 'mandioca'], 'Prometi um agrado para o cavalo do meu tio.'],
    [['helena'], ['couve', 'girassol', 'melancia', 'acai', 'uva', 'morango', 'trigo'], 'Os passarinhos do museu são exigentes.']] },
  flor: { t: 'Flor na janela', d: 'O vale inteiro resolveu dar flor para alguém.', q: () => Buque.faz() ? 1.3 : 0, L: [
    [['lia', 'helena', 'neusa'], ['buque'], 'Um buquê na janela, e a rua inteira muda de cara.'],
    [['cida', 'bia', 'padaria'], ['d:bemcasado', 'd:bolo', 'd:bolocafe', 'd:queijadinha', 'd:paozinho', 'd:pao', 'farinha', 'trigo'], 'Quem ganha flor oferece um doce. É a regra.'],
    [['osvaldo', 'tiao', 'nando'], ['cafe', 'suco', 'd:coado', 'd:vitamina', 'leite', 'uva', 'morango', 'milho'], 'Fiquei de levar alguma coisa e não faço ideia do quê.']] },
  panela: { t: 'Arroz em toda panela', d: 'A Jacira espalhou semente, e cada casa inventou uma receita.', q: () => Varzea.sabe() ? 1.3 : 0, L: [
    [['jacira', 'osvaldo', 'helena'], ['arroz'], 'Um saco do vermelho. Do seu, que eu já conheço a água.'],
    [['cida', 'tiao', 'neusa'], ['d:arrozab', 'd:arrozdoce', 'abobora', 'd:caldo', 'couve', 'mandioca', 'tomate'], 'Eu cuido do que vai ao lado do arroz.'],
    [['lia', 'nando', 'bia'], ['leite', 'leitecabra', 'queijo', 'manteiga', 'ovo', 'cremel', 'milho', 'cenoura'], 'Falaram que fica bom com isto. Vou descobrir.']] },
  mesas: { t: 'Mesa posta na rua inteira', d: 'A sua varanda deu a ideia, e agora todo mundo quer um domingo.', q: () => Domingo.n() > 1 ? 1.2 : 0, L: [
    [['cida', 'neusa'], ['d:paoqueijo', 'd:pao', 'd:broa', 'queijo', 'farinha', 'ovo', 'trigo'], 'Três da tarde, sem falta. Eu levo o cesto.'],
    [['osvaldo', 'jacira', 'tiao'], ['d:arrozdoce', 'd:doce', 'geleia', 'd:bolo', 'd:bolofuba', 'melado', 'melancia', 'morango', 'abobora'], 'A minha parte é a que acaba primeiro.'],
    [['bia', 'nando', 'helena'], ['d:coado', 'cafe', 'suco', 'especial', 'leite', 'leitecabra', 'buque'], 'Prometi não olhar o relógio. E levar isto.']] },
  // depois das histórias do Seu Osvaldo, da Lia e do Nando
  cesta: { t: 'Cesta para a capital', d: 'O André quer mandar um pouco de cada casa do vale.', q: () => Rotulo.sabe() ? 1.1 : 0, L: [
    [['osvaldo'], ['queijo', 'geleia', 'manteiga', 'farinha', 'rapadura', 'melado', 'cafe'], 'O que viaja bem vai no fundo da cesta.'],
    [['cida', 'jacira'], ['d:paoqueijo', 'd:biscoito', 'd:broa', 'fuba', 'milho', 'abobora', 'ovo'], 'Quero que sintam o cheiro antes de abrir.'],
    [['helena', 'neusa'], ['especial', 'chocolate', 'cafe', 'bala', 'uva', 'morango'], 'A minha parte vai por cima, para dar vontade.']] },
  frio: { t: 'O primeiro frio', d: 'Todo mundo abriu o armário, e faltou coberta.', q: () => Tear.tem() ? 1.3 : 0, L: [
    [['lia'], ['tecido', 'manta', 'algodao', 'la'], 'Com pano da nossa terra, a fila já dobrou a esquina.'],
    [['cida', 'jacira'], ['algodao', 'la', 'd:canjica', 'd:caldo', 'mandioca', 'abobora'], 'Eu remendo o que tenho. Só me falta o recheio.'],
    [['tiao', 'nando', 'osvaldo'], ['manta', 'la', 'd:coado', 'chocolate', 'cafe', 'milho'], 'O meu cobertor é do tamanho de um guardanapo.']] },
  apagao: { t: 'Caixa da noite escura', d: 'Desde o temporal, cada casa guarda uma caixa pronta.', q: () => Radio.sabe() ? 1 : 0, L: [
    [['nando'], ['d:biscoito', 'd:paozinho', 'bala', 'pirulito', 'queijo', 'morango'], 'Coisa que dá para comer com uma mão. A outra segura o rádio.'],
    [['neusa', 'bia'], ['geleia', 'd:doce', 'melado', 'rapadura', 'uva', 'cenoura'], 'Está na minha lista: pilha, vela e isto.'],
    [['tiao', 'osvaldo', 'cida'], ['d:broa', 'd:pao', 'farinha', 'manteiga', 'mandioca', 'ovo'], 'Fogão a lenha não precisa de tomada.']] },
  // depois das histórias da Bia, da Helena e da Neusa
  visitas: { t: 'Tem gente de fora', d: 'A pousada encheu de novo, e cada casa recebe alguém.', q: () => Chale.sabe() ? 1.1 : 0, L: [
    [['bia', 'cida'], ['d:pao', 'd:paoqueijo', 'd:broa', 'd:biscoito', 'd:paozinho', 'ovo', 'trigo'], 'Café da manhã para quem dormiu fora de casa.'],
    [['tiao', 'jacira'], ['d:coado', 'cafe', 'leite', 'suco', 'milho', 'mandioca'], 'Eu disse que era só um colchão. Virou hotel.'],
    [['osvaldo', 'nando', 'lia'], ['queijo', 'geleia', 'melado', 'rapadura', 'morango', 'uva', 'abobora'], 'Querem levar uma lembrança. Que seja de comer.']] },
  merenda: { t: 'Hora da merenda', d: 'A turma da Dona Alzira aprende melhor de barriga cheia.', q: () => Muti.sabe('escola') ? 1.3 : 0, L: [
    [['helena'], ['d:bolo', 'd:bolofuba', 'd:biscoito', 'd:broa', 'd:paozinho', 'farinha', 'milho'], 'Seis crianças. Mandei fazer conta de doze.'],
    [['cida', 'osvaldo'], ['leite', 'leitecabra', 'suco', 'd:vitamina', 'melancia', 'morango'], 'Para ajudar a descer. E para derrubar no caderno.'],
    [['jacira', 'neusa'], ['cenoura', 'couve', 'tomate', 'ovo', 'milho', 'mandioca'], 'Para plantar metade e comer metade. É a lição de hoje.']] },
  comeco: { t: 'Casa nova no alto', d: 'O Jonas e a Lina estão começando, e o vale sabe como é.', q: () => Muti.sabe('alto') ? 1.2 : 0, L: [
    [['neusa', 'cida'], ['farinha', 'fuba', 'd:pao', 'd:broa', 'queijo', 'manteiga', 'ovo'], 'Não é ajuda. É o primeiro mês da despensa.'],
    [['jacira', 'tiao'], ['milho', 'mandioca', 'abobora', 'cenoura', 'trigo'], 'Semente para guardar e comida para esperar.'],
    [['lia', 'bia', 'nando'], ['manta', 'tecido', 'la', 'd:coado', 'cafe', 'bala', 'chocolate'], 'Lá em cima faz frio. E a menina gosta de doce.']] },
};
Object.setPrototypeOf(ASSU, null); // só vale o que está escrito aqui
