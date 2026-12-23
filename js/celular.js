'use strict';
// ============================================================
// celular.js — marcas, modelos, capinhas e a internet do vale
// ============================================================
const hx6 = n => '#' + (n >>> 0).toString(16).padStart(6, '0'), mixn = (a, b, t) => { const f = s => Math.round((a >> s & 255) * (1 - t) + (b >> s & 255) * t); return f(16) << 16 | f(8) << 8 | f(0); };
const MARCA = {
  tatu: { nm: 'Tatu', ds: 'aguenta tudo', c: '#8a5a34', px: ['........', '..GGGG..', '.G.G.GG.', 'G.G.G.GG', 'G.G.G.GG', 'GGGGGGG.', '.G...G..', '........'] },
  arara: { nm: 'Arara', ds: 'tela e velocidade', c: '#2f6fd0', px: ['..GGG...', '.GGGGG..', 'GGG.GGg.', 'GGGGGGgg', 'GGGG..gg', 'GGGG...g', 'GGG.....', 'GG......'] },
  pitanga: { nm: 'Pitanga', ds: 'luxo e câmera', c: '#d63a52', px: ['..GGGG..', '..GGGG..', 'GG.GG.GG', 'GGG..GGG', 'GGG..GGG', 'GG.GG.GG', '..GGGG..', '..GGGG..'] },
};
const celCor = (id, k) => k >= 0 && k !== undefined ? CAPAS[k] : CELB[id].c;
const _logo = {}; function marcaImg(m, col) { const k = m + (col || ''); if (_logo[k]) return _logo[k]; const c = document.createElement('canvas'); c.width = c.height = 8; const g = c.getContext('2d'); MARCA[m].px.forEach((r, j) => [...r].forEach((q, i) => { if (q !== '.') { g.fillStyle = col || '#ffffff'; g.globalAlpha = q === 'g' ? 0.7 : 1; g.fillRect(i, j, 1, 1); } })); return _logo[k] = c.toDataURL(); }
const marcaIc = m => `<i class="mrc" style="background:${MARCA[m].c}"><img alt="" src="${marcaImg(m)}"></i>`;

// ---------- desenho do aparelho: costas atrás, frente na frente (44×44 pixels) ----------
const CUT = { 1: [1], 2: [2, 1], 3: [3, 1, 1], 4: [4, 2, 1, 1], 5: [5, 3, 2, 1, 1] };
function rr(g, x, y, w, h, r, c) { g.fillStyle = hx6(c); for (let j = 0; j < h; j++) { const k = Math.min(j, h - 1 - j), n = (CUT[r] || [])[k] || 0; g.fillRect(x + n, y + j, w - n * 2, 1); } }
const CART = { // largura, altura, canto, moldura da tela, desenho das costas
  tatu1: [17, 31, 1, 2, 'velho'], tatu2: [18, 33, 2, 2, 'cinta', 1], tatu3: [21, 36, 2, 3, 'cinta', 2], arara1: [18, 34, 3, 2, 'pena', 1], arara2: [19, 36, 3, 1, 'pena', 3], arara3: [22, 38, 3, 1, 'pena', 4], pit1: [18, 35, 4, 1, 'gomo', 1], pit2: [19, 37, 4, 1, 'gomo', 2], pit3: [20, 38, 4, 1, 'gomo', 3] };
