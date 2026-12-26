'use strict';
// ============================================================
// rotina.js — o vale tem um relógio só: horas no lugar de segundos, comércio com horário, vizinhos com casa e um calendário.
// Nada novo é salvo aqui: tudo sai da hora (S.time) e do dia (S.day).
// ============================================================
IC.calend = icPx(['..xx....xx..', '.xxxxxxxxxx.', '.x........x.', '.xxxxxxxxxx.', '.x........x.', '.x.xx.xx..x.', '.x.xx.xx..x.', '.x........x.', '.x.xx.xx..x.', '.x.xx.xx..x.', '.x........x.', '.xxxxxxxxxx.']);
IC.luah = IC.lua;
// ---------- que horas serão ----------
const Hora = {
  vivi: 1, // quanto do dia foi vivido: quem dorme cedo recebe das marcas e dos negócios só a parte que passou
  parte() { const h = S.time < 6 ? 12 : S.time - 6; return clamp(Math.round(h / 12 * 20) / 20, 0.1, 1); },
  // o relógio daqui a s segundos de jogo: de dia passa mais devagar, de noite mais depressa (igual a tick)
  soma(s) { let h = S.time, d = 0, g = 0; while (s > 1e-6 && g++ < 400) { const n = h < 6 || h >= 20, v = (n ? 12 : 4) / 60, fim = h < 6 ? 6 : h < 20 ? 20 : 24, q = (fim - h) / v; if (s < q) { h += s * v; s = 0; } else { s -= q; h = fim; if (h === 6) d++; if (h >= 24) h = 0; } } return { h, d }; },
  ate6() { let h = S.time, t = 0; if (h >= 6 && h < 20) { t += (20 - h) * 15; h = 20; } if (h >= 20) { t += (24 - h) * 5; h = 0; } return t + (6 - h) * 5; }, // segundos até a manhã
  hm(h, k) { let m = Math.round(h * 60 / (k || 1)) * (k || 1); m = (m + 1440) % 1440; return String((m / 60) | 0).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); },
  // "às 10:40", "amanhã às 07:20", "em 2 dias"
  as(s) { const q = this.soma(s), t = this.hm(q.h, 5); return q.d > 1 ? `em ${q.d} dias` : q.d === 1 && S.time >= 6 ? 'amanhã às ' + t : 'às ' + t; },
  ate(s) { const q = this.soma(s), t = this.hm(q.h, 5); return q.d >= 1 && S.time >= 6 ? 'até amanhã às ' + t : 'até as ' + t; },
  // quanto dura, em horas do vale: "1h45", "8 horas", "1 dia e meio"
  dura(s) { if (s < 216) { const m = Math.max(10, Math.round(s * 4 / 5) * 5), h = (m / 60) | 0, r = m % 60; return !h ? r + ' min' : r ? h + 'h' + String(r).padStart(2, '0') : h + (h > 1 ? ' horas' : ' hora'); } const d = Math.round(s / 260 * 2) / 2; return d <= 1 ? '1 dia' : d === 1.5 ? '1 dia e meio' : d % 1 ? `${d | 0} dias e meio` : d + ' dias'; },
  curta(s) { return this.dura(s).replace(' horas', 'h').replace(' hora', 'h').replace(' e meio', ' ½'); },
};
// ---------- o horário do comércio ----------
const ABRE = { // [abre, fecha, nome, tela no celular]
  boutique: [7, 22, 'Boutique Flor', 'estilo'], concessionaria: [7, 22, 'Jacaré Multimarcas', 'garagem'], banco: [7, 22, 'Banco do Vale', 'banco'], museu: [7, 22, 'Museu do Vale'], nando: [7, 22, 'Loja do Nando', 'celular'],
  padaria: [5, 22, 'Padaria da Praça'], restaurante: [10, 26, 'Tempero da Serra'], sorveteria: [10, 24, 'Sorvetes Friagem'], cinema: [10, 24, 'Cine Vagalume'] };
