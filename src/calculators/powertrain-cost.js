// Powertrain running-cost calculator: yearly gallons, kWh, fuel cost, cost per mile and share of miles on electricity for
// several cars side by side (gas, hybrid, plug-in hybrid, battery-electric), plus the yearly gap and the payback time
// between any two of them.
// First used by /kia-sportage-plug-in-hybrid/. Shared: no car is hard-coded; every car comes from the article's
// "calculatorOptions". Contract: src/calculators/README.md. Element ids use the ptc- prefix.
//
// calculatorOptions (all optional except "cars"; without usable cars three made-up examples are shown and named as such):
//   "cars": [{"name": "2027 Sportage Hybrid X-Line AWD", "type": "hybrid", "mpg": 35, "price": 35790}, ...]
//       name           plain text, shown in the table and in both pickers. Put the model year in it.
//       type           "gas", "hybrid", "phev" or "bev". gas and hybrid are priced the same way, on mpg alone.
//       mpg            MPG on gasoline; for a phev the gas-only rating once the battery is empty. Not used for a bev.
//       kwh100         kWh per 100 miles, measured at the wall as EPA rates it. Needed for phev and bev.
//       electricRange  electric miles on a full charge. Needed for phev; not used for a bev (see the model below).
//       price          purchase price in dollars, no commas. Optional; it only prefills the price gap.
//       A row without the figures its type needs is skipped.
//   "compare":  [first, second] = positions in "cars" (0-based) of the pair on load. Default [0, 1]. Put the car that costs
//               less first, so the payback reads as "the second car repays its extra price in N years".
//   "state":    "US" (default) or a state name as written below
//   "milesPerDay" (default 50), "daysPerYear" (default 300): together 15,000 miles, the distance EPA fuel-cost labels use
//   "fullChargeShare": percent of driving days that start with a full battery (default 100; 0 is allowed). It only
//               changes plug-in hybrids, and its field is shown only when "cars" holds one.
//   "title":    tool heading and TOC entry (default "Gas, hybrid, plug-in and electric cost calculator")
//   "help", "note": plain text that replaces the whole help line / note. A page that passes cars should pass its own note
//               naming the source of its MPG, kWh and prices; the default note covers only fuel prices and the method.
//
// The model: a plug-in hybrid covers the first electricRange miles of a fully charged day on electricity and the rest on
// gas; a day without a full charge is all gas (no partial charges, no midday charging). A bev runs on electricity on
// every mile, all at the same price per kWh. Regular gasoline only: do not pass cars that need premium or diesel.
// Payback = price gap / yearly fuel saving. Fuel only.
//
// Embedded prices (update both columns together). Each state: [regular gasoline in $ per gallon, home electricity in cents per kWh].
//   Gasoline: AAA state averages for regular, December 12, 2026 (gasprices.aaa.com/state-gas-price-averages/), rounded to
//   3 decimals. US: AAA national average that day, $3.434.
//   Electricity: EIA Electric Power Monthly, table 5.6.B, average residential price by state, January-September 2026
//   year to date (released November 24, 2026). US average 18.19.

var PTC_PRICES = {
  'Alabama': [3.129, 16.53],
  'Alaska': [3.947, 27.38],
  'Arizona': [3.634, 15.30],
  'Arkansas': [2.940, 13.85],
  'California': [5.222, 32.35],
  'Colorado': [3.124, 16.92],
  'Connecticut': [3.618, 27.44],
  'Delaware': [3.300, 18.08],
  'District of Columbia': [3.894, 24.96],
  'Florida': [3.329, 15.25],
  'Georgia': [2.945, 15.58],
  'Hawaii': [5.543, 46.64],
  'Idaho': [3.307, 13.14],
  'Illinois': [3.635, 19.22],
  'Indiana': [3.451, 17.04],
  'Iowa': [3.003, 14.60],
  'Kansas': [3.054, 15.33],
  'Kentucky': [3.122, 14.12],
  'Louisiana': [3.066, 13.28],
  'Maine': [3.495, 30.33],
  'Maryland': [3.366, 21.34],
  'Massachusetts': [3.506, 30.27],
  'Michigan': [3.548, 21.88],
  'Minnesota': [3.118, 16.54],
  'Mississippi': [3.164, 14.98],
  'Missouri': [3.006, 14.49],
  'Montana': [3.315, 14.28],
  'Nebraska': [3.152, 13.03],
  'Nevada': [4.380, 13.35],
  'New Hampshire': [3.486, 27.12],
  'New Jersey': [3.529, 24.14],
  'New Mexico': [3.264, 15.53],
  'New York': [3.741, 29.17],
  'North Carolina': [3.211, 15.00],
  'North Dakota': [3.131, 12.62],
  'Ohio': [2.887, 18.84],
  'Oklahoma': [2.909, 14.01],
  'Oregon': [3.887, 15.49],
  'Pennsylvania': [3.764, 21.24],
  'Rhode Island': [3.411, 29.14],
  'South Carolina': [3.165, 15.97],
  'South Dakota': [3.054, 14.75],
  'Tennessee': [3.102, 13.73],
  'Texas': [2.971, 16.01],
  'Utah': [3.322, 13.21],
  'Vermont': [3.668, 24.02],
  'Virginia': [3.382, 17.03],
  'Washington': [4.242, 14.47],
  'West Virginia': [3.410, 15.64],
  'Wisconsin': [3.076, 19.09],
  'Wyoming': [3.394, 14.09]
};
var PTC_US = [3.434, 18.19];

