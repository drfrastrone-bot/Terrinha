'use strict';
// ============================================================
// estampa.js — desenhar as próprias estampas, quadrinho por quadrinho, e usar em roupa, tapete, quadro, almofadão e estandarte
// S.art = [{ id, n: nome, p: 256 letras, uma por quadrinho, da cor a até a x }], no máximo ART_MAX
// S.wear.est = a estampa que está na roupa, reduzida a 8 por 8 (64 letras: é o que os amigos veem) · S.wear.ei = de qual estampa ela veio
// Móvel com estampa: S.casa.mv[i][4] = id. Estandarte: S.lay.de[i][6] = id. Os modelos prontos têm id 'm0', 'm1'...
// ============================================================
IC.balde = icPx(['.....xx.....', '....x..x....', '...x....x...', '..xxxxxxxx..', '.x.xxxxxx.x.', 'x..xxxxxx..x', '...xxxxxx..x', '...xxxxxx..x', '...xxxxxx...', '...xxxxxx...', '....xxxx....', '............']);
IC.espelha = icPx(['.....xx.....', '.....xx.....', '...x....x...', '..xx.xx.xx..', '.xxx.xx.xxx.', 'xxxx....xxxx', '.xxx.xx.xxx.', '..xx.xx.xx..', '...x....x...', '.....xx.....', '.....xx.....', '............']);
IC.contag = icPx(['.........xx.', '........xxxx', '......x.xxxx', '.....xxxxxx.', '......xxxx..', '.....x.xx...', '....x...x...', '...x...x....', '..x...x.....', '.x...x......', '.x.xx.......', 'x.x.........']);
const ART_MAX = 24, ARTC = [
  ['#ffffff', 'Branco'], ['#fff3d6', 'Creme'], ['#d8d0c4', 'Cinza-claro'], ['#8a8494', 'Cinza'], ['#3b3340', 'Grafite'], ['#ffb8cc', 'Rosa-claro'], ['#f0629a', 'Rosa'], ['#e0403a', 'Vermelho'],
  ['#9c2740', 'Vinho'], ['#ff9a3c', 'Laranja'], ['#ffd23f', 'Amarelo'], ['#fff0a0', 'Amarelo-claro'], ['#c98a4a', 'Caramelo'], ['#7a4a28', 'Marrom'], ['#f0c49a', 'Areia'], ['#b8e07a', 'Verde-claro'],
  ['#5fae3a', 'Verde'], ['#2a6e40', 'Verde-escuro'], ['#bfeaf5', 'Azul-claro'], ['#4aa8e8', 'Azul'], ['#2a4f9a', 'Azul-escuro'], ['#c8a8f0', 'Lilás'], ['#8a5ad0', 'Roxo'], ['#4fc0b0', 'Turquesa']];
