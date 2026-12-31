'use strict';
// ============================================================
// lagocena.js — a Jacira mostra que o chão também se desenha (3.54). É a apresentação do lago, dos canteiros e dos pisos, no caminho do Ensina
//   A flor que a pessoa escolhe na cena já vem na mão quando Arrumar abre, ao lado do lago
// ============================================================
IC.passarela = icPx(['............', 'x..........x', 'x..........x', 'xxxxxxxxxxxx', 'xx.xx.xx.xxx', 'xx.xx.xx.xxx', 'xx.xx.xx.xxx', 'xxxxxxxxxxxx', 'x...x..x...x', '.xx..xx..xx.', 'x..xx..xx..x', '............']);
IC.lago = icPx(['............', '............', '...xxxxxx...', '.xxxxxxxxxx.', 'xxx..xxxxxxx', 'xxxxxxxx..xx', 'xx..xxxxxxxx', 'xxxxxxxxxxx.', '.xxxxx..xxx.', '..xxxxxxxx..', '............', '............']);
{
  const vaso = (g, c) => { g.c(0.17, 0.12, 0.24, 0, 0, 0, [0xa8502e, 0xd9764a], { seg: 12 }); g.c(0.19, 0.19, 0.06, 0, 0.22, 0, 0xe58a5a, { seg: 12 }); g.c(0.15, 0.15, 0.03, 0, 0.27, 0, 0x4a2c1a, { seg: 12 }); c(g); }, hs = (g, x, z, h) => g.b(0.045, h, 0.045, x, 0.28, z, [0x2f7a34, 0x57ae3a], { r: 0 }), fo = (g, x, z, a) => g.b(0.05, 0.2, 0.12, x, 0.28, z, [0x3f8f3f, 0x7cc452], { r: 0.01, rz: a });
  model('te_vaso0', g => vaso(g, () => { for (const [x, z, h, c] of [[0, 0, 0.42, [0xd23a86, 0xf78cc4]], [-0.11, 0.04, 0.3, [0xc9861a, 0xffcf3a]], [0.11, 0.05, 0.26, [0xc8302c, 0xf0565a]]]) { hs(g, x, z, h); g.b(0.13, 0.13, 0.12, x, 0.26 + h, z, c, { r: 0.02 }); g.b(0.04, 0.06, 0.1, x - 0.045, 0.38 + h, z, c[1], { r: 0 }); g.b(0.04, 0.06, 0.1, x + 0.045, 0.38 + h, z, c[1], { r: 0 }); } fo(g, -0.06, 0.09, 0.4); fo(g, 0.07, 0.09, -0.4); }));
  model('te_vaso1', g => vaso(g, () => { for (const [x, z, h] of [[-0.1, 0.02, 0.32], [0, -0.03, 0.44], [0.1, 0.03, 0.34], [-0.04, 0.07, 0.26], [0.06, 0.08, 0.24]]) { hs(g, x, z, h * 0.5); for (let i = 0; i < 4; i++) g.b(0.075 - i * 0.008, 0.055, 0.07, x + (i % 2 ? 0.008 : -0.008), 0.28 + h * 0.5 + i * 0.06, z, i % 2 ? 0xb88af0 : 0x8e5fd0, { r: 0 }); } }));
  model('te_vaso2', g => vaso(g, () => { hs(g, 0, 0, 0.44); g.c(0.17, 0.17, 0.05, 0, 0.8, 0.03, 0xffcf3a, { axis: 'z', seg: 10 }); g.c(0.085, 0.085, 0.07, 0, 0.8, 0.05, 0x6b4322, { axis: 'z', seg: 10 }); fo(g, -0.08, 0.04, 0.7); fo(g, 0.08, 0.04, -0.7); }));
  // o lago de mentirinha, riscado no chão: 0 o risco, 1 o buraco, 2 com água
  const oval = (g, r, c, y, k) => { for (let i = -7; i <= 7; i++) { const z = i / 7.5, w = Math.sqrt(1 - z * z) * r * (1 + Math.sin(i * 1.3 + k) * 0.05); g.b(w * 2, 0.012, r * 0.098, Math.sin(i * 0.9) * 0.04, y, z * r * 0.66, c, { r: 0 }); } };
  model('te_risco', g => { for (let i = 0; i < 22; i++) { const a = i / 22 * TAU; if (i % 3 !== 2) g.b(0.16, 0.012, 0.05, Math.cos(a) * 1.02, 0.004, Math.sin(a) * 0.68, 0xf4efe2, { r: 0, ry: -a + Math.PI / 2 }); } }); model('te_cova', g => { oval(g, 1.02, 0x7a4c2c, 0.002, 1); oval(g, 0.92, 0x4a2a18, 0.012, 1); });
  model('te_agua', g => { oval(g, 1.02, 0x7a4c2c, 0.002, 1); oval(g, 0.92, 0x56b8d8, 0.012, 1); oval(g, 0.62, 0x3a94c0, 0.022, 2); for (const [x, z, w] of [[-0.4, -0.2, 0.26], [0.2, 0.1, 0.34], [0.45, -0.26, 0.16], [-0.1, 0.34, 0.2]]) g.b(w, 0.012, 0.035, x, 0.036, z, 0xe6f8fc, { r: 0 }); });
  model('te_graveto', g => { g.b(0.05, 0.05, 0.9, 0, 0, 0.2, [0x6b4322, 0x94683e], { r: 0.01 }); g.b(0.035, 0.035, 0.2, 0.06, 0, 0.36, 0x6b4322, { r: 0, ry: 0.7 }); });
}
ENSI.terreno = {
  nm: 'O terreno do seu jeito', ic: 'lago', c: '#2f8aa8', quem: 'jacira', chama: 'Ô de casa! Trouxe flor e trouxe uma ideia!',
  falta: () => !S.st.lagos && !Sitio.CH.some(v => v === 10), quer: () => S.mi >= 0 && S.lv >= 6 && Zero.tem('casa') && !(S.ens && (S.ens.s || Ensina.K.some(k => k !== 'terreno' && S.ens.v[k] === S.day))),
  resumo: 'Lago, riacho, canteiro de flores e piso de toda cor: você desenha, cava e a água chega.',
  passos: [
    { t: 'Desenhe um lago ou um canteiro em Arrumar', v: () => Terreno.on && Sitio.CH.some(v => v === 10 || v === 15) || S.st.lagos ? 1 : 0, n: 1, r: 60, x: 20, te: 1 },
    { t: 'Cave e encha o seu primeiro lago', v: () => S.st.lagos ? 1 : 0, n: 1, r: 160, x: 45, te: 2 }],
  fim: 'Passei na estrada e ouvi sapo cantando na sua fazenda! Agora é só cuidar. Quando pescar no rio, traga um peixe para morar aí: ele fica nadando, e você vê a sombra dele na água.',
};
Ensina.K.push('terreno');
CARTZ.terreno = { sm: 'O terreno do seu jeito', h: 'O chão também se desenha', L: () => [[['m:te_risco'], 'Em Arrumar, Chão, escolha Água ou Flores e desenhe com o dedo'], [['i:pedra', 'm:te_cova'], 'O desenho fica marcado. Chegue perto e cave'], [['m:te_agua'], 'O caminhão-pipa vem e enche'], [['m:te_vaso1', 'm:te_vaso2'], 'Plante em volta. Borboleta e peixe chegam depois']] };
{
  const FALA = ['Tulipa! Misturada assim, ninguém passa sem olhar.', 'Lavanda! Vai cheirar até a porteira. As abelhas agradecem.', 'Girassol! Esse acompanha o sol o dia inteiro, igual a gente na roça.'], FL = [3, 4, 5], PT = [[-2.4, 1.1], [-1.7, 1.75], [-3, 1.9]], RI = [[-0.2, 0.95], [1.5, 1.1], [2.35, 0.1]];
  CAPH.jacira.terreno = {
    ic: 'terreno', icb: 'lago', sempulo: 1, fica: 1, h: [6.5, 18.5], hc: 9.5, onde: 'na sua fazenda', sub: 'Novidade no vale', cap: { t: 'Onde o sapo canta' }, mundo: () => Ensina.palco('terreno'), area: [-4.4, -1.4, 4.4, 2.6], z: 0.66, alto: 0.4, p: [0.2, 1.9, Math.PI], a: [-3.4, 0.9, 1.5],
    premia() { }, depois: () => Ensina.depois('terreno'), sai() { Ensina.d().v.terreno = S.day || 1; }, ini(c) { c.A.jacira.leva('te_vaso1'); Lago.fl = 0; },
    async f(c) {
      const A = c.A.jacira; A.vai(-1.5, 0.7); await c.espera(0.8); await c.fala('jacira', 'Que terra boa você tem aqui! Mas está tão quietinha… Sabe o que eu não ouvi? Sapo.', null, 'pensa');
      await c.fala('jacira', 'O seu avô dizia: fazenda sem água não tem sapo, e sem sapo cantando ninguém dorme direito.', null, 'feliz'); c.leva('te_graveto'); c.som('caixa');
      await c.fala('jacira', 'Pegue este graveto. Me mostre onde ficaria um laguinho!', null, 'feliz'); c.poe('risco', 'te_risco', 0.95, 0.35, { s: 0.01 }); let R = RI.map(([x, z], i) => ({ x, z, i, hx: 0.2, hz: 0.12, mk: 1.2, t: 'Riscar', a: { k: 'ara', fe: 'enxada', n: 1, d: 0.5, som: 'terra', cor: [0x8a5a34, 0xd0a878], y: 0.1 } }));
      for (let n = 0; n < 3; n++) { const p = await c.tarefa(`Risque o chão · ${n + 1} de 3`, 'lago', R, { um: 1 }); R = R.filter(q => q.i !== p.i); c.tira('risco'); c.poe('risco', 'te_risco', 0.95, 0.35, { s: 0.45 + n * 0.32, pula: 1 }); c.som('terra'); } c.leva(0);
      await c.fala('jacira', 'Isso! Agora feche o olho e imagine a pá, o buraco… e o caminhão-pipa chegando.', null, 'feliz'); c.poe('cova', 'te_cova', 0.95, 0.35, { s: 1.1 }); c.tira('risco'); c.som('terra'); await c.espera(0.7); c.poe('agua', 'te_agua', 0.95, 0.35, { s: 1.1, pula: 1 }); c.tira('cova'); c.som('agua'); P.body.sente('surpresa', 2.5); await c.espera(0.8);
      await c.fala('jacira', 'Viu? De mentirinha já é bonito. E lago pede flor em volta! Trouxe três mudas. Qual combina com você?', null, 'feliz'); A.faz('entrega', '', 0.5); A.leva(0); for (let i = 0; i < 3; i++) { c.poe('v' + i, 'te_vaso' + i, PT[i][0], PT[i][1] - 0.45, { s: 1.15, pula: 1 }); c.som('planta'); await c.espera(0.22); }
      const p = await c.tarefa('Escolha a sua flor', 'plantar', PT.map(([x, z], i) => ({ x, z: z + 0.12, oz: -0.4, i, hx: 0.2, hz: 0.12, mk: 1.5, t: 'Escolher', a: { k: 'pensa', n: 1, d: 0.5 } })), { um: 1 }); Lago.fl = FL[p.i]; for (let i = 0; i < 3; i++) if (i !== p.i) c.tira('v' + i); c.move('v' + p.i, 0.2, 1.15, 0, 0.6, 0.5); c.som('fita'); P.body.sente('feliz', 3); await c.fala('jacira', FALA[p.i], null, 'feliz');
      A.faz('conta', '', 1.4); await c.fala('jacira', 'E não é só enfeite. Flor perto da banca chama freguês, e peixe que você pescar pode vir morar no seu lago.', null, 'pensa'); const i = await c.fala('jacira', 'Vamos fazer de verdade? Você desenha com o dedo, do tamanho que quiser.', ['Vamos desenhar', 'Mais tarde'], 'feliz'); Ensina.foi = i ? 2 : 1; await c.fala('jacira', i ? 'Sem pressa, a terra espera! Quando quiser, é em Arrumar, Chão.' : 'Comece pequeno! Dá para aumentar depois, e apagar também.', null, 'feliz');
    },
  };
  const de = Ensina.depois, gu = Ensina.guia, di = Ensina.direto, pa = Ensina.palco;
  Ensina.palco = function (id) { if (id !== 'terreno') return pa.call(this, id); const of = S.ofi, c = Sitio.pt('casa', 0, 5); S.ofi = Object.assign({}, of, { terreno: [c[0], c[1]] }); try { return pa.call(this, id); } finally { if (of) S.ofi = of; else delete S.ofi; } };
  Ensina.depois = function (id) { if (id !== 'terreno') return de.call(this, id); const agora = this.foi !== 2; this.foi = null; if (!ENSI[id].falta()) { saveLocal(); return; } if (agora) { this.segue(id); saveLocal(); this.cartaz(id, 'Começar a desenhar', () => setTimeout(() => Lago.comeca(), 60)); } else { saveLocal(); toast('Está anotado no seu caderno: toque no seu nível.'); } };
  Ensina.guia = function (m) {
    const p = m.p, T = Guia.toque(); if (!p.te) return gu.call(this, m); if (mode === 'phone') return { el: '#ph [data-a=close]', t: 'Feche o celular.' }; if (P.x > 40 && P.x < 300) return Guia.volta(''); if (P.veh) return { el: '#b-car', t: 'Saia do veículo.' }; if (Dentro.on) return { w: Sitio.pt('casa', 0, 4), t: 'Vá para fora.' };
    if (p.te === 2) { if (Lenha.J && Lenha.J.k === 'lago') return null; if (Lago.N[0]) { let b = Lago.marca(P.x, P.z, 40); if (b >= 0) return { w: Piso.meioM(b), t: 'Chegue perto da marca no chão e cave.' }; } if (Lago.N[1]) return { w: Piso.meioM(Sitio.AG.indexOf(1)), t: 'O caminhão-pipa está chegando.' }; } return { el: '#b-obra', t: p.te === 2 ? `${T} Arrumar. Em Chão, escolha Água e desenhe o lago.` : `${T} Arrumar. Em Chão, escolha Água ou Flores.` };
  };
  Ensina.direto = function () { const m = this.meta(); if (!m || !m.p.te) return di.call(this); if (P.veh || Dentro.on || P.x > 40 || (mode !== 'play' && mode !== 'phone')) return false; if (m.p.te === 2 && (Lago.N[0] || Lago.N[1])) return false; Snd.play('ui'); return Lago.comeca(); };
  // abre Arrumar na água, com o pincel do lago na mão
  Lago.comeca = function () { Obra.abre('chao'); if (mode !== 'obra') return false; Estante.fecha(); Estante.f.chao = 'a'; if (this.fl !== undefined) Pincel.ul.fl = this.fl; Obra.painel(); if (!Pincel.nada(10)) Obra.clica({ dataset: { o: 'pin', id: 'lago' } }); return true; };
  Object.assign(FALOB, { lago: { jacira: 'Ontem de noite ouvi sapo cantando para os lados da sua fazenda. Dormi que foi uma beleza!', cida: 'Fui levar um bolo e fiquei meia hora olhando o seu lago. O bolo esfriou, e nem liguei!', osvaldo: 'Agora a sua fazenda tem até água para refrescar o pé. Deixe eu entregar as cartas por aí mais devagar!', tiao: 'Lago bonito! Dá vontade de pôr um barquinho… Eu tenho um motor sobrando, viu?', helena: 'Já apareceu libélula por lá? É sinal de água limpa. Vou querer ver de perto!', bia: 'O pôr do sol no seu lago rendeu a minha melhor foto do mês!' } });
}
