// Fuel weight calculator: gallons or liters of a fuel at a temperature, turned into pounds and kilograms, with the
// low and high weight the fuel's density range allows. Two extra parts use the reader's own car: the MPG given up by
// carrying that weight, and what a year of filling only to half would save (with the detour that cancels it).
// First used by /fuel-weight-per-gallon/. Kind: fuel-weight. Element ids start with "fw-".
// Contract: src/calculators/README.md. Pages set everything with calculatorOptions (all optional):
//   title       heading and /calculators/ label, plain text (default "Fuel weight calculator")
//   help, note  the line under the title and the small print (sources of the defaults); simple HTML is allowed
//   value       starting amount, a positive number (default 10)
//   unit        "usgal" (default) or "l"
//   fuels       [{key, name, kgl, refF, beta, low?, high?, rangeRefF?, about?, price?}]: replaces the built-in list.
//               key       short id used by "fuel" and by tanks[].fuel (letters, digits, "-")
//               name      text shown in the picker
//               kgl       typical density in kg per liter, measured at refF degrees F
//               beta      volume expansion per degree F (0.00069 = 0.069%)
//               low, high the density range in kg per liter at rangeRefF (default refF); leave both out to show no range
//               about     one plain sentence on where the figures come from, shown under the results
//               price     $ per US gallon; a fuel change swaps the price box unless the reader typed a price of their own
//               Built in: gasoline, diesel and E85 (sources below). Entries with a bad number are dropped.
//   fuel        key of the fuel selected at the start (default: the first one)
//   tempF       starting fuel temperature in F, from -60 to 150 (default 60). It is the fuel's temperature, not the air's.
//   showCar     false hides the car part (default true). The five options below belong to it:
//   mpg         the car's MPG (default 28)
//   vehicleLb   loaded vehicle weight in pounds (default 3200, the weight behind the 1% rule)
//   per100      percent of MPG lost per extra 100 lb at baseLb (default 1)
//   baseLb      vehicle weight that per100 belongs to, in pounds (default 3200)
//   maxShare    above this share of the vehicle's weight the MPG result shows "-" (default 0.25): the rule is for small loads
//   showHalf    false hides the half-tank part (default true; it needs showCar). It reads the amount as a full tank.
//   miles       miles a year (default 15000)
//   price       fuel price in $ per US gallon (default: the starting fuel's price, or an empty box and "-" in the dollar tile)
//   refillAt    share of the tank left at each fill-up, 0 to under 0.5 (default 0.25)
//   tanks       [{name, value, unit?, fuel?, mpg?, vehicleLb?, price?, note?, source?}] fills the boxes; leave it out to
//               hide the list. unit defaults to "usgal". Without mpg the MPG box is emptied, so an earlier car's MPG is
//               never used; without vehicleLb or fuel those boxes keep their value and the line under the list says so.
//   tanksLabel, tanksHelp   label of the tank list and the sentence above it
// Built-in densities: gasoline 0.7321 at 68 F and diesel 0.841 at 60.8 F (NOAA CAMEO Chemicals, specific gravity);
// E85 0.78 and gasoline 0.72 to 0.78 (DOE handbook, near 60 F); diesel 0.8398 to 0.8654 (32 to 37 degrees API, EPA
// test fuel, 40 CFR 1065.703); E85 0.759 to 0.794 (51% to 83% ethanol, blended by volume). Specific gravity is read as
// kg per liter; the error is about 0.1%. Expansion per F: 0.00069 gasoline, 0.00050 diesel (NIST), 0.00065 E85 (blend
// of NIST gasoline and the ethanol slope in 40 CFR 80.1426). 1 US gallon = 3.785411784 L, 1 lb = 0.45359237 kg (NIST).
// MPG rule: about 1% per extra 100 lb (DOE), in proportion to vehicle weight. Blank, zero or negative input shows "-";
// a temperature may be zero or negative.

var FUELS = [
  { key: 'gasoline', name: 'Gasoline', kgl: 0.7321, refF: 68, beta: 0.00069, low: 0.72, high: 0.78, rangeRefF: 60 },
  { key: 'diesel', name: 'Diesel', kgl: 0.841, refF: 60.8, beta: 0.0005, low: 0.8398, high: 0.8654, rangeRefF: 60 },
  { key: 'e85', name: 'E85 (flex fuel)', kgl: 0.78, refF: 60, beta: 0.00065, low: 0.759, high: 0.794, rangeRefF: 60 },
];

