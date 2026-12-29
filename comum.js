// Dados cruzados entre as abas: selo PEI e posição frente ao esperado para o Inse
window.ABAS = {}; window.PEI = {}; window.POS = {};
window.DPEI.pei.forEach(function (e) { window.PEI[e[0]] = e[1]; });
window.INSE.linhas.forEach(function (r) { if (r.g) window.POS[r.cod + r.e] = r; });
function selos(cod) { return window.PEI[cod] ? '<span class="tag pei">PEI ' + window.PEI[cod] + ' h</span>' : ''; }
function posicao(cod, etapa, comValor) {
  var r = window.POS[cod + etapa]; if (!r) return '';
  var v = (r.dif > 0 ? '+' : '−') + Math.abs(r.dif).toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  return '<span class="tag ' + r.g + '">' + { acima: '▲ ', dentro: '● ', abaixo: '▼ ' }[r.g] + r.g + (comValor ? '' : ' do esperado (Inse)') + '</span>' + (comValor ? ' <span class="num">' + v + '</span>' : '');
}
