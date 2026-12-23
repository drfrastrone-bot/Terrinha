'use strict';
// ============================================================
// life.js — mapa, conquistas, atalhos, o cachorro Caramelo e a
// vida do vale: bichinhos, folhas, poeira, conversas
// ============================================================

// ---------- atalhos do painel: ir direto ao que está pronto ----------
function readyTiles() { let n = 0; for (let i = 0; i < TILES; i++) if (crop[i] >= 0 && grow[i] >= 1) n++; return n; }
function goHarvest(f) {
  if (P.veh) { toast('Saia do veículo para colher.'); return; } let b = -1, bd = 1e9; for (let i = 0; i < TILES; i++) if (crop[i] >= 0 && grow[i] >= 1) { const d = dist(P.x, P.z, tileX(i), tileZ(i)); if (d < bd) { bd = d; b = i; } } if (b < 0) { if (f) { const o = plotPos(0); goTo(o.x + 4, o.z - 0.6, 1.2); } return; }
  const p = (b / 48) | 0; if (!goTo(tileX(b), tileZ(b), 1.0, () => { P.auto = { k: 'colher', p }; })) toast('Não achei caminho até lá.');
}
function goPets() { if (P.veh) { toast('Saia do veículo para recolher.'); return; } goTo(LOC.pasto.x1 + 0.4, LOC.pasto.z0 + 6, 0.8, () => { P.auto = { k: 'animal' }; }); }

// ---------- mapa ----------
const PLACES = [ // [nome, ícone, x, z de chegada, cor]
  ['casa', 'Casa', 'casa', -25.5, -7.4, '#e0703f'], ['celeiro', 'Celeiro', 'caixa', -12.5, -8.6, '#c4372f'], ['pasto', 'Pasto', 'pata', -21, 1.4, '#6fae3a'], ['banca', 'Banca', 'loja', -8, 10.3, '#e8493f'], ['fab', 'Fábricas', 'fabrica', 20.6, -8.6, '#e08a1e'], ['garagem', 'Garagem', 'carro', 1.5, -6.4, '#5f7093'],
  ['padaria', 'Padaria', 'caixa', 54.5, 12.9, '#b8702a'], ['restaurante', 'Restaurante', 'caixa', 60.6, 12.9, '#a63a2f'], ['boutique', 'Boutique', 'camisa', 66.6, 12.9, '#9a4aa8'], ['mercado', 'Mercado', 'moeda', 75, 12.9, '#2a6b50'], ['banco', 'Banco', 'banco', 83.4, 12.9, '#3f8474'], ['concessionaria', 'Veículos', 'carro', 92, 12.9, '#23252f'], ['museu', 'Museu', 'museu', 105.8, 12.9, '#9a4632'], ['feira', 'Feira', 'loja', 105.8, 19.4, '#d9771c']];
