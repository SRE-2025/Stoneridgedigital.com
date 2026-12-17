(function(){
  function switchView(button) {
    const root=button.closest('[data-hero]'),key=button.dataset.view,imgs=[...root.querySelectorAll('[data-image]')],src=root.querySelector('[data-credit="'+key+'"]');
    if(!src)return;
    for(const im of imgs){const select=im.dataset.image===key;im.style.opacity=select?'1':'0';im.setAttribute('aria-hidden',select?'false':'true');}
    root.querySelectorAll('[data-credit]').forEach(el=>el.hidden=el!==src);
    root.querySelectorAll('[data-view]').forEach(el=>el.setAttribute('aria-pressed',el===button?'true':'false'));
  }
  document.addEventListener('click',e=>{const b=e.target.closest('[data-view]');if(b)switchView(b);const menu=e.target.closest('.mobnav');if(menu)menu.closest('details').open=false;});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')document.querySelectorAll('.mob[open]').forEach(d=>{d.open=false;d.querySelector('summary').focus();});});
})();
