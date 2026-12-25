// Power converter: kW, mechanical horsepower (hp), metric horsepower (PS) and electric horsepower in every
// direction, live, plus an optional EV picker that loads a motor figure into the kW box.
// Kind: power-converter. Element ids start with "pwc-". Contract: src/calculators/README.md.
// Pages set the defaults with calculatorOptions:
//   {"title", "from", "to", "value", "evs": [{"name", "kw"}], "help", "note",
//    "evLabel": label of the picker, "evNoun": what each entry is called in the messages (default "motor figure")}
// Factors: NIST SP 811 Appendix B.8: horsepower (550 ft.lbf/s) = 745.6999 W; horsepower (metric) = 735.4988 W;
// horsepower (electric) = 746 W.

var UNITS = {
  kw: { select: 'kW (kilowatts)', em: 'kW' },
  hp: { select: 'hp (mechanical horsepower)', em: 'hp' },
  ps: { select: 'PS (metric horsepower)', em: 'PS' },
  hpe: { select: 'electric horsepower (746 W)', em: 'hp (electric)' },
};
var ORDER = ['kw', 'hp', 'ps', 'hpe'];

// The pure math, in ES5. Its source text is copied into the page script (see render), so the
// function tested in node is the one that runs in the browser.
function pwcCalc(value, from, to) {
  var K = { kw: 1, hp: 0.7456999, ps: 0.7354988, hpe: 0.746 };   /* kW per unit, NIST SP 811 B.8 */
  if (typeof value !== 'number' || !isFinite(value) || value <= 0) return null;
  if (!K.hasOwnProperty(from) || !K.hasOwnProperty(to)) return null;
  var kw = value * K[from];
  if (!isFinite(kw)) return null;
  var r = { kw: kw, hp: kw / K.hp, ps: kw / K.ps, hpe: kw / K.hpe };
  r.from = from;
  r.to = to;
  r.out = r[to];
  r.factor = K[from] / K[to];
  return r;
}

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// Keep only well-formed picker entries: a non-empty name and a power above 0, in kW.
function cleanEvs(list) {
  if (!Array.isArray(list)) return [];
  return list.filter(e => e && typeof e.name === 'string' && e.name.trim() !== '' && typeof e.kw === 'number' && isFinite(e.kw) && e.kw > 0)
    .slice(0, 300).map(e => ({ name: e.name.trim(), kw: e.kw }));
}

