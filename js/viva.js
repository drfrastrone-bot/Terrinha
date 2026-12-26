"use strict";
// viva.js — 3.8: o vale responde. Relógios que marcam a hora do jogo, bolas que se chutam e a estrada da serra
const Viva = {
  // ---------- relógios: o do Mercado e o do Parque do Relógio ----------
  R: [], B: [],
  ponteiro(x, y, z, h, w) { const q = new Geo(); q.b(w, h, 0.03, 0, -0.04, 0, 0x3a2418, { r: 0 }); const m = mesh(q.build(), MAT.std); m.position.set(x, y, z); scene.add(m); return m; },
  monta() { this.pronto = 1; const M = LOC.mercado; for (const [x, y, z, k, o] of [[M.x, 4.3, M.z + 2.74, 1.25, 'mercado'], [CID + 141.5, 4.6, 25.33, 0.8, 'bairro']]) this.R.push([this.ponteiro(x, y, z, 0.27 * k, 0.09 * k), this.ponteiro(x, y, z + 0.02, 0.41 * k, 0.07 * k), x].map(m => m.isObject3D ? Parte.malha(m, o) : m)); for (const [x, z, a, b, c, d] of [[129.4, 25.6, 121.8, 138, 20.8, 27.2], [152.4, 24.2, 145.8, 161.6, 20.9, 27.6]]) { const m = Parte.malha(mesh(geo('bola'), MAT.std), 'bairro'); scene.add(m); this.B.push({ m, x: x + CID, z, vx: 0, vz: 0, y: 0, vy: 0, l: [a + CID, b + CID, c, d], t: 0 }); } },
  relogios() { const h = S.time, k = Math.floor(h * 12); if (this.rk === k) return; this.rk = k; for (const [a, b] of this.R) { a.rotation.z = -(h % 12) / 12 * TAU; b.rotation.z = -(k % 12) / 12 * TAU; } },
  // ---------- as bolas do parque e da quadra ----------
  bolas(dt) {
    for (const o of this.B) {
      if (Math.abs(o.x - camX) > 30 || Dentro.on || !Cresce.tem('bairro')) continue; o.t -= dt; const d = dist(P.x, P.z, o.x, o.z);
      if (d < 0.55 && !P.veh && o.t <= 0 && P.x < 300) { const a = Math.atan2(o.x - P.x, o.z - P.z); o.vx = Math.sin(a) * 5.2; o.vz = Math.cos(a) * 5.2; o.vy = 1.6; o.t = 0.35; Snd.play('chute'); buzz(6); }
      const v = Math.hypot(o.vx, o.vz); if (v > 0.05 || o.y > 0 || o.vy > 0) { const nx = o.x + o.vx * dt, nz = o.z + o.vz * dt; if (nx < o.l[0] || nx > o.l[1] || blocked(nx, o.z, 0.14)) o.vx *= -0.6; else o.x = nx; if (nz < o.l[2] || nz > o.l[3] || blocked(o.x, nz, 0.14)) o.vz *= -0.6; else o.z = nz; const f = Math.max(0, 1 - dt * 1.2); o.vx *= f; o.vz *= f; o.vy -= 9 * dt; o.y = Math.max(0, o.y + o.vy * dt); if (!o.y && o.vy < 0) o.vy = o.vy < -1 ? -o.vy * 0.45 : 0; o.m.rotation.x += o.vz * dt * 4; o.m.rotation.z -= o.vx * dt * 4; }
      o.m.position.set(o.x, o.y + 0.03, o.z);
    }
  },
  // ---------- onde o vale termina ----------
  fim(dt) { if (this.fa > 0) this.fa -= dt; if (P.x > WORLD.x1 - 1.2 && P.x < 300 && !(this.fa > 0) && mode === 'play') { this.fa = 14; toast('Daqui para a frente a estrada sobe a serra. O vale termina neste portal.'); } },
  passo(dt) { if (this.fe && !sheetOn && mode === 'play') { this.fe = 0; Gesto.festeja('pula', 1.1); } if (!this.pronto) this.monta(); this.relogios(); this.bolas(dt); this.fim(dt); }
};
// subir de nível dá pulo de alegria assim que a ficha fecha; meta cumprida ganha palmas
Ev.on('level', () => { Viva.fe = 1; }); Ev.on('mission', () => { if (mode === 'play' && P.v < 0.1 && P.body.act <= 0) Gesto.festeja('palmas', 1.2); });
