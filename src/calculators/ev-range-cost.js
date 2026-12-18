// EV range and charging cost calculator: the wall energy and home cost of a full charge, electricity cost per mile
// and per year (with an optional share of public fast charging), the same for a gas car at the state's gas price,
// the yearly saving, the gas MPG that would match the EV's cost per mile and an estimated cold-weather range.
// First used by /honda-prologue-range/. Shared: nothing about one model is hard-coded; every car figure comes from
// the article's "calculatorOptions". Contract: src/calculators/README.md. Element ids use the erc- prefix.
//
// calculatorOptions (all optional):
//   "title"     plain text, replaces the heading and the table-of-contents entry.
//   "trims"     the version picker: [{"name": "2026 Prologue FWD (EX, Touring)", "range": 308, "kwh100": 32.5,
//               "battery": 85, "selected": true}, ...]. range = EPA range in miles; kwh100 = EPA kWh per 100 miles
//               (wall energy, charging losses included); battery = the maker's listed battery size in kWh (optional,
//               shown beside the wall energy); selected = start on this version (default: the first). Picking a
//               version fills the two fields below it; the reader can still type other numbers. Without "trims"
//               the picker is left out and the two fields start empty.
//   "miles"     miles per year (default 15000, the basis of fueleconomy.gov's annual fuel cost).
//   "gasMpg"    combined MPG of the gas car to compare (default 25.5, the EPA real-world average for model year 2024
//               new vehicles without battery-electric and plug-in hybrid models).
//   "gasName"   plain-text name of that car for labels, e.g. "Honda CR-V" (default "gas car").
//   "fastPrice" public fast-charging price in $ per kWh. No default is invented: without it the field stays empty
//               until the reader types a price, and it is only needed when the fast-charging share is above 0.
//               Pass a figure only if the article sources it.
//   "coldLoss"  sourced range loss in cold weather, in percent: a number (22) or up to three
//               [{"label": "at 32°F", "loss": 22}, ...]. Each one gets an "estimated range" tile = EPA range x
//               (1 - loss / 100). Default: 22 at 32°F and 31 at 20°F, the average of 43 models in Recurrent's
//               2026 study (78% and 69% of range kept). An article that passes its own must name the source.
//   "help"      plain text, replaces the help line.
//   "note"      plain text, replaces the whole note. A page that changes the defaults must pass its own note naming
//               its sources; the fallback note describes only the generic defaults.
//
// Embedded prices (update both tables together):
//   Electricity: EIA Electric Power Monthly, table 5.6.B, average residential price by state, January-September 2026
//   year to date, cents per kWh (released November 24, 2026). US average 18.19.
//   Gasoline: AAA state averages for regular, December 12, 2026 (gasprices.aaa.com/state-gas-price-averages/).
//   US average: AAA national average that day, $3.4339, used as $3.434.
// Each state: [residential electricity in cents per kWh, regular gasoline in $ per gallon].