// The pure math. ES5, because its source is copied into the page script (see render), so the function tested in node is
// the one that runs in the browser. car = {type, mpg, kwh100, electricRange}; gas in $ per gallon; elec in cents per kWh;
// share in percent of driving days that start full. Returns null when an input this car needs is missing or out of range.
function ptcCar(car, gas, elec, perDay, days, share) {
  function ok(v, lo, hi) { return typeof v === 'number' && isFinite(v) && v > lo && v <= hi; }
  var t = car && car.type, plug = t === 'phev', bev = t === 'bev';
  if (t !== 'gas' && t !== 'hybrid' && !plug && !bev) return null;
  if (!ok(perDay, 0, 1500) || !ok(days, 0, 366)) return null;
  if (!bev && (!ok(car.mpg, 0, 200) || !ok(gas, 0, 20))) return null;
  if ((plug || bev) && (!ok(car.kwh100, 0, 200) || !ok(elec, 0, 200))) return null;
  if (plug && (!ok(car.electricRange, 0, 1000) || typeof share !== 'number' || !isFinite(share) || share < 0 || share > 100)) return null;
  var miles = perDay * days, em = 0, gal, kwh, cost;
  if (bev) em = miles;
  if (plug) em = Math.min(perDay, car.electricRange) * days * share / 100;
  gal = bev ? 0 : (miles - em) / car.mpg;
  kwh = em > 0 ? em * car.kwh100 / 100 : 0;
  cost = (gal > 0 ? gal * gas : 0) + (kwh > 0 ? kwh * elec / 100 : 0);
  return { miles: miles, electricMiles: em, gallons: gal, kwh: kwh, cost: cost, perMile: cost / miles, electricShare: em / miles };
}

// gap = price of the second car minus price of the first; saving = yearly fuel cost of the first minus the second.
// kind: "years" (the second car repays its extra price), "now" (costs no more and uses no more), "never" (costs more or
// the same and saves nothing), "lead" (costs less but uses more: years until its fuel has eaten the lower price).
function ptcPayback(gap, saving) {
  if (typeof gap !== 'number' || !isFinite(gap) || typeof saving !== 'number' || !isFinite(saving)) return null;
  if (gap <= 0 && saving >= 0) return { kind: 'now', years: 0 };
  if (gap >= 0 && saving <= 0) return { kind: 'never', years: null };
  return { kind: gap > 0 ? 'years' : 'lead', years: gap / saving };
}

function ptcNum(v, d) { return typeof v === 'number' && isFinite(v) && v > 0 ? v : d; }
function ptcStr(v) { return typeof v === 'string' && v.trim() ? v.trim() : ''; }
function ptcEsc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function ptcCars(list) {
  var out = [];
  (Array.isArray(list) ? list : []).forEach(function (c) {
    if (!c || !ptcStr(c.name)) return;
    var car = { name: ptcStr(c.name), type: c.type, mpg: ptcNum(c.mpg, 0), kwh100: ptcNum(c.kwh100, 0), electricRange: ptcNum(c.electricRange, 0), price: ptcNum(c.price, 0) };
    if (ptcCar(car, 3, 15, 40, 300, 100)) out.push(car);
  });
  return out;
}
var PTC_EXAMPLE = [
  { name: 'Example gas car (28 MPG)', type: 'gas', mpg: 28 },
  { name: 'Example hybrid (40 MPG)', type: 'hybrid', mpg: 40 },
  { name: 'Example electric car (30 kWh/100 mi)', type: 'bev', kwh100: 30 }
];

