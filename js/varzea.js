'use strict';
// ============================================================
// varzea.js — a roça alagada e o arroz vermelho (3.55)
//   Depois do capítulo 5 da Jacira, uma roça vazia que tenha água cavada a até três passos pode ser alagada: a pessoa abre um canal com a pá, a terra do canal vira a mureta em volta,
//   ela prega a comporta e a água entra andando. Ali só nasce arroz (CROPS com ag: 1), e ele não precisa de regador
//   Quem pergunta: Varzea.on(p) (esta roça está alagada) e Varzea.tem() (há alguma). Planta nova que vive na água leva ag: 1 e entra em Varzea.on
//   Sem arroz plantado, a comporta fecha e a roça volta a ser como era, com o material de volta. Se a água sumir de perto, o arroz que está lá termina de crescer antes
// S.vrz = { roça: 1 } · Varzea.L: o desenho de cada uma · Varzea.ob: o canal que está sendo aberto · Varzea.ch: a água entrando
// ============================================================
model('vz_comporta', g => { for (const s of [-1, 1]) { g.b(0.13, 0.86, 0.15, s * 0.36, 0, 0, [PAL.woodD, PAL.wood], { r: 0 }); g.b(0.19, 0.06, 0.21, s * 0.36, 0.86, 0, PAL.woodL, { r: 0 }); } g.b(0.6, 0.09, 0.12, 0, 0.7, 0, [PAL.wood, PAL.woodL], { r: 0 }); g.b(0.6, 0.06, 0.12, 0, 0, 0, PAL.woodD, { r: 0 }); });
model('vz_tampa', g => { for (let i = 0; i < 3; i++) g.b(0.56, 0.12, 0.06, 0, i * 0.125, 0, i % 2 ? [0x9a6a3c, 0xb8834e] : [0x8a5c32, 0xa87444], { r: 0 }); g.b(0.07, 0.5, 0.05, 0, 0.2, 0, PAL.woodL, { r: 0 }); g.b(0.24, 0.06, 0.06, 0, 0.66, 0, PAL.woodL, { r: 0 }); });
model('vz_estaca', g => { g.b(0.1, 0.62, 0.1, 0, 0, 0, [PAL.woodD, PAL.wood], { r: 0 }); g.b(0.16, 0.1, 0.16, 0, 0.42, 0, 0x3f9be0, { r: 0 }); g.b(0.2, 0.1, 0.03, 0.14, 0.36, 0.07, 0x7cc4e8, { r: 0, rz: -0.5 }); });
const Varzea = {
  L: [], ob: null, ch: null, quer: -1, k: '', t: 0, cm: null, T: null, CUSTO: { tabua: 4, prego: 8 }, ALC: 3.1,
  sabe: () => !!(S && S.vz && S.vz.jacira && S.vz.jacira.h >= 5), on: p => !!(S && S.vrz && S.vrz[p]), tem() { if (S && S.vrz) for (const p in S.vrz) if (S.plots[p]) return true; return false; },
  vazia(p) { for (let i = p * 48; i < p * 48 + 48; i++) if (crop[i] >= 0) return false; return true; },
  // o melhor lugar para o canal: reto, do lado da roça até a água cheia mais perto. Devolve { a: na beira da roça, b: na água, d, ry } ou nada
  liga(p) {
    const t = performance.now(), C = this.cc || (this.cc = {}); if (C.S !== S) for (const k in C) delete C[k]; C.S = S; if (C[p] && C[p][0] > t) return C[p][1]; let r = null;
    if (S.plots[p] && Terreno.on) {
      const o = plotPos(p), w = plotW(p), h = plotH(p), A = this.ALC, Q = [], j0 = Math.max(0, Math.floor((o.z - A - FZ.z0) * 2)), j1 = Math.min(CHH - 1, Math.floor((o.z + h + A - FZ.z0) * 2)), i0 = Math.max(0, Math.floor((o.x - A - FZ.x0) * 2)), i1 = Math.min(CW - 1, Math.floor((o.x + w + A - FZ.x0) * 2));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const c = j * CW + i; if (Sitio.CH[c] !== 10 || Sitio.AG[c] !== 2) continue; const x = FZ.x0 + (i + 0.5) / 2, z = FZ.z0 + (j + 0.5) / 2, dx = x < o.x ? -1 : x > o.x + w ? 1 : 0, dz = z < o.z ? -1 : z > o.z + h ? 1 : 0; if (!dx === !dz) continue; if (dx ? z < o.z + 0.8 || z > o.z + h - 0.8 : x < o.x + 0.8 || x > o.x + w - 0.8) continue; const ax = dx < 0 ? o.x : dx > 0 ? o.x + w : x, az = dz < 0 ? o.z : dz > 0 ? o.z + h : z, d = Math.abs(x - ax) + Math.abs(z - az); Q.push([d + Math.abs(dx ? z - o.z - h / 2 : x - o.x - w / 2) * 0.05, ax, az, x, z, d, dx, dz]); }
      Q.sort((a, b) => a[0] - b[0]); for (const [, ax, az, x, z, d, dx, dz] of Q.slice(0, 60)) { let ok = 1; for (let s = 0.35; s < d - 0.3 && ok; s += 0.3) { const X = ax + dx * s, Z = az + dz * s; if (tileAt(X, Z) >= 0 || (!Terreno.agua(X, Z) && (blocked(X, Z, 0.16) || Sitio.RU[Math.floor(Z - FZ.z0) * FZ.w + Math.floor(X - FZ.x0)]))) ok = 0; } if (ok) { r = { p, a: [ax, az], b: [x, z], d, dx, dz, ry: Math.atan2(dx, dz) }; break; } }
    } C[p] = [t + 900, r]; return r;
  },
  // onde a pessoa fica para mexer: do lado de fora, junto da comporta
  lado(q) { for (const s of [0.95, -0.95, 1.4, -1.4]) { const x = q.a[0] + q.dx * 0.6 + q.dz * s, z = q.a[1] + q.dz * 0.6 + q.dx * s; if (!blocked(x, z, 0.26)) return [x, z]; } return [q.a[0] - q.dx * 0.8, q.a[1] - q.dz * 0.8]; },
  podem() { const L = []; for (let p = 0; p < NP; p++) if (S.plots[p] && !this.on(p) && this.liga(p)) L.push(p); return L; },
  livre: () => mode === 'play' && !Dentro.on && !P.veh && !Visita.on && !Cap.on && P.x < 60,
  // ---------- o botão ----------
  alvo() { if (!this.livre() || !S.made) return null; let b = null, bd = 1.35; for (const q of this.L) { if (!q.li) continue; const [x, z] = this.lado(q.li), d = Math.min(dist(P.x, P.z, x, z), dist(P.x, P.z, q.li.a[0], q.li.a[1])); if (d < bd && tileAt(P.x, P.z) < 0) { bd = d; b = q; } } return b; },
  ctx() { if (!this.L.length || Lenha.J) return null; const q = this.alvo(); if (!q) return null; return { k: 'poi', o: { id: 'z:vrz', x: q.li.a[0], z: q.li.a[1], r: 1.4, f: () => q.fl ? this.caixa(q.p) : this.comeca(q.p) }, t: q.fl ? 'Comporta' : 'Alagar', ic: q.fl ? 'gota' : 'pa' }; },
  toca(x, z) { if (!this.L.length || !this.livre()) return false; const q = this.L.find(q => q.li && dist(x, z, q.li.a[0], q.li.a[1]) < 0.75); if (!q) return false; const v = this.lado(q.li), ir = () => q.fl ? this.caixa(q.p) : this.comeca(q.p); if (dist(P.x, P.z, v[0], v[1]) < 1.1) ir(); else goTo(v[0], v[1], 0.5, ir); return true; },
  caixa(p) {
    const n = this.vazia(p), nm = `Roça ${p + 1}`; sheet(`<div class="day unb vzc"><small>${nm} · alagada</small><div class="unf">${img('i:arroz')}</div><h2>A comporta</h2><p>${n ? 'Com a água dentro, aqui só nasce arroz, e ele não precisa de regador. Fechando, a roça volta a ser como as outras, e a madeira volta para você.' : 'Tem arroz crescendo aqui. Dá para fechar a água depois da colheita.'}</p><div class="two"><button class="btn" data-s="fecha" ${n ? '' : 'disabled'}>Fechar a água</button><button class="btn go" data-s="x" data-ok="1">Deixar assim</button></div></div>`, { f: k => { closeSheet(); if (k === 'fecha') this.seca(p); } });
  },
  // ---------- abrir o canal, com as mãos ----------
  comeca(p) {
    if (Lenha.J || !this.livre()) return false; const q = this.liga(p); if (!q) { toast('Falta água por perto. Cave um lago ou um riacho a até três passos da roça.'); return false; } if (!this.vazia(p)) { toast('Primeiro, colha o que está crescendo nesta roça.'); Snd.play('erro'); return false; }
    if (!Mate.precisa('A comporta', this.CUSTO)) return false; const v = this.lado(q), vai = () => { if (Lenha.J || !this.livre()) return; stopAll(); this.quer = p; const n = Math.max(4, Math.ceil(q.d / 0.42)); this.ob = Object.assign({ n, i: 0, u: 0, m: 0 }, q); this.poeOb(); Lenha.J = { k: 'varzea', ic: 'pa', tt: 'Parar', pare: 1, t: 0, f: 0, o: (J, dt) => this.pa(J, dt), fim: () => this.para1() }; }; if (dist(P.x, P.z, v[0], v[1]) < 0.7) vai(); else if (!goTo(v[0], v[1], 0.35, vai)) vai(); return true;
  },
  pa(J, dt) {
    const o = this.ob; if (!o) { Lenha.J = null; return; } J.t += dt; const an = (x, z) => { const d = dist(P.x, P.z, x, z); if (d < 0.12) return true; const s = Math.min(d, walkSp() * 0.8 * dt); P.x += (x - P.x) / d * s; P.z += (z - P.z) / d * s; P.v = walkSp() * 0.8; return false; };
    if (J.f === 0) { // cada pazada abre um pedaço do canal e levanta um pouco a mureta
      if (!J.g) { const s = (o.i + 0.5) / o.n * o.d, lx = o.dz * o.la, lz = o.dx * o.la, x = o.a[0] + o.dx * Math.min(s, o.d - 0.7) + lx, z = o.a[1] + o.dz * Math.min(s, o.d - 0.7) + lz; J.e = (J.e || 0) + dt; if (!blocked(x, z, 0.2) && !an(x, z) && J.e < 2) return; J.e = 0; P.v = 0; J.g = [o.a[0] + o.dx * s, o.a[1] + o.dz * s]; J.t = 0; J.b = 0; P.ry = Math.atan2(J.g[0] - P.x, J.g[1] - P.z); P.body.do('usa', 'pa', 0.52); }
      if (!J.b && J.t > 0.2) { J.b = 1; o.i++; Snd.play('terra'); buzz(10); Lago.solta(J.g[0], J.g[1], 11); } if (J.t > 0.56) { J.g = null; if (o.i >= o.n) { J.f = 1; J.t = 0; } } return;
    }
    if (J.f === 1) { const v = this.lado(o); J.e = (J.e || 0) + dt; if (!an(v[0], v[1]) && J.e < 2) return; P.v = 0; if (!Mate.precisa('A comporta', this.CUSTO)) { Lenha.J = null; this.para1(); return; } Mate.gasta(this.CUSTO); o.pago = 1; o.cp.visible = true; o.pop = 1; Snd.play('caixa'); P.ry = Math.atan2(o.a[0] - P.x, o.a[1] - P.z); J.f = 2; J.n = 0; J.t = 0.2; return; }
    if (J.f === 2) { if (J.t > 0.4) { if (J.n++ >= 4) { J.f = 3; J.t = 0; P.body.do('usa', '', 0.7); return; } J.t = 0; P.body.do('usa', 'martelo', 0.34); Gesto.depois(0.14, () => { Snd.play('martelo'); buzz(9); spark(o.a[0], 0.8, o.a[1], [0xffe9a8, 0xd9a868, 0xffffff], 7, { s: 1.4, up: 2, r: 0.07, l: 0.5 }); }); } return; }
    if (J.t > 0.35) { Lenha.J = null; this.abre(o.p); }
  },
  para1() { const o = this.ob; P.body.act = 0; P.body.hold(''); if (o && o.pago) { this.abre(o.p); return; } this.tiraOb(); toast('O canal ficou para depois. Nada foi gasto.'); },
  // a água entra: do canal para o fundo da roça
  abre(p) { S.vrz = S.vrz || {}; S.vrz[p] = 1; for (let i = p * 48; i < p * 48 + 48; i++) { til[i] = 1; wet[i] = 1; } stat('alagou', 1); this.quer = -1; this.tiraOb(); this.monta(); const q = this.L.find(q => q.p === p); if (q && q.li) { q.ag.material = this.mat(1); this.mf.uniforms.uA.value.set(q.li.b[0], q.li.b[1]); this.ch = { q, t: 0, D: Math.hypot(8, 6) + q.li.d + 1 }; } Field.dirty = true; Snd.play('agua'); saveLocal(); return true; },
  seca(p) { if (!this.on(p) || !this.vazia(p)) return; delete S.vrz[p]; if (!Object.keys(S.vrz).length) delete S.vrz; for (const k in this.CUSTO) Mate.poe(k, this.CUSTO[k]); for (let i = p * 48; i < p * 48 + 48; i++) wet[i] = 0; this.monta(); Field.dirty = true; Snd.play('agua'); toast('A água voltou para o lago. A roça está livre para qualquer planta.'); saveLocal(); },
  // ---------- desenho ----------
  // a mureta de barro em volta, com falha na entrada da água
  mureta(p, q) {
    const g = new Geo(), o = plotPos(p), w = plotW(p), h = plotH(p), r = mulberry32(p * 31 + 7), cx = o.x + w / 2, cz = o.z + h / 2, C = [[0x6d4426, 0x9a6a3e], [0x74492a, 0xa27144], [0x664022, 0x92643a]];
    for (const [x0, z0, n, dx, dz] of [[-w / 2, -h / 2 - 0.1, w * 2, 1, 0], [-w / 2, h / 2 + 0.1, w * 2, 1, 0], [-w / 2 - 0.1, -h / 2, h * 2, 0, 1], [w / 2 + 0.1, -h / 2, h * 2, 0, 1]]) for (let i = 0; i < n; i++) { const x = x0 + dx * (i + 0.5) * 0.5, z = z0 + dz * (i + 0.5) * 0.5; if (q && Math.abs(x + cx - q.a[0]) < 0.42 && Math.abs(z + cz - q.a[1]) < 0.42) continue; g.b(dx ? 0.52 : 0.3, 0.17 + r() * 0.05, dz ? 0.52 : 0.3, x, 0, z, C[(r() * 3) | 0], { r: 0.05 }); if (r() < 0.36) g.blob(0.09 + r() * 0.05, x + (r() - 0.5) * 0.3, 0.2, z + (r() - 0.5) * 0.1, [0x3f8f3a, 0x8ac653], { det: 1, amp: 0.4, seed: i % 5, sway: 0.2 }); }
    for (const a of [-1, 1]) for (const b of [-1, 1]) g.b(0.36, 0.23, 0.36, a * (w / 2 + 0.1), 0, b * (h / 2 + 0.1), C[0], { r: 0.06 }); return g.build();
  },
  // o canal: fundo escuro e barro dos dois lados, um passo de comprimento por unidade em z
  canal(d) { const g = new Geo(), n = Math.max(1, Math.round((d - 0.2) / 0.5)), r = mulberry32(9); g.b(0.62, 0.02, d, 0, 0.012, d / 2, 0x4a2c18, { r: 0 }); for (const s of [-1, 1]) for (let i = 0; i < n; i++) g.b(0.2, 0.1 + r() * 0.05, (d - 0.2) / n + 0.02, s * 0.36, 0, (i + 0.5) * (d - 0.2) / n, [0x6d4426, 0x9a6a3e], { r: 0.04 }); return g.build(); },
  agua(p, q) { const o = plotPos(p), g = new THREE.BufferGeometry(), V = [], I = [], qd = (x0, z0, x1, z1, y) => { const n = V.length / 3; V.push(x0, y, z0, x1, y, z0, x1, y, z1, x0, y, z1); I.push(n, n + 2, n + 1, n, n + 3, n + 2); }; qd(o.x - 0.02, o.z - 0.02, o.x + plotW(p) + 0.02, o.z + plotH(p) + 0.02, 0.07); if (q) { const e = 0.28, x0 = Math.min(q.a[0], q.b[0]), x1 = Math.max(q.a[0], q.b[0]), z0 = Math.min(q.a[1], q.b[1]), z1 = Math.max(q.a[1], q.b[1]); if (q.dx) qd(x0 - (q.dx > 0 ? 0.3 : 0), q.a[1] - e, x1 + (q.dx < 0 ? 0.3 : 0), q.a[1] + e, 0.055); else qd(q.a[0] - e, z0 - (q.dz > 0 ? 0.3 : 0), q.a[0] + e, z1 + (q.dz < 0 ? 0.3 : 0), 0.055); } g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); g.setIndex(I); return g; },
  // água rasa: a mesma malha de luz do lago, com a cor do barro por baixo
  mat(ench) {
    const faz = () => new THREE.ShaderMaterial({ transparent: true, blending: THREE.NoBlending, polygonOffset: true, polygonOffsetFactor: -0.4, polygonOffsetUnits: -4, uniforms: { uKf: U.kf, uTime: U.time, uLight: U.light, uNight: U.night, uF: { value: 99 }, uA: { value: new THREE.Vector2() } }, vertexShader: 'varying vec2 vP; void main(){vP=(modelMatrix*vec4(position,1.)).xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec2 vP; uniform float uTime,uNight,uF; uniform vec2 uA; uniform vec3 uLight; ${PX.bayer} ${GPX}
      void main(){ vec2 G=gpx(vP); float fr=9.; if(uF<90.){ fr=uF-distance(vP,uA)+(vn(G*.09)-.5)*1.4; if(fr<0.) discard; } float T=floor(uTime*5.)/5., by=(pxB(gl_FragCoord.xy)-.5), n=vn(G*vec2(.030,.044)+31.)+by*.10;
        vec3 col=n<.36?vec3(.265,.420,.330):n<.62?vec3(.190,.430,.420):vec3(.150,.420,.480);
        { vec2 q=G*vec2(.115,.165)+vec2(sin(uTime*.35+G.y*.05)*.4,uTime*.03), qi=floor(q), qf=q-qi; float a=9.,b=9.; for(int i=-1;i<=1;i++) for(int j=-1;j<=1;j++){ vec2 o=vec2(i,j); vec2 h=vec2(h21(qi+o+3.),h21(qi+o+19.)); h=.5+.38*sin(uTime*.45+6.283*h); vec2 r=o+h-qf; float e=dot(r,r); if(e<a){ b=a; a=e; } else if(e<b) b=e; } float cl=sqrt(b)-sqrt(a); if(cl<.06) col=mix(col,col*1.25+vec3(.02,.05,.05),.55); }
        float w=vn(vec2(G.x*.06+T*.07,G.y*.32-T*.08)), w2=vn(vec2(G.x*.08-T*.09+20.,G.y*.36+T*.06)); if(w>.80&&w2>.56) col=mix(col,vec3(.72,.90,.90),.55); if(fr<.16) col=vec3(.86,.96,.97); else if(fr<.42) col=mix(col,vec3(.70,.90,.92),.5);
        vec3 cw=col*uLight; if(uNight>.05){ vec2 c=vec2(floor(G.x/7.),floor(G.y/3.)); float h=h21(c+41.), l=sin(uTime*(.7+h*1.3)+h*60.); vec2 q=vec2(mod(G.x,7.),mod(G.y,3.)); float o=floor(h*37.-floor(h*37./4.)*4.); if(q.y<1.&&q.x>=o&&q.x<o+3.&&h>.66) cw+=vec3(.55,.72,.95)*max(0.,l)*uNight*.5; }
        gl_FragColor=vec4(cw,.06);
        #include <colorspace_fragment>
      }` }); if (!this.ma) { this.ma = faz(); this.mf = faz(); } return ench ? this.mf : this.ma;
  },
  chave() { let s = Sitio.rv + '|' + (this.sabe() ? 1 : 0) + '|' + Lago.N[2] + '|' + this.quer + '|'; for (let p = 0; p < NP; p++) { const o = plotPos(p); s += this.on(p) && S.plots[p] ? p + ':' + o.x + ',' + o.z + (o.r || 0) + ';' : S.plots[p] ? '.' : ''; } return s; },
  some(q) { for (const m of q.M) { scene.remove(m); if (m.userData.so) m.geometry.dispose(); } }, limpa() { for (const q of this.L) this.some(q); this.L = []; this.ch = null; this.tiraOb(); this.k = ''; },
  monta() {
    for (const q of this.L) this.some(q); this.L = []; if (this.ch) this.ch = null; this.cc = null; this.k = this.chave(); const B = (g, m, x, z, ry, so) => { const e = mesh(g, m); e.position.set(x, 0, z); e.rotation.y = ry || 0; e.receiveShadow = true; if (so) e.userData.so = 1; scene.add(e); return e; };
    for (let p = 0; p < NP; p++) if (this.on(p) && S.plots[p]) {
      const li = this.liga(p), c = plotMid(p), q = { p, li, fl: 1, M: [] }; q.M.push(B(this.mureta(p, li), MAT.std, c[0], c[1], 0, 1)); q.ag = new THREE.Mesh(this.agua(p, li), this.mat()); q.ag.userData.so = 1; q.ag.renderOrder = 1; scene.add(q.ag); q.M.push(q.ag);
      if (li) { q.M.push(B(this.canal(li.d), MAT.std, li.a[0] + li.dx * 0.12, li.a[1] + li.dz * 0.12, li.ry, 1)); const x = li.a[0] + li.dx * 0.1, z = li.a[1] + li.dz * 0.1; q.M.push(B(geo('vz_comporta'), MAT.std, x, z, li.ry)); const t = B(geo('vz_tampa'), MAT.std, x, z, li.ry); t.position.y = 0.34; q.tp = t; q.M.push(t); } this.L.push(q);
    } // enquanto nenhuma foi alagada, uma estaca com fita azul mostra onde dá
    if (this.sabe() && !Visita.on && (!this.tem() || this.quer >= 0)) for (const p of this.podem()) { if (this.quer >= 0 && this.quer !== p) continue; const li = this.liga(p); this.L.push({ p, li, fl: 0, M: [B(geo('vz_estaca'), MAT.std, li.a[0] + li.dx * 0.34, li.a[1] + li.dz * 0.34, 0)] }); }
  },
  poeOb() { const o = this.ob; for (const q of this.L.filter(q => !q.fl)) this.some(q); this.L = this.L.filter(q => q.fl); const c = plotMid(o.p); const v = this.lado(o); o.la = Math.sign((v[0] - o.a[0]) * o.dz + (v[1] - o.a[1]) * o.dx) * 0.8 || 0.8; o.mu = mesh(this.mureta(o.p, o), MAT.std); o.mu.position.set(c[0], 0, c[1]); o.cn = mesh(this.canal(o.d), MAT.std); o.cn.position.set(o.a[0] + o.dx * 0.12, 0, o.a[1] + o.dz * 0.12); o.cn.rotation.y = o.ry; o.cp = new THREE.Group(); o.cp.add(mesh(geo('vz_comporta'), MAT.std), mesh(geo('vz_tampa'), MAT.std)); o.cp.position.set(o.a[0] + o.dx * 0.1, 0, o.a[1] + o.dz * 0.1); o.cp.rotation.y = o.ry; o.cp.visible = false; o.mu.scale.y = 0.02; o.cn.scale.z = 0.02; scene.add(o.mu, o.cn, o.cp); },
  tiraOb() { const o = this.ob; this.ob = null; if (o) { scene.remove(o.mu, o.cn, o.cp); o.mu.geometry.dispose(); o.cn.geometry.dispose(); this.k = ''; } },
  // ---------- relógio ----------
  passo(dt) {
    if (!S || !S.made) return; const o = this.ob; if (o) { const k = o.i / o.n; o.u += (k - o.u) * Math.min(1, dt * 7); o.cn.scale.z = Math.max(0.02, o.u); o.mu.scale.y = Math.max(0.02, o.u); if (o.pop > 0) { o.pop = Math.max(0, o.pop - dt * 3); o.cp.scale.setScalar(1 + Math.sin(o.pop * Math.PI) * 0.16); } if (!Lenha.J) this.tiraOb(); }
    const c = this.ch; if (c) { c.t += dt; const u = Math.min(1, c.t / 5.2); this.mf.uniforms.uF.value = Math.max(0.01, c.D * (u * 0.35 + u * u * 0.65)); if (c.q.tp) c.q.tp.position.y = Math.min(0.34, c.t * 0.9); if ((c.s = (c.s || 0) - dt) <= 0 && u < 0.9) { c.s = 0.55; Som.perto('agua', c.q.li.a[0], c.q.li.a[1], 16, 0.6); spark(c.q.li.a[0], 0.2, c.q.li.a[1], [0xbfe8f6, 0xffffff, 0x7cc4e8], 5, { s: 0.9, up: 1.1, r: 0.06, l: 0.5 }); } if (u >= 1) { c.q.ag.material = this.mat(); this.ch = null; P.body.sente('feliz', 3); Snd.play('meta'); toast('A água chegou até o fundo! Agora é só plantar o arroz, com o pé na água.'); } }
    if (P.v > 0.6 && !P.veh && !Dentro.on && this.on(Math.floor(tileAt(P.x, P.z) / 48))) { if ((this.ps = (this.ps || 0) - dt) <= 0) { this.ps = 0.34; spark(P.x, 0.1, P.z, [0xcdeffd, 0x9fd8ea], 3, { s: 0.7, up: 0.9, r: 0.045, l: 0.35 }); if ((this.pn = (this.pn || 0) + 1) % 2) Som.perto('agua', P.x, P.z, 10, 0.16); } }
    if ((this.t -= dt) > 0) return; this.t = 0.6; if (mode === 'obra' || o || c) return; if (this.quer >= 0 && !Lenha.J && (this.on(this.quer) || !this.liga(this.quer))) this.quer = -1; if (this.k !== this.chave()) this.monta(); if (mode === 'play' && !Visita.on && !Duo.socio() && S.vrz && (this.cf = (this.cf || 0) + 1) % 5 === 0) this.confere();
  },
  // a água saiu de perto (a pessoa mudou o lago ou a roça de lugar): o arroz termina de crescer, e depois a roça volta a ser comum
  confere() { for (const p in S.vrz) { if (S.plots[p] && this.liga(+p)) continue; if (S.plots[p] && !this.vazia(+p)) { if (this.av !== p) { this.av = p; toast(`A roça ${+p + 1} ficou sem água por perto. O arroz que está nela termina de crescer.`); } continue; } this.seca(+p); } },
  // ---------- no mural das plantações ----------
  tela(p) { const o = Plantio.estado(p), n = this.vazia(p); return `<div class="mphd"><button class="btn sm" data-a="pt" data-id="volta">${svg('dir')}Roças</button><h3>Roça ${p + 1}, alagada</h3><button class="btn sm" data-a="pt" data-id="seca:${p}" ${n ? '' : 'disabled'}>Fechar a água</button></div><div class="vzt">${img('i:arroz')}<div><b>Arroz vermelho</b><span>Vive com o pé na água: não precisa de regador, e a chuva não faz falta.</span><span>${rs(CROP.arroz.c)} cada muda · ${Plantio.tempo(growTime(CROP.arroz.i))} · vende ${rs(price('arroz'))}</span><em>${o.n ? Plantio.frase(o) : 'Pronta para plantar'}</em></div></div><p class="tip">${n ? 'Fechando a água, a roça volta a aceitar qualquer planta, e a madeira da comporta volta para você.' : 'Dá para fechar a água depois de colher tudo.'}</p>`; },
  carta(p) { if (!this.sabe()) return ''; const q = this.liga(p); return `<button class="vza ${q ? '' : 'nao'}" data-a="pt" data-id="varzea:${p}"><u class="ep">Na água</u>${img('i:arroz')}<b>Arroz vermelho</b><em>${q ? 'Alagar' : 'Sem água'}</em><span>${q ? 'Abra um canal' : 'Cave água perto'}</span></button>`; },
  pede(k, p) {
    if (k === 'seca') { Phone.close(true); this.seca(p); return; } if (!this.liga(p)) { Snd.play('erro'); phToast('Falta água a até três passos desta roça. Em Arrumar, Chão, desenhe um lago ou um riacho encostado nela.'); return; } if (!this.vazia(p)) { Snd.play('erro'); phToast('Primeiro, colha o que está crescendo nesta roça.'); return; }
    Phone.close(true); this.quer = p; this.monta(); setTimeout(() => { if (mode === 'play') this.comeca(p); }, 120);
  },
  // ---------- a ajuda ----------
  leva() { // até o arroz: colher, plantar, alagar ou cavar, o que faltar primeiro
    const T = Guia.toque(); if (!this.sabe()) return { t: 'A Jacira sabe onde nasce este arroz. Converse com ela.' };
    if (this.tem()) { let b = -1, bd = 1e9, bk = ''; const rk = { colher: 0, plantar: 100, arar: 100 }; for (const p in S.vrz) if (S.plots[p]) for (let i = p * 48; i < p * 48 + 48; i++) { const k = tileNeed(i); if (!k) continue; const d = (rk[k] || 0) + dist(P.x, P.z, tileX(i), tileZ(i)); if (d < bd) { bd = d; b = i; bk = k; } } if (b < 0) return Guia.fora(() => ({ t: 'O arroz já está crescendo.' })); if (Ctx.k === 'tile' && this.on((Ctx.i / 48) | 0)) return { el: '#b-act', t: bk === 'colher' ? T + ' Colher.' : T + ' Plantar.' }; return Guia.fora(() => ({ w: [tileX(b), tileZ(b)], t: bk === 'colher' ? 'O arroz está no ponto. Entre na água e colha.' : 'Entre na água e plante o arroz.' })); }
    const L = this.podem(); if (L.length) { const p = L.find(p => this.vazia(p)); if (p === undefined) return Guia.campo(null, 'Deixe vazia a roça que tem a estaca azul: é nela que a água entra.'); const v = this.lado(this.liga(p)); if (Ctx.k === 'poi' && Ctx.o.id === 'z:vrz') return { el: '#b-act', t: `${T} Alagar.` }; return Guia.fora(() => ({ w: v, t: 'A estaca azul mostra onde a água entra na roça.' })); }
    if (Lago.N[0]) { const o = Lago.marca(P.x, P.z, 60), q = o >= 0 && Piso.meioM(o); return Guia.fora(() => q ? { w: q, t: 'Cave o que está marcado no chão.' } : { t: 'Cave o que está marcado no chão.' }); } if (Lago.N[1]) return { t: 'O caminhão-pipa está a caminho.' };
    if (mode === 'phone') return { el: '#ph [data-a=close]', t: 'Feche o celular.' }; if (P.veh) return { el: '#b-car', t: 'Saia do veículo.' }; if (P.x > 40 && P.x < 300) return Guia.volta(''); if (Dentro.on) return { w: Sitio.pt('casa', 0, 4), t: 'Vá para fora.' }; return { el: '#b-obra', t: `${T} Arrumar. Em Chão, desenhe água encostada em uma roça.` };
  },
  // ---------- salvamento ----------
  limpaS(o) { if (!o || typeof o !== 'object' || Array.isArray(o)) return undefined; const r = {}; for (let p = 0; p < NP; p++) if (o[p]) r[p] = 1; return Object.keys(r).length ? r : undefined; },
  torta(o) { if (o.vrz === undefined) return false; const q = this.limpaS(o.vrz); return !q || JSON.stringify(o.vrz) !== JSON.stringify(q); },
};
{ const p = Quintal.passo; Quintal.passo = function (dt) { p.call(this, dt); Varzea.passo(dt); }; }
// ---------- a lição: depois da história da Jacira, a placa do alto da tela vira o passo a passo ----------
ENSI.arroz = {
  nm: 'O arroz vermelho', ic: 'gota', c: '#a8432a', quem: 'jacira', chama: '', falta: () => (S.st.crop_arroz || 0) < 12, quer: () => false,
  resumo: 'Só nasce na água. Uma roça perto do lago ou do riacho que você cavou pode ser alagada.',
  passos: [
    { t: 'Leve a água até uma roça', v: () => Varzea.tem() ? 1 : 0, n: 1, r: 240, x: 60, vz: 1 },
    { t: 'Plante 12 de arroz vermelho', v: () => S.st.plant_arroz || 0, n: 12, r: 160, x: 50, vz: 1 },
    { t: 'Colha 12 de arroz vermelho', v: () => S.st.crop_arroz || 0, n: 12, r: 320, x: 90, vz: 1 }],
  fim: 'Vi daqui de cima da cerca: a sua várzea está vermelha! Guarde um pouco para o arroz-doce, a receita já é sua. E continue colhendo: estou pensando em uma coisa para fazer com esse arroz todo.',
};
Ensina.K.push('arroz');
CARTZ.arroz = { sm: 'Arroz vermelho', h: 'Ele só nasce com o pé na água', L: () => [[['m:te_agua'], 'Cave um lago ou um riacho perto de uma roça'], [['m:vz_estaca'], 'A estaca azul mostra onde a água entra. Abra o canal'], [['i:arroz'], 'Plante dentro da água. Não precisa regar'], [['m:d_arrozdoce', 'm:quadro'], 'Vira arroz-doce, e o vale inteiro pede']] };
Varzea.apresenta = function () { if (S.st.crop_arroz >= 12) return; Ensina.d().v.arroz = S.day || 1; Ensina.segue('arroz'); saveLocal(); this.monta(); Ensina.cartaz('arroz', 'Vamos lá', () => setTimeout(() => { if (mode === 'play') Guia.ir(); }, 60)); };
{ const g = Ensina.guia, d = Ensina.direto; Ensina.guia = function (m) { return m.p.vz ? Varzea.leva() : g.call(this, m); }; Ensina.direto = function () { const m = this.meta(); if (!m || !m.p.vz) return d.call(this); if (P.veh || Dentro.on || P.x > 40 || (mode !== 'play' && mode !== 'phone') || Varzea.tem() || Varzea.podem().length || Lago.N[0] || Lago.N[1]) return false; Snd.play('ui'); return Lago.comeca(); }; }
