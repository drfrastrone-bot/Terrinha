'use strict';
// ============================================================
// cofre.js — a fazenda guardada neste aparelho: uma janela por vez, cópia automática do dia e socorro na abertura
// 'vale-vez': quem gravou por último ("hora.janela"). Outra janela com o jogo aberto percebe e para de gravar.
// 'vale-reserva': [{ d: 'AAAA-MM-DD', o: fazenda }], uma por dia de verdade, as quatro mais novas. Com v, é a fazenda como estava antes de uma atualização: ficam as duas mais novas.
//   Com y, é a que ficou de fora quando a mesma fazenda andou em dois aparelhos (login.js): também as duas mais novas.
// 'vale-quebrada': a fazenda que não abriu, do jeito que estava, para nunca se perder.
// ============================================================
const Cofre = {
  K: 'vale-vez', KR: 'vale-reserva', KQ: 'vale-quebrada', KS: SAVE_KEY, KF: 'vale-fotos', eu: Math.random().toString(36).slice(2, 8), vez: null, cheio: 0, tn: 0,
  // a fazenda a dois mora em outro lugar, com a vez, as cópias e as fotos dela. Sem nome, volta para a fazenda de sempre
  vaga(k) { this.KS = k || SAVE_KEY; this.K = k ? k + '-vez' : 'vale-vez'; this.KR = k ? k + '-reserva' : 'vale-reserva'; this.KQ = k ? k + '-quebrada' : 'vale-quebrada'; this.KF = k ? k + '-fotos' : 'vale-fotos'; this.vez = this.le(); Cloud.conflict = false; this.fora = 0; photos = readLocal(this.KF) || {}; Filme.meus = null; Filme.c = {}; },
  le() { try { return localStorage.getItem(this.K); } catch (e) { return null; } },
  marca() { try { const v = Date.now().toString(36) + '.' + this.eu; localStorage.setItem(this.K, v); this.vez = v; } catch (e) { } },
  minha() { return this.le() === this.vez; },
  // ---------- gravar ----------
  poe(o) {
    const t = JSON.stringify(o); for (let i = 0; i < 2; i++) try { localStorage.setItem(this.KS, t); this.marca(); this.cheio = 0; return true; } catch (e) { if (i) break; try { localStorage.removeItem(this.KR); } catch (x) { } }
    this.cheio = 1; if (Date.now() - this.tn > 24e4) { this.tn = Date.now(); note({ app: 'ajustes', big: 1, t: 'A fazenda não está sendo salva', x: 'Falta espaço no aparelho. Guarde uma cópia', f: () => Copia.guarda() }); } return false;
  },
  // ---------- uma janela por vez ----------
  outra() { if (Cloud.conflict || !S || !S.made) return; Cloud.conflict = true; this.fora = 1; this.avisa(); },
  avisa() {
    if (!this.fora) return; if (mode !== 'play' || Volta.on || Avo.on || Cap.on || sheetOn) { if (mode === 'title') { this.fresca(); return; } if (mode === 'phone') Phone.close(true); setTimeout(() => this.avisa(), 700); return; }
    sheet(`<div class="day unb jan"><h2>A fazenda está aberta em outra janela</h2><p>Para nada se perder, ela só é salva em uma janela por vez. Você pode continuar por lá ou trazer o jogo para cá, do ponto mais novo.</p><button class="btn go" data-s="ok">Jogar nesta janela</button></div>`, { lock: true, f: () => { closeSheet(); if (this.fresca()) { stepCam(0, true); toast('Pronto. Agora o jogo está nesta janela.'); } } });
  },
  // abre o que está gravado, que pode ser mais novo do que o que está na tela
  fresca() {
    const o = readLocal(this.KS); this.fora = 0; if (!o || !o.made) { location.reload(); return false; } this.vez = this.le(); Cloud.conflict = false; if (!this.abre(o)) return false; photos = readLocal(this.KF) || {}; Filme.meus = null; Filme.c = {}; this.marca(); return true;
  },
  // ao entrar no jogo: pega a vez e tira a cópia do dia
  entra() { if (!S.made) return; if (!this.minha()) this.fresca(); this.marca(); this.reserva(); },
  // ---------- cópia automática do dia ----------
  hoje: () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); },
  lista() { const L = readLocal(this.KR); return Array.isArray(L) ? L.filter(q => q && q.o && q.o.made) : []; },
  reserva() {
    const T = this.lista(), d = this.hoje(), o = readLocal(this.KS), v = NOTAS[0].v; if (!o || !o.made) return; const at = o.nota && o.nota !== v && !T.some(q => q.v === v && q.o.farm === o.farm), ja = T.some(q => q.d === d && !q.y && q.o.farm === o.farm); if (!at && ja) return; T.unshift(at ? { d, o, v } : { d, o });
    this.guardaL(T);
  },
  guardaL(T) { let a = 0, b = 0, c = 0; const L = T.filter(q => q.y ? ++c <= 2 : q.v ? ++b <= 2 : ++a <= 4); while (L.length) try { localStorage.setItem(this.KR, JSON.stringify(L)); return; } catch (e) { L.pop(); } },
  // a mesma fazenda andou em dois aparelhos: a que não ficou vira uma cópia
  solta(o) { if (!o || !o.made) return; const T = this.lista(); T.unshift({ d: this.hoje(), o: JSON.parse(JSON.stringify(o)), y: 1 }); this.guardaL(T); },
  quando(d) { const [a, m, i] = d.split('-').map(Number), n = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(a, m - 1, i)) / 864e5); return n <= 0 ? 'Hoje, ao abrir' : n === 1 ? 'Ontem, ao abrir' : String(i).padStart(2, '0') + '/' + String(m).padStart(2, '0') + ', ao abrir'; },
  rot(q) { return q.y ? 'De outro aparelho' : q.v ? 'Antes da versão ' + esc(String(q.v)) : this.quando(q.d); },
  linha() { const L = this.lista(); return L.length ? `<button class="row" data-a="reservas"><div class="tx"><b>Cópias automáticas</b><span>Uma para cada dia em que você joga e uma antes de cada atualização</span></div>${svg('seta')}</button>` : ''; },
  cartoes(L, p, q, s) { return L.map((o, i) => `<button class="nvb" data-s="${p}${i}"><b>${q ? q(o) : esc(o.o.farm)}</b><span>${s ? s(o) : `Dia ${+o.o.day} · nível\u00a0${+o.o.lv}`}</span><em>${rsk(+o.o.cash)}</em></button>`).join(''); },
  reservas() { const L = this.lista(); sheet(`<div class="cpt"><h2>Cópias automáticas</h2><p>Toque em uma para ver a fazenda antes de trocar.</p><div class="nvd">${this.cartoes(L, 'r', q => this.rot(q))}</div><button class="btn" data-s="x">Fechar</button></div>`, { f: k => { const q = L[+k.slice(1)]; if (q) Copia.confere(q.o); } }); },
  // na abertura, sem fazenda em jogo: tudo o que está guardado neste aparelho
  tem() { return Raiz.lista().length + this.lista().length + (readLocal(this.KQ) ? 1 : 0); },
  minhas() {
    const G = Raiz.lista(), R = this.lista(), Q = readLocal(this.KQ);
    sheet(`<div class="cpt"><h2>Suas fazendas</h2><p>Todas estas estão guardadas neste aparelho.</p><div class="nvd">${this.cartoes(G, 'g')}${this.cartoes(R, 'r', 0, q => `${this.rot(q)}, no dia\u00a0${+q.o.day}`)}${Q ? this.cartoes([{ o: Q }], 'q', 0, () => 'Não abriu direito') : ''}</div><div class="two"><button class="btn" data-s="x">Fechar</button><button class="btn" data-s="cod">Tenho um código</button></div></div>`, { f: k => { if (k === 'cod') { closeSheet(); Copia.traz(); return; } const i = +k.slice(1); if (k[0] === 'g') { closeSheet(); Raiz.volta(i); } else Copia.confere(k[0] === 'r' ? R[i].o : this.conserta(Q)); } });
  },
  // ---------- socorro ----------
  // tira só o que este jogo não conhece e arruma o que veio com o tipo trocado
  conserta(o) {
    o = JSON.parse(JSON.stringify(o)); const B = newState(), so = (k, f) => { if (Array.isArray(o[k])) o[k] = o[k].filter(q => { try { return q !== null && f(q); } catch (e) { return false; } }); }, ch = (k, T) => { if (o[k] && typeof o[k] === 'object') for (const i of Object.keys(o[k])) if (!T(i)) delete o[k][i]; };
    const ac = o.ach; if (ac && typeof ac === 'object' && !Array.isArray(ac)) { for (const i in ac) if (!Number.isFinite(ac[i])) delete ac[i]; delete o.ach; } for (const k in B) if (o[k] !== undefined && (typeof o[k] !== typeof B[k] || o[k] === null || Array.isArray(o[k]) !== Array.isArray(B[k]))) { if (typeof B[k] === 'boolean' || typeof o[k] === 'boolean') o[k] = typeof B[k] === 'boolean' ? !!o[k] : +o[k]; else if (typeof B[k] === 'number' && typeof o[k] === 'string' && o[k] && Number.isFinite(+o[k])) o[k] = +o[k]; else delete o[k]; } if (ac && ac !== o.ach && typeof ac === 'object' && !Array.isArray(ac)) o.ach = ac;
    for (const k of ['stock', 'pr', 'tg', 'hist', 'off']) ch(k, i => ITEMS[i]); ch('veh', i => VEH_BY[i]); ch('fact', i => FACT.some(f => f.id === i)); so('animals', a => AN[a.type]); so('sp', a => SPON[a.id]); so('loans', l => LOANS[l.k]); so('contracts', c => CLI[c.cl] && Object.keys(c.need).every(i => ITEMS[i])); so('own', k => typeof k === 'string'); so('msgs', m => PEOPLE[m.who]); so('staff', q => STAFF_BY[q]); Copia.cabe(o);
    if (o.raiz) { const r = o.raiz, f = r.fund; o.raiz = { n: Math.max(1, Math.min(DONS.length, +r.n || 1)), d: Array.isArray(r.d) ? r.d.filter(k => DONS.some(q => q[0] === k)) : [], fund: f && typeof f.nm === 'string' ? f : { nm: String(o.farm || 'Nossa Terrinha'), d: +o.day || 1, lv: +o.lv || 1 } }; }
    if (o.wear) for (const s in o.wear) if (!['cor', 'est', 'ei'].includes(s) && o.wear[s] !== 'nada' && !WEARK[s + ':' + o.wear[s]]) o.wear[s] = B.wear[s] || 'nada'; if (!CROP[o.sel]) o.sel = 'trigo'; if (o.lay) { if (Array.isArray(o.lay.de)) o.lay.de = o.lay.de.filter(e => e && DECB[e[0]]); for (const k of ['it', 'off']) if (o.lay[k]) for (const i of Object.keys(o.lay[k])) if (!PECAS[i]) delete o.lay[k][i]; }
    Gar.poda(o); for (const k of ['T', 'C', 'G', 'W']) if (typeof o[k] !== 'string') { delete o.T; break; } return o;
  },
  // fazenda que até abriria, mas quebraria o jogo mais adiante: algo com o tipo trocado ou com um nome que este jogo não conhece
  torta(o) {
    const B = newState(), ob = v => !!v && typeof v === 'object' && !Array.isArray(v); for (const k in B) { const a = o[k], b = B[k]; if (k === 'ach' && ob(a)) { for (const i in a) if (!Number.isFinite(a[i])) return true; continue; } /* começa em 0 e vira a lista dos prêmios já resgatados */ if (a === undefined || b === null || typeof a === 'boolean' || typeof b === 'boolean') continue; if (a === null || typeof a !== typeof b || Array.isArray(a) !== Array.isArray(b)) return true; }
    return (o.staff || []).some(q => !STAFF_BY[q]) || (o.animals || []).some(a => !a || !AN[a.type]) || (o.cid !== undefined && (!(ob(o.cid) && ob(o.cid.f)) || Verba.torta(o.cid))) || Lar.torta(o.lar) || Degrau.torta(o.prg) || Caminho.torta(o) || Quadro.torta(o) || Fe.torta(o) || Viveiro.torta(o) || Buque.torta(o) || Domingo.torta(o) || Tear.torta(o) || Rotulo.torta(o) || Radio.torta(o) || Muti.torta(o) || Chale.torta(o) || Aula.torta(o) || Vinteum.torta(o) || Cisterna.torta(o.cis) || Varzea.torta(o) || (o.lj !== undefined && !Loja.limpa(o.lj)) || (o.rv !== undefined && !Violeiros.limpa(o.rv)) || Tinta.torta(o.casa) || Gar.torta(o) || (o.art !== undefined && !(Array.isArray(o.art) && Arte.limpa(o.art).length === o.art.length)) || (o.ano !== undefined && !(ob(o.ano) && Number.isFinite(o.ano.d))) || (!!o.raiz && !(Array.isArray(o.raiz.d) && ob(o.raiz.fund) && typeof o.raiz.fund.nm === 'string'));
  },
  tenta(o) { try { applySave(o); return true; } catch (e) { console.warn('fazenda não abriu', e); return false; } },
  abre(o) {
    if (!(o && this.torta(o)) && this.tenta(o)) return true; if (!o) return false; try { localStorage.setItem(this.KQ, JSON.stringify(o)); } catch (e) { } let c = null; try { c = this.conserta(o); } catch (e) { } if (c && this.tenta(c)) { try { localStorage.removeItem(this.KQ); } catch (e) { } return true; }
    this.tenta(null); this.mal = 1; return false;
  },
  socorre() {
    this.mal = 0; const R = this.lista(), q = R[0]; sheet(`<div class="cpt"><h2>Sua fazenda não abriu direito</h2><p>Ela continua guardada neste aparelho e nada foi apagado. ${q ? `Você pode continuar da cópia automática: ${this.quando(q.d).toLowerCase()}, dia ${+q.o.day}.` : 'Tente outra vez em alguns minutos: o jogo pode estar se atualizando.'}</p>${q ? '<button class="btn go" data-s="res">Continuar da cópia</button>' : ''}<button class="btn ${q ? '' : 'go'}" data-s="de">Tentar outra vez</button><button class="btn" data-s="cop">Copiar a fazenda para guardar</button></div>`, { lock: true, f: async k => {
      if (k === 'de') { location.reload(); return; } if (k === 'res') { Copia.confere(q.o); return; } const t = Codigo.faz(JSON.stringify(readLocal(this.KQ))); if (await Copia.copia(t)) toast('Copiado. Cole em uma conversa ou nas notas.'); else Copia.caixa({ t: 'Seu código', p: 'Selecione tudo, copie e guarde.', v: t, ok: 'Já copiei' });
    } });
  },
};
addEventListener('storage', e => { if (e.key === Cofre.K && e.newValue && e.newValue !== Cofre.vez && S && S.made && mode !== 'title' && !Duo.socio()) Cofre.outra(); });
