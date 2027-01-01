'use strict';
// ============================================================
// estante.js — Arrumar do jeito novo (3.51)
//   Cord: a cor de cada enfeite, de cada luz e de cada pedaço de cerca.
//     S.lay.de[i][7] = cor + madeira * 20 (a posição 6 é da estampa e fica '' nos outros). S.lay.cc: a cor das cercas, casa a casa, no mesmo desenho de S.lay.ce
//     Enfeite novo que muda de cor: uma linha em Cord.R, com a cor principal (um número, ou a lista exata das cores que mudam) e 1 se tem madeira
//   Estante: o painel com os nichos. À esquerda os assuntos, em cima os filtros, e no resto as peças, cada uma no seu nicho com a etiqueta do preço
//     Assunto novo: uma linha em Estante.AS. Filtro novo: em Estante.FI. Quem monta os nichos de cada aba é Estante.L
// ============================================================
// madeira de enfeite e de cerca aceita também tinta. As sete primeiras são as dos móveis (js/pintar.js): não mude a ordem
const MADD = [...MADT, ['#a9b0bd', 'Cinza'], ['#3f3f4c', 'Preta'], ['#c93a4a', 'Vermelha'], ['#f4a3bd', 'Rosa'], ['#f5c63c', 'Amarela'], ['#3a68b4', 'Azul'], ['#7cc4ec', 'Azul-claro']];
const PEDC = [['', 'Original'], ['#fffaf0', 'Branca'], ['#ece0c8', 'Clara'], ['#dcb67c', 'Arenito'], ['#c8814f', 'Barro'], ['#a84f42', 'Tijolo'], ['#8fa06e', 'Musgo'], ['#6f8fa0', 'Azulada'], ['#5a6072', 'Ardósia'], ['#3f3f4c', 'Escura'], ['#f0a8bc', 'Rosa'], ['#e8c85a', 'Amarela'], ['#a98ad4', 'Lilás'], ['#8cc8e8', 'Azul-clara']];
const VIVC = [['', 'Sem flor'], ['#fff6ea', 'Flor branca'], ['#ffce3a', 'Flor amarela'], ['#f58ab0', 'Flor rosa'], ['#e2475a', 'Flor vermelha'], ['#b48ae0', 'Flor lilás'], ['#7cc4f0', 'Flor azul']];
const Cord = {
  R: {
    banco: [0, 1], mesa: [0xe5533f, 1], vaso: [0xd9764a], barril: [0, 1], caixote: [0, 1], correio: [0x3f86c9, 1], estrado: [0x2f7a5a, 1], espantalho: [[0xe5533f, 0xc23f30]], bandeiras: [0, 1], arco: [0xfffaf0], guardasol: [0xe5533f, 1], balanco: [0, 1], carroca: [0, 1], catavento: [0xe5533f, 1], coreto: [0xc8473a], bancoferro: [[0x353c4c, 0x272c38, 0x4b5468], 1], cavcard: [0, 1], caramanch: [0xf05aa8, 1], vagonete: [[0x4b5468, 0x272c38, 0x353c4c]],
    poste: [[0x24423b, 0x3f6a5e]], poste2: [[0x24423b, 0x3f6a5e]], lanterna: [0x3d4152], estaca: [0x3d4152], refletor: [0x3d4152], lampiao: [[0x24423b, 0x3f6a5e]], varal: [0, 1], relpraca: [[0x3f8068, 0x2f6652, 0x1f4a3c]], mesinhast: [[0xd9483b], 1],
    bengala: [0xe8453a], treno: [0xe8453a, 1], presepio: [0, 1], bonecon: [0xe8453a], barpesca: [0x2f86d8, 1], barcomida: [0xe5432f, 1], palco: [0, 1], arraial: [0, 1], correioel: [0xf0629a], mastro: [0xe5432f], balpneu: [0, 1], mesabolo: [0xc8302c, 1], lantpap: [0, 1],
    cone: [0xf28a2c], v_tambor: [0xf0762a], v_cavalete: [0xe5432f], v_posterua: [0x4a4f64], tanqueg: [0xe8483c], tanqueg2: [0xe8483c],
  },
  _g: new Map(), parte: 0,
  tem: id => !!Cord.R[id], partes(id) { const R = this.R[id]; return R ? [R[0] ? 'c' : '', R[1] ? 'm' : ''].filter(Boolean) : []; },
  T: p => p === 'c' ? CORT : MADD, de: (n, p) => p === 'c' ? (n | 0) % 20 : (n | 0) / 20 | 0, com: (n, p, i) => p === 'c' ? i + ((n | 0) / 20 | 0) * 20 : (n | 0) % 20 + i * 20, // 20, e não 32: número guardado na planta da fazenda vai até 400 (Copia.cerca)
  limpa: n => { n |= 0; return n > 0 && n % 20 < CORT.length && n / 20 < MADD.length ? n : 0; },
  // troca as cores de um modelo na hora em que ele é montado
  troca(R, cod) {
    const X = Tinta, L = Array.isArray(R[0]) ? new Set(R[0]) : null, r0 = L ? R[0][0] : R[0], T = CORT[cod % 20], W = MADD[cod / 20 | 0], m = r0 ? X.hsl(r0) : null, t = m && T && T[0] ? X.hsl(parseInt(T[0].slice(1), 16)) : null, w = R[1] && W && W[0] ? X.hsl(parseInt(W[0].slice(1), 16)) : null, w0 = X.hsl(PAL.wood), eu = this; eu.nc = eu.nm = 0;
    const um = (c, br) => { if (typeof c !== 'number') return c; const q = X.hsl(c); if (m && !br && (L ? L.has(c) : X.daCor(q, m))) { eu.nc++; if (!t) return c; const cl = m.d < 0.2 && m.l > 0.78, cz = m.d < 0.14; return X.hex(t.h, clamp(t.s * (cl || cz ? 1 : clamp(q.s / Math.max(0.1, m.s), 0.55, 1.15)), 0, 1), clamp(t.l + (q.l - m.l) * 0.95 - (cz && !cl && t.l > 0.5 ? 0.06 : 0), 0.05, 0.97)); } if (R[1] && X.madeira(q)) { eu.nm++; if (!w) return c; return X.hex(w.h, clamp(w.s * clamp(q.s / w0.s, 0.7, 1.2), 0, 1), clamp(w.l + (q.l - w0.l) * 0.8, 0.06, 0.96)); } return c; };
    return (c, o) => { const br = o && o.glow > 0.9; return Array.isArray(c) ? c.map(x => um(x, br)) : um(c, br); };
  },
  // o modelo n pintado, guardado para a próxima vez. f monta por conta própria; sem f, é o modelo com as cores trocadas
  guarda(k, f) { const M = this._g; let t = M.get(k); if (t) { M.delete(k); M.set(k, t); return t; } t = f(); M.set(k, t); if (M.size > 160) { const [a, b] = M.entries().next().value; M.delete(a); if (b.gg) b.gg.dispose(); } return t; },
  molde(n, tr, mais) { const G = new Geo(); Geo.tinge = tr; try { MODELS[n](G); } finally { Geo.tinge = null; } if (mais) mais(G); return G.tpl(); },
  tpl(n, e) { const c = e[7] | 0, R = this.R[e[0]]; return !c || !R || !MODELS[n] ? tpl(n) : this.guarda(n + ':' + c, () => this.molde(n, this.troca(R, c))); },
  geo(n, e) { const c = e[7] | 0; if (!c || !this.R[e[0]]) return geo(n); const t = this.tpl(n, e); return t.gg || (t.gg = tplGeo(t)); },
  // ---------- cercas ----------
  PC: t => t === 1 ? CORT : t === 3 ? VIVC : t === 4 ? PEDC : MADD,
  ORI: { 1: '#fffaf0', 2: '#cf9a63', 3: '#4f9a45', 4: '#aba596', 5: '#cf9a63' },
  cerca(n, t, c) {
    if (!c || !this.PC(t)[c]) return tpl(n); return this.guarda(n + ':' + c, () => {
      if (t === 1) return this.molde(n, this.troca([PAL.white], c)); if (t === 2 || t === 5) return this.molde(n, this.troca([0, 1], c * 20));
      if (t === 4) { const X = Tinta, w = X.hsl(parseInt(PEDC[c][0].slice(1), 16)), u = k => { if (typeof k !== 'number') return k; const q = X.hsl(k); return X.hex(w.h, w.s * 0.92, clamp(w.l + (q.l - 0.7) * 0.72, 0.06, 0.97)); }; return this.molde(n, k => Array.isArray(k) ? k.map(u) : u(k)); }
      const f = parseInt(VIVC[c][0].slice(1), 16), P = n === 'ce3p' ? [[-0.17, 0.62, 0.1, 0], [0.16, 0.34, 0.3, 1]] : [[0.27, 0.6, -0.14, 0], [0.4, 0.28, 0.28, 1], [0.4, 0.28, -0.28, 1]];
      return this.molde(n, null, g => P.forEach(([x, y, z, l]) => { if (l) { const s = z > 0 ? 1 : -1; g.b(0.19, 0.13, 0.05, x, y, z, f, { r: 0 }); g.b(0.07, 0.19, 0.05, x, y - 0.03, z, f, { r: 0 }); g.b(0.06, 0.06, 0.06, x, y + 0.04, z + 0.02 * s, 0xffe89a, { r: 0 }); } else { g.b(0.2, 0.05, 0.13, x, y, z, f, { r: 0 }); g.b(0.07, 0.05, 0.22, x, y, z, f, { r: 0 }); g.b(0.06, 0.06, 0.07, x, y + 0.02, z, 0xffe89a, { r: 0 }); } })); // cerca viva florida
    });
  },
  // ---------- a barrinha ----------
  bot: (o, T, at, or) => `<div class="ocr">${T.map((q, i) => i && q[0] === or ? '' : `<button data-o="${o}" data-id="${i}" class="${at === i || (!i && at > 0 && T[at] && T[at][0] === or) ? 'on' : ''}" style="background:${i ? q[0] : or}" aria-label="${q[1]}"></button>`).join('')}</div>`,
  barra(id, n) {
    const L = this.partes(id); if (!L.length) return ''; const k = Math.min(this.parte, L.length - 1), p = L[k], c = this.R[id][0], hex = v => '#' + (Array.isArray(v) ? v[0] : v).toString(16).padStart(6, '0');
    return (L.length > 1 ? `<div class="obpt">${L.map((q, i) => `<button data-o="dparte" data-id="${i}" class="${i === k ? 'on' : ''}">${q === 'c' ? 'Cor' : 'Madeira'}</button>`).join('')}</div>` : '') + this.bot('dcor', this.T(p), this.de(n, p), p === 'c' ? hex(c) : '#b07a4a');
  },
  escolhe(id, n, i) { const L = this.partes(id); return this.com(n, L[Math.min(this.parte, L.length - 1)], i); },
};

