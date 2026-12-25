# Terrinha: recados entre conversas

Duas contas do Claude trabalham neste jogo e não se falam direto. Este arquivo é o ponto de encontro.
**Leia ao começar. Ao publicar ou deixar algo pela metade, atualize "Agora" e envie junto.**
O que o dono do jogo pedir na conversa vale mais do que está escrito aqui. O arquivo é público: nada pessoal, nenhuma senha.

## Agora (24/12/2026)

- **No ar:** 3.15.1, "De volta ao simples" (Conta B).
- **3.12.2, botão Sair no aplicativo da TV** (mesma conversa da 3.12.1): `#t-sai`, na abertura, e `#b-sai`, embaixo do relógio, só com `TV.app`. Os dois chamam `TV.pergunta()`.
  - Dentro do jogo publicado não existe `tizen`: quem fecha é a primeira página do aplicativo, aonde `TV.sai()` volta pelo histórico. `TV.sai()` testado em uma televisão de verdade, com o aplicativo aberto em modo de depuração: encerrou em menos de 4 segundos. Falta conferir com ele aberto pelo menu.
  - Só `index.html`, `js/stage.js`, `js/controle.js` e `js/notas.js`. Salvamento: nada novo. Nenhum arquivo do PR 4 mudou.
- **3.12.1, imagem leve na televisão** (conserto feito em outra conversa, a pedido do dono; medido em uma televisão de verdade, de 7 para 23 quadros por segundo):
  - `TV.leve()`, em `js/stage.js`, diz se vale a imagem leve: palco em 960 por 540, um ponto do palco para cada ponto do desenho, sem sombra, brilho, névoa nem raios de sol. Só no modo TV. Em Automática vale para televisões (`TV.fraca`) e para quem ficar lento; Leve liga sempre; Alta desliga.
  - `PX.leve` guarda o que está em uso, e `draw()` chama `resize()` quando muda. `PX.blitL` é o último passo sem os efeitos: **efeito novo no `blit` fica fora do `#ifdef LEVE` só se não ler `tA`, `tB` nem `tL`**.
  - Em `frame()`, tempo negativo e quadros de mais de 200 ms não eram contados, e a lentidão passava sem ser vista.
  - Só `js/stage.js`, `js/pixel.js`, `js/game.js` e `js/notas.js`. Salvamento: nada novo. Nenhum arquivo do PR 4 mudou.
