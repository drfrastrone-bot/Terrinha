'use strict';
// ============================================================
// travessia.js — a tela de carregamento (3.37 na mata, 3.38 nos outros lugares grandes), pedida pelo dono: a paisagem, o nome e uma curiosidade
//   Enquanto ela aparece, uma etapa do preparo é feita por quadro. Nada pesado sobra para o meio do passeio
//   Alguém atravessa a paisagem de um lado ao outro: é a barra de carregamento. Na mata, um bicho; nos outros lugares, a própria pessoa
//   A dose (o dono pediu a mesma de Dave the Diver, só que mais curta): só na troca de lugar grande, que é entrar na mata e na lavra, voltar delas para a
//   fazenda, entrar no museu e no Tempero. Casa, loja, ala do museu, galeria da lavra e janela nunca têm tela. Perto de 2 segundos na primeira vez, 1 nas outras
// ============================================================
const Travessia = {
  on: null, ANDA: ['lebre', 'cutia', 'pato', 'veado', 'paca'],
  DICA: ['No capim alto, quase nenhum bicho vê você.', 'Quem corre assusta. Devagar se chega perto.', 'Mira dourada em bicho distraído vale o triplo.', 'Bicho grande cansa antes de cair. É a hora do laço.', 'A corda ficou vermelha? Solte e espere acalmar.', 'Bicho bravo raspa o chão antes de correr. Saia da frente.', 'No pouso dos tropeiros sempre ficou alguma coisa para ajudar.', 'O preá se esconde na moita. Espere parado, que ele sai.', 'Embrulho esquecido no chão? O teiú leva.', 'O ouriço cansa de segurar os espinhos em pé. Aí é a hora.', 'O irerê levanta em bando e volta por cima de você.', 'Pegadas acesas no chão? Vem boiada. Fique na faixa sem pegadas.'],
  // tr: trecho, de 1 a 5 · f: o que fazer quando tudo estiver pronto
  vai(tr, f) {
    if (this.on) return; Mata.sorteiaG(tr); const n = tr - 1, T = MATAT[n], bi = this.ANDA[n], L = BICHOC.filter(b => b.f[0] <= tr && b.f[1] >= tr), pr = Mata.precisa ? Mata.precisa(tr) : [], F = [...(Fera.G[bi] ? [] : [() => Fera.pega(bi)]), ...Selva.passos(n)]; for (const id of [...L.map(b => b.id), ...(Mata.gu ? [Mata.gu.k] : []), ...pr].filter((q, i, A) => q !== bi && A.indexOf(q) === i)) F.push(...Fera.passos(id));
    const v = L.filter(b => S.mata && S.mata.b && S.mata.b[b.id]), c = v.length && Math.random() < 0.6 ? v[(Math.random() * v.length) | 0] : null;
    this.poe({ n, bi, F, f, k0: 'mata' + tr, nm: T.nm, ds: T.ds, dica: c ? `<img alt="" src="${Fera.icone(c.id)}"><span><b>${c.nm}</b>${c.ds}</span>` : this.dic('espingarda', this.DICA) });
  },
  dic: (i, L) => `<i>${svg(i)}</i><span>${L[(Math.random() * L.length) | 0]}</span>`,
  // ---------- os outros lugares grandes ----------
  // id: a paisagem (Paisa, em js/paisagens.js) · f: a troca de lugar · g: o que vem depois, já com a tela aberta
  LUG: {
    fazenda: { y: 160, nm: () => S.farm || 'De volta para casa', ds: () => ['Bom te ver de volta.', 'O sol já está baixando.', 'As janelas já estão acesas.'][Paisa.fase(S.time)], ic: 'casa', D: ['O que você trouxe já está guardado.', 'Os vizinhos passam em casa na hora do almoço ou no fim da tarde.', 'Canteiro regado cresce mais depressa.', 'O dia só anda enquanto você joga.'] },
    lavra: { y: 164, nm: () => 'Lavra do Cafundó', ds: () => `Galeria ${Lavra.g}, a ${Lavra.fundo(Lavra.g)} metros`, ic: 'picareta', pre: /^lv_/, D: ['Quanto mais fundo, mais ferro e carvão em cada pedra.', 'Pedra que brilha guarda uma pedra bonita.', 'Com a picareta de ferro, a pedra quebra em menos batidas.', 'Galeria aberta fica aberta para sempre.'] },
    museu: { y: 168, nm: () => 'Museu do Vale', ds: () => Balcao.quem() === 'helena' ? 'A Helena está no balcão.' : 'O Seu Sereno está de plantão.', ic: 'museu', pre: /^mu_/, D: ['Peixe, bichinho, achado, pedra e fóssil: tudo se doa no balcão.', 'De noite, quem recebe as doações é o Seu Sereno.', 'Nas alas há bancos para sentar e olhar com calma.'] },
    tempero: { y: 162, nm: () => 'Tempero da Serra', ds: () => Tempero.noite() ? 'As panelas já estão no fogo.' : 'A Dona Zefa está na cozinha.', ic: 'cloche', pre: /^tp_/, D: ['O cardápio da noite leva até três pratos.', 'Ingrediente da mata deixa o prato mais valioso.', 'As reservas esperam por você. Ninguém fica bravo.'] },
  },
  // vale a pena mostrar a tela? Só do lado de fora para dentro de um lugar grande, e da mata e da lavra para a fazenda
  cabe(de, para) { return !this.on && !Avo.on && !Cap.on ? para ? !de && this.LUG[para] ? para : '' : de === 'mata' || de === 'lavra' ? 'fazenda' : '' : ''; },
  leva(id, f, g) {
    const L = this.LUG[id], h = S.time, F = [...Paisa.passos(id, h), ...this.gente(id === 'lavra')]; if (L.pre) for (const n in MODELS) if (L.pre.test(n) && !_geo[n]) F.push(() => geo(n));
    let c = ''; if (id === 'museu') { const M = Museu.itens().map(q => q[0]).filter(k => Museu.tem(k) && fatoDe(k)); if (M.length && Math.random() < 0.7) { const k = pick(M); c = `${Museu.foto(k)}<span><b>${Museu.nome(k)}</b>${fatoDe(k)}</span>`; } }
    this.poe({ L, F, f, g, k0: id, pk: Paisa.chave(id, h), fa: id === 'fazenda' ? Paisa.fase(h) : id === 'lavra' ? 3 : 0, nm: L.nm(), ds: L.ds(), dica: c || this.dic(L.ic, L.D), cao: id === 'fazenda' && Dog.ha() });
  },
  // ---------- a tela ----------
  V: {}, // lugares que já apareceram desde que o jogo abriu: da segunda vez em diante a tela é mais curta
  poe(q) {
    mode = 'fade'; stopAll(); let e = $('mtc'); if (!e) { e = document.createElement('div'); e.id = 'mtc'; e.innerHTML = '<canvas></canvas><div class="mtcn"><h2></h2><p></p></div><div class="mtcd"></div>'; $('stage').appendChild(e); }
    e.querySelector('h2').textContent = q.nm; e.querySelector('p').textContent = q.ds; e.querySelector('.mtcd').innerHTML = q.dica; const o = this.on = Object.assign(q, { e, i: 0, N: q.F.length + 3, k: 0, x: 0, t: performance.now(), dur: this.V[q.k0] ? 0.8 : 1.7 }); this.V[q.k0] = 1; e.classList.remove('vai'); e.hidden = false; void e.offsetWidth; e.classList.add('on'); Snd.play('passo'); requestAnimationFrame(() => this.roda());
  },
  roda() {
    const o = this.on; if (!o) return; const t0 = performance.now(); if (o.i < o.F.length) { do { try { o.F[o.i](); } catch (e) { console.warn('travessia', e); } o.i++; } while (o.i < o.F.length && performance.now() - t0 < 9); } else if (o.i === o.F.length) { o.i++; if (this.on !== o) return; mode = 'play'; o.f(); mode = 'fade'; } else if (o.i < o.N) o.i++; else o.v = (o.v || 0) + 1;
    const dt = Math.min(0.1, (t0 - (o.u || t0)) / 1000), al = o.i / o.N; o.u = t0; o.k = Math.min(al, o.k + dt / o.dur); this.pinta(o, dt); if (o.i >= o.N && o.k >= 0.999) { this.fim(o); return; } requestAnimationFrame(() => this.roda());
  },
  // o que abre sozinho na chegada (recado, janela) espera a tela de carregamento sair da frente
  depois(f, ms) { const o = this.on; if (o) (o.D = o.D || []).push([f, ms]); else setTimeout(f, ms); },
  // a tela já cobre tudo: atrás dela só se desenha o lugar novo, por alguns quadros, para a placa de vídeo receber tudo antes de ele aparecer
  tapa() { const o = this.on; return !!o && (o.i < o.F.length ? performance.now() - o.t > 300 : o.v > 3); },
  fim(o) { this.on = null; mode = 'play'; Ctx = { k: '' }; stepCam(0, true); $('fade').classList.remove('on'); o.e.classList.add('vai'); o.e.classList.remove('on'); setTimeout(() => { if (!this.on) { o.e.hidden = true; const c = o.e.querySelector('canvas'); c.width = c.height = 1; } }, 520); if (o.g) setTimeout(o.g, 30); for (const [f, ms] of o.D || []) setTimeout(f, ms); },
  // ---------- a paisagem, ponto por ponto: as mesmas camadas pintadas do trecho, andando devagar ----------
  folha(d, W, H) { const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(d.buffer), W, H), 0, 0); return c; },
  // quem atravessa: a pessoa de lado, com a roupa de agora, em oito poses de passo. Na lavra, de capacete, dentro do vagão
  gente(mina) {
    const ck = JSON.stringify([S.look, S.wear, mina, !mina && Dog.ha()]), G = this.G; if (G && G.ck === ck) return []; const o = { ck, P: [], C: [] }, N = 64; let p = null, g = null, d = null;
    const foto = (obj, y, dist) => { const T = Thumb; T.c.position.set(0, y + dist * 0.06, dist); T.c.lookAt(0, y, 0); T.c.near = 1; T.c.far = 30; T.c.fov = 20; T.c.updateProjectionMatrix(); T.s.add(obj); const n = U.night.value, e = U.est.value.clone(); U.night.value = 0; U.est.value.set(0, 0, 0, 0); T.r.render(T.s, T.c); U.night.value = n; U.est.value.copy(e); T.s.remove(obj); return pixelate(T.r.domElement, N, [0, 0, THN]); };
    const F = [() => { if (!Thumb.r) thumbInit(); p = new Person(S.look, mina ? Object.assign({}, S.wear, { hat: 'mineiro' }) : S.wear); g = new THREE.Group(); g.add(p.g); p.g.rotation.y = mina ? 0.9 : 1.25; if (mina) { p.g.position.y = 0.3; const v = mesh(geo('lv_vagao'), MAT.std); v.scale.setScalar(1.25); v.rotation.y = 0.16; v.position.z = 0.2; g.add(v); } p.vivo = 1; for (let i = 0; i < 12; i++) p.anim(0.05, mina ? 0 : 0.95); }];
    for (let i = 0; i < (mina ? 2 : 8); i++) F.push(() => { p.anim(TAU / 8 / 12.55, mina ? 0 : 0.95); if (mina) p.g.position.y = 0.3 + i * 0.05; o.P.push(foto(g, 1.13, 7.1)); });
    if (!mina && Dog.ha()) for (const f of [1, 0, 2, 0]) F.push(() => { d = new THREE.Group(); const m = mesh(poseGeo('caramelo', f), MAT.std), r = mesh(geo('rabo'), MAT.std); r.position.set(0, 0.42, -0.3); r.rotation.y = (o.C.length - 1.5) * 0.4; m.add(r); m.rotation.y = 1.35; m.scale.setScalar(1.15); m.position.y = f ? 0.05 : 0; d.add(m); o.C.push(foto(d, 1.13, 7.1)); });
    F.push(() => { this.G = o; }); return F;
  },
  // de noite, no fim da tarde e na lavra, a figura pega a cor do lugar: uma cópia por luz
  LUZ: ['', '#ffd8c4', '#7284c4', '#ffd8a8'],
  figura(x, c, fa, X, Y) {
    if (!c) return; if (fa) { const L = c._l || (c._l = {}); if (!L[fa]) { const n = L[fa] = document.createElement('canvas'), q = n.getContext('2d'); n.width = c.width; n.height = c.height; q.drawImage(c, 0, 0); q.globalCompositeOperation = 'multiply'; q.fillStyle = this.LUZ[fa]; q.fillRect(0, 0, n.width, n.height); q.globalCompositeOperation = 'destination-in'; q.drawImage(c, 0, 0); } c = L[fa]; } x.drawImage(c, X, Y);
  },
  pintaP(o, dt) {
    const c = o.e.querySelector('canvas'), H = 220, W = Math.max(300, Math.round(H * viewW / viewH)), x = c.getContext('2d'); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } o.x += dt * 34; x.imageSmoothingEnabled = false; const p = Paisa.acha(o.pk); if (!p) { c.style.opacity = 0; return; } if (!o.ap) { o.ap = 1; c.style.opacity = 1; }
    for (const l of p.L) { const a = Math.round(o.x * l.v) % 640; for (let i = -a; i < W; i += 640) x.drawImage(l.c, i, 0); }
    const G = this.G, y = o.L.y, t = performance.now(); if (G && G.P.length) { const bx = Math.round(-64 + o.k * (W + 40)), mina = o.k0 === 'lavra', q = mina ? G.P[(t / 130 | 0) % 2] : G.P[(t / 66 | 0) % 8]; x.fillStyle = 'rgba(8,14,24,.3)'; for (const [u, w] of o.cao && G.C.length ? [[0, 13], [-40, 11]] : [[0, mina ? 18 : 13]]) { x.beginPath(); x.ellipse(bx + 32 + u, y - 1, w, 3, 0, 0, 7); x.fill(); } if (o.cao && G.C.length) this.figura(x, G.C[(t / 95 | 0) % 4], o.fa, bx - 40, y - 60); this.figura(x, q, o.fa, bx, y - 60); }
    x.fillStyle = 'rgba(8,10,20,.62)'; x.fillRect(0, H - 48, W, 48);
  },
  pinta(o, dt) {
    if (o.L) { this.pintaP(o, dt); return; }
    // a mata: o fundo pintado do trecho, as plantas de verdade em quatro faixas, a luz da hora, e o bicho que atravessa
    const s = Selva.acha(o.n) || (Selva.pronto && Selva.pronto.n === o.n ? Selva.pronto : null), c = o.e.querySelector('canvas'), H = 300, W = Math.max(400, Math.round(H * viewW / viewH)), x = c.getContext('2d'), X = h => '#' + h.toString(16).padStart(6, '0'), t = performance.now(), fa = Paisa.fase(S.time), n = o.n; if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } o.x += dt * 40; x.imageSmoothingEnabled = false;
    x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.fillStyle = X(Selva.CEU[n].ce[1]); x.fillRect(0, 0, W, H); const faixa = (q, v, y) => { const a = Math.round(o.x * v) % 768; for (let i = -a; i < W; i += 768) x.drawImage(q, i, y); };
    if (s && s.d0 && !o.c0) { o.c0 = this.folha(s.d0, 768, Selva.HF); o.c1 = this.folha(s.d1, 768, Selva.HF); } if (o.c0) { faixa(o.c0, 0.14, 196 - Selva.HF); faixa(o.c1, 0.34, 196 - Selva.HF); }
    const fx = s && s.fxOk && s.fx; if (!fx) { const T = MATAT[n]; x.fillStyle = X(T.c[0]); x.fillRect(0, 188, W, H); x.fillStyle = X(T.t[0]); x.fillRect(0, 203, W, 21); } else { o.al = Math.min(1, (o.al || 0) + dt * 5); x.globalAlpha = o.al; faixa(fx[0], 0.6, 0); this.feixes(x, W, n, fa, t); x.globalAlpha = o.al; faixa(fx[1], 0.84, 0); faixa(fx[2], 1, 0); x.globalAlpha = 1; }
    const f = Fera.G[o.bi]; if (f) { if (!o.b) o.b = this.folha(f.d, f.W, f.H); const q = Fera.passo(t / 420), bx = Math.round(-f.w + o.k * (W + f.w * 0.4)); x.fillStyle = 'rgba(8,16,20,.34)'; x.beginPath(); x.ellipse(bx + f.w / 2, 217, f.w * 0.32, 3, 0, 0, 7); x.fill(); x.drawImage(o.b, (q % 5) * (f.w + 2), (q / 5 | 0) * (f.h + 2), f.w, f.h, bx, 219 - f.h, f.w, f.h); }
    if (fa) { x.globalCompositeOperation = 'multiply'; x.fillStyle = fa === 1 ? '#ffd0b4' : '#7088cc'; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'source-over'; } if (fa === 2) for (let i = 0; i < 9; i++) { const u = t / 1000 + i * 7.3, b = Math.sin(u * 2.1) * 0.5 + 0.5; if (b < 0.35) continue; const px = Math.round(((i * 97 - o.x * 0.8 + Math.sin(u * 0.7) * 14) % W + W) % W), py = Math.round(150 + i * 13 % 52 + Math.cos(u) * 7); x.fillStyle = 'rgba(220,255,140,' + (b * 0.22).toFixed(2) + ')'; x.fillRect(px - 2, py - 2, 5, 5); x.fillStyle = '#f0ffb0'; x.fillRect(px, py, 1, 1); }
    if (fx) { x.globalAlpha = o.al; faixa(fx[3], 1.7, 0); x.globalAlpha = 1; } x.fillStyle = 'rgba(6,14,20,.66)'; x.fillRect(0, H - 72, W, 72);
  },
  // a luz que entra pelas copas: inclinada, em degraus, balançando de leve
  feixes(x, W, n, fa, t) {
    if (S.rain && n !== 0 && fa === 2) return; const k = [0.05, 0.1, 0.08, 0.06, 0.1][n] * (S.rain ? 0.5 : 1); x.globalCompositeOperation = 'lighter'; x.fillStyle = fa === 2 ? '#a8c8ff' : fa === 1 ? '#ffb878' : '#fff0b8'; for (let i = 0; i < 6; i++) { const a = (i + 0.4) / 6 * (W + 160) - 20, w = 14 + i * 17 % 26; for (const [e, q] of [[0, 1], [5, 0.8]]) { x.globalAlpha = k * q * (0.75 + 0.25 * Math.sin(t / 900 + i * 1.7)); x.beginPath(); x.moveTo(a + e, 0); x.lineTo(a + w - e, 0); x.lineTo(a + w * 1.7 - e - 104, 206); x.lineTo(a - 104 + e, 206); x.fill(); } } x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
  },
};
