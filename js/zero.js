'use strict';
// ============================================================
// zero.js — a fazenda que começa do zero: nada nasce pronto, cada construção é uma decisão de quem joga
// S.obz existe só em fazendas que começaram assim: { id: 0..1 (obra em andamento) ou 1 (pronta), m: mato já cortado, f: fama, fd: [dia, vendas], v: [dia, vendidos à mão] }
// Fazenda antiga não tem S.obz: Zero.tem() responde sempre sim e tudo continua como era.
// ============================================================
IC.foice = icPx(['x....x.....x', 'xx...xx...xx', '.xx..xx..xx.', '.xx.xxx..xx.', '.xxx.xx.xxx.', '..xx.xx.xx..', '..xxxxxxxx..', '...xxxxxx...', '...xxxxxx...', '....xxxx....', '............', '.xx.xxxx.xx.']);
$('b-cons').innerHTML = svg('martelo') + '<b>Construir</b>';
model('zobra', g => { // canteiro de obra: chão batido, estacas com corda, madeira e tijolo. Medida 1 × 1, esticada no tamanho certo
  g.b(1, 0.03, 1, 0, 0, 0, [0xb98a55, 0xd2a46c], { r: 0 }); g.b(0.94, 0.035, 0.94, 0, 0, 0, 0xc99a62, { r: 0 });
});
model('zestaca', g => { g.b(0.12, 0.72, 0.12, 0, 0, 0, [PAL.woodD, PAL.wood], { r: 0 }); g.b(0.16, 0.12, 0.16, 0, 0.6, 0, 0xe5533f, { r: 0 }); });
model('zcorda', g => { g.b(1, 0.04, 0.04, 0, 0.5, 0, 0xfff3dc, { r: 0 }); });
model('zmadeira', g => { for (let i = 0; i < 6; i++) g.b(1.3, 0.1, 0.16, 0, 0.02 + ((i / 3) | 0) * 0.11, (i % 3 - 1) * 0.19, i % 2 ? PAL.wood : PAL.woodL, { r: 0 }); });
model('ztijolo', g => { for (let j = 0; j < 3; j++) for (let i = 0; i < 3 - (j > 1 ? 1 : 0); i++) g.b(0.28, 0.13, 0.2, -0.3 + i * 0.3 + (j % 2) * 0.1, 0.01 + j * 0.14, 0, i % 2 ? 0xc4694a : 0xb0553a, { r: 0 }); });
model('zposte', g => { g.b(0.16, 1.7, 0.16, 0, 0, 0, [PAL.wood, PAL.woodL], { r: 0 }); });
model('zviga', g => { g.b(1, 0.14, 0.14, 0, 1.64, 0, [PAL.wood, PAL.woodL], { r: 0 }); });
model('zcova', g => { g.c(0.72, 0.78, 0.05, 0, 0, 0, 0x7a4a2c, { seg: 14 }); g.c(0.52, 0.52, 0.06, 0, 0, 0, 0x4a2a1a, { seg: 14 }); for (let i = 0; i < 6; i++) { const a = i * 1.05; g.blob(0.2, Math.cos(a) * 0.98, 0.1, Math.sin(a) * 0.86, [0x8a5535, 0xb98a55], { det: 1, seed: i }); } });
model('zroca', g => { g.b(8, 0.04, 6, 0, 0, 0, 0xc9a068, { r: 0 }); for (let i = 0; i < 6; i++) g.b(7.6, 0.03, 0.12, 0, 0.03, -2.5 + i, 0xb98a55, { r: 0 }); });
model('zpiso', g => { g.b(1, 0.03, 1, 0, 0, 0, 0xddd6c8, { r: 0 }); });

// p preço · lv nível · g quantas marteladas · need o que vem antes · im figura · ds o que muda
const OBZ = [
  { id: 'roca', nm: 'Roça', p: 0, lv: 1, im: 't:arar', ds: 'Um pedaço de terra para plantar.' },
  { id: 'poco', nm: 'Poço', p: 0, lv: 1, g: 8, som: 'terra', tool: 'enxada', im: 'm:poco', ds: 'Água para regar. É só cavar.', ok: 'Água! E limpinha.' },
  { id: 'banca', nm: 'Banca', p: 90, lv: 1, g: 8, im: 'm:banca0', ds: 'Quem passa na estrada para e compra.', ok: 'A banca está aberta. Agora é o povo descobrir.' },
  { id: 'porteira', nm: 'Porteira e cerca', p: 120, lv: 1, g: 6, im: 'm:portal', ds: 'A frente fechada, a calçada e o nome da fazenda na placa.', ok: 'Agora todo mundo sabe o nome desta terra.' },
  { id: 'celeiro', nm: 'Celeiro', p: 320, lv: 2, g: 12, im: 'm:celeiro0', ds: 'Guarda 80 produtos e abre a venda direta.', ok: 'Lugar para guardar e vender no atacado.' },
  { id: 'pasto', nm: 'Curral', p: 560, lv: 3, g: 12, im: 'm:galinheiro', ds: 'Sem curral, os bichos não têm onde morar.', ok: 'O curral está pronto. Já pode trazer bicho!' },
  { id: 'garagem', nm: 'Garagem', p: 850, lv: 3, g: 10, im: 'v:quad:0', ds: 'Para comprar veículos.', ok: 'Lugar para o primeiro veículo.' },
  { id: 'posto', nm: 'Posto de entregas', p: 1800, lv: 4, g: 14, need: 'celeiro', im: 'm:posto', ds: 'Os comércios mandam pedidos e o caminhão vem buscar.', ok: 'Os comércios da cidade já podem mandar pedidos.' },
  { id: 'placa1', nm: 'Placa de patrocínio', p: 1200, lv: 5, g: 6, im: 'm:outdoor', ds: 'Uma marca paga todo dia para aparecer aqui.', ok: 'Placa de pé. As marcas podem anunciar.' },
  { id: 'placa2', nm: 'Segunda placa', p: 6500, lv: 7, g: 8, need: 'placa1', im: 'm:outdoor', ds: 'Espaço para mais uma marca.', ok: 'Mais um espaço para as marcas.' },
  { id: 'placa3', nm: 'Terceira placa', p: 48000, lv: 10, g: 9, need: 'placa2', im: 'm:outdoor', ds: 'Espaço para mais uma marca.', ok: 'Mais um espaço para as marcas.' },
  { id: 'placa4', nm: 'Quarta placa', p: 260000, lv: 14, g: 10, need: 'placa3', im: 'm:outdoor', ds: 'Espaço para mais uma marca.', ok: 'Mais um espaço para as marcas.' },
  { id: 'praca', nm: 'Pracinha', p: 2800, lv: 5, g: 10, im: 'm:floreira', ds: 'Bancos, flores e sombra. Mais gente para na banca.', ok: 'A pracinha ficou uma beleza.' },
  { id: 'maquinas', nm: 'Pátio de máquinas', p: 6000, lv: 6, g: 10, need: 'garagem', im: 'v:trator:3', ds: 'Para trator, colheitadeira e caminhão.', ok: 'Espaço para as máquinas grandes.' },
  { id: 'rancho', nm: 'Rancho dos Peões', p: RANP, lv: RANLV, g: 14, im: 'm:rancho1', ds: 'A equipe descansa e trabalha mais rápido.', ok: 'O rancho está pronto! Entre para melhorar.' },
  { id: 'ponto', nm: 'Ponto de ônibus', p: 4200, lv: 6, g: 8, im: 'm:pontob', ds: 'O ônibus para na sua porta e traz fregueses.', ok: 'O ônibus agora para na sua porta.' },
];
const OBZB = {}; OBZ.forEach(o => OBZB[o.id] = o);
// quantas pessoas já ouviram falar da fazenda
const FAMA = [[0, 'Ninguém conhece a sua fazenda ainda'], [12, 'Os vizinhos já conhecem a sua fazenda'], [42, 'Quem passa na estrada já conhece'], [120, 'A cidade comenta sobre a sua fazenda'], [320, 'O vale inteiro conhece a sua fazenda'], [800, 'A região toda conhece a sua fazenda']];