const MapV = { s: 2.5, base: null, w: 0, h: 0 };
const mapX = x => (x - WORLD.x0) / (WORLD.x1 - WORLD.x0), mapZ = z => (z - WORLD.z0) / (WORLD.z1 - WORLD.z0);
function mapBase() {
  if (MapV.base) return MapV.base; const s = MapV.s, W = MapV.w = Math.round((WORLD.x1 - WORLD.x0) * s), H = MapV.h = Math.round((WORLD.z1 - WORLD.z0) * s), c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), D = g.createImageData(W, H), d = D.data;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const x = WORLD.x0 + i / s, z = WORLD.z0 + j / s, h = terrainH(x, z), n = vnoise(x * 0.16 + 40, z * 0.16 + 40, 2), k = (j * W + i) * 4; const q = h < WATER_Y - 0.35 ? [58, 138, 196] : h < WATER_Y ? [86, 178, 214] : h < -0.08 ? [236, 214, 152] : n < 0.42 ? Est.mapa(0) : n < 0.62 ? Est.mapa(1) : Est.mapa(2); d[k] = q[0]; d[k + 1] = q[1]; d[k + 2] = q[2]; d[k + 3] = 255; }
  g.putImageData(D, 0, 0); const R = (x0, z0, x1, z1, col) => { g.fillStyle = col; g.fillRect(Math.round((x0 - WORLD.x0) * s), Math.round((z0 - WORLD.z0) * s), Math.max(1, Math.round((x1 - x0) * s)), Math.max(1, Math.round((z1 - z0) * s))); }, hx = v => '#' + v.toString(16).padStart(6, '0');
  for (const f of World.flats.slice().sort((a, b) => a[5] - b[5])) if (f[2] - f[0] > 0.3 && f[3] - f[1] > 0.3) R(f[0], f[1], f[2], f[3], hx(f[4]));
  for (let j = 0; j < CHH; j++) for (let i = 0; i < CW; i++) { const x = FZ.x0 + i / 2, z = FZ.z0 + j / 2, t = Sitio.chao(x + 0.25, z + 0.25); if (t) R(x, z, x + 0.5, z + 0.5, CHAOS[t].c); } for (let j = 0; j < FZ.h; j++) for (let i = 0; i < FZ.w; i++) { const t = Sitio.CE[j * FZ.w + i]; if (t && t < 5) R(FZ.x0 + i, FZ.z0 + j + 0.3, FZ.x0 + i + 1, FZ.z0 + j + 0.8, ['', '#ffffff', '#b98a55', '#4f9a44', '#a8a195'][t]); }
  for (const e of Sitio.DE) if (DECB[e[0]].g !== 'arv' || e[0].startsWith('fl')) for (const f of Sitio.footD(e).so || [Sitio.footD(e)]) R(FZ.x0 + f[0] + 0.15, FZ.z0 + f[1] + 0.2, FZ.x0 + f[2] - 0.15, FZ.z0 + f[3] - 0.1, { lago: '#4a9ac8', fonte: '#8fd0e8', estatua: '#f0b428', flA: '#ffd23f', flR: '#f0629a', flB: '#4a8fe0', flM: '#e8a0c8' }[e[0]] || { natal: '#3f9a55', junina: '#e8803a' }[DECB[e[0]].g] || '#8a5a34');
  { const p = LOC.pasto; R(p.x0, p.z0, p.x1, p.z1, 'rgba(255,255,255,.55)'); R(p.x0 + 0.5, p.z0 + 0.5, p.x1 - 0.5, p.z1 - 0.5, '#8cc757'); }
  for (const [x, z, n] of [...World.trees, ...World.arv]) { const col = /ipe0/.test(n) ? ['#f0b82e', '#c98a1c'] : /ipe1/.test(n) ? ['#f08fb8', '#c4608c'] : /ipe2/.test(n) ? ['#ab84dc', '#7d58b4'] : /pine|arau/.test(n) ? ['#3f8a52', '#2c6440'] : ['#5fa346', '#3f7a34']; const X = Math.round((x - WORLD.x0) * s), Y = Math.round((z - WORLD.z0) * s); g.fillStyle = col[1]; g.fillRect(X - 2, Y - 2, 4, 4); g.fillStyle = col[0]; g.fillRect(X - 2, Y - 3, 3, 3); }
  const roof = (x, z, w, d2, c1, c2) => { R(x - w / 2, z - d2 / 2, x + w / 2, z + d2 / 2, '#3b1f10'); R(x - w / 2 + 0.4, z - d2 / 2 + 0.4, x + w / 2 - 0.4, z + d2 / 2 - 0.4, c1); R(x - w / 2 + 0.4, z, x + w / 2 - 0.4, z + d2 / 2 - 0.4, c2); }; MapV.roof = roof; MapV.g = g;
  { const c = CORES[Sitio.cor('casa')].c; roof(LOC.casa.x, LOC.casa.z, 5.6, 4.4, c, c); } roof(LOC.celeiro.x, LOC.celeiro.z, 5.6, 4.8, '#6f7a92', Sitio.cor('celeiro') ? CORES[Sitio.cor('celeiro')].c : '#59647c'); roof(LOC.silo.x, LOC.silo.z, 2.8, 2.8, '#e8493f', '#c9c2b4'); roof(LOC.banca.x, LOC.banca.z, 4, 2.4, '#fffaf0', '#e8493f'); roof(LOC.pasto.x0 + 2.6, LOC.pasto.z0 + 2, 3, 2.4, CORES[Sitio.cor('pasto')].c, CORES[Sitio.cor('pasto')].c);
  for (const [n, w, a, b] of [['padaria', 5.4, '#e8b04a', '#c98a2a'], ['restaurante', 5.6, '#e0643c', '#c04a28'], ['boutique', 5.2, '#d08ae0', '#a85cc0'], ['mercado', 9.6, '#4fa67e', '#2f7a5c'], ['banco', 6.2, '#62ae9a', '#3f8474'], ['concessionaria', 9, '#4a4f64', '#2b2d3a'], ['museu', 8, '#c8694a', '#9a4632']]) roof(LOC[n].x, LOC[n].z, w, 5.2, a, b);
  return MapV.base = c;
}
function drawMap(cv2) {
  const b = mapBase(), s = MapV.s; cv2.width = MapV.w; cv2.height = MapV.h; const g = cv2.getContext('2d'); g.drawImage(b, 0, 0); const R = (x0, z0, w, h, col) => { g.fillStyle = col; g.fillRect(Math.round((x0 - WORLD.x0) * s), Math.round((z0 - WORLD.z0) * s), Math.round(w * s), Math.round(h * s)); };
  for (let p = 0; p < 8; p++) { const o = plotPos(p); if (!S.plots[p]) { R(o.x, o.z, 8, 6, 'rgba(208,196,104,.55)'); continue; } R(o.x - 0.2, o.z - 0.2, 8.4, 6.4, '#5b3018'); for (let i = 0; i < 48; i += 1) { const t = p * 48 + i, c = crop[t]; R(o.x + i % 8, o.z + ((i / 8) | 0), 1, 1, c < 0 ? til[t] ? '#8f5130' : '#b98a55' : grow[t] >= 1 ? ['#f4c33c', '#ef8420', '#f4d94c', '#dc3343', '#e8493f', '#ffd23f', '#f28a22', '#d8342f', '#b9b04a', '#8e4fc0', '#d9701c', '#4a2560', '#f0629a', '#2f8a3a', '#b0774a', '#f4f0e0'][c] : grow[t] > 0.28 ? '#4da43c' : '#7a8f3c'); } }
  for (const f of FACT) if (S.fact[f.id]) { const l = LOC.fab[f.id]; g.fillStyle = '#3b1f10'; R(l.x - 1.9, l.z - 1.6, 3.8, 3.2, '#3b1f10'); R(l.x - 1.5, l.z - 1.2, 3, 2.4, '#f0a030'); }
}
const Way = { on: null }; // destino marcado no mapa
function goPlace(id) {
  const p = PLACES.find(x => x[0] === id); if (p) Onibus.vai(p[3], p[4], p[1]);
}

