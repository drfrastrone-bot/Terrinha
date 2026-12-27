'use strict';
// ============================================================
// travessia.js — a tela de carregamento da mata (3.37), pedida pelo dono: a paisagem do trecho, o nome e uma curiosidade
//   Enquanto ela aparece, uma etapa do preparo é feita por quadro (Selva.passos e Fera.pega). Nada pesado sobra para o meio do passeio
//   Um bicho atravessa a trilha de um lado ao outro: ele é a barra de carregamento
// ============================================================
const Travessia = {
  on: null, ANDA: ['lebre', 'cutia', 'pato', 'veado', 'paca'],
  DICA: ['No capim alto, quase nenhum bicho vê você.', 'Quem corre assusta. Devagar se chega perto.', 'No anel dourado, em bicho distraído, a flecha vale o triplo.', 'Bicho grande cansa antes de cair. É a hora do laço.', 'A corda ficou vermelha? Solte e espere acalmar.', 'Bicho bravo raspa o chão antes de correr. Saia da frente.', 'No pouso dos tropeiros sempre ficou alguma coisa para ajudar.'],
  // tr: trecho, de 1 a 5 · f: o que fazer quando tudo estiver pronto
  vai(tr, f) {
    if (this.on) return; const n = tr - 1, T = MATAT[n], bi = this.ANDA[n], L = BICHOC.filter(b => b.f[0] <= tr && b.f[1] >= tr), F = [...(Fera.G[bi] ? [] : [() => Fera.pega(bi)]), ...Selva.passos(n), ...L.filter(b => !Fera.G[b.id] && b.id !== bi).map(b => () => Fera.pega(b.id)), ...(Mata.precisa ? Mata.precisa(tr) : [])]; mode = 'fade'; stopAll();
    let e = $('mtc'); if (!e) { e = document.createElement('div'); e.id = 'mtc'; e.innerHTML = '<canvas></canvas><div class="mtcn"><h2></h2><p></p></div><div class="mtcd"></div>'; $('stage').appendChild(e); } const v = L.filter(b => S.mata && S.mata.b && S.mata.b[b.id]), c = v.length && Math.random() < 0.6 ? v[(Math.random() * v.length) | 0] : null; e.querySelector('h2').textContent = T.nm; e.querySelector('p').textContent = T.ds; e.querySelector('.mtcd').innerHTML = c ? `<img alt="" src="${Fera.icone(c.id)}"><span><b>${c.nm}</b>${c.ds}</span>` : `<i>${svg('arco')}</i><span>${this.DICA[(Math.random() * this.DICA.length) | 0]}</span>`;
    const o = this.on = { e, n, bi, F, i: 0, N: F.length + 3, k: 0, t: performance.now(), f, x: 0, cv: null }; e.classList.remove('vai'); e.hidden = false; void e.offsetWidth; e.classList.add('on'); Snd.play('passo'); requestAnimationFrame(() => this.roda());
  },
  roda() {
    const o = this.on; if (!o) return; const t0 = performance.now(); if (o.i < o.F.length) { do { try { o.F[o.i](); } catch (e) { console.warn('mata', e); } o.i++; } while (o.i < o.F.length && performance.now() - t0 < 9); } else if (o.i === o.F.length) { o.i++; if (this.on !== o) return; mode = 'play'; o.f(); mode = 'fade'; } else if (o.i < o.N) o.i++;
    const dt = Math.min(0.1, (t0 - (o.u || t0)) / 1000), al = o.i / o.N; o.u = t0; o.k = Math.min(al, o.k + dt * 1.5); this.pinta(o, dt); if (o.i >= o.N && o.k >= 0.999) { this.fim(o); return; } requestAnimationFrame(() => this.roda());
  },
  fim(o) { this.on = null; mode = 'play'; Ctx = { k: '' }; stepCam(0, true); $('fade').classList.remove('on'); o.e.classList.add('vai'); o.e.classList.remove('on'); setTimeout(() => { if (!this.on) { o.e.hidden = true; const c = o.e.querySelector('canvas'); c.width = c.height = 1; } }, 520); Mata.chegou(); },
  // ---------- a paisagem, ponto por ponto: as mesmas camadas pintadas do trecho, andando devagar ----------
  folha(d, W, H) { const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(d.buffer), W, H), 0, 0); return c; },
  pinta(o, dt) {
    const s = Selva.acha(o.n) || (Selva.pronto && Selva.pronto.n === o.n ? Selva.pronto : null), c = o.e.querySelector('canvas'), H = 220, W = Math.max(300, Math.round(H * viewW / viewH)), T = MATAT[o.n], x = c.getContext('2d'), X = h => '#' + h.toString(16).padStart(6, '0'); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } o.x += dt * 26; x.imageSmoothingEnabled = false; const g = 88; x.fillStyle = X(Selva.CEU[o.n].ce[1]); x.fillRect(0, 0, W, H);
    if (s && s.d0 && !o.c0) { o.c0 = this.folha(s.d0, 768, 288); o.c1 = this.folha(s.d1, 768, 288); } if (o.c0) for (const [q, v] of [[o.c0, 0.3], [o.c1, 0.75]]) { const a = Math.round(o.x * v) % 768; for (let i = -a; i < W; i += 768) x.drawImage(q, i, H - g - 288 + 3); }
    // chão, trilha e as plantas que já ficaram prontas
    x.fillStyle = X(T.c[0]); x.fillRect(0, H - g, W, g); x.fillStyle = X(T.c[1]); x.fillRect(0, H - g + 4, W, 9); const ty = H - g + 13; x.fillStyle = X(T.t[2]); x.fillRect(0, ty, W, 2); x.fillStyle = X(T.t[0]); x.fillRect(0, ty + 2, W, 15); x.fillStyle = X(T.t[1]); for (let i = 0; i < W; i += 23) x.fillRect(((i * 7 - Math.round(o.x)) % W + W) % W, ty + 5 + (i % 3) * 4, 7, 1); x.fillStyle = X(T.t[2]); x.fillRect(0, ty + 17, W, 2);
    const f = Fera.G[o.bi]; if (f) { if (!o.b) o.b = this.folha(f.d, f.W, f.H); const q = 2 + ((performance.now() / 105 | 0) % 4), bx = Math.round(-f.w + o.k * (W + f.w * 0.4)); x.fillStyle = 'rgba(8,20,24,.32)'; x.beginPath(); x.ellipse(bx + f.w / 2, ty + 12, f.w * 0.32, 3, 0, 0, 7); x.fill(); x.drawImage(o.b, (q % 5) * (f.w + 2), (q / 5 | 0) * (f.h + 2), f.w, f.h, bx, ty + 14 - f.h, f.w, f.h); }
    x.fillStyle = 'rgba(6,16,22,.62)'; x.fillRect(0, H - 54, W, 54);
  },
};
Object.assign(Mata, { chegou() { if (Dentro.on === 'mata' && this.t && !this.dica) toast(`${MATAT[this.t - 1].nm}. ${MATAT[this.t - 1].ds}.`); } });
