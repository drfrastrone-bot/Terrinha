'use strict';
// ============================================================
// duo.js — co-op: a mesma fazenda em dois (ou mais) aparelhos do mesmo Wi-Fi, e quem entra faz tudo o que o dono faz
// O aparelho de quem abriu é o dono: só nele o tempo passa, a equipe trabalha, a banca vende e a fazenda é salva.
// Quem entra joga em uma cópia inteira. O que a pessoa faz muda a cópia na hora, e a diferença vai para o dono (junta.js). O dono devolve o resultado.
// Sala: h/{número} o que o dono manda { a: até onde ele já juntou de cada um, o: mudanças } · o/{pessoa}/{número} o que cada um fez { L, T: canteiros, x: experiência, f: roupa }
// O que é de cada pessoa (roupa, ajustes, semente na mão…) está em MEU e não passa para o outro lado.
// 'vale-duo', 'vale-duo2', 'vale-duo3': as fazendas a dois. A fazenda de sempre continua no lugar dela e nunca é tocada.
// S.duo = { p: { fazenda: { n nome, l rosto, w roupa } } }: quem já fez parte · S.adois: 1 = nasceu como fazenda a dois
// ============================================================
const Duo = {
  on: null, fundo: false, VAGAS: ['vale-duo', 'vale-duo2', 'vale-duo3'], eco: 0,
  MEU: new Set(['look', 'wear', 'set', 'nome', 'nota', 'px', 'pz', 'sel', 'moved', 'loadTs', 'ts', 'naLoja', 'quiet', 'vvc', 'vvn', 'vvh', 'ef', 'of', 'fj', 'fid', 'duo', 'lk', 'cop', 'copAv', 'celNew', 'v', 'bal', 'made', 'st0']),
  MUNDO: new Set(['time', 'rain', 'rainT', 'cT', 'willRain']), POS: new Set(['x', 'z', 'ry', 'v']),
  socio() { return !!this.on && !this.on.d; }, dono() { return !!this.on && !!this.on.d; },
  // o que não vai no pacote: do lado de quem entrou, do lado do dono, e o que o dono manda só de vez em quando porque muda o tempo todo
  pulaS: p => Duo.MEU.has(p[0]) || Duo.MUNDO.has(p[0]) || (p[0] === 'te' && p[1] === 'c') || (p[0] === 'veh' && Duo.POS.has(p[2])),
  pulaD: p => Duo.pulaS(p) || p[0] === 'pr' || p[0] === 'tg' || ((p[0] === 'animals' || p[0] === 'enc' || p[0] === 'fact') && p[2] === 't') || (p[0] === 'st' && p[1] === 'play'),
  pulaV: p => (p[0] === 'veh' && Duo.POS.has(p[2])) || (p[0] === 'te' && p[1] === 'c'),
  // no meio do Arrumar, só o resultado interessa: o que está sendo arrumado espera
  PRESO: ['lay', 'casa', 'obz', 'ofi', 'plots', 'ponte', 'terra', 'mat', 'dg'], preso: () => mode === 'obra' || mode === 'deco',
  // quem é a pessoa, para a fazenda reconhecer na próxima vez. Não diz nada sobre ela
  pid() { if (!Cloud.dev) try { Cloud.dev = localStorage.getItem('vale-dev'); if (!Cloud.dev) { Cloud.dev = uid(); localStorage.setItem('vale-dev', Cloud.dev); } } catch (e) { Cloud.dev = uid(); } return String(Cloud.dev).replace(/\W/g, '').slice(0, 24); },
  copia: o => JSON.parse(JSON.stringify(o)),
  // o que muda por fora enquanto alguém arruma a fazenda também entra no "desfazer" de quem arruma
  poupa(f) {
    if (mode !== 'obra' || !Obra.ini) return f(); const a = [S.cash, S.fin.inv, this.copia(S.mat || {}), this.copia(S.dg || {})], r = f(), d = S.cash - a[0], e = S.fin.inv - a[1], q = (x, y) => { const o = {}; for (const k in Object.assign({}, x, y)) if ((y[k] || 0) !== (x[k] || 0)) o[k] = (y[k] || 0) - (x[k] || 0); return o; }, m = q(a[2], S.mat || {}), g = q(a[3], S.dg || {}), soma = (t, D) => { if (!Object.keys(D).length) return t; const o = JSON.parse(t || '{}'); for (const k in D) { o[k] = Math.max(0, (o[k] || 0) + D[k]); if (!o[k]) delete o[k]; } return JSON.stringify(o); };
    if (d || e || Object.keys(m).length || Object.keys(g).length) { for (const h of [Obra.ini, ...Obra.hist, Obra.risco && Obra.risco.antes]) if (h) { h.cash += d; h.inv += e; h.mat = soma(h.mat, m); h.dg = soma(h.dg, g); } Obra.saldo(); } return r;
  },
  // o dono está arrumando, mas quem está com ele não: o dia segue
  roda(dt) { if (!this.segura() || Cap.on || (S.time < 6 && S.time > 5.96)) return; this.fundo = true; this.poupa(() => { tick(dt); Tr.sale -= dt; if (Tr.sale <= 0) { Tr.sale = standEvery() * (0.7 + Math.random() * 0.6); standBuy(1); } }); this.fundo = false; },
  raizes(a, b) { return new Set([...Object.keys(a), ...Object.keys(b)].filter(k => !this.MEU.has(k) && !this.MUNDO.has(k))); },
  // ---------- dono ----------
  comeca(V) { this.on = { d: 1, env: {}, ck: {}, ack: {}, h: 0, ss: uid(), t: 0, tl: 5, esp: {} }; this.foto(); },
  foto() { const D = this.on; D.env = {}; D.ck = {}; for (const k in S) if (!this.MEU.has(k) && !this.MUNDO.has(k)) D.env[k] = this.copia(S[k] === undefined ? null : S[k]); },
  // a fazenda inteira, para quem está entrando ou perdeu alguma parte
  tudo(u) { const D = this.on; this.mandaD(1); const o = pack(); o.zh = D.h; o.zs = D.ss; o.za = u && D.ack[u] || 0; if (D.novos) o.zn = 1; const g = u && Vivo.on.G[u], p = g && g.f.id && S.duo && S.duo.p[g.f.id]; if (p) o.zp = p; if (this.preso()) for (const k of this.PRESO) if (D.env[k] !== undefined) o[k] = this.copia(D.env[k]); delete o.duo; for (const k of ['cop', 'copAv', 'loadTs', 'of', 'fj']) delete o[k]; if (o.te && o.te.c) { o.te = Object.assign({}, o.te); delete o.te.c; } return Visita.cod(o); },
  mandaD(ja) {
    const D = this.on, L = [], lento = ja || D.tl <= 0, ob = this.preso(); if (lento) D.tl = 5; for (const k of this.raizes(D.env, S)) { if (ob && this.PRESO.includes(k)) continue; if (S[k] === undefined && D.env[k] === undefined) continue; const j = JSON.stringify(S[k]); if (!lento && D.ck[k] === j) continue; D.ck[k] = j; Junta.dif(D.env[k], S[k], [k], L, lento ? this.pulaS : this.pulaD, 1); }
    for (const o of L) Junta.poe(D.env, o); const a = JSON.stringify(D.ack); if (!L.length && D.ua === a) return; D.ua = a; if (!Object.keys(Vivo.on.G).length) return; D.h++; const n = q => String(q).padStart(7, '0'); Fio.junta(Vivo.sala('h'), { [n(D.h)]: JSON.stringify({ a: D.ack, o: L }), [n(D.h - 160)]: null });
  },
  passoD(rt) { const D = this.on; D.t -= rt; D.tl -= rt; if (D.t > 0) return; D.t = Direto.algum() ? 0.08 : 0.14; this.mandaD(); const f = Vivo.ficha(); if (D.f !== f) { if (D.f) Fio.joga(Vivo.sala('c/' + Fio.u), f); D.f = f; } this.juntos(); },
  // chegou o que alguém fez. Os pacotes entram na ordem: se um se perdeu, os seguintes esperam por ele
  pacotes(u, L) { if (!this.dono() || !L) return; for (const n in L) if (+n >= 9e6) { Dupla.pacote(u, L[n]); delete L[n]; } /* não é da fazenda: é recado da dupla */ const D = this.on, E = D.esp[u] || (D.esp[u] = {}); for (const n in L) { const k = +n; if (k > (D.ack[u] || 0)) E[k] = L[n]; else Fio.joga(Vivo.sala(`o/${u}/${n}`), null); } for (;;) { const n = (D.ack[u] || 0) + 1, t = E[n]; if (t === undefined) break; delete E[n]; D.ack[u] = n; Fio.joga(Vivo.sala(`o/${u}/${String(n).padStart(7, '0')}`), null); const g = Vivo.on.G[u]; if (!g) continue; try { const q = JSON.parse(t); this.fundo = mode !== 'play'; this.poupa(() => this.junta1(g, q)); } catch (e) { console.warn('co-op', e); } this.fundo = false; } },
  junta1(g, q) {
    const R = new Set(), ob = this.prontas(), L = Array.isArray(q.L) ? q.L.slice(0, 4000) : [], tarde = L.some(o => o[1] === 'x' && (o[0][0] === 'enc' || o[0][0] === 'contracts') && String(o[2])[0] === '#' && !(S[o[0][0]] || []).some(e => '#' + e.id === o[2])); for (const o of L) { if (tarde && (o[1] === '+' || o[1] === 'i')) { R.add(o[0][0]); continue; } /* a outra pessoa abriu esta caixa antes */ if (!Array.isArray(o) || !Array.isArray(o[0]) || this.pulaS(o[0])) continue; if (o[2] !== undefined && typeof o[2] === 'object') o[2] = Copia.limpa(o[2]); if (Junta.poe(S, o)) R.add(o[0][0]); }
    if (Array.isArray(q.T)) { const m = q.T.length; for (const [i, t, c, w] of q.T.slice(0, TILES)) { if (!Number.isInteger(i) || i < 0 || i >= TILES) continue; const c0 = crop[i], k = c < 0 && c0 >= 0 ? 'colher' : c >= 0 && c0 < 0 ? 'plantar' : t && !til[i] ? 'arar' : w && !wet[i] ? 'regar' : ''; til[i] = t ? 1 : 0; if (c !== c0) { crop[i] = clamp(c | 0, -1, CROPS.length - 1); grow[i] = 0; } wet[i] = w ? 1 : 0; if (k && m < 13) { fxTile(i, k, true); if (k === 'colher' && Fx.fly.length < 14) flyItem(CROPS[c0].id, tileX(i), 0.5, tileZ(i), () => [g.x, 1.1, g.z]); } } Field.dirty = true; }
    if (Number.isFinite(q.x) && q.x > 0) poeXp(Math.min(q.x, 1e7)); if (q.f) { const f = Vivo.abreFicha(q.f); if (f) { g.f.look = f.look; g.f.wear = f.wear; g.cru = q.f; g.p.dress(f.look, f.wear); this.lembra(g); Fio.joga(Vivo.sala('c/' + g.u), q.f); } } if (R.size) this.renova(R, ob); saveT = Math.min(saveT, 3);
  },
  lembra(g) { if (!g.f.id) return; if (!S.duo || !S.duo.p) S.duo = { p: {} }; S.duo.p[g.f.id] = { n: g.nm, l: g.f.look, w: g.f.wear }; }, conhece: f => !!(f.id && S.duo && S.duo.p && S.duo.p[f.id]),
  // ---------- quem entra ----------
  abre(t) { const o = Visita.abreCod(t); if (!o) return null; const z = { h: o.zh | 0, s: String(o.zs || ''), a: o.za | 0, p: o.zp, n: o.zn }; for (const k of ['zh', 'zs', 'za', 'zp', 'zn']) delete o[k]; const s = Copia.serve(o); return s ? { o: s, z } : null; },
  pessoa(z) { const D = this.on, p = z.p, eu = D.eu0, f = p && p.l && p.w ? Vivo.abreFicha(JSON.stringify({ n: eu.nome, l: p.l, w: p.w })) : null; return { look: f ? f.look : eu.look, wear: f ? f.wear : eu.wear }; },
  entra(q, B) {
    const o = q.o, eu = S.made ? pack() : null; if (eu) saveLocal(); const D = this.on = { d: 0, eu, eu0: { look: this.copia(S.look), wear: this.copia(S.wear), nome: S.nome, set: S.set, fid: S.fid }, n: q.z.a, pend: [], hn: q.z.h, ss: q.z.s, mx: 0, t: 0, C: {}, cx: {}, nT: new Map() }; mode = 'fade'; $('fade').classList.add('on'); if (Dentro.on) Dentro.larga(); D.pes = this.pessoa(q.z);
    return new Promise((sim, nao) => setTimeout(() => {
      if (sheetOn) closeSheet(); sheetQ = []; if (Phone.on) Phone.close(true); mode = 'fade'; try { this.monta(o); const a = Sitio.perto(LOC.porteira.x, 13); [P.x, P.z] = a; P.ry = Math.PI; } catch (e) { this.on = null; applySave(eu); if (!eu) { mode = 'title'; $('stage').classList.add('t'); titleInfo(); } else mode = 'play'; $('fade').classList.remove('on'); nao(e); return; }
      stepCam(0, true); mode = 'play'; D.ok = 1; sim(); if (q.z.n) { this.chega(); setTimeout(() => $('fade').classList.remove('on'), 60); } else { Snd.play('abre'); setTimeout(() => $('fade').classList.remove('on'), 200); }
    }, 380));
  },
  // põe a fazenda do dono neste aparelho, com a pessoa daqui
  monta(o) {
    const D = this.on, e = D.eu0, sel = S && S.farm === o.farm && S.sel; Dupla.larga(); applySave(o); S.look = this.copia(D.pes.look); S.wear = this.copia(D.pes.wear); S.nome = e.nome; S.set = e.set; S.fid = e.fid; S.nota = NOTAS[0].v; S.moved = 1; S.sel = CROP[sel] ? sel : S.sel; delete S.of; delete S.fj; S.ef = null; Stage.tam = S.set.tam; Stage.letra = S.set.letra ? 1 : 0; Stage.fit(); dressPlayer(); this.sombra(); D.B = this.copia(D.Sh); this.fotoT(); D.mi = S.mi; D.lv = S.lv; D.dia = S.day; D.obz = this.prontas();
  },
  sombra() { const D = this.on; D.Sh = {}; D.ck = {}; for (const k in S) if (!this.MEU.has(k) && !this.MUNDO.has(k) && S[k] !== undefined) { D.Sh[k] = this.copia(S[k]); D.ck[k] = JSON.stringify(S[k]); } },
  fotoT() { const D = this.on; D.T = [Uint8Array.from(til), Int8Array.from(crop), Uint8Array.from(wet)]; },
  // o que a pessoa fez desde a última vez
  colhe(ja) {
    const D = this.on; if (!D || D.d || !D.Sh || mode === 'fade' || D.trava || (this.preso() && !ja)) return; const L = [], q = {}; for (const k of this.raizes(D.Sh, S)) { const j = JSON.stringify(S[k]); if (D.ck[k] === j) continue; const n = L.length; Junta.dif(D.Sh[k], S[k], [k], L, this.pulaS); D.ck[k] = j; if (L.length > n) { if (S[k] === undefined) delete D.Sh[k]; else D.Sh[k] = JSON.parse(j); } }
    const T = [], [a, b, c] = D.T; for (let i = 0; i < TILES; i++) if (til[i] !== a[i] || crop[i] !== b[i] || wet[i] !== c[i]) { T.push([i, til[i], crop[i], wet[i]]); a[i] = til[i]; b[i] = crop[i]; c[i] = wet[i]; } if (L.length) q.L = L; if (T.length) q.T = T; if (D.mx) { q.x = D.mx; D.mx = 0; } const f = Vivo.ficha(); if (D.f !== f) { q.f = f; D.f = f; }
    if (!Object.keys(q).length) return; D.n++; q.n = D.n; D.pend.push(q); for (const t of T) { D.nT.set(t[0], D.n); Vivo.on.pd[t[0]] = 1e15; } this.envia(q);
  },
  envia(q) { const V = Vivo.on; if (!Direto.algum() && (!Fio.ok || !V.ok || V.some)) return; const o = Object.assign({}, q); delete o.n; Fio.joga(Vivo.sala(`o/${Fio.u}/${String(q.n).padStart(7, '0')}`), JSON.stringify(o)); q.em = performance.now(); },
  // chegou o resultado do dono. Cada pacote tem um número: entram em ordem, e esperam se a pessoa está no meio do Arrumar, de uma cena ou da noite
  chegou(k, t) { const D = this.on; if (!this.socio() || !D.Sh || t === null || !(+k > D.hn)) return; let m = null; try { m = JSON.parse(t); } catch (e) { } if (!m || !Array.isArray(m.o)) return; D.cx[+k] = m; this.segue(4); },
  segue(max) { const D = this.on; for (let i = 0; i < max && !this.espere() && D.cx[D.hn + 1]; i++) { const m = D.cx[++D.hn]; delete D.cx[D.hn]; this.aplica(m); } },
  espere() { return mode === 'fade' || !!this.on.trava || this.preso() || !!Cap.on; },
  viuT(i) { const T = this.on.T; if (T) { T[0][i] = til[i]; T[1][i] = crop[i]; T[2][i] = wet[i]; } }, // este canteiro veio do dono: não é novidade daqui
  aplica(m) {
    const D = this.on, V = Vivo.on; this.colhe(); const ack = (m.a && m.a[Fio.u]) || 0, R = new Set(), ob = D.obz; for (const o of m.o) if (Array.isArray(o) && Array.isArray(o[0]) && !this.pulaS(o[0])) { if (o[2] && typeof o[2] === 'object') o[2] = Copia.limpa(o[2]); R.add(o[0][0]); Junta.poe(D.B, o); } const X = new Set(R); for (const q of D.pend) if (q.n <= ack && q.L) for (const o of q.L) X.add(o[0][0]); D.pend = D.pend.filter(q => q.n > ack); for (const [i, n] of D.nT) if (n <= ack) { D.nT.delete(i); delete V.pd[i]; }
    for (const k of X) { const v = {}; if (D.B[k] !== undefined) v[k] = this.copia(D.B[k]); for (const q of D.pend) if (q.L) for (const o of q.L) if (o[0][0] === k) Junta.poe(v, this.copia(o)); if (v[k] === undefined) { delete S[k]; delete D.Sh[k]; } else { if (Junta.obj(v[k]) && Junta.obj(S[k]) && Array.isArray(v[k]) === Array.isArray(S[k])) Junta.concilia(S[k], v[k], [k], this.pulaV); else S[k] = v[k]; D.Sh[k] = this.copia(S[k]); } D.ck[k] = JSON.stringify(S[k]); }
    this.fundo = mode !== 'play'; try { if (R.size) this.renova(R, ob); D.obz = this.prontas(); this.festeja(); } finally { this.fundo = false; }
  },
  // perdeu alguma parte, ou a internet voltou: pega a fazenda inteira outra vez e refaz por cima o que ainda não tinha chegado ao dono
  async refaz() {
    const D = this.on, V = Vivo.on; if (!D || D.d || D.trava || !D.Sh) return; this.colhe(); D.trava = 1; let q = null; for (let i = 0; i < 4 && !q; i++) { try { q = this.abre(await this.pegaR()); } catch (e) { } if (this.on !== D) return; if (!q || q.z.h < D.hn - 1) { this.pede('tudo'); q = null; await new Promise(r => setTimeout(r, 900)); } } if (this.on !== D) return; if (!q) { D.trava = 0; return; }
    const g = [P.x, P.z, P.ry, S.time, S.rain], dn = Dentro.on; for (let i = 0; i < 40 && (mode !== 'play' || Dentro.on || Cap.on || P.veh || Pesca.st || Oficio.on); i++) { await new Promise(r => setTimeout(r, 500)); if (this.on !== D) return; [g[0], g[1], g[2]] = [P.x, P.z, P.ry]; } if (dn && Dentro.on) Dentro.larga(); D.pes = { look: S.look, wear: S.wear }; D.hn = q.z.h; if (q.z.s !== D.ss) { D.ss = q.z.s; D.n = q.z.a; D.pend = []; } else D.pend = D.pend.filter(p => p.n > q.z.a); D.nT.clear(); V.pd = {}; V.rc = {}; for (const n in D.cx) if (n <= D.hn) delete D.cx[n]; if (P.veh) exitCar(); this.monta(q.o); for (const p of D.pend) { if (p.L) for (const o of p.L) Junta.poe(S, this.copia(o)); if (p.T) for (const [i, t, c, w] of p.T) { til[i] = t; if (crop[i] !== c) { crop[i] = c; grow[i] = 0; } wet[i] = w; D.nT.set(i, p.n); V.pd[i] = 1e15; } } if (D.pend.length) { this.sombra(); this.fotoT(); Sitio.carrega(); Sitio.monta(); refreshBld(); } [P.x, P.z, P.ry, S.time, S.rain] = g; if (blocked(P.x, P.z, 0.27)) [P.x, P.z] = Sitio.perto(P.x, P.z); stepCam(0, true); D.trava = 0; for (const p of D.pend) this.envia(p);
  },
  pede(t) { Vivo.pede('d|' + t); },
  // a fazenda inteira: direto do outro aparelho ou pela sala
  async pegaR() { const V = Vivo.on; if (!Direto.algum()) return Fio.le(Vivo.sala('r')); V.rd = ''; this.pede('tudo'); for (let i = 0; i < 40 && !V.rd && Direto.algum(); i++) await new Promise(r => setTimeout(r, 60)); return V.rd || ''; },
  // subiu de nível ou bateu uma meta no aparelho do dono: a festa é dos dois
  festeja() { const D = this.on; this.eco = 1; try { if (S.lv > D.lv) Ev.emit('level', S.lv); if (S.mi > D.mi && MISSIONS[D.mi]) Ev.emit('mission', MISSIONS[D.mi]); } finally { this.eco = 0; } D.lv = S.lv; D.mi = S.mi; if (S.day !== D.dia) { D.dia = S.day; Est.ajusta(); Field.dirty = true; } },
  // ---------- redesenhar só o que o outro lado mudou ----------
  prontas: () => S.obz ? Object.keys(S.obz).filter(k => S.obz[k] >= 1).join() + '|' + S.obz.m : '',
  renova(R, ob) {
    const t = k => R.has(k), D = this.on; let tudo = t('lay') || t('ofi') || t('terra') || t('ponte') || t('mp') || t('raiz') || t('plots') || (t('upg') && !!has('silo2')) || (t('obz') && ob !== this.prontas()); if (mode === 'obra' && tudo) { D.dep = 1; tudo = false; }
    if (t('veh')) { for (const id in cars) if (!S.veh[id]) { scene.remove(cars[id].g); delete cars[id]; } ensureCars(); for (const id in S.veh) if (cars[id]) refreshLoad(id); } if (t('animals')) for (const k in animM) if (!S.animals.some(a => a.id === k)) { scene.remove(animM[k].m, animM[k].sp); delete animM[k]; } if (t('pen') && !tudo) clearAnimals();
    if (tudo) { Sitio.fila = null; Sitio.carrega(); Sitio.monta(); Zero.montaObras(); Zero.montaMato(); Zero.mostra(); Lenha.ass = Lenha.assina(); refreshBld(); refreshBoards(); resetSigns(); Field.dirty = true; MapV.base = null; passDirty = true; Carga.aloca(); if (!Dentro.on && !P.veh && blocked(P.x, P.z, 0.27)) [P.x, P.z] = Sitio.perto(P.x, P.z); }
    else { if (t('obz') || t('obt') || t('obf')) Zero.montaObras(); if (t('toco')) { Lenha.ass = Lenha.assina(); Sitio.monta('d'); } if (['house', 'barn', 'stand', 'pen', 'fact', 'wifi', 'upg', 'farm', 'irr'].some(t)) refreshBld(); if (t('irr')) Field.dirty = true; if (t('sp')) refreshBoards(); }
    if (t('pat')) { Patio.monta(); Sitio.monta('f'); Carga.aloca(); } if (t('contracts')) { for (const b of Carga.B) if (b) { Carga.pilha(b); if (b.T && b.st < 2) Carga.enche(b); } if (this.dono()) for (const c of Carga.L().slice()) if (c.cx.k >= c.cx.n) { const b = Carga.B.find(q => q && q.c === c.id); if (b) Carga.paga(c, b); } }
    if (t('enc')) this.caixas(); if (t('ran')) Rancho.monta(); if (t('ob')) Vale.carrega(); if (t('cel') || t('capa')) vestirCel(true); if (Dentro.on && ((t('casa') && Dentro.on === 'casa' && mode !== 'deco') || (t('ran') && Dentro.on === 'rancho') || (t('lav') && Dentro.on === 'lavra' && !Lavra.w && !Lavra.sumiu()) || (t('te') && Dentro.on === 'tempero' && !Salao.on) || (t('mu') && /^mu/.test(Dentro.on)))) { const a = [P.x, P.z]; Dentro.levanta(); Dentro.refaz(); [P.x, P.z] = a; if (Dentro.bloq(P.x, P.z, 0.27)) { P.x = Dentro.X + Dentro.porta[0]; P.z = Dentro.porta[1] - 1.5; } }
    Ev.emit('stock'); if (t('contracts')) Ev.emit('contracts'); if (Phone.on && !Phone.wait) { clearTimeout(this.pt); this.pt = setTimeout(() => { if (Phone.on && !Phone.wait) Phone.live(); }, 300); }
  },
  caixas() { for (const k in Entrega.m) if (!S.enc.some(e => e.id === k)) { scene.remove(Entrega.m[k].m); delete Entrega.m[k]; } for (const e of S.enc) if (e.st === 2 && !Entrega.m[e.id] && e.x !== undefined && !e.ab) { Entrega.cria(e); if (mode === 'play' && !Dentro.on) spark(e.x, 0.1, e.z, [0xf0e4c8, 0xffffff], 7, { s: 1.4, up: 1.2, r: 0.12, grow: 1.4, l: 0.6 }); } },
  // ---------- o dia de quem entrou: tudo o que é da pessoa. O que é do mundo chega pronto do dono ----------
  passo(dt) {
    if (Vivo.on && !Vivo.on.pa) growAll(dt); stepPlayer(dt); Gesto.passo(dt); Zero.passo(dt); Lenha.passo(dt); for (const id in cars) if (id !== P.veh && id === 'heli' && cars[id].y > 0.01 && !Vivo.guia(id)) { const c = cars[id]; c.power = Math.max(0, c.power - dt * 0.4); c.y = Math.max(0, c.y - dt * 3); c.anim(dt, 0, 0); placeCar(id); }
    this.equipe(dt); stepAnimals(dt); Cur.anima(dt); stepTraffic(dt); Entrega.passo(dt); Vias.passo(dt); Carga.passo(dt); Vale.passo(dt); Pesca.passo(dt); Penalti.passo(dt); Sorvete.passo(dt); stepFac(dt); Coz.passo(dt); Comb.passo(dt); Neg.passo(dt); Plantio.passo(dt); Oficio.passo(dt); Viz.passo(dt); Correio.passo(dt); Feira.passo(dt); Inseto.passo(dt); Cava.passo(dt); if (Dentro.on) Dentro.passo(dt); else { stepDog(dt); Festa.passo(dt); stepLife(dt); }
    Est.passo(dt); stepGuide(dt); Guia.tick(dt); stepNote(dt); if (comboT > 0) { comboT -= dt; if (comboT <= 0) { HUD.combo(null); for (const k in combo) delete combo[k]; } }
  },
  // a equipe trabalha no aparelho do dono; aqui ela só aparece trabalhando
  equipeD() { const L = []; for (const k in Crew) { const c = Crew[k], b = c.b; if (b && b.g.visible) L.push([k, Math.round(c.x * 20), Math.round(c.z * 20), Math.round(((c.ry % TAU) + TAU) % TAU * 10), Math.round((c.v || 0) * 10), b.act > 0 ? b.actK : '', b.tool.visible && b.act > 0 ? 1 : 0].join()); } return L.join(';').slice(0, 5800); },
  equipeV(t) { const D = this.on, M = D.C, tem = {}; for (const s of t.split(';')) { const q = s.split(','), m = /^([a-z]+):(\d)$/.exec(q[0]); if (!m || !STAFF_BY[m[1]] || q.length < 7) continue; tem[q[0]] = 1; let c = M[q[0]]; const x = +q[1] / 20, z = +q[2] / 20; if (![x, z, +q[3], +q[4]].every(Number.isFinite)) continue; if (!c) { const w = crewOf(m[1], Math.min(+m[2], STAFF_BY[m[1]].max - 1)).look; c = M[q[0]] = { p: Object.assign(new Person(w, w), { vivo: 1 }), x, z, ry: 0 }; scene.add(c.p.g); } c.de = [c.x, c.z]; c.vai = [x, z]; c.t = 0; c.r1 = +q[3] / 10; if (q[5] && GESTO[q[5]]) c.p.do(q[5], '', 0.9); } for (const k in M) if (!tem[k]) { scene.remove(M[k].p.g); delete M[k]; } },
  equipe(dt) { const M = this.on.C; for (const k in M) { const c = M[k]; c.t += dt; const d = dist(...c.de, ...c.vai), u = d > 8 ? 1 : Math.min(1, c.t / 0.86), an = d > 0.08 && u < 1; c.x = lerp(c.de[0], c.vai[0], u); c.z = lerp(c.de[1], c.vai[1], u); c.p.g.position.set(c.x, 0, c.z); c.p.g.visible = !Dentro.on; c.p.gira(dt, an ? Math.atan2(c.vai[0] - c.de[0], c.vai[1] - c.de[1]) : c.r1); c.p.anim(dt, an ? Math.min(1, d / 2) : 0); } },
  quadro(rt) {
    const D = this.on, V = Vivo.on; if (!D) return; if (D.d) { if (D.dep && mode === 'play') { D.dep = 0; this.renova(new Set(['lay'])); } if ((Fio.ok && V.pub) || Direto.algum()) this.passoD(rt); return; }
    if (!D.ok) return; this.segue(6); if (!this.espere()) { let f = !D.cx[D.hn + 1]; if (f) { f = false; for (const n in D.cx) { f = true; break; } } D.fa = f ? (D.fa || 0) + rt : 0; if (D.fa > 0.9) { D.fa = 0; this.refaz(); } } /* faltou um pedaço no meio */ if (D.dep && mode === 'play') { D.dep = 0; this.renova(new Set(['lay'])); } if ((D.t -= rt) > 0) return; D.t = Direto.algum() ? 0.08 : 0.14; this.colhe(); const n = performance.now(); if (Direto.vivo()) for (const q of D.pend) if (!q.em || n - q.em > 6000) { this.envia(q); break; } this.juntos();
  },
  // ---------- dormir: a noite só passa quando todos querem ----------
  dorme() {
    const D = this.on, V = Vivo.on; if (!D || !V) return false; const G = Object.values(V.G); if (!D.d && !G.length) { toast('Espere a conexão voltar para dormir.'); return true; } if (!G.length || D.sono === 2) return false; if (D.sono) return true; D.sono = 1; stopAll(); const nm = G.length > 1 ? 'quem está na fazenda' : G[0].nm; if (D.d) { D.sim = {}; for (const g of G) Vivo.avisa(g.u, 'sono'); } else this.pede('sono');
    sheet(`<div class="day unb vvw"><div class="vvd"><i></i><i></i><i></i></div><h2>Boa noite!</h2><p>Esperando ${esc(nm)} dormir também.</p><button class="btn" data-s="nao">Ficar mais um pouco</button></div>`, { lock: true, f: () => { closeSheet(); D.sono = 0; if (D.d) for (const g of G) Vivo.avisa(g.u, 'acorda'); else this.pede('acorda'); } }); return true;
  },
  querem(nm, u) { const D = this.on; if (D.sono === 1 && D.d) { this.noite(u); return; } if (D.sono === 1) { this.pede('durmo'); return; } D.quer = 1; Snd.play('nota'); if (mode !== 'play') toast(nm + ' quer dormir.'); sheet(`<div class="day unb"><h2>${esc(nm)} quer dormir</h2><p>Com todos na cama, o dia seguinte chega na hora.</p><div class="two"><button class="btn" data-s="nao">Ainda não</button><button class="btn go" data-s="sim" data-ok>Dormir também</button></div></div>`, { lock: true, keep: 1, f: k => { closeSheet(); D.quer = 0; if (k === 'sim') { if (D.d) this.noite(u); else this.pede('durmo'); } else if (D.d) Vivo.avisa(u, 'naosono'); else this.pede('naosono'); } }); },
  noite(u) { const D = this.on; if (!D.d) return; (D.sim || (D.sim = {}))[u] = 1; if (Object.keys(Vivo.on.G).some(k => !D.sim[k])) { if (D.sono !== 1) for (const k in Vivo.on.G) if (!D.sim[k]) Vivo.avisa(k, 'sono'); return; } if (sheetOn) closeSheet(); D.sim = {}; D.sono = 2; for (const k in Vivo.on.G) Vivo.avisa(k, 'noite'); const f = () => { if (mode === 'play') { sleep(); D.sono = 0; } else setTimeout(f, 200); }; f(); },
  escurece() { const D = this.on, dia = S.day; if (sheetOn) closeSheet(); D.sono = 0; stopAll(); if (mode === 'phone') Phone.close(true); mode = 'fade'; $('fade').classList.add('on'); Snd.play('dorme'); let n = 0; const f = () => { if (this.on !== D) return; mode = 'play'; this.segue(99); mode = 'fade'; if ((S.day === dia || (Vivo.on && Vivo.on.h > 12)) && n++ < 34) { setTimeout(f, 200); return; } if (Vivo.on && Vivo.on.h !== undefined) S.time = Vivo.on.h; Field.dirty = true; stepCam(0, true); $('fade').classList.remove('on'); mode = 'play'; setTimeout(() => toast('Bom dia! Dia ' + S.day + '.'), 700); }; setTimeout(f, 1500); },
  recado(t, nm) { const D = this.on; if (t === 'sono') this.querem(nm); else if (t === 'acorda') { if (D.quer && sheetOn) { closeSheet(); D.quer = 0; } } else if (t === 'naosono') { if (D.sono === 1) { D.sono = 0; if (sheetOn) closeSheet(); toast(nm + ' quer ficar mais um pouco.'); } } else if (t === 'noite') this.escurece(); },
  ouve(g, t) { const D = this.on; if (t === 'tudo') { const s = this.tudo(g.u); if (!Direto.manda(g.u, ['r', s])) Fio.joga(Vivo.sala('r'), s); } else if (t === 'sono') this.querem(g.nm, g.u); else if (t === 'durmo') this.noite(g.u); else if (t === 'acorda') { if (D.quer && sheetOn) { closeSheet(); D.quer = 0; } } else if (t === 'naosono') this.recado(t, g.nm); },
  // ninguém pisa no pé do outro: um arruma a fazenda por vez, e o dia só espera quando todos esperam
  juntos() { const G = Object.values(Vivo.on.G); this.on.anda = G.some(g => (!g.oc || g.oc === 'sv') && !(Salao.on && Salao.J.du && Salao.J.du.u === g.u && !Salao.J.du.so)); /* a noite a dois para o relógio dos dois */ }, segura() { return this.dono() && !!this.on.anda; }, serve() { if (!this.on || !Vivo.on) return ''; const g = Object.values(Vivo.on.G).find(g => g.oc === 'sv'); return g ? g.nm : ''; }, leiloa() { if (!this.on && !(Vivo.on && Vivo.on.coop)) return ''; const g = Object.values(Vivo.on.G).find(g => g.oc === 'lei'); return g ? g.nm : ''; }, arruma() { if (!this.on || !Vivo.on) return ''; const g = Object.values(Vivo.on.G).find(g => g.oc === 'ob'); return g ? g.nm : ''; },
  // ---------- voltar para casa ----------
  sai(t) {
    const D = this.on; if (!D || D.d || D.fim) return; if (Oficio.on) Oficio.cancela(1); Oficio.devolve(); Forja.devolve(); Carga.solta(); if (P.veh) exitCar(); if (mode === 'obra') Obra.sai(false); this.colhe(); D.fim = 1; const eu = D.eu, e0 = D.eu0; mode = 'fade'; $('fade').classList.add('on'); setTimeout(() => {
      if (sheetOn) closeSheet(); sheetQ = []; if (Phone.on) Phone.close(true); if (Dentro.on) Dentro.larga(); Vivo.sai(); for (const k in D.C) scene.remove(D.C[k].p.g); this.on = null; mode = 'fade'; applySave(eu); if (eu) { saveLocal(); if (Porta.vai) Porta.poe(); else { mode = 'play'; stepCam(0, true); } } else { S.nome = e0.nome; S.look = e0.look; S.wear = e0.wear; dressPlayer(); Porta.poe(); } $('fade').classList.remove('on'); if (t) toast(t);
    }, 700);
  },
  // ---------- as fazendas a dois ----------
  vagas() { return this.VAGAS.map(k => [k, readLocal(k)]).filter(q => q[1] && q[1].made); }, emDuo: () => Cofre.KS !== SAVE_KEY,
  escolhe(T) {
    const L = this.vagas(), solo = this.emDuo() ? readLocal(SAVE_KEY) : S.made ? S : null, tem = solo && solo.made, c = (k, o, s) => `<button class="vvp" data-s="${k}">${img('m:casa' + clamp(+o.house || 0, 0, 3))}<span><b>${esc(o.farm)}</b><small>${s} · dia ${+o.day} · nível ${+o.lv}</small></span>${svg('seta')}</button>`, abre = () => Visita.quem(() => Vivo.abre(1));
    const vai = k => { if (k === 'nova') { if (T && S.made) { Vivo.depois = 'nova'; $('t-play').click(); } else { if (T) this.palco(); this.nova(); } } else if (k === 'solo') { if (T) { Vivo.depois = 'solo'; $('t-play').click(); } else this.troca('', abre); } else this.troca(k, abre); }; if (!L.length && !tem) { vai('nova'); return; }
    Visita.abreFolha(`<div class="day unb vvi"><h2>Qual fazenda abrir?</h2><p>Quem entrar faz parte dela e mexe em tudo com você.</p><div class="vvi1">${L.map(([k, o]) => c(k, o, 'De vocês')).join('')}${tem ? c('solo', solo, 'Sua') : ''}${L.length < this.VAGAS.length ? `<button class="vvp nv" data-s="nova"><i>${svg('mais')}</i><span><b>Começar uma a dois</b><small>Do mato, com a terra do vô para dividir</small></span>${svg('seta')}</button>` : ''}</div><button class="btn" data-s="x">Voltar</button></div>`, k => { closeSheet(); if (T) { $('stage').classList.add('t'); mode = 'title'; } vai(k); });
  },
  palco() { Snd.init(); $('stage').classList.remove('t'); mode = 'play'; stepCam(0, true); },
  // sai de uma fazenda e abre outra neste aparelho. A de antes fica salva no lugar dela
  troca(k, f) {
    if (Cofre.KS === (k || SAVE_KEY) && !$('stage').classList.contains('t')) { f(); return; } const T = $('stage').classList.contains('t'), o = readLocal(k || SAVE_KEY), nome = S.nome; if (!o || !o.made) { toast('Não achei essa fazenda.'); return; } if (S.made && !T) saveLocal(); Snd.init(); mode = 'fade'; $('fade').classList.add('on'); setTimeout(() => {
      if (Dentro.on) Dentro.larga(); if (Phone.on) Phone.close(true); Cofre.vaga(k); Cofre.abre(o); if (!S.nome) S.nome = nome; S.nota = NOTAS[0].v; const g = awayGains(S.ts ? (Date.now() - S.ts) / 1000 : 0); Cofre.marca(); Cofre.reserva(); $('stage').classList.remove('t'); stepCam(0, true); mode = 'play'; $('fade').classList.remove('on'); if (g && g.tot > 0) note({ app: 'banco', t: 'Enquanto a fazenda descansava', x: `A banca vendeu ${rs(g.tot)}.` }); f();
    }, 380);
  },
  async casa() {
    if (Vivo.on) await Vivo.fecha(1); if (!this.emDuo()) return; const o = readLocal(SAVE_KEY); if (o && o.made) { this.troca('', () => toast('Você está na sua fazenda.')); return; }
    saveLocal(); const q = { nome: S.nome, look: S.look, wear: S.wear }; if (Dentro.on) Dentro.larga(); Cofre.vaga(''); applySave(null); Object.assign(S, q); dressPlayer(); Porta.poe();
  },
  apaga() { const k = Cofre.KS; if (!this.emDuo()) return; sheet(`<div class="day unb"><h2>Excluir ${esc(S.farm)}?</h2><p>A fazenda de vocês vai para Excluídas e fica lá por ${Lixo.DIAS} dias. Para trazer de volta, toque em Fazendas, no menu inicial. ${(readLocal(SAVE_KEY) || {}).made ? 'A sua continua igual.' : ''}</p><div class="two"><button class="btn" data-s="x" data-v>Não excluir</button><button class="btn ver" data-s="ok">Excluir</button></div></div>`, { f: async () => { closeSheet(); saveLocal(); if (Vivo.on) await Vivo.fecha(1); await this.casa(); const f = () => { if (Cofre.KS === k) { setTimeout(f, 200); return; } if (Lixo.exclui('d:' + k)) toast('A fazenda de vocês está em Excluídas.'); else toast('Falta espaço neste aparelho. Nada mudou.'); }; f(); } }); },
  // Ajustes, Jogo salvo
  linhas() {
    if (this.socio()) return `<div class="row"><div class="tx"><b>Você faz parte desta fazenda</b><span>Ela é salva no aparelho de ${esc(Vivo.on ? Vivo.on.nm : 'quem abriu')}.${this.on.eu ? ` ${esc(this.on.eu.farm)} continua guardada aqui.` : ''}</span></div></div>`;
    return `${Login.pode ? Login.linha() : ''}<div class="row"><div class="tx"><b>${Cofre.cheio ? 'Não está sendo salvo' : 'Salvo neste aparelho'}</b><span>${Cofre.cheio ? 'Falta espaço no aparelho.' : 'Esta é a fazenda de vocês. Fica separada da sua.'}</span></div></div><button class="row" data-a="copia"><div class="tx"><b>Guardar uma cópia</b><span>${S.cop ? 'Última cópia: ' + Copia.quando() : 'A fazenda inteira em um código'}</span></div>${svg('seta')}</button><button class="row red" data-a="duoapaga"><div class="tx"><b>Excluir a fazenda de vocês</b></div></button>`;
  },
  nova() {
    const k = this.VAGAS.find(k => !(readLocal(k) || {}).made); if (!k) return; const faz = () => Visita.quem(() => {
      let nm = 'Nossa Terrinha'; const html = `<div class="esc nom"><i>${svg('casa')}</i><small>Escritura</small><h2>A terra de vocês</h2><p>O ${esc(VONOME)} deixou esta terra para dividir. Tudo começa do mato, e vocês levantam cada pedaço juntos. Que nome ela vai ter?</p><button class="nmb" data-s="nome"><small>Nome da fazenda</small><b>${esc(nm)}</b>${svg('lapis')}</button><button class="btn go" data-s="ok">Assinar</button></div>`;
      sheet(html, { c: 'escr', lock: 1, f: q => { if (q === 'nome') { askName('Nome da fazenda', nm, v => { nm = v || nm; const e = $('sheet-b').querySelector('.nmb b'); if (e) e.textContent = nm; }); return; } if (q !== 'ok') return; Snd.play('compra'); closeSheet(); this.funda(k, nm); } });
    }); if (S.made || this.feita) faz(); else Prov.abre({ criar: 1, semNome: 1, fim: () => { this.feita = 1; faz(); } });
  },
  funda(k, nm) {
    if (S.made) saveLocal(); const e = { look: this.copia(S.look), wear: this.copia(S.wear), nome: S.nome, set: S.set }; mode = 'fade'; $('fade').classList.add('on'); setTimeout(() => {
      if (Dentro.on) Dentro.larga(); if (Phone.on) Phone.close(true); Cofre.vaga(k); applySave(null); Object.assign(S, e); for (const s in e.wear) if (s !== 'cor' && e.wear[s] !== 'nada' && !S.own.includes(s + ':' + e.wear[s])) S.own.push(s + ':' + e.wear[s]); S.farm = String(nm).trim().slice(0, 22) || 'Nossa Terrinha'; S.made = true; S.adois = 1; Notas.confere(1); dressPlayer(); refreshBld(); Zero.inicia(); [P.x, P.z] = [-18, 9]; P.ry = 0; ensureCars(); stepCam(0, true); Cofre.marca(); saveLocal(); $('stage').classList.remove('t'); mode = 'play'; $('fade').classList.remove('on'); Vivo.abre(1, 1);
    }, 380);
  },
  // a fazenda é nova: os dois chegam juntos, no mesmo ônibus
  espera() { const D = this.on; D.novos = 1; sheet(`<div class="day unb vvw"><div class="vvd"><i></i><i></i><i></i></div><h2>Esperando quem vem com você</h2><p>No outro aparelho, neste mesmo Wi-Fi, toque em <b>Jogar junto</b>. ${esc(S.farm)} aparece na lista.</p><button class="btn" data-s="so">Começar sem esperar</button></div>`, { lock: true, f: () => { closeSheet(); if (this.on === D && D.novos) { D.novos = 0; this.chega(); } } }); },
  chega() { const f = () => { if (!this.on) return; if (mode !== 'play' || sheetOn) { setTimeout(f, 250); return; } Volta.chega(() => { if (this.dono()) { saveLocal(); setTimeout(sendMission, 600); } }); }; f(); },
};
for (const o of [Obra, Casa]) o.abre = (f => function (a) { const q = Duo.arruma(); if (q) { toast(q + ' está arrumando a fazenda. Espere um pouquinho.'); Snd.play('erro'); return; } return f.call(this, a); })(o.abre);
