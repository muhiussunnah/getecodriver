// Fuel economy converter: US MPG, UK MPG, L/100 km and km/L, plus fuel used per 1,000 miles/km and
// the fuel a second car saves over 10,000 miles. Pages pick the default units with calculatorOptions
// {"from": "mpg-us", "to": "l100km" | "kml", "title": "..."}.
// Constants: NIST SP 811 Appendix B.8 and NIST Handbook 44 Appendix C (1 US gal = 3.785411784 L,
// 1 imperial gal = 4.54609 L, 1 mi = 1.609344 km).

var UNITS = {
  'mpg-us': { select: 'US MPG (miles per US gallon)', em: 'MPG (US)', tile: 'US MPG (miles per US gallon)' },
  'mpg-uk': { select: 'UK MPG (miles per imperial gallon)', em: 'MPG (UK)', tile: 'UK MPG (miles per imperial gallon)' },
  'l100km': { select: 'L/100 km (liters per 100 km)', em: 'L/100 km', tile: 'L/100 km (liters per 100 km)' },
  'kml': { select: 'km/L (kilometers per liter)', em: 'km/L', tile: 'km/L (kilometers per liter)' },
};
var ORDER = ['mpg-us', 'mpg-uk', 'l100km', 'kml'];

// The pure math. Written in ES5 because its source is copied into the page script (see render),
// so the function tested in node is the same one that runs in the browser.
function fecCalc(value, unit, compare, price) {
  var USGAL = 3.785411784, IMPGAL = 4.54609, MILE = 1.609344;
  var KML = MILE / USGAL; /* km/L per US MPG, 0.4251437 */
  function usMpg(v, u) {
    if (typeof v !== 'number' || !isFinite(v) || v <= 0) return null;
    if (u === 'mpg-us') return v;
    if (u === 'mpg-uk') return v * USGAL / IMPGAL;
    if (u === 'l100km') return 100 / (v * KML);
    if (u === 'kml') return v / KML;
    return null;
  }
  var us = usMpg(value, unit);
  if (us === null) return null;
  var out = {
    'mpg-us': us,
    'mpg-uk': us * IMPGAL / USGAL,
    'l100km': 100 / (us * KML),
    'kml': us * KML,
    galPer1000mi: 1000 / us,
    litersPer1000km: 1000 / (us * KML),
    cmp: null
  };
  var us2 = usMpg(compare, unit);
  if (us2 !== null) {
    var gal1 = 10000 / us, gal2 = 10000 / us2;
    var saved = gal1 - gal2;
    out.cmp = {
      galSaved10000mi: saved,
      costSaved10000mi: (typeof price === 'number' && isFinite(price) && price > 0) ? saved * price : null,
      litersSaved10000km: 100 * (out.l100km - 100 / (us2 * KML)),
      pctLessFuel: 100 * saved / gal1
    };
  }
  return out;
}

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

