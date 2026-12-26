'use strict';
// ============================================================
// raiz.js — recomeçar com raízes: quem já tem fazenda pode começar outra vez, do zero, com vantagens que só existem assim
// S.raiz = { n: quantas, d: [dons escolhidos], fund: { nm, d: dia, lv, im: retrato visto de cima } }
// A fazenda de antes nunca é apagada: fica em 'vale-guardadas' (e na conta, quando houver) e dá para voltar para ela.
// outra(): começar outra antes do nível 4, sem dons. A de agora também fica guardada.
// ============================================================
IC.raiz = icPx(['.....xx.....', '..x..xx..x..', '..xx.xx.xx..', '...xxxxxx...', '....xxxx....', '.....xx.....', 'xxxxxxxxxxxx', '....xxxx....', '...xx..xx...', '..xx.xx.xx..', '.xx..xx..xx.', '.....xx.....']);
IC.bota = icPx(['............', '...xxxx.....', '...x..x.....', '...xxxx.....', '...xxxx.....', '...xxxx.....', '...xxxxx....', '...xxxxxxxx.', '...xxxxxxxxx', '...xxxxxxxxx', '...xx...xxxx', '............']);
model('ipe3c', g => { trunk(g, 2, 0.2, 0x7a5a48, 3); for (const [x, z, y, r, c, s] of [[-0.78, 0.12, 2.35, 0.86, [0xe0629a, 0xffb4d2], 31], [0.8, 0.1, 2.4, 0.86, [0xf0a81e, 0xffe25a], 33], [0, -0.2, 3.05, 0.95, [0xe6dfee, 0xffffff], 36]]) { g.push(x, 0, z); canopy(g, s, r, y, c, 5); g.pop(); } });
{ const d = { id: 'ipe3c', nm: 'Ipê de três cores', w: 1, h: 1, p: 300, lv: 1, c: 0.42, o: {}, g: 'arv', cx: 1 }; DECO.push(d); DECB[d.id] = d; }
{ const w = { s: 'hat', id: 'feltro', nm: 'Chapéu do vô', p: 3200, lv: 1, x: 1, ds: 'Só existe na cabeça de quem recomeçou.' }; WEAR.push(w); WEARK['hat:feltro'] = w; }

const DONS = [
  ['terra', 'Mão boa', 'Plantas 8% mais rápidas', 'plantar'], ['povo', 'Boa fama', 'Fama 50% mais rápida', 'megafone'],
  ['bicho', 'Jeito com bicho', 'Produzem 12% mais', 'pata'], ['pe', 'Pé na estrada', 'Andar 12% mais rápido', 'bota'],
  ['preco', 'Boa conversa', 'Vendas por 4% a mais', 'moeda'], ['saber', 'Experiência', 'Nível 8% mais rápido', 'astro'],
  ['obra', 'Mestre de obras', 'Obras 15% mais baratas', 'martelo'], ['bolso', 'Espaço de sobra', 'Celeiro 25% maior', 'caixa'],
];
const EXCL = [
  ['m:ipe3c', 'Ipê de três cores', 'Já plantado na chegada. Mostra as suas raízes.'], ['w:hat:feltro', 'Chapéu do vô', 'Vai direto para o guarda-roupa.'],
  ['m:rega_vo', 'Regador do vô', 'Três em cada dez sementes já nascem regadas.'], ['m:portal_f', 'Porteira de fundador', 'Dourada, com o nome da primeira fazenda.'],
];
model('rega_vo', g => { const c = 0xc87a3a, d = 0xf0b428; g.c(0.34, 0.3, 0.5, 0, 0, 0, [shade(c, 0.8), c], { seg: 16 }); g.c(0.35, 0.35, 0.06, 0, 0.46, 0, d, { seg: 16 }); g.c(0.35, 0.35, 0.05, 0, 0.02, 0, d, { seg: 16 }); g.push(0.26, 0.1, 0, 0, 0, -0.8); g.c(0.05, 0.08, 0.92, 0, 0, 0, c, { seg: 8 }); g.c(0.2, 0.07, 0.15, 0, 0.88, 0, d, { seg: 12 }); g.pop(); g.tor(0.22, 0.04, -0.34, 0.32, 0, d, {}); g.tor(0.2, 0.035, 0, 0.52, 0, d, {}); });
model('portal_f', g => { MODELS.portal(g); g.b(3.3, 0.7, 0.14, 0, 2.42, 0.16, [0xc98a1c, 0xf6c545], { r: 0.03 }); g.b(3.0, 0.42, 0.06, 0, 2.56, 0.24, 0xffe9a8, { r: 0.02 }); for (const s of [-1, 1]) g.s(0.16, s * 1.75, 2.78, 0.2, 0xffd75a, { det: 1 }); });