module.exports = {
  title: 'Power converter',
  _calc: pwcCalc,
  _cleanEvs: cleanEvs,
  render(h, opts) {
    opts = opts || {};
    const from = UNITS[opts.from] ? opts.from : 'kw';
    let to = UNITS[opts.to] ? opts.to : 'hp';
    if (to === from) to = ORDER.find(u => u !== from);
    const title = esc(opts.title || 'Power converter');
    const value = (typeof opts.value === 'number' && isFinite(opts.value) && opts.value > 0) ? opts.value : 100;
    const evs = cleanEvs(opts.evs);
    const noun = String(opts.evNoun || 'motor figure').replace(/[<>&"'\\]/g, '');
    const picker = evs.length ? h.calcSelect('pwc-ev', esc(opts.evLabel || 'EV motor figure (optional, fills the kW box)'),
      [{ value: '', label: 'None: type your own number', selected: true }].concat(evs.map((e, i) => ({ value: String(i), label: esc(e.name) + ' (' + e.kw + ' kW)' })))) : '';
    const inner = `
  <div class="calc-grid">
    ${h.calcField('pwc-val', 'Power to convert', value, 'any', UNITS[from].em)}
    ${h.calcSelect('pwc-from', 'From unit', ORDER.map(u => ({ value: u, label: UNITS[u].select, selected: u === from })))}
    ${h.calcSelect('pwc-to', 'To unit', ORDER.map(u => ({ value: u, label: UNITS[u].select, selected: u === to })))}
    ${picker}
  </div>
  <div class="calc-results" aria-live="polite">
    ${h.calcOut('pwc-out', 'converted power')}
    ${ORDER.map(u => h.calcOut('pwc-' + u, UNITS[u].select)).join('\n    ')}
  </div>
  <p class="calc-help" id="pwc-eq" style="margin:1rem 0 0;color:var(--ink)">-</p>
  <p class="calc-help" id="pwc-msg" style="margin:.5rem 0 0;color:var(--ink)">-</p>`;
    const help = opts.help || 'Type a power figure, pick its unit and the unit you want. The result updates as you type, and the same power appears in every other unit.';
    const note = opts.note || 'Factors from NIST Special Publication 811, Appendix B.8: 1 hp (550 ft·lbf/s) = 745.6999 W, 1 metric horsepower (PS) = 735.4988 W '
      + 'and 1 electric horsepower = 746 W. So 1 kW = 1.341022 hp = 1.359622 PS. The starting value is an example. '
      + 'A motor rating converts exactly, but it is not always the output a maker advertises for the whole car.';
    // JSON for the page script; "<" is escaped so a name can never close the script tag.
    const evJson = JSON.stringify(evs).replace(/</g, '\\u003c');
    return h.calcSection(title, help, inner, note) + `
<script>
(function(){
  var EM=${JSON.stringify(Object.fromEntries(ORDER.map(u => [u, UNITS[u].em])))};
  var ORDER=${JSON.stringify(ORDER)};
  var EVS=${evJson};
  var NOUN=${JSON.stringify(noun)};
  var calc=${pwcCalc.toString()};
  function el(id){return document.getElementById(id);}
  function num(id){var e=el(id);if(!e)return NaN;var s=e.value;if(s===''||s===null)return NaN;var n=parseFloat(s);return isFinite(n)?n:NaN;}
  function set(id,t){var e=el(id);if(e)e.textContent=t;}
  function lab(id,t){var e=el(id);if(!e||!e.parentNode)return;var s=e.parentNode.querySelector('.calc-lab');if(s)s.textContent=t;}
  function dec(n){var a=Math.abs(n);return a>=100?1:(a>=10?2:(a>=1?3:4));}
  function grp(n,d){var s=Math.abs(n).toFixed(d),p=s.split('.');p[0]=p[0].replace(/\\B(?=(\\d{3})+(?!\\d))/g,',');return p.join('.');}
  function fmt(n,u){return grp(n,dec(n))+' '+EM[u];}
  function sig(n){return String(parseFloat(n.toPrecision(7)));}
  function plain(n){return String(parseFloat(n.toPrecision(10)));}
  function unitLabel(id,u){var e=el(id);if(!e||!e.parentNode)return;var em=e.parentNode.getElementsByTagName('em');if(em.length)em[0].textContent=EM[u];}
  function blank(){
    var ids=['pwc-out','pwc-kw','pwc-hp','pwc-ps','pwc-hpe','pwc-eq'];
    for(var i=0;i<ids.length;i++)set(ids[i],'-');
  }
  function picked(){var p=el('pwc-ev');if(!p||p.value==='')return null;var i=parseInt(p.value,10);return (i>=0&&i<EVS.length)?EVS[i]:null;}
  function run(){
    var f=el('pwc-from').value,t=el('pwc-to').value,i,u;
    unitLabel('pwc-val',f);
    for(i=0;i<ORDER.length;i++){u=el('pwc-'+ORDER[i]);if(u&&u.parentNode)u.parentNode.style.display=(ORDER[i]===f||ORDER[i]===t)?'none':'';}
    lab('pwc-out','converted power, in '+EM[t]);
    var v=num('pwc-val'),r=calc(v,f,t),ev=picked();
    if(!r){blank();set('pwc-msg',EVS.length?'Enter a power above 0, or pick an EV from the list.':'Enter a power above 0.');return;}
    set('pwc-out',fmt(r.out,t));
    for(i=0;i<ORDER.length;i++)set('pwc-'+ORDER[i],fmt(r[ORDER[i]],ORDER[i]));
    set('pwc-eq',plain(v)+' '+EM[f]+' \\u00d7 '+sig(r.factor)+' = '+fmt(r.out,t));
    if(ev&&f==='kw'&&v===ev.kw){
      set('pwc-msg',ev.name+': '+plain(ev.kw)+' kW is '+fmt(r.hp,'hp')+' or '+fmt(r.ps,'ps')+'. This is the '+NOUN+' in the list, which can differ from the output the maker advertises.');
    } else {
      set('pwc-msg',EVS.length?'Pick an EV to load its '+NOUN+' in kW, or type any number.':'1 kW = 1.341022 hp = 1.359622 PS.');
    }
  }
  /* Picking the same unit on both sides swaps the two, so one click reverses the direction. */
  var prevF=el('pwc-from').value,prevT=el('pwc-to').value;
  el('pwc-from').addEventListener('change',function(){if(el('pwc-from').value===el('pwc-to').value)el('pwc-to').value=prevF;prevF=el('pwc-from').value;prevT=el('pwc-to').value;});
  el('pwc-to').addEventListener('change',function(){if(el('pwc-to').value===el('pwc-from').value)el('pwc-from').value=prevT;prevF=el('pwc-from').value;prevT=el('pwc-to').value;});
  /* The EV picker loads its kW figure; typing a new number clears the pick. */
  var pk=el('pwc-ev');
  if(pk)pk.addEventListener('change',function(){var ev=picked();if(!ev)return;
    el('pwc-from').value='kw';if(el('pwc-to').value==='kw')el('pwc-to').value='hp';prevF='kw';prevT=el('pwc-to').value;
    el('pwc-val').value=String(ev.kw);});
  el('pwc-val').addEventListener('input',function(){var ev=picked();if(ev&&!(el('pwc-from').value==='kw'&&num('pwc-val')===ev.kw))pk.value='';});
  var ids=['pwc-val','pwc-from','pwc-to','pwc-ev'];
  for(var k=0;k<ids.length;k++){var e=el(ids[k]);if(e){e.addEventListener('input',run);e.addEventListener('change',run);}}
  run();
})();
</script>`;
  },
};
