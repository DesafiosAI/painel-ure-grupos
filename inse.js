// Aba "Descontado o Inse"
(function () {
  'use strict';
  var JOR = window.JOR;
  var D = window.INSE, PUBLICO = 'https://desafiosai.github.io/painel-saeb-escolas/#escola-';
  var ETS = ['5EF', '9EF', '3EM'], ETAPA = { '5EF': '5º ano do Ensino Fundamental', '9EF': '9º ano do Ensino Fundamental', '3EM': 'Ensino Médio' };
  var GS = ['acima', 'dentro', 'abaixo'], GR = { acima: ['▲', 'Acima do esperado'], dentro: ['●', 'Dentro do esperado'], abaixo: ['▼', 'Abaixo do esperado'] };
  var TER = { destaque: 'Destaque', inter: 'Intermediário', atencao: 'Atenção prioritária' };
  var nome = D.escolas, state = { etapa: '5EF', sort: 'dif', dir: -1, sel: '' };

  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fn(x, n) { return x == null ? '–' : x.toLocaleString('pt-BR', { minimumFractionDigits: n, maximumFractionDigits: n }); }
  function f1(x) { return fn(x, 1); }
  function pct(x) { return x == null ? '–' : f1(x) + '%'; }
  function dif(x) { return (x > 0 ? '+' : x < 0 ? '−' : '') + f1(Math.abs(x)); }
  function tag(g, t) { return '<span class="tag ' + g + '">' + GR[g][0] + ' ' + (t || GR[g][1]) + '</span>'; }
  function link(c) { return '<a class="nome" href="' + PUBLICO + c + '">' + esc(nome[c]) + '</a>'; }
  function pl(n, s, p) { return !n ? '<b>nenhuma</b> ' + s : '<b>' + n + '</b> ' + (n === 1 ? s : p); }
  function da(et) { return JOR.so(D.linhas.filter(function (r) { return r.e === et && r.g; })); }
  D.linhas.forEach(function (r) {
    r.et = [];
    if (r.g && r.gm !== r.g) r.et.push('muda pela proficiência');
    if (r.pres < 30) r.et.push('poucos presentes');
    if (r.part < 85) r.et.push('participação em risco');
  });
  function tags(r) { return r.et.length || selos(r.cod) ? '<div class="tags">' + selos(r.cod) + r.et.map(function (a) { return '<span class="tag alerta">' + a + '</span>'; }).join('') + '</div>' : ''; }

  // ---------- gráfico ----------
  function marca(g, x, y, s) {
    if (g === 'dentro') return '<circle class="m" cx="' + x + '" cy="' + y + '" r="' + s * .85 + '"';
    var k = g === 'acima' ? -1 : 1;
    return '<path class="m" d="M' + (x - s) + ' ' + (y - k * s * .8) + 'H' + (x + s) + 'L' + x + ' ' + (y + k * s) + 'Z"';
  }
  function grafico() {
    var box = $('i-graf'), W = box.clientWidth; if (!W) return;
    var H = W < 520 ? 360 : 430, m = { l: 44, r: 12, t: 26, b: 44 }, M = D.modelo[state.etapa], A = M.a[JOR.atual], rs = da(state.etapa);
    var x0 = 4.55, x1 = 5.65, top = Math.max.apply(null, rs.map(function (r) { return r.idx; })), y1 = Math.ceil((Math.max(top, A + M.b * x1 + M.s) + 3) / 10) * 10;
    var X = function (v) { return m.l + (v - x0) / (x1 - x0) * (W - m.l - m.r); }, Y = function (v) { return H - m.b - v / y1 * (H - m.t - m.b); };
    var R = function (v, k) { return Math.max(0, A + M.b * v + k * M.s); }, h = '', v, i;
    for (v = 0; v <= y1; v += y1 > 50 ? 20 : 10) h += '<line x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + Y(v) + '" y2="' + Y(v) + '" stroke="var(--line)"/><text x="' + (m.l - 7) + '" y="' + (Y(v) + 4) + '" text-anchor="end">' + v + '%</text>';
    for (v = 46; v <= 56; v += 2) h += '<text x="' + X(v / 10) + '" y="' + (H - m.b + 18) + '" text-anchor="middle">' + fn(v / 10, 1) + '</text>';
    var up = [], dn = [];
    for (i = 0; i <= 40; i++) { v = x0 + (x1 - x0) * i / 40; up.push(X(v) + ' ' + Y(R(v, 1))); dn.unshift(X(v) + ' ' + Y(R(v, -1))); }
    h += '<path d="M' + up.concat(dn).join('L') + 'Z" fill="var(--dentro)" opacity=".15"/>';
    h += '<line x1="' + X(x0) + '" y1="' + Y(R(x0, 0)) + '" x2="' + X(x1) + '" y2="' + Y(R(x1, 0)) + '" stroke="var(--ink-2)" stroke-width="2"/>';
    h += '<text x="' + m.l + '" y="13">Resultado: média de A+Av em LP e MT</text><text x="' + (W - m.r) + '" y="' + (H - 6) + '" text-anchor="end">Inse médio da escola (2023) →</text>';
    var ord = rs.slice().sort(function (a, b) { return (a.cod == state.sel) - (b.cod == state.sel); });
    ord.forEach(function (r) {
      var x = X(r.inse), y = Y(r.idx), on = r.cod == state.sel;
      h += '<g class="pt" tabindex="0" role="button" data-c="' + r.cod + '" aria-label="' + esc(nome[r.cod]) + ', Inse ' + fn(r.inse, 2) + ', resultado ' + pct(r.idx) + ', esperado ' + pct(r.esp) + '">' +
        '<circle cx="' + x + '" cy="' + y + '" r="12" fill="transparent"/>' + (on ? '<circle cx="' + x + '" cy="' + y + '" r="12" fill="none" stroke="var(--ink)" stroke-width="2"/>' : '') + marca(r.g, x, y, 6) + ' fill="var(--' + r.g + ')" stroke="var(--surface)" stroke-width="1.5"/></g>';
    });
    box.innerHTML = '<svg height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" role="group" aria-label="Dispersão entre o Inse e o resultado das escolas">' + h + '</svg><div id="i-dica" hidden></div>';
    var dica = $('i-dica');
    box.querySelectorAll('.pt').forEach(function (p) {
      var r = rs.filter(function (q) { return q.cod == p.dataset.c; })[0];
      var ver = function () {
        dica.innerHTML = '<b>' + esc(nome[r.cod]) + '</b><br>Resultado ' + pct(r.idx) + ', esperado ' + pct(r.esp) + '<br>Diferença ' + dif(r.dif) + ' p.p. · Inse ' + fn(r.inse, 2);
        dica.hidden = false; var x = X(r.inse), y = Y(r.idx), hh = dica.offsetHeight;
        dica.style.left = Math.max(0, Math.min(W - 230, x - 115)) + 'px'; dica.style.top = (y - hh - 14 < 0 ? y + 14 : y - hh - 14) + 'px';
      }, some = function () { dica.hidden = true; }, sel = function () { state.sel = state.sel === p.dataset.c ? '' : p.dataset.c; $('i-escola').value = state.sel; escolhe(); };
      p.addEventListener('mouseenter', ver); p.addEventListener('focus', ver); p.addEventListener('mouseleave', some); p.addEventListener('blur', some);
      p.addEventListener('click', sel); p.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); sel(); } });
    });
  }
  function escolhe() {
    grafico();
    var f = $('i-ficha'), r = D.linhas.filter(function (q) { return q.cod == state.sel && q.e === state.etapa; })[0];
    f.hidden = !state.sel; if (!state.sel) return;
    f.innerHTML = !r ? '<b>' + esc(nome[state.sel]) + '</b> não tem resultado em 2025 nesta etapa.' : !r.g ? '<b>' + esc(nome[r.cod]) + '</b> tem resultado de ' + pct(r.idx) + ', mas não consta do Inse 2023. Por isso não há esperado para ela.' :
      link(r.cod) + ' ' + tag(r.g) + '<br>Resultado de <b>' + pct(r.idx) + '</b> (LP ' + pct(r.lp) + ', MT ' + pct(r.mt) + '). Para um Inse de ' + fn(r.inse, 2) + ', o esperado é ' + pct(r.esp) + '. Diferença de <b>' + dif(r.dif) + ' p.p.</b> No grupo por resultado: ' + TER[r.ter].toLowerCase() + '.' + tags(r);
  }

  // ---------- etapa ----------
  function renderEtapa() {
    var rs = da(state.etapa), M = D.modelo[state.etapa], por = {}, n = function (t, g) { return rs.filter(function (r) { return r.ter === t && r.g === g; }).length; };
    GS.forEach(function (g) { por[g] = rs.filter(function (r) { return r.g === g; }).sort(function (a, b) { return g === 'abaixo' ? a.dif - b.dif : b.dif - a.dif; }); });
    var at = rs.filter(function (r) { return r.ter === 'atencao'; }), atOk = at.filter(function (r) { return r.g !== 'abaixo'; });
    $('i-achado').textContent = 'No ' + ETAPA[state.etapa] + ', ' + (at.length - atOk.length) + ' das ' + at.length + ' ' + JOR.nome() + ' em atenção prioritária ' + (at.length - atOk.length === 1 ? 'está' : 'estão') + ' abaixo da faixa esperada para o seu Inse';
    $('i-frase').innerHTML = 'Das <b>' + rs.length + '</b> ' + JOR.nome() + ' com resultado e Inse, <b>' + por.acima.length + '</b> ' + (por.acima.length === 1 ? 'está' : 'estão') + ' acima do esperado, <b>' + por.dentro.length + '</b> dentro e <b>' + por.abaixo.length + '</b> abaixo. O esperado é a reta das ' + JOR.nome() + '. Entre escolas da mesma jornada, o Inse explica cerca de <b>' + Math.round(M.r2 * 100) + '%</b> da diferença de resultado nesta etapa. A cada 0,1 ponto a mais de Inse, o resultado esperado sobe ' + f1(M.b / 10) + ' p.p. Em atenção prioritária, com resultado menor que o esperado, mas dentro da faixa de oscilação comum: <b>' + atOk.filter(function (r) { return r.dif < 0; }).length + '</b>.' + (rs.length < 20 ? ' São só ' + rs.length + ' escolas PEI: o esperado delas é menos preciso.' : '');
    $('i-leg').innerHTML = GS.map(function (g) { return '<span><svg viewBox="0 0 14 14">' + marca(g, 7, 7, 6) + ' fill="var(--' + g + ')"/></svg>' + GR[g][1] + '</span>'; }).join('') + '<span>Linha: esperado para o Inse. Faixa cinza: ± ' + f1(M.s) + ' p.p.</span>';
    escolhe();

    $('i-cruz').tHead.innerHTML = '<tr><th style="text-align:left">Grupo por resultado</th>' + ['abaixo', 'dentro', 'acima'].map(function (g) { return '<th>' + tag(g, GR[g][1].replace(' do esperado', '')) + '</th>'; }).join('') + '</tr>';
    $('i-cruz').tBodies[0].innerHTML = ['destaque', 'inter', 'atencao'].map(function (t) {
      return '<tr><th>' + TER[t] + '</th>' + ['abaixo', 'dentro', 'acima'].map(function (g) { var k = n(t, g); return '<td class="num' + (k && ((t === 'atencao' && g !== 'abaixo') || (t !== 'atencao' && g === 'abaixo')) ? ' muda' : '') + '">' + (k || '<span class="muted">0</span>') + '</td>'; }).join('') + '</tr>';
    }).join('');
    var lista = function (v) { return v.map(function (r) { return link(r.cod) + ' (' + dif(r.dif) + ')'; }).join(', '); };
    var up = at.filter(function (r) { return r.g === 'acima'; }), dn = rs.filter(function (r) { return r.ter !== 'atencao' && r.g === 'abaixo'; }), ab = at.filter(function (r) { return r.g === 'abaixo'; });
    $('i-muda').innerHTML = [
      ['Atenção prioritária e abaixo do esperado', ab, 'O contexto socioeconômico não basta para explicar o resultado.'],
      ['Atenção prioritária, mas acima do esperado', up, 'O resultado é baixo em termos absolutos e alto para o contexto.'],
      ['Fora da atenção prioritária, mas abaixo do esperado', dn, 'O grupo por resultado não sinaliza estas escolas.']
    ].map(function (b) { return '<div><h3>' + b[0] + '</h3><p class="small">' + (b[1].length ? lista(b[1].sort(function (x, y) { return x.dif - y.dif; })) + '. <span class="muted">' + b[2] + '</span>' : 'Nenhuma escola nesta etapa.') + '</p></div>'; }).join('') + '<p class="small muted">Entre parênteses, a diferença em pontos percentuais.</p>';

    var desc = { acima: 'Mais de ' + f1(M.s) + ' p.p. acima do esperado. Da maior para a menor diferença.', dentro: 'Até ' + f1(M.s) + ' p.p. de diferença. A ordem dentro deste grupo não é relevante.', abaixo: 'Mais de ' + f1(M.s) + ' p.p. abaixo do esperado. Da maior para a menor diferença.' };
    $('i-cols').innerHTML = ['abaixo', 'dentro', 'acima'].map(function (g) {
      return '<section class="card grupo g-' + g + '"><div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px"><h2>' + GR[g][1] + '</h2><span class="conta num">' + por[g].length + '</span></div><p class="small muted">' + desc[g] + '</p><ul class="lista">' + por[g].map(function (r) {
        return '<li>' + link(r.cod) + '<div class="linha num"><span>Diferença <b>' + dif(r.dif) + ' p.p.</b></span><span>Resultado ' + pct(r.idx) + '</span><span>Esperado ' + pct(r.esp) + '</span></div>' + tags(r) + '</li>';
      }).join('') + '</ul></section>';
    }).join('');
    renderTabela(rs);
    var sem = D.linhas.filter(function (r) { return r.e === state.etapa && !r.g && JOR.de(r.cod) === JOR.atual; });
    $('i-sem').innerHTML = sem.length ? 'Sem Inse 2023 e, por isso, fora do cálculo: ' + sem.map(function (r) { return link(r.cod) + ' (resultado de ' + pct(r.idx) + ', grupo por resultado: ' + TER[r.ter].toLowerCase() + ')'; }).join(', ') + '.' : '';
  }
  var COLS = [
    ['nome', 'Escola', function (r) { return nome[r.cod]; }], ['g', 'Posição', function (r) { return r.dif; }], ['dif', 'Diferença (p.p.)', function (r) { return r.dif; }],
    ['idx', 'Resultado', function (r) { return r.idx; }], ['esp', 'Esperado', function (r) { return r.esp; }], ['inse', 'Inse 2023', function (r) { return r.inse; }],
    ['lp', 'LP A+Av', function (r) { return r.lp; }], ['mt', 'MT A+Av', function (r) { return r.mt; }], ['ter', 'Grupo por resultado', function (r) { return { atencao: 0, inter: 1, destaque: 2 }[r.ter]; }],
    ['had', 'Horas-aula por dia', function (r) { return r.had; }], ['part', 'Participação', function (r) { return r.part; }], ['pres', 'Presentes', function (r) { return r.pres; }]
  ];
  function renderTabela(rs) {
    var t = $('i-tabela');
    $('i-tab-titulo').textContent = 'Todas as ' + JOR.nome() + ': ' + ETAPA[state.etapa] + ' (' + rs.length + ')';
    t.tHead.innerHTML = '<tr>' + COLS.map(function (c) { return '<th' + (c[0] === 'g' || c[0] === 'ter' ? ' class="l"' : '') + (state.sort === c[0] ? ' aria-sort="' + (state.dir > 0 ? 'ascending' : 'descending') + '"' : '') + '><button type="button" data-sort="' + c[0] + '"' + (state.sort === c[0] ? ' aria-sort="' + (state.dir > 0 ? 'ascending' : 'descending') + '"' : '') + '>' + c[1] + '</button></th>'; }).join('') + '</tr>';
    var get = COLS.filter(function (c) { return c[0] === state.sort; })[0][2];
    t.tBodies[0].innerHTML = rs.slice().sort(function (a, b) { var x = get(a), y = get(b); return (typeof x === 'string' ? x.localeCompare(y, 'pt-BR') : x - y) * state.dir; }).map(function (r) {
      return '<tr><td>' + link(r.cod) + ' ' + selos(r.cod) + '</td><td class="l">' + tag(r.g) + '</td><td class="num"><b>' + dif(r.dif) + '</b></td><td class="num">' + pct(r.idx) + '</td><td class="num">' + pct(r.esp) + '</td><td class="num">' + fn(r.inse, 2) + '</td><td class="num">' + pct(r.lp) + '</td><td class="num">' + pct(r.mt) + '</td><td class="l">' + TER[r.ter] + '</td><td class="num">' + f1(r.had) + '</td><td class="num">' + (r.part < 85 ? '⚠ ' : '') + pct(r.part) + '</td><td class="num">' + r.pres + '</td></tr>';
    }).join('');
    t.tHead.querySelectorAll('button').forEach(function (b) {
      b.addEventListener('click', function () { var k = b.dataset.sort; if (state.sort === k) state.dir = -state.dir; else { state.sort = k; state.dir = k === 'nome' ? 1 : -1; } renderTabela(rs); });
    });
  }

  // ---------- todas as etapas ----------
  function renderTodas() {
    var por = {}; JOR.so(D.linhas).forEach(function (r) { if (r.g) (por[r.cod] = por[r.cod] || {})[r.e] = r; });
    var conta = function (c, g) { return ETS.filter(function (e) { return por[c][e] && por[c][e].g === g; }).length; };
    var cods = Object.keys(por).sort(function (a, b) { return conta(b, 'abaixo') - conta(a, 'abaixo') || conta(a, 'acima') - conta(b, 'acima') || nome[a].localeCompare(nome[b], 'pt-BR'); });
    var q = function (g) { return cods.filter(function (c) { return conta(c, g) > 1; }).length; }, mult = cods.filter(function (c) { return Object.keys(por[c]).length > 1; }).length;
    $('i-frase-todas').innerHTML = 'Das <b>' + cods.length + '</b> ' + JOR.nome() + ' com resultado e Inse, <b>' + mult + '</b> têm resultado em mais de uma etapa. Entre elas, ' + pl(q('abaixo'), 'está abaixo', 'estão abaixo') + ' do esperado em duas ou mais etapas e ' + pl(q('acima'), 'está acima', 'estão acima') + ' em duas ou mais. A repetição entre etapas é um sinal mais firme do que uma etapa isolada.';
    $('i-matriz').tBodies[0].innerHTML = cods.map(function (c) {
      var a = por[c][Object.keys(por[c])[0]];
      return '<tr' + (c === state.sel ? ' style="background:var(--wash)"' : '') + '><td>' + link(c) + ' ' + selos(c) + '</td><td class="num">' + fn(a.inse, 2) + '</td>' + ETS.map(function (e) { var r = por[c][e]; return '<td class="l">' + (r ? tag(r.g, GR[r.g][1].replace(' do esperado', '')) + ' <span class="num small">' + dif(r.dif) + '</span>' : '<span class="muted">–</span>') + '</td>'; }).join('') + '</tr>';
    }).join('');
  }

  function render() {
    if (state.sel && JOR.de(state.sel) !== JOR.atual) { state.sel = ''; $('i-escola').value = ''; }
    var todas = state.etapa === 'TODAS'; $('i-v-etapa').hidden = todas; $('i-v-todas').hidden = !todas;
    if (todas) renderTodas(); else renderEtapa();
  }
  $('i-escola').innerHTML = '<option value="">Localizar escola…</option>' + Object.keys(nome).sort(function (a, b) { return nome[a].localeCompare(nome[b], 'pt-BR'); }).map(function (c) { return '<option value="' + c + '">' + esc(nome[c]) + '</option>'; }).join('');
  $('i-escola').addEventListener('change', function () { state.sel = this.value; if (state.sel && JOR.de(state.sel) !== JOR.atual) return JOR.muda(JOR.de(state.sel)); if (state.etapa === 'TODAS') renderTodas(); else escolhe(); });
  $('i-faixas').textContent = 'Equivale a ' + ETS.map(function (e) { return f1(D.modelo[e].s) + ' p.p. no ' + ETAPA[e]; }).join('; ') + '.';
  $('i-modelo').innerHTML = '<b>Força da relação.</b> Entre escolas da mesma jornada, o Inse explica ' + ETS.map(function (e) { return Math.round(D.modelo[e].r2 * 100) + '% da variação no ' + ETAPA[e]; }).join('; ') + '. O restante vem de outros fatores.';
  window.ABAS.inse = function (etapa) { state.etapa = etapa; render(); };
  var larg = 0; new ResizeObserver(function () { var w = $('i-graf').clientWidth; if (w && w !== larg) { larg = w; grafico(); } }).observe($('i-graf'));
})();
