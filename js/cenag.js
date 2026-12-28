'use strict';
// ============================================================
// cenag.js — as cenas dos quatro grandes da mata (3.39): a chegada de cada um, com o rosto desenhado, e a despedida
//   Cada cena é uma lista de planos: [segundos, (q, t, u) => desenho]. t: segundos dentro do plano · u: de 0 a 1
//   Os rostos ficam em icones/cara_<nome>.png, pintados por arte/gera.js: cinco quadros por fileira. O número de cada quadro está em QD
//   O fundo são as camadas pintadas do próprio trecho (Selva), com a luz e a chuva da hora
//   Pular: o botão, Enter, espaço ou Esc, A ou B do controle, OK ou Voltar do controle remoto. Se o rosto não chegou, vale a cena de antes
// ============================================================
const CenaG = {
  on: null, H: 270, I: {}, FO: {}, FU: {}, tm: null, viu: {},
  // largura e altura de um quadro · olhos: [x, y, raio x, raio y] · luz do olho
  QD: {
    queixo: { w: 375, h: 270, o: [[178, 111, 21, 15]], c: '#ff9a3c', l: 6 }, toco: { w: 450, h: 225, o: [[262, 82, 25, 20]], c: '#ffd23c' },
    trovao: { w: 384, h: 294, o: [[146, 146, 20, 15], [240, 146, 20, 15]], c: '#ff9a3c', l: 26 }, dona: { w: 384, h: 300, o: [[145, 132, 20, 13], [239, 132, 20, 13]], c: '#d8f04c', l: 62 } },
  chama(k) { if (this.I[k]) return; this.I = {}; const o = this.I[k] = { im: new Image(), ok: 0 }; o.im.onload = () => { o.ok = 1; }; o.im.onerror = () => { delete this.I[k]; }; o.im.src = `icones/cara_${k}.png?v=1`; },
  // troca: vai para o trecho seguinte, e o rosto de lá já está chegando
  solta(troca) { if (this.on) this.fecha(1); if (!troca) this.I = {}; this.FO = {}; this.FU = {}; this.tm = this.eu = null; },
  // a janela do convite está aberta: hora boa de deixar tudo pronto, para a cena não engasgar
  apronta(k) { this.fundoDe(GRANDES[k].t - 1); for (let i = 0; i < 3; i++) this.nuvem(i); if (k === 'trovao') this.pessoa(); for (const id of k === 'queixo' ? ['queixo', 'cateto'] : k === 'trovao' ? ['trovao'] : []) this.folha(id); },
  folha(id) { const f = Fera.G[id]; return this.FO[id] || (f ? this.FO[id] = Travessia.folha(f.d, f.W, f.H) : null); },
  pronta(k) { return !!(this.I[k] && this.I[k].ok); },
  // o rosto para as janelas: n é o quadro, e a sombra vai de 0 a 1
  retrato(k, n, so) { if (!this.pronta(k)) return ''; const Q = this.QD[k], c = document.createElement('canvas'), x = c.getContext('2d'); c.width = Q.w; c.height = Q.h; this.quadro(x, k, n); if (so) { x.globalCompositeOperation = 'source-atop'; x.fillStyle = `rgba(10,14,22,${so})`; x.fillRect(0, 0, Q.w, Q.h); x.globalCompositeOperation = 'source-over'; this.olho(x, k, n, 0, 0, 1); } return c.toDataURL(); },
  quadro(x, k, n) { const Q = this.QD[k]; x.drawImage(this.I[k].im, (n % 5) * Q.w, (n / 5 | 0) * Q.h, Q.w, Q.h, 0, 0, Q.w, Q.h); },

  // ---------- abrir, andar e fechar ----------
  // fim: 0 na chegada e 1 na despedida · curta: já viveu esta cena · f: o que vem depois. Devolve falso se não der para mostrar
  abre(k, fim, curta, f) {
    const G = GRANDES[k]; if (this.on || !this.pronta(k) || Dentro.on !== 'mata') return false; stopAll(); mode = 'fade'; let e = $('cgr');
    if (!e) { e = document.createElement('div'); e.id = 'cgr'; e.innerHTML = `<canvas></canvas><div class="cgn"><h2></h2><p></p></div><button class="cgp" type="button">Pular</button>`; $('stage').appendChild(e); e.querySelector('.cgp').addEventListener('click', () => this.pula()); }
    e.querySelector('h2').textContent = fim ? '' : G.nm; e.querySelector('p').textContent = fim ? G.vi : G.ds; e.className = fim ? 'fim' : ''; e.hidden = false; void e.offsetWidth; e.classList.add('on');
    const L = this[fim ? 'SAI' : 'VEM'][k](curta), o = this.on = { k, e, L, f, i: 0, t: 0, T: 0, n: G.t - 1, ev: {}, fa: Paisa.fase(S.time), fim }; this.fundoDe(o.n); this.espera(); requestAnimationFrame(() => this.roda()); return o;
  },
  espera() { Pad.cap = i => { if (!this.on) return; if (i === 0 || i === 1 || i === 9) this.pula(); if (this.on) this.espera(); }; },
  pula() { const o = this.on; if (o && o.T > 0.7) this.fecha(); },
  fecha(ja) { const o = this.on; if (!o) return; this.on = null; Pad.cap = null; mode = 'play'; Ctx = { k: '' }; stepCam(0, true); o.e.classList.remove('on'); setTimeout(() => { if (!this.on) { o.e.hidden = true; const c = o.e.querySelector('canvas'); c.width = c.height = 1; } }, ja ? 0 : 320); if (!ja && o.f) o.f(); },
  tapa() { return !!this.on && this.on.T > 0.3; },
  roda() {
    const o = this.on; if (!o) return; const w = performance.now(), dt = Math.min(0.08, (w - (o.u || w)) / 1000); o.u = w; o.t += dt; o.T += dt; while (o.i < o.L.length && o.t >= o.L[o.i][0]) { o.t -= o.L[o.i][0]; o.i++; o.ev = {}; } if (o.i >= o.L.length) { this.fecha(); return; }
    try { this.pinta(o, dt); } catch (e) { console.warn('cena', e); this.fecha(); return; } requestAnimationFrame(() => this.roda());
  },
  pinta(o, dt) {
    const c = o.e.querySelector('canvas'), H = this.H, W = Math.max(340, Math.round(H * viewW / viewH)), x = c.getContext('2d'); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } x.imageSmoothingEnabled = false; o.x = x; o.W = W;
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; const L = o.L[o.i], al = W < 470; if (al) x.setTransform(1, 0, 0, 1, 0, -20); L[1](o, o.t, o.t / L[0]); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
    if (S.rain) this.chuva(o); const y = Math.round(27 * this.s(o.T / 0.35)); x.fillStyle = '#0a0706'; x.fillRect(0, 0, W, y); const b = al ? y * 2.2 | 0 : y; x.fillRect(0, H - b, W, b);
  },
  // uma vez só, quando o plano passa daquela hora
  ja(o, at, f) { const k = 'e' + at; if (o.t >= at && !o.ev[k]) { o.ev[k] = 1; f(); } },
  som(o, at, n, bz) { this.ja(o, at, () => { if (n) Snd.play(n); if (bz) buzz(bz); }); },
  // o nome e a frase: ao lado do rosto em tela larga, na faixa de baixo em tela quadrada
  nome(o, at, p) {
    this.ja(o, at, () => {
      const E = o.e, n = E.querySelector('.cgn'), h = n.firstChild, q = p || (o.W < 470 ? 'meio' : 'lado'), l = q === 'lado'; n.style.width = l ? `${Math.round((this.lx(o, 0) + this.QD[o.k].l) * viewW / o.W)}px` : ''; h.style.fontSize = ''; E.classList.toggle('alta', o.W < 470); E.classList.add(q);
      if (l && h.scrollWidth > h.clientWidth) h.style.fontSize = `${Math.floor(parseFloat(getComputedStyle(h).fontSize) * h.clientWidth / h.scrollWidth)}px`; void n.offsetWidth; E.classList.add('nm');
    });
  },
  s: v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); },
  // quadros numa lista, a tantos por segundo; o último fica
  fila: (L, t, v) => L[clamp(t * v | 0, 0, L.length - 1)],

  // ---------- as peças de desenho ----------
  fundoDe(n) { const s = Selva.acha(n), F = this.FU; if (F.n === n || !s) return; this.FU = { n, s, a: s.d0 ? Travessia.folha(s.d0, 768, Selva.HF) : null, b: s.d1 ? Travessia.folha(s.d1, 768, Selva.HF) : null }; },
  LUZ: ['', '#ffd0b4', '#7088cc'],
  // vx: quanto o chão andou · dy: desce o cenário · es: escurece · f: o que passa entre as árvores e a beira da trilha
  fundo(o, vx, dy, es, f) {
    const { x, W, n } = o, H = this.H, F = this.FU, s = F.s, faixa = (c, v, y) => { const a = ((Math.round(vx * v) % 768) + 768) % 768; for (let i = -a; i < W + 8; i += 768) x.drawImage(c, i, y); }; x.fillStyle = '#' + Selva.CEU[n].ce[1].toString(16).padStart(6, '0'); x.fillRect(-8, -8, W + 16, H + 16); const y0 = Math.round(dy || 0) - 30;
    if (F.a) { faixa(F.a, 0.14, 196 - Selva.HF + y0); faixa(F.b, 0.34, 196 - Selva.HF + y0); } const L = s && s.fxOk && s.fx; if (L) { faixa(L[0], 0.6, y0); Travessia.feixes(x, W, n, o.fa, o.T * 1000); if (f) { this.luz(o); f(); } faixa(L[1], 0.84, y0); faixa(L[2], 1, y0); } else if (f) f(); this.luz(o); if (es) { x.fillStyle = `rgba(6,10,18,${es})`; x.fillRect(-8, -8, W + 16, H + 16); }
  },
  luz(o) { if (!o.fa) return; const x = o.x; x.globalCompositeOperation = 'multiply'; x.fillStyle = this.LUZ[o.fa]; x.fillRect(-8, -8, o.W + 16, this.H + 16); x.globalCompositeOperation = 'source-over'; },
  // plantas bem perto da câmera, no escuro
  frente(o, vx, y, a) { const s = this.FU.s, L = s && s.fxOk && s.fx; if (!L) return; const x = o.x, q = ((Math.round(vx * 1.7) % 768) + 768) % 768; x.globalAlpha = a === undefined ? 1 : a; for (let i = -q; i < o.W + 8; i += 768) x.drawImage(L[3], i, y); x.globalAlpha = 1; },
  tela(w, h) { const c = this.tm || (this.tm = document.createElement('canvas')); if (c.width < w || c.height < h) { c.width = Math.max(c.width, w); c.height = Math.max(c.height, h); } const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, c.width, c.height); x.imageSmoothingEnabled = false; return x; },
  // o rosto. so: sombra, de 0 a 1 · lx: até onde a luz já chegou, em pontos (para revelar de lado)
  cara(o, n, X, Y, so, lx) {
    const Q = this.QD[o.k], t = this.tela(Q.w, Q.h); this.quadro(t, o.k, n); t.globalCompositeOperation = 'source-atop'; if (o.fa) { t.globalCompositeOperation = 'multiply'; t.fillStyle = ['', '#ffdcc8', '#94a6dc'][o.fa]; t.fillRect(0, 0, Q.w, Q.h); t.globalCompositeOperation = 'destination-in'; this.quadro(t, o.k, n); t.globalCompositeOperation = 'source-atop'; } if (so > 0) { t.fillStyle = `rgba(7,11,20,${clamp(so, 0, 1)})`; if (lx === undefined) t.fillRect(0, 0, Q.w, Q.h); else for (let i = 0; i < 4; i++) { t.beginPath(); const a = lx + i * 26; t.moveTo(a, 0); t.lineTo(Q.w, 0); t.lineTo(Q.w, Q.h); t.lineTo(a - 90, Q.h); t.fillStyle = `rgba(7,11,20,${so * [0.3, 0.45, 0.6, 0.9][i]})`; t.fill(); } }
    o.x.drawImage(this.tm, 0, 0, Q.w, Q.h, Math.round(X), Math.round(Y), Q.w, Q.h);
  },
  // só os olhos, acesos no escuro. a: força · ab: o quanto estão abertos, de 0 a 1
  olho(x, k, n, X, Y, a, ab) {
    if (ab === undefined) ab = 1; if (a <= 0 || ab < 0.12) return; const Q = this.QD[k], t = this.tela(Q.w, Q.h); X = Math.round(X); Y = Math.round(Y); for (const [i, j, r, s] of Q.o) { t.beginPath(); t.ellipse(i, j, r, s * ab, 0, 0, 7); t.fill(); } t.globalCompositeOperation = 'source-in'; this.quadro(t, k, n); x.globalAlpha = a; x.drawImage(this.tm, 0, 0, Q.w, Q.h, X, Y, Q.w, Q.h);
    let b = this.BR; if (!b || b.k !== k) { const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = 64; const d = g.createRadialGradient(32, 32, 3, 32, 32, 32); d.addColorStop(0, Q.c + '66'); d.addColorStop(0.35, Q.c + '30'); d.addColorStop(1, Q.c + '00'); g.fillStyle = d; g.fillRect(0, 0, 64, 64); b = this.BR = { k, c }; }
    x.globalCompositeOperation = 'lighter'; x.globalAlpha = a * ab; for (const [i, j, r, s] of Q.o) x.drawImage(b.c, X + i - r * 2.6 | 0, Y + j - s * 2.8 | 0, r * 5.2 | 0, s * 5.6 | 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
  },
  // um bicho inteiro, em silhueta. v: tamanho · es: -1 virado para a esquerda
  vulto(o, id, n, X, Y, v, es, so) { const f = Fera.G[id]; if (!f) return; const c = this.folha(id), t = this.tela(f.w, f.h), x = o.x; t.drawImage(c, (n % 5) * (f.w + 2), (n / 5 | 0) * (f.h + 2), f.w, f.h, 0, 0, f.w, f.h); t.globalCompositeOperation = 'source-atop'; t.fillStyle = `rgba(7,11,18,${so})`; t.fillRect(0, 0, f.w, f.h); x.save(); x.translate(Math.round(X), Math.round(Y)); if (es < 0) x.scale(-1, 1); x.drawImage(this.tm, 0, 0, f.w, f.h, -Math.round(f.w * v / 2), -Math.round(f.h * v), f.w * v, f.h * v); x.restore(); },
  // quem joga, de costas, da cintura para cima, com a roupa de agora
  pessoa() {
    if (!this.eu) { if (!Thumb.r) thumbInit(); const T = Thumb, p = new Person(S.look, S.wear), g = new THREE.Group(); g.add(p.g); p.g.rotation.y = Math.PI - 0.35; p.vivo = 1; for (let i = 0; i < 6; i++) p.anim(0.05, 0); T.c.position.set(0, 1.55, 5.4); T.c.lookAt(0, 1.42, 0); T.c.near = 1; T.c.far = 30; T.c.fov = 20; T.c.updateProjectionMatrix(); T.s.add(g); const n = U.night.value, e = U.est.value.clone(); U.night.value = 0; U.est.value.set(0, 0, 0, 0); T.r.render(T.s, T.c); U.night.value = n; U.est.value.copy(e); T.s.remove(g); this.eu = pixelate(T.r.domElement, 176, [0, 0, THN]); }
    return this.eu;
  },
  costas(o, X, Y, so) {
    const c = this.pessoa(), t = this.tela(c.width, c.height); t.drawImage(c, 0, 0); t.globalCompositeOperation = 'source-atop'; t.fillStyle = `rgba(8,12,22,${so})`; t.fillRect(0, 0, c.width, c.height); o.x.drawImage(this.tm, 0, 0, c.width, c.height, Math.round(X), Math.round(Y), c.width, c.height);
  },
  // folhas no vento. A: quantas · vx, vy: pontos por segundo · t0: quando começou
  folhas(o, A, vx, vy, t0, X, Y) { const t = o.t - (t0 || 0); if (t < 0) return; const x = o.x, C = MATAT[o.n].c, W = o.W; for (let i = 0; i < A; i++) { const r = i * 0.6180339 % 1, q = i * 0.7548776 % 1, v = 0.6 + r * 0.8, px = X === undefined ? ((r * W + vx * v * t) % (W + 20) + W + 20) % (W + 20) - 10 : X + (r - 0.5) * 90 + vx * v * t * (0.4 + q), py = Y === undefined ? ((q * 220 + vy * v * t + Math.sin(t * 5 + i) * 5) % 230 + 230) % 230 + 20 : Y + (q - 0.5) * 120 + (q - 0.45) * vy * 3 * t + Math.sin(t * 7 + i) * 3; x.fillStyle = '#' + (C[i % 3] || 0x5a8a3a).toString(16).padStart(6, '0'); const w = 3 + i % 3, d = (t * 9 + i | 0) % 3; if (d === 0) { x.fillRect(px | 0, py | 0, w, 1); x.fillRect((px | 0) + 1, (py | 0) + 1, w - 1, 1); } else if (d === 1) x.fillRect(px | 0, py | 0, 2, 2); else { x.fillRect(px | 0, py | 0, 1, w); x.fillRect((px | 0) + 1, (py | 0) + 1, 1, w - 1); } } },
  // terra no ar, rente ao chão: nuvens de pontos, cheias no meio e furadas na beirada
  nuvem(i) {
    const L = this.NU || (this.NU = []); if (L[i]) return L[i]; const c = document.createElement('canvas'), x = c.getContext('2d'), w = c.width = 92, h = c.height = 40, B = []; for (let k = 0; k < 7; k++) { const r = 8 + (k * 5 + i * 7) % 8; B.push([14 + k * 10.5, h - 4 - r * 0.7 - (3 - Math.abs(k - 3)) * (2 + i % 3), r]); }
    for (let y = 0; y < h; y++) for (let q = 0; q < w; q++) { let m = 9; for (const [a, b, r] of B) m = Math.min(m, Math.hypot(q - a, (y - b) * 1.25) / r); if (m > 1 || (m > 0.8 && (q + y) % 2) || (m > 0.92 && q % 4)) continue; let l = 9; for (const [a, b, r] of B) l = Math.min(l, Math.hypot(q - a + 2, (y - b + 3) * 1.25) / r); x.fillStyle = l < 0.62 ? '#ecd6a8' : y > h - 13 ? '#a8845a' : '#cfae7c'; x.fillRect(q, y, 1, 1); } return L[i] = c;
  },
  terra(o, a, y) { if (a <= 0) return; const x = o.x; for (let i = 0; i < 11; i++) { const v = 10 + i * 5 % 17, px = ((i * 113 + o.T * v) % (o.W + 184)) - 92, c = this.nuvem(i % 3); x.globalAlpha = Math.min(0.85, a) * (0.5 + i % 3 * 0.17); x.drawImage(c, Math.round(px), Math.round(y - 30 + (i * 7 % 4) * 6 + (1 - Math.min(1, a)) * 14)); } x.globalAlpha = 1; },
  chuva(o) { const x = o.x; x.fillStyle = 'rgba(200,225,255,.35)'; for (let i = 0; i < 46; i++) { const r = i * 0.618 % 1, q = i * 0.7548 % 1; x.fillRect((r * o.W - o.T * 60 % o.W + o.W) % o.W | 0, (q * 300 + o.T * 420) % 300 | 0, 1, 7); } },
  // onde o rosto fica: à direita em tela larga, no meio em tela quadrada
  lx(o, sobra) { const w = this.QD[o.k].w; return Math.round(Math.max(o.W - w + sobra, (o.W - w) / 2, o.W < 470 || o.k === 'toco' ? 0 : o.W * 0.36)); },

  // ---------- a chegada ----------
  VEM: {
    trovao: c => { const C = CenaG, rosto = (o, t, d) => { const X = C.lx(o, 14), u = t < 0.25 ? 0 : 1, k = clamp((t - 0.35) / 1.1, 0, 1), n = t < 0.35 ? 4 : t < 1.45 ? C.fila([6, 7, 8, 8, 7, 8, 8, 7, 8, 8, 7, 6], t - 0.35, 11) : [0, 1, 2, 3][(t * 4 | 0) % 4]; C.fundo(o, 210 - k * 14, 34, 0.3); C.som(o, 0.05, 'bufa'); C.som(o, 0.35, 'urro', [60, 40, 120]); C.frente(o, 60 + k * 26, -22); C.cara(o, n, X - k * (1 - k) * 26, 20 - Math.round(34 * C.s((t - 0.3) / 0.16) * (1 - C.s((t - 1.35) / 0.4))), 0); C.terra(o, 0.9 * (1 - C.s((t - 1.4) / 0.8)), 236); if (t > 0.35) C.folhas(o, 34, -260, 26, 0.35, X + 190, 150); C.nome(o, 0.75); };
      if (c) return [[2.3, rosto]];
      return [
        [1.9, (o, t) => { for (const a of [0.25, 0.7, 1.1]) C.som(o, a, 'pancadao', 24); C.fundo(o, 40, 0, 0.12, () => { if (t > 0.95) { const u = (t - 0.95) / 0.85; C.vulto(o, 'trovao', Fera.corre(t * 2.6), o.W + 90 - u * (o.W + 200), 168, 1, -1, 0.78); } }); for (let i = 0; i < 9; i++) { const a = [0.25, 0.7, 1.1][i % 3], v = t - a - i * 0.03; if (v < 0) continue; const px = (i * 0.618 % 1) * o.W, y = 24 + v * v * 520, yb = 196 + i % 4 * 7; C.pinha(o.x, px | 0, Math.min(yb, y) | 0); } C.terra(o, clamp(t - 0.3, 0, 0.8), 214); C.frente(o, 20, -30); }],
        [1.5, (o, t, u) => { const X = C.lx(o, 14), k = C.s(t / 1.2); C.fundo(o, 190, 34, 0.42); C.som(o, 0.1, 'bufa'); C.som(o, 0.75, 'bufa'); C.cara(o, t > 1.1 ? 0 : (t * 5 | 0) % 4, X, 92 - k * 66, 0.92 - k * 0.55); C.olho(o.x, 'trovao', 0, X, 92 - k * 66, C.s(t * 3)); C.terra(o, 1.1, 226 + k * 14); C.costas(o, -6 - u * 5, 104, 0.62); }],
        [3.2, rosto]]; },
    queixo: c => { const C = CenaG, rosto = (o, t) => { const X = C.lx(o, 0), k = C.s(t / 0.35), B = [1, 1.28, 1.56], j = B.findIndex((b, i) => t >= b - 0.13 && t < b + 0.1), m = j < 0 ? -1 : t < B[j] ? 1 : 0, n = t < 0.55 ? 0 : t < 0.7 ? 4 : m === 1 ? 7 : 5; C.fundo(o, 300 + k * 20, 30, 0.34); C.som(o, 0.05, 'b_porco'); for (const b of B) C.som(o, b, 'estalo', 22); C.frente(o, 90 + k * 60, -18); C.cara(o, t > 2.2 && t < 2.32 ? 8 : n, X + (1 - k) * 260, 26 + (m === 0 ? 3 : 0), 0); C.folhas(o, 12, -70, 14, 0); C.nome(o, 0.75); };
      if (c) return [[2.4, rosto]];
      return [
        [1.9, (o, t) => { C.fundo(o, 120, 20, 0.62); const P = [[0.2, 0.46, 176], [0.45, 0.2, 158], [0.68, 0.74, 164], [0.86, 0.33, 184], [1.02, 0.6, 150]]; P.forEach(([a, px, y], i) => { C.som(o, a, 'estalo', 10); const v = t - a; if (v < 0) return; const pi = (v % 1.1) > 0.9 || v < 0.06; o.x.fillStyle = '#ff9a3c'; for (const d of [0, 11]) { const X = Math.round(px * o.W) + d; if (pi) o.x.fillRect(X, y + 1, 4, 1); else { o.x.fillRect(X, y, 4, 3); o.x.fillStyle = '#ffe9a0'; o.x.fillRect(X + 1, y, 1, 1); o.x.fillStyle = '#ff9a3c'; } } }); C.frente(o, 40 + t * 8, -34); }],
        [1.5, (o, t, u) => { C.fundo(o, 120 + u * 90, 10, 0.18); C.som(o, 0.02, 'b_porco'); C.som(o, 0.55, 'galope', 30); const bi = Fera.G.cateto ? 'cateto' : 'queixo'; const N = 22; for (let i = 0; i < N; i++) { const q = i === 15, L = i / N * 5 | 0, X = o.W * 0.2 - (i * 7 % N) / N * (o.W * 0.9 + 60) + u * (o.W * 1.5 + 90) * (0.94 + i % 3 * 0.05); C.vulto(o, q ? 'queixo' : bi, Fera.corre(t * 3.2 + i * 0.37), q ? o.W * 0.12 + u * o.W * 0.95 : X, 184 + L * 13 + i % 2 * 3, 1, 1, q ? 0.12 : 0.34 - L * 0.05); if (i % 5 === 4) C.terra(o, 0.42, 190 + L * 12); } C.terra(o, 0.85, 240); }],
        [3, rosto]]; },
    toco: c => { const C = CenaG, cena = (o, t, n, y, p) => { const X = C.lx(o, 26); C.fundo(o, 60, 8, 0.1); C.agua(o, n, X, 34 + y); if (p) C.passaro(o, X + 150 + p[0], 134 + y + p[1], p[2]); C.frente(o, 24, -14); };
      const boca = (o, t) => { const n = t < 0.12 ? 4 : t < 0.2 ? 5 : t < 0.28 ? 6 : t < 1.7 ? 7 : C.fila([6, 5, 4, 8], t - 1.7, 12); C.som(o, 0.05, 'agua'); C.som(o, 0.22, 'urro', [50, 30, 90]); C.som(o, 1.98, 'estalo', 40); cena(o, t, n, t < 0.3 ? -t * 40 : -12, null); if (t > 0.15) C.pingos(o, t - 0.15); C.nome(o, 0.6, 'baixo'); };
      if (c) return [[2.5, boca]];
      return [
        [1.7, (o, t) => cena(o, t, 0, 0, [Math.sin(t * 3) > 0.7 ? 2 : 0, 0, (t * 3 | 0) % 4 === 1 ? 1 : 0])],
        [1.5, (o, t) => { C.som(o, 0.3, 'tique'); C.som(o, 0.62, 'passaro'); const v = Math.max(0, t - 0.62); cena(o, t, t < 0.3 ? 0 : C.fila([1, 2, 3], t - 0.3, 7), 0, v > 0.85 ? null : [-v * 230, -v * 150 - v * v * 60, v ? 2 + ((t * 16 | 0) % 2) : 1]); }],
        [3, boca]]; },
    dona: c => { const C = CenaG, luz = (o, t) => { const X = C.lx(o, 6), k = C.s(t / 1.1), n = t < 1.2 ? 4 : t < 1.7 ? 5 : t < 2.15 ? 3 : 4; C.fundo(o, 160 + t * 3, 34, 0.86 - k * 0.5); C.som(o, 0.05, 'sopro'); C.frente(o, 70 + t * 3, -20); C.cara(o, n, X, 24 + (Math.sin(t * 2) > 0 ? 1 : 0), 0.94, -40 + k * 620); C.olho(o.x, 'dona', n, X, 24 + (Math.sin(t * 2) > 0 ? 1 : 0), 1 - k); C.folhas(o, 10, 20, 24, 0); C.nome(o, 1.1); };
      if (c) return [[2.6, luz]];
      return [
        [2.6, (o, t) => { const X = C.lx(o, 6), pi = Math.min(1, Math.abs(t - 1.92) / 0.13), ab = C.s((t - 0.7) / 0.28) * pi; C.fundo(o, 150, 34, 0.86); C.som(o, 0.7, 'grave'); C.frente(o, 60 + t * 4, -26); if (t > 0.7) { C.cara(o, 4, X, 24, 0.97); C.olho(o.x, 'dona', 4, X, 24, 1, ab); } }],
        [3.4, luz]]; },
  },

  // ---------- a despedida ----------
  SAI: {
    // ele olha, pisca e vai embora andando, sem pressa, por trás das árvores
    trovao: c => { const C = CenaG; return [[c ? 1.4 : 2, (o, t, u) => { const X = C.lx(o, 14); C.fundo(o, 210, 34, 0.24); C.som(o, 0.3, 'bufa'); C.frente(o, 60, -22); C.cara(o, u > 0.5 && u < 0.58 ? 4 : u >= 0.58 && u < 0.66 ? 5 : u < 0.72 ? 9 : [0, 1, 2, 3][(t * 3 | 0) % 4], X, 22, 0); C.terra(o, 0.35, 236); C.folhas(o, 8, 16, 20, 0); C.nome(o, 0.25, 'meio'); }],
      [c ? 1.8 : 2.8, (o, t) => { const ol = !c && t > 1.1 && t < 1.7, a = ol ? 1.1 : t > 1.1 && !c ? t - 0.6 : t; C.fundo(o, 40, 0, 0, () => C.vulto(o, 'trovao', ol ? 0 : Fera.passo(a * 1.5), o.W * 0.4 + a * 74, 168, 1, ol ? -1 : 1, 0)); C.folhas(o, 10, 16, 20, 0); C.frente(o, 20, -30); }]]; },
    queixo: c => { const C = CenaG; return [[c ? 2.4 : 3.6, (o, t, u) => { const X = C.lx(o, 0), k = C.s((u - 0.66) / 0.34); C.fundo(o, 320, 30, 0.24); C.som(o, 0.55, 'estalo'); C.frente(o, 150, -18); C.cara(o, t < 0.42 ? 5 : t < 0.55 ? 6 : t < 0.9 ? 5 : t < 1.05 ? 4 : t < 1.4 ? 0 : t < 1.52 ? 8 : t < 1.7 ? 9 : 0, X + k * 400, 26, 0); C.folhas(o, 8, 16, 20, 0); C.nome(o, 0.25, 'meio'); }]]; },
    toco: c => { const C = CenaG; return [[c ? 2.6 : 3.8, (o, t) => { const X = C.lx(o, 26), n = t < 0.5 ? 8 : C.fila([3, 2, 1, 0], t - 0.5, 6), y = C.s((t - 0.8) / 1) * 22, v = clamp((t - 1.5) / 0.7, 0, 1); C.fundo(o, 60, 8, 0.06); C.som(o, 0.2, 'bufa'); C.som(o, 0.9, 'agua'); C.som(o, 1.5, 'passaro'); C.agua(o, n, X, 34 + y); if (t > 1.5) C.passaro(o, X + 150 - (1 - v) * 190, 134 + y - (1 - v) * 120, v < 1 ? 2 + ((t * 16 | 0) % 2) : 0); C.frente(o, 24, -14); C.nome(o, 0.25, 'meio'); }]]; },
    dona: c => { const C = CenaG; return [[c ? 2.8 : 4.2, (o, t, u) => { const X = C.lx(o, 6), k = C.s((u - 0.5) / 0.35), n = t < 0.5 ? 9 : t < 1.5 ? C.fila([3, 2, 1, 0, 0, 0, 1, 2, 3, 4], t - 0.5, 10) : u > 0.9 ? C.fila([3, 2, 1, 0], t - (c ? 2.52 : 3.78), 14) : 4; C.fundo(o, 170, 34, 0.3 + k * 0.56); C.som(o, 0.3, 'sopro'); C.frente(o, 70, -20); C.cara(o, n, X, 24, k * 0.96); if (k > 0 && n) C.olho(o.x, 'dona', n, X, 24, k); C.folhas(o, 8, 16, 20, 0); C.nome(o, 0.25, 'meio'); }]]; },
  },

  // ---------- a água do Toco Velho, os pingos e o martim-pescador ----------
  agua(o, n, X, Y) {
    const x = o.x, W = o.W, H = this.H, y0 = 186, Q = this.QD.toco, T = MATAT[o.n], t = o.T; this.cara(o, n, X, Y, 0); const g = o.fa === 2; x.fillStyle = g ? '#16324a' : '#2a6a72'; x.fillRect(-8, y0, W + 16, H - y0 + 8); x.fillStyle = g ? '#1c4058' : '#357c80'; x.fillRect(-8, y0, W + 16, 5);
    x.save(); x.beginPath(); x.rect(-8, y0, W + 16, H); x.clip(); x.globalAlpha = 0.34; for (let r = 0; r < H - y0; r += 2) { const s = y0 - Y - r * 1.3 | 0; if (s < 0 || s + 2 > Q.h) continue; const w = Math.round(Math.sin(r * 0.42 + t * 2.6) * (1 + r * 0.05)); x.drawImage(this.tm, 0, s, Q.w, 2, Math.round(X) + w, y0 + r, Q.w, 2); } x.globalAlpha = 1; x.restore();
    x.fillStyle = g ? 'rgba(170,200,255,.4)' : 'rgba(214,246,240,.55)'; for (let i = 0; i < 26; i++) { const r = i * 0.618 % 1, q = i * 0.7548 % 1, w = 6 + q * 18 | 0, yy = y0 + 4 + q * 70 | 0; if (Math.sin(t * 1.7 + i * 2.1) > -0.2) x.fillRect(((r * W + t * (3 + q * 5)) % (W + 30) | 0) - 15, yy, w, 1); } x.fillStyle = g ? 'rgba(190,215,255,.6)' : 'rgba(236,255,250,.8)'; for (let i = 0; i < 3; i++) { const e = (t * 0.45 + i / 3) % 1; x.globalAlpha = (1 - e) * 0.7; const w = 30 + e * 60 | 0; x.fillRect(Math.round(X) + 60 - w, y0 + 1 + i, w, 1); } x.globalAlpha = 1;
  },
  pingos(o, t) { const x = o.x, X = this.lx(o, 26); x.fillStyle = '#d8f8f4'; for (let i = 0; i < 26; i++) { const r = i * 0.618 % 1, a = (t * 1.1 + i * 0.13) % 1.3, y = 44 + r * 60 + a * a * 170; if (y < 186) x.fillRect(X + 60 + r * 170 | 0, y | 0, 1, 3); } },
  PIN: ['....kk....', '..kkabkk..', '.kabbabbk.', '.kbaabaak.', 'kabbabbabk', 'kbaabaabak', 'kabbabbabk', '.kaabaabk.', '.kcbbcbck.', '..kkcckk..', '....kk....'],
  pinha(x, X, Y) { const C = { k: '#2e1a0c', a: '#c88a4a', b: '#8a5426', c: '#5c3616' }; this.PIN.forEach((l, j) => { for (let i = 0; i < 10; i++) if (l[i] !== '.') { x.fillStyle = C[l[i]]; x.fillRect(X + i, Y + j, 1, 1); } }); },
  // 0 parado · 1 olhando · 2 e 3 voando
  PASS: [['...aaa......', '..aabaa.....', 'ccccabwa....', '...awwaaa...', '....oowaaa..', '....ooowaaaa', '.....owwaa..', '......k.k...'], ['...aaa......', '..aabaacccc.', '..awwba.....', '...awwaa....', '....oowaaa..', '....ooowaaaa', '.....owwaa..', '......k.k...'], ['......aa....', '...aaaaaa...', '..aabaaaa...', 'ccccabwaaaa.', '...oowwaaaaa', '....owww....', '............', '............'], ['...aaa......', '..aabaa.....', 'ccccabwaaaa.', '...oowaaaaaa', '....owaaaa..', '.....aaa....', '.....aa.....', '............']],
  passaro(o, X, Y, n) { const C = { a: '#2f6a8a', b: '#101820', c: '#2a2a30', w: '#f4f0e0', o: '#d87a3a', k: '#5a4a3a' }, x = o.x, P = this.PASS[n]; X = Math.round(X); Y = Math.round(Y) - 16; for (let j = 0; j < 8; j++) for (let i = 0; i < 12; i++) { const q = P[j][i]; if (q === '.') continue; x.fillStyle = C[q]; x.fillRect(X + i * 2, Y + j * 2, 2, 2); } },
};
addEventListener('keydown', e => { if (!CenaG.on || TV.on) return; e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat && /^(Enter|NumpadEnter|Space|Escape|Backspace)$/.test(e.code)) CenaG.pula(); }, true);
