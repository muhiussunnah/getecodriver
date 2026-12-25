// Tire sidewall code reader: size, overall diameter, load index, speed symbol and load range,
// plus an optional second code (does the replacement meet the original?) and a GVWR check.
// Kind: tire-code. Element ids start with "tcd-". Contract: src/calculators/README.md.
// Shared module: pages set everything page-specific with calculatorOptions:
//   {"title", "help", "note",
//    "code"         sidewall code the tool opens with, e.g. "P225/65R17 102H",
//    "compare"      optional second code in the replacement box, e.g. "225/65R17 102T",
//    "gvwr"         optional gross vehicle weight rating in lb,
//    "vehicle"      "car" or "truck" (truck = SUV, van, pickup or trailer; see FMVSS 110 below),
//    "limitMph"     optional speed to measure the margin against, e.g. 85,
//    "limitLabel"   words for that speed, e.g. "the highest posted US limit",
//    "first"        "speed" (default) or "load": which result tiles come first,
//    "trailerPsi"   optional {letter: psi} of maximum-load pressures for ST trailer tires; the
//                   module has none of its own, so the page that passes them must source them}
//
// Table sources:
// - Load index 0 to 120 in kg: UN Regulation 30 text, Annex 4, as published in Australian Design
//   Rule 23/03 (legislation.gov.au F2018L01518). 60 to 200: UN Regulation 54 text, Annex 4, in
//   Australian Design Rule 96/00 (F2018L01517). The two tables agree from 60 to 119.
//   Pounds = kg x 2.20462, rounded. That equals the pound chart Les Schwab prints for 65 to 150,
//   except five values the chart prints 1 lb lower; LOAD_LB holds those as printed.
// - Speed symbols in km/h: L to Y from ADR 23/03 2.34.1; F to K from ADR 96/00 2.31.2.
//   mph values: Les Schwab speed rating chart; Continental's chart prints the same J to Y values.
// - Load range letter to ply rating: Toyo Tires commercial data book; the California Highway
//   Patrol tire guide HPG 83.2 lists the same letters.
// - Load range pressures C, D and E (light truck, up to 295 mm wide): FMVSS No. 138 (49 CFR 571.138) Table 1.
//   Wider light truck tires (FMVSS No. 139 splits them at 295 mm, or 11.5 in) reach maximum load at a lower
//   pressure: Toyo's load tables print 35, 50, 65 and 80 psi for C, D, E and F in every wide size they list.
// - A P to LT swap: Toyo bulletin TSD-12-011 says an LT tire needs more air to carry the P tire's load.
// - Passenger tires on an SUV, van, truck or trailer: load rating divided by 1.10,
//   FMVSS No. 110 (49 CFR 571.110) S4.2.2.2.
// Diameter = rim x 25.4 + 2 x width x aspect / 100, in mm. It is the nominal size, not a measurement.

// kg for load index 0, 1, 2 ... 200
var LOAD_KG = [45, 46.2, 47.5, 48.7, 50, 51.5, 53, 54.5, 56, 58, 60, 61.5, 63, 65, 67, 69, 71, 73, 75, 77.5,
  80, 82.5, 85, 87.5, 90, 92.5, 95, 97.5, 100, 103, 106, 109, 112, 115, 118, 121, 125, 128, 132, 136,
  140, 145, 150, 155, 160, 165, 170, 175, 180, 185, 190, 195, 200, 206, 212, 218, 224, 230, 236, 243,
  250, 257, 265, 272, 280, 290, 300, 307, 315, 325, 335, 345, 355, 365, 375, 387, 400, 412, 425, 437,
  450, 462, 475, 487, 500, 515, 530, 545, 560, 580, 600, 615, 630, 650, 670, 690, 710, 730, 750, 775,
  800, 825, 850, 875, 900, 925, 950, 975, 1000, 1030, 1060, 1090, 1120, 1150, 1180, 1215, 1250, 1285, 1320, 1360,
  1400, 1450, 1500, 1550, 1600, 1650, 1700, 1750, 1800, 1850, 1900, 1950, 2000, 2060, 2120, 2180, 2240, 2300, 2360, 2430,
  2500, 2575, 2650, 2725, 2800, 2900, 3000, 3075, 3150, 3250, 3350, 3450, 3550, 3650, 3750, 3875, 4000, 4125, 4250, 4375,
  4500, 4625, 4750, 4875, 5000, 5150, 5300, 5450, 5600, 5800, 6000, 6150, 6300, 6500, 6700, 6900, 7100, 7300, 7500, 7750,
  8000, 8250, 8500, 8750, 9000, 9250, 9500, 9750, 10000, 10300, 10600, 10900, 11200, 11500, 11800, 12150, 12500, 12850, 13200, 13600,
  14000];
