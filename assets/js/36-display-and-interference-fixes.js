/* VOLTIX display, collision and wire-clearance fixes. Loaded after the legacy renderers. */
(()=> {
  const $=s=>document.querySelector(s);
  const svgNS='http://www.w3.org/2000/svg';
  const pl=$('#pl'),wl=$('#wl');
  if(!pl||!wl)return;

  // Keep the component artwork and pin labels above the wire layer.
  if(pl.parentNode===wl.parentNode)pl.parentNode.insertBefore(wl,pl);

  const owner=r=>r&&r[0]==='b'?'b':String(r||'').split(':')[0];
  const rects=(skipA,skipB)=>[
    ...(S.bx!=null&&skipA!=='b'&&skipB!=='b'?[{x:S.bx,y:S.by,w:S.bw,h:S.bh}]:[]),
    ...S.parts.filter(p=>p.id!==skipA&&p.id!==skipB).map(p=>({x:p.x,y:p.y,w:p.w||144,h:p.h||116}))
  ];
  const overlap=(a,b,pad=12)=>a.x<b.x+b.w+pad&&a.x+a.w+pad>b.x&&a.y<b.y+b.h+pad&&a.y+a.h+pad>b.y;
  const blocked=(a,b,obs)=>obs.some(r=>{
    if(Math.abs(a.y-b.y)<.5)return a.y>r.y-1&&a.y<r.y+r.h+1&&Math.max(Math.min(a.x,b.x),r.x)<Math.min(Math.max(a.x,b.x),r.x+r.w);
    if(Math.abs(a.x-b.x)<.5)return a.x>r.x-1&&a.x<r.x+r.w+1&&Math.max(Math.min(a.y,b.y),r.y)<Math.min(Math.max(a.y,b.y),r.y+r.h);
    return true;
  });
  const length=pts=>pts.slice(1).reduce((n,p,i)=>n+Math.abs(p.x-pts[i].x)+Math.abs(p.y-pts[i].y),0);
  function route(a,b,obs,prior){
    const xs=[(a.x+b.x)/2],ys=[(a.y+b.y)/2];
    obs.forEach(r=>{xs.push(r.x-20,r.x+r.w+20);ys.push(r.y-20,r.y+r.h+20)});
    const candidates=[
      [a,{x:a.x,y:b.y},b],
      [a,{x:b.x,y:a.y},b]
    ];
    xs.forEach(x=>candidates.push([a,{x,y:a.y},{x,y:b.y},b]));
    ys.forEach(y=>candidates.push([a,{x:a.x,y},{x:b.x,y},b]));
    let best=null,bestScore=Infinity;
    for(const raw of candidates){
      const pts=raw.filter((p,i)=>!i||Math.abs(p.x-raw[i-1].x)>.5||Math.abs(p.y-raw[i-1].y)>.5);
      if(pts.slice(1).some((p,i)=>blocked(pts[i],p,obs)))continue;
      let score=length(pts)+Math.max(0,pts.length-2)*18;
      for(const [u,v] of prior)for(let i=1;i<pts.length;i++){
        const p=pts[i-1],q=pts[i];
        if((Math.abs(p.x-q.x)<.5&&Math.abs(u.x-v.x)<.5&&Math.abs(p.x-u.x)<.5&&Math.max(Math.min(p.y,q.y),Math.min(u.y,v.y))<Math.min(Math.max(p.y,q.y),Math.max(u.y,v.y)))||
           (Math.abs(p.y-q.y)<.5&&Math.abs(u.y-v.y)<.5&&Math.abs(p.y-u.y)<.5&&Math.max(Math.min(p.x,q.x),Math.min(u.x,v.x))<Math.min(Math.max(p.x,q.x),Math.max(u.x,v.x))))score+=110;
        else if((Math.abs(p.x-q.x)<.5&&Math.abs(u.y-v.y)<.5&&u.x>Math.min(p.x,q.x)&&u.x<Math.max(p.x,q.x)&&p.y>Math.min(u.y,v.y)&&p.y<Math.max(u.y,v.y))||
                (Math.abs(p.y-q.y)<.5&&Math.abs(u.x-v.x)<.5&&p.x>Math.min(u.x,v.x)&&p.x<Math.max(u.x,v.x)&&u.y>Math.min(p.y,q.y)&&u.y<Math.max(p.y,q.y)))score+=70;
      }
      if(score<bestScore){bestScore=score;best=pts}
    }
    return best||[a,{x:a.x,y:b.y},b];
  }
  function pathData(points){
    const pts=points.filter((p,i)=>!i||Math.abs(p.x-points[i-1].x)>.1||Math.abs(p.y-points[i-1].y)>.1);
    return 'M'+pts.map(p=>p.x+','+p.y).join('L');
  }
  function drawRoutedWires(){
    const prior=[];
    const markup=S.wires.map((wire,i)=>{
      const a=pp(wire.a),b=pp(wire.b),da=dv(wire.a),db=dv(wire.b);
      const start={x:a.x+da[0],y:a.y+da[1]},end={x:b.x+db[0],y:b.y+db[1]};
      const obs=rects(owner(wire.a),owner(wire.b)).map(r=>({x:r.x-12,y:r.y-12,w:r.w+24,h:r.h+24}));
      const middle=route(start,end,obs,prior);
      const pts=[a,...middle,b];
      for(let j=1;j<pts.length;j++)prior.push([pts[j-1],pts[j]]);
      const d=pathData(pts),bad=SO.bad.some(q=>q.r===SO.f(wire.a)||q.r===SO.f(wire.b));
      const kinds=[kc(wire.a),kc(wire.b)],palette=['#43c6d9','#8298f5','#59c995','#c49af2','#e4a85e','#e58fa9'];
      const color=bad?'#ff3b6b':kinds.some(k=>['p5','pv'].includes(k))?'#f06b5d':kinds.includes('p3')?'#e6b65f':kinds.includes('g')?'#91a0ad':palette[i%palette.length];
      const label=(r)=>r[0]==='b'?r.slice(2):((S.parts.find(p=>p.id===r.split(':')[0])||{t:'part'}).t.toUpperCase()+'.'+r.split(':')[1]);
      return '<path class="wire-hit" data-w="'+i+'" tabindex="0" role="button" aria-label="Remove wire '+(i+1)+'" d="'+d+'"/>'+
        '<path class="wire" data-w="'+i+'" d="'+d+'" fill="none" stroke="'+color+'" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" pointer-events="none"><title>'+label(wire.a)+' → '+label(wire.b)+'</title></path>';
    }).join('');
    wl.innerHTML=markup;
  }
  window.drawWires=drawRoutedWires;
  const wireStyle=document.createElement('style');
  wireStyle.textContent=`
    #wl .wire-hit{fill:none;stroke:transparent;stroke-width:14;pointer-events:stroke;cursor:pointer}
    #wl .wire{filter:drop-shadow(0 1px 1px #0008)}
    #wl .wire-hit:focus{stroke:#ffffff55;outline:none}
  `;
  document.head.appendChild(wireStyle);

  // While dragging, find the nearest free position instead of stacking boards.
  function freeDragPosition(id,x,y){
    const p=id==='b'?S:part(id),w=id==='b'?S.bw:(p.w||144),h=id==='b'?S.bh:(p.h||116);
    const obs=[
      ...(id!=='b'?[{x:S.bx,y:S.by,w:S.bw,h:S.bh}]:[]),
      ...S.parts.filter(q=>q.id!==id).map(q=>({x:q.x,y:q.y,w:q.w||144,h:q.h||116}))
    ];
    const candidates=[{x,y}];
    obs.forEach(r=>candidates.push(
      {x:r.x-w-16,y},{x:r.x+r.w+16,y},
      {x,y:r.y-h-16},{x,y:r.y+r.h+16}
    ));
    const valid=candidates.filter(q=>q.x>=0&&q.y>=0&&q.x+w<=1800&&q.y+h<=1200&&!obs.some(r=>overlap({x:q.x,y:q.y,w,h},r,14)));
    valid.sort((a,b)=>(a.x-x)**2+(a.y-y)**2-((b.x-x)**2+(b.y-y)**2));
    return valid.length?[valid[0].x,valid[0].y]:[Math.max(0,Math.min(1800-w,x)),Math.max(0,Math.min(1200-h,y))];
  }
  window.addEventListener('pointermove',()=>{
    if(!D)return;
    const [x,y]=freeDragPosition(D.id,D.id==='b'?S.bx:D.o.x,D.id==='b'?S.by:D.o.y);
    if(D.id==='b'){S.bx=x;S.by=y}else{D.o.x=x;D.o.y=y}
    const g=$('#g-'+D.id);if(g)g.setAttribute('transform','translate('+x+','+y+')');
    drawWires();if(typeof drawPinOverlay==='function')drawPinOverlay();
  });
  try{drawRoutedWires()}catch(error){console.warn('VOLTIX wire routing refresh failed:',error)}
  window.VOLTIXInterferenceFix={version:'1.0',routedWires:true,wireLayer:'behind-components',dragCollisionPrevention:true};
})();