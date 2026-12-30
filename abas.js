// Navegação por abas (#grupos, #saresp, #cruzamento, #inse, #pei, #matrizes) com etapa compartilhada
(function () {
  'use strict';
  var NOMES = ['grupos', 'saresp', 'cruzamento', 'inse', 'pei', 'matrizes'], etapa = '5EF';
  // etapas que cada aba oferece
  var ETS = { cruzamento: ['5EF', '9EF', 'TODAS'], grupos: ['5EF', '9EF', '3EM', 'TODAS'], saresp: ['2EF', '5EF', '9EF', 'TODAS'], inse: ['5EF', '9EF', '3EM', 'TODAS'], pei: ['5EF', '9EF', '3EM'], matrizes: [] };
  function $(id) { return document.getElementById(id); }
  function mostra() {
    var aba = location.hash.slice(1); if (NOMES.indexOf(aba) < 0) aba = 'grupos';
    NOMES.forEach(function (n) { $('t-' + n).hidden = n !== aba; });
    document.querySelectorAll('#abas a').forEach(function (a) { if (a.hash === '#' + aba) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    var at = document.querySelector('#abas [aria-current]'); if (at) $('abas').scrollLeft = at.offsetLeft - $('abas').offsetLeft - 16;
    $('etapas').hidden = aba === 'matrizes'; $('jornada').hidden = aba === 'matrizes' || aba === 'pei';
    document.querySelectorAll('#seg-jor button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.j === window.JOR.atual); });
    var e = ETS[aba].indexOf(etapa) < 0 ? '5EF' : etapa;
    document.querySelectorAll('#seg-etapa button').forEach(function (b) { b.hidden = ETS[aba].indexOf(b.dataset.v) < 0; b.setAttribute('aria-pressed', b.dataset.v === e); });
    if (window.ABAS[aba]) window.ABAS[aba](e);
  }
  document.querySelectorAll('#seg-etapa button').forEach(function (b) { b.addEventListener('click', function () { etapa = b.dataset.v; mostra(); }); });
  window.JOR.muda = function (j) { window.JOR.atual = j; mostra(); };
  document.querySelectorAll('#seg-jor button').forEach(function (b) { b.addEventListener('click', function () { window.JOR.muda(b.dataset.j); }); });
  window.addEventListener('hashchange', mostra);
  // ---------- matrizes de referência ----------
  function matrizHtml(abre) {
    var MZ = window.MATRIZ; if (!MZ) return '';
    var et = { '5EF': '5º ano do Ensino Fundamental', '9EF': '9º ano do Ensino Fundamental', '3EM': '3ª série do Ensino Médio' }, cp = { LP: 'Língua Portuguesa', MT: 'Matemática' }, h = '';
    ['5EF', '9EF', '3EM'].forEach(function (e) { ['LP', 'MT'].forEach(function (c) {
      var n = 0; MZ[e][c].forEach(function (t) { n += t[1].length; });
      h += '<details class="hab"' + (abre === e + c ? ' open' : '') + '><summary><b>' + cp[c] + ', ' + et[e] + '</b> <span class="muted">· ' + n + ' descritores</span></summary>';
      MZ[e][c].forEach(function (t, i) {
        h += '<p class="eixo">' + ['I', 'II', 'III', 'IV', 'V', 'VI'][i] + '. ' + t[0] + '</p><ul>' + t[1].map(function (d) { return '<li><b>' + d[0] + '</b> ' + d[1] + '</li>'; }).join('') + '</ul>';
      });
      h += '</details>';
    }); });
    return h;
  }
  document.getElementById('m-corpo').innerHTML = matrizHtml();
  mostra();
})();