// The pure math, in ES5. Its source text is copied into the page script (see render), so the function tested in node
// is the one that runs in the browser. Returns {mass, load, half}; a part is null when its own input is unusable.
function fwCalc(o) {
  var L = { usgal: 3.785411784, l: 1 }, KG = 0.45359237;
  function pos(n) { return typeof n === 'number' && isFinite(n) && n > 0; }
  function num(n) { return typeof n === 'number' && isFinite(n); }
  var r = { mass: null, load: null, half: null }, f = o.fuel || {}, liters, t = o.tempF, m;
  /* density at t: the same mass takes 1 + beta x (t - ref) times the volume */
  function at(kgl, ref) { return kgl / (1 + f.beta * (t - ref)); }
  if (!pos(o.value) || !L.hasOwnProperty(o.unit) || !pos(f.kgl) || !num(f.refF) || !num(f.beta) || !num(t) || t < -60 || t > 150) return r;
  liters = o.value * L[o.unit];
  function lb(kgl) { return liters * kgl / KG; }
  m = { kgl: at(f.kgl, f.refF), gal: liters / L.usgal, lowLb: null, highLb: null };
  m.lb = lb(m.kgl); m.kg = liters * m.kgl; m.perGal = L.usgal * m.kgl / KG; m.perL = m.kgl / KG;
  if (!isFinite(m.lb)) return r;
  if (pos(f.low) && pos(f.high) && f.high >= f.low) {
    m.lowLb = lb(at(f.low, num(f.rangeRefF) ? f.rangeRefF : f.refF));
    m.highLb = lb(at(f.high, num(f.rangeRefF) ? f.rangeRefF : f.refF));
  }
  r.mass = m;
  /* percent of MPG lost to a load, in proportion to the vehicle's weight */
  function pct(load) { return o.per100 * load / 100 * o.baseLb / o.vehicleLb; }
  if (!pos(o.mpg) || !pos(o.vehicleLb) || !pos(o.per100) || !pos(o.baseLb)) return r;
  r.load = m.lb > o.maxShare * o.vehicleLb ? { tooHeavy: true } : { tooHeavy: false, pct: pct(m.lb), mpg: o.mpg * pct(m.lb) / 100 };
  if (r.load.tooHeavy || !pos(o.miles) || !num(o.refillAt) || o.refillAt < 0 || o.refillAt >= 0.5) return r;
  /* Full habit: refill at refillAt to 1. Half habit: refill at refillAt to 0.5. The average load differs by a quarter tank. */
  var h = { lb: m.lb / 4 }, year = o.miles / o.mpg;
  h.pct = pct(h.lb); h.gal = year * h.pct / 100;
  h.stops = year / ((0.5 - o.refillAt) * m.gal) - year / ((1 - o.refillAt) * m.gal);
  h.detour = h.gal / h.stops * o.mpg;
  h.save = pos(o.price) ? h.gal * o.price : null;
  r.half = h;
  return r;
}

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function pos(n) { return typeof n === 'number' && isFinite(n) && n > 0; }
function num(n) { return typeof n === 'number' && isFinite(n); }
function txt(s) { return s === undefined || s === null ? '' : String(s); }

function cleanFuels(list) {
  const ok = (Array.isArray(list) ? list : []).filter(f => f && txt(f.name) && /^[\w-]+$/.test(txt(f.key)) && pos(f.kgl) && num(f.refF) && num(f.beta) && f.beta >= 0);
  return (ok.length ? ok : FUELS).map(f => ({ key: f.key, name: f.name, kgl: f.kgl, refF: f.refF, beta: f.beta, low: f.low, high: f.high, rangeRefF: f.rangeRefF, about: txt(f.about), price: pos(f.price) ? f.price : '' }));
}