var ERC_PRICES = {
  "Alabama": [16.53, 3.1290],
  "Alaska": [27.38, 3.9469],
  "Arizona": [15.30, 3.6337],
  "Arkansas": [13.85, 2.9402],
  "California": [32.35, 5.2218],
  "Colorado": [16.92, 3.1236],
  "Connecticut": [27.44, 3.6180],
  "Delaware": [18.08, 3.2995],
  "District of Columbia": [24.96, 3.8937],
  "Florida": [15.25, 3.3292],
  "Georgia": [15.58, 2.9454],
  "Hawaii": [46.64, 5.5434],
  "Idaho": [13.14, 3.3073],
  "Illinois": [19.22, 3.6349],
  "Indiana": [17.04, 3.4508],
  "Iowa": [14.60, 3.0031],
  "Kansas": [15.33, 3.0540],
  "Kentucky": [14.12, 3.1217],
  "Louisiana": [13.28, 3.0660],
  "Maine": [30.33, 3.4950],
  "Maryland": [21.34, 3.3656],
  "Massachusetts": [30.27, 3.5064],
  "Michigan": [21.88, 3.5475],
  "Minnesota": [16.54, 3.1181],
  "Mississippi": [14.98, 3.1640],
  "Missouri": [14.49, 3.0058],
  "Montana": [14.28, 3.3146],
  "Nebraska": [13.03, 3.1517],
  "Nevada": [13.35, 4.3800],
  "New Hampshire": [27.12, 3.4857],
  "New Jersey": [24.14, 3.5287],
  "New Mexico": [15.53, 3.2644],
  "New York": [29.17, 3.7408],
  "North Carolina": [15.00, 3.2114],
  "North Dakota": [12.62, 3.1311],
  "Ohio": [18.84, 2.8867],
  "Oklahoma": [14.01, 2.9085],
  "Oregon": [15.49, 3.8873],
  "Pennsylvania": [21.24, 3.7640],
  "Rhode Island": [29.14, 3.4106],
  "South Carolina": [15.97, 3.1652],
  "South Dakota": [14.75, 3.0540],
  "Tennessee": [13.73, 3.1016],
  "Texas": [16.01, 2.9707],
  "Utah": [13.21, 3.3219],
  "Vermont": [24.02, 3.6679],
  "Virginia": [17.03, 3.3819],
  "Washington": [14.47, 4.2419],
  "West Virginia": [15.64, 3.4103],
  "Wisconsin": [19.09, 3.0760],
  "Wyoming": [14.09, 3.3940]
};
var ERC_US = [18.19, 3.434];

// The pure math. ES5, because its source is copied into the page script (see render), so the function tested in
// node is the one that runs in the browser. Every output is null when an input it needs is missing or out of range.
//   i.range      EPA range, miles                 i.kwh100    EPA electricity use, kWh per 100 miles (wall energy)
//   i.elec       home electricity, cents per kWh  i.miles     miles per year
//   i.fastShare  share of charging done at public fast chargers, percent (0-100)
//   i.fastPrice  fast-charging price, $ per kWh (only needed when fastShare > 0)
//   i.gasMpg     gas car, MPG                     i.gasPrice  gasoline, $ per gallon
//   i.cold       array of range losses in percent
function ercCalc(i) {
  function ok(v, lo, hi) { return typeof v === 'number' && isFinite(v) && v > lo && v <= hi; }
  var o = { wallKwh: null, chargeCost: null, homeCpm: null, kwhPrice: null, evCpm: null, evYear: null,
    gasCpm: null, gasYear: null, gasSame: null, save: null, matchMpg: null, cold: [] };
  var rangeOk = ok(i.range, 0, 1000), useOk = ok(i.kwh100, 0, 200), elecOk = ok(i.elec, 0, 200);
  var milesOk = ok(i.miles, 0, 200000), gasOk = ok(i.gasMpg, 0, 200) && ok(i.gasPrice, 0, 20);
  var s = i.fastShare, shareOk = typeof s === 'number' && isFinite(s) && s >= 0 && s <= 100;
  var c = i.cold || [], k;
  for (k = 0; k < c.length; k++) {
    o.cold.push(rangeOk && typeof c[k] === 'number' && isFinite(c[k]) && c[k] >= 0 && c[k] < 100 ? i.range * (1 - c[k] / 100) : null);
  }
  if (rangeOk && useOk) o.wallKwh = i.range * i.kwh100 / 100;
  if (o.wallKwh !== null && elecOk) o.chargeCost = o.wallKwh * i.elec / 100;
  if (useOk && elecOk) o.homeCpm = i.kwh100 / 100 * i.elec / 100;
  if (elecOk && shareOk && (s === 0 || ok(i.fastPrice, 0, 5))) {
    o.kwhPrice = s === 0 ? i.elec / 100 : (1 - s / 100) * i.elec / 100 + s / 100 * i.fastPrice;
  }
  if (useOk && o.kwhPrice !== null) o.evCpm = i.kwh100 / 100 * o.kwhPrice;
  if (o.evCpm !== null && milesOk) o.evYear = i.miles * o.evCpm;
  if (gasOk) {
    o.gasCpm = i.gasPrice / i.gasMpg;
    if (milesOk) o.gasYear = i.miles * o.gasCpm;
    if (rangeOk) o.gasSame = i.range * o.gasCpm;
    if (o.evCpm !== null) o.matchMpg = i.gasPrice / o.evCpm;
  }
  if (o.gasYear !== null && o.evYear !== null) o.save = o.gasYear - o.evYear;
  return o;
}

