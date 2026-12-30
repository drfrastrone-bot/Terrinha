'use strict';
// ============================================================
// colocar.js — escolheu o que construir, plantar ou mudar de lugar? Os menus saem e fica só a fazenda.
// Colo.on diz que há algo na mão. Embaixo sobra uma barrinha com o nome, o preço e os botões.
// Com o controle, a alavanca leva a própria peça, de casa em casa, e a câmera vai junto.
// ============================================================
const Colo = {
  on: false, q: '', g: null, m: null, lad: '', esp: 0, ris: 0, foi: 0, fs0: '',
  // quanto o painel tapa do lado direito, em pontos do palco
  lado() { return this.on ? 0 : Stage.obw; },
  tem() { return mode === 'deco' ? Casa.sel >= 0 : mode === 'obra' && !!(Zero.pondo || Obra.tool || Obra.sel); },
  // o mundo fica parado: só os menus é que saem ou voltam
  tela() {
    const on = this.tem(); if (on !== this.on) { const d = Stage.obw / 2 / viewW * PX.wide(), O = mode === 'deco' ? Casa : Obra; O.cx += on ? d : -d; if (O === Obra && O.alvo && !on) O.alvo = null; this.on = on; this.q = ''; } $('obra').classList.toggle('so', on); if (!on) this.mexe(0);
  },
  zera() { this.on = false; this.q = ''; this.ris = 0; PX.abre.value.set(1, 0, 0, 0); $('obra').classList.remove('so', 'mexe'); },
  mexe(v) { $('obra').classList.toggle('mexe', !!v); }, // com o dedo na fazenda, até a barrinha some
  // o chão que a peça ocupa, em metros do mundo
  area() {
    const O = Obra, T = O.tool; let F = null; if (O.sel && O.sel.t === 'g') F = Canto.area(); else if (O.drag) F = O.drag.f || (O.drag.s.t === 'p' ? Sitio.foot(O.drag.s.id) : Sitio.footD(Sitio.DE[O.drag.s.i])); else if (O.sel) F = O.sel.F ? O.sel.F : O.sel.t === 'p' ? Sitio.foot(O.sel.id) : Sitio.DE[O.sel.i] && Sitio.footD(Sitio.DE[O.sel.i]); else if (T && T.k === 'deco' && O.gh) { const p = O.gh.position; F = Sitio.footD([T.id, p.x, p.z, O.gh.rotation.y]); } else if (T && this.c) F = this.c; if (!F) return null; const f = F.so ? F.so[0] : F; return [FZ.x0 + f[0], FZ.z0 + f[1], FZ.x0 + f[2], FZ.z0 + f[3]];
  },
  // a árvore que tapa o lugar fica rala, para dar para ver o chão
  copas() { const a = this.on && this.area(); if (a) PX.abre.value.set(...a); else PX.abre.value.set(1, 0, 0, 0); },
  sob(x, z) { const k = Zero.pondo; if (!k) return false; const F = Sitio.foot(k), a = x - FZ.x0, b = z - FZ.z0; return (F.so || [F]).some(f => a > f[0] - 0.4 && a < f[2] + 0.4 && b > f[1] - 0.4 && b < f[3] + 0.4); }, // o mato debaixo da construção nova sai do desenho
  // a casinha da grade que a ferramenta vai mudar
  casa(g) { const T = Obra.tool; if (!T) return null; const x = g[0] - FZ.x0, z = g[1] - FZ.z0; if (T.k === 'chao' || T.k === 'vias') { const t = T.k === 'chao' ? Obra.tam : 3, i = Math.round(x - t / 2), j = Math.round(z - t / 2); return [i, j, i + t, j + t]; } return [Math.floor(x), Math.floor(z), Math.floor(x) + 1, Math.floor(z) + 1]; },
  mostraCasa(g) { const T = Obra.tool; if (!T || T.k === 'deco' || T.k === 'ponte' || T.k === 'gpoe') return; const c = this.casa(g), n = c.join(); this.c = c; if (n !== this.cn || !Obra.cm.count) { this.cn = n; Obra.pinta(c, Terras.dono(c[0], c[1]) ? T.id === 0 || T.k === 'tira' ? 3 : 1 : 0); } },
  // toque na fazenda: a construção vai para lá
  toque(g) { const k = Zero.pondo, [x, z] = Zero.lugar(k); Obra.pega([x, z]); Obra.leva(g); if (Obra.drag.n) Obra.solta(); else Obra.solta(true); this.livra(); },
  // não coube onde a pessoa soltou: procura o lugar livre mais perto
  perto(D) { const id = D.s.id, q = PECAS[id], r = D.c[2] | 0; for (const [a, b] of _perto) { if (Math.hypot(a, b) > 3.6 || (q.eixo && b)) continue; const n = [D.n[0] + a, D.n[1] + b, r]; if (q.lim && (n[0] < q.lim[0] || n[0] > q.lim[1])) continue; if (q.faixa && n[1] >= q.faixa[1]) continue; if (!Obra.porque(id, n, D.O)) return n; } return null; },
  // a barrinha não pode ficar por cima da peça
  livra() { const a = this.area(), e = $('ob-sel'); if (!a || !e.classList.contains('on')) return; const r = Stage.ret(e), [x0, y] = toScreen(a[0], 0, a[3]), x1 = toScreen(a[2], 0, a[3])[0], d = y - r.y + 12; if (d > 0 && x1 > r.x && x0 < r.x + r.w) Obra.alvo = [Obra.cx, Math.min(20.5, Obra.cz + d * PX.wide() / viewW / PX.sin)]; },
  // ============================================================ com o controle
  tipo() { return mode === 'deco' ? 'movel' : Zero.pondo ? 'peca' : Obra.sel ? Obra.sel.t === 'g' ? 'canto' : Obra.sel.F ? 'piso' : 'peca' : Obra.tool ? Obra.tool.k : ''; },
  chave() { if (mode === 'deco') return 'c' + Casa.sel; const s = Obra.sel, T = Obra.tool; return Zero.pondo ? 'n' + Zero.pondo : s ? s.t === 'g' ? 'sg' + s.d.length + s.p + s.c.length : 's' + s.t + (s.id || (s.t === 't' ? s.k + s.o : s.i)) : T ? 't' + T.k + (T.k === 'gpoe' ? T.n : T.id) : ''; },
  meio() { const a = this.area(); return a ? [(a[0] + a[2]) / 2, (a[1] + a[3]) / 2] : [Obra.cx, Obra.cz]; },
  bota(o) { const b = document.querySelector(`#ob-sel [data-o=${o}]`); if (!b) return false; if (b.disabled) { Snd.play('erro'); buzz(30); Obra.dica(b.textContent); return true; } Pad.aperta(b); return true; },
  pad(dt, J, D, passo, lx, ly, lm, rx, ry, rm) {
    const O = mode === 'obra', ok = Pad.ok(), vo = Pad.volta(), rem = Pad.marca === 'rem', B = $('ob-sel'), T = Obra.tool, now = performance.now(), k = this.tipo(), ch = this.chave();
    if (ch !== this.q) { this.q = ch; this.lad = ''; this.g = null; this.esp = now + 200; this.foi = 0; this.rab = 0; if (O && !Obra.drag && (k === 'peca' || k === 'canto' || k === 'ponte')) Obra.alvo = k !== 'ponte' ? this.meio() : [44, T.z]; if (O && k !== 'peca' && k !== 'canto' && k !== 'ponte') { if (!this.m || dist(this.m[0], this.m[1], Obra.cx, Obra.cz) > 9) this.m = [Obra.cx, Obra.cz]; } }
    Pad.mao(0); if (rm) { if (O) { Obra.alvo = null; Obra.anda(rx * rm * dt * 520, ry * rm * dt * 520); } else Casa.cx += rx * rm * dt * 8; } if (k === 'piso') this.lad = 'barra'; /* chão escolhido: só falta dizer o piso */ if (O && (D[6] || D[7])) Obra.zm = clamp(Obra.zm * (1 + (D[7] ? -1 : 1) * dt * 1.2), 0.8, 2.3);
    // a barrinha, para o controle remoto: OK abre, as setas escolhem
    if (this.lad === 'barra') { if (!Pad.f || !Pad.f.isConnected || !B.contains(Pad.f)) { const L = Pad.itens(B); Pad.foca(L.find(e => Pad.sig(e) === Pad.fs) || B.querySelector('.obpi .on,[data-o=zpas].go,[data-o=zfaz]:not([disabled]),[data-o=pontefaz],[data-o=mtb],.ob-b.ok') || L[0], 1); } if (passo) Pad.anda(B, passo[0], passo[1]); if (J[ok] && now > this.esp && Pad.f) Pad.aperta(Pad.f); else if (J[vo]) { if (k === 'piso') { this.bota('larga'); return; } this.lad = ''; Snd.play('tique'); } Pad.anel(this.lad && Pad.f && Pad.f.isConnected ? Pad.f : null); return; }
    Pad.anel(null); let dx = 0, dz = 0, pa = 0; if (passo) { dx = passo[0]; dz = passo[1]; pa = 1; } else if (lm) { const v = Math.pow(lm, 1.6) * (k === 'movel' ? 11 : 10) * dt; dx = lx * v; dz = ly * v; }
    if (O) { if (k === 'peca') this.leva(dx, dz, pa); else if (k === 'canto') Canto.pad(dx, dz, pa); else if (k === 'ponte') { if (dz) { this.rab = pa ? 0 : this.rab + dz; const n = pa ? dz : Math.trunc(this.rab); if (n) { this.rab -= pa ? 0 : n; Obra.poePonte(T.z + n); buzz(4); } Obra.alvo = [44, T.z]; } } else this.mira(k, dx, dz, pa, J[ok] && now > this.esp, D[ok], rem); } else this.movel(dx, dz, pa);
    if (!this.on || this.chave() !== this.q) return;
    if (J[ok] && now > this.esp) { if (k === 'peca') { if (rem) { this.abreBarra(); return; } this.confirma(); } else if (k === 'canto') { if (rem && !Canto.D) { this.abreBarra(); return; } if (Canto.D) { if (Canto.D.no) { Obra.dica(Canto.D.no); Snd.play('erro'); buzz(30); } else Canto.solta(); } else this.bota('larga'); } else if (k === 'movel') { if (rem) { this.abreBarra(); return; } const e = Casa.d().mv[Casa.sel]; if (!Casa.cabe(e, Casa.sel)) { Obra.dica('Não cabe aqui'); Snd.play('erro'); buzz(30); } else { Casa.larga(); Snd.play('compra'); } } else if (k === 'ponte') this.bota('pontefaz'); return; }
    if (J[vo] && k === 'canto') { if (Canto.D) { Canto.solta(true); Snd.play('fecha'); } else this.bota('larga'); return; } if (k === 'canto' && (J[2] || J[3])) { if (Canto.D) Canto.solta(!!Canto.D.no); this.bota(J[2] ? 'gcop' : 'gtira'); return; }
    if (J[9]) { if (k === 'peca') this.confirma(); else if (k === 'movel') this.bota('larga'); else { this.fimRis(); this.bota('larga'); } return; }
    if (J[vo]) { if (this.ris) { this.fimRis(); return; } if (rem && k !== 'peca' && k !== 'movel' && k !== 'ponte' && Pad.itens(B).length > 1) { this.abreBarra(); return; } this.desiste(k); return; }
    if (J[2]) { this.poeNo(); if (!this.bota(k === 'deco' ? 'gira' : Obra.sel && Obra.sel.t === 'p' ? 'vira' : 'girar')) Snd.play('erro'); this.g = null; return; }
    if (J[3]) { if (k === 'peca' || k === 'movel') { this.poeNo(); if (!Zero.pondo && !this.bota('guarda')) this.bota('recolher'); } else this.bota('undo'); return; }
    if (J[4] || J[5]) { const L = [...B.querySelectorAll(B.querySelector('.ocr') ? '.ocr button' : B.querySelector('.obpi') ? '.obpi button' : '.obtm button')], i = L.findIndex(b => b.classList.contains('on')); if (L.length > 1) { this.poeNo(); Pad.aperta(L[(i + (J[5] ? 1 : L.length - 1)) % L.length]); this.cn = ''; } else this.bota('estampa'); return; }
    if (J[8]) { const L = [...B.querySelectorAll('.obpt button')]; if (L.length > 1) Pad.aperta(L[(L.findIndex(b => b.classList.contains('on')) + 1) % L.length]); else this.bota('ligar'); }
  },
  abreBarra() { this.poeNo(); this.lad = 'barra'; this.esp = performance.now() + 160; Pad.f = null; Pad.fs = ''; Snd.play('tique'); },
  // peça na mão: anda de casa em casa
  leva(dx, dz, pa) {
    const O = Obra; if (!dx && !dz) { if (O.drag && this.g && O.drag.n) this.g = this.na(O.drag); return; } if (!O.drag) { this.g = this.meio(); O.pega(this.g.slice()); O.leva(this.g); } const D = O.drag; if (pa && D.n) this.g = this.na(D); this.g[0] = clamp(this.g[0] + dx, Terras.X0, FZ.x0 + FZ.w); this.g[1] = clamp(this.g[1] + dz, Terras.Z0, FZ.z0 + FZ.h + 4); O.leva(this.g); const n = this.na(D); this.g = [clamp(this.g[0], n[0] - 0.6, n[0] + 0.6), clamp(this.g[1], n[1] - 0.6, n[1] + 0.6)]; O.alvo = this.meio(); this.foi = 1;
  },
  na: D => D.n ? [D.g[0] + D.n[0] - D.c[0], D.g[1] + D.n[1] - D.c[1]] : D.g.slice(),
  poeNo() { if (mode === 'obra' && Obra.drag) { Obra.solta(!Obra.drag.ok); this.g = null; } }, // assenta antes de girar ou pintar
  confirma() {
    const D = Obra.drag; if (D && !D.ok) { Obra.dica(D.no); Snd.play('erro'); buzz(30); return; } if (D) { Obra.solta(); this.g = null; } if (Zero.pondo) this.bota(Zero.pondo === 'patio' ? 'zpas' : 'zfaz'); else this.bota('larga');
  },
  desiste(k) {
    if (k === 'peca' && Obra.drag) { Obra.solta(true); this.g = null; if (!Zero.pondo) { Snd.play('fecha'); this.bota('larga'); return; } } if (k === 'movel') { const e = Casa.d().mv[Casa.sel]; if (this.foi && this.i0 && e) { [e[1], e[2], e[3]] = this.i0; Casa.hist.pop(); Casa.bom = this.i0.slice(); } } if (!this.bota('zlarga')) this.bota('larga');
  },
  // ferramenta na mão: a mira anda pela grade
  mira(k, dx, dz, pa, aperta, segura, rem) {
    const O = Obra, m = this.m; if (dx || dz) { if (pa) { m[0] = Math.floor(m[0]) + 0.5; m[1] = Math.floor(m[1]) + 0.5; } m[0] = clamp(m[0] + dx, Terras.X0 + 0.1, FZ.x0 + FZ.w - 0.1); m[1] = clamp(m[1] + dz, Terras.Z0 + 0.1, FZ.z0 + FZ.h - 0.1); O.alvo = m.slice(); }
    if (k === 'deco') { if (!O.gh || dx || dz) { const a = O.gh && O.gh.position.toArray().join(), f = O.fantasma(m)[2]; if (a && a !== O.gh.position.toArray().join()) { buzz(4); if (segura && this.pos && Sitio.livre(f, O.O0)) { O.poe(m); return; } } } if (aperta) { if (document.querySelector('#ob-sel [data-o=mtb]')) { this.bota('mtb'); return; } O.poe(m); this.pos = 1; } if (!segura) this.pos = 0; return; }
    if (k === 'area') { if (this.ris) { if (dx || dz) Canto.risca(m.slice()); if (rem ? aperta : !segura) { this.ris = 0; Canto.fim(); } } else { this.mostraCasa(m); if (aperta) { this.ris = 1; Canto.comeca(m.slice()); } } return; }
    if (k === 'gpoe') { if (!O.gh || dx || dz) Canto.fan(m); if (aperta) { if (document.querySelector('#ob-sel [data-o=gmat]')) { this.bota('gmat'); return; } Canto.poe(m); Canto.fan(m); } return; }
    if (k === 'tira') { this.mostraCasa(m); const [x, y] = toScreen(m[0], 0, m[1]), q = O.acha(x, y), d = q && q.t === 'd'; if (d) { O.pinta(Sitio.footD(Sitio.DE[q.i]), 3); this.cn = ''; } if (aperta) { if (d) O.recolhe(q.i); else { O.dica('Não tem nada para tirar aqui'); Snd.play('erro'); } } return; }
    this.mostraCasa(m); if (this.ris) { if (dx || dz) O.risca(m.slice()); if (!O.risco || O.risco.fim || (rem ? aperta : !segura)) this.fimRis(); } else if (aperta) { if (document.querySelector('#ob-sel [data-o=mtb]')) { this.bota('mtb'); return; } this.ris = 1; O.comeca(m.slice()); }
  },
  fimRis() { if (!this.ris) return; this.ris = 0; if (Canto.m) { Canto.fim(true); return; } if (Obra.risco) Obra.fimRisco(false); this.cn = ''; },
  // móvel, dentro de casa
  movel(dx, dz, pa) {
    const e = Casa.d().mv[Casa.sel]; if (!e || (!dx && !dz)) return; if (!this.g) { this.g = [e[1], e[2]]; this.i0 = [e[1], e[2], e[3]]; } if (pa) this.g = [e[1], e[2]]; const M = MOV[e[0]], [w, h] = Casa.med(e); this.g = [clamp(this.g[0] + dx, 0, Casa.larg() - w), M.o.p ? 0 : clamp(this.g[1] + dz, 0, 12 - h)]; const nx = Math.round(this.g[0]), nz = Math.round(this.g[1]); if (nx === e[1] && nz === e[2]) return; if (!this.foi) { this.foi = 1; Casa.marca(); } e[1] = nx; e[2] = nz; if (Casa.cabe(e, Casa.sel)) Casa.bom = [nx, nz, e[3]]; Casa.move(e); Casa.cx = Dentro.X + (e[1] + w / 2) / 2; Snd.play('passo');
  },
};

