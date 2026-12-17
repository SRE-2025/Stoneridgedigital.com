/* Wallpaper pattern bench. The drawing is an original alignment schematic. */
(function(){
  'use strict';
  let serial=0;
  const matches={
    straight:{name:'Straight across',headline:'Follow the same flower across all three strips.',note:'The matching points sit at the same height on adjoining strips.'},
    'half-drop':{name:'Half drop',headline:'Every other strip starts in the same place.',note:'The center strip shifts by half the vertical repeat. The first and third strips line up.'},
    random:{name:'Free / random',headline:'There is no pattern height to line up.',note:'This plain stripe has no vertical match point. Follow the roll’s hanging instructions for the actual material.'}
  };
  const clamp=(v,min,max)=>Math.max(min,Math.min(max,Number(v)));
  const inches=n=>(Number.isInteger(n)?String(n):String(Number(n.toFixed(2))))+' in';
  function route(state){
    const p=new URLSearchParams({service:'wallpaper',paperMatch:state.key});
    if(state.key!=='random')p.set('paperRepeat',String(state.repeat));
    if(state.labels.length)p.set('paperLabel',state.labels.join(','));
    return '?'+p.toString()+'#planner';
  }
  function flower(id){
    return '<g id="'+id+'" stroke-linecap="round" stroke-linejoin="round">'+
    '<path d="M72 154C87 139 91 125 83 108C77 94 72 82 83 65M80 132Q63 119 50 118M85 118Q101 106 112 102" fill="none" stroke="#6b7252" stroke-width="2.5"/>'+
    '<g fill="#758163" stroke="#58664b" stroke-width="1"><path d="M82 133Q54 138 45 113Q67 112 82 133Z"/><path d="M86 118Q92 98 117 96Q109 116 86 118Z"/><path d="M79 97Q57 94 51 78Q72 79 79 97Z"/></g>'+
    '<g fill="#a2a489" stroke="#7f8568" stroke-width="1"><path d="M62 124Q54 130 44 125Q52 118 62 124Z"/><path d="M94 109Q94 97 103 89Q105 100 94 109Z"/></g>'+
    '<g stroke="#ab5943" stroke-width="1.1" fill="#cb8069"><path d="M80 76Q65 75 60 61Q70 57 81 66Q70 47 79 42Q89 44 89 61Q95 46 105 50Q108 61 94 70Q107 65 110 73Q102 83 89 80Z"/>'+
    '<path d="M79 73Q79 63 86 63Q92 64 93 70Q92 77 85 78Z" fill="#deb95d" stroke="#a38242"/></g></g>';
  }
  function drawing(id,s){
    const free=s.key==='random', half=s.key==='half-drop', h=Number((s.repeat*5.4).toFixed(3)), middle=half?h/2:0;
    const stripe='<path d="M5 0v250m5-250v250m29-250v250m5-250v250" stroke="#919679" stroke-width="2"/><path d="M12 0v250m25-250v250" stroke="#b8b196" stroke-width="1"/>';
    const patt=[0,1,2].map((i)=>{
      let ypos=i===1?middle:0;
      return '<pattern id="'+id+'p'+i+'" x="'+(i*148)+'" y="'+(ypos+10)+'" width="'+(free?49:148)+'" height="'+(free?240:h)+'" patternUnits="userSpaceOnUse">'+(free?stripe:'<svg viewBox="0 0 148 160" width="148" height="'+h+'" preserveAspectRatio="none"><use href="#'+id+'f" x="-10" y="-4"/></svg>')+'</pattern>';
    }).join('');
    const lines=[0,1,2].map(i=>'<rect x="'+(148*i)+'" y="0" width="148" height="225" fill="url(#'+id+'p'+i+')"/>' ).join('');
    const markers=free?'':[0,1,2].map(i=>{const y=10+70/160*h+(i===1?middle:0);return '<path d="M'+(i*148+3)+' '+y+'h30" stroke="#8f282c" stroke-dasharray="4 3" stroke-width="1.3"/><circle cx="'+(i*148+3)+'" cy="'+y+'" r="2.5" fill="#8f282c"/>';}).join('');
    return '<svg aria-hidden="true" viewBox="0 0 444 225" preserveAspectRatio="xMidYMid meet" class="plab-svg"><defs>'+flower(id+'f')+patt+'</defs><rect width="444" height="225" fill="#f2e8d3"/>'+lines+'<path d="M148 0v225M296 0v225" stroke="#76776a" stroke-width="1.5"/>'+markers+'</svg>';
  }
  function mount(root){
    if(root.dataset.labReady)return;root.dataset.labReady='1';const id='plab'+(++serial);
    const s={key:'straight',repeat:24,labels:[]};
    root.innerHTML='<section class="plab" aria-labelledby="'+id+'-heading"><div class="plab-inner"><header class="plab-head"><div><p class="plab-kicker">Wallpaper workshop</p><h2 id="'+id+'-heading">See how the pattern meets.</h2></div><p>Lay three strips side by side. Change the match to see where the next flower falls, then take your roll details into the estimate.</p></header>'+
      '<div class="plab-grid"><figure class="plab-sample"><div class="plab-ruler" aria-hidden="true"><span>Strip one</span><span>Strip two</span><span>Strip three</span></div><div class="plab-paper" aria-hidden="true"></div><figcaption><b class="plab-headline"></b><span class="plab-description"></span></figcaption></figure>'+
      '<div class="plab-controls"><fieldset class="plab-group"><legend>Match on the roll label</legend><div class="plab-choices">'+Object.keys(matches).map(k=>'<label><input type="radio" name="'+id+'-match" value="'+k+'" '+(k==='straight'?'checked':'')+'><span>'+matches[k].name+'</span></label>').join('')+'</div></fieldset>'+
      '<div class="plab-repeatwrap"><label for="'+id+'-range">Example vertical repeat <output for="'+id+'-range" class="plab-value">24 in</output></label><input id="'+id+'-range" type="range" min="4" max="36" step=".5" value="24" class="plab-range"><p class="plab-offset"></p></div>'+
      '<fieldset class="plab-list plab-group"><legend>What can you bring to the estimate?</legend>'+[['pattern','Pattern name or number'],['repeat','Match and repeat from the label'],['lot','Batch or dye lot number']].map(([v,label])=>'<label><input type="checkbox" value="'+v+'"><span>'+label+'</span></label>').join('')+'</fieldset>'+
      '<a class="plab-cta" href="estimate.html?service=wallpaper#planner">Use these details in my estimate</a><p class="plab-small">A planning aid, not a roll calculator. Confirm dimensions and match against your actual roll label.</p></div></div>'+
      '<p class="plab-source">Match examples adapted from the <a href="https://www.wallcoverings.org/page/PatternMatches" target="_blank" rel="noopener noreferrer">Wallcoverings Association</a>. Drawing illustrates alignment, not a paper carried by the shop.</p><span class="plab-sr" role="status" aria-live="polite"></span></div></section>';
    const get=sel=>root.querySelector(sel), cta=get('.plab-cta');
    function update(announce){
      const m=matches[s.key],free=s.key==='random', msg=free?'No vertical offset to measure.':(s.key==='straight'?'Adjacent-strip offset: 0 in.':'Center-strip offset: '+inches(s.repeat/2)+'.');
      get('.plab-paper').innerHTML=drawing(id,s);
      get('.plab-headline').textContent=m.headline;get('.plab-description').textContent=m.note;
      const slider=get('.plab-range');slider.disabled=free;slider.setAttribute('aria-valuetext',inches(s.repeat));get('.plab-value').textContent=free?'Not needed':inches(s.repeat);
      get('.plab-offset').textContent=msg;const rr=route(s);cta.setAttribute('href','estimate.html'+rr);cta.setAttribute('data-offline-route','/estimate'+rr);
      if(announce)get('.plab-sr').textContent=m.name+'. '+m.note+' '+msg;
    }
    root.addEventListener('input',ev=>{if(ev.target.matches('.plab-range')){s.repeat=clamp(ev.target.value,4,36);update(false);}});
    root.addEventListener('change',ev=>{
      if(ev.target.matches('input[type=radio]'))s.key=ev.target.value;
      s.labels=[...root.querySelectorAll('.plab-list input:checked')].map(n=>n.value);update(!ev.target.matches('.plab-list input'));
    });
    update(false);
  }
  const start=()=>document.querySelectorAll('[data-paper-lab]').forEach(mount);
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
