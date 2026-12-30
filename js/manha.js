'use strict';
// ============================================================
// manha.js — acordar na varanda: uma cena curta com o que o dia traz. O resultado de ontem chega depois, em um aviso do banco.
// ============================================================
IC.carta = icPx(['............', '............', 'xxxxxxxxxxxx', 'x.xxxxxxxx.x', 'xx.xxxxxx.xx', 'xxx.xxxx.xxx', 'xxxx.xx.xxxx', 'xxxxx..xxxxx', 'xxxxxxxxxxxx', 'xxxxxxxxxxxx', 'xxxxxxxxxxxx', '............']);
const FUNDO = [3.4, 3.8, 4.2, 4.8]; // fundo de cada casa, para achar o degrau da varanda
const BOMDIA = [
  ['Sol e flor nova pelo caminho.', 'Dia de sol, com cheiro de terra fresca.', 'Os passarinhos acordaram antes de todo mundo.'], ['Sol forte hoje. A água do lago está boa.', 'Dia de sol e céu bem azul.', 'Manhã quente, dia comprido.'],
  ['Céu limpo e vento de folha seca.', 'Dia de sol, com um ventinho bom.', 'O caminho amanheceu cheio de folhas.'], ['Manhã fria e céu azul.', 'Dia de sol, mas leve um casaco.', 'Tem geada nas folhas e sol chegando.'],
];
const Manha = {
  on: null,
  // o degrau da varanda, onde se senta para tomar café
  degrau() { const r = Sitio.gi('casa'), d = FUNDO[S.house] / 2 + 1.37, q = Sitio.pt('casa', 0, r === 2 ? -d - 0.5 : d); return { x: q[0], z: q[1], ry: r === 2 ? 0 : Sitio.dir('casa') }; }, // casa de costas: o café é do lado de cá, onde dá para ver
  pe() { const d = this.degrau(), x = d.x + Math.sin(d.ry) * 0.62, z = d.z + Math.cos(d.ry) * 0.62; return blocked(x, z, 0.24) ? Sitio.perto(d.x + Math.sin(d.ry), d.z + Math.cos(d.ry)) : [x, z]; }, // onde fica de pé ao levantar
  // com a tela ainda escura: a pessoa já está no degrau
  prepara() { const d = this.degrau(), gole = S.day % 3 !== 1; [P.x, P.z] = this.pe(); P.ry = d.ry; this.on = { ry: d.ry, x: d.x - Math.sin(d.ry) * 0.1, z: d.z - Math.cos(d.ry) * 0.1, t: 0, v: 0, gole, g: 1.6, r: S.days[S.days.length - 1], so: 0 }; P.body.sit = true; P.body.keep = 1; P.body.hold(gole ? 'caneca' : ''); if (Dog.ha()) { Dog.x = d.x + 1.02; Dog.z = d.z + 0.42; Dog.ry = 0; Dog.path = null; Dog.sit = 1; } this.passo(0); },
  abre() {
    const M = this.on; if (!M) return; if (sheetOn) { this.on = null; closeSheet(); this.on = M; } M.v = 1; Snd.play('galo'); Trilha.bomdia(); const L = this.noticias(), ca = Correio.tem(), e = Est.e();
    sheet(`<div class="mnh"><div class="mnt"><h2>Bom dia!</h2><span>${svg(e.ic)}Dia ${S.day}, ${e.nm.toLowerCase()}</span></div><div class="mnl">${L.map(([i, t]) => `<p>${svg(i)}<span>${t}</span></p>`).join('')}</div><div class="mnb"><button class="btn go" data-s="x">Começar o dia</button>${ca ? `<button class="btn" data-s="cx">${svg('carta')}Ver a carta</button>` : ''}</div></div>`, { c: 'manha', f: k => { closeSheet(); if (k === 'cx') Correio.vai(); } });
  },
  // no máximo três notícias: o tempo e o que mais importa hoje
  noticias() {
    const L = [S.willRain ? ['chuva', 'Vem chuva de manhã. As plantas se regam sozinhas.'] : ['sol', BOMDIA[Est.n()][S.day % 3]]], an = Viz.niver(), mk = Preco.manchete(), te = Tempero.noticia(); if (te) L.push(['cloche', te]); Lampi.vira(); { const on = Lampi.ontem(); if (on) L.push(['lampada', on]); } // para onde foi o que saiu da fazenda ontem
    if (Correio.tem()) L.push(['carta', Correio.n() > 1 ? 'Há cartas na caixa de correio.' : 'Chegou carta na caixa de correio.']); if (/^Hoje/.test(an) && S.lv >= 3) L.push(['presente', an]); if (Feira.hoje() && S.lv >= 4 && S.mi >= 6) L.push(['loja', 'Hoje tem feira na praça, das 7 h às 18 h.']); if (mk) L.push(['sobe', mk]); return L.slice(0, 3);
  },
  // a câmera desce do telhado até a varanda e fica perto
  camera(dt, snap) { const M = this.on, k = smooth(0, 1, Math.min(1, M.t / 2.1)), calmo = matchMedia('(prefers-reduced-motion:reduce)').matches; PX.zoom(0.8, dt, snap); const h = gHalf(), a = M.z + h * 0.3; lookX = lookZ = camLift = 0; camX = M.x; camZ = calmo ? a : a - h * 0.62 * (1 - k); PX.look(camX, 0, camZ); },
  passo(dt) {
    const M = this.on; if (!M) return; if (M.v) M.t += dt; const b = P.body, q = M.t % 5.2, beb = M.gole && q > 2.6 && q < 3.8 ? Math.sin((q - 2.6) / 1.2 * Math.PI) : 0; b.sit = true; b.g.visible = true; b.g.rotation.y = b.ry = M.ry || 0; b.g.position.set(M.x, 0.02, M.z);
    if (M.gole) { b.aR.rotation.x = -1.1 - beb * 0.75; b.aL.rotation.x = -0.75; b.he.rotation.x = b.queixo() - beb * 0.16; if (dt && (M.g -= dt) <= 0) { M.g = 0.55; spark(M.x + 0.3, 1.02, M.z + 0.42, [0xffffff, 0xf4efe6], 1, { s: 0.08, up: 0.45, g: -0.15, r: 0.05, grow: 1.7, l: 1.3, w: 0.05 }); } }
    else { b.aR.rotation.x = -0.9 - Math.max(0, Math.sin(M.t * 5)) * 0.25; b.aR.rotation.z = 0.5; b.aL.rotation.x = -0.75; if (Dog.ha() && dt) { Dog.x = M.x + 0.8; Dog.happy = Math.max(Dog.happy, 0.7); Dog.sit = 0.1; } } // nem todo dia é de café: tem dia de carinho no Caramelo
  },
  // a pessoa levanta, o dia começa e o banco manda o resultado de ontem
  fecha() { const M = this.on; if (!M) return; this.on = null; const b = P.body; b.sit = false; b.keep = 0; b.hold(''); b.act = 0; b.g.position.set(P.x, 0, P.z); Snd.play('passo'); spark(P.x, 0.05, P.z, 0xe0c08c, 5, { s: 0.7, up: 0.6, r: 0.1, grow: 1.3, g: 0.5, l: 0.5 }); Conta.lucro(M.r); },
};

