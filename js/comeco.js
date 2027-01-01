'use strict';
// ============================================================
// comeco.js — o começo sem fila: a pessoa escolhe por onde ir, e tudo o que ela faz conta na hora (3.63)
//   Só o comecinho é guiado, até a primeira venda (GU metas). Depois, as mesmas metas de sempre ficam abertas em quatro rumos, em qualquer ordem
//   Não é outra lista: cada meta mora em um rumo só (RUMO) e continua acendendo a luz dela (lampioes.js). O rumo diz apenas qual aparece na placa do alto
//   O que a pessoa fizer fora da vez é pago na hora, com o mesmo prêmio. Antes do nível 3, só as metas do começo pagam: o jogo não ficou mais fácil
// S.zl = as metas do começo que ainda faltam ('obz_banca:1'). Some quando acaba. S.mi vai de -22 a -15 no comecinho e passa a 6 quando a escolha abre
// S.rm = o rumo que esta pessoa segue ('vende', 'faz', 'cria', 'vale'). É de cada uma, no jogo a dois (Duo.MEU) · S.seen.rmz = já viu a escolha
//   Meta nova: o nome dela entra também em um RUMO e, se depender de outra, em ANTES
// ============================================================
IC.placa4 = icPx(['.....xx.....', '.xxxxxxxxx..', '.xxxxxxxxxx.', '.xxxxxxxxx..', '.....xx.....', '..xxxxxxxxx.', '.xxxxxxxxxx.', '..xxxxxxxxx.', '.....xx.....', '.....xx.....', '.....xx.....', '...xxxxxx...']);
const ZMB = Object.create(null); for (const m of ZM) ZMB[midM(m)] = m;
const GU = 8; // quantas são as do comecinho: a última é a primeira venda
const RUMO = [
  { id: 'vende', nm: 'Vender', ic: 'sacola', c: '#c2553a', r: 'telha', im: ['m:banca0'], L: ['mao:8', 'citySale:36', 'obz_banca:1', 'standSale:8', 'obz_quadro:1', 'bilhetes:2', 'obz_posto:1', 'contract:1', 'cargo:1', 'contract:3', 'citySale:80', 'feiras:1', 'sponsors:1', 'sponsors:2', 'bestDay:25000', 'fregueses:100', 'caminhao:1', 'bestDay:150000', 'heli:1'] },
  { id: 'faz', nm: 'Construir', ic: 'martelo', c: '#3c78b4', r: 'telhaz', im: ['m:celeiro0'], L: ['mato:8', 'fer_machado:1', 'arvores:2', 'obz_poco:1', 'roca:1', 'ferroc:8', 'fj_prego:40', 'obz_celeiro:1', 'plots:2', 'aconchego:14', 'lv_ferro:20', 'facts:1', 'fj_n:10', 'lv_fundo:3', 'factory:30', 'staff:1', 'irr:1', 'plots:4', 'trator:1', 'fj_casa:1', 'fj_fer:1', 'facts:2', 'staff:3', 'house:1', 'colheitadeira:1', 'gps:1', 'facts:4', 'house:2', 'plots:8', 'fact_engenho:1', 'fact_chocolateria:1'] },
  { id: 'cria', nm: 'Criar e cozinhar', ic: 'pata', c: '#b9791f', r: 'latao', im: ['a:galinha:0', 'm:d_paozinho'], L: ['planta:10', 'colhe:10', 'semc:20', 'outra:12', 'obz_c_galinha:1', 'animals:2', 'obz_forno:1', 'fez_d:paozinho:3', 'pratos:1', 'fez_d:bolo:1', 'fez_d:pao:1', 'animals:12', 'filhotes:1', 'tp_noite:1', 'tp_serve:15', 'crop_morango:300', 'receitas:8', 'animals:20', 'crop_cana:300', 'estrelas:25'] },
  { id: 'vale', nm: 'Conhecer o vale', ic: 'mapa', c: '#3f8a4a', r: 'toldov', im: ['m:onibus'], L: ['conversas:3', 'posts:1', 'hist_cida:1', 'peixes:3', 'cel:1', 'wifi:1', 'especies:5', 'doacoes:3', 'hist_osvaldo:1', 'clothes:1', 'doa:1', 'cafes:3', 'museu:8', 'coracoes:10', 'cidob:3', 'historias:1', 'especies:10', 'museu:20', 'followers:5000', 'obras:1', 'obras:3', 'obras:6', 'especies:20', 'museu:48'] },
], RUMOB = Object.create(null); for (const q of RUMO) RUMOB[q.id] = q;
const ANTES = { 'obz_banca:1': ['citySale:36'], 'standSale:8': ['obz_banca:1'], 'bilhetes:2': ['obz_quadro:1'], 'fj_prego:40': ['ferroc:8'], 'animals:2': ['obz_c_galinha:1'], 'fez_d:paozinho:3': ['obz_forno:1'], 'contract:1': ['obz_posto:1'], 'contract:3': ['obz_posto:1'], 'citySale:80': ['cargo:1'], 'feiras:1': ['obz_banca:1'], 'sponsors:1': ['obz_banca:1'], 'sponsors:2': ['sponsors:1'], 'fregueses:100': ['feiras:1'], 'fj_n:10': ['ferroc:8'], 'lv_fundo:3': ['lv_ferro:20'], 'factory:30': ['facts:1'], 'facts:2': ['facts:1'], 'staff:3': ['staff:1'], 'fj_fer:1': ['fj_n:10'], 'fj_casa:1': ['fj_n:10'], 'fez_d:bolo:1': ['hist_cida:1'], 'fez_d:pao:1': ['facts:1', 'hist_osvaldo:1'], 'hist_osvaldo:1': ['facts:1'], 'tp_serve:15': ['tp_noite:1'], 'tp_noite:1': ['pratos:1'], 'animals:12': ['animals:2'], 'filhotes:1': ['animals:2'], 'museu:8': ['doacoes:3'], 'cidob:3': ['doa:1'], 'irr:1': ['plots:2'], 'plots:4': ['plots:2'] };
// o nível em que cada uma abre fora da fila. O prêmio é o de sempre, e por isso as que pagam muito esperam o nível em que esse valor já é comum: escolher o rumo não deixa o jogo mais fácil
const LVZ = { 'outra:12': 2, 'animals:2': 3, 'fez_d:paozinho:3': 2, 'contract:1': 4, 'contract:3': 4, 'citySale:80': 4, 'peixes:3': 4, 'wifi:1': 4, 'pratos:1': 4, 'lv_ferro:20': 5, 'fj_n:10': 5, 'especies:5': 5, 'aconchego:14': 6, 'cafes:3': 6, 'museu:8': 6, 'animals:12': 7, 'sponsors:2': 8, 'crop_morango:300': 8, 'filhotes:1': 8, 'cidob:3': 8, 'coracoes:10': 9, 'bestDay:25000': 9, 'house:1': 9, 'followers:5000': 10, 'receitas:8': 11, 'museu:20': 14, 'fregueses:100': 14, 'historias:1': 16, 'obras:1': 16, 'bestDay:150000': 17, 'especies:10': 18, 'animals:20': 18, 'estrelas:25': 20, 'obras:3': 22, 'obras:6': 28, 'especies:20': 28, 'museu:48': 28 };
const Comeco = {
  on: () => !!(S && S.zl && S.zl.length), falta: id => !!(S && S.zl && S.zl.includes(id)),
  // ---------- quanto já foi feito das três que aceitam qualquer planta ----------
  val(k) { if (k === 'escolha') return 0; if (k !== 'planta' && k !== 'colhe' && k !== 'outra') return undefined; const p = k === 'colhe' ? 'crop_' : 'plant_'; let n = 0; for (const c of CROPS) if (k !== 'outra' || c.id !== 'trigo') n += S.st[p + c.id] || 0; return n; },
  // ---------- que meta é esta, se já foi feita, a partir de que nível ela abre ----------
  m: id => ZMB[id] || Lampi.meta1(id),
  feito(id) { const m = this.m(id); if (!m) return true; if (ZMB[id]) return !this.falta(id) || missionVal(m.k) >= m.n; return !!(S.mf && S.mf.includes(id)) || missionVal(m.k) >= m.n; },
  nivel(id) { const m = this.m(id), v = Math.max(LVZ[id] || 1, Lampi.nivel(m)); return this.on() && !ZMB[id] ? Math.max(3, v) : v; },
  // dá para fazer agora? { id } diz o que fazer primeiro; { lv, id } diz em que nível abre
  abre(id, n) { const lv = this.nivel(id); if (lv > S.lv) return { lv, id }; for (const a of ANTES[id] || []) if (!this.feito(a)) return n > 4 ? { lv: 99, id: a } : this.abre(a, (n || 0) + 1); return { id }; },
  // o próximo passo de um rumo: primeiro o que já dá para fazer, depois o que destrava outra coisa e, por fim, o nível em que ele volta a andar
  pc: {}, pT: 0, passo(r) {
    const t = performance.now(); if (this.pS !== S || t > this.pT) { this.pS = S; this.pT = t + 300; this.pc = {}; } if (this.pc[r]) return this.pc[r]; const L = RUMOB[r].L.filter(id => !this.feito(id)), A = L.map(id => this.abre(id)); let q = null;
    for (let i = 0; i < L.length && !q; i++) if (!A[i].lv && A[i].id === L[i]) q = A[i]; if (!q) q = A.find(a => !a.lv); if (!q && A.length) q = A.reduce((a, b) => b.lv < a.lv ? b : a); return this.pc[r] = q ? Object.assign({ m: this.m(q.id) }, q) : { fim: 1 };
  },
  // ---------- o que aparece na placa do alto ----------
  ESC: { t: 'Escolha por onde ir', m: '', who: 'cida', k: 'escolha', n: 1, r: 0, x: 0, g: '', esc: 1 },
  CES: { t: 'A Vó Cida vem vindo', m: '', who: 'cida', k: 'escolha', n: 1, r: 0, x: 0, g: '', ces: 1 }, // antes da escolha, ela traz o cesto (cesto.js)
  meta() {
    if (!S || !S.made || Visita.on || S.mi < 0 || !this.on() && !S.rm) return null; if (Cesto.espera()) return this.CES; const q = RUMOB[S.rm] && this.passo(S.rm); if (q && q.m && !q.lv) return Object.assign({}, q.m, { rm: S.rm }); const P = RUMO.map(r => [r.id, this.passo(r.id)]);
    if (P.some(p => p[1].m && !p[1].lv)) return this.ESC; if (!this.on()) return null; const L = P.filter(p => p[1].m).sort((a, b) => a[1].lv - b[1].lv)[0]; return L ? Object.assign({}, L[1].m, { rm: L[0] }) : null; // nada aberto neste nível: mostra a que abre primeiro
  },
  // ---------- a ajuda das metas que aceitam qualquer planta ----------
  leva(m, T) {
    if (m.ces) return Cesto.vindo();
    if (m.esc) return mode === 'phone' ? { el: '#ph [data-a=close]', t: 'Feche esta tela.' } : { el: '#h-mis', t: `${Pad.on ? 'Escolha por onde ir,' : Stage.touch ? 'Toque' : 'Clique'} aqui${Pad.on ? ' no alto.' : ' e escolha por onde ir.'}` }; if (m.k === 'planta') return Guia.campo(null, '', tilesLivres() ? 'plantar' : ''); if (m.k === 'colhe') return Guia.campo(null);
    if (m.k !== 'outra') return undefined; const ja = Plantio.mao(), L = CROPS.filter(c => c.id !== 'trigo' && !c.ag && S.lv >= c.lv && daHist(c) && (c.es === undefined || c.es === Est.n())).sort((a, b) => a.c - b.c); if (!L.length) return Guia.campo('trigo', 'A cenoura libera no nível 2.'); return Guia.campo(L.some(c => c.id === ja) ? ja : L[0].id, '', tilesLivres() ? 'plantar' : '');
  },
  // ---------- pagar: uma por vez, na ordem em que a pessoa fez ----------
  T: 0, pl: '', fora(m) { return this.pl !== midM(m); },
  // as do começo. Devolve se pagou alguma
  cobra() {
    const id = S.zl.find(id => ZMB[id] && missionVal(ZMB[id].k) >= ZMB[id].n); if (!id) return false; const m = ZMB[id]; for (const q of S.msgs) if (q.t === m.m) q.n = 0; S.zl = S.zl.filter(i => i !== id); this.anda(); cash(m.r, 'metas', { w: 'Meta concluída', x: m.t }); addXp(m.x); Ev.emit('mission', m); if (S.mi < 0) sendMission(); this.T = performance.now() + 1500; saveT = Math.min(saveT, 2); return true;
  },
  // em que ponto do comecinho a pessoa está. Depois da primeira venda, a fila acabou
  anda() { const z = S.zl; if (!z) return; const g = z.includes('mao:8') ? ZM.findIndex(m => z.includes(midM(m))) : GU; if (g < GU) S.mi = g - ZM.length; else if (S.mi < 0) this.solta(); if (!z.length) delete S.zl; this.pT = 0; Zero.proxima(); trilha(); },
  solta() { S.mi = Zero.ini; delete S.mf; if (S.lz) { delete S.lz.c; delete S.lz.v; } }, // a lista de sempre começa limpa
  // as de sempre: a cumprida fora da vez vem para a frente da lista, e checkMission paga. O que a fazenda já tinha feito antes de abrir aqui espera a vez, como antes, a não ser na luz que a pessoa segue
  ja: null, jS: null, traz() {
    if (S.mi < 0 || !S.mf || Duo.socio() || this.on() && S.lv < 3) return; const t = performance.now(); if (this.jS !== S) { this.jS = S; this.ja = new Set(MISSIONS.slice(S.mi + 1, FIXAS).filter(m => m && !m.des && this.nivel(midM(m)) <= S.lv && missionVal(m.k) >= m.n).map(midM)); } if (t < this.T) return;
    const q = LAMPB[S.lzs]; for (let j = S.mi + 1; j < FIXAS && j < MISSIONS.length; j++) { const m = MISSIONS[j], id = m && !m.des && midM(m); if (!id || missionVal(m.k) < m.n) continue; if (q && q.p.some(p => p.join(':') === id) || this.nivel(id) <= S.lv && !this.ja.has(id)) { MISSIONS.splice(j, 1); MISSIONS.splice(S.mi, 0, m); this.T = t + 1500; return; } }
  },
  // ---------- escolher ----------
  escolhe(id) {
    const q = this.passo(id); if (!q.m || q.lv) return false; S.rm = id; this.dx = Lampi.prontas().slice(); this.dS = S; delete S.lzs; delete S.cms; if (S.ens) delete S.ens.s; Guia.on = -1; this.pT = 0; this.recado(); saveLocal(); const e = $('h-mis'); setTimeout(() => { e.classList.remove('bate'); void e.offsetWidth; e.classList.add('bate'); }, 200); toast(`${RUMOB[id].nm}: ${min1(q.m.t)}.`); return true;
  },
  // luz que já esperava quando a pessoa escolheu o rumo não toma a placa de volta: o lampião continua no lugar, e no caderno
  dx: null, dS: null, deixou(id) { return !!(S.rm && this.dx && this.dS === S && this.dx.includes(id)); },
  larga() { this.dx = null; delete S.rm; Guia.on = -1; this.pT = 0; saveLocal(); },
  // quem pede conta o porquê no celular, uma vez só para cada meta
  recado(calmo) { const m = Guia.meta(); if (Duo.socio() || !m || !m.rm || !m.m || S.msgs.some(q => q.t === m.m)) return; message(m.who, m.m, calmo); },
  // a janela da escolha: uma placa de madeira na beira da estrada, com uma tábua para cada rumo
  abre4(nova) {
    const b = (r, i) => { const q = this.passo(r.id), lk = q.m && q.lv, on = S.rm === r.id && !lk && q.m, lz = q.m && LAMPB[Lampi.de(q.m)]; return `<button class="rmb ${i % 2 ? 'dd' : 'ee'} ${on ? 'on' : ''} ${lk ? 'lk' : q.fim ? 'fi' : ''}" data-s="${r.id}"${lk || q.fim ? ' aria-disabled="true"' : ''}><span class="rmi n${r.im.length}">${r.im.map(k => `<img alt="" data-k="${k}" src="${icon(k)}">`).join('')}</span><span class="rmx"><b>${r.nm}</b><small>${q.fim ? 'Tudo feito por aqui' : q.m.t}</small>${lk ? `<em>${svg('cad')}Abre no nível ${q.lv}</em>` : on ? `<em class="ag">${svg('bandeira')}Seu rumo agora</em>` : lz && !Lampi.on(lz.id) ? `<em>${svg('lampada')}${lz.nm}</em>` : q.fim ? `<em>${svg('ok')}Completo</em>` : ''}</span></button>`; };
    Snd.play('abre'); sheet(`<div class="rmh"><img alt="" src="${icon('f:cida:feliz')}"><div><h2>Por onde você quer ir?</h2><p>${nova === 2 ? 'Agora quem escolhe o rumo é você. Tudo o que fizer conta na hora, em qualquer ordem.' : nova ? 'A primeira venda já foi! Daqui em diante, quem manda é você. Tudo o que fizer conta, em qualquer ordem.' : 'Tudo o que você fizer conta, em qualquer ordem. Dá para trocar quando quiser.'}</p></div></div><div class="rmg">${RUMO.map(b).join('')}</div><div class="rmf">${S.rm ? '<button class="btn sm" data-s="para">Parar de seguir</button>' : ''}<button class="btn sm" data-s="x" data-v="1">${nova ? 'Depois eu escolho' : 'Fechar'}</button></div>`, {
      c: 'xl rmz', keep: nova, f: k => { if (k === 'para') { closeSheet(); this.larga(); return; } const q = this.passo(k); if (!q.m || q.lv) { Snd.play('erro'); toast(q.fim ? 'Este rumo já está completo.' : `Abre no nível ${q.lv}. Os outros já estão esperando você.`); return; } closeSheet(); Snd.play('meta'); buzz(14); this.escolhe(k); }, on: () => this.pinta()
    }); S.seen.rmz = 1;
  },
  pinta() { for (const e of document.querySelectorAll('#sheet-b .rmb')) { const c = this.tabua(e); c.className = 'rmc'; e.insertBefore(c, e.firstChild); } },
  // uma tábua: madeira clara com a ponta cortada em seta e pintada na cor do rumo, dois parafusos do lado do poste
  tabua(e) {
    const P = Pele; P.medida(); P.tabela(); const u = P.u, w = Math.round(e.offsetWidth / u), h = Math.round(e.offsetHeight / u), d = e.classList.contains('dd'), on = e.classList.contains('on'), lk = e.classList.contains('lk') || e.classList.contains('fi'), q = RUMOB[e.dataset.s], g = P.nova(w, h), B = 3, H = h - B, A = Math.round(h * 0.3), cor = P.id(q.r), br = P.id('branca'), X = i => d ? w - 1 - i : i; // X: quanto falta até a ponta
    const dentro = (i, j) => { const x = X(i), m = Math.abs(j - (H - 1) / 2) / ((H - 1) / 2); return j >= 0 && j < H && x >= m * A && x < w - (P.n(j * 0.5 + q.nm.length * 9, 3) > 0.62 ? 1 : 0); };
    P.pau(g, 0, 0, w, H, { r: 'tabua', t: lk ? 3.1 : on ? 5.8 : 5, s: q.nm.length * 7, b: 2, f: 0.75 }); P.cx(g, 0, 0, w, H, (i, j, k) => { if (!dentro(i, j)) { g.r[k] = 0; g.a[k] = 0; g.z[k] = 0; return; } const x = X(i) - Math.abs(j - (H - 1) / 2) / ((H - 1) / 2) * A, t = g.t[k]; if (x < A * 0.62) { g.r[k] = cor; g.t[k] = (lk ? 2.9 : 4.2) + (t - 5) * 0.55 - (P.n(i * 0.5, j * 0.5) > 0.74 ? 0.9 : 0); } else if (x < A * 0.62 + 2.4) { g.r[k] = br; g.t[k] = lk ? 3 : 5; } });
    P.cx(g, 0, 0, w, H, (i, j, k) => { if (!g.r[k]) return; const s = (a, b) => dentro(i + a, j + b); if (!s(-1, 0) || !s(1, 0) || !s(0, -1) || !s(0, 1)) { g.r[k] = P.id('viga'); g.t[k] = 0.6; g.z[k] = 0; } else if (on) { const a = !s(-2, 0) || !s(2, 0) || !s(0, -2) || !s(0, 2), b = !s(-4, 0) || !s(4, 0) || !s(0, -4) || !s(0, 4); if (a || b) { g.r[k] = P.id('latao'); g.t[k] = a ? (j < H / 2 ? 7 : 5.6) : (j < H / 2 ? 5 : 3.6); g.z[k] = 0; } } });
    for (let j = h - 1; j >= H - 2; j--) for (let i = 0; i < w; i++) { const k = j * w + i; if (g.r[k]) continue; let a = 0; for (let n = 1; n <= B; n++) if (dentro(i, j - n)) { a = n; break; } if (a) { g.r[k] = P.id('viga'); g.a[k] = 255; g.t[k] = a === 1 ? 2.6 : 1.3; } } // a espessura da tábua
    for (const y of [H * 0.26, H * 0.74]) P.bola(g, d ? 7 : w - 8, y, 2.1, 'ferro', lk ? 3.6 : 5, 1); return P.pronta(g);
  },
  // ---------- no Caderno da fazenda ----------
  cartao() {
    if (!S.made || Visita.on || S.mi < 0) return ''; const m = this.meta(), r = m && RUMOB[m.rm], q = r && this.passo(r.id), a = r && Guia.id() === 'rm:' + r.id + ':' + m.k + m.n;
    if (!r) return `<div class="card enm rmk" style="--a:#8a5a2b"><i>${svg('placa4')}</i><div class="cmt2"><small>Por onde ir</small><b>Escolha o seu rumo</b><span>Vender, construir, criar ou conhecer o vale. Tudo conta, em qualquer ordem.</span><div class="ln"><span></span><span class="cmg"><button class="pr" data-a="rumo" data-p="troca">Escolher</button></span></div></div></div>`;
    const v = Math.min(m.n, Math.floor(missionVal(m.k)) || 0); return `<div class="card enm rmk" style="--a:${r.c}"><i>${svg(r.ic)}</i><div class="cmt2"><small>Seu rumo: ${min1(r.nm)}</small><b>${m.t}</b>${q.lv ? `<span>Abre no nível ${q.lv}.</span>` : ''}${m.n > 1 ? `<div class="bar"><i style="width:${v / m.n * 100}%"></i></div>` : ''}<div class="ln"><span>Prêmio de ${rs(m.r)}</span><span class="cmg"><button class="btn sm" data-a="rumo" data-p="troca">Trocar</button>${a ? '<button class="pr" data-a="rumo" data-p="leva">Me leve lá</button>' : ''}</span></div></div></div>`;
  },
  clica(p) { if (p === 'troca') { Phone.close(true); this.abre4(); } else if (p === 'leva') { Guia.on = -1; Guia.ir(); } },
  // ---------- a hora de mostrar a escolha ----------
  q: 0, olha() {
    if (!S || !S.made || Visita.on) return; const m = Guia.meta(), id = m && !m.esc ? midM(m) : ''; if (m && m.rm) { const k = m.rm + id; if (this.vi !== k || this.vS !== S) { const novo = this.vS === S; this.vi = k; this.vS = S; this.recado(!novo); } } this.pl = id;
    if (this.eS !== S) { this.eS = S; this.eT = performance.now(); } if (S.mi < 0 || S.seen.rmz || Duo.socio() || !this.on() && (S.rm || S.mi >= FIXAS || performance.now() - this.eT < 25000)) return; /* quem já tinha passado do começo vê uma vez só, depois de uns segundos de jogo */ if (mode === 'play' && !sheetOn && !Dentro.on && !P.veh && !P.auto && !Cap.on && !Avo.on && !Ensina.o && !Gesto.on && !Oficio.on && !Lenha.J && performance.now() > (HUD.feito || 0) && Login.folga() && !Cap.impede() && !Cesto.espera()) { const t = performance.now(); if (!this.q) this.q = t; else if (t - this.q > 1300) { this.q = 0; this.abre4(this.on() ? 1 : 2); } } else this.q = 0;
  },
  // ---------- salvamento ----------
  // fazenda que estava no meio do começo: o que já foi feito continua feito, e a meta aberta continua na placa
  // as metas que vieram depois (nv) são só de quem começou com elas, e S.mi, no comecinho, é contado de novo pelo que falta
  garante() { if (!S || !S.made || !S.obz || S.mi >= 0 || Visita.on || Duo.socio()) return; const Z = ZM.filter(m => !m.nv); if (S.zl) { const j = ZM.findIndex(m => S.zl.includes(midM(m))); if (j >= 0 && j < GU) S.mi = j - ZM.length; return; } const m = Z[S.mi + Z.length]; if (m && m.k === 'arvores' && !Lenha.tem('machado')) S.mi -= missionVal('mato') < 8 ? 2 : 1; const i = S.mi + Z.length; S.zl = Z.slice(Math.max(0, i)).map(midM); if (i < GU) S.mi = ZM.findIndex(m => S.zl.includes(midM(m))) - ZM.length; if (i >= GU) { S.rm = (RUMO.find(r => r.L.includes(S.zl[0])) || RUMO[0]).id; this.solta(); } },
  limpa(z) { return Array.isArray(z) ? [...new Set(z.filter(id => typeof id === 'string' && ZMB[id]))] : []; },
  poda(o) { if (o.zl !== undefined) { const z = this.limpa(o.zl); if (z.length && o.obz) o.zl = z; else delete o.zl; } if (o.rm !== undefined && !RUMOB[o.rm]) delete o.rm; },
  torta(o) { return o.zl !== undefined && (!Array.isArray(o.zl) || !o.zl.length || this.limpa(o.zl).length !== o.zl.length) || o.rm !== undefined && !RUMOB[o.rm]; },
};
// ---------- a pintura de trás: manhã no vale, com o poste no meio ----------
Pele.F.rumos = function (g, m) {
  const P = Pele, { l, c, w, h } = m, C = ['#86c3e6', '#a6d5ec', '#c9e6ea', '#ecebd0', '#fbe2ae'].map((v, i) => { P.tinta('ceu' + i, v); return P.id('ceu' + i); }); P.tinta('nuvem', '#f6f1e2'); P.tinta('serra1', '#8fb6c0'); P.tinta('serra2', '#6fa390'); P.tinta('mata1', '#5b9a5c'); P.tinta('pasto', '#7dbb4e'); P.tinta('terra', '#d2a468'); const nu = P.id('nuvem'), s1 = P.id('serra1'), s2 = P.id('serra2'), ma = P.id('mata1'), pa = P.id('pasto'), te = P.id('terra'), cx = l + w / 2, R = 7;
  const hz = h * 0.47, y1 = i => hz - h * 0.13 - P.n(i * 0.011 + 3, 7) * h * 0.13 - P.n(i * 0.05, 11) * 3, y2 = i => hz - h * 0.03 - P.n(i * 0.017 + 40, 19) * h * 0.1 - P.n(i * 0.09, 23) * 3, y3 = i => hz + h * 0.07 - P.n(i * 0.02 + 90, 31) * h * 0.07 - Math.abs(Math.sin(i * 0.33 + P.n(i * 0.08, 4) * 5)) * 4, y4 = i => hz + h * 0.14 + P.n(i * 0.013 + 9, 43) * h * 0.05;
  P.cx(g, l, c, w, h, (i, j, k) => {
    const a = i - l, b = j - c, p = P.po(i, j); g.a[k] = 255; g.z[k] = 0; if (b < y1(a)) { const v = b / (hz * 0.92) * 4, f = P.n(a * 0.014 + 20, b * 0.06 + 5) * 0.72 + P.n(a * 0.05, b * 0.17) * 0.28, al = Math.min(1, b / (h * 0.08)) * (b < hz * 0.7 ? 1 : 0.4); g.r[k] = C[Math.max(0, Math.min(4, Math.round(v + p * 0.9)))]; g.t[k] = 4; if (f * al > 0.6 + p * 0.05) { g.r[k] = nu; g.t[k] = f * al > 0.67 ? 5 : 4; } return; }
    if (b < y2(a)) { const d = b - y1(a); g.r[k] = s1; g.t[k] = d < 1.4 ? 6 : 4.4 + (P.n(a * 0.08, b * 0.12) - 0.5) * 1.5 + Math.min(1.4, d * 0.05) + p * 0.4; return; } if (b < y3(a)) { const d = b - y2(a); g.r[k] = s2; g.t[k] = d < 1.4 ? 6.2 : 4.2 + (P.n(a * 0.12, b * 0.2) - 0.5) * 2 + p * 0.5; return; } if (b < y4(a)) { const d = b - y3(a); g.r[k] = ma; g.t[k] = d < 1.5 ? 6.4 : d < 3 ? 5.2 : 3.4 + (P.n(a * 0.22, b * 0.3) - 0.5) * 2.6 + p * 0.5; return; }
    // o pasto e a estrada, que vem de longe e passa por trás do poste
    const d = (b - y4(a)) / (h - hz - h * 0.14), mx = w * 0.5 + Math.sin(d * 3.1 + 0.4) * w * 0.17 * (1 - d * 0.55), me = 2 + d * d * w * 0.15, e = Math.abs(a - mx) - me - (P.n(b * 0.22, 61) - 0.5) * 5 * d; g.r[k] = pa; g.t[k] = 4 + (P.n(a * 0.035, b * 0.07) - 0.5) * 2 + (P.h(a >> 1, b) > 0.93 ? 1.3 : P.h(a, b >> 1) < 0.05 ? -1.2 : 0) + p * 0.35; if (e < 0) { g.r[k] = te; g.t[k] = e > -1.6 ? 2.8 : 4.5 + (P.n(a * 0.09, b * 0.22) - 0.5) * 1.6 - (P.h(a, b) > 0.975 ? 1.6 : 0) + p * 0.3; }
  });
  const by = c + h - 15; for (let i = 0; i < w / 6; i++) { const x = Math.round(l + P.h(i, 140) * (w - 6) + 3), y = Math.round(c + h * 0.8 + P.h(i, 141) * h * 0.19), t = 2.4 + P.h(i, 142) * 2; for (const [dx, n] of [[-1, 3], [0, 5], [1, 4]]) P.cx(g, x + dx * 2, y - n, 1, n, (a, b, k) => { if (g.r[k] !== te) { g.r[k] = pa; g.t[k] = t + (y - b) * 0.55; } }); }
  for (let i = 0; i < 26; i++) { const x = Math.round(l + 8 + P.h(i, 150) * (w - 16)), y = Math.round(c + h * 0.83 + P.h(i, 151) * h * 0.14), q = P.id(['fita', 'gizam', 'branca', 'gizro'][i % 4]); if (Math.abs(x - cx) < 20 || g.r[y * g.w + x] === te) continue; for (const [a, b, t] of [[0, 0, 3], [1, 0, 5], [-1, 0, 4.4], [0, -1, 6], [0, 1, 3.4]]) { const k = (y + b) * g.w + x + a; if (k >= 0 && k < g.r.length) { g.r[k] = a || b ? q : P.id('gizam'); g.t[k] = t; } } P.cx(g, x, y + 2, 1, 4, (a, b, k) => { g.r[k] = pa; g.t[k] = 1.6; }); }
  // o poste: a sombra no chão, a madeira e a tampa em ponta
  const pw = Math.round(17 / m.u * 1.35), px = Math.round(cx - pw / 2), py = Math.round(c + 75 / m.u); P.cx(g, px - 9, by - 3, pw + 34, 9, (i, j, k) => { const a = (i - cx - 7) / (pw * 0.5 + 15), b = (j - by - 1) / 4.5; if (a * a + b * b < 1) g.t[k] -= 1.8; }); P.pau(g, px, py, pw, by - py + 3, { v: 1, r: 'viga', t: 5, s: 7, b: 3 }); P.cx(g, px, py, pw, by - py + 3, (i, j, k) => { const a = i - px, E = Math.min(a, pw - 1 - a); if (E === 0 || j === Math.round(by + 2)) { g.t[k] = 0.6; g.z[k] = 0; } });
  P.cx(g, px - 3, py - 7, pw + 6, 8, (i, j, k) => { const a = i - px + 3, b = j - py + 7, W = pw + 6, f = Math.max(0, (W / 2 - 1) - b * (W / 2 - 1) / 5); if (b < 5 ? a < f || a > W - 1 - f : false) return; g.r[k] = P.id('viga'); g.a[k] = 255; g.z[k] = 0; g.t[k] = b === 7 || a === 0 || a === W - 1 || (b < 5 && (a < f + 1 || a > W - 2 - f)) ? 0.5 : 6.4 - b * 0.35 - (a > W / 2 ? 1.3 : 0); }); for (const [x, r] of [[-pw * 0.9, 5], [pw * 0.8, 4], [pw * 0.2, 3.4]]) P.bola(g, cx + x, by + 2, r, 'aco', 5.4);
  P.cx(g, l, c, w, h, (i, j, k) => { const a = Math.min(i - l, l + w - 1 - i), b = Math.min(j - c, c + h - 1 - j), d = a < R && b < R ? R - Math.hypot(R - a - 0.5, R - b - 0.5) : Math.min(a, b) + 0.5; if (d < 0) { g.r[k] = 0; g.a[k] = 0; return; } if (d < 1.2) { g.r[k] = P.id('viga'); g.t[k] = 0.4; } else if (d < 4.2) { g.r[k] = P.id('viga'); g.t[k] = (j - c < h / 2 ? 5.6 : 4.2) - (d > 3.2 ? 2.4 : 0) + (P.n(i * 0.05, j * 0.05) - 0.5); } });
};
Pele.J.push(['rmz', ['rumos', 0, 0, 0, 0, 0]]);
// ---------- ligações com o resto do jogo ----------
{
  Duo.MEU.add('rm'); const mv = missionVal; missionVal = function (k) { const v = Comeco.val(k); return v === undefined ? mv(k) : v; };
  const ini = Zero.inicia; Zero.inicia = function () { ini.call(this); S.zl = ZM.map(midM); delete S.rm; delete S.mf; }; const ga = Degrau.garante; Degrau.garante = function () { ga.call(this); Comeco.garante(); };
  // no começo, quem paga é o Comeco. Depois, a meta da vez continua como sempre foi
  const cm = checkMission; checkMission = function () { if (!S || !S.made) return cm.call(this); Comeco.olha(); if (Duo.socio() || Visita.on) return; if (Comeco.on()) { if (performance.now() < Comeco.T || Comeco.cobra()) return; if (S.mi < 0 || S.lv < 3) return; } const a = S.mi, r = cm.call(this); if (S.mi !== a) Comeco.T = performance.now() + 1500; return r; };
  const sm = sendMission; sendMission = function () { if (S.mi < 0 || !Comeco.meta()) { const m = MISSIONS[S.mi]; if (!m || !S.msgs.some(q => q.t === m.m)) sm.call(this); } };
  const ir = Guia.ir; Guia.ir = function () { const m = this.meta(); if (m && m.ces) { if (mode === 'phone') Phone.close(true); Cesto.chama(); return; } if (m && m.esc) { if (mode === 'phone') Phone.close(true); Comeco.abre4(); return; } return ir.call(this); };
  const po = Lampi.poda, to = Lampi.torta; Lampi.poda = function (o) { po.call(this, o); Comeco.poda(o); }; Lampi.torta = function (o) { return to.call(this, o) || Comeco.torta(o); };
  // a dois: quem entrou comemora também o que foi pago no aparelho do dono
  const fe = Duo.festeja; Duo.festeja = function () { const D = this.on, a = D.zl, b = (S.zl || []).slice(); if (a && D.mi < 0) D.mi = S.mi; fe.call(this); D.zl = b; if (!a) return; this.eco = 1; try { for (const id of a) if (!b.includes(id) && ZMB[id]) Ev.emit('mission', ZMB[id]); } finally { this.eco = 0; } };
}
