'use strict';
// ============================================================
// usos.js — para que servem os móveis novos: banho, discos, céu, trenzinho, globo, pebolim, cobrinha, recado, café
// S.casa.dc = disco que ficou tocando · S.casa.rc = recado na lousa · S.casa.ce = constelações já vistas · S.casa.cb = recorde da cobrinha
// Tudo opcional. Móvel novo com uso: f no catálogo e uma linha em Casa.USO. Se também serve para quem visita, entra em Casa.VIS
// ============================================================
IC.disco = icPx(['....xxxx....', '..xxxxxxxx..', '.xxxxxxxxxx.', '.xxxxxxxxxx.', 'xxxxx..xxxxx', 'xxxx.xx.xxxx', 'xxxx.xx.xxxx', 'xxxxx..xxxxx', '.xxxxxxxxxx.', '.xxxxxxxxxx.', '..xxxxxxxx..', '....xxxx....']);
IC.banho = icPx(['...x........', '..x.x...x...', '..x........x', '..x...x.....', '..x.........', 'xxxxxxxxxxxx', 'xxxxxxxxxxxx', '.xxxxxxxxxx.', '.xxxxxxxxxx.', '..xxxxxxxx..', '..x......x..', '............']);
IC.luneta = icPx(['..........xx', '........xxxx', '......xxxxx.', '...xxxxxxx..', '.xxxxxxx....', 'xxxxx.......', 'xx..xx......', '....xxx.....', '...x.x.x....', '..x..x..x...', '.x...x...x..', 'x....x....x.']);
IC.jogo = icPx(['............', '..xx....xx..', '.xxxxxxxxxx.', 'xxxxxxxxxxxx', 'xx.xxxx..xxx', 'x...xxx..xxx', 'xx.xxxxxxxxx', 'xxxxxxxxxxxx', 'xxxx....xxxx', 'xxx......xxx', '.x........x.', '............']);
IC.liga = icPx(['.....xx.....', '.....xx.....', '..x..xx..x..', '.xx..xx..xx.', 'xx...xx...xx', 'xx...xx...xx', 'xx........xx', 'xx........xx', 'xx........xx', '.xx......xx.', '..xxxxxxxx..', '....xxxx....']);
GESTO.abraco = (u, t) => { const k = Math.sin(Math.min(1, u * 1.1) * Math.PI); return { aR: -1.35 * k, aL: -1.35 * k, zR: 0.42 * k, zL: -0.42 * k, body: 0, tip: 0.1 * k }; };

