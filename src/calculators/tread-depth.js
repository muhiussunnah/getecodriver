// Tire tread depth: wear per 1,000 miles, estimated miles left, share of usable tread left,
// 32nds and mm, a replace-by estimate, and an uneven-wear check from three readings across the tire.
// Kind: tread-depth. Element ids start with "trd-". Contract: src/calculators/README.md.
// Shared module: pages set everything page-specific with calculatorOptions:
//   {"title", "help", "note",
//    "unit"           "32" (default, 32nds of an inch) or "mm": the unit the tool opens in and the
//                     unit of newDepth, inner, middle and outer below,
//    "newDepth"       depth when new, default 10,
//    "inner", "middle", "outer"   depth now, default 6 each; "" leaves a box empty,
//    "miles"          miles driven on the tires, default 30000,
//    "milesPerMonth"  default 1000,
//    "minimum"        the depth the reader wants to replace at, in 32nds, default 4,
//    "minimums"       optional list for that menu and for the table: [{"value": 2, "label": "2/32 in"}],
//    "limit"          depth in 32nds treated as worn out, default 2 (the wear-bar depth, 1/16 inch,
//                     that FMVSS No. 139, 49 CFR 571.139 S5.4, sets for passenger tires),
//    "limitLabel"     words for it, default "the wear-bar depth",
//    "limitNote"      optional sentence added when a reading is at or below it, e.g. the law by state,
//    "cautionAt"      optional depth in 32nds, e.g. 4: at or below it (and above limit) the tool adds
//    "cautionNote"    this sentence, e.g. what a published test found at that depth,
//    "unevenAt"       difference between readings, in 32nds, that counts as clearly uneven, default 2}
//
// Model: straight-line wear. Wear so far = depth when new - lowest reading. Miles left =
// (lowest reading - minimum) / (wear so far / miles driven). It is an estimate from the reader's own
// wear, not a safe distance. Tires can wear faster later, for example after a load, pressure or
// alignment change. The range shown assumes the depth reading is off by half a 32nd either way.
// 1/32 inch = 25.4 / 32 = 0.79375 mm.

// The pure math, in ES5. Its source text is copied into the page script (see render), so the
// function tested in node is the one that runs in the browser. All depths in 32nds of an inch.
// i = {now: [inner, middle, outer] (null = empty box), full, miles, month, min, limit, unevenAt, levels: [..]}
function trdCalc(i) {
  function num(v) { return typeof v === 'number' && isFinite(v); }
  var EPS = 0.05; /* 1.6 mm is 2.016/32: count it as 2/32 */
  var r = { ok: false, error: '', low: null, spread: null, pattern: null, worn: null, rate: null, left: null, leftLo: null,
    leftHi: null, share: null, months: null, atLimit: null, atMin: null, rough: false, why: '', levels: [] };
  var k, v, seen = [], all = i.now.length === 3;
  for (k = 0; k < i.now.length; k++) {
    v = i.now[k];
    if (v === null || v === undefined) { all = false; continue; }
    if (!num(v) || v < 0 || v > 40) { r.error = 'A tread reading has to be between 0 and 40/32 in (31.8 mm). Check the three boxes.'; return r; }
    seen.push(v);
  }
  if (!seen.length) { r.error = 'Type at least one tread reading to start.'; return r; }
  r.ok = true;
  r.low = Math.min.apply(null, seen);
  r.atLimit = r.low <= i.limit + EPS;
  r.atMin = num(i.min) ? r.low <= i.min + EPS : null;
  if (all) {
    var a = i.now[0], m = i.now[1], b = i.now[2];
    r.spread = Math.max(a, m, b) - r.low;
    if (r.spread < 0.95) r.pattern = 'even';
    else if (Math.min(a, b) - m >= 0.95) r.pattern = 'middle';
    else if (m - Math.max(a, b) >= 0.95) r.pattern = 'edges';
    else if (Math.abs(a - b) >= 0.95) r.pattern = a < b ? 'inner' : 'outer';
    else r.pattern = 'mixed';
    r.clear = r.spread >= i.unevenAt - EPS;
  }
  if (!num(i.full) || i.full <= 0 || i.full > 40) { r.why = 'Type the depth when new, up to 40/32 in, to see wear and miles left.'; return r; }
  if (Math.max.apply(null, seen) > i.full + EPS) { r.why = 'A reading is deeper than the depth when new. Check both numbers.'; return r; }
  r.worn = Math.max(0, i.full - r.low);
  if (num(i.min) && i.full > i.min) r.share = Math.max(0, Math.min(1, (r.low - i.min) / (i.full - i.min)));
  if (!num(i.miles) || i.miles <= 0 || i.miles > 300000) { r.why = 'Type the miles driven on these tires, up to 300,000, to see wear and miles left.'; return r; }
  if (r.worn < EPS) { r.why = 'No wear shows yet, so there is no rate to work from.'; return r; }
  r.rate = r.worn / i.miles * 1000;
  r.rough = r.worn < 1.95;
  function to(level, off) {
    var low = r.low + off, w = i.full - low;
    if (low <= level + (off ? 0 : EPS)) return 0;
    return w <= 0 ? null : (low - level) / w * i.miles;
  }
  if (num(i.min)) {
    r.left = to(i.min, 0);
    r.leftLo = to(i.min, -0.5);
    r.leftHi = to(i.min, 0.5);
    if (num(i.month) && i.month > 0 && i.month <= 20000) r.months = r.left / i.month;
  }
  for (k = 0; k < i.levels.length; k++) {
    v = to(i.levels[k], 0);
    r.levels.push({ level: i.levels[k], left: v, months: num(i.month) && i.month > 0 && i.month <= 20000 ? v / i.month : null });
  }
  return r;
}

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