// ---------- conquistas ----------
const ACH = [ // nome, o que conta, 3 etapas, prêmios
  { id: 'colheita', nm: 'Mão na terra', ic: 'i:trigo', k: 'harvest', un: 'plantas colhidas', n: [300, 5000, 50000, 150000, 450000], r: [300, 7000, 120000, 900000, 6000000] },
  { id: 'comercio', nm: 'Bom de venda', ic: 'i:milho', k: 'sales', un: 'produtos vendidos', n: [300, 5000, 50000, 180000, 600000], r: [300, 7000, 120000, 900000, 6000000] },
  { id: 'cidade', nm: 'Pé na estrada', ic: 'v:picape:1', k: 'citySale', un: 'vendidos na cidade', n: [200, 3000, 30000, 120000, 400000], r: [450, 9000, 130000, 1000000, 7000000] },
  { id: 'palavra', nm: 'Palavra dada', ic: 'i:queijo', k: 'contract', un: 'pedidos entregues', n: [10, 75, 300, 800, 2500], r: [600, 12000, 150000, 1200000, 8000000] },
  { id: 'bichos', nm: 'Amigo dos bichos', ic: 'a:vaca', k: 'collect', un: 'produtos de animais', n: [80, 1000, 9000, 30000, 90000], r: [400, 8000, 100000, 800000, 5000000] },
  { id: 'industria', nm: 'Industrial', ic: 'm:moinho', k: 'factory', un: 'itens fabricados', n: [80, 1000, 9000, 30000, 90000], r: [900, 14000, 160000, 1200000, 8000000] },
  { id: 'fama', nm: 'Famoso no Prosa', ic: 'p:midia:0', k: 'followers', un: 'seguidores', n: [1000, 12000, 120000, 600000, 3000000], r: [500, 12000, 180000, 1400000, 9000000] },
  { id: 'patrao', nm: 'Casa cheia', ic: 'p:peao:0', k: 'staff', un: 'pessoas na equipe', n: [4, 12, 20], r: [800, 11000, 75000] },
  { id: 'estilo', nm: 'Na estica', ic: 'w:hat:boiadeiro', k: 'clothes', un: 'roupas compradas', n: [4, 12, 22, 45, 80], r: [400, 6000, 50000, 400000, 2500000] },
  { id: 'milhao', nm: 'Fazenda de ouro', ic: 'm:celeiro3', k: 'income', un: 'reais faturados', n: [50000, 1500000, 30000000, 200000000, 1000000000], r: [1200, 24000, 400000, 3000000, 15000000] },
  { id: 'regador', nm: 'Mão molhada', ic: 'm:aspersor', k: 'water', un: 'canteiros regados', n: [250, 2500, 15000, 40000, 100000], r: [250, 4000, 40000, 300000, 1500000] },
  { id: 'veterano', nm: 'Raiz no vale', ic: 'm:casa0', k: 'days', un: 'dias de fazenda', n: [7, 40, 150, 400, 1000], r: [450, 7000, 95000, 700000, 5000000] },
  { id: 'pescador', nm: 'Mão de pescador', ic: 'm:peixe', k: 'peixes', un: 'peixes pescados', n: [10, 80, 400, 1500, 5000], r: [600, 12000, 180000, 1200000, 8000000] },
  { id: 'album', nm: 'Álbum do vovô', ic: 'm:peixe', k: 'especies', un: 'espécies', n: [4, 8, 12, 16, 20], r: [900, 20000, 300000, 2500000, 6000000] },
  { id: 'mestre', nm: 'Mestre do ofício', ic: 'i:queijo', k: 'estrelas', un: 'estrelas de maestria', n: [5, 20, 45, 75, 105], r: [1500, 30000, 500000, 3000000, 20000000] },
  { id: 'vizinho', nm: 'Amigo do vale', ic: 'm:coreto', k: 'obras', un: 'obras concluídas', n: [1, 3, 6], r: [20000, 600000, 10000000] },
  { id: 'constante', nm: 'Todo santo dia', ic: 'm:bau', k: 'seq', un: 'dias completos em seguida', n: [3, 7, 15, 30, 60], r: [800, 15000, 200000, 1500000, 10000000] },
  { id: 'amigos', nm: 'Gente boa', ic: 'q:cida', k: 'coracoes', un: 'corações', n: [3, 12, 24, 36, 45], r: [700, 14000, 220000, 1500000, 8000000] },
  { id: 'museu', nm: 'Curador do vale', ic: 'm:q_ametista', k: 'museu', un: 'peças no museu', n: [5, 15, 28, 40, 48], r: [800, 18000, 300000, 2000000, 9000000] },
  { id: 'feirante', nm: 'Rei da feira', ic: 'm:fb_m1', k: 'fregueses', un: 'fregueses atendidos', n: [20, 120, 500, 1500, 4000], r: [700, 14000, 200000, 1400000, 8000000] },
  { id: 'cozinha', nm: 'Mão de cozinheiro', ic: 'm:d_bolo', k: 'pratos', un: 'pratos feitos', n: [5, 40, 150, 500, 1500], r: [500, 10000, 150000, 1100000, 7000000] },
  { id: 'lar', nm: 'Lar doce lar', ic: 'm:mv_sofa', k: 'aconchego', un: 'pontos de aconchego', n: [14, 24, 38, 56, 70], r: [600, 12000, 160000, 1200000, 7000000] },
  { id: 'patio', nm: 'Mestre do pátio', ic: 'm:empilhadeira', k: 'patio', un: 'melhorias no pátio', n: [1, 3, 5, 7], r: [900, 26000, 240000, 2400000] },
  { id: 'rancho', nm: 'Patrão gente boa', ic: 'm:rancho2', k: 'rancho', un: 'melhorias no rancho', n: [1, 5, 10, 15, 19], r: [600, 7000, 60000, 500000, 3000000] },
  { id: 'criador', nm: 'Criador de raridades', ic: 'a:ovelha:3', k: 'pelagens', un: 'pelagens vistas', n: [4, 9, 15, 22, 30], r: [700, 14000, 220000, 1500000, 9000000] }];
