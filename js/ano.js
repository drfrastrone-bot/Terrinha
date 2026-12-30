'use strict';
// ============================================================
// ano.js — o ano do vale (3.29): a folhinha ao lado da varanda anda com o calendário de verdade.
// A cada dia de verdade chega uma coisa nova (vindas.js), e as datas do ano viram cenas (datas.js).
// Ninguém perde nada por ficar fora: as páginas se juntam, até três coisas esperam, e cada data dura semanas e volta todo ano.
// S.ano = { d: último dia de verdade contado, r: última página arrancada, f: quantas coisas esperam, n: quantas já vieram, s: semente,
//   a: a coisa de agora, u: dia do vale em que a última terminou, b: bichos vistos, p: postais, c: cartas do rio, rs: respostas, o: objetos da lata,
//   dt: { data: último ano vivido }, l: { lembrança: ano }, w: plano do ano, fo: retrato }
// O aniversário é de cada pessoa: S.set.an = [dia, mês de 0 a 11]
// ============================================================
const ANOM = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const ANOS = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
const ANONU = (a, m, d) => Date.UTC(a, m, d) / 864e5; // um dia vira um número inteiro
const PASCOA = a => { const g = a % 19, c = a / 100 | 0, h = (c - (c / 4 | 0) - ((8 * c + 13) / 25 | 0) + 19 * g + 15) % 30, i = h - (h / 28 | 0) * (1 - (29 / (h + 1) | 0) * ((21 - g) / 11 | 0)), j = (a + (a / 4 | 0) + i + 2 - c + (c / 4 | 0)) % 7, l = i - j, m = 3 + ((l + 40) / 44 | 0); return ANONU(a, m - 1, l + 28 - 31 * (m / 4 | 0)); };
const DOMING = (a, m, k) => { const p = ANONU(a, m, 1), s = (p + 4) % 7; return p + (7 - s) % 7 + (k - 1) * 7; }; // o k-ésimo domingo do mês
// as datas que dá para viver: quantos dias antes abrem e quantos dias depois ainda valem. so: a festa que a fazenda já fazia sozinha
const DATAS = [
  { id: 'anonovo', nm: 'Ano Novo', ic: 'brilho', c: '#3f5fa8', de: a => ANONU(a, 0, 1), an: 6, dp: 19, x: 'Mesa posta na beira do rio, um plano no papel e fogos na água.' },
  { id: 'carnaval', nm: 'Carnaval', ic: 'musica', c: '#c2378a', de: a => PASCOA(a) - 47, an: 10, dp: 5, x: 'Um bloco sai pelo vale, e o nome é você quem escolhe.' },
  { id: 'pascoa', nm: 'Páscoa', ic: 'presente', c: '#8a5fc0', de: PASCOA, an: 14, dp: 7, x: 'Pinte os ovos e esconda para as crianças acharem.' },
  { id: 'maes', nm: 'Dia das Mães', ic: 'flor', c: '#d0507a', de: a => DOMING(a, 4, 2), an: 10, dp: 7, x: 'Uma manhã para quem cuida: flores e café na varanda.' },
  { id: 'junina', nm: 'Festa junina', ic: 'bandeira', c: '#d9771c', so: 2, de: a => ANONU(a, 5, 24), an: 23, dp: 37, x: 'De junho a julho a fazenda se enfeita com bandeirinhas e fogueira.' },
  { id: 'pais', nm: 'Dia dos Pais', ic: 'martelo', c: '#3a7a5a', de: a => DOMING(a, 7, 2), an: 10, dp: 7, x: 'Uma tarde de oficina com o vô Quim.' },
  { id: 'criancas', nm: 'Dia das Crianças', ic: 'pipa', c: '#2f86c0', de: a => ANONU(a, 9, 12), an: 9, dp: 7, x: 'Monte uma pipa e ponha todo mundo para correr no campo.' },
  { id: 'natal', nm: 'Natal', ic: 'natal', c: '#b8352f', so: 1, de: a => ANONU(a, 11, 25), an: 24, dp: 12, x: 'De dezembro até o Dia de Reis a fazenda se enfeita com luzes e pinheiro.' },
  { id: 'niver', nm: 'Seu aniversário', ic: 'bolo', c: '#e0703f', de: a => { const q = Ano.niver(); return q ? ANONU(a, q[1], Math.min(q[0], new Date(Date.UTC(a, q[1] + 1, 0)).getUTCDate())) : NaN; }, an: 0, dp: 14, x: 'O vale inteiro está combinando uma surpresa. Finja que não sabe.' },
];
const DATAB = {}; DATAS.forEach(d => { DATAB[d.id] = d; });
const ANOFER = { '1-1': 'Ano Novo', '1-6': 'Dia de Reis', '4-21': 'Tiradentes', '5-1': 'Dia do Trabalho', '6-12': 'Dia dos Namorados', '6-24': 'São João', '7-20': 'Dia do Amigo', '7-26': 'Dia dos Avós', '9-7': 'Independência', '10-12': 'Dia das Crianças', '10-15': 'Dia dos Professores', '11-2': 'Finados', '11-15': 'República', '11-20': 'Consciência Negra', '12-24': 'Véspera de Natal', '12-25': 'Natal', '12-31': 'Último dia do ano' };
// o verso da página: em dia marcado, sobre o dia; nos outros, uma conversa de roça
const ANODIA = {
  '1-1': 'Página nova, ano novo. Comece por uma coisa pequena e bonita.', '1-6': 'Dia de Reis: em muita roça, a folia passa de casa em casa cantando.', '3-20': 'Por estes dias começa o outono. A luz fica mais dourada no fim da tarde.', '3-21': 'Dia das Florestas. Uma árvore grande dá sombra para quem ainda nem nasceu.', '3-22': 'Dia da Água. Rio limpo é o melhor vizinho que uma fazenda pode ter.', '3-27': 'Dia do Circo. Hoje pode rir à toa.',
  '4-18': 'Dia do Livro Infantil. Leia uma história em voz alta para alguém.', '4-19': 'Dia dos Povos Indígenas. Mandioca, milho, amendoim e guaraná: muito do que se planta aqui eles já plantavam.', '4-21': 'Tiradentes. Feriado também é dia de descansar a enxada.', '4-22': 'Dia da Terra. A de debaixo do seu pé também conta.', '5-1': 'Dia do Trabalho. Quem trabalha com as mãos sabe o valor de uma cadeira na sombra.', '5-20': 'Dia Mundial das Abelhas. Sem elas, faltaria muita fruta na mesa.', '5-24': 'Dia do Milho e Dia do Café. Bolo de fubá com café passado resolve os dois.',
  '6-5': 'Dia do Meio Ambiente. Plante uma árvore hoje e volte para ver depois.', '6-12': 'Dia dos Namorados. Um bilhete escrito à mão ainda é o melhor presente.', '6-13': 'Santo Antônio abre as festas. Já dá para ouvir a sanfona de longe.', '6-21': 'Por estes dias começa o inverno. Noite comprida, cobertor e caldo quente.', '6-24': 'São João! Milho assado, fogueira acesa e bandeirinha no varal.', '6-29': 'São Pedro fecha a roda das festas de junho. Mais uma dança?',
  '7-20': 'Dia do Amigo. Tem alguém que você não vê há muito tempo? Mande um recado.', '7-26': 'Dia dos Avós. Pergunte a alguém mais velho como era o mundo antes.', '7-28': 'Dia do Agricultor. Obrigado por cuidar desta terra.', '8-19': 'Dia da Fotografia. Escolha uma vista da fazenda e guarde.', '8-22': 'Dia do Folclore. Toda história contada na varanda já foi verdade para alguém.', '9-5': 'Dia da Amazônia. A maior floresta do mundo também manda chuva para cá.', '9-7': 'Independência. Bandeira na janela e café na mesa.', '9-21': 'Dia da Árvore. Abrace uma. Ninguém está olhando.', '9-22': 'Por estes dias começa a primavera. Repare no primeiro ipê.',
  '10-3': 'Dia da Abelha. A jataí é pequenina, nasceu no Brasil e não tem ferrão.', '10-4': 'Dia dos Animais. Carinho extra para todos os bichos da fazenda.', '10-5': 'Dia da Ave. O sabiá-laranjeira é a ave que representa o Brasil.', '10-12': 'Dia das Crianças. Brincar não tem idade.', '10-15': 'Dia dos Professores. Quem ensinou você a plantar?', '10-16': 'Dia do Pão e da Alimentação. Pão quente reparte melhor.', '10-29': 'Dia do Livro. Um capítulo antes de dormir vale por dois sonhos.',
  '11-2': 'Finados. Dia de lembrar com carinho de quem plantou antes de nós.', '11-15': 'Proclamação da República. Um bom dia para uma volta na praça.', '11-20': 'Dia da Consciência Negra. Muito da nossa lavoura, da comida e da música veio de mãos negras.', '12-2': 'Dia do Samba. Bate na palma da mão!', '12-10': 'Dia do Palhaço. Hoje o nariz vermelho é de brincadeira.', '12-13': 'Dia do Forró. Dois para lá, dois para cá.', '12-21': 'Por estes dias começa o verão. Sombra, água fresca e fruta no pé.', '12-24': 'Véspera de Natal. A casa cheira a forno.', '12-25': 'Feliz Natal. Que não falte gente na mesa.', '12-31': 'Última página do ano. Olhe só quanta coisa cresceu.',
};
const ANOFRA = ['Quem planta cedo colhe com calma.', 'Formiga em fila é sinal de serviço bem combinado.', 'Café bom é o que tem companhia.', 'A sombra da mangueira não cobra aluguel.', 'Semente não tem pressa. Tem hora.', 'O galo canta para todo mundo, mas cada um acorda do seu jeito.', 'Cerca bem feita é a que tem porteira.', 'Sapo cantando de tarde: olho no céu.', 'Terra molhada tem cheiro de começo.', 'Quem divide a colheita planta amizade.', 'Vento que balança também limpa.', 'Fruta no chão é convite para passarinho.', 'Um dia sem fazer nada também é adubo.', 'Milho cresce de noite. Se o silêncio for grande, dá para ouvir.', 'O rio nunca passa duas vezes com a mesma pressa.', 'Bolo que não cresceu vira torrada com manteiga.', 'Joaninha na folha é ajudante de graça.', 'Vaca deitada, fazendeiro sossegado.', 'Quem conta estrelas esquece as contas.', 'Conversa na porteira vale mais que recado.', 'Panela velha conhece o caminho do fogo.', 'Toda árvore grande já coube na palma da mão.', 'Onde tem borboleta, tem flor por perto.', 'Machado descansado corta melhor.', 'O sol nasce igual para a horta e para o jardim.', 'Uma muda por dia faz um pomar por ano.', 'Quem ouve o sabiá não precisa de relógio.', 'Chuva fina molha mais do que parece.', 'O melhor adubo é a visita de quem cuida.', 'Roça bonita é a que tem pegada no meio.', 'Tem dia que é de colher. Tem dia que é de olhar.', 'Abelha não discute: trabalha e faz doce.', 'Quem chega com pão sempre acha lugar na mesa.', 'Lua cheia, noite clara, porteira aberta.', 'Um passo depois do outro também sobe serra.', 'Galinha contente bota melhor.', 'A raiz não aparece, mas é ela que segura.', 'Quem assobia não carrega peso sozinho.', 'Bom dia também se planta.', 'Fogão de lenha ensina paciência.'];

