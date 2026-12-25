// Transmission lookup: the reader picks a make, a model and a model year; the tool says which kinds of transmission EPA's
// file lists for that car, in plain words, and what share of that year's model names used each kind.
// First used by /what-is-a-cvt-transmission/; can serve any page about one kind of transmission (CVT, one-speed EV drive,
// manual) by changing "focus". Contract: src/calculators/README.md.
// Element ids use the tl- prefix. Nothing page-specific is hard-coded: every car comes from "calculatorOptions".
// It never guesses: a car with more than one kind says so and lists each, and a year the data does not hold says "not listed".
// Options:
//   title    string, tool heading and TOC entry
//   help     HTML string under the heading
//   note     HTML string under the tool; a page must pass its own note with the source and the date of the data
//   asOf     string, the date of the data, e.g. "November 2026" (shown with every result)
//   cars     required, the data: { make: { model: [ [years, type, gears, detail], ... ] } }
//              years   string of model years and ranges, e.g. "2008-2020,2022"
//              type    one of the type codes below
//              gears   number of gears, or of steps for a CVT; 0 when the source gives none
//              detail  optional text that tells this version from the others of the same car, e.g. "2.0L hybrid"
//            Shares are counted from these rows (model names, not sales), so pass EVERY model of every year you cover.
//   from, to first and last model year in the year list (default: the lowest and highest year found in "cars")
//   make, model, year   default inputs (default: first make, its first model, last year)
//   focus    what the page is about:
//     { types:  type codes that count as a "yes"                          default ["cvt"]
//       label:  label of the yes/no result                                default "a CVT with pulleys?"
//       name:   the kind as a noun with its article, used in sentences    default "a CVT"
//       yes, some, no:  result texts                                      default "Yes" / "Some versions" / "No"
//       unsure: { types: [...], text } codes for which a plain "No" would mislead; the text is shown instead
//                                                                         default { types: ["hyb","evar"], text: "See the table" } }
//   types    overrides or adds type codes: { code: { name, words, unit } }; unit is the word for "gears" ("gears" | "steps" | "")
//            Built-in codes: cvt, hyb (variable code on a hybrid), evar (variable code on an electric or fuel-cell car),
//            auto, amt (automated manual, dual clutch), man, one (one-speed), two (two-speed), na (source gives none)
//   notes    array of { make, model, years, text }: a sentence shown for that car; leave out model or years to match all.
//            Plain text. Use it for maker facts and for known quirks of the source.
module.exports = {
  title: 'Transmission lookup',
  render(h, opts) {
    const o = opts || {};
    const cars = o.cars && typeof o.cars === 'object' ? o.cars : {};
    const title = o.title || 'Transmission lookup';
    const help = o.help || 'Pick the make, the model and the model year.';
    const note = o.note || 'Shares count model names, not cars sold. The transmission in one car depends on its engine and trim, so check the window sticker or the owner\'s manual.';
    const f = o.focus || {};
    const focus = {
      types: Array.isArray(f.types) && f.types.length ? f.types : ['cvt'],
      label: f.label || 'a CVT with pulleys?', name: f.name || 'a CVT',
      yes: f.yes || 'Yes', some: f.some || 'Some versions', no: f.no || 'No',
      unsure: f.unsure || { types: ['hyb', 'evar'], text: 'See the table' },
    };
    const types = Object.assign({
      cvt: { name: 'CVT', words: 'Pulleys and a belt or chain vary the ratio without fixed gears. A step count means the car also imitates set gears.', unit: 'steps' },
      hyb: { name: 'Hybrid variable drive (eCVT)', words: 'The file codes this hybrid as variable, but the code does not show the hardware. Many hybrids blend engine and motors through planetary gears instead of pulleys.', unit: 'steps' },
      evar: { name: 'Electric drive, coded variable', words: 'The file gives this electric or fuel-cell car a variable code. That does not mean it has a pulley CVT.', unit: 'steps' },
      auto: { name: 'Conventional automatic', words: 'A set number of gears, and the car picks the gear.', unit: 'gears' },
      amt: { name: 'Automated manual', words: 'A manual-style gearbox that the car shifts. Dual-clutch gearboxes are filed here.', unit: 'gears' },
      man: { name: 'Manual', words: 'A set number of gears, and the driver picks the gear with a clutch pedal.', unit: 'gears' },
      one: { name: 'One-speed', words: 'One fixed ratio and no gear changes, the usual layout in an electric car.', unit: 'gears' },
      two: { name: 'Two-speed', words: 'Two fixed ratios.', unit: 'gears' },
      na: { name: 'Not stated', words: 'The file leaves the transmission blank for this version.', unit: '' },
    }, o.types || {});
    let lo = Infinity, hi = -Infinity;
    Object.keys(cars).forEach(mk => Object.keys(cars[mk]).forEach(md => cars[mk][md].forEach(r => String(r[0]).split(/[,-]/).forEach(y => {
      lo = Math.min(lo, +y); hi = Math.max(hi, +y);
    }))));
    const from = o.from || (isFinite(lo) ? lo : 0), to = o.to || (isFinite(hi) ? hi : 0);
    const makes = Object.keys(cars);
    const make = makes.indexOf(o.make) >= 0 ? o.make : makes[0];
    const models = Object.keys(cars[make] || {});
    const model = models.indexOf(o.model) >= 0 ? o.model : models[0];
    const year = o.year >= from && o.year <= to ? o.year : to;
    const pick = (list, cur) => list.map(v => ({ value: String(v), label: h.escAttr(String(v)), selected: v === cur }));
    const years = [];
    if (to) for (let y = to; y >= from; y--) years.push(y);
    const inner = `
  <div class="calc-grid">
    ${h.calcSelect('tl-make', 'Make', pick(makes, make))}
    ${h.calcSelect('tl-model', 'Model', pick(models, model))}
    ${h.calcSelect('tl-year', 'Model year', pick(years, year))}
  </div>
  <div class="calc-results" aria-live="polite">
    ${h.calcOut('tl-type', 'transmission listed')}
    ${h.calcOut('tl-focus', h.escAttr(focus.label))}
    ${h.calcOut('tl-gears', 'gears or steps')}
    ${h.calcOut('tl-share', 'model names that year with ' + h.escAttr(focus.name))}
  </div>
  <div class="calc-table-wrap"><table>
    <thead><tr><th>Version</th><th>Transmission</th><th>Model names with it</th></tr></thead>
    <tbody id="tl-rows"><tr><td>-</td><td>-</td><td>-</td></tr></tbody>
  </table></div>
  <p class="calc-help" id="tl-words">-</p>
  <p class="calc-help" id="tl-note">-</p>
  <p class="calc-help" id="tl-basis">-</p>`;
    const data = JSON.stringify({
      cars, types, focus, from, to, notes: Array.isArray(o.notes) ? o.notes : [], asOf: String(o.asOf || ''),
    }).replace(/</g, '\\u003c').replace(/\{\{/g, '{ {');
    return h.calcSection(h.escAttr(title), help, inner, note)
      + `<script>
(function(){
  var D=${data};
  /* Pure lookup: no DOM. i = {make, model, year}; D = {cars, focus, from, to}. Returns null for bad input or an unknown car,
     {status:"missing", listed} when the data has no such model year, or {status:"ok", versions, kinds, total, focus,
     focusCount, listed, focusYears}. Versions of the focus type come first; versions = [{type, gears, detail, count}], count = model names that year with that type. */
  function tlHas(s,y){
    var p=String(s).split(','),k,a;
    for(k=0;k<p.length;k++){a=p[k].split('-');if(y>=+a[0]&&y<=+(a[1]||a[0]))return true;}
    return false;
  }
  function tlRuns(list){
    var out=[],k,s;
    for(k=0;k<list.length;k++){
      s=list[k];
      while(k+1<list.length&&list[k+1]===list[k]+1)k++;
      out.push(s===list[k]?String(s):s+'-'+list[k]);
    }
    return out.join(', ');
  }
  function tlCalc(i,D){
    var y=i.year,mk=D.cars.hasOwnProperty(i.make)?D.cars[i.make]:null,car=mk&&mk.hasOwnProperty(i.model)?mk[i.model]:null,k,t,a,b,c,seen,q;
    if(!car||typeof y!=='number'||Math.floor(y)!==y||y<D.from||y>D.to)return null;
    var inF=function(x){return D.focus.types.indexOf(x)>=0;},all=[],foc=[],any,hit;
    for(q=D.from;q<=D.to;q++){
      any=false;hit=false;
      for(k=0;k<car.length;k++)if(tlHas(car[k][0],q)){any=true;if(inF(car[k][1]))hit=true;}
      if(any)all.push(q);
      if(hit)foc.push(q);
    }
    var r={status:'missing',listed:tlRuns(all),focusYears:tlRuns(foc),versions:[],kinds:0,total:0,focusCount:0,focus:'no'};
    var n={},kinds={},yes=0,maybe=0;
    for(a in D.cars)if(D.cars.hasOwnProperty(a))for(b in D.cars[a])if(D.cars[a].hasOwnProperty(b)){
      c=D.cars[a][b];seen={};any=false;hit=false;
      for(k=0;k<c.length;k++)if(tlHas(c[k][0],y)){any=true;seen[c[k][1]]=1;if(inF(c[k][1]))hit=true;}
      if(any)r.total++;
      if(hit)r.focusCount++;
      for(t in seen)if(seen.hasOwnProperty(t))n[t]=(n[t]||0)+1;
    }
    for(k=0;k<car.length;k++)if(tlHas(car[k][0],y)){
      t=car[k][1];
      r.versions.push({type:t,gears:car[k][2]||0,detail:car[k][3]||'',count:n[t]});
      if(!kinds[t]){kinds[t]=1;r.kinds++;if(inF(t))yes++;else if(D.focus.unsure.types.indexOf(t)>=0)maybe++;}
    }
    if(!r.versions.length)return r;
    r.versions=r.versions.filter(function(v){return inF(v.type);}).concat(r.versions.filter(function(v){return !inF(v.type);}));
    r.status='ok';
    r.focus=yes?(yes===r.kinds?'yes':'some'):(maybe?'unsure':'no');
    return r;
  }
  /*end tlCalc*/
  function $(id){return document.getElementById(id);}
  function put(id,t){$(id).textContent=t;}
  function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
  function ty(t){return D.types[t]||{name:t,words:'',unit:''};}
  function steps(v){var u=ty(v.type).unit;return !v.gears||!u?'':v.gears+' '+(v.gears===1?u.replace(/s$/,''):u);}
  function pct(a,b){return a+' of '+b+' ('+(b?Math.round(100*a/b):0)+'%)';}
  function show(){
    var i={make:$('tl-make').value,model:$('tl-model').value,year:parseInt($('tl-year').value,10)},r=tlCalc(i,D),k,v,s,car=i.make+' '+i.model,rows='',g=[],w=[],txt=[],ids=['tl-type','tl-focus','tl-gears','tl-share'];
    if(!r||r.status!=='ok'){
      for(k=0;k<ids.length;k++)put(ids[k],'-');
      $('tl-rows').innerHTML='<tr><td>-</td><td>-</td><td>-</td></tr>';
      put('tl-words','-');
      if(r)put('tl-type','not listed');
      put('tl-note',r?'The data has no '+i.year+' '+car+'. It lists this name for '+r.listed+'. A missing year does not prove the car was not sold.':'-');
      put('tl-basis','-');
      return;
    }
    for(k=0;k<r.versions.length;k++){
      v=r.versions[k];s=steps(v);
      if(g.indexOf(s||'none given')<0)g.push(s||'none given');
      if(w.indexOf(v.type)<0)w.push(v.type);
      rows+='<tr><td>'+esc(v.detail||'All versions')+'</td><td>'+esc(ty(v.type).name+(s?', '+s:''))+'</td><td>'+pct(v.count,r.total)+'</td></tr>';
    }
    put('tl-type',r.kinds===1?ty(r.versions[0].type).name:r.kinds+' kinds');
    put('tl-focus',r.focus==='unsure'?D.focus.unsure.text:D.focus[r.focus]);
    put('tl-gears',g.length===1?g[0]:'varies');
    put('tl-share',pct(r.focusCount,r.total));
    $('tl-rows').innerHTML=rows;
    for(k=0;k<w.length;k++)w[k]='<b>'+esc(ty(w[k]).name)+':</b> '+esc(ty(w[k]).words);
    $('tl-words').innerHTML=w.join('<br>');
    if(r.kinds>1)txt.push('The '+i.year+' '+car+' comes with '+r.kinds+' kinds of transmission. Match your engine and drive to a row in the table.');
    txt.push(r.focusYears?'Model years of this name with '+D.focus.name+', within the '+D.from+' to '+D.to+' data: '+r.focusYears+'.':'No model year of this name from '+D.from+' to '+D.to+' is listed with '+D.focus.name+'.');
    for(k=0;k<D.notes.length;k++){v=D.notes[k];if((!v.make||v.make===i.make)&&(!v.model||v.model===i.model)&&(!v.years||tlHas(v.years,i.year)))txt.push(v.text);}
    put('tl-note',txt.join(' '));
    put('tl-basis','Shares count the '+r.total+' model names in the '+i.year+' data'+(D.asOf?', as of '+D.asOf:'')+', not cars sold. A model name counts once for each kind it offers.');
  }
  function models(){
    var m=D.cars[$('tl-make').value]||{},s='',k;
    for(k in m)if(m.hasOwnProperty(k))s+='<option value="'+esc(k).replace(/"/g,'&quot;')+'">'+esc(k)+'</option>';
    $('tl-model').innerHTML=s;
  }
  function wire(id){$(id).addEventListener('input',show);$(id).addEventListener('change',show);}
  function mk(){models();show();}
  $('tl-make').addEventListener('input',mk);$('tl-make').addEventListener('change',mk);
  wire('tl-model');wire('tl-year');
  show();
})();
</script>`;
  },
};
