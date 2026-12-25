// Fuel break-even calculator: two vehicles (or one vehicle on two fuels), each with its own MPG and fuel, priced per
// mile and per year at your state's AAA averages, plus the price and the MPG at which the second one ties with the first,
// the states where it wins, and the miles and years it needs to pay back a higher purchase price.
// Used by /diesel-vs-gas-truck/, /diesel-vs-gasoline/ and /e85-gas-price/. Contract: src/calculators/README.md. Ids: fub-.
//
// calculatorOptions (all optional):
//   "title"        heading of the tool and its name in the table of contents
//   "help"         plain text that replaces the whole help line
//   "note"         plain text that replaces the whole note (name the sources of your default MPG and prices there)
//   "optionA"      {"name": "...", "mpg": 17, "fuel": "regular", "price": 3.10}
//   "optionB"      {"name": "...", "mpg": 24, "fuel": "diesel"}
//                  name: plain text used inside labels, always after "the" ("the diesel truck costs less"), so pick a name
//                  that reads well there: "gas truck", "diesel truck", "car on E85"; lower case unless a proper noun
//                  fuel: "regular", "premium", "diesel" or "e85"; price: pre-fills "the price you pay" (normally left out)
//   "state"        "US" (default) or a state name
//   "miles"        miles per year, default 15000
//   "premium"      extra purchase price of option B in dollars; leave out for an empty field
//   "showPremium"  false hides the purchase-price field and the two payback results (use it for one vehicle on two fuels)
//   "showStates"   false hides the count of states (use it when option B's fuel has no state prices)
//   "prices"       national prices that replace or add to the built-in ones, $/gal: {"e85": 2.55, "diesel": 5.30}
//   "statePrices"  state prices that replace or add to the built-in ones: {"e85": {"Iowa": 2.10, "Ohio": 2.35}}
// E85 has no built-in price: AAA's state table does not list it. Pass "prices.e85" (with its source in "note") or the
// reader types it; until then every result that needs it shows "-". With a state picked, E85 uses statePrices.e85 for
// that state only. It never falls back to the national prices.e85: a national E85 price next to a state gasoline price
// invents savings (Hawaii) or losses (Ohio). Without a state price the tool still shows the first option's cost and the
// break-even price, and asks for the price at the station. The count of states needs statePrices.e85 as well.
//
// Built-in prices: AAA state averages as of 12/12/26 (gasprices.aaa.com/state-gas-price-averages/), [regular, premium,
// diesel]. US: AAA national averages that day, $3.4339, $4.3603 and $5.3025, used as $3.434, $4.360 and $5.303.

