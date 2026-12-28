'use strict';
// ============================================================
// mesa.js — a 3.38: por que alguém entra na mata. O caderno do Firmino e a mesa comprida da clareira
//   Dez páginas, dez receitas da mata (RECEITAS com mt: 1), e cada uma foi escrita para alguém.
//   Mata -> panela -> vizinho: a cada prato entregue, a mesa ganha uma cadeira, um pedaço de toalha e uma lanterna. No fim, o vale come junto.
//   O Firmino aparece só no que deixou escrito e no que as pessoas lembram dele. Não crie nada além disso.
//   O que se salva, tudo opcional: S.mata.pg = { i: já recebeu o caderno, p: { galinhada: dia... }, f: dia da mesa cheia, u: página escolhida }
// ============================================================
// id: o prato · v: para quem · t: em que trecho da mata a página abre · de: o que está escrito no alto · tx: o recado dele · l: o que a pessoa diz ao provar · tr: o que ela leva para a mesa
const PAGINA = [
  { id: 'galinhada', v: 'cida', t: 1, de: 'Para a Cida', tx: 'A primeira coisa que cozinhei para ela. Queimei o fundo. Ela comeu tudo e ainda pediu a parte queimada.', tr: 'A cadeira da ponta', l: [['Galinhada! Espere. Deixe eu ver o fundo da panela.', 'surpresa'], ['Na primeira vez ele queimou, e eu disse que era a melhor parte. Era para ele não ficar sem graça. Aí tive de gostar disso por quarenta anos.', 'feliz'], ['A minha cadeira era a da ponta, perto do fogão. Vou levar de volta hoje mesmo.', 'amor']] },
  { id: 'pacocap', v: 'tiao', t: 1, de: 'Para o Tião', tx: 'Comida de estrada. Não estraga, não derrama e cabe no porta-luvas. Dei um saco, e ele me devolveu o trator andando.', tr: 'A cadeira de oficina', l: [['Paçoca de pilão! Seca, salgada, do jeito certo.', 'feliz'], ['Seu avô me pagava conserto com isso. Eu é que ficava devendo troco.', 'calma'], ['Levo a minha cadeira. Ela já foi banco de jipe. Não pergunte.', 'feliz']] },
  { id: 'geleiajabu', v: 'lia', t: 1, de: 'Para quem chegar só', tx: 'Jabuticaba não se come sem companhia. Faça geleia, bata na porta e diga que sobrou.', tr: 'A linha que costura a toalha', l: [['Para mim? Mas este caderno é de antes de eu chegar.', 'surpresa'], ['No meu primeiro dia aqui, a Dona Cida bateu na porta com um vidro de geleia. Disse que tinha sobrado. Então não tinha sobrado nada!', 'amor'], ['Eu costuro a toalha. Um pedaço de cada pessoa. O meu já está cortado.', 'feliz']] },
  { id: 'caldocogu', v: 'helena', t: 1, de: 'Para noite de pensar', tx: 'Só os cogumelos que desenhei aqui embaixo. Na dúvida, deixe no chão. Comer devagar, com uma pergunta do lado.', tr: 'A cadeira da sala de leitura', l: [['Ele desenhou os cogumelos! Olhe a margem: espécie, sombra e data.', 'surpresa'], ['Isto é um caderno de campo. O seu avô fazia ciência e chamava de janta.', 'feliz'], ['Guarde um lugar para mim perto de quem faz perguntas. De preferência, muitas.', 'calma']] },
  { id: 'empadao', v: 'neusa', t: 2, de: 'Para a Neusa, do banco', tx: 'Ela me disse não, e tinha razão. Quem diz não com educação merece um empadão inteiro.', tr: 'O fio das lanternas', l: [['Ele escreveu que eu tinha razão?', 'surpresa'], ['Vinte anos achando que aquele queijo era só educação. Era um convite. Eu é que não soube ler.', 'triste'], ['Desta vez eu aceito. E o fio das lanternas fica por minha conta. Sem juros.', 'feliz']] },
  { id: 'ensopado', v: 'osvaldo', t: 2, de: 'Para o Osvaldo', tx: 'Ele conta cadeira vazia. Faça a panela grande, para ele precisar contar os pratos.', tr: 'Duas cadeiras do almoço de domingo', l: [['Panela grande. Quando eu aparecia, ele sempre fazia panela grande.', 'calma'], ['Nunca me perguntou do meu menino que foi embora. Punha mais um prato e dizia: "senta, que esfria".', 'triste'], ['Levo duas cadeiras. Casa cheia sempre tem alguém que chega sem avisar.', 'feliz']] },
  { id: 'tucupi', v: 'bia', t: 3, de: 'Para quem vive com pressa', tx: 'Este não tem atalho. O caldo precisa de tempo. Quem come também.', tr: 'A cadeira da varanda', l: [['Quanto tempo leva para fazer isso? Um dia? Inteiro?', 'surpresa'], ['Eu fecho três contratos em um dia. Nenhum tem este cheiro.', 'pensa'], ['Pronto. Desliguei o celular. Olhe: des-li-ga-do. Pode contar comigo na mesa.', 'feliz']] },
  { id: 'pernil', v: 'jacira', t: 3, de: 'Para a Jacira, da cerca torta', tx: 'A cerca é torta, mas o cheiro atravessa reto. Leve quente.', tr: 'A lenha e o banquinho', l: [['Está quente! Ele também trazia quente. Vinha correndo pela divisa, com o pano na mão.', 'feliz'], ['Eu dizia: "devagar, homem, que a cerca não foge!".', 'feliz'], ['Essa mesa está do lado do meu sítio há anos. Lenha nunca faltou. Faltava gente.', 'calma']] },
  { id: 'jacareb', v: 'nando', t: 4, de: 'Para quem duvida', tx: 'Jacaré na brasa. Se perguntarem, diga que é um peixe com opinião.', tr: 'O banquinho de gravar', l: [['Espere, vou gravar. "Um peixe com opinião"! O seu avô era bom de microfone.', 'feliz'], ['A Dona Cida me contou a história dessa mesa. Na gravação dá para ouvir ela sorrindo.', 'calma'], ['Quero um lugar perto dela. E perto de uma tomada. Brincadeira. Só perto dela.', 'feliz']] },
  { id: 'banquetem', v: '', t: 5, de: 'Para todo mundo', tx: 'Esta não se faz para uma pessoa só. Ponha a mesa e espere. Eles vêm.', tr: 'O vale inteiro' },
];
const PAGB = {}; PAGINA.forEach((a, i) => { a.i = i; PAGB[a.id] = a; });
const Mesa = {
  AT: [64.15, 0.1], FG: [69.9, 0.3], T: 0.3, // o meio da mesa, o fogão a lenha e a altura de quem senta
  // onde cada pessoa senta: x, z e para onde olha. Atrás, cadeira; na frente, banquinho, para não tapar a comida
  LUG: { cida: [2.78, 0, -Math.PI / 2], tiao: [-1.84, -0.74, 0], lia: [-0.92, -0.74, 0], helena: [0, -0.74, 0], neusa: [0.92, -0.74, 0], osvaldo: [1.84, -0.74, 0], bia: [0.46, 0.84, Math.PI], jacira: [-1.38, 0.84, Math.PI], nando: [1.4, 0.84, Math.PI], vo: [-0.46, 0.84, Math.PI], p: [-2.78, 0, Math.PI / 2] },
  xl: i => -2.36 + i * 0.59, // onde fica a lanterna da página i
  d: () => S && S.mata && S.mata.pg || null, viu: () => !!(S && S.mata && S.mata.pg && S.mata.pg.i), feita: k => !!(S && S.mata && S.mata.pg && S.mata.pg.p && S.mata.pg.p[k]), cheia: () => !!(S && S.mata && S.mata.pg && S.mata.pg.f),
  n() { return PAGINA.filter(a => this.feita(a.id)).length; },
  // a página abre com o trecho da mata em que o ingrediente mora. A última, quando as outras nove estiverem prontas
  aberta(a) { return this.viu() && (a.v ? Math.max(1, S.mata.n | 0) >= a.t || !!(S.pt && S.pt[a.id]) : PAGINA.every(q => !q.v || this.feita(q.id))); },
  ensina: k => !!PAGB[k] && Mesa.aberta(PAGB[k]), prato: k => !!(S.pt && S.pt[k] > 0),
  espera() { return PAGINA.filter(a => this.aberta(a) && !this.feita(a.id)); },
  // a página que a pessoa está seguindo: a que ela escolheu ou a primeira que falta
  atual() { const L = this.espera(), u = this.d() && this.d().u; return L.find(a => a.id === u) || L[0] || null; },
  mata: a => Object.keys(RECB[a.id].i).filter(k => MATOB[k]), roca: a => Object.keys(RECB[a.id].i).filter(k => !MATOB[k]), nome: a => RECB[a.id].nm, minus: a => Mesa.nome(a).replace(/^./, c => c.toLowerCase()),
  quem(a, p) { const n = VIZ[a.v].nm, f = GENTE[a.v].l.cil || a.v === 'cida', s = f ? 'a' : 'o'; return (p === 'de' ? 'd' + s : p === 'para' ? 'para ' + s : s) + ' ' + n; },
  falta(a, c) { const o = {}; for (const k of this.mata(a)) { const n = RECB[a.id].i[k] - mtt(k) - ((c && c[k]) || 0); if (n > 0) o[k] = n; } return o; },
  // dentro da mata, o alvo é sempre alguma coisa que ainda dá para trazer
  alvo() { const L = this.espera().filter(a => !this.prato(a.id)), u = this.atual(), v = a => Object.keys(this.falta(a, Mata.C)).length; if (!L.length) return null; return u && L.includes(u) && v(u) ? u : L.find(v) || L[0]; },
  // o vizinho que já pode receber o prato
  tem(id) { return PAGINA.find(a => a.v === id && this.aberta(a) && !this.feita(a.id) && this.prato(a.id)) || null; },

  // ---------- a mesa: um modelo só, com o que ela já tem ----------
  COR: { cida: [0xe0584a, 0xffd9cf], tiao: [0x3f86c9, 0xcfe6fa], lia: [0xf080ac, 0xffe0ec], helena: [0x3f9a8a, 0xd4f2ea], neusa: [0x8f63d0, 0xe8dcfa], osvaldo: [0x5fae42, 0xe0f4cc], bia: [0xf0a030, 0xffecc4], jacira: [0xe8c030, 0xfff6cc], nando: [0x3a6fb0, 0xd6e4f8] },
  // q: { v: velha, com folhas; p: quem já veio; luz: as lanternas acesas; f: todos os pratos }
  desenha(g, q) {
    const V = [0x6a452a, 0x9a6a3e], N = [0x8a5630, 0xc0884e], W = q.v ? V : N, L = PAGINA.filter(a => a.v), tem = id => q.p.includes(id), C = this.COR;
    for (const x of [-1.95, 0, 1.95]) { for (const s of [-1, 1]) g.b(0.12, 0.62, 0.12, x, 0, s * 0.28, W, { r: 0.01, rx: s * 0.16 }); g.b(0.14, 0.09, 0.84, x, 0.54, 0, W, { r: 0.01 }); } g.b(4.0, 0.08, 0.08, 0, 0.2, 0, W, { r: 0 });
    for (let i = 0; i < 4; i++) { const w = 4.7 - (i % 2) * 0.1; g.b(w, 0.09, 0.235, (i % 2) * 0.03, 0.62, -0.36 + i * 0.24, i % 2 ? W : [shade(W[0], 1.1), shade(W[1], 1.08)], { r: 0.015 }); } for (const x of [-2.2, 2.2]) for (let i = 0; i < 4; i++) g.b(0.04, 0.012, 0.04, x, 0.71, -0.36 + i * 0.24, 0x3a4152, { r: 0 });
    if (q.v) { for (const [x, z, s] of [[-2.1, 0.44, 1], [-0.7, 0.46, 0.8], [1.1, 0.45, 1.1], [2.2, 0.3, 0.7]]) g.put(gBlob(1, 1, 0.1), [0x4f8a34, 0x8cc454], x, 0.69, z, { sx: 0.2 * s, sy: 0.05, sz: 0.09 * s }); }
    // a toalha: um pedaço de cada pessoa, com a estampa de cada uma
    const nt = L.length, wt = 4.5 / nt; L.forEach((a, i) => { if (!tem(a.v)) return; const [c, k] = C[a.v], x = -2.25 + wt * (i + 0.5); g.b(wt + 0.005, 0.02, 0.98, x, 0.715, 0, c, { r: 0 }); g.b(wt + 0.005, 0.26, 0.02, x, 0.47, 0.49, [shade(c, 0.86), c], { r: 0 }); g.b(wt + 0.005, 0.035, 0.024, x, 0.47, 0.49, k, { r: 0 }); for (let j = 0; j < 4; j++) for (let e = 0; e < 2; e++) { const z = -0.36 + j * 0.24, px = x + (e ? 0.125 : -0.125); if (i % 3 === 0) { if ((j + e) % 2) g.b(0.24, 0.008, 0.235, px, 0.734, z, k, { r: 0 }); } else if (i % 3 === 1) { if (e) g.b(wt, 0.008, 0.07, x, 0.734, z, k, { r: 0 }); } else g.b(0.09, 0.008, 0.09, px, 0.734, z + (e ? 0.1 : 0), k, { r: 0 }); } });
    // as cadeiras de quem já voltou
    const cad = (x, z, r, c) => { g.push(x, 0, z, r); for (const a of [-0.19, 0.19]) { g.b(0.06, 0.42, 0.06, a, 0, 0.17, N, { r: 0 }); g.b(0.06, 1.0, 0.06, a, 0, -0.2, N, { r: 0 }); } g.b(0.46, 0.06, 0.44, 0, 0.38, 0, N, { r: 0.01 }); g.b(0.4, 0.05, 0.38, 0, 0.43, 0.01, c, { r: 0.02 }); g.b(0.4, 0.1, 0.05, 0, 0.88, -0.2, [shade(c, 0.9), c], { r: 0.01 }); g.b(0.4, 0.07, 0.045, 0, 0.66, -0.2, N, { r: 0.01 }); g.pop(); }, ban = (x, z, c) => { g.push(x, 0, z); g.c(0.2, 0.23, 0.34, 0, 0, 0, [0x6b4028, 0x9a6440], { seg: 10 }); g.c(0.22, 0.22, 0.08, 0, 0.34, 0, [shade(c, 0.9), c], { seg: 12 }); g.pop(); };
    for (const id in this.LUG) { const [x, z, r] = this.LUG[id], k = id === 'vo' ? tem('osvaldo') : id === 'p' ? q.f || q.p.length > 0 : tem(id); if (!k) continue; const c = id === 'vo' ? C.osvaldo[0] : id === 'p' ? 0xf5ead0 : C[id][0]; if (z > 0.5) ban(x, z, c); else cad(x, z, r, c); }
    // o prato de cada um. Na noite da mesa cheia, a travessa grande no meio
    L.forEach((a, i) => { if (!tem(a.v)) return; g.push(-2.0 + i * 0.5, 0.735, i % 2 ? 0.2 : -0.2, 0, q.f ? 0.5 : 0.56); MODELS['d_' + a.id](g); g.pop(); });
    // os dois postes, o fio e as lanternas
    if (q.p.length) { const X = 2.95, Z = -1.3, H = 2.85, y = x => H - 0.1 - (1 - (x / X) * (x / X)) * 0.42; for (const s of [-1, 1]) { g.b(0.12, H, 0.12, s * X, 0, Z, N, { r: 0.01 }); g.b(0.2, 0.07, 0.2, s * X, H, Z, [0xb07a44, 0xe0b070], { r: 0.01 }); g.b(0.26, 0.12, 0.26, s * X, 0, Z, [0x8d877c, 0xcdc6b8], { r: 0.03 }); } const n = 24; for (let i = 0; i < n; i++) { const a = -X + i / n * X * 2, b = -X + (i + 1) / n * X * 2, dy = y(b) - y(a); g.b(b - a + 0.03, 0.055, 0.07, (a + b) / 2, (y(a) + y(b)) / 2, Z, 0x3a281c, { r: 0, rz: Math.atan2(dy, b - a) }); }
      L.forEach((a, i) => { if (!tem(a.v)) return; const x = this.xl(i), c = C[a.v]; g.push(x, y(x) - 0.6, Z); g.b(0.05, 0.1, 0.05, 0, 0.5, 0, 0x3a281c, { r: 0 }); g.c(0.12, 0.12, 0.07, 0, 0.45, 0, 0x5a3a22, { seg: 10 }); g.s(0.23, 0, 0.24, 0, q.luz ? 0xffe2a0 : [c[0], Selva.mix(c[0], 0xffffff, 0.45)], { det: 2, glow: q.luz ? 1 : -0.85 }); g.c(0.236, 0.236, 0.07, 0, 0.205, 0, c[1], { seg: 14, glow: q.luz ? 0.8 : -0.8 }); g.c(0.1, 0.1, 0.05, 0, 0, 0, 0x5a3a22, { seg: 10 }); g.pop(); }); }
    if (q.f) { g.push(0, 0.735, 0, 0, 0.95); MODELS.d_banquetem(g); g.pop(); }
  },
  estado() { const p = PAGINA.filter(a => a.v && this.feita(a.id)).map(a => a.v); return { v: this.viu() ? 0 : 1, p, f: this.cheia() ? 1 : 0 }; },
  peca(q) { const k = JSON.stringify(q); if (this.gk !== k || !this.gg) { if (this.gg) this.gg.dispose(); const g = new Geo(); this.desenha(g, q); this.gg = g.build(); this.gk = k; } return mesh(this.gg, MAT.std); },
  // ---------- caminhos ----------
  perto: () => !Dentro.on && P.x > 44 && P.x < 92,
  aoFogao(f) { const x = this.FG[0], z = this.FG[1] + 0.95; if (dist(P.x, P.z, x, z) < 0.7) f(); else if (!goTo(x, z, 0.3, f)) f(); },
  // cozinha onde a pessoa estiver: na clareira, no fogão a lenha; de longe, em casa
  cozinha(k) { if (Phone.on) Phone.close(true); const f = () => { Coz.sel = k; Coz.abre('rec'); }; if (this.perto()) this.aoFogao(() => { P.ry = Math.PI; f(); }); else Fazer.casa(f); },
  leva(k) { const a = PAGB[k]; if (!a) return; if (Phone.on) Phone.close(true); if (!a.v) { this.vai(); return; } Viz.vaiAte(a.v); },
  vai(rev) { const x = this.AT[0], z = this.AT[1] + 1.75, f = () => this.toca1(rev); if (Phone.on) Phone.close(true); if (this.perto() && dist(P.x, P.z, x, z) < 1) f(); else Onibus.vai(x, z, 'Mesa do vale', f); },
  toca1(rev) { if (!this.viu()) this.abre(0); else if (this.podePor() || (rev && this.cheia())) this.abre(1); else Mata.abre('pag'); },
  podePor() { const a = PAGB.banquetem; return this.aberta(a) && !this.feita(a.id) && this.prato(a.id); },
  abre(n, f) { const e = Cap.impede(); if (e) { toast(e); return false; } this.dep = f || null; return Cap.abre('mesav', n, n ? this.cheia() ? 1 : 0 : this.viu() ? 1 : 0); },
  // antes do primeiro passeio, a Dona Cida espera ao lado da mesa
  antes(f) { if (!S.made || this.viu() || Visita.on || Cap.on || Cap.impede()) return false; return this.abre(0, f); },
  // ---------- entregar ----------
  botao(id) { const a = this.tem(id); return a ? `<button class="btn go" data-s="pag">${img('m:d_' + a.id)}Entregar ${this.minus(a)}</button>` : ''; },
  entrega(id) {
    const a = this.tem(id); if (!a) return; const v = Viz.d(id), c0 = Viz.cor(id), d = Mata.d(), xp = 50 + S.lv * 14; S.pt[a.id]--; if (!d.pg) d.pg = { i: 1 }; if (!d.pg.p) d.pg.p = {}; d.pg.p[a.id] = S.day; if (d.pg.u === a.id) delete d.pg.u; if (v.c !== S.day) { v.c = S.day; stat('conversas', 1); } Viz.pontua(id, 45); stat('mesap', 1); addXp(xp); const en = ACAB.e.findIndex(q => q[4] === id); if (en > 0) Arma.ganha('e', en); this.gira(); saveLocal(); saveCloud(true);
    Gesto.da(id, 'd:' + a.id, 3, () => this.conta(a, 0, xp, en, Viz.cor(id) > c0));
  },
  conta(a, i, xp, en, sobe) {
    if (mode !== 'play') return; const F = a.l[i], fim = i === a.l.length - 1; Viz.mostra(Viz.painel(a.v, F[0], `<button class="btn go" data-s="seg">${fim ? 'Combinado' : 'Continuar'}</button>`, i ? '' : `<small class="cpt2">Página ${a.i + 1} · ${a.de}</small>`, F[1]), () => { closeSheet(); if (!fim) { this.conta(a, i + 1, xp, en, sobe); return; } this.fecha(a, xp, en); if (sobe) Viz.sobeu(a.v, 1); });
  },
  fecha(a, xp, en) {
    const n = this.n(), q = this.atual(); Snd.play('meta'); buzz([20, 40, 40]);
    sheet(`<div class="cfim"><div class="cfi" style="--c:${VIZ[a.v].c}"><img alt="" src="${icon('f:' + a.v + ':feliz')}"></div><small>Caderno do Firmino · ${n} de ${PAGINA.length} · ${xp} XP</small><h2>${esc(a.de)}</h2><div class="flp"><span><i>${svg('casa')}</i>${a.tr}, na mesa do vale</span>${en > 0 ? `<span><i>${svg('espingarda')}</i>${ACAB.e[en][0]}, para enfeitar a arma</span>` : ''}</div>${q ? `<p class="cmar">${svg('livro')}<span>${q.v ? `A próxima página: ${esc(this.minus(q))}, ${this.quem(q, 'para')}.` : 'Falta só a última página: a que é para todo mundo.'}</span></p>` : ''}<div class="two"><button class="btn" data-s="ver">Ver a mesa</button><button class="btn go" data-s="x">Fechar</button></div></div>`, { c: 'capf', f: k => { closeSheet(); if (k === 'ver') { const [x, z] = this.AT; Onibus.vai(x, z + 1.9, 'Mesa do vale'); } } });
  },
  gira() { if (Memoria.o.mesav) Memoria.tira('mesav'); this.gk = ''; brilho(World.faz || []); },
  // ---------- a página, no caderno da mata ----------
  html() {
    if (!this.viu()) return `<div class="cub pgfz"><div class="pgfi">${img('m:i_caderno')}</div><b>O caderno do Firmino</b><p>A Dona Cida achou o caderno de receitas do seu avô. Ela espera você na clareira, ao lado da mesa comprida.</p><button class="btn go" data-s="pgmesa">${svg('dir')}Ir até lá</button></div>`;
    const a = PAGB[this.vp] || this.atual() || PAGINA[PAGINA.length - 1], r = RECB[a.id], ab = this.aberta(a), ok = this.feita(a.id), T = this.tem1(a);
    return `<div class="pgf"><div class="pgfl">${PAGINA.map(q => { const o = this.aberta(q) || this.feita(q.id), f = this.feita(q.id); return `<button data-s="pgv" data-i="${q.id}" class="${q === a ? 'on' : ''} ${f ? 'ok' : ''} ${o ? '' : 'fe'}" aria-label="${esc(q.de)}">${img('m:d_' + q.id)}${f ? `<u>${svg('ok')}</u>` : o ? '' : `<u>${svg('cadeado')}</u>`}</button>`; }).join('')}</div>
      <div class="pgfp ${ok ? 'ok' : ''}"><small>Página ${a.i + 1}</small><h2>${esc(a.de)}</h2>${ab || ok ? `<p>"${esc(a.tx)}"</p><div class="pgfr"><i>${img('m:d_' + a.id)}</i><div><b>${esc(r.nm)}</b>${ok ? `<span class="pgfo">${a.v ? `${svg('casa')}${esc(a.tr)}` : `${svg('ok')}A mesa encheu`}</span>` : this.prato(a.id) ? `<span class="pgfo">${svg('ok')}${a.v ? 'Já está no ponto' : 'Pronto. Falta a mesa'}</span>` : `<div class="need">${Object.keys(r.i).map(k => `<span class="${Coz.tem(k) >= r.i[k] ? 'ok' : ''}" title="${esc(Coz.nome(k))}">${Coz.im(k)}<b>${Math.min(Coz.tem(k), r.i[k])}/${r.i[k]}</b></span>`).join('')}</div>`}</div></div>${T.t ? `<em>${T.t}</em>` : ''}${T.b ? `<button class="btn ${T.c || 'go'}" data-s="${T.k}">${svg(T.ic)}${T.b}</button>` : ''}` : `<p class="pgff">${a.v ? `Esta página abre quando você chegar ${MATAT[a.t - 1].na.replace(/^na /, 'à ').replace(/^no /, 'ao ')}, o trecho ${a.t} da mata.` : `Esta abre por último, quando as outras nove estiverem prontas. Faltam ${PAGINA.filter(q => q.v && !this.feita(q.id)).length}.`}</p>`}</div></div>`;
  },
  // o próximo passo da página, com um botão só
  tem1(a) {
    if (this.feita(a.id)) return a.v ? { t: 'No Tempero, é prato da casa e vale mais.' } : { b: 'Viver de novo', k: 'pgmesa', ic: 'lampiao', c: '' }; if (!this.aberta(a)) return {};
    if (this.prato(a.id)) return a.v ? { b: `Levar ${this.quem(a, 'para')}`, k: 'pgleva', ic: 'dir' } : { b: 'Pôr a mesa', k: 'pgleva', ic: 'cloche' };
    if (Coz.pode(RECB[a.id])) return { t: 'Você tem tudo.', b: 'Cozinhar', k: 'pgcoz', ic: 'panela' };
    if (Object.keys(this.falta(a)).length) return { b: 'Entrar na mata', k: 'entra', ic: 'espingarda' };
    const k = this.roca(a).find(i => qty(i) < RECB[a.id].i[i]); return { t: `A mata já deu a parte dela. Falta ${Coz.nome(k).toLowerCase()} da fazenda.` };
  },
  clica(k, b) { const a = PAGB[this.vp] || this.atual() || PAGINA[PAGINA.length - 1]; if (k === 'pgv') { this.vp = b.dataset.i; const q = PAGB[this.vp], d = this.d(); if (d && this.aberta(q) && !this.feita(q.id)) d.u = q.id; Snd.play('tique'); Mata.redraw(); } else if (k === 'pgleva') { closeSheet(); this.leva(a.id); } else if (k === 'pgcoz') { closeSheet(); this.cozinha(a.id); } else if (k === 'pgmesa') { closeSheet(); this.vai(1); } },
  // ---------- na volta da mata ----------
  volta() { if (!this.viu()) return null; const L = this.espera().filter(a => !this.prato(a.id)), u = this.atual(), p = u && L.includes(u) && Coz.pode(RECB[u.id]) ? u : L.find(a => Coz.pode(RECB[a.id])); if (p) return { a: p, t: `Já dá para fazer ${this.minus(p)}${p.v ? ', ' + this.quem(p, 'para') : ''}.`, ok: 1 }; if (!u || this.prato(u.id)) return null; const f = this.falta(u), K = Object.keys(f); if (K.length) return { a: u, t: `Para ${this.minus(u)} ainda ${K.length > 1 || f[K[0]] > 1 ? 'faltam' : 'falta'} ${K.map(k => `${f[k]} de ${MATOB[k].nm.toLowerCase()}`).join(' e ')}.` }; const g = this.roca(u).filter(k => qty(k) < RECB[u.id].i[k]); return { a: u, t: `Da mata não falta nada para ${this.minus(u)}. Agora é com a roça: ${g.map(k => Coz.nome(k).toLowerCase()).join(' e ')}.` }; },
  // ---------- a plaquinha dentro da mata: o que falta para a página ----------
  placa(on) { let e = $('mtpg'); if (!on) { if (e) e.hidden = true; $('stage').classList.remove('cmpg'); return; } if (!e) { e = document.createElement('div'); e.id = 'mtpg'; $('hud').appendChild(e); } this.pk = ''; this.placaT(); },
  placaT() { const e = $('mtpg'); if (!e) return; const a = this.viu() ? this.alvo() : null, C = Mata.C || {}, K = a ? this.mata(a) : [], k = a ? a.id + K.map(i => mtt(i) + (C[i] || 0)).join() : '-'; if (this.pk === k) return; const era = this.pr; this.pk = k; e.hidden = !a; $('stage').classList.toggle('cmpg', !!a); if (!a) return; const I = RECB[a.id].i, tudo = K.every(i => mtt(i) + (C[i] || 0) >= I[i]); this.pr = a.id + (tudo ? 1 : 0); e.className = tudo ? 'tudo' : ''; e.innerHTML = `${img('m:d_' + a.id)}${K.map(i => { const n = Math.min(I[i], mtt(i) + (C[i] || 0)); return `<span class="${n >= I[i] ? 'ok' : ''}">${img('i:' + i)}<b>${n}/${I[i]}</b></span>`; }).join('')}`; if (era && era !== this.pr && /1$/.test(era) !== tudo && tudo) { Snd.play('plim'); e.classList.add('novo'); } },
  // o que cada trecho tem para a página de agora, no mapa da trilha
  noTrecho(t) { const a = this.viu() && this.atual(); if (!a || this.prato(a.id)) return ''; const f = Object.keys(this.falta(a)).filter(k => MATOB[k].f ? nasceEm(MATOB[k], t) : BICHOC.some(b => b.da[k] && b.f[0] <= t && b.f[1] >= t)); return f.length ? `<div class="mzpg">${img('m:d_' + a.id)}<span>Aqui tem</span>${f.map(k => img('i:' + k)).join('')}</div>` : ''; },
  // ---------- salvamento que vem de fora ----------
  limpa(o) { if (!o || typeof o !== 'object' || Array.isArray(o)) return undefined; const n = v => typeof v === 'number' && isFinite(v) ? Math.max(0, Math.min(1e6, Math.round(v))) : 0, r = {}, p = {}; if (o.i) r.i = 1; if (o.p && typeof o.p === 'object' && !Array.isArray(o.p)) for (const a of PAGINA) if (o.p[a.id]) p[a.id] = n(o.p[a.id]) || 1; if (Object.keys(p).length) r.p = p; if (o.f) r.f = n(o.f) || 1; if (typeof o.u === 'string' && PAGB[o.u]) r.u = o.u; return r; },
  torta(o) { return o !== undefined && !(o && typeof o === 'object' && !Array.isArray(o) && (o.p === undefined || (o.p && typeof o.p === 'object' && !Array.isArray(o.p) && Object.keys(o.p).every(k => PAGB[k] && Number.isFinite(o.p[k])))) && (o.f === undefined || Number.isFinite(o.f)) && (o.u === undefined || !!PAGB[o.u])); },
};
{ const l = Mata.limpa, t = Mata.torta; Mata.limpa = function (o) { const r = l.call(this, o); if (r && o && o.pg !== undefined) { const p = Mesa.limpa(o.pg); if (p && Object.keys(p).length) r.pg = p; } return r; }; Mata.torta = function (o) { return t.call(this, o) || !!o && Mesa.torta(o.pg); }; }
// a página aberta ensina a receita, seja qual for o nível. E o prato entregue vira prato da casa no Tempero
{ const s = Coz.sabe; Coz.sabe = function (r) { return s.call(this, r) || !!(r.mt && Mesa.ensina(r.id)); }; const p = Tempero.preco; Tempero.preco = function (k) { const v = p.call(this, k); return Mesa.feita(k) ? Math.round(v * 1.25 / 5) * 5 : v; }; }

