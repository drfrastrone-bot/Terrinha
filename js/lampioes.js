'use strict';
// ============================================================
// lampioes.js — por que jogar: o vale foi se apagando, e tudo o que sai da sua fazenda acende uma luz de volta (3.50)
//   O vô Firmino contava as luzes do vale toda noite, da varanda. Eram vinte. Cada uma é um lugar do jogo (roça, forno, cidade, museu, lagoa...) e tem um motivo para ter apagado.
//   Nada do jogo fica de fora: cada meta, cada caminho (caminhos.js) e cada vizinho faz parte de uma luz. A lista das metas passou a seguir as luzes, uma coisa puxando a outra
//   O caminho é sempre o mesmo: fazer o que a luz pede, ir até o lugar, acender com as próprias mãos (lampcena.js) e ver o vale mudar no Caderno da fazenda (vista.js)
// S.lz = { a: { banca: dia em que acendeu }, c: a meta que estava aberta quando a ordem mudou, o: [[quem levou, o quê, quantos]] de ontem, h: o mesmo, de hoje, d: dia de h, v: 1 quando a lista antiga já foi trocada } · S.lzs = a luz que esta pessoa segue (é de cada uma, no jogo a dois)
// S.mf = as metas já feitas, na ordem ('plots:2'). S.mi continua sendo quantas foram. Com ela, a lista pode mudar de ordem sem ninguém perder nada
//   Luz nova: uma linha em LAMP, o lugar dela em Vista.L e a fala em LAMF. Meta nova: uma linha em METAN, o nome dela em ORDEM e, se precisar, um caminho em Lampi.guia
// ============================================================
const TRI0 = MISSIONS.slice(0, FIXAS), midM = m => m.k + ':' + m.n; // as metas de antes da 3.50, na ordem delas: não mude
const METAN = [ // as que faltavam para uma coisa puxar a outra
  { t: 'Viva a primeira história da Dona Cida', who: 'cida', m: 'Sexta-feira era dia de bolo nesta casa. Converse comigo de vez em quando, que eu acho o caderno de receitas. Está em algum armário.', k: 'hist_cida', n: 1, r: 180, x: 45, g: 'vizinho' },
  { t: 'Faça um bolo de cenoura', who: 'cida', m: 'A cenoura é da sua roça, o ovo é da sua galinha e o trigo você já conhece. Só falta o cheiro. Dá para fazer no fogão ou no forno a lenha.', k: 'fez_d:bolo', n: 1, r: 220, x: 55, g: 'casa' },
  { t: 'Viva a primeira história do Seu Osvaldo', who: 'osvaldo', m: 'Agora que o moinho roda, tem farinha no vale de novo. Venha conversar comigo. Tenho uma balança velha e uma receita da minha mãe para mostrar.', k: 'hist_osvaldo', n: 1, r: 320, x: 70, g: 'vizinho' },
  { t: 'Asse um pão com a sua farinha', who: 'osvaldo', m: 'Do seu trigo saiu a farinha, e da farinha vai sair o pão da minha mãe. Guarde um pedaço para mim, por favor.', k: 'fez_d:pao', n: 1, r: 380, x: 80, g: 'casa' },
  { t: 'Construa o Posto de entregas', who: 'osvaldo', m: 'O quadro cuida dos vizinhos. Mas a escola, o mercado e o restaurante compram de caixa cheia! Com um posto na beira da rua, o caminhão volta a parar no vale.', k: 'obz_posto', n: 1, r: 700, x: 90, g: '' },
  { t: 'Entregue 3 pedidos de caminhão', who: 'osvaldo', m: 'Viu como paga bem? O quadro pede aos poucos. O caminhão leva a colheita inteira. Uma fazenda precisa dos dois.', k: 'contract', n: 3, r: 700, x: 110, g: 'app:contratos' },
  { t: 'Registre 5 espécies de peixe', who: 'jacira', m: 'Cada hora tem o seu peixe, e a chuva traz outros. O seu avô anotava todos eles.', k: 'especies', n: 5, r: 1200, x: 170, g: 'rio' },
  { t: 'Leve 8 peças ao museu', who: 'helena', m: 'Já dá para montar uma sala! Peixe, inseto, moeda, caco de louça: tudo conta a história daqui.', k: 'museu', n: 8, r: 2200, x: 220, g: 'museu' },
  { t: 'Abra uma noite no Tempero', who: 'zefa', m: 'Das seis da tarde em diante, a cozinha é sua. Traga da fazenda, escolha os pratos e sirva.', k: 'tp_noite', n: 1, r: 1500, x: 200, g: 'tempero' },
  { t: 'Tome café em 3 casas', who: 'cida', m: 'Cada casa do vale tem uma xícara esperando. Com um coração de amizade, a porta se abre.', k: 'cafes', n: 3, r: 2600, x: 260, g: 'vizinho' },
  { t: 'Tenha 3 pessoas na equipe', who: 'cida', m: 'Lembra dos que foram embora de ônibus? Tem gente querendo voltar. Só falta ter serviço.', k: 'staff', n: 3, r: 3200, x: 270, g: 'app:equipe' },
  { t: 'Veja 3 obras da cidade prontas', who: 'neusa', m: 'Praça bonita com loja fechada não segura ninguém. O prefeito tem uma lista, e a sua fazenda tem o que falta nela.', k: 'cidob', n: 3, r: 5200, x: 340, g: 'app:vale' },
  { t: 'Sirva 15 pessoas no Tempero', who: 'zefa', m: 'Prato quente some da mesa num instante. Quem comeu bem volta, e traz mais um.', k: 'tp_serve', n: 15, r: 2000, x: 240, g: 'tempero' },
  { t: 'Tire 20 ferros da lavra', who: 'jacira', m: 'O ferro mora nas pedras com mancha de ferrugem. É dele que saem o prego, a viga e a ferramenta boa.', k: 'lv_ferro', n: 20, r: 1100, x: 130, g: '' },
  { t: 'Abra a Galeria 3 da lavra', who: 'jacira', m: 'No fim de cada galeria tem uma passagem. Escore com madeira e prego, e desça mais um pouco.', k: 'lv_fundo', n: 3, r: 1800, x: 200, g: '' },
  { t: 'Faça 10 fornadas na forja', who: 'tiao', m: 'O ferro você já sabe trazer. Agora bata enquanto ele está vermelho: metade das obras do vale espera por prego.', k: 'fj_n', n: 10, r: 1200, x: 140, g: '' },
  { t: 'Construa a sua ferraria', who: 'tiao', m: 'Forja emprestada é boa. A da gente é outra conversa.', k: 'fj_casa', n: 1, r: 2400, x: 230, g: '' },
  { t: 'Faça uma ferramenta de ferro', who: 'tiao', m: 'Machado ou picareta, tanto faz. Ferramenta de ferro trabalha por dois e não pede aumento.', k: 'fj_fer', n: 1, r: 2600, x: 240, g: '' },
];
// a ordem de quem termina o começo: pão, bolo, moinho, caminhão, cidade, e só depois o resto. Quem já jogava continua com a meta que estava aberta
const ORDEM = ['plots:2', 'hist_cida:1', 'fez_d:bolo:1', 'facts:1', 'hist_osvaldo:1', 'fez_d:pao:1', 'obz_posto:1', 'contract:1', 'contract:3', 'pratos:1', 'feiras:1', 'cargo:1', 'citySale:80', 'lv_ferro:20', 'fj_n:10', 'cel:1', 'clothes:1', 'sponsors:1', 'wifi:1', 'peixes:3', 'doacoes:3', 'doa:1', 'especies:5', 'irr:1', 'factory:30', 'staff:1', 'lv_fundo:3', 'museu:8', 'aconchego:14', 'tp_noite:1', 'tp_serve:15', 'fj_casa:1', 'fj_fer:1', 'coracoes:10', 'cafes:3', 'plots:4', 'trator:1', 'animals:12', 'filhotes:1', 'facts:2', 'staff:3', 'cidob:3', 'historias:1',
  'sponsors:2', 'crop_morango:300', 'bestDay:25000', 'house:1', 'colheitadeira:1', 'gps:1', 'followers:5000', 'receitas:8', 'facts:4', 'museu:20', 'caminhao:1', 'house:2', 'fregueses:100', 'plots:8', 'bestDay:150000', 'obras:1', 'crop_cana:300', 'fact_engenho:1', 'especies:10', 'animals:20', 'estrelas:25', 'obras:3', 'heli:1', 'fact_chocolateria:1', 'obras:6', 'especies:20', 'museu:48'];
