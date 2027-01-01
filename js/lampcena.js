'use strict';
// ============================================================
// lampcena.js — as cenas das luzes: o porquê, contado na varanda; cada lampião aceso com as mãos; e a noite em que o vale inteiro acende (3.50)
//   A primeira cena é CAPH.cida.luzes (chamada por Ensina, como toda novidade). As outras são CAPH[quem]['lz_<id>'], todas do mesmo jeito: chegar, ouvir, acender, olhar
//   LAMF[id] = [o que a pessoa diz antes de acender, o que diz depois]. Depois da cena abre o quadro do vale (Lampi.mostra), com a luz nova acendendo
// ============================================================
// o lampião de cada luz do vale: gancho de ferro, lanterna de latão e, no pé, um canteirinho. Apagado, o vidro está cinza e só há folhas; aceso, elas dão flor
for (const a of [0, 1]) model('lampv' + a, g => {
  for (let i = 0; i < 7; i++) { const q = i / 7 * TAU; g.s(0.085 + (i % 3) * 0.012, Math.sin(q) * 0.2, 0.05, Math.cos(q) * 0.17, [PAL.stone, PAL.stoneD, 0xb9b0a0][i % 3], { det: 1, sy: 0.75 }); }
  g.c(0.17, 0.2, 0.09, 0, 0.02, 0, 0x6b4426, { seg: 8 }); for (let i = 0; i < 6; i++) { const q = i / 6 * TAU + 0.4, x = Math.sin(q) * 0.13, z = Math.cos(q) * 0.11; g.s(0.07, x, 0.15, z, a ? [0x3f8f3f, 0x62b04a] : [0x5b7a4c, 0x76935a], { det: 1 }); if (a) g.s(0.034, x * 1.12, 0.2 + (i % 2) * 0.03, z * 1.12 + 0.03, i % 2 ? 0xfff4d0 : 0xffc62e, { det: 1 }); }
  g.c(0.042, 0.062, 1.62, 0, 0.1, 0, FERROV, { seg: 7 }); for (const y of [0.42, 1.18]) g.c(0.072, 0.072, 0.05, 0, y, 0, LATAOV, { seg: 7 });
  for (let i = 0; i < 9; i++) { const q = i * 1.35, y = 0.24 + i * 0.1; g.s(0.05 - i * 0.002, Math.sin(q) * 0.065, y, Math.cos(q) * 0.06, a ? [0x3f8f3f, 0x6cbc4e] : [0x5b7a4c, 0x76935a], { det: 0 }); if (a && i % 3 === 1) g.s(0.03, Math.sin(q) * 0.09, y + 0.04, Math.cos(q) * 0.08 + 0.02, 0xffc62e, { det: 1 }); }
  curvo(g, [[0, 1.68], ...arcoF(0, 0.38, 1.78, 0.2, 7)], 'x', 0.055, FERROV[1]); curvo(g, [[0.03, 1.4], [0.13, 1.5], [0.16, 1.62], [0.08, 1.66]], 'x', 0.036, FERROV[1]); g.b(0.028, 0.12, 0.028, 0.38, 1.68, 0, FERROV[0], { r: 0 });
  lantF(g, 0.38, 1.1, 0, 1, a ? { t: [0xb87f22, 0xe8b84a] } : { v: 0x8d969c, ap: 1 }); g.ao(0.26, 0.86);
});
const LAMF = {
  banca: ['Lembra que ninguém parava aqui? Hoje teve gente fazendo fila por causa do seu trigo.', 'Olha como dá para ver de longe! Amanhã vai ter quem pare só para perguntar o que é isso.'],
  celeiro: ['Contei os pregos deste telhado. Todos da sua mão, com ferro daqui. Eu só fiquei olhando e dando palpite.', 'Celeiro aceso é promessa de colheita. O Firmino dizia isso. Ou fui eu que inventei agora.'],
  forno: ['Sabe há quanto tempo eu não sentia este cheiro no terreiro? Pão para uma pessoa só não tem graça.', 'Pronto. Agora, quando alguém perguntar onde tem pão quente, é só apontar para a luz.'],
  moinho: ['Farinha daqui, pão da minha mãe, e um bolo que a Cida jurava ter esquecido. Eu quase não acreditei.', 'Com a luz acesa, dá para ver as pás de lá da venda. Não vou precisar mais atravessar a serra.'],
  posto: ['Ontem o motorista me perguntou se este lugar era novo. Eu disse que não. Só estava dormindo.', 'Pode parar, caminhão! Aqui tem gente trabalhando!'],
  oficina: ['Faz anos que eu acendo só a lanterna do bolso. Com serviço na porta, ela não dá conta.', 'Agora sim, dá para achar parafuso no chão. E olha que tem parafuso, viu?'],
  lojas: ['Eu ensaiei dizer que ia embora. Aí entrou freguês, e depois outro. Você começou essa mania.', 'Ficou lindo! Amanhã eu mudo a vitrine inteira só para combinar com a luz.'],
  lago: ['O Firmino sentava bem aqui. Ele dizia que o peixe gosta de companhia, mas não de conversa.', 'Olha a luz tremendo na água. Era assim mesmo. Obrigada por trazer de volta.'],
  museu: ['Uma escola inteira cabe aí dentro agora, e ainda sobra vitrine. Eu parei de falar baixo de tristeza. Agora é só por costume.', 'Pronto. Museu com luz acesa não é um lugar de coisa velha. É um lugar de gente curiosa.'],
  praca: ['Eu fiz as contas. Praça vazia custa caro para todo mundo. Praça cheia, não sei calcular.', 'Vou anotar na planilha: “luz da praça, acesa”. Na coluna da coragem.'],
  parada: ['Está vendo aqueles três ali? Eu vi os pais deles irem embora por esta mesma estrada.', 'Agora, quem descer de noite já sabe para que lado fica a casa.'],
  tempero: ['A panela nunca foi o problema. Faltava era gente do outro lado da mesa.', 'Janela acesa é o melhor cardápio que existe. Entra quem está com fome e quem está só passando.'],
  lavra: ['De noite eu ouvia a água pingando lá embaixo e pensava: que lugar mais sozinho. Não é mais.', 'Daqui para a frente, quem subir cansado vai ver esta luz primeiro.'],
  forja: ['Eu disse que você tinha mão para isso. Pode perguntar para quem quiser. Bom, pergunta só para mim.', 'Olha o brilho no ferro! O vale todo vai acertar o relógio pela sua bigorna.'],
  janelas: ['Cada janela destas eu conheço pelo nome. E agora todas conhecem você.', 'Vamos deixar esta aqui, no meio da rua. Assim ninguém erra a porta, e se errar, entra do mesmo jeito.'],
  curral: ['Criança pequena e bicho novo dão o mesmo trabalho e a mesma alegria.', 'Agora eu vejo daqui da estrada se está todo mundo dormindo. Que sossego.'],
  campo: ['Isto aqui era mato até a cintura. Eu perdi um boné ali em mil novecentos e lá vai bolinha.', 'Dá para trabalhar até mais tarde! Mas não vai, tá? Terra também dorme.'],
  fabricas: ['Eu guardei uma lata daquelas antigas, com nome de cidade que eu nunca vi. Hoje pus uma sua do lado.', 'Vale com chaminé acesa não vende só colheita. Vende capricho.'],
};
// ---------- como o lampião aparece no vale: pronto para acender, ou já aceso ----------
for (const q of LAMP) if (q.id !== 'serra') Memoria.C['lz_' + q.id] = {
  get x() { return Lampi.lugar(q.id)[0]; }, get z() { return Lampi.lugar(q.id)[1]; }, vl: () => Lampi.on(q.id) || Lampi.prontas().includes(q.id), on: () => 1, get luz() { return Lampi.on(q.id) ? [[0.46, 0, 3.6, 2.9, 1.7, 1.15]] : []; },
  monta(o) { o.lz = Lampi.on(q.id) ? 1 : 0; o.poe('lampv' + o.lz, 0, 0, 0, 1.2); /* sem parede: caminhão, trator e gente passam sem prender */ },
};
POI.push(Object.defineProperties({ id: 'lampi', r: 1.7, td: 1.5, t: () => 'Acender', ic: 'lampada', on: () => Lampi.prontas().length > 0 && mode !== 'title', f: () => Lampi.vai(Lampi.perto()) }, { x: { get: () => { const k = Lampi.perto(); return k ? Lampi.lugar(k)[0] : -999; } }, z: { get: () => { const k = Lampi.perto(); return k ? Lampi.lugar(k)[1] + 0.3 : -999; } } }));
{
  const luzNo = (x, z) => [[x + 0.46, z, 3.8, 3, 1.7, 1.2]];
  const base = (quem, id, k, o) => { if (!CAPH[quem]) CAPH[quem] = {}; CAPH[quem][k] = Object.assign({ ic: 'lampv1', icb: 'lampada', sempulo: 1, fica: 1, h: [0, 24], hc: 18.9, cz: -0.9, onde: 'no vale', sub: 'As luzes do vale', cap: { t: LAMPB[id].nm }, mundo: () => { const p = Lampi.lugar(id); return [p[0], p[1]]; }, area: [-3.4, -5.6, 3.4, 2.8], z: 0.72, alto: 0.5, p: [1, 1.1, Math.PI], a: [-1.15, 0.95, 1],
    premia() { Lampi.acende(id); }, depois: () => Lampi.mostra(id) }, o); };
  const acende = async (c, t) => { const p = c.cena.p, la = p[0] < 0 ? -1 : 1; await c.tarefa(t || 'Acenda o lampião', 'lampada', [{ x: 0.95 * la, z: 0.75, ox: 0.46, oz: 0, hx: 0.2, hz: 0.15, mk: 2.6, t: 'Acender', a: { k: 'usa', n: 2, d: 0.55, som: 'tique', cor: [0xffe29a, 0xffb43a], y: 1.3 } }]); c.tira('lz'); c.poe('lz', 'lampv1', 0, 0, { s: 1.2 }); c.luz = luzNo(c.ox, c.oz); c.brilha(); Snd.play('meta'); buzz([14, 40, 14]); spark(c.ox + 0.46, 1.6, c.oz + 0.1, [0xffe29a, 0xfff6d6, 0xffb43a], 9, { s: 1, up: 1.4, r: 0.05, l: 0.8 }); P.body.sente('feliz', 4); await c.espera(0.3); c.foco(0, c.cena.cz); c.hora(20.2, 3.6); await c.espera(1.6); };
  for (const q of LAMP) { const F = LAMF[q.id]; if (!F) continue;
    base(q.quem, q.id, 'lz_' + q.id, { p: q.p0 ? [...q.p0, Math.PI] : [1, 1.1, Math.PI], a: q.a0 || [-1.15, 0.95, 1], cz: q.cz === undefined ? -0.9 : q.cz, ini(c) { c.h = 19.1; c.foco(0, this.cz); c.poe('lz', 'lampv0', 0, 0, { bate: [0.13, 0.13], s: 1.2 }); }, async f(c) { const A = c.A[q.quem]; await c.espera(0.5); A.faz('aceno', '', 0.9); await c.fala(q.quem, F[0], null, 'pensa'); await acende(c); await c.fala(q.quem, F[1], null, 'feliz'); await c.espera(1.3); } });
  }
  // ---------- a primeira noite: por que tudo isto ----------
  model('lz_cad', g => { g.b(0.4, 0.08, 0.3, 0, 0, 0, [0x6e2c1c, 0x9a4430], { r: 0.01 }); g.b(0.36, 0.06, 0.27, 0.01, 0.01, 0, 0xf6ead0, { r: 0 }); g.b(0.4, 0.02, 0.3, 0, 0.075, 0, [0x7a3422, 0xa84e36], { r: 0 }); g.b(0.03, 0.085, 0.32, 0.08, 0.003, 0, 0xd8483a, { r: 0 }); });
  base('cida', 'varanda', 'luzes', {
    cap: { t: 'As luzes do vale' }, sub: 'Na sua varanda', ini(c) { c.h = 18.9; c.foco(0, -0.9); c.poe('lz', 'lampv0', 0, 0, { bate: [0.13, 0.13], s: 1.2 }); c.A.cida.leva('lz_cad'); },
    async f(c) {
      const A = c.A.cida, novo = S.mi < 0; await c.espera(0.6); await c.fala('cida', novo ? 'Senta aqui comigo um minutinho, que o dia já rendeu. Está vendo lá longe, depois da ponte?' : 'Vem cá um minutinho. Fui arrumar o armário e achei uma coisa que é sua. Mas primeiro, olha lá para longe.', null, 'feliz'); A.olha = 0; A.ry = 2.5; c.hora(19.3, 7);
      await c.fala('cida', 'Toda noite, o seu avô Firmino sentava nesta varanda e contava as luzes do vale. Em noite boa, dava vinte.', null, 'pensa'); await c.fala('cida', 'Quando a roça dele parou, o resto foi parando junto. Sem trigo não tinha pão. Sem pão, ninguém descia para a praça. E cada pessoa que ia embora apagava uma luz.', null, 'triste');
      A.olha = 'p'; A.leva(0); A.faz('entrega', '', 0.6); c.leva('lz_cad'); c.som('fita'); await c.fala('cida', 'Ele anotava tudo aqui, neste caderno. Agora ele é seu. Lê para mim o que está na última página?', null, 'feliz'); P.body.do('pensa', '', 1.2); await c.fala('', '“Hoje contei três. Falta a mais importante: a da casa onde um dia vai morar quem eu espero. Já deixei o gancho pronto.”'); c.leva(0);
      await c.fala('cida', 'O gancho é este, meu bem. A luz é a sua.', null, 'feliz'); await acende(c, 'Acenda a luz da sua varanda'); const n = Lampi.jaFeitas().length;
      if (!novo && n) { A.olha = 0; A.ry = 2.4; await c.fala('cida', 'Espera aí. Olha lá embaixo! Tem outra. E outra! Foi você, esse tempo todo, e a gente nem parou para contar.', null, 'surpresa'); }
      else await c.fala('cida', 'Uma! Faltam dezenove. E não é com dinheiro que elas acendem, é com o que sai da sua terra: pão, serviço, visita, conversa. Uma coisa puxa a outra.', null, 'feliz');
      A.olha = 'p'; await c.fala('cida', novo || !n ? 'Quando ficar na dúvida do que fazer, abre o caderno e olha o vale. O que estiver escuro está esperando você.' : 'As que ainda estão escuras estão esperando você. Está tudo no caderno: é só tocar no seu nível.', null, 'feliz');
    },
    premia() { const D = Lampi.d(), r = []; if (!Lampi.on('varanda')) { Lampi.acende('varanda'); if (S.mi >= 0) for (const id of Lampi.jaFeitas()) { D.a[id] = S.day || 1; r.push(id); } } Lampi.ult = ['varanda', 0, r]; Lampi.nn = Lampi.n(); Ensina.d().v.luzes = S.day || 1; Lampi.pt = 0; }, depois: () => Lampi.mostra('varanda'), sai() { Ensina.d().v.luzes = S.day || 1; },
  });
  // ---------- a última: quem vinha de longe viu o vale inteiro aceso ----------
  base('vo', 'serra', 'lz_serra', {
    cap: { t: 'Vinte' }, sub: 'Na sua varanda', p: [1.1, 1.1, Math.PI], a: [-0.8, 1, 0.8], ini(c) { c.h = 19.3; c.foco(0, -0.9); c.ator('cida', -2.1, 1.15, 0.9); c.poe('lz', 'lampv1', 0, 0, { bate: [0.13, 0.13], s: 1.2 }); c.luz = luzNo(c.ox, c.oz); },
    async f(c) {
      const V = c.A.vo, C = c.A.cida; await c.espera(0.6); await c.fala('vo', 'Eu vinha cochilando no ônibus. Aí o motorista diminuiu, bem na curva da serra, e disse: “seu Quim, olha isso”.', null, 'feliz'); await c.fala('vo', 'O vale inteiro aceso. Pedi para ele parar. Desci e pendurei a minha ali mesmo, na curva. É a única que eu alcanço sem escada.', null, 'surpresa');
      V.olha = 0; V.ry = 2.5; C.olha = 0; C.ry = 2.4; P.ry = 2.6; await c.fala('cida', 'Conta com a gente, meu bem. Do jeito que ele fazia. Em voz alta.', null, 'feliz'); c.hora(19.9, 7); await c.tarefa('Conte as luzes', 'olho', [{ x: 1.2, z: 1.3, oz: 3, hx: 0.4, hz: 0.2, mk: 1.8, n: 3, t: 'Contar', a: { k: 'pensa', n: 1, d: 0.9, som: 'tique' } }]); P.body.sente('feliz', 6);
      await c.fala('cida', 'Vinte! Do jeitinho que ele contava.', null, 'feliz'); await c.fala('vo', 'Passei a vida achando que tinha perdido aquele ônibus. Olhando daqui, acho que ele só estava esperando você.', null, 'feliz'); await c.fala('', 'Na página seguinte do caderno, a Vó Cida escreveu com a letra tremida: “Hoje contamos vinte. A mais importante chegou primeiro.”'); V.olha = 'p'; C.olha = 'p'; await c.fala('vo', 'Agora me diz: o que tem para jantar? Uma casa cheia de gente precisa de uma mesa grande.', null, 'feliz');
    },
  });
}
// ---------- Ensina: a Dona Cida vem chamar quando chega a hora ----------
ENSI.luzes = { nm: 'As luzes do vale', ic: 'lampada', c: '#c8862a', quem: 'cida', chama: 'Vem cá na varanda! Quero te mostrar uma coisa.', falta: () => !Lampi.viu(), quer: () => (S.mi >= 0 || S.plots.some(Boolean) && !Comeco.falta('roca:1')) && S.bal === 4, resumo: 'Tudo o que sai da sua fazenda acende uma luz do vale.', passos: [], fim: '' }; Ensina.K = ['luzes', ...Ensina.K];
// ---------- o quadro do vale ----------
Object.assign(Lampi, {
  v: '', // a luz aberta no caderno
  ids() { return LAMP.map(q => q.id); }, acesas(menos) { const o = {}; for (const q of LAMP) if (this.on(q.id) && !(menos || []).includes(q.id)) o[q.id] = 1; return o; },
  aberta() { if (LAMPB[this.v]) return this.v; const m = Guia.meta(); return this.de(m) || (LAMP.find(q => !this.on(q.id)) || LAMP[0]).id; },
  // pinta dentro de uma caixa. novas: luzes que acendem uma de cada vez, com um respiro entre elas
  pinta(cx, novas, fim) {
    const w = cx.clientWidth, h = cx.clientHeight; if (!w || !h) return; const { W, H, u } = Vista.mede(w, h), poe = o => { const c = Vista.quadro(W, H, o); c.className = 'lzc'; c.style.width = W * u + 'px'; c.style.height = H * u + 'px'; const v = cx.querySelector('.lzc'); if (v) v.replaceWith(c); else cx.insertBefore(c, cx.firstChild); }; const vez = ++this.pop, L = (novas || []).slice(); poe(this.acesas(L));
    const pisca = () => { let p = cx.querySelector('.lzp'); if (!p) { p = document.createElement('i'); p.className = 'lzp'; cx.appendChild(p); } const q = Vista.L[this.v]; p.hidden = !q; if (q) { p.style.left = q.x * 100 + '%'; p.style.top = (q.y - (this.v === 'varanda' ? 0.02 : 0.03)) * 100 + '%'; } }; if (!novas) { pisca(); return; }
    const vai = () => { if (vez !== this.pop || !cx.isConnected) return; const id = L.shift(); if (!id) { if (fim) fim(); return; } this.v = id; poe(this.acesas(L)); pisca(); Snd.play(L.length ? 'colhe' : 'meta'); buzz(8); setTimeout(vai, L.length > 6 ? 420 : 700); }; setTimeout(vai, 900);
  },
  toca(cx, e) { const r = Stage.ret(cx), p = Stage.tela(e.clientX, e.clientY), x = (p.x - r.x) / r.w, y = (p.y - r.y) / r.h; let b = '', bd = 1e9; for (const k in Vista.L) { const q = Vista.L[k], d = Math.hypot((q.x - x) * 1.35, q.y - 0.03 - y); if (d < bd) { bd = d; b = k; } } if (!b || b === this.v) return; this.troca(b); },
  troca(id) { this.v = id; Snd.play('ui'); if (!Phone.on) return; Phone.draw(); const s = document.querySelector('#ph-view .scr'); if (s) s.scrollTop = 0; },
  // a folha da direita: que luz é esta, por que apagou, o que falta
  folha() {
    const id = this.aberta(), q = LAMPB[id], i = LAMP.indexOf(q), on = this.on(id), ok = !on && this.prontas().includes(id), nm = (GENTE[q.quem] || PEOPLE[q.quem]).nm, seg = Guia.meta(), aq = !on && this.de(seg) === id, fs = on || !aq || !seg.rm ? -1 : q.p.findIndex(([k, n]) => k === seg.k && n === seg.n), f = on ? -1 : fs < 0 ? this.falta(q) : fs, c = q.cam && CAMH[q.cam];
    const passo = ([k, n], j) => { const m = this.passoM(q, j), dn = on || this.feito(q, j), v = Math.min(n, Math.max(0, this.vale(k))); return `<div class="${dn ? 'dn' : j === f ? 'cu' : ''}"><i>${dn ? svg('ok') : j + 1}</i><span>${m.t}</span>${!dn && n > 1 && v ? `<b>${fmt(v)}/${fmt(n)}</b>` : ''}</div>`; };
    const mais = (q.m || []).map(k => this.meta1(k)).filter(Boolean), bt = on ? '' : ok ? `<button class="pr" data-a="lampi" data-p="vai" data-id="${id}">Acender</button>` : id === 'serra' ? '' : aq ? `${S.lzs === id ? '<button class="btn sm" data-a="lampi" data-p="larga">Parar</button>' : ''}<button class="pr" data-a="lampi" data-p="leva">Me leve lá</button>` : S.mi >= 0 ? `<button class="pr" data-a="lampi" data-p="segue" data-id="${id}">Quero esta</button>` : '';
    return `<div class="card lzd ${on ? 'on' : ''}"><div class="lzh"><img alt="" src="${icon('f:' + q.quem + (on ? ':feliz' : ''))}"><div><small>Luz ${i + 1} de ${LAMP.length}${on ? ' · acesa' : ` · com ${nm}`}</small><b>${q.nm}</b></div></div><p>${on ? q.mu : q.ap}</p><div class="lzl">${q.p.map(passo).join('')}</div>${bt ? `<div class="ln"><span></span><span class="cmg">${bt}</span></div>` : ''}</div>${mais.length ? `<div class="lzm"><p class="sec">${on ? 'Para ir além' : 'Depois de acesa'}</p>${mais.map(m => { const dn = !!(S.mf && S.mf.includes(midM(m))) || missionVal(m.k) >= m.n; return `<div class="${dn ? 'dn' : ''}"><i>${dn ? svg('ok') : svg('estrela')}</i><span>${m.t}</span></div>`; }).join('')}</div>` : ''}${c ? Caminho.tela(q.cam) : ''}`;
  },
  tela() {
    const n = this.n(), u = unlocksAt(S.lv + 1), id = this.aberta(), viu = this.viu(); this.v = id;
    const esq = `<div class="lze"><div class="lzv"></div><div class="lzr"><button class="btn sm" data-a="lampi" data-p="ant" aria-label="Luz anterior">${svg('dir')}</button><span>${viu ? `<b>${n}</b> de ${LAMP.length} luzes acesas` : 'O vale ainda está no escuro'}</span><button class="btn sm" data-a="lampi" data-p="prox" aria-label="Próxima luz">${svg('dir')}</button></div></div>`;
    return `${esq}<div class="lvc"><div class="medal"><b>${S.lv}</b></div><div class="tx"><b>${titleFor(S.lv)}</b><span>${fmt(S.xp)} de ${fmt(xpNeed(S.lv))} de experiência</span><div class="bar"><i style="width:${S.xp / xpNeed(S.lv) * 100}%"></i></div></div></div>${u.length ? `<div class="lzu"><p class="sec">No nível ${S.lv + 1} você libera</p><div class="ulist sm">${u.map(x => `<div>${bigIcon(x.ic)}<span>${esc(x.nm)}</span></div>`).join('')}</div></div>` : ''}${Comeco.cartao()}${this.folha()}`;
  },
  clica(p, id) {
    if (p === 'ant' || p === 'prox') { const L = this.ids(), i = L.indexOf(this.aberta()); this.troca(L[(i + (p === 'prox' ? 1 : L.length - 1)) % L.length]); } else if (p === 'segue') this.segue(id); else if (p === 'larga') { Snd.play('ui'); this.larga(); Phone.draw(); } else if (p === 'leva' || p === 'vai') { if (p === 'vai') { this.pref = id; Comeco.dx = null; } const k = this.pronta(); if (p === 'vai' && k) { const [x, z] = this.lugar(k); if (dist(P.x, P.z, x, z) < 2.4 && !Dentro.on && !P.veh) { Phone.close(true); this.vai(k); return; } } Guia.on = -1; Guia.ir(); }
  },
  // ---------- depois da cena: o vale visto da varanda, com a luz nova ----------
  mostra(id) {
    const q = LAMPB[id], r = this.ult && this.ult[0] === id ? this.ult : [id, 0], ja = r[2] || [], n = this.n(), novas = [id, ...ja], tudo = n === LAMP.length; this.v = id; saveLocal(); if (n % 5 === 0 || tudo) Confete.solta(tudo ? 140 : 60);
    sheet(`<div class="lzs"><div class="lzv"><div class="lzt"><h2><b>${n - ja.length}</b> de ${LAMP.length} luzes</h2><p class="lzn">${tudo ? 'O vale inteiro' : ja.length ? 'E estas já eram suas' : q.nm}</p><p>${ja.length ? 'Só faltava alguém parar para contar.' : q.mu}</p></div></div><div class="lzf"><span>${r[1] ? `<b>+${rs(r[1])}</b>` : ''}</span><button class="btn go" data-s="x">${tudo ? 'Que noite' : 'Continuar'}</button></div></div>`, { c: 'xl lzj', f: () => { this.pop++; closeSheet(); this.dica(id); } });
    const cx = document.querySelector('.lzs .lzv'); if (cx) this.pinta(cx, novas, () => { const h = document.querySelector('.lzs h2 b'); if (h) h.textContent = n; }); if (ja.length) { let k = n - ja.length; const t = setInterval(() => { const h = document.querySelector('.lzs h2 b'); if (!h || k >= n) { clearInterval(t); return; } h.textContent = ++k; }, ja.length > 6 ? 420 : 700); }
  },
  // no jogo a dois: quem não estava na cena fica sabendo
  olha() { if (!Duo.socio()) this.vira(); const n = this.n(); if (this.nS === S && this.nn < n && !Cap.on && Duo.on) { const q = LAMP.filter(q => this.on(q.id)).sort((a, b) => S.lz.a[b.id] - S.lz.a[a.id])[0]; if (q) note({ app: 'metas', ic: 'lampada', t: `Mais uma luz: ${n} de ${LAMP.length}`, x: 'O vale está acendendo de novo.', f: () => openApp('metas', { tab: 'caminho', now: 1, lug: 1 }) }); } this.nS = S; this.nn = n; },
  dica(id) { if (id === 'varanda' && S.mi >= 0) setTimeout(() => { if (mode === 'play' && !sheetOn) { this.v = ''; openApp('metas', { tab: 'caminho', now: 1, lug: 1 }); } }, 350); else if (S.mi < 0) toast('O caderno guarda o vale inteiro: toque no seu nível.'); },
});
// ---------- ligações com o resto do jogo ----------
{
  Duo.MEU.add('lzs'); const mv = missionVal; missionVal = function (k) { if (k.startsWith('lz:')) return Lampi.on(k.slice(3)) ? 1 : 0; const v = Lampi.val(k); return v === undefined ? mv(k) : v; };
  const ac = () => { const id = Lampi.pronta(); return id && (id === 'varanda' ? Ensina.viu('luzes') : 1) ? Lampi.meta() : null; }, gi = Guia.id, gp = Guia.passo0, cm = checkMission;
  Guia.meta = () => ac() || Ensina.meta() || Caminho.meta() || Lampi.seg() || Comeco.meta() || MISSIONS[S.mi]; Guia.id = function () { const a = ac(); if (a) return a.k; if (Ensina.meta() || Caminho.meta()) return gi.call(this); const s = Lampi.seg(), c = !s && Comeco.meta(); return s ? 'sg:' + s.lz + ':' + s.k + s.n : c ? 'rm:' + (c.rm || '') + ':' + c.k + c.n : S.mi; };
  Guia.passo0 = function () { if (!Field.cam) { const m = this.meta(); if (m && missionVal(m.k) < m.n && !m.ens && !m.cam) { const g = m.ac ? Lampi.guia(m) : Lampi.leva(m, this.toque()); if (g !== undefined) return g; } } return gp.call(this); };
  checkMission = function () { Lampi.traz(); return cm.call(this); }; const cs = Caminho.segue; Caminho.segue = function (id) { delete S.lzs; return cs.call(this, id); };
  const qh = Quadro.hud; Quadro.hud = function () { return qh.call(this) && !ac() && !Lampi.seg() && !Comeco.meta(); }; const ev = Ensina.vez; Ensina.vez = function () { const id = ev.call(this); if (id && id !== 'luzes' && (ac() || S.mi >= 0 && !Comeco.on() && S.ens && S.ens.v.luzes === S.day)) return ''; /* uma novidade por dia */ return id; };
  const po = Quadro.poda, to = Quadro.torta; Quadro.poda = function (o) { po.call(this, o); Lampi.poda(o); }; Quadro.torta = function (o) { return to.call(this, o) || Lampi.torta(o); };
  const vm = Phone.V.metas; Phone.V.metas = function () { const t = Phone.tab.metas || (S.mi >= 4 && !Comeco.on() ? 'hoje' : 'caminho'), h = vm.call(this); if (t !== 'caminho' || !S.made || Visita.on) return h; const i = h.indexOf('</div>', h.indexOf('class="tabs')); return h.slice(0, i + 6) + Lampi.tela(); };
  const dr = Phone.draw; Phone.draw = function () { const r = dr.apply(this, arguments), cx = document.querySelector('#ph-view .lzv'); if (cx && !cx.querySelector('.lzc')) { Lampi.pinta(cx); cx.onpointerup = e => { e.stopPropagation(); Lampi.toca(cx, e); }; } return r; };
  Caderno.REG.caminho = function (E, a, b) { a(...this.e(E, 'lze'), ...this.e(E, 'lvc'), ...this.e(E, 'lzu')); b(...this.e(E, 'enm'), ...this.e(E, 'lzd'), ...this.e(E, 'lzm'), ...this.e(E, 'cmc'), ...this.e(E, 'cml')); };
  const ht = Hoje.tela; Hoje.tela = function () { const t = Visita.on ? '' : Lampi.ontem(); return (t ? `<div class="card lzo"><i>${svg('trigo' in IC ? 'trigo' : 'folha')}</i><div><small>De ontem</small><span>${t}</span></div></div>` : '') + ht.call(this); }; const rh = Caderno.REG.hoje; Caderno.REG.hoje = function (E, a, b) { a(...this.e(E, 'lzo')); rh.call(this, E, a, b); };
  const ps = Quadro.passo; Quadro.passo = function (dt) { ps.call(this, dt); if ((Lampi.T -= dt) < 0 && S && S.made) { Lampi.T = 1.2; if (!Visita.on) Lampi.olha(); } };
  const ap = Sitio.aplica; Sitio.aplica = function () { const r = ap.apply(this, arguments); for (const k in Memoria.o) if (k.startsWith('lz_')) Memoria.tira(k); Lampi.lc = {}; return r; };
}