const _cart = {}; function celArt(id, k) {
  const key = id + ':' + (k === undefined ? '' : k); if (_cart[key]) return _cart[key]; const [w, h, r, bz, kind, n] = CART[id], col = celCor(id, k === undefined ? -1 : k), cv2 = document.createElement('canvas'); cv2.width = cv2.height = 44; const g = cv2.getContext('2d'), P2 = (x, y, a, b, c) => { g.fillStyle = typeof c === 'number' ? hx6(c) : c; g.fillRect(x, y, a, b); };
  const hi = mixn(col, 0xffffff, 0.42), lo = mixn(col, 0x101428, 0.32), dk = mixn(col, 0x0a0c18, 0.72), body = (x, y) => { rr(g, x - 1, y - 1, w + 2, h + 2, r + 1 > 5 ? 5 : r + 1, dk); rr(g, x, y, w, h, r, col); P2(x + r, y, w - r * 2, 1, hi); P2(x, y + r, 1, h - r * 2, hi); P2(x + r, y + h - 1, w - r * 2, 1, lo); P2(x + w - 1, y + r, 1, h - r * 2, lo); };
  // costas
  const bx = 43 - w - 1, by = 2; body(bx, by); const cx = bx + (w >> 1);
  if (kind === 'velho') { P2(bx + 3, by + 3, w - 6, 5, lo); for (let i = 0; i < 4; i++) P2(bx + 4 + i * 3, by + 4, 1, 3, dk); P2(bx + w - 3, by - 2, 2, 3, dk); }
  if (kind === 'cinta') { for (let j = 12; j < h - 5; j += 4) { P2(bx + 1, by + j, w - 2, 1, lo); P2(bx + 1, by + j + 1, w - 2, 1, hi); } for (const [a, b] of [[0, 0], [w - 4, 0], [0, h - 4], [w - 4, h - 4]]) P2(bx + a, by + b, 4, 4, dk); P2(cx - 1 - n, by + 4, n * 2 + 3, 5, dk); for (let i = 0; i < n; i++) P2(cx - 1 + (i * 2 - (n - 1)) * 1.5 | 0, by + 5, 2, 3, 0x9fd4f0); }
  if (kind === 'pena') { P2(bx + 1, by + 4, w - 2, 4, dk); for (let i = 0; i < n; i++) { P2(bx + 3 + i * 4, by + 5, 2, 2, 0x9fd4f0); P2(bx + 3 + i * 4, by + 5, 1, 1, 0xffffff); } const F = [0xe8493f, 0xf8bf35, 0x3f86c9]; for (let j = 0; j < h - 14; j++) for (let q = 0; q < 3; q++) { const X = bx + 3 + q * 2 + (j >> 1); if (X < bx + w - 2) P2(X, by + h - 5 - j, 1, 1, F[q]); } }
  if (kind === 'gomo') { for (let i = 3; i < w - 2; i += 4) { P2(bx + i, by + 13, 1, h - 17, lo); P2(bx + i + 1, by + 13, 1, h - 17, hi); } const fy = by + 7, fl = n > 2 ? 0xfff3c0 : 0xffd9e0; for (const [a, b] of [[0, -3], [3, 0], [0, 3], [-3, 0]]) P2(cx - 1 + a, fy - 1 + b, 3, 3, fl); if (n > 1) for (const [a, b] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) P2(cx + a, fy + b, 1, 1, 0xffffff); P2(cx - 1, fy - 1, 3, 3, dk); P2(cx - 1, fy - 1, 1, 1, 0xbfe6ff); }
  // frente
  const fx = 2, fy2 = 43 - h - 1; g.fillStyle = 'rgba(10,14,34,.22)'; g.fillRect(fx + w + 1, fy2 + 5, 1, h - 5); body(fx, fy2); const old = kind === 'velho', sx = fx + bz, sy = fy2 + (old ? 4 : bz + 1), sw = w - bz * 2, sh = old ? 11 : h - bz * 2 - (bz > 1 ? 3 : 2);
  rr(g, sx - 1, sy - 1, sw + 2, sh + 2, old ? 1 : Math.max(1, r - 1), 0x0a0c16);
  if (old) { P2(sx, sy, sw, sh, 0x9fb878); P2(sx + 2, sy + 2, 5, 1, 0x4a5c34); P2(sx + 2, sy + 4, 8, 1, 0x4a5c34); P2(sx + 2, sy + 7, 4, 2, 0x4a5c34); for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) P2(fx + 3 + i * 4, fy2 + 18 + j * 3, 3, 2, j === 0 ? [0x4fae4a, 0xdfe5d6, 0xd8483c][i] : 0xdfe5d6); }
  else { const S1 = { tatu: [0x8fd0f4, 0xf3d9a0, 0x7dbb48], arara: [0x5b8df0, 0x9a7be8, 0x2f6f9a], pitanga: [0xffc3a0, 0xf57f9a, 0x7a3f8c] }[CELB[id].m]; for (let j = 0; j < sh; j++) { const t = j / sh; P2(sx, sy + j, sw, 1, t < 0.4 ? S1[0] : t < 0.68 ? S1[1] : S1[2]); } P2(sx + sw - 6, sy + 4, 3, 3, 0xfff6c8); P2(sx + (sw >> 1) - 2, sy + 1, 4, 1, 0x0a0c16); for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) P2(sx + 2 + i * Math.floor((sw - 3) / 3), sy + sh - 14 + j * 4, 3, 3, [0x4fdc8b, 0xffcf62, 0xff9ab4, 0x7f8cf5, 0xff9f7a, 0xffffff, 0x64d3ff, 0xb79bff, 0xb6e06a][j * 3 + i]); }
  return _cart[key] = cv2.toDataURL();
}