const Comercio = {
  aberto(id, h) { const q = ABRE[id]; h = h === undefined ? S.time : h; return !q || (h >= q[0] && h < q[1]) || h + 24 < q[1]; }, // quem fecha às 26 fica aberto até as 2 da manhã
  diz(id) { const q = ABRE[id]; if (!q) return ''; return this.aberto(id) ? (q[1] - S.time < 2 || S.time + 24 < q[1] ? `Fecha às ${q[1] % 24 || 'meia-noite'}${q[1] % 24 ? ' h' : ''}`.replace('às meia', 'à meia') : '') : `Abre às ${q[0]} h`; },
  // entrega de pedido é sempre aceita: alguém recebe pela porta dos fundos
  porta(o) { const id = o.id, f = o.f, t = o.t, ic = o.ic; o.f = () => this.aberto(id) || (o.city && S.contracts.some(c => c.cl === id && !c.cx && contractOk(c, P.veh && S.veh[P.veh] && S.veh[P.veh].cargo))) ? f() : this.fechado(id); o.t = () => this.aberto(id) ? t() : 'Fechado'; Object.defineProperty(o, 'ic', { get: () => this.aberto(id) ? ic : 'lua' }); },
  fechado(id) {
    const q = ABRE[id], app = q[3] && appsLivres().includes(q[3]) ? q[3] : q[3] === 'banco' || q[3] === 'garagem' || q[3] === 'estilo' || q[3] === 'celular' ? q[3] : ''; Snd.play('ui');
    sheet(`<div class="hora fecha"><i class="n">${svg('lua')}</i><h2>${q[2]}</h2><p>Já fechou por hoje. Abre às ${q[0]} h.</p>${app ? `<p class="hint">${svg('celular')}Pelo celular, dá para resolver a qualquer hora.</p>` : ''}<div class="two">${app ? '<button class="btn" data-s="cel">Abrir no celular</button>' : ''}<button class="btn go" data-s="x">Entendi</button></div></div>`, { f: k => { closeSheet(); if (k === 'cel') openApp(app, { now: 1 }); } });
  },
};
// a loja do Nando: um quiosque azul na praça, com um celular enorme em cima
model('lojanando', g => { const az = [0x2468a8, 0x2f8fd0], br = 0xfff8ea; g.b(2.7, 0.12, 1.5, 0, 0, 0, 0x8f8778, { r: 0.02 }); g.b(2.4, 1.7, 1.1, 0, 0.1, -0.1, az, { r: 0.04 }); g.b(2.44, 0.3, 1.14, 0, 0.1, -0.1, 0x1d4f80, { r: 0 }); g.b(1.5, 0.86, 0.06, 0.32, 0.72, 0.46, PAL.glass, { r: 0, glow: 1.4 }); g.b(1.62, 0.1, 0.34, 0.32, 0.62, 0.56, br, { r: 0.01 }); const C = [0x20242e, 0xe5533f, 0xf6bf36, 0x3fa66b, 0xf08fb8]; for (let i = 0; i < 5; i++) { g.push(-0.26 + i * 0.29, 0.72, 0.6, 0, 1, -0.3); g.b(0.15, 0.27, 0.04, 0, 0, 0, C[i], { r: 0.01 }); g.b(0.11, 0.2, 0.02, 0, 0.035, 0.022, 0xbfe8ff, { r: 0 }); g.pop(); } g.b(0.62, 1.34, 0.06, -0.82, 0.12, 0.46, br, { r: 0.01 }); g.b(0.5, 1.2, 0.04, -0.82, 0.16, 0.5, 0x1d4f80, { r: 0 }); g.push(0, 1.78, 0.5, 0, 1, 0.2); for (let i = 0; i < 8; i++) g.b(0.34, 0.07, 1.0, -1.19 + i * 0.34, 0, 0, i % 2 ? br : 0x2f8fd0, { r: 0 }); g.pop(); g.b(2.5, 0.1, 1.2, 0, 1.8, -0.14, az, { r: 0.02 }); g.push(0.86, 1.88, -0.2, -0.12); g.b(0.62, 1.06, 0.14, 0, 0, 0, 0x20242e, { r: 0.04 }); g.b(0.5, 0.86, 0.04, 0, 0.1, 0.07, 0x9fe0ff, { r: 0, glow: 1.2 }); for (let j = 0; j < 3; j++) for (let i = 0; i < 2; i++) g.b(0.14, 0.14, 0.03, -0.11 + i * 0.22, 0.24 + j * 0.22, 0.1, [0xf6bf36, 0xe5533f, 0x3fa66b, 0xffffff, 0x8f63d0, 0xff8a3d][j * 2 + i], { r: 0 }); g.pop(); g.ao(0.6, 0.84); });
POI.push({ id: 'nando', x: CID + 91.1, z: 24.3, r: 1.5, t: () => 'Celulares', ic: 'celular', f: () => openApp('celular', { now: 1, lug: 1, loja: 1 }) });
PLACES.push(['nando', 'Loja do Nando', 'celular', CID + 91.1, 24.4, '#1f7fb8']);
// ---------- a casa de cada vizinho ----------
// d: porta, na medida do mundo · r: onde fica · as da Rua das Flores são a fileira de sobrados do Bairro Novo
const RUAF = (() => { const L = []; let x = 120.4, i = 4; while (x < 163.2) { const j = i++ % 6, w = 3.6 + (j % 3) * 0.5; if (x + w > 163.8) break; L.push([CID + x + w / 2 - w * 0.22, 34.2 + (i % 3) * 0.12 + 2.35]); x += w + 0.9; } return L; })();
const LARES = {
  cida: { d: [53.8, 24.75], r: 'depois da ponte', q: 'dela' }, jacira: { d: [54.3, 2.5], r: 'no sítio depois da ponte', q: 'dela' },
  osvaldo: { d: RUAF[0], r: 'na Rua das Flores', q: 'dele' }, neusa: { d: RUAF[1], r: 'na Rua das Flores', q: 'dela' }, lia: { d: RUAF[2], r: 'na Rua das Flores', q: 'dela' }, helena: { d: RUAF[3], r: 'na Rua das Flores', q: 'dela' }, nando: { d: RUAF[4], r: 'na Rua das Flores', q: 'dele' }, tiao: { d: RUAF[5], r: 'na Rua das Flores', q: 'dele' },
  bia: { d: [LOC.pousada.x - 2.1, 38.7], d2: RUAF[6], r: 'na Pousada Sabiá', r2: 'na Rua das Flores', q: 'dela' } };
