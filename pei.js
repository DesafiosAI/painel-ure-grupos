// Aba "Escolas PEI"
(function () {
  'use strict';
  var D = window.DPEI, PUBLICO = 'https://desafiosai.github.io/painel-saeb-escolas/#escola-';
  var ETAPA = { '5EF': '5º ano do Ensino Fundamental', '9EF': '9º ano do Ensino Fundamental', '3EM': 'Ensino Médio' };
  var nome = {}, pei = {};
  D.escolas.forEach(function (e) { nome[e[0]] = e[1]; });
  D.pei.forEach(function (e) { pei[e[0]] = { h: e[1], desde: e[2] }; });
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function f1(x) { return x == null ? '–' : x.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }); }
  function f2(x) { return x == null ? '–' : x.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function pct(x) { return x == null ? '–' : f1(x) + '%'; }
  function sg(x) { return (x > 0.05 ? '+' : x < -0.05 ? '−' : '') + f1(Math.abs(x)); }
  function sinal(x) { return x == null ? '<span class="muted">–</span>' : '<span class="' + (x > 0.05 ? 'up' : x < -0.05 ? 'down' : 'muted') + '">' + (x > 0.05 ? '▲ ' : x < -0.05 ? '▼ ' : '= ') + sg(x) + '</span>'; }
  function link(cod) { return '<a class="nome" href="' + PUBLICO + cod + '">' + esc(nome[cod]) + '</a>'; }
  function idx(r) { return (r.lp.adeq + r.mt.adeq) / 2; }
  var tip = $('p-tip');
  document.addEventListener('pointermove', function (e) {
    var t = e.target.closest && e.target.closest('[data-tip]');
    if (!t) { tip.hidden = true; return; }
    tip.textContent = t.getAttribute('data-tip'); tip.style.whiteSpace = 'pre-line'; tip.hidden = false;
    tip.style.left = Math.max(8, Math.min(e.clientX + 14, innerWidth - tip.offsetWidth - 8)) + 'px';
    tip.style.top = Math.max(8, Math.min(e.clientY + 14, innerHeight - tip.offsetHeight - 8)) + 'px';
  });
  function press(id, v) { document.querySelectorAll('#' + id + ' button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.v === v); }); }
  function liga(id, k, fn) { document.querySelectorAll('#' + id + ' button').forEach(function (b) { b.addEventListener('click', function () { state[k] = b.dataset.v; fn(); }); }); }
  function tabela(t, cols, rs, st) {
    t.tHead.innerHTML = '<tr>' + cols.map(function (c) { return '<th' + (c.l ? ' class="l"' : '') + '><button type="button" data-s="' + c.k + '"' + (st.k === c.k ? ' aria-sort="' + (st.d > 0 ? 'ascending' : 'descending') + '"' : '') + '>' + c.t + '</button></th>'; }).join('') + '</tr>';
    var get = cols.filter(function (c) { return c.k === st.k; })[0].v;
    var ord = rs.slice().sort(function (a, b) { var x = get(a), y = get(b); if (x == null) return 1; if (y == null) return -1; return (typeof x === 'string' ? x.localeCompare(y, 'pt-BR') : x - y) * st.d; });
    t.tBodies[0].innerHTML = ord.map(function (r) { return '<tr>' + cols.map(function (c) { return '<td class="' + (c.l ? 'l' : 'num') + '">' + c.h(r) + '</td>'; }).join('') + '</tr>'; }).join('');
    t.tHead.querySelectorAll('button').forEach(function (b) { b.addEventListener('click', function () { var k = b.dataset.s; if (st.k === k) st.d = -st.d; else { st.k = k; st.d = k === 'nome' ? 1 : -1; } tabela(t, cols, rs, st); }); });
  }

  var state = { et: '5EF', c: 'lp' }, st = { k: 'a', d: -1 }, sp = { k: 'v25', d: -1 };
  var CN = { lp: 'Língua Portuguesa', mt: 'Matemática' };
  function pond(rs, f) { var s = 0, n = 0; rs.forEach(function (r) { s += f(r) * r.pres; n += r.pres; }); return n ? s / n : null; }
  function par(t, a, b, max, fmt) {
    function ln(l, v, c) { return '<div class="b"><span class="muted">' + l + '</span><span class="trk"><i style="width:' + (v / max * 100) + '%;background:var(' + c + ')"></i></span><span class="num">' + fmt(v) + '</span></div>'; }
    return '<div class="pair"><b class="small">' + t + '</b>' + ln('PEI', a, '--pei') + ln('Demais', b, '--dem') + '</div>';
  }
  function hist(cod, et, c, ano) { var h = D.hist.filter(function (x) { return x[0] === ano && x[1] === cod && x[2] === et && x[3] === c.toUpperCase(); })[0]; return h || null; }
  function render() {
    press('p-s-c', state.c);
    var et = state.et, c = state.c, all = D.linhas.filter(function (r) { return r.etapa === et; });
    var P = all.filter(function (r) { return pei[r.cod]; }), O = all.filter(function (r) { return !pei[r.cod]; });
    var get = function (r) { return r[c].adeq; };
    var conta = function (g) { return P.filter(function (r) { var x = window.POS[r.cod + et]; return x && x.g === g; }).length; };
    var a = pond(P, get), b = pond(O, get), ac = conta('acima'), de = conta('dentro'), ba0 = conta('abaixo');
    $('p-frase').innerHTML = 'No ' + ETAPA[et] + ', em ' + CN[c] + ', <b>' + pct(a) + '</b> dos estudantes das <b>' + P.length + '</b> escolas PEI com resultado estão no Adequado ou no Avançado, contra <b>' + pct(b) + '</b> nas ' + O.length + ' demais. Comparadas só entre si e descontado o Inse, na média dos dois componentes, <b>' + ac + '</b> das ' + (ac + de + ba0) + ' escolas PEI com Inse 2023 estão acima da faixa esperada, <b>' + de + '</b> dentro e <b>' + ba0 + '</b> abaixo.';
    $('p-cmp').innerHTML = par('Adequado e Avançado', a, b, 100, pct) + par('Zona de fronteira', pond(P, function (r) { return r[c].front; }), pond(O, function (r) { return r[c].front; }), 100, pct) + par('Abaixo do Básico', pond(P, function (r) { return r[c].ab; }), pond(O, function (r) { return r[c].ab; }), 100, pct) + par('Participação', pond(P, function (r) { return r.part; }), pond(O, function (r) { return r.part; }), 100, pct);
    var mi = function (rs) { rs = rs.filter(function (r) { return r.inseV != null; }); return rs.reduce(function (s, r) { return s + r.inseV; }, 0) / rs.length; };
    $('p-cmp-n').textContent = 'Percentuais ponderados pelo número de presentes: ' + P.reduce(function (s, r) { return s + r.pres; }, 0).toLocaleString('pt-BR') + ' nas PEI e ' + O.reduce(function (s, r) { return s + r.pres; }, 0).toLocaleString('pt-BR') + ' nas demais. Inse médio das escolas: ' + f2(mi(P)) + ' nas PEI e ' + f2(mi(O)) + ' nas demais.';
    // mesmas escolas nas duas edições
    function duas(rs) { var x = [0, 0, 0, 0, 0]; rs.forEach(function (r) { var p = hist(r.cod, et, c, 2023), q = hist(r.cod, et, c, 2025); if (!p || !q) return; x[0] += p[4] * p[5]; x[1] += p[5]; x[2] += q[4] * q[5]; x[3] += q[5]; x[4]++; }); return { a: x[0] / x[1], b: x[2] / x[3], n: x[4] }; }
    var ep = duas(P), eo = duas(O);
    $('p-evo').innerHTML = par('2023', ep.a, eo.a, 100, pct) + par('2025', ep.b, eo.b, 100, pct);
    $('p-evo-n').innerHTML = 'Só escolas com resultado nas duas edições: ' + ep.n + ' PEI e ' + eo.n + ' demais. Variação: ' + sinal(ep.b - ep.a) + ' p.p. nas PEI e ' + sinal(eo.b - eo.a) + ' p.p. nas demais.';
    $('p-st-t').textContent = 'Distribuição dos estudantes por nível: ' + CN[c] + ', ' + ETAPA[et];
    $('p-st').innerHTML = P.slice().sort(function (x, y) { return get(y) - get(x); }).map(function (r) {
      var v = r[c], ba = Math.max(0, 100 - v.ab - v.front - v.adeq), t = nome[r.cod] + '\nAbaixo do Básico: ' + pct(v.ab) + '\nBásico: ' + pct(ba) + '\nZona de fronteira: ' + pct(v.front) + '\nAdequado e Avançado: ' + pct(v.adeq) + '\nPresentes: ' + r.pres;
      return '<div class="st" data-tip="' + esc(t) + '">' + link(r.cod) + '<span class="seg2">' + [[v.ab, 'ab'], [ba, 'bas'], [v.front, 'fr'], [v.adeq, 'ad']].map(function (z) { return z[0] > 0 ? '<i style="flex:' + z[0] + ' 1 0;background:var(--c-' + z[1] + ')"></i>' : ''; }).join('') + '</span><span class="v num">' + pct(v.adeq) + '</span></div>';
    }).join('');
    var cols = [
      { k: 'nome', t: 'Escola', v: function (r) { return nome[r.cod]; }, h: function (r) { return link(r.cod) + (r.pres < 30 ? ' <span class="tag alerta">poucos presentes</span>' : '') + (r.had < 6 ? ' <span class="tag alerta">etapa com ' + f1(r.had) + ' h em 2025</span>' : ''); } },
      { k: 'h', t: 'Carga PEI', v: function (r) { return pei[r.cod].h; }, h: function (r) { return pei[r.cod].h + ' h'; } },
      { k: 'a', t: 'A+Av', v: get, h: function (r) { return '<b>' + pct(get(r)) + '</b>'; } },
      { k: 'd', t: 'Variação (p.p.)', v: function (r) { return r[c].dAdeq; }, h: function (r) { return sinal(r[c].dAdeq); } },
      { k: 'ab', t: 'Abaixo do Básico', v: function (r) { return r[c].ab; }, h: function (r) { return pct(r[c].ab); } },
      { k: 'f', t: 'Na fronteira (est.)', v: function (r) { return r[c].nFront; }, h: function (r) { return r[c].nFront; } },
      { k: 's', t: 'Frente às PEI comparáveis (pts)', v: function (r) { return r[c].dComp; }, h: function (r) { return sinal(r[c].dComp); } },
      { k: 'i', t: 'Inse', v: function (r) { return r.inseV; }, h: function (r) { return f2(r.inseV); } },
      { k: 'r', l: 1, t: 'Frente ao esperado para o Inse, LP e MT (p.p.)', v: function (r) { var x = window.POS[r.cod + et]; return x ? x.dif : null; }, h: function (r) { return posicao(r.cod, et, true) || '<span class="muted">–</span>'; } },
      { k: 'p', t: 'Presentes', v: function (r) { return r.pres; }, h: function (r) { return r.pres; } },
      { k: 'pt', t: 'Participação', v: function (r) { return r.part; }, h: function (r) { return (r.part < 85 ? '⚠ ' : '') + pct(r.part); } }];
    tabela($('p-tab'), cols, P, st);
    var parc = P.filter(function (r) { return r.had < 6; });
    $('p-tab-n').textContent = 'A variação compara com a edição anterior em que a escola teve resultado. As comparáveis são as outras escolas PEI da URE com o mesmo nível de Inse; quando há menos de três, todas as PEI da etapa. Participação acima de 100% ocorre quando o boletim informa mais presentes do que matriculados.' + (parc.length ? ' A marca de horas indica etapa em que a média de horas-aula diárias de 2025 ficou abaixo de 6, embora a escola seja PEI: ' + parc.map(function (r) { return nome[r.cod]; }).join(', ') + '.' : '');
    var per = D.pei.map(function (e) { var o = { cod: e[0] }; [2021, 2023, 2025].forEach(function (y) { var x = hist(e[0], et, c, y); o['v' + (y % 100)] = x ? x[4] : null; }); return o; }).filter(function (o) { return o.v21 != null || o.v23 != null || o.v25 != null; });
    tabela($('p-per'), [{ k: 'nome', t: 'Escola', v: function (r) { return nome[r.cod]; }, h: function (r) { return link(r.cod); } },
      { k: 'ds', t: 'Jornada ampliada desde', v: function (r) { return pei[r.cod].desde; }, h: function (r) { var y = pei[r.cod].desde; return y === 2021 ? '2021 ou antes' : y; } }]
      .concat([21, 23, 25].map(function (y) { return { k: 'v' + y, t: '20' + y, v: function (r) { return r['v' + y]; }, h: function (r) { return pct(r['v' + y]); } }; }))
      .concat([{ k: 'dd', t: '2023 a 2025 (p.p.)', v: function (r) { return r.v23 == null || r.v25 == null ? null : r.v25 - r.v23; }, h: function (r) { return r.v23 == null || r.v25 == null ? '–' : sinal(r.v25 - r.v23); } }]), per, sp);
  }
  // lista atual: as 22 da comparação de 2025 e as 13 que hoje também são PEI
  (function () {
    var L = D.pei.map(function (e) { return { cod: e[0], h: e[1], c: 1 }; }).concat(Object.keys(window.PEI_HOJE).map(function (k) { return { cod: +k, h: window.PEI_HOJE[k], c: 0 }; }));
    tabela($('p-lista'), [{ k: 'nome', t: 'Escola', v: function (r) { return nome[r.cod]; }, h: function (r) { return link(r.cod); } },
      { k: 'h', t: 'Carga PEI', v: function (r) { return r.h; }, h: function (r) { return r.h + ' h'; } },
      { k: 'c', l: 1, t: 'Grupo na comparação de 2025', v: function (r) { return r.c; }, h: function (r) { return r.c ? 'PEI' : '<span class="tag alerta">tempo parcial</span>'; } }], L, { k: 'nome', d: 1 });
  })();
  liga('p-s-c', 'c', render);
  window.ABAS.pei = function (etapa) { state.et = etapa; render(); };
})();
