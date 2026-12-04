/* Fond Du Lac Decorating | browser-only estimate worksheet */
(function () {
  'use strict';
  const types = {
    wallpaper: {
      name: 'Wall coverings',
      room: 'Which room is it?', rooms: ['Powder room', 'Dining room', 'Bedroom', 'Entry or hall', 'Another space'],
      wall: 'What’s on the walls now?', walls: ['Paint', 'Wallpaper', 'Bare or new drywall', 'Not sure'],
      work: 'What would you like done?', jobs: ['Hang new wallpaper', 'Remove and rehang', 'Remove wallpaper only', 'I’d like advice'],
      area: 'How much of the room?', areas: ['One feature wall', 'Whole room', 'Several rooms', 'Still deciding'],
      note: 'For example: the old paper is lifting behind the sink.'
    },
    residential: {
      name: 'Residential painting',
      room: 'Which area is it?', rooms: ['One interior room', 'Several rooms', 'Stairway or hall', 'Another indoor space'],
      wall: 'What finish is there now?', walls: ['Painted', 'Stained', 'Bare or unfinished', 'A mix or not sure'],
      work: 'What would you like painted?', jobs: ['Walls or ceilings', 'Trim or doors', 'Interior woodwork', 'A mix of surfaces'],
      area: 'How would you describe its condition?', areas: ['Ready for a refresh', 'Chipping or peeling', 'Stains or patches', 'I’d like advice'],
      note: 'For example: the hallway trim is chipped around two doors.'
    },
    commercial: {
      name: 'Commercial painting',
      room: 'What kind of space is it?', rooms: ['Office', 'Shop or showroom', 'Restaurant', 'Shared building space', 'Another space'],
      wall: 'What is the space like now?', walls: ['Open for business', 'Vacant', 'Under renovation', 'Not sure yet'],
      work: 'Which surfaces need attention?', jobs: ['Interior walls or ceilings', 'Doors or trim', 'Interior woodwork', 'Several surface types'],
      area: 'When can crews access it?', areas: ['During business hours', 'After hours', 'In phases', 'Still working that out'],
      note: 'For example: the lobby stays open during business hours.'
    }
  };
  const examples = {
    wallpaper: ['Powder room', 'Wallpaper', 'Remove and rehang', 'Whole room', 'The paper is lifting near the sink. I have a new pattern picked out.'],
    residential: ['One interior room', 'Painted', 'Walls or ceilings', 'Stains or patches', 'The ceiling has a few old patch repairs that show through the finish.'],
    commercial: ['Shop or showroom', 'Open for business', 'Interior walls or ceilings', 'In phases', 'The display wall can be cleared one section at a time.']
  };
  const esc = (value) => String(value == null ? '' : value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let serial = 0;
  const firstState = (service) => ({ service, step: 0, room: '', wall: '', work: '', area: '', note: '', photo: null, sample: false });
  function initialService(node) {
    const hashQuery = location.hash.includes('?') ? location.hash.split('?')[1].split('#')[0] : '';
    const value = new URLSearchParams(hashQuery).get('service') || new URLSearchParams(location.search).get('service') || node.dataset.service;
    return Object.prototype.hasOwnProperty.call(types, value) ? value : 'wallpaper';
  }
  function mount(node) {
    if (node.dataset.fdlReady) return;
    node.dataset.fdlReady = 'true';
    const id = 'fdlw-' + (++serial);
    let state = firstState(initialService(node)), photoVersion = 0;
    const params=new URLSearchParams(node.dataset.handoff || location.search);
    if(state.service==='residential' && params.has('notes')){
      const scope=params.get('notes').replace(/[\u0000-\u001f]/g,' ').slice(0,480);
      if(scope){state.note=scope;state.work='Interior woodwork';}
    }
    if(state.service==='wallpaper' && params.has('paperMatch')){
      const m=({straight:'straight', 'half-drop':'half-drop',random:'random/free'})[params.get('paperMatch')];
      const rep=Number(params.get('paperRepeat'));const sels=(params.get('paperLabel')||'').split(',').filter(x=>['pattern','repeat','lot'].includes(x));
      if(m){state.note='Wallpaper planning notes (confirm against the roll label): '+m+' match'+(m!=='random/free'&&rep>0&&rep<=128?', '+rep+' in. vertical repeat':'')+'.'+(sels.length?' Roll-label checklist: '+sels.map(x=>({pattern:'pattern number',repeat:'match and repeat',lot:'dye lot/run'}[x])).join(', ')+'.':'');}
    }
    const hasHandoff=!!state.note;
    const serve = () => types[state.service];
    const txt = () => {
      const groups = summaryItems();
      return ['FOND DU LAC DECORATING', state.sample ? 'Sample project brief' : 'Project brief', '', ...groups.map(g=>g[0]+': '+g[1]),
        'Project notes: '+(state.note.trim() || 'None added'), 'Room photo: '+(state.photo ? 'Selected on this device; not included in this text file.' : 'None added'), '', 'Preview worksheet. No request has been sent.'].join('\n');
    };
    function summaryItems() {
      return [
        ['Service', serve().name],
        [state.service === 'commercial' ? 'Property' : 'Project area', state.room],
        [state.service === 'commercial' ? 'Occupancy' : 'Existing finish', state.wall],
        ['Requested work', state.work],
        [state.service === 'wallpaper' ? 'Coverage' : state.service === 'commercial' ? 'Access' : 'Condition', state.area]
      ];
    }
    function promptForEstimator() {
      if (state.service === 'wallpaper') {
        if (state.work === 'Remove wallpaper only') return 'After removal, do you want the walls prepared for paint or another wall covering?';
        if (state.work !== 'Remove wallpaper only' && /pattern|paper/i.test(state.note) && /picked|chosen|ordered|selected/i.test(state.note)) return 'Do you have the roll label or pattern repeat for the new paper?';
        if (state.wall === 'Wallpaper' || state.work === 'Remove and rehang') return 'Is the existing paper lifting anywhere, and have you picked the replacement pattern?';
        if (state.area === 'One feature wall') return 'Which wall will carry the pattern, and are there windows or doors to work around?';
        return 'Have you chosen the paper, and are there any surfaces or corners you want us to look at closely?';
      }
      if (state.service === 'commercial') return state.area === 'After hours' || state.area === 'In phases' ? 'Which part of the space could be cleared first, and when does it need to reopen?' : 'Are there busy hours or areas that need to stay open during the work?';
      return 'Which surfaces need the most prep before the new finish goes on?';
    }
    const pick = (field, wording, list) => '<fieldset class="fdlw-field" data-fdl-field="'+field+'"><legend>'+esc(wording)+'</legend><div class="fdlw-picks">'+list.map((val, i) =>
      '<label class="fdlw-choice"><input type="radio" name="'+id+'-'+field+'" value="'+esc(val)+'" '+(state[field] === val ? 'checked ' : '')+'data-field="'+field+'"><span>'+esc(val)+'</span></label>'
    ).join('')+'</div></fieldset>';
    function photoMarkup() {
      return state.photo ? '<div class="fdlw-photo-set"><img alt="Your selected room" src="'+esc(state.photo.src)+'"><div><b>Room photo added</b><span>'+esc(state.photo.name)+'</span><button class="fdlw-text" type="button" data-do="removephoto">Remove photo</button></div></div>' :
      '<label class="fdlw-upload">Choose a room photo<input data-field="photo" type="file" accept="image/jpeg,image/png,image/webp"></label>';
    }
    function view(focusTitle) {
      const s = serve(), progress = ['The space','The work','Project brief'];
      const top = '<div class="fdlw-bar"><span>Estimate worksheet</span><span>0'+(state.step+1)+' / 03</span></div>'+
        '<ol aria-label="Progress" class="fdlw-steps">'+progress.map((label,i)=>'<li '+(i===state.step?'aria-current="step"':'')+' class="'+(i<=state.step?'fdlw-reached':'')+'"><span>'+esc(label)+'</span></li>').join('')+'</ol>';
      const title=(str)=>'<h3 tabindex="-1" class="fdlw-title" id="'+id+'-title">'+str+'</h3>';
      let body='';
      if (state.step===0) {
        body = title('Tell us about the space.')+'<div class="fdlw-service"><label for="'+id+'-service">Type of work</label><select id="'+id+'-service" data-field="service">'+Object.entries(types).map(([key,z])=>'<option value="'+key+'" '+(key===state.service?'selected':'')+'>'+esc(z.name)+'</option>').join('')+'</select></div>'+
          (hasHandoff&&state.note?'<aside class="fdlw-nextquestion"><span>Saved to your project notes</span><p>'+esc(state.note)+'</p></aside>':'')+pick('room',s.room,s.rooms)+pick('wall',s.wall,s.walls);
      } else if (state.step===1) {
        body=title('What do you have in mind?')+pick('work',s.work,s.jobs)+pick('area',s.area,s.areas)+
        '<div class="fdlw-field"><label for="'+id+'-note">Anything else we should know? <small>Optional</small></label><textarea id="'+id+'-note" data-field="note" maxlength="500" rows="2" placeholder="'+esc(s.note)+'">'+esc(state.note)+'</textarea></div>'+
        '<div class="fdlw-field"><div class="fdlw-photo-label">Room photo <small>Optional</small></div><div data-fdl-photo>'+photoMarkup()+'</div><p class="fdlw-hint">JPG, PNG or WebP, up to 10 MB. Your photo stays on your device.</p></div>';
      } else {
        body=title(state.sample?'Example project brief':'Your project brief')+'<p class="fdlw-intro">'+(state.sample?'A filled-in example of what the shop could see before an estimate.':'Here’s what the shop would know before an estimate.')+'</p>'+
        '<dl class="fdlw-summary">'+summaryItems().map(item=>'<div><dt>'+esc(item[0])+'</dt><dd>'+esc(item[1])+'</dd></div>').join('')+
        (state.note.trim()?'<div class="fdlw-full"><dt>Project notes</dt><dd>'+esc(state.note.trim())+'</dd></div>':'')+
        (state.photo?'<div class="fdlw-full"><dt>Room photo</dt><dd><img class="fdlw-briefphoto" alt="Room photo for this brief" src="'+esc(state.photo.src)+'"></dd></div>':'')+'</dl>'+
        '<aside class="fdlw-nextquestion"><span>A good first question</span><p>'+esc(promptForEstimator())+'</p></aside>'+
        '<p class="fdlw-hint">Preview only. This brief has not been sent.</p>';
      }
      const actions = state.step === 0 ? '<button type="button" class="fdlw-primary" data-do="next">Next: the work <span aria-hidden="true">→</span></button><button type="button" class="fdlw-text" data-do="example">See a filled-in example</button>' :
        state.step === 1 ? '<button type="button" class="fdlw-primary" data-do="next">See my project brief <span aria-hidden="true">→</span></button><button type="button" class="fdlw-text" data-do="back">Back to the space</button>' :
        '<button type="button" class="fdlw-primary" data-do="save">Save brief as text <span aria-hidden="true">↓</span></button><button type="button" class="fdlw-text" data-do="edit">Edit this brief</button><button type="button" class="fdlw-text" data-do="reset">'+(state.sample?'Start my own':'Start over')+'</button>';
      node.innerHTML='<section class="fdlw" aria-labelledby="'+id+'-title">'+top+'<div class="fdlw-body">'+body+'<p class="fdlw-error" role="alert"></p><div class="fdlw-actions">'+actions+'</div></div></section>';
      if(focusTitle)node.querySelector('.fdlw-title').focus();
    }
    function report(message) {const v=node.querySelector('.fdlw-error'); if(v)v.textContent=message;}
    node.addEventListener('change', function(e) {
      const f=e.target.dataset.field;
      if(f==='service' && Object.prototype.hasOwnProperty.call(types,e.target.value)) {if(state.service===e.target.value)return;photoVersion++;state=firstState(e.target.value);view(false);node.querySelector('[data-field="service"]').focus();return;}
      if(['room','wall','work','area'].includes(f)){state[f]=e.target.value;state.sample=false;report('');return;}
      if(f==='photo') {
        const file=e.target.files && e.target.files[0]; if(!file)return;
        const version=++photoVersion;
        if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>10*1024*1024){e.target.value='';report('Choose a JPG, PNG or WebP under 10 MB. You can also continue without a photo.');return;}
        report('');
        const reader=new FileReader();
        reader.onload=()=>{if(version!==photoVersion)return;const probe=new Image();probe.onload=()=>{if(version!==photoVersion)return;state.photo={src:String(reader.result),name:file.name};state.sample=false;view(false);node.querySelector('[data-do="removephoto"]')?.focus();};probe.onerror=()=>{if(version===photoVersion)report('That image couldn’t be opened. Please choose a different photo.');};probe.src=String(reader.result);};
        reader.onerror=()=>{if(version===photoVersion)report('That photo couldn’t be read. Please choose another one.');};reader.readAsDataURL(file);
      }
    });
    node.addEventListener('input',e=>{if(e.target.dataset.field==='note'){state.note=e.target.value;state.sample=false;}});
    node.addEventListener('click', function(e){
      const button=e.target.closest('[data-do]');if(!button||!node.contains(button))return;
      const action=button.dataset.do;
      if(action==='next') {
        const required=state.step===0?['room','wall']:['work','area'];
        const miss=required.find(f=>!state[f]);
        if(miss){const fs=node.querySelector('[data-fdl-field="'+miss+'"]');report('Choose an answer for “'+fs.querySelector('legend').textContent+'” to continue.');fs.querySelector('input').focus();return;}
        state.step=Math.min(2,state.step+1);
      } else if(action==='back'){state.step=Math.max(0,state.step-1);}
      else if(action==='edit'){state.step=0;}
      else if(action==='reset'){photoVersion++;state=firstState(state.service);}
      else if(action==='removephoto'){photoVersion++;state.photo=null;view(false);node.querySelector('[data-field="photo"]').focus();return;}
      else if(action==='example'){photoVersion++;const a=examples[state.service];state=Object.assign(firstState(state.service),{step:2,sample:true,room:a[0],wall:a[1],work:a[2],area:a[3],note:a[4]});}
      else if(action==='save'){const u=URL.createObjectURL(new Blob([txt()],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=u;a.download=(state.sample?'Sample-':'')+'Fond-du-Lac-Project-Brief.txt';node.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1200);return;}
      else return;
      view(true);
    });
    node.fdlOpenExample = function () {
      photoVersion++; const a=examples[state.service];
      state=Object.assign(firstState(state.service),{step:2,sample:true,room:a[0],wall:a[1],work:a[2],area:a[3],note:a[4]});
      view(true);
    };
    view(false);
  }
  document.addEventListener('click', function(e){
    const trigger=e.target.closest && e.target.closest('[data-start-example]');
    if(!trigger) return;
    const target=(trigger.getAttribute('aria-controls') && document.getElementById(trigger.getAttribute('aria-controls'))) || document.getElementById('planner') || document.querySelector('[data-planner]');
    const node=target && (target.matches('[data-planner]') ? target : target.querySelector('[data-planner]'));
    if(!node)return;
    e.preventDefault(); mount(node); node.fdlOpenExample();
    /* Keep the current standalone page hash; a preview may use fragments for navigation. */
    node.scrollIntoView({block:'start',behavior:'auto'});
  });
  const mountAll=(root=document)=>{if(root.matches?.('[data-planner]'))mount(root);root.querySelectorAll?.('[data-planner]').forEach(mount);};
  window.FDLPlanner={mountAll};
  function boot(){mountAll();if(typeof MutationObserver!=='undefined')new MutationObserver(records=>records.forEach(r=>r.addedNodes.forEach(el=>{if(el.nodeType===1&&!el.closest('.fdlw'))mountAll(el); }))).observe(document.body,{childList:true,subtree:true});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
