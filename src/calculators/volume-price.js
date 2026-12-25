// Fuel volume and price converter: US gallons, imperial gallons and liters in every direction, plus a
// pump price per US gallon, imperial gallon or liter turned into the other two and into the cost of the
// amount typed. An optional exchange rate, typed by the reader, carries the price into or out of US dollars.
// Kind: volume-price. Element ids start with "vpc-". Contract: src/calculators/README.md.
// Pages set everything with calculatorOptions (all optional):
//   title       heading and /calculators/ label (default "Gallons to liters converter")
//   help, note  the line under the title and the small print (sources of the defaults)
//   from, to    "usgal" | "impgal" | "l" (defaults "usgal" and "l")
//   value       starting amount in the "from" unit, a positive number (default 10)
//   price       starting pump price, a positive number (default: empty box)
//   per         what the price is for: "usgal" | "impgal" | "l" | "cl" (cents per liter) (default "usgal")
//   currency    "usd" | "other": the currency the starting price is in (default "usd")
//   rate        starting exchange rate, units of the other currency per 1 US dollar (default: empty box)
//   otherName   name of the other currency in the results (default "the other currency")
//   tanks       [{name, value, unit?, note?, source?}] fills the amount box; leave it out to hide the list.
//               unit is "usgal" (default), "impgal" or "l"; note and source are plain text.
//   tanksLabel, tanksHelp     label of the tank list and the sentence above it
//   prices      [{name, price, per?, currency?, rate?, source?}] fills the price boxes; leave it out to hide it.
//   pricesLabel, pricesHelp   label of the price list and the sentence above it
// Factors: NIST Handbook 44 Appendix C (1 US gallon = 3.785411784 L, 231 cubic inches exactly) and
// NIST SP 811 Appendix B.8 (1 imperial gallon = 4.54609 L).

var UNITS = {
  usgal: { select: 'US gallons', em: 'US gal' },
  impgal: { select: 'Imperial (UK) gallons', em: 'imp gal' },
  l: { select: 'Liters', em: 'L' },
};
var ORDER = ['usgal', 'impgal', 'l'];
var PER = { usgal: 'US gallon', impgal: 'imperial (UK) gallon', l: 'liter', cl: 'liter, in cents' };
var PER_ORDER = ['usgal', 'l', 'cl', 'impgal'];

// The pure math, in ES5. Its source text is copied into the page script (see render), so the
// function tested in node is the one that runs in the browser.
// Returns {vol, price}. vol is null when the amount or a unit is bad; price is null when the price,
// its unit or a typed rate is bad. rate may be null (left empty).
function vpcCalc(value, from, to, price, per, cur, rate) {
  var K = { usgal: 3.785411784, impgal: 4.54609, l: 1 };   /* liters per unit, NIST */
  function pos(n) { return typeof n === 'number' && isFinite(n) && n > 0; }
  var r = { vol: null, price: null }, liters = null;
  if (pos(value) && K.hasOwnProperty(from) && K.hasOwnProperty(to)) {
    liters = value * K[from];
    r.vol = { usgal: liters / K.usgal, impgal: liters / K.impgal, l: liters, factor: K[from] / K[to], out: liters / K[to] };
  }
  if (!pos(price) || !(per === 'cl' || K.hasOwnProperty(per)) || !(rate === null || pos(rate))) return r;
  var perL = per === 'cl' ? price / 100 : price / K[per];   /* typed currency per liter */
  function set(x) { return { l: x, usgal: x * K.usgal, impgal: x * K.impgal, cost: liters === null ? null : x * liters }; }
  r.price = { typed: set(perL), other: null };
  if (rate !== null) r.price.other = set(cur === 'other' ? perL / rate : perL * rate);
  return r;
}

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function pos(n) { return typeof n === 'number' && isFinite(n) && n > 0; }
function txt(s) { return s === undefined || s === null ? '' : String(s); }