// ============================================================ discos: as músicas do vale, uma por vez
const DISCO = [['m_manha', 'Manhã no vale', '#f5c63c'], ['m_tarde', 'Tarde de sol', '#ef8a3c'], ['m_ocaso', 'Fim de tarde', '#d9435a'], ['m_noite', 'Céu estrelado', '#3a68b4'], ['m_casa', 'Casa arrumada', '#8cc663'], ['m_chuva', 'Chuva na janela', '#7cc4ec'], ['m_cidade', 'Bossa da praça', '#3f8a6a'], ['m_cidade2', 'Café da esquina', '#a5663a'], ['m_salao', 'Samba do Tempero', '#e0567e'], ['m_feira', 'Dia de feira', '#f08a7a'], ['m_batucada', 'Batucada', '#9a74d0'], ['m_vo', 'A viola do vô', '#c98a4a']];
Trilha.L.disco = [DISCO[0][0]]; Trilha.SEG.disco = 1; Trilha.ALT.disco = -31; Trilha.CHEGA.disco = [0.5, 0];
{ const f = Trilha.lugar; Trilha.lugar = function () { const k = f.call(this); return k === 'vitrola' && Discos.at >= 0 ? 'disco' : k; }; }
const Discos = {
  at: -1, i: {},
  img(c) { if (this.i[c]) return this.i[c]; const k = document.createElement('canvas'); k.width = k.height = 18; const x = k.getContext('2d'); for (let j = 0; j < 18; j++) for (let i = 0; i < 18; i++) { const d = Math.hypot(i - 8.5, j - 8.5); if (d > 9) continue; x.fillStyle = d < 1.2 ? '#fff6dc' : d < 4.2 ? c : d < 4.9 ? '#17141c' : (i - j === 2 || i - j === 3) && d > 5.6 ? '#6a6478' : d > 6.4 && d < 7.2 ? '#3f3a4a' : '#26222e'; x.fillRect(i, j, 1, 1); } return this.i[c] = k.toDataURL(); },
  // começa a tocar, troca ou desliga. Na visita, vale só para quem está ouvindo
  poe(i) { if (this.at !== i && Trilha.k === 'disco' && Trilha.now) { const K = Snd.K(); Trilha.solta(0.8); if (K) Trilha.esp = K.ac.currentTime + 0.9; } this.at = i; if (i >= 0) { Trilha.L.disco = [DISCO[i][0]]; Casa.tocando = 2; } else if (Casa.tocando === 2) Casa.tocando = 0; },
  toca(i) { this.poe(i); if (Visita.on) return; const c = Casa.d(); if (i >= 0) c.dc = i; else delete c.dc; this.dv = c.dc; saveLocal(); },
  // a música da casa volta quando a pessoa entra, e no jogo a dois os dois escutam a mesma
  passo() { if (Visita.on) return; const c = Casa.d(), v = Number.isInteger(c.dc) && DISCO[c.dc] && c.mv.some(e => MOV[e[0]].o.f === 'vitrola' || MOV[e[0]].o.f === 'som') ? c.dc : -1; if (v !== this.at) this.poe(v); else if (v >= 0 && Casa.tocando === 0) Casa.tocando = 2; },
  abre() { sheet(`<div class="prm"><div class="nth"><div><small>Músicas de Kevin MacLeod</small><h2>Que disco vai tocar?</h2></div><button class="btn sm fxx" data-s="x" data-v aria-label="Fechar">${svg('x')}</button></div><div class="dsg">${Radio.sabe() ? `<button data-s="rad" class="dsr ${Radio.le().c && this.at < 0 ? 'on' : ''}">${svg('radio')}<span>Rádio do Vale</span></button>` : ''}${DISCO.map((d, i) => `<button data-s="d" data-i="${i}" class="${this.at === i ? 'on' : ''}"><img alt="" src="${this.img(d[2])}"><span>${d[1]}</span></button>`).join('')}</div>${this.at >= 0 ? '<button class="btn" data-s="off">Desligar</button>' : ''}</div>`, { c: 'xl dsx', f: (k, b) => { closeSheet(); if (k === 'd') { this.toca(+b.dataset.i); Snd.play('plim'); if (!S.set.mus) toast('A música está desligada em Ajustes.'); } if (k === 'off') this.toca(-1); if (k === 'rad') { this.toca(-1); Radio.d().c = 1; saveLocal(); setTimeout(() => Radio.abre(), 60); } } }); },
};

