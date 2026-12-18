/* VOLTIX component controls — user-opened dock instead of auto-popup */
(()=>{
 const root=document.getElementById('props'),canvas=document.getElementById('cv'),pc=document.getElementById('pc'),toolbar=document.getElementById('wtb');
 if(!root||!canvas||!pc||!toolbar)return;
 root.classList.add('vx-component-inspector');
 let selectedId=null,open=false,queued=false;
 const toggle=document.createElement('button');toggle.type='button';toggle.id='vx-component-controls-toggle';toggle.textContent='Edit selected';toggle.title='Open controls for selected component';toolbar.insertBefore(toggle,toolbar.firstChild);
 const head=document.createElement('div');head.className='vx-inspector-head';head.innerHTML='<div class="vx-inspector-kicker">COMPONENT CONTROLS</div><button type="button" class="vx-inspector-close" aria-label="Close component controls" title="Close controls">×</button>';
 const hero=document.createElement('div');hero.className='vx-inspector-hero';hero.innerHTML='<div class="vx-inspector-art"><svg viewBox="52 20 72 66" aria-hidden="true"></svg></div><div class="vx-inspector-title"><span class="vx-inspector-category"></span><strong></strong><small></small></div>';
 const meta=document.createElement('div');meta.className='vx-inspector-meta';const pins=document.createElement('div');pins.className='vx-inspector-pins';const label=document.createElement('div');label.className='vx-inspector-controls-label';label.textContent='SENSOR / COMPONENT SETTINGS';
 root.insertBefore(head,pc);root.insertBefore(hero,pc);root.insertBefore(meta,pc);root.insertBefore(pins,pc);root.insertBefore(label,pc);
 const escapeHtml=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function selection(){if(typeof S==='undefined'||!Array.isArray(S.parts))return null;if(S.sel!=null&&S.parts.some(p=>p.id===S.sel))selectedId=S.sel;return S.parts.find(p=>p.id===selectedId)||null;}
 function render(){if(!open){root.classList.add('vx-inspector-closed');return;}if(typeof S==='undefined'||typeof PT==='undefined'){root.classList.add('vx-inspector-closed');return;}const p=selection();if(!p){root.hidden=true;root.classList.add('vx-inspector-closed');toggle.disabled=true;toggle.textContent='Select a component';return;}const d=PT[p.t];if(!d){root.hidden=true;root.classList.add('vx-inspector-closed');return;}root.hidden=false;root.classList.remove('vx-inspector-closed');toggle.disabled=false;toggle.textContent='Hide controls';
 try{hero.querySelector('svg').innerHTML=typeof shape==='function'?shape(p.t,d[4],null,d):'';}catch(e){hero.querySelector('svg').innerHTML='';}
 hero.querySelector('.vx-inspector-category').textContent=d[1]||'Component';hero.querySelector('strong').textContent=d[0]||p.t;hero.querySelector('small').textContent=(d[3]||'').toString()+' · '+(typeof SUP!=='undefined'&&SUP[p.t]?SUP[p.t]:'Component model');
 const status=typeof SUP!=='undefined'&&SUP[p.t]?SUP[p.t]:'Model information',pinsList=Array.isArray(d[3])?d[3]:String(d[3]||'').split(/[ ,|]+/).filter(Boolean);
 meta.innerHTML='<span><b>'+escapeHtml(status)+'</b><small>SIMULATION STATUS</small></span><span><b>'+pinsList.length+'</b><small>PIN COUNT</small></span><span><b>'+escapeHtml(d[1]||'General')+'</b><small>PART FAMILY</small></span>';
 pins.innerHTML='<div class="vx-inspector-section-title">PINOUT</div><div class="vx-inspector-pin-list">'+pinsList.map((x,i)=>'<span><b>'+String(i+1).padStart(2,'0')+'</b>'+escapeHtml(x)+'</span>').join('')+'</div>';
 }
 function queue(){if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;render();});}
 function close(){if(window.VOLTIXBuilderUX)window.VOLTIXBuilderUX.dismissSensor();open=false;root.hidden=true;root.classList.add('vx-inspector-closed');toggle.textContent='Edit selected';}
 toggle.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();if(open){close();return;}if(typeof S!=='undefined'&&S.sel!=null)selectedId=S.sel;if(!selection()){toggle.textContent='Select a component first';setTimeout(()=>toggle.textContent='Edit selected',1200);return;}open=true;render();if(window.VOLTIXBuilderUX&&selectedId!=null)window.VOLTIXBuilderUX.showSensor(selectedId);});
 head.querySelector('button').addEventListener('click',e=>{e.preventDefault();e.stopPropagation();close();});
 canvas.addEventListener('pointerup',e=>{const hit=e.target.closest&&e.target.closest('[data-drag]');if(typeof S!=='undefined'&&S.sel!=null)selectedId=S.sel;if(hit&&selectedId!=null){open=true;root.hidden=false;root.classList.remove('vx-inspector-closed');render();if(window.VOLTIXBuilderUX)window.VOLTIXBuilderUX.showSensor(selectedId);}toggle.disabled=false;toggle.textContent=open?'Hide controls':'Edit selected';queue();});
 if(typeof draw==='function'){const prior=draw;window.draw=function(){const r=prior.apply(this,arguments);queue();return r;};}
 const observer=new MutationObserver(queue);observer.observe(pc,{childList:true,subtree:true});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&open){e.preventDefault();close();}});
 root.hidden=true;root.classList.add('vx-inspector-closed');toggle.disabled=false;toggle.textContent='Edit selected';
 window.VOLTIXInspector={openFor(id){selectedId=id;open=true;root.hidden=false;root.classList.remove('vx-inspector-closed');render();},close(){close();},isOpen(){return open;},refresh:queue};
})();