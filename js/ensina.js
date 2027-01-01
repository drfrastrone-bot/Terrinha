'use strict';
// ============================================================
// ensina.js — novidade que muda o jogo não chega só por recado: alguém do vale vem até a pessoa, conta o porquê e acompanha até ela fazer (3.48)
//   O caminho é sempre o mesmo: 1, alguém entra na fazenda e chama; 2, uma cena curta mostra o que muda, com as mãos da pessoa; 3, um cartaz resume em desenho;
//   4, a placa do alto da tela vira o passo a passo, um de cada vez, com a ajuda levando até lá. Quem escolhe "mais tarde" acha tudo no Caderno da fazenda, e nada se perde
//   Quem começa do zero vê a mesma cena quando chega a meta daquela novidade. No jogo a dois, cada pessoa vê a sua
// S.ens = { v: { quadro: dia em que viu a cena }, s: a novidade que esta pessoa segue agora, p: { quadro: passos já pagos }, c: 1 já viu como o quadro funciona }. É de cada pessoa (Duo.MEU)
//   Novidade nova: uma linha em ENSI, a cena em CAPH[quem][id] e o cartaz em CARTZ. quer() diz se já é hora e falta() se ainda não foi feita
// ============================================================
IC.duvida = icPx(['............', '...xxxxxx...', '..xxxxxxxx..', '..xx....xx..', '........xx..', '......xxxx..', '.....xxx....', '.....xx.....', '............', '.....xx.....', '.....xx.....', '............']);
for (const [i, c] of [[0, [0xe5533f, 0xfff8e2]], [1, [0x3f86c9, 0xffeec2]], [2, [0x4fae5a, 0xfdf3d6]]]) model('en_bil' + i, g => { g.b(0.44, 0.03, 0.52, 0, 0, 0, c[1], { r: 0 }); g.b(0.1, 0.02, 0.1, 0, 0.03, -0.18, c[0], { r: 0 }); for (const [z, w] of [[-0.03, 0.3], [0.07, 0.3], [0.17, 0.2]]) g.b(w, 0.015, 0.035, w === 0.2 ? -0.05 : 0, 0.028, z, 0xb08a5c, { r: 0 }); });
model('en_maco', g => { for (let i = 0; i < 7; i++) g.b(0.42, 0.03, 0.32, (i % 3 - 1) * 0.03, i * 0.035, (i % 2) * 0.03, [0xfff8e2, 0xffeec2, 0xf4dfab][i % 3], { r: 0, ry: (i % 4 - 1.5) * 0.14 }); g.b(0.1, 0.02, 0.1, 0, 0.26, -0.06, 0xe5533f, { r: 0 }); });
model('en_banquinho', g => { g.b(0.9, 0.09, 0.62, 0, 0.5, 0, [PAL.wood, PAL.woodL], { r: 0.02 }); for (const x of [-0.36, 0.36]) for (const z of [-0.22, 0.22]) g.b(0.09, 0.5, 0.09, x, 0, z, PAL.woodD, { r: 0 }); g.b(0.7, 0.02, 0.46, 0, 0.59, 0, [0xfff3d6, 0xffffff], { r: 0 }); for (const x of [-0.24, 0, 0.24]) g.b(0.07, 0.022, 0.46, x, 0.59, 0, 0xe5533f, { r: 0 }); });
const ENSI = {
  quadro: {
    nm: 'Quadro de Pedidos', ic: 'quadro', c: '#b8482e', quem: 'cida', chama: 'Ei! Me ajuda aqui, olha quanto bilhete!',
    falta: () => !Quadro.tem(), quer: () => Comeco.falta('obz_quadro:1') ? Ensina.zm('obz_quadro') : S.mi >= 0, resumo: 'O vale inteiro quer alguma coisa da sua fazenda. Com o quadro, você sabe o que plantar e para quem.',
    passos: [
      { t: 'Construa o Quadro de Pedidos', v: () => Quadro.tem() ? 1 : 0, n: 1, r: 30, x: 12, obra: 'quadro' },
      { t: 'Entregue o primeiro pedido', v: () => S.st.bilhetes || 0, n: 1, r: 40, x: 18, qd: 1 }],
    fim: 'Viu o que veio no triciclo? Além do dinheiro, tinha material! É com ele que o celeiro cresce, um pedaço por vez: toque no celeiro e em Aumentar. Entregue os três do dia e vem um extra.',
  },
  forno: {
    nm: 'Forno a Lenha', ic: 'forno', c: '#c8602c', quem: 'cida', chama: 'Sente esse cheiro? Vem cá provar!',
    falta: () => !Prod.tem('forno'), quer: () => S.lv >= 2 && Quadro.tem() && (Comeco.falta('obz_forno:1') && Ensina.zm('obz_forno') || S.mi >= 0 && !!(S.qd && S.qd.n)), resumo: 'O mesmo trigo, assado, vale bem mais. E pão é o que mais pedem no quadro.',
    passos: [
      { t: 'Construa o forno a lenha', v: () => Prod.tem('forno') ? 1 : 0, n: 1, r: 90, x: 24, obra: 'forno' },
      { t: 'Asse 3 pãezinhos', v: () => S.st['fez_d:paozinho'] || 0, n: 3, r: 110, x: 30, k: 'fez_d:paozinho' },
      { t: 'Entregue os 3 pedidos de um dia', v: () => S.st.assuntos || 0, n: 1, r: 150, x: 40, qd: 1 }],
    fim: 'Os três do dia! Agora você já sabe como funciona: de manhã chega um assunto novo, e você escolhe por onde começar. Se algum dia não der tempo, ninguém fica bravo. O bilhete espera.',
  },
};
// o cartaz: quatro desenhos em sequência, do pedido até a fazenda maior
const CARTZ = {
  quadro: { sm: 'Quadro de Pedidos', h: 'Agora cada semente tem um destino', L: () => [[['f:lia', 'f:tiao'], 'Alguém do vale pede'], [['i:trigo', 'd:paozinho'], 'Você planta, colhe e assa'], [['m:qd_tric'], 'O triciclo vem buscar'], [['i:prego', 'i:tabua', 'i:madeira'], 'Vem dinheiro e material para a fazenda crescer']] },
  forno: { sm: 'Forno a Lenha', h: 'O trigo é o mesmo. O valor, não', L: () => [[['i:trigo'], 'A colheita vira massa'], [['m:forno'], 'Ponha na fila e vá cuidar da roça'], [['d:paozinho', 'd:broa', 'd:bolo'], 'Volte e pegue: pão, broa, bolo'], [['m:quadro'], 'É o que mais pedem no quadro']] },
  como: { sm: 'Como funciona', h: 'Três pedidos por dia, um assunto só', L: () => [[['m:quadro'], 'Toque em um bilhete para ver quem pede'], [['i:trigo', 'i:ovo'], 'Faltou algo? Toque nele e eu levo você até lá'], [['m:qd_tric'], 'Completou? Mande! O triciclo busca'], [['i:prego', 'i:tabua'], 'Os três juntos dão um extra, e ninguém tem pressa']] },
};
const Ensina = {
  o: null, t: 0, k: '', K: Object.keys(ENSI), foi: null,
  d: () => S.ens || (S.ens = { v: {} }), zm: k => { const m = Guia.meta(); return !!m && m.k === k; }, cedo: id => S.mi < 0 || Comeco.falta('obz_' + id + ':1'), viu: id => !!(S.ens && S.ens.v[id]),
  // a novidade que está esperando: já é hora, ainda falta fazer, e a pessoa não viu
  vez() { return this.K.find(id => !this.viu(id) && ENSI[id].falta() && !Canteiro.em(id) && ENSI[id].quer()) || ''; },
  // ---------- o passo de agora, com cara de meta ----------
  passo(id) { return ENSI[id].passos.findIndex(p => p.v() < p.n); },
  meta() { const id = S && S.ens && S.ens.s, e = ENSI[id]; if (!e || Visita.on || this.cedo(id)) return null; const i = this.passo(id), p = e.passos[i]; return p ? { t: p.t, m: e.resumo, who: e.quem, k: `ens:${id}:${i}`, n: p.n, r: p.r, x: p.x, g: '', ens: id, p } : null; },
  valor(k) { const [, id, i] = k.split(':'), p = ENSI[id] && ENSI[id].passos[+i]; return p ? Math.min(p.n, p.v()) : 0; },
  segue(id) { const D = this.d(), i = this.passo(id); if (i < 0) return; D.s = id; D.p = D.p || {}; D.p[id] = i; this.k = ''; saveT = Math.min(saveT, 2); },
  larga() { if (S.ens) delete S.ens.s; Guia.on = -1; saveLocal(); },
  // passo cumprido: o prêmio cai sozinho e o próximo já aparece na placa
  confere() {
    const D = S.ens, id = D && D.s, e = ENSI[id]; if (!e || Visita.on || this.cedo(id)) return; const i = this.passo(id), q = D.p && D.p[id] || 0, a = i < 0 ? e.passos.length : i;
    if (a > q) { const p = e.passos[q]; D.p[id] = q + 1; if (!Duo.socio()) { cash(p.r, 'metas', { w: e.nm, x: p.t }); addXp(p.x); } Ev.emit('mission', { t: p.t, r: p.r, cam: 1 }); this.t = 2.8; saveT = Math.min(saveT, 2); return; }
    if (i < 0) { delete D.s; Guia.on = -1; this.k = ''; saveLocal(); setTimeout(() => message(e.quem, e.fim), 900); return; } const k = `ens:${id}:${i}`; if (this.k !== k) { this.k = k; Guia.on = k; Guia.mute = 0; Guia.kd = ''; }
  },
  guia(m) {
    const p = m.p, T = Guia.toque(); if (p.qd) return Quadro.guia({ k: 'bilhetes' }); if (p.k) return Quadro.guia({ k: p.k }); const id = p.obra, g = Canteiro.guia('obz_' + id, T); if (g !== undefined) return g; if (S.obz) return Zero.leva(id, T, '');
    const o = OBZB[id], v = Zero.preco(o); if (S.lv < o.lv) return Guia.campo(null, `${o.nm}: libera no nível ${o.lv}.`); if (S.cash < v) return Guia.dinheiro(v, artigo(o.nm)); if (mode === 'phone') return { el: '#ph [data-a=close]', t: 'Feche o celular.' }; if (P.x > 40 && P.x < 300) return Guia.volta(''); if (P.veh) return { el: '#b-car', t: 'Saia do veículo.' }; if (Dentro.on) return { w: Sitio.pt('casa', 0, 4), t: 'Vá para fora.' }; return { el: '#b-obra', t: `${T} Arrumar. Em Obras, escolha ${o.nm}.` };
  },
  // tocar na placa: abre logo a escolha do lugar
  direto() { const m = this.meta(); return !!m && !!m.p.obra && this.obra(m.p.obra); },
  obra(id) { if (!ENSI[id].falta() || Canteiro.em(id) || P.veh || Dentro.on || P.x > 40 || (mode !== 'play' && mode !== 'phone') || S.lv < OBZB[id].lv || S.cash < Zero.preco(OBZB[id])) return false; Guia.on = Guia.id(); Snd.play('ui'); Zero.abre(id); return true; },
  // ---------- 1: alguém entra na fazenda e chama ----------
  livre: () => mode === 'play' && !!S && S.made && !sheetOn && !Visita.on && !Dentro.on && !P.veh && P.x < 40 && S.time > 0 && !Cap.on && Login.folga() && !Cap.impede(),
  ronda(dt) {
    if (this.o) { this.anda(dt); return; } if ((this.t -= dt) > 0) return; this.t = 0.5; if (!S || !S.made) return; if (this.S !== S) { this.S = S; this.t = 2.6; this.k = ''; return; } if (mode === 'play' && !Cap.on && !sheetOn) this.confere(); this.lembra(); const id = this.vez(); if (!id || !this.livre()) { this.par = 0; return; } if ((this.par = (this.par || 0) + 1) < 4) return; /* dois segundos sem nada acontecendo */ this.par = 0; this.vem(id);
  },
  vem(id) {
    const e = ENSI[id], G = GENTE[e.quem], g = Viz.g[e.quem], o = this.o = { id, t: 0, re: 0, v: 0, ry: 0 }, vai = q => q && findPath(q[0], q[1], P.x, P.z, 1.4) ? q : null; let q = g && dist(g.x, g.z, P.x, P.z) < 26 ? vai([g.x, g.z]) : null; if (q) o.g = g; else for (let i = 0; i < 3 && !q; i++) q = vai(Cao.beirada()); if (!q) { o.t = 99; return; } // se já está na fazenda, vem de onde estava
    const p = o.p = new Person(G.l, vestido(G.w)); p.vivo = 1; if (G.esc) p.g.scale.multiplyScalar(G.esc); o.x = q[0]; o.z = q[1]; o.ry = Math.atan2(P.x - o.x, P.z - o.z); p.leva(Gesto.peca(id === 'forno' ? 'd_paozinho' : id === 'luzes' ? 'lz_cad' : id === 'norte' ? 'no_mapinha' : id === 'terreno' ? 'te_vaso1' : 'en_maco')); scene.add(p.g); this.passoP(0.001); setTimeout(() => { if (this.o === o) say(() => this.o === o && o.p ? [o.x, o.z] : null, e.chama); }, 400);
  },
  passoP(dt) { const o = this.o; o.p.g.position.set(o.x, 0, o.z); o.p.gira(dt, o.ry); o.p.anim(dt, o.v); },
  anda(dt) {
    const o = this.o; o.t += dt; if (!this.vez() || (!this.livre() && !Cap.on)) { this.some(); this.t = 3; return; } if (!o.p) { this.cena(o.id); return; } if (o.g) { o.g.p.g.visible = false; if (o.g.b) o.g.b.visible = false; }
    const d = dist(o.x, o.z, P.x, P.z); if (d < 1.7 || o.t > 11) { o.v = 0; o.ry = Math.atan2(P.x - o.x, P.z - o.z); this.passoP(dt); o.f = (o.f || 0) + dt; if (o.f > 0.7) this.cena(o.id); return; }
    if ((o.re -= dt) <= 0) { o.re = 0.7; o.c = findPath(o.x, o.z, P.x, P.z, 1.4) || []; } const sp = (d > 8 ? 5 : 3.4) * dt; let q = o.c[0]; while (q && dist(o.x, o.z, q[0], q[1]) < sp + 0.05) { o.c.shift(); q = o.c[0]; } if (q) { const L = dist(o.x, o.z, q[0], q[1]); o.x += (q[0] - o.x) / L * sp; o.z += (q[1] - o.z) / L * sp; o.ry = Math.atan2(q[0] - o.x, q[1] - o.z); o.v = sp / dt / 4.5; } else o.v = 0; this.passoP(dt);
  },
  some() { const o = this.o; this.o = null; if (o && o.p) scene.remove(o.p.g); if (o && o.g) o.g.p.g.visible = true; },
  cena(id) { this.some(); this.t = 4; this.foi = null; Cap.abre(ENSI[id].quem, id, 0); },
  // ---------- 2: a cena ----------
  // um pedaço de chão livre perto de onde a obra vai ficar, sem nada alto na frente
  palco(id) {
    const q = S.ofi && S.ofi[id] || PECAS[id] && Oficio.acha(id) || Sitio.pt('casa', 0, 6), [cx, cz] = [q[0] + 0.5, q[1] + 2], L = LOC.pasto, pas = Zero.tem('pasto') && !(S.lay && S.lay.off && S.lay.off.pasto), ok = (x, z, f, p) => { if (p && pas && x > L.x0 - 3.6 && x < L.x1 + 3.6 && z > L.z0 - 2.2 && z < L.z1 + 0.8) return false; /* no meio dos bichos, só se não houver outro lugar */ for (const dx of [-3.6, -2.4, -1.2, 0, 1.2, 2.4, 3.4]) for (const dz of [-0.5, 0.5, 1.4, 2.1]) if (blocked(x + dx, z + dz, 0.25) || tileAt(x + dx, z + dz) >= 0 || isWater(x + dx, z + dz) || Cur.em(x + dx, z + dz)) return false; return !f || [-2.2, 0, 2.2].every(dx => Vinda.aberto(x + dx, z, 4)); };
    for (const [f, p] of [[1, 1], [0, 1], [1, 0], [0, 0]]) { let b = null, bd = 1e9; for (let z = FZ.z0 + 3; z < 12.5; z += 1) for (let x = Math.max(FZ.x0 + 5, cx - 22); x < Math.min(33, cx + 22); x += 1) { const d = Math.hypot(x - cx, (z - cz) * 1.2); if (d < bd && z + 2.4 < rz(x) - meiaRua(x) && ok(x, z, f, p)) { bd = d; b = [x, z]; } } if (b) return b; } return [P.x, P.z];
  },
  // os três bilhetes de verdade: são estes mesmos que vão estar no quadro quando ele ficar pronto
  tres() { const g = S.qd, so = Duo.socio(); if (so && !(g && g.a)) S.qd = undefined; Quadro.soViz = 1; try { for (let i = 0; i < 3 && Quadro.tres().filter(b => b.k).length < 3; i++) Quadro.chega(3); } finally { Quadro.soViz = 0; } const L = Quadro.tres().filter(b => b.k).map(b => ({ q: b.q, k: Object.assign({}, b.k), f: Quadro.fala(b) })), t = Quadro.A(); if (so) { if (g === undefined) delete S.qd; else S.qd = g; } return { L, t: t ? t.t : '' }; },
  fichas(K) { const e = Cap.el.f.querySelector('.ave'); e.innerHTML = K; }, // desenhos embaixo da fala
  // ---------- 3: o cartaz ----------
  cartaz(id, bt, f, no) {
    const c = CARTZ[id]; sheet(`<div class="day unb ensz"><small>${c.sm}</small><h2>${c.h}</h2><div class="enl">${c.L().map(([I, t], i) => `${i ? `<u>${svg('dir')}</u>` : ''}<div><i class="n${I.length}">${I.map(k => k[0] === 'd' ? Prod.im(k) : img(k)).join('')}</i><span>${t}</span></div>`).join('')}</div><div class="${no ? 'two' : ''}">${no ? `<button class="btn" data-s="nao" data-v="1">${no}</button>` : ''}<button class="btn go" data-s="ok" data-ok="1">${bt}</button></div></div>`, { c: 'xl enss', f: k => { closeSheet(); if (f) f(k === 'ok'); } });
  },
  novo() { return !(S.ens && S.ens.c); }, como(f) { this.d().c = 1; this.cartaz('como', 'Ver os pedidos', f); },
  depois(id) { // o que a pessoa escolheu no fim da cena
    const agora = this.foi !== 2; this.foi = null; if (!ENSI[id].falta()) { saveLocal(); return; } const ir = () => { if (mode === 'play' && !this.obra(id)) Guia.ir(); }; if (agora && !this.cedo(id)) this.segue(id); saveLocal(); // no começo do jogo, quem leva até lá é a própria meta
    const o = OBZB[id], da = S.lv >= o.lv && S.cash >= Zero.preco(o); if (agora) this.cartaz(id, da ? 'Escolher o lugar' : 'Vamos lá', () => setTimeout(ir, 60)); else toast(this.cedo(id) ? 'Quando quiser, toque na meta.' : 'Está anotado no seu caderno: toque no seu nível.');
  },
  // quem deixou para depois ganha um lembrete só, no dia seguinte
  lembra() { const D = S.ens; if (!D || D.s || S.mi < 0 || mode !== 'play' || sheetOn || Visita.on || Duo.socio() || S.time < 7 || S.time > 19) return; for (const id of this.K) if (D.v[id] > 0 && D.v[id] < S.day && ENSI[id].falta() && ENSI[id].quer()) { D.v[id] = -1; message(ENSI[id].quem, { luzes: 'O lampião da sua varanda continua esperando, meu bem. Quando tiver um minutinho, vá lá acender.', quadro: 'O povo continua me parando na rua com bilhete na mão. Quando der, faça o quadro! Está anotado no seu caderno: é só tocar no seu nível.', forno: 'Hoje pediram pão de novo, e eu disse que o seu forno ia sair. Quando der, toque no seu nível: está anotado no seu caderno.', norte: 'Já subiu a serra? A cachoeira está uma beleza! O ônibus deixa você lá, e está tudo no seu mapa.', reforma: 'Guardei a planta da sua casa aqui na boutique! Quando quiser ver, é em Arrumar: toque na casa e em Modelo. Também está no seu caderno.', terreno: 'As mudas que levei pegaram bem no meu quintal! Quando quiser desenhar o seu lago, é em Arrumar, Chão. Também está no seu caderno.' , cisterna: 'Chegou outra conta de água sua aqui na venda! Quando der, toque no seu nível: o reservatório está anotado no seu caderno.' }[id]); return; } },
  // ---------- no Caderno da fazenda: o que ainda está esperando ----------
  cartao() {
    if (!S.made || Visita.on || S.mi < 0) return ''; const id = S.ens && S.ens.s && this.meta() ? S.ens.s : this.K.find(k => this.viu(k) && !this.cedo(k) && this.passo(k) >= 0 && (ENSI[k].falta() || k === 'forno' && !S.st['fez_d:paozinho'])); if (!id) return ''; const e = ENSI[id], i = this.passo(id), p = e.passos[i], v = Math.min(p.n, p.v());
    return `<div class="card enm" style="--a:${e.c}"><i>${svg(e.ic)}</i><div class="cmt2"><small>${e.nm} · passo ${i + 1} de ${e.passos.length}</small><b>${p.t}</b><span>${e.resumo}</span>${p.n > 1 ? `<div class="bar"><i style="width:${v / p.n * 100}%"></i></div>` : ''}<div class="ln"><span>Prêmio de ${rs(p.r)}</span><span class="cmg">${S.ens.s === id ? '<button class="btn sm" data-a="ens" data-p="larga">Parar</button>' : ''}<button class="pr" data-a="ens" data-p="vai" data-id="${id}">Me leve lá</button></span></div></div></div>`;
  },
  clica(p, id) { if (p === 'larga') { Snd.play('ui'); this.larga(); Phone.draw(); return; } if (S.ens.s !== id) this.segue(id); this.confere(); if (!this.direto()) Guia.ir(); },
  // ---------- salvamento ----------
  limpa(o) { if (!o || typeof o !== 'object' || Array.isArray(o)) return undefined; const r = { v: {} }, n = (v, a, b) => Math.max(a, Math.min(b, Math.floor(v))); for (const id of this.K) { if (o.v && Number.isFinite(o.v[id])) r.v[id] = n(o.v[id], -1, 1e6); if (o.p && Number.isFinite(o.p[id])) (r.p || (r.p = {}))[id] = n(o.p[id], 0, ENSI[id].passos.length); } if (this.K.includes(o.s)) { r.s = o.s; r.p = r.p || {}; } if (o.c) r.c = 1; return r; },
  torta(o) { if (o.ens === undefined) return false; const q = this.limpa(o.ens), or = v => v && typeof v === 'object' ? Object.keys(v).sort().map(k => [k, or(v[k])]) : v; /* a ordem em que cada novidade foi vista não importa */ return !q || JSON.stringify(or(o.ens)) !== JSON.stringify(or(q)); },
};
// ---------- as cenas ----------
{
  const base = (id, o) => CAPH.cida[id] = Object.assign({ ic: id, icb: ENSI[id].ic, sempulo: 1, fica: 1, h: [6.5, 18.5], hc: 9.5, onde: 'na sua fazenda', sub: 'Novidade no vale', mundo: () => Ensina.palco(id), area: [-4.4, -1, 4.4, 2.6], z: 0.7, alto: 0.5, p: [1.1, 0.9, Math.PI], a: [-3.5, 0.8, 1.5],
    premia() { }, depois: () => Ensina.depois(id), sai() { Ensina.d().v[id] = S.day || 1; } }, o); // quem sai no meio também já sabe que existe: a novidade fica esperando no caderno
  const VAI = ['Vamos fazer agora', 'Mais tarde'], decide = async (c, t, a, b) => { const i = await c.fala('cida', t, VAI, 'feliz'); Ensina.foi = i ? 2 : 1; await c.fala('cida', i ? b : a, null, 'feliz'); };
  const ficha = (k, n, x) => `<span>${Prod.im(k)}<b>${n}</b>${x ? `<strong>${x}</strong>` : ''}</span>`, PT = [[-2.3, 1.75], [0.5, 2.05], [2.7, 1.35]];
  base('quadro', {
    cap: { t: 'Bilhete para todo lado' }, ini(c) { c.A.cida.leva('en_maco'); this.B = Ensina.tres(); },
    async f(c) {
      const A = c.A.cida, { L, t } = this.B; A.vai(-0.7, 0.8); await c.espera(0.9); await c.fala('cida', 'Ai, que bom que você está aqui! Todo mundo me para na rua e pede alguma coisa da sua fazenda. Olha quanto bilhete!', null, 'surpresa');
      if (L.length === 3) {
        c.som('voo'); A.leva(0); A.faz('susto', '', 1); L.forEach((b, i) => { c.poe('b' + i, 'en_bil' + i, -0.7, 0.8, { y: 1.1 }); c.move('b' + i, PT[i][0], PT[i][1], 0.03, 0.7 + i * 0.18, 0.9); }); P.body.sente('surpresa', 2); await c.espera(1.2); await c.fala('cida', 'Ih, o vento! Pega para mim, por favor?', null, 'surpresa'); let R = PT.map(([x, z], i) => ({ x, z, i, hx: 0.16, hz: 0.12, mk: 1.3, t: 'Pegar', a: 'pega' }));
        for (let n = 0; n < 3; n++) { const p = await c.tarefa(`Pegue os bilhetes · ${n + 1} de 3`, 'quadro', R, { um: 1 }), b = L[p.i]; R = R.filter(q => q.i !== p.i); c.tira('b' + p.i); c.leva('en_bil' + p.i); c.som('fita'); const f = c.fala(b.q, `“${b.f}”`, null, 'feliz'); Ensina.fichas(`<div class="enb">${Object.keys(b.k).map(k => ficha(k, b.k[k])).join('')}</div>`); await f; } c.leva(0);
        await c.fala('cida', `Reparou? Os três combinam: “${t}”. Cada um pede uma parte, e quem tem tudo isso é você.`, null, 'feliz');
      } else await c.fala('cida', 'Um quer trigo, outro quer verdura, e eu não sou correio, meu bem!', null, 'feliz');
      A.faz('conta', '', 1.4); await c.fala('cida', 'Faça um quadro na frente da fazenda. Cada um prega o seu bilhete, e você já planta sabendo para quem é.', null, 'pensa');
      { const f = c.fala('cida', 'E não vem só dinheiro: eles mandam material. É assim que a casa, o celeiro e o resto vão crescendo.', null, 'feliz'); Ensina.fichas(`<div class="enb">${['madeira', 'tabua', 'prego'].map(k => `<span>${img('i:' + k)}<b>${MATRB[k].nm}</b></span>`).join('')}</div>`); await f; }
      await decide(c, 'Vamos fazer? Leva um minutinho, e eu ajudo a escolher o lugar.', 'Isso! Eu seguro os bilhetes até ele ficar pronto.', 'Sem pressa. Eu guardo os bilhetes na gaveta, e você acha tudo anotado no seu caderno.');
    },
  });
  base('forno', {
    cap: { t: 'Cheiro de pão' }, ini(c) { c.A.cida.leva('d_paozinho'); c.poe('bq', 'en_banquinho', 0.1, 0.35, { bate: [0.45, 0.31] }); },
    async f(c) {
      const A = c.A.cida, n = RECB.paozinho.i.trigo, a = cent(Prod.val('trigo') * n), b = Prod.val('d:paozinho'); A.vai(-0.85, 0.75, 1.3); await c.espera(0.9); await c.fala('cida', 'Acabou de sair do meu forno. Está até soltando fumacinha!', null, 'feliz'); A.leva(0); A.faz('entrega', '', 0.5); await c.espera(0.25); c.poe('pao', 'd_paozinho', 0.28, 0.36, { y: 0.61, s: 0.72, pula: 1 }); c.som('caixa');
      await c.tarefa('Prove um pãozinho', 'pao', [{ x: 0.3, z: 0.95, oz: 0.35, hx: 0.3, hz: 0.1, mk: 1.7, t: 'Provar', a: { k: 'pensa', n: 2, d: 0.7, som: 'colhe', cor: [0xf4d9a0, 0xe6b571], y: 1 } }]); P.body.sente('feliz', 4); await c.fala('cida', 'Gostou? E sabe de que ele é feito? Do seu trigo.', null, 'feliz'); c.poe('tr', 'i_trigo', -0.18, 0.36, { y: 0.61, s: 0.72, pula: 1 }); c.som('planta');
      { const f = c.fala('cida', 'Vendido na espiga, ele vale isto aqui. Assado, olha a diferença!', null, 'surpresa'); Ensina.fichas(`<div class="enb">${ficha('trigo', n, rs(a))}<u>${svg('dir')}</u>${ficha('d:paozinho', 1, rs(b))}</div>`); await f; }
      await c.fala('cida', 'E o forno trabalha sozinho: você põe na fila, vai cuidar da roça e volta para pegar. Pão, broa, bolo… é o que mais pedem no quadro.', null, 'feliz'); await decide(c, 'Vamos fazer o seu? Precisa de pedra, madeira e um cantinho livre.', 'Isso! O primeiro pãozinho eu quero provar.', 'Sem pressa. Quando der vontade de pão, está anotado no seu caderno.');
    },
  });
}
// ---------- ligações com o resto do jogo ----------
{
  Duo.MEU.add('ens'); const po = Quadro.poda, to = Quadro.torta; Quadro.poda = function (o) { po.call(this, o); if (o.ens !== undefined) { const q = Ensina.limpa(o.ens); if (q) o.ens = q; else delete o.ens; } }; Quadro.torta = function (o) { return to.call(this, o) || Ensina.torta(o); };
  const gm = Guia.meta, gi = Guia.id, gp = Guia.passo0, gr = Guia.ir, mv = missionVal; Guia.meta = () => Ensina.meta() || gm(); Guia.id = function () { const m = Ensina.meta(); return m ? m.k : gi.call(this); }; missionVal = function (k) { return k.startsWith('ens:') ? Ensina.valor(k) : mv(k); };
  Guia.passo0 = function () { const m = Ensina.meta(); return m && !Field.cam ? missionVal(m.k) >= m.n ? null : Ensina.guia(m) : gp.call(this); }; Guia.ir = function () { if (Ensina.direto()) return; return gr.call(this); };
  const vm = Phone.V.metas, ht = Hoje.tela; Phone.V.metas = function () { return vm.call(this).replace('<div class="card meta1">', Ensina.cartao() + '<div class="card meta1">'); }; Hoje.tela = function () { return Ensina.cartao() + ht.call(this); };
  const ab = Quadro.abre; Quadro.abre = function (id) { if (this.tem() && !Visita.on && Ensina.novo() && mode !== 'title') { if (Phone.on) Phone.close(true); Ensina.como(() => ab.call(this, id)); return; } return ab.call(this, id); };
  const ps = Quadro.passo; Quadro.passo = function (dt) { ps.call(this, dt); Ensina.ronda(dt); }; const f = warmIcons.lista; warmIcons.lista = () => f().concat(['m:qd_tric', 'm:quadro', 'm:forno', 'i:prego', 'i:tabua', 'i:madeira', 'm:d_paozinho', 'm:d_broa', 'm:d_bolo']);
  const cs = Caminho.segue; Caminho.segue = function (id) { if (id && S.ens) delete S.ens.s; return cs.call(this, id); };
}