// o vale ficou mais disputado: quem já tinha batido uma etapa antiga recebe o prêmio dela
const ACH0 = {colheita: [150, 2500, 20000], comercio: [150, 2500, 20000], cidade: [100, 1500, 12000], palavra: [5, 40, 150], bichos: [40, 500, 4000], industria: [40, 500, 4000], fama: [500, 5000, 50000], patrao: [3, 10, 18], estilo: [3, 10, 22], milhao: [20000, 500000, 10000000], regador: [120, 1000, 6000], veterano: [5, 25, 100]};
const ACHR0 = {colheita: [400, 9000, 150000], comercio: [400, 9000, 150000], cidade: [600, 12000, 160000], palavra: [800, 15000, 180000], bichos: [500, 10000, 120000], industria: [1200, 18000, 200000], fama: [700, 16000, 220000], patrao: [1000, 14000, 90000], estilo: [500, 8000, 60000], milhao: [1500, 30000, 500000], regador: [300, 5000, 50000], veterano: [600, 9000, 120000]};
function equilibra() {
  if (S.bal === 4) return; const nova = !S.made, b0 = S.bal; S.bal = 4; if (nova) return; const m17 = () => { S.mi = metaNova(S.mi); if (S.mb) S.mb[0] = metaNova(S.mb[0]); Viz.carta(); }; if (b0 === 3) { m17(); return; } Mae.confere(1); { const m = S.mi; S.mi = m < 14 ? m : m < 20 ? m + 1 : m < 33 ? m + 2 : 35; m17(); } // metas novas entraram no meio da trilha
  { const M = (who, t) => S.msgs.push({ who, t, d: S.day, n: 1 }); if (S.lv >= 3) M('cida', 'Achei a vara de pescar do seu avô! Vá até a beira do rio ou do lago e toque em Pescar. Ele dizia que ali tem peixe do tamanho de gente.'); if (S.lv >= 7) M('osvaldo', 'A cidade quer crescer e precisa de você. No mural da praça estão as obras: doe o que puder e veja a praça mudar.'); while (S.msgs.length > 40) S.msgs.shift(); }
  if (b0 === 2) return; if (!S.ach) S.ach = {}; for (const a of ACH) { if (!ACH0[a.id]) continue; let t = S.ach[a.id] || 0, m = t; const v = achV(a); while (m < 3 && v >= ACH0[a.id][m]) m++; if (m > t && v < a.n[m - 1]) { while (t < m) S.cash += ACHR0[a.id][t++]; S.ach[a.id] = t; } }
  S.msgs.push({ who: 'banco', t: 'O vale cresceu e os preços mudaram! Terrenos, máquinas e fábricas custam mais, e veículos e fábricas agora têm manutenção por dia. Tudo o que você já conquistou continua seu.', d: S.day, n: 1 }); if (S.msgs.length > 40) S.msgs.shift();
}
const achT = a => (S.ach && S.ach[a.id]) || 0; // etapas já recebidas
const achV = a => a.k === 'days' ? S.day - 1 : missionVal(a.k);
const achOk = a => achT(a) < a.n.length && achV(a) >= a.n[achT(a)];
const achReady = () => ACH.reduce((n, a) => n + (achOk(a) ? 1 : 0), 0);
function achClaim(id) { const a = ACH.find(x => x.id === id); if (!a || !achOk(a)) return 0; if (!S.ach) S.ach = {}; const t = achT(a), v = a.r[t]; S.ach[a.id] = t + 1; cash(v, 'metas'); addXp([40, 200, 900, 3000, 9000][t]); return v; }
let achSeen = -1; function achTick() { const n = achReady(); if (achSeen >= 0 && n > achSeen && mode === 'play') note({ app: 'metas', t: 'Prêmio pronto!', x: 'Toque para resgatar.', f: () => Premios.abre() }); achSeen = n; }

// ---------- como jogar ----------
const HELP = () => { const t = Stage.touch; return [['dir', 'Andar', t ? 'Arraste o dedo no campo, ou toque onde quer ir.' : 'WASD, setas ou clique onde quer ir.'], ['colher', 'Trabalhar', t ? 'Botão grande: um toque faz o terreno, segurar continua.' : 'Espaço ou botão grande. Segure para continuar.'], ['plantar', 'Sementes', 'O botão com a planta troca o que você vai plantar.'], ['l_trem', 'Trem Bão', 'No celular: móveis, aparelhos, luzes e enfeites. Chegam em caixa na porteira.'], ['martelo', 'Arrumar', 'Mude tudo de lugar e coloque luzes, plantas, cercas e enfeites.'], ['pata', 'Bichos', 'Chegue perto e toque no nome para dar carinho ou mudar o nome.'], ['mural', 'Mural', 'Na praça em frente à porteira: pedidos para entregar e gente para contratar.'], ['vaga', 'Pátio de carga', 'Ao lado do mural: os caminhões param ali, e a placa abre as melhorias.'], ['rancho', 'Rancho dos Peões', 'Na frente da fazenda, à esquerda da porteira: a casa da sua equipe.'], ['pix', 'Banco', 'Toque no seu saldo: extrato, Pix, contas e empréstimo.'], ['carro', 'Veículos', 'Chegue perto e dirija. A carga sobe sozinha na fazenda.'], ['moeda', 'Vender mais', 'Leve à cidade pela ponte: lá pagam o preço cheio.'], ['martelo', 'Arrumar', 'Mude tudo de lugar, pinte o chão e enfeite a fazenda.'], ['lua', 'Dormir', 'À noite, entre em casa para começar o dia seguinte.']]; };
function sheetHelp() { sheet(`<div class="help"><div class="hh"><h2>Como jogar</h2><button class="btn sm go" data-s="x">Entendi</button></div><div class="hg">${HELP().map(([i, a, b]) => `<div><i>${svg(i)}</i><div><b>${a}</b><span>${b}</span></div></div>`).join('')}</div></div>`, { c: 'xl' }); }

