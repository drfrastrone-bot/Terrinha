// ============================================================
// 3.39 — cada bicho com um jeito só dele, e o que acontece na trilha sem ninguém chamar.
// b.D.jt: 'toca' (preá: some na moita e sai em outro canto) · 'ladra' (teiú: vem buscar embrulho esquecido no chão) · 'espinho' (ouriço: fecha e abre).
// b.D.rv: a revoada do irerê levanta em formação e passa duas vezes por cima da pessoa.
// O estouro da manada (Mata.es3): o chão avisa, as pegadas mostram por onde ela vem, e sempre sobra uma faixa livre.
// Os estados novos (b.st): 'toca' e 'moita' · 'fareja' e 'carrega' · 'fecha' e 'abre' · 'rev'. Quem chama é passoB, em js/cacada.js, por jeito().
// ============================================================
Object.assign(Mata, {
  es3: null, rv: null,
  // devolve [pose, velocidade] quando o estado é um dos daqui. 1 no terceiro lugar: o bicho saiu da mata
  jeito(b, i, dt, dx, dz, d, pv) {
    const f = this['j_' + b.st]; return f ? f.call(this, b, i, dt, dx, dz, d, pv) : null;
  },
  // ---------- preá: um para cada lado, e cada um em uma moita ----------
  foge2(b) { // devolve 1 quando o susto é resolvido aqui
    const D = b.D, G = this.B.filter(o => o === b || o.gr === b.gr && this.vivo(o) && (o.st === 'come' || o.st === 'olha' || o.st === 'dorme')); if (D.jt === 'toca') { const px = P.x - Dentro.X, us = []; let n = 0; for (const o of G) { let m = null, bs = 1e9; for (const c of this.p.cap) { const e = Math.hypot(c[0] - o.x, c[1] - o.z), q = Math.hypot(c[0] - px, c[1] - P.z); if (e > 13 || q < 2.6 || us.includes(c) || this.B.some(w => w.mo === c)) continue; const s = e + Math.random() * 3 - Math.min(q, 6) * 0.5; if (s < bs) { bs = s; m = c; } } if (!m) continue; us.push(m); o.mo = m; o.st = 'toca'; o.t = -0.05 * n++; o.al = 0; } if (b.mo && b.st === 'toca') { Snd.play('p_grama'); return 1; } return 0; }
    if (D.jt === 'espinho') { this.fecha(b); return 1; }
    if (D.rv && !b.rvj) { this.revoa(b, G); return 1; } return 0;
  },
  j_toca(b, i, dt, dx, dz, d) {
    if (b.t < 0.1) return [32, 0]; const c = b.mo, e = Math.hypot(c[0] - b.x, c[1] - b.z), v = b.D.sp * Math.min(1, 0.5 + b.t * 3); this.passa(b, Math.atan2(c[0] - b.x, c[1] - b.z) + (e > 1.5 ? Math.sin(b.t * 11) * 0.45 : 0), v, dt); this.poB(b, dt, 0.13);
    if (e < 0.55) { b.st = 'moita'; b.t = 0; b.x = c[0]; b.z = c[1]; b.vx = b.vz = 0; b.esp = 4.5 + Math.random() * 3; this.folhas(b.x, b.z, 0.6, 6); this.sopro(b.x, b.z, 1.1, 0.4, 0.9); Snd.play('p_grama'); if (this.alvo === b) this.alvo = null; if (!S.seen.mtp) { S.seen.mtp = 1; toast('Sumiu na moita! Espere sem andar: daqui a pouco ele sai.'); } } else if (b.t > 4) { b.st = 'foge'; b.t = 0.2; b.an = Math.atan2(-dx, -dz); } return [0, v];
  },
  j_moita(b, i, dt, dx, dz, d, pv) { // escondido: só as folhas mexem de vez em quando
    if ((b.pz = (b.pz || 0) - dt) <= 0) { b.pz = 1.1 + Math.random() * 1.3; this.folhas(b.x, b.z, 0.55, 2); this.sopro(b.x, b.z, 0.8, 0.3, 0.6); } if (d < 1.05 && pv > 0.1) { b.mo = null; b.st = 'come'; this.folhas(b.x, b.z, 0.7, 8); this.corre(b); return [6, 1]; }
    if (pv > 2.4 && d < 5) b.esp = Math.max(b.esp, b.t + 2.5); if (b.t > b.esp && d > 1.5) { const a = Math.random() * TAU; b.st = 'olha'; b.t = 0; b.al = 0.34; b.ci = 0.72; b.mo = null; b.w = 1; for (let k = 0; k < 8; k++) { const x = clamp(b.x + Math.sin(a + k * 0.8) * 1.5, 1.2, this.W - 1.2), z = clamp(b.z + Math.cos(a + k * 0.8) * 0.9, 1.7, this.DP - 1.2); if (this.livre(b, x, z) && this.p.agua(x, z) > 0.2) { b.x0 = x; b.z0 = z; b.tx = x; b.tz = z; break; } } b.st = 'come'; this.folhas(b.x, b.z, 0.5, 3); } return [8, 0];
  },
  // ---------- teiú: embrulho esquecido no chão é dele ----------
  cheira(b, dt) { // quando ninguém está por perto do embrulho, ele vem
    if (b.st !== 'come' && b.st !== 'olha' || (b.ch = (b.ch || 0) - dt) > 0) return; b.ch = 0.5; const px = P.x - Dentro.X; let c = null, m = 15; for (const q of this.caiu) if (q.t > 3.5 && !q.la && Math.hypot(q.x - px, q.z - P.z) > 1.9) { const e = Math.hypot(q.x - b.x, q.z - b.z); if (e < m) { m = e; c = q; } } if (!c) return; b.st = 'fareja'; b.t = 0; b.cx = c; b.al = 0;
  },
  j_fareja(b, i, dt, dx, dz, d) {
    const c = b.cx; if (!c || !this.caiu.includes(c) || c.la || d < 1.5) { b.cx = null; if (d < 2.4) this.corre(b); else { b.st = 'olha'; b.t = 0; b.al = 0.3; } return [9, 0]; } const e = Math.hypot(c.x - b.x, c.z - b.z); if (b.t % 2.4 > 1.7 && e > 1) { b.vx = b.vz = 0; return [30, 0]; } const v = 2.1; this.passa(b, Math.atan2(c.x - b.x, c.z - b.z), v, dt);
    if (e < 0.7 || b.t > 14) { if (e < 1.4) { b.st = 'carrega'; b.t = 0; c.la = b; c.es = 1e9; if (c.p) { Dentro.pts.splice(Dentro.pts.indexOf(c.p), 1); c.p = null; } Snd.play('morde'); const l = P.x - Dentro.X > b.x ? -1 : 1; b.an = Math.atan2(l, -0.25); toast(S.seen.mtl ? 'O teiú está levando um embrulho!' : 'O teiú está levando um embrulho! Acerte ou chegue perto, que ele larga.'); S.seen.mtl = 1; } else { b.st = 'come'; b.t = 0; } } return [0, v];
  },
  j_carrega(b, i, dt, dx, dz, d) {
    const c = b.cx; if (!c || !this.caiu.includes(c)) { b.st = 'foge'; b.t = 0.2; b.an = Math.atan2(-dx, -dz); return [6, 3]; } const v = 1.9; this.passa(b, b.an + Math.sin(b.t * 2) * 0.3, v, dt); this.poB(b, dt, 0.2); c.x = b.x + (b.esq ? -1 : 1) * b.fg.lar * 0.42; c.z = b.z + 0.03; c.m.position.x = c.x; c.m.position.z = c.z; c.t = Math.max(c.t, 1);
    if (d < 1.3) { this.larga2(b); this.corre(b); return [6, 3]; } if (b.x < 0.9 || b.x > this.W - 0.9 || b.z < 1.3 || b.t > 11) { if (b.t > 11 || b.x < 0.9 || b.x > this.W - 0.9) { this.leva1(c); b.cx = null; b.st = 'foge'; b.t = 0.3; toast('O teiú sumiu no mato com o embrulho. Da próxima, pegue antes dele.'); } else b.an = Math.atan2(Math.sin(b.an), 0.3); } return [0, v];
  },
  larga2(b) { const c = b.cx; b.cx = null; if (!c) return; c.la = null; c.es = 0; c.t = 0; Snd.play('terra'); },
  // ---------- ouriço: espinho em pé, o tiro não entra. Ele cansa de segurar, e aí é a hora ----------
  fecha(b) { b.st = 'fecha'; b.t = 0; b.al = 0; b.vx = b.vz = 0; b.dur = 1.7 + Math.random() * 0.9; b.sq = 0.1; Snd.play('espinho'); if (!S.seen.mto) { S.seen.mto = 1; toast('Espinhos em pé: o tiro não entra. Espere ele baixar!'); } },
  j_fecha(b, i, dt, dx, dz, d) { b.vx = b.vz = 0; if (d < b.r + 0.34 && !this.salvo()) { this.encontrao({ x: b.x, z: b.z, D: { fo: 1 } }); if (!S.seen.mto2) { S.seen.mto2 = 1; toast('Ai! Com os espinhos em pé, ninguém encosta.'); } } if (b.t > b.dur) { b.st = 'abre'; b.t = 0; b.vz2 = (b.vz2 || 0) + 1; } return [32, 0]; },
  j_abre(b, i, dt, dx, dz, d) { // um instante parado, e depois ele vai embora devagar
    if (b.t < 1.15) { b.vx = b.vz = 0; if (b.t < 0.05) b.ry = Math.atan2(-dx, -dz); return [b.t < 0.3 ? 31 : 9, 0]; } if (d > 5.5 && b.t > 2) { b.st = 'olha'; b.t = 0; b.al = 0.4; b.ci = 0.9; b.x0 = b.x; b.z0 = b.z; return [9, 0]; } const v = b.D.sp; this.passa(b, Math.atan2(-dx, -dz), v, dt); if (b.t > 2.7 && d < 5) this.fecha(b); return [0, v];
  },
  // ---------- irerê: o bando levanta, faz o V e passa de novo por cima ----------
  revoa(b, G) { const px = P.x - Dentro.X, l = b.x < px ? -1 : 1; for (const [j, o] of G.entries()) { o.st = 'rev'; o.t = -j * 0.09; o.al = 0; o.rvj = 1; o.jx = j; o.vx = o.vz = 0; } this.rv = { t: 0, l, G, n: 0, x: b.x, z: 3.4 + Math.random() * 0.6, y: 2.7 + Math.random() * 0.3, x0: px }; Snd.play('asas'); Snd.play('b_pato'); if (!S.seen.mtr) { S.seen.mtr = 1; toast('Revoada! O bando ainda volta por cima de você. Mire e espere.'); } },
  passoRv(dt) { // o caminho de quem vai na frente
    const r = this.rv; if (!r) return; r.t += dt; r.G = r.G.filter(o => this.B.includes(o) && o.st === 'rev'); if (!r.G.length) { this.rv = null; return; } const px = P.x - Dentro.X, hw = PX.wide() / 2 + 2.6; r.x += r.l * (r.t < 0.7 ? 3 + r.t * 3 : 5.3) * dt; if (r.l > 0 ? r.x > r.x0 + hw : r.x < r.x0 - hw) { if (++r.n > 2) { for (const o of r.G) o.sa2 = 1; this.rv = null; return; } r.l = -r.l; r.x0 = px; r.x = px - r.l * hw; r.z = clamp(P.z - 0.4 - Math.random() * 0.8, 2.6, 5.4); r.y = 2.7 + Math.random() * 0.5; r.pu = 1; Snd.play('b_pato'); }
  },
  j_rev(b, i, dt) {
    if (b.t < 0) return [32, 0]; const r = this.rv; if (!r || b.sa2) { this.some(b, i); return [0, 0, 1]; } const k = (b.jx + 1 >> 1) * (b.jx % 2 ? 1 : -1), tx = r.x - r.l * Math.abs(k) * 1.3, ty = r.y + (r.t < 1.2 ? -1.4 * (1 - r.t / 1.2) : 0) + Math.sin(simT * 2.2 + b.jx) * 0.07 - Math.abs(k) * 0.06, tz = r.z + k * 0.74; if (r.pu) { if (!b.pu2 || b.pu2 !== r.n) { b.pu2 = r.n; b.x = tx; b.z = tz; b.y = ty; } }
    const e = 1 - Math.exp(-dt * (r.n ? 9 : 2.6)); b.x += (tx - b.x) * e; b.z += (tz - b.z) * e; b.y += (Math.max(0.1, ty) - b.y) * (r.n ? e : 1 - Math.exp(-dt * 3.4)); b.vx = r.l * 5.3; b.vz = 0; if (b.t < 0.35 && Math.random() < dt * 26) spark(Dentro.X + b.x, 0.5 + b.y, b.z, [0xf4ecdc, 0xc8b8a0], 1, { s: 0.7, up: 0.8, g: 0.8, r: 0.05, l: 1.1 }); return [Fera.corre(b.t * 6.2 + b.jx * 0.19), 0];
  },
  poB(b, dt, k) { if ((b.pz = (b.pz || 0) - dt) <= 0) { b.pz = k; spark(Dentro.X + b.x, 0.06, b.z, [0xb89868, 0x9a7a50], 1, { s: 0.4, up: 0.7, r: 0.07, grow: 1.3, g: 0.8, l: 0.35 }); } },
  // ---------- o estouro da manada ----------
  FXB: [2.8, 4.05, 5.3, 6.55, 7.8],
  marcaE(n) { this.es3 = null; const d = this.d(); if (n < 3 || d.v < 3 || this.semE) return; if (!S.seen.mte || Math.random() < 0.34) this.es3 = { f: 0, t: 11 + Math.random() * 16 }; },
  // agora dá? Nunca na mira, no laço, na luta grande, com a onça por perto nem no começo ou no fim da trilha
  podeE() { const x = P.x - Dentro.X; return !(this.gd || this.lz || this.A || this.w || this.on3 && this.on3.m || this.mb || this.rv || Gesto.on || mode !== 'play' || sheetOn) && x > 9 && x < this.W - 9 && !(this.p.covil && x > this.p.covil.x - 13) && this.limite() - this.agora() > 2.6; },
  passoE(dt) {
    const e = this.es3; if (!e) return; const px = P.x - Dentro.X; e.t -= dt;
    if (!e.f) { if (e.t > 0 || !this.podeE()) return; e.f = 1; e.t = 2.7; e.o = 0; e.l = Math.random() < 0.5 ? 1 : -1; this.ondaE(); S.seen.mte = 1; toast('Vem boiada! Saia das pegadas.'); for (const b of this.B) if (!b.gd && this.vivo(b) && (b.st === 'come' || b.st === 'olha' || b.st === 'dorme')) { b.al = 0; b.ci = 1.5; if (b.D.jt !== 'briga' && Math.hypot(b.x - px, b.z - P.z) < 12) { b.rvj = 1; this.corre(b); } } return; }
    const hw = PX.wide() / 2, x0 = px - e.l * (hw + 1); if ((e.so = (e.so || 0) - dt) <= 0) { e.so = 0.42; Snd.play('galope', { v: e.f === 1 ? 0.35 + (1 - e.t / 2.7) * 0.5 : 0.9 }); buzz(e.f === 1 ? 10 : 22); }
    if (e.f === 1) { // o aviso: a poeira pula nas faixas por onde ela vem
      if ((e.pz = (e.pz || 0) - dt) <= 0) { e.pz = 0.07; for (const j of e.F) { const x = px + (Math.random() - 0.5) * hw * 2; spark(Dentro.X + x, 0.05, this.FXB[j] + (Math.random() - 0.5) * 0.5, [0xd8b482, 0xb08a58, 0xf0d8a8], 1, { s: 0.3, up: 1.1 + (1 - e.t / 2.7), r: 0.07, grow: 1.2, g: 2.4, l: 0.5 }); } } this.pegE(e, dt);
      if (e.t <= 0) { e.f = 2; e.t = 0; let k = 0; e.F.forEach((j, i) => { for (let q = 0; q < 2; q++) if (q === 0 || Math.random() < 0.55) { const b = this.nasce(Dentro, BICHOCB.bufalo, x0 - e.l * (i * 1.1 + q * 4.4 + Math.random() * 1.2 + 1.5), this.FXB[j], {}, ''); b.ma = 1; b.st = 'manada'; b.la = e.l; b.lz = this.FXB[j]; b.vv = 8.2 + Math.random() * 0.7; b.ph = Math.random(); b.esq = e.l < 0 ? 1 : 0; k++; } }); Snd.play('b_vaca'); }
      return; }
    if (e.f === 2) { this.pegE(e, dt); if (this.B.some(b => b.ma)) return; if (++e.o < 2) { e.f = 1; e.t = 1.9; this.ondaE(); return; } this.pegE(e, 0, 1); e.f = 3; e.t = 0.8; return; }
    // passou. Um deles ficou para trás, sem fôlego
    if (e.t > 0) return; this.es3 = null; for (const o of this.pe) if (o.st === 'pende' && Math.abs(o.x - px) < 9) this.solta3(o); if (!e.ba) { let x = clamp(px - e.l * 6.5, 3, this.W - 3); const b = this.nasce(Dentro, BICHOCB.bufalo, x - e.l * 3, this.FXB[e.lv], {}, ''); b.st = 'chegando'; b.la = e.l; b.xf = x; addXp(18); stat('estouro', 1); toast('Passou! Um búfalo ficou para trás, sem fôlego.'); }
  },
  // quais faixas a manada toma: quatro de cinco, e a livre nunca é a mais longe da pessoa
  ondaE() { const e = this.es3, z = P.z, L = this.FXB.map((z, j) => j).filter(j => j !== e.lv).sort((a, b) => Math.abs(this.FXB[a] - z) - Math.abs(this.FXB[b] - z)); e.lv = L[Math.random() < 0.7 ? 1 : 0]; e.F = this.FXB.map((z, j) => j).filter(j => j !== e.lv).sort(() => Math.random() - 0.5); },
  // as pegadas que se acendem no chão, só nas faixas perigosas
  // o casco partido em dois, desenhado ponto por ponto, com a ponta para onde a manada corre
  cascoT() {
    if (this.csT) return this.csT; const f = (c, e, l) => { const t = textTex(26, 18, x => { const M = {}, poe = (i, j, k) => { if (i >= 0 && j >= 0 && i < 26 && j < 18) { x.fillStyle = k; x.fillRect(i, j, 1, 1); } }, D = (i, j) => [-1, 1].some(s => { const u = (i - 12.5) / 10.2, v = (j - 8.5 - s * 4.3) * s / 3.6 + u * 0.25; return u > -1 && u < 1 && v * v < (1 - u * u) * (u > 0 ? 1 - u * 0.35 : 1); }); for (let j = 0; j < 18; j++) for (let i = 0; i < 26; i++) if (D(i, j)) M[i + ',' + j] = 1; for (let j = 0; j < 18; j++) for (let i = 0; i < 26; i++) if (M[i + ',' + j]) poe(i, j, M[i + ',' + (j - 1)] ? c : l); else if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => M[i + a + ',' + (j + b)])) poe(i, j, e); }); t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; return PX.liso(new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.4, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 })); };
    return this.csT = { mt: f('#6a4426', '#3a2212', '#50301a'), on: f('#ffd23a', '#5a3208', '#fff0a0') };
  },
  pegE(e, dt, fim) {
    if (!e.M) { const T = this.cascoT(), g = this.pgG || (this.pgG = new THREE.PlaneGeometry(1, 1)); e.M = []; for (let i = 0; i < 44; i++) { const m = new THREE.Mesh(g, T.mt); m.rotation.x = -Math.PI / 2; m.scale.set(26 / 32, 18 / 32 / PX.sin, 1); m.renderOrder = 1; m.userData.junto = 1; m.visible = false; Dentro.g.add(m); e.M.push(m); } } if (fim) { for (const m of e.M) if (m.parent) m.parent.remove(m); e.M = []; return; }
    const T = this.cascoT(), px = Math.round((P.x - Dentro.X) / 1.7) * 1.7; e.M.forEach((m, i) => { const j = e.F[i / 11 | 0], x = px + (i % 11 - 5) * 1.7 + (j % 2) * 0.8, z = this.FXB[j] + (i % 2 ? 0.2 : -0.2), on = ((simT * 5 + (e.l > 0 ? -1 : 1) * (i % 11) * 0.45) % 2 + 2) % 2 < 1; m.visible = x > 0.5 && x < this.W - 0.5 && this.p.agua(x, z) > 0.1; m.material = on ? T.on : T.mt; m.scale.x = (e.l > 0 ? 1 : -1) * 26 / 32; m.position.set(Math.round(x * 32) / 32, 0.02, z); });
  },
  j_manada(b, i, dt, dx, dz, d) {
    const v = b.vv, l = b.la; b.x += l * v * dt; let z = b.lz; for (const c of Dentro.col) { const u = Math.abs(c.x - b.x - l * 1.2); if (u > c.hx + 1.7 || Math.abs(c.z - b.lz) > c.hz + 0.55 || this.p.agua(c.x, c.z) < 0) continue; const s = b.lz >= c.z ? 1 : -1; z = c.z + s * (c.hz + 0.6); } z = clamp(z, 2.2, this.DP - 0.9); b.z += clamp(z - b.z, -dt * 4.5, dt * 4.5); b.vx = l * v; b.vz = 0; b.ry = l > 0 ? 1.57 : -1.57; b.ph += dt * v / 1.9; b.dy = Math.max(0, Math.sin((b.ph + 0.62) * TAU)) * 0.13;
    if ((b.pz = (b.pz || 0) - dt) <= 0) { b.pz = 0.08; const a = this.p.agua(b.x, b.z) < 0; spark(Dentro.X + b.x - l * 0.7, 0.08, b.z, a ? [0xffffff, 0xaee0f0] : [0xc8a070, 0xe0c090], 2, { s: 0.7, up: a ? 1.8 : 1, r: 0.09, grow: 1.4, g: a ? 3 : 0.8, l: 0.5 }); if (this.capim(b.x, b.z)) this.folhas(b.x, b.z, 0.7, 2); }
    if (Math.abs(dx) < 0.95 && Math.abs(dz) < 0.55 && !this.salvo()) { this.encontrao(b); this.es3 && (this.es3.ba = 0); } const px = P.x - Dentro.X, hw = PX.wide() / 2 + 3; if (l > 0 ? b.x > px + hw : b.x < px - hw) { this.some(b, i); return [0, 0, 1]; } return [Fera.corre(b.ph), 0];
  },
  j_chegando(b, i, dt) { const v = 3; b.x += b.la * v * dt; b.vx = b.la * v; b.vz = 0; b.ph += dt * v / 1.3; this.poB(b, dt, 0.16); if ((b.xf - b.x) * b.la <= 0) { b.st = 'olha'; b.t = 0; b.fr = 0.3; b.al = 0; b.ci = 0.55; b.paz = 5; b.x0 = b.x; b.z0 = b.z; b.hp = b.hm * 0.62; b.vx = 0; return [33, 0]; } return [Fera.corre(b.ph), 0]; },
});
