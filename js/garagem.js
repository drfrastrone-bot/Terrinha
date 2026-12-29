'use strict';
// ============================================================
// garagem.js — a garagem da fazenda em três etapas, com oficina (3.42). O prédio e os portões estão em js/fachada.js, e a sala, em js/box.js (3.43)
// Desde a 3.44 ela cresce aos poucos, e S.gar.b diz a etapa: 1 cobertura aberta, 2 galpão com porta de abrir com as mãos, 3 oficina com portão erguido com as mãos, 4 completa, com portões que sobem sozinhos. A garagem de antes voltou para a cobertura, a pedido do dono (Gar.volta). Sem o b, só a fazenda de quem ainda joga na versão antiga. Tudo o que se faz com um veículo acontece dentro da sala (Boxe.vai).
// S.gar = { n: etapa, de 1 a 3; p portões; l letreiro; t nome; w parede; f piso } · S.veh[id].m = { mo, ec, ca } (melhorias, de 0 a 2) · lv = dia da lavagem · gd = 1, guardado fora da vista. Tudo opcional.
// Nada aqui pune ninguém: veículo sem lavar e sem melhoria é igual ao de sempre.
// O carro chamado vem andando até a pessoa, e o guardado vai andando até a vaga (Gar.traz). S.veh já guarda o lugar de chegada: só o desenho faz o caminho.
// ============================================================
IC.oficina = icPx(['........xx..', '.......xx...', '.......xx..x', '.......xxxxx', '......xxxxx.', '.....xxx....', '....xxx.....', '...xxx......', '.xxxx.......', 'xxxxx.......', 'x..xx.......', '...x........']);
IC.lavar = icPx(['...xx.......', '..x..x...x..', '..x..x..x.x.', '...xx....x..', '............', '..xxxxxxxx..', '.xxxxxxxxxx.', '.xxxxxxxxxx.', '.xxxxxxxxxx.', '..xxxxxxxx..', '............', '............']);
const GARE = [null, { nm: 'Garagem', dz: 'Um galpão com quatro portões, para guardar, lavar e pintar.' }, { nm: 'Garagem com oficina', p: 8900, lv: 6, dz: 'Melhorias nos veículos e manutenção 20% mais barata.' }, { nm: 'Garagem completa', p: 48900, lv: 11, dz: 'Melhorias maiores, lava-jato e manutenção 35% mais barata.' }];
// as duas etapas do começo: a cobertura vem com a construção da garagem, e o galpão se constrói depois
const GARB = [null, { nm: 'Garagem coberta', dz: 'Um telhado para os primeiros veículos.' }, { nm: 'Galpão da garagem', p: 1490, lv: 4, dz: 'Paredes e portas de madeira. Dá para entrar e cuidar de tudo lá dentro.' }];
// o que dá para melhorar em cada veículo
const MELV = {
  mo: { nm: 'Motor', nb: 'Corrente e marchas', ic: 'raio', x: 5, tx: n => n ? `${n}% mais rápido` : 'Fica mais rápido' },
  ec: { nm: 'Economia', ic: 'bomba', x: 15, tx: n => n ? `Gasta ${n}% menos` : 'Gasta menos combustível' },
  ca: { nm: 'Carga', ic: 'caixa', x: 15, tx: n => n ? `Leva ${n}% a mais` : 'Leva mais produtos' },
};
// a esponja e o pano na mão
{ const g = new Geo(); g.b(0.2, 0.1, 0.14, 0, -0.42, 0.06, [0xf0b428, 0xffd860], { r: 0.02 }); g.b(0.2, 0.035, 0.14, 0, -0.33, 0.06, 0x4f9a4a, { r: 0 }); _toolG.esponja = g.build(); TINC.esponja = 0.5; }
Object.defineProperty(PARTES, 'garagem', { enumerable: true, configurable: true, get: () => ['Telhado', Gar.aberta() ? 'Madeira' : 'Paredes'] });
PINTA.push([/^garagema(_c)?$/, (h, s, l, y) => y > 1.7 && h > 185 && h < 220 && s < 0.32, (h, s, l, y) => y > 0.1 && h > 20 && h < 36 && s > 0.3 && l > 0.24 && l < 0.6], [/^garagemb(_c)?$/, (h, s, l, y) => y > 2.2 && h < 27 && s < 0.36 && l > 0.2 && l < 0.6, (h, s, l, y) => y > 0.05 && h > 30.5 && h < 35 && s > 0.36 && l > 0.3 && l < 0.6]);
PINTA.push([/^garagem\d(_c)?$/, telha, (h, s, l, y) => y > 0.04 && h > 29 && h < 47 && s > 0.36 && s < 0.86 && l > 0.44 && l < 0.965]);
const Gar = {
  mv: {}, sel: '', cz: [], ult: {}, // ult: quando este aparelho mexeu em cada veículo
  n() { return S && Zero.tem('garagem') ? clamp(S.gar && S.gar.n || 1, 1, 3) : 0; },
  // ---------- as etapas do começo (3.44) ----------
  eb(g) { const n = g && g.n || 1; return !g || !g.b ? 0 : n === 1 ? (g.b === 2 ? 2 : 1) : n === 2 ? 3 : 4; }, // a etapa de verdade, mesmo se um aparelho com a versão antiga mexeu no n
  b() { const b = S && Zero.tem('garagem') ? this.eb(S.gar) : 0; return b < 4 ? b : 0; }, // 0: portões que sobem sozinhos
  aberta() { return this.b() === 1; }, mao() { return this.b() > 1; }, // sem parede nenhuma · porta que se abre com as mãos
  mod() { const b = this.b(), n = this.n(); return b === 1 || !n ? 'a' : b === 2 ? 'b' : n; }, // o modelo do prédio: garagema, garagemb, garagem1 a garagem3
  kd() { const b = this.b(); return b === 1 ? 0 : b === 2 ? 4 : this.n(); }, // o desenho das portas e da placa: 0 sem porta, 4 madeira de abrir
  prox() { const n = this.n(), b = this.b(); return !n ? null : b === 1 ? GARB[2] : n === 2 && b ? Object.assign({}, GARE[3], { dz: 'Portões que sobem sozinhos, lava-jato e melhorias maiores.' }) : n === 1 && b ? Object.assign({}, GARE[2], { dz: 'Tijolo, portão de aço, elevador e melhorias nos veículos.' }) : GARE[n + 1] || null; },
  obr1() { return this.b() === 1 ? 'garb' : 'gar' + (this.n() + 1); }, // a lista de material da próxima etapa
  manu() { return [1, 1, 0.8, 0.65][this.n()]; },
  // ---------- melhorias ----------
  m(id, k) { const v = S && S.veh[id]; return v && v.m && v.m[k] || 0; },
  sp(id) { return VEH_BY[id].sp * (1 + 0.05 * this.m(id, 'mo')) * Usado.sp(id); }, // Usado: o que o veículo usado ainda tem por consertar
  cap(id) { return Math.round(VEH_BY[id].cap * (1 + 0.15 * this.m(id, 'ca')) * Usado.cap(id)); },
  eco(id) { return 1 - 0.15 * this.m(id, 'ec'); },
  quais(id) { const L = ['mo']; if (Comb.usa(id)) L.push('ec'); if (VEH_BY[id].cap) L.push('ca'); return L; },
  nome: (id, k) => id === 'bike' && k === 'mo' ? MELV.mo.nb : MELV[k].nm,
  preco(id, k) { return Real.vitrine(VEH_BY[id].p * [0.05, 0.1][this.m(id, k)]); },
  limpo: id => !!(S.veh[id] && S.veh[id].lv === S.day),
  extra(id) { return id && this.limpo(id) ? 1.03 : 1; }, // veículo limpo: 3% a mais na venda da cidade, naquele dia
  casa(id) { const v = S.veh[id], s = SPOT[id]; return !!v && v.x !== null && (dist(v.x, v.z, s[0], s[1]) < 3.4 || ['garagem', 'maquinas'].some(k => Zero.tem(k) && dist(v.x, v.z, LOC[k].x, LOC[k].z) < 8.5)); },
  // ---------- trabalho com as próprias mãos ----------
  // onde a pessoa fica: na frente do veículo ou ao lado dele
  ponto(id, k) {
    const v = S.veh[id], q = Laco.med(id), c = Math.cos(v.ry), s = Math.sin(v.ry), at = (x, z) => [v.x + x * c + z * s, v.z - x * s + z * c], w = q.w / 2 + 0.4, l = q.l / 2 + 0.42, D = { f: [[0, l]], c: [[q.w * 0.46, l], [-q.w * 0.46, l], [0, l]], e: [[-w, l * 0.42], [-w, 0]], d: [[w, l * 0.42], [w, 0]], t: [[w, -l * 0.42], [-w, -l * 0.42], [w, 0], [-w, 0]] }[k];
    for (const [x, z] of D) { const p = at(x, z); if (!blocked(p[0], p[1], 0.27) && !plBlock(p[0], p[1])) return p; } return null;
  },
  passos(id, L, faz, fim) { // vai de ponto em ponto e trabalha um pouco em cada um. Andar para outro lado desiste
    const v = S.veh[id], M = this.obr = { id, x: v.x, z: v.z }; let i = -1, ok = 0; const prox = () => {
      if (this.obr !== M || P.veh || !S.veh[id] || S.veh[id].x !== M.x) return; i++; if (i >= L.length) { this.obr = null; if (ok) fim(); else { toast('Falta espaço em volta do veículo.'); Snd.play('erro'); } return; }
      const p = this.ponto(id, L[i][0]); if (!p) { prox(); return; } const ir = () => { if (this.obr !== M || P.path || dist(P.x, P.z, p[0], p[1]) > 1.6) return; if (mode !== 'play') { setTimeout(ir, 250); return; } ok++; P.ry = Math.atan2(v.x - P.x, v.z - P.z); const q = this.alvo(id); P.ry = Math.atan2(q[0] - P.x, q[1] - P.z); let feito = 0; Lenha.J = { k: 'garagem', ic: L[i][3] || 'oficina', tt: L[i][2], pare: 1, t: 0, n: 0, o: (J, dt) => { J.t += dt; faz(J, dt, L[i], i); if (J.t >= L[i][1]) { feito = 1; Lenha.para(); } }, fim: () => { this.solta(id); if (feito) prox(); else if (this.obr === M) { this.obr = null; toast('Você parou o serviço. Nada foi cobrado.'); } } }; };
      if (dist(P.x, P.z, p[0], p[1]) < 0.3) ir(); else if (!goTo(p[0], p[1], 0.3, ir)) prox();
    }; prox();
  },
  alvo(id) { const v = S.veh[id], q = Laco.med(id), c = Math.cos(v.ry), s = Math.sin(v.ry), dx = P.x - v.x, dz = P.z - v.z, z = clamp(dx * s + dz * c, -q.l / 2, q.l / 2), x = clamp(dx * c - dz * s, -q.w / 2, q.w / 2); return [v.x + x * c * 0.6 + z * s, v.z - x * s * 0.6 + z * c]; },
  solta(id) { const c = cars[id]; if (c && P.veh !== id && !this.mv[id]) { c.g.rotation.z = 0; c.g.rotation.x = 0; placeCar(id); } },
  // lavar: espuma dos dois lados e na frente, e no fim ele brilha
  lava(id) {
    if (!this.pode(id)) return; const t = this.n() > 2 ? 1 : 1.5, A = 'Lavando';
    this.passos(id, [['e', t, A, 'lavar'], ['f', t, A, 'lavar'], ['d', t, A, 'lavar']], (J, dt) => { if (P.body.act <= 0) P.body.do('limpa', 'esponja', 1.2); J.n -= dt; if (J.n <= 0) { J.n = 0.09; const q = this.alvo(id), a = Math.random() * TAU; spark(q[0] + Math.cos(a) * 0.4, 0.4 + Math.random() * 0.8, q[1] + Math.sin(a) * 0.4, [0xffffff, 0xd8f2ff, 0xa8dcf4], 1, { s: 0.35, up: 0.7, r: 0.09, g: 0.5, grow: 1.3, l: 0.8 }); if (Math.random() < 0.12) Som.perto('agua', P.x, P.z, 9, 0.4); } }, () => { this.limpa(id); toast(VEH_BY[id].cap ? 'Limpinho! Hoje, a venda na cidade rende 3% a mais.' : 'Limpinho! Dá gosto de ver.'); });
  },
  limpa(id) { const v = S.veh[id], nv = !this.limpo(id); v.lv = S.day; if (nv) stat('lavou', 1); this.brilha(id); Snd.play('plim'); saveLocal(); },
  brilha(id) { const v = S.veh[id], q = Laco.med(id); for (let i = 0; i < 12; i++) spark(v.x + (Math.random() - 0.5) * q.w * 1.2, 0.5 + Math.random() * q.h * 0.8, v.z + (Math.random() - 0.5) * q.l * 0.8, [0xffffff, 0xfff2b0], 1, { s: 0.2, up: 0.5, r: 0.06, g: 0, l: 0.7 + Math.random() * 0.4 }); },
  // lava-jato da etapa 3: todos os que estão na garagem de uma vez
  todos() { const L = Object.keys(S.veh).filter(id => id !== P.veh && this.casa(id) && !this.limpo(id)); return L; },
  jato() {
    const T = this.todos(), D = T.filter(id => Boxe.mora(id)); if (!T.length) { toast('Todos já estão limpos.'); return; } if (D.length) { Boxe.vai('', ['todos']); return; } if (Dentro.on === 'garagem') { Boxe.fora(() => this.jato()); return; } if (!this.perto()) return;
    const L = T, M = S.veh[L[0]], f = [M.x, M.z + 3]; goTo(f[0], f[1], 1.2, () => { P.ry = Math.atan2(M.x - P.x, M.z - P.z); let feito = 0; Lenha.J = { k: 'garagem', ic: 'lavar', tt: 'Lavando', pare: 1, t: 0, n: 0, i: 0, o: (J, dt) => {
      J.t += dt; if (P.body.act <= 0) P.body.do('aceno', '', 1); const v = S.veh[L[Math.min(L.length - 1, Math.floor(J.t / 0.7))]]; J.n -= dt; if (v && J.n <= 0) { J.n = 0.04; spark(v.x + (Math.random() - 0.5) * 1.7, 0.3 + Math.random() * 1.3, v.z + (Math.random() - 0.5) * 2.4, [0xffffff, 0xd8f2ff, 0x9ad8f4], 1, { s: 0.5, up: 1, r: 0.09, g: 1, grow: 1.2, l: 0.7 }); if (Math.random() < 0.06) Som.perto('agua', v.x, v.z, 14, 0.5); }
      const i = Math.floor(J.t / 0.7); while (J.i < i && J.i < L.length) this.limpa(L[J.i++]); if (J.i >= L.length) { feito = 1; Lenha.para(); } }, fim: () => { if (feito) toast('Todos limpinhos! Hoje, a venda na cidade rende 3% a mais.'); } }; });
  },
  // pintar por fora: máquina, ou fazenda que ainda não tem garagem
  pinta(id, n) {
    const v = S.veh[id], cor = PAINTS[n]; if (v && cor !== undefined && Usado.u(id) & 8) { Usado.fora(id, 8, n); return; } if (!v || cor === undefined || v.pc === n || !this.perto()) return; if (this.mv[id]) this.acaba(id); if (v.x === null || v.x > 45) { this.guarda(id); toast('Levando para a garagem. Peça de novo quando ele chegar.'); return; } const cl = shade(cor, 1.25), A = 'Pintando';
    this.passos(id, [['e', 1.4, A, 'pincel'], ['f', 1.1, A, 'pincel'], ['d', 1.4, A, 'pincel']], (J, dt) => { if (P.body.act <= 0) { P.body.do('borrifa', 'pistola', 1.5); Som.perto('spray', P.x, P.z, 9, 0.4); } J.n -= dt; if (J.n <= 0) { J.n = 0.05; const q = this.alvo(id), a = Math.random() * TAU; spark(q[0] + Math.cos(a) * 0.5, 0.4 + Math.random() * 0.9, q[1] + Math.sin(a) * 0.5, [cor, cl, 0xffffff], 1, { s: 0.3, up: 0.5, r: 0.09, g: 0, grow: 1.5, l: 0.5 }); } }, () => { v.pc = n; if (cars[id]) cars[id].paint(cor); this.brilha(id); Snd.play('plim'); saveLocal(); toast('Cor nova! Ficou uma beleza.'); });
  },
  // melhoria: levanta o veículo no macaco, trabalha e desce. Só cobra quando fica pronto
  melhora(id, k) {
    const n = this.m(id, k); if (n >= 2 || !this.pode(id)) return; if (n + 1 >= this.n()) { toast(this.n() < 2 ? 'Primeiro, faça a oficina.' : 'Essa melhoria pede a garagem completa.'); return; } const p = this.preco(id, k); if (!Mes.pode(p)) return; const c = cars[id], T = id === 'bike' ? [['d', 2.6, 'Montando']] : { mo: [['f', 2.4, 'Montando'], ['f', 1.8, 'Montando']], ec: [['e', 2.2, 'Montando'], ['f', 1.8, 'Montando']], ca: [['t', 2.2, 'Montando', 'martelo'], ['e', 1.8, 'Montando', 'martelo']] }[k]; let u = 0;
    this.passos(id, T, (J, dt, q, i) => {
      if (P.body.act <= 0) { P.body.do(k === 'ca' ? 'martela' : 'aperta', k === 'ca' ? 'martelo' : 'chave', k === 'ca' ? 0.55 : 0.8); J.b = k === 'ca' ? 0.3 : 0.25; } if (J.b > 0 && (J.b -= dt) <= 0) { const a = this.alvo(id); Som.perto('bate', P.x, P.z, 12, 0.45); spark(a[0], 0.7, a[1], [0xffe27a, 0xffb03a, 0xffffff], 4, { s: 1.1, up: 1, r: 0.04, l: 0.35 }); buzz(6); }
      u = Math.min(1, u + dt * 2.2); if (c && P.veh !== id && id !== 'heli') { c.g.position.y = (c.y || 0) + 0.13 * u; c.g.rotation.x = (i || k !== 'mo' ? 0.03 : -0.05) * u; }
    }, () => {
      if (this.pronta(id, k, n, p)) { this.brilha(id); P.body.do('palmas', '', 1); } });
  },
  // a melhoria acabou: só agora cobra. n é o nível de antes, e p, o preço
  pronta(id, k, n, p) {
    if (!S.veh[id] || this.m(id, k) !== n || !Mes.pode(p)) return false; cash(-p, 'inv', { w: this.nome(id, k) + ' · ' + VEH_BY[id].nm, x: 'Garagem da fazenda' }); S.st.spent = cent((S.st.spent || 0) + p); const v = S.veh[id]; v.m = Object.assign({}, v.m, { [k]: n + 1 }); addXp(Math.round(4 + Math.pow(Real.era(p), 0.48) * 0.6)); stat('melhorou', 1); Snd.play('obra'); buzz([20, 30, 20]); toast(`${VEH_BY[id].nm}: ${MELV[k].tx(MELV[k].x * (n + 1)).toLowerCase()}!`); refreshLoad(id); saveLocal(); return true;
  },
  perto() { if (Visita.on) { toast('Isso é com quem mora aqui.'); return false; } if (P.x > 45 || Dentro.on) { toast('Volte para a fazenda primeiro.'); Snd.play('erro'); return false; } if (P.veh) { toast('Desça do veículo primeiro.'); Snd.play('erro'); return false; } return true; },
  pode(id) { if (!S.veh[id] || !this.perto()) return false; if (this.mv[id]) this.acaba(id); if (this.casa(id)) return true; this.guarda(id); toast('Levando para a garagem. Peça de novo quando ele chegar.'); return false; },
  // ---------- o veículo vem e vai andando ----------
  gente(i) { const L = [[{ skin: 2, hair: 2, hc: 1, boca: 1 }, { hat: 'bone', top: 'macacao', bottom: 'jeans', shoes: 'botina', face: 'nada', cor: { hat: 1, top: 1 } }], [{ skin: 4, hair: 5, hc: 0, cil: 1, boca: 2 }, { hat: 'nada', top: 'macacao', bottom: 'jeans', shoes: 'botina', face: 'nada', cor: { top: 1 } }], [{ skin: 1, hair: 1, hc: 3, boca: 1, corpo: 2 }, { hat: 'bone', top: 'macacao', bottom: 'jeans', shoes: 'botina', face: 'nada', cor: { hat: 1, top: 1 } }]]; const E = this.eq || (this.eq = []); return E[i] || (E[i] = { p: new Person(...L[i]), x: 0, z: 0, ry: 0, v: 0, L: null, vis: 0 }); },
  livreG() { for (let i = 0; i < 3; i++) { const m = this.gente(i); if (!m.vis && !m.oc) return m; } return null; },
  fora: (x, z, f) => Math.abs(x - camX) > PX.wide() / 2 + (f || 2.4) || Math.abs(z - camZ) > gHalf() + (f || 2.4) + 1,
  // por onde passa: ruas e chão livre da fazenda; fora dela, a rua ou uma linha reta que venha de fora da tela
  caminho(id, x0, z0, x1, z1) {
    { const q = Portao.dentro(x0, z0) && Portao.local(x0, z0); if (q && !Portao.dentro(x1, z1)) { const f = Sitio.pt('garagem', q[0], 4), C = this.caminho(id, f[0], f[1], x1, z1); if (C && dist(C[0][0], C[0][1], f[0], f[1]) < 0.1) return [[x0, z0], ...C]; return [[x0, z0], f, [x1, z1]]; } }
    const g = GRANDE[id] ? 0.95 : MONTA[id] ? 0.5 : 0.78, den = (x, z) => x > FZ.x0 + 0.5 && x < FZ.x0 + FZ.w - 0.5 && z > FZ.z0 + 0.5 && z < FZ.z0 + FZ.h - 0.5;
    if (den(x0, z0) && den(x1, z1)) for (const roca of [0, 5]) /* saindo do meio da roça, passa por cima dela até a beirada */ { const cu = new Map(), ini = Vias.celula([x0, z0]), al = Vias.celula([x1, z1]), custo = k => { if (cu.has(k)) return cu.get(k); const [x, z] = Vias.centro(k); let c = Sitio.RU[k] ? 1 : 2; if (k !== al && k !== ini) { if (tileAt(x, z) >= 0) c = roca; if (c && (blocked(x, z, g) || carBlocked(id, x, z, g))) c = 0; } cu.set(k, c); return c; }, q = Vias.procura(ini, custo, k => k === al ? 'ok' : ''); if (q && q.L.length > 1) { const C = Vias.reto(q.L); C[0] = [x0, z0]; C[C.length - 1] = [x1, z1]; return C; } }
    const V = PX.wide() / 2 + 6; for (const [a, b, n] of [[1, 0, V], [-1, 0, V], [0, 1, gHalf() + 6], [0, -1, gHalf() + 6]]) { let ok = true; for (let d = 1; d < n && ok; d += 0.6) if (carBlocked(id, x1 + a * d, z1 + b * d, g)) ok = false; if (ok) return [[x1 + a * n, z1 + b * n], [x1, z1]]; } return null;
  },
  // leva o desenho do veículo de onde ele estava até onde S.veh já diz que ele está. re: termina de ré, para caber na vaga
  traz(id, de, re, o) {
    const v = S.veh[id], c = cars[id]; o = o || {}; this.ult[id] = performance.now(); if (!c || Dentro.on || !re && this.fora(v.x, v.z, 0) || re && this.fora(v.x, v.z, 1) && this.fora(de[0], de[1], 1)) return false; if (id === 'heli') { const M = { id, o, voa: 1, k: 'voa', sv: S, c, x: de[0], z: de[1], y: 0, ry: v.ry, v: 0, tx: v.x, tz: v.z }; c.y = 0; this.mv[id] = { M, g: this.ceu(M) }; this.mv[id].g.next(); return true; } let X = v.x, Z = v.z, B = null; const hx = Math.sin(v.ry), hz = Math.cos(v.ry), g = MONTA[id] ? 0.5 : 0.8; if (re) { const fr = Portao.dentro(v.x, v.z) ? 4.1 : 3.3, fx = v.x + hx * fr, fz = v.z + hz * fr, l = (de[0] - fx) * hz - (de[1] - fz) * hx > 0 ? -1 : 1; for (const s of [l, -l]) { const ax = fx + hz * s * 2.3, az = fz - hx * s * 2.3; if (!carBlocked(id, ax, az, g) && !carBlocked(id, fx, fz, g)) { B = [[ax, az], [fx, fz], [v.x, v.z]]; X = ax; Z = az; break; } } }
    const C = this.caminho(id, de[0], de[1], X, Z); if (!C) return false; if (B) { const e = C[C.length - 2], f = B[0], ex = f[0] - B[1][0], ez = f[1] - B[1][1]; if (Math.hypot(e[0] - f[0], e[1] - f[1]) > 1.2 && (f[0] - e[0]) * ex + (f[1] - e[1]) * ez < -0.2) C.splice(C.length - 1, 0, [f[0] - ex * 0.3 + hx * 1.2, f[1] - ez * 0.3 + hz * 1.2]); }
    const R = Vias.rota(C); let s0 = 0; for (let s = R.fim; s > 0; s -= 0.8) { const q = R.em(s); if (this.fora(q[0], q[1])) { s0 = s; break; } } const M = { id, R, s: s0, B, re, o, v: 0, m: null, k: 'roda', c, x: 0, z: 0, ry: 0, tx: v.x, tz: v.z }; if (R.fim - s0 < 1 && !B) return false; M.sv = S; M.sp = Math.max(6.4, (R.fim - s0) / 3.4); M.m = this.livreG(); if (!M.m && assento(id)) return false; if (M.m) M.m.oc = 1; this.mv[id] = { M, g: this.anda(M) }; this.mv[id].g.next(); this.poe(M, 0); return true;
  },
  poe(M, dt, tu) { const c = cars[M.id]; if (!c) return; c.anim(dt, M.v, tu || 0, false); c.g.position.set(M.x, 0, M.z); c.g.rotation.y = M.ry; const q = assento(M.id), m = M.m; if (q && m) { if (!m.vis) { m.vis = 1; scene.add(m.p.g); m.p.sit = true; } senta(m.p.g, q, M.x, 0, M.z, M.ry); m.p.anim(dt, 0); } },
  *anda(M) {
    const R = M.R; let pr = 0; const olha = () => { const a = R.em(Math.min(R.fim, M.s + 0.9)), b = R.em(Math.max(0, M.s - 0.7)); return Math.atan2(a[0] - b[0], a[1] - b[1]); }; { const p = R.em(M.s); M.x = p[0]; M.z = p[1]; M.ry = olha(); } let dt = yield; if (this.mao() && !M.re && M.s < 0.1 && Portao.dentro(M.x, M.z)) yield* Portao.porta(M, 2); Som.perto('porta', M.x, M.z, 18);
    while (M.s < R.fim - 0.03) { const f = R.fim - M.s; let tv = Math.min(M.sp, f * 2.4 + 0.35); { const ux = Math.sin(M.ry), uz = Math.cos(M.ry), a = (P.x - M.x) * ux + (P.z - M.z) * uz, l = Math.abs((P.x - M.x) * uz - (P.z - M.z) * ux); if (!P.veh && a > 0 && a < 3.6 && l < 1.1 && pr < 4) { tv = Math.min(tv, Math.max(0, (a - 2.1) * 2.4)); if (tv < 0.2) { if (!pr) Som.perto('buzina', M.x, M.z, 22, 0.6); pr += dt; if (pr > 0.5) Frota.licenca(M.x, M.z, M.ry, 1.5); } } } M.v += (tv - M.v) * Math.min(1, dt * 4.5); M.s = Math.min(R.fim, M.s + M.v * dt); const p = R.em(M.s), y0 = M.ry; M.x = p[0]; M.z = p[1]; M.ry += angTo(M.ry, olha()) * Math.min(1, dt * 12); this.poe(M, dt, clamp(angTo(y0, M.ry) * 14, -1, 1)); dt = yield; }
    if (M.B) { // de ré até a vaga: uma curva só
      M.v = 0; if (this.mao() && M.re) yield* Portao.porta(M, 1); let w = 0.22; while (w > 0) { w -= dt; this.poe(M, dt); dt = yield; } const B = M.B, ry0 = M.ry, v = S.veh[M.id]; let u = 0; const L = Math.hypot(B[1][0] - B[0][0], B[1][1] - B[0][1]) + Math.hypot(B[2][0] - B[1][0], B[2][1] - B[1][1]); while (u < 1) { const k = Math.min(1, u * 6 + 0.25, (1 - u) * 6 + 0.12); M.v = -2.9 * k; u = Math.min(1, u - M.v * dt / L * 1.12); const a = 1 - u; M.x = a * a * B[0][0] + 2 * a * u * B[1][0] + u * u * B[2][0]; M.z = a * a * B[0][1] + 2 * a * u * B[1][1] + u * u * B[2][1]; const tx = 2 * a * (B[1][0] - B[0][0]) + 2 * u * (B[2][0] - B[1][0]), tz = 2 * a * (B[1][1] - B[0][1]) + 2 * u * (B[2][1] - B[1][1]), al = Math.atan2(-tx, -tz); M.ry += angTo(M.ry, al) * Math.min(1, dt * 9); this.poe(M, dt, 0.5 * (1 - u)); dt = yield; } M.ry = v ? v.ry : ry0;
    }
    M.v = 0; const id = M.id; delete this.mv[id]; Frota.cala(M); if (S.veh[id] && P.veh !== id) { placeCar(id); this.esconde(id); } Som.perto('porta', M.x, M.z, 18); const m = M.m; if (!m) { if (this.mao() && M.re) yield* Portao.porta(M, 0); if (M.o.fim) M.o.fim(); return; }
    // quem trouxe desce, acena e vai embora
    const q = Laco.med(id), c = Math.cos(M.ry), s = Math.sin(M.ry); let p = null; for (const [x, z] of [[q.w / 2 + 0.5, 0.3], [-q.w / 2 - 0.5, 0.3], [0, q.l / 2 + 0.6]]) { const a = [M.x + x * c + z * s, M.z - x * s + z * c]; if (!blocked(a[0], a[1], 0.27)) { p = a; break; } } if (!p) { this.some(m); if (this.mao() && M.re) yield* Portao.porta(M, 0); if (M.o.fim) M.o.fim(); return; }
    m.p.sit = false; m.p.body.position.y = 0; m.x = p[0]; m.z = p[1]; m.ry = M.ry; m.v = 0; if (!m.vis) { m.vis = 1; scene.add(m.p.g); } if (this.mao() && M.re) yield* Portao.porta(M, 0); if (M.o.fim) M.o.fim(); if (dist(P.x, P.z, m.x, m.z) < 9) { m.ry = Math.atan2(P.x - m.x, P.z - m.z); if (!M.o.quieto) { say(() => m.vis ? [m.x, m.z] : null, pick(M.o.fala || ['Está aqui! Boa viagem.', 'Prontinho, é todo seu!', 'Trouxe com cuidado!'])); m.p.do('aceno', '', 1); } } let t = 0; while (t < (M.o.quieto ? 0.3 : 1.2)) { t += dt; Frota.pe(m, dt); dt = yield; }
    const l = m.x < camX ? -1 : 1; let g = null; for (const [ax, az] of [[l * 14, 0], [-l * 14, 0], [l * 8, 9], [-l * 8, 9]]) { const x = m.x + ax, z = m.z + az; if (!blocked(x, z, 0.3) && findPath(m.x, m.z, x, z, 0.8)) { g = Frota.vai(m, x, z, 0.8, 3.1); break; } } g && g.next(); t = 0; while (g && t < 14 && !this.fora(m.x, m.z, 1)) { t += dt; const f = g.next(dt).done; Frota.pe(m, dt); if (f) break; dt = yield; } this.some(m);
  },
  // o helicóptero sobe, vem pelo ar e pousa
  *ceu(M) {
    const c = M.c, W = PX.wide() / 2 + 7, H = gHalf() + 8, x1 = M.tx, z1 = M.tz, poe = dt => { c.g.position.set(M.x, M.y, M.z); c.g.rotation.y = M.ry; c.anim(dt, 0, 0); }, longe = Math.abs(M.x - camX) > W || Math.abs(M.z - camZ) > H; let t = 0, dt = 0;
    if (longe) { const a = Math.atan2(M.x > 9e3 ? 1 : M.x - x1, M.x > 9e3 ? 0.2 : M.z - z1); M.x = x1 + Math.sin(a) * W * 1.1; M.z = z1 + Math.cos(a) * Math.min(H, W); M.y = 6; c.power = 1; poe(0); dt = yield; } else { poe(0); dt = yield; while (t < 1.3) { t += dt; c.power = Math.min(1, t / 0.9); M.y = 6 * smooth(0.45, 1.3, t) * 0.5; poe(dt); dt = yield; } }
    const x0 = M.x, z0 = M.z, y0 = M.y, T = clamp(dist(x0, z0, x1, z1) / 9, 1.2, 3.6), rf = M.ry; t = 0; while (t < T) { t += dt; const k = smooth(0, 1, t / T), a = M.x, b = M.z; M.x = lerp(x0, x1, k); M.z = lerp(z0, z1, k); M.y = lerp(y0, 6, smooth(0, 0.5, k)) + Math.sin(t * 2) * 0.08; const v = dist(a, b, M.x, M.z) / Math.max(dt, 0.001); if (v > 0.6) M.ry += angTo(M.ry, Math.atan2(M.x - a, M.z - b)) * Math.min(1, dt * 5); c.g.rotation.x = Math.min(0.18, v * 0.02); poe(dt); dt = yield; }
    const yT = M.y; t = 0; while (t < 2.2) { t += dt; M.y = yT * (1 - smooth(0, 1, t / 2.2)); M.ry += angTo(M.ry, rf) * Math.min(1, dt * 2.4); c.g.rotation.x = 0; if (M.y < 2.2 && Math.random() < dt * 26) { const a = Math.random() * TAU; spark(M.x + Math.sin(a) * 1.7, 0.1, M.z + Math.cos(a) * 1.7, [0xf0e4c8, 0xffffff], 1, { s: 2.4, up: 0.5, r: 0.12, grow: 1.5, l: 0.6 }); } if (M.y < 3.4) Frota.livra(M.x, M.z, 1.7, 2.2); poe(dt); dt = yield; }
    c.power = 0.8; delete this.mv.heli; Frota.cala(M); if (S.veh.heli && P.veh !== 'heli') placeCar('heli'); Som.perto('bate', M.x, M.z, 16, 0.4); t = 0; while (t < 1.4 && P.veh !== 'heli' && !this.mv.heli) { t += dt; c.power = Math.max(0, 0.8 - t / 1.75); c.anim(dt, 0, 0); dt = yield; } if (P.veh !== 'heli' && !this.mv.heli) c.power = 0;
  },
  some(m) { if (m.vis) scene.remove(m.p.g); m.vis = 0; m.oc = 0; m.p.sit = false; },
  acaba(id) { const q = this.mv[id]; if (!q) return; delete this.mv[id]; Frota.cala(q.M); if (q.M.voa) { q.M.c.power = 0; q.M.c.g.rotation.x = 0; } if (q.M.m) this.some(q.M.m); if (S.veh[id] && cars[id] && P.veh !== id) placeCar(id); },
  passo(dt) {
    for (const id in this.mv) { const q = this.mv[id]; if (q.M.sv !== S || P.veh === id || !S.veh[id] || Dentro.on || !cars[id] || Math.abs(S.veh[id].x - q.M.tx) + Math.abs(S.veh[id].z - q.M.tz) > 0.4) { this.acaba(id); continue; } q.M.st = (q.M.st || 0) - dt; if (q.M.st <= 0) { q.M.st = 0.12; Frota.som(q.M); } if (q.g.next(dt).done) { delete this.mv[id]; Frota.cala(q.M); } else if (!this.mv[id]) this.cz.push({ g: q.g, sv: S, m: q.M.m }); }
    for (let i = this.cz.length - 1; i >= 0; i--) { const c = this.cz[i]; if (c.sv !== S && c.m) this.some(c.m); if (c.sv !== S || c.g.next(dt).done) this.cz.splice(i, 1); }
  },
  zera() { this.eu = null; for (const id in this.mv) this.acaba(id); this.cz = []; for (const m of this.eq || []) this.some(m); this.obr = null; },
  // chamar: vem alguém dirigindo até perto da pessoa
  // no jogo a dois, o lugar novo vai para todo mundo, e cada aparelho mostra o veículo andando
  avisa(L) { if (!Dupla.on() || !L.length) return; const V = Vivo.on; if (V.vt) for (const e of L) V.vt[e[0]] = [e[1], e[2], e[3]]; Dupla.diz('v', L.slice(0, 20)); },
  linha: (id, re) => { const v = S.veh[id]; return [id, +v.x.toFixed(2), +v.z.toFixed(2), +v.ry.toFixed(2), re ? 1 : 0, v.gd ? 1 : 0]; },
  recado(q) { for (const e of q.slice(0, 20)) { if (!Array.isArray(e)) continue; const [id, x, z, ry, re, gd] = e, v = typeof id === 'string' && VEH_BY[id] ? S.veh[id] : null; if (!v || !cars[id] || ![x, z, ry].every(Number.isFinite) || Math.abs(x) > 400 || Math.abs(z) > 200 || id === P.veh || Vivo.guia(id)) continue; const de = [v.x === null ? 1e4 : v.x, v.z || 0]; v.x = x; v.z = z; v.ry = ry; if (gd) v.gd = 1; else delete v.gd; cars[id].v = 0; cars[id].y = 0; if (Vivo.on.vt) Vivo.on.vt[id] = [x, z, ry]; if (Auto[id]) Auto[id].st = 'off'; if (!this.traz(id, de, re ? 1 : 0, { quieto: 1 })) placeCar(id); } },
  chama(id, x, z, de) { const c = cars[id]; delete S.veh[id].gd; this.avisa([this.linha(id)]); c.v = 0; c.y = 0; if (this.traz(id, de)) { toast(VEH_BY[id].nm + ' está vindo'); return; } placeCar(id); spark(x, 0.6, z, [0xffffff, 0xf0e4c8], 26, { s: 3, up: 2, r: 0.2, grow: 1.6, g: 2, l: 0.8, w: 1.6 }); Snd.play('porta'); toast(VEH_BY[id].nm + ' está ao seu lado'); },
  // guardar um só
  guarda(id) { const v = S.veh[id]; if (id === P.veh || !cars[id]) return 0; const de = [v.x, v.z], s = SPOT[id]; if (dist(v.x, v.z, s[0], s[1]) < 1.6) return 0; if (Auto[id] && Auto[id].st !== 'off' && Auto[id].st !== 'idle') return 0; if (VEH_BY[id].cap && cargoN(v) && atFarm(v.x)) unload(id); v.x = null; this.vaga(id, de); this.avisa([this.linha(id, 1)]); return 1; },
  // veículo sem vaga na frente fica lá dentro, e aparece por dentro da garagem. S.veh[id].gd = 1
  gd(id) { const v = S.veh[id]; return !!(v && v.gd && P.veh !== id && Portao.on() && !this.aberta() && Portao.dentro(v.x, v.z)); },
  // guardar com a pessoa no volante: ela vai junto, de ré, e desce na frente do portão
  guardaEu() {
    const id = P.veh, v = S.veh[id], c = cars[id]; if (!v || !c || this.eu || Comb.en) return; const de = [v.x, v.z, v.ry]; stopAll(); if (VEH_BY[id].cap) unload(id); const fim = () => { this.eu = null; const q = Portao.saida(v.x, v.z) || Sitio.pt('garagem', 0, 2.4); P.veh = null; c.v = 0; c.ligado = false; P.body.sit = false; P.body.g.visible = true; P.body.body.position.y = 0; P.x = q[0]; P.z = q[1]; P.ry = Sitio.dir('garagem'); P.v = 0; Snd.engine(false); Snd.play('porta'); placeCar(id); this.esconde(id); Ev.emit('veh'); this.avisa([this.linha(id, 1)]); saveLocal(); if (this.mao()) Portao.fechaPe(Portao.vao(Portao.local(v.x, v.z)[0]) | 0); };
    v.x = null; this.poeVaga(id); this.ult[id] = performance.now(); const hx = Math.sin(v.ry), hz = Math.cos(v.ry), l = (de[0] - v.x) * hz - (de[1] - v.z) * hx > 0 ? 1 : -1, f = 4.1, A = [v.x + hx * f + hz * l * 1.5, v.z + hz * f - hx * l * 1.5], M = { id, x: de[0], z: de[1], ry: de[2], v: 0, c, eu: 1 }, C0 = this.caminho(id, de[0], de[1], A[0], A[1]), C = C0 && dist(C0[0][0], C0[0][1], de[0], de[1]) < 0.5 ? C0 : [[de[0], de[1]], A]; /* quem dirige nunca pula de lugar */ this.eu = { M, sv: S, g: this.reEu(M, C, [A, [v.x + hx * f, v.z + hz * f], [v.x, v.z]], v, fim), fim };
  },
  *reEu(M, C, B, v, fim) {
    let dt = yield; const R = C && C.length > 1 && Math.hypot(C[0][0] - C[C.length - 1][0], C[0][1] - C[C.length - 1][1]) > 0.8 ? Vias.rota(C) : null; let s = 0;
    if (R) while (s < R.fim - 0.04) { const tv = Math.min(5.4, (R.fim - s) * 2.4 + 0.4); M.v += (tv - M.v) * Math.min(1, dt * 4.5); s = Math.min(R.fim, s + M.v * dt); const p = R.em(s), a = R.em(Math.min(R.fim, s + 0.9)), b = R.em(Math.max(0, s - 0.6)), y0 = M.ry; M.x = p[0]; M.z = p[1]; if (dist(a[0], a[1], b[0], b[1]) > 0.05) M.ry += angTo(M.ry, Math.atan2(a[0] - b[0], a[1] - b[1])) * Math.min(1, dt * 9); this.poeEu(M, dt, clamp(angTo(y0, M.ry) * 14, -1, 1)); dt = yield; }
    if (this.mao() && Portao.dentro(v.x, v.z)) { yield* Portao.desce(M, Math.max(0, Portao.vao(Portao.local(v.x, v.z)[0]))); dt = 0.016; }
    // vira o focinho para a rua antes de dar ré
    M.v = 0; const alvo = Math.atan2(B[0][0] - B[1][0], B[0][1] - B[1][1]); let t = 0; const r0 = M.ry, x0 = M.x, z0 = M.z; while (t < 0.55) { t += dt; const k = smooth(0, 1, t / 0.55); M.x = lerp(x0, B[0][0], k); M.z = lerp(z0, B[0][1], k); M.ry = r0 + angTo(r0, lerp(v.ry, v.ry + angTo(v.ry, alvo), 0.55)) * k; M.v = 1; this.poeEu(M, dt, 0.6); dt = yield; }
    const L = 6.2; let u = 0, n = 0; while (u < 1) { const k = Math.min(1, u * 6 + 0.25, (1 - u) * 6 + 0.12); M.v = -3 * k; u = Math.min(1, u - M.v * dt / L * 1.15); const a = 1 - u; M.x = a * a * B[0][0] + 2 * a * u * B[1][0] + u * u * B[2][0]; M.z = a * a * B[0][1] + 2 * a * u * B[1][1] + u * u * B[2][1]; M.ry += angTo(M.ry, v.ry) * Math.min(1, dt * (3 + u * 9)); if ((n -= dt) <= 0) { n = 0.42; Som.perto('ui', M.x, M.z, 12, 0.25); } this.poeEu(M, dt, 0.5 * a); dt = yield; }
    M.x = v.x; M.z = v.z; M.ry = v.ry; M.v = 0; this.poeEu(M, dt, 0); t = 0; while (t < 0.3) { t += dt; dt = yield; } fim();
  },
  // sair de dentro da garagem no volante: o portão já está aberto, e o veículo passa por ele
  saiEu(id) {
    const v = S.veh[id], c = cars[id]; if (!v || !c || P.veh || !Portao.dentro(v.x, v.z)) return; if (this.mv[id]) this.acaba(id); const q = Portao.local(v.x, v.z), w = Laco.med(id).w / 2;
    // quem estava nesta mesma vaga, na frente, passa para dentro
    for (const o in S.veh) { const u = S.veh[o]; if (o === id || !cars[o] || u.x === null || u.gd || Vivo.guia(o) || !Portao.dentro(u.x, u.z) || Math.abs(Portao.local(u.x, u.z)[0] - q[0]) > w + Laco.med(o).w / 2 - 0.1) continue; u.gd = 1; placeCar(o); this.avisa([this.linha(o, 1)]); }
    delete v.gd; c.g.visible = true; c.y = 0; this.ult[id] = performance.now(); const i = Portao.vao(q[0]); if (i >= 0) { Portao.a[i] = 1; Portao.st[i] = 1; Portao.abre(i, 2.5); Portao.poe(); } enterCar(id); P.x = v.x; P.z = v.z; P.ry = v.ry;
    const hx = Math.sin(v.ry), hz = Math.cos(v.ry); let L = 2.6; while (L < 4.4 && !carBlocked(id, v.x + hx * (L + 1.2), v.z + hz * (L + 1.2), 0.7)) L += 0.3; const M = { id, x: v.x, z: v.z, ry: v.ry, v: 0, c, eu: 1 }; this.eu = { M, sv: S, g: this.foraEu(M, v, L) }; this.eu.g.next(); this.poeEu(M, 0, 0); stepCam(0, true);
  },
  *foraEu(M, v, L) { const x = v.x, z = v.z, hx = Math.sin(v.ry), hz = Math.cos(v.ry); let s = 0, dt = yield; while (s < L) { M.v = Math.min(5.2, M.v + dt * 7); s = Math.min(L, s + M.v * dt); M.x = v.x = x + hx * s; M.z = v.z = z + hz * s; this.poeEu(M, dt, 0); if (s < L) dt = yield; } M.c.v = M.v; this.eu = null; },
  poeEu(M, dt, tu) { const c = M.c, q = assento(M.id); P.x = M.x; P.z = M.z; P.ry = M.ry; P.v = Math.abs(M.v); c.v = M.v; c.anim(dt, M.v, tu, false); c.g.position.set(M.x, 0, M.z); c.g.rotation.y = M.ry; Snd.rpm(P.v / VEH_BY[M.id].sp); if (q) { senta(P.body.g, q, M.x, 0, M.z, M.ry); P.body.anim(dt, 0); } },
  // sem vaga na frente: o portão desce e o veículo passa para dentro
  esconde(id) { const c = cars[id], v = S.veh[id]; if (!c || !v || !v.gd) return; c.g.visible = true; setTimeout(() => { if (cars[id] === c && S.veh[id] === v && !this.mv[id] && P.veh !== id) placeCar(id); }, 1500); },
  poeVaga(id) { const v = S.veh[id], q = vaga(id); v.x = q[0]; v.z = q[1]; v.ry = q[2]; if (q[3]) v.gd = 1; else delete v.gd; },
  vaga(id, de) { this.poeVaga(id); cars[id].v = 0; cars[id].y = 0; if (!this.traz(id, de, 1, { quieto: 1 })) placeCar(id); },
  // ---------- a obra ----------
  cresce() { const b = this.b(), o = Object.assign({}, S.gar, { n: b === 1 ? 1 : Math.min(3, this.n() + 1) }); if (b === 1) o.b = 2; else if (b) o.b = b + 1; S.gar = o; S.seen.gb = this.eb(o); Portao.sS = null; this.abreEspaco(); Sitio.aplica(); Sitio.monta(); },
  // árvore ou moita que já nasceu dentro da garagem taparia a parede nova: vai para o lugar livre mais perto. As que a pessoa plantou não saem
  abreEspaco() {
    const F = Sitio.foot('garagem'), L = Sitio.DE.filter(e => { if (e[5]) return false; const f = Sitio.footD(e); return (f.so || [f]).some(q => q[0] < F[2] && F[0] < q[2] && q[1] < F[3] && F[1] < q[3]); }); let n = 0;
    for (const e of L) { const O = Sitio.ocupa(Sitio.DE.indexOf(e)), k0 = Lenha.chave(e); for (let j = F[1]; j < F[3]; j++) for (let i = F[0]; i < F[2]; i++) if (i >= 0 && j >= 0 && i < FZ.w && j < FZ.h) O[j * FZ.w + i] = 1; for (const [a, b] of _longe) { const x = e[1] + a, z = e[2] + b, q = [e[0], x, z, e[3], e[4], e[5]], f = Sitio.footD(q), G = Gar.lado(x, z); if (G || isWater(x, z) || !Sitio.livre(f, O) || Sitio.moles(f, O).length) continue; e[1] = x; e[2] = z; n++; const k1 = Lenha.chave(e); for (const T of [S.toco, S.gal && S.gal.k]) if (T && T[k0] !== undefined) { T[k1] = T[k0]; delete T[k0]; } break; } }
    if (n) Sitio.grava('de'); return n;
  },
  // na frente da garagem a copa também taparia os carros
  lado(x, z) { const q = Sitio.local('garagem', x, z); return Math.abs(q[0]) < 8 && q[1] > -2.6 && q[1] < 6; },
  luz() { const n = this.n(); if (!n || Sitio.lift === 'garagem') return []; const b = this.b(); if (n < 2) return !b ? [] : (b === 1 ? [-2.46, 3.55] : [3.55]).map(x => { const q = Sitio.pt('garagem', x, b === 1 ? 1.5 : GZF + 1); return [q[0], q[1], 2.5, 1.9]; }); return (n > 2 ? [-5.3, -0.5, 1.7, 5.4] : [-5.3, 1.9]).map(x => { const q = Sitio.pt('garagem', x, GZF + 1.1); return [q[0], q[1], 2.9, 2.1]; }); },
  // ---------- a tela Meus ----------
  tela() {
    const L = VEHS.filter(v => S.veh[v.id]).sort((a, b) => b.p - a.p), n = this.n(), nx = this.prox(), o = offer('gar'), lug = Phone.lug; if (L.length && !S.veh[this.sel]) this.sel = P.veh || L[0].id;
    const id = this.sel || 'bike', v = VEH_BY[id], q = S.veh[id], gp = id === 'trator' ? has('gpsT') : id === 'colheitadeira' ? has('gpsC') : 0, des = S.autoOff && S.autoOff[id], bt = (k, ic, t, off) => `<button class="gab" data-a="ga" data-id="${k}" ${off ? 'disabled' : ''}>${svg(ic)}<span>${t}</span></button>`;
    const etapa = n && nx ? `<div class="gae"><i>${svg('oficina')}</i><div class="tx"><b>${nx.nm}</b><span>${nx.dz}</span>${o.obra ? '' : Mate.da('gar')}</div>${Phone.buyBtn('gar')}</div>` : ''; if (!L.length) return `<div class="empty">${svg('volante')}<b>Garagem vazia</b><span>Que tal começar por uma bicicleta?</span></div>${etapa}`;
    const mel = this.quais(id).map(k => { const a = this.m(id, k), M = MELV[k], pip = [0, 1].map(i => `<i class="${i < a ? 'on' : ''}"></i>`).join(''), p = a < 2 ? this.preco(id, k) : 0, b = a > 1 ? `<span class="own">${svg('ok', 2.6)}</span>` : a + 1 >= n ? `<span class="lock">${svg('cad')}${n < 2 ? 'Na oficina' : 'Na completa'}</span>` : `<button class="pr ${Mes.livre() >= p ? '' : 'no'}" data-a="ga" data-id="m:${k}">${rsk(p)}</button>`; return `<div class="gam"><i>${svg(M.ic)}</i><div class="tx"><b>${this.nome(id, k)}<u>${pip}</u></b><span>${M.tx(a * M.x)}</span></div>${b}</div>`; }).join('');
    return `<div class="gar ${lug ? 'lar2' : ''}"><div class="gal">${L.map(w => `<button data-a="ga" data-id="v:${w.id}" class="${w.id === id ? 'on' : ''}" aria-label="${w.nm}">${img(Usado.ic(w.id))}<span>${w.nm}</span></button>`).join('')}</div>
      <div class="gad"><div class="card vc2">${faixaMarca(v.m)}<div class="vl"><div class="vf">${img(Usado.ic(id))}</div><div class="tx"><b>${v.nm}</b>${Usado.estado(id) ? `<span class="use">${Usado.estado(id)}</span>` : ''}<span>${v.cap ? `Leva ${fmt(this.cap(id))} · ` : ''}${(t => v.cap ? t : t[0].toUpperCase() + t.slice(1))(veloz({ sp: this.sp(id) }))}${this.limpo(id) ? ' · limpo hoje' : ''}</span>${Comb.usa(id) ? `<button class="vgz" data-a="tab" data-id="comb">${Comb.medidor(Comb.g(id))}<span>${fmt(Comb.g(id) * TANQ[id][0])} de ${TANQ[id][0]} L</span></button>` : ''}</div></div>
        <div class="gbs">${bt('chama', 'pin', P.veh === id ? 'Dirigindo' : Dentro.on === 'garagem' ? 'Sair com ele' : 'Chamar', P.veh === id)}${bt('guarda', 'casa', 'Guardar', P.veh === id)}${bt('lava', 'lavar', this.limpo(id) ? 'Limpo' : 'Lavar', P.veh === id || this.limpo(id))}${bt('pinta', 'pincel', Phone.arg.vx ? 'Fechar' : 'Pintar')}</div>
        ${Phone.arg.vx ? (Usado.u(id) & 8 ? `<p class="usp">Lixar e pintar por ${rs(Usado.preco(id, 8))}. Escolha a cor:</p>` : '') + `<div class="pal">${PAINTS.map((c, i) => `<button data-a="paint" data-id="${id}" data-n="${i}" class="${q.pc === i ? 'on' : ''}" style="background:#${c.toString(16).padStart(6, '0')}" aria-label="Cor ${i + 1}"></button>`).join('')}</div>` : ''}
        ${gp ? `<div class="ln"><span class="act">Piloto automático</span><button class="sw ${des ? '' : 'on'}" data-a="auto" data-id="${id}" role="switch" aria-checked="${!des}" aria-label="Piloto automático"><i></i></button></div>` : ''}${Usado.linhas(id)}${mel}<small class="mnt">${manuVeh(id) ? `Manutenção: ${rs(manuVeh(id))} por dia` : 'Sem manutenção'}</small></div>
      ${etapa}<div class="gbt"><button class="wide" data-a="estaciona">${svg('casa')}Guardar todos</button>${n > 2 ? `<button class="wide" data-a="ga" data-id="jato" ${this.todos().length ? '' : 'disabled'}>${svg('lavar')}Lavar todos</button>` : ''}</div></div></div>`;
  },
  toca(a) {
    const [k, x] = a.split(':'), id = this.sel; if (k === 'leilao') { Pregao.ir(); return; } if (k === 'v') { this.sel = x; Phone.arg.vx = 0; Snd.play('ui'); Phone.draw(); return; } // quem mora na garagem é cuidado lá dentro. Máquina, e fazenda que ainda não tem garagem, ali mesmo onde está
    const mora = Boxe.mora(id), den = Dentro.on === 'garagem', la = (ato, f) => { Phone.close(true); if (mora) Boxe.vai(id, ato); else if (den) Boxe.fora(f); else f(); }; if (k === 'pinta' && !mora) { Phone.arg.vx = Phone.arg.vx ? 0 : 1; Snd.play('ui'); Phone.draw(); return; } if (k === 'chama') { if (den) la(['sai'], () => callCar(id)); else callCar(id); return; }
    if (k !== 'guarda' && !this.jaVai()) return; if (k === 'pinta') { la(['pinta']); return; } if (k === 'k') { const c = CONSB[x], b = +x; if (!c) return; if (b === 8) { if (mora) la(['pinta']); else { Phone.arg.vx = 1; Snd.play('ui'); Phone.draw(); } return; } if (!Usado.pode(id, b)) return; la(['k', b], () => Usado.fora(id, b)); return; } if (k === 'm') { const p = this.preco(id, x); if (Mes.livre() < p) { phToast('Falta dinheiro: custa ' + rs(p) + '.', 1); Snd.play('erro'); return; } la(['m', x], () => this.melhora(id, x)); return; } if (k === 'lava') { la(['lava'], () => this.lava(id)); return; } Phone.close(true); if (k === 'guarda') { if (this.guarda(id)) Snd.play('porta'); else toast('Já está na garagem.'); } else if (k === 'jato') this.jato();
  },
  // dá para ir até o veículo agora? Se não der, o celular continua aberto e diz o que falta
  jaVai() { const t = Visita.on ? 'Isso é com quem mora aqui.' : Dentro.on === 'garagem' ? '' : P.x > 45 || Dentro.on ? 'Volte para a fazenda primeiro.' : P.veh ? 'Desça do veículo primeiro.' : ''; if (t) { phToast(t, 1); Snd.play('erro'); } return !t; },
  // ---------- as garagens de antes da 3.44 ----------
  // A pedido do dono, todas voltaram para a cobertura. O que foi pago a mais volta, em dinheiro e em material, uma vez só. Veículos, cores, nome e melhorias ficam. Os valores são os da 3.43: não mude
  // o é a fazenda como foi guardada, depois de Real.passa. S.seen.gb guarda a etapa também, para um aparelho com a versão antiga não fazer isto acontecer de novo
  alheia(o) { if (o) o._ga = 1; return o; }, // fazenda de outra pessoa: fica como está
  VP: [0, 900, 8900, 48900], VM: [0, { pedra: 2, tabua: 8, prego: 8 }, { madeira: 12, pedra: 20, tabua: 40, prego: 80, tijolo: 180, viga: 2 }, { pedra: 60, tabua: 90, prego: 200, tijolo: 420, viga: 16 }], VC: { madeira: 8, pedra: 4, prego: 12 },
  volta(o) {
    if (o._ga) { delete o._ga; return 0; } const ob = v => !!v && typeof v === 'object' && !Array.isArray(v), z = ob(o.obz) ? +o.obz.garagem || 0 : 1; if (!z) return 0; if (!ob(o.seen)) o.seen = {}; const g = ob(o.gar) ? o.gar : {};
    if (g.b) { o.seen.gb = this.eb(g); return 0; } if (o.seen.gb) { const b = clamp(o.seen.gb | 0, 1, 4); o.gar = Object.assign({}, g, { n: [1, 1, 1, 2, 3][b], b }); return 0; }
    const n = z < 1 ? 1 : clamp(g.n | 0 || 1, 1, 3), m = {}, poe = (c, k) => { for (const i in c) { const q = Math.round((c[i] || 0) * (k || 1)); if (q > 0) m[i] = (m[i] || 0) + q; } }, falta = k => ob(o.obf) && ob(o.obf[k]) ? o.obf[k] : {}; let v = 0; for (let i = 1; i <= n; i++) { v += this.VP[i]; if (z >= 1) poe(this.VM[i]); }
    if (z < 1) { // a garagem ainda em obra: o material que já chegou vale para a cobertura
      const f = falta('garagem'), nf = {}, T = { madeira: 8, pedra: 6, tabua: 8, prego: 20 }; for (const k in T) { const d = T[k] - (f[k] || 0), q = this.VC[k] || 0; if (d > q) poe({ [k]: d - q }); else if (q > d) nf[k] = q - d; } if (ob(o.obf)) { if (Object.keys(nf).length) o.obf.garagem = nf; else delete o.obf.garagem; }
    }
    const u = 'm:gar'; if (ob(o.obt) && o.obt[u] !== undefined) { if (n < 3) { v += this.VP[n + 1]; const f = falta(u), T = this.VM[n + 1]; for (const k in T) poe({ [k]: T[k] - (f[k] || 0) }); } delete o.obt[u]; if (!Object.keys(o.obt).length) delete o.obt; if (ob(o.obf)) delete o.obf[u]; if (o.mq === u) o.mq = ''; } // a melhoria em obra volta inteira
    if (ob(o.obf) && !Object.keys(o.obf).length) delete o.obf; o.cash = cent((Number.isFinite(o.cash) ? o.cash : 0) + v); if (ob(o.mat)) { /* fazenda de antes do material nunca pagou com ele */ o.seen.gam = 1; for (const k in m) o.mat[k] = (+o.mat[k] || 0) + m[k]; }
    // quem estava na garagem escolhe a vaga de novo, para ninguém ficar encostado em um esteio
    const la = ob(o.lay) ? o.lay : {}, pl = PLANTAS[la.m] || PLANTAS[0], at = ob(la.it) && la.it.garagem || pl.it.garagem || PECAS.garagem.p; for (const id in ob(o.veh) ? o.veh : {}) { const q = o.veh[id]; if (!q || GRANDE[id] || id === 'heli') continue; const e = q.x === null || q.x === undefined ? null : rodaP(q.x - at[0], q.z - at[1], (4 - (at[2] | 0)) % 4); if (q.gd || (e && Math.abs(e[0]) < 7.6 && e[1] > -3 && e[1] < 3.2)) { delete q.gd; q.x = null; } }
    o.gar = Object.assign({}, g, { n: 1, b: 1 }); o.seen.gb = 1; o.seen.gav = v; return v;
  },
  // o recado, uma vez só
  tv: 0, aviso(dt) {
    if ((this.tv += dt) < 1.2) return; this.tv = 0; if (!S || !S.seen || !S.seen.gav || !S.made || mode !== 'play' || Visita.on || Duo.socio() || sheetOn || P.veh || !Login.folga()) return; const v = S.seen.gav, m = S.seen.gam; delete S.seen.gav; delete S.seen.gam; saveLocal();
    Snd.play('abre'); sheet(`<div class="day unb ge4"><small>A garagem mudou</small><h2>Agora ela cresce aos poucos</h2><div class="ge4l">${[['a', 'Cobertura'], ['b', 'Galpão'], [2, 'Oficina'], [3, 'Completa']].map(([k, t], i) => `<span class="${i ? '' : 'on'}">${img('m:garagem' + k)}<b>${t}</b></span>`).join('')}</div><p>A sua voltou para o começo, e o que foi pago a mais é seu de novo: <b>${rs(v)}</b>${m ? ' e o material' : ''}. Veículos, cores e melhorias continuam com você.</p><button class="btn go" data-s="x">Entendi</button></div>`);
  },
  // fazenda com algo trocado de tipo
  // o tanque da fazenda: litros de verdade e, se houver, o pedido que está a caminho
  tqOk: c => c === undefined || !!(c && typeof c === 'object' && !Array.isArray(c) && (c.l === undefined || (Number.isFinite(c.l) && c.l >= 0)) && (c.v === undefined || (Array.isArray(c.v) && c.v.length > 1 && c.v.every(n => Number.isFinite(n))))),
  torta: o => !Gar.tqOk(o.comb) || (o.gar !== undefined && Gar.tortaG(o.gar)) || (o.qt !== undefined && !Quintal.limpa(o.qt)) || Object.values(o.veh || {}).some(v => v && ((v.m !== undefined && (!v.m || typeof v.m !== 'object')) || (v.lv !== undefined && !Number.isFinite(v.lv)) || (v.gd !== undefined && v.gd !== 1) || !Usado.ok(v))),
  // o que vem de fora
  poda(o) { if (!this.tqOk(o.comb)) { const c = o.comb; if (!c || typeof c !== 'object' || Array.isArray(c)) delete o.comb; else { if (!(Number.isFinite(c.l) && c.l >= 0)) c.l = 0; if (!this.tqOk(c)) delete c.v; } } if (o.qt !== undefined) { const q = Quintal.limpa(o.qt); if (q) o.qt = q; else delete o.qt; } if (o.gar !== undefined) { const q = this.limpaG(o.gar); if (q) o.gar = q; else delete o.gar; } for (const id in o.veh || {}) { const v = o.veh[id]; if (!v || typeof v !== 'object') continue; if (v.m !== undefined) { const m = {}; if (v.m && typeof v.m === 'object') for (const k in MELV) if (v.m[k] === 1 || v.m[k] === 2) m[k] = v.m[k]; if (Object.keys(m).length) v.m = m; else delete v.m; } if (v.lv !== undefined && !Number.isFinite(v.lv)) delete v.lv; if (v.gd !== undefined && v.gd !== 1) delete v.gd; if (!Usado.ok(v)) delete v.u; } },
  // etapa, nome e cores da garagem, só com valores que existem
  limpaG(g) { if (!g || typeof g !== 'object' || Array.isArray(g)) return null; const o = { n: g.n === 2 || g.n === 3 ? g.n : 1 }; if (g.b >= 1 && g.b <= 4) o.b = this.eb(g); for (const [k, L] of [['p', GPORT], ['l', CORES], ['w', GPAR], ['f', GPIS]]) if (Number.isInteger(g[k]) && g[k] >= 0 && L[g[k]]) o[k] = g[k]; const t = Portao.limpaT(g.t); if (t) o.t = t; return o.n > 1 || Object.keys(o).length > 1 ? o : null; },
  tortaG(g) { const q = this.limpaG(g); return !(g && typeof g === 'object' && !Array.isArray(g) && (g.n === 1 || g.n === 2 || g.n === 3)) || Object.keys(g).some(k => !q || q[k] !== g[k]) && !(g.n === 1 && Object.keys(g).length === 1); },
};
{ const p0 = Quintal.passo; Quintal.passo = function (dt) { p0.call(this, dt); if (Gar.eu) { if (Gar.eu.sv !== S || !P.veh && !Gar.eu.pe) Gar.eu = null; else Gar.eu.g.next(dt); } if (Gar.cz.length || Object.keys(Gar.mv).length) Gar.passo(dt); Gar.aviso(dt); Portao.passo(dt); }; }
