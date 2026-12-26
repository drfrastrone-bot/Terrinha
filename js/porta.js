'use strict';
// ============================================================
// porta.js — 3.24.1: por onde se entra e por onde se sai
// As medidas e os textos do menu inicial (o resto dele está em capa.js), as fazendas deste aparelho e o caminho de volta:
// da fazenda de outra pessoa ou do jogo a dois para a fazenda de quem joga ou para o menu.
// Nada novo no salvamento.
// ============================================================
const Porta = {
  vai: '', indo: 0, // vai: o que fazer quando o menu abrir. 'menu' fica nele, 'nova' começa a fazenda de quem ainda não tem
  // ---------- onde a pessoa está ----------
  fora: () => !!S && (!!Visita.on || Duo.socio() || (S.made && Duo.emDuo())),
  // a fazenda de quem joga, quando não é esta
  minha() { const o = Visita.on ? Visita.on.eu : Duo.socio() ? Duo.on.eu : Duo.emDuo() ? readLocal(SAVE_KEY) : null; return o && o.made ? o : null; },
  aberta: () => !!(Vivo.on && Vivo.on.d),
  rotulo() { return this.fora() ? this.minha() ? 'Minha fazenda' : 'Sair' : 'Fechar porteira'; },
  // o botão que leva embora fica sempre à vista: na faixa da visita ou embaixo do relógio
  botao() {
    if (!S) return; const v = !!Visita.on, t = mode !== 'title' && mode !== 'boot' && (this.fora() || (this.aberta() && Vivo.on.coop)) ? this.rotulo() : '';
    for (const [id, q] of [['b-casa', v ? '' : t], ['vis-x', v ? t || 'Sair' : '']]) { const b = $(id); if (b.t === q) continue; b.t = q; b.hidden = !q; if (q) b.innerHTML = svg(q === 'Minha fazenda' ? 'casa' : 'sair') + `<b>${q}</b>`; }
  },
  // ---------- para onde você quer ir? ----------
  abre() {
    if (mode === 'phone') Phone.close(true); if (mode !== 'play' || sheetOn) return; stopAll(); const V = Vivo.on, vis = Visita.on, soc = Duo.socio(), fora = this.fora(), eu = fora ? this.minha() : null, G = this.aberta() ? Object.values(V.G).map(g => g.nm) : [], nm = vis ? String(vis.o.nome || '').slice(0, 16) : soc && V ? V.nm : '', dar = vis && vis.eu && (vis.eu.vg || {})[vis.o.id] !== new Date().toDateString();
    const quem = G.length ? esc(G.slice(0, -1).join(', ') + (G.length > 1 ? ' e ' : '') + G[G.length - 1]) + (G.length > 1 ? ' voltam' : ' volta') + ' para casa' : '';
    const t = soc ? `${esc(S.farm)} continua com ${esc(nm)}, com tudo o que vocês fizeram. Dá para voltar quando a porteira estiver aberta.` : vis ? `${esc(S.farm)} fica aqui, esperando a sua próxima visita.` : fora ? `${esc(S.farm)} fica guardada neste aparelho${quem ? `, e ${quem}` : ''}.` : quem ? `${quem}. Dá para abrir a porteira de novo quando quiser.` : 'Ninguém mais consegue entrar até você abrir de novo.';
    const c = (k, i, b, s, on) => `<button class="vvp ${on ? 'viva' : ''}" data-s="${k}">${i}<span><b>${b}</b><small>${s}</small></span>${svg('seta')}</button>`, ic = (k, cor) => `<i class="pti" style="background:${cor}">${svg(k)}</i>`;
    sheet(`<div class="day unb vvi poj"><small>${vis ? 'Visitando ' + esc(nm || 'uma fazenda') : soc ? 'Jogando com ' + esc(nm) : fora ? 'Na fazenda de vocês' : 'Jogando junto'}</small><h2>Para onde você quer ir?</h2><p>${t}</p><div class="vvi1 ${dar ? 'tres' : ''}">${fora ? eu ? c('casa', img('m:casa' + clamp(+eu.house || 0, 0, 3)), 'Voltar para a minha fazenda', `${esc(eu.farm)} · dia ${+eu.day} · nível ${+eu.lv}`, 1) : c('nova', ic('plantar', '#5fae3f'), 'Começar a minha fazenda', `Do mato, com a história do ${VONOME}`, 1) : c('fecha', ic('sair', '#5fae3f'), 'Parar de jogar junto', 'Fecha a porteira, e você continua aqui', 1)}${dar ? c('dar', ic('presente', '#e07a1c'), 'Deixar um presente', 'Do seu celeiro, com um recado') : ''}${c('menu', '<img class="ptl" alt="" src="icones/terrinha-192.png">', 'Menu inicial', 'Fazendas, jogar junto e ajustes')}</div><button class="btn" data-s="x" data-v>Ficar mais um pouco</button></div>`, { c: 'med', f: k => { closeSheet(); if (k === 'dar') Visita.presente(); else this.sai(k); } });
  },
  sai(k) {
    this.vai = k === 'casa' || k === 'fecha' ? '' : k; if (Visita.on) Visita.volta(0, k === 'casa' ? () => toast('Você está na sua fazenda.') : null); else if (Duo.socio()) Duo.sai(k === 'casa' ? 'Você está na sua fazenda.' : ''); else if (k === 'casa' || k === 'nova') Duo.casa(); else if (k === 'fecha') Vivo.fecha(); else this.menu();
  },
  // ---------- de volta ao menu inicial ----------
  // tudo salvo. O menu mostra sempre a fazenda de quem joga, mesmo vindo de uma a dois
  async menu() {
    if (this.indo || mode === 'title' || !S.made || Cap.on || Avo.on || Salao.on) return; this.indo = 1; this.vai = this.vai || 'menu'; if (Phone.on) Phone.close(true); if (sheetOn) closeSheet(); sheetQ = []; stopAll(); if (this.aberta()) await Vivo.fecha(1); mode = 'fade'; $('fade').classList.add('on'); setTimeout(() => {
      this.indo = 0; let o = pack(); saveLocal(); const q = { nome: S.nome, look: S.look, wear: S.wear }; if (Dentro.on) Dentro.larga(); if (Duo.emDuo()) { Cofre.vaga(''); o = readLocal(SAVE_KEY); } if (o && o.made) Cofre.abre(o); else { applySave(null); Object.assign(S, q); dressPlayer(); } this.poe(); $('fade').classList.remove('on');
    }, 380);
  },
  poe() { const k = this.vai; this.vai = ''; mode = 'title'; $('stage').classList.add('t'); this.capa(); if (k === 'nova') setTimeout(() => { if (mode === 'title' && !sheetOn) $('t-play').click(); }, 500); },
  // ---------- o menu ----------
  // Tudo sai da largura da coluna, que cabe no que sobra da tela: conta o recorte da câmera e a barra de baixo do aparelho
  mede() {
    const t = $('title'), e = t.style, q = getComputedStyle(t), n = k => parseFloat(q[k]) || 0, H = Stage.h - n('paddingTop') - n('paddingBottom') - 6, W = Stage.w - n('paddingLeft') - n('paddingRight'); if (!(H > 0) || !(W > 0)) return; const p = (k, v) => e.setProperty(k, Math.round(v) + 'px'), tl = t.querySelector('.tl');
    let w = Math.min(W * 0.46, H / ($('t-viv').hidden ? 0.92 : 1.07), Math.max(560, H * 0.62)); const lado = () => (W - w) / 2 - 10; for (let i = 0; i < 4; i++) {
      p('--tw', w); p('--tl', w * 0.93); p('--tg', Math.max(4, w * 0.021)); p('--tj2', w * 0.165); p('--th', w * 0.134); p('--t1', w * 0.105); p('--t2', w * 0.078); p('--t4', w * 0.068); p('--t3', Math.max(15, w * 0.056)); const h = Stage.ret(tl).h - H; if (h <= 0) break; w = Math.max(180, w - h);
    }
    const lg = Math.min(lado(), w * 0.78), a = Math.min(lg * 1.06, H * 0.66), k = Math.max(2, Math.round(a / 92)), b = clamp(Math.round(a / k), 64, 116); p('--te', lg); p('--tb', b * k); Capa.n = b; Capa.monta();
  },
  // o que espera por quem voltar
  espera() { let p = 0, n = 0; for (let i = 0; i < TILES; i++) if (crop[i] >= 0) { n++; if (grow[i] >= 1) p++; } return p > 1 ? p + ' plantas prontas' : p ? 'Uma planta pronta' : n ? 'As plantas estão crescendo' : 'A terra espera por sementes'; },
  capa(t) {
    if (!S) return; const m = !!S.made, a = !m && Avo.salvo(); $('t-viv').hidden = !Fio.pode; $('t-pn').textContent = m || a ? 'Continuar' : 'Começar'; $('t-pf').textContent = t ? 'Um momento' : m ? S.farm : `Sítio do ${VONOME}`; $('t-info').textContent = t || (m ? `Dia ${S.day} · ${Est.e().nm} · nível\u00a0${S.lv}` : a ? 'A história espera por você' : 'A sua terra começa aqui'); $('t-pe').textContent = !t && m ? this.espera() : '';
    const tem = m || a || Cofre.tem() || Duo.vagas().length; $('t-faz').querySelector('b').textContent = tem ? 'Fazendas' : 'Já tenho uma fazenda'; $('t-nov').classList.toggle('tem', m && S.nota !== NOTAS[0].v); $('t-ver').textContent = 'Versão ' + NOTAS[0].v; if (!t) Capa.frase(); this.mede();
  },
  quando(t) { if (!(t > 0)) return ''; const d = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(t).setHours(0, 0, 0, 0)) / 864e5); return d < 0 || d > 3650 ? '' : d === 0 ? 'jogada hoje' : d === 1 ? 'jogada ontem' : `jogada há ${d} dias`; },
  // todas as fazendas deste aparelho em um lugar só
  fazendas() {
    const m = !!S.made, a = !m && Avo.salvo(), D = Duo.vagas(), R = Raiz.lista(), rs1 = Cofre.lista().length || readLocal(Cofre.KQ); if (!m && !a && !D.length && !R.length) { if (rs1) Cofre.minhas(); else Copia.traz(); return; }
    const eu = m ? readLocal(SAVE_KEY) : null, c = (o, k, s, b) => { const im = Copia.mapa(o), q = this.quando(o.ts); return `<button class="fzr" data-s="${k}" ${k === 'eu' ? 'data-ok' : ''}>${im ? `<img alt="" src="${im}">` : ''}<span><b>${esc(o.farm)}</b><small>Dia ${+o.day} · nível ${+o.lv} · <u>${rs(Math.round(+o.cash))}</u></small><small>${[s, q].filter(Boolean).join(' · ')}</small></span><em class="${b ? 'g' : ''}">${b || 'Entrar'}</em></button>`; };
    sheet(`<div class="ptf"><div class="nth"><div><h2>Suas fazendas</h2></div><button class="btn sm fxx" data-s="x" aria-label="Fechar">${svg('x')}</button></div><div class="fzw">${eu && eu.made ? c(eu, 'eu', 'A sua') : ''}${D.map(([k, o]) => c(o, 'd:' + k, 'De vocês')).join('')}${R.map((q, i) => c(q.o, 'g:' + i, 'Guardada', 'Voltar')).join('')}</div>${m && R.length ? `<p class="tip">Ao voltar para uma guardada, ${esc(S.farm)} fica guardada no lugar dela.</p>` : ''}<div class="ptb"><button class="btn sm" data-s="nova">${svg('mais')}Começar outra</button><button class="btn sm" data-s="cod">${svg('copia')}Tenho um código</button>${rs1 ? '<button class="btn sm" data-s="cop">Cópias</button>' : ''}</div></div>`, { c: 'xl ptg', f: k => {
      closeSheet(); if (k === 'eu') $('t-play').click(); else if (k === 'nova') sheetNew(); else if (k === 'cod') Copia.traz(); else if (k === 'cop') { if (m) Cofre.reservas(); else Cofre.minhas(); } else if (k.startsWith('d:')) Duo.troca(k.slice(2), () => toast(`Você está em ${S.farm}. Para jogar a dois, abra a porteira em Jogar junto.`)); else if (k.startsWith('g:')) Raiz.volta(+k.slice(2));
    } });
  },
  // som e tela, sem precisar entrar na fazenda. É a mesma escolha de Ajustes, no celular do jogo
  ajustes() {
    const sw = (k, t, on) => `<div class="pta"><b>${t}</b><button class="sw ${on ? 'on' : ''}" data-s="s:${k}" role="switch" aria-checked="${!!on}" aria-label="${t}"><i></i></button></div>`, vol = (k, t) => `<div class="pta v"><span>${t}</span><div class="chips">${['Baixo', 'Médio', 'Alto'].map((q, i) => `<button data-s="v:${k}:${i}" class="${(S.set[k] === undefined ? 1 : S.set[k]) === i ? 'on' : ''}">${q}</button>`).join('')}</div></div>`;
    const html = () => `<div class="ptj"><div class="nth"><div><small>Terrinha</small><h2>Ajustes</h2></div><button class="btn go sm" data-s="x">Pronto</button></div><div class="poh"><section>${sw('mus', 'Música', S.set.mus)}${S.set.mus ? vol('vm', 'Volume da música') : ''}${sw('snd', 'Sons', S.set.snd)}${S.set.snd ? vol('ve', 'Volume dos sons') + sw('sv', 'Sons do vale', !S.set.sv) : ''}</section><section>${Stage.touch && Stage.canFull ? sw('full', 'Tela cheia', S.set.full) : ''}${Stage.touch && !TV.eh && !TV.on ? '' : sw('tv', 'Modo TV', TV.on)}<button class="vvp" data-s="pad">${svg('controle')}<span><b>${Pad.gp ? 'Controle conectado' : 'Jogar com controle'}</b><small>${Pad.gp ? 'Ver os botões e ajustar' : 'Xbox, PlayStation, Nintendo e outros'}</small></span>${svg('seta')}</button><button class="vvp" data-s="cred">${svg('musica')}<span><b>Músicas e sons</b><small>Quem fez o que você ouve</small></span>${svg('seta')}</button></section></div></div>`;
    sheet(html(), { c: 'xl', f: (k, b) => {
      if (k === 'pad') { closeSheet(); Pad.abre(); return; } if (k === 'cred') { closeSheet(); CRED.tela(); return; } const [t, q, n] = k.split(':'); if (t === 'v') S.set[q] = +n; else if (q === 'tv') { TV.poe(!TV.on); Pad.dicaTV(); } else { S.set[q] = S.set[q] ? 0 : 1; if (q === 'full') { if (S.set.full) Stage.full(); else Stage.unfull(); } } const s = b.dataset.s; $('sheet-b').innerHTML = html(); if (Pad.on) { const e = $('sheet-b').querySelector(`[data-s="${s}"]`); if (e) Pad.foca(e, 1); }
    } });
  },
};
$('b-casa').addEventListener('click', () => { if (mode === 'play') { Snd.play('ui'); Porta.abre(); } });
for (const [i, f] of [['t-faz', () => Porta.fazendas()], ['t-nov', () => Notas.todas()], ['t-aju', () => Porta.ajustes()], ['t-help', () => sheetHelp()]]) $(i).addEventListener('click', () => { if (mode !== 'title' || sheetOn) return; Snd.init(); Snd.play('ui'); f(); });
addEventListener('resize', () => setTimeout(() => Porta.mede(), 60)); if (typeof ResizeObserver !== 'undefined') new ResizeObserver(() => { if (mode === 'title') Porta.mede(); }).observe($('title')); if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => Porta.mede()); setInterval(() => Porta.botao(), 300);
