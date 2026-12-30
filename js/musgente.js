'use strict';
// ============================================================
// musgente.js — a gente do museu: a Helena de dia, o Seu Sereno de noite, as visitas, a doação no balcão e as curiosidades
// Nada novo no salvamento além de S.mu (o que foi doado e em que dia) e S.seen.msr (já conheceu o Seu Sereno)
// ============================================================
Object.defineProperty(GENTE, 'sereno', { value: { h: 'serenonoturno', nm: 'Seu Sereno', l: { skin: 3, hair: 0, hc: 8, barba: 2, corpo: 2, alt: 1, f: { om: 1.08, ci: 1.06, qu: 1, br: 1, pn: 0.96, pt: 0.05, ro: 3, na: 1.3, so: 1.9, ve: 1, al: 1.04, pa: 0.84, mo: 0.8 } }, w: { ex: ['crachafone', 'relogio'], hat: 'bone', top: 'social', bottom: 'social', shoes: 'botina', cor: { hat: 17, top: 17, bottom: 4 } }, bio: 'Vigia do museu · acordado, quase sempre', f: 41, c: '#3f4f86' }, enumerable: false });
PEOPLE.sereno = { nm: 'Seu Sereno', r: 'Vigia do museu', c: '#3f4f86' };
// uma curiosidade de verdade para cada peixe e cada inseto; achados, pedras e fósseis já têm a sua
const FATO = {
  lambari: 'Pequeno e ligeiro, anda sempre em turma. Quase todo peixe grande do rio come lambari: sem ele, faltava jantar.', tilapia: 'Veio da África. A mãe guarda os filhotes dentro da boca até eles darem conta do rio.', piau: 'Os dentes da frente parecem os de um coelho. Com eles, rói fruta e semente que caem na água.', traira: 'Fica parada no fundo, esperando. É brava, mas o pai cuida dos ovos até eles nascerem.',
  cascudo: 'Gruda nas pedras com a boca e raspa o limo. É quem faz a faxina do rio.', curimba: 'Na época de subir o rio, o macho ronca. Dá para ouvir de cima do barco.', piranha: 'Quando é apanhada, faz um som que parece latido. E a fama é bem maior que a fome.', bagre: 'Enxerga pouco. Descobre o jantar pelo gosto, com os bigodes.',
  pacu: 'Olhe os dentes: parecem os de gente! Servem para quebrar coquinho.', tambaqui: 'Na cheia, nada entre as árvores e come as frutas. Depois espalha as sementes: é um peixe que planta floresta.', tucunare: 'A mancha redonda no rabo parece um olho. Quem ataca se confunde e morde o lado errado.', dourado: 'Sobe corredeira aos pulos para desovar. Muita gente o chama de rei do rio.',
  pintado: 'Caça de noite e descansa de dia. As pintas escondem o corpo no fundo do rio.', pirarara: 'O nome vem do tupi e quer dizer peixe-arara, por causa do rabo vermelho.', jau: 'Passa dos cem quilos e mora nos poços fundos, embaixo das cachoeiras.', pirarucu: 'Precisa subir para respirar, como a gente. É um dos maiores peixes de água doce do mundo.',
  matrinxa: 'Gosta de fruta. Fica debaixo dos galhos, esperando uma cair.', acara: 'Os filhotes comem uma espécie de leite que sai da pele dos pais. Quase nenhum peixe faz isso.', surubim: 'Viaja centenas de quilômetros rio acima para ter os filhotes.', truta: 'Veio de longe e só vive em água fria. Por isso mora no alto da serra.',
  capitao: 'Depois da chuva, várias se juntam na lama. Não é festa: estão bebendo os sais da terra.', azulao: 'Este azul não é tinta. São escamas minúsculas que brincam com a luz.', coruja: 'Asa fechada, parece o olho de uma coruja. Passarinho pensa duas vezes.', rosinha: 'Borboleta sente gosto com os pés. Pousa na folha e já sabe se serve.',
  joaninha: 'Uma só come milhares de pulgões na vida. É a melhor ajudante de qualquer horta.', joaninhab: 'É prima de longe das joaninhas. Quando leva susto, o dourado fica avermelhado.', abelha: 'Não tem ferrão! Faz um canudinho de cera na porta de casa e deixa guardas na entrada.', grilo: 'Só o macho canta, esfregando uma asa na outra. E escuta pelas pernas da frente.',
  gafanhoto: 'Pula vinte vezes o próprio tamanho. É como se a gente saltasse por cima de uma casa.', libelula: 'Caça mosquito no ar e quase nunca erra. Enxerga para quase todos os lados ao mesmo tempo.', libelulav: 'Antes de ter asas, passa meses ou anos morando dentro da água.', cigarra: 'Passa anos debaixo da terra e canta só algumas semanas. Dá para entender a pressa.',
  rinoceronte: 'O chifre é só dos machos. Para o tamanho dele, é um dos bichos mais fortes que existem.', esmeralda: 'O brilho não é cor pintada: é a luz batendo em camadas finas da casca.', louva: 'Vira a cabeça para olhar por cima do ombro. Poucos insetos conseguem.', lua: 'Depois de adulta não come nada. Vive cerca de uma semana, com a força que juntou quando era lagarta.',
};
const fatoDe = k => { const [t, id] = k.split(':'); return t === 'f' ? FOSB[id].ds : t === 'm' ? GEMB[id].ds : t === 'q' ? ACHB[id].ds : FATO[id] || ''; };

