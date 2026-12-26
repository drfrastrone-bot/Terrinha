'use strict';
// ============================================================
// fazendas.js — 3.27: todas as fazendas de quem joga em uma lista só, com começar outra e excluir
// Excluir nunca apaga na hora: a fazenda passa 30 dias em Excluídas ('vale-lixo': [{ o: fazenda, t: hora, tp: 'duo' se é a dois, fotos, videos }]).
// Começar outra nunca apaga a de antes: ela fica guardada, em 'vale-guardadas' (raiz.js).
// Com a conta (login.js), entram na lista também as que só estão nela, e excluir vale para todos os aparelhos.
// ============================================================
const Lixo = {
  K: 'vale-lixo', DIAS: 30, MAX: 12,
  lista() { const L = readLocal(this.K), lim = Date.now() - this.DIAS * 864e5; return Array.isArray(L) ? L.filter(q => q && q.o && q.o.made && q.t > lim) : []; },
  // sem espaço, as fotos das mais antigas saem primeiro
  grava(L) { const N = L.map(q => Object.assign({}, q)); for (let i = N.length; ; i--) try { if (N.length) localStorage.setItem(this.K, JSON.stringify(N)); else localStorage.removeItem(this.K); return true; } catch (e) { if (!i) return false; delete N[i - 1].fotos; delete N[i - 1].videos; } },
  poe(o, tp, f) { const L = this.lista().filter(q => !(o.fz && q.o.fz === o.fz)); L.unshift(Object.assign({ o, t: Date.now(), tp: tp || '' }, f)); while (L.length > this.MAX) L.pop(); return this.grava(L); },
  dias(t) { const n = Math.max(1, Math.ceil(this.DIAS - (Date.now() - t) / 864e5)); return n > 1 ? `Some em ${n} dias` : 'Some amanhã'; },
  esvazia() { try { localStorage.removeItem(this.K); } catch (e) { } },
  // tira uma fazenda deste aparelho, com as fotos e, quando some de vez (tudo), também as cópias dela
  tiraDaqui(k, tudo) {
    const apaga = K => { for (const x of K) try { localStorage.removeItem(x); } catch (e) { } }; if (k[0] === 'g') { const L = Raiz.lista(); L.splice(+k.slice(2), 1); Raiz.grava(L); return; } if (k.slice(0, 2) === 'd:') { const c = k.slice(2); if (Cofre.KS === c) { Cofre.vaga(''); const o = readLocal(SAVE_KEY); if (o && o.made) Cofre.abre(o); else this.vazio(); } apaga(['', '-vez', '-reserva', '-quebrada', '-fotos'].map(x => c + x)); return; }
    apaga([SAVE_KEY, OLD_KEY, 'vale-fotos', 'vale-videos', RPEN]); if (tudo) apaga(['vale-reserva', 'vale-quebrada', 'terrinha-antes']); photos = {}; Filme.meus = null; Filme.c = {}; if (Cofre.KS === SAVE_KEY && S.made) { Cofre.marca(); this.vazio(); }
  },
  // nenhuma fazenda aberta. Quem joga continua com o mesmo rosto e os mesmos ajustes
  vazio() { const q = { nome: S.nome, look: S.look, set: S.set }; applySave(null); Object.assign(S, q); dressPlayer(); if (mode === 'title') titleInfo(); },
  // ---------- excluir ----------
  // k: o mesmo da lista. 'c:número' é uma que só está na conta
  pega(k) { if (k.slice(0, 2) === 'c:') return null; const q = Login.locais().find(q => q.k === k); return q && Login.viva(k) && mode !== 'title' ? { k, o: pack(), tp: q.tp } : q || null; },
  pede(k, volta) {
    const q = this.pega(k), c = q ? null : Login.nuvem()[k.slice(2)]; if (!q && !c) return; const nm = q ? q.o.farm : c.nm, conta = Login.on && (c || (q && !Login.D.so[q.o.fz] && (Login.D.L || {})[q.o.fz])), la = conta ? ' Ela some também dos seus outros aparelhos.' : '';
    sheet(`<div class="duo cp"><div>${q ? Copia.cartao(q.o) : this.cartaoN(c)}</div><div><h2>Excluir ${esc(nm)}?</h2><p>Ela vai para Excluídas e fica lá por ${this.DIAS} dias. Até lá, dá para trazer de volta do jeito que está.${la}</p><button class="btn ver" data-s="ok">Excluir</button><button class="btn go" data-s="n" data-ok data-v>Ficar com ela</button></div></div>`, { c: 'xl', lock: true, f: z => { closeSheet(); if (z !== 'ok') { volta(); return; } if (this.exclui(k)) { Snd.play('fecha'); toast(`${nm} está em Excluídas.`); volta(); } else { Snd.play('erro'); sheet(`<div class="day unb"><h2>Falta espaço neste aparelho</h2><p>Não coube em Excluídas, então nada mudou. Apague de vez uma das que estão lá e tente de novo.</p><button class="btn go" data-s="x">Entendi</button></div>`); } } });
  },
  exclui(k) {
    const q = this.pega(k); if (!q) { const id = k.slice(2); if (!Login.nuvem()[id]) return false; Login.D.L[id].x = Date.now(); Login.excluiu(id); return true; } if (!this.poe(q.o, q.tp, Login.fotos(q))) return false; const id = q.o.fz; this.tiraDaqui(k); if (Login.on && Login.D.L && Login.D.L[id]) Login.D.L[id].x = Date.now(); Login.excluiu(id); return true;
  },
  cartaoN(c) { return `<div class="fzc"><img alt="" class="fzk" src="${iconU('m:casa' + c.h)}"><b>${esc(c.nm)}</b><span>Dia ${c.d} · nível ${c.lv}</span><em>${rs(c.c)}</em></div>`; },
  // ---------- as excluídas ----------
  // as deste aparelho e as que só a conta ainda guarda
  todas() { const L = this.lista().map((q, i) => ({ k: 'l:' + i, nm: q.o.farm, d: +q.o.day, lv: +q.o.lv, t: q.t, o: q.o, id: q.o.fz })), N = Login.nuvem(); for (const id in N) if (N[id].x && !N[id].fim && !Login.D.Z[id] && N[id].x > Date.now() - this.DIAS * 864e5 && !L.some(q => q.id === id) && !Login.acha(id)) L.push({ k: 'c:' + id, nm: N[id].nm, d: N[id].d, lv: N[id].lv, t: N[id].x, h: N[id].h, id }); return L.sort((a, b) => b.t - a.t); },
  tela(volta) {
    const L = this.todas(); if (!L.length) { volta(); return; } sheet(`<div class="ptf"><div class="nth"><div><h2>Excluídas</h2><small>Depois de ${this.DIAS} dias, somem de vez</small></div><button class="btn sm fxx" data-s="v" data-v aria-label="Voltar">${svg('volta')}</button></div><div class="fzw">${L.map(q => `<div class="fzn"><div class="fzr">${this.figura(q)}<span><b>${esc(q.nm)}</b><small>Dia ${q.d} · nível ${q.lv}</small><small>${this.dias(q.t)}</small></span></div><button class="btn sm go" data-s="r:${q.k}">Trazer de volta</button><button class="fzx" data-s="z:${q.k}" aria-label="Apagar ${esc(q.nm)} de vez">${svg('lixo')}</button></div>`).join('')}</div></div>`, { c: 'xl ptg', f: async k => {
      closeSheet(); if (k === 'v') { volta(); return; } const q = L.find(q => q.k === k.slice(2)); if (!q) return; if (k[0] === 'r') { if (await this.recupera(q)) volta(); else this.tela(volta); return; }
      sheet(`<div class="day unb"><h2>Apagar ${esc(q.nm)} de vez?</h2><p>Dia ${q.d}, nível ${q.lv}. Não dá para desfazer.</p><div class="two"><button class="btn ver" data-s="ok">Apagar de vez</button><button class="btn go" data-s="n" data-ok data-v>Não apagar</button></div></div>`, { lock: true, f: z => { closeSheet(); if (z === 'ok') { this.apaga(q); Snd.play('fecha'); } this.tela(volta); } });
    } });
  },
  figura(q) { const im = q.o ? Copia.mapa(q.o) : ''; return im ? `<img alt="" src="${im}">` : `<img alt="" class="fzk" src="${iconU('m:casa' + (q.h || 0))}">`; },
  apaga(q) { if (q.k[0] === 'l') { const L = this.lista(), i = L.findIndex(z => z.t === q.t && z.o.farm === q.nm); if (i >= 0) L.splice(i, 1); this.grava(L); for (const K of ['vale-reserva']) { const R = readLocal(K); if (Array.isArray(R) && q.id) try { localStorage.setItem(K, JSON.stringify(R.filter(z => !z || !z.o || z.o.fz !== q.id))); } catch (e) { } } } if (q.id) Login.apagou(q.id); },
  // volta para as guardadas; a que é a dois volta para o lugar dela
  async recupera(q) {
    let e; if (q.k[0] === 'l') e = this.lista().find(z => z.t === q.t && z.o.farm === q.nm); else { Login.troca('Um momento', `Buscando ${esc(q.nm)}.`); try { await Login.token(); e = { o: await Login.desce(q.id), tp: Login.nuvem()[q.id].tp }; } catch (x) { } Login.troca(); if (!e) { toast('Sem internet agora. Tente de novo daqui a pouco.'); return false; } } if (!e) return false; const o = JSON.parse(JSON.stringify(e.o)); o.ts = Date.now();
    if (e.tp === 'duo') { const v = Duo.VAGAS.find(k => !(readLocal(k) || {}).made); if (!v) { toast('Já são três fazendas a dois neste aparelho. Exclua uma antes.'); return false; } try { localStorage.setItem(v, JSON.stringify(o)); } catch (x) { toast('Falta espaço neste aparelho.'); return false; } }
    else { const L = Raiz.lista(); if (L.length >= RMAX) { toast(`Já são ${RMAX} fazendas guardadas. Exclua uma antes.`); return false; } const g = { o }; for (const k of ['fotos', 'videos']) if (e[k]) g[k] = e[k]; L.push(g); if (!Raiz.grava(L)) { Raiz.grava(L.slice(0, -1)); toast('Falta espaço neste aparelho.'); return false; } }
    this.grava(this.lista().filter(z => !(z.t === q.t && z.o.farm === q.nm))); if (Login.on) { const l = Login.D.L && Login.D.L[o.fz]; if (l) delete l.x; Login.voltou(o.fz); } Snd.play('nivel'); toast(`${q.nm} voltou para as suas fazendas.`); return true;
  },
};
// o endereço de uma miniatura, para usar no meio de um texto
const iconU = k => { const m = /src="([^"]+)"/.exec(img(k)); return m ? m[1] : ''; };

