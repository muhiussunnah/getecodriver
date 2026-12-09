// Hot vs cold tire pressure calculator. Kind: tire-pressure-temp. Element ids start with "tpt-".
// Three modes: predict pressure at a new air temperature, the psi to set in a warm garage for a cold
// morning, and what a hot reading after driving means. Contract: src/calculators/README.md.

// The math, in one pure ES5 function. Its source text is placed inside the page script's IIFE,
// and node tests call it through module.exports._math.
function tptMath(mode, v) {
  var SEA = 14.7;     // psi, atmosphere at sea level
  var RANK = 459.67;  // degrees F to Rankine (absolute)
  var TEMPS = [100, 80, 60, 40, 20, 0, -20];
  function num(n) { return typeof n === 'number' && isFinite(n); }
  function okTemp(t) { return num(t) && t >= -60 && t <= 160; }
  function okPsi(p) { return num(p) && p > 0 && p <= 150; }
  var plac = v.plac;
  if (!okPsi(plac)) return null;
  var elev = num(v.elev) ? v.elev : 0;
  if (elev < -1000 || elev > 15000) return null;
  // NASA Earth Atmosphere Model, troposphere: p = 2116 x [(T + 459.7) / 518.6]^5.256 lb/sq ft with
  // T = 59 - 0.00356 h. Its ratio to sea level, applied to 14.7 psi:
  var atm = SEA * Math.pow(1 - 0.00356 * elev / 518.7, 5.256);
  // FMVSS 138 S4.2: warn at 25% below the placard or the Table 1 minimum (20 psi, P-metric standard load), whichever is higher.
  var warn = Math.max(plac * 0.75, 20);
  var r = { mode: mode, atm: atm, plac: plac, warn: warn, rows: [] };
  var i, t;

  if (mode === 'hot') {
    var hot = v.hot;
    if (!okPsi(hot)) return null;
    r.rise = hot - plac;
    r.normLo = plac + 4;          // Honda: a hot tire can read 4-6 psi above cold
    r.normHi = plac + 6;
    r.michelin = plac + 4.35;     // Michelin: add 0.3 bar (4.35 psi) when checking warm tires
    r.coldLo = Math.max(hot - 6, 0);
    r.coldHi = Math.max(hot - 4, 0);
    r.status = hot <= plac ? 'under' : (hot < plac + 4 ? 'low' : (hot <= plac + 6 ? 'normal' : 'high'));
    return r;
  }

  var t1 = v.t1, t2 = v.t2;
  if (!okTemp(t1) || !okTemp(t2)) return null;
  var T1 = t1 + RANK, T2 = t2 + RANK;

  if (mode === 'garage') {
    // Amontons's (Gay-Lussac's) law on absolute pressure: set at T1 so the tire reads plac at T2.
    r.set = (plac + atm) * T1 / T2 - atm;
    r.add = r.set - plac;
    r.rule = plac + (t1 - t2) / 10;
    r.ifPlac = (plac + atm) * T2 / T1 - atm;   // what plac set in the garage reads outside
    r.ifPlacBelow = plac - r.ifPlac;
    r.overMax = num(v.max) && v.max > 0 && r.set > v.max;
    if (r.set <= 0 || r.ifPlac <= 0) return null;
    for (i = 0; i < TEMPS.length; i++) {
      t = TEMPS[i];
      r.rows.push({ t: t, gas: (plac + atm) * T1 / (t + RANK) - atm, rule: plac + (t1 - t) / 10 });
    }
    return r;
  }

  // mode 'predict'
  var p = v.p;
  if (!okPsi(p)) return null;
  r.pred = (p + atm) * T2 / T1 - atm;
  if (r.pred <= 0) return null;
  r.change = r.pred - p;
  r.rule = p + (t2 - t1) / 10;
  r.below = plac - r.pred;
  r.pctBelow = r.below / plac * 100;
  r.tpms = r.pred <= warn;
  for (i = 0; i < TEMPS.length; i++) {
    t = TEMPS[i];
    r.rows.push({ t: t, gas: (p + atm) * (t + RANK) / T1 - atm, rule: p + (t - t1) / 10 });
  }
  return r;
}

