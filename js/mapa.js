// ============================================================
// mapa.js — o mapa do vale: o celular deita, ocupa a tela toda e mostra o vale de verdade, visto de cima.
// O desenho é o próprio jogo, em pedaços de um ponto de tela para cada ponto de arte: a roça plantada, a casa pintada e a obra pronta aparecem como estão.
// Mapa.T guarda os pedaços; Mapa.pinta(t) desenha um. Coordenadas do mapa: X = x * 16, Y = z * Mapa.KY.
// Lugar novo entra em PLACES e em MAPL, como antes, e aparece aqui sozinho.
// O vale é dividido em partes (MAPR): só a parte de agora fica acesa e com as marcas; de longe, cada uma vira um pedaço com o nome embaixo.
// A mata tem a sua própria folha (Mapa.trilha): os cinco trechos lado a lado, do mais claro ao mais escuro. As paisagens ficam em icones/mata1 a mata5.
// ============================================================
IC.alvo = icPx(['.....xx.....', '.....xx.....', '...xxxxxx...', '..xx....xx..', '..x......x..', 'xxx..xx..xxx', 'xxx..xx..xxx', '..x......x..', '..xx....xx..', '...xxxxxx...', '.....xx.....', '.....xx.....']);
const Mapa = {
  on: false, el: null, T: {}, N: [], X: 0, Y: 0, z: 1, r: 1, W: 2, H: 2, sel: null, lad: 'mapa', vez: 0, t: 0, vx: 0, vy: 0, fly: null, pt: new Map(), arr: 0, tc: {}, reg: '', sujo: 0,
  K: 16, KY: 16 * Math.sin(47 * Math.PI / 180), HORA: 10.5,
  // ---------- até onde vai o vale ----------
  lim() { const O = Terras.X0 < -36, N = Terras.Z0 < -16.5; return [(O ? Math.max(-108, Terras.X0 - 20) : -61) * this.K, (WORLD.x1 - 1) * this.K, (N ? Math.max(-66, Terras.Z0 - 17) : -42.5) * this.KY, 60 * this.KY]; },
  zmin() { const [a, b] = this.L; return this.W / (b - a); }, longe() { return this.z < this.zmin() * 1.35; }, zmax() { return this.W >= 1000 ? 2 : 1.34; },
  // alturas em que cada ponto de arte ocupa pontos inteiros da tela: o desenho fica nítido
  niveis() { const a = this.zmin(), L = [a], h = this.H / (this.L[3] - this.L[2]); if (h > a * 1.5 && h < 0.8 / this.r * Math.max(1, this.r - 1)) L.push(h); for (const d of [1, 2, 3, 4, 5, 6]) { const z = d / this.r; if (z > L[L.length - 1] * 1.25 && z <= this.zmax() + 0.01) L.push(z); } return L; },
  zbom() { const L = this.niveis(), q = TV.on ? 1 : this.W >= 1000 ? 1 : 0.68; return L.slice().sort((a, b) => Math.abs(a - q) - Math.abs(b - q))[0]; },
  // ---------- os pedaços ----------
  corta() { const a = PX.rt, e = n => Math.floor(n / 32) * 32; return [Math.max(64, Math.min(768, e(Math.min(a.width - 20, PX.dw)))), Math.max(64, Math.min(384, e(Math.min(a.height - 20, PX.dh))))]; },
  pega(i, j) { const k = i + ',' + j; return this.T[k] || (this.T[k] = { i, j, c: null, m: null, v: -1, a: 0 }); },
  // o que não faz parte da paisagem sai da foto: a pessoa, as setas, a chuva
  esconde() { const L = [P.body.g, Field.ring, guide, Fx.rain], V = Vivo.on; if (V) for (const u in V.G) { const p = V.G[u].p; if (p && p.g) L.push(p.g); } return L.filter(o => o && o.visible).map(o => { o.visible = false; return o; }); },
  // desenha alguns pedaços, sem passar do tempo de um quadro
  trabalha(ms) {
    if (!this.F.length) return; const t0 = performance.now(), [tw, th] = this.tam, pp = PX.ppu, fora = this.esconde(), k0 = PX.k, s0 = PX.s, lv = PX.leve, ve = PX.ve, d0 = Dentro.on, mo = U.molha.value, sh = R3.shadowMap.enabled; if (k0 !== 1) PX.fino(1); PX.s = 1; PX.ve = false; PX.leve = true; PX.blit.uniforms.uVi.value = 0;
    try {
      do {
        const t = this.F.shift(), w = tw + 8, h = th + 8, wx = (t.i + 0.5) * tw / pp + 1e-4, wz = (t.j + 0.5) * th / this.KY - 1e-4; PX.W = w; PX.H = h; Dentro.on = ''; try { setDay(this.HORA, 0, { x: wx, z: wz }, clamp(Math.ceil((Math.max(w / 2 / pp, h / 2 / this.KY) + 2.5) / 2) * 2, 12, 34)); } finally { Dentro.on = d0; } U.molha.value = U.espelho.value = 0; PX.clima.raio = PX.clima.nuvem = PX.clima.ouro = 0; PX.look(wx, 0, wz); PX.fx = PX.fy = 0; if (sh) R3.shadowMap.needsUpdate = true; PX.render(scene);
        if (!t.c || t.c.width !== tw) { t.c = document.createElement('canvas'); t.c.width = tw; t.c.height = th; } t.c.getContext('2d', { alpha: false }).drawImage(cv, Math.floor(PX.dw / 2) - tw / 2, Math.ceil(PX.dh / 2) - th / 2, tw, th, 0, 0, tw, th);
        if (!t.m) { t.m = document.createElement('canvas'); t.m.width = tw / 2; t.m.height = th / 2; } const g = t.m.getContext('2d', { alpha: false }); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(t.c, 0, 0, tw / 2, th / 2); if (t.v < 0) t.a = 0; t.v = this.vez; this.sujo = 1;
      } while (this.F.length && performance.now() - t0 < ms);
    } finally { PX.blit.uniforms.uVi.value = 1; PX.leve = lv; PX.ve = ve; PX.s = s0; if (k0 !== 1) PX.fino(k0); PX.fit(); U.molha.value = mo; for (const o of fora) o.visible = true; }
  },
  // fila do que falta: primeiro o que está na tela, do meio para fora
  fila() {
    const [tw, th] = this.tam, [a, b, c, d] = this.L, hw = this.W / 2 / this.z, hh = this.H / 2 / this.z, L = []; for (let j = Math.floor(c / th); j * th < d; j++) for (let i = Math.floor(a / tw); i * tw < b; i++) { const t = this.pega(i, j); if (t.v === this.vez && t.c) continue; const x = (i + 0.5) * tw - this.X, y = (j + 0.5) * th - this.Y, fx = Math.max(0, Math.abs(x) - tw / 2 - hw), fy = Math.max(0, Math.abs(y) - th / 2 - hh), ve = !fx && !fy; if (!ve && t.v >= 0 && (t.v === this.vez || Math.max(fx, fy) > tw)) continue; L.push([(ve ? 0 : 1e6) + (t.v < 0 ? 0 : 3e5) + Math.hypot(x, y), t]); }
    this.F = L.sort((p, q) => p[0] - q[0]).map(q => q[1]);
  },
  // o celular de verdade tem pouca memória: ao fechar, fica só a cópia pequena, que aparece na hora na próxima vez
  solta() { if (this.on) return; for (const k in this.T) { const t = this.T[k]; if (t.c) { t.c.width = t.c.height = 1; t.c = null; } } },
  // ---------- a tela ----------
  monta() {
    if (this.el) return; const e = this.el = document.createElement('div'); e.id = 'mapao'; e.innerHTML = `<div class="mzc"><div class="mzs"><canvas id="mzcv"></canvas><div class="mzp" id="mzp"></div><i class="mzx"></i><div class="mzt"></div><div class="mzk"></div><div class="mzb"></div><div class="mzg" id="mzg"></div><div class="mzm" id="mzm"></div></div><i class="mzl"></i></div>`; Stage.el.appendChild(e);
    this.cv = $('mzcv'); this.g = this.cv.getContext('2d', { alpha: false }); this.po = $('mzp'); const q = c => e.querySelector(c); this.tp = q('.mzt'); this.ca = q('.mzk'); this.bt = q('.mzb'); this.gv = $('mzg'); this.tv = $('mzm'); const s = q('.mzs');
    s.addEventListener('pointerdown', v => this.baixa(v)); addEventListener('pointermove', v => this.move(v), { passive: true }); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, v => this.larga(v, n === 'pointercancel'));
    s.addEventListener('wheel', v => { if (v.target.closest('.mzg,.mzm')) return; v.preventDefault(); const [x, y] = this.lo(v); this.fly = null; this.zoom(this.z * Math.exp(-clamp(v.deltaY * (v.deltaMode ? 24 : 1), -240, 240) * 0.0016), x, y); }, { passive: false });
    s.addEventListener('click', v => this.clica(v)); s.addEventListener('contextmenu', v => v.preventDefault());
  },
  lo(v) { const [x, y] = Stage.at(v); return [x - this.bx, y - this.by]; }, // ponto do palco -> ponto da tela do celular deitado
  mede() {
    const s = this.el.querySelector('.mzs'), W = s.clientWidth, H = s.clientHeight; if (!W || !H) return; const c = this.el.querySelector('.mzc'); this.bx = c.offsetLeft + s.offsetLeft; this.by = c.offsetTop + s.offsetTop; const leve = TV.on && TV.leve(), r = leve ? 1 : Math.min(3, (window.devicePixelRatio || 1) * Stage.f); this.W = W; this.H = H; this.r = r; const w = Math.round(W * r), h = Math.round(H * r); if (this.cv.width !== w || this.cv.height !== h) { this.cv.width = w; this.cv.height = h; } this.cv.style.width = W + 'px'; this.cv.style.height = H + 'px';
    const t = this.corta(); if (!this.tam || t[0] !== this.tam[0] || t[1] !== this.tam[1]) { this.T = {}; this.tam = t; } this.L = this.lim(); this.pw = Stage.w; this.ph = Stage.h; this.esc = Stage.w >= 1000 && Stage.h >= 560 ? Math.min(1.35, Stage.hz || 1.15) : 1;
  },
  // ---------- abrir e fechar ----------
  ondeEstou() { if (P.x < 300) return [P.x, P.z]; const v = Dentro.volta; return v ? [v[0], v[1]] : [LOC.casa.x, LOC.casa.z + 3]; },
  mostra() { if (!this.on) this.abre(); else { this.lugares(); this.topo(); this.cartao(); if (this.gav) this.gaveta(1); } },
  abre() {
    this.monta(); const S0 = Stage.el, casa = $('phone').classList.contains('on') && !Phone.lug; clearTimeout(this.ft); this.on = true; this.vez++; this.t = 0; this.sel = null; this.lad = 'mapa'; this.fly = null; this.vx = this.vy = 0; this.pt.clear(); this.arr = 0; this.tc = {}; S0.classList.add('mapeia'); this.el.classList.toggle('decasa', !!casa); this.el.className = this.el.className.replace(/\b(on|sai)\b/g, '').trim(); void this.el.offsetWidth; this.el.classList.add('on');
    this.mede(); const [x, z] = this.ondeEstou(), q = Phone.tab.mapa; Phone.tab.mapa = ''; this.z = this.zbom(); this.X = x * this.K; this.Y = z * this.KY; if (MAPR[q]) { const c = this.centro(q); this.X = c[0]; this.Y = c[1]; this.z = c[2]; } this.prende(); this.lugares(); this.topo(); this.botoes(); this.cartao(); this.gav = 0; this.gv.classList.remove('on'); this.tri = 0; this.tv.classList.remove('on'); if (q === 'fazer') this.gaveta(1); this.F = []; if (Dentro.on === 'mata' || this.quer || q === 'trilha') this.trilha(1); else this.fila(); this.sujo = 1;
  },
  some() {
    if (!this.on) return; this.on = false; this.lad = 'mapa'; this.quer = 0; this.pt.clear(); this.tc = {}; PX.first = 1; Stage.el.classList.remove('mapeia'); this.el.classList.remove('on'); this.el.classList.add('sai'); clearTimeout(this.ft); this.ft = setTimeout(() => { this.el.classList.remove('sai'); this.solta(); }, 420);
  },
  gela() { return this.on && this.F.length > 0 && !Duo.on && !Vivo.on; }, // enquanto o vale é desenhado, nada anda: senão um carro sairia cortado entre dois pedaços
  // chamado no lugar do desenho do jogo. Devolve falso enquanto o fundo ainda não cobriu a tela
  quadro(dt) {
    if (!this.on) return false; this.t += dt; if (this.pw !== Stage.w || this.ph !== Stage.h) { const x = this.X, y = this.Y; this.mede(); this.X = x; this.Y = y; this.z = clamp(this.z, this.zmin(), this.zmax()); this.prende(); this.F = []; if (!this.tri) this.fila(); this.arruma(); this.sujo = 1; } if (this.t < 0.17) return false; if (this.tri) return true;
    this.teclas(dt); if (this.fly) this.voa(dt); else if (!this.pt.size && (Math.abs(this.vx) + Math.abs(this.vy)) > 8) { this.X -= this.vx * dt / this.z; this.Y -= this.vy * dt / this.z; const k = Math.exp(-dt * 4.2); this.vx *= k; this.vy *= k; this.prende(); this.sujo = 1; } else this.vx = this.vy = 0;
    if (!this.F.length && this.mexeu) { this.mexeu = 0; this.fila(); } if (this.F.length && !(this.arr && this.F[0].v >= 0)) this.trabalha(this.t < 0.6 ? 14 : 9);
    if (this.sujo) this.desenha(dt); return true;
  },
  desenha(dt) {
    const g = this.g, d = this.z * this.r, W = this.cv.width, H = this.cv.height, x0 = this.X - W / 2 / d, y0 = this.Y - H / 2 / d, [tw, th] = this.tam, pq = d <= 0.62, it = Math.abs(d - Math.round(d)) < 0.01, X = i => Math.round((i * tw - x0) * d), Y = j => Math.round((j * th - y0) * d); this.sujo = 0; g.globalAlpha = 1; g.fillStyle = '#17323a'; g.fillRect(0, 0, W, H); g.imageSmoothingEnabled = !it; if (!it) g.imageSmoothingQuality = 'medium';
    for (let j = Math.floor(y0 / th); j * th < y0 + H / d; j++) for (let i = Math.floor(x0 / tw); i * tw < x0 + W / d; i++) { const t = this.T[i + ',' + j]; if (!t || t.v < 0) continue; const c = (pq || !t.c) && t.m ? t.m : t.c; if (!c) continue; if (t.a < 1) { t.a = Math.min(1, t.a + dt * 6); this.sujo = 1; } g.globalAlpha = t.a; const a = X(i), b = Y(j); g.drawImage(c, a, b, X(i + 1) - a, Y(j + 1) - b); }
    this.partes(g, d, W, H, x0, y0, dt); this.po.style.transform = `translate3d(${Math.round(this.W / 2 - this.X * this.z)}px,${Math.round(this.H / 2 - this.Y * this.z)}px,0)`; this.regiao(); if (this.zp !== this.z) this.arruma(); const lg = this.longe(); if (lg !== this.lgA) { this.lgA = lg; this.el.classList.toggle('lge', lg); }
  },
  // a parte de agora fica clara; as outras escurecem. De longe, cada parte é um pedaço separado
  partes(g, d, W, H, x0, y0, dt) {
    const E = this.beiras(), lg = this.longe(), [a, b, c, e] = this.L, Y0 = Math.round((c - y0) * d), Y1 = Math.round((e - y0) * d); g.globalAlpha = 1; this.lz = this.lz || {};
    for (const [k, u, v] of E) { const q = lg || k === this.reg ? 0 : 1, l = this.lz[k] === undefined ? q : this.lz[k]; this.lz[k] = l < q ? Math.min(q, l + dt * 5) : Math.max(q, l - dt * 5); if (this.lz[k] !== q) this.sujo = 1; if (this.lz[k] > 0) { const X0 = Math.round((u - x0) * d), X1 = Math.round((v - x0) * d); if (X1 > 0 && X0 < W) { g.fillStyle = `rgba(16,34,44,${(this.lz[k] * 0.5).toFixed(3)})`; g.fillRect(X0, 0, X1 - X0, H); } } }
    const w = Math.max(2, Math.round((lg ? 9 : 2) * this.r)), pt = Math.round(7 * this.r); for (let i = 1; i < E.length; i++) { const X = Math.round((E[i][1] - x0) * d); if (X < -w || X > W + w) continue; if (lg) { g.fillStyle = '#17323a'; g.fillRect(X - (w >> 1), 0, w, H); } else { g.fillStyle = 'rgba(255,250,230,.75)'; for (let y = -(Math.round(y0 * d) % (pt * 2)); y < H; y += pt * 2) g.fillRect(X - (w >> 1), y, w, pt); } }
    if (lg) { const l = Math.round(3 * this.r); for (let i = 0; i < E.length; i++) { const X0 = Math.round((E[i][1] - x0) * d) + (i ? w >> 1 : 0), X1 = Math.round((E[i][2] - x0) * d) - (i < E.length - 1 ? w >> 1 : 0); g.fillStyle = '#3b1f10'; for (const [p, q, m, n] of [[X0, Y0 - l, X1 - X0, l], [X0, Y1, X1 - X0, l], [X0 - l, Y0, l, Y1 - Y0], [X1, Y0, l, Y1 - Y0]]) g.fillRect(p, q, m, n); } }
  },
  prende() { const [a, b, c, d] = this.L, w = this.W / 2 / this.z, h = this.H / 2 / this.z; this.X = b - a <= w * 2 ? (a + b) / 2 : clamp(this.X, a + w, b - w); this.Y = d - c <= h * 2 ? (c + d) / 2 : clamp(this.Y, c + h, d - h); this.mexeu = 1; },
  zoom(z, x, y) { z = clamp(z, this.zmin(), this.zmax()); if (x === undefined) { x = this.W / 2; y = this.H / 2; } const X = this.X + (x - this.W / 2) / this.z, Y = this.Y + (y - this.H / 2) / this.z; this.z = z; this.X = X - (x - this.W / 2) / z; this.Y = Y - (y - this.H / 2) / z; this.prende(); this.sujo = 1; },
  ate(X, Y, z, s) { this.vx = this.vy = 0; this.fly = { a: [this.X, this.Y, this.z], b: [X, Y, z || this.z], t: 0, s: s || 0.42 }; if (z && Math.abs(z - this.z) < 0.004) this.fly.b[2] = z; },
  voa(dt) { const f = this.fly; f.t = Math.min(1, f.t + dt / f.s); const k = 1 - Math.pow(1 - f.t, 3); this.z = f.t >= 1 ? f.b[2] : f.a[2] * Math.pow(f.b[2] / f.a[2], k); this.X = lerp(f.a[0], f.b[0], k); this.Y = lerp(f.a[1], f.b[1], k); this.prende(); this.sujo = 1; if (f.t >= 1) this.fly = null; },
  passoZ(q) { const L = this.niveis(), z = this.fly ? this.fly.b[2] : this.z, n = q > 0 ? L.find(v => v > z * 1.02) : L.slice().reverse().find(v => v < z * 0.98); Snd.play('tique'); if (n) this.ate(this.fly ? this.fly.b[0] : this.X, this.fly ? this.fly.b[1] : this.Y, n, 0.26); },
  // ---------- regiões ----------
  beiras() { const R = this.regs(), F = { faz: 45, mata: 92, cen: CID + 108 }, [a, b] = this.L; let x = a; return R.map((k, i) => { const v = i === R.length - 1 ? b : F[k] * this.K, q = [k, x, v]; x = v; return q; }); },
  regs() { const tn = Cresce.tem('bairro') || Cresce.tem('posto'); return ['faz', 'mata', 'cen', 'novo'].filter(k => k !== 'novo' || tn); },
  centro(k) { const [, , a, b, c, d] = MAPR[k], z = Math.min(this.zbom(), Math.max(this.zmin(), Math.min(this.W / ((b - a) * this.K), this.H / ((d - c) * this.KY)))), L = this.niveis(); return [(a + b) / 2 * this.K, (c + d) / 2 * this.KY, L.slice().sort((p, q) => Math.abs(p - z * 1.08) - Math.abs(q - z * 1.08))[0]]; },
  regiao() { const k = this.longe() ? '' : (this.beiras().find(q => this.X < q[2]) || ['cen'])[0]; if (k === this.reg) return; this.reg = k; this.zp = -1; for (const b of this.tp.querySelectorAll('.tabs button')) b.classList.toggle('on', b.dataset.m === 'r:' + k); this.botoes(); },
  topo() { this.tp.innerHTML = `<button class="mzq" data-m="busca">${svg('busca')}<span>O que você quer fazer?</span></button><div class="tabs mzr">${this.regs().map(k => `<button data-m="r:${k}" class="${k === this.reg ? 'on' : ''}">${svg(MAPR[k][1])}<span>${MAPR[k][0]}</span></button>`).join('')}</div><button class="mzf" data-m="x" aria-label="Guardar o mapa">${svg('x')}</button>`; },
  botoes() { this.bt.innerHTML = `${this.reg === 'faz' && !Visita.on ? `<button class="mza" data-m="obra">${svg('martelo')}<span>Construir e arrumar</span></button>` : this.reg === 'mata' && !Visita.on ? `<button class="mza" data-m="tri">${svg('folha')}<span>Trechos da mata</span></button>` : ''}<div><button data-m="eu" aria-label="Onde eu estou">${svg('alvo')}</button><button data-m="z:1" aria-label="Chegar mais perto">${svg('mais')}</button><button data-m="z:-1" aria-label="Ver mais longe">${svg('menos')}</button></div>`; },
  // ---------- lugares e pessoas ----------
  lugares() {
    const L = [], de = id => PLACES.find(p => p[0] === id), zt = { casa: LOC.casa.z, celeiro: LOC.celeiro.z, banca: LOC.banca.z, fab: LOC.fab.queijaria.z, garagem: LOC.garagem.z, pasto: LOC.pasto.z0 + 6.6, sorveteria: 34.6, obras: 20.6, mural: 14.6, patio: 17.1 }, eu = this.ondeEstou();
    for (const r of this.regs()) for (const [, Q] of MAPL[r]) for (const [id, tx] of Q) { const p = de(id); if (!p || !lugarOn(p) || L.some(q => q.id === id)) continue; const l = LOC[id === 'guarad' ? 'guara' : id]; L.push({ id, r, nm: p[1], ic: p[2], c: p[5], tx, x: id === 'pasto' ? (LOC.pasto.x0 + LOC.pasto.x1) / 2 : p[3], z: zt[id] || (l && l.z) || p[4], px: p[3], pz: p[4], hoje: this.hoje(id) }); }
    if (!Visita.on) for (const id in VIZ) { const q = Viz.g[id], o = Viz.lugar(id), h = q && !q.dentro && q.x < 300 ? [q.x, q.z] : o && o[0] < 300 ? o : Lar.atende(id) ? Lares.porta(id) : null; if (h) L.push({ id: 'v:' + id, v: id, r: h[0] < 45 ? 'faz' : h[0] < 92 ? 'mata' : 'cen', nm: VIZ[id].nm, c: VIZ[id].c || '#e0703f', x: h[0], z: h[1], fora: o || q ? 1 : 0 }); }
    const V = Vivo.on; if (V) for (const u in V.G) { const g = V.G[u]; if (g.x < 300 && g.f && !g.saiu) L.push({ id: 'g:' + u, f: g.f, r: 'faz', nm: g.f.nm, c: '#3f8fe0', x: g.x, z: g.z }); }
    const m = Guia.cur && Guia.cur.w && !Visita.on ? Guia.cur : null; if (m && m.w[0] < 300 && MISSIONS[S.mi]) L.push({ id: 'meta', ic: 'bandeira', r: 'faz', nm: 'Sua meta', tx: MISSIONS[S.mi].t, c: '#e8a51c', x: m.w[0], z: m.w[1], px: m.w[0], pz: m.w[1] });
    L.push({ id: 'eu', eu: 1, nm: 'Você', c: '#3f8fe0', x: eu[0], z: eu[1] }); this.N = L; let h = ''; const cara = q => q.v ? iconPx('u:' + q.v, 30) : q.f ? Vivo.cara(q.f) : Vivo.cara(Vivo.eu());
    for (const q of L) h += q.eu || q.v || q.f ? `<button class="mzn gen ${q.eu ? 'eu' : ''}" data-m="p:${q.id}" style="--c:${q.c}" aria-label="${q.nm}"><i><img alt="" src="${cara(q)}"></i><b>${esc(q.nm)}</b></button>` : `<button class="mzn ${q.id === 'meta' ? 'met' : ''}" data-m="p:${q.id}" style="--c:${q.c}" aria-label="${q.nm}"><i>${svg(q.ic)}${q.hoje ? '<em></em>' : ''}</i><b>${q.nm}</b></button>`;
    this.ar = this.beiras().map(([k, a, b]) => ({ k, a, b, n: L.filter(q => q.r === k && q.ic && q.id !== 'meta').length, av: L.filter(q => q.r === k && q.hoje).length })); for (const a of this.ar) h += `<button class="mzar" data-m="r:${a.k}"><b>${MAPR[a.k][0]}</b><small>${this.PRA[a.k]}</small>${a.av ? `<em>${a.av}</em>` : ''}</button>`;
    this.po.innerHTML = h; const E = this.po.children; this.ar.forEach((a, i) => { a.e = E[L.length + i]; }); L.forEach((q, i) => { q.e = E[i]; q.w = 0; }); this.zp = -1;
  },
  PRA: { faz: 'Sua casa e as roças', mata: 'Caça e lavra', cen: 'Lojas e praça', novo: 'Avenida e negócios' }, // para que serve cada parte do vale
  diz(q) { return q.id === 'gruta' && S.lav && S.lav.n ? `Galeria mais funda: ${Lavra.fundo(S.lav.n)} metros` : q.id === 'boca' && S.mata && S.mata.n ? `${Math.max(1, S.mata.n | 0)} de ${MATAT.length} trechos abertos` : q.tx; },
  hoje(id) { return id === 'feira' && Feira.hoje() ? 'Hoje tem feira' : id === 'mural' && S.contracts.some(c => contractOk(c)) ? 'Pedido pronto para entregar' : id === 'guarad' && Guara.L().length ? (Guara.L().length > 1 ? Guara.L().length + ' encomendas para retirar' : 'Uma encomenda para retirar') : id === 'restaurante' && Tempero.pode() && S.time >= 17 && !Tempero.feita() ? 'Dá para abrir o salão hoje' : id === 'cinema' && S.fld !== S.day ? 'Tem filme para ver hoje' : ''; },
  // cada marca no seu canto: as que encostam se afastam um pouco, e o nome só aparece onde cabe
  arruma() {
    const z = this.zp = this.z, k = this.esc, N = this.N, lon = this.longe(); for (const a of this.ar) { a.e.classList.toggle('on', lon); if (lon) a.e.style.transform = `translate(${Math.round((a.a + a.b) / 2 * z)}px,${Math.round(this.L[3] * z + 12)}px)`; } for (const q of N) { q.sx = q.x * this.K * z; q.sy = (q.z * this.KY - (q.eu || q.v || q.f ? 10 : 15)) * z; q.oc = q.eu || q === this.sel ? 0 : lon ? 1 : q.id === 'meta' ? 0 : this.reg && (q.x * this.K < (this.beiras().find(e => e[0] === this.reg) || [0, -1e9])[1] || q.x * this.K >= (this.beiras().find(e => e[0] === this.reg) || [0, 0, 1e9])[2]) ? 1 : 0; }
    const m = 37 * k, L = N.filter(q => !q.oc); for (let n = 0; n < 14; n++) { let mx = 0; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i], b = L[j], dx = b.sx - a.sx, dy = b.sy - a.sy; if (Math.abs(dx) >= m || Math.abs(dy) >= m) continue; mx = 1; const pa = a.eu ? 0 : a.v || a.f ? 2 : 1, pb = b.eu ? 0 : b.v || b.f ? 2 : 1, ka = pa === pb ? 0.5 : pa > pb ? 1 : 0; if (Math.abs(dx) > Math.abs(dy) * 0.8) { const e = (m - Math.abs(dx)) * (dx < 0 ? -1 : 1); a.sx -= e * ka; b.sx += e * (1 - ka); } else { const e = (m - Math.abs(dy)) * (dy < 0 ? -1 : 1); a.sy -= e * ka; b.sy += e * (1 - ka); } } if (!mx) break; }
    const R = L.map(q => [q.sx - 17 * k, q.sy - 38 * k, q.sx + 17 * k, q.sy, q]), bate = (a, b, c, d, q) => R.some(o => o[4] !== q && a < o[2] && c > o[0] && b < o[3] && d > o[1]); if (!this.mt) { this.mt = document.createElement('canvas').getContext('2d'); }
    this.mt.font = getComputedStyle(this.po).font || '18px sans-serif'; for (const q of N.slice().sort((a, b) => (b === this.sel) - (a === this.sel) || !!b.hoje - !!a.hoje || !!a.v - !!b.v)) { if (!q.w) q.w = this.mt.measureText(q.nm).width; const w = (q.w / 2 + 4) * k, b = [q.sx - w, q.sy, q.sx + w, q.sy + 18 * k], ok = q === this.sel || (!q.eu && !q.oc && !bate(b[0], b[1], b[2], b[3], q)); if (ok) R.push([...b, q]); q.e.classList.toggle('nm', ok); q.e.classList.toggle('oc', !!q.oc); q.e.style.transform = `translate(${Math.round(q.sx)}px,${Math.round(q.sy)}px) scale(${k})`; }
  },
  // ---------- a ficha do lugar ----------
  escolhe(q, quieto) {
    if (this.sel === q) return; if (this.sel) this.sel.e.classList.remove('sel'); this.sel = q || null; if (q) { q.e.classList.add('sel'); if (!quieto) Snd.play('tique'); } this.cartao(); this.arruma();
  },
  vaiVer(q, z) { this.ate(q.sx / this.zp, q.sy / this.zp + this.H * 0.06 / (z || this.z), z || this.z, 0.36); },
  aqui(q) { const e = this.ondeEstou(); return dist(e[0], e[1], q.px === undefined ? q.x : q.px, q.pz === undefined ? q.z : q.pz) < (q.v ? 2.4 : 4); },
  cartao() {
    const q = this.sel; if (!q) { this.ca.classList.remove('on'); return; } const ab = q.v || q.f || q.eu ? '' : Comercio.diz(q.id), lt = /^lote/.test(q.id) && Neg.meu(+q.id[4]) ? Neg.de(+q.id[4]) ? 'O seu negócio' : 'Escolha o que abrir' : '', perto = !q.eu && this.aqui(q), d1 = q.eu ? Dentro.on ? 'Do lado de dentro' : P.veh ? 'No volante' : 'A pé' : q.v ? q.fora ? Viz.onde(q.v) : 'Em casa' : q.f ? 'Jogando com você' : lt || this.diz(q), h = q.v ? Viz.coracoes(Viz.cor(q.v)) : '';
    this.ca.innerHTML = `<i class="mzi ${q.v || q.f || q.eu ? 'gen' : ''}" style="--c:${q.c}">${q.e.querySelector('i').innerHTML.replace('<em></em>', '')}</i><div class="mzy"><b>${q.eu ? 'Você está aqui' : esc(q.nm)}</b>${h}<span>${d1}</span>${q.hoje ? `<span class="hj">${q.hoje}</span>` : ''}${ab ? `<span class="ab">${ab}</span>` : ''}</div>${q.eu || q.f ? '' : perto ? '<em class="mzj">Você está aqui</em>' : `<button class="btn go" data-m="ir">${Pad.on && Pad.marca !== 'rem' ? Pad.fig(Pad.POS[Pad.ok()] || 'sul') : ''}${P.veh ? 'Marcar o caminho' : 'Ir até lá'}</button>`}`; this.ca.classList.add('on');
  },
  vai() {
    const q = this.sel; if (!q || q.eu || q.f || this.aqui(q)) { if (q) Snd.play('erro'); return; } Snd.play('ui'); buzz(8); Phone.close(true); if (q.v) Viz.vaiAte(q.v); else if (q.id === 'meta') Onibus.vai(q.x, q.z, 'Sua meta'); else goPlace(q.id);
  },
  // ---------- procurar ----------
  gaveta(on) {
    this.gav = on ? 1 : 0; if (!on) { this.gv.classList.remove('on'); this.lad = 'mapa'; return; } const w = semAcento(Fazer.q.trim()).split(/\s+/).filter(t => t.length > 2), T = w.length ? this.N.filter(q => !q.eu && w.some(t => semAcento(q.nm + ' ' + (q.tx || '')).split(/\s+/).some(k => k.startsWith(t.replace(/s$/, ''))))) : []; const top = this.gv.classList.contains('on') ? this.gv.scrollTop : 0;
    this.gv.innerHTML = `<div class="mzh"><b>O que você quer fazer?</b><button class="mzf" data-m="fecha" aria-label="Voltar ao mapa">${svg('x')}</button></div>${Fazer.tela().replace(/(<div class="fzg">)/, T.length ? `<div class="fzg"><p class="sec">No mapa</p>${T.map(q => `<button data-m="acha:${q.id}"><i style="background:${q.c}">${q.v || q.f ? `<img alt="" src="${iconPx('u:' + q.v, 30)}">` : svg(q.ic)}</i><b>${esc(q.nm)}</b></button>`).join('')}` : '$1')}`; if (T.length) { const v = this.gv.querySelector('.fzg .empty'); if (v) v.remove(); } this.gv.classList.add('on'); this.gv.scrollTop = top;
  },
  dentro() { if (this.gav) { this.gaveta(0); return true; } if (this.tri && Dentro.on !== 'mata' && !this.quer) { this.fechaT(); return true; } return false; },
  volta() { if (this.tri) { if (this.dentro()) Snd.play('fecha'); else Phone.close(); return; } if (this.gav) { this.gaveta(0); Snd.play('fecha'); return; } if (this.lad === 'barra') { this.lad = 'mapa'; Snd.play('tique'); return; } Phone.back(); },
  // ---------- dedo e mouse ----------
  clica(v) {
    if (this.arr2 && !this.tri) { this.arr2 = 0; v.stopPropagation(); return; } const b = v.target.closest('[data-m],[data-a]'); if (!b) return; if (b.dataset.a) { if (b.dataset.a === 'fz') Fazer.vai(b.dataset.id); return; } const [k, a, c] = b.dataset.m.split(':');
    if (k === 'x') Phone.close(); else if (k === 'fecha') this.volta(); else if (k === 'busca') { Snd.play('abre'); this.gaveta(1); } else if (k === 'r') { Snd.play('ui'); this.vaiReg(a); } else if (k === 'z') this.passoZ(+a); else if (k === 'eu') { Snd.play('ui'); this.euAqui(); } else if (k === 'obra') { Phone.close(true); if (S.obz) Zero.abre(); else Obra.abre(); } else if (k === 'ir') this.vai(); else if (k === 'tri') { Snd.play('abre'); this.trilha(1); } else if (k === 'vale') { Snd.play('fecha'); this.fechaT(); } else if (k === 't') this.trecho(+a); else if (k === 'comeca') this.comeca();
    else if (k === 'p' || k === 'acha') { const id = c ? a + ':' + c : a, q = this.N.find(n => n.id === id); if (!q) return; if (k === 'acha') { Fazer.q = ''; this.gaveta(0); } this.escolhe(q); this.vaiVer(q, k === 'acha' ? this.zbom() : this.z); }
  },
  vaiReg(k) { const c = this.centro(k); this.escolhe(null, 1); this.ate(c[0], c[1], c[2], 0.5); }, euAqui() { const [x, z] = this.ondeEstou(); this.ate(x * this.K, z * this.KY, this.zbom(), 0.4); this.escolhe(this.N.find(q => q.eu), 1); },
  baixa(v) { if (!this.on || v.button > 0 || v.target.closest('.mzt,.mzk,.mzb,.mzg,.mzm')) return; const q = this.lo(v); this.pt.set(v.pointerId, q); this.arr2 = 0; this.fly = null; this.vx = this.vy = 0; if (this.pt.size === 1) { this.ini = q; this.arr = 0; this.ul = [performance.now(), q]; this.vazio = !v.target.closest('.mzn'); } else this.arr = 1; },
  move(v) {
    const p = this.pt.get(v.pointerId); if (!p) return; const q = this.lo(v); if (this.pt.size > 1) { const L = [...this.pt.entries()].slice(0, 2), o = L.find(e => e[0] !== v.pointerId); if (!o || !L.some(e => e[0] === v.pointerId)) { this.pt.set(v.pointerId, q); return; } const b = o[1], d0 = Math.hypot(p[0] - b[0], p[1] - b[1]) || 1, d1 = Math.hypot(q[0] - b[0], q[1] - b[1]) || 1, m0 = [(p[0] + b[0]) / 2, (p[1] + b[1]) / 2], m1 = [(q[0] + b[0]) / 2, (q[1] + b[1]) / 2]; this.X -= (m1[0] - m0[0]) / this.z; this.Y -= (m1[1] - m0[1]) / this.z; this.zoom(this.z * d1 / d0, m1[0], m1[1]); this.pt.set(v.pointerId, q); return; }
    if (!this.arr) { if (Math.hypot(q[0] - this.ini[0], q[1] - this.ini[1]) < (v.pointerType === 'mouse' ? 4 : 8)) return; this.arr = 1; this.po.parentElement.classList.add('arr'); } this.X -= (q[0] - p[0]) / this.z; this.Y -= (q[1] - p[1]) / this.z; this.prende(); this.sujo = 1; this.pt.set(v.pointerId, q); const n = performance.now(), dt = Math.max(1, n - this.ul[0]); if (dt > 12) { const k = Math.min(1, dt / 60); this.vx += ((q[0] - this.ul[1][0]) / dt * 1000 - this.vx) * k; this.vy += ((q[1] - this.ul[1][1]) / dt * 1000 - this.vy) * k; this.ul = [n, q]; }
  },
  larga(v, cancelou) {
    if (!this.pt.delete(v.pointerId)) return; if (this.pt.size) { this.vx = this.vy = 0; const o = [...this.pt.values()][0]; this.ini = o; this.ul = [performance.now(), o]; return; } this.po.parentElement.classList.remove('arr'); if (this.arr) { this.arr = 0; this.arr2 = 1; setTimeout(() => { this.arr2 = 0; }, 60); if (performance.now() - this.ul[0] > 70) this.vx = this.vy = 0; const m = 2600, s = Math.hypot(this.vx, this.vy); if (s > m) { this.vx *= m / s; this.vy *= m / s; } return; }
    if (cancelou || !this.vazio) return; const n = performance.now(), q = this.ini; if (this.tq && n - this.tq[0] < 320 && Math.hypot(q[0] - this.tq[1][0], q[1] - this.tq[1][1]) < 30) { this.tq = null; const L = this.niveis(), z = L.find(k => k > this.z * 1.02) || this.zbom(); this.ate(this.X + (q[0] - this.W / 2) / this.z, this.Y + (q[1] - this.H / 2) / this.z, z, 0.28); return; } this.tq = [n, q]; if (this.sel) this.escolhe(null);
  },
  // ---------- teclado, controle e controle remoto ----------
  teclas(dt) { const t = this.tc, x = (t.d ? 1 : 0) - (t.e ? 1 : 0), y = (t.b ? 1 : 0) - (t.c ? 1 : 0); if (x || y) this.anda(x, y, 1, dt); },
  anda(x, y, m, dt) { this.fly = null; this.vx = this.vy = 0; const v = 760 * this.esc * m * dt / this.z; this.X += x * v; this.Y += y * v; this.prende(); this.sujo = 1; this.perto(); },
  // a marca que está no meio da tela fica escolhida enquanto o mapa anda
  perto() { const x = this.X * this.z, y = this.Y * this.z; let b = null, m = 44 * this.esc; for (const q of this.N) { if (q.oc) continue; const d = Math.hypot(q.sx - x, q.sy - 16 - y) - (q === this.sel ? 8 : 0); if (d < m) { m = d; b = q; } } if (b !== this.sel) this.escolhe(b); },
  pula(dx, dy) { const s = this.sel, x = s ? s.sx : this.X * this.z, y = s ? s.sy : this.Y * this.z; let b = null, m = 1e9; for (const q of this.N) { if (q === s || q.oc) continue; const a = q.sx - x, c = q.sy - y, f = a * dx + c * dy, l = Math.abs(a * dy) + Math.abs(c * dx); if (f < 6 || l > f * 1.5 + 14) continue; const n = f + l * 1.7; if (n < m) { m = n; b = q; } } if (b) { this.escolhe(b); this.vaiVer(b); return true; } if (dx) { const R = this.regs(), i = R.indexOf(this.reg) + dx; if (this.reg && R[i]) { this.vaiReg(R[i]); return true; } } return false; },
  raiz() { return this.gav ? this.gv : this.lad === 'barra' ? this.el : 'mapa'; },
  pad(dt, J, D, passo, lx, ly, lm, rx, ry, rm) {
    const ok = Pad.ok(), vo = Pad.volta(), rem = Pad.marca === 'rem'; this.el.classList.add('pad'); if (this.tri) { if (passo && passo[0]) this.trecho(clamp(this.tri + passo[0], 1, MATAT.length)); if (J[4] || J[5]) this.trecho(clamp(this.tri + (J[5] ? 1 : -1), 1, MATAT.length)); if (J[ok]) this.comeca(); else if (J[vo]) this.volta(); else if (J[8] || J[9]) Phone.close(); else if (J[3] && Dentro.on === 'mata') this.fechaT(); return; } if (lm > 0.05) this.anda(lx, ly, lm, dt); else if (passo && (D[12] || D[13] || D[14] || D[15]) && !this.pula(passo[0], passo[1])) { if (passo[1]) { this.lad = 'barra'; this.bar = passo[1]; return; } Snd.play('tique'); } if (D[7]) this.zoom(this.z * (1 + dt * 1.5)); if (D[6]) this.zoom(this.z * (1 - dt * 1.5)); if (rm > 0.3) this.zoom(this.z * (1 - ry * rm * dt * 1.6));
    if (J[4] || J[5]) { const R = this.regs(), i = R.indexOf(this.reg); Snd.play('ui'); this.vaiReg(R[(i + (J[5] ? 1 : R.length - 1)) % R.length]); } if (J[ok]) { if (this.sel && !this.sel.eu && !this.sel.f) this.vai(); else this.passoZ(1); } else if (J[vo]) this.volta(); else if (J[8] || J[9]) Phone.close(); else if (J[3]) { Snd.play('abre'); this.gaveta(1); } else if (J[2] && !rem) this.euAqui();
  },
};
// ---------- a folha da mata: os cinco trechos, cada um com a sua paisagem, os seus bichos e o que falta para entrar ----------
Object.assign(Mapa, {
  tri: 0, quer: 0, ut: 0,
  // o último trecho em que a pessoa começou, ou aquele em que está agora
  trilha(so) { const n = Math.max(1, (S.mata && S.mata.n) | 0); this.tri = Dentro.on === 'mata' ? Mata.t : Math.min(n, this.ut || 1); this.desT(1); this.tv.classList.add('on'); this.el.classList.add('naT'); },
  fechaT() { this.tri = 0; this.quer = 0; this.tv.classList.remove('on'); this.el.classList.remove('naT'); this.F = []; this.fila(); this.sujo = 1; },
  trecho(n) { if (n === this.tri || !MATAT[n - 1]) return; this.tri = n; Snd.play('tique'); this.desT(); },
  bi: n => BICHOC.filter(b => b.f[0] <= n && b.f[1] >= n), co: n => MATOI.filter(a => a.co && nasceEm(a, n)),
  desT(novo) {
    const d = S.mata || {}, n = Math.max(1, d.n | 0), la = Dentro.on === 'mata', B = d.b || {}, A = d.a || {};
    if (novo || !this.tv.children.length) this.tv.innerHTML = `<div class="mzmt"><b>Trilha da mata</b><span></span>${la || !this.quer ? `<button class="mza" data-m="vale">${svg('mapa')}<span>Ver o vale</span></button>` : ''}<button class="mzf" data-m="x" aria-label="Guardar o mapa">${svg('x')}</button></div><div class="mzfx">${MATAT.map((T, i) => `<div class="mztr" style="background-image:url(icones/mata${i + 1}.png)"><button class="mztb" data-m="t:${i + 1}" aria-label="Trecho ${i + 1}: ${T.nm}"></button><div class="mzti"><i>${i + 1}</i><b>${T.nm}</b><small></small></div><u class="mzca">${svg('cadeado')}</u><div class="mztd"></div></div>`).join('')}<div class="mzeu"><img alt="" src="${Vivo.cara(Vivo.eu())}"></div></div>`;
    this.tv.querySelector('.mzmt span').textContent = la ? `Você está ${MATAT[Mata.t - 1].na}` : `${n} de ${MATAT.length} trechos abertos`; const f = (id, q) => `<img ${q ? '' : 'class="ndq"'} alt="" src="${Fera.icone(id)}">`;
    [...this.tv.querySelectorAll('.mztr')].forEach((e, i) => {
      const t = i + 1, ab = t <= n, on = t === this.tri; e.classList.toggle('on', on); e.classList.toggle('fe', !ab); e.classList.toggle('aq', la && Mata.t === t); const q = e.querySelector('.mztd'); e.querySelector('.mzti small').textContent = ab ? MATAT[i].ds : 'Ainda fechado'; if (!on) { q.innerHTML = ''; e.classList.remove('cpg'); return; }
      const L = this.bi(t), C = this.co(t), G = Object.values(GRANDES).find(g => g.t === t), pa = ab ? null : PASSM[t - 1], k = L.filter(b => B[b.id]).length;
      const pg = Mesa.noTrecho(t); e.classList.toggle('cpg', !!pg && ab); q.innerHTML = `${ab ? '' : `<p><b>${pa.nm}</b> ${pa.ds}</p>`}${ab ? `<small>${k} de ${L.length} bichos no caderno${G && d.gr && d.gr[G.id] ? ` · ${G.nm}` : ''}</small><div class="mzbi">${L.map(b => f(b.id, B[b.id])).join('')}${t > 3 ? f('onca', S.st.onca) : ''}</div><div class="mzco">${C.map(a => `<span class="${A[a.id] ? '' : 'nv'}">${img('i:' + a.id)}</span>`).join('')}</div>${pg}` : `${t === n + 1 ? Mata.tags(pa.c) : ''}<small>${t === n + 1 ? `O caminho se abre no fim do trecho ${n}.` : `Primeiro, ${MATAT[n].nm}.`}</small>`}${la ? Mata.t === t ? '<em>Você está aqui</em>' : '' : ab ? `<button class="btn go" data-m="comeca">${Pad.on && Pad.marca !== 'rem' ? Pad.fig(Pad.POS[Pad.ok()] || 'sul') : ''}${this.naBoca() ? 'Começar aqui' : 'Ir para cá'}</button>` : ''}`;
    });
    const m = this.tv.querySelector('.mzeu'); m.hidden = !la; if (la) { const e = this.tv.querySelectorAll('.mztr')[Mata.t - 1]; e.appendChild(m); m.style.left = clamp((P.x - Dentro.X) / Mata.W * 100, 6, 94) + '%'; }
  },
  naBoca() { if (Dentro.on) return false; const q = Mata.pt(0, 0.8); return dist(P.x, P.z, q[0], q[1]) < 4.5; },
  // começar em um trecho já aberto: na boca da mata, a trilha começa; de longe, a pessoa vai até lá primeiro
  comeca() { const n = Math.max(1, (S.mata && S.mata.n) | 0), t = this.tri, f = this.quer; if (Dentro.on === 'mata' || t > n) { Snd.play('erro'); return; } Snd.play('ui'); buzz(8); this.ut = t; Phone.close(true); if (f) { f(t); return; } Mata.tq = [t, performance.now()]; Mata.vai(); },
});
Phone.V.mapa = () => '';
{ // o mapa é uma tela do celular, mas com o celular deitado: quem abre, volta e fecha continua sendo o Phone
  const d = Phone.draw, c = Phone.close, b = Phone.back; Phone.back = function () { if (Mapa.on && Mapa.dentro()) { Snd.play('fecha'); return; } return b.call(this); };
  Phone.draw = function (f) { if (this.on && this.cur === 'mapa' && !this.wait) { Mapa.mostra(f); return; } if (Mapa.on) Mapa.some(); return d.call(this, f); }; Phone.close = function (q) { const r = c.call(this, q); if (Mapa.on && !this.on) Mapa.some(); return r; };
  const T = { ArrowLeft: 'e', KeyA: 'e', ArrowRight: 'd', KeyD: 'd', ArrowUp: 'c', KeyW: 'c', ArrowDown: 'b', KeyS: 'b' };
  addEventListener('keydown', e => { if (!Mapa.on || TV.on || e.ctrlKey || e.metaKey || e.target.tagName === 'INPUT') return; if (Mapa.gav) return; if (Mapa.tri) { const x = T[e.code]; if (x === 'e' || x === 'd') { Mapa.trecho(Mapa.tri + (x === 'd' ? 1 : -1)); e.preventDefault(); } else if (e.key === 'Enter' && !e.repeat && !(document.activeElement && Mapa.el.contains(document.activeElement))) Mapa.comeca(); return; } if (T[e.code]) { Mapa.tc[T[e.code]] = 1; e.preventDefault(); } else if (!e.repeat && (e.key === '+' || e.key === '=')) Mapa.passoZ(1); else if (!e.repeat && (e.key === '-' || e.key === '_')) Mapa.passoZ(-1); else if (e.key === 'Enter' && Mapa.sel && !(document.activeElement && Mapa.el.contains(document.activeElement))) Mapa.vai(); });
  addEventListener('keyup', e => { if (T[e.code]) delete Mapa.tc[T[e.code]]; }); addEventListener('blur', () => { Mapa.tc = {}; });
}
// as cinco paisagens da trilha chegam antes, com calma, depois que o jogo abriu
addEventListener('load', () => setTimeout(() => { for (let i = 1; i < 6; i++) new Image().src = `icones/mata${i}.png`; }, 9000));
