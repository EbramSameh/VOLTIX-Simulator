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
  // Shortest right-angle path around every body, with a small cost for turns and shared lanes.
  function route(a,b,obs,prior){
    const uniq=v=>[...new Set(v.map(Math.round))].sort((m,n)=>m-n);
    const xs=uniq([a.x,b.x,(a.x+b.x)/2,...obs.flatMap(r=>[r.x-6,r.x+r.w+6,r.x-18,r.x+r.w+18])]);
    const ys=uniq([a.y,b.y,(a.y+b.y)/2,...obs.flatMap(r=>[r.y-6,r.y+r.h+6,r.y-18,r.y+r.h+18])]);
    const at=(x,y)=>({x:xs[x],y:ys[y]}),sx=xs.indexOf(Math.round(a.x)),sy=ys.indexOf(Math.round(a.y));
    const open=[[0,sx,sy,-1,[at(sx,sy)]]],seen=new Set();
    while(open.length){
      let m=0;for(let i=1;i<open.length;i++)if(open[i][0]<open[m][0])m=i;
      const [cost,x,y,dir,path]=open.splice(m,1)[0],key=x+','+y+','+dir;
      if(seen.has(key))continue;seen.add(key);
      if(xs[x]===Math.round(b.x)&&ys[y]===Math.round(b.y))return [a,...path.slice(1,-1),b];
      [[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx,dy],d)=>{
        const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=xs.length||ny>=ys.length)return;
        const p=at(x,y),q=at(nx,ny);if(blocked(p,q,obs))return;
        const shared=prior.some(([u,v])=>dy===0?Math.abs(u.y-v.y)<1&&Math.abs(u.y-p.y)<6&&Math.max(Math.min(p.x,q.x),Math.min(u.x,v.x))<Math.min(Math.max(p.x,q.x),Math.max(u.x,v.x))
          :Math.abs(u.x-v.x)<1&&Math.abs(u.x-p.x)<6&&Math.max(Math.min(p.y,q.y),Math.min(u.y,v.y))<Math.min(Math.max(p.y,q.y),Math.max(u.y,v.y)));
        const len=Math.abs(q.x-p.x)+Math.abs(q.y-p.y);
        open.push([cost+len*(shared?4:1)+(dir>=0&&dir!==d?30:0),nx,ny,d,[...path,q]]);
      });
    }
    return [a,{x:a.x,y:b.y},b];
  }
  // Walk straight out of the pin until the point is clear of its own component.
  function escape(pin,d,ref){
    const boxes=rects().filter(r=>pin.x>=r.x-9&&pin.x<=r.x+r.w+9&&pin.y>=r.y-9&&pin.y<=r.y+r.h+9);
    let [dx,dy]=[Math.sign(d[0]),Math.sign(d[1])];
    if(!dx&&!dy)dy=1;
    const p={x:pin.x+d[0],y:pin.y+d[1]};
    for(let i=0;i<200&&boxes.some(r=>p.x>r.x-9&&p.x<r.x+r.w+9&&p.y>r.y-9&&p.y<r.y+r.h+9);i++){p.x+=dx*3;p.y+=dy*3;}
    return {x:Math.round(p.x),y:Math.round(p.y)};
  }
  function pathData(points){
    const pts=points.filter((p,i)=>!i||Math.abs(p.x-points[i-1].x)>.1||Math.abs(p.y-points[i-1].y)>.1);
    return 'M'+pts.map(p=>p.x+','+p.y).join('L');
  }
  function drawRoutedWires(){
    const prior=[];
    const markup=S.wires.map((wire,i)=>{
      const a=pp(wire.a),b=pp(wire.b),da=dv(wire.a),db=dv(wire.b);
      const start=escape(a,da),end=escape(b,db);
      const obs=rects().map(r=>({x:r.x-4,y:r.y-4,w:r.w+8,h:r.h+8}));
      const middle=route(start,end,obs,prior);
      const pts=[a,...middle,b];
      for(let j=1;j<pts.length;j++)prior.push([pts[j-1],pts[j]]);
      const d=pathData(pts),bad=SO.bad.some(q=>q.r===SO.f(wire.a)||q.r===SO.f(wire.b));
      const kinds=[kc(wire.a),kc(wire.b)],palette=['#43c6d9','#8298f5','#59c995','#c49af2','#e4a85e','#6fd3a5'];
      const color=bad?'#ff3b6b':kinds.some(k=>['p5','pv'].includes(k))?'#f06b5d':kinds.includes('p3')?'#e6b65f':kinds.includes('g')?'#91a0ad':palette[i%palette.length];
      const label=(r)=>r[0]==='b'?r.slice(2):((S.parts.find(p=>p.id===r.split(':')[0])||{t:'part'}).t.toUpperCase()+'.'+r.split(':')[1]);
      return '<path class="wire-hit" data-w="'+i+'" tabindex="0" role="button" aria-label="Remove wire '+(i+1)+'" d="'+d+'"/>'+
        '<path class="wire" data-w="'+i+'" d="'+d+'" fill="none" stroke="'+color+'" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" pointer-events="none"><title>'+label(wire.a)+' → '+label(wire.b)+'</title></path>';
    }).join('');
    const ends={};S.wires.forEach(w=>[w.a,w.b].forEach(r=>ends[r]=(ends[r]||0)+1));
    wl.innerHTML=markup+Object.keys(ends).filter(r=>ends[r]>1).map(r=>{const q=pp(r);return '<circle cx="'+q.x+'" cy="'+q.y+'" r="8" fill="#fff" pointer-events="none"/>';}).join('');
    S.parts.forEach(p=>{
      const g=document.getElementById('g-'+p.id);if(!g)return;
      const title=g.querySelector('.vx-part-title');
      if(title){title.setAttribute('x',(p.w||144)/2);title.setAttribute('text-anchor','middle');}
      // Two-lead parts: line the drawing up with its pins (it was drawn 12px too low).
      const art=g.querySelector('.vx-part-art');
      if(art&&['res','ind','dio','fuse'].includes(p.t))art.setAttribute('transform','translate('+Math.max(0,((p.w||144)-144)/2)+',0)');
      // Pi artwork already uses full-board coordinates, so it must not be shifted.
      if(art&&p.k==='piboard')art.removeAttribute('transform');
      g.classList.add('vx-k-'+p.k);
      if(!document.getElementById('i-'+p.id)){const n=document.createElementNS(svgNS,'g');n.id='i-'+p.id;g.appendChild(n);}
      // Some part types had no drawing at all: give them a module board.
      if(art&&!art.children.length){
        const t=art.transform.baseVal.consolidate(),ox=t?t.matrix.e:0,oy=t?t.matrix.f:0,cx=(p.w||144)/2-ox,y=40-oy;
        const box=(x,y,w,h,fill,extra='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="4" fill="'+fill+'" '+extra+'/>';
        if(p.k==='neo'){
          art.innerHTML=box(cx-68,y+10,136,30,'#1c1f22','stroke="#8b9096"')+[...Array(8)].map((_,i)=>
            box(cx-64+i*16,y+17,14,16,'#e9ecef')+'<circle id="nx'+i+'-'+p.id+'" cx="'+(cx-57+i*16)+'" cy="'+(y+25)+'" r="5" fill="#555b61"/>').join('');
        }else{
          art.innerHTML=box(cx-36,y,72,52,'#176b52','stroke="#7fd1b5"')+box(cx-18,y+10,36,26,'#202428')+
            '<text x="'+cx+'" y="'+(y+47)+'" text-anchor="middle" font-size="9" font-weight="700" fill="#fff">'+p.t.toUpperCase()+'</text>';
        }
      }
      // Legs: join every pin to the drawing so no pin floats on its own.
      if(art&&!['res','ind','dio','fuse','piboard','disp'].includes(p.k)){
        g.querySelector('.vx-legs')?.remove();
        const b=art.getBBox(),m=art.transform.baseVal.consolidate(),ox=m?m.matrix.e:0,oy=m?m.matrix.f:0;
        if(b.width){
          const l=b.x+ox+6,r=b.x+ox+b.width-6,t=b.y+oy+6,u=b.y+oy+b.height-6,clamp=(v,a,c)=>Math.max(a,Math.min(c,v));
          const legs=document.createElementNS(svgNS,'path');
          legs.setAttribute('class','vx-legs');legs.setAttribute('pointer-events','none');
          legs.setAttribute('d',pinsOf(p).map((n,i)=>{const [x,y]=pinPos(p,i);return x<l||x>r?(y>u?'M'+x+' '+y+'V'+u+'H'+clamp(x,l,r):'M'+x+' '+y+'H'+(x<l?l-16:r+16)+'V'+clamp(y,t,u)+'H'+clamp(x,l,r)):'M'+x+' '+y+'V'+clamp(y,t,u);}).join(''));
          g.insertBefore(legs,art);
        }
      }
      // Some artwork has no live element; add an empty one so Run does not crash.
      if(!document.getElementById('c-'+p.id)){const c=document.createElementNS(svgNS,'g');c.id='c-'+p.id;g.appendChild(c);}
    });
  }
  window.drawWires=drawRoutedWires;
  const wireStyle=document.createElement('style');
  wireStyle.textContent=`
    #pl .vx-legs{fill:none;stroke:#d9b46a;stroke-width:3;stroke-linejoin:round}
    #pl .vx-k-btn .ps{display:none}
    #pl .vx-k-btn,#pl .vx-k-sw,#pl .vx-k-dig{cursor:pointer}
    #pl .vx-down .vx-part-art{filter:brightness(1.6) drop-shadow(0 0 6px #5eead4)}
    #wl path.wire{stroke-width:5px!important}
    body[data-r=sim] .vx-workbar-brand{margin-left:240px!important}
    #pl .vx-physical-part .vx-part-title{font-size:13px;font-weight:700}
    #pl .vx-pin-label{font-size:10px;font-weight:700;fill:#fff;stroke:#0f1b28;stroke-width:3px;paint-order:stroke}
    #pl .ps{font-size:11px}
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

  // The drawings ignore the mouse, so handle presses on the whole part.
  const canvas=document.getElementById('cv');
  let held=null;
  const closeControls=()=>setTimeout(()=>document.querySelector('#props .vx-inspector-close')?.click(),90);
  canvas.addEventListener('pointerdown',e=>{
    const t=e.target;
    if(t.dataset.pin||t.dataset.ico||t.closest('foreignObject'))return;
    const g=t.closest('[data-drag]'),p=g&&S.parts.find(q=>q.id===g.dataset.drag);
    if(!p||!['btn','sw','dig'].includes(p.k))return;
    held={p,x:e.clientX,y:e.clientY};
    if(p.k==='btn'){p.st.on=1;document.getElementById('g-'+p.id)?.classList.add('vx-down');}
  });
  window.addEventListener('pointerup',e=>{
    if(!held)return;
    const {p,x,y}=held;held=null;
    if(p.k==='btn')p.st.on=0;
    else if(Math.hypot(e.clientX-x,e.clientY-y)<6)p.st.on=p.st.on?0:1; // dragging does not toggle
    const g=document.getElementById('g-'+p.id);g?.classList.toggle('vx-down',!!p.st.on);
    closeControls();
  });

  // Keep Code, Serial and Diagnostics visible; the other tabs sit under More.
  const tabs=document.querySelector('nav.tabs');
  if(tabs){
    const extra=['gw','sig','meas'].map(t=>tabs.querySelector('[data-t="'+t+'"]')).filter(Boolean);
    const more=document.createElement('button');more.type='button';more.textContent='More';
    let open=false;const show=()=>{extra.forEach(b=>b.style.display=open?'':'none');more.textContent=open?'Less':'More';};
    more.onclick=e=>{e.stopPropagation();open=!open;show();};
    tabs.append(more);show();
  }

  // "Sensor level" slider writes st.val, but the potentiometer and analog sensors read st.v.
  const applyLevel=e=>{
    if(!e.target.closest?.('#props')||e.target.type!=='range')return;
    setTimeout(()=>S.parts.forEach(p=>{
      if(p.k!=='an'||p.st.val==null||p.st.val===p.st.seen)return;
      p.st.seen=p.st.val;p.st.v=Math.max(0,Math.min(1,Number(p.st.val)/100));
    }),0);
  };
  document.addEventListener('input',applyLevel);
  document.addEventListener('change',applyLevel);
})();