// ---------- o balcão ----------
const Balcao = {
  // a Helena atende das 9 às 18. De noite, e quando ela está na feira ou em outro canto da cidade, quem cuida é o Seu Sereno
  p: null, fora() { const q = Viz.lug0('helena'); return !!q && !(q[0] >= CID + 98 && q[0] < CID + 113 && q[1] < 17); }, quem() { return S.time >= 9 && S.time < 18 && !this.fora() ? 'helena' : 'sereno'; }, nome() { return this.quem() === 'helena' ? 'a Helena' : 'o Seu Sereno'; }, art() { return this.nome(); }, eu: () => Prosa.eu(),
  poe() { // quem está de serviço, atrás do balcão
    const id = this.id = this.quem(), G = GENTE[id], p = this.p = new Person(G.l, vestido(G.w)); p.vivo = 1; this.x = Mus.bal[0]; this.z = Mus.bal[1] - 0.86; this.ry = 0; this.oi = 0; this.J = null; p.g.position.set(this.x, 0, this.z); Dentro.g.add(p.g); this.son = id === 'sereno' && (S.time >= 20 || S.time < 7) ? 1 : 0; p.sit = !!this.son; if (this.son) p.g.position.y = 0.34; p.anim(0.01, 0);
  },
  perto() { return Dentro.on === 'museu' && this.p && dist(P.x - Dentro.X, P.z, Mus.bal[0], Mus.bal[1]) < 3.2; },
  // a pessoa vai até o balcão, de onde estiver no museu
  vai(f) { const g = f || (() => this.abre()); if (Dentro.on !== 'museu') { Dentro.passa('museu', Mus.bal[0], Mus.bal[1] + 1.5, Math.PI, () => setTimeout(g, 320)); return; } if (Math.abs(P.x - Dentro.X - Mus.bal[0]) < 1.6 && P.z > Mus.bal[1] && P.z < Mus.bal[1] + 1.5) { P.ry = Math.PI; g(); return; } goTo(Dentro.X + Mus.bal[0], Mus.bal[1] + 1.05, 0.35, () => { P.ry = Math.PI; g(); }); },
  acorda() { if (!this.son) return; this.son = 0; const p = this.p; p.sit = false; p.g.position.y = 0; p.do('estica', '', 0.9); p.sente('surpresa', 1.2); },
  painel(t, bt, ex, hu) { const q = this.quem(), c = q === 'helena' ? VIZ.helena.c : GENTE.sereno.c; Viz.con = q; Viz.hu = hu === undefined ? Rosto.humor(t) : hu; return `<div class="fl"><div class="flr" style="--c:${c}"><img alt="" src="${icon('f:' + q + ':' + Viz.hu)}"></div><div class="flt"><div class="fln"><b>${GENTE[q].nm}</b></div><p>${esc(t)}</p>${ex || ''}<div class="flb">${bt}</div></div></div>`; },
  diz(t, bt, f, ex, hu) { if (this.p) this.p.fala(Math.min(3, t.length / 26)); Viz.mostra(this.painel(t, bt, ex, hu), f); },
  abre() {
    if (!this.p || this.J) return; const dorm = this.son, dia = S.time >= 7 && S.time < 18; this.acorda(); const nv = Museu.novos(), cr = Fossil.crus(), h = this.id === 'helena', um = !S.seen.msr && !h; if (um) S.seen.msr = 1; let t;
    if (um) t = (dia ? 'Bom dia! Hoje quem atende sou eu.' : 'Opa! Eu não estava dormindo, estava descansando os olhos.') + ' Sou o Sereno, o vigia do museu. A Helena me ensinou a receber as peças direitinho.'; else if (nv.length) t = h ? pick(nv.length > 1 ? [`Isso tudo é para o museu? Deixa eu colocar as luvas!`, `${nv.length} peças novas! Hoje eu não almoço.`] : ['Você trouxe alguma coisa. Eu conheço essa cara!', 'Isso aí na sua mão é o que eu estou pensando?']) : dorm ? 'Hã? Quem? Ah, é você! Trouxe peça a esta hora? Eu recebo, com todo o cuidado.' : 'Pode pôr aqui no balcão. Eu recebo com todo o cuidado.';
    else if (cr) t = h ? 'Pedra com coisa dentro! Puxe a cadeira, que o pincel já está aqui.' : 'Pedra, é? A Helena deixou o pincel na segunda gaveta. Vamos ver o que tem dentro.'; else t = h ? pick(['Que bom ver você por aqui! O que vamos olhar hoje?', 'Escutou? É o barulho da ala das águas. Eu trabalho com esse som o dia inteiro.', 'Hoje já veio gente de duas cidades. Perguntaram quem acha tudo isso.']) : dia ? pick([Feira.hoje() ? 'A Helena está na feira. Hoje o balcão é meu, e estou acordado e tudo.' : 'A Helena já volta. Enquanto isso, o balcão é meu.', 'De dia tem tanta gente! Eu estou acostumado com o silêncio.']) : pick([dorm ? 'Opa! Estava descansando os olhos. Pode passear à vontade.' : 'De noite o museu é outro. Repare nas luzes do aquário.', 'Às vezes eu converso com o mastodonte. Ele escuta muito bem.', 'Silêncio bom, não é? Só a água e o meu radinho.']);
    const algum = Museu.itens().some(([k]) => Museu.tem(k)), B = [];
    if (nv.length) B.push(`<button class="btn go" data-s="doa">Doar${nv.length > 1 ? ' ' + nv.length : ''}</button>`); else if (Museu.deve()) B.push('<button class="btn go" data-s="pr">Receber prêmio</button>'); if (cr) B.unshift(`<button class="btn ${nv.length ? '' : 'go'}" data-s="limpa">${svg('pincel')}Limpar fóssil</button>`); if (algum && !nv.length) B.unshift('<button class="btn" data-s="conta">Uma curiosidade</button>'); B.unshift('<button class="btn" data-s="x">Até logo</button>'); if (B.length === 1) B.push('<button class="btn go" data-s="onde">Como eu ajudo?</button>');
    this.diz(t, B.join(''), k => { closeSheet(); if (k === 'doa') this.escolhe(); else if (k === 'pr') Museu.doa([]); else if (k === 'limpa') Fossil.limpa(); else if (k === 'conta') this.conta(); else if (k === 'onde') this.ajuda(); });
  },
  ajuda() { this.diz(S.lv >= Fossil.NV ? 'Peixe, inseto e o que você achar cavando: um de cada já me deixa feliz. E, se vir uma estrela rachada no chão, cave! Pode ter um pedaço de dinossauro ali.' : 'Peixe do rio, inseto da grama e o que você achar cavando onde a terra brilha. Um de cada já me deixa feliz!', '<button class="btn go" data-s="x">Vou procurar</button>', () => { }); },
  // uma peça doada, ao acaso, e um convite para ir ver
  conta() { const L = Museu.itens().filter(([k]) => Museu.tem(k)).map(q => q[0]).filter(k => k !== this.ukc), k = pick(L.length ? L : [this.ukc]); this.ukc = k; this.diz(`${Museu.nome(k)}. ${fatoDe(k)}`, '<button class="btn" data-s="mais">Conte outra</button><button class="btn go" data-s="ver">Ir ver</button>', q => { closeSheet(); if (q === 'mais') this.conta(); else Mus.leva(k); }, `<div class="bcf">${Museu.foto(k)}</div>`, 'conta'); },
  // ---------- doar ----------
  escolhe() {
    const L = Museu.novos(); if (!L.length) return; if (L.length === 1) { this.entrega(L); return; }
    sheet(`<div class="prm"><div class="nth"><div><small>${this.quem() === 'helena' ? 'A Helena já pôs as luvas' : 'O Seu Sereno abriu o livro'}</small><h2>O que vai para o museu?</h2></div><button class="btn go" data-s="tudo">Doar tudo</button></div><div class="mug mus">${L.map(k => `<button data-s="uma" data-k="${k}">${Museu.foto(k)}<b>${Museu.nome(k)}</b></button>`).join('')}</div></div>`, { c: 'xl', f: (s, b) => { closeSheet(); this.entrega(s === 'tudo' ? L : [b.dataset.k]); } });
  },
  figura(k) { const [t, id] = k.split(':'); if (t === 'p') { const p = PEIXE[id], q = Object.assign({}, p, { L: Math.min(24, Math.round(p.L * 0.6)), H: Math.max(5, Math.min(14, Math.round(p.H * 0.6))) }); return Gesto.figura(q.L + 9, q.H + 8, c => pintaPeixe(c, q, 1, 1)); } return t === 'i' ? Gesto.figura(20, 16, c => pintaInseto(c, INSB[id], 20, 16)) : Gesto.peca('q_' + id); },
  // a peça passa da mão da pessoa para o balcão
  entrega(L) {
    if (!this.p || Dentro.on !== 'museu') { Museu.doa(L); return; } this.acorda(); stopAll(); const o = this.figura(L[0]); P.ry = Math.PI; P.body.do('entrega', '', 0.9); P.body.leva(o); $('stage').classList.add('cena'); this.J = { o, L, t: 0, st: 0 }; this.p.sente('surpresa', 1.2);
  },
  passo(dt) {
    const p = this.p; if (!p) return; if ((this.tq = (this.tq || 0) - dt) < 0 && !this.J && !sheetOn && mode === 'play' && (this.tq = 0.7) && this.quem() !== this.id) { Dentro.g.remove(p.g); this.poe(); return; }
    const J = this.J; if (J) {
      J.t += dt; if (!J.st && J.t > 0.45) { J.st = 1; const w = J.o.getWorldPosition(new THREE.Vector3()); P.body.leva(null); J.a = w; scene.add(J.o); J.o.position.copy(w); Snd.play('colhe'); }
      if (J.st === 1) { const k = Math.min(1, (J.t - 0.45) / 0.4); J.o.position.set(lerp(J.a.x, Dentro.X + Mus.bal[0] - 0.2, k), lerp(J.a.y, 1.0, k) + Math.sin(k * Math.PI) * 0.5, lerp(J.a.z, Mus.bal[1], k)); if (k >= 1) { J.st = 2; p.do('palmas', '', 0.9); p.sente('feliz', 4); spark(J.o.position.x, 1.5, J.o.position.z, [0xffe27a, 0xffffff], 14, { s: 1.2, up: 2, r: 0.06 }); } }
      if (J.st === 2 && J.t > 1.35) { scene.remove(J.o); this.J = null; $('stage').classList.remove('cena'); if (J.L.length > 1) Museu.doa(J.L); else this.recebe(J.L[0]); }
    }
    const X = P.x - Dentro.X, d = dist(X, P.z, this.x, this.z); if (this.son) { p.sente('sono', 1); p.mira(null); if ((this.zz = (this.zz || 0) - dt) < 0) { this.zz = 1.5; if (d < 9 && mode === 'play') say(() => this.son && Dentro.on === 'museu' ? [this.x + Dentro.X, this.z] : null, 'Zzz...'); } if (d < 2.4 && P.z > this.z && inp.m < 0.1 && !P.path) { this.acorda(); } }
    else if (d < 5) { p.mira(Math.atan2(X - this.x, P.z - this.z)); if (!this.oi && mode === 'play') { this.oi = 1; p.do('aceno', '', 1.3); p.sente('feliz', 2); } } else { p.mira(null); if (p.act <= 0 && (this.ot = (this.ot || 3) - dt) < 0) { this.ot = 7 + Math.random() * 5; p.do(this.id === 'helena' ? 'anota' : 'boceja', '', this.id === 'helena' ? 4 : 1.5); } }
    p.gira(dt, this.ry); p.anim(dt, 0);
  },
  // uma peça só: a curiosidade dela, e a vontade de ir ver
  recebe(k) {
    const pr = Museu.registra([k]), t = `${pick(k[0] === 'f' ? ['Olhe só para isto!', 'Eu esperei anos por um destes!'] : ['Que beleza!', 'Este vai direto para o lugar dele!', 'Você achou mesmo!'])} ${fatoDe(k)}`, mais = Museu.novos().length || Fossil.crus();
    this.diz(t, `<button class="btn" data-s="${mais ? 'volta' : 'x'}">${Museu.novos().length ? 'Doar outra' : mais ? 'Limpar outra' : 'De nada'}</button><button class="btn go" data-s="ver">Ir ver no lugar</button>`, s => { closeSheet(); if (s === 'ver') Mus.leva(k); else if (Museu.novos().length) this.escolhe(); else Fossil.limpa(); }, `<div class="bcf">${Museu.foto(k)}<b>${Museu.nome(k)}</b></div>${pr.length ? `<div class="flp">${pr.map(([i, x]) => `<span><i>${i}</i>${x}</span>`).join('')}</div>` : ''}`, 'feliz');
  },
};

