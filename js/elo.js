'use strict';
// ============================================================
// elo.js — 3.28: os amigos acompanham a conta. Quem entra com o Google é a mesma pessoa em todos os aparelhos:
// mesmo código, mesma lista, mesmas conversas, e os amigos veem que ela está jogando, esteja no celular ou no computador.
//
// Para o banco, cada pessoa da lista de Amigos é uma entrada anônima do Firebase, que antes valia para um aparelho só. Aqui ela é guardada na conta,
// e os outros aparelhos da pessoa passam a usar a mesma. Os amigos não precisam fazer nada: para eles, ninguém mudou.
//   contas/{conta}/l/amigos0000 = { n, t, x, i: '{}' }: escrito como uma fazenda excluída de vez, que a 3.27 sabe ignorar. Por isso as regras do banco não mudaram.
//   contas/{conta}/f/amigos0000 = { v, u quem é, rt a chave da entrada, c código, fe cartão, A, X, V, R, U }: os nomes são os de D, em amigos.js. Só quem é da conta lê.
// Duas listas da mesma pessoa se juntam sem perder nada (junta e um). O resultado é igual em qualquer ordem: do contrário, dois aparelhos ficariam corrigindo um ao outro.
// Duas pessoas diferentes nunca se misturam: se o aparelho já tinha amigos e a conta também, a pessoa diz quem ela é (qual).
// A lista que já era do aparelho e não é de quem entrou espera em 'vale-amigos-fora' e volta quando a pessoa sai da conta.
// Em Login.D.am: n e h são a gravação que este aparelho já tem; veio diz se a lista veio da conta; q, o dia em que a pessoa deixou a pergunta para depois; sim, que a lista daqui é dela.
// ============================================================
const Elo = {
  ID: 'amigos0000', K: 'vale-amigos-fora', vendo: null, mais: 0, per: 0, tm: 0, ult: 0,
  get on() { return Login.on && !Fio.vez && (mode === 'title' || !S.made || Cofre.minha()); },
  livre: () => !Vivo.on && !Vivo.bate && !Vivo.lista,
  st() { const D = Login.D; return D.am || (D.am = { n: 0, h: '' }); },
  vivos: D => Object.keys(D.A || {}).filter(u => D.A[u].e !== 3),
  // ---------- comparar e juntar ----------
  // sempre o mesmo texto para o mesmo conteúdo, em qualquer aparelho. Fica de fora o que muda sozinho ou não faz falta
  texto(o) { if (Array.isArray(o)) return '[' + o.map(q => this.texto(q)).join() + ']'; if (o && typeof o === 'object') return '{' + Object.keys(o).sort().filter(k => o[k] !== undefined && o[k] !== 0 && o[k] !== '').map(k => k + ':' + this.texto(o[k])).join() + '}'; return JSON.stringify(o); },
  marca(D) { const A = {}; for (const u in D.A) { const a = D.A[u]; A[u] = { e: a.e, t: a.t, n: a.n, b: a.b, g: a.g, a: a.a, gm: a.gm, gr: a.gr, H: this.ordem(a.H).map(h => { const q = Object.assign({}, h); delete q.s; return q; }) }; } const t = this.texto([D.u || D.cu, D.c, A]); let h = 2166136261; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); return (h >>> 0).toString(36) + '.' + t.length.toString(36); },
  ordem: H => H.slice().sort((a, b) => a.t - b.t || (a.i < b.i ? -1 : a.i > b.i ? 1 : 0)),
  // a mesma amizade vista de dois aparelhos
  um(a, b) {
    if (!a || !b) return JSON.parse(JSON.stringify(a || b)); const M = {}, lado = q => { const L = q.H.filter(h => !h.m).map(h => h.i), n = q.n || 0; return [L, n ? L.slice(-n) : []]; }, la = lado(a), lb = lado(b);
    for (const h of a.H.concat(b.H)) { const o = M[h.i]; if (!o) { M[h.i] = Object.assign({}, h); continue; } if ((h.e || 0) > (o.e || 0)) { o.e = h.e; o.s = h.s; } if ((h.ab || 0) > (o.ab || 0)) o.ab = h.ab; }
    // sem ler: o que nenhum dos dois aparelhos mostrou ainda
    const nova = i => [la, lb].every(([L, N]) => !L.includes(i) || N.includes(i)), H = Amigos.apara(this.ordem(Object.keys(M).map(i => M[i]))), dia = (x, y) => { if (!x || !y) return x || y; const p = Date.parse(x.d), q = Date.parse(y.d); return p === q ? (x.n >= y.n ? x : y) : p > q ? x : y; };
    const ta = a.et || a.t || 0, tb = b.et || b.t || 0, F = { 2: 0, 1: 1, 3: 2 }, w = ta !== tb ? (ta > tb ? a : b) : F[a.e] >= F[b.e] ? a : b, sb = (a.bt || 0) >= (b.bt || 0) ? a : b, o = Object.assign({}, b, a, { e: w.e, et: Math.max(ta, tb), t: ta !== tb ? w.t : Math.max(a.t || 0, b.t || 0), H, n: H.filter(h => !h.m && nova(h.i)).length, g: dia(a.g, b.g), a: dia(a.a, b.a), b: sb.b, bt: sb.bt }); if (!o.t) o.t = Date.now();
    for (const k of ['gm', 'gr']) if (a[k] !== undefined || b[k] !== undefined) o[k] = Math.max(a[k] || 0, b[k] || 0); if (a.pe || b.pe) o.pe = 1; return o;
  },
  junta(a, b) {
    const X = Object.assign({}, b.X), A = {}, V = (b.V || []).slice(), ja = {}; for (const i of V) ja[i] = 1; for (const i of a.V || []) if (!ja[i]) V.push(i); for (const u in a.X) X[u] = Math.max(X[u] || 0, a.X[u]);
    for (const u of Object.keys(Object.assign({}, b.A, a.A))) { const q = this.um(a.A[u], b.A[u]); if (X[u] && X[u] >= Math.max(q.et || 0, q.t || 0)) continue; delete X[u]; A[u] = q; } for (const u in X) if (X[u] < Date.now() - 1e10) delete X[u];
    return { A, X, V: V.slice(-300), R: Object.assign({}, b.R, a.R), U: Object.assign({}, b.U, a.U) };
  },
  // ---------- na conta ----------
  doc() { const D = Amigos.D, o = { v: 1, u: D.cu, rt: D.rt, c: D.c, fe: D.fe || '', A: D.A, X: D.X || {}, V: D.V, R: D.R, U: D.U || {} }; let t = JSON.stringify(o); for (const n of [30, 12]) if (t.length > 380000) { const A = {}; for (const u in D.A) A[u] = Object.assign({}, D.A[u], { H: D.A[u].H.slice(-n) }); t = JSON.stringify(Object.assign({}, o, { A })); } return t; },
  // o que veio da conta também é conferido: um pedaço estranho não pode travar a tela
  abre(t) {
    let o = null; try { o = JSON.parse(t); } catch (e) { } const ok = s => typeof s === 'string' && /^[\w-]{4,128}$/.test(s); if (!o || typeof o !== 'object' || !ok(o.u) || typeof o.rt !== 'string' || !/^[A-HJKMNP-Z2-9]{6}$/.test(o.c)) return null; for (const k of ['A', 'X', 'R', 'U']) if (!o[k] || typeof o[k] !== 'object' || Array.isArray(o[k])) o[k] = {}; if (!Array.isArray(o.V)) o.V = [];
    for (const u of Object.keys(o.A)) { const a = o.A[u]; if (!ok(u) || !a || ![1, 2, 3].includes(a.e) || !Array.isArray(a.H) || !Vivo.abreFicha(a.f)) { delete o.A[u]; continue; } a.H = a.H.filter(h => h && /^\w{4,16}$/.test(h.i) && Number.isFinite(h.t) && ['ok', 'm', 'p', 'a', 'c', 'e'].includes(h.k) && (h.k !== 'e' || !!Arte.chega(h.x)) && ((h.k !== 'p' && h.k !== 'a') || (typeof h.x === 'string' && Amigos.vale(h.x) && Number.isFinite(h.n)))); a.n = clamp(a.n | 0, 0, a.H.length); } return o;
  },
  mexeu() { if (!this.on || this.quieto) return; clearTimeout(this.tm); this.tm = setTimeout(() => { this.tm = 0; const s = this.st(); if (!s.n || this.marca(Amigos.D) !== s.h) this.passa(); }, 5000); },
  passa(N) {
    if (!this.on) return Promise.resolve(false); if (this.vendo) { if (N === undefined) this.mais = 1; return this.vendo; } this.ult = Date.now();
    this.vendo = this.passa1(N).then(() => true, e => { if (!/trocou|espera|fim/.test(e.message)) console.warn('amigos da conta', e.message); return e.message === 'espera'; }).then(r => { this.vendo = null; if (this.mais) { this.mais = 0; return this.passa(); } return r; }); return this.vendo;
  },
  async passa1(N) {
    const u = Login.D.u, eu = () => { if (Login.D.u !== u) throw new Error('trocou'); }, le = async p => { const r = await Login.banco('GET', `contas/${u}/${p}/${this.ID}`); eu(); if (r.st !== 200) throw new Error('rede ' + r.st); return r.j; }; await Login.token(); eu(); this.per = 0; let m = N === undefined ? await le('l') : N;
    for (let i = 0; i < 5; i++) {
      let s = this.st(); if ((m ? m.n : 0) < s.n) { m = await le('l'); if ((m ? m.n : 0) < s.n) { s.n = 0; s.h = ''; } }
      if (m && m.n !== s.n) { const doc = this.abre(await le('f')); if (doc) await this.chega(doc); eu(); s = this.st(); s.n = m.n; s.h = doc ? this.marca(doc) : ''; Login.grava(); }
      const D = Amigos.D; if (!D.c || !D.cu || !D.rt || D.cu !== Fio.u || Fio.vez) return; if (!m && !(await this.minha())) return; eu();
      const h = this.marca(Amigos.D); if (m && h === s.h) return; const n = (m ? m.n : 0) + 1, t = Date.now(), l = { n, t, x: t, i: '{}' }, r = await Login.banco('PATCH', 'contas/' + u, { ['l/' + this.ID]: l, ['f/' + this.ID]: this.doc() }); eu();
      if (r.st === 200) { s.n = n; s.h = h; if (Login.D.L) Login.D.L[this.ID] = l; Login.grava(); return; } if (r.st !== 401 && r.st !== 400) throw new Error('rede ' + r.st); m = await le('l'); // outro aparelho gravou neste instante
    }
  },
  // o que está neste aparelho já está na conta?
  salvo() { const s = this.st(), D = Amigos.D; return s.n ? this.marca(D) === s.h : !D.c || !!s.q || !this.vivos(D).length; },
  // chegou a lista da conta
  async chega(doc) {
    const D = Amigos.D, eu = D.cu || ''; if (doc.u === eu) { this.poe(doc); return; } let q = 'la'; const tem = this.vivos(D).length; if (tem) q = !this.vivos(doc).length && !D.A[doc.u] ? 'ca' : await this.qual(D, doc); if (q === 'ca') return;
    if (!this.livre()) { this.per = 1; throw new Error('espera'); } await Fio.liga(); for (let i = 0; Amigos.lg && i < 150; i++) await new Promise(r => setTimeout(r, 100)); if (q === 'dois') await this.despede(doc); else if (tem) this.guarda(); else if (D.c && eu && eu === Fio.u) Fio.poeEm('cod/' + D.c, null).catch(() => { });
    const f = rt => { const V = Amigos.le(), L = q === 'dois' ? this.leva(V, doc) : { A: doc.A, X: doc.X, V: doc.V, R: doc.R, U: doc.U }; Amigos.sai(); Amigos.poeD(Object.assign({ P: {}, c: doc.c, cu: doc.u, rt, fe: doc.fe }, L)); this.st().veio = 1; };
    try { await Fio.vira(doc.rt, doc.u, f); } catch (e) { if (e.message !== 'fim') throw e; f(''); Amigos.linha(Fio.ok); } // a entrada guardada venceu: a lista vem assim mesmo, e os pedidos vão de novo
  },
  // a mesma pessoa: junta o que mudou nos dois
  poe(doc) { const D = Amigos.le(), q = this.junta(D, doc); for (const u in D.A) if (!q.A[u]) { Amigos.solta(u); delete Amigos.G[u]; } Amigos.poeD(Object.assign(D, q)); if (Amigos.lig) { Amigos.ouve(); Amigos.despacha(); } },
  guarda() { const D = Amigos.le(); if (Fio.u === D.cu) D.rt = Fio.chave() || D.rt; try { localStorage.setItem(this.K, JSON.stringify(D)); } catch (e) { throw new Error('espera'); } },
  // as duas listas são da mesma pessoa: cada amigo daqui recebe um aviso de que ela agora é a da conta, e a conversa continua (Amigos.troca, do outro lado)
  async despede(doc) {
    for (let i = 0; !Amigos.lig && i < 80; i++) await new Promise(r => setTimeout(r, 150)); if (!Amigos.lig || Fio.u !== Amigos.D.cu) throw new Error('rede'); const D = Amigos.D;
    for (const u of this.vivos(D)) { if (D.A[u].e === 1) { if (!(await Amigos.manda1(u, { i: uid(), t: Date.now(), k: 'u', x: doc.u, s: ((D.A[u].q || 0) + 1) % 40 }))) throw new Error('rede'); } else await Fio.poeEm(`pede/${u}/${Fio.u}`, null).catch(() => { }); } await Fio.poeEm('cod/' + D.c, null).catch(() => { });
  },
  leva(D, doc) { const n = Date.now(), bt = [], A = {}; for (const u in D.A) { if (u === doc.u) continue; const a = JSON.parse(JSON.stringify(D.A[u])); if (a.e === 1) bt.push(u); if (doc.A[u] && doc.A[u].e === 1) { a.e = 1; a.et = a.t = 0; } else if (a.e !== 3) { a.e = 2; a.pe = 0; a.et = n; } A[u] = a; } const q = this.junta({ A, X: {}, V: D.V, R: D.R, U: D.U || {} }, doc); q.bt = bt; return q; },
  // ---------- perguntas, só em hora calma ----------
  pergunta(h) { if (Login.D.am && Login.D.am.q === Amigos.hoje()) return Promise.reject(new Error('espera')); if (!Login.folga()) { this.per = 1; return Promise.reject(new Error('espera')); } return new Promise((sim, nao) => { this.qs = nao; sheet(h, { c: 'med', lock: true, f: k => { this.qs = null; closeSheet(); if (k === 'n') { this.st().q = Amigos.hoje(); Login.grava(); nao(new Error('espera')); } else sim(k); } }); }); },
  quantos(D) { const n = this.vivos(D).length; return n === 1 ? 'Um amigo na lista' : n ? n + ' amigos na lista' : 'Ainda sem amigos'; },
  rosto(D) { const f = Vivo.abreFicha(D.fe); return f ? `<div class="vzf">${Vivo.img(f)}</div>` : `<i class="pti" style="background:#5fae3f">${svg('amigos')}</i>`; },
  qual(D, doc) {
    const nm = q => esc((Vivo.abreFicha(q.fe) || {}).nm || Login.D.nm), par = !!D.A[doc.u] || !!doc.A[D.cu]; return this.pergunta(`<div class="day unb vvi poj eloq"><h2>Quem é você nos Amigos?</h2><p>A sua conta tem uma lista de amigos, e este aparelho tem outra.</p><div class="vvi1">${Login.opc('la', this.rosto(doc), nm(doc) + ', da conta', this.quantos(doc))}${Login.opc('ca', this.rosto(D), nm(D) + ', deste aparelho', this.quantos(D))}${par ? '' : Login.opc('dois', `<i class="pti" style="background:#4a86c4">${svg('amigos')}</i>`, 'Os dois', 'Juntar as listas e as conversas')}</div><button class="btn" data-s="n" data-v>Decidir depois</button></div>`);
  },
  // primeira vez da conta, em um aparelho com amigos e com fazendas que a pessoa disse que não são dela
  async minha() {
    const D = Amigos.D, s = this.st(); if (s.sim || !this.vivos(D).length || !Object.keys(Login.D.so).length) return true; const k = await this.pergunta(`<div class="day unb vvi poj eloq"><h2>Esta lista de amigos é sua?</h2><p>Se for, ela vai para a sua conta e aparece em todos os seus aparelhos.</p><div class="vvi1">${Login.opc('sim', this.rosto(D), 'É minha', this.quantos(D))}${Login.opc('nao', `<i class="pti" style="background:#d9702a">${svg('sair')}</i>`, 'É de outra pessoa', 'Fica guardada aqui até você sair da conta')}</div><button class="btn" data-s="n" data-v>Decidir depois</button></div>`);
    if (k === 'sim') { s.sim = 1; Login.grava(); return true; } this.guarda(); this.zera(); return false;
  },
  zera() { Amigos.sai(); try { localStorage.removeItem(Amigos.K); } catch (e) { } Amigos.d = null; Fio.renasce(); },
  // saiu da conta. A lista que era do aparelho volta; a da conta sai junto com as fazendas, se a pessoa pediu
  saiu(tira) {
    clearTimeout(this.tm); this.tm = this.per = 0; const am = Login.D.am || {}; let f = null; try { f = JSON.parse(localStorage.getItem(this.K)); } catch (e) { } if (f && f.A && f.c) { Amigos.sai(); try { localStorage.setItem(Amigos.K, JSON.stringify(f)); localStorage.removeItem(this.K); } catch (e) { } Amigos.d = null; Fio.renasce(); } else if (tira && am.n) this.zera();
  },
  passo() {
    if (this.qs && !(sheetOn && $('sheet-b').querySelector('.eloq'))) { const f = this.qs; this.qs = null; this.per = 1; f(new Error('espera')); } // outra coisa fechou a pergunta: fica para depois
    if (Fio.vez && this.livre() && !this.rn) { this.rn = 1; Fio.renasce().then(() => { this.rn = 0; }); } if (!this.on || document.hidden || this.vendo) return; if (this.per ? this.livre() && Login.folga() : Phone.on && Phone.cur === 'amigos' && Date.now() - this.ult > 12000) this.passa();
  },
};
setInterval(() => { try { Elo.passo(); } catch (e) { console.warn('elo', e); } }, 2500);
document.addEventListener('visibilitychange', () => { if (document.hidden && Elo.tm) { clearTimeout(Elo.tm); Elo.tm = 0; Elo.passa(); } });
