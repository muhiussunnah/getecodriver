// Watts, amps and volts: enter any two and get the third, for DC, single-phase AC and three-phase AC, with a
// power factor and the standard breaker size under the 80% continuous-load rule. Optional EV mode: charger amps
// and volts to kW, breaker size, miles of range per hour and hours for the reader's daily miles.
// Kind: amps-watts. Element ids start with "aw-". Contract: src/calculators/README.md.
// Pages set the defaults with calculatorOptions (all optional):
//   title, help, note   text. title is escaped; help and note may hold simple HTML.
//   find                "amps" (default), "watts" or "volts": the value to solve for.
//   watts, amps, volts  starting numbers (1500, 12, 120). The one being solved for is computed.
//   phase               "dc", "1" (single-phase AC, default) or "3" (three-phase AC, line-to-line volts).
//   pf                  power factor above 0 and up to 1 (default 1). Not used for DC.
//   evs                 [{"name", "kwh100"}]: EV picker, kWh per 100 miles. A non-empty list turns the EV mode on.
//   showEv              true shows the EV mode without a list, false hides it.
//   ev                  name from evs to select at the start. kwh100: starting rating when no EV is selected (30).
//   evAmps, evVolts     charger current (32) and 120, 208 or 240 volts (240).
//   miles, hours        daily miles (40) and hours plugged in (10). carMax: the car's AC limit in kW (empty).
//   evTitle             heading of the EV part ("EV charging at these amps").
// Formulas: DC W = V x A; single-phase W = V x A x PF; three-phase W = 1.732 x V x A x PF (DOE motor fact sheet).
// Breaker: load x 1.25 (NEC 210.20(A) and 625.41), rounded up to a standard size in NEC 240.6(A).

// The pure math, in ES5. Its source text is copied into the page script (see render), so the function tested in
// node is the one that runs in the browser. Returns {main, ev}; either part is null when its input is unusable.
function awCalc(o) {
  var SIZES = [15, 20, 25, 30, 35, 40, 45, 50, 60, 70, 80, 90, 100, 110, 125, 150, 175, 200, 225, 250, 300, 350, 400];
  function ok(n) { return typeof n === 'number' && isFinite(n) && n > 0; }
  /* smallest standard breaker for a load; 0 means larger than the list */
  function breaker(amps, share) {
    for (var i = 0; i < SIZES.length; i++) if (SIZES[i] * share + 1e-9 >= amps) return SIZES[i];
    return 0;
  }
  function solve() {
    var ph = o.phase, pf = ph === 'dc' ? 1 : o.pf, k, w = o.watts, a = o.amps, v = o.volts;
    if (ph !== 'dc' && ph !== '1' && ph !== '3') return null;
    if (!ok(pf) || pf > 1) return null;
    k = (ph === '3' ? Math.sqrt(3) : 1) * pf;
    if (o.find === 'amps') { if (!ok(w) || !ok(v)) return null; a = w / (v * k); }
    else if (o.find === 'watts') { if (!ok(a) || !ok(v)) return null; w = v * a * k; }
    else if (o.find === 'volts') { if (!ok(w) || !ok(a)) return null; v = w / (a * k); }
    else return null;
    if (!ok(w) || !ok(a) || !ok(v)) return null;
    return { watts: w, amps: a, volts: v, pf: pf, va: w / pf, long: ph === 'dc' ? null : breaker(a, 0.8), brief: ph === 'dc' ? null : breaker(a, 1) };
  }
  function charge() {
    if (!ok(o.evAmps) || !ok(o.evVolts) || !ok(o.kwh100)) return null;
    var offered = o.evAmps * o.evVolts / 1000, capped = ok(o.carMax) && o.carMax < offered, kw = capped ? o.carMax : offered;
    var r = { offered: offered, kw: kw, capped: capped, breaker: breaker(o.evAmps, 0.8), perHour: kw / o.kwh100 * 100, need: null, night: null, ampsNeeded: null };
    if (!isFinite(r.perHour)) return null;
    if (ok(o.miles)) r.need = o.miles / r.perHour;
    if (ok(o.hours)) r.night = o.hours * r.perHour;
    if (ok(o.miles) && ok(o.hours)) r.ampsNeeded = o.miles * o.kwh100 / 100 / o.hours * 1000 / o.evVolts;
    return r;
  }
  return { main: solve(), ev: charge() };
}

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function pos(n, d) { return typeof n === 'number' && isFinite(n) && n > 0 ? n : d; }

