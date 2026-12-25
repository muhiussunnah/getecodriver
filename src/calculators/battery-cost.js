// Replacement battery cost calculator: a quote for a hybrid (or any) replacement pack turned into cost per mile, per month
// and per warranted mile, set against the gasoline the hybrid saves over the same miles, plus the highest quote that fuel
// saving would cover and the price per kWh of pack.
// First used by /hybrid-battery-replacement-cost/. Shared: no car, price or MPG is hard-coded. Everything about a pack
// comes from the article's "calculatorOptions" or from the reader. Contract: src/calculators/README.md. Ids: bc-.
//
// calculatorOptions (all optional; with none the pack fields start empty and the results show "-"):
//   "title":          tool heading and TOC entry (default "Hybrid battery replacement cost calculator")
//   "help", "note":   plain text that replaces the whole help line / note. A page that passes packs should pass its own note
//                     naming the source and the reading date of its prices and MPG.
//   "packs":          [{"name": "Camry Hybrid 2012-2017, new cells", "quote": 2149, ...}, ...] a list to pick from:
//       name            plain text, required. Put the model years and new / reconditioned / part only in it.
//       quote           price in dollars, no commas, exactly as the page prints it
//       includes        plain text: seller, what the price covers, sale or list price
//       warrantyMonths  months of warranty on the replacement
//       warrantyMiles   its mileage limit
//       hybridMpg       EPA combined MPG of the hybrid
//       gasMpg          EPA combined MPG of the gas version
//       mpgNote         plain text: which model year and version the two MPG figures belong to
//       kwh             rated size of the pack in kWh
//       note            plain text shown after the rest, for example a free-repair program to check first
//     Leave out what you could not source. Picking a pack CLEARS every field it has no figure for, and the line under the
//     results names what is missing and asks the reader for it. It never keeps or borrows another car's figure.
//     The list always starts with "My car is not listed", which clears all of them.
//   "pack":           position in "packs" (0-based) picked on load. Without it nothing is picked.
//   "quote", "warrantyMonths", "warrantyMiles", "hybridMpg", "gasMpg", "kwh": starting values when no pack is picked.
//                     Leave them out for empty fields; do not pass a figure without a source.
//   "keep":           how much longer the reader keeps driving the car (default empty)
//   "keepUnit":       "years" (default) or "miles"
//   "milesPerYear":   default 12000
//   "state":          "US" (default) or a state name as written below
//
// The model. Miles kept = years x miles a year (or the miles typed). Cost per mile = quote / miles kept.
// Warranted miles = the mileage limit or months / 12 x miles a year, whichever is smaller; if only one is known, that one.
// Fuel saved per mile = gas price x (1 / gas MPG - 1 / hybrid MPG). Net = fuel saved + added sale value - quote.
// Highest quote = fuel saved + added sale value, never below 0. It compares the hybrid with the gas version at the same
// miles; it leaves out the cost of buying another car. Price per kWh divides the quote by the pack size as typed.
// Regular gasoline by state; a reader whose car needs premium types the pump price instead.
//
// Embedded prices: AAA state averages for regular, December 12, 2026 (gasprices.aaa.com/state-gas-price-averages/), $ per
// gallon rounded to 3 decimals. US: AAA national average that day, $3.434. Same figures as powertrain-cost.js.

var BC_US = 3.434;
var BC_PRICES = {
  'Alabama': 3.129, 'Alaska': 3.947, 'Arizona': 3.634, 'Arkansas': 2.940, 'California': 5.222, 'Colorado': 3.124,
  'Connecticut': 3.618, 'Delaware': 3.300, 'District of Columbia': 3.894, 'Florida': 3.329, 'Georgia': 2.945,
  'Hawaii': 5.543, 'Idaho': 3.307, 'Illinois': 3.635, 'Indiana': 3.451, 'Iowa': 3.003, 'Kansas': 3.054,
  'Kentucky': 3.122, 'Louisiana': 3.066, 'Maine': 3.495, 'Maryland': 3.366, 'Massachusetts': 3.506,
  'Michigan': 3.548, 'Minnesota': 3.118, 'Mississippi': 3.164, 'Missouri': 3.006, 'Montana': 3.315,
  'Nebraska': 3.152, 'Nevada': 4.380, 'New Hampshire': 3.486, 'New Jersey': 3.529, 'New Mexico': 3.264,
  'New York': 3.741, 'North Carolina': 3.211, 'North Dakota': 3.131, 'Ohio': 2.887, 'Oklahoma': 2.909,
  'Oregon': 3.887, 'Pennsylvania': 3.764, 'Rhode Island': 3.411, 'South Carolina': 3.165, 'South Dakota': 3.054,
  'Tennessee': 3.102, 'Texas': 2.971, 'Utah': 3.322, 'Vermont': 3.668, 'Virginia': 3.382, 'Washington': 4.242,
  'West Virginia': 3.410, 'Wisconsin': 3.076, 'Wyoming': 3.394
};

