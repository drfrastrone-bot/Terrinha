'use strict';
// ============================================================
// bomba.js — combustível: o tanque de cada veículo e máquina, o posto da estrada, o tanque da fazenda e o galão de emergência
// S.veh[id].g = quanto tem no tanque, de 0 a 1 (sem nada: cheio) · S.comb = { l: litros no tanque da fazenda, v: [litros, hora em que chega], em: dia do empréstimo }
// ============================================================
// litros do tanque, quanto roda com ele cheio e, nas máquinas, quantos canteiros trabalha
const TANQ = { quad: [12, 2600], moto: [14, 3800], picape: [60, 3200], caju: [45, 3600], trator: [90, 3000, 560], garoa: [110, 3000, 660], capivara: [65, 3400], onca: [80, 3200], colheitadeira: [240, 3000, 560], gt: [70, 3000], caminhao: [280, 3200], carreta: [700, 3200], heli: [380, 4600] };
const POSTOG = { x: CID + 119.4, z: 11.2, x0: CID + 114.2, x1: CID + 125, z0: 9.4, z1: 13.4 };
{
  const vm = [0xc42f28, 0xe8483c], br = [0xe9e4d8, 0xffffff], am = 0xf2c22a, cz = 0x8d877c;
  model('bombag', g => { g.b(1.1, 0.16, 0.8, 0, 0, 0, [0xb9b2a4, 0xd8d2c4], { r: 0.03 }); g.b(0.7, 1.4, 0.46, 0, 0.16, 0, vm, { r: 0.03 }); g.b(0.56, 0.5, 0.04, 0, 0.92, 0.23, 0xffffff, { r: 0 }); g.b(0.42, 0.2, 0.03, 0, 1.12, 0.26, 0x24505e, { r: 0, glow: 1.3 }); for (const x of [-0.14, 0, 0.14]) g.b(0.09, 0.09, 0.03, x, 0.97, 0.26, x ? 0x4f9a4a : am, { r: 0 }); g.b(0.76, 0.12, 0.52, 0, 1.56, 0, am, { r: 0.02 }); for (const s of [-1, 1]) { g.b(0.08, 0.72, 0.08, s * 0.42, 0.5, 0.1, 0x26262e, { r: 0 }); g.b(0.12, 0.2, 0.1, s * 0.42, 1.12, 0.1, 0x26262e, { r: 0 }); } });
  model('postog', g => { for (const x of [-2.9, 2.9]) { g.b(0.6, 0.3, 0.6, x, 0, 0, cz, { r: 0.02 }); g.b(0.34, 3.1, 0.34, x, 0.2, 0, br, { r: 0.02 }); g.b(0.38, 0.5, 0.38, x, 1.1, 0, vm[1], { r: 0 }); } g.b(8.8, 0.62, 3.5, 0, 3.1, 0, vm, { r: 0.05 }); g.b(8.84, 0.16, 3.54, 0, 3.24, 0, am, { r: 0 }); g.b(8.3, 0.08, 3, 0, 3.7, 0, br, { r: 0 }); g.c(0.98, 0.98, 0.05, 0, 3.77, 0, vm[1], { seg: 20 }); g.c(0.5, 0.5, 0.05, 0, 3.82, 0.24, 0xffffff, { seg: 16 }); g.b(0.66, 0.05, 0.66, 0, 3.82, -0.06, 0xffffff, { r: 0, ry: Math.PI / 4 }); for (const x of [-3.2, -1.1, 1.1, 3.2]) g.b(0.7, 0.05, 0.4, x, 3.06, 1, 0xfff2c4, { r: 0, glow: 2.4 }); });
  model('lojag', g => { g.b(5.8, 0.16, 3.5, 0, 0, 0.1, [0xb9b2a4, 0xd8d2c4], { r: 0.03 }); g.b(5.4, 2.5, 3, 0, 0.14, 0, [0xece2cc, 0xfff8e8], { r: 0.04 }); g.b(5.44, 0.4, 3.04, 0, 0.14, 0, vm[0], { r: 0 }); for (const x of [-1.8, 1.8]) win(g, x, 0.62, 1.52, 1.3, 1.2, 0xffffff); g.b(1.5, 1.86, 0.1, 0, 0.16, 1.5, 0xffffff, { r: 0.02 }); for (const x of [-0.34, 0.34]) g.b(0.6, 1.66, 0.06, x, 0.2, 1.54, PAL.glass, { r: 0, glow: 1.4 }); g.b(5.8, 0.66, 3.4, 0, 2.6, 0.05, vm, { r: 0.04 }); g.b(5.3, 0.06, 2.9, 0, 3.24, 0.05, br, { r: 0 }); g.b(1, 0.5, 0.8, -1.5, 3.26, -0.4, 0xc6ccd8, { r: 0.03 }); g.c(0.26, 0.26, 0.04, -1.5, 3.76, -0.4, 0x6d7484, { seg: 12 }); g.b(0.9, 0.8, 0.6, 2.2, 0.16, 1.9, 0xdff2fb, { r: 0.03 }); g.b(0.92, 0.2, 0.62, 2.2, 0.9, 1.9, 0x3f86c9, { r: 0.02 }); });
  model('totemg', g => { g.b(1.9, 0.3, 0.7, 0, 0, 0, cz, { r: 0.03 }); g.b(1.6, 3.2, 0.36, 0, 0.24, 0, br, { r: 0.04 }); g.b(1.64, 0.9, 0.4, 0, 2.56, 0, vm, { r: 0.03 }); g.b(1.64, 0.12, 0.4, 0, 2.44, 0, am, { r: 0 }); });
  const tq = (g, r, l, y) => { for (const x of [-l * 0.3, l * 0.3]) g.b(0.2, y, r * 1.5, x, 0, 0, [0x5a6072, 0x8a92a2], { r: 0 }); g.c(r, r, l, 0, y + r * 0.92, 0, br, { axis: 'x', seg: 16 }); g.c(r * 1.02, r * 1.02, l * 0.16, 0, y + r * 0.92, 0, vm[1], { axis: 'x', seg: 16 }); for (const s of [-1, 1]) g.c(r * 0.82, r * 0.82, 0.1, s * (l / 2 + 0.02), y + r * 0.92, 0, 0xc6ccd8, { axis: 'x', seg: 14 }); g.c(0.12, 0.12, 0.16, l * 0.28, y + r * 1.86, 0, 0x5a6072, { seg: 8 }); };
  model('tanqueg', g => { tq(g, 0.56, 2, 0.34); g.b(0.36, 0.8, 0.3, 1.2, 0, 0.5, vm, { r: 0.02 }); g.b(0.26, 0.16, 0.03, 1.2, 0.54, 0.66, 0x24505e, { r: 0, glow: 1.2 }); g.b(0.06, 0.5, 0.06, 1.42, 0.16, 0.5, 0x26262e, { r: 0 }); });
  model('tanqueg2', g => { tq(g, 0.95, 3.4, 0.44); g.push(1.7, 0, 1); g.b(0.5, 1.15, 0.4, 0, 0, 0, vm, { r: 0.02 }); g.b(0.36, 0.22, 0.03, 0, 0.8, 0.21, 0x24505e, { r: 0, glow: 1.2 }); g.b(0.54, 0.1, 0.44, 0, 1.15, 0, am, { r: 0 }); g.b(0.07, 0.7, 0.07, 0.3, 0.2, 0, 0x26262e, { r: 0 }); g.pop(); });
}
for (const [id, nm, w, h, p, lv, c, o] of [['tanqueg', 'Tanque de 600 litros', 3, 2, 3800, 5, 1, { r: 1, tq: 600 }], ['tanqueg2', 'Tanque de 5 mil litros', 5, 3, 64000, 10, 1.4, { r: 1, tq: 5000 }]]) { const d = { id, nm, w, h, p, lv, c, o: Object.assign({ g: 'tanq' }, o), g: 'tanq' }; DECO.push(d); DECB[id] = d; }
PLACES.push(['bomba', 'Posto Beira-Rio', 'bomba', POSTOG.x, 12.8, '#dc4b45']);
const Comb = {
  en: null, av: {}, sg: null, gk: '', dp: 0,
  d() { const c = S.comb || (S.comb = {}); c.l = c.l || 0; return c; },
  usa: id => !!TANQ[id], g(id) { const v = S.veh[id]; return !v || !TANQ[id] || v.g === undefined ? 1 : v.g; }, vazio(id) { return this.usa(id) && this.g(id) < 0.004; }, cabe(id) { return TANQ[id][0] * (1 - this.g(id)); },
  tem: () => Object.keys(TANQ).some(id => S.veh[id]),
  // ---------- preço do litro: muda todo dia, sobe e desce devagar ----------
  base(d) { return 6.2 + Math.sin(d * 0.55) * 0.34 + Math.sin(d * 1.9 + 2) * 0.2 + ((d * 7919) % 13) / 100; },
  precoDe(q, d) { const t = q === 'meu' && Neg.et('posto'); return Math.round(this.base(d || S.day) * (1 - (t ? t.d : Par.desc('posto'))) * 100) / 100; }, preco(d) { return this.precoDe(Neg.e('posto') ? 'meu' : 'npc', d); }, /* o seu posto vende mais barato para você */ real: v => 'R$\u00a0' + v.toFixed(2).replace('.', ','),
  // ---------- gastar ----------
  gasta(id, m, q) { const T = TANQ[id], v = S.veh[id]; if (!T || !v) return; const a = this.g(id); if (a <= 0) return; let b = a - m / T[1] - (q && T[2] ? q / T[2] : 0); if (b < 0) b = 0; v.g = b; if (P.veh !== id) return; if (a >= 0.15 && b < 0.15) { toast(id === 'heli' ? 'Combustível na reserva. Volte para abastecer.' : 'Combustível na reserva.'); Snd.play('erro'); } else if (a > 0 && !b) { toast(id === 'heli' ? 'Acabou o combustível. Pouse com calma.' : 'Acabou o combustível.'); Snd.play('erro'); buzz([30, 60, 30]); } },
  // ---------- o tanque da fazenda ----------
  cap() { let t = 0; for (const e of Sitio.DE) { const d = DECB[e[0]]; if (d && d.o.tq) t += d.o.tq; } return t; },
  perto(r) { for (const e of Sitio.DE) { const d = DECB[e[0]]; if (d && d.o.tq && dist(P.x, P.z, e[1], e[2]) < (r || 3.6)) return e; } return null; },
  noPosto: () => P.z < POSTOG.z0 || P.z > POSTOG.z1 ? '' : P.x > POSTOG.x0 && P.x < POSTOG.x1 ? 'npc' : Neg.e('posto') && Math.abs(P.x - NEG.posto.x + 2) < 6 ? 'meu' : '',
  // ---------- pagar: na hora, ou na conta do mês para quem é parceiro ----------
  naConta(v) { return Par.convenio() && !Mes.corte('comb') && (Mes.d().a.comb || 0) + v <= Math.max(2500, valeNv(18)); },
  paga(v, l, x, npc) { const meu = !npc && Neg.e('posto'); v = Math.max(1, Math.round(v)); if (this.naConta(v)) Mes.lanca('comb', v); else { if (!Mes.pode(v)) return false; cash(-v, 'combustivel', { w: meu ? Neg.nome('posto') : PAR.posto.nm, x: x || fmt(l) + ' litros' }); } if (!meu) { Par.d().p += l; Par.ve('posto'); } return true; },
  cabeNoBolso(p) { return this.naConta(p) ? 1e9 : Mes.livre(); },
  // põe até l litros no veículo pagando p por litro; devolve quantos entraram
  poe(id, l, p, x, npc) { const t = TANQ[id][0]; l = Math.min(l, this.cabe(id)); if (p) { if (!this.naConta(l * p)) l = Math.min(l, Mes.livre() / p); if (l < 0.5 || !this.paga(l * p, l, x, npc)) return 0; } const a = this.g(id); S.veh[id].g = Math.min(1, a + l / t); if (S.veh[id].g > 0.995) S.veh[id].g = 1; return l; },
  doTanque(id) { const c = this.d(), l = this.cap() ? Math.min(c.l, this.cabe(id)) : 0; /* tanque guardado não abastece */ if (l < 0.5) return 0; c.l -= l; const a = this.g(id); S.veh[id].g = Math.min(1, a + l / TANQ[id][0]); if (S.veh[id].g > 0.995) S.veh[id].g = 1; return l; },
  // ---------- botão principal, dirigindo ----------
  ctx() { const id = P.veh; if (!id || !this.usa(id)) return null; if (this.en) return { k: '' }; const g = this.g(id), A = { k: 'gas', t: 'Abastecer', ic: 'bomba' }; if (g < 0.985 && (this.noPosto() || (this.d().l > 0.5 && this.perto(id === 'carreta' || id === 'colheitadeira' ? 4.6 : 3.8)))) return A; return g < 0.004 ? A : null; },
  age() {
    const id = P.veh; if (!id || this.en) return; const a = this.g(id); let l = 0, de = ''; const q = this.noPosto(); if (q) { l = this.poe(id, 1e9, this.precoDe(q), '', q === 'npc'); de = 'posto'; if (!l) { toast('Sem saldo para abastecer agora.'); Snd.play('erro'); return; } } else if (this.d().l > 0.5 && this.perto(4.6)) { l = this.doTanque(id); de = 'tanque'; } else { this.folha(id); return; }
    this.enche(id, a, l);
  },
  enche(id, a, l) { cars[id].v = 0; this.en = { id, a, b: this.g(id), t: 0, d: clamp(l / TANQ[id][0] * 2.4, 0.7, 2.2), l, s: 0 }; Snd.play('agua'); buzz(10); },
  passo(dt) {
    if (Visita.on) return; if (this.sv !== S) { this.sv = S; this.en = null; const d = (x, z) => x > 62 && x < 84 && z > -5 && z < 13.4; if (!P.veh && d(P.x, P.z)) P.z = 13.6; for (const id in S.veh) { const v = S.veh[id]; if (v.x !== null && d(v.x, v.z) && id !== P.veh) { v.z = 14.4; placeCar(id); } } } // o posto saiu da estrada: quem ficou parado onde ele era sai de dentro do pasto
    const c = S.comb; if (c && c.v && S.day * 24 + S.time >= c.v[1]) { const l = c.v[0]; c.v = null; c.l = Math.min(Math.max(this.cap(), c.l), c.l + l); note({ app: 'garagem', t: 'Combustível entregue', x: `${fmt(l)} litros no tanque da fazenda`, f: () => this.abre() }); if (Phone.on && Phone.cur === 'garagem' && !Phone.wait) Phone.draw(); }
    if (this.dp !== S.day) { this.dp = S.day; this.placa(); }
    const e = this.en; if (!e) return; if (P.veh !== e.id) { this.en = null; return; } e.t += dt; e.s -= dt; if (e.s <= 0) { e.s = 0.34; Snd.play('agua'); } if (e.t >= e.d) { this.en = null; Snd.play('plim'); buzz([10, 30, 10]); toast(e.b > 0.985 ? `Tanque cheio: ${fmt(e.l)} litros` : `Entraram ${fmt(e.l)} litros`); saveLocal(); }
  },
  // quanto o ponteiro mostra agora (sobe aos poucos enquanto enche)
  mostra(id) { const e = this.en; return e && e.id === id ? lerp(e.a, e.b, Math.min(1, e.t / e.d)) : this.g(id); },
  // ---------- parou no meio do caminho ----------
  galao: 1.3,
  folha(id) {
    const v = VEH_BY[id], T = TANQ[id][0], p = this.preco() * this.galao, um = Math.min(this.cabe(id), Math.max(5, T * 0.25)), tudo = this.cabe(id), pode = x => this.naConta(x) || Mes.pode(x), em = !pode(um * p) && this.d().em !== S.day;
    sheet(`<div class="gfo"><div class="gfi"><img alt="" src="${icon('v:' + id + ':' + S.veh[id].pc)}">${this.medidor(this.g(id))}</div><div><h2>Sem combustível</h2><p>O Tião leva o galão até você. É mais caro que no posto da cidade.</p><div class="two">${em ? `<button class="btn go" data-s="em">Pegar 5 litros emprestados</button>` : `<button class="btn ${pode(tudo * p) ? '' : 'go'}" data-s="um" ${pode(um * p) ? '' : 'disabled'}>${fmt(um)} litros<small>${rs(um * p)}</small></button><button class="btn go" data-s="tudo" ${pode(tudo * p) ? '' : 'disabled'}>Encher<small>${rs(tudo * p)}</small></button>`}<button class="btn" data-s="x">Agora não</button></div></div></div>`, { c: 'gfs', f: k => { closeSheet(); if (k === 'x' || P.veh !== id) return; const a = this.g(id); if (k === 'em') { this.d().em = S.day; S.veh[id].g = Math.min(1, a + 5 / T); this.enche(id, a, 5); return; } const l = this.poe(id, k === 'um' ? um : 1e9, p, 'galão'); if (l) this.enche(id, a, l); } });
  },
  // ---------- quem trabalha sozinho ----------
  // a motorista abastece no posto; volta 0 se não deu para viajar
  viagem(id, m) { const T = TANQ[id]; if (!T || this.g(id) * T[1] > m + 40) return 1; if (this.poe(id, 1e9, this.preco()) || this.g(id) * T[1] > m) return 1; this.avisa(id, 'está sem combustível'); return 0; },
  // piloto automático: usa o tanque da fazenda; sem ele, a máquina para e avisa
  auto(id) { if (this.g(id) > 0.01) return 1; if (this.doTanque(id)) return 1; this.avisa(id, 'parou sem combustível'); return 0; },
  avisa(id, x) { if (this.av[id] === S.day) return; this.av[id] = S.day; note({ app: 'garagem', big: 1, t: VEH_BY[id].nm + ' ' + x, x: 'Toque para abastecer', f: () => this.abre() }); },
  // ---------- pedir combustível para a fazenda ----------
  falta() { const c = this.d(); return Math.max(0, Math.floor(this.cap() - c.l - (c.v ? c.v[0] : 0))); },
  pede(l, quem) { l = Math.min(l, this.falta()); if (l < 10) return false; const p = this.preco(); if (!this.naConta(l * p)) l = Math.min(l, Math.floor(Mes.livre() / p)); if (l < 10 || !this.paga(l * p, l, 'para a fazenda')) return false; const c = this.d(); c.v = [l + (c.v ? c.v[0] : 0), S.day * 24 + S.time + 1.5]; if (!quem) Snd.play('compra'); saveLocal(); return true; },
  abre() { openApp('garagem', { tab: 'comb', now: 1 }); },
  toca(id) {
    const [k, v] = id.split(':'); if (k === 'pede') { if (this.pede(+v)) phToast('Pedido feito! Chega logo'); else { Snd.play('erro'); phToast('Sem saldo para o pedido', 1); } } else if (k === 'tanque') { Phone.close(true); Obra.abre('vias'); setTimeout(() => { const b = mode === 'obra' && document.querySelector('#ob-l [data-o=deco][data-id=tanqueg]'); if (b) { b.click(); const c = document.querySelector('#ob-l [data-o=deco][data-id=tanqueg]'); if (c) c.scrollIntoView({ block: 'start' }); } }, 380); return; } else if (k === 'par') { Snd.play('ui'); Phone.go('patrocinios', { tab: 'par', now: 1 }); return; } else if (k === 'ir') { Phone.close(true); if (P.veh) { Way.on = { x: Neg.e('posto') ? NEG.posto.x - 2 : POSTOG.x, z: POSTOG.z, nm: 'Posto' }; toast('Siga a seta até o posto da cidade.'); } else goPlace(Neg.e('posto') ? 'neg_posto' : 'bomba'); return; }
    else if (k === 'enche') { const fz = this.d().l > 0.5 && this.cap() > 0 && (S.veh[v].x === null || S.veh[v].x < 46), l = fz ? this.doTanque(v) : this.poe(v, 1e9, this.preco() * this.galao, 'galão'); if (l) { Snd.play('agua'); buzz(10); phToast(`${fmt(l)} litros no tanque`); } else { Snd.play('erro'); phToast('Sem saldo para abastecer', 1); } } saveLocal(); Phone.draw();
  },
  medidor(g, m) { return `<i class="gmd ${g < 0.15 ? 'bx' : g < 0.4 ? 'md' : ''} ${m || ''}" role="img" aria-label="Tanque: ${Math.round(g * 100)}%"><u style="width:${Math.round(g * 100)}%"></u></i>`; },
  tela() {
    const c = this.d(), cap = this.cap(), p = this.preco(), o = this.preco(S.day - 1), df = Math.round((p / o - 1) * 100), f = this.falta(), L = VEHS.filter(v => S.veh[v.id] && this.usa(v.id)).sort((a, b) => this.g(a.id) - this.g(b.id)), nv = Par.nv('posto'), dn = Neg.et('posto'), Q = [...new Set([0.25, 0.5, 1].map(k => Math.max(10, Math.round(f * k / 10) * 10)).map(l => Math.min(l, f)))].filter(l => l >= 10);
    return `<div class="split eq"><div class="col"><div class="pgas"><div class="pgt"><i>${svg('bomba')}</i><div><b>${dn ? esc(Neg.nome('posto')) : PAR.posto.nm}</b><span>${dn ? `É seu: ${Math.round(dn.d * 100)}% mais barato` : nv ? `Parceria: ${PAR.posto.ds[nv - 1]}% mais barato` : 'No Bairro Novo, na cidade'}</span></div></div><strong>${this.real(p)}<small>o litro</small></strong><em class="${df > 0 ? 'up' : df < 0 ? 'dn' : ''}">${df > 0 ? `Subiu ${df}% hoje` : df < 0 ? `Caiu ${-df}% hoje` : 'Mesmo preço de ontem'}</em></div>
    <div class="dois2 ln"><button class="pr" data-a="cb" data-id="ir">Ir até lá</button><button class="pr alt" data-a="cb" data-id="par">${dn ? 'Meu posto' : 'Parceria'}</button></div>
    <p class="sec">Tanque da fazenda</p>${cap ? `<div class="card tqf"><div class="ln"><b>${fmt(c.l)} de ${fmt(cap)} litros</b></div>${this.medidor(c.l / cap, 'gr')}${c.v ? `<span class="act">${fmt(c.v[0])} litros a caminho, chegam às ${String(Math.floor(c.v[1] % 24)).padStart(2, '0')} h</span>` : ''}${Q.length ? `<div class="tqb">${Q.map(l => `<button data-a="cb" data-id="pede:${l}" ${this.cabeNoBolso(l * p) >= l * p ? '' : 'disabled'}><b>${fmt(l)} L</b><span>${rsk(l * p)}</span></button>`).join('')}</div>` : c.v ? '' : '<span class="act">Está cheio</span>'}</div>` : `<div class="card tqf"><p>Com um tanque na fazenda, você abastece em casa e as máquinas no automático não param.</p><button class="wide" data-a="cb" data-id="tanque">${svg('bomba')}Escolher um tanque</button></div>`}</div>
    <div class="col"><p class="sec">Seus veículos</p><div class="grp vgs">${L.map(v => { const g = this.g(v.id), l = this.cabe(v.id), fz = c.l > 0.5 && (S.veh[v.id].x === null || S.veh[v.id].x < 46), k = l * p * this.galao; return `<div class="row"><img alt="" src="${icon('v:' + v.id + ':' + S.veh[v.id].pc)}"><div class="tx"><b>${v.nm}</b>${this.medidor(g)}</div>${l < TANQ[v.id][0] * 0.03 ? '<span class="act">Cheio</span>' : `<button class="pr" data-a="cb" data-id="enche:${v.id}" ${fz || this.cabeNoBolso(p) >= Math.min(k, p) ? '' : 'disabled'}>${fz ? 'Encher' : rsk(k)}</button>`}</div>`; }).join('')}</div><p class="tip">${c.l > 0.5 ? 'O tanque da fazenda enche quem está em casa.' : 'Aqui o Tião leva o galão, 30% mais caro. No posto da cidade sai pelo preço normal.'}</p></div></div>`;
  },
  // ---------- o Posto Beira-Rio, no Bairro Novo ----------
  chao(dx) { this.dx = dx; flat(64.9 + dx, 4.5, 82.7 + dx, 13.6, 0.3, 0x97938b, 3); flat(65.05 + dx, 4.65, 82.55 + dx, 13.45, 0.25, 0xcfcbc2, 4); for (const x of [68.4, 72.4]) flat(x - 1.7 + dx, 10, x + 1.7 + dx, 12.3, 0.1, 0xe8e4da, 5); },
  poeLa(put0, dx) {
    const put = (n, x, ...r) => put0(n, x + dx, ...r);
    put('postog', 70.4, 7.6, 0, 1); for (const x of [68.4, 72.4]) put('bombag', x, 8.7, 0, 1, [0.5, 0.4]); for (const x of [67.5, 73.3]) addCol(x + dx, 7.6, 0.35, 0.35); put('lojag', 79, 6.4, 0, 1, [2.8, 1.6]); put('totemg', 64.4, 12.6, 0, 1, [0.9, 0.35]); put('v_faixa', 77, 12.6, Math.PI / 2, 0.8); for (const [x, z] of [[75.6, 8.9], [82.4, 8.9]]) put('vaso', x, z, 0, 1, 0.3); put('barril', 65.7, 6.2, 0, 1, 0.3); put('barril', 66.4, 5.7, 0, 1, 0.3);
    Bairro.luz.push([70.4 + dx, 10, 5.6, 2.2], [79 + dx, 9, 3.8, 1.7], [64.4 + dx, 13.4, 1.8, 1.2]);
  },
  // letreiros: o preço muda todo dia, e o nome muda quando o posto é seu
  placa() {
    if (!World.scene) return; const k = this.precoDe('npc').toFixed(2); if (this.gk === k) return; this.gk = k; if (this.sg) for (const m of this.sg) { scene.remove(m); m.geometry.dispose(); m.material.map.dispose(); m.material.dispose(); }
    const p = this.precoDe('npc').toFixed(2).replace('.', ','), nm = 'BEIRA-RIO', dx = this.dx || 0, a = signMesh(23, 26, (c, W, H) => { c.fillStyle = '#d8382e'; c.fillRect(0, 0, W, 10); pxGrid(c, ['....x....', '...xxx...', '..xxxxx..', '..xxxxx..', '...xxx...'], { x: '#ffffff' }, W / 2 - 5, 3); c.fillStyle = '#fffaf0'; c.fillRect(0, 10, W, H - 10); pxText(c, 'LITRO', W / 2, 17, '#7a4a2a', F5); pxText(c, p, W / 2, 24, '#c8322a', F5); }), b = signMesh(Math.min(80, pxW(nm, F5) + 8), 9, (c, W, H) => { c.fillStyle = '#e8483c'; c.fillRect(0, 0, W, H); pxText(c, nm, W / 2, 7, '#ffffff', F5); }), d = signMesh(pxW('CONVENIÊNCIA', F5) + 6, 9, (c, W, H) => { c.fillStyle = '#e8483c'; c.fillRect(0, 0, W, H); pxText(c, 'CONVENIÊNCIA', W / 2, 8, '#ffffff', F5); });
    a.position.set(64.4 + dx, 2.1, 12.84); b.position.set(70.4 + dx, 3.42, 9.42); d.position.set(79 + dx, 2.95, 8.22); this.sg = [a, b, d]; for (const m of this.sg) { scene.add(m); pinSign(m); }
  },
};
POI.push({ id: 'bomba', x: POSTOG.x, z: 11.4, r: 3, t: () => 'Posto', ic: 'bomba', on: () => !P.veh, f: () => Comb.abre() });
Ev.on('day', () => { if (Autom.on('tanque') && Comb.cap()) Comb.manut(); });
// o despachante confere o tanque de manhã e pede antes de acabar
Comb.manut = function () { const c = this.d(), cap = this.cap(); if (c.l + (c.v ? c.v[0] : 0) < cap * 0.35 && this.pede(this.falta(), 1)) note({ app: 'equipe', leve: 1, t: Autom.nome('despacha') + ' pediu combustível', x: 'O tanque da fazenda vai encher', f: () => this.abre() }); };
