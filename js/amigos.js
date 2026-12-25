'use strict';
// ============================================================
// amigos.js — a aba Amigos, em Mensagens: pedido de amizade, conversa, convite, presente e ajuda
// A lista e as conversas ficam só neste aparelho, em 'vale-amigos'. O banco é um correio: o recado espera lá quem está com o jogo fechado e some assim que chega.
// /cod/{código}: de quem é o código · /gente/{pessoa}: f cartão · a quem pode ver e escrever · d agora (on jogando, v última vez, l nível, s porteira aberta, w Wi-Fi)
// /pede/{para}/{de}: pedido de amizade · /carta/{para}/{de}/{00 a 39}: recados a caminho. Quem pode o quê: database.rules.json
// D = { c meu código, cu de quem ele é, A: { pessoa: { f cartão, e 1 amizade 2 pedi 3 desfez, H conversa, n sem ler, q casa do correio, g presentes de hoje, a pedidos de hoje } }, P quem pediu, R recusados hoje, V recados que já chegaram }
// Recado: [id, hora, tipo, o quê, quantos, resposta a qual]. Tipo: m texto · p presente · a preciso de · c convite · ok amizade aceita. Coisa: 'milho', 'd:bolo' (prato) ou 'm:prego' (material)
// ============================================================
IC.amigo = icPx(['............', '..xxx.......', '.x...x....x.', '.x...x...xxx', '.x...x....x.', '..xxx.......', '............', '.xxxxx......', 'x.....x.....', 'x.....x.....', 'x.....x.....', '............']);
const Amigos = {
  K: 'vale-amigos', d: null, mem: 0, G: {}, C: {}, L: {}, inv: {}, lig: 0, w: '', ALF: 'ABCDEFGHJKMNPQRSTUVWXYZ23456789',
  LIM: { madeira: 20, pedra: 20, tabua: 20, prego: 20, tijolo: 20, viga: 2, ferro: 5, carvao: 5 }, DIA: 3, // quanto cabe em um presente de cada material, e quantos presentes por dia para cada pessoa
  // ---------- o que fica guardado aqui ----------
  le() { if (this.mem && this.d) return this.d; let o = null; try { o = JSON.parse(localStorage.getItem(this.K)); } catch (e) { } if (!o || typeof o !== 'object') o = {}; for (const k of ['A', 'P', 'R']) if (!o[k] || typeof o[k] !== 'object') o[k] = {}; if (!Array.isArray(o.V)) o.V = []; for (const u in o.A) if (!o.A[u] || !Array.isArray(o.A[u].H)) delete o.A[u]; return o; },
  get D() { return this.d || (this.d = this.le()); },
  muda(f, mudo) { const D = this.d = this.le(), r = f(D); for (const u in D.A) { const H = D.A[u].H; while (H.length > 60) { const i = H.findIndex(h => !(h.k === 'p' && (h.m ? h.e === 0 || h.e === 3 : !h.ab))); H.splice(i < 0 ? 0 : i, 1); } } try { localStorage.setItem(this.K, JSON.stringify(D)); } catch (e) { this.mem = 1; } if (!mudo) this.renova(); return r; },
  quer() { return Fio.pode && !!this.D.c; }, n() { if (!Fio.pode) return 0; const D = this.D; let n = Object.keys(D.P).length; for (const u in D.A) n += D.A[u].n || 0; return n; },
  hoje: () => new Date().toDateString(), emCasa: () => !!S && !!S.made && !Visita.on && !Vivo.fora(),
  ficha(u) { const t = this.D.A[u] ? this.D.A[u].f : this.D.P[u]; const k = u + t; if (this.fk !== k) { this.fk = k; this.fv = Vivo.abreFicha(t) || { nm: 'Visita', look: S.look, wear: S.wear, fz: '' }; } return this.fv; }, nome(u) { return this.ficha(u).nm; }, cara(u) { return Vivo.img(this.ficha(u)); },
  // ---------- coisas que se manda e se pede ----------
  tem(k) { return k.startsWith('m:') ? Mate.n(k.slice(2)) : k.startsWith('d:') ? (S.pt || {})[k.slice(2)] || 0 : S.stock[k] || 0; },
  vale(k) { const i = k.slice(2), q = (o, x) => Object.prototype.hasOwnProperty.call(o, x); return k.startsWith('m:') ? q(MATRB, i) && !!this.LIM[i] : k.startsWith('d:') ? q(RECB, i) : q(ITEMS, k); },
  lim: k => k.startsWith('m:') ? Amigos.LIM[k.slice(2)] || 1 : k.startsWith('d:') ? 1 : 10,
  // presente grande demais pularia o começo do jogo de quem recebe: o tamanho cresce com o nível da pessoa
  cabe(k, u) { const lv = (this.G[u] && this.G[u].l) || (this.D.A[u] && this.D.A[u].l) || 5, v = k.startsWith('m:') ? MATRB[k.slice(2)].p : k.startsWith('d:') ? 1 : ITEMS[k].v; return clamp(Math.floor((300 + 60 * lv) / v), 1, this.lim(k)); },
  img: k => k.startsWith('m:') ? img('i:' + k.slice(2)) : Viz.imP(k), nm: k => k.startsWith('m:') ? MATRB[k.slice(2)].nm : Viz.nomeP(k),
  qt: (k, n) => k.startsWith('m:') ? Mate.qt(k.slice(2), n) : k.startsWith('d:') ? RECB[k.slice(2)].nm : `${fmt(n)} de ${ITEMS[k].nm.toLowerCase()}`,
  poe(k, n) { const i = k.slice(2); if (k.startsWith('m:')) Mate.poe(i, n); else if (k.startsWith('d:')) { S.pt = S.pt || {}; S.pt[i] = Math.max(0, (S.pt[i] || 0) + n); } else S.stock[k] = Math.max(0, (S.stock[k] || 0) + n); Ev.emit('stock'); },
  // ---------- ligação ----------
  async comeca() { // a primeira vez: ganha um código e entra na rede
    if (!S.nome) { const v = await new Promise(ok => askName('Como você se chama?', '', ok, 16)); S.nome = Vivo.nome(v || ''); if (S.nome === 'Visita') { S.nome = ''; return false; } saveLocal(); }
    if (!this.D.c) this.muda(D => { D.c = this.sorteia(); }); try { await Fio.liga(); await this.linha(true); for (let i = 0; i < 60 && !this.lig && this.lg; i++) await new Promise(ok => setTimeout(ok, 150)); } catch (e) { } this.renova(); return !!this.lig;
  },
  // quem já está jogando junto entra na rede sem precisar abrir a aba: assim um pode pedir a amizade do outro
  entra() { if (!this.D.c) this.muda(D => { D.c = this.sorteia(); }, 1); this.linha(Fio.ok); },
  sorteia() { const a = new Uint8Array(6); crypto.getRandomValues(a); return Array.from(a, n => this.ALF[n % this.ALF.length]).join(''); },
  // chamado por Fio quando a linha abre ou cai
  async linha(on) {
    if (!on) { if (this.lig) { this.lig = 0; this.renova(); } return; } if (!this.quer() || !Fio.u || this.lig || this.lg || performance.now() < (this.nao || 0)) return; this.lg = 1;
    try { if (this.D.cu === Fio.u) this.ouve(); /* quem já tem cadastro recebe os recados na hora */ await this.registra(); this.lig = 1; } catch (e) { this.nao = performance.now() + (/permission/i.test(e.code || e.message) ? 6e4 : 5000); } this.lg = 0; if (!this.lig) return; this.ouve(); this.conta(1); this.despacha(); Fio.rede().then(r => { this.w = r; this.conta(); }).catch(() => { }); this.renova();
  },
  async registra() {
    const u = Fio.u, D = this.D, p = (c, v) => Fio.prazo(Fio.poeEm(c, v), 12); if (D.cu !== u) { // este aparelho ganhou outra identidade: o código e os pedidos vão de novo
      for (let i = 0; ; i++) { try { await p('cod/' + this.D.c, u); break; } catch (e) { if (i > 4 || !/permission/i.test(e.code || e.message)) throw e; this.muda(q => { q.c = this.sorteia(); }, 1); } } this.muda(q => { if (q.cu) for (const k in q.A) if (q.A[k].e === 1) q.A[k].e = 2; q.cu = u; q.fe = ''; }, 1); this.solta(); }
    if (S.nome && ((!Vivo.fora() && !Visita.on) || !this.D.fe)) { const f = this.meu(); if (f !== this.D.fe) { await p(`gente/${u}/f`, f); this.muda(q => { q.fe = f; }, 1); } } await Promise.all(Object.keys(this.D.A).filter(k => this.D.A[k].e !== 3).map(async k => { await p(`gente/${u}/a/${k}`, 1); if (this.D.A[k] && this.D.A[k].e === 2 && !this.D.A[k].pe) await this.bate(k); }));
    this.ult = ''; await Fio.prazo(Fio.ref(`gente/${u}/d`).onDisconnect().update({ on: null, s: null, v: { '.sv': 'timestamp' } }), 12);
  },
  meu() { const o = JSON.parse((Vivo.fora() && Vivo.on.f) || Vivo.ficha()); delete o.i; delete o.r; return JSON.stringify(o); }, // o meu cartão: nome, rosto, roupa e fazenda
  bate(u) { return Fio.prazo(Fio.poeEm(`pede/${u}/${Fio.u}`, this.D.fe || this.meu()), 12).then(() => this.muda(D => { if (D.A[u]) D.A[u].pe = 1; }, 1)).catch(() => { }); },
  // o que os amigos podem saber de mim agora
  sala() { const V = Vivo.on; return V && V.d && V.pub ? (V.coop ? 'c' : 'v') + '|' + V.c : ''; },
  conta(tudo) { if (!this.lig) return; const o = { on: 1, s: this.sala() || null, l: S.made && !Vivo.fora() ? Math.max(1, S.lv | 0) : null, w: this.w || null }, t = JSON.stringify(o); if (t === this.ult && !tudo) return; if (o.l === null) delete o.l; this.ult = t; o.v = { '.sv': 'timestamp' }; Fio.ref(`gente/${Fio.u}/d`).update(o).catch(() => { this.ult = ''; }); },
  // ---------- ouvir ----------
  liga1(k, p, f, ruim) { if (this.L[k]) return; const r = Fio.ref(p), g = s => f(s.val()); this.L[k] = () => r.off('value', g); r.on('value', g, () => { delete this.L[k]; if (ruim) ruim(); }); }, solta(u) { for (const k in this.L) if (!u || k.endsWith(':' + u)) { this.L[k](); delete this.L[k]; } },
  ouve() { const me = Fio.u; this.liga1('pede', 'pede/' + me, v => this.pediram(v || {})); this.liga1('carta', 'carta/' + me, v => this.recebe(v || {})); for (const u in this.D.A) if (this.D.A[u].e === 1) this.segue(u); },
  segue(u) {
    this.liga1('d:' + u, `gente/${u}/d`, v => { this.G[u] = v || {}; if (v && v.l && this.D.A[u] && this.D.A[u].l !== v.l) this.muda(D => { if (D.A[u]) D.A[u].l = v.l; }, 1); this.renova(); }, () => { if (this.lig && this.D.A[u] && this.D.A[u].e === 1) this.muda(D => { D.A[u].e = 3; }); delete this.G[u]; });
    this.liga1('f:' + u, `gente/${u}/f`, v => { if (v && this.D.A[u] && this.D.A[u].f !== v && Vivo.abreFicha(v)) this.muda(D => { if (D.A[u]) D.A[u].f = String(v).slice(0, 900); }); }); this.liga1('e:' + u, `carta/${u}/${Fio.u}`, v => this.confere(u, v || {}));
  },
  // ---------- pedidos de amizade ----------
  pediram(v) {
    const novos = [], ja = []; this.muda(D => { const P = {}; for (const u of Object.keys(v).slice(0, 12)) { const t = String(v[u]).slice(0, 900); if (D.R[u] === this.hoje() || !Vivo.abreFicha(t)) continue; if (D.A[u] && D.A[u].e !== 3) { ja.push([u, t]); continue; } P[u] = t; if (!D.P[u]) novos.push(u); } D.P = P; });
    for (const [u, t] of ja) this.aceita(u, t); for (const u of novos) this.avisa(u, 'Quer ter você na lista de amigos.');
  },
  async pede(u, cru) {
    if (!this.lig && !(await this.comeca())) { this.fala('Confira a internet e tente de novo.', 1); return; } if (u === Fio.u) { this.fala('Este código é o seu!', 1); return; } if (this.D.P[u]) { this.aceita(u); return; } if (this.D.A[u] && this.D.A[u].e === 1) { this.fala(this.nome(u) + ' já está na sua lista.'); return; }
    try { await Fio.prazo(Fio.poeEm(`gente/${Fio.u}/a/${u}`, 1), 12); await Fio.prazo(Fio.poeEm(`pede/${u}/${Fio.u}`, this.D.fe || this.meu()), 12); } catch (e) { this.fala('Não consegui mandar o pedido. Confira a internet.', 1); return; }
    this.muda(D => { const a = D.A[u]; D.A[u] = { f: cru, t: Date.now(), e: 2, pe: 1, H: a ? a.H : [], n: 0, q: a ? a.q : 0 }; }); this.fala(`Pedido enviado. Assim que ${this.nome(u)} aceitar, aparece aqui.`);
  },
  async aceita(u, t) {
    const f = t || this.D.P[u]; if (!f) return; const novo = !this.D.A[u] || this.D.A[u].e !== 1; try { await Fio.prazo(Fio.poeEm(`gente/${Fio.u}/a/${u}`, 1), 12); await Fio.prazo(Fio.poeEm(`pede/${Fio.u}/${u}`, null), 12); } catch (e) { this.fala('Não consegui aceitar agora. Confira a internet.', 1); return; }
    this.muda(D => { const a = D.A[u]; delete D.P[u]; D.A[u] = Object.assign({ t: Date.now(), H: [], n: 0, q: 0 }, a, { f, e: 1 }); }); this.segue(u); if (novo) { this.envia(u, 'ok'); Snd.play('meta'); buzz([14, 24, 30]); } else this.envia(u, 'ok', 1);
  },
  recusa(u) { this.muda(D => { delete D.P[u]; D.R = { [u]: this.hoje() }; }); if (this.lig) Fio.poeEm(`pede/${Fio.u}/${u}`, null).catch(() => { }); },
  desfaz(u) { this.solta(u); delete this.G[u]; if (this.lig) for (const p of [`gente/${Fio.u}/a/${u}`, `pede/${u}/${Fio.u}`]) Fio.poeEm(p, null).catch(() => { }); this.muda(D => { delete D.A[u]; }); },
  // ---------- mandar ----------
  envia(u, k, x, n, re) { const i = uid(); this.muda(D => { const a = D.A[u]; if (!a) return; a.q = ((a.q || 0) + 1) % 40; a.H.push({ i, m: 1, t: Date.now(), k, x, n, re, e: 0, s: a.q }); }); this.despacha(); return i; },
  marca(u, i, f) { this.muda(D => { const h = D.A[u] && D.A[u].H.find(q => q.i === i); if (h) f(h, D.A[u]); }); },
  // manda tudo o que ainda não foi, sem uma mensagem esperar a outra nem um amigo esperar o outro. Sem internet, espera a linha voltar
  F: {},
  despacha() { if (!this.lig || !Fio.ok) return; for (const u in this.D.A) if (this.D.A[u].e !== 2) for (const h of this.D.A[u].H) if (h.m && h.e === 0 && !this.F[h.i]) { this.F[h.i] = 1; this.manda1(u, h).catch(() => { }).then(() => { delete this.F[h.i]; }); } },
  async manda1(u, h) {
    const t = JSON.stringify([h.i, h.t, h.k, h.x === undefined ? '' : h.x, h.n || 0, h.re || '']); let s = h.s || 0; for (let c = 0; c < 40; c++, s = (s + 1) % 40) {
      const C = this.C[u] || {}, n = String(s).padStart(2, '0'); if (C[n] && !String(C[n]).startsWith('["' + h.i + '"')) continue; /* esta casa do correio está ocupada */ const p = `carta/${u}/${Fio.u}/${n}`; try { await Fio.prazo(Fio.poeEm(p, t), 12); this.marca(u, h.i, q => { q.e = 1; q.s = s; }); return true; } catch (e) {
        if (!/permission/i.test(e.code || e.message)) return false; let v; try { v = await Fio.le(p); } catch (x) { return false; } if (typeof v === 'string' && v.startsWith('["' + h.i + '"')) { this.marca(u, h.i, q => { q.e = 1; q.s = s; }); return true; } // já tinha ido, só não voltou a resposta
        if (v === null) { this.marca(u, h.i, (q, a) => { q.e = 3; a.e = 3; }); return true; }
      }
    } return false; // a caixa está cheia: tenta de novo mais tarde
  },
  // sumiu do correio: a pessoa recebeu
  confere(u, v) { this.C[u] = v; const a = this.D.A[u]; if (!a) return; const L = a.H.filter(h => h.m && h.e === 1 && !String(v[String(h.s).padStart(2, '0')] || '').startsWith('["' + h.i + '"')).map(h => h.i); if (L.length) this.muda(D => { for (const h of D.A[u].H) if (L.includes(h.i)) h.e = 2; }); },
  // ---------- receber ----------
  limpa: t => String(t || '').replace(/[<>\u0000-\u001f\u200b-\u200f\u202a-\u202e]/g, ' ').trim().slice(0, 140),
  recebe(v) {
    const fora = [], L = [], av = []; for (const u in v) for (const n in v[u]) { fora.push([u, n]); let q = null; try { q = JSON.parse(v[u][n]); } catch (e) { } if (Array.isArray(q) && /^\w{4,16}$/.test(q[0]) && Number.isFinite(q[1])) L.push([u, q]); } if (!fora.length) return; const ab = Phone.on && Phone.cur === 'mensagens' ? Phone.arg.ami : '', seg = [];
    this.muda(D => {
      for (const [u, [i, t, k, x, n, re]] of L.sort((p, q) => p[1][1] - q[1][1])) {
        const a = D.A[u]; if (!a || D.V.includes(i)) continue; D.V.push(i); const h = { i, t: Math.min(t, Date.now()), k }; if (a.e !== 1) { a.e = 1; seg.push(u); } if (k === 'ok') { if (x) continue; } else if (k === 'm') { h.x = this.limpa(x); if (!h.x) continue; } else if (k === 'p' || k === 'a') { h.x = String(x); if (!this.vale(h.x)) continue; h.n = clamp(n | 0, 1, this.lim(h.x)); if (k === 'p' && re) { h.re = String(re).slice(0, 16); const q = a.H.find(g => g.m && g.k === 'a' && g.i === h.re); if (q) q.ab = (q.ab || 0) + h.n; } } else if (k === 'c') { if (!/^[cv]\|[a-z0-9]{16}$/.test(x)) continue; h.x = x; } else continue;
        a.H.push(h); if (u !== ab) { a.n = (a.n || 0) + 1; av.push([u, h]); } else Snd.play('nota');
      } D.V = D.V.slice(-240);
    }); for (const [u, n] of fora) Fio.poeEm(`carta/${Fio.u}/${u}/${n}`, null).catch(() => { }); for (const u of seg) this.segue(u); for (const [u, h] of av.slice(-3)) this.avisa(u, this.resumo(h)); if (ab) this.renova();
  },
  resumo(h) { const nm = h.k === 'm' ? h.x : h.k === 'p' ? (h.m ? 'Você mandou ' : 'Mandou um presente: ') + this.qt(h.x, h.n) : h.k === 'a' ? (h.m ? 'Você pediu ' : 'Precisa de ') + this.qt(h.x, h.n) : h.k === 'c' ? h.m ? 'Você chamou para a fazenda' : 'Chamou você para a fazenda' : h.m ? 'Você aceitou o pedido' : 'Aceitou o seu pedido de amizade!'; return nm; },
  avisa(u, x) { note({ app: 'mensagens', who: 'ami', ami: u, big: 1, fo: this.cara(u), t: this.nome(u), x, f: () => this.abre(u) }); }, fala(t, r) { if (Phone.on) phToast(t, r); else toast(t); },
  abre(u) { openApp('mensagens', this.D.A[u] ? { ami: u, now: 1 } : { tab: 'amigos', now: 1 }); },
  // ---------- convite para a fazenda ----------
  // se a pessoa está no mesmo Wi-Fi, abre em co-op; de longe, em visita. Quem foi convidado entra sem bater
  convidei(u) { return !!this.inv[u] && performance.now() - this.inv[u] < 9e5; },
  convida(u) {
    const g = this.G[u] || {}, nm = this.nome(u); if (g.s) { this.vai(u); return; } if (Vivo.fora() || Visita.on) { this.fala('Volte para a sua fazenda antes de convidar.', 1); return; } if (!g.on) { this.fala(nm + ' não está com o jogo aberto agora. Mande uma mensagem para combinar.', 1); return; }
    if (Phone.on) Phone.close(true); if (Dentro.on) { Dentro.sai(() => this.convida(u)); return; } const f = () => { const V = Vivo.on; if (!V) return; this.inv[u] = performance.now(); this.conta(); this.envia(u, 'c', (V.coop ? 'c' : 'v') + '|' + V.c); toast(`Convite enviado. ${nm} entra direto, sem bater.`); }, perto = !!g.w && g.w === this.w;
    if (Vivo.dono()) { if (Vivo.on.coop && !perto) { toast('A fazenda está aberta em co-op, só para este Wi-Fi.'); return; } f(); return; } Vivo.abre(perto ? 1 : 0, 0, f);
  },
  vai(u) {
    const s = (this.G[u] || {}).s, nm = this.nome(u); if (!s) { this.fala('A porteira já fechou. Combine com ' + nm + '.', 1); return; } if (Vivo.fora() || Visita.on) { this.fala('Volte para a sua fazenda antes.', 1); return; } if (Vivo.dono() && Object.keys(Vivo.on.G).length) { this.fala('Tem gente na sua fazenda. Feche a porteira antes.', 1); return; } const [k, c] = s.split('|'); if (k === 'c' && this.G[u].w !== this.w) { this.fala(`${nm} está em co-op, só para quem está no mesmo Wi-Fi.`, 1); return; }
    if (Phone.on) Phone.close(true); const go = () => Vivo.chegou(c, k === 'c' ? this.w : undefined, 1); if (Dentro.on) Dentro.sai(go); else go();
  },
  // quem está com a porteira aberta para visita (o co-op já aparece na lista do Wi-Fi) · dá para pedir amizade a esta pessoa?
  abertos() { return this.lig ? Object.keys(this.D.A).filter(u => this.D.A[u].e === 1 && this.G[u] && /^v/.test(this.G[u].s || '')) : []; }, pode(u) { const a = this.D.A[u]; return Fio.pode && (!a || a.e === 3); },
  // ---------- presente e pedido de ajuda ----------
  hj(u, k) { const g = this.D.A[u] && this.D.A[u][k]; return g && g.d === this.hoje() ? g.n : 0; }, mais1(a, k) { const d = this.hoje(); a[k] = { d, n: (a[k] && a[k].d === d ? a[k].n : 0) + 1 }; },
  grade(t, p, L, sub, f) { sheet(`<div class="prm"><div class="nth"><div><small>${p}</small><h2>${t}</h2></div><button class="btn sm fxx" data-s="x" aria-label="Fechar">${svg('x')}</button></div>${L.length ? `<div class="gfg">${L.map(k => `<button data-s="g" data-i="${k}">${this.img(k)}<b>${this.nm(k)}</b><small>${sub(k)}</small></button>`).join('')}</div>` : `<div class="fim">${svg('presente')}<span>Seu celeiro está vazio. Uma mensagem também aquece o coração.</span></div>`}</div>`, { c: 'xl', f: (_, b) => { closeSheet(); f(b.dataset.i); } }); },
  quantos(k, max, ini, t, ok, f, x) {
    let n = clamp(ini, 1, max); const d = k.startsWith('d:'); sheet(`<div class="day unb amq"><small>${t}</small><div class="unf">${this.img(k)}</div><h2></h2>${max > 1 ? `<div class="amn"><button data-s="menos" aria-label="Menos">${svg('menos')}</button><b></b><button data-s="mais" aria-label="Mais">${svg('mais')}</button></div>` : ''}${x ? `<p>${x}</p>` : ''}<div class="two"><button class="btn" data-s="x">Agora não</button><button class="btn go" data-s="ok" data-ok>${ok}</button></div></div>`, { f: q => { if (q === 'ok') { closeSheet(); f(n); return; } n = clamp(n + (q === 'mais' ? 1 : -1) * (max > 10 && n >= 10 && !(q === 'menos' && n === 10) ? 5 : 1), 1, max); ve(); } });
    const ve = () => { const e = $('sheet-b'); e.querySelector('h2').textContent = d ? this.nm(k) : this.qt(k, n); const b = e.querySelector('.amn b'); if (b) b.textContent = n; }; ve();
  },
  presente(u) {
    if (!this.podeDar(u)) return; const L = [...MATR.concat([MATRB.ferro, MATRB.carvao]).map(m => 'm:' + m.id), ...Object.keys(S.pt || {}).map(k => 'd:' + k), ...Object.keys(S.stock).filter(k => ITEMS[k]).sort((a, b) => ITEMS[b].v - ITEMS[a].v)].filter(k => this.vale(k) && this.tem(k) > 0), nm = this.nome(u), r = this.DIA - this.hj(u, 'g');
    this.grade('Escolha o presente', `Para ${esc(nm)}, hoje ainda ${r > 1 ? 'dá para mandar ' + r : 'dá para mandar mais 1'}`, L, k => k.startsWith('d:') ? 'Feito na cozinha' : 'Você tem ' + fmt(this.tem(k)), k => { const m = Math.min(this.tem(k), this.cabe(k, u)); this.quantos(k, m, Math.min(m, 5), 'Presente para ' + esc(nm), 'Mandar', n => { this.da(u, k, n); this.abre(u); }); });
  },
  podeDar(u) { if (!this.emCasa()) { this.fala('Na sua fazenda dá para mandar presentes.', 1); return false; } if (this.hj(u, 'g') >= this.DIA) { this.fala(`${this.DIA} presentes por dia para cada pessoa. Amanhã tem mais.`, 1); return false; } return true; },
  // ajudar: manda o que a pessoa pediu
  ajuda(u, i) {
    const h = this.D.A[u].H.find(q => q.i === i); if (!h || !this.podeDar(u)) return; const falta = h.n - (h.ab || 0), t = this.tem(h.x), m = Math.min(falta, t); if (m < 1) { this.fala('Você não tem ' + this.nm(h.x).toLowerCase() + ' agora.', 1); return; } this.quantos(h.x, m, m, `${esc(this.nome(u))} precisa de ${this.qt(h.x, falta)}`, 'Mandar', n => { this.da(u, h.x, n, i); this.abre(u); }, t < falta ? `Você tem ${fmt(t)}.` : '');
  },
  da(u, k, n, re) {
    if (!Cofre.minha()) Cofre.fresca(); if (!this.podeDar(u) || this.tem(k) < n || !this.D.A[u]) return; this.poe(k, -n); saveLocal(); this.muda(D => { const a = D.A[u]; this.mais1(a, 'g'); if (re) { const h = a.H.find(q => q.i === re); if (h) h.ab = (h.ab || 0) + n; } }, 1); this.envia(u, 'p', k, n, re); stat('mandou', 1); P.body.sente('feliz', 2); Snd.play('meta'); toast(`${this.qt(k, n)} a caminho de ${this.nome(u)}!`);
  },
  pedir(u) {
    if (this.hj(u, 'a') >= this.DIA) { this.fala('Por hoje, os pedidos para ' + this.nome(u) + ' já foram. Amanhã tem mais.', 1); return; } const L = [...MATR.map(m => 'm:' + m.id), ...['ferro', 'carvao'].filter(k => Mate.n(k) || (S.st && S.st.minerou)).map(k => 'm:' + k), ...Object.keys(ITEMS).filter(k => canMake(k) || S.stock[k] !== undefined).sort((a, b) => ITEMS[a].v - ITEMS[b].v)], nm = this.nome(u);
    this.grade('Do que você precisa?', `Pedir para ${esc(nm)}`, L, k => 'Você tem ' + fmt(this.tem(k)), k => { const m = this.lim(k); this.quantos(k, m, Math.min(m, 10), 'Pedir para ' + esc(nm), 'Pedir', n => { if (!this.D.A[u]) return; this.muda(D => this.mais1(D.A[u], 'a'), 1); this.envia(u, 'a', k, n); Snd.play('meta'); this.abre(u); }); });
  },
  // abrir um presente (ou pegar de volta um que não chegou): entra no celeiro uma vez só
  pega(u, i) {
    if (!this.emCasa()) { this.fala('Abra quando voltar para a sua fazenda.', 1); return; } if (!Cofre.minha()) Cofre.fresca(); const h = this.muda(D => { const q = D.A[u] && D.A[u].H.find(e => e.i === i); if (!q || q.k !== 'p' || q.ab || (q.m && q.e !== 3)) return null; q.ab = 1; return q; }); if (!h) return; this.poe(h.x, h.n); saveLocal(); if (h.m) { this.fala(this.qt(h.x, h.n) + ' de volta.'); Snd.play('colhe'); return; }
    Snd.play('nivel'); P.body.sente('feliz', 4); sheet(`<div class="day unb"><small>Presente de ${esc(this.nome(u))}</small><div class="unf">${this.img(h.x)}</div><h2>${this.qt(h.x, h.n)}</h2><p>${h.x.startsWith('m:') ? 'Já está no galpão, com o material das obras.' : h.x.startsWith('d:') ? 'Já está na sua cozinha.' : 'Já está no seu celeiro.'}</p><div class="two"><button class="btn" data-s="r">Agradecer</button><button class="btn go" data-s="x">Que carinho!</button></div></div>`, { f: () => { closeSheet(); this.envia(u, 'm', 'Adorei o presente!'); this.abre(u); } });
  },
  // ---------- telas, dentro do celular ----------
  renova() { if (this.rn) return; this.rn = 1; setTimeout(() => { this.rn = 0; Papo.ve(); if (Phone.on && Phone.cur === 'mensagens' && !Phone.busy && !Phone.wait && !Phone.arg.who && !Phone.arg.hist && (Phone.arg.ami || Phone.tab.mensagens === 'amigos')) { const s = $('ph-view').querySelector('.scr'), fim = !!s && s.scrollHeight - s.scrollTop - s.clientHeight < 40; Phone.draw(); const e = $('ph-view').querySelector('.scr'); if (e && Phone.arg.ami && fim) e.scrollTop = 1e6; } }, 30); },
  titulo() { const u = Phone.arg.ami; if (u === '+' || !this.D.A[u]) return u === '+' ? 'Novo amigo' : 'Amigos'; const c = this.como(u) || (this.lig ? '' : 'Procurando a internet'); return `<span class="amh"><b>${esc(this.nome(u))}</b>${c ? `<small class="${this.G[u] && this.G[u].on ? 'on' : ''}">${c}</small>` : ''}</span>`; },
  quando(t) { const h = Date.now() - t, d = Math.floor((new Date().setHours(0, 0, 0, 0) - new Date(t).setHours(0, 0, 0, 0)) / 864e5); return h < 36e5 ? 'agora há pouco' : d < 1 ? 'hoje' : d < 2 ? 'ontem' : `há ${d} dias`; },
  como(u) { const a = this.D.A[u], g = this.G[u]; if (a.e === 2) return 'Pedido enviado'; if (a.e === 3) return 'Desfez a amizade'; if (!g) return ''; if (g.on) return g.s ? 'Com a porteira aberta' : 'Jogando agora'; return g.v ? 'Jogou ' + this.quando(g.v) : ''; },
  lista() {
    const D = this.D, P = Object.keys(D.P), hr = u => { const H = D.A[u].H; return H.length ? H[H.length - 1].t : D.A[u].t; }, on = u => this.G[u] && this.G[u].on ? 1 : 0, A = Object.keys(D.A).sort((a, b) => (D.A[b].n > 0) - (D.A[a].n > 0) || on(b) - on(a) || hr(b) - hr(a));
    const ped = P.length ? `<div class="grp">${P.map(u => `<div class="amr"><div class="vzf">${this.cara(u)}</div><div class="tx"><b>${esc(this.nome(u))}</b><span>${this.ficha(u).fz ? 'Da fazenda ' + esc(this.ficha(u).fz) : 'Quer entrar na sua lista'}</span></div><div class="amd"><button class="pr alt" data-a="am" data-id="nao" data-u="${u}">Recusar</button><button class="pr" data-a="am" data-id="sim" data-u="${u}">Aceitar</button></div></div>`).join('')}</div>` : '';
    const L = A.length ? `<div class="grp">${A.map(u => { const a = D.A[u], h = a.H[a.H.length - 1], c = this.como(u);  return `<button class="amr" data-a="am" data-id="abre" data-u="${u}"><div class="vzf${on(u) ? ' on' : ''}">${this.cara(u)}</div><div class="tx"><b>${esc(this.nome(u))}</b><span class="one">${h && h.k !== 'ok' && !(on(u) && !a.n) ? esc((h.m && h.k === 'm' ? 'Você: ' : '') + this.resumo(h)) : c || 'Toque para conversar'}</span></div>${a.n ? `<em class="bdg">${a.n}</em>` : svg('seta')}</button>`; }).join('')}</div>` : P.length ? '' : `<div class="empty amz"><b>Amigos por perto</b><span>Converse, mande presentes e chame para a fazenda.</span></div>`;
    return ped + L + `<button class="wide ${A.length || P.length ? 'alt' : ''}" data-a="am" data-id="mais">${svg('amigo')}Adicionar amigo</button>`;
  },
  // o código de quem joga, e o lugar de digitar o de outra pessoa
  novo() {
    const D = this.D, c = D.c || '', a = this.achei; if (a) return `<div class="amv ac"><div class="vzf g">${Vivo.img(a.f)}</div><h2>${esc(a.f.nm)}</h2><p>${a.f.fz ? 'Da fazenda ' + esc(a.f.fz) : 'Joga Terrinha'}</p><button class="wide" data-a="am" data-id="add">Pedir amizade</button><button class="wide alt" data-a="am" data-id="outro">Não é essa pessoa</button></div>`;
    return `<div class="amv"><p>Seu código</p><div class="amc">${c && this.lig ? `<b>${c.slice(0, 3)}</b><i></i><b>${c.slice(3)}</b>` : '<div class="vvd"><i></i><i></i><i></i></div>'}</div><button class="wide" data-a="am" data-id="cod" ${this.lig ? '' : 'disabled'}>${svg('enviar')}Mandar meu código</button><button class="wide alt" data-a="am" data-id="dig">${svg('lapis')}Tenho um código</button><p class="tip">Quem recebe o seu código pede amizade, e você decide se aceita. Quem está jogando junto também aparece em Falar.</p></div>`;
  },
  // as mensagens, para a tela do celular e para a de escrever (js/papo.js)
  baloes(u) {
    const a = this.D.A[u], g = this.G[u] || {}, nm = this.nome(u), ok = a.e === 1; let dia = '';
    const card = (k, tt, sb, bt, h) => `<div class="amk${h.m ? ' eu' : ''}${bt ? ' vale' : ''}">${k}<div><b>${tt}</b>${sb ? `<small>${sb}</small>` : ''}</div>${bt || ''}</div>`, B = (id, h, t) => `<button class="pr" data-a="am" data-id="${id}" data-u="${u}" data-i="${h.i}">${t}</button>`, M = a.H.filter(h => h.m && h.k !== 'ok'), ul = M[M.length - 1];
    const bal = h => {
      let s = ''; const q = new Date(h.t), d = q.toDateString(); if (d !== dia) { dia = d; s = `<small>${d === this.hoje() ? 'Hoje' : d === new Date(Date.now() - 864e5).toDateString() ? 'Ontem' : q.getDate() + '/' + (q.getMonth() + 1)}</small>`; } if (h.k === 'ok') return h.x ? '' : s + `<small class="amo">${svg('amor')}A amizade começou</small>`;
      if (h.k === 'm') s += `<p class="${h.m ? 'eu' : ''}">${esc(h.x)}</p>`; else if (h.k === 'p') s += h.m ? card(this.img(h.x), this.qt(h.x, h.n), h.e === 3 ? h.ab ? 'Voltou para você' : 'Não chegou' : 'Presente seu', h.e === 3 && !h.ab ? B('pega', h, 'Pegar de volta') : '', h) : card(this.img(h.x), this.qt(h.x, h.n), h.ab ? 'Presente guardado' : 'Presente para você', h.ab ? '' : B('pega', h, 'Abrir'), h);
      else if (h.k === 'a') { const r = h.n - (h.ab || 0); s += h.m ? card(this.img(h.x), 'Você pediu ' + this.qt(h.x, h.n), h.ab ? r > 0 ? `Chegaram ${fmt(h.ab)}` : 'Ajuda recebida!' : '', '', h) : card(this.img(h.x), 'Preciso de ' + this.qt(h.x, h.n), r > 0 ? h.ab ? `Você mandou ${fmt(h.ab)}` : 'Você me empresta?' : 'Você ajudou!', r > 0 && ok ? B('ajuda', h, 'Ajudar') : '', h); }
      else if (h.k === 'c') { const ab = g.s === h.x; s += card(`<i>${svg('casa')}</i>`, h.m ? 'Você chamou para a fazenda' : 'Vem para a minha fazenda!', h.m ? '' : ab ? 'A porteira está aberta' : 'A porteira já fechou', !h.m && ab ? B('vai', h, 'Ir') : '', h); }
      return s + (h === ul ? `<small class="ams">${['Enviando', 'Enviada', 'Entregue', 'Não chegou'][h.e]}</small>` : '');
    };
    return `<div class="chat ami">${a.H.map(bal).join('') || (ok ? `<small>Diga oi para ${esc(nm)}</small>` : `<small>${a.e === 2 ? `Quando ${esc(nm)} aceitar, vocês conversam por aqui.` : 'Para conversar de novo, peça amizade outra vez.'}</small>`)}</div>`;
  },
  conversa(u) {
    const a = this.D.A[u]; if (!a) { Phone.arg = {}; Phone.tab.mensagens = 'amigos'; return Phone.V.mensagens(); } if (a.n) this.muda(D => { if (D.A[u]) D.A[u].n = 0; }, 1); const g = this.G[u] || {}, ok = a.e === 1;
    const T = [['esc', 'lapis', 'Escrever'], ['pres', 'presente', 'Presente'], ['pedir', 'martelo', 'Pedir'], ['conv', g.s ? 'seta' : 'casa', g.s ? 'Ir lá' : 'Convidar']];
    return `<div class="amt"><div class="vzf${g.on ? ' on' : ''}">${this.cara(u)}</div><span>${this.ficha(u).fz ? 'Fazenda ' + esc(this.ficha(u).fz) : 'Joga Terrinha'}${a.l ? `<small>Nível ${a.l | 0}</small>` : ''}</span><button class="bk" data-a="am" data-id="tira" data-u="${u}" aria-label="Desfazer a amizade">${svg('lixo')}</button></div>${this.baloes(u)}${ok ? `<div class="ame amb">${T.map(([k, i, t]) => `<button data-a="am" data-id="${k}" data-u="${u}"${k === 'conv' && g.s ? ' class="on"' : ''}>${svg(i)}<span>${t}</span></button>`).join('')}</div>` : a.e === 3 ? `<div class="ame"><button class="wide" data-a="am" data-id="denovo" data-u="${u}">Pedir amizade</button></div>` : ''}`;
  },
  tela() { const u = Phone.arg.ami; return u === '+' ? this.novo() : this.conversa(u); },
  async clica(k, b) {
    const u = b.dataset.u, i = b.dataset.i; Snd.play(k === 'abre' || k === 'mais' ? 'abre' : 'ui'); if (k === 'abre') Phone.go('mensagens', { ami: u, now: 1 }); else if (k === 'mais') { this.achei = null; Phone.go('mensagens', { ami: '+', now: 1 }); if (!this.lig && !(await this.comeca()) && Phone.arg.ami === '+') this.fala(S.nome ? 'Não consegui conectar. Confira a internet.' : 'Escolha um nome para os amigos acharem você.', 1); }
    else if (k === 'sim') this.aceita(u); else if (k === 'nao') this.recusa(u); else if (k === 'esc') Papo.abre(u); else if (k === 'conv') this.convida(u); else if (k === 'pres') this.presente(u); else if (k === 'pedir') this.pedir(u); else if (k === 'ajuda') this.ajuda(u, i); else if (k === 'pega') this.pega(u, i); else if (k === 'vai') this.vai(u);
    else if (k === 'cod') this.manda(); else if (k === 'dig') askName('Código da pessoa', '', t => this.procura(t), 9); else if (k === 'add') { const a = this.achei; this.achei = null; if (a) { await this.pede(a.u, a.cru); Phone.arg = {}; Phone.tab.mensagens = 'amigos'; if (Phone.on) Phone.draw(true); } } else if (k === 'outro') { this.achei = null; Phone.draw(); } else if (k === 'denovo') this.pede(u, this.D.A[u].f);
    else if (k === 'tira') { const nm = this.nome(u), a = this.D.A[u]; sheet(`<div class="day unb"><h2>${a.e === 1 ? 'Desfazer a amizade?' : 'Tirar da lista?'}</h2><p>${esc(nm)} sai da sua lista, e a conversa some deste aparelho.${a.H.some(h => h.k === 'p' && !h.m && !h.ab) ? ' Há presente esperando você abrir.' : ''}</p><div class="two"><button class="btn" data-s="x">Deixar como está</button><button class="btn go" data-s="ok">${a.e === 1 ? 'Desfazer' : 'Tirar'}</button></div></div>`, { f: () => { closeSheet(); this.desfaz(u); toast(nm + ' saiu da sua lista.'); } }); }
  },
  desce() { setTimeout(() => { const e = Phone.on && Phone.arg.ami && $('ph-view').querySelector('.scr'); if (e) e.scrollTop = 1e6; }, 60); },
  // ---------- código ----------
  acha(t) { const m = /#a=([A-Za-z0-9]{6})/.exec(t) || /^\s*([A-Za-z0-9]{3})[\s-]?([A-Za-z0-9]{3})\s*$/.exec(t); return m ? (m[1] + (m[2] || '')).toUpperCase() : ''; },
  manda() { const c = this.D.c; Visita.manda('Seu código: ' + c.slice(0, 3) + ' ' + c.slice(3), 'Mande este link. Quem abrir pode pedir amizade, e você decide se aceita.', Visita.base() + '#a=' + c, `Me adiciona no Terrinha! 🌱 Meu código é ${c.slice(0, 3)} ${c.slice(3)}`); },
  async procura(t) {
    const c = this.acha(t); if (!c) { if (t) this.fala('O código tem 6 letras e números.', 1); return null; } if (!/^[A-HJKMNP-Z2-9]{6}$/.test(c)) { this.fala('Não achei ninguém com esse código. Confira as letras.', 1); return null; } if (!this.lig && !(await this.comeca())) { this.fala('Não consegui conectar. Confira a internet.', 1); return null; } try { const u = await Fio.le('cod/' + c), cru = u && await Fio.le(`gente/${u}/f`), f = cru && Vivo.abreFicha(cru); if (!f) { this.fala('Não achei ninguém com esse código. Confira as letras.', 1); return null; } if (u === Fio.u) { this.fala('Este código é o seu!', 1); return null; } this.achei = { u, cru: String(cru).slice(0, 900), f }; if (Phone.on && Phone.arg.ami === '+') Phone.draw(); return this.achei; } catch (e) { this.fala('Não consegui procurar agora. Confira a internet.', 1); return null; }
  },
  // chegou pelo link de um amigo: a tela abre assim que a fazenda estiver na tela
  porLink(t) { this.lk = this.acha(t); },
  // ---------- de tempo em tempo ----------
  passo() {
    if (this.lk && mode === 'play' && S.made && !sheetOn && !sheetQ.length && !Avo.on && !Volta.on && !Cap.on && !Manha.on) { const c = this.lk; this.lk = ''; this.achei = null; openApp('mensagens', { ami: '+', now: 1 }); this.procura(c); return; } if (!this.quer()) return; const n = performance.now();
    if (document.hidden) { if (!this.hd) this.hd = n; else if (n - this.hd > 60000 && Fio.db && !Vivo.on && !Vivo.bate && !this.dorme) { this.dorme = 1; Fio.db.goOffline(); } return; } this.hd = 0; if (this.dorme) { this.dorme = 0; Fio.db.goOnline(); }
    if (!Fio.foi || !Fio.u) { if (navigator.onLine !== false && n - (this.tt || -1e9) > 30000) { this.tt = n; Fio.liga().then(() => this.linha(Fio.ok)).catch(() => { }); } return; } if (Fio.ok && !this.lig) { this.linha(true); return; } if (!this.lig) return; this.conta(); if (S.made && S.nome && !Vivo.fora() && !Visita.on && n - (this.tf || 0) > 20000) { this.tf = n; const f = this.meu(); if (f !== this.D.fe) Fio.poeEm(`gente/${Fio.u}/f`, f).then(() => this.muda(D => { D.fe = f; }, 1)).catch(() => { }); }
    if (n - (this.tp || 0) > 4000) { this.tp = n; this.despacha(); }
  },
};
setInterval(() => { try { Amigos.passo(); } catch (e) { console.warn('amigos', e); } }, 1500);
addEventListener('storage', e => { if (e.key === Amigos.K) { Amigos.d = null; Amigos.renova(); } }); // outra janela do jogo mexeu na lista
document.addEventListener('visibilitychange', () => { if (!document.hidden) try { Amigos.passo(); } catch (e) { } });
