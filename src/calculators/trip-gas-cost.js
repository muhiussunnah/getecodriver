// Trip gas cost calculator with real-world MPG adjustments (speed, roof or hitch load, A/C or cold, cargo weight).
// Used by /gas-cost-calculator/. Contract: src/calculators/README.md. Element ids use the gc- prefix.
// Every effect below is a published average; the article and the note name the sources.
module.exports = {
  title: 'Gas cost calculator',
  render(h, opts) {
    const o = opts || {};
    const title = o.title || 'Gas cost calculator';
    const inner = `
  <div class="calc-grid">
    ${h.calcField('gc-miles', 'Trip distance', 250, '1', 'mi')}
    ${h.calcSelect('gc-trip', 'Trip type', [
      { value: '1', label: 'One way' },
      { value: '2', label: 'Round trip (distance x 2)', selected: true },
    ])}
    ${h.calcField('gc-mpg', 'Your car\'s EPA MPG', 30, '0.1', 'MPG')}
    ${h.calcField('gc-price', 'Gas price', '3.10', '0.01', '$/gal')}
    ${h.calcField('gc-people', 'People splitting the cost', 2, '1', 'people')}
    ${h.calcSelect('gc-speed', 'Highway cruising speed', [
      { value: '55', label: '55 mph or less' },
      { value: '60', label: '60 mph' },
      { value: '65', label: '65 mph' },
      { value: '70', label: '70 mph', selected: true },
      { value: '75', label: '75 mph' },
      { value: '80', label: '80 mph' },
    ])}
    ${h.calcSelect('gc-load', 'Roof or hitch load', [
      { value: 'none', label: 'None', selected: true },
      { value: 'rack', label: 'Empty roof rack (crossbars)' },
      { value: 'rackbikes', label: 'Roof rack with 2 bikes' },
      { value: 'box', label: 'Rooftop cargo box' },
      { value: 'hitch', label: 'Hitch cargo carrier' },
      { value: 'hitchbikes', label: 'Hitch rack with 2 bikes' },
    ])}
    ${h.calcSelect('gc-weather', 'Weather and A/C', [
      { value: 'mild', label: 'Mild, A/C off', selected: true },
      { value: 'hot', label: 'Hot day, A/C on' },
      { value: 'cold', label: 'Cold, about 20°F' },
    ])}
    ${h.calcField('gc-lb', 'Extra cargo weight', 0, '10', 'lb')}
  </div>
  <div class="calc-results" aria-live="polite">
    ${h.calcOut('gc-adj', 'real-world MPG (estimate)')}
    ${h.calcOut('gc-gal', 'gallons needed')}
    ${h.calcOut('gc-cost', 'total fuel cost')}
    ${h.calcOut('gc-pp', 'cost per person')}
    ${h.calcOut('gc-cpm', 'fuel cost per mile')}
    ${h.calcOut('gc-extra', 'extra vs 55 mph with no load')}
  </div>
  <div class="calc-table-wrap">
    <table>
      <thead><tr><th>What changes the cost</th><th>Effect on MPG</th><th>Trip fuel cost</th></tr></thead>
      <tbody>
        <tr><td>Baseline: EPA MPG, 55 mph or less, no load</td><td id="gc-b-base-e">-</td><td id="gc-b-base-c">-</td></tr>
        <tr><td>Speed alone</td><td id="gc-b-spd-e">-</td><td id="gc-b-spd-c">-</td></tr>
        <tr><td>Roof or hitch load alone</td><td id="gc-b-load-e">-</td><td id="gc-b-load-c">-</td></tr>
        <tr><td>Weather and A/C alone</td><td id="gc-b-wx-e">-</td><td id="gc-b-wx-c">-</td></tr>
        <tr><td>Cargo weight alone</td><td id="gc-b-lb-e">-</td><td id="gc-b-lb-c">-</td></tr>
        <tr><td><b>All together (the effects multiply)</b></td><td id="gc-b-all-e">-</td><td id="gc-b-all-c">-</td></tr>
      </tbody>
    </table>
  </div>`;
    const help = 'Enter the distance, your car\'s EPA MPG from fueleconomy.gov (highway MPG for a highway trip, combined for a mixed one) and the gas price, then set how you will drive. If you enter MPG you measured yourself at your usual speed, set the speed to 55 mph or less so speed is not counted twice. Pick a speed that is legal and safe where you drive.';
    const note = 'Estimate, not a measurement. Defaults: $3.10 a gallon is the 2025 US average for regular gasoline (EIA); 30 MPG is an example, so enter your car\'s rating. The effects are published averages, combined by multiplying, and your car will differ. Speed: ORNL says fuel economy drops about 7% for every 5 mph over 50 mph; the calculator applies it from 55 mph as a compounding step (MPG x 0.93 per 5 mph). Empty roof rack 6.5% and roof rack with 2 bikes 23.5% (midpoints of Consumer Reports\' 2% to 11% and 19% to 28% at 65 mph). Rooftop cargo box 11.5% at 60 mph or less and 17.5% at 65 mph and up (midpoints of fueleconomy.gov\'s 6% to 17% highway and 10% to 25% at 65 to 75 mph). Hitch cargo carrier 3% (midpoint of fueleconomy.gov\'s 1% to 5% highway). Hitch rack with 2 bikes 18.5% (midpoint of Consumer Reports\' 12% to 25%). Hot day with A/C at maximum: 11.5% more fuel (midpoint of ORNL\'s 9% to 14% at 70 mph). Cold, about 20°F: 15% lower MPG (fueleconomy.gov, city driving). Cargo: about 1% per 100 lb (fueleconomy.gov, for a 3,200 lb car). EPA ratings since 2008 already include some high-speed, A/C and cold driving, so the combined estimate may overstate the loss. Stay within your vehicle\'s load and hitch ratings.';
    return h.calcSection(h.escAttr(title), help, inner, note)
      + `<script>
(function(){
  /* Pure trip math: no DOM. Returns null when the core inputs are bad. */
  function gcCalc(o){
    var LOAD={none:0,rack:0.065,rackbikes:0.235,box:-1,hitch:0.03,hitchbikes:0.185};
    var WX={mild:1,hot:1/1.115,cold:0.85};
    var miles=o.miles*o.trip,s=o.speed;
    if(!(o.miles>0)||!(o.trip===1||o.trip===2)||!(o.mpg>0)||!(o.price>0))return null;
    if(!(s>=55&&s<=80&&s%5===0))return null;
    if(!LOAD.hasOwnProperty(o.load)||!WX.hasOwnProperty(o.weather))return null;
    if(!(o.lb>=0&&o.lb<=2000))return null;
    var loss=o.load==='box'?(s<=60?0.115:0.175):LOAD[o.load];
    var f={spd:Math.pow(0.93,(s-55)/5),load:1-loss,wx:WX[o.weather],lb:1-0.0001*o.lb};
    var all=f.spd*f.load*f.wx*f.lb;
    var adj=o.mpg*all,gal=miles/adj,cost=gal*o.price,base=miles/o.mpg*o.price;
    var ppl=(o.people>=1&&Math.floor(o.people)===o.people)?cost/o.people:null;
    var parts={},k;
    for(k in f){if(f.hasOwnProperty(k)){parts[k]={pct:(f[k]-1)*100,extra:base/f[k]-base};}}
    return {miles:miles,mpg:adj,gallons:gal,cost:cost,perPerson:ppl,perMile:cost/miles,
      base:base,extra:cost-base,extraPct:(cost/base-1)*100,allPct:(all-1)*100,parts:parts};
  }
  /*end gcCalc*/
  var ids=['gc-miles','gc-trip','gc-mpg','gc-price','gc-people','gc-speed','gc-load','gc-weather','gc-lb'];
  var outs=['gc-adj','gc-gal','gc-cost','gc-pp','gc-cpm','gc-extra','gc-b-base-e','gc-b-base-c','gc-b-spd-e','gc-b-spd-c','gc-b-load-e','gc-b-load-c','gc-b-wx-e','gc-b-wx-c','gc-b-lb-e','gc-b-lb-c','gc-b-all-e','gc-b-all-c'];
  function el(id){return document.getElementById(id);}
  function num(id){var t=el(id).value;if(t===''||t===null)return NaN;var n=parseFloat(t);return isFinite(n)?n:NaN;}
  function set(id,t){el(id).textContent=t;}
  function commas(s){return s.replace(/\\B(?=(\\d{3})+(?!\\d))/g,',');}
  function money(n){return '$'+(n>=1000?commas(n.toFixed(0)):n.toFixed(2));}
  function pct(n){var r=Math.round(n*10)/10;return r===0?'0%':(r>0?'+':'\\u2212')+Math.abs(r).toFixed(1)+'%';}
  function run(){
    var lb=el('gc-lb').value===''?0:num('gc-lb');
    var r=gcCalc({miles:num('gc-miles'),trip:parseInt(el('gc-trip').value,10),mpg:num('gc-mpg'),price:num('gc-price'),
      people:num('gc-people'),speed:parseInt(el('gc-speed').value,10),load:el('gc-load').value,weather:el('gc-weather').value,lb:lb});
    if(!r){for(var i=0;i<outs.length;i++){set(outs[i],'-');}return;}
    set('gc-adj',r.mpg.toFixed(1));
    set('gc-gal',r.gallons.toFixed(1));
    set('gc-cost',money(r.cost));
    set('gc-pp',r.perPerson===null?'-':money(r.perPerson));
    set('gc-cpm','$'+r.perMile.toFixed(3));
    set('gc-extra',r.extra<0.005?'$0.00':'+'+money(r.extra)+' ('+pct(r.extraPct)+')');
    set('gc-b-base-e',num('gc-mpg').toFixed(1)+' MPG');
    set('gc-b-base-c',money(r.base));
    var rows=[['spd','spd'],['load','load'],['wx','wx'],['lb','lb']];
    for(var j=0;j<rows.length;j++){
      var p=r.parts[rows[j][1]];
      set('gc-b-'+rows[j][0]+'-e',pct(p.pct));
      set('gc-b-'+rows[j][0]+'-c',p.extra<0.005?'+$0.00':'+'+money(p.extra));
    }
    set('gc-b-all-e',r.mpg.toFixed(1)+' MPG ('+pct(r.allPct)+')');
    set('gc-b-all-c',money(r.cost));
  }
  for(var i=0;i<ids.length;i++){el(ids[i]).addEventListener('input',run);el(ids[i]).addEventListener('change',run);}
  run();
})();
</script>`;
  },
};
