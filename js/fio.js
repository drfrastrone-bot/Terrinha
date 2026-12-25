'use strict';
// ============================================================
// fio.js — a ligação entre os aparelhos na visita ao vivo (Realtime Database, do Firebase)
// Sem a chave e o endereço do banco aqui embaixo, a visita ao vivo fica desligada e nada na tela fala dela.
// Os dois valores não são segredo: quem protege as salas são as regras, em database.rules.json.
// A biblioteca só é baixada quando alguém abre ou entra em uma visita (vendor/firebase).
// Para ligar: 1) preencha chave e banco; 2) no index.html, em connect-src, acrescente
//   https://*.firebaseio.com wss://*.firebaseio.com https://identitytoolkit.googleapis.com https://securetoken.googleapis.com
//   (se o endereço do banco terminar em firebasedatabase.app, troque firebaseio.com por ele).
// ============================================================
const AOVIVO = { chave: 'AIzaSyD5g34u44BqbjhRnhwWqLA9YTkLhrtoWi0', banco: 'https://terrinha-23696-default-rtdb.firebaseio.com', teste: null };
const Fio = {
  u: '', db: null, ok: false, foi: null, L: [], cb: null, fora: 0,
  get pode() { return !!(AOVIVO.chave && AOVIVO.banco) && !window.claude; },
  poe(n) { return new Promise((sim, nao) => { const e = document.createElement('script'); e.src = 'vendor/firebase/' + n + '.js'; e.onload = sim; e.onerror = () => { e.remove(); nao(new Error('sem internet')); }; document.head.appendChild(e); }); },
  prazo(p, s) { return Promise.race([p, new Promise((_, nao) => setTimeout(() => nao(new Error('demorou')), s * 1000))]); },
  async prepara() {
    if (!window.firebase) await this.poe('app'); if (!firebase.auth) await this.poe('auth'); if (!firebase.database) await this.poe('database');
    if (!firebase.apps.length) { firebase.initializeApp({ apiKey: AOVIVO.chave, databaseURL: AOVIVO.banco }); if (AOVIVO.teste) { firebase.auth().useEmulator('http://localhost:' + AOVIVO.teste, { disableWarnings: true }); firebase.database().useEmulator('localhost', AOVIVO.teste); } }
    this.db = firebase.database(); this.db.INTERNAL.forceWebSockets(); /* depois de uma falha, a biblioteca trocaria para um caminho que a regra de segurança da página não deixa passar */
    const c = await firebase.auth().signInAnonymously(); this.u = c.user.uid; this.db.ref('.info/connected').on('value', s => { const v = !!s.val(); if (v === this.ok) return; this.ok = v; if (this.cb) this.cb(v); });
  },
  // entra na rede. Pode ser chamada muitas vezes
  async liga() { clearTimeout(this.fora); if (!this.foi) this.foi = this.prepara().catch(e => { this.foi = null; throw e; }); await this.prazo(this.foi, 20); this.db.goOnline(); },
  // a biblioteca espera cada vez mais entre uma tentativa e outra; no meio de uma visita, vale insistir
  insiste() { if (this.ok || !this.db || performance.now() - (this.ins || 0) < 5000) return; this.ins = performance.now(); this.db.goOffline(); this.db.goOnline(); },
  // sai da rede: o plano gratuito conta quantos aparelhos estão ligados ao mesmo tempo
  desliga() { this.solta(); this.cb = null; clearTimeout(this.fora); this.fora = setTimeout(() => { if (this.db) this.db.goOffline(); }, 1500); },
  // o número que o Wi-Fi mostra para a internet é o mesmo em todos os aparelhos da casa. Ele vai embaralhado, só para achar quem está perto.
  // Nem todo navegador conta esse número: sem ele, vale o link
  async rede() {
    if (!window.RTCPeerConnection || !window.crypto || !crypto.subtle) return ''; let p = null; try {
      p = new RTCPeerConnection({ iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }] }); p.createDataChannel('t'); const ip = await new Promise(ok => { setTimeout(() => ok(''), 6000); p.onicecandidate = e => { const m = e.candidate && / (\d{1,3}(?:\.\d{1,3}){3}) \d+ typ srflx/.exec(e.candidate.candidate); if (m) ok(m[1]); }; p.createOffer().then(o => p.setLocalDescription(o)).catch(() => ok('')); });
      if (!ip) return ''; const h = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('terrinha|' + ip))); return Array.from(h.slice(0, 12), n => n.toString(16).padStart(2, '0')).join('');
    } catch (e) { return ''; } finally { if (p) p.close(); }
  },
  ref(p) { return this.db.ref(p); },
  async le(p) { return (await this.prazo(this.ref(p).get(), 15)).val(); },
  poeEm(p, v) { return this.ref(p).set(v); },
  // grava sem esperar: se falhar, a próxima vem logo atrás
  joga(p, v) { this.ref(p).set(v).catch(() => { }); },
  // ouve um valor (f recebe o valor, ou undefined se não puder ler) ou os filhos de um lugar (f recebe chave e valor; null quando some)
  ouve(p, f) { const r = this.ref(p), g = s => f(s.val()); r.on('value', g, () => f(undefined)); this.L.push([p, () => r.off('value', g)]); },
  filhos(p, f) { const r = this.ref(p), g = s => f(s.key, s.val()), h = s => f(s.key, null); r.on('child_added', g, () => { }); r.on('child_changed', g, () => { }); r.on('child_removed', h, () => { }); this.L.push([p, () => { r.off('child_added', g); r.off('child_changed', g); r.off('child_removed', h); }]); },
  solta(p) { this.L = this.L.filter(([q, f]) => { if (p !== undefined && q !== p) return true; f(); return false; }); },
};
