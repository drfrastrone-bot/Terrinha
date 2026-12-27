'use strict';
// ============================================================
// pintar.js — cada móvel com a cor que a pessoa quiser: uma para o tecido ou a pintura, outra para a madeira
// S.casa.mv[i][5] = cor + madeira * 32. A posição 4 é da estampa (js/estampa.js), e fica vazia ('') nos outros móveis
// S.casa.gc = { móvel: [[estampa, cor]...] }: as cores dos que estão guardados, para voltarem iguais
// O modelo é desenhado de novo com outra tinta: Geo.tinge troca cada cor na hora em que a peça é montada (put, em js/kit.js)
// ============================================================
const CORT = [['', 'Original'], ['#fffaf0', 'Branco'], ['#f3dcb0', 'Creme'], ['#a9b0bd', 'Cinza'], ['#4a4a5c', 'Grafite'], ['#f4a3bd', 'Rosa'], ['#d9435a', 'Vermelho'], ['#ef8a3c', 'Laranja'], ['#f5c63c', 'Amarelo'], ['#8cc663', 'Verde-claro'], ['#3f8a6a', 'Verde'], ['#7cc4ec', 'Azul-claro'], ['#3a68b4', 'Azul'], ['#9a74d0', 'Lilás']];
const MADT = [['', 'Original'], ['#ecd0a0', 'Clara'], ['#d9a05a', 'Mel'], ['#8c4a30', 'Mogno'], ['#5a3a2a', 'Escura'], ['#f6efe2', 'Branca'], ['#6f8f7c', 'Verde antigo']];
// [cor principal (0 se não tem), madeira, muda também a luz] de cada móvel. Quem não está aqui não muda de cor
const CORM = {
  cama: [0x3f86c9, 1], casal: [0xe0567e, 1], camarei: [0x7a4ab0, 1], caminha: [0xe5533f, 1], roupeiro: [0, 1], comoda: [0x4a8fe0, 1], criado: [0, 1], beliche: [0x3fa66b, 1], penteadeira: [0xffe3ec], biombo: [0, 1], cabideiro: [0x4a7fc8, 1], bancobau: [0xe88aa6, 1],
  fogao: [0xffffff], lenha: [0xc8693a], geladeira: [0x7ab8c8], pia: [0, 1], filtro: [0, 1], cristaleira: [0, 1], mesa: [0xe5533f, 1], mesared: [PAL.white], cadeira: [0, 1], cadeirab: [0xe0567e], mesaxad: [0xe0403a, 1], banqueta: [0xe0403a, 1], ilha: [0x5a9a86, 1], armaereo: [0x5a9a86, 1], panelas: [0, 1], batedeira: [0xe88aa6], cafeteira: [0xc8283c], microondas: [0xffffff, 1],
  sofa: [0x4a9a8a], sofar: [0xd9607e], poltrona: [0xc8693a], balanco: [0x3fa66b, 1], rede: [0xe5533f, 1], centro: [0, 1], tv: [0, 1], estante: [0, 1], vitrola: [0, 1], piano: [0, 1], lareira: [0xa85a40, 1], aquario: [0, 1], costura: [0xf0629a, 1], escriv: [0, 1], puff: [0x8f4ab0], ventilador: [0x4a9a8a], diva: [0x4a7fc8, 1], suspensa: [0x7ed0c0, 1], pebolim: [0, 1], fliper: [0x7a4ac8], trenz: [0, 1], telesc: [0x3a5a9a, 1], caixasom: [0, 1], mesaj: [0, 1], aparador: [0x4a9a8a, 1], carrinho: [0xf0709f, 1], sanfona: [0xc8283c, 1], zabumba: [0xc8283c],
  banheira: [0xfffaf0], lavat: [0xe88aa6], vaso: [0xe88aa6], toalheiro: [0x4a9fd8, 1], cesto: [0x4a9fd8, 1], tapbanho: [0x7ed0c0], toalhas: [0x4a9fd8],
  planta: [0xd9764a], costela: [0xffffff], luminaria: [0xffe9b0, 0, 1], lampiao: [0, 1], bau: [0, 1], samamb: [0, 1], cactos: [0xd9764a], girass: [0x4a7fc8], orquid: [0xd870c8], bonsai: [0x3a5a9a], lava: [0xff7ab0, 0, 1], papelum: [0xfff0c8, 1, 1], porquinho: [0xf5a0b8, 1], ursao: [0xe0403a, 1],
  tapete: [0xe5533f], tapazul: [0x3f86c9], tapredondo: [0xe0567e], tapfelp: [0xfff3dc], tapsisal: [0, 1], tapestr: [0xffd23f], passad: [0xb03a48],
  quadro: [0, 1], relogio: [0, 1], espelho: [PAL.gold], prateleira: [0, 1], arandela: [PAL.gold], pendente: [0xd9764a], chapeus: [0, 1], neon: [0xff6ab0, 0, 1], mapam: [0, 1], lousa: [0, 1],
};
const Tinta = {
  _g: new Map(), parte: 0,
  hsl(c) { const r = (c >> 16 & 255) / 255, g = (c >> 8 & 255) / 255, b = (c & 255) / 255, M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m, l = (M + m) / 2, s = d ? d / (1 - Math.abs(2 * l - 1)) : 0; return { h: d ? ((M === r ? (g - b) / d + 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4) % 6) * 60 : 0, s, l, d }; },
  hex(h, s, l) { const a = s * Math.min(l, 1 - l), f = n => { const k = (n + h / 30) % 12; return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); }; return f(0) << 16 | f(8) << 8 | f(4); },
  longe: (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; },
  madeira(q) { return q.h > 19 && q.h < 36 && q.s > 0.34 && q.s < 0.76 && q.l > 0.13 && q.l < 0.75; },
  daCor(q, m) { return m.d < 0.2 && m.l > 0.78 ? q.d < 0.24 && q.l > 0.76 : q.d > 0.08 && q.l < 0.95 && this.longe(q.h, m.h) < 14; },
  // devolve a função que troca as cores de um móvel. nc e nm: quantas vezes cada uma valeu, para conferir a tabela
  troca(id, cod) {
    const R = CORM[id], T = CORT[cod % 32], W = MADT[cod >> 5], m = R[0] ? this.hsl(R[0]) : null, t = T && T[0] && m ? this.hsl(parseInt(T[0].slice(1), 16)) : null, w = W && W[0] && R[1] ? this.hsl(parseInt(W[0].slice(1), 16)) : null, w0 = this.hsl(PAL.wood), eu = this; eu.nc = eu.nm = 0;
    const um = (c, br) => { if (typeof c !== 'number') return c; const q = eu.hsl(c); if (m && (!br || R[2]) && eu.daCor(q, m)) { eu.nc++; if (!t) return c; const cl = m.d < 0.2 && m.l > 0.78; return eu.hex(t.h, clamp(t.s * (cl ? 1 : clamp(q.s / Math.max(0.1, m.s), 0.55, 1.15)), 0, 1), clamp(t.l + (q.l - m.l) * 0.95, 0.05, 0.97)); } if (R[1] && eu.madeira(q)) { eu.nm++; if (!w) return c; return eu.hex(w.h, clamp(w.s * clamp(q.s / w0.s, 0.7, 1.2), 0, 1), clamp(w.l + (q.l - w0.l) * 0.8, 0.06, 0.96)); } return c; };
    return (c, o) => { const br = o && o.glow > 0.9; return Array.isArray(c) ? c.map(x => um(x, br)) : um(c, br); };
  },
  tem: id => !!CORM[id], partes(id) { const R = CORM[id]; return R ? [R[0] ? 'c' : '', R[1] ? 'm' : ''].filter(Boolean) : []; },
  geo(id, cod) {
    cod = Math.max(0, cod | 0); if (!cod || !CORM[id]) return geo('mv_' + id); const k = id + ':' + cod, M = this._g; let g = M.get(k); if (g) { M.delete(k); M.set(k, g); return g; } const G = new Geo(); Geo.tinge = this.troca(id, cod); try { MODELS['mv_' + id](G); } finally { Geo.tinge = null; } g = G.build(); M.set(k, g); if (M.size > 90) { const [a, b] = M.entries().next().value; M.delete(a); b.dispose(); } return g;
  },
  // o quadradinho de cada cor na barra
  amostra(id, p, i) { if (i) return (p === 'c' ? CORT : MADT)[i][0]; const c = p === 'c' ? CORM[id][0] : PAL.wood; return '#' + c.toString(16).padStart(6, '0'); },
  de(e, p) { const n = e[5] | 0; return p === 'c' ? n % 32 : n >> 5; },
  poe(e, p, i) { const c = this.de(e, 'c'), m = this.de(e, 'm'), n = p === 'c' ? i + m * 32 : c + i * 32; if (e[4] === undefined) e[4] = ''; if (n) e[5] = n; else { e.length = Math.min(e.length, 5); if (!e[4]) e.length = 4; } },
  barra(e) {
    const id = e[0], L = this.partes(id); if (!L.length) return ''; const p = L[Math.min(this.parte, L.length - 1)], T = p === 'c' ? CORT : MADT, at = this.de(e, p);
    return (L.length > 1 ? `<div class="obpt">${L.map((q, i) => `<button data-o="mparte" data-id="${i}" class="${q === p ? 'on' : ''}">${q === 'c' ? 'Cor' : 'Madeira'}</button>`).join('')}</div>` : '') + `<div class="ocr">${T.map((q, i) => `<button data-o="mcor" data-id="${p + i}" class="${at === i ? 'on' : ''}" style="background:${this.amostra(id, p, i)}" aria-label="${q[1]}"></button>`).join('')}</div>`;
  },
  // o que chega de fora ou de uma fazenda com defeito: só o que serve
  limpa(c) { if (!c || typeof c !== 'object') return; const ob = v => !!v && typeof v === 'object' && !Array.isArray(v); if (c.gc !== undefined) { const g = {}; if (ob(c.gc)) for (const k of Object.keys(c.gc)) if (MOV[k] && Array.isArray(c.gc[k])) { const L = c.gc[k].filter(q => Array.isArray(q) && Number.isFinite(+q[1] || 0)).slice(0, 40).map(q => [String(q[0] || '').slice(0, 16), clamp(q[1] | 0, 0, 255)]); if (L.length) g[k] = L; } if (Object.keys(g).length) c.gc = g; else delete c.gc; } if (c.ce !== undefined) { if (Array.isArray(c.ce)) c.ce = c.ce.filter(k => typeof k === 'string').slice(0, 40); else delete c.ce; } if (c.rc !== undefined) c.rc = limpo(String(c.rc)).slice(0, 40); if (c.cb !== undefined) c.cb = clamp(c.cb | 0, 0, 233); if (c.dc !== undefined && !Number.isInteger(c.dc)) delete c.dc; if (Array.isArray(c.mv)) for (const e of c.mv) if (Array.isArray(e) && e.length > 4) { if (typeof e[4] !== 'string') e[4] = ''; if (e[5] !== undefined) e[5] = clamp(e[5] | 0, 0, 255); } },
  torta: c => !!c && typeof c === 'object' && ((c.gc !== undefined && (!c.gc || typeof c.gc !== 'object' || Array.isArray(c.gc) || Object.keys(c.gc).some(k => !Array.isArray(c.gc[k])))) || (c.ce !== undefined && !Array.isArray(c.ce))),
  // guardar e pôr de volta sem perder a cor
  guarda(c, e) { if (!e[4] && !e[5]) return; if (!c.gc) c.gc = {}; (c.gc[e[0]] = c.gc[e[0]] || []).push([e[4] || '', e[5] | 0]); },
  volta(c, e) { const L = c.gc && c.gc[e[0]]; if (!L || !L.length) return; const q = L.pop(); if (!L.length) delete c.gc[e[0]]; if (!Object.keys(c.gc).length) delete c.gc; if (!Array.isArray(q)) return; if (q[0] || q[1]) e[4] = String(q[0] || ''); if (q[1]) e[5] = q[1] | 0; },
};
Geo.tinge = null;
