'use strict';
// ============================================================
// entrar.js: entrar e sair com movimento, em veículos e em portas
//   Embarca: a pessoa anda até o veículo e sobe, e ele cede um pouco com o peso. Na hora de descer, ela sai pelo mesmo lugar. Nas portas, ela caminha até o batente
//     Só o desenho faz o caminho: quem dirige já está dirigindo e quem desce já pode andar. Ninguém espera nada
//   Iris: a tela que se fecha em volta de quem joga ao passar por uma porta e se abre em volta dela do outro lado. Quem chama é Dentro.troca
//     Dormir, viajar e visitar continuam com o escurecer de sempre (#fade), e lugar grande, com a tela de carregamento (Travessia)
//   Nada disto é salvo
// ============================================================
const Embarca = {
  o: null, B: {},
  // onde fica quem dirige um veículo fechado: a pessoa some ali dentro
  cabine(id) { const g = cars[id].g, q = caixaDe(id), z = GRANDE[id] ? q.cz + q.b * 0.62 : id === 'colheitadeira' ? 0.7 : 0.1, s = Math.sin(g.rotation.y), c = Math.cos(g.rotation.y); return [g.position.x + s * z, g.position.y - 0.35, g.position.z + c * z]; },
  sobe(id, ab) { this.o = { k: 1, id, a: [P.x, 0, P.z], t: 0, T: 0.36, ab: !!ab }; }, // ab: veículo aberto, em que a pessoa aparece sentada
  // chamada antes de a pessoa mudar de lugar: guarda de onde ela sai
  de(id) { const p = P.body.g.position; return P.body.g.visible ? [p.x, p.y, p.z] : this.cabine(id); },
  desce(id, a) { this.o = { k: 2, id, a, t: 0, T: 0.32, ab: a[1] > 0 }; this.pesa(id, 0.6); },
  // d: o batente da porta, ou nada, quando quem joga não está na frente de uma
  porta(d) { if (!d) return; this.o = { k: 3, a: [P.x, 0, P.z], d, t: 0, T: clamp(dist(P.x, P.z, d[0], d[1]) / 4.6, 0.2, 0.4) }; },
  daPorta(d) { this.o = d && dist(P.x, P.z, d[0], d[1]) < 3.4 ? { k: 2, a: [d[0], 0, d[1]], t: 0, T: 0.42 } : null; },
  batente() { const o = nearPoi(); if (o && !P.veh) return [o.x, Math.min(o.z, P.z) - 1.1]; return blocked(P.x, P.z - 1.1, 0.2) ? [P.x, P.z - 0.9] : null; },
  pesa(id, f) { this.B[id] = { t: 0, f: f || 1 }; },
  passo(dt) {
    for (const id in this.B) { const q = this.B[id], c = cars[id]; q.t += dt; if (!c || q.t > 0.55) { delete this.B[id]; if (c && P.veh !== id) c.body.position.y = 0; continue; } const w = -Math.sin(q.t * 17) * Math.exp(-q.t * 6.5) * 0.085 * q.f; c.body.position.y = (P.veh === id ? c.body.position.y : 0) + w; }
    const o = this.o; if (!o) return; const b = P.body, g = b && b.g; if (!g || (o.k === 1 ? P.veh !== o.id || !cars[o.id] : o.k === 2 ? P.veh || (Dentro.on && !o.dn) || Dentro.senta || b.sit : mode !== 'fade')) { this.fim(); return; }
    o.t += dt; const u = Math.min(1, o.t / o.T), e = u * u * (3 - 2 * u);
    if (o.k === 1) {
      const q = o.ab ? [g.position.x, g.position.y, g.position.z] : this.cabine(o.id), sen = o.ab && u > 0.62, ry = Math.atan2(q[0] - o.a[0], q[2] - o.a[2]); g.visible = true; b.sit = sen; if (!sen) { b.anim(dt, 0.9); g.rotation.y = ry; }
      g.position.set(lerp(o.a[0], q[0], e), lerp(o.a[1], q[1], o.ab ? e : e * e) + (o.ab ? Math.sin(u * Math.PI) * 0.2 : 0), lerp(o.a[2], q[2], e)); if (u >= 1) { this.pesa(o.id, 1); this.fim(); }
    } else if (o.k === 2) {
      if (P.v < 0.2 && b.act <= 0) { b.anim(dt, 0.9); g.rotation.y = Math.atan2(P.x - o.a[0], P.z - o.a[2]); } g.visible = true;
      g.position.set(lerp(o.a[0], P.x, e), lerp(o.a[1], 0, e) + (o.ab ? Math.sin(u * Math.PI) * 0.16 : 0), lerp(o.a[2], P.z, e)); if (u >= 1) this.fim();
    } else { g.position.set(lerp(o.a[0], o.d[0], u), 0, lerp(o.a[2], o.d[1], u)); g.rotation.y = Math.atan2(o.d[0] - o.a[0], o.d[1] - o.a[2]); b.anim(dt, u < 1 ? 0.95 : 0); }
  },
  fim() { const o = this.o; this.o = null; if (!o || o.k !== 1) return; const s = !!P.veh && o.ab; P.body.sit = s; P.body.g.visible = !P.veh || s; },
};
const Iris = {
  e: null, c: null, on: 0, t: 0, n: 0, r: 0, f: null, U: 4, COR: '#1a1016', BEIRA: 'rgba(26,16,22,.55)',
  tela() {
    if (!this.e) { const e = this.e = document.createElement('canvas'); e.id = 'iris'; this.c = e.getContext('2d'); $('stage').insertBefore(e, $('fade')); } const e = this.e, w = Math.ceil(Stage.w / this.U), h = Math.ceil(Stage.h / this.U); if (e.width !== w || e.height !== h) { e.width = w; e.height = h; e.style.width = w * this.U + 'px'; e.style.height = h * this.U + 'px'; } return e;
  },
  // onde a pessoa aparece agora, em quadradinhos, e o raio que deixa a tela toda à vista
  foco() { const g = P.body && P.body.g, v = g && g.visible && !P.veh, q = PX.toScreen(v ? g.position.x : P.x, 0.8, v ? g.position.z : P.z), W = this.e.width, H = this.e.height, x = clamp(q[0] / this.U, 0, W), y = clamp(q[1] / this.U, 0, H); return [x, y, Math.hypot(Math.max(x, W - x), Math.max(y, H - y)) + 4]; },
  // f acontece com a tela toda fechada
  fecha(f) { const ja = this.on; this.tela(); this.f = f; this.t = ja ? this.t : 0; if (ja !== 1) this.t = 0; this.on = 1; this.e.style.display = 'block'; this.risca(ja ? this.r : 1e4); },
  risca(r) {
    this.r = r; const c = this.c, W = this.e.width, H = this.e.height, [x, y] = this.p || this.foco(); c.clearRect(0, 0, W, H); if (r >= 1e4) return; c.fillStyle = this.COR; c.fillRect(0, 0, W, H); if (r <= 0) return;
    for (let j = 0; j < H; j++) { const d = Math.abs(j + 0.5 - y), a = r + 2 > d ? Math.round(Math.sqrt((r + 2) * (r + 2) - d * d)) : 0, b = r > d ? Math.round(Math.sqrt(r * r - d * d)) : 0, X = Math.round(x); if (!a) continue; c.clearRect(X - a, j, a * 2, 1); if (a > b) { c.fillStyle = this.BEIRA; c.fillRect(X - a, j, a - b, 1); c.fillRect(X + b, j, a - b, 1); } }
  },
  passo(dt) {
    const n = performance.now(), d = clamp((n - this.n) / 1000, 0, 0.12); this.n = n; if (!this.on) return; this.tela(); this.t += d || dt; /* o relógio de verdade: em aparelho lento, a porta não pode demorar o dobro */ const q = this.p = this.foco(), M = q[2], m = Math.max(60, Stage.h * 0.13) / this.U;
    if (this.on === 1) { // fecha depressa, espera um instante em volta da pessoa e some
      const u = this.t / 0.46; if (u < 1) { const a = clamp(u / 0.62, 0, 1), k = 1 - (1 - a) * (1 - a), r = u < 0.8 ? lerp(M, m, k) : m * (1 - (u - 0.8) / 0.2); this.risca(Math.min(r, this.r)); return; }
      this.risca(0); this.on = 2; this.t = 0; const f = this.f; this.f = null; try { if (f) f(); } catch (e) { console.error(e); if (mode === 'fade') mode = 'play'; } return;
    }
    if (this.on === 2) { if (this.t < 0.08) return; this.on = 3; this.t = 0; } // um respiro: o lugar novo acabou de ser montado
    const u = this.t / 0.44; if (u >= 1) { this.on = 0; this.p = null; this.r = 1e4; this.e.style.display = 'none'; return; } this.risca(u < 0.3 ? m * smooth(0, 0.3, u) : lerp(m, M, Math.pow((u - 0.3) / 0.7, 1.7)));
  },
};