const Estante = {
  // assunto: [aba, ícone, nome, abas que moram nele]
  AS: [['fazer', 'martelo', 'Obras'], ['mover', 'mover', 'Mover', ['mover', 'modelo']], ['chao', 'chao', 'Chão', ['chao', 'vias']], ['cerca', 'cerca', 'Cercas'], ['arv', 'plantar', 'Plantas'], ['obj', 'estrela', 'Enfeites'], ['luz', 'lampada', 'Luzes'], ['festa', 'festa', 'Festas']],
  // filtros de cada aba. Os que começam com 'aba:' trocam de aba
  FI: {
    mover: [['', 'Construções'], ['r', 'Roças'], ['aba:modelo', 'Modelos']], modelo: [['aba:mover', 'Construções'], ['aba:mover:r', 'Roças'], ['', 'Modelos']],
    chao: [['', 'Pisos'], ['aba:vias', 'Ruas'], ['aba:vias:s', 'Placas']], vias: [['aba:chao', 'Pisos'], ['', 'Ruas'], ['s', 'Placas']],
    arv: [['', 'Todas'], ['a', 'Árvores'], ['m', 'Arbustos'], ['f', 'Flores'], ['p', 'Pedras']], obj: [['', 'Todos'], ['s', 'Sentar'], ['j', 'Jardim'], ['r', 'Roça'], ['o', 'Outros']], festa: [['n', 'Natal'], ['j', 'São João'], ['d', 'Datas']],
  },
  GO: { s: 'banco mesa tronco balanco bancoferro balpneu guardasol coreto', j: 'vaso arco lago estatua fonte arcoipe fontesab caramanch bandeiras vagonete', r: 'barril caixote fardo fardos espantalho carroca aboborao catavento galovento sinofaz estrado' },
  f: {}, _go: null, vz: 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==',
  grupo(d) { if (d.g === 'arv') return /^(fl|girass|horten)/.test(d.id) ? 'f' : /^rock/.test(d.id) ? 'p' : /^bush/.test(d.id) ? 'm' : 'a'; if (!this._go) { this._go = {}; for (const k in this.GO) for (const n of this.GO[k].split(' ')) this._go[n] = k; } return this._go[d.id] || 'o'; },
  // ---------- peças do painel ----------
  pic: k => `<img alt="" data-k="${k}" src="${Thumb.cache[k] || Estante.vz}">`,
  card(k, id, im, nm, sub, on, lk, ex) { const z = /<em class="zag.*?<\/em>/.exec(sub), n = String(nm).replace('Paralelepípedo', 'Paralele\u00ADpípedo'); if (z) sub = sub.replace(z[0], ''); return `<button class="oc ${on ? 'on' : ''} ${ex || ''}" data-o="${k}" data-id="${id}" ${lk ? 'disabled' : ''}><span class="ocn">${im}</span>${z ? z[0] : ''}<span class="oce"><b>${n}</b><small class="${lk ? 'lk' : ''}">${sub}</small></span></button>`; },
  // completa a última fileira e, se sobrar painel, mostra nichos vazios
  cheio(n) { const c = this.cols || 4; let t = (c - n % c) % c; while (n + t < c * 4) t += c; return '<i class="ocv"></i>'.repeat(t); },
  trilho(L, a) { $('ob-t').innerHTML = L.map(([k, ic, nm, eu]) => `<button data-o="aba" data-id="${k}" class="${k === a || (eu && eu.includes(a)) ? 'on' : ''}">${svg(ic)}<span>${nm}</span></button>`).join(''); },
  filtro(L, a, o) { const e = $('ob-f'); e.hidden = !L || !L.length; if (e.hidden) { e.innerHTML = ''; return; } const top = e.scrollLeft; e.innerHTML = L.map(([k, nm]) => `<button data-o="${o || 'ofi'}" data-id="${k}" class="${k === a ? 'on' : ''}">${nm}</button>`).join(''); e.scrollLeft = top; const b = e.querySelector('.on'); if (b) { const x = b.offsetLeft - e.offsetLeft; if (x < e.scrollLeft || x + b.offsetWidth > e.scrollLeft + e.clientWidth) e.scrollLeft = x - 20; } },
  poe(h, a, n) { const L = $('ob-l'), top = L.dataset.a === a ? L.scrollTop : 0; L.dataset.a = a; L.innerHTML = h + (n === undefined ? '' : this.cheio(n)); L.scrollTop = top; return [...L.querySelectorAll('img[data-k]')].filter(e => !Thumb.cache[e.dataset.k]); },
  // ---------- o que tem em cada aba ----------
  apaga: (id, nm, sub, on) => Estante.card('apaga', id, `<i class="ch0">${svg('lixo')}</i>`, nm, sub, on),
  deco(L) { const gua = d => S.dg && S.dg[d.id] || 0, T = Obra.tool; return L.map(d => { const n = gua(d), gr = Festa.gratis(d), lk = S.lv < d.lv && !n && !gr; return this.card('deco', d.id, this.pic('m:' + d.id), d.nm, n ? `<em class="gua1">${n > 1 ? n + ' guardados' : '1 guardado'}</em>` : gr ? 'Presente!' : lk ? 'Nível ' + d.lv : rs(d.p), T && T.k === 'deco' && T.id === d.id, lk); }); },
  L: {
    fazer(E, T) {
      const C = Zero.cartas(), M = MISSIONS[S.mi], mk = M && (M.k === 'obz_banca' && !Zero.calcada() ? 'obz_calcada' : M.k), out = C.map(o => { const an = Canteiro.em(o.id), pz = !an && Zero.preso(o.id), lk = S.lv < o.lv || !!pz, p = o.id === 'roca' ? o.p : Zero.preco(o), ag = Caminho.obra(o.id) || (M && (mk === 'obz_' + o.id || M.k === o.id)); return E.card('fazer', o.id, /^t:/.test(o.im) ? `<i class="ch0">${svg(o.im.slice(2))}</i>` : E.pic(o.im), o.nm, (ag ? '<em class="zag">Agora</em>' : '') + (an ? 'Em obra' : pz ? 'Venda na cidade' : lk ? 'Nível ' + o.lv : p ? rs(p) : 'Grátis'), Zero.pid === o.id && Zero.pondo, lk); });
      return [C.length ? '' : '<p class="op">Você construiu tudo o que dá para construir neste nível.</p>', out.concat(Obra.cartaTerra(E.card))];
    },
    mover(E, T, f) {
      const im = id => ({ garagem: 'v:picape:1', maquinas: 'v:trator:3', antena: 'm:antena' + (S.wifi || 1), heli: 'v:heli:0', patio: 'v:caminhao:1' })[id] || (/^placa/.test(id) ? 'm:outdoor' : 'm:' + (id === 'praca' ? 'floreira' : id === 'fogo' ? 'fogueira' : id === 'quintal' ? 'varalroupa' : id === 'plantio' ? 'muralp' : Sitio.modelo(id)) + (PARTES[id] && (Sitio.cor(id) || Sitio.cor2(id)) ? ':' + Sitio.cor(id) + ':' + Sitio.cor2(id) : '')), KP = Object.keys(PECAS).filter(id => (!PECAS[id].nova || S.fact[id]) && Livre.carta(id) && (PECAS[id].pl !== undefined) === (f === 'r'));
      const out = KP.map(id => { const q = PECAS[id], p = q.pl; return E.card('ver', id, p !== undefined ? `<i class="tal">${p + 1}</i>` : E.pic(im(id)), q.nm, p !== undefined ? S.plots[p] ? 'Sua' : 'À venda' : Fe.pode(id) ? 'Reformar' : PARTES[id] ? 'Lugar e cor' : 'Lugar', Obra.sel && Obra.sel.id === id); });
      if (f !== 'r') out.push(...Livre.guardadas().map(id => E.card('traz', id, E.pic(im(id)), PECAS[id].nm, '<em class="gua1">Guardada</em>'))); return ['', S.obz ? out : out.concat(Obra.cartaTerra(E.card))];
    },
    chao(E, T) { return ['', [E.apaga('chao', 'Grama', 'Apagar', T && T.k === 'chao' && !T.id), ...CHAOS.map((c, i) => c ? E.card('chao', i, `<i class="ch${i}"></i>`, c.nm, c.p ? rs(c.p) : 'Grátis', T && T.k === 'chao' && T.id === i) : '').filter(Boolean)]]; },
    vias(E, T, f) {
      const lg = Vias.liga(), R = lg ? null : Vias.plano0(1), cima = !lg ? `<button class="lig" data-o="ligar"><i class="ch0">${svg('caminhao')}</i><b>Ligar o pátio à avenida</b><small>${R ? 'Estrada de terra · ' + rs(R.p) : 'Abra espaço: a estrada tem três passos'}</small></button>` : ''; if (f === 's') return [cima, [E.apaga('deco', 'Recolher', 'Volta tudo', T && T.k === 'tira'), ...E.deco(DECO.filter(d => d.g === 'tanq' || d.g === 'via'))]];
      const L = [E.apaga('vias', 'Tirar rua', 'Volta tudo', T && T.k === 'vias' && !T.id), ...VIAS.map((c, i) => c ? E.card('vias', i, `<i class="vi${i}"></i>`, c.nm, rs(c.p), T && T.k === 'vias' && T.id === i) : '').filter(Boolean)]; if (S.lv >= PONTE.lv - 6 || S.ponte !== undefined) L.push(E.card('ponte', 0, E.pic('m:ponte'), S.ponte !== undefined ? 'Mudar a ponte' : 'Ponte sobre o rio', S.ponte !== undefined ? 'Outro ponto' : S.lv < PONTE.lv ? 'Nível ' + PONTE.lv : rs(PONTE.p), T && T.k === 'ponte', S.lv < PONTE.lv && S.ponte === undefined)); return [cima, L];
    },
    cerca(E, T) { const L = [E.apaga('cerca', 'Tirar cerca', 'Volta tudo', T && T.k === 'cerca' && !T.id), ...CERCAS.map((c, i) => c ? E.card('cerca', i, E.pic(i === 5 ? 'm:porteira' : 'm:mcerca' + i), c.nm, rs(c.p), T && T.k === 'cerca' && T.id === i) : '').filter(Boolean)]; if (Zero.tem('porteira')) L.push(E.card('cf', 0, E.pic(S.lay.cf === 1 ? 'm:cerca' : S.lay.cf === 2 ? 'm:portal' : 'm:cercaM'), 'Cerca da rua', ['De madeira', 'Branca', 'Sem cerca'][S.lay.cf || 0])); return ['', L]; },
    varios(E, T, f, a) { const gua = d => S.dg && S.dg[d.id] || 0, tr = d => S.lv < d.lv && !gua(d), L = DECO.filter(d => d.g === a && ((!d.cx && paraTi(d)) || gua(d)) && (!f || E.grupo(d) === f)).sort((x, y) => gua(y) - gua(x) || tr(x) - tr(y) || (a === 'luz' ? x.p - y.p : 0)); return ['', [E.apaga('deco', 'Recolher', 'Volta tudo', T && T.k === 'tira'), ...E.deco(L)]]; },
    festa(E, T, f) {
      const t = f === 'n' ? 1 : f === 'j' ? 2 : 0, rec = E.apaga('deco', 'Recolher', 'Volta tudo', T && T.k === 'tira'); if (!t) return ['<div class="ofh fano"><b>Datas do ano</b><small>Para enfeitar quando quiser. As datas estão na folhinha, ao lado da varanda.</small></div>', [rec, ...E.deco(DECO.filter(d => d.g === 'datas'))]];
      const q = FESTAS[t], n = Festa.n[t], ok = n >= FEMIN; return [`<div class="ofh f${t}"><b>${q.nm}</b><span>${Array.from({ length: FEMIN }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span><small>${ok ? 'Festa pronta! Visitas à noite e 25% mais clientes na banca.' : `${n ? 'Faltam ' + (FEMIN - n) : 'Junte ' + FEMIN} enfeites diferentes para a festa começar.`}</small></div>`, [E.card('fe', t, E.pic('m:feic' + t), q.luz, Festa.luz() === t ? 'Tirar' : rs(FELUZ), Festa.luz() === t), rec, ...E.deco(DECO.filter(d => d.g === q.k))]];
    },
    modelo() { return ['<p class="op">Escolha uma planta pronta e depois mude o que quiser. O que você pôs de enfeite, chão e cerca volta em dinheiro e material.</p>' + PLANTAS.map((p, i) => `<button class="om ${(S.lay.m || 0) === i ? 'on' : ''}" data-o="modelo" data-id="${i}"><img alt="" src="${miniPlanta(i)}"><b>${p.nm}</b></button>`).join(''), null]; },
  },
  fdef: a => a === 'festa' ? (Festa.epoca() === 2 ? 'j' : 'n') : '',
  painel() {
    const O = Obra, a = O.aba, ab = new Set(O.ABAS.map(q => q[0])), FI = (this.FI[a] || []).filter(([k]) => !k.startsWith('aba:') || ab.has(k.split(':')[1])), f = this.f[a] === undefined ? this.fdef(a) : this.f[a]; this.veste(); this.trilho(this.AS.filter(q => (q[3] || [q[0]]).some(k => ab.has(k)) || (q[0] === a)), a); this.filtro(FI.length > 1 ? FI : null, f);
    const [cima, L] = (this.L[a] || this.L.varios)(this, O.tool, f, a); O.fila = this.poe(cima + (L ? L.join('') : ''), a + f, L ? L.length : undefined); O.saldo(); if (a !== 'fazer' && !S.seen.est && !O.tool && !O.sel) this.conta();
  },
  // ---------- na primeira vez, um papel conta o que dá para fazer aqui. Qualquer botão fecha ----------
  conta() {
    if (document.querySelector('.obnv')) return; $('ob-dica').classList.remove('on'); setTimeout(() => $('ob-dica').classList.remove('on'), 0); const L = [['caixa', 'Tudo na estante', 'Escolha o assunto do lado e o tipo em cima.'], ['pincel', 'Cada peça com a sua cor', 'Toque em um enfeite, uma luz ou uma cerca e pinte.'], ['marcar', 'Um canto inteiro de uma vez', 'Toque em Marcar um canto e arraste por cima. Tudo muda junto de lugar, ou vira uma cópia.']], e = document.createElement('div'); e.className = 'obnv'; e.innerHTML = `<h3>Do seu jeito</h3>${L.map(([ic, t, x]) => `<p>${svg(ic)}<span><b>${t}</b>${x}</span></p>`).join('')}<button class="btn go" data-o="obok">Entendi</button>`; $('obra').insertBefore(e, document.querySelector('.ob-pe'));
  },
  fecha() { const e = document.querySelector('.obnv'); if (e) { e.remove(); S.seen.est = 1; } },
  clica(k, id) {
    this.fecha(); if (k === 'obok') { Snd.play('ui'); return true; } if (k !== 'ofi') return false; const O = Obra; Snd.play('ui'); if (id.startsWith('aba:')) { const [, a, f] = id.split(':'); O.aba = a; this.f[a] = f || ''; } else this.f[O.aba] = id; O.tool = null; O.limpaSel(); this.painel(); $('ob-l').scrollTop = 0; return true;
  },
  // ---------- a estante de madeira, pintada no tamanho certo ----------
  veste() { const e = document.querySelector('#obra aside'); if (!e) return; Pele.veste(e, ['estante', 0, 0, 0, 0, 9]); this.cols = +getComputedStyle(e).getPropertyValue('--obn') || 4;
    if (this.nu !== Pele.u) { this.nu = Pele.u; const s = Stage.el.style, p = (k, v) => s.setProperty('--' + k, v), G = this.G = Math.round(45 / Pele.u); p('pp-nic', Pele.url(this.nicho())); p('pp-nicv', Pele.url(this.nicho(0, 1))); p('pp-nics', Pele.url(this.nicho(1))); p('ngs', G + 3); p('ng', (G + 3) * Pele.u + 'px'); }
    const H = e.offsetHeight - 59, n = Math.max(2, Math.floor(H / 98)); e.style.setProperty('--och', clamp(H / (n + 0.05), 94, 116).toFixed(1) + 'px'); }, // as fileiras cabem inteiras, e um fio da próxima mostra que tem mais
  // nicho em cima e gaveta com a etiqueta embaixo. on: escolhido (a luz de dentro acesa); vz: vazio
  nicho(on, vz) {
    const P = Pele, G = vz ? 3 : this.G, W = 60, H = G + 40, g = P.nova(W, H), fu = P.id(on ? 'amar' : 'branca'); P.cx(g, 0, 0, W, H, (i, j, k) => { g.r[k] = P.id('viga'); g.a[k] = 255; g.z[k] = 0; g.t[k] = 5.1 + (P.n(i * 0.05, j * 0.6) - 0.5) * 1.3 + (j === 0 ? 1.4 : 0) - (j === H - 1 ? 3 : 0) + (i === 0 ? 0.8 : i === W - 1 ? -2.2 : 0); });
    const x = 3, y = 3, w = W - 6, h = H - G - 5; P.cx(g, x, y, w, h, (i, j, k) => { const a = i - x, b = j - y, A = w - 1 - a, so = Math.max(0, 1 - b / 9) * 2.6 + Math.max(0, 1 - a / 6) * 1.5 + Math.max(0, 1 - A / 3) * 0.6; g.r[k] = fu; g.a[k] = 255; g.z[k] = 0; g.t[k] = (on ? 5 : vz ? 3.1 : 5.1) - so - (b === h - 1 ? 1.4 : 0); });
    P.cx(g, x - 1, y + h, w + 2, 2, (i, j, k) => { g.t[k] = j === y + h ? 7.4 : 2.2; }); // a tábua onde a peça fica em pé
    if (!vz) { const Y = y + h + 3, L = H - Y - 2, pp = P.id('papel'); P.cx(g, x - 1, Y - 1, w + 2, L + 2, (i, j, k) => { g.t[k] = j === Y - 1 ? 1.6 : j === Y + L ? 6.6 : 3; }); P.cx(g, x, Y, w, L, (i, j, k) => { const a = i - x, b = j - Y; g.r[k] = on ? P.id('amar') : pp; g.t[k] = 5.3 + P.fibra(i, j) * 0.7 + (b === 0 ? -1.8 : b === 1 ? -0.4 : 0) - (a === 0 ? 0.9 : 0) - (b === L - 1 ? 0.8 : 0); }); }
    return g;
  },
};
// madeira de fora, o trilho dos assuntos mais escuro à esquerda e o fundo onde os nichos se encaixam
Pele.F.estante = (g, m) => {
  const P = Pele, { l, c, w, h, e } = m, el = document.querySelector('#obra aside'), t = Math.round((parseFloat(getComputedStyle(el).getPropertyValue('--obt')) || 58) / m.u); P.tabuado(g, l + 1, c + 1, w - 2, h - 2, 26, { s: 71, r: 'viga', t: 3.6 }); P.moldura(g, l, c, w, h, e, { s: 77, t: 4.8, pg: 0 });
  P.dentro(g, l + e, c + e, w - e * 2, h - e * 2, 0.9); P.pau(g, l + e + t, c + e - 1, 5, h - e * 2 + 2, { v: 1, r: 'viga', t: 5, s: 83, b: 1 }); P.esc(g, l + e + t + 5, c + e, 5, h - e * 2, i => 1.8 - i * 0.36); for (const x of [l + e / 2, l + w - e / 2]) for (const y of [c + e / 2, c + h - e / 2]) P.bola(g, x, y, 2.4, 'latao', 5, 1);
};
Obra.painel = function () { Estante.painel(); };
addEventListener('resize', () => setTimeout(() => { if (mode === 'obra' && !Colo.on) Obra.painel(); else if (mode === 'deco' && !Colo.on) Casa.painel(); }, 280));
