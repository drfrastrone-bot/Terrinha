'use strict';
// ============================================================
// cesto.js — o cesto do vô Firmino: a pessoa leva a colheita até a cidade e vende no balcão, em pessoa (3.64)
//   Em fazenda que começa do zero, a banca da estrada não vem logo. Depois da primeira venda, a Vó Cida traz o cesto (uma cena do Ensina), e a cidade
//   precisa conhecer a colheita antes: a banca só abre para construir depois de Cesto.META produtos vendidos lá. É o que Cesto.falta() responde
//   Cabe pouco, e por isso a pessoa escolhe o que levar. Preço cheio, como na caçamba. Pode ir a pé, de ônibus ou de bicicleta
//   Fazenda que já existia não tem S.ces nem S.sem: a banca dela continua como estava
// S.ces = { q: { trigo: 8 } o que está no cesto }. É da fazenda. Quem está com ele na mão é Cesto.meu(): no jogo a dois, só quem pegou
// ============================================================
IC.cesto = icPx(['....xxxx....', '..xx....xx..', '.x........x.', '.x........x.', 'xxxxxxxxxxxx', 'xxxxxxxxxxxx', '.x.xx.xx.x..', '.xx.xx.xx.x.', '.x.xx.xx.xx.', '.xx.xx.xx.x.', '..xxxxxxxx..', '............']);
{
  const pa = [0xa8703a, 0xdca85e];
  // vime trançado: a borda grossa, duas cintas escuras, o pano xadrez e a alça de um lado ao outro
  model('ct_cesto', g => {
    g.push(0, 0, 0, 0, 1); g.c(0.42, 0.33, 0.34, 0, 0, 0, pa, { seg: 18, sz: 0.74 }); for (const y of [0.08, 0.2]) g.c(0.385 + y * 0.1, 0.38 + y * 0.1, 0.045, 0, y, 0, 0x8a5428, { seg: 18, sz: 0.745 }); g.c(0.455, 0.455, 0.06, 0, 0.32, 0, 0xe8bc74, { seg: 18, sz: 0.76 }); g.c(0.4, 0.4, 0.02, 0, 0.365, 0, 0xfff6ea, { seg: 18, sz: 0.74 });
    for (let i = -3; i <= 3; i++) for (let j = -2; j <= 2; j++) { const x = i * 0.11, z = j * 0.11; if ((x / 0.38) ** 2 + (z / 0.27) ** 2 > 0.82 || (i + j) & 1 && (i & 1)) continue; if (!((i & 1) && (j & 1))) g.b(0.11, 0.008, 0.11, x, 0.382, z, (i & 1) || (j & 1) ? 0xee9a8c : 0xd8483a, { r: 0 }); } // o xadrez do pano
    for (let i = 0; i < 4; i++) { const s = i < 2 ? -1 : 1, z = i % 2 ? 0.2 : -0.12; g.b(0.13, 0.15, 0.03, s * 0.36, 0.24, z + 0.02, i % 2 ? 0xd8483a : 0xfff6ea, { r: 0, ry: s * 1.1 }); } for (const x of [-0.16, 0.06]) g.b(0.1, 0.15, 0.03, x, 0.24, 0.325, x < 0 ? 0xd8483a : 0xfff6ea, { r: 0 });
    for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI; g.push(Math.cos(a) * 0.43, 0.34 + Math.sin(a) * 0.36, 0, 0, 1, 0, a - Math.PI / 2); g.b(0.15, 0.06, 0.07, 0, 0, 0, i % 2 ? 0xc08a4a : 0xe0b068, { r: 0 }); g.pop(); } g.pop(); g.ao(0.4, 0.9);
  });
}
const Cesto = {
  CAB: 12, META: 36, com: 0, g: null, k: '', m: null, mk: '', sel: {},
  existe: () => !!(S && S.ces && !Visita.on), // com o cesto já entregue
  q: () => S && S.ces && S.ces.q || {}, n() { let n = 0; const q = this.q(); for (const k in q) n += q[k]; return n; },
  meu() { return this.existe() && this.n() > 0 && (!Duo.on || this.com === 1); },
  // ---------- a banca espera a cidade conhecer a colheita ----------
  falta() { return S && S.obz && S.sem && !(S.obz.banca > 0) ? Math.max(0, this.META - (S.st.citySale || 0)) : 0; },
  motivo() { const n = this.falta(); return n ? `Venda mais ${n} produto${n > 1 ? 's' : ''} na cidade, e a banca abre` : ''; },
  // a Vó Cida ainda vai trazer o cesto: a escolha do rumo espera a cena
  espera: () => !!(S && S.obz && S.sem && !S.ces && (S.st.mao || 0) >= 8 && S.mi >= 0 && !Visita.on && !Duo.socio()),
  vindo() { if (mode === 'phone') return { el: '#ph [data-a=close]', t: 'Feche o celular.' }; if (P.x > 40) return Guia.volta('A Vó Cida espera você na fazenda. '); if (P.veh) return { el: '#b-car', t: 'Saia do veículo.' }; if (Dentro.on) return { w: Sitio.pt('casa', 0, 4), t: 'A Vó Cida chegou. Vá para fora.' }; return { t: 'A Vó Cida vem trazer uma coisa para você.' }; },
  chama() { if (Ensina.o) return; if (Ensina.livre() && ENSI.cesto.quer() && !Ensina.viu('cesto')) Ensina.vem('cesto'); else if (Ensina.viu('cesto')) this.ganha(); else { const g = this.vindo(); toast(g.t); } },
  ganha() { if (!S.ces) { S.ces = { q: {} }; this.k = ''; saveLocal(); } },
  // ---------- a ajuda ----------
  pt: (x, z) => Sitio.pt('casa', 1.85 + (x || 0), 3.1 + (z || 0)),
  ate(t) { if (mode === 'phone') return { el: '#ph [data-a=close]', t: 'Feche o celular.' }; if (P.x > 44) return Guia.volta(''); if (P.veh) return { el: '#b-car', t: 'Saia do veículo.' }; return Ctx.k === 'poi' && Ctx.o && Ctx.o.id === 'cesto' ? { el: '#b-act', t: Guia.toque() + ' Cesto.' } : { w: this.pt(0, 0.5), t: t + ' O cesto está na varanda.' }; },
  guia() {
    const T = Guia.toque(); if (mode === 'phone') return { el: '#ph [data-a=close]', t: 'Feche o celular.' }; if (this.meu()) return Guia.fora(() => Guia.poi('mercado', `Leve o cesto até ${Cresce.tem('mercado') ? 'o mercado' : 'a venda do Seu Osvaldo'}, na cidade.`, T + (Cresce.tem('mercado') ? ' Entrar.' : ' Vender.')));
    if (P.x > 44) return !Semente.conta() && Semente.total() < 8 && S.cash >= CROP.trigo.c * 12 ? Semente.busca('Tudo vendido! ') : Guia.volta('Tudo vendido! '); let g = 0; for (let i = 0; i < TILES && !g; i++) if (crop[i] >= 0) g = 1; return stockN() < 6 && (g || !stockN()) ? Guia.campo(null, 'Junte colheita para encher o cesto.') : this.ate('Hora de encher o cesto.');
  },
  vai() { if (Phone.on) Phone.close(true); if (!this.existe()) return; if (P.x > 44 || P.veh || Dentro.on) { goPlace('casa'); return; } const q = this.pt(0, 0.55); if (dist(P.x, P.z, q[0], q[1]) < 0.8) this.abre(); else if (!goTo(q[0], q[1], 0.5, () => this.abre())) this.abre(); },
  // ---------- o cesto no mundo: na varanda ou nos braços ----------
  figura(q) { // o cesto com o que há dentro, em cima do pano
    const G = new THREE.Group(), b = mesh(geo('ct_cesto'), MAT.std); G.add(b); const L = Object.keys(q).filter(k => q[k] > 0).sort((a, c) => q[c] - q[a]), F = []; for (let i = 0; F.length < Math.min(7, Math.ceil(L.reduce((n, k) => n + q[k], 0) / 1.6)) && i < 40; i++) { const k = L[i % L.length]; if (F.filter(f => f === k).length < Math.ceil(q[k] / 1.4)) F.push(k); }
    const P7 = [[0, 0.02], [-0.2, 0.05], [0.2, 0.05], [-0.1, -0.13], [0.12, -0.13], [-0.09, 0.17], [0.11, 0.18]]; F.forEach((k, i) => { const n = MODELS['i_' + k] ? 'i_' + k : 'i_trigo', m = mesh(geo(n), MAT.std, false); m.scale.setScalar(0.5); m.position.set(P7[i][0], 0.37 + (i ? 0 : 0.05), P7[i][1]); m.rotation.y = i * 1.3; G.add(m); }); return G;
  },
  ch() { const q = this.q(); return Object.keys(q).filter(k => q[k] > 0).map(k => k + q[k]).join(); },
  monta() { const on = this.existe() && S.made && !this.meu(), k = on ? this.pt().join() + this.ch() : ''; if (this.k === k) return; this.k = k; if (this.g) { scene.remove(this.g); this.g = null; } if (on) { const G = this.g = this.figura(this.q()), q = this.pt(); G.position.set(q[0], 0, q[1]); G.rotation.y = Sitio.dir('casa') + 0.2; G.scale.setScalar(1.15); scene.add(G); } },
  // chamada a cada quadro por quem desenha a pessoa: devolve se os braços estão ocupados com o cesto
  leva(b) {
    const on = this.meu() && !P.veh && !P.caro && !Cap.on && !Avo.on && mode !== 'title', k = on ? this.ch() : ''; if (this.mk !== k || this.mb !== b) { this.mk = k; this.mb = b; if (this.m && this.m.parent) this.m.parent.remove(this.m); this.m = null; if (on) { this.m = this.figura(this.q()); this.m.position.set(0, 0.42, 0.38); b.body.add(this.m); } } if (!on) return false;
    const livre = (b.act <= 0 || b.actK === 'carrega') && !b.sit && !Lenha.J && !Oficio.on && !Oficio.mao && !Carga.mao && !Gesto.on && !Pesca.st; this.m.visible = livre; return livre;
  },
  // ============================================================ encher: a mesa da varanda, com o cesto visto de cima
  abre() { if (!this.existe()) return; this.sel = Object.assign({}, this.q()); if (!this.n() && !stockN()) { toast(Zero.tem('celeiro') ? 'O celeiro está vazio. Colha alguma coisa para levar.' : 'O caixote está vazio. Colha alguma coisa para levar.'); Snd.play('erro'); return; } Snd.play('abre'); sheet(this.html(), { c: 'xl ctz', f: (k, b) => this.clica(k, b), on: () => this.pinta() }); },
  ns() { let n = 0; for (const k in this.sel) n += this.sel[k]; return n; }, tem(k) { return qty(k) + (this.q()[k] || 0) - (this.sel[k] || 0); },
  lista() { const A = new Set([...Object.keys(S.stock).filter(k => qty(k) > 0), ...Object.keys(this.sel)]); return [...A].filter(k => ITEMS[k]).sort((a, b) => price(b) - price(a) || (a < b ? -1 : 1)); },
  slots() { const o = []; for (const k of this.lista()) for (let i = 0; i < (this.sel[k] || 0); i++) o.push(k); return o; },
  html() {
    const L = this.lista(), n = this.ns(), s = this.slots(), v = cent(Object.keys(this.sel).reduce((t, k) => t + price(k) * this.sel[k], 0)), cheio = n >= this.CAB, ac = L.some(k => this.tem(k) > 0);
    return `<div class="ctw"><div class="nth"><h2>O que vai no cesto?<small>Cabem ${this.CAB}. Toque para pôr ou tirar</small></h2><button class="btn sm fxx" data-s="x" data-v="1" aria-label="Fechar">${svg('x')}</button></div>
    <div class="ct2"><div class="ctpr">${L.map(k => { const t = this.tem(k); return `<button class="ctp ${t < 1 ? 'nao' : ''}" data-s="p" data-k="${k}" ${t < 1 ? 'aria-disabled="true"' : ''} aria-label="Pôr ${ITEMS[k].nm}"><span>${img('i:' + k)}</span><b>${ITEMS[k].nm}</b><small>${rs(price(k))}</small><em>${fmt(t)}</em></button>`; }).join('')}</div>
    <div class="ctla"><div class="ctvi">${Array.from({ length: this.CAB }, (_, i) => s[i] ? `<button data-s="t" data-k="${s[i]}" aria-label="Tirar ${ITEMS[s[i]].nm}">${img('i:' + s[i])}</button>` : '<i></i>').join('')}</div><p>${n ? `<b>${n}</b> de ${this.CAB} · vale <b>${rs(v)}</b>` : 'O cesto está vazio'}</p></div></div>
    <div class="ctf"><button class="btn" data-s="auto" ${cheio || !ac ? 'disabled' : ''}>Pôr o que vale mais</button><button class="btn go" data-s="vai" data-ok="1" ${n ? '' : this.n() ? '' : 'disabled'}>${n ? 'Levar para a cidade' : 'Guardar tudo'}</button></div></div>`;
  },
  redraw(v) { const p = document.querySelector('#sheet-b .ctw'); if (!p) return; const l = v ? '.vnl' : '.ctpr', y = p.querySelector(l).scrollTop, t = document.createElement('div'); t.innerHTML = v ? this.nota() : this.html(); p.replaceWith(t.firstElementChild); document.querySelector('#sheet-b ' + l).scrollTop = y; this.pinta(); },
  clica(k, b) {
    const i = b.dataset.k; if (k === 'p') { if (this.tem(i) < 1) { Snd.play('erro'); return; } if (this.ns() >= this.CAB) { Snd.play('erro'); toast('O cesto encheu. Tire alguma coisa para trocar.'); return; } this.sel[i] = (this.sel[i] || 0) + 1; Snd.play('colhe'); buzz(6); this.redraw(); }
    else if (k === 't') { if (--this.sel[i] <= 0) delete this.sel[i]; Snd.play('ui'); buzz(6); this.redraw(); } else if (k === 'auto') { for (const q of this.lista()) { const u = Math.min(this.tem(q), this.CAB - this.ns()); if (u > 0) this.sel[q] = (this.sel[q] || 0) + u; } Snd.play('colhe'); buzz(10); this.redraw(); } else if (k === 'vai') this.fecha();
  },
  fecha() {
    const a = this.q(), T = new Set([...Object.keys(a), ...Object.keys(this.sel)]); for (const k of T) { const d = (this.sel[k] || 0) - (a[k] || 0); if (d > qty(k)) return; } for (const k of T) { const d = (this.sel[k] || 0) - (a[k] || 0); if (d) S.stock[k] = (S.stock[k] || 0) - d; } const q = {}; for (const k in this.sel) if (this.sel[k] > 0) q[k] = this.sel[k]; S.ces.q = q; this.com = this.n() ? 1 : 0; Ev.emit('stock'); closeSheet(); this.monta(); Snd.play('fecha'); buzz(14); saveLocal(); if (!this.n()) { toast('Tudo de volta. O cesto espera na varanda.'); return; }
    P.body.sente('feliz', 1.6); Guia.on = Guia.on === -1 ? -1 : Guia.id(); setTimeout(() => { if (mode === 'play') goPlace('mercado'); }, 420);
  },
  // ============================================================ no balcão do Seu Osvaldo: o cesto aberto e a notinha. Tocar em uma coisa do cesto é ficar com ela
  fica: null, balcao() { this.sel = Object.assign({}, this.q()); this.fica = new Set(); Snd.play('abre'); sheet(this.nota(), { c: 'xl ctz vndz', f: (k, b) => this.clicaV(k, b), on: () => this.pinta() }); },
  conta(todos) { const o = {}; this.slots().forEach((k, i) => { if (todos || !this.fica.has(i)) o[k] = (o[k] || 0) + 1; }); return o; },
  nota() {
    const s = this.slots(), o = this.conta(), L = this.lista().filter(k => o[k]), t = cent(L.reduce((a, k) => a + cent(price(k) * o[k]), 0)), f = this.falta(), n = L.reduce((a, k) => a + o[k], 0);
    return `<div class="ctw"><div class="nth"><h2><img alt="" src="${icon('f:osvaldo:feliz')}"><span>${Cresce.nome('mercado', 'Mercado Municipal')}<small>Toque no cesto se quiser ficar com alguma coisa</small></span></h2><button class="btn sm fxx" data-s="x" data-v="1" aria-label="Fechar">${svg('x')}</button></div>
    <div class="ct2"><div class="ctla"><div class="ctvi">${Array.from({ length: Math.max(this.CAB, s.length) }, (_, i) => s[i] ? `<button class="${this.fica.has(i) ? 'fica' : ''}" data-s="t" data-i="${i}" aria-label="${ITEMS[s[i]].nm}: ${this.fica.has(i) ? 'fica com você' : 'vender'}">${img('i:' + s[i])}</button>` : '<i></i>').join('')}</div></div>
    <div class="vnp"><div class="vnl">${L.map(k => `<div>${img('i:' + k)}<span>${ITEMS[k].nm}<small>×${o[k]}</small></span><b>${rs(cent(price(k) * o[k]))}</b></div>`).join('') || '<p>Nada para vender.</p>'}</div>${f ? `<p class="vnf"><i style="width:${Math.round((this.META - f) / this.META * 100)}%"></i><span>${f - n > 0 ? `Depois desta venda, faltam ${f - n} para a sua banca` : 'Com esta venda, a sua banca abre!'}</span></p>` : ''}</div></div>
    <div class="ctf">${Semente.conta() ? '<button class="btn" data-s="x">Fechar</button>' : `<button class="btn" data-s="sem">${svg('semente')}Sementes</button>`}<button class="btn go" data-s="v" data-ok="1" ${n ? '' : 'disabled'}>Vender por ${rs(t)}</button></div></div>`;
  },
  clicaV(k, b) {
    if (k === 't') { const i = +b.dataset.i; if (this.fica.has(i)) this.fica.delete(i); else this.fica.add(i); Snd.play('ui'); buzz(6); this.redraw(1); } else if (k === 'sem') { closeSheet(); setTimeout(() => { if (mode === 'play') Semente.abre(); }, 60); }
    else if (k === 'v') { const o = this.conta(), L = Object.keys(o), q = this.q(), f0 = this.falta(); for (const i of L) { if (!(q[i] >= o[i])) return; q[i] -= o[i]; } const [t, n] = sellCargo(Object.assign({}, o), ''); closeSheet(); celebrate(); this.vendeu(L); toast(`${n} produto${n > 1 ? 's' : ''} por ${rs(t)}!${f0 && !this.falta() ? ' A cidade já conhece a sua colheita: a banca da estrada abriu em Construir.' : ''}`); }
  },
  vale(vi) { return this.meu() && !(vi && S.veh[vi] && cargoN(S.veh[vi]) > 0); },
  vendeu(L) { const q = this.q(); for (const k in q) if (!(q[k] > 0)) delete q[k]; if (!this.n()) this.com = 0; const g = Viz.g.osvaldo, x = g && dist(g.x, g.z, P.x, P.z) < 7 ? [g.x, 1, g.z] : [P.x, 1, P.z - 1.6]; for (let i = 0; i < Math.min(6, L.length); i++) setTimeout(() => flyItem(L[i], P.x, 1, P.z, () => x), i * 90); if (g) setTimeout(() => { if (mode === 'play' && Viz.g.osvaldo === g) say(() => Viz.g.osvaldo === g ? [g.x, g.z] : null, pick(S.st.citySale <= this.CAB ? ['Reconheço este cesto de longe! O Firmino ia ficar contente.'] : this.FALA)); }, 900); saveLocal(); },
  FALA: ['Isso sim é colheita!', 'O povo já me perguntou de quem é.', 'Amanhã vão pedir mais, pode apostar.', 'Fresquinho assim, não para no balcão.', 'A balança até sorriu.'],
  // ---------- o desenho do cesto, ponto por ponto: a borda trançada e o pano xadrez ----------
  pinta() {
    const e = document.querySelector('#sheet-b .ctvi'); if (!e) return; const P = Pele; P.medida(); P.tabela(); const u = P.u, w = Math.round(e.offsetWidth / u), h = Math.round(e.offsetHeight / u); if (!this.cv || this.cvk !== w + '|' + h) {
      this.cvk = w + '|' + h; P.tinta('vime', '#c08a4a'); const g = P.nova(w, h), vi = P.id('vime'), X = [P.id('xbr'), P.id('xmei'), P.id('xver')], R = Math.round(h * 0.24), B = 11, al = 7, d = (i, j, m, r) => { const a = Math.max(0, r - (i - m), r - (w - 1 - m - i)), b = Math.max(0, r - (j - m), r - (h - 1 - m - j)); return Math.min(i - m, w - 1 - m - i, j - m, h - 1 - m - j, a && b ? r - Math.hypot(a, b) : 1e9); };
      // as duas alças, para fora da borda
      for (const s of [0, 1]) P.cx(g, 0, 0, w, h, (i, j, k) => { const x = s ? w - 1 - i : i, y = j - h / 2, q = Math.hypot((x - al - 3) / 1.1, y / 2.1); if (x > al + 4 || q < 5.4 || q > 9.4) return; g.r[k] = vi; g.t[k] = 4.4 + (((j >> 1) % 2) ? 1 : -1) + (q > 8.6 || q < 6 ? -2 : 0); });
      P.cx(g, 0, 0, w, h, (i, j, k) => {
        const E = d(i, j, al, R); if (E < 0) return; g.a[k] = 255; g.z[k] = 0; if (E < B) { // a trança da borda: gomos inclinados, mais claros no alto
          const an = Math.atan2((j - h / 2) * w / h, i - w / 2), c = (an * w * 0.5 + (E % 5.5) * 2.2) / 6.5, f = c - Math.floor(c), v = E < 5.5 ? E / 5.5 : (E - 5.5) / 5.5; g.r[k] = vi; g.t[k] = 2.6 + Math.sin(v * Math.PI) * 2.4 + (f < 0.16 ? -2 : f < 0.5 ? 0.9 : 0) + (j < h / 2 ? 0.7 : -0.3) + (P.n(i * 0.2, j * 0.2) - 0.5); if (E < 1) g.t[k] = 0.5; return;
        }
        const T = 9, a = Math.floor(i / T) & 1, b = Math.floor(j / T) & 1, q = E - B; g.r[k] = X[a + b]; g.t[k] = 4.7 + ((i + j) & 1 ? 0.3 : -0.3) + (P.n(i * 0.05 + 4, j * 0.06) - 0.5) * 2.4 - Math.max(0, 2.6 - q * 0.34) - (j < h / 2 ? Math.max(0, 1.3 - q * 0.1) : 0); if (i % T === 0 || j % T === 0) g.t[k] -= 0.5;
      }); this.cv = P.pronta(g);
    } const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(this.cv, 0, 0); c.className = 'cts'; e.insertBefore(c, e.firstChild);
  },
  // ---------- salvamento ----------
  limpa(o) { if (!o || typeof o !== 'object' || Array.isArray(o)) return undefined; const r = { q: {} }; let t = 0; if (o.q && typeof o.q === 'object' && !Array.isArray(o.q)) for (const k in o.q) { const n = Math.max(0, Math.min(this.CAB * 2 - t, Math.floor(+o.q[k] || 0))); if (n && Object.prototype.hasOwnProperty.call(ITEMS, k)) { r.q[k] = n; t += n; } } return r; },
  torta(o) { if (o === undefined) return false; const q = this.limpa(o); return !q || !o.q || typeof o.q !== 'object' || Object.keys(o.q).some(k => !ITEMS[k] || !Number.isFinite(o.q[k])); },
  poda(o) { if (o.sem !== undefined) { const q = o.obz && Semente.limpa(o.sem); if (q) o.sem = q; else delete o.sem; } if (o.ces !== undefined) { const q = o.obz && this.limpa(o.ces); if (q) o.ces = q; else delete o.ces; } },
};
// ---------- a varanda, com a mesa de tábuas claras onde o cesto espera ----------
Pele.F.varanda = function (g, m) {
  const P = Pele, { l, c, w, h, e } = m, H = Math.max(m.cab + Math.round(5 / m.u), e + 20); P.tabuado(g, l + e - 1, c + H - 2, w - e * 2 + 2, h - H - e + 4, 24, { s: 41, r: 'tabua', t: 5.1, f: 0.75 }); P.pau(g, l, c, w, H, { s: 51, t: 3.9, b: 3 }); P.pau(g, l, c + H - 2, e, h - H + 2, { v: 1, s: 52, t: 4.1, b: 3 }); P.pau(g, l + w - e, c + H - 2, e, h - H + 2, { v: 1, s: 53, t: 3.9, b: 3 }); P.pau(g, l, c + h - e, w, e, { s: 54, t: 4.3, b: 3, p: 1 }); P.esc(g, l + e, c + H, w - e * 2, 8, (i, j) => 2.2 - j * 0.28); P.esc(g, l + e, c + H, 4, h - H - e, i => 1.4 - i * 0.35); P.contorno(g, l, c, w, h, 2); for (const x of [l + e / 2, l + w - e / 2]) for (const y of [c + H / 2, c + h - e / 2]) P.bola(g, x, y, 2.5, 'ferro', 5, 1);
};
// o balcão da venda: a testeira verde, como a do gaveteiro, e as tábuas lisas de tanto uso
Pele.F.balcaov = function (g, m) {
  Pele.F.varanda(g, m); const P = Pele, { l, c, w, e } = m, H = Math.max(m.cab + Math.round(5 / m.u), e + 20); P.tinta('balcv', '#3f7f64'); P.pau(g, l, c, w, H, { r: 'balcv', s: 23, t: 4, b: 3, f: 0.7 }); P.cx(g, l, c + H - 6, w, 6, (i, j, k) => { const b = j - c - H + 6; g.r[k] = b < 1 || b > 4 ? P.id('viga') : P.id('tabua'); g.t[k] = [1, 7, 5.6, 4.6, 3.6, 0.8][b]; g.z[k] = 0; }); P.contorno(g, l, c, w, m.h, 2);
};
Pele.J.push(['vndz', ['balcaov', 0, 0, 0, 0, 13]], ['ctz', ['varanda', 0, 0, 0, 0, 13]]);
// ---------- a cena: a Vó Cida traz o cesto do vô Firmino ----------
ENSI.cesto = {
  nm: 'O cesto do Firmino', ic: 'cesto', c: '#a8642f', quem: 'cida', chama: 'Meu bem, espera! Trouxe uma coisa para você.', falta: () => !!(S && S.obz && S.sem && !S.ces), quer: () => (S.st.mao || 0) >= 8 && S.mi >= 0,
  resumo: 'Na cidade, a colheita vale o preço cheio. É lá também que se compra semente.', passos: [{ t: 'Venda na cidade', v: () => S.st.citySale ? 1 : 0, n: 1, r: 0, x: 0 }], fim: '',
};
Ensina.K.unshift('cesto');
CARTZ.cesto = { sm: 'O cesto do Firmino', h: 'Da sua roça até a cidade', L: () => [[['m:ct_cesto'], 'Encha o cesto na varanda. Cabe pouco: escolha bem'], [['f:osvaldo'], 'Venda para o Seu Osvaldo, na cidade'], [['m:sm_pac'], 'Compre semente lá e volte para plantar'], [['m:banca0'], `Com ${Cesto.META} produtos vendidos, a banca da estrada abre`]] };
CAPH.cida.cesto = {
  ic: 'ct_cesto', icb: 'cesto', sempulo: 1, fica: 1, h: [6.5, 18.5], hc: 9.5, onde: 'na sua fazenda', sub: 'Lembrança do vô Firmino', cap: { t: 'O cesto' }, mundo: () => Ensina.palco('cesto'), area: [-4.4, -1, 4.4, 2.6], z: 0.66, alto: 0.5, p: [1.0, 1.0, Math.PI], a: [-3.4, 0.8, 1.5],
  premia() { }, depois() { Cesto.ganha(); Ensina.cartaz('cesto', 'Entendi'); }, sai() { Ensina.d().v.cesto = S.day || 1; Cesto.ganha(); }, // quem sai no meio também fica com o cesto
  ini(c) { c.A.cida.leva('ct_cesto'); },
  async f(c) {
    const A = c.A.cida; A.vai(-0.9, 0.7, 1.3); await c.espera(0.9); await c.fala('cida', 'As vizinhas levaram tudo, e ainda perguntaram se tem mais! Só que a minha rua é pequena. A sua roça vai dar muito além dela.', null, 'feliz');
    A.leva(0); A.faz('entrega', '', 0.5); await c.espera(0.25); c.poe('ce', 'ct_cesto', 0.1, 0.35, { s: 1.15, pula: 1, bate: [0.42, 0.3] }); c.som('caixa'); await c.fala('cida', 'Este cesto era do Firmino. Ele enchia de manhãzinha e ia vender na cidade, no balcão do Seu Osvaldo.', null, 'calma');
    const I = ['i_trigo', 'i_trigo', 'i_cenoura'], X = [[1.7, 1.5], [2.3, 0.9], [-0.9, 1.9]]; I.forEach((n, i) => c.poe('i' + i, n, X[i][0], X[i][1], { s: 0.8, pula: 1 })); await c.fala('cida', 'Cabe pouco, então ele escolhia bem. Arruma aí para eu ver?', null, 'feliz');
    let R = X.map(([x, z], i) => ({ x, z, i, hx: 0.18, hz: 0.14, mk: 1.2, t: 'Pegar', a: 'pega' })); for (let n = 0; n < 3; n++) { const p = await c.tarefa(`Encha o cesto · ${n + 1} de 3`, 'cesto', R, { um: 1 }); R = R.filter(q => q.i !== p.i); c.tira('i' + p.i); c.leva(I[p.i]); c.som('colhe'); await c.tarefa('Ponha no cesto', 'cesto', [{ x: 0.1, z: 1.0, oz: 0.35, hx: 0.3, hz: 0.1, mk: 1.5, t: 'Pôr', a: 'poe', fim: () => { c.leva(0); c.poe('d' + n, I[p.i], [-0.16, 0.16, 0][n] + 0.1, 0.33 + [0, 0, 0.14][n], { y: 0.42, s: 0.56, pula: 1 }); } }]); }
    P.body.sente('feliz', 3); await c.fala('cida', 'Igualzinho! Lá o preço é cheio, e na volta você já traz semente nova: quem vende semente também é ele.', null, 'feliz');
    A.faz('conta', '', 1.3); await c.fala('cida', 'E quando a cidade inteira já conhecer o que sai daqui, aí sim: você abre uma banca na beira da estrada, e é o povo que vem até você.', null, 'feliz');
  },
};
// ---------- as duas metas novas do começo, logo depois da primeira venda ----------
{
  const A = ZM.findIndex(m => m.k === 'mao') + 1; ZM.splice(A, 0,
    { t: `Venda ${Cesto.META} produtos na cidade`, who: 'osvaldo', m: 'Ouvi dizer que a roça do Firmino voltou a dar! Encha o cesto e traga para o meu balcão. Pago preço cheio, na hora. Se o povo daqui gostar, você já pode pensar em uma banca.', k: 'citySale', n: Cesto.META, r: 60, x: 26, nv: 1 },
    { t: 'Compre 20 sementes', who: 'osvaldo', m: 'Semente boa também é comigo! Escolha no mostruário, ao lado do balcão, e leve na bolsa. Cada canteiro usa uma.', k: 'semc', n: 20, r: 20, x: 10, nv: 1 }); ZM.forEach((m, i) => { MISSIONS[i - ZM.length] = m; });
  const doi = (k, n, a) => { const m = ZM.find(q => q.k === k && q.n === n), b = m.m; Object.defineProperty(m, 'm', { enumerable: true, configurable: true, get: () => S && S.sem ? a : b }); }; // fazenda que já tinha começado continua com o recado de sempre
  doi('planta', 10, 'Deixei um pacotinho de trigo na sua varanda! Pegue, are a terra, plante e regue. Cada canteiro usa uma semente.'); doi('obz_banca', 1, 'A cidade inteira já fala da sua colheita! Com uma banca na beira da estrada, quem passa também compra. Mas primeiro a calçada: ninguém para no barro.'); doi('conversas', 3, 'Quem planta bem precisa de quem conte! Passeie e fale com os vizinhos. Cada um conta para outro, e a notícia corre.');
  doi('outra', 12, 'Cada semente nova dá mais lucro. Compre uma diferente na venda do Seu Osvaldo e escolha no botão ao lado do botão grande.');
  const lz = LAMPB.banca, p0 = lz.p, p1 = [...p0]; p1.splice(p0.findIndex(q => q[0] === 'mao') + 1, 0, ['citySale', Cesto.META], ['semc', 20]); Object.defineProperty(lz, 'p', { enumerable: true, configurable: true, get: () => S && S.sem ? p1 : p0 });
  LTXT.semc = n => `Compre ${n} sementes`;
}
// ---------- ligações com o resto do jogo ----------
{
  const ini = Zero.inicia; Zero.inicia = function () { ini.call(this); S.sem = { q: {}, p: 15 }; delete S.ces; Cesto.com = 0; };
  POI.push(Object.defineProperties({ id: 'cesto', r: 1.15, t: () => 'Cesto', ic: 'cesto', on: () => Cesto.existe() && !Cesto.meu(), f: () => Cesto.abre() }, { x: { get: () => Cesto.pt()[0] }, z: { get: () => Cesto.pt(0, 0.35)[1] } }));
  const po = Lampi.poda, to = Lampi.torta; Lampi.poda = function (o) { po.call(this, o); Cesto.poda(o); }; Lampi.torta = function (o) { return to.call(this, o) || Semente.torta(o.sem) || Cesto.torta(o.ces); };
  const so = Junta.soma; Junta.soma = function (p) { return p[0] === 'sem' && (p[1] === 'q' || p[1] === 'n' || p[1] === 'p') || p[0] === 'ces' && p[1] === 'q' || so.call(this, p); };
  // no caminho até a pessoa, a Vó Cida já vem com o cesto nos braços
  const ve = Ensina.vem; Ensina.vem = function (id) { const r = ve.call(this, id); if (id === 'cesto' && this.o && this.o.p) this.o.p.leva(Gesto.peca('ct_cesto')); return r; };
  Fazer.L[0][1].push(['Levar a colheita para a cidade', 'cesto vender cidade osvaldo venda mercado colheita balcão', 'cesto', '#a8642f', () => Cesto.vai(), () => Cesto.existe()]);
  const li = warmIcons.lista; warmIcons.lista = () => li().concat(['m:ct_cesto', 'm:banca0', 'f:osvaldo']);
}
