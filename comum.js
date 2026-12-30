// Dados cruzados entre as abas: selo PEI e posição frente ao esperado para o Inse
window.ABAS = {}; window.PEI = {}; window.POS = {};
window.DPEI.pei.forEach(function (e) { window.PEI[e[0]] = e[1]; });
// Jornada: PEI só se compara com PEI, tempo parcial só com tempo parcial (os botões do alto trocam JOR.atual)
window.JOR = { atual: 'parc', TODAS: ['parc', 'pei'], NOME: { parc: 'escolas de tempo parcial', pei: 'escolas PEI' },
  de: function (cod) { return window.PEI[cod] ? 'pei' : 'parc'; },
  so: function (rs, j) { return rs.filter(function (r) { return window.JOR.de(r.cod) === (j || window.JOR.atual); }); },
  nome: function () { return window.JOR.NOME[window.JOR.atual]; },
  aviso: function (n) { return n < 12 ? ' Como são só ' + n + ' escolas, uma ou duas mudam a divisão: olhe a ordem e o índice, mais do que o grupo.' : ''; } };
// diferença, em pontos, para a média das escolas comparáveis: mesma jornada e mesmo nível de Inse (ou só mesma jornada, se houver menos de três)
[window.URE.linhas, window.DPEI.linhas].forEach(function (L) { L.forEach(function (r) {
  var m = window.JOR.so(L, window.JOR.de(r.cod)).filter(function (x) { return x.etapa === r.etapa && x.cod !== r.cod; }), i = m.filter(function (x) { return x.inse === r.inse; }), v = i.length >= 3 ? i : m.length >= 3 ? m : null;
  ['lp', 'mt'].forEach(function (c) { var s = 0, n = 0; (v || []).forEach(function (x) { s += x[c].media * x.pres; n += x.pres; }); r[c].dComp = v ? r[c].media - s / n : null; });
}); });
window.INSE.linhas.forEach(function (r) { if (r.g) window.POS[r.cod + r.e] = r; });
function selos(cod) { return window.PEI[cod] ? '<span class="tag pei">PEI ' + window.PEI[cod] + ' h</span>' : ''; }
function posicao(cod, etapa, comValor) {
  var r = window.POS[cod + etapa]; if (!r) return '';
  var v = (r.dif > 0 ? '+' : '−') + Math.abs(r.dif).toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  return '<span class="tag ' + r.g + '">' + { acima: '▲ ', dentro: '● ', abaixo: '▼ ' }[r.g] + r.g + (comValor ? '' : ' do esperado (Inse)') + '</span>' + (comValor ? ' <span class="num">' + v + '</span>' : '');
}
// Funções usadas nas abas do SARESP e do cruzamento
window.UT = (function () {
  'use strict';
  var U = { nome: {}, ETAPA: { '2EF': '2º ano do Ensino Fundamental', '5EF': '5º ano do Ensino Fundamental', '9EF': '9º ano do Ensino Fundamental' },
    GR: { atencao: ['▼ Atenção prioritária', 'Atenção prioritária'], inter: ['● Intermediário', 'Intermediário'], destaque: ['▲ Destaque', 'Destaque'] } };
  window.URE.escolas.forEach(function (e) { U.nome[e[0]] = e[1]; });
  U.esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  U.f1 = function (x) { return x == null ? '–' : x.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }); };
  U.pct = function (x) { return x == null ? '–' : U.f1(x) + '%'; };
  U.sinal = function (x) { return x == null ? '<span class="muted">–</span>' : '<span class="' + (x > 0.05 ? 'up' : x < -0.05 ? 'down' : 'muted') + '">' + (x > 0.05 ? '▲ +' : x < -0.05 ? '▼ −' : '= ') + U.f1(Math.abs(x)) + '</span>'; };
  U.tag = function (g) { return '<span class="tag ' + g + '">' + U.GR[g][0] + '</span>'; };
  // terços do índice dentro da jornada, mesma regra da aba de grupos do Saeb
  U.agrupa = function (rs) {
    var n = rs.length, k = Math.round(n / 3);
    rs.slice().sort(function (a, b) { return b.idx - a.idx; }).forEach(function (r, i) { r.pos = i + 1; r.grupo = i < k ? 'destaque' : i >= n - k ? 'atencao' : 'inter'; });
  };
  // tabela com ordenação pelo título da coluna; cols = [chave, título, valor]
  U.tabela = function (t, cols, esq, rs, st, linha) {
    t.tHead.innerHTML = '<tr>' + cols.map(function (c) { var o = st.sort === c[0] ? ' aria-sort="' + (st.dir > 0 ? 'ascending' : 'descending') + '"' : ''; return '<th' + (esq.indexOf(c[0]) >= 0 ? ' class="l"' : '') + '><button type="button" data-sort="' + c[0] + '"' + o + '>' + c[1] + '</button></th>'; }).join('') + '</tr>';
    var get = cols.filter(function (c) { return c[0] === st.sort; })[0][2];
    t.tBodies[0].innerHTML = rs.slice().sort(function (a, b) { var x = get(a), y = get(b); if (x == null) return y == null ? 0 : 1; if (y == null) return -1; return (typeof x === 'string' ? x.localeCompare(y, 'pt-BR') : x - y) * st.dir; }).map(linha).join('');
    t.tHead.querySelectorAll('button').forEach(function (b) { b.addEventListener('click', function () { var k = b.dataset.sort; if (st.sort === k) st.dir = -st.dir; else { st.sort = k; st.dir = k === 'nome' || k === 'ord' ? 1 : -1; } U.tabela(t, cols, esq, rs, st, linha); }); });
  };
  return U;
})();