// ---------- Caramelo, o cachorro da fazenda ----------
model('caramelo', g => {
  const c = 0xd9974a, l = 0xf0c88a, d = 0x9a6030; g.b(0.3, 0.28, 0.56, 0, 0.2, -0.04, [c, 0xe2a65a], { r: 0.06 }); g.b(0.2, 0.1, 0.4, 0, 0.18, 0, l, { r: 0.03 }); for (const s of [-1, 1]) { g.b(0.1, 0.24, 0.1, s * 0.1, 0, 0.17, c, { r: 0.02 }); g.b(0.1, 0.24, 0.1, s * 0.1, 0, -0.25, c, { r: 0.02 }); }
  g.b(0.34, 0.32, 0.3, 0, 0.42, 0.28, [c, 0xe6ae62], { r: 0.07 }); g.b(0.2, 0.15, 0.17, 0, 0.42, 0.46, l, { r: 0.04 }); g.b(0.1, 0.07, 0.05, 0, 0.51, 0.55, 0x2b2430, { r: 0.01 }); for (const s of [-1, 1]) { g.b(0.07, 0.1, 0.04, s * 0.095, 0.56, 0.42, 0x2b2430, { r: 0 }); g.b(0.1, 0.2, 0.12, s * 0.17, 0.52, 0.2, d, { r: 0.03, rz: -s * 0.25 }); } g.b(0.32, 0.07, 0.24, 0, 0.4, 0.17, 0xe5533f, { r: 0.02 });
});
model('rabo', g => { g.b(0.09, 0.32, 0.09, 0, 0, 0, [0xd9974a, 0xf0c88a], { r: 0.03, rx: -0.5 }); });
const Dog = { m: null, x: -20, z: -6.4, ry: 0, t: 0, sit: 0, happy: 0, path: null, pc: 0, bark: 8, sp: null };
function stepDog(dt) {
  if (!Dog.m) { Dog.m = mesh(geo('caramelo'), MAT.std); Dog.tl = mesh(geo('rabo'), MAT.std); Dog.tl.position.set(0, 0.42, -0.3); Dog.m.add(Dog.tl); Dog.m.scale.setScalar(1.15); scene.add(Dog.m); Dog.sp = pxSprite(9, 8, c => pxGrid(c, ['.kk.kk...', 'kRRkRRk..', 'kRPRRRk..', 'kRRRRRk..', '.kRRRk...', '..kRk....', '...k.....', '.........'], { k: '#7a1828', R: '#f0506a', P: '#ffd0d8' }), 7); Dog.sp.visible = false; scene.add(Dog.sp); }
  const D = Dog; D.t += dt; const far = P.veh || P.x > 38 || S.time >= 21.5 || S.time < 6, tx = far ? LOC.casa.x + 5.1 : P.x - Math.sin(P.ry) * 1.3, tz = far ? LOC.casa.z + 4.8 : P.z - Math.cos(P.ry) * 1.3, d = dist(D.x, D.z, tx, tz), stop = far ? 0.5 : 1.15; let v = 0;
  if (d > 26) { D.x = far ? LOC.casa.x + 5.1 : tx; D.z = far ? LOC.casa.z + 4.8 : tz; if (blocked(D.x, D.z, 0.2)) { D.x = P.x; D.z = P.z; } D.path = null; }
  else if (d > stop + (D.sit > 0 ? 1.1 : 0)) {
    D.sit = 0; v = Math.min(7.2, 2.4 + d * 1.1); let gx = tx, gz = tz; if (D.path && D.path.length) { gx = D.path[0][0]; gz = D.path[0][1]; if (dist(D.x, D.z, gx, gz) < 0.3) D.path.shift(); } const q = dist(D.x, D.z, gx, gz) || 1, nx = D.x + (gx - D.x) / q * Math.min(q, v * dt), nz = D.z + (gz - D.z) / q * Math.min(q, v * dt);
    if (blocked(nx, nz, 0.16)) { D.pc -= dt; if (D.pc <= 0) { D.pc = 0.8; D.path = findPath(D.x, D.z, tx, tz, 1.2); } v = 0; } else { D.x = nx; D.z = nz; if (d < 2.2) D.path = null; } D.ry += angTo(D.ry, Math.atan2(gx - D.x, gz - D.z)) * Math.min(1, dt * 10);
  } else { D.path = null; D.sit += dt; if (!far && D.sit > 0.6) D.ry += angTo(D.ry, Math.atan2(P.x - D.x, P.z - D.z)) * Math.min(1, dt * 4); }
  D.happy = Math.max(0, D.happy - dt); const night = S.time >= 21.5 || S.time < 6, rest = D.sit > 3 || (far && D.sit > 0.5); const w = v ? Math.sin(D.t * 14) : 0, pz = v ? (w > 0.3 ? 1 : w < -0.3 ? 2 : 0) : D.happy > 0 ? 0 : rest ? (night ? 6 : 5) : 0, gd = poseGeo('caramelo', pz); if (D.m.geometry !== gd) { D.m.geometry = gd; D.tl.position.y = pz === 5 ? 0.27 : pz === 6 ? 0.27 : 0.42; } D.m.position.set(D.x, (v && !pz ? 1.3 / PX.ppu : 0) + (D.happy > 0 ? Math.abs(Math.sin(D.t * 11)) * 0.22 : 0), D.z); D.m.rotation.set(w * 0.06, D.ry, 0); D.tl.rotation.y = Math.sin(D.t * (D.happy > 0 ? 22 : v ? 14 : 7)) * 0.7;
  D.sp.visible = D.happy > 0; if (D.happy > 0) D.sp.position.set(D.x, 1.15 + (1.4 - D.happy) * 0.35, D.z);
  D.bark -= dt; if (D.bark <= 0) { D.bark = 16 + Math.random() * 26; if (!far && dist(D.x, D.z, P.x, P.z) < 8) Snd.play('latido'); }
}
function petDog() { Dog.happy = 1.4; Dog.sit = 0.1; Snd.play('latido'); buzz(14); P.body.do('mao', '', 0.4); stat('pet', 1); if (!S.seen.caramelo) { S.seen.caramelo = 1; toast('O Caramelo gostou do carinho.'); } }
const nearDog = () => Dog.m && !P.veh && dist(P.x, P.z, Dog.x, Dog.z) < 1.5 && Dog.sit > 0.8;

