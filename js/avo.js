'use strict';
// ============================================================
// avo.js — a história do começo: o sítio do vô, o sabiá e o dia de abrir as asas.
// Cada passo é uma função em sequência; o cenário se arruma pelo número do passo, então dá para parar no meio e voltar depois.
// Avo.on: 'jogo' = começo de verdade (guardado à parte até a fazenda existir) · 'mem' = lembrança, para quem já tem fazenda
// ============================================================
// o vô não entra nas listas de gente da rede: por isso fica fora da enumeração
{ const l = { skin: 1, hair: 6, hc: 8, barba: 3, corpo: 3, alt: 1, f: { om: 1.05, ci: 1.24, ba: 0.055, qu: 1.1, br: 1.1, pn: 1.02, pt: 0.05, ro: 1, na: 1.35, so: 2.1, ve: 1, ol: 0.94, pa: 0.84, mo: 0.9 } }, w = { ex: ['arregaca'], top: 'macacao', bottom: 'jeans', shoes: 'botina', cor: { top: 0 } }, b = { h: 'sitiodoquim', nm: VONOME, bio: 'Avô. Dono de um sítio e de uma opinião', f: 12 }; for (const [k, hat] of [['vo', 'boiadeiro'], ['vos', 'nada']]) Object.defineProperty(GENTE, k, { value: Object.assign({ l, w: Object.assign({ hat }, w) }, b), enumerable: false }); }
{ const T = (n, f) => { const g = new Geo(); f(g); _toolG[n] = g.build(); };
  T('bengala', g => { g.b(0.05, 0.56, 0.05, 0, -0.76, 0.08, [PAL.woodD, PAL.wood], { r: 0 }); g.b(0.05, 0.05, 0.18, 0, -0.22, 0.04, PAL.woodD, { r: 0 }); });
  T('martelo', g => { g.push(0, -0.3, 0.05, 0, 1, 1.1); g.b(0.05, 0.5, 0.05, 0, -0.06, 0, PAL.woodL, { r: 0 }); g.b(0.11, 0.13, 0.32, 0, 0.42, 0, 0x5b6270, { r: 0.01 }); g.pop(); });
  T('pincel', g => { g.push(0, -0.3, 0.05, 0, 1, 1); g.b(0.045, 0.5, 0.045, 0, -0.05, 0, PAL.woodL, { r: 0 }); g.b(0.26, 0.05, 0.07, 0, 0.45, 0, 0x5b6270, { r: 0 }); g.b(0.26, 0.16, 0.08, 0, 0.5, 0, 0xffffff, { r: 0.01 }); g.pop(); }); }