const RKEY = 'vale-guardadas', RPEN = 'vale-raiz', RMAX = 8;
const Raiz = {
  sel: [], quantas() { return S.made && S.lv >= 4 ? Math.min(8, Math.max(S.raiz ? S.raiz.n + (S.lv >= 10 ? 1 : 0) : 0, 1 + Math.floor(S.lv / 4))) : 0; },
  // ---------- fazendas guardadas ----------
  lista() { const L = readLocal(RKEY); return Array.isArray(L) ? L.filter(q => q && q.o && q.o.made) : []; },
  grava(L) { const N = L.map(q => Object.assign({}, q)); for (let i = N.length; ; i--) try { localStorage.setItem(RKEY, JSON.stringify(N)); break; } catch (e) { if (!i) return false; delete N[i - 1].fotos; delete N[i - 1].videos; } try { return JSON.parse(localStorage.getItem(RKEY)).length === L.length; } catch (e) { return false; } }, // sem espaço, as fotos das mais antigas saem primeiro; a fazenda nunca
  nuvem(L) { if (Cloud.g) try { Cloud.g.set({ ts: Date.now(), L: JSON.stringify(L.map(q => ({ o: q.o }))) }).catch(() => { }); } catch (e) { } },
  async busca() { if (!Cloud.g || this.lista().length) return; try { const d = await Cloud.g.get(), v = d && d.exists ? d.data() : null; if (v && v.L) this.grava(JSON.parse(v.L)); } catch (e) { } },
  esta() { const q = { o: pack() }; for (const k of ['fotos', 'videos']) try { const v = localStorage.getItem('vale-' + k); if (v) q[k] = v; } catch (e) { } return q; },
  veste(q) { photos = {}; Filme.meus = null; Filme.c = {}; for (const k of ['fotos', 'videos']) try { if (q && q[k]) localStorage.setItem('vale-' + k, q[k]); else localStorage.removeItem('vale-' + k); } catch (e) { } try { photos = q && q.fotos ? JSON.parse(q.fotos) : {}; } catch (e) { } },
  // ---------- telas ----------
  convida() { // uma vez, para quem já tinha fazenda antes desta novidade
    if (!S.made || S.obz || S.seen.raiz || this.quantas() < 1) return; S.seen.raiz = 1; const n = this.quantas();
    sheet(`<div class="duo rzi"><div class="rzp">${img('m:ipe3c')}<span><b>${n}</b>${n > 1 ? 'raízes' : 'raiz'}</span></div><div><small>${S.nome ? esc(S.nome) + ', um convite' : 'Um convite'}</small><h2>Sua fazenda criou raízes</h2><p>Agora toda fazenda começa do mato: você escolhe o lugar e constrói cada coisa, do poço ao celeiro. Quem já tem fazenda pode recomeçar com vantagens que ninguém mais ganha.</p><button class="btn go" data-s="ver">Ver o que eu ganho</button><button class="btn" data-s="x">Agora não</button><p class="tip">${esc(S.farm)} fica guardada. O convite continua em Ajustes.</p></div></div>`, { c: 'xl', f: k => { if (k === 'ver') { closeSheet(); this.abre(); } } });
  },
  abre() {
    const n = this.quantas(); if (!n) return false; this.sel = S.raiz ? S.raiz.d.slice(0, n) : []; sheet(this.html(n), { c: 'xl', f: (k, b) => {
      if (k.startsWith('d:')) { const d = k.slice(2), i = this.sel.indexOf(d); if (i >= 0) this.sel.splice(i, 1); else if (this.sel.length < n) this.sel.push(d); else { Snd.play('erro'); return; } b.classList.toggle('on', this.sel.includes(d)); b.setAttribute('aria-pressed', this.sel.includes(d)); const f = n - this.sel.length, o = $('rz-ok'); o.disabled = f > 0; o.textContent = f > 0 ? (f > 1 ? `Escolha mais ${f}` : 'Escolha mais uma') : 'Continuar'; }
      if (k === 'ok' && this.sel.length === n) { closeSheet(); this.confirma(n); }
    } }); return true;
  },
  html(n) {
    const f = n - this.sel.length; return `<div class="rz"><div class="nth"><div><small>Recomeçar com raízes</small><h2>Leve ${n > 1 ? n + ' dons' : 'um dom'} para a terra nova</h2></div><button class="btn sm" data-s="x">Agora não</button><button class="btn go sm" id="rz-ok" data-s="ok" ${f > 0 ? 'disabled' : ''}>${f > 0 ? (f > 1 ? `Escolha mais ${f}` : 'Escolha mais uma') : 'Continuar'}</button></div><div class="rzb"><div><p class="sec">${n < 8 ? 'Valem para sempre' : 'Todos os dons são seus.'}</p><div class="rzd">${DONS.map(([k, nm, ds, ic]) => `<button data-s="d:${k}" class="${this.sel.includes(k) ? 'on' : ''}" aria-pressed="${this.sel.includes(k)}"><i>${svg(ic)}</i><b>${nm}</b><span>${ds}</span></button>`).join('')}</div></div><div><p class="sec">Só para quem recomeça</p><div class="rze">${EXCL.map(([i, nm, ds]) => `<div>${img(i)}<p><b>${nm}</b><span>${ds}</span></p></div>`).join('')}</div></div></div></div>`;
  },
  confirma(n) {
    if (this.lista().length >= RMAX) { this.escolhe(n); return; }
    sheet(`<div class="duo cp"><div>${Copia.cartao(pack())}</div><div><h2>Pronto para recomeçar?</h2><p><b>${esc(S.farm)}</b> fica guardada do jeito que está. Para voltar a ela, toque em Fazendas, no menu inicial.</p><p>A história começa no sítio do ${VONOME}. Dá para pular. A cidade também começa pequena e cresce com você.</p><button class="btn go" data-s="ok">Guardar e recomeçar</button><button class="btn" data-s="cop">Enviar uma cópia antes</button><button class="btn" data-s="x">Ainda não</button><div class="cpm" id="rz-m"></div></div></div>`, { c: 'xl', lock: true, f: k => { if (k === 'cop') { closeSheet(); Copia.guarda(); return; } if (k === 'ok') this.recomeca(n); } });
  },
  // guarda até oito. Cheio, quem joga escolhe qual sai: nenhuma some sozinha
  escolhe(n, x) {
    const L = this.lista(), q = L[x]; if (q) { sheet(`<div class="duo cp"><div>${Copia.cartao(q.o)}</div><div><h2>Excluir ${esc(q.o.farm)}?</h2><p>Ela vai para Excluídas e fica lá por ${Lixo.DIAS} dias. Até lá, dá para trazer de volta.</p><button class="btn ver" data-s="ok">Excluir esta fazenda</button><button class="btn go" data-s="n" data-ok data-v>Ficar com ela</button></div></div>`, { c: 'xl', lock: true, f: k => { closeSheet(); if (k === 'ok') { Lixo.exclui('g:' + x); if (n) this.confirma(n); else Porta.outra(); } else this.escolhe(n); } }); return; }
    sheet(`<div class="rz"><div class="nth"><div><small>Já são ${L.length} fazendas guardadas</small><h2>Escolha uma para dar lugar</h2></div><button class="btn sm" data-s="x">Agora não</button></div><div class="rzg">${L.map((q, i) => `<div>${Copia.cartao(q.o)}<button class="btn" data-s="${i}">Excluir esta</button></div>`).join('')}</div></div>`, { c: 'xl', f: k => { closeSheet(); this.escolhe(n, +k); } });
  },
  recomeca(n) {
    const f = S.raiz ? S.raiz.fund : { nm: S.farm, d: S.day, lv: S.lv, im: Copia.mapa(pack(), 1) }; if (this.guarda()) this.parte({ n, d: this.sel.slice(0, n), fund: f, nome: S.nome || '', set: S.set, fid: S.fid });
  },
  outra() { if (this.guarda()) this.parte({ nome: S.nome || '', set: S.set }); },
  // a de agora vai para as guardadas. Sem espaço, nada muda
  guarda() { const L = this.lista(); L.unshift(this.esta()); if (this.grava(L)) { this.nuvem(L); return true; } this.grava(L.slice(1)); Snd.play('erro'); $('rz-m').innerHTML = '<span>Não deu para guardar neste aparelho, então nada mudou. Envie uma cópia e tente de novo.</span>'; $('rz-m').className = 'cpm er'; return false; },
  // daqui começa a história da fazenda nova. Com dons, eles esperam em 'vale-raiz' até a chegada
  parte(q) {
    const look = S.look; try { if (q.d) localStorage.setItem(RPEN, JSON.stringify(q)); else localStorage.removeItem(RPEN); localStorage.removeItem(SAVE_KEY); localStorage.removeItem(OLD_KEY); } catch (e) { } if (Nuvem.on) Nuvem.solta(); Cofre.marca(); this.pen = q.d ? q : null; closeSheet(); if (Phone.on) Phone.close(true); this.veste(null); Avo.esquece(); applySave(null); S.set = Object.assign(S.set, q.set); S.look = Object.assign({}, look); S.nome = q.nome; dressPlayer(); $('stage').classList.remove('t'); mode = 'play'; stepCam(0, true); sheetMake();
  },
  // na chegada à terra nova: os dons, o ipê, o chapéu e o regador
  chega() {
    const q = this.pen || readLocal(RPEN); this.pen = null; try { localStorage.removeItem(RPEN); } catch (e) { } if (!q || !Array.isArray(q.d)) return; S.raiz = { n: q.n, d: q.d.filter(k => DONS.some(d => d[0] === k)), fund: q.fund }; if (q.nome) S.nome = q.nome; if (q.fid) S.fid = q.fid; S.seen.raiz = 1; if (!S.own.includes('hat:feltro')) S.own.push('hat:feltro'); S.wear.hat = 'feltro'; dressPlayer(); return true;
  },
  // ---------- voltar para uma fazenda guardada ----------
  guardadas() {
    const L = this.lista(); if (!L.length) return; sheet(`<div class="rz"><div class="nth"><div><small>Suas fazendas</small><h2>${L.length > 1 ? 'Fazendas guardadas' : 'Fazenda guardada'}</h2></div><button class="btn go sm" data-s="x">Fechar</button></div><div class="rzg">${L.map((q, i) => `<div>${Copia.cartao(q.o)}<button class="btn" data-s="v:${i}">Voltar para ela</button></div>`).join('')}</div>${S.made ? `<p class="tip">${esc(S.farm)}, onde você está agora, fica guardada no lugar dela.</p>` : ''}</div>`, { c: 'xl', f: k => { if (k.startsWith('v:')) this.volta(+k.slice(2)); } });
  },
  volta(i) {
    const L = this.lista(), q = L[i]; if (!q) return; const eu = S.made ? this.esta() : null, N = L.slice(); if (eu) N[i] = eu; else N.splice(i, 1); if (!this.grava(N)) { this.grava(L); Snd.play('erro'); toast('Não deu para trocar agora. Nada mudou.'); return; } this.nuvem(N); const abre = mode === 'title'; closeSheet(); if (Phone.on) Phone.close(true); const o = JSON.parse(JSON.stringify(q.o)); o.ts = Date.now(); delete o.px; delete o.pz;
    try { applySave(o); this.veste(q); } catch (e) { applySave(eu ? eu.o : null); this.veste(eu); this.grava(L); Snd.play('erro'); toast('Não consegui abrir essa fazenda. A sua continua igual.'); return; } Cloud.conflict = false; if (!eu) { this.pen = null; try { localStorage.removeItem(RPEN); } catch (e) { } Avo.esquece(); } Cofre.marca(); saveLocal(); saveCloud(true); if (abre) titleInfo(); else { stepCam(0, true); S.nota = NOTAS[0].v; } Login.entrei(); Snd.play('nivel'); toast('Você está em ' + S.farm + '.');
  },
  // ---------- o ipê mostra as raízes ----------
  ipe() { return S.raiz ? Sitio.DE.find(e => e[0] === 'ipe3c') : null; },
  primeira: () => { const f = S.raiz.fund; return `<div class="fzc">${f.im ? `<img alt="" src="${f.im}">` : ''}<b>${esc(f.nm)}</b><span>Dia ${+f.d} · nível ${+f.lv}</span></div>`; },
  tela() { sheet(`<div class="duo cp"><div><p class="sec">Onde tudo começou</p>${this.primeira()}</div><div><h2>Suas raízes</h2><div class="rzk">${S.raiz.d.map(k => DONS.find(d => d[0] === k)).map(([, nm, ds, ic]) => `<p><i>${svg(ic)}</i><span><b>${nm}</b>${ds}</span></p>`).join('')}</div><button class="btn go" data-s="x">Fechar</button></div></div>`, { c: 'xl' }); },
  // a placa da porteira de fundador
  placa() {
    if (this.pl) { scene.remove(this.pl); this.pl = null; } if (!S || !S.raiz || !Zero.tem('porteira')) return; const t = 'RAÍZES DE ' + S.raiz.fund.nm.toUpperCase(), w = Math.max(48, Math.min(104, pxW(t, F5) + 14)), m = signMesh(w, 12, (c, W, H) => { pxPlate(c, W, H, '#7a4622', '#3b1f10', '#a8642f', '#5b3218'); pxText(c, t, W / 2, 9, '#ffe9a8', F5); }); m.position.set(LOC.porteira.x, 1.34, CERF + 0.16); scene.add(m); pinSign(m); this.pl = m;
  },
};
POI.push({ id: 'raizes', get x() { const e = Raiz.ipe(); return e ? e[1] : -999; }, get z() { const e = Raiz.ipe(); return e ? e[2] + 0.9 : -999; }, r: 1.5, t: () => 'Raízes', ic: 'raiz', on: () => !!Raiz.ipe(), f: () => Raiz.tela() });