// ---------- borboletas, vaga-lumes, passarinhos, peixes ----------
const Life = { b: [], f: [], a: [], t: 0, pt: 0, fish: 4, fs: null, say: 0, dust: 0, tex: {} };
const vira = (q, e) => { const m = q.material.map; m.repeat.x = e ? -1 : 1; m.offset.x = e ? 1 : 0; }; // espelha a figura
function lifeInit() {
  const vivo = q => { q.visible = false; q.material.depthTest = true; q.material.alphaTest = 0.5; scene.add(q); };
  const flap = (c1, c2) => [pxSprite(7, 6, c => pxGrid(c, ['aa...aa', 'aba.aba', '.abkba.', '..aka..', '.aakaa.', '.a...a.'], { a: c1, b: c2, k: '#3b1f10' }), 6), pxSprite(7, 6, c => pxGrid(c, ['.a...a.', '.aa.aa.', '..aka..', '..aka..', '..aka..', '.......'], { a: c1, b: c2, k: '#3b1f10' }), 6)];
  for (const [a, b] of [['#ffd23f', '#ff9a2e'], ['#8fd0ff', '#4a8fe0'], ['#ffb3d1', '#f0629a'], ['#ffffff', '#ffe27a'], ['#c6a2f6', '#8c5fd6']]) { const s = flap(a, b); s.forEach(vivo); Life.b.push({ s, x: 0, z: 0, y: 1, ph: Math.random() * 9, tx: 0, tz: 0, w: 0, on: false }); }
  for (let i = 0; i < 14; i++) { const q = pxSprite(3, 3, c => pxGrid(c, ['.y.', 'yWy', '.y.'], { y: 'rgba(255,214,90,.7)', W: '#fffbd0' }), 6); vivo(q); Life.f.push({ q, x: 0, z: 0, ph: Math.random() * 9, on: false }); }
  const bA = c => pxGrid(c, ['..kk....', '.kbbk...', 'okbkk...', '.kbbbkk.', '.kwwbbbk', '..kwwkk.', '...kk...', '........'], { k: '#3b2a24', b: '#b5744a', w: '#f3e2c4', o: '#f0a030' }), bB = c => pxGrid(c, ['k......k', 'kbk..kbk', '.kbkkbk.', '..kbbk..', '.kkwwkk.', '...kk...', '........', '........'], { k: '#3b2a24', b: '#b5744a', w: '#f3e2c4' });
  for (let i = 0; i < 5; i++) { const s = [pxSprite(8, 8, bA, 6), pxSprite(8, 8, bB, 6)]; s.forEach(vivo); Life.a.push({ s, st: 0, x: 0, z: 0, y: 0, vx: 0, t: Math.random() * 4 }); }
  Life.fs = pxSprite(9, 7, c => pxGrid(c, ['...kkk...', '.kksssk.k', 'ksssssskk', 'kwsssssk.', '.kkwwwkkk', '...kkk..k', '.........'], { k: '#23405c', s: '#7fb8d8', w: '#e6f4fa' }), 6); vivo(Life.fs); vira(Life.fs, true);
}
const grass = (x, z) => !isWater(x, z) && terrainH(x, z) > -0.05 && !(z > 13 && z < (x < 40 ? rz(x) + 2.2 : 18)) && !blocked(x, z, 0.2) && tileAt(x, z) < 0 && !Sitio.chao(x, z) && !World.flats.some(f => x > f[0] && x < f[2] && z > f[1] && z < f[3]);
const nearCam = () => [camX + (Math.random() - 0.5) * PX.wide() * 0.95, camZ + (Math.random() - 0.5) * gHalf() * 1.8], out = o => Math.abs(o.x - camX) > PX.wide() / 2 + 2.5 || Math.abs(o.z - camZ) > gHalf() + 3;
function stepLife(dt) {
  if (!Life.fs) lifeInit(); const L = Life; L.t += dt; const h = S.time, day = h > 6.3 && h < 18.6, wet0 = S.rain > 0.15, night = h > 18.8 || h < 5.2, town = camX > 44;
  for (const b of L.b) { const show = day && !wet0; if (!b.on || out(b)) { b.s[0].visible = b.s[1].visible = b.on = false; if (show && Math.random() < dt * 0.5) { const [x, z] = nearCam(); if (grass(x, z)) { b.on = true; b.up = 0; b.x = camX + (x > camX ? 1 : -1) * (PX.wide() / 2 + 1); b.tx = x; b.z = b.tz = z; b.w = 7; } } continue; } if (!show) { b.up += dt * 2.6; if (b.up > gHalf() * 2) { b.on = false; continue; } } b.w -= dt; if (b.w <= 0) { b.w = 0.6 + Math.random() * 1.6; b.tx = b.x + (Math.random() - 0.5) * 5; b.tz = b.z + (Math.random() - 0.5) * 4; } { const dx = b.tx - b.x, dz = b.tz - b.z, d = Math.hypot(dx, dz) || 1, s = Math.min(d * 0.9, 2.6) * dt / d; b.x += dx * s; b.z += dz * s; if (b.w > 2 && d < 0.6) b.w = 0; } const k = (L.t * 9 + b.ph | 0) & 1; b.s[k].visible = true; b.s[1 - k].visible = false; b.s[k].position.set(b.x, 0.8 + b.up + Math.sin(L.t * 2.2 + b.ph) * 0.35, b.z); }
  for (const f of L.f) { if (!f.on || out(f)) { f.q.visible = f.on = false; if (night && !wet0 && !town && Math.random() < dt * 1.2) { const [x, z] = nearCam(); if (grass(x, z)) { f.on = true; f.x = x; f.z = z; } } continue; } if (!night) f.on = false; f.q.visible = Math.sin(L.t * 1.7 + f.ph) > -0.1; f.q.position.set(f.x + Math.sin(L.t * 0.5 + f.ph) * 1.2, 0.7 + Math.sin(L.t * 0.8 + f.ph * 2) * 0.4, f.z + Math.cos(L.t * 0.4 + f.ph) * 0.9); }
  for (const a of L.a) {
    if (!a.st) { a.s[0].visible = a.s[1].visible = false; a.t -= dt; if (a.t <= 0 && day && !wet0) { a.t = 2; const [x, z] = nearCam(); if (grass(x, z) && dist(x, z, P.x, P.z) > 4) { a.st = 3; a.x = x; a.z = z; a.y = 0; a.t = 0; a.dir = Math.random() < 0.5 ? -1 : 1; a.s.forEach(q => vira(q, a.dir > 0)); } } continue; }
    if (a.st === 3) { a.t += dt; const u = Math.min(1, a.t / 1.5), e = (1 - u) * (1 - u), k = u > 0.92 ? 0 : (a.t * 10 | 0) & 1; a.s[k].visible = true; a.s[1 - k].visible = false; a.s[k].position.set(a.x - a.dir * e * 6, 0.32 + e * (gHalf() * 1.5 + 3), a.z); if (u >= 1) { a.st = 1; a.t = Math.random(); } continue; }
    if (a.st === 1) { a.t += dt; if (out(a)) { a.st = 0; a.t = 3; continue; } const hop = a.t % 1.3 < 0.18 ? 0.1 : 0; if (hop) a.x += a.dir * dt * 1.1; else if (Math.random() < dt * 0.25) { a.dir = -a.dir; a.s.forEach(q => vira(q, a.dir > 0)); } a.s[0].visible = true; a.s[1].visible = false; a.s[0].position.set(a.x, 0.32 + hop, a.z); if (dist(a.x, a.z, P.x, P.z) < 2.6 || (Dog.m && dist(a.x, a.z, Dog.x, Dog.z) < 1.8) || !day) { a.st = 2; a.vx = (a.x > P.x ? 1 : -1) * (3 + Math.random() * 2); a.dir = Math.sign(a.vx); a.s.forEach(q => vira(q, a.dir > 0)); a.t = 0; if (dist(a.x, a.z, P.x, P.z) < 9) Snd.play('passaro'); } }
    else { a.t += dt; a.x += a.vx * dt; a.y += dt * 3.4; a.z -= dt * 0.8; const k = (a.t * 10 | 0) & 1; a.s[k].visible = true; a.s[1 - k].visible = false; a.s[k].position.set(a.x, 0.4 + a.y, a.z); if (a.t > 3) { a.st = 0; a.t = 4 + Math.random() * 8; } }
  }
  // peixe saltando no rio ou no lago
  if (L.fj) { L.fj.t += dt * 1.5; const k = L.fj.t; if (k >= 1) { L.fs.visible = false; spark(L.fj.x + 0.9, WATER_Y + 0.1, L.fj.z, [0xffffff, 0xa8e0f4], 8, { s: 1.3, up: 1.6, r: 0.06, l: 0.45 }); L.fj = null; } else { L.fs.visible = true; L.fs.position.set(L.fj.x + k * 0.9, WATER_Y + 0.15 + Math.sin(k * Math.PI) * 1.1, L.fj.z); L.fs.material.rotation = 0.7 - k * 1.5; } }
  else { L.fish -= dt; if (L.fish <= 0) { L.fish = 1.2; for (let i = 0; i < 4; i++) { const [x, z] = nearCam(); if (terrainH(x, z) < WATER_Y - 0.5 && Math.abs(z - rz(x)) > 3) { L.fj = { x, z, t: 0 }; L.fish = 5 + Math.random() * 9; spark(x, WATER_Y + 0.1, z, [0xffffff, 0xa8e0f4], 5, { s: 1, up: 1.2, r: 0.05, l: 0.4 }); if (dist(x, z, P.x, P.z) < 12) Snd.play('peixe'); break; } } } }
  L.ag = (L.ag || 0) - dt; if (L.ag <= 0) { L.ag = 0.05; for (const [x, z] of [[72.5, 22.6], ...L.fo || []]) if (Math.abs(x - camX) < PX.wide() / 2 + 2 && Math.abs(z - camZ) < gHalf() + 4) { if (Fx.L.length < 330) { L.an = (L.an || 0) + 2.4; for (let i = 0; i < 2; i++) { const a = L.an + i * Math.PI, c = Math.cos(a), s = Math.sin(a); Fx.L.push({ x, y: 2.15, z, vx: c * 0.95, vy: 2.3, vz: s * 0.95, g: 7.5, t: 0, l: 0.8, r: 0.085, c: i ? 0xffffff : 0xdff6ff, grow: 0, b: 0 }, { x: x + c * 0.8, y: 1.55, z: z + s * 0.8, vx: c * 0.5, vy: 0.3, vz: s * 0.5, g: 6, t: 0, l: 0.62, r: 0.075, c: 0xf2fbff, grow: 0, b: 0 }); } } } }
  // folhas e pétalas soltas, poeira, chuva no chão, fumaça da casa
  L.pt -= dt; if (L.pt <= 0) { L.pt = 0.35; for (const [x, z, n] of [...World.trees, ...World.arv]) { if (Math.abs(x - camX) > PX.wide() / 2 || Math.abs(z - camZ) > gHalf() + 1 || Math.random() > (Est.n() === 2 ? 0.12 : 0.035)) continue; const c = /ipe0/.test(n) ? 0xffd23f : /ipe1/.test(n) ? 0xffa8cc : /ipe2/.test(n) ? 0xc4a0f0 : /pine|arau|palm/.test(n) ? 0 : Est.folhaCor(); if (c && Fx.L.length < 380) Fx.L.push({ x: x + (Math.random() - 0.5) * 1.6, y: 2 + Math.random(), z: z + 0.5 + Math.random() * 0.7, vx: 0.35 + Math.random() * 0.4, vy: -0.5, vz: 0.15, g: 0.05, t: 0, l: 4.5, r: 0.055, c, grow: 0 }); } }
  if (S.rain > 0.3) for (let i = 0; i < 3; i++) if (Math.random() < S.rain) { const [x, z] = nearCam(); if (Fx.L.length < 380) Fx.L.push({ x, y: 0.06, z, vx: 0, vy: 0.7, vz: 0, g: 5, t: 0, l: 0.22, r: 0.05, c: 0xd8ecfa, grow: 0 }); }
  L.dust -= dt; if (L.dust <= 0 && !wet0) { L.dust = 0.16; const v = P.veh ? cars[P.veh].v : 0; if (P.veh && P.veh !== 'heli' && Math.abs(v) > 3 && !(P.z > 13.6 && P.z < 17.4) && P.x < 48) spark(P.x - Math.sin(P.ry) * 1.3, 0.12, P.z - Math.cos(P.ry) * 1.3, [0xe0c090, 0xd0ac78], 2, { s: 0.7, up: 0.8, g: 1, r: 0.15, grow: 1.6, l: 0.6, w: 0.9 }); else if (!P.veh && P.v > 3.4 && tileAt(P.x, P.z) < 0 && Math.random() < 0.6 && !grass(P.x, P.z)) spark(P.x, 0.08, P.z, [0xe6cb9c], 1, { s: 0.3, up: 0.6, g: 1, r: 0.09, grow: 1.4, l: 0.4 }); }
  if ((h > 17.5 || h < 8.2) && Math.abs(LOC.casa.x - camX) < PX.wide() / 2 + 2 && Math.random() < dt * 2.6) { const w = [3.6, 4.6, 5.4, 6][S.house] || 4; spark(LOC.casa.x + w * 0.3, [3.6, 4.2, 5.6, 5.4][S.house] || 4, LOC.casa.z - 1, [0xf6f2ea, 0xe4ded2], 1, { s: 0.15, up: 0.9, g: -0.15, r: 0.17, grow: 2, l: 1.8, w: 0.1 }); }
  stepTalk(dt);
}