const ARTN = ARTC.map(c => parseInt(c[0].slice(1), 16)), _az = 'abcdefghijklmnopqrstuvwx';
// ---------- modelos prontos: um ponto de partida para quem não quer começar do zero ----------
const ARTM = (() => {
  const vira = L => L.map(r => r + [...r].reverse().join('')).join(''), quatro = L => { const M = L.map(r => r + [...r].reverse().join('')); return M.concat(M.slice().reverse()).join(''); }, f = fn => { let s = ''; for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) s += fn(x, y); return s; }, el = (x, y, cx, cy, rx, ry) => ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1;
  return [
    ['Coração', vira(['ffffffff', 'ffffffff', 'ffffffff', 'fffhhhff', 'ffhhhhhf', 'fhaahhhh', 'fhahhhhh', 'fhhhhhhh', 'fhhhhhhh', 'ffhhhhhh', 'fffhhhhh', 'ffffhhhh', 'fffffhhh', 'ffffffhh', 'fffffffh', 'ffffffff'])],
    ['Margarida', vira(['tttttttt', 'tttttaaa', 'ttaataaa', 'taaaaaaa', 'taaaaaaa', 'ttaaaajj', 'taaaajkk', 'aaaaajkk', 'aaaaajkk', 'taaaajkk', 'ttaaaajj', 'taaaaaaa', 'taaaaaaa', 'ttaataaa', 'tttttaaa', 'tttttttt'])],
    ['Melancia', vira(['bbbbbbbb', 'bbbbbbbb', 'bbbbbbbb', 'bbbbbbbb', 'qphhhhhh', 'qphhhehh', 'qpphhhhh', 'bqphhhhe', 'bqpphehh', 'bbqpphhh', 'bbqqpphh', 'bbbqqppp', 'bbbbqqqq', 'bbbbbbqq', 'bbbbbbbb', 'bbbbbbbb'])],
    ['Estrela', vira(['uuuuuuuu', 'uuuuuuuk', 'uuuuuuuk', 'uuuuuukk', 'uuuuuukk', 'ukkkkkkk', 'uukkkkkk', 'uuukkekk', 'uuuukekk', 'uuuukkkk', 'uuuukkkk', 'uuukkkkk', 'uuukkkuu', 'uukkkuuu', 'uukkuuuu', 'uuuuuuuu'])],
    ['Cacto', vira(['oooooooo', 'ooooooog', 'ooooooqq', 'ooooooqq', 'ooqoooqr', 'oqqoooqq', 'oqqoooqq', 'oqqqqqqr', 'ooqqqqqq', 'ooooooqq', 'ooooooqr', 'ooooooqq', 'oooommmm', 'oooojjjj', 'ooooojjj', 'ooooojjj'])],
    ['Borboleta', vira(['pppppppp', 'ppppppep', 'pppppppe', 'pwwwpppe', 'wwvvwppe', 'wvvvvwpe', 'wvkvvvwe', 'wvvvvvwe', 'pwvvvvwe', 'ppwwwwwe', 'pwvvvwpe', 'pwvkvwpe', 'pwvvvwpe', 'ppwwwppp', 'pppppppp', 'pppppppp'])],
    ['Peixe', f((x, y) => el(x, y, 4.6, 7.4, 1, 1) ? 'e' : el(x, y, 6.6, 8, 5.6, 3.9) ? x % 3 === 1 && x > 5 ? 'k' : 'j' : x > 10 && x < 15 && Math.abs(y + 0.5 - 8) < (x - 9.4) * 0.8 ? 'h' : y > 12 && (x + y) % 4 < 2 ? 't' : 's')],
    ['Sabiá', f((x, y) => el(x, y, 5.4, 5, 0.8, 0.8) ? 'e' : x < 3 && y === 5 || x === 2 && y === 6 ? 'k' : el(x, y, 7.6, 10, 3, 2.9) ? 'j' : el(x, y, 9.4, 8.8, 4.8, 3.8) || el(x, y, 5.6, 5.4, 2.9, 2.9) || x > 11 && y > 8 && y < 12 && x - 12 < 4 && Math.abs(y - x + 4) < 2 ? 'n' : y > 12 && y < 15 && (x === 7 || x === 10) ? 'm' : y === 15 ? 'q' : 'l')],
    ['Xadrez', f((x, y) => { const a = x % 8 < 4, b = y % 8 < 4; return a && b ? 'h' : a || b ? 'f' : 'a'; })], ['Listras', f((x, y) => ['t', 't', 'a', 'a', 'k', 'a', 'a', 't'][y % 8])], ['Bolinhas', f((x, y) => { const q = y % 16 < 8 ? 0 : 4, u = (x + q) % 8, v = y % 8; return el(u, v, 4, 4, 2.2, 2.2) ? 'a' : 'x'; })],
    ['Azulejo', quatro(['uaaaaaat', 'aauaaatt', 'auuuaatk', 'aauaaatt', 'aaaaauaa', 'aaaauuua', 'aattauau', 'ttktaaaa'])],
  ];
})();

