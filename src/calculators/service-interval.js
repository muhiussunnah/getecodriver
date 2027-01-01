// Service interval calculator: finds when a maintenance item is next due, by miles and by date, from the interval in
// the car's own US owner's manual or official US schedule. With one item in the data it is an oil change (or tire
// rotation, or filter) calculator. With several items it can also list everything that is due now and next.
// First used by /oil-change-interval/; shared with the maintenance schedule pages. Contract: src/calculators/README.md.
// Element ids use the si- prefix. Nothing page-specific is hard-coded: every interval comes from "calculatorOptions".
// Options:
//   title     string, tool heading and TOC entry
//   help      HTML string under the heading
//   note      HTML string under the results; a page must pass its own note naming the sources of its rows
//   items     array of rows, one per car + item, each from the maker's own document:
//             { make, model (add the engine when intervals differ, e.g. "Elantra 1.6T"), years (string),
//               item      key: engine-oil, tire-rotation, cabin-air-filter, engine-air-filter, brake-fluid, engine-coolant,
//                         transmission-fluid, spark-plugs, hsg-belt, inverter-coolant, 12v-battery, or any key in itemNames
//               normalMiles, normalMonths   repeat interval in normal use; leave out when the source gives no such limit
//               firstMiles, firstMonths     only when the first change comes at a different point (coolant, for example)
//               severeMiles, severeMonths   interval in severe use; leave both out when the source gives no number
//               severeWhen  array of short condition texts, or a key of conditionSets
//               severeAfterMiles  odometer reading from which the manual itself switches to the severe schedule; the tool says so
//               kind      "fixed" (default), "max" (a monitor may call it earlier, this is the most allowed) or
//                         "monitor" (the car decides, no mileage number)
//               noService true when the source lists no scheduled change in normal use
//               note, source   short strings shown under the result }
//   conditionSets  object { key: [condition texts] }, so rows of one maker can share a list
//   itemNames      object { item key: label }, added to the built-in labels
//   make, model, item, driving ("normal" or "severe")   default selection; item "all" opens the list of every item
//   lastMiles, monthsAgo, odometer, milesPerMonth        default inputs; monthsAgo sets the default service date
//   carAgeMonths   default age of the car for the list view (default 36)
module.exports = {
  title: 'Service interval calculator',
  render(h, opts) {
    const o = opts || {};
    const keys = ['make', 'model', 'years', 'item', 'normalMiles', 'normalMonths', 'firstMiles', 'firstMonths', 'severeMiles',
      'severeMonths', 'severeWhen', 'severeAfterMiles', 'kind', 'noService', 'note', 'source'];
    const rows = (Array.isArray(o.items) ? o.items : []).filter(r => r && r.make && r.model && r.item).map(r => {
      const c = {};
      keys.forEach(k => { if (r[k] !== undefined && r[k] !== null && r[k] !== '') c[k] = r[k]; });
      return c;
    });
    const names = Object.assign({
      'engine-oil': 'Engine oil and filter', 'tire-rotation': 'Tire rotation', 'cabin-air-filter': 'Cabin air filter',
      'engine-air-filter': 'Engine air filter', 'brake-fluid': 'Brake fluid', 'engine-coolant': 'Engine coolant',
      'transmission-fluid': 'Transmission fluid', 'spark-plugs': 'Spark plugs', 'hsg-belt': 'Hybrid starter-generator belt',
      'inverter-coolant': 'Inverter coolant', '12v-battery': '12V battery check',
    }, o.itemNames || {});
    const num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);
    const uniq = a => a.filter((x, i) => a.indexOf(x) === i);
    const makes = uniq(rows.map(r => r.make));
    const make = makes.indexOf(o.make) >= 0 ? o.make : (makes[0] || '');
    const carOf = r => r.model + (r.years ? ' (' + r.years + ')' : '');
    const cars = uniq(rows.filter(r => r.make === make).map(carOf));
    const wantCar = cars.find(c => c === o.model || c.indexOf(o.model + ' (') === 0);
    const car = wantCar || cars[0] || '';
    const itemKeys = uniq(rows.map(r => r.item));
    const many = itemKeys.length > 1;
    const own = uniq(rows.filter(r => r.make === make && carOf(r) === car).map(r => r.item));
    const item = many ? (own.indexOf(o.item) >= 0 ? o.item : 'all') : (itemKeys[0] || '');
    const title = o.title || 'Service interval calculator';
    const help = o.help || 'Pick your car and how you drive, then enter the miles and date of the last service, the odometer now and the miles you drive in a month.';
    const note = o.note || 'Intervals come from the owner\'s manuals and official schedules listed on this page. Your own manual and the car\'s service message come first.';
    const dateField = (id, label) => `<label class="calc-field" for="${id}"><span>${label}</span><span class="calc-input"><input id="${id}" type="date"></span></label>`;
    const inner = `
  <div class="calc-grid">
    ${h.calcSelect('si-make', 'Make', makes.map(m => ({ value: m, label: h.escAttr(m), selected: m === make })))}
    ${h.calcSelect('si-model', 'Model (manual year)', cars.map(c => ({ value: c, label: h.escAttr(c), selected: c === car })))}
    ${many ? h.calcSelect('si-item', 'Item', [{ value: 'all', label: 'All items (list)', selected: item === 'all' }].concat(own.map(k => ({ value: k, label: h.escAttr(names[k] || k), selected: k === item })))) : ''}
    ${h.calcSelect('si-drive', 'Driving type', [{ value: 'normal', label: 'Normal', selected: o.driving !== 'severe' }, { value: 'severe', label: 'Severe (see the list below)', selected: o.driving === 'severe' }])}
    ${h.calcField('si-last', 'Odometer at the last service', num(o.lastMiles, 40000), '100', 'mi')}
    ${dateField('si-date', 'Date of the last service')}
    ${h.calcField('si-odo', 'Odometer now', num(o.odometer, 43000), '100', 'mi')}
    ${h.calcField('si-pace', 'Miles you drive a month', num(o.milesPerMonth, 600), '50', 'mi/mo')}
    ${many ? `<div id="si-newbox">${dateField('si-new', 'Date the car was first used')}</div>` : ''}
  </div>
  <div class="calc-results" id="si-tiles" aria-live="polite">
    ${h.calcOut('si-int', 'interval in this manual')}
    ${h.calcOut('si-miles', 'next due by miles')}
    ${h.calcOut('si-due', 'next due by date')}
    ${h.calcOut('si-first', 'limit that comes first')}
    ${h.calcOut('si-left', 'miles left')}
  </div>
  ${many ? '<div class="calc-table-wrap" id="si-list" aria-live="polite"></div>' : ''}
  <p class="calc-help" id="si-basis">-</p>
  <div id="si-cond"></div>`;
    const data = JSON.stringify({
      rows, sets: o.conditionSets || {}, names, many, ago: num(o.monthsAgo, 5), age: num(o.carAgeMonths, 36), one: many ? '' : item,
    }).replace(/</g, '\\u003c');
    return h.calcSection(h.escAttr(title), help, inner, note)
      + `<script>
(function(){
  var D=${data};
  /* Pure schedule math: no DOM. Dates are UTC milliseconds.
     i = {severe, last, lastDay, odo, today, pace, plan, newDay}; pace is miles a month or null (then the average since the last service is used).
     plan=false: every row was last done at "last" miles on lastDay. plan=true: rows are taken as done on schedule from 0 miles
     and newDay up to the last service, at an even pace; a service up to 10% of the interval early counts as done at that visit.
     Returns null for bad input, or one result per row: {row, miles, months, usedSevere, dueMiles, dueDay, milesLeft, first, nextDay, overdue}. */
  function siCalc(i,rows){
    var DAY=86400000,MON=30.4375*DAY,out=[],k;
    if(!(i.last>=0&&i.odo>=i.last&&i.odo<=1000000))return null;
    if(!(i.lastDay<=i.today)||!(i.lastDay>0))return null;
    if(i.pace!==null&&!(i.pace>0&&i.pace<=20000))return null;
    if(i.plan&&!(i.newDay>0&&i.newDay<=i.lastDay))return null;
    function add(t,n){var d=new Date(t),q=d.getUTCDate(),e=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+n,1));
      var z=new Date(Date.UTC(e.getUTCFullYear(),e.getUTCMonth()+1,0)).getUTCDate();return e.getTime()+(Math.min(q,z)-1)*DAY;}
    var gone=(i.today-i.lastDay)/MON,pace=i.pace;
    if(pace===null)pace=gone>=1&&i.odo>i.last?(i.odo-i.last)/gone:null;
    for(k=0;k<rows.length;k++){
      var r=rows[k],sevHas=!!(r.severeMiles||r.severeMonths),sev=!!(i.severe&&sevHas);
      var mi=(sev?r.severeMiles:r.normalMiles)||0,mo=(sev?r.severeMonths:r.normalMonths)||0;
      var fm=sev?0:(r.firstMiles||0),fo=sev?0:(r.firstMonths||0),dm=null,dd=null;
      if(i.plan){
        var rate=i.last/(i.lastDay-i.newDay),m0=0,t0=i.newDay,a=fm||mi,b=fo||mo,g,c,x;
        for(g=0;g<2000&&(mi||mo)&&i.lastDay>i.newDay;g++){
          c=Math.min(mi&&rate>0?t0+a/rate:Infinity,mo?add(t0,b):Infinity);
          if(!(c<=i.lastDay+0.1*(c-t0)))break;
          x=mi&&rate>0&&c===t0+a/rate;
          if(c>i.lastDay){m0=i.last;t0=i.lastDay;}else{m0=x?m0+a:rate*(c-i.newDay);t0=c;}
          a=mi;b=mo;
        }
        if(mi)dm=Math.round((m0+a)/100)*100;
        if(mo)dd=add(t0,b);
      }else{
        if(mi)dm=i.last+((i.last===0&&fm)||mi);
        if(mo)dd=add(i.lastDay,(i.last===0&&fo)||mo);
      }
      var left=dm===null?null:dm-i.odo,hit=null,first=null,next=null;
      if(left!==null)hit=left<=0?i.today:(pace?i.today+left/pace*MON:null);
      var late=(left!==null&&left<=0)||(dd!==null&&dd<=i.today);
      if(dm!==null&&dd!==null){
        if(left<=0&&dd>i.today)first='miles';
        else if(dd<=i.today&&left>0)first='time';
        else if(left<=0&&dd<=i.today)first='both';
        else if(hit!==null)first=hit<dd?'miles':'time';
        next=first==='miles'?hit:dd;
      }else if(dm!==null){first='miles';next=hit;}
      else if(dd!==null){first='time';next=dd;}
      out.push({row:r,miles:mi,months:mo,usedSevere:sev,severeKnown:sevHas,dueMiles:dm,dueDay:dd,milesLeft:left,first:first,nextDay:next,overdue:late,pace:pace});
    }
    return out;
  }
  /*end siCalc*/
  var M=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  function el(id){return document.getElementById(id);}
  function num(id){var t=el(id).value;if(t===''||t===null)return NaN;var n=parseFloat(t);return isFinite(n)?n:NaN;}
  function day(id){var m=/^(\\d{4})-(\\d{2})-(\\d{2})$/.exec(el(id).value||'');return m?Date.UTC(+m[1],+m[2]-1,+m[3]):NaN;}
  function set(id,t){el(id).textContent=t;}
  function lab(id,t){var s=document.querySelector('label[for="'+id+'"] span');if(s)s.textContent=t;}
  function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');}
  function commas(n){return String(Math.round(n)).replace(/\\B(?=(\\d{3})+(?!\\d))/g,',');}
  function when(t){var d=new Date(t);return M[d.getUTCMonth()]+' '+d.getUTCDate()+', '+d.getUTCFullYear();}
  function about(t){var d=new Date(t);return M[d.getUTCMonth()]+' '+d.getUTCFullYear();}
  function carOf(r){return r.model+(r.years?' ('+r.years+')':'');}
  function every(r){
    if(!r.miles&&!r.months)return r.row.noService?'None scheduled':'Follow the car';
    return (r.miles?commas(r.miles)+' mi':'')+(r.miles&&r.months?' / ':'')+(r.months?r.months+' mo':'');
  }
  function first(q){var a=q.row.firstMiles,b=q.row.firstMonths;
    return q.usedSevere||!(a||b)?'':' (first at '+(a?commas(a)+' mi':'')+(a&&b?' / ':'')+(b?b+' mo':'')+')';}
  function pick(){
    var a=[],k,r;for(k=0;k<D.rows.length;k++){r=D.rows[k];if(r.make===el('si-make').value&&carOf(r)===el('si-model').value)a.push(r);}return a;
  }
  function fill(id,vals,labels,keep){
    var s=el(id),old=s.value,x='',k,on=0;
    for(k=0;k<vals.length;k++){if(keep&&vals[k]===old)on=k;}
    for(k=0;k<vals.length;k++){x+='<option value="'+esc(vals[k])+'"'+(k===on?' selected':'')+'>'+esc(labels[k])+'</option>';}
    s.innerHTML=x;s.value=vals[on];
  }
  function models(){
    var a=[],k,r,c;for(k=0;k<D.rows.length;k++){r=D.rows[k];c=carOf(r);if(r.make===el('si-make').value&&a.indexOf(c)<0)a.push(c);}
    fill('si-model',a,a,false);items();
  }
  function items(){
    if(!D.many)return;
    var a=pick(),v=['all'],l=['All items (list)'],k;
    for(k=0;k<a.length;k++){if(v.indexOf(a[k].item)<0){v.push(a[k].item);l.push(D.names[a[k].item]||a[k].item);}}
    fill('si-item',v,l,true);
  }
  function conds(r){var w=r.severeWhen;if(typeof w==='string')w=D.sets[w];return w&&w.length?w:null;}
  function listConds(res){
    var g=[],none=[],notes=[],k,j,q,c,name,key,hit,y;
    for(k=0;k<res.length;k++){q=res[k];if(!q.usedSevere)continue;name=D.names[q.row.item]||q.row.item;c=conds(q.row);
      if(q.row.note&&q.row.severeMiles&&q.row.normalMiles&&q.row.severeMiles>q.row.normalMiles)notes.push('<li><strong>'+esc(name)+':</strong> '+esc(q.row.note)+'</li>');
      if(!c){none.push(name);continue;}
      key=c.join('|');hit=null;for(j=0;j<g.length;j++)if(g[j].key===key)hit=g[j];
      if(hit)hit.names.push(name);else g.push({key:key,names:[name],c:c});}
    if(!g.length&&!none.length)return '<p class="calc-help">This manual gives no severe number for any item in the list.</p>';
    y='<p class="calc-help">A severe interval counts only if one of its conditions fits your driving. If none does, keep the normal interval for that item.</p><ul>';
    for(j=0;j<g.length;j++)y+='<li><strong>'+esc(g[j].names.join(', '))+':</strong> '+esc(g[j].c.join('; '))+'.</li>';
    if(none.length)y+='<li><strong>'+esc(none.join(', '))+':</strong> the schedule names no conditions here, so check your owner\\'s manual.</li>';
    return y+notes.join('')+'</ul>';
  }
  function run(){
    var tiles=['si-int','si-miles','si-due','si-first','si-left'],k,all=D.many&&el('si-item').value==='all',want=D.many?el('si-item').value:D.one;
    var severe=el('si-drive').value==='severe',d=new Date(),today=Date.UTC(d.getFullYear(),d.getMonth(),d.getDate());
    var rows=pick(),use=[];
    for(k=0;k<rows.length;k++){if(all||rows[k].item===want)use.push(rows[k]);}
    var pace=el('si-pace').value===''?null:num('si-pace');if(pace!==pace)pace=-1;
    var res=siCalc({severe:severe,last:num('si-last'),lastDay:day('si-date'),odo:num('si-odo'),today:today,pace:pace,
      plan:all,newDay:all?day('si-new'):0},use);
    if(D.many){lab('si-last',all?'Odometer at the last service':'Odometer when this item was last done (0 if never)');
      lab('si-date',all?'Date of the last service':'Date it was last done (if never, date of first use)');}
    if(D.many){el('si-newbox').style.display=all?'':'none';el('si-tiles').style.display=all?'none':'';el('si-list').style.display=all?'':'none';}
    if(!res||!res.length){for(k=0;k<tiles.length;k++)set(tiles[k],'-');if(D.many)el('si-list').innerHTML=all?'<p>-</p>':'';
      set('si-basis','Check the inputs: the odometer now must be at least the reading at the last service, and dates cannot be in the future.');el('si-cond').innerHTML='';return;}
    if(all){
      res.sort(function(a,b){if(a.overdue!==b.overdue)return a.overdue?-1:1;return (a.nextDay===null?Infinity:a.nextDay)-(b.nextDay===null?Infinity:b.nextDay)||0;});
      var t='<table><thead><tr><th>Item</th><th>Interval</th><th>Next due</th><th>Status</th></tr></thead><tbody>',due=0;
      for(k=0;k<res.length;k++){var q=res[k],w=[];
        if(q.dueMiles!==null)w.push(commas(q.dueMiles)+' mi');if(q.dueDay!==null)w.push(when(q.dueDay));if(q.overdue)due++;
        t+='<tr><td>'+esc(D.names[q.row.item]||q.row.item)+'</td><td>'+every(q)+first(q)+'</td><td>'+(w.join(' or ')||'-')+'</td><td>'
          +(q.overdue?'<strong>Due now</strong>':(q.nextDay!==null?'About '+about(q.nextDay):(q.milesLeft!==null?commas(q.milesLeft)+' mi left':(q.row.noService?'Not scheduled':'Follow the car'))))+'</td></tr>';}
      el('si-list').innerHTML=t+'</tbody></table>';
      set('si-basis',due+' of '+res.length+' items due now. The list counts from the date the car was first used and assumes each item was done on schedule up to the last service.'+(severe?' Severe intervals are used where the manual gives one.':''));
      el('si-cond').innerHTML=severe?listConds(res):'';return;
    }
    var r=res[0],x=r.row,c=conds(x);
    set('si-int',every(r));
    set('si-miles',r.dueMiles===null?'No fixed miles':commas(r.dueMiles)+' mi');
    set('si-due',r.dueDay===null?'No fixed date':when(r.dueDay));
    var f=r.first==='miles'?'Miles':(r.first==='time'?'Date':(r.first==='both'?'Both passed':'-'));
    if(r.overdue&&r.first!=='both')f+=' (passed)';else if(!r.overdue&&r.nextDay!==null)f+=', about '+about(r.nextDay);
    set('si-first',f);
    set('si-left',r.milesLeft===null?'-':(r.milesLeft>0?commas(r.milesLeft)+' mi':(r.milesLeft===0?'0 mi, due now':commas(-r.milesLeft)+' mi over')));
    var s=x.make+' '+carOf(x)+', '+(D.names[x.item]||x.item).toLowerCase()+', '+(severe?'severe':'normal')+' driving. ';
    if(r.overdue)s+='This service is due now. ';
    /* an item whose first change comes at another point than the repeat: say which one was counted */
    if((x.firstMiles||x.firstMonths)&&!r.usedSevere){
      var fa=(x.firstMiles?commas(x.firstMiles)+' mi':'')+(x.firstMiles&&x.firstMonths?' / ':'')+(x.firstMonths?x.firstMonths+' mo':'');
      s+=num('si-last')===0?'This is the first one, set at '+fa+' from new. Later ones follow the interval above. '
        :'This counts from a service of this item at '+commas(num('si-last'))+' miles. If it has never been done, enter 0 and the date the car was first used: the first one is due at '+fa+'. ';
    }
    if(severe&&!r.severeKnown)s+=(x.kind==='max'||x.kind==='monitor')?'The manual gives no severe number: the car\\'s monitor calls the service earlier, so follow its message. ':'The manual gives no severe number for this item'+(c?', so shorten the gap yourself if a condition below fits you. ':'. ');
    if(x.kind==='max'&&!r.usedSevere)s+='This is the longest gap allowed. Change it sooner if the car\\'s message comes on. ';
    if(x.kind==='monitor')s+='The car decides the mileage, so there is no fixed number to count down. ';
    if(!severe&&x.severeAfterMiles&&num('si-odo')>=x.severeAfterMiles)s+='Past '+commas(x.severeAfterMiles)+' miles this manual switches to the severe schedule, so set driving type to severe. ';
    if(x.note)s+=x.note+' ';
    if(x.source)s+='Source: '+x.source+'.';
    set('si-basis',s);
    var y='';
    if(c){y='<p class="calc-help">Severe driving in this manual means any of these:</p><ul>';for(k=0;k<c.length;k++)y+='<li>'+esc(c[k])+'</li>';y+='</ul>';}
    el('si-cond').innerHTML=y;
  }
  function iso(t){var d=new Date(t);return d.toISOString().slice(0,10);}
  var n=new Date(),b=function(m){return iso(Date.UTC(n.getFullYear(),n.getMonth()-m,Math.min(n.getDate(),28)));};
  if(!el('si-date').value)el('si-date').value=b(D.ago);
  if(D.many&&!el('si-new').value)el('si-new').value=b(D.age);
  el('si-make').addEventListener('change',function(){models();run();});
  el('si-model').addEventListener('change',function(){items();run();});
  var ids=['si-drive','si-last','si-date','si-odo','si-pace'].concat(D.many?['si-item','si-new']:[]);
  for(var j=0;j<ids.length;j++){el(ids[j]).addEventListener('input',run);el(ids[j]).addEventListener('change',run);}
  run();
})();
</script>`;
  },
};