// Keep only well-formed picker entries: a non-empty name and a rating above 0, in kWh per 100 miles.
function cleanEvs(list) {
  if (!Array.isArray(list)) return [];
  return list.filter(e => e && typeof e.name === 'string' && e.name.trim() !== '' && pos(e.kwh100, 0))
    .slice(0, 300).map(e => ({ name: e.name.trim(), kwh100: e.kwh100 }));
}

module.exports = {
  title: 'Watts to amps calculator',
  _calc: awCalc,
  _cleanEvs: cleanEvs,
  render(h, opts) {
    opts = opts || {};
    const title = esc(opts.title || 'Watts to amps calculator');
    const find = ['amps', 'watts', 'volts'].includes(opts.find) ? opts.find : 'amps';
    const phase = ['dc', '1', '3'].includes(String(opts.phase)) ? String(opts.phase) : '1';
    const pf = pos(opts.pf, 1) <= 1 ? pos(opts.pf, 1) : 1;
    const evs = cleanEvs(opts.evs);
    const showEv = opts.showEv === undefined ? evs.length > 0 : !!opts.showEv;
    const first = evs.findIndex(e => e.name === opts.ev);
    const evVolts = [120, 208, 240].includes(opts.evVolts) ? opts.evVolts : 240;
    const evPart = !showEv ? '' : `
  <h3 style="margin:1.6rem 0 .8rem">${esc(opts.evTitle || 'EV charging at these amps')}</h3>
  <div class="calc-grid">
    ${evs.length ? h.calcSelect('aw-pick', 'EV (fills the rating box)', [{ value: '', label: 'My own rating', selected: first < 0 }]
      .concat(evs.map((e, i) => ({ value: String(i), label: esc(e.name) + ' (' + e.kwh100 + ')', selected: i === first })))) : ''}
    ${h.calcField('aw-k', 'EPA energy use', first < 0 ? pos(opts.kwh100, 30) : evs[first].kwh100, 'any', 'kWh/100 mi')}
    ${h.calcField('aw-ea', 'Charger current', pos(opts.evAmps, 32), 'any', 'A')}
    ${h.calcSelect('aw-evv', 'Circuit voltage', [120, 208, 240].map(v => ({ value: String(v), label: v + ' V', selected: v === evVolts })))}
    ${h.calcField('aw-mi', 'Miles you drive a day', pos(opts.miles, 40), 'any', 'mi')}
    ${h.calcField('aw-hr', 'Hours plugged in', pos(opts.hours, 10), 'any', 'h')}
    ${h.calcField('aw-max', 'Car\'s AC limit (optional)', pos(opts.carMax, ''), 'any', 'kW')}
  </div>
  <div class="calc-results" aria-live="polite">
    ${h.calcOut('aw-kw', 'charging power')}
    ${h.calcOut('aw-evb', 'smallest breaker at 80% load')}
    ${h.calcOut('aw-mph', 'miles of range per hour')}
    ${h.calcOut('aw-need', 'time to regain your daily miles')}
    ${h.calcOut('aw-night', 'miles regained while plugged in')}
    ${h.calcOut('aw-min', 'amps that would be enough')}
  </div>
  <p class="calc-help" id="aw-evmsg" style="margin:1rem 0 0;color:var(--ink)">-</p>`;
    const inner = `
  <div class="calc-grid">
    ${h.calcSelect('aw-find', 'Find', [['amps', 'Amps'], ['watts', 'Watts'], ['volts', 'Volts']]
      .map(x => ({ value: x[0], label: x[1], selected: x[0] === find })))}
    ${h.calcField('aw-w', 'Power', pos(opts.watts, 1500), 'any', 'W')}
    ${h.calcField('aw-a', 'Current', pos(opts.amps, 12), 'any', 'A')}
    ${h.calcField('aw-v', 'Voltage', pos(opts.volts, 120), 'any', 'V')}
    ${h.calcSelect('aw-ph', 'Type of supply', [['1', 'Single-phase AC'], ['3', 'Three-phase AC'], ['dc', 'DC (battery)']]
      .map(x => ({ value: x[0], label: x[1], selected: x[0] === phase })))}
    ${h.calcField('aw-pf', 'Power factor (0 to 1)', pf, 'any', '')}
  </div>
  <div class="calc-results" aria-live="polite">
    ${h.calcOut('aw-out', 'result')}
    ${h.calcOut('aw-va', 'apparent power')}
    ${h.calcOut('aw-brk', 'smallest breaker, load on 3 hours or more')}
    ${h.calcOut('aw-brks', 'smallest breaker, shorter use')}
  </div>
  <p class="calc-help" id="aw-eq" style="margin:1rem 0 0;color:var(--ink)">-</p>${evPart}`;
    const help = opts.help || 'Pick what you want to find, then enter the other two numbers. The result updates as you type.';
    const note = opts.note || 'Formulas: DC watts = volts × amps; single-phase AC watts = volts × amps × power factor; three-phase AC watts = 1.732 × line-to-line volts × amps × power factor. '
      + 'Heaters and other resistive loads have a power factor of 1. Breaker sizes: the load × 1.25 for loads that run three hours or more (National Electrical Code 210.20 and 625.41), rounded up to a standard size in NEC 240.6(A). '
      + 'This is arithmetic, not a circuit design: have a licensed electrician size the wire and breaker.';
    // JSON for the page script; "<" is escaped so a name can never close the script tag.
    const evJson = JSON.stringify(evs).replace(/</g, '\\u003c');
    return h.calcSection(title, help, inner, note) + `
<script>
(function(){
  var EVS=${evJson};
  var calc=${awCalc.toString()};
  function el(id){return document.getElementById(id);}
  function num(id){var e=el(id);if(!e)return NaN;var s=e.value;if(s===''||s===null)return NaN;var n=parseFloat(s);return isFinite(n)?n:NaN;}
  function val(id){var e=el(id);return e?e.value:'';}
  function set(id,t){var e=el(id);if(e)e.textContent=t;}
  function lab(id,t){var e=el(id);if(!e||!e.parentNode)return;var s=e.parentNode.querySelector('.calc-lab');if(s)s.textContent=t;}
  function row(id,on){var e=el(id);while(e&&e.className!=='calc-field')e=e.parentNode;if(e)e.style.display=on?'':'none';}
  function fmt(n){
    var a=Math.abs(n),d=a>=1000?0:(a>=100?1:(a>=1?2:3)),p=n.toFixed(d).split('.');
    p[0]=p[0].replace(/\\B(?=(\\d{3})+(?!\\d))/g,',');
    if(p[1])p[1]=p[1].replace(/0+$/,'');
    return p[1]?p[0]+'.'+p[1]:p[0];
  }
  function one(n){return n.toFixed(1);}
  function size(b){return b?b+' A':'over 400 A';}
  function time(hr){
    if(hr>=1000)return 'over 1,000 h';
    var m=Math.round(hr*60),q=Math.floor(m/60);
    return q?(q+' h '+(m%60)+' min'):(m+' min');
  }
  function picked(){var p=el('aw-pick');if(!p||p.value==='')return null;var i=parseInt(p.value,10);return (i>=0&&i<EVS.length)?EVS[i]:null;}
  function each(ids,t){for(var i=0;i<ids.length;i++)set(ids[i],t);}
  function run(){
    var find=val('aw-find'),ph=val('aw-ph');
    var r=calc({find:find,phase:ph,pf:num('aw-pf'),watts:num('aw-w'),amps:num('aw-a'),volts:num('aw-v'),
      evAmps:num('aw-ea'),evVolts:parseFloat(val('aw-evv')),kwh100:num('aw-k'),miles:num('aw-mi'),hours:num('aw-hr'),carMax:num('aw-max')});
    row('aw-w',find!=='watts');row('aw-a',find!=='amps');row('aw-v',find!=='volts');row('aw-pf',ph!=='dc');
    lab('aw-out',find+' (result)');
    var m=r.main;
    if(!m){each(['aw-out','aw-va','aw-brk','aw-brks'],'-');set('aw-eq','Enter two numbers above 0'+(ph==='dc'?'.':', and a power factor above 0 and up to 1.'));}
    else {
      var W=fmt(m.watts)+' W',A=fmt(m.amps)+' A',V=fmt(m.volts)+' V',T=' \\u00d7 ',D=' \\u00f7 ';
      var f=(ph==='3'?'1.732'+T:''),g=(m.pf!==1?T+String(m.pf):'');
      set('aw-out',find==='amps'?A:(find==='watts'?W:V));
      set('aw-va',ph==='dc'?'AC only':fmt(m.va)+' VA');
      set('aw-brk',m.long===null?'AC only':size(m.long));
      set('aw-brks',m.brief===null?'AC only':size(m.brief));
      if(find==='amps')set('aw-eq',W+D+(f||g?'('+f+V+g+')':V)+' = '+A);
      else if(find==='watts')set('aw-eq',f+V+T+A+g+' = '+W);
      else set('aw-eq',W+D+(f||g?'('+f+A+g+')':A)+' = '+V);
      /* the solved box is hidden; keep it filled so a change of direction starts from the same numbers */
      var box=el(find==='amps'?'aw-a':(find==='watts'?'aw-w':'aw-v'));
      if(box)box.value=String(parseFloat(m[find].toPrecision(6)));
    }
    if(!el('aw-kw'))return;
    var c=r.ev;
    if(!c){each(['aw-kw','aw-evb','aw-mph','aw-need','aw-night','aw-min'],'-');set('aw-evmsg','Enter the charger current and the energy use, both above 0.');return;}
    set('aw-kw',c.kw.toFixed(2)+' kW');
    set('aw-evb',size(c.breaker));
    set('aw-mph',one(c.perHour)+' mi');
    set('aw-need',c.need===null?'-':time(c.need));
    set('aw-night',c.night===null?'-':one(c.night)+' mi');
    set('aw-min',c.ampsNeeded===null?'-':one(c.ampsNeeded)+' A');
    var t='';
    if(c.capped)t='The car\\'s own limit sets the speed here: the circuit offers '+c.offered.toFixed(2)+' kW. ';
    if(c.need!==null&&c.night!==null)t+=c.need<=num('aw-hr')?'Your daily miles fit in the hours you entered. ':'Your daily miles do not fit in the hours you entered. ';
    if(val('aw-evv')==='120')t+='EPA ratings assume Level 2 charging. A 120-volt outlet loses more energy on the way, so allow some extra time. ';
    set('aw-evmsg',t+'Have a licensed electrician size the circuit.');
  }
  /* The picker loads an EV's rating; typing a different number clears the pick. */
  var pk=el('aw-pick');
  if(pk)pk.addEventListener('change',function(){var e=picked();if(e)el('aw-k').value=String(e.kwh100);});
  if(pk)el('aw-k').addEventListener('input',function(){var e=picked();if(e&&num('aw-k')!==e.kwh100)pk.value='';});
  var ids=['aw-find','aw-w','aw-a','aw-v','aw-ph','aw-pf','aw-pick','aw-k','aw-ea','aw-evv','aw-mi','aw-hr','aw-max'];
  for(var k=0;k<ids.length;k++){var e=el(ids[k]);if(e){e.addEventListener('input',run);e.addEventListener('change',run);}}
  run();
})();
</script>`;
  },
};
