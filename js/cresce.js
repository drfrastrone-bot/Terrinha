'use strict';
// ============================================================
// cresce.js — a cidade cresce com quem joga: o que já existe, o que ainda não, e a lista de obras do prefeito
// S.cid = { f: { obra: dia em que ficou pronta }, ... } só em fazendas começadas a partir da 3.25. Sem ele, a cidade está inteira, como sempre foi.
// Endereços aqui são os da cidade: no mapa do vale, tudo fica CID mais longe.
// ============================================================
const CIDO = [ // na ordem que o prefeito prefere
  { id: 'posto', lv: 4, p: 1500 }, { id: 'mercado', lv: 5, p: 3500 }, { id: 'museu', lv: 5, p: 5000 }, { id: 'ruas', lv: 6, p: 9000 }, { id: 'praca', lv: 6, p: 12000 }, { id: 'comercio', lv: 7, p: 18000 }, { id: 'restaurante', lv: 7, p: 22000 }, { id: 'escola', lv: 8, p: 32000 }, { id: 'banco', lv: 8, p: 40000 }, { id: 'lazer', lv: 9, p: 60000 }, { id: 'cinema', lv: 9, p: 75000 }, { id: 'guara', lv: 10, p: 90000 }, { id: 'conce', lv: 10, p: 110000 }, { id: 'pousada', lv: 11, p: 180000 }, { id: 'bairro', lv: 11, p: 260000 }, { id: 'serra', lv: 13, p: 600000 }], CIDB = {};
