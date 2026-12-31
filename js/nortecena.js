'use strict';
// ============================================================
// nortecena.js — o Tião conta que abriram a estrada da serra (3.57). É a apresentação do norte do vale, no caminho do Ensina
//   O lugar que a pessoa escolhe no mapa dele é o primeiro para onde o jogo leva. Os outros dois passos são conhecer mais lugares e subir no mirante
// ============================================================
{
  const PA = [0xe8d3a0, 0xfff0cc], P0 = 0xc9a66a;
  model('no_mapa', g => { g.b(2.7, 0.02, 1.7, 0, 0, 0, P0, { r: 0 }); g.b(2.6, 0.025, 1.6, 0, 0.005, 0, PA, { r: 0 }); for (const x of [-0.43, 0.43]) g.b(0.03, 0.03, 1.6, x, 0.006, 0, 0xe0c890, { r: 0 }); for (let i = 0; i < 9; i++) g.b(0.24, 0.032, 0.13, -1.12 + Math.sin(i * 0.8) * 0.07, 0.008, -0.72 + i * 0.18, 0x5aa9cc, { r: 0 }); const L = [[-0.8, 0.7], [-0.72, 0.36], [-0.56, 0.1], [-0.2, 0.02], [0.2, 0.1], [0.62, 0.04], [0.98, 0.2]]; L.forEach(([x, z], i) => { if (!i) return; const [a, b] = L[i - 1], d = Math.hypot(x - a, z - b); g.b(d + 0.04, 0.034, 0.07, (x + a) / 2, 0.009, (z + b) / 2, 0xb07a44, { r: 0, ry: -Math.atan2(z - b, x - a) }); }); for (let i = 0; i < 9; i++) { g.b(0.2, 0.034, 0.09, -0.86 + i * 0.25, 0.01, -0.66 - (i % 2) * 0.05, 0x8a8790, { r: 0 }); g.b(0.1, 0.036, 0.06, -0.86 + i * 0.25, 0.011, -0.73 - (i % 2) * 0.05, 0xb8b2ae, { r: 0 }); } for (const [x, z] of [[-0.4, 0.4], [0.1, 0.46], [0.5, 0.36], [0.9, 0.55], [0.36, -0.3], [-0.16, -0.36]]) { g.b(0.12, 0.034, 0.1, x, 0.01, z, 0x5fa346, { r: 0 }); g.b(0.03, 0.034, 0.06, x, 0.01, z + 0.07, 0x7a5230, { r: 0 }); } for (const [x, z] of [[-1.26, -0.72], [1.26, -0.72], [-1.26, 0.72], [1.26, 0.72]]) g.blob(0.1, x, 0.05, z, [0x64626a, 0xa6a2a2], { det: 1, amp: 0.3, seed: 2 }); });
  model('no_placa', g => { MODELS.nor_seta(g); g.b(1.7, 0.62, 0.1, 0, 1.6, 0.1, [0x6b4220, 0x8a5a30], { r: 0.03 }); g.b(1.56, 0.48, 0.03, 0, 1.67, 0.16, [0x9a6a3a, 0xc08a52], { r: 0.02 }); for (const [x, w] of [[-0.42, 0.3], [0, 0.34], [0.4, 0.26]]) g.b(w, 0.1, 0.03, x, 1.86, 0.18, 0xfff3d6, { r: 0 }); });
  model('no_mapinha', g => { g.c(0.06, 0.06, 0.5, 0, 0.06, 0, PA, { axis: 'x', seg: 8 }); g.b(0.06, 0.13, 0.13, 0, 0, 0, 0xc8302c, { r: 0.01 }); });
  [0x2f8fc0, 0xc0508a, 0x4f8f3a].forEach((c, i) => model('no_band' + i, g => { g.c(0.022, 0.022, 0.52, 0, 0, 0, [0x7a5230, 0xb98a55], { seg: 6 }); g.b(0.24, 0.16, 0.03, 0.13, 0.34, 0, [shade(c, 0.85), c], { r: 0 }); g.b(0.06, 0.04, 0.04, 0.23, 0.4, 0, 0xffffff, { r: 0 }); }));
}
ENSI.norte = {
  nm: 'A estrada da serra', ic: 'pinheiro', c: '#4f7f4a', quem: 'tiao', chama: 'Ô de casa! Abriram a estrada da serra!',
  falta: () => Norte.foi() < 3, quer: () => S.mi >= 0 && S.lv >= 4 && Zero.tem('casa') && !(S.ens && (S.ens.s || Ensina.K.some(k => k !== 'norte' && S.ens.v[k] === S.day))),
  resumo: 'Da lavra para cima, o vale ganhou estrada: cachoeira, campina, brejo e um mirante de onde se vê tudo.',
  passos: [
    { t: 'Conheça um lugar da serra', v: () => Math.min(1, Norte.foi()), n: 1, r: 90, x: 25, no: 1 },
    { t: 'Conheça 3 lugares da serra', v: () => Norte.foi(), n: 3, r: 180, x: 45, no: 1 },
    { t: 'Suba no mirante e veja o vale', v: () => S.st.subiu ? 1 : 0, n: 1, r: 220, x: 60, no: 2 }],
  fim: 'Subiu lá? Então você viu: quando escurece, a primeira luz que aparece é a da sua varanda. Eu volto lá sempre que quero lembrar do tamanho deste lugar.',
};
Ensina.K.push('norte');
CARTZ.norte = { sm: 'A estrada da serra', h: 'O vale ficou duas vezes maior', L: () => [[['m:no_placa'], 'A estrada começa na placa da lavra, depois da ponte'], [['m:onibus'], 'De ônibus, a pé ou dirigindo: o mapa mostra tudo'], [['m:te_vaso1', 'm:nor_casa'], 'Peixe, inseto, flor e gente nova'], [['m:lampiao'], 'E o mirante, para contar as luzes do vale']] };
{
  const FALA = ['A água cai de um paredão mais alto que a torre da igreja! Leve a vara de pescar.', 'Flor até perder de vista! Eu, que só entendo de motor, fiquei meia hora parado.', 'Lá mora a Dona Raimunda, sozinha com os sapos. Visita vai fazer um bem danado para ela.'], IDL = ['cachoeira', 'campina', 'brejo'], BA = [[-0.72, -0.5], [0.02, -0.28], [0.62, -0.18]], PT = [[0.45, 1.55], [1.5, 1.65], [2.55, 1.5]];
  CAPH.tiao.norte = {
    ic: 'norte', icb: 'pinheiro', sempulo: 1, fica: 1, h: [6.5, 18.5], hc: 9.5, onde: 'na sua fazenda', sub: 'Novidade no vale', cap: { t: 'Estrada nova' }, mundo: () => Ensina.palco('norte'), area: [-4.4, -1.4, 4.4, 2.6], z: 0.66, alto: 0.4, p: [-0.6, 1.9, Math.PI], a: [-3.4, 0.9, 1.5],
    premia() { }, depois: () => Ensina.depois('norte'), sai() { Ensina.d().v.norte = S.day || 1; }, ini(c) { c.A.tiao.leva('en_maco'); Norte.esc = ''; },
    async f(c) {
      const A = c.A.tiao; A.vai(-1.6, 0.6); await c.espera(0.8); await c.fala('tiao', 'Adivinhe o que eu fiz ontem? Andei a serra inteira! Abriram uma estrada, da lavra até o paredão.', null, 'feliz');
      await c.fala('tiao', 'Desenhei um mapa. Não repare na letra, que eu desenho melhor com chave de fenda.', null, 'timido'); A.faz('entrega', '', 0.5); A.leva(0); c.poe('mp', 'no_mapa', 1.5, 0.4, { pula: 1 }); c.som('papel'); P.body.sente('surpresa', 2.5); await c.espera(0.6);
      await c.fala('tiao', 'A lavra fica aqui, no pé do morro. E destes três lugares eu gostei mais que de motor novo.', null, 'feliz'); for (let i = 0; i < 3; i++) { c.poe('b' + i, 'no_band' + i, 1.5 + BA[i][0], 0.4 + BA[i][1], { pula: 1, s: 1.15 }); c.som('planta'); await c.espera(0.24); }
      const p = await c.tarefa('Aonde você quer ir primeiro?', 'bandeira' in IC ? 'bandeira' : 'mapa', PT.map(([x, z], i) => ({ x, z, i, ox: 1.5 + BA[i][0] - x, oz: 0.4 + BA[i][1] - z, hx: 0.2, hz: 0.12, mk: 1.4, t: ['Cachoeira', 'Campina', 'Brejo'][i], a: { k: 'pensa', n: 1, d: 0.5 } })), { um: 1 }); Norte.esc = IDL[p.i]; c.som('fita'); P.body.sente('feliz', 3); await c.fala('tiao', FALA[p.i], null, 'feliz');
      A.faz('conta', '', 1.4); await c.fala('tiao', 'E tem um mirante lá no alto. De noite dá para contar as luzes do vale. A primeira que eu achei foi a da sua varanda.', null, 'amor'); const i = await c.fala('tiao', 'O ônibus já sobe até lá. Vamos conhecer?', ['Quero ir agora', 'Mais tarde'], 'feliz'); Ensina.foi = i ? 2 : 1; await c.fala('tiao', i ? 'Sem pressa! A serra não sai do lugar. Está tudo no seu mapa.' : 'Boa viagem! E olhe para cima, que o paredão merece.', null, 'feliz');
    },
  };
  // o mais perto dos que a pessoa ainda não conhece. O que ela escolheu no mapa vem primeiro
  Object.assign(Norte, { prox() { const f = k => !S.st['nor_' + k]; if (this.esc && f(this.esc)) return this.esc; return Object.keys(LUGN).filter(f).sort((a, b) => dist(LUGN[a][2], LUGN[a][3], P.x, P.z) - dist(LUGN[b][2], LUGN[b][3], P.x, P.z))[0] || 'mirante'; }, ir(k) { const q = LUGN[k]; Onibus.vai(q[2], q[3], q[0]); } });
  const pa = Ensina.palco, de = Ensina.depois, gu = Ensina.guia;
  Ensina.palco = function (id) { if (id !== 'norte') return pa.call(this, id); const of = S.ofi, c = Sitio.pt('casa', 0, 5); S.ofi = Object.assign({}, of, { norte: [c[0], c[1]] }); try { return pa.call(this, id); } finally { if (of) S.ofi = of; else delete S.ofi; } };
  Ensina.depois = function (id) { if (id !== 'norte') return de.call(this, id); const agora = this.foi !== 2; this.foi = null; if (!ENSI.norte.falta()) { saveLocal(); return; } if (agora) { this.segue(id); saveLocal(); this.cartaz(id, 'Ir para lá', () => setTimeout(() => { if (mode === 'play') Norte.ir(Norte.prox()); }, 60)); } else { saveLocal(); toast('Está anotado no seu caderno: toque no seu nível.'); } };
  Ensina.guia = function (m) { const p = m.p; if (!p.no) return gu.call(this, m); if (p.no === 2) return Guia.fora(() => { const o = POI.find(q => q.id === 'nor_mira'); if (Mira.on) return null; return Ctx.k === 'poi' && Ctx.o === o ? { el: '#b-act', t: Guia.toque() + ' Subir.' } : { w: [o.x, o.z], t: 'Vá até o Mirante da Serra.' }; }); const q = LUGN[Norte.prox()]; if (mode === 'phone') return { el: '#ph [data-a=close]', t: 'Feche o celular.' }; return { w: [q[2], q[3]], t: `Vá conhecer: ${q[0]}.` }; };
}
