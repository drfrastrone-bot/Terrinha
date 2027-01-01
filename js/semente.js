'use strict';
// ============================================================
// semente.js — a semente se compra antes, se guarda na bolsa e se gasta ao plantar (3.64)
//   Quem começa do zero ganha um pacotinho de trigo da Vó Cida, na varanda. Depois, compra na venda do Seu Osvaldo, na cidade
//   Quem compra bastante em pessoa conquista a CADERNETA: a semente passa a chegar em casa, e o valor sai na hora do plantio, como era até a 3.63
//   Fazenda que já existia não tem S.sem: vale como quem já tem a caderneta. Nada mudou para ela
//   Ninguém fica na mão: sem semente, sem dinheiro e sem nada para vender ou colher, a Vó Cida deixa um punhado de trigo na varanda
// S.sem = { q: { trigo: 12 } na bolsa, n: quantas já comprou em pessoa, p: quantas de trigo esperam na varanda, c: 1 com a caderneta }. É da fazenda, e não de cada pessoa
//   Quem planta pergunta a Semente.pode(c, n) e usa Semente.gasta(c). Conta nova que olha o preço da semente também
// ============================================================
IC.semente = icPx(['..xxxxxxxx..', '..x.xx.xx...', '..xxxxxxxx..', '..x......x..', '..x...xx.x..', '..x..xxx.x..', '..x.xxx..x..', '..x.xx...x..', '..x......x..', '..xxxxxxxx..', '..xxxxxxxx..', '............']);
IC.caderneta = icPx(['.xxxxxxxxx..', '.x.x.....x..', '.x.x.xxx.x..', '.x.x.....x..', '.x.x.xxx.x..', '.x.x.....x..', '.x.x.xx..x..', '.x.x.....x..', '.x.x.....x..', '.xxxxxxxxx..', '..xxxxxxxx..', '............']);
{
  const PC = [[0xe5533f, 0xffd23f], [0x3f86c9, 0xff9c2e], [0x4fae5a, 0xffffff], [0xe0a030, 0x8a4a24], [0x9a5ac0, 0xffd23f], [0xe86a92, 0x5fa346]];
  // um pacotinho de papel: a borda dobrada em cima, a faixa de cor e a planta desenhada na frente
  const pac = (g, x, y, z, i, s, t) => { const [a, b] = PC[i % PC.length]; g.push(x, y, z, 0, s || 1, t || 0); g.b(0.36, 0.46, 0.1, 0, 0, 0, [0xe6d6ae, 0xfff6dc], { r: 0.02 }); g.b(0.37, 0.13, 0.108, 0, 0.3, 0, a, { r: 0 }); g.b(0.34, 0.05, 0.05, 0, 0.45, 0, 0xd8c492, { r: 0 }); g.s(0.085, 0, 0.17, 0.05, b, { det: 1, sz: 0.4 }); for (const q of [-1, 1]) g.b(0.05, 0.09, 0.02, q * 0.055, 0.23, 0.06, 0x4f9a3a, { r: 0, rz: q * -0.6 }); g.pop(); };
  model('sm_pac', g => { pac(g, 0, 0, 0, 3); });
  model('sm_varanda', g => { g.b(0.5, 0.1, 0.36, 0, 0, 0, [PAL.woodD, PAL.wood], { r: 0.01 }); g.b(0.54, 0.05, 0.4, 0, 0.1, 0, PAL.woodL, { r: 0.01 }); pac(g, 0.02, 0.15, 0, 3, 0.92); g.b(0.2, 0.02, 0.15, -0.14, 0.15, 0.13, 0xfff8e6, { r: 0, ry: 0.3 }); });
  // o mostruário da venda: três degraus de madeira com os pacotes em pé e uma plaquinha pintada
  model('sm_most', g => {
    const md = PAL.woodD, ma = PAL.wood, ml = PAL.woodL; for (const s of [-1, 1]) { g.b(0.09, 1.28, 0.1, s * 0.86, 0, -0.24, md, { r: 0 }); g.b(0.09, 0.44, 0.1, s * 0.86, 0, 0.28, md, { r: 0 }); g.push(s * 0.86, 0.42, 0.3, 0, 1, -0.98); g.b(0.08, 0.82, 0.07, 0, 0, 0, ma, { r: 0 }); g.pop(); } g.b(1.72, 0.84, 0.06, 0, 0.06, -0.26, [md, ma], { r: 0 });
    for (const [y, z, i0] of [[0.24, 0.24, 0], [0.56, 0.02, 2], [0.88, -0.18, 4]]) { g.b(1.74, 0.07, 0.28, 0, y, z, ml, { r: 0.01 }); g.b(1.74, 0.07, 0.03, 0, y + 0.05, z + 0.14, ma, { r: 0 }); for (let k = 0; k < 4; k++) pac(g, -0.6 + k * 0.4, y + 0.06, z + 0.01, k + i0, 0.84, -0.12); }
    g.b(1.2, 0.3, 0.06, 0, 1.36, -0.24, [0x24503c, 0x2f7f5c], { r: 0.01 }); g.b(1.28, 0.05, 0.08, 0, 1.33, -0.24, 0xfff6e2, { r: 0 }); g.b(1.28, 0.05, 0.08, 0, 1.64, -0.24, 0xfff6e2, { r: 0 }); for (const x of [-0.4, 0, 0.4]) { g.s(0.07, x, 1.49, -0.2, x ? 0xffd23f : 0xf0629a, { det: 1, sz: 0.4 }); for (const q of [-1, 1]) g.b(0.1, 0.04, 0.02, x + q * 0.1, 1.44, -0.2, 0x9ad45c, { r: 0, rz: q * 0.5 }); } g.ao(0.5, 0.84);
  });
  // a caderneta da venda: capa dura, lombada de pano, o lápis preso por um barbante
  model('sm_cad', g => { g.b(0.62, 0.1, 0.82, 0, 0, 0, [0x24503c, 0x3a8a66], { r: 0.02 }); g.b(0.58, 0.08, 0.78, 0.02, 0.02, 0.01, 0xfff4d6, { r: 0 }); g.b(0.62, 0.03, 0.82, 0, 0.1, 0, [0x2b6a50, 0x3f9470], { r: 0.01 }); g.b(0.12, 0.135, 0.83, -0.26, 0, 0, 0xa8382e, { r: 0.01 }); g.b(0.34, 0.012, 0.26, 0.06, 0.13, -0.12, 0xfff6dc, { r: 0 }); for (const z of [-0.17, -0.1]) g.b(0.22, 0.01, 0.025, 0.06, 0.142, z, 0x8a5a34, { r: 0 }); g.b(0.05, 0.05, 0.66, 0.2, 0.13, 0.05, 0xf0b02e, { r: 0, ry: 0.5 }); g.b(0.05, 0.05, 0.08, 0.37, 0.13, 0.34, 0x5a3a24, { r: 0, ry: 0.5 }); });
}
const Semente = {
  PAC: [12, 24, 48], META: 240, LV: 5, PUNHO: 12,
  // ---------- contas ----------
  conta: () => !S || !S.sem || !!S.sem.c, // a semente chega em casa, e o valor sai ao plantar
  tem: id => S && S.sem && S.sem.q[id] || 0, total() { let n = 0; if (S && S.sem) for (const k in S.sem.q) n += S.sem.q[k]; return n; },
  // dá para plantar n canteiros disto agora?
  pode(c, n) { n = n || 1; return this.tem(c.id) >= n || this.conta() && S.cash >= c.c * n; },
  gasta(c) { const Q = S.sem.q; if (--Q[c.id] <= 0) delete Q[c.id]; },
  poe(id, n) { const d = S.sem || (S.sem = { q: {}, c: 1 }); d.q[id] = (d.q[id] || 0) + n; },
  // o que dá para plantar nesta estação e neste nível
  lista: () => CROPS.filter(c => S.lv >= c.lv && daHist(c) && (c.es === undefined || Est.planta(c)) && (!c.ag || S.plots.some((v, p) => v && Varzea.on(p)))),
  // outra semente que já está na bolsa e serve para esta roça
  outra(p) { const ag = Varzea.on(p === undefined ? Plantio.roca() : p); return this.lista().find(c => !!c.ag === ag && this.tem(c.id) > 0) || null; },
  vazio() { let n = 0; for (let i = 0; i < TILES; i++) { const k = tileNeed(i); if ((k === 'plantar' || k === 'arar') && !Varzea.on((i / 48) | 0)) n++; } return n; },
  // ---------- acabou a semente da mão ----------
  acabou() {
    const c = CROP[Plantio.mao()], o = this.outra(), ja = performance.now() - (this.ut || -1e9) < 5000; Snd.play('erro'); buzz(30); if (Visita.on) return; if (o) { toast(`${ja ? 'Acabou' : 'Falta'} a semente de ${c.nm.toLowerCase()}. Escolha outra da bolsa.`); toggleSeeds(true); return; }
    if (S.sem.p) { toast('Tem um pacote de sementes esperando na sua varanda.'); return; } if (ja) { toast(`Acabou a semente de ${c.nm.toLowerCase()}. O Seu Osvaldo vende mais, na cidade.`); return; }
    const leva = Cesto.existe() && !Cesto.n() && stockN() > 0; sheet(`<div class="day unb rpl"><small>A bolsa está vazia</small><div class="unf">${img('m:sm_pac')}</div><h2>Falta semente</h2><p>${Cresce.tem('mercado') ? 'O Mercado Municipal' : 'A venda do Seu Osvaldo'}, na cidade, tem todas.${leva ? ' Aproveite a viagem e leve a colheita no cesto.' : ''}</p><div class="two"><button class="btn" data-s="x" data-v="1">Agora não</button><button class="btn go" data-s="vai" data-ok="1">${leva ? 'Encher o cesto' : 'Ir até lá'}</button></div></div>`, { f: k => { closeSheet(); if (k === 'vai') setTimeout(() => leva ? Cesto.vai() : this.vai(), 60); } });
  },
  vai() { if (Phone.on) Phone.close(true); goPlace('mercado'); },
  // alguém pediu uma planta que não está na bolsa: diz qual é e já abre a loja nela
  pede(k) { this.sel = k; toast(`Falta a semente de ${CROP[k].nm.toLowerCase()}. O Seu Osvaldo vende, na cidade.`); setTimeout(() => { if (mode === 'play' && P.x < 44) this.vai(); }, 900); },
  // ---------- a ajuda das metas: o que fazer quando a próxima coisa a fazer é plantar, e falta semente ----------
  precisa(c) { if (this.conta() || Visita.on) return false; const id = c && S.lv >= CROP[c].lv ? c : Plantio.mao(); return !this.tem(id) && !(!c && this.outra()); },
  guia(N, c, p) {
    if (this.conta() || !N.plantar && !N.arar) return null; if (N.colher || N.regar) { if (this.precisa(c)) delete N.plantar; return null; } const id = c && S.lv >= CROP[c].lv ? c : Plantio.mao(), o = !c && !this.tem(id) && this.outra(); if (this.tem(id) || !N.plantar && N.arar && this.total()) return null;
    if (o) return $('seeds').classList.contains('on') ? { el: `#seeds [data-c=${o.id}]`, t: `Escolha ${o.nm.toLowerCase()}: você tem ${this.tem(o.id)}.` } : { el: '#b-seed', t: `${Stage.touch ? 'Toque' : 'Clique'} aqui e escolha a semente que você tem na bolsa.` };
    if (!c && !(S.sem && S.sem.p) && P.x < 44) { let g = 1e9; for (let i = 0; i < TILES; i++) if (crop[i] >= 0 && grow[i] < 1) g = Math.min(g, (1 - grow[i]) * growTime(crop[i])); if (g < 90) return { t: `${p}Está crescendo. Fica maduro ${Hora.as(g)}. Depois, traga mais semente da cidade.` }; } // uma viagem só: leva a colheita e volta com semente
    return this.busca(p, c);
  },
  // leva até onde há semente: a varanda, o cesto cheio para pagar por ela, ou a venda
  busca(p, c) {
    p = p || ''; if (S.sem && S.sem.p) return this.pega1(p); const T = Guia.toque(), id = c && CROP[c] ? c : 'trigo', v = Math.min(CROP[id].c, CROP.trigo.c) * 8, cid = P.x > 44; if (mode === 'phone') return { el: '#ph [data-a=close]', t: 'Feche o celular.' };
    if (!cid && Cesto.existe() && !Cesto.n() && stockN() >= 4) return Cesto.ate(p + 'A bolsa de sementes está vazia. Leve a colheita à cidade e traga semente na volta.');
    if (S.cash < v && !Cesto.n()) return !cid && stockN() && Zero.mao('cida') && Morada.perto() ? Object.assign({}, Zero.ateCida(T), { t: 'Falta dinheiro para a semente. Venda para a Vó Cida.' }) : stockN() && Cesto.existe() && !cid ? Cesto.ate('Falta dinheiro para a semente. Leve a colheita para vender.') : { t: 'Sem dinheiro para a semente. Amanhã cedo a Vó Cida ajuda.' };
    if (Ctx.k === 'poi' && Ctx.o && Ctx.o.id === 'sementes') return { el: '#b-act', t: T + ' ver as sementes.' }; if (Cesto.n()) return Guia.fora(() => Guia.poi('mercado', p + 'Leve o cesto até a venda e compre semente lá.', T + ' Vender.'));
    return Guia.fora(() => Cresce.tem('mercado') ? Guia.poi('mercado', p + 'Compre semente no mercado, na cidade.', T + ' Entrar.') : { w: [CID + 78.9, 12.5], t: p + 'Compre semente na venda do Seu Osvaldo, na cidade.' });
  },
  // ---------- na varanda: o pacote da Vó Cida ----------
  pt: (x, z) => Sitio.pt('casa', 0.98 + (x || 0), 3.2 + (z || 0)), g: null, k: '', T: 0,
  monta() { const on = !!(S && S.made && S.sem && S.sem.p > 0 && !Visita.on), k = on ? this.pt().join() : ''; if (this.k === k) return; this.k = k; if (this.g) { scene.remove(this.g); this.g = null; } if (on) { const m = this.g = mesh(geo('sm_varanda'), MAT.std), q = this.pt(); m.position.set(q[0], 0, q[1]); m.rotation.y = Sitio.dir('casa'); scene.add(m); } },
  pega1(p) { if (mode === 'phone') return { el: '#ph [data-a=close]', t: 'Feche o celular.' }; if (P.x > 44) return Guia.volta(p); if (P.veh) return { el: '#b-car', t: 'Saia do veículo.' }; return Ctx.k === 'poi' && Ctx.o && Ctx.o.id === 'sempac' ? { el: '#b-act', t: Guia.toque() + ' Pegar.' } : { w: this.pt(0, 0.5), t: p + 'A Vó Cida deixou sementes na sua varanda. Vá pegar.' }; },
  pega() { const n = S.sem.p | 0; if (!n) return; const q = this.pt(); P.ry = Math.atan2(q[0] - P.x, q[1] - P.z); P.body.do('pega', '', 0.6); delete S.sem.p; this.poe('trigo', n); S.sel = 'trigo'; Gesto.depois(0.25, () => { this.monta(); flyItem('trigo', q[0], 0.4, q[1]); Snd.play('colhe'); buzz(14); }); toast(`${n} sementes de trigo na bolsa. Cada canteiro usa uma.`); saveLocal(); },
  // ninguém fica sem nada: um punhado de trigo, deixado na varanda
  punhado() {
    if (this.conta() || Duo.socio() || S.sem.p || this.total() || S.cash >= CROP.trigo.c * 6 || stockN() || Cesto.n()) return; for (let i = 0; i < TILES; i++) if (crop[i] >= 0) return; S.sem.p = this.PUNHO; message('cida', 'Passei aí e a roça estava parada! Deixei um punhado de trigo na sua varanda. Semente a gente não nega.'); saveLocal();
  },
  passo(dt) { if ((this.T -= dt) > 0) return; this.T = 0.4; if (!S || !S.made) return; this.monta(); Cesto.monta(); if (mode === 'play' && !Cap.on && !Visita.on) { this.pu = (this.pu || 0) + 1; if (this.pu > 9) { this.pu = 0; this.punhado(); this.equipe(); if (Cesto.espera() && Ensina.viu('cesto') && !Ensina.o) Cesto.ganha(); /* quem já viu a cena fica com o cesto de qualquer jeito */ } } },
  // a equipe também planta com o que há na bolsa. Um aviso por dia quando falta
  equipe() { if (this.conta() || Duo.socio() || this.eq === S.day || !Autom.on('planta') || !Autom.trabalha() || this.total() || !this.vazio()) return; this.eq = S.day; Autom.avisa('planta', 'ficou sem semente', 'Traga mais da venda do Seu Osvaldo', 'auto', () => this.vai()); },
  // ============================================================ a loja: o gaveteiro da venda
  sel: '', abre() {
    const L = this.lista(); if (!this.sel || !L.some(c => c.id === this.sel)) this.sel = L.some(c => c.id === Plantio.mao()) ? Plantio.mao() : L[0].id; Snd.play('abre'); sheet(this.html(), { c: 'xl smz', f: (k, b) => this.clica(k, b), on: () => this.pinta() });
  },
  html() {
    const L = this.lista(), c = CROP[this.sel], n = this.tem(c.id), q = this.conta(), d = S.sem || {}, vz = this.vazio(), px = CROPS.filter(x => x.es === undefined && !x.ag && !x.hi && S.lv < x.lv)[0], fal = Math.max(0, this.META - (d.n || 0)), pr = !!S.sem && !q;
    return `<div class="smw"><div class="nth"><h2>Sementes<small>${Cresce.tem('mercado') ? 'Mercado Municipal' : 'Venda do Seu Osvaldo'}</small></h2><b class="smc">${rs(S.cash)}</b><button class="btn sm fxx" data-s="x" data-v="1" aria-label="Fechar">${svg('x')}</button></div>
    <div class="sm2"><div class="smg">${L.map(x => `<button class="smb ${x.id === c.id ? 'on' : ''}" data-s="g" data-k="${x.id}" aria-label="${x.nm}"><span>${img('i:' + x.id)}</span><b>${x.nm}</b>${this.tem(x.id) ? `<em>${fmt(this.tem(x.id))}</em>` : ''}</button>`).join('')}${px ? `<button class="smb lk" data-s="lk" data-k="${px.id}" aria-disabled="true"><span>${img('i:' + px.id)}</span><b>Nível ${px.lv}</b></button>` : ''}</div>
    <div class="smd"><div class="smh">${img('i:' + c.id)}<div><b>${c.nm}</b><small>${rs(c.c)} cada</small></div></div><p>Fica no ponto em ${Hora.dura(growTime(c.i))} e vale ${rs(price(c.id))}.</p><p>${n ? `<b>${fmt(n)}</b> na bolsa. ` : ''}${vz ? `Terra para plantar: <b>${fmt(vz)}</b> canteiro${vz > 1 ? 's' : ''}.` : S.plots.some(Boolean) ? 'A roça está toda plantada.' : ''}</p><div class="smq">${this.PAC.map((v, i) => `<button class="btn ${i ? '' : 'go'}" data-s="q" data-q="${v}" ${S.cash < cent(c.c * v) ? 'disabled' : ''}><b>${v}</b><span>${rs(c.c * v)}</span></button>`).join('')}</div></div></div>
    ${pr ? `<div class="smf ${fal || S.lv < this.LV ? '' : 'ok'}"><img alt="" src="${icon('m:sm_cad')}"><div><b>Caderneta da venda</b>${fal ? `<div class="bar"><i style="width:${Math.round(100 - fal / this.META * 100)}%"></i></div>` : ''}<span>${fal ? `Mais ${fmt(fal)} semente${fal > 1 ? 's' : ''}, e elas passam a chegar em casa` : S.lv < this.LV ? `Pronta! Ela é sua no nível ${this.LV}` : 'Ela é sua: a semente passa a chegar em casa'}</span></div>${fal || S.lv < this.LV ? '' : '<button class="btn go sm" data-s="cad">Pegar</button>'}</div>` : ''}</div>`;
  },
  redraw() { const e = $('sheet-b'), g = e.querySelector('.smg'); if (!g) return; const y = g.scrollTop; for (const c of e.querySelectorAll('.smb')) if (c.firstChild && c.firstChild.tagName === 'CANVAS') c.firstChild.remove(); const p = e.querySelector('.smw'), t = document.createElement('div'); t.innerHTML = this.html(); p.replaceWith(t.firstElementChild); const h = e.querySelector('.smg'); this.pinta(); h.scrollTop = y; },
  clica(k, b) {
    if (k === 'g') { if (this.sel === b.dataset.k) return; this.sel = b.dataset.k; Snd.play('ui'); buzz(6); this.redraw(); } else if (k === 'lk') { Snd.play('erro'); toast(`${CROP[b.dataset.k].nm} libera no nível ${CROP[b.dataset.k].lv}.`); }
    else if (k === 'q') this.compra(this.sel, +b.dataset.q); else if (k === 'cad') this.caderneta();
  },
  compra(id, n) {
    const c = CROP[id], v = cent(c.c * n); if (S.cash < v) { Snd.play('erro'); return; } cash(-v, 'sementes', { w: Cresce.tem('mercado') ? 'Mercado Municipal' : 'Venda do Seu Osvaldo', x: `${n} sementes de ${c.nm.toLowerCase()}` }); this.poe(id, n); S.sem.n = (S.sem.n || 0) + n; stat('semc', n); if (!Varzea.on(Plantio.roca()) && !c.ag) S.sel = id; Snd.play('caixa'); buzz([10, 20, 10]); saveLocal(); this.redraw();
    const e = document.querySelector('.smb.on em'); if (e) { e.classList.remove('bate'); void e.offsetWidth; e.classList.add('bate'); }
  },
  caderneta() {
    if (!S.sem || S.sem.c || (S.sem.n || 0) < this.META || S.lv < this.LV) return; S.sem.c = 1; closeSheet(); Snd.play('nivel'); buzz([20, 40, 40]); saveLocal(); sheet(`<div class="day unb rpl"><small>Presente do Seu Osvaldo</small><div class="unf">${img('m:sm_cad')}</div><h2>A sua caderneta</h2><p>Quem compra sempre tem o nome anotado aqui. De hoje em diante, a semente chega na fazenda sozinha, e o valor sai na hora de plantar. Serve também para a equipe e para as máquinas.</p><button class="btn go" data-s="x">Que bom!</button></div>`);
  },
  // ---------- as gavetas, pintadas ponto por ponto ----------
  pinta() { for (const e of document.querySelectorAll('#sheet-b .smb')) { const c = this.gaveta(e); c.className = 'smv'; e.insertBefore(c, e.firstChild); } },
  gaveta(e) {
    const P = Pele; P.medida(); P.tabela(); const u = P.u, w = Math.round(e.offsetWidth / u), h = Math.round(e.offsetHeight / u), on = e.classList.contains('on'), lk = e.classList.contains('lk'), g = P.nova(w, h), s = (e.dataset.k.charCodeAt(0) * 7 + e.dataset.k.length * 13) % 90, t = lk ? 2.9 : on ? 5.8 : 4.7, F = Math.round(24 / u); P.pau(g, 0, 0, w, h, { r: 'tabua', t, s, b: 3, f: 0.9 });
    P.cx(g, 0, 0, w, h, (i, j, k) => { const E = Math.min(i, j, w - 1 - i, h - 1 - j), b = E === 4 ? -1.7 : E === 5 ? (j < h / 2 ? -0.8 : 1) : 0; g.t[k] += b; if (E < 1) { g.r[k] = P.id('viga'); g.t[k] = on ? 1.4 : 0.7; g.z[k] = 0; } });
    // a etiqueta de papel, presa por uma moldura de latão
    const y0 = h - F - 3, x0 = 5, W = w - 10; P.esc(g, x0, y0 + F - 1, W, 2, () => 1.5); P.cx(g, x0, y0, W, F, (i, j, k) => { const E = Math.min(i - x0, j - y0, x0 + W - 1 - i, y0 + F - 1 - j), m = E < 2; g.r[k] = m ? P.id('latao') : P.id('papel'); g.z[k] = 0; g.t[k] = m ? (E ? 3 : j === y0 ? 6.4 : 4.6) - (lk ? 1.4 : 0) : (lk ? 2.6 : on ? 6 : 5) + P.fibra(i, j); });
    if (on) P.cx(g, 1, 1, w - 2, h - 2, (i, j, k) => { const E = Math.min(i - 1, j - 1, w - 2 - i, h - 2 - j); if (E < 2) { g.r[k] = P.id('latao'); g.t[k] = (j < h / 2 ? 6.8 : 5) - E * 1.4; g.z[k] = 0; } }); for (const [x, y] of [[0, 0], [w - 1, 0], [0, h - 1], [w - 1, h - 1]]) g.r[y * w + x] = 0; return P.pronta(g);
  },
  // ---------- salvamento ----------
  limpa(o) { if (!o || typeof o !== 'object' || Array.isArray(o)) return undefined; const n = (v, b) => Math.max(0, Math.min(b, Math.floor(+v || 0))), r = { q: {} }; if (o.q && typeof o.q === 'object' && !Array.isArray(o.q)) for (const k in o.q) if (Object.prototype.hasOwnProperty.call(CROP, k) && n(o.q[k], 9999)) r.q[k] = n(o.q[k], 9999); if (n(o.n, 1e7)) r.n = n(o.n, 1e7); if (n(o.p, 50)) r.p = n(o.p, 50); if (o.c) r.c = 1; return r; },
  torta(o) { if (o === undefined) return false; const q = this.limpa(o); return !q || !o.q || JSON.stringify(Object.entries(q.q).sort()) !== JSON.stringify(Object.entries(o.q).sort()) || (o.n || 0) !== (q.n || 0) || (o.p || 0) !== (q.p || 0) || !!o.c !== !!q.c; },
};
// ---------- o gaveteiro da venda: madeira escura, o friso de cima e o balcão onde a compra é embrulhada ----------
Pele.F.gaveteiro = function (g, m) {
  const P = Pele, { l, c, w, h, e, u } = m, H = Math.max(m.cab + Math.round(9 / u), Math.round(44 / u)); P.tinta('balcv', '#3f7f64'); P.pau(g, l, c, w, h, { s: 17, t: 2.6, b: 3, f: 0.8 }); P.cx(g, l + e, c + H, w - e * 2, h - H - e, (i, j, k) => { g.r[k] = P.id('viga'); g.z[k] = 0; g.a[k] = 255; g.t[k] = 1.5 + (P.n(i * 0.02, j * 0.3) - 0.5) * 1.4; });
  P.pau(g, l, c, w, H, { r: 'balcv', s: 23, t: 4, b: 3, f: 0.7 }); P.cx(g, l, c + H - 6, w, 6, (i, j, k) => { const b = j - c - H + 6; g.r[k] = b < 1 || b > 4 ? P.id('viga') : P.id('tabua'); g.t[k] = [1, 7, 5.6, 4.6, 3.6, 0.8][b]; g.z[k] = 0; }); P.esc(g, l + e, c + H, w - e * 2, 7, (i, j) => 1.4 - j * 0.2);
  P.pau(g, l, c + H, e, h - H, { v: 1, s: 31, t: 4.1, b: 3 }); P.pau(g, l + w - e, c + H, e, h - H, { v: 1, s: 32, t: 3.9, b: 3 }); P.pau(g, l, c + h - e, w, e, { s: 33, t: 4.3, b: 3, p: 1 }); P.contorno(g, l, c, w, h, 2); for (const x of [l + e / 2, l + w - e / 2]) P.bola(g, x, c + h - e / 2, 2.6, 'latao', 5, 1);
};
Pele.J.push(['smz', ['gaveteiro', 0, 0, 0, 0, 13]]);
// ---------- o mostruário na cidade: ao lado da venda, enquanto é vila; encostado na parede, dentro do mercado ----------
{
  const pl = Vila.planta; Vila.planta = function (put0, ...r) { pl.call(this, put0, ...r); const nv = put0.novo; put0.novo = 2; Parte.em('!mercado', () => put0('sm_most', 78.9 + CID, 11.3, 0, 1, [0.84, 0.34])); put0.novo = nv; };
  POI.push({ id: 'sementes', x: CID + 78.9, z: 12.4, r: 1.5, t: () => 'Sementes', ic: 'semente', city: 1, on: () => !Cresce.tem('mercado'), f: () => Semente.abre() });
  const M = LOJAI.mercado, i = M.m.findIndex(q => q[0] === 'cap_estante' && q[1] === 12.7); M.m[i] = ['sm_most', 12.55, 0.55, 0, [0.9, 0.42]]; M.pts.push([12.55, 0.7, 0.9, 0.42, 'Sementes', 'semente', () => Semente.abre(), 1.7]);
  POI.push(Object.defineProperties({ id: 'sempac', r: 1.15, t: () => 'Pegar', ic: 'semente', on: () => !!(S && S.sem && S.sem.p > 0) && !Visita.on, f: () => Semente.pega() }, { x: { get: () => Semente.pt()[0] }, z: { get: () => Semente.pt(0, 0.35)[1] } }));
  const q0 = Quintal.passo; Quintal.passo = function (dt) { q0.call(this, dt); Semente.passo(dt); };
  Fazer.L[1][1].push(['Comprar sementes', 'semente plantar trigo cenoura milho pacote venda osvaldo mercado bolsa', 'semente', '#3f8f3f', () => Semente.vai(), () => !Semente.conta()]);
  const li = warmIcons.lista; warmIcons.lista = () => li().concat(['m:sm_pac', 'm:sm_cad']);
}