for (const o of CIDO) CIDB[o.id] = o;
{ // de qual obra é cada modelo. Quando o mesmo modelo serve a mais de um lugar, a resposta sai do endereço
  const rua = (x, z) => x > 112.6 && z < 36 ? 'bairro' : 'ruas', praca = (x, z) => x > 112.6 ? (z < 36 ? 'bairro' : 'ruas') : z > 46 ? (x > 95.8 ? '' : 'guara') : z < 32 && x < 97 ? 'praca' : 'ruas', bairro = x => x > 112.6 ? 'bairro' : '';
  const N = { restaurante: 'restaurante', boutique: 'comercio', lojanando: 'comercio', mercado: 'mercado', banco$: 'banco', concessionaria: 'conce', museu: 'museu', escola: 'escola', mastrob: 'escola', saude: 'escola', sorveteria: 'lazer', quiosque: 'lazer', sol0: 'lazer', sol1: 'lazer', toalha0: 'lazer', toalha1: 'lazer', toalha2: 'lazer', toalha3: 'lazer', jornal: 'lazer', cinema: 'cinema', pousada: 'pousada', guarad: 'guara', trailer0: 'guara', trailer1: 'guara', trailer2: 'guara', varalz: 'guara', fonte: 'praca',
    postog: 'posto', bombag: 'posto', lojag: 'posto', totemg: 'posto', v_faixa: 'posto', relogio: 'bairro', escorrega: 'bairro', balancop: 'bairro', gangorra: 'bairro', gira: 'bairro', trepa: 'bairro', cesta: 'bairro',
    semaforo: rua, hidrante: rua, caixacor: rua, placarua: rua, bueiro: rua, orelhao: praca, bicicletas: praca, reciclagem: praca, pipoca: praca, domino: (x, z) => x < 55 ? 'lazer' : praca(x, z), jardineira: praca, banco: (x, z) => x > 101 && x < 108 && z > 46 ? '' : praca(x, z), floreira: praca, lixeira: praca, sebe: (x, z) => x > 112.6 ? 'bairro' : 'praca', mesap0: (x, z) => z < 40 ? 'lazer' : 'guara', mesap1: 'guara', mesap2: 'guara', mesap3: 'guara',
    vaso: (x, z) => x > 112.6 && x < 133 && z < 14 ? 'posto' : '', barril: (x, z) => x > 112.6 && x < 133 && z < 14 ? 'posto' : '', palm: (x, z) => x > 112.6 ? (z < 32 && z > 17 ? 'bairro' : '') : z > 18 && z < 30 ? 'praca' : '', bush2: (x, z) => x > 111 && x < 111.4 && z > 9 && z < 11.2 ? 'museu' : '' };
  // paredes soltas, placas e luzes: o endereço diz de quem são
  const RET = [[57.4, 3, 63.8, 13.4, 'restaurante'], [63.8, 3, 69.7, 13.4, 'comercio'], [69.7, 3, 80.2, 13.4, 'mercado'], [80.2, 3, 86.8, 13.4, 'banco'], [86.8, 3, 96.6, 13.4, 'conce'], [101.6, 3, 110.4, 13.4, 'museu'], [61, 33, 71.3, 40, 'escola'], [71.9, 33, 77.6, 40, 'lazer'], [77.8, 33, 85.8, 40, 'cinema'], [86, 33, 92.2, 40, 'pousada'], [92.2, 33, 96.8, 40, 'escola'], [101.9, 33, 113.2, 40, 'guara'], [62, 31.2, 112.8, 32.2, 'praca'], [78, 46, 95.8, 54.6, 'guara'], [46, 29, 53, 46, 'lazer'], [71, 20, 74, 25, 'praca'], [112.8, 4, 133, 13.6, 'posto'], [119, 18, 164, 32.6, 'bairro'], [119, 36, 164, 38.4, 'ruas']];
  const CASAS = [];
  var CIDADEDE = { N, RET, CASAS,
    chao(x, z, w) {
      if (w > 60 || (z > 15.3 && z < 15.7)) return 'ruas';
      if (x > 112.2) { if (z > 46.8) return ''; if (Math.min(Math.abs(x - Bairro.T3), Math.abs(x - Bairro.T4)) < 1.8 && w < 4) return 'bairro'; if (z > 36) return 'ruas'; return z > 4.4 && z < 13.6 && x < 132 && w < 20 ? 'posto' : 'bairro'; }
      if (z < 16.8) return 'ruas'; if ((x > 55 && x < 61.9) || (x > 95.7 && x < 102.2) || (x > 99.2 && z < 27)) return z > 46 && x > 95.7 ? '' : 'ruas';
      if (z < 31.2) return w > 19.7 && w < 19.9 && z < 27 ? '' : 'praca'; if (x < 55.5) return 'lazer'; if (z > 47) return x > 77.6 && x < 96 ? 'guara' : ''; return 'ruas';
    },
    poste(x, z) { if (x > 112.6) return z < 36 ? 'bairro' : Math.abs(x - 131) < 0.2 || Math.abs(x - 153) < 0.2 ? '' : 'ruas'; return [[54, 18.6], [71, 18.6], [96.7, 13], [100.9, 32.4], [94.4, 45.4], [111.6, 45.4]].some(q => Math.abs(q[0] - x) < 0.8 && Math.abs(q[1] - z) < 0.8) ? '' : 'ruas'; },
  };
}
const Cresce = {
  luz: [],
  on: () => typeof S !== 'undefined' && !!S && !!S.cid, d: () => S.cid,
  n() { return this.on() ? Object.keys(S.cid.f).length : CIDO.length; }, parte() { return Math.min(1, this.n() / CIDO.length); },
  // existe na cidade de quem está jogando? 'mercado', '!mercado' (só enquanto não há) ou 'h3' (casa de gente que chega depois de três obras)
  tem(k) { if (!k) return true; if (k[0] === '!') return !this.tem(k.slice(1)); if (!this.on()) return true; return k[0] === 'h' && k[1] > '' && !isNaN(k.slice(1)) ? this.n() >= +k.slice(1) : S.cid.f[k] !== undefined; },
  de(n, x, z, w) {
    const D = CIDADEDE; if (n === 'chao') return D.chao(x, z, w); if (n === 'poste') return D.poste(x, z); const k = D.N[n]; if (k !== undefined) return typeof k === 'string' ? k : k(x, z);
    if (n.startsWith('sobrado')) return z > 30 ? (x < 113 ? 'guara' : '') : x > 112.6 ? 'bairro' : this.casa(x, z);
    if (n === 'col' || n === 'placa' || n === 'luz') { for (const r of D.RET) if (x > r[0] && x < r[2] && z > r[1] && z < r[3]) return r[4]; return ''; }
    if (n.startsWith('ipe') && z === 28 && x < 112.6) return 'praca'; if (x > 172.4 && x < 226 && z > -3.4 && z < 14.2) return '!serra'; return '';
  },
  // as casas chegam aos poucos: cada obra pronta traz gente nova
  casa(x, z) { if (z > -4) { for (const [a, k] of [[52.8, ''], [57.5, 'h2'], [62.8, ''], [74, ''], [78.7, 'h3'], [84, 'h5'], [89, 'h7'], [93.7, 'h8'], [99, 'h10'], [104, 'h6'], [108.6, 'h9']]) if (Math.abs(x - a) < 1.4) return k; return ''; } return 'h' + [4, 9, 1, 6, 11, 8, 12, 10, 13][clamp(Math.floor((x - 50) / 7), 0, 8)]; },
  luzes() { return this.luz.filter(l => Parte.vale(l[4])); },
  planta(put, T, S2, lamp) { Vila.planta(put, T, S2, lamp); Vila.chao(); },
  // mostra e esconde só o que mudou
  aplica() {
    let m = false; const ob = this.obra(); for (const k of Parte.chaves()) if (Parte.mostra(k, this.tem(k) && k !== ob)) m = true; Parte.arruma(); this.sv = S; this.as = this.sinal(); if (!m) return; MapV.base = null; passDirty = true; Viz.vm = {}; Viz.pm = {}; if (Passeio.G.length || Passeio.C.length) Passeio.some(); if (Bairro.pv) { for (const o of Bairro.pv) scene.remove(o.p.g); Bairro.pv = null; } Cidade.nv = undefined; Comb.gk = ''; Comb.placa(); this.solta(); if (World.glow) brilho(World.faz || []);
  },
  // quem estava parado onde agora há uma parede anda até o chão livre mais perto
  solta() { if (P.x < CID + 44 || P.x > 300) return; const L = Object.keys(S.veh).filter(id => id !== P.veh).map(id => S.veh[id]).filter(v => v.x > CID + 44 && v.x < 300), livre = (o, r) => { if (!blocked(o.x, o.z, r)) return; for (let d = 0.5; d < 9; d += 0.5) for (let a = 0; a < 12; a++) { const x = o.x + Math.sin(a * 0.5236) * d, z = o.z + Math.cos(a * 0.5236) * d; if (!blocked(x, z, r)) { o.x = x; o.z = z; return; } } }; if (!Dentro.on) { livre(P, 0.3); P.body.g.position.set(P.x, 0, P.z); } else if (Dentro.volta) { const q = { x: Dentro.volta[0], z: Dentro.volta[1] }; livre(q, 0.3); Dentro.volta = [q.x, q.z]; } for (const v of L) livre(v, 0.9); },
  // o mato e o pomar saem do terreno assim que a obra começa
  obra() { const o = this.on() && S.cid.o; return o && typeof CIDT !== 'undefined' && CIDT[o.k] && CIDT[o.k].vz ? '!' + o.k : ''; },
  sinal() { return this.on() ? Object.keys(S.cid.f).join() + this.obra() : '*'; },
  passo() { if (this.sv !== S || this.as !== this.sinal()) this.aplica(); },
};

