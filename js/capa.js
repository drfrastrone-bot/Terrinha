'use strict';
// ============================================================
// capa.js — 3.26: o menu inicial. A placa em cima, os botões iguais em coluna no meio, a fazenda passando devagar atrás
// e quem joga em cima de um torrão de terra, ao lado. Os botões e as janelas continuam em porta.js.
// Nada novo no salvamento.
// ============================================================
// a frase amarela ao lado da placa. Curta, alegre e sem gíria forçada
const FRASES = ['Com cheiro de café!', 'Pode pisar na grama!', 'Regue com carinho!', 'Tem bolo no forno!', 'O galo não atrasa!', 'Pão quentinho!', 'Sombra e água fresca!', 'Tem peixe no rio!', 'Hoje tem prosa!', 'Feito no Brasil!', 'Plante, colha, repita!', 'Queijo feito à mão!', 'Sem trânsito nenhum!', 'Devagar também chega!', 'Traga quem você gosta!', 'Dá para jogar na TV!', 'Agora com prefeito!', 'Cuidado: dá saudade!', 'Café coado na hora!', 'A vaca mandou um oi!', 'Terra boa, vida boa!', 'Feito pixel por pixel!'];
const Capa = {
  t: 0, L: 0, fr: '', cl: null, K: {}, ck: '', w: null, prox: 0, i: 0, t0: 0,
  // ---------- a câmera ----------
  // um passeio sem pressa pela fazenda: casa, celeiro, roças, a beira da estrada e o lago
  P: [[-9, -5.5], [4, -4.5], [15, 0.5], [6, 8.5], [-8, 9.5], [-15, 19.5], [-27, 16.5], [-29.5, 4], [-22, -4.5]],
  ponto(u) { const P = this.P, n = P.length, i = Math.floor(u) % n, f = u % 1, q = k => P[(i + k + n) % n], [a, b, c, d] = [q(-1), q(0), q(1), q(2)], m = e => 0.5 * (2 * b[e] + (c[e] - a[e]) * f + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * f * f + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * f * f * f); return [m(0), m(1)]; },
  passeia(dt) {
    if (!matchMedia('(prefers-reduced-motion:reduce)').matches) { const i = Math.floor(this.t) % this.P.length, a = this.P[i], b = this.P[(i + 1) % this.P.length]; this.t += dt * 0.85 / Math.max(4, dist(a[0], a[1], b[0], b[1])); } const [x, z] = this.ponto(this.t);
    camX = clamp(x, Terras.X0 + 2, WORLD.x1 - 3); camZ = clamp(z, Terras.Z0 + 4.5, WORLD.z1 - 2); camLift = 0; PX.zoom(1, dt); PX.look(camX, 0, camZ);
  },
  // ---------- a frase ----------
  frase() {
    const d = new Date(), m = d.getMonth(), n = d.getDate(), L = FRASES.filter(f => f !== this.fr); let f = ''; if (m === 11 && (n === 24 || n === 25)) f = 'Feliz Natal!'; else if ((m === 11 && n === 31) || (m === 0 && n === 1)) f = 'Feliz Ano-Novo!'; else if (m === 5 && n === 24) f = 'Viva São João!'; else if (!S.made && !Avo.salvo()) f = 'Que bom que você veio!';
    this.fr = f || L[Math.random() * L.length | 0]; $('t-fr').textContent = this.fr;
  },
  // ---------- quem joga ----------
  // Cada movimento é desenhado uma vez, quadro por quadro, e depois só repetido: o menu não pesa.
  // nome: [quadros, gesto, ferramenta, sentimento]
  M: { calma: [22, '', '', ''], oi: [15, 'aceno', '', 'feliz'], pulo: [12, 'pula', '', 'feliz'], palma: [14, 'palmas', '', 'feliz'], estica: [18, 'estica', '', ''], pensa: [18, 'pensa', '', ''] },
  quem() { return S.made ? { l: S.look, w: S.wear, cao: Dog.ha() } : { l: GENTE.vo.l, w: vestido(GENTE.vo.w), cao: 0 }; },
  chama(k) { if (this.cl !== 'calma' && k !== 'calma') { this.prox = 0; return; } this.vai(k); },
  vai(k) { this.cl = k; this.i = 0; const m = this.M[k], p = this.p, F = this.K[k] || (this.K[k] = []); if (F.length < m[0]) { F.length = 0; p.t = 0; p.act = 0; p.hold(''); p.sente(m[3], 9); if (m[1]) p.do(m[1], m[2], m[0] / 10 * 0.98); } },
  monta() { // só refaz quando a pessoa, a roupa, o cachorro ou o tamanho mudam
    const c = $('t-bo'), n = this.n; if (!S || !c || !n) return; const q = this.quem(); const ck = JSON.stringify([q.l, q.w, q.cao, n]); if (ck === this.ck) return; this.ck = ck; this.K = {}; c.width = c.height = n; if (!Thumb.r) thumbInit(); RETRATO.on = 1; try { if (!this.p) this.p = new Person(q.l, q.w); else this.p.dress(q.l, q.w); } finally { RETRATO.on = 0; } this.p.vivo = 1; this.p.tip = -0.04;
    this.g = new THREE.Group(); this.g.add(this.p.g); this.p.g.rotation.y = -0.42; this.p.g.position.set(q.cao ? 0.26 : 0, 0, 0); this.d = null; if (q.cao) { const d = this.d = mesh(geo('caramelo'), MAT.std), r = d.rabo = mesh(geo('rabo'), MAT.std); r.position.set(0, 0.42, -0.3); d.add(r); d.position.set(-0.62, 0, 0.35); d.rotation.y = -0.15; this.g.add(d); }
    this.vai('calma'); this.prox = 1.1;
  },
  foto(m, i) { // um quadro novo
    const T = Thumb, p = this.p, u = i / m[0]; p.anim(0.1, 0); if (this.d) { const f = m[3] ? 1 : 0.55; this.d.rabo.rotation.y = Math.sin(u * TAU * (m[3] ? 4 : 3)) * 0.6 * f; this.d.position.y = m[1] === 'pula' ? Math.abs(Math.sin(u * TAU)) * 0.16 : 0; this.d.rotation.x = 0; }
    T.c.position.set(0, 1.9, 6.8); T.c.lookAt(0, 0.98, 0); T.c.near = 1; T.c.far = 20; T.c.fov = 20; T.c.updateProjectionMatrix(); T.s.add(this.g); const n = U.night.value, e = U.est.value.clone(); U.night.value = 0; U.est.value.set(0, 0, 0, 0); T.r.render(T.s, T.c); U.night.value = n; U.est.value.copy(e); T.s.remove(this.g); return pixelate(T.r.domElement, this.n, [0, 0, THN]);
  },
  anda(t) { // dez quadros por segundo
    if (mode !== 'title' || !this.p || !this.n || sheetOn || document.hidden || t - this.t0 < 98) return; this.t0 = t; const m = this.M[this.cl], F = this.K[this.cl], c = $('t-bo'), x = c.getContext('2d'); try { if (!F[this.i]) F[this.i] = this.foto(m, this.i); } catch (e) { this.p = null; return; }
    x.clearRect(0, 0, this.n, this.n); x.drawImage(F[this.i], 0, 0); if (this.prox > 0) this.prox -= 0.1; if (++this.i < m[0]) return; if (this.cl === 'calma') { if (this.prox <= 0) { this.prox = 5 + Math.random() * 5; const L = this.K.oi ? ['oi', 'estica', 'pensa', 'oi'] : ['oi']; this.vai(L[Math.random() * L.length | 0]); } else this.vai('calma'); } else this.vai('calma');
  },
  toca() { if (!this.p || this.cl !== 'calma') return; Snd.init(); Snd.play(this.d ? 'latido' : 'nota'); buzz(8); this.q = ((this.q || 0) + 1) % 3; this.vai(['pulo', 'oi', 'palma'][this.q]); },
  // ---------- entrar ----------
  // a tela escurece por um instante: a câmera sai do passeio e volta para quem joga sem dar um salto
  entra() {
    if (this.sai || mode !== 'title' || sheetOn) return; this.sai = 1; const f = $('fade').classList; f.add('on'); setTimeout(() => { this.sai = 0; const ok = mode === 'title' && !sheetOn; if (ok) enter(); setTimeout(() => { if (mode !== 'fade') f.remove('on'); }, 60); }, 300);
  },
  // ---------- setas do teclado, no computador ----------
  tecla(e) {
    if (mode !== 'title' || sheetOn || TV.on || Pad.on || !/^Arrow/.test(e.code) || (e.target && e.target.tagName === 'INPUT')) return; const L = Pad.itens($('title')), a = document.activeElement, i = L.indexOf(a); if (i < 0) { L[0].focus(); return; } const r = Stage.ret(a), cx = r.x + r.w / 2, cy = r.y + r.h / 2, [dx, dy] = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.code]; let b = null, bd = 1e9;
    for (const q of L) { if (q === a) continue; const s = Stage.ret(q), x = s.x + s.w / 2 - cx, y = s.y + s.h / 2 - cy, f = x * dx + y * dy, l = Math.abs(x * dy) + Math.abs(y * dx), v = f + l * 2; if (f > 6 && v < bd) { bd = v; b = q; } } if (b) { b.focus(); Snd.play('tique'); } e.preventDefault();
  },
};
$('t-bo').addEventListener('click', () => Capa.toca()); addEventListener('keydown', e => Capa.tecla(e));
{ const f = t => { requestAnimationFrame(f); if (S) Capa.anda(t); }; requestAnimationFrame(f); }
