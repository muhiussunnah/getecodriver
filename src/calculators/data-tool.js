// Data tool: one shared module for lookups, comparisons, converters and small calculators. A page sets everything with
// "calculatorOptions", so a new page needs data, not code. Kind: data-tool. Element ids start with "dt-".
// Contract: src/calculators/README.md. The math is one pure function (compute), exported as _compute for tests.
//
// Options
//   title, help, note   strings (note may hold HTML; the page must name its sources there)
//   rows      optional dataset: [{"k": ["Ford", "F-150", "2026"], "payload": 1985, "note": "..."}]; k holds one text per level
//   levels    labels of the pick boxes, one per k position: ["Make", "Model", "Model year"]
//   start     k of the row the tool opens with (default: first row); start2 = the same for a second pick
//   picks     1 (default) or 2; with 2 the reader compares two rows ("pickLabels": ["First car", "Second car"])
//   inputs    number boxes: [{"id": "miles", "label": "Miles a year", "value": 15000, "step": "500", "unit": "mi", "min": 0, "max": 99999}]
//   selects   number menus: [{"id": "from", "label": "From", "options": [{"value": 1.609344, "label": "mph", "selected": true}]}]
//   state     {"label": "Your state", "start": "US"} adds a state menu with fuel and power prices (variables s:regular, s:mid,
//             s:premium, s:diesel in dollars per gallon and s:kwh in cents per kWh)
//   outs      result tiles: [{"id": "left", "label": "payload left", "sum": [[1, "f:payload"], [-150, "i:people"]], "digits": 0,
//             "pre": "$", "suf": " lb"}]
//               sum    list of terms that are added up; a term is [number, variable, variable, ...], all multiplied;
//                      a variable with a leading slash divides: [15000, "/f:mpg", "s:regular"]
//               over   optional second list of terms; the result is sum / over
//               text   instead of sum: a variable shown as text, e.g. "f:rule"
//               words  optional [positive, negative, zero]: shows the absolute value and the word, e.g. ["more", "less", "the same"]
//               floor0 true: a negative result shows as 0; round "up" or "down" instead of nearest
//   lines     sentences under the tiles: [{"if": [[1, "o:left"]], "op": "<", "than": 0, "then": "Over the limit.", "else": "..."}]
//               or {"show": "f:note"}; {name} inside a text is replaced by that tile's text, {f:field} by a field
//   list      optional table of all rows that share the first "match" levels with the pick:
//               {"match": 1, "title": "All {0} models", "cols": [{"label": "Model", "f": "k1"}, {"label": "MPG", "f": "mpg", "digits": 0}], "max": 60}
// Variables: f: field of pick 1, g: field of pick 2, i: input or select, s: state price, o: an earlier tile's number (unrounded).
// A blank, negative (unless min allows it), missing or impossible value shows "-", never NaN.
//
// Prices: AAA state averages as of 12/31/26 (gasprices.aaa.com/state-gas-price-averages/); US averages of the same day.
// Electricity: EIA Electric Power Monthly table 5.6.B, residential, January to October 2026 (US 18.22 cents per kWh).
var PRICES = {
  'US': { regular: 3.338, mid: 3.878, premium: 4.261, diesel: 4.877, kwh: 18.22 },
  'Alabama': { regular: 3.035, mid: 3.538, premium: 3.963, diesel: 4.678, kwh: 16.55 },
  'Alaska': { regular: 3.833, mid: 4.039, premium: 4.318, diesel: 5.291, kwh: 27.48 },
  'Arizona': { regular: 3.42, mid: 3.781, premium: 4.123, diesel: 4.923, kwh: 15.32 },
  'Arkansas': { regular: 2.929, mid: 3.429, premium: 3.806, diesel: 4.369, kwh: 13.85 },
  'California': { regular: 5.178, mid: 5.412, premium: 5.612, diesel: 6.667, kwh: 32.4 },
  'Colorado': { regular: 3.073, mid: 3.485, premium: 3.821, diesel: 4.352, kwh: 16.93 },
  'Connecticut': { regular: 3.44, mid: 4.173, premium: 4.584, diesel: 5.548, kwh: 27.27 },
  'Delaware': { regular: 3.113, mid: 3.79, premium: 4.072, diesel: 5.119, kwh: 18.21 },
  'District of Columbia': { regular: 3.79, mid: 4.479, premium: 4.748, diesel: 5.975, kwh: 25.09 },
  'Florida': { regular: 3.227, mid: 3.704, premium: 4.044, diesel: 4.899, kwh: 15.26 },
  'Georgia': { regular: 2.836, mid: 3.325, premium: 3.761, diesel: 4.456, kwh: 15.54 },
  'Hawaii': { regular: 5.494, mid: 5.786, premium: 6.054, diesel: 7.144, kwh: 46.97 },
  'Idaho': { regular: 3.105, mid: 3.408, premium: 3.685, diesel: 4.674, kwh: 13.15 },
  'Illinois': { regular: 3.615, mid: 4.223, premium: 4.78, diesel: 4.836, kwh: 19.28 },
  'Indiana': { regular: 3.493, mid: 4.071, premium: 4.594, diesel: 4.936, kwh: 17.13 },
  'Iowa': { regular: 2.811, mid: 3.158, premium: 3.71, diesel: 4.24, kwh: 14.58 },
  'Kansas': { regular: 2.905, mid: 3.27, premium: 3.645, diesel: 4.194, kwh: 15.34 },
  'Kentucky': { regular: 3.041, mid: 3.624, premium: 4.072, diesel: 4.599, kwh: 14.12 },
  'Louisiana': { regular: 3.009, mid: 3.529, premium: 3.943, diesel: 4.563, kwh: 13.3 },
  'Maine': { regular: 3.347, mid: 3.885, premium: 4.379, diesel: 5.382, kwh: 30.34 },
  'Maryland': { regular: 3.243, mid: 3.871, premium: 4.171, diesel: 5.178, kwh: 21.4 },
  'Massachusetts': { regular: 3.346, mid: 4.027, premium: 4.444, diesel: 5.358, kwh: 30.33 },
  'Michigan': { regular: 3.371, mid: 4.027, premium: 4.624, diesel: 4.846, kwh: 21.95 },
  'Minnesota': { regular: 3.035, mid: 3.523, premium: 4.055, diesel: 4.517, kwh: 16.48 },
  'Mississippi': { regular: 3.045, mid: 3.529, premium: 3.921, diesel: 4.52, kwh: 15.01 },
  'Missouri': { regular: 2.963, mid: 3.356, premium: 3.705, diesel: 4.246, kwh: 14.41 },
  'Montana': { regular: 3.26, mid: 3.563, premium: 3.93, diesel: 4.367, kwh: 14.35 },
  'Nebraska': { regular: 3.074, mid: 3.319, premium: 3.858, diesel: 4.276, kwh: 13.08 },
  'Nevada': { regular: 4.191, mid: 4.496, premium: 4.805, diesel: 5.592, kwh: 13.38 },
  'New Hampshire': { regular: 3.298, mid: 3.897, premium: 4.348, diesel: 5.24, kwh: 27.28 },
  'New Jersey': { regular: 3.363, mid: 3.983, premium: 4.31, diesel: 5.098, kwh: 24.09 },
  'New Mexico': { regular: 3.143, mid: 3.586, premium: 3.91, diesel: 4.461, kwh: 15.59 },
  'New York': { regular: 3.543, mid: 4.126, premium: 4.52, diesel: 5.669, kwh: 29.12 },
  'North Carolina': { regular: 3.125, mid: 3.61, premium: 4.012, diesel: 4.7, kwh: 15.14 },
  'North Dakota': { regular: 3.027, mid: 3.401, premium: 3.779, diesel: 4.532, kwh: 12.68 },
  'Ohio': { regular: 2.905, mid: 3.462, premium: 3.997, diesel: 4.584, kwh: 18.91 },
  'Oklahoma': { regular: 2.822, mid: 3.26, premium: 3.561, diesel: 3.998, kwh: 14.06 },
  'Oregon': { regular: 3.689, mid: 3.957, premium: 4.255, diesel: 5.367, kwh: 15.56 },
  'Pennsylvania': { regular: 3.589, mid: 4.086, premium: 4.472, diesel: 5.661, kwh: 21.31 },
  'Rhode Island': { regular: 3.302, mid: 4.051, premium: 4.423, diesel: 5.198, kwh: 29.54 },
  'South Carolina': { regular: 3.024, mid: 3.518, premium: 3.905, diesel: 4.424, kwh: 16.05 },
  'South Dakota': { regular: 3.042, mid: 3.31, premium: 3.805, diesel: 4.269, kwh: 14.83 },
  'Tennessee': { regular: 3.024, mid: 3.557, premium: 3.969, diesel: 4.599, kwh: 13.68 },
  'Texas': { regular: 2.944, mid: 3.48, premium: 3.859, diesel: 4.293, kwh: 16.03 },
  'Utah': { regular: 3.09, mid: 3.377, premium: 3.617, diesel: 4.643, kwh: 13.18 },
  'Vermont': { regular: 3.524, mid: 4.134, premium: 4.576, diesel: 5.25, kwh: 24.17 },
  'Virginia': { regular: 3.241, mid: 3.769, premium: 4.164, diesel: 5.297, kwh: 17.09 },
  'Washington': { regular: 4.07, mid: 4.37, premium: 4.637, diesel: 5.808, kwh: 14.52 },
  'West Virginia': { regular: 3.167, mid: 3.589, premium: 4.024, diesel: 5.277, kwh: 15.72 },
  'Wisconsin': { regular: 2.947, mid: 3.57, premium: 4.112, diesel: 4.53, kwh: 19.08 },
  'Wyoming': { regular: 3.187, mid: 3.505, premium: 3.8, diesel: 4.698, kwh: 14.22 },
};

