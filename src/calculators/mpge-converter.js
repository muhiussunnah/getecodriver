// MPGe converter and cost-per-mile calculator (page: /mpg-vs-mpge/).
// Converts an EV rating between MPGe, kWh/100 mi, mi/kWh and Wh/mi, then turns it into money:
// cost per mile, cost per 100 miles, the "cost-equivalent MPG" (the MPG a gas car needs to match
// the EV's cost per mile), savings per 1,000 miles and the break-even electricity price.
//
// The math lives in mpgeMath(), a pure ES5 function. render() prints its source into the page's
// IIFE, so the browser and the node tests run exactly the same code.
//
// Options ("calculatorOptions"): title, unit ("mpge" | "kwh100" | "mikwh" | "whmi"), value.

function mpgeMath(value, unit, centsPerKwh, gasPrice, gasMpg) {
  // EPA: one gallon of gasoline is equivalent to 33.705 kWh of electricity (40 CFR 600.002).
  var K = 33.705;
  function num(x) {
    if (typeof x === 'string') x = parseFloat(x);
    return (typeof x === 'number' && isFinite(x)) ? x : NaN;
  }
  var v = num(value), c = num(centsPerKwh), g = num(gasPrice), m = num(gasMpg);
  var r = {
    kwhPerMile: null, mpge: null, kwh100: null, miKwh: null, whMi: null,
    costMile: null, cost100: null, ceMpg: null,
    evCost1000: null, gasCost1000: null, save1000: null, breakEvenCents: null
  };
  if (!(v > 0)) return r;
  var kpm;
  if (unit === 'mpge') kpm = K / v;
  else if (unit === 'kwh100') kpm = v / 100;
  else if (unit === 'mikwh') kpm = 1 / v;
  else if (unit === 'whmi') kpm = v / 1000;
  else return r;
  if (!(kpm > 0) || !isFinite(kpm)) return r;
  r.kwhPerMile = kpm;
  r.mpge = K / kpm;
  r.kwh100 = kpm * 100;
  r.miKwh = 1 / kpm;
  r.whMi = kpm * 1000;
  if (c >= 0) {
    r.costMile = kpm * c / 100;
    r.cost100 = r.costMile * 100;
    r.evCost1000 = r.costMile * 1000;
    if (g > 0 && r.costMile > 0) r.ceMpg = g / r.costMile;
  }
  if (g > 0 && m > 0) {
    r.gasCost1000 = 1000 / m * g;
    r.breakEvenCents = g / m / kpm * 100;
    if (r.evCost1000 !== null) r.save1000 = r.gasCost1000 - r.evCost1000;
  }
  return r;
}

var UNITS = [
  { value: 'mpge', label: 'MPGe' },
  { value: 'kwh100', label: 'kWh/100 mi' },
  { value: 'mikwh', label: 'mi/kWh' },
  { value: 'whmi', label: 'Wh/mi' },
];