// ---------- moldura do celular na tela, na cor do aparelho ou da capinha ----------
// cantos em degraus de 2 px, no raio de cada modelo
const cantoPx = (r, j) => { const y = r - j - 0.5; return y <= 0 ? 0 : Math.max(0, Math.round(r - Math.sqrt(Math.max(0, r * r - y * y)))); };
function telaPx(r) { const L = []; for (let j = 0; j <= r; j++) { const x = cantoPx(r, j) * 2; if (j) L.push([cantoPx(r, j - 1) * 2, j * 2]); L.push([x, j * 2]); } const q = (x, y, a, b) => (a ? `calc(100% - ${x}px)` : x + 'px') + ' ' + (b ? `calc(100% - ${y}px)` : y + 'px'), R = L.slice().reverse(); return `polygon(${[...R.map(p => q(p[0], p[1], 0, 0)), ...L.map(p => q(p[0], p[1], 1, 0)), ...R.map(p => q(p[0], p[1], 1, 1)), ...L.map(p => q(p[0], p[1], 0, 1))].join(',')})`; }
const RAIO = { tatu: [8, 11], arara: [17, 17], pitanga: [20, 20] };
function caseImg(id, k) {
  const n = 48, col = celCor(id, k), old = id === 'tatu1', r = RAIO[CELB[id].m][old ? 0 : 1], c = document.createElement('canvas'); c.width = c.height = n * 2; const g = c.getContext('2d'); g.scale(2, 2);
  const hi = mixn(col, 0xffffff, 0.45), lo = mixn(col, 0x101428, 0.36), bz = old ? mixn(col, 0x101428, 0.14) : 0x0d1019, cx = (i, q, cor, y1) => { g.fillStyle = hx6(cor); for (let j = i; j < n - i - (y1 || 0); j++) { const x = i + cantoPx(q, Math.min(j - i, n - i - (y1 || 0) - 1 - j)); g.fillRect(x, j, n - x * 2, 1); } };
  cx(0, r, 0x06070d); cx(1, r - 1, lo); cx(1, r - 1, col, 1); // contorno, sombra embaixo, cor
  g.fillStyle = hx6(hi); for (let j = 1; j < n - r; j++) { const x = 1 + cantoPx(r - 1, j - 1); g.fillRect(x, j, 1, 1); } g.fillRect(r, 1, n - r * 2, 1); cx(old ? 4 : 3, Math.max(2, r - (old ? 4 : 3)), old ? mixn(col, 0xffffff, 0.10) : bz); if (!old && CELB[id].m === 'tatu') { g.fillStyle = hx6(0x2a2d36); for (const [x, y] of [[0, 0], [1, 0], [0, 1], [1, 1]]) for (let j = 1; j < 9; j++) { const q = 1 + cantoPx(r - 1, j - 1); g.fillRect(x ? n - q - Math.max(2, 9 - j) : q, y ? n - 1 - j : j, Math.max(2, 9 - j), 1); } cx(3, r - 3, bz); }
  return [c.toDataURL(), hx6(bz), hx6(lo), hx6(col)];
}
// teclado do Tatu Tijolinho
function tecladoImg() {
  const w = 104, h = 47, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), P = (x, y, a, b, k) => { g.fillStyle = k; g.fillRect(x, y, a, b); }, tec = (x, y, a, b, k, t) => { P(x + 1, y, a - 2, b, '#1c2018'); P(x, y + 1, a, b - 2, '#1c2018'); P(x + 1, y + 1, a - 2, b - 3, k); P(x + 2, y + 1, a - 4, 1, 'rgba(255,255,255,.45)'); P(x + 1, y + b - 2, a - 2, 1, 'rgba(0,0,0,.28)'); if (t) pxText(g, t, x + a / 2, y + b - 4, '#3a4232', F5); };
  tec(4, 1, 26, 10, '#4fae4a'); tec(74, 1, 26, 10, '#d8483c'); tec(34, 0, 36, 12, '#dfe5d6'); P(50, 3, 4, 5, '#5a6450'); P(48, 5, 8, 1, '#5a6450'); P(11, 5, 12, 2, '#eafbe4'); P(81, 5, 12, 2, '#ffe9e4');
  ['1', '2', '3', '4', '5', '6', '7', '8', '9'].forEach((t, i) => tec(4 + (i % 3) * 33.5 | 0, 14 + (i / 3 | 0) * 11, 29, 10, '#eef1e6', t)); return c.toDataURL();
}
let _cs = ''; function vestirCel(force) { const k = S.cel + S.capa; if (_cs === k && !force) return; _cs = k; const [u, b, lo, co] = caseImg(S.cel, S.capa), s = Stage.el.style, m = CELB[S.cel].m, old = S.cel === 'tatu1'; s.setProperty('--case', `url(${u})`); s.setProperty('--ci', b); s.setProperty('--cs', lo); s.setProperty('--cc', co); s.setProperty('--rtela', telaPx(old ? 3 : RAIO[m][1] - 5)); if (old && !_tecl) { _tecl = 1; s.setProperty('--tecl', `url(${tecladoImg()})`); } const p = document.getElementById('ph'); p.dataset.cel = S.cel; p.dataset.m = m; p.dataset.t = Math.min(2, CELS.findIndex(c => c.id === S.cel)); }
let _tecl = 0;