var LOAD_LB = { 69: 716, 87: 1201, 107: 2149, 133: 4541, 148: 6944 };
// symbol: [km/h, mph]
var SPEED = { F: [80, 50], G: [90, 56], J: [100, 62], K: [110, 68], L: [120, 75], M: [130, 81], N: [140, 87],
  P: [150, 93], Q: [160, 99], R: [170, 106], S: [180, 112], T: [190, 118], U: [200, 124], H: [210, 130],
  V: [240, 149], W: [270, 168], Y: [300, 186] };
// letter: {ply rating, light-truck maximum-load pressure where a source gives one}
// wide = the same for light truck tires wider than 295 mm
var RANGE = { A: { ply: 2 }, B: { ply: 4 }, C: { ply: 6, psi: 51, wide: 35 }, D: { ply: 8, psi: 65, wide: 50 }, E: { ply: 10, psi: 80, wide: 65 },
  F: { ply: 12, wide: 80 }, G: { ply: 14 }, H: { ply: 16 }, J: { ply: 18 }, L: { ply: 20 }, M: { ply: 22 }, N: { ply: 24 } };

// The pure math, in ES5. Its source text is copied into the page script (see render), so the
// function tested in node is the one that runs in the browser.
// T = {load, lb, speed, range}. Returns {ok:false, error} or the decoded tire.
function tcdParse(text, T) {
  function bad(m) { return { ok: false, error: m }; }
  var LB = 2.20462;
  if (text === null || text === undefined) return bad('empty');
  var s = String(text).toUpperCase().replace(/[\u2010-\u2015]/g, '-').replace(/["\u201d]/g, '').replace(/[,;]/g, ' ').replace(/\s+/g, ' ');
  s = s.replace(/^ | $/g, '');
  if (!s) return bad('empty');
  if (s.length > 60) return bad('That is longer than a tire code. Type only the size, for example P225/65R17 102H.');
  var r = { ok: true }, m, rest;
  m = /^(P|LT|ST|T|HL)? ?(\d{3}) ?\/ ?(\d{2,3}) ?\/? ?(ZR|RF|R|D|B|-)? ?F? ?(\d{2}(?:\.5)?) ?(LT|C(?![A-Z0-9]))?(?= |$|\()/.exec(s);
  if (m) {
    r.kind = 'metric';
    r.prefix = m[1] || (m[6] === 'LT' ? 'LT' : (m[6] === 'C' ? 'C' : ''));
    r.width = parseInt(m[2], 10);
    r.aspect = parseInt(m[3], 10);
    r.build = m[4] === 'RF' ? 'R' : (m[4] || 'R');
    r.rim = parseFloat(m[5]);
    if (r.width < 105 || r.width > 455) return bad('A width of ' + r.width + ' mm is outside the 105 to 455 range road tires use. Check the first number.');
    if (r.aspect < 20 || r.aspect > 100) return bad('A height of ' + r.aspect + '% is outside the 20 to 100 range. Check the number after the slash.');
    if (r.rim < 10 || r.rim > 30) return bad('A ' + r.rim + '-inch wheel is outside the 10 to 30 inch range. Check the number after the R.');
    r.side = r.width * r.aspect / 100;
    r.dia = r.rim * 25.4 + 2 * r.side;
    rest = s.slice(m[0].length);
  } else {
    /* flotation size, for example 35X12.50R20LT 121R */
    m = /^(LT)? ?(\d{2}(?:\.\d{1,2})?) ?X ?(\d{1,2}(?:\.\d{1,2})?) ?(R|D|B|-) ?(\d{2}(?:\.5)?) ?(LT)?(?= |$|\()/.exec(s);
    if (!m) return bad('That does not read as a tire code. Use the order on the sidewall: width / height R wheel, then the load index and speed letter, for example P225/65R17 102H.');
    r.kind = 'flotation';
    r.prefix = 'LT';
    r.dia = parseFloat(m[2]) * 25.4;
    r.width = parseFloat(m[3]) * 25.4;
    r.build = m[4];
    r.rim = parseFloat(m[5]);
    if (r.rim < 10 || r.rim > 30 || r.dia <= r.rim * 25.4 || r.dia > 60 * 25.4 || r.width < 100) return bad('That flotation size does not add up. Check the diameter, the width and the wheel size.');
    r.side = (r.dia - r.rim * 25.4) / 2;
    r.aspect = null;
    rest = s.slice(m[0].length);
  }
  r.diaIn = r.dia / 25.4;
  r.li = null; r.liDual = null; r.sym = null; r.range = null; r.xl = false;
  rest = rest.replace(/^ | $/g, '');
  /* service description: 102H, (95Y), 125/122S, 121/118 R */
  m = /^(\()?(\d{2,3})(?: ?\/ ?(\d{2,3}))? ?([A-Z])(\d)?\)?(?= |$)/.exec(rest);
  if (m) {
    var a = parseInt(m[2], 10), b = m[3] ? parseInt(m[3], 10) : null;
    if (a >= T.load.length || (b !== null && b >= T.load.length)) return bad('Load index ' + (a >= T.load.length ? a : b) + ' is above the table, which ends at ' + (T.load.length - 1) + '.');
    if (b !== null && b > a) return bad('In a pair such as 125/122 the single-wheel load index comes first and is the higher one. Check the two numbers.');
    if (m[5] || !T.speed.hasOwnProperty(m[4])) return bad('"' + m[4] + (m[5] || '') + '" is not a speed symbol for road tires in this table (F to Y, without I, O and X). Check the letter after the load index.');
    r.li = a; r.liDual = b; r.sym = m[4];
    r.above = !!m[1] && m[4] === 'Y';
    rest = rest.slice(m[0].length).replace(/^ /, '');
  } else if (/^\(?\d/.test(rest)) {
    m = /^\(?(\d{2,3})\)?$/.exec(rest);
    if (!m) return bad('The part after the size does not read as a load index and speed letter, such as 102H or 125/122S.');
    if (parseInt(m[1], 10) >= T.load.length) return bad('Load index ' + m[1] + ' is above the table, which ends at ' + (T.load.length - 1) + '.');
    r.li = parseInt(m[1], 10); rest = '';
  }
  var parts = rest ? rest.split(' ') : [], i, p;
  for (i = 0; i < parts.length; i++) {
    p = parts[i].replace(/[()]/g, '');
    if (p === 'XL' || p === 'RF' || p === 'EL') r.xl = true;
    else if (p === 'LR' || p === 'LOAD' || p === 'RANGE' || p === 'SL' || p === 'LL' || p === 'TL' || p === 'M+S' || p === 'BSW' || p === 'OWL') continue;
    else if (/^LR[A-N]$/.test(p) && T.range.hasOwnProperty(p.charAt(2))) r.range = p.charAt(2);
    else if (/^[A-N]\d?$/.test(p) && T.range.hasOwnProperty(p.charAt(0)) && !r.range) r.range = p.charAt(0);
    else if (/\d/.test(p)) return bad('"' + p + '" after the size does not read as a load index and speed letter, such as 102H or 125/122S.');
  }
  if (r.li !== null) {
    r.kg = T.load[r.li]; r.lb = T.lb[r.li] || Math.round(r.kg * LB);
    if (r.liDual !== null) { r.kgDual = T.load[r.liDual]; r.lbDual = T.lb[r.liDual] || Math.round(r.kgDual * LB); }
  }
  if (r.sym) { r.kmh = T.speed[r.sym][0]; r.mph = T.speed[r.sym][1]; }
  if (r.range) { r.ply = T.range[r.range].ply; r.wide = r.prefix === 'LT' && r.width > 295; r.psi = (r.prefix === 'LT' ? (r.wide ? T.range[r.range].wide : T.range[r.range].psi) : (r.prefix === 'ST' ? T.range[r.range].st : null)) || null; }
  return r;
}

// Four-tire capacity against a GVWR, and original (a) against replacement (b).
function tcdCheck(a, b, gvwr, vehicle) {
  function passenger(t) { return t.prefix === 'P' || t.prefix === '' || t.prefix === 'HL'; }
  function cap(t) {
    if (!t || !t.ok || t.li === null) return null;
    var derate = vehicle === 'truck' && passenger(t);
    var one = derate ? t.lb / 1.1 : t.lb;
    return { derated: derate, one: one, four: one * 4 };
  }
  var out = { a: cap(a), b: cap(b), gvwr: null, cmp: null };
  var g = typeof gvwr === 'number' && isFinite(gvwr) && gvwr >= 500 && gvwr <= 80000 ? gvwr : null;
  if (g) {
    out.gvwr = { lb: g };
    if (out.a) out.gvwr.spareA = out.a.four - g;
    if (out.b) out.gvwr.spareB = out.b.four - g;
  }
  if (a && b && a.ok && b.ok) {
    var c = { load: null, speed: null, range: null, diaPct: (b.dia - a.dia) / a.dia * 100 };
    c.sameSize = a.kind === b.kind && a.width === b.width && a.aspect === b.aspect && a.rim === b.rim && a.dia === b.dia;
    c.sameRim = a.rim === b.rim;
    c.toLT = passenger(a) && b.prefix === 'LT';
    c.fromLT = a.prefix === 'LT' && passenger(b);
    c.cut = c.fromLT && vehicle === 'truck';
    if (a.li !== null && b.li !== null) {
      c.load = c.cut ? Math.round(b.lb / 1.1) - a.lb : b.lb - a.lb;
      c.dual = a.liDual !== null ? (b.liDual !== null ? b.lbDual - a.lbDual : null) : 0;
    }
    if (a.sym && b.sym) c.speed = (b.kmh + (b.above ? 1 : 0)) - (a.kmh + (a.above ? 1 : 0));
    if (a.range) c.range = b.range ? b.ply - a.ply : null;
    c.known = c.load !== null && c.speed !== null;
    c.meets = c.known && c.load >= 0 && c.speed >= 0 && (c.dual === null ? false : c.dual >= 0) && (!a.range || (c.range !== null && c.range >= 0));
    out.cmp = c;
  }
  return out;
}

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function tables(opts) {
  var range = JSON.parse(JSON.stringify(RANGE)), add = (opts && opts.trailerPsi) || {};
  Object.keys(add).forEach(k => { if (range[k] && add[k] > 0) range[k].st = add[k]; });
  return { load: LOAD_KG, lb: LOAD_LB, speed: SPEED, range: range };
}

module.exports = {
  title: 'Tire code reader',
  _parse: tcdParse,
  _check: tcdCheck,
  _tables: tables,
  render(h, opts) {
    opts = opts || {};
    const T = tables(opts);
    const title = esc(opts.title || 'Tire code reader');
    const code = opts.code || 'P225/65R17 102H';
    const compare = opts.compare || '';
    const gvwr = (typeof opts.gvwr === 'number' && isFinite(opts.gvwr) && opts.gvwr > 0) ? opts.gvwr : '';
    const vehicle = opts.vehicle === 'truck' ? 'truck' : 'car';
    const limit = (typeof opts.limitMph === 'number' && opts.limitMph > 0) ? opts.limitMph : 0;
    const limitLabel = opts.limitLabel || 'that limit';
    const text = (id, label, value, ph) => `<label class="calc-field" for="${id}"><span>${label}</span><span class="calc-input"><input id="${id}" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="60" value="${esc(value)}" placeholder="${esc(ph)}"></span></label>`;
    const speedTiles = h.calcOut('tcd-speed', 'speed symbol, tested maximum')
      + (limit ? '\n    ' + h.calcOut('tcd-margin', 'above ' + esc(limitLabel) + ' (' + limit + ' mph)') : '');
    const loadTiles = h.calcOut('tcd-load', 'load index, maximum per tire')
      + '\n    ' + h.calcOut('tcd-load4', 'four tires together');
    const inner = `
  <div class="calc-grid">
    ${text('tcd-a', 'Code on your original tire', code, 'P225/65R17 102H')}
    ${text('tcd-b', 'Replacement code (optional)', compare, '225/65R17 102T')}
    ${h.calcField('tcd-gvwr', 'Door-label GVWR (optional)', gvwr, '1', 'lb')}
    ${h.calcSelect('tcd-veh', 'Vehicle type', [
      { value: 'car', label: 'Passenger car', selected: vehicle === 'car' },
      { value: 'truck', label: 'SUV, van, pickup or trailer', selected: vehicle === 'truck' },
    ])}
  </div>
  <p class="calc-help" id="tcd-err" role="alert" style="margin:1rem 0 0;color:var(--ink);font-weight:600;display:none"></p>
  <div class="calc-results" aria-live="polite">
    ${opts.first === 'load' ? loadTiles + '\n    ' + speedTiles : speedTiles + '\n    ' + loadTiles}
    ${h.calcOut('tcd-dia', 'overall diameter')}
    ${h.calcOut('tcd-range', 'load range')}
  </div>
  <p class="calc-help" id="tcd-read" style="margin:1rem 0 0;color:var(--ink)">-</p>
  <p class="calc-help" id="tcd-gv" style="margin:.6rem 0 0;color:var(--ink)"></p>
  <div id="tcd-cmpbox" style="display:none">
    <p class="calc-help" id="tcd-verdict" style="margin:1.2rem 0 0;color:var(--ink);font-weight:600">-</p>
    <div class="calc-table-wrap"><table><thead><tr><th>Check</th><th>Original</th><th>Replacement</th><th>Result</th></tr></thead><tbody>
      <tr><td>Load per tire</td><td id="tcd-c-la">-</td><td id="tcd-c-lb">-</td><td id="tcd-c-lr">-</td></tr>
      <tr><td>Speed symbol</td><td id="tcd-c-sa">-</td><td id="tcd-c-sb">-</td><td id="tcd-c-sr">-</td></tr>
      <tr><td>Load range</td><td id="tcd-c-ra">-</td><td id="tcd-c-rb">-</td><td id="tcd-c-rr">-</td></tr>
      <tr><td>Overall diameter</td><td id="tcd-c-da">-</td><td id="tcd-c-db">-</td><td id="tcd-c-dr">-</td></tr>
    </tbody></table></div>
  </div>`;
    const help = opts.help || 'Type or paste the code from the sidewall, such as P225/65R17 102H or LT275/70R18 125/122S E. Add a second code to see whether a replacement tire meets the original.';
    const note = opts.note || 'Load index and speed symbols: the tables in UN Regulations 30 and 54, as published in Australian Design Rules 23/03 and 96/00. Pounds are kilograms × 2.20462, rounded, so a sidewall can differ by a few pounds. '
      + 'Load range letters: Toyo Tires; pressures for C, D and E: FMVSS No. 138 Table 1, or Toyo load tables for tires wider than 295 mm. Passenger tires on an SUV, van, truck or trailer count at their load rating divided by 1.10 (FMVSS No. 110 S4.2.2.2). '
      + 'The diameter is worked out from the size code, not measured. The four-tire figure is a simple total; axle limits (GAWR) on the door label also apply. '
      + 'A speed symbol is a laboratory limit, not a recommended speed. Follow the tire size and ratings in your owner\'s manual and on the door placard.';
    return h.calcSection(title, help, inner, note) + `
<script>
(function(){
  var T=${JSON.stringify(T)};
  var LIMIT=${limit};
  var parse=${tcdParse.toString()};
  var check=${tcdCheck.toString()};
  function el(id){return document.getElementById(id);}
  function set(id,t){var e=el(id);if(e)e.textContent=t;}
  function show(id,on){var e=el(id);if(e)e.style.display=on?'':'none';}
  function grp(n){return String(Math.round(Math.abs(n))).replace(/\\B(?=(\\d{3})+(?!\\d))/g,',');}
  function sgn(n,u){var r=Math.round(n);return (r>0?'+':(r<0?'\\u2212':''))+grp(r)+u;}
  function kg(n){return n%1?n.toFixed(1):grp(n);}
  function load(t){return t.li===null?'-':grp(t.lb)+' lb ('+kg(t.kg)+' kg)';}
  function speed(t){return t.sym?(t.above?'over ':'')+t.mph+' mph ('+t.kmh+' km/h)':'-';}
  function range(t){return t.range?t.range+' ('+t.ply+'-ply rating)':(t.xl?'XL (extra load)':'none marked');}
  function read(t){
    var s=[];
    if(t.kind==='metric'){
      s.push(t.width+' mm wide ('+(t.width/25.4).toFixed(1)+' in)');
      s.push('sidewall '+t.aspect+'% of the width, about '+(t.side/25.4).toFixed(1)+' in tall');
    } else s.push((t.width/25.4).toFixed(1)+' in wide');
    s.push(t.rim+'-inch wheel');
    if(t.li!==null)s.push('load index '+t.li+(t.liDual!==null?' (single wheel) and '+t.liDual+' (dual wheels, '+grp(t.lbDual)+' lb each)':''));
    if(t.sym)s.push('speed symbol '+(t.above?'(Y), above 186 mph':t.sym));
    if(t.range&&t.psi)s.push('load range '+t.range+': '+(t.prefix==='ST'?'trailer':'light-truck')+' tires '+(t.wide?'wider than 295 mm ':'')+'reach maximum load at '+t.psi+' psi');
    var x=s.join('; ')+'.';
    if(t.li===null)x+=' This code has no load index, so read the maximum load on the sidewall itself.';
    else if(!t.sym)x+=' Add the letter after the load index to see the speed.';
    return x.charAt(0).toUpperCase()+x.slice(1);
  }
  function blank(){var ids=['tcd-speed','tcd-margin','tcd-load','tcd-load4','tcd-dia','tcd-range','tcd-read'];for(var i=0;i<ids.length;i++)set(ids[i],'-');set('tcd-gv','');show('tcd-cmpbox',false);}
  function err(m){set('tcd-err',m);show('tcd-err',!!m);}
  function run(){
    var a=parse(el('tcd-a').value,T),bt=el('tcd-b').value,b=/\\S/.test(bt)?parse(bt,T):null;
    var g=parseFloat(el('tcd-gvwr').value),veh=el('tcd-veh').value;
    if(!a.ok){blank();err(a.error==='empty'?'Type the code from your tire sidewall to start.':'Original tire: '+a.error);return;}
    err(b&&!b.ok?'Replacement tire: '+b.error:'');
    var c=check(a,b&&b.ok?b:null,g,veh);
    set('tcd-speed',speed(a));
    if(LIMIT)set('tcd-margin',a.sym?sgn(a.mph-LIMIT,' mph'):'-');
    set('tcd-load',load(a));
    set('tcd-load4',a.li===null?'-':grp(a.lb*4)+' lb ('+kg(a.kg*4)+' kg)');
    set('tcd-dia',a.diaIn.toFixed(1)+' in ('+Math.round(a.dia)+' mm)');
    set('tcd-range',range(a));
    set('tcd-read',read(a));
    var gv='';
    if(c.gvwr&&c.a){
      var one=function(cap,sp,who){return who+' carry '+grp(cap.four)+' lb'+(cap.derated?' after the 1.10 reduction for passenger tires on this vehicle type':'')+(sp>=0?', '+grp(sp)+' lb above the ':', '+grp(sp)+' lb below the ')+grp(c.gvwr.lb)+' lb GVWR.';};
      gv=one(c.a,c.gvwr.spareA,'Four original tires');
      if(c.b)gv+=' '+one(c.b,c.gvwr.spareB,'Four replacement tires');
      gv+=' Check each axle against its GAWR too.';
    }
    set('tcd-gv',gv);
    var q=c.cmp;show('tcd-cmpbox',!!q);
    if(!q)return;
    var yes='meets it',no='below the original',unk='-';
    set('tcd-c-la',load(a));set('tcd-c-lb',load(b));
    set('tcd-c-lr',q.load===null?unk:(q.load<0||q.dual<0?no+(q.load<0?' ('+sgn(q.load,' lb')+(q.cut?' after the 1.10 reduction':'')+')':' in dual use'):(q.load>0?'higher ('+sgn(q.load,' lb')+')':yes)));
    set('tcd-c-sa',a.sym?(a.above?'(Y)':a.sym)+', '+speed(a):'-');set('tcd-c-sb',b.sym?(b.above?'(Y)':b.sym)+', '+speed(b):'-');
    set('tcd-c-sr',q.speed===null?unk:(q.speed<0?no+' ('+sgn(b.mph-a.mph,' mph')+')':(q.speed>0?'higher ('+sgn(b.mph-a.mph,' mph')+')':yes)));
    set('tcd-c-ra',range(a));set('tcd-c-rb',range(b));
    set('tcd-c-rr',a.range?(q.range===null?'not marked on the replacement':(q.range<0?no:(q.range>0?'higher':yes))):'not set by the original');
    set('tcd-c-da',a.diaIn.toFixed(1)+' in');set('tcd-c-db',b.diaIn.toFixed(1)+' in');
    set('tcd-c-dr',q.sameSize?'same size':(q.diaPct>=0?'+':'\\u2212')+Math.abs(q.diaPct).toFixed(1)+'%');
    var v;
    if(!q.known)v='Add the load index and speed letter to both codes to compare them.';
    else if(q.meets)v='The replacement meets or exceeds the original on '+(q.toLT?'maximum load':'load')+' and speed.';
    else {
      var low=[];
      if(q.load<0||q.dual<0||q.dual===null)low.push('load index');
      if(q.speed<0)low.push('speed symbol');
      if(a.range&&(q.range===null||q.range<0))low.push('load range');
      v='The replacement falls short of the original on '+low.join(' and ')+'.';
    }
    if(q.toLT)v+=' But an LT tire carries less than a P tire at the same pressure. Do not keep the pressure on your door placard: have a tire shop work out the higher pressure this tire needs, and never exceed the one on its sidewall.';
    if(q.known&&!q.sameSize)v+=q.sameRim?' It is also a different size, so ask your vehicle or tire maker whether it is approved.':' It also needs a different wheel, so ask your vehicle or tire maker whether it is approved.';
    set('tcd-verdict',v);
  }
  var ids=['tcd-a','tcd-b','tcd-gvwr','tcd-veh'];
  for(var k=0;k<ids.length;k++){var e=el(ids[k]);if(e){e.addEventListener('input',run);e.addEventListener('change',run);}}
  run();
})();
</script>`;
  },
};
