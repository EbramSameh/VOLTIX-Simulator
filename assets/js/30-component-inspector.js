/* VOLTIX selected-component inspector — persistent selection panel */
(()=>{
  const root=document.getElementById('props');
  const canvas=document.getElementById('cv');
  if(!root||!canvas)return;
  root.classList.add('vx-component-inspector');
  const pc=document.getElementById('pc');
  if(!pc)return;
  let selectedId=null, closed=true, renderQueued=false;
  const head=document.createElement('div');
  head.className='vx-inspector-head';
  head.innerHTML='<div class="vx-inspector-kicker">COMPONENT INSPECTOR</div><button type="button" class="vx-inspector-close" aria-label="Close component inspector" title="Close inspector">×</button>';
  const hero=document.createElement('div');
  hero.className='vx-inspector-hero';
  hero.innerHTML='<div class="vx-inspector-art"><svg viewBox="52 20 72 66" aria-hidden="true"></svg></div><div class="vx-inspector-title"><span class="vx-inspector-category"></span><strong></strong><small></small></div>';
  const meta=document.createElement('div');meta.className='vx-inspector-meta';
  const pins=document.createElement('div');pins.className='vx-inspector-pins';
  const controls=document.createElement('div');controls.className='vx-inspector-controls-label';controls.textContent='CONFIGURATION';
  root.insertBefore(head,pc);root.insertBefore(hero,pc);root.insertBefore(meta,pc);root.insertBefore(pins,pc);root.insertBefore(controls,pc);
  const close=()=>{closed=true;selectedId=null;root.hidden=true;};
  head.querySelector('button').addEventListener('click',e=>{e.preventDefault();e.stopPropagation();close();if(typeof S!=='undefined'){S.sel=null;if(typeof draw==='function')draw();}});
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function getSelected(){if(typeof S==='undefined'||!Array.isArray(S.parts))return null;return S.parts.find(x=>x.id===selectedId)||null;}
  function render(){
    if(closed||typeof S==='undefined'||typeof PT==='undefined')return;
    if(S.sel!=null&&S.parts.some(x=>x.id===S.sel))selectedId=S.sel;
    const p=getSelected();
    if(!p){root.hidden=true;return;}
    const d=PT[p.t];if(!d){root.hidden=true;return;}
    root.hidden=false;
    const art=hero.querySelector('svg');
    try{art.innerHTML=typeof shape==='function'?shape(p.t,d[4],null,d):'';}catch(e){art.innerHTML='';}
    hero.querySelector('.vx-inspector-category').textContent=d[1]||'Component';
    hero.querySelector('strong').textContent=d[0]||p.t;
    hero.querySelector('small').textContent=(d[3]||'').toString()+' · '+(typeof SUP!=='undefined'&&SUP[p.t]?SUP[p.t]:'Component model');
    const status=typeof SUP!=='undefined'&&SUP[p.t]?SUP[p.t]:'Model information';
    const labels=Array.isArray(d[3])?d[3]:String(d[3]||'').split(/[ ,|]+/).filter(Boolean);
    meta.innerHTML='<span><b>'+esc(status)+'</b><small>SIMULATION STATUS</small></span><span><b>'+labels.length+'</b><small>PIN COUNT</small></span><span><b>'+esc(d[1]||'General')+'</b><small>PART FAMILY</small></span>';
    pins.innerHTML='<div class="vx-inspector-section-title">PINOUT · CONNECTOR ORDER</div><div class="vx-inspector-pin-list">'+labels.map((x,i)=>'<span><b>'+String(i+1).padStart(2,'0')+'</b>'+esc(x)+'</span>').join('')+'</div>';
  }
  function queueRender(){if(renderQueued)return;renderQueued=true;requestAnimationFrame(()=>{renderQueued=false;render();});}
  // Only observe configuration controls; the inspector's own content is not observed.
  const observer=new MutationObserver(queueRender);observer.observe(pc,{childList:true,subtree:true});
  canvas.addEventListener('pointerup',()=>{if(typeof S!=='undefined'&&S.sel!=null){selectedId=S.sel;closed=false;}queueRender();});
  // A draw call may follow component selection; update after it settles.
  if(typeof draw==='function'){const prior=draw;window.draw=function(){const result=prior.apply(this,arguments);queueRender();return result;};}
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!closed){e.preventDefault();close();}});
  // Keep the selected component inspector visible until explicitly closed.
  render();
})();