function compute(O, picks, inp) {
  function row(keys) {
    var R = O.rows || [], i, j, ok;
    for (i = 0; i < R.length; i++) {
      ok = keys && keys.length === R[i].k.length;
      for (j = 0; ok && j < R[i].k.length; j++) if (String(R[i].k[j]) !== String(keys[j])) ok = false;
      if (ok) return R[i];
    }
    return null;
  }
  var F = row(picks[0]), G = row(picks[1]), S = O.state && O._prices ? O._prices[inp._state] : null, N = {}, T = {}, tiles = [], lines = [];
  function raw(v) {
    var s = v.charAt(0), n = v.slice(2), r = s === 'f' ? F : s === 'g' ? G : null;
    if (r) return /^k\d$/.test(n) ? r.k[+n.slice(1)] : r[n];
    if (s === 's') return S ? S[n] : null;
    if (s === 'o') return N[n];
    if (s === 'i') return inp[n];
    return null;
  }
  function num(v) {
    var x = raw(v), a, i;
    if (x === null || x === undefined || x === '' || (typeof x === 'string' && !x.replace(/\s/g, ''))) return null;
    x = Number(x);
    if (!isFinite(x)) return null;
    if (v.charAt(0) === 'i') {
      a = O.inputs || [];
      for (i = 0; i < a.length; i++) if (a[i].id === v.slice(2)) {
        if (x < (a[i].min === undefined ? 0 : a[i].min) || (a[i].max !== undefined && x > a[i].max)) return null;
      }
    }
    return x;
  }
  function total(terms) {
    var t = 0, i, j, p, v, x;
    if (typeof terms === 'number') return terms;
    for (i = 0; i < terms.length; i++) {
      p = terms[i][0];
      for (j = 1; j < terms[i].length; j++) {
        v = terms[i][j];
        x = num(v.charAt(0) === '/' ? v.slice(1) : v);
        if (x === null) return null;
        if (v.charAt(0) === '/') { if (x === 0) return null; p = p / x; } else p = p * x;
      }
      t += p;
    }
    return isFinite(t) ? t : null;
  }
  function fmt(x, o) {
    if (x === null || x === undefined) return '-';
    var d = o.digits || 0, m = Math.pow(10, d), a = Math.abs(x) * m, s, w = '';
    a = (o.round === 'up' ? Math.ceil(a - 1e-9) : o.round === 'down' ? Math.floor(a + 1e-9) : Math.round(a + 1e-9)) / m;
    s = a.toFixed(d).split('.');
    s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    if (o.words) { w = a === 0 ? o.words[2] : x > 0 ? o.words[0] : o.words[1]; if (a === 0) return w; w = ' ' + w; }
    return (x < 0 && a !== 0 && !o.words ? '-' : '') + (o.pre || '') + s.join('.') + (o.suf || '') + w;
  }
  function fill(t) {
    return String(t).replace(/\{([^}]+)\}/g, function (m, n) {
      if (T[n] !== undefined) return T[n];
      if (/^[fgis]:/.test(n)) { var v = raw(n); return v === null || v === undefined || v === '' ? '-' : String(v); }
      return m;
    });
  }
  (O.outs || []).forEach(function (o) {
    var x = null, y, t;
    if (o.text) { t = raw(o.text); t = t === null || t === undefined || t === '' ? '-' : String(t); }
    else {
      x = total(o.sum);
      if (x !== null && o.over) { y = total(o.over); x = y === null || y === 0 ? null : x / y; }
      if (x !== null && o.floor0 && x < 0) x = 0;
      t = fmt(x, o);
    }
    N[o.id] = x; T[o.id] = t; tiles.push([o.id, t]);
  });
  (O.lines || []).forEach(function (l) {
    var t, a, b, ok;
    if (l.show) { t = raw(l.show); if (t !== null && t !== undefined && t !== '') lines.push(String(t)); return; }
    a = total(l['if']); b = total(l.than === undefined ? 0 : l.than);
    if (a === null || b === null) return;
    ok = l.op === '<' ? a < b : l.op === '<=' ? a <= b : l.op === '>=' ? a >= b : l.op === '=' ? a === b : a > b;
    t = ok ? l.then : l['else'];
    if (t) lines.push(fill(t));
  });
  var list = null, L = O.list, out = [];
  if (L && F) {
    (O.rows || []).forEach(function (r) {
      for (var j = 0; j < L.match; j++) if (r.k[j] !== F.k[j]) return;
      if (out.length < (L.max || 60)) out.push(L.cols.map(function (c) {
        var v = /^k\d$/.test(c.f) ? r.k[+c.f.slice(1)] : r[c.f];
        return v === null || v === undefined || v === '' ? '-' : typeof v === 'number' ? fmt(v, c) : String(v);
      }));
    });
    list = { title: String(L.title || '').replace(/\{(\d)\}/g, function (m, n) { return F.k[+n]; }), rows: out };
  }
  return { tiles: tiles, lines: lines, list: list, nums: N };
}

