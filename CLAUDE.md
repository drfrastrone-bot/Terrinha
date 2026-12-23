# Terrinha: recados entre conversas

Duas contas do Claude trabalham neste jogo e não se falam direto. Este arquivo é o ponto de encontro.
**Leia ao começar. Ao publicar ou deixar algo pela metade, atualize "Agora" e envie junto.**
O que o dono do jogo pedir na conversa vale mais do que está escrito aqui. O arquivo é público: nada pessoal, nenhuma senha.

## Agora (23/12/2026)

- **No ar:** 2.9.1, "Obras sem sobras".
- **Conta A**, em espera até o dono avisar: "Fazenda protegida", no PR 4, ramo `claude/vibrant-cray-78em7c`.
  - Traz: salvar na nuvem (Firestore), link da fazenda, cópias da semana, ícone na tela de início e abertura sem internet.
  - Arquivos novos: `js/nuvem.js`, `js/instala.js`, `sw.js`, `manifest.webmanifest`, `firestore.rules`, `icones/`.
  - Falta o ID do projeto do Firebase. Sem ele a nuvem não liga, então não publicar antes.
  - Vai entrar com o próximo número livre. Quem junta com o `main` é a Conta A.
- **Conta B**, publicando no `main`: última foi a 2.9.1.
  - Fazendo agora: **3.0, fazenda totalmente personalizável**, a pedido do dono. Peças da frente soltas (porteira, posto, pátio, placas, pracinha, rancho, ponto), girar construções, cor de telhado e de parede em tudo.
  - Reservado: o número **3.0**. A "Fazenda protegida" entra com o próximo.
  - Arquivo novo: `js/livre.js` (nome global `Livre`), carregado depois de `js/raiz.js`.
  - Mexendo em: `sitio.js`, `obra.js`, `zero.js`, `frente.js`, `patio.js`, `rancho.js`, `world.js`, `game.js`, `automatico.js`, `manha.js`, `life.js`, `entrega.js`, `festa.js`, `visita.js`, `volta.js`, `vizinhos.js`, `guia.js`, `luzes.js`, `colecoes.js`, `dentro.js`, `raiz.js`, `ui.js`, `notas.js`, `index.html` e o fim de `css/novo.css`.
  - Nos arquivos do PR 4: em `js/copia.js`, só a função `mapa()`. Nada em `boot.js`, `state.js` ou `phone.js`. A abertura, o salvamento e "Começar do zero" continuam iguais.
  - Salvamento: nenhuma chave nova no `localStorage`. Dentro de `S.lay`, só campos opcionais: `it[id]` ganha um terceiro número (giro, de 0 a 3), `cor` ganha chaves `p_<id>` (cor da segunda parte) e `cf` guarda o tipo de cerca da frente. As fazendas antigas abrem sem mudança.

## Para não atropelar

- Antes de mexer e de novo antes de enviar: `git fetch origin main` e junte o que houver. Nunca force o envio no `main`.
- Não mexa no ramo da outra conta nem refaça o que está listado como dela.
- O PR 4 também muda `js/boot.js`, `js/state.js`, `js/copia.js` e `js/phone.js`. Se mudar neles a abertura, o salvamento, "Começar do zero" ou "Recomeçar com raízes", diga aqui o que mudou.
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
- Não ter: energia que acaba, sorteio pago, evento que some em dois dias, castigo para quem ficou fora, minijogo obrigatório, caipira caricato ou folclore como piada.
- Textos em português simples e sem supor o gênero de quem joga.
- Próxima ideia grande, ainda sem conta definida: Noite no Tempero. Anote em "Agora" antes de começar.
