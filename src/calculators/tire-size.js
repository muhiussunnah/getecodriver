// Tire size comparison: two sizes side by side (diameter, width, sidewall, circumference, turns per
// mile), the speedometer and odometer error of the swap, and MPG corrected for that error.
// Kind: tire-size. Element ids start with "tsz-". Contract: src/calculators/README.md.
// Shared module: pages set everything page-specific with calculatorOptions:
//   {"title", "help", "note",
//    "sizeA", "sizeB"   sizes the tool opens with, metric or inch, e.g. "265/70R17", "35x12.50R17",
//    "speed"            speedometer reading in mph (default 65),
//    "miles"            miles shown by the odometer or trip meter (default 300),
//    "gallons"          gallons bought for those miles (default 15),
//    "before"           optional MPG on the original tires; splits the drop into odometer and real loss,
//    "limitPct"         size-change guideline in percent, e.g. 3; leave out for no verdict,
//    "limitLabel"       whose guideline it is, e.g. "Bridgestone's guideline",
//    "inchAllowance"    inches taken off the printed diameter of inch sizes such as 35x12.50R17
//                       (default 0 = trust the printed number); the page that passes it must source it,
//    "revsFactor"       optional factor from circle math to maker-listed revolutions per mile,
//                       e.g. 1.03; adds a table row; the page that passes it must source it,
//    "speeds"           speedometer readings for the small table (default [35, 45, 55, 65, 75])}
//
// Math: metric diameter = wheel + 2 x width x aspect / 100 / 25.4 (inches). Inch sizes print the
// diameter first. Ratio r = new diameter / original diameter. A car that counts wheel turns for the
// original tire shows speed and distance that are 1/r of the true value, so true speed = shown x r,
// true miles = shown x r and true MPG = shown MPG x r. Sizes are nominal, not measurements.

