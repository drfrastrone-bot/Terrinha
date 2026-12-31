"use strict";
// ============================================================
// som.js — 3.8: o som do vale. Desde a 3.15, com gravações (sons.js); o que nasce na hora ficou de reserva.
//   camadas contínuas (chuva, água, vento, cidade, cigarra), bichos e pássaros,
//   passos por tipo de chão, motores e as músicas de cada hora
// ============================================================
const Som = {
  K: null, C: {}, amb: null, tampa: null, t: 0, px: 0,
  // ---------- ligação com audio.js ----------
  liga() { // só depois do primeiro toque na tela, como o navegador pede
    const K = Snd.K(); if (!K) return false; if (this.K === K) return true; this.K = K; const a = K.ac; this.amb = a.createGain(); this.amb.gain.value = 0.0001; this.tampa = a.createBiquadFilter(); this.tampa.type = 'lowpass'; this.tampa.frequency.value = 16000; this.tampa.Q.value = 0.3; this.amb.connect(this.tampa); this.tampa.connect(K.fim);
    // seis segundos de ruído macio, em dois lados, que emendam sem estalo
    const n = a.sampleRate * 6, m = Math.round(a.sampleRate * 0.35), B = this.buf = a.createBuffer(2, n, a.sampleRate); for (let c = 0; c < 2; c++) { const d = B.getChannelData(c); let b0 = 0, b1 = 0, b2 = 0; for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; b0 = 0.99765 * b0 + w * 0.099046; b1 = 0.963 * b1 + w * 0.2965164; b2 = 0.57 * b2 + w * 1.0526913; d[i] = (b0 + b1 + b2 + w * 0.1848) * 0.2; } for (let i = 0; i < m; i++) { const k = i / m; d[i] = d[i] * Math.sqrt(k) + d[n - m + i] * Math.sqrt(1 - k); } } this.fimB = (n - m) / a.sampleRate; return true;
  },
  // ---------- camadas contínuas: nascem quando precisam e somem quando calam ----------
  DEF: { chuva: ['highpass', 2600, 0.4], gotas: ['bandpass', 1100, 0.5], telha: ['bandpass', 430, 0.7], vento: ['bandpass', 420, 0.8], folhas: ['bandpass', 2400, 0.7], rio: ['bandpass', 720, 0.6], fonte: ['bandpass', 1900, 0.8], rua: ['bandpass', 150, 0.8], gente: ['bandpass', 560, 1.6], cigarra: ['bandpass', 5200, 14], cigarra2: ['bandpass', 4700, 18], pneu: ['bandpass', 520, 0.7] },
  nivel(k, v, f, q) {
    const a = this.K.ac, t = a.currentTime; let c = this.C[k]; if (!c) { if (v < 0.0015) return; const D = this.DEF[k], s = a.createBufferSource(), b = a.createBiquadFilter(), g = a.createGain(); s.buffer = this.buf; s.loop = true; s.loopStart = 0; s.loopEnd = this.fimB; b.type = D[0]; b.frequency.value = f || D[1]; b.Q.value = D[2]; g.gain.value = 0.0001; s.connect(b); b.connect(g); g.connect(this.amb); s.start(0, Math.random() * 4); c = this.C[k] = { s, b, g, z: 0 }; }
    c.g.gain.setTargetAtTime(Math.max(0.0001, v), t, q || 0.7); if (f) c.b.frequency.setTargetAtTime(f, t, 0.5); if (v < 0.0015) { if (++c.z > 18) { delete this.C[k]; try { c.s.stop(); c.g.disconnect(); } catch (e) { } } } else c.z = 0;
  },
  // um som num ponto do mapa: mais baixo e mais para o lado conforme a distância
  em(x, z, r) { const a = this.K.ac, d = dist(P.x, P.z, x, z), v = clamp(1 - d / (r || 14), 0, 1); if (v <= 0.02) return null; const g = a.createGain(); g.gain.value = v * v * 0.75; let o = g; if (a.createStereoPanner) { const p = a.createStereoPanner(); p.pan.value = clamp((x - P.x) / 9, -0.8, 0.8); g.connect(p); o = p; } o.connect(this.amb); setTimeout(() => { try { g.disconnect(); o.disconnect(); } catch (e) { } }, 6000); return g; },
  // o mesmo som de sempre, só que vindo de um lugar: longe, mal se ouve; mais longe ainda, silêncio
  perto(k, x, z, r, v) { if (!S || !S.set.snd || Dentro.on || dist(P.x, P.z, x, z) > r) return; const n = performance.now(), l = this.pt[k]; if (l && n - l < (Grav.ESP[k] || 60)) return; this.pt[k] = n; if (!Grav.tem(k) || !this.K) { if (dist(P.x, P.z, x, z) < r * 0.5) Snd.play(k); return; } if (S.set.sv) return; const to = this.em(x, z, r); if (to) Grav.toca(k, { to, v: v || 0.8 }); }, pt: {},
  // voz com boca: um tom que sobe e desce, passado por um filtro
  voz(o) {
    const a = this.K.ac, t = a.currentTime + (o.at || 0), s = a.createOscillator(), b = a.createBiquadFilter(), g = a.createGain(), n = o.f.length - 1; s.type = o.ty || 'sawtooth'; o.f.forEach((f, i) => i ? s.frequency.linearRampToValueAtTime(f, t + o.d * i / n) : s.frequency.setValueAtTime(f, t)); b.type = o.bt || 'bandpass'; b.Q.value = o.q || 1.2; (o.b || [800]).forEach((f, i, L) => i ? b.frequency.linearRampToValueAtTime(f, t + o.d * i / (L.length - 1)) : b.frequency.setValueAtTime(f, t));
    if (o.tr) { const l = a.createOscillator(), h = a.createGain(); l.frequency.value = o.tr; h.gain.value = o.f[0] * (o.tp || 0.06); l.connect(h); h.connect(s.frequency); l.start(t); l.stop(t + o.d + 0.05); }
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(o.v, t + Math.min(0.06, o.d * 0.25)); g.gain.setValueAtTime(o.v, t + o.d * 0.6); g.gain.exponentialRampToValueAtTime(0.0001, t + o.d); s.connect(b); b.connect(g); g.connect(o.to || this.amb); s.start(t); s.stop(t + o.d + 0.05);
  },
  // ---------- a fala dos vizinhos: sílabas curtas no tom de cada um; a vogal muda a boca e o humor muda a altura ----------
  TOM: { zefa: 172, nalva: 232, vadinho: 142, alcides: 98, vo: 108, cida: 214, osvaldo: 126, tiao: 102, lia: 262, nando: 156, bia: 224, neusa: 198, jacira: 244, helena: 188 }, VOG: [[760, 1250], [480, 1850], [330, 2250], [480, 900], [340, 760]],
  fala(id, c, hu) {
    if (!S || !S.set.snd || !Snd.K()) return; const n = performance.now(); if (n - (this.fz || 0) < 122) return; this.fz = n; const a = Snd.K().ac, t = a.currentTime + 0.004, [f1, f2] = this.VOG[c % 5], h = { feliz: 1.13, surpresa: 1.24, triste: 0.9, pensa: 0.96 }[hu] || 1, f = (this.TOM[id] || 200) * h * (0.94 + (c * 7 % 11) * 0.016), d = hu === 'triste' ? 0.12 : 0.092, s = a.createOscillator(), g = a.createGain(); s.type = 'triangle'; s.frequency.setValueAtTime(f, t); s.frequency.linearRampToValueAtTime(f * (hu === 'triste' ? 0.88 : hu === 'surpresa' ? 1.16 : 1.04), t + d);
    for (const [q, v] of [[f1, 1], [f2, 0.42]]) { const b = a.createBiquadFilter(), n = a.createGain(); b.type = 'bandpass'; b.frequency.value = q; b.Q.value = 2.6; n.gain.value = v; s.connect(b); b.connect(n); n.connect(g); } g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.2, t + 0.022); g.gain.setValueAtTime(0.2, t + d * 0.45); g.gain.exponentialRampToValueAtTime(0.0001, t + d); g.connect(Snd.K().out); s.start(t); s.stop(t + d + 0.02); s.onended = () => g.disconnect();
  },
  // ---------- os bichos da fazenda ----------
  BICHO: {
    galinha(V, r, to) { const n = 2 + (Math.random() * 3 | 0); for (let i = 0; i < n; i++) V({ f: [430 * r, 330 * r], d: 0.075, b: [1300, 900], q: 1.6, v: 0.16, at: i * 0.17, to }); if (Math.random() < 0.4) V({ f: [420 * r, 620 * r, 480 * r], d: 0.34, b: [1200, 1700, 1100], q: 1.4, v: 0.16, at: n * 0.17 + 0.03, to }); },
    pato(V, r, to) { const n = 1 + (Math.random() * 3 | 0); for (let i = 0; i < n; i++) V({ ty: 'square', f: [330 * r, 250 * r, 215 * r], d: 0.17, b: [1500, 1000], q: 2.4, v: 0.16, at: i * 0.23, to }); },
    vaca(V, r, to) { V({ f: [118 * r, 158 * r, 150 * r, 104 * r], d: 1.25, b: [320, 720, 640, 300], q: 1.1, v: 0.22, tr: 5, tp: 0.012, to }); },
    ovelha(V, r, to) { V({ f: [350 * r, 380 * r, 330 * r], d: 0.8, b: [900, 1500, 1000], q: 1.8, v: 0.17, tr: 8.5, tp: 0.07, to }); },
    cabra(V, r, to) { V({ f: [450 * r, 500 * r, 420 * r], d: 0.62, b: [1300, 2000, 1300], q: 2, v: 0.15, tr: 12, tp: 0.1, to }); },
    porco(V, r, to) { const n = 1 + (Math.random() * 3 | 0); for (let i = 0; i < n; i++) V({ f: [96 * r, 190 * r, 120 * r], d: 0.16, b: [500, 1000, 500], q: 1.3, v: 0.24, tr: 34, tp: 0.25, at: i * 0.22, to }); },
    avestruz(V, r, to) { for (const [a, d] of [[0, 0.2], [0.3, 0.2], [0.62, 0.7]]) V({ ty: 'sine', f: [78 * r, 92 * r, 70 * r], d, bt: 'lowpass', b: [400], q: 0.5, v: 0.13, at: a, to }); }
  },
  bicho(tp, x, z, r) { if (!this.vale()) return; const to = this.em(x, z, r || 13); if (to && Grav.toca('b_' + tp, { to, v: 0.9, r: 0.94 + Math.random() * 0.12 })) return; if (to && this.BICHO[tp]) this.BICHO[tp](o => this.voz(o), 0.92 + Math.random() * 0.16, to); },
  // ---------- pássaros, grilos e sapos ----------
  CANTO: {
    bemtevi(T, to) { T(2500, 0.1, { v: 0.05, f2: 2950, a: 0.012, to }); T(2850, 0.08, { v: 0.04, f2: 2700, at: 0.15, a: 0.01, to }); T(3350, 0.26, { v: 0.055, f2: 2350, at: 0.27, a: 0.014, to }); },
    sabia(T, to) { let at = 0; for (const [f, d] of [[2093, 0.16], [2637, 0.13], [2349, 0.2], [1976, 0.15], [2489, 0.13], [2093, 0.26]]) { T(f, d, { v: 0.036, at, a: 0.02, f2: f * (0.94 + Math.random() * 0.1), to }); at += d + 0.035; } },
    rolinha(T, to) { for (const [a, d, f] of [[0, 0.16, 640], [0.24, 0.12, 700], [0.42, 0.34, 610]]) T(f, d, { v: 0.05, at: a, a: 0.03, f2: f * 0.95, to }); },
    canario(T, to) { const f = 3300 + Math.random() * 500; for (let i = 0; i < 9; i++) T(f + (i % 3) * 260, 0.05, { v: 0.022, at: i * 0.075, f2: f * 1.14, a: 0.008, to }); },
    joao(T, to) { for (let i = 0; i < 14; i++) T(2300 + i * 26, 0.05, { v: 0.026, at: i * (0.085 - i * 0.002), f2: 2000, a: 0.006, ty: 'triangle', to }); },
    querox(T, to) { for (let i = 0; i < 4; i++) T(1900, 0.1, { v: 0.018, at: i * 0.16, f2: 2450, a: 0.008, ty: 'sawtooth', to }); },
    coruja(T, to) { for (const [a, d] of [[0, 0.24], [0.42, 0.14], [0.6, 0.42]]) T(415, d, { v: 0.045, at: a, a: 0.04, f2: 385, to }); },
    curiango(T, to) { for (let i = 0; i < 3; i++) { T(1150, 0.1, { v: 0.022, at: i * 0.62, f2: 1250, a: 0.02, to }); T(1500, 0.2, { v: 0.026, at: i * 0.62 + 0.13, f2: 1050, a: 0.02, to }); } },
    grilo(T, to) { const f = 4100 + Math.random() * 500, n = 2 + (Math.random() * 3 | 0); for (let k = 0; k < n; k++) for (let i = 0; i < 3; i++) T(f, 0.032, { v: 0.02, at: k * 0.36 + i * 0.045, a: 0.008, to }); },
    perereca(T, to) { for (let i = 0; i < 3 + (Math.random() * 3 | 0); i++) T(980, 0.055, { v: 0.09, at: i * 0.3, f2: 640, a: 0.004, ty: 'triangle', to }); },
    sapo(T, to) { for (let i = 0; i < 12; i++) T(225, 0.05, { v: 0.1, at: i * 0.052, f2: 190, a: 0.008, ty: 'triangle', to }); }
  },
  canta(k, dx, dz, r) { const to = this.em(P.x + dx, P.z + dz, r || 26); if (to && !Grav.toca(k, { to, v: 0.8 })) this.CANTO[k](this.K.tone, to); },
  // a fogueira acesa mais perto: distância, ou nada
  brasa() { let b = 99; for (const e of Sitio.DE) if (e[0] === 'fogueira' || e[0] === 'fogueirao') { const d = dist(P.x, P.z, e[1], e[2]); if (d < b) b = d; } return b < 9 ? Math.max(0.1, b) : 0; },
  // ---------- o que se ouve agora ----------
  vale() { return this.K && S && S.set.snd && !S.set.sv && !document.hidden; },
  passo(dt) {
    if (!S || document.hidden || !this.liga()) return; const K = this.K; this.t += dt; const vo = !!Avo.on, den = Dentro.on && !vo && !Dentro.ar(), esc = den && !!Dentro.def.escuro, L = S.set.snd && !S.set.sv, tit = mode === 'title', x = P.x, z = P.z, ch = vo ? Avo.chuva * 1.4 : S.rain, h = vo ? Avo.h % 24 : S.time, es = Est.n(), noite = h < 5.4 || h >= 19.3, dia = !noite && !esc, at = K.ac.currentTime;
    // de porta fechada o mundo fica abafado; com o celular aberto, mais longe
    this.amb.gain.setTargetAtTime(!L || tit ? 0.0001 : (mode === 'phone' || sheetOn ? 0.38 : 0.8) * Snd.K().vol('ve'), at, 0.35); this.tampa.frequency.setTargetAtTime(den ? Dentro.on === 'mu_jardim' ? 5200 : Dentro.on === 'mu_aguas' ? 1300 : 620 : 16000, at, 0.25); if (!L) { for (const k in this.C) this.nivel(k, 0); Grav.cala(); return; } Grav.liga();
    const r = ch > 0.06 && !esc ? Math.min(1.2, ch) : 0, cid = !vo && !den && x > CID + 45 && x < 300, on = 0.5 + 0.5 * Math.sin(this.t * 0.31) * Math.sin(this.t * 0.13 + 1), fora = den ? 0.8 : 1;
    const G = Grav, cj = Math.min(1, r); { const a = G.laco('a_chuva', den ? cj * 0.16 : cj * 0.72), b = !den || G.laco('a_calha', cj * 0.6); if (!den) G.laco('a_calha', 0); this.nivel('chuva', a ? 0 : r * 0.1 * fora); this.nivel('gotas', a ? 0 : r * 0.2); this.nivel('telha', den && !b ? r * 0.7 : 0); }
    const vt = (0.03 + on * on * 0.27) * (es === 3 ? 1.5 : es === 2 ? 1.25 : 0.75) * (1 + r * 0.6) * (den ? 0.35 : 1), gv = esc ? (G.laco('a_vento', 0), 0) : G.laco('a_vento', vt); G.laco('a_mina', esc ? 0.6 : 0); this.nivel('vento', gv ? 0 : (0.02 + on * 0.045) * (es === 3 ? 1.7 : es === 2 ? 1.4 : 0.8) * (1 + r) * (esc ? 0.8 : den ? 0.5 : 1), esc ? 120 + on * 90 : 300 + on * 320); this.nivel('folhas', cid || den ? 0 : (0.003 + on * 0.012) * (es === 2 ? 1.6 : 1));
    // água: beira do rio e das lagoas, e a fonte da praça
    let ag = 0, fo = 0, cq = 0; if (!vo && !den && x < 300) { if (z < -40) cq = clamp(1 - dist(x, z, 46, -80) / 24, 0, 1); /* a cachoeira */ ag = clamp(1 - Math.max(0, margem(x, z)) / 11, 0, 1); if (Terreno.on && Lago.N[2]) ag = Math.max(ag, Lago.ouve(x, z)); if (Cresce.tem('praca')) { const f = dist(x, z, CID + 72.5, 22.6); fo = clamp(1 - f / 10, 0, 1); } } if (den && Dentro.on === 'mu_aguas') ag = 0.8; else if (den && Dentro.on === 'mu_jardim') ag = clamp(1 - dist(x - Dentro.X, z, 16, 3) / 16, 0.3, 1); const rio = Math.abs(x - 42.5) < 14; const gr = G.laco('a_rio', Math.max(ag * ag * (rio ? 0.62 : 0.24), fo * fo * 0.34, cq * cq * 1.05), 0.6); this.nivel('rio', gr ? 0 : ag * ag * (rio ? 0.13 : 0.06) * (0.85 + 0.15 * Math.sin(this.t * 1.7)), rio ? 760 : 520); this.nivel('fonte', gr ? 0 : Math.max(fo * fo * 0.08, cq * cq * 0.2));
    // cidade: rua ao longe e gente conversando no horário das lojas
    const mv = cid && h > 7 && h < 20.5 ? clamp(1 - Math.abs(z - 17) / 26, 0.2, 1) * (Feira.hoje() && h < 18 ? 1.5 : 1) * (1 - r * 0.7) : 0; this.nivel('rua', cid ? 0.05 : 0); const gg = G.laco('a_gente', Feira.on ? 0.4 : mv * 0.18, 1.2); this.nivel('gente', gg ? 0 : mv * (0.03 + 0.035 * Math.random()), 420 + Math.random() * 380, 0.25); G.laco('a_salao', Dentro.on === 'tempero' && Salao.on ? 0.55 : 0); { const bz = den || !(noite || h > 17.5) ? null : this.brasa(); G.laco('a_fogo', bz ? clamp(1 - bz / 9, 0, 1) * 0.65 : 0, 0.5); }
    // cigarra: só no calor da tarde do verão
    const ci = !vo && es === 1 && !esc && h > 11 && h < 18.6 && !r && !den ? 1 : 0, c1 = Math.max(0, Math.sin(this.t * 0.21)), c2 = Math.max(0, Math.sin(this.t * 0.17 + 2)); const gc = G.laco('a_cigarra', ci * (0.02 + c1 * c1 * c1 * 0.3) * (cid ? 0.4 : 1), 1.6); this.nivel('cigarra', gc ? 0 : ci * c1 * c1 * (cid ? 0.12 : 0.34)); this.nivel('cigarra2', gc ? 0 : ci * c2 * c2 * (cid ? 0.08 : 0.26)); const secos = 1 - Math.min(1, r * 1.6), gd = G.laco('a_dia', dia && !vo ? secos * (den ? 0.3 : 1) * (h < 9 ? 0.62 : h > 16.5 ? 0.42 : 0.3) * (es === 3 ? 0.4 : es === 0 ? 1.15 : 1) * (cid ? 0.4 : 1) : vo && dia ? secos * 0.5 : 0, 1.5), gn = G.laco('a_noite', noite && !esc ? (den ? 0.25 : 1) * (es === 3 ? 0.1 : 0.24 + (r > 0.1 ? 0.1 : 0) + ag * 0.2) * (cid ? 0.35 : 1) * (1 - Math.min(0.7, r * 0.7)) : 0, 1.5); G.laco('a_grilo', noite && !esc && es !== 3 ? secos * (den ? 0.12 : cid ? 0.18 : 0.34) : 0, 1.5);
    // pneu na terra e no asfalto
    { const q = P.veh && P.veh !== 'heli' && cars[P.veh] ? clamp(cars[P.veh].v / 10, 0, 1.2) : 0; this.nivel('pneu', q * (x < 47 ? 0.085 : 0.04) * (r ? 1.5 : 1), x < 47 ? 460 : 820, 0.2); }
    if (den || tit) return; const R = Math.random, lado = () => (R() < 0.5 ? -1 : 1) * (3 + R() * 11);
    // um bicho, um pássaro ou um sino por vez, com respiro entre eles
    if (!vo && this.h0 !== undefined && this.h0 < 18 && h >= 18 && h < 18.4) this.sino(); this.h0 = h; if (r > 0.62 && R() < dt * 0.02) this.trovao();
    if ((this.resp = (this.resp || 0) - dt) > 0) return; const resp = (a, b) => { this.resp = a + R() * b; };
    if (gd && dia && r < 0.35 && !cid && R() < dt * (h < 9 && !vo ? 0.05 : 0.018)) { this.canta('sabia', lado(), lado(), 24); resp(8, 8); return; } if (!gd && dia && r < 0.35 && !cid && R() < dt * (h < 9 ? 0.5 : h > 16.5 ? 0.3 : 0.16) * (es === 3 ? 0.4 : es === 0 ? 1.4 : 1)) { this.canta(pick(h < 9 ? ['sabia', 'bemtevi', 'canario', 'joao', 'rolinha'] : ['bemtevi', 'rolinha', 'canario', 'joao', 'querox']), lado(), lado()); resp(3, 5); return; }
    if (!gd && cid && dia && r < 0.35 && R() < dt * 0.08) { this.canta(pick(['rolinha', 'bemtevi', 'canario']), lado(), lado()); resp(6, 8); return; }
    if (noite && r < 0.5) { if (!gn && R() < dt * (es === 3 ? 0.5 : 1.5) * (cid ? 0.4 : 1)) this.canta('grilo', lado(), lado(), 22); if (!cid && R() < dt * (gn ? 0.018 : 0.05)) { this.canta(gn ? 'coruja' : pick(['coruja', 'curiango']), lado(), lado(), 30); resp(10, 10); return; } }
    if (!gn && (noite || r > 0.15) && ag > 0.05 && es !== 3 && R() < dt * 0.7) this.canta(pick(['sapo', 'perereca', 'perereca']), lado() * 0.7, lado() * 0.7, 18);
    if (!vo && dia && R() < dt * 0.09) { const L = S.animals.filter(a => { const m = animM[a.id]; return m && dist(x, z, m.x, m.z) < 11; }); if (L.length) { const a = pick(L), m = animM[a.id]; this.bicho(a.type, m.x, m.z); resp(9, 11); } }
  },
  trovao() { const K = this.K, to = this.amb; if (Grav.toca('trovao', { to, v: 0.6, r: 0.85 + Math.random() * 0.25 })) return; K.noise(3.2, 0.34, 95, 0.6, { f2: 42, to, a: 0.2 }); K.noise(2, 0.12, 190, 0.7, { at: 0.5, f2: 70, to, a: 0.15 }); },
  // o sino da capela, às seis da tarde: três toques, que da fazenda quase não se ouvem
  sino() { const a = this.K.ac, g = a.createGain(), d = Math.abs(P.x - 92); g.gain.value = 0.55 * clamp(1 - d / 130, 0, 1); if (g.gain.value < 0.02) return; g.connect(this.amb); setTimeout(() => g.disconnect(), 16000); if (Grav.tem('igreja')) { for (let i = 0; i < 3; i++) Grav.toca('igreja', { to: g, at: i * 1.7, v: 0.9 }); return; } for (let i = 0; i < 3; i++) { const at = i * 1.7; for (const [f, v, t] of [[392, 0.1, 2.6], [784, 0.06, 1.9], [942, 0.035, 1.4], [1176, 0.03, 1.1], [1568, 0.02, 0.7]]) this.K.tone(f, t, { v, at, a: 0.004, to: g }); } },
  // ---------- passos: cada chão tem o seu ----------
  chao() {
    const x = P.x, z = P.z; if (Dentro.on) return Dentro.on === 'casa' ? 'madeira' : 'pedra'; if (Avo.on) return 'terra'; if (tileAt(x, z) >= 0) return 'terra';
    if (Math.abs(x - 42.5) < 3.6 && Math.abs(z - ROAD_Z) < 2.2) return 'madeira'; if (x < 42 && z > 26.8 || Vale.dq && x > Vale.dq[0] && x < Vale.dq[2] && z > Vale.dq[1] && z < Vale.dq[3]) return 'madeira'; if (praiaW(x, z) > 0.4 || margem(x, z) < 1) return 'areia';
    const c = Sitio.chao(x, z); if (c) return c === 1 || c === 15 ? 'terra' : c === 4 || c === 9 || c === 14 ? 'madeira' : c === 6 ? 'areia' : 'pedra'; if (Math.abs(z - rz(x)) < meiaRua(x)) return x > 47.8 ? 'pedra' : 'terra'; if (x > CID + 46) for (const f of World.flats) if (x > f[0] && x < f[2] && z > f[1] && z < f[3]) return 'pedra'; return 'grama';
  },
  pisa() {
    const K = this.K; if (!K || S.set.sv) { Snd.play('passo'); return; } const r = 0.9 + Math.random() * 0.2, n = K.noise, c = this.chao(), v = 0.75 + Math.random() * 0.4; this.pe = !this.pe; if (Grav.tem('p_grama')) { Grav.toca({ madeira: 'p_madeira', pedra: 'p_pedra', areia: 'p_areia', terra: 'p_areia' }[c] || 'p_grama', { v: v * (c === 'terra' ? 0.8 : 1), r }); if (S.rain > 0.35 && !Dentro.on && !Avo.on && Math.random() < 0.5) Grav.toca('plim', { v: 0.18 * v, r: 1.3 }); return; }
    if (c === 'madeira') { K.tone(150 * r + (this.pe ? 14 : 0), 0.06, { v: 0.075 * v, f2: 105, ty: 'triangle' }); n(0.035, 0.05 * v, 900 * r, 1.2); } else if (c === 'pedra') { n(0.03, 0.075 * v, 1900 * r, 1.4); K.tone(300 * r, 0.03, { v: 0.018 * v, f2: 180 }); } else if (c === 'areia') n(0.13, 0.07 * v, 2300 * r, 0.6, { f2: 1200, a: 0.03 }); else if (c === 'terra') { n(0.06, 0.09 * v, 520 * r, 0.9); n(0.05, 0.02 * v, 2600 * r, 1); } else { n(0.09, 0.05 * v, 3300 * r, 0.7, { f2: 2000, a: 0.02 }); n(0.04, 0.05 * v, 480 * r, 1); }
    if (S.rain > 0.35 && !Dentro.on && !Avo.on) { n(0.11, 0.07 * v, 1500 * r, 1, { f2: 700, at: 0.02 }); }
  },
  // ---------- músicas: um tema para cada hora e lugar, com pausas para ouvir o vale ----------
  // m = [semitons a partir do dó central ou null, duração]; h = um acorde por compasso: [baixo, terça, quinta]; c = tempos por compasso
  TEMA: {
    manha: { b: 0.265, c: 8, jeito: 'dedilha', voz: 'viola', duo: 1, tr: 12, h: 'D D G A Bm G A D G D A D G D A D', m: [9, 2, 6, 1, 7, 1, 9, 2, 14, 2, 11, 2, 9, 1, 7, 1, 6, 4, 7, 2, 9, 1, 11, 1, 14, 2, 11, 2, 9, 6, null, 2, 18, 2, 16, 1, 14, 1, 11, 2, 14, 2, 11, 2, 9, 1, 11, 1, 7, 4, 4, 2, 6, 1, 7, 1, 9, 2, 13, 2, 14, 6, null, 2, 11, 3, 14, 1, 11, 2, 7, 2, 9, 3, 11, 1, 9, 2, 6, 2, 7, 2, 6, 2, 4, 2, 7, 2, 6, 6, null, 2, 11, 2, 14, 2, 19, 3, 18, 1, 18, 2, 16, 1, 14, 1, 9, 4, 7, 2, 11, 2, 9, 2, 13, 2, 14, 6, null, 2] },
    tarde: { b: 0.29, c: 6, jeito: 'valsa', voz: 'viola', duo: 1, tr: 0, h: 'G C G D Em C D G C G D G C G D G', m: [14, 3, 11, 3, 12, 2, 11, 1, 9, 3, 7, 2, 9, 1, 11, 3, 9, 5, null, 1, 7, 2, 9, 1, 11, 2, 14, 1, 16, 3, 14, 2, 12, 1, 11, 2, 9, 1, 6, 2, 9, 1, 7, 5, null, 1, 16, 3, 12, 3, 14, 2, 11, 1, 7, 3, 9, 2, 11, 1, 12, 2, 9, 1, 11, 5, null, 1, 16, 2, 18, 1, 19, 3, 14, 3, 11, 2, 14, 1, 12, 2, 9, 1, 6, 2, 9, 1, 7, 5, null, 1] },
    ocaso: { b: 0.36, c: 8, jeito: 'calmo', voz: 'flauta', tr: 0, h: 'Em C G D Am Em B Em', m: [11, 4, 16, 2, 14, 2, 12, 4, 11, 2, 9, 2, 11, 6, 14, 2, 9, 6, null, 2, 12, 4, 16, 2, 12, 2, 11, 4, 7, 2, 11, 2, 9, 2, 11, 2, 15, 2, 18, 2, 16, 6, null, 2] },
    noite: { b: 0.45, c: 8, jeito: 'calmo', voz: 'caixinha', tr: 0, h: 'C G Am F C G F C', m: [16, 4, 14, 2, 12, 2, 14, 6, null, 2, 12, 4, 11, 2, 9, 2, 9, 6, null, 2, 7, 2, 12, 2, 16, 4, 14, 4, 11, 4, 9, 4, 12, 2, 14, 2, 12, 6, null, 2] },
    centro: { b: 0.165, c: 8, jeito: 'choro', voz: 'flauta', tr: 0, h: 'C A Dm G C F G C C A Dm G F C G C', m: [null, 1, 7, 1, 16, 1, 14, 1, 12, 2, 7, 2, 13, 2, 16, 1, 19, 1, 16, 2, 13, 2, 14, 1, 17, 1, 21, 1, 17, 1, 14, 2, 9, 2, 11, 1, 14, 1, 17, 1, 14, 1, 11, 2, 7, 2, 16, 2, 12, 1, 7, 1, 16, 2, 14, 1, 12, 1, 9, 1, 12, 1, 17, 1, 21, 1, 19, 2, 17, 2, 16, 1, 14, 1, 11, 1, 7, 1, 9, 1, 11, 1, 14, 2, 12, 4, null, 4, 19, 2, 16, 1, 12, 1, 7, 2, 12, 2, 13, 1, 16, 1, 21, 2, 19, 1, 16, 1, 13, 2, 17, 2, 14, 1, 9, 1, 17, 1, 16, 1, 14, 2, 11, 2, 14, 2, 19, 2, 17, 2, 21, 1, 17, 1, 12, 2, 9, 1, 12, 1, 17, 2, 16, 2, 19, 1, 16, 1, 12, 2, 7, 2, 14, 1, 11, 1, 7, 1, 11, 1, 14, 2, 11, 2, 12, 4, null, 4] },
    chuva: { b: 0.38, c: 6, jeito: 'calmo', voz: 'caixinha', tr: 0, h: 'Am F C G Am F G C', m: [16, 3, 12, 3, 9, 2, 12, 1, 14, 3, 16, 5, null, 1, 14, 3, 11, 3, 12, 2, 11, 1, 9, 3, 9, 2, 12, 1, 17, 3, 14, 3, 11, 3, 12, 5, null, 1] }
  },
  AC: { C: [0, 4, 7], Dm: [2, 5, 9], D: [2, 6, 9], Em: [4, 7, 11], F: [5, 9, 12], G: [7, 11, 14], A: [9, 13, 16], Am: [9, 12, 16], B: [11, 15, 18], Bm: [11, 14, 18] }, mu: null,
  qual() { const h = S.time, d = Dentro.on; if (S.rain > 0.45 && h > 6) return 'chuva'; if (h < 5.5 || h >= 19.8) return 'noite'; if (h >= 17) return 'ocaso'; if (P.x > CID + 45 || d && d !== 'casa') return 'centro'; return h < 11 ? 'manha' : 'tarde'; },
  passos(T) { if (T.s) return; T.H = T.h.split(' ').map(k => this.AC[k]); T.s = []; for (let i = 0; i < T.m.length; i += 2) { T.s.push([T.m[i], T.m[i + 1]]); for (let j = 1; j < T.m[i + 1]; j++) T.s.push(null); } },
  sopra(f, d, at, v, to) { const K = this.K, a = K.ac, t = a.currentTime + at, g = a.createGain(), l = a.createOscillator(), h = a.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.05); g.gain.setValueAtTime(v * 0.86, t + Math.max(0.06, d - 0.09)); g.gain.linearRampToValueAtTime(0.0001, t + d); l.frequency.value = 5.2; h.gain.setValueAtTime(0, t); h.gain.linearRampToValueAtTime(f * 0.006, t + Math.min(0.5, d)); l.connect(h); for (const [m, k, ty] of [[1, 1, 'sine'], [2, 0.16, 'sine'], [1, 0.12, 'triangle']]) { const o = a.createOscillator(), q = a.createGain(); o.type = ty; o.frequency.value = f * m; h.connect(o.frequency); q.gain.value = k; o.connect(q); q.connect(g); o.start(t); o.stop(t + d + 0.03); } l.start(t); l.stop(t + d + 0.03); g.connect(to); g.connect(K.rev); },
  viola(f, at, v, to, d) { const T = this.K.tone; T(f, d || 1, { v, at, to, a: 0.003, ty: 'triangle', rev: true }); T(f * 1.004, (d || 1) * 0.8, { v: v * 0.5, at: at + 0.006, to, a: 0.003, ty: 'triangle' }); T(f * 2.006, 0.3, { v: v * 0.3, at, to, a: 0.002 }); },
  // a segunda voz da dupla caipira: uma terça abaixo, dentro do acorde
  terca(n, A) { let b = null; for (let o = -24; o <= 24; o += 12) for (const c of A) { const q = c + o; if (q <= n - 3 && q >= n - 5 && (b === null || q > b)) b = q; } return b === null ? n - 12 : b; },
  toca(next, ac) { // chamada pela música de audio.js: agenda até 0,6 s à frente e devolve onde parou
    if (!this.liga()) return next; const mus = this.K.mus, T0 = this.K.tone, hz = n => 261.63 * Math.pow(2, n / 12), M = this.mu || (this.mu = { k: '', i: 0, v: 0 });
    while (next < ac.currentTime + 0.6) {
      const q = this.qual(), D = this.TEMA[M.k]; if (!D || (q !== M.k && M.i % D.c === 0)) { if (D) next += 1.3; M.k = q; M.i = 0; M.v = 0; this.passos(this.TEMA[q]); continue; }
      const es = Est.n(), inv = es === 3, tr = (inv ? -2 : es === 0 ? 2 : 0), b = D.b * (inv ? 1.08 : 1), n = D.s.length, i = M.i, c = i % D.c, A = D.H[(i / D.c | 0) % D.H.length], at = next - ac.currentTime, s = D.s[i], hum = () => at + Math.random() * 0.014, dn = Dentro.on === 'casa' ? 0.7 : 1, baixo = hz(A[0] - 24 + tr), acorde = (v, d, o) => { for (const k of A) T0(hz(k + (o || 0) + tr), d, { v, at, to: mus, ty: 'triangle', a: 0.012 }); };
      if (D.jeito === 'dedilha') { if (c === 0 || c === 5) this.viola(baixo, at, (c ? 0.07 : 0.11) * dn, mus, 1.1); const o = [0, 2, 1, 2, 0, 2, 1, 2][c]; if (c) this.viola(hz(A[o] - 12 + tr), hum(), 0.038 * dn, mus, 0.6); if (es === 1 && c % 2) T0(5400, 0.04, { v: 0.006, at, to: mus, ty: 'triangle', a: 0.002 }); }
      else if (D.jeito === 'valsa') { if (c === 0) T0(baixo, b * 2.6, { v: 0.13 * dn, at, to: mus, ty: 'triangle', a: 0.02 }); if (c === 2 || c === 4) acorde(0.024 * dn, b * 1.4, -12); if (c === 3 || c === 5) this.viola(hz(A[c === 3 ? 1 : 2] - 12 + tr), hum(), 0.03 * dn, mus, 0.5); }
      else if (D.jeito === 'choro') { if (c === 0 || c === 4) T0(hz((c ? A[2] - 12 : A[0]) - 24 + tr), 0.22, { v: 0.11, at, to: mus, ty: 'triangle', a: 0.006 }); if (c === 2 || c === 5 || c === 7) acorde(0.018, 0.08, -12); T0(c % 4 === 2 ? 4600 : 6200, c % 4 === 2 ? 0.07 : 0.03, { v: c % 4 === 2 ? 0.01 : 0.005, at, to: mus, ty: 'triangle', a: 0.002 }); }
      else { if (c === 0) { T0(baixo, b * D.c * 0.95, { v: 0.09 * dn, at, to: mus, ty: 'triangle', a: 0.08 }); for (const k of A) T0(hz(k - 12 + tr), b * D.c, { v: 0.016 * dn, at, to: mus, ty: 'triangle', a: 0.5 }); } else if (c % 2 === 0) this.viola(hz(A[(c / 2) % 3] - 12 + tr), hum(), 0.034 * dn, mus, 0.9); }
      // a primeira volta apresenta o tema; a segunda traz a outra voz
      if (s && s[0] !== null) { const f = hz(s[0] + tr), d = s[1] * b; if (D.voz === 'viola') { this.viola(f, hum(), 0.085 * dn, mus, 0.7 + d * 0.5); if (D.duo && M.v) this.viola(hz(this.terca(s[0], A) + tr), hum(), 0.05 * dn, mus, 0.6 + d * 0.5); } else if (D.voz === 'flauta') { this.sopra(f, d * 0.94, at, (D.jeito === 'choro' ? 0.034 : 0.046) * dn, mus); if (M.v && D.jeito === 'calmo') this.viola(f / 2, hum(), 0.04 * dn, mus, 1); } else { T0(f * 2, 0.9 + d * 0.5, { v: 0.04 * dn, at: hum(), to: mus, a: 0.002, rev: true }); T0(f * 5.4, 0.12, { v: 0.006 * dn, at, to: mus, a: 0.001 }); if (M.v && s[1] > 3) T0(hz(this.terca(s[0], A) + tr) * 2, 1, { v: 0.02 * dn, at: at + b, to: mus, a: 0.002, rev: true }); } }
      next += b; if (++M.i >= n) { M.i = 0; if (M.v) { next += { noite: 16, ocaso: 9, chuva: 10 }[M.k] || 13; M.v = 0; } else M.v = 1; } // depois de duas voltas, o vale fala sozinho um pouco
    } return next;
  }
};
setInterval(() => { try { Som.passo(0.3); } catch (e) { } }, 300);
document.addEventListener('visibilitychange', () => { const K = Som.K; if (!K) return; if (document.hidden) K.ac.suspend().catch(() => { }); else K.ac.resume().catch(() => { }); });
