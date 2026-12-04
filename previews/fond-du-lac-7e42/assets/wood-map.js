/* Fond du Lac Decorating | local woodwork finish schedule */
(function () {
  'use strict';
  var areas = [
    ['doors', 'Doors', 'Door leaves and their raised panels.'],
    ['casings', 'Window casings', 'The trim framing the window.'],
    ['baseboards', 'Baseboards', 'The low molding where the wall meets the floor.'],
    ['builtins', 'Built-ins', 'Shelves and fitted cabinetry.']
  ];
  var finishes = [
    ['keep', 'Keep existing', 'Leave the current finish alone.'],
    ['paint', 'Paint', 'Cover the grain with an opaque finish.'],
    ['stain', 'Stain', 'Keep wood grain visible.'],
    ['ask', 'Ask the crew', 'Discuss the options during the estimate.']
  ];
  var ex = {doors:'paint',casings:'keep',baseboards:'paint',builtins:'stain'};
  var serial = 0;
  function titleOf(list,key){var item=list.find(function (pair){return pair[0]===key;});return item?item[1]:'';}
  function surface(key,shapes){return '<g data-wm-region="'+key+'">'+shapes+'</g>';}
  function rect(x,y,w,h,cl){return '<rect class="'+cl+'" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"/>';}
  function svg(id){
    var line='wm-line',part='wm-surf',door=
      rect(27,45,129,200,part)+rect(37,56,109,189,part)+rect(46,67,91,71,line)+rect(46,153,91,77,line)+rect(51,72,81,61,line)+rect(51,158,81,67,line)+'<circle cx="136" cy="147" r="4" fill="#6a5844"/>';
    var window=rect(194,54,165,134,part)+rect(204,64,145,114,'wm-glass')+
      '<path d="M276 65v111M206 120h141" stroke="#826e53" stroke-width="4"/><path d="M224 93l19-16m70 69 14-12" stroke="#fff" stroke-width="2"/>'+
      rect(188,184,177,6,part)+rect(198,190,157,6,part);
    var base=rect(5,229,22,16,part)+rect(156,229,234,16,part)+rect(156,227,234,3,part)+rect(2,227,25,3,part);
    var built=rect(390,43,131,202,part)+rect(397,51,117,116,'wm-shadow')+
      rect(397,102,117,6,part)+rect(397,160,117,7,part)+rect(397,177,54,61,part)+rect(458,177,56,61,part)+rect(402,182,44,50,line)+rect(463,182,46,50,line)+
      '<g class="wm-props" fill="#c9c5a8" stroke="#716e60" stroke-width="1.25"><path d="M413 101V71h6v30zm8 0V65h7v36zm10 0-2-28 6-1 3 29z"/><path fill="#a8b6b3" d="M469 101c-10-2-10-9-6-13l3-5v-6h9v6l3 5c4 5 3 11-9 13z"/><path fill="#b89d87" d="M409 157v-16h28v16z"/><path d="M470 159v-25h7v25zm10 0v-32h7v32zm10 0-2-26 6-1 4 27z"/></g><circle cx="445" cy="207" r="2" fill="#4b4035"/><circle cx="464" cy="207" r="2" fill="#4b4035"/>';
    return '<svg viewBox="0 0 545 278" role="img" aria-label="Room elevation: door on the left, window in the middle, baseboard below and built-in shelves on the right. Use the labeled controls to set their finishes."><defs>'+
      '<pattern id="'+id+'grain" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="#b78456"/><path d="M3 0q3 8 0 16m5-16q-1 8 1 16" fill="none" stroke="#905d37" stroke-width="1"/></pattern>'+
      '<pattern id="'+id+'ask" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#f3ecdc"/><path d="m-1 7 8-8" stroke="#9c927a"/>'+'</pattern></defs>'+
      '<rect width="545" height="278" fill="#eae8df"/><path fill="#ddd8cb" d="M0 245h545v33H0z"/><g fill="none" stroke="#b7b2a3" stroke-width=".95"><path d="M0 17h545M0 22h545M0 242h545M0 248h545M57 278l30-30m125 30 10-30m128 30-11-30m139 30-30-30"/><path d="M0 263h545" stroke-opacity=".55"/></g>'+
      surface('doors',door)+surface('casings',window)+surface('baseboards',base)+surface('builtins',built)+'</svg>';
  }
  function mount(el){
    if(el.dataset.wmReady)return;el.dataset.wmReady='1';var id='wm'+(++serial)+'-',chosen={},active='doors',original=false;
    el.innerHTML='<section class="wm" aria-labelledby="'+id+'title"><div class="wm-title"><p class="wm-label">Woodwork finish planner</p><h2 id="'+id+'title">What stays wood?</h2><p>Mark the pieces to keep, paint or stain. Your choices become a finish schedule for the estimate.</p></div>'+
    '<div class="wm-main"><div class="wm-draw"><div class="wm-nav"><span>Room elevation</span><button type="button" data-wm-compare aria-pressed="false">View original</button></div>'+
    svg(id)+'<p class="wm-caption">Illustrative colors only. Final stain, paint and prep depend on the actual wood and existing finish.</p></div>'+
    '<div class="wm-work"><fieldset><legend>Choose a surface</legend><div class="wm-tabs">'+areas.map(function(v){return '<button type="button" data-wm-area="'+v[0]+'" aria-pressed="'+(active===v[0])+'">'+v[1]+'</button>';}).join('')+'</div></fieldset>'+
    '<fieldset><legend data-wm-prompt>Finish for doors</legend><div class="wm-options">'+finishes.map(function(v){return '<button type="button" class="wm-choice" data-wm-finish="'+v[0]+'" aria-pressed="false" title="'+v[2]+'"><i aria-hidden="true" class="wm-chip-'+v[0]+'"></i>'+v[1]+'</button>';}).join('')+'</div></fieldset>'+
    '</div></div><div class="wm-sheet"><div class="wm-sheethead"><span class="wm-label">Your finish schedule</span><button type="button" data-wm-example>Try an example room</button></div><ul class="wm-list">'+areas.map(function(v){return '<li><span>'+v[1]+'</span><b data-wm-result="'+v[0]+'">Not specified</b></li>';}).join('')+'</ul>'+
    '<div class="wm-bottom"><a data-wm-carry hidden>Add to my estimate</a><span data-wm-empty>Choose at least one finish to add it to your estimate.</span><button type="button" data-wm-clear hidden>Clear choices</button></div></div><p aria-live="polite" role="status" class="wm-a11y"></p></section>';
    var one=function(s){return el.querySelector(s);}, all=function(s){return Array.from(el.querySelectorAll(s));};
    var states={keep:'#bd9d74',paint:'#f6f3e9',stain:'url(#'+id+'grain)',ask:'url(#'+id+'ask)'};
    function update(message){
      var selected=areas.filter(function(v){return !!chosen[v[0]];});
      all('[data-wm-area]').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.wmArea===active));});
      all('[data-wm-finish]').forEach(function(b){b.setAttribute('aria-pressed',String(chosen[active]===b.dataset.wmFinish));});
      one('[data-wm-prompt]').textContent='Finish for '+titleOf(areas,active).toLowerCase();
      all('[data-wm-region]').forEach(function(g){var v=g.dataset.wmRegion;g.style.setProperty('--wm-color',original?'#bd9d74':(states[chosen[v]]||'#bd9d74'));g.classList.toggle('wm-active',v===active);});
      all('[data-wm-result]').forEach(function(b){var f=chosen[b.dataset.wmResult];b.textContent=f?titleOf(finishes,f):'Not specified';b.classList.toggle('wm-set',!!f);});
      var compare=one('[data-wm-compare]');compare.textContent=original?'Show my finishes':'View original';compare.setAttribute('aria-pressed',String(original));
      var link=one('[data-wm-carry]');link.hidden=!selected.length;one('[data-wm-empty]').hidden=!!selected.length;one('[data-wm-clear]').hidden=!selected.length;
      if(selected.length){var note='Woodwork finish schedule: '+selected.map(function(v){return v[1]+' — '+titleOf(finishes,chosen[v[0]]).toLowerCase();}).join('; ')+'.';var q=new URLSearchParams({service:'residential',notes:note}).toString();link.setAttribute('href','estimate.html?'+q+'#planner');link.dataset.offlineRoute='/estimate?'+q+'#planner';}else{link.removeAttribute('href');delete link.dataset.offlineRoute;}
      if(message)one('.wm-a11y').textContent=message;
    }
    el.addEventListener('click',function(e){var src=e.target.closest('button,[data-wm-region]');if(!src||!el.contains(src))return;
      if(src.hasAttribute('data-wm-area')||src.hasAttribute('data-wm-region')){active=src.dataset.wmArea||src.dataset.wmRegion;update('Choose a finish for '+titleOf(areas,active).toLowerCase()+'.');}
      else if(src.hasAttribute('data-wm-finish')){original=false;chosen[active]=src.dataset.wmFinish;update(titleOf(areas,active)+': '+titleOf(finishes,chosen[active])+'. Schedule updated.');}
      else if(src.hasAttribute('data-wm-example')){chosen=Object.assign({},ex);original=false;update('Example room loaded. Change any surface before adding it to your estimate.');}
      else if(src.hasAttribute('data-wm-clear')){chosen={};original=false;active='doors';update('Finish schedule cleared.');one('[data-wm-area="doors"]').focus();}
      else if(src.hasAttribute('data-wm-compare')){original=!original;update(original?'Original finishes shown. Your choices are kept.':'Your selected finishes shown.');}
    });update();
  }
  function init(){document.querySelectorAll('[data-wood-map]').forEach(mount);}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
