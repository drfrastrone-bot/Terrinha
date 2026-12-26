'use strict';
// ============================================================
// lojas.js — o shopping do celular: cada loja com nome, cor e logotipo próprios, e a concessionária com as marcas de veículos.
// Tudo inventado para o vale.
// ============================================================
{
  const P = {
    heranca: ['....xxxx....', '..xxxxxxxx..', '.xxxxxxxxxx.', '.xxxxxxxxxx.', '..xxxxxxxx..', '.....xx.....', '.....xx.....', '....xxxx....', 'xxxxxxxxxxxx', '..xx.xx.xx..', '.xx..xx..xx.', 'xx...xx...xx'],
    vagalume: ['..x......x..', '...x....x...', '....xxxx....', '.xx.xxxx.xx.', 'xxxx.xx.xxxx', 'xxxx.xx.xxxx', '.xxx.xx.xxx.', '....xxxx....', '............', '....xxxx....', '....xxxx....', '.....xx.....'],
    grilo: ['..........xx', '.........x..', '..x.....x...', '..xx...xx...', '..xxx.xxxx..', '.xx.xxxxxxx.', 'xx..xxxxxx.x', 'x..xxxxxxx..', '..xxxxxx....', '.x.x..x.....', 'x..x..x.....', '...x...x....'],
    caju: ['......xx....', '.....xx.....', '...xxxxxx...', '..xx..xxxx..', '..x.xxxxxx..', '..xxxxxxxx..', '..xxxxxxxx..', '...xxxxxx...', '....xxxx....', '....xxxxxx..', '.......xxxx.', '.....xxxx...'],
    capivara: ['............', '.......xx.xx', '......xxxxx.', '..xxxxxxx.xx', '.xxxxxxxxxxx', 'xxxxxxxxxxxx', 'xxxxxxxxx...', 'xxxxxxxxx...', '.xxxxxxxx...', '.xx....xx...', '.xx....xx...', '............'],
    jacare: ['............', '..xx........', '.x.xx.......', '.xxxxxxxxxx.', 'xxxxxxxxxxxx', 'xxxx........', 'xxx.x.x.x.x.', 'xxx.........', 'xxxx.x.x.x..', 'xxxxxxxxxxxx', '.xxxxxxxxxx.', '............'],
    onca: ['xx........xx', 'xxx......xxx', 'xxxxxxxxxxxx', '.xxxxxxxxxx.', '.x..xxxx..x.', '.x..xxxx..x.', '.xxxxxxxxxx.', '.xxxx..xxxx.', '..xxxxxxxx..', '..x.xxxx.x..', '...xx..xx...', '....xxxx....'],
    vento: ['............', '......xxx...', '.....x...x..', '.........x..', 'xxxxxxxxx...', '............', 'xxxxxxxxxxx.', '...........x', '.xxxxxx...x.', '.......x.x..', '.....xx.....', '............'],
    touro: ['xx........xx', 'x..........x', 'xx........xx', '.xxx.xx.xxx.', '..xxxxxxxx..', 'xxxxxxxxxxxx', '.xx.xxxx.xx.', '...xxxxxx...', '...xxxxxx...', '....x..x....', '....xxxx....', '.....xx.....'],
    sabia: ['............', '...xxxx.....', '..xx.xxx....', 'xxxxxxxx....', '..xxxxxxx...', '..xxxxxxxxx.', '..xxxxxxxxxx', '...xxxxxxx..', '....xxxxx...', '.....x.x....', '.....x.x....', '....xx.xx...'],
    tucano: ['............', '......xxxx..', '.xxxx.x.xxx.', 'xxxxx.xxxxx.', 'xxxxx.xxxxx.', 'xx...xxxxxx.', 'x.....xxxxx.', '......xxxxx.', '......xxxxxx', '.......xx.xx', '.......xx..x', '......xxxx..'],
    gaviao: ['............', 'x..........x', 'xx........xx', 'xxx..xx..xxx', 'xxxxxxxxxxxx', '.xxxxxxxxxx.', '..xxxxxxxx..', '....xxxx....', '.....xx.....', '....xxxx....', '...xx..xx...', '............'],
    cabide: ['.....xx.....', '....x..x....', '.......x....', '......x.....', '.....xx.....', '....xxxx....', '..xx....xx..', '.x........x.', 'xx........xx', 'xxxxxxxxxxxx', '............', '............'],
    saco: ['....xxxx....', '.....xx.....', '....xxxx....', '...xxxxxx...', '..xxxxxxxx..', '.xxx.xx.xxx.', '.xx.x..x.xx.', 'xxx.xxxx.xxx', 'xxx.x..x.xxx', 'xxxxxxxxxxxx', '.xxxxxxxxxx.', '..xxxxxxxx..'],
    engren: ['.....xx.....', '..x.xxxx.x..', '.xxxxxxxxxx.', '..xxxxxxxx..', '.xxx....xxx.', 'xxx......xxx', 'xxx......xxx', '.xxx....xxx.', '..xxxxxxxx..', '.xxxxxxxxxx.', '..x.xxxx.x..', '.....xx.....'],
  };
  for (const k in P) IC['l_' + k] = icPx(P[k]);
}
// c: [fundo, letra]
const LOJA = {
  animais: { nm: 'Bicho Solto', tag: 'Do pintinho ao touro', cat: 'Animais', c: ['#2f8f5a', '#eaffd8'], ic: 'pata' },
  ferramentas: { nm: 'Bodegão', tag: 'Procurou, achou', cat: 'Ferramentas', c: ['#f8bf35', '#4f2710'], ic: 'l_saco' },
  fabricas: { nm: 'Engenhoca', tag: 'Colheita vira delícia', cat: 'Fábricas', c: ['#5a4fc4', '#fff3b8'], ic: 'l_engren' },
  obras: { nm: 'Mão na Massa', tag: 'Do alicerce ao telhado', cat: 'Construções', c: ['#d9601c', '#fff3d6'], ic: 'martelo' },
  irrigacao: { nm: 'Pinga-Pinga', tag: 'Água na hora certa', cat: 'Irrigação', c: ['#2f8fd8', '#eaf8ff'], ic: 'gota' },
  garagem: { nm: 'Jacaré', tag: 'Todas as marcas aqui', cat: 'Veículos', c: ['#23252f', '#f8bf35'], ic: 'l_jacare' },
  estilo: { nm: 'Xiquê', tag: 'Moda que chega na roça', cat: 'Roupas', c: ['#e8486f', '#fff0f4'], ic: 'l_cabide' },
  celular: { nm: 'Nando', tag: 'Internet e bom papo', cat: 'Celulares', c: ['#1f7fae', '#e6fbff'], ic: 'celular' },
};
const TITL = { garagem: 'Loja', estilo: 'Loja', celular: 'Loja' }, NOMEL = { garagem: 'Jacaré Multimarcas', celular: 'Loja do Nando' };
const MARCAV = {
  heranca: ['Raridades do vô', 'Só para quem tem raízes', '#6b2f1a', '#ffd98a'], vagalume: ['Vagalume', 'Pedale no seu ritmo', '#2f8f4e', '#f7ff9a'], grilo: ['Grilo', 'Pula qualquer buraco', '#7fae1e', '#fbffe6'], caju: ['Caju', 'O carro do Brasil inteiro', '#e5532f', '#fff0c8'], capivara: ['Capivara', 'Cabe a família e mais um', '#8a5a34', '#ffe9c8'], jacare: ['Jacaré', 'Força que não empaca', '#23252f', '#f8bf35'], onca: ['Onça', 'Nenhuma lama segura', '#e09a1c', '#2b1c10'], vento: ['Vento', 'Piscou, passou', '#c8283c', '#ffffff'],
  touro: ['Touro', 'Peso é com a gente', '#2a5fae', '#ffffff'], sabia: ['Sabiá', 'Trabalha cantando', '#c2601c', '#fff3d6'], tucano: ['Tucano', 'Não sobra um grão', '#1f2f4a', '#ffb03a'], gaviao: ['Gavião', 'O vale visto de cima', '#5b4bc4', '#f0ecff'],
};
const letraEsc = c => parseInt(c.slice(1, 3), 16) < 110 && parseInt(c.slice(3, 5), 16) < 110 ? ' semc' : ''; // letra escura não leva contorno
const faixaLoja = k => { const L = LOJA[k]; return `<div class="ljb${letraEsc(L.c[1])}" style="--a:${L.c[0]};--b:${L.c[1]}"><i>${svg(L.ic)}</i><div><b>${Phone.lug ? NOMEL[k] || L.nm : k === 'celular' ? NOMEL[k] : L.nm}</b><span>${L.tag}</span></div></div>`; };
const faixaMarca = m => { const q = MARCAV[m]; return `<div class="mrv${letraEsc(q[3])}" style="--a:${q[2]};--b:${q[3]}">${svg('l_' + m)}<b>${q[0]}</b><span>${q[1]}</span></div>`; };
// ---------- vitrine ----------
const azulejo = ([a, id, nm, im]) => { const L = LOJA[id]; return `<button data-a="${a}" data-id="${id}" style="--a:${L.c[0]};--b:${L.c[1]}"><i class="vic">${svg(L.ic)}</i><span class="vim">${im()}</span><b class="vpl">${L.nm}</b><small>${L.cat}</small></button>`; };
{ const lj = Phone.V.loja; Phone.V.loja = () => { const t = Phone.tab.loja, h = lj(); return t && LOJA[t] ? faixaLoja(t) + h : h; }; }
{ const c0 = Phone.V.celular; Phone.V.celular = () => { const h = c0(); if (Phone.lug) return h; const i = h.indexOf('</div>') + 6; return h.startsWith('<div class="tabs') ? h.slice(0, i) + faixaLoja('celular') + h.slice(i) : faixaLoja('celular') + h; }; }
{ const e0 = Phone.V.estilo; Phone.V.estilo = () => faixaLoja('estilo') + e0().replace('Abrir a loja online', 'Ver o catálogo').replace('Escolha e a Guará entrega em uma caixa. Para vestir na hora, vá à Boutique Flor, na cidade.', 'A Guará entrega em uma caixa. Para vestir na hora, vá à Boutique Flor, na cidade.').replace('Vitrine de hoje', 'Achados de hoje'); }
// ---------- concessionária ----------
const TIPOV = [['', 'Tudo'], ['duas', 'Leves'], ['carro', 'Carros'], ['carga', 'Carga'], ['maq', 'Máquinas']];
const veloz = v => v.sp > 12 ? 'voa baixo' : v.sp > 9 ? 'rápido' : v.sp > 6 ? 'ligeiro' : 'devagar';
Phone.V.garagem = () => {
  const A = Phone.arg, tem = VEHS.some(v => S.veh[v.id]), t = A.loja ? 'comprar' : Phone.tab.garagem || (Phone.lug && tem ? 'meus' : 'comprar'); let h = '';
  if (!A.loja) h = Phone.tabs('garagem', [['comprar', 'Comprar', 'sacola'], ['meus', 'Meus', 'volante'], ...(Comb.tem() ? [['comb', 'Tanque', 'bomba']] : [])], t); if (t === 'comb' && Comb.tem()) return h + Comb.tela();
  if (t === 'meus') {
    const L = VEHS.filter(v => S.veh[v.id]).sort((a, b) => b.p - a.p); if (!L.length) return h + `<div class="empty">${svg('volante')}<b>Garagem vazia</b><span>Que tal começar por uma bicicleta?</span></div>`;
    return h + `<button class="wide estc0" data-a="estaciona">${svg('casa')}Guardar tudo na garagem</button>` + L.map(v => {
      const o = S.veh[v.id], gp = v.id === 'trator' ? has('gpsT') : v.id === 'colheitadeira' ? has('gpsC') : 0, x = A.vx === v.id, des = S.autoOff && S.autoOff[v.id]; return `<div class="card vc2 mine">${faixaMarca(v.m)}<div class="vl"><div class="vf">${img('v:' + v.id + ':' + o.pc)}</div><div class="tx"><b>${v.nm}</b><span>${v.cap ? `Leva ${fmt(v.cap)} · ` : ''}${veloz(v)}</span></div></div>${gp ? `<div class="ln"><span class="act">Piloto automático</span><button class="sw ${des ? '' : 'on'}" data-a="auto" data-id="${v.id}" role="switch" aria-checked="${!des}" aria-label="Piloto automático"><i></i></button></div>` : ''}<div class="ln dois2"><button class="pr" data-a="call" data-id="${v.id}">Chamar aqui</button><button class="pr alt" data-a="mais1" data-id="${v.id}">${x ? 'Fechar' : 'Pintar'}</button></div>${x ? `<div class="pal">${PAINTS.map((c, i) => `<button data-a="paint" data-id="${v.id}" data-n="${i}" class="${o.pc === i ? 'on' : ''}" style="background:#${c.toString(16).padStart(6, '0')}" aria-label="Cor ${i + 1}"></button>`).join('')}</div>` : ''}${Comb.usa(v.id) ? `<button class="ln vgz" data-a="tab" data-id="comb">${svg('bomba')}${Comb.medidor(Comb.g(v.id))}<span>${fmt(Comb.g(v.id) * TANQ[v.id][0])} de ${TANQ[v.id][0]} L</span></button>` : ''}<small class="mnt">${manuVeh(v.id) ? `Manutenção: ${rs(manuVeh(v.id))} por dia` : 'Sem manutenção'}</small></div>`; }).join('');
  }
  const f = A.tp || '', L = VEHS.filter(v => !S.veh[v.id] && paraTi(v) && (!f || v.tp === f)).sort((a, b) => (S.lv < a.lv) - (S.lv < b.lv) || a.lv - b.lv || a.p - b.p), n = VEHS.filter(v => !S.veh[v.id] && paraTi(v)).length;
  return h + (A.loja ? '' : faixaLoja('garagem')) + (n ? `<div class="chips tpv">${TIPOV.map(([k, q]) => `<button data-a="tp" data-id="${k}" class="${f === k ? 'on' : ''}">${q}</button>`).join('')}</div>` : '') + (L.length ? L.map(v => `<div class="card vc2">${faixaMarca(v.m)}<div class="vl"><div class="vf">${img('v:' + v.id + ':' + v.pc)}</div><div class="tx"><b>${v.nm}</b><span>${v.cap ? `Leva ${fmt(v.cap)} · ` : ''}${veloz(v)}</span></div></div><p class="vd2">${v.ds}</p><div class="ln"><small class="mnt">${manuVeh(v.id) ? `Manutenção<br>${rs(manuVeh(v.id))} por dia` : 'Sem manutenção'}</small>${Phone.buyBtn('veh', v.id)}</div></div>`).join('') : `<div class="empty">${svg('ok')}<b>${n ? 'Você já tem todos deste tipo' : 'Você tem a coleção inteira!'}</b></div>`) + `<p class="tip">${A.loja ? 'Aqui na loja você escolhe e já sai dirigindo.' : 'A Guará entrega na sua porteira. Na loja da cidade, você sai dirigindo.'}</p>` + (Raiz.quantas() && !temRaiz() && !Visita.on && !Duo.socio() && !Duo.emDuo() ? `<button class="row rzl rzg0" data-a="novo">${img('v:ticotico:' + VEH_BY.ticotico.pc)}<div class="tx"><b>Dois modelos raros</b><span>Só para quem recomeça com raízes. Toque para ver.</span></div>${svg('seta')}</button>` : '');
};
