// Premium gas cost calculator: what premium gasoline adds to a car's fuel bill compared with regular, at the
// reader's state AAA averages or at the prices they type: fuel per year on each grade, extra dollars per year,
// extra per full tank, extra cents per mile, the premium-minus-regular gap, and the MPG gain premium would need
// to pay for itself. A small table adds mid-grade and the states with the narrowest and widest gap.
// Shared by the brand pages ("does <make> require premium gas"); nothing about any make is hard-coded here.
// First used by /does-lexus-require-premium-gas/. Contract: src/calculators/README.md. Ids use the pgc- prefix.
//
// calculatorOptions (all optional):
//   "title":  heading and table-of-contents label. Default "Premium gas cost calculator".
//   "models": list for the model picker, [{"name": "2027 RX 350 AWD", "mpg": 24, "tank": 17.8}, ...].
//             "name" is plain text, "mpg" the EPA combined MPG, "tank" the fuel tank in gallons (leave it out
//             when unknown: the tank field then starts empty and "extra per full tank" shows "-").
//             Add "selected": true to one item to preselect it. Without "models" the picker is not rendered.
//   "mpg":    starting combined MPG when no model is marked "selected". With "models", the first model whose
//             MPG equals "mpg" is preselected; if none matches, the picker starts on "Other car" with this
//             MPG and an empty tank field. Without "mpg" the first model is preselected. Without "models"
//             and "mpg" the field starts at 25, an example value (say so in your "note").
//   "miles":  starting miles per year. Default 15000 (the distance fueleconomy.gov uses for annual fuel cost).
//   "help":   plain text that replaces the whole help line under the heading.
//   "note":   plain text that replaces the whole note under the tool (name the page's own sources here).
//
// Prices: AAA state averages for regular, mid-grade and premium gasoline, as of 12/12/26
// (gasprices.aaa.com/state-gas-price-averages/). US row: AAA national averages that day, $3.4339 regular,
// $3.9768 mid-grade and $4.3603 premium, used as $3.434, $3.977 and $4.360.
// The math assumes the same MPG on both grades. It prices the fuel; it does not say which grade a car needs.

// state: [regular, mid-grade, premium], dollars per gallon
var PGC_PRICES = {
  'Alabama': [3.1290, 3.6324, 4.0521],
  'Alaska': [3.9469, 4.1861, 4.4044],
  'Arizona': [3.6337, 4.0066, 4.3324],
  'Arkansas': [2.9402, 3.4469, 3.8527],
  'California': [5.2218, 5.4647, 5.6627],
  'Colorado': [3.1236, 3.5123, 3.8435],
  'Connecticut': [3.6180, 4.3433, 4.7302],
  'Delaware': [3.2995, 3.9164, 4.2034],
  'District of Columbia': [3.8937, 4.5390, 4.9068],
  'Florida': [3.3292, 3.8051, 4.1413],
  'Georgia': [2.9454, 3.4356, 3.8818],
  'Hawaii': [5.5434, 5.8508, 6.0860],
  'Idaho': [3.3073, 3.6318, 3.8834],
  'Illinois': [3.6349, 4.2564, 4.8258],
  'Indiana': [3.4508, 4.0472, 4.5687],
  'Iowa': [3.0031, 3.3488, 3.9185],
  'Kansas': [3.0540, 3.4238, 3.7967],
  'Kentucky': [3.1217, 3.7138, 4.1590],
  'Louisiana': [3.0660, 3.5807, 3.9812],
  'Maine': [3.4950, 4.0268, 4.5557],
  'Maryland': [3.3656, 3.9898, 4.3017],
  'Massachusetts': [3.5064, 4.1863, 4.6164],
  'Michigan': [3.5475, 4.2145, 4.8146],
  'Minnesota': [3.1181, 3.5828, 4.1201],
  'Mississippi': [3.1640, 3.6662, 4.0557],
  'Missouri': [3.0058, 3.3929, 3.7481],
  'Montana': [3.3146, 3.6337, 3.9974],
  'Nebraska': [3.1517, 3.4268, 3.9167],
  'Nevada': [4.3800, 4.7061, 5.0016],
  'New Hampshire': [3.4857, 4.0997, 4.5657],
  'New Jersey': [3.5287, 4.1680, 4.4950],
  'New Mexico': [3.2644, 3.6889, 4.0182],
  'New York': [3.7408, 4.3288, 4.7225],
  'North Carolina': [3.2114, 3.6871, 4.0896],
  'North Dakota': [3.1311, 3.5384, 3.9076],
  'Ohio': [2.8867, 3.4458, 3.9890],
  'Oklahoma': [2.9085, 3.3518, 3.6526],
  'Oregon': [3.8873, 4.1648, 4.4490],
  'Pennsylvania': [3.7640, 4.2607, 4.6609],
  'Rhode Island': [3.4106, 4.1903, 4.5205],
  'South Carolina': [3.1652, 3.6399, 4.0392],
  'South Dakota': [3.0540, 3.3074, 3.8068],
  'Tennessee': [3.1016, 3.6155, 4.0271],
  'Texas': [2.9707, 3.5004, 3.8831],
  'Utah': [3.3219, 3.5921, 3.8372],
  'Vermont': [3.6679, 4.2724, 4.7009],
  'Virginia': [3.3819, 3.9201, 4.3068],
  'Washington': [4.2419, 4.5437, 4.8152],
  'West Virginia': [3.4103, 3.8415, 4.2919],
  'Wisconsin': [3.0760, 3.6670, 4.2492],
  'Wyoming': [3.3940, 3.6816, 3.9790]
};
var PGC_US = [3.434, 3.977, 4.360];