module.exports = {
  title: 'MPGe converter',
  math: mpgeMath,
  render(h, opts) {
    opts = opts || {};
    const title = opts.title || 'MPGe converter and cost-per-mile calculator';
    const unit = UNITS.some(u => u.value === opts.unit) ? opts.unit : 'mpge';
    const value = typeof opts.value === 'number' && opts.value > 0 ? opts.value : (unit === 'mpge' ? 100 : unit === 'kwh100' ? 33.7 : unit === 'mikwh' ? 2.97 : 337);
    const steps = { mpge: '1', kwh100: '0.1', mikwh: '0.01', whmi: '1' };
    const inner = `
  <div class="calc-grid">
    ${h.calcField('mpge-val', 'Your EV rating', value, steps[unit], '')}
    ${h.calcSelect('mpge-unit', 'Rating unit', UNITS.map(u => ({ value: u.value, label: u.label, selected: u.value === unit })))}
    ${h.calcField('mpge-elec', 'Electricity price', 17.3, '0.1', '¢/kWh')}
    ${h.calcField('mpge-gas', 'Gas price', 3.10, '0.01', '$/gal')}
    ${h.calcField('mpge-mpg', 'Gas car to compare', 25.5, '0.1', 'MPG')}
  </div>
  <p class="calc-help" style="margin:1.1rem 0 0"><b>Your rating in every unit</b></p>
  <div class="calc-results" style="margin-top:.5rem" aria-live="polite">
    ${h.calcOut('mpge-o-mpge', 'MPGe')}
    ${h.calcOut('mpge-o-kwh100', 'kWh per 100 miles')}
    ${h.calcOut('mpge-o-mikwh', 'miles per kWh')}
    ${h.calcOut('mpge-o-whmi', 'Wh per mile')}
  </div>
  <p class="calc-help" style="margin:1.1rem 0 0"><b>What a mile costs at your prices</b></p>
  <div class="calc-results" style="margin-top:.5rem" aria-live="polite">
    ${h.calcOut('mpge-o-cpm', 'EV cost per mile')}
    ${h.calcOut('mpge-o-c100', 'EV cost per 100 miles')}
    ${h.calcOut('mpge-o-g100', 'gas car cost per 100 miles')}
    ${h.calcOut('mpge-o-cempg', 'cost-equivalent MPG: gas MPG that costs the same')}
    ${h.calcOut('mpge-o-save', 'saved per 1,000 miles vs the gas car')}
    ${h.calcOut('mpge-o-be', 'break-even price per kWh (above it, gas is cheaper)')}
  </div>
  <p class="calc-help" id="mpge-say" style="margin:1rem 0 0" aria-live="polite"></p>`;
    const note = 'Conversions use the EPA definition: one gallon of gasoline equals 33.705 kWh (40 CFR 600.002; the window sticker rounds it to 33.7 kWh). '
      + 'EPA MPGe and kWh/100 mi ratings already include charging losses (fueleconomy.gov), so do not add them again. '
      + 'Defaults: 17.3¢/kWh is the 2025 US average residential electricity price and $3.10 is the 2025 average for regular gasoline (both EIA). '
      + '25.5 MPG is the EPA real-world average for model year 2024 new vehicles without EVs and plug-in hybrids (27.2 mpg minus 1.7 mpg, our arithmetic). '
      + '100 MPGe is an example; enter your car\'s rating from fueleconomy.gov. '
      + 'Results are estimates from label ratings: real use changes with speed, temperature and how you charge.';
    return h.calcSection(title,
      'Enter your EV\'s efficiency in any unit from the window sticker or fueleconomy.gov, then your own electricity and gas prices. The tool converts the rating and shows what a mile really costs against a gas car.',
      inner, note)
      + `<script>
(function(){
  var mpgeMath = ${mpgeMath.toString()};
  var ids = ['mpge-val','mpge-unit','mpge-elec','mpge-gas','mpge-mpg'];
  var outs = ['mpge-o-mpge','mpge-o-kwh100','mpge-o-mikwh','mpge-o-whmi','mpge-o-cpm','mpge-o-c100','mpge-o-g100','mpge-o-cempg','mpge-o-save','mpge-o-be'];
  var KEY = {mpge:'mpge', kwh100:'kwh100', mikwh:'miKwh', whmi:'whMi'};
  var DEC = {mpge:1, kwh100:1, mikwh:2, whmi:0};
  var STEP = {mpge:'1', kwh100:'0.1', mikwh:'0.01', whmi:'1'};
  function el(id){ return document.getElementById(id); }
  function set(id, t){ el(id).textContent = t; }
  function money(n, d){ return (n < 0 ? '-$' : '$') + Math.abs(n).toFixed(d); }
  var lastUnit = el('mpge-unit').value;
  function run(){
    var r = mpgeMath(el('mpge-val').value, el('mpge-unit').value, el('mpge-elec').value, el('mpge-gas').value, el('mpge-mpg').value);
    if (r.kwhPerMile === null) { for (var i = 0; i < outs.length; i++) set(outs[i], '-'); set('mpge-say', ''); return; }
    set('mpge-o-mpge', r.mpge >= 10 ? Math.round(r.mpge).toString() : r.mpge.toFixed(1));
    set('mpge-o-kwh100', r.kwh100.toFixed(1));
    set('mpge-o-mikwh', r.miKwh.toFixed(2));
    set('mpge-o-whmi', Math.round(r.whMi).toString());
    set('mpge-o-cpm', r.costMile === null ? '-' : money(r.costMile, 3));
    set('mpge-o-c100', r.cost100 === null ? '-' : money(r.cost100, 2));
    set('mpge-o-g100', r.gasCost1000 === null ? '-' : money(r.gasCost1000 / 10, 2));
    set('mpge-o-cempg', r.ceMpg === null ? '-' : r.ceMpg.toFixed(1));
    set('mpge-o-save', r.save1000 === null ? '-' : money(r.save1000, 2));
    set('mpge-o-be', r.breakEvenCents === null ? '-' : r.breakEvenCents.toFixed(1) + '\\u00a2');
    var s = '';
    if (r.ceMpg !== null) s = 'At these prices this EV costs ' + money(r.costMile, 3) + ' a mile, the same as a gas car that gets ' + r.ceMpg.toFixed(1) + ' MPG. ';
    if (r.save1000 !== null) s += r.save1000 >= 0 ? 'Compared with your gas car it saves ' + money(r.save1000, 2) + ' per 1,000 miles. ' : 'It costs ' + money(-r.save1000, 2) + ' more per 1,000 miles than your gas car. ';
    if (r.breakEvenCents !== null) s += 'Above ' + r.breakEvenCents.toFixed(1) + '\\u00a2 per kWh, your gas car is cheaper per mile.';
    set('mpge-say', s);
  }
  function unitChange(){
    var u = el('mpge-unit').value, input = el('mpge-val');
    var r = mpgeMath(input.value, lastUnit, 0, 0, 0);
    if (r.kwhPerMile !== null && KEY[u]) input.value = parseFloat(r[KEY[u]].toFixed(DEC[u]));
    if (STEP[u]) input.step = STEP[u];
    lastUnit = u;
    run();
  }
  for (var i = 0; i < ids.length; i++) {
    if (ids[i] === 'mpge-unit') { el(ids[i]).addEventListener('change', unitChange); continue; }
    el(ids[i]).addEventListener('input', run);
    el(ids[i]).addEventListener('change', run);
  }
  run();
})();
</script>`;
  },
};