- **Conta A**, no ramo `claude/vibrant-cray-78em7c`: a **3.16, "Com a cara da Terrinha"**, está pronta e espera o dono do jogo dizer se publica. O próximo número livre é 3.17.
  - **3.16**: o dono pediu para fechar brechas de segurança e devolver a identidade do visual. Nenhum arquivo novo. Salvamento: nada novo.
    - **O jeito da Terrinha**: copa redonda, poucos tufos, contorno escuro fechado, cor alegre e quase nenhum pontinho solto. **Os reflexos na água e no chão molhado ficam: o dono gostou deles.**
    - **Árvores** (`js/arvores.js`): as placas continuam, com desenho novo. `risca()` fecha o contorno. Retrato de árvore em menu sai de `Arv.icone(nome, tamanho)`: a câmera das miniaturas cortava a copa. Nos cartões do Prosa (`uFoto`) a placa não estica e não tem pétala.
    - **Abertura** (`titleCam`): mostra a fazenda de quem joga, e não a beira do rio. Continua no fim da tarde para quem ainda não tem fazenda.
    - **Noite** (`blit`, em `js/pixel.js`): cor perto da que era na 3.14 e luz dos postes menos laranja. Copa amarela vira um dourado só, para não ser confundida com janela acesa.
    - O gramado perdeu a textura de fios. Na festa junina toca o baião de `js/audio.js`; as outras gravações continuam.
    - **Regra de segurança** (`Content-Security-Policy`, no começo de `index.html`): só roda programa e só busca arquivo desta pasta. Nada de `<script>` no meio da página, `onclick=` em texto nem endereço de fora. Quando a nuvem for ligada, acrescente `https://firestore.googleapis.com` em `connect-src`.
    - **Tudo que chega de fora** (visita, presente, código, arquivo) passa por `Copia.limpa` e `Copia.cabe`, que cortam nome perigoso, número absurdo e lista gigante. Campo novo com posição no mapa entra em `cabe`.
    - Visita com defeito devolve a fazenda de quem joga (`Visita.entra` e `Visita.monta`). Visita e presente chamam `Cofre.fresca()` quando esta não é a janela da vez.
    - `firestore.rules` ficou mais apertado e a nuvem continua desligada. Antes de ligar: App Check e alerta de gasto.
    - `tv/config.xml` tem regra mais apertada, que só vale quando o aplicativo for instalado de novo. Testada no computador, não em uma televisão.
    - Nos arquivos do PR 4: em `js/copia.js`, `limpa()`, `cerca()`, `cabe()` e `serve()`. `js/boot.js`, `js/state.js` e `js/phone.js` não mudaram.
  - A **3.14** está no ar pelo PR 15.
  - **3.14, "Mais bonito e mais claro"**: revisão de todo o desenho para dar para entender de longe, câmera travada e avisos dentro do celular. Nenhum arquivo novo. Estilos nos blocos "3.14" de `css/novo.css`.
    - **Câmera** (`Lente`, em `js/game.js`): fica sempre no modo mais distante, a pé, no veículo e nas conversas. Só a câmera do Prosa aproxima e afasta (`#cam-z`, teclas + e -, pinça, roda e gatilhos do controle). `S.set.zoom` continua no salvamento, sem uso: não leia mais esse campo. Arrumar, os lugares por dentro e as cenas de história têm o próprio enquadramento.
    - **Avisos** (`Avp`, em `js/ui.js`): `note()` e `toast()` aparecem dentro do celular do canto, que cresce por um momento. Com o celular aberto, `toast()` sai na tela dele. A faixa de baixo (`#toast`) só vale onde o celular não aparece. O balão `#note` não existe mais. Tela nova não precisa fazer nada: chame `note()` ou `toast()`.
    - Classes do celular com aviso: `celav`, `celvai`, `celalto` (há botão de veículo embaixo) e `cellargo` (texto comprido). `.av` já é outra coisa.
    - **Desenho novo de planta** em `SPRS`: preencha o corpo todo, porque o contorno escuro sai sozinho só por fora. Folha fina e separada vira espinho.
    - `Bairro.lavoura()` planta as roças de longe. `ralo()`, em `js/world.js`, abre espaço entre os enfeites do chão. `floreira()`, em `js/sitio.js`, faz caixa de flores. `pinta`, em `js/vias.js`, escreve em placa. `deLado()`, em `js/chars.js`, põe bicho de perfil.
    - Só o bicho pronto mais perto, de cada espécie, mostra o balão com o produto, e no máximo três ao mesmo tempo. Os outros ganham uma marquinha.
    - Telha, em `roof` de `js/kit.js`, é uma linha rasa. Relevo ali vira tracejado preto.
    - **Imagem leve da televisão** (`js/pixel.js`): a cor final agora é calculada em `PX.rt3`, uma vez por pixel de arte, e `PX.amplia` só aumenta o resultado. Com isso a câmera longe custa quase o mesmo que a de perto custava. Em `blitL`, `v` já vem medido no desenho pequeno.
    - Tamanho e lugar das construções não mudaram. Salvamento: nada novo. Nos arquivos do PR 4: nada.
  - A **3.13, "Noite no Tempero"**, está no ar pelo PR 14.
  - **3.13, "Noite no Tempero"**: do nível 8 em diante, a pessoa abre o salão do Tempero da Serra de noite, escolhe até três pratos, cozinha e serve. Não é obrigação: as reservas esperam e ninguém cobra.
    - Arquivos novos, nesta ordem, depois de `js/pedras.js`: `js/tempero.js` (`TPOB`, `TPLV`, `TPMESA`, `TPEQ`, `TPLUG`, `Tempero`, `ZEFACARTA`, `FALTE`) e `js/salao.js` (`Salao`, `TPMEM`, `Evento`). Estilos no bloco "3.13" de `css/novo.css`.
    - `Tempero` cuida do lugar (`Dentro.LUG.tempero`), do caderno, das dez obras, da equipe e do letreiro na fachada. `Salao` é a noite de serviço. `Evento` são as cinco confusões; cada uma vira quadro na parede.
    - **Coisa que abre janela sozinha no meio do jogo deve esperar também `Salao.on`.** Com o salão aberto, `Phone.open()` vira pausa e `parado()` segura o relógio.
    - Lugar de `Dentro` agora pode ter `ctx()` (botão de ação próprio), `toca()` (toque na tela), `cam()` e `zoom()`.
    - `Dentro.limpa()` agora solta da placa de vídeo as placas do lugar (`signMesh`). Placa guardada para usar de novo pode ficar: o Three.js a envia outra vez.
    - Em janela, o botão com `data-ok` é o que o Enter aperta, mesmo que venha depois dos outros.
    - Receita nova em `RECEITAS` entra sozinha no cardápio, e o preço sai de `Tempero.preco(k)`. Confusão nova entra em `Evento.L`, com texto em `TPMEM`.
    - Figura que fica por cima da mesa usa `Salao.sm(t)`: sem ela, o contorno do que está atrás risca o desenho.
    - Dona Zefa, Nalva, Vadinho e Seu Alcides ficam em `GENTE` sem aparecer nas listas, como o vô.
    - Salvamento, tudo opcional: `S.te` (`n` obras prontas, `e` estrelas, `d` dia da última noite, `nt` noites, `s` pessoas servidas, `b` melhor noite, `r` e `rd` reservas, `p` prato do letreiro, `q` quadros, `eq` equipe, `so` abre sem a pessoa, `c` ingredientes da noite em andamento, devolvidos se o jogo fechar, `uv` vizinhos que jantaram, `ev` confusões já vistas, `nw` notícia da manhã), `S.seen.tp1`, `S.seen.tp2`, `S.seen.tpn` e as contagens `jantares`, `noites` e `tpobra` em `S.st`. Nenhuma chave nova no `localStorage`. Fazendas antigas abrem iguais.
    - Nos arquivos do PR 4: em `js/state.js`, `parado()` e `closeDay()`, que chama `Tempero.sozinha()`; em `js/phone.js`, só o começo de `open()`. `js/boot.js` e `js/copia.js` não mudaram.
  - A **3.12, "Lavra do Cafundó"**, está no ar pelo PR 11.
  - **3.12, "Lavra do Cafundó"**: uma mina para descer com a picareta, uma ferraria para fazer pregos, vigas e ferramentas de ferro, e uma sala nova no museu para as pedras bonitas.
    - Arquivos novos, nesta ordem, depois de `js/bosque.js`: `js/lavra.js` (`GEMAS`, `GEMB`, `LAVT`, `Lavra`), `js/forja.js` (`RECF`, `RECFB`, `Forja`) e `js/pedras.js` (`Pedras`). Estilos no bloco "3.12" de `css/novo.css`.
    - Duas peças de Arrumar, `lavra` e `forja`, feitas em Obras a partir do nível 9. A ferraria só depois da lavra.
    - A lavra é um lugar de `Dentro` (`Dentro.LUG.lavra`). Lugar novo pode usar `escuro` (sem chuva, sem pássaro, sem sol), `ceu` (sem o quintal em volta), `poco` (não sai andando pela beirada), `ergue` (pode mostrar achado) e `luz()` (cuida da própria luz). `PX.raio` muda o tamanho do clarão de quem joga.
    - `Lavra.planta(n)` sorteia a galeria sempre igual a partir de `S.lav.s`. **Não mude a ordem dos sorteios**: o que já foi quebrado é guardado pela posição.
    - A ferraria usa o mesmo painel da mão na massa: `Oficio.on` com `fz: 1`, e quem manda é a `Forja`.
    - Ferro e carvão ficam em `MATRB`, com `mina: 1`, e não em `MATR`: o Trem Bão não vende. `Mate.MAO` diz o que a pessoa consegue fazer com as próprias mãos quando falta material.
    - `Lenha.ferr(k)` devolve o modelo da ferramenta e `Lenha.forte(k)` quantas batidas ela poupa.
    - `Sitio.desafoga(id)` agora vale também para as peças de `AVULSA`: a árvore nativa que taparia a fachada anda para o lado quando a obra termina.
    - No museu, pedra doada é `m:<id>` em `S.mu` e **não conta** nas 48 peças: use `Museu.n()`, nunca o tamanho de `S.mu`. O salão cresce para a direita (`Museu.mais`) depois da primeira pedra.
    - Em `glow`, número negativo acende com a própria cor da peça. Positivo fica amarelo à noite.
    - Salvamento, tudo opcional: `S.lav` (`s` semente, `n` galerias abertas, `q` o que foi quebrado em cada uma, `g` as pedras bonitas), `S.fj` (o que está no fogo, devolvido se o jogo fechar), `S.ofi.lavra`, `S.ofi.forja`, `S.obz.lavra`, `S.obz.forja`, `S.fer.machado` e `S.fer.picareta` com valor 2 (de ferro), `S.mat.ferro`, `S.mat.carvao`, `m:*` em `S.mu`, `S.pq` (prêmios da sala), `S.seen.lav`, `S.seen.lv1`, `S.seen.lvh`, `S.seen.fj` e as contagens `desceu`, `minerou`, `m_*`, `gemas`, `lavra`, `forjou` e `fj_*` em `S.st`. Nenhuma chave nova no `localStorage`. Fazendas antigas abrem iguais.
    - Nenhum arquivo do PR 4 mudou. Em `js/zero.js`, `pronto()` chama `Sitio.desafoga`.
  - A **3.11, "Rancho do Lenhador"**, está no ar pelo PR 10.
  - **3.11, "Rancho do Lenhador"**: a pessoa constrói o rancho (nível 7), serra tábuas à mão, planta e corta o próprio eucalipto e contrata gente para isso.
    - Arquivos novos, nesta ordem, depois de `js/falas.js`: `js/lenhador.js` (`LENE`, `AVULSA`, `Lenhador`) e `js/bosque.js` (`Bosque`, `Turma`). Estilos no bloco "3.11" de `css/novo.css`.
    - Duas peças de Arrumar, `lenhador` e `bosque`, feitas em Obras. O bosque só depois do rancho (campo `need` em `OBZ`). O rancho tem três etapas: cabana, barracão e serraria. A compra é do tipo `len` em `offer()`, `recebe()` e `OBRAK`.
    - **`AVULSA`** lista as peças que qualquer fazenda pode construir (leiteria, banquinha, rancho e bosque). Construção nova desse tipo entra ali. `OFI` ficou só para o que tem receita.
    - `Lenha.J` agora serve a qualquer trabalho com as mãos: `o` é o passo, `fim` o que acontece ao parar, `tt` o nome no botão e `pare` diz se dá para parar.
    - Três funções novas em `STAFF` (`lenha`, `serra`, `muda`) e cinco tarefas em `AUT`. Cortar as árvores da fazenda e vender tábuas começam desligadas. A turma nunca corta ipê, mangueira, araucária nem árvore plantada pela pessoa.
    - Salvamento, tudo opcional: `S.len` (`n` etapa, `t` as 12 covas, `d` até quando o crescimento foi contado, `c` madeira no ombro da turma, `g` madeira que não se serra, `v` tábuas vendidas hoje, `av` e `vt` dias do último aviso e da última venda), `S.ofi.lenhador`, `S.ofi.bosque`, `S.obz.lenhador`, `S.obz.bosque`, `S.seen.len`, `S.seen.lsr` e as contagens `serrou`, `tabuas`, `tabv`, `mudas` e `turma` em `S.st`. Nenhuma chave nova no `localStorage`. Fazendas antigas abrem iguais.
    - Botão caro que não deve receber o primeiro toque do controle leva a classe `car`.
    - `Guia.passo0()` não dá dica de meta que já foi cumprida.
    - Nos arquivos do PR 4: em `js/state.js`, `unlocksAt()`, `offer()`, `nomeCompra()`, `buy()`, `recebe()` e `awayGains()`; em `js/boot.js`, só o texto de "Enquanto você estava fora". `js/phone.js` e `js/copia.js` não mudaram.
  - **3.10.1, conserto do que ainda aparecia pronto**, no ar pelo PR 9:
    - Arrumar pede material: `TRECHO` (cerca, chão e rua, cobrados por trecho) e `PECAM` (enfeite, luz, festa, sinalização e tanque), em `js/material.js`. Enfeite novo que se constrói ganha uma linha em `PECAM`. Tirar e desfazer devolvem. Comprado no Trem Bão, o enfeite já vem montado e custa mais.
    - Obra grande pede mais material e mais marteladas: `Mate.conta(preço)` e `Canteiro.golpes(id)`. Obra que já começou guarda a lista antiga em `S.obf`.
    - Pedra do terreno se quebra uma vez e não volta. As novas vêm do rio: arquivo novo `js/beira.js` (`Beira`), depois de `js/lenha.js`. Duas por dia, cinco depois da chuva.
    - Arquivo novo `js/falas.js` (`FALOB`, `FALOBG`, `FALOBA`, `FALRIO`, `Falas`), depois de `js/beira.js`: os vizinhos comentam cada obra pronta. **Obra nova ganha duas ou três falas em `FALOB`**; sem isso, sai a fala geral com o nome dela. Quem termina uma obra chama `Falas.fez(id)`.
    - Salvamento, tudo opcional: `S.rio` (pedras na beira), `S.obl` (as cinco últimas obras e quem já comentou), `S.seen.rio`, `S.st.cercou`, `S.st.calcou`, e `S.mq` pode ser `ob:<tipo>:<id>` (volta para Arrumar quando o material chega). Nenhuma chave nova no `localStorage`. Pedra quebrada na 3.10 sai de `S.toco` e do terreno.
    - Consertos: `Sitio.grava()` agora marca `S.lay.g = 2`. Sem a marca, quem pintava o chão pela primeira vez via o desenho se misturar ao reabrir. Fazendas salvas assim são reconhecidas pelo tamanho do desenho. `Lenha.anda()` chega a árvores e pedras que o toque recusava.
    - Nenhum arquivo do PR 4 mudou.
  - **3.10, "Da árvore ao telhado"**, no ar pelo PR 8. Tudo se constrói: todo prédio e toda melhoria pede dinheiro e material. A pessoa compra, um canteiro se abre, ela leva o material até lá e constrói com o martelo. Nada mais aparece pronto.
    - Arquivos novos, nesta ordem, depois de `js/oficio.js`: `js/material.js` (`MATR`, `MATRB`, `M6`, `RECM`, `Mate`), `js/canteiro.js` (`OBRAK`, `Canteiro`) e `js/lenha.js` (`Lenha`). Estilos no bloco "3.10" de `css/novo.css`.
    - **Construção ou melhoria nova**: ponha a lista de material em `RECM` e mostre com `Mate.tags(...)`. `buy()` abre o canteiro sozinho quando `Canteiro.quer(tipo, id)` diz que sim. Obra paga em outra tela usa `Canteiro.nova(id)`. O que só cobra material usa `Mate.precisa(nome, conta)` e `Mate.gasta(conta)`.
    - Não pedem material: roça, veículo, animal, roupa, celular, móvel, planta, ração, doação para a cidade e terra vizinha.
    - `Lenha`: galhos, machado, picareta, cortar árvore e quebrar pedra. A ferramenta é feita pela pessoa e entra sozinha na mão. O toco brota e a árvore volta em três dias. Ipê, mangueira, araucária e palmeira não são cortados.
    - O Trem Bão ganhou o departamento Construção (`VAGAO.mat`, telas em `Mate.depto`).
    - A Leiteria e a Banquinha não são mais presente. As que a 3.9 deu somem se ninguém usou nem mudou de lugar; as outras ficam.
    - Duas metas novas para quem começa do zero, depois do mato: `fer_machado` e `arvores`.
    - Salvamento, tudo opcional: `S.mat` (material guardado), `S.fer` (ferramentas), `S.toco` (árvores cortadas), `S.gal` (galhos de hoje), `S.obt` (obras em andamento: melhorias, e prédios de quem não começou do zero), `S.obf` (material que falta em cada obra), `S.mq` (obra que pediu a compra), `S.seen.of10`, `S.seen.ofm`, `S.seen.fz_*` e caixas `mat` em `S.enc`. Nenhuma chave nova no `localStorage`. Obras começadas antes abrem iguais e terminam sem pedir material.
    - Nos arquivos do PR 4: em `js/state.js`, `offer()`, `buy()`, `recebe()` e `POR_CAIXA`; em `js/phone.js`, `buyBtn`, as etiquetas de material e os botões `obir`, `obfaz` e `obmat`; em `js/boot.js`, só `applySave()` limpa `Lenha` e `Canteiro`. `js/copia.js` não mudou.
    - Coisa que abre janela sozinha no meio do jogo deve esperar também `Lenha.J`.
  - **3.9, "Feito à mão"**, no ar pelo PR 7.
  - **Na 3.9, Leiteria e Banquinha de Doces**: a pessoa tira o leite ou colhe, anda até o lugar com o produto na mão e prepara queijo, creme, manteiga, bala, pirulito e geleia.
    - Arquivo novo: `js/oficio.js` (`OFI`, `RECO`, `RECOB`, `Oficio`, `OFCOR`, `latao`, `balcao`, `prensa`, `stopWalk`), carregado depois de `js/currais.js`. Estilos no bloco "3.9: feito à mão" de `css/novo.css`.
    - Duas peças de Arrumar, `leiteria` e `banquinha`. Desde a 3.10, todo mundo constrói.
    - Salvamento, tudo opcional: `S.ofi` (onde elas nasceram), `S.of` (receita no tacho, devolvida se o jogo fechar), `S.obz.leiteria`, `S.obz.banquinha`, `S.seen.ofl`, `S.seen.ofd` e as contagens `mao_<produto>` e `oficio` em `S.st`. Nenhuma chave nova no `localStorage`.
    - **`S.mp` é só do mural das plantações.** Os prêmios do museu usavam o mesmo nome e não chegavam; agora ficam em `S.pm`. `unpack()` muda o campo das fazendas antigas, que por isso não abriam.
    - Nos arquivos do PR 4: em `js/state.js`, `canMake()`, `unlocksAt()`, `stockN()` e a mudança de `S.mp` em `unpack()`; em `js/phone.js`, o selo da Pesca. `js/boot.js` e `js/copia.js` não mudaram.
    - `js/visita.js`: a visita leva e mostra também `obz`, `cu`, `mp`, `terra`, `ran` e `ofi`.
    - `frame()`, em `js/game.js`: o passo do relógio nunca é negativo. Em aparelho lento ele voltava um pouco e as faíscas viravam bolas gigantes.
    - Em `css`, para alinhar, use `flex-start` e `flex-end`. As televisões de 2020 ignoram `start` e `end`.
    - Coisa que abre janela sozinha no meio do jogo deve esperar `Oficio.on` e `Gesto.on`.
  - **3.8.2, aplicativo da TV Samsung**: pasta nova `tv/`, com o projeto do aplicativo. Ele só tem a primeira página: confere a internet e abre o jogo publicado com `?app=1`.
    - `TV.app`, em `js/stage.js`, diz se o jogo está dentro do aplicativo. `TV.pergunta()` e `TV.sai()` fecham.
    - No aplicativo vale a regra de segurança de `tv/config.xml`: nada de `eval`, `Function()` ou endereço que não seja `https`. Por isso `js/antigo.js` faz as contas sozinho, em `resolve`.
    - `Pad.prende()` guarda em `history.state.v` quantas páginas criou. Quem usar `history.pushState` precisa manter essa conta.
    - Salvamento: nada novo. Em `js/phone.js`, só o botão `tvsai`, em Ajustes. `js/boot.js`, `js/state.js` e `js/copia.js` não mudaram.
  - **3.8.1, modo TV**, no ar pelo PR 5: letras e botões grandes na televisão, controle remoto e abertura em navegadores antigos (testado do Chrome 69 ao mais novo).
    - `TV`, em `js/stage.js`: liga sozinho em televisões, em Ajustes ou com `?tv=1`. O palco fica perto de 960 por 540 e é ampliado por `Stage.f`.
    - **Para medir um elemento, use `Stage.ret(e)`**, que devolve `{ x, y, w, h }` em pontos do palco. `getBoundingClientRect()` erra com o palco ampliado, girado ou com `zoom`. `Stage.tela(x, y)` faz o caminho de volta.
    - Arquivo novo: `js/antigo.js` (`Antigo`), carregado no `<head>`, logo depois dos estilos. Nos navegadores novos não faz nada. Nos antigos, reescreve os estilos e imita `gap`, `:has`, `aspect-ratio` e botão em grade.
    - Para continuar abrindo em televisões de 2020: em `js`, nada de `??`, `?.`, `.at()`, `replaceAll` ou `structuredClone`. Em `css`, `gap`, `:has`, `min()`, `inset` e `color-mix` já têm imitação.
    - Controle remoto em `js/controle.js` (`Pad.tecla`, `Pad.RM`): setas, OK e Voltar viram um controle de poucos botões, com a marca `rem`. Toda tela nova precisa funcionar só com eles.
    - Salvamento: `S.seen.rem`, opcional. No `localStorage`, `vale-tv` (1 ligado, 0 desligado).
    - Nos arquivos do PR 4: em `js/phone.js`, a chave Modo TV em Ajustes, `gr()` e a rolagem até o item. `js/boot.js`, `js/state.js` e `js/copia.js` não mudaram.
  - **3.8, "O vale responde"**, no ar pelo PR 4. O que traz: rostos com emoção e gestos, presente na mão, peixe erguido, voz dos vizinhos, som ambiente e música por hora, proteção do salvamento e os consertos da análise da 3.6.
  - Arquivos novos: `js/som.js` (`Som`), `js/viva.js` (`Viva`), `js/rosto.js` (`Rosto`, `GESTO`, `Gesto`), `js/cofre.js` (`Cofre`), `js/nuvem.js`, `js/instala.js`, `sw.js`, `manifest.webmanifest`, `firestore.rules` e `icones/`.
  - Chaves novas no `localStorage`: `vale-vez` (qual janela salva), `vale-reserva` (cópias automáticas, uma por dia real, as quatro mais novas) e `vale-quebrada` (fazenda que não abriu). Campos novos, opcionais: `S.set.sv` (sons do vale) e `S.seen.fita`.
  - `saveLocal()` só grava se a janela for a da vez (`Cofre.minha()`). A abertura passa por `Cofre.le()`, e `applySave()` tem proteção contra fazenda que não abre.
  - Para usar em novidades: `P.body.do('gesto', 'ferramenta', segundos)` com os nomes de `GESTO`; `icon('f:' + id + ':feliz')` para retrato com expressão; `Gesto.ergue()` para mostrar um achado. Capítulo novo de vizinho ganha uma linha em `EXPR`, em `js/rosto.js`; sem ela, a expressão sai do texto.
  - A nuvem (Firestore) vai junto, desligada: falta o ID do projeto do Firebase em `NUVEM.projeto`. Sem ele nada na tela fala dela.
