'use strict';
// ============================================================
// datas.js — as datas especiais (3.29): o convite, a lembrança que cada uma deixa e o álbum. As cenas ficam em anocenas.js (CAPH.ano).
// Cada data vale por semanas e volta todo ano. Quem perde uma não perde nada: ela fica no calendário, esperando a próxima vez.
// ============================================================
Object.defineProperty(GENTE, 'ano', { value: Object.assign({}, GENTE.vo, { c: '#e0703f' }), enumerable: false }); // quem aparece na pausa das cenas das datas
const LEMBR = { anonovo: ['virada'], carnaval: ['estand'], pascoa: ['ovosc'], maes: ['floresq'], pais: ['ferrav'], criancas: ['pipaq'], niver: ['nivcx', 'nivgl', 'nivlu'] };
// o convite: [quem chama, o que diz]
const DATAC = {
  anonovo: ['vo', 'Estou no vale para a virada! Mesa posta na beira do rio, e com você junto.'], carnaval: ['nando', 'O vale nunca teve bloco. Vai ter! Falta o nome, falta o povo e falta você.'], pascoa: ['duda', 'Os ovos chegaram e estão todos brancos! Vem pintar com a gente?'], maes: ['jacira', 'Vamos fazer uma surpresa para a Dona Cida? Ela cuida de todo mundo e nunca senta.'],
  pais: ['vo', 'Achei a minha caixa de ferramentas. Faltam um parafuso e a sua companhia.'], criancas: ['duda', 'Tem vento! Tem campo! Só falta a pipa. Você sabe fazer uma?'], niver: ['cida', 'Passa aqui no fim da tarde? Não é nada de mais. Não estranhe se estiver tudo muito quieto.'],
};
const Datas = {
  chama: '', fila: [], t: 0,
  existe: id => !!(CAPH.ano && CAPH.ano[id]),
  // ---------- lembranças: ficam guardadas em Decorar a casa ----------
  temMov(id) { const c = Casa.d(); return (c.gu[id] || 0) + c.mv.filter(e => e[0] === id).length + aCaminho('mov', id) > 0; },
  guarda(id) { const A = S.ano; if (!A) return; if (!A.l || Array.isArray(A.l)) A.l = {}; A.l[id] = Ano.hoje(); if (!this.temMov(id)) recebe('mov', id); saveLocal(); saveCloud(true); },
  // ganhou uma lembrança: o cartão espera as outras janelas fecharem
  ganha(id, tx) { this.guarda(id); this.fila.push([id, tx]); this.t = 0; },
  passo(dt) {
    if ((this.t -= dt) > 0 || !this.fila.length) return; this.t = 0.4; if (mode !== 'play' || sheetOn || !Login.folga()) return; const [id, tx] = this.fila.shift(), m = MOV[id]; Snd.play('nivel'); P.body.sente('feliz', 2); if (id === 'matoq' || id === 'mapav' || id === 'latinha' || id === 'barcog') Confete.solta(60);
    sheet(Gesto.ficha({ tag: 'Lembrança para a casa', c: '#ffd98a', im: img('m:mv_' + id + ''), nm: m.nm, tx, bt: '<button class="btn" data-s="cs">Pôr na casa</button><button class="btn go" data-s="x" data-ok>Guardar</button>' }), { c: 'fala', f: k => { closeSheet(); if (k === 'cs') this.casa(); } });
  },
  casa() { if (P.veh || P.x > 300) { toast('Está guardado em Decorar a casa.'); return; } toast('Em casa, toque em Decorar. Está nos guardados.'); const p = POI.find(q => q.id === 'casa'); if (p) goTo(p.x, p.z, 1, () => { if (p.f) p.f(); }); },
  // ---------- viver a data ----------
  convida(q) { const id = q.D.id, [w, x] = DATAC[id]; if (!this.existe(id)) return; note({ app: 'mapa', t: q.D.nm, x: `${GENTE[w].nm}: ${x}`, f: () => this.vai(id) }); },
  vai(id) {
    const D = DATAB[id], H = CAPH.ano && CAPH.ano[id]; if (!D || !H) return; if (Phone.on) Phone.close(true); const q = Ano.lista().find(k => k.D.id === id), v = q && Ano.viveu(q), [w, x] = DATAC[id]; if (!q || !q.ab) { toast(`${D.nm}: ${q ? 'começa em ' + Ano.dia(q.i) : 'ainda não'}.`); return; } if (mode !== 'play') return;
    sheet(`<div class="dtc" style="--c:${D.c}"><div class="dti"><img alt="" src="${icon('f:' + w + ':feliz')}"></div><small>${esc(v ? D.nm + ' · você já viveu' : D.nm)}</small><h2>${esc(H.cap.t)}</h2><p>“${esc(x)}”</p><div class="two"><button class="btn" data-s="x">Mais tarde</button><button class="btn go" data-s="vai" data-ok>${v ? 'Viver de novo' : 'Vamos!'}</button></div></div>`, { c: 'dtx', f: k => { closeSheet(); if (k === 'vai') setTimeout(() => { if (mode === 'play') Cap.abre('ano', id, v ? 1 : 0); }, 60); } });
  },
  // o fim da cena: anota o ano, dá a lembrança e mostra o cartão
  premia(id, tx) {
    const A = S.ano, D = DATAB[id], q = Ano.lista().find(k => k.D.id === id) || { a: Ano.data(Ano.hoje()).a }, L = LEMBR[id], m = L[(L.findIndex(k => !(A.l && A.l[k])) + L.length) % L.length], nv = !(A.l && A.l[m]), v = valeNv(9), xp = 60 + S.lv * 14, h1 = S.time, r = Cap.r0; if (!A.dt || Array.isArray(A.dt)) A.dt = {}; if (id === 'niver') S.set.av0 = q.a; A.dt[id] = q.a; this.guarda(m); stat('datas', 1); cash(v, 'presente'); addXp(xp);
    S.time = r.t; S.rain = r.r; Cap.livreSalva = 1; saveLocal(); saveCloud(true); Cap.livreSalva = 0; S.time = h1; S.rain = 0; Snd.play('meta'); buzz([20, 40, 40]);
    sheet(`<div class="cfim"><div class="cfi" style="--c:${D.c}">${img('m:mv_' + m + '')}</div><small>${esc(D.nm)} ${q.a}</small><h2>${esc(MOV[m].nm)}</h2><div class="flp dtl"><span><i>${svg('moeda')}</i>${rs(v)}</span><span><i>${svg('estrela')}</i>${xp} XP</span></div><p class="cmar">${svg('caixa')}<span>${esc(tx)} ${nv ? 'Está em Decorar a casa.' : 'A lembrança do ano passado ganhou companhia no álbum.'}</span></p><button class="btn go" data-s="x">Guardar com carinho</button></div>`, { c: 'capf', lock: 1 });
  },
  // ---------- o álbum das lembranças ----------
  pega(id) { if (!S.ano || !S.ano.l || !S.ano.l[id] || !MOV[id]) return; if (this.temMov(id)) { toast('Já está com você, em Decorar a casa.'); return; } recebe('mov', id); saveLocal(); Snd.play('abrecx'); toast(`${MOV[id].nm}: guardado em Decorar a casa.`); },
  itens() { const A = S.ano, l = A.l || {}, L = []; for (const m of MOVR) if (l[m.id]) L.push(['l:' + m.id, img('m:mv_' + m.id + ''), m.nm]); for (const o of LATAO) if (A.o && A.o[o[0]]) L.push(['o:' + o[0], img('m:an_' + o[0] + ''), o[1]]); for (let i = 0; i < (A.c | 0) && i < GARRA.length; i++) L.push(['c:' + i, `${svg('carta')}<b>${i + 1}</b>`, `Carta ${i + 1}`]); if (A.fo) L.push(['f:', `<img class="spi" alt="" src="${Vinda.rosto(A.fo)}">`, 'Retrato']); if (A.w && A.w.t) L.push(['w:', svg('carta'), 'Plano do ano']); return L; },
  tGuard(ver) {
    const A = S.ano, L = this.itens(), v = L.find(q => q[0] === ver) || L[0]; let d = `<div class="alr">${svg('caixa')}</div><h3>Nada guardado ainda</h3><p>As visitas, a lata do vô, as cartas do rio e as datas do ano deixam lembranças. Elas vêm morar aqui.</p>`;
    if (v) { const [k, i] = [v[0][0], v[0].slice(2)]; if (k === 'l') { const m = MOV[i], t = this.temMov(i); d = `<div class="alr">${img('m:mv_' + i + '')}</div><h3>${esc(m.nm)}</h3><p>${esc(m.ds)}</p>${t ? '<small>Está com você, em Decorar a casa</small>' : `<button class="btn sm go" data-s="pega" data-id="${i}">Pegar de novo</button>`}`; } else if (k === 'o') { const o = LATAO.find(q => q[0] === i); d = `<div class="alr">${img('m:an_' + i + '')}</div><h3>${esc(o[1])}</h3><p>“${esc(o[2])}”</p><small>Achado em ${Ano.dia(A.o[i], 1)}</small>`; } else if (k === 'c') { const n = +i, G = GARRA[n], an = A.rs && A.rs[n - 1], r = A.rs && A.rs[n]; d = `<div class="alc"><p>${G.a ? esc(G.a[an === 1 ? 1 : 0]) + ' ' : ''}${esc(G.x)}</p><b>Nair, da balsa</b></div><small>Você respondeu: ${esc((G.r[r | 0] || G.r[0]).toLowerCase())}</small>`; } else if (k === 'f') d = `<div class="pso"><img alt="Retrato" src="${Vinda.rosto(A.fo)}"></div><h3>Retrato na hora</h3><small>${Ano.dia(A.fo.d, 1)}</small>`; else d = `<div class="alr">${svg('brilho')}</div><h3>O plano de ${A.w.a}</h3><p>${A.w.a > Ano.data(Ano.hoje()).a ? 'O papel está na caixa do vô Quim, até a virada.' : ''} “${esc(A.w.t)}”</p>`; }
    return `<div class="alg">${L.map(q => `<button class="alq ${v === q ? 'on' : ''}" data-s="ver" data-id="${q[0]}" aria-label="${esc(q[2])}">${q[1]}</button>`).join('') + Array.from({ length: Math.max(0, 10 - L.length) }, () => '<div class="alq nao"></div>').join('')}</div><div class="alf">${d}</div>`;
  },
};
