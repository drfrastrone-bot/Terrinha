'use strict';
// ============================================================
// automatico.js — a fazenda trabalha sozinha: cada tarefa tem uma pessoa e uma chave de ligar e desligar
// S.au = { ped: 0, ... } guarda só o que foi mudado; sem nada, vale o padrão de cada tarefa
// ============================================================
IC.auto = icPx(['.....xx.....', '..x..xx..x..', '.xxx.xx.xxx.', '..xxxxxxxx..', '...xxxxxx...', 'xxxxx..xxxxx', 'xxxxx..xxxxx', '...xxxxxx...', '..xxxxxxxx..', '.xxx.xx.xxx.', '..x..xx..x..', '.....xx.....']);
// k: chave · s: quem faz · t: tarefa · x: explicação · z: vem desligada
const AUT = [
  ['Entregas', [{ k: 'ped', s: 'despacha', t: 'Aceitar pedidos', x: 'Assim que você tem tudo do pedido, aceita e chama o caminhão.' }, { k: 'carga', s: 'carregador', t: 'Carregar o caminhão', x: 'Espera no posto e leva as caixas quando ele chega.' }, { k: 'cx', s: 'despacha', t: 'Receber encomendas', x: 'Abre as caixas que chegam na porteira e guarda tudo.' }, { k: 'tanque', s: 'despacha', t: 'Pedir combustível', x: 'Confere o tanque da fazenda toda manhã e pede antes de acabar.' }]],
  ['Lavoura e animais', [{ k: 'colhe', s: 'peao', t: 'Colher', x: 'Colhe o que estiver maduro.' }, { k: 'planta', s: 'planta', t: 'Plantar e regar', x: 'Planta com a semente escolhida e rega.' }, { k: 'semente', s: 'planta', t: 'Plantar o que os pedidos pedem', x: 'Troca a semente sozinha quando falta algo para um pedido.', z: 1 }, { k: 'bicho', s: 'tratador', t: 'Recolher dos animais', x: 'Leva ovos, leite e lã para o celeiro.' }, { k: 'racao', s: 'tratador', t: 'Fazer a ração', x: 'Quando o cocho esvazia, prepara mais com a colheita que está sobrando.', z: 1 }]],
  ['Vendas e marcas', [{ k: 'cidade', s: 'motorista', t: 'Vender na cidade', x: 'Leva parte do estoque a cada 2 horas.' }, { k: 'sobra', s: 'gerente', t: 'Vender a sobra', x: 'Quando o celeiro quase enche, vende o que não faz falta.' }, { k: 'foto', s: 'midia', t: 'Publicar no Prosa', x: 'Uma foto por dia para atrair seguidores.' }, { k: 'marca', s: 'midia', t: 'Assinar com as marcas', x: 'Assina e renova sempre que há um outdoor livre.' }]],
  ['Dia a dia', [{ k: 'premio', s: 'gerente', t: 'Receber os prêmios', x: 'Pega conquistas e o baú do dia por você.' }]],
];
const AUTB = {}; for (const [, L] of AUT) for (const a of L) AUTB[a.k] = a;
const Autom = {
  t: 0, tp: 0, tc: 0, tr: 0, sem: null, st: 0,
  // ligada e com alguém contratado para fazer
  liga: k => !!(S && (S.au && S.au[k] !== undefined ? S.au[k] : !AUTB[k].z)), tem: k => staffN(AUTB[k].s) > 0 || (k === 'carga' && temPat('empilha')), on(k) { return this.liga(k) && this.tem(k); },
  muda(k) { S.au = S.au || {}; S.au[k] = this.liga(k) ? 0 : 1; if (S.au[k] === (AUTB[k].z ? 0 : 1)) delete S.au[k]; this.sem = null; saveLocal(); },
  n() { let a = 0; for (const k in AUTB) if (this.on(k)) a++; return a; },
  nome: id => crewOf(id, 0).nm,
  dia: () => S.time > 5.5 && S.time < 21, trabalha: () => S.time > 5.8 && S.time < 21.2,
  // semente que falta para os pedidos do mural; p = terreno
  semente(p) {
    if (!this.on('semente')) return null; const t = performance.now(); if (this.sem && t - this.st < 1500) return this.sem[0]; this.st = t; let b = null, bf = 0; const pl = {}; for (let i = 0; i < TILES; i++) if (crop[i] >= 0) { const id = CROPS[crop[i]].id; pl[id] = (pl[id] || 0) + 1; }
    const L = S.contracts.filter(c => !c.cx).sort((a, c) => a.days - c.days), T = {}; for (const c of L) for (const k in c.need) if (CROP[k] && S.lv >= CROP[k].lv && Est.planta(CROP[k])) { T[k] = (T[k] || 0) + c.need[k]; const f = T[k] - qty(k) - (pl[k] || 0); if (f > 0 && !b) { b = k; bf = f; } } this.sem = [bf > 0 ? b : null]; return this.sem[0];
  },
  // ---------- quem trabalha parado em um lugar ----------
  gente(s, n, c, dt) {
    const key = s.id + ':' + n, noite = !(S.time > 5.5 && S.time < 21.2); if (s.id === 'carregador') {
      if (this.liga('carga') && Patio.trabalha(c, n, dt)) { Rancho.acorda(c); return; } if (noite && Rancho.on()) { this.levanta(c); if (Rancho.descansa(c, key, dt)) return; } Rancho.acorda(c); this.espera(c, n, dt); return;
    }
    if (noite && Rancho.on() && Rancho.descansa(c, key, dt)) return; Rancho.acorda(c);
    if (s.id === 'despacha') { const [x, z] = POSTO.mesa, D0 = Sitio.dir('posto'), pf = Sitio.pt('posto', 1.05, -0.18); if (dist(c.x, c.z, x, z) > 0.16) { const d = dist(c.x, c.z, x, z); if (d < 1.2) { const v = Math.min(d, 2 * dt); c.x += (x - c.x) / d * v; c.z += (z - c.z) / d * v; c.ry = Math.atan2(x - c.x, z - c.z); c.v = 2; } else crewGo(c, pf[0], pf[1], dt, 0.4), d < 1.6 && !c.v && (c.x += (x - c.x) * dt * 2, c.z += (z - c.z) * dt * 2, c.v = 2); } else { c.v = 0; const p = dist(P.x, P.z, x, z) < 4 && !P.veh; c.ry += angTo(c.ry, D0 + (p ? clamp(angTo(D0, Math.atan2(P.x - x, P.z - z)), -1, 1) : 0)) * Math.min(1, dt * 6); if ((c.oi = (c.oi || 0) - dt) < 0 && p) { c.oi = 14; c.b.do('aceno', '', 1.1); } } return; }
    // gerente: passa pelos cantos da fazenda conferindo tudo
    const V = [Sitio.pt('celeiro', 1.6, 4.4), Sitio.pt('casa', 2.4, 5), Sitio.pt('posto', 0.2, 1.6), Sitio.pt('garagem', -6, 3), Sitio.pt('banca', 3, 1.9), LOC.pasto.fora]; if (c.vi === undefined) c.vi = 0; const q = V[c.vi % V.length];
    if (dist(c.x, c.z, q[0], q[1]) > 0.9 && (c.tv = (c.tv || 0) + dt) < 26) crewGo(c, q[0], q[1], dt * 0.62, 0.6); else { c.es = (c.es || 9) - dt; if (!c.ok1) { c.ok1 = 1; c.b.do('mao', '', 0.8); } if (c.es <= 0) { c.vi++; c.es = 7 + Math.random() * 6; c.tv = 0; c.ok1 = 0; c.pt = null; } }
  },
  // o banco do posto: sentados até o caminhão apontar na estrada
  espera(c, n, dt) { const [x, z] = POSTO.lug[n % 3], [fx, fz] = POSTO.frente[n % 3], D0 = Sitio.dir('posto'); if (c.po) { c.ry = D0; c.v = 0; return; } const d = dist(c.x, c.z, fx, fz); if (d < 0.35) { c.po = 1; c.x = x; c.z = z; c.y = 0.46; c.ry = D0; c.v = 0; c.b.sit = true; c.pt = null; } else crewGo(c, fx, fz, dt, 0.2); },
  levanta(c) { if (!c.po) return; c.po = 0; c.b.sit = false; c.y = 0; c.x += Math.sin(Sitio.dir('posto')) * 0.62; c.z += Math.cos(Sitio.dir('posto')) * 0.62; },
  // ---------- o que cada um resolve ----------
  passo(dt) {
    if (!S.made || Visita.on || mode === 'title') return; this.t -= dt; if (this.t > 0) return; this.t = 1; const p = this.trabalha();
    if (p && this.on('ped') && (this.tp -= 1) <= 0) this.pedido(); if (p && this.on('cx') && (this.tc -= 1) <= 0) this.caixa(); if (this.on('marca') && S.time > 7) this.marca(); if (p && this.on('sobra') && stockN() >= barnCap() * 0.9 && (this.ts = (this.ts || 0) - 1) <= 0) this.sobra(); if (p && this.on('premio') && (this.tr -= 1) <= 0) this.premio();
  },
  avisa(id, t, x, app, f) { note({ app: app || 'auto', leve: 1, t: this.nome(id) + ' ' + t, x, f }); },
  pedido() { // um por vez, e só quando há vaga: quem vence antes vai primeiro, depois quem paga mais
    this.tp = 3; let vaga = 0; for (let i = 0; i < Patio.vagas(); i++) if (!Carga.B[i]) vaga++; if (vaga <= Carga.L().filter(c => c.cx.b === undefined).length) return; const L = S.contracts.filter(c => contractOk(c)).sort((a, b) => (a.days <= 1 ? 0 : 1) - (b.days <= 1 ? 0 : 1) || b.pay - a.pay), c = L[0]; if (!c) return; if (this.pe !== c.id) { this.pe = c.id; this.tp = 5; return; }
    this.pe = null; if (!Carga.chama(c.id, 1)) return; this.tp = 9; stat('autoped', 1); const o = Crew['despacha:0']; if (o && !o.dentro) o.b.do('aceno', '', 1.3); this.avisa('despacha', 'chamou o caminhão', 'Pedido de ' + CLI[c.cl].nm, 'contratos'); if (Phone.on && Phone.cur === 'contratos') Phone.draw();
  },
  caixa() { // abre as caixas da porteira; celular novo fica para você, porque a troca é na sua mão
    this.tc = 4; const e = S.enc.find(q => q.st === 2 && !q.ab && q.k !== 'cel'); if (!e || (dist(P.x, P.z, e.x, e.z) < 1.8 && !P.veh)) return; if (this.ce !== e.id) { this.ce = e.id; this.tc = 5; return; } this.ce = null; const q = Entrega.m[e.id]; if (q) { scene.remove(q.m); delete Entrega.m[e.id]; } S.enc.splice(S.enc.indexOf(e), 1); const nm = Entrega.nome(e);
    spark(e.x, 0.5, e.z, [0xd9a866, 0xf2d9a4, 0xffe27a], 18, { s: 2, up: 2.6, r: 0.08, l: 0.8, w: 0.4 }); recebe(e.k, e.i, e); if (e.k === 'animal') Entrega.solta(e); Ev.emit('buy', { kind: e.k, id: e.i }); this.avisa('despacha', 'recebeu: ' + nm, { mov: 'Guardado na sua casa.', papel: 'Guardado na sua casa.', deco: 'Guardado para você colocar onde quiser.', wear: 'Está no seu guarda-roupa.', animal: 'Já está no curral.', veh: 'Está na porteira.' }[e.k] || 'Já está funcionando.', 'entregas'); saveLocal();
  },
  marca() { const s = SPONS.filter(q => sponState(q.id).ok).sort((a, b) => b.day - a.day)[0]; if (!s || !sign(s.id)) return; this.avisa('midia', 'fechou com ' + s.nm, rs(s.day) + ' por dia, durante 6 dias.', 'patrocinios'); saveLocal(); },
  sobra() { this.ts = 20; let t = 0, n = 0; Conta.mudo++; for (const k of Object.keys(S.stock).sort((a, b) => price(a) - price(b))) { if (stockN() < barnCap() * 0.6) break; const f = FACT.find(q => q.in === k && S.fact[q.id] && S.fact[q.id].on), q = Math.max(0, sobra(k) - (f ? f.n * 8 : 0)); if (q > 0) { const v = sellApp(k, q); if (v) { t += v; n += q; } } } Conta.mudo--; if (t) { Conta.avisa(t, 'Pix recebido', 'Central de Compras', 1); this.avisa('gerente', 'vendeu a sobra', `${fmt(n)} produtos por ${rs(t)}`, 'mercado'); saveLocal(); } },
  premio() { this.tr = 12; let t = 0, n = 0; for (let i = 0; i < 12; i++) { const q = Premios.lista().find(z => !z.sai); if (!q) break; const v = q.f(); if (!v) break; t += v; n++; } if (n) { HUD.bt = 0; this.avisa('gerente', 'recebeu seus prêmios', `${n > 1 ? n + ' prêmios' : 'Um prêmio'}: ${rs(t)}`, 'metas'); saveLocal(); } },
  // ---------- tela ----------
  tela() {
    const L = Object.keys(AUTB), n = this.n(); return `<div class="auh"><i>${svg('auto')}</i><div><b>${n ? `${n} de ${L.length} tarefas no automático` : 'Nada no automático ainda'}</b><span>${n ? 'Desligue a chave quando quiser fazer você mesmo.' : 'Contrate alguém e a tarefa anda sozinha.'}</span><div class="bar"><i style="width:${n / L.length * 100}%"></i></div></div></div>` + AUT.map(([g, A]) => `<p class="sec">${g}</p><div class="aul">${A.map(a => {
      const s = STAFF_BY[a.s], tem = this.tem(a.k), on = this.on(a.k), zl = Zero.trava('staff', s.id), vg = staffVagas(s.id), lk = !vg || !!zl, sv = s.needV && !staffMax(s.id) && !lk; return `<div class="aur ${on ? 'on' : ''} ${lk && !tem ? 'lk' : ''}"><div class="fa">${img('p:' + s.id + ':0')}</div><div class="tx"><b>${a.t}</b><span>${a.x}</span></div>${tem ? `<button class="sw ${on ? 'on' : ''}" data-a="aut" data-id="${a.k}" role="switch" aria-checked="${on}" aria-label="${a.t}"><i></i></button>` : lk ? `<span class="lock">${svg('cad')}${vg ? zl : 'Nível ' + staffLv(s.id)}</span>` : sv ? `<span class="lock">${svg('carro')}Picape</span>` : `<button class="pr" data-a="hire" data-id="${s.id}" aria-label="Contratar ${s.job}">Contratar<small>${rsk(s.w)} por dia</small></button>`}</div>`; }).join('')}</div>`).join('');
  },
};
// ---------- onde abre: na mesma parede do mural ----------
Phone.apps.auto = { nm: 'Automático', ic: 'auto', g: gr('#5fc27a', '#2f8a5a') }; LUGAR.auto = { p: 'mural', t: 'Posto de entregas', v: 'Vá até o mural, no posto de entregas.', a: 'Mural' }; APPQ.auto = () => APPQ.equipe();
const abasPosto = k => `<div class="tabs ti">${[['contratos', 'Pedidos'], ['equipe', 'Equipe'], ['auto', 'Automático']].filter(q => q[0] === k || APPQ[q[0]]()).map(([id, n]) => `<button class="${id === k ? 'on' : ''}" data-a="app" data-id="${id}">${svg(id)}${n}</button>`).join('')}</div>`;
Phone.V.auto = () => abasPosto('auto') + Autom.tela();
