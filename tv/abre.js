'use strict';
// ============================================================
// abre.js — a primeira página do aplicativo da televisão: confere a internet e abre o jogo publicado.
// O jogo vem sempre do endereço de verdade, então as novidades chegam sozinhas, sem instalar o aplicativo de novo.
// ============================================================
(function () {
  var JOGO = 'https://drfrastrone-bot.github.io/Terrinha/?app=1', vez = 0, indo = false;
  function $(i) { return document.getElementById(i); }
  function avisa(t, p, b) { $('t').textContent = t; $('p').textContent = p; $('b').textContent = b; document.body.className = 'sem'; $('b').focus(); }
  function sai() { try { tizen.application.getCurrentApplication().exit(); } catch (e) { } }
  // teclas coloridas e de canal, para os controles remotos que têm. As setas, OK e Voltar já chegam sozinhas
  function teclas() { ['ColorF0Red', 'ColorF1Green', 'ColorF2Yellow', 'ColorF3Blue', 'ChannelUp', 'ChannelDown'].forEach(function (k) { try { tizen.tvinputdevice.registerKey(k); } catch (e) { } }); }
  function procura() {
    if (indo) return; indo = true; document.body.className = ''; var x = new XMLHttpRequest(), feito = false;
    function fim(ok) { if (feito) return; feito = true; indo = false; if (ok) { location.href = JOGO; return; } if (++vez % 3) setTimeout(procura, 1500); else avisa('Sem internet', 'Confira a conexão da televisão e tente de novo.', 'Tentar de novo'); }
    x.open('GET', JOGO + '&x=' + Date.now()); x.timeout = 12000; x.onload = function () { fim(x.status === 200); }; x.onerror = x.ontimeout = function () { fim(false); }; x.send();
  }
  // o jogo voltou para cá: a pessoa escolheu sair. Se a televisão não fechar, sobra o botão de abrir outra vez
  function voltou() { sai(); setTimeout(function () { avisa('Até logo!', 'Sua fazenda está guardada.', 'Abrir de novo'); }, 1200); }
  addEventListener('keydown', function (e) { if (e.keyCode === 10009) sai(); else if (e.keyCode === 13 && document.body.className === 'sem') { e.preventDefault(); procura(); } });
  $('b').addEventListener('click', procura); teclas();
  addEventListener('pageshow', function (e) { indo = false; if (e.persisted || performance.navigation && performance.navigation.type === 2) voltou(); else procura(); });
})();