- **Conta B**, publicando no `main`: última foi a 3.15.1. Nada em andamento nem reservado.
  - **3.15.1, "De volta ao simples"**: o dono do jogo não gostou dos efeitos nem das plantações da 3.15, e os dois saíram.
    - **Não ponha figura de efeito por cima do mundo** (estrela, coração, nuvem de poeira, fogos, vento, fitas, raio atrás de medalha). Valem as faíscas e o confete que já existiam na 3.14.
    - **As plantações são as da 3.14**, em `SPRS`: cada planta separada, em fileira, com a terra aparecendo. Não redesenhe sem mostrar antes.
    - Não existem mais `js/efx.js`, `js/confete.js`, `js/roca.js` nem `icones/efeitos.png`. Voltaram iguais aos da 3.14: `js/sprites.js`, `js/kit.js`, `js/ui.js`, `js/bichos.js`, `js/canteiro.js`, `js/casa.js`, `js/currais.js`, `js/festa.js`, `js/lavra.js`, `js/lenha.js`, `js/pesca.js` e `js/vizinhos.js`.
    - Salvamento: nada novo. Nenhum arquivo do PR 4 mudou.
  - **3.15, "O vale ganhou vida e música"**, feita por cima da 3.14.
    - Arquivos novos: `js/arvores.js` (`Arv`), `js/sons.js` (`SOMV`, `SOMT`, `SOMM`, `Grav`, `Trilha`, `CRED`, antes de `js/som.js`) e a pasta `som/` (47 MB). Estilos nos blocos "3.15" de `css/novo.css`.
    - **Árvore e moita** são placas desenhadas folha por folha em `js/arvores.js`. O modelo antigo só faz a sombra. Espécie nova: um nome em `N`, uma receita em `S` e o nome do modelo na lista do fim. Do contrário, ela aparece com o desenho antigo. As copas se abrem em volta de quem joga (`PX.furo`).
    - **Som**: `Snd.play(nome)` procura primeiro a gravação em `SOMT`. Se não houver, ou sem internet, vale o som feito por código, como antes. Volume de cada gravação em `Grav.VOL` (efeitos) e `Grav.VOLA` (ambientes).
    - **Música**: `Trilha.lugar()` escolhe o tema e `Trilha.L` diz os arquivos de cada um. Lugar novo pede uma linha em `lugar()` e outra em `L`. Tudo sai no mesmo volume: `Trilha.A` guarda o volume medido (LUFS) de cada arquivo.
    - Trocou um arquivo de `som/`? Mude também o código dele em `SOMV` (os 8 primeiros caracteres do SHA-1). O comando do `?v=` não cuida disso.
    - Só entra som ou música com licença livre. O nome de quem fez vai em `CRED` e em `licencas.txt`. As músicas são de Kevin MacLeod (CC BY 4.0): o crédito não pode sair do jogo.
    - `sw.js` guarda músicas e sons em uma caixa à parte, `terrinha-som`, só depois que tocam.
    - **Imagem leve da televisão**: `PX.postL` é o passo de contorno sem os reflexos. Efeito novo no `post` que custe caro fica dentro do `#ifndef LEVE`.
    - A abertura mostra a beira do rio (`titleCam`), sempre no fim da tarde para quem ainda não tem fazenda.
    - A mangueira da frente da casa da Dona Cida e a placa dela andaram um pouco. O resto do mapa não mudou de lugar.
    - Salvamento: nada novo, e nenhuma chave nova no `localStorage`. Nos arquivos do PR 4: em `js/phone.js`, só o botão `credsom`, em Ajustes. `js/boot.js`, `js/state.js` e `js/copia.js` não mudaram.
  - **3.7, coerência do jogo todo**: no ar.
    - Tempo sempre no relógio do vale, calendário da estação, lojas com horário, casa para cada vizinho, histórias que deixam marca no mundo, terreno da cidade sem destino pronto e terra do campo batizada por quem compra.
    - Arquivos novos: `js/rotina.js` (`Hora`, `ABRE`, `Comercio`, `RUAF`, `Lares`, `Calend`, `Numeros`, `VERBO`) e `js/memoria.js` (`Memoria`), carregados nessa ordem depois de `js/volta.js`.
    - Salvamento, tudo opcional: `S.neg[k].l` (em qual terreno o negócio foi aberto), `S.tn` (nome das terras compradas) e as peças `dress:terrinha` e `top:terrinha` em `S.own`. Nenhuma chave nova no `localStorage`.
    - Nos arquivos do PR 4: em `js/state.js`, a hora em que chegam pedidos, em `tick()`, e textos; em `js/phone.js`, textos, a unidade ao lado do preço, `S.naLoja` e o botão `terran`. `js/boot.js` e `js/copia.js` não mudaram.
  - **3.5, jogar com controle** (Xbox, PlayStation, Nintendo): no ar. Arquivo novo: `js/controle.js` (`Pad`), carregado depois de `js/volta.js`.
    - Salvamento: `S.set.pd` (ajustes do controle) e `S.seen.pad`, os dois opcionais.
    - Nos arquivos do PR 4: em `js/phone.js`, o botão `controle` em Ajustes e `Pad.fala()` em `phToast()`.
  - **3.6, um curral para cada animal**: no ar. Arquivo novo: `js/currais.js` (`Cur`, `CURR`, `CURT`), carregado depois de `js/detalhes.js`.
    - Cada espécie tem o seu cercado (`c_galinha`, `c_pato`, `c_vaca`, `c_ovelha`, `c_porco`, `c_cabra`, `c_avestruz` em `PECAS`), com ração própria e mimo do dia.
    - Fazendas antigas continuam com o curral de sempre até a pessoa tocar em "Separar por animal". Aí o curral antigo é guardado em `S.lay.off.pasto` e os novos ficam no mesmo espaço.
    - Quem começa do zero constrói o galinheiro no lugar do curral. A meta `obz_pasto` virou `obz_c_galinha`.
    - Salvamento: `S.cu` (etapa, ração, mimo de cada espécie), `S.obz.c_*`, `S.seen.cur` e caixas `racao` em `S.enc`, todos opcionais.
    - Nos arquivos do PR 4: em `js/state.js`, `offer()`, `recebe()`, `closeDay()`, `tick()` e `worth()`; em `js/phone.js`, a aba Animais da Loja e o botão `separa`.
  - **3.4.1, aviso de dinheiro menor**: no ar.
    - O valor que cai agora aparece dentro do celular da tela (`#pixn`, filho de `#b-phone`), sempre do mesmo tamanho. Só `js/banco.js`, `js/ui.js`, `js/notas.js` e `css/novo.css`. Salvamento: nada novo.
  - **3.4, revisão geral**: no ar.
    - Alinhamento de todas as telas, desenho mais rico em construções, cidade, natureza, plantas, animais, produtos e museu.
    - Arquivo novo: `js/detalhes.js` (`Detalhe`, `Mi`, `Rf`, `mais()`), carregado depois de `js/plantio.js`. Ele só acrescenta desenho por cima dos modelos: não muda tamanho nem lugar.
    - Salvamento: nada novo. As fazendas da 3.3 abrem iguais.
    - Quem erguer uma fábrica das novas pode ver uma árvore nativa andar um pouco para não tapar a fachada (`Sitio.desafoga`). As plantadas por quem joga não saem do lugar.
    - Nos arquivos do PR 4: em `js/phone.js`, só o texto "por dia" em Marcas e espaços que não quebram. `js/boot.js`, `js/state.js` e `js/copia.js` não mudaram.
  - **3.3, mural das plantações**: no ar.
    - Lousa de madeira perto da primeira roça, com plano por roça, estação, previsão e melhor semente. É uma peça de Arrumar, `plantio` em `PECAS`.
    - Arquivo novo: `js/plantio.js` (`Plantio`), carregado depois de `js/negocio.js`.
    - Campos novos no salvamento, opcionais: `S.mp` (onde o mural nasceu) e `S.rain2` (chuva de depois de amanhã). `S.seed` já existia e agora vale também para quem joga.
    - Celular com doze aplicativos em quatro fileiras (`FILAS`, em `js/phone.js`) e a busca "O que você quer fazer?" (`Phone.V.fazer`). `Phone.go(app, { cel: 1 })` abre na tela do aparelho uma tela que também tem painel na fazenda.
    - Nos arquivos do PR 4: em `js/state.js`, o plantio em `doTile()`; em `js/phone.js`, `FILAS`, `pele()`, `back()`, `title()`, `home()` e o botão `pt`.
  - **3.2, negócios na cidade**: no ar.
    - A cidade cresce para o leste com o Bairro Novo. O posto saiu da estrada e foi para lá. Quem joga pode abrir o próprio posto e o próprio mercado, em três etapas.
    - Arquivos novos: `js/bairro.js` (`Bairro`), depois de `js/campo.js`, e `js/negocio.js` (`Neg`, `NEG`), depois de `js/bomba.js`.
    - Campo novo, opcional: `S.neg`. Em `js/state.js`, só `worth()`; em `js/phone.js`, o botão `ng`.
  - **3.0, fazenda totalmente personalizável**: no ar.
    - Tudo muda de lugar e gira, inclusive pátio de carga, banca, rancho, pracinha, ponto e porteira. O que não é essencial pode ser guardado. Telhado e parede têm cores separadas.
    - Terras vizinhas para comprar: a fazenda pode ficar quase três vezes maior, com até 12 roças.
    - Ruas pintadas dentro da fazenda, que os caminhões seguem. Sinalização, cancela e uma ponte sobre o rio, para o fim do jogo.
  - **3.1, contas do mês**: no ar.
    - Salários, energia, água, telefone, internet e oficina fecham no fim de cada estação e vencem 2 dias depois. Cheque especial com juros.
    - Combustível em veículos e máquinas, posto na estrada do campo, tanque na fazenda, parcerias com o posto e o mercado.
    - Arquivos novos: `js/mes.js` (`Mes`, `Par`, `CONTAS`, `PAR`) e `js/bomba.js` (`Comb`, `TANQ`, `POSTOG`), carregados depois de `js/vias.js`.
    - Campos novos no salvamento, todos opcionais: `S.mes`, `S.par`, `S.comb`, `S.veh[id].g` e `S.fin.pg`. O saldo (`S.cash`) pode ficar negativo.
    - Nos arquivos do PR 4: em `js/state.js`, `closeDay()`, `price()`, `worth()`, `runFactories()` e o plantio em `doTile()`; em `js/phone.js`, os botões `ms` e `cb`, a aba Parcerias e o selo do banco.
  - Arquivos novos da 3.0: `js/livre.js` (`Livre`), `js/terras.js` (`TERRAS`, `TERRAB`) e `js/vias.js` (`Vias`, `VIAS`, `PONTE`), carregados depois de `js/raiz.js`. `Terras`, `NP`, `F1` e `FZ0` nascem em `js/world.js`.
  - Nos arquivos do PR 4, com a 3.0:
    - `js/copia.js`: só a função `mapa()`.
    - `js/state.js`: `newState()` passa a ter 12 roças, `unpack()` completa as listas `plots` e `irr` das fazendas antigas, e `offer()` ganhou a trava das roças 9 a 12.
    - `js/phone.js`: a tela Terras e o botão `data-a="terra"`.
    - `js/boot.js`: nada. A abertura e "Começar do zero" continuam iguais.
  - Salvamento da 3.0: nenhuma chave nova no `localStorage`. Campos novos, todos opcionais:
    - `S.terra` (terras compradas) e `S.ponte` (onde a ponte cruza o rio).
    - `S.plots` e `S.irr` com 12 posições. `T`, `C`, `G` e `W` ficam mais longos (576 canteiros).
    - `S.lay.g = 2`: o desenho do chão e das cercas usa uma grade maior, de 121 por 60. Sem esse campo, vale a grade antiga, que é convertida ao abrir.
    - `S.lay.ch`, `ce` e `ru` (ruas) podem ser texto ou lista de textos, para nenhum passar de 4 mil letras.
    - `S.lay.it[id]` com um terceiro número (giro), `S.lay.cor["p_" + id]`, `S.lay.cf` (cerca da rua) e `S.lay.off` (peças guardadas).
    - Uma fazenda salva na 3.0 não abre direito numa versão mais antiga. A nuvem não deve devolver uma cópia nova para um aparelho com o jogo velho.

