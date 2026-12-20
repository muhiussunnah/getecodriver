// Tank range and fill-up cost calculator: miles per full tank in city, highway and combined driving, miles
// between fill-ups at the tank level where you refuel, miles left at that level, cost to fill from empty and from
// that level, fuel cost per mile and fill-ups per year, at your state's AAA price for the engine's fuel grade.
// First used by /ford-f-150-gas-tank-size/. Shared by the tank-size pages: nothing model-specific is hard-coded.
// Contract: src/calculators/README.md. Element ids use the tr- prefix.
//
// calculatorOptions (all optional):
//   "title"   TOC entry, /calculators/ label and the tool's H2. Default "Tank range and fill-up cost calculator".
//   "configs" the configuration picker, an array of
//             { "name": "2026 Example 2.0L AWD, 15.9 gal", "tank": 15.9, "city": 25, "highway": 33,
//               "combined": 28, "fuel": "regular", "selected": true }
//             name      plain text shown in the picker (keep it under about 60 characters);
//             tank      gallons, the maker's listed tank capacity;
//             city, highway, combined   EPA label MPG of that configuration;
//             fuel      "regular" (default), "premium" or "diesel": the grade the EPA rates the engine on;
//             selected  true on the one configuration shown on load (default: the first valid one).
//             Entries without a name or with a bad tank or combined MPG are dropped. The picker always ends
//             with "Custom: type your own numbers". Without configs the tool starts on a plain example
//             (15 gal, 25/33/28 MPG, regular) that the note calls an example.
//   "miles"   miles driven per year. Default 15000 (the basis of fueleconomy.gov's annual fuel cost).
//   "help"    plain text that replaces the help line.
//   "note"    plain text that replaces the note. A page that passes configs must pass its own note that names
//             the sources of its tank sizes and MPG figures, the price date and the limits of the estimate.
// Other defaults are fixed: refuel level 25% (a quarter tank) and the US average price.
//
// Prices: AAA state averages for regular, premium and diesel, as of 12/12/26
// (gasprices.aaa.com/state-gas-price-averages/). US averages: AAA national averages that day
// (gasprices.aaa.com): regular $3.4339, premium $4.3603, diesel $5.3025, used as $3.434, $4.360 and $5.303.

// state: [regular, premium, diesel] in $/gal
var TR_PRICES = {
  'Alabama': [3.1290, 4.0521, 5.0594],
  'Alaska': [3.9469, 4.4044, 5.5918],
  'Arizona': [3.6337, 4.3324, 5.5041],
  'Arkansas': [2.9402, 3.8527, 4.8309],
  'California': [5.2218, 5.6627, 7.1367],
  'Colorado': [3.1236, 3.8435, 4.7624],
  'Connecticut': [3.6180, 4.7302, 5.8021],
  'Delaware': [3.2995, 4.2034, 5.4435],
  'District of Columbia': [3.8937, 4.9068, 6.2059],
  'Florida': [3.3292, 4.1413, 5.2116],
  'Georgia': [2.9454, 3.8818, 4.9054],
  'Hawaii': [5.5434, 6.0860, 7.2031],
  'Idaho': [3.3073, 3.8834, 5.2064],
  'Illinois': [3.6349, 4.8258, 5.3378],
  'Indiana': [3.4508, 4.5687, 5.5054],
  'Iowa': [3.0031, 3.9185, 4.7145],
  'Kansas': [3.0540, 3.7967, 4.6256],
  'Kentucky': [3.1217, 4.1590, 5.0898],
  'Louisiana': [3.0660, 3.9812, 4.9064],
  'Maine': [3.4950, 4.5557, 5.6076],
  'Maryland': [3.3656, 4.3017, 5.4841],
  'Massachusetts': [3.5064, 4.6164, 5.6411],
  'Michigan': [3.5475, 4.8146, 5.3873],
  'Minnesota': [3.1181, 4.1201, 4.9489],
  'Mississippi': [3.1640, 4.0557, 4.9504],
  'Missouri': [3.0058, 3.7481, 4.7693],
  'Montana': [3.3146, 3.9974, 4.7246],
  'Nebraska': [3.1517, 3.9167, 4.7864],
  'Nevada': [4.3800, 5.0016, 6.1030],
  'New Hampshire': [3.4857, 4.5657, 5.5592],
  'New Jersey': [3.5287, 4.4950, 5.4804],
  'New Mexico': [3.2644, 4.0182, 4.9013],
  'New York': [3.7408, 4.7225, 5.9283],
  'North Carolina': [3.2114, 4.0896, 4.9856],
  'North Dakota': [3.1311, 3.9076, 4.9018],
  'Ohio': [2.8867, 3.9890, 5.1378],
  'Oklahoma': [2.9085, 3.6526, 4.4417],
  'Oregon': [3.8873, 4.4490, 5.8043],
  'Pennsylvania': [3.7640, 4.6609, 5.9813],
  'Rhode Island': [3.4106, 4.5205, 5.4496],
  'South Carolina': [3.1652, 4.0392, 4.8552],
  'South Dakota': [3.0540, 3.8068, 4.7187],
  'Tennessee': [3.1016, 4.0271, 5.0648],
  'Texas': [2.9707, 3.8831, 4.7343],
  'Utah': [3.3219, 3.8372, 5.1628],
  'Vermont': [3.6679, 4.7009, 5.5888],
  'Virginia': [3.3819, 4.3068, 5.5650],
  'Washington': [4.2419, 4.8152, 6.2641],
  'West Virginia': [3.4103, 4.2919, 5.6133],
  'Wisconsin': [3.0760, 4.2492, 5.0509],
  'Wyoming': [3.3940, 3.9790, 5.2033]
};
var TR_US = [3.434, 4.360, 5.303];
var TR_GRADES = ['regular', 'premium', 'diesel'];