module.exports = {
  title: 'Fuel weight calculator',
  _calc: fwCalc,
  _fuels: FUELS,
  render(h, opts) {
    opts = opts || {};
    const d = (k, v) => (pos(opts[k]) ? opts[k] : v);
    const title = esc(opts.title || 'Fuel weight calculator');
    const unit = opts.unit === 'l' ? 'l' : 'usgal';
    const fuels = cleanFuels(opts.fuels);
    const fuel = fuels.some(f => f.key === opts.fuel) ? opts.fuel : fuels[0].key;
    const tempF = num(opts.tempF) && opts.tempF >= -60 && opts.tempF <= 150 ? opts.tempF : 60;
    const first = fuels.find(f => f.key === fuel);
    const car = opts.showCar !== false;
    const half = car && opts.showHalf !== false;
    const cfg = { per100: d('per100', 1), baseLb: d('baseLb', 3200), maxShare: d('maxShare', 0.25), refillAt: num(opts.refillAt) && opts.refillAt >= 0 && opts.refillAt < 0.5 ? opts.refillAt : 0.25 };
    const tanks = (Array.isArray(opts.tanks) ? opts.tanks : []).filter(t => t && t.name && pos(t.value))
      .map(t => ({ n: txt(t.name), v: t.value, u: t.unit === 'l' ? 'l' : 'usgal', f: fuels.some(f => f.key === t.fuel) ? t.fuel : '', m: pos(t.mpg) ? t.mpg : '', w: pos(t.vehicleLb) ? t.vehicleLb : '', p: pos(t.price) ? t.price : '', t: txt(t.note), s: txt(t.source) }));
    const help = opts.help || 'Enter an amount of fuel to see what it weighs. Add your car to see the MPG that weight costs.';
    const note = opts.note || 'Weight = volume x density. Typical densities: NOAA CAMEO Chemicals (gasoline 0.7321 at 68&deg;F, diesel 0.841 at 60.8&deg;F) and the DOE ethanol handbook (E85 0.78). '
      + 'Expansion with temperature: NIST. MPG effect: the DOE rule of about 1% per extra 100 lb, scaled to vehicle weight. All results are estimates.';
    const line = 'style="margin:.6rem 0 0;color:var(--ink)"';
    const inner = `${tanks.length ? `
  <p class="calc-help">${opts.tanksHelp || 'Pick a vehicle to fill in its tank.'}</p>
  <div class="calc-grid">
    ${h.calcSelect('fw-tank', esc(opts.tanksLabel || 'Vehicle tank'), [{ value: '', label: 'Pick from the list', selected: true }].concat(tanks.map((t, i) => ({ value: String(i), label: esc(t.n) }))))}
  </div>
  <p class="calc-help" id="fw-tankmsg" aria-live="polite" style="margin:.6rem 0 1.2rem;color:var(--ink)">-</p>` : ''}
  <div class="calc-grid">
    ${h.calcField('fw-val', 'Amount of fuel', d('value', 10), 'any', unit === 'l' ? 'L' : 'US gal')}
    ${h.calcSelect('fw-unit', 'Unit', [{ value: 'usgal', label: 'US gallons', selected: unit === 'usgal' }, { value: 'l', label: 'Liters', selected: unit === 'l' }])}
    ${h.calcSelect('fw-fuel', 'Fuel', fuels.map(f => ({ value: f.key, label: esc(f.name), selected: f.key === fuel })))}
    ${h.calcField('fw-temp', 'Fuel temperature', tempF, 'any', '&deg;F').replace('min="0"', 'min="-60" max="150"').replace('inputmode="decimal" ', '')}${car ? `
    ${h.calcField('fw-mpg', 'Your MPG', d('mpg', 28), 'any', 'MPG')}
    ${h.calcField('fw-veh', 'Vehicle weight', d('vehicleLb', 3200), 'any', 'lb')}` : ''}${half ? `
    ${h.calcField('fw-miles', 'Miles per year', d('miles', 15000), 'any', 'mi')}
    ${h.calcField('fw-price', 'Fuel price per gallon', d('price', first.price), 'any', '$')}` : ''}
  </div>
  <div class="calc-results" aria-live="polite">
    ${h.calcOut('fw-lb', 'fuel weight')}
    ${h.calcOut('fw-kg', 'fuel weight, metric')}
    ${h.calcOut('fw-range', 'possible range for this fuel')}
    ${h.calcOut('fw-per', 'weight per US gallon')}${car ? `
    ${h.calcOut('fw-drop', 'MPG given up by carrying it (estimate)')}` : ''}${half ? `
    ${h.calcOut('fw-save', 'saved in a year by filling only to half (estimate)')}
    ${h.calcOut('fw-detour', 'detour per extra stop that cancels it')}` : ''}
  </div>
  <p class="calc-help" id="fw-eq" ${line}>-</p>${car ? `
  <p class="calc-help" id="fw-carmsg" ${line}>-</p>` : ''}`;
    const js = x => JSON.stringify(x).replace(/</g, '\\u003c');
    return h.calcSection(title, help, inner, note) + `
<script>
(function(){
  var FUELS=${js(fuels)};
  var TANKS=${js(tanks)};
  var CFG=${js(cfg)};
  var calc=${fwCalc.toString()};
  function el(id){return document.getElementById(id);}
  function num(id){var e=el(id),s=e?String(e.value).replace(/^\\s+|\\s+$/g,''):'';if(s==='')return NaN;var n=Number(s);return isFinite(n)?n:NaN;}
  function set(id,t){var e=el(id);if(e)e.textContent=t;}
  function em(id,t){var e=el(id);if(!e||!e.parentNode)return;var m=e.parentNode.getElementsByTagName('em');if(m.length)m[0].textContent=t;}
  function grp(n,d){var p=n.toFixed(d).split('.');p[0]=p[0].replace(/\\B(?=(\\d{3})+(?!\\d))/g,',');return p.join('.');}
  function plain(n){return String(parseFloat(n.toPrecision(10)));}
  function pick(k){for(var i=0;i<FUELS.length;i++)if(FUELS[i].key===k)return FUELS[i];return null;}
  function run(){
    var u=el('fw-unit').value,f=pick(el('fw-fuel').value),v=num('fw-val'),t=num('fw-temp');
    em('fw-val',u==='l'?'L':'US gal');
    var r=calc({value:v,unit:u,fuel:f,tempF:t,mpg:num('fw-mpg'),vehicleLb:num('fw-veh'),miles:num('fw-miles'),price:num('fw-price'),
      per100:CFG.per100,baseLb:CFG.baseLb,maxShare:CFG.maxShare,refillAt:CFG.refillAt}),m=r.mass,c=r.load,h=r.half;
    set('fw-lb',m?grp(m.lb,1)+' lb':'-');set('fw-kg',m?grp(m.kg,1)+' kg':'-');set('fw-per',m?m.perGal.toFixed(2)+' lb':'-');
    set('fw-range',m&&m.lowLb!==null?grp(m.lowLb,1)+' to '+grp(m.highLb,1)+'\\u00a0lb':'-');
    set('fw-eq',m?plain(v)+(u==='l'?' L':' US gal')+' \\u00d7 '+(u==='l'?m.perL.toFixed(3)+' lb per liter':m.perGal.toFixed(2)+' lb per gallon')+' = '+grp(m.lb,1)+' lb of '+f.name.toLowerCase().replace('e85','E85')+' at '+plain(t)+'\\u00b0F.'+(f.about?' '+f.about:''):'-');
    set('fw-drop',c&&!c.tooHeavy?(c.mpg<0.05?'under 0.05 MPG':c.mpg.toFixed(c.mpg<1?2:1)+' MPG'):'-');
    set('fw-save',h&&h.save!==null?'$'+grp(h.save,2):'-');
    set('fw-detour',h?(h.detour<0.1?'under 0.1 mi':h.detour.toFixed(1)+' mi'):'-');
    set('fw-carmsg',!c?'-':(c.tooHeavy?'This much fuel is more than '+Math.round(CFG.maxShare*100)+'% of the vehicle weight you entered. The MPG rule is for small loads, so no MPG result is shown.'
      :'Carrying it costs about '+(c.pct<0.05?'under 0.1':c.pct.toFixed(1))+'% of your MPG.'+(h?' Filling this tank only to half, and refilling at '+Math.round(CFG.refillAt*100)+'% either way, cuts the average load by '+grp(h.lb,1)+' lb and adds about '+grp(h.stops,0)+' fuel stops a year.':'')));
  }
  /* A fuel change brings that fuel's price, unless the reader typed a price that is not one of ours. */
  function swap(){
    var b=el('fw-price'),f=pick(el('fw-fuel').value),n=num('fw-price'),j;if(!b||!f)return;
    for(j=0;j<FUELS.length;j++)if(b.value===''||(FUELS[j].price!==''&&FUELS[j].price===n)){b.value=f.price;return;}
  }
  function unpick(){var e=el('fw-tank');if(e&&e.value!==''){e.value='';set('fw-tankmsg','-');}}
  function fill(){
    var e=el('fw-tank');if(e.value===''){set('fw-tankmsg','-');return;}
    var k=TANKS[parseInt(e.value,10)];if(!k){set('fw-tankmsg','-');return;}
    el('fw-val').value=k.v;el('fw-unit').value=k.u;if(k.f)el('fw-fuel').value=k.f;swap();
    if(el('fw-mpg'))el('fw-mpg').value=k.m;if(k.w&&el('fw-veh'))el('fw-veh').value=k.w;if(k.p&&el('fw-price'))el('fw-price').value=k.p;
    set('fw-tankmsg',k.n+': '+k.v+(k.u==='l'?' L':' gal')+' tank'+(k.m?', '+k.m+' MPG combined':'')+'.'+(k.t?' '+k.t:'')+(k.s?' Source: '+k.s+'.':'')
      +(el('fw-mpg')?(k.m?'':' Type your own MPG.')+(k.w?'':' For a closer MPG estimate, type the loaded weight of your vehicle.'):''));
    run();
  }
  /* A picked vehicle stays picked only while the boxes it filled are untouched. */
  var own=['fw-val','fw-unit','fw-fuel','fw-mpg'],ids=own.concat(['fw-temp','fw-veh','fw-miles','fw-price']),i,e;
  for(i=0;i<ids.length;i++){e=el(ids[i]);if(!e)continue;
    if(i<own.length){e.addEventListener('input',unpick);e.addEventListener('change',unpick);}
    e.addEventListener('input',run);e.addEventListener('change',run);}
  el('fw-fuel').addEventListener('change',function(){swap();run();});
  if(el('fw-tank'))el('fw-tank').addEventListener('change',fill);
  run();
})();
</script>`;
  },
};
