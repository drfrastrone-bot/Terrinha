'use strict';
// ============================================================
// reformacena.js: a Lia mostra que casa também se veste (3.53). É a apresentação da reforma, no caminho do Ensina: chama, cena curta, cartaz e passo a passo
//   A maquete que a pessoa escolhe na cena é a mesma que aparece, em tamanho de verdade, na casa dela quando a planta abre
// ============================================================
const MAQT = ['022414', '131133', '012211']; // só modelos que o nível 4 já abre: tijolinho, palha e rede · toldo e deque · tabuinha e grade
model('fe_rolo', g => { g.c(0.07, 0.07, 0.62, 0, 0.1, 0, [0x4f8cc0, 0x7db4e0], { axis: 'x', seg: 12 }); g.c(0.035, 0.035, 0.64, 0, 0.1, 0, 0xeaf6ff, { axis: 'x', seg: 8 }); g.b(0.05, 0.16, 0.16, 0, 0.02, 0, 0xe5533f, { r: 0.01 }); });
model('fe_base', g => { g.b(1.62, 0.07, 1.5, 0, 0, 0, [PAL.woodD, PAL.woodL], { r: 0.02 }); g.b(1.5, 0.03, 1.38, 0, 0.07, 0, 0x7fc25a, { r: 0 }); g.b(0.4, 0.02, 0.36, 0, 0.09, 0.52, 0xe0c08a, { r: 0 }); for (const [x, z] of [[-0.62, -0.5], [0.62, -0.42]]) g.blob(0.13, x, 0.19, z, [0x3f8f3f, 0x95d060], { det: 1 }); });
ENSI.reforma = {
  nm: 'O modelo das construções', ic: 'planta', c: '#2f6fa8', quem: 'lia', chama: 'Ei! Trouxe uma ideia para a sua casa!',
  falta: () => !S.st.reformou && !S.fep, quer: () => S.mi >= 0 && S.lv >= 4 && Zero.tem('casa') && !(S.ens && (S.ens.s || Ensina.K.some(k => k !== 'reforma' && S.ens.v[k] === S.day))),
  resumo: 'Telhado, parede, porta, janela e varanda: cada construção pode ter a sua cara.',
  passos: [
    { t: 'Escolha um modelo novo em Arrumar', v: () => S.fep || S.st.reformou ? 1 : 0, n: 1, r: 60, x: 20, fe: 1 },
    { t: 'Termine a sua primeira reforma', v: () => S.st.reformou ? 1 : 0, n: 1, r: 140, x: 40, fe: 2 }],
  fim: 'Ficou a sua cara! Cada modelo que você constrói é seu para sempre: dá para trocar de um para o outro de graça. E o celeiro, a banca, o rancho e as fábricas também têm os deles.',
};
Ensina.K.push('reforma');
CARTZ.reforma = { sm: 'O modelo das construções', h: 'Uma fazenda com a sua cara', L: () => [[['m:casa0'], 'Em Arrumar, toque na construção e em Modelo'], [['fe:casa:0:2', 'fe:casa:5:1'], 'Escolha as partes e veja na hora como fica'], [['i:madeira', 'i:prego'], 'Pague, leve o material e construa'], [['m:casa0~012211'], 'O que já é seu troca de graça']] };
{
  const FALA = ['Tijolinho, palha e uma rede na varanda! Essa casa pede café e conversa comprida.', 'Toldo na janela e deque no sol! Dá para ouvir o mar, e nem tem mar por aqui.', 'Tabuinha no telhado e grade na varanda! Parece que tem bolo no forno.'], PT = [[-2.5, -0.1], [0, -0.4], [2.5, -0.1]];
  CAPH.lia.reforma = {
    ic: 'reforma', icb: 'planta', sempulo: 1, fica: 1, h: [6.5, 18.5], hc: 9.5, onde: 'na sua fazenda', sub: 'Novidade no vale', cap: { t: 'Casa também se veste' }, mundo: () => Ensina.palco('reforma'), area: [-4.4, -1.4, 4.4, 2.6], z: 0.66, alto: 0.5, p: [1.1, 1.5, Math.PI], a: [-3.5, 1.3, 1.5],
    premia() { }, depois: () => Ensina.depois('reforma'), sai() { Ensina.d().v.reforma = S.day || 1; }, ini(c) { c.A.lia.leva('fe_rolo'); Reforma.maq = 0; },
    async f(c) {
      const A = c.A.lia; A.vai(-1.1, 1.35); await c.espera(0.9); await c.fala('lia', 'Vim pela estrada e quase passei direto! A sua casa é linda, mas é igualzinha à do papel da loja.', null, 'surpresa');
      await c.fala('lia', 'Roupa a gente escolhe para contar quem é. Com casa é a mesma coisa! Por isso eu trouxe três maquetes.', null, 'feliz'); A.faz('entrega', '', 0.5); A.leva(0);
      for (let i = 0; i < 3; i++) { c.poe('mb' + i, 'fe_base', PT[i][0], PT[i][1], { bate: [0.95, 0.86], s: 1.2, pula: 1 }); c.poe('mq' + i, 'casa0~' + MAQT[i], PT[i][0], PT[i][1] - 0.12, { y: 0.12, s: 0.33, pula: 1 }); c.som('caixa'); await c.espera(0.35); } P.body.sente('surpresa', 2);
      const p = await c.tarefa('Escolha a maquete que tem a sua cara', 'planta', PT.map(([x, z], i) => ({ x, z: z + 1.25, oz: -0.6, i, hx: 0.55, hz: 0.16, mk: 1.9, t: 'Escolher', a: { k: 'pensa', n: 1, d: 0.5 } })), { um: 1 }); Reforma.maq = p.i; for (let i = 0; i < 3; i++) if (i !== p.i) { c.tira('mq' + i); c.tira('mb' + i); } c.som('fita'); P.body.sente('feliz', 3);
      await c.fala('lia', FALA[p.i], null, 'feliz'); A.faz('conta', '', 1.4); await c.fala('lia', 'E tem um motivo maior. A cada luz que você acende, passa mais gente na estrada. Quero que olhem para cá e digam: “É ali! Aquela é a fazenda!”', null, 'pensa');
      const i = await c.fala('lia', 'A planta está pronta. Quer ver essa ideia na sua casa, em tamanho de verdade?', ['Quero ver', 'Mais tarde'], 'feliz'); Ensina.foi = i ? 2 : 1; await c.fala('lia', i ? 'Sem pressa! Quando quiser, é em Arrumar: toque na casa e em Modelo.' : 'Troque a parte que quiser. A casa é sua, eu só trouxe o papel!', null, 'feliz');
    },
  };
  // ---------- ligações com o Ensina ----------
  const de = Ensina.depois, gu = Ensina.guia, di = Ensina.direto, pa = Ensina.palco;
  Ensina.palco = function (id) { if (id !== 'reforma') return pa.call(this, id); const of = S.ofi, c = Sitio.pt('casa', 0, 5); S.ofi = Object.assign({}, of, { reforma: [c[0], c[1]] }); try { return pa.call(this, id); } finally { if (of) S.ofi = of; else delete S.ofi; } };
  Ensina.depois = function (id) { if (id !== 'reforma') return de.call(this, id); const agora = this.foi !== 2; this.foi = null; if (!ENSI[id].falta()) { saveLocal(); return; } if (agora) { this.segue(id); saveLocal(); this.cartaz(id, 'Abrir a planta', () => setTimeout(() => Reforma.comeca(MAQT[Reforma.maq || 0]), 60)); } else { saveLocal(); toast('Está anotado no seu caderno: toque no seu nível.'); } };
  Ensina.guia = function (m) {
    const p = m.p, T = Guia.toque(); if (!p.fe) return gu.call(this, m); if (p.fe === 2) return Canteiro.guia('fei', T); if (mode === 'phone') return { el: '#ph [data-a=close]', t: 'Feche o celular.' }; if (P.x > 40 && P.x < 300) return Guia.volta(''); if (P.veh) return { el: '#b-car', t: 'Saia do veículo.' }; if (Dentro.on) return { w: Sitio.pt('casa', 0, 4), t: 'Vá para fora.' }; return { el: '#b-obra', t: `${T} Arrumar. Escolha a casa e depois Modelo.` };
  };
  Ensina.direto = function () { const m = this.meta(); if (!m || !m.p.fe) return di.call(this); if (m.p.fe !== 1 || P.veh || Dentro.on || P.x > 40 || (mode !== 'play' && mode !== 'phone')) return false; Snd.play('ui'); return Reforma.comeca(); };
  // abre Arrumar já na planta da casa, com a maquete escolhida (só o que o nível já abre)
  Reforma.comeca = function (c) {
    Obra.abre('mover'); if (mode !== 'obra') return false; Obra.escolhe({ t: 'p', id: 'casa' }); this.abre('casa'); if (!this.on) return true; const a = Fe.todo('casa'); if (c && !/[1-9]/.test(a) && !Fe.emObra('casa')) { this.c = c.split('').map((d, i) => Fe.meu('casa', i, +d) || S.lv >= FEI.casa.P[i].op[+d][2] ? d : a[i]).join(''); this.mostra(); this.tela(); setTimeout(() => { if (this.on) Obra.dica('Troque a parte que quiser'); }, 700); } return true;
  };
  const f = warmIcons.lista; warmIcons.lista = () => f().concat(S && S.lv >= 3 ? FEI.casa.P.reduce((L, p, i) => L.concat(p.op.map((_, n) => `fe:casa:${i}:${n}`)), []) : []); // as figuras da planta já ficam prontas
  // o vale comenta a reforma no dia seguinte
  Object.assign(FALOB, {
    feicasa: { lia: 'A sua casa ficou com a sua cara! Diminuí o passo na estrada só para olhar mais.', cida: 'Quase não reconheci a casa! Aí senti o cheiro de café e soube que era a mesma.', osvaldo: 'Entreguei uma carta aqui perto e o povo já dizia: “é depois daquela casa bonita”.', bia: 'Fotografei a sua casa nova! A de antes também era bonita. Fotografei as duas.' },
    feiceleiro: { osvaldo: 'Celeiro de cara nova! A colheita vai até entrar com o pé limpo.', tiao: 'O celeiro ficou um luxo! Se tiver vaga para calhambeque, me avise.', lia: 'Vi o celeiro novo da estrada. Fachada é a primeira roupa que a gente mostra!' },
    feibanca: { cida: 'A banca ficou uma graça! Comprei dois maços de couve sem precisar.', neusa: 'Banca bonita vende mais, e isso o banco assina embaixo!', bia: 'A sua banca saiu em três fotos hoje. E eu só tirei duas!' },
    feirancho: { tiao: 'O pessoal do rancho está se achando! Agora só chamam de “residência”.', cida: 'Quem trabalha bem merece casa bonita. O rancho ficou um carinho.', lia: 'O rancho novo está um charme! Quase pedi emprego.' },
  });
  for (const k of FEFAB) FALOB['fei' + k] = { lia: 'A fábrica ficou elegante! Até a fumaça sai mais bem-vestida.', osvaldo: 'Passei na fábrica e pensei que era loja nova! Ficou bonita demais.', neusa: 'Fábrica arrumada passa confiança. Já anotei na sua ficha.' };
}
