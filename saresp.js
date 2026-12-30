// Aba "Grupos no SARESP": mesma regra da aba de grupos do Saeb, aplicada ao SARESP 2025
(function () {
  'use strict';
  var JOR = window.JOR;
  var PUBLICO = 'https://desafiosai.github.io/painel-saeb-escolas/#saresp-';
  var D = window.SARESP, U = window.UT, ETS = ['2EF', '5EF', '9EF'], GS = ['atencao', 'inter', 'destaque'];
  var pct = U.pct, sinal = U.sinal, tag = U.tag, state = { etapa: '5EF', sort: 'idx', dir: -1 };
  function $(id) { return document.getElementById(id); }
  function nomeDe(c) { return PUBLICO ? '<a class="nome" href="' + PUBLICO + c + '">' + U.esc(U.nome[c]) + '</a>' : '<span class="nome">' + U.esc(U.nome[c]) + '</span>'; }

  D.linhas.forEach(function (r) {
    r.idx = (r.lp.adeq + r.mt.adeq) / 2;
    r.abm = (r.lp.ab + r.mt.ab) / 2;
    r.dvar = r.lp.dAdeq == null || r.mt.dAdeq == null ? null : (r.lp.dAdeq + r.mt.dAdeq) / 2;
    r.nFront = r.lp.nFront + r.mt.nFront;
    r.part = Math.min(r.lp.part, r.mt.part);
    r.aval = Math.min(r.lp.aval, r.mt.aval);
    r.alertas = [];
    if (r.dvar != null && r.dvar < 0) r.alertas.push('em queda');
    if (r.abm >= 25) r.alertas.push('Abaixo do Básico alto');
    if (r.part < 80) r.alertas.push('participação baixa');
    if (r.aval < 30) r.alertas.push('poucos avaliados');
  });
  ETS.forEach(function (et) { JOR.TODAS.forEach(function (j) { U.agrupa(JOR.so(D.linhas.filter(function (r) { return r.etapa === et; }), j)); }); });
  var saeb = {}; window.URE.linhas.forEach(function (r) { saeb[r.cod + r.etapa] = r; });

  function renderEtapa() {
    var et = state.etapa, rs = JOR.so(D.linhas.filter(function (r) { return r.etapa === et; })), por = { atencao: [], inter: [], destaque: [] };
    rs.forEach(function (r) { por[r.grupo].push(r); });
    $('s-frase').innerHTML = 'No ' + U.ETAPA[et] + ', <b>' + rs.length + '</b> ' + JOR.nome() + ' têm resultado no SARESP 2025. Em atenção prioritária e também em queda desde 2024: <b>' + por.atencao.filter(function (r) { return r.dvar != null && r.dvar < 0; }).length + '</b>.' + JOR.aviso(rs.length);
    var desc = { atencao: 'Terço inferior do índice entre as ' + JOR.nome() + '. Do menor para o maior.', inter: 'Terço do meio entre as ' + JOR.nome() + '. Do menor para o maior índice.', destaque: 'Terço superior do índice entre as ' + JOR.nome() + '. Do maior para o menor.' };
    $('s-cols').innerHTML = GS.map(function (g) {
      var l = por[g].slice().sort(function (a, b) { return g === 'destaque' ? b.idx - a.idx : a.idx - b.idx; });
      return '<section class="card grupo g-' + g + '"><div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px"><h2>' + U.GR[g][1] + '</h2><span class="conta num">' + l.length + '</span></div><p class="small muted">' + desc[g] + '</p><ul class="lista">' + l.map(function (r) {
        var s = selos(r.cod) + r.alertas.map(function (a) { return '<span class="tag alerta">' + a + '</span>'; }).join('');
        return '<li>' + nomeDe(r.cod) + '<div class="linha num"><span>Índice <b>' + pct(r.idx) + '</b></span><span>LP ' + pct(r.lp.adeq) + '</span><span>MT ' + pct(r.mt.adeq) + '</span><span>Variação ' + sinal(r.dvar) + '</span></div>' + (s ? '<div class="tags">' + s + '</div>' : '') + '</li>';
      }).join('') + '</ul></section>';
    }).join('');
    renderTabela(rs);
    var sem = D.sem2025.filter(function (x) { return x[1] === et && JOR.de(x[0]) === JOR.atual; });
    $('s-sem').innerHTML = sem.length ? 'Tiveram resultado em 2024 e não em 2025, e por isso não entram nos grupos: ' + sem.map(function (x) { return nomeDe(x[0]); }).join(', ') + '.' : 'Todas as ' + JOR.nome() + ' com resultado em 2024 nesta etapa também têm resultado em 2025.';
  }

  var COLS = [
    ['nome', 'Escola', function (r) { return U.nome[r.cod]; }],
    ['grupo', 'Grupo no SARESP', function (r) { return -r.pos; }],
    ['idx', 'Índice', function (r) { return r.idx; }],
    ['lpa', 'LP A+Av', function (r) { return r.lp.adeq; }],
    ['mta', 'MT A+Av', function (r) { return r.mt.adeq; }],
    ['dvar', 'Variação desde 2024 (p.p.)', function (r) { return r.dvar; }],
    ['lpab', 'LP AB', function (r) { return r.lp.ab; }],
    ['mtab', 'MT AB', function (r) { return r.mt.ab; }],
    ['lpm', 'Média LP (pts)', function (r) { return r.lp.media; }],
    ['mtm', 'Média MT (pts)', function (r) { return r.mt.media; }],
    ['nf', 'Na fronteira, LP + MT', function (r) { return r.nFront; }],
    ['part', 'Participação', function (r) { return r.part; }],
    ['pei', 'PEI', function (r) { return window.PEI[r.cod] || 0; }],
    ['saeb', 'Grupo no Saeb', function (r) { var s = saeb[r.cod + r.etapa]; return s ? -s.pos : null; }]
  ];
  function renderTabela(rs) {
    $('s-tab-titulo').textContent = 'Todas as ' + JOR.nome() + ' com resultado: ' + U.ETAPA[state.etapa] + ' (' + rs.length + ')';
    var cols = COLS.filter(function (c) { return c[0] !== 'saeb' || state.etapa !== '2EF'; });
    if (!cols.some(function (c) { return c[0] === state.sort; })) state.sort = 'idx';
    U.tabela($('s-tabela'), cols, ['grupo', 'pei', 'saeb'], rs, state, function (r) {
      var s = saeb[r.cod + r.etapa], tr = '<span class="muted">–</span>';
      return '<tr><td>' + nomeDe(r.cod) + '</td><td class="l">' + tag(r.grupo) + '</td><td class="num"><b>' + pct(r.idx) + '</b></td><td class="num">' + pct(r.lp.adeq) + '</td><td class="num">' + pct(r.mt.adeq) + '</td><td class="num">' + sinal(r.dvar) + '</td><td class="num">' + pct(r.lp.ab) + '</td><td class="num">' + pct(r.mt.ab) + '</td><td class="num">' + U.f1(r.lp.media) + '</td><td class="num">' + U.f1(r.mt.media) + '</td><td class="num">' + r.nFront + '</td><td class="num">' + (r.part < 80 ? '⚠ ' : '') + pct(r.part) + '</td><td class="l">' + (selos(r.cod) || tr) + '</td>' + (state.etapa === '2EF' ? '' : '<td class="l">' + (s ? tag(s.grupo) : tr) + '</td>') + '</tr>';
    });
  }

  function renderTodas() {
    var por = {}; JOR.so(D.linhas).forEach(function (r) { (por[r.cod] = por[r.cod] || {})[r.etapa] = r; });
    var n = function (c) { return Object.keys(por[c]).length; }, conta = function (c, g) { return ETS.filter(function (e) { return por[c][e] && por[c][e].grupo === g; }).length; };
    var cods = Object.keys(por).sort(function (a, b) { return conta(b, 'atencao') - conta(a, 'atencao') || conta(a, 'destaque') - conta(b, 'destaque') || U.nome[a].localeCompare(U.nome[b], 'pt-BR'); });
    var todas = function (g) { return cods.filter(function (c) { return conta(c, g) === n(c); }).length; };
    $('s-frase-todas').innerHTML = 'Das <b>' + cods.length + '</b> ' + JOR.nome() + ' com resultado no SARESP 2025, em atenção prioritária em todas as etapas avaliadas: <b>' + todas('atencao') + '</b>. Em destaque em todas: <b>' + todas('destaque') + '</b>.';
    $('s-matriz').tBodies[0].innerHTML = cods.map(function (c) {
      return '<tr><td>' + nomeDe(c) + ' ' + selos(c) + '</td>' + ETS.map(function (e) { var r = por[c][e]; return '<td class="l">' + (r ? tag(r.grupo) + ' <span class="muted num small">' + pct(r.idx) + '</span>' : '<span class="muted">–</span>') + '</td>'; }).join('') + '</tr>';
    }).join('');
  }
  window.ABAS.saresp = function (etapa) {
    state.etapa = etapa; var t = etapa === 'TODAS';
    $('s-v-etapa').hidden = t; $('s-v-todas').hidden = !t;
    $('s-crit').innerHTML = U.criterio('SARESP', t ? [] : JOR.so(D.linhas.filter(function (r) { return r.etapa === etapa; })), [
      ['em queda', 'A média das variações de Língua Portuguesa e Matemática entre 2024 e 2025 é negativa.'],
      ['Abaixo do Básico alto', '25% ou mais dos estudantes no nível Abaixo do Básico, na média dos dois componentes.'],
      ['participação baixa', 'Menos de 80% dos estudantes fizeram a prova.'],
      ['poucos avaliados', 'Menos de 30 estudantes avaliados: poucos deles já mudam bastante o percentual.']]);
    if (t) renderTodas(); else renderEtapa();
  };
})();