// ---------- doar: o que conta, o que se ganha e o que se comemora ----------
Object.assign(Museu, {
  // põe no museu e devolve os prêmios
  registra(L) {
    const a = [this.n(), Pedras.n(), ESQ.filter(e => Fossil.inteiro(e.id)).map(e => e.id), Fossil.n()]; S.mu = S.mu || {}; for (const k of L) S.mu[k] = S.day; if (L.length) { stat('doacoes', L.length); addXp(L.length * (30 + S.lv * 8)); S.fol += L.length * 8; Viz.pontua('helena', Math.min(40, 6 * L.length)); }
    const pr = this.premios(); Snd.play('nivel'); if (pr.length) Confete.solta(60); saveLocal(); saveCloud(true); const P0 = (s, im, h, t, b, f, o) => sheetQ.push([`<div class="day unb mfe"><small>${s}</small><div class="unf">${im}</div><h2>${h}</h2><p>${t}</p><button class="btn go" data-s="${f ? 'f' : 'x'}">${b}</button></div>`, Object.assign({ f: () => { closeSheet(); if (f) f(); } }, o)]);
    for (const e of ESQ) if (Fossil.inteiro(e.id) && !a[2].includes(e.id) && e.pt.length > 1) P0('Salão do Tempo', img('m:et_' + e.id), `${e.nm}: esqueleto completo!`, `A última peça encaixou. ${e.nm} está de pé outra vez, depois de ${idadeF(e.am)}.`, 'Ver de perto', () => Mus.leva('e:' + e.id));
    if (Fossil.n() >= Fossil.tot() && a[3] < Fossil.tot()) P0('Salão do Tempo', img('m:q_amonite'), 'A linha do tempo está inteira!', `Os ${Fossil.tot()} fósseis estão aqui, do primeiro mar até hoje. A Helena andou de uma ponta à outra três vezes e chorou nas três.`, 'Que viagem');
    if (Pedras.n() >= Pedras.tot() && a[1] < Pedras.tot()) P0('Sala das Pedras', img('m:q_diamante'), 'A sala inteira brilhou!', `As ${Pedras.tot()} pedras do Cafundó estão aqui. A Helena apagou a luz só para ver, e ninguém sentiu falta da lâmpada.`, 'Que lindeza');
    if (this.n() >= this.tot() && a[0] < this.tot()) { Prosa.fato('helena', 'museu', 'Museu do Vale', `O Museu do Vale está completo! Cada peça tem a mão de ${'@' + Prosa.arroba('eu')}.`); P0('Museu do Vale', `<i class="ig" style="background:linear-gradient(160deg,#ff8f7a,#c8322c)">${svg('tesoura')}</i>`, 'A última luz acendeu!', `As ${this.tot()} peças do vale estão aqui, e a Helena guardou a fita e a tesoura para você.`, 'Cortar a fita', () => { Snd.play('corta'); Snd.play('nivel'); buzz([30, 40, 60]); Confete.solta(90); S.seen.fita = S.day; toast('O Museu do Vale está completo!'); }, { lock: true }); }
    return pr;
  },
  doa(T) {
    const L = T || this.novos(); if (!L.length && !this.deve()) { Balcao.ajuda(); return; } const pr = this.registra(L);
    sheet(`<div class="prm"><div class="nth"><div><small>Museu do Vale · ${this.n()} de ${this.tot()} peças</small><h2>${L.length > 1 ? L.length + ' peças novas no museu!' : L.length ? 'Peça nova no museu!' : 'Seus prêmios do museu!'}</h2></div><button class="btn go" data-s="x">Maravilha</button></div><div class="mug mus">${L.map(k => `<button data-s="ver" data-k="${k}">${this.foto(k)}<b>${this.nome(k)}</b></button>`).join('')}</div>${pr.length ? `<div class="flp">${pr.map(([i, t]) => `<span><i>${i}</i>${t}</span>`).join('')}</div>` : ''}</div>`, { c: 'xl', f: (s, b) => { closeSheet(); if (Mus.dentro()) Mus.leva(b.dataset.k); } });
  },
  // tocar em uma peça: o que é, desde quando está aqui e a curiosidade
  ver(k) {
    const t = this.tem(k), tenho = this.itens().find(q => q[0] === k)[1], [c, id] = k.split(':'), onde = c === 'p' ? Pesca.dica(PEIXE[id]) + '.' : c === 'i' ? this.dicaI(INSB[id]) + '.' : c === 'm' ? `Aparece na lavra, a ${Lavra.fundo(GEMB[id].g)} metros de fundo ou mais.` : c === 'f' ? 'Cave onde o chão tem uma estrela rachada.' : 'Cave onde a terra brilha.', f = c === 'f' && FOSB[id];
    sheet(`<div class="day unb"><small>${t ? S.mu[k] === S.day ? 'Chegou hoje ao museu' : `No museu desde o dia ${+S.mu[k] || 1}` : tenho ? 'Você já tem! Falta doar' : 'Ainda não está aqui'}</small><div class="unf ${c === 'p' || c === 'i' ? 'pxf' : ''}">${this.foto(k, !t && !tenho)}</div><h2>${t || tenho ? this.nome(k) : '???'}</h2>${f && (t || tenho) ? `<p class="idd">${idadeF(f.am)} · ${f.on}</p>` : ''}<p>${t ? fatoDe(k) : tenho ? 'O lugar dela já está pronto. A Helena conta a história quando você doar.' : onde}</p>${!t && tenho ? '<div class="two"><button class="btn" data-s="x">Depois</button><button class="btn go" data-s="d">Levar ao balcão</button></div>' : `<button class="btn go" data-s="x">Fechar</button>`}</div>`, { f: () => { closeSheet(); Balcao.vai(() => Balcao.entrega([k])); } });
  },
  livre() { const n = this.novos().length, c = Fossil.crus(); return n || c ? { t: n ? 'Doar ' + n : 'Limpar', ic: n ? 'presente' : 'pincel', f: () => Balcao.vai() } : null; },
  chega() { const n = this.novos().length, c = Fossil.crus(); Travessia.depois(() => toast(n ? `${n === 1 ? 'Uma peça sua ainda não está aqui' : n + ' peças suas ainda não estão aqui'}. Leve ao balcão.` : c ? `${c === 1 ? 'Uma pedra espera' : c + ' pedras esperam'} pelo pincel, no balcão.` : `Museu do Vale: ${this.n()} de ${this.tot()} peças.`), 650); },
  gente0(D) { Balcao.poe(); if (!this.ad) { this.ad = 1; for (const e of ESQ) Fossil.partes(e.id).forEach((t, i) => Fila.D.push(() => geo((t ? 'es_' : 'ev_') + e.id + i))); } // enquanto a pessoa conversa no balcão, os esqueletos já vão sendo montados
    D.pts.push({ x: Mus.bal[0], z: Mus.bal[1], hx: 2.1, hz: 0.42, t: () => Balcao.son ? 'Acordar' : 'Conversar', ic: 'msg', f: () => { P.ry = Math.PI; Balcao.abre(); }, alt: 1.3 }); },
  // o livro no alto da escada: quanto falta em cada ala
  livro() {
    const A = [['mu_tempo', 'Salão do Tempo', 'osso', Fossil.n() + ACHADOS.filter(a => this.tem('q:' + a.id)).length, Fossil.tot() + ACHADOS.length, '#d98a2a'], ['mu_aguas', 'Ala das Águas', 'peixe', PEIXES.filter(p => !p.nv && this.tem('p:' + p.id)).length, PEIXES.filter(p => !p.nv).length, '#2f8fd0'], ['mu_igarape', 'Igarapé', 'peixe', PEIXESN.filter(p => this.tem('p:' + p.id)).length, PEIXESN.length, '#2f9a8a'], ['mu_jardim', 'Jardim das Borboletas', 'borbo', INSETOS.filter(b => !b.nv && this.tem('i:' + b.id)).length, INSETOS.filter(b => !b.nv).length, '#4fa83a'], ['mu_noite', 'Mata de noite', 'lua', INSETOSN.filter(b => this.tem('i:' + b.id)).length, INSETOSN.length, '#4a5ab8']]; if (Pedras.abriu()) A.push(['mu_pedras', 'Sala das Pedras', 'gema', Pedras.n(), Pedras.tot(), '#8a5ad0']);
    const u = Object.entries(S.mu || {}).filter(([k]) => this.itens().some(q => q[0] === k)).sort((a, b) => b[1] - a[1])[0], pm = PMU.find(q => q[0] > (S.pm || 0)), pf = Fossil.PF.find(q => q[0] > (S.fs && S.fs.p || 0)), pd = Fauna.PF.find(q => q[0] > (S.pd || 0)), fa = [pm && `Mais ${Math.max(1, pm[0] - this.n())} ${pm[0] - this.n() > 1 ? 'peças' : 'peça'} para o próximo prêmio`, S.lv >= Fossil.NV && pf && `mais ${Math.max(1, pf[0] - Fossil.n())} ${pf[0] - Fossil.n() > 1 ? 'fósseis' : 'fóssil'} para o prêmio do Salão do Tempo`, pd && Fauna.n() > 0 && `mais ${Math.max(1, pd[0] - Fauna.doadas())} das suas descobertas para ganhar um móvel que só existe aqui`].filter(Boolean).join(', ').replace(/, (?=[^,]*$)/, ' e ');
    sheet(`<div class="prm mlv"><div class="nth"><div><small>${u ? `Última peça: ${this.nome(u[0])}, dia ${+u[1] || 1}` : 'A primeira página espera por você'}</small><h2>Livro do museu</h2></div><button class="btn go" data-s="x">Fechar</button></div><div class="mlg">${A.map(([id, nm, ic, n, t, c]) => `<button data-s="ir" data-k="${id}" style="--c:${c}"><i>${svg(ic)}</i><span><b>${nm}</b><u><em style="width:${Math.round(n / t * 100)}%"></em></u></span><strong>${n}/${t}</strong></button>`).join('')}</div>${fa ? `<p class="tip">${fa}.</p>` : ''}</div>`, { c: 'xl', f: (s, b) => { closeSheet(); if (s === 'ir') Mus.entra(b.dataset.k); } });
  },
  maquete() { Phone.tab.mapa = 'cen'; openApp('mapa'); },
  // cafezinho da garrafa vermelha: sentar, ver a tarde passar e escutar uma curiosidade
  cafe() {
    const L = Saguao.ass.filter(a => !MusGente.L.some(o => o.sen && Math.abs(o.x - a[0]) < 0.4 && Math.abs(o.z - a[1]) < 0.4)), a = L[0]; if (!a) { toast('As cadeiras estão todas ocupadas. O café espera!'); return; } Snd.play('agua'); P.body.leva(mesh(geo('mu_xicara'), MAT.std)); this.xic = 1; Dentro.sentar(a[0], a[1], 0.08, a[2]); this.xt = 0; const D = this.itens().filter(([k]) => this.tem(k)).map(q => q[0]), k = D[(S.day * 7 + (S.time | 0)) % Math.max(1, D.length)]; toast(k ? `Café na hora! ${this.nome(k)}: ${fatoDe(k)}` : 'Café passado na hora, por conta da casa.');
  },
});
model('mu_xicara', g => { g.c(0.12, 0.09, 0.14, 0, 0.04, 0, [0xe8e0d0, 0xffffff], { seg: 12 }); g.c(0.1, 0.1, 0.01, 0, 0.175, 0, 0x4a2814, { seg: 12 }); g.c(0.16, 0.12, 0.03, 0, 0, 0, 0xffffff, { seg: 14 }); g.b(0.05, 0.07, 0.03, 0.14, 0.08, 0, 0xffffff, { r: 0.01 }); });

