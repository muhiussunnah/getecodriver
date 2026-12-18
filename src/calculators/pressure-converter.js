// Pressure converter: kPa, psi, bar and kgf/cm2 in every direction, plus a tire helper for the
// entered pressure (TPMS warning level and the expected change for a temperature swing).
// Kind: pressure-converter. Element ids start with "pcv-". Contract: src/calculators/README.md.
// Pages set the defaults with calculatorOptions:
//   {"title", "from", "to", "value", "tire", "swing", "tempUnit", "help", "note"}
// Factors: NIST SP 811 Appendix B.8 (1 psi = 6.894757 kPa; 1 bar = 100 kPa;
// 1 kgf/cm2 = 98.0665 kPa, exact; a 1 degree C interval = 1.8 degree F).
// TPMS: FMVSS No. 138 (49 CFR 571.138) S4.2(a) and Table 1. Temperature: Bridgestone's rule of
// about 1 psi per 10 degrees F, the same rule of thumb the tire-pressure-temp tool shows.

var UNITS = {
  kpa: { select: 'kPa (kilopascals)', em: 'kPa' },
  psi: { select: 'psi (pounds per square inch)', em: 'psi' },
  bar: { select: 'bar', em: 'bar' },
  kgf: { select: 'kgf/cm² (kilograms-force per square centimeter)', em: 'kgf/cm²' },
};
var ORDER = ['kpa', 'psi', 'bar', 'kgf'];
var TIRES = [
  { value: 'p-sl', label: 'Passenger (P-metric), standard load' },
  { value: 'p-xl', label: 'Passenger (P-metric), extra load' },
  { value: 'lt-c', label: 'Light truck, load range C' },
  { value: 'lt-d', label: 'Light truck, load range D' },
  { value: 'lt-e', label: 'Light truck, load range E' },
];

// The pure math, in ES5. Its source text is copied into the page script (see render), so the
// function tested in node is the one that runs in the browser.
function pcvCalc(value, from, to, tire, swing, tempUnit) {
  var K = { kpa: 1, psi: 6.894757, bar: 100, kgf: 98.0665 };            /* kPa per unit, NIST SP 811 B.8 */
  var FLOOR = { 'p-sl': 140, 'p-xl': 160, 'lt-c': 200, 'lt-d': 240, 'lt-e': 240 }; /* kPa, FMVSS 138 Table 1, column 3 */
  function num(n) { return typeof n === 'number' && isFinite(n); }
  function all(kpa) { return { kpa: kpa, psi: kpa / K.psi, bar: kpa / K.bar, kgf: kpa / K.kgf }; }
  if (!num(value) || value <= 0) return null;
  if (!K.hasOwnProperty(from) || !K.hasOwnProperty(to)) return null;
  var kpa = value * K[from];
  if (!isFinite(kpa)) return null;
  var r = all(kpa);
  r.from = from;
  r.to = to;
  r.out = r[to];
  r.factor = K[from] / K[to];
  /* FMVSS 138 S4.2(a): warn at 25 percent below the recommended cold pressure, or at the Table 1
     minimum for the tire type, whichever is higher. */
  var floor = FLOOR.hasOwnProperty(tire) ? FLOOR[tire] : FLOOR['p-sl'];
  var quarter = kpa * 0.75;
  var warn = quarter > floor ? quarter : floor;
  r.warn = all(warn);
  r.warn.floor = floor;
  r.warn.quarter = quarter;
  r.warn.floorApplies = floor > quarter;
  r.warn.already = kpa <= warn;
  /* Bridgestone: about 1 psi for every 10 degrees F of air temperature change. An estimate. */
  r.temp = null;
  if (num(swing)) {
    var dF = tempUnit === 'C' ? swing * 1.8 : swing;
    if (dF >= -200 && dF <= 200) {
      var change = dF / 10 * K.psi;
      var after = kpa + change;
      if (after > 0) {
        r.temp = { dF: dF, change: all(change), after: all(after), belowWarn: after <= warn };
      }
    }
  }
  return r;
}

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