function ercNum(v, d) { return typeof v === 'number' && isFinite(v) && v > 0 ? v : d; }
function ercStr(v) { return typeof v === 'string' && v.trim() ? v.trim() : ''; }
function ercEsc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function ercCap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
function ercTrims(list) {
  var out = [];
  if (!Array.isArray(list)) return out;
  list.forEach(function (t) {
    if (!t || !ercStr(t.name) || !(ercNum(t.range, 0) > 0) || !(ercNum(t.kwh100, 0) > 0)) return;
    out.push({ name: ercStr(t.name), range: t.range, kwh100: t.kwh100, battery: ercNum(t.battery, 0), selected: t.selected === true });
  });
  return out;
}
function ercCold(v) {
  var out = [];
  if (typeof v === 'number' && isFinite(v) && v > 0 && v < 100) return [{ label: 'in cold weather', loss: v }];
  if (!Array.isArray(v)) return null;
  v.forEach(function (c) {
    if (c && typeof c.loss === 'number' && isFinite(c.loss) && c.loss > 0 && c.loss < 100 && ercStr(c.label) && out.length < 3) {
      out.push({ label: ercStr(c.label), loss: c.loss });
    }
  });
  return out.length ? out : null;
}

module.exports = {
  title: 'EV range and charging cost calculator',
  _calc: ercCalc,
  _prices: ERC_PRICES,
  _us: ERC_US,
  render(h, opts) {
    const o = opts || {};
    const title = ercEsc(ercStr(o.title) || 'EV range and charging cost calculator');
    const trims = ercTrims(o.trims);
    let pick = trims.findIndex(t => t.selected);
    if (pick < 0) pick = 0;
    const first = trims[pick] || null;
    const miles = ercNum(o.miles, 15000);
    const gasMpg = ercNum(o.gasMpg, 25.5);
    const gasName = ercStr(o.gasName);
    const gasTag = gasName ? ercEsc(gasName) : 'gas car';
    const gasField = gasName ? ercEsc(ercCap(gasName)) + '\'s MPG, to compare' : 'Gas car\'s MPG, to compare';
    const fastPrice = ercNum(o.fastPrice, 0);
    const ownCold = ercCold(o.coldLoss);
    const cold = ownCold || [{ label: 'at 32\u00b0F', loss: 22 }, { label: 'at 20\u00b0F', loss: 31 }];
    const names = Object.keys(ERC_PRICES);
    const stateOptions = [{ value: 'US', label: 'US average (' + ERC_US[0].toFixed(2) + '\u00a2/kWh, $' + ERC_US[1].toFixed(3) + '/gal)', selected: true }]
      .concat(names.map(n => ({ value: n, label: ercEsc(n) + ' (' + ERC_PRICES[n][0].toFixed(2) + '\u00a2/kWh, $' + ERC_PRICES[n][1].toFixed(3) + '/gal)' })));
    const trimOptions = trims.map((t, n) => ({ value: String(n), label: ercEsc(t.name) + ': ' + t.range + ' mi', selected: n === pick }));
    const coldTiles = cold.map((c, n) => h.calcOut('erc-cold' + n, 'estimated range ' + ercEsc(c.label) + ' (' + c.loss + '% less)')).join('\n    ');
    const inner = `
  <div class="calc-grid">
    ${trims.length ? h.calcSelect('erc-trim', 'Version', trimOptions) : ''}
    ${h.calcField('erc-range', 'EPA range on a full charge', first ? first.range : '', '1', 'mi')}
    ${h.calcField('erc-kwh', 'Electricity use (EPA rating)', first ? first.kwh100 : '', '0.1', 'kWh/100 mi')}
    ${h.calcSelect('erc-state', 'Your state (EIA home electricity, AAA regular gas)', stateOptions)}
    ${h.calcField('erc-elec', 'Or your electricity price (optional)', '', '0.1', '\u00a2/kWh')}
    ${h.calcField('erc-miles', 'Miles you drive per year', miles, '500', 'mi/yr')}
    ${h.calcField('erc-share', 'Charging done at public fast chargers', 0, '5', '%')}
    ${h.calcField('erc-fast', 'Your fast-charging price (needed if the share is above 0)', fastPrice || '', '0.01', '$/kWh')}
    ${h.calcField('erc-mpg', gasField, gasMpg, '0.1', 'MPG')}
    ${h.calcField('erc-gas', 'Or your gas price (optional)', '', '0.01', '$/gal')}
  </div>
  <div class="calc-results" aria-live="polite">
    ${h.calcOut('erc-wall', 'kWh from the wall for a full charge')}
    ${h.calcOut('erc-full', 'cost of a full charge at home')}
    ${h.calcOut('erc-cpm', 'electricity cost per mile')}
    ${h.calcOut('erc-year', 'electricity cost per year')}
    ${h.calcOut('erc-gfull', 'gas for the same miles as a full charge, ' + gasTag)}
    ${h.calcOut('erc-gcpm', 'gas cost per mile, ' + gasTag)}
    ${h.calcOut('erc-gyear', 'gas cost per year, ' + gasTag)}
    ${h.calcOut('erc-save', 'saved per year by driving electric')}
    ${h.calcOut('erc-match', 'gas MPG that would match the electric cost per mile')}
    ${coldTiles}
    ${h.calcOut('erc-used', 'prices used: electricity and gas')}
  </div>`;
    const help = ercStr(o.help) ? ercEsc(ercStr(o.help)) : (trims.length ? 'Pick the version, ' : 'Enter the car\'s EPA range and its kWh per 100 miles from fueleconomy.gov, ') + 'then pick your state or type the price per kWh on your power bill. Set the miles you drive, the share of charging you do at public fast chargers with the price you pay there, and the MPG of the gas car you want to compare.';
    const coldSrc = ownCold ? 'the loss figures set for this page' : 'Recurrent\'s 2026 study of more than 59,000 EVs, in which 43 models kept an average of 78% of their range at 32\u00b0F and 69% at 20\u00b0F';
    const note = ercStr(o.note) ? ercEsc(ercStr(o.note)) : 'Estimate, not a quote. Electricity: average residential price by state for January to September 2026 (EIA Electric Power Monthly, table 5.6.B); US average 18.19 cents per kWh. Gas: AAA state averages for regular on December 12, 2026; US average $3.434. A full charge = EPA range x EPA kWh per 100 miles; the EPA figure is measured at the wall, so charging losses are already included. Cost per mile = kWh per 100 miles / 100 x price per kWh. Fast charging is priced at the same kWh per mile, a simplification. ' + miles.toLocaleString('en-US') + ' miles a year' + (miles === 15000 ? ' is the basis of fueleconomy.gov\'s annual fuel cost. ' : ' is an example; enter your own. ') + (gasMpg === 25.5 ? 'The default 25.5 MPG gas car is the EPA real-world average for model year 2024 new vehicles without battery-electric and plug-in hybrid models. ' : '') + 'Cold-weather range uses ' + coldSrc + ' and is an estimate. A minus sign on the saving means electricity costs more than gas. Real range and cost change with speed, weather, load and upkeep.';
    return h.calcSection(title, help, inner, note) + `
<script>
(function(){
  var P=${JSON.stringify(ERC_PRICES)},US=${JSON.stringify(ERC_US)};
  var T=${JSON.stringify(trims.map(t => ({ r: t.range, k: t.kwh100, b: t.battery })))},C=${JSON.stringify(cold.map(c => c.loss))};
  ${ercCalc.toString()}
  function el(id){return document.getElementById(id);}
  function num(id){var e=el(id);if(!e)return NaN;var s=e.value;if(s===''||s===null)return NaN;var n=parseFloat(s);return isFinite(n)?n:NaN;}
  function set(id,t){var e=el(id);if(e)e.textContent=t;}
  function lab(id,t){var e=el(id);if(!e||!e.parentNode)return;var l=e.parentNode.getElementsByTagName('span');if(l.length>1)l[1].textContent=t;}
  function grp(n,d){var s=Math.abs(n).toFixed(d),p=s.split('.'),i=p[0],out='';while(i.length>3){out=','+i.slice(-3)+out;i=i.slice(0,-3);}p[0]=i+out;return p.join('.');}
  function money(n,d){var s=grp(n,d);return (n<0&&parseFloat(s.replace(/,/g,''))!==0?'\\u2212$':'$')+s;}
  function cents(n){return (n*100).toFixed(1)+'\\u00a2';}
  function show(id,v,f){set(id,v===null?'-':f(v));}
  function trim(){var t=el('erc-trim');if(!t)return null;return T[parseInt(t.value,10)]||null;}
  function fill(){var t=trim();if(!t)return;el('erc-range').value=t.r;el('erc-kwh').value=t.k;}
  function run(){
    var st=el('erc-state').value,pr=st==='US'?US:(P[st]||US);
    var e=el('erc-elec').value,g=el('erc-gas').value;
    var elec=(e!==''&&e!==null)?num('erc-elec'):pr[0],gas=(g!==''&&g!==null)?num('erc-gas'):pr[1];
    var r=ercCalc({range:num('erc-range'),kwh100:num('erc-kwh'),elec:elec,miles:num('erc-miles'),fastShare:num('erc-share'),
      fastPrice:num('erc-fast'),gasMpg:num('erc-mpg'),gasPrice:gas,cold:C});
    var t=trim(),k;
    show('erc-wall',r.wallKwh,function(v){return v.toFixed(1)+' kWh';});
    lab('erc-wall','kWh from the wall for a full charge'+(t&&t.b&&num('erc-range')===t.r&&num('erc-kwh')===t.k?' (listed battery: '+t.b+' kWh)':''));
    show('erc-full',r.chargeCost,function(v){return money(v,2);});
    show('erc-cpm',r.evCpm,cents);
    show('erc-year',r.evYear,function(v){return money(v,0);});
    show('erc-gfull',r.gasSame,function(v){return money(v,2);});
    show('erc-gcpm',r.gasCpm,cents);
    show('erc-gyear',r.gasYear,function(v){return money(v,0);});
    show('erc-save',r.save,function(v){return money(v,0);});
    show('erc-match',r.matchMpg,function(v){return v.toFixed(1)+' MPG';});
    for(k=0;k<C.length;k++){show('erc-cold'+k,r.cold[k],function(v){return grp(v,0)+' mi';});}
    set('erc-used',(elec>0&&elec<=200&&gas>0&&gas<=20)?elec.toFixed(2)+'\\u00a2, $'+gas.toFixed(3):'-');
  }
  var ids=['erc-range','erc-kwh','erc-state','erc-elec','erc-miles','erc-share','erc-fast','erc-mpg','erc-gas'],n;
  for(n=0;n<ids.length;n++){el(ids[n]).addEventListener('input',run);el(ids[n]).addEventListener('change',run);}
  if(el('erc-trim')){el('erc-trim').addEventListener('input',function(){fill();run();});el('erc-trim').addEventListener('change',function(){fill();run();});}
  run();
})();
</script>`;
  },
};