// ---------- internet ----------
const NETAPPS = new Set(['mercado', 'contratos', 'patrocinios', 'loja', 'garagem', 'prosa', 'mensagens', 'banco', 'estilo']);
const Net = {
  ruim: 0, tv: 0, mem: {},
  src() { // a conexão que o celular está usando agora
    const d = dist(P.x, P.z, LOC.casa.x, LOC.casa.z), sem = Mes.corte('net'), w = WIFI[sem ? 0 : S.wifi], m = PLANO[sem ? 0 : S.plano], a = CELB[S.cel].ant, mt = m.t * (1 - a * 0.6), per = S.wifi && d < w.r;
    if (per && w.t <= mt) return { k: 'wifi', t: w.t, f: w.f, nm: w.nm }; return { k: 'movel', t: mt, f: m.f * (1 - a), nm: m.g, longe: S.wifi && !per, roca: P.x < 40 };
  },
  q(t) { return t > 1 ? 0 : t > 0.4 ? 1 : t > 0.12 ? 2 : 3; },
  chip() { const s = this.src(), q = this.q(s.t), n = q + 1; return `<span class="nt q${q}" aria-label="${s.k === 'wifi' ? 'Wi-Fi' : s.nm}">${s.k === 'wifi' ? svg('wifi') : `<b>${s.nm}</b><i class="br">${[1, 2, 3, 4].map(i => `<u class="${i <= n ? 'on' : ''}" style="height:${i * 3 + 2}px"></u>`).join('')}</i>`}</span>`; },
  why(p) { // de quem é a culpa pela demora
    const s = p.s; if (p.d >= p.n) return { t: 'aparelhos', ic: 'celular', x: `Seu ${CELB[S.cel].nm} é lento para abrir aplicativos.`, b: 'Ver celulares' };
    return { t: 'internet', ic: s.k === 'wifi' ? 'wifi' : 'sinal', x: s.k === 'wifi' ? 'A demora é do Wi-Fi da fazenda, que é fraco.' : (s.longe ? 'Você está longe do Wi-Fi. ' : s.roca ? (S.wifi ? '' : 'Sem Wi-Fi na fazenda. ') : 'Aqui não tem Wi-Fi. ') + `A demora é da internet ${s.nm} do celular.`, b: 'Melhorar a internet' };
  },
  plan(app, o) { // quanto demora para abrir, e se vai dar errado
    const now = performance.now(), c = CELB[S.cel], hot = this.mem[app] && now - this.mem[app] < 45000, s = this.src(), R = Math.random; let d = c.s * (hot ? 0.35 : 1) * (0.85 + R() * 0.3), n = NETAPPS.has(app) && !hot ? s.t * (0.8 + R() * 0.45) : 0; if (o && o.up) n = s.t * 1.3; if (d + n < 0.35) return null;
    const novato = S.mi < 4 ? 0.4 : 1, p = { app, s, d, n, ms: Math.round(clamp((d + n) * 380 * novato, 200, 900)), up: o && o.up }; return p; // aparelho e internet simples só demoram um pouco mais
  },
  view(p) {
    const A = Phone.apps[p.app], w = this.why(p), f = p.fase;
    if (f === 'trava' || f === 'liga') { const m = CELB[S.cel].m; return `<div class="liga"><img alt="" src="${marcaImg(m)}"><b>${MARCA[m].nm}</b><i class="pts"><u></u><u></u><u></u></i>${f === 'trava' ? '<p>O celular travou e está reiniciando.</p>' : `<p>${CELB[S.cel].nm}</p>`}</div>`; }
    const top = `<header><button class="bk" data-a="back" aria-label="Voltar">${svg('volta')}</button><h3>${Phone.title()}</h3>${this.chip()}<button class="bk x" data-a="close" aria-label="Guardar o celular">${svg('x')}</button></header>`;
    if (f === 'cai') return `<div class="app" data-app="espera">${top}<div class="ld"><i class="ic off">${svg(w.ic)}</i><b>A conexão caiu</b><p>${p.s.k === 'wifi' ? 'O Wi-Fi da fazenda oscilou.' : (p.s.longe ? 'Você está longe do Wi-Fi e a' : 'A') + ` internet ${p.s.nm} do celular falhou.`}</p><button class="wide" data-a="denovo">Tentar de novo</button><button class="pr alt" data-a="melhorar" data-id="internet">Melhorar a internet</button></div></div>`;
    return `<div class="app" data-app="espera">${top}<div class="ld"><i class="ic" style="--g:${A.g}">${svg(A.ic)}</i><b>${p.up ? 'Enviando a foto' : 'Abrindo ' + A.nm}</b><div class="lb"><i style="animation-duration:${p.ms}ms"></i></div>${p.ms > 600 ? `<p class="cu">${svg(w.ic)}<span>${w.x}</span></p><button class="pr alt" data-a="melhorar" data-id="${w.t}">${w.b}</button>` : ''}</div></div>`;
  },
};

