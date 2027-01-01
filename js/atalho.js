'use strict';
// ============================================================
// atalho.js — tudo à mão: prêmios em um toque só e o botão grande que sempre sabe o próximo trabalho
// ============================================================
const Premios = {
  lista() { // tudo o que já dá para pegar agora
    const O = []; if (!S || !S.made) return O; if (Hoje.pronto() && !S.td.bau) O.push({ id: 'bau', ic: img('m:bau'), t: 'Baú do dia', x: 'As três tarefas estão feitas', v: Hoje.bau(), f: () => Hoje.abre(1) });
    for (const a of ACH) if (achOk(a)) { const k = achT(a); O.push({ id: 'a' + a.id, ic: img(a.ic), t: a.nm, x: `${fk(a.n[k])} ${a.un}`, v: a.r[k], f: () => achClaim(a.id) }); }
    if (!Autom.on('ped')) for (const c of S.contracts) if (contractOk(c)) O.push({ id: 'c' + c.id, ic: `<i class="av" style="background:${CLI[c.cl].c}">${ini(CLI[c.cl].nm)}</i>`, t: CLI[c.cl].nm, x: `Pedido completo: ${rs(c.pay * sellMul())}`, b: 'Ir ao mural', sai: 1, f: () => Lugar.vai('contratos') });
    for (const e of S.enc) if (e.st === 2 && this.minha(e)) O.push({ id: 'e' + e.id, ic: Entrega.foto(e), t: Entrega.nome(e), x: 'A caixa está na porteira', b: 'Ir abrir', sai: 1, f: () => Entrega.vai(e) });
    const s = !Autom.on('marca') && SPONS.find(q => sponState(q.id).ok); if (s) O.push({ id: 's' + s.id, ic: `<i class="av" style="background:${s.c[0]};color:${s.c[1]}">${ini(s.nm)}</i>`, t: s.nm, x: `Quer pagar ${rs(s.day)} por dia`, b: 'Ver', sai: 1, f: () => Lugar.vai('patrocinios', { now: 1, foco: `[data-a=sign][data-id="${s.id}"]` }) }); return O;
  },
  minha: e => !Autom.on('cx') || e.k === 'cel', // a equipe não vai abrir: fica para você
  n() { let n = Hoje.pronto() && !S.td.bau ? 1 : 0; n += achReady(); if (!Autom.on('ped')) for (const c of S.contracts) if (contractOk(c)) n++; for (const e of S.enc) if (e.st === 2 && this.minha(e)) n++; return n + (!Autom.on('marca') && SPONS.some(s => sponState(s.id).ok) ? 1 : 0); },
  html() {
    const L = this.lista(), P2 = L.filter(q => !q.sai), v = P2.reduce((a, q) => a + q.v, 0); return `<div class="prm"><div class="nth"><div><small>${L.length ? L.length === 1 ? 'Um item esperando você' : L.length + ' itens esperando você' : 'Tudo em dia'}</small><h2>${L.length ? 'Resgatar' : 'Tudo resgatado!'}</h2></div>${P2.length ? `<button class="btn go" data-s="tudo">${P2.length > 1 ? 'Pegar tudo' : 'Pegar'} <b>+${rsk(v)}</b></button>` : ''}<button class="btn sm fxx" data-s="x" aria-label="Fechar">${svg('x')}</button></div><div class="ntl um">${L.length ? L.map(q => `<div class="nti pri" data-i="${q.id}"><div class="pim">${q.ic}</div><div><b>${q.t}</b><span>${q.x}</span></div><button class="pr ${q.sai ? 'alt' : ''}" data-s="um" data-i="${q.id}">${q.sai ? q.b : '+' + rsk(q.v)}</button></div>`).join('') : `<div class="fim">${svg('ok')}<span>Quando um prêmio, um pedido ou uma caixa ficar pronto, o botão Resgatar aparece no alto da tela.</span></div>`}</div></div>`;
  },
  abre() {
    if (mode === 'phone') Phone.close(true); sheet(this.html(), { c: 'xl', f: (k, b) => {
      const L = this.lista(); if (k === 'tudo') { let t = 0; for (let i = 0; i < 60; i++) { const q = this.lista().find(z => !z.sai); if (!q) break; const v = q.f(); if (!v) break; t += v; } this.festa(t); return; }
      const q = L.find(z => z.id === b.dataset.i); if (!q) return; if (q.sai) { closeSheet(); q.f(); return; } this.festa(q.f());
    } });
  },
  festa(v) { if (v) { Snd.play('meta'); buzz([20, 40, 40]); } saveLocal(); const R = this.n(); if (!R) { closeSheet(); toast('Resgatado! +' + rs(v)); } else $('sheet-b').innerHTML = this.html(); HUD.bt = 0; },
};

// ---------- próximo trabalho: o que o botão grande oferece quando não há nada bem na sua frente ----------
const Proximo = {
  c: null, t: 0,
  livre() { return !Ctx.k || Ctx.k === 'esp' || (Ctx.k === 'dog' && !S.cac && !!this.c && !(S.td && S.td.L.some(t => t.k === 'pet' && !t.ok))); }, // o Caramelo não esconde o trabalho: para o carinho, basta tocar nele
  acha() {
    if (Visita.on || Cap.on || Dentro.on || P.veh || P.x > 40 || Pesca.st || Vale.pas || Field.cam || !S.made) return null; if (Oficio.mao && Oficio.mao.t < 16) return { t: 'Levar', ic: OFI[Oficio.mao.em].ic, f: () => Oficio.leva() }; if (Carga.pronto() && (Carga.mao || (Carga.prox() && !Autom.on('carga')))) return { t: Carga.mao ? 'Levar' : 'Carregar', ic: 'caixa', n: Carga.falta(), f: () => Carga.vai() }; const n = stockN(), cap = barnCap(); if (S.enc.some(e => e.st === 2 && !e.ab && Premios.minha(e))) return { t: 'Buscar', ic: 'presente', f: () => Entrega.vai() }; if (n >= cap) return { t: 'Vender', ic: 'moeda', f: () => openApp('mercado', { now: 1, foco: '[data-a=sellall]' }) };
    const N = {}, D = {}; for (let i = 0; i < TILES; i++) { const k = tileNeed(i); if (!k || (k === 'plantar' && !Semente.pode(CROP[S.sel]) && !(!Semente.conta() && Semente.outra(0)))) continue; N[k] = (N[k] || 0) + 1; const d = dist(P.x, P.z, tileX(i), tileZ(i)); if (!D[k] || d < D[k][0]) D[k] = [d, i]; } const an = S.animals.reduce((a, q) => a + (q.rdy ? 1 : 0), 0);
    if (N.colher) return { t: 'Colher', ic: 'colher', n: N.colher, f: () => goHarvest() }; if (an) return { t: 'Recolher', ic: 'pata', n: an, f: () => goPets() }; for (const k of ['regar', 'plantar', 'arar']) if (N[k]) return { t: LABEL[k], ic: k, n: N[k], f: () => { const i = D[k][1]; goTo(tileX(i), tileZ(i), 1, () => { P.auto = { k, p: (i / 48) | 0 }; }); } }; return null;
  },
  passo(dt) { if ((this.t -= dt) > 0) return this.c; this.t = 0.5; const a = this.c; this.c = mode === 'play' ? this.acha() : null; if (a && this.c && a.t === this.c.t) this.c.v = a.v; return this.c; },
};
