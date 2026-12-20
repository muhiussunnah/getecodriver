// Hybrid battery warranty checker: finds the maker's battery term for a brand (or model group) and model year,
// switches to the longer term in states that follow California's emission warranty rules, and reports whether the
// battery is still covered, the years and miles left, and which limit runs out first at the reader's yearly mileage.
// First used by /hybrid-battery-warranty/; shared with the hybrid battery life page. Contract: src/calculators/README.md.
// Element ids use the hw- prefix. Nothing page-specific is hard-coded: every term comes from "calculatorOptions".
// Options:
//   title     string, tool heading and TOC entry
//   terms     array of rows, each from the maker's warranty booklet or warranty page:
//             { make, models (optional; leave out for "all hybrids"), from, to (model years, inclusive),
//               years, miles (0 = no limit), caYears, caMiles (optional longer term in California-rule states),
//               caStates (optional list of state names for that row; default carbStates),
//               laterYears, laterMiles (optional term for second and later owners), label (optional source text) }
//   carbStates array of state names that follow California's emission warranty rules (the default list)
//   brand     default selection, "Make" or "Make|Models" (must match a row)
//   modelYear, soldYear, soldMonth (1-12), odometer, milesPerYear, state, owner ("first" or "later"): default inputs
//   help, note HTML strings; a page must pass its own note naming the sources of its terms
module.exports = {
  title: 'Hybrid battery warranty checker',
  render(h, opts) {
    const o = opts || {};
    const terms = Array.isArray(o.terms) ? o.terms.filter(r => r && r.make && isFinite(r.from) && isFinite(r.to)) : [];
    const carb = Array.isArray(o.carbStates) ? o.carbStates.map(String) : [];
    const num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);
    const title = o.title || 'Hybrid battery warranty checker';
    const help = o.help || 'Pick the brand, enter the model year, the month and year the car was first sold, the miles on the odometer and the state where it is registered. Leave the yearly miles blank to use your average so far.';
    const note = o.note || 'Terms come from each maker\'s warranty booklet or warranty page, as listed on this page. The tool counts time from the month the car was first sold and reads miles from your odometer, so check the exact in-service date in your own booklet or with a dealer.';
    // Selection groups: one per make + models pair, in the order they first appear in terms.
    const groups = [];
    terms.forEach(r => {
      const key = r.make + '|' + (r.models || '');
      if (!groups.some(g => g.key === key)) groups.push({ key, label: r.models ? r.make + ' ' + r.models : r.make + ' (all hybrids)' });
    });
    const want = String(o.brand || '');
    let sel = groups.findIndex(g => g.key === want || g.key === want + '|');
    if (sel < 0) sel = 0;
    const states = carb.slice();
    terms.forEach(r => (Array.isArray(r.caStates) ? r.caStates : []).forEach(s => { if (states.indexOf(String(s)) < 0) states.push(String(s)); }));
    states.sort();
    const state = String(o.state || '');
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const soldMonth = Math.min(12, Math.max(1, Math.round(num(o.soldMonth, 1))));
    const inner = `
  <div class="calc-grid">
    ${h.calcSelect('hw-make', 'Brand and models', groups.map((g, i) => ({ value: g.key, label: h.escAttr(g.label), selected: i === sel })))}
    ${h.calcField('hw-year', 'Model year', num(o.modelYear, 2020), '1', 'MY')}
    ${h.calcField('hw-sold', 'Year first sold', num(o.soldYear, 2020), '1', 'year')}
    ${h.calcSelect('hw-month', 'Month first sold', months.map((m, i) => ({ value: String(i + 1), label: m, selected: i + 1 === soldMonth })))}
    ${h.calcField('hw-odo', 'Odometer now', num(o.odometer, 50000), '1000', 'mi')}
    ${h.calcField('hw-pace', 'Miles you drive a year (blank = your average so far)', typeof o.milesPerYear === 'number' ? o.milesPerYear : '', '500', 'mi/yr')}
    ${h.calcSelect('hw-state', 'State where the car is registered', [{ value: '', label: 'A state not in this list', selected: state === '' }].concat(states.map(s => ({ value: s, label: h.escAttr(s), selected: s === state }))))}
    ${h.calcSelect('hw-owner', 'Owner', [{ value: 'first', label: 'First owner', selected: o.owner !== 'later' }, { value: 'later', label: 'Second or later owner', selected: o.owner === 'later' }])}
  </div>
  <div class="calc-results" aria-live="polite">
    ${h.calcOut('hw-term', 'battery term that applies (years / miles)')}
    ${h.calcOut('hw-status', 'hybrid battery covered today?')}
    ${h.calcOut('hw-yrs', 'time left on the term')}
    ${h.calcOut('hw-mi', 'miles left on the term')}
    ${h.calcOut('hw-first', 'limit that runs out first at your yearly miles')}
  </div>
  <p class="calc-help" id="hw-basis">-</p>`;
    const data = JSON.stringify({ terms, carb }).replace(/</g, '\\u003c');
    return h.calcSection(h.escAttr(title), help, inner, note)
      + `<script>
(function(){
  var D=${data};
  /* Pure warranty math: no DOM. i = {key, year, soldYear, soldMonth, odo, pace, state, later, now}; now is a decimal year.
     Returns null for bad input, {found:false} when no term row covers the model year, or the result. */
  function hwCalc(i,terms,carb){
    if(!(i.year>=1990&&i.year<=2100)||Math.floor(i.year)!==i.year)return null;
    if(!(i.soldYear>=i.year-1&&i.soldYear<=i.year+30)||Math.floor(i.soldYear)!==i.soldYear)return null;
    if(!(i.soldMonth>=1&&i.soldMonth<=12))return null;
    if(!(i.odo>=0&&i.odo<=1000000))return null;
    if(i.pace!==null&&!(i.pace>0&&i.pace<=200000))return null;
    var start=i.soldYear+(i.soldMonth-1)/12,age=i.now-start;
    if(!(age>=0))return null;
    var p=String(i.key).split('|'),mk=p[0],md=p[1]||'',row=null,k,r;
    for(k=0;k<terms.length;k++){r=terms[k];
      if(r.make===mk&&(r.models||'')===md&&i.year>=r.from&&i.year<=r.to){row=r;break;}}
    if(!row){for(k=0;k<terms.length;k++){r=terms[k];
      if(r.make===mk&&!r.models&&i.year>=r.from&&i.year<=r.to){row=r;break;}}}
    if(!row)return {found:false};
    var list=row.caStates||carb,inCa=false;
    for(k=0;k<list.length;k++){if(i.state!==''&&list[k]===i.state){inCa=true;}}
    var years=row.years,miles=row.miles,usedCa=false,usedLater=false;
    if(i.later&&typeof row.laterYears==='number'){years=row.laterYears;miles=row.laterMiles;usedLater=true;}
    if(inCa&&typeof row.caYears==='number'){years=row.caYears;miles=row.caMiles;usedCa=true;}
    var yLeft=years>0?years-age:Infinity,mLeft=miles>0?miles-i.odo:Infinity;
    var covered=yLeft>0&&mLeft>0;
    var pace=i.pace!==null?i.pace:(age>=0.25?i.odo/age:null);
    var tMiles=(mLeft===Infinity)?Infinity:(pace>0?Math.max(mLeft,0)/pace:null);
    var first=null,endAt=null;
    if(!covered){first=yLeft<=0?'time':'miles';}
    else if(yLeft===Infinity&&tMiles===Infinity){first='none';}
    else if(tMiles===null){first=yLeft===Infinity?null:'unknown';}
    else if(yLeft<=tMiles){first='time';endAt=i.now+yLeft;}
    else{first='miles';endAt=i.now+tMiles;}
    return {found:true,row:row,inCa:inCa,usedCa:usedCa,usedLater:usedLater,years:years,miles:miles,
      yLeft:yLeft,mLeft:mLeft,covered:covered,pace:pace,first:first,endAt:endAt,age:age};
  }
  /*end hwCalc*/
  var M=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  var ids=['hw-make','hw-year','hw-sold','hw-month','hw-odo','hw-pace','hw-state','hw-owner'];
  var outs=['hw-term','hw-status','hw-yrs','hw-mi','hw-first'];
  function el(id){return document.getElementById(id);}
  function num(id){var t=el(id).value;if(t===''||t===null)return NaN;var n=parseFloat(t);return isFinite(n)?n:NaN;}
  function set(id,t){el(id).textContent=t;}
  function commas(n){return String(Math.round(n)).replace(/\\B(?=(\\d{3})+(?!\\d))/g,',');}
  function term(y,m){
    if(y<=0&&m<=0)return 'no time or mile limit';
    return (y>0?y+' yr':'no time limit')+' / '+(m>0?commas(m)+' mi':'no mile limit');
  }
  function span(y){
    if(y===Infinity)return 'no time limit';
    if(y<=0)return '0 (ended)';
    var mo=Math.floor(y*12+1e-9),a=Math.floor(mo/12),b=mo%12;
    return (a>0?a+' yr ':'')+b+' mo';
  }
  function when(t){var y=Math.floor(t+1e-9),m=Math.floor((t-y)*12+1e-9);if(m>11)m=11;return M[m]+' '+y;}
  function run(){
    var d=new Date(),now=d.getFullYear()+(d.getMonth()+(d.getDate()-1)/31)/12;
    var pace=el('hw-pace').value===''?null:num('hw-pace');
    var r=hwCalc({key:el('hw-make').value,year:num('hw-year'),soldYear:num('hw-sold'),soldMonth:num('hw-month'),
      odo:num('hw-odo'),pace:(pace!==pace)?-1:pace,state:el('hw-state').value,later:el('hw-owner').value==='later',now:now},D.terms,D.carb);
    var k;
    if(!r||!r.found){for(k=0;k<outs.length;k++){set(outs[k],'-');}
      set('hw-basis',r&&!r.found?'No sourced battery term for this brand and model year on this page. Check the warranty booklet for your car.':'-');return;}
    set('hw-term',term(r.years,r.miles));
    set('hw-status',r.covered?'Yes':(r.first==='time'?'No, time limit passed':'No, mile limit passed'));
    set('hw-yrs',span(r.yLeft));
    set('hw-mi',r.mLeft===Infinity?'no mile limit':(r.mLeft>0?commas(r.mLeft)+' mi':'0 (ended)'));
    var f='-';
    if(r.first==='time')f=r.covered?'Time, about '+when(r.endAt):'Time (passed)';
    else if(r.first==='miles')f=r.covered?'Miles, about '+when(r.endAt):'Miles (passed)';
    else if(r.first==='none')f='Neither: no limit';
    else if(r.first==='unknown')f='Enter your yearly miles';
    set('hw-first',f);
    var w=r.row,base=term(w.years,w.miles),ca=typeof w.caYears==='number'?term(w.caYears,w.caMiles):null;
    var s='Term row: '+w.make+(w.models?' '+w.models:' (all hybrids)')+(w.to!==w.from?', model years '+w.from+'-'+w.to:', model year '+w.from)+'. Standard term '+base+'. ';
    s+=ca?'In this row\\'s California-rule states: '+ca+'. ':'No longer term for California-rule states in the source. ';
    if(typeof w.laterYears==='number')s+='Second and later owners: '+term(w.laterYears,w.laterMiles)+'. ';
    if(r.pace!==null&&r.pace>0)s+='Yearly miles used: '+commas(r.pace)+'. ';
    if(w.label)s+=w.label;
    set('hw-basis',s);
  }
  for(var i=0;i<ids.length;i++){el(ids[i]).addEventListener('input',run);el(ids[i]).addEventListener('change',run);}
  run();
})();
</script>`;
  },
};
