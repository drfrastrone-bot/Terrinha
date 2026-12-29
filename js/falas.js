'use strict';
// ============================================================
// falas.js — o vale repara no que você constrói: cada obra terminada vira conversa com os vizinhos nos dias seguintes
// S.obl = [[obra, dia em que ficou pronta, quem já comentou], ...] só as cinco mais novas
// Obra nova no jogo: ponha a chave dela aqui com duas ou três falas. Sem isso, cada um usa a fala de sempre, com o nome da obra
// ============================================================
const FALOB = {
  poco: { cida: 'Água limpa no quintal! Já dá para encher a chaleira sem sair de casa.', jacira: 'Achou água no primeiro buraco? Terra boa é assim, não faz segredo.', tiao: 'Cavou o poço no braço! Da próxima vez me chame. Eu fico olhando e dou palpite.' },
  calcada: { cida: 'Calçada na frente! Agora eu venho de chinelo e não volto com barro.', osvaldo: 'Freguês gosta de chão firme. Você começou pelo lugar certo.', tiao: 'Assentou pedra por pedra! Pode passar caminhão do lado que ela nem pisca.' },
  banca: { cida: 'A banca ficou firme. Passei a mão na madeira toda: nenhuma farpa!', osvaldo: 'Banca nova na estrada, com cheiro de madeira. Concorrência assim eu respeito.', bia: 'Uma banca feita à mão é o melhor anúncio que existe! E não cobra por clique.' },
  porteira: { cida: 'Agora tem porteira! Visita bate palma antes de entrar, como deve ser.', helena: 'Li o nome na placa da porteira. Toda boa história começa por um nome.', nando: 'A sua porteira já virou ponto de referência! "Vire depois da placa nova", eu digo para todo mundo.' },
  celeiro: { osvaldo: 'Com celeiro, você vende na hora certa e não na pressa. É metade do negócio!', jacira: 'Celeiro novo tem cheiro de tábua e de promessa. Deixe um canto para as sementes.', cida: 'O celeiro está de pé! Entrei só para ouvir a minha voz fazer eco.' },
  pasto: { cida: 'Curral reto desse jeito eu nunca vi! O do seu avô pendia para a esquerda.', tiao: 'Curral pronto! Se vier galinha, me avise. Eu tenho um passado com galinha.', jacira: 'Curral perto é adubo perto! A minha horta já mandou lembranças.' },
  garagem: { tiao: 'Garagem nova! Teto para motor é sinal de respeito. Os motores agradecem.', nando: 'Vi a sua garagem. Dava um estúdio! Calma, foi só uma ideia.', neusa: 'Veículo coberto dura mais. Essa conta eu já fiz, e ela fecha bonito!' },
  posto: { osvaldo: 'Com o posto de entregas pronto, o meu pedido chega antes de a prateleira esvaziar!', bia: 'Posto de entregas! Agora eu prometo prazo de boca cheia quando vendo o seu nome.', tiao: 'Caminhão encostando no seu posto! Vou até lá só para ouvir o freio.' },
  praca: { lia: 'As flores da sua pracinha conversam com tudo! Sentei no banco e desenhei três golas.', jacira: 'Pracinha com sombra é onde a conversa cria raiz!', cida: 'Experimentei o banco da pracinha! Passou gente, puxei assunto, e lá se foi a tarde. Que tarde boa.' },
  maquinas: { tiao: 'Pátio de máquinas! Se eu sumir da oficina, procure lá.', osvaldo: 'Máquina no pátio é colheita grande a caminho! Vou abrir espaço na prateleira.', neusa: 'Espaço para as máquinas grandes! Anotei em "crescimento", com a caneta boa.' },
  rancho: { cida: 'Você fez um rancho para o pessoal descansar! Gente bem cuidada trabalha cantando.', neusa: 'Rancho para a equipe é o investimento de que eu mais gosto! Nem tudo cabe em número.', tiao: 'Tem fogão no rancho? Pergunto por curiosidade. E por fome!' },
  ponto: { osvaldo: 'O ônibus para na sua porta! Tem freguês meu descendo lá antes. Eu vi, hein?', helena: 'Agora vou de ônibus até você! Abro o livro, viro três páginas e já é a sua porteira.', nando: 'Ponto de ônibus na sua porta! Já ouvi duas histórias boas esperando ali.' },
  placa1: { bia: 'A placa está de pé! Já posso oferecer esse espaço sem inventar nada.', lia: 'Vi a sua placa na estrada! Se precisar escolher a cor do anúncio, me chame.', nando: 'Placa grande, letra grande! Até o Tião leu sem apertar os olhos.' },
  placa2: { bia: 'Duas placas! Tem marca pedindo para ficar do lado esquerdo. Do lado esquerdo!', osvaldo: 'Vi a segunda placa. Cabe uma alface minha ali? É só uma pergunta!' },
  placa3: { bia: 'Três placas! Abri uma aba só para você na minha planilha.', neusa: 'Três placas pagando todo dia! Isso, para mim, é música.' },
  placa4: { bia: 'Quatro placas! Sobrou marca e acabou a estrada.', nando: 'Quatro placas! Quem passa de ônibus já leu um jornal inteiro.' },
  leiteria: { cida: 'A leiteria tem jeito de cozinha antiga: tacho limpo e janela aberta. Que beleza!', osvaldo: 'Queijo feito à mão na sua leiteria! Separe um para mim. Eu corto fino, para durar.', jacira: 'Passei perto da leiteria e o cheiro me segurou pela galocha!' },
  banquinha: { cida: 'Madeira boa, a da banquinha de doces! E bala feita em casa tem outro gosto.', nando: 'Fotografei a banquinha de doces! O doce não apareceu na foto. Eu comi antes.', lia: 'A banquinha de doces tem cor de festa! Deu vontade de costurar e de comer.' },
  lenhador: { tiao: 'Um Rancho do Lenhador de verdade! O cheiro de madeira chegou até a oficina.', osvaldo: 'Agora você faz a própria tábua? Então a minha prateleira nova já tem dono!', cida: 'Seu avô serrava igualzinho: devagar e assobiando. O rancho ia encher os olhos dele!' },
  lavra: { tiao: 'Você abriu a Lavra do Cafundó! O meu mapa velho estava certo. A primeira vez que um papel meu está certo.', jacira: 'Terra aberta com cuidado também é terra bonita. Desça devagar e volte para o café.', helena: 'Uma lavra! Se achar pedra bonita lá embaixo, o museu tem um cantinho guardado para ela.' },
  forja: { tiao: 'Ferraria! Agora você faz prego e viga, e eu só faço a piada.', osvaldo: 'Ouvi o tim-tim da bigorna daqui do mercado! Já sei que horas são sem olhar o relógio.', nando: 'Gravei o som da sua ferraria e pus para tocar. Pediram bis!' },
  bosque: { jacira: 'Plantar para cortar e plantar de novo: isso é respeitar a terra! O seu bosque está certinho.', helena: 'Um bosque de eucalipto! Quando venta, parece alguém virando páginas.', nando: 'Passei no seu bosque para gravar o vento. Ficou melhor do que o programa inteiro!' },
  garb: { tiao: 'Galpão com porta de madeira! Uma gota de óleo na dobradiça e ela abre cantando fino.', cida: 'Vi você abrindo a porta do galpão com as duas mãos. Ficou com cara de fazenda mesmo!', nando: 'Agora os veículos têm parede e porta! Dá até para guardar segredo lá dentro.' },
  gar2: { tiao: 'Uma oficina na sua garagem! Se faltar chave, eu empresto. Se sobrar, eu busco.', nando: 'Ouvi o tim-tim da oficina nova! Já dá para consertar a antena do rádio aí?', cida: 'Garagem com bancada e tudo! Seu avô guardava as chaves em lata de biscoito.' },
  gar3: { tiao: 'Garagem completa! Agora quem vai pedir ferramenta emprestada sou eu.', lia: 'Que placa linda, a da garagem! Dá para ver da estrada.', osvaldo: 'Lava-jato na fazenda? A minha caminhonete mandou perguntar o horário!' },
  len2: { tiao: 'Serra circular nova! Ouvi o motor daqui e reconheci: está redondinho.', neusa: 'Três tábuas de cada madeira! Fiz a conta duas vezes, só pelo prazer.', cida: 'Que barracão bonito! Só tome cuidado com os dedos, viu?' },
  len3: { neusa: 'Uma serraria inteira! Isso já não é rancho, é empresa. Com todo o respeito ao rancho.', bia: 'A maior serraria do vale! Isso é manchete. Eu mesma escrevo.', osvaldo: 'Com uma serraria dessas, metade do vale vai ter prateleira nova!' },
  c_galinha: { tiao: 'Galinheiro novo, tábua firme! Se uma galinha fugir, eu corro. Devagar, mas corro.', cida: 'Vi o galinheiro pronto! Ovo fresco muda até o humor do bolo.', jacira: 'Galinheiro novo! As minhocas pediram para eu mudar de assunto.' },
  c_pato: { bia: 'Os patos vão ter casa própria! Já marquei uma visita. Na agenda está escrito "reunião".', helena: 'Um cercado só para os patos! Quando eles chegarem, me chame. Eu levo o caderno.', cida: 'Cercado para pato, com água e tudo! Vão ficar mais limpos do que nós.' },
  c_vaca: { cida: 'O curral das vacas ficou forte! Leite morno de manhã cedo não tem igual.', osvaldo: 'Curral de vaca pronto! Então eu já aviso a fila do leite.', tiao: 'Mourão grosso, o do curral das vacas! Aquilo segura até trator sem freio.' },
  c_ovelha: { lia: 'Vai ter ovelha! Só penso em cachecol desde que vi o cercado pronto.', jacira: 'As ovelhas vão aparar a grama de graça! Só não mostre a minha horta para elas.', neusa: 'Um cercado para ovelhas! Enfim uma conta que eu posso fazer de olhos fechados.' },
  c_porco: { jacira: 'Casa de porco bem feita tem sombra e tem lama. Você acertou nas duas!', osvaldo: 'Casa de porco com tijolo! Tem freguês meu com inveja.', nando: 'Quando o porco se mudar, me avise! Quero gravar a chegada.' },
  c_cabra: { tiao: 'Cercado de cabra tem que ser alto! Eu já desci uma de um telhado. Duas vezes.', helena: 'A cabra é um dos bichos que há mais tempo moram com gente. Agora ela mora com você!' },
  c_avestruz: { bia: 'Avestruz! O cercado mal ficou pronto e eu já tenho cinco títulos.', tiao: 'Avestruz corre mais do que quadriciclo! Feche bem esse cercado.' },
  barn1: { osvaldo: 'Celeiro maior, hein? Colheita grande pede casa grande!', jacira: 'O celeiro cresceu igual abóbora! A gente olha para o lado e, quando volta, está enorme.', cida: 'Fui subindo o olho pelo celeiro e ele não acabava! Que orgulho.' },
  barn2: { osvaldo: 'Celeiro grande! Se chover um mês inteiro, o vale come do que você guardou.', neusa: 'Esse celeiro é uma poupança com telhado!', tiao: 'Quantos pregos foram naquele celeiro? Contei as batidas daqui e parei no mil!' },
  barn3: { osvaldo: 'Um armazém! O meu mercado inteiro cabe em um canto dele. Medi com os olhos.', helena: 'Um armazém de tijolo desse tamanho ainda vai estar aí daqui a cem anos! Já tirei a foto.', bia: 'Mostrei a foto do seu armazém em uma reunião! Acharam que era montagem.' },
  silo2: { tiao: 'O silo novo dá para ver da oficina! De noite eu confundo com foguete.', jacira: 'Grão no silo dorme seco e acorda bom! Ficou bonito de ver.', nando: 'O seu silo novo dá um eco perfeito! Não me pergunte como eu descobri.' },
  house1: { cida: 'Casa nova! Já escolhi a minha cadeira na varanda. Não contei para ninguém qual é.', lia: 'A sua casa ficou linda! Hoje eu sonhei com a cortina dela.', tiao: 'Vi a casa nova e buzinei! Eu estava a pé. Buzinei com a boca.' },
  house2: { cida: 'Um sobrado! Lá de cima dá para ver se o meu café já está no fogo.', lia: 'Sobrado pede cortina comprida! Já separei o tecido, sem compromisso.', neusa: 'Um sobrado de tijolo, pago e em pé! É a frase mais bonita que eu disse hoje.' },
  house3: { cida: 'Um casarão! E eu ainda gosto da casinha do começo. Gosto das duas.', helena: 'O seu casarão entrou no livro do museu! Deixei meia página para a pintura.', bia: 'O casarão parou a estrada! Desci do carro só para bater palma.' },
  stand1: { osvaldo: 'Banca maior! Passei lá de óculos escuros e comprei dois tomates. Muito bons.', bia: 'A sua banca nova faz carro parar! Contei cinco em dez minutos.', cida: 'A banca cresceu e eu fiquei com a cadeira do canto! É de lá que se ouve tudo.' },
  stand2: { osvaldo: 'Um empório! Agora somos colegas. Concorrentes, não: colegas!', lia: 'A vitrine do seu empório merecia ser copiada! Eu não copiei. Eu me inspirei.', neusa: 'Um empório rende mais do que muita aplicação! E cheira melhor.' },
  pen1: { cida: 'Aumentou o curral! Bicho com espaço engorda de alegria.', jacira: 'Curral maior! Agora os bichos podem ficar de mal com distância.' },
  pen2: { tiao: 'Curral desse tamanho já pede placa de trânsito!', osvaldo: 'Com o curral novo, leite na prateleira é que não vai faltar!' },
  pen3: { helena: 'O seu curral ficou maior do que o salão do museu! E mais barulhento.', tiao: 'Para ir de uma ponta à outra do seu curral, só de tanque cheio!' },
  irr: { jacira: 'Aspersor na roça! Vá lá olhar mesmo assim. Planta gosta de companhia.', neusa: 'Aspersor economiza tempo, e tempo é a única moeda que eu não troco!', tiao: 'Cano bem encaixado, aquele dos aspersores! Não pinga nada. Nem na minha casa é assim.' },
  cimento: { bia: 'Piso de cimento no pátio! O meu salto alto aprova.', tiao: 'Passei no piso novo do pátio! Liso, liso. Quase tirei a botina.' },
  sinal: { nando: 'As vagas pintadas do seu pátio ficaram ótimas! De cima, parece um jogo.', neusa: 'Linha pintada, placa e luz! O seu pátio está mais organizado do que a minha gaveta.' },
  galpao: { osvaldo: 'Uma distribuidora! Agora é você que abastece a cidade, e eu acho isso uma beleza.', bia: 'Distribuidora! Tirei a palavra "pequena" de perto do nome da sua fazenda. Não cabe mais.', helena: 'O primeiro galpão do vale foi de sapê. O seu entrou na mesma página!' },
  asfalto: { tiao: 'Terceira vaga, e de asfalto! Carreta manobra ali que nem bailarina.', neusa: 'Mais uma vaga, mais uma carreta, mais uma coluna! Estou feliz.' },
  esteira: { nando: 'Fiquei vendo as caixas passarem na esteira! É melhor do que televisão.', tiao: 'As esteiras nem rangem! Quem alinhou aquilo tem paciência de santo.' },
  ponte: { jacira: 'Uma ponte sua, em cima do rio! Os peixes ganharam sombra.', helena: 'Ponte junta duas margens e muita gente! A sua já está no mapa do museu.', tiao: 'Passei três vezes na sua ponte! Uma para ir, uma para voltar e uma de bobo.' },
  moinho: { osvaldo: 'Moinho de pé! A Padaria já perguntou duas vezes pela farinha.', cida: 'O barulho do moinho é bom para dormir! E farinha fresca é boa para acordar.', helena: 'Moinho é máquina antiga que nunca saiu de moda! O seu ficou lindo.' },
  queijaria: { osvaldo: 'Queijaria! Vou precisar de uma vitrine maior e de mais força de vontade.', cida: 'Queijo da casa com goiabada! Eu levo a goiabada.', neusa: 'O leite vale um, o queijo vale três! Você entendeu tudo.' },
  doceria: { nando: 'Doceria pronta! Se precisar de alguém para provar, eu tenho experiência.', cida: 'Uma doceria! Vou conferir o ponto da calda toda semana. É um sacrifício que eu faço.', bia: 'Doce com o nome da sua fazenda no rótulo! Já vi até a letra.' },
  torrefacao: { bia: 'Uma torrefação aqui do lado! O cheiro chegou antes da notícia.', osvaldo: 'Café torrado no vale! A Bia vai se mudar para a sua porta.', neusa: 'Quando você torra café, o banco inteiro trabalha sorrindo!' },
  engenho: { tiao: 'Engenho! Aquela moenda canta igual motor bem regulado.', cida: 'Melado quentinho com queijo! Pronto, falei.', helena: 'Tenho uma moenda antiga no museu. Levei uma foto da sua para ela conhecer!' },
  sucos: { jacira: 'Casa de sucos! Fruta que caía do pé agora tem para onde ir.', lia: 'Suco de três cores em um copo só! Isso é uma paleta.', nando: 'Passei na casa de sucos e tomei três copos! Gravei o programa inteiro falando rápido.' },
  chocolateria: { lia: 'Chocolateria no vale! A embalagem eu desenho de graça. Quer dizer, pago em bombom.', bia: 'Uma chocolateria! Acabei de cancelar uma viagem.', osvaldo: 'Chocolate fino feito aqui! Contei no balcão, e o balcão pediu amostra.' },
};
// quando não há fala própria para a obra · {o} = nome dela
const FALOBG = {
  cida: ['Ouvi o martelo lá da minha varanda e já sabia que vinha coisa boa: {o}! Mão boa é de família.', 'Vi a obra pronta: {o}! Ficou firme. Bati na madeira para conferir.'],
  osvaldo: ['A notícia chegou no balcão: {o}! Aqui a novidade vem junto com o troco.', 'Soube da obra nova: {o}! Quem constrói, fica. Gosto disso.'],
  tiao: ['{o}, no martelo! E com os dez dedos no lugar. Parabéns pelas duas coisas.', 'Ouvi as marteladas daqui: {o}, não é? Ritmo bom! Bati o pé junto.'],
  lia: ['Passei na frente da obra nova: {o}! Proporção é tudo, e você acertou.', '{o}! Já desenhei a fachada no meu caderno.'],
  nando: ['Deu para ouvir a sua obra no fundo do programa! {o}, certo? Deixei na edição.', '{o}! O antes e depois dessa obra rendia um episódio.'],
  bia: ['Obra entregue: {o}! Sem atraso e sem reunião. Posso usar como exemplo?', '{o}! Eu prometo no papel. Você levanta na tábua.'],
  neusa: ['{o}! Dinheiro que vira coisa de verdade eu gosto de ver sair.', 'Lancei a obra nova na sua ficha: {o}! Ficou bonito até na planilha.'],
  jacira: ['Vi da cerca: {o}! Martelou, parou, olhou, martelou. É assim que fica bom.', '{o}! Agora só a minha cerca continua torta. De propósito.'],
  helena: ['Anotei no livro do vale: {o}, com a data de hoje. Daqui a cem anos alguém agradece!', 'Toda obra conta um pouco de quem fez. A sua, {o}, conta coisa boa!'],
};
// obra começada e ainda aberta
const FALOBA = {
  cida: 'Vi as estacas e o barbante no chão! O que vem aí? Não conte. Conte!', osvaldo: 'Tem obra aberta na sua terra! No balcão ninguém fala de outra coisa.', tiao: 'Obra é igual motor frio! Depois da primeira martelada, vai.', lia: 'Vi a marcação da obra no chão! É igual a molde: quem risca bem, corta bem.', nando: 'O que você está construindo? Posso dar uma dica no programa? Só uma. Pequena!',
  bia: '"Obra em andamento"! Adoro essa frase. Coisa boa pode levar o tempo que quiser.', neusa: 'Obra com material guardado é obra que não vira dívida! Muito bem.', jacira: 'Vi o terreno marcado e avisei as minhocas! Elas já se mudaram.', helena: 'Obra aberta é a melhor parte da história! Ninguém sabe ainda como termina.',
};
// a chuva deixou pedra na beira do rio
const FALRIO = { jacira: 'Choveu e o rio deixou pedra na beira, do lado da sua terra! Presente de rio a gente aceita.', tiao: 'O rio trouxe pedra com a chuva! Carreto de graça. Nem eu cobro tão barato.', helena: 'Depois da chuva, a beira do rio fica cheia de pedra lavada. Gosto de olhar uma por uma!', cida: 'Dê uma olhada na beira do rio! A chuva deixou pedra boa para obra.' };
// o que você cortou, quebrou ou cercou ontem entra com o resto do dia, em conversa.js
for (const [id, k, n, t] of [
  ['cida', 'arvores', 3, 'Ontem foi dia de machado, não foi? Passe aqui: tem café e tem creme para essas mãos.'], ['tiao', 'arvores', 1, 'Ouvi o seu machado ontem! Quando a árvore caiu, gritei "madeira" daqui. Ninguém pediu.'], ['jacira', 'arvores', 2, 'Você cortou {n} árvores ontem. Deixe os tocos quietos, que eles brotam!'], ['helena', 'arvores', 1, 'Contei os anéis de um toco que você deixou ontem! Árvore escreve a própria idade.'], ['osvaldo', 'arvores', 3, 'Cortou madeira ontem? Vi serragem até na estrada! Obra à vista.'], ['neusa', 'arvores', 2, 'Madeira tirada do próprio chão não passa no caixa! Economia de ontem: anotada.'],
  ['tiao', 'pedras', 2, '{n} pedras quebradas ontem! O meu braço cansou só de ouvir.'], ['nando', 'pedras', 1, 'Gravei a sua picareta ontem! Ficou com som de abertura de programa.'], ['jacira', 'pedras', 1, 'Quebrou pedra ontem? As do rio são as melhores! Depois da chuva ele deixa uma porção.'], ['helena', 'pedras', 1, 'Você quebrou pedra ontem! Se aparecer um bicho desenhado dentro, pare tudo e me chame.'],
  ['jacira', 'cercou', 6, 'Cerca nova e reta, a de ontem! A minha ficou olhando de lado. Ela só sabe olhar de lado.'], ['tiao', 'cercou', 6, 'Vi você batendo cerca ontem! Reta que nem estrada nova.'], ['cida', 'cercou', 6, 'A cerca de ontem ficou caprichada! Parece que a terra ganhou moldura.'], ['lia', 'calcou', 8, 'O chão novo de ontem mudou tudo! Chão é o tapete da rua.'], ['osvaldo', 'calcou', 8, 'Caminho novo na fazenda, desde ontem! O carrinho agradece, e a botina também.'],
]) ONTEM[id].push([k, n, t]);
const Falas = {
  G: Object.keys(FALOBG),
  chave(id) { if (!id.startsWith('m:')) return id; const [k, i] = Canteiro.le(id); return k === 'irr' ? 'irr' : k === 'cur' ? 'maior_' + i : k === 'pat' || k === 'upg' ? '' + i : k + i; },
  // terminou uma obra; se for a mesma de antes, quem já falou dela não repete
  fez(id) { const q0 = /^m:(barn|house|stand|pen)/.exec(id); if (q0) id = 'm:' + q0[1] + ':' + S[q0[1]]; if (id === 'm:len') id = 'm:len:' + Lenhador.n(); if (id === 'm:gar') id = 'm:gar:' + (Gar.b() === 2 ? 'b' : Gar.n()); if (id.startsWith('m:cur:') && Cur.n(id.slice(6)) < 2) id = 'c_' + id.slice(6); const k = this.chave(id), L = S.obl || [], v = L.find(q => this.chave(q[0]) === k); S.obl = L.filter(q => q !== v).concat([[id, S.day, v ? v[2] : '']]).slice(-5); },
  nome(id) { const [k, i] = id.startsWith('m:') ? Canteiro.le(id) : [], A = { barn: BARN, house: HOUSE, stand: STAND }[k]; return id === 'ponte' ? 'Ponte' : A ? A[i].nm : k === 'pen' ? 'Curral maior' : Canteiro.nome(id); },
  diz(id, w) { const t = (FALOB[this.chave(id)] || {})[w]; if (t) return t; const n = this.nome(id); return n ? FALOBG[w][(n.length + S.day) % 2].replace(/(^|[.!?] )\{o\}/, '$1' + n).replace('{o}', n[0].toLowerCase() + n.slice(1)) : ''; },
  // entra na escolha do assunto da primeira conversa do dia. p = o de Conversa.para
  para(w, p) {
    const c = this.G.indexOf(w); if (c < 0) return; for (const q of (S.obl || []).slice().reverse()) { if (S.day - q[1] > 6 || q[2].includes(c)) continue; const t = this.diz(q[0], w); if (t) { p('ob', 0, 60, t, q); break; } }
    Tempero.comenta(w, p); if (Canteiro.lista().length) p('ab', 7, 4, FALOBA[w]); if (FALRIO[w] && S.rio && S.rio.c && S.day - S.rio.c <= 2 && S.rio.k.length > 2) p('rio', 8, 8, FALRIO[w]);
  },
  disse(w, q) { q[2] += this.G.indexOf(w); },
  // cerca e chão contam pelo que ficou no fim da arrumação, não pelo que foi feito e desfeito
  mede: () => ['cerca', 'chao'].map(k => Mate.conta5(k).reduce((a, n, t) => a + (t && !(k === 'chao' && t === 1) ? n : 0), 0)),
  arrumou(a) { if (!a) return; const b = this.mede(); if (b[0] > a[0]) stat('cercou', b[0] - a[0]); if (b[1] > a[1]) stat('calcou', Math.round((b[1] - a[1]) / 4) || 1); },
};