// ---------- o que ainda não existe, e o que existe pequeno ----------
// CIDL: lugares que só aparecem depois da obra · CIDP: lojas que já funcionam antes dela, com outro nome
const CIDL = { bomba: 'posto', sorveteria: 'lazer', cinema: 'cinema', pousada: 'pousada', guarad: 'guara', parque: 'bairro', lote0: 'bairro', lote1: 'bairro', lote2: 'serra', lote3: 'serra', lote4: 'serra', neg_venda: 'bairro' };
const CIDP = { mercado: ['mercado', 'Venda do Osvaldo'], restaurante: ['restaurante', 'Fogão da Zefa'], boutique: ['comercio', 'Arara da Lia'], nando: ['comercio', 'Celulares do Nando'], banco: ['banco', 'Banco da Neusa'], concessionaria: ['conce', 'Oficina do Tião'], museu: ['museu', 'Museu na mala'], escola: ['escola', 'Escolinha da Alzira'] };
Object.assign(Cresce, {
  lugar(id) { return !CIDL[id] || this.tem(CIDL[id]); },
  pequeno(id) { return !!CIDP[id] && !this.tem(CIDP[id][0]); },
  nome(id, n) { return this.pequeno(id) ? CIDP[id][1] : n; },
  // o museu ainda cabe numa mala: a Helena recebe as peças ali mesmo
  mala() { const n = Museu.novos().length; if (n) Balcao.escolhe(); else if (Fossil.crus()) Fossil.limpa(); else if (Museu.deve()) Museu.doa([]); else Balcao.diz(Museu.n() ? `Já são ${Museu.n()} peças, e a mala não fecha mais. Um dia isto aqui vai ser um museu de verdade.` : 'Este é o Museu do Vale. Por enquanto ele cabe numa mala. Traga peixe, inseto e o que achar cavando: tudo tem história.', '<button class="btn go" data-s="x">Vou procurar</button>', () => closeSheet()); },
  falta(id) { const o = CIDL[id] || id, n = (PLACES.find(p => p[0] === id) || [])[1]; toast(`${n ? n + ': a' : 'A'}inda não tem na cidade. Fale com o prefeito, na prefeitura.`); Snd.play('erro'); return o; },
});
{
  const get = (o, k, id) => { const v = o[k]; Object.defineProperty(o, k, { get: () => Cresce.nome(id, v), enumerable: true, configurable: true }); };
  for (const id in CIDP) { const p = PLACES.find(q => q[0] === id); if (p) get(p, 1, id); if (ABRE[id]) get(ABRE[id], 2, id); if (CLI[id]) get(CLI[id], 'nm', id); }
  get(PEOPLE.osvaldo, 'r', 'mercado'); get(PEOPLE.tiao, 'r', 'concessionaria');
  for (const o of POI) { if (CIDL[o.id]) { const f = o.on; o.on = () => Cresce.lugar(o.id) && (!f || f()); } if (o.id === 'museu') { const f = o.f; o.f = () => Cresce.tem('museu') ? f() : Cresce.mala(); } if (o.id === 'restaurante') { const f = o.f; o.f = () => Cresce.tem('restaurante') ? f() : cityStop('restaurante', () => toast('A Dona Zefa cozinha no fogão a lenha, na calçada. Entregue os pedidos dela aqui.')); } }
  // barraca de rua não tem porta para entrar
  { const Z = { boutique: ['comercio', 'Ver'], concessionaria: ['conce', 'Ver'], banco: ['banco', 'Ver'], museu: ['museu', 'Ver'], restaurante: ['restaurante', 'Falar'] }, m0 = montaMurais; montaMurais = () => { m0(); for (const o of POI) { const z = Z[o.id]; if (!z) continue; const t = o.t; o.t = () => { const v = t(); return v === 'Entrar' && !Cresce.tem(z[0]) ? z[1] : v; }; } }; }
  // porta que ainda não existe não abre por atalho nenhum
  for (const k of ['entra', 'passa']) { const f = Dentro[k]; Dentro[k] = function (id, ...r) { if ((id === 'museu' || String(id).slice(0, 3) === 'mu_') && !Cresce.tem('museu')) { toast('O Museu do Vale ainda cabe numa mala. Quem sabe a cidade constrói um?'); return; } if (id === 'tempero' && !Cresce.tem('restaurante')) { toast('A Dona Zefa ainda cozinha na calçada. Ela sonha com um salão.'); return; } return f.call(this, id, ...r); }; }
  { const f = Tempero.pode, a = Tempero.abre; Tempero.pode = () => f() && Cresce.tem('restaurante');
    Tempero.abre = function (...q) { if (Cresce.tem('restaurante')) return a.apply(this, q); Viz.mostra(this.painel('Por enquanto o meu fogão fica na calçada. No dia em que a cidade me levantar um salão, a cozinha é sua de noite.', '<button class="btn go" data-s="x">Combinado</button>', '', 'feliz'), () => { }); }; }
  { const f = goPlace; goPlace = id => { if (!Cresce.lugar(id)) { Cresce.falta(id); return; } f(id); }; }
  { const q = Balcao.quem; Balcao.quem = function () { return Cresce.tem('museu') ? q.call(this) : 'helena'; }; }
  { const L = { 'Ver um filme': 'cinema', 'Tomar um sorvete': 'sorveteria' }; for (const g of Fazer.L) for (const a of g[1]) if (L[a[0]]) { const id = L[a[0]], f = a[5]; a[5] = () => Cresce.lugar(id) && (!f || f()); } }
  // onde cada vizinho está, com o nome que o lugar tem hoje
  { const f = Viz.onde, T = { 'No mercado': ['mercado', 'Na venda dele'], 'Na boutique': ['comercio', 'Na arara de roupas'], 'No banco': ['banco', 'Na mesinha do banco'], 'No museu': ['museu', 'Com a mala do museu'], 'Na loja dele, na praça': ['comercio', 'Na banquinha dele, na praça'] }; Viz.onde = function (id) { const t = f.call(this, id), q = T[t]; return q && !Cresce.tem(q[0]) ? q[1] : t; }; }
  { const f = Viz.menu, A = Viz.ACAO.osvaldo, t = A[0]; Viz.menu = function (...a) { A[0] = Cresce.tem('mercado') ? t : 'Ver a venda'; return f.apply(this, a); }; }
  { const f = Lares.porta, r = Lares.rua, L = LARES.bia; Lares.porta = function (id) { return id === 'bia' && !Cresce.tem('pousada') ? L.d2 : f.call(this, id); }; Lares.rua = function (id) { return id === 'bia' && !Cresce.tem('pousada') ? L.r2 : r.call(this, id); }; }
  // história que acontece num lugar espera o lugar existir
  { const Z = { osvaldo: ['mercado', 'mercado', 'mercado', 'mercado'], lia: ['comercio', 'comercio', 'praca', 'praca'], neusa: ['banco', 'praca', 'banco', 'banco'], nando: ['comercio', 'comercio', 'comercio', 'praca'], bia: ['praca', 'lazer', 'praca', ''], helena: ['museu', 'museu', 'museu', 'museu'], tiao: ['', '', 'ruas', 'conce'] }, f = Viz.capitulo; Viz.capitulo = function (id) { const q = f.call(this, id), v = S.vz && S.vz[id], z = q && Z[id] && Z[id][v ? v.h : 0]; return z && !Cresce.tem(z) ? null : q; }; Cresce.espera = id => { const v = S.vz && S.vz[id]; return Z[id] && Z[id][v ? v.h : 0]; }; }
  // as obras de enfeite só fazem sentido depois do lugar onde ficam
  for (const [id, z] of [['jardim', 'praca'], ['luzes', 'praca'], ['parque', 'lazer'], ['deque', 'lazer'], ['relogio', 'praca'], ['roda', 'praca']]) OBRA[id].z = z;
}
// a oficina e a mesinha do banco abrem as mesmas telas das lojas grandes, mas com o nome que têm hoje
{ const t0 = Phone.title; Phone.title = function () { const t = t0.call(this); return !this.lug || !Cresce.on() ? t : this.cur === 'garagem' && this.arg.loja ? Cresce.nome('concessionaria', t) : this.cur === 'banco' && !this.tab.banco ? Cresce.nome('banco', t) : t; }; }
