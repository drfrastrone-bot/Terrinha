'use strict';
// ============================================================
// direto.js — no co-op, um aparelho fala direto com o outro pelo Wi-Fi (WebRTC). O banco só apresenta os dois
// Quem entra oferece a ligação, quem abriu a fazenda responde, e as duas mensagens vão pela sala (Dupla.diz, letra d). Depois disso, o banco não leva mais nada.
// Se a rede não deixar um aparelho falar com o outro, ou se a ligação cair, tudo volta a passar pela sala, como antes: Fio.joga, Fio.junta e Fio.empurra escolhem o caminho.
// Onde cada um está vai por um segundo canal ('pos'), que não espera nem repete recado perdido: o próximo já traz notícia melhor. Ele só abre quando os dois lados dizem que sabem usá-lo (['i', 2]).
// Mensagem: [letra, ...]. p onde está · f fala · e pedido · o o que fez · k dupla · h resultado · m mundo · c cartão · v aviso · r fazenda inteira · x a porteira fechou · i estou aqui · # pedaço de uma mensagem grande
// ============================================================
const Direto = {
  M: {}, n: 0, on: true, // M: { pessoa: { pc, dc, ok, t última notícia, L pedaços } }
  tem(u) { const m = this.M[u]; return !!m && m.ok; }, algum() { for (const u in this.M) if (this.M[u].ok) return true; return false; }, dono: () => Vivo.on && !Vivo.on.d ? Direto.anf : '', anf: '',
  // o caminho até a fazenda está aberto, por um lado ou pelo outro
  vivo() { return Fio.ok || this.algum(); },
  todos() { const G = Object.keys(Vivo.on.G); return G.length > 0 && G.every(u => this.tem(u)); },
  novo(u) { this.fecha(u); const pc = new RTCPeerConnection({ iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }] }), m = this.M[u] = { pc, dc: null, ok: false, t: performance.now(), t0: performance.now(), L: {} }; pc.onconnectionstatechange = () => { if (this.M[u] === m && /failed|closed/.test(pc.connectionState)) this.caiu(u); }; return m; },
  liga(u, m, dc) { m.dc = dc; dc.binaryType = 'arraybuffer'; dc.onopen = () => { if (this.M[u] !== m) return; m.ok = true; m.t = performance.now(); this.abriu(u); }; dc.onmessage = e => { if (this.M[u] !== m) return; m.t = performance.now(); this.chegou(u, m, e.data); }; dc.onclose = () => { if (this.M[u] === m) this.caiu(u); }; },
  ligaP(u, m, dc) { m.dp = dc; dc.onmessage = e => { if (this.M[u] !== m) return; m.t = performance.now(); this.chegou(u, m, e.data); }; dc.onclose = () => { if (m.dp === dc) m.dp = null; }; },
  corre(u, o) { const m = this.M[u], d = m && m.ok && m.dp; if (d && d.readyState === 'open') { if (d.bufferedAmount < 4000) try { d.send(JSON.stringify(o)); } catch (e) { m.dp = null; } return true; } return this.manda(u, o); },
  // espera o aparelho descobrir os próprios caminhos, sem demorar demais
  junta: pc => new Promise(ok => { if (pc.iceGatheringState === 'complete') { ok(); return; } setTimeout(ok, 1600); pc.onicecandidate = e => { if (!e.candidate) ok(); }; }),
  // quem entrou na fazenda chama
  async chama() {
    const V = Vivo.on; if (!this.on || !V || V.d || !V.coop || !window.RTCPeerConnection || !Fio.ok || !V.ok || this.tem(this.anf)) return; const u = this.anf = V.anf; if (!u) return; const n = 1 + Math.floor(Math.random() * 1e9); try { const m = this.novo(u); m.n = n; this.liga(u, m, m.pc.createDataChannel('terrinha')); await m.pc.setLocalDescription(await m.pc.createOffer()); await this.junta(m.pc); if (this.M[u] === m) Dupla.diz('d', [n, u, m.pc.localDescription.sdp]); } catch (e) { this.fecha(u); }
  },
  async sinal(u, [n, para, sdp]) {
    const V = Vivo.on; if (!this.on || !V || !V.coop || para !== Fio.u || typeof sdp !== 'string' || sdp.length > 9000 || !window.RTCPeerConnection) return;
    try { if (V.d) { if (V.sim[u] !== 1) return; const m = this.novo(u); m.pc.ondatachannel = e => e.channel.label === 'pos' ? this.ligaP(u, m, e.channel) : this.liga(u, m, e.channel); await m.pc.setRemoteDescription({ type: 'offer', sdp }); await m.pc.setLocalDescription(await m.pc.createAnswer()); await this.junta(m.pc); if (this.M[u] === m) Dupla.diz('d', [n, u, m.pc.localDescription.sdp], u); } else { const m = this.M[u]; if (m && m.n === n && !m.pc.remoteDescription) await m.pc.setRemoteDescription({ type: 'answer', sdp }); } } catch (e) { this.fecha(u); }
  },
  abriu(u) {
    const V = Vivo.on; if (!V) return; this.fa = 0; this.manda(u, ['i', 2]); if (V.d) { V.m = {}; setTimeout(() => { if (Vivo.on !== V) return; V.m = {}; if (Fio.ok && V.pub && this.todos()) Fio.ref(Vivo.sala()).update({ r: null, h: null, m: null, ['o/' + u]: null, ['e/' + u]: null, ['p/' + u]: null, ['f/' + u]: null }).catch(() => { }); }, 1600); } // o que ainda estava a caminho pela sala chega antes; depois não sobra nada lá
    else if (Duo.on) for (const q of Duo.on.pend) q.em = 0;
  },
  caiu(u) { const V = Vivo.on; this.fecha(u); if (!V) return; if (V.d) V.m = {}; else { V.ult.p = ''; if (Duo.on) for (const q of Duo.on.pend) q.em = 0; } },
  fecha(u) { const m = this.M[u]; if (!m) return; delete this.M[u]; try { if (m.dc) m.dc.close(); } catch (e) { } try { m.pc.close(); } catch (e) { } }, tudo() { for (const u in this.M) this.fecha(u); this.anf = ''; this.fa = this.tc = 0; },
  manda(u, o) { const m = this.M[u]; if (!m || !m.ok) return false; const t = JSON.stringify(o); try { if (t.length < 14000) m.dc.send(t); else { const id = ++this.n, k = Math.ceil(t.length / 12000); for (let i = 0; i < k; i++) m.dc.send(JSON.stringify(['#', id, i, k, t.slice(i * 12000, i * 12000 + 12000)])); } return true; } catch (e) { this.caiu(u); return false; } },
  chegou(u, m, t) {
    let q = null; try { q = JSON.parse(t); } catch (e) { return; } if (!Array.isArray(q)) return; if (q[0] === '#') { const [, id, i, n, x] = q; if (!(n > 1 && n < 80 && i >= 0 && i < n) || typeof x !== 'string') return; const L = m.L[id] || (m.L[id] = []); L[i] = x; if (Object.keys(m.L).length > 3) { m.L = {}; return; } let c = 0; for (let j = 0; j < n; j++) if (L[j] !== undefined) c++; if (c < n) return; delete m.L[id]; try { q = JSON.parse(L.join('')); } catch (e) { return; } }
    const V = Vivo.on; if (!V || !V.coop) return; if (q[0] === 'i') { if (q[1] === 2 && m.n && !m.dp && !m.pd) { m.pd = 1; try { this.ligaP(u, m, m.pc.createDataChannel('pos', { ordered: false, maxRetransmits: 0 })); } catch (e) { } } return; } try { if (V.d) this.doVisitante(u, q); else this.doDono(q); } catch (e) { console.warn('direto', q[0], e); }
  },
  // aqui é o aparelho de quem abriu a fazenda
  doVisitante(u, [k, a, b]) {
    const V = Vivo.on; if (!V.G[u]) return; if (k === 'p') { Vivo.andou(u, String(a).slice(0, 200)); this.passa(u, 'p', a); } else if (k === 'f') { Vivo.falou(u, String(a).slice(0, 200)); this.passa(u, 'f', a); } else if (k === 'e') { const g = V.G[u]; Vivo.faz(g, String(a).slice(0, 400)); } else if (k === 'o') Duo.pacotes(u, { [String(a).padStart(7, '0')]: String(b) }); else if (k === 'k') Dupla.chegou(u, String(a), String(b));
  },
  // e aqui, o de quem entrou
  doDono([k, a, b]) {
    const V = Vivo.on, H = this.anf; if (k === 'h') Duo.chegou(String(a), String(b)); else if (k === 'm') { for (const q in a) if (a[q] !== null) Vivo.mudou(q, String(a[q])); } else if (k === 'p') Vivo.andou(String(a), String(b).slice(0, 200)); else if (k === 'f') Vivo.falou(String(a), String(b).slice(0, 200)); else if (k === 'c') Vivo.chegaGente(String(a), b === null ? null : String(b)); else if (k === 'v') Vivo.recado(String(a)); else if (k === 'k') Dupla.chegou(String(a), String(b[0]), String(b[1])); else if (k === 'r') V.rd = String(a); else if (k === 'x') Vivo.acaba(V.nm + ' fechou a porteira. Você voltou para casa.');
  },
  // três ou mais pessoas: quem abriu repassa para as outras
  passa(u, k, t) { const V = Vivo.on; for (const o in V.G) if (o !== u && !(k === 'p' ? this.corre(o, [k, u, t]) : this.manda(o, [k, u, t])) && Fio.ok) Fio.ref(Vivo.sala(`${k}/${u}`)).set(t).catch(() => { }); },
  // ---------- por onde vai. Devolve true quando já foi tudo por aqui ----------
  desvia(p, v) {
    const V = Vivo.on; if (!V || !V.coop || !this.algum()) return false; const s = Vivo.sala() + '/'; if (!p.startsWith(s)) return false; const [k, a, b] = p.slice(s.length).split('/');
    if (!V.d) { const H = this.anf; if (!this.tem(H) || a !== Fio.u) return false; if (k === 'p') return v === null ? false : this.corre(H, [k, v]); if (k === 'f') return v === null ? false : this.manda(H, [k, v]); if (k === 'o') return v === null ? false : this.manda(H, ['o', b, v]); return false; }
    if (k === 'o' || k === 'e') return v === null && this.tem(a); if (k === 'v') return this.manda(a, ['v', v]); if (k !== 'p' && k !== 'f' && k !== 'c') return false; if (v === null) return false; for (const u in V.G) if (u !== a) { if (k === 'p') this.corre(u, [k, a, v]); else this.manda(u, [k, a, v]); } return this.todos();
  },
  desviaL(p, o) { const V = Vivo.on; if (!V || !V.coop || !V.d || !this.algum()) return false; const k = p.slice(Vivo.sala().length + 1); if (k === 'm') for (const u in V.G) this.manda(u, ['m', o]); else if (k === 'h') { for (const n in o) if (o[n] !== null) for (const u in V.G) this.manda(u, ['h', n, o[n]]); } else return false; return this.todos(); },
  // o aparelho voltou do bolso: tenta a ligação já, sem esperar a vez
  acorda() { this.tq = 0; this.tc = 0; this.fa = 0; },
  // de tempo em tempo: diz que está aqui, percebe quem sumiu e tenta a ligação outra vez
  passo() {
    const V = Vivo.on; if (!V || !V.coop) return; const n = performance.now(); if (n - (this.tq || 0) < 1500) return; this.tq = n; for (const u in this.M) { const m = this.M[u]; if (m.ok) { if (n - m.t > 7000) this.caiu(u); else this.manda(u, ['i', 2]); } else if (n - m.t0 > 13000) this.fecha(u); } if (!V.d && V.anf && !this.M[V.anf] && Fio.ok && V.ok && !V.some && (!this.tc || n - this.tc > ((this.fa || 0) < 4 ? 15000 : 60000))) { this.tc = n; this.fa = (this.fa || 0) + 1; this.chama(); }
  },
};
