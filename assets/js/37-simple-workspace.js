/* Code panel toggle, parts drawer, and click-to-open component controls. */
(()=>{
 const cvw=document.getElementById('cvw'),cv=document.getElementById('cv'),props=document.getElementById('props');
 if(!cvw||!cv||!props)return;
 const main=cvw.parentElement,bar=document.createElement('div');bar.id='vx-simple';
 const refit=()=>setTimeout(()=>window.dispatchEvent(new Event('resize')),60);
 const button=(text,cls,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=text;b.className=cls;b.onclick=fn;bar.append(b);};
 button('Code','',()=>{main.classList.toggle('vx-code');refit();});
 button('+ Add part','add',()=>main.classList.toggle('vx-parts'));
 cvw.append(bar);
 if(innerWidth>800)main.classList.add('vx-code');
 if(location.protocol==='file:')document.body.classList.add('vx-authenticated'); // sign-in can't load from a local file
 const isOpen=()=>!props.classList.contains('vx-inspector-closed')&&!props.hidden;
 let down=null;
 document.addEventListener('pointerdown',e=>{
  down=cv.contains(e.target)?[e.clientX,e.clientY]:null;
  if(main.classList.contains('vx-parts')&&!e.target.closest('#pal,#vx-simple'))main.classList.remove('vx-parts');
  if(isOpen()&&!e.target.closest('#props'))props.querySelector('.vx-inspector-close')?.click();
 },true);
 document.addEventListener('pointerup',e=>{
  if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>5)return; // a drag is not a click
  const x=e.clientX,y=e.clientY;down=null;
  setTimeout(()=>{ // let the canvas update the selection first
   const hit=document.elementsFromPoint(x,y).some(el=>el!==cv&&cv.contains(el)&&el.getBBox&&el.getBBox().width<600);
   if(hit&&typeof S!=='undefined'&&S.sel!=null&&!isOpen())document.getElementById('vx-component-controls-toggle')?.click();
  },40);
 });
 document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;main.classList.remove('vx-parts');props.querySelector('.vx-inspector-close')?.click();});
 refit();
})();

/* Faster opening: show the workspace at once to someone who was signed in last time.
   The sign-in check still runs and hides it again if they are signed out. */
(()=>{
 const KEY='vx-was-signed-in',body=document.body,has=()=>body.classList.contains('vx-authenticated');
 const note=document.createElement('style');
 note.textContent="body[data-r=sim]:not(.vx-authenticated)::after{content:'Loading VOLTIX…';position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);color:#9fb0c0;font:600 16px system-ui,sans-serif;pointer-events:none}";
 document.head.append(note);
 let seen=has();
 try{
  if(seen)localStorage.setItem(KEY,'1');
  else if(localStorage.getItem(KEY)){body.classList.add('vx-authenticated');seen=true;}
 }catch(e){}
 let was=has();
 new MutationObserver(()=>{
  const now=has();if(now===was)return;was=now;
  try{now?localStorage.setItem(KEY,'1'):localStorage.removeItem(KEY);}catch(e){}
 }).observe(body,{attributes:true,attributeFilter:['class']});
})();
