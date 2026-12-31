'use strict';
// ============================================================
// piso.js — o chão da fazenda na ponta do dedo.
// Em Arrumar, tocar em um caminho, em um piso, em uma rua ou em uma cerca escolhe o trecho inteiro, e a barrinha troca o tipo ou tira tudo.
//
// O chão que vem junto com cada construção (a frente da banca, o caminho da porteira, o pátio dos caminhões) é de graça e pode mudar:
//   S.lay.cor['k_' + id] — o piso escolhido: 1 terra, 2 calçada, 3 tijolinho, 4 madeira, 5 capim, 6 cimento e 7 asfalto (os dois últimos, só no pátio)
//   sem nada guardado, vale o de sempre
// No desenho do chão (Sitio.CH), 5 quer dizer "aqui é só capim": apaga o chão que viria junto com a construção.
// ============================================================
const Piso = {
  q: '', // de quem é o último ponto que Sitio.auto respondeu
  NM: { porteira: 'Caminho da porteira', banca: 'Frente da banca', posto: 'Frente das entregas', rancho: 'Terreiro do rancho', garagem: 'Piso da garagem', maquinas: 'Piso das máquinas', maqc: 'Caminho das máquinas', patio: 'Pátio dos caminhões' },
  LAJE: { garagem: 1, maquinas: 1, patio: 1 }, // piso inteiro, que cobre o que foi pintado antes de a construção chegar
  esc(id) { const v = S && S.lay && S.lay.cor && S.lay.cor['k_' + id]; return v >= 1 && v <= 7 ? v | 0 : 0; },
  padrao: id => id === 'garagem' && (Gar.b() === 1 || Gar.b() === 2) ? 1 : id === 'garagem' || id === 'maquinas' ? 2 : id === 'patio' ? [1, 6, 7][Patio.piso()] : 1,
  // o piso de agora: 0 é capim
  de(id) { if (id === 'patio') return Patio.pele(); const v = this.esc(id) || this.padrao(id); return v === 5 ? 0 : v > 4 ? this.padrao(id) : v; },
  pode(id, v) { return id !== 'patio' ? v <= 5 : v === 1 || (Patio.piso() > 0 && (v === 2 || v === 3 || v === 6)) || (Patio.piso() > 1 && v === 7); },
  tem(id) { return !!this.NM[id] && id !== 'maqc' && (id !== 'patio' || Patio.piso() > 0); }, // aparece como uma parte na barrinha da construção
  // onde a construção está agora, mesmo no meio do caminho, enquanto o dedo leva
  at(id) { const D = typeof Obra !== 'undefined' && Obra.drag; return D && D.n && D.s.t === 'p' && D.s.id === id ? D.n : Sitio.onde(id); },
  base(id) { const D = Obra.drag; if (!(D && D.n && D.s.t === 'p' && D.s.id === id)) return Livre.base(id); const p = Sitio.padrao(id); return D.n[0] === p[0] && D.n[1] === p[1] && !(D.n[2] | 0); },
  local(id, x, z) { const q = this.at(id); return rodaP(x - q[0], z - q[1], (4 - (q[2] | 0)) % 4); },
  // o que aparece: a é o chão que vem com a construção, c o que a pessoa pintou
  junta(a, c) { if (!a || c === 10 || c === 9) return Terreno.pele(c); const q = this.q; return c && (q && this.esc(q) || (c > 1 && a === 1 && !this.LAJE[q])) ? Terreno.pele(c) : a; },
  meioM: o => [FZ.x0 + (o % CW + 0.5) / 2, FZ.z0 + (((o / CW) | 0) + 0.5) / 2],
  dono(x, z) { return Sitio.auto(x, z) ? this.q : ''; },
  p: v => v && CHAOS[v] ? CHAOS[v].p : 0,
  // ---------- pincel ----------
  // o que guardar quando o pincel passa por um pontinho. -1 é o pátio de cimento ou de asfalto, que se muda inteiro
  pincel(o, t) {
    const [x, z] = this.meioM(o); if (Zero.tem('posto') && Patio.pele() > 5 && Patio.noChao(x, z)) return -1;
    const q = this.dono(x, z); if (!q) return t; if (t && t === this.de(q)) return 0; if (this.LAJE[q] && !this.esc(q) && t !== this.padrao(q)) this.abre(q); return t || 5;
  },
  guarda(id, v) { const c = Object.assign({}, S.lay.cor); if (v) c['k_' + id] = v; else delete c['k_' + id]; if (Object.keys(c).length) S.lay.cor = c; else delete S.lay.cor; },
  // piso inteiro que passa a aceitar pintura: o que estava escondido embaixo dele volta em dinheiro e material
  abre(id) { this.varre(id); this.guarda(id, this.padrao(id)); if (Obra.risco) Obra.risco.N = null; },
  // tira o que foi pintado no chão de uma construção. Devolve quantos pontinhos mudaram
  varre(id) {
    let n = 0; const N = new Array(16).fill(0), T0 = Mate.conta5('chao'); for (let o = 0; o < Sitio.CH.length; o++) { const c = Sitio.CH[o]; if (!c || Terreno.molhada(c)) continue; const [x, z] = this.meioM(o); if (this.dono(x, z) !== id) continue; N[c]++; Sitio.CH[o] = Sitio.CB[o] = 0; n++; }
    let v = 0; for (let c = 2; c < 16; c++) if (N[c] && c !== 5) { v += N[c] * this.p(c) / 4; if (!TRECHO.chao[c]) continue; const u = Mate.lotes('chao', c, T0[c]) - Mate.lotes('chao', c, T0[c] - N[c]); if (u) Mate.junta(TRECHO.chao[c][0], u); } if (v) this.dinheiro(-v); return n;
  },
  dinheiro(v) { v = cent(v); S.cash = cent(S.cash - v); S.fin.inv = cent(S.fin.inv + v); },
  // ---------- tocar e escolher ----------
  // o que está debaixo do dedo quando não é construção nem enfeite: cerca, rua, chão pintado ou caminho
  acha(ex, ey) {
    for (const h of [0.45, 0.2, 0]) { const [x, z] = Obra.chao(ex, ey, h), i = Math.floor(x - FZ.x0), j = Math.floor(z - FZ.z0); if (i < 0 || j < 0 || i >= FZ.w || j >= FZ.h) continue; const c = Sitio.CE[j * FZ.w + i]; if (c) return this.trecho('cerca', j * FZ.w + i); }
    const [x, z] = Obra.chao(ex, ey), i = Math.floor(x - FZ.x0), j = Math.floor(z - FZ.z0); if (i < 0 || j < 0 || i >= FZ.w || j >= FZ.h + 1) return null; if (j < FZ.h && Sitio.RU[j * FZ.w + i]) return this.trecho('vias', j * FZ.w + i);
    const a = Math.floor((x - FZ.x0) * 2), b = Math.floor((z - FZ.z0) * 2), o = b * CW + a, v = Sitio.chao(x, z); if (!v) return null; if (b < CHH && Sitio.CH[o] === v && this.pintado(o)) return this.trecho('chao', o); const q = this.dono(x, z); return q ? this.caminho(q) : null;
  },
  // o pontinho mostra o que a pessoa pintou, e não o chão da construção
  pintado(o) { const c = Sitio.CH[o]; if (!c || c === 5) return false; const [x, z] = this.meioM(o), a = Sitio.auto(x, z); if (tileAt(x, z) >= 0) return false; return !a || (this.junta(a, c) === c && !(a === c && !this.esc(this.q))); },
  // um trecho inteiro: tudo o que está ligado e é do mesmo tipo. A porteira de cerca liga dois lados, mas não muda junto
  trecho(k, o) {
    const A = k === 'cerca' ? Sitio.CE : k === 'vias' ? Sitio.RU : Sitio.CH, W = k === 'chao' ? CW : FZ.w, v = A[o], C = [], Q = [], V = new Set([o]), F = [o], bom = k === 'chao' ? n => (A[n] === v && this.pintado(n)) || (v === 10 && A[n] === 9) : k === 'cerca' ? n => v === 5 ? false : A[n] === v || A[n] === 5 : n => A[n] === v;
    while (F.length) { const n = F.pop(); if (A[n] === v) C.push(n); else if (v === 10) Q.push(n); /* a passarela não divide o lago */ const i = n % W; for (const [d, ok] of [[1, i < W - 1], [-1, i > 0], [W, 1], [-W, 1]]) { const m = n + d; if (!ok || m < 0 || m >= A.length || V.has(m) || !bom(m)) continue; V.add(m); F.push(m); } }
    return this.mede({ t: 't', k, v, C, o, Q });
  },
  caminho(id) { const C = []; for (let j = 0; j < CHH + SOBRA; j++) for (let i = 0; i < CW; i++) { const x = FZ.x0 + (i + 0.5) / 2, z = FZ.z0 + (j + 0.5) / 2; if (z < Patio.beiraR(x) && this.dono(x, z) === id) C.push(j * CW + i); } return this.mede({ t: 'k', id, k: 'chao', C }); },
  // quadradinhos de um metro para mostrar, e o retângulo em volta
  mede(s) { const M = new Set(), W = FZ.w; for (const o of s.C) M.add(s.k === 'chao' ? (((o / CW) | 0) >> 1) * W + ((o % CW) >> 1) : o); s.M = [...M]; let a = 1e9, b = 1e9, c = -1, d = -1; for (const m of s.M) { const i = m % W, j = (m / W) | 0; a = Math.min(a, i); c = Math.max(c, i + 1); b = Math.min(b, j); d = Math.max(d, j + 1); } s.F = [a, b, c, d]; s.nm = s.t === 'k' ? this.NM[s.id] : this.L(s.k)[s.v].nm; return s; },
  mostra(s) { // só o contorno: o piso novo fica à vista
    const W = FZ.w, V = new Set(s.M), cm = Obra.cm, o = _dm, c = this.co || (this.co = new THREE.Color(0xffe27a)); let n = 0; const p = (x, z, w, h) => { if (n >= 900) return; o.position.set(FZ.x0 + x, 0.075, FZ.z0 + z); o.rotation.set(-Math.PI / 2, 0, 0); o.scale.set(w / 0.92, h / 0.9, 1); o.updateMatrix(); cm.setMatrixAt(n, o.matrix); cm.setColorAt(n++, c); };
    for (const m of V) { const i = m % W, j = (m / W) | 0; if (!V.has(m - W)) p(i + 0.5, j, 1.16, 0.2); if (!V.has(m + W)) p(i + 0.5, j + 1, 1.16, 0.2); if (!i || !V.has(m - 1)) p(i, j + 0.5, 0.16, 1.2); if (i === W - 1 || !V.has(m + 1)) p(i + 1, j + 0.5, 0.16, 1.2); }
    o.scale.setScalar(1); o.rotation.set(0, 0, 0); cm.count = n; cm.instanceMatrix.needsUpdate = true; if (cm.instanceColor) cm.instanceColor.needsUpdate = true; cm.material.depthTest = true;
  },
  // ---------- quanto custa trocar um trecho ----------
  L: k => k === 'cerca' ? CERCAS : k === 'vias' ? VIAS : CHAOS,
  custo(s, b, C) {
    C = C || s.C; const L = this.L(s.k), T = TRECHO[s.k], n = C.length, u = s.k === 'chao' ? 4 : 1, a = s.v, p = cent(((b ? L[b].p : 0) - L[a].p) * n / u), N = Mate.conta5(s.k), m = {}; if (T[a]) Mate.soma(m, T[a][0], Mate.lotes(s.k, a, N[a] - n) - Mate.lotes(s.k, a, N[a])); if (b && T[b]) Mate.soma(m, T[b][0], Mate.lotes(s.k, b, N[b] + n) - Mate.lotes(s.k, b, N[b])); const g = {}; for (const k in m) if (m[k] > 0) g[k] = m[k]; return { p, m, g, f: Mate.falta(g) };
  },
  // troca o trecho escolhido; 0 tira
  muda(b, C) {
    const s = Obra.sel; if (!s || s.t !== 't') return; C = C || s.C; if (b === s.v) return; const q = this.custo(s, b, C); if (q.p > 0 && S.cash < q.p) { Obra.dica('Falta dinheiro: ' + rs(q.p)); Snd.play('erro'); buzz(30); return; } if (q.f) { Obra.dica(`Falta material: ${Mate.txt(q.f)}`); Snd.play('erro'); buzz(30); return; }
    Obra.marca(); Mate.junta(q.m, -1); this.dinheiro(q.p); const A = s.k === 'cerca' ? Sitio.CE : s.k === 'vias' ? Sitio.RU : Sitio.CH; for (const o of C) { A[o] = b; if (s.k === 'cerca') Sitio.CC[o] = 0; if (s.k === 'chao') Sitio.CB[o] = 0; } Sitio.grava(s.k === 'cerca' ? 'ce' : s.k === 'vias' ? 'ru' : 'ch'); Obra.O0 = null; Obra.aviso = 0;
    if (s.k === 'chao') Sitio.monta('c'), Sitio.pinta(); else Sitio.monta(s.k === 'cerca' ? 'c' : undefined); Snd.play(b ? 'terra' : 'colhe'); buzz(14); if (b) { Obra.sel = this.trecho(s.k, s.o); Obra.mostra(); Obra.barra(); } else Obra.limpaSel(); Obra.saldo();
  },
  // piso de uma construção: vem junto com ela, sem custo
  poe(id, v) {
    if (!this.pode(id, v)) { Obra.dica('Este piso libera com as melhorias do pátio'); Snd.play('erro'); return; } Obra.marca(); const n = this.varre(id); this.guarda(id, v === this.padrao(id) ? 0 : v); if (n) Sitio.grava('ch'); Sitio.monta('f'); Obra.aviso = 0;
    const s = Obra.sel; if (s && s.t === 'k') { if (v !== 5) Obra.sel = this.caminho(id); Obra.mostra(); } Obra.barra(); Obra.saldo(); Snd.play('terra'); buzz(14);
  },
  // ---------- a barrinha ----------
  FIG: { 1: 'ch1', 2: 'ch2', 3: 'ch3', 4: 'ch4', 5: 'ch0', 6: 'ch6', 7: 'ch7' }, NP: ['', 'Terra', 'Calçada', 'Tijolinho', 'Madeira', 'Capim', 'Cimento', 'Asfalto'],
  opcoes(id) { const on = this.esc(id) || this.padrao(id), L = (id === 'patio' ? [1, 2, 3, 6, 7] : [1, 2, 3, 4, 5]).filter(v => this.pode(id, v)); return `<div class="obpi">${L.map(v => `<button data-o="pk" data-id="${v}" class="${v === on ? 'on' : ''}" aria-label="${this.NP[v]}"><i class="${this.FIG[v]}"></i><small>${this.NP[v]}</small></button>`).join('')}</div>`; },
  barra(s) {
    const ok = `<button class="ob-b ok" data-o="larga" aria-label="Pronto">${svg('ok')}</button>`; if (s.t === 'k') return `<div class="tx"><b>${this.NM[s.id]}</b><small>Vem com a construção: trocar é grátis</small></div>${this.opcoes(s.id)}${ok}`;
    const cor = s.k === 'cerca' && this.pc, L = this.L(s.k), n = s.k === 'chao' ? Math.max(1, Math.round(s.C.length / 4)) : s.C.length, um = s.k === 'cerca' ? ['pedaço', 'pedaços'] : ['metro', 'metros'], op = L.map((c, i) => { if (!c || (s.k === 'cerca' && (i === 5) !== (s.v === 5) && s.v !== 5)) return ''; const q = i === s.v ? null : this.custo(s, i); return `<button data-o="pt" data-id="${i}" class="${i === s.v ? 'on' : ''}" aria-label="${c.nm}">${s.k === 'cerca' ? img(i === 5 ? 'm:porteira' : 'm:mcerca' + i) : `<i class="${s.k === 'vias' ? 'vi' + i : 'ch' + i}"></i>`}<small class="${q && (q.f || q.p > S.cash) ? 'no' : ''}">${!q ? c.nm : q.f ? 'Falta material' : q.p > 0 ? rs(q.p) : q.p < 0 ? 'Volta ' + rs(-q.p) : 'Grátis'}</small></button>`; }).join('');
    return `<div class="tx"><b>${L[s.v].nm}</b><small>${fmt(n)} ${um[n === 1 ? 0 : 1]}</small></div>${s.k === 'cerca' ? `<div class="obpt">${['Tipo', 'Cor'].map((t, i) => `<button data-o="tparte" data-id="${i}" class="${i === (cor ? 1 : 0) ? 'on' : ''}">${t}</button>`).join('')}</div>` : ''}${cor ? Cord.bot('ccor', Cord.PC(s.v), s.C.every(o => Sitio.CC[o] === Sitio.CC[s.o]) ? Sitio.CC[s.o] : -1, Cord.ORI[s.v]) : `<div class="obpi">${op}</div>`}${s.k === 'cerca' && s.v !== 5 ? `<button class="ob-b" data-o="porta" aria-label="Abrir uma porteira aqui">${img('m:porteira')}</button>` : ''}<button class="ob-b" data-o="ptira" aria-label="Tirar o trecho">${svg('lixo')}</button>${ok}`;
  },
  clica(k, v) { if (k === 'pk') { this.poe(Obra.sel.id, v); return true; } if (k === 'pt') { this.muda(v); return true; } if (k === 'ptira') { this.muda(0); return true; } if (k === 'porta') { this.muda(5, [Obra.sel.o]); return true; } if (k === 'tparte') { this.pc = v; Obra.barra(); Snd.play('ui'); return true; } if (k === 'ccor') { this.tinge(v); return true; } return false; },
  // cor da cerca: do trecho escolhido, ou da que está na mão
  pc: 0, tinge(v) { const s = Obra.sel, T = Obra.tool; if (s && s.t === 't' && s.k === 'cerca') { Obra.marca(); for (const o of s.C) Sitio.CC[o] = v; Obra.ulC['cerca' + s.v] = v; Sitio.grava('ce'); Sitio.monta('c'); Obra.saldo(); } else if (T && T.k === 'cerca') { T.cod = Obra.ulC['cerca' + T.id] = v; } else return; Obra.barra(); Snd.play('agua'); },
};
