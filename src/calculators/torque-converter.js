// Torque converter: N·m, ft-lb, in-lb and kgf·m in every direction, the nearest setting on the
// user's torque wrench, what happens if the number is dialed in on the wrong scale, and an optional
// wheel-nut lookup that fills the box from a page's own table.
// Kind: torque-converter. Element ids start with "tqc-". Contract: src/calculators/README.md.
// Pages set everything with calculatorOptions (all optional):
//   title       heading and /calculators/ label (default "Torque converter")
//   help, note  the line under the title and the small print (sources of the defaults)
//   from, to    "nm" | "ftlb" | "inlb" | "kgfm" (defaults "nm" and "ftlb")
//   value       starting torque in the "from" unit, a positive number (default 100)
//   step        wrench step in the "to" unit: 0.1, 0.5, 1, 2 or 5 (default 1)
//   wheels      [{vehicle, nm, ftlb, source, note?}] fills the lookup; leave it out to hide the lookup.
//               nm and ftlb are the figures as the manual prints them: a number, or [low, high].
//               note is an optional plain-text sentence shown with that vehicle.
//   wheelsLabel, wheelsHelp   label of the select and the sentence above it
// Factors: NIST SP 811 Appendix B.8 (1 lbf·ft = 1.355818 N·m; 1 lbf·in = 0.1129848 N·m;
// 1 kgf·m = 9.80665 N·m, exact).

var UNITS = {
  nm: { select: 'Nm (newton-meters)', em: 'Nm' },
  ftlb: { select: 'ft-lb (foot-pounds, lb-ft)', em: 'ft-lb' },
  inlb: { select: 'in-lb (inch-pounds)', em: 'in-lb' },
  kgfm: { select: 'kgf·m (kilogram-force meters)', em: 'kgf·m' },
};
var ORDER = ['nm', 'ftlb', 'inlb', 'kgfm'];
var STEPS = [0.1, 0.5, 1, 2, 5];

// The pure math, in ES5. Its source text is copied into the page script (see render), so the
// function tested in node is the one that runs in the browser.
function tqcCalc(value, from, to, step) {
  var K = { nm: 1, ftlb: 1.355818, inlb: 0.1129848, kgfm: 9.80665 };   /* N·m per unit, NIST SP 811 B.8 */
  function num(n) { return typeof n === 'number' && isFinite(n); }
  if (!num(value) || value <= 0) return null;
  if (!K.hasOwnProperty(from) || !K.hasOwnProperty(to)) return null;
  var nm = value * K[from];
  if (!isFinite(nm)) return null;
  var r = { nm: nm, ftlb: nm / K.ftlb, inlb: nm / K.inlb, kgfm: nm / K.kgfm, from: from, to: to };
  r.out = r[to];
  r.factor = K[from] / K[to];
  /* Nearest mark on a wrench that moves in "step" of the target unit. */
  r.set = null;
  if (num(step) && step > 0) {
    var s = Math.round(r.out / step) * step;
    if (s > 0) r.set = { value: s, back: s * K[to] / K[from], off: (s / r.out - 1) * 100 };
  }
  /* The same number dialed in on the "to" scale: value x K[to] instead of value x K[from]. */
  r.swap = from === to ? null : { back: value * K[to] / K[from], off: (K[to] / K[from] - 1) * 100 };
  return r;
}

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function pos(n) { return typeof n === 'number' && isFinite(n) && n > 0; }
function fig(x) {
  if (pos(x)) return [x];
  return Array.isArray(x) && x.length === 2 && pos(x[0]) && pos(x[1]) ? [x[0], x[1]] : null;
}

