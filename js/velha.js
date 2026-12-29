'use strict';
// ============================================================
// velha.js — o Pátio do Tião, na frente da lavra: a forja velha, a serra velha e o lugar do leilão de carros (pregao.js)
//   Existe desde sempre e serve para todo mundo. É onde a pessoa faz os primeiros pregos, parafusos, vigas e tábuas
//   A forja usa o jeito de trabalhar da Ferraria (Forja.vl = 1), com fornadas menores. A serra é só daqui: mais devagar que a do rancho
//   Velha.F e Velha.B: o meio da forja e o da serra. O desenho fica todo em peças paradas do mapa
// ============================================================
const Velha = { F: [71.35, 3.05], B: [75.1, 3.0], em: [71.6, 4.7], pr: 0, fs: 0, ts: 0, tp: 0, mv: null, fo: null };
{
  const LOG = [0x6a4a30, 0xa07850], TB = [[0x7d5a3c, 0xa98258], [0x6c4e36, 0x957250], [0x8a6846, 0xb8925f], [0x74563c, 0x9f7a55]], ZN = [[0x8a5a40, 0xb67a54], [0x7f8a92, 0xaeb8bc], [0x94604a, 0xc08860], [0x727e88, 0x9dabb2], [0xa0684a, 0xcb9268]], PD = [0x6e6878, 0xa89fa8], FE = [0x3a4256, 0x8b97ac], MU = [0x4d7a3a, 0x86b254];
  model('forjav', g => {
    // chão de pedra gasta, com terra aparecendo
    for (const [x, z, w, d, k] of [[-1.5, 0.35, 0.6, 0.5, 0], [-0.85, 0.5, 0.52, 0.56, 1], [-0.25, 0.28, 0.56, 0.44, 2], [0.42, 0.02, 0.62, 0.48, 1], [1.02, -0.26, 0.5, 0.5, 0], [-0.62, -0.2, 0.5, 0.44, 0], [0.06, -0.62, 0.52, 0.42, 2], [-1.42, -0.32, 0.46, 0.46, 1], [0.7, 0.78, 0.5, 0.4, 2], [-0.1, 0.96, 0.46, 0.34, 0], [1.5, -0.7, 0.44, 0.4, 1]]) g.b(w, 0.045, d, x, 0, z, [0x9a9186, 0xaaa195, 0x8c8478][k], { r: 0.01, ry: (x * 7 + z * 3) % 0.3 });
    // parede do fundo: tábua de todo tamanho, uma faltando
    g.b(3.3, 0.1, 0.09, 0, 0.5, -1.8, LOG, { r: 0 }); g.b(3.3, 0.1, 0.09, 0, 1.32, -1.8, LOG, { r: 0 }); for (let i = 0; i < 12; i++) { if (i === 7) continue; g.b(0.25, 1.52 + [0, 0.12, -0.08, 0.05, 0.16, -0.04, 0.08][i % 7], 0.055, -1.52 + i * 0.277, 0.02, -1.73, TB[(i * 3 + 1) % 4], { r: 0, rz: [0, 0.015, -0.02, 0.01][i % 4] }); }
    for (const [x, z, h, a] of [[-1.72, -1.72, 2.06, 0.02], [1.72, -1.72, 2.0, -0.03], [-1.74, -0.58, 1.84, -0.03], [1.74, -0.58, 1.78, 0.04]]) g.c(0.075, 0.095, h, x, 0, z, LOG, { seg: 8, rz: a }); g.c(0.07, 0.07, 3.72, 0, 1.86, -0.58, LOG, { seg: 8, axis: 'x' }); g.c(0.07, 0.07, 3.66, 0, 2.06, -1.72, LOG, { seg: 8, axis: 'x' });
    // telhado de zinco remendado, com uma folha escorregada
    g.push(0, 2.08, -1.2, 0, 1, 0.19); for (let i = 0; i < 5; i++) { const w = 0.78, x = -1.52 + i * 0.76, dz = i === 3 ? 0.17 : 0; g.b(w, 0.045, 1.5, x, i % 2 * 0.025, dz, ZN[i], { r: 0, ry: i === 3 ? 0.05 : 0 }); for (let j = 0; j < 4; j++) g.b(0.05, 0.03, 1.5, x - 0.27 + j * 0.18, 0.04 + i % 2 * 0.025, dz, shade(ZN[i][1], j % 2 ? 1.12 : 0.86), { r: 0, ry: i === 3 ? 0.05 : 0 }); } g.b(0.5, 0.03, 0.42, 0.42, 0.09, 0.12, [0x9c3a2c, 0xc8543c], { r: 0, ry: 0.2 }); g.b(0.05, 0.05, 0.05, 0.24, 0.1, -0.02, 0x3a4256, { r: 0 }); g.b(0.05, 0.05, 0.05, 0.6, 0.1, 0.24, 0x3a4256, { r: 0 }); for (const [x, z] of [[-1.3, -0.3], [1.35, 0.3]]) { g.s(0.13, x, 0.12, z, PD, { det: 1 }); } g.pop();
    // fornalha de pedra do campo, com a boca torta, limo e um cano de ferro no lugar da chaminé
    g.b(1.16, 0.86, 0.84, -1.02, 0, -1.26, 0x4c4650, { r: 0.02 }); const PC = [[0x7a7480, 0xb2aab0], [0x6a6470, 0x9a929a], [0x86807c, 0xc0b8b0], [0x706a78, 0xa69ea6]]; let n = 0; for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) { const x = -1.5 + i * 0.24 + (j % 2 ? 0.07 : -0.03), y = 0.02 + j * 0.215; if (j > 0 && j < 3 && Math.abs(x + 1.02) < 0.26) continue; g.b(0.2 + n % 3 * 0.02, 0.18 + n % 2 * 0.02, 0.1, x, y, -0.83 + n % 2 * 0.012, PC[n++ % 4], { r: 0.035, rz: ((n * 5) % 7 - 3) * 0.02 }); }
    g.b(0.56, 0.42, 0.06, -1.02, 0.26, -0.82, 0x1a0c0c, { r: 0 }); g.b(0.74, 0.12, 0.14, -1.02, 0.67, -0.8, [0x8a847c, 0xc8c0b6], { r: 0.03, rz: 0.03 }); for (let i = 0; i < 6; i++) g.b(0.09, 0.06 + (i % 2) * 0.03, 0.05, -1.24 + i * 0.086, 0.27, -0.785, [0xe0481c, 0xff8a2a, 0xf0641e][i % 3], { r: 0, glow: -0.9 });
    g.b(1.26, 0.1, 0.94, -1.02, 0.85, -1.26, [0x8d857c, 0xb8b0a4], { r: 0.03 }); g.c(0.2, 0.42, 0.36, -1.02, 0.94, -1.34, [0x5a4a48, 0x8a6f66], { seg: 10 }); g.c(0.15, 0.15, 1.5, -1.02, 1.26, -1.36, [0x6b4438, 0xa86c50], { seg: 10 }); for (const y of [1.5, 2.36]) g.c(0.17, 0.17, 0.06, -1.02, y, -1.36, 0x4a3a3c, { seg: 10 }); for (const a of [0, 2.1, 4.2]) g.b(0.03, 0.16, 0.03, -1.02 + Math.cos(a) * 0.13, 2.72, -1.36 + Math.sin(a) * 0.13, 0x3a3038, { r: 0 }); g.c(0.03, 0.27, 0.13, -1.02, 2.84, -1.36, [0x7a4a3a, 0xb87a58], { seg: 10 }); for (const [x, z, r] of [[-1.5, -0.84, 0.09], [-1.36, -0.82, 0.07], [-0.56, -0.86, 0.08]]) g.blob(r, x, 0.9, z, MU, { det: 1, amp: 0.3, seed: 3 });
    // toco com o fole, carvão numa lata e ferramenta pendurada
    g.c(0.29, 0.32, 0.42, 0, 0, -1.3, LOG, { seg: 10 }); g.c(0.26, 0.26, 0.015, 0, 0.42, -1.3, 0xd0a068, { seg: 10 }); g.b(0.26, 0.09, 0.09, -0.36, 0.47, -1.3, FE, { r: 0 });
    g.b(1.2, 0.06, 0.06, 1.0, 1.38, -1.67, TB[2], { r: 0 }); for (const s of [-1, 1]) g.b(0.032, 0.52, 0.03, 0.66 + s * 0.04, 0.84, -1.63, 0x7a5a50, { r: 0, rz: s * 0.1 }); g.b(0.045, 0.44, 0.04, 0.96, 0.92, -1.63, TB[2], { r: 0 }); g.b(0.2, 0.12, 0.09, 0.96, 0.84, -1.62, FE, { r: 0.01 }); g.tor(0.13, 0.034, 1.3, 1.16, -1.63, [0x8a5a44, 0xc08a68], { rx: 0 });
    g.c(0.3, 0.27, 0.42, 1.32, 0, -1.26, [0x5a6a74, 0x8c9ca4], { seg: 12 }); g.c(0.31, 0.31, 0.05, 1.32, 0.38, -1.26, [0x8a5a44, 0xb87a58], { seg: 12 }); for (let i = 0; i < 7; i++) g.b(0.16, 0.13, 0.16, 1.32 + Math.cos(i * 2.4) * 0.13 * (i ? 1 : 0), 0.4 + (i ? 0 : 0.06), -1.26 + Math.sin(i * 2.4) * 0.13, i % 2 ? [0x17151f, 0x45424f] : [0x232130, 0x55525f], { r: 0.02, ry: i });
    // meio barril de água, ferro-velho e a bigorna no toco
    g.c(0.32, 0.27, 0.48, 1.34, 0.02, 0.42, [0x6a4a34, 0x9c7450], { seg: 12 }); for (const y of [0.1, 0.38]) g.c(0.328, 0.315, 0.045, 1.34, y, 0.42, [0x7a4a3a, 0xa86c50], { seg: 12 }); g.c(0.28, 0.28, 0.02, 1.34, 0.485, 0.42, 0x3f94c4, { seg: 12 }); g.b(0.2, 0.012, 0.05, 1.28, 0.5, 0.4, 0xbfe8f8, { r: 0 });
    g.b(0.84, 0.06, 0.07, -1.32, 0.02, 0.86, [0x7a4a3a, 0xb87a58], { r: 0, ry: 0.1 }); g.b(0.74, 0.06, 0.07, -1.28, 0.02, 0.98, FE, { r: 0, ry: -0.08 }); g.tor(0.2, 0.05, -1.62, 0.05, 0.62, [0x7a4a3a, 0xa86c50], { rx: Math.PI / 2 });
    g.push(0.25, 0.02, 0.5, 0, 1.22); MODELS.fj_bigorna(g); g.pop(); g.ao(0.55, 0.86);
  });
  // o cavalete da serra: dois xis de tronco, serragem no chão e a pilha de tábuas atrás
  model('serrav', g => {
    for (const [x, z, a, b] of [[0.1, 0.24, 1.5, 1], [-0.32, 0.5, 0.8, 0.5], [0.42, 0.46, 0.7, 0.56]]) g.c(a * 0.42, a * 0.44, 0.02, x, 0, z, b === 1 ? 0xe0bd84 : 0xf0d49c, { seg: 10 }); for (const z of [-0.36, 0.36]) { for (const s of [-1, 1]) g.push(0, 0, z + s * 0.05, 0, 1, 0, s * 0.5).c(0.055, 0.065, 1.16, 0, 0, 0, LOG, { seg: 7 }).pop(); g.c(0.04, 0.04, 0.52, 0, 0.3, z + 0.12, LOG, { seg: 7, axis: 'x' }); } g.c(0.045, 0.045, 0.9, 0, 0.3, 0, LOG, { seg: 7, axis: 'z' });
    // tábuas empilhadas e toras à espera, atrás
    for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) g.b(1.5 - (i * 5 + j * 3) % 4 * 0.05, 0.07, 0.19, 0.2 + ((i + j) % 2 ? 0.05 : 0), 0.08 + j * 0.085, -1.52 + i * 0.21, [[0xb98048, 0xeec48a], [0xa8703e, 0xdcab70], [0xc48c52, 0xf4d09a]][(i + j * 2) % 3], { r: 0 }); for (const x of [-0.3, 0.7]) g.b(0.1, 0.08, 0.7, x, 0, -1.31, LOG, { r: 0 });
    for (const [x, y] of [[-1.02, 0.15], [-0.72, 0.15], [-0.87, 0.4]]) { g.c(0.15, 0.15, 0.8, x, y, -1.4, LOG, { seg: 9, axis: 'z' }); g.c(0.125, 0.125, 0.02, x, y, -0.99, 0xf0cd92, { seg: 9, axis: 'z' }); g.c(0.06, 0.06, 0.024, x, y, -0.985, 0xd9a462, { seg: 8, axis: 'z' }); } g.ao(0.6, 0.86);
  });
  // um lampião de poste, igual ao da entrada da lavra
  model('velha_poste', g => { g.b(0.14, 2.5, 0.14, 0, 0, 0, [0x5f3c22, 0xa8733f], { r: 0.01 }); g.b(0.2, 0.08, 0.2, 0, 2.48, 0, 0xe0b880, { r: 0 }); g.b(0.36, 0.06, 0.06, 0.18, 2.2, 0.03, [0x6f4828, 0xbd854c], { r: 0 }); g.c(0.05, 0.1, 0.06, 0.32, 2.08, 0.04, 0x3a4152, { seg: 8 }); g.c(0.09, 0.09, 0.2, 0.32, 1.88, 0.04, 0xffd878, { seg: 8, glow: 1 }); g.c(0.1, 0.1, 0.04, 0.32, 1.84, 0.04, 0x3a4152, { seg: 8 }); });
}
Object.assign(Velha, {
  aqui: () => !Visita.on, // na fazenda de outra pessoa ninguém gasta o próprio material
  fpt: (x, z) => [Velha.F[0] + x, Velha.F[1] + z], bpt: (x, z) => [Velha.B[0] + x, Velha.B[1] + z],
  // ---------- no mapa ----------
  chao() { dirt(68.9, 0.7, 76.3, 4.9, 0.5); dirt(67.0, 2.6, 69.6, 3.9, 0.2); },
  planta() {
    const F = this.F, B = this.B, G = new THREE.Group(), bota = (nm, x, y, z) => { const m = mesh(geo(nm), MAT.std); m.position.set(x, y, z); G.add(m); return m; }, C = (o, L) => { for (const q of L) addCol(o[0] + q[0], o[1] + q[1], q[2], q[3]); };
    bota('forjav', F[0], 0, F[1]); this.fo = bota('fj_fole', F[0], 0.42, F[1] - 1.3); bota('serrav', B[0], 0, B[1]); this.mv = { tora: bota('len_torz', B[0], 0.86, B[1]), serra: bota('len_serrote', B[0], 1.04, B[1] + 0.2) }; bota('velha_poste', 73.5, 0, 1.0); World.scene.add(G);
    C(F, [[0, -1.78, 1.76, 0.12], [-1.02, -1.24, 0.62, 0.46], [0, -1.3, 0.32, 0.26], [1.32, -1.26, 0.34, 0.3], [0.28, 0.5, 0.42, 0.18], [1.34, 0.42, 0.3, 0.26], [-1.3, 0.92, 0.44, 0.14], [1.74, -0.58, 0.1, 0.1]]); C(B, [[0, 0, 0.42, 0.56], [0, -1.35, 1.1, 0.42]]); addCol(73.5, 1.0, 0.12, 0.12);
    Campo.luz.push([F[0] - 1, F[1] - 0.2, 2, 1.3], [73.8, 1.6, 2, 1.4]); this.pose();
  },
  // ---------- serra: a tora vira tábua conforme a pessoa puxa ----------
  pose() { const M = this.mv; if (!M) return; const has = !!S && Mate.n('madeira') > 0 || this.pr > 0; M.tora.visible = has; M.serra.position.x = this.B[0] + Math.sin(this.fs * 7) * 0.2; M.serra.position.y = has ? 1.0 - this.pr * 0.32 : 0.98; M.serra.visible = true; },
  serrar() {
    if (Lenha.J || !this.aqui()) return; if (Mate.n('madeira') < 1) { Snd.play('ui'); sheet(`<div class="day unb"><small>Serra velha</small><div class="unf">${img('i:madeira')}</div><h2>Falta madeira</h2><p>Cada madeira vira duas tábuas. As árvores ficam na sua fazenda: corte algumas e traga para cá.</p><div class="two"><button class="btn" data-s="x">Depois</button><button class="btn go" data-s="v">Voltar para a fazenda</button></div></div>`, { f: k => { closeSheet(); if (k === 'v') Onibus.vai(Sitio.pt('casa', 0, 3)[0], Sitio.pt('casa', 0, 3)[1], 'fazenda'); } }); return; }
    stopAll(); Lenha.J = { k: 'serra', ic: 'serra', tt: 'Parar', pare: 1, t: 0, n: 0, o: (J, dt) => this.mao(J, dt), fim: () => { const b = P.body; b.act = 0; b.hold(''); saveLocal(); } }; if (!S.seen.lsr) { S.seen.lsr = 1; toast('A serra continua sozinha. Para parar, ande ou toque de novo.'); }
  },
  mao(J, dt) {
    const q = this.bpt(-1.14, 0.14), k = Math.min(1, dt * 9), b = P.body; J.t += dt; P.x += (q[0] + Math.sin(this.fs * 7) * 0.035 - P.x) * k; P.z += (q[1] - P.z) * k; P.ry += angTo(P.ry, Math.PI / 2) * k; if (J.t < 0.22) return; if (b.act <= 0.1 || b.actK !== 'serrar') b.do('serrar', '', 9);
    if (Mate.n('madeira') < 1) { this.pr = 0; this.pose(); Lenha.para(); b.sente('feliz', 1.4); toast(`A madeira acabou. Você tem ${Mate.qt('tabua', Mate.n('tabua'))}.`); return; }
    this.fs += dt; this.pr += dt / 1.8; const x = this.B[0], z = this.B[1] + 0.2; if ((this.tp -= dt) <= 0) { this.tp = 0.07; spark(x + 0.1, 0.8, z + 0.12, [0xf6d9a0, 0xfff0cc, 0xe8b878], 1, { s: 0.7, up: 1.1, r: 0.055, g: 5, l: 0.55 }); } if ((this.ts -= dt) <= 0) { this.ts = 0.45; const K = Snd.K(), s = this.vs = -(this.vs || 1); if (K && S.set.snd) K.noise(0.32, 0.1, s > 0 ? 1350 : 1050, 1.5, { f2: s > 0 ? 2100 : 760 }); buzz(6); }
    if (this.pr >= 1) { this.pr = 0; Mate.poe('madeira', -1); Mate.poe('tabua', 2); stat('tabuas', 2); stat('serrou', 2); addXp(1); combo.tabua = (combo.tabua || 0) + 2; comboT = 1.8; HUD.combo(combo); for (let i = 0; i < 2; i++) Gesto.depois(i * 0.07, () => flyItem('tabua', x + 0.4, 0.9, z)); Snd.play('colhe'); buzz(10); } this.pose();
  },
  // ---------- ir até lá ----------
  vai(o, r) { // o: 'forja' ou 'serra'. r: a receita
    if (Phone.on) Phone.close(true); if (sheetOn) closeSheet(); if (!this.aqui()) { toast('Primeiro, volte para a sua fazenda.'); return; } const q = o === 'serra' ? this.bpt(-1.14, 0.9) : this.fpt(0.25, 1.4), f = () => o === 'serra' ? this.serrar() : Forja.abre(r, 1);
    if (Dentro.on) { Dentro.sai(() => this.vai(o, r)); return; } if (P.veh) { Way.on = { x: q[0], z: q[1], nm: 'Pátio do Tião' }; toast('Marcado no mapa: Pátio do Tião.'); return; } if (dist(P.x, P.z, q[0], q[1]) < 1.7) { f(); return; } Onibus.vai(q[0], q[1], 'Pátio do Tião', f);
  },
  toca(at) { for (const h of [0.5, 1.2, 1.9]) { const q = at(h), a = q[0] - this.F[0], b = q[1] - this.F[1], c = q[0] - this.B[0], d = q[1] - this.B[1]; if (Math.abs(a) < 1.9 && b > -1.9 && b < 0.9) return 'forja'; if (Math.abs(c) < 1.2 && d > -1.7 && d < 0.7) return 'serra'; } return ''; },
  // ---------- metas: do ferro da lavra ao prego ----------
  ferros: () => Math.min(4, S.st.m_ferro || 0) + Math.min(4, S.st.m_carvao || 0),
  qr: '', // o que a meta pede da lavra agora, para o guia de lá de dentro
  qo: 0, qf: 0, // já dá para uma fornada · a galeria não tem mais
  guia(k, T, fa, nd) { // fa: quantas tábuas faltam, para juntar a madeira toda antes de ir serrar · nd: ferro e carvão da obra inteira · k: 'ferroc' (ferro e carvão da lavra), 'fj_prego', 'fj_parafuso', 'fj_viga' ou 'tabua'
    const G = Guia; if (mode === 'phone') return { el: '#ph [data-a=close]', t: 'Feche o celular.' };
    if (k === 'tabua') { if (Lenha.J) return null; const nm = P.x > 44 ? 1 : Math.min(8, Math.ceil((fa || 2) / 2)); if (Mate.n('madeira') < nm && (!Mate.n('madeira') || Lenha.perto('madeira'))) return Canteiro.mao('madeira', T, nm > 1 ? `Para as tábuas, junte ${nm} madeiras (${Mate.n('madeira')} de ${nm}). ` : 'A obra precisa de tábuas. '); if (Lenhador.tem('lenhador')) return G.fora(() => P.x > 44 ? G.volta('') : G.poi('serra', 'Leve a madeira até a sua serra.', T + ' Serrar.')); return G.fora(() => G.poi('serrav', 'Tem uma serra velha na frente da lavra. Leve a madeira até lá.', T + ' Serrar.')); }
    const r = RECFB[k.slice(3)], q0 = r && Object.keys(r.i).find(q => Mate.n(q) < r.i[q]); if (q0) this.qf = 0; this.qo = r && !q0 ? 1 : 0; const q = k === 'ferroc' ? (S.st.m_ferro || 0) < 4 ? 'ferro' : 'carvao' : q0 || (nd && !this.qf && Object.keys(nd).find(q => Mate.n(q) < nd[q])) || '', lav = !!q; if (Forja.on()) return null; this.qr = q;
    if (lav) { if (!Lenha.tem('picareta')) { const f = Mate.falta(Lenha.FAZ.picareta || { madeira: 3, pedra: 3 }) || {}; return P.x > 44 ? G.volta('Primeiro, faça uma picareta. ') : Canteiro.mao(f.madeira ? 'madeira' : 'pedra', T, f.madeira || f.pedra ? `Para fazer a picareta, falta ${f.madeira ? 'madeira' : 'pedra'}. ` : 'Você já tem tudo para a picareta. '); } return G.fora(() => G.poi('gruta', k === 'ferroc' ? (P.x < 45 ? 'O ferro sai da Lavra do Cafundó, depois da ponte. Leve a picareta.' : 'Vá até a boca da lavra e desça.') : 'Falta ferro ou carvão. Tem mais na lavra.', T + ' Descer.')); }
    if (Forja.tem() && P.x < 45) return G.fora(() => G.poi('forja', 'Leve o ferro até a sua ferraria.', T + ' Forjar.')); return G.fora(() => G.poi('forjav', P.x < 45 ? 'Tem uma forja velha na frente da lavra. Leve o ferro até lá.' : 'A forja velha fica na frente da lavra.', T + ' Forjar.'));
  },
});
// ---------- ligações com o resto do jogo ----------
{
  const c = Gruta.chao, p = Gruta.planta; Gruta.chao = function () { c.call(this); Velha.chao(); }; Gruta.planta = function () { p.call(this); Velha.planta(); };
  const on = () => Velha.aqui() && !Oficio.on && !Lenha.J, [fx, fz] = Velha.fpt(0.25, -0.04), [sx, sz] = Velha.bpt(-1.14, 0.14);
  POI.push({ id: 'forjav', x: fx, z: fz, r: 1.75, rt: 0.5, t: () => 'Forjar', ic: 'bigorna', on, f: () => Forja.abre('', 1) }, { id: 'serrav', x: sx, z: sz, r: 1.2, rt: 0.5, t: () => 'Serrar', ic: 'serra', on, f: () => Velha.serrar() });
  PLACES.push(['patiot', 'Pátio do Tião', 'bigorna', Velha.em[0], Velha.em[1], '#a8442c']); MAPL.campo[0][1].push(['patiot', 'Forja e serra velhas, para quem ainda não tem as suas']);
  Fazer.L[1][1].push(['Serrar tábuas na serra velha', 'madeira serra tábua tabua patio pátio tião', 'serra', '#8a5a30', () => Velha.vai('serra'), () => !Lenhador.tem('lenhador')]);
  // tocar no desenho leva até ele
  const t = Lavra.tocaMundo; Lavra.tocaMundo = function (at) { if (P.x > 44) { const q = Velha.toca(at); if (q) { Velha.vai(q); return true; } } return t.call(this, at); };
}
