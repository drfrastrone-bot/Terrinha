'use strict';
// ============================================================
// state.js — a fazenda como empresa: dinheiro, estoque, níveis, contratos
// ============================================================
const SAVE_KEY = 'vale-dourado-v2', OLD_KEY = 'vale-dourado-v1';
let S = null;
const til = new Uint8Array(TILES), crop = new Int8Array(TILES).fill(-1), grow = new Float32Array(TILES), wet = new Uint8Array(TILES);
const Ev = { h: {}, on(k, f) { (this.h[k] = this.h[k] || []).push(f); }, emit(k, a) { for (const f of this.h[k] || []) f(a); } };
const pick = a => a[(Math.random() * a.length) | 0];
const uid = () => Math.random().toString(36).slice(2, 9);
const today = () => ({ in: {}, out: {}, inv: 0 });

function newState() {
  const pr = {}, tg = {}, hist = {}; for (const k in ITEMS) { pr[k] = 1; tg[k] = 1; hist[k] = [1, 1, 1, 1, 1, 1, 1]; }
  return {
    v: 2, bal: 4, farm: 'Nossa Terrinha', made: false, look: { skin: 1, hair: 0, hc: 1 }, wear: { hat: 'palha', top: 'xadrez', bottom: 'jeans', shoes: 'botina', face: 'nada', dress: 'nada', neck: 'nada', ear: 'nada', back: 'nada' }, own: WEAR.filter(w => !w.p).map(w => w.s + ':' + w.id),
    cash: 300, rl: 1, xp: 0, lv: 1, day: 1, time: 8, rain: 0, rainNext: false, sel: 'trigo', plots: [1, ...Array(NP - 1).fill(0)], irr: Array(NP).fill(0), barn: 0, house: 0, stand: 0, pen: 0,
    stock: {}, off: {}, alb: {}, ob: {}, sq: 0, pr, tg, hist, veh: {}, upg: {}, animals: [], fact: {}, staff: [], loans: [], sp: [], fol: 0, posts: [], postDay: 0, contracts: [], cT: 6, msgs: [], mi: 0, st: {}, fin: today(), days: [], best: 0,
    enc: [], cel: 'tatu1', capa: -1, wifi: 0, plano: 0, px: -9.6, pz: -5.5, cd: 1, ts: 0, ach: 0, wall: 0, seen: {}, set: { tam: 1, letra: 1, av: 1, guia: 1, snd: 1, mus: 1, vib: 1, full: 1, q: 'auto', zoom: 1 },
  };
}
// ---------- dinheiro ----------
const has = id => !!S.upg[id], hasSp = id => S.sp.some(s => s.id === id), hasStaff = id => S.staff.includes(id), staffN = id => S.staff.reduce((n, x) => n + (x === id ? 1 : 0), 0);
const haulers = () => VEHS.filter(v => v.kind === 'carga' && v.id !== 'quad' && S.veh[v.id]).sort((a, b) => b.cap - a.cap); // cada motorista usa um veículo de carga
// uma vaga de cada vez: cada nível abre mais uma. Quem já tinha uma função aberta (S.eqv, o nível da fazenda quando a regra mudou) fica com todas as vagas dela
const staffVagas = id => { const s = STAFF_BY[id]; return Math.max(s.vg.filter(l => S.lv >= l).length, (S.eqv || 0) >= s.lv ? s.max : 0, staffN(id)); }, staffLv = id => STAFF_BY[id].vg[staffVagas(id)] || 0;
const staffMax = id => id === 'motorista' ? Math.min(staffVagas(id), haulers().length) : staffVagas(id);
function hire(id) { const s = STAFF_BY[id], n = staffN(id); if (Zero.trava('staff', id) || n >= staffMax(id)) return ''; S.staff.push(id); return crewOf(id, n).nm; }
function fire(id) { const n = staffN(id); if (!n) return ''; S.staff.splice(S.staff.lastIndexOf(id), 1); return crewOf(id, n - 1).nm; }
function cash(n, cat, i) { // positivo = entrada, negativo = saída; cat 'inv' = investimento; i = de quem e como, para o extrato
  n = cent(n); S.cash = cent(S.cash + n); if (n > 0) { if (cat !== 'emp') { S.fin.in[cat] = cent((S.fin.in[cat] || 0) + n); stat('income', n); } } else if (cat === 'inv') S.fin.inv = cent(S.fin.inv - n); else S.fin.out[cat] = cent((S.fin.out[cat] || 0) - n);
  Conta.entrou(n, cat, i); Ev.emit('cash', { n, cat });
}
const sum = o => { let t = 0; for (const k in o) t += o[k]; return t; };
const profit = f => cent(sum(f.in) - sum(f.out));
function stat(k, n) { S.st[k] = (S.st[k] || 0) + n; if (k === 'income') S.st[k] = cent(S.st[k]); if (S.obz) Zero.corre(k, n); for (const s of S.sp) { const g = SPON[s.id].goal; if (g.k === k && !s.done) { s.prog = (s.prog || 0) + n; if (s.prog >= g.n) { s.done = 1; const b = SPON[s.id].day * 4; cash(b, 'patrocinio', { w: SPON[s.id].nm, x: 'meta batida', mudo: 1 }); Ev.emit('note', { app: 'patrocinios', t: 'Meta batida com ' + SPON[s.id].nm, x: 'Bônus de ' + rs(b), big: 1 }); } } } }
// ---------- nível ----------
function addXp(n) { n = Math.floor(n * (1 + (Zero.raiz('saber') ? 0.08 : 0) + Casa.bonus() + (Viz.amigo('cida') ? 0.03 : 0) + (Coz.ef('exp') ? 0.1 : 0)) + Math.random() * 0.999); if (Duo.socio()) { Duo.on.mx += n; Ev.emit('xp', n); return; } poeXp(n); }
function poeXp(n) { S.xp += n; let up = 0; while (S.xp >= xpNeed(S.lv)) { S.xp -= xpNeed(S.lv); S.lv++; up = 1; } if (up) Ev.emit('level', S.lv); Ev.emit('xp', n); }
function unlocksAt(lv) {
  const o = []; const add = (ic, nm) => o.push({ ic, nm }); if (S && !S.obz) for (const id in AVULSA) if (OBZB[id].lv === lv) add(OBZB[id].im, OBZB[id].nm); if (S && S.obz) OBZ.forEach(b => b.lv === lv && !Zero.tem(b.id) && (b.id !== 'pasto' || S.obz.pasto > 0) && add(b.im, b.nm)); CROPS.forEach(c => c.lv === lv && !c.ag && add('i:' + c.id, c.nm)); if (S) for (const id in VIZ) { const v = S.vz && S.vz[id]; if (v && v.h >= 4 && VIZ[id].cap[v.h] && VIZ[id].cap[v.h].lv === lv) add('f:' + id, 'História nova: ' + VIZ[id].nm); } ANIMALS.forEach(a => (S && S.obz && CURR[a.id] ? Math.max(a.lv, CURR[a.id].lv) : a.lv) === lv && add('a:' + a.id, a.nm)); VEHS.forEach(v => { const n = Degrau.lvV(v); if (paraTi(v) && (n === lv || v.lv === lv && !Pregao.NAO[v.id]) && !(S && S.veh && S.veh[v.id])) add('v:' + v.id, v.nm + (n > lv ? ', no leilão' : '')); }); FACT.forEach(f => f.lv === lv && add('m:' + f.id, f.nm));
  PLOTS.forEach((p, i) => p.lv === lv && i && add(S && S.obz ? 't:arar' : 't:mapa', S && S.obz ? 'Mais uma roça' : 'Roça ' + (i + 1))); UPG.forEach(u => u.lv === lv && add('t:upg', u.nm)); STAFF.forEach(s => { const n = s.vg.indexOf(lv); if (n >= 0 && !(S && S.eqv >= s.lv) && (!Turma.R[s.id] || Oficio.tem(Turma.R[s.id]))) add('p:' + s.id + ':' + n, n ? 'Vaga de ' + s.job.toLowerCase() : s.job); }); SPONS.forEach(s => s.lv === lv && add('b:' + s.id, 'Patrocínio ' + s.nm)); BARN.forEach((b, i) => i && b.lv === lv && add('m:celeiro' + i, b.nm)); if (S && Zero.tem('garagem')) { if (Gar.aberta() && GARB[2].lv === lv) add('m:garagemb', GARB[2].nm); GARE.forEach((b, i) => b && b.lv === lv && i > Gar.n() && add('m:garagem' + i, b.nm)); } HOUSE.forEach((b, i) => i && b.lv === lv && add('m:casa' + i, b.nm)); STAND.forEach((b, i) => i && b.lv === lv && add('m:banca' + i, b.nm)); CELS.forEach(c => c.p && c.lv === lv && add('c:' + c.id, c.nm)); WIFI.forEach((w, i) => i && w.lv === lv && add('t:wifi', w.nm)); PLANO.forEach((w, i) => i && w.lv === lv && add('t:sinal', 'Internet ' + w.g)); return o;
}
// ---------- estoque e preços ----------
const barnCap = () => Math.round((Zero.tem('celeiro') ? BARN[S.barn].cap : Zero.CAIXOTE) * (Zero.raiz('bolso') ? 1.25 : 1)) + (has('silo2') ? 3000 : 0) + Quintal.espaco() + Quadro.cabe();
const stockN = () => sum(S.stock) + Oficio.preso(); // o que está no tacho continua com o lugar guardado
const qty = id => S.stock[id] || 0;
function addStock(id, n) { const room = barnCap() - stockN(), k = Math.min(n, room); if (k > 0) S.stock[id] = qty(id) + k; Ev.emit('stock'); return k; }
const sellMul = () => (hasSp('manaca') ? 1.08 : 1) * (Vale.tem('roda') ? 1.05 : 1);
const price = (id, ch) => (Zero.raiz('preco') ? 1.04 : 1) * ITEMS[id].v * S.pr[id] * (Est.boa(id) ? 1.15 : 1) * sellMul() * Mae.mul(id) * Verba.fruta(id, ch) * (ch === 'app' ? 0.72 * Zero.central() : ch === 'banca' ? 1.08 : (Viz.amigo('osvaldo') ? 1.05 : 1) * (1 + Par.ajuda('mercado')));
function pressure(id, n) { if (!Cresce.tem('mercado')) n *= 1.35; /* a venda é pequena e enche logo */ S.pr[id] *= 1 - Math.min(0.35, n / (320 + S.lv * 95)); Preco.enche(id, n); }
function sellApp(id, n) { n = Math.min(n, qty(id)); if (n <= 0) return 0; const v = cent(price(id, 'app') * n); S.stock[id] -= n; pressure(id, n); cash(v, 'app'); stat('sales', n); Ev.emit('stock'); return v; }
function sellCargo(cargo, vi) { let tot = 0, cnt = 0; for (const id in cargo) { const n = cargo[id]; if (!n) continue; tot = cent(tot + price(id) * n); cnt += n; pressure(id, n); cargo[id] = 0; } tot = cent(tot * Gar.extra(vi)); if (cnt) { cash(tot, 'cidade'); stat('sales', cnt); stat('citySale', cnt); Par.ve('mercado'); addXp(Math.round(cnt * 0.6)); } return [tot, cnt]; }
const reserva = k => { const qd = Quadro.guarda(k); if (S.mi < 3) return qd; let t = 0, r = qd; for (const c of S.contracts) { if (c.cx) continue; const n = Object.values(c.need).reduce((a, b) => a + b, 0); if (t && t + n > barnCap() * 0.5) break; t += n; r += c.need[k] || 0; } const m = MISSIONS[S.mi]; if (m && m.k === 'pratos') r += { ovo: 2, cenoura: 1 }[k] || 0; return r; }, sobra = k => Math.max(0, qty(k) - reserva(k)); // o que os pedidos precisam fica guardado
function standBuy(k) { // um cliente chega na banca
  if (Duo.socio()) return null; /* no co-op, quem vende é o aparelho do dono */
  if (!Zero.tem('banca')) return null;
  const ch = stockN() >= barnCap() * 0.95, tem = i => ch ? qty(i) : sobra(i), L = Object.keys(S.stock).filter(i => tem(i) > 0 && !S.off[i]); if (!L.length) return null; const id = pick(L), n = Math.min(tem(id), Math.max(1, Math.round((1 + Math.random() * 2.4) * (k || 1) * STAND[S.stand].s))), v = cent(price(id, 'banca') * n), f = Conta.mudo ? 'p' : Conta.forma(), w = pick(FREG), i = { f, w, x: n > 1 ? fmt(n) + ' de ' + ITEMS[id].nm.toLowerCase() : ITEMS[id].nm.toLowerCase(), junta: Conta.mudo ? 1 : 0 }; if (Conta.mudo) { i.w = 'Vendas na banca'; i.x = ''; }
  S.stock[id] -= n; if (f === 'c') Conta.fiado(v, 'banca', i); else cash(v, 'banca', i); stat('sales', n); stat('standSale', n); S.pr[id] *= 1 - n / 4500; Ev.emit('stock'); return { id, n, v, f };
}
const standEvery = () => (hasSp('jabuti') ? 7 : 9.5) / (Vale.tem('jardim') ? 1.1 : 1) / (1 + Quintal.flores()) / (1 + Math.min(0.8, S.fol / 6000)) / (Festa.on ? Festa.on === Festa.epoca() ? 1.25 : 1.08 : 1) * Zero.espera() / Lampi.povo() / Domingo.povo() / Verba.povo();
// ---------- canteiros ----------
const growTime = c => CROPS[c].t / (Est.boa(CROPS[c].id) ? 1.25 : 1) * (has('adubo') ? 0.8 : 1) * (has('estufa') ? 0.85 : 1) / (Viz.amigo('jacira') ? 1.05 : 1) / (Zero.raiz('terra') ? 1.08 : 1);
const ripe = i => crop[i] >= 0 && grow[i] >= 1;
function tileNeed(i) { if (i < 0 || !S.plots[(i / 48) | 0]) return ''; if (crop[i] >= 0) return grow[i] >= 1 ? 'colher' : wet[i] || Varzea.on((i / 48) | 0) ? '' : 'regar'; return til[i] ? 'plantar' : 'arar'; }
const seedFor = p => (Varzea.on(p) && 'arroz') || Autom.semente(p) || (S.seed && S.seed[p] && CROP[S.seed[p]] && Est.planta(CROP[S.seed[p]]) ? S.seed[p] : S.sel); // semente do terreno para máquinas e equipe
function doTile(i, k, byCrew) { // devolve true ou o motivo
  if (Visita.on) return Vivo.canteiro(i, k); /* na fazenda dos outros, quem faz é o aparelho do dono */
  const p = (i / 48) | 0; if (!S.plots[p]) return 'talhao';
  if (k === 'arar') { if (til[i]) return false; til[i] = 1; stat('till', 1); }
  else if (k === 'plantar') { if (!til[i] || crop[i] >= 0) return false; const c = CROP[byCrew ? seedFor(p) : Plantio.plano(p) || S.sel], free = c.id === 'trigo' && S.cash < c.c; if (!free && !Mes.pode(c.c)) return 'dinheiro'; if (!free) cash(-c.c, 'sementes'); crop[i] = c.i; grow[i] = 0; wet[i] = Varzea.on(p) || (S.irr[p] && !Mes.corte('agua')) || S.rain > 0.3 || (S.raiz && Math.random() < 0.3) ? 1 : 0; stat('plant', 1); stat('plant_' + c.id, 1); }
  else if (k === 'regar') { if (crop[i] < 0 || wet[i]) return false; wet[i] = 1; stat('water', 1); }
  else if (k === 'colher') { if (!ripe(i)) return false; if (stockN() >= barnCap()) return 'cheio'; const c = CROPS[crop[i]], n = Math.random() < (hasSp('raiz') ? 0.12 : 0) + (has('selecao') ? 0.12 : 0) + (byPlayer && Coz.ef('mao') ? 0.15 : 0) + (Quintal.guarda((i / 48) | 0) ? 0.03 : 0) ? 2 : 1; addStock(c.id, n); crop[i] = -1; grow[i] = 0; wet[i] = 0; addXp(c.xp); stat('harvest', n); stat('crop_' + c.id, n); Ev.emit('harvest', { i, id: c.id, n }); }
  Ev.emit('tile', { i, k }); return true;
}
function growAll(dt) { const r = dt; for (let i = 0; i < TILES; i++) if (crop[i] >= 0 && (wet[i] || Varzea.on((i / 48) | 0)) && grow[i] < 1) { grow[i] += r / growTime(crop[i]); if (grow[i] >= 1) { grow[i] = 1; Ev.emit('ripe', i); } } }
// ---------- compras ----------
const vPrice = id => cent(VEH_BY[id].p * (hasSp('jacare') ? 0.88 : 1));
function offer(kind, id) { // descreve um item à venda: preço, nível, se já tem
  const o = { kind, id, p: 0, lv: 1, own: false, lock: '' };
  if (kind === 'veh') { const v = VEH_BY[id]; o.p = vPrice(id); o.lv = Degrau.lvV(v); o.own = !!S.veh[id]; }
  else if (kind === 'upg') { const u = UPG.find(x => x.id === id); o.p = u.p; o.lv = u.lv; o.own = has(id); if (u.need && !has(u.need)) o.lock = 'Precisa de: ' + UPG.find(x => x.id === u.need).nm; if (u.needV && !S.veh[u.needV]) o.lock = 'Precisa de: ' + VEH_BY[u.needV].nm; }
  else if (kind === 'plot') { o.p = PLOTS[id].p; o.lv = PLOTS[id].lv; o.own = !!S.plots[id]; if (id > 0 && !S.plots[id - 1]) o.lock = 'Compre a roça ' + id + ' antes'; else if (id > 7 && !o.own && !Terras.n()) o.lock = 'Precisa de uma terra vizinha'; else if (id > 7 && !o.own && !S.obz && S.lv >= o.lv && !Sitio.cabeRoca(id)) o.lock = 'Abra espaço para mais uma roça'; }
  else if (kind === 'irr') { o.p = IRR(id); o.lv = 6; o.own = !!S.irr[id]; if (!S.plots[id]) o.lock = 'Esta roça ainda não é sua'; }
  else if (kind === 'barn' || kind === 'house' || kind === 'stand' || kind === 'pen') { const T = { barn: BARN, house: HOUSE, stand: STAND, pen: PEN }[kind], n = S[kind] + 1; if (!T[n]) o.own = true; else { o.p = T[n].p; o.lv = T[n].lv; } }
  else if (kind === 'len') { const q = Lenhador.tem('lenhador') && LENE[Lenhador.n() + 1]; if (q) { o.p = q.p; o.lv = q.lv; } else o.own = true; } else if (kind === 'gar') { const q = Gar.prox(); if (q) { o.p = q.p; o.lv = q.lv; } else o.own = true; } else if (kind === 'cur') { const q = Cur.preco(id); o.p = q.p; o.lv = q.lv; o.own = q.fim; } else if (kind === 'racao') { o.p = Cur.saco(id); o.lv = 1; if (!Cur.tem(id)) o.lock = 'Precisa de: ' + CURR[id].nm; } else if (kind === 'pat') { const q = PATB[id]; o.p = q.p; o.lv = q.lv; o.own = temPat(id); if (q.need && !temPat(q.need)) o.lock = 'Antes: ' + PATB[q.need].nm; }
  else if (kind === 'fei') { o.p = S.fep && S.fep[id] ? S.fep[id][1] : 0; } /* reforma: js/reforma.js */ else if (kind === 'fact') { const f = FACT.find(x => x.id === id); o.p = f.p; o.lv = f.lv; o.own = !!S.fact[id]; }
  else if (kind === 'animal') { const a = AN[id]; o.p = a.p; o.lv = a.lv; o.lock = Cur.trava(id); }
  else if (kind === 'wear') { const w = WEARK[id]; o.p = cent(w.p * (Viz.amigo('lia') ? 0.8 : 1)); o.lv = w.lv || 1; o.own = !w.p || S.own.includes(id); }
  else if (kind === 'cel') { const c = CELB[id], a = CELB[S.cel]; o.tr = Real.vitrine(a.p * 0.45 + 60); o.p = Math.max(0, cent(c.p - o.tr)); o.lv = c.lv; o.own = S.cel === id; if (!o.own && c.p <= a.p) o.lock = 'O seu é melhor'; }
  else if (kind === 'wifi' || kind === 'plano') { const w = (kind === 'wifi' ? WIFI : PLANO)[id]; o.p = w.p; o.lv = w.lv; o.own = S[kind] >= id; }
  else if (kind === 'mov') { o.p = Casa.preco(id); o.lv = MOV[id].lv; } else if (kind === 'deco') { const [i, n] = id.split(':'); o.p = Trem.precoD(i) * n; o.lv = i === 'kit' ? 1 : DECB[i].lv; } else if (kind === 'papel') { o.p = Casa.papel(id).p; o.lv = Casa.lvPapel(id); o.own = Casa.d().tp.includes(id); } else if (kind === 'mat') { o.p = Mate.preco(Mate.le(id)); if (!Degrau.vende(Mate.le(id))) o.lock = 'Ainda não está à venda'; }
  if (!o.own && Canteiro.quer(kind, id) && Canteiro.em(Canteiro.chave(kind, id))) { o.obra = Canteiro.chave(kind, id); o.lock = 'Em obra'; }
  if (!o.own && !o.lock) o.lock = Zero.trava(kind, id);
  if (POR_CAIXA[kind] && !o.own && kind !== 'mov' && kind !== 'deco' && kind !== 'mat') { if (kind === 'animal') { } else if (aCaminho(kind, kind === 'cel' || kind === 'wifi' || kind === 'plano' ? undefined : id)) { o.vem = 1; o.lock = 'A caminho'; } }
  o.ok = !o.own && !o.lock && S.lv >= o.lv && S.cash >= o.p; return o;
}
const POR_CAIXA = { wear: 1, cel: 1, upg: 1, wifi: 1, plano: 1, animal: 1, veh: 1, mov: 1, papel: 1, deco: 1, racao: 1, mat: 1 }; // o que a transportadora traz
const aCaminho = (k, i) => S.enc ? S.enc.reduce((n, e) => n + (e.k === k && (i === undefined || String(e.i) === String(i)) ? 1 : 0), 0) : 0;
const nomeCompra = (k, i) => k === 'fei' ? 'Reforma: ' + Fe.nm(i) : k === 'pat' ? PATB[i].nm : k === 'plot' ? 'Roça ' + (+i + 1) : k === 'irr' ? 'Irrigação da roça ' + (+i + 1) : k === 'fact' ? FACT.find(f => f.id === i).nm : k === 'animal' ? AN[i].nm : k === 'veh' ? VEH_BY[i].nm : k === 'house' ? HOUSE[S.house + 1].nm : k === 'barn' ? BARN[S.barn + 1].nm : k === 'stand' ? STAND[S.stand + 1].nm : k === 'pen' ? 'Pasto maior' : k === 'len' ? (LENE[+i || Lenhador.n() + 1] || LENE[3]).nm : k === 'gar' ? (i === 'b' ? GARB[2] : GARE[+i] || Gar.prox() || GARE[3]).nm : k === 'cur' ? CURR[i].nm + (Cur.tem(i) ? ' maior' : '') : Entrega.nome({ k, i });
function buy(kind, id) {
  const o = offer(kind, id); if (!o.ok) return false; cash(-o.p, 'inv', { w: nomeCompra(kind, id), x: ({ veh: 'Jacaré Multimarcas', wear: S.naLoja ? 'Boutique Flor' : 'Xiquê', animal: 'Bicho Solto', pen: 'Bicho Solto', racao: 'Bicho Solto', cur: 'Mão na Massa', len: 'Mão na Massa', gar: 'Mão na Massa', upg: 'Bodegão', fact: 'Engenhoca', pat: 'Mão na Massa', irr: 'Pinga-Pinga', barn: 'Mão na Massa', stand: 'Mão na Massa', house: 'Mão na Massa', cel: 'Loja do Nando', wifi: 'Loja do Nando', plano: 'Loja do Nando', mov: 'Trem Bão', papel: 'Trem Bão', deco: 'Trem Bão', mat: 'Trem Bão', plot: 'Prefeitura do Vale' })[kind] }); S.st.spent = cent((S.st.spent || 0) + o.p); addXp(Math.round(4 + Math.pow(Real.era(o.p), 0.48) * 0.6));
  if (S.naLoja || (Phone.on && Phone.arg && (Phone.arg.loja || Phone.arg.estacao))) Degrau.comprou(kind, id); // comprou em pessoa: ganha o cartão da loja
  if (Canteiro.quer(kind, id)) { Canteiro.abre(kind, id); return true; } // paga agora, constrói com as próprias mãos
  if (POR_CAIXA[kind] && !S.naLoja && !buy.jaChega) { Entrega.pede(kind, id); return true; } recebe(kind, id); Ev.emit('buy', { kind, id }); return true;
}
function poeRoupa(s, id) { // veste a peça com a cor que ela já tinha
  S.wear[s] = id; if (id !== 'nada' && (s === 'top' || s === 'bottom')) S.wear.dress = 'nada'; const c = S.wear.cor || (S.wear.cor = {}), n = S.tin && S.tin[s + ':' + id]; if (n) c[s] = n; else delete c[s];
}
function recebe(kind, id, cx) { // o item passa a ser seu; cx = caixa de onde saiu
  if (kind === 'mat') { const c = Mate.le(id); for (const k in c) Mate.poe(k, c[k]); return; } if (kind === 'cur') { Cur.ganha(id); return; } if (kind === 'fei') { Fe.pronta(id); return; } if (kind === 'len') { Lenhador.cresce(); return; } if (kind === 'gar') { Gar.cresce(); return; } if (kind === 'racao') { Cur.poe(id, Cur.SACO); return; }
  if (kind === 'pat') { S.pat = S.pat || {}; S.pat[id] = 1; stat('patio', 1); return; }
  if (kind === 'veh') { S.veh[id] = { pc: VEH_BY[id].pc, x: null, cargo: {} }; if (cx && id !== 'heli') Object.assign(S.veh[id], { x: cx.x, z: cx.z, ry: cx.ry === undefined ? Math.PI / 2 : cx.ry }); } else if (kind === 'upg') S.upg[id] = 1; else if (kind === 'plot') S.plots[id] = 1; else if (kind === 'irr') { S.irr[id] = 1; for (let i = id * 48; i < id * 48 + 48; i++) if (crop[i] >= 0) wet[i] = 1; }
  else if (kind === 'barn' || kind === 'house' || kind === 'stand' || kind === 'pen') { S[kind]++; if (kind === 'house') S.fol += HOUSE[S.house].f; } else if (kind === 'fact') S.fact[id] = { on: 1, t: 0 }; else if (kind === 'animal') S.animals.push({ type: id, t: 0, id: uid() }); else if (kind === 'wear') { if (!S.own.includes(id)) S.own.push(id); const [s, w] = id.split(':'); if (!cx) poeRoupa(s, w); stat('clothes', 1); }
  else if (kind === 'cel') { S.cel = id; S.capa = -1; stat('cels', 1); } else if (kind === 'wifi' || kind === 'plano') S[kind] = Math.max(S[kind], +id); else if (kind === 'mov') { const c = Casa.d(); c.gu[id] = (c.gu[id] || 0) + 1; stat('moveis', 1); } else if (kind === 'deco') { const [i, n] = id.split(':'); S.dg = S.dg || {}; S.dg[i === 'kit' ? 'poste' : i] = (S.dg[i === 'kit' ? 'poste' : i] || 0) + +n; if (i === 'kit') Luzes.instala(+n); stat('decos', +n); } else if (kind === 'papel') { const c = Casa.d(); if (!c.tp.includes(id)) c.tp.push(id); stat('moveis', 1); }
}
// ---------- fábricas ----------
function runFactories(dt) { if (Mes.corte('luz')) return; for (const f of FACT) { const s = S.fact[f.id]; if (!s || !s.on) continue; if (!s.busy) { if (sobra(f.in) >= f.n) { S.stock[f.in] -= f.n; s.busy = 1; s.t = 0; Ev.emit('stock'); } else continue; } s.t += dt * (hasSp('ipe') ? 1.33 : 1) * (1 + S.lv * 0.05); if (s.t >= f.t) { if (stockN() >= barnCap()) { s.t = f.t; continue; } s.busy = 0; s.t = 0; addStock(f.out, 1); addXp(ITEMS[f.out].xp); stat('factory', 1); stat('fez_' + f.out, 1); Ev.emit('made', f); } } }
// ---------- contratos ----------
function canMake(id) { if (CROP[id]) return CROP[id].ag ? Varzea.tem() : Est.planta(CROP[id]); if (id === 'buque') return Buque.faz(); for (const a of ANIMALS) if (a.out === id) return S.animals.some(x => x.type === a.id); for (const f of FACT) if (f.out === id && S.fact[f.id]) return true; return Oficio.pode(id); }
function newContract() {
  const c = pick(CLIENTS.filter(c => Cresce.lugar(c.id) && c.w.some(i => canMake(i) && Zero.sabe(i)) && !S.contracts.some(k => k.cl === c.id && !k.acc))) || null; if (!c) return; const it = c.w.filter(i => canMake(i) && Zero.sabe(i)).sort(() => Math.random() - 0.5).slice(0, Math.random() < 0.45 && S.lv > 2 ? 2 : 1), np = S.plots.reduce((a, b) => a + b, 0);
  const need = {}; let base = 0, era = 0; for (const id of it) { let n; if (CROP[id]) n = Math.round((6 + Math.random() * 10) * (0.7 + np * 0.42)); else { const a = ANIMALS.find(a => a.out === id); n = a ? Math.max(2, Math.round(S.animals.filter(x => x.type === a.id).length * (1 + Math.random() * 1.6))) : Math.round((3 + Math.random() * 5) * (0.6 + np * 0.2)); } n = Math.min(Math.max(2, Math.round(n * Zero.porte())), Math.round(barnCap() * 0.5)); need[id] = n; base += ITEMS[id].v * n; era += Real.velho(ITEMS[id], 'v') * n; }
  let gr = temPat('galpao') && Math.random() < 0.34 ? temPat('asfalto') && Math.random() < 0.4 ? 2 : 1 : 0; if (gr) { const k = Math.min(gr > 1 ? 4 : 2.3, barnCap() * 0.92 / Math.max(1, ...Object.values(need))); if (k > 1.4) { base = era = 0; for (const id in need) { need[id] = Math.round(need[id] * k); base += ITEMS[id].v * need[id]; era += Real.velho(ITEMS[id], 'v') * need[id]; } } else gr = 0; } // a distribuidora atrai pedidos maiores
  const m = (1.32 + Math.random() * 0.36) * (1 + gr * 0.12); S.contracts.push({ id: uid(), gr, cl: c.id, need, pay: cent((base * m + 35) * Verba.pedido()), xp: Math.round(8 + Math.pow(era, 0.56)), fol: Math.round(2 + Math.pow(era, 0.33)), days: 2 + ((Math.random() * 2) | 0), acc: 0 }); Ev.emit('contracts');
}
const contractOk = (c, cargo) => !c.cx && Object.keys(c.need).every(id => (qty(id) + (cargo ? cargo[id] || 0 : 0)) >= c.need[id]);
function deliver(cid, cargo, person) { const k = S.contracts.findIndex(c => c.id === cid); if (k < 0) return 0; const c = S.contracts[k]; if (!contractOk(c, cargo)) return 0; for (const id in c.need) { let n = c.need[id]; if (cargo && cargo[id]) { const u = Math.min(n, cargo[id]); cargo[id] -= u; n -= u; } S.stock[id] = qty(id) - n; } const pay = cent(c.pay * (person ? 1.2 : 1) * sellMul() * (Vale.tem('parque') ? 1.05 : 1)); S.contracts.splice(k, 1); cash(pay, 'contratos', { w: CLI[c.cl].nm }); Lampi.saiu(c.cl, c.need); addXp(c.xp); S.fol += c.fol; stat('contract', 1); Ev.emit('stock'); Ev.emit('contracts'); return pay; }
// ---------- patrocínios ----------
const proxOutdoor = () => { let l = S.lv; while (l < 60 && slotsFor(l) <= S.sp.length) l++; return l; };
function sponState(id) { const s = SPON[id], a = S.sp.find(x => x.id === id); if (a) return { on: 1, a }; if (S.lv < s.lv) return { no: 'Nível ' + s.lv }; if (S.fol < s.f) return { no: fmt(s.f) + ' seguidores' }; if (S.sp.length >= Zero.placas()) return { no: S.obz ? 'Monte uma placa' : 'Nível ' + proxOutdoor(), cheio: 1 }; return { ok: 1 }; }
function sign(id) { if (!sponState(id).ok) return false; S.sp.push({ id, days: 6, prog: 0 }); const b = SPON[id].day; cash(b, 'patrocinio', { w: SPON[id].nm }); addXp(20 + SPON[id].lv * 8); Ev.emit('sponsor', id); return true; }
// ---------- banco ----------
const juros = () => Viz.amigo('neusa') ? 1.05 : 1.1; function takeLoan(k) { const l = LOANS[k]; if (S.lv < l.lv || S.loans.length >= 2 || S.loans.some(x => x.k === k)) return false; S.loans.push({ k, left: cent(l.v * juros()), day: cent(l.v * juros() / 8) }); cash(l.v, 'emp', { w: 'Banco do Vale' }); Ev.emit('buy', { kind: 'loan' }); return true; }
function payLoan(k) { const i = S.loans.findIndex(x => x.k === k); if (i < 0 || S.cash < S.loans[i].left) return false; cash(-S.loans[i].left, 'inv', { w: 'Empréstimo quitado', f: 't' }); S.loans.splice(i, 1); Ev.emit('buy', { kind: 'loan' }); return true; }
function worth() { let v = S.cash - Mes.deve() + Neg.vale() + (S.ban && S.ban.rec || 0) + CELB[S.cel].p * 0.5 + WIFI[S.wifi].p * 0.5; S.plots.forEach((p, i) => { if (p) v += PLOTS[i].p; if (S.irr[i]) v += IRR(i); }); for (const id in S.veh) v += VEH_BY[id].p * (Usado.velho(id) ? 0.4 : 0.8); for (const f of FACT) if (S.fact[f.id]) v += f.p; for (const a of S.animals) v += AN[a.type].p * 0.8; for (const t of CURT) for (let n = 0; n < Cur.n(t); n++) v += CURR[t].p * [1, 6, 30][n]; for (let i = 0; i <= S.house; i++) v += HOUSE[i].p; for (let i = 0; i <= S.barn; i++) v += BARN[i].p; for (const u of UPG) if (has(u.id)) v += u.p * 0.7; for (const k in S.stock) v += S.stock[k] * ITEMS[k].v; for (const l of S.loans) v -= l.left; return cent(v); }
// ---------- redes sociais ----------
function postScore() { const kinds = new Set(); for (let i = 0; i < TILES; i++) if (crop[i] >= 0) kinds.add(crop[i]); return Math.round((12 + kinds.size * 7 + new Set(S.animals.map(a => a.type)).size * 9 + S.animals.length * 2 + Object.keys(S.veh).length * 9 + S.house * 22 + Object.keys(S.fact).length * 12 + S.sp.length * 14 + styleScore(S.wear) * 0.8 + S.lv * 4 + enfeites()) * (S.veh.gt ? 1.3 : 1) * (Vale.tem('luzes') ? 1.1 : 1)); }
const enfeites = () => { const L = Sitio.DE.filter(e => e[5]); return Math.min(120, new Set(L.map(e => e[0])).size * 4 + L.length * 0.6); }; // fazenda enfeitada rende seguidores
const camMul = () => CELB[S.cel].cam;
function post(auto, by, leg) { let g = Math.round(postScore() * (auto ? 1 : camMul()) * (0.85 + Math.random() * 0.3) + S.fol * 0.03) * (Viz.amigo('bia') ? 1.1 : 1); g = Math.round(g); S.fol += g; S.postDay = S.day; S.posts.unshift({ id: uid(), day: S.day, g, likes: Math.round(g * (2 + Math.random() * 3)), cap: leg || pick(CAPS), auto: auto ? 1 : 0, by }); S.posts.length = Math.min(S.posts.length, 12); stat('posts', 1); addXp(10 + S.lv * 2); Ev.emit('post', g); return g; }
const CAPS = ['Mais um dia no Vale', 'Olha o tamanho dessa safra!', 'Do campo para a sua mesa', 'Aqui o trabalho começa cedo', 'Vista do escritório de hoje', 'Colheita fresquinha', 'Orgulho dessa terra', 'Cresce que nem mato, vale que nem ouro'];
// ---------- fim do dia ----------
const manuVeh = id => id === 'bike' ? 0 : cent(manu(VEH_BY[id].p, MANU.veh) * (Viz.amigo('tiao') ? 0.8 : 1) * Gar.manu() * Verba.oficina()), manuFab = id => cent(manu(FACT.find(f => f.id === id).p, MANU.fact) * (Viz.amigo('tiao') ? 0.8 : 1) * Verba.oficina());
const manutencao = () => { let t = 0; for (const id in S.veh) t += manuVeh(id); for (const id in S.fact) t += manuFab(id); return t; };
function closeDay() {
  Conta.mudo++; for (const s of S.sp) cash(cent(SPON[s.id].day * Hora.vivi), 'patrocinio', { w: SPON[s.id].nm }); Mes.junta(); let f = Math.min(Cur.gasto(), Mes.livre()); if (f) cash(-f, 'racao');
  for (const l of S.loans) { const p = Math.min(l.day, l.left, Math.max(0, S.cash)); if (p) cash(-p, 'parcelas'); l.left = cent(l.left - p); } S.loans = S.loans.filter(l => l.left > 0); Conta.mudo--;
  for (const s of S.sp) s.days--; const gone = S.sp.filter(s => s.days <= 0); S.sp = S.sp.filter(s => s.days > 0); for (const g of gone) { Ev.emit('note', { app: 'patrocinios', t: 'Contrato com ' + SPON[g.id].nm + ' terminou', x: 'Renove no outdoor da fazenda.' }); }
  if (gone.length) Ev.emit('sponsor'); const p = profit(S.fin), rec = { d: S.day, in: S.fin.in, out: S.fin.out, inv: S.fin.inv, p }; if (p > S.best) { S.best = p; } S.days.push(rec); if (S.days.length > 14) S.days.shift(); Tempero.sozinha(); S.day++; S.fin = today(); Mes.vira();
  for (const c of S.contracts) c.days--; S.contracts = S.contracts.filter(c => c.days > 0 || c.cx); for (const k in ITEMS) { S.hist[k].push(+S.pr[k].toFixed(3)); if (S.hist[k].length > 8) S.hist[k].shift(); S.tg[k] = 0.9 + Math.random() * 0.32; } Preco.dia();
  S.rain = 0; S.willRain = S.rainNext; S.rainNext = Math.random() < 0.26; Ev.emit('contracts'); Ev.emit('day', rec);
}
// ---------- missões ----------
function missionVal(k) { if (k.startsWith('cam:')) return Caminho.valor(k); if (S.obz) { const z = Zero.meta(k); if (z !== undefined) return z; } if (k === 'des') { const m = MISSIONS[S.mi]; return m && m.kk ? Math.max(0, (S.st[m.kk] || 0) - (S.mb && S.mb[0] === S.mi ? S.mb[1] : S.st[m.kk] || 0)) : 0; } if (k === 'obras') return Vale.feitas(); if (k === 'especies') return especies(); if (k === 'estrelas') return Mae.total(); if (k.startsWith('fact_')) return S.fact[k.slice(5)] ? 1 : 0; if (k === 'seq') return S.st.seq || 0; if (k === 'coracoes') return Viz.total(); if (k === 'historias') return Object.keys(VIZ).filter(i => Viz.amigo(i)).length; if (k === 'museu') return Museu.n(); if (k === 'fossmu') return Fossil.n(); if (k === 'fregueses') return S.fe ? S.fe.f : 0; if (k === 'receitas') return Object.keys(S.rc || {}).length; if (k === 'aconchego') return Casa.pontos(); if (k === 'pelagens') return Object.values(S.pl || {}).reduce((a, l) => a + l.length, 0); if (k === 'animals') return S.animals.length; if (k === 'plots') return S.plots.reduce((a, b) => a + b, 0); if (k === 'irr') return S.irr.reduce((a, b) => a + b, 0); if (k === 'sponsors') return S.sp.length; if (k === 'cargo') return VEHS.some(v => v.cap && v.id !== 'bike' && S.veh[v.id]) ? 1 : 0; if (k === 'staff') return S.staff.length; if (k === 'facts') return Object.keys(S.fact).length; if (k === 'bestDay') return Math.max(S.best, profit(S.fin)); if (k === 'gps') return has('gpsT') || has('gpsC') ? 1 : 0; if (k === 'followers') return S.fol; if (k === 'house') return S.house; if (k === 'cel') return S.cel === 'tatu1' ? 0 : 1; if (k === 'wifi') return S.wifi; if (VEH_BY[k]) return S.veh[k] ? 1 : 0; return S.st[k] || 0; }
function checkMission() { const m = MISSIONS[S.mi]; if (!m || Duo.socio()) return; const v = missionVal(m.k); if (v >= m.n) { for (const q of S.msgs) if (q.t === m.m) q.n = 0; S.mi++; Zero.proxima(); trilha(); cash(m.r, 'metas', { w: 'Meta concluída', x: m.t }); addXp(m.x); Ev.emit('mission', m); sendMission(); } }
function message(who, t, calmo) { S.msgs.push({ who, t, d: S.day, n: calmo ? 0 : 1 }); if (S.msgs.length > 40) S.msgs.shift(); if (!calmo) Ev.emit("msg", { who, t }); }
function sendMission() { const m = MISSIONS[S.mi]; if (m) message(m.who, m.m, S.set.guia !== 0 && (S.obz ? S.mi <= -ZM.length : S.mi < 3)); } // a primeira meta quem mostra é o guia; da segunda em diante a Vó Cida também manda recado
// ---------- passagem do tempo ----------
const hour = () => S.time; const isNight = () => { const h = Avo.on ? Avo.h % 24 : S.time; return h < 6 || h >= 20; };
let _mT = 0; const metaPasso = dt => { _mT -= dt; if (_mT <= 0) { _mT = 0.4; checkMission(); } };
// com o celular, um painel ou uma conversa na tela, o dia espera: relógio, plantas, fábricas, equipe, entregas e prazos param juntos
const parado = () => (mode === 'phone' || mode === 'sheet' || Salao.para() || Lar.para()) && !Duo.segura(); // no co-op, o dia só espera quando os dois param
function tick(dt) {
  const a = S.time; if (Feira.on) dt *= 0.45; S.time += dt * (isNight() ? 12 : 4) / 60; if (a < 6 && S.time >= 6) closeDay(); if (S.time >= 24) S.time -= 24;
  if (S.willRain && S.time > 9 && S.time < 9.5) { S.willRain = false; S.rainT = 55; Ev.emit('note', { app: 'clima', t: 'Começou a chover', x: 'A chuva rega tudo de graça.' }); }
  if (S.rainT > 0) { S.rainT -= dt; S.rain = Math.min(1, S.rain + dt * 0.4); if (S.rain > 0.4) for (let i = 0; i < TILES; i++) if (crop[i] >= 0 && !wet[i]) { wet[i] = 1; Ev.emit('tile', { i, k: 'regar' }); } } else if (S.rain > 0) S.rain = Math.max(0, S.rain - dt * 0.25);
  growAll(dt); runFactories(dt); for (const k in S.pr) S.pr[k] += (S.tg[k] * Preco.folga(k) - S.pr[k]) * Math.min(1, dt / 110); Preco.passo(dt);
  if (S.time >= 7 && S.time < 19) S.cT -= dt * 1.2; if (S.cT <= 0) { S.cT = (32 + Math.random() * 24) * Zero.gap(); if (S.st.crop_trigo >= 8 && Zero.tem('posto') && S.contracts.length < Math.min(5, 2 + (S.lv >> 2), Zero.pedidos())) newContract(); }
  for (const an of S.animals) if (!an.rdy && !an.fi) { an.t += dt * (Zero.raiz('bicho') ? 1.12 : 1) * Cur.forca(an.type); if (an.t >= AN[an.type].t) { an.rdy = 1; Ev.emit('animal', an); } }
  Cur.passo(dt); metaPasso(dt);
}
function collect(an) { if (!an.rdy) return 0; if (Visita.on) return Vivo.recolhe(an); const A = AN[an.type]; if (stockN() >= barnCap()) return 'cheio'; an.rdy = 0; an.t = 0; const n = Bicho.rende(an); addStock(A.out, n); addXp(ITEMS[A.out].xp); stat('collect', n); stat('fez_' + A.out, n); return A.out; }

