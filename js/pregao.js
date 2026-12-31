'use strict';
// ============================================================
// pregao.js — o leilão de carros do Tião, no Pátio de Leilões, na entrada da cidade. É de lá que sai o primeiro veículo
//   Até a 3.55 ele ficava na frente da lavra. PGX é quanto o pátio andou: tudo aqui se mede a partir dele
//   Um leilão por dia, das 7 h às 20 h, com até três usados. Cada um vem com um ou dois defeitos, que a pessoa conserta (usado.js)
//   Os carros ficam à vista no pátio e esperam por ela: só mudam depois de um leilão. Ninguém perde nada por não ir
//   Três vizinhos também dão lance, cada um até o próprio limite. Quem compra vai embora dirigindo e não disputa o seguinte
//   Quem termina sem nada, e sem veículo para levar carga, ganha o Caju Mil que está embaixo da lona: batido, mas anda
// S.prg.q = [dia do próximo leilão, [[veículo, o que está quebrado, cor], ...]] · S.prg.k = quantas vezes seguidas saiu sem nada
// A disputa é a mesma dos terrenos (leilao.js): aqui mudam os preços, as falas e o que acontece depois do martelo
// ============================================================
const FALAC = { // a: chegando · x: quando o lance passa do limite · f: quando leva · d: o que grita de dentro do carro
  cida: { a: 'Eu só vim olhar. Mas eu trouxe a bolsa.', x: 'Por esse preço eu compro duas galinhas e vou a pé.', f: 'Levei! As galinhas vão passear de carro.', d: 'Segura, Clotilde!' },
  osvaldo: { a: 'O mercado precisa de mais um para as entregas.', x: 'Passou do meu troco.', f: 'Com licença, que o queijo não pode esperar.', d: 'Olha a mercadoria!' },
  lia: { a: 'Se a cor combinar com a vitrine, eu levo.', x: 'Assim não sobra para o tecido.', f: 'Vou forrar os bancos de chita!', d: 'Combina comigo!' },
  nando: { a: 'Eu ponho um som nele e ninguém reconhece.', x: 'Esse eu passo. Estou juntando para uma antena.', f: 'É meu! Hoje mesmo ele ganha um som.', d: 'Escuta esse motor!' },
  bia: { a: 'Carro velho rende foto boa.', x: 'Meu cartão pediu calma.', f: 'Já sei até a legenda da foto.', d: 'Tirem uma foto!' },
  neusa: { a: 'Vim só fazer as contas. Por enquanto.', x: 'Passou do que a conta deixa.', f: 'Abaixo da tabela. Negócio fechado.', d: 'Fiz a conta certa!' },
  jacira: { a: 'Para subir a serra, eu preciso de um que aguente.', x: 'Eu vou a pé mesmo. A serra eu conheço.', f: 'Esse sobe a serra comigo.', d: 'Até a serra!' },
  helena: { a: 'Um dia isso vai para o museu. Eu compro antes.', x: 'A verba do museu acabou aqui.', f: 'Mais uma peça da história do vale. E esta anda!', d: 'Cuidado com a história!' },
};
const PGX = 24.4;
const FRASEC = { // o que o Tião diz de cada um
  bike: '', quad: 'Quatro rodas, nenhum teto e muita coragem. Na lama, ninguém segura.', moto: 'Gasta pouco e passa em qualquer porteira. Leva pouco também, eu já aviso.', picape: 'Picape de trabalho! Já carregou até piano. Quem reclamou foi o piano.', caju: 'O carrinho de todo mundo! Meu tio teve um. Meu vizinho teve o mesmo.',
  trator: 'Trator não corre, trator chega. Ara e planta três fileiras de uma vez.', garoa: 'Rega três fileiras sem você molhar o pé. Eu molhei, mas foi curiosidade.', capivara: 'A Capivara! Mansa, espaçosa e gosta de um banho.', onca: 'Tração nas quatro. Se atolar, me chame: eu quero ver.', gt: 'Este aqui passou por mim ontem. Eu só vi hoje.', colheitadeira: 'Colhe três fileiras e ainda penteia a terra.', caminhao: 'Setecentos produtos por viagem! É quase uma mudança.',
};
const Pregao = Object.assign(Object.create(Lote), {
  Z: 7.3, XS: [[73.3], [71.6, 75], [71.2, 73.3, 75.4]].map(L => L.map(x => x + PGX)), LN: [69.1 + PGX, 5.9], O: [72.4 + PGX, 9.2], GR: { garoa: 1, colheitadeira: 1, caminhao: 1 }, NAO: { bike: 1, heli: 1, carreta: 1 },
  K: [], lo: null, ch: '', t: 0, fila: null, res: null, v: 0, foi: {}, c: null,
  // ---------- o que vai a leilão ----------
  tem: () => !!(S && S.made && S.prg) && !Visita.on,
  aberto: () => S.time >= 7 && S.time < 20, hoje() { const q = S.prg.q; return !q || S.day >= q[0]; }, lista() { return S && S.prg && S.prg.q ? S.prg.q[1] : []; },
  meta() { const m = MISSIONS[S.mi]; return m && VEH_BY[m.k] && !S.veh[m.k] && !this.NAO[m.k] ? m.k : ''; },
  pode(v) { return !S.veh[v.id] && !v.rz && !this.NAO[v.id] && Zero.trava('veh', v.id) !== 'Sem pátio de máquinas'; },
  sorteia(d, menos) {
    const r = mulberry32(d * 7919 + (S.farm || '').length * 131 + 17), A = VEHS.filter(v => this.pode(v)).sort((a, b) => a.lv - b.lv), M = this.meta(), L = [], G = () => L.some(v => this.GR[v.id]), po = v => { if (v && !L.includes(v) && !(this.GR[v.id] && (G() || L.length > 1))) L.push(v); }; if (M && A.includes(VEH_BY[M])) po(VEH_BY[M]);
    const N = A.filter(v => v.lv <= S.lv + 1 && !(menos || []).includes(v.id)); while (N.length && L.length < (G() ? 2 : 3)) po(N.splice(Math.floor(r() * N.length), 1)[0]); for (const v of A) if (L.length < (G() ? 2 : 3)) po(v);
    return L.slice(0, G() ? 2 : 3).sort((a, b) => a.p - b.p).map(v => { const B = [1, 2, 4, 8], a = B.splice(Math.floor(r() * 4), 1)[0], b = r() < 0.5 ? B[Math.floor(r() * 3)] : 0; return [v.id, a | b, r() < 0.45 ? v.pc : Math.floor(r() * PAINTS.length)]; });
  },
  // os carros esperam. Só troca quando um deles já é da pessoa, ou quando a meta pede outro
  confere() {
    if (!this.tem() || Duo.socio() || Cap.on) return; const p = S.prg, q = p.q, M = this.meta(); if (!q) { p.q = [S.day, this.sorteia(S.day)]; return; } if (q[1].every(l => this.pode(VEH_BY[l[0]])) && (q[1].length || this.vz === S.day) && (!M || !this.pode(VEH_BY[M]) || q[1].some(l => l[0] === M))) return; this.vz = S.day; p.q = [q[0], this.sorteia(q[0])];
  },
  vira(menos) { S.prg.q = [S.day + 1, this.sorteia(S.day + 1, menos)]; },
  // sem veículo de carga, a lona guarda um presente
  consolo: () => !S.veh.caju && !VEHS.some(v => v.cap && v.id !== 'bike' && S.veh[v.id]),
  // ---------- preços ----------
  novo(i) { const l = this.lista()[i]; return VEH_BY[l[0]].p; }, vale(i) { const l = this.lista()[i]; return VEH_BY[l[0]].p * (1 - 0.07 * CONS.filter(c => l[1] & c.b).length); },
  base(i) { return Real.redondo(this.vale(i) * 0.25); },
  passo(v) { const p = Math.pow(10, Math.floor(Math.log10(v))), m = v / p; return p * (m < 1.5 ? 0.1 : m < 3 ? 0.2 : m < 6 ? 0.5 : 1); }, // cada lance sobe perto de 10%
  gente() { const r = mulberry32(S.prg.q[0] * 977 + 5), L = Object.keys(FALAC).filter(id => VIZ[id]), Q = []; while (Q.length < 3) Q.push(L.splice(Math.floor(r() * L.length), 1)[0]); return Q; },
  rivais(i) { const r = mulberry32(S.prg.q[0] * 613 + i * 97 + 3), v = this.vale(i) * (1 - 0.05 * Math.min(4, S.prg.k || 0)), F = [0.36 + r() * 0.08, 0.46 + r() * 0.1, 0.6 + r() * 0.16]; for (let k = 2; k > 0; k--) { const j = Math.floor(r() * (k + 1)); [F[k], F[j]] = [F[j], F[k]]; } const G = this.gente(), Q = G.map((id, k) => ({ id, lim: v * F[k], on: 1 })).filter(q => !this.foi[q.id]); if (Q.length === 1) Q[0].lim = Math.max(Q[0].lim, v * 0.5); return Q; },
  // sem a pessoa na disputa, leva quem tem o maior limite, um lance acima do segundo
  rapido(i) { const L = this.rivais(i).sort((a, b) => b.lim - a.lim), s = L[1] ? L[1].lim : 0; let v = this.base(i); while (v + this.passo(v) <= Math.min(s, L[0].lim)) v += this.passo(v); return { q: L[0].id, v }; },
  // ---------- os carros no pátio ----------
  poe(id, u, pc, x, z) { const c = new Car(id, PAINTS[pc]); if (u) c.est(u); c.anim(0.001, 0, 0); c.g.position.set(x, 0, z); scene.add(c.g); const m = Laco.med(id); return { id, u, pc, c, x, z, ry: 0, v: 0, w: m.w, l: m.l, z1: m.z1, col: addCol(x, z, m.w / 2, m.l / 2) }; },
  solta(K) { if (!K) return; if (K.col) { delCol(K.col); K.col = null; } if (K.c) scene.remove(K.c.g); if (K.m) scene.remove(K.m); K.fora = 1; },
  limpaTudo() { for (const K of this.K) this.solta(K); this.solta(this.lo); this.K = []; this.lo = null; this.ch = ''; this.fila = null; },
  xs(n) { return this.XS[n - 1] || []; },
  // um por vez, e só com a pessoa por perto: carro montado demora mais que um quadro
  ronda(dt) {
    if ((this.t -= dt) > 0) return; this.t = 0.24; if (Cap.on || !S) return; if (S.prg && !S.seen.pgm && this.tem() && !Duo.socio()) { const a = S.prg.q; S.seen.pgm = 1; if (a && S.lv >= 2) { message('tiao', 'Mudei o leilão de lugar! Carro limpo na frente da lavra não durava uma manhã: era pó de pedra no vidro todo dia. Agora é no Pátio de Leilões, na entrada da cidade, logo depois da capela. Tem até arquibancada!', 1); note({ app: 'mensagens', t: 'O leilão mudou de lugar', x: 'Agora é na entrada da cidade.', f: () => this.ir() }); } } this.confere(); const ver = this.tem() && !Dentro.on && Math.abs(P.x - 72 - PGX) < 42; if (!ver) { if (this.ch) this.limpaTudo(); return; } const L = this.lista(), lo = this.consolo(), ch = JSON.stringify([S.prg.q, lo]); if (ch !== this.ch) { this.limpaTudo(); this.ch = ch; const X = this.xs(L.length); this.fila = L.map((l, i) => () => this.K.push(this.poe(l[0], l[1], l[2], X[i], this.Z))); if (lo) this.fila.push(() => { this.lo = this.lona(); }); }
    if (this.fila && this.fila.length) this.fila.shift()(); this.pinta();
  },
  tudo() { this.t = 0; while (this.fila && this.fila.length) this.fila.shift()(); },
  lona() { const [x, z] = this.LN, m = mesh(geo('pr_lona'), MAT.std); m.position.set(x, 0, z); scene.add(m); return { m, x, z, col: addCol(x, z, 0.92, 1.5) }; },
  // a placa pendurada diz se o leilão é hoje ou amanhã
  pinta() { const m = this.av; if (!m) return; const k = !this.lista().length ? '' : this.hoje() ? this.aberto() ? 'HOJE' : 'ABRE ÀS 7' : 'AMANHÃ'; if (m.userData.k === k) return; m.userData.k = k; const c = m.material.map.image, g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); if (k) { const w = pxW(k, F5) + 12, x0 = Math.round((c.width - w) / 2); g.save(); g.translate(x0, 0); pxPlate(g, w, c.height, k === 'HOJE' ? '#e5533f' : '#fff3d6', '#43230f', k === 'HOJE' ? '#ff9a7a' : '#ffffff', k === 'HOJE' ? '#a83226' : '#d8b98a'); pxText(g, k, w / 2, 10, k === 'HOJE' ? '#ffffff' : '#6b3a1c', F5); g.restore(); } m.material.map.needsUpdate = true; },
  // ---------- andar com um carro ----------
  passoK(dt) { // quem está dentro anda junto
    const c = this.c; for (const K of this.K.concat(this.lo ? [this.lo] : [])) { if (!K.c || K.fora) continue; K.c.g.position.set(K.x, 0, K.z); K.c.g.rotation.y = K.ry; if (!K.anda) K.c.anim(dt, 0, 0); const q = K.quem; if (!q || !c) continue; const s = assento(K.id); if (!s) continue; senta(_pgO, s, K.x - this.O[0], 0, K.z - this.O[1], K.ry); if (q === 'eu') Object.assign(c.senta, { x: _pgO.position.x, y: _pgO.position.y, z: _pgO.position.z, ry: K.ry }); else { const a = c.A[q]; if (a) { a.x = _pgO.position.x; a.y = _pgO.position.y; a.z = _pgO.position.z; a.ry = K.ry; a.sit = 1; a.olha = 0; } } }
  },
  // pts em coordenadas do mapa. O caminho é uma curva só, e o carro acelera e freia dentro dela
  vai(c, K, pts, v, para) {
    if (K.col) { delCol(K.col); K.col = null; } const C = new THREE.CatmullRomCurve3([[K.x, K.z], ...pts].map(p => new THREE.Vector3(p[0], 0, p[1])), false, 'centripetal'), L = C.getLength(); let s = 0, ry = K.ry; K.anda = 1; return c.faz(dt => {
      K.v += clamp(v - K.v, -4 * dt, 2.6 * dt); if (para) K.v = Math.min(K.v, Math.max(0.35, (L - s) * 1.6)); s = Math.min(L, s + K.v * dt); const u = s / L; C.getPointAt(u, _pgV); K.x = _pgV.x; K.z = _pgV.z; C.getTangentAt(Math.min(0.999, u), _pgV); const a = Math.atan2(_pgV.x, _pgV.z), d = angTo(ry, a); ry += d * Math.min(1, dt * 7); K.ry = ry; K.c.anim(dt, K.v, clamp(d * 3, -1, 1)); this.passoK(0); if (s < L) return false; K.v = para ? 0 : K.v; K.anda = 0; return true;
    });
  },
  porta(K, c, lado) { const s = lado || -1; return [K.x + s * (K.w / 2 + 0.36) - this.O[0], K.z + 0.25 - this.O[1]]; },
  // o caminho até a estrada. le: para a cidade. Do contrário, para o lado da fazenda
  rua(K, le) { const gx = clamp(K.x, 72.9 + PGX, 74.3 + PGX); return [[K.x + (gx - K.x) * 0.25, 9.6], [gx, 11.6], [gx, 13.4], ...(le ? [[gx + 1.5, 15.7], [gx + 5, 16.7], [gx + 13, 16.8], [gx + 17, 16.8]] : [[gx - 1.2, 14.3], [gx - 5, 14.5], [gx - 13, 14.5], [gx - 19, 14.5]])]; },
  async embora(c, K, id) { // o vizinho entra, buzina e vai para a cidade
    const a = c.A[id], d = a && a.x + this.O[0] > K.x ? 1 : -1, [x, z] = this.porta(K, c, d); if (a) { await a.vai(x, Math.max(z, 1.1), 0, { v: 3.4 }); await a.vai(x, z, d * -1.5, { v: 3 }); K.quem = id; if (!assento(K.id)) a.some(); } Snd.play('porta'); await c.espera(0.35); if (a) say(() => K.fora ? null : [K.x, K.z], FALAC[id].d); if (K.id !== 'quad' && K.id !== 'moto') Snd.play('buzina'); await this.vai(c, K, this.rua(K, 1), 6.4); if (a) c.sai(id); this.solta(K);
  },
  // ---------- a ficha do carro ----------
  estado(u) { return `<div class="lcs">${CONS.map(q => `<span class="${u & q.b ? 'ru' : ''}">${svg(u & q.b ? 'x' : 'ok')}${{ 1: 'Motor', 2: 'Lataria', 4: 'Pneu e farol', 8: 'Pintura' }[q.b]}</span>`).join('')}</div>`; },
  ficha(c, i) {
    const [id, u, pc] = this.lista()[i], v = VEH_BY[id], b = this.base(i), fa = S.cash < b; $('stage').classList.add('leil'); Snd.play('abre');
    return new Promise(r => { sheet(`<div class="lcf"><i>${img('v:' + id + ':' + pc + ':' + u)}</i><div class="lct"><h2>${v.nm}</h2><small>${v.cap ? `Leva ${fmt(v.cap)} · ` : ''}${veloz(v)}</small>${this.estado(u)}</div><div class="lcv"><small>Um novo custa</small><s>${rs(v.p)}</s><small>Lance inicial</small><b>${rs(b)}</b></div><div class="leb"><button class="btn go ${fa ? 'dis' : ''}" data-s="d" ${fa ? 'aria-disabled="true"' : 'data-ok="1"'}>${fa ? 'Falta ' + rs(b - S.cash) : 'Disputar'}</button><button class="btn" data-s="p" data-v="1" ${fa ? 'data-ok="1"' : ''}>${fa ? 'Ver quem leva' : 'Deixar passar'}</button></div></div>`, { c: 'leis', lock: 1, f: k => { if (k === 'd' && fa) { Snd.play('erro'); return; } if (k !== 'd' && k !== 'p') return; closeSheet(); this.fc = 0; if (k === 'p') $('stage').classList.remove('leil'); r(k); } }); this.fc = clamp(Stage.ret($('sheet-b')).h / Stage.h, 0, 0.5); });
  },
  // ---------- a disputa: o que é diferente do leilão de terrenos ----------
  pensa(s) {
    const g = this.g, n = this.prox(1); for (const r of g.L) if (r.on && r.id !== g.q && r.lim < n) { r.on = 0; if (g.n) setTimeout(() => { if (this.g === g && !g.fim) { g.c.balao(r.id, FALAC[r.id].x); const a = g.c.A[r.id]; if (a) a.faz('triste', '', 1.6); } }, 700 + Math.random() * 500); } const L = g.L.filter(r => r.on && r.id !== g.q); g.re = null; this.mostra(); if (!L.length) return; if (g.q && g.q !== 'eu' && !g.par && Math.random() > (g.eu ? 0.3 : 0.55)) return;
    const r = L[(Math.random() * L.length) | 0], fo = r.lim > this.prox(2) * 1.1 && Math.random() < 0.25; g.re = { r, t: s || (g.q === 'eu' ? 1 + Math.random() * 3.8 : 2 + Math.random() * 2.6), v: this.prox(fo ? 2 : 1) };
  },
  anda(dt) {
    const g = this.g; if (!g || g.fim || mode !== 'sheet') return; if (g.re && (g.re.t -= dt * (g.par ? 3 : 1)) <= 0) { const q = g.re; g.re = null; this.lance(q.r.id, q.v); this.pensa(); return; } if (!g.q) return; g.t += dt * (g.par ? 2.4 : 1); const T = g.q === 'eu' ? 2 : 2.8; if (g.t < T + (g.f ? 0 : 0.5)) return; if (g.f === 2 && !g.eu) { if (!g.av) { g.av = 1; g.c.balao('tiao', 'E você? Eu seguro o martelo!'); } g.t = 0; return; }
    g.t = 0; g.f++; const a = g.c.A.tiao; if (a) a.faz('usa', 'martelo', 0.5); Snd.play('martelo'); g.c.balao('tiao', ['', 'Dou-lhe uma!', 'Dou-lhe duas!', 'Dou-lhe três!'][g.f]); this.mostra(); if (g.f === 3) this.acaba(g.q);
  },
  acaba(q) { const g = this.g; if (g.fim) return; g.fim = 1; if (q === 'eu' && S.cash < g.v) q = 'nada'; this.v = g.v; setTimeout(() => { if (sheetOn && $('sheet-b').classList.contains('leis')) closeSheet(); $('stage').classList.remove('leil'); g.alt = 0; if (this.g === g) this.g = null; g.r(q); }, q === 'nada' ? 0 : 900); },
  // ---------- convite ----------
  convite() {
    if (!this.tem()) { toast('O leilão é de quem cuida desta fazenda.'); return; } if (P.veh) { exitCar(); if (P.veh) return; } this.confere(); const L = this.lista(), hj = this.hoje(), ab = this.aberto(), lo = this.consolo(), tr = Zero.trava('veh', 'quad'); Snd.play('ui');
    if (!L.length) { Viz.mostra(Viz.painel('tiao', 'Você já tem de tudo que passa por este pátio! Hoje eu só tenho conversa. Conversa eu não leiloo.', '<button class="btn go" data-s="x">Até mais</button>', '', 'feliz'), () => closeSheet()); return; }
    if (hj && ab) { const q = Duo.leiloa(); if (q) { toast(q + ' está em um leilão agora. Espere um pouquinho.'); Snd.play('erro'); return; } }
    const cart = L.map(([id, u, pc], i) => `<div><i>${img('v:' + id + ':' + pc + ':' + u)}</i><b>${VEH_BY[id].nm}</b><span>Conserto: ${[[1, 'motor'], [2, 'lataria'], [4, 'pneu'], [8, 'pintura']].filter(c => u & c[0]).map(c => c[1]).join(' e ')}</span><em><small>a partir de</small> ${rs(this.base(i))}</em></div>`).join(''), T = hj ? ab ? ['Leilão de hoje', 'Três vizinhos também querem. Quem dá o lance maior fica com o carro.'] : ['O martelo descansa', 'O leilão é das 7 h às 20 h. Estes três esperam por você.'] : ['Amanhã tem mais', 'Estes entram no próximo leilão. Dá tempo de juntar dinheiro.']; if (L.length < 3) T[1] = T[1].replace('Estes três esperam', L.length > 1 ? 'Estes dois esperam' : 'Este espera');
    sheet(`<div class="prf lec"><div class="nth"><div><h2>${T[0]}</h2><small>Pátio de Leilões · você tem ${rst(Math.max(0, S.cash))}</small></div><button class="btn" data-s="x" data-v="1" aria-label="Fechar">${svg('x')}</button></div><p class="prft">${T[1]}</p><div class="lcl n${L.length}">${cart}</div>${tr ? `<p class="prfe">${svg('casa')}Antes, faça um lugar para guardar o carro: a garagem, em Construir.</p>` : hj && ab && lo ? `<p class="prfe">${svg('presente')}Não ficou com nenhum? O Tião não deixa ninguém voltar a pé.</p>` : ''}${tr ? '<button class="btn go" data-ok="1" data-s="faz">Voltar para a fazenda</button>' : hj && ab ? '<button class="btn go" data-ok="1" data-s="vai">Participar do leilão</button>' : '<button class="btn go" data-ok="1" data-s="x">Até lá</button>'}</div>`, { c: 'prfs', f: k => { closeSheet(); if (k === 'vai') this.comeca(); else if (k === 'faz') { const q = Sitio.pt('casa', 0, 3); Onibus.vai(q[0], q[1], 'fazenda'); } } });
  },
  comeca() { this.t = 0; this.ronda(0.01); this.tudo(); Cap.abre('tiao', 'pregao', 0); },
  // ---------- o carro é da pessoa ----------
  entrega(R) {
    const { id, u, pc, v } = R; if (S.veh[id]) return; S.veh[id] = { pc, x: 70.6 + PGX, z: 14.5, ry: -Math.PI / 2, cargo: {}, g: R.g || 0.5, u }; if (v) { cash(-v, 'inv', { w: VEH_BY[id].nm + ', usado', x: 'Leilão do Tião' }); S.st.spent = cent((S.st.spent || 0) + v); stat('arrematou', 1); } addXp(Math.round(10 + Math.pow(Real.velho(VEH_BY[id]) * 0.4, 0.5))); Ev.emit('buy', { kind: 'veh', id, us: 1 }); P.x = 70.6 + PGX; P.z = 14.5; enterCar(id); saveLocal();
  },
  // o guia das metas: até o pátio
  // o usado vale mais a pena enquanto o novo está trancado ou caro demais
  melhor(k) { const v = VEH_BY[k]; return this.tem() && !S.veh[k] && !this.NAO[k] && !offer('veh', k).vem && (S.lv < Degrau.lvV(v) || S.cash < v.p); },
  guia(k, nm, pra) {
    const T = Guia.toque(), q = Guia.antes('veh', k, nm[0].toUpperCase() + nm.slice(1)), P0 = pra ? pra + ' ' : ''; if (q) return q; const v = VEH_BY[k].p * 0.5; if (k !== 'quad' && S.cash < v) return Guia.dinheiro(v, nm + (/^a /.test(nm) ? ' usada' : ' usado'));
    if (!this.hoje()) return Guia.campo(null, P0 + 'O próximo leilão do Tião é amanhã.'); if (!this.aberto()) return Guia.campo(null, P0 + 'O leilão do Tião abre às 7 h.'); return Guia.fora(() => Guia.poi('leilao', P0 + 'O Tião leiloa carros usados na entrada da cidade, logo depois da capela.', T + ' Leilão.'));
  },
  faixa() { if (!this.tem() || !this.lista().length || !VEHS.some(v => this.pode(v))) return ''; const L = this.lista(), l = L[L.length - 1]; return `<button class="row lcr" data-a="ga" data-id="leilao">${img('v:' + l[0] + ':' + l[2] + ':' + l[1])}<div class="tx"><b>Leilão de usados${this.hoje() ? this.aberto() ? ', hoje' : ', das 7 h às 20 h' : ', amanhã'}</b><span>Lances a partir de ${rs(Math.min(...L.map((q, i) => this.base(i))))}, na entrada da cidade.</span></div>${svg('seta')}</button>`; },
  ir() { if (Phone.on) Phone.close(true); if (sheetOn) closeSheet(); goPlace('leilao'); },
});
const _pgO = new THREE.Object3D(), _pgV = new THREE.Vector3();
{
  model('pr_lona', g => { const c = [0x3f6f9a, 0x6a9cc8], d = [0x355f86, 0x5a8ab4]; g.b(1.72, 0.74, 2.8, 0, 0, 0, c, { r: 0.14 }); g.b(1.42, 0.62, 1.6, 0, 0.66, -0.2, c, { r: 0.2 }); g.b(1.3, 0.12, 0.8, 0, 0.7, 0.92, c, { r: 0.05, rx: 0.1 }); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) g.b(0.05, 0.6, 0.1, s * 0.87, 0.02, -1.14 + i * 0.56, d, { r: 0 }); for (let i = 0; i < 4; i++) g.b(0.1, 0.6, 0.05, -0.6 + i * 0.4, 0.02, 1.41, d, { r: 0 }); g.b(0.06, 1.3, 0.06, 0.36, 0.05, 0.62, 0xe8dcb8, { r: 0, rx: 0.02 }); for (const z of [-0.62, 0.5]) { g.b(1.76, 0.05, 0.05, 0, 0.72, z, 0xe8dcb8, { r: 0 }); for (const s of [-1, 1]) { g.b(0.05, 0.7, 0.05, s * 0.89, 0.04, z, 0xe8dcb8, { r: 0 }); g.b(0.16, 0.12, 0.16, s * 0.98, 0, z, [0x8a847c, 0xc8c0b6], { r: 0.03 }); } } g.b(0.34, 0.24, 0.03, -0.34, 0.78, 0.62, [0xe8d8a8, 0xf6e8c0], { r: 0, rz: 0.2 }); g.ao(0.6, 0.9); });
  model('pr_mastro', g => { g.c(0.06, 0.08, 2.9, 0, 0, 0, [0x7a4a2a, 0xb87a48], { seg: 8 }); g.s(0.11, 0, 2.96, 0, 0xf2b62a, { det: 1 }); g.b(0.3, 0.14, 0.3, 0, 0, 0, PAL.stoneD, { r: 0.03 }); });
  model('pr_varal', g => { const C = [0xe5533f, 0xffd23f, 0x3f86c9, 0xfffaf0, 0x4fae5a]; for (let i = 0; i < 9; i++) { const u = (i + 0.5) / 9, x = -1.95 + u * 3.9, y = 2.72 - Math.sin(u * Math.PI) * 0.34; g.b(0.45, 0.03, 0.03, x, y, 0, 0x6a4a30, { r: 0, rz: Math.cos(u * Math.PI) * -0.24 }); g.b(0.24, 0.2, 0.03, x, y - 0.21, 0, C[i % 5], { r: 0 }); g.b(0.12, 0.09, 0.03, x, y - 0.29, 0, C[i % 5], { r: 0 }); } });
  model('pr_faixa', g => { g.b(3.0, 0.92, 0.05, 0, 0.1, 0, 0xfff3d6, { r: 0 }); g.b(3.0, 0.07, 0.06, 0, 0.1, 0.005, 0xe5533f, { r: 0 }); g.b(3.0, 0.07, 0.06, 0, 0.95, 0.005, 0xe5533f, { r: 0 }); for (const x of [-1.46, 1.46]) for (const y of [0.2, 0.88]) g.b(0.05, 0.05, 0.08, x, y, 0, 0x6a4a30, { r: 0 }); });
  model('pr_pneus', g => { for (const [x, y, z, a] of [[0, 0, 0, 0], [0.05, 0.22, 0.02, 0], [-0.03, 0.44, 0, 0], [0.86, 0, 0.1, 0]]) { g.c(0.42, 0.42, 0.21, x, y, z, y % 0.44 ? 0x2c2c36 : 0x22222a, { seg: 14 }); g.c(0.2, 0.2, 0.215, x, y, z, 0x4a4a56, { seg: 12 }); } for (let i = 0; i < 3; i++) g.blob(0.13, 0.86 + (i - 1) * 0.14, 0.26 + (i % 2) * 0.05, 0.1, [0x3f8f3f, 0x7dbb48], { det: 1, amp: 0.4, seed: i }); g.s(0.09, 0.8, 0.42, 0.16, 0xffd23f, { det: 1 }); g.s(0.08, 0.98, 0.38, 0.12, 0xf0629a, { det: 1 }); g.ao(0.6, 0.9); });
  // o barracão de trás: quatro esteios, telha de zinco e a placa comprida. É ele que faz o lugar parecer um leilão, e não um estacionamento
  model('pr_barracao', g => {
    const W = [0x6a4228, 0xa8703e], ZN = [[0x35607e, 0x4f86a8], [0x2f5670, 0x467a9c], [0x3b6888, 0x5890b2], [0x335c78, 0x4b80a2]]; g.b(7.2, 0.09, 2.3, 0, 0, -0.1, [0x8d857c, 0xb8b0a4], { r: 0.02 }); for (const x of [-3.4, -1.15, 1.15, 3.4]) { g.b(0.17, 2.55, 0.17, x, 0.05, 0.82, W, { r: 0.01 }); g.b(0.17, 2.1, 0.17, x, 0.05, -1.08, W, { r: 0.01 }); g.b(0.3, 0.14, 0.3, x, 0.05, 0.82, PAL.stoneD, { r: 0.02 }); }
    g.b(7.1, 0.15, 0.13, 0, 2.52, 0.82, W, { r: 0 }); g.b(7.1, 0.14, 0.13, 0, 2.08, -1.08, W, { r: 0 }); g.b(7.0, 1.3, 0.09, 0, 0.12, -1.02, [0x2f5f8a, 0x4a86b8], { r: 0 }); for (let i = 0; i < 14; i++) g.b(0.05, 1.3, 0.03, -3.3 + i * 0.508, 0.12, -0.96, 0x2a567e, { r: 0 }); g.b(7.0, 0.12, 0.12, 0, 1.4, -1.0, 0xfff3d6, { r: 0 });
    g.push(0, 2.45, -0.12, 0, 1, 0.2); for (let i = 0; i < 9; i++) { const x = -3.44 + i * 0.86; g.b(0.87, 0.05, 2.7, x, i % 2 * 0.02, 0, ZN[i % 4], { r: 0 }); for (let j = 0; j < 4; j++) g.b(0.06, 0.035, 2.7, x - 0.32 + j * 0.215, 0.045 + i % 2 * 0.02, 0, shade(ZN[i % 4][1], j % 2 ? 1.1 : 0.88), { r: 0 }); } g.pop();
    // dentro: mesa de papéis, cadeiras, pneus na parede e o quadro das chaves
    g.b(1.3, 0.07, 0.56, -2.3, 0.62, -0.42, [0x8a5030, 0xc08a4a], { r: 0.01 }); for (const x of [-2.85, -1.75]) g.b(0.09, 0.56, 0.46, x, 0.08, -0.42, W, { r: 0 }); g.b(0.3, 0.03, 0.24, -2.5, 0.69, -0.4, 0xfffaf0, { r: 0, ry: 0.2 }); g.b(0.24, 0.16, 0.18, -2, 0.69, -0.42, 0x2f7a5a, { r: 0.01 }); g.b(0.8, 0.5, 0.05, 0.1, 0.72, -0.95, 0xe8d8a8, { r: 0 }); for (let i = 0; i < 8; i++) g.b(0.05, 0.13, 0.03, -0.2 + (i % 4) * 0.2, 0.8 + ((i / 4) | 0) * 0.22, -0.91, [0xf2b62a, 0xc4ccd8][i % 2], { r: 0 });
    for (const [x, y, r] of [[1.75, 0.62, 0.38], [2.6, 0.62, 0.38], [2.18, 0.12, 0.3]]) { g.c(r, r, 0.17, x, y, -0.86, 0x2c2c36, { seg: 14, axis: 'z' }); g.c(r * 0.46, r * 0.46, 0.18, x, y, -0.86, 0x59596a, { seg: 12, axis: 'z' }); } g.ao(0.5, 0.86);
  });
  model('pr_letreiro', g => { g.b(4.7, 0.96, 0.1, 0, 0, 0, [0x8a3a22, 0xc8482e], { r: 0.02 }); g.b(4.5, 0.76, 0.05, 0, 0.1, 0.05, 0xfff3d6, { r: 0 }); for (const x of [-1.9, 1.9]) g.b(0.1, 0.5, 0.1, x, -0.42, -0.03, 0x5b3a26, { r: 0 }); for (let i = 0; i < 11; i++) for (const y of [0.05, 0.9]) g.s(0.05, -2.2 + i * 0.44, y, 0.08, 0xffd878, { det: 0, glow: 1.6 }); });
  // a arquibancada, virada para os carros: três degraus de tábua
  model('pr_arquib', g => { const W = [0x7a4a2a, 0xb87a48], T = [[0xb98048, 0xe4b87c], [0xa8703e, 0xd4a468], [0xc48c52, 0xeec48a]]; for (let i = 0; i < 3; i++) { const y = 0.26 + i * 0.3, z = 0.56 - i * 0.56; g.b(3.9, 0.08, 0.5, 0, y, z, T[i], { r: 0 }); g.b(3.9, 0.05, 0.03, 0, y + 0.015, z + 0.25, shade(T[i][1], 0.72), { r: 0 }); for (const x of [-1.8, 0, 1.8]) g.b(0.12, y, 0.12, x, 0, z, W, { r: 0 }); } for (const x of [-1.8, 0, 1.8]) g.b(0.09, 0.09, 1.7, x, 0.2, 0, W, { r: 0, rx: 0.42 }); g.b(3.9, 0.07, 0.07, 0, 1.36, -0.82, W, { r: 0 }); for (const x of [-1.88, 0, 1.88]) g.b(0.09, 1.4, 0.09, x, 0, -0.82, W, { r: 0 }); g.b(0.34, 0.05, 0.26, -1.1, 0.64, 0, [0xc8364a, 0xe8586a], { r: 0 }); g.c(0.09, 0.08, 0.13, 0.9, 0.34, 0.56, 0xfffaf0, { seg: 8 }); g.ao(0.5, 0.88); });
  // ---------- no mapa: o chão, a porteira aberta na cerca e o que fica sempre ali. Campo chama os dois ----------
  Object.assign(Pregao, {
    // onde o sorteio do campo não põe árvore nem moita
    vaga: (x, z) => x > 92.7 && x < 105 && z > -1.6 && z < 12.2,
    chao() { dirt(93.7, 0.9, 104.2, 11.1, 0.4); dirt(71.7 + PGX, 10.4, 75.5 + PGX, 13.8, 0.2); },
    planta() {
      const X = PGX, G = new THREE.Group(), bota = (nm, x, z, o, y) => { const m = mesh(geo(nm), MAT.std); m.position.set(x, y || 0, z); if (o) m.rotation.y = o; G.add(m); return m; }; for (const x of [71.55 + X, 75.65 + X]) { bota('pr_mastro', x, 12.4); addCol(x, 12.4, 0.12, 0.12); } bota('pr_varal', 73.6 + X, 12.4); bota('pr_faixa', 69.6 + X, 12.5); bota('cap_pulpito', 69.2 + X, 9.9); addCol(69.2 + X, 9.9, 0.42, 0.26);
      bota('pr_barracao', 98.6, 2.6); addCol(98.6, 1.5, 3.6, 0.3); addCol(96.3, 2.2, 0.7, 0.32); for (const x of [95.2, 97.45, 99.75, 102]) addCol(x, 3.42, 0.14, 0.14); bota('pr_letreiro', 98.6, 3.6, 0, 2.86); bota('pr_arquib', 102.9, 7.3, -Math.PI / 2); addCol(102.8, 7.3, 0.86, 1.95); bota('pr_pneus', 103.2, 2.9); addCol(103.65, 2.95, 0.85, 0.42); World.scene.add(G);
      const T = (t, x, y, z, c, q) => { const m = signMesh(pxW(t, F5) + 6, 13, (g, W) => pxText(g, t, W / 2, 10, c, F5)); m.position.set(x, y, z); World.scene.add(m); pinSign(m); return m; }; T('LEILÃO', 69.6 + X, 0.54, 12.55, '#c03a2a'); T('PÁTIO DE LEILÕES', 98.6, 3.36, 3.72, '#8a2f1c'); const a = this.av = signMesh(54, 13, () => { }); a.position.set(69.2 + X, 0.5, 10.2); World.scene.add(a); pinSign(a); Campo.luz.push([73.6 + X, 11.6, 2.4, 1.5], [69.4 + X, 9.6, 2, 1.4], [98.6, 4.4, 3.6, 1.9]);
    },
  });
  const on = () => Pregao.tem() && !Oficio.on && !Lenha.J; POI.push({ id: 'leilao', x: 72.2 + PGX, z: 10.7, r: 2.1, rt: 0.6, t: () => 'Leilão', ic: 'martelo', on, f: () => Pregao.convite() });
  PLACES.push(['leilao', 'Leilão de carros', 'martelo', 72.2 + PGX, 11, '#c8362a']); MAPL.cen[0][1].push(['leilao', 'Todo dia, das 7 h às 20 h. Quem dá mais leva']);
  Fazer.L[0][1].push(['Arrematar um veículo no leilão', 'carro usado leilão lance tião barato veículo moto picape trator comprar', 'martelo', '#c8362a', () => Pregao.ir(), () => Pregao.tem() && S.lv >= 2]);
}
// ---------- a cena ----------
CAPH.tiao.pregao = {
  ic: 'pr_faixa', icb: 'martelo', sempulo: 1, h: [7, 20], hc: 11, onde: 'no Pátio de Leilões', cap: { t: 'Quem dá mais?' }, sub: 'Leilão do Tião', curta: 1, mundo: () => Pregao.O, area: [-5.4, -5, 4.6, 3], z: 0.76, alto: 0.7, p: [-1.75, 2.05, Math.PI], a: [-3.2, 0.05, 0.8],
  ini(c) { const G = Pregao; G.c = c; G.foi = {}; G.res = null; G.i = 0; const L = [[-5.05, 0.9, 1.3], [-4.45, 2.1, 1.9], [4.35, -0.7, -1.9]]; G.gente().forEach((id, k) => c.ator(id, ...L[k])); },
  passo(c, dt) { Pregao.anda(dt); Pregao.passoK(dt); }, sai() { const G = Pregao; G.larga(); G.fc = 0; G.c = null; if (G.pux) { scene.remove(G.pux); G.pux = null; } G.limpaTudo(); Snd.engine(false); }, desce: H => H * (Pregao.g && Pregao.g.alt || Pregao.fc || 0),
  async f(c) {
    const G = Pregao, A = c.A.tiao, L = G.lista(), n = L.length, V = id => VIZ[id].nm; A.faz('aceno', '', 1); c.som('sino'); c.foco(-0.6, -0.4);
    await c.fala('tiao', pick(['Chega mais, chega mais! Hoje tem carro com história. Algumas eu até posso contar.', 'Bom dia, vale! Quem dá mais leva, quem dá menos bate palma.', 'O martelo está limpo e os carros estão quase. Vamos começar!']), null, 'feliz');
    for (const id of G.gente().slice(0, S.prg.k === undefined ? 2 : 1)) await c.fala(id, FALAC[id].a); if (!S.seen.prg) { S.seen.prg = 1; await c.fala('tiao', 'É simples: eu mostro o carro, e quem quiser dá um lance. Bati o martelo três vezes, é de quem deu o maior. Só paga quem leva!', null, 'feliz'); }
    for (let i = 0; i < n; i++) {
      const [id, u] = L[i], K = G.K[i], nm = VEH_BY[id].nm; if (!K) continue; G.i = i; c.foco(clamp(K.x - G.O[0] - 0.6, -1.4, 1.6), -0.5); Snd.play('porta'); K.c.ligado = true; await G.vai(c, K, [[K.x, K.z + 0.5], [K.x, K.z + 1.15]], 1.6, 1); c.faisca(K.x - G.O[0], 0.9, K.z - G.O[1] + 1, 0, 8); c.foco(clamp(K.x - G.O[0] - 0.6, -1.4, 1.6), -0.5);
      await c.fala('tiao', `${i ? i === n - 1 ? 'E o último de hoje' : 'O próximo' : 'O primeiro de hoje'}: ${nm}! ${FRASEC[id] || VEH_BY[id].ds} ${u & 1 ? 'O motor tosse um pouco.' : u & 2 ? 'Levou uma batidinha.' : u & 4 ? 'O pneu está cansado.' : 'A pintura já viu muito sol.'}`, null, 'feliz'); c.foco(clamp(K.x - G.O[0] - 0.6, -1.4, 1.6), -0.5);
      let q = await G.ficha(c, i), v = 0; if (q === 'd') { const R = await G.roda(c); q = R; v = G.v; } else q = 'nada'; if (q === 'nada') { const R = G.rapido(i); q = R.q; v = R.v; c.balao(q, rs(v) + '!'); if (c.A[q]) c.A[q].faz('aceno', '', 1); await c.espera(0.9); A.faz('usa', 'martelo', 0.5); c.som('martelo'); await c.espera(0.5); }
      if (q === 'eu') {
        G.res = { id, u, pc: K.pc, v }; c.pago = 1; /* daqui em diante o carro é da pessoa, mesmo que ela saia no meio */ c.som('torcida'); c.faisca(P.x - c.ox, 1.7, P.z - c.oz, 0, 22, { s: 2.2 }); P.body.do('ergue', '', 1.2); const R = G.gente().filter(k => c.A[k]); for (const k of R) c.A[k].faz('palmas', '', 1.8); await c.fala('tiao', `Vendido! ${nm}, por ${rs(v)}, para quem cuida da ${S.farm}! ${CONS.filter(k => u & k.b).length > 1 ? 'Dois consertinhos' : 'Um consertinho'} na garagem, e ninguém mais segura.`, null, 'feliz'); if (R.length) await c.fala(R[R.length - 1], pick(['Lance bonito! Doeu, mas foi bonito.', 'Você queria mais do que eu. Isso conta.', 'Perdi para gente boa. Assim nem dói tanto.']), null, 'feliz'); await this.leva(c, K); return;
      }
      G.foi[q] = 1; await c.fala('tiao', `Vendido para ${V(q)}, por ${rs(v)}!`, null, 'feliz'); if (c.A[q]) await c.fala(q, FALAC[q].f, null, 'feliz'); c.foco(0.4, 0.2); const sai = G.embora(c, K, q); if (i === n - 1) await sai; else await c.espera(2.2);
    }
    c.foco(); if (!G.consolo()) { await c.fala('tiao', G.gente().length && S.prg.k ? 'Hoje não deu de novo, mas o povo já está cansando. Amanhã tem mais!' : 'Hoje não deu, mas amanhã chegam outros três. Carro é igual a ônibus: sempre vem mais um.', null, 'feliz'); return; }
    // ninguém volta a pé
    const K = G.lo; if (!K) return; await c.fala('tiao', 'Ei, ei! Você acha que eu deixo alguém voltar a pé? Vem cá ver uma coisa.', null, 'pensa'); c.foco(-2.6, -1.8); await A.vai(K.x + 1.3 - G.O[0], K.z + 0.8 - G.O[1], -2.2); await c.fala('tiao', 'Esse aqui ninguém quis. Bateu em uma jaca, na descida da serra. A jaca passa bem.', null, 'feliz'); A.faz('usa', '', 0.8); c.som('fita'); await c.espera(0.3);
    { const m = G.pux = K.m, x0 = m.position.x, z0 = m.position.z; K.m = null; const N = G.poe('caju', 15, 2, K.x, K.z); if (K.col) delCol(K.col); G.lo = N; let t = 0; await c.faz(dt => { t = Math.min(1, t + dt / 0.8); const u = smooth(0, 1, t); m.position.set(x0 + u * 1.5, u * 0.7 * (1 - u) * 4, z0 - u * 0.5); m.rotation.z = -u * 0.9; m.scale.set(1 - u * 0.75, 1 - u * 0.75, 1 - u * 0.75); return t >= 1; }); scene.remove(m); G.pux = null; c.som('voo'); c.faisca(N.x - G.O[0], 0.6, N.z - G.O[1] + 0.4, [0xffffff, 0xf0e4c8, 0xd9c49a], 26, { s: 2, up: 1.6, r: 0.1, grow: 1.4, g: 1, l: 0.8, w: 1.6 }); P.body.sente('surpresa', 2.4); await c.espera(0.9); }
    await c.fala('tiao', 'Fuma, anda torto e a porta é de outro carro. Mas anda! Dá para as primeiras entregas. É seu, de graça.', null, 'feliz'); await c.fala('tiao', 'Leve para a sua garagem e conserte com calma, uma parte por vez. Um dia ele fica melhor que novo. Palavra de quem já viu.', null, 'feliz'); G.res = { id: 'caju', u: 15, pc: 2, v: 0, g: 0.4 }; c.pago = 1; await this.leva(c, G.lo);
  },
  // a pessoa entra, dá a partida e sai pela porteira
  async leva(c, K) {
    const G = Pregao, d = K === G.lo ? 1 : -1, [x, z] = G.porta(K, c, d); c.foco(clamp(K.x - G.O[0], -2.4, 1.6), 0.4); if (d < 0) await c.vai(x, 1.1, Math.PI); await c.vai(x, z, d > 0 ? -Math.PI / 2 : Math.PI / 2); c.som('porta'); c.senta = { x: P.x - c.ox, z: P.z - c.oz, y: 0, ry: K.ry }; K.quem = 'eu'; if (!assento(K.id)) P.body.g.visible = false; G.passoK(0); await c.espera(0.5); Snd.engine(true); if (K.u & 1) for (let i = 0; i < 3; i++) { K.c.fu = 0; K.c.fuma(1, 1); await c.espera(0.22); } K.c.ligado = true; c.foco(1, 1.4); c.som('buzina'); for (const k in c.A) c.A[k].faz('aceno', '', 2.4);
    const R = G.rua(K, 0); if (d > 0) R[0] = [71.4 + PGX, 8.7]; await G.vai(c, K, K === G.lo ? [[K.x + 0.25, K.z + 0.8], ...R] : R, 5.4); Snd.engine(false); G.solta(K);
  },
  premia() { }, // nada muda antes de a cena terminar: o carro, o dinheiro e os três de amanhã entram juntos, em depois()
  depois() {
    const G = Pregao, R = G.res, L = G.lista().map(l => l[0]), gr = R && !R.v; G.res = null; S.prg.k = R ? 0 : (S.prg.k || 0) + 1; if (!R) { G.vira(L); saveLocal(); toast('Amanhã tem leilão de novo, com outros carros.'); return; } G.entrega(R); G.vira(L); saveLocal(); Snd.play('nivel'); Confete.solta(gr ? 24 : 50);
    const q = CONS.filter(c => R.u & c.b), ir = () => { if (mode !== 'play') { setTimeout(ir, 500); return; } sheet(`<div class="day unb lcw"><small>${gr ? 'Presente do Tião' : 'Arrematado por ' + rs(R.v)}</small><div class="unf">${img('v:' + R.id + ':' + R.pc + ':' + R.u)}</div><h2>${VEH_BY[R.id].nm} é seu!</h2>${G.estado(R.u)}<p>${VEH_BY[R.id].cap ? `Do jeito que está, leva ${fmt(Gar.cap(R.id))}. ` : ''}${q.length > 1 ? 'Conserte uma parte por vez' : 'Conserte'} na sua garagem, com ${q.some(c => Object.keys(c.m).length) ? 'parafusos, ferro e as próprias mãos' : 'as próprias mãos'}.</p><button class="btn go" data-s="x">Dirigir para casa</button></div>`, { f: () => closeSheet() }); }; setTimeout(ir, 700);
  },
};
