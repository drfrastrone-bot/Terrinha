'use strict';
// ============================================================
// causos.js — o que cada vizinho diz dentro de casa: na chegada, no café, olhando os móveis de quem joga
// Só texto. Quem usa é o js/lar.js. "Você" sem supor o gênero de quem joga.
// ============================================================

// ---------- em casa: oi (na chegada), porta (ainda sem amizade), casa (conversa lá dentro), fim (depois de ouvir todos os causos) ----------
const LARF = {
  cida: {
    oi: ['Entra, entra! Limpa o pé e vem para a cozinha.', 'Que bom! O café acabou de passar.', 'Olha quem chegou! Senta, que eu já sirvo.'],
    porta: 'Meu bem, a casa está de pernas para o ar. Vamos conversar mais, e outro dia você entra para um café.',
    casa: ['Aqui a porta só fecha para o vento.', 'Seu avô batia a botina no degrau três vezes. Eu ainda escuto.', 'Cozinha é o lugar da casa que mais escuta segredo.', 'Se ouvir barulho no telhado, é a goteira. A gente já é amiga.', 'Fica mais um pouco. A louça não tem pressa.'],
    fim: ['Já contei tudo o que sabia. Agora é a sua vez.', 'Hoje a gente só escuta a chaleira. Também é conversa.', 'Você sabe os meus causos de cor. Conta um para mim?'] },
  osvaldo: {
    oi: ['Opa! Aqui dentro você não é freguês, é visita.', 'Entre! Já desliguei a cara de balcão.', 'Que alegria! Puxe uma cadeira, tem de sobra.'],
    porta: 'Olá! Eu ainda não arrumei a sala. Apareça mais no mercado, e logo você entra aqui para um café.',
    casa: ['Em casa eu não peso nada. Nem o queijo.', 'Este tapete já foi vermelho mais forte. Eu também já fui mais forte.', 'O rádio fica ligado só para a casa não achar que está sozinha.', 'Comprei uma poltrona para descansar. Descanso pensando no estoque.', 'O silêncio daqui é bom. O do mercado me preocupa.'],
    fim: ['Acabaram os causos, mas o café não acaba nunca.', 'Hoje só o barulhinho da xícara. Está bom assim.', 'Da próxima vez você traz o causo e eu trago o pão.'] },
  tiao: {
    oi: ['Chega aí! Cuidado com o carburador no tapete.', 'Visita! Espera, que eu tiro as peças do sofá.', 'Entra! Está cheirando a dendê ou a óleo? Os dois.'],
    porta: 'Eita, tem um motor em cima da mesa. Aparece mais na oficina, que um dia você entra e ele sai.',
    casa: ['Eu trago serviço para casa. O serviço é que não vai embora.', 'Aquela geladeira faz um barulho em lá menor. Não conserto, virou companhia.', 'Lavei a mão três vezes antes de fazer o café. Pode confiar.', 'Minha mãe dizia: casa limpa é casa que não tem ferramenta. Então pronto.', 'Dorme bem quem aperta todos os parafusos do dia.'],
    fim: ['Contei todos. O resto está em outra garagem da memória.', 'Hoje é só café e o motor da geladeira cantando.', 'Agora é a sua vez. Eu escuto melhor do que pareço.'] },
  lia: {
    oi: ['Entra! Só não pisa nos alfinetes.', 'Que visita boa! Gira, deixa eu ver a roupa.', 'Oi! Você chegou bem na hora da pausa.'],
    porta: 'Ai, tem tecido até no teto. Passa mais na loja, e um dia eu abro a porta com café e tudo.',
    casa: ['Minha casa tem mais retalho do que parede.', 'Durmo com a fita métrica no pescoço. Já acordei medindo sonho.', 'Aqui eu testo as cores antes de a cidade ver.', 'Este espelho é sincero. O da loja é gentil.', 'Quando a ideia some, eu varro o chão. Ela sempre está embaixo de um retalho.'],
    fim: ['Já costurei todos os causos que eu tinha. Me empresta um seu?', 'Hoje a gente só escuta a máquina descansar.', 'Fica aí com o seu café. A cor desta hora é linda.'] },
  nando: {
    oi: ['E aí! Conecta no sofá e fica à vontade.', 'Olha só, visita ao vivo! Sem travar nem nada.', 'Entra! A senha da internet é "café". Sem brincadeira.'],
    porta: 'Opa! Está meio bagunçado, com fio para todo lado. Me chama mais para conversar e um dia você entra.',
    casa: ['Aqui é o único lugar em que eu deixo o celular longe. Uns dois metros.', 'Forrei a parede para gravar. Agora até o meu ronco sai bonito.', 'Tenho nove carregadores e nenhum é o certo.', 'Gosto da casa à noite. As luzinhas parecem uma cidade pequena.', 'Já tentei cozinhar vendo vídeo. O vídeo ficou ótimo.'],
    fim: ['Acabou o episódio. Hoje é só o som ambiente.', 'Sem causo novo, mas com bolacha. Aceita?', 'Conta um seu. Prometo que não gravo. Quase prometo.'] },
  bia: {
    oi: ['Oi! Você marcou hora? Brincadeira. Entra!', 'Entra! Reservei o resto do dia para nada.', 'Que surpresa boa. Senta onde não tiver papel.'],
    porta: 'Oi! Estou no meio de uma ligação. Vamos conversar mais por aí, e eu marco um café com você. De verdade.',
    casa: ['Aprendi a desligar o computador antes de escurecer. Foi um curso longo.', 'Aqui a reunião é com a janela.', 'Antes eu tinha uma mesa. Agora eu tenho uma casa.', 'Este quadro de avisos já teve quarenta bilhetes. Hoje tem três e um desenho.', 'O silêncio daqui rende mais do que muita campanha.'],
    fim: ['Encerrada a pauta. Sobrou o café, que era o assunto principal.', 'Hoje eu só quero olhar pela janela com alguém.', 'Agora a palavra é sua. Sem limite de tempo.'] },
  neusa: {
    oi: ['Entre! Aqui não tem fila nem senha.', 'Que visita boa! Coloco você na coluna das alegrias.', 'Chegou na hora do meu ensaio. Finja que não viu.'],
    porta: 'Olá! Ainda não recebo visita, sou tímida fora do balcão. Vamos nos conhecendo, e logo eu passo um café.',
    casa: ['Em casa eu só conto os passos da dança.', 'Aquele relógio adianta dois minutos. Gosto de chegar antes de mim.', 'Guardei a planilha na gaveta. Ela também precisa de folga.', 'Rego as três plantas na mesma ordem. Elas cobram.', 'A vitrola veio com um disco só. É o suficiente para aprender.'],
    fim: ['Os causos zeraram, mas o saldo é positivo.', 'Hoje a conta é simples: duas xícaras, nenhum problema.', 'Agora você deposita um causo. Rende bem.'] },
  jacira: {
    oi: ['Chega mais! Desvia do balaio, que tem muda dentro.', 'Entra, pode vir com terra no pé. Aqui ela é de casa.', 'Visita! O manjericão me avisou, tremeu a manhã inteira.'],
    porta: 'Oi! Quase dava para entrar, mas estou secando semente em cima da cama. Volta mais vezes, que logo tem lugar.',
    casa: ['Durmo ouvindo as sementes. Elas estalam baixinho quando a noite esfria.', 'Aqui nada está bagunçado. Está germinando.', 'Janela aberta é o melhor adubo para casa.', 'Cada pote ali já foi uma tarde de sol.', 'Se eu sumir, me procure embaixo da abobreira.'],
    fim: ['Acabou a safra de causo. Volta na próxima estação.', 'Hoje a gente só escuta o mato crescer. Escuta, ó.', 'Planta um causo seu aqui comigo.'] },
  helena: {
    oi: ['Entre! Pode tocar em tudo, menos no gato.', 'Que honra! Uma visita fora do horário de visita.', 'Chegou na melhor página. Sente aqui.'],
    porta: 'Olá! Tenho livros empilhados até a porta. Converse mais comigo, e eu abro um corredor até a poltrona.',
    casa: ['No museu eu explico tudo. Aqui eu só pergunto.', 'Os livros estão em ordem de saudade.', 'O gato se chama Vitrine. Passa o dia na janela, em exposição.', 'Já li este três vezes. O final continua me pegando de surpresa.', 'Casa também é acervo. Esta xícara lascada é do primeiro dia no vale.'],
    fim: ['O arquivo de causos fechou para inventário. O café continua.', 'Hoje, silêncio de biblioteca. É um elogio.', 'Agora me conte um. Eu guardo com data e tudo.'] },
};

