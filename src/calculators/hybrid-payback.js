// Hybrid vs gas payback calculator: fuel cost per year for each version, yearly savings, payback time,
// net savings over the years you keep the car, gallons saved, the break-even gas price and a year-by-year table.
// First used by /rav4-hybrid-mpg/. Contract: src/calculators/README.md. Element ids use the hp- prefix.
// Reusable: every default comes from the article's "calculatorOptions":
//   premium ($), gasMpg, hybridMpg, miles (per year), price ($/gal), years, title,
//   gasName, hybridName (labels), help and note (HTML). A page that changes the defaults must pass its own
//   "note" naming the sources of its numbers; the fallback note below describes the RAV4 defaults.
module.exports = {
  title: 'Hybrid vs gas payback calculator',
  render(h, opts) {
    const o = opts || {};
    const pick = (v, d) => (typeof v === 'number' && isFinite(v) && v >= 0 ? v : d);
    const premium = pick(o.premium, 3050);
    const gasMpg = pick(o.gasMpg, 30);
    const hybridMpg = pick(o.hybridMpg, 39);
    const miles = pick(o.miles, 15000);
    const price = pick(o.price, 3.434);
    const years = pick(o.years, 8);
    const title = o.title || 'Hybrid vs gas payback calculator';
    const gasName = o.gasName || 'gas version';
    const hybName = o.hybridName || 'hybrid';
    const help = o.help || `Enter the price gap between the ${gasName} and the ${hybName} from your own quotes, the EPA combined MPG of each from fueleconomy.gov, the miles you drive a year and your local price for regular gas. If you track your real MPG, enter it for both cars so the comparison stays fair.`;
    const note = o.note || 'Estimate, not a quote. Defaults: $3,050 is the gap between Toyota\'s MSRPs for the 2025 RAV4 Hybrid LE ($31,900, AWD standard) and the 2025 RAV4 LE FWD ($28,850), both excluding the dealer processing and handling fee, so enter your own quote. 30 MPG and 39 MPG are the EPA combined ratings of the 2025 RAV4 LE FWD and the 2025 RAV4 Hybrid AWD (EPA data as of November 2026). 15,000 miles a year is the basis of fueleconomy.gov\'s annual fuel cost. $3.434 is the AAA national average for regular on December 12, 2026. The tool keeps the label MPG and today\'s gas price for every year and counts fuel only, not financing, insurance, maintenance or resale value.';
    const inner = `
  <div class="calc-grid">
    ${h.calcField('hp-premium', 'Hybrid price premium', premium, '50', '$')}
    ${h.calcField('hp-gasmpg', h.escAttr(gasName.charAt(0).toUpperCase() + gasName.slice(1)) + ' MPG (EPA combined)', gasMpg, '0.1', 'MPG')}
    ${h.calcField('hp-hybmpg', h.escAttr(hybName.charAt(0).toUpperCase() + hybName.slice(1)) + ' MPG (EPA combined)', hybridMpg, '0.1', 'MPG')}
    ${h.calcField('hp-miles', 'Miles per year', miles, '500', 'mi/yr')}
    ${h.calcField('hp-price', 'Gas price', price, '0.01', '$/gal')}
    ${h.calcField('hp-years', 'Years you will keep the car', years, '1', 'years')}
  </div>
  <div class="calc-results" aria-live="polite">
    ${h.calcOut('hp-gascost', 'fuel cost per year, ' + h.escAttr(gasName))}
    ${h.calcOut('hp-hybcost', 'fuel cost per year, ' + h.escAttr(hybName))}
    ${h.calcOut('hp-save', 'fuel savings per year')}
    ${h.calcOut('hp-payback', 'payback time for the premium')}
    ${h.calcOut('hp-net', 'net savings over the years you keep it')}
    ${h.calcOut('hp-gal', 'gallons saved over the years you keep it')}
    ${h.calcOut('hp-breakeven', 'gas price needed to pay back in that time')}
  </div>
  <div class="calc-table-wrap">
    <table>
      <thead><tr><th>Year</th><th>Fuel savings to date</th><th>Ahead or behind after the premium</th></tr></thead>
      <tbody id="hp-rows"><tr><td>-</td><td>-</td><td>-</td></tr></tbody>
    </table>
  </div>`;
    return h.calcSection(h.escAttr(title), help, inner, note)
      + `<script>
(function(){
  /* Pure payback math: no DOM. Returns null when an input is missing or out of range. */
  function hpCalc(i){
    if(!(i.premium>=0&&i.premium<=200000))return null;
    if(!(i.gasMpg>0&&i.gasMpg<=200)||!(i.hybMpg>0&&i.hybMpg<=200))return null;
    if(!(i.miles>0&&i.miles<=200000)||!(i.price>0&&i.price<=50))return null;
    if(!(i.years>=1&&i.years<=30))return null;
    var gasGal=i.miles/i.gasMpg,hybGal=i.miles/i.hybMpg;
    var gasCost=gasGal*i.price,hybCost=hybGal*i.price;
    var galYr=gasGal-hybGal,save=gasCost-hybCost;
    var payback=i.premium===0?0:(save>0?i.premium/save:null);
    var breakeven=galYr>0?i.premium/(galYr*i.years):null;
    var rows=[],n=Math.floor(i.years),y;
    for(y=1;y<=n;y++){rows.push({year:y,saved:save*y,net:save*y-i.premium});}
    return {gasCost:gasCost,hybCost:hybCost,save:save,galYr:galYr,galTotal:galYr*i.years,
      payback:payback,net:save*i.years-i.premium,breakeven:breakeven,rows:rows};
  }
  /*end hpCalc*/
  var ids=['hp-premium','hp-gasmpg','hp-hybmpg','hp-miles','hp-price','hp-years'];
  var outs=['hp-gascost','hp-hybcost','hp-save','hp-payback','hp-net','hp-gal','hp-breakeven'];
  function el(id){return document.getElementById(id);}
  function num(id){var t=el(id).value;if(t===''||t===null)return NaN;var n=parseFloat(t);return isFinite(n)?n:NaN;}
  function set(id,t){el(id).textContent=t;}
  function commas(s){return s.replace(/\\B(?=(\\d{3})+(?!\\d))/g,',');}
  function money(n){var a=Math.abs(n),s=commas(a.toFixed(0));return (n<-0.5?'\\u2212$':'$')+s;}
  function signed(n){return n>=0.5?'+'+money(n):money(n);}
  function span(yrs){
    if(yrs===null)return 'never';
    var m=Math.round(yrs*12);
    if(m>600)return 'over 50 years';
    var y=Math.floor(m/12),r=m%12;
    if(y===0)return r+' mo';
    return y+' yr '+r+' mo';
  }
  function clearRows(){var tb=el('hp-rows');while(tb.firstChild){tb.removeChild(tb.firstChild);}return tb;}
  function addRow(tb,cells){
    var tr=document.createElement('tr');
    for(var k=0;k<cells.length;k++){var td=document.createElement('td');td.textContent=cells[k];tr.appendChild(td);}
    tb.appendChild(tr);
  }
  function run(){
    var r=hpCalc({premium:num('hp-premium'),gasMpg:num('hp-gasmpg'),hybMpg:num('hp-hybmpg'),
      miles:num('hp-miles'),price:num('hp-price'),years:num('hp-years')});
    var tb=clearRows();
    if(!r){for(var i=0;i<outs.length;i++){set(outs[i],'-');}addRow(tb,['-','-','-']);return;}
    set('hp-gascost',money(r.gasCost));
    set('hp-hybcost',money(r.hybCost));
    set('hp-save',signed(r.save));
    set('hp-payback',span(r.payback));
    set('hp-net',signed(r.net));
    set('hp-gal',r.galTotal>=0?commas(r.galTotal.toFixed(0))+' gal':'\\u2212'+commas((-r.galTotal).toFixed(0))+' gal');
    set('hp-breakeven',r.breakeven===null?'never':'$'+r.breakeven.toFixed(2)+'/gal');
    for(var j=0;j<r.rows.length;j++){
      var w=r.rows[j];
      addRow(tb,[String(w.year),signed(w.saved),w.net>=-0.5?'ahead '+money(w.net):'behind '+money(-w.net)]);
    }
  }
  for(var i=0;i<ids.length;i++){el(ids[i]).addEventListener('input',run);el(ids[i]).addEventListener('change',run);}
  run();
})();
</script>`;
  },
};
