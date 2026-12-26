'use strict';
// ============================================================
// partes.js — a cidade em partes: cada prédio, calçada, placa, poste e parede sabe a qual obra pertence, e aparece ou some sem refazer o mundo
// A cidade continua junta em poucas peças para a placa de vídeo. O que some sai da lista de triângulos, e a lista encolhe: coisa escondida não pesa nada.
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
  // um pedaço de uma peça maior (m): a = onde começa na lista de triângulos, n = quanto ocupa, f = até onde vai o que a câmera vê (o resto é só da sombra)
  trecho(k, m, a, n, f) { let p = m.userData.pt; if (!p) { const ix = m.geometry.index; p = m.userData.pt = { m, ix, A: ix.array.slice(), f: f === undefined ? ix.count : f, L: [], h: 0 }; } const q = { p, a, n, off: !!this.off[k] }; p.L.push(q); (this.I[k] = this.I[k] || []).push(q); if (q.off) this.D.add(p); },
  D: new Set(), // peças que mudaram e esperam a lista nova
  arruma() {
    for (const p of this.D) {
      const A = p.A, B = p.ix.array, N = A.length, O = p.L.filter(q => q.off).sort((x, y) => x.a - y.a); let w = 0; const poe = (a, b) => { if (b > a) { B.set(A.subarray(a, b), w); w += b - a; } }, faixa = (a, b) => { for (const q of O) if (q.a >= a && q.a < b) { poe(a, q.a); a = q.a + q.n; } poe(a, b); };
      faixa(0, p.f); const v = w; faixa(p.f, N); p.ix.needsUpdate = true; p.m.geometry.setDrawRange(0, v); const r = p.m.userData.dr; if (r) { r.v = v; r.t = w; } if (!w !== !!p.h) { p.h = !w; p.m.visible = !!w; }
    } this.D.clear();
  },
  mostra(k, on) {
    if (!!on === !this.off[k]) return false; if (on) delete this.off[k]; else this.off[k] = 1;
    for (const q of this.I[k] || []) { q.off = !on; this.D.add(q.p); } for (const m of this.M[k] || []) m.visible = !!on;
    for (const q of this.C[k] || []) if (on) { if (!q.c) q.c = addCol(...q.a); } else { delCol(q.c); q.c = null; } return true;
  },
  chaves() { return Object.keys(Object.assign({}, this.I, this.M, this.C, this.L)); }, L: {}, // L: etiquetas que só têm luz ou chão no mapa
  // no fim da montagem: placas e círculos de chão que ficaram soltos na cena
  fecha(sc) { for (const m of sc.children) if (m.isMesh && !m.isInstancedMesh && !m.userData.pf) { const p = m.position, k = m.userData.pk !== undefined ? m.userData.pk : p.x > CID + 47 && p.x < 300 ? Cresce.de('placa', p.x - CID, p.z, 0) : ''; if (k) { this.malha(m, k); m.userData.pf = 1; } } this.ob = false; this.arruma(); },
};