// Plain arithmetic, no DOM. Every input is a number or NaN; every output is a number or null when something it needs is
// missing or not above zero. Written in ES5 because the page script embeds it with toString().
function bcCalc(i) {
  function ok(n) { return typeof n === 'number' && isFinite(n) && n > 0; }
  var r = { miles: null, months: null, perMile: null, perMonth: null, warMiles: null, perWarMile: null, saveMile: null,
    fuel: null, net: null, maxQuote: null, breakMiles: null, perKwh: null };
  var add = ok(i.added) ? i.added : 0, byTime, byMiles;
  if (ok(i.keep) && ok(i.perYear)) {
    r.miles = i.keepUnit === 'miles' ? i.keep : i.keep * i.perYear;
    r.months = r.miles / i.perYear * 12;
  }
  if (ok(i.quote) && r.miles) { r.perMile = i.quote / r.miles; r.perMonth = i.quote / r.months; }
  byTime = ok(i.warMonths) && ok(i.perYear) ? i.warMonths / 12 * i.perYear : null;
  byMiles = ok(i.warMiles) ? i.warMiles : null;
  r.warMiles = byTime !== null && byMiles !== null ? Math.min(byTime, byMiles) : (byTime !== null ? byTime : byMiles);
  if (ok(i.quote) && r.warMiles) r.perWarMile = i.quote / r.warMiles;
  if (ok(i.hybridMpg) && ok(i.gasMpg) && ok(i.price)) r.saveMile = i.price * (1 / i.gasMpg - 1 / i.hybridMpg);
  if (r.saveMile !== null && r.miles) {
    r.fuel = r.saveMile * r.miles;
    r.maxQuote = Math.max(0, r.fuel + add);
    if (ok(i.quote)) r.net = r.fuel + add - i.quote;
  }
  if (r.saveMile !== null && ok(i.quote)) {
    if (i.quote <= add) r.breakMiles = 0;
    else r.breakMiles = r.saveMile > 0 ? (i.quote - add) / r.saveMile : Infinity;
  }
  if (ok(i.quote) && ok(i.kwh)) r.perKwh = i.quote / i.kwh;
  return r;
}
/*end bcCalc*/

function bcEsc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function bcStr(s) { return typeof s === 'string' ? s.trim() : ''; }
function bcPos(v) { return typeof v === 'number' && isFinite(v) && v > 0 ? v : null; }

