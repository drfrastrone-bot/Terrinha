'use strict';
// ============================================================
// junta.js — junta na mesma fazenda o que duas pessoas fazem ao mesmo tempo, cada uma no seu aparelho (só no co-op)
// Mudança: [caminho, tipo, valor]. Caminho: nomes, e '#id' para um item de lista que tem id.
//   '|' marca a mais (mato cortado, pedra quebrada na mina): as marcas dos dois ficam · '=' passa a valer isto · '+' soma (dinheiro, celeiro…: os dois podem mexer na mesma hora) · '-' some · 'i' entra na lista (no fim, ou no começo com um quarto valor) · 'x' sai da lista · '*' a lista inteira
// O dono da fazenda manda o resultado; quem entrou manda só a diferença do que fez.
// ============================================================
const Junta = {
  // o que se soma em vez de trocar
  SOMA: new Set(['cash', 'fol', 'stock', 'st', 'mat', 'pt', 'dg', 'fin', 'obf', 'vz', 'lgp', 'flo']),
  soma(p) { const r = p[0], u = p[p.length - 1]; return this.SOMA.has(r) || (r === 'contracts' && u === 'k') || (r === 'veh' && (p[2] === 'cargo' || u === 'g')) || (r === 'casa' && p[1] === 'gu') || (r === 'cu' && u === 'r') || (r === 'sp' && u === 'prog') || (r === 'obz' && u === 'f') || (r === 'ban' && u === 'rec') || (r === 'comb' && u === 'l') || (r === 'qt' && u === 'a') || (r === 'cis' && (u === 'u' || u === 's')) || (r === 'cid' && (u === 'g' || u === 'n')) || (r === 'lj' && p[1] === 'q') || (r === 'dom' && u === 'n'); },
  copia: v => v !== null && typeof v === 'object' ? JSON.parse(JSON.stringify(v)) : v,
  ch: e => e !== null && typeof e === 'object' && e.id !== undefined ? '#' + e.id : JSON.stringify(e),
  obj: v => v !== null && typeof v === 'object',
  // ---------- o que mudou de a para b ----------
  // pula(caminho): não olhar para isto. so: quem manda é o dono, nada de soma
  dif(a, b, p, L, pula, so) {
    if (a === b) return; if (pula && pula(p)) return; if (b === undefined || (typeof b === 'number' && !Number.isFinite(b))) { if (a !== undefined && b === undefined) L.push([p, '-']); return; }
    if (Array.isArray(b)) { if (Array.isArray(a)) this.lista(a, b, p, L, pula, so); else L.push([p, '=', this.copia(b)]); return; }
    if (this.obj(b)) { if (!this.obj(a) || Array.isArray(a)) { L.push([p, '=', this.limpo(b, p, pula)]); return; } for (const k in b) this.dif(a[k], b[k], p.concat(k), L, pula, so); for (const k in a) if (b[k] === undefined && a[k] !== undefined && !(pula && pula(p.concat(k)))) L.push([p.concat(k), '-']); return; }
    if (!so && typeof b === 'number' && (typeof a === 'number' || a === undefined) && (this.soma(p) || ((p[0] === 'obz' || p[0] === 'obt') && a > 0 && b < 1 && b > a))) { const d = b - (a || 0); if (d) L.push([p, '+', Math.round(d * 1e6) / 1e6]); return; }
    if (!so && this.marca(p) && a !== undefined) { const m = this.une(a, b); if (m === b) { L.push([p, '|', b]); return; } }
    L.push([p, '=', b]);
  },
  marca: p => (p[0] === 'obz' && p[1] === 'm') || (p[0] === 'lav' && p[1] === 'q' && p.length === 3) || (p[0] === 'cis' && p[1] === 'k'),
  une(a, b) { if (typeof a === 'number' && typeof b === 'number') return a | b; if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return b; let s = ''; for (let i = 0; i < b.length; i++) s += a[i] > b[i] ? a[i] : b[i]; return s; },
  limpo(v, p, pula) { const o = this.copia(v); if (pula && !Array.isArray(o)) for (const k in o) if (pula(p.concat(k)) && p[0] !== 'veh') delete o[k]; return o; },
  lista(a, b, p, L, pula, so) {
    const n = b.length, A = a.map(this.ch), B = b.map(this.ch), id = b.some(e => this.obj(e) && e.id !== undefined) || a.some(e => this.obj(e) && e.id !== undefined), eq = A.length === B.length && A.every((k, i) => k === B[i]);
    if (eq) { if (id) b.forEach((e, i) => { if (this.obj(e)) this.dif(a[i], e, p.concat('#' + e.id), L, pula, so); }); return; }
    if (!id && a.length === n) { let m = 0; for (let i = 0; i < n; i++) if (A[i] !== B[i]) m++; if (m <= 2 || !this.obj(b[0])) { if (this.obj(b[0]) && !Array.isArray(b[0])) { b.forEach((e, i) => { if (A[i] !== B[i]) this.dif(a[i], e, p.concat(String(i)), L, pula, so); }); return; } if (n <= 16) { b.forEach((e, i) => { if (A[i] !== B[i]) L.push([p.concat(String(i)), '=', this.copia(e)]); }); return; } } }
    const cB = new Map(), cA = new Map(); for (const k of B) cB.set(k, (cB.get(k) || 0) + 1); for (const k of A) cA.set(k, (cA.get(k) || 0) + 1); const sai = [], fica = [], entra = [], tem = new Map(); A.forEach((k, i) => { const q = cB.get(k) || 0; if (q > 0) { cB.set(k, q - 1); fica.push(k); tem.set(k, (tem.get(k) || 0) + 1); } else sai.push(i); }); const ordem = []; B.forEach((k, i) => { const q = tem.get(k) || 0; if (q > 0) { tem.set(k, q - 1); ordem.push([k, i]); } else entra.push(i); });
    // só entradas no começo ou no fim, e o resto na mesma ordem: manda aos pedaços. Senão, a lista inteira
    const mesma = ordem.every(([k], i) => k === fica[i]), i0 = ordem.length ? ordem[0][1] : 0, i1 = ordem.length ? ordem[ordem.length - 1][1] : -1; if (!mesma || entra.some(i => i > i0 && i < i1) || sai.length + entra.length > Math.max(6, n * 0.6)) { L.push([p, '*', this.copia(b)]); return; }
    for (const i of sai) L.push([p, 'x', this.obj(a[i]) && a[i].id !== undefined ? '#' + a[i].id : A[i]]); for (const i of entra.filter(i => ordem.length && i < i0).reverse()) L.push([p, 'i', this.copia(b[i]), 1]); for (const i of entra.filter(i => !ordem.length || i > i1)) L.push([p, 'i', this.copia(b[i])]);
    if (id) { const M = new Map(a.map(e => [this.ch(e), e])); for (const [k, i] of ordem) if (this.obj(b[i]) && b[i].id !== undefined) this.dif(M.get(k), b[i], p.concat(k), L, pula, so); }
  },
  // ---------- aplicar uma mudança ----------
  RUIM: new Set(['__proto__', 'constructor', 'prototype']),
  poe(o, [p, t, v, ini], teto) {
    if (!Array.isArray(p) || !p.length || p.some(k => typeof k !== 'string' || this.RUIM.has(k))) return false; if (p[0] === 'pt' && Acerto.R[p[1]]) return true; /* prato da mata, de quem ainda está com o jogo antigo */ let q = o; for (let i = 0; i < p.length - 1; i++) { const k = p[i]; let x = this.filho(q, k); if (!this.obj(x)) { if (t === '-' || t === 'x' || k[0] === '#' || Array.isArray(q)) return false; x = q[k] = t === 'i' && i === p.length - 2 ? {} : {}; } q = x; }
    const u = p[p.length - 1]; if (Array.isArray(q) && u[0] === '#') { const i = q.findIndex(e => this.ch(e) === u); if (i < 0) return false; if (t === '=') q[i] = this.copia(v); else if (t === '-') q.splice(i, 1); return true; } if (Array.isArray(q) && !/^\d{1,4}$/.test(u)) return false;
    if (t === '=') { if (this.obj(v) && this.obj(q[u]) && Array.isArray(v) === Array.isArray(q[u])) this.concilia(q[u], v); else q[u] = this.copia(v); } else if (t === '|') { if (typeof v !== 'number' && typeof v !== 'string') return false; q[u] = q[u] === undefined ? v : this.une(q[u], v); } else if (t === '+') { if (!Number.isFinite(v)) return false; let n = (typeof q[u] === 'number' ? q[u] : 0) + v; if (p[0] === 'obz' && u !== 'f' || p[0] === 'obt') n = Math.min(0.99, n); else if (p[0] !== 'cash' && p[0] !== 'fin' && n < 0) n = 0; q[u] = Math.abs(n) < 1e-7 ? 0 : p[0] === 'cash' || p[0] === 'fin' ? cent(n) : Math.round(n * 1e6) / 1e6; if (p[0] === 'obf' && q[u] <= 0) delete q[u]; }
    else if (t === '-') { if (Array.isArray(q)) q.splice(+u, 1); else delete q[u]; } else if (t === '*') { if (Array.isArray(q[u])) this.concilia(q[u], v); else q[u] = this.copia(v); }
    else if (t === 'i') { if (!Array.isArray(q[u])) q[u] = []; const A = q[u]; if (this.obj(v) && v.id !== undefined && A.some(e => this.obj(e) && e.id === v.id)) return false; if (ini) A.unshift(this.copia(v)); else A.push(this.copia(v)); }
    else if (t === 'x') { if (!Array.isArray(q[u])) return false; const i = q[u].findIndex(e => this.ch(e) === v); if (i < 0) return false; q[u].splice(i, 1); } else return false; return true;
  },
  filho(q, k) { return Array.isArray(q) ? k[0] === '#' ? q.find(e => this.ch(e) === k) : q[+k] : q[k]; },
  // deixa dst igual a src sem trocar os objetos que já existem: o resto do jogo guarda referências para eles
  concilia(dst, src, p, pula) {
    p = p || []; if (Array.isArray(src)) { const M = new Map(); dst.forEach(e => { if (this.obj(e) && e.id !== undefined) M.set(e.id, e); }); const N = src.map((e, i) => { const x = this.obj(e) && e.id !== undefined ? M.get(e.id) : this.obj(e) && this.obj(dst[i]) && dst[i].id === undefined && Array.isArray(e) === Array.isArray(dst[i]) ? dst[i] : null; if (x) { this.concilia(x, e, p.concat(this.obj(e) && e.id !== undefined ? '#' + e.id : String(i)), pula); return x; } return this.copia(e); }); dst.length = 0; for (const e of N) dst.push(e); return dst; }
    for (const k of Object.keys(dst)) if (src[k] === undefined && !(pula && pula(p.concat(k)))) delete dst[k]; for (const k in src) { if (this.RUIM.has(k)) continue; if (pula && dst[k] !== undefined && pula(p.concat(k))) continue; const v = src[k], d = dst[k]; if (this.obj(v) && this.obj(d) && Array.isArray(v) === Array.isArray(d)) this.concilia(d, v, p.concat(k), pula); else if (d !== v) dst[k] = this.copia(v); } return dst;
  },
};
