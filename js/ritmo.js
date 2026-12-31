'use strict';
// ============================================================
// ritmo.js — 60 quadros por segundo, no celular e no computador
// Ritmo mede de quanto em quanto tempo a tela se renova, conta os quadros que chegam tarde e, em Imagem Automática,
// alivia o desenho um degrau por vez até eles pararem. Depois de um tempo sem atraso, experimenta voltar um degrau.
// 'vale-ritmo' guarda o degrau deste aparelho. Na televisão quem cuida disso é o TV, em stage.js.
// Mini guarda as miniaturas prontas no aparelho (IndexedDB), para não desenhar tudo de novo a cada abertura.
// ============================================================
const Ritmo = {
  // degraus: 0 tudo · 1 nuvens e raios de sol refeitos quadro sim, quadro não (a sombra é sempre em todo quadro: a de quem anda ia e voltava) · 2 sem brilho nem reflexo · 3 também sem sombra
  K: 'vale-ritmo', TOPO: 3, nv: 0, p: 1000 / 60, div: 1, u: 0, J: [], tarde: 0, esp: 120, bom: 0, prova: 0, provas: 0, fps: 0, fn: 0, ft: 0, el: null,
  nivel() { if (TV.on || !S) return 0; const q = S.set.q; return q === 'leve' ? 3 : q === 'alta' ? 0 : this.nv; },
  le() { try { const v = +localStorage.getItem(this.K); this.nv = v > 0 && v <= this.TOPO ? v | 0 : 0; } catch (e) { } },
  grava() { try { localStorage.setItem(this.K, String(this.nv)); } catch (e) { } },
  // o passo da tela, medido enquanto o jogo carrega: 16,7 ms em uma tela de 60 Hz, 8,3 em uma de 120, 33 em um celular no modo de economia
  mede() {
    this.le(); return new Promise(ok => {
      const L = []; let a = 0, fim = 0; const acaba = () => { if (fim) return; fim = 1; L.sort((x, y) => x - y); if (L.length > 7) this.passoDa(L[L.length >> 2]); ok(); };
      const vai = t => { if (fim) return; if (a && t > a) L.push(t - a); a = t; if (L.length > 14) acaba(); else requestAnimationFrame(vai); }; requestAnimationFrame(vai); setTimeout(acaba, 700);
    });
  },
  passoDa(ms) { this.p = Math.max(3, Math.min(50, ms)); this.div = Stage.touch ? this.metade() : 1; },
  metade() { const hz = 1000 / this.p; return hz > 75 ? Math.max(1, Math.floor(hz / 58)) : 1; }, // em tela de 120 Hz, um quadro sim, outro não: 60 certinhos, sem esquentar o celular
  // o que só seria montado na primeira vez que aparecesse, e travava um quadro cada: carro da rua, pose de bicho, ferramenta na mão e quem passa na calçada
  adianta() {
    const D = Fila.D, bota = f => D.push(f); for (const k of new Set(TKIND.map(q => q[0]))) for (let c = 0; c < 7; c++) bota(() => vehGeo(k, PAINTS[c]));
    { const v = {}; for (const a of S.animals) { const k = a.type + (a.p || 0); if (v[k]) continue; v[k] = 1; for (const f of PASSO[a.type].c ? [1, 2, 3, 4] : [1, 2]) bota(() => Bicho.pose({ type: a.type, p: a.p }, f)); } } for (const f of [1, 2, 5, 6]) bota(() => poseGeo('caramelo', f));
    for (const n of ['rega', 'enxada', 'cesto', 'semente', 'martelo', 'machado', 'picareta', 'caneca', 'esponja']) bota(() => toolGeo(n)); bota(() => Pele.tabela()); bota(() => Pele.pecas()); // e as peças dos menus: papel, alfinete, abas
    const anda = q => { bota(() => { const [l, w] = q(); corpoDe(w, l); }); bota(() => { const [l, w] = q(); cabecaBase(w, l); }); }; for (let i = 0; i < S.staff.length; i++) { const id = S.staff[i], n = S.staff.slice(0, i).filter(k => k === id).length; anda(() => { const w = crewOf(id, n).look; return [w, w]; }); }
    if (!Visita.on) Frota.adianta(bota); if (!Visita.on) for (const n of ['qd_tric', 'qd_cx', 'fo_fogo', ...RECEITAS.filter(r => r.fo).map(r => 'd_' + r.id)]) bota(() => geo(n)); // caminhão-tanque, guindaste e quem vem com eles
    if (!Visita.on) for (const [f, L] of [[Varzea.sabe(), ['vz_comporta', 'vz_tampa', 'vz_estaca']], [Domingo.sabe(), ['dm_canto']], [Buque.sabe(), ['bancaflor', 'tq_carroca']], [Tear.sabe(), ['tear', 'tr_roda', 'tr_lanca', 'redet', 'i_algodao', 'i_tecido', 'i_manta']], [Rotulo.sabe(), ['balcaorot', 'rot_caixa', 'rot_aberta', 'rot_marca']], [Radio.sabe(), ['radiov', 'rad_antena']], [Chale.sabe(), ['chale', 'ch_cad', 'ch_pl0', 'ch_pl1']], [Muti.sabe('escola'), ['esc_0', 'esc_1', 'esc_2', 'esc_3' + Muti.cor(), 'esc_bat', 'esc_folha']], [Muti.sabe('alto'), ['alt_casa1', 'alt_casa2', 'alt_poco', 'alt_galin', 'alt_canteiro']]]) if (f) for (const n of L) bota(() => geo(n)); // 3.55, 3.59 e 3.60
    for (let i = 0; i < 24; i++) anda(() => Elenco.faz(i)); for (let i = 0; i < 6; i++) { anda(() => Elenco.crianca('v', i)); anda(() => Elenco.crianca('z', i)); anda(() => Elenco.crianca('e', i)); }
    for (const [l, w] of Norte.GE) anda(() => [l, vestido(w)]); for (const n of ['nor_seco', 'nor_agua']) bota(() => geo(n)); // a serra
    for (const id in VIZ) anda(() => Viz.roupa(id)); for (const n of ['onibus', 'ch_mala0', 'ch_mala1', 'ch_mala2', 'bola', 'fo_rachado', 'q_bruto', 'folhinha', 'vn_garrafa', 'vn_monte', 'vn_bike', 'vn_carro', 'vn_lambe']) bota(() => geo(n));
    { const a = S.ano && S.ano.a; if (a && a.k === 'bicho' && BICHOMB[a.i]) { bota(() => geo(BICHOMB[a.i].com)); for (const f of [0, 1, 2]) bota(() => poseGeo('bm_' + a.i, f)); } } // o bicho do mato que está por perto
  },
  // pelo relógio, e não contando: há celular que muda sozinho de 120 para 60 Hz, e aí todo quadro tem de ser desenhado
  vez(t) { if (this.div > 1 && !TV.on && t - this.u >= 0 && t - this.u < this.p * (this.div - 0.5)) return false; this.u = t; return true; },
  // o relógio do navegador erra um ou dois milésimos por quadro, para mais e para menos, e a tela não: sem isto o chão andaria aos trancos. O que sobra ou falta é devolvido aos poucos. Quadro perdido de verdade passa inteiro
  md: 16.7, dv: 0,
  liso(raw) { if (!(raw > 0) || Math.abs(raw - this.md) > 3.4) { if (raw > 0 && raw < 60) this.md += (raw - this.md) * 0.06; this.dv = 0; return raw; } this.md += (raw - this.md) * 0.06; this.dv += raw - this.md; const c = this.dv * 0.08; this.dv -= c; return this.md + c; },
  // raw: tempo desde o quadro anterior
  conta(raw) {
    if (Mapa.on) { this.esp = Math.max(this.esp, 45); return; } // o mapa desenha o vale em pedaços grandes: não conta como lentidão do jogo
    if (raw <= 0 || raw > 400) { this.esp = Math.max(this.esp, 30); return; }
    this.ft += raw; if (++this.fn >= 30) { this.fps = Math.round(1000 * this.fn / this.ft); this.fn = this.ft = 0; this.mostra(); }
    if (TV.on || S.set.q !== 'auto') return; if (this.esp > 0) { this.esp--; return; } if (Fila.L.length) return;
    const a = this.p * this.div; this.J.push(raw); if (raw > a * 1.45) this.tarde++; const pv = this.prova; if (this.J.length < (pv ? 40 : 120)) return; // a experiência de voltar um degrau se decide em menos de um segundo
    const J = this.J.sort((x, y) => x - y), t = this.tarde; this.J = []; this.tarde = 0; if (this.div === 1 && J[pv ? 4 : 12] < this.p * 0.8) { this.passoDa(J[pv ? 4 : 12]); return; } // a medida do carregamento saiu lenta demais
    if (t > (pv ? 3 : 6)) this.alivia(J, a); else if (t < 3) { if (++this.bom >= (pv ? 8 : this.provas ? 60 : 12)) { this.bom = 0; if (pv) { this.prova = this.provas = 0; this.grava(); } else if (this.nv > 0 && this.provas < 2) { this.nv--; this.prova = 1; this.esp = 45; } } } else this.bom = 0;
  },
  alivia(J, a) {
    this.bom = 0; this.esp = 45; if (this.prova) { this.prova = 0; this.provas++; }
    if (this.div < this.metade()) this.div = this.metade(); // computador com tela rápida: antes de tirar efeito, desenha na metade do passo
    else if (this.nv < this.TOPO) { this.nv++; this.grava(); } else if (J[12] > a * 1.7) { this.p = J[J.length >> 1] / this.div; this.nv = 0; this.grava(); } // nem no mais leve: é o aparelho que está segurando a tela, em modo de economia
  },
  mostra() {
    const v = S.set.vq && mode !== 'title'; if (!v) { if (this.el) this.el.hidden = true; return; } let e = this.el; if (!e) { e = this.el = document.createElement('div'); e.id = 'vq'; Stage.el.appendChild(e); } e.hidden = false; const t = this.fps + ' quadros por segundo'; if (e.textContent !== t) e.textContent = t;
  },
};
const Mini = {
  v: Array.from(document.scripts).map(s => /notas\.js/.test(s.src) ? '' : s.src.split('?v=')[1] || '').join(''), n0: 0, bd: null, par: 0,
  serve(k) { return !/^q\[|^serra:/.test(k); }, // o rosto de quem joga muda com a roupa: fica de fora
  le() {
    return new Promise(ok => {
      const nao = () => ok(); setTimeout(nao, 1500); let q; try { q = indexedDB.open('terrinha-mini', 1); } catch (e) { nao(); return; } q.onupgradeneeded = () => { q.result.createObjectStore('m'); }; q.onerror = q.onblocked = nao;
      q.onsuccess = () => { try { this.bd = q.result; const g = this.bd.transaction('m').objectStore('m').get('tudo'); g.onerror = nao; g.onsuccess = () => { const r = g.result; if (r && r.v === this.v) for (const k in r.c) if (typeof r.c[k] === 'string' && /^data:image\/png;base64,[\w+/=]+$/.test(r.c[k])) { this.n0++; if (!Thumb.cache[k]) Thumb.cache[k] = r.c[k]; } ok(); }; } catch (e) { nao(); } };
    });
  },
  guarda() { if (!this.bd) return; const c = {}; let n = 0; for (const k in Thumb.cache) if (n < 1200 && this.serve(k)) { c[k] = Thumb.cache[k]; n++; } if (n <= this.n0) return; try { this.bd.transaction('m', 'readwrite').objectStore('m').put({ v: this.v, c }, 'tudo'); this.n0 = n; } catch (e) { } },
  // desenhar uma miniatura custa mais que um quadro: só na abertura, com uma janela aberta ou com quem joga parado há um tempo
  pode() { return !document.hidden && !Fila.L.length && !Fila.D.length && this.calma(); },
  calma() { if (!S) return false; if (mode === 'title' || mode === 'sheet') return true; if (mode !== 'play' || P.v > 0.05 || inp.act || inp.m || P.path || P.auto) { this.par = 0; return false; } const t = performance.now(); if (!this.par) this.par = t; return t - this.par > 1500; },
};
addEventListener('visibilitychange', () => { if (document.hidden) Mini.guarda(); });
