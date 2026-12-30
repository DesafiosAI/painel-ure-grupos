// Aba "Saeb e SARESP": em que grupo cada escola está nas duas avaliações (5º e 9º ano, 2025)
(function () {
  'use strict';
  var JOR = window.JOR;
  var PUBLICO = 'https://desafiosai.github.io/painel-saeb-escolas/#', PERTO = 2;
  var U = window.UT, pct = U.pct, tag = U.tag, GS = ['atencao', 'inter', 'destaque'], ETS = ['5EF', '9EF'];
  var CURTO = { atencao: 'atenção prioritária', inter: 'intermediário', destaque: 'destaque' };
  var state = { etapa: '5EF', sort: 'ord', dir: 1 };
  // situação combinada, na ordem de prioridade
  var SIT = ['Atenção nas duas', 'Atenção em uma', 'Intermediário nas duas', 'Destaque em uma', 'Destaque nas duas'];
  var SITG = ['atencao', 'alerta', 'inter', 'alerta', 'destaque'];
  function $(id) { return document.getElementById(id); }
  function link(c) { return '<a class="nome" href="' + PUBLICO + 'plano-' + c + '">' + U.esc(U.nome[c]) + '</a>'; }
  // na lista e nas tabelas, um link para cada avaliação
  function provas(c) { return '<div class="irpara"><a href="' + PUBLICO + 'escola-' + c + '" aria-label="' + U.esc(U.nome[c]) + ', página do Saeb">Saeb</a><a href="' + PUBLICO + 'saresp-' + c + '" aria-label="' + U.esc(U.nome[c]) + ', página do SARESP">SARESP</a></div>'; }
  function situacao(a, b) { return a === b ? { atencao: 0, inter: 2, destaque: 4 }[a] : a === 'atencao' || b === 'atencao' ? 1 : 3; }
  function sitTag(i) { return '<span class="tag ' + SITG[i] + '">' + (i % 2 ? '' : U.GR[SITG[i]][0].slice(0, 2)) + SIT[i] + '</span>'; }

  // limites entre os grupos: ponto médio entre a última escola de um grupo e a primeira do outro
  function limites(rs) {
    var o = rs.slice().sort(function (a, b) { return a.idx - b.idx; }), l = [];
    for (var i = 1; i < o.length; i++) if (o[i].grupo !== o[i - 1].grupo) l.push((o[i].idx + o[i - 1].idx) / 2);
    return l;
  }
  var X = {}, SO = {};
  ETS.forEach(function (e) { JOR.TODAS.forEach(function (j) {
    var da = function (F) { return JOR.so(F.linhas.filter(function (r) { return r.etapa === e; }), j); }, a = da(window.URE), b = da(window.SARESP), ix = {}, la = limites(a), lb = limites(b);
    var perto = function (r, l) { return l.some(function (v) { return Math.abs(r.idx - v) <= PERTO; }); };
    b.forEach(function (r) { ix[r.cod] = r; });
    X[e + j] = a.filter(function (r) { return ix[r.cod]; }).map(function (r) {
      var s = ix[r.cod];
      return { cod: r.cod, a: r, b: s, sit: situacao(r.grupo, s.grupo), na: a.length, nb: b.length, rk: r.pos / a.length + s.pos / b.length, pa: perto(r, la), pb: perto(s, lb) };
    });
    SO[e + j] = a.length + b.length - 2 * X[e + j].length;
  }); });

  function lista(v) { return v.map(function (x) { return link(x.cod); }).join(', '); }
  function barra(rot, r, n, g) {
    return '<div class="b num"><span>' + rot + '</span><span class="trk"><i style="width:' + Math.min(100, r.idx) + '%;background:var(--' + g + ')"></i></span><span><b>' + pct(r.idx) + '</b> <span class="muted">' + r.pos + 'ª de ' + n + '</span></span></div>';
  }
  function perto(x) { return x.pa && x.pb ? 'perto do limite nas duas' : x.pa ? 'perto do limite no Saeb' : x.pb ? 'perto do limite no SARESP' : ''; }
  function etiquetas(x, comInse) {
    var q = x.a.dvar < 0 && x.a.dvar != null, w = x.b.dvar < 0 && x.b.dvar != null, t = [];
    if (q && w) t.push('em queda nas duas'); else if (q) t.push('em queda no Saeb'); else if (w) t.push('em queda no SARESP');
    if (x.a.abm >= 25 && x.b.abm >= 25) t.push('Abaixo do Básico alto nas duas');
    if (perto(x)) t.push(perto(x));
    var h = selos(x.cod) + (comInse ? posicao(x.cod, x.a.etapa) : '') + t.map(function (s) { return '<span class="tag alerta">' + s + '</span>'; }).join('');
    return h ? '<div class="tags">' + h + '</div>' : '';
  }
  function pl(n, s, p) { return n === 1 ? s : p; }

  function renderEtapa() {
    var xs = X[state.etapa + JOR.atual], n = xs.length, por = SIT.map(function (_, i) { return xs.filter(function (x) { return x.sit === i; }); });
    var cel = function (g, h) { return xs.filter(function (x) { return x.a.grupo === g && x.b.grupo === h; }); };
    var op = cel('atencao', 'destaque').concat(cel('destaque', 'atencao')), conc = por[0].length + por[2].length + por[4].length;
    $('c-achado').textContent = 'No ' + U.ETAPA[state.etapa] + ', ' + por[0].length + ' ' + (JOR.atual === 'pei' ? pl(por[0].length, 'escola PEI está', 'escolas PEI estão') : pl(por[0].length, 'escola de tempo parcial está', 'escolas de tempo parcial estão')) + ' em atenção prioritária no Saeb e também no SARESP';
    $('c-frase').innerHTML = 'Das <b>' + n + '</b> ' + JOR.nome() + ' com resultado nas duas avaliações em 2025, <b>' + conc + '</b> ficam no mesmo grupo em ambas: <b>' + por[0].length + '</b> em atenção prioritária, <b>' + por[2].length + '</b> no intermediário e <b>' + por[4].length + '</b> em destaque. Nas outras <b>' + (n - conc) + '</b>, as avaliações discordam.' + JOR.aviso(n);
    $('c-faixa').innerHTML = '<div class="fx">' + por.map(function (v, i) { return v.length ? '<div class="f' + i + '" style="flex:' + v.length + ' 1 0"><b class="num">' + v.length + '</b></div>' : ''; }).join('') + '</div><ul class="fxl">' + por.map(function (v, i) { return '<li><i class="f' + i + '"></i>' + SIT[i] + ' <b class="num">' + v.length + '</b></li>'; }).join('') + '</ul>';
    var desc = ['Terço inferior no Saeb e no SARESP. Primeiro, as que têm as piores posições somadas.', '', 'Terço do meio no Saeb e no SARESP. Primeiro, as que têm as piores posições somadas.', '', 'Terço superior no Saeb e no SARESP. Primeiro, as que têm as melhores posições somadas.'];
    $('c-cols').innerHTML = [0, 2, 4].map(function (i) {
      var g = SITG[i], v = por[i].slice().sort(function (p, q) { return i === 4 ? p.rk - q.rk : q.rk - p.rk; });
      return '<section class="card grupo g-' + g + '"><div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px"><h2>' + SIT[i] + '</h2><span class="conta num">' + v.length + '</span></div><p class="small muted">' + desc[i] + '</p><ul class="lista">' + (v.map(function (x) {
        return '<li>' + link(x.cod) + '<div class="duo">' + barra('Saeb', x.a, x.na, g) + barra('SARESP', x.b, x.nb, g) + '</div>' + etiquetas(x, true) + provas(x.cod) + '</li>';
      }).join('') || '<li class="small">Nenhuma escola nesta etapa.</li>') + '</ul></section>';
    }).join('');

    $('c-cruz').tHead.innerHTML = '<tr><td></td><th colspan="3" scope="colgroup">Grupo no SARESP</th></tr><tr><th>Grupo no Saeb</th>' + GS.map(function (g) { return '<th scope="col">' + tag(g) + '</th>'; }).join('') + '</tr>';
    $('c-cruz').tBodies[0].innerHTML = GS.map(function (g) {
      return '<tr><th scope="row">' + tag(g) + '</th>' + GS.map(function (h) { var k = cel(g, h).length; return '<td class="num' + (g === h ? ' ig ' + g : '') + '">' + (k || '<span class="muted">0</span>') + '</td>'; }).join('') + '</tr>';
    }).join('');
    var blocos = [
      ['Extremos opostos: atenção em uma, destaque na outra', op, 'atencao', 'destaque', true],
      ['Atenção só no Saeb, intermediário no SARESP', cel('atencao', 'inter')],
      ['Atenção só no SARESP, intermediário no Saeb', cel('inter', 'atencao')],
      ['Destaque só no Saeb, intermediário no SARESP', cel('destaque', 'inter')],
      ['Destaque só no SARESP, intermediário no Saeb', cel('inter', 'destaque')]
    ];
    $('c-disc').innerHTML = blocos.map(function (b, i) {
      if (!b[1].length) return '<div><h3>' + b[0] + ' (0)</h3><p class="small muted">Nenhuma escola nesta etapa.</p></div>';
      return '<div><h3>' + b[0] + ' (' + b[1].length + ')</h3><p class="small">' + (i ? lista(b[1]) : b[1].map(function (x) { return link(x.cod) + ' (Saeb: ' + CURTO[x.a.grupo] + '; SARESP: ' + CURTO[x.b.grupo] + ')'; }).join(', ')) + '.</p></div>';
    }).join('');
    renderTabela(xs);
    $('c-sem').textContent = SO[state.etapa + JOR.atual] ? 'Com resultado em só uma das avaliações e, por isso, fora desta aba: ' + SO[state.etapa + JOR.atual] + '.' : 'Todas as ' + JOR.nome() + ' com resultado em uma das avaliações nesta etapa também têm na outra.';
  }

  var COLS = [
    ['nome', 'Escola', function (x) { return U.nome[x.cod]; }],
    ['ord', 'Nas duas avaliações', function (x) { return x.sit * 10 - x.rk; }],
    ['ga', 'Grupo no Saeb', function (x) { return -x.a.pos; }], ['ia', 'Índice Saeb', function (x) { return x.a.idx; }], ['va', 'Variação Saeb, 2023 a 2025 (p.p.)', function (x) { return x.a.dvar; }],
    ['gb', 'Grupo no SARESP', function (x) { return -x.b.pos; }], ['ib', 'Índice SARESP', function (x) { return x.b.idx; }], ['vb', 'Variação SARESP, 2024 a 2025 (p.p.)', function (x) { return x.b.dvar; }],
    ['pt', 'Perto do limite', function (x) { return (x.pa ? 1 : 0) + (x.pb ? 1 : 0); }]
  ];
  function renderTabela(xs) {
    $('c-tab-titulo').textContent = 'Todas as ' + JOR.nome() + ': ' + U.ETAPA[state.etapa] + ' (' + xs.length + ')';
    U.tabela($('c-tabela'), COLS, ['ord', 'ga', 'gb', 'pt'], xs, state, function (x) {
      return '<tr><td>' + link(x.cod) + ' ' + selos(x.cod) + provas(x.cod) + '</td><td class="l">' + sitTag(x.sit) + '</td><td class="l">' + tag(x.a.grupo) + '</td><td class="num"><b>' + pct(x.a.idx) + '</b></td><td class="num">' + U.sinal(x.a.dvar) + '</td><td class="l">' + tag(x.b.grupo) + '</td><td class="num"><b>' + pct(x.b.idx) + '</b></td><td class="num">' + U.sinal(x.b.dvar) + '</td><td class="l">' + (x.pa && x.pb ? 'nas duas' : x.pa ? 'no Saeb' : x.pb ? 'no SARESP' : '<span class="muted">–</span>') + '</td></tr>';
    });
  }

  function renderTodas() {
    var por = {}; ETS.forEach(function (e) { X[e + JOR.atual].forEach(function (x) { (por[x.cod] = por[x.cod] || {})[e] = x; }); });
    var cods = Object.keys(por), conta = function (c, g) { return ETS.reduce(function (s, e) { var x = por[c][e]; return s + (x ? (x.a.grupo === g) + (x.b.grupo === g) : 0); }, 0); };
    var tot = function (c) { return Object.keys(por[c]).length * 2; };
    cods.sort(function (a, b) { return conta(b, 'atencao') - conta(a, 'atencao') || conta(a, 'destaque') - conta(b, 'destaque') || U.nome[a].localeCompare(U.nome[b], 'pt-BR'); });
    var duas = cods.filter(function (c) { return tot(c) === 4; }), cheio = function (g) { return duas.filter(function (c) { return conta(c, g) === 4; }); }, A = cheio('atencao'), De = cheio('destaque');
    var alguma = cods.filter(function (c) { return ETS.some(function (e) { return por[c][e] && por[c][e].sit === 0; }); }).length;
    $('c-frase-todas').innerHTML = 'Entre as ' + JOR.nome() + ', <b>' + alguma + '</b> ' + pl(alguma, 'está', 'estão') + ' em atenção prioritária nas duas avaliações em pelo menos uma etapa. Das <b>' + duas.length + '</b> que têm 5º e 9º ano avaliados, ' + (A.length ? '<b>' + A.length + '</b> ' + pl(A.length, 'está', 'estão') + ' em atenção nas duas avaliações e nas duas etapas (' + lista(A.map(function (c) { return { cod: c }; })) + ')' : 'nenhuma está em atenção nas duas avaliações e nas duas etapas') + ' e ' + (De.length ? '<b>' + De.length + '</b> ' + pl(De.length, 'está', 'estão') + ' em destaque nas quatro posições (' + lista(De.map(function (c) { return { cod: c }; })) + ')' : 'nenhuma está em destaque nas quatro posições') + '.';
    $('c-matriz').tBodies[0].innerHTML = cods.map(function (c) {
      return '<tr><td>' + link(c) + ' ' + selos(c) + provas(c) + '</td>' + ETS.map(function (e) { var x = por[c][e]; return x ? '<td class="l">' + tag(x.a.grupo) + '</td><td class="l">' + tag(x.b.grupo) + '</td>' : '<td class="l muted">–</td><td class="l muted">–</td>'; }).join('') + '</tr>';
    }).join('');
  }
  window.ABAS.cruzamento = function (etapa) {
    state.etapa = etapa; var t = etapa === 'TODAS';
    $('c-v-etapa').hidden = t; $('c-v-todas').hidden = !t;
    if (t) renderTodas(); else renderEtapa();
  };
})();
