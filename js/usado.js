'use strict';
// ============================================================
// usado.js — veículo usado: o que está quebrado nele, como isso aparece e como se conserta
//   S.veh[id].u, só em veículo que veio usado. A soma do que falta consertar: 1 motor · 2 lataria · 4 farol e pneu · 8 pintura
//     Com tudo consertado vira 16, a marca de quem restaurou: leva 5% a mais
//   O desenho sai do próprio modelo: a lataria amassa ponto por ponto, e ferrugem e remendo grudam onde um raio encosta
//   Conserto pede dinheiro, material e as mãos da pessoa. Na garagem com sala, acontece lá dentro (Boxe); na cobertura, ali mesmo (Gar.passos)
// ============================================================
// b: a parte · p: quanto custa, do preço do novo · m: material de um carro pequeno · x: o que ela atrapalha · ok: o que se ganha
const CONS = [
  { b: 1, nm: 'Motor falhando', ic: 'oficina', p: 0.04, m: { parafuso: 12, ferro: 4 }, x: 'Solta fumaça e anda 25% mais devagar', ok: 'Motor redondinho! A fumaça foi embora.' },
  { b: 2, nm: 'Lataria amassada', ic: 'martelo', p: 0.03, m: { parafuso: 16, ferro: 2 }, x: 'O porta-malas não abre direito: leva 40% a menos', ok: 'Desamassado! Agora cabe tudo.' },
  { b: 4, nm: 'Pneu e farol', ic: 'raio', p: 0.018, m: { parafuso: 6 }, x: 'Anda torto, 10% mais devagar, e sem luz de noite', ok: 'Roda firme e farol aceso.' },
  { b: 8, nm: 'Pintura gasta', ic: 'pincel', p: 0.012, m: {}, x: 'Lixar a ferrugem e pintar da cor que quiser', ok: 'Sem ferrugem e de cara nova!' },
], CONSB = {}; CONS.forEach(c => CONSB[c.b] = c);
const Usado = {
  T: 16, C: {}, tr: '', tp: 0,
  u: id => { const v = S && S.veh[id]; return v ? (v.u || 0) & 15 : 0; },
  velho(id) { return this.u(id) > 0; }, feito: id => !!(S && S.veh[id] && S.veh[id].u === 16),
  falta(id) { const u = this.u(id); return CONS.filter(c => u & c.b); },
  sp(id) { const u = this.u(id); return (u & 1 ? 0.75 : 1) * (u & 4 ? 0.9 : 1); }, cap(id) { return this.u(id) & 2 ? 0.6 : this.feito(id) ? 1.05 : 1; },
  // quanto pesa o tamanho do veículo no material
  tam: id => MONTA[id] || id === 'ticotico' ? 0.5 : GRANDE[id] || id === 'colheitadeira' ? 4 : ['trator', 'garoa', 'capivara', 'onca', 'gt'].includes(id) ? 2 : 1,
  mat(id, b) { const o = {}, k = this.tam(id), m = CONSB[b].m; for (const i in m) o[i] = Math.max(1, Math.ceil(m[i] * k)); return o; },
  preco: (id, b) => Real.vitrine(VEH_BY[id].p * CONSB[b].p),
  ic(id, pc, u) { const v = S.veh[id]; pc = pc === undefined ? v.pc : pc; u = u === undefined ? this.u(id) : u & 15; return 'v:' + id + ':' + pc + (u ? ':' + u : ''); },
  // ---------- o desenho ----------
  // porta de outra cor: [z, altura, comprimento, altura dela] · capô: [altura, z, largura, comprimento]
  PT: { caju: [0.12, 0.36, 0.6, 0.36], picape: [0.06, 0.46, 0.68, 0.5], capivara: [0.6, 0.46, 0.6, 0.48], onca: [0.34, 0.58, 0.64, 0.52], gt: [0.06, 0.32, 0.72, 0.3], caminhao: [1.72, 0.78, 0.62, 1.0] },
  CP: { caju: [0.85, 0.82, 1.06, 0.66], picape: [1.01, 0.98, 1.08, 0.8], onca: [1.17, 1.14, 1.2, 0.92], gt: [0.72, 0.98, 1.16, 0.94], garoa: [1.03, 1.02, 0.7, 0.62], trator: [1.31, 0.84, 0.56, 1.08] },
  RT: { quad: [0.9, 0.1], moto: [0.96, 0.2], capivara: [0.9, 1.5], colheitadeira: [1.9, 1.5], caminhao: [1.2, 2.3] }, // de onde sai a fumaça de quem não tem capô: [altura, z]
  // u pode levar mais: 32 deixa o capô aberto, e 64, a lataria só meio amassada, no meio do conserto
  g(id, col, u) { return u ? this.geo(id, col, u) : vehGeo(id, col); },
  geo(id, col, u) {
    const key = id + ':' + col + ':' + u; if (this.C[key]) return this.C[key]; const g = new Geo(); VEH[id](g, col); let h = 7; for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0; const r = mulberry32(h), P = g.pos, C = g.col, A = g.aux, n = P.length / 3; let w = 0, z0 = 9, z1 = -9; for (let i = 0; i < n; i++) { w = Math.max(w, Math.abs(P[i * 3])); z0 = Math.min(z0, P[i * 3 + 2]); z1 = Math.max(z1, P[i * 3 + 2]); }
    if (u & 8) { // tinta queimada de sol, só no que é da cor do carro
      const a = new THREE.Color(col), L = Math.hypot(a.r, a.g, a.b) || 1, d = new THREE.Color(0xb9a68c).multiplyScalar(Math.min(1, 0.3 + L)); for (let i = 0; i < n; i++) { const x = C[i * 3], y = C[i * 3 + 1], z = C[i * 3 + 2], l = Math.hypot(x, y, z) || 1; if ((x * a.r + y * a.g + z * a.b) / l / L < 0.985) continue; const k = 0.26 + 0.2 * Math.abs(Math.sin(P[i * 3 + 2] * 5.3 + P[i * 3] * 3.1)); C[i * 3] = lerp(x, d.r, k); C[i * 3 + 1] = lerp(y, d.g, k); C[i * 3 + 2] = lerp(z, d.b, k); }
    }
    if (u & 4) for (let i = 0; i < n; i++) if (A[i * 2 + 1] >= 1.7 && P[i * 3] < 0.06) { A[i * 2 + 1] = 0; C[i * 3] = 0.05; C[i * 3 + 1] = 0.05; C[i * 3 + 2] = 0.07; } // um farol queimado, do lado da batida: o que mais aparece na tela
    const f = u & 64 ? 0.4 : 1, am = (x, y, z) => { const a = smooth(z1 - 1, z1, z) * smooth(-0.2, w * 0.95, -x) * f, b = smooth(-z0 - 0.7, -z0, -z) * smooth(-0.1, w, x) * f; return [x + a * 0.17 - b * 0.1, y - a * 0.07, z - a * 0.34 + b * 0.15]; };
    if (u & 2) for (let i = 0; i < n; i++) { const q = am(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); P[i * 3] = q[0]; P[i * 3 + 1] = q[1]; P[i * 3 + 2] = q[2]; }
    const M = new THREE.Mesh(g.build(), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })), R = new THREE.Raycaster(), o = new THREE.Vector3(), v = new THREE.Vector3(), bate = (x, y, z, a, b, c) => { R.set(o.set(x, y, z), v.set(a, b, c)); const q = R.intersectObject(M, false)[0]; return q && q.point; }, cp = this.CP[id], FE = [[0x7a3a1c, 0xb4602c], [0x5e2c18, 0x94481f], [0x9a5226, 0xcc7a3a]];
    if (u & 8) {
      const pt = this.PT[id]; if (pt) { const q = bate(-4, pt[1] + pt[3] * 0.4, pt[0], 1, 0, 0); if (q) { g.b(0.05, pt[3], pt[2], q.x, pt[1], pt[0], [0x7f8b94, 0xb4bfc6], { r: 0 }); g.b(0.03, 0.05, 0.13, q.x - 0.03, pt[1] + pt[3] * 0.72, pt[0] - pt[2] * 0.3, 0x3a3d4a, { r: 0 }); } }
      const L = z1 - z0, y0 = MONTA[id] || id === 'ticotico' ? 0.62 : 0.46; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const z = z0 + L * (i + 0.28 + r() * 0.44) / 3, y = y0 + r() * 0.16; if (pt && s < 0 && Math.abs(z - pt[0]) < pt[2] / 2 + 0.16) continue; const q = bate(s * 4, y, z, -s, 0, 0); if (!q || q.x * s < 0.12) continue; const k = 0.26 + r() * 0.16, x = q.x; g.b(0.04, 0.13, k, x, y - 0.07, z, FE[i % 3], { r: 0 }); g.b(0.045, 0.09, k * 0.5, x, y + 0.05, z + k * 0.2 * (r() < 0.5 ? 1 : -1), FE[(i + 1) % 3], { r: 0 }); g.b(0.05, 0.06, k * 0.36, x, y - 0.04, z + k * 0.1, FE[1], { r: 0 }); }
      for (let i = 0; i < 3; i++) { const x = (r() - 0.5) * w * 1.1, z = z0 + L * (i + 0.3 + r() * 0.4) / 3, q = bate(x, 5, z, 0, -1, 0); if (!q || q.y < 0.5) continue; const k = 0.2 + r() * 0.14; g.b(k, 0.03, 0.17, x, q.y - 0.005, z, FE[i], { r: 0 }); g.b(k * 0.5, 0.034, 0.1, x + k * 0.36, q.y - 0.003, z + 0.09, FE[(i + 1) % 3], { r: 0 }); }
    }
    if (u & 2 && !(u & 64)) { // vidro trincado e um remendo de fita
      const q = cp ? bate(0.16, cp[0] + 0.26, 5, 0, 0, -1) : null; if (q) for (const [a, l] of [[0.5, 0.26], [-0.75, 0.2], [1.5, 0.22], [-0.1, 0.16]]) { g.push(q.x, q.y, q.z + 0.03, 0, 1); g.b(0.025, l, 0.02, Math.sin(-a) * l * 0.5, Math.cos(a) * l * 0.5 - l * 0.5, 0, 0xe4f2f8, { r: 0, rz: a }); g.pop(); }
      const t = bate(4, 0.6, z0 + 0.42, -1, 0, 0); if (t && t.x > 0.12) for (const a of [0.6, -0.6]) g.b(0.05, 0.36, 0.085, t.x, 0.42, z0 + 0.42, [0xa8b0b8, 0xdfe5ea], { r: 0, rx: a });
    }
    if (cp && (u & 2 || u & 32)) { const ab = u & 32 ? 1.02 : 0.24 * f + 0.04, [y, z, a, d] = cp; g.b(a * 0.84, 0.05, d * 0.72, 0, y - 0.03, z - 0.02, 0x23252e, { r: 0 }); if (u & 32) { g.b(a * 0.42, 0.09, d * 0.36, -0.06, y, z, [0x5a6272, 0x9aa4b4], { r: 0 }); g.b(a * 0.2, 0.12, d * 0.2, a * 0.24, y, z + 0.06, 0x3a3d4a, { r: 0 }); } g.push(0, y + 0.03, z - d / 2, u & 2 ? -0.05 : 0, 1, -ab); g.b(a, 0.05, d, 0, 0, d / 2, u & 8 ? new THREE.Color(col).lerp(new THREE.Color(0xb9a68c), 0.34).getHex() : shade(col, 1.04), { r: 0 }); g.pop(); }
    M.geometry.dispose(); M.material.dispose(); return this.C[key] = g.build();
  },
  // ---------- linhas de conserto, no celular e na sala ----------
  linhas(id) { return this.falta(id).map(c => { const m = this.mat(id, c.b), p = this.preco(id, c.b); return `<div class="gam usg"><i>${svg(c.ic)}</i><div class="tx"><b>${c.nm}</b><span>${c.x}</span></div><div class="usl">${Mate.tags(m)}<button class="pr ${Mes.livre() >= p && !Mate.falta(m) ? '' : 'no'}" data-a="ga" data-id="k:${c.b}">${rsk(p)}</button></div></div>`; }).join(''); },
  botoes(id) { return this.falta(id).map(c => { const m = this.mat(id, c.b), p = this.preco(id, c.b), f = Mate.falta(m); return `<button class="bxl usb ${f || Mes.livre() < p ? 'cr' : ''}" data-s="k" data-k="${c.b}"><i>${svg(c.ic)}</i><span><b>${c.nm}</b><small>${c.x}</small></span><em>${rsk(p)}${Mate.tags(m)}</em></button>`; }).join(''); },
  estado(id) { const n = this.falta(id).length; return n ? `${n} ${n > 1 ? 'consertos' : 'conserto'} por fazer` : this.feito(id) ? 'Restaurado por você' : ''; },
  // tem tudo para começar? Se falta material, a tela diz onde conseguir
  pode(id, b) { if (!(this.u(id) & b)) return false; return Mate.precisa(CONSB[b].nm, this.mat(id, b)) && Mes.pode(this.preco(id, b)); },
  // ---------- os passos de cada conserto ----------
  // l: o lado (f frente, c canto da frente, para o capô continuar à vista, d direita, e esquerda) · s: segundos · t: o que se lê no botão · g e f: gesto e ferramenta · c: cada quanto bate · k: faísca · som · fim(c): o que muda no carro quando o passo acaba
  L(id, b, cor) {
    const u = this.u(id), AC = [0xffe27a, 0xffb03a, 0xffffff], roda = (c, v) => { const q = c.pn; if (q) q.parent.visible = v; }, cp = !!this.CP[id];
    if (b === 1) return [
      { l: 'c', s: 1.3, t: 'Abrindo o capô', ic: 'oficina', g: 'aperta', f: 'chave', c: 0.8, k: AC, som: 'bate', fim: c => { if (cp) c.est(u | 32); } },
      { l: 'c', s: 2.8, t: 'Trocando as peças', ic: 'oficina', g: 'martela', f: 'martelo', c: 0.55, k: AC, som: 'bate' },
      { l: 'c', s: 1.8, t: 'Dando partida', ic: 'raio', g: 'usa', f: 'chave', c: 0.3, k: [0x5c5c66, 0x8a8a94, 0xb4b4bc], fu: 1, som: 'bate', fim: c => c.est(u & ~1) }];
    if (b === 2) return [
      { l: 'e', s: 2.4, t: 'Desamassando', ic: 'martelo', g: 'martela', f: 'martelo', c: 0.55, k: AC, som: 'bate', fim: c => c.est(u | 64) },
      { l: 'c', s: 2.4, t: 'Desamassando', ic: 'martelo', g: 'martela', f: 'martelo', c: 0.55, k: AC, som: 'bate', fim: c => c.est(u & ~2) },
      { l: 'd', s: 1.4, t: 'Apertando tudo', ic: 'oficina', g: 'aperta', f: 'chave', c: 0.8, k: AC, som: 'bate' }];
    if (b === 4) return [
      { l: 'e', s: 1.5, t: 'Tirando o pneu', ic: 'oficina', g: 'aperta', f: 'chave', c: 0.8, k: AC, som: 'bate', fim: c => roda(c, false) },
      { l: 'e', s: 1.7, t: 'Pondo o pneu novo', ic: 'oficina', g: 'aperta', f: 'chave', c: 0.8, k: AC, som: 'bate', fim: c => { roda(c, true); c.reto(); } },
      { l: 'c', s: 1.3, t: 'Trocando a lâmpada', ic: 'raio', g: 'aperta', f: '', c: 0.7, k: [0xfff6d0, 0xffffff], som: 'ui', fim: c => c.est(u & ~4) }];
    const P = PAINTS[cor === undefined ? S.veh[id].pc : cor], LX = [0xc87a3c, 0x9a5226, 0xe8b07a], TN = [P, shade(P, 1.25), 0xffffff];
    return [
      { l: 'e', s: 1.5, t: 'Lixando', ic: 'lavar', g: 'limpa', f: 'esponja', c: 0.1, k: LX, po: 1 }, { l: 'd', s: 1.5, t: 'Lixando', ic: 'lavar', g: 'limpa', f: 'esponja', c: 0.1, k: LX, po: 1, fim: c => c.est(u & ~8) },
      { l: 'd', s: 1.3, t: 'Pintando', ic: 'pincel', g: 'borrifa', f: 'pistola', c: 0.05, k: TN, po: 1, tn: 1 }, { l: 'f', s: 1, t: 'Pintando', ic: 'pincel', g: 'borrifa', f: 'pistola', c: 0.05, k: TN, po: 1, tn: 1 }, { l: 'e', s: 1.3, t: 'Pintando', ic: 'pincel', g: 'borrifa', f: 'pistola', c: 0.05, k: TN, po: 1, tn: 1, fim: c => c.paint(P) }];
  },
  // ---------- na cobertura, ou onde o veículo estiver na fazenda ----------
  fora(id, b, cor) {
    if (!Gar.pode(id) || !this.pode(id, b)) return; const c = cars[id], L = this.L(id, b, cor); let ja = 0; this.tr = id; const ate = i => { while (ja < i) { const q = L[ja++]; if (q.fim) q.fim(c); if (q.fim) this.poeira(id); } };
    Gar.passos(id, L.map(q => [q.l, q.s, q.t, q.ic]), (J, dt, q, i) => {
      ate(i); const e = L[i], a = Gar.alvo(id); if (P.body.act <= 0) { P.body.do(e.g, e.f, e.c < 0.2 ? 1.3 : e.c); if (e.tn) Som.perto('spray', P.x, P.z, 9, 0.4); J.b = 0.25; }
      if (e.c < 0.2 || e.fu) { if ((J.n -= dt) <= 0) { J.n = e.fu ? 0.09 : e.c; const w = Math.random() * TAU; spark(a[0] + Math.cos(w) * 0.4, (e.fu ? 0.9 : 0.35) + Math.random() * 0.7, a[1] + Math.sin(w) * 0.4, e.k, 1, e.fu ? { s: 0.3, up: 1.3, r: 0.17 * (1 - J.t / e.s * 0.7), g: -0.2, grow: 1.7, l: 0.9 } : { s: 0.3, up: 0.6, r: 0.08, g: e.tn ? 0 : 1.4, grow: e.tn ? 1.5 : 1, l: 0.5 }); } if (e.fu && c) { c.body.position.x = Math.sin(simT * 40) * 0.02; if (!J.pt && J.t > 0.9) { J.pt = 1; Snd.play('porta'); } } }
      else if (J.b > 0 && (J.b -= dt) <= 0) { Som.perto(e.som, P.x, P.z, 12, 0.45); spark(a[0], 0.65, a[1], e.k, 5, { s: 1.1, up: 1, r: 0.04, l: 0.35 }); buzz(6); if (c) c.g.rotation.z = (Math.random() - 0.5) * 0.02; }
    }, () => { ate(L.length); if (c) c.body.position.x = 0; if (this.pronta(id, b, cor)) { Gar.brilha(id); P.body.do('palmas', '', 1); setTimeout(() => this.festa(id), 1300); } this.tr = ''; });
  },
  poeira(id) { const v = S.veh[id], q = Laco.med(id); if (v) spark(v.x, 0.5, v.z + q.l * 0.2, [0xffffff, 0xf0e4c8], 10, { s: 1.4, up: 1, r: 0.09, grow: 1.4, g: 1, l: 0.5, w: q.w }); },
  // ---------- dentro da garagem ----------
  sala(id, b, cor) { const K = Boxe.K[id]; if (!K) return; if (!this.pode(id, b)) { if (!sheetOn) Boxe.painel(id); return; } this.tr = id; Boxe.servico(id, A => this.salaS(K, A, b, cor)); },
  *salaS(K, A, b, cor) {
    const B = Boxe, id = K.id, L = this.L(id, b, cor), w = Math.min(1.1, K.b.w / 2), nz = K.z + K.b.z1, esq = K.x - w - 0.5, dir = K.x + w + 0.5; let ex = null; if (b === 4) { ex = mesh(geo('bx_macaco'), MAT.std); ex.position.set(K.x, 0, nz + 0.1); Dentro.g.add(ex); K.ap = 1; yield* B.anda(A, K.x + 0.1, nz + 0.55); B.olha(A, K.x, K.z); A.p.do('aperta', '', 0.5); yield* B.sobe(K, 0.18, 0.5); }
    for (const e of L) {
      const fr = e.l === 'f' || e.l === 'c', x = e.l === 'c' ? K.x + K.b.w * 0.4 : fr ? K.x : e.l === 'e' ? esq : dir, z = fr ? nz + 0.45 : K.z + K.b.l * 0.2; if (!fr && Math.abs(A.x - x) > 0.3) { if (Math.abs(A.z - nz - 0.45) > 0.3) yield* B.anda(A, A.x, nz + 0.5); yield* B.anda(A, x, nz + 0.5); } else if (fr && Math.abs(A.x - x) > 0.3) yield* B.anda(A, A.x, nz + 0.45); yield* B.anda(A, x, z); B.olha(A, e.l === 'c' ? K.x + 0.15 : K.x, fr ? K.z : z); let t = 0, n = 0, p = 0.25, pt = 0;
      while (t < e.s) {
        if (A.p.act <= 0) { A.p.do(e.g, e.f, e.c < 0.2 ? 1.3 : e.c); p = 0.25; if (e.tn) B.som('spray', K, 0.4); } const dt = yield; t += dt; const ax = lerp(A.x, K.x, 0.45), az = fr ? nz - 0.1 : A.z;
        if (e.c < 0.2 || e.fu) { if ((n -= dt) <= 0) { n = e.fu ? 0.09 : e.c; B.pinga(ax + (Math.random() - 0.5) * 0.7, (e.fu ? 0.9 : 0.35) + Math.random() * 0.7, az + (Math.random() - 0.5) * 0.8, e.k, 1, e.fu ? { s: 0.3, up: 1.3, r: 0.17 * (1 - t / e.s * 0.7), g: -0.2, grow: 1.7, l: 0.9 } : { s: 0.3, up: 0.6, r: 0.07, g: e.tn ? 0 : 1.4, grow: e.tn ? 1.5 : 1, l: 0.5 }); } if (e.fu) { K.c.body.position.x = Math.sin(t * 40) * 0.02; if (!pt && t > 0.9) { pt = 1; B.som('porta', K); } } }
        else if ((p -= dt) <= 0) { p = e.c; B.som(e.som, A, 0.45); if (!B.rap) buzz(6); B.pinga(ax, 0.65 + K.y, az, e.k, 6, { s: 1.2, up: 1.1, r: 0.04, l: 0.4 }); }
      }
      if (e.fim) { e.fim(K.c); B.pinga(K.x, 0.5, K.z + K.b.l * 0.2, [0xffffff, 0xf0e4c8], 10, { s: 1.4, up: 1, r: 0.08, grow: 1.4, g: 1, l: 0.5, w: K.b.w }); }
    }
    K.c.body.position.x = 0; if (ex) { yield* B.sobe(K, 0, 0.35); Dentro.g.remove(ex); K.ap = 0; K.y = 0; B.mostra(K); } let f = 0; if (this.pronta(id, b, cor)) { K.pc = S.veh[id].pc; B.brilha(K); A.p.do('palmas', '', 1); f = this.feito(id); } this.tr = ''; B.foi(() => { if (f) setTimeout(() => this.festa(id), 700); else B.reabre(id); });
  },
  // só agora cobra
  pronta(id, b, cor) {
    const v = S.veh[id], c = CONSB[b], m = this.mat(id, b), p = this.preco(id, b); if (!v || !(this.u(id) & b) || Mate.falta(m) || !Mes.pode(p)) return false; cash(-p, 'inv', { w: c.nm + ' · ' + VEH_BY[id].nm, x: 'Garagem da fazenda' }); S.st.spent = cent((S.st.spent || 0) + p); Mate.gasta(m); v.u = v.u & 15 & ~b; if (!v.u) v.u = 16; if (b === 8 && PAINTS[cor] !== undefined) v.pc = cor; if (cars[id]) { cars[id].est(this.u(id)); cars[id].paint(PAINTS[v.pc]); }
    addXp(Math.round(6 + Math.pow(Real.era(p), 0.48) * 0.8)); stat('consertou', 1); if (v.u === 16) { stat('restaurou', 1); this.fe = id; } Snd.play('obra'); buzz([20, 30, 20]); toast(c.ok); refreshLoad(id); saveLocal(); return true;
  },
  // o último conserto: antes e depois
  fe: '', festa(id) {
    if (this.fe !== id || !S.veh[id]) return; if (mode !== 'play' || sheetOn) { setTimeout(() => this.festa(id), 900); return; } this.fe = ''; const v = VEH_BY[id], pc = S.veh[id].pc; Snd.play('meta'); Confete.solta(40);
    sheet(`<div class="day unb usf"><small>Restaurado por você</small><h2>${v.nm}, melhor que novo</h2><div class="bxq"><i>${img('v:' + id + ':' + pc + ':15')}</i>${svg('dir')}<i class="nv">${img('v:' + id + ':' + pc)}</i></div><p>${v.cap ? `Anda na velocidade de sempre e leva ${fmt(Gar.cap(id))}: 5% a mais que um zero quilômetro.` : 'Anda na velocidade de sempre, e o motor nem reclama.'}</p><button class="btn go" data-s="x">Que orgulho</button></div>`, { f: () => { closeSheet(); if (Dentro.on === 'garagem') Boxe.reabre(id); } });
  },
  // ---------- a cada pouco: o desenho acompanha o salvamento (no jogo a dois, o conserto pode ser do outro aparelho) ----------
  passo(dt) {
    if ((this.tp -= dt) > 0 || !S) return; this.tp = 0.4; if (this.tr && !Gar.obr && !(Dentro.on === 'garagem' && Boxe.sv)) { const c = cars[this.tr]; if (c) { c.body.position.x = 0; if (c.pn) c.pn.parent.visible = true; c.est(-1); } this.tr = ''; }
    for (const id in S.veh) { if (id === this.tr) continue; const u = this.u(id), c = cars[id]; if (c && (c.u || 0) !== u) { c.est(u); if (S.veh[id].pc !== undefined) c.paint(PAINTS[S.veh[id].pc]); } const K = Dentro.on === 'garagem' && !Boxe.sv && Boxe.K[id]; if (K && (K.c.u || 0) !== u) K.c.est(u); }
  },
  // o que vem de fora: um número inteiro, de 1 a 16
  ok: v => v.u === undefined || (Number.isInteger(v.u) && v.u >= 1 && v.u <= 16),
};
// ---------- o veículo em si ----------
Object.assign(Car.prototype, {
  // u: o que está quebrado. -1 desfaz o que um conserto interrompido deixou pela metade
  est(u) {
    if (u < 0) { u = this.u0 || 0; this.u = -2; } if ((this.u || 0) === u) return; if (!(u & 96)) this.u0 = u; this.u = u; this.shell.geometry = Usado.g(this.id, this.cor, u); if (!this.pn && this.wh.length) { let b = null, z = -9; for (const m of this.wh) { const p = m.parent.position; if (p.x < 0.01 && p.z > z) { z = p.z; b = m; } } this.pn = b; this.pn.userData.y = b.parent.position.y; } if (u & 4) this.murcha(); else this.reto();
  },
  // o pneu da frente, vazio, e o carro torto por causa dele
  murcha() { const m = this.pn; if (!m) return; const y = m.userData.y, d = !!MONTA[this.id] && this.id !== 'quad'; m.parent.scale.set(1.12, 0.74, 1); m.parent.position.y = y * 0.74; this.tz = d ? 0 : 0.055; this.body.rotation.z = this.tz; this.body.rotation.x = 0.03; },
  reto() { const m = this.pn; if (!m) return; m.parent.scale.set(1, 1, 1); m.parent.position.y = m.userData.y; this.tz = 0; this.body.rotation.z = 0; this.body.rotation.x = 0; },
  fuma(dt, v) {
    if ((this.fu = (this.fu || 0) - dt) > 0 || !this.g.parent || !this.g.visible) return; this.fu = v > 0.4 ? 0.1 + Math.random() * 0.12 : 0.3 + Math.random() * 0.4; const c = Usado.CP[this.id], r = Usado.RT[this.id] || [0.9, 0.6]; this.g.updateWorldMatrix(true, false); _v1.set(c ? 0.1 : 0, c ? c[0] : r[0], c ? c[1] + 0.1 : r[1]).applyMatrix4(this.g.matrixWorld); spark(_v1.x, _v1.y, _v1.z, [0x77777f, 0x9c9ca6, 0xc4c4cc], 1, { s: 0.3, up: 1.2, r: 0.15, g: -0.25, grow: 1.9, l: 1.2, w: 0.25 });
  },
});
{ const a = Car.prototype.anim; Car.prototype.anim = function (dt, v, turn, work) { a.call(this, dt, v, turn, work); const u = this.u; if (!u) return; if (this.tz) this.body.rotation.z += this.tz; if (u & 4) { if (this.beam) this.beam.visible = false; if (Math.abs(v) > 0.4) this.body.position.y += Math.sin(this.spin * 2.6) * 0.03; } if (u & 1 && dt > 0) { this.body.position.y += Math.sin(U.time.value * 34) * 0.012; this.fuma(dt, Math.abs(v)); } }; }