## Para não atropelar

- Antes de mexer e de novo antes de enviar: `git fetch origin main` e junte o que houver. Nunca force o envio no `main`.
- Não mexa no ramo da outra conta nem refaça o que está listado como dela.
- O PR 4 já entrou no `main`. A proteção do salvamento passa por `js/boot.js`, `js/state.js`, `js/copia.js` e `js/phone.js`. Se mudar neles a abertura, o salvamento, "Começar do zero" ou "Recomeçar com raízes", diga aqui o que mudou.
- Se criar outra chave no `localStorage` ou mudar o formato do salvamento, anote aqui. Fazendas antigas precisam continuar abrindo.

## Como o jogo é feito

- Página estática no GitHub Pages: o que entra no `main` vai ao ar sozinho. Não há compilação.
- Scripts comuns, carregados em ordem por `index.html`. Os nomes do topo dos arquivos são globais: confira se já não existem.
- `css/novo.css` é o último estilo e vale sobre os outros. Ícones precisam existir em `IC`, em `js/icons.js`.
- Cada arquivo em `index.html` leva `?v=` com os 8 primeiros caracteres do SHA-1. Depois de editar, rode na raiz:

```bash
grep -oE '[a-zA-Z0-9_/.-]+\.(js|css)\?v=[0-9a-f]{8}' index.html | sort -u | while read -r l; do f=${l%%\?*}; sed -i "s#$f?v=${l##*=}#$f?v=$(sha1sum "$f" | cut -c1-8)#g" index.html; done
```

## Antes de publicar

- Publique só quando o dono pedir.
- Nota nova no começo de `js/notas.js`, com o número da versão. Confira no `main` se o número está livre.
- Teste começar uma fazenda nova e abrir uma antiga, em celular pequeno, tablet e computador, sem erros no console.

## O plano do dono

- Uma novidade principal por versão.
- Tudo se constrói, com dinheiro e com material. Nada aparece pronto.
- Não ter: energia que acaba, sorteio pago, evento que some em dois dias, castigo para quem ficou fora, minijogo obrigatório, caipira caricato ou folclore como piada.
- Textos em português simples e sem supor o gênero de quem joga.