module.exports = {
  title: 'Pressure converter',
  _calc: pcvCalc,
  render(h, opts) {
    opts = opts || {};
    const from = UNITS[opts.from] ? opts.from : 'kpa';
    let to = UNITS[opts.to] ? opts.to : 'psi';
    if (to === from) to = ORDER.find(u => u !== from);
    const title = esc(opts.title || 'Pressure converter');
    const value = (typeof opts.value === 'number' && isFinite(opts.value) && opts.value > 0) ? opts.value : 240;
    const tire = TIRES.some(t => t.value === opts.tire) ? opts.tire : 'p-sl';
    const swing = (typeof opts.swing === 'number' && isFinite(opts.swing)) ? opts.swing : -30;
    const tempUnit = opts.tempUnit === 'C' ? 'C' : 'F';
    const inner = `
  <div class="calc-grid">
    ${h.calcField('pcv-val', 'Pressure to convert', value, 'any', UNITS[from].em)}
    ${h.calcSelect('pcv-from', 'From unit', ORDER.map(u => ({ value: u, label: UNITS[u].select, selected: u === from })))}
    ${h.calcSelect('pcv-to', 'To unit', ORDER.map(u => ({ value: u, label: UNITS[u].select, selected: u === to })))}
  </div>
  <div class="calc-results" aria-live="polite">
    ${h.calcOut('pcv-out', 'converted pressure')}
    ${ORDER.map(u => h.calcOut('pcv-' + u, UNITS[u].select)).join('\n    ')}
  </div>
  <p class="calc-help" id="pcv-eq" style="margin:1rem 0 0;color:var(--ink)">-</p>
  <p class="calc-help" style="margin-top:1.3rem"><b>Tire helper.</b> If the number you entered is the cold pressure on your door placard, these show when the warning light must come on and what a change in air temperature does to the reading.</p>
  <div class="calc-grid">
    ${h.calcSelect('pcv-tire', 'Tire type (sets the TPMS minimum)', TIRES.map(t => ({ value: t.value, label: t.label, selected: t.value === tire })))}
    ${h.calcField('pcv-dt', 'Temperature swing (minus = colder)', swing, '1', tempUnit === 'C' ? '°C' : '°F')}
  </div>
  <div class="calc-results" aria-live="polite">
    ${h.calcOut('pcv-warn', 'TPMS warning level (FMVSS 138)')}
    ${h.calcOut('pcv-chg', 'expected change (estimate)')}
    ${h.calcOut('pcv-after', 'pressure after the swing (estimate)')}
  </div>
  <p class="calc-help" id="pcv-msg" style="margin:1rem 0 0;color:var(--ink)">-</p>`;
    const help = opts.help || 'Type a pressure, pick its unit and the unit you want. The result updates as you type, and the same pressure appears in every other unit.';
    const note = opts.note || 'Factors from NIST Special Publication 811, Appendix B.8: 1 psi = 6.894757 kPa, 1 bar = 100 kPa and 1 kgf/cm² = 98.0665 kPa. '
      + 'The starting pressure is an example; enter the cold pressure from your own door placard. '
      + 'Warning level: FMVSS No. 138 requires the low tire pressure light at 25% below the recommended cold pressure, or at the Table 1 minimum for the tire type if that is higher '
      + '(140 kPa standard load, 160 kPa extra load, 200 kPa load range C, 240 kPa load ranges D and E). '
      + 'Temperature: Bridgestone\'s rule of thumb, about 1 psi for every 10°F change in air temperature. It is an estimate, not a measurement. '
      + 'Safety: set tires cold, to the door-placard pressure, and never above the maximum pressure on the sidewall.';
    return h.calcSection(title, help, inner, note) + `
<script>
(function(){
  var EM=${JSON.stringify(Object.fromEntries(ORDER.map(u => [u, UNITS[u].em])))};
  var ORDER=${JSON.stringify(ORDER)};
  var DEC={kpa:1,psi:2,bar:3,kgf:3};
  var TU=${JSON.stringify(tempUnit)};
  var calc=${pcvCalc.toString()};
  function el(id){return document.getElementById(id);}
  function num(id){var e=el(id);if(!e)return NaN;var s=e.value;if(s===''||s===null)return NaN;var n=parseFloat(s);return isFinite(n)?n:NaN;}
  function set(id,t){var e=el(id);if(e)e.textContent=t;}
  function lab(id,t){var e=el(id);if(!e||!e.parentNode)return;var s=e.parentNode.querySelector('.calc-lab');if(s)s.textContent=t;}
  function grp(n,d){var s=Math.abs(n).toFixed(d),p=s.split('.');p[0]=p[0].replace(/\\B(?=(\\d{3})+(?!\\d))/g,',');return (n<0&&parseFloat(s)!==0?'\\u2212':'')+p.join('.');}
  function fmt(n,u){return grp(n,DEC[u])+' '+EM[u];}
  function sgn(n,u){var s=grp(n,DEC[u]);return (n>0&&parseFloat(Math.abs(n).toFixed(DEC[u]))!==0?'+':'')+s+' '+EM[u];}
  function sig(n){return String(parseFloat(n.toPrecision(7)));}
  function plain(n){return String(parseFloat(n.toPrecision(10)));}
  function unitLabel(id,u){var e=el(id);if(!e||!e.parentNode)return;var em=e.parentNode.getElementsByTagName('em');if(em.length)em[0].textContent=EM[u];}
  function blank(){
    var ids=['pcv-out','pcv-kpa','pcv-psi','pcv-bar','pcv-kgf','pcv-warn','pcv-chg','pcv-after','pcv-eq','pcv-msg'];
    for(var i=0;i<ids.length;i++)set(ids[i],'-');
  }
  function run(){
    var f=el('pcv-from').value,t=el('pcv-to').value,i,u;
    unitLabel('pcv-val',f);
    for(i=0;i<ORDER.length;i++){u=el('pcv-'+ORDER[i]);if(u&&u.parentNode)u.parentNode.style.display=(ORDER[i]===f||ORDER[i]===t)?'none':'';}
    lab('pcv-out','converted pressure, in '+EM[t]);
    var v=num('pcv-val'),r=calc(v,f,t,el('pcv-tire').value,num('pcv-dt'),TU);
    if(!r){blank();return;}
    set('pcv-out',fmt(r.out,t));
    for(i=0;i<ORDER.length;i++)set('pcv-'+ORDER[i],fmt(r[ORDER[i]],ORDER[i]));
    set('pcv-eq',plain(v)+' '+EM[f]+' \\u00d7 '+sig(r.factor)+' = '+fmt(r.out,t));
    set('pcv-warn',fmt(r.warn[t],t)+' ('+fmt(r.warn[f],f)+')');
    lab('pcv-warn',r.warn.floorApplies?'TPMS warning level: the FMVSS 138 minimum for this tire type':'TPMS warning level: 25% below (FMVSS 138)');
    var m;
    if(r.temp){
      set('pcv-chg',sgn(r.temp.change[t],t)+' ('+sgn(r.temp.change[f],f)+')');
      set('pcv-after',fmt(r.temp.after[t],t)+' ('+fmt(r.temp.after[f],f)+')');
      m=r.warn.already?'This pressure is already at or below the warning level for the tire type you picked. Check that it is a door-placard pressure.'
        :(r.temp.belowWarn?'After that swing the tire would sit at or below the warning level. Add air, cold, to the door-placard pressure.'
        :'After that swing the tire stays above the warning level. Refill it, cold, to the door-placard pressure.');
    } else {
      set('pcv-chg','-');set('pcv-after','-');
      m=r.warn.already?'This pressure is already at or below the warning level for the tire type you picked. Check that it is a door-placard pressure.':'Enter a temperature swing to see the expected change.';
    }
    set('pcv-msg',m);
  }
  /* Picking the same unit on both sides swaps the two, so one click reverses the direction. */
  var prevF=el('pcv-from').value,prevT=el('pcv-to').value;
  el('pcv-from').addEventListener('change',function(){if(el('pcv-from').value===el('pcv-to').value)el('pcv-to').value=prevF;prevF=el('pcv-from').value;prevT=el('pcv-to').value;});
  el('pcv-to').addEventListener('change',function(){if(el('pcv-to').value===el('pcv-from').value)el('pcv-from').value=prevT;prevF=el('pcv-from').value;prevT=el('pcv-to').value;});
  var dt=el('pcv-dt');if(dt)dt.removeAttribute('min');
  var ids=['pcv-val','pcv-from','pcv-to','pcv-tire','pcv-dt'];
  for(var k=0;k<ids.length;k++){var e=el(ids[k]);if(e){e.addEventListener('input',run);e.addEventListener('change',run);}}
  run();
})();
</script>`;
  },
};
