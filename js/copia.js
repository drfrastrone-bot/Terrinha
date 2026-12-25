'use strict';
// ============================================================
// copia.js — cópia de segurança: a fazenda inteira em um código
// ============================================================
// Compressor pequeno (mistura de contextos + codificador aritmético). Só usa contas com
// inteiros, então o código feito em um aparelho abre igual em qualquer outro.
// IMPORTANTE: não mudar nada entre as marcas [v1]: códigos já guardados dependem disto.
const Codigo = (() => { // [v1]
  const SQT = [1, 2, 3, 6, 10, 16, 27, 45, 73, 120, 194, 310, 488, 747, 1101, 1546, 2047, 2549, 2994, 3348, 3607, 3785, 3901, 3975, 4022, 4050, 4068, 4079, 4085, 4089, 4092, 4093, 4094];
  const sq = d => { if (d > 2047) return 4095; if (d < -2047) return 0; const w = d & 127, i = (d >> 7) + 16; return (SQT[i] * (128 - w) + SQT[i + 1] * w + 64) >> 7; };
  let ST = null; const stT = () => { if (ST) return ST; ST = new Int16Array(4096); let p = 0; for (let x = -2047; x <= 2047; x++) { const v = sq(x); for (let i = p; i <= v; i++) ST[i] = x; p = v + 1; } for (let i = p; i < 4096; i++) ST[i] = 2047; return ST; };
  const BASE = '{"v":2,"farm":"Nossa Terrinha","made":true,"look":{"skin":1,"hair":0,"hc":1},"wear":{"hat":"palha","top":"xadrez","bottom":"jeans","shoes":"botina","face":"nada"},"own":["hat:nada","hat:palha","top:xadrez","bottom:jeans","shoes:botina","face:nada"],"cash":150,"xp":0,"lv":1,"day":1,"time":8,"rain":0,"rainNext":false,"sel":"trigo","plots":[1,0,0,0,0,0,0,0],"irr":[0,0,0,0,0,0,0,0],"barn":0,"house":0,"stand":0,"pen":0,"stock":{"trigo":4,"cenoura":3,"milho":2},"off":{},"pr":{"trigo":1.0312,"cenoura":0.9731,"milho":1.1204,"tomate":1,"morango":1,"cafe":1,"girassol":1,"abobora":1,"uva":1,"ovo":1,"leite":1,"la":1,"mel":1,"farinha":1,"queijo":1,"geleia":1},"tg":{"trigo":1,"cenoura":1,"milho":1},"hist":{"trigo":[1,1,1,1,1,1,1],"cenoura":[1,1,1,1,1,1,1],"milho":[1.02,0.98,1.11]},"veh":{"picape":1,"trator":1},"upg":{"regador1":1,"adubo":1},"animals":[{"type":"galinha","t":12,"id":"a1b2c3","rdy":0},{"type":"vaca","t":40,"id":"d4e5f6","rdy":1}],"fact":{},"staff":["ajudante","caixa"],"loans":[],"sp":[{"id":"raiz","prog":0,"done":1}],"fol":0,"posts":[],"postDay":0,"contracts":[{"id":"x","who":"padaria","it":"trigo","n":10,"pay":300,"d":3}],"cT":6,"msgs":[{"who":"cida","t":"Bem-vinda! Colha o trigo que está maduro.","d":1,"n":0}],"mi":3,"st":{"income":1200,"harvest":40,"crop_trigo":20,"play":1},"fin":{"in":{"banca":200},"out":{"sementes":50},"inv":0},"days":[{"d":1,"in":300,"out":100}],"best":0,"cel":"tatu1","capa":-1,"wifi":0,"plano":0,"px":-9.6,"pz":-5.5,"ts":1797960000000,"ach":0,"wall":0,"seen":{"noite":1,"cheio":1,"ap":{"mercado":1}},"set":{"tam":1,"av":1,"guia":1,"snd":1,"mus":1,"vib":1,"full":1,"q":"auto","zoom":1},"lay":{"m":1,"it":{"casa":[-24,-9]},"ch":"a120bca","ce":"a90b4","de":[["ipe1",-20.5,3.25,0,1,0],["flor2",-18.5,4,1.57,1,0]],"cor":{"casa":2},"fe":0},"av":[{"a":"mensagens","t":"Dia 1 fechado","x":"","d":1,"h":"20","n":0}],"T":"111111110000000000000000","C":"0000....1111........","G":"9999999900000000000000","W":"111100000000"}';
  function maquina(cod, ent, nb) { // cod: comprime `ent`; senão, abre `ent` até completar nb bytes
    const st = stT(), N = 6, H = 18, M = (1 << H) - 1, P = []; for (let i = 0; i < N; i++) P.push(new Uint16Array(1 << H).fill(32768)); const C = []; for (let i = 0; i < N; i++) C.push(new Uint8Array(1 << H));
    const W = new Int32Array(N * 256).fill(20000), hs = new Int32Array(N), X = new Int32Array(N), I = new Int32Array(N); let c1 = 0, c2 = 0, c3 = 0, c4 = 0, pal = 0;
    const ctx = () => { hs[0] = 0; hs[1] = c1 + 1; hs[2] = (c2 << 8 | c1) + 0x10000; hs[3] = (c3 << 16 | c2 << 8 | c1) ^ 0x5000000; hs[4] = (c4 << 24 | c3 << 16 | c2 << 8 | c1) ^ 0x33333; hs[5] = pal ^ 0x7000001; for (let i = 0; i < N; i++) hs[i] = Math.imul(hs[i] + i * 0x1003F, 0x2F0B4C47); };
    let c0 = 1, pr = 2048, wb = 0; const prev = () => { let d = 0; wb = c0 * N; for (let i = 0; i < N; i++) { let h = Math.imul(hs[i] ^ Math.imul(c0, 0x3D4D51CB), 0x2545F491); h = (h ^ h >>> 15) >>> 0; const j = I[i] = h & M; X[i] = st[P[i][j] >> 4]; d += (X[i] * W[wb + i]) >> 8; } pr = sq(d >> 8); if (pr < 1) pr = 1; if (pr > 4094) pr = 4094; };
    const upd = b => { const e = ((b << 12) - pr) * 6; for (let i = 0; i < N; i++) { W[wb + i] += (X[i] * e + 0x2000) >> 14; const j = I[i], n = C[i][j], p = P[i][j]; P[i][j] = b ? p + (((65535 - p) * TX[n]) >> 16) : p - ((p * TX[n]) >> 16); if (n < TX.length - 1) C[i][j]++; } c0 = c0 << 1 | b; if (c0 > 255) { const c = c0 & 255; c4 = c3; c3 = c2; c2 = c1; c1 = c; c0 = 1; pal = (c > 64 && c < 123 && c !== 91 && c !== 93) ? Math.imul(pal + c, 0x2F35 * 8) : c === 34 ? pal : (pal & ~255) + (c >= 48 && c < 58 ? 48 : c) | 0; ctx(); } };
    ctx(); for (const c of new TextEncoder().encode(BASE)) for (let k = 7; k >= 0; k--) { prev(); upd(c >> k & 1); }
    let x1 = 0, x2 = 0xffffffff; const out = []; const meio = () => { const r = x2 - x1; return x1 + Math.floor(r / 4096) * pr + (((r % 4096) * pr) >>> 12); };
    if (cod) { for (const c of ent) for (let k = 7; k >= 0; k--) { prev(); const b = c >> k & 1, m = meio(); if (b) x2 = m; else x1 = m + 1; upd(b); while (((x1 ^ x2) & 0xff000000) === 0) { out.push(x2 >>> 24); x1 = (x1 << 8) >>> 0; x2 = (x2 << 8 | 255) >>> 0; } } out.push(x1 >>> 24, x1 >>> 16 & 255, x1 >>> 8 & 255, x1 & 255); return Uint8Array.from(out); }
    let x = 0, q = 0; for (let i = 0; i < 4; i++) x = (x << 8 | (ent[q++] || 0)) >>> 0; for (let n = 0; n < nb; n++) { let c = 0; for (let k = 0; k < 8; k++) { prev(); const m = meio(), b = x <= m ? 1 : 0; if (b) x2 = m; else x1 = m + 1; upd(b); c = c << 1 | b; while (((x1 ^ x2) & 0xff000000) === 0) { x1 = (x1 << 8) >>> 0; x2 = (x2 << 8 | 255) >>> 0; x = (x << 8 | (ent[q++] || 0)) >>> 0; } } out.push(c); } return Uint8Array.from(out);
  }
  const TX = [32768, 21845, 16384, 13107, 10922, 9362, 8192, 7281, 6553, 5957, 5461, 5041, 4681, 4369, 4096, 3855, 3640, 3449, 3276, 3120, 2978, 2849, 2730, 2621];
  const AB = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/', soma = a => { let h = 0x811c9dc5; for (const c of a) h = Math.imul(h ^ c, 0x01000193); h ^= h >>> 13; return (h >>> 0).toString(36).toUpperCase().padStart(7, '0'); };
  const p64 = a => { let o = ''; for (let i = 0; i < a.length; i += 3) { const n = a[i] << 16 | (a[i + 1] || 0) << 8 | (a[i + 2] || 0); o += AB[n >> 18] + AB[n >> 12 & 63] + (i + 1 < a.length ? AB[n >> 6 & 63] : '') + (i + 2 < a.length ? AB[n & 63] : ''); } return o; };
  const d64 = s => { const o = []; let b = 0, n = 0; for (const c of s) { const v = AB.indexOf(c); if (v < 0) return null; b = (b << 6 | v) & 0xffffff; n += 6; if (n >= 8) { n -= 8; o.push(b >> n & 255); } } return Uint8Array.from(o); };
  return {
    faz(t) { const e = new TextEncoder().encode(t); return 'TERRINHA1.' + e.length.toString(36).toUpperCase() + '.' + p64(maquina(1, e)) + '.' + soma(e) + '.'; },
    // acha o código dentro de qualquer texto colado: devolve o conteúdo, '' se não há código ou null se veio incompleto
    abre(s) { const m = /TERRINHA1\.([0-9A-Z]{1,5})\.([A-Za-z0-9+\/]+)\.([0-9A-Z]{7})\./.exec(String(s).replace(/[\s\u200b-\u200d\u2060\ufeff]+/g, '')); if (!m) return /TERRINHA1/.test(s) ? null : ''; const nb = parseInt(m[1], 36), a = d64(m[2]); if (!a || nb > 400000) return null; const o = maquina(0, a, nb); return soma(o) === m[3] ? new TextDecoder().decode(o) : null; },
  };
})(); // [/v1]
const Copia = {
  // tudo o que chega por link ou por código passa por aqui antes de encostar no jogo: só entram chaves e textos simples, números de verdade e listas curtas.
  // Nome que todo objeto do JavaScript já tem (constructor, toString) sai: ele passaria por item que existe
  INTR: k => k.replace(/^\w{1,3}:/, '') in Object.prototype,
  limpa(v, p) {
    if (typeof v === 'string') return this.INTR(v) ? '' : v.replace(/[<>]/g, '').replace(/"/g, '”').slice(0, 4000); if (typeof v === 'number') return Math.abs(v) <= 1e15 ? v : 0; if (!v || typeof v !== 'object') return v; p = p || 0; if (p > 12) return null; // o NaN também vira 0
    if (Array.isArray(v)) return v.slice(0, 3000).map(x => this.limpa(x, p + 1)); const o = {}; for (const k of Object.keys(v).slice(0, 1500)) if (/^[\w:.|\-]{1,40}$/.test(k) && !this.INTR(k)) o[k] = this.limpa(v[k], p + 1); return o;
  },
  // lugar no mapa muito longe faria o jogo percorrer um vale sem fim, e a tela travava
  cerca(v) { return typeof v === 'number' ? clamp(v, -400, 400) : Array.isArray(v) ? v.map(x => this.cerca(x)) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).map(k => [k, this.cerca(v[k])])) : v; },
  cabe(o) { for (const k of ['lay', 'ofi', 'mp', 'ponte', 'px', 'pz']) if (o[k] !== undefined) o[k] = this.cerca(o[k]); if (o.casa && Array.isArray(o.casa.mv)) o.casa.mv = this.cerca(o.casa.mv); for (const [k, n] of [['animals', 200], ['sp', 40], ['loans', 40], ['staff', 60], ['contracts', 60], ['plots', 40], ['irr', 40]]) if (Array.isArray(o[k])) o[k] = o[k].slice(0, n); if (o.lv !== undefined) o.lv = clamp(+o.lv || 1, 1, 999); if (o.day !== undefined) o.day = clamp(+o.day || 1, 1, 1e6); return o; },
  le(t) { const j = Codigo.abre(t); if (!j) return j; try { return this.serve(JSON.parse(j)); } catch (e) { return null; } },
  // confere se é mesmo uma fazenda inteira; o que não serve vira null
  serve(o) { o = this.limpa(o); if (o && typeof o === 'object') this.cabe(o); const n = k => Number.isFinite(o[k]); if (!o || o.v !== 2 || !o.made || !n('cash') || !n('lv') || !n('day') || !n('mi') || !Array.isArray(o.plots) || typeof o.T !== 'string' || typeof o.C !== 'string' || typeof o.G !== 'string') return null; o.farm = String(o.farm || 'Nossa Terrinha').slice(0, 22); return o; },
  site: () => window.claude ? '' : ' (' + location.origin + location.pathname.replace(/index\.html$/, '') + ')',
  texto() { const o = pack(); for (const k of ['cop', 'copAv', 'px', 'pz']) delete o[k]; if (o.ban && o.ban.ex) o.ban.ex = o.ban.ex.slice(-8); return `🌱 Cópia da fazenda ${S.farm}\nDia ${S.day}, nível ${S.lv} · guardada em ${new Date().toLocaleDateString('pt-BR')}\n\nPara recuperar: copie esta mensagem inteira, abra o Terrinha${this.site()} e toque em "Fazendas" ou em "Já tenho uma", no menu inicial.\n\n${Codigo.faz(JSON.stringify(o))}`; },
  quando() { if (!S.cop) return ''; const d = new Date(S.cop), h = new Date(), n = Math.round((new Date(h.getFullYear(), h.getMonth(), h.getDate()) - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5); return n <= 0 ? 'hoje às ' + String(d.getHours()).padStart(2, '0') + 'h' + String(d.getMinutes()).padStart(2, '0') : n === 1 ? 'ontem' : 'há ' + n + ' dias'; },
  async copia(t) { try { await navigator.clipboard.writeText(t); return true; } catch (e) { } const a = document.createElement('textarea'); a.value = t; a.readOnly = true; a.style.cssText = 'position:fixed;left:0;top:0;width:2px;height:2px;opacity:.01;font-size:16px'; document.body.appendChild(a); a.focus({ preventScroll: true }); a.select(); a.setSelectionRange(0, t.length); let ok = false; try { ok = document.execCommand('copy'); } catch (e) { } a.remove(); return ok; },
  // caixa de texto fora do palco: serve para colar (ou para copiar, quando o navegador não deixa)
  caixa(o) {
    const b = $('colabox'), i = $('cb-i'); $('cb-t').textContent = o.t; $('cb-p').textContent = o.p; $('cb-ok').textContent = o.ok; i.value = o.v || ''; i.readOnly = !!o.v; Stage.hold = true; b.classList.add('on'); if (o.v || !Stage.touch) i.focus({ preventScroll: true }); if (o.v) { i.select(); i.setSelectionRange(0, o.v.length); }
    const fim = k => { const v = i.value; b.classList.remove('on'); i.blur(); i.value = ''; Stage.hold = false; b.onclick = i.onkeydown = null; scrollTo(0, 0); setTimeout(() => dispatchEvent(new Event('resize')), 250); if (k && o.f) o.f(v); };
    b.onclick = e => { const k = e.target.closest('[data-n]'); if (k) fim(k.dataset.n === 'ok'); else if (e.target === b) fim(false); }; i.onkeydown = e => { e.stopPropagation(); if (e.key === 'Escape') fim(false); };
  },
  // cartão com o retrato da fazenda visto de cima
  mapa(o, k0) {
    try {
      const ex = TERRAS.filter(t => o.terra && o.terra[t.id]), X0 = Math.min(-36, ...ex.map(t => t.x0)), Z0 = Math.min(-16.5, ...ex.map(t => t.z0)), FZ = { x0: X0, z0: Z0, w: 37 - X0, h: 19.5 - Z0 }, L = o.lay || {}, pl = PLANTAS[L.m] || PLANTAS[0], c = document.createElement('canvas'), k = k0 || 2, tem = id => !o.obz || id === 'casa' || (/^p\d+$/.test(id) ? !!o.plots[+id.slice(1)] : id === 'silo' ? !!(o.upg && o.upg.silo2) : LOC.fab[id] ? 1 : o.obz[id] >= 1); c.width = FZ.w * k; c.height = (FZ.h + 3) * k; const g = c.getContext('2d'), R = (x0, z0, x1, z1, col) => { g.fillStyle = col; g.fillRect(Math.round((x0 - FZ.x0) * k), Math.round((z0 - FZ.z0) * k), Math.max(1, Math.round((x1 - x0) * k)), Math.max(1, Math.round((z1 - z0) * k))); };
      const at = id => L.it && L.it[id] || pl.it[id] || PECAS[id].p, cor = q => { const v = L.cor && L.cor[q]; return (CORES[v == null ? pl.cor[q] || 0 : v] || CORES[0]).c; }, box = (id, col, b) => { if (!tem(id)) return; const [x, z, r] = at(id), f = rodaR(PECAS[id].f(), r | 0); R(x + f[0], z + f[1], x + f[2], z + f[3], b || '#3b1f10'); R(x + f[0] + 0.5, z + f[1] + 0.5, x + f[2] - 0.5, z + f[3] - 0.5, col); };
      R(FZ.x0, FZ.z0, FZ.x0 + FZ.w, FZ.z0 + FZ.h + 3, ex.length ? '#4f8a4c' : '#7dbb48'); if (ex.length) for (const t of [{ x0: -36, z0: -16.5, x1: 37, z1: 23 }, ...ex]) R(t.x0, t.z0, t.x1, t.z1 > 19 ? 23 : t.z1, '#7dbb48'); for (let i = 0; i < 60; i++) R(FZ.x0 + (i * 37 % 73), FZ.z0 + (i * 17 % 29), FZ.x0 + (i * 37 % 73) + 1.5, FZ.z0 + (i * 17 % 29) + 1, '#74b03f'); R(FZ.x0, FZ.z0 + FZ.h + 1, FZ.x0 + FZ.w, FZ.z0 + FZ.h + 3, '#6d7080');
      if (L.ch) { const A = new Uint8Array(CW * CHH), T = ['', '#dcae74', '#b9b3ab', '#c98a54', '#ddd6c8', '#a97c50']; Sitio.abre(L, 'ch', A); for (let j = 0; j < CHH; j++) for (let i = 0; i < CW; i++) if (A[j * CW + i]) R(-84 + i / 2, -40.5 + j / 2, -84 + (i + 1) / 2, -40.5 + (j + 1) / 2, T[A[j * CW + i]] || T[1]); } else for (const r of pl.ruas) R(...r, '#dcae74');
      if (L.ru) { const A = new Uint8Array(121 * 60); Sitio.dec(L.ru, A); A.forEach((v, q) => { if (v) R(-84 + q % 121, -40.5 + (q / 121 | 0), -83 + q % 121, -39.5 + (q / 121 | 0), VIAS[v].cs); }); } for (const [id, a, b] of [['garagem', 7, 2.5], ['maquinas', 5, 2]]) { if (!tem(id)) continue; const [x, z, r] = at(id), [p, q] = r & 1 ? [b, a] : [a, b]; R(x - p, z - q, x + p, z + q, '#ddd6c8'); } box('pasto', '#a4d862', '#ffffff');
      const PL = { trigo: '#f4c33c', cenoura: '#ff8f35', morango: '#e8493f', milho: '#ffe06a', tomate: '#d6402f', girassol: '#ffd23f', cafe: '#8a3b2a', abobora: '#ef8420', uva: '#8e4fc0', cana: '#b9b04a', cacau: '#d9701c', acai: '#4a2560', rosa: '#f0629a', melancia: '#2f8a3a', mandioca: '#b0774a', couve: '#f4f0e0' }; for (let p = 0; p < NP; p++) { if (p > 7 && !o.plots[p]) continue; const [xo, zo, ro] = at('p' + p), z = zo - (ro & 1 ? 8 : 0), x = xo; if (!o.plots[p]) { if (!o.obz) R(x, z, x + (ro & 1 ? 6 : 8), z + (ro & 1 ? 8 : 6), '#8cc655'); continue; } box('p' + p, '#8f5130', '#6b3a20'); for (let t = 0; t < 48; t++) { const i = p * 48 + t, q = o.C[i]; if (q === '.' || q === undefined) continue; const x0 = x + (ro & 1 ? t / 8 | 0 : t % 8), z0 = z + (ro & 1 ? t % 8 : t / 8 | 0); R(x0, z0, x0 + 1, z0 + 0.5, +o.G.slice(i * 2, i * 2 + 2) > 60 ? PL[(CROPS[parseInt(q, 36)] || CROPS[0]).id] || '#f4c33c' : '#4da43c'); } }
      box('casa', cor('casa')); box('celeiro', L.cor && L.cor.celeiro || pl.cor.celeiro ? cor('celeiro') : '#d2463a'); for (const id of ['moinho', 'queijaria', 'doceria', 'torrefacao', 'engenho', 'sucos', 'chocolateria']) if (o.fact && o.fact[id]) box(id, '#f0a030'); box('silo', '#c9ced8'); box('poco', '#6cc0e2'); box('banca', '#ffffff', '#e8493f');
      for (const e of L.de || pl.de) if (DECB[e[0]]) { if (DECB[e[0]].g === 'arv') R(e[1] - 0.7, e[2] - 0.7, e[1] + 0.7, e[2] + 0.7, { fl: '#ffd23f', ip: '#f08fb8' }[e[0].slice(0, 2)] || '#3f8f3f'); else if (e[0] === 'lago') R(e[1] - 1.8, e[2] - 1.2, e[1] + 1.8, e[2] + 1.2, '#4fb0dc'); }
      return c.toDataURL();
    } catch (e) { return ''; }
  },
  cartao(o) { const m = this.mapa(o); return `<div class="fzc">${m ? `<img alt="" src="${m}">` : ''}<b>${esc(o.farm)}</b><span>Dia ${+o.day} · nível ${+o.lv}</span><em>${rs(Math.round(+o.cash))}</em></div>`; },
  troca(h, o) { closeSheet(); sheet(h, o); },
  // --- guardar
  guarda() {
    const t = this.texto(), pode = !!navigator.share && !window.claude, feito = m => { S.cop = Date.now(); saveLocal(); Snd.play('meta'); const e = $('cp-m'); if (e) { e.innerHTML = svg('ok') + `<span>${m}</span>`; e.className = 'cpm on'; } };
    sheet(`<div class="duo cp"><div>${this.cartao(pack())}</div><div><h2>Guardar uma cópia</h2><p>A fazenda inteira vira um código. Com ele, você continua de onde parou em qualquer celular.</p>${pode ? '<button class="btn go" data-s="env">Enviar a cópia</button><button class="btn" data-s="cop">Copiar o código</button>' : '<button class="btn go" data-s="cop">Copiar o código</button><button class="btn" data-s="x">Fechar</button>'}<div class="cpm" id="cp-m"><span>${S.cop ? 'Última cópia: ' + this.quando() + '.' : 'Guarde em uma conversa do WhatsApp ou nas suas notas.'}</span></div></div></div>`, {
      c: 'xl', f: async k => {
        if (k === 'env') { try { await navigator.share({ text: t }); feito('Cópia enviada. Não apague a mensagem.'); return; } catch (e) { if (e && e.name === 'AbortError') return; } k = 'cop'; }
        if (k === 'cop') { if (await this.copia(t)) feito('Copiado! Agora cole em uma conversa ou nas notas.'); else this.caixa({ t: 'Seu código', p: 'Selecione tudo, copie e guarde.', v: t, ok: 'Já copiei', f: () => feito('Pronto. Guarde bem esse código.') }); }
      }
    });
  },
  // --- trazer de volta
  antes() { try { const o = JSON.parse(localStorage.getItem('terrinha-antes') || 'null'); return o && o.made ? o : null; } catch (e) { return null; } },
  traz(erro) {
    const a = this.antes(); this.troca(`<div class="cpt"><h2>Trazer sua fazenda</h2><p>Copie a mensagem inteira da cópia que você guardou. Depois toque no botão.${Nuvem.on ? ' O link da fazenda também serve.' : ''}</p>${erro ? `<div class="cpm er"><span>${erro}</span></div>` : ''}<button class="btn go" data-s="cola">Colar o código</button><div class="two"><button class="btn" data-s="x">Cancelar</button><button class="btn" data-s="mao">Colar em uma caixa</button></div>${a ? `<button class="lk" data-s="antes">Voltar para ${esc(a.farm)}, dia ${+a.day}</button>` : ''}</div>`, {
      f: async k => {
        if (k === 'antes') { this.confere(a, a._c); return; }
        if (k === 'cola') { let t = null; try { t = await navigator.clipboard.readText(); } catch (e) { } if (t !== null) { this.tenta(t); return; } }
        this.caixa({ t: 'Cole a mensagem aqui', p: 'Toque e segure dentro da caixa e escolha Colar.', ok: 'Procurar', f: v => this.tenta(v) });
      }
    });
  },
  tenta(t) { const c = Nuvem.on && Nuvem.acha(t); if (c) { this.pelaNuvem(c); return; } const o = this.le(t); if (o) this.confere(o); else { Snd.play('erro'); this.traz(o === null ? 'O código veio incompleto. Copie a mensagem inteira, até o ponto final.' : 'Não achei um código no que você colou. Copie a mensagem inteira da cópia.'); } },
  async pelaNuvem(c) { closeSheet(); sheet('<div class="cpt"><h2>Procurando sua fazenda</h2><p>Só um instante…</p></div>', { lock: true }); let d; try { d = await Nuvem.busca(c); } catch (e) { this.traz('Sem internet agora. A fazenda continua guardada: tente de novo daqui a pouco.'); return; } if (d) this.confere(d.save, c, d.vez); else this.traz('Não achei uma fazenda nesse link. Copie o link inteiro.'); },
  // c: a chave da nuvem, quando a fazenda veio de lá; vez: a versão que foi lida
  confere(o, c, vez) {
    this.troca(`<div class="duo cp"><div>${this.cartao(o)}</div><div><h2>Achei a fazenda!</h2><p>${S.made ? `Ela entra no lugar de <b>${esc(S.farm)}</b> (dia ${S.day}, nível ${S.lv}), que fica guardada neste aparelho.` : 'É só confirmar para continuar de onde você parou.'}</p><button class="btn go" data-s="ok">Trazer esta fazenda</button><button class="btn" data-s="x">Cancelar</button></div></div>`, { lock: true, c: 'xl', f: k => { if (k === 'ok') this.aplica(o, c, vez); } });
  },
  aplica(o, c, vez) {
    const velha = S.made ? pack() : null, abre = mode === 'title'; if (velha && Nuvem.chave) velha._c = Nuvem.chave; o = JSON.parse(JSON.stringify(o)); o.ts = Date.now(); o.cop = Date.now(); delete o.px; delete o.pz; delete o._c; Cloud.conflict = false; closeSheet();
    try { applySave(o); } catch (e) { try { applySave(Cofre.conserta(o)); } catch (x) { applySave(velha); Snd.play('erro'); this.traz('Não consegui abrir essa cópia. Sua fazenda atual continua igual.'); return; } }
    if (velha) try { localStorage.setItem('terrinha-antes', JSON.stringify(velha)); } catch (e) { } if (Nuvem.on) { if (c && c !== Nuvem.chave) Nuvem.usa(c, vez); else if (!c && velha && velha.farm !== o.farm) Nuvem.solta(); } Cofre.marca(); saveLocal(); saveCloud(true); if (abre) titleInfo(); else stepCam(0, true);
    Snd.play('nivel'); sheet(`<div class="cpt"><h2>Que bom te ver de novo!</h2><p><b>${esc(S.farm)}</b> está do jeitinho que você deixou.</p><button class="btn go" data-s="vai">Continuar</button></div>`, { lock: true, f: () => { closeSheet(); if (abre) enter(); } });
  },
  // lembrete discreto, no máximo uma vez por dia, para quem só tem a fazenda neste aparelho
  lembra() { if (Duo.socio()) return; if (Nuvem.on) { Nuvem.lembra(); return; } if (mode !== 'play' || Cloud.doc || !S || !S.made || S.day < 3) return; const a = Date.now(); if (a - (S.cop || 0) < 6 * 864e5 || a - (S.copAv || 0) < 864e5) return; S.copAv = a; note({ app: 'ajustes', t: 'Proteja sua fazenda', x: 'Toque e guarde uma cópia', f: () => this.guarda() }); },
};
setInterval(() => Copia.lembra(), 15000);
$('t-play').addEventListener('click', () => { if (!window.claude && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { }); });
