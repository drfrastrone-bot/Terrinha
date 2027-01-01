'use strict';
// ============================================================
// caminhos.js — quatro caminhos ao lado das metas de sempre: Casas, Lavra, Ferraria e Tempero. Cada um tem oito etapas e um vizinho que acompanha
//   Ninguém é obrigado: as metas principais continuam valendo, e a pessoa segue um caminho quando quiser. Seguindo ou não, o que ela faz conta
//   Quatro etapas de cada caminho dão uma peça que não se compra (campecas.js). Ela vem pela van, como tudo
// S.cmh = { casas: 3, ... }: quantas etapas já foram pagas em cada caminho começado. Não tem a chave = ainda não começou. É da fazenda, vale para as duas pessoas
// S.cms = 'lavra': o caminho que esta pessoa segue agora. Sem ele, a placa e o guia mostram a meta principal · S.seen.cam: dia do último convite · S.seen.cam_<id>: já convidou
//   Etapa nova: uma linha em e, sempre no fim da lista de cada caminho (o salvamento guarda quantas foram). t: curto, cabe na placa · m: o recado de quem acompanha
//   v: quanto a pessoa já fez, sempre lido do que o jogo já conta · n: quanto precisa · r: dinheiro · x: experiência · p: a peça · o resto diz ao guia para onde levar
// ============================================================
const _st = k => (S.st && S.st[k]) || 0, _so = o => { let t = 0; for (const k in o || {}) t += +o[k] || 0; return t; };
const CAMH = {
  casas: { nm: 'Casas', de: 'das Casas', ic: 'cafe', c: '#d9684f', quem: 'cida', lv: 4, oi: 'Sabe o que falta nesta vida de fazenda? Visita. Cada casa do vale tem um café e uns causos esperando. Vá batendo nas portas, sem pressa.', fim: 'Nove casas, e em todas elas tem uma xícara que já é sua. O pessoal se juntou e montou um caramanchão para você receber todo mundo.', e: [
    { t: 'Tome um café com um vizinho', m: 'Com um coração de amizade, a porta se abre. Entre, converse e aceite a xícara.', v: () => _st('cafes'), n: 1, r: 300, x: 40, cafe: 1 },
    { t: 'Ouça 3 causos', m: 'Café puxa causo. Quem conta fica feliz, e quem ouve também.', v: () => _so(S.lar && S.lar.n), n: 3, r: 600, x: 80, p: ['mov', 'bandejac'], cafe: 2 },
    { t: 'Tome café em 3 casas', m: 'Cada casa passa o café de um jeito. O meu é o melhor, mas não conte para ninguém.', v: () => Object.keys(S.lar && S.lar.c || {}).length, n: 3, r: 900, x: 120, cafe: 3 },
    { t: 'Receba uma visita em casa', m: 'Agora é a sua vez de passar o café. Convide alguém e espere em casa: vão bater na porta.', v: () => Object.keys(S.lar && S.lar.p || {}).length, n: 1, r: 1500, x: 180, visita: 1 },
    { t: 'Tome café nas 9 casas', m: 'Falta conhecer algumas cozinhas. Tem gente que só abre a porta depois de umas boas conversas.', v: () => Object.keys(S.lar && S.lar.c || {}).length, n: 9, r: 3000, x: 400, p: ['mov', 'namorad'], cafe: 3 },
    { t: 'Ouça 25 causos', m: 'Os melhores causos são para quem é de casa. Leve um presente, converse, volte outro dia.', v: () => _so(S.lar && S.lar.n), n: 25, r: 6000, x: 700, cafe: 2 },
    { t: 'Ganhe 6 lembranças de visitas', m: 'Quem visita você pela primeira vez traz uma lembrança. Guarde um lugar bonito para elas.', v: () => Object.keys(S.lar && S.lar.p || {}).length, n: 6, r: 12000, x: 1200, p: ['mov', 'muralviz'], visita: 1 },
    { t: 'Ouça 45 causos', m: 'Você já sabe mais histórias do vale do que o jornal da Bia. Faltam poucas, e são as mais bonitas.', v: () => _so(S.lar && S.lar.n), n: 45, r: 24000, x: 2500, p: ['deco', 'caramanch'], cafe: 2 },
  ] },
  lavra: { nm: 'Lavra', de: 'da Lavra', ic: 'picareta', c: '#7a5a8c', quem: 'jacira', lv: 5, oi: 'A boca da lavra fica do lado do meu sítio, e de noite eu ouço a água pingando lá no fundo. Eu conheço a primeira galeria. O resto, queria que você me contasse.', fim: 'A coleção inteira do Cafundó está no museu, e quem trouxe foi você. Com os cristais que sobraram eu fiz uma fonte. É sua.', e: [
    { t: 'Desça na lavra', m: 'Leve a picareta e desça com calma. O elevador range, mas aguenta.', v: () => _st('desceu'), n: 1, r: 300, x: 40, mina: 'desce' },
    { t: 'Quebre 15 pedras na lavra', m: 'Chegue perto e deixe a picareta trabalhar. Quem tem pressa acerta o dedo.', v: () => _st('minerou'), n: 15, r: 600, x: 80, mina: 'tudo' },
    { t: 'Tire 20 ferros da lavra', m: 'O ferro mora nas pedras com mancha de ferrugem. Guardei o meu capacete para quem chegasse até aqui.', v: () => _st('m_ferro'), n: 20, r: 900, x: 120, p: ['mov', 'capacete'], mina: 'ferro' },
    { t: 'Abra a Galeria 3', m: 'No fim de cada galeria tem uma passagem. Escore com madeira e prego, e desça mais um pouco.', v: () => S.lav && S.lav.n || 0, n: 3, r: 1500, x: 180, mina: 'funda' },
    { t: 'Leve 2 pedras bonitas ao museu', m: 'As pedras redondas que piscam no escuro têm cristal por dentro. A Helena vai perder a fala. Por um minuto.', v: () => Pedras.n(), n: 2, r: 3000, x: 400, p: ['deco', 'vagonete'], mina: 'geodo' },
    { t: 'Tenha 6 pedras no museu', m: 'Quanto mais fundo, mais rara a pedra. Leve lanche.', v: () => Pedras.n(), n: 6, r: 6000, x: 700, mina: 'geodo' },
    { t: 'Abra a Galeria 12', m: 'Doze galerias! O meu avô, com toda a teimosia dele, parou na sexta.', v: () => S.lav && S.lav.n || 0, n: 12, r: 12000, x: 1200, p: ['mov', 'geodope'], mina: 'funda' },
    { t: 'Complete as 10 pedras do museu', m: 'Falta pouco para fechar a coleção. As últimas são as mais fundas, claro. Sempre são.', v: () => Pedras.n(), n: 10, r: 24000, x: 2500, p: ['deco', 'fontecris'], mina: 'geodo' },
  ] },
  ferraria: { nm: 'Ferraria', de: 'da Ferraria', ic: 'bigorna', c: '#a8442c', quem: 'tiao', lv: 7, oi: 'Escuta só: mecânico troca peça, ferreiro FAZ a peça. Eu parei no primeiro. Você tem mão para o segundo. Quer aprender com quem quase aprendeu?', fim: 'Trezentas fornadas! Desmontei um relógio velho da estação e você já sabe o resto: montei de novo e não sobrou parafuso. Bom, sobrou um. Mas ele anda!', e: [
    { t: 'Faça 10 fornadas na forja', m: 'A forja velha do meu pátio ainda esquenta. Bata o ferro enquanto ele está vermelho.', v: () => _st('forjou'), n: 10, r: 500, x: 40, fj: 'prego' },
    { t: 'Construa a sua ferraria', m: 'Forja emprestada é boa. A da gente é outra conversa. Do nível 9 em diante dá para construir.', v: () => Forja.tem() ? 1 : 0, n: 1, r: 1200, x: 80, p: ['deco', 'bancoferro'], obra: 'forja' },
    { t: 'Faça uma ferramenta de ferro', m: 'Machado ou picareta, tanto faz. Ferramenta de ferro trabalha por dois e não pede aumento.', v: () => S.fer && (S.fer.machado === 2 || S.fer.picareta === 2) ? 1 : 0, n: 1, r: 1500, x: 120, fj: 'fer' },
    { t: 'Forje 5 vigas', m: 'Viga é coisa séria. É ela que segura o telhado quando venta.', v: () => _st('fj_viga'), n: 5, r: 2000, x: 180, fj: 'viga' },
    { t: 'Chegue a 40 fornadas', m: 'Seu braço já sabe o ritmo. O meu só sabe o caminho do café.', v: () => _st('forjou'), n: 40, r: 5000, x: 400, p: ['mov', 'camaferro'], fj: 'prego' },
    { t: 'Chegue a 20 vigas', m: 'Com vinte vigas dá para levantar uma ponte. Ou uma oficina nova. Estou só comentando.', v: () => _st('fj_viga'), n: 20, r: 8000, x: 700, fj: 'viga' },
    { t: 'Chegue a 120 fornadas', m: 'O vale inteiro acerta o passo pelo som da sua bigorna.', v: () => _st('forjou'), n: 120, r: 15000, x: 1200, p: ['deco', 'galovento'], fj: 'prego' },
    { t: 'Chegue a 300 fornadas', m: 'Estou montando uma coisa grande para o dia em que você terminar. Não é carro. Juro.', v: () => _st('forjou'), n: 300, r: 30000, x: 2500, p: ['deco', 'relpraca'], fj: 'prego' },
  ] },
  tempero: { nm: 'Tempero', de: 'do Tempero', ic: 'cloche', c: '#c8473a', quem: 'zefa', lv: 8, oi: 'De noite a minha cozinha fica parada, e cozinha parada me dá um aperto. Venha cozinhar para o povo do vale! Eu ajudo com o caderno e com o palpite.', fim: 'Olhe este salão! Dez obras, e em cada uma tem o seu dedo. Estas mesinhas da calçada são suas: ponha na fazenda e chame o povo.', pode: () => Cresce.tem('restaurante'), falta: 'Falta construir o restaurante da cidade', e: [
    { t: 'Abra uma noite no Tempero', m: 'Das seis da tarde em diante, a cozinha é sua. Traga da fazenda, escolha os pratos e sirva.', v: () => S.te && S.te.nt || 0, n: 1, r: 600, x: 40, te: 'noite' },
    { t: 'Sirva 15 pessoas no Tempero', m: 'Prato quente, sorriso no rosto e mesa limpa. O resto é conversa.', v: () => S.te && S.te.s || 0, n: 15, r: 1200, x: 80, p: ['mov', 'panelab'], te: 'noite' },
    { t: 'Faça uma obra no salão', m: 'O salão está precisando de carinho. Escolha a primeira melhoria no meu caderno.', v: () => Tempero.n(), n: 1, r: 2000, x: 120, te: 'obra' },
    { t: 'Junte 10 estrelas no Tempero', m: 'Cada noite pode dar até três estrelas. Elas não brilham, mas eu durmo melhor com elas.', v: () => S.te && S.te.e || 0, n: 10, r: 3000, x: 180, te: 'noite' },
    { t: 'Chegue a 60 pessoas servidas', m: 'Já tem gente vindo da serra só por causa do seu tempero.', v: () => S.te && S.te.s || 0, n: 60, r: 6000, x: 400, p: ['deco', 'cavcard'], te: 'noite' },
    { t: 'Chegue a 5 obras no salão', m: 'Metade do salão já tem cara nova. A outra metade está com ciúme.', v: () => Tempero.n(), n: 5, r: 10000, x: 700, te: 'obra' },
    { t: 'Chegue a 300 pessoas servidas', m: 'Trezentos pratos! Vou mandar fazer um forno de barro para você, igual ao da minha mãe.', v: () => S.te && S.te.s || 0, n: 300, r: 18000, x: 1200, p: ['deco', 'fornobar'], te: 'noite' },
    { t: 'Termine as 10 obras do salão', m: 'Falta pouco para este salão ficar como eu sempre quis.', v: () => Tempero.n(), n: 10, r: 40000, x: 2500, p: ['deco', 'mesinhast'], te: 'obra' },
  ] },
};
const Caminho = {
  K: Object.keys(CAMH), v: null, T: 0, fe: [],
  // ---------- em que pé está cada um ----------
  tem: id => !!(S && S.cmh && S.cmh[id] !== undefined), n(id) { return this.tem(id) ? S.cmh[id] : 0; }, todo: id => CAMH[id].e.length, acabou(id) { return this.n(id) >= this.todo(id); },
  pode(id) { const c = CAMH[id]; return this.tem(id) || S.lv >= c.lv && (!c.pode || c.pode()); },
  et(id) { return CAMH[id].e[this.n(id)] || null; }, val(e) { return Math.max(0, Math.floor(+e.v() || 0)); },
  feitas(id) { let k = this.n(id); const L = CAMH[id].e; while (k < L.length && this.val(L[k]) >= L[k].n) k++; return k; }, // quantas etapas já estariam prontas hoje
  // a etapa de agora com cara de meta, para a placa, o guia e o mapa
  metaDe(id) { const e = this.et(id); return e ? { t: e.t, m: e.m, who: CAMH[id].quem, k: `cam:${id}:${this.n(id)}`, n: e.n, r: e.r, x: e.x, g: '', cam: id, e, fj: e.fj === 'fer' ? Caminho.ferr() : e.fj || '' } : null; },
  ferr: () => Lenha.tem('picareta') || !Lenha.tem('machado') ? 'picareta2' : 'machado2', // a ferramenta de ferro que faz mais falta
  meta() { const id = S && S.cms; return id && CAMH[id] && this.tem(id) && !Visita.on ? this.metaDe(id) : null; },
  obra(id) { const m = this.meta(); return !!m && m.e.obra === id; }, // a construção que o caminho pede agora
  valor(k) { const [, id, i] = k.split(':'), e = CAMH[id] && CAMH[id].e[+i]; return e ? this.val(e) : 0; },
  // ---------- começar, seguir e largar ----------
  comeca(id) {
    if (!this.pode(id) || Visita.on) return; if (this.tem(id)) { this.segue(id); return; } const k = this.feitas(id), L = CAMH[id].e.slice(0, k); (S.cmh || (S.cmh = {}))[id] = k; S.cms = id; this.v = id; S.seen['cam_' + id] = 1; Snd.play('meta');
    if (k) { // o que a pessoa já fez antes de o caminho existir também vale
      let r = 0, x = 0; for (const e of L) { r += e.r; x += e.x; } const P0 = L.filter(e => e.p); cash(r, 'metas', { w: 'Caminho ' + CAMH[id].de, x: k > 1 ? k + ' etapas' : L[0].t }); addXp(x); for (const e of P0) this.manda(e.p); saveLocal(); if (Phone.on) Phone.draw();
      sheet(`<div class="day unb cmj"><small>Caminho ${CAMH[id].de}</small><h2>${k > 1 ? `Você já fez ${k} etapas!` : 'Você já fez a primeira etapa!'}</h2>${P0.length ? `<div class="cmp">${P0.map(e => `<div>${this.foto(e.p)}<span>${this.nomeP(e.p)}</span></div>`).join('')}</div>` : ''}<p>${P0.length ? (P0.length > 1 ? 'As peças vêm pela van. ' : 'A peça vem pela van. ') : ''}Prêmio de ${rs(r)}.</p><button class="btn go" data-s="x">${this.acabou(id) ? 'Que alegria!' : 'Continuar'}</button></div>`, { f: () => closeSheet() }); if (this.acabou(id)) { delete S.cms; Confete.solta(80); }
    } else { saveLocal(); this.segue(id); }
  },
  segue(id) { if (id && (!this.tem(id) || this.acabou(id))) return; if (id) S.cms = id; else delete S.cms; saveLocal(); Guia.ir(); },
  larga() { delete S.cms; Guia.on = -1; this.v = null; saveLocal(); },
  // ---------- etapa cumprida: o prêmio cai sozinho, uma por vez ----------
  confere() {
    if (!S || !S.made || Visita.on || Duo.socio() || mode === 'title' || Cap.on || Avo.on) return; const t = performance.now(); if (t < this.T) return; this.festa(); this.convida();
    if (S.cmh) for (const id of this.K) { const e = this.tem(id) && this.et(id); if (e && this.val(e) >= e.n) { this.T = t + 3200; this.paga(id, e); return; } }
  },
  paga(id, e) {
    const i = S.cmh[id]++; cash(e.r, 'metas', { w: 'Caminho ' + CAMH[id].de, x: e.t }); addXp(e.x); if (e.p) this.manda(e.p); Ev.emit('caminho', [id, i]); saveLocal();
  },
  // a mesma festa nos dois aparelhos de um jogo a dois
  viu([id, i]) {
    const e = CAMH[id].e[i], u = i === this.todo(id) - 1; if (!e) return; const seg = S.cms === id; if (u) this.fe.push(id); if (S.cms === id && u) delete S.cms;
    if (seg && !u) Ev.emit('mission', { t: e.t, r: e.r, cam: 1 }); else if (!u) Snd.play('meta');
    if (!u && (e.p || !seg)) setTimeout(() => note({ app: 'metas', ic: CAMH[id].ic, t: `Caminho ${CAMH[id].de}`, x: e.p ? `${this.nomeP(e.p)}: ${this.vem(e.p)} Vem pela van.` : `${e.t}: pronto! +${rs(e.r)}`, f: () => { this.v = id; openApp('metas', { tab: 'caminho', now: 1 }); } }), seg ? 2700 : 200);
  },
  vem: p => p[0] === 'mov' ? 'um presente para a sua casa.' : 'um presente para a sua fazenda.',
  // o fim de um caminho é marco de verdade: espera a pessoa ficar à toa
  festa() {
    if (!this.fe.length || !Login.folga() || Dentro.on === 'garagem') return; const id = this.fe.shift(), c = CAMH[id], e = c.e[c.e.length - 1]; Confete.solta(90); Snd.play('nivel'); buzz([30, 50, 30, 50, 60]);
    sheet(`<div class="day unb cmj"><small>Caminho ${c.de} completo!</small><div class="cmp"><div>${this.foto(e.p)}<span>${this.nomeP(e.p)}</span></div></div><div class="cmf"><img alt="" src="${icon('f:' + c.quem + ':feliz')}"><p>${esc(c.fim)}</p></div><p>Prêmio de ${rs(e.r)}. A peça vem pela van.</p><button class="btn go" data-s="x">Que alegria!</button></div>`, { f: () => closeSheet() });
  },
  // ---------- peças ----------
  foto: p => img(p[0] === 'mov' ? 'm:mv_' + p[1] : 'm:' + p[1]), nomeP: p => p[0] === 'mov' ? MOV[p[1]].nm : DECB[p[1]].nm,
  manda(p) { const T = 24 + Math.round(Math.random() * 14); S.enc.push({ id: uid(), k: p[0], i: p[0] === 'deco' ? p[1] + ':1' : p[1], t: T, T, st: 0 }); }, // sem o aviso de "pedido feito": ninguém pediu nada
  // ---------- convite: um por dia, e só quando a pessoa já conhece o começo do jogo ----------
  convida() {
    if (S.mi < Guia.AUTO || mode !== 'play' || sheetOn || Dentro.on || P.veh || (S.seen.cam || 0) >= S.day) return; for (const id of this.K) { if (S.seen['cam_' + id] || this.tem(id) || !this.pode(id)) continue; S.seen['cam_' + id] = 1; S.seen.cam = S.day; message(CAMH[id].quem, CAMH[id].oi + ' Está no seu caderno, em Luzes.'); return; }
  },
  // ---------- a tela: uma fila com a meta principal e os quatro caminhos ----------
  ver() { const v = this.v === null ? S.cms || '' : this.v; return CAMH[v] ? v : ''; },
  fila() {
    if (Visita.on || !S.made) return ''; const v = this.ver(), b = (id, ic, c, nm, sm, q) => `<button class="cmb ${v === id ? 'on' : ''} ${q || ''}" data-a="cam" data-p="ver" data-id="${id}"><i style="--a:${c}">${svg(ic)}</i><span><b>${nm}</b><small>${sm}</small></span></button>`;
    return `<div class="cmw">${b('', 'bandeira', '#d9901c', 'Principal', S.mi >= FIXAS ? 'Desafios' : S.mi < 0 ? 'Começo' : `${S.mi} de ${FIXAS}`)}${this.K.map(id => { const c = CAMH[id], a = this.acabou(id), t = this.tem(id); return b(id, c.ic, c.c, c.nm, a ? svg('ok') + 'Completo' : t ? `${this.n(id)} de ${this.todo(id)}` : this.pode(id) ? 'Começar' : S.lv < c.lv ? svg('cad') + 'Nível ' + c.lv : svg('cad') + 'Em breve', a ? 'fim' : t ? '' : this.pode(id) ? 'nov' : 'lk'); }).join('')}</div>`;
  },
  tela(id) {
    const c = CAMH[id], t = this.tem(id), n = this.n(id), e = this.et(id), ok = this.pode(id), nm = (PEOPLE[c.quem] || GENTE[c.quem]).nm, seg = S.cms === id, v = e ? Math.min(e.n, this.val(e)) : 0;
    const tx = !e ? c.fim : t ? e.m : c.oi, tt = !e ? `Caminho ${c.de} completo` : t ? e.t : `Caminho ${c.de}`;
    return `<div class="card cmc" style="--a:${c.c}"><div class="cmq"><img alt="" src="${icon('f:' + c.quem + (e ? '' : ':feliz'))}"></div><div class="cmt2"><small>${t && e ? `Etapa ${n + 1} de ${this.todo(id)} · com ${nm}` : `Com ${nm}`}</small><b>${tt}</b><span>${esc(tx)}</span>${t && e ? `<div class="bar"><i style="width:${v / e.n * 100}%"></i></div>` : ''}<div class="ln"><span>${!e ? 'Obrigado por cada passo.' : t ? `${e.n > 1 ? `${fmt(v)} de ${fmt(e.n)} · ` : ''}Prêmio de ${rs(e.r)}` : ok ? 'Oito etapas, sem prazo' : S.lv < c.lv ? `Libera no nível ${c.lv}` : c.falta}</span>${!e || !ok ? '' : t ? `<span class="cmg">${seg ? `<button class="btn sm" data-a="cam" data-p="larga">Parar</button>` : ''}<button class="pr" data-a="cam" data-p="segue" data-id="${id}">${seg ? 'Me leve lá' : 'Seguir'}</button></span>` : `<button class="pr" data-a="cam" data-p="comeca" data-id="${id}">Começar</button>`}</div></div></div>
    <div class="cml">${c.e.map((q, i) => { const dn = i < n, cu = t && i === n; return `<div class="${dn ? 'dn' : cu ? 'cu' : ''}"><i>${dn ? svg('ok') : cu ? svg('estrela') : i + 1}</i><div class="tx"><b>${q.t}</b><span>${dn ? 'Feita' : rs(q.r)}${q.p ? ` · ${this.nomeP(q.p)}` : ''}</span></div>${q.p ? this.foto(q.p) : ''}</div>`; }).join('')}</div>`;
  },
  clica(p, id) { if (p === 'ver') { Snd.play('ui'); this.v = id; Phone.draw(); } else if (p === 'comeca') this.comeca(id); else if (p === 'segue') this.segue(id); else if (p === 'larga') { Snd.play('ui'); const v = this.ver(); this.larga(); this.v = v; Phone.draw(); } },
  // ---------- o guia: para onde ir em cada etapa ----------
  guia(m, T) { const e = m.e; return e.cafe ? this.gCafe(e, T) : e.visita ? this.gVisita(T) : e.mina ? this.gMina(e, T) : e.obra ? (Forja.tem() ? null : Zero.leva(e.obra, T, '')) : e.fj ? this.gForja(e, T) : e.te ? this.gTempero(e, T) : null; },
  // material que ainda não se compra: primeiro com as próprias mãos. Devolve null se já tem tudo, ou se o que falta dá para encomendar lá mesmo
  // o que falta já foi comprado: a ajuda espera a van e leva até a caixa
  vindo(f) { return !!f && Object.keys(f).some(k => Mate.vindo(k) > 0) && Object.keys(f).every(k => f[k] <= Mate.vindo(k)); },
  gCaixa(T) { const e = S.enc.find(e => e.k === 'mat' && e.st === 2 && !e.ab); if (P.x > 45 && P.x < 300) return Guia.volta(''); if (!e) return Guia.campo(null, 'O material já vem na van da Guará.'); return Ctx.k === 'enc' ? { el: '#b-act', t: T + ' Abrir.' } : { w: [e.x, e.z], t: 'O material chegou! Abra a caixa.' }; },
  gMate(c, T, pq) { const f = Mate.falta(c); if (!f) return null; if (this.vindo(f)) return this.gCaixa(T); const k = ['madeira', 'pedra'].find(q => f[q]); if (k) return Canteiro.mao(k, T, `${pq} pede ${Mate.txt({ [k]: c[k] })}. `); const q = Object.keys(f).find(i => !Degrau.mat(i) && (i === 'tabua' || RECFB[i])); return q ? Velha.guia(q === 'tabua' ? q : 'fj_' + q, T, f[q], Canteiro.minerio(c)) : null; },
  // --- casas ---
  serve(e, id) { if (Viz.cor(id) < 1 || Lar.le('c', id) === S.day) return false; return e.cafe === 2 ? !!Lar.proximo(id) : e.cafe === 3 ? !Lar.le('c', id) : true; }, // 2: ainda tem causo para contar · 3: casa onde ainda não tomou café
  quando(id) { for (let h = Math.ceil(S.time * 2) / 2; h < 21; h += 0.5) if (!Viz.lug0(id, h) && Lares.janela(id, h) && !/^No museu/.test(Viz.onde(id))) return h; return 0; }, // a próxima hora de hoje em que dá para bater
  gCafe(e, T) {
    const L = Object.keys(VIZ).filter(id => this.serve(e, id)); if (!L.length) { // falta amizade, ou já tomou café com todo mundo hoje
      const q = Object.keys(VIZ).filter(id => e.cafe === 3 ? !Lar.le('c', id) : e.cafe === 2 ? (CAUSO[id][Lar.le('n', id)] && !Lar.proximo(id)) : Viz.cor(id) < 1), f = id => q.includes(id) && (Cap.vale(id) || Viz.d(id).c !== S.day); return q.some(f) ? (g => g && Object.assign(g, { t: g.el ? g.t : 'Falta amizade. ' + g.t }))(Guia.vizinho(f, T)) : { t: 'Por hoje, você já conversou com todo mundo. Amanhã tem mais café.' };
    }
    const a = L.filter(id => Lar.atende(id)).map(id => [id, Lares.porta(id)]).sort((a, b) => dist(P.x, P.z, ...a[1]) - dist(P.x, P.z, ...b[1]))[0]; if (a) return Guia.fora(() => Guia.poi('lar_' + a[0], `${VIZ[a[0]].nm} está em casa. Bata na porta.`, T + ' Casa.'));
    let b = null; for (const id of L) { const h = this.quando(id); if (h && (!b || h < b[1])) b = [id, h]; } return Guia.fora(() => ({ t: b ? `${VIZ[b[0]].nm} vai estar em casa às ${Math.floor(b[1])} h${b[1] % 1 ? ' 30' : ''}.` : 'Os vizinhos já estão dormindo. Amanhã eles abrem a porta.' }));
  },
  // na casa de um vizinho o dia espera: sem mais nada a fazer ali, o guia leva até a porta
  porta: () => Dentro.perto() === Dentro.pts[0] ? { el: '#b-act', t: Guia.toque() + ' Sair.' } : { w: [Dentro.X + Dentro.porta[0], Dentro.porta[1]], t: 'Vá até a porta para sair.' },
  noLar(id, m) {
    const e = m.e, T = Guia.toque(), o = Lar.o; if (!Lar.cf) this.sf = 0; else if (!this.sf) this.sf = U.time.value; if (Lar.cf && Ctx.t === 'Levantar' && U.time.value - this.sf > 2.5) return /* depois do causo */ { el: '#b-act', t: T + ' Levantar.' }; if (!o || Lar.cf || mode !== 'play') return { t: '' }; const conv = e.visita && this.convite(id); if (!conv && !(e.cafe && this.serve(e, id))) return this.porta();
    if (Ctx.t === 'Conversar') return { el: '#b-act', t: `${T} Conversar e escolha ${conv ? 'Convidar' : 'o café'}.` }; return { w: [o.x, o.z], t: conv ? 'Chegue perto e convide para ir à sua casa.' : 'Chegue perto para conversar. O café é por conta da casa.' };
  },
  // --- receber visita ---
  convite: id => Viz.cor(id) > 1 && S.time < 19 && !(S.lar && S.lar.k && S.lar.k.d === S.day) && !(S.lar && S.lar.u === S.day),
  gVisita(T) {
    const hj = S.lar && S.lar.k && S.lar.k.d === S.day || Object.keys(VIZ).some(id => Viz.cor(id) > 0) && Vem.quem(); if (Vem.v) return Dentro.on === 'casa' ? { t: '' } : null; if (S.time >= 20.8 || S.time < 8) return { t: 'Está tarde para visita. De manhã alguém aparece.' };
    if (hj) return Guia.fora(() => Guia.poi('casa', 'Vá para casa e espere um pouco. Vão bater na porta.', T + ' Entrar.')); if (S.lar && S.lar.u === S.day) return { t: 'Por hoje, chega de visita. Amanhã você pode convidar outra pessoa.' };
    const L = Object.keys(VIZ).filter(id => this.convite(id)), a = L.filter(id => Lar.atende(id)).map(id => [id, Lares.porta(id)]).sort((a, b) => dist(P.x, P.z, ...a[1]) - dist(P.x, P.z, ...b[1]))[0]; if (a) return Guia.fora(() => Guia.poi('lar_' + a[0], `${VIZ[a[0]].nm} está em casa. Bata na porta e faça o convite.`, T + ' Casa.'));
    if (!L.length) { const f = id => Viz.cor(id) < 2 && Viz.d(id).c !== S.day; return S.time < 19 && Object.keys(VIZ).some(f) ? Guia.vizinho(f, T) : { t: 'Quem é de casa aceita convite. Amanhã, converse mais um pouco.' }; } return { t: 'Agora não tem ninguém em casa para convidar. Volte mais tarde.' };
  },
  emCasa() { if (Vem.v) return Ctx.t === 'Atender' ? { el: '#b-act', t: Guia.toque() + ' Atender.' } : { t: Vem.v.st === 'bate' ? 'Estão batendo na porta!' : '' }; return (S.lar && S.lar.k && S.lar.k.d === S.day || Vem.quem()) && S.time >= 8 && S.time < 20.8 ? { t: 'Fique à vontade. Daqui a pouco vão bater na porta.' } : null; },
  // --- lavra ---
  gema: () => Museu.novos().some(k => k.slice(0, 2) === 'm:'), // pedra bonita na mão, esperando ir para o museu
  tira(k) { const L = Lavra; for (let i = L.n(), v = L.pl; i > 0; i--) { const r = L.de(i).some(p => !k || p.k === k); L.pl = v; if (r) return i; } return 0; }, // a galeria mais funda que ainda tem esta pedra
  busca: e => /^(geodo|ferro)$/.test(e.mina) ? e.mina : '', // a pedra que a etapa pede; vazio: qualquer uma
  desceu(e) { return e.mina === 'funda' || e.mina !== 'desce' && !this.tira(this.busca(e)); }, // precisa abrir mais uma galeria?
  gMina(e, T) {
    if (e.mina === 'geodo' && this.gema()) return Guia.fora(() => Guia.poi('museu', 'Leve a pedra bonita ao Museu do Vale.', T + ' Entrar.')); if (!Lenha.tem('picareta')) return Velha.guia('ferroc', T);
    if (S.lav && this.desceu(e)) { const g = this.gMate(Lavra.custo(Lavra.n()), T, 'A passagem'); if (g) return g; } Velha.qr = e.mina === 'ferro' ? 'ferro' : ''; Velha.qo = 0;
    return Guia.fora(() => Lavra.casa() && P.x < 44 ? Guia.poi('lavra', 'Desça na lavra com a picareta.', T + ' Descer.') : Guia.poi('gruta', P.x < 45 ? 'A Lavra do Cafundó fica depois da ponte. Leve a picareta.' : 'Vá até a boca da lavra e desça.', T + ' Descer.'));
  },
  galeria() { const m = this.meta(), k = m && this.busca(m.e); if (!k) return null; const i = this.tira(k); return i ? [i, k === 'geodo' ? 'tem cristal' : 'tem ferro'] : null; }, // para a lista de galerias: a que ainda tem o que a etapa pede
  naLavra(m) {
    const L = Lavra, e = m.e, T = Guia.toque(), X = Dentro.X, bot = (re, x, z, t, a) => re.test(Ctx.t || '') ? { el: '#b-act', t: T + ' ' + Ctx.t + '.' } : { w: [X + x, z], t }, sobe = t => bot(/^Subir$/, L.LX, 1.15, t); if (L.J || L.w) return { t: '' }; if (!e.mina || e.mina === 'desce') return null;
    if (e.mina === 'geodo' && this.gema()) return sobe('Você achou uma pedra bonita! Suba e leve ao museu.'); const fundo = () => L.g < L.n() ? bot(/^(Descer|Galerias)$/, L.PX, 1.1, 'Desça pela passagem, no fim da galeria.') : this.gMateF(L.custo(L.g)) ? sobe(this.vindo(Mate.falta(L.custo(L.g))) ? 'O material já vem. Suba para abrir a caixa.' : 'A passagem pede material. Suba para buscar.') : bot(/^Abrir passagem$/, L.PX, 1.1, 'No fim da galeria dá para abrir uma passagem.');
    if (e.mina === 'funda') return fundo(); const k = this.busca(e), Q = L.R.filter(p => !k || p.k === k).map(p => [p, L.lado(p)]).filter(q => q[1]).sort((a, b) => dist(P.x, P.z, ...a[1]) - dist(P.x, P.z, ...b[1]));
    if (Q.length) { const c = Dentro.perto(); return c && L.R.some(p => p.p === c && (!k || p.k === k || dist(P.x, P.z, ...Q[0][1]) < 0.6)) ? { el: '#b-act', t: T + ' Quebrar.' } : { w: Q[0][1], t: k === 'geodo' ? 'As pedras redondas que piscam têm cristal por dentro.' : k ? 'O ferro está nas pedras com manchas cor de ferrugem.' : 'Vá até uma pedra.' }; }
    const i = this.tira(k); if (!i) return fundo(); return i === L.g + 1 ? bot(/^(Descer|Galerias)$/, L.PX, 1.1, 'Aqui acabou. Desça mais um pouco.') : bot(/^Galerias$/, L.LX + 2.92, 0.5, /* ao lado do vagão, que fica na frente da placa */ `Aqui acabou. Na Galeria ${i} ainda tem.`);
  },
  gMateF(c) { const f = Mate.falta(c); return !!f && (this.vindo(f) || Object.keys(f).some(k => /^(madeira|pedra)$/.test(k) || !Degrau.mat(k))); },
  // --- ferraria ---
  gForja(e, T) {
    if (e.fj === 'fer') { const r = RECFB[this.ferr()], f = r.i.madeira - Mate.n('madeira'); if (f > 0) return Canteiro.mao('madeira', T, `O cabo pede ${Mate.qt('madeira', r.i.madeira)}. `); return Velha.guia('fj_' + r.id, T, 0, r.i); }
    const r = RECFB[e.fj], n = Math.min(3, Math.max(1, e.n - this.val(e))), nd = {}; for (const i in r.i) nd[i] = Math.min(12, r.i[i] * n); return Velha.guia('fj_' + e.fj, T, 0, nd);
  },
  // --- Tempero da Serra ---
  gTempero(e, T) {
    if (!Tempero.pode()) return S.lv >= TPLV && !Cresce.tem('restaurante') ? Pref.guia(T, true) : Guia.campo(null, `A Dona Zefa espera você no nível ${TPLV}.`); const o = TPOB[Tempero.n()], es = S.te && S.te.e || 0;
    if (e.te === 'obra' && o && es >= o.e) { if (S.cash < o.p) return Guia.dinheiro(o.p, 'a obra do salão'); const g = this.gMate(o.m, T, o.nm); if (g) return g; return Guia.fora(() => Guia.poi('restaurante', 'Vá até o Tempero da Serra ver a obra do salão.', T + ' Entrar.')); }
    const pq = e.te === 'obra' && o ? `A próxima obra pede ${o.e} estrelas, e você tem ${es}. ` : ''; if (Tempero.feita()) return { t: pq + 'A noite de hoje já foi. Amanhã, às 18 h, tem outra.' }; const R = Tempero.sabe();
    if (!R.some(k => Tempero.da(k))) { const k = R.slice().sort((a, b) => Tempero.falta(a).length - Tempero.falta(b).length)[0], i = k && Tempero.falta(k)[0]; if (i) return Guia.item(i, `Para cozinhar ${RECB[k].nm.toLowerCase()}, falta ${ITEMS[i].nm.toLowerCase()}.`); }
    if (!Tempero.noite()) return { t: pq + 'A cozinha é sua das 18 h em diante. Até lá, junte bastante ingrediente.' }; return Guia.fora(() => Guia.poi('restaurante', pq + 'Vá até o Tempero da Serra. A cozinha é sua!', T + ' Entrar.'));
  },
  noTempero(m) {
    const e = m.e; if (Salao.on || Tempero.w) return { t: '' }; if (!e.te) return null; const o = TPOB[Tempero.n()], ob = e.te === 'obra' && o && (S.te && S.te.e || 0) >= o.e; if (ob ? S.cash < o.p || this.gMateF(o.m) : !Tempero.noite() || Tempero.feita() || !Tempero.sabe().some(k => Tempero.da(k))) return null;
    if (ob) Tempero.aba = 'salao'; else if (Tempero.aba === 'salao' && e.te === 'noite') Tempero.aba = 'noite'; return /^(Dona Zefa|Abrir a noite)$/.test(Ctx.t || '') ? { el: '#b-act', t: `${Guia.toque()} ${Ctx.t}${ob ? ' e veja O salão' : ''}.` } : { w: [Dentro.X + 3.55, 3.3], t: ob ? 'Fale com a Dona Zefa sobre a obra.' : 'Fale com a Dona Zefa para abrir a noite.' };
  },
  // ---------- o mural dos vizinhos, na parede de casa: onde está cada um agora ----------
  mural() { Snd.play('abre'); sheet(`<div class="day unb cmj"><h2>Mural dos vizinhos</h2><div class="cmv">${Object.keys(VIZ).map(id => { const em = Lar.atende(id); return `<div class="${em ? 'on' : ''}"><img alt="" src="${icon('f:' + id)}"><b>${VIZ[id].nm}</b><small>${em ? 'Em casa agora' : esc(Viz.onde(id))}</small></div>`; }).join('')}</div><button class="btn go" data-s="x">Fechar</button></div>`, { c: 'xl', f: () => closeSheet() }); },
  // ---------- salvamento ----------
  limpa(o) { if (!o || typeof o !== 'object' || Array.isArray(o)) return undefined; const r = {}; for (const id of this.K) if (typeof o[id] === 'number' && isFinite(o[id])) r[id] = Math.max(0, Math.min(this.todo(id), Math.floor(o[id]))); return r; },
  torta(o) { return o.cmh !== undefined && JSON.stringify(this.limpa(o.cmh)) !== JSON.stringify(this.K.reduce((r, id) => (o.cmh && o.cmh[id] !== undefined && (r[id] = o.cmh[id]), r), {})) || o.cms !== undefined && !CAMH[o.cms]; },
};
// ---------- ligações com o resto do jogo ----------
Ev.on('caminho', q => Caminho.viu(q));
{
  const l = Lavra.guia; Lavra.guia = function (m) { if (m && m.cam) { const g = Caminho.naLavra(m); if (g) return g; } return l.call(this, m); };
  const u = Museu.guia; Museu.guia = function (m) { return u.call(this, m && m.cam ? m.e.mina === 'geodo' && Caminho.gema() ? { k: 'doacoes' } : null : m); };
  const t = Tempero.guia; Tempero.guia = function (m) { return m && m.cam ? Caminho.noTempero(m) : t ? t.call(this, m) : null; };
  const c = Casa.guia; Casa.guia = function (m) { return m && m.cam ? m.e.visita ? Caminho.emCasa() : null : c ? c.call(this, m) : null; };
  for (const id in VIZ) { const L = Dentro.LUG['lar_' + id]; if (L) L.guia = m => m && m.cam ? Caminho.noLar(id, m) : null; }
  Casa.USO.muralviz = { t: 'Ver', ic: 'casa', f: () => Caminho.mural() };
}
