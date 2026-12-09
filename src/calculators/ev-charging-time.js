// EV charging time calculator that shows what really limits the speed: the charger, the car's onboard AC
// charger, its peak DC rate or the taper as the battery fills. Used by /how-long-to-charge-an-electric-car/.
// Contract: src/calculators/README.md. Element ids use the evt- prefix.
// Sources are named in the note and in the article: ChargePoint and Tesla charger tables (volts x amps),
// Sears et al. 2014 (Level 1 83.8%, Level 2 89.4%), ADAC (DC losses 5-15%), InsideEVs Mach-E curve (taper shape),
// Ford and Hyundai spec sheets (battery sizes), fueleconomy.gov (kWh/100 mi).
module.exports = {
  title: 'EV charging time calculator',
  render(h, opts) {
    const o = opts || {};
    const title = o.title || 'EV charging time calculator';
    const inner = `
  <div class="calc-grid">
    ${h.calcSelect('evt-car', 'Car (optional preset)', [
      { value: 'custom', label: 'Custom: enter your own', selected: true },
      { value: 'mme-sr', label: '2025 Ford Mustang Mach-E Standard Range RWD: 73 kWh usable' },
      { value: 'mme-er', label: '2025 Ford Mustang Mach-E Extended Range RWD: 88 kWh usable' },
      { value: 'mme-gt', label: '2025 Ford Mustang Mach-E GT: 91 kWh usable' },
      { value: 'i5-sr', label: '2025 Hyundai Ioniq 5 Standard Range: 63 kWh (maker figure)' },
      { value: 'i5-lr', label: '2025 Hyundai Ioniq 5 Long Range RWD: 84 kWh (maker figure)' },
    ])}
    ${h.calcField('evt-cap', 'Usable battery capacity', 75, '0.1', 'kWh')}
    ${h.calcField('evt-start', 'Start charge', 20, '1', '%')}
    ${h.calcField('evt-end', 'Target charge', 80, '1', '%')}
    ${h.calcSelect('evt-chg', 'Charger', [
      { value: 'l1-12', label: 'Level 1: 120 V, 12 A (1.44 kW)' },
      { value: 'l2-16', label: 'Level 2: 240 V, 16 A (3.8 kW)' },
      { value: 'l2-32', label: 'Level 2: 240 V, 32 A (7.7 kW)', selected: true },
      { value: 'l2-40', label: 'Level 2: 240 V, 40 A (9.6 kW)' },
      { value: 'l2-48', label: 'Level 2: 240 V, 48 A (11.5 kW)' },
      { value: 'dc-50', label: 'DC fast: 50 kW' },
      { value: 'dc-150', label: 'DC fast: 150 kW' },
      { value: 'dc-350', label: 'DC fast: 350 kW' },
    ])}
    ${h.calcField('evt-obc', 'Car\'s onboard AC charger', 11.5, '0.1', 'kW')}
    ${h.calcField('evt-dc', 'Car\'s peak DC rate', 150, '1', 'kW')}
    ${h.calcField('evt-eff', 'Energy use', 30, '0.1', '')}
    ${h.calcSelect('evt-unit', 'Energy use unit', [
      { value: 'k100', label: 'kWh/100 mi (EPA label)', selected: true },
      { value: 'mpk', label: 'mi/kWh (dashboard)' },
    ])}
  </div>
  <div class="calc-results" aria-live="polite">
    ${h.calcOut('evt-time', 'charging time (estimate)')}
    ${h.calcOut('evt-kwh', 'kWh added to the battery')}
    ${h.calcOut('evt-grid', 'kWh drawn from the grid')}
    ${h.calcOut('evt-mi', 'miles of range added')}
    ${h.calcOut('evt-mph', 'miles of range per hour of charging')}
    ${h.calcOut('evt-lim', 'what sets the speed')}
  </div>
  <p class="calc-help" id="evt-why" style="margin-top:1rem">-</p>
  <div class="calc-table-wrap">
    <table>
      <thead><tr><th>Charge band</th><th>Average power at the plug</th><th>Time in this band</th></tr></thead>
      <tbody id="evt-bands"><tr><td>-</td><td>-</td><td>-</td></tr></tbody>
    </table>
  </div>`;
    const help = 'Pick a car or enter your battery size, set the start and target charge, and choose the charger. Then enter your car\'s onboard AC charger rating and peak DC rate from the owner\'s manual or the maker\'s spec sheet. The tool shows which one sets your speed.';
    const note = 'Estimate from a simplified model, not a measurement. Power: Level 1 and Level 2 power is volts x amps (240 V x 32 A = 7.7 kW and 48 A = 11.5 kW, as in ChargePoint\'s and Tesla\'s charger tables). On AC the car takes the lower of the charger and its onboard charger. Efficiency, wall to battery: 83.8% on Level 1 and 89.4% on Level 2 (Vermont field study, Sears et al. 2014); 90% on DC, the middle of the 5% to 15% DC losses ADAC measured. DC taper, our simplified curve shaped by published charging curves such as InsideEVs\' Mustang Mach-E test: the car takes its full peak rate up to 10%, easing in straight lines to 50% of peak at 80%, 12% at 90% and 3% at 100%. AC charging is treated as steady to the target. Real curves differ by car, and cold batteries charge more slowly. Presets fill battery size and energy use only: usable capacity from Ford\'s 2025 Mustang Mach-E spec sheet; Ioniq 5 capacity as listed by Hyundai, which does not say usable or total; energy use from fueleconomy.gov. Defaults: 75 kWh and 30 kWh/100 mi are examples; 11.5 kW is a 48 A onboard charger at 240 V; 150 kW is Ford\'s peak DC figure for the 2025 Mach-E. Miles use the energy that reaches the battery. EPA ratings include Level 2 charging losses (EPA), so with an EPA figure the miles shown run about 10% low.';
    return h.calcSection(h.escAttr(title), help, inner, note)
      + `<script>
(function(){
  /* Pure charging-time math: no DOM. Returns null when the core inputs are bad.
     o = {cap kWh, start %, end %, kind 'ac'|'dc', kw charger kW, eta wall-to-battery efficiency,
          obc onboard AC kW, dcPeak car peak DC kW, kwhPerMile (or null)} */
  function evtCalc(o){
    var TAPER=[[0,1],[10,1],[80,0.5],[90,0.12],[100,0.03]];
    function taper(s){
      for(var i=1;i<TAPER.length;i++){
        if(s<=TAPER[i][0]){var a=TAPER[i-1],b=TAPER[i];return a[1]+(b[1]-a[1])*(s-a[0])/(b[0]-a[0]);}
      }
      return TAPER[TAPER.length-1][1];
    }
    if(!(o.cap>0&&o.cap<=300))return null;
    if(!(o.start>=0&&o.end<=100&&o.end>o.start))return null;
    if(!(o.kw>0&&o.eta>0&&o.eta<=1))return null;
    if(o.kind==='ac'&&!(o.obc>0))return null;
    if(o.kind==='dc'&&!(o.dcPeak>0))return null;
    if(o.kind!=='ac'&&o.kind!=='dc')return null;
    var step=0.05,hours=0,kwhBatt=0,bands=[],t={charger:0,obc:0,peak:0,taper:0};
    var s=o.start;
    while(s<o.end-1e-9){
      var ds=Math.min(step,o.end-s),mid=s+ds/2,p,who;
      if(o.kind==='ac'){
        p=Math.min(o.obc,o.kw);who=o.obc<o.kw*0.99?'obc':'charger';
      }else{
        var car=o.dcPeak*taper(mid);
        if(car<o.kw){p=car;who=taper(mid)>=1?'peak':'taper';}else{p=o.kw;who='charger';}
      }
      var de=o.cap*ds/100,dt=de/(p*o.eta);
      hours+=dt;kwhBatt+=de;t[who]+=dt;
      var b=Math.floor((mid)/10);
      if(b>9)b=9;
      if(!bands.length||bands[bands.length-1].b!==b){bands.push({b:b,from:s,to:s,kwh:0,h:0});}
      var cur=bands[bands.length-1];cur.to=s+ds;cur.kwh+=de;cur.h+=dt;
      s+=ds;
    }
    var limit='charger',best=-1,k;
    for(k in t){if(t.hasOwnProperty(k)&&t[k]>best){best=t[k];limit=k;}}
    var out=[];
    for(var j=0;j<bands.length;j++){
      var bd=bands[j];
      out.push({from:Math.round(bd.from*10)/10,to:Math.round(bd.to*10)/10,kw:bd.kwh/o.eta/bd.h,hours:bd.h});
    }
    var miles=(o.kwhPerMile>0)?kwhBatt/o.kwhPerMile:null;
    return {hours:hours,kwhBatt:kwhBatt,kwhGrid:kwhBatt/o.eta,miles:miles,
      mph:miles===null?null:miles/hours,limit:limit,limitShare:best/hours,bands:out};
  }
  /*end evtCalc*/
  var CHG={'l1-12':{kind:'ac',kw:1.44,eta:0.838,name:'Level 1 outlet (1.44 kW)'},
    'l2-16':{kind:'ac',kw:3.84,eta:0.894,name:'16 A Level 2 charger (3.8 kW)'},
    'l2-32':{kind:'ac',kw:7.68,eta:0.894,name:'32 A Level 2 charger (7.7 kW)'},
    'l2-40':{kind:'ac',kw:9.6,eta:0.894,name:'40 A Level 2 charger (9.6 kW)'},
    'l2-48':{kind:'ac',kw:11.52,eta:0.894,name:'48 A Level 2 charger (11.5 kW)'},
    'dc-50':{kind:'dc',kw:50,eta:0.9,name:'50 kW fast charger'},
    'dc-150':{kind:'dc',kw:150,eta:0.9,name:'150 kW fast charger'},
    'dc-350':{kind:'dc',kw:350,eta:0.9,name:'350 kW fast charger'}};
  var CARS={'mme-sr':{cap:73,eff:31},'mme-er':{cap:88,eff:31},'mme-gt':{cap:91,eff:37},'i5-sr':{cap:63,eff:29},'i5-lr':{cap:84,eff:30}};
  var ids=['evt-cap','evt-start','evt-end','evt-chg','evt-obc','evt-dc','evt-eff','evt-unit'];
  var outs=['evt-time','evt-kwh','evt-grid','evt-mi','evt-mph','evt-lim'];
  function el(id){return document.getElementById(id);}
  function num(id){var v=el(id).value;if(v===''||v===null)return NaN;var n=parseFloat(v);return isFinite(n)?n:NaN;}
  function set(id,x){el(id).textContent=x;}
  function dur(hrs){var m=Math.round(hrs*60);if(m<60)return m+' min';var hh=Math.floor(m/60),mm=m%60;return hh+' h'+(mm?' '+mm+' min':'');}
  function kw1(n){return (n>=100?n.toFixed(0):n.toFixed(1))+' kW';}
  function clearBands(){var tb=el('evt-bands');while(tb.firstChild){tb.removeChild(tb.firstChild);}return tb;}
  function row(tb,a,b,c){var tr=document.createElement('tr');[a,b,c].forEach(function(x){var td=document.createElement('td');td.textContent=x;tr.appendChild(td);});tb.appendChild(tr);}
  function run(){
    var c=CHG[el('evt-chg').value],eff=num('evt-eff'),unit=el('evt-unit').value,kpm=null;
    if(eff>0){kpm=unit==='mpk'?1/eff:eff/100;}
    var obc=num('evt-obc'),dc=num('evt-dc');
    var r=c?evtCalc({cap:num('evt-cap'),start:num('evt-start'),end:num('evt-end'),kind:c.kind,kw:c.kw,eta:c.eta,
      obc:obc,dcPeak:dc,kwhPerMile:kpm}):null;
    if(!r){for(var i=0;i<outs.length;i++){set(outs[i],'-');}set('evt-why','-');row(clearBands(),'-','-','-');return;}
    set('evt-time',dur(r.hours));
    set('evt-kwh',r.kwhBatt.toFixed(1)+' kWh');
    set('evt-grid',r.kwhGrid.toFixed(1)+' kWh');
    set('evt-mi',r.miles===null?'-':Math.round(r.miles)+' mi');
    set('evt-mph',r.mph===null?'-':(r.mph>=10?Math.round(r.mph):r.mph.toFixed(1))+' mi');
    var lab={charger:'The charger',obc:'Onboard charger',peak:'Car\\'s DC peak',taper:'Battery taper'}[r.limit];
    set('evt-lim',lab);
    var why,share=Math.round(r.limitShare*100)+'% of the charging time.';
    if(c.kind==='ac'){
      if(r.limit==='obc'){why='Your car\\'s '+kw1(obc)+' onboard charger caps this session below the '+c.name+'. A bigger wall charger would not charge this car faster.';}
      else if(obc>c.kw*1.01){why='The '+c.name+' sets the speed. Your car\\'s '+kw1(obc)+' onboard charger could take more from a bigger charger.';}
      else{why='The '+c.name+' and your car\\'s onboard charger match, so neither holds the other back.';}
    }else if(r.limit==='charger'){
      why='The '+c.name+' sets the speed for '+share+' Your car could take up to '+kw1(dc)+' while the battery is low.';
    }else if(r.limit==='peak'){
      why='Your car\\'s peak DC rate of '+kw1(dc)+' sets the speed for '+share+' A more powerful charger would not help this car.';
    }else{
      why='The car slows charging as the battery fills, so its own charging curve, not the '+c.name+', sets the speed for '+share;
    }
    set('evt-why',why);
    var tb=clearBands();
    for(var j=0;j<r.bands.length;j++){var b=r.bands[j];row(tb,b.from+'% to '+b.to+'%',kw1(b.kw),dur(b.hours));}
  }
  el('evt-car').addEventListener('change',function(){
    var p=CARS[el('evt-car').value];
    if(p){el('evt-cap').value=p.cap;el('evt-eff').value=p.eff;el('evt-unit').value='k100';}
    run();
  });
  function custom(){el('evt-car').value='custom';}
  ['evt-cap','evt-eff','evt-unit'].forEach(function(id){el(id).addEventListener('input',custom);});
  for(var i=0;i<ids.length;i++){el(ids[i]).addEventListener('input',run);el(ids[i]).addEventListener('change',run);}
  run();
})();
</script>`;
  },
};