module.exports = {
  title: 'Gallons to liters converter',
  _calc: vpcCalc,
  render(h, opts) {
    opts = opts || {};
    const from = UNITS[opts.from] ? opts.from : 'usgal';
    let to = UNITS[opts.to] ? opts.to : 'l';
    if (to === from) to = ORDER.find(u => u !== from);
    const value = pos(opts.value) ? opts.value : 10;
    const price = pos(opts.price) ? opts.price : '';
    const per = PER[opts.per] ? opts.per : 'usgal';
    const cur = opts.currency === 'other' ? 'other' : 'usd';
    const rate = pos(opts.rate) ? opts.rate : '';
    const otherName = txt(opts.otherName) || 'the other currency';
    const tanks = (Array.isArray(opts.tanks) ? opts.tanks : [])
      .filter(t => t && t.name && pos(t.value))
      .map(t => ({ n: txt(t.name), v: t.value, u: UNITS[t.unit] ? t.unit : 'usgal', t: txt(t.note), s: txt(t.source) }));
    const prices = (Array.isArray(opts.prices) ? opts.prices : [])
      .filter(p => p && p.name && pos(p.price))
      .map(p => ({ n: txt(p.name), v: p.price, u: PER[p.per] ? p.per : 'usgal', c: p.currency === 'other' ? 'other' : 'usd', r: pos(p.rate) ? p.rate : '', s: txt(p.source) }));
    const title = esc(opts.title || 'Gallons to liters converter');
    const help = opts.help || 'Type an amount and pick its unit. Add a pump price to see it per liter, per gallon and for the whole amount.';
    const note = opts.note || 'One US gallon is 3.785411784 liters (NIST Handbook 44) and one imperial gallon is 4.54609 liters (NIST SP 811). '
      + 'The starting amount is an example. Exchange rates move daily, so type a current one if you use that box.';
    const list = (id, label, text, items) => `
  <p class="calc-help" style="margin-top:1.3rem">${text}</p>
  <div class="calc-grid">
    ${h.calcSelect(id, esc(label), [{ value: '', label: 'Pick from the list', selected: true }].concat(items.map((t, i) => ({ value: String(i), label: esc(t.n) }))))}
  </div>
  <p class="calc-help" id="${id}msg" aria-live="polite" style="margin:1rem 0 0;color:var(--ink)">-</p>`;
    const inner = `
  <div class="calc-grid">
    ${h.calcField('vpc-val', 'Amount of fuel', value, 'any', UNITS[from].em)}
    ${h.calcSelect('vpc-from', 'From unit', ORDER.map(u => ({ value: u, label: UNITS[u].select, selected: u === from })))}
    ${h.calcSelect('vpc-to', 'To unit', ORDER.map(u => ({ value: u, label: UNITS[u].select, selected: u === to })))}
    ${h.calcField('vpc-price', 'Pump price (optional)', price, 'any', cur === 'usd' ? '$' : '')}
    ${h.calcSelect('vpc-per', 'Price is per', PER_ORDER.map(u => ({ value: u, label: PER[u], selected: u === per })))}
    ${h.calcSelect('vpc-cur', 'Price is in', [{ value: 'usd', label: 'US dollars', selected: cur === 'usd' }, { value: 'other', label: 'Another currency', selected: cur === 'other' }])}
    ${h.calcField('vpc-rate', 'Exchange rate: 1 US dollar equals (optional)', rate, 'any', '')}
  </div>
  <div class="calc-results" aria-live="polite">
    ${h.calcOut('vpc-out', 'converted amount')}
    ${ORDER.map(u => h.calcOut('vpc-' + u, UNITS[u].select)).join('\n    ')}
    ${h.calcOut('vpc-ppl', 'price per liter')}
    ${h.calcOut('vpc-ppg', 'price per US gallon')}
    ${h.calcOut('vpc-ppi', 'price per imperial gallon')}
    ${h.calcOut('vpc-cost', 'cost of this amount')}
  </div>
  <p class="calc-help" id="vpc-eq" style="margin:1rem 0 0;color:var(--ink)">-</p>
  <p class="calc-help" id="vpc-peq" style="margin:.4rem 0 0;color:var(--ink)">-</p>${
  tanks.length ? list('vpc-tank', opts.tanksLabel || 'Vehicle tank', opts.tanksHelp || 'Pick a vehicle to fill the amount with its tank size.', tanks) : ''}${
  prices.length ? list('vpc-place', opts.pricesLabel || 'Pump price', opts.pricesHelp || 'Pick a place to fill the price boxes.', prices) : ''}`;
    return h.calcSection(title, help, inner, note) + `
<script>
(function(){
  var EM=${JSON.stringify(Object.fromEntries(ORDER.map(u => [u, UNITS[u].em])))};
  var ORDER=${JSON.stringify(ORDER)};
  var PER=${JSON.stringify(PER)};
  var OTHER=${JSON.stringify(otherName).replace(/</g, '\\u003c')};
  var TANKS=${JSON.stringify(tanks).replace(/</g, '\\u003c')};
  var PRICES=${JSON.stringify(prices).replace(/</g, '\\u003c')};
  var calc=${vpcCalc.toString()};
  function el(id){return document.getElementById(id);}
  function val(id){var e=el(id);return e?String(e.value).replace(/^\\s+|\\s+$/g,''):'';}
  function num(id){var s=val(id);if(s==='')return NaN;var n=parseFloat(s);return isFinite(n)?n:NaN;}
  function set(id,t){var e=el(id);if(e)e.textContent=t;}
  function lab(id,t){var e=el(id);if(!e||!e.parentNode)return;var s=e.parentNode.querySelector('.calc-lab');if(s)s.textContent=t;}
  function em(id,t){var e=el(id);if(!e||!e.parentNode)return;var m=e.parentNode.getElementsByTagName('em');if(m.length)m[0].textContent=t;}
  function grp(n,d){var s=n.toFixed(d),p=s.split('.');p[0]=p[0].replace(/\\B(?=(\\d{3})+(?!\\d))/g,',');return p.join('.');}
  function fmt(n,u){return grp(n,2)+' '+EM[u];}
  function sig(n){return String(parseFloat(n.toPrecision(7)));}
  function plain(n){return String(parseFloat(n.toPrecision(10)));}
  function run(){
    var f=el('vpc-from').value,t=el('vpc-to').value,cur=el('vpc-cur').value,per=el('vpc-per').value,i,u;
    em('vpc-val',EM[f]);em('vpc-price',per==='cl'?'\\u00a2':(cur==='usd'?'$':''));
    for(i=0;i<ORDER.length;i++){u=el('vpc-'+ORDER[i]);if(u&&u.parentNode)u.parentNode.style.display=(ORDER[i]===f||ORDER[i]===t)?'none':'';}
    var v=num('vpc-val'),p=num('vpc-price'),x=val('vpc-rate')===''?null:num('vpc-rate');
    var r=calc(v,f,t,p,per,cur,x);
    if(r.vol){
      set('vpc-out',fmt(r.vol.out,t));
      for(i=0;i<ORDER.length;i++)set('vpc-'+ORDER[i],fmt(r.vol[ORDER[i]],ORDER[i]));
      set('vpc-eq',plain(v)+' '+EM[f]+' \\u00d7 '+sig(r.vol.factor)+' = '+fmt(r.vol.out,t));
    }else{set('vpc-out','-');for(i=0;i<ORDER.length;i++)set('vpc-'+ORDER[i],'-');set('vpc-eq','-');}
    /* The tiles show US dollars whenever they are known; otherwise the currency that was typed. */
    var usd=r.price?(cur==='usd'?r.price.typed:r.price.other):null,q=usd||(r.price&&r.price.typed),o=r.price?(cur==='usd'?r.price.other:(usd?r.price.typed:null)):null;
    var s=usd?'$':'',w=!q||usd?'':', in the currency you typed';
    set('vpc-ppl',q?s+grp(q.l,3):'-');set('vpc-ppg',q?s+grp(q.usgal,3):'-');set('vpc-ppi',q?s+grp(q.impgal,3):'-');
    set('vpc-cost',q&&q.cost!==null?s+grp(q.cost,2):'-');
    lab('vpc-ppl','price per liter'+w);lab('vpc-ppg','price per US gallon'+w);lab('vpc-ppi','price per imperial gallon'+w);
    lab('vpc-cost',(r.vol?'cost of '+plain(v)+' '+EM[f]:'cost of this amount')+w);
    set('vpc-peq',o?'In '+OTHER+', at '+plain(x)+' per US dollar: '+grp(o.l,3)+' per liter, '+grp(o.usgal,3)+' per US gallon'+(o.cost!==null?', '+grp(o.cost,2)+' for the amount above.':'.')
      :(q&&!usd?'Type an exchange rate to see US dollars.':(x===null?'':'-')));
  }
  /* A picked line stays picked only while the boxes hold its figures. */
  function unpick(id){var e=el(id);if(e&&e.value!==''){e.value='';set(id+'msg','-');}}
  function flip(){if(el('vpc-from').value===el('vpc-to').value)el('vpc-to').value=el('vpc-from').value==='l'?'usgal':'l';prevF=el('vpc-from').value;prevT=el('vpc-to').value;}
  function pickTank(){
    var e=el('vpc-tank');if(e.value===''){set('vpc-tankmsg','-');return;}
    var k=TANKS[parseInt(e.value,10)];if(!k){set('vpc-tankmsg','-');return;}
    el('vpc-val').value=k.v;el('vpc-from').value=k.u;flip();
    var c=calc(k.v,k.u,'l',NaN,'l','usd',null).vol;
    set('vpc-tankmsg',k.n+': '+fmt(c.usgal,'usgal')+', or '+fmt(c.l,'l')+'.'+(k.t?' '+k.t:'')+(k.s?' Source: '+k.s+'.':''));
    run();
  }
  function pickPlace(){
    var e=el('vpc-place');if(e.value===''){set('vpc-placemsg','-');return;}
    var k=PRICES[parseInt(e.value,10)];if(!k){set('vpc-placemsg','-');return;}
    el('vpc-price').value=k.v;el('vpc-per').value=k.u;el('vpc-cur').value=k.c;el('vpc-rate').value=k.r;
    set('vpc-placemsg',k.n+': '+(k.u==='cl'?k.v+' cents per liter':(k.c==='usd'?'$':'')+k.v+' per '+PER[k.u])+'.'+(k.s?' Source: '+k.s+'.':''));
    run();
  }
  /* Picking the same unit on both sides swaps the two, so one click reverses the direction. */
  var prevF=el('vpc-from').value,prevT=el('vpc-to').value;
  el('vpc-from').addEventListener('change',function(){if(el('vpc-from').value===el('vpc-to').value)el('vpc-to').value=prevF;prevF=el('vpc-from').value;prevT=el('vpc-to').value;unpick('vpc-tank');});
  el('vpc-to').addEventListener('change',function(){if(el('vpc-to').value===el('vpc-from').value){el('vpc-from').value=prevT;unpick('vpc-tank');}prevF=el('vpc-from').value;prevT=el('vpc-to').value;});
  el('vpc-val').addEventListener('input',function(){unpick('vpc-tank');});
  function onPrice(){unpick('vpc-place');}
  el('vpc-price').addEventListener('input',onPrice);el('vpc-rate').addEventListener('input',onPrice);
  el('vpc-per').addEventListener('change',onPrice);el('vpc-cur').addEventListener('change',onPrice);
  var ids=['vpc-val','vpc-from','vpc-to','vpc-price','vpc-per','vpc-cur','vpc-rate'];
  for(var k=0;k<ids.length;k++){var e=el(ids[k]);if(e){e.addEventListener('input',run);e.addEventListener('change',run);}}
  if(el('vpc-tank'))el('vpc-tank').addEventListener('change',pickTank);
  if(el('vpc-place'))el('vpc-place').addEventListener('change',pickPlace);
  run();
})();
</script>`;
  },
};