Object.assign(Porta, {
  // ---------- todas as fazendas em um lugar só ----------
  fazendas() {
    const m = !!S.made, a = !m && Avo.salvo(), D = Duo.vagas(), R = Raiz.lista(), rs1 = Cofre.lista().length || readLocal(Cofre.KQ), N = Login.nuvem(), aqui = {}, X = Lixo.todas().length, volta = () => { if (mode === 'title') { titleInfo(); if (S.made || Duo.vagas().length || Raiz.lista().length || Object.values(Login.nuvem()).some(i => !i.x) || Lixo.todas().length) this.fazendas(); } };
    const eu = m ? readLocal(SAVE_KEY) : null; for (const o of [eu, ...D.map(q => q[1]), ...R.map(q => q.o)]) if (o && o.fz) aqui[o.fz] = 1; const C = Object.keys(N).filter(id => !N[id].x && !aqui[id] && !Login.D.X[id]).sort((p, q) => N[q].t - N[p].t);
    if (!m && !a && !D.length && !R.length && !C.length && !X) { if (rs1) Cofre.minhas(); else if (Login.pode && !Login.on) Login.tela(); else Copia.traz(); return; } if (Login.on && Date.now() - Login.lt > 20000) Login.passa();
    const onde = o => { if (!Login.on) return ''; const l = (Login.D.L || {})[o.fz]; return l && !l.x ? '' : 'só neste aparelho'; }, lin = (k, im, nm, d, lv, c, s, b) => `<div class="fzn"><button class="fzr" data-s="${k}" ${k === 'eu' ? 'data-ok' : ''}>${im}<span><b>${esc(nm)}</b><small>Dia ${d} · nível ${lv} · <u>${rs(Math.round(c))}</u></small><small>${(s = s.filter(Boolean).join(' · ')) && s[0].toUpperCase() + s.slice(1)}</small></span><em class="${b ? 'g' : ''}">${b || 'Entrar'}</em></button><button class="fzx" data-s="x:${k}" aria-label="Excluir ${esc(nm)}">${svg('lixo')}</button></div>`;
    const c = (o, k, s, b) => lin(k, Lixo.figura({ o }), o.farm, +o.day, +o.lv, +o.cash, [s, this.quando(o.ts), onde(o)], b), n = (id) => { const i = N[id]; return lin('c:' + id, Lixo.figura({ h: i.h }), i.nm, i.d, i.lv, i.c, ['Na conta', i.tp ? 'de vocês' : '', this.quando(i.t) + (i.dn ? ' ' + Login.em(i.dn) : '')]); };
    const ct = Login.pode ? `<button class="btn sm fzq" data-s="conta">${Login.on ? svg('perfil') + esc(Login.D.nm) : Login.G + 'Entrar'}</button>` : '';
    sheet(`<div class="ptf"><div class="nth"><div><h2>Suas fazendas</h2></div>${ct}<button class="btn sm fxx" data-s="x" aria-label="Fechar">${svg('x')}</button></div><div class="fzw">${eu && eu.made ? c(eu, 'eu', '') : ''}${C.map(n).join('')}${D.map(([k, o]) => c(o, 'd:' + k, 'De vocês')).join('')}${R.map((q, i) => c(q.o, 'g:' + i, 'Guardada')).join('')}${!m && !D.length && !R.length && !C.length ? `<p class="fzv">${a ? 'A história no sítio do ' + VONOME + ' espera por você.' : 'Nenhuma fazenda por aqui agora.'}</p>` : ''}</div>${m && (R.length || C.length) ? `<p class="tip">Ao entrar em outra, ${esc(S.farm)} fica guardada aqui na lista.</p>` : ''}${m && Raiz.quantas() ? `<button class="fzr rzl" data-s="nova">${img('m:ipe3c')}<span><b>Recomeçar com raízes</b><small>Leve ${Raiz.quantas() > 1 ? Raiz.quantas() + ' dons' : 'um dom'} e peças que só quem recomeça tem</small></span><em class="g">Ver</em></button>` : ''}<div class="ptb">${m && Raiz.quantas() ? '' : `<button class="btn sm" data-s="nova">${svg('mais')}Começar outra</button>`}<button class="btn sm" data-s="cod">${svg('copia')}Tenho um código</button>${rs1 ? '<button class="btn sm" data-s="cop">Cópias</button>' : ''}${X ? `<button class="btn sm" data-s="lixo">${svg('lixo')}Excluídas</button>` : ''}</div></div>`, { c: 'xl ptg', f: k => {
      closeSheet(); if (k.slice(0, 2) === 'x:') Lixo.pede(k.slice(2), volta); else if (k === 'eu') $('t-play').click(); else if (k === 'nova') sheetNew(); else if (k === 'cod') Copia.traz(); else if (k === 'conta') Login.tela(); else if (k === 'lixo') Lixo.tela(volta); else if (k === 'cop') { if (m) Cofre.reservas(); else Cofre.minhas(); } else if (k.slice(0, 2) === 'c:') Login.traz(k.slice(2)); else if (k.slice(0, 2) === 'd:') Duo.troca(k.slice(2), () => { toast(`Você está em ${S.farm}. Para jogar a dois, abra a porteira em Jogar junto.`); Login.entrei(); }); else if (k.slice(0, 2) === 'g:') Raiz.volta(+k.slice(2));
    } });
  },
  // ---------- começar outra ----------
  // do nível 4 em diante, quem recomeça escolhe os dons (raiz.js). Antes disso, a de agora fica guardada e outra começa
  outra() {
    if (Raiz.lista().length >= RMAX) { Raiz.escolhe(0); return; } sheet(`<div class="duo cp"><div>${Copia.cartao(pack())}</div><div><h2>Começar outra fazenda?</h2><p><b>${esc(S.farm)}</b> fica guardada do jeito que está, na lista de Fazendas.</p><p>Do nível 4 em diante, quem recomeça leva dons e peças raras.</p><button class="btn" data-s="ver">${svg('raiz')}Ver o que eu ganharia</button><button class="btn go" data-s="ok">Começar outra</button><button class="btn" data-s="x" data-v>Continuar nesta</button><div class="cpm" id="rz-m"></div></div></div>`, { c: 'xl', lock: true, f: k => { if (k === 'ok') Raiz.outra(); else if (k === 'ver') { closeSheet(); Raiz.espia(() => this.outra()); } } });
  },
});