// ---------- causos à mesa: [corações, título, falas]. Um por café, na ordem ----------
const CAUSO = {
  cida: [
    [1, 'O feijão na chuva', ['Quando eu casei, não tinha fogão. Cozinhava em três pedras, no quintal.', 'Um dia choveu em cima do feijão. Seu avô segurou o guarda-chuva na panela até cozinhar.', 'Três horas em pé! Foi o melhor feijão da minha vida.']],
    [1, 'A novela da varanda', ['Toda noite a vizinhança vinha ouvir a novela do rádio aqui na varanda.', 'Quando a pilha acabava na melhor parte, cada um inventava um final.', 'Até hoje eu acho que o meu era melhor do que o da rádio.']],
    [2, 'A galinha Princesa', ['Tive uma galinha chamada Princesa, que só botava ovo dentro do meu chinelo.', 'Eu acordava, calçava e... pois é. Aprendi a olhar antes.', 'Nunca briguei com ela. Ovo quentinho no pé, no frio, tem o seu valor.']],
    [3, 'A canoa das abóboras', ['Antes da ponte, a gente ia para a feira de canoa. Um dia ela virou, com doze abóboras.', 'Boiaram todas! Seu avô foi nadando atrás, uma por uma, de chapéu na cabeça.', 'Voltaram onze. Ele jurou que a outra estava indo para o mar, conhecer o mundo.']],
    [4, 'O nome na árvore', ['Tem uma árvore perto do rio com o meu nome e o dele, feitos de canivete.', 'A árvore cresceu, e o nome cresceu junto. Hoje cabe a mão inteira em cada letra.', 'Ele dizia: “Está vendo? Até a casca concorda.”']],
    [4, 'O prato a mais', ['No primeiro ano sem ele, eu punha dois pratos na mesa, por costume.', 'Um dia apareceu alguém com fome na porta, bem na hora. O prato já estava posto.', 'De lá para cá, é de propósito. Aqui sempre tem um prato a mais.']]],
  osvaldo: [
    [1, 'O fiado da sanfona', ['Meu pai anotava fiado em um caderno. Tinha um freguês que pagava com música.', 'Toda sexta ele tocava sanfona na porta, e meu pai riscava a conta.', 'Ninguém nunca soube quanto ele devia. Meu pai fez questão de não saber.']],
    [1, 'A melancia campeã', ['Um ano fizemos concurso de melancia. Ganhou uma de trinta e dois quilos.', 'O dono não quis vender. Levou no colo até em casa, como quem leva criança.', 'No domingo chamou a rua toda e cortou em cinquenta pedaços. Eu comi dois.']],
    [2, 'O dia sem troco', ['Teve um Natal em que acabou a moeda no vale inteiro. Nem o banco tinha.', 'Dei troco em bala de coco. Na outra semana, um menino veio pagar o pão com as balas.', 'Aceitei. Dinheiro é combinado.']],
    [3, 'O queijo que errou o peso', ['Apostei com um viajante que eu adivinhava o peso de qualquer queijo, só de olhar.', 'Acertei onze. No último errei por dez gramas: tinha um sapinho dormindo no papel.', 'Soltei na beira da lagoa. Ele ainda me olha atravessado.']],
    [4, 'A primeira noite', ['Na primeira noite como dono do mercado, não dormi. Fui três vezes conferir o cadeado.', 'Na quarta, minha mãe estava sentada na porta, com uma garrafa de café.', 'Ela só disse: “Fecha com calma, que amanhã abre de novo.”']],
    [4, 'As duas chaves', ['Ando com duas chaves no bolso. A minha e a que era do meu pai.', 'A dele não abre mais nada. Troquei a fechadura faz muito tempo.', 'Uma abre o mercado. A outra me abre de manhã.']]],
  tiao: [
    [1, 'O barco que não parava', ['No litoral, consertei um motor de barco tão bem que o dono não conseguia desligar.', 'Passou na frente do cais quatro vezes, acenando. Na quinta, acabou a gasolina.', 'Voltou remando e me pagou em camarão. Pagamento justo.']],
    [1, 'A primeira chave', ['Minha mãe trocava pneu de caminhão com um bebê no colo. O bebê era eu.', 'Com seis anos ganhei a minha primeira chave inglesa. Dormi com ela embaixo do travesseiro.', 'Tenho até hoje. Está torta, mas quem não está?']],
    [2, 'O carro na lagoa', ['Um freguês tinha um carro que só pegava na descida. Ele estacionava sempre de frente para a ladeira.', 'Arrumei o motor e esqueci de avisar que faltava o freio.', 'Parou dentro da lagoa, bem de mansinho. Os patos nem saíram do lugar.']],
    [3, 'O par de botas', ['Pesquei uma bota no rio. No domingo seguinte, no mesmo lugar, pesquei a outra.', 'Era o meu número. Sequei no sol e uso até hoje.', 'Se aparecer alguém descalço procurando, eu devolvo. Engraxada, ainda por cima.']],
    [4, 'O barulho sem nome', ['Chegou um carro com um barulho que eu nunca tinha ouvido. Desmontei tudo, três dias.', 'Era um grilo morando dentro do rádio.', 'Montei de volta com ele lá dentro. O dono sentiu falta do barulho.']],
    [4, 'A calha afinada', ['Quando chove no domingo, eu não pesco nem trabalho. Fico ouvindo a calha.', 'Calha boa tem ritmo. A minha toca um samba lento, faltando uma nota.', 'Já subi três vezes para consertar. Aí escuto e deixo como está.']]],
  lia: [
    [1, 'O vestido de cortina', ['Minha primeira peça foi um vestido feito com a cortina da sala.', 'Minha mãe só percebeu quando o sol bateu no sofá.', 'Ficou brava por cinco minutos. Depois pediu um igual.']],
    [1, 'O botão verde', ['Guardo todo botão que acho na rua. Tenho um pote cheio.', 'Uma vez entrou um senhor procurando um botão verde, de um casaco antigo da esposa.', 'Estava no pote. Não cobrei, claro. Ele saiu abotoado e chorando.']],
    [2, 'A noiva da chuva', ['Costurei um vestido de noiva em duas noites, com a luz caindo toda hora.', 'No dia choveu tanto que a barra virou barro. A noiva riu e dançou descalça.', 'Disse que era o vestido mais bonito do mundo. E era mesmo, marrom até o joelho.']],
    [3, 'O ponto azul', ['Quando tenho medo de alguma coisa, costuro um ponto azul escondido na peça.', 'Ninguém vê. É o meu jeito de dizer: fui com medo mesmo.', 'Procure nas suas roupas. Se achar um pontinho azul, já sabe.']],
    [4, 'O desfile do cabrito', ['Fiz um desfile no meio da feira. A passarela era um corredor de alface.', 'Um cabrito entrou e comeu a manga de uma blusa. O povo aplaudiu de pé.', 'Lancei a blusa de uma manga só. Vendeu tudo.']],
    [4, 'A carta para mim', ['No dia em que cheguei, escrevi uma carta para mim mesma, para abrir dali a um ano.', 'Dizia: se estiver difícil, volta. Se estiver bonito, fica.', 'Abri, li e usei o papel para tirar um molde. Acho que isso respondeu.']]],
  nando: [
    [1, 'O telefone de lata', ['Meu primeiro telefone foi de lata, com barbante. Ligava o meu quarto na cozinha.', 'Eu fazia pedido de bolo por ele, e a minha avó atendia: “Alô, doceria!”', 'Melhor sinal que já tive. Nunca caiu.']],
    [1, 'A fila da mangueira', ['Quando o sinal era ruim, eu subia na mangueira da praça para mandar mensagem.', 'Virou fila. Tinha hora marcada para usar o galho.', 'Puseram a torre e ninguém mais subiu. Eu ainda subo, pela manga.']],
    [2, 'O coração errado', ['Mandei um coração para o grupo da rua inteira. Era para a minha mãe.', 'Em cinco minutos recebi quarenta corações de volta.', 'Faço isso todo ano, na mesma data. Agora é tradição.']],
    [3, 'O silêncio gravado', ['Gravei uma hora de silêncio no alto do morro, para testar o microfone.', 'Quando ouvi em casa, não tinha silêncio nenhum: era vento, grilo, sino e cachorro.', 'É o meu arquivo preferido. O nome dele é “Nada”.']],
    [4, 'O celular assado', ['Já consertei um celular que caiu na massa do pão de queijo e foi para o forno junto.', 'Saiu dourado e, juro, ainda tocava.', 'A dona não quis trocar. Disse que o aparelho ganhou cheiro de casa.']],
    [4, 'A última pergunta', ['No fim de toda gravação eu pergunto: que som leva você para casa?', 'Já ouvi chaleira, portão, chinelo no corredor. Um homem respondeu: a minha filha rindo.', 'E o seu, qual é? Não precisa dizer agora. Um dia eu gravo.']]],
  bia: [
    [1, 'A reunião no elevador', ['Já fechei um contrato em um elevador parado. Quarenta minutos, sem sinal.', 'Foi a melhor reunião da minha vida: ninguém olhou para o celular.', 'Quando a porta abriu, pedimos mais cinco minutos.']],
    [1, 'A mala trocada', ['Peguei a mala errada em uma viagem. Abri e só tinha fantasia de palhaço.', 'Eu tinha uma apresentação em uma hora. Fui com o nariz vermelho no bolso.', 'No meio da reunião eu pus. Ganhei a conta.']],
    [2, 'O melhor despertador', ['Eu tinha sete despertadores. Um para acordar e seis para não desistir.', 'Aqui o galo faz tudo sozinho, de graça e sem botão de soneca.', 'Ofereci um contrato para ele. Ainda não respondeu.']],
    [3, 'Tem bolo', ['Minha avó vendia bolo na rua com um cartaz: “Tem bolo.” Só isso.', 'Estudei anos para escrever frases. Nunca fiz uma melhor do que a dela.', 'Dizia a verdade e dava fome.']],
    [4, 'Quatro passarinhos', ['Fiquei um dia inteiro sem bateria, na serra. Achei que ia enlouquecer.', 'Às três da tarde eu já sabia diferenciar quatro passarinhos pelo canto.', 'Às cinco, um deles já me reconhecia.']],
    [4, 'O cartão sem cargo', ['Mandei fazer mil cartões de visita e esqueci o cargo. Veio só o meu nome.', 'Fiquei furiosa. Depois olhei bem: fazia tempo que eu não era só o meu nome.', 'Nunca mandei refazer. Aqui todo mundo já sabe quem eu sou.']]],
  neusa: [
    [1, 'O sino da bicicleta', ['Meu primeiro cofrinho era um coco. Juntei por dois anos para uma bicicleta.', 'No dia de abrir, dava para a bicicleta e mais um sino.', 'Toquei aquele sino até a rua inteira me pedir, por favor, para parar.']],
    [1, 'O pombo do recibo', ['Um pombo entrou no banco e levou um recibo no bico. Acionei o alarme.', 'A praça inteira veio correndo. O pombo saiu pela porta da frente, com toda a calma.', 'No relatório escrevi: um envolvido, cinza, saiu voando.']],
    [2, 'A caderneta dos noivos', ['Um casal dividia uma caderneta. Cada um depositava escondido, para a festa do outro.', 'Eu via os dois lados e não podia contar. Foi o ano mais difícil da minha carreira.', 'Chorei no casamento como se fosse da família. E os números bateram.']],
    [3, 'O salto quebrado', ['Passei a vida de salto, porque achava que gerente precisava ser alta.', 'Um dia ele quebrou, e atendi descalça atrás do balcão. Ninguém notou.', 'Notei eu. Voltei para casa com cinco anos a menos.']],
    [4, 'O centavo que faltava', ['Fiquei até meia-noite procurando um centavo que faltava no caixa.', 'Estava colado no meu cotovelo, com bala de menta.', 'Não ri na hora. Agora rio toda vez que vejo uma bala.']],
    [4, 'Os dez feijões', ['Minha mãe não estudou, mas fazia conta com feijão em cima da mesa. Nunca errou.', 'Quando entrei no banco, ela me deu um saquinho com dez feijões.', 'Está no cofre. É a coisa mais valiosa lá dentro.']]],
  jacira: [
    [1, 'A abóbora no telhado', ['Plantei uma abóbora perto da parede e viajei. Quando voltei, ela morava no telhado.', 'Eram nove lá em cima, tomando sol. Desci uma por dia.', 'A casa ficou mais fresca. Agora eu planto de propósito.']],
    [1, 'Piada para a chuva', ['Em uma seca brava, minha tia sentou na porta e contou piada para o céu.', 'No terceiro dia choveu. Ela disse: “Demorou para entender.”', 'Eu conto piada até hoje. Funciona uma vez em cada dez, igual à previsão.']],
    [2, 'O milho teimoso', ['Um pé de milho nasceu bem no meio do caminho. Todo mundo desviava.', 'Ninguém teve coragem de arrancar. Deu uma espiga só.', 'Guardei os grãos. Foram os do meu primeiro pote.']],
    [3, 'As cem joaninhas', ['Soltei cem joaninhas na horta para cuidar dos pulgões. No dia seguinte tinha três.', 'As outras estavam na sua fazenda, no tempo do seu avô. Ele mandou um bilhete: “Obrigado pela equipe.”', 'Nunca pedi de volta.']],
    [4, 'A mandioca funda', ['Arranquei uma mandioca tão grande que puxei sentada, com os dois pés na terra.', 'Quando ela saiu, caí para trás e fiquei olhando o céu. Estava lindo.', 'Demorei uma hora para levantar. A mandioca esperou.']],
    [4, 'Sete sementes', ['Minha tia não deixou dinheiro. Deixou um envelope: “Abrir na lua certa.”', 'Dentro, sete sementes sem nome. Plantei na lua cheia, sem saber o que era.', 'Eram flores. Só flores. Ela sabia que da comida eu já cuidava.']]],
  helena: [
    [1, 'O lago de café', ['Achei um mapa antigo do vale com um lago que não existe.', 'Andei três dias procurando. Era uma mancha de café.', 'Pendurei assim mesmo. Toda região merece um lago de café.']],
    [1, 'A colher do quintal', ['Com sete anos, cavei o quintal inteiro atrás de um tesouro. Achei uma colher.', 'Fiz uma etiqueta: “Colher, reinado da vovó.” Minha avó pediu de volta na hora do almoço.', 'Foi o meu primeiro empréstimo de acervo.']],
    [2, 'O trem das seis', ['Chegou ao museu uma carta de cem anos, sem endereço. Só dizia: “Volto no trem das seis.”', 'Fui até a linha do trem às seis, por respeito. Alguém precisava estar lá.', 'Não desceu ninguém. Mas eu levei uma flor, e voltei mais leve.']],
    [3, 'O ovo de dinossauro', ['Um senhor me vendeu um ovo de dinossauro. Cuidei dele uma semana, no algodão.', 'Era uma batata pintada. Descobri quando brotou.', 'Plantei. Fiz um purê pré-histórico.']],
    [4, 'A noite no museu', ['Fiquei presa no museu uma noite, sem luz. Achei que ia ter medo.', 'Sentei no chão e contei para as peças como foi o meu dia. Elas escutam muito bem.', 'De manhã, o Seu Sereno abriu a porta e só disse: “Eu faço isso toda noite.”']],
    [4, 'Daqui a cem anos', ['Penso muito no que vão achar de nós daqui a cem anos. Um botão, uma xícara.', 'Por isso escrevo bilhetes e deixo dentro dos livros. “Hoje foi bom. Choveu.”', 'Vou escrever um sobre este café. Com o seu nome.']]],
};