const Arte = {
  E: null, cx: null, _i: {}, _g: new Map(),
  // ---------- a coleção ----------
  L() { return Array.isArray(S.art) ? S.art : []; }, ok: p => typeof p === 'string' && /^[a-x]{256}$/.test(p),
  acha(id) { const m = /^m(\d+)$/.exec(id || ''); if (m && ARTM[+m[1]]) return { id, n: ARTM[+m[1]][0], p: ARTM[+m[1]][1], m: 1 }; return this.L().find(a => a.id === id) || null; }, p(id) { const a = this.acha(id); return a ? a.p : ARTM[0][1]; },
  ult() { return S.wear.ei && this.acha(S.wear.ei) ? S.wear.ei : this.L().length ? this.L()[this.L().length - 1].id : 'm0'; },
  limpa(L) { const o = [], ja = new Set(); if (Array.isArray(L)) for (const a of L) if (a && typeof a === 'object' && /^\w{2,16}$/.test(a.id) && !/^m\d+$/.test(a.id) && !ja.has(a.id) && this.ok(a.p) && o.length < ART_MAX) { ja.add(a.id); o.push({ id: a.id, n: String(a.n || 'Estampa').replace(/[<>&"]/g, '').slice(0, 16), p: a.p }); } return o; },
  // ---------- desenho em miniatura ----------
  img(p, k) { k = k || 1; const c = document.createElement('canvas'), n = Math.sqrt(p.length); if (this._i[p]) return this._i[p]; if (Object.keys(this._i).length > 90) this._i = {}; c.width = c.height = n; const x = c.getContext('2d'); for (let i = 0; i < p.length; i++) { x.fillStyle = ARTC[p.charCodeAt(i) - 97][0]; x.fillRect(i % n, (i / n) | 0, 1, 1); } return this._i[p] = c.toDataURL(); },
  // a cor que mais aparece na beirada é a cor do pano
  fundo(p) { if (!p) p = this.reduz(ARTM[0][1]); const n = Math.sqrt(p.length), q = {}; let b = p[0]; for (let i = 0; i < p.length; i++) { const x = i % n, y = (i / n) | 0; if (x && y && x < n - 1 && y < n - 1) continue; q[p[i]] = (q[p[i]] || 0) + 1; if (q[p[i]] > (q[b] || 0)) b = p[i]; } return ARTN[b.charCodeAt(0) - 97]; },
  // de 16 por 16 para 8 por 8, sem perder os detalhes finos: o desenho ganha do fundo
  reduz(p) { const f = _az[ARTN.indexOf(this.fundo(p))], N = {}; for (const c of p) N[c] = (N[c] || 0) + 1; let s = ''; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const q = {}; for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const c = p[(y * 2 + b) * 16 + x * 2 + a]; q[c] = (q[c] || 0) + (c === f ? 0.9 : 1); } s += Object.keys(q).sort((a, b) => q[b] - q[a] || N[a] - N[b] || (a < b ? -1 : 1))[0]; } return s; }, // no empate, fica a cor mais rara: assim os dois lados saem iguais
  // ---------- na roupa ----------
  est(w) { return w && typeof w.est === 'string' && /^[a-x]{64}$/.test(w.est) ? w.est : this._pd || (this._pd = this.reduz(ARTM[0][1])); },
  // trechos da mesma cor viram uma pecinha só
  trechos(p, f) { const n = Math.sqrt(p.length), o = []; for (let y = 0; y < n; y++) for (let x = 0; x < n;) { const c = p[y * n + x]; let e = x + 1; while (e < n && p[y * n + e] === c) e++; if (ARTN[c.charCodeAt(0) - 97] !== f) o.push([x, y, e - x, ARTN[c.charCodeAt(0) - 97]]); x = e; } return o; },
  peito(g, w) { const p = this.est(w), f = this.fundo(p), k = 0.041; for (const [x, y, n, c] of this.trechos(p, f)) for (const s of [1, -1]) g.b(n * k, k, 0.012, s * ((x + n / 2) * k - 4 * k), 0.355 - (y + 1) * k, s * 0.134, c, { r: 0 }); },
  roda(g, q, R, sz) { const p = q.est, f = this.fundo(p), V = 3, N = 8 * V, h = q.h / 8; for (let y = 0; y < 8; y++) for (let i = 0; i < N; i++) { const c = ARTN[p.charCodeAt(y * 8 + i % 8) - 97]; if (c === f) continue; const a = (i + 0.5 - 4) / N * TAU, r = R((y + 0.5) / 2) + 0.003; g.b(TAU * r / N * 1.04, h * 1.04, 0.014, Math.sin(a) * r, -h * (y + 1), Math.cos(a) * r * sz, c, { r: 0, ry: a }); } },
  veste(id) { S.wear.est = this.reduz(this.p(id)); S.wear.ei = id; dressPlayer(); if (Pv.c) Pv.veste(); },
  // ---------- nos móveis e no estandarte ----------
  risca(g, k, p) {
    const f = this.fundo(p), T = this.trechos(p, -1);
    if (k === 'tapest') { const u = 2 / (PX.ppu), v = 2 / PX.ppu / PX.sin, W = 16 * u, D = 16 * v; g.b(W + 0.14, 0.03, D + 0.12, 0, 0, 0, shade(f, 0.78), { r: 0 }); for (let i = 0; i < 9; i++) for (const s of [-1, 1]) g.b(0.05, 0.025, 0.12, -W / 2 + 0.06 + i * (W - 0.12) / 8, 0, s * (D / 2 + 0.1), 0xfff3dc, { r: 0 }); for (const [x, y, n, c] of T) g.b(n * u, 0.04, v, (x + n / 2) * u - W / 2, 0, (y + 0.5) * v - D / 2, c, { r: 0 }); }
    if (k === 'quadest') { const u = 1 / PX.ppu, v = 1 / PX.ppu / PX.cos, W = 16 * u, H = 16 * v; g.b(W + 0.22, H + 0.28, 0.05, 0, 0, 0, [PAL.woodD, PAL.wood], { r: 0.01 }); for (const [x, y, n, c] of T) g.b(n * u, v, 0.04, (x + n / 2) * u - W / 2, 0.14 + H - (y + 1) * v, 0.02, c, { r: 0 }); }
    if (k === 'almest') { g.b(0.92, 0.24, 0.9, 0, 0, 0, [shade(f, 0.72), shade(f, 0.92)], { r: 0.1, seg: 2 }); const q = this.reduz(p), u = 1.5 / PX.ppu; for (const [x, y, n, c] of this.trechos(q, -1)) g.b(n * u, 0.035, u, (x + n / 2 - 4) * u, 0.225, (y - 3.5) * u, c, { r: 0 }); g.ao(0.5, 0.8); }
    if (k === 'estandarte') { const u = 1 / PX.ppu, v = 1 / PX.ppu / PX.cos, W = 16 * u, H = 16 * v, y0 = 0.62; g.b(0.09, H + 0.95, 0.09, 0, 0, -0.06, [PAL.woodD, PAL.wood], { r: 0.01 }); g.s(0.09, 0, H + 1, -0.06, 0xf6bf36, { det: 1 }); g.b(W + 0.24, 0.07, 0.07, 0, y0 + H + 0.02, 0, PAL.woodD, { r: 0.01 }); g.b(W + 0.06, H, 0.03, 0, y0, -0.005, shade(f, 0.78), { r: 0 }); for (const [x, y, n, c] of T) g.b(n * u, v, 0.03, (x + n / 2) * u - W / 2, y0 + H - (y + 1) * v, 0.015, c, { r: 0 }); for (const x of [-0.42, -0.14, 0.14, 0.42]) g.b(0.05, 0.08, 0.03, x, y0 - 0.08, 0, 0xf6bf36, { r: 0 }); g.ao(0.4, 0.3); }
  },
  // sem estampa escolhida, a peça mostra um modelo pronto. As últimas ficam guardadas prontas
  PAD: { quadest: 'm1', tapest: 'm11', almest: 'm8', estandarte: 'm3' },
  tpl(k, id) { const p = this.acha(id) ? this.p(id) : this.p(id ? 'm0' : this.PAD[k]), q = k + p, M = this._g; let t = M.get(q); if (t) { M.delete(q); M.set(q, t); return t; } const G = new Geo(); this.risca(G, k, p); t = G.tpl(); M.set(q, t); if (M.size > 40) { const [a, b] = M.entries().next().value; M.delete(a); if (b.gg) b.gg.dispose(); } return t; },
  geo(k, id) { const t = this.tpl(k, id); return t.gg || (t.gg = tplGeo(t)); },
  // ---------- mudou o desenho: tudo o que usa ele acompanha ----------
  mudou(id) { if (S.wear.ei === id) this.veste(id); this.renova(id); saveLocal(); saveCloud(true); },
  renova(id) { if (Dentro.on === 'casa' && Casa.d().mv.some(e => MOV[e[0]].o.est && (!id || e[4] === id))) { if (this.md === 'deco' || mode === 'deco') Casa.refaz(); else { const a = [P.x, P.z]; Dentro.refaz(); [P.x, P.z] = a; } } if (Sitio.DE.some(e => e[6] && (!id || e[6] === id))) Sitio.monta('d'); },
  // no Arrumar e no Decorar, a tela de trás continua parada onde estava
  md: '', janela(html, o) { const m = mode === 'deco' || mode === 'obra' ? mode : ''; sheet(html, o); if (m) mode = m; },
  // ============================================================ a coleção na tela
  // cx: { tt: para que é, usa(id), at: id em uso, volta() }
  abre(cx) { this.cx = cx || {}; this.md = mode === 'deco' || mode === 'obra' ? mode : ''; this.sel = this.cx.at && this.acha(this.cx.at) ? this.cx.at : this.L().length ? this.L()[0].id : 'm0'; this.lista(); },
  lista() {
    const L = this.L(), c = a => `<button data-s="pega" data-i="${a.id}" class="${a.id === this.sel ? 'on' : ''}" aria-label="${esc(a.n)}"><img alt="" src="${this.img(a.p)}"><span>${esc(a.n)}</span></button>`; const html = `<div class="arl2"><div class="nth"><div><small>${this.cx.tt || 'Desenhe e use onde quiser'}</small><h2>Suas estampas</h2></div><button class="btn sm fxx" data-s="fim" data-v aria-label="Fechar">${svg('x')}</button></div><div class="arg">${L.length < ART_MAX ? `<button data-s="nova" class="nv"><i>${svg('mais')}</i><span>Nova</span></button>` : ''}${L.map(c).join('')}<p>Modelos prontos</p>${ARTM.map((m, i) => c({ id: 'm' + i, n: m[0], p: m[1] })).join('')}</div><div class="arf" id="arf">${this.pe()}</div></div>`;
    if (sheetOn && $('sheet-b').querySelector('.arl2')) { const g = $('sheet-b').querySelector('.arg'), y = g.scrollTop; $('sheet-b').innerHTML = html; $('sheet-b').querySelector('.arg').scrollTop = y; } else { if (sheetOn) closeSheet(); this.janela(html, { c: 'xl artl', lock: 1, f: (k, b) => this.toca(k, b) }); }
  },
  pe() { const a = this.acha(this.sel), am = !a.m && Amigos.D && Object.keys(Amigos.D.A).some(u => Amigos.D.A[u].e === 1); return `<div class="tx"><b>${esc(a.n)}</b></div>${a.m ? `<button class="btn" data-s="copia">${svg('lapis')}Mudar do meu jeito</button>` : `<button class="btn sm" data-s="exclui" aria-label="Excluir">${svg('lixo')}</button>${am ? `<button class="btn" data-s="manda">${svg('enviar')}Mandar</button>` : ''}<button class="btn" data-s="edita">${svg('lapis')}Desenhar</button>`}${this.cx.usa ? `<button class="btn go" data-s="usa">${this.cx.at === this.sel ? 'Pronto' : 'Usar esta'}</button>` : ''}`; },
  fecha() { const v = this.cx && this.cx.volta; this.cx = null; this.md = ''; closeSheet(); if (v) v(); },
  toca(k, b) {
    const a = this.acha(this.sel); if (k === 'pega') { this.sel = b.dataset.i; for (const e of b.parentNode.children) e.classList.toggle('on', e === b); $('arf').innerHTML = this.pe(); if (this.cx.ve) this.cx.ve(this.sel); return; }
    if (k === 'fim') { this.fecha(); return; } if (k === 'usa') { const u = this.cx.usa; u(this.sel); this.fecha(); return; } if (k === 'nova') { this.edita({ n: this.nomeLivre('Minha estampa'), p: 'b'.repeat(256) }); return; } if (k === 'edita') { this.edita(a); return; }
    if (k === 'copia') { if (this.L().length >= ART_MAX) { toast('A coleção está cheia. Exclua uma estampa para desenhar outra.'); return; } this.edita({ n: this.nomeLivre(a.n), p: a.p }); return; }
    if (k === 'manda') { this.manda(a); return; }
    if (k === 'exclui') { const cx = this.cx; closeSheet(); const us = this.usos(a.id); this.janela(`<div class="day unb"><div class="arx"><img alt="" src="${this.img(a.p)}"></div><h2>Excluir ${esc(a.n)}?</h2><p>${us ? 'Ela está em uso. No lugar dela fica o modelo Coração.' : 'Não dá para trazer de volta depois.'}</p><div class="two"><button class="btn" data-v data-s="nao">Ficar com ela</button><button class="btn go" data-s="sim">Excluir</button></div></div>`, { lock: 1, f: s => { closeSheet(); if (s === 'sim') { S.art = this.L().filter(q => q.id !== a.id); this.mudou(a.id); if (S.wear.ei === a.id) this.veste('m0'); if (cx.at === a.id) cx.at = 'm0'; } this.abre(cx); } }); return; }
  },
  // as que aparecem na casa e na fazenda: é só o que uma visita precisa receber
  usadas() { const Q = new Set([...(S.casa && S.casa.mv || []).map(e => e[4]), ...(S.lay && S.lay.de || []).map(e => e[6])].filter(v => typeof v === 'string')); return this.L().filter(a => Q.has(a.id)).slice(0, 12); },
  usos(id) { return (S.wear.ei === id ? 1 : 0) + Casa.d().mv.filter(e => e[4] === id).length + Sitio.DE.filter(e => e[6] === id).length; },
  nomeLivre(n) { const L = this.L().map(a => a.n); if (!L.includes(n)) return n; for (let i = 2; i < 99; i++) { const q = n.slice(0, 13) + ' ' + i; if (!L.includes(q)) return q; } return n; },
  // ============================================================ o ateliê
  edita(a) { this.E = { id: a.id && !a.m ? a.id : '', n: a.n, p: [...a.p], cor: 'h', fer: 'lapis', esp: 0, h: [], x: 7, y: 7, ini: a.p }; { const q = this.fundo(a.p), c = [...new Set(a.p)].find(k => ARTN[k.charCodeAt(0) - 97] !== q); if (c) this.E.cor = c; } if (sheetOn) closeSheet(); this.janela(this.htmlE(), { c: 'xl arte', lock: 1, on: () => this.ligaE(), f: (k, b) => this.tocaE(k, b) }); },
  htmlE() {
    const E = this.E, t = (k, ic, nm, on) => `<button data-s="${k}" class="${on ? 'on' : ''}" aria-label="${nm}" aria-pressed="${!!on}">${svg(ic)}<span>${nm}</span></button>`;
    return `<div class="arw"><button class="artc" id="artc" data-s="nada" aria-label="Desenho de 16 por 16 quadrinhos"><canvas id="artv"></canvas><i id="arti"></i></button><div class="arr"><div class="art1"><button class="nmb" data-s="nome"><b>${esc(E.n)}</b>${svg('lapis')}</button><canvas id="artp" aria-label="Como fica na camiseta"></canvas></div><div class="arfe">${t('lapis', 'lapis', 'Lápis', E.fer === 'lapis')}${t('balde', 'balde', 'Balde', E.fer === 'balde')}${t('contag', 'contag', 'Pegar cor', E.fer === 'contag')}${t('esp', 'espelha', 'Espelho', E.esp)}${t('undo', 'desfaz', 'Desfazer')}${t('limpa', 'lixo', 'Limpar')}</div><div class="arpa">${ARTC.map((c, i) => `<button data-s="cor" data-c="${_az[i]}" class="${_az[i] === E.cor ? 'on' : ''}" style="background:${c[0]}" aria-label="${c[1]}"></button>`).join('')}</div><div class="two"><button class="btn" data-s="sai" data-v>Cancelar</button><button class="btn go" data-s="guarda">Guardar</button></div></div></div>`;
  },
  ligaE() {
    const c = $('artv'), b = $('artc'), z = +(getComputedStyle($('sheet-b')).zoom || 1) || 1, lado = clamp(Math.floor((($('stage').clientHeight / z) * 0.94 - 62) / 16) * 16, 176, Stage.el.classList.contains('alto') ? 400 : 336); b.style.width = b.style.height = lado + 'px'; c.width = c.height = 16 * 20; this.pinta(); Pv.ang = 0.12; Pv.zt = Pv.z = 0.72; Pv.liga($('artp'), () => [S.look, Object.assign({}, S.wear, { dress: 'nada', top: 'estampada', back: 'nada', neck: 'nada', est: this.reduz(this.E.p.join('')), cor: Object.assign({}, S.wear.cor, { top: 0 }) })], 72); Pv.alvo = 1.02;
    const cel = e => { const [x, y] = Stage.at(e), r = Stage.ret(c); return [Math.floor((x - r.x) / r.w * 16), Math.floor((y - r.y) / r.h * 16)]; };
    b.onpointerdown = e => { if (e.pointerId === 99) return; e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) { } this.E.cur = 0; const [x, y] = cel(e); this.comeca(x, y); }; b.onpointermove = e => { if (!this.E || !this.E.tr || e.pointerId === 99) return; const [x, y] = cel(e); this.segue(x, y); }; b.onpointerup = b.onpointercancel = () => this.solta();
  },
  // ---------- pintar ----------
  marca() { const E = this.E; E.h.push(E.p.join('')); if (E.h.length > 60) E.h.shift(); },
  comeca(x, y) { const E = this.E; if (x < 0 || y < 0 || x > 15 || y > 15) return; const c = E.p[y * 16 + x]; if (E.fer === 'contag') { E.cor = c; E.fer = 'lapis'; Snd.play('ui'); this.reE(); return; } this.marca(); if (E.fer === 'balde') { this.enche(x, y, c); Snd.play('agua'); this.pinta(); return; } E.tr = 1; E.x = x; E.y = y; this.ponto(x, y); this.pinta(); Snd.play('pincel'); },
  segue(x, y) { const E = this.E, n = Math.max(Math.abs(x - E.x), Math.abs(y - E.y)); if (!n) return; for (let i = 1; i <= n; i++) this.ponto(Math.round(E.x + (x - E.x) * i / n), Math.round(E.y + (y - E.y) * i / n)); E.x = x; E.y = y; this.pinta(); },
  solta() { const E = this.E; if (!E || !E.tr) return; E.tr = 0; if (E.h.length && E.h[E.h.length - 1] === E.p.join('')) E.h.pop(); Pv.veste(); },
  ponto(x, y) { const E = this.E, q = (a, b) => { if (a >= 0 && b >= 0 && a < 16 && b < 16) E.p[b * 16 + a] = E.cor; }; q(x, y); if (E.esp) q(15 - x, y); },
  enche(x, y, de) { const E = this.E, f = (a, b) => { const v = E.p[b * 16 + a]; if (v === E.cor) return; const Q = [[a, b]]; while (Q.length) { const [i, j] = Q.pop(); if (i < 0 || j < 0 || i > 15 || j > 15 || E.p[j * 16 + i] !== v) continue; E.p[j * 16 + i] = E.cor; Q.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]); } }; f(x, y); if (E.esp && E.p[y * 16 + 15 - x] === de) f(15 - x, y); Pv.veste(); },
  pinta() {
    const E = this.E, c = $('artv'); if (!E || !c) return; const x = c.getContext('2d'), k = c.width / 16; for (let i = 0; i < 256; i++) { x.fillStyle = ARTC[E.p[i].charCodeAt(0) - 97][0]; x.fillRect((i % 16) * k, ((i / 16) | 0) * k, k, k); }
    x.fillStyle = 'rgba(74,38,17,.16)'; for (let i = 1; i < 16; i++) { x.fillRect(i * k - 0.5, 0, 1, 16 * k); x.fillRect(0, i * k - 0.5, 16 * k, 1); } x.fillStyle = 'rgba(74,38,17,.42)'; x.fillRect(8 * k - 1, 0, 2, 16 * k); if (!E.esp) x.fillRect(0, 8 * k - 1, 16 * k, 2); this.cursor();
  },
  cursor() { const E = this.E, i = $('arti'); if (!i || !E) return; i.style.display = E.cur ? 'block' : 'none'; if (E.cur) { i.style.left = E.x / 16 * 100 + '%'; i.style.top = E.y / 16 * 100 + '%'; } },
  reE() { const E = this.E, B = $('sheet-b'); for (const b of B.querySelectorAll('.arfe button')) { const k = b.dataset.s, on = k === E.fer || (k === 'esp' && E.esp); b.classList.toggle('on', !!on); b.setAttribute('aria-pressed', !!on); } for (const b of B.querySelectorAll('.arpa button')) b.classList.toggle('on', b.dataset.c === E.cor); B.querySelector('.nmb b').textContent = E.n; this.pinta(); },
  tocaE(k, b) {
    const E = this.E; if (k === 'cor') { E.cor = b.dataset.c; if (E.fer === 'contag') E.fer = 'lapis'; this.reE(); return; } if (k === 'lapis' || k === 'balde' || k === 'contag') { E.fer = k; this.reE(); return; } if (k === 'esp') { E.esp = E.esp ? 0 : 1; this.reE(); return; } if (k === 'undo') { const p = E.h.pop(); if (p) { E.p = [...p]; Pv.veste(); } this.reE(); return; }
    if (k === 'limpa') { const c = _az[ARTN.indexOf(this.fundo(E.p.join('')))]; this.marca(); E.p = Array(256).fill(c); Pv.veste(); this.reE(); return; } if (k === 'nome') { askName('Nome da estampa', E.n, v => { E.n = String(v || E.n).replace(/[<>&"]/g, '').slice(0, 16); this.reE(); }); return; }
    if (k === 'sai') { if (E.p.join('') !== E.ini && !E.cer) { E.cer = 1; b.textContent = 'Sair sem guardar'; b.classList.add('per'); Snd.play('erro'); return; } this.saiE(); return; }
    if (k === 'guarda') { const p = E.p.join(''), L = this.limpa(this.L()); let id = E.id; if (id) { const a = L.find(q => q.id === id); if (a) { a.n = E.n; a.p = p; } else id = ''; } if (!id) { id = uid(); while (/^m\d+$/.test(id)) id = uid(); L.push({ id, n: E.n, p }); stat('estampas', 1); } S.art = L; this.sel = id; this.mudou(id); Snd.play('meta'); this.saiE(); }
  },
  saiE() { Pv.para(); this.E = null; const cx = this.cx || {}, s = this.sel; closeSheet(); this.cx = cx; this.sel = s; this.lista(); },
  // ---------- controle e controle remoto: as setas andam pelos quadrinhos ----------
  move(dx, dy) { const E = this.E; if (!E) return false; if (!E.cur) { E.cur = 1; this.cursor(); return true; } const x = E.x + dx, y = E.y + dy; if (x < 0 || y < 0 || x > 15 || y > 15) { if (E.tr) return true; E.cur = 0; this.cursor(); return false; } if (E.tr) this.segue(x, y); else { E.x = x; E.y = y; } this.cursor(); Snd.play('tique'); return true; },
  outraCor(d) { const E = this.E; E.cor = _az[(_az.indexOf(E.cor) + d + 24) % 24]; if (E.fer === 'contag') E.fer = 'lapis'; Snd.play('tique'); this.reE(); },
  aperta() { const E = this.E; if (!E) return; if (!E.cur) { E.cur = 1; this.cursor(); } this.comeca(E.x, E.y); },
  // ---------- mandar para um amigo ----------
  manda(a) {
    const cx = this.cx, F = Object.keys(Amigos.D.A).filter(u => Amigos.D.A[u].e === 1); closeSheet(); this.janela(`<div class="prm"><div class="nth"><div><small>${esc(a.n)}</small><h2>Para quem?</h2></div><button class="btn sm fxx" data-s="fim" data-v aria-label="Fechar">${svg('x')}</button></div><div class="gfg">${F.map(u => `<button data-s="u" data-u="${u}"><div class="vzf">${Amigos.cara(u)}</div><b>${esc(Amigos.nome(u))}</b></button>`).join('')}</div></div>`, { c: 'xl', lock: 1, f: (k, b) => { closeSheet(); if (k === 'u') { const u = b.dataset.u; Amigos.envia(u, 'e', a.n + '|' + a.p); Snd.play('meta'); toast(`Estampa enviada para ${Amigos.nome(u)}.`); if (!Amigos.lig) Amigos.comeca(); } this.abre(cx); } });
  },
  // o que chega pelo correio dos amigos
  chega(x) { const m = /^([^|]{0,16})\|([a-x]{256})$/.exec(String(x)); return m ? { n: m[1].replace(/[<>&"]/g, '').trim() || 'Estampa', p: m[2] } : null; },
  guarda(x) { const a = this.chega(x); if (!a) return ''; const L = this.limpa(this.L()), ja = L.find(q => q.p === a.p); if (ja) return ja.id; if (L.length >= ART_MAX) return ''; const id = uid(); L.push({ id, n: this.nomeLivre(a.n), p: a.p }); S.art = L; saveLocal(); return id; },
};
// ---------- as peças ----------
TOPS.estampada = { c: 0xffb8cc, p: 'est', m: 'c' }; DRESS.estampado = { c: 0xffb8cc, p: 'est', m: 'p', sk: { h: 0.27, r: 0.36, e: 'est' } };
for (const w of [{ s: 'top', id: 'estampada', nm: 'Camiseta estampada', p: 480, lv: 3, ds: 'Com o desenho que você fizer' }, { s: 'dress', id: 'estampado', nm: 'Vestido estampado', p: 1300, lv: 4, ds: 'Com o desenho que você fizer' }]) { WEAR.push(w); WEARK[w.s + ':' + w.id] = w; }
for (const [id, nm, w, h, p, lv, o] of [['quadest', 'Quadro com a sua estampa', 3, 1, 640, 2, { p: 0.62, g: 'parede', est: 1 }], ['tapest', 'Tapete com a sua estampa', 4, 6, 1900, 4, { t: 1, g: 'enfeite', est: 1 }], ['almest', 'Almofadão com a sua estampa', 2, 2, 720, 3, { r: 1, f: 'senta', g: 'sala', est: 1 }]]) { model('mv_' + id, g => Arte.risca(g, id, ARTM[{ quadest: 1, tapest: 11, almest: 8 }[id]][1])); const m = { id, nm, w, h, p, lv, o, g: o.g }; MOVEIS.push(m); MOV[id] = m; }
model('estandarte', g => Arte.risca(g, 'estandarte', ARTM[3][1])); { const d = { id: 'estandarte', nm: 'Estandarte', w: 1, h: 1, p: 520, lv: 3, c: 0.2, o: { est: 1 }, g: 'obj' }; DECO.push(d); DECB.estandarte = d; PECAM.estandarte = M6(2, 0, 0, 3); }
MOV.costura.o.f = 'costura'; Casa.USO.costura = { t: 'Desenhar', ic: 'lapis', f: () => Arte.abre() };