// The pure math. ES5, because its source is copied into the page script (see render), so the function tested
// in node is the one that runs in the browser. tank in gallons, MPGs in miles per gallon, price in $/gal,
// level = the tank level at which the driver refuels, in percent of a full tank (0 to under 100), miles per year.
// Returns null when the tank size is missing or out of range; otherwise every output whose own inputs are
// valid, and null for the rest (the page shows "-" for null).
function trCalc(tank, city, hwy, comb, price, level, miles) {
  function ok(v, lo, hi) { return typeof v === 'number' && isFinite(v) && v > lo && v <= hi; }
  if (!ok(tank, 0, 200)) return null;
  var c = ok(city, 0, 200), h = ok(hwy, 0, 200), b = ok(comb, 0, 200), p = ok(price, 0, 20), m = ok(miles, 0, 200000);
  var l = typeof level === 'number' && isFinite(level) && level >= 0 && level < 100;
  var added = l ? tank * (1 - level / 100) : null;
  var usable = l && b ? added * comb : null;
  return {
    rangeCity: c ? tank * city : null,
    rangeHwy: h ? tank * hwy : null,
    rangeComb: b ? tank * comb : null,
    galAdded: added,
    usable: usable,
    left: l && b ? tank * (level / 100) * comb : null,
    fillEmpty: p ? tank * price : null,
    fillLevel: l && p ? added * price : null,
    cpm: p && b ? price / comb : null,
    fills: m && usable !== null ? miles / usable : null,
    price: p ? price : null
  };
}

function trNum(v, d) { return typeof v === 'number' && isFinite(v) && v > 0 ? v : d; }
function trStr(v) { return typeof v === 'string' && v.trim() ? v.trim() : ''; }
function trEsc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function trGrade(v) { var i = TR_GRADES.indexOf(String(v || '').toLowerCase()); return i < 0 ? 0 : i; }
// Keep only usable picker entries; numbers are checked here so the page script can trust them.
function trConfigs(list) {
  var out = [];
  if (!Array.isArray(list)) return out;
  list.forEach(function (c) {
    if (!c || !trStr(c.name) || !(trNum(c.tank, 0) > 0) || !(trNum(c.combined, 0) > 0)) return;
    out.push({ name: trStr(c.name), tank: c.tank, city: trNum(c.city, ''), hwy: trNum(c.highway, ''),
      comb: c.combined, fuel: trGrade(c.fuel), selected: c.selected === true });
  });
  return out;
}