const Zero = {
  CAIXOTE: 24, pondo: null, fan: [], sit: [], gs: null, gm: null, L: null, job: null, mt: 0,
  on: () => !!(S && S.obz),
  raiz: k => !!(S && S.raiz && S.raiz.d.includes(k)),
  // já existe na fazenda?
  tem(id) {
    if (id === 'fogo' || id === 'quintal') return Livre.existe(id); if (id === 'plantio') return Plantio.existe(); if (this.off(id)) return false; if (!S || !S.obz) return true; if (id === 'casa') return true; if (id === 'patio') id = 'posto'; if (id === 'setas') return S.obz.praca >= 1 && (S.obz.posto >= 1 || Rancho.on()); if (id === 'silo') return has('silo2'); if (id === 'caixadagua') return S.irr.some(Boolean); if (id === 'antena') return !!S.wifi; if (id === 'heli') return !!S.veh.heli; if (id === 'rancho') return Rancho.on(); if (id === 'roca') return S.plots.some(Boolean);
    if (/^p\d+$/.test(id)) return !!S.plots[+id.slice(1)]; if (LOC.fab[id]) return !!S.fact[id]; return S.obz[id] >= 1;
  },
  off: id => !!(S && S.lay && S.lay.off && S.lay.off[id]), calcada: () => !S || !S.obz || ['porteira', 'ponto', 'praca'].some(k => S.obz[k] >= 1),
  ocupa(id) { if (this.pondo === id) return true; if (id === 'plantio') return Plantio.existe(); if (id === 'fogo' || id === 'quintal') return Livre.existe(id); if (this.off(id)) return false; if (S && !S.obz && /^p(8|9|\d\d)$/.test(id)) return !!S.plots[+id.slice(1)]; return !S || !S.obz || this.pondo === id || this.tem(id) || S.obz[id] > 0 || (id === 'patio' && (this.pondo === 'posto' || S.obz.posto > 0)); },
  grade() { if (!S || !S.obz) return; for (let i = 0; i < plotG.length; i++) { const p = plotG[i]; if (p >= 0 && !S.plots[p] && this.pondo !== 'p' + p) plotG[i] = -1; } },
  get ini() { return this._i || (this._i = MISSIONS.findIndex(m => m.k === 'plots')); },
  placas() { if (!S.obz) return slotsFor(S.lv); let n = 0; while (n < 4 && S.obz['placa' + (n + 1)] >= 1) n++; return n; },
  // o que falta construir antes de uma compra
  trava(k, id) {
    if (k === 'pat' && S && !Patio.cabe(id)) return 'Abra espaço ao lado do pátio'; if (!S || !S.obz) return ''; if ((k === 'animal' || k === 'pen') && !this.tem('pasto')) return 'Sem curral'; if (k === 'barn' && !this.tem('celeiro')) return 'Sem celeiro'; if (k === 'stand' && !this.tem('banca')) return 'Sem banca'; if (k === 'pat' && !this.tem('posto')) return 'Sem posto'; if (k === 'staff') return (id === 'carregador' || id === 'despacha') && !this.tem('posto') ? 'Sem posto de entregas' : ''; if (k === 'fact' || k === 'plot') return 'Em Construir';
    if (k === 'veh' && id !== 'bike' && id !== 'heli') { const g = VEH_BY[id].kind === 'maq' || id === 'caminhao' || id === 'carreta'; if (g && !this.tem('maquinas')) return 'Sem pátio de máquinas'; if (!g && !this.tem('garagem')) return 'Sem garagem'; } return '';
  },
  preco(o) { return Math.round(o.p * (this.raiz('obra') ? 0.85 : 1) / 5) * 5; },
  // ---------- fama: a notícia corre de boca em boca ----------
  fama: () => S.obz ? S.obz.f || 0 : 1e9, estagio() { const f = this.fama(); let e = 0; while (e < 5 && f >= FAMA[e + 1][0]) e++; return e; },
  espera() { return !S.obz ? 1 : [3.8, 2.8, 2, 1.5, 1.2, 1][this.estagio()] * (S.obz.praca >= 1 ? 0.92 : 1) * (S.obz.ponto >= 1 ? 0.92 : 1); }, gap() { return !S.obz ? 1 : [3, 2.6, 2, 1.5, 1.2, 1][this.estagio()]; }, sabe(id) { return !S.obz || this.estagio() > 2 || (S.st['crop_' + id] || S.st['fez_' + id] || 0) >= 8; }, central() { return !S.obz ? 1 : [0.72, 0.8, 0.87, 0.93, 0.97, 1][this.estagio()]; }, pedidos() { return !S.obz ? 9 : [1, 1, 2, 3, 4, 9][this.estagio()]; }, porte() { return !S.obz ? 1 : [0.35, 0.42, 0.55, 0.7, 0.85, 1][this.estagio()]; },
  corre(k, n) {
    let v = { mao: 3, conversas: 2, posts: 6, contract: 8, feiras: 14, favores: 4 }[k] || 0; if (k === 'standSale') { const q = S.obz.fd && S.obz.fd[0] === S.day ? S.obz.fd : (S.obz.fd = [S.day, 0]); if (q[1] < 14) { q[1]++; v = 1; } } if (k === 'citySale') v = Math.min(10, Math.ceil(n / 12)); if (v) this.ganha(v);
  },
  ganha(v) { const a = this.estagio(); S.obz.f = (S.obz.f || 0) + v * (this.raiz('povo') ? 1.5 : 1); const b = this.estagio(); if (b > a) Ev.emit('note', { app: 'banca', t: FAMA[b][1], x: b > 2 ? 'Mais clientes e pedidos maiores.' : 'Mais gente vai parar na sua porta.', big: 1 }); },
  selo() { if (!S.obz) return ''; const e = this.estagio(), a = FAMA[e][0], b = e < 5 ? FAMA[e + 1][0] : a, v = e < 5 ? clamp((this.fama() - a) / (b - a), 0, 1) : 1; return `<div class="zfa">${svg('megafone')}<div><b>${FAMA[e][1]}</b><div class="bar"><i style="width:${Math.round(v * 100)}%"></i></div><span>${e < 5 ? 'Venda, converse com os vizinhos e publique no Prosa para a notícia correr.' : 'Não há quem não conheça.'}</span></div></div>`; },
  // ---------- começar ----------
  inicia() {
    const rz = Raiz.chega(); S.obz = { m: '', f: 0, r: 3 }; S.mi = -ZM.length; S.plots = Array(NP).fill(0); til.fill(0); crop.fill(-1); grow.fill(0); wet.fill(0); const r = mulberry32(4207), R = (a, b) => a + r() * (b - a), D = [], livre = (x, z, d) => !(x > -31 && x < -18 && z < -5) && !(Math.abs(x + 18) < 2.2) && D.every(e => Math.hypot(e[1] - x, e[2] - z) > d);
    for (const e of World.base) if (DECB[e[0]] && !['poste', 'fardos', 'fardo', 'caixote', 'banco'].includes(e[0])) D.push([...e, 0]); D.push(['caixote', -22.6, -7.4, 0.3, 1, 0]); if (rz) { for (let i = D.length - 1; i >= 0; i--) if (Math.hypot(D[i][1] + 15.5, D[i][2] + 6) < 3) D.splice(i, 1); D.push(['ipe3c', -15.5, -6, 0, 1, 2]); }
    const K = ['oak0', 'mango', 'birch', 'oak1', 'ipe2', 'pine0', 'araucaria', 'oak2', 'ipe0']; for (let i = 0; i < 400 && D.length < 58; i++) { const x = Math.round(R(F1.x0 + 2, F1.x0 + F1.w - 3)) + 0.5, z = Math.round(R(F1.z0 + 3, 10)), n = r() < 0.62 ? K[(r() * K.length) | 0] : ['bush0', 'bush1', 'rock0', 'rock1', 'bush2'][(r() * 5) | 0]; if (DECB[n] && livre(x, z, DECB[n].o.mole ? 2.4 : 4.4)) D.push([n, +x.toFixed(1), +z.toFixed(1), +R(0, 6).toFixed(2), +R(0.9, 1.15).toFixed(2), 0]); }
    S.lay = { m: 0, it: {}, g: 2 }; Sitio.raster([[-18.9, -7.2, -17.1, 21], [-24.6, -8.2, -17.1, -6.4]], Sitio.CH); S.lay.ch = Sitio.corta(Sitio.enc(Sitio.CH)); S.lay.de = D.map(e => [e[0], e[1], e[2], e[3], e[4], e[5] || 0]); Sitio.carrega(); this.textos();
  },
  // ---------- mato alto: 64 moitas espalhadas, cada uma sai com uma enxadada ----------
  lista() { if (this.L) return this.L; const r = mulberry32(911), L = []; for (let i = 0; i < 2000 && L.length < 64; i++) { const x = F1.x0 + 1.5 + r() * (F1.w - 3), z = -7.5 + r() * 20; if (Math.abs(x + 18) < 1.7 || (x > -30 && x < -18 && z < -5.4) || L.some(q => Math.hypot(q[0] - x, q[1] - z) < 2.3)) continue; L.push([+x.toFixed(2), +z.toFixed(2)]); } L.sort((a, b) => Math.hypot(a[0] + 20, a[1] + 3) - Math.hypot(b[0] + 20, b[1] + 3)); return this.L = L; },
  mata(i) { return S.obz && S.obz.m[i] !== '1' && !this.coberto(i); },
  coberto(i) { const q = this.lista()[i]; return tileAt(q[0], q[1]) >= 0; },
  tiraMato(i) { let m = S.obz.m.padEnd(64, '0'); S.obz.m = m.slice(0, i) + '1' + m.slice(i + 1); },
  matoEm(f) { if (!S.obz) return; this.lista().forEach(([x, z], i) => { const a = x - FZ.x0, b = z - FZ.z0; if (a > f[0] - 0.6 && a < f[2] + 0.6 && b > f[1] - 0.6 && b < f[3] + 0.6) this.tiraMato(i); }); },
  montaMato() {
    if (this.gm) { scene.remove(this.gm); for (const m of this.gm.children) m.geometry.dispose(); this.gm = null; } if (!S.obz) return; const g = this.gm = new THREE.Group(), B = new Batch(24); this.lista().forEach(([x, z], i) => { if (!this.mata(i) || Sitio.limpo(x, z)) return; const r = mulberry32(i * 31 + 7); for (let k = 0; k < 7; k++) { const a = k * 2.4 + r(), d = 0.08 + Math.sqrt(k / 7) * 0.62, v = PX.snap(new THREE.Vector3(x + Math.cos(a) * d * 1.1, 0, z + Math.sin(a) * d * 0.8)); B.add(spr(['mato0', 'mato1', 'capim0', 'mato0', 'capim1'][(k + i) % 5], 0.8), v.x, v.y, v.z, 0, 1); } }); B.finish(g, false, Spr.mat); scene.add(g);
  },
  perto(r) { let b = -1, bd = r || 1.35; this.lista().forEach(([x, z], i) => { if (!this.mata(i) || Sitio.limpo(x, z)) return; const d = dist(x, z, P.x + Math.sin(P.ry) * 0.35, P.z + Math.cos(P.ry) * 0.35); if (d < bd) { bd = d; b = i; } }); return b; },
  corta(i, so) {
    const [x, z] = this.lista()[i]; P.ry = Math.atan2(x - P.x, z - P.z); P.body.do('usa', 'enxada', 0.32); P.cd = 0.3; this.tiraMato(i); this.montaMato(); Snd.play('corta'); buzz(8); spark(x, 0.35, z, [0x8bc95c, 0xb0aa4c, 0xe0d978, 0x5a8a3a], 14, { s: 2.2, up: 3, r: 0.09, l: 0.8 }); stat('mato', 1);
    { const n = S.st.mato, k = n < 8 ? 'mpmpmpp'[n - 1] : 'm.p.'[n % 4], it = k === 'm' ? 'madeira' : k === 'p' ? 'pedra' : ''; if (it) Mate.ganha(it, 1, x, 0.4, z, 1); if (n === 1) toast('Tinha madeira no meio do mato! Ela serve para construir.'); } // o mato esconde o começo de tudo
    if (!so) { const n = this.perto(4.2); if (n >= 0) this.job = { k: 'mato', i: n, t: 0.36 }; }
  },
  // ---------- canteiros de obra ----------
  lugar(id) { const F = PECAS[id].f(), f = rodaR(F.so ? F.so[0] : F, Sitio.gi(id)), [x, z] = Sitio.onde(id); return [x + (f[0] + f[2]) / 2, z + (f[1] + f[3]) / 2, Math.max(0.6, (f[2] - f[0]) / 2 - 0.2), Math.max(0.6, (f[3] - f[1]) / 2 - 0.2)]; },
  meio(id) { return !!PECAS[id] && Canteiro.em(id); },
  // a porta da casa e a do celeiro ficam sempre livres
  porta(id, at) { const f = Sitio.foot(id, at), r = (at && at[2] !== undefined ? at[2] : Sitio.gi(id)) | 0, c = Math.floor((f[0] + f[2]) / 2), k = Math.floor((f[1] + f[3]) / 2); return r === 1 ? [f[2], k - 1, f[2] + 1, k + 2] : r === 2 ? [c - 1, f[1] - 1, c + 2, f[1]] : r === 3 ? [f[0] - 1, k - 1, f[0], k + 2] : [c - 1, f[3], c + 2, f[3] + 1]; },
  frente(id, at, O) { return (!S.obz && !(at && at[2])) || (id !== 'casa' && id !== 'celeiro') || Sitio.livre(this.porta(id, at), O); },
  andamento: () => Canteiro.lista(),
  montaObras() {
    if (this.gs) { scene.remove(this.gs); this.gs = null; } for (const s of this.sit) { if (s.c) delCol(s.c); if (s.q) { s.q.material.map.dispose(); s.q.material.dispose(); } } this.sit = []; const L = this.andamento(); if (!L.length) return; const G = this.gs = new THREE.Group(); let gg = null; const M = (n, x, z, ry, sx, sz, sy) => { const m = mesh(geo(n), MAT.std); m.position.set(x, 0, z); m.rotation.y = ry || 0; m.scale.set(sx || 1, sy || 1, sz || 1); gg.add(m); return m; };
    for (const id of L) { const m = id.startsWith('m:'), [x, z, a, b] = m ? Canteiro.lote(id) : this.lugar(id), v = Canteiro.v(id), s = { id, x, z, a, b, g: gg = new THREE.Group() }; G.add(gg); this.sit.push(s); if (m) { M('zandaime', x, z); Canteiro.pilhas(id, M, x, z, a, b); s.c = addCol(x, z, 0.82, 0.36); Canteiro.balao(s); continue; } if (id === 'poco') { M('zcova', x, z, 0, 0.8 + v * 0.4, 0.8 + v * 0.4); Canteiro.pilhas(id, M, x, z, 1.5, 0.5); s.c = addCol(x, z, 0.5); Canteiro.balao(s); continue; } M('zobra', x, z, 0, a * 2, b * 2); for (const p of [-1, 1]) for (const q of [-1, 1]) M('zestaca', x + p * a, z + q * b); for (const q of [-1, 1]) { M('zcorda', x, z + q * b, 0, a * 2); M('zcorda', x + q * a, z, Math.PI / 2, b * 2); } Canteiro.pilhas(id, M, x, z, a, b); Canteiro.balao(s);
      if (id === 'garagem' || id === 'maquinas') { M('zpiso', x - a * (1 - v), z, 0, a * 2 * v, b * 1.9, 1.3); continue; } if (id === 'pasto') { for (const q of [-1, 1]) for (let i = 0; i <= 6; i++) if ((i + (q > 0 ? 7 : 0)) / 14 < v) M('zposte', x - a + i * a / 3, z + q * b, 0, 0.8, 0.8, 0.55); continue; }
      if (v > 0.3) for (const p of [-1, 0, 1]) for (const q of [-1, 0.1]) M('zposte', x + p * a * 0.82, z + q * b * 0.8); if (v > 0.62) for (const q of [-1, 0.1]) M('zviga', x, z + q * b * 0.8, 0, a * 1.78); s.c = addCol(x, z, a * 0.8, b * 0.62); } scene.add(G); passDirty = true;
  },
  obraPerto() { let b = null, bd = 1.5; for (const s of this.sit) { const m = s.id.startsWith('m:'), d = Math.hypot(Math.max(0, Math.abs(P.x - s.x) - s.a), Math.max(0, Math.abs(P.z - s.z) - s.b)); if (d < bd && !(m && d > 1.25)) { bd = d; b = s; } } if (b && b.id.startsWith('m:')) { const o = nearPoi(); if (o && dist(P.x, P.z, o.x, o.z) < bd) return null; } return b; }, // o andaime de uma melhoria não toma o lugar da porta
  ctx() { // o botão grande: martelar ou cortar mato
    if (P.x > 40) return null; const s = this.obraPerto(); if (s) { const b = Canteiro.botao(s.id); return { k: 'poi', o: s.poi || (s.poi = { id: 'z:' + s.id, x: s.x, z: s.z, r: 2, f: () => this.martela(s.id) }), t: b.t, ic: b.ic }; } if (!S.obz || tileFacing() >= 0) return null; const i = this.perto(); return i >= 0 ? { k: 'poi', o: this.pm || (this.pm = { id: 'z:mato', x: 0, z: 0, r: 2, f: () => { const n = Zero.perto(); if (n >= 0) Zero.corta(n); } }), t: 'Cortar', ic: 'foice' } : null;
  },
  toca(x, z) { for (const s of this.sit) { const m = s.id.startsWith('m:') ? 0.15 : 0.5; if (Math.abs(x - s.x) < s.a + m && Math.abs(z - s.z) < s.b + m + 0.1) { this.vaiObra(s.id); return true; } } if (!S.obz) return false; let b = -1, bd = 0.95; this.lista().forEach(([a, c], i) => { if (this.mata(i) && !Sitio.limpo(a, c)) { const d = dist(a, c - 0.3, x, z); if (d < bd) { bd = d; b = i; } } }); if (b < 0) return false; const q = this.lista()[b]; if (dist(P.x, P.z, q[0], q[1]) < 1.4) this.corta(b, 1); else goTo(q[0], q[1], 0.95, () => { if (this.mata(b)) this.corta(b, 1); }); return true; },
  vaiObra(id) { const s = this.sit.find(q => q.id === id); if (!s) return; if (this.obraPerto() === s) { this.martela(id); return; } goTo(s.x, s.z + s.b + 0.5, 0.7, () => this.martela(id)); },
  martela(id) { if (!Canteiro.em(id) || Canteiro.ocup || this.ult === id) return; if (Canteiro.falta(id)) { Canteiro.entrega(id); return; } stopAll(); this.job = { k: 'obra', id, t: 0 }; },
  passo(dt) {
    for (const s of this.sit) if (s.q) s.q.position.y = s.q.userData.y + Math.round(Math.sin(simT * 3.2 + s.x) * 1.4) / PX.ppu; const J = this.job; if (!J) return; if (mode !== 'play') { this.job = null; return; } if ((inp.m > 0.2 || (P.path && J.k === 'obra')) && !J.vai) { this.job = null; return; } if ((J.t -= dt) > 0) return;
    if (J.k === 'mato') { const q = this.lista()[J.i]; if (!this.mata(J.i)) { this.job = null; return; } if (dist(P.x, P.z, q[0], q[1]) < 1.25) { this.job = null; stopAll(); this.corta(J.i); } else if (!P.path) { if (J.vai++ > 1) { this.job = null; return; } J.vai = J.vai || 1; goTo(q[0], q[1], 0.95, () => { J.t = 0; }); if (!P.path) this.job = null; } else if (inp.m > 0.2) this.job = null; return; }
    const o = OBZB[J.id] || {}, s = this.sit.find(q => q.id === J.id); if (!s) { this.job = null; return; } P.ry = Math.atan2(clamp(P.x, s.x - s.a * 0.7, s.x + s.a * 0.7) - P.x, clamp(P.z, s.z - s.b * 0.5, s.z + s.b * 0.5) - P.z); P.body.do('usa', o.tool || 'martelo', 0.34); Snd.play(o.som || 'martelo'); buzz(9); const a = Canteiro.v(J.id), b = Math.min(1, a + 1.0001 / Canteiro.golpes(J.id)), px = lerp(P.x, s.x, 0.6), pz = lerp(P.z, s.z, 0.6); spark(px, 0.5, pz, id0(J.id) ? [0x8a5535, 0xb98a55, 0x7a4a2c] : [0xffe9a8, 0xd9a868, 0xffffff], 9, { s: 1.6, up: 2.4, r: 0.08, l: 0.6 });
    Canteiro.poe(J.id, Math.min(b, 0.99)); J.t = 0.4; if (b >= 1) { this.job = null; this.ult = J.id; const s = S; setTimeout(() => { this.ult = ''; if (S === s && Canteiro.em(J.id)) this.pronto(J.id); }, 260); } else if (Math.floor(a * 3.2) !== Math.floor(b * 3.2)) this.montaObras();
  },
  pronto(id) {
    if (id.startsWith('m:')) { Canteiro.pronto(id); return; } const o = OBZB[id] || { nm: FACT.find(f => f.id === id).nm, p: FACT.find(f => f.id === id).p, ok: 'A fábrica está pronta para trabalhar.' }, [x, z, a, b] = this.lugar(id); Canteiro.tira(id); if (LOC.fab[id]) { recebe('fact', id); Ev.emit('buy', { kind: 'fact', id }); } else { if (S.obz) S.obz[id] = 1; else if (AVULSA[id]) { S.ofi = S.ofi || {}; S.ofi[id] = Sitio.onde(id).slice(); } if (id === 'rancho') { S.ran = { on: 1, cama: 0, cob: 0, chu: 0, ban: 0, coz: 0, laz: 0, cb: 1, pa: 0 }; stat('rancho', 1); } } if (AVULSA[id]) Sitio.desafoga(id); stat('obras0', 1); Falas.fez(id); if (id === 'posto') { S.cT = 4; this.textos(); } Sitio.aplica(); if (S.obz && this.tem('setas') && !(S.lay.it && S.lay.it.setas) && !Sitio.livre(Sitio.foot('setas'), Sitio.ocupa('setas'))) { const q = Sitio.vaga('setas', Sitio.ocupa('setas'), Sitio.onde('setas'), 14); if (q) { S.lay.it = Object.assign({}, S.lay.it, { setas: q }); Sitio.aplica(); } } Sitio.monta(); if (id === 'rancho' && !S.obz) Rancho.monta(); else if (id === 'rancho') { S.lay.off = Object.assign({}, S.lay.off, { fogo: 1, quintal: 1 }); Sitio.monta(); Rancho.monta(); } refreshBoards(); Snd.play('nivel'); buzz([20, 40, 30, 40, 40]); coinRain(26); const n = clamp(a * b * 9, 18, 60); for (let i = 0; i < n; i++) spark(x + (Math.random() - 0.5) * a * 2, 0.4 + Math.random() * 1.4, z + (Math.random() - 0.5) * b * 2, [0xf0e4c8, 0xffffff, 0xffe27a], 1, { s: 2, up: 3, r: 0.16, grow: 1.4, l: 0.9 }); addXp(3 + Math.round(Math.sqrt(o.p || 0) * 0.7)); if (S.obz) this.ganha(2); P.body.do('aceno', '', 1.2); [P.x, P.z] = Sitio.perto(P.x, P.z); toast(o.ok || o.nm + ': pronto!'); if (id === 'pasto') Bicho && clearAnimals(); saveLocal(); saveCloud(true);
  },
  // ---------- mostrar só o que existe ----------
  mostra() {
    const z = !!(S && S.obz), t = k => this.tem(k), L = { trilha: !t('porteira') && !this.calcada(), calcada: this.calcada() }; let m = false; for (const k in L) if (Zona.mostra(k, L[k])) m = true;
    if (Patio.gr) { const v = t('posto'); Patio.gr.visible = v; if (!v && Patio.cols.length) { for (const c of Patio.cols) delCol(c); Patio.cols = []; } } if (m) { MapV.base = null; passDirty = true; } if (farmSign) farmSign.m.visible = t('porteira'); Raiz.placa(); if (z && mode !== 'obra' && /0|^.{0,63}$/.test(S.obz.m)) for (const id in PECAS) if (id !== 'casa' && t(id)) { const f = Sitio.foot(id); for (const g of f.so || [f]) this.matoEm(g); } this.montaObras(); this.montaMato();
  },
  // ---------- escolher e colocar (dentro do modo de arrumar) ----------
  cartas() { // o que já dá para construir, e o que vem logo depois
    if (!S.obz) return Canteiro.cartas();
    const L = OBZ.filter(o => o.id !== 'roca' && !(S.obz[o.id] >= 1) && !(o.id === 'rancho' && Rancho.on())), np = S.plots.reduce((a, b) => a + b, 0), out = []; if (np < 8 || (np < NP && Terras.n())) out.push({ id: 'roca', nm: np ? 'Mais uma roça' : 'Primeira roça', p: PLOTS[np].p, lv: PLOTS[np].lv, im: OBZB.roca.im }); for (const o of L) if (!o.need || S.obz[o.need] >= 1) out.push(o); for (const f of FACT) if (!S.fact[f.id] && S.lv >= f.lv - 2) out.push({ id: f.id, nm: f.nm, p: f.p, lv: f.lv, im: 'm:' + f.id, fab: 1 });
    return out.filter(o => o.lv <= S.lv + 3).sort((a, b) => (a.lv > S.lv) - (b.lv > S.lv) || (S.obz[b.id] > 0) - (S.obz[a.id] > 0) || a.lv - b.lv || a.p - b.p);
  },
  def(id) { return this.cartas().find(o => o.id === id) || OBZB[id]; },
  chave: id => id === 'roca' ? 'p' + S.plots.indexOf(0) : id,
  escolhe(id) { // toque no cartão: mostra onde fica
    const o = this.def(id); this.larga(); Obra.sel = null; Obra.some(); if (Canteiro.em(id)) { const [x, z] = this.lugar(id); Obra.alvo = [x, z]; { Obra.escolhe({ t: 'p', id }); Obra.dica('Já está começada. Arraste se quiser mudar de lugar'); } return; } if (S.lv < o.lv) { Obra.dica(o.nm + ': libera no nível ' + o.lv); Snd.play('erro'); return; }
    const k = this.chave(id); this.pid = id;
    if (id === 'posto') { this.pondo = 'patio'; const q = Sitio.vaga('patio', Sitio.ocupa('patio'), Sitio.onde('patio'), 26); if (!q) { this.pondo = null; Obra.dica('O pátio dos caminhões pede um trecho livre na beira da rua. Mova alguma construção.'); Snd.play('erro'); return; } if (q[0] !== Sitio.onde('patio')[0]) { S.lay.it = Object.assign({}, S.lay.it, { patio: q }); Sitio.aplica(); } }
    this.pondo = k; const O = Sitio.ocupa(k), de = id === 'roca' ? Sitio.onde(k) : Canteiro.comeca(k); let n = null; for (const R of [2, 5, 12, 24, 40]) { n = Sitio.vaga(k, O, de, R); if (n) break; } if (!n) { this.pondo = null; Obra.dica('Não achei espaço livre. Mova alguma construção.'); Snd.play('erro'); return; }
    S.lay.it = Object.assign({}, S.lay.it, { [k]: n }); Sitio.aplica(); const [x, z] = this.lugar(k); Obra.alvo = [x, z]; this.fantasma(o); Obra.sel = { t: 'p', id: k }; Obra.mostra(); Snd.play('ui'); buzz(10); $('ob-dica').classList.remove('on'); Obra.painel(); this.barra();
  },
  tiraFan() { for (const m of this.fan) { scene.remove(m); if (m.userData.placa) { m.geometry.dispose(); m.material.dispose(); } } this.fan = []; },
  fantasma() { // como vai ficar, em cima do terreno
    this.tiraFan(); const k = this.pondo, id = this.pid, d = Sitio.dir(k), [x, z] = this.lugar(k), od = Sitio.gi(k) & 1, bota = m => { m.position.y += 0.05; scene.add(m); this.fan.push(m); return m; }, M = (n, a, b, ry, s) => { const m = mesh(geo(n), MAT.std); m.position.set(a, 0, b); m.rotation.y = ry || 0; if (s) m.scale.set(...s); return bota(m); };
    if (id === 'roca') M('zroca', x, z, d); else if (id === 'pasto') for (const [n, a, b, ry] of Sitio.pecas('pasto')) M(n, a, b, ry); else if (id === 'garagem' || id === 'maquinas') { const s = id === 'garagem' ? [14, 5] : [10, 4]; M('zpiso', x, z, 0, od ? [s[1], 1, s[0]] : [s[0], 1, s[1]]); }
    else if (Livre.M[id]) { for (const m of Livre.desenho(id)) bota(m); if (id === 'posto') { const m = Livre.placaPosto(), q = Sitio.pt('posto', 0, -0.28); m.position.set(q[0], 2.92, od ? Sitio.onde('posto')[1] + 0.6 : q[1]); bota(m); M('zpiso', 12.5 + LOC.patio.x, 16.2, 0, [24.6, 0.6, 6.6]).userData.parado = 1; } }
    else { const l = Sitio.onde(k); M({ banca: 'banca0', celeiro: 'celeiro0', rancho: 'rancho1' }[id] || (/^placa/.test(id) ? 'outdoor' : id), l[0], l[1], d); if (id === 'moinho') { const q = Sitio.pt('moinho', 0, 1.42), m = M('pas', q[0], q[1], d); m.position.y = 3.75; } }
  },
  barra() { const o = this.def(this.pid), p = o.fab ? this.preco(o) : this.pid === 'roca' ? o.p : this.preco(o), e = $('ob-sel'), ds = this.pid === 'roca' ? OBZB.roca.ds : o.ds || 'Transforma a colheita em produto.'; e.innerHTML = `<div class="tx"><b>${o.nm}</b><small>${'Arraste para escolher o lugar.</small><small class="zds">' + (this.pid === 'posto' ? 'O piso claro é a área dos caminhões.' : ds)}</small>${this.pid === 'roca' ? '' : Mate.tags(Canteiro.custo(this.pid))}</div>${PECAS[this.pondo] && PECAS[this.pondo].gira !== 0 ? `<button class="ob-b" data-o="vira" aria-label="Girar">${svg('girar')}</button>` : ''}<button class="ob-b" data-o="zlarga" aria-label="Cancelar">${svg('x')}</button><button class="btn go zco" data-o="zfaz" ${S.cash < p ? 'disabled' : ''}>${S.cash < p ? 'Falta ' + rs(p - S.cash) : p ? 'Construir ' + rs(p) : 'Construir aqui'}</button>`; e.classList.remove('obco', 'obcp'); e.classList.toggle('obch', viewW < 780); e.classList.add('on'); },
  larga() { // desiste de colocar
    this.tiraFan(); const k = this.pondo; if (!k) return; this.pondo = null; if (S.lay && S.lay.it && !this.ocupa(k)) { const it = Object.assign({}, S.lay.it); delete it[k]; if (k === 'posto') delete it.patio; S.lay.it = it; } Sitio.aplica(); Obra.sel = null; Obra.some();
  },
  faz() { // paga e abre o canteiro
    const id = this.pid, k = this.pondo, o = this.def(id), p = id === 'roca' ? o.p : this.preco(o); if (!k || S.cash < p || S.lv < o.lv) return; const no = Obra.porque(k, Sitio.onde(k), Sitio.ocupa(k)); if (no) { Obra.dica(no); Snd.play('erro'); return; } for (const q of id === 'posto' ? ['patio', k] : [k]) { const f = Sitio.foot(q), m = Sitio.moles(f, Sitio.ocupa(q)); if (m.length) { let v = 0; for (const i of m) v += Obra.rende(Sitio.DE[i]); if (v) Obra.paga(-v); Sitio.DE = Sitio.DE.filter((_, i) => !m.includes(i)); Sitio.grava('de'); } for (const g of f.so || [f]) this.matoEm(g); }
    if (p) cash(-p, 'inv', { w: o.nm, x: 'Mão na Massa' }); this.tiraFan(); this.pondo = null; if (id === 'roca') { const i = +k.slice(1); S.plots[i] = 1; for (let j = i * 48; j < i * 48 + 48; j++) { til[j] = 0; crop[j] = -1; } Ev.emit('buy', { kind: 'plot', id: i }); addXp(3); Snd.play('terra'); } else Canteiro.pede(id); Obra.hist.push(Obra.foto()); Obra.sel = null; Obra.aviso = 1; Obra.sai(true); $('toast') && 0; saveLocal();
    if (id === 'roca') toast('Agora é arar, plantar e regar.'); else { const s = this.sit.find(q => q.id === id), r = Canteiro.recado(id); toast(r[0].toUpperCase() + r.slice(1)); if (s) setTimeout(() => { if (mode === 'play' && !P.path) goTo(s.x, s.z + s.b + 0.5, 0.7); }, 350); }
  },
  // ---------- vender de mão em mão ----------
  mao(w) { return !!S.obz && w === 'cida' && !this.tem('celeiro') && stockN() > 0 && this.sobraMao() > 0; }, sobraMao() { const v = S.obz.v && S.obz.v[0] === S.day ? S.obz.v[1] : 0; return Math.max(0, 12 - v); },
  vendeMao() {
    const q = this.sobraMao(), L = Object.keys(S.stock).filter(k => qty(k) > 0).sort((a, b) => ITEMS[b].v - ITEMS[a].v); if (!L.length) { Viz.menu('cida', 'Traz o que você colher. As vizinhas vivem pedindo coisa fresca.'); return; } if (!q) { Viz.menu('cida', 'Por hoje as cestas encheram. Amanhã eu levo mais!'); return; }
    let n = q, tot = 0, c = 0; for (const k of L) { const u = Math.min(n, qty(k)); if (!u) continue; tot += price(k) * u; S.stock[k] -= u; n -= u; c += u; if (!n) break; } tot = Math.round(tot); S.obz.v = [S.day, 12 - n]; Ev.emit('stock'); cash(tot, 'favores', { w: 'Vó Cida', x: `${c} ${c > 1 ? 'produtos' : 'produto'}` }); stat('sales', c); stat('mao', c); addXp(Math.round(c * 0.8)); Snd.play('compra'); const g = Viz.g.cida; if (g) for (let i = 0; i < Math.min(5, c); i++) setTimeout(() => flyItem(L[0], P.x, 1, P.z, () => [g.x, 1, g.z]), i * 90); saveLocal();
    setTimeout(() => { if (mode === 'play') Viz.menu('cida', !this.sobraMao() ? 'As cestas encheram! Eu conto para todo mundo de quem é. Amanhã levo mais.' : pick(['Fresquinho assim, elas vão brigar para comprar. Aqui está o dinheiro.', 'Eu levo na cesta e conto de quem é. A notícia corre!', 'Deixa comigo. Até o fim da tarde a rua inteira prova.'])); }, 700);
  },
  // ---------- telas que ainda não fazem sentido levam ao que falta construir ----------
  desvia(k) {
    if (!S || !S.obz || Visita.on) return false; const f = { mercado: 'celeiro', contratos: 'posto', patio: 'posto', patrocinios: 'placa1', banca: 'banca' }[k]; if (k === 'terras') { this.abre('roca'); return true; } if (!f || this.tem(f)) return false; if (k === 'mercado') { this.caixote(); return true; } this.abre(f); return true;
  },
  abre(id) { if (Phone.on) Phone.close(true); if (sheetOn) closeSheet(); if (mode !== 'play') return; Obra.abre('fazer'); if (id && mode === 'obra' && this.cartas().some(o => o.id === id)) this.escolhe(id); else if (id && OBZB[id]) { const o = OBZB[id]; Obra.dica(S.lv < o.lv ? o.nm + ': libera no nível ' + o.lv : o.need ? 'Primeiro, construa ' + artigo(OBZB[o.need].nm) : o.nm); } },
  caixote() { const L = Object.keys(S.stock).filter(k => qty(k) > 0); sheet(`<div class="day"><small>Caixote da varanda</small><h2>${stockN()} de ${barnCap()}</h2><div class="zcx">${L.length ? L.map(k => `<span>${img('i:' + k)}<b>${qty(k)}</b></span>`).join('') : '<p>Vazio. O que você colher vem parar aqui.</p>'}</div><p>Venda para a Vó Cida ou na banca. Com o celeiro, cabe muito mais e dá para vender tudo de uma vez.</p><button class="btn go" data-s="x">Entendi</button></div>`); },
  // ---------- metas do começo ----------
  meta(k) { if (k.startsWith('obz_')) return this.tem(k.slice(4)) ? 1 : 0; if (k === 'roca') return S.plots[0] || S.plots.some(Boolean) ? 1 : 0; return undefined; },
  proxima() { if (!S.obz) return; this.textos(); if (S.mi >= 0 && S.mi < this.ini) S.mi = this.ini; { const m = MISSIONS[S.mi]; if (m && m.k === 'arvores' && !Lenha.tem('machado')) S.mi -= missionVal('mato') < 8 ? 2 : 1; } for (let n = 0; n < 40; n++) { const m = MISSIONS[S.mi], k = m && (m.kk || m.k); if (!m || !((k === 'sponsors' && !this.placas()) || (k === 'contract' && !this.tem('posto')) || (m.k === 'posts' && S.mi > 0 && S.mi < 12 && missionVal('posts') >= m.n))) break; S.mi++; trilha(); } },
  // as metas de sempre que falam de coisas que nesta fazenda se constroem
  textos() { const Z = { plots: ['', 'Hora de crescer! Abra mais uma roça onde você achar melhor. É em Construir.'], cargo: ['', 'A pé não dá, né? Com uma garagem na fazenda, eu trago um quadriciclo ou uma picape. Está na Loja, em Veículos.'], staff: ['', 'Empresa que cresce precisa de equipe. Veja quem procura trabalho em Equipe, no celular.'], facts: ['', 'Trigo vale pouco. Farinha vale muito mais. Construa o moinho onde couber melhor!'] }; for (const i in MISSIONS) { const m = MISSIONS[i]; if (+i < 0 || !Z[m.k] || m.n > 2) continue; if (!m.m0) m.m0 = m.m; m.m = S.obz && !(m.k === 'staff' && this.tem('posto')) ? Z[m.k][1] : m.m0; } const m = MISSIONS[this.ini]; if (!m.t0) m.t0 = m.t; m.t = S.obz ? 'Abra a segunda roça' : m.t0; },
  trilho() { const L = MISSIONS.map((m, i) => [m, i]); if (!S.obz) return L; const N = []; for (let i = -ZM.length; i < 0; i++) N.push([MISSIONS[i], i]); return [...N, ...L.filter(q => q[1] >= this.ini)]; },
  guia(m, k, T) { // o que o guia diz nas metas de construir
    { const g = Canteiro.guia(k, T); if (g !== undefined) return g; } if (k === 'fer_machado' || k === 'arvores') return Lenha.guia(k, T); if (!S.obz) return undefined; const cons = t => mode === 'phone' && Phone.cur ? Phone.cur === 'mercado' && !stockN() ? { el: '#ph [data-a=close]', t: 'Tudo vendido! Feche para continuar.' } : null : mode === 'phone' ? { el: '#ph [data-a=close]', t: 'Feche o celular.' } : P.x > 40 ? Guia.volta('') : P.veh ? { el: '#b-car', t: 'Saia do veículo.' } : { el: '#b-cons', t };
    if (k === 'mato') { if (mode === 'phone' && Phone.cur) return null; if (mode === 'phone') return { el: '#ph [data-a=close]', t: 'Feche o celular.' }; if (Ctx.k === 'poi' && Ctx.o.id === 'z:mato') return { el: '#b-act', t: T + ' Cortar.' }; let b = null, bd = 1e9; this.lista().forEach(([x, z], i) => { if (this.mata(i) && !Sitio.limpo(x, z)) { const d = dist(x, z, P.x, P.z); if (d < bd) { bd = d; b = [x, z]; } } }); return b ? { w: b, t: S.moved ? 'Vá até o mato alto.' : Stage.touch ? 'Arraste o dedo na tela para andar até o mato alto.' : 'Ande com W A S D até o mato alto.' } : null; }
    const fz = k === 'facts' || k === 'factory' ? 'moinho' : k.startsWith('fact_') ? k.slice(5) : '', ob = k.startsWith('obz_') ? k.slice(4) : k === 'roca' || k === 'plots' ? 'roca' : k === 'cargo' && !this.tem('garagem') ? 'garagem' : k === 'animals' && !this.tem('pasto') && !Cur.algum() ? 'c_galinha' : k === 'sponsors' && this.placas() <= S.sp.length ? 'placa' + (this.placas() + 1) : fz && !S.fact[fz] ? fz : ''; if (ob) { const o = this.def(ob) || Object.assign({}, FACT.find(f => f.id === ob)), p = ob === 'roca' ? o.p : this.preco(o); if (S.lv < o.lv) return Guia.campo(null, `${o.nm}: libera no nível ${o.lv}.`); if (S.cash < p) return this.vender(`Faltam ${rs(p - S.cash)} para ${artigo(o.nm)}.`); return cons(`${T} Construir e escolha ${o.nm}.`); }
    if (k === 'mao') return stockN() ? this.ateCida(T) : Guia.campo('trigo', 'Primeiro, a colheita.'); if (k === 'standSale') return stockN() ? { t: 'Deixe produtos no estoque. Quem passa na estrada para e compra.' } : Guia.campo('trigo', 'A banca está vazia.'); return undefined;
  },
  ateCida(T) { if (mode === 'phone' && Phone.cur) return null; if (mode === 'phone') return { el: '#ph [data-a=close]', t: 'Feche o celular.' }; if (Ctx.k === 'viz' && Ctx.id === 'cida') return { el: '#b-act', t: T + ' Conversar e venda a colheita.' }; const q = Viz.lug0('cida'); return q ? { w: q, t: 'Leve a colheita para a Vó Cida.' } : Guia.campo(null, 'A Vó Cida foi dormir. De manhã ela compra.'); },
  vender(t) { if (this.tem('celeiro')) { const st = Object.keys(S.stock).reduce((s, k) => s + price(k, 'app') * sobra(k), 0); if (st > 20 && stockN() > barnCap() * 0.35) return Guia.app('mercado', null, '[data-a=sellall]', Guia.toque() + ' Vender tudo.', t + ' Venda a colheita.'); } return stockN() && this.mao('cida') && this.sobraMao() && Viz.lug0('cida') ? Object.assign({}, this.ateCida(Guia.toque()), { t: t + ' Venda para a Vó Cida.' }) : Guia.campo(null, t); },
};
const id0 = id => id === 'poco', artigo = n => /^mais uma/i.test(n) ? 'outra roça' : (/^(banca|banquinha|leiteria|lagoa|porteira|garagem|placa|segunda|terceira|quarta|pracinha|mais|primeira|queijaria|doceria|torref|casa|chocol|roça)/i.test(n) ? 'a ' : 'o ') + (/ d(o|e|os|as|a) [A-Z]/.test(n) ? n : n.toLowerCase());
// o caminho de quem começa do zero: fica antes da primeira meta de sempre, em números negativos
const ZM = [
  { t: 'Corte 8 moitas de mato', who: 'cida', m: 'Esta terra é sua, meu bem! Por enquanto é só mato, a casinha e um ipê. Vamos abrir espaço?', k: 'mato', n: 8, r: 10, x: 4 },
  { t: 'Faça um machado', who: 'tiao', m: 'Achou madeira e pedra no meio do mato? É o que basta para um machado! Chegue perto de uma árvore e faça o seu.', k: 'fer_machado', n: 1, r: 10, x: 6 },
  { t: 'Corte 2 árvores', who: 'tiao', m: 'Agora sim! Aqui tudo se constrói com madeira. Pode cortar sem medo: o toco brota e a árvore volta em poucos dias. Ipê, mangueira e araucária eu deixo de pé.', k: 'arvores', n: 2, r: 10, x: 6 },
  { t: 'Cave o poço', who: 'cida', m: 'Sem água nada cresce. Escolha um lugar perto de onde você quer plantar, leve a madeira e as pedras e cave o poço.', k: 'obz_poco', n: 1, r: 10, x: 4 },
  { t: 'Abra a primeira roça', who: 'cida', m: 'Agora escolha o melhor pedaço de chão. É você quem decide onde fica cada coisa aqui.', k: 'roca', n: 1, r: 10, x: 4 },
  { t: 'Plante 10 trigos', who: 'cida', m: 'Are a terra, plante e regue. Trigo é barato e cresce ligeiro.', k: 'plant_trigo', n: 10, r: 15, x: 5 },
  { t: 'Colha 10 trigos', who: 'cida', m: 'Quando ficar dourado, é só colher. O que você colher vai para o caixote da varanda.', k: 'crop_trigo', n: 10, r: 15, x: 6 },
  { t: 'Venda 8 produtos para a Vó Cida', who: 'cida', m: 'Ninguém compra de fazenda que não conhece. Traz a colheita para mim, que eu levo para as vizinhas e conto de quem é.', k: 'mao', n: 8, r: 25, x: 12 },
  { t: 'Construa a banca', who: 'cida', m: 'As vizinhas adoraram! Com uma banca na beira da estrada, quem passa também compra.', k: 'obz_banca', n: 1, r: 25, x: 14 },
  { t: 'Converse com 3 vizinhos', who: 'cida', m: 'Banca aberta e ninguém sabe! Passeie e conte para os vizinhos. Cada um conta para outro, e a notícia corre.', k: 'conversas', n: 3, r: 25, x: 12 },
  { t: 'Venda 8 produtos na banca', who: 'osvaldo', m: 'Vi uma banca nova na estrada! No começo pouca gente para. É assim mesmo: cada freguês conta para outro.', k: 'standSale', n: 8, r: 40, x: 18 },
  { t: 'Publique uma foto no Prosa', who: 'cida', m: 'As moças da cidade vivem nesse tal de Prosa. Tira uma foto e conta que a sua fazenda existe! Quem não aparece não vende.', k: 'posts', n: 1, r: 40, x: 14, g: 'app:prosa' },
  { t: 'Construa o celeiro', who: 'cida', m: 'O caixote já não dá conta. Um celeiro guarda mais e deixa você vender tudo de uma vez.', k: 'obz_celeiro', n: 1, r: 60, x: 20 },
  { t: 'Plante 12 cenouras', who: 'cida', m: 'Cada semente nova dá mais lucro. Troque a semente no botão ao lado do botão grande.', k: 'plant_cenoura', n: 12, r: 70, x: 20 },
  { t: 'Construa o galinheiro', who: 'cida', m: 'Galinha é dinheiro que cacareja. Mas primeiro elas precisam de casa. Tem poleiro, ninho e até banho de areia!', k: 'obz_c_galinha', n: 1, r: 90, x: 24 },
  { t: 'Compre 2 galinhas', who: 'cida', m: 'Tem na Loja do celular, em Animais.', k: 'animals', n: 2, r: 110, x: 28, g: 'app:loja' },
];
ZM.forEach((m, i) => { MISSIONS[i - ZM.length] = m; });
// pontos de toque que só existem depois de construídos
for (const [id, q] of [['celeiro', 'celeiro'], ['banca', 'banca'], ['galinheiro', 'pasto'], ['mural', 'posto'], ['patio', 'posto'], ['garagem', 'garagem'], ['ponto', 'ponto'], ['rancho', 'rancho'], ...[1, 2, 3, 4, 5, 6, 7].map(i => ['p' + i, 'p' + i])]) { const o = POI.find(p => p.id === id); if (!o) continue; const f = o.on; o.on = () => (!S.obz ? !Zero.off(q) : Zero.tem(q) && !/^p\d+$/.test(id)) && (!f || f()); }
const lugarOn = p => { if (p[0] === 'plantio') return Plantio.existe(); if (AVULSA[p[0]]) return Oficio.tem(p[0]); const q = { celeiro: 'celeiro', pasto: 'pasto', banca: 'banca', garagem: 'garagem', mural: 'posto', patio: 'posto', rancho: 'rancho', ponto: 'ponto' }[p[0]]; return S.obz ? (p[0] === 'fab' ? Object.keys(S.fact).length > 0 : !q || Zero.tem(q)) : !q || !Zero.off(q); };
{ const g = Phone.go, o = Phone.open; Phone.go = function (a, b) { if (a && Zero.desvia(a)) return; return g.call(this, a, b); }; Phone.open = function (a, b) { if (a && Zero.desvia(a)) return; return o.call(this, a, b); }; }
{ const AB = Obra.ABAS; Object.defineProperty(Obra, 'ABAS', { get() { return S && S.obz ? [['fazer', 'martelo', 'Obras'], ...AB.filter(a => a[0] !== 'modelo')] : S && S.made && (Obra.aba === 'fazer' || Canteiro.cartas().length) ? [['fazer', 'martelo', 'Obras'], ...AB] : AB; } }); }
$('b-cons').onclick = () => { Snd.init(); Snd.play('ui'); Zero.abre(); };