module.exports = {
  title: 'Tread depth calculator',
  _calc: trdCalc,
  render(h, opts) {
    opts = opts || {};
    const pos = (v, d) => (typeof v === 'number' && isFinite(v) && v > 0 ? v : d);
    const box = (v, d) => (v === '' || v === null ? '' : (typeof v === 'number' && isFinite(v) && v >= 0 ? v : d));
    const mm = opts.unit === 'mm';
    const d32 = v => (mm ? Math.round(v * 7.9375) / 10 : v);
    const limit = pos(opts.limit, 2), minimum = pos(opts.minimum, 4), unevenAt = pos(opts.unevenAt, 2);
    const mins = (Array.isArray(opts.minimums) && opts.minimums.length ? opts.minimums : [
      { value: 2, label: '2/32 in (1.6 mm)' }, { value: 3, label: '3/32 in (2.4 mm)' }, { value: 4, label: '4/32 in (3.2 mm)' },
      { value: 5, label: '5/32 in (4.0 mm)' }, { value: 6, label: '6/32 in (4.8 mm)' },
    ]).filter(o => pos(o.value, 0));
    const depth = (id, label, v) => `<label class="calc-field" for="${id}"><span>${label}</span><span class="calc-input"><input id="${id}" type="number" inputmode="decimal" min="0" step="${mm ? '0.1' : '0.5'}" value="${v}"><em class="trd-u">${mm ? 'mm' : '/32 in'}</em></span></label>`;
    const inner = `
  <div class="calc-grid">
    ${h.calcSelect('trd-unit', 'Gauge reads in', [
      { value: '32', label: '32nds of an inch', selected: !mm },
      { value: 'mm', label: 'Millimeters', selected: mm },
    ])}
    ${depth('trd-new', 'Depth when new', box(opts.newDepth, d32(10)))}
    ${depth('trd-a', 'Inner groove now', box(opts.inner, d32(6)))}
    ${depth('trd-m', 'Middle groove now', box(opts.middle, d32(6)))}
    ${depth('trd-b', 'Outer groove now', box(opts.outer, d32(6)))}
    ${h.calcField('trd-miles', 'Miles driven on these tires', pos(opts.miles, 30000), '500', 'mi')}
    ${h.calcField('trd-month', 'Miles you drive a month', pos(opts.milesPerMonth, 1000), '50', 'mi')}
    ${h.calcSelect('trd-min', 'Replace them at', mins.map(o => ({ value: String(o.value), label: esc(o.label), selected: o.value === minimum })))}
  </div>
  <p class="calc-help" id="trd-verdict" role="status" style="margin:1rem 0 0;color:var(--ink);font-weight:600">-</p>
  <p class="calc-help" id="trd-wear" role="status" style="margin:.5rem 0 0;color:var(--ink);font-weight:600"></p>
  <div class="calc-results" aria-live="polite">
    ${h.calcOut('trd-left', 'estimated miles to your minimum')}
    ${h.calcOut('trd-date', 'replace-by estimate')}
    ${h.calcOut('trd-rate', 'wear per 1,000 miles')}
    ${h.calcOut('trd-share', 'usable tread left')}
    ${h.calcOut('trd-low', 'lowest reading')}
    ${h.calcOut('trd-even', 'across the tread')}
  </div>
  <p class="calc-help" id="trd-read" style="margin:1rem 0 0;color:var(--ink)">-</p>
  <div class="calc-table-wrap"><table><thead><tr><th>Down to</th><th>Estimated miles left</th><th>Months at your miles</th></tr></thead><tbody>
    ${mins.map((o, k) => `<tr><td>${esc(o.label)}</td><td id="trd-l${k}">-</td><td id="trd-t${k}">-</td></tr>`).join('\n    ')}
  </tbody></table></div>`;
    const title = esc(opts.title || 'Tread depth calculator');
    const help = opts.help || 'Measure in the main grooves near the inner edge, the middle and the outer edge of one tire. One reading is enough for the miles; all three are needed for the uneven-wear check.';
    const note = opts.note || '1/32 inch = 0.79375 mm. Miles left = (lowest reading - your minimum) ÷ your wear per mile so far. It is a straight-line estimate, not a safe distance: tires can wear faster later, and wet grip falls as tread wears. '
      + 'The starting numbers are an example, not an average. The wear bars in a passenger tire show at 1/16 inch, or 2/32 (FMVSS No. 139). State limits differ, so check your own.';
    const J = v => JSON.stringify(v).replace(/</g, '\\u003c');
    return h.calcSection(title, help, inner, note) + `
<script>
(function(){
  var LEVELS=${J(mins.map(o => o.value))},LIMIT=${limit},UNEVEN=${unevenAt},LLAB=${J(String(opts.limitLabel || 'the wear-bar depth'))},LNOTE=${J(String(opts.limitNote || ''))},CAUTION=${opts.cautionNote ? pos(opts.cautionAt, 0) : 0},CNOTE=${J(String(opts.cautionNote || ''))};
  var MM=0.79375;
  var calc=${trdCalc.toString()};
  function el(id){return document.getElementById(id);}
  function set(id,t){var e=el(id);if(e)e.textContent=t;}
  function show(id,on){var e=el(id);if(e)e.style.display=on?'':'none';}
  function grp(n){return String(Math.round(n)).replace(/\\B(?=(\\d{3})+(?!\\d))/g,',');}
  function trim(n,p){return String(Math.round(n*p)/p);}
  function dep(n){return trim(n,10)+'/32 in ('+(n*MM).toFixed(1)+' mm)';}
  function miles(n){if(n===null)return '-';if(n<=0)return '0 mi';if(n<100)return 'under 100 mi';return 'about '+grp(Math.floor(n/100+1e-6)*100)+' mi';}
  function mon(n){if(n===null)return '-';if(n<=0)return 'now';if(n<1)return 'under 1';if(n>120)return 'over 120';return String(Math.floor(n+1e-6));}
  function when(n){
    if(n===null)return '-';if(n<=0)return 'now';if(n<1)return 'within a month';if(n>120)return 'over 10 years';
    var w=Math.floor(n+1e-6),d=new Date(),M=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    d=new Date(d.getFullYear(),d.getMonth()+w,1);
    return M[d.getMonth()]+' '+d.getFullYear()+' ('+w+' mo)';
  }
  function val(id){var e=el(id);if(!e||!/\\S/.test(e.value))return null;var v=parseFloat(e.value);return isFinite(v)?v:NaN;}
  function unit(){return el('trd-unit').value==='mm'?'mm':'32';}
  function d(id){var v=val(id);return v===null?null:(unit()==='mm'?v/MM:v);}
  var last=unit(),DEPTHS=['trd-new','trd-a','trd-m','trd-b'];
  function swap(){
    var u=unit(),k,e,v,us;if(u===last)return;
    for(k=0;k<DEPTHS.length;k++){e=el(DEPTHS[k]);v=val(DEPTHS[k]);if(v!==null&&isFinite(v))e.value=u==='mm'?trim(v*MM,100):trim(v/MM,10);e.step=u==='mm'?'0.1':'0.5';}
    us=document.querySelectorAll?document.querySelectorAll('.trd-u'):[];for(k=0;k<us.length;k++)us[k].textContent=u==='mm'?'mm':'/32 in';
    last=u;
  }
  var PAT={middle:'The middle is lowest. Too much air wears the center first, so check the pressure against the door placard.',
    edges:'Both edges are lower than the middle. Too little air wears the shoulders first, so check the pressure against the door placard.',
    inner:'The inner edge is lowest. Wear on one edge can point to wheel alignment, so have it checked.',
    outer:'The outer edge is lowest. Wear on one edge can point to wheel alignment, so have it checked.',
    mixed:'Have the tire, its pressure and the alignment checked.'};
  function run(){
    swap();
    var min=parseFloat(el('trd-min').value),k,out=['left','date','rate','share','low','even'];
    var r=calc({now:[d('trd-a'),d('trd-m'),d('trd-b')],full:d('trd-new'),miles:val('trd-miles'),month:val('trd-month'),min:min,limit:LIMIT,unevenAt:UNEVEN,levels:LEVELS});
    for(k=0;k<out.length;k++)set('trd-'+out[k],'-');
    for(k=0;k<LEVELS.length;k++){set('trd-l'+k,'-');set('trd-t'+k,'-');}
    set('trd-wear','');set('trd-read','-');
    if(!r.ok){set('trd-verdict',r.error);show('trd-wear',false);return;}
    set('trd-low',dep(r.low));
    var v;
    if(r.atLimit)v='Worn out: your lowest reading, '+dep(r.low)+', is at or below '+trim(LIMIT,10)+'/32 in, '+LLAB+'. Replace this tire now.'+(LNOTE?' '+LNOTE:'');
    else if(r.atMin)v='Your lowest reading, '+dep(r.low)+', is at or below the '+trim(min,10)+'/32 in minimum you chose. Time to replace this tire.';
    else v='Your lowest reading, '+dep(r.low)+', is '+trim(r.low-min,10)+'/32 in above the '+trim(min,10)+'/32 in minimum you chose.';
    if(!r.atLimit&&CAUTION&&r.low<=CAUTION+0.05)v+=' '+CNOTE;
    set('trd-verdict',v);
    if(r.pattern&&r.pattern!=='even'){
      set('trd-even','Uneven by '+trim(r.spread,10)+'/32 in');
      set('trd-wear',(r.clear?'Clearly uneven wear: ':'Uneven wear: ')+'the three readings differ by '+trim(r.spread,10)+'/32 in ('+(r.spread*MM).toFixed(1)+' mm). '+PAT[r.pattern]);
      show('trd-wear',true);
    } else { set('trd-even',r.pattern==='even'?'Even':'-'); show('trd-wear',false); }
    if(r.share!==null)set('trd-share',Math.round(r.share*100)+'%');
    if(r.rate===null){set('trd-read',r.why);return;}
    set('trd-rate',r.rate.toFixed(2)+'/32 in ('+(r.rate*MM).toFixed(2)+' mm)');
    set('trd-left',miles(r.left));
    set('trd-date',when(r.months));
    for(k=0;k<r.levels.length;k++){set('trd-l'+k,r.levels[k].left<=0?'already there':miles(r.levels[k].left));set('trd-t'+k,r.levels[k].left<=0?'-':mon(r.levels[k].months));}
    var t='You have used '+trim(r.worn,10)+'/32 in, or one 32nd every '+grp(1000/r.rate)+' miles.';
    if(r.left>0){
      t+=' If your gauge is off by half a 32nd, the miles left run from '+(r.leftLo<=0?'none':grp(Math.floor(r.leftLo/100+1e-6)*100))+(r.leftHi===null?' upward':' to '+grp(Math.floor(r.leftHi/100+1e-6)*100))+'.';
      if(r.rough)t+=' With less than 2/32 in of wear so far, treat this as a rough guess and measure again later.';
      t+=' This is an estimate from your own wear, not a safe distance.';
    } else t+=' No miles are left to the minimum you chose.';
    set('trd-read',t);
  }
  var ids=['trd-unit','trd-new','trd-a','trd-m','trd-b','trd-miles','trd-month','trd-min'];
  for(var k=0;k<ids.length;k++){var e=el(ids[k]);if(e){e.addEventListener('input',run);e.addEventListener('change',run);}}
  run();
})();
</script>`;
  },
};
