'use strict';
// ============================================================
// notas.js — notas de atualização: a primeira da lista é a versão atual.
// Toda atualização enviada precisa de uma nota nova aqui (o envio confere).
// ============================================================
const NOTAS = [
  { v: '3.0', d: '23/12/2026', t: 'Do seu jeito', n: [
    ['mover', 'Tudo muda de lugar', 'Pátio de carga, posto, banca, rancho, pracinha, ponto de ônibus, placas e porteira agora ficam onde você quiser. E as construções giram.'],
    ['estrela', 'Cor de telhado e de parede', 'Casa, celeiro, curral, fábricas, banca, posto, rancho, porteira e até o poço: 14 cores para cada parte.'],
    ['caixa', 'Não gostou? Guarde', 'Pracinha, ponto, setas, fogueira e varal podem sair da fazenda. Eles ficam no fim da lista de Mover, prontos para voltar.'],
    ['mapa', 'A fazenda cresce', 'As terras vizinhas estão à venda: seis pedaços, com mato, beira de rio e frente para a avenida. Quem compra também pode ter até 12 roças.'],
    ['caminhao', 'Ruas de verdade', 'Em Arrumar, abra Ruas e pinte uma estrada de terra, pedra ou asfalto. Os caminhões seguem por ela até o pátio. Tem cancela que abre sozinha, cones, placas e lombada.'],
    ['joia', 'Um sonho para mais tarde', 'No nível 20 dá para construir uma ponte sobre o rio, com acesso direto à avenida do outro lado.'],
    ['guardei', 'Sua fazenda está igual', 'Nada saiu do lugar. Só muda o que você quiser mudar.'],
  ] },
  { v: '2.9.1', d: '23/12/2026', t: 'Obras sem sobras', n: [
    ['martelo', 'Nada mais fica para trás', 'Arrastar o curral, o poço, a garagem ou o pátio de máquinas deixava cercas e casinhas repetidas no chão. Resolvido.'],
    ['mover', 'Mudou de ideia?', 'Uma obra já começada também pode ser arrastada para outro lugar, sem pagar de novo.'],
    ['plantar', 'Experimente à vontade', 'As árvores só saem quando você confirma o lugar. A porta da casa e a do celeiro ficam sempre livres.'],
  ] },
  { v: '2.9', d: '23/12/2026', t: 'Do zero', n: [
    ['martelo', 'Você constrói tudo', 'Fazenda nova começa só com a casa, um caminho e muito mato. Poço, roça, banca, celeiro, curral: você escolhe quando e onde, e martela até ficar pronto.'],
    ['mural', 'Só tem o que você quiser', 'Posto de entregas, placas de patrocínio, pracinha e ponto de ônibus agora são obras. Sem posto, não chega pedido.'],
    ['megafone', 'A fama vem aos poucos', 'No começo ninguém conhece a fazenda. A Vó Cida compra a primeira colheita, depois vem a banca. Vender, conversar e publicar no Prosa traz mais gente e pedidos maiores.'],
    ['raiz', 'Recomeçar com raízes', 'Do nível 4 em diante, dá para recomeçar com dons à sua escolha, o ipê de três cores, o chapéu e o regador do vô e a porteira de fundador. Só quem recomeça tem.'],
    ['guardei', 'Nada se perde', 'A fazenda de antes fica guardada. Em Ajustes, você volta para ela quando quiser. Quem não recomeçar continua com tudo igual.'],
  ] },
  { v: '2.8', d: '23/12/2026', t: 'A estrada da serra', n: [
    ['carta', 'Uma carta da Vó Cida', 'A história agora começa contando por que você foi para o sítio.'],
    ['mapa', 'A viagem', 'Dá para ver o ônibus na estrada da serra, o sabiá voando ao lado e o vale inteiro na chegada.'],
    ['casa', 'A despedida inteira', 'O ônibus para ao lado do portão. O abraço e o aceno do vô ficam à vista.'],
    ['msg', 'Já viveu essa história?', 'Abra a carta do Vô Quim, ou vá em Ajustes, e jogue o começo de novo. A sua fazenda não muda.']] },
  { v: '2.7', d: '23/12/2026', t: 'Abra as asas', n: [
    ['casa', 'O sítio do vô', 'O jogo agora começa com uma história. O Vô Quim está com dor nas costas, o mato tomou conta, e vocês levantam o sítio juntos até o nível 5.'],
    ['pata', 'O sabiá', 'Depois de um temporal, um passarinho aparece com a asa machucada. Você cuida, escolhe o nome e, um dia, abre as mãos.'],
    ['mapa', 'A escritura', 'O vô entrega a terra que ele nunca teve coragem de conhecer. É ali que a sua fazenda começa.'],
    ['carta', 'Você já tem fazenda?', 'Ela continua igualzinha. Chegou uma carta do vô: abra e jogue o começo como lembrança, quando quiser. Também fica em Ajustes.'],
    ['msg', 'O vô escreve e visita', 'Ele manda cartas que lembram das suas escolhas e, de vez em quando, desce do ônibus para ver como anda tudo. O sabiá também volta.']] },
  { v: '2.6', d: '23/12/2026', t: 'O vale repara em você', n: [
    ['msg', 'Conversa viva', 'Os vizinhos comentam o que você fez ontem, falam uns dos outros e lembram do que você escolheu nas histórias.'],
    ['carta', 'Caixa de correio de verdade', 'Bandeira vermelha levantada é carta esperando: uma muda, uma receita, um bilhete ou um desenho. Nenhuma carta some.'],
    ['sol', 'Acordar na varanda', 'A manhã começa com café no degrau e as notícias do dia. O resultado de ontem chega depois, em um aviso do banco.'],
    ['pausa', 'Celular aberto, dia parado', 'O relógio, as plantas, as fábricas e as entregas esperam enquanto você mexe no celular.'],
    ['sobe', 'Preço com motivo', 'O mercado conta por que um produto subiu ou desceu. Vender muito de uma coisa só enche o mercado, então vale variar.']] },
  { v: '2.5', d: '23/12/2026', t: 'Cada canto no capricho', n: [
    ['gota', 'Chuva de verdade', 'O chão escurece, junta poça e a água respinga. Quando a chuva passa, tudo seca aos poucos.'],
    ['loja', 'A banca apareceu', 'Ela saiu de trás do posto de entregas e agora fica inteira à vista. Se você já escolheu outro lugar para ela, nada muda.'],
    ['casa', 'Quintal em volta', 'Dentro da casa, do rancho e do museu, dá para ver o lado de fora no lugar do fundo preto.'],
    ['camera', 'Fotos com árvores', 'As copas das árvores voltaram a aparecer nas fotos da Prosa e na loja de plantas.'],
    ['celular', 'Mais fácil de ler e tocar', 'Avisos aparecem inteiros, letras claras ganharam contorno e os botões pequenos respondem melhor ao dedo.']] },
  { v: '2.4', d: '23/12/2026', t: 'Tudo cabe na tela', n: [
    ['mural', 'Telas mais largas', 'Posto de entregas, Celeiro, Caderno, Mapa, Marcas e Garagem agora usam a tela inteira. As abas ficam ao lado do título e cabe muito mais coisa sem rolar.'],
    ['pin', 'Toque certeiro', 'Em alguns celulares, a tela abria e fechava sozinha quando você tocava no botão grande. Isso acabou.'],
    ['moeda', 'O preço em palavras', 'No Celeiro, cada produto diz se o preço subiu, caiu ou está estável.'],
    ['fabrica', 'Pedido vem primeiro', 'As fábricas não gastam mais o que um pedido está esperando. A banca também guarda os ingredientes da receita que a Dona Cida pediu.'],
    ['celular', 'Celular mais arrumado', 'Preços, capinhas e barras não ficam mais cortados, e o texto não passa por baixo da barrinha.']] },
  { v: '2.3', d: '23/12/2026', t: 'A fazenda anda sozinha', n: [
    ['mural', 'Posto de entregas', 'O mural saiu da rua e veio para dentro da fazenda, ao lado do pátio. Os carregadores agora têm banco e sombra ali mesmo: esperam sentados e só levantam quando o caminhão chega.'],
    ['auto', 'No automático', 'Escolha o que a equipe faz sozinha: aceitar pedidos, chamar o caminhão, carregar, receber encomendas, plantar, colher, vender e mais. Cada tarefa tem uma chave para ligar e desligar.'],
    ['equipe', 'Moacir e Olga', 'O Moacir aceita os pedidos e chama o caminhão quando a carga está pronta. A Olga vende a sobra do celeiro e recebe os prêmios. Contrate só se quiser.'],
    ['rancho', 'Onde descansam os peões?', 'O Rancho dos Peões ganhou placa na entrada, caminho até a porta e lugar no mapa. Dá para chegar nele também pela aba Equipe.'],
    ['celular', 'Entrega feita? O celular avisa', 'O aviso grande no meio da tela virou uma notificação do banco.'],
    ['pin', 'Tudo no lugar', 'Placas, cercas, postes, árvores e casas que se atravessavam foram arrumados na fazenda e na cidade. Os menus abrem e fecham mais macios.']] },
  { v: '2.2', d: '23/12/2026', t: 'Raios de sol', n: [
    ['sol', 'O sol voltou a brilhar', 'Os raios agora aparecem o dia inteiro. De manhã entram por um lado, ao meio-dia caem retinhos e à tarde vêm dourados pelo outro.'],
    ['brilho', 'Luz que acende o chão', 'A grama, a terra e as plantas clareiam onde o raio encosta, e uma poeirinha dourada fica boiando no ar.'],
    ['chuva', 'Depois da chuva', 'Quando a chuva passa, o sol abre com raios mais fortes por um tempo.'],
    ['lua', 'Luar', 'À noite, uma luz azulada bem suave desce do céu.']] },
  { v: '2.1', d: '23/12/2026', t: 'Tudo mais fácil de achar', n: [
    ['pin', 'O que você quer fazer?', 'O mapa ganhou a lista de tudo o que dá para fazer, com palavras simples. Toque em Vender, Plantar, Comprar um carro ou qualquer outra coisa e o jogo leva você até lá.'],
    ['lupa', 'Procure pelo nome', 'Escreva o que quer, como cama ou trator, e o lugar certo aparece.'],
    ['sol', 'Mais leve e mais liso', 'O jogo usa menos da metade da memória de antes e não gasta força com o que está escondido. O passeio pela fazenda e pela cidade ficou mais liso.'],
    ['estrela', 'Capricho em cada tela', 'Pátio, cozinha, pesca e avisos ficaram mais arrumados. Os balões de conversa não tampam mais os botões.']] },
  { v: '2.0', d: '23/12/2026', t: 'O centro da cidade', n: [
    ['predio', 'Interior de um lado, centro do outro', 'O centro foi para mais longe e a sua fazenda ficou no campo de verdade. No caminho tem sítios vizinhos, gado, lavouras, uma capelinha e a lagoa.'],
    ['mapa', 'A cidade dobrou de tamanho', 'Rua nova com escola, sorveteria, cinema, pousada e posto de saúde, mais a prainha, os trailers, o campinho e a estação. Tem gente nas calçadas, carros nas ruas e trem chegando de três em três horas.'],
    ['filme', 'Cine Vagalume', 'Um filme por dia, com sessão de verdade. São oito para completar a coleção.'],
    ['sorvete', 'Sorvetes Friagem', 'Dezesseis sabores do Brasil para provar. A vitrine muda todo dia.'],
    ['bola', 'Pênaltis no campinho', 'Espere a mira fugir do goleiro e chute. Cinco cobranças por partida.'],
    ['tremi', 'Compre e leve na hora', 'Na estação, o vagão da Trem Bão entrega os móveis na hora. No depósito da Guará, você retira encomendas sem esperar a van.'],
    ['pin', 'Mapa novo', 'Fazenda de um lado, centro do outro, com a explicação de cada lugar. Um toque e você vai até lá.']] },
  { v: '1.9', d: '23/12/2026', t: 'A frente da fazenda cresceu', n: [
    ['rancho', 'Rancho dos Peões', 'A equipe ganhou uma casa para descansar, na frente da fazenda. Entre e melhore as camas, as cobertas, o chuveiro, o banheiro, a cozinha e o descanso. Quem dorme bem trabalha mais rápido.'],
    ['vaga', 'Pátio de carga', 'Os caminhões agora têm lugar para parar. Comece no chão de terra e invista: cimento, sinalização, distribuidora, empilhadeira, asfalto e esteiras. São até três caminhões de uma vez.'],
    ['caixa', 'Pedidos grandes e gigantes', 'Com a distribuidora, os comércios mandam pedidos maiores, que pagam mais. Os gigantes vão embora de carreta.'],
    ['mural', 'Praça do mural', 'A avenida ficou mais longe da porteira. No lugar entraram calçada, bancos, flores, sombra e uma orla na beira do lago.'],
    ['equipe', 'Carregadores', 'Uma função nova na equipe: eles levam as caixas até os caminhões para você.'],
    ['pix', 'Avisos no próprio celular', 'O celular acende quando cai um pagamento, e o valor sai por cima dele.']] },
  { v: '1.8', d: '22/12/2026', t: 'Trem Bão chegou', n: [
    ['l_trem', 'Trem Bão', 'O novo aplicativo que tem de tudo: cama, mesa, liquidificador, forno, luzes e enfeites do quintal. Todo dia o trem traz ofertas novas, e a Guará entrega na porteira.'],
    ['lampada', 'Luz na fazenda', 'Dez luzes para comprar e colocar onde quiser: poste, lampião, varal, refletor e mais. Elas acendem sozinhas e clareiam tudo em volta. A noite também ficou menos escura.'],
    ['pata', 'Escolha o nome dos bichos', 'Chegue perto de um bicho e toque na plaquinha com o nome dele. Vale para todos, até para o seu cachorro.'],
    ['patinho', 'Patos!', 'Uma espécie nova no curral, com cinco pelagens e ovos próprios.'],
    ['sofa', 'Dezesseis móveis novos', 'Aparelhos de cozinha que ajudam a acertar o ponto das receitas, cafeteira, beliche, penteadeira, ventilador e outros.'],
    ['celular', 'Celular com cara de celular', 'Cada modelo tem o seu corpo: antena e teclado no mais simples, câmera e acabamento fino nos mais caros.'],
    ['martelo', 'Arrumar com um toque', 'O botão do martelo, ao lado do mapa, abre a arrumação da fazenda.']] },
  { v: '1.7', d: '22/12/2026', t: 'O vale ganhou vida', n: [
    ['brilho', 'Visual novo', 'Raios de sol, sombra de nuvem, janelas acesas à noite, água viva, árvores e caminhos redesenhados.'],
    ['mural', 'Pedidos no mural', 'Na entrada da fazenda tem um mural. Escolha o pedido, chame o caminhão e carregue as caixas até ele. A equipe também se contrata ali.'],
    ['pix', 'Banco no celular', 'Os fregueses pagam com Pix, débito ou crédito, e o banco avisa quando cai. Veja o extrato, pague contas e faça Pix para os vizinhos.'],
    ['l_cabide', 'Lojas com nome e marca', 'Xiquê, Bodegão, Bicho Solto e a Jacaré Multimarcas, com 11 marcas de veículos.'],
    ['volante', 'Seis veículos novos', 'Bicicleta, moto, o carrinho Caju, a perua Capivara, um pulverizador e a maior carreta do vale.'],
    ['celular', 'Celular mais leve', 'Ficaram Prosa, Mensagens, Banco, Loja e Ajustes. Venda no celeiro, compre terras na placa, assine marcas no outdoor e veja metas tocando no seu nível.'],
    ['moeda', 'Venda quanto quiser', 'No celeiro e no mercado da cidade, toque em Quantidade e escolha quantos quer vender.'],
    ['msg', 'Vizinhos de verdade', 'Converse, leve presentes e faça favores. A cada coração, uma história nova. Quem vira grande amigo ajuda você para sempre.'],
    ['casa', 'Entre em casa', 'A porta abriu! Escolha móveis, papel de parede e piso, e arraste tudo para onde quiser. Casa aconchegante rende experiência.'],
    ['panela', 'Cozinha', 'São 18 receitas. Tire do fogo na hora certa e rende em dobro. Cada prato dá uma ajuda por alguns minutos.'],
    ['loja', 'Dia de feira', 'A cada cinco dias, monte a sua barraca na praça nova e atenda os fregueses antes que eles se cansem.'],
    ['museu', 'Museu do Vale', 'Pesque, pegue insetos e cave onde a terra brilha. Tudo o que você doa fica exposto nas vitrines.'],
    ['pata', 'Bichos com nome', 'Faça carinho, escolha o nome e junte um par para ter filhote. Existem 30 pelagens, e algumas são lendárias.'],
    ['flor', 'Quatro estações', 'O vale muda de cor a cada dez dias, com plantas e peixes que só aparecem naquela época.'],
    ['equipe', 'Visitas por link', 'Em Mensagens, na aba Vizinhos, convide alguém para passear na sua fazenda. A visita rega, faz carinho e deixa presente.']] },
  { v: '1.6', d: '22/12/2026', t: 'Tudo à mão', n: [
    ['presente', 'Botão Resgatar', 'Prêmios, baú, pedidos prontos e caixas aparecem no alto da tela. Um toque pega tudo.'],
    ['bandeira', 'Tocar na meta leva ao lugar', 'A loja já abre no item certo e mostra quanto falta. A meta do piloto automático não trava mais.'],
    ['colher', 'O botão grande ajuda mais', 'Quando não há nada na sua frente, ele leva até o próximo trabalho: colher, recolher, regar ou vender.'],
    ['celular', 'Celular organizado', 'Uma fileira para cada assunto, lojas com tudo à vista e o que já é seu guardado no fim da lista.'],
    ['wifi', 'Sem travar', 'O celular não reinicia nem perde a conexão. Aparelho simples só demora um pouquinho mais.'],
    ['camera', 'Prosa no iPhone', 'A barra de baixo voltou para o lugar.']] },
  { v: '1.5', d: '22/12/2026', t: 'Um vale para muito tempo', n: [
    ['vara', 'Pescaria', 'Chegue à beira do rio ou do lago e toque em Pescar. São 16 espécies para o álbum, cada uma com seu lugar e sua hora.'],
    ['predio', 'Obras do vale', 'Doe produtos e dinheiro no app Vale e veja a cidade crescer: jardim, luzes, parquinho, deque, relógio e roda-gigante.'],
    ['filme', 'Prosa com vídeos', 'Vídeos curtos, filtros para as fotos, salvos, destaques e conversas nos comentários. Os vizinhos agora publicam sobre a sua fazenda.'],
    ['calendario', 'Tarefas do dia', 'Três por dia no app Metas. Sete dias completos em seguida rendem um presente.'],
    ['astro', 'Maestria', 'Quanto mais você produz uma coisa, mais ela vale, para sempre.'],
    ['plantar', 'Mais para produzir', 'Cana, uva, cacau e açaí. Cabras e avestruzes. Engenho, casa de sucos e chocolateria.'],
    ['trofeu', 'Uma jornada maior', 'Níveis, terrenos e máquinas pedem mais dedicação. Tudo o que você já conquistou continua seu.']] },
  { v: '1.4', d: '22/12/2026', t: 'Do seu jeito, até a porteira', n: [
    ['camisa', 'Personagem novo', 'Vestidos, saias, 17 cabelos, rosto, corpo, brincos, asas e mais de 90 peças. Dá para mudar a cor de cada uma.'],
    ['caminhao', 'Compras chegam em caixas', 'O que você compra pelo celular vem com a Guará Entregas. Acompanhe no app Entregas e abra a caixa na porteira.'],
    ['sacola', 'Na loja, é na hora', 'Na Boutique Flor e na loja de veículos da cidade, você escolhe e leva sem esperar. Suas roupas ficam no guarda-roupa de casa.'],
    ['camera', 'Prosa novo', 'Stories dos vizinhos com dicas do dia, feed, curtidas, comentários, explorar e o seu perfil com as suas fotos.']] },
  { v: '1.3', d: '22/12/2026', t: 'Um vale mais disputado', n: [['moeda', 'Mais desafio', 'Terrenos, máquinas e fábricas custam mais, e agora têm manutenção por dia.'], ['trofeu', 'Conquistas maiores', 'Novas marcas para bater. Quem já tinha chegado lá recebeu o prêmio.']] },
  { v: '1.2', d: '22/12/2026', t: 'Tudo com mais vida', n: [['pata', 'Bichos que andam e pastam', 'Vacas, ovelhas, porcos, galinhas e o Caramelo ganharam passos de verdade.'], ['chuva', 'Cenário revisado', 'Chuva, fontes, fogos, cata-vento, estrada e clientes da banca ficaram mais bonitos.']] },
  { v: '1.1', d: '22/12/2026', t: 'Sua fazenda guardada', n: [['caixa', 'Cópia da fazenda', 'Em Ajustes, guarde a fazenda em um código e abra em outro aparelho.']] },
];
const Notas = {
  lista: N => N.n.map(([i, t, x]) => `<div class="nti"><i>${svg(i)}</i><div><b>${t}</b><span>${x}</span></div></div>`).join(''),
  abre(i) { const N = NOTAS[i || 0]; sheet(`<div class="nts"><div class="nth"><div><small>Novidades da Terrinha · versão ${N.v}</small><h2>${N.t}</h2></div><button class="btn go sm" data-s="x">Jogar</button></div><div class="ntl">${this.lista(N)}</div></div>`, { c: 'xl' }); },
  todas() { sheet(`<div class="nts"><div class="nth"><div><small>Terrinha</small><h2>Notas de atualização</h2></div><button class="btn go sm" data-s="x">Fechar</button></div><div class="ntl um">${NOTAS.map(N => `<p class="ntv"><b>${N.t}</b> versão ${N.v} · ${N.d}</p>${this.lista(N)}`).join('')}</div></div>`, { c: 'xl' }); },
  confere(nova) { const v = NOTAS[0].v; if (S.nota === v) return; S.nota = v; if (!nova) this.abre(0); }, // uma vez por versão; fazenda nova não precisa
};