// ---------- o sabiá: anda no chão, fica no ninho, pousa na cabeça e voa ----------
const Sab = {
  novo(pai) { const g = new THREE.Group(), T = (n, x, y, z, sx) => { const m = mesh(geo(n), MAT.std); m.position.set(x, y, z); if (sx) m.scale.x = sx; g.add(m); return m; }, s = { g, m: T('sabia', 0, 0, 0), aR: T('sabiaa', 0.1, 0.32, 0), aL: T('sabiaa', -0.1, 0.32, 0, -1), fR: T('sabiaf', 0.13, 0.26, -0.03), fL: T('sabiaf', -0.13, 0.26, -0.03), t: 0, ph: 0, ox: 0, modo: '', x: 0, y: 0, z: 0, ry: 0 }; pai.add(g); return s; },
  // altura do topo da cabeça de quem joga, com chapéu e tudo
  topo() { const h = P.body.he; if (h.geometry !== this.hg) { this.hg = h.geometry; h.geometry.computeBoundingBox(); this.ht = h.geometry.boundingBox.max.y; } return (0.8 + this.ht * 1.16) * P.body.g.scale.y + P.body.body.position.y * 1.3; },
  // quem = de quem é o relógio (Avo ou Volta); L = pontos do voo, ou uma função com o lugar do pouso
  voa(quem, b, L, s, o) {
    const alvo = typeof L === 'function' ? L : null, V = p => new THREE.Vector3(...p), c = alvo ? null : new THREE.CatmullRomCurve3(L.map(V)), q = new THREE.Vector3(), k = new THREE.Vector3(), de = [b.x, b.y, b.z]; let t = 0, a = 0; b.modo = 'voa'; Snd.play('asas');
    return quem.faz(dt => { t = Math.min(1, t + dt / s); const u = o && o.reto ? t : smooth(0, 1, t); if (alvo) { const p = alvo(); q.set(lerp(de[0], p[0], u), lerp(de[1], p[1], u) + Math.sin(u * Math.PI) * 0.8, lerp(de[2], p[2], u)); k.set(p[0] - de[0], 0, p[2] - de[2]); } else { c.getPointAt(u, q); c.getTangentAt(u, k); } b.x = q.x; b.y = q.y; b.z = q.z; b.ry += angTo(b.ry, Math.atan2(k.x, k.z)) * Math.min(1, dt * 9); if ((a -= dt) <= 0) { a = 0.55; if (s > 2) Snd.play('asas'); } return t >= 1; });
  },
  passo(s, dt) {
    s.t += dt; const voa = s.modo === 'voa', fe = s.modo === 'chao'; for (const k of ['aL', 'aR']) s[k].visible = voa || (fe && k === 'aR') || s.bate > 0; s.fL.visible = !voa && !(s.bate > 0); s.fR.visible = s.fL.visible && !fe; if (voa || s.bate > 0) { s.bate = Math.max(0, (s.bate || 0) - dt); const a = Math.sin(s.t * 24) * 0.85; s.aR.rotation.z = a; s.aL.rotation.z = -a; } else if (fe) s.aR.rotation.z = -0.62 + Math.sin(s.t * 3) * 0.06;
    if (s.modo === 'cabeca') { const b = P.body; s.x = b.g.position.x + s.ox; s.z = b.g.position.z - 0.02; s.y = b.g.position.y + this.topo() - 0.05; s.ry = b.g.rotation.y; } let y = s.y, rx = 0; if (!voa && s.modo) { if ((s.ph -= dt) <= 0) { s.ph = 1 + Math.random() * 2.2; s.ac = Math.random(); if (s.modo === 'ninho' && s.ac > 0.7) Snd.play('sabia'); s.gy = s.modo === 'cabeca' || s.modo === 'chao2' ? 0 : (Math.random() - 0.5) * 1.6; } if (s.ac < 0.3 && s.ph > 0.6) y += Math.abs(Math.sin(s.ph * 9)) * 0.07; else if (s.ac < 0.6) rx = Math.max(0, Math.sin(s.ph * 7)) * 0.45; }
    s.g.scale.setScalar(s.esc || 1.25); s.g.position.set(s.x, y, s.z); s.g.rotation.set(voa ? -0.1 : rx, s.ry + (voa ? 0 : s.gy || 0), 0, 'YXZ');
  },
};