const PULA = ['crop_trigo:10', 'sales:8', 'plant_cenoura:12', 'animals:2', 'conversas:1', 'posts:1']; // o que o começo do zero já ensinou
// p: o que acende a luz · m: o que vem depois, sem pressa · cam: o caminho que continua dali · quem: quem fala dela · ap: por que apagou · mu: o que mudou · l: onde fica o lampião
const _pe = (id, dx, dz) => () => { const f = PECAS[id].f ? PECAS[id].f() : [-2, -2, 2, 2]; return Sitio.pt(id, dx === undefined ? f[2] - 0.3 : dx, dz === undefined ? f[3] - 0.25 : dz); };
const LAMP = [
  { id: 'varanda', nm: 'A sua varanda', quem: 'cida', p: [['mato', 8], ['fer_machado', 1], ['arvores', 2], ['obz_poco', 1], ['roca', 1]], m: ['aconchego:14', 'house:1', 'house:2'], fr: 1, l: () => Sitio.pt('casa', -1.7, 3.3),
    ap: 'O vô Firmino deixou o gancho pronto e a luz apagada, esperando quem viesse morar aqui.', mu: 'É ela que diz ao vale que tem gente na fazenda outra vez.' },
  { id: 'banca', nm: 'A banca da estrada', quem: 'cida', p: [['planta', 10], ['colhe', 10], ['mao', 8], ['obz_banca', 1], ['conversas', 3], ['standSale', 8], ['posts', 1]], l: _pe('banca', 2.4, 0.5),
    ap: 'Sem nada para vender, ninguém mais parava na beira da estrada.', mu: 'Quem passa na estrada voltou a parar, comprar e puxar conversa.' },
  { id: 'celeiro', nm: 'O celeiro', quem: 'tiao', p: [['obz_quadro', 1], ['bilhetes', 2], ['ferroc', 8], ['fj_prego', 40], ['obz_celeiro', 1]], l: _pe('celeiro', 3.2, 2.5),
    ap: 'Celeiro vazio não precisa de luz. Depois daquela geada, este ficou vazio.', mu: 'O ferro saiu da lavra, virou prego na forja, e o prego segura este telhado.' },
  { id: 'forno', nm: 'O forno', quem: 'cida', p: [['outra', 12], ['obz_c_galinha', 1], ['animals', 2], ['obz_forno', 1], ['fez_d:paozinho', 3]], l: _pe('forno', 1.8, 1.7),
    ap: 'Faltou trigo, e a Dona Cida parou de fazer pão. Pão para uma pessoa só não tem graça.', mu: 'Às três da tarde, o cheiro chega até a ponte.' },
  { id: 'moinho', nm: 'O moinho', quem: 'osvaldo', p: [['plots', 2], ['hist_cida', 1], ['fez_d:bolo', 1], ['facts', 1], ['hist_osvaldo', 1], ['fez_d:pao', 1]], l: _pe('moinho', 1.6, 2),
    ap: 'Sem trigo, as pás pararam. O Seu Osvaldo passou a buscar farinha do outro lado da serra.', mu: 'Do seu trigo sai a farinha, e da farinha, o pão da mãe do Seu Osvaldo.' },
  { id: 'posto', nm: 'A parada dos caminhões', quem: 'osvaldo', p: [['obz_posto', 1], ['contract', 3]], l: _pe('posto', 3.1, 1.4),
    ap: 'Fazia anos que nenhum caminhão parava deste lado da ponte.', mu: 'A escola, o mercado e o restaurante voltaram a comprar no vale.' },
  { id: 'oficina', nm: 'O pátio do Tião', quem: 'tiao', p: [['cargo', 1], ['citySale', 80]], m: ['caminhao:1', 'heli:1'], fx: 1, l: () => [103.4, 12.1],
    ap: 'Oficina sem carro é só um galpão com eco.', mu: 'A sua carga atravessa a ponte todo dia, e o Tião tem serviço.' },
  { id: 'lojas', nm: 'A rua das lojas', quem: 'lia', p: [['cel', 1], ['clothes', 1], ['sponsors', 1], ['wifi', 1]], m: ['sponsors:2', 'followers:5000'], fx: 1, l: () => [CID + 67.8, 13.7],
    ap: 'Loja também precisa de quem entre. A Lia já tinha olhado para as malas mais de uma vez.', mu: 'Tem freguês na porta, vitrine nova, e as malas viraram enfeite.' },
  { id: 'lago', nm: 'A beira do lago', quem: 'jacira', p: [['peixes', 3], ['especies', 5]], m: ['especies:10', 'especies:20'], fx: 1, cz: 0.4, p0: [-0.95, 0.8], a0: [-2.2, 0.5, 1.2], l: () => [-12.3, 26.2],
    ap: 'O vô Firmino pescava de lampião. Depois dele, ninguém mais acendeu.', mu: 'De noite, dá para ver a luz tremendo na água.' },
  { id: 'museu', nm: 'O museu', quem: 'helena', p: [['doacoes', 3], ['museu', 8]], m: ['museu:20', 'museu:48'], fx: 1, l: () => [CID + 109.6, 13.6],
    ap: 'Três peças e uma goteira. Não havia por que ficar aberto depois das cinco.', mu: 'As crianças vêm aos sábados, e a luz só apaga quando a última sai.' },
  { id: 'praca', nm: 'A praça', quem: 'neusa', p: [['feiras', 1], ['doa', 1], ['cidob', 3]], m: ['fregueses:100', 'obras:1', 'obras:3', 'obras:6'], fx: 1, p0: [0.7, 1.35], a0: [-1.05, 1.15, 1], l: () => [CID + 72.9, 17.3],
    ap: 'Sem feira, ninguém tinha motivo para atravessar a praça de noite.', mu: 'Tem feira, banco ocupado e conversa até tarde.' },
  { id: 'parada', nm: 'O ponto de ônibus', quem: 'cida', p: [['staff', 3]], l: _pe('ponto', -2.3, -0.6),
    ap: 'Quem trabalhava aqui foi pegando o ônibus, um por um.', mu: 'Três pessoas desceram do ônibus com a mala na mão, e ficaram.' },
  { id: 'tempero', nm: 'O Tempero da Serra', quem: 'zefa', p: [['pratos', 1], ['tp_noite', 1], ['tp_serve', 15]], m: ['receitas:8'], cam: 'tempero', fx: 1, l: () => [CID + 62.2, 13.7],
    ap: 'Cozinhar para cadeira vazia dá um aperto. A Dona Zefa passou a fechar cedo.', mu: 'De noite, a janela fica acesa e a rua inteira sente fome.' },
  { id: 'lavra', nm: 'A boca da lavra', quem: 'jacira', p: [['lv_ferro', 20], ['lv_fundo', 3]], cam: 'lavra', fx: 1, l: () => [70.7, -3.4 + GZ],
    ap: 'A última turma subiu faz muito tempo, e ninguém mais teve coragem de descer.', mu: 'Agora tem gente descendo, e o ferro do vale voltou a ser daqui.' },
  { id: 'forja', nm: 'A ferraria', quem: 'tiao', p: [['fj_n', 10], ['fj_casa', 1], ['fj_fer', 1]], cam: 'ferraria', l: () => Forja.tem() ? _pe('forja', 1.8, 1.8)() : [69.2, -38.6],
    ap: 'Forja fria não faz prego, e sem prego nada fica em pé.', mu: 'O vale acerta o passo pelo som da sua bigorna.' },
  { id: 'janelas', nm: 'As janelas dos vizinhos', quem: 'cida', p: [['coracoes', 10], ['cafes', 3], ['historias', 1]], cam: 'casas', fx: 1, l: () => [187.6, 38.9],
    ap: 'Cada casa fechada era uma janela a menos.', mu: 'Em cada uma delas tem uma xícara que já é sua.' },
  { id: 'curral', nm: 'O curral', quem: 'cida', p: [['animals', 12], ['filhotes', 1]], m: ['animals:20'], l: () => { const k = ['pasto', 'c_galinha', 'c_vaca', 'c_pato', 'c_ovelha', 'c_porco', 'c_cabra', 'c_avestruz'].find(q => q === 'pasto' ? !Cur.algum() && Cur.velho() : Cur.tem(q.slice(2))) || 'pasto', f = PECAS[k].f(); return Sitio.pt(k, f[2] + 0.4, f[3] + 0.4); },
    ap: 'Sem bicho para tratar, não tinha por que levantar antes do sol.', mu: 'Tem filhote correndo, e alguém acorda cedo por causa dele.' },
  { id: 'campo', nm: 'O fundo da roça', quem: 'tiao', p: [['irr', 1], ['plots', 4], ['trator', 1]], m: ['crop_morango:300', 'bestDay:25000', 'colheitadeira:1', 'gps:1', 'plots:8', 'bestDay:150000', 'crop_cana:300', 'estrelas:25'], l: () => { let k = 0; for (let i = 0; i < NP; i++) if (S.plots[i]) k = i; return Sitio.pt('p' + k, 8.6, 2.6); },
    ap: 'Depois da segunda cerca era só mato, e no mato ninguém anda de noite.', mu: 'Tem roça até onde a vista alcança, e o trator sabe o caminho.' },
  { id: 'fabricas', nm: 'As chaminés', quem: 'osvaldo', p: [['factory', 30], ['facts', 2]], m: ['facts:4', 'fact_engenho:1', 'fact_chocolateria:1'], l: () => { const k = Object.keys(S.fact).find(q => q !== 'moinho') || 'moinho', f = PECAS[k].f(); return Sitio.pt(k, (f[2] || 2.4) + 0.2, (f[3] || 2.2) - 0.2); },
    ap: 'O que saía daqui ia embora na saca e voltava caro, na lata, com o nome de outro lugar.', mu: 'Agora o rótulo diz de onde vem: daqui.' },
  { id: 'serra', nm: 'A curva da serra', quem: 'vo', p: [['luzes', 19]], fx: 1, l: () => Lampi.lugar('varanda'),
    ap: 'É a curva de onde se vê o vale inteiro. Só faz sentido acender quando houver o que ver.', mu: 'Quem chega de ônibus agora vê o vale inteiro aceso.' },
];
const min1 = s => s[0].toLowerCase() + s.slice(1), LAMPB = Object.create(null); for (const q of LAMP) LAMPB[q.id] = q;
const LTXT = { luzes: n => `Acenda as outras ${n} luzes` };
const LCAM = { tp_noite: ['tempero', 0], tp_serve: ['tempero', 1], lv_ferro: ['lavra', 2], lv_fundo: ['lavra', 3], fj_n: ['ferraria', 0], fj_casa: ['ferraria', 1], fj_fer: ['ferraria', 2] }; // passos que já eram de um caminho: valor e guia vêm de lá
const Lampi = {
  s: null, sm: '', T: 0, pop: 0,
  d: () => S.lz || (S.lz = { a: {} }), on: id => !!(S && S.lz && S.lz.a && S.lz.a[id]), n() { return S && S.lz && S.lz.a ? LAMP.filter(q => this.on(q.id)).length : 0; }, viu() { return this.on('varanda'); },
  // ---------- quanto já foi feito de cada passo: sempre lido do que o jogo já conta ----------
  val(k) {
    if (k === 'luzes') return LAMP.filter(q => q.id !== 'serra' && this.on(q.id)).length; const c = LCAM[k]; if (c) return Caminho.val(CAMH[c[0]].e[c[1]]); if (k.startsWith('hist_')) { const v = S.vz && S.vz[k.slice(5)]; return v && v.h || 0; } if (k === 'cafes') return Object.keys(S.lar && S.lar.c || {}).length; if (k === 'cidob') return S.cid ? Object.keys(S.cid.f || {}).length : 12;
    if (k === 'fez_d:bolo' || k === 'fez_d:pao') return Math.max(S.st[k] || 0, (S.rc || {})[k.slice(6)] || 0); if (!S.obz && k === 'obz_quadro') return Quadro.tem() ? 1 : 0; if (!S.obz && k === 'obz_forno') return Prod.tem('forno') ? 1 : 0; if (!S.obz && (k.startsWith('obz_') || /^(mato|fer_machado|arvores|roca|mao|standSale|ferroc|fj_prego)$/.test(k))) return 99; return undefined; // quem já jogava antes do começo do zero
  },
  vale(k) { return Math.floor(missionVal(k)) || 0; },
  // passo de luz já acesa continua feito, mesmo que a pessoa venda o bicho depois
  feito(q, i) { const [k, n] = q.p[i], id = k + ':' + n; if (!this.on(q.id) && Comeco.falta(id)) return this.vale(k) >= n; return this.on(q.id) || this.vale(k) >= n || (this.zm(k) < 0 && !!S.obz && this.zm(k) < S.mi) || !!(S.mf && S.mf.includes(this.ERA[id] || id) && !this.NOVA.has(id)); }, ERA: { 'planta:10': 'plant_trigo:10', 'colhe:10': 'crop_trigo:10', 'outra:12': 'plant_cenoura:12' }, // o nome que estas tinham até a 3.62
  NOVA: new Set(METAN.map(midM).filter(id => id !== 'staff:3')), // quem já tinha acabado as metas antigas recebe estas como feitas na lista, mas a luz só conta o que aconteceu de verdade
  zm: k => { const i = ZM.findIndex(m => m.k === k); return i < 0 ? 0 : i - ZM.length; },
  falta(q) { return q.p.findIndex((_, i) => !this.feito(q, i)); },
  // as que já podem ser acesas. pronta() é a que a ajuda aponta: a que a pessoa escolheu no caderno, ou a primeira
  pL: [], prontas() { if (!S || !S.made || Visita.on) return []; const t = performance.now(); if (this.pt > t && this.ps === S) return this.pL.some(id => this.on(id)) ? this.pL = this.pL.filter(id => !this.on(id)) : this.pL; this.pt = t + 900; this.ps = S; const n = this.n(), v = this.viu(); return this.pL = LAMP.filter(q => !this.on(q.id) && (q.id === 'varanda' || v) && (q.id !== 'serra' || n === 19) && this.falta(q) < 0).map(q => q.id); },
  pronta() { const L = this.prontas().filter(id => !Comeco.deixou(id)); return L.includes(this.pref) ? this.pref : L[0] || ''; }, perto() { let b = '', bd = 1e9; for (const id of this.prontas()) { const p = this.lugar(id), d = dist(P.x, P.z, p[0], p[1]); if (d < bd) { bd = d; b = id; } } return b; },
  // ---------- a lista das metas na ordem de agora ----------
  M: null, meta1(id) { if (!this.M) { this.M = {}; for (const m of [...TRI0, ...METAN]) this.M[midM(m)] = m; } return this.M[id]; },
  velha() { const L = TRI0.map(midM), a = L.indexOf('staff:1'), b = L.indexOf('feiras:1'); if (S.eqv === 0 && a < b) [L[a], L[b]] = [L[b], L[a]]; return L; },
  passa() { // uma vez por fazenda: o que já foi feito vira uma lista de nomes, e a meta aberta continua na frente
    const n = S.mi, L = this.velha(), N = METAN.map(midM), D = this.d(); if (n < 0) return;
    if (D.v) { // já tinha passado e a lista se perdeu no caminho (cópia com defeito): refaz pelo que a fazenda mostra, sem mexer na conta
      const T = [...PULA, ...ORDEM], F = T.filter(id => { const m = this.meta1(id); return this.vale(m.k) >= m.n; }); S.mf = F.concat(T.filter(id => !F.includes(id))).slice(0, Math.min(n, T.length)); return;
    } D.v = 1; if (S.obz && n <= PULA.length && !(S.bal < 4)) { S.mf = PULA.slice(); if (n < PULA.length) S.mi = PULA.length; return; }
    if (n >= L.length) { S.mf = [...L, ...N]; S.mi = n + N.length; if (S.mb) S.mb[0] += N.length; return; } S.mf = L.slice(0, n); D.c = L[n]; for (const id of N) { const m = this.meta1(id); if (this.vale(m.k) >= m.n) { S.mf.push(id); S.mi++; } } // o que a pessoa já faz faz tempo não volta como tarefa
  },
  lista() { const F = S.mf || PULA, c = S.lz && S.lz.c, R = (c && !F.includes(c) ? [c] : []).concat(ORDEM.filter(id => id !== c && !F.includes(id))); return F.concat(R.filter(id => !F.includes(id))); },
  arruma() { // chamada por trilha(): barata quando nada mudou
    if (!S || !S.st || Visita.on && !S.mf || S.bal !== 4) return; if (S.mf && S.mi < 0) { delete S.mf; if (S.lz) { delete S.lz.c; delete S.lz.v; } } if (!Duo.socio() && !S.mf && S.mi >= 0) this.passa(); if (!Duo.socio() && S.mf && S.mf.length > Math.min(S.mi, FIXAS)) S.mf = S.mf.slice(0, Math.max(0, Math.min(S.mi, FIXAS))); if (!Duo.socio() && S.mf) while (S.mf.length < Math.min(S.mi, FIXAS)) { const m = MISSIONS[S.mf.length]; if (!m || m.des) break; const id = midM(m); if (S.mf.includes(id)) break; S.mf.push(id); }
    const k = this.marca(); if (this.s === S && this.sm === k) { this.adianta(); return; } this.s = S; this.sm = k; const L = this.lista().map(id => this.meta1(id)).filter(Boolean); MISSIONS.length = 0; MISSIONS.push(...L); Zero.textos(); this.adianta();
  },
  // ---------- a meta da vez precisa dar para fazer: o que ainda está trancado espera, e a próxima vem para a frente ----------
  LVM: { 'cargo:1': 4, 'feiras:1': 4, 'peixes:3': 3, 'especies:5': 4, 'especies:10': 6, 'doacoes:3': 5, 'museu:8': 5, 'museu:20': 8, 'doa:1': 5, 'cidob:3': 6, 'cel:1': 2, 'clothes:1': 5, 'sponsors:1': 5, 'sponsors:2': 7, 'wifi:1': 3, 'irr:1': 7, 'factory:30': 5, 'animals:12': 5, 'filhotes:1': 5, 'animals:20': 8, 'pratos:1': 2, 'gps:1': 9, 'house:1': 6, 'house:2': 11, 'aconchego:14': 3, 'receitas:8': 8, 'followers:5000': 8, 'tp_noite:1': 8, 'tp_serve:15': 8, 'fj_casa:1': 9, 'fj_fer:1': 9, 'lv_fundo:3': 6, 'fez_d:bolo:1': 3, 'fez_d:pao:1': 5, 'hist_osvaldo:1': 5, 'estrelas:25': 8 },
  nivel(m) {
    const k = m.k, n = m.n, id = midM(m), t = this.LVM[id]; if (t) return t; if (k.startsWith('obz_')) return (OBZB[k.slice(4)] || { lv: 1 }).lv; if (k === 'facts') return FACT.map(f => f.lv).sort((a, b) => a - b)[n - 1] || 1; if (k.startsWith('fact_')) return FACT.find(f => f.id === k.slice(5)).lv; if (k.startsWith('crop_')) return CROP[k.slice(5)].lv; if (VEH_BY[k]) return Degrau.lvV(VEH_BY[k]);
    if (k === 'staff') { const L = []; for (const s of STAFF) L.push(...s.vg); return L.sort((a, b) => a - b)[n - 1] || 1; } if (k === 'plots') return [1, 2, 4, 6, 8, 10, 13, 16][n - 1] || 1; if (k === 'obras') return OBRAS.map(o => o.lv).sort((a, b) => a - b)[n - 1] || 1; return 1;
  },
  cabe(m) { if (this.vale(m.k) >= m.n) return true; if (this.nivel(m) > S.lv) return false; const q = LAMPB[this.de(m)]; if (!q || this.on(q.id)) return true; const i = q.p.findIndex(([k, n]) => k === m.k && n >= m.n); for (let j = 0; j < i; j++) if (q.p[j][0] !== m.k && !this.feito(q, j) && this.PUXA[q.id]) return false; return true; },
  PUXA: { moinho: 1, posto: 1, lavra: 1, forja: 1, tempero: 1 }, // luzes em que um passo só faz sentido depois do outro
  adianta() {
    if (!S.mf || S.mi < 0 || S.mi >= FIXAS || Duo.socio() || Visita.on) return; const m = MISSIONS[S.mi]; if (!m || m.des || this.cabe(m) || S.lz && S.lz.c === midM(m) && this.nivel(m) <= S.lv) return; /* a que já estava aberta só sai da vez se estiver trancada */ for (let j = S.mi + 1; j < FIXAS && j < MISSIONS.length; j++) { const q = MISSIONS[j]; if (q.des || !this.cabe(q)) continue; MISSIONS.splice(j, 1); MISSIONS.splice(S.mi, 0, q); this.d().c = midM(q); this.sm = this.marca(); return; }
  },
  marca() { return S.mf ? S.mf.length + '|' + S.mf[S.mf.length - 1] + '|' + (S.lz && S.lz.c || '') : 'c'; },
  // meta cumprida fora da vez: vem para a frente e é paga na hora (comeco.js diz quais)
  traz() { Comeco.traz(); },
  // ---------- a luz de agora ----------
  // de quem é a meta aberta: é assim que a placa e o caderno dizem para que ela serve
  de(m) { if (!m) return ''; if (m.lz) return m.lz; if (m.cam) { const q = LAMP.find(q => q.cam === m.cam); return q ? q.id : ''; } if (m.ens) return { quadro: 'celeiro', forno: 'forno', cisterna: 'campo', rotulo: 'banca', tear: 'fabricas', radio: 'praca', chale: 'parada', escola: 'museu', sitio: 'serra', vinteum: 'serra' }[m.ens] || ''; const id = midM(m), q = LAMP.find(q => q.p.some(([k, n]) => k + ':' + n === id)) || LAMP.find(q => q.p.some(([k, n]) => k === m.k && n >= m.n)) || LAMP.find(q => (q.m || []).includes(id)); return q ? q.id : ''; },
  passoM(q, i) { const [k, n] = q.p[i], m = Comeco.falta(k + ':' + n) && ZMB[k + ':' + n] || this.meta1(k + ':' + n) || ZM.find(z => z.k === k && z.n === n), c = LCAM[k]; if (m) return m; if (c) { const e = CAMH[c[0]].e[c[1]]; return { t: LTXT[k](n), m: e.m, who: q.quem, k, n, r: 0, x: 0, g: '', lc: c }; } return { t: LTXT[k] ? LTXT[k](n) : k, m: q.ap, who: q.quem, k, n, r: 0, x: 0, g: '' }; },
  seg() { const q = LAMPB[S && S.lzs]; if (!q || Visita.on || this.on(q.id) || S.mi < 0) return null; const i = this.falta(q); return i < 0 ? null : Object.assign({}, this.passoM(q, i), { lz: q.id }); },
  meta() {
    const id = this.pronta(); if (id) { const q = LAMPB[id]; return { t: id === 'varanda' ? 'Acenda a luz da sua varanda' : 'Acenda: ' + min1(q.nm), m: q.ap, who: q.quem, k: 'lz:' + id, n: 1, r: this.premio(), x: 40, g: '', lz: id, ac: 1 }; } return this.seg();
  },
  premio() { return Math.round(60 * Math.pow(1.32, this.n())); },
  segue(id) { const q = LAMPB[id]; delete S.cms; if (S.ens) delete S.ens.s; if (!q || this.on(id) || id === 'serra') delete S.lzs; else S.lzs = id; Guia.on = -1; this.pt = 0; saveLocal(); if (q) Guia.ir(); },
  larga() { delete S.lzs; Guia.on = -1; saveLocal(); },
lc: {}, // onde cada lampião ficou. Zera quando alguma coisa da fazenda muda de lugar
  lugar(id) { if (this.lS !== S) { this.lS = S; this.lc = {}; } if (this.lc[id]) return this.lc[id]; let p = null; try { p = LAMPB[id].l(); } catch (e) { } if (!p || !Number.isFinite(p[0])) p = Sitio.pt('casa', 0, 4); return this.lc[id] = LAMPB[id].fx ? p : this.acha(p[0], p[1], LAMPB[id].fr); },
  // o chão livre mais perto: cabe o lampião, cabe quem acende e quem conversa, e nada alto fica na frente
  acha(x0, z0, fr) { // fr: só da frente para fora, nunca embaixo do telhado
    const L = []; for (const q of POI) if (q.id !== 'lampi') try { if (!q.on || q.on()) L.push([q.x, q.z]); } catch (e) { }
    const cabe = (x, z) => { for (const [dx, dz] of [[0, 0], [0.4, 0], [-0.9, 1], [0.3, 0.5], [0.9, 1.3], [-1.2, 1.4], [0, 1.4]]) if (blocked(x + dx, z + dz, 0.28) || tileAt(x + dx, z + dz) >= 0 || isWater(x + dx, z + dz) || Cur.em(x + dx, z + dz)) return false; for (const q of L) if (Math.hypot(q[0] - x, q[1] - z - 0.7) < (fr ? 1.4 : 1.75)) return false; for (const dx of [-1.1, 0, 1]) { if (Vinda.copa(x + dx, z + 0.6, 2.2)) return false; for (let k = 1.4; k <= 4.6; k += 0.6) if (blocked(x + dx, z + k, 0.12) || k < 3.4 && tileAt(x + dx, z + k) >= 0) return false; } return true; }; // sem olhar veículo parado: o lampião não pode mudar de lugar por causa dele
    const pa = !Zero.off('pasto') && PECAS.pasto.f(), A = pa && Sitio.pt('pasto', pa[0], pa[1]), B = pa && Sitio.pt('pasto', pa[2], pa[3]), dentro = (x, z) => pa && x > Math.min(A[0], B[0]) - 0.4 && x < Math.max(A[0], B[0]) + 0.4 && z > Math.min(A[1], B[1]) - 0.9 && z < Math.max(A[1], B[1]) + 0.3;
    let b = null, bd = 1e9; for (let i = -9; i <= 9; i++) for (let j = fr ? 0 : -7; j <= 9; j++) { const x = x0 + i * 0.7, z = z0 + j * 0.6, d = Math.hypot(x - x0, (z - z0) * 1.15); if (d < bd && !dentro(x, z) && cabe(x, z)) { bd = d; b = [x, z]; } } return b || [x0, z0];
  },
  guia(m) {
    const T = Guia.toque(); if (m.ac) { const id = m.lz, [x, z] = this.lugar(id); if (mode === 'phone') return { el: '#ph [data-a=close]', t: 'Feche o celular.' }; return Guia.fora(() => Ctx.k === 'poi' && Ctx.o && Ctx.o.id === 'lampi' ? { el: '#b-act', t: T + ' Acender.' } : { w: [x, z + 0.5], t: id === 'serra' ? 'Tem alguém esperando você na varanda.' : `O lampião está no lugar. Vá acender: ${min1(LAMPB[id].nm)}.` }); }
    return this.leva(m, T);
  },
  // para onde ir em cada passo que ainda não tinha caminho. undefined: o guia de sempre já sabe
  leva(m, T) {
    { const g = Comeco.leva(m, T); if (g !== undefined) return g; } const k = m.k, c = LCAM[k]; if (c) { const e = CAMH[c[0]].e[c[1]]; return Caminho.guia({ e: Object.assign({}, e, e.fj === 'fer' ? { fj: Caminho.ferr() } : null) }, T); } if (k === 'cafes') return Caminho.gCafe({ cafe: 3 }, T); if (k === 'cidob') return Pref.guia(T, true);
    if (k.startsWith('hist_')) { const id = k.slice(5), v = Viz.d(id), nm = VIZ[id].nm; if (Cap.vale(id)) return Guia.vizinho(q => q === id, T); if (v.c === S.day) return Guia.campo(null, `Você já conversou com ${id === 'cida' ? 'a ' : 'o '}${nm} hoje. Amanhã tem mais.`); const g = Guia.vizinho(q => q === id, T); return g && g.w && Viz.cor(id) < 1 ? Object.assign(g, { t: g.t + ' Um presente ajuda.' }) : g; }
    if (k === 'fez_d:bolo' || k === 'fez_d:pao') { const id = k.slice(6), r = RECB[id]; if (!Coz.sabe(r)) return Guia.campo(null, S.lv < r.lv ? `Esta receita libera no nível ${r.lv}.` : `${VIZ[r.de[0]].nm} ainda não ensinou esta receita.`); const p = Quadro.passoDe('d:' + id); return p || Guia.fora(() => Guia.poi('casa', 'Vá até a sua casa. O fogão está esperando.', T + ' Entrar.')); }
    if (k === 'obz_posto') return Zero.guia(this.meta1('obz_posto:1'), 'obz_posto', T); return undefined;
  },
  // ---------- acender ----------
  vai(id) { if (mode !== 'play' || !id) return; if (id === 'varanda') { Ensina.foi = null; Cap.abre('cida', 'luzes', 0); } else Cap.abre(LAMPB[id].quem, 'lz_' + id, 0); },
  acende(id) { const D = this.d(), r = this.premio(); if (D.a[id]) return; D.a[id] = S.day || 1; if (S.lzs === id) delete S.lzs; this.pt = 0; cash(r, 'metas', { w: 'Luz acesa', x: LAMPB[id].nm }); addXp(40 + this.n() * 12); Memoria.tira('lz_' + id); this.ult = [id, r]; this.nn = this.n(); },
  // de quem já jogava: o que está pronto acende junto, na primeira noite na varanda
  jaFeitas() { return LAMP.filter(q => q.id !== 'varanda' && q.id !== 'serra' && !this.on(q.id) && this.falta(q) < 0).map(q => q.id); },
  // ---------- vale aceso, estrada cheia: cada luz traz um pouco mais de gente à banca ----------
  povo() { return 1 + this.n() * 0.005; },
  // ---------- de ontem: para onde foi o que saiu da fazenda ----------
  saiu(q, K) { if (!S.lz) return; const D = S.lz; if (D.d !== S.day) { D.o = D.d === S.day - 1 ? D.h : undefined; if (!D.o) delete D.o; D.h = []; D.d = S.day; } for (const k in K) { const e = D.h.find(e => e[0] === q && e[1] === k); if (e) e[2] += K[k]; else if (D.h.length < 14) D.h.push([q, k, K[k]]); } },
  vira() { const D = S.lz; if (!D || D.d === undefined || D.d === S.day) return; D.o = D.d === S.day - 1 && D.h && D.h.length ? D.h : undefined; if (!D.o) delete D.o; D.h = []; D.d = S.day; },
  nomeQ(q) { return q === 'tempero' ? 'o Tempero da Serra' : VIZ[q] ? (/^(cida|lia|bia|neusa|jacira|helena)$/.test(q) ? 'a ' : 'o ') + VIZ[q].nm : CLI[q] ? (/^(padaria|escola|pousada|sorveteria|boutique)$/.test(q) ? 'a ' : 'o ') + CLI[q].nm : ''; },
  // uma frase só, a que mais liga uma coisa à outra: do canteiro até a mesa de alguém
  ontem() {
    const D = S.lz, L = D && D.o; if (!L || !L.length) return ''; const pt = k => k[0] === 'd' && k[1] === ':' ? 3 : PRODI[k] ? 2 : 1, [q, k] = L.slice().sort((a, b) => pt(b[1]) - pt(a[1]))[0], de = s => s.replace(/^o /, 'do ').replace(/^a /, 'da '), quem = this.nomeQ(q); if (!quem) return '';
    if (k.startsWith('d:')) { const r = RECB[k.slice(2)], I = Object.keys(r.i), nm = min1(r.nm); if (r.i.peixe) return `Você pescou, a cozinha caprichou, e saiu ${nm}. Foi parar na mesa ${de(quem)}.`; const a = I.find(i => PRODI[i]) || I[0], b = PRODI[a] && Object.keys(PRODI[a][0])[0]; return `${b && ITEMS[b] ? `O ${b === 'leite' || !CROP[b] ? '' : 'seu '}${min1(ITEMS[b].nm)} virou ${min1(ITEMS[a].nm)}, e daí saiu ${nm}.` : `${CROP[a] ? 'Da roça' : 'Do curral'} saiu ${min1(ITEMS[a].nm)}, e da cozinha, ${nm}.`} Foi parar na mesa ${de(quem)}.`; }
    const o = new Set(L.map(e => e[0])).size; return `Ontem saiu ${min1(ITEMS[k].nm)} daqui para ${quem}. ${o > 1 ? `A sua fazenda chegou a ${o} casas do vale.` : 'Tem mesa cheia por sua causa.'}`;
  },
  // ---------- salvamento ----------
  limpa(o) { if (!o || typeof o !== 'object' || Array.isArray(o)) return undefined; const r = { a: {} }, n = (v, a, b) => Math.max(a, Math.min(b, Math.floor(v))), li = L => Array.isArray(L) ? L.filter(e => Array.isArray(e) && e.length === 3 && (e[0] === 'tempero' || VIZ[e[0]] || CLI[e[0]]) && (ITEMS[e[1]] || RECB[String(e[1]).slice(2)] && String(e[1]).startsWith('d:')) && Number.isFinite(e[2])).slice(0, 14).map(e => [e[0], e[1], n(e[2], 1, 1e6)]) : null; for (const q of LAMP) if (o.a && Number.isFinite(o.a[q.id])) r.a[q.id] = n(o.a[q.id], 1, 1e6); if (o.v) r.v = 1; if (typeof o.c === 'string' && this.meta1(o.c)) r.c = o.c; if (Number.isFinite(o.d)) { r.d = n(o.d, 0, 1e6); r.h = li(o.h) || []; } const q = li(o.o); if (q && q.length) r.o = q; return r; },
  poda(o) { if (o.lz !== undefined) { const q = this.limpa(o.lz); if (q) o.lz = q; else delete o.lz; } if (o.lzs !== undefined && !LAMPB[o.lzs]) delete o.lzs; if (o.mf !== undefined) { const q = Array.isArray(o.mf) ? [...new Set(o.mf.filter(id => typeof id === 'string' && this.meta1(id)))] : null; if (q && o.mi >= 0 && q.length === Math.min(o.mi, FIXAS)) o.mf = q; else delete o.mf; } },
  torta(o) { const c = q => JSON.stringify(Object.keys(q).sort().map(k => [k, q[k] && typeof q[k] === 'object' && !Array.isArray(q[k]) ? Object.keys(q[k]).sort().map(i => [i, q[k][i]]) : q[k]])); if (o.lz !== undefined) { const q = this.limpa(o.lz); if (!q || c(q) !== c(o.lz)) return true; } return o.mf !== undefined && !(Array.isArray(o.mf) && o.mf.every(id => this.meta1(id)) && new Set(o.mf).size === o.mf.length && o.mi >= 0 && o.mf.length === Math.min(o.mi, FIXAS)); },
};
FIXAS = TRI0.length + METAN.length;
