'use strict';
// ============================================================
// mes.js — contas do mês: salários, energia, água, telefone e internet, oficina e posto se juntam por uma estação (10 dias),
// fecham no primeiro dia da estação seguinte e vencem 2 dias depois. Quem esquece não perde nada: o banco paga sozinho no vencimento.
// Também mora aqui o cheque especial e as parcerias com o posto e o mercado, até o dia de abrir os próprios.
// S.mes = { a: o que já juntou, n: dias juntados, f: [{k, v, d: vence, at: atrasada, v0}], h: [totais], bp: bom pagador (0 a 5), lt: atrasou neste mês }
// S.par = { p: litros comprados, m: vendas na cidade antes da parceria, nv: [avisados], cv: 0 = paga na hora } · os negócios próprios ficam em negocio.js
// ============================================================
IC.bomba = icPx(['.xxxxxx.....', '.x....x.xx..', '.x....x..xx.', '.x....x..xx.', '.xxxxxx...x.', '.xxxxxxx..x.', '.xxxxxx.x.x.', '.xxxxxx.x.x.', '.xxxxxx.x.x.', '.xxxxxx.xxx.', 'xxxxxxxx....', 'xxxxxxxx....']);
IC.conta = icPx(['.xxxxxxxxx..', '.x.......x..', '.x.xxxxx.x..', '.x.......x..', '.x.xxx...x..', '.x.......x..', '.x.xxxx.xxxx', '.x.....xx..x', '.x.xx..x.xx.', '.x.....x.xx.', '.xxxxxxxx..x', '.......xxxx.']);
const CONTAS = {
  sal: ['Salários', 'equipe', gr('#6cc4ff', '#2b7fd8'), 'salarios'], luz: ['Energia', 'raio', gr('#ffd75e', '#e2951c'), 'energia'], agua: ['Água', 'gota', gr('#7fe0ec', '#2a9ab8'), 'agua'],
  net: ['Telefone e internet', 'wifi', gr('#b49cf2', '#7a55d0'), 'internet'], man: ['Oficina', 'martelo', gr('#c2c8d4', '#7a8496'), 'manutencao'], comb: ['Conta do posto', 'bomba', gr('#ff9a8c', '#dc4b45'), 'combustivel'] };
Object.assign(QUEM, { combustivel: ['Posto Beira-Rio', 'x'], fatura: ['Contas do mês', 'a'], juros: ['Juros do cheque especial', 'a'], negocios: ['Seus negócios', 't'] });
Object.assign(catN, { energia: 'Energia', agua: 'Água', combustivel: 'Combustível', juros: 'Juros do cheque especial', negocios: 'Seus negócios' });
const PAR = {
  posto: { nm: 'Posto Beira-Rio', ic: 'bomba', c: gr('#ff9a8c', '#dc4b45'), un: 'litros', n: [150, 1500, 12000], ds: [5, 10, 15], o: 'Combustível', s: '−' },
  mercado: { nm: 'Mercado Municipal', ic: 'moeda', c: gr('#7fd08a', '#2f8a4a'), un: 'produtos', n: [400, 5000, 40000], ds: [2, 4, 6], o: 'Vendas na cidade', s: '+' } };