module.exports = {
  title: 'Tire pressure temperature calculator',
  _math: tptMath,
  render(h, opts) {
    const title = (opts && opts.title) || 'Tire pressure temperature calculator';
    const inner = `
  <div class="calc-grid">
    ${h.calcSelect('tpt-mode', 'What do you want to work out?', [
      { value: 'predict', label: 'Psi at a new temperature', selected: true },
      { value: 'garage', label: 'Warm garage, cold morning' },
      { value: 'hot', label: 'Hot tires after driving' },
    ])}
    ${h.calcField('tpt-p', 'Your gauge reading', 35, '0.5', 'psi')}
    ${h.calcField('tpt-t1', 'Air temperature at that reading', 70, '1', '°F')}
    ${h.calcField('tpt-t2', 'New air temperature', 20, '1', '°F')}
    ${h.calcField('tpt-plac', 'Door-jamb cold pressure', 35, '0.5', 'psi')}
    ${h.calcField('tpt-hot', 'Reading after driving', 39, '0.5', 'psi')}
    ${h.calcField('tpt-max', 'Sidewall maximum (optional)', '', '1', 'psi')}
    ${h.calcField('tpt-elev', 'Elevation', 0, '100', 'ft')}
  </div>
  <div class="calc-results" aria-live="polite">
    ${h.calcOut('tpt-o1', 'predicted pressure (gas law)')}
    ${h.calcOut('tpt-o2', 'change in pressure')}
    ${h.calcOut('tpt-o3', 'rule of thumb (1 psi per 10°F)')}
    ${h.calcOut('tpt-o4', 'below the door-jamb pressure')}
  </div>
  <p class="calc-help" id="tpt-msg" style="margin:1rem 0 0;color:var(--ink)">-</p>
  <p class="calc-help" id="tpt-tcap" style="margin:1rem 0 0">Your tire at other air temperatures</p>
  <div class="calc-table-wrap" id="tpt-twrap"><table><thead><tr><th id="tpt-th0">Air temperature</th><th id="tpt-th1">Gas law</th><th id="tpt-th2">Rule of thumb</th></tr></thead><tbody id="tpt-rows"></tbody></table></div>`;
    const note = 'How it works: Amontons\'s (Gay-Lussac\'s) law on absolute pressure, new psi = (psi + atmosphere) &times; (new &deg;F + 459.67) &divide; (old &deg;F + 459.67) &minus; atmosphere. '
      + 'Atmosphere: 14.7 psi at sea level, scaled for elevation with NASA\'s Earth Atmosphere Model. Rule of thumb: about 1 psi per 10&deg;F (Bridgestone). '
      + 'Hot tires: Honda says a hot tire can read 4 to 6 psi above its cold pressure; Michelin says to add 0.3 bar (4.35 psi) to the recommended pressure when you check warm tires, and never to deflate a warm tire. '
      + 'Warning light: FMVSS 138 requires the TPMS light at 25% below the door-jamb pressure, or 20 psi for P-metric standard-load tires if that is higher. '
      + 'Results are estimates from a simplified model that treats the tire volume as fixed and the air inside as being at the outside air temperature. '
      + 'Safety: the door-jamb number is a cold pressure, so check tires cold (parked 3 hours or more), and never fill above the maximum pressure on the sidewall.';
    return h.calcSection(title, 'Pick what you want to work out. Enter air temperatures for cold tires (parked at least 3 hours), not tire temperatures after driving.', inner, note)
      + `<script>
(function(){
  var calc = ${tptMath.toString()};
  function $(id){return document.getElementById(id);}
  function val(id){var el=$(id);if(!el)return NaN;var s=el.value;if(s===''||s==null)return NaN;var n=parseFloat(s);return isFinite(n)?n:NaN;}
  function f1(n){return (Math.round(n*10)/10).toFixed(1);}
  function fr(n){var s=f1(n);return s.slice(-2)==='.0'?s.slice(0,-2):s;}
  function sg(n){var x=Math.round(n*10)/10;return (x>0?'+':(x<0?'\\u2212':''))+Math.abs(x).toFixed(1);}
  function deg(t){return (t<0?'\\u2212'+Math.abs(t):t)+'\\u00b0F';}
  function setLab(id,t){var s=document.querySelector('label[for="'+id+'"] span');if(s)s.textContent=t;}
  function show(id,on){var l=document.querySelector('label[for="'+id+'"]');if(l)l.style.display=on?'':'none';}
  function out(id,v,lab){var el=$(id);if(!el)return;el.textContent=v;var s=el.parentNode?el.parentNode.querySelector('.calc-lab'):null;if(s&&lab)s.textContent=lab;}
  function txt(id,t){var el=$(id);if(el)el.textContent=t;}
  var ids=['tpt-mode','tpt-p','tpt-t1','tpt-t2','tpt-plac','tpt-hot','tpt-max','tpt-elev'];
  var LABS={
    predict:['predicted pressure (gas law)','change in pressure','rule of thumb (1 psi per 10\\u00b0F)','below the door-jamb pressure'],
    garage:['psi to set in the garage','above the door-jamb pressure','rule of thumb (1 psi per 10\\u00b0F)','outside if you set the door-jamb psi in the garage'],
    hot:['above the door-jamb pressure','normal hot reading (Honda: +4 to 6 psi)','Michelin warm-check target (+4.35 psi)','likely cold pressure (estimate)']
  };
  function blank(mode){var L=LABS[mode];for(var i=0;i<4;i++){out('tpt-o'+(i+1),'-',L[i]);}txt('tpt-msg','-');$('tpt-rows').innerHTML='';}
  function layout(mode){
    show('tpt-p',mode==='predict');show('tpt-t1',mode!=='hot');show('tpt-t2',mode!=='hot');
    show('tpt-hot',mode==='hot');show('tpt-max',mode==='garage');show('tpt-elev',mode!=='hot');
    if(mode==='garage'){setLab('tpt-t1','Garage air temperature');setLab('tpt-t2','Outdoor temperature');}
    else{setLab('tpt-t1','Air temperature at that reading');setLab('tpt-t2','New air temperature');}
    var w=$('tpt-twrap'),c=$('tpt-tcap');if(w)w.style.display=mode==='hot'?'none':'';if(c)c.style.display=mode==='hot'?'none':'';
  }
  function run(){
    var mode=$('tpt-mode').value||'predict';
    layout(mode);
    var r=calc(mode,{p:val('tpt-p'),t1:val('tpt-t1'),t2:val('tpt-t2'),plac:val('tpt-plac'),hot:val('tpt-hot'),max:val('tpt-max'),elev:val('tpt-elev')});
    if(!r){blank(mode);return;}
    var L=LABS[mode],i,rows='',m='';
    if(mode==='predict'){
      out('tpt-o1',f1(r.pred)+' psi',L[0]);
      out('tpt-o2',sg(r.change)+' psi',L[1]);
      out('tpt-o3',f1(r.rule)+' psi',L[2]);
      if(r.below>0.05){out('tpt-o4',f1(r.below)+' psi ('+Math.round(r.pctBelow)+'%)','below the '+f1(r.plac)+' psi door-jamb pressure');}
      else if(r.below<-0.05){out('tpt-o4',f1(-r.below)+' psi','above the '+f1(r.plac)+' psi door-jamb pressure');}
      else{out('tpt-o4','0.0 psi','off the door-jamb pressure');}
      m=r.tpms?'At or below the TPMS warning point of '+f1(r.warn)+' psi (FMVSS 138). Add air before driving.'
        :(r.below>0.05?'Low but above the TPMS warning point of '+f1(r.warn)+' psi. Check the tires cold at this temperature and fill to '+f1(r.plac)+' psi.'
        :'At or above the door-jamb pressure. Check cold and never exceed the sidewall maximum.');
      txt('tpt-tcap','Your '+f1(val('tpt-p'))+' psi reading at other air temperatures (estimate)');
      txt('tpt-th0','Air temperature');txt('tpt-th1','Gas law');txt('tpt-th2','Rule of thumb');
    } else if(mode==='garage'){
      out('tpt-o1',f1(r.set)+' psi',L[0]);
      out('tpt-o2',(r.add<-0.05?f1(-r.add):sg(r.add))+' psi',r.add<-0.05?'below the door-jamb pressure':L[1]);
      out('tpt-o3',f1(r.rule)+' psi',L[2]);
      out('tpt-o4',f1(r.ifPlac)+' psi','outside if you set '+f1(r.plac)+' psi in the garage');
      if(r.overMax){m='That is above the sidewall maximum you entered. Do not fill past it: fill to the door-jamb number outdoors with the tires cold instead.';}
      else if(r.add>0.05){m='Set '+f1(r.set)+' psi in the garage, then recheck outside once the tires are cold. Never exceed the sidewall maximum.';}
      else if(r.add<-0.05){m='The garage is colder than outside, so the tires gain pressure when you roll out. Recheck outdoors with the tires cold.';}
      else{m='No correction needed. Fill to the door-jamb pressure.';}
      txt('tpt-tcap','What to set in a '+deg(val('tpt-t1'))+' garage for other outdoor temperatures (estimate)');
      txt('tpt-th0','Outdoor temperature');txt('tpt-th1','Set in garage (gas law)');txt('tpt-th2','Rule of thumb');
    } else {
      out('tpt-o1',(r.rise<-0.05?f1(-r.rise):sg(r.rise))+' psi',r.rise<-0.05?'below the door-jamb pressure, while hot':L[0]);
      out('tpt-o2',fr(r.normLo)+'\\u2013'+fr(r.normHi)+' psi',L[1]);
      out('tpt-o3',f1(r.michelin)+' psi',L[2]);
      out('tpt-o4',fr(r.coldLo)+'\\u2013'+fr(r.coldHi)+' psi',L[3]);
      m={under:'Below the door-jamb pressure even while hot, so the tire is underinflated. Add air now (Michelin: about '+f1(r.michelin)+' psi while warm), then recheck cold.',
        low:'Less than the usual 4 to 6 psi rise. The tire may be slightly low, or not fully warmed up. Recheck after it has been parked 3 hours.',
        normal:'A normal hot reading. Do not let air out: once the tire cools it will be back near '+f1(r.plac)+' psi.',
        high:'Higher than the usual 4 to 6 psi rise. Do not let air out while hot. Recheck after 3 hours parked and adjust only the cold reading.'}[r.status];
    }
    for(i=0;i<r.rows.length;i++){rows+='<tr><td>'+deg(r.rows[i].t)+'</td><td>'+f1(r.rows[i].gas)+' psi</td><td>'+f1(r.rows[i].rule)+' psi</td></tr>';}
    txt('tpt-msg',m);
    $('tpt-rows').innerHTML=rows;
  }
  ['tpt-t1','tpt-t2','tpt-elev'].forEach(function(id){var el=$(id);if(el)el.removeAttribute('min');});
  for(var k=0;k<ids.length;k++){var el=$(ids[k]);if(el){el.addEventListener('input',run);el.addEventListener('change',run);}}
  run();
})();
</script>`;
  },
};
