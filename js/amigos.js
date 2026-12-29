'use strict';
// ============================================================
// amigos.js — o aplicativo Amigos do celular: pedido de amizade, conversa, convite, presente, ajuda, visitas e o cartão de cada um (desde a 3.26; antes era uma aba de Mensagens)
// A lista e as conversas ficam neste aparelho, em 'vale-amigos', e, para quem entrou com o Google, também na conta dela (elo.js). Para os outros, o banco é um correio: o recado espera lá quem está com o jogo fechado e some assim que chega.
// /cod/{código}: de quem é o código · /gente/{pessoa}: f cartão · a quem pode ver e escrever · d agora (on jogando, v última vez, l nível, s porteira aberta, w Wi-Fi)
// /pede/{para}/{de}: pedido de amizade · /carta/{para}/{de}/{00 a 39}: recados a caminho. Quem pode o quê: database.rules.json
// D = { c meu código, cu de quem ele é, A: { pessoa: { f cartão, e 1 amizade 2 pedi 3 desfez, H conversa, n sem ler, q casa do correio, g presentes de hoje, a pedidos de hoje, b avisar quando a pessoa entrar, gm e gr presentes mandados e recebidos } }, P quem pediu, R recusados hoje, V recados que já chegaram, rt a chave da minha entrada, X quem saiu da lista e quando, U { pessoa nova: a mesma pessoa de antes }, bt pedidos por mandar }. Em cada amizade, et e bt são a hora em que e e b mudaram
// Recado: [id, hora, tipo, o quê, quantos, resposta a qual]. Tipo: m texto · p presente · a preciso de · c convite · ok amizade aceita · u agora eu sou esta outra pessoa (juntou duas listas na mesma conta). Coisa: 'milho', 'd:bolo' (prato) ou 'm:prego' (material)
// ============================================================
IC.amigo = icPx(['............', '..xxx.......', '.x...x....x.', '.x...x...xxx', '.x...x....x.', '..xxx.......', '............', '.xxxxx......', 'x.....x.....', 'x.....x.....', 'x.....x.....', '............']);
IC.amigos = icPx(['....x..x....', '...xxxxxx...', '....xxxx....', '.....xx.....', '.xx......xx.', 'xxxx....xxxx', 'xxxx....xxxx', '.xx......xx.', '............', 'xxxxx..xxxxx', 'xxxxx..xxxxx', 'xxxxx..xxxxx']);
const Amigos = {
  K: 'vale-amigos', d: null, mem: 0, G: {}, C: {}, L: {}, inv: {}, va: {}, vi: {}, us: '', lig: 0, w: '', ALF: 'ABCDEFGHJKMNPQRSTUVWXYZ23456789',
  LIM: { madeira: 20, pedra: 20, tabua: 20, prego: 20, parafuso: 10, tijolo: 20, viga: 2, ferro: 5, carvao: 5 }, DIA: 3, // quanto cabe em um presente de cada material, e quantos presentes por dia para cada pessoa
  // ---------- o que fica guardado aqui ----------
  le() { if (this.mem && this.d) return this.d; let o = null; try { o = JSON.parse(localStorage.getItem(this.K)); } catch (e) { } if (!o || typeof o !== 'object') o = {}; for (const k of ['A', 'P', 'R', 'X', 'U']) if (!o[k] || typeof o[k] !== 'object') o[k] = {}; if (!Array.isArray(o.V)) o.V = []; for (const u in o.A) if (!o.A[u] || !Array.isArray(o.A[u].H)) delete o.A[u]; return o; },
  get D() { return this.d || (this.d = this.le()); },
  muda(f, mudo) { const D = this.d = this.le(), E = {}, t = Date.now(); for (const u in D.A) E[u] = D.A[u].e; const r = f(D); for (const u in D.A) { this.apara(D.A[u].H); if (E[u] !== D.A[u].e) { D.A[u].et = t; delete D.X[u]; } } for (const u in E) if (!D.A[u]) D.X[u] = t; this.poeD(D, mudo); Elo.mexeu(); return r; },
  apara(H) { while (H.length > 60) { const i = H.findIndex(h => !(h.k === 'p' && (h.m ? h.e === 0 || h.e === 3 : !h.ab))); H.splice(i < 0 ? 0 : i, 1); } return H; },
  poeD(D, mudo) { for (const k of ['A', 'P', 'R', 'X', 'U']) D[k] = D[k] || {}; D.V = D.V || []; this.d = D; try { localStorage.setItem(this.K, JSON.stringify(D)); } catch (e) { this.mem = 1; } if (!mudo) this.renova(); },
  sai() { this.solta(); this.lig = 0; this.G = {}; this.C = {}; this.vi = {}; this.ult = this.us = ''; this.nao = 0; }, // larga tudo o que é de quem este aparelho era
  quer() { return Fio.pode && !!this.D.c; }, n() { if (!Fio.pode) return 0; const D = this.D; let n = Object.keys(D.P).length; for (const u in D.A) n += D.A[u].n || 0; return n; },
  hoje: () => new Date().toDateString(), emCasa: () => !!S && !!S.made && !Visita.on && !Vivo.fora(),
  ficha(u) { const t = this.D.A[u] ? this.D.A[u].f : this.D.P[u]; const k = u + t; if (this.fk !== k) { this.fk = k; this.fv = Vivo.abreFicha(t) || { nm: 'Visita', look: S.look, wear: S.wear, fz: '' }; } return this.fv; }, nome(u) { return this.ficha(u).nm; }, cara(u) { return Vivo.img(this.ficha(u)); },
  // ---------- coisas que se manda e se pede ----------
  tem(k) { return k.startsWith('m:') ? Mate.n(k.slice(2)) : k.startsWith('d:') ? (S.pt || {})[k.slice(2)] || 0 : S.stock[k] || 0; },
  vale(k) { const i = k.slice(2), q = (o, x) => Object.prototype.hasOwnProperty.call(o, x); return k.startsWith('m:') ? q(MATRB, i) && !!this.LIM[i] : k.startsWith('d:') ? q(RECB, i) : q(ITEMS, k); },
  lim: k => k.startsWith('m:') ? Amigos.LIM[k.slice(2)] || 1 : k.startsWith('d:') ? 1 : 10,
  // presente grande demais pularia o começo do jogo de quem recebe: o tamanho cresce com o nível da pessoa
  cabe(k, u) { const lv = (this.G[u] && this.G[u].l) || (this.D.A[u] && this.D.A[u].l) || 5, v = k.startsWith('m:') ? Real.velho(MATRB[k.slice(2)]) : k.startsWith('d:') ? 1 : Real.velho(ITEMS[k], 'v'); return clamp(Math.floor((300 + 60 * lv) / v), 1, this.lim(k)); },
  img: k => k.startsWith('m:') ? img('i:' + k.slice(2)) : Viz.imP(k), nm: k => k.startsWith('m:') ? MATRB[k.slice(2)].nm : Viz.nomeP(k),
  qt: (k, n) => k.startsWith('m:') ? Mate.qt(k.slice(2), n) : k.startsWith('d:') ? RECB[k.slice(2)].nm : `${fmt(n)} de ${ITEMS[k].nm.toLowerCase()}`,
  poe(k, n) { const i = k.slice(2); if (k.startsWith('m:')) Mate.poe(i, n); else if (k.startsWith('d:')) { S.pt = S.pt || {}; S.pt[i] = Math.max(0, (S.pt[i] || 0) + n); } else S.stock[k] = Math.max(0, (S.stock[k] || 0) + n); Ev.emit('stock'); },
  // ---------- ligação ----------
  async comeca() { // a primeira vez: ganha um código e entra na rede
    if (!S.nome) { const v = await new Promise(ok => askName('Como você se chama?', '', ok, 16)); S.nome = Vivo.nome(v || ''); if (S.nome === 'Visita') { S.nome = ''; return false; } saveLocal(); }
    if (Login.on && !this.D.c) { this.fala('Um momento'); await Promise.race([Elo.passa(), new Promise(ok => setTimeout(ok, 9000))]); } /* a lista pode já estar na conta */ if (!this.D.c) this.muda(D => { D.c = this.sorteia(); }); try { await Fio.liga(); await this.linha(true); for (let i = 0; i < 60 && !this.lig && this.lg; i++) await new Promise(ok => setTimeout(ok, 150)); } catch (e) { } this.renova(); return !!this.lig;
  },
  // quem já está jogando junto entra na rede sem precisar abrir a aba: assim um pode pedir a amizade do outro
  entra() { if (!this.D.c) this.muda(D => { D.c = this.sorteia(); }, 1); this.linha(Fio.ok); },
  sorteia() { const a = new Uint8Array(6); crypto.getRandomValues(a); return Array.from(a, n => this.ALF[n % this.ALF.length]).join(''); },
  // chamado por Fio quando a linha abre ou cai
  async linha(on) {
    if (!on) { if (this.lig) { this.lig = 0; this.renova(); } return; } if (!this.quer() || !Fio.u || Fio.vez || Fio.vir || this.lig || this.lg || performance.now() < (this.nao || 0)) return; this.lg = 1; const eu = Fio.u;
    try { if (this.D.cu === Fio.u) this.ouve(); /* quem já tem cadastro recebe os recados na hora */ await this.registra(); this.lig = eu === Fio.u ? 1 : 0; } catch (e) { this.nao = eu !== Fio.u || Fio.vir ? 0 : performance.now() + (/permission/i.test(e.code || e.message) ? 6e4 : 5000); } this.lg = 0; if (!this.lig) return; this.ouve(); this.conta(1); this.despacha(); Elo.mexeu(); Fio.rede().then(r => { this.w = r; this.conta(); }).catch(() => { }); this.renova();
  },
  async registra() {
    const u = Fio.u, D = this.D, eu = () => { if (u !== Fio.u || Fio.vir) throw new Error('trocou'); }, p = async (c, v) => { eu(); await Fio.prazo(Fio.poeEm(c, v), 12); eu(); }; if (D.cu !== u) { // este aparelho ganhou outra identidade: o código e os pedidos vão de novo
      for (let i = 0; ; i++) { try { await p('cod/' + this.D.c, u); break; } catch (e) { if (i > 4 || u !== Fio.u || Fio.vir || !/permission/i.test(e.code || e.message)) throw e; this.muda(q => { q.c = this.sorteia(); }, 1); } } this.muda(q => { if (q.cu) for (const k in q.A) if (q.A[k].e !== 3) { q.A[k].e = 2; q.A[k].pe = 0; } q.cu = u; q.fe = ''; }, 1); this.solta(); }
    const rt = Fio.chave(); if (rt && this.D.rt !== rt) this.muda(q => { q.rt = rt; }, 1);
    if (S.nome && (this.minha() || !this.D.fe)) { const f = this.meu(); if (f !== this.D.fe) { await p(`gente/${u}/f`, f); this.muda(q => { q.fe = f; }, 1); } } await Promise.all(Object.keys(this.D.A).filter(k => this.D.A[k].e !== 3).map(async k => { await p(`gente/${u}/a/${k}`, 1); if (this.D.A[k] && this.D.A[k].e === 2 && !this.D.A[k].pe) await this.bate(k); }));
    if (this.D.bt) { for (const k of this.D.bt) await p(`pede/${k}/${u}`, this.D.fe || this.meu()).catch(e => { if (!/permission/i.test(e.code || e.message)) throw e; }); this.muda(q => { delete q.bt; }, 1); }
    this.ult = ''; await Fio.prazo(Fio.ref(`gente/${u}/d`).onDisconnect().update({ on: null, s: null, v: { '.sv': 'timestamp' } }), 12);
  },
  // a fazenda aberta é de quem está na lista? Em um aparelho emprestado, o nome e o rosto do dono do aparelho não vão para o cartão de quem entrou na conta
  minha: () => !Vivo.fora() && !Visita.on && (!Login.on || (S.made && !!Login.D.F[S.fz] && !Login.D.so[S.fz])),
  meu() { const o = JSON.parse((Vivo.fora() && Vivo.on.f) || Vivo.ficha()); delete o.i; delete o.r; return JSON.stringify(o); }, // o meu cartão: nome, rosto, roupa e fazenda
  bate(u) { const eu = Fio.u; return Fio.prazo(Fio.poeEm(`pede/${u}/${eu}`, this.D.fe || this.meu()), 12).then(() => eu === Fio.u && !Fio.vir && this.muda(D => { if (D.A[u]) D.A[u].pe = 1; }, 1)).catch(() => { }); },
  // o que os amigos podem saber de mim agora
  sala() { const V = Vivo.on; return V && V.d && V.pub ? (V.coop ? 'c' : 'v') + '|' + V.c : ''; },
  // com o jogo aberto em dois aparelhos da mesma pessoa, um não apaga a porteira que o outro abriu
  conta(tudo) { if (!this.lig) return; const s = this.sala(), o = { on: 1, s: s || null, l: S.made && !Vivo.fora() && this.minha() ? Math.max(1, S.lv | 0) : null, w: this.w || null }, t = JSON.stringify(o); if (t === this.ult && !tudo) return; if (o.l === null) delete o.l; if (!s && !this.us) delete o.s; this.us = s; this.ult = t; o.v = { '.sv': 'timestamp' }; Fio.ref(`gente/${Fio.u}/d`).update(o).catch(() => { this.ult = ''; }); },
  // ---------- ouvir ----------
  liga1(k, p, f, ruim) { if (this.L[k]) return; const r = Fio.ref(p), g = s => f(s.val()); this.L[k] = () => r.off('value', g); r.on('value', g, () => { delete this.L[k]; if (ruim) ruim(); }); }, solta(u) { for (const k in this.L) if (!u || k.endsWith(':' + u)) { this.L[k](); delete this.L[k]; } },
  ouve() { const me = Fio.u; this.liga1('pede', 'pede/' + me, v => this.pediram(v || {})); this.liga1('carta', 'carta/' + me, v => this.recebe(v || {})); this.liga1('eu', `gente/${me}/d`, v => { if (this.lig && (!v || !v.on || (this.sala() && !v.s))) this.conta(1); }, () => { }); /* o outro aparelho da mesma pessoa saiu do jogo, e este continua */ for (const u in this.D.A) if (this.D.A[u].e === 1) this.segue(u); },
  segue(u) {
    this.liga1('d:' + u, `gente/${u}/d`, v => { const q = this.G[u]; this.G[u] = v || {}; if (q && !q.on && v && v.on) this.entrou(u); if (v && v.l && this.D.A[u] && this.D.A[u].l !== v.l) this.muda(D => { if (D.A[u]) D.A[u].l = v.l; }, 1); this.renova(); }, () => { if (this.lig && this.D.A[u] && this.D.A[u].e === 1) this.muda(D => { D.A[u].e = 3; }); delete this.G[u]; });
    this.liga1('f:' + u, `gente/${u}/f`, v => { if (v && this.D.A[u] && this.D.A[u].f !== v && Vivo.abreFicha(v)) this.muda(D => { if (D.A[u]) D.A[u].f = String(v).slice(0, 900); }); }); this.liga1('e:' + u, `carta/${u}/${Fio.u}`, v => this.confere(u, v || {}));
  },
  // só para quem a pessoa pediu, e no máximo uma vez a cada vinte minutos: a linha do outro lado pode cair e voltar
  entrou(u) { const a = this.D.A[u], n = performance.now(); if (!a || a.e !== 1 || !a.b || n - (this.va[u] || -1e9) < 12e5) return; this.va[u] = n; this.avisa(u, 'Acabou de entrar no jogo.'); },
  // ---------- pedidos de amizade ----------
  pediram(v) {
    const novos = [], ja = []; this.vi = v; this.muda(D => { const P = {}; for (const u of Object.keys(v).slice(0, 12)) { const t = String(v[u]).slice(0, 900); if (D.R[u] === this.hoje() || !Vivo.abreFicha(t) || (D.U[u] && D.A[D.U[u]])) continue; if (D.A[u] && D.A[u].e !== 3) { ja.push([u, t]); continue; } P[u] = t; if (!D.P[u]) novos.push(u); } D.P = P; });
    for (const [u, t] of ja) this.aceita(u, t); for (const u of novos) setTimeout(() => { if (this.D.P[u]) this.avisa(u, 'Quer ter você na lista de amigos.'); }, 1200); this.trocas1();
  },
  // um amigo juntou duas listas na conta dele e agora é outra pessoa para o banco: a amizade e a conversa passam para ela. Só vale com o aviso de quem já era amigo e com o pedido de quem ele diz ser
  trocas1() { for (const p in this.D.U) if (this.vi[p] && Vivo.abreFicha(this.vi[p])) this.troca(this.D.U[p], p, String(this.vi[p]).slice(0, 900)); },
  async troca(de, para, f) {
    if (this.F['t' + para]) return; this.F['t' + para] = 1; try { await Fio.prazo(Fio.poeEm(`gente/${Fio.u}/a/${para}`, 1), 12); } catch (e) { delete this.F['t' + para]; return; }
    this.solta(de); delete this.G[de]; let foi = 0; this.muda(D => { const a = D.A[de]; delete D.U[para]; if (!a) return; foi = 1; delete D.P[para]; for (const h of a.H) if (h.m && h.e === 1) h.e = 0; D.A[para] = Object.assign(Elo.um(D.A[para], a), { f, e: 1, pe: 0 }); delete D.A[de]; }); delete this.F['t' + para]; if (!foi) return;
    for (const p of [`pede/${Fio.u}/${para}`, `gente/${Fio.u}/a/${de}`]) Fio.poeEm(p, null).catch(() => { }); this.segue(para); this.envia(para, 'ok', 1); if (Phone.arg && Phone.arg.ami === de) { Phone.arg.ami = para; this.renova(); } if (Papo.u === de) Papo.u = para;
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
    const fora = [], L = [], av = []; for (const u in v) for (const n in v[u]) { fora.push([u, n]); let q = null; try { q = JSON.parse(v[u][n]); } catch (e) { } if (Array.isArray(q) && /^\w{4,16}$/.test(q[0]) && Number.isFinite(q[1])) L.push([u, q]); } if (!fora.length) return; const ab = Phone.on && Phone.cur === 'amigos' && !Phone.arg.pf ? Phone.arg.ami : '', seg = [];
    this.muda(D => {
      for (const [u, [i, t, k, x, n, re]] of L.sort((p, q) => p[1][1] - q[1][1])) {
        const a = D.A[u]; if (!a || D.V.includes(i)) continue; D.V.push(i); if (k === 'u') { if (a.e === 1 && /^[\w-]{4,128}$/.test(x) && x !== u && x !== Fio.u) D.U[x] = u; continue; } const h = { i, t: Math.min(t, Date.now()), k }; if (a.e !== 1) { a.e = 1; seg.push(u); } if (k === 'ok') { if (x) continue; } else if (k === 'm') { h.x = this.limpa(x); if (!h.x) continue; } else if (k === 'p' || k === 'a') { h.x = String(x); if (!this.vale(h.x)) continue; h.n = clamp(n | 0, 1, this.lim(h.x)); if (k === 'p' && re) { h.re = String(re).slice(0, 16); const q = a.H.find(g => g.m && g.k === 'a' && g.i === h.re); if (q) q.ab = (q.ab || 0) + h.n; } } else if (k === 'c') { if (!/^[cv]\|[a-z0-9]{16}$/.test(x)) continue; h.x = x; } else if (k === 'e') { if (!Arte.chega(x)) continue; h.x = String(x); } else continue;
        a.H.push(h); if (u !== ab) { a.n = (a.n || 0) + 1; av.push([u, h]); } else Snd.play('nota');
      } D.V = D.V.slice(-240);
    }); for (const [u, n] of fora) Fio.poeEm(`carta/${Fio.u}/${u}/${n}`, null).catch(() => { }); for (const u of seg) this.segue(u); this.trocas1(); for (const [u, h] of av.slice(-3)) this.avisa(u, this.resumo(h)); if (ab) this.renova();
  },
  resumo(h) { const nm = h.k === 'm' ? h.x : h.k === 'e' ? h.m ? 'Você mandou uma estampa' : 'Desenhou uma estampa para você' : h.k === 'p' ? (h.m ? 'Você mandou ' : 'Mandou um presente: ') + this.qt(h.x, h.n) : h.k === 'a' ? (h.m ? 'Você pediu ' : 'Precisa de ') + this.qt(h.x, h.n) : h.k === 'c' ? h.m ? 'Você chamou para a fazenda' : 'Chamou você para a fazenda' : h.m ? 'Você aceitou o pedido' : 'Aceitou o seu pedido de amizade!'; return nm; },
  guardaEst(u, i) { const h = this.D.A[u] && this.D.A[u].H.find(q => q.i === i); if (!h) return; if (!this.emCasa()) { this.fala('Volte para a sua fazenda para guardar.', 1); return; } if (!Arte.guarda(h.x)) { this.fala('A sua coleção está cheia. Exclua uma estampa antes.', 1); return; } this.marca(u, i, q => { q.ab = 1; }); Snd.play('meta'); this.fala('Guardada nas suas estampas.'); },
  avisa(u, x) { note({ app: 'amigos', who: 'ami', ami: u, big: 1, fo: this.cara(u), t: this.nome(u), x, f: () => this.abre(u) }); }, fala(t, r) { if (Phone.on) phToast(t, r); else toast(t); },
  abre(u) { openApp('amigos', this.D.A[u] ? { ami: u, now: 1 } : { tab: 'lista', now: 1 }); },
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
  // quem está com a porteira aberta para visita (o co-op já aparece na lista do Wi-Fi) · em que fazendas dá para entrar agora · dá para pedir amizade a esta pessoa?
  ir() { return this.lig ? Object.keys(this.D.A).filter(u => { const g = this.G[u], s = (g && g.s) || ''; return this.D.A[u].e === 1 && (/^v/.test(s) || (/^c/.test(s) && !!g.w && g.w === this.w)); }) : []; },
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
  // amizade de antes da 3.26: a conta de presentes começa pelo que ainda está na conversa
  trocas(a) { if (a.gm === undefined) { a.gm = a.H.filter(h => h.m && h.k === 'p' && !(h.e === 3 && h.ab)).length; a.gr = a.H.filter(h => !h.m && h.k === 'p' && h.ab).length; } return a; },
  visto(a, i) { const L = a.H.filter(h => !h.m), n = L.length - L.findIndex(h => h.i === i); if (a.n && n <= a.n && n > 0) a.n--; }, // resolvido fora da conversa: sai da conta dos não lidos
  // ajudar: manda o que a pessoa pediu
  ajuda(u, i) {
    const h = this.D.A[u].H.find(q => q.i === i); if (!h || !this.podeDar(u)) return; const falta = h.n - (h.ab || 0), t = this.tem(h.x), m = Math.min(falta, t); if (m < 1) { this.fala('Você não tem ' + this.nm(h.x).toLowerCase() + ' agora.', 1); return; } this.quantos(h.x, m, m, `${esc(this.nome(u))} precisa de ${this.qt(h.x, falta)}`, 'Mandar', n => { this.da(u, h.x, n, i); this.abre(u); }, t < falta ? `Você tem ${fmt(t)}.` : '');
  },
  da(u, k, n, re) {
    if (!Cofre.minha()) Cofre.fresca(); if (!this.podeDar(u) || this.tem(k) < n || !this.D.A[u]) return; this.poe(k, -n); saveLocal(); this.muda(D => { const a = D.A[u]; this.trocas(a); a.gm++; this.mais1(a, 'g'); if (re) { const h = a.H.find(q => q.i === re); if (h) { h.ab = (h.ab || 0) + n; this.visto(a, re); } } }, 1); this.envia(u, 'p', k, n, re); stat('mandou', 1); P.body.sente('feliz', 2); Snd.play('meta'); toast(`${this.qt(k, n)} a caminho de ${this.nome(u)}!`);
  },
  pedir(u) {
    if (this.hj(u, 'a') >= this.DIA) { this.fala('Por hoje, os pedidos para ' + this.nome(u) + ' já foram. Amanhã tem mais.', 1); return; } const L = [...MATR.map(m => 'm:' + m.id), ...['ferro', 'carvao'].filter(k => Mate.n(k) || (S.st && S.st.minerou)).map(k => 'm:' + k), ...Object.keys(ITEMS).filter(k => canMake(k) || S.stock[k] !== undefined).sort((a, b) => ITEMS[a].v - ITEMS[b].v)], nm = this.nome(u);
    this.grade('Do que você precisa?', `Pedir para ${esc(nm)}`, L, k => 'Você tem ' + fmt(this.tem(k)), k => { const m = this.lim(k); this.quantos(k, m, Math.min(m, 10), 'Pedir para ' + esc(nm), 'Pedir', n => { if (!this.D.A[u]) return; this.muda(D => this.mais1(D.A[u], 'a'), 1); this.envia(u, 'a', k, n); Snd.play('meta'); this.abre(u); }); });
  },
  // abrir um presente (ou pegar de volta um que não chegou): entra no celeiro uma vez só
  pega(u, i) {
    if (!this.emCasa()) { this.fala('Abra quando voltar para a sua fazenda.', 1); return; } if (!Cofre.minha()) Cofre.fresca(); const h = this.muda(D => { const q = D.A[u] && D.A[u].H.find(e => e.i === i); if (!q || q.k !== 'p' || q.ab || (q.m && q.e !== 3)) return null; const a = D.A[u]; this.trocas(a); if (q.m) a.gm = Math.max(0, a.gm - 1); else a.gr++; q.ab = 1; this.visto(a, i); return q; }); if (!h) return; this.poe(h.x, h.n); saveLocal(); if (h.m) { this.fala(this.qt(h.x, h.n) + ' de volta.'); Snd.play('colhe'); return; }
    Snd.play('nivel'); P.body.sente('feliz', 4); sheet(`<div class="day unb"><small>Presente de ${esc(this.nome(u))}</small><div class="unf">${this.img(h.x)}</div><h2>${this.qt(h.x, h.n)}</h2><p>${h.x.startsWith('m:') ? 'Já está no galpão, com o material das obras.' : h.x.startsWith('d:') ? 'Já está na sua cozinha.' : 'Já está no seu celeiro.'}</p><div class="two"><button class="btn" data-s="r">Agradecer</button><button class="btn go" data-s="x">Que carinho!</button></div></div>`, { f: () => { closeSheet(); this.envia(u, 'm', 'Adorei o presente!'); this.abre(u); } });
  },
  // ---------- telas, dentro do celular ----------
  renova() { if (this.rn) return; this.rn = 1; setTimeout(() => { this.rn = 0; Papo.ve(); if (Phone.on && Phone.cur === 'amigos' && !Phone.busy && !Phone.wait) { const s = $('ph-view').querySelector('.scr'), fim = !!s && s.scrollHeight - s.scrollTop - s.clientHeight < 40; Phone.draw(); const e = $('ph-view').querySelector('.scr'); if (e && Phone.arg.ami && !Phone.arg.pf && fim) e.scrollTop = 1e6; } }, 30); },
  titulo() { const u = Phone.arg.ami; if (!this.D.A[u]) return 'Amigos'; if (Phone.arg.pf) return 'Cartão'; const c = this.como(u) || (this.lig ? '' : 'Procurando a internet'); return `<button class="amh" data-a="am" data-id="pf" data-u="${u}" aria-label="Ver o cartão de ${esc(this.nome(u))}"><b>${esc(this.nome(u))}</b>${c ? `<small class="${this.G[u] && this.G[u].on ? 'on' : ''}">${c}</small>` : ''}</button>`; },
  quando(t) { const h = Date.now() - t, d = Math.floor((new Date().setHours(0, 0, 0, 0) - new Date(t).setHours(0, 0, 0, 0)) / 864e5); return h < 36e5 ? 'agora há pouco' : d < 1 ? 'hoje' : d < 2 ? 'ontem' : `há ${d} dias`; },
  como(u) { const a = this.D.A[u], g = this.G[u]; if (a.e === 2) return 'Pedido enviado'; if (a.e === 3) return 'Desfez a amizade'; if (!g) return ''; if (g.on) return g.s ? 'Com a porteira aberta' : 'Jogando agora'; return g.v ? 'Jogou ' + this.quando(g.v) : ''; },
  // o que espera uma resposta: presente fechado e pedido de ajuda da última semana
  pend() { const L = [], ha = Date.now() - 6048e5; for (const u in this.D.A) { const a = this.D.A[u]; for (const h of a.H) if (!h.m && (h.k === 'p' ? !h.ab : a.e === 1 && h.k === 'a' && h.t > ha && h.n > (h.ab || 0))) L.push([u, h]); } return L.sort((p, q) => (q[1].k === 'p') - (p[1].k === 'p') || q[1].t - p[1].t); },
  lista() {
    const D = this.D, P = Object.keys(D.P), hr = u => { const H = D.A[u].H; return H.length ? H[H.length - 1].t : D.A[u].t; }, on = u => D.A[u].e === 1 && this.G[u] && this.G[u].on ? 1 : 0, A = Object.keys(D.A).sort((a, b) => (D.A[b].n > 0) - (D.A[a].n > 0) || hr(b) - hr(a)), pode = this.ir();
    if (!A.length && !P.length) return `<div class="amv ac am0"><i class="amI">${svg('amigos')}</i><h2>Chame gente</h2><p>Conversa, presente, ajuda e visita</p><button class="wide" data-a="am" data-id="mais">${svg('amigo')}Adicionar amigo</button><button class="wide alt" data-a="am" data-id="dig">${svg('lapis')}Tenho um código</button>${this.conta1('Seus amigos estão em outro aparelho?')}</div>`;
    const ped = P.length ? `<div class="grp">${P.map(u => `<div class="amr"><div class="vzf">${this.cara(u)}</div><div class="tx"><b>${esc(this.nome(u))}</b><span>Quer sua amizade</span></div><div class="amd"><button class="pr alt" data-a="am" data-id="nao" data-u="${u}">Recusar</button><button class="pr" data-a="am" data-id="sim" data-u="${u}">Aceitar</button></div></div>`).join('')}</div>` : '';
    const V = this.pend(), pra = V.slice(0, 3).map(([u, h]) => { const p = h.k === 'p', q = Object.assign({}, h, { n: h.n - (p ? 0 : h.ab || 0) }), nm = esc(this.nome(u)); return `<button class="amr amx" data-a="am" data-id="${p ? 'pega' : 'ajuda'}" data-u="${u}" data-i="${h.i}" aria-label="${p ? 'Abrir o presente de' : 'Ajudar'} ${nm}: ${this.qt(q.x, q.n)}">${this.img(h.x)}<div class="tx"><b>${nm}</b><span>${p ? 'Mandou ' : 'Precisa de '}${this.qt(q.x, q.n)}</span></div><em>${svg(p ? 'presente' : 'amor')}</em></button>`; }).join('');
    const linha = u => { const a = D.A[u], h = a.H[a.H.length - 1], c = this.como(u), nm = esc(this.nome(u)), g = this.G[u] || {}, vai = pode.includes(u); return `<div class="aml"><button class="amr" data-a="am" data-id="abre" data-u="${u}"><div class="vzf${on(u) ? ' on' : ''}">${this.cara(u)}${a.n ? `<em class="bdg">${a.n}</em>` : ''}</div><div class="tx"><b>${nm}</b><span class="one${on(u) && !a.n ? ' on' : ''}">${h && h.k !== 'ok' && !(on(u) && !a.n) ? esc((h.m && h.k === 'm' ? 'Você: ' : '') + this.resumo(h)) : vai ? 'Dá para ir' : on(u) ? esc(this.ficha(u).fz || c) : c || 'Toque para conversar'}</span></div>${on(u) ? '' : svg('seta')}</button>${on(u) ? `<button class="amq2${vai ? ' vai' : ''}" data-a="am" data-id="conv" data-u="${u}" aria-label="${vai ? 'Ir à fazenda de' : 'Chamar para a fazenda:'} ${nm}">${svg(vai ? 'porta' : 'convite')}</button>` : ''}</div>`; };
    const O = A.filter(u => on(u)), F = A.filter(u => !on(u)), gr = (t, L) => L.length ? `<p class="sec">${t}</p><div class="grp">${L.map(linha).join('')}</div>` : '';
    return (this.lig ? '' : `<p class="tip ams2">Procurando a internet</p>`) + ped + (pra ? `<p class="sec">Para você</p><div class="amp">${pra}</div>` : '') + gr('Jogando agora', O) + gr(O.length ? 'Outros amigos' : 'Seus amigos', F) + `<button class="wide alt" data-a="am" data-id="mais">${svg('amigo')}Adicionar amigo</button>`;
  },
  // com a conta, a lista é a mesma em todos os aparelhos (elo.js)
  conta1(t) { return Login.pode && !Login.on ? `<button class="amct" data-a="am" data-id="conta"><i class="ctg1">${Login.G}</i><span>${t}<b>Entrar com o Google</b></span></button>` : ''; },
  // visitar, receber visita e jogar a dois
  juntos() {
    const V = Vivo.on, fora = Porta.fora(), G = V ? Object.values(V.G) : [], c = (at, im, t, s) => `<button class="card cvd" ${at}>${im}<div class="tx"><b>${t}</b><span>${s}</span></div>${svg('seta')}</button>`, I = this.ir();
    const ab = fora ? '' : I.map(u => `<button class="amr amx vai" data-a="am" data-id="vai" data-u="${u}"><div class="vzf on">${this.cara(u)}</div><div class="tx"><b>${esc(this.nome(u))}</b><span>${/^c/.test(this.G[u].s) ? 'Em co-op, no seu Wi-Fi' : 'De porteira aberta'}</span></div><em>${svg('porta')}</em></button>`).join('');
    const est = fora ? `<div class="amo2"><b>Você não está na sua fazenda</b><button class="wide" data-a="am" data-id="casa">${svg('casa')}Para onde ir</button></div>` : V && V.d ? `<div class="amo2 on"><b>Sua porteira está aberta</b><span>${G.length ? esc(G.map(g => g.nm).join(', ')) + (G.length > 1 ? ' estão aqui' : ' está aqui') : 'Ninguém chegou ainda'}</span><button class="wide" data-a="am" data-id="aqui">${svg('msg')}Falar e fechar</button></div>` : '';
    return (ab ? `<p class="sec">Dá para ir agora</p><div class="amp">${ab}</div>` : '') + est + (fora || (V && V.d) ? '' : c('data-a="convida"', img('m:casa' + S.house), 'Convidar', 'Mande o link da sua fazenda') + c('data-a="visitar"', `<i class="amI p">${svg('wifi')}</i>`, 'Co-op', 'Uma fazenda a dois, no mesmo Wi-Fi') + c('data-a="am" data-id="link"', `<i class="amI p">${svg('convite')}</i>`, 'Tenho um link', 'Visitar a fazenda de alguém')) + Visita.livro();
  },
  // o cartão de quem joga: nome, rosto, código, e o lugar de digitar o código de outra pessoa
  novo() {
    const D = this.D, c = D.c || '', a = this.achei, eu = Vivo.img(Vivo.eu()); if (a) return `<div class="amv ac"><div class="vzf g">${Vivo.img(a.f)}</div><h2>${esc(a.f.nm)}</h2><p>${a.f.fz ? esc(a.f.fz) : 'Joga Terrinha'}</p><button class="wide" data-a="am" data-id="add">Pedir amizade</button><button class="wide alt" data-a="am" data-id="outro">Não é essa pessoa</button></div>`;
    const dig = `<button class="wide alt" data-a="am" data-id="dig">${svg('lapis')}Tenho um código</button>`; if (!c || !S.nome) return `<div class="amv ac"><div class="vzf g">${eu}</div><h2>Seu cartão</h2><p>Um nome e um código para os amigos acharem você</p><button class="wide" data-a="am" data-id="ini">Criar meu cartão</button>${dig}${this.conta1('Já tem cartão em outro aparelho?')}</div>`;
    const ok = this.lig || !!D.cu, me = this.emCasa(); return `<div class="amv"><div class="amt eu"><div class="vzf${this.lig ? ' on' : ''}">${eu}</div><span><b>${esc(S.nome)}</b><small>${esc(S.farm)}</small></span>${me ? `<button class="bk" data-a="am" data-id="nome" aria-label="Mudar o meu nome">${svg('lapis')}</button>` : ''}</div><div class="amc">${ok ? `<b>${c.slice(0, 3)}</b><i></i><b>${c.slice(3)}</b>` : '<div class="vvd"><i></i><i></i><i></i></div>'}</div><button class="wide" data-a="am" data-id="cod" ${ok ? '' : 'disabled'}>${svg('enviar')}Mandar meu código</button>${dig}<p class="tip">${this.lig ? 'Quem recebe o seu código pede amizade, e você decide se aceita.' : 'Procurando a internet'}</p>${this.conta1('Para ter os mesmos amigos em todo aparelho')}</div>`;
  },
  // o cartão de um amigo
  perfil(u) {
    const a = this.trocas(Object.assign({}, this.D.A[u])), f = this.ficha(u), g = this.G[u] || {}, ok = a.e === 1, d = Math.max(0, Math.round((new Date().setHours(0, 0, 0, 0) - new Date(a.t || Date.now()).setHours(0, 0, 0, 0)) / 864e5)), n = a.gm + a.gr, vai = this.ir().includes(u);
    return `<div class="amv ac pf"><div class="vzf g${g.on ? ' on' : ''}">${this.cara(u)}</div><h2>${esc(this.nome(u))}</h2><p>${f.fz ? esc(f.fz) : 'Joga Terrinha'}</p>${ok ? `<div class="stats">${a.l ? `<div><b>${a.l | 0}</b>nível</div>` : ''}<div><b>${d}</b>${d === 1 ? 'dia' : 'dias'}</div><div><b>${n}</b>${n === 1 ? 'presente' : 'presentes'}</div></div><button class="wide" data-a="am" data-id="conv" data-u="${u}">${svg(vai ? 'porta' : 'convite')}${vai ? 'Ir à fazenda' : 'Chamar para a fazenda'}</button><div class="grp amb2"><div class="row"><div class="tx"><b>Avisar quando entrar</b></div><button class="sw ${a.b ? 'on' : ''}" data-a="am" data-id="sino" data-u="${u}" role="switch" aria-checked="${!!a.b}" aria-label="Avisar quando ${esc(this.nome(u))} entrar no jogo"><i></i></button></div></div>` : `<p class="st">${this.como(u)}</p>`}<button class="wide alt amd2" data-a="am" data-id="tira" data-u="${u}">${ok ? 'Desfazer a amizade' : 'Tirar da lista'}</button></div>`;
  },
  // as mensagens, para a tela do celular e para a de escrever (js/papo.js)
  baloes(u) {
    const a = this.D.A[u], g = this.G[u] || {}, nm = this.nome(u), ok = a.e === 1; let dia = '';
    const card = (k, tt, sb, bt, h) => `<div class="amk${h.m ? ' eu' : ''}${bt ? ' vale' : ''}">${k}<div><b>${tt}</b>${sb ? `<small>${sb}</small>` : ''}</div>${bt || ''}</div>`, B = (id, h, t) => `<button class="pr" data-a="am" data-id="${id}" data-u="${u}" data-i="${h.i}">${t}</button>`, M = a.H.filter(h => h.m && h.k !== 'ok'), ul = M[M.length - 1];
    const bal = h => {
      let s = ''; const q = new Date(h.t), d = q.toDateString(); if (d !== dia) { dia = d; s = `<small>${d === this.hoje() ? 'Hoje' : d === new Date(Date.now() - 864e5).toDateString() ? 'Ontem' : q.getDate() + '/' + (q.getMonth() + 1)}</small>`; } if (h.k === 'ok') return h.x ? '' : s + `<small class="amo">${svg('amor')}A amizade começou</small>`;
      if (h.k === 'm') s += `<p class="${h.m ? 'eu' : ''}">${esc(h.x)}</p>`; else if (h.k === 'p') s += h.m ? card(this.img(h.x), this.qt(h.x, h.n), h.e === 3 ? h.ab ? 'Voltou para você' : 'Não chegou' : 'Presente seu', h.e === 3 && !h.ab ? B('pega', h, 'Pegar de volta') : '', h) : card(this.img(h.x), this.qt(h.x, h.n), h.ab ? 'Presente guardado' : 'Presente para você', h.ab ? '' : B('pega', h, 'Abrir'), h);
      else if (h.k === 'a') { const r = h.n - (h.ab || 0); s += h.m ? card(this.img(h.x), 'Você pediu ' + this.qt(h.x, h.n), h.ab ? r > 0 ? `Chegaram ${fmt(h.ab)}` : 'Ajuda recebida!' : '', '', h) : card(this.img(h.x), 'Preciso de ' + this.qt(h.x, h.n), r > 0 ? h.ab ? `Você mandou ${fmt(h.ab)}` : 'Você me empresta?' : 'Você ajudou!', r > 0 && ok ? B('ajuda', h, 'Ajudar') : '', h); }
      else if (h.k === 'e') { const q = Arte.chega(h.x); if (q) s += card(`<img class="are" alt="" src="${Arte.img(q.p)}">`, esc(q.n), h.m ? 'Estampa sua' : h.ab ? 'Está nas suas estampas' : 'Estampa para você', h.m || h.ab ? '' : B('gest', h, 'Guardar'), h); }
      else if (h.k === 'c') { const ab = g.s === h.x; s += card(`<i>${svg('casa')}</i>`, h.m ? 'Você chamou para a fazenda' : 'Vem para a minha fazenda!', h.m ? '' : ab ? 'A porteira está aberta' : 'A porteira já fechou', !h.m && ab ? B('vai', h, 'Ir') : '', h); }
      return s + (h === ul ? `<small class="ams">${['Enviando', 'Enviada', 'Entregue', 'Não chegou'][h.e]}</small>` : '');
    };
    return `<div class="chat ami">${a.H.map(bal).join('') || (ok ? `<small>Diga oi para ${esc(nm)}</small>` : `<small>${a.e === 2 ? `Quando ${esc(nm)} aceitar, vocês conversam por aqui.` : 'Para conversar de novo, peça amizade outra vez.'}</small>`)}</div>`;
  },
  conversa(u) {
    const a = this.D.A[u]; if (a.n) this.muda(D => { if (D.A[u]) D.A[u].n = 0; }, 1); const g = this.G[u] || {}, ok = a.e === 1;
    const T = [['esc', 'lapis', 'Escrever'], ['pres', 'presente', 'Presente'], ['pedir', 'martelo', 'Pedir'], ['conv', g.s ? 'seta' : 'casa', g.s ? 'Ir lá' : 'Convidar']];
    return `<button class="amt" data-a="am" data-id="pf" data-u="${u}"><div class="vzf${g.on ? ' on' : ''}">${this.cara(u)}</div><span>${this.ficha(u).fz ? esc(this.ficha(u).fz) : 'Joga Terrinha'}${a.l ? `<small>Nível ${a.l | 0}</small>` : ''}</span>${svg('seta')}</button>${this.baloes(u)}${ok ? `<div class="ame amb">${T.map(([k, i, t]) => `<button data-a="am" data-id="${k}" data-u="${u}"${k === 'conv' && g.s ? ' class="on"' : ''}>${svg(i)}<span>${t}</span></button>`).join('')}</div>` : a.e === 3 ? `<div class="ame"><button class="wide" data-a="am" data-id="denovo" data-u="${u}">Pedir amizade</button></div>` : ''}`;
  },
  tela() {
    const A = Phone.arg; if (A.ami && this.D.A[A.ami]) return A.pf ? this.perfil(A.ami) : this.conversa(A.ami); if (A.ami) Phone.arg = {}; const n = this.n(), tb = Phone.tabs('amigos', [['lista', 'Amigos' + (n ? ` <em class="bdg">${n}</em>` : ''), 'amigos'], ['junto', 'Visitas' + (this.ir().length ? ' <em class="bdg v"></em>' : ''), 'porta'], ['cod', 'Meu cartão', 'amigo']]), t = Phone.tab.amigos;
    return tb + (t === 'junto' ? this.juntos() : t === 'cod' ? this.novo() : this.lista());
  },
  aba(t) { Phone.tab.amigos = t; Phone.arg = {}; if (Phone.on) Phone.draw(true); },
  async cria() { if (!(await this.comeca()) && Phone.on && Phone.cur === 'amigos') this.fala(S.nome ? 'Não consegui conectar. Confira a internet.' : 'Escolha um nome para os amigos acharem você.', 1); },
  async clica(k, b) {
    const u = b.dataset.u, i = b.dataset.i; Snd.play(k === 'abre' || k === 'mais' || k === 'pf' ? 'abre' : 'ui'); if (k === 'abre') Phone.go('amigos', { ami: u, now: 1 }); else if (k === 'mais') { this.achei = null; this.aba('cod'); if (!this.lig) this.cria(); }
    else if (k === 'ini') this.cria(); else if (k === 'pf') { if (Phone.arg.pf) return; Phone.arg.pf = 1; Phone.draw(true); } else if (k === 'sino') { this.muda(D => { D.A[u].b = D.A[u].b ? 0 : 1; D.A[u].bt = Date.now(); }, 1); Phone.draw(); } else if (k === 'casa') { Phone.close(true); Porta.abre(); } else if (k === 'aqui') { Phone.close(true); Vivo.painel(); } else if (k === 'link') { Phone.close(true); Vivo.digita(); } else if (k === 'conta') { Phone.close(true); Login.tela(); }
    else if (k === 'nome') askName('Como você se chama?', S.nome, v => { if (!v || !this.emCasa()) return; S.nome = Vivo.nome(v); saveLocal(); this.tf = 0; if (Phone.on) Phone.draw(); }, 16);
    else if (k === 'sim') this.aceita(u); else if (k === 'nao') this.recusa(u); else if (k === 'esc') Papo.abre(u); else if (k === 'conv') this.convida(u); else if (k === 'pres') this.presente(u); else if (k === 'pedir') this.pedir(u); else if (k === 'ajuda') this.ajuda(u, i); else if (k === 'pega') this.pega(u, i); else if (k === 'gest') this.guardaEst(u, i); else if (k === 'vai') this.vai(u);
    else if (k === 'cod') this.manda(); else if (k === 'dig') askName('Código da pessoa', '', t => this.procura(t), 9); else if (k === 'add') { const a = this.achei; this.achei = null; if (a) { await this.pede(a.u, a.cru); this.aba('lista'); } } else if (k === 'outro') { this.achei = null; Phone.draw(); } else if (k === 'denovo') this.pede(u, this.D.A[u].f);
    else if (k === 'tira') { const nm = this.nome(u), a = this.D.A[u]; sheet(`<div class="day unb"><h2>${a.e === 1 ? 'Desfazer a amizade?' : 'Tirar da lista?'}</h2><p>${esc(nm)} sai da sua lista, e a conversa some deste aparelho.${a.H.some(h => h.k === 'p' && !h.m && !h.ab) ? ' Há presente esperando você abrir.' : ''}</p><div class="two"><button class="btn" data-s="x">Deixar como está</button><button class="btn go" data-s="ok">${a.e === 1 ? 'Desfazer' : 'Tirar'}</button></div></div>`, { f: () => { closeSheet(); this.desfaz(u); toast(nm + ' saiu da sua lista.'); } }); }
  },
  desce() { setTimeout(() => { const e = Phone.on && Phone.arg.ami && $('ph-view').querySelector('.scr'); if (e) e.scrollTop = 1e6; }, 60); },
  // ---------- código ----------
  acha(t) { const m = /#a=([A-Za-z0-9]{6})/.exec(t) || /^\s*([A-Za-z0-9]{3})[\s-]?([A-Za-z0-9]{3})\s*$/.exec(t); return m ? (m[1] + (m[2] || '')).toUpperCase() : ''; },
  manda() { const c = this.D.c; Visita.manda('Seu código: ' + c.slice(0, 3) + ' ' + c.slice(3), 'Mande este link. Quem abrir pode pedir amizade, e você decide se aceita.', Visita.base() + '#a=' + c, `Me adiciona no Terrinha! 🌱 Meu código é ${c.slice(0, 3)} ${c.slice(3)}`); },
  async procura(t) {
    const c = this.acha(t); if (!c) { if (t) this.fala('O código tem 6 letras e números.', 1); return null; } if (!/^[A-HJKMNP-Z2-9]{6}$/.test(c)) { this.fala('Não achei ninguém com esse código. Confira as letras.', 1); return null; } if (!this.lig && !(await this.comeca())) { this.fala('Não consegui conectar. Confira a internet.', 1); return null; } try { const u = await Fio.le('cod/' + c), cru = u && await Fio.le(`gente/${u}/f`), f = cru && Vivo.abreFicha(cru); if (!f) { this.fala('Não achei ninguém com esse código. Confira as letras.', 1); return null; } if (u === Fio.u) { this.fala('Este código é o seu!', 1); return null; } this.achei = { u, cru: String(cru).slice(0, 900), f }; if (Phone.on && Phone.cur === 'amigos') this.aba('cod'); return this.achei; } catch (e) { this.fala('Não consegui procurar agora. Confira a internet.', 1); return null; }
  },
  // chegou pelo link de um amigo: a tela abre assim que a fazenda estiver na tela
  porLink(t) { this.lk = this.acha(t); },
  // ---------- de tempo em tempo ----------
  passo() {
    if (Phone.on && Phone.cur === 'amigos' && Phone.tab.amigos === 'junto') { const V = Vivo.on, q = V ? V.d + Object.values(V.G).map(g => g.nm).join() : ''; if (q !== this.jk) { this.jk = q; this.renova(); } }
    if (this.lk && mode === 'play' && S.made && !sheetOn && !sheetQ.length && !Avo.on && !Volta.on && !Cap.on && !Manha.on) { const c = this.lk; this.lk = ''; this.achei = null; openApp('amigos', { tab: 'cod', now: 1 }); this.procura(c); return; } if (!this.quer()) return; const n = performance.now(); if (S.made && !S.nome && this.D.cu && this.D.fe && this.minha()) S.nome = (Vivo.abreFicha(this.D.fe) || { nm: '' }).nm; /* fazenda nova de quem já tem cartão: o nome é o mesmo */
    if (document.hidden) { if (!this.hd) this.hd = n; else if (n - this.hd > 60000 && Fio.db && !Vivo.on && !Vivo.bate && !this.dorme) { this.dorme = 1; Fio.db.goOffline(); } return; } this.hd = 0; if (this.dorme) { this.dorme = 0; Fio.db.goOnline(); }
    if (!Fio.foi || !Fio.u) { if (navigator.onLine !== false && n - (this.tt || -1e9) > 30000) { this.tt = n; Fio.liga().then(() => this.linha(Fio.ok)).catch(() => { }); } return; } if (Fio.ok && !this.lig) { this.linha(true); return; } if (!this.lig) return; this.conta(); if (S.made && S.nome && this.minha() && n - (this.tf || 0) > 20000) { this.tf = n; const f = this.meu(); if (f !== this.D.fe) Fio.poeEm(`gente/${Fio.u}/f`, f).then(() => this.muda(D => { D.fe = f; }, 1)).catch(() => { }); }
    if (n - (this.tp || 0) > 4000) { this.tp = n; this.despacha(); }
  },
};
setInterval(() => { try { Amigos.passo(); } catch (e) { console.warn('amigos', e); } }, 1500);
addEventListener('storage', e => { if (e.key === Amigos.K) { Amigos.d = null; Amigos.renova(); } }); // outra janela do jogo mexeu na lista
document.addEventListener('visibilitychange', () => { if (!document.hidden) try { Amigos.passo(); } catch (e) { } });
Phone.apps.amigos = { nm: 'Amigos', ic: 'amigos', g: gr('#a5dd62', '#4c9a3a') }; Phone.V.amigos = () => Amigos.tela(); APPQ.amigos = () => Fio.pode;
