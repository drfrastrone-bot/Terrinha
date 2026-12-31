'use strict';
// ============================================================
// ciscena.js — o Seu Osvaldo traz a conta de água e mostra como o vô Firmino guardava água embaixo da terra (3.58). É a apresentação do reservatório, no caminho do Ensina
//   Um balde na terra seca, e o sol bebe. O mesmo balde em um pote enterrado, com tampa, e a água espera. O resto é o tamanho do pote
// ============================================================
{
  const te = [0x7a4a2c, 0xb07a4c], ba = [0x9a4a30, 0xd07a52];
  model('ci_seca', g => { g.c(0.86, 0.94, 0.03, 0, 0, 0, [0xb08a5a, 0xd8b684], { seg: 18 }); for (const [x, z, w, a] of [[-0.2, 0.1, 0.7, 0.4], [0.24, -0.2, 0.6, -0.9], [0.1, 0.36, 0.44, 0.1], [-0.36, -0.3, 0.4, -0.3], [0.44, 0.22, 0.34, 1.1]]) g.b(w, 0.012, 0.035, x, 0.028, z, 0x7a5632, { r: 0, ry: a }); });
  model('ci_poca', g => { g.c(0.6, 0.64, 0.014, 0, 0.03, 0, 0x5a86a0, { seg: 18 }); g.c(0.52, 0.56, 0.014, 0.02, 0.036, 0, 0x7cc4ea, { seg: 18 }); g.b(0.3, 0.012, 0.04, -0.1, 0.05, -0.16, 0xe6f8ff, { r: 0 }); });
  model('ci_pote', g => { g.c(0.72, 0.84, 0.1, 0, 0, 0, te, { seg: 18 }); for (let i = 0; i < 9; i++) { const a = i * 0.7; g.blob(0.1, Math.sin(a) * 0.7, 0.05, Math.cos(a) * 0.7, te, { det: 1, seed: i, amp: 0.4 }); } g.c(0.44, 0.4, 0.2, 0, 0.08, 0, ba, { seg: 18 }); g.c(0.48, 0.48, 0.06, 0, 0.26, 0, ba, { seg: 18 }); g.c(0.38, 0.38, 0.02, 0, 0.31, 0, 0x241812, { seg: 18 }); g.b(0.05, 0.03, 0.03, 0.3, 0.2, 0.36, 0xfff0d0, { r: 0 }); });
  model('ci_nivel', g => { g.c(0.37, 0.37, 0.02, 0, 0, 0, 0x4fa8dc, { seg: 18 }); g.b(0.3, 0.012, 0.04, -0.06, 0.02, -0.08, 0xe6f8ff, { r: 0 }); g.b(0.14, 0.012, 0.03, 0.12, 0.02, 0.1, 0xbfe8fb, { r: 0 }); });
  model('ci_tampa', g => { g.c(0.47, 0.5, 0.07, 0, 0, 0, [0x8a5a34, 0xc08a52], { seg: 18 }); g.c(0.09, 0.12, 0.1, 0, 0.07, 0, [0x6a4024, 0xa8733f], { seg: 10 }); });
}
ENSI.cisterna = {
  nm: 'Água da fazenda', ic: 'cisterna', c: '#2f7fb8', quem: 'osvaldo', chama: 'Ô de casa! A sua conta de água veio parar comigo!',
  falta: () => !Cisterna.tem(), quer: () => S.mi >= 0 && S.lv >= 8 && Zero.tem('casa') && Zero.tem('poco') && !(S.ens && (S.ens.s || Ensina.K.some(k => k !== 'cisterna' && S.ens.v[k] === S.day))),
  resumo: 'Água guardada embaixo da terra rega a roça, cuida dos bichos e dispensa a conta da rua.',
  passos: [
    { t: 'Construa o reservatório de água', v: () => Cisterna.tem() ? 1 : 0, n: 1, r: 260, x: 60, obra: 'cisterna' },
    { t: 'Guarde 5 mil litros de água', v: () => S.st.litros || 0, n: 5000, r: 280, x: 65, ag: 1 },
    { t: 'Passe um dia sem a água da rua', v: () => S.st.semrua ? 1 : 0, n: 1, r: 360, x: 80, ag: 2 }],
  fim: 'Um dia inteiro com a sua própria água! O carteiro vai sentir falta da sua conta. Se um dia o nível baixar demais, abra a roda vermelha de novo, ou chame o caminhão-pipa. Água a gente guarda antes de precisar.',
};
Ensina.K.push('cisterna');
CARTZ.cisterna = { sm: 'Água da fazenda', h: 'Água guardada espera por você', L: () => [[['m:cisterna1'], 'O reservatório fica embaixo da terra'], [['m:poco', 'm:qt_balde'], 'Encha no poço. A chuva ajuda de graça'], [['m:cis_pipa2'], 'Sem tempo? Chame o caminhão-pipa'], [['m:cis_reg'], 'Feche a água da rua, e a conta some']] };
CAPH.osvaldo.cisterna = {
  ic: 'gota', icb: 'gota', sempulo: 1, fica: 1, h: [6.5, 18.5], hc: 9.5, onde: 'na sua fazenda', sub: 'Novidade na fazenda', cap: { t: 'A conta de água' }, mundo: () => Ensina.palco('cisterna'), area: [-4.4, -1.4, 4.4, 2.6], z: 0.66, alto: 0.4, p: [-0.9, 1.7, 2.2], a: [-3.4, 0.9, 1.5],
  premia() { }, depois: () => Ensina.depois('cisterna'), sai() { Ensina.d().v.cisterna = S.day || 1; }, ini(c) { c.A.osvaldo.leva('en_maco'); c.poe('se', 'ci_seca', 0.5, 0.1); c.poe('pt', 'ci_pote', 2.7, 0.1); c.poe('b1', 'qt_balde', 0.62, 1.62, { s: 1.5 }); c.poe('b2', 'qt_balde', 0.1, 1.5, { s: 1.5 }); },
  async f(c) {
    const A = c.A.osvaldo, v = cent(Mes.custos().agua * Est.DIAS); A.vai(-1.9, 0.3); await c.espera(0.8); await c.fala('osvaldo', v > 0 ? `Trouxe a sua conta. São ${rs(v)} por estação, só de água! Eu precisei sentar.` : 'Trouxe a sua conta de água. Eu precisei sentar.', null, 'surpresa');
    await c.fala('osvaldo', 'O Firmino nunca pagou água da rua. Uma vez eu perguntei como, e ele me mostrou com dois baldes. Vou fazer igual.', null, 'feliz'); A.leva(0); A.faz('aceno', '', 0.6); const AG = { k: 'enche', n: 1, d: 0.85, som: 'agua', cor: [0x7cc8f5, 0xbfe8fb, 0xffffff], y: 0.3 };
    const p = c.pega('b2'); await c.tarefa('Pegue um balde', 'balde', [{ x: -0.62, z: 1.5, ox: 0.72, hx: 0.2, hz: 0.2, t: 'Pegar', a: 'pega', fim: () => { p.visible = false; c.leva('qt_balde'); } }]); await c.tarefa('Jogue a água na terra seca', 'balde', [{ x: -0.72, z: 0.5, ox: 1.2, oz: -0.4, hx: 0.2, hz: 0.25, t: 'Jogar', a: AG, fim: () => { c.leva(0); c.poe('po', 'ci_poca', 0.5, 0.1, { pula: 1 }); } }]);
    c.balao('osvaldo', 'Agora espere um pouquinho...'); await c.espera(1.1); const q = c.pega('po'); for (let i = 0; i < 26; i++) { const k = 1 - (i + 1) / 26; q.scale.set(Math.max(0.01, k), 1, Math.max(0.01, k)); await c.espera(0.055); } q.visible = false; P.body.sente('surpresa', 2); await c.fala('osvaldo', 'Viu? O sol bebeu tudo. Agora o outro balde, neste pote enterrado.', null, 'feliz');
    const b = c.pega('b1'); await c.tarefa('Pegue o outro balde', 'balde', [{ x: -0.1, z: 1.62, ox: 0.72, hx: 0.2, hz: 0.2, t: 'Pegar', a: 'pega', fim: () => { b.visible = false; c.leva('qt_balde'); } }]); await c.tarefa('Encha o pote', 'gota', [{ x: 1.55, z: 0.5, ox: 1.15, oz: -0.4, hx: 0.2, hz: 0.25, n: 2, t: 'Encher', a: AG, bate: k => { if (k === 1) c.poe('nv', 'ci_nivel', 2.7, 0.1, { y: 0.325, s: 0.8 }); else { c.leva(0); const m = c.pega('nv'); m.scale.setScalar(1); m.position.y = 0.34; } } }]);
    await c.tarefa('Ponha a tampa', 'cisterna', [{ x: 1.55, z: 0.5, ox: 1.15, oz: -0.4, hx: 0.2, hz: 0.25, t: 'Tampar', a: 'poe', fim: () => c.poe('ta', 'ci_tampa', 2.7, 0.1, { y: 0.32, pula: 1 }) }]); await c.fala('osvaldo', 'Essa daí continua fresca até a semana que vem. O resto é só o tamanho do pote!', null, 'feliz');
    A.faz('conta', '', 1.4); await c.fala('osvaldo', 'Um reservatório embaixo da fazenda guarda dezesseis mil litros. Enche no poço, com a chuva do telhado ou com o caminhão-pipa. E a conta da rua acaba.', null, 'feliz');
    const i = await c.fala('osvaldo', 'Dá trabalho, não vou mentir. Mas é um trabalho que mata a sede da roça inteira. Vamos cavar?', ['Vamos cavar', 'Mais tarde'], 'feliz'); Ensina.foi = i ? 2 : 1; await c.fala('osvaldo', i ? 'Sem pressa! A conta chega todo mês, então você não vai esquecer.' : 'É assim que se fala! Escolha um lugar perto da roça. E não erre o poço!', null, 'feliz');
  },
};
{
  const gu = Ensina.guia; Ensina.guia = function (m) {
    const p = m.p; if (!p.ag) return gu.call(this, m); const T = Guia.toque(); if (mode === 'phone') return { el: '#ph [data-a=close]', t: 'Feche o celular.' }; if (!Cisterna.tem()) return { t: '' };
    if (p.ag === 1) { if (Lenha.J && Lenha.J.k === 'bomba') return { t: '' }; if (Dentro.on) return Dentro.on === 'cisterna' ? { w: [Dentro.X + Cissala.EX, 1.2], t: 'Suba a escada. A bomba fica lá fora.' } : { t: 'Vá para fora.', w: Sitio.pt('casa', 0, 4) }; if (Cisterna.falta() < 1) return { t: '' }; return Ctx.k === 'poi' && Ctx.o && Ctx.o.id === 'cisbomba' ? { el: '#b-act', t: T + ' Bombear.' } : { w: Cisterna.pt(0.42, 1.12), t: 'Vá até a bomba de alavanca, no reservatório.' }; }
    if (!Cisterna.aberto()) return { t: '' }; /* fechada: agora é só deixar o dia passar */ if (Dentro.on === 'cisterna') { const k = Dentro.perto(); return k && k.ic === 'registro' ? { el: '#b-act', t: T + ' Fechar a rua.' } : { w: [Dentro.X + Cissala.RX, 1.1], t: 'Gire a roda vermelha para fechar a água da rua.' }; } if (Dentro.on) return { t: 'Vá para fora.', w: Sitio.pt('casa', 0, 4) }; return Ctx.k === 'poi' && Ctx.o && Ctx.o.id === 'cisterna' ? { el: '#b-act', t: T + ' Descer.' } : { w: Cisterna.pt(1.08, 0.4), t: 'Desça no reservatório.' };
  };
}
