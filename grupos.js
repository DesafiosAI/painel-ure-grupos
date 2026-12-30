// Aba "Grupos por resultado"
(function () {
  'use strict';
  var JOR = window.JOR;
  var D = window.URE, PUBLICO = 'https://desafiosai.github.io/painel-saeb-escolas/#escola-';
  var ETAPA = { '5EF': '5º ano do Ensino Fundamental', '9EF': '9º ano do Ensino Fundamental', '3EM': 'Ensino Médio' };
  var GR = { atencao: ['▼ Atenção prioritária', 'Atenção prioritária'], inter: ['● Intermediário', 'Intermediário'], destaque: ['▲ Destaque', 'Destaque'] };
  var nome = {}; D.escolas.forEach(function (e) { nome[e[0]] = e[1]; });
  var state = { etapa: '5EF', sort: 'idx', dir: -1 };

  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function f1(x) { return x == null ? '–' : x.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }); }
  function pct(x) { return x == null ? '–' : f1(x) + '%'; }
  function sinal(x) { return x == null ? '<span class="muted">–</span>' : '<span class="' + (x > 0.05 ? 'up' : x < -0.05 ? 'down' : 'muted') + '">' + (x > 0.05 ? '▲ +' : x < -0.05 ? '▼ −' : '= ') + f1(Math.abs(x)) + '</span>'; }
  function media(a, b) { return a == null || b == null ? (a == null ? b : a) : (a + b) / 2; }

  // índice, alertas e grupo de cada escola em cada etapa
  D.linhas.forEach(function (r) {
    r.idx = (r.lp.adeq + r.mt.adeq) / 2;
    r.abm = (r.lp.ab + r.mt.ab) / 2;
    r.dvar = media(r.lp.dAdeq, r.mt.dAdeq);
    r.dsim = r.lp.dComp == null || r.mt.dComp == null ? null : r.lp.dComp + r.mt.dComp;
    r.nFront = r.lp.nFront + r.mt.nFront;
    r.alertas = [];
    if (r.dvar != null && r.dvar < 0) r.alertas.push('em queda');
    if (r.abm >= 25) r.alertas.push('Abaixo do Básico alto');
    if (r.dsim != null && r.dsim < 0) r.alertas.push('abaixo das comparáveis');
    if (r.part < 85) r.alertas.push('participação em risco');
  });
  ['5EF', '9EF', '3EM'].forEach(function (et) {
    JOR.TODAS.forEach(function (j) { window.UT.agrupa(JOR.so(D.linhas.filter(function (r) { return r.etapa === et; }), j)); });
  });
  function extra(r) { return selos(r.cod) + posicao(r.cod, r.etapa); }
  function tag(g) { return '<span class="tag ' + g + '">' + GR[g][0] + '</span>'; }
  function link(cod) { return '<a class="nome" href="' + PUBLICO + cod + '">' + esc(nome[cod]) + '</a>'; }

  function renderEtapa() {
    var rs = JOR.so(D.linhas.filter(function (r) { return r.etapa === state.etapa; }));
    var por = { atencao: [], inter: [], destaque: [] };
    rs.forEach(function (r) { por[r.grupo].push(r); });
    $('g-frase').innerHTML = rs.length ? 'No ' + ETAPA[state.etapa] + ', <b>' + rs.length + '</b> ' + JOR.nome() + ' têm resultado em 2025. Em atenção prioritária e também em queda: <b>' + por.atencao.filter(function (r) { return r.alertas.indexOf('em queda') >= 0; }).length + '</b>.' + JOR.aviso(rs.length) : 'Sem escolas com resultado nesta etapa.';
    var desc = { atencao: 'Terço inferior do índice entre as ' + JOR.nome() + '. Do menor para o maior.', inter: 'Terço do meio entre as ' + JOR.nome() + '. Do menor para o maior índice.', destaque: 'Terço superior do índice entre as ' + JOR.nome() + '. Do maior para o menor.' };
    $('g-cols').innerHTML = ['atencao', 'inter', 'destaque'].map(function (g) {
      var l = por[g].slice().sort(function (a, b) { return g === 'destaque' ? b.idx - a.idx : a.idx - b.idx; });
      return '<section class="card grupo g-' + g + '"><div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px"><h2>' + GR[g][1] + '</h2><span class="conta num">' + l.length + '</span></div><p class="small muted">' + desc[g] + '</p><ul class="lista">' +
        l.map(function (r) {
          return '<li>' + link(r.cod) + '<div class="linha num"><span>Índice <b>' + pct(r.idx) + '</b></span><span>LP ' + pct(r.lp.adeq) + '</span><span>MT ' + pct(r.mt.adeq) + '</span><span>Variação ' + sinal(r.dvar) + '</span></div>' +
            (extra(r) || r.alertas.length ? '<div class="tags">' + extra(r) + r.alertas.map(function (a) { return '<span class="tag alerta">' + a + '</span>'; }).join('') + '</div>' : '') + '</li>';
        }).join('') + '</ul></section>';
    }).join('');
    renderTabela(rs);
    var sem = D.sem2025.filter(function (x) { return x[1] === state.etapa && JOR.de(x[0]) === JOR.atual; });
    $('g-sem').innerHTML = sem.length ? 'Tiveram resultado em 2023 e não em 2025, e por isso não entram nos grupos: ' + sem.map(function (x) { return link(x[0]); }).join(', ') + '. As causas possíveis são participação abaixo de 80%, menos de 10 presentes ou o fim da oferta da etapa.' : 'Todas as ' + JOR.nome() + ' com resultado em 2023 nesta etapa também têm resultado em 2025.';
  }

  var COLS = [
    ['nome', 'Escola', function (r) { return nome[r.cod]; }],
    ['grupo', 'Grupo', function (r) { return -r.pos; }],
    ['idx', 'Índice', function (r) { return r.idx; }],
    ['lpa', 'LP A+Av', function (r) { return r.lp.adeq; }],
    ['mta', 'MT A+Av', function (r) { return r.mt.adeq; }],
    ['dvar', 'Variação (p.p.)', function (r) { return r.dvar; }],
    ['lpab', 'LP AB', function (r) { return r.lp.ab; }],
    ['mtab', 'MT AB', function (r) { return r.mt.ab; }],
    ['nf', 'Na fronteira, LP + MT (est.)', function (r) { return r.nFront; }],
    ['dsim', 'Pontos frente às comparáveis, LP + MT', function (r) { return r.dsim; }],
    ['part', 'Participação', function (r) { return r.part; }],
    ['pei', 'PEI', function (r) { return window.PEI[r.cod] || 0; }],
    ['dif', 'Frente ao esperado para o Inse', function (r) { var x = window.POS[r.cod + r.etapa]; return x ? x.dif : null; }],
    ['inse', 'Nível de Inse (boletim 2025)', function (r) { return ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'].indexOf(r.inse); }]
  ];
  function renderTabela(rs) {
    var t = $('g-tabela');
    $('g-tab-titulo').textContent = 'Todas as ' + JOR.nome() + ' com resultado: ' + ETAPA[state.etapa] + ' (' + rs.length + ')';
    t.tHead.innerHTML = '<tr>' + COLS.map(function (c) {
      return '<th' + (['grupo', 'pei', 'dif'].indexOf(c[0]) >= 0 ? ' class="l"' : '') + '><button type="button" data-sort="' + c[0] + '"' + (state.sort === c[0] ? ' aria-sort="' + (state.dir > 0 ? 'ascending' : 'descending') + '"' : '') + '>' + c[1] + '</button></th>';
    }).join('') + '</tr>';
    var get = COLS.filter(function (c) { return c[0] === state.sort; })[0][2];
    var ord = rs.slice().sort(function (a, b) { var x = get(a), y = get(b); if (x == null) return 1; if (y == null) return -1; return (typeof x === 'string' ? x.localeCompare(y, 'pt-BR') : x - y) * state.dir; });
    t.tBodies[0].innerHTML = ord.map(function (r) {
      return '<tr><td>' + link(r.cod) + '</td><td class="l">' + tag(r.grupo) + '</td><td class="num"><b>' + pct(r.idx) + '</b></td><td class="num">' + pct(r.lp.adeq) + '</td><td class="num">' + pct(r.mt.adeq) + '</td><td class="num">' + sinal(r.dvar) + '</td>' +
        '<td class="num">' + pct(r.lp.ab) + '</td><td class="num">' + pct(r.mt.ab) + '</td><td class="num">' + r.nFront + '</td><td class="num">' + sinal(r.dsim) + '</td><td class="num">' + (r.part < 85 ? '⚠ ' : '') + pct(r.part) + '</td><td class="l">' + (selos(r.cod) || '<span class="muted">–</span>') + '</td><td class="l">' + (posicao(r.cod, r.etapa, true) || '<span class="muted">–</span>') + '</td><td>' + r.inse + '</td></tr>';
    }).join('');
    t.tHead.querySelectorAll('button').forEach(function (b) {
      b.addEventListener('click', function () {
        var k = b.dataset.sort;
        if (state.sort === k) state.dir = -state.dir; else { state.sort = k; state.dir = k === 'nome' ? 1 : -1; }
        renderTabela(rs);
      });
    });
  }

  function renderTodas() {
    var por = {};
    JOR.so(D.linhas).forEach(function (r) { (por[r.cod] = por[r.cod] || {})[r.etapa] = r; });
    var cods = Object.keys(por).map(Number), conta = function (c, g) { return ['5EF', '9EF', '3EM'].filter(function (e) { return por[c][e] && por[c][e].grupo === g; }).length; };
    cods.sort(function (a, b) { return conta(b, 'atencao') - conta(a, 'atencao') || conta(a, 'destaque') - conta(b, 'destaque') || nome[a].localeCompare(nome[b], 'pt-BR'); });
    var todasAt = cods.filter(function (c) { var n = Object.keys(por[c]).length; return conta(c, 'atencao') === n; }).length;
    var todasDe = cods.filter(function (c) { var n = Object.keys(por[c]).length; return conta(c, 'destaque') === n; }).length;
    $('g-frase-todas').innerHTML = 'Das <b>' + cods.length + '</b> ' + JOR.nome() + ' com resultado em 2025, em atenção prioritária em todas as etapas que ofertam: <b>' + todasAt + '</b>. Em destaque em todas: <b>' + todasDe + '</b>.';
    $('g-matriz').tBodies[0].innerHTML = cods.map(function (c) {
      return '<tr><td>' + link(c) + ' ' + selos(c) + '</td>' + ['5EF', '9EF', '3EM'].map(function (e) { var r = por[c][e]; return '<td class="l">' + (r ? tag(r.grupo) + ' <span class="muted num small">' + pct(r.idx) + '</span>' : '<span class="muted">–</span>') + '</td>'; }).join('') + '</tr>';
    }).join('');
  }

  function render() {
    var todas = state.etapa === 'TODAS';
    $('g-v-etapa').hidden = todas; $('g-v-todas').hidden = !todas;
    $('g-crit').innerHTML = window.UT.criterio('Saeb', todas ? [] : JOR.so(D.linhas.filter(function (r) { return r.etapa === state.etapa; })), [
      ['em queda', 'A média das variações de Língua Portuguesa e Matemática desde a edição anterior é negativa.'],
      ['Abaixo do Básico alto', '25% ou mais dos estudantes no nível Abaixo do Básico, na média dos dois componentes.'],
      ['abaixo das comparáveis', 'A proficiência média, somados os dois componentes, fica abaixo da média das outras escolas da URE com a mesma jornada e o mesmo nível de Inse.'],
      ['participação em risco', 'Menos de 85% dos estudantes fizeram a prova. Abaixo de 80% a escola fica sem resultado (Portaria Inep nº 435/2025, art. 22).']]);
    if (todas) renderTodas(); else renderEtapa();
  }
  window.ABAS.grupos = function (etapa) { state.etapa = etapa; render(); };
})();