module.exports = {
  title: 'Tank range and fill-up cost calculator',
  _calc: trCalc,
  _prices: TR_PRICES,
  _us: TR_US,
  _configs: trConfigs,
  render(h, opts) {
    const o = opts || {};
    const title = trEsc(trStr(o.title) || 'Tank range and fill-up cost calculator');
    const configs = trConfigs(o.configs);
    const miles = trNum(o.miles, 15000);
    let start = configs.findIndex(c => c.selected);
    if (start < 0) start = configs.length ? 0 : -1;
    const first = start >= 0 ? configs[start] : { tank: 15, city: 25, hwy: 33, comb: 28, fuel: 0 };
    const names = Object.keys(TR_PRICES);
    const g = first.fuel;
    const gradeLabel = ['Regular', 'Premium', 'Diesel'];
    const pickerOptions = configs.map((c, i) => ({ value: String(i), label: trEsc(c.name), selected: i === start }))
      .concat([{ value: 'custom', label: 'Custom: type your own numbers', selected: start < 0 }]);
    const stateOptions = [{ value: 'US', label: 'US average ($' + TR_US[g].toFixed(3) + ')', selected: true }]
      .concat(names.map(n => ({ value: n, label: trEsc(n) + ' ($' + TR_PRICES[n][g].toFixed(3) + ')' })));
    const inner = `
  <div class="calc-grid">
    ${h.calcSelect('tr-config', 'Configuration', pickerOptions)}
    ${h.calcField('tr-tank', 'Fuel tank size', first.tank, '0.1', 'gal')}
    ${h.calcField('tr-city', 'City MPG', first.city, '0.1', 'MPG')}
    ${h.calcField('tr-hwy', 'Highway MPG', first.hwy, '0.1', 'MPG')}
    ${h.calcField('tr-comb', 'Combined MPG', first.comb, '0.1', 'MPG')}
    ${h.calcSelect('tr-fuel', 'Fuel grade', gradeLabel.map((t, i) => ({ value: String(i), label: t, selected: i === g })))}
    ${h.calcSelect('tr-state', 'Your state (AAA average price)', stateOptions)}
    ${h.calcField('tr-price', 'Or the price you pay (optional)', '', '0.01', '$/gal')}
    ${h.calcField('tr-level', 'Tank level when you refuel', 25, '5', '% full')}
    ${h.calcField('tr-miles', 'Miles you drive per year', miles, '500', 'mi/yr')}
  </div>
  <div class="calc-results" aria-live="polite">
    ${h.calcOut('tr-rc', 'miles per full tank, city')}
    ${h.calcOut('tr-rh', 'miles per full tank, highway')}
    ${h.calcOut('tr-rb', 'miles per full tank, combined')}
    ${h.calcOut('tr-use', 'miles between fill-ups at your refuel level')}
    ${h.calcOut('tr-left', 'miles left in the tank when you refuel')}
    ${h.calcOut('tr-fe', 'cost to fill from empty')}
    ${h.calcOut('tr-fl', 'cost to fill from your refuel level')}
    ${h.calcOut('tr-cpm', 'fuel cost per mile, combined')}
    ${h.calcOut('tr-fy', 'fill-ups per year')}
    ${h.calcOut('tr-pu', 'fuel price used, $/gal')}
  </div>
  <div class="calc-table-wrap">
    <table>
      <thead><tr><th>Fuel price for this grade</th><th>Fill from empty</th><th>Fill from your refuel level</th><th>Cost per mile</th></tr></thead>
      <tbody>
        <tr><td id="tr-t-lo-l">Cheapest state</td><td id="tr-t-lo-e">-</td><td id="tr-t-lo-f">-</td><td id="tr-t-lo-m">-</td></tr>
        <tr><td id="tr-t-us-l">US average</td><td id="tr-t-us-e">-</td><td id="tr-t-us-f">-</td><td id="tr-t-us-m">-</td></tr>
        <tr><td id="tr-t-me-l">Your price</td><td id="tr-t-me-e">-</td><td id="tr-t-me-f">-</td><td id="tr-t-me-m">-</td></tr>
        <tr><td id="tr-t-hi-l">Most expensive state</td><td id="tr-t-hi-e">-</td><td id="tr-t-hi-f">-</td><td id="tr-t-hi-m">-</td></tr>
      </tbody>
    </table>
  </div>`;
    const help = trStr(o.help) ? trEsc(trStr(o.help)) : 'Pick a configuration or type your own tank size and MPG. Choose your state or enter the price you pay, then set the tank level at which you usually refuel. The tool shows the miles a full tank covers, the miles between fill-ups, what each fill costs and how many fill-ups a year that makes.';
    const example = start < 0 ? ' The starting numbers (15 gallons, 25 city, 33 highway and 28 combined MPG) are an example, not a rating; enter your own.' : '';
    const note = trStr(o.note) ? trEsc(trStr(o.note)) : 'Estimate. Miles per tank = tank gallons x MPG, and cost to fill = gallons x price per gallon. Prices: AAA state averages for regular, premium and diesel on December 12, 2026; US averages that day: $3.434 regular, $4.360 premium and $5.303 diesel. ' + miles.toLocaleString('en-US') + ' miles a year' + (miles === 15000 ? ' is the basis of fueleconomy.gov\'s annual fuel cost' : ' is an example; enter your own') + '. A quarter tank (25%) is the default refuel level.' + example + ' Label MPG is a lab-based estimate, so real miles per tank change with speed, weather, load and towing. The listed tank size is the maker\'s advertised capacity; do not plan on the last gallons, and do not run the tank dry.';
    return h.calcSection(title, help, inner, note) + `
<script>
(function(){
  var P=${JSON.stringify(TR_PRICES)},US=${JSON.stringify(TR_US)},C=${JSON.stringify(configs.map(c => [c.tank, c.city, c.hwy, c.comb, c.fuel]))};
  ${trCalc.toString()}
  function el(id){return document.getElementById(id);}
  function num(id){var s=el(id).value;if(s===''||s===null)return NaN;var n=parseFloat(s);return isFinite(n)?n:NaN;}
  function set(id,t){var e=el(id);if(e)e.textContent=t;}
  function grp(n,d){var s=Math.abs(n).toFixed(d),p=s.split('.'),i=p[0],out='';while(i.length>3){out=','+i.slice(-3)+out;i=i.slice(0,-3);}p[0]=i+out;return p.join('.');}
  function mi(n){return n===null?'-':grp(n,0)+' mi';}
  function usd(n){return n===null?'-':'$'+grp(n,2);}
  function cpm(n){return n===null?'-':'$'+n.toFixed(3);}
  function grade(){var g=parseInt(el('tr-fuel').value,10);return g===1||g===2?g:0;}
  function ends(g){var lo=null,hi=null,k;for(k in P){if(P.hasOwnProperty(k)){if(lo===null||P[k][g]<P[lo][g])lo=k;if(hi===null||P[k][g]>P[hi][g])hi=k;}}return [lo,hi];}
  function labels(g){var o=el('tr-state').options,i,v;for(i=0;i<o.length;i++){v=o[i].value;o[i].text=v==='US'?'US average ($'+US[g].toFixed(3)+')':v+' ($'+P[v][g].toFixed(3)+')';}}
  function pick(){
    var v=el('tr-config').value,c=C[parseInt(v,10)];
    if(v==='custom'||!c)return;
    el('tr-tank').value=c[0];el('tr-city').value=c[1];el('tr-hwy').value=c[2];el('tr-comb').value=c[3];el('tr-fuel').value=String(c[4]);
  }
  function same(){
    var v=el('tr-config').value,c=C[parseInt(v,10)];
    if(v==='custom'||!c)return;
    if(num('tr-tank')!==c[0]||num('tr-comb')!==c[3]||grade()!==c[4]||(c[1]!==''&&num('tr-city')!==c[1])||(c[2]!==''&&num('tr-hwy')!==c[2]))el('tr-config').value='custom';
  }
  function row(k,label,r){set('tr-t-'+k+'-l',label);set('tr-t-'+k+'-e',r?usd(r.fillEmpty):'-');set('tr-t-'+k+'-f',r?usd(r.fillLevel):'-');set('tr-t-'+k+'-m',r?cpm(r.cpm):'-');}
  var outs=['tr-rc','tr-rh','tr-rb','tr-use','tr-left','tr-fe','tr-fl','tr-cpm','tr-fy','tr-pu'];
  function run(){
    var g=grade(),st=el('tr-state').value,man=el('tr-price').value,price,label,e=ends(g),i;
    labels(g);
    if(man!==''&&man!==null){price=num('tr-price');label='Your price';}else{price=st==='US'||!P[st]?US[g]:P[st][g];label=st==='US'||!P[st]?'Yours: US average':'Yours: '+st;}
    var t=num('tr-tank'),ci=num('tr-city'),hw=num('tr-hwy'),cb=num('tr-comb'),lv=num('tr-level'),ml=num('tr-miles');
    var r=trCalc(t,ci,hw,cb,price,lv,ml);
    if(!r){for(i=0;i<outs.length;i++)set(outs[i],'-');row('lo','Cheapest state',null);row('us','US average',null);row('me','Your price',null);row('hi','Most expensive state',null);return;}
    set('tr-rc',mi(r.rangeCity));
    set('tr-rh',mi(r.rangeHwy));
    set('tr-rb',mi(r.rangeComb));
    set('tr-use',mi(r.usable));
    set('tr-left',mi(r.left));
    set('tr-fe',usd(r.fillEmpty));
    set('tr-fl',usd(r.fillLevel));
    set('tr-cpm',cpm(r.cpm));
    set('tr-fy',r.fills===null?'-':grp(r.fills,1));
    set('tr-pu',r.price===null?'-':'$'+r.price.toFixed(3));
    row('lo','Cheapest: '+e[0]+', $'+P[e[0]][g].toFixed(3),trCalc(t,ci,hw,cb,P[e[0]][g],lv,ml));
    row('us','US average, $'+US[g].toFixed(3),trCalc(t,ci,hw,cb,US[g],lv,ml));
    row('me',r.price===null?'Your price':label+', $'+r.price.toFixed(3),r);
    row('hi','Most expensive: '+e[1]+', $'+P[e[1]][g].toFixed(3),trCalc(t,ci,hw,cb,P[e[1]][g],lv,ml));
  }
  function on(id,fn){el(id).addEventListener('input',fn);el(id).addEventListener('change',fn);}
  on('tr-config',function(){pick();run();});
  var edit=['tr-tank','tr-city','tr-hwy','tr-comb','tr-fuel'],plain=['tr-state','tr-price','tr-level','tr-miles'],k;
  for(k=0;k<edit.length;k++)on(edit[k],function(){same();run();});
  for(k=0;k<plain.length;k++)on(plain[k],run);
  run();
})();
</script>`;
  },
};
