'use strict';
// ============================================================
// socorro.js — quando o aparelho tira a imagem do jogo
// Celular com pouca memória livre, o iPhone principalmente, às vezes desliga o desenho em 3D de uma página, ou não deixa começar. Antes, a tela parava em um aviso e não havia o que fazer.
//   Na abertura: espera a página aparecer e pede a imagem várias vezes, com calma. Não veio: recarrega sozinho, duas vezes. Ainda não: um cartão diz o que fazer e tem um botão
//   Durante o jogo: salva na hora, cobre a tela, recarrega e volta sozinho para a fazenda
// A fazenda nunca corre risco: na abertura, ela ainda nem foi lida; no jogo, é salva antes de tudo
// No sessionStorage: vale-socorro (quantas vezes a abertura falhou seguidas), vale-volta (voltar direto para a fazenda) e vale-vivo (a última vez em que o jogo estava andando)
// No localStorage: vale-imagem (quantas vezes aconteceu e as últimas, para aparecer em Ajustes)
// ============================================================
const Socorro = {
  cai: 0, sai: 0, foi: 0, gl: null, ini: Date.now(), A: { alpha: true, depth: false, stencil: false, antialias: false, premultipliedAlpha: true, preserveDrawingBuffer: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: false },
  ss(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); if (v === null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (e) { } return null; },
  espera: ms => new Promise(r => setTimeout(r, ms)),
  vista() { return document.hidden ? new Promise(r => { const f = () => { if (document.hidden) return; document.removeEventListener('visibilitychange', f); setTimeout(r, 250); }; document.addEventListener('visibilitychange', f); }) : Promise.resolve(); },
  diz(t) { const e = $('boot-t'); if (e && e.textContent !== t) e.textContent = t; },
  // ---------- na abertura ----------
  // pede o desenho em 3D com os mesmos ajustes do jogo: quem pede depois (initGfx) recebe este mesmo
  async abre() {
    for (let i = 0; i < 6; i++) {
      await this.vista(); let g = null; try { g = cv.getContext('webgl2', Object.assign({}, this.A, i > 2 ? { powerPreference: 'default' } : {})); } catch (e) { }
      if (g && !g.isContextLost()) { this.gl = g; cv.addEventListener('webglcontextlost', e => { e.preventDefault(); this.perdeu(); }); return true; }
      if (g || typeof WebGL2RenderingContext === 'undefined') break; // veio já perdido: esta tela não serve mais, só recarregando. Ou o aparelho é antigo demais
      if (i === 1) this.diz('Preparando a imagem'); await this.espera(300 + i * 220);
    }
    return false;
  },
  // não deu: recarrega sozinho e, na terceira vez, mostra o cartão
  falhou() {
    if (this.sai) return; if (typeof WebGL2RenderingContext === 'undefined') { this.cartao(1); return; } const n = +this.ss('vale-socorro') || 0; if (!this.cai) this.nota('abrir'); this.cai = 1; if (n > 1) { this.cartao(); return; }
    this.ss('vale-socorro', n + 1); this.diz('A imagem não veio. Tentando de novo'); setTimeout(() => this.vista().then(() => this.recarrega()), 1200 + n * 1800);
  },
  recarrega() { if (this.sai) return; this.sai = 1; this.solta(); location.reload(); },
  // a página que sai devolve logo a memória da imagem: no iPhone, a página nova já começa enquanto a velha ainda ocupa a dela
  solta() { for (const r of [typeof R3 === 'undefined' ? null : R3, Thumb.r]) try { const e = r && r.getContext().getExtension('WEBGL_lose_context'); if (e) e.loseContext(); } catch (e) { } },
  cartao(velho) {
    const el = $('boot'), casa = navigator.standalone || matchMedia('(display-mode: standalone)').matches; if (Abre.t) clearInterval(Abre.t); this.ss('vale-volta', null); this.cobre(); el.classList.add('soc'); el.classList.toggle('baixa', el.clientHeight < 400); let b = el.querySelector('.sccr'); if (b) b.remove(); b = document.createElement('section'); b.className = 'sccr';
    b.innerHTML = velho ? `<h2>Este aparelho não abre o Terrinha</h2><p>O navegador dele é de antes das imagens que o jogo usa. Atualize o sistema ou tente em outro aparelho.</p>` : `<h2>O aparelho não liberou a imagem</h2><p><b>Sua fazenda está guardada.</b> Quase sempre é falta de memória livre, e isto resolve:</p><ol><li>Feche o Terrinha por completo, na tela dos aplicativos abertos.</li><li>Feche também os outros aplicativos.</li><li>Abra o Terrinha de novo. Se não voltar, desligue e ligue o aparelho.</li></ol>${casa ? '<p class="nao">Não apague o ícone da tela de início: a fazenda mora nele.</p>' : ''}<button class="btn go" type="button">Tentar de novo</button>`;
    el.appendChild(b); const q = b.querySelector('button'); if (q) { q.onclick = () => { this.ss('vale-socorro', 1); this.recarrega(); }; try { q.focus(); } catch (e) { } }
  },
  // ---------- durante o jogo ----------
  perdeu() {
    if (this.cai || this.sai) return; this.cai = 1; const jogo = typeof mode !== 'undefined' && mode !== 'boot' && !!S; this.nota(jogo && mode !== 'title' ? 'jogo' : 'abrir');
    if (!jogo) return; // ainda abrindo: quem cuida é boot()
    if (mode === 'title') { this.cobre(); this.falhou(); return; } try { if (S.made) { saveLocal(); saveCloud(true); } } catch (e) { } try { Mini.guarda(); } catch (e) { } try { Snd.engine(false); } catch (e) { }
    const dentro = S.made && !Porta.fora() && !Visita.on, q = this.quedas(); this.diz(dentro ? 'A imagem caiu. A fazenda está salva, já voltamos' : 'A imagem caiu. Já voltamos'); this.cobre();
    if (q > 3) { this.cartao(); return; } this.vista().then(() => setTimeout(() => { if (dentro && q < 3) this.ss('vale-volta', Date.now()); this.recarrega(); }, 900)); // com o jogo atrás de outro aplicativo, só quando a pessoa voltar
  },
  // a mesma tela da abertura, por cima de tudo
  cobre() { const el = $('boot'); el.style.zIndex = 9999; if (Abre.cv && !Abre.cv.parentNode) el.querySelector('div').appendChild(Abre.cv); el.classList.remove('off'); },
  // quantas vezes a imagem caiu nos últimos dez minutos
  quedas() { const L = this.lista(); return L.L.filter(q => q[1] === 'jogo' && Date.now() - q[0] < 600000).length; },
  // o sistema também pode fechar a página inteira, sem avisar, e abrir de novo. Se o jogo estava andando segundos atrás, a pessoa volta direto
  vivo() { if (!Stage.touch || this.sai || this.cai || document.hidden || !S || !S.made || mode === 'title' || mode === 'boot' || Porta.fora() || Visita.on) { this.ss('vale-vivo', null); return; } this.ss('vale-vivo', Date.now()); },
  morreu() { const v = +this.ss('vale-vivo') || 0; this.ss('vale-vivo', null); if (!v || Date.now() - v > 90000 || Date.now() < v) return false; this.nota('pagina'); return this.lista().L.filter(q => q[1] !== 'abrir' && Date.now() - q[0] < 600000).length < 3; },
  // chamada na abertura, com a fazenda já lida: diz se a pessoa vai direto para dentro. Nesse caso, a tela de espera fica até ela chegar
  quer() { const t = +this.ss('vale-volta') || 0, m = this.morreu(); this.ss('vale-volta', null); return !!((t && Date.now() - t < 120000) || m) && !!S.made && !Cofre.mal; },
  async entra() {
    if (Login.on && Login.vendo && navigator.onLine !== false) await Promise.race([Login.vendo, this.espera(3500)]); try { if (mode === 'title' && !sheetOn && !this.cai && S.made) enter(); } catch (e) { console.error(e); }
    setTimeout(() => { if (!this.cai) $('boot').classList.add('off'); }, 500);
  },
  // ---------- o que já aconteceu neste aparelho ----------
  lista() { const o = readLocal('vale-imagem'); return o && Array.isArray(o.L) && +o.n >= 0 ? { n: +o.n, L: o.L.filter(q => Array.isArray(q) && +q[0] > 0).slice(-6) } : { n: 0, L: [] }; },
  nota(k) { const o = this.lista(); o.n++; o.L.push([Date.now(), k, Math.round((Date.now() - this.ini) / 60000)]); o.L = o.L.slice(-6); try { localStorage.setItem('vale-imagem', JSON.stringify(o)); } catch (e) { } },
  // a linha de Ajustes: só aparece se já aconteceu alguma vez
  linha() {
    const o = this.lista(), u = o.L[o.L.length - 1]; if (!u) return ''; const d = new Date(u[0]), z = n => (n < 10 ? '0' : '') + n, q = u[1] === 'abrir' ? 'ao abrir' : u[2] < 1 ? 'logo ao entrar' : `depois de ${u[2]} ${u[2] === 1 ? 'minuto' : 'minutos'}`;
    return `<p class="tip">O aparelho já tirou a imagem do jogo ${o.n === 1 ? 'uma vez' : o.n + ' vezes'}. A última foi em ${z(d.getDate())}/${z(d.getMonth() + 1)}, às ${z(d.getHours())}:${z(d.getMinutes())}, ${q}.</p>`;
  },
  olha() { // há aparelho que tira a imagem sem avisar
    if (document.hidden) return; if (this.foi && Date.now() - this.foi > 1500) { this.foi = this.sai = 0; this.recarrega(); return; } // disse que ia fechar e continuou aqui, já sem a imagem
    if (this.gl && !this.cai && !this.sai && this.gl.isContextLost()) this.perdeu(); if (Date.now() - this.ini > 25000 && !this.cai && mode !== 'boot') this.ss('vale-socorro', null);
  },
  comeca() {
    if (this.ss('vale-volta')) this.diz('Voltando para a fazenda'); setInterval(() => { this.vivo(); this.olha(); }, 2000); document.addEventListener('visibilitychange', () => { this.vivo(); this.olha(); });
    addEventListener('pagehide', e => { this.ss('vale-vivo', null); if (!e.persisted) { this.foi = Date.now(); this.sai = 1; this.solta(); } });
  },
};
Socorro.comeca();
