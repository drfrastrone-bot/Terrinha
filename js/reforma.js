'use strict';
// ============================================================
// reforma.js: escolher o modelo de cada parte de uma construção e reformar (3.53). Em Arrumar, toque na construção e em Modelo
//   FEI       as partes de cada construção e os modelos de cada uma: [nome, preço, nível, material]. O modelo 0 é o de sempre e não custa nada
//   Fe        o que está em uso, o que já foi pago e o nome do desenho. Quem desenha uma construção usa Sitio.geo(id, nome)
//   Reforma   a planta que abre embaixo, com o resultado aparecendo na hora na própria construção
// S.lay.mo = { casa: '210300' }  o modelo de cada parte, na ordem de FEI · S.fei = { casa: ['12', '', '3', ...] }  o que já é da pessoa, para trocar de graça
// S.fep = { casa: ['2x0x1x', 3480] }  a reforma já paga, em obra: o que vai mudar (x fica como está) e quanto custou. O canteiro é 'm:fei:casa'
//   Modelo novo entra sempre no fim da lista da parte: o salvamento guarda a posição. Cabem dez em cada uma
// ============================================================
const FEIM = { // de que é feito: o tamanho da lista acompanha o preço
  mad: (q, r) => M6(r(q * 0.4, 2), 0, r(q * 1.1, 2), r(q * 2.2, 5)), ped: (q, r) => M6(0, r(q * 1.8, 2), 0, 0, r(q * 1.2, 5)), tij: (q, r) => M6(0, 0, r(q * 0.4, 2), 0, r(q * 3.6, 5)), met: (q, r) => M6(0, 0, r(q * 0.6, 2), r(q * 3, 5)), verde: (q, r) => M6(r(q * 0.8, 2), 0, r(q * 0.5, 2), r(q * 1.2, 5)),
};
const _cobre = [['Telha'], ['Tabuinha', 1490, 3, 'mad'], ['Palha', 890, 2, 'verde'], ['Zinco', 1290, 3, 'met'], ['Verde', 2490, 7, 'verde']], _pare = [['Tábua', 1290, 2, 'mad'], ['Tijolinho', 1890, 4, 'tij'], ['Pedra', 2690, 6, 'ped'], ['Toras', 2290, 5, 'mad'], ['Enxaimel', 2990, 8, 'mad'], ['Azulejo', 3990, 10, 'tij']];
const _portas = [['De sempre'], ['De vidro', 890, 3, 'mad'], ['Meia porta', 490, 2, 'mad'], ['Em arco', 990, 5, 'ped'], ['De fazenda', 590, 2, 'mad'], ['Colonial', 1490, 8, 'mad']], _janelas = [['De sempre'], ['De quadros', 490, 2, 'mad'], ['Em arco', 890, 5, 'mad'], ['Com toldo', 690, 3, 'mad'], ['Vitral', 1890, 10, 'met'], ['Janelão', 1290, 7, 'mad']];
const FEI = {
  casa: { nm: 'casa', f: [0.25, 1, 4, 14], n: () => S.house, P: [
    { k: 'forma', nm: 'Telhado', op: [['Duas águas'], ['Quatro águas', 2490, 4, 'mad'], ['Chalé', 3490, 6, 'mad'], ['Janelinhas', 3990, 8, 'mad'], ['Terraço', 4490, 9, 'tij'], ['Torre', 8990, 13, 'tij']] },
    { k: 'cob', nm: 'Cobertura', op: _cobre }, { k: 'par', nm: 'Parede', op: [['Reboco'], ..._pare] }, { k: 'porta', nm: 'Porta', op: _portas }, { k: 'jan', nm: 'Janela', op: _janelas },
    { k: 'var', nm: 'Varanda', op: [['De sempre'], ['Com grade', 890, 2, 'mad'], ['Pergolado', 1690, 5, 'mad'], ['Deque', 390, 2, 'mad'], ['Rústica', 1190, 4, 'mad'], ['Colunas', 4490, 11, 'ped']] }] },
  celeiro: { nm: 'celeiro', f: [0.3, 0.6, 1.8, 7], n: () => S.barn, P: [
    { k: 'forma', nm: 'Telhado', op: [['Mansarda'], ['Duas águas', 1890, 4, 'mad'], ['Redondo', 2990, 6, 'mad'], ['Lanternim', 3990, 9, 'mad']] }, { k: 'cob', nm: 'Cobertura', op: [['Chapa'], ['Telha', 1690, 3, 'tij'], ..._cobre.slice(1)] }, { k: 'par', nm: 'Parede', op: [['Tábua em pé'], ..._pare.slice(0, 5)] },
    { k: 'porta', nm: 'Porta', op: [['Duas folhas'], ['De correr', 890, 3, 'mad'], ['Em arco', 1490, 5, 'ped'], ['De vidro', 1290, 6, 'mad']] }, { k: 'jan', nm: 'Janela', op: [['De sempre'], ['Redonda', 490, 2, 'mad'], ['De quadros', 690, 3, 'mad'], ['Em arco', 890, 5, 'mad']] }] },
  banca: { nm: 'banca', f: [0.35, 1, 5], n: () => S.stand, P: [
    { k: 'toldo', nm: 'Cobertura', op: [['Listrado'], ['Xadrez', 390, 2, 'mad'], ['Telha', 890, 3, 'tij'], ['Palha', 590, 2, 'verde'], ['Tabuinha', 790, 4, 'mad'], ['Verde', 1290, 7, 'verde']] }, { k: 'balcao', nm: 'Balcão', op: [['Madeira'], ['Tijolinho', 490, 3, 'tij'], ['Caixotes', 290, 2, 'mad'], ['Ripas', 390, 3, 'mad'], ['Pedra', 790, 5, 'ped'], ['Azulejo', 990, 8, 'tij']] }, { k: 'enfeite', nm: 'Enfeite', op: [['Luzinhas'], ['Bandeiras', 190, 2, 'mad'], ['Flores', 390, 3, 'verde'], ['Cestos', 490, 5, 'mad']] }] },
  rancho: { nm: 'rancho', f: [0.5, 1, 2.6], n: () => Rancho.etapa() - 1, P: [
    { k: 'forma', nm: 'Telhado', op: [['Duas águas'], ['Quatro águas', 1990, 8, 'mad'], ['Janelinhas', 2990, 10, 'mad']] }, { k: 'cob', nm: 'Cobertura', op: _cobre }, { k: 'par', nm: 'Parede', op: [['Tábua em pé'], ..._pare] }, { k: 'porta', nm: 'Porta', op: _portas }, { k: 'jan', nm: 'Janela', op: _janelas }] },
};
{ const f = { queijaria: 1.2, doceria: 1.6, torrefacao: 3, engenho: 4.5, sucos: 6, chocolateria: 8 }; for (const k of FEFAB) FEI[k] = { nm: k, fab: 1, f: [f[k]], n: () => 0, P: [{ k: 'par', nm: 'Parede', op: [['Reboco'], ..._pare] }, { k: 'porta', nm: 'Porta', op: _portas }, { k: 'jan', nm: 'Janela', op: _janelas }, { k: 'toldo', nm: 'Toldo', op: [['Listrado'], ['Telha', 890, 3, 'tij'], ['Palha', 690, 2, 'verde'], ['Tabuinha', 790, 4, 'mad'], ['Pergolado', 1290, 5, 'verde']] }] }; }
Object.assign(Fe, {
  pv: null, // o que a planta aberta está mostrando: { id, c }. Nada disso vai para o salvamento
  cod(id) { const F = FEI[id]; if (!F) return ''; const c = this.pv && this.pv.id === id ? this.pv.c : S && S.lay && S.lay.mo && S.lay.mo[id] || ''; return /[1-9]/.test(c) ? c : ''; },
  todo(id) { return (S.lay && S.lay.mo && S.lay.mo[id]) || '0'.repeat(FEI[id].P.length); }, // o que está em uso, com todas as casas
  nome(id, n) { const c = FEI[id] && n.indexOf('~') < 0 && n.replace(/\d$/, '') === id ? this.cod(id) : ''; return c ? n + '~' + c : n; },
  pode: id => !!FEI[id] && (id === 'rancho' ? Rancho.on() : FEI[id].fab ? !!S.fact[id] : Zero.tem(id)), // só o que já está de pé
  tem3(id) { const p = partes(Sitio.modelo(id)); return !!(p.t && p.t[3]); },
  // ---------- de quem é cada modelo ----------
  meu(id, p, n) { return !n || !!(S.fei && S.fei[id] && (S.fei[id][p] || '').indexOf(n) >= 0); },
  ganha(id, p, n) { if (!n || this.meu(id, p, n)) return; const f = S.fei || (S.fei = {}), L = FEI[id].P.map((_, i) => f[id] && f[id][i] || ''); L[p] += n; f[id] = L; },
  preco(id, p, n) { const F = FEI[id], o = F.P[p].op[n], v = (o[1] || 0) * F.f[clamp(F.n(), 0, F.f.length - 1)]; return v ? Math.max(49, v > 2000 ? Math.round(v / 100) * 100 - 10 : Math.round(v / 10) * 10 - 1) : 0; },
  mat(id, p, n) { const o = FEI[id].P[p].op[n]; return o[3] ? FEIM[o[3]](Math.pow(this.preco(id, p, n), 0.3), (v, d) => { d = v > 200 ? 10 : v < d ? 1 : d; return Math.max(1, Math.round(v / d) * d); }) : {}; },
  // o que muda de a para b: [[parte, modelo], ...], o preço do que ainda não é da pessoa e o material
  conta(id, b) { const a = this.todo(id), M = [], C = {}; let p = 0; for (let i = 0; i < b.length; i++) { const n = +b[i]; if (b[i] === 'x' || b[i] === a[i]) continue; M.push([i, n]); if (!this.meu(id, i, n)) { p += this.preco(id, i, n); Mate.soma(C, this.mat(id, i, n), 1); } } return { M, p: cent(p), C }; },
  poe(id, c) { const l = S.lay || (S.lay = { m: 0 }), m = Object.assign({}, l.mo); if (/[1-9]/.test(c)) m[id] = c; else delete m[id]; if (Object.keys(m).length) l.mo = m; else delete l.mo; },
  // ---------- a obra ----------
  chave: id => 'm:fei:' + id, emObra: id => !!(S.fep && S.fep[id] && Canteiro.em(Fe.chave(id))),
  custo(id) { const f = S.fep && S.fep[id]; if (!f) return {}; const C = {}; for (let i = 0; i < f[0].length; i++) if (f[0][i] !== 'x' && !this.meu(id, i, +f[0][i])) Mate.soma(C, this.mat(id, i, +f[0][i]), 1); return C; },
  pronta(id) { const f = S.fep && S.fep[id]; if (!f) return; const c = this.todo(id).split(''); for (let i = 0; i < c.length; i++) if (f[0][i] !== 'x') { this.ganha(id, i, +f[0][i]); c[i] = f[0][i]; } this.poe(id, c.join('')); delete S.fep[id]; if (!Object.keys(S.fep).length) delete S.fep; stat('reformou', 1); this.redesenha(); },
  redesenha() { Sitio.monta('f'); if (Rancho.on()) Rancho.monta(); refreshBld(); this.solta(); },
  // cada combinação experimentada pesa uns 2 MB: ficam as que estão na fazenda e as últimas mostradas
  solta(n) {
    const L = Object.keys(_tpl).filter(k => k.indexOf('~') > 0), usa = new Set(); for (const id in FEI) if (Fe.pode(id)) usa.add(Sitio.modelo(id)); const F = L.filter(k => !usa.has(k)); F.splice(Math.max(0, F.length - (n === undefined ? 6 : n)));
    for (const k of F) { if (_geo[k]) _geo[k].dispose(); delete _geo[k]; delete _tpl[k]; delete _part[k]; delete _pecasT[k]; delete MODELS[k]; } for (const id in _tcor) { const q = id.split(':'); if (q[0].indexOf('~') > 0 && !_tpl[q[0]]) { delete _tcor[id]; if (_gcor[id]) { _gcor[id].dispose(); delete _gcor[id]; } } }
  },
  // ---------- o que vem de fora ----------
  vale(id, c, x) { const F = FEI[id]; return !!F && typeof c === 'string' && c.length === F.P.length && F.P.every((p, i) => (x && c[i] === 'x') || (/\d/.test(c[i]) && +c[i] < p.op.length)); },
  poda(o) {
    const ob = v => v && typeof v === 'object' && !Array.isArray(v), l = ob(o.lay) ? o.lay : null; if (l && l.mo !== undefined) { const m = {}; if (ob(l.mo)) for (const id in l.mo) if (Object.prototype.hasOwnProperty.call(FEI, id) && this.vale(id, l.mo[id])) m[id] = l.mo[id]; if (Object.keys(m).length) l.mo = m; else delete l.mo; }
    if (o.fei !== undefined) { const m = {}; if (ob(o.fei)) for (const id in o.fei) if (Object.prototype.hasOwnProperty.call(FEI, id) && Array.isArray(o.fei[id])) m[id] = FEI[id].P.map((p, i) => [...new Set(String(o.fei[id][i] || ''))].filter(d => /[1-9]/.test(d) && +d < p.op.length).join('')); if (Object.keys(m).length) o.fei = m; else delete o.fei; }
    if (o.fep !== undefined) { const m = {}; if (ob(o.fep)) for (const id in o.fep) { const q = o.fep[id]; if (Object.prototype.hasOwnProperty.call(FEI, id) && Array.isArray(q) && this.vale(id, q[0], 1) && Number.isFinite(q[1])) m[id] = [q[0], clamp(q[1], 0, 1e7)]; } if (Object.keys(m).length) o.fep = m; else delete o.fep; }
    if (ob(o.obt)) for (const k in o.obt) if (/^m:fei:/.test(k) && !(o.fep && o.fep[k.slice(6)])) { delete o.obt[k]; if (ob(o.obf)) delete o.obf[k]; }
  },
  torta(o) { const c = JSON.stringify([o.lay && o.lay.mo, o.fei, o.fep]), q = JSON.parse(JSON.stringify({ lay: o.lay ? { mo: o.lay.mo } : undefined, fei: o.fei, fep: o.fep })); this.poda(q); return JSON.stringify([q.lay && q.lay.mo, q.fei, q.fep]) !== c; },
  // ---------- figuras ----------
  // 'fe:casa:3:1' é a porta 1 da casa. Cobertura e parede são uma amostra do material, ponto por ponto
  amostra(K, w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), im = x.createImageData(w, h), d = im.data; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let q = K.f((i + 0.5) / 16, (h - j - 0.5) / 16); if (Array.isArray(q)) q = q[0]; const p = (j * w + i) * 4, e = i < 1 || j < 1 || i > w - 2 || j > h - 2 ? 0.45 : i < 2 || j < 2 ? 1.12 : i > w - 3 || j > h - 3 ? 0.8 : 1; d[p] = Math.min(255, (q >> 16) * e); d[p + 1] = Math.min(255, (q >> 8 & 255) * e); d[p + 2] = Math.min(255, (q & 255) * e); d[p + 3] = 255; } if (K.tora || K.viga) { } x.putImageData(im, 0, 0); if (K.viga) { x.fillStyle = '#6b3f26'; for (const [a, b, u, v] of [[1, 1, w - 2, 3], [1, h - 4, w - 2, 3], [1, 1, 3, h - 2], [w - 4, 1, 3, h - 2], [(w >> 1) - 1, 1, 3, h - 2]]) x.fillRect(a, b, u, v); for (let i = 3; i < h - 3; i++) { const t = i / h * (w / 2); x.fillRect(Math.round(1 + t), h - i, 3, 1); x.fillRect(Math.round(w - 4 - t), h - i, 3, 1); } } return c.toDataURL(); },
  icone(k) {
    const [, id, a, b] = k.split(':'), p = FEI[id].P[+a], n = +b, z = i => FEI[id].P.map((_, j) => j === i ? n : 0).join(''), full = (m, o) => thumbObj(k, mesh(geoCor(m, 0, 0), MAT.std), o.ry === undefined ? 0.5 : o.ry, o.t === undefined ? 0.42 : o.t, o.z || 0.8, o.f);
    if (p.k === 'cob') return Thumb.cache[k] = this.amostra(COBF[id === 'celeiro' ? n ? n - 1 : 5 : n], 30, 24); if (p.k === 'par') return Thumb.cache[k] = this.amostra(PARF[id === 'celeiro' || id === 'rancho' ? n || 7 : n], 30, 24);
    if (p.k === 'forma') return full(id === 'rancho' ? 'rancho2~' + z(0) : id + (id === 'casa' ? '1' : '0') + '~' + z(0), { ry: 0.42, t: 0.5 }); if (p.k === 'porta' && id !== 'celeiro') return full('fsp' + n, { ry: 0.3, t: 0.14 }); if (p.k === 'jan' && id !== 'celeiro') return full('fsj' + n, { ry: 0.3, t: 0.14 }); if (p.k === 'var') return full('fsv' + n, { ry: 0.36, t: 0.34, z: 0.84 });
    if (id === 'celeiro') return full('celeiro0~' + z(+a), { ry: 0, t: 0.12, f: p.k === 'porta' ? { x: 0, y: 1.12, r: 1.28 } : { x: 1.66, y: 1.22, r: 0.72 } }); if (id === 'banca') return full('banca0~' + z(+a), { ry: 0.3, t: 0.3, f: p.k === 'toldo' ? undefined : p.k === 'balcao' ? { y: 0.55, r: 1.1 } : { y: 1.72, r: 0.66 } }); return full('fst' + n, { ry: 0.3, t: 0.3 });
  },
});
for (let n = 0; n < 6; n++) {
  model('fsp' + n, g => { g.b(2.2, 2.2, 0.16, 0, 0, -0.1, 0xfff4df, { r: 0 }); g.b(2.3, 0.14, 0.5, 0, -0.14, 0.1, PAL.stone, { r: 0.02 }); Fe.porta(g, 0, 0, 0, 0.92, 1.6, n, PAL.blue); }); model('fsj' + n, g => { g.b(2.1, 1.7, 0.16, 0, 0, -0.1, 0xfff4df, { r: 0 }); Fe.janela(g, 0, 0.5, 0, 0.86, 0.86, n, PAL.blue, { sh: PAL.blue, box: 1 }); });
  model('fsv' + n, g => { g.b(3.4, 2.3, 0.2, 0, 0.1, -0.1, 0xfff4df, { r: 0 }); door(g, 0, 0.22, 0.02, 0.8, 1.45, PAL.blue, PAL.white); for (const x of [-1.1, 1.1]) win(g, x, 0.95, 0.02, 0.6, 0.7, PAL.white); Fe.varanda(g, { L: 1, fz: 0.02, pw: 3.4, pd: 1.35, v: n, cb: 0, c: PAL.blue }); });
  if (n < 5) model('fst' + n, g => { const F = Fe.fab; Fe.fab = [0, 0, 0, n]; try { fabrica(g, 0xffeec2, 0xe9a83a, () => {}); } finally { Fe.fab = F; } });
}
Object.assign(Fe, {
  nm: id => FEI[id].fab ? FACT.find(f => f.id === id).nm : { casa: 'Casa', celeiro: 'Celeiro', banca: 'Banca', rancho: 'Rancho' }[id],
  foto(id) { const f = S.fep && S.fep[id], c = f ? this.todo(id).split('').map((d, i) => f[0][i] === 'x' ? d : f[0][i]).join('') : '', n = Sitio.modelo(id).split('~')[0]; return img('m:' + n + (/[1-9]/.test(c) ? '~' + c : '') + ':' + Sitio.cor(id) + ':' + Sitio.cor2(id) + ':' + Sitio.cor3(id)); },
  // telha do vô (js/heranca.js): nas faces pintadas, cada fileira de telha é uma peça
  pecasT(n) { const t = tpl(n), N = t.pos.length / 3, V = new Array(N), nada = [0.4, 0, 0, 1]; for (let i = 0; i < N; i++) V[i] = nada; for (const [a, b] of t.qs || []) for (let i = a; i < b; i += 6) { const X = Math.abs(t.nor[i * 3]) > Math.abs(t.nor[i * 3 + 2]), k = X ? 2 : 0, u = (t.pos[i * 3 + k] + t.pos[(i + 2) * 3 + k]) / 2, r = [0.1, Math.floor(u / 0.25) + 420, 1, 1]; for (let j = i; j < i + 6; j++) V[j] = r; } return V; },
});
IC.planta = icPx(['xxxxxxxxxxx.', 'x.........x.', 'x....x....x.', 'x...xxx...x.', 'x..xxxxx..x.', 'x...x.x...x.', 'x...x.x...x.', 'x.........xx', 'x........xxx', 'x.......xxx.', 'xxxxxxxxxx..', '............']);