module.exports = {
  title: 'Gas, hybrid, plug-in and electric cost calculator',
  _car: ptcCar,
  _payback: ptcPayback,
  _prices: PTC_PRICES,
  _us: PTC_US,
  render(h, opts) {
    const o = opts || {};
    const title = ptcEsc(ptcStr(o.title) || 'Gas, hybrid, plug-in and electric cost calculator');
    const own = ptcCars(o.cars);
    const cars = own.length ? own : ptcCars(PTC_EXAMPLE);
    const hasPlug = cars.some(c => c.type === 'phev');
    const cmp = Array.isArray(o.compare) ? o.compare : [];
    const at = (v, d) => (Number.isInteger(v) && v >= 0 && v < cars.length ? v : Math.min(d, cars.length - 1));
    const a = at(cmp[0], 0), b = at(cmp[1], 1);
    const perDay = ptcNum(o.milesPerDay, 50), days = ptcNum(o.daysPerYear, 300);
    const share = typeof o.fullChargeShare === 'number' && o.fullChargeShare >= 0 && o.fullChargeShare <= 100 ? o.fullChargeShare : 100;
    const state = PTC_PRICES[o.state] ? o.state : 'US';
    const priced = p => '$' + p[0].toFixed(3) + '/gal, ' + p[1].toFixed(2) + '\u00a2/kWh';
    const states = [{ value: 'US', label: 'US average (' + priced(PTC_US) + ')', selected: state === 'US' }]
      .concat(Object.keys(PTC_PRICES).map(n => ({ value: n, label: n + ' (' + priced(PTC_PRICES[n]) + ')', selected: n === state })));
    const pick = n => cars.map((c, i) => ({ value: String(i), label: ptcEsc(c.name), selected: i === n }));
    const gap = cars[a].price && cars[b].price ? cars[b].price - cars[a].price : '';
    const inner = `
  <div class="calc-grid">
    ${h.calcSelect('ptc-state', 'Your state (AAA regular gas, EIA home electricity)', states)}
    ${h.calcField('ptc-day', 'Miles per driving day', perDay, '1', 'mi')}
    ${h.calcField('ptc-days', 'Days you drive per year', days, '5', 'days')}
    ${hasPlug ? h.calcField('ptc-share', 'Driving days that start with a full battery', share, '5', '%') : ''}
    ${h.calcField('ptc-gas', 'Or your gas price (optional)', '', '0.01', '$/gal')}
    ${h.calcField('ptc-elec', 'Or your electricity price (optional)', '', '0.1', '\u00a2/kWh')}
    ${h.calcSelect('ptc-a', 'Compare this car', pick(a))}
    ${h.calcSelect('ptc-b', 'With this car', pick(b))}
    ${h.calcField('ptc-gap', 'Price of the second car minus the first', gap, '100', '$')}
  </div>
  <div class="calc-results" aria-live="polite">
    ${h.calcOut('ptc-ca', 'fuel cost per year: ' + ptcEsc(cars[a].name))}
    ${h.calcOut('ptc-cb', 'fuel cost per year: ' + ptcEsc(cars[b].name))}
    ${h.calcOut('ptc-save', 'saved per year by the second car')}
    ${h.calcOut('ptc-pay', 'to repay the price gap in fuel')}
    ${h.calcOut('ptc-miles', 'miles per year')}
  </div>
  <div class="calc-table-wrap">
    <table>
      <thead><tr><th>Car</th><th>Fuel cost per year</th><th>Cost per mile</th><th>Gallons per year</th><th>kWh per year</th><th>Miles on electricity</th></tr></thead>
      <tbody>
${cars.map((c, i) => `        <tr><td>${ptcEsc(c.name)}</td><td id="ptc-r${i}-c">-</td><td id="ptc-r${i}-m">-</td><td id="ptc-r${i}-g">-</td><td id="ptc-r${i}-k">-</td><td id="ptc-r${i}-e">-</td></tr>`).join('\n')}
      </tbody>
    </table>
  </div>`;
    const help = ptcStr(o.help) ? ptcEsc(ptcStr(o.help))
      : 'Pick your state, or type the prices on your own pump and power bill. Enter the miles you drive on a normal driving day and the days you drive in a year.'
        + (hasPlug ? ' For the plug-in hybrid, say how often you start the day with a full battery.' : '')
        + ' Then choose two cars and enter the price gap from your own quotes to see the payback.';
    const note = ptcStr(o.note) ? ptcEsc(ptcStr(o.note))
      : 'Estimate, not a quote. Gas: AAA state averages for regular on December 12, 2026; US average $3.434 a gallon. Electricity: average residential price by state for January to September 2026 (EIA Electric Power Monthly, table 5.6.B); US average 18.19 cents per kWh. '
        + (own.length ? '' : 'The cars are made-up examples. ')
        + (hasPlug ? 'A plug-in hybrid is counted on electricity up to its electric range on days that start with a full battery, and on gas after that; partial charges are not counted. ' : '')
        + (cars.some(c => c.type === 'bev') ? 'An electric car is counted at the same price per kWh on every mile; public fast charging usually costs more. ' : '')
        + 'Payback = price gap / yearly fuel saving. It counts fuel only, not financing, insurance, maintenance, taxes or resale value.';
    const data = JSON.stringify(cars.map(c => ({ type: c.type, mpg: c.mpg, kwh100: c.kwh100, electricRange: c.electricRange, price: c.price }))).replace(/</g, '\\u003c');
    return h.calcSection(title, help, inner, note) + `
<script>
(function(){
  var P=${JSON.stringify(PTC_PRICES)},US=${JSON.stringify(PTC_US)},C=${data},N=${JSON.stringify(cars.map(c => c.name)).replace(/</g, '\\u003c')};
  ${ptcCar.toString()}
  ${ptcPayback.toString()}
  function el(id){return document.getElementById(id);}
  function num(id){var e=el(id);if(!e)return NaN;var s=e.value;if(s===''||s===null)return NaN;var n=parseFloat(s);return isFinite(n)?n:NaN;}
  function typed(id){var e=el(id);return (e.value!==''&&e.value!==null)||!!(e.validity&&e.validity.badInput);}
  function set(id,t){var e=el(id);if(e)e.textContent=t;}
  function grp(n,d){var s=Math.abs(n).toFixed(d),p=s.split('.'),i=p[0],out='';while(i.length>3){out=','+i.slice(-3)+out;i=i.slice(0,-3);}p[0]=i+out;return p.join('.');}
  function money(n){var s=grp(n,0);return (n<0&&/[1-9]/.test(s)?'\\u2212$':'$')+s;}
  function label(id,t){var e=el(id);if(!e||!e.parentNode)return;var l=e.parentNode.getElementsByTagName('span');if(l.length>1)l[1].textContent=t;}
  function fill(){var a=C[+el('ptc-a').value],b=C[+el('ptc-b').value];el('ptc-gap').value=a.price&&b.price?b.price-a.price:'';}
  function run(){
    var st=el('ptc-state').value,pr=st==='US'?US:(P[st]||US),i,r=[],x;
    var gas=typed('ptc-gas')?num('ptc-gas'):pr[0],elec=typed('ptc-elec')?num('ptc-elec'):pr[1];
    var d=num('ptc-day'),n=num('ptc-days'),s=el('ptc-share')?num('ptc-share'):0;
    for(i=0;i<C.length;i++){
      x=ptcCar(C[i],gas,elec,d,n,s);r.push(x);
      set('ptc-r'+i+'-c',x?money(x.cost):'-');
      set('ptc-r'+i+'-m',x?(x.perMile*100).toFixed(1)+'\\u00a2':'-');
      set('ptc-r'+i+'-g',x?grp(x.gallons,1):'-');
      set('ptc-r'+i+'-k',x?grp(x.kwh,0):'-');
      set('ptc-r'+i+'-e',x?(x.electricShare*100).toFixed(0)+'%':'-');
    }
    var a=r[+el('ptc-a').value],b=r[+el('ptc-b').value],sv=a&&b?a.cost-b.cost:NaN,p=ptcPayback(num('ptc-gap'),sv);
    set('ptc-ca',a?money(a.cost):'-');
    set('ptc-cb',b?money(b.cost):'-');
    set('ptc-save',a&&b?money(sv):'-');
    label('ptc-ca','fuel cost per year: '+N[+el('ptc-a').value]);
    label('ptc-cb','fuel cost per year: '+N[+el('ptc-b').value]);
    set('ptc-miles',a?grp(a.miles,0)+' mi':(b?grp(b.miles,0)+' mi':'-'));
    set('ptc-pay',!p?'-':p.kind==='now'?'0 years':p.kind==='never'?'Never':p.years>99?'Over 99 years':p.years.toFixed(1)+' years');
    label('ptc-pay',p&&p.kind==='lead'?'until extra fuel uses up the second car\\'s lower price':p&&p.kind==='never'?'the second car saves no fuel money to repay its price':'to repay the price gap in fuel');
  }
  function on(id,fn){var e=el(id);if(e){e.addEventListener('input',fn);e.addEventListener('change',fn);}}
  function pair(){fill();run();}
  var ids=['ptc-state','ptc-day','ptc-days','ptc-share','ptc-gas','ptc-elec','ptc-gap'],k;
  for(k=0;k<ids.length;k++)on(ids[k],run);
  on('ptc-a',pair);on('ptc-b',pair);
  run();
})();
</script>`;
  },
};