// ir direto até uma peça: escolhe a ala e para na frente dela
Mus.leva = function (k) {
  if (k[0] === 'f') { const f = FOSB[k.slice(2)]; if (f && f.es) k = 'e:' + f.es; } const id = { p: 'mu_aguas', i: 'mu_jardim', m: 'mu_pedras' }[k[0]] || 'mu_tempo';
  const f = () => { const p = Dentro.pts.find(q => q.k === k); if (!p) return; const l = MusGente.frente(p); if (l) { P.x = Dentro.X + l[0]; P.z = l[1]; P.ry = l[2]; P.body.g.position.set(P.x, 0, P.z); P.body.g.rotation.y = P.ry; } setTimeout(() => { if (Dentro.on === id) { Gesto.festeja('ergue', 0.01); spark(Dentro.X + p.x, (p.alt || 1) + 0.6, p.z, [0xffe27a, 0xffffff, 0xffb02e], 18, { s: 1.6, up: 2, r: 0.07 }); Snd.play('meta'); } }, 420); };
  if (Dentro.on === id) Dentro.troca(f); else Dentro.passa(id, undefined, undefined, undefined, f);
};

// ---------- as visitas ----------
const MUFALA = {
  museu: ['O teto é todo pintado! Você já olhou para cima?', 'Marquei encontro embaixo da escada. Cheguei antes.', 'Vim só pelo café e já estou aqui faz duas horas.', 'Tem gente que mora aqui e nunca entrou. Eu era assim.', 'A maquete mostra até a ponte!'],
  mu_aguas: ['Parece que a gente entrou no rio sem se molhar.', 'O pirarucu piscou para mim. Tenho certeza.', 'Dá para ficar aqui o dia inteiro.', 'Psiu... aquele ali está dormindo.', 'Escolhi um para ser meu amigo. É o que nada sozinho.'],
  mu_jardim: ['Se ficar bem quieto, uma pousa em você.', 'O barulho da cachoeira me dá sono. Do bom.', 'Contei sete borboletas. Ou foi a mesma, sete vezes.', 'Que cheiro de terra molhada!', 'O casulo mexeu? Eu vi mexer!'],
  mu_tempo: ['Eu passo embaixo dele de cabeça baixa. Vai que acorda.', 'E pensar que tudo isso andou por aqui...', 'A preguiça era deste tamanho? E eu com preguiça de levantar.', 'Quantos cachorros-quentes ele comia por dia?', 'Cada passo no tapete vale milhões de anos. Já cansei!'],
  mu_pedras: ['Parece o céu, só que embaixo da terra.', 'Eu fico com a cor de cada pedra na mão. Olhe!', 'Isso tudo saiu do Cafundó?', 'Fale baixo. Pedra também descansa.'],
};
const MusGente = {
  L: [],
  // onde ficar para olhar uma peça: na frente dela, sem esbarrar em nada
  frente(p) { for (const [dx, dz] of [[0, p.hz + 0.62], [0.7, p.hz + 0.62], [-0.7, p.hz + 0.62], [0, p.hz + 1], [p.hx + 0.6, 0], [-p.hx - 0.6, 0], [0, -p.hz - 0.6]]) { const x = p.x + dx, z = p.z + dz; if (!Dentro.bloq(Dentro.X + x, z, 0.3)) return [x, z, Math.atan2(p.x - x, p.z - z)]; } return null; },
  quantos() { const h = S.time, id = Dentro.on; if (h < 8.5 || h > 20.5) return 0; const n = id === 'museu' ? Museu.n() : id === 'mu_aguas' ? PEIXES.filter(p => Museu.tem('p:' + p.id)).length * 2 : id === 'mu_jardim' ? INSETOS.filter(b => Museu.tem('i:' + b.id)).length * 2 : id === 'mu_tempo' ? Fossil.n() + 6 : Pedras.n() * 2; return Math.min(TV.leve && TV.leve() ? 3 : 5, 1 + Math.round(n / 9) + (Feira.hoje() ? 1 : 0)); },
  // um vizinho que já fechou a loja passa por aqui. Fica duas horas na mesma sala, e quem procurar por ele sabe onde está
  visita() { const h = S.time; if (h < 9 || h > 21 || S.lv < 3) return null; const r = mulberry32(S.day * 53 + (h / 2 | 0)), L = Object.keys(VIZ).filter(id => id !== 'helena' && !Viz.lug0(id) && Viz.d(id).h > 0); if (!L.length || r() < 0.3) return null; const A = ['museu', 'mu_aguas', 'mu_jardim', 'mu_tempo'].concat(Pedras.abriu() ? ['mu_pedras'] : []); return [L[(r() * L.length) | 0], A[(r() * A.length) | 0]]; },
  nasce() {
    this.L = []; this.ft = 3; const n = this.quantos(); let cr = 0; for (let i = 0; i < n; i++) { const k = cr < 2 && Math.random() < 0.34, [l, w] = k ? Elenco.crianca('e', (i * 2 + S.day) % 6) : Elenco.faz((i * 5 + S.day * 3 + Dentro.on.length) % 24); if (k) cr++; this.poe(new Passante(l, w, k ? 0.78 : 1), k ? 1.25 : 0.8 + Math.random() * 0.3, k); }
    const q = this.visita(), v = q && q[1] === Dentro.on && q[0]; if (v) { const G = GENTE[v], p = new Person(G.l, vestido(G.w)); p.vivo = 1; this.poe(p, 1, 0, v); }
  },
  poe(p, v, k, id) { for (let i = 0; i < 40; i++) { const x = 1 + Math.random() * (Dentro.W - 2), z = 1 + Math.random() * (Dentro.D - 2.4); if (Dentro.bloq(Dentro.X + x, z, 0.35) || dist(x, z, P.x - Dentro.X, P.z) < 1 || Dentro.on === 'museu' && (z < 5 || Math.abs(x - Mus.bal[0]) < 3.4 && z < 9.4)) continue; const o = { p, x, z, v, k, id, ry: Math.random() * TAU, w: Math.random() * 4, pt: null }; Dentro.g.add(p.g); p.g.position.set(x, 0, z); this.L.push(o); return o; } },
  destino(o) { const L = Dentro.pts.filter(p => p.ic !== 'sair' && p.ic !== 'cadeira' && !(Dentro.on === 'museu' && (p.z < 5 || p.ic === 'msg')) && (p.k ? p.k[0] === 'e' || Museu.tem(p.k) : 1) && Math.abs(p.x - o.x) < 16); if (!L.length) return null; const l = this.frente(pick(L)); if (!l || this.L.some(q => q !== o && q.al && dist(q.al[0], q.al[1], l[0], l[1]) < 0.7)) return null; return l; },
  passo(dt) {
    for (const o of this.L) {
      let v = 0; const dp = dist(o.x, o.z, P.x - Dentro.X, P.z);
      if (o.pt && o.pt.length) { const [X, z] = o.pt[0], x = X - Dentro.X, d = dist(o.x, o.z, x, z); if (d < 0.1) { o.pt.shift(); if (!o.pt.length) { o.pt = null; o.w = 4 + Math.random() * 7; o.ry = o.al[2]; } } else if (dp < 0.62 && Math.cos(angTo(o.ry, Math.atan2(P.x - Dentro.X - o.x, P.z - o.z))) > 0.3) { v = 0; o.pr = (o.pr || 0) + dt; if (o.pr > 1.6) { o.pr = 0; o.pt = null; o.w = 0.4; } } else { v = o.v; o.pr = 0; const s = Math.min(d, v * dt); o.x += (x - o.x) / d * s; o.z += (z - o.z) / d * s; o.ry = Math.atan2(x - o.x, z - o.z); } }
      else if ((o.w -= dt) < 0) { o.w = 0.7; const l = !this.pc && this.destino(o); if (l) { this.pc = 0.12; const c = Dentro.caminho(Dentro.X + o.x, o.z, Dentro.X + l[0], l[1], 0.2); if (c && c.length) { o.al = l; o.pt = c; } } }
      if (o.id && !v && dp < 2.4) o.p.mira(Math.atan2(P.x - Dentro.X - o.x, P.z - o.z)); else if (o.id) o.p.mira(null);
      o.p.g.position.set(o.x, 0, o.z); o.p.gira(dt, o.ry); o.p.anim(dt, v);
    }
    this.pc = Math.max(0, (this.pc || 0) - dt); if (mode === 'play' && !Talk.who && !Balcao.J && (this.ft -= dt) < 0) { this.ft = 7 + Math.random() * 7; const L = this.L.filter(o => !o.pt && dist(o.x, o.z, P.x - Dentro.X, P.z) < 6); if (L.length) this.diz(pick(L)); }
  },
  fala(o) { const N = Object.keys(S.mu || {}).filter(k => S.mu[k] >= S.day - 2 && Dentro.pts.some(p => p.k === k || k[0] === 'f' && p.k === 'e:' + (FOSB[k.slice(2)] || {}).es)); if (N.length && Math.random() < 0.45) { try { return `${Museu.nome(pick(N))}! Foi você que trouxe? Que coisa!`; } catch (e) { /* peça que não existe mais */ } } return pick(MUFALA[Dentro.on] || MUFALA.museu); },
  diz(o, t) { const id = Dentro.on; o.p.do('aceno', '', 0.9); say(() => Dentro.on === id && this.L.includes(o) ? [o.x + Dentro.X, o.z] : null, t || this.fala(o)); },
  // tocar em alguém: a pessoa olha e responde
  toca(at) { const q = at(0.8); for (const o of this.L) if (Math.abs(q[0] - Dentro.X - o.x) < 0.5 && Math.abs(q[1] - o.z) < 0.7) { o.ry = Math.atan2(P.x - Dentro.X - o.x, P.z - o.z); o.pt = null; o.w = 3; this.diz(o); return true; } return false; },
};
// todas as salas do museu ganham visitas, um aviso na chegada e um brilho no que acabou de ser doado
MusGente.veste = id => {
  const L = Dentro.LUG[id], m = L.monta, p = L.passo, t = L.toca;
  L.monta = function (D) { m.call(this, D); if (id !== 'museu') Balcao.p = null; MusGente.nasce(); Mus.nv = D.pts.filter(q => q.k && (S.mu && S.mu[q.k] === S.day || q.k[0] === 'e' && ESQB[q.k.slice(2)].pt.some((_, i) => S.mu && S.mu['f:' + q.k.slice(2) + i] === S.day))); };
  L.passo = function (dt) { p.call(this, dt); MusGente.passo(dt); if (id === 'museu') Balcao.passo(dt); if (Museu.xic) { if (!Dentro.senta) { Museu.xic = 0; P.body.leva(null); } else if ((Museu.xt -= dt) < 0) { Museu.xt = 0.5; spark(P.x + 0.1, 1.35, P.z + 0.3, [0xffffff, 0xf0e8dc], 1, { s: 0.05, up: 0.7, r: 0.05, g: -0.1, l: 1 }); } } if (Mus.nv && Mus.nv.length && (Mus.nt = (Mus.nt || 0) - dt) < 0) { Mus.nt = 0.22; const q = pick(Mus.nv); spark(Dentro.X + q.x + (Math.random() - 0.5) * q.hx * 2, 0.6 + Math.random() * (q.alt || 1), q.z + 0.3, [0xffe27a, 0xffffff], 1, { s: 0.1, up: 0.5, r: 0.06, g: 0.1, l: 0.8 }); } };
  L.toca = function (x, z, at) { return MusGente.toca(at) || (t ? t.call(this, x, z, at) : false); };
};
['museu', 'mu_aguas', 'mu_jardim', 'mu_tempo', 'mu_pedras'].forEach(MusGente.veste);
{ const C = { mu_aguas: () => ['Ala das Águas', PEIXES.filter(p => !p.nv && Museu.tem('p:' + p.id)).length, PEIXES.filter(p => !p.nv).length, 'peixes'], mu_jardim: () => ['Jardim das Borboletas', INSETOS.filter(b => !b.nv && Museu.tem('i:' + b.id)).length, INSETOS.filter(b => !b.nv).length, 'insetos'], mu_tempo: () => ['Salão do Tempo', Fossil.n(), Fossil.tot(), 'fósseis'], mu_pedras: () => ['Sala das Pedras', Pedras.n(), Pedras.tot(), 'pedras'] }; for (const id in C) Dentro.LUG[id].chega = () => { const [a, n, t, u] = C[id](); setTimeout(() => { if (Dentro.on === id && mode === 'play') toast(`${a}: ${n} de ${t} ${u}.`); }, 700); }; }
Viz.onde = (f => function (id) { const v = MusGente.visita(); return v && v[0] === id ? 'No museu, ' + { museu: 'no saguão', mu_aguas: 'na Ala das Águas', mu_jardim: 'no Jardim das Borboletas', mu_tempo: 'no Salão do Tempo', mu_pedras: 'na Sala das Pedras' }[v[1]] : id === 'helena' && S.time >= 9 && S.time < 18 && !Viz.lug0(id) ? 'No museu, no balcão' : f.call(this, id); })(Viz.onde);