// ---------- o que há na clareira ----------
model('mesav_fol', g => { const C = [0xd9822e, 0xe8a83a, 0xb8562a, 0x8cab3c]; for (let i = 0; i < 15; i++) { const a = i * 2.4, r = 0.06 + (i % 5) * 0.075; g.b(0.15, 0.03, 0.09, Math.cos(a) * r * 1.3, (i % 4) * 0.03, Math.sin(a) * r * 0.8, C[i % 4], { r: 0, ry: a, rz: (i % 3 - 1) * 0.25 }); } });
model('mesav_fogao', g => { const T = [0xb4694a, 0xdc9468], K = [0x8a4a32, 0xb4694a]; g.b(1.7, 0.7, 0.86, 0, 0, 0, T, { r: 0.05 }); for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) g.b(0.3, 0.012, 0.02, -0.66 + i * 0.34 + (j % 2) * 0.12, 0.16 + j * 0.2, 0.43, K, { r: 0 }); g.b(1.8, 0.09, 0.96, 0, 0.7, 0, [0x4a4f5c, 0x6f7686], { r: 0.02 }); g.b(0.5, 0.34, 0.06, -0.42, 0.12, 0.42, 0x1e1414, { r: 0.02 }); g.c(0.02, 0.16, 0.28, -0.42, 0.14, 0.43, [0xf2501e, 0xffc83a], { seg: 7, glow: 21 }); g.c(0.01, 0.08, 0.2, -0.28, 0.14, 0.45, [0xf2701e, 0xffe08a], { seg: 6, glow: 22 }); g.b(0.44, 0.4, 0.44, 0.58, 0.78, -0.16, T, { r: 0.03 }); g.b(0.3, 1.1, 0.3, 0.58, 1.16, -0.16, T, { r: 0.03 }); g.b(0.42, 0.1, 0.42, 0.58, 2.24, -0.16, K, { r: 0.02 }); g.c(0.24, 0.2, 0.26, -0.42, 0.79, 0, [0x2b2d3a, 0x4a4f62], { seg: 14 }); g.c(0.21, 0.21, 0.03, -0.42, 1.04, 0, 0xc87a34, { seg: 14 }); for (const s of [-1, 1]) g.b(0.08, 0.05, 0.05, -0.42 + s * 0.26, 0.95, 0, 0x2b2d3a, { r: 0 }); g.b(0.04, 0.34, 0.04, -0.34, 1.0, 0.03, [0xb8804a, 0xe0b070], { r: 0, rz: -0.5 }); g.c(0.13, 0.11, 0.2, 0.06, 0.79, 0.12, [0xd8503a, 0xf08068], { seg: 12 }); g.b(0.14, 0.04, 0.04, 0.2, 0.9, 0.12, 0xd8503a, { r: 0 }); });
model('mv_mesafoto', g => { // o retrato da noite da mesa cheia
  g.b(1.66, 0.98, 0.07, 0, 0, 0, [0x6a4020, 0xa06c34], { r: 0.02 }); g.b(1.5, 0.82, 0.03, 0, 0.08, 0.035, 0xfff3d6, { r: 0 }); g.b(1.4, 0.72, 0.02, 0, 0.13, 0.05, [0x27406a, 0x35507e], { r: 0 }); g.b(1.4, 0.2, 0.022, 0, 0.13, 0.052, 0x3f6a3a, { r: 0 }); for (let i = 0; i < 9; i++) { const x = -0.6 + i * 0.15, y = 0.72 - (1 - Math.pow(x / 0.6, 2)) * 0.06; g.b(0.15, 0.012, 0.02, x, y + 0.05, 0.062, 0x1c1420, { r: 0 }); g.b(0.06, 0.06, 0.02, x, y - 0.01, 0.066, i % 2 ? 0xffd878 : 0xffb84a, { r: 0, glow: 0.7 }); }
  const H = [0x3a2416, 0xe8d8c0, 0x8a4a24, 0x20161c, 0xc8a868, 0x5a3a22, 0xd8d8dc], R = [0xe0584a, 0x3f86c9, 0xf080ac, 0x3f9a8a, 0x8f63d0, 0x5fae42, 0xf0a030], P1 = [0xf0c8a0, 0xc88a5c, 0xe8b48a, 0x9a6440, 0xf4d4b4, 0xd8a074, 0x7a4c30]; for (let i = 0; i < 7; i++) { const x = -0.54 + i * 0.18; g.b(0.13, 0.12, 0.02, x, 0.33, 0.06, R[i], { r: 0 }); g.b(0.1, 0.1, 0.022, x, 0.44, 0.062, P1[i], { r: 0 }); g.b(0.12, 0.045, 0.024, x, 0.51, 0.064, H[i], { r: 0 }); for (const s of [-1, 1]) g.b(0.016, 0.02, 0.01, x + s * 0.024, 0.47, 0.078, 0x2a1a14, { r: 0 }); } g.b(1.24, 0.08, 0.03, 0, 0.27, 0.066, 0xfff3d6, { r: 0 }); for (let i = 0; i < 9; i++) g.b(0.138, 0.1, 0.03, -0.552 + i * 0.138, 0.18, 0.068, R[i % 7], { r: 0 }); for (let i = 0; i < 6; i++) g.b(0.09, 0.035, 0.03, -0.46 + i * 0.184, 0.345, 0.072, [0xe8a83a, 0xc8562a, 0x8cab3c][i % 3], { r: 0 });
});
MOV.mesafoto = { id: 'mesafoto', nm: 'Retrato da mesa cheia', w: 4, h: 1, p: 0, lv: 1, o: { p: 0.95, g: 'ano' }, g: 'ano', ds: 'O vale inteiro, uma noite, em volta da mesma toalha.' };