function client(O, compute) {
  function el(id) { return document.getElementById(id); }
  var P = O.picks === 2 ? 2 : O.rows ? 1 : 0, n = (O.levels || []).length;
  function opts(p, lv) {
    var seen = {}, a = [], i, j, r, ok;
    for (i = 0; i < O.rows.length; i++) {
      r = O.rows[i]; ok = true;
      for (j = 0; j < lv; j++) if (String(r.k[j]) !== el('dt-' + p + '-' + j).value) ok = false;
      if (ok && !seen['x' + r.k[lv]]) { seen['x' + r.k[lv]] = 1; a.push(String(r.k[lv])); }
    }
    return a;
  }
  function fillBoxes(p, from, want) {
    for (var lv = from; lv < n; lv++) {
      var s = el('dt-' + p + '-' + lv), old = want ? String(want[lv]) : s.value, a = opts(p, lv), i, o;
      while (s.firstChild) s.removeChild(s.firstChild);
      for (i = 0; i < a.length; i++) { o = document.createElement('option'); o.value = a[i]; o.appendChild(document.createTextNode(a[i])); s.appendChild(o); }
      s.value = a.indexOf(old) >= 0 ? old : a[0];
    }
  }
  function show() {
    var picks = [], p, j, k, inp = {}, r, box, i, t, tr, td;
    for (p = 0; p < P; p++) { k = []; for (j = 0; j < n; j++) k.push(el('dt-' + p + '-' + j).value); picks.push(k); }
    (O.inputs || []).concat(O.selects || []).forEach(function (x) { inp[x.id] = el('dt-i-' + x.id).value; });
    if (O.state) inp._state = el('dt-state').value;
    r = compute(O, picks, inp);
    r.tiles.forEach(function (x) { el('dt-' + x[0]).textContent = x[1]; });
    box = el('dt-lines'); while (box.firstChild) box.removeChild(box.firstChild);
    r.lines.forEach(function (x) { var q = document.createElement('p'); q.appendChild(document.createTextNode(x)); box.appendChild(q); });
    if (O.list && r.list) {
      el('dt-list-title').textContent = r.list.title; t = el('dt-list'); while (t.firstChild) t.removeChild(t.firstChild);
      for (i = 0; i < r.list.rows.length; i++) {
        tr = document.createElement('tr');
        for (j = 0; j < r.list.rows[i].length; j++) { td = document.createElement('td'); td.appendChild(document.createTextNode(r.list.rows[i][j])); tr.appendChild(td); }
        t.appendChild(tr);
      }
    }
  }
  function on(e, f) { e.addEventListener('input', f); e.addEventListener('change', f); }
  for (var p = 0; p < P; p++) {
    fillBoxes(p, 0, (p ? O.start2 : O.start) || O.rows[Math.min(p, O.rows.length - 1)].k);
    for (var j = 0; j < n; j++) (function (p, j) { on(el('dt-' + p + '-' + j), function () { fillBoxes(p, j + 1); show(); }); })(p, j);
  }
  (O.inputs || []).concat(O.selects || []).forEach(function (x) { on(el('dt-i-' + x.id), show); });
  if (O.state) on(el('dt-state'), show);
  show();
}

