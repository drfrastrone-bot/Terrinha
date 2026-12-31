'use strict';
// ============================================================
// plantio.js — Mural das Plantações: uma lousa de madeira perto das roças. Mostra a estação, a previsão e a semente que mais compensa,
// e guarda o que cada roça planta. O plano vale para todo mundo: quem joga, a equipe e as máquinas.
// S.seed[p] = semente da roça p (vazio: planta a da mão) · S.mp = onde o mural nasceu [x, z, giro] · S.rain2 = chuva depois de amanhã
// ============================================================
model('muralp', g => {
  const md = [PAL.woodD, PAL.wood], vd = 0x2f6148; for (const s of [-1, 1]) { g.b(0.18, 2.3, 0.18, s * 1.22, 0, 0, md, { r: 0.01 }); g.b(0.32, 0.12, 0.32, s * 1.22, 0, 0, PAL.stone, { r: 0.03 }); } g.b(2.62, 1.5, 0.14, 0, 0.58, 0, md, { r: 0.02 }); g.b(2.36, 1.26, 0.06, 0, 0.7, 0.06, vd, { r: 0 }); g.b(2.4, 0.07, 0.16, 0, 0.62, 0.12, PAL.woodL, { r: 0 }); for (const [x, c] of [[-0.8, 0xffffff], [-0.62, 0xffd23f], [0.7, 0xf0629a]]) g.b(0.14, 0.05, 0.05, x, 0.69, 0.16, c, { r: 0 });
  g.push(0, 2.24, 0.14, 0, 1, 0.5); for (let i = 0; i < 9; i++) g.b(0.35, 0.08, 0.74, -1.4 + i * 0.35, 0, 0, i % 2 ? 0x4fa84a : 0x3f8f3f, { r: 0 }); g.pop(); // telhadinho verde
  g.b(0.05, 0.62, 0.05, 0.9, 2.2, -0.12, 0x5b6478, { r: 0 }); g.b(0.62, 0.05, 0.05, 0.9, 2.7, -0.12, 0xffc93a, { r: 0 }); g.put(gExtrude('galo', [[-0.24, 0], [0.2, 0], [0.28, 0.2], [0.16, 0.3], [0.08, 0.16], [-0.12, 0.16], [-0.24, 0.32]], 0.05), 0xe5432f, 0.9, 2.78, -0.12); // galo do vento
  g.b(0.5, 0.3, 0.36, -1.62, 0, 0.2, [PAL.woodD, PAL.woodL], { r: 0.02 }); for (let i = 0; i < 3; i++) { g.b(0.05, 0.16, 0.05, -1.78 + i * 0.16, 0.3, 0.2, 0x3f8f3f, { r: 0 }); g.s(0.1, -1.78 + i * 0.16, 0.5, 0.2, [0x5fae42, 0x9ad45c], { det: 1, sz: 0.6 }); } g.ao(0.4, 0.86);
});
LOC.plantio = { x: -12, z: -6 };
const Plantio = {
  // ---------- o lugar do mural ----------
  existe() { return !!(S && S.mp) && (!S.obz || Zero.tem('roca')) && !Zero.off('plantio'); },
  garante() { if (!S || !S.made || S.mp || Visita.on || Avo.on || mode === 'obra' || (S.obz && !Zero.tem('roca'))) return; const b = this.acha(); if (!b) return; S.mp = b; Sitio.aplica(); Sitio.monta(); passDirty = true; },
  // trocar a planta pronta ou erguer algo em cima do lugar em que ele nasceu: o mural procura outro canto sozinho
  confere(ja) { if (!S.mp || (!ja && mode !== 'play') || Visita.on || (S.lay && S.lay.it && S.lay.it.plantio)) return; const k = Sitio.rv + '|' + (S.lay ? JSON.stringify(S.lay.it || 0).length + '|' + S.lay.m : 0) + '|' + S.plots.join('') + Object.keys(S.fact || {}).length; if (this.cf === k && !ja) return; this.cf = k; const f = Sitio.foot('plantio'); if (Sitio.livre(f, Sitio.ocupa('plantio'))) return; const b = this.acha(); if (b) { S.mp = b; Sitio.aplica(); Sitio.monta(); passDirty = true; } },
  acha() { // o espaço vazio mais perto da primeira roça, sem tirar nada do lugar
    const O = Sitio.ocupa('plantio'), o = plotPos(0), R = o.r, cx = o.x + (R ? 3 : 4), cz = o.z + (R ? 4 : 3), F = PECAS.plantio.f(); let b = null, bd = 1e9;
    for (let z = Math.round(cz) - 13; z < cz + 13; z++) for (let x = Math.round(cx) - 16; x < cx + 16; x++) { const X = x + 0.5, Z = z + 0.5, d = Math.hypot((X - cx) * 0.8, Z - cz) + (Z > cz ? 1.4 : 0); if (d >= bd) continue; const f = [X + F[0] - FZ.x0, Z + F[1] - FZ.z0, X + F[2] - FZ.x0, Z + F[3] - FZ.z0].map(Math.round); let ok = f[0] >= 0 && f[1] >= 0 && f[2] <= FZ.w && f[3] <= FZ.h; for (let j = f[1]; ok && j < f[3]; j++) for (let i = f[0]; i < f[2]; i++) { const k = j * FZ.w + i; if (O[k] || Sitio.RU[k] || Sitio.CE[k] || !Terras.minha(FZ.x0 + i + 0.5, FZ.z0 + j + 0.5) || isWater(FZ.x0 + i + 0.5, FZ.z0 + j + 0.5) || tileAt(FZ.x0 + i + 0.5, FZ.z0 + j + 0.5) >= 0) { ok = false; break; } } if (ok) { b = [X, Z, 0]; bd = d; } } return b;
  },
  // lousa: estação e tempo de hoje, desenhados a giz
  chave: () => Est.n() + '|' + (S.willRain || S.rainT > 0 ? 1 : 0) + '|' + (S.rainNext ? 1 : 0),
  quadro() { const ch = S.willRain || S.rainT > 0, am = S.rainNext, m = signMesh(36, 16, (c, W) => { const ic = (k, x, cor) => { c.save(); c.translate(x, 2); c.scale(0.5, 0.5); c.fillStyle = cor; c.fill(new Path2D(IC[k])); c.restore(); }; ic(Est.e().ic, 0, ['#ff9cc0', '#ffd23f', '#ffa24a', '#bfe4ff'][Est.n()]); ic(ch ? 'chuva' : 'sol', 12, ch ? '#9fd8ff' : '#ffe27a'); ic(am ? 'chuva' : 'sol', 24, am ? '#7fb8dc' : '#e8d9a0'); }); m.userData.placa = 1; return m; },
  // ---------- quem planta o quê ----------
  plano(p) { if (Varzea.on(p)) return 'arroz'; const s = S.seed && S.seed[p]; return s && CROP[s] && Est.planta(CROP[s]) ? s : ''; },
  roca() { if (P.x > 60 || Dentro.on) return -1; for (const [a, b] of [[0, 0], [1.3, 0], [-1.3, 0], [0, 1.3], [0, -1.3]]) { const i = tileAt(P.x + a, P.z + b); if (i >= 0 && S.plots[(i / 48) | 0]) return (i / 48) | 0; } return -1; },
  aqui() { const p = this.roca(); return p < 0 ? '' : this.plano(p); }, mao() { return this.aqui() || S.sel; },
  pega(id) { const p = this.roca(); if (Varzea.on(p)) { if (id !== 'arroz') toast('Esta roça está alagada. Aqui, quem nasce é o arroz.'); return; } S.sel = id; if (p >= 0 && this.plano(p) && this.plano(p) !== id) { S.seed[p] = id; toast(`Roça ${p + 1} agora planta ${CROP[id].nm.toLowerCase()}.`); } },
  // ---------- contas ----------
  lucro: c => price(c.id) - c.c, renda(c) { return this.lucro(c) / growTime(c.i) * 60; }, lista() { return Est.sementes().slice().sort((a, b) => this.renda(b) - this.renda(a)); },
  melhor() { const L = this.lista(), i = L.findIndex(c => c.c * 24 <= Math.max(S.cash, 0)); return i >= 0 ? L[i] : L.slice().sort((a, b) => a.c - b.c)[0]; }, // a que mais rende entre as que cabem no bolso
  porque(c) { return c !== this.lista()[0] ? 'cabe no seu bolso' : c.es !== undefined ? 'só nesta estação' : Preco.alta(c.id) ? 'preço em alta' : Est.boa(c.id) ? 'é da época' : growTime(c.i) < 30 ? 'cresce rápido' : 'vende bem'; },
  // o que falta semear para os pedidos, na ordem de cuidar: primeiro o caminhão, que tem prazo, depois o quadro. É a mesma conta para o mural e para a equipe (Autom.semente): pedido novo de outro lugar entra aqui
  precisa() {
    const te = {}, M = {}, usa = {}; for (let i = 0; i < TILES; i++) if (crop[i] >= 0) { const id = CROPS[crop[i]].id; te[id] = (te[id] || 0) + 1; } for (const c of CROPS) te[c.id] = (te[c.id] || 0) + qty(c.id);
    const poe = (k, n) => { const u = Math.min(te[k], n); te[k] -= u; if (n > u && S.lv >= CROP[k].lv && Est.planta(CROP[k])) M[k] = (M[k] || 0) + n - u; };
    for (const N of [...S.contracts.filter(c => !c.cx).sort((a, b) => a.days - b.days).map(c => c.need), ...Quadro.ordem().map(b => b.k)]) for (const k in N) Quadro.semeia(k, N[k], usa, poe); return Object.keys(M).map(k => [k, M[k]]);
  },
  falta() { return this.precisa().sort((a, b) => b[1] - a[1]); },
  tempo: s => s < 60 ? Math.max(1, Math.ceil(s)) + '\u00a0s' : Math.floor(s / 60) + '\u00a0min' + (s % 60 > 5 ? '\u00a0' + Math.floor(s % 60) + '\u00a0s' : ''),
  estado(p) { const o = { colher: 0, regar: 0, plantar: 0, arar: 0, cresce: 0, t: 1e9, g: 0, n: 0, c: -1 }, C = {}; for (let i = p * 48; i < p * 48 + 48; i++) { const k = tileNeed(i); if (crop[i] >= 0) { C[crop[i]] = (C[crop[i]] || 0) + 1; o.g += Math.min(1, grow[i]); o.n++; } if (k) o[k]++; else { o.cresce++; o.t = Math.min(o.t, (1 - grow[i]) * growTime(crop[i])); } } const b = Object.keys(C).sort((a, d) => C[d] - C[a])[0]; if (b !== undefined) o.c = +b; return o; },
  frase(o) { return o.colher ? `${o.colher} no ponto de colher` : o.regar ? `${o.regar} com sede` : o.plantar ? o.plantar === 48 ? 'Pronta para plantar' : `${o.plantar} para plantar` : o.arar ? `${o.arar} para arar` : `Prontas em ${this.tempo(o.t)}`; },
  prev() { if (S.rain2 === undefined) S.rain2 = Math.random() < ESTS[Est.n(S.day + 2)].ch; const h = S.rain > 0.2 || S.rainT > 0 ? ['chuva', 'Chovendo'] : S.willRain ? ['chuva', S.time < 9 ? 'Chove às 9 h' : 'Vai chover'] : ['sol', 'Sol']; return [['Hoje', ...h], ['Amanhã', S.rainNext ? 'chuva' : 'sol', S.rainNext ? 'Chuva' : 'Sol'], ['Depois', S.rain2 ? 'chuva' : 'sol', S.rain2 ? 'Chuva' : 'Sol']]; },
  dica() { return S.rain > 0.2 || S.rainT > 0 ? 'A chuva rega tudo de graça.' : S.willRain ? 'Não precisa regar: a chuva cuida disso.' : S.rainNext ? 'Plante hoje: amanhã a chuva rega.' : 'Dia de regar as plantas.'; },
  // ---------- tela ----------
  topo() {
    const e = Est.e(), px = ESTS[(Est.n() + 1) % 4], f = Est.falta(), b = this.melhor(), seg = this.segue(), ped = seg ? null : this.falta()[0], boas = [...CROPS.filter(c => c.es === Est.n()).map(c => c.id), ...e.boas].filter(id => S.lv >= CROP[id].lv);
    return `<div class="mptop"><div class="mpest" style="--c:${e.c}"><div class="mpcab"><i>${svg(e.ic)}</i><div><b>${e.nm}</b><span>${f > 1 ? `${px.nm} em ${f} dias` : `${px.nm} amanhã`}</span></div></div><div class="mpdias">${Array.from({ length: Est.DIAS }, (_, i) => `<i class="${i < Est.dia() - 1 ? 'on' : i === Est.dia() - 1 ? 'hj' : ''}"></i>`).join('')}</div>${boas.length ? `<p>${boas.slice(0, 4).map(id => img('i:' + id)).join('')}<span>da época: crescem mais rápido e valem mais</span></p>` : `<p><span>${e.x}</span></p>`}</div>
    <div class="mptem"><div class="mpprev">${this.prev().map(([d, ic, t], i) => `<div class="${ic}${i ? '' : ' hj'}"><span>${d}</span><i>${svg(ic)}</i><b>${t}</b></div>`).join('')}</div><p>${this.dica()}</p></div>
    <button class="mpmel" data-a="pt" data-id="todas:${b.id}"><div class="mpmx">${img('i:' + b.id)}<div><small>${Phone.lug ? 'Melhor para plantar agora' : 'Melhor agora'}</small><b>${b.nm}</b><span>${Phone.lug ? this.porque(b) + ', ' : ''}${rs(this.lucro(b) * 48)} por roça</span></div></div><em>Plantar em todas</em></button></div>${seg}${ped ? `<button class="mpped" data-a="pt" data-id="todas:${ped[0]}:1">${svg('contratos')}<span>Os pedidos precisam de <b>${fmt(ped[1])} de ${CROP[ped[0]].nm.toLowerCase()}</b></span>${img('i:' + ped[0])}</button>` : ''}`;
  },
  // com a chave ligada, o mural conta o que a equipe está plantando para os pedidos
  segue() {
    if (!Autom.on('semente')) return ''; const L = this.precisa(); if (!L.length) return ''; const pq = !Autom.semente(0) ? 'Falta dinheiro para as sementes dos pedidos' : this.vazio() ? 'A equipe está plantando para os pedidos' : 'Quando abrir espaço nas roças, a equipe planta para os pedidos';
    return `<div class="mpped seg">${svg('contratos')}<span>${pq}</span>${L.slice(0, 4).map(([k, n]) => `<i>${img('i:' + k)}<b>${fmt(n)}</b></i>`).join('')}${L.length > 4 ? `<i><b>+${L.length - 4}</b></i>` : ''}</div>`;
  },
  vazio() { for (let i = 0; i < TILES; i++) { const k = tileNeed(i); if (k === 'plantar' || k === 'arar') return true; } return false; },
  tela() {
    const A = Phone.arg, p = A.rc; if (p !== undefined && S.plots[p]) return this.escolha(p); const L = S.plots.map((v, i) => v ? i : -1).filter(i => i >= 0);
    return `${this.topo()}<div class="mpgr" style="--k:${[3, 3, 3, 3, 4, 5, 3, 4, 4, 5, 5, 4, 4][L.length]}">${L.map(i => { const o = this.estado(i), q = Varzea.on(i) ? '' : Autom.semente(i), s = q || this.plano(i), g = o.n ? o.g / o.n : 0; return `<button class="mprc ${o.colher ? 'ok' : o.regar ? 'sd' : ''}" data-a="pt" data-id="roca:${i}"><div class="mprh"><b>Roça ${i + 1}</b>${S.irr[i] || Varzea.on(i) ? `<i>${svg('gota')}</i>` : ''}</div><div class="mprm">${o.c >= 0 ? img('i:' + CROPS[o.c].id) : `<i class="mpvz">${svg('plantar')}</i>`}<div><span>${this.frase(o)}</span><div class="bar"><i style="width:${Math.round(g * 100)}%"></i></div></div></div><div class="mprp"><small>${q ? 'Pedido' : 'Planta'}</small>${s ? img('i:' + s) + `<b>${CROP[s].nm}</b>` : `<b class="esc">Escolher</b>`}${svg('seta')}</div></button>`; }).join('')}</div>${staffN('planta') ? `<div class="card ln mpauto"><div><b>Seguir os pedidos</b><span>${!Autom.liga('semente') ? 'A equipe planta sozinha o que falta para o caminhão e para o quadro.' : this.precisa().length ? 'Primeiro o que falta para os pedidos. Depois, o plano de cada roça.' : 'O que os pedidos precisam já está guardado ou crescendo. Agora vale o plano de cada roça.'}</span></div><button class="sw ${Autom.liga('semente') ? 'on' : ''}" data-a="pt" data-id="ped" role="switch" aria-checked="${Autom.liga('semente')}" aria-label="Seguir os pedidos"><i></i></button></div>` : ''}`;
  },
  escolha(p) {
    if (Varzea.on(p)) return Varzea.tela(p); const s = this.plano(p), L = this.lista(), ped = {}; for (const [k, n] of this.falta()) ped[k] = n; const mx = this.renda(L[0]), mb = this.melhor(), lk = CROPS.filter(c => c.es === undefined && !c.ag && !c.hi && S.lv < c.lv)[0];
    return `<div class="mphd"><button class="btn sm" data-a="pt" data-id="volta">${svg('dir')}Roças</button><h3>O que a roça ${p + 1} planta</h3><button class="btn sm" data-a="pt" data-id="tudo:${p}" ${s ? '' : 'disabled'}>Usar em todas</button></div><div class="mpse"><button class="${s ? '' : 'on'}" data-a="pt" data-id="planta:${p}:"><i class="mpvz">${svg('plantar')}</i><b>Livre</b><span>A semente</span><span>que estiver na mão</span></button>${L.map((c, i) => { const r = this.renda(c), t = c === mb ? ['Melhor agora', 'mpb'] : ped[c.id] ? ['Pedido: ' + ped[c.id], 'pd'] : c.es !== undefined ? ['Só agora', 'ep'] : Preco.alta(c.id) ? ['Em alta', 'al'] : Est.boa(c.id) ? ['Da época', 'ep'] : null; return `<button class="${s === c.id ? 'on' : ''}" data-a="pt" data-id="planta:${p}:${c.id}">${t ? `<u class="${t[1]}">${t[0]}</u>` : ''}${img('i:' + c.id)}<b>${c.nm}</b><em>${rsk(this.lucro(c) * 48)}</em><span>${this.tempo(growTime(c.i))}</span><div class="bar"><i style="width:${Math.max(4, Math.round(r / mx * 100))}%"></i></div></button>`; }).join('')}${Varzea.carta(p)}</div><p class="tip">O valor é o lucro da roça cheia. A barra mostra quanto a planta rende por minuto.${lk ? ` Próxima semente: ${lk.nm.toLowerCase()}, no nível ${lk.lv}.` : ''}</p>`;
  },
  toca(id) {
    const [k, a, b] = id.split(':'), A = Phone.arg; S.seed = S.seed || {}; if (k === 'roca') { A.rc = +a; Snd.play('ui'); Phone.draw(true); return; } if (k === 'volta') { A.rc = undefined; Snd.play('ui'); Phone.draw(true); return; }
    if (k === 'planta') { if (b) S.seed[+a] = b; else delete S.seed[+a]; A.rc = undefined; Snd.play('planta'); buzz(10); phToast(b ? `Roça ${+a + 1}: ${CROP[b].nm.toLowerCase()}` : `Roça ${+a + 1}: livre`); saveLocal(); Phone.draw(true); return; }
    if (k === 'tudo' || k === 'todas') { const s = k === 'tudo' ? this.plano(+a) : a; if (!CROP[s]) return; for (let i = 0; i < NP; i++) if (S.plots[i]) S.seed[i] = s; S.sel = s; A.rc = undefined; Snd.play('planta'); buzz([10, 30, 10]); phToast(`Todas as roças: ${CROP[s].nm.toLowerCase()}`); saveLocal(); Phone.draw(true); return; }
    if (k === 'varzea' || k === 'seca') { Varzea.pede(k, +a); return; }
    if (k === 'ped') { Autom.muda('semente'); if (Autom.liga('semente') && !Autom.liga('planta')) Autom.muda('planta'); /* seguir os pedidos só faz sentido plantando */ Snd.play('ui'); Phone.draw(); }
  },
  // de frente para a lousa, o botão abre o mural mesmo com a roça ao lado; tocar nele de longe leva até lá
  poi: () => POI.find(o => o.id === 'plantio'), diante() { if (!this.existe() || P.auto || P.x > 60) return false; const q = Sitio.pt('plantio', 0, 0.85), c = Sitio.onde('plantio'); return dist(P.x, P.z, q[0], q[1]) < 1.05 && Math.abs(angTo(P.ry, Math.atan2(c[0] - P.x, c[1] - P.z))) < 0.95; },
  tocaMundo(at) { if (!this.existe()) return false; const c = Sitio.onde('plantio'), r = Sitio.gi('plantio') & 1; for (const h of [0.7, 1.4, 2.2]) { const q = at(h), a = Math.abs(q[0] - c[0]), b = Math.abs(q[1] - c[1]); if ((r ? b : a) < 1.4 && (r ? a : b) < 0.5) { const o = this.poi(); if (dist(P.x, P.z, o.x, o.z) < 1.2) o.f(); else goTo(o.x, o.z, 0.8, () => o.f()); return true; } } return false; },
  abre() { openApp('plantio', { now: 1, lug: 1 }); },
  passo(dt) { if ((this.t = (this.t || 0) - dt) > 0) return; this.t = 2; if (!S.mp) this.garante(); else this.confere(); if (this.ck !== this.chave()) { this.ck = this.chave(); if (S.mp) Livre.monta(); } },
};
Phone.apps.plantio = { nm: 'Plantações', ic: 'plantar', g: gr('#8fd36a', '#3f8f3f') };
Phone.V.plantio = () => Plantio.tela(); Phone.V.fazer = () => Fazer.tela();
LUGAR.plantio = { p: 'plantio', hud: 1, t: 'Mural das Plantações', v: 'Vá até o mural, perto das roças.', a: 'Plantações' };
POI.push({ id: 'plantio', x: 0, z: 0, r: 1.7, t: () => 'Plantações', ic: 'plantar', on: () => Plantio.existe(), f: () => openApp('plantio', { now: 1, lug: 1 }) });
{ const p = ['plantio', 'Mural das Plantações', 'plantar', 0, 0, '#3f8f3f']; Object.defineProperty(p, 3, { enumerable: true, get: () => S && S.mp ? Sitio.pt('plantio', 0, 1)[0] : -12 }); Object.defineProperty(p, 4, { enumerable: true, get: () => S && S.mp ? Sitio.pt('plantio', 0, 1)[1] : -6 }); PLACES.push(p); }
