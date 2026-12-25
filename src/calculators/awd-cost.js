// AWD vs FWD fuel cost calculator: what the all-wheel-drive version of a car adds in gallons, dollars and tailpipe
// CO2 per year and over the years it is kept, plus the total with the extra purchase price of AWD.
// First used by /awd-vs-fwd/. Shared: other pages pass their own models and text. Contract: src/calculators/README.md.
// Ids use the awc- prefix.
// calculatorOptions (all optional):
//   "models": [{"name": "Honda CR-V", "year": 2027, "fwdMpg": 30, "awdMpg": 29}, ...]  cars for the picker, in the
//             order given ("year" may be left out). Rows without a name or without two MPG figures are skipped.
//             With no usable row the picker is not shown and the reader types two MPG figures.
//   "model":  the "name" of the car selected on load (default: the first one), or "" to start on "Type my own MPG"
//   "fwdMpg", "awdMpg": starting MPG figures when no car is selected (default 30 and 28, an example)
//   "state":  "US" (default) or a state name; "miles": per year (default 15000); "years": years kept (default 5)
//   "premium": extra price of the AWD version in dollars (default: empty, counted as $0)
//   "title":  tool heading (default "AWD vs FWD cost calculator")
//   "help", "note": plain text that replaces the whole help line / note
// Prices: AAA state averages for regular gasoline, as of 12/12/26 (gasprices.aaa.com/state-gas-price-averages/), the
// same numbers as state-fuel-cost.js. US average: AAA national average for regular that day, $3.4339, used as $3.434.
// CO2: 8,887 grams per gallon of gasoline burned (EPA, epa.gov/greenvehicles/greenhouse-gas-emissions-typical-passenger-vehicle).

var AWC_PRICES = {
  'Alabama': 3.1290,
  'Alaska': 3.9469,
  'Arizona': 3.6337,
  'Arkansas': 2.9402,
  'California': 5.2218,
  'Colorado': 3.1236,
  'Connecticut': 3.6180,
  'Delaware': 3.2995,
  'District of Columbia': 3.8937,
  'Florida': 3.3292,
  'Georgia': 2.9454,
  'Hawaii': 5.5434,
  'Idaho': 3.3073,
  'Illinois': 3.6349,
  'Indiana': 3.4508,
  'Iowa': 3.0031,
  'Kansas': 3.0540,
  'Kentucky': 3.1217,
  'Louisiana': 3.0660,
  'Maine': 3.4950,
  'Maryland': 3.3656,
  'Massachusetts': 3.5064,
  'Michigan': 3.5475,
  'Minnesota': 3.1181,
  'Mississippi': 3.1640,
  'Missouri': 3.0058,
  'Montana': 3.3146,
  'Nebraska': 3.1517,
  'Nevada': 4.3800,
  'New Hampshire': 3.4857,
  'New Jersey': 3.5287,
  'New Mexico': 3.2644,
  'New York': 3.7408,
  'North Carolina': 3.2114,
  'North Dakota': 3.1311,
  'Ohio': 2.8867,
  'Oklahoma': 2.9085,
  'Oregon': 3.8873,
  'Pennsylvania': 3.7640,
  'Rhode Island': 3.4106,
  'South Carolina': 3.1652,
  'South Dakota': 3.0540,
  'Tennessee': 3.1016,
  'Texas': 2.9707,
  'Utah': 3.3219,
  'Vermont': 3.6679,
  'Virginia': 3.3819,
  'Washington': 4.2419,
  'West Virginia': 3.4103,
  'Wisconsin': 3.0760,
  'Wyoming': 3.3940
};
var AWC_US = 3.434;

// The pure math. ES5, because its source is copied into the page script (see render), so the function tested in
// node is the one that runs in the browser. Returns null when an input is missing or out of range. A negative
// result means the AWD version uses less fuel. premium may be 0.
function awcCalc(price, fwd, awd, miles, years, premium) {
  function ok(v, lo, hi) { return typeof v === 'number' && isFinite(v) && v > lo && v <= hi; }
  if (!ok(price, 0, 20) || !ok(fwd, 0, 200) || !ok(awd, 0, 200) || !ok(miles, 0, 200000) || !ok(years, 0, 50)) return null;
  if (typeof premium !== 'number' || !isFinite(premium) || premium < 0 || premium > 100000) return null;
  var gal = miles / awd - miles / fwd, usd = gal * price;
  return {
    price: price,
    gallons: gal,
    usd: usd,
    usdYears: usd * years,
    gallonsYears: gal * years,
    co2Lb: gal * 8887 / 453.59237,
    total: usd * years + premium,
    lossPct: (1 - awd / fwd) * 100
  };
}

function awcNum(v, d) { return typeof v === 'number' && isFinite(v) && v > 0 ? v : d; }
function awcEsc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function awcStr(v) { return typeof v === 'string' && v.trim() ? v.trim() : ''; }

