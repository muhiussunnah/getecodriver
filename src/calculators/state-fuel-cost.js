// Fuel cost by state calculator: the yearly fuel bill of your current car and of a more efficient car at
// your state's AAA average price for regular gasoline, plus yearly and multi-year savings, cost per mile and
// gallons saved. Used by /most-fuel-efficient-cars/. Contract: src/calculators/README.md. Ids use the sfc- prefix.
// calculatorOptions (all optional): {"newMpg": 55, "currentMpg": 25.5, "miles": 15000, "years": 5,
//   "state": "US" or a state name, "title": "...", "newMpgNote"/"currentMpgNote": source text for the note,
//   "currentName"/"newName": plain-text names for the two cars, lower case unless a proper noun (e.g. "your older
//   Sienna", "Sienna Hybrid"); they replace "current car"/"new car" in labels, results and the table header,
//   "help"/"note": plain text that replaces the whole help line / note}. Without these four options the output is
//   unchanged. Used with names by /toyota-sienna-mpg/.
// Prices: AAA state averages for regular gasoline, as of 12/12/26 (gasprices.aaa.com/state-gas-price-averages/).
// US average: AAA national average for regular that day, $3.4339, used as $3.434.

var SFC_PRICES = {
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
var SFC_US = 3.434;

// The pure math. ES5, because its source is copied into the page script (see render), so the function
// tested in node is the one that runs in the browser. Returns null when an input is missing or out of range.
function sfcCalc(price, curMpg, newMpg, miles, years) {
  function ok(v, lo, hi) { return typeof v === 'number' && isFinite(v) && v > lo && v <= hi; }
  if (!ok(price, 0, 20) || !ok(curMpg, 0, 200) || !ok(newMpg, 0, 200) || !ok(miles, 0, 200000) || !ok(years, 0, 50)) return null;
  var galCur = miles / curMpg, galNew = miles / newMpg;
  var costCur = galCur * price, costNew = galNew * price;
  return {
    price: price,
    galCur: galCur,
    galNew: galNew,
    costCur: costCur,
    costNew: costNew,
    savePerYear: costCur - costNew,
    saveTotal: (costCur - costNew) * years,
    cpmCur: price / curMpg,
    cpmNew: price / newMpg,
    galSaved: galCur - galNew
  };
}

function sfcNum(v, d) { return typeof v === 'number' && isFinite(v) && v > 0 ? v : d; }
function sfcEsc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function sfcStr(v) { return typeof v === 'string' && v.trim() ? v.trim() : ''; }
function sfcCap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

module.exports = {
  title: 'Fuel cost by state calculator',
  _calc: sfcCalc,
  _prices: SFC_PRICES,
  render(h, opts) {
    const o = opts || {};
    const title = sfcEsc(o.title || 'Fuel cost by state calculator');
    const newMpg = sfcNum(o.newMpg, 55);
    const curMpg = sfcNum(o.currentMpg, 25.5);
    const miles = sfcNum(o.miles, 15000);
    const years = sfcNum(o.years, 5);
    const state = SFC_PRICES[o.state] ? o.state : 'US';
    const curName = sfcStr(o.currentName), newName = sfcStr(o.newName);
    const curField = curName ? sfcEsc(sfcCap(curName)) + '\'s MPG' : 'Your current car\'s MPG';
    const newField = newName ? sfcEsc(sfcCap(newName)) + '\'s MPG' : 'New car\'s MPG';
    const curTag = curName ? sfcEsc(curName) : 'current car';
    const newTag = newName ? sfcEsc(newName) : 'new car';
    const curHead = curName ? sfcEsc(sfcCap(curName)) : 'Current car';
    const newHead = newName ? sfcEsc(sfcCap(newName)) : 'New car';
    const names = Object.keys(SFC_PRICES);
    let lo = names[0], hi = names[0];
    for (const n of names) { if (SFC_PRICES[n] < SFC_PRICES[lo]) lo = n; if (SFC_PRICES[n] > SFC_PRICES[hi]) hi = n; }
    const options = [{ value: 'US', label: 'US average ($' + SFC_US.toFixed(3) + ')', selected: state === 'US' }]
      .concat(names.map(n => ({ value: n, label: n + ' ($' + SFC_PRICES[n].toFixed(3) + ')', selected: n === state })));
    const inner = `
  <div class="calc-grid">
    ${h.calcSelect('sfc-state', 'Your state (AAA regular price)', options)}
    ${h.calcField('sfc-price', 'Or the price you pay (optional)', '', '0.01', '$/gal')}
    ${h.calcField('sfc-cur', curField, curMpg, '0.1', 'MPG')}
    ${h.calcField('sfc-new', newField, newMpg, '0.1', 'MPG')}
    ${h.calcField('sfc-miles', 'Miles you drive per year', miles, '500', 'mi/yr')}
    ${h.calcField('sfc-years', 'Years you will keep it', years, '1', 'years')}
  </div>
  <div class="calc-results" aria-live="polite">
    ${h.calcOut('sfc-cc', 'fuel cost per year, ' + curTag)}
    ${h.calcOut('sfc-cn', 'fuel cost per year, ' + newTag)}
    ${h.calcOut('sfc-sv', 'saved per year')}
    ${h.calcOut('sfc-st', 'saved over the years you keep it')}
    ${h.calcOut('sfc-pc', 'cost per mile, ' + curTag)}
    ${h.calcOut('sfc-pn', 'cost per mile, ' + newTag)}
    ${h.calcOut('sfc-gs', 'gallons saved per year')}
    ${h.calcOut('sfc-pu', 'gas price used, $/gal')}
  </div>
  <div class="calc-table-wrap">
    <table>
      <thead><tr><th>Gas price</th><th>${curHead} per year</th><th>${newHead} per year</th><th>Saved per year</th></tr></thead>
      <tbody>
        <tr><td>Cheapest: ${sfcEsc(lo)}, $${SFC_PRICES[lo].toFixed(3)}</td><td id="sfc-t-lo-c">-</td><td id="sfc-t-lo-n">-</td><td id="sfc-t-lo-s">-</td></tr>
        <tr><td>US average, $${SFC_US.toFixed(3)}</td><td id="sfc-t-us-c">-</td><td id="sfc-t-us-n">-</td><td id="sfc-t-us-s">-</td></tr>
        <tr><td id="sfc-t-me-l">Your price</td><td id="sfc-t-me-c">-</td><td id="sfc-t-me-n">-</td><td id="sfc-t-me-s">-</td></tr>
        <tr><td>Priciest: ${sfcEsc(hi)}, $${SFC_PRICES[hi].toFixed(3)}</td><td id="sfc-t-hi-c">-</td><td id="sfc-t-hi-n">-</td><td id="sfc-t-hi-s">-</td></tr>
      </tbody>
    </table>
  </div>`;
    const help = sfcStr(o.help) ? sfcEsc(sfcStr(o.help)) : 'Pick your state or type the price you pay. Enter your current car\'s EPA combined MPG (or the MPG you measure) and the MPG of the car you are thinking of buying. The tool shows each car\'s yearly fuel bill, what the better one saves, and what every mile costs.';
    const curSrc = o.currentMpgNote || (curMpg === 25.5
      ? 'the EPA\'s real-world average for model year 2024 new vehicles without battery-electric and plug-in hybrid models (27.2 MPG minus 1.7, EPA Automotive Trends Report; our arithmetic)'
      : 'an example; enter your car\'s rating');
    const newSrc = o.newMpgNote || (newMpg === 55
      ? 'the highest combined rating without a plug in EPA data as of November 2026 (2027 Toyota Prius, front-wheel drive)'
      : 'an example; enter the rating of the car you are considering');
    const milesSrc = miles === 15000 ? 'the distance fueleconomy.gov uses for its annual fuel cost' : 'an example; enter your own';
    const note = sfcStr(o.note) ? sfcEsc(sfcStr(o.note)) : 'Prices: state averages for regular gasoline (AAA, December 12, 2026); the US average is AAA\'s national average that day, $3.434 a gallon. Default current car, ' + curMpg + ' MPG: ' + sfcEsc(curSrc) + '. Default new car, ' + newMpg + ' MPG: ' + sfcEsc(newSrc) + '. ' + miles.toLocaleString('en-US') + ' miles a year: ' + milesSrc + '. If a car needs premium or diesel, type that price instead. Cost = miles / MPG x price. This is an estimate: real-world MPG changes with speed, weather, load and upkeep, and pump prices change daily.';
    return h.calcSection(title, help, inner, note) + `
<script>
(function(){
  var P=${JSON.stringify(SFC_PRICES)},US=${SFC_US},LO=${JSON.stringify(lo)},HI=${JSON.stringify(hi)};
  ${sfcCalc.toString()}
  function el(id){return document.getElementById(id);}
  function num(id){var s=el(id).value;if(s===''||s===null)return NaN;var n=parseFloat(s);return isFinite(n)?n:NaN;}
  function set(id,t){var e=el(id);if(e)e.textContent=t;}
  function grp(n,d){var s=Math.abs(n).toFixed(d),p=s.split('.'),i=p[0],out='';while(i.length>3){out=','+i.slice(-3)+out;i=i.slice(0,-3);}p[0]=i+out;return p.join('.');}
  function money(n){var s=grp(n,0);return (n<0&&s!=='0'?'-$':'$')+s;}
  function cpm(n){return '$'+n.toFixed(3);}
  var outs=['sfc-cc','sfc-cn','sfc-sv','sfc-st','sfc-pc','sfc-pn','sfc-gs','sfc-pu'];
  var rows=['lo','us','me','hi'];
  function row(k,r){set('sfc-t-'+k+'-c',r?money(r.costCur):'-');set('sfc-t-'+k+'-n',r?money(r.costNew):'-');set('sfc-t-'+k+'-s',r?money(r.savePerYear):'-');}
  function yearsLabel(y){var e=el('sfc-st');if(!e||!e.parentNode)return;var l=e.parentNode.getElementsByTagName('span');if(l.length>1)l[1].textContent=(y>0&&isFinite(y))?'saved over '+grp(y,y%1?1:0)+(y===1?' year':' years'):'saved over the years you keep it';}
  function run(){
    var st=el('sfc-state').value,man=el('sfc-price').value,price,label;
    if(man!==''&&man!==null){price=num('sfc-price');label='Your price';}else{price=st==='US'?US:P[st];label=st==='US'?'Yours: US average':'Yours: '+st;}
    var cur=num('sfc-cur'),nw=num('sfc-new'),mi=num('sfc-miles'),y=num('sfc-years');
    var r=sfcCalc(price,cur,nw,mi,y),i;
    yearsLabel(y);
    if(!r){for(i=0;i<outs.length;i++)set(outs[i],'-');for(i=0;i<rows.length;i++)row(rows[i],null);set('sfc-t-me-l','Your price');return;}
    set('sfc-cc',money(r.costCur));
    set('sfc-cn',money(r.costNew));
    set('sfc-sv',money(r.savePerYear));
    set('sfc-st',money(r.saveTotal));
    set('sfc-pc',cpm(r.cpmCur));
    set('sfc-pn',cpm(r.cpmNew));
    set('sfc-gs',(r.galSaved<0&&grp(r.galSaved,1)!=='0.0'?'-':'')+grp(r.galSaved,1)+' gal');
    set('sfc-pu','$'+r.price.toFixed(3));
    row('lo',sfcCalc(P[LO],cur,nw,mi,y));
    row('us',sfcCalc(US,cur,nw,mi,y));
    row('me',r);
    set('sfc-t-me-l',label+', $'+r.price.toFixed(3));
    row('hi',sfcCalc(P[HI],cur,nw,mi,y));
  }
  var ids=['sfc-state','sfc-price','sfc-cur','sfc-new','sfc-miles','sfc-years'];
  for(var k=0;k<ids.length;k++){el(ids[k]).addEventListener('input',run);el(ids[k]).addEventListener('change',run);}
  run();
})();
</script>`;
  },
};