// ============================================================
// segurar o dedo (ou o botão do mouse) em cima de uma construção ou de um enfeite, durante o jogo:
// uma roda se fecha em volta do dedo e Arrumar abre com aquilo já escolhido. Mexeu o dedo, desiste.
// ============================================================
const Segura = {
  j: null, el: null, tm: 0,
  pode: () => mode === 'play' && !!S && S.made && !Dentro.on && !Visita.on && !P.veh && !P.auto && !P.path && !Cap.on && !Avo.on && !Salao.on && !Feira.on && !Oficio.on && !Gesto.on && !Lenha.J && !sheetOn && !Vivo.on,
  larga() { clearTimeout(this.tm); this.j = null; if (this.el) this.el.classList.remove('on'); },
  comeca(j, pid) { this.larga(); if (!this.pode()) return; this.j = j; this.pid = pid; this.tm = setTimeout(() => this.roda(), 260); },
  vale() { return this.j && joy === this.j && !joy.on && this.pode(); },
  roda() {
    if (!this.vale()) { this.larga(); return; } const j = this.j, q = Obra.acha(j.x, j.y); if (!q || (q.t !== 'p' && q.t !== 'd')) { this.larga(); return; } this.q = q; let e = this.el; if (!e) { e = this.el = document.createElement('div'); e.id = 'segura'; e.innerHTML = '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="26"/><circle class="v" cx="32" cy="32" r="26"/></svg><b></b>'; $('hud').parentNode.appendChild(e); }
    e.lastChild.textContent = q.t === 'p' ? PECAS[q.id].nm : DECB[Sitio.DE[q.i][0]].nm; e.style.transform = `translate(${Math.round(j.x)}px,${Math.round(j.y)}px)`; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); this.tm = setTimeout(() => this.abre(), 520);
  },
  abre() {
    if (!this.vale()) { this.larga(); return; } const q = this.q, z = q.t === 'p' ? Zero.lugar(q.id) : Sitio.DE[q.i].slice(1, 3); this.larga(); delete ptr[this.pid]; joy = null; jEl.classList.remove('on'); buzz(24); Obra.abre('mover'); if (mode !== 'obra') return; Obra.sg = 1; Obra.cx = clamp(z[0], Terras.X0 - 6, 38); Obra.cz = clamp(z[1], Terras.Z0 - 6, 20.5); Obra.escolhe(q);
  },
};