// ============================================================ o céu do vale: uma constelação por noite, na estação em que ela aparece
// p: estrelas [x, y, brilho 1 a 3], de 0 a 100 · l: linhas entre elas · e: estações (0 primavera, 1 verão, 2 outono, 3 inverno)
const CEU = [
  { id: 'cruz', nm: 'Cruzeiro do Sul', e: [2, 3], p: [[50, 16, 3], [50, 76, 3], [28, 44, 3], [70, 38, 2], [62, 55, 1]], l: [[0, 1], [2, 3]], x: 'Prolongue o braço maior da cruz quatro vezes e meia. Ali está o sul, e é assim que muita gente já achou o caminho de casa.' },
  { id: 'tres', nm: 'Três Marias', e: [0, 1], p: [[34, 14, 3], [66, 18, 2], [44, 50, 2], [50, 47, 2], [56, 44, 2], [66, 82, 3], [36, 78, 2]], l: [[0, 2], [1, 4], [2, 3], [3, 4], [4, 5], [2, 6]], x: 'São o cinturão de Órion, um caçador gigante. Visto do Brasil, ele passa o verão inteiro de cabeça para baixo.' },
  { id: 'cao', nm: 'Sirius, do Cão Maior', e: [1], p: [[42, 24, 3], [28, 30, 1], [54, 46, 1], [62, 66, 2], [50, 76, 2], [76, 72, 2]], l: [[1, 0], [0, 2], [2, 3], [3, 4], [3, 5]], x: 'Sirius é a estrela mais brilhante de todo o céu da noite. Só a Lua e alguns planetas brilham mais.' },
  { id: 'velho', nm: 'Homem Velho', e: [1], p: [[30, 14, 2], [38, 20, 2], [44, 32, 2], [50, 46, 3], [46, 62, 2], [58, 60, 2], [42, 82, 2], [64, 84, 1], [66, 36, 1], [72, 62, 2], [76, 86, 1]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [3, 5], [4, 6], [5, 7], [3, 8], [8, 9], [9, 10]], x: 'Uma constelação dos povos tupi-guarani. Quando ele surge inteiro ao anoitecer, em dezembro, o verão começou.' },
  { id: 'veado', nm: 'Veado', e: [2], p: [[24, 20, 1], [32, 28, 2], [40, 20, 1], [36, 38, 2], [48, 46, 3], [68, 46, 3], [78, 38, 1], [46, 70, 2], [54, 72, 1], [66, 70, 2], [74, 72, 1]], l: [[0, 1], [2, 1], [1, 3], [3, 4], [4, 5], [5, 6], [4, 7], [4, 8], [5, 9], [5, 10]], x: 'Outra dos povos tupi-guarani. O veado aparece inteiro em março e avisa que o outono chegou.' },
  { id: 'ema', nm: 'Ema', e: [3], p: [[20, 28, 3], [28, 20, 2], [34, 32, 1], [42, 44, 2], [54, 40, 2], [70, 46, 3], [80, 56, 2], [66, 60, 2], [52, 58, 2], [56, 78, 1], [64, 80, 1]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 3], [8, 9], [7, 10]], x: 'Para os povos tupi-guarani, quando a Ema aparece inteira ao anoitecer, em junho, o inverno chegou. O corpo dela mora na Via Láctea.' },
  { id: 'escor', nm: 'Escorpião', e: [2, 3], p: [[22, 16, 2], [16, 28, 2], [18, 42, 1], [32, 32, 2], [38, 40, 3], [44, 52, 2], [48, 66, 1], [52, 80, 1], [66, 86, 2], [78, 80, 2], [82, 66, 3], [74, 60, 1]], l: [[0, 3], [1, 3], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11]], x: 'A estrela vermelha é Antares, o coração do bicho. Conta a lenda que ele e Órion brigaram: quando um nasce, o outro se põe.' },
  { id: 'anta', nm: 'Anta do Norte', e: [0], p: [[18, 48, 1], [26, 42, 2], [34, 34, 2], [50, 30, 3], [68, 34, 2], [80, 46, 2], [74, 58, 1], [70, 78, 1], [40, 56, 2], [38, 78, 1], [54, 54, 1]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [6, 10], [10, 8], [8, 9], [8, 1]], x: 'Dos povos tupi-guarani. A Via Láctea é o Caminho da Anta, e é em setembro que ela aparece inteira nele.' },
];
const Ceu = {
  hoje() { const L = CEU.filter(c => c.e.includes(Est.n())), v = (Casa.d().ce || []), n = L.filter(c => !v.includes(c.id)); return n[0] || L[S.day % L.length]; },
  abre() {
    if (S.time >= 5.5 && S.time < 18.5) { toast('De dia não dá para ver as estrelas. Volte quando escurecer.'); return; } if (S.rain > 0.3) { toast('Com esta chuva, o céu está fechado. Fica para outra noite.'); return; }
    const c = this.hoje(), v = Visita.on ? null : (Casa.d().ce || []), nova = v && !v.includes(c.id); if (nova) { Casa.d().ce = v.concat(c.id); addXp(20 + S.lv * 4); stat('estrelas', 1); saveLocal(); } const n = (Casa.d().ce || []).filter(k => CEU.some(q => q.id === k)).length;
    sheet(`<div class="ceu"><canvas id="ceuc" width="176" height="128"></canvas><div class="ceut"><small>${nova ? 'Você encontrou' : Est.e().nm + ' no céu do vale'}</small><h2>${c.nm}</h2><p>${c.x}</p>${v ? `<div class="ceub"><div class="bar"><i style="width:${n / CEU.length * 100}%"></i></div><small>${n} de ${CEU.length}</small></div>` : ''}<button class="btn go" data-s="x" data-v>Fechar</button></div></div>`, { c: 'xl ceux', on: () => this.desenha(c), f: () => closeSheet() });
  },
  desenha(c) {
    const e = $('ceuc'), x = e.getContext('2d'), W = 176, H = 128, r = mulberry32(S.day * 7 + 3), F = ['#0e1436', '#121a44', '#182253', '#1f2c62', '#2a3a72']; const t0 = performance.now(), SS = Array.from({ length: 120 }, () => [r() * W | 0, r() * (H - 20) | 0, r(), r() * 6]), via = Array.from({ length: 420 }, () => { const t = r(), d = (r() + r() + r() - 1.5) * 26; return [t * W | 0, (H - 8 - t * 118 + d) | 0, r()]; }), P2 = c.p.map(p => [Math.round(22 + p[0] * 1.32), Math.round(4 + p[1] * 1.04), p[2]]), mor = i => H - 13 - Math.round(Math.sin(i * 0.045) * 5 + Math.sin(i * 0.11 + 2) * 3);
    const q = () => {
      if (!e.isConnected) return; requestAnimationFrame(q); const t = (performance.now() - t0) / 1000; for (let j = 0; j < 5; j++) { x.fillStyle = F[j]; x.fillRect(0, j * 26, W, 26); } for (const [i, j, k] of via) { x.fillStyle = k < 0.5 ? 'rgba(150,160,230,.16)' : 'rgba(220,200,240,.2)'; x.fillRect(i, j, 2, 1); } for (const [i, j, k, f] of SS) { x.globalAlpha = 0.35 + k * 0.4 * (0.6 + 0.4 * Math.sin(t * 1.6 + f)); x.fillStyle = k > 0.8 ? '#ffe9b8' : '#dfe6ff'; x.fillRect(i, j, 1, 1); } x.globalAlpha = 1;
      c.l.forEach(([a, b], n) => { const k = clamp((t - 0.7 - n * 0.26) / 0.3, 0, 1); if (!k) return; const A = P2[a], B = P2[b], m = Math.max(Math.abs(B[0] - A[0]), Math.abs(B[1] - A[1])); x.fillStyle = '#8fb4ff'; for (let i = 3; i < m * k - 2; i += 2) x.fillRect(Math.round(A[0] + (B[0] - A[0]) * i / m), Math.round(A[1] + (B[1] - A[1]) * i / m), 1, 1); });
      P2.forEach(([a, b, m], n) => { const f = Math.sin(t * 2.2 + n * 1.7) > 0.2; x.fillStyle = c.id === 'escor' && n === 4 ? '#ff9a7a' : '#fff6d8'; x.fillRect(a - (m > 2 ? 1 : 0), b - (m > 2 ? 1 : 0), m > 2 ? 3 : m, m > 2 ? 3 : m); if (m > 1 && f) { x.fillRect(a - 3, b, 7, 1); x.fillRect(a, b - 3, 1, 7); } });
      x.fillStyle = '#0a1a1c'; for (let i = 0; i < W; i++) x.fillRect(i, mor(i), 1, H); for (const [i, h] of [[20, 9], [27, 12], [150, 11], [158, 8]]) for (let k = 0; k < h; k++) x.fillRect(i - (k >> 2), mor(i) - h + k, 1 + (k >> 2) * 2, 1); x.fillRect(96, mor(96) - 6, 11, 7); for (let k = 0; k < 5; k++) x.fillRect(95 + k, mor(96) - 6 - k, 13 - k * 2, 1); x.fillStyle = '#ffd27a'; x.fillRect(100, mor(96) - 4, 2, 2);
    }; q();
  },
};