module.exports = {
  title: 'Torque converter',
  _calc: tqcCalc,
  render(h, opts) {
    opts = opts || {};
    const from = UNITS[opts.from] ? opts.from : 'nm';
    let to = UNITS[opts.to] ? opts.to : 'ftlb';
    if (to === from) to = ORDER.find(u => u !== from);
    const value = pos(opts.value) ? opts.value : 100;
    const step = STEPS.indexOf(opts.step) >= 0 ? opts.step : 1;
    const wheels = (Array.isArray(opts.wheels) ? opts.wheels : [])
      .map(w => ({ v: String((w && w.vehicle) || ''), n: fig(w && w.nm), f: fig(w && w.ftlb), s: String((w && w.source) || ''), t: String((w && w.note) || '') }))
      .filter(w => w.v && w.n && w.f);
    const title = esc(opts.title || 'Torque converter');
    const help = opts.help || 'Type a torque, pick its unit and the unit you want. The result updates as you type, and the same torque appears in every other unit.';
    const note = opts.note || 'Factors from NIST Special Publication 811, Appendix B.8: 1 ft-lb = 1.355818 Nm, 1 in-lb = 0.1129848 Nm and 1 kgf·m = 9.80665 Nm. '
      + 'The starting torque is an example. Use the torque printed in your own owner\'s manual or service information, on clean, dry threads unless it says otherwise, and set it with a calibrated torque wrench.';
    const lookup = wheels.length ? `
  <p class="calc-help" style="margin-top:1.3rem"><b>Wheel nut lookup.</b> ${opts.wheelsHelp || 'Pick a vehicle to fill the box with the figure its manual prints. Check it against your own manual before you use it.'}</p>
  <div class="calc-grid">
    ${h.calcSelect('tqc-wheel', esc(opts.wheelsLabel || 'Vehicle'), [{ value: '', label: 'Pick a vehicle', selected: true }].concat(wheels.map((w, i) => ({ value: String(i), label: esc(w.v) }))))}
  </div>
  <p class="calc-help" id="tqc-wheelmsg" aria-live="polite" style="margin:1rem 0 0;color:var(--ink)">-</p>` : '';
    const inner = `
  <div class="calc-grid">
    ${h.calcField('tqc-val', 'Torque to convert', value, 'any', UNITS[from].em)}
    ${h.calcSelect('tqc-from', 'From unit', ORDER.map(u => ({ value: u, label: UNITS[u].select, selected: u === from })))}
    ${h.calcSelect('tqc-to', 'To unit', ORDER.map(u => ({ value: u, label: UNITS[u].select, selected: u === to })))}
    ${h.calcSelect('tqc-step', 'Your wrench moves in steps of', STEPS.map(s => ({ value: String(s), label: s + ' (in the "To" unit)', selected: s === step })))}
  </div>
  <div class="calc-results" aria-live="polite">
    ${h.calcOut('tqc-out', 'converted torque')}
    ${ORDER.map(u => h.calcOut('tqc-' + u, UNITS[u].select)).join('\n    ')}
    ${h.calcOut('tqc-set', 'nearest wrench setting')}
    ${h.calcOut('tqc-swap', 'torque if you use the wrong scale')}
  </div>
  <p class="calc-help" id="tqc-eq" style="margin:1rem 0 0;color:var(--ink)">-</p>${lookup}`;
    return h.calcSection(title, help, inner, note) + `
<script>
(function(){
  var EM=${JSON.stringify(Object.fromEntries(ORDER.map(u => [u, UNITS[u].em])))};
  var ORDER=${JSON.stringify(ORDER)};
  var DEC={nm:2,ftlb:2,inlb:1,kgfm:2};
  var W=${JSON.stringify(wheels).replace(/</g, '\\u003c')};
  var calc=${tqcCalc.toString()};
  function el(id){return document.getElementById(id);}
  function num(id){var e=el(id);if(!e)return NaN;var s=e.value;if(s===''||s===null)return NaN;var n=parseFloat(s);return isFinite(n)?n:NaN;}
  function set(id,t){var e=el(id);if(e)e.textContent=t;}
  function lab(id,t){var e=el(id);if(!e||!e.parentNode)return;var s=e.parentNode.querySelector('.calc-lab');if(s)s.textContent=t;}
  function grp(n,d){var s=n.toFixed(d),p=s.split('.');p[0]=p[0].replace(/\\B(?=(\\d{3})+(?!\\d))/g,',');return p.join('.');}
  function fmt(n,u){return grp(n,DEC[u])+' '+EM[u];}
  function pct(n){var s=Math.abs(n).toFixed(1);return (s==='0.0'?'':(n<0?'\\u2212':'+'))+s+'%';}
  function sig(n){return String(parseFloat(n.toPrecision(6)));}
  function plain(n){return String(parseFloat(n.toPrecision(10)));}
  function unitLabel(id,u){var e=el(id);if(!e||!e.parentNode)return;var em=e.parentNode.getElementsByTagName('em');if(em.length)em[0].textContent=EM[u];}
  function rng(a,u){return a.length>1?a[0]+' to '+a[1]+' '+EM[u]:a[0]+' '+EM[u];}
  function run(){
    var f=el('tqc-from').value,t=el('tqc-to').value,i,u;
    unitLabel('tqc-val',f);
    for(i=0;i<ORDER.length;i++){u=el('tqc-'+ORDER[i]);if(u&&u.parentNode)u.parentNode.style.display=(ORDER[i]===f||ORDER[i]===t)?'none':'';}
    lab('tqc-out','converted torque, in '+EM[t]);
    var v=num('tqc-val'),r=calc(v,f,t,num('tqc-step'));
    if(!r){var ids=['tqc-out','tqc-nm','tqc-ftlb','tqc-inlb','tqc-kgfm','tqc-set','tqc-swap','tqc-eq'];for(i=0;i<ids.length;i++)set(ids[i],'-');lab('tqc-set','nearest wrench setting');lab('tqc-swap','torque if you use the wrong scale');return;}
    set('tqc-out',fmt(r.out,t));
    for(i=0;i<ORDER.length;i++)set('tqc-'+ORDER[i],fmt(r[ORDER[i]],ORDER[i]));
    set('tqc-eq',plain(v)+' '+EM[f]+' \\u00d7 '+sig(r.factor)+' = '+fmt(r.out,t));
    if(r.set){set('tqc-set',plain(r.set.value)+' '+EM[t]);lab('tqc-set','nearest wrench setting ('+pct(r.set.off)+', '+fmt(r.set.back,f)+')');}
    else{set('tqc-set','-');lab('tqc-set','nearest wrench setting: this step is too coarse');}
    if(r.swap){set('tqc-swap',pct(r.swap.off));lab('tqc-swap','torque error if you set '+plain(v)+' on the '+EM[t]+' scale ('+fmt(r.swap.back,f)+')');}
    else{set('tqc-swap','-');lab('tqc-swap','torque if you use the wrong scale');}
  }
  /* A picked vehicle stays picked only while the box holds its figure in Nm or ft-lb. */
  var filled=false;
  function unpick(){if(!filled)return;filled=false;var e=el('tqc-wheel');if(e)e.value='';set('tqc-wheelmsg','-');}
  function repick(){if(!filled)return;var f=el('tqc-from').value;if(f==='nm'||f==='ftlb')pick();else unpick();}
  function pick(){
    var e=el('tqc-wheel');if(!e)return;
    filled=false;
    if(e.value===''){set('tqc-wheelmsg','-');return;}
    var w=W[parseInt(e.value,10)];if(!w){set('tqc-wheelmsg','-');return;}
    var F=el('tqc-from');
    if(F.value!=='nm'&&F.value!=='ftlb')F.value=el('tqc-to').value==='nm'?'ftlb':'nm';
    prevF=F.value;
    filled=true;
    el('tqc-val').value=(F.value==='nm'?w.n:w.f)[0];
    set('tqc-wheelmsg',w.v+': '+rng(w.f,'ftlb')+' ('+rng(w.n,'nm')+').'+(w.n.length>1?' The manual gives a range, and the box shows its low end.':'')+(w.t?' '+w.t:'')+(w.s?' Source: '+w.s+'.':''));
    run();
  }
  /* Picking the same unit on both sides swaps the two, so one click reverses the direction. */
  var prevF=el('tqc-from').value,prevT=el('tqc-to').value;
  el('tqc-from').addEventListener('change',function(){if(el('tqc-from').value===el('tqc-to').value)el('tqc-to').value=prevF;prevF=el('tqc-from').value;prevT=el('tqc-to').value;repick();});
  el('tqc-to').addEventListener('change',function(){if(el('tqc-to').value===el('tqc-from').value)el('tqc-from').value=prevT;prevF=el('tqc-from').value;prevT=el('tqc-to').value;repick();});
  el('tqc-val').addEventListener('input',unpick);
  var ids=['tqc-val','tqc-from','tqc-to','tqc-step'];
  for(var k=0;k<ids.length;k++){var e=el(ids[k]);if(e){e.addEventListener('input',run);e.addEventListener('change',run);}}
  var ws=el('tqc-wheel');if(ws)ws.addEventListener('change',pick);
  run();
})();
</script>`;
  },
};
