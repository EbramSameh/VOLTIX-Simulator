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

/* The simulator opens at once, signed in or not. Signing in is only for cloud features. */
(()=>{
 const style=document.createElement('style');
 style.textContent=`
 #top,#top *,body>header,body>header *,body>main,#wtb,#wtb *{pointer-events:auto!important}
 body[data-r=sim]>main{visibility:visible!important}
 @media(max-width:800px){
  html,body{max-width:100vw;overflow-x:hidden}
  #top{display:flex!important;flex-wrap:nowrap!important;overflow-x:auto!important;gap:8px;max-width:100vw}
  #top>*{flex:0 0 auto}
  #top nav{display:flex!important;flex-wrap:nowrap!important}
  #wtb{display:flex!important;flex-wrap:nowrap!important;justify-content:flex-start!important;overflow-x:auto!important;gap:8px;max-width:100vw}
  #wtb>*,#wtb .vx-run-controls>*{flex:0 0 auto}
  body[data-r=sim] .vx-workbar-brand{margin-left:0!important}
  body[data-r=sim]>main,#cvw{max-width:100vw;min-width:0}
  body[data-r=sim] main.vx-code #rp{max-width:100vw}
  html body[data-r=sim] #wtb#wtb{flex-wrap:wrap!important;overflow:visible!important;height:auto!important}
  html body[data-r=sim] #wtb#wtb .vx-run-controls{display:grid!important;grid-template-columns:repeat(4,1fr);width:100%!important;gap:6px}
  html body[data-r=sim] #wtb#wtb .vx-run-controls>*{min-width:0!important;width:100%!important;padding-left:4px;padding-right:4px}
  html body[data-r=sim]>main#main,html body[data-r=sim]>main{width:100vw!important;margin:0!important;left:0;right:0}
  html body .vx-run-controls.vx-run-controls{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr));width:calc(100vw - 100px)!important;gap:4px}
  html body .vx-run-controls.vx-run-controls>*{min-width:0!important;width:100%!important;padding-left:2px;padding-right:2px}
  #vx-simple button{padding:11px 14px}
  #cvw #props:not(.vx-inspector-closed){top:auto!important;bottom:8px!important;left:8px!important;right:8px!important;width:auto!important;max-height:55%!important}
  #cvw.vx-phone #pal{left:10px;width:auto!important}
 }`;
 document.head.append(style);
})();

/* Neutral theme: every navy, blue or purple in the style sheets becomes the same shade of grey. */
(()=>{
 const grey=(all,r,g,b,a)=>{
  const max=Math.max(r,g,b),min=Math.min(r,g,b);
  if(max===min||b!==max&&!(r===max&&b>g+40))return all;
  if(g>b-12&&g-r>40)return all; // keep teal
  let l=Math.round((max+min)/2);l=l<90?Math.round(l*.72):l;
  return a===undefined?`rgb(${l},${l},${l})`:`rgba(${l},${l},${l},${a})`;
 };
 const hex=h=>{
  let x=h.slice(1);if(x.length<6)x=[...x].map(c=>c+c).join('');
  const n=[0,2,4].map(i=>parseInt(x.slice(i,i+2),16)),a=x.length===8?(parseInt(x.slice(6),16)/255).toFixed(2):undefined;
  return grey(h,...n,a);
 };
 const convert=t=>t
  .replace(/#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b(?![^{;]*\{)/gi,hex)
  .replace(/rgba?\(\s*(\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\s*\)/g,(m,r,g,b,a)=>grey(m,+r,+g,+b,a));
 const walk=rules=>[...rules].forEach(rule=>{
  if(rule.style){const before=rule.style.cssText,after=convert(before);if(after!==before)rule.style.cssText=after;}
  if(rule.cssRules)walk(rule.cssRules);
 });
 const paint=()=>[...document.styleSheets].forEach(sheet=>{try{walk(sheet.cssRules);}catch(e){}});
 // Dark blue shapes drawn directly on the canvas (the workspace itself).
 const canvas=()=>document.querySelectorAll('#cv [fill^="#"]').forEach(el=>{
  const v=el.getAttribute('fill'),n=parseInt(v.slice(1,3),16)+parseInt(v.slice(3,5),16)+parseInt(v.slice(5,7),16);
  if(v.length===7&&n<200){const c=hex(v);if(c!==v)el.setAttribute('fill',c);}
 });
 paint();canvas();
 addEventListener('load',paint);setTimeout(paint,1500);
 new MutationObserver(paint).observe(document.head,{childList:true});
 const cv=document.getElementById('cv');
 if(cv)new MutationObserver(canvas).observe(cv,{childList:true,subtree:true});
})();