// ============================================================ a cobrinha do fliperama: atravessa a parede, só não pode morder o próprio rabo
const Cobra = {
  W: 18, H: 13, on: null,
  abre() { sheet(`<div class="sna"><canvas id="cobc" width="180" height="130"></canvas><div class="snr"><div class="snp"><div><small>Frutas</small><b id="cobn">0</b></div><div><small>Recorde</small><b id="cobm">${Casa.d().cb || 0}</b></div></div><div class="snd"><button data-s="d0" aria-label="Cima">${svg('cima')}</button><button data-s="d1" aria-label="Esquerda">${svg('volta')}</button><button data-s="d2" aria-label="Direita">${svg('seta')}</button><button data-s="d3" aria-label="Baixo">${svg('baixo')}</button></div><button class="btn" data-s="sai" data-v>Parar</button></div></div>`, { c: 'xl snx', lock: 1, on: () => this.liga(), f: k => { if (k === 'sai') this.sai(); else if (k === 'nova') this.novo(); else this.vai(...[[0, -1], [-1, 0], [1, 0], [0, 1]][+k[1]]); } }); },
  liga() {
    this.novo(); const c = $('cobc'); let a = null; const mv = e => { if (!a) return; const [x, y] = Stage.at(e), dx = x - a[0], dy = y - a[1]; if (Math.max(Math.abs(dx), Math.abs(dy)) < 16) return; if (Math.abs(dx) > Math.abs(dy)) this.vai(Math.sign(dx), 0); else this.vai(0, Math.sign(dy)); a = [x, y]; }; c.onpointerdown = e => { a = Stage.at(e); try { c.setPointerCapture(e.pointerId); } catch (x) { } if (this.on && this.on.fim) this.novo(); }; c.onpointermove = mv; c.onpointerup = c.onpointercancel = () => { a = null; };
    for (const b of document.querySelectorAll('.snd button')) b.onpointerdown = e => { if (e.pointerId === 99) return; this.vai(...[[0, -1], [-1, 0], [1, 0], [0, 1]][+b.dataset.s[1]]); }; let t0 = 0; const q = t => { if (!c.isConnected || !this.on) return; requestAnimationFrame(q); const g = this.on, dt = Math.min(0.1, (t - (t0 || t)) / 1000); t0 = t; if (document.hidden) return; if (!g.fim) { g.t += dt; const v = 1 / Math.min(12.5, 5.6 + g.n * 0.22); while (g.t > v && !g.fim) { g.t -= v; this.passo(); } } else g.tf += dt; this.desenha(t / 1000); }; requestAnimationFrame(q);
  },
  novo() { this.on = { c: [[6, 6], [5, 6], [4, 6]], d: [1, 0], q: [], f: [12, 6], n: 0, t: 0, fim: 0, tf: 0, k: 0 }; const e = $('cobn'); if (e) e.textContent = 0; const b = document.querySelector('.snr .btn'); if (b) { b.textContent = 'Parar'; b.dataset.s = 'sai'; b.classList.remove('go'); } },
  vai(x, y) { const g = this.on; if (!g) return; if (g.fim) { if (g.tf > 0.5) this.novo(); return; } const u = g.q[g.q.length - 1] || g.d; if (x === -u[0] && y === -u[1] || x === u[0] && y === u[1] || g.q.length > 1) return; g.q.push([x, y]); },
  passo() {
    const g = this.on; if (g.q.length) g.d = g.q.shift(); const h = [(g.c[0][0] + g.d[0] + this.W) % this.W, (g.c[0][1] + g.d[1] + this.H) % this.H], co = h[0] === g.f[0] && h[1] === g.f[1]; if (g.c.slice(0, co ? undefined : -1).some(p => p[0] === h[0] && p[1] === h[1])) { this.fim(); return; } g.c.unshift(h); if (!co) { g.c.pop(); return; }
    g.n++; g.k++; Snd.play('colhe'); buzz(8); $('cobn').textContent = g.n; do g.f = [(Math.random() * this.W) | 0, (Math.random() * this.H) | 0]; while (g.c.some(p => p[0] === g.f[0] && p[1] === g.f[1]) && g.c.length < this.W * this.H - 1);
  },
  fim() { const g = this.on, r = Casa.d().cb || 0; g.fim = g.n > r && g.n > 0 ? 2 : 1; g.tf = 0; Snd.play(g.fim > 1 ? 'meta' : 'erro'); buzz(30); if (g.fim > 1 && !Visita.on) { Casa.d().cb = g.n; $('cobm').textContent = g.n; saveLocal(); } stat('cobrinha', 1); },
  sai() { this.on = null; closeSheet(); },
  LET: { F: ['111', '100', '110', '100', '100'], I: ['1', '1', '1', '1', '1'], M: ['10001', '11011', '10101', '10001', '10001'], R: ['110', '101', '110', '101', '101'], E: ['111', '100', '110', '100', '111'], C: ['111', '100', '100', '100', '111'], O: ['111', '101', '101', '101', '111'], D: ['110', '101', '101', '101', '110'] },
  escreve(x, t, y, s, c) { let w = 0; for (const k of t) w += (this.LET[k][0].length + 1) * s; let a = Math.round((180 - w + s) / 2); x.fillStyle = c; for (const k of t) { this.LET[k].forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] === '1') x.fillRect(a + i * s, y + j * s, s, s); }); a += (this.LET[k][0].length + 1) * s; } },
  desenha(t) {
    const g = this.on, x = $('cobc').getContext('2d'), k = 10; for (let j = 0; j < this.H; j++) for (let i = 0; i < this.W; i++) { x.fillStyle = (i + j) % 2 ? '#a9d65c' : '#b4de68'; x.fillRect(i * k, j * k, k, k); } const [a, b] = g.f, p = Math.sin(t * 5) > 0 ? 0 : 1, C = ['#e0403a', '#ff9a3c', '#8a5ad0', '#ffd23f'][g.k % 4]; x.fillStyle = '#4f7a2a44'; x.fillRect(a * k + 2, b * k + 8, 6, 1); x.fillStyle = C; x.fillRect(a * k + 2, b * k + 2 - p, 6, 6); x.fillRect(a * k + 1, b * k + 3 - p, 8, 4); x.fillStyle = '#ffffffaa'; x.fillRect(a * k + 3, b * k + 3 - p, 2, 1); x.fillStyle = '#3f7a2a'; x.fillRect(a * k + 5, b * k - p, 1, 2); x.fillRect(a * k + 6, b * k - p, 2, 1);
    if (g.fim && Math.sin(t * 14) > 0.3 && g.tf < 0.9) return; g.c.forEach(([i, j], n) => { x.fillStyle = '#24522f'; x.fillRect(i * k, j * k, k, k); x.fillStyle = n ? n % 2 ? '#3f9a4a' : '#55b35c' : '#2f8a45'; x.fillRect(i * k + 1, j * k + 1, k - 2, k - 2); x.fillStyle = '#8fd87a'; x.fillRect(i * k + 2, j * k + 2, 3, 1); }); const [i, j] = g.c[0], [dx, dy] = g.d; for (const s of [-1, 1]) { const ex = i * k + 4 + dx * 2 + (dy ? s * 2 : 0), ey = j * k + 4 + dy * 2 + (dx ? s * 2 : 0); x.fillStyle = '#fff'; x.fillRect(ex, ey, 2, 2); x.fillStyle = '#1c1418'; x.fillRect(ex + (dx > 0 ? 1 : 0), ey + (dy > 0 ? 1 : 0), 1, 1); }
    if (g.fim) { x.fillStyle = 'rgba(36,50,28,.62)'; x.fillRect(0, 40, 180, 50); if (g.fim > 1) this.escreve(x, 'RECORDE', 53, 5, '#ffd23f'); else this.escreve(x, 'FIM', 52, 5, '#ffffff'); const b = document.querySelector('.snr .btn'); if (b && b.dataset.s !== 'nova' && g.tf > 0.6) { b.textContent = 'De novo'; b.dataset.s = 'nova'; b.classList.add('go'); } }
  },
};
addEventListener('keydown', e => { if (!Cobra.on || !sheetOn) return; const d = { ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0] }[e.code]; if (d) { e.preventDefault(); e.stopPropagation(); if (!e.repeat) Cobra.vai(...d); } }, true);

