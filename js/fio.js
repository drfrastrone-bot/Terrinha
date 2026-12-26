'use strict';
// ============================================================
// fio.js — a ligação entre os aparelhos na visita ao vivo (Realtime Database, do Firebase)
// Sem a chave e o endereço do banco aqui embaixo, a visita ao vivo fica desligada e nada na tela fala dela.
// Os dois valores não são segredo: quem protege as salas são as regras, em database.rules.json.
// A biblioteca (vendor/firebase) fica guardada no aparelho com o resto do jogo e só começa a rodar quando alguém vai jogar junto.
// Quem já jogou junto neste aparelho ('vale-fio' = 1; n quer dizer que a lista de amigos daqui era de outra pessoa) nem espera: a ligação começa sozinha na abertura, enquanto a pessoa lê o menu.
// Para ligar: 1) preencha chave e banco; 2) no index.html, em connect-src, acrescente
//   https://*.firebaseio.com wss://*.firebaseio.com https://identitytoolkit.googleapis.com https://securetoken.googleapis.com
//   (se o endereço do banco terminar em firebasedatabase.app, troque firebaseio.com por ele).
// ============================================================
// cliente: o número do jogo no Google, para entrar com a conta (login.js). Também não é segredo. Vazio, a conta fica desligada.
const AOVIVO = { chave: 'AIzaSyD5g34u44BqbjhRnhwWqLA9YTkLhrtoWi0', banco: 'https://terrinha-23696-default-rtdb.firebaseio.com', cliente: '496303065292-nqvs04se7mqhur7gjlmgg877bf4d4s8q.apps.googleusercontent.com', teste: null };
const Fio = {
  u: '', db: null, ok: false, foi: null, L: [], cb: null, fora: 0, rd: null, scr: null,
  get pode() { return !!(AOVIVO.chave && AOVIVO.banco) && !window.claude; },
  poe(n) { return new Promise((sim, nao) => { const e = document.createElement('script'), l = document.querySelector(`link[href*="firebase/${n}.js"]`); e.async = false; /* as três baixam ao mesmo tempo e rodam na ordem */ e.src = l ? l.getAttribute('href') : 'vendor/firebase/' + n + '.js'; e.onload = sim; e.onerror = () => { e.remove(); nao(new Error('sem internet')); }; document.head.appendChild(e); }); },
  prazo(p, s) { return Promise.race([p, new Promise((_, nao) => setTimeout(() => nao(new Error('demorou')), s * 1000))]); },
  async prepara() {
    if (!window.firebase || !firebase.database) await Promise.all(['app', 'auth', 'database'].map(n => this.poe(n)));
    if (!firebase.apps.length) { firebase.initializeApp({ apiKey: AOVIVO.chave, databaseURL: AOVIVO.banco }); if (AOVIVO.teste) { firebase.auth().useEmulator('http://localhost:' + AOVIVO.teste, { disableWarnings: true }); firebase.database().useEmulator('localhost', AOVIVO.teste); } }
    this.db = firebase.database(); this.db.INTERNAL.forceWebSockets(); /* depois de uma falha, a biblioteca trocaria para um caminho que a regra de segurança da página não deixa passar */
    this.db.ref('.info/connected').on('value', s => { const v = !!s.val(); if (v === this.ok) return; this.ok = v; if (!this.u) return; if (this.cb) this.cb(v); Amigos.linha(v); }); /* a linha abre enquanto a pessoa se apresenta */
    const a = firebase.auth(); let v = ''; try { v = localStorage.getItem('vale-fio'); } catch (e) { } if (v === 'n' && a.signOut) await a.signOut(); /* a lista de amigos daqui era de outra pessoa: este aparelho começa outra */
    const c = await a.signInAnonymously(), D = Amigos.D; if (D.rt && D.cu && D.cu !== c.user.uid && a.updateCurrentUser) try { await this.vira(D.rt, D.cu); } catch (e) { if (e.message !== 'fim') throw e; this.u = c.user.uid; } else this.u = c.user.uid; if (this.ok) Amigos.linha(true); try { localStorage.setItem('vale-fio', '1'); } catch (e) { }
    if (a.onAuthStateChanged && !this.olha) { this.olha = 1; a.onAuthStateChanged(q => { if (!q || this.vir || !this.u || q.uid === this.u) return; this.u = q.uid; Amigos.sai(); Amigos.d = null; this.db.goOffline(); this.db.goOnline(); }); } /* outra janela do jogo entrou na conta */
  },
  // ---------- quem este aparelho é ----------
  // cada aparelho ganha uma entrada anônima. Com a conta do Google, todos os aparelhos da pessoa usam a mesma (elo.js). rt é a chave que renova a entrada, u é quem ela é, e f troca a lista de amigos antes de a linha voltar
  chave() { const c = window.firebase && firebase.apps.length && firebase.auth().currentUser; return (c && c.refreshToken) || ''; },
  async vira(rt, u, f) {
    const j = await Login.renova(rt); if (j.user_id !== u) throw new Error('fim'); const a = firebase.auth(), q = a.currentUser._delegate, k = j.refresh_token || rt; this.vir = 1; this.db.goOffline();
    try { await a.updateCurrentUser(q.constructor._fromJSON(q.auth, { uid: u, emailVerified: false, isAnonymous: true, providerData: [], stsTokenManager: { refreshToken: k, accessToken: j.id_token, expirationTime: Date.now() + (+j.expires_in || 3600) * 1000 } })); this.u = u; if (f) f(k); } finally { this.vir = 0; this.db.goOnline(); }
  },
  // a pessoa entrou na própria fazenda por outro aparelho da mesma conta: só nesta visita, este aparelho é outro
  async outro() { const a = firebase.auth(); this.vez = this.vir = 1; Amigos.sai(); this.db.goOffline(); try { await a.signOut(); this.u = (await a.signInAnonymously()).user.uid; } finally { this.vir = 0; this.db.goOnline(); } },
  // volta a ser quem a lista de amigos deste aparelho diz. Sem lista, começa outra
  async renasce() {
    this.vir = 1; Amigos.sai(); const D = Amigos.D, novo = !D.cu || !D.rt; if (!this.foi) { this.vir = 0; if (novo) try { localStorage.setItem('vale-fio', 'n'); } catch (e) { } return; }
    try { await this.foi; if (!novo) await this.vira(D.rt, D.cu); else { const a = firebase.auth(); this.vir = 1; this.db.goOffline(); try { await a.signOut(); this.u = (await a.signInAnonymously()).user.uid; } finally { this.vir = 0; } this.db.goOnline(); } this.vez = 0; } catch (e) { this.vez = this.vir = 0; this.u = ''; this.foi = null; if (novo) try { localStorage.setItem('vale-fio', 'n'); } catch (x) { } }
  },
  // adianta tudo o que demora, sem ninguém pedir. Se não der certo, a hora de verdade tenta de novo
  aquece() { if (!this.pode || this.foi || navigator.onLine === false) return; this.liga().then(() => this.rede()).catch(() => { }).then(() => { if (!Vivo.on && !Vivo.lista && !Vivo.bate) this.desliga(120); }); },
  // entra na rede. Pode ser chamada muitas vezes
  async liga() { clearTimeout(this.fora); if (!this.foi) this.foi = this.prepara().catch(e => { this.foi = null; throw e; }); await this.prazo(this.foi, 20); this.db.goOnline(); },
  // a biblioteca espera cada vez mais entre uma tentativa e outra; no meio de uma visita, vale insistir
  insiste() { if (this.ok || !this.db || performance.now() - (this.ins || 0) < 5000) return; this.ins = performance.now(); this.db.goOffline(); this.db.goOnline(); },
  // a linha pode ter morrido sem avisar (o aparelho dormiu, trocou de rede). Uma pergunta curta diz a verdade em 3 segundos; a biblioteca sozinha levaria quase um minuto
  sonda() { const n = performance.now(); if (!this.db || !this.u || !this.ok || this.so || n - (this.sn || 0) < 5000) return; this.sn = n; this.so = 1; this.prazo(this.ref('gente/' + this.u + '/f').get(), 3).catch(e => { if (e.message === 'demorou') { this.ins = performance.now(); this.db.goOffline(); this.db.goOnline(); } }).then(() => { this.so = 0; }); },
  acorda() { if (!this.db || !(Vivo.on || Vivo.bate || Vivo.lista || Amigos.quer())) return; Direto.acorda(); if (this.ok) this.sonda(); else { this.ins = 0; this.insiste(); } },
  // sai da rede: o plano gratuito conta quantos aparelhos estão ligados ao mesmo tempo
  // logo depois, a pessoa costuma abrir outra coisa daqui: a linha espera um pouco antes de cair
  desliga(s) { this.solta(); this.cb = null; clearTimeout(this.fora); this.fora = setTimeout(() => { if (this.db && !Amigos.quer()) this.db.goOffline(); }, (s || 40) * 1000); }, // quem tem amigos continua ligado: é por aqui que os recados chegam
  // o número que o Wi-Fi mostra para a internet é o mesmo em todos os aparelhos da casa. Ele vai embaralhado, só para achar quem está perto.
  // Nem todo navegador conta esse número: sem ele, vale o link
  // a resposta vale por meio minuto, ou até a rede mudar
  rede() { const n = performance.now(); if (this.rd && n - this.rd[0] < 30000) return this.rd[1]; const p = this.rede1(); this.rd = [n, p]; p.then(r => { if (!r && this.rd && this.rd[1] === p) this.rd = null; }); return p; },
  async rede1() {
    if (!window.RTCPeerConnection || !window.crypto || !crypto.subtle) return ''; let p = null; try {
      p = new RTCPeerConnection({ iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }] }); p.createDataChannel('t'); const ip = await new Promise(ok => { setTimeout(() => ok(''), 6000); p.onicecandidate = e => { const m = e.candidate && / (\d{1,3}(?:\.\d{1,3}){3}) \d+ typ srflx/.exec(e.candidate.candidate); if (m) ok(m[1]); else if (!e.candidate) ok(''); /* acabou a procura e o número não veio */ }; p.createOffer().then(o => p.setLocalDescription(o)).catch(() => ok('')); });
      if (!ip) return ''; const h = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('terrinha|' + ip))); return Array.from(h.slice(0, 12), n => n.toString(16).padStart(2, '0')).join('');
    } catch (e) { return ''; } finally { if (p) p.close(); }
  },
  ref(p) { return this.db.ref(p); },
  async le(p) { return (await this.prazo(this.ref(p).get(), 15)).val(); },
  poeEm(p, v) { return this.ref(p).set(v); },
  // grava sem esperar: se falhar, a próxima vem logo atrás. No mesmo Wi-Fi, vai direto de um aparelho para o outro (direto.js)
  joga(p, v) { if (Direto.desvia(p, v)) return; if (this.db) this.ref(p).set(v).catch(() => { }); },
  junta(p, o) { if (Direto.desviaL(p, o)) return; this.ref(p).update(o).catch(() => { }); },
  empurra(p, t) { if (Direto.tem(Direto.dono()) && Direto.manda(Direto.dono(), ['e', t])) return; this.ref(p).push(t).catch(() => { }); },
  // ouve um valor (f recebe o valor, ou undefined se não puder ler) ou os filhos de um lugar (f recebe chave e valor; null quando some)
  ouve(p, f) { const r = this.ref(p), g = s => f(s.val()); r.on('value', g, () => f(undefined)); this.L.push([p, () => r.off('value', g)]); },
  filhos(p, f) { const r = this.ref(p), g = s => f(s.key, s.val()), h = s => f(s.key, null); r.on('child_added', g, () => { }); r.on('child_changed', g, () => { }); r.on('child_removed', h, () => { }); this.L.push([p, () => { r.off('child_added', g); r.off('child_changed', g); r.off('child_removed', h); }]); },
  solta(p) { this.L = this.L.filter(([q, f]) => { if (p !== undefined && q !== p) return true; f(); return false; }); },
};
for (const q of ['online', 'offline']) addEventListener(q, () => { Fio.rd = null; if (q === 'online') setTimeout(() => Fio.acorda(), 300); });
{ let foi = 0; document.addEventListener('visibilitychange', () => { const n = performance.now(); if (document.hidden) foi = n; else if (foi && n - foi > 8000) Fio.acorda(); }); }
 if (navigator.connection && navigator.connection.addEventListener) navigator.connection.addEventListener('change', () => { Fio.rd = null; });