module.exports = {
  title: 'Lookup and calculator',
  _compute: function (o, picks, inp) { return compute(Object.assign({}, o, { _prices: PRICES }), picks, inp); },
  _prices: PRICES,
  render(h, opts) {
    const o = Object.assign({}, opts), P = o.picks === 2 ? 2 : o.rows ? 1 : 0, e = h.escAttr;
    const text = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
    const pick = p => (o.levels || []).map((l, j) => h.calcSelect(`dt-${p}-${j}`, (P === 2 ? ((o.pickLabels || ['First', 'Second'])[p] + ': ') : '') + l,
      [{ value: String(((p ? o.start2 : o.start) || o.rows[Math.min(p, o.rows.length - 1)].k)[j]), label: String(((p ? o.start2 : o.start) || o.rows[Math.min(p, o.rows.length - 1)].k)[j]), selected: true }])).join('\n    ');
    const st = o.state ? h.calcSelect('dt-state', o.state.label || 'Your state', Object.keys(PRICES).map(s => ({ value: s, label: s === 'US' ? 'US average' : s, selected: s === (o.state.start || 'US') }))) : '';
    const inner = `
  <div class="calc-grid">
    ${Array.from({ length: P }, (_, p) => pick(p)).join('\n    ')}
    ${(o.selects || []).map(s => h.calcSelect('dt-i-' + s.id, s.label, s.options)).join('\n    ')}
    ${(o.inputs || []).map(f => h.calcField('dt-i-' + f.id, f.label, f.value, f.step || '1', f.unit || '')).join('\n    ')}
    ${st}
  </div>
  <div class="calc-results" aria-live="polite">
    ${(o.outs || []).map(t => h.calcOut('dt-' + t.id, t.label)).join('\n    ')}
  </div>
  <div id="dt-lines" style="margin-top:1rem" aria-live="polite"></div>${o.list ? `
  <p><b id="dt-list-title"></b></p>
  <div class="calc-table-wrap"><table><thead><tr>${o.list.cols.map(c => `<th>${text(c.label)}</th>`).join('')}</tr></thead><tbody id="dt-list"></tbody></table></div>` : ''}`;
    const data = Object.assign({}, o); delete data.help; delete data.note;
    if (o.state) data._prices = PRICES;
    const json = JSON.stringify(data).replace(/</g, '\\u003c').replace(/\u2028|\u2029/g, ' ');
    return h.calcSection(o.title || this.title, o.help || '', inner, o.note || '')
      + `<script>
(function(){
${compute.toString()}
${client.toString()}
client(${json}, compute);
})();
</script>`;
  },
};
