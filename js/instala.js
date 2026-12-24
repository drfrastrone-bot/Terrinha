'use strict';
// ============================================================
// instala.js — o jogo na tela de início, com ícone próprio, tela inteira e abrindo sem internet (sw.js guarda os arquivos)
// No iPhone, o ícone guarda o endereço que está aberto e começa com a memória vazia. Por isso, enquanto o passo a passo está na tela,
// o endereço leva o link da fazenda: o ícone novo já abre na fazenda certa.
// ============================================================
const Instala = {
  ios: /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), pede: null,
  dentro: () => navigator.standalone === true || matchMedia('(display-mode: standalone),(display-mode: fullscreen)').matches && !document.fullscreenElement,
  pode() { return !window.claude && location.protocol === 'https:' && !this.dentro() && (this.ios ? Nuvem.on && !!Nuvem.vez : !!this.pede || Stage.touch); }, // no iPhone, só depois que a fazenda subiu: sem o link, o ícone abriria vazio
  linha() { return this.pode() ? `<button class="row" data-a="instala"><div class="tx"><b>Colocar na tela de início</b><span>Abre como aplicativo, até sem internet</span></div>${svg('seta')}</button>` : ''; },
  async abre() {
    if (this.pede) { const e = this.pede; this.pede = null; try { e.prompt(); await e.userChoice; } catch (x) { } return; }
    const L = this.ios ? [['compart', 'Toque em Compartilhar', 'O quadrado com a seta para cima, no Safari'], ['mais', 'Adicionar à Tela de Início', 'Role a lista até achar'], ['casa', 'Abra pelo ícone novo', 'O jogo ocupa a tela inteira']] : [['baixo', 'Abra o menu do navegador', 'Os três pontinhos, no alto'], ['mais', 'Adicionar à tela inicial', 'Ou Instalar aplicativo'], ['casa', 'Abra pelo ícone novo', 'O jogo ocupa a tela inteira']];
    const poe = this.ios && Nuvem.on && Nuvem.vez; if (poe) { saveCloud(true); try { history.replaceState(null, '', location.pathname + location.search + '#f=' + Nuvem.chave); } catch (e) { } }
    sheet(`<div class="cpt"><h2>Terrinha na tela de início</h2><ol class="ins">${L.map(([i, t, x]) => `<li>${svg(i)}<div><b>${t}</b><span>${x}</span></div></li>`).join('')}</ol><button class="btn go" data-s="x">Entendi</button></div>`, { c: 'xl' });
    if (poe) { const t = setInterval(() => { if (sheetOn) return; clearInterval(t); try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { } }, 400); }
  },
};
addEventListener('beforeinstallprompt', e => { e.preventDefault(); Instala.pede = e; });
// no iPhone o manifesto fica de fora: sem ele, o ícone guarda o endereço aberto, com o link da fazenda
if (!window.claude && !Instala.ios && /^https?:$/.test(location.protocol)) { const l = document.createElement('link'); l.rel = 'manifest'; l.href = 'manifest.webmanifest'; document.head.appendChild(l); }
if (!window.claude && 'serviceWorker' in navigator && /^https?:$/.test(location.protocol)) addEventListener('load', () => setTimeout(() => navigator.serviceWorker.register('sw.js').catch(() => { }), 3000));
