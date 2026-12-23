'use strict';
// ============================================================
// mes.js — contas do mês: salários, energia, água, telefone e internet, oficina e posto se juntam por uma estação (10 dias),
// fecham no primeiro dia da estação seguinte e vencem 2 dias depois. Quem esquece não perde nada: o banco paga sozinho no vencimento.
// Também mora aqui o cheque especial e as parcerias com o posto e o mercado, até o dia de ter os próprios.
// S.mes = { a: o que já juntou, n: dias juntados, f: [{k, v, d: vence, at: atrasada, v0}], h: [totais], bp: bom pagador (0 a 5), lt: atrasou neste mês }
// S.par = { p: litros comprados, m: vendas na cidade antes da parceria, nv: [avisados], po: posto próprio, me: mercado próprio, cv: 0 = paga na hora }
// ============================================================
IC.bomba = icPx(['.xxxxxx.....', '.x....x.xx..', '.x....x..xx.', '.x....x..xx.', '.xxxxxx...x.', '.xxxxxxx..x.', '.xxxxxx.x.x.', '.xxxxxx.x.x.', '.xxxxxx.x.x.', '.xxxxxx.xxx.', 'xxxxxxxx....', 'xxxxxxxx....']);
IC.conta = icPx(['.xxxxxxxxx..', '.x.......x..', '.x.xxxxx.x..', '.x.......x..', '.x.xxx...x..', '.x.......x..', '.x.xxxx.xxxx', '.x.....xx..x', '.x.xx..x.xx.', '.x.....x.xx.', '.xxxxxxxx..x', '.......xxxx.']);
const CONTAS = {
  sal: ['Salários', 'equipe', gr('#6cc4ff', '#2b7fd8'), 'salarios'], luz: ['Energia', 'raio', gr('#ffd75e', '#e2951c'), 'energia'], agua: ['Água', 'gota', gr('#7fe0ec', '#2a9ab8'), 'agua'],
  net: ['Telefone e internet', 'wifi', gr('#b49cf2', '#7a55d0'), 'internet'], man: ['Oficina', 'martelo', gr('#c2c8d4', '#7a8496'), 'manutencao'], comb: ['Conta do posto', 'bomba', gr('#ff9a8c', '#dc4b45'), 'combustivel'] };
Object.assign(QUEM, { combustivel: ['Posto Beira-Rio', 'x'], fatura: ['Contas do mês', 'a'], juros: ['Juros do cheque especial', 'a'], negocios: ['Seus negócios', 't'] });
Object.assign(catN, { energia: 'Energia', agua: 'Água', combustivel: 'Combustível', juros: 'Juros do cheque especial', negocios: 'Seus negócios' });
const PAR = {
  posto: { nm: 'Posto Beira-Rio', ic: 'bomba', c: gr('#ff9a8c', '#dc4b45'), un: 'litros', n: [150, 1500, 12000], ds: [5, 10, 15], o: 'Combustível', s: '−', k: 'po', p: 18000000, lv: 21, r: 198000, x: 'Combustível pela metade do preço.' },
  mercado: { nm: 'Mercado Municipal', ic: 'moeda', c: gr('#7fd08a', '#2f8a4a'), un: 'produtos', n: [400, 5000, 40000], ds: [2, 4, 6], o: 'Vendas na cidade', s: '+', k: 'me', p: 60000000, lv: 26, r: 660000, x: 'Vendas na cidade 10% melhores.' } };
