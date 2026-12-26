'use strict';
// ============================================================
// nomes.js — nome para os bichos: a plaquinha que aparece perto deles, a ficha do cachorro e a escolha na chegada. Nunca é obrigatório.
// S.cao = nome do cachorro (vazio: Caramelo) · animal.nm = nome de cada bicho · animal.nu = nome escolhido por quem joga
// ============================================================
model('pato', g => {
  const c = 0xfffdf4, a = 0xf4f0e6, b = 0xf59a1c; g.put(gBlob(2, 1, 0), [0xe6e0d0, 0xf8f4e8], 0, 0.27, -0.04, { sx: 0.19, sy: 0.16, sz: 0.28 }); g.b(0.15, 0.1, 0.14, 0, 0.32, -0.31, 0xf8f4e8, { r: 0.03, rx: 0.6 }); g.b(0.11, 0.24, 0.11, 0, 0.34, 0.17, a, { r: 0.04 }); g.put(gBlob(2, 1, 0), [a, c], 0, 0.62, 0.2, { sx: 0.115, sy: 0.115, sz: 0.125 }); g.b(0.13, 0.045, 0.15, 0, 0.56, 0.35, b, { r: 0.015 }); g.b(0.09, 0.03, 0.1, 0, 0.6, 0.32, 0xffb84a, { r: 0.01 });
  for (const s of [-1, 1]) { g.s(0.021, s * 0.085, 0.65, 0.29, 0x22222a, { det: 1 }); g.put(gBlob(1, 1, 0), 0xe6e0d0, s * 0.18, 0.3, -0.06, { sx: 0.045, sy: 0.1, sz: 0.2 }); g.b(0.04, 0.13, 0.04, s * 0.08, 0, 0, b, { r: 0 }); g.b(0.11, 0.025, 0.14, s * 0.08, 0, 0.05, b, { r: 0 }); }
});
model('i_ovopato', g => { g.put(gBlob(2, 1, 0), [0xa8cfc4, 0xe0f4ec], 0, 0.36, 0, { sx: 0.27, sy: 0.36, sz: 0.27 }); for (const [x, y] of [[0.1, 0.5], [-0.12, 0.38], [0.04, 0.24], [-0.05, 0.56]]) g.s(0.022, x, y, 0.24, 0x7fae9e, { det: 1 }); });
IC.patinho = icPx(['............', '.....xxx....', '....xxxxx...', '....xx.xxxx.', '....xxxxxxx.', 'x...xxxx....', 'xx.xxxxxx...', 'xxxxxxxxxx..', '.xxxxxxxxx..', '..xxxxxxx...', '...x..x.....', '..xx.xx.....']);
// ---------- o cachorro ----------
Dog.nome = () => S && S.cao || 'Caramelo';
Object.defineProperty(MOV.caminha, 'nm', { get: () => S && S.cac ? 'Caminha de cachorro' : S && S.cao ? 'Caminha de ' + S.cao : 'Caminha do Caramelo', configurable: true, enumerable: true });
if (GENTE.caramelo) Object.defineProperty(GENTE.caramelo, 'nm', { get: () => Dog.nome(), configurable: true, enumerable: true });
// quem fala do cachorro usa o nome que você deu
const caoTx = s => S && S.cac && typeof s === 'string' && s.includes('chamado Caramelo') ? s.replace('um cachorro chamado Caramelo', 'um cachorro caramelo rondando a porteira') : !S || !S.cao || typeof s !== 'string' || !s.includes('Caramelo') ? s : s.replace(/\b[Oo] Caramelo\b/g, S.cao).replace(/\bno Caramelo\b/g, 'em ' + S.cao).replace(/\bdo Caramelo\b/g, 'de ' + S.cao).replace(/\bao Caramelo\b/g, 'a ' + S.cao).replace(/\bpelo Caramelo\b/g, 'por ' + S.cao);
{ const s0 = sheet, t0 = toast, n0 = note, p0 = Phone.V.prosa; sheet = (h, o) => s0(caoTx(h), o); toast = (t, o) => t0(caoTx(t), o); note = n => n0(n && (n.x || n.t) ? Object.assign({}, n, { x: caoTx(n.x), t: caoTx(n.t) }) : n); Phone.V.prosa = () => caoTx(p0()); const l0 = Viz.linha, h0 = Viz.painel; Viz.linha = function (...a) { return caoTx(l0.apply(this, a)); }; Viz.painel = function (...a) { return caoTx(h0.apply(this, a)); }; }
const limpo = v => v.replace(/[<>&"]/g, '').trim();
Dog.batiza = f => askName('Nome do cachorro', Dog.nome(), v => { v = limpo(v); if (v) S.cao = v === 'Caramelo' ? '' : v; saveLocal(); saveCloud(true); Placa.vista = 0; if (f) f(); }, 14);
Dog.ficha = () => { const n = S.st.pet || 0, h = Math.min(5, 1 + Math.floor(Math.sqrt(n / 3))); sheet(`<div class="duo bch"><div><div class="unf">${img('m:caramelo')}</div>${Viz.coracoes(h)}</div><div><small>Seu cachorro</small><h2>${esc(Dog.nome())}</h2><p>Segue você pela fazenda, avisa quando chega gente e fiscaliza a comida.</p><button class="btn go" data-s="amor">${svg('amor')}Fazer carinho</button><button class="btn" data-s="nome">${svg('lapis')}Mudar o nome</button><button class="btn" data-s="todos">Ver todos os bichos</button></div></div>`, { c: 'xl', f: k => { closeSheet(); if (k === 'nome') Dog.batiza(() => Dog.ficha()); else if (k === 'todos') Bicho.curral(); else if (k === 'amor') petDog(); } }); };
{ const p0 = petDog; petDog = () => { p0(); Placa.cao = 6; }; }
// ---------- a plaquinha ----------
const Placa = {
  el: null, cao: 0, vista: 0, id: '', t: 0,
  alvo(dt) {
    if (mode !== 'play' || P.veh || Dentro.on || Feira.on || Visita.on || P.x > 40) return null; this.cao = Math.max(0, this.cao - dt); if (this.cao > 0 && Dog.m && dist(P.x, P.z, Dog.x, Dog.z) < 3.4) return { k: 'cao', nm: Dog.nome(), x: Dog.x, z: Dog.z };
    let b = null, bd = 2; for (const a of S.animals) { const m = animM[a.id]; if (!m) continue; const d = dist(P.x, P.z, m.x, m.z) - (a.id === this.id ? 0.35 : 0); if (d < bd) { bd = d; b = { k: a.id, nm: Bicho.nome(a), x: m.x, z: m.z }; } } return b;
  },
  passo(dt) {
    if (!this.el) { const e = this.el = document.createElement('button'); e.id = 'bnm'; e.setAttribute('aria-label', 'Ver e mudar o nome'); e.innerHTML = `<b></b>${svg('lapis')}`; $('floats').after(e); e.addEventListener('click', () => this.toca()); }
    const q = this.alvo(dt), e = this.el; if (!q) { if (this.id) { this.id = ''; e.classList.remove('on'); } return; } if (this.id !== q.k || this.nm !== q.nm) { this.id = q.k; this.nm = q.nm; e.firstChild.textContent = q.nm; e.classList.add('on'); }
    const [x, y] = toScreen(q.x, 0, q.z); e.style.transform = `translate(${Math.round(x)}px,${Math.round(y + 7)}px) translateX(-50%)`;
  },
  toca() { const id = this.id; if (!id) return; Snd.init(); Snd.play('ui'); if (id === 'cao') Dog.ficha(); else { const a = S.animals.find(q => q.id === id); if (a) Bicho.ficha(a); } },
};
// ---------- na chegada: o jogo oferece, sem obrigar ----------
Bicho.chegou = a => { const nm = AN[a.type].nm, fem = /a$/.test(nm), n = Bicho.nome(a); sheet(`<div class="day unb"><small>${nm} ${fem ? 'nova' : 'novo'} na fazenda!</small><div class="unf">${img('a:' + a.type + ':' + (a.p || 0))}</div><h2>${esc(n)}</h2><p>Gostou do nome? Se preferir, escolha outro agora ou depois.</p><div class="two"><button class="btn" data-s="nome">Escolher o nome</button><button class="btn go" data-s="x">Gostei</button></div></div>`, { f: k => { closeSheet(); if (k === 'nome') Bicho.batiza(a, () => toast(`${a.nm} foi conhecer o curral.`)); } }); };
