'use strict';
// ============================================================
// degraus.js — cada coisa é conquistada aos poucos: primeiro com as próprias mãos, depois na loja, por último no celular
// S.prg = { n: nível da fazenda quando a regra nova chegou (0 = começou nela), m: { material: 1, já à venda }, a: { loja: 1, já no celular }, q: [dia do próximo leilão, os três carros], k: vezes que saiu do leilão sem nada (js/pregao.js) }
//   Fazenda que já existia antes da 3.45 fica com tudo o que já estava aberto. O que se abre nunca mais se fecha
//   Coisa nova à venda: material ganha uma linha em FEZ; loja que vira aplicativo ganha uma linha em CASA
// ============================================================
const Degrau = {
  // o que a pessoa faz com as próprias mãos até o Trem Bão passar a trazer. n: quantas · v: quantas já foram · t: como se pede
  FEZ: {
    madeira: { n: 12, v: s => s.arvores || 0, t: 'Corte 12 árvores', q: 'árvores cortadas' },
    pedra: { n: 40, v: s => (s.pedras || 0) * 3 + (s.m_pedra || 0), t: 'Junte 40 pedras', q: 'pedras' },
    tabua: { n: 40, v: s => Math.max(s.tabuas || 0, s.serrou || 0), t: 'Serre 40 tábuas', q: 'tábuas serradas' },
    prego: { n: 150, v: s => s.fj_prego || 0, t: 'Forje 150 pregos', q: 'pregos forjados' },
    parafuso: { n: 40, v: s => s.fj_parafuso || 0, t: 'Forje 40 parafusos', q: 'parafusos forjados' },
    viga: { n: 6, v: s => s.fj_viga || 0, t: 'Forje 6 vigas', q: 'vigas forjadas' },
  },
  // a loja de verdade de cada aplicativo de compra. A primeira compra feita em pessoa dá o cartão da loja, e com ele o aplicativo
  CASA: {
    trem: { p: 'estacao', nm: 'Trem Bão', o: 'na estação', b: 'Ir até a estação', x: 'Tudo da estação, entregue na sua porteira.' },
    garagem: { p: 'concessionaria', nm: 'Jacaré Multimarcas', o: 'na loja do Tião', b: 'Ir até a loja', x: 'Veículo novo também pelo celular.' },
    estilo: { p: 'boutique', nm: 'Boutique Flor', o: 'na Boutique Flor', b: 'Ir até a boutique', x: 'A coleção inteira da Lia, sem sair de casa.' },
    celular: { p: 'nando', nm: 'Loja do Nando', o: 'na loja do Nando', b: 'Ir até a loja', x: 'Aparelho, internet e plano pelo celular.' },
  },
  on: () => !!(S && S.prg) && !Visita.on,
  // ---------- material ----------
  quanto(k) { const f = this.FEZ[k]; return f && S ? Math.min(f.n, f.v(S.st || {})) : 0; },
  mat(k) { const f = this.FEZ[k]; if (!f || !S || !S.prg) return true; return !!(S.prg.m && S.prg.m[k]) || this.quanto(k) >= f.n; },
  // de uma lista do que falta: o que a loja vende e o que ainda sai das próprias mãos
  parte(f) { const a = {}, b = {}; for (const k in f) (this.mat(k) ? a : b)[k] = f[k]; return [a, b]; },
  vende(f) { return Object.keys(f).every(k => this.mat(k)); },
  // ---------- aplicativos ----------
  app(k) { return !this.CASA[k] || !S || !S.prg || !!(S.prg.a && S.prg.a[k]); },
  fechado(k) { return !this.app(k); },
  ganha(k) { // comprou em pessoa
    if (!S || !S.prg || !this.CASA[k] || this.app(k)) return; (S.prg.a = S.prg.a || {})[k] = 1; const c = this.CASA[k]; Gesto.depois(0.7, () => { if (mode === 'phone') phToast('Cartão da loja! Agora também pelo celular.', 0); }); Ev.emit('note', { app: k, t: c.nm + ' no seu celular', x: c.x, big: 1 });
  },
  DE: { veh: 'garagem', wear: 'estilo', cel: 'celular', wifi: 'celular', plano: 'celular', mov: 'trem', deco: 'trem', papel: 'trem', mat: 'trem' },
  // a bicicleta não conta: o cartão do Jacaré vem com o primeiro veículo de motor
  comprou(kind, id) { const k = this.DE[kind]; if (k && !(kind === 'veh' && (id === 'bike' || Real.velho(VEH_BY[id]) < 1))) this.ganha(k); },
  // as partes da Loja abrem uma por vez, quando já servem para alguma coisa
  parteLoja(k) {
    if (!S || !S.prg || (S.prg.a && S.prg.a.loja)) return true; if (k === 'animais') return S.animals.length > 0 || Cur.algum() || Zero.tem('pasto'); if (k === 'ferramentas') return S.lv >= 4; if (k === 'irrigacao') return S.lv >= 6 || S.irr.some(Boolean);
    if (k === 'fabricas') return S.lv >= 5 || Object.keys(S.fact).length > 0; if (k === 'obras') return S.lv >= 5; if (this.CASA[k]) return this.app(k); return true;
  },
  loja: () => !S || S.lv >= 2 && (!S.prg || ['animais', 'ferramentas', 'trem', 'garagem', 'estilo', 'celular'].some(k => k === 'animais' || k === 'ferramentas' ? Degrau.parteLoja(k) : Degrau.app(k))),
  // quem toca em uma compra que ainda não está no celular é levado até a loja de verdade
  desvia(k, arg) {
    if (!this.on() || !this.CASA[k] || this.app(k)) return false; if (arg && (arg.loja || arg.estacao)) return false; if (k === 'garagem' && !(arg && arg.tab === 'comprar') && (Object.keys(S.veh).length || Comb.tem() || Comb.cap())) return false; this.porta(k); return true;
  },
  porta(k, f) {
    const c = this.CASA[k]; if (Phone.on) Phone.close(true); if (sheetOn) closeSheet(); Snd.play('ui');
    if (k === 'garagem' && Pregao.tem() && !this.novo()) { const bk = S.lv >= 2 && !S.veh.bike; sheet(`<div class="day unb dgp"><small>Ainda não está no celular</small><div class="unf">${img('v:picape:1:11')}</div><h2>Comece por um usado</h2><p>O Tião leiloa três carros por dia, no pátio em frente à lavra. Quem dá o lance maior leva. Zero quilômetro, só mais para a frente.</p><div class="two"><button class="btn" data-s="${bk ? 'loja' : 'x'}">${bk ? 'Só a bicicleta' : 'Agora não'}</button><button class="btn go" data-s="ir">Ir ao leilão</button></div></div>`, { f: q => { closeSheet(); if (q === 'ir') Pregao.ir(); else if (q === 'loja') this.vai(k, f); } }); return; }
    sheet(`<div class="day unb dgp"><small>Ainda não está no celular</small><div class="unf">${k === 'trem' ? img('m:maria') : k === 'garagem' ? img('v:caju:2') : k === 'estilo' ? img('w:dress:chita') : `<img alt="" src="${celArt(S.cel === 'arara1' ? 'pit3' : 'arara1')}">`}</div><h2>${c.nm}</h2><p>Faça a primeira compra ${c.o}. Você ganha o cartão da loja, e ela passa a atender pelo celular.</p><div class="two"><button class="btn" data-s="x">Agora não</button><button class="btn go" data-s="ir">${c.b}</button></div></div>`, { f: q => { closeSheet(); if (q === 'ir') this.vai(k, f); } });
  },
  vai(k, f) { const c = this.CASA[k]; this.mt = k === 'trem' && f === 'mat' ? 1 : 0; goPlace(c.p); },
  // o guia das metas: até a porta da loja de verdade
  guia(k, pra) {
    const c = this.CASA[k], T = Guia.toque(); if (mode === 'phone' && Phone.cur === k) return undefined; const n = { trem: 'a estação', garagem: 'a loja do Tião, na cidade', estilo: 'a Boutique Flor, na cidade', celular: 'a loja do Nando, na praça da cidade' }[k];
    return Guia.fora(() => Guia.poi(c.p, `${pra ? pra + ' ' : ''}Vá até ${n}.`, T + ({ trem: ' Trem Bão.', garagem: ' Entrar.', estilo: ' Entrar.', celular: ' Celulares.' }[k])));
  },
  // ---------- veículos: primeiro usado, no leilão; zero quilômetro só mais tarde ----------
  NV: { quad: 7, moto: 7, picape: 8, caju: 9, trator: 9, garoa: 10, capivara: 10, onca: 12, colheitadeira: 13, gt: 15, caminhao: 16, carreta: 20 },
  novo: () => VEHS.some(v => v.id !== 'bike' && !S.veh[v.id] && paraTi(v) && S.lv >= Degrau.lvV(v)), // já dá para comprar algum zero quilômetro
  lvV(v) { const n = this.NV[v.id]; return !n || !S || !S.prg || v.lv <= (S.prg.n || 0) ? v.lv : n; },
  // ---------- guarda ----------
  // fazenda que já existia: fica aberto tudo o que já estava aberto. m0: as condições de até a 3.44
  garante() {
    if (!S || !S.made || S.prg || Visita.on || Duo.socio()) return; const p = S.prg = { n: S.lv, m: {}, a: {} }; if (S.obz && S.mi < -4) S.mi -= 2; /* duas metas novas, a lavra e a forja, entraram logo antes do celeiro */ if (S.lv >= 2) { p.a.trem = p.a.garagem = p.a.loja = 1; for (const k in this.FEZ) p.m[k] = 1; } if (S.mi >= 6 || S.lv >= 4) p.a.celular = 1; if (S.mi >= 7 || S.lv >= 4) p.a.estilo = 1;
  },
  limpa(o) {
    if (!o || typeof o !== 'object' || Array.isArray(o) || !Number.isFinite(o.n)) return null; const n = v => Number.isFinite(v) ? clamp(Math.floor(v), 0, 1e6) : 0, r = { n: Math.min(999, n(o.n)), m: {}, a: {} }; for (const k in this.FEZ) if (o.m && o.m[k]) r.m[k] = 1; for (const k of [...Object.keys(this.CASA), 'loja']) if (o.a && o.a[k]) r.a[k] = 1; for (const k of ['k', 'mi']) if (o[k] !== undefined) r[k] = n(o[k]); const q = Array.isArray(o.q) && Array.isArray(o.q[1]) ? o.q[1].filter(l => Array.isArray(l) && VEH_BY[l[0]] && !Pregao.NAO[l[0]]).slice(0, 3).map(l => [l[0], clamp(n(l[1]), 1, 15), Math.min(PAINTS.length - 1, n(l[2]))]) : []; if (q.length) r.q = [n(o.q[0]), q]; return r;
  },
  torta(o) { const b = v => !!v && typeof v === 'object' && !Array.isArray(v); return o !== undefined && !(b(o) && Number.isFinite(o.n) && b(o.m) && b(o.a) && (o.q === undefined || Array.isArray(o.q) && Number.isFinite(o.q[0]) && Array.isArray(o.q[1]) && o.q[1].length < 4 && o.q[1].every(l => Array.isArray(l) && VEH_BY[l[0]] && Number.isFinite(l[1]) && l[2] >= 0 && l[2] < PAINTS.length))); },
  t: 0,
  passo(dt) { // a loja percebe que a pessoa já sabe fazer aquilo
    if ((this.t -= dt) > 0) return; this.t = 1.1; if (!S || !S.made || !S.prg || Visita.on || Duo.socio() || Dentro.on === 'lavra' || Oficio.on || Lenha.J || Gesto.on || mode !== 'play') return; const m = S.prg.m = S.prg.m || {};
    for (const k in this.FEZ) { if (m[k] || this.quanto(k) < this.FEZ[k].n) continue; m[k] = 1; Snd.play('meta'); Ev.emit('note', { app: 'trem', im: 'i:' + k, t: `Trem Bão: ${MATRB[k].nm} à venda`, x: `Você já provou que sabe fazer. Agora também dá para comprar ${this.app('trem') ? 'pelo celular' : 'na estação'}.`, big: 1 }); saveLocal(); return; }
  },
};
// ---------- a compra pelo celular espera o cartão da loja ----------
{ const g = Phone.go, o = Phone.open; Phone.go = function (a, b) { if (a && Degrau.desvia(a, b)) return; return g.call(this, a, b); }; Phone.open = function (a, b) { if (a && Degrau.desvia(a, b)) return; return o.call(this, a, b); }; }