const Par = {
  d() { return S.par || (S.par = { p: 0, m: S.st.citySale || 0, nv: [0, 0] }); },
  qt(k) { const d = this.d(); return Math.floor(k === 'posto' ? d.p : Math.max(0, (S.st.citySale || 0) - d.m)); },
  nv(k) { const q = this.qt(k); return PAR[k].n.filter(n => q >= n).length; },
  desc(k) { const n = this.nv(k); return n ? PAR[k].ds[n - 1] / 100 : 0; },
  // quanto ajuda, em partes do preço: o negócio próprio, quando é melhor, vale no lugar da parceria
  ajuda(k) { const t = Neg.et(k); return Math.max(this.desc(k), t ? k === 'posto' ? t.d : t.b : 0); },
  convenio() { return (Neg.e('posto') > 0 || this.nv('posto') > 0) && this.d().cv !== 0; },
  ve(k) { const d = this.d(), i = k === 'posto' ? 0 : 1, n = this.nv(k); if (n <= (d.nv[i] || 0)) return; d.nv[i] = n; const q = PAR[k]; note({ app: 'patrocinios', big: 1, t: (n > 1 ? 'Parceria melhor: ' : 'Parceria nova: ') + q.nm, x: `${q.o} ${q.s}${q.ds[n - 1]}%${k === 'posto' && n === 1 ? ' e pague no fim do mês' : ''}`, f: () => openApp('patrocinios', { tab: 'par', now: 1 }) }); },
  tela() {
    return `<div class="split eq parg">${Object.keys(PAR).map(k => {
      const q = PAR[k], n = this.nv(k), t = this.qt(k), px = q.n[n], a = n ? q.n[n - 1] : 0, me = Neg.e(k); return `<div class="col"><p class="sec">${k === 'posto' ? 'Posto' : 'Mercado'}</p>${Neg.cartao(k)}${me === 3 || (k === 'posto' && !Cresce.tem('posto')) ? '' : `<div class="card parc"><div class="row"><i class="ig" style="background:${q.c}">${svg(q.ic)}</i><div class="tx"><b>${k === 'mercado' && Cresce.pequeno('mercado') ? 'Venda do Osvaldo' : q.nm}</b><span>${n ? `Parceria nível ${n}: ${q.o.toLowerCase()} ${q.s}${q.ds[n - 1]}%` : k === 'posto' ? 'Abasteça lá para virar parceria' : 'Venda na cidade para virar parceria'}</span></div></div>
      ${px ? `<div class="goal"><span>Próximo: ${q.s}${q.ds[n]}%${k === 'posto' && !n ? ' e conta mensal' : ''}</span><b>${fmt(t)}/${fmt(px)} ${q.un}</b><div class="bar"><i style="width:${Math.min(100, (t - a) / (px - a) * 100)}%"></i></div></div>` : ''}</div>`}
      ${k === 'posto' && (n || me) ? `<div class="card ln cvn"><span class="act">Combustível na conta do mês</span><button class="sw ${this.d().cv === 0 ? '' : 'on'}" data-a="ms" data-id="conv" role="switch" aria-checked="${this.d().cv !== 0}" aria-label="Combustível na conta do mês"><i></i></button></div>` : ''}${(k === 'posto' ? ['padaria', 'vinicola'] : ['doceria']).map(q => `<p class="sec">${NEG[q].T}</p>${Neg.cartao(q)}`).join('')}</div>`; }).join('')}</div>`;
  },
};
const Mes = {
  PRAZO: 2, CORTE: 3,
  d() { const m = S.mes || (S.mes = {}); if (!m.a) m.a = {}; if (!m.f) m.f = []; if (!m.h) m.h = []; m.n = m.n || 0; m.bp = m.bp || 0; return m; },
  // ---------- cheque especial ----------
  limite() { // segura pelo menos as contas de uma estação
    if (!S || S.lv < 4) return 0; if (this.ld !== S.day + ':' + S.staff.length) { this.ld = S.day + ':' + S.staff.length; this.lb = sum(this.custos()) * Est.DIAS; } const v = Math.max(this.lb, valeNv(8)) * (1 + 0.12 * ((S.mes && S.mes.bp) || 0)), e = Math.pow(10, Math.max(1, Math.floor(Math.log10(v)) - 1)); return Math.round(v / e) * e; },
  usado: () => Math.max(0, -cent(S.cash)), pode(v) { return S.cash + this.limite() >= v - 0.004; }, livre() { return Math.max(0, cent(S.cash + this.limite())); },
  // ---------- quanto cada coisa gasta por dia ----------
  casas() { // [energia, água], separado por lugar, para mostrar o que pesa mais
    const E = {}, A = {}, p = (o, k, v) => { if (v > 0) o[k] = (o[k] || 0) + v; }, q = (v, k) => cent(Math.max(5, manu(v, k) * 0.6)); if (S.obz && S.lv < 3) return [E, A];
    p(E, 'Casa', [5.82, 14.36, 31.74, 78.90][S.house]); p(A, 'Casa', [4.18, 8.65, 17.92, 39.40][S.house]); if (Zero.tem('celeiro')) p(E, 'Celeiro', [3.12, 6.48, 14.90, 38.70][S.barn]); for (const f of FACT) if (S.fact[f.id]) { p(E, 'Fábricas', S.fact[f.id].on ? q(f.p, 0.004) : 2.90); p(A, 'Fábricas', S.fact[f.id].on ? q(f.p, 0.0012) : 0); }
    for (let i = 0; i < NP; i++) if (S.irr[i]) { p(E, 'Irrigação', q(IRR(i), 0.0014)); p(A, 'Irrigação', q(IRR(i), 0.0022)); } let an = 0; for (const a of S.animals) an += AN[a.type].feed; p(A, 'Animais', cent(an * 0.08)); if (Rancho.on()) { const r = S.ran || {}; p(E, 'Rancho', cent(5.40 + 3.85 * ((r.chu || 0) + (r.coz || 0) + (r.laz || 0)))); p(A, 'Rancho', cent(4.10 + 3.35 * ((r.chu || 0) + (r.ban || 0)))); }
    let lz = 0; for (const e of Sitio.DE) { const d = DECB[e[0]]; if (d && d.o.pts) lz++; } p(E, 'Luzes', cent(lz * 0.68)); if (S.wifi) p(E, 'Antena', cent(1.35 * S.wifi)); return [E, A];
  },
  custos() { const [E, A] = this.casas(); return { sal: cent(S.staff.reduce((t, i) => t + STAFF_BY[i].w, 0)), luz: cent(sum(E)), agua: cent(sum(A)), net: netBill(), man: manutencao() }; },
  pesa(k) { const o = this.casas()[k === 'luz' ? 0 : 1], b = Object.keys(o).sort((a, c) => o[c] - o[a])[0]; return b ? 'mais em ' + b.toLowerCase() : ''; },
  lanca(k, v) { v = cent(v); if (v <= 0) return; const m = this.d(), c = CONTAS[k][3]; m.a[k] = cent((m.a[k] || 0) + v); S.fin.out[c] = cent((S.fin.out[c] || 0) + v); },
  // ---------- 6 h: junta o dia que passou ----------
  junta() {
    const m = this.d(), c = this.custos(); c.agua = cent(c.agua - Quintal.paga(c.agua)); /* a água guardada na caixa paga uma parte */ for (const k in c) this.lanca(k, c[k]); m.n++; Neg.dia();
    if (!S.seen.mes && sum(m.a) > 0) { S.seen.mes = 1; message('banco', 'Agora as contas da fazenda chegam juntas, uma vez por estação: salários, energia, água, telefone e oficina. Elas ficam no Banco, em Contas. Se faltar saldo, existe o cheque especial, mas ele cobra juros. Guarde um pouco todo dia!', true); }
  },
  // já no dia novo: juros, vencimentos e o fechamento do mês
  vira() {
    Neg.vira(); const m = this.d(), L = this.limite(); if (S.cash < 0 && S.cash > -L * 1.25 - 50) cash(-Math.max(0.01, cent(-S.cash * Verba.juro())), 'juros'); let pg = 0, at = 0;
    for (const f of m.f.slice().sort((a, b) => Object.keys(CONTAS).indexOf(a.k) - Object.keys(CONTAS).indexOf(b.k))) {
      if (S.day < f.d) continue; if (this.pode(f.v)) { pg += f.v; this.quita(f); continue; }
      if (!f.at) { f.at = 1; f.v0 = f.v; f.v = cent(f.v * 1.02); m.lt = 1; m.bp = Math.max(0, m.bp - 2); at++; } else f.v = cent(f.v + f.v0 * 0.01);
      if (S.day - f.d === this.CORTE && f.k !== 'man') note({ app: 'banco', big: 1, t: { sal: 'A equipe diminuiu o ritmo', luz: 'A energia foi cortada', agua: 'A água foi cortada', net: 'A internet foi cortada', comb: 'O posto só vende à vista' }[f.k], x: 'Pague a conta para voltar ao normal', f: () => this.abre() });
    }
    if (pg) note({ app: 'banco', leve: 1, t: 'Contas pagas no vencimento', x: rsk(pg) + ' no débito automático', f: () => this.abre() }); if (at) note({ app: 'banco', big: 1, t: at > 1 ? at + ' contas atrasadas' : 'Conta atrasada', x: 'Faltou saldo. Pague em até 3 dias', f: () => this.abre() });
    if (Est.dia() === 1) this.fecha(); else if (Est.dia() === Est.DIAS - 1 && sum(m.a) > 0) note({ app: 'banco', leve: 1, t: 'As contas fecham em 2 dias', x: rsk(sum(m.a)) + ' até agora', f: () => this.abre() });
    if (S.cash < 0 && !S.seen.esp) { S.seen.esp = 1; message('banco', this.limite() ? 'Você entrou no cheque especial. Ele segura as contas, as sementes e o combustível, mas cobra juros por dia. Venda alguma coisa para sair dele logo.' : 'Sua conta ficou no vermelho. Venda alguma coisa para ela voltar ao azul: o cheque especial só começa no nível 4.', true); }
  },
  fecha() { const m = this.d(), t = cent(sum(m.a)); if (!t) { m.n = 0; return; } for (const k in CONTAS) if (m.a[k] > 0) m.f.push({ k, v: cent(m.a[k]), d: S.day + this.PRAZO, e: Est.n(S.day - 1) }); m.a = {}; m.n = 0; m.h.push([Est.n(S.day - 1), t]); if (m.h.length > 4) m.h.shift(); note({ app: 'banco', big: 1, t: 'As contas do mês chegaram', x: `${rsk(t)}, vencem em ${this.PRAZO} dias`, f: () => this.abre() }); },
  abre() { openApp('banco', { tab: 'contas', now: 1 }); },
  // ---------- pagar ----------
  quita(f) { const m = this.d(), i = m.f.indexOf(f); if (i < 0) return; m.f.splice(i, 1); S.cash = cent(S.cash - f.v); Conta.anota(-f.v, 'fatura', { w: CONTAS[f.k][0], x: 'conta de ' + ESTS[f.e].nm.toLowerCase(), f: mode === 'phone' ? 'x' : 'a' }); S.fin.pg = cent((S.fin.pg || 0) + f.v); Ev.emit('cash', { n: -f.v, cat: 'fatura' }); if (!m.f.length) { if (!m.lt) m.bp = Math.min(5, m.bp + 1); m.lt = 0; } },
  paga(k) { const L = this.d().f.filter(f => k === 'tudo' || f.k + f.d === k), t = cent(sum(L.map(f => f.v))); if (!L.length || !this.pode(t)) return; for (const f of L) this.quita(f); Snd.play('pix'); buzz([12, 30, 12]); saveLocal(); phToast(L.length > 1 ? 'Contas pagas' : CONTAS[L[0].k][0] + ': conta paga'); Phone.draw(true); },
  // três dias depois do vencimento, o serviço para até a conta ser paga
  corte(k) { const m = S && S.mes; if (!m || !m.f || !m.f.length) return false; for (const f of m.f) if (f.k === k && f.at && S.day - f.d >= this.CORTE) return true; return false; },
  aberto: () => S.mes && S.mes.f ? S.mes.f.length : 0, deve() { const m = S.mes; return m ? cent(sum(m.a || {}) + (m.f || []).reduce((t, f) => t + f.v, 0)) : 0; },
  toca(id) { const [k, v] = id.split(':'); if (k === 'paga') { this.paga(v); return; } if (k === 'conv') { const d = Par.d(); d.cv = d.cv === 0 ? 1 : 0; Snd.play('ui'); saveLocal(); Phone.draw(); return; } },
  // ---------- tela Contas, no banco ----------
  vaq() { const b = Conta.d(); return b.cb.map(c => `<div class="cob"><div class="row"><div class="vzf" style="--c:${VIZ[c.w].c}"><img alt="" src="${iconPx('u:' + c.w, 30)}"></div><div class="tx"><b>${VAQ[c.w][c.k][0]}</b><span>Vaquinha de ${VIZ[c.w].nm}, opcional</span></div><button class="pr" data-a="bk" data-id="paga:${c.i}" ${S.cash >= c.v ? '' : 'disabled'}>${rs(c.v)}</button></div></div>`).join(''); },
  cheque() { const l = this.limite(), u = this.usado(), b = this.d().bp; if (!l) return ''; return `<div class="chq ${u ? 'ver' : ''}"><div><b>Cheque especial</b><span>${u ? `${rsk(u)} de ${rsk(l)}` : rsk(l) + ' de limite'}</span></div><div class="bar"><i style="width:${Math.min(100, u / l * 100)}%"></i></div><small>${u ? `Juros: ${rs(Math.max(0.01, u * Verba.juro()))} por dia` : b ? `Pagando em dia, o limite cresce (${b}/5)` : 'Só para contas, sementes e combustível'}</small></div>`; },
  tela() {
    const m = this.d(), F = m.f, t = F.reduce((a, f) => a + f.v, 0), at = F.some(f => f.at), dv = F.length ? Math.min(...F.map(f => f.d)) - S.day : 0, c = this.custos(), a = Object.keys(CONTAS).map(k => [k, cent(m.a[k] || 0), c[k] || 0]).filter(q => q[1] || q[2]), T = cent(sum(m.a)), pd = sum(c), falta = Est.falta(), e = Est.e(), ra = S.animals.reduce((x, q) => x + AN[q.type].feed, 0), pc = S.loans.reduce((x, l) => x + Math.min(l.day, l.left), 0), lin = (k, v, x, bt) => `<div class="row"><i class="ig" style="background:${CONTAS[k][2]}">${svg(CONTAS[k][1])}</i><div class="tx"><b>${CONTAS[k][0]}</b>${x ? `<span>${x}</span>` : ''}</div>${bt || `<b>${rsk(v)}</b>`}</div>`;
    const abertas = F.length ? `<p class="sec ${at ? 'atr' : ''}">${at ? 'Contas atrasadas' : dv <= 0 ? 'Vencem hoje' : dv === 1 ? 'Vencem amanhã' : `Vencem em ${dv} dias`}</p>${F.length > 1 ? `<button class="wide ${this.pode(t) ? '' : 'dis'}" data-a="ms" data-id="paga:tudo" ${this.pode(t) ? '' : 'disabled'}>${svg('conta')}Pagar tudo: ${rsk(t)}</button>` : ''}<div class="grp fix pgr">${F.map(f => lin(f.k, f.v, f.at ? this.corte(f.k) ? 'parado até pagar' : 'com multa e juros' : at ? f.d - S.day > 1 ? `vence em ${f.d - S.day} dias` : f.d > S.day ? 'vence amanhã' : 'vence hoje' : '', `<button class="pr ${this.pode(f.v) ? '' : 'dis'}" data-a="ms" data-id="paga:${f.k + f.d}" ${this.pode(f.v) ? '' : 'disabled'}>${rsk(f.v)}</button>`)).join('')}</div><p class="tip">Se você esquecer, o banco paga no vencimento.</p>` : '';
    const mes = `<div class="mesc" style="--c:${e.c}"><div class="mct"><i>${svg(e.ic)}</i><div><b>Contas de ${e.nm.toLowerCase()}</b><span>${falta <= 1 ? 'Fecham amanhã' : `Fecham em ${falta} dias`}</span></div></div><strong>${rsk(T)}</strong><div class="mdi">${Array.from({ length: Est.DIAS }, (_, i) => `<i class="${i < Est.dia() - 1 ? 'on' : i === Est.dia() - 1 ? 'hj' : ''}"></i>`).join('')}</div><span>${pd ? `Perto de ${rsk(T + pd * falta)} no fechamento` : 'Sua fazenda ainda não tem contas fixas.'}</span></div>`;
    return `<div class="split eq"><div class="col">${abertas || mes}${this.vaq()}${abertas ? '' : this.cheque()}</div><div class="col">${abertas ? mes : ''}<p class="sec">Juntando neste mês</p><div class="grp fix">${a.length ? a.map(([k, v, d]) => lin(k, v, d ? rsk(d) + ' por dia' + (k === 'luz' || k === 'agua' ? ', ' + this.pesa(k) : '') : 'neste mês')).join('') : '<div class="row"><div class="tx"><span>Nada por enquanto.</span></div></div>'}</div>${ra || pc ? `<p class="tip dds">Todo dia, às 6 h: ${[ra && 'ração ' + rsk(ra), pc && 'parcelas ' + rsk(pc)].filter(Boolean).join(' e ')}</p>` : ''}${abertas ? this.cheque() : ''}</div></div>`;
  },
};