var FUB_PRICES = {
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
var FUB_US = [3.434, 4.360, 5.303];
var FUB_COL = { regular: 0, premium: 1, diesel: 2 };
var FUB_FUELS = [['regular', 'Regular gas'], ['premium', 'Premium gas'], ['diesel', 'Diesel'], ['e85', 'E85']];

// The pure math. ES5, because its source is copied into the page script (see render), so the function tested in node
// is the one that runs in the browser. a, b: {mpg, price}. extra: purchase premium of b, or NaN when there is none.
// list: [[state, price of a's fuel, price of b's fuel], ...] for the count of states.
// Returns null when an MPG, a price or the miles are missing or out of range.
function fubCalc(a, b, miles, extra, list) {
  function ok(v, lo, hi) { return typeof v === 'number' && isFinite(v) && v > lo && v <= hi; }
  if (!ok(a.mpg, 0, 300) || !ok(b.mpg, 0, 300) || !ok(a.price, 0, 30) || !ok(b.price, 0, 30) || !ok(miles, 0, 500000)) return null;
  var perA = a.price / a.mpg, perB = b.price / b.mpg, save = perA - perB, wins = [], i;
  if (Math.abs(save) < 1e-9) save = 0;
  for (i = 0; list && i < list.length; i++) if (list[i][2] / b.mpg < list[i][1] / a.mpg - 1e-9) wins.push(list[i][0]);
  var hasExtra = typeof extra === 'number' && isFinite(extra) && extra > 0;
  return {
    perMileA: perA,
    perMileB: perB,
    yearA: perA * miles,
    yearB: perB * miles,
    yearDiff: -save * miles,
    evenPrice: a.price * b.mpg / a.mpg,
    evenMpg: a.mpg * b.price / a.price,
    payMiles: hasExtra ? (save > 0 ? extra / save : Infinity) : null,
    payYears: hasExtra ? (save > 0 ? extra / save / miles : Infinity) : null,
    wins: wins,
    states: list ? list.length : 0
  };
}

function fubNum(v, d) { return typeof v === 'number' && isFinite(v) && v > 0 ? v : d; }
function fubStr(v) { return typeof v === 'string' && v.trim() ? v.trim() : ''; }
function fubEsc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function fubCap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
function fubJson(v) { return JSON.stringify(v).replace(/</g, '\\u003c'); }
function fubSide(o, name, mpg, fuel) {
  const s = o || {};
  return {
    name: fubStr(s.name) || name,
    mpg: fubNum(s.mpg, mpg),
    fuel: FUB_FUELS.some(f => f[0] === s.fuel) ? s.fuel : fuel,
    price: fubNum(s.price, ''),
  };
}

module.exports = {
  title: 'Fuel break-even calculator',
  _calc: fubCalc,
  _prices: FUB_PRICES,
  _us: FUB_US,
  render(h, opts) {
    const o = opts || {};
    const title = fubEsc(fubStr(o.title) || 'Fuel break-even calculator');
    const A = fubSide(o.optionA, 'gas vehicle', 17, 'regular');
    const B = fubSide(o.optionB, 'diesel vehicle', 24, 'diesel');
    const names = Object.keys(FUB_PRICES);
    const state = FUB_PRICES[o.state] ? o.state : 'US';
    const miles = fubNum(o.miles, 15000);
    const showExtra = o.showPremium !== false;
    const showStates = o.showStates !== false;
    const premium = fubNum(o.premium, '');
    // National and state prices by fuel: built-in values first, then the page's own.
    const us = { regular: FUB_US[0], premium: FUB_US[1], diesel: FUB_US[2] };
    const st = { regular: {}, premium: {}, diesel: {}, e85: {} };
    names.forEach(n => Object.keys(FUB_COL).forEach(f => { st[f][n] = FUB_PRICES[n][FUB_COL[f]]; }));
    FUB_FUELS.forEach(([f]) => {
      const nat = fubNum((o.prices || {})[f], 0);
      if (nat) us[f] = nat;
      const own = (o.statePrices || {})[f] || {};
      names.forEach(n => { if (fubNum(own[n], 0)) st[f][n] = own[n]; });
    });
    const table = names.map(n => [n].concat(FUB_FUELS.map(([f]) => st[f][n] || 0)));
    const nat = FUB_FUELS.map(([f]) => us[f] || 0);
    const fuelSelect = (id, s) => h.calcSelect(id, 'Fuel, ' + fubEsc(s.name), FUB_FUELS.map(([v, l]) => ({ value: v, label: l, selected: v === s.fuel })));
    const an = fubEsc(A.name), bn = fubEsc(B.name);
    const inner = `
  <div class="calc-grid">
    ${h.calcSelect('fub-state', 'Your state', [{ value: 'US', label: 'US average', selected: state === 'US' }].concat(names.map(n => ({ value: n, label: n, selected: n === state }))))}
    ${h.calcField('fub-miles', 'Miles you drive per year', miles, '500', 'mi/yr')}
    ${showExtra ? h.calcField('fub-extra', 'Extra purchase price, ' + bn, premium, '50', '$') : ''}
    ${h.calcField('fub-ma', 'MPG, ' + an, A.mpg, '0.1', 'MPG')}
    ${fuelSelect('fub-fa', A)}
    ${h.calcField('fub-pa', 'Price you pay, ' + an + ' (optional)', A.price, '0.01', '$/gal')}
    ${h.calcField('fub-mb', 'MPG, ' + bn, B.mpg, '0.1', 'MPG')}
    ${fuelSelect('fub-fb', B)}
    ${h.calcField('fub-pb', 'Price you pay, ' + bn + ' (optional)', B.price, '0.01', '$/gal')}
  </div>
  <div class="calc-results" aria-live="polite">
    ${h.calcOut('fub-ca', 'fuel cost per mile, ' + an)}
    ${h.calcOut('fub-cb', 'fuel cost per mile, ' + bn)}
    ${h.calcOut('fub-ya', 'fuel cost per year, ' + an)}
    ${h.calcOut('fub-yb', 'fuel cost per year, ' + bn)}
    ${h.calcOut('fub-df', 'a year for the ' + bn + ' against the ' + an)}
    ${h.calcOut('fub-ep', 'price per gallon at which both cost the same')}
    ${h.calcOut('fub-em', 'MPG the ' + bn + ' needs to cost the same')}
    ${showStates ? h.calcOut('fub-sn', 'states (with DC) where the ' + bn + ' costs less per mile') : ''}
    ${showExtra ? h.calcOut('fub-pm', 'miles to pay back the extra price') : ''}
    ${showExtra ? h.calcOut('fub-py', 'time to pay back the extra price') : ''}
  </div>
  <p class="calc-note" id="fub-used" aria-live="polite"></p>`;
    const e85 = us.e85 ? '' : ' For E85, type the price at your station: there is no built-in E85 price.';
    const help = fubStr(o.help) ? fubEsc(fubStr(o.help))
      : 'Pick your state, then enter the MPG and the fuel of each vehicle. Type the price you pay to replace the state average.' + e85;
    const note = fubStr(o.note) ? fubEsc(fubStr(o.note))
      : 'Prices: AAA state averages for regular, premium and diesel on December 12, 2026; the US averages that day were $3.434, $4.360 and $5.303 a gallon.' + e85
        + ' The MPG values and any extra purchase price are examples; enter your own. ' + miles.toLocaleString('en-US') + ' miles a year is an example too.'
        + ' Cost per mile = price / MPG. Payback counts fuel only, not service, diesel exhaust fluid, insurance or resale value. This is an estimate: real-world MPG changes with speed, weather, load and towing, and pump prices change daily.';
    return h.calcSection(title, help, inner, note) + `
<script>
(function(){
  var T=${fubJson(table)},US=${fubJson(nat)},NA=${fubJson(A.name)},NB=${fubJson(B.name)};
  var C={regular:0,premium:1,diesel:2,e85:3},F=['regular gas','premium gas','diesel','E85'];
  ${fubCalc.toString()}
  function el(id){return document.getElementById(id);}
  function num(id){var e=el(id),s=e?e.value:'';if(s===''||s===null)return NaN;var n=parseFloat(s);return isFinite(n)?n:NaN;}
  function set(id,t){var e=el(id);if(e)e.textContent=t;}
  function label(id,t){var e=el(id);if(!e||!e.parentNode)return;var l=e.parentNode.getElementsByTagName('span');if(l.length>1)l[1].textContent=t;}
  function grp(n,d){var s=Math.abs(n).toFixed(d),p=s.split('.'),i=p[0],out='';while(i.length>3){out=','+i.slice(-3)+out;i=i.slice(0,-3);}p[0]=i+out;return p.join('.');}
  function money(n){return '$'+grp(n,0);}
  function blank(id){var e=el(id);return e.value===''&&!(e.validity&&e.validity.badInput);}
  function price(id,c,st){
    if(!blank(id))return {v:num(id),w:'your price'};
    if(st!=='US'){for(var i=0;i<T.length;i++)if(T[i][0]===st&&T[i][c+1])return {v:T[i][c+1],w:st};return {v:NaN,w:''};}
    return US[c]?{v:US[c],w:'US average'}:{v:NaN,w:''};
  }
  function time(y){
    if(y>50)return 'over 50 years';
    var m=Math.max(1,Math.round(y*12)),a=Math.floor(m/12),b=m%12;
    return (a?a+' yr':'')+(a&&b?' ':'')+(b?b+' mo':'');
  }
  function join(w){return w.length<2?w.join(''):w.slice(0,-1).join(', ')+' and '+w[w.length-1];}
  function where(r){
    var w=r.wins,n=r.states,i,no=[];
    if(!n)return '';
    if(!w.length)return ' At state average prices the '+NB+' costs less per mile in none of '+n+'.';
    if(w.length===n)return ' At state average prices the '+NB+' costs less per mile in all '+n+'.';
    if(w.length<=12)return ' At state average prices the '+NB+' costs less per mile in '+join(w)+'.';
    for(i=0;i<T.length;i++)if(w.indexOf(T[i][0])<0&&inList(T[i][0]))no.push(T[i][0]);
    return no.length<=12?' At state average prices the '+NB+' costs less per mile everywhere except '+join(no)+'.':'';
  }
  var list=[];
  function inList(s){for(var i=0;i<list.length;i++)if(list[i][0]===s)return true;return false;}
  var outs=['fub-ca','fub-cb','fub-ya','fub-yb','fub-df','fub-ep','fub-em','fub-sn','fub-pm','fub-py'];
  function run(){
    var st=el('fub-state').value,fa=C[el('fub-fa').value],fb=C[el('fub-fb').value],i;
    var pa=price('fub-pa',fa,st),pb=price('fub-pb',fb,st);
    list=[];
    for(i=0;i<T.length;i++)if(T[i][fa+1]&&T[i][fb+1])list.push([T[i][0],T[i][fa+1],T[i][fb+1]]);
    var r=fubCalc({mpg:num('fub-ma'),price:pa.v},{mpg:num('fub-mb'),price:pb.v},num('fub-miles'),num('fub-extra'),list);
    label('fub-ep',F[fb]+' price per gallon at which both cost the same');
    if(!r){
      for(i=0;i<outs.length;i++)set(outs[i],'-');
      var miss=[];
      if(blank('fub-pa')&&!(pa.v>0))miss.push(F[fa]);
      if(blank('fub-pb')&&!(pb.v>0)&&fb!==fa)miss.push(F[fb]);
      var msg=miss.length?'Type the price you pay for '+miss.join(' and ')+' to see the result.':'';
      var half=miss.length===1&&blank('fub-pb')&&!(pb.v>0)?fubCalc({mpg:num('fub-ma'),price:pa.v},{mpg:num('fub-mb'),price:pa.v},num('fub-miles'),NaN,[]):null;
      if(half){
        set('fub-ca','$'+half.perMileA.toFixed(3));
        set('fub-ya',money(half.yearA));
        set('fub-ep','$'+half.evenPrice.toFixed(2));
        msg='The '+NB+' costs less per mile when '+F[fb]+' is below $'+half.evenPrice.toFixed(2)+' a gallon, with '+F[fa]+' at $'+pa.v.toFixed(3)+' ('+pa.w+').'
          +(st!=='US'?' There is no built-in '+F[fb]+' price for '+st+'.':'')+' Type the '+F[fb]+' price at your station to see the yearly difference.';
      }
      set('fub-used',msg);
      return;
    }
    set('fub-ca','$'+r.perMileA.toFixed(3));
    set('fub-cb','$'+r.perMileB.toFixed(3));
    set('fub-ya',money(r.yearA));
    set('fub-yb',money(r.yearB));
    set('fub-df',grp(r.yearDiff,0)==='0'?'about the same':money(r.yearDiff)+(r.yearDiff>0?' more':' less'));
    set('fub-ep','$'+r.evenPrice.toFixed(2));
    set('fub-em',r.evenMpg.toFixed(1)+' MPG');
    set('fub-sn',r.states?r.wins.length+' of '+r.states:'-');
    set('fub-pm',r.payMiles===null?'-':(isFinite(r.payMiles)?grp(r.payMiles,0)+' mi':'never'));
    set('fub-py',r.payYears===null?'-':(isFinite(r.payYears)?time(r.payYears):'never at these prices'));
    set('fub-used','Prices used: '+F[fa]+' $'+pa.v.toFixed(3)+' ('+pa.w+') for the '+NA+', '+F[fb]+' $'+pb.v.toFixed(3)+' ('+pb.w+') for the '+NB+'.'+where(r));
  }
  var ids=['fub-state','fub-miles','fub-extra','fub-ma','fub-fa','fub-pa','fub-mb','fub-fb','fub-pb'];
  for(var k=0;k<ids.length;k++){var e=el(ids[k]);if(e){e.addEventListener('input',run);e.addEventListener('change',run);}}
  run();
})();
</script>`;
  },
};