// ---------- moradores e equipe puxam conversa ----------
const Talk = { who: null, t: 0, cd: 5, txt: '' };
function talkLine(crew) {
  if (crew) return pick(['Hoje rende!', 'Pode deixar comigo.', 'Terra boa essa.', 'Bora trabalhar!', stockN() > barnCap() * 0.85 ? 'O celeiro está enchendo.' : 'Que dia bonito.', S.rain > 0.3 ? 'Chuva é bênção.' : 'O sol está no ponto.']);
  const L = ['Bom dia!', 'Tudo bem por aí?', 'Que movimento na praça hoje.', 'O pão da padaria está quentinho.', 'Dia de feira é bom demais.']; if (S.time > 12) L[0] = S.time > 18 ? 'Boa noite!' : 'Boa tarde!'; if (S.fol > 300) L.push('Eu sigo você no Prosa!', 'Vi sua fazenda no Prosa.'); if (S.rain > 0.3) L.push('Esqueci o guarda-chuva.'); if (P.veh) L.push('Que ' + (P.veh === 'gt' ? 'carrão!' : 'máquina bonita!')); if (S.fact.queijaria) L.push('Seu queijo é o melhor do vale.'); if (S.fact.torrefacao) L.push('Que café especial é aquele!'); if (S.st.crop_morango) L.push('Seus morangos são uma delícia.'); if (S.wear.hat === 'boiadeiro') L.push('Gostei do chapéu.'); if (S.house > 1) L.push('Sua casa ficou linda.'); if (S.day > 1) L.push('Faz ' + S.day + ' dias que o vale está mais animado.'); return pick(L);
}
function stepTalk(dt) {
  const e = document.getElementById('say'), T = Talk; T.cd -= dt; if (T.who) { T.t -= dt; const w = T.who(), [x, y] = w ? toScreen(w[0], 2.15, w[1]) : [0, 0]; if (!w || T.t <= 0 || mode !== 'play') { T.who = null; e.classList.remove('on'); T.cd = 7 + Math.random() * 6; return; } e.style.left = clamp(x, 90, viewW - 90) + 'px'; e.style.top = Math.max(70, y) + 'px'; return; }
  if (T.cd > 0 || mode !== 'play') return; T.cd = 0.5; for (const o of Tr.walk) if (dist(o.x, o.z, P.x, P.z) < 3.4) { o.w = 2.6; o.tx = o.x; o.tz = o.z; o.ry = Math.atan2(P.x - o.x, P.z - o.z); o.p.do('aceno', '', 1.1); say(() => Tr.walk.includes(o) ? [o.x, o.z] : null, talkLine()); return; }
  if (!P.veh && Math.random() < 0.12) for (const k in Crew) { const c = Crew[k]; if (dist(c.x, c.z, P.x, P.z) < 3) { say(() => Crew[k] === c ? [c.x, c.z] : null, talkLine(true)); return; } }
}
function say(who, t) { const e = document.getElementById('say'); Talk.who = who; Talk.t = 2.8; e.textContent = t; e.classList.add('on'); Snd.play('fala'); }