const AV_KEY = 'vale-avo', AVN = ['', 'O mato alto', 'O chão apareceu', 'Tudo de pé', 'A roça voltou', 'O sítio renasceu'];
const Avo = {
  on: '', d: null, i: 0, nv: 1, h: 8, chuva: 0, livre: false, vez: 0, L: [], ob: null, dl: null, fc: null, ag: null, senta: null, some: 0, el: null, gal: [], sab: null, vo: null, bus: null, mk: null, molha: 0,
  // ---------- tempo: tudo que espera passa por aqui e some junto quando a cena acaba ----------
  faz(f) { return new Promise(r => this.L.push({ f, r })); },
  espera(s) { return this.faz(dt => (s -= dt) <= 0); },
  hora(h, s) { const q = this.ht = (this.ht || 0) + 1; if (!s) { this.h = h; return Promise.resolve(); } const a = this.h; let t = 0; return this.faz(dt => { if (q !== this.ht) return true; t = Math.min(1, t + dt / s); this.h = lerp(a, h, smooth(0, 1, t)); return t >= 1; }); },
  seco(v, s) { const a = SitioVo.uSeco.value; let t = 0; return this.faz(dt => { t = Math.min(1, t + dt / (s || 1.2)); SitioVo.uSeco.value = lerp(a, v, t); return t >= 1; }); },
  tx(t) { return t.replace(/\{S\}/g, (this.d && this.d.sab) || 'O sabiá'); },
  // ---------- abrir e fechar ----------
  salvo() { const o = readLocal(AV_KEY); return o && o.look && o.wear ? o : null; },
  guarda() { if (this.on !== 'jogo') return; try { localStorage.setItem(AV_KEY, JSON.stringify({ i: this.i, sab: this.d.sab, e: this.d.e, look: S.look, wear: S.wear })); } catch (e) { } },
  esquece() { try { localStorage.removeItem(AV_KEY); } catch (e) { } },
  abre(modo, d) {
    if (Dentro.on) Dentro.larga(); stopAll(); this.monta(); this.on = modo; this.d = Object.assign({ i: 0, sab: '', e: {} }, d); this.volta = { ry: P.ry, molha: U.molha.value, vento: U.wind.value, est: U.est.value.clone() }; this.vez++; this.L = []; this.ob = this.dl = this.fc = this.ag = this.senta = null; this.livre = false; this.chuva = 0; Dentro.volta = [P.x, P.z]; Dentro.on = 'vo'; Dentro.def = Dentro.LUG.vo; Dentro.refaz(); brilho(World.faz || []); PX.who = P; const s = $('stage'); s.classList.add('vovo'); s.classList.toggle('vomem', modo === 'mem'); HUD.ak = undefined; mode = 'play'; noteQ.length = 0; hideNote(); this.el.p.className = 'avp on ja'; this.el.p.innerHTML = ''; this.pilula(); this.aquece(); this.roda(clamp(this.d.i | 0, 0, this.PASSOS.length - 1));
  },
  async roda(i) { for (; i < this.PASSOS.length; i++) { this.i = i; this.arruma(i); this.guarda(); this.barra(); await this.PASSOS[i].call(this); } },
  limpa() { // Dentro.larga chama: tudo volta a ser como era
    if (!this.on) return; const v = this.volta; this.on = ''; this.vez++; this.L = []; this.ob = this.dl = this.ag = this.senta = this.sab = this.vo = this.bus = null; this.gal = []; this.fc = null; this.chuva = 0; SitioVo.desmonta(); U.molha.value = v.molha; U.wind.value = v.vento; U.est.value.copy(v.est); P.body.keep = 0; P.body.hold(''); P.body.sit = false; P.body.g.visible = true; P.body.g.position.y = 0; if (this.mk) this.mk.visible = false; HUD.arrow(null); $('stage').classList.remove('vovo', 'vomem', 'votr'); const e = this.el; for (const k of ['f', 'p', 'r', 'l', 't', 'j']) e[k].classList.remove('on', 'ja'); setTimeout(() => brilho(World.faz || []), 0);
  },
  // ---------- tela ----------
  monta() {
    if (this.el) return; const w = document.createElement('div'); w.id = 'avo'; w.innerHTML = `<i class="avr"></i><div class="avt"></div><div class="avh"><div class="avn"><b></b><div><span></span><i>${'<u></u>'.repeat(5)}</i></div></div><div class="avj"></div><button class="avx" type="button"></button></div><div class="avl"></div><div class="avf"><i class="avi"></i><div class="avc"><b></b><p></p><div class="ave"></div></div><em>${svg('dir')}</em></div><div class="avp"></div>`; $('stage').insertBefore(w, $('sheet')); const q = c => w.querySelector(c); this.el = { w, r: q('.avr'), t: q('.avt'), n: q('.avn'), j: q('.avj'), x: q('.avx'), l: q('.avl'), f: q('.avf'), p: q('.avp') };
    const vai = e => { this.dz = this.pronta(); e.preventDefault(); Snd.init(); this.segue(); }; this.el.t.addEventListener('pointerdown', vai); this.el.f.addEventListener('pointerdown', e => { const b = e.target.closest('[data-i]'); if (b) { this.dz = this.pronta(); return; } vai(e); }); this.el.f.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b && (this.dz || !e.detail)) { Snd.init(); this.segue(+b.dataset.i); } }); this.el.x.addEventListener('click', () => { Snd.init(); this.pula(); });
  },
  barra() { const e = this.el.n; e.querySelector('b').textContent = this.nv; e.querySelector('span').textContent = AVN[this.nv]; e.querySelectorAll('u').forEach((u, i) => u.className = i < this.nv ? 'on' : ''); this.el.x.innerHTML = this.on === 'mem' ? svg('x') + '<span>Voltar</span>' : '<span>Pular</span>' + svg('dir'); },
  pilula() { const o = this.ob, e = this.el.j; e.classList.remove('feito'); e.classList.toggle('on', !!o); if (o) e.innerHTML = `${svg(o.ic)}<span>${esc(this.tx(o.t))}</span>${o.n > 1 ? `<b>${o.c}/${o.n}</b>` : ''}`; },
  pula() { // sair da história no meio
    if (mode !== 'play' || this.fim) return; const m = this.on === 'mem'; Snd.play('ui'); sheet(m ? `<div class="avs">${img('m:sabia')}<h2>Voltar para a fazenda?</h2><p>A lembrança continua guardada na carta do ${esc(VONOME)}.</p><div class="two"><button class="btn" data-s="x">Ficar mais</button><button class="btn go" data-s="ir">Voltar</button></div></div>` : `<div class="avs">${img('m:sabia')}<h2>Ir direto para o vale?</h2><p>O ${esc(VONOME)} guarda esta história em uma carta. Você pode jogar este começo quando quiser.</p><div class="two"><button class="btn" data-s="ir">Ir para o vale</button><button class="btn go" data-s="x">Ficar no sítio</button></div></div>`, { f: k => { closeSheet(); if (k === 'ir') this.acaba(0); } });
  },
  // fim: f = 1 chegou até o fim, 0 pulou
  async acaba(f) {
    if (this.fim) return; this.fim = 1; const m = this.on, d = this.d, v = ++this.vez; this.L = []; this.dl = this.ob = null; this.livre = false; this.el.f.classList.remove('on'); this.pilula(); if (!this.el.p.classList.contains('on')) { this.el.p.innerHTML = ''; this.el.p.className = 'avp on'; await this.espera(0.9); } this.fim = 0; if (v !== this.vez) return; if (f || !S.vo) S.vo = Object.assign(S.vo || {}, { f: f || (S.vo && S.vo.f) || 0, sab: d.sab || (S.vo && S.vo.sab) || 'Pitanga', e: Object.assign({}, S.vo && S.vo.e, d.e) }); Dentro.larga(); stepCam(0, true); if (m === 'jogo') { chegaAoVale(f); return; } this.el.p.className = 'avp on'; setTimeout(() => this.el.p.classList.remove('on'), 80); saveLocal(); saveCloud(true); if (f) toast('A lembrança fica guardada na carta do ' + VONOME + '.');
  },
  trava() { this.livre = false; $('stage').classList.add('votr'); }, solta() { this.livre = true; $('stage').classList.remove('votr'); },
  // ---------- conversa: escreve aos poucos; toque, Enter ou espaço para seguir ----------
  fala(q, t, op) {
    this.trava(); stopAll(); t = this.tx(t); const e = this.el, w = q === 'vo' ? (this.chapeu ? 'vo' : 'vos') : q; e.f.className = 'avf on' + (q ? '' : ' narra'); e.t.classList.add('on'); this.hum = q === 'vo' ? Rosto.doVo(t) : Rosto.humor(t); this.retrato(q === 'sab' ? icon('m:sabia') : q ? icon('f:' + w + ':' + this.hum) : ''); e.f.querySelector('.avc b').textContent = q === 'vo' ? VONOME : q === 'sab' ? this.tx('{S}') : ''; e.f.querySelector('.ave').innerHTML = (op || []).map((o, i) => `<button class="btn ${i ? '' : 'go'}" data-i="${i}" type="button">${esc(this.tx(o))}</button>`).join('');
    if (q === 'vo' && this.vo) { const v = this.vo; v.p.fala(Math.min(3, t.length * 0.03)); v.p.sente(this.hum, 6); if (!this.fcm) { const x = P.x - Dentro.X; this.fc = Math.hypot(x - v.x, P.z - v.z) < 7 ? { x: (x + v.x) / 2, z: (P.z + v.z) / 2, k: 0.6 } : { x: v.x, z: v.z, k: 0.6 }; } if (!v.sit && !this.senta) v.olha = 1; if (!this.senta) { P.olha = 1; this.lado(); } Snd.play('fala'); }
    return new Promise(r => { this.dl = { t, n: 0, op, r, s: 0, i: 0, vo: q === 'vo' }; this.escreve(); });
  },
  // o retrato troca de expressão sem sumir: a mesma figura fica no lugar e só o desenho muda
  retrato(src) { const c = this.el.f.querySelector('.avi'); let e = c.querySelector('img'); if (!src) { c.innerHTML = ''; return; } if (!e) { e = document.createElement('img'); e.alt = ''; c.appendChild(e); } if (e.src !== src) e.src = src; },
  // as expressões do vô são desenhadas durante a viagem de ônibus, uma de cada vez, para a primeira fala não engasgar
  aquece() { const L = ['vos', 'vo'].flatMap(w => ['', 'feliz', 'surpresa', 'triste', 'pensa'].map(h => 'f:' + w + ':' + h)), v = this.vez, go = () => { if (!this.on || v !== this.vez || !L.length) return; if (!this.dl) icon(L.shift()); setTimeout(go, 140); }; setTimeout(go, 700); },
  lado() { // quem está bem na frente do vô dá um passo para o lado: os dois aparecem na conversa
    const v = this.vo, x = P.x - Dentro.X; if (Math.abs(x - v.x) > 0.95 || Math.abs(P.z - v.z) > 1.9) return; const s = [x >= v.x ? 1 : -1, x >= v.x ? -1 : 1].find(k => !blocked(v.x + k * 1.2 + Dentro.X, Math.max(P.z, v.z + 0.15), 0.25)); if (!s) return; const tx = v.x + s * 1.2; let k = 0; P.path = null; P.anda = 1; this.faz(dt => { k += dt; const d = tx - (P.x - Dentro.X), q = 2.6 * dt; if (Math.abs(d) <= q || k > 1.2) { P.anda = 0; return true; } P.x += Math.sign(d) * q; P.ry = Math.sign(d) * Math.PI / 2; return false; });
  },
  escreve() { const d = this.dl, n = Math.floor(d.n), p = this.el.f.querySelector('p'), k = n >= d.t.length; if (d.vo && !k && n && performance.now() - (d.vz || 0) > 82 && /[\wà-ú]/i.test(d.t[n - 1])) { d.vz = performance.now(); Som.fala('vo', d.t.charCodeAt(n - 1), this.hum); } p.innerHTML = esc(d.t.slice(0, n)) + (k ? '' : `<s>${esc(d.t.slice(n))}</s>`); if (k !== this.el.f.classList.contains('ok') || !d.n) { this.el.f.classList.toggle('ok', k); this.fb = this.el.f.offsetHeight / Math.max(1, $('stage').clientHeight); } },
  // as respostas já estavam na tela quando o dedo encostou? Sem isso, o toque que adianta a fala escolhia a resposta que nascia embaixo dele
  pronta() { const d = this.dl; return !!(d && d.op && d.n >= d.t.length); },
  segue(i) { const d = this.dl; if (!d || mode !== 'play') return; if (d.n < d.t.length) { d.n = d.t.length; d.s = 0; this.escreve(); return; } if (d.s < 0.12 || (d.op && i === undefined)) return; this.dl = null; this.some = 3; Snd.play('ui'); buzz(5); d.r(i || 0); },
  async conversa(...L) { let r = 0; for (const [q, t, op] of L) r = await this.fala(q, t, op); return r; },
  // tela escura com um título; f troca o cenário por baixo
  escuro(f, html, s, o) { return Tarja.cartao.call(this, f, html ? this.tx(html) : '', s, o); },
  capitulo(n, t, f) { Snd.play('meta'); return this.escuro(f, `<small>Capítulo ${n}</small><b>${t}</b>`, 2.6); },
  // mais uma parte do sítio cuidada: a tela escurece, mostra o nível e continua escura até a cena seguinte
  async nivel(n) { this.nv = n; await this.espera(0.3); await this.escuro(null, `<small>Nível ${n}</small><b>${AVN[n]}</b><i class="avq">${[1, 2, 3, 4, 5].map(i => `<u class="${i < n ? 'on' : i === n ? 'on ag' : ''}"></u>`).join('')}</i>`, 2.4, { fica: 1 }); this.barra(); },
  balao(t) { const v = this.vo; if (v) say(() => this.vo === v && this.on ? [v.x + Dentro.X, v.z] : null, this.tx(t)); },
  // ---------- tarefas: pontos no chão, um botão só, e quem joga segue para o próximo sozinho ----------
  tarefa(t, ic, pts, o) { return new Promise(r => { o = o || {}; this.fc = null; this.ob = Object.assign({ t, ic, c: 0, n: pts.length, r, pts }, o); Dentro.pts = pts.map(p => Object.assign(p, { hx: p.hx || 0.3, hz: p.hz || 0.3, ic: p.ic || ic, f: () => this.age(p) })); if (o.tool !== undefined) { P.body.keep = o.tool ? 1 : 0; P.body.hold(o.tool); } this.pilula(); this.solta(); }); },
  vaAte(t, ic, x, z, o) { return this.tarefa(t, ic, [Object.assign({ x, z, t: 'Ver' }, o)], o && o.tool !== undefined ? { tool: o.tool } : {}); },
  age(p) { if (this.ag || !this.ob || !Dentro.pts.includes(p)) return; stopAll(); P.ry = Math.atan2((p.ox === undefined ? p.x : p.ox) + Dentro.X - P.x, (p.oz === undefined ? p.z : p.oz) - P.z); this.ag = { p, a: p.a || { n: 0 }, k: 0, t: 0 }; },
  passoAge(dt) {
    const g = this.ag; if (g && g.ef && (g.h -= dt) <= 0) { g.ef(); g.ef = 0; } if (!g || (g.t -= dt) > 0) return; const a = g.a, p = g.p; if (g.k < a.n) { g.k++; g.t = a.d; P.body.do(a.k, a.tool || '', a.d); g.h = a.d * 0.36; g.ef = () => { if (a.som) Snd.play(a.som); if (a.cor) spark((p.ox === undefined ? p.x : p.ox) + Dentro.X, a.y || 0.3, (p.oz === undefined ? p.z : p.oz) + (p.dz || 0), a.cor, 7, { s: 1.6, up: 2.6, r: 0.08, l: 0.6, w: 0.7 }); if (p.bate) p.bate(g.k); buzz(6); }; return; }
    this.ag = null; this.conta(p);
  },
  conta(p) { // um ponto feito
    const o = this.ob; if (!o || !Dentro.pts.includes(p)) return; Dentro.pts.splice(Dentro.pts.indexOf(p), 1); if (p.fim) p.fim(); o.c++; this.pilula(); const j = this.el.j; j.classList.remove('bate'); void j.offsetWidth; j.classList.add('bate'); if (o.cada) o.cada(o.c); if (o.c >= o.n) { this.ob = null; this.trava(); stopAll(); if (o.tool) { P.body.keep = 0; if (P.body.act <= 0) P.body.hold(''); } Tarja.feito(j); clearTimeout(this.pf); this.pf = setTimeout(() => this.pilula(), 1300); o.r(); return; }
    if (inp.m > 0.14 || o.solto) return; let b = null, bd = 7.5; for (const q of Dentro.pts) { if (q.on && !q.on()) continue; const d = Math.hypot(q.x + Dentro.X - P.x, (q.z - P.z) * 1.15); if (d < bd) { bd = d; b = q; } } if (b) Dentro.vai(b);
  },
  // ---------- gente e bichos ----------
  voPoe(x, z, ry, o) { o = o || {}; const g = GENTE[this.chapeu ? 'vo' : 'vos']; if (!this.vo) { const p = new Person(g.l, vestido(g.w)); p.vivo = 1; this.vo = { p }; SitioVo.g.add(p.g); } const v = this.vo; if (v.ch !== this.chapeu) { v.ch = this.chapeu; v.p.dress(g.l, vestido(g.w)); } Object.assign(v, { x, z, ry, sit: o.sit || 0, v: 0, olha: 0, y: o.y || 0 }); v.p.sit = !!o.sit; v.p.ry = ry; v.p.keep = o.tool ? 1 : 0; v.p.hold(o.tool || ''); v.p.g.visible = !o.fora; if (this.cadeira) this.cadeira.visible = true; return v; },
  // quem joga anda sozinho até um ponto, dentro de uma cena
  vai(x, z, ry) { stopAll(); const c = Dentro.caminho(P.x, P.z, x + Dentro.X, z, 0.12); let t = 0; P.olha = 0; P.path = c && c.length ? c : null; return this.faz(dt => { t += dt; if (P.path && t < 5) return false; P.path = null; if (ry !== undefined) P.ry = ry; return true; }); },
  voVai(x, z, ry, reto) { const v = this.vo, c = reto ? [[x + Dentro.X, z]] : Dentro.caminho(v.x + Dentro.X, v.z, x + Dentro.X, z, 0.3) || []; let j = 0; v.olha = 0; return this.faz(dt => { const q = c[j]; if (!q) { v.v = 0; if (ry !== undefined) v.ry = ry; return true; } const dx = q[0] - Dentro.X - v.x, dz = q[1] - v.z, d = Math.hypot(dx, dz), s = 2.5 * dt; v.v = 0.55; if (d <= s) { v.x += dx; v.z += dz; j++; } else { v.x += dx / d * s; v.z += dz / d * s; v.ry = Math.atan2(dx, dz); } return false; }); },
  sabPoe(modo, x, y, z, ry) { const s = this.sab || (this.sab = Sab.novo(SitioVo.g)); s.ox = -Dentro.X; Object.assign(s, { modo, x: x || 0, y: y || 0, z: z || 0, ry: ry || 0 }); s.g.visible = !!modo; return s; },
  sabVoa(L, s, o) { return Sab.voa(this, this.sab, L, s, o); }, topo: () => Sab.topo(),
  galinhas(modo) { // 'soltas' longe do galinheiro · 'casa' ciscando na frente dele
    const L = modo === 'soltas' ? [[6.2, 14.6], [24.2, 14.2], [23.2, 5.6]] : [[26.2, 6.4], [27.6, 7], [28.8, 6.3]]; if (!this.gal.length) this.gal = L.map((_, i) => { const m = mesh(geo('galinha'), MAT.std); m.scale.setScalar([1.1, 1.1, 1.28][i]); SitioVo.g.add(m); return { m, i }; }); this.gal.forEach((g, i) => Object.assign(g, { x: L[i][0], z: L[i][1], bx: L[i][0], bz: L[i][1], ry: i * 2, st: modo, t: i, tx: L[i][0], tz: L[i][1], pose: 0 })); return this.gal;
  },
  passoBichos(dt) {
    let fila = 0; for (const g of this.gal) {
      g.t -= dt; let alvo = null, vel = 1; if (g.st === 'segue') { const a = fila++; const l = this.rastro[Math.min(this.rastro.length - 1, 5 + a * 5)]; if (l && Math.hypot(l[0] - g.x, l[1] - g.z) > 0.35) { alvo = l; vel = 4.2; } } else if (Math.hypot(g.tx - g.x, g.tz - g.z) > 0.12) { alvo = [g.tx, g.tz]; vel = g.st === 'corre' ? 3.4 : 1; } else { if (g.st === 'corre') g.st = 'casa'; if (g.t <= 0) { g.t = 1.4 + Math.random() * 2.6; g.pose = Math.random() < 0.6 ? 3 : 0; if (Math.random() < 0.55) { g.pose = 0; const r = g.st === 'soltas' ? 0.7 : 1.3; g.tx = g.bx + (Math.random() - 0.5) * r * 2; g.tz = g.bz + (Math.random() - 0.5) * r; } } }
      if (alvo) { const dx = alvo[0] - g.x, dz = alvo[1] - g.z, d = Math.hypot(dx, dz), s = Math.min(d, vel * dt); g.x += dx / d * s; g.z += dz / d * s; g.ry += angTo(g.ry, Math.atan2(dx, dz)) * Math.min(1, dt * 10); g.an = (g.an || 0) + dt * (4 + vel * 3); g.m.geometry = poseGeo('galinha', 'a' + (Math.floor(g.an * 2) & 7)); } else g.m.geometry = geo('galinha'); g.m.position.set(g.x, g.pulo > 0 ? Math.abs(Math.sin((g.pulo -= dt) * 12)) * 0.18 : 0, g.z); g.m.rotation.set(!alvo && g.pose ? Math.max(0, Math.sin(U.time.value * 9 + g.i * 2)) * 0.6 : 0, g.ry, 0, 'YXZ');
    }
    if (this.sab) Sab.passo(this.sab, dt);
  },
  onibus(a, b, s, f) { if (!this.bus) { this.bus = mesh(geo('onibus'), MAT.std); this.bus.scale.setScalar(1.34); SitioVo.g.add(this.bus); } const m = this.bus; let t = 0; m.visible = true; return this.faz(dt => { t = Math.min(1, t + dt / s); const u = f === 'para' ? 1 - (1 - t) * (1 - t) : f === 'sai' ? t * t : t, x = lerp(a, b, u), v = Math.abs(x - m.position.x) / Math.max(dt, 0.001); m.position.set(x, Math.abs(Math.sin(t * s * 9)) * 0.03, VOLUG.estrada); if (v > 1 && Math.random() < dt * 26) spark(x + Dentro.X - 2.3, 0.15, VOLUG.estrada + 0.5, [0xd8b98a, 0xc9a67a], 1, { s: 0.7, up: 0.9, r: 0.2, grow: 2.2, l: 1.1, g: 0.2 }); return t >= 1; }); },
  // ---------- a cada quadro ----------
  passo(dt) {
    if (mode !== 'play') { P.body.anim(dt, 0); return; } for (const q of [...this.L]) { if (!this.on) return; if (this.L.includes(q) && q.f(dt)) { const i = this.L.indexOf(q); if (i >= 0) this.L.splice(i, 1); q.r(); } } if (!this.on) return;
    if (!this.livre) { inp.m = 0; inp.act = false; } if (this.ag) inp.m = 0; if (this.senta) { const s = this.senta, b = P.body; b.sit = true; b.g.position.set(s.x + Dentro.X, s.y, s.z); b.gira(dt, s.ry); b.anim(dt, 0); P.x = s.x + Dentro.X; P.z = s.z; P.ry = s.ry; } else { P.body.sit = false; if (P.olha && this.vo && !P.path && !P.anda) { P.ry += angTo(P.ry, Math.atan2(this.vo.x + Dentro.X - P.x, this.vo.z - P.z)) * Math.min(1, dt * 9); if (this.livre) P.olha = 0; } stepPlayer(dt); if (P.anda) P.body.anim(dt, 0.5); } this.passoAge(dt);
    const px = P.x - Dentro.X; if (!this.rastro || Math.hypot(this.rastro[0][0] - px, this.rastro[0][1] - P.z) > 0.18) { this.rastro = this.rastro || []; this.rastro.unshift([px, P.z]); if (this.rastro.length > 40) this.rastro.pop(); }
    const v = this.vo; if (v) { const p = v.p; if (v.olha && !v.v && !v.sit) v.ry = Math.atan2(px - v.x, P.z - v.z); p.g.position.set(v.x, v.y, v.z); p.gira(dt, v.ry); const f = this.dl && this.dl.vo && this.dl.n < this.dl.t.length; p.tip = -0.24 + (f ? Math.sin(U.time.value * 13) * 0.07 : 0); p.anim(dt, v.v); if (v.sit && this.cadeira && !v.banco) { const q = Math.sin(U.time.value * 1.5) * 0.07; this.cadeira.rotation.x = q; p.body.rotation.x = q; } }
    this.passoBichos(dt); SitioVo.passo(dt); if (Talk.who) stepTalk(dt); const d = this.dl; if (d) { if (d.n < d.t.length) { d.n = Math.min(d.t.length, d.n + dt * 46); this.escreve(); } else d.s += dt; } else if (this.some > 0 && --this.some === 0) { this.el.f.classList.remove('on'); this.el.t.classList.remove('on'); if (this.fc && !this.fcm) this.fc = null; }
    U.est.value.set(0.5, 0, 0, 0); this.seta(); if (this.petala && Math.random() < dt * 5) { const [x, z] = VOLUG.ipe; spark(x + Dentro.X + (Math.random() - 0.5) * 2, 2.6, z, [0xffe25a, 0xf0a81e], 1, { s: 0.5, up: 0.1, g: 0.7, r: 0.07, l: 2.4, w: 0.6 }); }
  },
  seta() { // a seta fica em cima do ponto mais perto que falta
    if (!this.mk) { this.mk = novaSeta(); scene.add(this.mk); } let b = null, bd = 1e9; if (this.livre && !this.ag && this.ob && mode === 'play') for (const p of Dentro.pts) { if (p.on && !p.on()) continue; const d = Math.hypot(p.x + Dentro.X - P.x, p.z - P.z); if (d < bd) { bd = d; b = p; } } const v = b && bd > 1.5 && !P.path; this.mk.visible = !!(b && bd > 1.5); if (this.mk.visible) { PX.snap(this.mk.position.set((b.ox === undefined ? b.x : b.ox) + Dentro.X + 0.5 / PX.ppu, b.mk || 1.9, b.oz === undefined ? b.z : b.oz)); this.mk.position.y += Math.round(Math.sin(simT * 5) * 2) / PX.ppu / PX.cos; } HUD.arrow(v ? [b.x + Dentro.X, b.z] : null);
  },
  cam(dt, snap) { const f = this.fc, m = PX.wide() / 2, k = snap ? 1 : 1 - Math.exp(-dt * (f && f.v || 4.2)); PX.zoom(f ? f.k : 0.84, dt, snap); const x = clamp(f ? f.x : P.x - Dentro.X, Math.min(m - 5, 17), Math.max(34 + 5 - m, 17)) + Dentro.X, z = clamp((f ? f.z : P.z) + (this.dl ? gHalf() * clamp(this.fb || 0.3, 0.2, 0.6) - 0.7 : 0), 3, 20), y = f && f.y || 0; lookX = lookZ = 0; Rumo.vai(x, z, f && f.v || 4.2, dt, snap); camLift += (y - camLift) * k; PX.look(camX, camLift, camZ); },
  raio() { const r = this.el.r; r.classList.remove('on'); void r.offsetWidth; r.classList.add('on'); Snd.play('trovao'); },
};
// teclado: a história fica com as teclas antes do resto do jogo
addEventListener('keydown', e => {
  if (!Avo.on || mode !== 'play' || e.target.tagName === 'INPUT') return; const c = e.code, para = () => { e.preventDefault(); e.stopImmediatePropagation(); }; if (c === 'Escape') { para(); if (!e.repeat) Avo.pula(); return; } const d = Avo.dl;
  if (d) { if (c === 'Enter' || c === 'Space' || c === 'KeyE') { para(); if (!e.repeat) { Snd.init(); if (d.op && d.n >= d.t.length) Avo.segue(d.i); else Avo.segue(); } } else if (d.op && /^Arrow|^Key[WASD]$|^Tab$/.test(c)) { para(); const B = Avo.el.f.querySelectorAll('[data-i]'); d.i = (d.i + (/Left|Up|KeyA|KeyW/.test(c) ? B.length - 1 : 1)) % B.length; B.forEach((b, i) => b.classList.toggle('go', i === d.i)); } else if (/^Digit[1-3]$/.test(c) && d.op && d.n >= d.t.length && +c[5] <= d.op.length) { para(); Avo.segue(+c[5] - 1); } else if (!e.metaKey && !e.ctrlKey) para(); return; }
  if (['KeyP', 'Tab', 'KeyF', 'KeyM', 'KeyC', 'KeyQ', 'KeyB'].includes(c)) para(); else if (c === 'Enter') { para(); if (!e.repeat && Avo.livre && Ctx.k) doAction(true); }
}, true);
Dentro.LUG.vo = { ceu: 1, monta: D => SitioVo.monta(D), sai: () => Avo.limpa(), livre: () => null, trava: () => !Avo.livre || !!Avo.ag };