module.exports = {
  title: 'Fuel economy converter',
  _calc: fecCalc,
  render(h, opts) {
    opts = opts || {};
    const from = UNITS[opts.from] ? opts.from : 'mpg-us';
    let to = UNITS[opts.to] ? opts.to : 'l100km';
    if (to === from) to = ORDER.find(u => u !== from);
    const title = esc(opts.title || 'Fuel economy converter');
    const tiles = [to].concat(ORDER.filter(u => u !== to));
    const inner = `
  <div class="calc-grid">
    ${h.calcField('fec-val', 'Fuel economy to convert', 25.5, '0.1', UNITS[from].em)}
    ${h.calcSelect('fec-from', 'Unit of that number', ORDER.map(u => ({ value: u, label: UNITS[u].select, selected: u === from })))}
  </div>
  <div class="calc-results" aria-live="polite">
    ${tiles.map(u => h.calcOut('fec-' + u, UNITS[u].tile)).join('\n    ')}
    ${h.calcOut('fec-g1000', 'US gallons burned per 1,000 miles')}
    ${h.calcOut('fec-l1000', 'liters burned per 1,000 km')}
  </div>
  <p class="calc-help" style="margin-top:1.3rem"><b>Compare two cars.</b> Enter a second rating in the same unit. The tool shows the fuel the second car saves over 10,000 miles; a minus sign means it uses more.</p>
  <div class="calc-grid">
    ${h.calcField('fec-cmp', 'Second car, same unit', 30, '0.1', UNITS[from].em)}
    ${h.calcField('fec-price', 'Gas price', 3.10, '0.01', '$/gal')}
  </div>
  <div class="calc-results" aria-live="polite">
    ${h.calcOut('fec-sg', 'US gallons saved per 10,000 miles')}
    ${h.calcOut('fec-sd', 'fuel cost saved per 10,000 miles')}
    ${h.calcOut('fec-sl', 'liters saved per 10,000 km')}
    ${h.calcOut('fec-sp', 'less fuel per mile (%)')}
  </div>`;
    const help = 'Type a fuel economy number, pick its unit, and read it in every other unit at once. L/100 km and gallons per 1,000 miles rise in step with the fuel you burn; MPG and km/L do not.';
    const note = 'Constants from NIST (SP 811 and Handbook 44): 1 US gallon = 3.785411784 L, 1 imperial gallon = 4.54609 L, 1 mile = 1.609344 km. So L/100 km = 235.215 ÷ US MPG = 282.481 ÷ UK MPG, and km/L = US MPG × 0.425144. Default 25.5 MPG: EPA real-world average for model year 2024 new vehicles without plug-ins (27.2 MPG minus 1.7, our arithmetic). The 30 MPG second car is an example. Gas price: 2025 US average for regular, $3.10 a gallon (EIA). Savings assume both cars drive the same 10,000 miles and get their rated economy; real-world use varies.';
    return h.calcSection(title, help, inner, note) + `
<script>
(function(){
  var UNITS=${JSON.stringify(Object.fromEntries(ORDER.map(u => [u, UNITS[u].em])))};
  var ORDER=${JSON.stringify(ORDER)};
  ${fecCalc.toString()}
  function el(id){return document.getElementById(id);}
  function num(id){var s=el(id).value;if(s===''||s===null)return NaN;var n=parseFloat(s);return isFinite(n)?n:NaN;}
  function set(id,t){var e=el(id);if(e)e.textContent=t;}
  function grp(n,d){var s=Math.abs(n).toFixed(d),p=s.split('.');p[0]=p[0].replace(/\\B(?=(\\d{3})+(?!\\d))/g,',');return (n<0&&parseFloat(s)!==0?'-':'')+p.join('.');}
  function money(n){var s=grp(Math.abs(n),0);return (n<0&&s!=='0'?'-$':'$')+s;}
  function unitLabel(id,u){var e=el(id);if(!e||!e.parentNode)return;var em=e.parentNode.getElementsByTagName('em');if(em.length)em[0].textContent=UNITS[u];}
  var DEC={'mpg-us':1,'mpg-uk':1,'l100km':2,'kml':2};
  function run(){
    var u=el('fec-from').value,r=fecCalc(num('fec-val'),u,num('fec-cmp'),num('fec-price')),i;
    unitLabel('fec-val',u);unitLabel('fec-cmp',u);
    for(i=0;i<ORDER.length;i++){
      var t=el('fec-'+ORDER[i]);
      if(t&&t.parentNode)t.parentNode.style.display=(ORDER[i]===u)?'none':'';
      set('fec-'+ORDER[i],r?grp(r[ORDER[i]],DEC[ORDER[i]]):'-');
    }
    set('fec-g1000',r?grp(r.galPer1000mi,1)+' gal':'-');
    set('fec-l1000',r?grp(r.litersPer1000km,1)+' L':'-');
    var c=r&&r.cmp;
    set('fec-sg',c?grp(c.galSaved10000mi,1)+' gal':'-');
    set('fec-sd',c&&c.costSaved10000mi!==null?money(c.costSaved10000mi):'-');
    set('fec-sl',c?grp(c.litersSaved10000km,1)+' L':'-');
    set('fec-sp',c?grp(c.pctLessFuel,1)+'%':'-');
  }
  /* Switching the unit keeps the second car the same car: convert its number into the new unit. */
  var prevU=el('fec-from').value;
  el('fec-from').addEventListener('change',function(){var u=el('fec-from').value,c=fecCalc(num('fec-cmp'),prevU,NaN,NaN);if(c&&u!==prevU)el('fec-cmp').value=parseFloat(c[u].toFixed(DEC[u]));prevU=u;});
  var ids=['fec-val','fec-from','fec-cmp','fec-price'];
  for(var k=0;k<ids.length;k++){el(ids[k]).addEventListener('input',run);el(ids[k]).addEventListener('change',run);}
  run();
})();
</script>`;
  },
};
