'use strict';
// ============================================================
// cisterna.js — a água da fazenda (3.58): da água da rua até o reservatório próprio, embaixo da terra
//   Sem reservatório, tudo é como sempre foi: a água vem da rua, a conta chega uma vez por estação, e a caixa-d'água paga uma parte dela.
//   Com reservatório, a água é contada de verdade: cada canteiro regado gasta Cisterna.LT litros, e a casa, os bichos e as fábricas gastam um tanto por dia, aos poucos.
//   Roça com irrigação gasta também enquanto a planta cresce (Cisterna.GOTA): o pinga-pinga só para na chuva, na colheita ou quando a água acaba (3.64).
//   Ela entra pela bomba de alavanca (a pessoa puxa do poço), pela calha (chuva), pelo cata-vento, pela bomba elétrica e pelo caminhão-pipa (js/pipas.js).
//   O registro da rua fica aberto até a pessoa fechar. Aberto, quando o reservatório seca, a rua cobre, e a conta vem só pelo que ela cobriu.
//   Fechado, não chega conta nenhuma. Se secar, NADA MORRE: a plantação só cresce mais devagar (Cisterna.SECO) até a água voltar.
//   A sala lá de baixo é js/cissala.js. Quem apresenta tudo é o Seu Osvaldo, em js/ciscena.js
// S.qt.a = litros guardados (o mesmo lugar de antes) · S.cis = { n: etapa (1 ou 2), r: 1 com o registro da rua fechado, b: 1 com a bomba elétrica, o: 1 com a segunda etapa paga e a terra por cavar,
//   k: os blocos já cavados, um bit para cada, u e s: litros gastos hoje do reservatório e da rua, h: litros gastos ontem, p: que parte da conta de ontem a rua cobrou, g: litros que a casa, os bichos e as fábricas já gastaram hoje, v: [litros, hora de chegar, tamanho] do pedido ao caminhão, c: 1 a 3 quando o caminhão vem sozinho }. Tudo opcional
// ============================================================
IC.cisterna = icPx(['....xxxx....', '..xxxxxxxx..', '.xx......xx.', '.x........x.', '.xxxxxxxxxx.', '.xx.xx.xx.x.', '.x.xx.xx.xx.', '.xxxxxxxxxx.', '.xxxxxxxxxx.', '.xxxxxxxxxx.', '..xxxxxxxx..', '............']);
IC.pipa = icPx(['............', '.xxxxxxx....', 'xxxxxxxxx...', 'xxxxxxxxx.xx', 'xxxxxxxxx.x.x', 'xxxxxxxxx.x.x', '.xxxxxxx.xxx', 'xxxxxxxxxxxx', 'xxxxxxxxxxxx', '.xx..xx..xx.', '.xx..xx..xx.', '............'].map(l => l.slice(0, 12)));
IC.registro = icPx(['....xxxx....', '..xx.xx.xx..', '.x...xx...x.', '.x...xx...x.', 'x....xx....x', 'xxxxxxxxxxxx', 'xxxxxxxxxxxx', 'x....xx....x', '.x...xx...x.', '.x...xx...x.', '..xx.xx.xx..', '....xxxx....']);
const CISB = [null, { nm: 'Reservatório de 16 mil litros', l: 16000 }, { nm: 'Reservatório de 50 mil litros', l: 50000, p: 24900, lv: 14 }];
{
  const cal = [0xd6cfc0, 0xffffff], cs = [0xb4ac9c, 0xe6dfd0], az = 0x3f86c9, az2 = [0x2f6fb0, 0x4a94d6], ped = [0x857d74, 0xcfc6b8], fe = [0x2f3542, 0x5b6474], vm = [0xa82c26, 0xe04a3c], am = 0xf2c22a, W1 = [0x7a4a28, 0xb07a44], W2 = [0x9a6438, 0xd09a60];
  // a cúpula caiada, meio enterrada: só o teto do reservatório aparece
  const cupula = (g, x, z, r, h, n) => {
    g.c(r + 0.1, r + 0.16, 0.1, x, 0, z, ped, { seg: 26 }); g.c(r, r + 0.03, h, x, 0.08, z, cal, { seg: 28 }); g.c(r + 0.035, r + 0.045, 0.17, x, 0.08, z, az2, { seg: 28 });
    if (n > 1) { const N = 22; for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2; if (Math.cos(a) < -0.35) continue; g.push(x + Math.sin(a) * (r + 0.02), 0.08 + h - 0.26, z + Math.cos(a) * (r + 0.02), a); g.b(0.17, 0.17, 0.02, 0, 0, 0, i % 2 ? az : 0xfff6e2, { r: 0 }); g.b(0.07, 0.07, 0.024, 0, 0.05, 0, i % 2 ? 0xfff6e2 : az, { r: 0 }); g.pop(); } }
    g.c(r + 0.08, r + 0.02, 0.07, x, 0.08 + h, z, cs, { seg: 28 }); g.c(0.2, r + 0.06, 0.34 + n * 0.05, x, 0.15 + h, z, cal, { seg: 28 }); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + 0.2, q = r * 0.62; g.push(x + Math.sin(a) * q, 0.15 + h + (0.34 + n * 0.05) * 0.38, z + Math.cos(a) * q, a, 1, 0.36); g.b(0.05, 0.03, r * 0.72, 0, 0, 0, 0xe2dac8, { r: 0 }); g.pop(); }
    g.c(0.24, 0.26, 0.09, x, 0.46 + h + n * 0.05, z, az2, { seg: 14 }); g.b(0.16, 0.05, 0.05, x, 0.55 + h + n * 0.05, z, fe, { r: 0 });
  };
  // a boca com a escada: mureta de pedra, a tampa de duas folhas aberta e os degraus sumindo no escuro
  const boca = (g, x, z) => {
    g.b(1.24, 0.02, 0.98, x, 0.005, z, 0x140c12, { r: 0 }); for (let i = 0; i < 4; i++) g.b(0.98 - i * 0.05, 0.02, 0.17, x, 0.026 + (3 - i) * 0.022, z + 0.36 - i * 0.2, [0xa8855c, 0x7c5c3e, 0x553c2a, 0x33222a][i], { r: 0 });
    const r = mulberry32(5), pd = (a, b, s) => g.b(0.3, 0.24 + r() * 0.05, 0.22, a, 0, b, [[0x8f877c, 0xd4cbbd], [0x857d74, 0xc6bdb0], [0x9a9286, 0xdcd3c6]][(r() * 3) | 0], { r: 0.05, ry: s ? Math.PI / 2 : 0 }); for (let i = 0; i < 5; i++) pd(x - 0.66 + i * 0.33, z - 0.56); for (let i = 0; i < 3; i++) for (const s of [-1, 1]) pd(x + s * 0.74, z - 0.26 + i * 0.3, 1);
    for (const s of [-1, 1]) { g.push(x + s * 0.9, 0.24, z - 0.06, 0, 1, 0, -s * 1.12); g.b(0.62, 0.06, 0.92, s * 0.3, 0, 0, W2, { r: 0 }); for (const q of [-0.3, 0.3]) g.b(0.56, 0.03, 0.09, s * 0.3, 0.055, q, W1, { r: 0 }); for (const q of [-0.15, 0.15]) g.b(0.62, 0.012, 0.02, s * 0.3, 0.058, q, W1[0], { r: 0 }); g.b(0.05, 0.05, 0.2, s * 0.52, 0.07, 0, fe, { r: 0 }); g.pop(); }
    for (const s of [-1, 1]) g.b(0.05, 0.62, 0.05, x + s * 0.46, 0.02, z - 0.4, fe, { r: 0 }); g.b(0.97, 0.05, 0.05, x, 0.62, z - 0.4, fe, { r: 0 });
  };
  // bomba de alavanca, de ferro fundido. A alavanca é peça à parte, porque se mexe
  const bomba = (g, x, z) => { g.b(0.78, 0.09, 0.62, x, 0, z, ped, { r: 0.03 }); g.c(0.2, 0.23, 0.07, x, 0.09, z, fe, { seg: 14 }); g.c(0.1, 0.12, 0.6, x, 0.14, z, vm, { seg: 14 }); g.c(0.155, 0.12, 0.2, x, 0.68, z, vm, { seg: 14 }); g.c(0.165, 0.165, 0.045, x, 0.87, z, fe, { seg: 14 }); g.c(0.03, 0.03, 0.22, x, 0.9, z, 0xc3cad8, { seg: 8 }); g.b(0.09, 0.09, 0.26, x, 0.64, z + 0.2, vm, { r: 0 }); g.b(0.08, 0.13, 0.08, x, 0.53, z + 0.3, vm, { r: 0 }); g.b(0.07, 0.2, 0.06, x + 0.17, 0.8, z, fe, { r: 0 }); g.b(0.22, 0.03, 0.02, x, 0.46, z + 0.12, am, { r: 0 }); };
  model('cis_alav', g => { g.b(0.62, 0.05, 0.05, 0.22, -0.02, 0, [0x3a4152, 0x7d8696], { r: 0 }); g.b(0.14, 0.075, 0.075, 0.56, -0.034, 0, W2, { r: 0.02 }); g.b(0.1, 0.09, 0.075, -0.02, -0.04, 0, fe, { r: 0 }); });
  // a calha que traz a chuva do telhado, o bocal de latão do caminhão-pipa e um vaso
  const resto = (g, x, z, r, h) => { g.c(0.055, 0.055, 1.5, -1.86, 0, -1.5, az2, { seg: 8 }); for (const y of [0.3, 0.9, 1.36]) g.c(0.075, 0.075, 0.05, -1.86, y, -1.5, 0xfff6e2, { seg: 8 }); g.b(0.62, 0.09, 0.1, -1.58, 1.42, -1.5, az2, { r: 0 }); g.b(0.09, 0.09, 0.4, -1.3, 1.42, -1.34, az2, { r: 0 }); g.c(0.05, 0.05, 1.42 - h - 0.1, -1.3, h + 0.12, -1.16, az2, { seg: 8 }); g.c(0.2, 0.08, 0.2, -1.86, 1.48, -1.5, az2, { seg: 12 });
    const a = -0.62, bx = x + Math.sin(a) * r, bz = z + Math.cos(a) * r; g.push(bx, 0.42, bz, a); g.c(0.11, 0.11, 0.16, 0, 0, 0.06, [0xb8862c, 0xf6d480], { axis: 'z', seg: 10 }); g.c(0.14, 0.14, 0.05, 0, 0, 0.02, fe, { axis: 'z', seg: 10 }); g.b(0.24, 0.05, 0.03, 0, 0.12, 0.08, vm, { r: 0 }); g.pop(); };
  const tufo = (g, L) => { for (const [x, z, c] of L) { for (const s of [-1, 0, 1]) g.b(0.03, 0.16, 0.03, x + s * 0.05, 0, z, 0x4f9a3a, { r: 0, rz: -s * 0.4, sway: 0.2 }); if (c) g.s(0.055, x, 0.19, z, c, { det: 1, sway: 0.2 }); } };
  model('cisterna1', g => { cupula(g, -0.78, -0.72, 0.98, 0.5, 1); boca(g, 1.08, -0.62); bomba(g, -0.3, 1.02); resto(g, -0.78, -0.72, 0.98, 0.5); tufo(g, [[-1.82, 0.6, 0xffffff], [-1.66, 0.78, 0xffd23f], [1.94, 0.5, 0], [0.42, -1.5, 0xffffff], [1.88, -1.4, 0xffd23f]]); g.ao(0.5, 0.86); });
  model('cisterna', g => MODELS.cisterna1(g)); model('cisterna2', g => { cupula(g, -0.74, -0.66, 1.12, 0.74, 2); boca(g, 1.12, -0.62); bomba(g, -0.3, 1.02); resto(g, -0.74, -0.66, 1.12, 0.74); tufo(g, [[-1.86, 0.66, 0xffffff], [-1.7, 0.84, 0xffd23f], [1.94, 0.5, 0xf0629a], [0.46, -1.56, 0xffffff], [1.9, -1.4, 0xffd23f]]); g.ao(0.5, 0.86); });
}
const Cisterna = {
  LT: 5, GOTA: 10 / 3, SECO: 0.35, TAXA: 0.25, CHUVA: [0, 65, 110], POCO: 250, BOMBA: 1890, // litros por canteiro · por segundo, em uma roça inteira com o pinga-pinga ligado (50 por hora, de dia) · quanto a planta seca cresce · a ligação com a rua, em parte da conta · litros por segundo de chuva · por puxada da alavanca
  g: null, k: '', al: null, T: 0, ac: 0, lt: null, av: {}, J: 0,
  tem: () => Oficio.tem('cisterna'), le: () => S && S.cis || {}, d() { return S.cis || (S.cis = { n: 1 }); }, n() { return clamp(this.le().n | 0, 1, 2); }, on() { return !!S && this.tem(); },
  pt: (x, z) => Sitio.pt('cisterna', x, z), cabe() { return this.on() ? CISB[this.n()].l : 0; }, agua: () => Quintal.agua(), falta() { return Math.max(0, Quintal.cap() - this.agua()); },
  // ---------- de onde sai a água de agora ----------
  aberto() { return !this.le().r; }, rua() { return this.aberto() && !Mes.corte('agua'); }, // registro aberto e conta em dia
  seco() { return this.on() && this.agua() < this.LT && !this.rua(); },
  // gasta l litros: primeiro os da pessoa, depois os da rua. Devolve falso quando não há de onde tirar
  usa(l) { if (!this.on()) return true; const a = this.agua(), d = this.d(); if (a >= l) { Quintal.d().a = Math.round((a - l) * 100) / 100; d.u = (d.u || 0) + l; return true; } if (!this.rua()) return false; d.s = (d.s || 0) + l; return true; },
  molha() { return !this.on() || this.usa(this.LT); }, // um canteiro, com a mão, com a máquina ou com a equipe
  irriga() { return this.on() ? this.usa(this.LT) : !Mes.corte('agua'); },
  // gasta o que houver aqui, e o resto vem da rua, se ela estiver aberta
  toma(l) { const a = this.agua(), d = this.d(), p = Math.min(a, l), r = l - p; if (p > 0) { Quintal.d().a = Math.round((a - p) * 100) / 100; d.u = Math.round(((d.u || 0) + p) * 100) / 100; } if (r > 0.01 && this.rua()) d.s = Math.round(((d.s || 0) + r) * 100) / 100; },
  // o pinga-pinga: q canteiros vezes segundos de crescimento. Junta até dar alguns litros, para não mexer na conta a cada quadro
  pg: 0, pinga(q) { if (Visita.on || Duo.socio()) return; if (this.pS !== S) { this.pS = S; this.pg = 0; } this.pg += q / 48 * this.GOTA; if (this.pg < 4) return; const l = Math.round(this.pg * 10) / 10; this.pg = 0; if (!this.on()) { Quintal.pinga(l); return; } this.toma(l); if (!S.seen.gota) { S.seen.gota = 1; message('osvaldo', 'Reparou nos canos? O pinga-pinga bebe água a toda hora enquanto a planta cresce, e a casa e os bichos também bebem. Olhe o nível do reservatório de vez em quando: bomba, chuva e caminhão-pipa dão conta.'); } },
  // a irrigação está espirrando água nesta hora?
  solto: () => !(S.rain > 0.4) && !(Cisterna.on() ? Cisterna.seco() : Mes.corte('agua')),
  poe(l) { const a = this.agua(), n = Math.min(l, Quintal.cap() - a); if (n <= 0) return 0; Quintal.d().a = Math.round((a + n) * 100) / 100; stat('litros', Math.round(n)); return n; },
  // ---------- a casa, os bichos e as fábricas ----------
  BEBE: { galinha: 2, pato: 3, ovelha: 8, cabra: 9, porco: 16, vaca: 60, avestruz: 12 },
  base() { let l = 180 + 90 * S.house; for (const a of S.animals) l += this.BEBE[a.type] || 5; for (const f of FACT) if (S.fact[f.id] && S.fact[f.id].on) l += 220; if (Rancho.on()) l += 260 + S.staff.length * 25; return Math.round(l); },
  // 6 h: fecha o dia e diz quanto a água própria tirou da conta v
  fecha(v) {
    const d = this.d(), b = Math.max(0, this.base() - (d.g || 0)), a = this.agua(), p = Math.min(a, b); delete d.g; if (S.qt) delete S.qt.u; if (p) Quintal.d().a = Math.round((a - p) * 100) / 100; const u = (d.u || 0) + p, s = (d.s || 0) + (this.aberto() ? b - p : 0); delete d.u; delete d.s; d.h = Math.round(u + s); stat('agual', Math.round(u)); if (!this.aberto()) { if (u >= 1) stat('semrua', 1); return v; }
    const k = Math.min(1 - this.TAXA, Math.max(u / Math.max(1, u + s), 0.5 * u / Quintal.CAIXA)); d.p = Math.round((1 - k) * 100) / 100; return cent(v * k); // nunca paga mais do que pagava com a caixa-d'água
  },
  dias() { const h = this.le().h || this.base() + 40 * this.LT * S.plots.filter(Boolean).length + this.GOTA * 200 * S.irr.filter(Boolean).length; return this.agua() / Math.max(1, h); },
  dura() { const n = this.dias(); return this.agua() < this.LT ? 'Vazio' : n < 0.75 ? 'Menos de um dia' : n < 1.5 ? 'Um dia de água' : `Uns ${Math.min(99, Math.round(n))} dias de água`; },
  // ---------- o que entra sozinho ----------
  vento: () => Zero.tem('poco') ? Math.min(2, Quintal.conta('catavento')) : 0, eletrica() { return !!this.le().b && Zero.tem('poco') && !Mes.corte('luz'); },
  porHora() { return this.vento() * 60 + (this.eletrica() ? 210 : 0); }, // litros por hora do vale
  entra(dt) {
    const h = S.time, dh = this.lt === null || this.sS !== S ? 0 : (h - this.lt + 24) % 24; this.lt = h; this.sS = S; if (dh < 15) { this.ac += dh * this.porHora(); this.casa(dh); } if (S.rain > 0.2) this.ac += dt * this.CHUVA[this.n()]; if (this.ac >= 10) { const n = Math.floor(this.ac / 10) * 10; this.ac -= n; this.poe(n); }
  },
  // a casa, os bichos e as fábricas bebem o dia inteiro, e não de uma vez
  cs: 0, casa(dh) { this.cs += dh * this.base() / 24; if (this.cs < 5) return; const l = Math.floor(this.cs), d = this.d(); this.cs -= l; if (this.seco()) return; this.toma(l); d.g = (d.g || 0) + l; },
  // a água voltou: a irrigação molha o que ficou seco
  volta() { let n = 0; for (let i = 0; i < TILES; i++) if (crop[i] >= 0 && !wet[i] && grow[i] < 1 && S.irr[(i / 48) | 0]) { if (!this.usa(this.LT)) break; wet[i] = 1; n++; } if (n) Field.dirty = true; },
  // ---------- avisos, no celular, uma vez cada ----------
  avisa() {
    if (this.aberto() || Phone.on) return; const c = Quintal.cap(), a = this.agua(), A = this.av; if (this.avS !== S) { this.avS = S; this.av = {}; return; } if (a > c * 0.35) { A.p = A.z = 0; return; }
    if (a < this.LT && !A.z) { A.z = A.p = 1; note({ ic: 'gota', big: 1, t: 'A água acabou', x: 'Nada morre: a plantação só cresce mais devagar', f: () => this.abre() }); } else if (a < c * 0.2 && !A.p) { A.p = 1; if (!this.le().v && !this.le().c) note({ ic: 'gota', t: 'Água acabando', x: `Restam ${fmt(Math.round(a))} litros no reservatório`, f: () => this.abre() }); }
  },
  passo(dt) {
    if (!S || !S.made) return; if ((this.T -= dt) <= 0) { this.T = 0.4; { const n = this.tem() ? this.n() : 0; if (this.nS === S && this.nv !== n) Livre.monta(); /* a etapa mudou, aqui ou no aparelho de quem joga junto */ this.nS = S; this.nv = n; } this.monta(); if (this.on() && mode === 'play' && !Visita.on) { if (!Duo.socio()) { if (!this.seco()) this.volta(); if (this.ch0 !== undefined) Pipas.sozinho(); } if (!Cap.on && !Avo.on) this.avisa(); } this.ch0 = 1; } if (this.on() && !Visita.on && !Duo.socio() && !Avo.on && !Cap.on) this.entra(dt); this.alavanca(dt);
  },
  // ---------- desenho no terreno ----------
  monta() {
    if (!scene || !World.scene) return; const on = !!S && S.made && this.tem() && Livre.existe('cisterna'), k = on ? Sitio.onde('cisterna').join() + '|' + this.n() + '|' + Sitio.dir('cisterna') : ''; if (this.k === k) return; this.k = k; if (this.g) { scene.remove(this.g); this.g = this.al = null; } if (this.vs) { const i = Quintal.sg.indexOf(this.vs); if (i >= 0) Quintal.sg.splice(i, 1); scene.remove(this.vs.m); this.vs.m.geometry.dispose(); this.vs.m.material.map.dispose(); this.vs.m.material.dispose(); this.vs = null; } if (!on) return;
    const G = this.g = new THREE.Group(), a = this.al = mesh(geo('cis_alav'), MAT.std), q = this.pt(-0.13, 1.02); a.position.set(q[0], 0.95, q[1]); a.rotation.order = 'YXZ'; a.rotation.y = Sitio.dir('cisterna'); G.add(a); scene.add(G);
    const n = this.n(), d = Sitio.dir('cisterna'), c = this.pt(-0.78, -0.72), r = n > 1 ? 1.16 : 1.02; Quintal.poe(20, 9, c[0], n > 1 ? 0.5 : 0.4, c[1] + r + 0.05, Quintal.visor, () => this.agua() / Math.max(1, Quintal.cap()) * 1000); this.vs = Quintal.sg[Quintal.sg.length - 1]; Quintal.pinta(); void d;
  },
  alavanca(dt) { const a = this.al; if (!a) return; const J = Lenha.J && Lenha.J.k === 'bomba' ? Lenha.J : null, y = J ? Math.sin(J.t / this.D * Math.PI * 2) * 0.42 : 0.24; a.rotation.z += (y - a.rotation.z) * Math.min(1, dt * 14); },
  // ---------- bombear do poço: um toque, e a pessoa segue no ritmo da alavanca ----------
  D: 0.95,
  bomba() {
    if (!this.on() || Lenha.J) return; if (!Zero.tem('poco')) { toast('A água vem do poço. Construa um primeiro.'); return; } if (this.falta() < 1) { toast(`Cheio até a boca: ${fmt(Quintal.cap())} litros.`); return; }
    const q = this.pt(0.42, 1.12), b = this.pt(-0.3, 1.02), ir = () => { P.ry = Math.atan2(b[0] - P.x, b[1] - P.z); Lenha.J = { k: 'bomba', ic: 'gota', tt: 'Parar', pare: 1, t: 0, n: 0, l: 0, b, o: (J, dt) => this.puxa(J, dt), fim: () => this.solta() }; this.uJ = Lenha.J; if (!S.seen.cisb) { S.seen.cisb = 1; toast('A alavanca continua sozinha. Para parar, ande ou toque de novo.'); } };
    stopAll(); if (dist(P.x, P.z, q[0], q[1]) < 0.3 || blocked(q[0], q[1], 0.27)) ir(); else if (!goTo(q[0], q[1], 0.2, ir)) ir();
  },
  puxa(J, dt) {
    const a = J.t, b = J.b, D = this.D; P.ry += angTo(P.ry, Math.atan2(b[0] - P.x, b[1] - P.z)) * Math.min(1, dt * 10); if (!a) P.body.do('fole', '', D); J.t += dt; if (a < D * 0.55 && J.t >= D * 0.55) { Som.perto('agua', b[0], b[1], 9, 0.5); const o = this.pt(-0.3, 1.34); spark(o[0], 0.5, o[1], [0xa8e0f4, 0xffffff], 4, { s: 0.5, up: 0.7, r: 0.05, l: 0.35 }); buzz(7); }
    if (J.t < D) return; J.t = 0; J.n++; const n = this.poe(this.POCO); J.l += n; stat('baldes', 1); if (J.n % 4 === 0) Quintal.pinta(); if (this.falta() < 1) { Lenha.para(); Snd.play('plim'); P.body.sente('feliz', 2); }
  },
  solta() { const J = this.uJ; this.uJ = null; if (J && J.l >= 1) toast(this.falta() < 1 ? `Cheio até a boca: ${fmt(Quintal.cap())} litros!` : `Mais ${fmt(Math.round(J.l))} litros. O reservatório tem ${fmt(Math.round(this.agua()))}.`); saveLocal(); },
  // ---------- ir até lá ----------
  vai(f) { // f: o que fazer ao chegar. Sem f, desce
    if (Phone.on) Phone.close(true); if (!this.tem()) { Zero.abre('cisterna'); return; } if (Dentro.on === 'cisterna') { if (f && f !== 'desce') f(); return; } if (P.veh || P.x > 40 || Dentro.on || Visita.on) { goPlace('cisterna'); return; } const q = this.pt(1.08, 0.5), ac = f && f !== 'desce' ? f : () => this.desce(); if (dist(P.x, P.z, q[0], q[1]) < 0.6) ac(); else if (!goTo(q[0], q[1], 0.35, ac)) ac();
  },
  desce() { if (this.tem() && !Dentro.on && !P.veh) Dentro.entra('cisterna'); },
  tocaMundo(at) { if (!this.tem() || !Livre.existe('cisterna') || P.x > 44) return false; const c = Sitio.onde('cisterna'); for (const h of [0.3, 0.8, 1.2]) { const q = at(h), d = Sitio.dir('cisterna'), dx = q[0] - c[0], dz = q[1] - c[1], x = dx * Math.cos(d) - dz * Math.sin(d), z = dx * Math.sin(d) + dz * Math.cos(d); if (Math.abs(x) > 1.95 || z < -1.8 || z > 1.4) continue; if (x > 0.35 && z < 0.3) this.vai(); else if (z > 0.6 && x > -0.8 && x < 0.4) { const b = this.pt(0.42, 1.12); if (!goTo(b[0], b[1], 0.3, () => this.bomba())) this.bomba(); } else this.vai(() => this.abre()); return true; } return false; },
  // ---------- o que vem de fora ----------
  limpa(o) {
    if (!o || typeof o !== 'object' || Array.isArray(o)) return undefined; const n = (v, a, b) => Math.max(a, Math.min(b, Math.floor(+v || 0))), r = { n: n(o.n, 1, 2) }; for (const k of ['r', 'b', 'o']) if (o[k]) r[k] = 1; if (r.n > 1) delete r.o; if (o.k) r.k = n(o.k, 0, 4095); if (Number.isFinite(o.p)) r.p = Math.max(0, Math.min(1, o.p)); for (const k of ['u', 's', 'h', 'g']) if (Number.isFinite(o[k])) r[k] = Math.max(0, Math.min(1e7, o[k])); if (n(o.c, 0, 3)) r.c = n(o.c, 1, 3);
    if (Array.isArray(o.v) && o.v.length === 3 && o.v.every(Number.isFinite)) r.v = [n(o.v[0], 0, 20000), o.v[1], n(o.v[2], 1, 3)]; return r;
  },
  torta(o) { return o !== undefined && !(o && typeof o === 'object' && !Array.isArray(o) && [1, 2].includes(o.n) && ['r', 'b', 'o', 'k', 'u', 's', 'h', 'g', 'p', 'c'].every(k => o[k] === undefined || Number.isFinite(o[k])) && (o.v === undefined || Array.isArray(o.v) && o.v.length === 3 && o.v.every(Number.isFinite))); },
};
// ---------- ligações com o resto da fazenda ----------
Object.assign(AVULSA, { cisterna: 1 }); RECM.cisterna = M6(8, 40, 14, 30, 120, 1); RECM.cisterna2 = M6(0, 60, 0, 0, 260, 6);
{
  const id = 'cisterna', o = { nm: 'Reservatório de água', ic: 'cisterna', c: '#2f7fb8' }; PECAS[id] = { nm: o.nm, ic: o.ic, get p() { return S && S.ofi && S.ofi[id] || [-12, -6]; }, f: () => [-2, -2, 2, 2], gira: 0, alvo: () => Sitio.pt('poco', 1, 5), larg: 1.4 }; LOC[id] = { x: -12, z: -6 }; Livre.IDS.push(id); Livre.TODAS.push(id); /* muda de lugar, mas não se guarda: tem água dentro */
  OBZ.push(OBZB[id] = { id, nm: o.nm, p: 5900, lv: 8, g: 18, im: 'm:cisterna1', ds: 'Guarda 16 mil litros embaixo da terra. Encha do poço, da chuva ou com o caminhão-pipa, e largue a conta de água.', ok: 'O reservatório está pronto! Puxe água na bomba de alavanca ou chame o caminhão-pipa.', som: 'terra' });
  const fr = i => () => Cisterna.tem() ? Sitio.pt(id, 1.08, 0.5)[i] : [-12, -6][i], p = [id, o.nm, o.ic, 0, 0, o.c]; Object.defineProperty(p, 3, { enumerable: true, get: fr(0) }); Object.defineProperty(p, 4, { enumerable: true, get: fr(1) }); PLACES.push(p);
  Object.defineProperty(Livre.M, id, { enumerable: true, get: () => [['cisterna' + Cisterna.n(), 0, 0, 0, 1]] }); Livre.L[id] = [[1.08, 0.2]]; Livre.C[id] = [[-0.78, -0.7, 1.02, 0.94], [1.08, -0.72, 0.86, 0.56], [-0.3, 1.0, 0.36, 0.26], [-1.86, -1.5, 0.12, 0.12]];
  const pe = (q, x, z, v) => POI.push(Object.defineProperties(Object.assign({ id: q, rt: 0.45, on: () => Cisterna.tem() && Livre.existe(id) && !Lenha.J && !Visita.on }, v), { x: { get: () => Cisterna.tem() ? Sitio.pt(id, x, z)[0] : -999 }, z: { get: () => Cisterna.tem() ? Sitio.pt(id, x, z)[1] : -999 } }));
  pe('cisterna', 1.08, 0.3, { r: 1.0, t: () => 'Descer', ic: 'escada', f: () => Cisterna.desce() }); pe('cisbomba', 0.2, 1.3, { r: 0.85, t: () => 'Bombear', ic: 'gota', f: () => Cisterna.bomba() }); pe('cisagua', -1.4, 0.7, { r: 0.85, t: () => 'Água', ic: 'gota', f: () => Cisterna.abre() });
  const L = MAPL.faz[0][1], i = L.findIndex(q => q[0] === 'forno'); L.splice((i < 0 ? L.length - 1 : i) + 1, 0, [id, 'A água da fazenda, embaixo da terra']);
  Fazer.L[1][1].push(['Chamar o caminhão-pipa', 'água agua pipa caminhão caminhao reservatório reservatorio encher cisterna litros', 'pipa', '#2f7fb8', () => { if (Phone.on) Phone.close(true); Cisterna.abre(); }, () => Cisterna.tem()], ['Bombear água do poço', 'água agua poço poco alavanca bomba reservatório reservatorio cisterna', 'gota', '#2f7fb8', () => { if (Phone.on) Phone.close(true); const q = Cisterna.pt(0.42, 1.12); goTo(q[0], q[1], 0.4, () => Cisterna.bomba()); }, () => Cisterna.tem()], ['Fechar ou abrir a água da rua', 'água agua rua registro conta reservatório reservatorio companhia', 'registro', '#2f7fb8', () => { if (Phone.on) Phone.close(true); Cisterna.abre(); }, () => Cisterna.tem()]);
  ACH.push({ id: 'agual', nm: 'Água da casa', ic: 'm:qt_balde', k: 'agual', un: 'litros de água própria', n: [5000, 50000, 300000, 1500000, 6000000], r: [400, 4000, 40000, 250000, 1500000] });
  FALOB.cisterna2 = ['Cinquenta mil litros! Isso é água para atravessar a seca inteira.', 'Você cavou aquilo tudo com a picareta? Eu canso só de olhar!'];
  FALOB[id] = ['Água guardada embaixo da terra não esquenta nem evapora. Gente antiga sabia das coisas!', 'Dezesseis mil litros! Agora a seca vai ter que bater em outra porta.', 'Desci lá embaixo com o olhar e já fiquei com sede.'];
  // a caixa-d'água, os barris e o reservatório são uma água só
  const c0 = Quintal.cap, p0 = Quintal.paga, j0 = Quintal.janela, r0 = Quintal.rega, d0 = Quintal.dia, l0 = Quintal.limpa; Quintal.cap = function () { return c0.call(this) + Cisterna.cabe(); }; Quintal.paga = function (v) { return Cisterna.on() ? Cisterna.fecha(v) : p0.call(this, v); }; Quintal.janela = function () { if (Cisterna.on()) Cisterna.abre(); else j0.call(this); };
  Quintal.rega = function () { return (Cisterna.on() && Cisterna.agua() >= 50) || r0.call(this); }; // com água guardada, o regador está sempre cheio
  Quintal.dia = function () { if (!Cisterna.on()) d0.call(this); }; // com reservatório, o cata-vento puxa o dia inteiro, e não de uma vez
  Quintal.limpa = function (q) { const o = l0.call(this, q); if (o && Number.isFinite(q.a)) o.a = clamp(q.a, 0, 52000); return o; };
  Quintal.DIZP[id] = 'Guarda água para a roça, a casa e os bichos.';
  const cu = Mes.custos, ca = Mes.casas; Mes.custos = function () { const o = cu.call(this); if (Cisterna.on()) { if (!Cisterna.aberto()) o.agua = 0; else if (te && Cisterna.le().p !== undefined) o.agua = cent(o.agua * Cisterna.le().p); /* no banco, a conta como ela vem de verdade */ } return o; }; let te = 0; const tl = Mes.tela; Mes.tela = function () { te = 1; try { return tl.call(this); } finally { te = 0; } }; Mes.casas = function () { const q = ca.call(this); if (Cisterna.on() && Cisterna.le().b) q[0]['Bomba d\'água'] = 12.40; return q; };
  const pq = Quintal.passo; Quintal.passo = function (dt) { pq.call(this, dt); Cisterna.passo(dt); }; const mo = Livre.monta, so = Livre.soltos, mq = Quintal.monta; Livre.monta = function () { mo.call(this); Cisterna.k = undefined; Cisterna.monta(); }; Livre.soltos = function (k) { const v = so.call(this, k); if (k === id && Cisterna.g) { v.push(Cisterna.g); if (Cisterna.vs) v.push(Cisterna.vs.m); } return v; }; Quintal.monta = function () { Cisterna.vs = null; Cisterna.k = undefined; mq.call(this); Cisterna.monta(); };
  const t0 = Oficio.tocaMundo; Oficio.tocaMundo = function (at) { return t0.call(this, at) || Cisterna.tocaMundo(at); };
}