const Par = {
  d() { return S.par || (S.par = { p: 0, m: S.st.citySale || 0, nv: [0, 0] }); },
  qt(k) { const d = this.d(); return Math.floor(k === 'posto' ? d.p : Math.max(0, (S.st.citySale || 0) - d.m)); },
  nv(k) { const q = this.qt(k); return PAR[k].n.filter(n => q >= n).length; },
  dono(k) { return !!(S.par && S.par[PAR[k].k]); },
  // quanto a parceria ajuda, em partes do preço
  ajuda(k) { if (this.dono(k)) return k === 'posto' ? 0.5 : 0.1; const n = this.nv(k); return n ? PAR[k].ds[n - 1] / 100 : 0; },
  convenio() { return (this.dono('posto') || this.nv('posto') > 0) && this.d().cv !== 0; },
  ve(k) { const d = this.d(), i = k === 'posto' ? 0 : 1, n = this.nv(k); if (n <= (d.nv[i] || 0)) return; d.nv[i] = n; const q = PAR[k]; note({ app: 'patrocinios', big: 1, t: (n > 1 ? 'Parceria melhor: ' : 'Parceria nova: ') + q.nm, x: `${q.o} ${q.s}${q.ds[n - 1]}%${k === 'posto' && n === 1 ? ' e pague no fim do mês' : ''}`, f: () => openApp('patrocinios', { tab: 'par', now: 1 }) }); },
  renda() { let t = 0; for (const k in PAR) if (this.dono(k)) t += PAR[k].r; return t; },
  compra(k) { const q = PAR[k], d = this.d(); if (this.dono(k) || S.lv < q.lv || S.cash < q.p) return; cash(-q.p, 'inv', { w: q.nm }); d[q.k] = 1; Snd.play('meta'); buzz([20, 40, 20]); addXp(400 + S.lv * 40); if (k === 'posto') Comb.placa(); saveLocal(); Phone.draw(true); phToast('Agora é seu!'); },
  tela() {
    return `<div class="split eq parg">${Object.keys(PAR).map(k => {
      const q = PAR[k], n = this.nv(k), t = this.qt(k), dn = this.dono(k), px = q.n[n], a = n ? q.n[n - 1] : 0, pode = S.lv >= q.lv && S.cash >= q.p; return `<div class="col"><div class="card parc"><div class="row"><i class="ig" style="background:${q.c}">${svg(q.ic)}</i><div class="tx"><b>${q.nm}</b><span>${dn ? 'É seu!' : n ? 'Parceria nível ' + n : 'Ainda sem parceria'}</span></div></div>
      <p class="pbe">${svg('raio')}<span>${dn ? `${q.x.replace('.', '')} e ${rsk(q.r)} por dia` : n ? `${q.o} ${q.s}${q.ds[n - 1]}%` : `Compre e venda por lá para começar`.replace('Compre e venda por lá', k === 'posto' ? 'Abasteça lá' : 'Venda na cidade')}</span></p>
      ${dn ? '' : px ? `<div class="goal"><span>Próximo: ${q.o.toLowerCase()} ${q.s}${q.ds[n]}%${k === 'posto' && !n ? ' e conta mensal' : ''}</span><b>${fmt(t)}/${fmt(px)} ${q.un}</b><div class="bar"><i style="width:${Math.min(100, (t - a) / (px - a) * 100)}%"></i></div></div>` : `<div class="goal"><span>Melhor parceria possível</span></div>`}
      ${k === 'posto' && n && !dn ? `<div class="ln"><span class="act">Pagar no fim do mês</span><button class="sw ${this.d().cv === 0 ? '' : 'on'}" data-a="ms" data-id="conv" role="switch" aria-checked="${this.d().cv !== 0}" aria-label="Pagar no fim do mês"><i></i></button></div>` : ''}
      ${dn ? '' : `<div class="ln pown"><div><b>Ter o seu</b><small>Rende ${rsk(q.r)} por dia</small></div>${S.lv < q.lv ? `<span class="lock">${svg('cad')}Nível ${q.lv}</span>` : `<button class="pr" data-a="ms" data-id="own:${k}" ${pode ? '' : 'disabled'}>${rsk(q.p)}</button>`}</div>`}</div></div>`; }).join('')}</div>`;
  },
};
const Mes = {
  PRAZO: 2, CORTE: 3,
  d() { const m = S.mes || (S.mes = {}); if (!m.a) m.a = {}; if (!m.f) m.f = []; if (!m.h) m.h = []; m.n = m.n || 0; m.bp = m.bp || 0; return m; },
  // ---------- cheque especial ----------
  limite() { if (!S || S.lv < 4) return 0; const v = valeNv(8) * (1 + 0.12 * ((S.mes && S.mes.bp) || 0)), e = Math.pow(10, Math.max(1, Math.floor(Math.log10(v)) - 1)); return Math.round(v / e) * e; },
  usado: () => Math.max(0, -Math.round(S.cash)), pode(v) { return S.cash + this.limite() >= v; }, livre() { return Math.max(0, Math.floor(S.cash + this.limite())); },
  // ---------- quanto cada coisa gasta por dia ----------
  casas() { // [energia, água], separado por lugar, para mostrar o que pesa mais
    const E = {}, A = {}, p = (o, k, v) => { if (v > 0) o[k] = (o[k] || 0) + v; }, q = (v, k) => Math.max(3, Math.round(manu(v, k) * 0.6)); if (S.obz && S.lv < 3) return [E, A];
    p(E, 'Casa', [3, 9, 28, 95][S.house]); p(A, 'Casa', [2, 5, 12, 34][S.house]); if (Zero.tem('celeiro')) p(E, 'Celeiro', [2, 4, 12, 40][S.barn]); for (const f of FACT) if (S.fact[f.id]) { p(E, 'Fábricas', S.fact[f.id].on ? q(f.p, 0.004) : 2); p(A, 'Fábricas', S.fact[f.id].on ? q(f.p, 0.0012) : 0); }
    for (let i = 0; i < NP; i++) if (S.irr[i]) { p(E, 'Irrigação', q(IRR(i), 0.0014)); p(A, 'Irrigação', q(IRR(i), 0.0022)); } let an = 0; for (const a of S.animals) an += AN[a.type].feed; p(A, 'Animais', Math.ceil(an * 0.08)); if (Rancho.on()) { const r = S.ran || {}; p(E, 'Rancho', 4 + 3 * ((r.chu || 0) + (r.coz || 0) + (r.laz || 0))); p(A, 'Rancho', 3 + 3 * ((r.chu || 0) + (r.ban || 0))); }
    let lz = 0; for (const e of Sitio.DE) { const d = DECB[e[0]]; if (d && d.o.pts) lz++; } p(E, 'Luzes', Math.ceil(lz * 0.7)); if (S.wifi) p(E, 'Antena', 2 * S.wifi); return [E, A];
  },
  custos() { const [E, A] = this.casas(); return { sal: S.staff.reduce((t, i) => t + STAFF_BY[i].w, 0), luz: sum(E), agua: sum(A), net: netBill(), man: manutencao() }; },
  pesa(k) { const o = this.casas()[k === 'luz' ? 0 : 1], b = Object.keys(o).sort((a, c) => o[c] - o[a])[0]; return b ? 'mais em ' + b.toLowerCase() : ''; },
  lanca(k, v) { v = Math.round(v); if (v <= 0) return; const m = this.d(), c = CONTAS[k][3]; m.a[k] = (m.a[k] || 0) + v; S.fin.out[c] = (S.fin.out[c] || 0) + v; },
  // ---------- 6 h: junta o dia que passou ----------
  junta() {
    const m = this.d(), c = this.custos(); for (const k in c) this.lanca(k, c[k]); m.n++; const r = Par.renda(); if (r) cash(r, 'negocios');
    if (!S.seen.mes && sum(m.a) > 0) { S.seen.mes = 1; message('banco', 'Agora as contas da fazenda chegam juntas, uma vez por estação: salários, energia, água, telefone e oficina. Elas ficam no Banco, em Contas. Se faltar saldo, existe o cheque especial, mas ele cobra juros. Guarde um pouco todo dia!', true); }
  },
  // já no dia novo: juros, vencimentos e o fechamento do mês
  vira() {
    const m = this.d(), L = this.limite(); if (S.cash < 0 && S.cash > -L * 1.25 - 50) cash(-Math.max(1, Math.ceil(-S.cash * 0.015)), 'juros'); let pg = 0, at = 0;
    for (const f of m.f.slice().sort((a, b) => Object.keys(CONTAS).indexOf(a.k) - Object.keys(CONTAS).indexOf(b.k))) {
      if (S.day < f.d) continue; if (this.pode(f.v)) { pg += f.v; this.quita(f); continue; }
      if (!f.at) { f.at = 1; f.v0 = f.v; f.v = Math.ceil(f.v * 1.02); m.lt = 1; m.bp = Math.max(0, m.bp - 2); at++; } else f.v += Math.max(1, Math.ceil(f.v0 * 0.01));
      if (S.day - f.d === this.CORTE && f.k !== 'man') note({ app: 'banco', big: 1, t: { sal: 'A equipe diminuiu o ritmo', luz: 'A energia foi cortada', agua: 'A água foi cortada', net: 'A internet foi cortada', comb: 'O posto só vende à vista' }[f.k], x: 'Pague a conta para voltar ao normal', f: () => this.abre() });
    }
    if (pg) note({ app: 'banco', leve: 1, t: 'Contas pagas no vencimento', x: rsk(pg) + ' no débito automático', f: () => this.abre() }); if (at) note({ app: 'banco', big: 1, t: at > 1 ? at + ' contas atrasadas' : 'Conta atrasada', x: 'Faltou saldo. Pague em até 3 dias', f: () => this.abre() });
    if (Est.dia() === 1) this.fecha(); else if (Est.dia() === Est.DIAS - 1 && sum(m.a) > 0) note({ app: 'banco', leve: 1, t: 'As contas fecham em 2 dias', x: rsk(sum(m.a)) + ' até agora', f: () => this.abre() });
    if (S.cash < 0 && !S.seen.esp) { S.seen.esp = 1; message('banco', 'Você entrou no cheque especial. Ele segura as contas, as sementes e o combustível, mas cobra 1,5% de juros por dia. Venda alguma coisa para sair dele logo.', true); }
  },
  fecha() { const m = this.d(), t = Math.round(sum(m.a)); if (!t) { m.n = 0; return; } for (const k in CONTAS) if (m.a[k] > 0) m.f.push({ k, v: Math.round(m.a[k]), d: S.day + this.PRAZO, e: Est.n(S.day - 1) }); m.a = {}; m.n = 0; m.h.push([Est.n(S.day - 1), t]); if (m.h.length > 4) m.h.shift(); note({ app: 'banco', big: 1, t: 'As contas do mês chegaram', x: `${rsk(t)}, vencem em ${this.PRAZO} dias`, f: () => this.abre() }); },
  abre() { openApp('banco', { tab: 'contas', now: 1 }); },
  // ---------- pagar ----------
  quita(f) { const m = this.d(), i = m.f.indexOf(f); if (i < 0) return; m.f.splice(i, 1); S.cash -= f.v; Conta.anota(-f.v, 'fatura', { w: CONTAS[f.k][0], x: 'conta de ' + ESTS[f.e].nm.toLowerCase(), f: mode === 'phone' ? 'x' : 'a' }); S.fin.pg = (S.fin.pg || 0) + f.v; Ev.emit('cash', { n: -f.v, cat: 'fatura' }); if (!m.f.length) { if (!m.lt) m.bp = Math.min(5, m.bp + 1); m.lt = 0; } },
  paga(k) { const L = this.d().f.filter(f => k === 'tudo' || f.k + f.d === k), t = sum(L.map(f => f.v)); if (!L.length || !this.pode(t)) return; for (const f of L) this.quita(f); Snd.play('pix'); buzz([12, 30, 12]); saveLocal(); phToast(L.length > 1 ? 'Contas pagas' : CONTAS[L[0].k][0] + ': conta paga'); Phone.draw(true); },
  // três dias depois do vencimento, o serviço para até a conta ser paga
  corte(k) { const m = S && S.mes; if (!m || !m.f || !m.f.length) return false; for (const f of m.f) if (f.k === k && f.at && S.day - f.d >= this.CORTE) return true; return false; },
  aberto: () => S.mes && S.mes.f ? S.mes.f.length : 0, deve() { const m = S.mes; return m ? Math.round(sum(m.a || {}) + (m.f || []).reduce((t, f) => t + f.v, 0)) : 0; },
  toca(id) { const [k, v] = id.split(':'); if (k === 'paga') { this.paga(v); return; } if (k === 'conv') { const d = Par.d(); d.cv = d.cv === 0 ? 1 : 0; Snd.play('ui'); saveLocal(); Phone.draw(); return; } if (k === 'own') Par.compra(v); },
  // ---------- tela Contas, no banco ----------
  vaq() { const b = Conta.d(); return b.cb.map(c => `<div class="cob"><div class="row"><div class="vzf" style="--c:${VIZ[c.w].c}"><img alt="" src="${iconPx('u:' + c.w, 30)}"></div><div class="tx"><b>${VAQ[c.w][c.k][0]}</b><span>Vaquinha de ${VIZ[c.w].nm}, opcional</span></div><button class="pr" data-a="bk" data-id="paga:${c.i}" ${S.cash >= c.v ? '' : 'disabled'}>${rs(c.v)}</button></div></div>`).join(''); },
  cheque() { const l = this.limite(), u = this.usado(), b = this.d().bp; if (!l) return ''; return `<div class="chq ${u ? 'ver' : ''}"><div><b>Cheque especial</b><span>${u ? `${rsk(u)} de ${rsk(l)}` : rsk(l) + ' de limite'}</span></div><div class="bar"><i style="width:${Math.min(100, u / l * 100)}%"></i></div><small>${u ? `Juros: ${rs(Math.max(1, Math.ceil(u * 0.015)))} por dia` : b ? `Pagando em dia, o limite cresce (${b}/5)` : 'Só para contas, sementes e combustível'}</small></div>`; },
  tela() {
    const m = this.d(), F = m.f, t = F.reduce((a, f) => a + f.v, 0), at = F.some(f => f.at), dv = F.length ? Math.min(...F.map(f => f.d)) - S.day : 0, c = this.custos(), a = Object.keys(CONTAS).map(k => [k, Math.round(m.a[k] || 0), c[k] || 0]).filter(q => q[1] || q[2]), T = Math.round(sum(m.a)), pd = sum(c), falta = Est.falta(), e = Est.e(), ra = S.animals.reduce((x, q) => x + AN[q.type].feed, 0), pc = S.loans.reduce((x, l) => x + Math.min(l.day, l.left), 0), lin = (k, v, x, bt) => `<div class="row"><i class="ig" style="background:${CONTAS[k][2]}">${svg(CONTAS[k][1])}</i><div class="tx"><b>${CONTAS[k][0]}</b>${x ? `<span>${x}</span>` : ''}</div>${bt || `<b>${rsk(v)}</b>`}</div>`;
    const abertas = F.length ? `<p class="sec ${at ? 'atr' : ''}">${at ? 'Contas atrasadas' : dv <= 0 ? 'Vencem hoje' : dv === 1 ? 'Vencem amanhã' : `Vencem em ${dv} dias`}</p>${F.length > 1 ? `<button class="wide ${this.pode(t) ? '' : 'dis'}" data-a="ms" data-id="paga:tudo" ${this.pode(t) ? '' : 'disabled'}>${svg('conta')}Pagar tudo: ${rsk(t)}</button>` : ''}<div class="grp fix pgr">${F.map(f => lin(f.k, f.v, f.at ? this.corte(f.k) ? 'parado até pagar' : 'com multa e juros' : at ? f.d - S.day > 1 ? `vence em ${f.d - S.day} dias` : f.d > S.day ? 'vence amanhã' : 'vence hoje' : '', `<button class="pr ${this.pode(f.v) ? '' : 'dis'}" data-a="ms" data-id="paga:${f.k + f.d}" ${this.pode(f.v) ? '' : 'disabled'}>${rsk(f.v)}</button>`)).join('')}</div><p class="tip">Se você esquecer, o banco paga no vencimento.</p>` : '';
    const mes = `<div class="mesc" style="--c:${e.c}"><div class="mct"><i>${svg(e.ic)}</i><div><b>Contas de ${e.nm.toLowerCase()}</b><span>${falta <= 1 ? 'Fecham amanhã' : `Fecham em ${falta} dias`}</span></div></div><strong>${rsk(T)}</strong><div class="mdi">${Array.from({ length: Est.DIAS }, (_, i) => `<i class="${i < Est.dia() - 1 ? 'on' : i === Est.dia() - 1 ? 'hj' : ''}"></i>`).join('')}</div><span>${pd ? `Perto de ${rsk(T + pd * falta)} no fechamento` : 'Sua fazenda ainda não tem contas fixas.'}</span></div>`;
    return `<div class="split eq"><div class="col">${abertas || mes}${this.vaq()}${abertas ? '' : this.cheque()}</div><div class="col">${abertas ? mes : ''}<p class="sec">Juntando neste mês</p><div class="grp fix">${a.length ? a.map(([k, v, d]) => lin(k, v, d ? rsk(d) + ' por dia' + (k === 'luz' || k === 'agua' ? ', ' + this.pesa(k) : '') : 'neste mês')).join('') : '<div class="row"><div class="tx"><span>Nada por enquanto.</span></div></div>'}</div>${ra || pc ? `<p class="tip dds">Todo dia, às 6 h: ${[ra && 'ração ' + rsk(ra), pc && 'parcelas ' + rsk(pc)].filter(Boolean).join(' e ')}</p>` : ''}${abertas ? this.cheque() : ''}</div></div>`;
  },
};
