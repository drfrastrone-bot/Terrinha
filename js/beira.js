'use strict';
// ============================================================
// beira.js — pedra não brota: a do terreno se quebra uma vez só, e as novas quem traz é o rio, na beira da fazenda
// Umas poucas por dia. Depois da chuva o rio desce forte e deixa bem mais
// S.rio = { c: último dia em que a chuva trouxe pedra, k: [lugar * 2 + tamanho, ...] }
// ============================================================
{
  const c = [0x7f8b98, 0xd2dbe2], m = [0x8d8579, 0xd6cdbd], areia = (g, r) => { g.c(r, r * 1.05, 0.02, 0, 0, 0.02, 0xe3cd94, { seg: 12, sz: 0.62 }); g.c(r * 0.8, r * 0.85, 0.012, 0.03, 0.02, 0.05, 0xb8dcea, { seg: 12, sz: 0.5 }); };
  model('seixo0', g => { areia(g, 0.42); g.blob(0.23, -0.06, 0.13, 0, c, { det: 1, seed: 4, amp: 0.25, sy: 0.72 }); g.blob(0.12, 0.2, 0.07, 0.1, m, { det: 1, seed: 6, amp: 0.25, sy: 0.7 }); g.blob(0.08, -0.26, 0.05, 0.14, m, { det: 0, seed: 2, amp: 0.3, sy: 0.7 }); });
  model('seixo1', g => { areia(g, 0.56); g.blob(0.33, -0.04, 0.19, -0.02, c, { det: 1, seed: 9, amp: 0.25, sy: 0.74 }); g.blob(0.18, 0.31, 0.1, 0.1, m, { det: 1, seed: 3, amp: 0.25, sy: 0.72 }); g.blob(0.11, -0.34, 0.06, 0.18, c, { det: 1, seed: 7, amp: 0.3, sy: 0.7 }); g.blob(0.1, 0.02, 0.4, -0.06, [0x5a8f3c, 0x8fc05a], { det: 0, sy: 0.4 }); });
}
const Beira = {
  L: [], m: {}, ass: '', de: null, // L: as pedras de agora, do mesmo jeito que as do terreno: [modelo, x, z, giro, tamanho, 0, lugar]
  d: () => S.rio || (S.rio = { k: [] }),
  // na areia, encostado na água, longe da ponte da fazenda
  lugares() { const P = []; for (let i = 0; i < 12; i++) { const z = +(-2.6 + i * 1.26 + Math.sin(i * 2.4) * 0.16).toFixed(2); if (S.ponte !== undefined && Math.abs(z - S.ponte) < 2.5) { P.push(null); continue; } let x = 36; while (x < 41 && !isWater(x, z)) x += 0.05; P.push([+(x - 0.42 - (i % 3) * 0.12).toFixed(2), z]); } return P; },
  poe(n, max) { const R = this.d(), P = this.lugares(), V = P.map((p, i) => p && !R.k.some(k => k >> 1 === i) ? i : -1).filter(i => i >= 0); let t = 0; while (n-- > 0 && V.length && R.k.length < max) { R.k.push(V.splice((Math.random() * V.length) | 0, 1)[0] * 2 + (Math.random() < 0.34 ? 1 : 0)); t++; } return t; },
  dia(r) { if (!S.made) return; const R = this.d(), ch = S.cdr === r.d && R.c !== r.d; if (ch) R.c = r.d; this.poe(ch ? 5 : 2, ch ? 10 : 6); }, // choveu e a pessoa foi dormir antes de a chuva passar
  chuva() { // a chuva acabou de passar
    const R = this.d(); if (S.cdr !== S.day || R.c === S.day || S.rainT > 0 || S.rain > 0.05) return; R.c = S.day; if (this.poe(5, 10)) note({ app: 'clima', t: 'A chuva trouxe pedras', x: 'O rio deixou na beira, do lado da fazenda.', f: () => { if (Phone.on) Phone.close(true); Lenha.leva('pedra'); } });
  },
  arruma() { // primeira vez nesta fazenda: algumas já estão lá, e o que foi quebrado na 3.10 não volta mais
    if (!S.rio) this.poe(4, 6); if (!S.toco) return; const n = Sitio.DE.length; Sitio.DE = Sitio.DE.filter(e => { if (e[5] || !Lenha.PED[e[0]] || S.toco[Lenha.chave(e)] === undefined) return true; delete S.toco[Lenha.chave(e)]; return false; }); if (Sitio.DE.length !== n) { Sitio.grava('de'); Sitio.monta('d'); }
  },
  limpa() { for (const k in this.m) { scene.remove(this.m[k].m); delCol(this.m[k].c); } this.m = {}; this.L = []; this.de = null; }, // outra fazenda vai abrir, a minha ou a de uma visita
  monta() {
    const d = this.de; this.limpa(); this.de = d; if (Visita.on || !S.made) return; const P = this.lugares(), R = this.d(); R.k = R.k.filter(k => P[k >> 1]);
    for (const k of R.k) { const i = k >> 1, [x, z] = P[i], e = ['seixo' + (k & 1), x, z, (i * 1.9) % 6.28, 1, 0, i], m = mesh(geo(e[0]), MAT.std); m.position.set(x, 0, z); m.rotation.y = e[3]; scene.add(m); this.L.push(e); this.m[i] = { m, c: addCol(x, z, 0.26) }; }
  },
  mostra(e, on) { const q = this.m[e[6]]; if (q) q.m.visible = !!on; },
  tira(e) { const R = this.d(), q = this.m[e[6]]; R.k = R.k.filter(k => k >> 1 !== e[6]); if (q) { scene.remove(q.m); delCol(q.c); delete this.m[e[6]]; } this.L = this.L.filter(p => p !== e); this.ass = this.assina(); },
  assina: () => S.made && !Visita.on ? (S.rio ? S.rio.k.join() : '') + '|' + S.ponte : 'x',
  passo() { if (this.de !== S) { this.de = S; if (S.made && !Visita.on && !Duo.socio()) this.arruma(); this.ass = ''; } if (S.made && !Visita.on && !Duo.socio()) this.chuva(); const a = this.assina(); if (a !== this.ass) { this.ass = a; this.monta(); } },
};
Ev.on('day', r => Beira.dia(r));
