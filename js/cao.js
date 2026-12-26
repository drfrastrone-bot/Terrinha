'use strict';
// ============================================================
// cao.js — como o cachorro chega. Quem começa do zero não ganha o Caramelo pronto: um cachorro sem dono ronda a fazenda,
// chega perto de quem tem paciência e, no outro dia, volta para ficar. Fazenda que já tem o cachorro continua igual.
// S.cac = [encontros, a partir de que dia ele aparece] · 0 ou ausente: ele já mora aqui
// ============================================================
const Cao = {
  on: null, // { st, t, q: parado há quanto tempo, r: já recuou, p: caminho, px, pz }
  LIM: 9, // quem não deu atenção até este dia acorda com ele dormindo na varanda
  comeca() { S.cac = [0, 2]; this.on = null; },
  pode: () => mode !== 'title' && S.made && !Visita.on && !Dentro.on && !Feira.on && !Cap.on && !Avo.on && !Duo.socio() && P.x < 36,
  some() { this.on = null; if (Dog.m) { Dog.m.visible = false; Dog.sp.visible = false; } Dog.happy = 0; Dog.path = null; },
  passo(dt) {
    if (!this.pode()) { this.some(); return; } if (!Array.isArray(S.cac) || !(S.cac[1] <= S.day + 3)) S.cac = [0, S.day]; if (S.day >= this.LIM && S.time >= 6 && S.time < 12 && !this.on && mode === 'play' && !sheetOn && !Manha.on && !Oficio.on && !Gesto.on && !Lenha.J && !Salao.on && !P.veh) { const c = Sitio.perto(...Sitio.pt('casa', 5.1, 4.8)); Dog.x = c[0]; Dog.z = c[1]; Dog.sit = 4; this.fica(1); return; }
    if (S.day < S.cac[1] || (this.on && this.on.d !== S.day)) { this.some(); return; } const o = this.on; if (!o) { if (S.time < 7.6 || S.time > 17 || S.rain > 0.3 || mode !== 'play' || P.veh || Manha.on) { this.some(); return; } this.vem(); return; }
    const D = Dog, d = dist(D.x, D.z, P.x, P.z), an = dist(P.x, P.z, o.px, o.pz) > dt * 0.8; o.px = P.x; o.pz = P.z; o.t += dt; D.t += dt; o.q = an || P.veh ? 0 : o.q + dt; let v = 0; if ((S.time >= 18 || S.rain > 0.5) && o.st !== 'sai' && o.st !== 'mao') this.embora();
    if (o.st === 'chega') { // vem de fora da tela e para a uma boa distância
      if (d > 7.2) v = this.anda(P.x, P.z, d > 14 ? 5.4 : 3, dt); if (d <= 7.2 || (o.t > 14 && Morada.visto(D.x, D.z))) { o.st = 'olha'; o.t = 0; this.avisa(); }
    } else if (o.st === 'olha') {
      if (d > 10) v = this.anda(P.x, P.z, 3.4, dt); else if (d < 3 && an && !o.r) { o.r = 1; o.st = 'recua'; o.t = 0; o.a = this.longe(4.2); Snd.play('latido'); toast('Ele é desconfiado. Fique sem andar um pouquinho, que ele vem.'); } else if (d < 8.5 && o.q > (o.r || d < 4 ? 0.9 : 2.2) && o.t > 1.5) { o.st = 'vem'; o.t = 0; }
    } else if (o.st === 'recua') { v = this.anda(o.a[0], o.a[1], 5.2, dt); if (dist(D.x, D.z, o.a[0], o.a[1]) < 0.5 || o.t > 2.4) { o.st = 'olha'; o.t = 0; } } else if (o.st === 'vem') { if (d > 1.25) v = this.anda(P.x, P.z, d > 4 ? 2.4 : 1.35, dt); else { o.st = 'perto'; o.t = 0; } if (d > 9) { o.st = 'olha'; o.t = 0; } } else if (o.st === 'perto') { if (d > 1.9) { o.st = 'vem'; o.t = 0; } } else if (o.st === 'mao') { if (o.t > 1.7) { if (S.cac[0]) { this.fica(); return; } S.cac = [1, S.day + 1]; toast('Ele cheirou a sua mão, abanou o rabo e foi embora. Acho que volta.'); saveLocal(); this.embora(); } } else if (o.st === 'sai') { v = this.anda(o.a[0], o.a[1], 4.6, dt); if (!Morada.visto(D.x, D.z) || o.t > 12) { this.some(); if (S.cac[1] <= S.day) S.cac = [S.cac[0], S.day + 1]; return; } }
    if (v) D.sit = 0; else { D.path = null; D.sit += dt; if (o.st !== 'sai') D.ry += angTo(D.ry, Math.atan2(P.x - D.x, P.z - D.z)) * Math.min(1, dt * 4); } D.m.visible = true; Dog.pinta(v, false, dt);
  },
  // ---------- andar ----------
  anda(tx, tz, v, dt) { const D = Dog; let gx = tx, gz = tz; if (D.path && D.path.length) { [gx, gz] = D.path[0]; if (dist(D.x, D.z, gx, gz) < 0.3) D.path.shift(); } const q = dist(D.x, D.z, gx, gz); if (q < 0.05) return 0; const x = D.x + (gx - D.x) / q * Math.min(q, v * dt), z = D.z + (gz - D.z) / q * Math.min(q, v * dt); D.ry += angTo(D.ry, Math.atan2(gx - D.x, gz - D.z)) * Math.min(1, dt * 10); if (blocked(x, z, 0.16)) { D.pc -= dt; if (D.pc <= 0) { D.pc = 0.8; D.path = findPath(D.x, D.z, tx, tz, 1.2); } return 0; } D.x = x; D.z = z; return v; },
  longe(r) { const a = Math.atan2(Dog.x - P.x, Dog.z - P.z); for (const k of [0, 0.5, -0.5, 1, -1, 1.5, -1.5]) { const x = Dog.x + Math.sin(a + k) * r, z = Dog.z + Math.cos(a + k) * r; if (!blocked(x, z, 0.3) && z < rz(x) - meiaRua(x) - 0.4) return [x, z]; } return [Dog.x, Dog.z]; }, // sem ir para o meio da estrada
  // entra e sai sempre pela beirada da tela, do lado da porteira
  beirada() { const h = gHalf(), w = PX.wide() / 2; for (const [a, b] of [[0.1, 1], [0.6, 1], [-0.5, 1], [1, 0.3], [-1, 0.3], [1, -0.4], [-1, -0.4]]) { const x = camX + a * (w + 1.2), z = camZ + b * (h + 3); if (x > FZ.x0 + 1 && x < 36 && z < rz(x) + 2 && z > FZ.z0 + 1 && !blocked(x, z, 0.3) && !this.visto(x, z)) return [x, z]; } return Sitio.perto(camX, camZ + h + 3); },
  visto: (x, z) => Morada.visto(x, z),
  vem() { const [x, z] = this.beirada(); if (!Dog.m) Dog.cria(); Object.assign(Dog, { x, z, path: null, pc: 0, sit: 0, happy: 0, ls: 0, rl: undefined }); this.on = { st: 'chega', d: S.day, t: 0, q: 0, r: 0, px: P.x, pz: P.z }; },
  embora() { const o = this.on; o.st = 'sai'; o.t = 0; o.a = this.beirada(); Dog.path = null; },
  avisa() { const o = this.on; if (o.av) return; o.av = 1; Som.perto('latido', Dog.x, Dog.z, 14, 0.7); if (S.cac[0]) toast('O cachorro de ontem voltou!'); else if (!S.seen.cac) { S.seen.cac = 1; message('cida', 'Tem um cachorro caramelo rondando a sua fazenda. Chegue devagar e fique sem andar um pouquinho, que ele vem.'); } },
  // ---------- o encontro ----------
  ctx() { const o = this.on; return S.cac && o && o.st === 'perto' && !P.veh ? { k: 'dog', t: S.cac[0] ? 'Dividir o pão' : 'Dar a mão', ic: S.cac[0] ? 'pata' : 'coracao' } : null; },
  toque() { const o = this.on; if (!o || o.st === 'sai' || o.st === 'mao') return; if (o.st === 'perto') { petDog(); return; } if (dist(P.x, P.z, Dog.x, Dog.z) > 4) goTo(Dog.x, Dog.z, 3.4); },
  afaga() { const o = this.on; if (!o || o.st !== 'perto') return; o.st = 'mao'; o.t = 0; P.path = null; P.ry = Math.atan2(Dog.x - P.x, Dog.z - P.z); P.body.alvo = 0.42; P.body.do('afaga', '', 1.4); P.body.sente('feliz', 1.8); buzz(14); Dog.happy = 1.4; Dog.sit = 0.1; if (S.cac[0]) { Snd.play('morde'); spark(Dog.x, 0.5, Dog.z, [0xe0b46a, 0xf6d9a0], 8, { s: 0.8, up: 1.4, r: 0.06, l: 0.7 }); } else Snd.play('fala'); },
  fica(so) {
    S.cac = 0; this.on = null; if (!Dog.m) Dog.cria(); Dog.m.visible = true; Dog.path = null; Dog.happy = so ? 0 : 1.4; S.seen.caramelo = 1; stat('pet', 1); Prosa.rede().seg.caramelo = 1; Snd.play('latido'); saveLocal(); const n = Dog.nome();
    sheet(`<div class="day unb"><small>${so ? 'Dormiu na varanda' : 'Um amigo novo'}</small><div class="unf">${img('m:caramelo')}</div><h2>${esc(n)}</h2><p>${so ? 'O cachorro que rondava a fazenda passou a noite na varanda e não quis mais ir embora.' : 'Ele comeu, deitou no seu pé e não foi mais embora. Acho que ele escolheu você.'} Gostou do nome?</p><div class="two"><button class="btn" data-s="nome">Escolher o nome</button><button class="btn go" data-s="x">Gostei</button></div></div>`, { f: k => { closeSheet(); if (k === 'nome') Dog.batiza(() => toast(`${Dog.nome()} abanou o rabo. Gostou!`)); } });
  },
};
Dog.ha = () => !!Dog.m && !(S && S.cac);
{ const p0 = petDog; petDog = () => { if (S.cac) Cao.afaga(); else p0(); }; }
// quem fala do cachorro espera ele chegar
{ const l0 = Viz.linha, d0 = Prosa.dia, v0 = Prosa.videos, s0 = Prosa.stories; Viz.linha = function (id) { let t = l0.call(this, id); for (let k = 0; k < 9 && S.cac && /Caramelo/.test(t); k++) t = l0.call(this, id); return t; }; const f = q => !(S.cac && q.w === 'caramelo'); Prosa.dia = function (d) { return d0.call(this, d).filter(f); }; Prosa.videos = function () { return v0.call(this).filter(f); }; Prosa.stories = function () { return s0.call(this).filter(f); }; }
