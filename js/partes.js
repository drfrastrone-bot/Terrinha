'use strict';
// ============================================================
// partes.js — a cidade em partes: cada prédio, calçada, placa, poste e parede sabe a qual obra pertence, e aparece ou some sem refazer o mundo
// A cidade inteira continua sendo uma peça só para a placa de vídeo: esconder é apagar os triângulos daquele pedaço, e mostrar é devolver.
// ============================================================
const Parte = {
  ob: false, k: undefined, // ob: o mundo está sendo montado · k: etiqueta de tudo o que for posto agora
  I: {}, M: {}, C: {}, off: {},
  em(k, f) { const a = this.k; this.k = k; try { f(); } finally { this.k = a; } },
  // de quem é o que está sendo posto neste ponto do mapa ('' é de todo mundo e nunca some)
  de(n, x, z, w) { if (!this.ob) return ''; if (this.k !== undefined) return this.k; return x > CID + 47 && x < 300 ? Cresce.de(n, x - CID, z, w || 0) : ''; },
  vale(k) { return !k || !this.off[k]; },
  claro(x, z) { return x < CID + 47 || x > 300 || this.vale(Cresce.de('luz', x - CID, z, 0)); }, // a luz só acende onde já existe alguma coisa
  malha(m, k) { if (!k) return m; (this.M[k] = this.M[k] || []).push(m); m.visible = !this.off[k]; return m; },
  bate(k, a, c) { if (k) (this.C[k] = this.C[k] || []).push({ a, c }); },
  // um pedaço de uma peça maior: a = onde começa na lista de triângulos, n = quanto ocupa
  trecho(k, ix, a, n) { const q = { ix, a, n, v: null }; (this.I[k] = this.I[k] || []).push(q); if (this.off[k]) this.apaga(q); },
  apaga(q) { if (q.v) return; const A = q.ix.array; q.v = A.slice(q.a, q.a + q.n); A.fill(A[q.a], q.a, q.a + q.n); q.ix.needsUpdate = true; },
  volta(q) { if (!q.v) return; q.ix.array.set(q.v, q.a); q.v = null; q.ix.needsUpdate = true; },
  mostra(k, on) {
    if (!!on === !this.off[k]) return false; if (on) delete this.off[k]; else this.off[k] = 1;
    for (const q of this.I[k] || []) on ? this.volta(q) : this.apaga(q); for (const m of this.M[k] || []) m.visible = !!on;
    for (const q of this.C[k] || []) if (on) { if (!q.c) q.c = addCol(...q.a); } else { delCol(q.c); q.c = null; } return true;
  },
  chaves() { return Object.keys(Object.assign({}, this.I, this.M, this.C, this.L)); }, L: {}, // L: etiquetas que só têm luz ou chão no mapa
  // no fim da montagem: placas e círculos de chão que ficaram soltos na cena
  fecha(sc) { for (const m of sc.children) if (m.isMesh && !m.isInstancedMesh && !m.userData.pf) { const p = m.position, k = m.userData.pk !== undefined ? m.userData.pk : p.x > CID + 47 && p.x < 300 ? Cresce.de('placa', p.x - CID, p.z, 0) : ''; if (k) { this.malha(m, k); m.userData.pf = 1; } } this.ob = false; },
};
