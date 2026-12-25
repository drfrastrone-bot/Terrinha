'use strict';
// ============================================================
// nuvem.js — a fazenda guardada fora do aparelho. Ela sobe sozinha enquanto a pessoa joga e volta por um link.
// Cada fazenda mora no Firestore em /fazendas/{chave}, com uma cópia por dia da semana em /dias/0 a 6. As regras estão em firestore.rules.
// Não há senha: a chave é secreta, tem 24 letras e números, e só aparece no link que a pessoa manda para si.
// Sem o nome do projeto aqui embaixo, a nuvem fica desligada e o jogo salva só no aparelho.
// Para ligar: acrescente https://firestore.googleapis.com em connect-src, na regra de segurança do index.html, e leia o começo de firestore.rules.
// localStorage 'terrinha-nuvem' = { c: chave, vez: versão que este aparelho conhece, ts: hora do que foi salvo, dt: hora da última cópia do dia,
//   p: 1 = o link foi aberto sem internet e a fazenda dele ainda não chegou }
// ============================================================
const NUVEM = { projeto: '', api: 'https://firestore.googleapis.com/v1/' };
const Nuvem = {
  chave: '', vez: '', ts: 0, dt: 0, pend: 0, sabe: false, link: '', olhou: 0, cb: null,
  get on() { return !!NUVEM.projeto && !window.claude; },
  get la() { return this.on && !!this.vez; }, // a fazenda deste aparelho já está na nuvem
  boa: c => /^[a-z0-9]{24}$/.test(c || ''),
  nasce() { const a = new Uint8Array(24); crypto.getRandomValues(a); return Array.from(a, n => (n % 36).toString(36)).join(''); },
  grava() { try { localStorage.setItem('terrinha-nuvem', JSON.stringify({ c: this.chave, vez: this.vez, ts: this.ts, dt: this.dt, p: this.pend })); } catch (e) { } },
  usa(c, vez, ts, pend) { this.pend = pend || 0; this.chave = c; this.vez = vez || ''; this.ts = ts || 0; this.dt = 0; this.sabe = !!vez; this.grava(); },
  // a próxima fazenda ganha uma chave nova; a de antes continua guardada no link dela
  solta() { this.usa('', '', 0); },
  // a pessoa preferiu a daqui: a de um link que nem chegou a abrir fica intacta na chave dela
  fica() { if (this.pend) this.solta(); },
  endereco() { return Visita.base() + '#f=' + this.chave; },
  acha(t) { const m = /#f=([a-z0-9]{24})(?![a-z0-9])/.exec(String(t)) || /^\s*([a-z0-9]{24})\s*$/.exec(String(t)); return m ? m[1] : ''; },
  // ---------- conversa com o Firestore ----------
  doc_(c, n) { return `projects/${NUVEM.projeto}/databases/(default)/documents/fazendas/${c}${n === undefined ? '' : '/dias/' + n}`; },
  async fala(u, corpo) {
    const a = new AbortController(), t = setTimeout(() => a.abort(), 12000);
    try { const r = await fetch(NUVEM.api + u, corpo ? { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: corpo, keepalive: corpo.length < 60000, signal: a.signal } : { cache: 'no-store', signal: a.signal }); return { st: r.status, j: await r.json().catch(() => null) }; } finally { clearTimeout(t); }
  },
  async busca(c, n) {
    const { st, j } = await this.fala(this.doc_(c, n)); if (st === 404) return null; if (st !== 200 || !j || !j.fields) throw new Error('nuvem ' + st);
    const f = j.fields, save = Copia.serve(JSON.parse(f.save.stringValue)); if (!save) throw new Error('nuvem: fazenda incompleta'); return { vez: j.updateTime, dev: f.dev.stringValue, ts: +f.ts.integerValue, save };
  },
  // o mesmo jeito do documento da conta: { dev, ts, save }
  async set(o) {
    if (!this.chave) { this.chave = this.nasce(); this.vez = ''; this.dt = 0; this.sabe = true; this.grava(); }
    const c = this.chave;
    for (let i = 0; i < 2; i++) {
      if (!this.sabe) { const d = await this.busca(c); if (c !== this.chave) return; if (d && d.vez !== this.vez && (d.dev !== o.dev || this.pend)) { this.vez = d.vez; this.sabe = true; this.outro(d); throw new Error('outro aparelho'); } this.vez = d ? d.vez : ''; this.sabe = true; }
      const t = v => ({ stringValue: String(v) }), n = v => ({ integerValue: String(Math.round(v) || 0) }), fields = { v: n(1), dev: t(o.dev), ts: n(o.ts), save: t(o.save), nome: t(S.farm), dia: n(S.day), nivel: n(S.lv) }, dia = o.ts - this.dt > 6e5;
      const w = [{ update: { name: this.doc_(c), fields }, currentDocument: this.vez ? { updateTime: this.vez } : { exists: false } }]; if (dia) w.push({ update: { name: this.doc_(c, new Date(o.ts).getDay()), fields } });
      const { st, j } = await this.fala(`projects/${NUVEM.projeto}/databases/(default)/documents:commit`, JSON.stringify({ writes: w })); if (c !== this.chave) return;
      if (st === 200) { this.vez = j.writeResults[0].updateTime; this.ts = o.ts; this.pend = 0; if (dia) this.dt = o.ts; this.grava(); return; }
      if (st !== 400 && st !== 404 && st !== 409) throw new Error('nuvem ' + st); this.sabe = false; // alguém salvou antes, ou a resposta anterior se perdeu: confere e tenta mais uma vez
    }
    throw new Error('nuvem ocupada');
  },
  // ---------- abertura ----------
  // devolve a fazenda que deve entrar, ou null quando a deste aparelho é a mais nova
  async comeca() {
    if (!Cloud.doc) { const b = readLocal('terrinha-nuvem'); if (b && this.boa(b.c)) { this.chave = b.c; this.vez = b.vez || ''; this.ts = +b.ts || 0; this.dt = +b.dt || 0; this.pend = b.p ? 1 : 0; } } Cloud.doc = this; Cloud.ok = true;
    const L = this.link; this.link = ''; if (L && L !== this.chave && !(S.made && Instala.dentro())) return this.peloLink(L); // o ícone do iPhone abre sempre com o primeiro link: se a fazenda já é outra, vale a do aparelho
    if (!this.chave) return null; let d; try { d = await this.busca(this.chave); } catch (e) { Cloud.ok = false; if (!S.made) this.recado('Sem internet para buscar a fazenda', 'Ela está guardada na nuvem. Confira a internet e abra o jogo de novo.'); return null; }
    if (!d) { this.vez = ''; this.sabe = true; return null; } const mudou = d.vez !== this.vez && (d.dev !== Cloud.dev || !!this.pend); this.vez = d.vez; this.sabe = true;
    if (!S.made) return { vem: 1, ts: d.ts, save: d.save }; if (!mudou) { this.grava(); return d.ts > (S.loadTs || 0) + 5000 ? { vem: 1, ts: d.ts, save: d.save, dois: false } : null; } return { vem: 1, ts: d.ts, save: d.save, dois: (S.loadTs || 0) > this.ts + 1500 };
  },
  async peloLink(c) {
    let d; try { d = await this.busca(c); } catch (e) { if (!S.made && !this.chave) this.usa(c, '', 0, 1); Cloud.ok = false; this.recado('Sem internet para abrir o link', 'A fazenda está guardada. Confira a internet e toque no link de novo.'); return null; }
    if (!d) { this.recado('Este link veio incompleto', 'Não achei nenhuma fazenda nele. Copie o link inteiro e tente de novo.'); return null; }
    if (!S.made) { this.usa(c, d.vez, d.ts); return { vem: 1, ts: d.ts, save: d.save }; } this.naHora(() => Copia.confere(d.save, c, d.vez)); return null;
  },
  // no meio de uma cena ou carta, espera a tela ficar livre
  naHora(f) { if (mode === 'title' || mode === 'play') f(); else setTimeout(() => this.naHora(f), 1000); },
  recado(h, p) { if (mode !== 'title') { this.naHora(() => toast(h)); return; } sheet(`<div class="day unb"><h2>${h}</h2><p>${p}</p><button class="btn go" data-s="x">Entendi</button></div>`); },
  // a fazenda de fora entrou neste aparelho: a partir daqui as duas são a mesma
  entrou(o) { this.ts = o.ts || 0; this.pend = 0; this.sabe = !!this.vez; this.grava(); saveLocal(); },
  outro(d, dois) { if (Cloud.conflict || !this.cb) return; Cloud.conflict = true; this.cb(d.save, dois !== false); },
  // de volta ao jogo depois de mexer em outro aparelho
  vigia(cb) { this.cb = cb; if (this.vig) return; this.vig = 1; document.addEventListener('visibilitychange', () => { if (!document.hidden) this.olha(); }); addEventListener('online', () => saveCloud(true)); },
  async olha() {
    if (!this.chave || !S.made || mode === 'title' || Cloud.conflict || Visita.on || Date.now() - this.olhou < 8000) return; this.olhou = Date.now(); for (let i = 0; i < 20 && Cloud.busy; i++) await new Promise(r => setTimeout(r, 250));
    const c = this.chave, dois = (S.ts || 0) > this.ts + 3000; let d; try { d = await this.busca(c); } catch (e) { return; } if (!d || c !== this.chave || Cloud.conflict || Visita.on || d.vez === this.vez || d.dev === Cloud.dev) return; this.vez = d.vez; this.sabe = true; this.outro(d, dois);
  },
  // ---------- telas ----------
  guardou() { return S.lk === this.chave.slice(0, 6); },
  estado() { return !this.on ? null : !this.vez && Cloud.ok ? ['Preparando a nuvem', 'A fazenda sobe sozinha em instantes.'] : Cloud.ok ? ['Guardada na nuvem', 'Ela se salva sozinha enquanto você joga.'] : ['Sem conexão com a nuvem', 'Está salva neste aparelho e sobe quando a internet voltar.']; },
  linhas() {
    const E = this.estado(), r = (a, b, s) => `<button class="row" data-a="${a}"><div class="tx"><b>${b}</b><span>${s}</span></div>${svg('seta')}</button>`;
    return `<div class="row"><div class="tx"><b>${E[0]}</b><span>${E[1]}</span></div></div>${this.vez ? r('nvlink', 'Link da fazenda', 'Abre a sua fazenda em qualquer aparelho') + r('nvdias', 'Cópias da semana', 'Volta para um dos últimos sete dias') : ''}`;
  },
  mostraLink() {
    const u = this.endereco(), pode = !!navigator.share, feito = m => { S.lk = this.chave.slice(0, 6); saveLocal(); Snd.play('meta'); const e = $('cp-m'); if (e) { e.innerHTML = svg('ok') + `<span>${m}</span>`; e.className = 'cpm on'; } };
    sheet(`<div class="duo cp"><div>${Copia.cartao(pack())}</div><div><h2>Link da fazenda</h2><p>Se o celular quebrar, sumir ou for trocado, é só tocar neste link: a fazenda volta como estava. Só as fotos ficam neste aparelho.</p>${pode ? '<button class="btn go" data-s="env">Enviar o link</button><button class="btn" data-s="cop">Copiar o link</button>' : '<button class="btn go" data-s="cop">Copiar o link</button><button class="btn" data-s="x">Fechar</button>'}<div class="cpm" id="cp-m"><span>Mande para você no WhatsApp. Quem tem o link pode mexer na fazenda.</span></div></div></div>`, { c: 'xl', f: async k => {
      if (k === 'env') { try { await navigator.share({ title: 'Terrinha', text: '🌱 Minha fazenda ' + S.farm + ' no Terrinha. Não apagar: este link traz a fazenda de volta.', url: u }); feito('Enviado. Não apague a mensagem.'); return; } catch (e) { if (e && e.name === 'AbortError') return; } k = 'cop'; }
      if (k === 'cop') { if (await Copia.copia(u)) feito('Copiado! Agora cole em uma conversa ou nas notas.'); else Copia.caixa({ t: 'Link da fazenda', p: 'Selecione tudo, copie e guarde.', v: u, ok: 'Já copiei', f: () => feito('Pronto. Guarde bem esse link.') }); }
    } });
  },
  async semana() {
    const c = this.chave; sheet('<div class="cpt"><h2>Cópias da semana</h2><p id="nv-p">Procurando na nuvem…</p><button class="btn" data-s="x">Fechar</button></div>', { f: k => { const o = this.dias_ && this.dias_[+k]; if (o) Copia.confere(o.save, c); } });
    const L = (await Promise.all([0, 1, 2, 3, 4, 5, 6].map(n => this.busca(c, n).catch(() => undefined)))), D = this.dias_ = L.filter(Boolean).sort((a, b) => b.ts - a.ts), e = $('nv-p'); if (!e) return; if (!D.length) { e.textContent = L.includes(undefined) ? 'Sem internet agora. Tente de novo daqui a pouco.' : 'A primeira cópia ainda está subindo.'; return; }
    const hj = new Date().setHours(0, 0, 0, 0), q = t => { const n = Math.round((hj - new Date(t).setHours(0, 0, 0, 0)) / 864e5), d = new Date(t), h = d.getHours() + 'h' + String(d.getMinutes()).padStart(2, '0'); return (n <= 0 ? 'Hoje' : n === 1 ? 'Ontem' : n < 7 ? ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'][d.getDay()] : d.toLocaleDateString('pt-BR')) + ', ' + h; };
    e.outerHTML = `<p>Toque no dia para ver a fazenda antes de trocar.</p><div class="nvd">${D.map((o, i) => `<button class="nvb" data-s="${i}"><b>${q(o.ts)}</b><span>Dia ${+o.save.day} · nível ${+o.save.lv}</span><em>${rsk(+o.save.cash)}</em></button>`).join('')}</div>`;
  },
  acao(a) { if (a === 'nvlink') this.mostraLink(); else if (a === 'nvdias') this.semana(); else return false; return true; },
  // lembrete: a nuvem só ajuda se o link estiver guardado em algum lugar. No máximo um por dia
  lembra() { if (mode !== 'play' || !this.vez || !Cloud.ok || !S.made || this.guardou() || Dentro.on === 'vo') return; const a = Date.now(); if (a - (S.copAv || 0) < 864e5) return; S.copAv = a; note({ app: 'ajustes', t: 'Guarde o link da fazenda', x: 'Ele traz tudo de volta', f: () => this.mostraLink() }); },
};
{ const m = /^#f=([a-z0-9]{24})$/.exec(location.hash); if (m) { if (Nuvem.on) Nuvem.link = m[1]; try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { } } }
addEventListener('hashchange', () => { if (/^#f=/.test(location.hash) && Nuvem.on) { saveLocal(); location.reload(); } }); // o link foi aberto com o jogo já na tela