// Reads one size. Returns {ok:false, error} or {ok:true, kind, dia, width, side, rim, ...} in inches.
function tszParse(text, allowance) {
  function bad(m) { return { ok: false, error: m }; }
  if (text === null || text === undefined) return bad('empty');
  var s = String(text).toUpperCase().replace(/[\u2010-\u2015]/g, '-').replace(/["\u201d\u2033]/g, '').replace(/\u00d7/g, 'X').replace(/\s+/g, ' ').replace(/^ | $/g, '');
  if (!s) return bad('empty');
  if (s.length > 40) return bad('that is longer than a tire size. Type only the size, for example 265/70R17.');
  var r = { ok: true }, m;
  m = /^(P|LT|ST|T|HL)? ?(\d{3}) ?[\/ -] ?(\d{2,3}) ?[\/ -]? ?(?:ZR|RF|R|D|B)? ?F? ?(\d{2}(?:\.5)?)(?![\d.])/.exec(s);
  if (m) {
    r.kind = 'metric';
    r.mm = parseInt(m[2], 10);
    r.aspect = parseInt(m[3], 10);
    r.rim = parseFloat(m[4]);
    if (r.mm < 105 || r.mm > 455) return bad('a width of ' + r.mm + ' mm is outside the 105 to 455 range road tires use. Check the first number.');
    if (r.aspect < 20 || r.aspect > 100) return bad('a height of ' + r.aspect + '% is outside the 20 to 100 range. Check the number after the slash.');
    if (r.rim < 10 || r.rim > 30) return bad('a ' + r.rim + '-inch wheel is outside the 10 to 30 inch range. Check the number after the R.');
    r.width = r.mm / 25.4;
    r.side = r.mm * r.aspect / 100 / 25.4;
    r.dia = r.rim + 2 * r.side;
    r.label = r.mm + '/' + r.aspect + 'R' + r.rim;
    return r;
  }
  m = /^(LT)? ?(\d{2}(?:\.\d{1,2})?) ?X ?(\d{1,2}(?:\.\d{1,2})?) ?[X\/-]? ?(?:ZR|R|D|B)? ?(\d{2}(?:\.5)?)(?![\d.])/.exec(s);
  if (m) {
    r.kind = 'inch';
    r.printed = parseFloat(m[2]);
    r.width = parseFloat(m[3]);
    r.rim = parseFloat(m[4]);
    r.dia = r.printed - (allowance > 0 ? allowance : 0);
    if (r.rim < 10 || r.rim > 30 || r.printed > 60 || r.width < 4 || r.dia <= r.rim + 1) return bad('that inch size does not add up. Check the diameter, the width and the wheel size, as in 35x12.50R17.');
    r.side = (r.dia - r.rim) / 2;
    r.label = m[2] + 'x' + m[3] + 'R' + r.rim;
    return r;
  }
  return bad('that does not read as a tire size. Use width / height R wheel, such as 265/70R17, or an inch size such as 35x12.50R17.');
}

// The comparison. a and b are parsed sizes; diaA and diaB are optional maker diameters in inches.
// d = {speed, miles, gallons, before, revsFactor, limitPct}. Missing or bad numbers give null parts.
function tszCalc(a, b, diaA, diaB, d) {
  function num(n) { return typeof n === 'number' && isFinite(n); }
  function pos(n) { return num(n) && n > 0; }
  var MILE = 63360; /* inches in a mile */
  function tire(t, own) {
    var use = num(own) && own > t.rim + 1 && own <= 60;
    var dia = use ? own : t.dia;
    var c = Math.PI * dia;
    return { dia: dia, own: use, width: t.width, side: (dia - t.rim) / 2, rim: t.rim, circ: c, revs: MILE / c, listed: pos(d.revsFactor) ? MILE / c * d.revsFactor : null };
  }
  if (!a || !b || !a.ok || !b.ok) return null;
  var A = tire(a, diaA), B = tire(b, diaB), r = B.dia / A.dia;
  var o = { a: A, b: B, ratio: r, pct: (r - 1) * 100, reads: (1 / r - 1) * 100, sameRim: a.rim === b.rim };
  o.over = pos(d.limitPct) ? Math.abs(o.pct) > d.limitPct : null;
  o.speed = num(d.speed) && d.speed >= 0 && d.speed <= 300 ? d.speed * r : null;
  o.miles = pos(d.miles) ? d.miles * r : null;
  o.shown = null; o.mpg = null; o.split = null;
  if (pos(d.miles) && pos(d.gallons)) {
    o.shown = d.miles / d.gallons;
    o.mpg = o.shown * r;
    if (pos(d.before)) {
      /* drop on the display = part the odometer hides + part the car really lost */
      var s = { drop: d.before - o.shown, odo: o.mpg - o.shown, real: d.before - o.mpg };
      s.share = s.drop > 0 && s.odo >= 0 && s.real >= 0 ? s.odo / s.drop * 100 : null;
      o.split = s;
    }
  }
  return o;
}

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

module.exports = {
  title: 'Tire size comparison calculator',
  _parse: tszParse,
  _calc: tszCalc,
  render(h, opts) {
    opts = opts || {};
    const pos = (v, d) => (typeof v === 'number' && isFinite(v) && v > 0) ? v : d;
    const title = esc(opts.title || 'Tire size comparison calculator');
    const allow = pos(opts.inchAllowance, 0);
    const factor = pos(opts.revsFactor, 0);
    const limit = pos(opts.limitPct, 0);
    const limitLabel = String(opts.limitLabel || 'the guideline');
    const speeds = (Array.isArray(opts.speeds) ? opts.speeds.filter(v => pos(v, 0)) : []).slice(0, 8);
    const list = speeds.length ? speeds : [35, 45, 55, 65, 75];
    const text = (id, label, value, ph) => `<label class="calc-field" for="${id}"><span>${label}</span><span class="calc-input"><input id="${id}" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="40" value="${esc(value)}" placeholder="${esc(ph)}"></span></label>`;
    const row = (label, id) => `<tr><td>${label}</td><td id="tsz-${id}-a">-</td><td id="tsz-${id}-b">-</td><td id="tsz-${id}-d">-</td></tr>`;
    const inner = `
  <div class="calc-grid">
    ${text('tsz-a', 'Original tire size', opts.sizeA || '265/70R17', '265/70R17')}
    ${text('tsz-b', 'New tire size', opts.sizeB || '285/70R17', '35x12.50R17')}
    ${h.calcField('tsz-speed', 'Speedometer shows', pos(opts.speed, 65), '1', 'mph')}
    ${h.calcField('tsz-miles', 'Odometer miles on the new tires', pos(opts.miles, 300), '0.1', 'mi')}
    ${h.calcField('tsz-gal', 'Gallons used for those miles', pos(opts.gallons, 15), '0.001', 'gal')}
    ${h.calcField('tsz-before', 'MPG on the original tires (optional)', pos(opts.before, ''), '0.1', 'mpg')}
    ${h.calcField('tsz-da', 'Maker\'s diameter, original (optional)', '', '0.01', 'in')}
    ${h.calcField('tsz-db', 'Maker\'s diameter, new (optional)', '', '0.01', 'in')}
  </div>
  <p class="calc-help" id="tsz-err" role="alert" style="margin:1rem 0 0;color:var(--ink);font-weight:600;display:none"></p>
  <div class="calc-results" aria-live="polite">
    ${h.calcOut('tsz-pct', 'change in overall diameter')}
    ${h.calcOut('tsz-true', 'true speed')}
    ${h.calcOut('tsz-tmiles', 'true miles driven')}
    ${h.calcOut('tsz-shown', 'MPG from the odometer')}
    ${h.calcOut('tsz-mpg', 'corrected MPG')}
  </div>
  <p class="calc-help" id="tsz-verdict" style="margin:1rem 0 0;color:var(--ink);font-weight:600">-</p>
  <p class="calc-help" id="tsz-split" style="margin:.6rem 0 0;color:var(--ink)"></p>
  <div class="calc-table-wrap"><table><thead><tr><th>Measure</th><th id="tsz-ha">Original</th><th id="tsz-hb">New</th><th>Difference</th></tr></thead><tbody>
    ${row('Overall diameter', 'dia')}
    ${row('Width', 'wid')}
    ${row('Sidewall height', 'side')}
    ${row('Circumference', 'circ')}
    ${row('Turns per mile, circle math', 'rev')}
    ${factor ? row('Turns per mile as makers list them (estimate)', 'lst') : ''}
  </tbody></table></div>
  <div class="calc-table-wrap"><table><thead><tr><th>Speedometer shows</th>${list.map(v => `<th>${v} mph</th>`).join('')}</tr></thead><tbody>
    <tr><td>True speed</td>${list.map((v, i) => `<td id="tsz-s${i}">-</td>`).join('')}</tr>
  </tbody></table></div>`;
    const help = opts.help || 'Type the size on your original tire and the size you are comparing. Metric sizes (265/70R17) and inch sizes (35x12.50R17) both work.';
    const note = opts.note || 'Diameters come from the size code: wheel + 2 × width × height %, or the first number of an inch size. They are nominal, not measured; type the maker\'s diameter to replace them. '
      + 'The speed, distance and MPG results assume a speedometer that was exact on the original tires and has not been recalibrated. The starting miles and gallons are examples. '
      + 'Follow the tire size, load and pressure on your door placard.';
    return h.calcSection(title, help, inner, note) + `
<script>
(function(){
  var ALLOW=${allow},FACTOR=${factor},LIMIT=${limit},WHO=${JSON.stringify(limitLabel).replace(/</g, '\\u003c')},SPEEDS=${JSON.stringify(list)};
  var parse=${tszParse.toString()};
  var calc=${tszCalc.toString()};
  function el(id){return document.getElementById(id);}
  function set(id,t){var e=el(id);if(e)e.textContent=t;}
  function num(id){var e=el(id);if(!e||e.value==='')return NaN;var n=parseFloat(e.value);return isFinite(n)?n:NaN;}
  function lab(id,t){var e=el(id);if(!e||!e.parentNode)return;var s=e.parentNode.querySelector('.calc-lab');if(s)s.textContent=t;}
  function grp(n,d){var s=Math.abs(n).toFixed(d),p=s.split('.');p[0]=p[0].replace(/\\B(?=(\\d{3})+(?!\\d))/g,',');return p.join('.');}
  function sgn(n,d){var z=parseFloat(Math.abs(n).toFixed(d))===0;return (z?'':(n>0?'+':'\\u2212'))+grp(n,d);}
  function row(id,x,y,d,u,pct){set('tsz-'+id+'-a',grp(x,d)+u);set('tsz-'+id+'-b',grp(y,d)+u);set('tsz-'+id+'-d',sgn(parseFloat(y.toFixed(d))-parseFloat(x.toFixed(d)),d)+u+(pct?' ('+sgn((y/x-1)*100,1)+'%)':''));}
  function blank(){
    var ids=['pct','true','tmiles','shown','mpg','verdict'],i,k,t=['dia','wid','side','circ','rev','lst'],c=['a','b','d'];
    for(i=0;i<ids.length;i++)set('tsz-'+ids[i],'-');
    for(i=0;i<t.length;i++)for(k=0;k<3;k++)set('tsz-'+t[i]+'-'+c[k],'-');
    for(i=0;i<SPEEDS.length;i++)set('tsz-s'+i,'-');
    set('tsz-split','');set('tsz-ha','Original');set('tsz-hb','New');
  }
  function err(m){set('tsz-err',m);var e=el('tsz-err');if(e)e.style.display=m?'':'none';}
  function run(){
    var a=parse(el('tsz-a').value,ALLOW),b=parse(el('tsz-b').value,ALLOW);
    lab('tsz-true','true speed at '+(isNaN(num('tsz-speed'))?'that reading':num('tsz-speed')+' mph shown'));
    if(!a.ok||!b.ok){
      blank();
      var w=!a.ok?a:b,n=!a.ok?'Original size: ':'New size: ';
      err(w.error==='empty'?'Type both tire sizes to compare them.':n+w.error);return;
    }
    err('');
    var before=num('tsz-before');
    var o=calc(a,b,num('tsz-da'),num('tsz-db'),{speed:num('tsz-speed'),miles:num('tsz-miles'),gallons:num('tsz-gal'),before:before,revsFactor:FACTOR,limitPct:LIMIT});
    set('tsz-pct',sgn(o.pct,1)+'%');
    set('tsz-true',o.speed===null?'-':o.speed.toFixed(1)+' mph');
    set('tsz-tmiles',o.miles===null?'-':grp(o.miles,1)+' mi');
    set('tsz-shown',o.shown===null?'-':o.shown.toFixed(1)+' MPG');
    set('tsz-mpg',o.mpg===null?'-':o.mpg.toFixed(1)+' MPG');
    set('tsz-ha',a.label+(o.a.own?' (maker\\u2019s diameter)':''));set('tsz-hb',b.label+(o.b.own?' (maker\\u2019s diameter)':''));
    row('dia',o.a.dia,o.b.dia,2,' in',1);row('wid',o.a.width,o.b.width,1,' in',0);row('side',o.a.side,o.b.side,1,' in',0);
    row('circ',o.a.circ,o.b.circ,1,' in',1);row('rev',o.a.revs,o.b.revs,0,'',1);
    if(FACTOR)row('lst',o.a.listed,o.b.listed,0,'',1);
    for(var i=0;i<SPEEDS.length;i++)set('tsz-s'+i,(SPEEDS[i]*o.ratio).toFixed(1)+' mph');
    var p=grp(o.reads,1),same=parseFloat(Math.abs(o.pct).toFixed(1))===0,v;
    if(same)v='Same diameter to a tenth of a percent, so the speedometer and odometer stay as they were.';
    else {
      v=o.pct>0?'The new tire is taller, so the speedometer and odometer read '+p+'% low.':'The new tire is shorter, so the speedometer and odometer read '+p+'% high.';
      if(o.over!==null)v+=' That is '+(o.over?'outside':'within')+' '+WHO+' of \\u00b1'+LIMIT+'%.';
    }
    if(!o.sameRim)v+=' The two sizes need different wheels.';
    set('tsz-verdict',v);
    var t='',s=o.split;
    if(s){
      /* rounded parts, so the sentence adds up with the tiles */
      var f=function(n){return grp(n,1)+' MPG';},R1=function(n){return parseFloat(n.toFixed(1));};
      if(s.share!==null){s={share:s.share,drop:R1(before-R1(o.shown)),odo:R1(o.mpg)-R1(o.shown)};s.real=s.drop-s.odo;}
      if(s.share!==null)t='The odometer shows a drop of '+f(s.drop)+' from '+before+' MPG. The odometer error is '+f(s.odo)+' of it ('+Math.round(s.share)+'%), and the real loss is '+f(s.real)+' ('+(100-Math.round(s.share))+'%).';
      else if(s.real<0&&s.drop>0)t='The odometer shows a drop of '+f(s.drop)+' from '+before+' MPG, but the corrected figure is not below your old one. On these numbers the whole drop is odometer error.';
      else if(s.odo<0&&s.real>0)t='The shorter tire makes the odometer count extra miles. It hides '+f(s.odo)+' of a real loss of '+f(s.real)+'.';
      else t='The corrected figure is not below your old MPG, so there is no drop to explain.';
    }
    set('tsz-split',t);
  }
  var ids=['tsz-a','tsz-b','tsz-speed','tsz-miles','tsz-gal','tsz-before','tsz-da','tsz-db'];
  for(var k=0;k<ids.length;k++){var e=el(ids[k]);if(e){e.addEventListener('input',run);e.addEventListener('change',run);}}
  run();
})();
</script>`;
  },
};