// ---------- o resultado do dia, no banco ----------
Object.assign(Conta, {
  lucro(r) { // um aviso só dele, com o valor já feito: não se mistura com os pagamentos
    if (!r || !(sum(r.in) + sum(r.out))) return; note({ app: 'banco', so: 1, t: `Dia ${r.d} fechado`, x: `${r.p >= 0 ? 'Lucro' : 'Prejuízo'} de ${rs(Math.abs(r.p))}`, f: () => this.abreDia(r.d) }); if (S.set.av === 0) return; this.lu = { lu: r, n: 1, v: r.p, mel: r.p > 0 && r.p >= S.best && S.days.length > 1 }; this.cd = Math.min(this.cd, 1.1);
  },
  abreDia(d) { openApp('banco', { tab: 'fecha', now: 1, dd: d }); },
  fecha() {
    const D = [...S.days.slice(-6), { d: S.day, in: S.fin.in, out: S.fin.out, inv: S.fin.inv, p: profit(S.fin), now: 1 }], A = Phone.arg, r = D.find(x => x.d === A.dd) || D[Math.max(0, D.length - 2)], mx = Math.max(1, ...D.map(x => Math.abs(x.p))), mel = !r.now && r.p > 0 && r.p >= S.best, k1 = v => Math.abs(v) >= 1000 ? (v / 1000).toLocaleString('pt-BR', { maximumFractionDigits: Math.abs(v) >= 1e4 ? 0 : 1 }) + 'k' : Math.round(v);
    const G = (t, o, c, s) => { const L = Object.entries(o).filter(e => Math.round(e[1])).sort((a, b) => b[1] - a[1]); return `<p class="sec">${t}</p><div class="grp mv">${L.length ? L.map(([k, v]) => `<div><span>${catN[k] || k}</span><b class="${c}">${s}${rsk(v)}</b></div>`).join('') : `<div><span>${c === 'pos' ? 'Nenhuma venda' : 'Nenhum gasto'}${r.now ? ' ainda' : ''}</span></div>`}</div>`; };
    return `<div class="split eq"><div class="col"><div class="cta ${r.p < 0 ? 'ver' : mel ? 'mel' : ''}"><small>${r.now ? 'Hoje, até agora' : r.d === S.day - 1 ? 'Ontem, dia ' + r.d : 'Dia ' + r.d}</small><strong class="${lmen(rs(r.p))}">${rs(r.p)}</strong><p>${svg(mel ? 'trofeu' : r.now ? 'relogio' : 'moeda')}<span>${mel ? 'Seu melhor dia até agora!' : r.now ? 'O dia fecha às 6 h' : r.p >= 0 ? 'Lucro do dia' : 'Saiu mais do que entrou'}</span></p></div>
    <div class="chart dd">${D.map(x => `<button data-a="bk" data-id="dia:${x.d}" class="${x === r ? 'sl' : ''} ${x.p < 0 ? 'n' : ''}" aria-label="${x.now ? 'Hoje' : 'Dia ' + x.d}: ${rs(x.p)}"><em>${k1(x.p)}</em><i style="height:${Math.max(3, Math.abs(x.p) / mx * 68)}px"></i><span>${x.now ? 'Hoje' : 'D' + x.d}</span></button>`).join('')}</div></div><div class="col">${G('Entrou', r.in, 'pos', '+')}${G('Saiu', r.out, 'neg', '−')}${r.inv ? `<div class="grp mv"><div><span>Investido na fazenda</span><b>${rsk(r.inv)}</b></div></div>` : ''}</div></div>`;
  },
});
Conta.titulo.fecha = 'Dia a dia';
