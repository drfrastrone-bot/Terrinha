'use strict';
// ============================================================
// canteiros.js — as flores dos canteiros pintados em Arrumar (3.54)
//   Cada casa de meio metro com CH = 15 é terra de canteiro, e Sitio.CB diz a flor (FLORC) e a borda (BORDC). O desenho das mudas está em js/sprites.js (cf_*).
//   Florada.monta() refaz tudo quando o chão muda. Ao sair de Arrumar, as mudas novas brotam e abrem uma a uma, em onda (Florada.nasce): só o desenho, nada vai para o salvamento.
//   Para que serve: canteiro perto da banca chama fregueses, igual a vaso e flor de Arrumar, com o mesmo limite, e é ali que pousam as borboletas e as mariposas de flor (js/fauna.js)
// ============================================================
const Florada = {
  // que mudas entram em cada canteiro, na ordem de FLORC
  N: [['cf_campo', 'cf_margarida', 'cf_papoula', 'cf_perfeito', 'cf_onzehoras', 'cf_campo'], ['cf_margarida'], ['cf_rosa'], ['cf_tulipa', 'cf_tulipa2', 'cf_tulipa3'], ['cf_lavanda'], ['cf_girassol'], ['cf_hortensia'], ['cf_perfeito'], ['cf_gerbera'], ['cf_onzehoras'], ['cf_copoleite'], ['cf_dalia', 'cf_dalia2'], ['cf_samambaia']],
  M: {}, L: [], nova: null, ant: null, t: 0,
  malha(n, k) { let m = this.M[n]; if (m && m.max >= k) return m; const max = Math.max(48, Math.ceil(k * 1.5)); if (m) { scene.remove(m.i); m.i.dispose(); } const i = inst(tplGeo(spr(n, 0.8)), max, true, Spr.mat); i.customDepthMaterial = Spr.depth; return this.M[n] = { i, max }; },
  // onde as construções pisam: ali não nasce flor
  pes() { const P = new Uint8Array(FZ.w * FZ.h); for (const id in PECAS) { if (!Zero.ocupa(id)) continue; const f = Sitio.foot(id); for (const q of f.so || [f]) for (let j = Math.max(0, q[1]); j < Math.min(FZ.h, q[3]); j++) for (let i = Math.max(0, q[0]); i < Math.min(FZ.w, q[2]); i++) P[j * FZ.w + i] = 1; } return P; },
  // onde nasce cada muda: casas alternadas, como em jardim plantado à mão. Casa sem vizinha dos lados ganha a dela
  lista() {
    const L = [], { CH, CB } = Sitio, T = Sitio.TT; if (!Terreno.on || !T) return L; let P = null;
    for (let j = 0; j < CHH; j++) for (let i = 0; i < CW; i++) { const o = j * CW + i; if (CH[o] !== 15 || T[o] !== 15) continue; const v = d => CH[o + d] === 15 && T[o + d] === 15 && CB[o + d] % 13 === CB[o] % 13; if ((i + j) & 1 && ((i && v(-1)) || (i < CW - 1 && v(1)))) continue; if (!P) P = this.pes(); if (P[(j >> 1) * FZ.w + (i >> 1)]) continue; const K = this.N[CB[o] % 13], h = (i * 7 + j * 13 + ((i * j) % 5) * 3) % 97; L.push([o, K[h % K.length], FZ.x0 + i / 2 + 0.25 + ((h % 3) - 1) / 16, FZ.z0 + j / 2 + 0.46, h % 2 ? -1 : 1]); }
    return L;
  },
  monta() { if (!scene) return; this.L = this.lista(); if (!this.L.length && !this.tem) return; this.tem = this.L.length > 0; this.poe(); },
  poe() {
    const C = {}, k = q => C[q] = (C[q] || 0) + 1, N = this.nova; const co = !N && Buque.algum(); for (const q of this.L) { k(q[1]); if (N || co) k('broto'); } for (const n in C) this.malha(n, C[n]); const z = {};
    for (const [o, n, x, zz, s] of this.L) { let nome = n, q = 1; if (co) { const f = Buque.fase(o); if (f < 0.45) { nome = 'broto'; q = 0.7 + f; } else if (f < 1) q = 0.62; } if (N) { const t = this.t - (N.get(o) === undefined ? -99 : N.get(o)); if (t < 0) continue; if (t < 1.5) { nome = 'broto'; q = Math.min(1, t * 4); } else { const u = Math.min(1, (t - 1.5) / 0.5); q = u < 1 ? 0.55 + 0.45 * u + Math.sin(u * Math.PI) * 0.3 : 1; } } const m = this.M[nome].i, i = z[nome] = (z[nome] === undefined ? -1 : z[nome]) + 1; PX.snap(_dm.position.set(x, 0.02, zz)); _dm.rotation.set(0, 0, 0); _dm.scale.set(s, q, 1); _dm.updateMatrix(); m.setMatrixAt(i, _dm.matrix); }
    for (const n in this.M) { const m = this.M[n].i; m.count = z[n] === undefined ? 0 : z[n] + 1; m.visible = m.count > 0; if (m.count) m.instanceMatrix.needsUpdate = true; }
  },
  // ---------- brotar ----------
  marca() { if (this.nova) { this.nova = null; this.poe(); } this.ant = new Map(this.L.map(q => [q[0], q[1]])); }, // o que já estava plantado quando a pessoa abriu Arrumar
  nasce() { const A = this.ant; this.ant = null; if (!A) return; const L = this.L.filter(q => A.get(q[0]) !== q[1]); if (!L.length || L.length === this.L.length && !A.size && Visita.on) return; const x0 = P.x, z0 = P.z; this.nova = new Map(); this.t = 0; const D = L.map(q => dist(q[2], q[3], x0, z0)), m = Math.min(...D); L.forEach((q, i) => this.nova.set(q[0], Math.min(5, (D[i] - m) * 0.22) + (i % 5) * 0.07)); this.fim = Math.max(...this.nova.values()) + 2.1; this.som = 0; this.poe(); return L.length; },
  passo(dt) { if (!this.nova) return; this.t += dt; if ((this.som -= dt) <= 0 && this.t < this.fim - 0.5) { this.som = 0.24; const q = this.L.find(q => { const t = this.nova.get(q[0]); return t !== undefined && Math.abs(this.t - t - 1.5) < 0.12; }); if (q) { Som.perto('planta', q[2], q[3], 14, 0.4); spark(q[2], 0.4, q[3], [0xc8f090, 0xffffff], 2, { s: 0.5, up: 0.9, r: 0.04, l: 0.4 }); } } if (this.t > this.fim) { this.nova = null; } this.poe(); },
  // ---------- para que serve ----------
  em(x, z) { const o = Terreno.on ? Terreno.casa(x, z) : -1; return o >= 0 && Sitio.CH[o] === 15; },
  metros() { let n = 0; for (const v of Sitio.CH) if (v === 15) n++; return n / 4; },
  // metros de flor até r passos de um ponto
  perto(x, z, r) { let n = 0; if (!Terreno.on) return 0; for (const q of this.L) if (dist(q[2], q[3], x, z) < r) n++; return n / 2; },
};
{ const p = Terreno.pinta; Terreno.pinta = function (T, ci, cj, so) { p.call(this, T, ci, cj, so); Florada.monta(); }; }
{ const a = Obra.abre; Obra.abre = function (x) { const m = mode; a.call(this, x); if (mode === 'obra' && m !== 'obra') { Florada.marca(); if (Terreno.on) Terreno.redo(); } }; /* em Arrumar, o que está só marcado já aparece com água */ const s = Obra.sai; Obra.sai = function (ok) { s.call(this, ok); if (mode === 'play') { if (ok) Florada.nasce(); else Florada.ant = null; } }; }
{ const p = Quintal.passo; Quintal.passo = function (dt) { p.call(this, dt); Florada.passo(dt); }; }
