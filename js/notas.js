'use strict';
// ============================================================
// notas.js — notas de atualização: a primeira da lista é a versão atual.
// Toda atualização enviada precisa de uma nota nova aqui (o envio confere).
// ============================================================
const NOTAS = [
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
