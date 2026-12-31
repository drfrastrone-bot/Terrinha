'use strict';
// ============================================================
// pata.js: os bichos em movimento. São poses prontas, trocadas como quadros de um desenho, e cada uma nasce do modelo parado
//   PASSO    as medidas de cada bicho: h altura das pernas · a tamanho do passo · c pescoço de quem pasta [z0, z1, y, ângulo] · hd cabeça de quem anda em duas pernas [y0, y1, z]
//            rb rabo [z, largura, y, quanto mexe] · duas: anda em duas pernas · uv: o que há entre as pernas e não é perna
//   pose     a0 a a7 andando · g0 a g7 correndo · q0 e q1 respirando · oa a od olhando para os lados · r0 e r1 abanando o rabo · c1 a c4 baixando a cabeça até o capim
//            cr0 e cr1 pastando e espantando mosca · l0 e l1 deitado · b1 a b3 ciscando · s1 a s6 sentado
//   Pata     quem escolhe a pose: anda(o, nome, dt) pelo tanto que o bicho andou de verdade, e quieto(...) quando ele está parado
// ============================================================
const PASSO = {
  vaca: { h: 0.42, a: 0.19, c: [0.4, 0.54, 0.74, 1.12], rb: [-0.55, 0.1, 0.92, 0.42], uv: 0.11 }, ovelha: { h: 0.3, a: 0.13, c: [0.3, 0.42, 0.62, 1.0] }, porco: { h: 0.24, a: 0.12, c: [0.28, 0.42, 0.42, 0.62], rb: [-0.42, 0.1, 0.42, 0.7] },
  galinha: { h: 0.14, a: 0.075, duas: 1, hd: [0.34, 0.48, 0.02], rb: [-0.18, 0.2, 0.3, 0.3] }, pato: { h: 0.13, a: 0.07, duas: 1, hd: [0.36, 0.52, 0], rb: [-0.24, 0.2, 0.26, 0.6], gi: 0.11 }, cabra: { h: 0.32, a: 0.14, c: [0.3, 0.42, 0.62, 1.0], rb: [-0.34, 0.07, 0.62, 0.5] },
  avestruz: { h: 0.62, a: 0.26, duas: 1, hd: [1.1, 1.6, 0.1], rb: [-0.38, 0.3, 0.9, 0.3], gi: 0.03 }, caramelo: { h: 0.2, a: 0.13, c: [0.12, 0.24, 0.44, 0.7], galope: 1 },
};
// de lado, um bicho se reconhece na hora; de frente ou de costas vira uma bola. Por isso o desenho fica sempre de lado, um pouco virado para o rumo certo
const deLado = (m, ry, dt) => { const s = Math.sin(ry); if (!m.ls) m.ls = s < 0 ? -1 : 1; else if (Math.abs(s) > 0.26) m.ls = s < 0 ? -1 : 1; const a = m.ls * (Math.PI / 2 - 0.5 * Math.cos(ry)); m.rl = m.rl === undefined || !dt ? a : m.rl + (a - m.rl) * Math.min(1, dt * 9); return m.rl; };
const Pata = {
  B: {}, G: {}, AP: 0.6, // AP: que parte do passo o pé passa no chão
  // o modelo com os cantos iguais juntos: cada pose fica com um quarto do tamanho
  base(n) { let b = this.B[n]; if (b) return b; const g = geo(n), q = new THREE.BufferGeometry(); for (const a of ['position', 'normal', 'color', 'aux']) q.setAttribute(a, g.attributes[a]); b = this.B[n] = solda(q); b.computeBoundingSphere(); b.boundingSphere.radius += 0.3; return b; },
  // onde o pé está em cada ponto do passo: [para a frente, para cima]. No chão ele vai para trás sempre igual; no ar, volta depressa
  pe(p, a, al) { p = fra(p); if (p < this.AP) return [a * (1 - 2 * p / this.AP), 0]; const u = (p - this.AP) / (1 - this.AP); return [a * (2 * smooth(0, 1, u) - 1), al * Math.sin(u * Math.PI)]; },
  le(n, k) { // o que cada pose mexe
    const q = PASSO[n], i = +k.slice(1) || 0, t = k[0], o = { }; if (t === 'a') { const p = i / 8, s = Math.sin(p * TAU); o.p = p; if (q.duas) { o.sobe = 0.028 * Math.abs(s); o.gira = (q.gi || 0.05) * s; o.bico = 0.05 * Math.sin(p * 2 * TAU + 0.6); o.rabo = s * 0.5; } else { o.sobe = 0.02 * Math.sin(p * 2 * TAU); o.no = 0.075 * Math.sin(p * 2 * TAU + 1); o.rabo = s * 0.7; } }
    else if (t === 'g') { const p = i / 8; o.g = p; o.sobe = 0.07 * Math.max(0, Math.sin(p * TAU)); o.dobra = 0.17 * Math.sin(p * TAU + 1.9); o.no = -0.12 * Math.sin(p * TAU + 1.9); }
    else if (t === 'q') o.ar = i; else if (t === 'o') o.vira = { a: -0.95, b: -0.5, c: 0.5, d: 0.95 }[k[1]]; else if (t === 'r') o.rabo = i ? 1 : -1; else if (t === 'l') { o.deita = 1; o.ar = i; }
    else if (t === 'c') { if (k[1] === 'r') { o.pasta = 1; o.rabo = k[2] === '1' ? 1 : -1; } else o.pasta = [0, 0.3, 0.66, 0.9, 1][i]; } else if (t === 'b') o.cisca = [0, 0.4, 0.95, 1.2][i]; else if (t === 's') { o.senta = Math.min(1, i / 3); o.ar = i === 4 ? 1 : 0; o.vira = i === 5 ? -0.6 : i === 6 ? 0.6 : 0; } return o;
  },
  pos(n, k) { // os pontos de uma pose
    const id = n + '|' + k, j = this.G[id]; if (j) return j; const b = this.base(n), q = PASSO[n], o = this.le(n, k), P = b.attributes.position.clone(), N0 = b.attributes.normal, nv = P.count, N = new Int8Array(nv * 4), h = q.h, al = q.a * (q.duas ? 0.7 : 0.5), topo = b.boundingBox ? b.boundingBox.max.y : (b.computeBoundingBox(), b.boundingBox.max.y), pe = {};
    const perna = (l, f) => { const c = l + ',' + f; if (pe[c]) return pe[c]; if (o.g !== undefined) return pe[c] = this.pe(o.g + (f > 0 ? 0.52 : 0) + (l > 0 ? 0.09 : 0), q.a * 1.35, q.a * 0.7); return pe[c] = this.pe(o.p + (q.duas ? (l > 0 ? 0.5 : 0) : (f > 0 ? 0.25 : 0) + (l > 0 ? 0.5 : 0)), q.a, al); };
    for (let i = 0; i < nv; i++) {
      let x = P.getX(i), y = P.getY(i), z = P.getZ(i), nx = N0.getX(i), ny = N0.getY(i), nz = N0.getZ(i); const x0 = x, y0 = y, z0 = z, ep = y < h && Math.abs(x) > 0.03 && !(q.uv && Math.abs(x) < q.uv), lw = ep ? (h - y) / h : 0, co = 1 - lw;
      const giraX = (py, pz, a) => { const c = Math.cos(a), s = Math.sin(a), dy = y - py, dz = z - pz; y = py + dy * c - dz * s; z = pz + dz * c + dy * s; const m = ny * c - nz * s; nz = nz * c + ny * s; ny = m; };
      if (o.cisca && !ep) { const w = smooth(h * 0.8, h * 1.5, y0); if (w > 0) giraX(h + 0.05, 0, o.cisca * w); }
      if (q.c) { const [a, d, py, an] = q.c, w = smooth(a, d, z0); if (w > 0) { if (o.vira) { const g = o.vira * w, c = Math.cos(g), s = Math.sin(g), dz = z - a; z = a + dz * c - x * s; x = x * c + dz * s; const m = nx * c + nz * s; nz = nz * c - nx * s; nx = m; } const g = (o.pasta || 0) * an + (o.no || 0); if (g) { giraX(py, a, g * w); y = Math.max(0.02, y); } } }
      else if (q.hd) { const w = smooth(q.hd[0], q.hd[1], y0) * smooth(q.hd[2], q.hd[2] + 0.1, z0); if (w > 0) { if (o.bico) z += o.bico * w; if (o.vira) { const g = o.vira * w, c = Math.cos(g), s = Math.sin(g), dz = z - q.hd[2] - 0.08; z = q.hd[2] + 0.08 + dz * c - x * s; x = x * c + dz * s; } } }
      if (o.rabo && q.rb && z0 < q.rb[0] && Math.abs(x0) < q.rb[1]) x += o.rabo * q.rb[3] * (Math.abs(y0 - q.rb[2]) + (q.rb[0] - z0)) * 0.6;
      if (o.gira) x += o.gira * co * (y0 - h * 0.5); if (o.dobra) { const w = (z0 > 0 ? -1 : 1) * o.dobra; y += w * Math.abs(z0) * co; } if (o.ar) y += 0.026 * smooth(h, h + (topo - h) * 0.5, y0); if (o.sobe) y += o.sobe * co;
      if (o.p !== undefined || o.g !== undefined) { if (lw) { const f = perna(Math.sign(x0), q.duas ? 0 : Math.sign(z0)), jo = Math.sin(lw * Math.PI) * f[1] * (q.duas || z0 < 0 ? -0.7 : 0.7); z += f[0] * lw + jo; y += f[1] * lw; } }
      if (o.deita) { if (y0 < h) { y = y0 * 0.24; z += (z0 > 0 ? 0.1 : 0.06) * lw; } else y -= h * 0.76; } if (o.senta) y = y * (1 - 0.44 * o.senta * smooth(0.12, -0.26, z0)) + 0;
      P.setXYZ(i, x, y, z); const l = Math.hypot(nx, ny, nz) || 1; N[i * 4] = Math.round(nx / l * 127); N[i * 4 + 1] = Math.round(ny / l * 127); N[i * 4 + 2] = Math.round(nz / l * 127);
    }
    return this.G[id] = { P, N: new THREE.BufferAttribute(N, 4, true) };
  },
  // a peça pronta. cor: de onde vêm as cores (a pelagem); sem ela, as do modelo
  M: {}, pose(n, k, cor, id) { const b = cor || this.base(n); if (!k) return b; const c = (id || n) + '|' + k; let g = this.M[c]; if (g) return g; const p = this.pos(n, k); g = new THREE.BufferGeometry(); g.setAttribute('position', p.P); g.setAttribute('normal', p.N); g.setAttribute('color', b.attributes.color); g.setAttribute('aux', b.attributes.aux); g.setIndex(this.base(n).index); g.boundingSphere = this.base(n).boundingSphere; return this.M[c] = g; },
  // ---------- quem escolhe ----------
  // anda conforme o chão que passou: bicho que empurra a cerca não caminha sem sair do lugar. e: a escala do desenho
  anda(o, n, dt, e, corre) {
    const q = PASSO[n], d = o.ax === undefined ? 0 : Math.hypot(o.x - o.ax, o.z - o.az); o.ax = o.x; o.az = o.z; if (d > 1.5) return ''; const v = dt ? d / dt : 0; o.av = (o.av || 0) + (v - (o.av || 0)) * Math.min(1, dt * 12); if (o.av < 0.12) return ''; const g = corre && q.galope && o.av > (o.cor ? 3 : 3.8); o.cor = g;
    o.pp = fra((o.pp || 0) + d / (g ? 1.75 * (e || 1) : 2 * q.a * (e || 1) / this.AP)); return (g ? 'g' : 'a') + (Math.floor(o.pp * 8) & 7);
  },
  // parado: respira, olha em volta, abana o rabo, baixa a cabeça para pastar, cisca ou deita. f: { pasta, deita, cisca, quieto }
  quieto(o, n, dt, f) {
    const q = PASSO[n]; o.qt = (o.qt === undefined ? Math.random() * 9 : o.qt) + dt; o.pp = 0; const T = o.qt; if (f.deita) { o.ca = 0; return 'l' + (T % 2.8 < 1.4 ? 0 : 1); }
    const al = f.pasta && q.c ? 1 : 0; o.ca = al ? Math.min(1, (o.ca || 0) + dt * 2.6) : Math.max(0, (o.ca || 0) - dt * 3.2); if (o.ca > 0) { if (o.ca < 1) return 'c' + Math.max(1, Math.round(o.ca * 4)); const m = T % 6.4; if (q.rb && m > 5.4) return 'cr' + (Math.floor(m * 7) % 2); return T % 2.4 < 1.5 && Math.floor(T * 5) % 2 ? 'c3' : 'c4'; }
    if (q.duas && f.cisca) { const m = T % 3.1; if (m < 1.1) return 'b' + [1, 2, 3, 2, 3, 1][Math.min(5, Math.floor(m * 5.5))]; }
    if (o.ot === undefined || (o.ot -= dt) < 0) { o.oq = o.oq ? '' : Math.random() < 0.5 ? 'a' : 'd'; o.ot = o.oq ? 0.9 + Math.random() * 1.4 : 1.6 + Math.random() * 3.4; o.oe = 0.1; } if (o.oe > 0) o.oe -= dt; if (o.oq) return 'o' + (o.oe > 0 ? (o.oq === 'a' ? 'b' : 'c') : o.oq);
    if (q.rb && T % 4.3 > 3.6) return 'r' + (Math.floor(T * 7) % 2); return 'q' + (T % 2.2 < 1.1 ? 0 : 1);
  },
  // as poses que um bicho usa a toda hora, para montar antes (js/ritmo.js)
  usa: n => [...'01234567'].map(i => 'a' + i).concat(['q0', 'q1', 'oa', 'ob', 'oc', 'od'], PASSO[n].rb ? ['r0', 'r1'] : [], PASSO[n].c && !PASSO[n].galope ? ['c1', 'c2', 'c3', 'c4'] : [], PASSO[n].hd ? ['b1', 'b2', 'b3'] : [], PASSO[n].galope ? [...'01234567'].map(i => 'g' + i).concat(['s1', 's2', 's3', 's4', 's5', 's6']) : []),
};
// f: uma pose da lista acima, ou os números de antes: 1 e 2 com as pernas abertas, 3 e 4 pastando, 5 sentado, 6 deitado
function poseGeo(n, f) { return f ? Pata.pose(n, typeof f === 'string' ? f : ['', 'a1', 'a5', 'c4', 'c3', 's3', 'l0'][f]) : Pata.base(n); }