// ============================================================ os outros
const GLOBO = ['Japão. Lá também se planta arroz, em degraus nos morros.', 'Moçambique, onde se fala português como aqui.', 'Peru, a terra onde nasceu a batata.', 'Etiópia. O café veio de lá.', 'Holanda, dos moinhos e das tulipas.', 'Índia, de onde vieram a manga e a jaca.', 'Portugal. O doce de ovos deles mora no céu da boca.', 'México. O milho começou por ali.', 'Austrália, onde o Natal também é no verão.', 'Brasil! Deu a volta ao mundo e parou em casa.', 'Itália, de tanta gente que veio plantar uva aqui.', 'Madagascar, terra da baunilha.'];
Casa.VIS = ['senta', 'vitrola', 'piano', 'caramelo', 'banho', 'som', 'ceu', 'trenz', 'globo', 'pebolim', 'cobra', 'lousa', 'abraco'];
Object.assign(Casa.USO, {
  vitrola: { t: () => Casa.tocando === 2 ? 'Trocar' : 'Tocar', ic: 'disco', f: () => Discos.abre() }, som: { t: () => Casa.tocando === 2 ? 'Trocar' : 'Tocar', ic: 'disco', f: () => Discos.abre() }, banho: { t: 'Banho', ic: 'banho', f: (e, x, z) => Casa.banha(e, x, z) }, ceu: { t: 'Ver o céu', ic: 'luneta', f: () => Ceu.abre() }, cobra: { t: 'Jogar', ic: 'jogo', f: () => Cobra.abre() },
  trenz: { t: e => Casa.tr ? 'Parar' : 'Ligar', ic: 'liga', f: () => { Casa.tr = Casa.tr ? 0 : 1; Snd.play(Casa.tr ? 'plim' : 'ui'); } }, globo: { t: 'Girar', ic: 'gira', f: () => { if (Casa.gl2 > 1.2) return; Casa.gl2 = 16 + Math.random() * 5; Casa.glq = 1; P.body.do('usa', '', 0.4); Snd.play('abre'); } },
  pebolim: { t: 'Jogar', ic: 'bola', f: () => Casa.pebola() }, lousa: { t: () => Visita.on ? 'Ler' : 'Escrever', ic: 'lapis', f: () => Casa.recado() }, abraco: { t: 'Abraçar', ic: 'coracao', f: () => { P.body.do('abraco', '', 1.3); Snd.play('plim'); } }, cafe: { t: 'Fazer café', ic: 'cafe', f: () => Casa.passaCafe() },
});
MOV.ursao.o.f = 'abraco'; MOV.lousa.o.f = 'lousa'; MOV.cafeteira.o.f = 'cafe';
Casa.acha1 = id => Casa.d().mv.findIndex(e => e[0] === id);
Casa.banha = function (e, x, z) { const r = (e[3] || 0) * Math.PI / 2; Dentro.sentar(x, z, 0.34, r); this.bn = { e, t: 0, n: 0 }; const w = Object.assign({}, S.wear, { hat: 'nada', back: 'nada', neck: 'nada', face: 'nada' }); P.body.dress(S.look, w); P.body.sit = true; Snd.play('agua'); };
Casa.pebola = function () { if (this.pb) return; this.pb = { t: 0, n: 0 }; P.body.do('empurra', '', 2.6); Snd.play('chute'); };
Casa.recado = function () { const c = this.d(), t = String(c.rc || '').slice(0, 60), dono = Visita.on ? esc(String(Visita.on.o.nome || 'Alguém').slice(0, 16)) : ''; if (Visita.on) { sheet(`<div class="day unb lsa"><small>Na lousa de ${dono}</small><h2>${t ? esc(t) : 'Ainda não tem nada escrito.'}</h2><button class="btn go" data-s="x">Que bom</button></div>`); return; } askName('Recado na lousa', t, v => { v = limpo(String(v || '')).slice(0, 40); if (v) c.rc = v; else delete c.rc; saveLocal(); if (v) toast('Recado escrito. Quem visitar a sua casa pode ler.'); }, 40); };
Casa.passaCafe = function () { if (this.cf1) return; this.cf1 = { t: 0, f: 0 }; P.body.do('usa', '', 0.9); Snd.play('agua'); };
{
  const p0 = Casa.passo, s0 = Casa.sai; Casa.sai = function () { s0.call(this); if (this.bn) this.seca(); this.bn = this.pb = null; if (this.cf1) P.body.leva(null); this.cf1 = null; this.tr = 0; this.gl2 = 0; Discos.at = -1; };
  Casa.seca = function () { this.bn = null; dressPlayer(); };
  const filho = (m, k, g) => { if (!m[k]) { m[k] = mesh(geo(g), MAT.std, false); m.add(m[k]); } return m[k]; };
  Casa.passo = function (dt) {
    p0.call(this, dt); Discos.passo(); const T = Dentro.t, L = this.d().mv;
    for (let i = 0; i < L.length; i++) {
      const id = L[i][0], m = this.m[i]; if (!m) continue;
      if (id === 'globo') { const b = filho(m, 'bo', 'mv_globo_b'); b.position.y = 0.78; b.rotation.order = 'ZYX'; b.rotation.z = 0.4; b.rotation.y += dt * (0.12 + (this.gl2 || 0)); }
      else if (id === 'trenz') { if (this.tr) this.ta = (this.ta || 0) + dt * 0.95; [['l', 'mv_trenz_l', 0], ['v1', 'mv_trenz_v', 0.42], ['v2', 'mv_trenz_v', 0.78]].forEach(([k, g, d]) => { const q = filho(m, 't' + k, g), a = (this.ta || 0.6) - d; q.position.set(Math.cos(a) * 0.52, 0.17 + (this.tr ? Math.abs(Math.sin(T * 18 + d * 9)) * 0.006 : 0), Math.sin(a) * 0.52); q.rotation.y = -a; }); }
      else if (id === 'lava') for (let k = 0; k < 3; k++) { const q = filho(m, 'b' + k, 'mv_lava_b'), y = 0.45 + Math.sin(T * (0.35 + k * 0.13) + k * 2.1) * 0.19; q.position.set((k - 1) * 0.035, y, 0.1 - (y - 0.2) * 0.05); q.scale.setScalar(0.75 + k * 0.2); }
      else if (id === 'pebolim' && this.pb) { const q = filho(m, 'bl', 'mv_pebol'); q.visible = true; q.position.set(Math.sin(this.pb.t * 4.4) * 0.5, 0.9, Math.cos(this.pb.t * 6.1) * 0.3); }
      else if (id === 'pebolim' && m.bl) m.bl.visible = false;
      else if (id === 'banheira') { const f = filho(m, 'es', 'mv_espuma'); f.visible = !!(this.bn && this.bn.e === L[i]); f.position.y = 0.66 + Math.sin(T * 1.5) * 0.008; }
    }
    if (this.gl2 > 0) { this.gl2 *= Math.exp(-dt * 1.15); if (this.gl2 < 0.35) { this.gl2 = 0; if (this.glq) { this.glq = 0; toast('O dedo parou em: ' + pick(GLOBO)); } } }
    if (this.bn) { const b = this.bn; b.t += dt; if (!Dentro.senta) this.seca(); else if (b.t > b.n + 0.7) { b.n = b.t; const s = Dentro.senta; spark(s.x + (Math.random() - 0.5) * 1.2, 0.8, s.z + 0.1, [0xffffff, 0xdff4ff], 1, { s: 0.25, up: 0.9, r: 0.05, g: 0.1, l: 1.3 }); } }
    if (this.pb) { const b = this.pb; b.t += dt; if (b.t > b.n + 0.62 && b.t < 2.5) { b.n = b.t; Snd.play('tique'); } if (b.t > 2.7) { this.pb = null; const n = Math.random() < 0.62; Snd.play(n ? 'plim' : 'erro'); toast(n ? pick(['Gol! Bem no cantinho.', 'Gol de goleiro! Esse vale contar.', 'Gol! Três a dois.']) : pick(['Na trave! Quase.', 'O goleiro de madeira pegou essa.', 'Foi gol contra. Ninguém viu.'])); stat('pebolim', 1); } }
    if (this.cf1) { const c = this.cf1; c.t += dt; if (!c.f && c.t > 0.95) { c.f = 1; P.body.leva(mesh(geo('mu_xicara'), MAT.std)); P.body.do('beber', '', 2.2); Snd.play('plim'); } if (c.f && (c.t > 3.6 || P.v > 0.3)) { P.body.leva(null); this.cf1 = null; } }
  };
}
model('mv_pebol', g => g.s(0.04, 0, 0, 0, 0xffffff, { det: 1 }));
GESTO.beber = (u, t) => { const k = Math.sin(clamp((u - 0.1) / 0.8, 0, 1) * Math.PI); return { aR: -1.0 - k * 0.95, zR: -0.3 * k, he: -0.12 * k }; };