// ---------- aplicativo Celular ----------
const pips = (t, n) => `<div class="pip"><span>${t}</span>${[1, 2, 3, 4, 5].map(i => `<u class="${i <= n ? 'on' : ''}"></u>`).join('')}</div>`;
const seg = t => t < 0.05 ? 'na hora' : t.toLocaleString('pt-BR', { maximumFractionDigits: 1, minimumFractionDigits: 1 }) + ' s';
function appCelular() {
  const c = CELB[S.cel], m = MISSIONS[S.mi], t = Phone.tab.celular || (Phone.tab.celular = m && m.k === 'wifi' ? 'internet' : 'aparelhos'), tb = Phone.tabs('celular', [['aparelhos', 'Aparelhos'], ['internet', 'Internet']], 'aparelhos');
  if (t === 'internet') {
    const s = Net.src(), q = Net.q(s.t), nb = netBill(), ln = (kind, T) => T.map((w, i) => !i ? '' : Phone.row(`<i class="ig" style="background:${kind === 'wifi' ? gr('#64d3ff', '#1c98d8') : gr('#b79bff', '#7650e0')}">${kind === 'wifi' ? svg('wifi') : `<b>${w.g}</b>`}</i>`, w.nm, `${w.mb ? w.mb + ' · ' : ''}${w.ds} · ${rs(w.d)}/dia`, Phone.buyBtn(kind, i))).join('');
    return tb + `<div class="card agora q${q}"><div class="ch">${Net.chip()}<div class="tx"><b>${['Internet muito lenta', 'Internet lenta', 'Internet boa', 'Internet rápida'][q]}</b><span>${s.k === 'wifi' ? s.nm : 'Internet do celular, ' + s.nm}</span></div></div><div class="tmp"><div><b>${seg(c.s)}</b>do celular</div><div><b>${seg(s.t)}</b>da internet</div></div></div>${nb ? `<p class="tip">Sua conta de internet é ${rs(nb)} por dia.</p>` : ''}
    <p class="sec">Wi-Fi da fazenda</p><div class="grp">${ln('wifi', WIFI)}</div><p class="sec">Internet do celular</p><div class="grp">${ln('plano', PLANO)}</div><p class="tip">Perto de casa o celular usa o Wi-Fi. Longe dele e na cidade, usa a internet do celular.</p>`;
  }
  return tb + `<div class="card meu"><div class="cl"><img alt="" src="${celArt(S.cel, S.capa)}"><div class="bx"><small>Seu celular</small><b>${c.nm}</b>${pips('Velocidade', c.v[0])}${pips('Câmera', c.v[1])}${pips('Antena', c.v[2])}</div></div><div class="cps"><span>Capinha</span><button data-a="capa" data-n="-1" class="${S.capa < 0 ? 'on' : ''}" style="background:${hx6(c.c)}" aria-label="Sem capinha"></button>${CAPAS.map((x, i) => `<button data-a="capa" data-n="${i}" class="${S.capa === i ? 'on' : ''}" style="background:${hx6(x)}" aria-label="Capinha ${i + 1}"></button>`).join('')}</div></div>
  ${Object.keys(MARCA).map(k => `<p class="sec mk0">${marcaIc(k)}<span><b>${MARCA[k].nm}</b> ${MARCA[k].ds}</span></p>${CELS.filter(x => x.m === k && x.id !== S.cel).map(x => { const o = offer('cel', x.id), up = !o.lock; return `<div class="card ${up ? '' : 'fr'}"><div class="cl"><img alt="" src="${celArt(x.id)}"><div class="bx"><b>${x.nm}</b><span>${x.ds}</span>${pips('Velocidade', x.v[0])}${pips('Câmera', x.v[1])}${pips('Antena', x.v[2])}</div></div><div class="ln"><small>${up ? `${rs(x.p)}<br>Seu usado vale ${rs(o.tr)}` : ''}</small>${Phone.buyBtn('cel', x.id)}</div></div>`; }).join('')}`).join('')}`;
}
// troca de aparelho: o antigo desce, o novo sobe ligando
function trocarCel() {
  const e = document.getElementById('phone'); Phone.busy = 1; Net.mem = {}; e.classList.add('troca'); setTimeout(() => {
    vestirCel(); Phone.wait = { app: 'celular', fase: 'liga', s: Net.src(), d: 0, n: 0 }; Phone.draw(); e.classList.remove('troca'); Snd.play('nivel'); coinRain(26);
    setTimeout(() => { Phone.busy = 0; Phone.wait = null; if (!Phone.on) return; Phone.cur = 'celular'; Phone.draw(true); phToast(CELB[S.cel].nm + ' é seu!'); }, 1500);
  }, 480);
}