// ---------- lembretes que só aparecem uma vez ----------
let tipT = 3; function stepTips(dt) { tipT -= dt; if (tipT > 0 || mode !== 'play') return; tipT = 1.5; achTick(); const s = S.seen; if (S.celNew) { S.celNew = 0; if (S.cel === 'tatu1' && S.mi !== 6) message('nando', 'Oi, sou o Nando e abri uma loja de celulares no vale! Esse seu Tijolinho é do tempo do seu avô. Passe na Loja, no seu celular: eu aceito o antigo na troca e também instalo internet.'); } else if (Festa.aviso()) { } else if (!s.noite && S.time > 19.6 && S.time < 23) { s.noite = 1; note({ app: 'clima', t: 'A noite chegou', x: 'Durma em casa para ir direto ao dia seguinte.', f: () => goPlace('casa') }); } else if (!s.cheio && stockN() >= barnCap() * 0.92) { s.cheio = 1; note({ app: 'mercado', t: 'Celeiro quase cheio', x: 'Venda uma parte no celeiro ou amplie na Loja.' }); } else if (!s.obra && S.mi >= 4 && P.x < 38) { s.obra = 1; note({ app: 'terras', t: 'Deixe a fazenda do seu jeito', x: 'Toque para mudar tudo de lugar e enfeitar.', f: () => Obra.abre() }); } else if (!s.dog && S.mi >= 3) { s.dog = 1; note({ app: 'mensagens', t: 'Dona Cida', x: 'O Caramelo adotou você. Faça um carinho nele!', f: () => { } }); } }
