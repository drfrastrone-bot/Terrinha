'use strict';
// ============================================================
// chegada.js — quem é contratado vem de ônibus: desce no ponto com a mala, entra pela porteira, se apresenta, guarda a mala e começa a trabalhar (3.46)
//   Quem é dispensado se despede, busca a mala e vai embora no ônibus. Vale para todas as funções, também para quem trabalha dentro de casa ou na estrada
//   Quem está junto da porteira pode dar oi. Quem não estiver não perde nada: a pessoa espera um pouquinho e segue
// Chegada olha para S.staff e percebe sozinha quem entrou e quem saiu: contratar pelo celular, pelo rancho ou no jogo a dois dá no mesmo
// Nada daqui vai para o salvamento: longe da fazenda, dentro de um lugar ou com o jogo fechado, a pessoa já está trabalhando
// Função nova na equipe: uma linha em FALACH (a apresentação e o primeiro dia de trabalho) e, se ela não fica na roça, um lugar em lugar()
// ============================================================
const FALACH = {
  peao: ['Trouxe o chapéu e muita vontade de colher.', 'Essa roça está pedindo cesto. Deixa comigo!'], planta: ['Onde tem terra, eu ponho semente.', 'Terra boa! Dá para sentir no dedo.'], tratador: ['Os bichos gostam de mim. As galinhas, nem tanto.', 'Bom dia, bicharada! O café agora é comigo.'],
  motorista: ['Buraco de estrada eu conheço pelo nome.', 'Chave, mapa e café. Pode carregar!'], midia: ['Já tirei três fotos, só da porteira.', 'Que luz bonita! O Prosa vai gostar.'], carregador: ['Caixa pesada é comigo. Caixa leve também.', 'É aqui o pátio? Cabe caixa à beça!'],
  despacha: ['Pedido atrasado me tira o sono.', 'Prancheta na mão. Pode mandar os pedidos!'], gerente: ['Já fiz três planilhas no caminho.', 'Celeiro em ordem, conta em dia. Vamos lá!'], lenha: ['Trouxe as minhas próprias luvas.', 'Primeiro a gente olha a árvore. Depois, o machado.'],
  serra: ['Tábua torta me dá coceira.', 'Serra afiada, tábua reta. É assim que eu gosto.'], muda: ['Paciência eu tenho. Árvore pede.', 'Cada cova, uma árvore. Começo por esta.'],
};
const FALACO = ['Que lugar lindo! Vou guardar a mala e já começo.', 'Que recepção boa! Já gostei daqui.', 'Prazer! Conte comigo para o que precisar.'], FALACN = ['Falaram muito bem desta fazenda.', 'Trouxe marmita e muita disposição.', 'Vim no primeiro ônibus, para começar hoje mesmo.'], FALACT = ['Foi bom trabalhar aqui. Se precisar, é só chamar!', 'Levo saudade e um saco de milho. Até um dia!', 'Cuide bem da roça! Eu volto para visitar.'];
GESTO.mala = () => ({ aL: 0.04, zL: -0.16 }); // o braço da mala vai parado; o outro balança com o passo
[[0x9a4a2a, 0xc06a3c, 0xf0c46a], [0x2f6f7a, 0x4a96a2, 0xf3e2c4], [0x6a4a8a, 0x9270b4, 0xf0c46a]].forEach((c, i) => model('ch_mala' + i, g => { g.b(0.17, 0.36, 0.5, 0, -0.42, 0, [c[0], c[1]], { r: 0.035 }); for (const z of [-0.14, 0.14]) g.b(0.18, 0.37, 0.055, 0, -0.42, z, c[2], { r: 0 }); g.b(0.05, 0.05, 0.18, 0, -0.05, 0, 0x5b2d14, { r: 0 }); }));
const Chegada = {
  S: null, len: '', vis: new Set(), fila: [], indo: [], V: null, t: 0, q: 0, PORTA: 1.7, // PORTA: quanto a porta fica à frente do meio do ônibus
  FORA: new Set(['motorista', 'midia']), // trabalham fora de vista
  chaves() { const L = []; for (const s of STAFF) for (let n = 0, k = staffN(s.id); n < k && n < s.max; n++) L.push(s.id + ':' + n); return L; },
  nome(k) { const [id, n] = k.split(':'); return crewOf(id, +n).nm; },
  // dá para ver a porteira daqui a pouco? Se não dá, tudo acontece na hora
  pode() { return mode !== 'title' && !Dentro.on && !Cap.on && !Avo.on && !Visita.on && P.x < 46 && dist(P.x, P.z, LOC.porteira.x, LOC.porteira.z) < 64; },
  // quem entrou e quem saiu desde a última olhada
  olha() {
    if (!S || Visita.on || Duo.socio()) { this.S = null; return; } if (this.S !== S) { this.acaba(); this.S = S; this.len = S.staff.join(); this.vis = new Set(this.chaves()); return; } const j = S.staff.join(); if (this.len === j) return;
    this.len = j; const K = new Set(this.chaves()), ve = this.pode(); for (const k of K) if (!this.vis.has(k)) { const i = this.indo.findIndex(m => m.k === k); if (i >= 0) this.fica(this.indo.splice(i, 1)[0]); else if (ve) this.fila.push({ k }); } for (const k of this.vis) if (!K.has(k)) this.sai(k, ve); this.vis = K;
  },
  vem(k) { return this.fila.some(m => m.k === k) || !!this.V && this.V.ch.some(m => m.k === k && !m.fim); }, // ainda não chegou: a equipe espera por ela
  sai(k, ve) {
    const i = this.fila.findIndex(m => m.k === k); if (i >= 0) { this.fila.splice(i, 1); return; } { const m = this.V && this.V.ch.find(m => m.k === k && !m.fim); if (m) { m.sai = 1; return; } } if (!ve) return;
    const c = Crew[k]; if (c) { if (c.j) Turma.livra(c); Rancho.acorda(c); delete Crew[k]; const p = c.b; p.act = 0; p.hold(''); if (p.leva) p.leva(null); p.g.visible = true; this.indo.push({ k, p, x: c.x, z: c.z, ry: c.ry || 0, v: 0, vis: 1 }); } else { const m = { k }; this.cria(m); [m.x, m.z] = this.lugar(m); this.poe(m); this.indo.push(m); }
  },
  fica(m) { const id = m.k.split(':')[0]; this.mala(m, 0); if (this.FORA.has(id)) this.some(m); else Crew[m.k] = { k: id, b: m.p, ry: m.ry, cd: 0.3, v: 0, t: null, x: m.x, z: m.z }; }, // já está na roça
  // ---------- gente e mala ----------
  cria(m) { const [id, n] = m.k.split(':'), w = crewOf(id, +n).look; m.p = Object.assign(new Person(w, w), { vivo: 1 }); for (const q of [m.p.lL, m.p.lR, m.p.aL, m.p.aR]) q.castShadow = false; m.x = m.z = m.ry = m.v = 0; },
  poe(m) { m.vis = 1; m.v = 0; m.p.ry = m.ry; scene.add(m.p.g); Frota.pe(m, 0); }, some(m) { m.vis = 0; if (m.p) { this.mala(m, 0); scene.remove(m.p.g); } },
  mala(m, on) { if (!on) { if (m.ml) { m.ml.parent && m.ml.parent.remove(m.ml); m.ml = null; } if (m.p.actK === 'mala') m.p.act = 0; return; } if (!m.ml) { const h = m.k.length + m.k.charCodeAt(0) + +m.k.slice(-1); m.ml = mesh(geo('ch_mala' + h % 3), MAT.std); m.ml.position.set(-0.02, -0.3, 0.02); m.p.aL.add(m.ml); } m.p.do('mala', '', 999); },
  fala(m, t) { if (dist(P.x, P.z, m.x, m.z) < 20 && !sheetOn) say(() => m.vis ? [m.x, m.z] : null, t); },
  ponto() { return Zero.tem('ponto') && LOC.ponto && Math.abs(LOC.ponto.x - LOC.porteira.x) < 40 ? LOC.ponto.x - 0.4 : LOC.porteira.x + 2.5; }, // a porta do ônibus para em frente ao ponto. Sem ponto, ao lado da porteira
  // ---------- lugares: tudo pergunta onde a pessoa pôs a porteira, o rancho e o resto ----------
  frente(q, p) { const s = Sitio.perto(q[0], q[1]); return [s[0], s[1], p[0], p[1]]; },
  guarda() { return Zero.tem('rancho') ? this.frente(Sitio.pt('rancho', 0, 2.4), Sitio.pt('rancho', 0, 0)) : Zero.tem('casa') ? this.frente(Sitio.pt('casa', 1.2, 3.6), Sitio.pt('casa', 0.6, 0)) : this.frente(Sitio.pt('celeiro', 1.2, 4.4), Sitio.pt('celeiro', 1.2, 0)); },
  lugar(m) {
    const [id, n] = m.k.split(':'), d = +n * 0.9; if (id === 'motorista' && Zero.tem('garagem')) { const q = Portao.meio(), g = Sitio.pt('garagem', 0, 0); return this.frente(q, g); } if (this.FORA.has(id)) return this.frente(Sitio.pt('casa', 0, 2.6), Sitio.pt('casa', 0, 0));
    if ((id === 'carregador' || id === 'despacha') && Zero.tem('posto')) return this.frente(Sitio.pt('posto', 1.4 + d, 1.6), Sitio.pt('posto', 0, 0)); if (Turma.R[id] && Lenhador.tem('lenhador')) return this.frente(Lenhador.pt(-1.86 + d * 0.6, 1.4), Lenhador.pt(0, 0)); if (id === 'tratador') { const [x, z] = LOC.pasto.dentro; return this.frente([x + d, z], [x, z - 2]); }
    if (id === 'gerente') return this.frente(Sitio.pt('celeiro', 0.4, 4.6), Sitio.pt('celeiro', 0, 0)); const i = S.plots.findIndex((p, i) => p && i % 2 === (id === 'peao' ? 0 : 1)), r = i < 0 ? 0 : i; return this.frente([tileX(r * 48) - 1.1, tileZ(r * 48) + d], [tileX(r * 48 + 9), tileZ(r * 48 + 9)]);
  },
  // ---------- o ônibus ----------
  freio(T) { let tv = 9; const lim = (x, z) => { const a = T.x - x; if (a > 0 && a < 8 && Math.abs(z - T.z) < 1.35) tv = Math.min(tv, Math.max(0, (a - 4.4) * 2)); }; if (P.veh !== 'heli') lim(P.x, P.z); for (const id in S.veh) if (id !== P.veh && !S.veh[id].gd) lim(S.veh[id].x, S.veh[id].z); for (const q of Tr.cars) if (q !== T && q.dir === -1) lim(q.x + (q.tam || 0), q.z); return tv; },
  bota(V) { const T = V.T, f = pista(-1); T.z = f(T.x); T.v = V.v; T.c.g.position.set(T.x, Math.abs(T.x - 42.5) < 6 ? 0.05 : 0, T.z); T.c.g.rotation.y = Math.atan2((f(T.x + 0.3) - f(T.x - 0.3)) / 0.6, -1); },
  *chega(V) {
    const g = new THREE.Group(), m = mesh(geo('onibus'), MAT.std); m.scale.setScalar(1.3); g.add(m); scene.add(g); const xs = this.ponto() + this.PORTA; V.v = 6; V.T = { c: { g, anim() { }, wh: [] }, dir: -1, x: Math.max(xs + 16, camX + PX.wide() / 2 + 4), z: 0, v: 6, sp: 6, st: 0, rota: { para: 1 }, frota: 1, tam: 2.4 }; Tr.cars.push(V.T); this.bota(V); let pr = 0, bz = 0;
    while (V.T.x > xs + 0.03 && pr < 9) { const dt = yield, d = V.T.x - xs, tv = Math.min(6.4, d * 1.4 + 0.25, this.freio(V.T)); V.v += (tv - V.v) * Math.min(1, dt * 3.4); pr = V.v < 0.12 && d > 0.5 ? pr + dt : 0; V.T.x = Math.max(xs, V.T.x - V.v * dt); if (!bz && d < 11) { bz = 1; Som.perto('buzina', V.T.x, V.T.z, 24); } this.bota(V); } V.v = 0; this.bota(V);
    V.X = [V.T.x - this.PORTA, V.T.z - 1.3]; Som.perto('porta', V.X[0], V.X[1], 18);
  },
  *parte(V) { let t = 0; while (V.falta > 0 && t < 30) t += yield; yield* Frota.espera(0.7); Som.perto('porta', V.T.x, V.T.z, 18); let pr = 0; while (V.T.x > Math.max(Terras.X0 - 24, camX - PX.wide() / 2 - 5)) { const dt = yield; pr = V.v < 0.12 ? pr + dt : 0; V.v += (Math.min(7, pr > 15 ? 2 : this.freio(V.T)) - V.v) * Math.min(1, dt * 1.5); V.T.x -= V.v * dt; this.bota(V); } this.tira(V); },
  tira(V) { if (!V.T) return; scene.remove(V.T.c.g); const i = Tr.cars.indexOf(V.T); if (i >= 0) Tr.cars.splice(i, 1); V.T = null; },
  // ---------- a viagem inteira, na ordem em que acontece ----------
  *viagem(V) {
    V.G.push(...V.sa); V.falta = V.ch.length + V.sa.length; if (V.sa.length) yield* Frota.junto(...V.sa.map((m, i) => this.tchau(m, i))); for (const m of V.ch) { this.cria(m); yield; }
    if (Dupla.on()) Dupla.diz('b', [uid()]); yield* this.chega(V); const L = V.ch.filter(m => !m.sai).map(m => this.nome(m.k)); if (L.length && dist(P.x, P.z, ...V.X) > 9) note({ ic: 'equipe', t: `${L.length > 1 ? L.slice(0, -1).join(', ') + ' e ' + L[L.length - 1] : L[0]} ${L.length > 1 ? 'chegaram' : 'chegou'}!`, x: (L.length > 1 ? 'Estão na porteira, com as malas.' : 'Está na porteira, com a mala.') + ' Vá dar oi!', f: () => goTo(LOC.porteira.x, LOC.porteira.z - 3) });
    yield* Frota.junto(...V.sa.map((m, i) => this.embarca(V, m, i)), ...V.ch.map((m, i) => this.conhece(V, m, i)), this.parte(V));
  },
  *tchau(m, i) {
    yield* Frota.espera(0.3 + i * 1.6); if (dist(P.x, P.z, m.x, m.z) < 14) Frota.olha(m, P.x, P.z); m.p.do('aceno', '', 1.6); this.fala(m, FALACT[(m.k.charCodeAt(0) + +m.k.slice(-1)) % FALACT.length]); yield* Frota.espera(1.9);
    const g = this.guarda(); yield* Frota.vai(m, g[0], g[1], 0.45, 3.6); Frota.olha(m, g[2], g[3]); m.p.do('apanha', '', 0.7); yield* Frota.espera(0.6); this.mala(m, 1); yield* Frota.vai(m, this.ponto() - 0.9 - i * 0.85, pista(-1)(this.ponto()) - 1.75, 0.4, 3.4); m.ry = 0; m.p.act = 0;
  },
  *embarca(V, m, i) { yield* Frota.espera(0.3 + V.ch.length * 1.3 + i * 0.8); m.p.do('mala', '', 999); yield* Frota.vai(m, V.X[0], V.X[1], 0.3, 2.6); this.some(m); V.falta--; },
  *conhece(V, m, i) {
    yield* Frota.espera(0.5 + i * 1.3); [m.x, m.z] = V.X; m.ry = Math.PI; this.poe(m); V.G.push(m); this.mala(m, 1); const L = LOC.porteira, q = Sitio.perto(L.x + (i % 2 ? 1 : -1) * (0.5 + (i >> 1) * 0.3), L.z - 4.3 - (i >> 1) * 1.1); yield* Frota.vai(m, q[0], q[1], 0.35, 2.6); V.falta--; if (this.volta(m)) return;
    // a apresentação. Com alguém por perto, a pessoa espera um pouco para ganhar um oi
    const [id, n] = m.k.split(':'), nm = this.nome(m.k), vejo = () => dist(P.x, P.z, m.x, m.z) < 9; if (vejo()) Frota.olha(m, P.x, P.z); else m.ry = 0.5; while (V.fl > U.time.value) yield; V.fl = U.time.value + 2.9; m.p.act = 0; yield* Frota.espera(0.2); m.p.do('aceno', '', 1.5); this.fala(m, (+n ? 'Oi! Aqui é ' : 'Oi! Eu sou ') + nm + '. ' + (+n ? FALACN[(+n + id.length) % FALACN.length] : FALACH[id][0])); m.esp = 1;
    { let t = dist(P.x, P.z, m.x, m.z) < 26 ? 12 : 3; while (t > 0 && !m.ok && !m.sai) { t -= yield; if (vejo()) Frota.olha(m, P.x, P.z); } } m.esp = 0; if (this.volta(m)) return; if (m.ok) yield* Frota.espera(2.6);
    // guarda a mala
    const g = this.guarda(); this.mala(m, 1); yield* Frota.vai(m, g[0] + i * 0.7, g[1], 0.45, 3.4); if (this.volta(m)) return; Frota.olha(m, g[2], g[3]); m.p.do('entrega', '', 0.7); yield* Frota.espera(0.5); this.mala(m, 0); Som.perto('porta', m.x, m.z, 13); yield* Frota.espera(0.5);
    // o primeiro lugar de trabalho
    const w = this.lugar(m); yield* Frota.vai(m, w[0], w[1], 0.45, 3.5); if (this.volta(m)) return; Frota.olha(m, w[2], w[3]); m.p.do('estica', '', 1.3); this.fala(m, FALACH[id][1]); yield* Frota.espera(1.5); this.comeca(V, m);
  },
  volta(m) { if (!m.sai) return false; const V = this.V; m.fim = 1; m.esp = 0; V.G.splice(V.G.indexOf(m), 1); this.indo.push({ k: m.k, p: m.p, ml: m.ml, x: m.x, z: m.z, ry: m.ry, v: 0, vis: 1 }); return true; }, // mudou de ideia no caminho: a pessoa se despede e volta no próximo ônibus
  comeca(V, m) { m.fim = 1; V.G.splice(V.G.indexOf(m), 1); if (this.FORA.has(m.k.split(':')[0])) Som.perto('porta', m.x, m.z, 13); this.fica(m); },
  // ---------- dar oi ----------
  quem() { const V = this.V; let b = null, bd = 9; if (V) for (const m of V.ch) if (m.esp && !m.ok) { const d = dist(P.x, P.z, m.x, m.z); if (d < bd) { bd = d; b = m; } } return b; },
  oi() { const m = this.quem(); if (!m) return; stopAll(); P.ry = Math.atan2(m.x - P.x, m.z - P.z); P.body.do('aceno', '', 1.2); P.body.sente('feliz', 1.8); m.ok = 1; Frota.olha(m, P.x, P.z); m.p.do('aceno', '', 1.2); m.p.sente('feliz', 3); Snd.play('plim'); this.fala(m, FALACO[(m.k.charCodeAt(1) + +m.k.slice(-1)) % FALACO.length]); },
  // ---------- passo ----------
  passo(dt) {
    this.olha(); if (!this.V && !this.fila.length && !this.indo.length) return; if (!this.pode()) { this.acaba(); return; } for (const m of this.indo) Frota.pe(m, dt);
    if (!this.V) { if (mode !== 'play' || sheetOn || Frota.on) { this.t = 0; return; } if ((this.t += dt) < 0.8) return; this.t = 0; const V = this.V = { ch: this.fila.splice(0, 4), sa: this.indo.splice(0, 4), G: [], v: 0, fl: 0 }; V.g = this.viagem(V); }
    const V = this.V; try { if (V.g.next(dt).done) { this.V = null; this.tira(V); return; } } catch (e) { console.warn('chegada', e); this.acaba(); return; } for (const m of V.G) if (m.vis) Frota.pe(m, dt);
  },
  // no aparelho de quem entrou na fazenda de outra pessoa: só o ônibus. As pessoas vêm junto com a equipe (Duo.equipeV)
  so() { if (this.V || !this.pode()) return; const V = this.V = { ch: [], sa: [], G: [], v: 0, falta: 1 }, eu = this; V.g = (function* () { yield* eu.chega(V); yield* Frota.espera(3.4); V.falta = 0; yield* eu.parte(V); })(); },
  corpos() { return [...(this.V ? this.V.G : []), ...this.indo].filter(m => m.vis && !Crew[m.k]); },
  acaba() { const V = this.V; if (V) { for (const m of V.ch.concat(V.sa)) if (!m.fim && m.p) this.some(m); this.tira(V); } for (const m of this.indo) this.some(m); this.V = null; this.fila = []; this.indo = []; },
};
POI.push({ id: 'chegou', get x() { const m = Chegada.quem(); return m ? m.x : -999; }, get z() { const m = Chegada.quem(); return m ? m.z : -999; }, r: 2.3, t: () => 'Dar oi', ic: 'msg', on: () => !!Chegada.quem(), f: () => Chegada.oi() });