const Lares = {
  porta(id) { const L = LARES[id]; return L.d2 && Viz.amigo(id) ? L.d2 : L.d; }, rua(id) { const L = LARES[id]; return L.d2 && Viz.amigo(id) ? L.r2 : L.r; },
  // chega em casa à noite e sai de manhã: nessas horas atende a porta
  janela(id, h) { const V = VIZ[id], a = V.lug[0][0], b = V.lug[V.lug.length - 1][1]; return (h >= b && h < 22.4) || (h >= Math.max(6, a - 1) && h < a); },
  emCasa(id, h) { h = h === undefined ? S.time : h; return !Viz.lug0(id, h); },
  bate(id) {
    const V = VIZ[id], nm = V.nm; Snd.play('porta'); if (this.janela(id, S.time)) { setTimeout(() => { if (mode === 'play') Viz.fala(id); }, 260); return; }
    if (this.emCasa(id)) { toast(`As luzes já apagaram. ${nm} atende a partir das ${Math.max(6, V.lug[0][0] - 1)} h.`); return; } const o = Viz.onde(id); toast(`Ninguém atende. A esta hora, ${nm} está ${o[0].toLowerCase() + o.slice(1)}.`);
  },
  monta() { // placa com o nome ao lado de cada porta
    { const t = 'LOJA DO NANDO', m = signMesh(pxW(t, F5) + 10, 11, (c, W, H) => { pxPlate(c, W, H, '#1d4f80', '#2a1a10'); pxText(c, t, W / 2, 8, '#fff8ea', F5); }); m.position.set(CID + 90.9, 2.06, 23.72); scene.add(Parte.malha(m, 'comercio')); pinSign(m); Cidade.neon.push([m.material, 0.6, 'nando']); }
    for (const id in LARES) { if (id === 'bia') continue; const [x, z] = LARES[id].d, t = VIZ[id].nm.replace(/^(Dona|Seu) /, '').toUpperCase(), m = signMesh(pxW(t, F5) + 8, 12, (c, W, H) => { pxPlate(c, W, H, '#fff3d6', '#5b2d14'); pxText(c, t, W / 2, 9, '#5b2d14', F5); }); const s = id === 'cida' || id === 'jacira'; m.position.set(x + (id === 'cida' ? 1.45 : s ? 2.35 : 1.5), s ? 0.62 : 0.84, z + (id === 'cida' ? 0.5 : -0.1)); { const p = mesh(geo('peplaca'), MAT.std); p.position.set(m.position.x, 0, m.position.z - 0.12); scene.add(p); } scene.add(m); pinSign(m); }
  },
};
for (const id in LARES) POI.push({ id: 'lar_' + id, get x() { return Lares.porta(id)[0]; }, get z() { return Lares.porta(id)[1]; }, r: 1.15, t: () => 'Bater', ic: 'casa', on: () => S.lv >= 2 && !P.veh && !Viz.g[id], f: () => Lares.bate(id) });
// ---------- chuva: quem anda na rua abre o guarda-chuva ----------
[0xe5533f, 0x3f7fc4, 0xf6bf36, 0x3f9a5a].forEach((c, k) => model('gchuva' + k, g => { g.b(0.05, 1.3, 0.05, 0, 0, 0, 0x5a3a26, { r: 0 }); g.b(0.16, 0.05, 0.05, 0.05, -0.02, 0, 0x5a3a26, { r: 0 }); g.c(0.12, 0.78, 0.36, 0, 1.12, 0, [shade(c, 0.82), c], { seg: 8 }); g.c(0.02, 0.13, 0.1, 0, 1.46, 0, 0xfff3d6, { seg: 6 }); }));
Passante.prototype.guarda = function (dt) {
  const q = S.rain > 0.3 && !this.sit; if (!q && !this.um) return; if (!this.um) { let n = 0; for (const c of this.k) n = (n * 31 + c.charCodeAt(0)) & 1023; this.um = mesh(geo('gchuva' + n % 4), MAT.std); this.um.position.set(0.3, 0.86, 0.16); this.uk = 0; this.g.add(this.um); }
  this.uk = clamp(this.uk + (q ? dt : -dt) * 3.4, 0, 1); const k = smooth(0, 1, this.uk); this.um.scale.set(0.25 + 0.75 * k, 1, 0.25 + 0.75 * k); this.um.visible = this.uk > 0.02;
};
// ---------- calendário ----------
const Calend = {
  v: 0, s: 0, // v: 0 = esta estação, 1 = a próxima · s: dia escolhido
  sem: d => d % 5 === 0 ? 'domingo' : d % 5 === 4 ? 'sábado' : '',
  de(d) { // o que acontece no dia d
    const L = [], e = Est.n(d), k = Est.dia(d), on = S.lv >= 3; if (k === 1 && d > 1) L.push(['est', Est.e(d).ic, 'Começa ' + ['a primavera', 'o verão', 'o outono', 'o inverno'][e], ESTS[e].c]);
    if (d % 5 === 0 && S.lv >= 3) L.push(['fei', 'loja', 'Feira na praça, das 7 h às 18 h', '#d9771c']); if (on) for (const id in VIZ) if (VIZ[id].an[0] === e && VIZ[id].an[1] === k) L.push(['niv', 'presente', `Aniversário ${LARES[id].q === 'dele' ? 'do' : 'da'} ${VIZ[id].nm}`, VIZ[id].c, id]);
    if (S.mes && S.mes.f) { const f = S.mes.f.filter(q => q.d === d); if (f.length) L.push(['con', 'conta', f.length > 1 ? 'Vencem as contas do mês' : 'Vence ' + (CONTAS[f[0].k] || ['a conta'])[0].toLowerCase(), '#3f8474']); } if (k === 1 && d > S.day && sum(this.junta()) > 0) L.push(['con', 'conta', 'Chegam as contas do mês', '#3f8474']);
    if (S.neg) for (const n in NEG) if (S.neg[n] && S.neg[n].o === d) L.push(['obr', 'martelo', Neg.nome(n) + ' fica pronto', '#a0622d']); for (const s of S.sp) if (S.day + s.days === d) L.push(['mar', 'contratos', 'Termina o contrato com ' + SPON[s.id].nm, SPON[s.id].c[0]]);
    const n = S.contracts.filter(c => !c.cx && S.day + c.days - 1 === d).length; if (n) L.push(['ped', 'caixa', n > 1 ? n + ' pedidos vencem' : 'Um pedido vence', '#8a5a34']); return L;
  },
  junta: () => (S.mes && S.mes.a) || {},
  chuva: d => d === S.day ? S.rain > 0.2 || S.rainT > 0 || !!S.willRain : d === S.day + 1 ? !!S.rainNext : d === S.day + 2 ? !!S.rain2 : null,
  html() {
    const d0 = S.day - Est.dia() + 1 + this.v * 10, E = ESTS[Est.n(d0)], sel = this.s >= d0 && this.s < d0 + 10 ? this.s : this.v ? d0 : S.day, L = this.de(sel), sm = this.sem(sel), ch = this.chuva(sel), h = $('h-clock').textContent;
    const cel = Array.from({ length: 10 }, (_, i) => { const d = d0 + i, D = this.de(d), c = this.chuva(d); return `<button data-s="d" data-i="${d}" class="${d === S.day ? 'hj' : ''} ${d < S.day ? 'ja' : ''} ${d === sel ? 'on' : ''} ${d % 5 === 0 ? 'dm' : ''}" aria-label="Dia ${i + 1}"><b>${i + 1}</b><i>${D.slice(0, 2).map(q => q[0] === 'niv' ? `<img alt="" src="${iconPx('u:' + q[4], 22)}">` : `<u style="background:${q[3]}">${svg(q[1])}</u>`).join('')}</i>${c ? `<s>${svg('chuva')}</s>` : ''}</button>`; }).join('');
    const n = S.time >= 18 || S.time < 6, dorme = n && !P.veh && (P.x < 44 || Dentro.on === 'casa');
    return `<div class="cal"><div class="nth"><div><h2>Dia ${S.day}, ${h}</h2><small>${S.rain > 0.3 ? 'Está chovendo: as plantas se regam sozinhas' : n ? 'De noite dá para dormir em casa e já acordar amanhã' : 'A partir das 18 h dá para dormir em casa'}</small></div><button class="btn sm fxx" data-s="x" aria-label="Fechar">${svg('x')}</button></div>
    <div class="cag"><div class="cam e${Est.n(d0)}"><div class="cat"><button data-s="est" aria-label="Sobre a estação">${svg(E.ic)}<b>${E.nm}</b></button><button class="cas" data-s="v" aria-label="${this.v ? 'Voltar para esta estação' : 'Ver a próxima estação'}">${this.v ? 'Agora' : ESTS[(Est.n(d0) + 1) % 4].nm}${svg('dir')}</button></div><div class="cad">${cel}</div></div>
    <div class="cai"><h3>${sel === S.day ? 'Hoje' : sel === S.day + 1 ? 'Amanhã' : 'Dia ' + Est.dia(sel)}${sm ? `<small>${sm}</small>` : ''}</h3><div class="cal2">${ch === null ? '' : `<p>${svg(ch ? 'chuva' : 'sol')}<span>${ch ? sel === S.day ? 'Dia de chuva' : 'Previsão de chuva' : 'Sol o dia todo'}</span></p>`}${L.map(q => `<p>${q[0] === 'niv' ? `<img alt="" src="${iconPx('u:' + q[4], 30)}">` : `<u style="background:${q[3]}">${svg(q[1])}</u>`}<span>${esc(q[2])}</span></p>`).join('')}${ch === null && !L.length ? `<p class="nd"><span>Nada marcado. Um bom dia para cuidar da roça.</span></p>` : ''}</div>
    <div class="cab">${S.made && !S.obz || S.obz && Zero.tem('roca') ? `<button class="btn" data-s="mu">${dorme ? 'Plantações' : 'Mural das Plantações'}</button>` : ''}${dorme ? '<button class="btn go" data-s="dor">Ir dormir</button>' : ''}</div></div></div></div>`;
  },
  abre() { this.v = 0; this.s = S.day; this.mostra(); },
  mostra() {
    sheet(this.html(), { c: 'xl', f: (k, b) => {
      if (k === 'd' || k === 'v') { if (k === 'd') this.s = +b.dataset.i; else { this.v = this.v ? 0 : 1; this.s = this.v ? 0 : S.day; } Snd.play('ui'); $('sheet-b').innerHTML = this.html(); return; } closeSheet();
      if (k === 'mu') Plantio.abre(); else if (k === 'est') sheet(Est.cartao(), { c: 'esx' }); else if (k === 'dor') { if (Dentro.on === 'casa') sleep(); else goTo(POI.find(o => o.id === 'casa').x, POI.find(o => o.id === 'casa').z, 1, () => sleep()) || goPlace('casa'); }
    } });
  },
};
sheetHora = () => Calend.abre();
// ---------- cada roça com o seu número: é o mesmo que aparece no mural, na loja e no celular ----------
model('numroca', g => { g.b(0.09, 0.42, 0.07, 0, 0, 0, PAL.woodD, { r: 0 }); });
model('peplaca', g => { for (const s of [-1, 1]) g.b(0.08, 0.5, 0.06, s * 0.36, 0, 0, PAL.woodD, { r: 0 }); }); // dois pés curtos, atrás da placa com o nome
const Numeros = {
  s: '', g: null, t: 0,
  passo(dt) {
    if ((this.t -= dt) > 0) return; this.t = 0.8; const L = []; if (S.made && mode !== 'obra' && !Visita.on) for (let p = 0; p < NP; p++) if (S.plots[p]) { const o = plotPos(p); L.push([p + 1, +(o.x + 0.3).toFixed(2), +(o.z + plotH(p) + 0.1).toFixed(2)]); } const k = L.length > 1 ? JSON.stringify(L) : ''; if (k === this.s) return; this.s = k;
    if (this.g) { scene.remove(this.g); this.g.traverse(m => { if (m.userData.px) { m.geometry.dispose(); m.material.map.dispose(); m.material.dispose(); } }); this.g = null; } if (!k) return; const G = this.g = new THREE.Group(); scene.add(G);
    for (const [n, x, z] of L) { const e = mesh(geo('numroca'), MAT.std); e.position.set(x, 0, z); G.add(e); const m = signMesh(n > 9 ? 15 : 11, 11, (c, W, H) => { pxPlate(c, W, H, '#f6e3b4', '#5b2d14', '#fff6dc', '#d9bd86'); pxText(c, String(n), W / 2, 8, '#5b2d14', F5); }); m.position.set(x, 0.5, z + 0.06); G.add(m); pinSign(m); }
  },
};
// ---------- o botão grande diz sempre a ação: entrar, comprar, ler, cuidar... o desenho e a placa dizem o lugar ----------
const VERBO = { banca: 'Abrir', galinheiro: 'Cuidar', boutique: 'Entrar', concessionaria: 'Entrar', banco: 'Entrar', museu: 'Entrar', cinema: 'Entrar', sorveteria: 'Comprar', nando: 'Comprar', marcenaria: 'Comprar', estacao: 'Comprar', mural: 'Ler', plantio: 'Ler', cartas: 'Ler', garagem: 'Abrir', obras: 'Ajudar', patio: 'Melhorar', campinho: 'Chutar', ponto: 'Embarcar', bomba: 'Ver', lote0: 'Ver', lote1: 'Ver', lote2: 'Ver', lote3: 'Ver', lote4: 'Ver', o0: 'Ver', o1: 'Ver', o2: 'Ver', o3: 'Ver' };
const NOMES0 = { feira: { Feira: 'Ver' } }; for (const f of FACT) NOMES0[f.id] = { [f.nm]: 'Ver' }; for (const t of CURT) VERBO['c_' + t] = 'Cuidar';
const verbos = () => { for (const o of POI) { const v = VERBO[o.id], n = NOMES0[o.id]; if (!v && !n) continue; const t = o.t; o.t = () => { if (!v) { const a = t(); return n[a] || a; } return v; }; } };
// ---------- liga tudo ----------
{ const v0 = Viz.passo; Viz.passo = function (dt) { v0.call(this, dt); if (!Dentro.on) Numeros.passo(dt); }; }
{ const m0 = montaMurais; montaMurais = () => { m0(); verbos(); for (const o of POI) if (ABRE[o.id]) Comercio.porta(o); Lares.monta(); };
  // as janelas da cidade apagam aos poucos depois das dez e voltam antes do sol
  const e0 = Est.passo; Est.passo = function (dt, ja) { e0.call(this, dt, ja); const h = S.time; U.tarde.value = Dentro.on ? 0 : h > 12 ? smooth(21.9, 23.6, h) : 1 - smooth(4.6, 5.8, h); }; }