// ---------- salvar ----------
function pack() { let g = ''; for (let i = 0; i < TILES; i++) g += crop[i] < 0 ? '00' : String(Math.min(99, Math.floor(grow[i] * 99 + 1e-3))).padStart(2, '0'); S.ts = Date.now(); const o = Object.assign({}, S, { T: Array.from(til).join(''), C: Array.from(crop, c => c < 0 ? '.' : c.toString(36)).join(''), G: g, W: Array.from(wet).join('') }); o.animals = S.animals.map(a => ({ type: a.type, t: Math.round(a.t), id: a.id, rdy: a.rdy, nm: a.nm, p: a.p, am: a.am, ac: a.ac, fi: a.fi })); return JSON.parse(JSON.stringify(o)); }
function unpack(o) {
  const b = newState(), semCel = o.cel === undefined; S = Object.assign(b, o); S.bal = o.bal; if (typeof S.mp === 'number') { S.pm = S.mp; delete S.mp; } /* era dos prêmios do museu; hoje é o lugar do mural */ if (!o.cd) { /* o centro ficou mais longe: o que estava estacionado lá foi junto */ S.cd = 1; if (S.px > 44) S.px += CID; for (const k in S.veh) if (S.veh[k].x > 44) S.veh[k].x += CID; if (S.made) S.msgs.push({ who: 'osvaldo', t: 'O centro da cidade cresceu! Tem cinema, sorveteria, estação de trem e uma prainha. O ônibus leva você: abra o mapa e escolha para onde quer ir.', d: S.day, n: 1 }); } if (!CELB[S.cel]) S.cel = 'tatu1'; if (semCel) { S.mi += S.mi >= 9 ? 2 : S.mi >= 6 ? 1 : 0; S.celNew = 1; } S.set = Object.assign(newState().set, o.set); S.wear = Object.assign(newState().wear, o.wear); for (const k in ITEMS) { if (S.pr[k] === undefined) { S.pr[k] = 1; S.tg[k] = 1; S.hist[k] = [1, 1]; } }
  for (const k of ['plots', 'irr']) while (S[k].length < NP) S[k].push(0);
  if (o.T) for (let i = 0; i < TILES; i++) { til[i] = +o.T[i] || 0; crop[i] = o.C[i] === '.' || o.C[i] === undefined ? -1 : parseInt(o.C[i], 36); if (crop[i] >= CROPS.length) crop[i] = 0; grow[i] = +o.G.slice(i * 2, i * 2 + 2) / 99 || 0; wet[i] = +o.W[i] || 0; } delete S.T; delete S.C; delete S.G; delete S.W;
}
function freshTiles() { til.fill(0); crop.fill(-1); grow.fill(0); wet.fill(0); for (let i = 0; i < 48; i++) til[i] = 1; for (let i = 0; i < 16; i++) { crop[i] = 0; grow[i] = i < 10 ? 1 : 0.5; wet[i] = 1; } }
function fromOld(d) { // traz a fazenda da versão antiga: vira dinheiro, bichos e experiência
  const val = { trigo: 25, cenoura: 42, morango: 70, milho: 85, girassol: 120, abobora: 210, ovo: 45, la: 120, trufa: 200, leite: 230 }; let c = d.coins || 0; for (const k in d.inv || {}) c += (val[k] || 0) * d.inv[k]; c = cent(Real.de(c)); S.cash = cent(S.cash + c); let n = 0; for (const a of d.animals || []) if (AN[a.type] && S.animals.length < PEN[0].cap) { S.animals.push({ type: a.type, t: 0, id: uid() }); n++; } S.upg.luvas1 = d.can > 0 ? 1 : undefined; if (d.boots) { S.own.push('shoes:tenis'); S.wear.shoes = 'tenis'; } return { c, n };
}
function awayGains(sec) { // o que rendeu enquanto o jogo estava fechado
  sec = Math.min(sec, 2 * 3600); if (sec < 60) return null; for (let i = 0; i < TILES; i++) if (crop[i] >= 0 && (wet[i] || Varzea.on((i / 48) | 0))) grow[i] = Math.min(1, grow[i] + sec / growTime(crop[i])); let tot = 0, n = Math.floor(Math.min(24 + S.stand * 40, Math.floor(sec / 60)) / Zero.espera()), it = 0; const c0 = S.cash; Conta.mudo++; for (let i = 0; i < n; i++) { const b = standBuy(1); if (!b) break; it += b.n; } Conta.mudo--; tot = cent(S.cash - c0); for (const a of S.animals) if (!a.fi) { a.t += sec; if (a.t >= AN[a.type].t) a.rdy = 1; } return { tot, it, sec, tu: Turma.fora(sec) };
}
const Cloud = { doc: null, dev: null, last: 0, dirty: false, ok: false, lastTs: 0, conflict: false };
function saveLocal() { if (!S || !S.made || Cloud.conflict || Visita.on || Duo.socio() || (Cap.on && !Cap.livreSalva)) return null; if (!Cofre.minha()) { Cofre.outra(); return null; } const o = pack(); Cofre.poe(o); return o; }
async function saveCloud(force) { if (!Cloud.doc || !S || !S.made || Cloud.conflict || Visita.on || Duo.on || Duo.emDuo() || (Cap.on && !Cap.livreSalva)) return; if (Cloud.busy) { if (force) Cloud.again = true; return; } if (!force && Date.now() - Cloud.last < 40000) return; Cloud.busy = true; Cloud.last = Date.now(); try { const o = pack(); await Cloud.doc.set({ dev: Cloud.dev, ts: o.ts, save: JSON.stringify(o) }); Cloud.lastTs = o.ts; Cloud.ok = true; } catch (e) { Cloud.ok = false; } Cloud.busy = false; if (Cloud.again) { Cloud.again = false; if (Cloud.ok) saveCloud(true); } }
async function cloudInit() { // mesma fazenda no celular e no computador
  try { Cloud.dev = localStorage.getItem('vale-dev'); if (!Cloud.dev) { Cloud.dev = uid(); localStorage.setItem('vale-dev', Cloud.dev); } } catch (e) { Cloud.dev = uid(); }
  if (Nuvem.on) return Nuvem.comeca(); if (!window.claude || !claude.use) return false; const lim = (p, ms) => Promise.race([p, new Promise((r, x) => setTimeout(() => x(new Error('tempo')), ms))]);
  try { const [db, user] = await lim(Promise.all([claude.use('db'), claude.use('user')]), 9000); if (!db || !user) return false; const id = await lim(user.id(), 5000); if (!id) return false; const doc = db.collection('data/users/' + id).doc('vale2'), d = await lim(doc.get(), 9000); Cloud.doc = doc; Cloud.ok = true; try { Cloud.g = db.collection('data/users/' + id).doc('guardadas'); Raiz.busca(); } catch (e) { } const v = d && d.exists ? d.data() : null; return v && v.save ? { ts: v.ts, dev: v.dev, save: JSON.parse(v.save) } : null; } catch (e) { return false; }
}
function cloudWatch(cb) { if (Nuvem.on) { Nuvem.vigia(cb); return; } if (!Cloud.doc || !Cloud.doc.onSnapshot) return; try { Cloud.doc.onSnapshot(d => { const v = d && d.exists ? d.data() : null; if (v && v.save && v.dev !== Cloud.dev && v.ts > (Cloud.lastTs || 0) && v.ts > (S ? S.loadTs || 0 : 0) && !Cloud.conflict) { Cloud.conflict = true; cb(JSON.parse(v.save)); } }, () => { }); } catch (e) { } }
