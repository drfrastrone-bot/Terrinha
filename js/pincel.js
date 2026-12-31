'use strict';
// ============================================================
// pincel.js — os pincéis do terreno em Arrumar, Chão (3.54): pisos com cor, canteiros, lago, riacho e passarela
//   Obra.tool = { k: 'chao', id, pin, ... }. pin: 'lago', 'rio', 'pass' (passarela), 'f0' a 'f12' (canteiro), 'tagua' e 'tflor' (tirar). Sem pin é piso, ou capim quando id = 0
//     cod: a cor do piso (PISOC) · mg: a margem (MARG) · bo: a borda (BORDC)
//   Cada pincel só mexe no que é dele: piso não passa por cima da água, e tirar flor não tira piso
//   A água não entra em construção, cerca, rua nem caminho. Árvore e enfeite que estavam no lugar vão para o lado (Obra.afasta)
//   A água pintada fica marcada no chão. Cavar e encher é com js/lago.js
// ============================================================
const Pincel = {
  LV: { 7: 2, 8: 5, 9: 6, 10: 6, 12: 4, 13: 8, 14: 6, 15: 3 }, // de que nível em diante cada um aparece liberado
  RAIO: { lago: [0, 1.2, 1.85, 2.7], rio: [0, 0.85, 1.2, 1.65] }, TAM: { lago: ['', 'P', 'M', 'G'], rio: ['', 'P', 'M', 'G'] },
  ul: { mg: 0, bo: 1 }, // a última margem e a última borda escolhidas
  CORT: new Set([2, 3, 4, 6, 7, 8, 11, 12, 13, 14]), // pisos que têm cor
  lv: id => Pincel.LV[id] || 0, nada: id => S.lv < Pincel.lv(id) && !Sitio.CH.some(v => v === id), // o que já existe na fazenda não tranca
  nome(T) { return T.pin === 'lago' ? 'Lago' : T.pin === 'rio' ? 'Riacho' : T.pin === 'pass' ? 'Passarela' : T.pin === 'tagua' ? 'Tirar água' : T.pin === 'tflor' ? 'Tirar flores' : T.fl !== undefined ? FLORC[T.fl] : ''; },
  molhado: T => T.pin === 'lago' || T.pin === 'rio',
  // ---------- os pontinhos debaixo do pincel ----------
  casas(T, x, z) {
    const L = [], R = this.RAIO[T.pin], t = Obra.tam, bom = (i, j) => i >= 0 && j >= 0 && i < CW && j < FZ.h * 2 && !Livre.fora(i >> 1, j >> 1) && Terras.dono(i >> 1, j >> 1);
    if (R) { const r = R[t], u = (x - FZ.x0) * 2, w = (z - FZ.z0) * 2, q = r * 2; for (let j = Math.floor(w - q); j <= w + q; j++) for (let i = Math.floor(u - q); i <= u + q; i++) if (Math.hypot(i + 0.5 - u, j + 0.5 - w) <= q && bom(i, j)) L.push(j * CW + i); return L; }
    const i0 = Math.round(x - FZ.x0 - t / 2) * 2, j0 = Math.round(z - FZ.z0 - t / 2) * 2; for (let j = j0; j < j0 + t * 2; j++) for (let i = i0; i < i0 + t * 2; i++) if (bom(i, j)) L.push(j * CW + i); return L;
  },
  tile: o => (((o / CW) | 0) >> 1) * FZ.w + ((o % CW) >> 1),
  // por que a água não pode entrar aqui: '' quando pode. Enfeite e árvore entram na lista de quem vai para o lado
  barra(R, o) { const O = R.oc || (R.oc = Sitio.ocupa('agua', 1)), v = O[this.tile(o)]; if (v === 1) return 'Aqui já tem algo: a água não entra'; if (Piso.dono(...Piso.meioM(o))) return 'Aqui é caminho: a água não entra'; if (v > 1) (R.m || (R.m = new Set())).add(Sitio.DE[v - 2]); return ''; },
  beira(o) { const i = o % CW, j = (o / CW) | 0, { CH, CB } = Sitio; for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) { const x = i + a, y = j + b; if (x < 0 || y < 0 || x >= CW || y >= CHH) continue; const q = y * CW + x; if (CH[q] === 10 || (CH[q] === 9 && !(CB[q] & 2))) return true; } return false; },
  vizinha(o) { const i = o % CW, j = (o / CW) | 0; for (let r = 1; r < 9; r++) for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) { if (Math.max(Math.abs(a), Math.abs(b)) !== r) continue; const x = i + a, y = j + b; if (x >= 0 && y >= 0 && x < CW && y < CHH && Sitio.CH[y * CW + x] === 10) return Sitio.CB[y * CW + x]; } return this.ul.mg * 9; },
  // quanto vale um pontinho: debaixo da passarela continua tendo água
  vale: (c, cb) => Piso.p(c) + (c === 9 && !(cb & 2) ? CHAOS[10].p : 0),
  // ---------- o traço ----------
  // passa o pincel em um ponto. Devolve se mudou alguma coisa
  risca(R, T, x, z) {
    const { CH, CB, AG } = Sitio, C = this.casas(T, x, z), ag = this.molhado(T); let mud = false; if (!R.meu) R.meu = new Set(); if (T.pin === 'rio') mud = this.corre(R, x, z); if (T.pin === 'pass') mud = this.vira(R, x, z);
    const aviso = t => { if (!R.bat) { R.bat = 1; Obra.dica(t); } }; let pe = false; for (const o of C) {
      const a = CH[o], a2 = CB[o]; let b, cb = 0, livre = 0;
      if (ag) { if (a === 9) continue; if (a === 10) { if (T.pin === 'rio' && !R.meu.has(o) && !(a2 % 9)) continue; /* riacho que chega no lago não corta o lago */ } else { const no = this.barra(R, o); if (no) { aviso(no); continue; } } b = 10; cb = (T.pin === 'rio' ? R.dr | 0 : 0) + (T.mg | 0) * 9; if (!R.meu.has(o)) { R.meu.add(o); if (T.pin === 'rio') R.seg.push(o); } }
      else if (T.pin === 'tagua') { if (a === 10) b = 0; else if (a === 9) { b = a2 & 2 ? 0 : 10; if (b) cb = this.vizinha(o); } else continue; if (R.meu.has(o)) continue; R.meu.add(o); /* o primeiro toque tira a passarela; outro tira a água */ }
      else if (T.pin === 'tflor') { if (a !== 15) continue; b = 0; }
      else if (T.pin === 'pass') { if (o === C[0]) pe = C.some(q => CH[q] === 10 || CH[q] === 9 || this.beira(q)); if (a === 9) { R.meu.add(o); continue; } if (a === 10) cb = 0; else { if ((a && a !== 5) || Piso.dono(...Piso.meioM(o)) || (R.oc || (R.oc = Sitio.ocupa('agua', 1)))[this.tile(o)] === 1) continue; if (!pe) { aviso('A passarela atravessa a água: comece em uma margem'); continue; } cb = 2; } cb += R.or | 0; b = 9; livre = a === 10; R.meu.add(o); }
      else if (a === 9 || a === 10) { if (T.id) aviso('Aqui tem água: piso e flor não entram'); continue; }
      else if (T.fl !== undefined) { if (Florada.pes()[this.tile(o)]) { aviso('Aqui já tem algo: as flores vão ao lado'); continue; } if (Piso.dono(...Piso.meioM(o))) { aviso('Aqui é caminho: as flores vão ao lado'); continue; } b = 15; cb = T.fl + (T.bo | 0) * 13; }
      else { b = Piso.pincel(o, T.id); if (b < 0) { aviso('O piso do pátio muda inteiro: toque nele para escolher'); continue; } if (this.CORT.has(b)) cb = T.cod | 0; }
      if (a === b) { if (CB[o] !== cb) { CB[o] = cb; mud = true; } continue; } // outra cor, outra flor ou outra margem: não custa nada
      const c = (this.vale(b, cb) - this.vale(a, a2)) / 4; if (c > 0 && S.cash - R.v < c) { R.fim = 1; Obra.dica('Acabou o dinheiro'); Snd.play('erro'); break; } if (Obra.semM(R, livre ? 0 : a === 9 && b === 10 ? 9 : a, a === 9 && b === 10 ? 0 : b)) break;
      R.v += c; CH[o] = b; CB[o] = cb; if (!(a === 10 && b === 9) && !(a === 9 && b === 10)) AG[o] = 0; mud = true; if (b === 10 || b === 9) R.ag = 1;
    } if (mud) Terreno.on = true; return mud;
  },
  // para onde o riacho corre: a direção do dedo, de 45 em 45 graus, a cada passo andado
  corre(R, x, z) { if (!R.seg) { R.seg = []; R.q0 = [x, z]; } const dx = x - R.q0[0], dz = z - R.q0[1]; if (Math.hypot(dx, dz) < 0.7) return false; R.dr = 1 + ((Math.round(Math.atan2(dz, dx) / (Math.PI / 4)) + 8) % 8); for (const o of R.seg) if (Sitio.CH[o] === 10) Sitio.CB[o] = R.dr + ((Sitio.CB[o] / 9) | 0) * 9; const n = R.seg.length; R.seg = []; R.q0 = [x, z]; return n > 0; },
  // as tábuas ficam atravessadas no sentido de quem anda
  vira(R, x, z) { if (!R.p0) R.p0 = [x, z]; const a = Math.abs(x - R.p0[0]), b = Math.abs(z - R.p0[1]); if (Math.max(a, b) < 0.8) return false; const n = b > a ? 1 : 0; if (n === R.or) return false; R.or = n; for (const o of R.meu) if (Sitio.CH[o] === 9) Sitio.CB[o] = (Sitio.CB[o] & 2) + n; return true; },
  // terminou o traço: o que estava no lugar da água vai para o lado
  fim(R) { const { AG, CH, CB } = Sitio; for (let o = 0; o < CH.length; o++) if (AG[o] && !(CH[o] === 10 || (CH[o] === 9 && !(CB[o] & 2)))) AG[o] = 0; if (R.m && R.m.size) { const m = [...R.m].filter(e => { const f = Sitio.footD(e); return (f.so || [f]).some(q => { for (let j = q[1] * 2; j < q[3] * 2; j++) for (let i = q[0] * 2; i < q[2] * 2; i++) if (i >= 0 && j >= 0 && i < CW && j < CHH && Terreno.molhada(CH[j * CW + i])) return true; return false; }); }).map(e => Sitio.DE.indexOf(e)).filter(i => i >= 0); if (m.length) Obra.afasta(m); } if (R.ag && !S.seen.lgd && !Lago.jaTem()) { S.seen.lgd = 1; setTimeout(() => { if (mode === 'obra' && Colo.on) Obra.dica('Ao sair daqui, o desenho fica marcado no chão para você cavar'); }, 1500); } },
  // ---------- o que está pintado e a pessoa tocou: um lago, um canteiro ou um piso ----------
  // troca o detalhe ou o tipo de um trecho inteiro, com a conta de dinheiro e material
  troca(C, f) {
    const { CH, CB, AG } = Sitio, a = CH.slice(), b = CB.slice(), g = AG.slice(), N = Canto.foto(); for (const o of C) { const r = f(o, a[o], b[o]); if (!r) continue; CH[o] = r[0]; CB[o] = r[1]; if (!Terreno.molhada(r[0])) AG[o] = 0; } const q = Canto.dif(N, Canto.foto()), fa = Mate.falta(this.mais(q.m)), no = q.p > 0 && S.cash < q.p ? 'Falta dinheiro: ' + rs(q.p) : fa ? 'Falta material: ' + Mate.txt(fa) : ''; CH.set(a); CB.set(b); AG.set(g); if (no) { Obra.dica(no); Snd.play('erro'); buzz(30); return false; }
    Obra.marca(); for (const o of C) { const r = f(o, a[o], b[o]); if (!r) continue; CH[o] = r[0]; CB[o] = r[1]; if (!Terreno.molhada(r[0])) AG[o] = 0; } Canto.acerta(q); Terreno.on = true; Sitio.grava('ch'); Sitio.monta('c'); Obra.O0 = null; Obra.aviso = 0; Obra.saldo(); return true;
  },
  mais(m) { const g = {}; for (const k in m) if (m[k] > 0) g[k] = m[k]; return g; },
  barraT(s) { // a barrinha do trecho
    const v = s.v, ok = `<button class="ob-b" data-o="ptira" aria-label="Tirar o trecho">${svg('lixo')}</button><button class="ob-b ok" data-o="larga" aria-label="Pronto">${svg('ok')}</button>`, n = Math.max(1, Math.round(s.C.length / 4)), igual = f => { const a = f(Sitio.CB[s.o]); return s.C.every(o => Sitio.CH[o] !== v || f(Sitio.CB[o]) === a) ? a : -1; }, met = `<small>${fmt(n)} ${n === 1 ? 'metro' : 'metros'}</small>`, cx = (o, L, at, fig) => `<div class="obpi">${L.map((t, i) => `<button data-o="${o}" data-id="${i}" class="${i === at ? 'on' : ''}" aria-label="${t}">${fig(i)}<small>${t}</small></button>`).join('')}</div>`;
    if (v === 9) return `<div class="tx"><b>Passarela</b>${met}</div>${ok}`; if (v === 10) return `<div class="tx"><b>${igual(c => c % 9 ? 1 : 0) === 1 ? 'Riacho' : 'Lago'}</b>${met}</div>${cx('pmg', MARG, igual(c => (c / 9) | 0), i => this.fig(10, i))}${ok}`;
    if (v === 15) { const p = this.pf || 0; return `<div class="tx"><b>Canteiro</b>${met}</div><div class="obpt">${['Flor', 'Borda'].map((t, i) => `<button data-o="pfp" data-id="${i}" class="${i === p ? 'on' : ''}">${t}</button>`).join('')}</div>${p ? cx('pbo', BORDC, igual(c => (c / 13) | 0), i => this.fig(15, 0, i)) : `<div class="ocr ocf">${FLORC.map((t, i) => `<button data-o="pfl" data-id="${i}" class="${i === igual(c => c % 13) ? 'on' : ''}" aria-label="${t}">${this.fig(15, i)}</button>`).join('')}</div>`}${ok}`; }
    const p = this.pc && this.CORT.has(v), L = [...Terreno.PIN].filter(i => i === v || !this.nada(i)); return `<div class="tx"><b>${CHAOS[v].nm}</b>${met}</div>${this.CORT.has(v) ? `<div class="obpt">${['Tipo', 'Cor'].map((t, i) => `<button data-o="pcp" data-id="${i}" class="${i === (p ? 1 : 0) ? 'on' : ''}">${t}</button>`).join('')}</div>` : ''}${p ? this.cores('pcor', v, igual(c => c)) : `<div class="obpi obpr">${L.map(i => { const q = i === v ? null : Piso.custo(s, i); return `<button data-o="pt" data-id="${i}" class="${i === v ? 'on' : ''}" aria-label="${CHAOS[i].nm}">${this.fig(i)}<small class="${q && (q.f || q.p > S.cash) ? 'no' : ''}">${!q ? CHAOS[i].nm : q.f ? 'Falta material' : q.p > 0 ? rs(q.p) : q.p < 0 ? 'Volta ' + rs(-q.p) : 'Grátis'}</small></button>`; }).join('')}</div>`}${ok}`;
  },
  cores: (o, id, at) => `<div class="ocr">${PISOC.map((c, i) => `<button data-o="${o}" data-id="${i}" class="${i === at ? 'on' : ''}" style="background:${c ? '#' + c[1].toString(16).padStart(6, '0') : CHAOS[id].c}" aria-label="${c ? c[0] : 'Original'}"></button>`).join('')}</div>`,
  // com o pincel na mão: a cor, a margem ou a borda
  barraP(T) {
    const cx = (o, L, at, fig) => `<div class="obpi">${L.map((t, i) => `<button data-o="${o}" data-id="${i}" class="${i === at ? 'on' : ''}" aria-label="${t}">${fig(i)}<small>${t}</small></button>`).join('')}</div>`; if (this.molhado(T)) return cx('pmg', MARG, T.mg | 0, i => this.fig(10, i)); if (T.fl !== undefined) return cx('pbo', BORDC, T.bo | 0, i => this.fig(15, T.fl, i)); return !T.pin && this.CORT.has(T.id) ? this.cores('pcor', T.id, T.cod | 0) : '';
  },
  tams(T) { return `<div class="obtm">${[1, 2, 3].map(n => `<button data-o="tam" data-id="${n}" class="${Obra.tam === n ? 'on' : ''}" aria-label="${this.TAM[T.pin] ? ['Estreito', 'Médio', 'Largo'][n - 1] : n + ' por ' + n}">${this.TAM[T.pin] ? this.TAM[T.pin][n] : `${n}×${n}`}</button>`).join('')}</div>`; },
  dica(T) { const r = Pad.on && Pad.marca === 'rem' ? 'OK começa, as setas levam e OK termina' : ''; if (r) return r; const f = Stage.touch ? '. Dois dedos movem a tela' : ''; return T.pin === 'lago' ? 'Arraste para desenhar o lago' + f : T.pin === 'rio' ? 'A água corre para onde o dedo for' + f : T.pin === 'pass' ? 'Atravesse a água de uma margem à outra' : T.fl !== undefined ? 'Arraste para plantar o canteiro' + f : ''; },
  clica(k, id) {
    const s = Obra.sel, T = Obra.tool, t = s && s.t === 't' && s.k === 'chao', v = +id, pos = () => { Obra.sel = Piso.trecho('chao', s.o); Obra.mostra(); Obra.barra(); };
    if (k === 'pin') { const U = Obra.tool, q = id === 'lago' || id === 'rio' ? { id: 10, mg: this.ul.mg } : id === 'pass' ? { id: 9 } : id[0] === 'f' ? { id: 15, fl: +id.slice(1), bo: this.ul.bo } : { id: 0 }; Obra.sel = null; Obra.some(); Obra.O0 = null; if (U && U.pin === id) Obra.tool = null; else { Obra.tool = Object.assign({ k: 'chao', pin: id }, q); if (id === 'lago' && Obra.tam < 2) Obra.tam = 2; if (id === 'pass' && Obra.tam > 2) Obra.tam = 2; } Obra.painel(); Obra.barra(); Snd.play('ui'); return true; }
    if (k === 'pcp' || k === 'pfp') { this[k === 'pcp' ? 'pc' : 'pf'] = v; Obra.barra(); Snd.play('ui'); return true; }
    if (k === 'pcor') { if (t) { if (this.troca(s.C, (o, c) => [c, v])) { Obra.ulC['chao' + s.v] = v; pos(); } } else if (T) { T.cod = Obra.ulC['chao' + T.id] = v; Obra.barra(); } Snd.play('agua'); return true; }
    if (k === 'pmg') { this.ul.mg = v; if (t) { if (this.troca(s.C, (o, c, b) => c === 10 ? [10, b % 9 + v * 9] : null)) pos(); } else if (T) { T.mg = v; Obra.barra(); } Snd.play(v === 1 ? 'martelo' : 'terra'); return true; }
    if (k === 'pbo') { this.ul.bo = v; if (t) { if (this.troca(s.C, (o, c, b) => [15, b % 13 + v * 13])) pos(); } else if (T) { T.bo = v; Obra.barra(); } Snd.play('terra'); return true; }
    if (k === 'pfl') { if (t && this.troca(s.C, (o, c, b) => [15, v + ((b / 13) | 0) * 13])) pos(); Snd.play('planta'); return true; }
    if (k === 'ptira' && t && s.v > 8 && s.v !== 11 && s.v < 11 + 5) { if (this.troca(s.v === 10 ? s.C.concat(s.Q) : s.C, (o, c, b) => s.v === 9 && !(b & 2) ? [10, this.vizinha(o)] : s.v === 10 && c === 9 ? [9, b | 2] : [0, 0])) { Obra.limpaSel(); Snd.play('colhe'); buzz(14); } return true; }
    return false;
  },
  // ---------- figuras: os próprios desenhos do chão, em miniatura ----------
  _f: {}, _at: {}, N: 22,
  // a folha com todos os pisos em uma cor. Cada casa tem 24 pontos
  folha(cor) {
    if (this._at[cor]) return this._at[cor]; if (!Thumb.r) thumbInit(); if (!this.qd) { const m = new THREE.ShaderMaterial({ depthTest: false, uniforms: { uPal: { value: PISOC.map(c => new THREE.Color(c ? c[1] : 0xffffff)) }, uCor: { value: 0 }, uKf: { value: 1 } }, vertexShader: 'varying vec2 vQ; void main(){ vQ=(position.xy+.5)*256.; gl_Position=vec4(position.xy*2.,0.,1.); }', fragmentShader: `varying vec2 vQ; uniform float uCor; ${GPX} ${Terreno.GLN}
      void main(){ vec2 g=floor(vec2(vQ.x,256.-vQ.y)), k=floor(g/24.), G=g-k*24.; float n=k.y*10.+k.x, t=n+1.; G+=vec2(48.,60.); vec3 o; float r=h21(G);
        if(n>9.5&&n<19.5) t=n+1.; if(t<1.5){ o=vec3(${this.lin(0xdcae74)}); float w=vn(G*.05)*.6+vn(G*.19+4.)*.4; o*=w<.38?.955:w>.64?1.045:1.; if(r>.96) o*=.86; }
        else if(t<2.5){ o=tom(uCor,vec3(${this.lin(0xddd6c8)})); vec2 q=mod(G,vec2(12.,11.)); o*=.90; if(q.x<1.||q.y<1.) o*=.80; else if(q.y<2.) o*=1.06; }
        else if(t<3.5){ float ro=floor(G.y/4.); vec2 q=vec2(mod(G.x+mod(ro,2.)*4.,8.),mod(G.y,4.)), i=vec2(floor((G.x+mod(ro,2.)*4.)/8.),ro); vec3 b=tom(uCor,vec3(${this.lin(0xc4694a)})); o=b*(.84+.30*h21(i)); if(q.x<1.||q.y<1.) o=uCor<.5?vec3(${this.lin(0xa58a72)}):b*.55+vec3(.05); else if(q.y<2.) o*=1.10; }
        else if(t<4.5){ float ro=floor(G.y/5.); vec2 q=vec2(mod(G.x+ro*9.,20.),mod(G.y,5.)); o=tom(uCor,vec3(${this.lin(0xb9834a)}))*(.86+.24*h21(vec2(ro,3.))); if(q.y<1.) o*=.62; else if(q.x<1.) o*=.68; else if(q.y<2.) o*=1.10; }
        else if(t<5.5) o=GB; else if(t<8.5) o=pisoN(t,uCor,G,G,false,1.,0.); else if(t<9.5) o=tabP(G,1.);
        else if(t<10.5){ o=vec3(.115,.50,.68); vec2 s=seixo(G,vec2(9.,6.5),.8); if(s.x<.10) o=mix(o,o*1.30+vec3(.03,.07,.07),.9); else if(vn(G*vec2(.12,.4))>.70) o=vec3(.75,.94,.97); }
        else if(t<14.5) o=pisoN(t,uCor,G,G,false,1.,0.); else o=terraC(G,G,0.,1.,0.); gl_FragColor=vec4(o,1.);
        #include <colorspace_fragment>
      }` }); this.qd = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m); this.qd.frustumCulled = false; this.ce = new THREE.Scene(); this.ce.add(this.qd); }
    this.qd.material.uniforms.uCor.value = cor; Thumb.r.render(this.ce, Thumb.c); const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); if (Antigo.F.foto) lePontos(x, 256); else x.drawImage(Thumb.r.domElement, 0, 0); return this._at[cor] = c;
  },
  lin(h) { const c = new THREE.Color(h); return `${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)}`; },
  // t: o tipo. Água: a é a margem. Canteiro: a é a flor e b a borda. Piso: a é a cor
  img(t, a, b) {
    const k = t + ':' + (a | 0) + ':' + (b === undefined ? '' : b); if (this._f[k]) return this._f[k]; const N = this.N, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), F = this.folha(t === 10 || t === 15 || t === 9 ? 0 : a | 0), pega = (n, x, y, w, h, dx, dy) => g.drawImage(F, ((n - 1) % 10) * 24 + x, (((n - 1) / 10) | 0) * 24 + y, w, h, dx, dy, w, h); g.imageSmoothingEnabled = false; pega(5, 0, 0, N, N, 0, 0); const P = (x, y, w, h, q) => { g.fillStyle = q; g.fillRect(x, y, w, h); };
    if (t === 10 && a !== undefined) { const M = [['#5a3a24', '#7a4c2c'], ['#8f887a', '#bdb5a6'], ['#caa668', '#ecd6a2']][a | 0], r = 8.2; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const d = Math.hypot((x - 10.5) / 1.12, y - 10.5); if (d < r - 1.2) pega(10, x, y, 1, 1, x, y); else if (d < r + (a ? 1.6 : 0)) P(x, y, 1, 1, a === 1 && (x * 3 + y * 5) % 7 < 2 ? '#6d675c' : y > 12 ? M[1] : M[0]); } }
    else if (t === 15) { const B = b | 0; for (let y = 2; y < N - 1; y++) for (let x = 1; x < N - 1; x++) { const q = Math.min(x - 1, N - 2 - x, y - 2, N - 2 - y), ca = (x < 3 || x > N - 4) && (y < 4 || y > N - 4); if (ca) continue; if (q < 2 && B) P(x, y, 1, 1, B === 1 ? ((x + (y >> 1)) % 4 ? (x % 3 ? '#c2bbad' : '#a39c8e') : '#5f594f') : B === 2 ? ((x + y) % 4 ? '#c0583e' : '#73301f') : (x % 3 ? '#a87446' : '#6a4426')); else pega(15, x, y, 1, 1, x, y); } const n = Florada.N[a | 0], o = Spr.at[n[0]], o2 = Spr.at[n[1] || n[0]]; if (b === undefined || b === null) { g.drawImage(Spr.cv, o2.x0, o2.y0, Spr.cw, Spr.ch, -5, -13, Spr.cw, Spr.ch); g.drawImage(Spr.cv, o.x0, o.y0, Spr.cw, Spr.ch, 5, -13, Spr.cw, Spr.ch); g.drawImage(Spr.cv, o.x0, o.y0, Spr.cw, Spr.ch, 0, -7, Spr.cw, Spr.ch); } else g.drawImage(Spr.cv, o.x0, o.y0, Spr.cw, Spr.ch, 1, -9, Spr.cw, Spr.ch); }
    else pega(t, 0, 0, N, N, 0, 0); return this._f[k] = c.toDataURL();
  },
  fig(t, a, b) { return `<i class="fpi" style="background-image:url(${this.img(t, a, b)})"></i>`; },
  // ---------- os nichos de cada filtro da aba Chão ----------
  nichos(E, T, f) {
    const c = (o, id, im, nm, p, on, lk) => E.card(o, id, im, nm, lk ? 'Nível ' + lk : p ? rs(p) : 'Grátis', on, !!lk), tr = id => this.nada(id) ? this.lv(id) : 0, on = p => !!T && T.pin === p, ap = (p, nm, s) => E.card('pin', p, `<i class="ch0">${svg('lixo')}</i>`, nm, s, on(p));
    if (f === 'f') return [ap('tflor', 'Tirar flores', 'Volta tudo'), ...FLORC.map((nm, i) => c('pin', 'f' + i, this.fig(15, i), nm, CHAOS[15].p, on('f' + i), tr(15)))];
    if (f === 'a') return [ap('tagua', 'Tirar água', 'Volta tudo'), c('pin', 'lago', this.fig(10, 0), 'Lago', CHAOS[10].p, on('lago'), tr(10)), c('pin', 'rio', `<i class="fpi" style="background-image:url(${this.rio()})"></i>`, 'Riacho', CHAOS[10].p, on('rio'), tr(10)), c('pin', 'pass', this.fig(9), 'Passarela', CHAOS[9].p, on('pass'), tr(9)), ...E.deco(DECO.filter(d => ['lago', 'fonte', 'fontesab', 'fontecris'].includes(d.id) && !d.cx && paraTi(d)))];
    return [E.apaga('chao', 'Capim', 'Apagar', T && T.k === 'chao' && !T.id && !T.pin), ...[1, 2, 3, 4, 6, 11, 7, 12, 8, 14, 13].map(i => c('chao', i, this.fig(i, Obra.ulC['chao' + i] | 0), CHAOS[i].nm, CHAOS[i].p, !!T && T.k === 'chao' && T.id === i, tr(i)))];
  },
  rio() { if (this._f.rio) return this._f.rio; const N = this.N, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), F = this.folha(0); g.drawImage(F, 96, 0, N, N, 0, 0, N, N); for (let y = 0; y < N; y++) { const m = 11 + Math.sin(y * 0.36) * 4; for (let x = 0; x < N; x++) { const d = Math.abs(x - m); if (d < 4.4) g.drawImage(F, 216 + x, y, 1, 1, x, y, 1, 1); else if (d < 5.5) { g.fillStyle = '#6a4226'; g.fillRect(x, y, 1, 1); } if (d < 3.4 && (y * 3 + Math.round(x - m) * 5) % 11 < 2) { g.fillStyle = '#d8f4f8'; g.fillRect(x, y, 1, 1); } } } return this._f.rio = c.toDataURL(); },
};
// ---------- ligações com Arrumar ----------
{ const c = Piso.clica; Piso.clica = function (k, v) { return Pincel.clica(k, this._id !== undefined ? this._id : v) || c.call(this, k, v); }; const o = Obra.clica; Obra.clica = function (b) { Piso._id = b.dataset.id; try { return o.call(this, b); } finally { Piso._id = undefined; } }; }
{ const b = Piso.barra; Piso.barra = function (s) { return s.t === 't' && s.k === 'chao' ? Pincel.barraT(s) : b.call(this, s); }; }
Estante.L.chao = (E, T, f) => ['', Pincel.nichos(E, T, f)]; Estante.FI.chao = [['', 'Pisos'], ['f', 'Flores'], ['a', 'Água'], ['aba:vias', 'Ruas'], ['aba:vias:s', 'Placas']]; Estante.FI.vias = [['aba:chao', 'Pisos'], ['aba:chao:f', 'Flores'], ['aba:chao:a', 'Água'], ['', 'Ruas'], ['s', 'Placas']];