// ---------- na casa de quem joga ----------
// vem: na chegada · pres: a lembrança da primeira visita · tchau: na saída · os outros, olhando cada tipo de móvel · nao: quando ninguém atendeu
const VISF = {
  cida: { vem: ['Vim ver se você está comendo direito.', 'Passei para dar um cheiro na casa.'], pres: 'Fiz um tapetinho de crochê para você. Levou três novelas e meia.', tchau: 'Vou indo, meu bem. Fecha a janela, que esfria.', nao: 'Bati aí e ninguém ouviu. Deixo o abraço para outro dia!',
    cozinha: 'Este fogão está limpo demais. Está cozinhando, não está?', quarto: 'Cama arrumada! Puxou à família.', sentar: 'Aqui cabe uma visita inteira. Gostei.', planta: 'Está bonita, viu? Conversa com ela também.', foto: 'Que saudade boa que esta parede dá.', tapete: 'Tapete é o abraço do chão.', luz: 'Uma luzinha assim espera a gente voltar.', musica: 'Se tocar um forró aí, eu não respondo por mim.', bicho: 'Olha o Caramelo na caminha! É rei nesta casa.' },
  osvaldo: { vem: ['Vim sem sacola nenhuma. É visita mesmo.', 'Fechei o mercado e os pés me trouxeram aqui.'], pres: 'Trouxe uma balancinha, igual à do meu pai. Esta não pesa nada, só lembra.', tchau: 'Vou andando. Amanhã abro cedo.', nao: 'Passei aí, mas acho que você estava longe. Fica para a próxima!',
    cozinha: 'Cozinha de quem compra bem. Digo com conhecimento.', quarto: 'Aí dorme quem acorda cedo. Respeito.', sentar: 'Posso? Passo o dia em pé, uma cadeira me emociona.', planta: 'Esta aqui eu venderia por um bom preço. Mas não venda.', foto: 'Lá em casa também tem uma parede assim. Eu paro nela todo dia.', tapete: 'Bom gosto e fácil de varrer. Melhor compra que existe.', luz: 'Isto aqui dá um ar de mercearia antiga. Elogio, viu?', musica: 'Música em casa! O fiado da sanfona ia adorar.', bicho: 'Dezoito quilos, eu aposto. Olha que eu acerto no olho.' },
  tiao: { vem: ['Limpei a bota. Uma delas, pelo menos.', 'Ouvi um rangido lá da estrada e vim conferir. Era a minha bota.'], pres: 'Fiz um relógio com uma calota. Marca a hora certa duas vezes por dia, no mínimo.', tchau: 'Bom, o calhambeque não se arruma sozinho. Até!', nao: 'Bati três vezes, no ritmo do motor. Volto outro dia!',
    cozinha: 'Eita, com um fogão destes eu faço uma moqueca histórica.', quarto: 'Esta cama range? Se ranger, me chama. Levo óleo.', sentar: 'Sofá sem peça de carro em cima. Nem parece de verdade.', planta: 'Planta dentro de casa... e está viva! Eu tenho uma de plástico que murchou.', foto: 'Parede boa. Bem aparafusada. Reparo nessas coisas.', tapete: 'Vou passar por fora. É macio demais para a minha bota.', luz: 'Fiação honesta. Dá para ver de longe.', musica: 'Isto tem engrenagem dentro. Já gostei.', bicho: 'Fala, Caramelo! Cadê o meu ajudante?' },
  lia: { vem: ['Vim roubar umas ideias de cor. Posso?', 'Trouxe a fita métrica, por via das dúvidas.'], pres: 'Costurei um almofadão com os retalhos da coleção. Tem um pedacinho de cada estação.', tchau: 'Vou, senão eu começo a trocar as suas cortinas!', nao: 'Toquei e ninguém veio. Deixei um ponto azul na porta!',
    cozinha: 'Um pano de prato bordado aqui ia ficar um sonho.', quarto: 'Que colcha! Quem costurou isto tinha paciência.', sentar: 'O encosto, a cor, tudo conversa. Parabéns.', planta: 'Este verde levanta a sala inteira.', foto: 'Bem na altura do olho. Você leva jeito para vitrine.', tapete: 'Amei o tapete. Pisei só na beiradinha.', luz: 'Com esta luz, qualquer roupa fica bonita.', musica: 'Coloca baixinho. Eu costuro melhor com música.', bicho: 'Ele precisa de uma bandana. Já sei a cor.' },
  nando: { vem: ['Vim ao vivo, sem corte e sem filtro!', 'O sinal lá na cidade caiu, e eu vim junto.'], pres: 'Trouxe um radinho que eu mesmo consertei. Pega três estações e uma conversa de vizinho.', tchau: 'Vou nessa, que a bateria está em dois por cento. A minha.', nao: 'Bati na porta e deu fora de área. Tento de novo outro dia!',
    cozinha: 'Se tiver bolo, eu gravo o episódio aqui mesmo.', quarto: 'Tomada do lado da cama! Quem pensou nisso é gênio.', sentar: 'Sofá aprovado. Nota dez, com comentário.', planta: 'Está sem notificação nenhuma. Que inveja.', foto: 'Isto dá uma foto linda. Já viu a luz nesta hora?', tapete: 'Tapete corta o eco. Dá para gravar aqui, sabia?', luz: 'Olha o clima! Falta só a vinheta.', musica: 'Posso apertar um botãozinho? Só um.', bicho: 'O influenciador mais famoso do vale, em pessoa!' },
  bia: { vem: ['Não vim falar de contrato. Juro.', 'Tenho a tarde livre. Ainda estou aprendendo a usar.'], pres: 'Trouxe um pato de madeira. O sócio que eu queria ter.', tchau: 'Vou indo. Sem pressa, olha só. Estou melhorando.', nao: 'Passei aí e não tinha ninguém. Remarcado, sem multa!',
    cozinha: 'Eu só sei fazer café. Mas faço uma apresentação ótima dele.', quarto: 'Um quarto sem carregador piscando. É um spa.', sentar: 'Posso ficar aqui até o ano que vem?', planta: 'Esta planta tem mais presença do que muito diretor.', foto: 'É isto que eu chamo de marca forte.', tapete: 'Tirei o sapato. Não conte para os meus clientes.', luz: 'Que luz. Dá vontade de cancelar tudo.', musica: 'Faz tempo que eu não escuto uma música inteira.', bicho: 'Oi, Caramelo. Você é o meu cliente mais difícil.' },
  neusa: { vem: ['Vim a pé e contei os passos. Dá para voltar dançando.', 'Fora do banco eu também existo. Vim provar.'], pres: 'Trouxe um porquinho de barro. Pouquinho conta, viu?', tchau: 'Vou embora no lucro: um café e uma boa conversa.', nao: 'Bati no horário certo, mas a casa estava fechada. Fica anotado para outro dia!',
    cozinha: 'Comer em casa é o melhor investimento que eu conheço.', quarto: 'Oito horas de sono. Rende mais do que poupança.', sentar: 'Conforto não é gasto. Pode anotar.', planta: 'Cresce todo dia, um pouquinho. Igual a juro bom.', foto: 'Isto aqui não tem preço. E olha quem está falando.', tapete: 'Dá para ensaiar aqui. Um, dois, três...', luz: 'Esta gasta pouco e alegra muito. Aprovada.', musica: 'Ah, se tocar um forró, eu mostro o que aprendi.', bicho: 'Este aí não paga aluguel e manda na casa. Admiro.' },
  jacira: { vem: ['Atravessei a cerca pelo lado torto.', 'Vim com terra na bota. É da boa, pode ficar.'], pres: 'Trouxe três potes da minha coleção. Se plantar, nasce. Se olhar, também faz bem.', tchau: 'Vou, que a horta sente ciúme.', nao: 'Bati palma no portão e só o vento respondeu. Volto outro dia!',
    cozinha: 'Aqui um tacho ia ser muito feliz.', quarto: 'Embaixo da cama cabem uns quarenta potes. Pense nisso.', sentar: 'Sentei e já criei raiz.', planta: 'Oi, lindeza! Desculpa, estava falando com a planta.', foto: 'Parede com história aguenta qualquer chuva.', tapete: 'Quase tão macio quanto a minha grama.', luz: 'Os vaga-lumes vão ficar com inveja.', musica: 'Planta gosta de música. Vire a caixa para a janela.', bicho: 'Este cachorro já me ajudou a cavar um canteiro. Sem eu pedir.' },
  helena: { vem: ['Vim ver o acervo da casa.', 'Não trouxe luvas. Prometo não tocar em nada. Quase nada.'], pres: 'Trouxe um globo antigo. Metade dos países mudou de nome, mas o mar continua no lugar.', tchau: 'Preciso ir. O gato fecha a porta às nove.', nao: 'Bati e a casa estava em silêncio de museu. Volto em outro horário!',
    cozinha: 'Daqui a mil anos, vão entender tudo sobre você por esta cozinha.', quarto: 'Um livro na cabeceira e estaria perfeito.', sentar: 'Se eu sentar com um livro, você só me tira daqui amanhã.', planta: 'A família dela é mais velha do que os dinossauros. Trate com respeito.', foto: 'Falta uma etiqueta: “Peça querida, não tocar.”', tapete: 'Bonito trançado. Conta uma história em cada fio.', luz: 'Luz de leitura! Você me entende.', musica: 'Este som merece uma vitrine só para ele.', bicho: 'O Vitrine manda lembranças. De longe, que ele é tímido.' },
};
// comentários que servem a qualquer vizinho
const VISG = {
  novo: ['Isto é novo, não é? Ficou ótimo aqui.', 'Opa, novidade na casa!', 'Este eu ainda não tinha visto. Boa escolha.'],
  meu: ['Olha! O que eu dei está aqui!', 'Você deixou à vista. Fiquei feliz.'],
  desenho: ['Foi você que desenhou? Ficou lindo!', 'Desenho seu, na sua casa. Dá orgulho só de olhar.', 'Quero uma destas na minha sala!'],
  brinca: ['Posso? Só um pouquinho. Prometo que é só um pouquinho.', 'Na minha casa não tinha disso. Vou ficar mais cinco minutos.'], banho: ['Cheirinho de roupa limpa. Que coisa boa.'], ar: ['Fresquinho! Acho que vou me mudar para cá.'], peixe: ['Este peixe está me encarando. Vou piscar primeiro.'], tv: ['O Jornal do Vale já passou? Eu perdi a previsão.'], livros: ['Quantos livros! Me empresta um dia desses?'], bau: ['Um baú! Não vou perguntar o que tem dentro. O que tem dentro?'], costura: ['Uma máquina de costura! A Lia já viu isto?'], lareira: ['Fogo aceso e casa cheia. Não precisa de mais nada.'], coisa: ['Que capricho!', 'Combinou com a casa.', 'Gostei deste cantinho.'],
  nivel: ['Casa simples, do jeito que começa toda casa boa.', 'Está ficando com a sua cara. Continua!', 'Que casa aconchegante! Dá vontade de ficar.', 'Encantadora! Vou contar para o vale inteiro.', 'Isto é casa de revista! Tirei uma foto com os olhos.'],
  senta: 'Uma cadeira ou um sofá, e eu ficava até amanhã!', luz: 'Um lampião ou uma luminária ia deixar a noite mais gostosa aqui.', verde: 'Uma plantinha ia ficar feliz neste canto.', parede: 'Um quadro na parede, já pensou?', cheia: 'Não mudaria nada de lugar.',
};
