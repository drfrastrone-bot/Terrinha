'use strict';
// ============================================================
// antigo.js — o jogo em navegadores antigos, como os das televisões (Chromium 69 em diante)
// Vem antes de tudo e só age quando falta alguma coisa: nos navegadores de hoje ele confere e vai embora.
// O estilo é relido e reescrito com o que o navegador entende. O que não tem tradução em estilo
// (:has, espaço entre itens de flex e proporção) é cuidado aqui, a cada mudança na página.
// ============================================================
const Antigo = (() => { try {
  const D = document, R = D.documentElement, cs = e => getComputedStyle(e), sabe = (p, v) => !!(window.CSS && CSS.supports && CSS.supports(p, v)), sel = s => { try { D.createElement('i').matches(s); return true; } catch (e) { return false; } };
  // ---------- o que falta ----------
  const F = { lados: !sabe('inset', '0'), conta: !sabe('width', 'min(1px,2px)'), duas: !sabe('background', 'linear-gradient(red 0 1px,blue 0)'), clip: !sabe('overflow', 'clip'), barra: !sabe('scrollbar-width', 'none') && !/Firefox/.test(navigator.userAgent), mistura: !sabe('color', 'color-mix(in srgb,red,blue)'), prop: !sabe('aspect-ratio', '1'), tem: !sel(':has(i)'), um: !sel(':is(i)'), foco: !sel(':focus-visible') };
  { // espaço entre itens de flex: só medindo
    const a = D.createElement('div'); a.style.cssText = 'position:absolute;display:flex;flex-direction:column;row-gap:1px;width:1px'; a.innerHTML = '<div></div><div></div>'; R.appendChild(a); F.vao = a.scrollHeight < 1; a.remove(); }
  // o contorno das letras por trás delas: o Chrome só aprendeu na mesma versão em que aprendeu light-dark()
  F.borda = /Chrom(e|ium)\/|TV Safari|SamsungBrowser/.test(navigator.userAgent) && !sabe('color', 'light-dark(red,blue)');
  F.foto = !Object.fromEntries; // o Chrome 69 mistura a foto nova com a anterior ao copiar um quadro 3D: chars.js lê os pontos direto
  if (!Object.fromEntries) Object.fromEntries = L => { const o = {}; for (const [k, v] of L) o[k] = v; return o; };
  if (!String.prototype.matchAll) String.prototype.matchAll = function (r) { const L = [], g = new RegExp(r.source, r.flags); let m; while ((m = g.exec(this))) { L.push(m); if (!m[0]) g.lastIndex++; } return L[Symbol.iterator](); };
  if (!Object.values(F).some(Boolean)) return { on: false, F, mede() { } };

  // ---------- reescrever o estilo ----------
  const T = [], tem = [], prop = [], medido = { width: new Set(), height: new Set() }; let vw = 9.6, vh = 5.4, est = null, ult = '';
  const fim = (s, i) => { let n = 0; for (; i < s.length; i++) { if (s[i] === '(') n++; else if (s[i] === ')' && !--n) return i; } return s.length - 1; }; // onde fecha o parêntese aberto em i
  const parte = (s, q) => { const L = []; let n = 0, a = 0; for (let i = 0; i < s.length; i++) { const c = s[i]; if (c === '(') n++; else if (c === ')') n--; else if (!n && (q === ' ' ? c === ' ' : c === q)) { if (i > a) L.push(s.slice(a, i).trim()); a = i + 1; } } if (a < s.length) L.push(s.slice(a).trim()); return L; };
  const junta = L => L.map(t => t.trim()).filter(Boolean);
  // resolve uma conta escrita, com + - * / ( ), Math.min, Math.max e K (de clamp). Sem Function(): o aplicativo da televisão não deixa montar código na hora
  const resolve = t => {
    const L = t.match(/[\d.]+|Math\.min|Math\.max|K|\S/g) || []; let i = 0; const n = () => {
      const c = L[i++]; if (c === '-') return -n(); if (c === '+') return n(); if (c === '(') { const v = e(); if (L[i++] !== ')') throw 0; return v; }
      if (c === 'K' || c === 'Math.min' || c === 'Math.max') { if (L[i++] !== '(') throw 0; const a = [e()]; while (L[i] === ',') { i++; a.push(e()); } if (L[i++] !== ')') throw 0; return c === 'K' ? Math.max(a[0], Math.min(a[1], a[2])) : c === 'Math.min' ? Math.min.apply(null, a) : Math.max.apply(null, a); }
      if (!/^(\d+\.?\d*|\.\d+)$/.test(c)) throw 0; return +c;
    }, m = () => { let v = n(); while (L[i] === '*' || L[i] === '/') v = L[i++] === '*' ? v * n() : v / n(); return v; }, e = () => { let v = m(); while (L[i] === '+' || L[i] === '-') v = L[i++] === '+' ? v + m() : v - m(); return v; };
    const v = e(); if (i < L.length) throw 0; return v;
  };
  // conta em pixels, quando dá para saber agora
  const conta = s => {
    let t = s.replace(/var\(--vw\)/g, '(' + vw + ')').replace(/var\(--vh\)/g, '(' + vh + ')'); for (let i; (i = t.indexOf('env(')) >= 0;) { const f = fim(t, i + 3), a = parte(t.slice(i + 4, f), ','); t = t.slice(0, i) + (a[1] || '0px') + t.slice(f + 1); }
    t = t.replace(/calc\(/g, '(').replace(/([\d.]+)(vmin|vw|vh)\b/g, (_, n, u) => '(' + n * (u === 'vw' ? innerWidth : u === 'vh' ? innerHeight : Math.min(innerWidth, innerHeight)) / 100 + ')').replace(/([\d.])px/g, '$1').replace(/clamp\(/g, 'K(').replace(/min\(/g, 'Math.min(').replace(/max\(/g, 'Math.max(');
    if (!/^[\d.\s+\-*/(),KMathinx]+$/.test(t)) return null; try { const n = resolve(t); return isFinite(n) ? Math.round(n * 100) / 100 + 'px' : null; } catch (e) { return null; }
  };
  const FN = /(^|[^a-z-])(min|max|clamp)\(/, contas = (p, v) => {
    const m = /^(min|clamp)\(/.exec(v), g = /^(width|height)$/.test(p) && m && fim(v, v.indexOf('(')) === v.length - 1; if (g && conta(v) === null) { const a = parte(v.slice(v.indexOf('(') + 1, -1), ','); return m[1] === 'min' ? `${p}:${a[0]};max-${p}:${a[1]}` : `${p}:${a[1]};min-${p}:${a[0]};max-${p}:${a[2]}`; }
    for (let q, k = 0; (q = FN.exec(v)) && k < 9; k++) { const i = q.index + q[1].length, a = v.indexOf('(', i), f = fim(v, a), t = v.slice(i, f + 1); v = v.slice(0, i) + (conta(t) || parte(v.slice(a + 1, f), ',')[q[2] === 'clamp' ? 1 : 0]) + v.slice(f + 1); } return p + ':' + v;
  };
  // contorno feito de sombras em volta da letra: a largura e a cor ficam em variáveis, como no estilo original. Cor transparente se soma onde as sombras se encontram, então cada uma sai mais fraca
  const NADA = '0 0 transparent', cor = c => { const m = /^rgba\((.+),\s*([\d.]+)\)$/.exec(c); return m ? `rgba(${m[1]},${(1 - Math.pow(1 - m[2], 0.4)).toFixed(3)})` : c; };
  const ANEL = (() => { const L = [], d = v => v ? `calc(var(--cw,0px)*${v / 4})` : '0'; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) if (Math.max(Math.abs(i), Math.abs(j)) === 2) L.push(`${d(i)} ${d(j)} var(--cc,transparent)`); return `text-shadow:${L.join()},var(--ts,${NADA})`; })();
  // cor com começo e fim no degradê (azul 0 40%): vira a mesma cor escrita duas vezes
  const degrade = v => { for (let i = 0; (i = v.indexOf('gradient(', i)) >= 0;) { const f = fim(v, i + 8), a = parte(v.slice(i + 9, f), ',').map(q => { const p = parte(q, ' '); return p.length === 3 && !/^(to|at|circle|ellipse|from)$/.test(p[0]) && !/^at$/.test(p[1]) && /^(-?[\d.]|calc)/.test(p[1]) && /^(-?[\d.]|calc)/.test(p[2]) ? `${p[0]} ${p[1]},${p[0]} ${p[2]}` : q; }).join(); v = v.slice(0, i + 9) + a + v.slice(f); i += 9; } return v; };
  const nomes = s => parte(s, ',').map(q => (/([.#][\w-]+)[^\s>+~]*$/.exec(q) || [])[1]).filter(Boolean); // a classe ou o nome de quem recebe a regra
  const decl = (d, corpo) => {
    const i = d.indexOf(':'); if (i < 0) return d; const p = d.slice(0, i).trim(); let v = d.slice(i + 1).trim(), imp = ''; if (/!important$/.test(v)) { imp = '!important'; v = v.slice(0, -10).trim(); } if (v.startsWith('url(')) return d;
    if (F.mistura && v.includes('color-mix(')) { const a = v.indexOf('color-mix('); v = v.slice(0, a) + 'rgba(20,10,30,.6)' + v.slice(fim(v, a + 9) + 1); }
    if (F.lados && p === 'inset') { const a = parte(v, ' '), [t, r = t, b = t, l = r] = a.map(x => F.conta && FN.test(x) ? contas('x', x).slice(2) : x); return `top:${t}${imp};right:${r}${imp};bottom:${b}${imp};left:${l}${imp}`; }
    if (F.duas && v.includes('gradient(')) v = degrade(v);
    if (F.clip && p === 'overflow') v = v.replace(/clip/g, 'hidden');
    if (F.borda && p === '-webkit-text-stroke') { const [w, ...c] = parte(v, ' '); return w === '0' ? `--cw:0px${imp};--cc:transparent${imp};${ANEL}${imp}` : `--cw:${F.conta && FN.test(w) ? contas('x', w).slice(2) : w}${imp};--cc:${cor(c.join(' ')) || '#000'}${imp};${ANEL}${imp}`; }
    if (F.borda && p === '-webkit-text-stroke-width') return `--cw:${v}${imp};${ANEL}${imp}`; if (F.borda && p === '-webkit-text-stroke-color') return `--cc:${cor(v)}${imp};${ANEL}${imp}`;
    if (F.borda && p === 'text-shadow') return `--ts:${v === 'none' ? NADA : v}${imp};${ANEL}${imp}`;
    return F.conta && FN.test(v) ? contas(p, v) + imp : p + ':' + v + imp;
  };
  const abre = s => { for (let i; (i = s.indexOf(':is(')) >= 0;) { const f = fim(s, i + 3); return [].concat(...parte(s.slice(i + 4, f), ',').map(q => abre(s.slice(0, i) + q + s.slice(f + 1)))); } return [s]; };
  const seletor = s => {
    let L = parte(s, ','); if (F.um && s.includes(':is(')) L = [].concat(...L.map(abre)); if (F.foco) L = L.map(q => q.replace(/:focus-visible/g, '.semfoco'));
    if (F.tem) L = L.map(q => { for (let i; (i = q.indexOf(':has(')) >= 0;) { const f = fim(q, i + 4), arg = q.slice(i + 5, f).trim(), nao = q.slice(0, i).endsWith(':not('), a = q.slice(0, nao ? i - 5 : i), base = !a || /[\s>+~]$/.test(a) ? a + '*' : a, k = base + '|' + arg; let n = tem.findIndex(t => t.k === k); if (n < 0) { n = tem.length; tem.push({ k, base, arg: ':scope ' + arg, c: 'tem-' + n }); } q = q.slice(0, i) + '.tem-' + n + (/#/.test(arg) ? ':not(#_)' : '') + q.slice(f + 1); } return q; });
    return L.join();
  };
  const regra = (s, corpo) => { // proporção: quem tem só a altura ganha largura, os outros ganham altura
    if (F.prop) { const m = /(?:^|;)\s*aspect-ratio:([^;!]+)/.exec(corpo); if (m) { const [a, b = 1] = m[1].split('/').map(Number), alt = /(?:^|;)\s*height:/.test(corpo) && !/(?:^|;)\s*width:/.test(corpo); prop.push({ s, r: a / b, alt }); } }
    let o = junta(parte(corpo, ';')).map(d => decl(d, corpo)).join(';'); if (F.conta) for (const p of ['width', 'height']) if (new RegExp('(^|;)\\s*' + p + ':(?!\\s*(min|clamp)\\()').test(corpo) && !new RegExp('(^|;)\\s*max-' + p + ':').test(corpo) && nomes(s).some(n => medido[p].has(n))) o += `;max-${p}:none`; // a largura nova não pode ficar presa ao limite da antiga
    if (F.barra && /scrollbar-width:none/.test(corpo)) return s + '{' + o + '}' + parte(s, ',').map(q => q + '::-webkit-scrollbar').join() + '{display:none}'; return s + '{' + o + '}';
  };
  const folha = t => { // lê regra por regra; blocos como @media entram de novo
    let o = '', i = 0; t = t.replace(/\/\*[^]*?\*\//g, ''); while (i < t.length) { const a = t.indexOf('{', i); if (a < 0) break; const s = t.slice(i, a).trim(); let n = 1, b = a + 1; for (; n && b < t.length; b++) { const c = t.charCodeAt(b); if (c === 123) n++; else if (c === 125) n--; } const c = t.slice(a + 1, b - 1); o += /^@(media|supports)/.test(s) ? s + '{' + folha(c) + '}' : /^@font-face/.test(s) ? s + '{' + c + '}' : /^@/.test(s) ? s + '{' + quadros(c) + '}' : regra(seletor(s), c); i = b; } return o;
  }, quadros = c => c.replace(/([^{}]+)\{([^{}]*)\}/g, (_, s, d) => s + '{' + junta(parte(d, ';')).map(x => decl(x, d)).join(';') + '}');
  const colhe = t => { t.replace(/([^{}]+)\{([^{}]*)\}/g, (_, s, c) => { for (const p of ['width', 'height']) if (new RegExp('(^|;)\\s*' + p + ':\\s*(min|clamp)\\(').test(c)) for (const n of nomes(s.trim())) medido[p].add(n); return ''; }); };
  // até o Chrome 85 o painel saía recortado no tamanho de antes da ampliação, e o calendário crescia sem fim: é o fim2
  const escreve = () => { tem.length = prop.length = 0; let o = F.foco ? ':focus{outline:0}' : '', fim2 = F.lados ? '#stage.tv{overflow:visible!important}.cad button{height:62px}' : ''; for (const t of T) o += folha(t); if (!est) { est = D.createElement('style'); D.head.appendChild(est); } est.textContent = o + fim2; for (const p of prop) p.s = p.s.replace(/::?(before|after)/g, ''); };
  for (const l of [...D.querySelectorAll('link[rel=stylesheet]')]) { try { const x = new XMLHttpRequest(); x.open('GET', l.href, false); x.send(); if (x.status && x.status !== 200) throw 0; T.push(x.responseText); l.disabled = true; l.remove(); } catch (e) { } }
  if (!/TV|Tizen|Web0S/i.test(navigator.userAgent)) { vw = innerWidth / 100; vh = innerHeight / 100; } ult = vw + ',' + vh; if (F.conta) T.forEach(colhe); escreve();

  // ---------- o que o estilo não resolve ----------
  const poe = (e, k, v) => { if (e.style[k] !== v) e.style[k] = v; }, item = e => { if (e.nodeType === 3) return e.nodeValue.trim() ? 1 : 0; if (e.nodeType !== 1) return 0; const s = cs(e); return s.display === 'none' || s.position === 'absolute' || s.position === 'fixed' ? 0 : 2; };
  const solto = (e, k) => { try { return e.computedStyleMap().get(k).toString() === 'auto'; } catch (x) { return false; } };
  const porcento = e => { try { const m = /^([\d.]+)%$/.exec(e.computedStyleMap().get('width').toString()); return m ? +m[1] : 0; } catch (x) { return 0; } };
  // vão entre itens: uma margem a mais em cada um, somada à que ele já tem
  // botão em grade só existe do Chrome 83 em diante: aqui ele vira flex, em coluna ou em linha
  function grades(L) {
    const B = []; for (const e of L) { if (e.tagName !== 'BUTTON' || !e.isConnected) continue; if (e._g) { for (const [q, k] of e._g) q.style[k] = ''; e._g = null; } const s = cs(e); if (s.display !== 'grid' && s.display !== 'inline-grid') { if (/flex/.test(s.display) && s.flexDirection === 'column' && s.alignItems === 'center') B.push([e]); continue; } const c = s.gridTemplateColumns; B.push([e, s.display === 'grid' ? 'flex' : 'inline-flex', c === 'none' ? [] : parte(c.replace(/repeat\((\d+),([^)]*(?:\([^)]*\))?[^)]*)\)/g, (_, n, t) => (t.trim() + ' ').repeat(n)), ' '), s.justifyItems, s.alignItems, s.alignContent, [...e.children].map(q => [q, cs(q).justifySelf])]); }
    for (const [e, d, c, ji, ai, ac, F2] of B) { const G = e._g = [], p = (q, k, v) => { G.push([q, k]); q.style[k] = v; }, meio = () => { p(e, 'alignItems', 'stretch'); for (const q of e.children) if (!/stretch/.test(q.style.alignSelf) && cs(q).alignSelf === 'auto') p(q, 'alignSelf', 'center'); }; if (!d) { meio(); continue; } p(e, 'display', d); for (const [q] of F2) if (cs(q).display === 'contents') { p(q, 'display', 'block'); p(q, 'minWidth', '0'); for (const z of q.children) p(z, 'display', 'block'); if (e.classList.contains('row')) p(e, 'minHeight', '72px'); } if (c.length > 1) { p(e, 'flexDirection', 'row'); p(e, 'alignItems', /normal|stretch/.test(ai) ? 'center' : ai); F2.forEach(([q], i) => { if (/fr/.test(c[i % c.length])) p(q, 'flex', '1 1 0'); else p(q, 'flexShrink', '0'); const a = cs(q).alignSelf; if (a === 'auto' && q.className === 'bdg') p(q, 'alignSelf', 'flex-start'); }); } else { p(e, 'flexDirection', 'column'); p(e, 'alignItems', /normal|legacy|stretch|auto/.test(ji) ? 'stretch' : ji); p(e, 'justifyContent', /normal|stretch/.test(ac) ? 'center' : ac); for (const [q, j] of F2) if (j === 'stretch') p(q, 'alignSelf', 'stretch'); if (ji === 'center') meio(); } }
  }
  function vaos(L) {
    grades(L); const P = []; for (const e of L) { if (e.nodeType !== 1 || !e.isConnected) continue; const s = cs(e); if (s.display !== 'flex' && s.display !== 'inline-flex') { if (e._v) limpa(e); continue; } const c = parseFloat(s.columnGap) || 0, r = parseFloat(s.rowGap) || 0; if (!c && !r) { if (e._v) limpa(e); continue; } P.push([e, s.flexDirection, s.flexWrap !== 'nowrap', r, c]); }
    for (const [e] of P) limpa(e); const W = [];
    for (const [e, d, quebra, r, c] of P) {
      const I = [...e.childNodes].map(q => [q, item(q)]).filter(q => q[1]), col = d[0] === 'c', inv = d.endsWith('reverse'), g = col ? r : c; e._v = [];
      if (quebra) { const s = cs(e), tira = (l, n) => { const m = parseFloat(s['padding' + l]); W.push(m >= n ? [e, e, 'padding' + l, m - n] : [e, e, 'margin' + l, parseFloat(s['margin' + l]) - n]); }; if (r) { tira('Top', r / 2); tira('Bottom', r / 2); } if (c && I.length > 1) { tira('Left', c / 2); tira('Right', c / 2); } for (const [q, t] of I) if (t === 2) { const z = cs(q); if (r) W.push([e, q, 'marginTop', parseFloat(z.marginTop) + r / 2], [e, q, 'marginBottom', parseFloat(z.marginBottom) + r / 2]); if (c && I.length > 1) W.push([e, q, 'marginLeft', parseFloat(z.marginLeft) + c / 2], [e, q, 'marginRight', parseFloat(z.marginRight) + c / 2]); const n = c && I.length > 1 ? porcento(q) : 0; if (n) W.push([e, q, 'width', `calc(${n}% - ${n * c / 100}px)`]); } continue; }
      if (!g) continue; const ini = col ? inv ? 'marginBottom' : 'marginTop' : inv ? 'marginRight' : 'marginLeft', out = col ? inv ? 'marginTop' : 'marginBottom' : inv ? 'marginLeft' : 'marginRight', css = k => k.replace(/[A-Z]/, x => '-' + x.toLowerCase());
      for (let i = 1; i < I.length; i++) { const [a, ta] = I[i - 1], [b, tb] = I[i]; if (tb === 2 && !solto(b, css(ini))) W.push([e, b, ini, parseFloat(cs(b)[ini]) + g]); else if (ta === 2 && !solto(a, css(out))) W.push([e, a, out, parseFloat(cs(a)[out]) + g]); }
    }
    for (const [e, q, k, v] of W) { e._v.push([q, k]); q.style[k] = typeof v === 'string' ? v : v + 'px'; }
  }
  function limpa(e) { for (const [q, k] of e._v || []) q.style[k] = ''; e._v = null; }
  // proporção escrita direto no elemento: o navegador joga fora, então fica anotada aqui
  function soltas(raiz) { for (const e of raiz.querySelectorAll('[style*="aspect-ratio"]')) if (!e._r) { const m = /aspect-ratio:\s*([\d.]+)(?:\s*\/\s*([\d.]+))?/.exec(e.getAttribute('style')); if (m) e._r = m[1] / (m[2] || 1); } for (const e of raiz.querySelectorAll('*')) if (e._r && e.offsetWidth) poe(e, 'height', Math.round(e.offsetWidth / e._r * 10) / 10 + 'px'); }
  function proporcoes(raiz) { soltas(raiz); for (const p of prop) { let L; try { L = raiz.querySelectorAll(p.s); } catch (e) { continue; } for (const e of L) { const w = e.offsetWidth, h = e.offsetHeight; if (p.alt) { if (h) poe(e, 'width', Math.round(h * p.r) + 'px'); } else if (w) poe(e, 'height', Math.round(w / p.r * 10) / 10 + 'px'); } } }
  function marcas() { for (const t of tem) { let L; try { L = D.querySelectorAll(t.base); } catch (e) { continue; } for (const e of L) { let v = false; try { v = !!e.querySelector(t.arg); } catch (x) { } if (e.classList.contains(t.c) !== v) e.classList.toggle(t.c, v); } } }
  let ob = null; function passa(M) {
    const V = new Set(), P = new Set(); let mexeu = false; for (const m of M) { const t = m.target; if (m.type === 'attributes') { mexeu = true; V.add(t); if (t.parentElement) V.add(t.parentElement); P.add(t); if (m.attributeName === 'class') for (const q of t.children) V.add(q); if (t.id && /^(stage|sheet|phone|ph|hud|obra|title|avo)$/.test(t.id)) for (const q of t.querySelectorAll('*')) V.add(q); continue; } if (t.nodeType === 1) V.add(t); for (const n of m.addedNodes) if (n.nodeType === 1) { mexeu = true; V.add(n); for (const q of n.querySelectorAll('*')) V.add(q); P.add(n.parentElement || n); } if (m.removedNodes.length) for (const n of m.removedNodes) if (n.nodeType === 1) mexeu = true; }
    if (F.tem && mexeu) marcas(); if (F.vao) vaos(V); if (F.prop) for (const e of P) if (e && e.isConnected) proporcoes(e); if (ob) ob.takeRecords();
  }
  const tudo = () => { if (!D.body) return; if (F.tem) marcas(); if (F.vao) vaos(D.body.querySelectorAll('*')); if (F.prop) proporcoes(D.body); if (ob) ob.takeRecords(); };
  const comeca = () => { tudo(); ob = new MutationObserver(passa); ob.observe(D.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'hidden'] }); };
  if (F.tem || F.vao || F.prop) { if (D.body) comeca(); else D.addEventListener('DOMContentLoaded', comeca); addEventListener('load', tudo); }
  return { on: true, F, tudo, mede(w, h) { vw = w / 100; vh = h / 100; const k = vw + ',' + vh; if (k === ult) return; ult = k; if (F.conta) escreve(); requestAnimationFrame(tudo); } }; // a tela mudou de tamanho
} catch (e) { return { on: false, F: {}, mede() { } }; } })(); // sem esta ajuda o jogo ainda abre