// ---------- a planta aberta: papel azul de projeto, com quadriculado, em cima de uma prancha de madeira ----------
Pele.F.prancha = function (g, m) {
  const P = Pele, { l, c, w, h, e } = m; P.tinta('projeto', '#3b78ad'); P.tinta('tracop', '#8fbfe0'); P.tabuado(g, l, c, w, h, 21, { s: 13 }); P.moldura(g, l, c, w, h, e, { s: 19, t: 4.6 }); const x0 = l + e - 1, y0 = c + e - 1, W = w - e * 2 + 2, H = h - e * 2 + 2, a = P.id('projeto'), b = P.id('tracop');
  P.cx(g, x0, y0, W, H, (i, j, k) => { const u = i - x0, v = j - y0, E = Math.min(u, v, W - 1 - u, H - 1 - v), gr = u % 12 === 6 || v % 12 === 6, G = u % 48 === 6 || v % 48 === 6; g.a[k] = 255; g.z[k] = 0; g.r[k] = E === 4 || (G && E > 4) ? b : a; g.t[k] = E === 4 ? 3.4 : G && E > 4 ? 1.7 + (P.n(u * 0.1, v * 0.1) - 0.5) : gr && E > 4 ? 4.7 : 4 + (P.n(u * 0.03, v * 0.05) - 0.5) * 1.4 + P.po(i, j) * 0.35; }); P.dentro(g, x0, y0, W, H, 0.7);
};
// ---------- a planta aberta ----------
const Reforma = {
  on: '', p: 0, c: '', ini: null, el: null, fila: null,
  abre(id) {
    if (!Fe.pode(id) || Obra.drag) return; if (!this.el) { this.el = document.createElement('div'); this.el.id = 'fei'; $('obra').appendChild(this.el); this.el.addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (b && !b.disabled) this.clica(b.dataset.f, b.dataset.n); }); }
    this.on = id; this.p = 0; this.c = Fe.todo(id); this.zm = Obra.zm; Fe.pv = { id, c: this.c }; $('obra').classList.add('fei'); this.tela(1); Snd.play('abre'); this.enquadra(); if (Pad.on) { Pad.f = null; Pad.fs = ''; }
  },
  // a construção fica no meio do pedaço da tela que a planta não tapa
  enquadra() {
    const id = this.on, f = Sitio.foot(id), g = f.so ? f.so[0] : f, z0 = FZ.z0 + g[1], z1 = FZ.z0 + g[3] + 0.6, cx = FZ.x0 + (g[0] + g[2]) / 2, t = tpl(Sitio.modelo(id)).pos; let H = 2; for (let i = 1; i < t.length; i += 3) if (t[i] > H) H = t[i]; H = Math.min(H, 7.4); // a altura do telhado
    const u1 = PX.dw / (PX.b0 * PX.ppu) / viewW, h = viewH - this.el.offsetTop, liv = viewH - h - 16, a = (z1 - z0 - 0.8) * PX.sin + H * PX.cos, b = g[2] - g[0] + 3; Obra.zm = clamp(Math.max(a / liv / u1, b / viewW / u1), 0.8, 2.3); // cabe inteira no pedaço livre
    const u = u1 * Obra.zm; Obra.alvo = [cx, z1 + (h + 6 - viewH / 2) * u / PX.sin]; // a frente dela encosta em cima da planta
  },
  fecha(som) { if (!this.on) return; const id = this.on; this.larga(); Fe.redesenha(); Fe.solta(0); Obra.barra(); Obra.mostra(); Obra.zm = this.zm; const q = Sitio.pt(id, 0, 0); Obra.alvo = [q[0], q[1] + 1]; if (som) Snd.play('fecha'); if (Pad.on) { Pad.f = null; Pad.fs = ''; } },
  larga() { if (!this.on) return; this.on = ''; Fe.pv = null; $('obra').classList.remove('fei'); if (this.el) this.el.classList.remove('on'); },
  tela(nova) {
    const id = this.on, F = FEI[id], P = F.P[this.p], q = Fe.conta(id, this.c), at = Fe.todo(id), ob = Fe.emObra(id), el = this.el, rol = el.querySelector('.rfl'), sx = rol && !nova ? rol.scrollLeft : 0;
    const cs = P.op.map((o, n) => { const on = +this.c[this.p] === n, uso = +at[this.p] === n, meu = Fe.meu(id, this.p, n), lk = !meu && S.lv < o[2], p = Fe.preco(id, this.p, n), k = `fe:${id}:${this.p}:${n}`, src = Thumb.cache[k]; return `<button class="rfc ${on ? 'on' : ''} ${lk ? 'lk' : ''}" data-f="op" data-n="${n}" aria-label="${o[0]}"><i class="${P.k === 'cob' || P.k === 'par' ? 'am' : ''}"><img alt="" ${src ? `src="${src}"` : `data-k="${k}"`}></i><b>${o[0]}</b><small>${uso ? 'Em uso' : meu ? 'Grátis' : lk ? 'Nível ' + o[2] : rs(p)}</small></button>`; }).join('');
    const falta = q.p > S.cash, nt = Object.keys(q.C).length, tag = nt ? Mate.tags(q.C).replace('mti', nt > 4 ? 'mti m5' : 'mti') : '', tt = q.M.map(([p, n]) => F.P[p].op[n][0]).join(', ');
    el.innerHTML = `<div class="rfa">${F.P.map((x, i) => `<button data-f="ab" data-n="${i}" class="${i === this.p ? 'on' : ''} ${this.c[i] !== at[i] ? 'mu' : ''}">${x.nm}</button>`).join('')}<button class="rfx" data-f="x" aria-label="Fechar">${svg('x')}</button></div><div class="rfo"><div class="rfl" data-arr>${cs}</div><div class="rfr">${ob ? `<p>A reforma já paga está em obra. Termine para começar outra.</p><button class="btn sm go" data-f="obra">Ir até a obra</button>` : q.M.length ? `<p class="c">${tt}</p>${tag}<div class="rfb"><button class="ob-b" data-f="zera" aria-label="Desfazer">${svg('desfaz')}</button><button class="btn go" data-f="faz" ${falta ? 'disabled' : ''}>${falta ? `<span>Falta<br>${rs(cent(q.p - S.cash))}</span>` : q.p ? `<span>Reformar<br>${rs(q.p)}</span>` : 'Trocar agora'}</button></div>` : `<p>Toque em um modelo para ver como fica${Object.keys(F.P).length > 4 ? '. Dá para mudar várias partes de uma vez.' : '.'}</p>`}</div></div>`;
    el.classList.add('on'); Pele.veste(el, ['prancha', 0, 0, 0, 0, 8]); const f = el.querySelector('.rfl'); f.scrollLeft = sx; const s = f.querySelector('.on'); if (nova && s) f.scrollLeft = Math.max(0, s.offsetLeft - f.clientWidth / 2 + s.offsetWidth / 2); this.fila = [...el.querySelectorAll('img[data-k]')]; this.pinta();
  },
  pinta() { if (!this.on || !this.fila || !this.fila.length || this.pt) return; this.pt = 1; const go = () => { this.pt = 0; const e = this.fila && this.fila.shift(); if (!e || !this.on) return; if (e.isConnected) try { e.src = icon(e.dataset.k); } catch (x) { } this.pinta(); }; setTimeout(go, 16); },
  clica(k, n) {
    const id = this.on; if (!id) return; n = +n;
    if (k === 'x') { this.fecha(1); return; } if (k === 'ab') { this.p = n; Snd.play('ui'); this.tela(1); return; }
    if (k === 'zera') { this.c = Fe.todo(id); this.mostra(); Snd.play('fecha'); this.tela(); return; }
    if (k === 'op') { const o = FEI[id].P[this.p].op[n]; if (!Fe.meu(id, this.p, n) && S.lv < o[2]) { Obra.dica(`${o[0]} abre no nível ${o[2]}`); } if (+this.c[this.p] === n) return; this.c = this.c.slice(0, this.p) + n + this.c.slice(this.p + 1); Snd.play('ui'); buzz(8); this.mostra(); this.tela(); return; }
    if (k === 'obra') { const q = Fe.chave(id); this.larga(); Obra.sai(true); Canteiro.vai(q); return; }
    if (k === 'faz') this.faz();
  },
  mostra() { Fe.pv = { id: this.on, c: this.c }; Fe.redesenha(); },
  trancado() { const id = this.on; for (const [p, n] of Fe.conta(id, this.c).M) if (!Fe.meu(id, p, n) && S.lv < FEI[id].P[p].op[n][2]) return [p, n]; return null; },
  faz() {
    const id = this.on, q = Fe.conta(id, this.c); if (!q.M.length || Fe.emObra(id)) return; const t = this.trancado(); if (t) { const o = FEI[id].P[t[0]].op[t[1]]; Obra.dica(`${o[0]} abre no nível ${o[2]}`); Snd.play('erro'); buzz(30); return; }
    if (!q.p) { Obra.marca(); Fe.poe(id, this.c); Snd.play('nivel'); buzz([12, 30, 12]); this.mostra(); this.tela(); return; } // tudo já era da pessoa: troca na hora, e dá para desfazer
    if (S.cash < q.p) { Snd.play('erro'); return; } const at = Fe.todo(id), c = this.c.split('').map((d, i) => d === at[i] ? 'x' : d).join(''); this.larga(); Obra.sai(true); (S.fep || (S.fep = {}))[id] = [c, q.p]; cash(-q.p, 'inv', { w: 'Reforma: ' + Fe.nm(id), x: 'Mão na Massa' }); S.st.spent = cent((S.st.spent || 0) + q.p); addXp(Math.round(4 + Math.pow(Real.era(q.p), 0.48) * 0.6)); refreshBld(); Canteiro.nova(Fe.chave(id));
  },
  // ---------- controle e controle remoto ----------
  pad(dt, J, D, passo, rx, ry, rm) {
    const E = this.el; if (rm) { Obra.alvo = null; Obra.anda(rx * rm * dt * 520, ry * rm * dt * 520); } if (D[6] || D[7]) Obra.zm = clamp(Obra.zm * (1 + (D[7] ? -1 : 1) * dt * 1.2), 0.8, 2.3); Pad.mao(0); Pad.lad = 'peca';
    if (J[4] || J[5]) { const n = FEI[this.on].P.length; this.clica('ab', (this.p + (J[5] ? 1 : n - 1)) % n); Pad.f = null; Pad.fs = ''; }
    if (!Pad.f || !Pad.f.isConnected || !E.contains(Pad.f)) { const L = Pad.itens(E); Pad.foca(L.find(e => Pad.sig(e) === Pad.fs) || E.querySelector('.rfc.on') || L[0], 1); } if (passo) Pad.anda(E, passo[0], passo[1]); Pad.ombros(E); Pad.anel(Pad.f && Pad.f.isConnected ? Pad.f : null);
    if (J[Pad.ok()] && Pad.f) Pad.aperta(Pad.f); else if (J[Pad.volta()]) this.fecha(1); else if (J[2]) this.clica('zera'); else if (J[9]) { if (Fe.conta(this.on, this.c).M.length) this.faz(); else this.fecha(1); }
  },
};