module.exports = {
  title: 'Hybrid battery replacement cost calculator',
  _calc: bcCalc,
  _prices: BC_PRICES,
  _us: BC_US,
  render(h, opts) {
    const o = opts || {};
    const title = bcEsc(bcStr(o.title) || 'Hybrid battery replacement cost calculator');
    const packs = (Array.isArray(o.packs) ? o.packs : []).filter(p => p && bcStr(p.name)).map(p => ({
      name: bcStr(p.name), quote: bcPos(p.quote), includes: bcStr(p.includes), warrantyMonths: bcPos(p.warrantyMonths),
      warrantyMiles: bcPos(p.warrantyMiles), hybridMpg: bcPos(p.hybridMpg), gasMpg: bcPos(p.gasMpg), mpgNote: bcStr(p.mpgNote),
      kwh: bcPos(p.kwh), note: bcStr(p.note),
    }));
    const at = Number.isInteger(o.pack) && o.pack >= 0 && o.pack < packs.length ? o.pack : -1;
    const src = at >= 0 ? packs[at] : o;
    const v = k => (bcPos(src[k]) === null ? '' : src[k]);
    const state = BC_PRICES[o.state] ? o.state : 'US';
    const unit = o.keepUnit === 'miles' ? 'miles' : 'years';
    const states = [{ value: 'US', label: 'US average ($' + BC_US.toFixed(3) + ')', selected: state === 'US' }]
      .concat(Object.keys(BC_PRICES).map(n => ({ value: n, label: n + ' ($' + BC_PRICES[n].toFixed(3) + ')', selected: n === state })));
    const inner = `
  <div class="calc-grid">
    ${packs.length ? h.calcSelect('bc-pack', 'Fill in a price from our table', [{ value: '', label: 'My car is not listed', selected: at < 0 }].concat(packs.map((p, i) => ({ value: String(i), label: bcEsc(p.name), selected: i === at })))) : ''}
    ${h.calcField('bc-quote', 'Quote for the replacement battery', v('quote'), '1', '$')}
    ${h.calcField('bc-keep', 'How much longer you will drive the car', bcPos(o.keep) === null ? '' : o.keep, 'any', '')}
    ${h.calcSelect('bc-unit', 'Counted in', [{ value: 'years', label: 'years', selected: unit === 'years' }, { value: 'miles', label: 'miles', selected: unit === 'miles' }])}
    ${h.calcField('bc-year', 'Miles you drive per year', bcPos(o.milesPerYear) === null ? 12000 : o.milesPerYear, '500', 'mi')}
    ${h.calcField('bc-wmo', 'Warranty on the replacement: months', v('warrantyMonths'), '1', 'months')}
    ${h.calcField('bc-wmi', 'Warranty mileage limit', v('warrantyMiles'), '1000', 'mi')}
    ${h.calcField('bc-hyb', 'Your hybrid, combined MPG', v('hybridMpg'), '1', 'MPG')}
    ${h.calcField('bc-gas', 'Gas version, combined MPG', v('gasMpg'), '1', 'MPG')}
    ${h.calcSelect('bc-state', 'Your state (AAA regular gas)', states)}
    ${h.calcField('bc-price', 'Or your gas price (optional)', '', '0.01', '$/gal')}
    ${h.calcField('bc-add', 'Added sale value with a working battery (optional)', '', '50', '$')}
    ${h.calcField('bc-kwh', 'Battery size (optional)', v('kwh'), '0.01', 'kWh')}
  </div>
  <div class="calc-results" aria-live="polite">
    ${h.calcOut('bc-mile', 'battery cost per mile you keep driving')}
    ${h.calcOut('bc-month', 'battery cost per month')}
    ${h.calcOut('bc-war', 'battery cost per mile under warranty')}
    ${h.calcOut('bc-fuel', 'fuel the hybrid saves in that time')}
    ${h.calcOut('bc-net', 'fuel saved minus the quote')}
    ${h.calcOut('bc-max', 'highest quote the fuel saving covers')}
    ${h.calcOut('bc-even', 'until fuel savings repay the quote')}
    ${h.calcOut('bc-pk', 'per kWh of battery')}
  </div>
  <p class="calc-note" id="bc-msg" aria-live="polite"></p>`;
    const help = bcStr(o.help) ? bcEsc(bcStr(o.help))
      : (packs.length ? 'Pick a pack from our table or choose "My car is not listed" and type your own quote. ' : 'Type the price from your own quote. ')
        + 'Then say how much longer you will drive the car and how many miles you cover in a year. Take the warranty from the quote and the two MPG figures from the EPA labels of your hybrid and its gas version.';
    const note = bcStr(o.note) ? bcEsc(bcStr(o.note))
      : 'Estimate, not a quote. Gas: AAA state averages for regular on December 12, 2026; US average $3.434 a gallon. Fuel saved = miles x gas price x (1 / gas MPG - 1 / hybrid MPG). The result compares the hybrid with its gas version over the same miles. It leaves out diagnosis, taxes, other repairs and the price of a different car. The number of years is your own choice, not a forecast of battery life.';
    const data = JSON.stringify(packs).replace(/</g, '\\u003c');
    return h.calcSection(title, help, inner, note) + `
<script>
(function(){
  var P=${JSON.stringify(BC_PRICES)},US=${BC_US},K=${data};
  ${bcCalc.toString()}
  function el(id){return document.getElementById(id);}
  function num(id){var e=el(id);if(!e||e.value===''||e.value===null)return NaN;var n=parseFloat(e.value);return isFinite(n)?n:NaN;}
  function typed(id){var e=el(id);return (e.value!==''&&e.value!==null)||!!(e.validity&&e.validity.badInput);}
  function set(id,t){var e=el(id);if(e)e.textContent=t;}
  function grp(n,d){var s=Math.abs(n).toFixed(d),p=s.split('.'),i=p[0],out='';while(i.length>3){out=','+i.slice(-3)+out;i=i.slice(0,-3);}p[0]=i+out;return p.join('.');}
  function money(n,d){var s=grp(n,d||0);return (n<0&&/[1-9]/.test(s)?'\\u2212$':'$')+s;}
  function cents(n){return (n*100).toFixed(1)+'\\u00a2';}
  function has(n){return n!==null&&n!==undefined;}
  function label(id,t){var e=el(id);if(!e||!e.parentNode)return;var l=e.parentNode.getElementsByTagName('span');if(l.length>1)l[1].textContent=t;}
  function picked(){var e=el('bc-pack');return e&&e.value!==''?K[+e.value]:null;}
  function fill(){
    var p=picked()||{},m=[['bc-quote','quote'],['bc-wmo','warrantyMonths'],['bc-wmi','warrantyMiles'],['bc-hyb','hybridMpg'],['bc-gas','gasMpg'],['bc-kwh','kwh']],i,x;
    for(i=0;i<m.length;i++){x=p[m[i][1]];el(m[i][0]).value=has(x)?String(x):'';}
  }
  function list(a){return a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1];}
  function dot(s){return /[.!?]$/.test(s)?s:s+'.';}
  function run(){
    var st=el('bc-state').value,own=typed('bc-price'),p=picked(),need=[],t=[],r,pos;
    var i={quote:num('bc-quote'),keep:num('bc-keep'),keepUnit:el('bc-unit').value,perYear:num('bc-year'),warMonths:num('bc-wmo'),warMiles:num('bc-wmi'),
      hybridMpg:num('bc-hyb'),gasMpg:num('bc-gas'),price:own?num('bc-price'):(st==='US'?US:P[st]),added:num('bc-add'),kwh:num('bc-kwh')};
    r=bcCalc(i);pos=function(n){return n>0;};
    set('bc-mile',has(r.perMile)?cents(r.perMile):'-');
    set('bc-month',has(r.perMonth)?money(r.perMonth,2):'-');
    set('bc-war',has(r.perWarMile)?cents(r.perWarMile):'-');
    set('bc-fuel',has(r.fuel)?money(r.fuel):'-');
    set('bc-net',has(r.net)?money(r.net):'-');
    set('bc-max',has(r.maxQuote)?money(r.maxQuote):'-');
    set('bc-even',!has(r.breakMiles)?'-':r.breakMiles===Infinity?'Never':grp(r.breakMiles,0)+' mi');
    set('bc-pk',has(r.perKwh)?money(r.perKwh):'-');
    label('bc-net',pos(i.added)?'fuel saved plus added sale value, minus the quote':'fuel saved minus the quote');
    label('bc-max',pos(i.added)?'highest quote that fuel and sale value cover':'highest quote the fuel saving covers');
    if(p){
      if(p.includes)t.push('Listed price: '+(p.quote?money(p.quote)+'. ':'none found. ')+dot(p.includes));
      if(p.mpgNote)t.push(dot(p.mpgNote));
      if(p.note)t.push(dot(p.note));
    }
    if(!pos(i.quote))need.push('the price on your quote');
    if(!pos(i.keep))need.push('how much longer you will drive the car');
    if(!pos(i.perYear))need.push('your miles per year');
    if(!pos(i.hybridMpg))need.push('your hybrid\\'s MPG');
    if(!pos(i.gasMpg))need.push('the gas version\\'s MPG');
    if(!pos(i.warMonths)&&!pos(i.warMiles))need.push('the warranty on the replacement');
    if(!pos(i.price))need.push('a gas price above zero');
    if(need.length)t.push('Still missing: '+list(need)+'. We have no figure for '+(need.length>1?'these':'this')+', so please type your own.');
    if(!pos(i.kwh))t.push('No battery size entered, so there is no price per kWh.');
    if(r.saveMile!==null&&r.saveMile<=0)t.push('At these MPG figures the hybrid saves no fuel.');
    if(r.miles&&r.warMiles&&r.miles>r.warMiles+0.5)t.push('You are counting '+grp(r.miles,0)+' miles, but the warranty covers '+grp(r.warMiles,0)+' of them at your pace.');
    set('bc-msg',t.join(' '));
  }
  function on(id,fn){var e=el(id);if(e){e.addEventListener('input',fn);e.addEventListener('change',fn);}}
  var ids=['bc-quote','bc-keep','bc-unit','bc-year','bc-wmo','bc-wmi','bc-hyb','bc-gas','bc-state','bc-price','bc-add','bc-kwh'],k;
  for(k=0;k<ids.length;k++)on(ids[k],run);
  on('bc-pack',function(){fill();run();});
  run();
})();
</script>`;
  },
};
