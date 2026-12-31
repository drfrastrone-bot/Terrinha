'use strict';
// ============================================================
// nublado.js: o tempo muda aos poucos, e dá para ver chegar
//   Antes da chuva, uma sombra de nuvem atravessa o vale, o vento cresce, as folhas correm, os passarinhos somem e troveja longe. Depois vêm poucos pingos, e só então a chuva cheia
//   Na hora de abrir, a chuva rareia, a borda da nuvem vai embora pelo outro lado e o sol volta em raios
//   f: quanto o céu fechou, de 0 a 1 · v: a força do vento a mais · S.rain continua sendo a chuva que rega (js/state.js). Nada disto é salvo
//   As luzes de postes e janelas acendem uma de cada vez: ACENDE, a conta que todos os desenhos de luz usam
// ============================================================
const ACENDE = 'float acd(vec2 p,float n){ float t=.34+.24*sin(p.x*.37+p.y*.23), k=clamp((n-t)/.07+.3,0.,1.); return k>=1.?n:k<=0.?0.:n*k*step(.3,fract(k*2.7)); }';
const Nublado = {
  f: -1, v: 0, q: 0, tr: 0, U: { value: new THREE.Vector3(-1, 0, 1) },
  // vai chover daqui a pouco? A chuva começa às 9 h (js/state.js), e o céu fecha uma hora antes
  vem: () => S.rainT > 0 || S.rain > 0.3 || (S.willRain && S.time > 8 && S.time < 9.5),
  passo(dt) {
    const fora = Cap.on || Avo.on || Visita.on; if (this.f < 0 || fora) { this.f = clamp(S.rain, 0, 1); this.q = this.f > 0.5 ? 1 : 0; this.v = 0; this.poe(); return; }
    const q = this.vem() ? 1 : 0; if (q !== this.q) { this.q = q; this.tr = 0; } this.f = clamp(this.f + (q ? dt / 11 : -dt / 12), 0, 1); const sopra = q ? smooth(0.08, 0.5, this.f) * (1 - S.rain * 0.5) : S.rain * 0.4; this.v += (sopra - this.v) * Math.min(1, dt * 0.9);
    U.wind.value = 1 + this.v * 1.25; if (q && !this.tr && this.f > 0.5 && S.rain < 0.2) { this.tr = 1; if (S.set.snd && !Dentro.on && Som.K) Som.trovao(); } this.poe();
  },
  // onde está a borda da nuvem e quanto ela escurece. Fechada por inteiro, quem escurece é a luz do dia
  poe() { const f = this.f; this.U.value.set(lerp(-0.4, 1.4, smooth(0, 1, this.q ? f / 0.8 : (1 - f) / 0.85)), f <= 0 ? 0 : 1 - 0.85 * smooth(0.65, 1, f), this.q ? 1 : -1); },
  // o quanto o céu está coberto, para a luz do dia e para os raios de sol
  luz: () => Math.max(S.rain, smooth(0.4, 1, Nublado.f) * 0.82), sol: () => Math.max(S.rain, smooth(0, 0.6, Nublado.f)),
};
