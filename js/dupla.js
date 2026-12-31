'use strict';
// ============================================================
// dupla.js — o que duas pessoas fazem lado a lado no co-op: carona, pesca de dupla e a noite do Tempero, uma na cozinha e a outra nas mesas
// O que muda a toda hora vai junto com o lugar de cada um (o último pedaço de Vivo.linha): c{veículo} de carona · p{momento},{x},{z} pescando · g{peixe} mostrando · t{pratos} levando
// O que precisa chegar inteiro é um recado com uma letra: d ligação direta · p pesca · i convite para a noite · g e t0 a t7 a noite · a e q o que quem ajuda fez
// Na sala, quando não dá para ir direto, os recados usam os números a partir de 9000000 em o/ e em h/, e não se misturam com os da fazenda
// P.caro: a pessoa que dirige o veículo em que eu estou de carona. Nesse caso P.veh também está preenchido, e tudo o que não se faz dirigindo continua sem se fazer
// ============================================================
const Dupla = {
  V: {}, n: 0, du: null, pn: 0, on: () => !!Vivo.on && !!Vivo.on.coop && (Vivo.on.d || !!Duo.on),
  GAR: { bike: [0.74, 0.5], moto: [0.86, 0.52], quad: [0.72, 0.56] }, // quem vai na garupa: quanto para trás e a altura. Nos veículos abertos o lugar vem de ABERTO, em js/data.js
  // em que lugar cada um vai, contando de 1. A ordem é a mesma em todos os aparelhos
  vagaDe(id, u) { const L = P.caro && P.veh === id ? [Fio.u] : [], G = Vivo.on ? Vivo.on.G : {}; for (const k in G) if (G[k].ex === 'c' + id) L.push(k); return Math.max(0, L.sort().indexOf(u)) + 1; }, cabem: id => ABERTO[id] ? ABERTO[id].length - 1 : MONTA[id] ? 1 : 3,
  // manda um recado para quem está na fazenda. Uma letra por assunto: o novo toma o lugar do velho. so: só para esta pessoa
  diz(k, o, so) {
    const V = Vivo.on; if (!V || !V.coop) return; const t = JSON.stringify(o); if (!V.d) { if (Direto.manda(Direto.dono(), ['k', k, t])) return; if (Fio.ok) Fio.ref(Vivo.sala(`o/${Fio.u}/${this.lugar(0, k)}`)).set(JSON.stringify([k, t, ++this.n])).catch(() => { }); return; }
    this.espalha(Fio.u, k, t, so);
  },
  lugar(i, k) { const c = k.charCodeAt(0) - 97, n = +k.slice(1) || 0; return String(9e6 + i * 1e4 + c * 100 + n); },
  // no aparelho de quem abriu: entrega a cada uma das outras pessoas, direto ou pela sala
  espalha(u, k, t, so) { const V = Vivo.on, L = Object.keys(V.G).filter(q => q !== u && (!so || q === so)); let falta = 0; for (const q of L) if (!Direto.manda(q, ['k', u, [k, t]])) falta = 1; if (falta && Fio.ok) { const i = u === Fio.u ? 0 : 1 + Object.keys(V.G).indexOf(u); Fio.ref(Vivo.sala('h/' + this.lugar(i, k))).set(JSON.stringify([u, k, t, so || '', ++this.n])).catch(() => { }); } },
  pacote(u, t) { let q = null; try { q = JSON.parse(t); } catch (e) { return; } if (Array.isArray(q)) this.chegou(u, String(q[0]), String(q[1]), q[2]); },
  sala(t) { let q = null; try { q = t && JSON.parse(t); } catch (e) { return; } if (!Array.isArray(q)) return; if (Vivo.on && performance.now() - Vivo.on.ini < 1500) { this.V[q[0] + q[1]] = q[4]; return; } /* ficou de antes de eu chegar */ if (q[0] !== Fio.u && (!q[3] || q[3] === Fio.u)) this.chegou(String(q[0]), String(q[1]), String(q[2]), q[4]); },
  chegou(u, k, t, n) {
    const V = Vivo.on; if (u === Fio.u || !V || !/^[a-z]\d?$/.test(k)) return; if (n !== undefined) { const v = this.V[u + k]; if (v === n) return; this.V[u + k] = n; } let q = null; try { q = JSON.parse(t); } catch (e) { return; } if (!Array.isArray(q)) return;
    if (k === 'd') { Direto.sinal(u, q); return; } if (V.d) this.espalha(u, k, t); try { if (k === 'p') this.pesca(u, q); else if (k === 'v') Gar.recado(q); else if (k === 'b') { if (Duo.socio()) Chegada.so(); } else if (k === 'i') this.convite(u, q); else this.noite(u, k, q); } catch (e) { console.warn('dupla', k, e); }
  },
  larga() { if (P.caro) this.desce(1); this.du = null; this.V = {}; },
  // ---------- o que vai junto com o lugar de cada um ----------
  extra() { if (P.caro) return 'c' + P.veh; if (Quintal.s) { const s = Quintal.s; return 's' + [Math.round((s.x - P.x) * 50), Math.round((s.z - P.z) * 50), Math.round(s.y * 50), s.bal ? 1 : 0].join(); } if (Pesca.st) return ['p' + Pesca.st, Math.round(Pesca.a[0] * 10), Math.round(Pesca.a[1] * 10)].join(); if (Gesto.on && Gesto.on.px) return 'g' + Gesto.on.px; const J = Salao.on && Salao.J; if (J && J.eu.m.length) return 't' + J.eu.m.map(m => m.k === 'suco' ? 's' : m.k === 'pf' ? 'p' : RECEITAS.findIndex(r => r.id === m.k).toString(36)).join(); return ''; },
  // como a outra pessoa aparece aqui. Chamado a cada quadro, depois que o lugar dela já foi calculado
  mostra(g, dt) {
    const x = g.ex || ''; if (g.ex0 !== x) { this.muda(g, g.ex0 || '', x); g.ex0 = x; } g.car = ''; const k = x[0]; if (!k) return; if (k === 'c') { const id = x.slice(1), s = S.veh[id], c = cars[id], m = assento(id, this.vagaDe(id, g.u)); if (!s || !c) return; g.car = id; g.x = c.g.position.x; g.z = c.g.position.z; const on = !!m && !Dentro.on; g.vis = on; g.p.g.visible = on; if (on) { const r = c.g.rotation.y; g.p.sit = true; senta(g.p.g, m, g.x, 0, g.z, r); g.p.ry = r; g.p.anim(dt, 0); } return; }
    if (k === 's') { this.senta(g, x, dt); return; } if (!g.vis) { if (g.ln) g.ln.visible = g.bo.visible = false; return; } if (k === 'p') { const n = +x[1] || 2; if (g.p.ps !== n) { g.p.ps = n; g.p.pt = 0; } g.p.pt += dt; g.p.pf = 0.5; if (g.p.act < 0.5) g.p.do('pesca', 'vara', 5); this.linha(g, x, dt); } else if (k === 'g') { if (g.p.act < 0.3) g.p.do('ergue', '', 2); } else if (k === 't' && (g.p.act <= 0 || g.p.actK === 'carrega')) { g.p.act = 0.3; g.p.actK = 'carrega'; }
  },
  muda(g, a, x) {
    const p = g.p; if (a[0] === 'p' && x[0] !== 'p') { p.act = 0.01; p.ps = 0; if (g.ln) g.ln.visible = g.bo.visible = false; } if (a[0] === 'g' || a[0] === 't') { p.leva(null); p.act = 0; } if (a[0] === 'c' || a[0] === 's') { p.sit = false; p.body.position.y = 0; } if (a[0] === 's') { p.g.rotation.set(0, p.ry, 0, 'XYZ'); if (g.bl) g.bl.v = g.ba || 0; g.bl = null; } if (x[0] === 's') { g.bt = 0; p.g.rotation.order = 'YXZ'; }
    if (x[0] === 'g' && PEIXE[x.slice(1)]) { p.leva(this.peixe(x.slice(1)), 1); p.do('ergue', '', 2); } else if (x[0] === 't') p.leva(this.pratos(x.slice(1).split(',').map(q => q === 's' ? 'suco' : q === 'p' ? 'pf' : (RECEITAS[parseInt(q, 36)] || { id: 'pf' }).id).slice(0, 4)));
  },
  // a outra pessoa sentada em um banco, ou no balanço
  senta(g, x, dt) {
    const q = x.slice(1).split(',').map(Number); if (!g.vis || q.length < 4 || !q.every(Number.isFinite) || Math.abs(q[0]) > 200 || Math.abs(q[1]) > 200 || Math.abs(q[2]) > 150) return; const p = g.p, r = p.ry; let X = g.x + q[0] / 50, Y = q[2] / 50, Z = g.z + q[1] / 50, a = 0; if (q[3]) { g.bt = (g.bt || 0) + dt; if (!g.bl || !Quintal.bal.includes(g.bl)) { let bd = 0.7; g.bl = null; for (const m of Quintal.bal) { const w = m.m.getWorldPosition(new THREE.Vector3()), d = dist(w.x, w.z, X, Z); if (d < bd) { bd = d; g.bl = m; } } } a = Math.sin(g.bt * 2.45) * Math.min(0.62, g.bt * 0.13); g.ba = a; if (g.bl) g.bl.m.rotation.x = -a; Y += 1.5 * (1 - Math.cos(a)); X += Math.sin(r) * Math.sin(a) * 1.5; Z += Math.cos(r) * Math.sin(a) * 1.5; }
    p.sit = true; p.g.position.set(X, Y, Z); p.g.rotation.x = -a * 0.7; p.anim(dt, 0); if (q[3]) p.lL.rotation.x = p.lR.rotation.x = -1.2 - Math.cos(g.bt * 2.45) * 0.35;
  },
  some(g) { for (const m of [g.bo, g.ln]) if (m) { scene.remove(m); if (m === g.ln) m.geometry.dispose(); } g.bo = g.ln = null; if (P.caro === g.u) this.desce(); if (this.du && this.du.u === g.u) this.du = null; this.sumiu(g.u); },
  peixe: id => { const p = PEIXE[id]; return Gesto.figura(42, 24, x => pintaPeixe(x, p, Math.round((42 - p.L - 6) / 2), Math.round((24 - p.H - 6) / 2))); },
  linha(g, x, dt) {
    const q = x.slice(1).split(',').map(Number), st = q[0], X = q[1] / 10, Z = q[2] / 10; if (!(st > 0) || !Number.isFinite(X) || !Number.isFinite(Z) || dist(X, Z, g.x, g.z) > 6) return; if (!g.bo) { g.bo = mesh(geo('boia'), MAT.std, false); g.ln = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(27), 3)), new THREE.LineBasicMaterial({ color: 0xffffff })); g.ln.frustumCulled = false; scene.add(g.bo, g.ln); g.pt = 0; }
    if (g.ps !== st) { if (st === 2 && g.ps === 1) spark(X, WATER_Y + 0.1, Z, [0xffffff, 0xa8e0f4], 6, { s: 1, up: 1.4, r: 0.06, l: 0.45 }); g.ps = st; g.pt = 0; } g.pt += dt; const t = g.pt, b = g.bo.position; let y = WATER_Y + 0.06; if (st === 1) { const k = Math.min(1, t / 0.55); b.set(lerp(g.x, X, k), lerp(1.4, WATER_Y, k) + Math.sin(k * Math.PI) * 1.5, lerp(g.z, Z, k)); } else { b.set(X + (st === 4 ? Math.sin(t * 9) * 0.12 : 0), y + (st === 2 ? Math.sin(t * 3) * 0.02 : st === 3 ? -0.16 + Math.sin(t * 30) * 0.03 : -0.1), Z); if (st > 2 && (g.pf = (g.pf || 0) - dt) < 0) { g.pf = 0.25; spark(b.x, WATER_Y + 0.08, Z, [0xffffff, 0xa8e0f4], 3, { s: 1, up: 1.2, r: 0.05, l: 0.4 }); } }
    g.bo.visible = g.ln.visible = true; Pesca.fio(g.ln, b, g.p.tool, st === 4 ? 0.05 : st === 3 ? 0.08 : 0.42);
  },
  // ---------- carona ----------
  guia(id) { if (Vivo.on) for (const u in Vivo.on.G) if (Vivo.on.G[u].veh === id) return Vivo.on.G[u]; return null; },
  perto() { if (!this.on() || Dentro.on) return ''; for (const u in Vivo.on.G) { const g = Vivo.on.G[u], s = g.veh && S.veh[g.veh]; if (s && cars[g.veh] && VEH_BY[g.veh].kind !== 'maq' && Math.abs(cars[g.veh].v) < 2.6 && !(cars[g.veh].y > 1.2) && dist(P.x, P.z, s.x, s.z) < (GRANDE[g.veh] ? 3.6 : 2.5)) return g.veh; } return ''; },
  sobe(id) {
    const g = this.guia(id), c = cars[id]; if (!g || !c || P.veh) return; if (VEH_BY[id].kind === 'maq') { toast('Aqui só cabe quem dirige.'); return; } if (Object.values(Vivo.on.G).filter(q => q.car === id).length >= this.cabem(id)) { toast('Não cabe mais ninguém.'); return; } if (Math.abs(c.v) > 2.6 || c.y > 1.2) { toast(c.y > 1.2 ? 'Espere pousar.' : 'Espere parar.'); return; }
    stopAll(); if (Pesca.st) Pesca.para(); if (Carga.mao) Carga.solta(); P.veh = id; P.caro = g.u; this.ct = 0; Embarca.sobe(id, assento(id, 1)); P.body.sit = P.body.g.visible = !!assento(id, 1); P.v = 0; Snd.play(id === 'bike' ? 'sino' : 'porta'); buzz(12); if (id !== 'bike') Snd.engine(true); Ev.emit('veh'); if (!this.ja1) { this.ja1 = 1; toast('Carona com ' + g.nm + '!'); }
  },
  desce(mudo) {
    const id = P.veh, v = S.veh[id], c = cars[id], de = c && Embarca.de(id); P.caro = ''; P.veh = null; P.body.sit = false; P.body.g.visible = true; P.body.body.position.y = 0; Snd.engine(false); if (v && c) { for (let r = MONTA[id] ? 0.9 : GRANDE[id] ? 1.9 : 1.35, n = 0; n < 48; n++) { const a = v.ry - Math.PI / 2 + n * TAU / 16, d = r + (n >> 4) * 0.8, x = v.x + Math.sin(a) * d, z = v.z + Math.cos(a) * d; if (!blocked(x, z, 0.3)) { P.x = x; P.z = z; break; } } if (blocked(P.x, P.z, 0.27)) [P.x, P.z] = Sitio.perto(P.x, P.z); Embarca.desce(id, de); } if (!mudo) Snd.play('porta'); Ev.emit('veh');
  },
  // no lugar de dirigir: quem está de carona acompanha
  leva(dt) { const id = P.veh, g = Vivo.on && Vivo.on.G[P.caro], v = S.veh[id], c = cars[id]; if (!g || !v || !c) { this.desce(); return; } if (g.veh !== id) { const n = performance.now(); if (!this.ct) this.ct = n; else if (n - this.ct > 450) { this.desce(); return; } } else this.ct = 0; P.x = v.x; P.z = v.z; P.ry = v.ry; P.v = Math.abs(c.v || 0); Snd.rpm(P.v / VEH_BY[id].sp); const m = assento(id, this.vagaDe(id, Fio.u)); if (m) { senta(P.body.g, m, c.g.position.x, 0, c.g.position.z, c.g.rotation.y); P.body.anim(dt, 0); } },
  // quem está pulando de carona em um helicóptero no ar não salta no vazio
  podeDescer() { const c = cars[P.veh]; if (c && c.y > 1.2) { toast('Espere pousar.'); return false; } if (c && Math.abs(c.v) > 3.4) { toast('Peça para parar.'); return false; } return true; },
  // ---------- pesca de dupla: às vezes, o mesmo peixe grande morde as duas linhas ----------
  aoLado() { if (!this.on()) return null; for (const u in Vivo.on.G) { const g = Vivo.on.G[u], q = /^p2,(-?\d+),(-?\d+)$/.exec(g.ex || ''); if (q && g.vis && dist(+q[1] / 10, +q[2] / 10, Pesca.a[0], Pesca.a[1]) < 8) return g; } return null; },
  belisca() { // a minha boia afundou
    const n = performance.now(), g = this.aoLado(); if (!g || n < this.pn || (S.st.peixes || 0) < 2 || Math.random() > (this.sorte || 0.4)) return; this.pn = n + 45000; const L = [Pesca.sorteia(), Pesca.sorteia(), Pesca.sorteia()].sort((a, b) => b.v - a.v); this.du = { u: g.u, nm: g.nm, ini: 1, id: L[0].id, pr: 0.34, ok: 0, n: ++this.n, em: n }; this.diz('p', [uid(), 'm', L[0].id]);
  },
  pesca(u, [, k, a, b]) {
    const D = this.du, g = Vivo.on.G[u]; if (!g) return; if (k === 'm') { if (Pesca.st !== 2 || !PEIXE[a] || D || dist(g.x, g.z, P.x, P.z) > 14) { this.diz('p', [uid(), 'x']); return; } this.du = { u, nm: g.nm, ini: 0, id: a, pr: 0.34, ok: 0, em: performance.now() }; Pesca.morde(); return; }
    if (!D || D.u !== u) return; D.em = performance.now(); if (k === 'f') D.ok = 1; else if (k === 'l') { D.ok = 1; D.pr = clamp(+a || 0, 0, 1.6); D.dn = !!b; } else if (k === 'x') this.so(); else if (k === 'e') { Pesca.para('O peixe escapou de vocês dois. Tentem de novo!'); P.body.sente('triste', 1.6); Snd.play('erro'); } else if (k === 'v') this.ganhou(clamp(+a || 0, 1, 400));
  },
  so() { const D = this.du; if (!D) return; this.du = null; Pesca.carinha(); if (Pesca.st === 4) toast('Agora é só a sua linha.'); },
  puxou() { if (this.du) this.diz('p', [uid(), 'f']); },
  // a força das duas linhas juntas. Devolve quanto falta, ou nada se já acabou
  junta(pr, dn, dt) {
    const D = this.du, n = performance.now(); if (!D.ok && Pesca.t > 2.6) { this.so(); return pr; } if (D.ok && n - D.em > 5000) { this.so(); return pr; } if ((D.t = (D.t || 0) - dt) < 0) { D.t = 0.2; this.diz('p', [uid(), 'l', Math.round(pr * 100) / 100, dn ? 1 : 0]); } if (!D.ok) return Math.max(0.05, pr); const c = (pr + D.pr) / 2; Pesca.carinha(); if (D.ini) return c <= 0.01 ? 0 : c; return clamp(c, 0.02, 0.99); // quem decide é o aparelho de quem sentiu primeiro
  },
  perdeu() { const D = this.du; if (!D) return; this.du = null; this.diz('p', [uid(), D.ini && Pesca.st === 4 ? 'e' : 'x']); },
  venceu(cm) { const D = this.du; this.du = null; this.diz('p', [uid(), 'v', cm]); stat('dupla', 1); return D; },
  ganhou(cm) { const D = this.du, p = PEIXE[D.id]; this.du = null; Pesca.para(); Snd.play('nivel'); buzz([20, 30, 40]); P.body.do('palmas', '', 1.9); P.body.sente('feliz', 3); spark(P.x, 1.7, P.z, [0xffe27a, 0xffffff, 0xa8e0f4], 20, { s: 2.2, up: 3, r: 0.07, l: 0.9 }); setTimeout(() => { if (mode === 'play') sheet(Gesto.ficha({ tag: 'Pescaram juntos!', cl: 'pei', im: `<img alt="" src="${fotoPeixe(p.id)}">`, nm: p.nm, tx: `${cm} cm. ${D.nm} decide o que fazer com ele.`, bt: '<button class="btn go" data-s="x">Que peixe!</button>' }), { c: 'fala', keep: 1 }); }, 1300); },
};