module.exports = {
  title: 'AWD vs FWD cost calculator',
  _calc: awcCalc,
  _prices: AWC_PRICES,
  render(h, opts) {
    const o = opts || {};
    const title = awcEsc(awcStr(o.title) || 'AWD vs FWD cost calculator');
    const models = (Array.isArray(o.models) ? o.models : []).filter(m => m && awcStr(m.name) && awcNum(m.fwdMpg, 0) && awcNum(m.awdMpg, 0));
    let sel = o.model === '' ? -1 : models.findIndex(m => m.name === o.model);
    if (sel < 0 && o.model !== '' && models.length) sel = 0;
    const fwd = sel >= 0 ? models[sel].fwdMpg : awcNum(o.fwdMpg, 30);
    const awd = sel >= 0 ? models[sel].awdMpg : awcNum(o.awdMpg, 28);
    const miles = awcNum(o.miles, 15000);
    const years = awcNum(o.years, 5);
    const premium = awcNum(o.premium, '');
    const state = AWC_PRICES[o.state] ? o.state : 'US';
    const names = Object.keys(AWC_PRICES);
    let lo = names[0], hi = names[0];
    for (const n of names) { if (AWC_PRICES[n] < AWC_PRICES[lo]) lo = n; if (AWC_PRICES[n] > AWC_PRICES[hi]) hi = n; }
    const states = [{ value: 'US', label: 'US average ($' + AWC_US.toFixed(3) + ')', selected: state === 'US' }]
      .concat(names.map(n => ({ value: n, label: n + ' ($' + AWC_PRICES[n].toFixed(3) + ')', selected: n === state })));
    const cars = models.map((m, i) => ({
      value: String(i),
      label: awcEsc((m.year ? m.year + ' ' : '') + m.name + ' (' + m.fwdMpg + ' / ' + m.awdMpg + ' MPG)'),
      selected: i === sel,
    })).concat([{ value: 'own', label: 'Type my own MPG', selected: sel < 0 }]);
    const picker = models.length ? h.calcSelect('awc-model', 'Car (FWD / AWD rating)', cars) + '\n    ' : '';
    const inner = `
  <div class="calc-grid">
    ${picker}${h.calcField('awc-fwd', 'FWD version, combined', fwd, '0.1', 'MPG')}
    ${h.calcField('awc-awd', 'AWD version, combined', awd, '0.1', 'MPG')}
    ${h.calcSelect('awc-state', 'Your state (AAA regular price)', states)}
    ${h.calcField('awc-price', 'Or the price you pay (optional)', '', '0.01', '$/gal')}
    ${h.calcField('awc-miles', 'Miles you drive per year', miles, '500', 'mi/yr')}
    ${h.calcField('awc-years', 'Years you will keep it', years, '1', 'years')}
    ${h.calcField('awc-prem', 'Extra price of AWD (optional)', premium, '50', '$')}
  </div>
  <div class="calc-results" aria-live="polite">
    ${h.calcOut('awc-usd', 'extra fuel cost per year with AWD')}
    ${h.calcOut('awc-gal', 'extra gallons per year')}
    ${h.calcOut('awc-tot', 'extra fuel cost over the years you keep it')}
    ${h.calcOut('awc-all', 'extra fuel plus the extra price of AWD')}
    ${h.calcOut('awc-co2', 'extra tailpipe CO2 per year')}
    ${h.calcOut('awc-pct', 'MPG lost to AWD')}
  </div>
  <div class="calc-table-wrap">
    <table>
      <thead><tr><th>Gas price</th><th>Extra per year</th><th id="awc-t-h">Extra over the years</th></tr></thead>
      <tbody>
        <tr><td>Cheapest: ${awcEsc(lo)}, $${AWC_PRICES[lo].toFixed(3)}</td><td id="awc-t-lo-y">-</td><td id="awc-t-lo-t">-</td></tr>
        <tr><td>US average, $${AWC_US.toFixed(3)}</td><td id="awc-t-us-y">-</td><td id="awc-t-us-t">-</td></tr>
        <tr><td id="awc-t-me-l">Your price</td><td id="awc-t-me-y">-</td><td id="awc-t-me-t">-</td></tr>
        <tr><td>Priciest: ${awcEsc(hi)}, $${AWC_PRICES[hi].toFixed(3)}</td><td id="awc-t-hi-y">-</td><td id="awc-t-hi-t">-</td></tr>
      </tbody>
    </table>
  </div>`;
    const help = awcStr(o.help) ? awcEsc(awcStr(o.help))
      : (models.length ? 'Pick a car, or type the combined MPG of its front-wheel-drive and all-wheel-drive versions.' : 'Type the combined MPG of the front-wheel-drive and the all-wheel-drive version of the same car.')
        + ' Then choose your state, your yearly miles and how long you will keep the car. Add the price gap between the two window stickers to see the full cost of AWD.';
    const note = awcStr(o.note) ? awcEsc(awcStr(o.note))
      : 'Prices: state averages for regular gasoline (AAA, December 12, 2026); the US average is AAA\'s national average that day, $3.434 a gallon. '
        + 'If a car needs premium or diesel, type that price instead. '
        + (models.length ? 'MPG in the picker: EPA combined ratings. ' : 'The starting MPG figures are an example; enter the EPA combined ratings of the two versions. ')
        + 'Extra gallons = miles / AWD MPG - miles / FWD MPG. CO2: 8,887 grams per gallon of gasoline burned (EPA). '
        + 'This is an estimate: real-world MPG changes with speed, weather, load and tires, and insurance, tires and service are not counted.';
    const data = JSON.stringify(models.map(m => [m.fwdMpg, m.awdMpg])).replace(/</g, '\\u003c');
    return h.calcSection(title, help, inner, note) + `
<script>
(function(){
  var P=${JSON.stringify(AWC_PRICES)},US=${AWC_US},LO=${JSON.stringify(lo)},HI=${JSON.stringify(hi)},M=${data};
  ${awcCalc.toString()}
  function el(id){return document.getElementById(id);}
  function num(id){var s=el(id).value;if(s===''||s===null)return NaN;var n=parseFloat(s);return isFinite(n)?n:NaN;}
  function set(id,t){var e=el(id);if(e)e.textContent=t;}
  function grp(n,d){var s=Math.abs(n).toFixed(d),p=s.split('.'),i=p[0],out='';while(i.length>3){out=','+i.slice(-3)+out;i=i.slice(0,-3);}p[0]=i+out;return p.join('.');}
  function sign(n,s){return n<0&&/[1-9]/.test(s)?'-':'';}
  function money(n){var s=grp(n,0);return sign(n,s)+'$'+s;}
  function unit(n,d,u){var s=grp(n,d);return sign(n,s)+s+u;}
  function label(id,t){var e=el(id);if(!e||!e.parentNode)return;var l=e.parentNode.getElementsByTagName('span');if(l.length>1)l[1].textContent=t;}
  var outs=['awc-usd','awc-gal','awc-tot','awc-all','awc-co2','awc-pct'],rows=['lo','us','me','hi'];
  function row(k,r){set('awc-t-'+k+'-y',r?money(r.usd):'-');set('awc-t-'+k+'-t',r?money(r.usdYears):'-');}
  function run(){
    var st=el('awc-state').value,man=el('awc-price').value,price,lab;
    if(man!==''&&man!==null){price=num('awc-price');lab='Your price';}else{price=st==='US'?US:P[st];lab=st==='US'?'Yours: US average':'Yours: '+st;}
    var pe=el('awc-prem'),prem=pe.value===''?(pe.validity&&pe.validity.badInput?NaN:0):num('awc-prem');
    var f=num('awc-fwd'),a=num('awc-awd'),mi=num('awc-miles'),y=num('awc-years'),r=awcCalc(price,f,a,mi,y,prem),i;
    var yt=(y>0&&isFinite(y))?'over '+grp(y,y%1?1:0)+(y===1?' year':' years'):'over the years you keep it';
    label('awc-tot','extra fuel cost '+yt);
    label('awc-all','extra fuel plus the extra price of AWD, '+yt);
    set('awc-t-h',(y>0&&isFinite(y))?'Extra '+yt:'Extra over the years');
    if(!r){for(i=0;i<outs.length;i++)set(outs[i],'-');for(i=0;i<rows.length;i++)row(rows[i],null);set('awc-t-me-l','Your price');return;}
    set('awc-usd',money(r.usd));
    set('awc-gal',unit(r.gallons,1,' gal'));
    set('awc-tot',money(r.usdYears));
    set('awc-all',money(r.total));
    set('awc-co2',unit(r.co2Lb,0,' lb'));
    set('awc-pct',unit(r.lossPct,1,'%'));
    row('lo',awcCalc(P[LO],f,a,mi,y,prem));
    row('us',awcCalc(US,f,a,mi,y,prem));
    row('me',r);
    set('awc-t-me-l',lab+', $'+r.price.toFixed(3));
    row('hi',awcCalc(P[HI],f,a,mi,y,prem));
  }
  var car=el('awc-model');
  function pick(){var m=M[car.value];if(m){el('awc-fwd').value=m[0];el('awc-awd').value=m[1];}run();}
  function own(){var m=car&&M[car.value];if(m&&(num('awc-fwd')!==m[0]||num('awc-awd')!==m[1]))car.value='own';run();}
  function on(id,fn){var e=el(id);if(e){e.addEventListener('input',fn);e.addEventListener('change',fn);}}
  on('awc-model',pick);on('awc-fwd',own);on('awc-awd',own);
  var ids=['awc-state','awc-price','awc-miles','awc-years','awc-prem'];
  for(var k=0;k<ids.length;k++)on(ids[k],run);
  if(car)pick();else run();
})();
</script>`;
  },
};
