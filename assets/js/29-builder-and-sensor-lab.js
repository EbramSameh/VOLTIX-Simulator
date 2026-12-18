/* VOLTIX guided wiring and universal sensor stimulus panel. */
(()=>{
  if(window.VOLTIXBuilderUX)return;
  const $=s=>document.querySelector(s),root=$('#cvw')||$('#sim')||document.body;
  const style=document.createElement('style');
  style.textContent=`
  #vx-builder-dock{position:absolute;z-index:35;left:12px;top:12px;display:flex;gap:6px;align-items:center;flex-wrap:wrap;max-width:min(540px,calc(100% - 24px));padding:7px;background:#101a24eF;border:1px solid #3a4b5c;border-radius:11px;box-shadow:0 8px 24px #0006;backdrop-filter:blur(10px)}
  #vx-builder-dock button{border:1px solid #415367;background:#1b2936;color:#e7f0f8;border-radius:7px;padding:7px 10px;font:600 11px Inter, sans-serif;cursor:pointer}
  #vx-builder-dock button:hover,#vx-builder-dock button.active{border-color:#55d9d0;background:#183c43;color:#d7fffb}
  #vx-builder-status{font:11px Inter,sans-serif;color:#a8bdcd;min-width:130px}
  #vx-sensor-panel{position:absolute;z-index:34;right:12px;bottom:12px;width:min(280px,calc(100% - 24px));max-height:min(52%,390px);overflow:auto;background:#111c27f2;border:1px solid #3b4e60;border-radius:12px;padding:12px;color:#e5edf5;box-shadow:0 12px 30px #0008;backdrop-filter:blur(12px);display:none}
  #vx-sensor-panel.open{display:block}
  #vx-sensor-panel h3{font:700 13px Inter,sans-serif;margin:0 0 4px}
  #vx-sensor-panel p{font:11px Inter,sans-serif;color:#9fb2c3;margin:0 0 10px;line-height:1.45}
  #vx-sensor-panel label{display:block;font:11px Inter,sans-serif;color:#c8d6e2;margin:9px 0 4px}
  #vx-sensor-panel input,#vx-sensor-panel select{width:100%;accent-color:#52d6ce}
  #vx-sensor-panel .vx-sensor-value{font:10px 'JetBrains Mono',monospace;color:#70e4d8;float:right}
  #vx-sensor-panel .vx-sensor-head{display:flex;justify-content:space-between;gap:8px;align-items:center}
  #vx-sensor-panel button{border:1px solid #415367;background:#1b2936;color:#e7f0f8;border-radius:7px;padding:5px 8px;font-size:11px;cursor:pointer}
  #vx-sensor-panel .vx-sensor-note{padding:7px;background:#1b2b38;border-radius:7px;color:#9fc6d1}
  @media(max-width:700px){#vx-builder-dock{position:relative;left:auto;top:auto;margin:6px;max-width:calc(100% - 12px)}#vx-sensor-panel{position:relative;right:auto;bottom:auto;width:auto;max-height:240px;margin:6px}}


    #vx-sensor-panel .vx-dht-control{display:grid;gap:13px;margin-top:10px}
  #vx-sensor-panel .vx-dht-readouts{display:grid;grid-template-columns:1fr 1fr;gap:8px}
  #vx-sensor-panel .vx-dht-readouts>div{padding:11px;border:1px solid #30495a;border-radius:10px;background:#142431}
  #vx-sensor-panel .vx-dht-readouts span{display:block;font:10px Inter,sans-serif;letter-spacing:.08em;color:#9eb4c5}
  #vx-sensor-panel .vx-dht-readouts strong{display:block;margin-top:5px;font:700 25px 'JetBrains Mono',monospace;color:#67e0d5}
  #vx-sensor-panel .vx-dht-readouts small{font:500 12px Inter,sans-serif;color:#a8bdcd;margin-left:3px}
  #vx-sensor-panel .vx-dht-field{display:grid;gap:7px}
  #vx-sensor-panel .vx-dht-field label{margin:0;color:#d4e1eb;font-size:12px}
  #vx-sensor-panel .vx-dht-field input[type=range]{width:100%;height:7px;accent-color:#54d7ce;cursor:pointer}
  #vx-sensor-panel .vx-dht-number{display:flex;align-items:center;justify-content:space-between;color:#91a7b8;font-size:10px}
  #vx-sensor-panel .vx-dht-number input{width:78px;padding:7px 8px;background:#0d1721;border:1px solid #3a4e60;border-radius:7px;color:#eaf5fb;font:12px 'JetBrains Mono',monospace;text-align:right}
  #vx-sensor-panel .vx-dht-presets{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
  #vx-sensor-panel .vx-dht-presets button{padding:8px 4px;border-radius:8px;background:#172633;border-color:#354c5e;color:#c9d9e6;font:600 10px Inter,sans-serif}
  #vx-sensor-panel .vx-dht-presets button:hover{border-color:#54d7ce;background:#1a3940}
  #vx-sensor-panel .vx-dht-hint{margin:0;font-size:10px;color:#8299ab}
  #vx-sensor-panel .vx-us-control{display:grid;gap:12px;margin-top:8px}
  #vx-sensor-panel .vx-us-readout{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 13px;border:1px solid #30495a;border-radius:12px;background:linear-gradient(135deg,#132634,#17232e)}
  #vx-sensor-panel .vx-us-label{font:10px Inter,sans-serif;letter-spacing:.11em;color:#9eb4c5}
  #vx-sensor-panel .vx-us-value{font:700 32px 'JetBrains Mono',monospace;color:#67e0d5;line-height:1.15;margin-top:3px}
  #vx-sensor-panel .vx-us-value small{font:500 13px Inter,sans-serif;color:#a8bdcd;margin-left:5px}
  #vx-sensor-panel .vx-us-status{padding:6px 9px;border-radius:999px;background:#203a42;border:1px solid #3c6970;color:#b9f4ed;font:600 10px Inter,sans-serif;white-space:nowrap}
  #vx-sensor-panel .vx-us-range-visual{padding:3px 1px 0}
  #vx-sensor-panel .vx-us-track{height:10px;border-radius:999px;position:relative;background:linear-gradient(90deg,#ef7373 0%,#f2bb67 12%,#72d3b4 35%,#68c8e7 70%,#788be5 100%);box-shadow:inset 0 1px 3px #0006}
  #vx-sensor-panel .vx-us-marker{position:absolute;top:50%;width:15px;height:15px;border-radius:50%;transform:translate(-50%,-50%);background:#f4ffff;border:3px solid #43c8c0;box-shadow:0 0 0 3px #42c8c02b;transition:left .08s ease}
  #vx-sensor-panel .vx-us-scale{display:flex;justify-content:space-between;margin-top:7px;font:9px 'JetBrains Mono',monospace;color:#8299ab}
  #vx-sensor-panel label.vx-us-label{display:block;margin:0 0 -4px;font:11px Inter,sans-serif;letter-spacing:normal;color:#c4d4e1}
  #vx-sensor-panel .vx-us-slider{width:100%;height:7px;accent-color:#54d7ce;cursor:pointer}
  #vx-sensor-panel .vx-us-input-row{display:flex;align-items:center;justify-content:space-between;font:11px Inter,sans-serif;color:#aabccc}
  #vx-sensor-panel .vx-us-input-row>div{display:flex;align-items:center;gap:7px}
  #vx-sensor-panel .vx-us-input-row input{width:82px;padding:7px 8px;background:#0d1721;border:1px solid #3a4e60;border-radius:7px;color:#eaf5fb;font:12px 'JetBrains Mono',monospace;text-align:right}
  #vx-sensor-panel .vx-us-presets{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
  #vx-sensor-panel .vx-us-presets button{padding:7px 5px;border-radius:8px;background:#172633;border-color:#354c5e;color:#c9d9e6;font:600 10px Inter,sans-serif}
  #vx-sensor-panel .vx-us-presets button:hover{border-color:#54d7ce;background:#1a3940;color:#e0fffb}
  #vx-sensor-panel .vx-us-footnote{font:9px Inter,sans-serif;color:#7f94a5;text-align:center}
  `;
  document.head.appendChild(style);
  const dock=document.createElement('div');dock.id='vx-builder-dock';
  dock.innerHTML='<button id="vx-wire-help" class="active">Wire: click pin → pin</button><button id="vx-auto-wire">Auto-wire selected</button><button id="vx-undo-wire">Undo wire</button><button id="vx-clear-wires">Clear wires</button><span id="vx-builder-status">Select a pin to begin wiring.</span>';
  const panel=document.createElement('section');panel.id='vx-sensor-panel';
  panel.innerHTML='<div class="vx-sensor-head"><h3>Sensor controls</h3><button id="vx-sensor-close">Close</button></div><p>Adjust the selected sensor. Changes are applied to the simulation immediately.</p><div id="vx-sensor-controls"></div>';
  root.append(dock);
  const inspector=$('#props');
  if(inspector){
    panel.classList.add('vx-inspector-sensor-panel');
    inspector.append(panel);
  }else root.append(panel);
  const status=t=>{const e=$('#vx-builder-status');if(e)e.textContent=t};
  let lastSensorId=null,dismissedSensorId=null;
  const sensorTypes=()=>Object.keys(PT).filter(t=>/sensor|camera|biomedical|liquid|soil/i.test(PT[t][1]||'')||['pot','ldr','ntc','soil','gas','snd','pir','aicam','ir','flame','touch','hall','us','dht11','dht22','loadc','fsr','flex','rain','vibs','mpu6050','adxl345','bmp280','ina219','tmp36','lm35','acs712','vsens','uvs','ph','max30','emg','eeg','ecg','turb','tds','soilc','wlevel','mq135','sndl','lux','press','hallx','tcs','apds','qmc','npk'].includes(t));
  const isSensor=p=>!!p&&sensorTypes().includes(p.t);
  function renderSensor(){
    const host=$('#vx-sensor-controls'),p=typeof S!=='undefined'&&S.sel&&S.parts.find(x=>x.id===S.sel);
    if(!isSensor(p)){lastSensorId=null;panel.classList.remove('open');return}
    if(lastSensorId!==p.id){lastSensorId=p.id;dismissedSensorId=null}
    if(dismissedSensorId===p.id){panel.classList.remove('open');return}
    panel.classList.add('open');
    if(window.VOLTIXInspector&&typeof window.VOLTIXInspector.openFor==='function')window.VOLTIXInspector.openFor(p.id);
    const controls=(PR[p.t]||[]).filter(c=>['rng','num','sel','ohm','si'].includes(c.t));
    const fallback=[];
    if((p.k==='an'||p.k==='sx'||p.k==='vis')&&!AN[p.t]){if(p.st.val==null)p.st.val=50;AN[p.t]=(st,supply)=>supply*(Number(st.val||0)/100)}
    if(!controls.length){
      if(p.k==='dig'||p.k==='sw')fallback.push({k:'on',l:'Sensor state',t:'sel',o:['0 · inactive','1 · active']});
      else if(p.k==='an'||p.k==='sx'||p.k==='vis')fallback.push({k:'val',l:'Sensor level (%)',t:'rng',min:0,max:100,step:1});
      else if(p.k==='dht')fallback.push({k:'v',l:'Temperature (°C)',t:'rng',min:0,max:60,step:1},{k:'v2',l:'Humidity (%)',t:'rng',min:0,max:100,step:1});
      else if(p.k==='us')fallback.push({k:'v',l:'Distance (cm)',t:'rng',min:2,max:400,step:1});
    }
    const list=controls.length?controls:fallback;
    if(p.k==='dht'){
      if(Number(p.st.v)>1||Number(p.st.v)<0)p.st.v=(Math.max(-10,Math.min(50,Number(p.st.v)))+10)/60;
      if(Number(p.st.v2)>1||Number(p.st.v2)<0)p.st.v2=Math.max(0,Math.min(100,Number(p.st.v2)))/100;
      const tc=controls.find(c=>c.k==='v'),hc=controls.find(c=>c.k==='v2'),tmin=tc?.min??-10,tmax=tc?.max??50,tstep=tc?.step??1,hmin=hc?.min??0,hmax=hc?.max??100,hstep=hc?.step??1;
      const temp=Math.max(tmin,Math.min(tmax,-10+Number(p.st.v??.5)*60)),humidity=Math.max(hmin,Math.min(hmax,Number(p.st.v2??.5)*100));
      host.innerHTML='<div class="vx-dht-control"><div class="vx-dht-readouts"><div><span>TEMPERATURE</span><strong id="vx-dht-temp-value">'+temp+'<small>°C</small></strong></div><div><span>HUMIDITY</span><strong id="vx-dht-humidity-value">'+humidity+'<small>%</small></strong></div></div><div class="vx-dht-field"><label for="vx-dht-temp">Temperature</label><input id="vx-dht-temp" type="range" min="'+tmin+'" max="'+tmax+'" step="'+tstep+'" value="'+temp+'"><div class="vx-dht-number"><span>'+tmin+' to '+tmax+' °C</span><input id="vx-dht-temp-number" type="number" min="'+tmin+'" max="'+tmax+'" step="'+tstep+'" value="'+temp+'"></div></div><div class="vx-dht-field"><label for="vx-dht-humidity">Relative humidity</label><input id="vx-dht-humidity" type="range" min="'+hmin+'" max="'+hmax+'" step="'+hstep+'" value="'+humidity+'"><div class="vx-dht-number"><span>'+hmin+' to '+hmax+' %</span><input id="vx-dht-humidity-number" type="number" min="'+hmin+'" max="'+hmax+'" step="'+hstep+'" value="'+humidity+'"></div></div><div class="vx-dht-presets"><button type="button" data-dht-temp="22" data-dht-humidity="40">Room</button><button type="button" data-dht-temp="28" data-dht-humidity="65">Warm</button><button type="button" data-dht-temp="32" data-dht-humidity="85">Hot & humid</button></div><p class="vx-dht-hint">Adjust either slider or enter an exact value. Changes update the simulated sensor immediately.</p></div>';
      const setDht=(key,value)=>{const isTemp=key==='v',min=isTemp?tmin:hmin,max=isTemp?tmax:hmax,n=Math.max(min,Math.min(max,Number(value)||0));p.st[key]=isTemp?(n+10)/60:n/100;const slider=host.querySelector(isTemp?'#vx-dht-temp':'#vx-dht-humidity'),number=host.querySelector(isTemp?'#vx-dht-temp-number':'#vx-dht-humidity-number'),readout=host.querySelector(isTemp?'#vx-dht-temp-value':'#vx-dht-humidity-value');if(slider)slider.value=n;if(number)number.value=n;if(readout)readout.innerHTML=n+(isTemp?'<small>°C</small>':'<small>%</small>');if(typeof save==='function')try{save()}catch(e){}};
      [['#vx-dht-temp','v',true],['#vx-dht-temp-number','v',false],['#vx-dht-humidity','v2',true],['#vx-dht-humidity-number','v2',false]].forEach(([selector,key,live])=>{const el=host.querySelector(selector),update=e=>setDht(key,e.target.value);if(live)el.addEventListener('input',update);el.addEventListener('change',update)});
      host.querySelectorAll('[data-dht-temp]').forEach(btn=>btn.addEventListener('click',()=>{setDht('v',btn.dataset.dhtTemp);setDht('v2',btn.dataset.dhtHumidity)}));return;
    }
    if(p.k==='us'){
      const storedDistance=Number(p.st.v);if(storedDistance>1||storedDistance<0)p.st.v=(Math.max(2,Math.min(400,storedDistance))-2)/398;
      const current=Math.max(2,Math.min(400,2+Number(p.st.v??.5)*398));
      const zone=current<20?'Very close':current<80?'Near target':current<200?'Mid range':'Far target';
      const percent=((current-2)/398)*100;
      host.innerHTML='<div class="vx-us-control"><div class="vx-us-readout"><div><span class="vx-us-label">SIMULATED DISTANCE</span><div class="vx-us-value"><span id="vx-us-value">'+current+'</span><small>cm</small></div></div><div class="vx-us-status" id="vx-us-status">'+zone+'</div></div><div class="vx-us-range-visual"><div class="vx-us-track"><span class="vx-us-marker" id="vx-us-marker" style="left:'+percent+'%"></span></div><div class="vx-us-scale"><span>2 cm</span><span>100 cm</span><span>200 cm</span><span>400 cm</span></div></div><label class="vx-us-label" for="vx-us-slider">Adjust target distance</label><input id="vx-us-slider" class="vx-us-slider" type="range" min="2" max="400" step="1" value="'+current+'"><div class="vx-us-input-row"><span>Precise value</span><div><input id="vx-us-number" type="number" min="2" max="400" step="1" value="'+current+'"><span>cm</span></div></div><div class="vx-us-presets"><button type="button" data-us-value="5">5 cm</button><button type="button" data-us-value="20">20 cm</button><button type="button" data-us-value="50">50 cm</button><button type="button" data-us-value="100">100 cm</button><button type="button" data-us-value="200">200 cm</button><button type="button" data-us-value="400">Max</button></div><div class="vx-us-footnote">HC-SR04 simulated range · 2–400 cm</div></div>';
      const updateDistance=value=>{const n=Math.max(2,Math.min(400,Math.round(Number(value)||2)));p.st.v=(n-2)/398;const slider=host.querySelector('#vx-us-slider'),number=host.querySelector('#vx-us-number'),readout=host.querySelector('#vx-us-value'),marker=host.querySelector('#vx-us-marker'),state=host.querySelector('#vx-us-status');if(slider)slider.value=n;if(number)number.value=n;if(readout)readout.textContent=n;if(marker)marker.style.left=((n-2)/398*100)+'%';if(state)state.textContent=n<20?'Very close':n<80?'Near target':n<200?'Mid range':'Far target';if(typeof save==='function')try{save()}catch(e){}};
      host.querySelector('#vx-us-slider').addEventListener('input',e=>updateDistance(e.target.value));
      host.querySelector('#vx-us-number').addEventListener('change',e=>updateDistance(e.target.value));
      host.querySelectorAll('[data-us-value]').forEach(btn=>btn.addEventListener('click',()=>updateDistance(btn.dataset.usValue)));
      return;
    }
    host.innerHTML='<div class="vx-sensor-note">'+PT[p.t][0]+' · '+(SUP[p.t]||'Interactive stimulus controls')+'</div>'+list.map(c=>{
      const defaults={val:50,v:p.k==='us'?100:25,v2:50,on:0};const val=p.st[c.k]??(c.d??defaults[c.k]??c.min??0),num=typeof val==='number'?val:0;
      if(c.t==='sel')return '<label>'+c.l+'</label><select data-sensor-key="'+c.k+'">'+c.o.map(o=>'<option '+(String(val)===String(o)||String(val)===String(o).split(' · ')[0]?'selected':'')+'>'+o+'</option>').join('')+'</select>';
      const min=c.min??0,max=c.max??100,step=c.step??((max-min)/200||1);
      return '<label>'+c.l+' <span class="vx-sensor-value" data-value="'+c.k+'">'+num+'</span></label><input type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+Math.min(max,Math.max(min,num))+'" data-sensor-key="'+c.k+'">';
    }).join('')+(list.length?'':'<p>No editable stimulus is configured for this part yet.</p>');
    host.querySelectorAll('[data-sensor-key]').forEach(el=>el.addEventListener('input',()=>{
      const key=el.dataset.sensorKey;let value=el.value;
      const c=list.find(x=>x.k===key);if(c&&c.t!=='sel')value=Number(value);
      if(c&&c.t==='sel'&&key==='on')value=Number(value.split(' · ')[0]);
      p.st[key]=value;
      if((p.k==='an'||p.k==='sx'||p.k==='vis')&&key==='val'&&!AN[p.t])AN[p.t]=(st,supply)=>supply*(Number(st.val||0)/100);
      const out=host.querySelector('[data-value="'+key+'"]');if(out)out.textContent=value;
      if(typeof save==='function')try{save()}catch(e){}
    }));
  }
  $('#vx-sensor-close').onclick=()=>{const p=typeof S!=='undefined'&&S.parts.find(x=>x.id===S.sel);if(p)dismissedSensorId=p.id;panel.classList.remove('open');if(window.VOLTIXInspector)window.VOLTIXInspector.close()};
  dock.addEventListener('click',e=>{
    const id=e.target.id;
    if(id==='vx-wire-help'){S.pend=null;mark();status('Click one pin, then the pin it connects to. Press Esc to cancel.')}
    if(id==='vx-auto-wire'){const b=$('#awb');if(b)b.click();else status('Select a part first.')}
    if(id==='vx-undo-wire'){if(!S.wires.length)return status('There are no wires to undo.');S.wires.pop();S.pend=null;drawWires();draw();status('Last wire removed.')}
    if(id==='vx-clear-wires'){if(!S.wires.length)return status('There are no wires to clear.');if(!confirm('Remove every wire from this circuit?'))return;S.wires=[];S.pend=null;drawWires();draw();status('All wires cleared.')}
  });
  const priorConnect=connect;
  const pinObserver=e=>{
    const pin=e.target.closest&&e.target.closest('[data-pin]');
    if(pin){const name=pin.dataset.pin;status(S.pend?'Choose the destination pin.':'Start: '+name);setTimeout(()=>{if(!S.pend)status('Wire complete. Click another pin to start a new wire.')},80)}
  };
  svg.addEventListener('pointerdown',e=>{const target=e.target.closest&&e.target.closest('[data-drag]');if(target&&target.dataset.drag===dismissedSensorId)dismissedSensorId=null;},true);
  svg.addEventListener('pointerdown',pinObserver);
  svg.addEventListener('click',e=>{if(e.target.closest('[data-pin]'))setTimeout(renderSensor,0);},true);
  svg.addEventListener('pointerup',()=>setTimeout(renderSensor,0),true);
  const oldDraw=draw;
  draw=function(){oldDraw();renderSensor()};
  $('#vx-wire-help').title='Click a source pin and then a destination pin. Escape cancels.';
  window.VOLTIXBuilderUX={renderSensor,version:'1.1',sensorTypes:sensorTypes(),showSensor(id){lastSensorId=id;dismissedSensorId=null;renderSensor()},dismissSensor(){const p=typeof S!=='undefined'&&S.parts.find(x=>x.id===S.sel);if(p)dismissedSensorId=p.id;panel.classList.remove('open')}};
  renderSensor();
})();