// The pure math. ES5, because its source is copied into the page script (see render), so the function tested
// in node is the one that runs in the browser. reg and prem are dollars per gallon, tank is gallons (optional).
// Returns null when a required input is missing or out of range; extraFill is null when tank is not usable.
function pgcCalc(reg, prem, mpg, miles, tank) {
  function ok(v, lo, hi) { return typeof v === 'number' && isFinite(v) && v > lo && v <= hi; }
  if (!ok(reg, 0, 20) || !ok(prem, 0, 20) || !ok(mpg, 0, 200) || !ok(miles, 0, 200000)) return null;
  var gallons = miles / mpg, gap = prem - reg;
  return {
    reg: reg,
    prem: prem,
    gallons: gallons,
    costReg: gallons * reg,
    costPrem: gallons * prem,
    extraYear: gallons * gap,
    extraFill: ok(tank, 0, 100) ? tank * gap : null,
    extraCpm: gap / mpg * 100,
    gap: gap,
    breakEvenPct: (prem / reg - 1) * 100
  };
}

function pgcNum(v, d) { return typeof v === 'number' && isFinite(v) && v > 0 ? v : d; }
function pgcEsc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function pgcStr(v) { return typeof v === 'string' && v.trim() ? v.trim() : ''; }
function pgcModels(list) {
  var out = [];
  if (!Array.isArray(list)) return out;
  for (var i = 0; i < list.length; i++) {
    var m = list[i] || {};
    var name = pgcStr(m.name), mpg = pgcNum(m.mpg, 0), tank = pgcNum(m.tank, 0);
    if (name && mpg) out.push({ n: name, m: mpg, t: tank, s: m.selected === true });
  }
  return out;
}

