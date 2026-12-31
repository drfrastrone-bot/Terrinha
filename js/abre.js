'use strict';
// ============================================================
// abre.js — a espera da abertura: um canteiro em que as plantas do jogo crescem conforme os arquivos chegam
// Vem logo depois de sprites.js, de onde saem os desenhos. Os outros arquivos ainda estão baixando quando ele começa.
// Se um arquivo não chegar, o jogo não abre pela metade: tenta de novo sozinho e, se não der, espera um toque.
// ============================================================
const Abre = {
  L: ['cenoura', 'trigo', 'tomate', 'milho', 'morango', 'girassol', 'abobora', 'rosa', 'couve', 'melancia'],
  W: 196, H: 37, p: 0, mal: 0, cv: null, ult: '', el: document.getElementById('boot'),
  // quantos arquivos do jogo já chegaram, de 0 a 1
  chegou() {
    const T = this.tot || (this.tot = document.querySelectorAll('script[defer]').length); let n = 0;
    try { for (const e of performance.getEntriesByType('resource')) if (/\/(js|vendor)\/[^/]+\.js/.test(e.name) && e.responseEnd > 0) n++; } catch (e) { return 0.5; }
    return Math.min(1, n / T);
  },
  // desenha uma planta com o contorno escuro do jogo. x é o meio dela, e y, a linha da terra
  planta(c, M, x, y) {
    const w = M[0].length, h = M.length, em = (i, j) => j >= 0 && j < h && i >= 0 && i < w && M[j][i] !== '.', x0 = Math.round(x - w / 2), y0 = y - h; c.fillStyle = '#17331f';
    for (let j = -1; j < h; j++) for (let i = -1; i <= w; i++) if (!em(i, j) && (em(i - 1, j) || em(i + 1, j) || em(i, j - 1) || em(i, j + 1))) c.fillRect(x0 + i, y0 + j, 1, 1);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (em(i, j)) { c.fillStyle = '#' + ('00000' + SPAL[M[j][i]].toString(16)).slice(-6); c.fillRect(x0 + i, y0 + j, 1, 1); }
  },
  terra(c) {
    const W = this.W, y = 20, r = (q, a, b, w, h) => { c.fillStyle = q; c.fillRect(a, b, w, h); };
    r('#4a240e', 1, y, W - 2, 16); r('#4a240e', 0, y + 1, W, 14); r('#8a5230', 1, y + 1, W - 2, 14); r('#a3663c', 1, y + 5, W - 2, 2); r('#6f3f22', 1, y + 13, W - 2, 2);
    for (let i = 0; i < 46; i++) { const a = 3 + (i * 53 + i * i * 7) % (W - 8), b = y + 7 + (i * 29) % 6; r(i % 3 ? '#6f3f22' : '#b87a4c', a, b, 2, 1); }
    r('#2f7a34', 1, y + 1, W - 2, 4); r('#5fb04a', 1, y + 1, W - 2, 3); r('#93d653', 2, y, W - 4, 1); for (let i = 0; i < W - 6; i += 5) r('#2f7a34', 3 + i + (i * 7) % 3, y + 5, 2, 1 + (i * 3) % 2);
  },
  desenha(p) {
    const N = this.L.length, E = this.L.map((n, i) => Math.max(0, Math.min(3, Math.floor(p * (N + 3) - i + 1e-6)))), k = E.join(''); if (k === this.ult) return; this.ult = k; const c = this.cv.getContext('2d'); c.clearRect(0, 0, this.W, this.H); this.terra(c);
    E.forEach((e, i) => { const n = this.L[i], x = 13 + i * 19, M = e === 1 ? ['.L.L.', 'LGLGL', '.gGg.', '..g..'] : e ? SPRS[n + (e - 1)] : null; c.fillStyle = '#5a311a'; c.fillRect(x - 5, 21, 10, 2); c.fillStyle = '#744325'; c.fillRect(x - 4, 21, 8, 1); if (M) this.planta(c, M, x, 22); });
  },
  // cada ponto do desenho vale sempre um número inteiro de pontos da tela
  mede() { const s = document.getElementById('stage'), W = s.clientWidth || innerWidth, H = s.clientHeight || innerHeight, d = Math.max(1, Math.round(window.devicePixelRatio || 1)), k = Math.max(1, Math.floor(Math.min(W * 0.76 / this.W, H * 0.42 / this.H, 6) * d) / d); if (k === this.k) return; this.k = k; this.cv.style.width = this.W * k + 'px'; this.cv.style.height = this.H * k + 'px'; this.el.style.setProperty('--bk', k); document.getElementById('boot-t').style.fontSize = Math.max(20, Math.round(k * 9.4)) + 'px'; },
  passa() {
    if (this.mal) return; const fim = this.el.classList.contains('off');
    const alvo = fim || (typeof mode !== 'undefined' && mode === 'title') ? 1 : this.chegou() * 0.9; this.p = alvo === 1 ? 1 : Math.min(alvo, this.p + 0.07); this.mede(); this.desenha(this.p);
    if (fim) { clearInterval(this.t); const q = this.cv; setTimeout(() => q.remove(), 900); }
  },
  // um arquivo não chegou: o que já baixou fica guardado, então tentar de novo é rápido
  falhou() {
    if (this.mal) return; this.mal = 1; clearInterval(this.t); let n = 0; try { n = +sessionStorage.getItem('vale-abre') || 0; sessionStorage.setItem('vale-abre', n + 1); } catch (e) { n = 9; }
    const t = document.getElementById('boot-t'), vai = () => location.reload(); if (n < 2) { t.textContent = 'A internet falhou. Tentando de novo'; setTimeout(vai, 1500 + n * 2500); return; }
    try { sessionStorage.removeItem('vale-abre'); } catch (e) { } t.textContent = 'A internet falhou. Toque para tentar de novo'; this.el.onclick = vai; addEventListener('keydown', vai); addEventListener('online', vai);
  },
  comeca() {
    try { performance.setResourceTimingBufferSize(900); } catch (e) { }
    addEventListener('error', e => { const s = e.target; if (s && s.tagName === 'SCRIPT' && s.defer && !this.el.classList.contains('off')) this.falhou(); }, true);
    const v = this.cv = document.createElement('canvas'); v.width = this.W; v.height = this.H; v.id = 'boot-c'; this.el.querySelector('div').appendChild(v); this.mede(); this.desenha(0); this.t = setInterval(() => this.passa(), 110);
  },
};
Abre.comeca();
