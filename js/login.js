'use strict';
// ============================================================
// login.js — 3.27: a conta. A pessoa entra com o Google e abre as fazendas dela em qualquer aparelho.
// Fala direto com o Google e com o banco do Firebase (Realtime Database), só com fetch: nenhuma biblioteca, nenhum endereço novo na regra de segurança.
//
// Onde fica cada coisa no banco (as regras estão em database.rules.json, e só quem é da conta lê e grava):
//   contas/{conta}/l/{fazenda} = { n: número da gravação, t: hora da fazenda, i: resumo em texto, x: hora em que foi excluída }
//   contas/{conta}/f/{fazenda} = a fazenda inteira, no mesmo formato do salvamento
//   contas/{conta}/ap/{aparelho} = { n: nome, t: hora }: aparelhos ligados por código (televisão, aplicativo do iPhone)
//   liga/{código} = { u: quem pediu, t: hora, n: nome do aparelho, ok: { a: conta, n: primeiro nome } }: dura dez minutos e é apagado
// O banco só aceita uma gravação se n for o anterior mais um. Assim, dois aparelhos nunca gravam um por cima do outro sem perceber.
//
// No aparelho, em 'vale-conta': u conta, eu quem este aparelho é, rt chave que renova a entrada, g entrou pelo Google, nm e em nome e e-mail
//   (o e-mail nunca vai para o banco), F o que já foi conferido de cada fazenda, L o último resumo da conta, X e Z o que falta avisar que foi excluído,
//   so fazendas que ficam só neste aparelho, ida o pedido em andamento, pu e pr quem este aparelho é antes de ser ligado.
// Cada fazenda ganha um número próprio, S.fz. A fazenda continua sempre guardada também no aparelho, e o jogo funciona igual sem internet.
// Sem AOVIVO.cliente, em fio.js, a conta fica desligada e nada na tela fala dela.
// ============================================================
const Login = {
  K: 'vale-conta', ID: 'https://identitytoolkit.googleapis.com/v1/accounts:', AB: 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', D: { F: {}, X: {}, Z: {}, so: {} }, tk: '', ate: 0, vendo: null, mais: 0, er: 0, lt: 0, toque: 0, ent: -1e9, vindo: null, perg: '', cod: '', volt: 0, tsv: 0,
  get pode() { return !!AOVIVO.cliente && Fio.pode && !!(window.crypto && window.URLSearchParams && window.AbortController); },
  get on() { return this.pode && !!this.D.u && !!this.D.rt; },
  // ---------- guardado no aparelho ----------
  abreD() { let o = null; try { o = JSON.parse(localStorage.getItem(this.K)); } catch (e) { } const D = o && typeof o === 'object' && !Array.isArray(o) ? o : {}; for (const k of ['F', 'X', 'Z', 'so']) if (!D[k] || typeof D[k] !== 'object') D[k] = {}; this.D = D; },
  grava() { try { localStorage.setItem(this.K, JSON.stringify(this.D)); } catch (e) { } },
  sorte(n, ab) { const a = new Uint8Array(n * 4), o = []; crypto.getRandomValues(a); const lim = 256 - 256 % ab.length; for (const v of a) if (v < lim && o.length < n) o.push(ab[v % ab.length]); return o.length < n ? this.sorte(n, ab) : o.join(''); },
  novoId() { return this.sorte(10, 'abcdefghijklmnopqrstuvwxyz0123456789'); }, boa: c => typeof c === 'string' && /^[a-z0-9]{10}$/.test(c),
  dev() { Duo.pid(); return String(Cloud.dev); },
  aparelho() { const a = navigator.userAgent; return TV.eh || TV.app || /Tizen|SMART-TV|Web0S/i.test(a) ? 'Televisão' : /iPhone|iPod/.test(a) ? 'iPhone' : /iPad/.test(a) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) ? 'iPad' : /Android/.test(a) ? /Mobile/.test(a) ? 'Celular' : 'Tablet' : 'Computador'; },
  em(n) { return n === 'Televisão' ? 'na televisão' : n ? 'no ' + (/^iP/.test(n) ? n : n.toLowerCase()) : 'em outro aparelho'; },
  // ---------- conversa com a internet ----------
  async fala(url, o) { const a = new AbortController(), t = setTimeout(() => a.abort(), 12000); try { const r = await fetch(url, Object.assign({ cache: 'no-store', signal: a.signal }, o)); return { st: r.status, j: await r.json().catch(() => null) }; } finally { clearTimeout(t); } },
  quem(nome, corpo) { return this.fala(this.ID + nome + '?key=' + AOVIVO.chave, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) }); },
  // a entrada vale uma hora e se renova sozinha. Se o Google disser que ela acabou, a pessoa entra de novo e tudo continua de onde estava
  async renova(rt) { const r = await this.fala('https://securetoken.googleapis.com/v1/token?key=' + AOVIVO.chave, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(rt) }); if (r.st === 200 && r.j && r.j.id_token) return r.j; if (r.st === 400 || r.st === 403) throw new Error('fim'); throw new Error('rede ' + r.st); },
  async token() {
    if (this.tk && Date.now() < this.ate) return this.tk; const rt = this.D.rt; let j; try { j = await this.renova(rt); } catch (e) { if (e.message === 'fim' && this.D.rt === rt) this.acabou(); throw e; }
    if (this.D.rt !== rt) throw new Error('trocou'); this.poeTk(j.id_token, j.expires_in); if (j.refresh_token && j.refresh_token !== rt) { this.D.rt = j.refresh_token; this.grava(); } return this.tk;
  },
  poeTk(t, s) { this.tk = t; this.ate = Date.now() + (Math.max(60, +s || 3600) - 600) * 1000; }, // dez minutos de folga: ao fechar o jogo, a última gravação sai na hora
  // gravar vai como POST simples: o navegador não precisa pedir licença antes, e a gravação sai mesmo com o jogo fechando
  banco(m, p, v, t, vivo) { const u = AOVIVO.banco + '/' + p + '.json?auth=' + (t || this.tk) + (m === 'GET' ? '' : '&print=silent&x-http-method-override=' + m), b = v === undefined ? '' : JSON.stringify(v); return this.fala(u, m === 'GET' ? {} : { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: b, keepalive: !!vivo && b.length < 60000 }).then(r => r.st === 204 ? { st: 200, j: null } : r); },
  // ---------- as fazendas deste aparelho ----------
  // k: 'eu' a de sempre, 'd:chave' as que são a dois, 'g:número' as guardadas
  // so: no meio do jogo, só a que está aberta, para não pesar
  locais(so) { const L = [], p = (k, o, tp) => { if (o && o.made) L.push({ k, o, tp }); }; if (so) { const a = Cofre.KS === SAVE_KEY; p(a ? 'eu' : 'd:' + Cofre.KS, readLocal(Cofre.KS), a ? '' : 'duo'); return L; } p('eu', readLocal(SAVE_KEY), ''); for (const [k, o] of Duo.vagas()) p('d:' + k, o, 'duo'); Raiz.lista().forEach((q, i) => p('g:' + i, q.o, '')); return L; },
  viva(k) { return S.made && !Visita.on && !Duo.socio() && Cofre.KS === (k === 'eu' ? SAVE_KEY : k.slice(0, 2) === 'd:' ? k.slice(2) : ''); },
  // cada fazenda com o seu número. Duas com o mesmo número (uma cópia trazida de volta, por exemplo) viram duas fazendas
  ids(so) {
    const L = this.locais(so), tem = {}; let R = null; for (const q of L) {
      const v = this.viva(q.k); let id = v && this.boa(S.fz) ? S.fz : q.o.fz; if (!this.boa(id) || tem[id]) id = this.novoId(); tem[id] = 1; if (v) S.fz = id; if (q.o.fz === id) continue; q.o.fz = id;
      if (q.k[0] === 'g') { R = R || Raiz.lista(); const g = R[+q.k.slice(2)]; if (g) g.o.fz = id; } else try { localStorage.setItem(q.k === 'eu' ? SAVE_KEY : q.k.slice(2), JSON.stringify(q.o)); } catch (e) { }
    }
    if (R) Raiz.grava(R); return L;
  },
  acha(id) { return this.locais().find(q => q.o.fz === id) || null; },
  resumo(o, tp) { return JSON.stringify({ nm: String(o.farm || '').slice(0, 22), d: +o.day || 1, lv: +o.lv || 1, c: Math.round(+o.cash) || 0, h: clamp(+o.house || 0, 0, 3), v: NOTAS[0].v, dv: this.dev(), dn: this.aparelho(), tp: tp || '' }); },
  le(m) { let i = null; try { i = JSON.parse(m && m.i); } catch (e) { } i = i && typeof i === 'object' ? i : {}; const t = v => String(v === undefined || v === null ? '' : v).replace(/[<>&"]/g, '').slice(0, 24), n = v => Number.isFinite(+v) ? +v : 0; return { nm: t(i.nm), d: n(i.d), lv: n(i.lv), c: n(i.c), h: clamp(n(i.h), 0, 3), v: t(i.v), dv: t(i.dv), dn: t(i.dn), tp: i.tp === 'duo' ? 'duo' : '', n: n(m && m.n), t: n(m && m.t), x: n(m && m.x), fim: !!m && m.i === '{}' }; },
  maior(a, b) { const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number); for (let i = 0; i < 3; i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d > 0; } return false; },
  // o resumo da conta, do jeito que estava na última vez que houve internet
  nuvem() { const o = {}; if (this.on && this.D.L) for (const id in this.D.L) if (this.boa(id)) o[id] = this.le(this.D.L[id]); return o; },
  // ---------- levar e trazer ----------
  // na fazenda de outra pessoa nada daqui muda, e só a janela da vez conversa com a conta
  longe() { return !!Visita.on || Duo.socio() || (mode !== 'title' && S.made && !Cofre.minha()); },
  passa(f) { if (!this.on || this.longe()) return Promise.resolve(false); if (this.vendo) { if (f) this.mais = 1; return this.vendo; } this.vendo = this.passa1(f).then(() => { this.er = 0; return true; }, e => { this.er = this.on ? 1 : 0; if (!/fim|trocou|saiu/.test(e.message)) console.warn('conta', e.message); return false; }).then(r => { this.vendo = null; this.mostra(); if (r) Elo.passa((this.D.L || {})[Elo.ID] || null); if (this.mais) { this.mais = 0; return this.passa(1); } return r; }); this.mostra(); return this.vendo; },
  async passa1(f) {
    const D = this.D, u = D.u, t0 = Date.now(); await this.token(); const r = await this.banco('GET', `contas/${u}/l`); if (this.D !== D || D.u !== u) throw new Error('trocou'); if (r.st === 401 || r.st === 403) { if (!D.g && r.j && /denied/i.test(r.j.error)) this.tirado(); throw new Error('saiu'); } if (r.st !== 200) throw new Error('rede ' + r.st);
    if (!r.j && Object.keys(D.F).length) { this.ate = 0; await this.token(); } /* sumiu tudo: a conta ainda existe? Se foi apagada em outro aparelho, para aqui */ const N = r.j && typeof r.j === 'object' ? r.j : {}; this.denovo = 0; for (const id of Object.keys(D.X)) await this.avisaX(id, N); for (const id of Object.keys(D.Z)) await this.avisaZ(id, N);
    if (mode !== 'title' && S.made && (f || this.toque > ((D.F[S.fz] || {}).q || 0))) saveLocal(); let mud = 0; for (const p of this.ids(!f && mode !== 'title')) { const id = p.o.fz, q = mud ? this.acha(id) : p; if (q && !D.so[id] && this.perg !== id && await this.uma(q, N, f)) mud = 1; }
    for (const id in N) if (N[id].x && N[id].i !== '{}' && N[id].x < Date.now() - Lixo.DIAS * 864e5 && !this.acha(id)) await this.avisaZ(id, N); // passou o prazo: a excluída sai de vez
    D.L = N; this.ruim = this.denovo && this.tent ? 1 : 0; if (!this.denovo) D.lt = Date.now(); this.lt = t0; this.grava(); if (this.denovo && !this.tent) { this.tent = 1; this.mais = 1; } else this.tent = 0;
  },
  // uma fazenda: o que mudou aqui sobe, o que mudou lá desce, e quando mudou nos dois a pessoa escolhe. Devolve 1 se mexeu em alguma coisa
  async uma(q, N, f) {
    const id = q.o.fz, D = this.D, m = N[id], r = D.F[id], ts = +q.o.ts || 0, i = this.le(m), v = this.viva(q.k); if (!m) { await this.sobe(q, N); return 1; }
    if (this.maior(i.v, NOTAS[0].v)) { this.velho(); return 0; }
    if (m.x) { // excluída em outro aparelho. Quem jogou depois disso traz a fazenda de volta. Aberta e parada, primeiro volta ao menu
      const jogo = v && mode !== 'title'; if (jogo ? this.toque > +m.x : ts > +m.x) { await this.sobe(q, N); return 1; } const tira = () => { const z = this.acha(id); if (!z || !Lixo.poe(z.o, z.tp, this.fotos(z))) return; Lixo.tiraDaqui(z.k); delete D.F[id]; this.grava(); if (v) toast(`${z.o.farm} foi excluída em outro aparelho. Ela está em Excluídas.`); };
      if (!jogo) tira(); else { if (Vivo.on) return 0; this.perg = id; this.naHora(async () => { Porta.menu(); for (let i = 0; i < 60 && mode !== 'title'; i++) await new Promise(r => setTimeout(r, 100)); this.perg = ''; Cloud.conflict = false; if (mode === 'title') { tira(); titleInfo(); } }); } return 1;
    }
    if (!r || r.n !== m.n) { if ((i.dv === this.dev() && +m.t <= ts) || +m.t === ts) D.F[id] = { n: m.n, t: +m.t || 0, q: Date.now() }; else { await this.outra(q, m, i, N, r); return 1; } }
    if (ts > D.F[id].t && (f || !v || mode === 'title' || this.toque > (D.F[id].q || 0) || Date.now() - (D.F[id].q || 0) > 6e5)) { await this.sobe(q, N); return 1; } return 0;
  },
  async sobe(q, N) {
    const id = q.o.fz, m = N[id], n = (m ? +m.n || 0 : 0) + 1, t = +q.o.ts || Date.now(), i = this.resumo(q.o, q.tp), r = await this.banco('PATCH', 'contas/' + this.D.u, { ['l/' + id]: { n, t, i }, ['f/' + id]: JSON.stringify(q.o) });
    if (r.st === 200) { this.D.F[id] = { n, t, q: Date.now() }; delete this.D.X[id]; delete this.D.Z[id]; N[id] = { n, t, i }; this.grava(); } else if (r.st === 401 || r.st === 400) this.denovo = 1; else throw new Error('rede ' + r.st); // outro aparelho gravou neste instante: confere tudo de novo
  },
  // a fazenda andou em outro aparelho
  async outra(q, m, i, N, r) {
    const id = q.o.fz, v = this.viva(q.k), ts = +q.o.ts || 0, igual = !!r && ts <= r.t; if (!v) { // não está aberta: fica a mais nova, e a outra vira uma cópia
      if (igual || +m.t >= ts) { const o = await this.desce(id); if (!igual) Cofre.solta(q.o); this.poeEm(q, this.ajeita(o, m, null)); this.D.F[id] = { n: m.n, t: +m.t, q: Date.now() }; } else { try { Cofre.solta(await this.desce(id)); } catch (e) { if (/^rede/.test(e.message)) throw e; } this.D.F[id] = { n: m.n, t: 0 }; await this.sobe(q, N); } return;
    }
    if (Vivo.on) return; /* com alguém junto na fazenda, ela não troca: resolve quando a porteira fechar */ // acabou de entrar, ou de voltar para a tela, com a fazenda ainda como estava na última conferência
    const cedo = !!r && (((r.q || 0) < this.ent && Date.now() - this.ent < 40000 && (S.loadTs || 0) <= r.t) || (Date.now() - this.volt < 15000 && this.toque <= this.volt && this.tsv <= r.t));
    if (igual || cedo) { const o = await this.desce(id); this.perg = id; this.naHora(() => { this.perg = ''; this.entra(q, o, m); }); return; }
    if (r && mode !== 'title' && this.toque <= (r.q || 0)) { this.pausa(q, m, i); return; } this.escolhe(q, m, i);
  },
  async desce(id) { const r = await this.banco('GET', `contas/${this.D.u}/f/${id}`); if (r.st !== 200) throw new Error('rede ' + r.st); let o = null; try { o = Copia.serve(JSON.parse(r.j)); } catch (e) { } if (!o) throw new Error('fazenda incompleta'); o.fz = id; return o; },
  // som, tela e tamanho das letras são de cada aparelho
  ajeita(o, m, set) { if (m) o.ts = +m.t || Date.now(); delete o.px; delete o.pz; if (set) o.set = JSON.parse(JSON.stringify(set)); else if (o.set) for (const k of ['q', 'full', 'tam', 'letra', 'vq']) delete o.set[k]; return o; },
  poeEm(q, o) { if (q.k[0] === 'g') { const L = Raiz.lista(), x = L.findIndex(g => g.o.fz === o.fz); if (x >= 0) { L[x].o = o; Raiz.grava(L); } } else try { localStorage.setItem(q.k === 'eu' ? SAVE_KEY : q.k.slice(2), JSON.stringify(o)); } catch (e) { } },
  fotos(q) { const e = {}; if (q.k[0] === 'g') { const g = Raiz.lista()[+q.k.slice(2)] || {}; if (g.fotos) e.fotos = g.fotos; if (g.videos) e.videos = g.videos; } else if (q.k === 'eu') for (const k of ['fotos', 'videos']) try { const v = localStorage.getItem('vale-' + k); if (v) e[k] = v; } catch (x) { } return e; },
  // a que veio de lá entra no lugar da que está aberta
  entra(q, o, m, qt) {
    if (!this.viva(q.k) || S.fz !== o.fz) return; const T = mode === 'title', de = this.le(m).dn, eu = S.ts; o = this.ajeita(o, m, S.set); if (Phone.on) Phone.close(true); try { localStorage.setItem(Cofre.KS, JSON.stringify(o)); } catch (e) { } Cloud.conflict = false; Cofre.marca(); const g = Cofre.abre(o); this.D.F[o.fz] = { n: m.n, t: o.ts, q: Date.now() }; this.grava(); if (T) { titleInfo(); if (!g) Cofre.socorre(); return; }
    if (g) { const a = awayGains((Date.now() - o.ts) / 1000); if (a && a.tot > 0) note({ app: 'banco', t: 'Enquanto a fazenda descansava', x: `A banca vendeu ${rs(a.tot)}.` }); } stepCam(0, true); if (!qt && Math.abs((eu || 0) - o.ts) > 5000) toast('Continuando de onde você parou ' + this.em(de) + '.');
  },
  // espera a cena, a carta ou o celular fechar. Enquanto isso, nada é salvo por cima
  folga: () => mode === 'title' ? !sheetOn : mode === 'play' && !sheetOn && !Volta.on && !Avo.on && !Cap.on && !Salao.on && !Oficio.on && !Gesto.on && !Lenha.J && !Pesca.st && !Feira.on && !Manha.on,
  naHora(f) { const id = this.perg, g = () => { if (this.perg !== id) return; if (this.folga()) f(); else setTimeout(g, 900); }; if (mode !== 'title') Cloud.conflict = true; g(); },
  // este aparelho ficou aberto, sem ninguém, enquanto a pessoa jogava em outro
  pausa(q, m, i) {
    this.perg = q.o.fz; this.naHora(() => sheet(`<div class="day unb jan"><h2>A fazenda está aberta ${this.em(i.dn)}</h2><p>Para nada se perder, ela anda em um aparelho por vez. Quando quiser, continue por aqui, do ponto mais novo.</p><button class="btn go" data-s="ok">Jogar aqui</button></div>`, { lock: true, f: async k => {
      if (k !== 'ok') return; this.troca('Um momento', 'Buscando a fazenda.'); try { await this.token(); const l = await this.banco('GET', `contas/${this.D.u}/l/${q.o.fz}`), o = await this.desce(q.o.fz); closeSheet(); this.perg = ''; this.entra(q, o, l.j || m, 1); this.toque = Date.now(); } catch (e) { closeSheet(); this.perg = ''; this.pausa(q, m, i); toast('Sem internet agora. Tente de novo daqui a pouco.'); }
    } }));
  },
  escolhe(q, m, i) {
    this.perg = q.o.fz; this.naHora(() => { const c = mode === 'title' ? q.o : S; sheet(`<div class="day unb vvi"><h2>Você jogou em outro aparelho</h2><p>${esc(c.farm)} andou nos dois lugares. Com qual você quer ficar? A outra vai para Cópias, por garantia.</p><div class="vvi1">${this.opc('la', img('m:casa' + i.h), 'A que está ' + this.em(i.dn), `Dia ${i.d} · nível ${i.lv} · ${rs(i.c)}${this.hora(+m.t)}`)}${this.opc('ca', img('m:casa' + clamp(+c.house || 0, 0, 3)), 'A deste aparelho', `Dia ${+c.day} · nível ${+c.lv} · ${rs(Math.round(+c.cash))}${this.hora(+q.o.ts)}`)}</div></div>`, { lock: true, f: async k => {
      if (k !== 'la' && k !== 'ca') return; this.troca('Um momento', 'Guardando as duas.'); try {
        await this.token(); const l = (await this.banco('GET', `contas/${this.D.u}/l/${q.o.fz}`)).j || m, o = await this.desce(q.o.fz); closeSheet(); const a = this.acha(q.o.fz), eu = mode === 'title' ? a && a.o : pack(); if (k === 'la') { if (eu) Cofre.solta(eu); this.perg = ''; this.entra(q, o, l, 1); toast('Pronto. A outra está em Cópias.'); } else { Cofre.solta(o); this.D.F[q.o.fz] = { n: l.n, t: 0 }; this.grava(); this.perg = ''; Cloud.conflict = false; if (mode !== 'title') saveLocal(); this.passa(1); toast('Pronto. A outra está em Cópias.'); }
      } catch (e) { closeSheet(); this.perg = ''; toast('Sem internet agora. Tente de novo daqui a pouco.'); this.escolhe(q, m, i); }
    } }); });
  },
  hora(t) { if (!(t > 0)) return ''; const d = new Date(t), q = Porta.quando(t).replace(/^jogada /, ''); return q ? ` · ${q}, ${String(d.getHours()).padStart(2, '0')}h${String(d.getMinutes()).padStart(2, '0')}` : ''; },
  // a fazenda já passou por uma versão mais nova do jogo: abrir aqui poderia estragar
  velho() { if (this.vv) return; this.vv = 1; const id = this.perg = 'versao'; const g = () => { if (this.folga()) { if (this.perg === id) this.perg = ''; sheet(`<div class="day unb"><h2>O jogo tem uma versão nova</h2><p>Uma das suas fazendas já foi aberta na versão nova, em outro aparelho. Atualize este aqui para ela continuar igual nos dois.</p><div class="two"><button class="btn" data-s="x">Agora não</button><button class="btn go" data-s="ok">Atualizar</button></div></div>`, { f: () => { if (mode !== 'title') saveLocal(); location.reload(); } }); } else setTimeout(g, 900); }; g(); },
  // ---------- excluir ----------
  // o aviso fica na fila até haver internet
  excluiu(id) { if (!this.boa(id) || !this.on || this.D.so[id]) return; this.D.X[id] = Date.now(); delete this.D.F[id]; this.grava(); this.passa(1); },
  apagou(id) { if (!this.boa(id) || !this.on) return; this.D.Z[id] = 1; delete this.D.X[id]; delete this.D.F[id]; this.grava(); this.passa(1); },
  voltou(id) { if (!this.boa(id)) return; delete this.D.X[id]; delete this.D.Z[id]; this.grava(); this.passa(1); },
  async avisaX(id, N) { const m = N[id], x = this.D.X[id]; if (!m || m.x) { delete this.D.X[id]; return; } if (+m.t > x) { delete this.D.X[id]; return; } const v = { n: (+m.n || 0) + 1, t: +m.t || 0, x, i: m.i || '{"nm":""}' }, r = await this.banco('PATCH', 'contas/' + this.D.u, { ['l/' + id]: v }); if (r.st === 200) { N[id] = v; delete this.D.X[id]; this.grava(); } else if (r.st === 401 || r.st === 400) this.denovo = 1; else throw new Error('rede ' + r.st); },
  async avisaZ(id, N) { const m = N[id]; if (!m || m.i === '{}') { delete this.D.Z[id]; return; } const v = { n: (+m.n || 0) + 1, t: +m.t || 0, x: m.x || Date.now(), i: '{}' }, r = await this.banco('PATCH', 'contas/' + this.D.u, { ['l/' + id]: v, ['f/' + id]: null }); if (r.st === 200) { N[id] = v; delete this.D.Z[id]; delete this.D.F[id]; this.grava(); } else if (r.st === 401 || r.st === 400) this.denovo = 1; else throw new Error('rede ' + r.st); },
  // ---------- abrir aqui uma fazenda que só está na conta ----------
  async traz(id) {
    const m = (this.D.L || {})[id], i = this.le(m); if (!m) return; if (this.maior(i.v, NOTAS[0].v)) { this.vv = 0; this.velho(); return; } this.troca('Um momento', `Buscando ${esc(i.nm)}.`); let o; try { await this.token(); o = await this.desce(id); } catch (e) { closeSheet(); Snd.play('erro'); toast(/^rede|abort|fetch|network/i.test(e.message) ? 'Sem internet agora. Tente de novo daqui a pouco.' : 'Não consegui abrir essa fazenda. Ela continua guardada na conta.'); return; }
    closeSheet(); if (this.acha(id)) { toast('Esta fazenda já está neste aparelho.'); return; } o = this.ajeita(o, m, S.made ? S.set : null);
    if (i.tp === 'duo') { const k = Duo.VAGAS.find(k => !(readLocal(k) || {}).made); if (!k) { toast('Já são três fazendas a dois neste aparelho. Exclua uma para abrir esta.'); return; } try { localStorage.setItem(k, JSON.stringify(o)); } catch (e) { toast('Falta espaço neste aparelho.'); return; } this.D.F[id] = { n: m.n, t: o.ts, q: Date.now() }; this.grava(); Duo.troca(k, () => toast(`Você está em ${S.farm}.`)); return; }
    const L = Raiz.lista(); while (L.length >= RMAX) { let x = -1; for (let j = L.length - 1; j >= 0 && x < 0; j--) if (this.salva(L[j].o)) x = j; if (x < 0) break; L.splice(x, 1); } /* a que já está na conta pode sair daqui para dar lugar */ L.unshift({ o }); if (!Raiz.grava(L)) { Raiz.grava(L.slice(1)); Snd.play('erro'); toast('Falta espaço neste aparelho.'); return; } this.D.F[id] = { n: m.n, t: o.ts, q: Date.now() }; this.grava(); Raiz.volta(0); this.passa(1);
  },
  salva(o) { const r = this.D.F[o.fz], m = (this.D.L || {})[o.fz]; return this.on && !!r && !!m && !m.x && r.n === m.n && (+o.ts || 0) <= r.t; },
  // ---------- entrar ----------
  pagina: () => location.origin + location.pathname.replace(/index\.html$/, ''),
  google() {
    if (navigator.onLine === false) { toast('Sem internet agora. Tente de novo daqui a pouco.'); return; } if (S.made && mode !== 'title') saveLocal(); const ida = { s: this.novoId() + this.novoId(), n: this.novoId() + this.novoId(), t: Date.now() }; this.D.ida = ida; this.grava(); this.troca('Um momento', 'Abrindo a página do Google.');
    const q = new URLSearchParams({ client_id: AOVIVO.cliente, redirect_uri: this.pagina(), response_type: 'id_token', scope: 'openid email profile', state: ida.s, nonce: ida.n, prompt: 'select_account', hl: 'pt-BR' }); location.assign('https://accounts.google.com/o/oauth2/v2/auth?' + q);
  },
  dentro(t) { try { const p = String(t).split('.')[1].replace(/-/g, '+').replace(/_/g, '/'); return JSON.parse(decodeURIComponent(Array.from(atob(p), c => '%' + c.charCodeAt(0).toString(16).padStart(2, '0')).join(''))); } catch (e) { return null; } },
  async chegou(v) {
    const ida = this.D.ida; delete this.D.ida; this.grava(); if (v.error) { if (v.error === 'access_denied') toast('Tudo bem. Nada mudou.'); else this.naoDeu(); return; } const c = this.dentro(v.id_token); if (!ida || v.state !== ida.s || Date.now() - ida.t > 18e5 || !c || c.nonce !== ida.n || c.aud !== AOVIVO.cliente) { this.naoDeu('O caminho de volta do Google se perdeu.'); return; }
    this.troca('Entrando na sua conta', 'Só um instante.'); try {
      const r = await this.quem('signInWithIdp', { postBody: new URLSearchParams({ id_token: v.id_token, providerId: 'google.com' }).toString(), requestUri: 'http://localhost', returnSecureToken: true, returnIdpCredential: false }), j = r.j || {}; if (r.st !== 200 || !j.localId || !j.refreshToken) throw new Error('google ' + r.st + ' ' + ((j.error || {}).message || ''));
      this.nova({ u: j.localId, eu: j.localId, rt: j.refreshToken, g: 1, nm: this.nome(j.firstName || j.displayName || c.given_name || c.name), em: String(j.email || '').slice(0, 80) }); this.poeTk(j.idToken, j.expiresIn);
    } catch (e) { console.warn('entrar', e.message); this.naoDeu(/^google/.test(e.message) ? '' : 'A internet falhou no meio do caminho.'); return; } await this.entrou();
  },
  nome: t => String(t || '').replace(/[<>"&]/g, '').trim().split(/\s+/)[0].slice(0, 14) || 'Você',
  nova(q) { const a = this.D, mesma = a.u === q.u; if (a.u && !mesma) Elo.saiu((a.am || {}).veio); this.tk = ''; this.ate = 0; this.D = Object.assign({ F: mesma ? a.F : {}, X: mesma ? a.X : {}, Z: mesma ? a.Z : {}, so: mesma ? a.so : {}, am: mesma ? a.am : undefined, L: mesma ? a.L : undefined }, q); this.vv = 0; this.grava(); },
  naoDeu(p) { this.troca(); sheet(`<div class="day unb"><h2>Não deu para entrar</h2><p>${p || 'O Google não confirmou a entrada.'} Suas fazendas continuam aqui, do mesmo jeito.</p><div class="two"><button class="btn" data-s="x">Agora não</button><button class="btn go" data-s="ok">Tentar de novo</button></div></div>`, { f: () => { closeSheet(); this.tela(); } }); },
  // sem texto, só fecha a que estiver aberta
  troca(h, p) { if (sheetOn) closeSheet(); if (h) sheet(`<div class="day unb vvw"><div class="vvd"><i></i><i></i><i></i></div><h2>${h}</h2><p>${p}</p></div>`, { lock: true, f: () => { } }); },
  // acabou de entrar: a fazenda daqui sobe, e as da conta aparecem
  async entrou() {
    let N; try { await this.token(); const r = await this.banco('GET', `contas/${this.D.u}/l`); if (r.st !== 200) throw new Error('rede ' + r.st); N = r.j && typeof r.j === 'object' ? r.j : {}; } catch (e) { this.troca(); this.mostra(); sheet(`<div class="day unb"><h2>Você entrou, ${esc(this.D.nm)}</h2><p>A internet falhou na hora de olhar as suas fazendas. O jogo tenta de novo sozinho.</p><button class="btn go" data-s="x">Entendi</button></div>`); return; }
    this.D.L = N; this.grava(); const L = this.ids(), novas = L.filter(q => !N[q.o.fz] && !this.D.so[q.o.fz]), la = Object.keys(N).filter(id => !N[id].x && !L.some(q => q.o.fz === id)); this.troca();
    if (novas.length && la.length) { const n = novas.map(q => esc(q.o.farm)), t = n.length > 1 ? n.slice(0, -1).join(', ') + ' e ' + n[n.length - 1] : n[0]; sheet(`<div class="day unb"><h2>${n.length > 1 ? 'Estas fazendas são suas?' : 'Esta fazenda é sua?'}</h2><p><b>${t}</b> ${n.length > 1 ? 'estão' : 'está'} neste aparelho. Guarde na conta para abrir em qualquer lugar. Se for de outra pessoa, deixe só aqui.</p><div class="two"><button class="btn" data-s="n" data-v>Deixar só aqui</button><button class="btn go" data-s="ok">Guardar na conta</button></div></div>`, { lock: true, f: k => { closeSheet(); if (k === 'n') for (const q of novas) this.D.so[q.o.fz] = 1; this.grava(); this.fecho(la, k === 'n' && `<b>${t}</b> ${n.length > 1 ? 'ficam' : 'fica'} só neste aparelho. Mudou de ideia? É só tocar no seu nome, no menu inicial.`); } }); } else await this.fecho(la);
  },
  async fecho(la, so) {
    this.troca('Um momento', 'Juntando as suas fazendas.'); const ok = await this.passa(1); this.troca(); const T = mode === 'title', n = Object.values(this.nuvem()).filter(i => !i.x).length; if (T) titleInfo(); if (!S.made && la.length === 1 && ok && !Avo.salvo()) { this.traz(la[0]); return; } if (!S.made && la.length && T) { Porta.fazendas(); return; }
    sheet(`<div class="day unb ctg"><img class="ptl" alt="" src="icones/terrinha-192.png"><h2>Pronto, ${esc(this.D.nm)}!</h2><p>${!ok ? 'A internet falhou no meio do caminho. O jogo tenta de novo sozinho.' : so ? so : n ? `${n > 1 ? n + ' fazendas estão' : 'Sua fazenda está'} na sua conta. ${this.D.g ? 'Em outro aparelho, é só entrar com o mesmo Google.' : 'O que você jogar aqui aparece também nos outros aparelhos.'}` : 'A sua primeira fazenda vai para a conta assim que você começar.'}</p>${T && la.length ? '<div class="two"><button class="btn" data-s="f">Ver as fazendas</button><button class="btn go" data-s="x">Continuar</button></div>' : '<button class="btn go" data-s="x">Continuar</button>'}</div>`, { f: () => { closeSheet(); Porta.fazendas(); } });
  },
  // ---------- por código ----------
  // quem já entrou digita o código que aparece aqui: serve para a televisão e para o aplicativo do iPhone, onde a página do Google não abre bem
  async codigo() {
    this.troca('Um momento', 'Preparando o código.'); const D = this.D; let t; try {
      if (D.pr) { try { const j = await this.renova(D.pr); t = j.id_token; D.pr = j.refresh_token || D.pr; } catch (e) { if (e.message !== 'fim') throw e; D.pr = ''; } } if (!D.pr) { const r = await this.quem('signUp', { returnSecureToken: true }); if (r.st !== 200 || !r.j || !r.j.idToken) throw new Error('rede ' + r.st); D.pu = r.j.localId; D.pr = r.j.refreshToken; t = r.j.idToken; } this.grava();
      let c = '', r; for (let i = 0; i < 4; i++) { c = this.sorte(6, this.AB); r = await this.banco('PUT', 'liga/' + c, { u: D.pu, t: { '.sv': 'timestamp' }, n: this.aparelho() }, t); if (r.st === 200) break; } if (r.st !== 200) throw new Error('rede ' + r.st); this.cod = c;
      this.troca(); sheet(`<div class="day unb vvw ctk"><h2>Digite este código</h2><b class="ctc" aria-label="${c.split('').join(' ')}">${c.slice(0, 3)}<i></i>${c.slice(3)}</b><p>No aparelho em que você já entrou com o Google: menu inicial, o seu nome, <b>Ligar outro aparelho</b>.</p><div class="vvd"><i></i><i></i><i></i></div><button class="btn" data-s="n" data-v>Cancelar</button></div>`, { lock: true, f: () => { this.cod = ''; closeSheet(); this.banco('DELETE', 'liga/' + c, undefined, t).catch(() => { }); } }); this.espera(c, t, Date.now() + 9.5 * 6e4);
    } catch (e) { this.troca(); toast('Sem internet agora. Tente de novo daqui a pouco.'); }
  },
  async espera(c, t, ate) {
    while (this.cod === c) {
      await new Promise(r => setTimeout(r, 3000)); if (this.cod !== c) return; if (Date.now() > ate) { this.cod = ''; closeSheet(); this.banco('DELETE', 'liga/' + c, undefined, t).catch(() => { }); sheet('<div class="day unb"><h2>O código venceu</h2><p>Ele vale por dez minutos. Peça outro quando quiser.</p><div class="two"><button class="btn" data-s="x">Agora não</button><button class="btn go" data-s="ok">Outro código</button></div></div>', { f: () => { closeSheet(); this.codigo(); } }); return; }
      if (document.hidden) continue; let r; try { r = await this.banco('GET', `liga/${c}/ok`, undefined, t); } catch (e) { continue; } const k = r.st === 200 && r.j; if (!k || !/^[\w-]{4,128}$/.test(k.a) || this.cod !== c) continue; this.cod = ''; const nm = this.nome(k.n); this.troca();
      sheet(`<div class="day unb"><h2>Ligar à conta de ${esc(nm)}?</h2><p>As fazendas dessa conta abrem neste aparelho, e as que você começar aqui vão para ela.</p><div class="two"><button class="btn" data-s="n" data-v>Não</button><button class="btn go" data-s="ok">Ligar</button></div></div>`, { lock: true, f: async q => {
        closeSheet(); this.banco('DELETE', 'liga/' + c, undefined, t).catch(() => { }); if (q !== 'ok') { this.banco('DELETE', `contas/${k.a}/ap/${this.D.pu}`, undefined, t).catch(() => { }); return; } const { pu, pr } = this.D; this.nova({ u: k.a, eu: pu, rt: pr, g: 0, nm, em: '' }); this.poeTk(t, 3000); this.troca('Entrando na conta', 'Só um instante.'); await this.entrou();
      } }); return;
    }
  },
  // do outro lado: quem já está na conta digita o código e confirma
  liga() {
    askName('Código do outro aparelho', '', async v => {
      const c = String(v).toUpperCase().replace(/[^A-Z0-9]/g, ''); if (!c) { this.tela(); return; } const mal = p => { this.troca(); sheet(`<div class="day unb"><h2>Não achei este código</h2><p>${p}</p><div class="two"><button class="btn" data-s="x">Agora não</button><button class="btn go" data-s="ok">Digitar de novo</button></div></div>`, { f: () => { closeSheet(); this.liga(); } }); }; if (!/^[A-HJKMNP-Z2-9]{6}$/.test(c)) { mal('São seis letras e números, como aparecem na outra tela.'); return; }
      this.troca('Um momento', 'Procurando o aparelho.'); try {
        await this.token(); const r = await this.banco('GET', 'liga/' + c), q = r.j; if (r.st !== 200) throw new Error('rede ' + r.st); if (!q || !q.u || q.ok || Date.now() - q.t > 72e4) { mal('Confira as letras. Se passou de dez minutos, peça outro código no outro aparelho.'); return; } const nm = String(q.n || 'Aparelho').slice(0, 24); this.troca();
        sheet(`<div class="day unb"><h2>Ligar ${esc(nm === 'Televisão' ? 'a televisão' : 'o ' + (/^iP/.test(nm) ? nm : nm.toLowerCase()))} à sua conta?</h2><p>Ligue só se o código <b>${c}</b> está aparecendo em um aparelho seu. Quem estiver nele abre e muda todas as suas fazendas.</p><div class="two"><button class="btn" data-s="n" data-v>Não</button><button class="btn go" data-s="ok">Ligar</button></div></div>`, { lock: true, f: async k => {
          closeSheet(); if (k !== 'ok') return; this.troca('Um momento', 'Ligando o aparelho.'); try { const a = await this.banco('PUT', `contas/${this.D.u}/ap/${q.u}`, { n: nm, t: { '.sv': 'timestamp' } }); if (a.st !== 200) throw new Error('rede ' + a.st); const b = await this.banco('PUT', `liga/${c}/ok`, { a: this.D.u, n: this.D.nm }); if (b.st !== 200) throw new Error('rede ' + b.st); this.troca(); Snd.play('nivel'); toast('Pronto. Agora confirme no outro aparelho.'); } catch (e) { this.troca(); toast('Não deu para ligar agora. Tente de novo.'); }
        } });
      } catch (e) { this.troca(); toast('Sem internet agora. Tente de novo daqui a pouco.'); }
    }, 8);
  },
  async aparelhos() {
    this.troca('Um momento', 'Olhando os aparelhos.'); let A; try { await this.token(); const r = await this.banco('GET', `contas/${this.D.u}/ap`); if (r.st !== 200) throw new Error('rede ' + r.st); A = r.j || {}; } catch (e) { this.troca(); toast('Sem internet agora. Tente de novo daqui a pouco.'); return; } this.troca(); const L = Object.keys(A).sort((a, b) => A[b].t - A[a].t);
    sheet(`<div class="day unb vvi ctd"><h2>Aparelhos ligados</h2><p>${L.length ? 'Entraram com um código. Ao tirar um, ele deixa de receber e de mudar as fazendas da conta.' : 'Nenhum aparelho entrou com código ainda.'}</p>${L.length ? `<div class="ctl">${L.map((u, i) => `<div class="pta"><b>${esc(String(A[u].n))}${u === this.D.eu ? ' (este)' : ''}</b><span>${esc(Porta.quando(+A[u].t).replace('jogada', 'desde') || '')}</span><button class="btn sm" data-s="${i}">Tirar</button></div>`).join('')}</div>` : ''}<button class="btn" data-s="v" data-v>Voltar</button></div>`, { c: 'med', f: async k => { closeSheet(); if (k === 'v') { this.tela(); return; } const u = L[+k]; if (!u) return; if (u === this.D.eu) { this.sair(); return; } try { await this.token(); await this.banco('DELETE', `contas/${this.D.u}/ap/${u}`); toast('Pronto. Aquele aparelho saiu da conta.'); } catch (e) { toast('Sem internet agora. Tente de novo daqui a pouco.'); } this.aparelhos(); } });
  },
  // ---------- sair ----------
  sair() {
    sheet(`<div class="day unb vvi poj"><h2>Sair da conta?</h2><p>Suas fazendas e seus amigos continuam guardados na conta. E neste aparelho?</p><div class="vvi1">${this.opc('fica', `<i class="pti" style="background:#5fae3f">${svg('casa')}</i>`, 'Deixar as fazendas aqui também', 'Para continuar jogando neste aparelho, sem conta')}${this.opc('tira', `<i class="pti" style="background:#d9702a">${svg('sair')}</i>`, 'Tirar as fazendas daqui', 'Para quando o aparelho é de outra pessoa')}</div><button class="btn" data-s="x" data-v>Continuar na conta</button></div>`, { c: 'med', f: async k => {
      if (k !== 'fica' && k !== 'tira') return; closeSheet(); if (k === 'tira' && mode !== 'title') { Porta.menu(); for (let i = 0; i < 40 && mode !== 'title'; i++) await new Promise(r => setTimeout(r, 150)); if (mode !== 'title') { toast('Termine o que está fazendo e tente de novo.'); return; } } this.troca('Um momento', 'Guardando tudo na conta.'); const ok = await this.passa(1); if (this.vendo) await this.vendo; if (ok) await Elo.passa(); if (k === 'tira') { const f = this.ids().filter(q => !this.D.so[q.o.fz] && !this.salva(q.o)); if (!ok || f.length || !Elo.salvo()) { this.troca(); sheet(`<div class="day unb"><h2>Ainda não dá para tirar</h2><p>${f.length ? esc(f[0].o.farm) + ' ainda não está toda na conta.' : ok ? 'A lista de amigos ainda não foi para a conta.' : 'Não consegui falar com a conta.'} Confira a internet e tente de novo. Nada mudou.</p><button class="btn go" data-s="x">Entendi</button></div>`); return; } }
      const D = this.D, t = this.tk; if (!D.g && t) this.banco('DELETE', `contas/${D.u}/ap/${D.eu}`, undefined, t).catch(() => { }); if (k === 'tira') { for (const q of this.locais().reverse()) if (!D.so[q.o.fz]) Lixo.tiraDaqui(q.k, 1); Lixo.esvazia(); } this.esquece(k === 'tira'); this.troca(); if (mode === 'title') titleInfo(); toast(k === 'tira' ? 'Pronto. As fazendas ficaram só na conta.' : 'Você saiu da conta. As fazendas continuam aqui.');
    } });
  },
  esquece(tira) { Elo.saiu(tira); this.D = { F: {}, X: {}, Z: {}, so: {} }; this.tk = ''; this.ate = 0; if (this.perg) Cloud.conflict = false; this.perg = ''; try { localStorage.removeItem(this.K); } catch (e) { } this.mostra(); },
  // a entrada venceu, ou a conta tirou este aparelho
  acabou() { this.D.rt = ''; this.grava(); this.mostra(); this.recado('ajustes', 'Entre de novo na conta', 'As fazendas continuam aqui'); },
  tirado() { this.esquece(1); this.recado('ajustes', 'Este aparelho saiu da conta', 'As fazendas continuam aqui'); },
  recado(app, t, x) { if (mode === 'title') toast(t + '. ' + x + '.'); else note({ app, t, x, f: () => this.tela() }); },
  apaga() {
    sheet(`<div class="day unb"><h2>Apagar a conta?</h2><p>As fazendas saem da conta e param de abrir nos outros aparelhos. As que estão neste aparelho continuam aqui. Não dá para desfazer.</p><div class="two"><button class="btn ver" data-s="ok">Apagar a conta</button><button class="btn go" data-s="n" data-ok data-v>Ficar com ela</button></div></div>`, { lock: true, f: async k => {
      closeSheet(); if (k !== 'ok') { this.tela(); return; } this.troca('Um momento', 'Apagando a conta.'); if (this.vendo) await this.vendo; try { const t = await this.token(), r = await this.banco('DELETE', 'contas/' + this.D.u); if (r.st !== 200) throw new Error('rede ' + r.st); const a = await this.quem('delete', { idToken: t }); this.esquece(); this.troca(); if (mode === 'title') titleInfo(); if (a.st === 200) toast('Conta apagada. As fazendas daqui continuam.'); else sheet('<div class="day unb"><h2>Falta um passo</h2><p>As fazendas já saíram da conta. Para o Google esquecer também a sua entrada, entre mais uma vez e toque de novo em Apagar a conta.</p><button class="btn go" data-s="x">Entendi</button></div>'); } catch (e) { this.troca(); toast('Sem internet agora. Nada mudou.'); }
    } });
  },
  // ---------- telas ----------
  G: '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>',
  opc(k, i, b, s, on) { return `<button class="vvp ${on ? 'viva' : ''}" data-s="${k}">${i}<span><b>${b}</b><small>${s}</small></span>${svg('seta')}</button>`; },
  como() { const D = this.D, t = Date.now() - (D.lt || 0); return this.vendo ? 'Guardando na conta' : this.er || navigator.onLine === false ? 'Sem internet. Guarda assim que ela voltar.' : this.ruim ? 'Uma fazenda ainda não foi para a conta' : !D.lt ? 'Ainda não foi guardada na conta' : t < 9e4 ? 'Tudo guardado, agora mesmo' : t < 36e5 ? `Tudo guardado há ${Math.round(t / 6e4)} minutos` : 'Tudo guardado ' + (Porta.quando(D.lt).replace('jogada ', '') || 'na conta'); },
  tela() {
    if (!this.pode) return; const nv = !S.made && mode === 'title', tv = TV.on || TV.app || (Instala.ios && Instala.dentro()), T = `<i class="pti" style="background:#4a86c4">${svg(TV.on ? 'tv' : 'celular')}</i>`; if (!this.on) {
      const g = `<button class="vvp ctg0" data-s="g"><i class="ctg1">${this.G}</i><span><b>Continuar com o Google</b><small>${this.D.u ? 'Entrar de novo na conta de ' + esc(this.D.nm) : 'Abre a página do Google e volta para cá'}</small></span>${svg('seta')}</button>`, c = this.opc('c', T, 'Entrar com um código', tv ? 'Digite no celular ou no computador' : 'Televisão ou aparelho sem Google');
      sheet(`<div class="day unb vvi poj"><h2>Suas fazendas em qualquer aparelho</h2><p>Continue de onde parou no celular, no computador ou na televisão.</p><div class="vvi1 ${nv && !TV.app ? 'tres' : ''}">${TV.app ? c : tv ? c + g : g + c}${nv ? this.opc('cop', `<i class="pti" style="background:#e07a1c">${svg('copia')}</i>`, 'Tenho uma cópia guardada', 'O código que você guardou') : ''}</div><p class="tip">As fazendas e os amigos vão para a conta. Ninguém vê o seu e-mail.</p><button class="btn" data-s="x" data-v>Agora não</button></div>`, { c: nv ? 'xl' : 'med', f: k => { closeSheet(); if (k === 'g') this.google(); else if (k === 'c') this.codigo(); else if (k === 'cop') Copia.traz(); } }); return;
    }
    const n = Object.values(this.nuvem()).filter(i => !i.x).length, so = this.locais().filter(q => this.D.so[q.o.fz]); sheet(`<div class="day unb vvi poj"><h2>Conta de ${esc(this.D.nm)}</h2><p>${this.D.em ? esc(this.D.em) + '<br>' : ''}<span id="ct-m">${this.como()}</span></p><div class="vvi1 ctq">${mode === 'title' ? this.opc('f', `<i class="pti" style="background:#5fae3f">${svg('casa')}</i>`, n > 1 ? n + ' fazendas na conta' : n ? 'Uma fazenda na conta' : 'Nenhuma fazenda na conta ainda', 'Ver, abrir e excluir') : ''}${so.length ? this.opc('so', `<i class="pti" style="background:#e07a1c">${svg('salvo')}</i>`, 'Guardar também ' + (so.length > 1 ? `as ${so.length} que estão só aqui` : esc(so[0].o.farm)), 'Está só neste aparelho') : ''}${this.opc('l', T, 'Ligar outro aparelho', 'Com um código de seis letras')}${this.opc('a', `<i class="pti" style="background:#8a6ab8">${svg('grade')}</i>`, 'Aparelhos ligados', 'Ver e tirar')}</div><div class="two ctr">${this.D.g ? '<button class="btn" data-s="z">Apagar a conta</button>' : ''}<button class="btn" data-s="s">Sair da conta</button><button class="btn go" data-s="x" data-v>Pronto</button></div></div>`, { c: 'xl', f: k => { closeSheet(); if (k === 'f') Porta.fazendas(); else if (k === 'so') { for (const q of so) delete this.D.so[q.o.fz]; this.grava(); this.passa(1).then(ok => toast(ok ? 'Pronto. Está na sua conta.' : 'Sem internet agora. Vai assim que ela voltar.')); } else if (k === 'l') this.liga(); else if (k === 'a') this.aparelhos(); else if (k === 's') this.sair(); else if (k === 'z') this.apaga(); } });
  },
  // Ajustes, no celular do jogo
  linha() { return `<button class="row" data-a="conta"><div class="tx"><b>${this.on ? 'Conta de ' + esc(this.D.nm) : this.D.u ? 'Entre de novo na conta' : 'Entrar com o Google'}</b><span>${this.on ? Cofre.cheio ? 'Falta espaço neste aparelho' : this.como() : 'Para abrir esta fazenda em qualquer aparelho'}</span></div>${svg('seta')}</button>`; },
  // o botão do menu inicial e o que estiver na tela
  mostra() {
    const b = $('t-con'); if (!b) return; b.hidden = !this.pode; const t = this.on ? this.D.nm : 'Entrar', c = this.on ? this.er || this.ruim ? 'er' : this.vendo ? 'vai' : 'ok' : ''; if (b.t !== t) { b.t = t; b.innerHTML = svg('perfil') + `<b>${esc(t)}</b><i></i>`; b.setAttribute('aria-label', this.on ? 'Conta de ' + t : 'Entrar na conta'); } if (b.c !== c) { b.c = c; b.dataset.c = c; }
    const m = $('ct-m'); if (m && this.on) m.textContent = this.como();
  },
  // ---------- no ritmo do jogo ----------
  entrei() { this.ent = Date.now(); if (this.on && S.made) this.passa(1); },
  passo() { if (!this.on || document.hidden || this.longe()) return; if (Pad.ult && performance.now() - Pad.ult < 16000 && Pad.on) this.toque = Date.now(); if (Date.now() - this.lt > (mode === 'title' ? 3e5 : 12e4) && Date.now() - (this.tn || 0) > 45000) { this.tn = Date.now(); this.passa(); } else this.mostra(); },
  // o jogo vai para trás ou fecha: a última gravação sai na hora, sem perguntar antes. Se outro aparelho gravou, o banco recusa, e a próxima conferência resolve
  jaVai() {
    if (!this.on || this.longe() || this.vendo || this.perg || !S.made || Cloud.conflict || !this.tk || Date.now() > this.ate + 54e4 || !this.boa(S.fz)) return; const k = Cofre.KS === SAVE_KEY ? 'eu' : 'd:' + Cofre.KS, o = readLocal(Cofre.KS), id = S.fz, r = this.D.F[id]; if (!o || o.fz !== id || this.D.so[id] || !r || (+o.ts || 0) <= r.t || this.vai === id + o.ts) return; this.vai = id + o.ts;
    const n = r.n + 1, t = +o.ts, i = this.resumo(o, k === 'eu' ? '' : 'duo'), D = this.D; this.banco('PATCH', 'contas/' + D.u, { ['l/' + id]: { n, t, i }, ['f/' + id]: JSON.stringify(o) }, '', 1).then(q => { if (q.st === 200 && this.D === D && (!D.F[id] || D.F[id].n < n)) { D.F[id] = { n, t, q: Date.now() }; if (D.L) D.L[id] = { n, t, i }; D.lt = Date.now(); this.grava(); } }).catch(() => { });
  },
  comeca() {
    this.mostra(); if (!this.pode) return; const v = this.vindo; this.vindo = null; setInterval(() => this.passo(), 15000); if (v) this.chegou(v); else if (this.on) this.passa();
  },
};
if (Login.pode) Login.abreD();
// a volta do Google traz a resposta no endereço: ela sai dali antes de qualquer outra coisa
{ const h = location.hash; if (/^#.*\bstate=/.test(h) && /[#&](id_token|error)=/.test(h)) { const q = new URLSearchParams(h.slice(1)); Login.vindo = { id_token: q.get('id_token') || '', state: q.get('state') || '', error: q.get('error') || '' }; try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { } } }
for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => { if (mode !== 'title') Login.toque = Date.now(); }, true);
{ let foi = 0; document.addEventListener('visibilitychange', () => { if (document.hidden) { foi = Date.now(); if (Login.on) { Login.tsv = +(readLocal(Cofre.KS) || {}).ts || 0; Login.jaVai(); } } else if (Login.on && Date.now() - foi > 8000) { Login.volt = Login.tn = Date.now(); Login.passa(); } }); }
addEventListener('pagehide', () => Login.jaVai()); addEventListener('online', () => { if (Login.on) setTimeout(() => Login.passa(), 800); }); addEventListener('storage', e => { if (e.key === Login.K && Login.pode && !Login.vendo) { Login.abreD(); Login.mostra(); } });