module.exports = {
  title: 'Premium gas cost calculator',
  _calc: pgcCalc,
  _prices: PGC_PRICES,
  _us: PGC_US,
  render(h, opts) {
    const o = opts || {};
    const title = pgcEsc(pgcStr(o.title) || 'Premium gas cost calculator');
    const models = pgcModels(o.models);
    const miles = pgcNum(o.miles, 15000);
    const optMpg = pgcNum(o.mpg, 0);
    let pick = models.findIndex(m => m.s);
    if (pick < 0 && models.length) pick = optMpg ? models.findIndex(m => m.m === optMpg) : 0;
    const mpg = pick >= 0 ? models[pick].m : (optMpg || 25);
    const tank = pick >= 0 && models[pick].t ? models[pick].t : '';
    const names = Object.keys(PGC_PRICES);
    let lo = names[0], hi = names[0];
    const gapOf = n => PGC_PRICES[n][2] - PGC_PRICES[n][0];
    for (const n of names) { if (gapOf(n) < gapOf(lo)) lo = n; if (gapOf(n) > gapOf(hi)) hi = n; }
    const stateOptions = [{ value: 'US', label: 'US average (+$' + (PGC_US[2] - PGC_US[0]).toFixed(3) + ')', selected: true }]
      .concat(names.map(n => ({ value: n, label: n + ' (+$' + gapOf(n).toFixed(3) + ')' })));
    const modelOptions = [{ value: 'other', label: 'Other car (type the MPG and tank size)', selected: pick < 0 }]
      .concat(models.map((m, i) => ({
        value: String(i),
        label: pgcEsc(m.n) + ' (' + m.m + ' MPG)',
        selected: i === pick,
      })));
    const inner = `
  <div class="calc-grid">
    ${h.calcSelect('pgc-state', 'Your state (premium minus regular)', stateOptions)}
    ${h.calcField('pgc-reg', 'Or your regular price (optional)', '', '0.01', '$/gal')}
    ${h.calcField('pgc-prem', 'Or your premium price (optional)', '', '0.01', '$/gal')}
    ${models.length ? h.calcSelect('pgc-model', 'Model (fills MPG and tank size)', modelOptions) : ''}
    ${h.calcField('pgc-mpg', 'Combined MPG', mpg, '0.1', 'MPG')}
    ${h.calcField('pgc-tank', 'Fuel tank size (optional)', tank, '0.1', 'gal')}
    ${h.calcField('pgc-miles', 'Miles you drive per year', miles, '500', 'mi/yr')}
  </div>
  <div class="calc-results" aria-live="polite">
    ${h.calcOut('pgc-cr', 'fuel per year on regular')}
    ${h.calcOut('pgc-cp', 'fuel per year on premium')}
    ${h.calcOut('pgc-ex', 'extra per year for premium')}
    ${h.calcOut('pgc-fill', 'extra per full tank')}
    ${h.calcOut('pgc-cpm', 'extra per mile')}
    ${h.calcOut('pgc-gap', 'premium minus regular, per gallon')}
    ${h.calcOut('pgc-be', 'MPG gain premium needs to pay for itself')}
  </div>
  <div class="calc-table-wrap">
    <table>
      <thead><tr><th>Grade and place</th><th>Price per gallon</th><th>Fuel per year</th><th>Extra vs regular</th></tr></thead>
      <tbody>
        <tr><td id="pgc-t-r-l">Regular, your price</td><td id="pgc-t-r-p">-</td><td id="pgc-t-r-c">-</td><td>-</td></tr>
        <tr><td id="pgc-t-m-l">Mid-grade, your state</td><td id="pgc-t-m-p">-</td><td id="pgc-t-m-c">-</td><td id="pgc-t-m-x">-</td></tr>
        <tr><td id="pgc-t-p-l">Premium, your price</td><td id="pgc-t-p-p">-</td><td id="pgc-t-p-c">-</td><td id="pgc-t-p-x">-</td></tr>
        <tr><td>Premium, ${pgcEsc(lo)} (narrowest gap)</td><td>$${PGC_PRICES[lo][2].toFixed(3)}</td><td id="pgc-t-lo-c">-</td><td id="pgc-t-lo-x">-</td></tr>
        <tr><td>Premium, ${pgcEsc(hi)} (widest gap)</td><td>$${PGC_PRICES[hi][2].toFixed(3)}</td><td id="pgc-t-hi-c">-</td><td id="pgc-t-hi-x">-</td></tr>
      </tbody>
    </table>
  </div>`;
    const help = pgcStr(o.help) ? pgcEsc(pgcStr(o.help)) : 'Pick your state (the list shows how much more premium costs there) or type the prices you pay.' + (models.length ? ' Choose a model, or' : ' Then') + ' enter your car\'s combined MPG and tank size. The tool shows the yearly fuel bill on regular and on premium, and what premium adds per year, per full tank and per mile.';
    const note = pgcStr(o.note) ? pgcEsc(pgcStr(o.note)) : 'Prices: state averages for regular, mid-grade and premium gasoline (AAA, December 12, 2026); the US averages that day were $' + PGC_US[0].toFixed(3) + ', $' + PGC_US[1].toFixed(3) + ' and $' + PGC_US[2].toFixed(3) + ' a gallon. ' + miles.toLocaleString('en-US') + ' miles a year: ' + (miles === 15000 ? 'the distance fueleconomy.gov uses for its annual fuel cost' : 'an example; enter your own') + '. Extra per year = miles / MPG x (premium price - regular price). Extra per full tank = tank size x that gap. The math assumes the same MPG on both grades, so it is an estimate; pump prices change daily. It prices the fuel only: your owner\'s manual says which grade your engine needs.';
    return h.calcSection(title, help, inner, note) + `
<script>
(function(){
  var P=${JSON.stringify(PGC_PRICES)},US=${JSON.stringify(PGC_US)},LO=${JSON.stringify(lo)},HI=${JSON.stringify(hi)};
  var M=${JSON.stringify(models.map(m => ({ m: m.m, t: m.t }))).replace(/</g, '\\u003c')};
  ${pgcCalc.toString()}
  function el(id){return document.getElementById(id);}
  function num(id){var e=el(id);if(!e)return NaN;var s=e.value;if(s===''||s===null)return NaN;var n=parseFloat(s);return isFinite(n)?n:NaN;}
  function set(id,t){var e=el(id);if(e)e.textContent=t;}
  function grp(n,d){var s=Math.abs(n).toFixed(d),p=s.split('.'),i=p[0],out='';while(i.length>3){out=','+i.slice(-3)+out;i=i.slice(0,-3);}p[0]=i+out;return p.join('.');}
  function money(n,d){var s=grp(n,d);return (n<0&&parseFloat(s.replace(/,/g,''))!==0?'-$':'$')+s;}
  function extra(n,d){var s=grp(n,d),z=parseFloat(s.replace(/,/g,''))===0;return (z?'':(n<0?'-':'+'))+'$'+s;}
  function price(n){return '$'+n.toFixed(3);}
  var outs=['pgc-cr','pgc-cp','pgc-ex','pgc-fill','pgc-cpm','pgc-gap','pgc-be'];
  var cells=['pgc-t-r-p','pgc-t-r-c','pgc-t-m-p','pgc-t-m-c','pgc-t-m-x','pgc-t-p-p','pgc-t-p-c','pgc-t-p-x','pgc-t-lo-c','pgc-t-lo-x','pgc-t-hi-c','pgc-t-hi-x'];
  function run(){
    var st=el('pgc-state').value,row=st==='US'?US:P[st],place=st==='US'?'US average':st;
    var tr=el('pgc-reg').value,tp=el('pgc-prem').value;
    var ownR=tr!==''&&tr!==null,ownP=tp!==''&&tp!==null;
    var reg=ownR?num('pgc-reg'):row[0],prem=ownP?num('pgc-prem'):row[2];
    var mpg=num('pgc-mpg'),mi=num('pgc-miles'),tank=num('pgc-tank');
    var r=pgcCalc(reg,prem,mpg,mi,tank),i;
    set('pgc-t-r-l','Regular, '+(ownR?'your price':place));
    set('pgc-t-m-l','Mid-grade, '+place);
    set('pgc-t-p-l','Premium, '+(ownP?'your price':place));
    if(!r){for(i=0;i<outs.length;i++)set(outs[i],'-');for(i=0;i<cells.length;i++)set(cells[i],'-');return;}
    set('pgc-cr',money(r.costReg,0));
    set('pgc-cp',money(r.costPrem,0));
    set('pgc-ex',extra(r.extraYear,0));
    set('pgc-fill',r.extraFill===null?'-':extra(r.extraFill,2));
    set('pgc-cpm',(r.extraCpm<0&&r.extraCpm.toFixed(1)!=='-0.0'?'-':'')+Math.abs(r.extraCpm).toFixed(1)+'\\xa2');
    set('pgc-gap',money(r.gap,3));
    set('pgc-be',r.breakEvenPct>0?r.breakEvenPct.toFixed(1)+'%':'-');
    set('pgc-t-r-p',price(r.reg));set('pgc-t-r-c',money(r.costReg,0));
    var m=ownR?null:pgcCalc(reg,row[1],mpg,mi,tank);
    set('pgc-t-m-p',m?price(row[1]):'-');set('pgc-t-m-c',m?money(m.costPrem,0):'-');set('pgc-t-m-x',m?extra(m.extraYear,0):'-');
    set('pgc-t-p-p',price(r.prem));set('pgc-t-p-c',money(r.costPrem,0));set('pgc-t-p-x',extra(r.extraYear,0));
    var a=pgcCalc(P[LO][0],P[LO][2],mpg,mi,tank),b=pgcCalc(P[HI][0],P[HI][2],mpg,mi,tank);
    set('pgc-t-lo-c',a?money(a.costPrem,0):'-');set('pgc-t-lo-x',a?extra(a.extraYear,0):'-');
    set('pgc-t-hi-c',b?money(b.costPrem,0):'-');set('pgc-t-hi-x',b?extra(b.extraYear,0):'-');
  }
  function pickModel(){
    var s=el('pgc-model');if(!s)return;var v=s.value;if(v==='other')return;var m=M[parseInt(v,10)];if(!m)return;
    el('pgc-mpg').value=m.m;el('pgc-tank').value=m.t?m.t:'';
  }
  var ids=['pgc-state','pgc-reg','pgc-prem','pgc-mpg','pgc-tank','pgc-miles'];
  for(var k=0;k<ids.length;k++){el(ids[k]).addEventListener('input',run);el(ids[k]).addEventListener('change',run);}
  var ms=el('pgc-model');
  if(ms){ms.addEventListener('input',function(){pickModel();run();});ms.addEventListener('change',function(){pickModel();run();});}
  function custom(){var s=el('pgc-model');if(s&&s.value!=='other')s.value='other';}
  el('pgc-mpg').addEventListener('input',custom);el('pgc-tank').addEventListener('input',custom);
  run();
})();
</script>`;
  },
};
