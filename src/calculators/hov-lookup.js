// HOV (carpool) lane lookup: the reader picks a state, a vehicle type and the number of people in the car; the tool says
// whether that car may use the carpool lane, how many people are still missing, which solo permit works today, when a past
// solo exemption ended, and links the state page the row was read from.
// First used by /what-is-a-carpool-lane/; can serve any page that needs state HOV rules. Contract: src/calculators/README.md.
// Element ids use the hl- prefix. Nothing page-specific is hard-coded: every rule comes from "calculatorOptions".
// Options:
//   title    string, tool heading and TOC entry
//   help     HTML string under the heading
//   note     HTML string under the tool; a page must pass its own note with the read date and the sources
//   asOf     string, the date the rows were read, e.g. "December 25, 2026" (shown with every result)
//   floor    number, fewest people a lane may require when a row has no "min" (default 2, from 23 U.S.C. 166(a)(2))
//   state, vehicle ("ev" | "phev" | "hybrid" | "gas" | "motorcycle"), people: default inputs
//   states   array of rows:
//     { state,                    name shown in the select
//       min, max,                 lowest and highest number of people the state's lanes ask for; leave both out if not confirmed
//       lanes,                    "none" when the state has no HOV lanes in law; leave out otherwise
//       ev, phev, hybrid,         solo access for that vehicle: "yes" | "no" | "unconfirmed"
//       motorcycle,               "yes" | "no" | "unconfirmed" (default "unconfirmed")
//       toll,                     optional text naming the express lanes where a car with too few people may pay instead
//       decal,                    permit, plate or decal: the one needed (if "yes") or the one that no longer works
//       fee,                      optional fee text for that permit
//       ends,                     when the solo exemption ended or ends; "" when none was found
//       endsHybrid,               same for a hybrid without a plug, when its date differs (falls back to "ends")
//       note,                     optional extra sentence
//       url, source }             page the row was read from (http or https) and its short name
module.exports = {
  title: 'Carpool lane rule finder',
  render(h, opts) {
    const o = opts || {};
    const rows = (Array.isArray(o.states) ? o.states : []).filter(r => r && r.state);
    const title = o.title || 'Carpool lane rule finder';
    const help = o.help || 'Pick the state, the vehicle and the number of people in it, counting the driver.';
    const note = o.note || 'Rules come from the state pages linked in each result. Lane signs win over any table, and rules change: open the state page before you rely on a result.';
    const floor = typeof o.floor === 'number' && o.floor >= 1 ? Math.round(o.floor) : 2;
    const people = typeof o.people === 'number' && o.people >= 1 ? Math.round(o.people) : 1;
    const kinds = [
      { value: 'ev', label: 'Electric car (battery only)' },
      { value: 'phev', label: 'Plug-in hybrid' },
      { value: 'hybrid', label: 'Hybrid (no plug)' },
      { value: 'gas', label: 'Gas or diesel car' },
      { value: 'motorcycle', label: 'Motorcycle' },
    ];
    const kind = kinds.some(k => k.value === o.vehicle) ? o.vehicle : 'ev';
    let sel = rows.findIndex(r => r.state === o.state);
    if (sel < 0) sel = 0;
    const inner = `
  <div class="calc-grid">
    ${h.calcSelect('hl-state', 'State', rows.map((r, i) => ({ value: r.state, label: h.escAttr(r.state), selected: i === sel })))}
    ${h.calcSelect('hl-veh', 'Vehicle', kinds.map(k => ({ value: k.value, label: k.label, selected: k.value === kind })))}
    ${h.calcField('hl-ppl', 'People in the vehicle, driver included', people, '1', 'people')}
  </div>
  <div class="calc-results" aria-live="polite">
    ${h.calcOut('hl-ok', 'allowed in the carpool lane?')}
    ${h.calcOut('hl-need', 'people the lane signs ask for')}
    ${h.calcOut('hl-short', 'people still missing')}
    ${h.calcOut('hl-permit', 'solo permit that works today')}
    ${h.calcOut('hl-ended', 'solo exemption ended')}
  </div>
  <p class="calc-help" id="hl-basis">-</p>
  <p class="calc-help">State page: <a id="hl-link" href="#calculator">-</a></p>`;
    const data = JSON.stringify({ rows, floor, asOf: String(o.asOf || '') }).replace(/</g, '\\u003c');
    return h.calcSection(h.escAttr(title), help, inner, note)
      + `<script>
(function(){
  var D=${data};
  /* Pure rule check: no DOM. i = {state, vehicle, people}. Returns null for bad input or an unknown state, or
     {row, status, need, shortMin, shortMax, exempt} with status: yes | some | toll | no | unconfirmed | none. */
  function hlCalc(i,rows,floor){
    var row=null,k,n=i.people;
    if(!(n>=1&&n<=15)||Math.floor(n)!==n)return null;
    for(k=0;k<rows.length;k++){if(rows[k].state===i.state){row=rows[k];break;}}
    if(!row)return null;
    var known=typeof row.min==='number',lo=known?row.min:floor,hi=known?(typeof row.max==='number'?row.max:row.min):null;
    var moto=i.vehicle==='motorcycle',ex=i.vehicle==='gas'?'no':(row[i.vehicle]||'unconfirmed');
    var r={row:row,known:known,lo:lo,hi:hi,exempt:ex,shortMin:Math.max(0,lo-n),shortMax:hi===null?null:Math.max(0,hi-n),status:'no'};
    if(row.lanes==='none'){r.status='none';return r;}
    if(ex==='yes'){r.status='yes';r.shortMin=0;r.shortMax=0;return r;}
    if(known&&n>=hi){r.status='yes';return r;}
    if(ex==='unconfirmed'){r.status='unconfirmed';return r;}
    if(known&&n>=lo){r.status='some';return r;}
    if(!known&&n>=lo){r.status='unconfirmed';return r;}
    r.status=(row.toll&&!moto)?'toll':'no';
    return r;
  }
  /*end hlCalc*/
  function el(id){return document.getElementById(id);}
  function set(id,t){el(id).textContent=t;}
  function run(){
    var t=el('hl-ppl').value,v=el('hl-veh').value,n=(t===''||t===null)?NaN:parseFloat(t);
    var r=hlCalc({state:el('hl-state').value,vehicle:v,people:n},D.rows,D.floor),a=el('hl-link'),w,s='',moto=v==='motorcycle';
    if(!r){set('hl-ok','-');set('hl-need','-');set('hl-short','-');set('hl-permit','-');set('hl-ended','-');set('hl-basis','-');
      a.textContent='-';a.setAttribute('href','#calculator');return;}
    w=r.row;
    if(r.status==='yes')s='Yes';
    else if(r.status==='some')s='Yes in '+r.lo+'+ lanes, no in '+r.hi+'+ lanes';
    else if(r.status==='toll')s='No, except as a toll payer in an express lane';
    else if(r.status==='unconfirmed')s='Not confirmed: read the sign';
    else if(r.status==='none')s='No HOV lanes in this state\\'s law';
    else s='No';
    set('hl-ok',s);
    set('hl-need',r.status==='none'?'none':(r.known?(r.hi>r.lo?r.lo+' or '+r.hi+', by lane':String(r.lo)):'at least '+r.lo+' (state figure not confirmed)'));
    if(r.status==='none'||(r.status==='yes'&&(moto||r.exempt==='yes')))set('hl-short','0');
    else if(moto)set('hl-short','not confirmed');
    else if(r.shortMax===null)set('hl-short',r.shortMin>0?'at least '+r.shortMin:'0 or more');
    else set('hl-short',r.shortMax>r.shortMin?r.shortMin+' or '+r.shortMax+', by lane':String(r.shortMax));
    if(moto)set('hl-permit','none for the HOV lane');
    else if(r.exempt==='yes')set('hl-permit',w.decal||'none needed');
    else set('hl-permit',r.exempt==='unconfirmed'?'not confirmed':'None');
    set('hl-ended',(moto||v==='gas')?'does not apply':((v==='hybrid'&&w.endsHybrid)||w.ends||'none on record'));
    s='';
    if(r.status==='toll')s+='Paying instead: '+w.toll+'. ';
    if(!moto&&v!=='gas'&&w.decal)s+=(r.exempt==='yes'?'Needed: ':'Past permit: ')+w.decal+(w.fee?' ('+w.fee+')':'')+'. ';
    if(moto&&r.exempt==='unconfirmed')s+='Federal law tells operators to let motorcycles in unless a safety exception applies (23 U.S.C. 166(b)(2)). ';
    if(w.note)s+=w.note+' ';
    if(D.asOf)s+='Checked on '+D.asOf+'.';
    set('hl-basis',s||'-');
    a.textContent=(w.source||w.url||'-');
    a.setAttribute('href',/^https?:\\/\\//.test(String(w.url))?w.url:'#calculator');
  }
  var ids=['hl-state','hl-veh','hl-ppl'];
  for(var j=0;j<ids.length;j++){el(ids[j]).addEventListener('input',run);el(ids[j]).addEventListener('change',run);}
  run();
})();
</script>`;
  },
};
