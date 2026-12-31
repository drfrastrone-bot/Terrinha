'use strict';
// ============================================================
// capitulos.js — os capítulos vivos: a história de cada vizinho deixa de ser só conversa e vira cena.
// O caminho é sempre o mesmo: ganhar um coração, receber o convite com lugar e hora, viver a cena com as próprias mãos e ver o vale mudar.
// As cenas ficam em CAPH (caphist.js), os lugares em CENAR (capcena.js) e as marcas em memoria.js.
// Cada cena é uma função em sequência. Enquanto ela acontece o relógio do vale espera e nada é salvo; no fim tudo volta ao lugar.
// S.vz[id].cv = até que capítulo já foi convidado · S.vz[id].cd = dia do último capítulo vivido · S.cvd = dia do último convite
// ============================================================
const CAPH = {}, CENAR = {};
const CAPM = { // o que a mão faz: gesto, ferramenta, quantas vezes, tempo de cada uma, som, cor das faíscas e altura
  pega: { k: 'colhe', n: 1, d: 0.45, som: 'colhe' }, poe: { k: 'entrega', n: 1, d: 0.42, som: 'caixa' }, arruma: { k: 'mao', n: 1, d: 0.42, som: 'fita' }, abre: { k: 'usa', n: 1, d: 0.45, som: 'abrecx' }, aperta: { k: 'aperta', tool: 'chave', n: 1, d: 0.7, som: 'bate', cor: [0xffe27a, 0xffffff], y: 0.7 },
  martela: { k: 'usa', tool: 'martelo', n: 3, d: 0.32, som: 'martelo', cor: [0xd9a868, 0xffe9a8], y: 0.7 }, varre: { k: 'varre', tool: 'vassoura', n: 1, d: 0.8, som: 'pincel', cor: [0xd9b888, 0xc9a87c], y: 0.1 }, mexe: { k: 'aperta', tool: '', n: 1, d: 0.55, som: 'panela', cor: [0xfff3d6], y: 1.1 }, planta: { k: 'finca', n: 1, d: 0.42, som: 'planta', cor: [0x93d653], y: 0.15 },
  rega: { k: 'rega', tool: 'rega', n: 1, d: 0.5, som: 'agua', cor: [0x7cc8f5, 0xbfe8fb], y: 0.25 }, anota: { k: 'anota', tool: 'prancheta', n: 1, d: 0.7, som: 'tique' }, chama: { k: 'aceno', n: 1, d: 0.6, som: 'ui' }, fala: { k: 'conta', n: 1, d: 0.3, som: 'ui' }, ouve: { k: 'pensa', n: 1, d: 1.1, som: 'tique' },
};
// ---------- quem está em cena ----------
class Ator {
  constructor(id, o) { const G = GENTE[id]; this.id = id; this.p = new Person((o && o.l) || G.l, vestido(Object.assign({}, G.w, o && o.w))); this.p.vivo = 1; this.e = (o && o.esc) || G.esc || 1; if (this.e !== 1) this.p.g.scale.multiplyScalar(this.e); this.x = this.z = this.y = this.v = 0; this.ry = 0; this.olha = 'p'; Cap.g.add(this.p.g); }
  poe(x, z, ry, o) { o = o || {}; Object.assign(this, { x, z, ry: ry || 0, y: o.y || 0, sit: o.sit ? 1 : 0, v: 0, olha: o.olha === undefined ? (o.sit ? 0 : 'p') : o.olha }); this.p.ry = undefined; this.p.keep = o.tool ? 1 : 0; this.p.hold(o.tool || ''); this.p.g.visible = !o.fora; this.passo(0.001); return this; }
  // anda até um ponto desviando do que está no caminho; reto = 1 vai direto
  vai(x, z, ry, o) { o = o || {}; const c = o.reto ? [[x, z]] : Cap.rota(this.x, this.z, x, z), sp = o.v || 2.5; let j = 0; this.sit = 0; this.y = o.y || 0; const ol = this.olha; this.olha = 0; return Cap.faz(dt => { const q = c[j]; if (!q) { this.v = 0; if (ry !== undefined) this.ry = ry; else this.olha = ol; return true; } const dx = q[0] - this.x, dz = q[1] - this.z, d = Math.hypot(dx, dz), s = sp * dt; this.v = sp / 4.5; if (d <= s) { this.x = q[0]; this.z = q[1]; j++; } else { this.x += dx / d * s; this.z += dz / d * s; this.ry = Math.atan2(dx, dz); } return false; }); }
  faz(k, tool, d) { this.p.do(k, tool || '', d || 1); return this; }
  sente(h, s) { this.p.sente(h, s || 3); return this; }
  leva(n, alto) { this.p.leva(n ? typeof n === 'string' ? Gesto.peca(n) : n : null, alto); return this; }
  some() { this.p.g.visible = false; return this; }
  passo(dt) {
    const p = this.p; if (this.olha && !this.v && !this.sit) { const q = this.olha === 'p' ? [P.x - Cap.ox, P.z - Cap.oz] : typeof this.olha === 'string' ? Cap.A[this.olha] && [Cap.A[this.olha].x, Cap.A[this.olha].z] : this.olha; if (q) { const a = Math.atan2(q[0] - this.x, q[1] - this.z); this.ry = a + angTo(a, 0) * 0.38; } }
    p.sit = !!this.sit; p.g.position.set(this.x, this.y, this.z); p.gira(dt, this.ry); const d = Cap.dl, f = d && d.q === this.id && d.n < d.t.length; p.tip += ((f ? -0.3 + Math.sin(U.time.value * 13) * 0.06 : -0.24) - p.tip) * Math.min(1, dt * 14); if (this.act0) this.act0(dt); p.anim(dt, this.v);
  }
}
const Cap = {
  on: 0, id: '', n: 0, rev: 0, cap: null, cena: null, conj: null, g: null, ox: 0, oz: 0, L: [], vez: 0, A: {}, o: {}, pop: [], pts: [], K: [], ob: null, dl: null, ag: null, fc: null, livre: false, esc: undefined, fim: 0, some: 0, pl: null, nf: 0, np: 0, luz: null, r0: null, el: null, mk: null, senta: null, seco: 0, prog: null,
  // ---------- convite: quem tem capítulo novo para viver ----------
  pend(id) { const q = Viz.capitulo(id), L = CAPH[id]; return q && L ? L[S.vz[id].h] || null : null; },
  vale(id) { const q = this.pend(id); return q && S.vz[id].cd !== S.day ? q : null; }, // um capítulo de cada vizinho por dia
  aberto(q, h) { h = h === undefined ? S.time : h; return h >= q.h[0] && h < q.h[1]; },
  horas(q) { return `das ${hrs(q.h[0])} às ${hrs(q.h[1])}`; },
  // onde o vizinho espera durante a hora marcada
  lugar(id, h) { const q = this.vale(id); if (!q || S.vz[id].cv !== S.vz[id].h + 1 || !this.aberto(q, h) || !q.lug) return null; return typeof q.lug === 'function' ? q.lug() : q.lug; },
  ronda() { // um convite por dia, pelo celular. Quem nunca foi convidado e encontra o vizinho recebe o convite na conversa
    if (!S.made || S.mi < 4 || S.cvd === S.day || S.time < 6.5 || S.time > 20 || mode !== 'play' || sheetOn || Dentro.on || Visita.on || Feira.on) return; const esp = Object.keys(VIZ).some(id => { const v = S.vz && S.vz[id]; return v && v.h > 3 && v.cv === v.h + 1 && this.pend(id); }); /* do capítulo 5 em diante, uma história de cada vez */ for (const id in VIZ) { const q = this.vale(id), v = q && S.vz[id]; if (!q || v.cv === v.h + 1 || (esp && v.h > 3)) continue; v.cv = v.h + 1; S.cvd = S.day; message(id === 'neusa' ? 'banco' : id, `${q.conv} ${q.onde[0].toUpperCase() + q.onde.slice(1)}, ${this.horas(q)}. Se não der hoje, eu espero você outro dia.`); return; }
  },
  convite(id) { // conversa com quem tem um capítulo para viver
    const q = this.vale(id), v = S.vz[id], cap = VIZ[id].cap[v.h], ch = q.seca && S.rain > 0.12, ab = this.aberto(q), an = S.time < q.h[0] && S.time >= 5; v.cv = v.h + 1; let t = q.conv, b; if (ab && !ch) { b = 'Vamos!'; } else if (ab) { t += ' Só falta a chuva dar uma trégua.'; b = 'Esperar a chuva passar'; } else if (an) { b = `Esperar até as ${hrs(q.h[0])}`; } else t += ' Eu espero você amanhã.';
    Viz.mostra(Viz.painel(id, t, b ? `<button class="btn" data-s="outra">Agora não</button><button class="btn go" data-s="vai">${b}</button>` : `<button class="btn" data-s="outra">Conversar</button><button class="btn go" data-s="x">Combinado</button>`, `<div class="cvt"><b>Convite · Capítulo ${v.h + 1}</b><span>${svg('pin')}${esc(q.onde[0].toUpperCase() + q.onde.slice(1))}</span><span>${svg('relogio')}${this.horas(q)[0].toUpperCase() + this.horas(q).slice(1)}</span></div>`), k => { if (k === 'outra') { closeSheet(); Viz.fala(id, 1); } else if (k === 'vai') { closeSheet(); this.abre(id, v.h, 0); } });
  },
  impede() { // o que precisa terminar antes de entrar numa cena
    if (P.veh) return 'Saia do veículo primeiro.'; if (Visita.on) return 'Volte para a sua fazenda primeiro.'; if (Dentro.on === 'lavra') return 'Suba da lavra primeiro.'; if (this.on || Avo.on || Salao.on || Feira.on || Volta.on || Manha.on || Oficio.on || Oficio.mao || Carga.mao || Lenha.J || Pesca.st || Gesto.on || Vale.pas || Penalti.on || Zero.pondo) return 'Termine primeiro o que você está fazendo.'; return '';
  },
  // ---------- tempo: tudo que espera passa por aqui e some junto quando a cena acaba ----------
  faz(f) { return new Promise(r => this.L.push({ f, r })); }, espera(s) { return this.faz(dt => (s -= dt) <= 0); }, juntos: (...L) => Promise.all(L),
  // o relógio do vale anda de verdade, sem pular nada do que cresce ou fica pronto
  avanca(h) { let k = 0; while (S.time < h && S.time >= 5 && k++ < 2400) { tick(0.25); autoStep('trator', 0.25); autoStep('colheitadeira', 0.25); } },
  // ---------- começar ----------
  // cena que não é de vizinho (o prefeito, em prefeito.js, e as datas do ano, em anocenas.js) traz tudo com ela: cap: { t }, sub, icb, premia(c) e depois(). fica: 1 devolve o relógio do vale à hora de antes
  abre(id, n, rev) {
    if (mode !== 'play') return false; const e = this.impede(), cena = CAPH[id] && CAPH[id][n]; if (!cena) return false; if (e) { toast(e); Snd.play('erro'); return false; } stopAll(); if (Dentro.on) Dentro.larga(); this.monta();
    Object.assign(this, { on: 1, id, n, rev: rev ? 1 : 0, cap: cena.cap || VIZ[id].cap[n], cena, esc: undefined, fim: 0, pago: 0, ja: 0, sobe: 0, ob: null, dl: null, ag: null, livre: false, r0: null }); this.vez++; this.L = []; P.body.keep = 0; P.body.hold(''); P.body.leva(null); $('stage').classList.add('emcap', 'captr'); noteQ.length = 0; hideNote(); HUD.arrow(null); HUD.ak = undefined; if (guide) guide.visible = false; this.barra(); this.pilula(); this.inicia().catch(e => this.falhou(e)); return true;
  },
  async inicia() {
    const p = this.el.p, q = this.cena; p.innerHTML = ''; p.className = 'avp'; void p.offsetWidth; p.classList.add('on'); await this.espera(0.8); if (!this.rev) { this.avanca(q.h[0]); if (q.seca) { let k = 0; while (S.rain > 0.02 && k++ < 1200) tick(0.25); } } this.r0 = { t: S.time, r: S.rain, x: P.x, z: P.z, ry: P.ry, molha: U.molha.value, vento: U.wind.value, est: U.est.value.clone() }; this.h0 = this.rev || !this.aberto(q) ? q.hc || (q.h[0] + q.h[1]) / 2 : clamp(S.time, q.h[0], q.h[1] - 0.2); this.palco(); p.innerHTML = `<div><small>${q.sub ? esc(q.sub) : `${esc(VIZ[this.id].nm)} · Capítulo ${this.n + 1}`}</small><b>${esc(this.cap.t)}</b></div>`; Snd.play('meta'); await this.espera(2.4); p.classList.add('vai'); await this.espera(0.4); p.innerHTML = ''; p.classList.remove('on', 'vai'); await this.espera(0.65); await q.f(this); await this.fecho();
  },
  // monta o lugar e põe cada um no seu ponto. Também serve para quem pula: a cena volta ao começo, já no fim da conversa
  palco() {
    const q = this.cena, r = this.r0; this.desfaz(); if (q.zera) q.zera(); this.h = this.h0; S.rain = q.chuva || 0; U.molha.value = q.chuva ? 0.8 : 0; if (q.set) this.lugarSet(q.set); else { this.conj = { mundo: 1 }; [this.ox, this.oz] = typeof q.mundo === 'function' ? q.mundo() : q.mundo; this.esconde(); this.novoG(); } const p = q.p || [2, 3, 0], a = q.a; if (a) this.ator(this.id, a[0], a[1], a[2] || 0, a[3]); this.jog(p[0], p[1], p[2] === undefined ? Math.PI : p[2]); if (q.ini) q.ini(this); this.brilha(); this.fc = null; stepCam(0, true); if (!r) return;
  },
  novoG() { this.g = new THREE.Group(); this.g.position.set(this.ox, 0.02, this.oz); scene.add(this.g); },
  // troca o cenário no meio de uma cena (lembranças, mudança de lugar)
  // o: { est, geada, org: onde fica o ponto zero da cena dentro do lugar, area: até onde dá para andar, contado do ponto zero }
  lugarSet(nm, o) {
    const q = this.cena; o = o || (q && q.set === nm && q.org ? { org: q.org, area: q.area } : {}); this.conj = typeof nm === 'string' ? CENAR[nm] : nm; this.cv = o; const g = o.org || [0, 0]; this.org = g; this.ox = Dentro.X + g[0]; this.oz = g[1]; if (this.g && this.g.parent) this.g.parent.remove(this.g);
    Dentro.volta = [this.r0.x, this.r0.z]; Dentro.on = 'cap'; Dentro.def = Dentro.LUG.cap; Dentro.refaz(); this.g = Dentro.g; if (o.org) { this.g = new THREE.Group(); this.g.position.set(g[0], 0, g[1]); Dentro.g.add(this.g); } PX.who = null;
  },
  troca(nm, o) { const h = this.h; this.desfaz(); this.lugarSet(nm, o); this.h = h; this.brilha(); },
  vaiMundo(x, z) { this.desfaz(); this.conj = { mundo: 1 }; this.ox = x; this.oz = z; this.esconde(); this.novoG(); PX.who = P; this.brilha(); },
  brilha() { brilho(World.faz || []); },
  get h() { return S.time; }, set h(v) { S.time = v; },
  hora(h, s) { const a = S.time; if (!s) { S.time = h; return Promise.resolve(); } let t = 0; return this.faz(dt => { t = Math.min(1, t + dt / s); S.time = lerp(a, h, smooth(0, 1, t)); return t >= 1; }); },
  // tira de cena o que foi posto; o mundo continua como estava
  desfaz() {
    for (const k in this.A) { const a = this.A[k].p; if (a.g.parent) a.g.parent.remove(a.g); for (const h in a.hg) if (h) a.hg[h].dispose(); } this.A = {}; this.o = {}; this.pop = []; this.pts = []; this.senta = null; this.luz = null; for (const c of this.K) delCol(c); this.K = []; if (this.conj && this.conj.sai) this.conj.sai(this); this.pl = null; PX.fino(PX.vale()); if (Dentro.on === 'cap') { Dentro.on = ''; Dentro.limpa(); Dentro.def = null; } else if (this.g) { this.g.traverse(o => { if (o.userData.px) { o.geometry.dispose(); o.material.map.dispose(); o.material.dispose(); } }); scene.remove(this.g); } this.g = null; this.conj = null; P.body.leva(null); P.body.keep = 0; P.body.hold(''); P.body.sit = false; P.body.g.visible = true; P.body.g.position.y = 0;
  },
  // cena no próprio vale: gente de passagem, carros, cachorro e visitas saem da frente
  esconde() { if (this.fora) return; this.fora = { car: [], v: {} }; Passeio.some(); Viz.limpa(); for (const k in Memoria.o) Memoria.tira(k); for (const c of Tr.cars) if (c.g || c.c) (c.g || c.c.g).visible = false; if (Dog.m) { Dog.m.visible = false; if (Dog.sp) Dog.sp.visible = false; } const [a, b, c, d] = this.cena.area || [-14, -8, 14, 8]; for (const id in S.veh) { const v = S.veh[id], x = v.x - this.ox, z = v.z - this.oz; if (x > a - 4 && x < c + 4 && z > b - 4 && z < d + 4) { this.fora.v[id] = v.x; v.x += 900; if (cars[id]) cars[id].g.visible = false; } } },
  mostraTudo() { const f = this.fora; this.fora = null; if (!f) return; for (const id in f.v) { S.veh[id].x = f.v[id]; if (cars[id]) cars[id].g.visible = true; } for (const c of Tr.cars) if (c.g || c.c) (c.g || c.c.g).visible = true; if (Dog.ha()) Dog.m.visible = true; },
  // ---------- terminar ----------
  async fecho() { // a pergunta, o presente e a volta para o vale
    if (this.esc === undefined && this.cap.q) await this.escolha(); if (this.cena.adeus) await this.cena.adeus(this); this.fim = 1; if (!this.rev) { if (this.cena.premia) { this.cena.premia(this); this.pago = 1; } else this.premia(); await this.faz(() => !sheetOn); if (this.sobe) { this.ultimo = this.sobe; } } this.acaba(1);
  },
  premia() {
    const id = this.id, v = Viz.d(id), q = this.cap, i = this.esc || 0, h1 = S.time; Conversa.gravou(id, this.n, i); v.h = this.n + 1; v.cd = S.day; delete v.cv; if (v.c !== S.day) { v.c = S.day; stat('conversas', 1); } const L = Viz.premio(id, q), s = Viz.pontua(id, q.q[i][2]); this.sobe = s; this.pago = 1; S.time = this.r0.t; S.rain = this.r0.r; this.livreSalva = 1; const fv = this.fora ? this.fora.v : {}; for (const k in fv) S.veh[k].x = fv[k]; saveLocal(); saveCloud(true); for (const k in fv) S.veh[k].x += 900; this.livreSalva = 0; S.time = h1; S.rain = this.cena.chuva || 0; Snd.play('meta'); buzz([20, 40, 40]);
    sheet(`<div class="cfim"><div class="cfi" style="--c:${VIZ[id].c}"><img alt="" src="${icon('f:' + id + ':feliz')}"></div><small>${esc(VIZ[id].nm)} · Capítulo ${this.n + 1} de ${VIZ[id].cap.length}</small><h2>${esc(q.t)}</h2><div class="flp">${L.map(([a, t]) => `<span><i>${a}</i>${t}</span>`).join('')}</div>${this.cena.marca ? `<p class="cmar">${svg('pin')}<span>${esc(this.cena.marca)}</span></p>` : ''}<button class="btn go" data-s="x">Guardar com carinho</button></div>`, { c: 'capf', lock: 1 });
  },
  async acaba() { const v = ++this.vez, p = this.el.p; this.fim = 1; this.L = []; this.dl = this.ob = this.ag = null; this.livre = false; this.el.f.classList.remove('on'); this.el.t.classList.remove('on'); this.pilula(); if (!p.classList.contains('on')) { p.innerHTML = ''; p.className = 'avp'; void p.offsetWidth; p.classList.add('on'); await this.espera(0.8); if (v !== this.vez) return; } const id = this.id, s = this.pago && this.sobe, h = !this.rev && this.pago && !(this.cena && this.cena.fica) ? Math.min(23.5, S.time) : 0, rev = this.rev, dp = !rev && this.pago && this.cena && this.cena.depois; this.limpa(); if (h > S.time + 0.3 && h - S.time < 6) this.avanca(h); saveLocal(); saveCloud(true); if (s) Viz.sobeu(id, 1); else if (rev) toast('A lembrança continua guardada em Histórias.'); if (dp) setTimeout(dp, 420); },
  limpa() { // tudo volta a ser como era, mesmo no meio
    if (!this.on) return; const r = this.r0; this.on = 0; this.vez++; this.L = []; this.ob = this.dl = this.ag = this.fc = null; if (this.cena.sai) this.cena.sai(this); this.desfaz(); this.mostraTudo(); this.cena = null; if (r) { S.time = r.t; S.rain = r.r; U.molha.value = r.molha; U.wind.value = r.vento; P.x = r.x; P.z = r.z; P.ry = r.ry; P.body.g.position.set(P.x, 0, P.z); P.body.ry = undefined; } PX.who = P; this.lembranca(0); if (this.mk) this.mk.visible = false; HUD.arrow(null); HUD.ak = undefined; $('stage').classList.remove('emcap', 'captr'); const e = this.el; for (const k of ['f', 't', 'j', 's']) e[k].classList.remove('on'); setTimeout(() => { if (!this.on) e.p.classList.remove('on'); }, 90); Est.passo(0, true); this.brilha(); stepCam(0, true); mode = mode === 'fade' ? 'play' : mode;
  },
  pausa() { // Voltar, Esc ou o botão Sair
    if (mode !== 'play' || this.fim || !this.on || this.el.p.classList.contains('on')) return; Snd.play('ui'); const t = this.esc === undefined;
    sheet(`<div class="avs"><img alt="" src="${icon('f:' + this.id)}"><h2>${esc(this.cap.t)}</h2><p>${this.rev ? 'Esta história já é sua. Dá para viver de novo quando quiser.' : this.pago ? 'O que você conseguiu já é seu. Dá para sair sem perder nada.' : 'A cena espera. Se parar agora, nada se perde: o convite continua valendo.'}</p><button class="btn go" data-s="x">Continuar</button><div class="two">${this.rev || this.cena.sempulo ? '' : `<button class="btn" data-s="fim">Pular para o ${t ? 'fim' : 'presente'}</button>`}<button class="btn" data-s="sai">${this.rev ? 'Voltar para o vale' : 'Parar por hoje'}</button></div></div>`, { f: k => { closeSheet(); if (k === 'fim') this.praFim(); else if (k === 'sai') this.acaba(); } });
  },
  pula() { this.pausa(); },
  // se uma cena não abrir, a história continua na caixa de conversa: ninguém fica preso nem perde o capítulo
  falhou(e) { console.error(e); if (!this.on) return; const { id, n, rev, pago, cena } = this; this.limpa(); if (!rev && pago && cena && cena.depois) setTimeout(cena.depois, 120); /* o que já era da pessoa continua sendo */ if (!rev && !pago) setTimeout(() => { if (cena && cena.premia) { cena.premia(this); if (cena.depois) cena.depois(); saveLocal(); } else if (mode === 'play') Viz.historia(id, VIZ[id].cap[n], 0); }, 120); },
  async praFim() { try { await this.fimJa(); } catch (e) { this.falhou(e); } },
  async fimJa() { this.vez++; this.L = []; this.dl = this.ob = this.ag = null; this.livre = false; this.trava(); this.el.f.classList.remove('on'); this.el.t.classList.remove('on'); this.pilula(); if (this.esc === undefined) { const p = this.el.p; p.innerHTML = ''; p.className = 'avp'; void p.offsetWidth; p.classList.add('on'); await this.espera(0.8); this.lembranca(0); this.ja = 1; this.palco(); await this.espera(0.2); p.classList.remove('on'); await this.espera(0.45); } await this.fecho(); },
  // ---------- tela ----------
  monta() {
    if (this.el) return; const w = document.createElement('div'); w.id = 'cap'; w.innerHTML = `<div class="avt"></div><div class="avh"><div class="avn"><b></b><div><span></span><i></i></div></div><div class="avj"></div><button class="avx" type="button">${svg('x')}<span>Sair</span></button></div><div class="avf"><i class="avi"></i><div class="avc"><b></b><p></p><div class="ave"></div></div><em>${svg('dir')}</em></div><div class="avp"></div>`; $('stage').insertBefore(w, $('sheet')); const lm = document.createElement('div'); lm.className = 'avm'; $('game').after(lm); const q = c => w.querySelector(c); this.el = { w, s: lm, t: q('.avt'), n: q('.avn'), j: q('.avj'), x: q('.avx'), f: q('.avf'), p: q('.avp') };
    const vai = e => { this.dz = Avo.pronta.call(this); e.preventDefault(); Snd.init(); this.segue(); }; this.el.t.addEventListener('pointerdown', vai); this.el.f.addEventListener('pointerdown', e => { if (e.target.closest('[data-i]')) this.dz = Avo.pronta.call(this); else vai(e); }); this.el.f.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b && (this.dz || !e.detail)) { Snd.init(); this.segue(+b.dataset.i); } }); this.el.x.addEventListener('click', () => { Snd.init(); this.pausa(); });
  },
  barra() { const e = this.el.n, V = VIZ[this.id] || GENTE[this.id]; e.style.setProperty('--c', V.c); e.querySelector('b').innerHTML = svg(this.cena.icb || 'amor'); e.querySelector('i').style.display = this.cena.cap ? 'none' : ''; e.querySelector('span').textContent = this.cap.t; if (!this.cena.cap) e.querySelector('i').innerHTML = V.cap.map((_, i) => `<u class="${i <= this.n ? 'on' : ''}"></u>`).join(''); },
  pilula() { const o = this.ob, e = this.el.j; e.classList.remove('feito'); e.classList.toggle('on', !!o); if (o) e.innerHTML = `${svg(o.ic)}<span>${esc(o.t)}</span>${o.tot > 1 && !o.um ? `<b>${o.c}/${o.tot}</b>` : ''}`; },
  trava() { this.livre = false; $('stage').classList.add('captr'); }, solta() { this.livre = true; $('stage').classList.remove('captr'); },
  lembranca(v) { if (this.el) this.el.s.classList.toggle('on', !!v); }, // tom de fotografia antiga
  // ---------- conversa: escreve aos poucos; toque, Enter ou espaço para seguir ----------
  fala(q, t, op, hu) {
    this.trava(); stopAll(); const e = this.el, a = this.A[q], V = VIZ[q], h = this.hum = hu === undefined || hu === null ? Rosto.humor(t) : hu; e.f.className = 'avf on cpf' + (q ? '' : ' narra'); e.f.style.setProperty('--c', V ? V.c : (GENTE[q] && GENTE[q].c) || '#b98a54'); e.t.classList.add('on'); Avo.retrato.call(this, q ? icon('f:' + (this.cena && this.cena.tj && this.cena.tj[q] || q) + ':' + h) : ''); e.f.querySelector('.avc b').textContent = q ? V ? V.nm : GENTE[q].nm : ''; e.f.querySelector('.ave').innerHTML = (op || []).map((o, i) => `<button class="btn ${i ? '' : 'go'}" data-i="${i}" type="button">${esc(o)}</button>`).join('');
    if (a) { const p = a.p; p.fala(Math.min(3, t.length * 0.03)); p.sente(h, 6); if (p.act <= 0 && !a.sit && !p.pr && !p.keep) p.do({ surpresa: 'susto', triste: 'triste', pensa: 'pensa' }[h] || 'conta', '', Math.min(3, Math.max(1, t.length * 0.022))); if (!this.fcm) { const x = P.x - this.ox, z = P.z - this.oz; this.fc = Math.hypot(x - a.x, z - a.z) < 9 ? { x: (x + a.x) / 2, z: (z + a.z) / 2 } : { x: a.x, z: a.z }; } if (!this.senta) P.olha = q; Snd.play('fala'); } this.dirige(q, h);
    return new Promise(r => { this.dl = { q, t, n: 0, op, r, s: 0, i: 0, voz: !!q }; this.escreve(); });
  },
  l(i) { return this.fala(this.id, this.cap.l[i], null, Rosto.cena(this.id, this.n, i)); }, // a fala original do capítulo, com a expressão dela
  async diz(...L) { let r = 0; for (const [q, t, h] of L) r = await this.fala(q, t, null, h); return r; },
  conta(t) { return this.fala('', t); },
  async escolha() { const C = this.cap, u = C.l.length - 1, i = await this.fala(this.id, C.l[u], C.q.map(o => o[0]), Rosto.cena(this.id, this.n, u)); this.esc = i; await this.fala(this.id, C.q[i][1], null, Rosto.cena(this.id, this.n, i, 1)); return i; },
  escreve() { const d = this.dl, n = Math.floor(d.n), p = this.el.f.querySelector('p'), k = n >= d.t.length; if (d.voz && !k && n && performance.now() - (d.vz || 0) > 82 && /[\wà-ú]/i.test(d.t[n - 1])) { d.vz = performance.now(); Som.fala(d.q, d.t.charCodeAt(n - 1), this.hum); } p.innerHTML = esc(d.t.slice(0, n)) + (k ? '' : `<s>${esc(d.t.slice(n))}</s>`); if (k !== this.el.f.classList.contains('ok') || !d.n) { this.el.f.classList.toggle('ok', k); this.fb = this.el.f.offsetHeight / Math.max(1, $('stage').clientHeight); } },
  segue(i) { const d = this.dl; if (!d || mode !== 'play') return; if (d.n < d.t.length) { d.n = d.t.length; d.s = 0; this.escreve(); return; } if (d.s < 0.12 || (d.op && i === undefined)) return; this.dl = null; this.some = 3; Snd.play('ui'); buzz(5); d.r(i || 0); },
  // tela escura com um título; f troca o cenário por baixo
  escuro(f, html, s) { return Tarja.cartao.call(this, f, html ? `<em>${esc(html)}</em>` : '', s || (html ? 1.7 : 0.3)); },
  balao(id, t) { const a = this.A[id]; if (a) say(() => this.A[id] === a ? [a.x + this.ox, a.z + this.oz] : null, t); },
  // ---------- tarefas: pontos no chão e um botão só ----------
  // pts: { x, z, t: nome no botão, a: CAPM.algo ou nome, n: quantas vezes, bate(k), fim(p), on() } · o: { tool, solto: ordem livre, um: escolher só um, auto: segue sozinho }
  tarefa(t, ic, pts, o) { return new Promise(r => { o = o || {}; this.fc = null; this.plano(null); this.np = this.nf = 0; pts = pts.map(p => Object.assign({ hx: 0.3, hz: 0.3 }, p, { k: 0 })); this.ob = Object.assign({ t, ic, c: 0, tot: pts.reduce((a, p) => a + (p.n || 1), 0), r }, o); this.pts = pts; for (const p of pts) this.trilha(p); if (o.tool !== undefined) { P.body.keep = o.tool ? 1 : 0; P.body.hold(o.tool); } this.pilula(); this.solta(); if (!o.um) { const b = this.prox(); if (b && this.d(b) > 0.6) this.anda(b); } }); },
  d(p) { const dx = Math.max(0, Math.abs(P.x - this.ox - p.x) - p.hx), dz = Math.max(0, Math.abs(P.z - this.oz - p.z) - p.hz); return Math.hypot(dx, dz); },
  prox() { let b = null, bd = 1e9; for (const p of this.pts) { if (p.on && !p.on()) continue; const d = this.d(p); if (d < bd) { bd = d; b = p; } } return b; },
  perto() { let b = null, bd = 9; for (const p of this.pts) { if (p.on && !p.on()) continue; const d = this.d(p), al = p.r || 0.75, fr = Math.cos(angTo(P.ry, Math.atan2(p.x + this.ox - P.x, p.z + this.oz - P.z))), k = d - fr * 0.2; if (d < al && k < bd) { bd = k; b = p; } } return b; },
  ctx() { if (!this.livre || this.ag || !this.ob) return { k: '' }; const p = this.perto(); if (p) return { k: 'poi', o: { f: () => this.age(p) }, t: p.t || 'Fazer', ic: p.ic || this.ob.ic }; if (P.path) return { k: '' }; const b = this.prox(); return b ? { k: 'poi', o: { f: () => this.anda(b) }, t: 'Ir até lá', ic: 'bota' } : { k: '' }; },
  encara(p) { P.ry = Math.atan2((p.ox === undefined ? p.x : p.ox) + this.ox - P.x, (p.oz === undefined ? p.z : p.oz) + this.oz - P.z); },
  // procura o caminho até a beirada do ponto; se tem móvel na frente, aceita parar um pouco mais longe
  trilha(p) { const tx = clamp(P.x - this.ox, p.x - p.hx, p.x + p.hx) + this.ox, tz = clamp(P.z - this.oz, p.z - p.hz, p.z + p.hz) + this.oz; for (const r of [0.5, 0.75, 1.05, 1.4, 1.8]) { const c = caminhoPe(P.x, P.z, tx, tz, r), e = c && (c.length ? c[c.length - 1] : [P.x, P.z]); if (c && Math.hypot(e[0] - tx, e[1] - tz) < r + 0.2) { p.r = Math.max(p.r || 0.75, r + 0.2); return c; } } return null; },
  anda(p, f) { if (this.d(p) < (p.r || 0.75) - 0.15) { this.encara(p); if (f) f(); return; } const c = this.trilha(p); if (!c) return; stopAll(); P.path = c; P.goal = { f: () => { this.encara(p); if (f) f(); }, near: () => this.d(p) < p.r }; },
  toca(x, z, at) { if (!this.livre || this.ag) return; let b = null, bd = 0.5; for (const p of this.pts) { if (p.on && !p.on()) continue; for (const h of [0, 0.5, 1]) { const q = at(h * (p.alt || 1.1)), dx = Math.max(0, Math.abs(q[0] - this.ox - p.x) - p.hx), dz = Math.max(0, Math.abs(q[1] - this.oz - p.z) - p.hz), d = Math.hypot(dx, dz); if (d < bd) { bd = d; b = p; } } } if (b) { this.anda(b, () => this.age(b)); return; } const [a, c, e, f] = this.area(); goTo(clamp(x, this.ox + a + 0.3, this.ox + e - 0.3), clamp(z, this.oz + c + 0.4, this.oz + f - 0.3), 0.3); },
  area() { const q = this.conj; return q && !q.mundo ? (this.cv && this.cv.org ? this.cv.area || [-this.org[0], -this.org[1], Dentro.W - this.org[0], Dentro.D - this.org[1]] : [0, 0, Dentro.W, Dentro.D]) : (this.cena && this.cena.area) || [-12, -7, 12, 7]; },
  age(p) { if (this.ag || !this.ob || this.pts.indexOf(p) < 0) return; stopAll(); this.encara(p); const a = typeof p.a === 'string' ? CAPM[p.a] : p.a; this.ag = { p, a: a || CAPM.arruma, k: 0, t: 0 }; },
  passoAge(dt) {
    const g = this.ag; if (g && g.ef && (g.h -= dt) <= 0) { g.ef(); g.ef = 0; } if (!g || (g.t -= dt) > 0) return; const a = g.a, p = g.p; if (g.k < a.n) { g.k++; g.t = a.d; const tl = a.tool === undefined ? '' : a.tool; P.body.do(a.k, tl || (P.body.keep ? this.ob.tool : ''), a.d); g.h = a.d * 0.36; g.ef = () => { if (a.som) Snd.play(a.som); if (a.cor && !p.limpo) spark((p.ox === undefined ? p.x : p.ox) + this.ox, p.y || a.y || 0.3, (p.oz === undefined ? p.z : p.oz) + this.oz + (p.dz || 0), p.cor || a.cor, 6, { s: 1.4, up: 2.2, r: 0.07, l: 0.55, w: 0.7 }); buzz(6); }; return; }
    this.ag = null; this.feito(p);
  },
  feito(p) {
    const o = this.ob; if (!o || this.pts.indexOf(p) < 0) return; p.k++; o.c++; if (p.bate) p.bate(p.k, p); const j = this.el.j; if (p.k >= (p.n || 1)) { this.pts.splice(this.pts.indexOf(p), 1); if (p.fim) p.fim(p); } this.pilula(); j.classList.remove('bate'); void j.offsetWidth; j.classList.add('bate'); if (o.cada) o.cada(o.c, p);
    if (o.um || !this.pts.length) { this.ob = null; this.pts = []; this.trava(); stopAll(); if (o.tool) { P.body.keep = 0; if (P.body.act <= 0) P.body.hold(''); } Tarja.feito(j); clearTimeout(this.pf); this.pf = setTimeout(() => this.pilula(), 1300); o.r(p); return; }
    if (this.pts.indexOf(p) >= 0) { if (o.auto) this.age(p); return; } if (inp.m > 0.14 || o.solto) return; const b = this.prox(); if (b) this.anda(b, o.auto ? () => this.age(b) : null);
  },
  // ---------- gente e coisas ----------
  ator(id, x, z, ry, o) { const a = this.A[id] || (this.A[id] = new Ator(id, o)); return a.poe(x, z, ry, o); },
  sai(id) { const a = this.A[id]; if (a) { this.g.remove(a.p.g); delete this.A[id]; } },
  rota(ax, az, bx, bz) { const X = this.ox, Z = this.oz, c = Dentro.on === 'cap' ? Dentro.caminho(ax + X, az + Z, bx + X, bz + Z, 0.3) : findPath(ax + X, az + Z, bx + X, bz + Z, 0.3); const L = (c || []).map(q => [q[0] - X, q[1] - Z]); L.push([bx, bz]); return L; },
  jog(x, z, ry) { stopAll(); P.x = x + this.ox; P.z = z + this.oz; P.olha = 0; if (ry !== undefined) P.ry = ry; P.body.ry = undefined; this.senta = null; P.body.sit = false; P.body.g.position.set(P.x, 0, P.z); P.body.g.rotation.y = P.ry; },
  vai(x, z, ry) { stopAll(); this.senta = null; let c = caminhoPe(P.x, P.z, x + this.ox, z + this.oz, 0.14); if (!c && (c = caminhoPe(P.x, P.z, x + this.ox, z + this.oz, 0.36))) c = c.concat([[x + this.ox, z + this.oz]]); /* no vale, o mapa anda de meio em meio metro */ let t = 0; P.olha = 0; P.path = c && c.length ? c : null; return this.faz(dt => { t += dt; if (P.path && t < 6) return false; P.path = null; if (ry !== undefined) P.ry = ry; return true; }); },
  sentar(x, z, y, ry) { stopAll(); this.senta = { x, z, y: y || 0, ry: ry || 0 }; }, levanta(x, z) { this.senta = null; P.body.sit = false; if (x !== undefined) this.jog(x, z); },
  leva(n, alto) { P.body.leva(n ? typeof n === 'string' ? Gesto.peca(n) : n : null, alto); },
  // põe uma peça: o = { ry, s: tamanho, y: altura, pula: 1, bate: [meia largura, meia fundura] }
  poe(k, n, x, z, o) { o = o || {}; this.tira(k); const m = typeof n === 'string' ? mesh(geo(n), MAT.std, !o.leve) : n; m.position.set(x, o.y || 0, z); m.rotation.y = o.ry || 0; m.scale.setScalar(o.s || 1); this.g.add(m); const q = this.o[k] = { m, x, z, s: o.s || 1 }; if (o.bate) q.c = this.bate(x, z, o.bate[0], o.bate[1]); if (o.pula) this.pula1(k); return m; },
  tira(k) { const q = this.o[k]; if (!q) return; if (q.m.parent) q.m.parent.remove(q.m); if (q.c) this.desbate(q.c); delete this.o[k]; }, tem(k) { return !!this.o[k]; }, pega(k) { return this.o[k] && this.o[k].m; },
  muda(k, n) { const q = this.o[k]; if (!q) return; q.m.geometry = geo(n); this.pula1(k); }, pula1(k) { const q = this.o[k]; if (q) this.pop.push({ m: q.m, t: 1, s: q.s }); },
  bate(x, z, a, b) { if (Dentro.on === 'cap') { Dentro.gr = null; return Dentro.bate(x + this.org[0], z + this.org[1], a, b); } const c = addCol(x + this.ox, z + this.oz, a, b); this.K.push(c); return c; },
  desbate(c) { if (Dentro.on === 'cap') { const i = Dentro.col.indexOf(c); if (i >= 0) Dentro.col.splice(i, 1); Dentro.gr = null; } else { const i = this.K.indexOf(c); if (i >= 0) { this.K.splice(i, 1); delCol(c); } } },
  // leva uma peça de um ponto a outro, com um arco: k = nome ou malha
  move(k, x, z, y, s, arco) { const m = typeof k === 'string' ? this.pega(k) : k; if (!m) return Promise.resolve(); const a = m.position.clone(); let t = 0; return this.faz(dt => { t = Math.min(1, t + dt / (s || 0.5)); const u = smooth(0, 1, t); m.position.set(lerp(a.x, x, u), lerp(a.y, y || 0, u) + Math.sin(u * Math.PI) * (arco === undefined ? 0.5 : arco), lerp(a.z, z, u)); return t >= 1; }); },
  planta(k, nm, x, z, v) { const q = PX.snap(new THREE.Vector3(x + this.ox, 0, z + this.oz)), m = new THREE.Mesh(this.sg(nm, v), Spr.mat); m.castShadow = false; return this.poe(k, m, q.x - this.ox, q.z - this.oz, { y: 0 }); },
  sg(nm, v) { const c = this.sc || (this.sc = {}); return c[nm] || (c[nm] = tplGeo(spr(nm, v === undefined ? 0.6 : v))); },
  faisca(x, y, z, cor, n, o) { spark(x + this.ox, y, z + this.oz, cor || [0xffe27a, 0xffffff], n || 8, Object.assign({ s: 1.2, up: 1.8, r: 0.06, l: 0.7 }, o)); },
  som(n) { Snd.play(n); },
  foco(x, z) { this.fcm = x === undefined ? 0 : 1; this.fc = x === undefined ? null : { x, z }; if (this.pl && this.pl.m) this.plano(null); },
  // ---------- direção: aberto é a cena de sempre. 'dois' chega mais perto de quem conversa, devagar. 'perto' é um corte: enche a tela com um rosto, uma mão, o fogo ----------
  PLANO: { dois: 0.74, meio: 0.57, perto: 0.41 }, PEDE: { triste: 1, amor: 1, surpresa: 1, susto: 1, calma: 1 },
  plano(n, x, z, m) { const a = this.pl, p = n ? { n, x, z, m: m || 0 } : null; if (!a && !p) return; const fe = q => !!q && (q.n === 'perto' || q.n === 'meio'), corta = fe(a) !== fe(p) || (fe(p) && (a.n !== p.n || a.x !== x || a.z !== z)); this.pl = p; if (corta) { this.lente(); if (this.g && this.on) this.cam(0, true); } },
  lente() { const c = this.conj; if (!c) return; if (c.mundo) PX.fino(this.pl && this.pl.n === 'perto' && PX.cabe(this.PLANO.perto) ? 2 : PX.vale()); }, // no vale, o desenho fino só entra no plano fechado, que mostra pouco chão
  corta(q, z, n) { if (typeof q === 'string') { const a = this.A[q], e = q === 'p'; this.plano('perto', e ? P.x - this.ox : a.x, (e ? P.z - this.oz : a.z) - 0.35, 1); } else this.plano(n || 'perto', q, z, 1); }, // c.corta('nando'), c.corta(x, z) ou c.corta(x, z, 'meio'), que mostra umas três pessoas. Fica até c.longe(), c.foco() ou a próxima tarefa
  longe() { this.plano(null); },
  dirige(q, h) { // escolhe o plano de cada fala
    const a = this.A[q]; if (this.pl && this.pl.m) return; if (!a || this.cena.solta) { this.plano(null); return; } const cara = Math.cos(a.ry || 0) > 0.1; // de costas não vale um plano fechado
    const x = P.x - this.ox, z = P.z - this.oz, d = Math.hypot(x - a.x, z - a.z), k = this.nf = (this.nf || 0) + 1; if (this.PEDE[h] && cara && k - (this.np || -9) > 2) { this.np = k; this.plano('perto', a.x, a.z - 0.35); } else if (this.fcm) this.plano(null); else if (d < 4.6) this.plano('dois', (x + a.x) / 2, (z + a.z) / 2); else this.plano('dois', a.x, a.z);
  },
  // ---------- a cada quadro ----------
  passo(dt) {
    if (guide) guide.visible = false; const pl = mode === 'play'; if (pl) for (const q of [...this.L]) { if (!this.on) return; if (this.L.includes(q) && q.f(dt)) { const i = this.L.indexOf(q); if (i >= 0) this.L.splice(i, 1); q.r(); } } if (!this.on || !this.g) { if (!pl || !this.g) P.body.anim(dt, 0); return; }
    if (pl) {
      if (!this.livre || this.ag) { inp.m = 0; if (!this.livre) inp.act = false; } if (this.senta) { const s = this.senta, b = P.body; b.sit = true; b.g.position.set(s.x + this.ox, s.y, s.z + this.oz); b.gira(dt, s.ry); b.anim(dt, 0); P.x = s.x + this.ox; P.z = s.z + this.oz; P.ry = s.ry; } else {
        P.body.sit = false; const a = P.olha && this.A[P.olha]; if (a && !P.path) { const r = Math.atan2(a.x + this.ox - P.x, a.z + this.oz - P.z); P.ry += angTo(P.ry, r + angTo(r, 0) * 0.38) * Math.min(1, dt * 9); if (this.livre) P.olha = 0; } stepPlayer(dt); const [x0, z0, x1, z1] = this.area(); P.x = clamp(P.x, this.ox + x0, this.ox + x1); P.z = clamp(P.z, this.oz + z0, this.oz + z1);
      } this.passoAge(dt);
    } else P.body.anim(dt, 0);
    for (const k in this.A) this.A[k].passo(dt); for (let i = this.pop.length - 1; i >= 0; i--) { const q = this.pop[i]; q.t = Math.max(0, q.t - dt * 2.6); const u = 1 - q.t, b = Math.sin(u * 9) * 0.16 * q.t; q.m.scale.set(q.s * (1 + b * 0.5), q.s * (smooth(0, 0.45, u) + b), q.s * (1 + b * 0.5)); if (!q.t) { q.m.scale.setScalar(q.s); this.pop.splice(i, 1); } }
    if (this.conj.passo) this.conj.passo(this, dt); if (this.cena.passo) this.cena.passo(this, dt); if (this.conj.mundo) { Cidade.noite(); stepLife(dt); Est.passo(dt); } else { if (Talk.who) stepTalk(dt); if (this.conj.ceu) this.estacao(); } const d = this.dl; if (d) { if (d.n < d.t.length) { d.n = Math.min(d.t.length, d.n + dt * 46); this.escreve(); } else d.s += dt; } else if (this.some > 0 && --this.some === 0) { this.el.f.classList.remove('on'); this.el.t.classList.remove('on'); if (this.fc && !this.fcm) this.fc = null; if (this.pl && !this.pl.m) this.plano(null); } this.seta();
  },
  estacao() { const e = this.cv && this.cv.est; if (e === undefined) U.est.value.copy(this.r0.est); else U.est.value.set(e === 0 ? 0.5 : 0, e === 1 ? 1 : 0, e === 2 ? 1 : 0, e === 3 ? 1 : 0); U.nevoa.value = 0; },
  seta() { // a seta fica em cima do ponto mais perto que falta
    if (!this.mk) { this.mk = novaSeta(); scene.add(this.mk); } const b = this.livre && !this.ag && this.ob && mode === 'play' ? this.prox() : null; this.mk.visible = !!b; if (!b) return; PX.snap(this.mk.position.set((b.ox === undefined ? b.x : b.ox) + this.ox + 0.5 / PX.ppu, b.mk || 1.9, (b.oz === undefined ? b.z : b.oz) + this.oz)); this.mk.position.y += Math.round(Math.sin(simT * 5) * 2) / PX.ppu / PX.cos;
  },
  cam(dt, snap) {
    const c = this.conj || {}, pl = this.pl, f = pl || this.fc, o = c.mundo || !this.cv || !this.cv.org ? null : this.org, [x0, z0, x1, z1] = o ? [-o[0], -o[1], Dentro.W - o[0], Dentro.D - o[1]] : this.area(), px = P.x - this.ox, pz = P.z - this.oz; const w1 = PX.dw / PX.b0 / PX.ppu, h1 = PX.dh / PX.b0 / PX.ppu; const zb = (this.cena && this.cena.z) || c.z || (c.ceu || c.mundo ? 0.92 : clamp(Math.max((x1 - x0 + 2.4) / w1, ((z1 - z0) * PX.sin + 4.2) / h1), 0.6, 1)); PX.zoom(pl ? Math.min(zb, this.PLANO[pl.n]) : zb, dt, snap); const m = PX.wide() / 2, H = gHalf(); let x = f ? f.x : px, z = f ? f.z : pz; const mg = c.ceu || c.mundo ? 4 : 1; x = x1 - x0 + mg * 2 <= m * 2 ? (x0 + x1) / 2 : clamp(x, x0 + m - mg, x1 - m + mg); const pn = this.dl ? H * clamp(this.fb || 0.3, 0.2, 0.62) - 0.5 : 0; if (this.cena && this.cena.alto && !this.fcm) z -= pl && pl.n === 'perto' ? Math.min(0.5, this.cena.alto) : pl ? this.cena.alto * 0.8 : this.cena.alto; /* mostra mais do que está atrás: um prédio que se inaugura */ if (c.ceu || c.mundo) { const t = z0 + H - 4 - (this.cena && this.cena.alto || 0); z = clamp(z - 0.6, t, Math.max(t, z1 - H + 3)); } else { const D = z1; z = clamp(z - 0.9, Math.min(1.5, D / 2 - 0.9), Math.max(D / 2 - 0.9, D - H + 1.4)); } z += pn; if (this.cena && this.cena.desce) z += this.cena.desce(H); /* janela aberta embaixo: a gente sobe na tela */ lookX = lookZ = 0; Rumo.vai(x + this.ox, z + this.oz, 4.2, dt, snap); camLift = 0; PX.look(camX, 0, camZ);
  },
  // ---------- histórias já vividas: ver de novo quando quiser ----------
  total() { let n = 0; for (const id in VIZ) n += Math.min(CAPH[id] ? CAPH[id].length : 0, (S.vz && S.vz[id] && S.vz[id].h) || 0); return n; }, quantas() { let n = 0; for (const id in VIZ) n += CAPH[id] ? CAPH[id].length : 0; return n; },
  get ceu() { return !!(this.on && this.conj && this.conj.ceu); }, // lugar montado, mas ao ar livre
  tema() { return (this.cena && this.cena.tema) || (this.conj && !this.conj.ceu && !this.conj.mundo ? 'casa' : Som.qual()); },
  cartao() { const n = this.total(), q = Object.keys(VIZ).filter(id => this.vale(id)).length; return `<button class="row hcart" data-a="caps"><i class="ig" style="background:#c24a6c">${svg('livro')}</i><div class="tx"><b>Histórias do vale</b><span>${n ? `${n} de ${this.quantas()} vividas` : 'Cada coração abre uma cena'}${q ? ` · ${q} ${q > 1 ? 'convites' : 'convite'}` : ''}</span></div>${svg('dir')}</button>`; },
  // o que falta para a próxima história chegar
  quando(id, c) { return Viz.cor(id) < c.c ? `Com ${c.c} ${c.c > 1 ? 'corações' : 'coração'}` : c.lv && S.lv < c.lv ? `No nível ${c.lv}` : c.se && !c.se() ? c.sx : 'Amanhã, em outro convite'; },
  tela() { // álbum: as cenas de cada vizinho
    return `<p class="tip">${this.total() ? 'Toque em uma cena para viver de novo. O dia espera por você.' : 'Converse, leve presentes e ajude os vizinhos. A cada coração, chega um convite.'}</p>` + Object.keys(VIZ).map(id => { const v = (S.vz && S.vz[id]) || { h: 0 }, V = VIZ[id]; return `<div class="hviz" style="--c:${V.c}"><div class="hvn"><i><img alt="" src="${iconPx('u:' + id, 30)}"></i><b>${V.nm}</b><small>${Math.min(V.cap.length, v.h)} de ${V.cap.length}</small></div><div class="hcs">${V.cap.map((c, i) => { const q = CAPH[id] && CAPH[id][i], viu = i < v.h, cv = i === v.h && this.pend(id), tx = (a, b) => `<div><b>${a}</b><small>${b}</small></div>`, n = V.cap.length - i - 1; return viu ? `<button class="hc" data-a="caprev" data-id="${id}:${i}">${img('m:' + q.ic)}${tx(esc(c.t), 'Viver de novo')}</button>` : cv ? `<button class="hc cv" data-a="vizvai" data-id="${id}">${img('m:' + q.ic)}${tx(esc(c.t), `${esc(q.onde[0].toUpperCase() + q.onde.slice(1))}, ${this.horas(q)}`)}</button>` : i === v.h ? `<div class="hc no"><i>${svg('cadeado')}</i>${tx(`Capítulo ${i + 1}`, `${this.quando(id, c)}${n ? `. Depois, mais ${n}` : ''}`)}</div>` : i === v.h + 1 && this.pend(id) ? `<div class="hc no"><i>${svg('cadeado')}</i>${tx(n ? `Mais ${n + 1} capítulos` : `Capítulo ${i + 1}`, 'Depois deste convite')}</div>` : ''; }).join('')}</div></div>`; }).join('') + (S.rv && S.rv.n ? `<div class="hviz" style="--c:#d9713a"><div class="hvn"><i>${svg('musica')}</i><b>Noites no vale</b></div><div class="hcs"><button class="hc" data-a="caprev" data-id="rodav:0">${img('m:rd_viola')}<div><b>A roda de viola</b><small>Viver de novo</small></div></button></div></div>` : '');
  },
  revive(id, n) { const e = this.impede(); if (e) { phToast(e); return; } Phone.close(true); setTimeout(() => { if (mode === 'play') this.abre(id, n, 1); }, 60); },
};
const hrs = h => { const a = Math.floor(h), m = Math.round((h - a) * 60); return `${a} h${m ? ' ' + String(m).padStart(2, '0') : ''}`; };
Dentro.LUG.cap = { get ceu() { return Cap.conj && Cap.conj.ceu; }, monta: D => Cap.conj.monta(Cap, D), sai: () => Cap.limpa(), livre: () => null, trava: () => !Cap.livre || !!Cap.ag };
// teclado: a cena fica com as teclas antes do resto do jogo
addEventListener('keydown', e => {
  if (!Cap.on || mode !== 'play' || e.target.tagName === 'INPUT') return; const c = e.code, para = () => { e.preventDefault(); e.stopImmediatePropagation(); }; if (c === 'Escape') { para(); if (!e.repeat) Cap.pausa(); return; } const d = Cap.dl;
  if (d) { if (c === 'Enter' || c === 'Space' || c === 'KeyE') { para(); if (!e.repeat) { Snd.init(); if (d.op && d.n >= d.t.length) Cap.segue(d.i); else Cap.segue(); } } else if (d.op && /^Arrow|^Key[WASD]$|^Tab$/.test(c)) { para(); Cap.foca(/Left|Up|KeyA|KeyW/.test(c) ? -1 : 1); } else if (/^Digit[1-4]$/.test(c) && d.op && d.n >= d.t.length && +c[5] <= d.op.length) { para(); Cap.segue(+c[5] - 1); } else if (!e.metaKey && !e.ctrlKey) para(); return; }
  if (['KeyP', 'Tab', 'KeyF', 'KeyM', 'KeyC', 'KeyQ', 'KeyB'].includes(c)) para(); else if (c === 'Enter') { para(); if (!e.repeat && Cap.livre && Ctx.k) doAction(true); }
}, true);
Cap.foca = function (p) { const d = this.dl, B = this.el.f.querySelectorAll('[data-i]'); d.i = (d.i + p + B.length) % B.length; B.forEach((b, i) => b.classList.toggle('go', i === d.i)); };