// ---------- as duas cenas, na própria clareira ----------
Object.defineProperty(GENTE, 'mesav', { value: Object.assign({}, GENTE.cida, { c: '#b9582f' }), enumerable: false });
{
  const M = Mesa, [AX, AZ] = M.AT, T = M.T, fg = [M.FG[0] - AX, M.FG[1] - AZ], lat = Math.PI / 2;
  const poeMesa = (c, q) => { c.poe('mesa', M.peca(q), 0, 0); for (const k of c.kmesa || []) c.desbate(k); c.kmesa = [c.bate(0, 0, 2.4, 0.5)]; for (const s of [-1, 1]) if (q.p.length) c.kmesa.push(c.bate(s * 2.95, -1.3, 0.14, 0.14)); };
  Object.defineProperty(CAPH, 'mesav', { enumerable: false, value: [{
    ic: 'mv_mesafoto', icb: 'livro', h: [0, 0], hc: 9.5, fica: 1, sub: 'Na clareira da mata', cap: { t: 'O caderno do Firmino' }, mundo: M.AT, area: [-3.6, -3.4, 7, 3.6], z: 0.8, p: [2.7, 2.7, Math.PI + 0.7],
    ini(c) {
      c.kmesa = []; poeMesa(c, { v: 1, p: [], f: 0 }); c.poe('fogao', 'mesav_fogao', fg[0], fg[1], { bate: [0.86, 0.46] }); if (!c.ja) [-1.6, 0, 1.6].forEach((x, i) => c.poe('f' + i, 'mesav_fol', x, 0.05, { y: 0.71, ry: i, s: 1.35 })); c.ator('cida', -0.3, 1.35, 0.3); if (c.ja) c.jog(1.1, 1.45, -lat);
    },
    async f(c) {
      const a = c.A.cida, j = S.mata && S.mata.v > 0; await c.espera(0.5); a.faz('aceno', '', 1.2); await c.vai(1.1, 1.65, -lat); await c.fala('cida', 'Você veio! Olhe só o estado desta mesa. Mais um pouco, e o mato sentava nela antes da gente.', null, 'feliz');
      await c.fala('cida', 'O meu Firmino fez com uma árvore que o vento derrubou. Cabia o vale inteiro, e ainda sobrava canto para um prato.', null, 'calma');
      await c.tarefa('Limpe a mesa', 'folha', [-1.6, 0, 1.6].map((x, i) => ({ x, z: 0.42, hx: 0.3, hz: 0.12, t: 'Limpar', mk: 1.5, a: { k: 'limpa', n: 2, d: 0.45, som: 'pincel', cor: [0xd9822e, 0xe8a83a, 0x8cab3c], y: 0.9 }, fim() { c.tira('f' + i); c.faisca(x, 0.9, 0.1, [0xd9822e, 0xe8a83a, 0xb8562a, 0x8cab3c], 12, { s: 1.6, up: 1.6, r: 0.08, l: 0.9 }); } })));
      poeMesa(c, { v: 0, p: [], f: 0 }); c.som('plim'); await c.juntos(a.vai(-0.4, 1.6), c.vai(0.6, 1.65, -lat));
      await c.fala('cida', 'No fim de cada colheita ele entrava na mata e voltava com o bornal cheio. A gente cozinhava aqui mesmo, e todo mundo vinha. Até quem estava de mal.', null, 'feliz');
      await c.fala('cida', 'Depois que ele se foi, cada um passou a comer na sua casa. Ninguém brigou. Só foi parando.', null, 'triste');
      a.leva('i_caderno'); a.sente('calma', 8); await c.espera(0.5); await c.fala('cida', 'Achei isto no fundo do baú. É o caderno dele. Dez receitas da mata, e cada página foi escrita para alguém.', null, 'calma');
      a.faz('entrega', '', 0.8); await c.espera(0.45); a.leva(0); c.leva('i_caderno'); P.body.sente('feliz', 3); c.som('pega'); await c.espera(0.9);
      const r = await c.fala('cida', 'A roça enche o celeiro. A mata enche a mesa. Eu já não tenho pernas para essa trilha. Você me ajuda a chamar o vale de volta?', ['Vou encher esta mesa', 'Por onde eu começo?'], 'calma'); c.leva(0);
      await c.fala('cida', (r ? '' : 'Eu sabia que podia contar com você! ') + 'Comece pela primeira página. É para mim, veja só: galinhada. Leva ave da mata, ervas e milho da sua roça.', null, 'feliz');
      a.leva('mt_arma0'); await c.espera(0.4); await c.fala('cida', j ? 'E deixe o arco descansar. Esta era a espingarda dele. A Zulmira limpou, apertou e garantiu que ainda dá conta.' : 'E leve isto. Era a espingarda dele. A Zulmira limpou, apertou e garantiu que ainda dá conta.', null, 'calma'); a.faz('entrega', '', 0.8); await c.espera(0.45); a.leva(0); c.som('pega'); P.body.do('ergue', '', 0.7);
      await c.fala('cida', 'Ele só tinha duas regras: caçar o que vai para a panela e voltar antes de escurecer. O fogão fica aceso esperando você.', null, 'feliz');
    },
    premia(c) {
      const d = Mata.d(), nv = !M.viu(); if (!d.pg) d.pg = {}; d.pg.i = 1; if (nv) addXp(30 + S.lv * 6); const h1 = S.time, r = c.r0; S.time = r.t; S.rain = r.r; c.livreSalva = 1; saveLocal(); saveCloud(true); c.livreSalva = 0; S.time = h1; S.rain = 0; M.gk = ''; Mata.aba = 'pag'; Snd.play('meta'); buzz([20, 40, 40]); M.ap = '';
      sheet(`<div class="cfim"><div class="cfi" style="--c:#b9582f">${img('m:i_caderno')}</div><small>Na clareira da mata</small><h2>O caderno do Firmino</h2><div class="flp"><span><i>${svg('livro')}</i>Dez páginas, dez pratos, uma mesa</span><span><i>${svg('espingarda')}</i>A espingarda e o bornal do seu avô</span><span><i>${svg('panela')}</i>Um fogão a lenha na clareira</span></div><div class="two"><button class="btn" data-s="ver">Ler o caderno</button><button class="btn go" data-s="vai" data-ok>Entrar na mata</button></div></div>`, { c: 'capf', lock: 1, f: k => { M.ap = k; closeSheet(); } });
    },
    depois() { const f = M.dep, k = M.ap; M.dep = null; if (mode !== 'play') return; if (k === 'ver') Mata.abre('pag'); else if (k === 'vai') { if (f) f(); else Boca.entra(); } },
  }, {
    ic: 'mv_mesafoto', icb: 'cloche', h: [0, 0], hc: 20, fica: 1, sub: 'Na clareira da mata', cap: { t: 'A mesa cheia' }, mundo: M.AT, area: [-5, -3.4, 7, 5.2], z: 0.86, p: [1.2, 2.6, Math.PI], tema: 'rodav',
    zera() { Violeiros.fila = []; Violeiros.li = null; Violeiros.i = Violeiros.sl = Violeiros.jt = 0; Violeiros.vl = 0.55; Violeiros.pe = 1; },
    luzes(c, k) { c.luz = [...(k ? [2, 6].map(i => [AX + M.xl(i), AZ - 1.2, 1.8 + k * 2.6, 1.6 + k * 2.2, 2.1, 0.2 + k * 0.62]) : []), [AX + fg[0] - 0.42, AZ + fg[1] + 0.5, 2.4, 1.8, 0.24, 0.8]]; c.brilha(); },
    ini(c) {
      const P9 = PAGINA.filter(a => a.v).map(a => a.v); c.kmesa = []; poeMesa(c, { v: 0, p: P9, f: c.ja ? 1 : 0, luz: c.ja ? 1 : 0 }); c.poe('fogao', 'mesav_fogao', fg[0], fg[1], { bate: [0.86, 0.46] }); this.luzes(c, c.ja ? 1 : 0); c.ator('cida', 1.0, 1.7, -0.4); c.ator('zulmira', fg[0] - 1.25, fg[1] + 0.3, lat, { olha: 0 });
      if (c.ja) { let i = 0; for (const k in M.LUG) { if (k === 'p') continue; const [x, z, r] = M.LUG[k]; Violeiros.senta(c.ator(k, x, z, r, { sit: 1, y: T }).p, ['ouve', 'cafe', 'perto'][i % 3], i++, 1); } const [x, z, r] = M.LUG.p; c.sentar(x, z, T, r); Violeiros.senta(P.body, 'ouve', 2, 1); }
    },
    passo(c, dt) { const V = Violeiros; V.bt += dt * 1.6; for (let i = V.fila.length - 1; i >= 0; i--) { const q = V.fila[i]; if ((q.t -= dt) <= 0) { V.fila.splice(i, 1); q.f(); } } if ((this.ts = (this.ts || 0) - dt) <= 0) { this.ts = 0.3 + Math.random() * 0.4; spark(AX + fg[0] + 0.58, 2.4, AZ + fg[1] - 0.16, [0xe8e2da, 0xffffff], 1, { s: 0.2, up: 0.9, r: 0.09, l: 1.6, w: 0 }); } },
    sai() { Violeiros.fila = []; Violeiros.li = null; Violeiros.solta(P.body); },
    async f(c) {
      const me = this, V = Violeiros, P9 = PAGINA.filter(a => a.v).map(a => a.v); let n = 0; await c.espera(0.7); await c.fala('cida', 'Nove cadeiras de volta. E a toalha, olhe! Cada pedaço é de uma pessoa.', null, 'feliz');
      await c.fala('cida', 'Falta a última página. Acenda as lanternas e ponha a panela no meio. Do resto o cheiro cuida.', null, 'calma');
      await c.tarefa('Acenda as lanternas', 'lampiao', [-2.95, 2.95].map(x => ({ x, z: -1.3, hx: 0.12, hz: 0.12, r: 0.95, t: 'Acender', mk: 3.2, a: { k: 'mao', n: 1, d: 0.6, som: 'plim', cor: [0xffe08a, 0xffb040], y: 2.3 }, fim() { n++; poeMesa(c, { v: 0, p: P9, f: 0, luz: n > 1 ? 1 : 0 }); me.luzes(c, n / 2); } })));
      await c.tarefa('Traga o banquete', 'cloche', [{ x: fg[0] - 0.2, z: fg[1] + 0.3, hx: 0.6, hz: 0.2, r: 1.1, t: 'Pegar', mk: 1.9, a: 'pega', fim() { c.leva('d_banquetem'); } }, { x: 0, z: 0.42, hx: 1.2, hz: 0.1, r: 0.9, on: () => c.pts.length < 2, t: 'Pôr na mesa', mk: 1.7, a: 'poe', fim() { c.leva(0); poeMesa(c, { v: 0, p: P9, f: 1, luz: 1 }); c.faisca(0, 1.1, 0, [0xffe27a, 0xffffff, 0xffb02e], 16, { up: 2.2 }); } }]);
      const chega = async (k, t, g) => { await c.espera(t); const [x, z, r] = M.LUG[k], tr = z < -0.5 ? -1.05 : z > 0.5 ? 1.4 : 0, a = c.ator(k, 3.9 + (t % 1.3), 4.9, 0, { olha: 0 }); if (tr < 0) { await a.vai(3.7, 1.4, undefined, { reto: 1, v: 2.7 }); await a.vai(3.5, tr, undefined, { reto: 1, v: 2.7 }); } await a.vai(x + (z ? 0 : 0.5), z ? tr : 0, undefined, { reto: 1, v: 2.5 }); a.poe(x, z, r, { sit: 1, y: T }); c.som('ui'); V.senta(a.p, g || 'ouve', x); a.sente('feliz', 5); };
      const vem = c.juntos(chega('osvaldo', 0.2, 'perto'), chega('neusa', 1.0), chega('helena', 1.8, 'cafe'), chega('lia', 2.6), chega('tiao', 3.4, 'perto'), chega('nando', 1.4), chega('bia', 2.2, 'cafe'), chega('jacira', 3.0), chega('vo', 4.2, 'perto')); await c.vai(-1.4, 2.15, lat); c.foco(0.6, 1.2); await c.espera(1.2);
      c.balao('osvaldo', 'Que cheiro!'); await c.espera(1.4); c.balao('neusa', 'Fechei o banco mais cedo!'); await c.espera(1.5); c.balao('tiao', 'Cadê a minha cadeira?'); await vem; c.foco();
      await c.fala('vo', 'Eu vim no ônibus das seis. Me disseram que tinha comida. Ninguém precisou dizer mais nada.', null, 'feliz');
      await c.fala('helena', 'Copiei o caderno para o museu. O original fica aqui. É livro de usar, e não de vitrine.', null, 'feliz');
      c.A.cida.vai(2.95, 1.2, -lat, { v: 1.8 }).then(() => { const [x, z, r] = M.LUG.cida; c.A.cida.poe(x, z, r, { sit: 1, y: T }); V.senta(c.A.cida.p, 'perto', 1); }); await c.fala('jacira', 'A lenha dá até de manhã. Só falta quem cozinhou sentar.', null, 'feliz');
      const [px, pz, pr] = M.LUG.p; await c.tarefa('Sente-se', 'casa', [{ x: px, z: pz, r: 1.0, t: 'Sentar', mk: 1.8, a: { k: 'mao', n: 1, d: 0.25 } }]); c.sentar(px, pz, T, pr); V.senta(P.body, 'ouve', 1); await c.espera(0.6);
      const O = P9.concat(['vo']); c.corta(0, -0.5, 'meio'); V.gesto(O, 'cafe', 'feliz', 8); await c.espera(1.7); c.corta('lia'); await c.espera(1.3); c.corta('osvaldo'); await c.espera(1.3); c.corta(-1.4, -0.5, 'meio'); await c.espera(1.4); c.longe();
      await c.fala('cida', 'O Firmino dizia que mesa boa é aquela em que sempre cabe mais um. Olhe quantos couberam.', null, 'amor');
      const k = await c.fala('cida', 'Quem cozinhou diz alguma coisa. É a regra da mesa.', ['À mesa cheia!', 'Comam, que esfria!'], 'feliz'); c.foco(0, 0.4); c.som('torcida'); V.gesto(O.concat(['p']), 'palma', 'feliz', 6); c.A.zulmira.faz('palmas', '', 2.4); c.balao('tiao', k ? 'Sim, chefia!' : 'À mesa cheia!'); await c.espera(2.2); V.gesto(O.concat(['p']), 'ouve');
      await c.fala('nando', 'Gravei tudo. Só talher, risada e grilo. É o melhor episódio que eu já fiz.', null, 'calma'); c.foco(0, 0.2); await c.conta('Ninguém olhou o relógio. Quando a panela esvaziou, já tinha gente combinando a próxima.');
    },
    premia(c) {
      const d = Mata.d(), nv = !M.cheia(), xp = 200 + S.lv * 40, h1 = S.time, r = c.r0; if (nv) { if (S.pt && S.pt.banquetem) S.pt.banquetem--; if (!d.pg) d.pg = { i: 1 }; if (!d.pg.p) d.pg.p = {}; d.pg.p.banquetem = S.day; d.pg.f = S.day; delete d.pg.u; recebe('mov', 'mesafoto'); stat('mesap', 1); for (const a of PAGINA) if (a.v) Viz.pontua(a.v, 20); } addXp(xp); S.time = r.t; S.rain = r.r; c.livreSalva = 1; saveLocal(); saveCloud(true); c.livreSalva = 0; S.time = h1; S.rain = 0; M.gk = ''; Snd.play('meta'); buzz([20, 40, 40, 40, 60]); if (nv) Confete.solta && Confete.solta();
      sheet(`<div class="cfim"><div class="cfi" style="--c:#b9582f">${img('m:mv_mesafoto')}</div><small>Caderno do Firmino · ${M.n()} de ${PAGINA.length}</small><h2>A mesa cheia</h2><div class="flp dtl"><span><i>${svg('estrela')}</i>${xp} XP</span><span><i>${svg('coracao')}</i>O vale inteiro</span></div><p class="cmar">${svg('caixa')}<span>${esc(MOV.mesafoto.nm)}: espera nos guardados, em Decorar a casa.</span></p><button class="btn go" data-s="x">Guardar com carinho</button></div>`, { c: 'capf', lock: 1 });
    },
  }] });
}
// ---------- no vale: a mesa cresce com as páginas. Pronta, ela tem noites de gente em volta ----------
Memoria.C.mesav = {
  x: Mesa.AT[0], z: Mesa.AT[1], vis: 1, vl: () => !!S && S.made, on: () => 1, get luz() { const L = PAGINA.filter(a => a.v && Mesa.feita(a.id)), n = L.length, k = n / 9; return n ? [...new Set([L[n * 0.25 | 0], L[Math.min(n - 1, n * 0.75 | 0)]])].map(a => [Mesa.xl(a.i), -1.2, 1.6 + k * 2.6, 1.5 + k * 2.2, 2.1, 0.3 + k * 0.5]) : []; },
  monta(q) {
    const e = Mesa.estado(), m = Mesa.peca({ v: e.v, p: e.p, f: 0 }); m.position.set(q.x, 0.02, q.z); scene.add(m); q.M.push(m); q.col(0, 0, 2.4, 0.5); for (const id in Mesa.LUG) { const [x, z] = Mesa.LUG[id], k = id === 'vo' ? e.p.includes('osvaldo') : id === 'p' ? e.p.length : e.p.includes(id); if (k) q.col(x, z, 0.2, 0.2); } if (e.p.length) for (const s of [-1, 1]) q.col(s * 2.95, -1.3, 0.13, 0.13);
    if (e.v) [-1.6, 0, 1.6].forEach((x, i) => q.poe('mesav_fol', x, 0.05, i, 1.35, 0.73)); else { q.poe('i_caderno', 2.0, 0.24, 0.4, 0.6, 0.74); }
  },
  vivo: () => Mesa.cheia() && S.day % 3 === 1 && S.time >= 18.4 && S.time < 21.8 && S.rain < 0.2, povo(q) { const L = [['tiao', 1], ['helena', 2], ['neusa', 3], ['vo', 4], ['bia', 5]]; for (const [k, i] of L) { const [x, z, r] = Mesa.LUG[k], [l, w] = randLook(mulberry32(S.day * 31 + i * 17)); q.gente(l, w, x, z, r, { senta: 1 }); } },
  passo(q, dt) { for (const m of q.L) m.p.anim(dt, 0); },
};
Memoria.C.mesaf = { x: Mesa.FG[0], z: Mesa.FG[1], vis: 1, vl: () => !!S && S.made, on: () => 1, get luz() { return Mesa.viu() ? [[-0.42, 0.5, 2, 1.5, 0.24, 0.75]] : []; }, monta(q) { q.poe('mesav_fogao', 0, 0, 0); q.col(0, 0, 0.86, 0.46); q.poe('rd_lenha', 1.5, 0.1, 0.1, 0.95); q.col(1.5, 0.1, 0.5, 0.3); }, passo(q, dt) { if (!Mesa.viu() || S.rain > 0.4) return; if ((q.t = (q.t || 0) - dt) < 0) { q.t = 0.7 + Math.random() * 0.6; spark(q.x + 0.58, 2.4, q.z - 0.16, [0xe8e2da, 0xffffff], 1, { s: 0.16, up: 0.8, r: 0.08, l: 1.6, w: 0 }); } } };
// ---------- ligações com o resto do jogo ----------
{
  const pe = (id, x, z, v) => POI.push(Object.assign({ id, x, z, rt: 0.5 }, v)), li = () => !Lenha.J && !Visita.on;
  pe('mesav', Mesa.AT[0], Mesa.AT[1] + 1.55, { r: 1.7, t: () => !Mesa.viu() ? 'Ver a mesa' : Mesa.podePor() ? 'Pôr a mesa' : 'Caderno', ic: 'livro', on: li, f: () => Mesa.toca1() }); pe('mesaf', Mesa.FG[0] - 0.3, Mesa.FG[1] + 0.95, { r: 1.05, t: () => 'Cozinhar', ic: 'panela', on: () => li() && Mesa.viu(), f: () => { P.ry = Math.PI; Coz.abre('rec'); } });
  PLACES.push(['mesav', 'Mesa do vale', 'garfo', Mesa.AT[0], Mesa.AT[1] + 1.8, '#b9582f']); MAPL.mata[0][1].push(['mesav', 'O caderno do Firmino e o fogão a lenha']);
  Fazer.L[1][1].push(['Caderno do Firmino', 'mesa receita pagina prato vizinho cida firmino cozinhar banquete', 'livro', '#b9582f', () => { Phone.close(true); if (Mesa.viu()) Mata.abre('pag'); else Mesa.vai(); }]);
  ACH.push({ id: 'mesav', nm: 'Mesa cheia', ic: 'm:d_banquetem', k: 'mesap', un: 'páginas do caderno', n: [1, 3, 5, 8, 10], r: [2000, 12000, 60000, 250000, 900000] });
  const f = warmIcons.lista; warmIcons.lista = () => { const L = f(); if (S.mata && S.mata.pg) L.push('m:i_caderno', 'm:mv_mesafoto', ...PAGINA.map(a => 'm:d_' + a.id)); return L; };
}
model('i_caderno', g => { g.b(0.56, 0.72, 0.12, 0, 0, 0, [0x7a2f22, 0xb8503a], { r: 0.03 }); g.b(0.5, 0.66, 0.1, 0.03, 0.03, 0.02, 0xfff3d6, { r: 0 }); g.b(0.56, 0.72, 0.04, 0, 0, 0.08, [0x8a3626, 0xcc5c40], { r: 0.02 }); g.b(0.08, 0.72, 0.17, -0.27, 0, 0.02, [0x5a2018, 0x8a3626], { r: 0.02 }); g.b(0.34, 0.2, 0.02, 0.03, 0.42, 0.105, 0xfff3d6, { r: 0 }); for (const y of [0.54, 0.47]) g.b(y > 0.5 ? 0.24 : 0.17, 0.025, 0.02, 0.03, y, 0.115, 0x7a4a2a, { r: 0 }); g.b(0.05, 0.74, 0.02, 0.2, -0.01, 0.105, 0xe8b84a, { r: 0 }); g.b(0.07, 0.16, 0.03, 0.1, -0.1, 0.06, 0xe8b84a, { r: 0 }); });