const Ano = {
  prova: 0, t: 0, m: null, b: null, L: null, as: '', aba: 'ano', v: 0, sel: 0, fx: 0,
  // ---------- o dia de verdade ----------
  agora() { return this.prova ? new Date(this.prova) : new Date(); },
  hoje() { const d = this.agora(); return ANONU(d.getFullYear(), d.getMonth(), d.getDate()); },
  data(n) { const d = new Date(n * 864e5); return { a: d.getUTCFullYear(), m: d.getUTCMonth(), d: d.getUTCDate(), s: d.getUTCDay() }; },
  fer(n) { const q = this.data(n), P = PASCOA(q.a); return n === P ? 'Páscoa' : n === P - 47 ? 'Carnaval' : n === P - 2 ? 'Sexta-feira Santa' : n === DOMING(q.a, 4, 2) ? 'Dia das Mães' : n === DOMING(q.a, 7, 2) ? 'Dia dos Pais' : ANOFER[q.m + 1 + '-' + q.d] || ''; },
  frase(n) { const q = this.data(n), P = PASCOA(q.a); return n === P ? 'Feliz Páscoa. Que hoje sobre chocolate e não falte abraço.' : n === P - 47 ? 'É Carnaval! Hoje até o espantalho samba.' : n === DOMING(q.a, 4, 2) ? 'Dia das Mães. Um obrigado para quem cuidou de você.' : n === DOMING(q.a, 7, 2) ? 'Dia dos Pais. Tem conselho que a gente só entende anos depois.' : ANODIA[q.m + 1 + '-' + q.d] || ANOFRA[(n * 7 + (n / ANOFRA.length | 0) * 3) % ANOFRA.length]; },
  lua(n) { const f = ((n + 0.6 - 10962.76) / 29.530588853) % 1; return [f, f < 0.035 || f > 0.965 ? 'Lua nova' : f < 0.215 ? 'Lua crescente' : f < 0.285 ? 'Quarto crescente' : f < 0.465 ? 'Lua quase cheia' : f < 0.535 ? 'Lua cheia' : f < 0.715 ? 'Lua minguando' : f < 0.785 ? 'Quarto minguante' : 'Lua fininha']; }, // conta a partir da lua nova de 6 de janeiro de 2000; do sul, ela cresce da esquerda
  luaImg(n) { const f = this.lua(n)[0], c = document.createElement('canvas'); c.width = c.height = 26; const x = c.getContext('2d'), R = 12, k = Math.cos(f * TAU); for (let j = -R; j <= R; j++) { const w = Math.sqrt(R * R + 4 - j * j); for (let i = -R; i <= R; i++) { if (Math.abs(i) > w) continue; const on = f < 0.5 ? -i > w * k : i > w * k; x.fillStyle = on ? ((i * 7 + j * 13 + 90) % 11 === 0 && Math.abs(i) < 8 ? '#e0cf96' : '#fff3c4') : '#3a4266'; x.fillRect(i + 13, j + 13, 1, 1); } } return c.toDataURL(); },
  falta: d => d <= 0 ? 'hoje' : d === 1 ? 'amanhã' : d < 60 ? `em ${d}\u00a0dias` : `em ${Math.round(d / 30.4)}\u00a0meses`,
  dia(n, y) { const q = this.data(n); return `${q.d} de ${ANOM[q.m]}${y ? ' de ' + q.a : ''}`; },
  // ---------- as datas ----------
  niver: () => S.set && Array.isArray(S.set.an) && S.set.an[0] >= 1 && S.set.an[0] <= 31 && S.set.an[1] >= 0 && S.set.an[1] <= 11 ? S.set.an : null,
  prox(D, n) { const a0 = this.data(n).a; for (let a = a0; a < a0 + 3; a++) { const k = D.de(a); if (isNaN(k)) return null; if (k + D.dp >= n) return { D, a, n: k, i: k - D.an, f: k + D.dp, ab: n >= k - D.an }; } return null; }, // a próxima vez, ou a que está valendo
  viveu: q => !!(S.ano && S.ano.dt && S.ano.dt[q.D.id] === q.a) || (q.D.id === 'niver' && S.set.av0 === q.a),
  lista() { const n = this.hoje(); return DATAS.map(D => this.prox(D, n)).filter(Boolean).sort((a, b) => (b.ab && !b.D.so && !this.viveu(b)) - (a.ab && !a.D.so && !this.viveu(a)) || a.n - b.n); },
  aberta() { return this.pode() ? this.lista().find(q => q.ab && !q.D.so && !this.viveu(q)) || null : null; },
  // ---------- contar os dias ----------
  pode: () => S.made && S.lv >= 3 && S.mi >= 4 && !Visita.on,
  tem: () => !!S.ano && !!S.made && !Visita.on,
  confere() {
    if (Duo.socio() || !this.pode()) return; const n = this.hoje(); let A = S.ano;
    if (!A) { A = S.ano = { d: n, r: n - 1, f: 1, n: 0, s: (Math.random() * 1e9) | 0 }; Volta.poe('Quando eu era criança, meu pai pendurava uma folhinha ao lado da porta. Todo dia, a primeira coisa era arrancar a página e ver o que o dia trazia. Fiz uma igual para você. Ela anda com o calendário de verdade, e se você passar uns dias fora, ela espera.', 'ano'); saveLocal(); return; }
    if (n > A.d) { A.f = Math.min(3, (A.f || 0) + n - A.d); A.d = n; saveLocal(); } else if (n < A.d - 1) { A.d = n; if (A.r > n) A.r = n; } // o relógio do aparelho voltou: não trava ninguém
  },
  pagina: () => S.ano ? Math.max(0, Ano.hoje() - (S.ano.r || 0)) : 0, // quantas páginas faltam arrancar
  // o que vem de fora (cópia, código, conta) só entra com o formato certo: campo estranho sai, e o resto da folhinha continua
  limpa(q) {
    const ob = v => !!v && typeof v === 'object' && !Array.isArray(v), n = (v, a, b) => Number.isFinite(+v) ? Math.max(a, Math.min(b, Math.round(+v))) : a, hj = this.hoje(), o = {}; if (!ob(q)) return undefined;
    o.d = n(q.d, 0, hj + 2) || hj; o.r = n(q.r, 0, o.d) || o.d - 1; o.f = n(q.f, 0, 3); o.n = n(q.n, 0, 1e6); o.s = n(q.s, 0, 2e9); if (q.u !== undefined) o.u = n(q.u, -1, 1e6); if (q.c !== undefined) o.c = n(q.c, 0, 1e4); if (q.bl !== undefined) o.bl = n(q.bl, 0, 9);
    for (const k of ['b', 'p', 'o', 'l', 'dt', 'cd', 'rs']) if (ob(q[k])) { const T = o[k] = {}; for (const i of Object.keys(q[k]).slice(0, 80)) if (/^[a-z0-9_]{1,14}$/i.test(i) && Number.isFinite(+q[k][i])) T[i] = +q[k][i]; }
    if (ob(q.w) && typeof q.w.t === 'string') o.w = { a: n(q.w.a, 0, 9999), t: q.w.t.slice(0, 40) };
    if (ob(q.fo) && ob(q.fo.l) && ob(q.fo.w)) o.fo = { l: q.fo.l, w: q.fo.w, e: q.fo.e ? 1 : 0, d: n(q.fo.d, 0, hj + 2) };
    if (ob(q.a) && typeof q.a.k === 'string') { const a = { k: q.a.k, i: typeof q.a.i === 'number' ? n(q.a.i, 0, 99) : String(q.a.i === undefined ? '' : q.a.i).slice(0, 14) }; if (Number.isFinite(q.a.x) && Number.isFinite(q.a.z)) { a.x = clamp(q.a.x, -200, 60); a.z = clamp(q.a.z, -60, 90); } if (q.a.av) a.av = 1; if (Vinda.vale(a)) o.a = a; }
    return o;
  },
  // ---------- a folhinha no mundo ----------
  lugar() {
    const g = Manha.degrau(), c = Correio.lugar(), s = Math.sin(g.ry), k = Math.cos(g.ry); for (const [a, b] of [[1.75, 0.05], [2.15, 0.2], [-2.05, 0.1], [2.6, 0.3], [-2.6, 0.3], [3.1, 0.6], [-3.1, 0.6], [1.9, 1.4], [-1.9, 1.4], [3.4, 1.7], [-3.4, 1.7]]) { const x = g.x + a * k + b * s, z = g.z - a * s + b * k; if (blocked(x, z, 0.32) || blocked(x, z + 0.75, 0.26) || dist(x, z, c.x, c.z) < 1.1) continue; if (POI.some(o => o.id !== 'folhinha' && o.id !== 'casa' && o.id !== 'correio' && !o.city && dist(o.x, o.z, x, z + 0.6) < 0.9 && (!o.on || o.on()))) continue; return [x, z]; }
    return Sitio.perto(g.x + 2.6, g.z + 1);
  },
  placa(n) { const q = this.data(n), f = !!this.fer(n) || q.s === 0; return signMesh(17, 19, (c, W, H) => { c.fillStyle = '#fffaf0'; c.fillRect(0, 0, W, H); c.fillStyle = f ? '#c8352c' : '#2f6fae'; c.fillRect(0, 0, W, 7); pxText(c, ANOM[q.m].slice(0, 3).toUpperCase(), 9, 6, '#ffffff', F5); pxText(c, String(q.d), 9, 18, f ? '#c8352c' : '#4a2a16', F10); c.fillStyle = '#d8c8a8'; c.fillRect(0, H - 1, W, 1); }, 0); },
  monta() {
    this.some(); const [x, z] = this.L = this.lugar(), m = this.m = mesh(geo('folhinha'), MAT.std), n = S.ano.r || this.hoje(); m.position.set(x, 0, z); scene.add(m); const p = this.pl = this.placa(n); p.position.set(x, 0.98, z + 0.13); scene.add(p); pinSign(p); this.b = this.b || pxSprite(15, 17, c => { pxGrid(c, ['..kkkkkkkkkkk..', '.kwwwwwwwwwwwk.', ...Array(11).fill('kwwwwwwwwwwwwwk'), '.kkkkkwwwkkkkk.', '.....kwwwk.....', '......kwk......', '.......k.......'], { k: '#4f2710', w: '#fff3b0' }); pxGrid(c, ['rrrrrrr', 'wwwwwww', 'wdwdwdw', 'wwwwwww', 'wdwdwdw', 'wwwwwff', 'wwwwwf.'], { r: '#d8433a', w: '#ffffff', d: '#8a5a34', f: '#d8c8a8' }, 4, 3); }, 6); this.b.visible = false; scene.add(this.b);
  },
  some() { if (this.m) { scene.remove(this.m); scene.remove(this.pl); this.pl.geometry.dispose(); this.pl.material.map.dispose(); this.pl.material.dispose(); this.m = this.pl = null; } if (this.b) this.b.visible = false; },
  assina() { const g = Manha.degrau(); return [g.x.toFixed(1), g.z.toFixed(1), g.ry.toFixed(1), S.ano.r, S.ano.s, Sitio.n0 || 0].join(); },
  passo(dt) {
    if ((this.t -= dt) <= 0) { this.t = 1; this.confere(); if (this.tem() && mode !== 'obra') { const a = this.assina(); if (a !== this.as || !this.m) { this.as = a; this.monta(); } else if (blocked(this.L[0], this.L[1], 0.2) && !P.veh) this.monta(); } else if (!this.tem()) this.some(); if (this.tem()) this.lembra(); }
    if (this.m && this.b) { const v = this.pagina() > 0 && !Dentro.on && mode !== 'obra'; this.b.visible = v; if (v) { PX.snap(this.b.position.set(this.L[0], 2.35, this.L[1])); this.b.position.y += (Math.sin(simT * 3.2) > 0 ? 1 : 0) / PX.ppu; } }
    Vinda.passo(dt); Datas.passo(dt);
  },
  // um recado só, quando a data abre
  lembra() {
    if (mode !== 'play' || S.quiet || Dentro.on || !Login.folga()) return; const q = this.aberta(); if (!q || Datas.chama === q.D.id + q.a) return; Datas.chama = q.D.id + q.a; const k = 'dt' + q.D.id, V = S.seen; if (V[k] === q.a) return; V[k] = q.a; Datas.convida(q);
  },
  vai() { if (Phone.on) Phone.close(true); if (!this.tem()) { toast('A folhinha chega um pouco mais adiante.'); return; } if (P.veh || P.x > CID + 40) { this.abre(); return; } const go = () => { if (!this.L) return; goTo(this.L[0], this.L[1] + 0.75, 1, () => this.folha()) || this.abre(); }; if (Dentro.on) Dentro.sai(go); else go(); },
  // ---------- arrancar a página ----------
  folha() {
    if (mode !== 'play' || !this.tem()) return; const n = this.hoje(), k = this.pagina(), A = S.ano, ant = A.r; if (this.L) { stopAll(); P.ry = Math.atan2(this.L[0] - P.x, this.L[1] - P.z); } if (!k) { this.mostra(0, n); return; }
    P.body.do('aperta', '', 0.5); Snd.play('fita'); buzz(12); A.r = n; addXp(6 + S.lv * 2); stat('paginas', k); saveLocal(); this.as = ''; setTimeout(() => { if (mode === 'play') this.mostra(k, ant); }, 320);
  },
  pg(n, c) { const q = this.data(n), f = this.fer(n); return `<div class="fhp ${c || ''} ${f || q.s === 0 ? 'fe' : ''}"><i>${ANOM[q.m]}</i><b>${q.d}</b><u>${f || ANOS[q.s]}</u></div>`; },
  mostra(k, ant) {
    const n = this.hoje(), D = this.aberta(), V = Vinda.dica(), [, ln] = this.lua(n), C = []; if (D) C.push(`<button class="vvp flc" data-s="data" data-id="${D.D.id}"><i style="--c:${D.D.c}">${svg(D.D.ic)}</i><span><b>${esc(D.D.nm)}</b>${esc(D.D.x)}</span></button>`); if (V) C.push(`<button class="vvp flc" data-s="vinda"><i style="--c:${V.c}">${svg(V.ic)}</i><span><b>${esc(V.t)}</b>${esc(V.x)}</span></button>`);
    if (!C.length) C.push(`<p class="flq">${svg('cafe')}<span>${S.ano.f ? 'O vale está quieto agora. Amanhã de manhã chega coisa nova.' : 'Tudo visto por hoje. Amanhã tem página nova.'}</span></p>`);
    sheet(`<div class="flh"><div class="flg"><s></s><s></s>${this.pg(n)}${k ? this.pg(k > 1 ? n - 1 : ant || n - 1, 'fhr') : ''}</div><div class="fht"><small>${k > 1 ? `${k} páginas de uma vez. O vale esperou por você.` : k ? 'Página nova' : 'A folhinha de hoje'}</small><p class="flv">${esc(this.frase(n))}</p><p class="fll"><img alt="" src="${this.luaImg(n)}"><span>${ln}</span></p><h3>Hoje no vale</h3>${C.join('')}</div><div class="two fhb"><button class="btn" data-s="ano">O ano do vale</button><button class="btn go" data-s="x" data-ok>Bom dia</button></div></div>`, { c: 'flx', f: (q, b) => { closeSheet(); if (q === 'ano') this.abre(); else if (q === 'vinda') Vinda.vai(); else if (q === 'data') Datas.vai(b.dataset.id); } }); if (k) Snd.play('pincel');
  },
  // ---------- o ano do vale ----------
  abre(aba) { if (Phone.on) Phone.close(true); if (!this.tem()) { toast('A folhinha chega um pouco mais adiante.'); return; } this.aba = aba || 'ano'; this.v = 0; this.ver = ''; sheet(this.html(), { c: 'xl anf', f: (k, b) => this.toque(k, b) }); },
  troca() { $('sheet-b').innerHTML = this.html(); if (Pad.on) Pad.foca($('sheet-b').querySelector('.anc .on, .anc button, .ant .on') || $('sheet-b').querySelector('button'), 1); },
  toque(k, b) {
    const id = b.dataset.id; if (k === 'aba') { this.aba = id; this.ver = ''; Snd.play('ui'); this.troca(); } else if (k === 'mes') { this.v = clamp(this.v + +b.dataset.n, 0, 11); Snd.play('ui'); this.troca(); } else if (k === 'ver') { this.ver = id; Snd.play('ui'); this.troca(); } else if (k === 'ir') { closeSheet(); Datas.vai(id); } else if (k === 'niver') { closeSheet(); this.marca(); } else if (k === 'pega') { Datas.pega(id); this.troca(); } else if (k === 'vinda') { closeSheet(); Vinda.vai(); } else closeSheet();
  },
  html() {
    const T = [['ano', 'calendario', 'Datas'], ['bichos', 'pata', 'Bichos'], ['postais', 'cartao', 'Postais'], ['guard', 'caixa', 'Lembranças']], C = this.aba === 'ano' ? this.tAno() : this.aba === 'bichos' ? Vinda.tBichos(this.ver) : this.aba === 'postais' ? Vinda.tPostais(this.ver) : Datas.tGuard(this.ver);
    return `<div class="anv"><div class="nth"><div><small>${esc(this.dia(this.hoje(), 1))}</small><h2>O ano do vale</h2></div><div class="ant">${T.map(([i, ic, t]) => `<button data-s="aba" data-id="${i}" class="${this.aba === i ? 'on' : ''}" aria-label="${t}">${svg(ic)}<span>${t}</span></button>`).join('')}</div><button class="btn sm fxx" data-s="x" aria-label="Fechar">${svg('x')}</button></div><div class="anc an_${this.aba}">${C}</div></div>`;
  },
  tAno() {
    const h = this.hoje(), q = this.data(h), m0 = q.m + this.v, a = q.a + (m0 / 12 | 0), m = m0 % 12, i = ANONU(a, m, 1), nd = new Date(Date.UTC(a, m + 1, 0)).getUTCDate(), s0 = (i + 4) % 7, L = this.lista(), marca = {}; for (const y of [a, a + 1]) for (const D of DATAS) { const k = D.de(y); if (k >= i && k < i + nd) marca[k] = D; }
    const cel = Array.from({ length: s0 }, () => '<i></i>').join('') + Array.from({ length: nd }, (_, d) => { const n = i + d, D = marca[n], f = this.fer(n); return `<i class="${n === h ? 'hj' : ''} ${n < h ? 'ja' : ''} ${f || (n + 4) % 7 === 0 ? 'fe' : ''}" ${D ? `style="--c:${D.c}"` : ''}>${D ? svg(D.ic) : ''}<b>${d + 1}</b></i>`; }).join('');
    const row = q => { const v = this.viveu(q), ab = q.ab && !q.D.so && !v; return `<div class="anr ${ab ? 'ab' : ''}"><i style="--c:${q.D.c}">${svg(q.D.ic)}</i><span><b>${esc(q.D.nm)}</b>${v ? 'Já foi, em ' + q.a : q.ab ? q.D.so ? 'Está acontecendo na sua fazenda' : `Vai até ${this.dia(q.f)}` : `${this.dia(q.n)}, ${this.falta(q.n - h)}`}</span>${ab ? `<button class="btn go sm" data-s="ir" data-id="${q.D.id}">Viver</button>` : v && q.ab ? `<button class="btn sm" data-s="ir" data-id="${q.D.id}">Rever</button>` : v ? svg('ok') : ''}</div>`; };
    return `<div class="anm"><div class="ank"><button class="btn sm" data-s="mes" data-n="-1" aria-label="Mês anterior" ${this.v ? '' : 'disabled'}>${svg('volta')}</button><b>${ANOM[m]} ${a}</b><button class="btn sm" data-s="mes" data-n="1" aria-label="Próximo mês" ${this.v < 11 ? '' : 'disabled'}>${svg('seta')}</button></div><div class="and">${['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map(t => `<u>${t}</u>`).join('')}${cel}</div></div><div class="anl">${L.map(row).join('')}<button class="vvp ann" data-s="niver"><i style="--c:#e0703f">${svg('bolo')}</i><span><b>${this.niver() ? 'Mudar o meu aniversário' : 'Marcar o meu aniversário'}</b>${this.niver() ? `Está marcado em ${this.niver()[0]} de ${ANOM[this.niver()[1]]}` : 'Só o dia e o mês. O vale guarda segredo.'}</span></button></div>`;
  },
  // ---------- o aniversário de quem joga ----------
  marca(volta) {
    const N = this.niver(), pinta = m => m < 0 ? `<div class="anq"><h2>Em que mês você faz aniversário?</h2><div class="anw">${ANOM.map((t, i) => `<button class="${N && N[1] === i ? 'on' : ''}" data-s="m" data-n="${i}">${t}</button>`).join('')}</div><button class="btn" data-s="nao" data-v>Agora não</button></div>` : `<div class="anq"><h2>Em que dia de ${ANOM[m]}?</h2><div class="anw dd">${Array.from({ length: [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m] }, (_, i) => `<button class="${N && N[1] === m && N[0] === i + 1 ? 'on' : ''}" data-s="d" data-n="${i + 1}">${i + 1}</button>`).join('')}</div><button class="btn" data-s="mm" data-v>Trocar o mês</button></div>`; let mes = -1;
    sheet(pinta(-1), { c: 'anx', lock: 1, f: (k, b) => {
      if (k === 'm' || k === 'mm') { mes = k === 'm' ? +b.dataset.n : -1; Snd.play('ui'); $('sheet-b').innerHTML = pinta(mes); if (Pad.on) Pad.foca($('sheet-b').querySelector('.anw .on, .anw button'), 1); return; } closeSheet(); if (k !== 'd') { if (volta) volta(); return; }
      S.set.an = [+b.dataset.n, mes]; Snd.play('meta'); toast(`Marcado: ${S.set.an[0]} de ${ANOM[mes]}. O vale guarda segredo.`); saveLocal(); saveCloud(true); if (volta) volta();
    } });
  },
};
POI.push(Object.defineProperties({ id: 'folhinha', r: 1.25, td: 1.2, t: () => Ano.pagina() ? 'Arrancar a página' : 'Folhinha', ic: 'calendario', on: () => !!Ano.m && Ano.tem(), f: () => Ano.folha() }, { x: { get: () => Ano.L ? Ano.L[0] : -999 }, z: { get: () => Ano.L ? Ano.L[1] + 0.7 : -999 } }));
Object.assign(IC, {
  pipa: 'M10 0h4v2h-4zM8 2h2v2H8zM14 2h2v2h-2zM6 4h2v2H6zM16 4h2v2h-2zM4 6h2v2H4zM18 6h2v2h-2zM11 2h2v14h-2zM4 7h16v2H4zM6 10h2v2H6zM16 10h2v2h-2zM8 12h2v2H8zM14 12h2v2h-2zM10 14h4v2h-4zM12 16h2v2h-2zM8 18h4v2H8zM6 20h2v2H6zM8 22h4v2H8z',
  natal: 'M11 0h2v2h2v2h-2v2h-2V4H9V2h2zM9 6h6v2H9zM7 8h10v2H7zM9 10h6v2H9zM7 12h10v2H7zM5 14h14v2H5zM7 16h10v2H7zM3 18h18v2H3zM10 20h4v4h-4z',
});
model('folhinha', g => { // um pé de madeira, a tábua e o telhadinho
  g.b(0.13, 1.72, 0.13, 0, 0, -0.03, [PAL.woodD, PAL.wood], { r: 0.02 }); g.b(1.3, 1.24, 0.09, 0, 0.42, 0.03, [PAL.wood, PAL.woodL], { r: 0.02 }); g.b(1.42, 0.09, 0.15, 0, 0.36, 0.04, PAL.woodD, { r: 0.02 }); g.roof(1.24, 0.34, 0.26, 0, 1.66, 0.03, [PAL.tileD, PAL.tile], { rib: PAL.tileD, ov: 0.12, th: 0.07, gap: 0.24 }); for (const [x, c] of [[-0.24, 0x6a9a3f], [0.2, 0x7fb04a]]) g.blob(0.13, x, 0.07, 0.02, c, { det: 1 }); g.s(0.06, -0.24, 0.2, 0.06, 0xffd23f, { det: 1 }); g.s(0.055, 0.22, 0.18, 0.07, 0xff8fb0, { det: 1 });
});
Fazer.L[3][1].push(['Ver a folhinha do ano', 'data festa aniversário carnaval páscoa natal calendário visita achado bicho postal lembrança', 'calend', '#b8352f', () => { if (Phone.on) Phone.close(true); Ano.abre('ano'); }, () => Ano.tem()]);
