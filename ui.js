const $=id=>document.getElementById(id)
let p,paused=false,lastEvent
const clock=s=>[Math.floor(s/3600),Math.floor(s/60)%60,Math.floor(s)%60].map(v=>String(v).padStart(2,'0')).join(':')
const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const rect=(x,y,w,h,color,r=3)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${color}"/>`
const navy='#244557',steel='#608394',mint='#0c9587',orange='#fa8e37'
$('line').innerHTML=`<defs><clipPath id="guard"><rect x="172" y="88" width="102" height="66"/></clipPath><linearGradient id="metal" x2="0" y2="1"><stop stop-color="#69838f"/><stop offset=".35" stop-color="#eff7fa"/><stop offset="1" stop-color="#577282"/></linearGradient></defs>
<ellipse cx="310" cy="224" rx="290" ry="9" fill="#d8e5e9"/>
${many(4,i=>`<text x="${[69,224,393,546][i]}" y="40" text-anchor="middle">${['01 FEED','02 SAW','03 VISION','04 DOCK'][i]}</text>`)}
${many(5,i=>rect(51+i*125,175,16,45,steel)+rect(45+i*125,216,28,7,navy))}
${rect(23,154,575,33,navy,12)}
${many(27,i=>`<circle cx="${38+i*21}" cy="170" r="8" fill="#89a7b4"/><circle cx="${38+i*21}" cy="170" r="3" fill="#364f5a"/>`)}
${rect(24,182,572,6,orange)}
${rect(162,74,122,80,steel)+rect(172,81,102,72,navy)+rect(147,63,152,25,orange)+rect(153,88,16,103,navy)+rect(277,88,16,103,navy)}
${many(6,i=>rect(155+6*i,70,3,11,navy))}
<g clip-path="url(#guard)"><g id="blade"><path d="M223 84v21" stroke="#c1d3d9" stroke-width="12"/><circle cx="223" cy="112" r="29" fill="#9db4bd" stroke="#d6e3e6" stroke-width="6" stroke-dasharray="5 3"/><circle cx="223" cy="112" r="10" fill="#425c6a"/></g></g>
${rect(438,80,12,104,navy)+rect(378,77,72,11,navy)+rect(371,83,45,25,mint)+rect(381,108,24,7,navy)}
<path id="beam" d="M382 115h22l36 39h-92z" fill="#0bd6bf" opacity=".3"/>
${rect(514,88,55,41,steel)+rect(520,95,43,25,navy)}
<text id="count" x="542" y="112" text-anchor="middle" style="fill:white"></text>
${rect(567,69,6,45,navy)+rect(560,52,20,28,navy)+rect(563,55,14,17,'#0bbe89')}
<rect id="lamp" x="563" y="55" width="14" height="17" rx="3"/>
<path d="M44 97h45m-11-10 11 10-11 10" fill="none" stroke="#608394" stroke-width="4" stroke-linejoin="round"/>
<g id="part">${rect(-39,132,78,22,'url(#metal)',5)}<ellipse cx="38" cy="143" rx="5" ry="11" fill="#486572" stroke="white"/></g>
${rect(30,249,560,5,'#d2e1e4')}<rect id="progress" x="30" y="249" height="5" rx="2" fill="#0e9586"/>`
for(let i=0;i<W*H;i++){
 const b=document.createElement('button')
 b.setAttribute('aria-label','Cell '+i);b.onclick=()=>{p.block(i);draw()};$('map').append(b)
}
// A series of contacts is AND. Parallel branches are OR. ! denotes an XIO.
function ladder(plant){
 const bits={EStop:plant.stop,Fault:!!plant.fault,Full:plant.queue.length>=4,
  Auto:plant.auto,Cycle:plant.jog,Hold:plant.hold,NextCell:!!plant.path?.length,
  AtDock:plant.robot===dock,Loaded:!!plant.load,Waiting:!!plant.queue.length,AtBay:!!plant.load&&plant.robot===plant.goal}
 const rows=[
  ['LineRun',['!EStop','!Fault','!Full',['Auto','Cycle']]],
  ['RobotEnable',['!EStop','!Hold']],
  ['Travel',['RobotEnable','NextCell']],
  ['Pick',['RobotEnable','AtDock','!Loaded','Waiting']],
  ['Store',['RobotEnable','Loaded','AtBay']]
 ]
 const green='#007f70',gray='#90a5b0'
 const wire=(x,y,X,Y,on)=>`<path d="M${x} ${y}L${X} ${Y}" stroke="${on?green:gray}" stroke-width="${on?3:2}"/>`
 const label=(x,y,t,c,cls='')=>`<text class="${cls}" text-anchor="middle" x="${x}" y="${y}" style="fill:${c}">${t}</text>`
 let svg=wire(60,12,60,478,true)+wire(910,12,910,478,false)
 const labels=[]
 rows.forEach(([name,inputs],i)=>{
  const y=[80,192,277,362,447][i]
  let power=true,left=60
  svg+=label(29,y+5,'00'+i,'#607985','bit')
  function contact(t,x,h){
   const nc=t.startsWith('!'),key=nc?t.slice(1):t
   const pass=bits[key]!==nc,on=power&&pass
   svg+=wire(x-72,h,x-9,h,power)+wire(x+9,h,x+72,h,on)
   svg+=wire(x-9,h-12,x-9,h+12,on)+wire(x+9,h-12,x+9,h+12,on)
   if(nc)svg+=wire(x-17,h+14,x+17,h-14,on)
   svg+=label(x,h-20,key,'#284756')+label(x,h+26,Number(bits[key]),on?green:'#506676','bit')
   return on
  }
  inputs.forEach((t,j)=>{
   const x=157+178*j
   svg+=wire(left,y,x-72,y,power)
   if(Array.isArray(t)){
    svg+=wire(x-72,y-34,x-72,y+34,power)
    const a=contact(t[0],x,y-34),b=contact(t[1],x,y+34)
    svg+=wire(x+72,y-34,x+72,y,a)+wire(x+72,y,x+72,y+34,b)
    power=a||b
   }else power=contact(t,x,y)
   left=x+72
  })
  bits[name]=power
  const color=power?green:'#627b88'
  labels.push(name+' '+(power?'on':'off'))
  svg+=wire(left,y,827,y,power)+wire(863,y,910,y,power)
  svg+=`<path d="M836 ${y-15}q-18 15 0 30 M854 ${y-15}q18 15 0 30" fill="none" stroke="${color}" stroke-width="3"/>`
  svg+=label(845,y-21,name,color)+label(845,y+5,power?'ON':'OFF',color,'bit')
 })
 return {svg,labels,bits}
}
let previousLogic=''
function showLogic(){
 $('monitor').textContent=paused?'Paused':'Live'
 if($('diagram').hidden)return
 const {svg,labels,bits}=ladder(p)
 if(previousLogic!==svg){
  $('rungs').innerHTML=svg
  $('rungs').setAttribute('aria-label',labels.join(', '))
  previousLogic=svg
 }
 $('explain').textContent='Line: '+p.status+' · Robot: '+p.mode+'. Bits show raw values. Travel, Pick and Store are requests checked every 0.5 simulated seconds.'
}
$('collapse').onclick=()=>{
 const hidden=$('diagram').hidden=!$('diagram').hidden
 $('collapse').setAttribute('aria-expanded',String(!hidden))
 $('collapse').textContent=hidden?'Show logic':'Hide logic'
 showLogic()
}
$('jump').onclick=()=>{if($('diagram').hidden)$('collapse').onclick()}

function draw(){
 showLogic()
 const q=p.progress/8000
 $('timer').textContent=(paused?'PAUSED':'SIM')+'  '+clock(p.t/4)
 $('metrics').innerHTML=['OEE','Accepted','Rejected','Stored','Line idle'].map((s,i)=>'<div><small>'+s+'</small><b>'+[p.oee.toFixed(1)+'%',p.good,p.bad,p.stored.reduce((a,b)=>a+b),Math.round(p.down/4)+' s'][i]+'</b></div>').join('')
 for(const [id,value,warn] of [['status',p.status,p.status!=='Running'],['state',p.mode,!p.path||p.hold||p.stop]]){
  $(id).className='push tag'+(warn?' warn':'');$(id).textContent=value
 }
 $('notice').textContent=p.stop?'Emergency stop latched. Release, then resume to continue.':p.fault?'Line stopped • '+p.fault+' — clear fault to recover.':!p.path?'No route to destination. Reopen an aisle.':p.queue.length===4?'Buffer full. Waiting for pickup.':paused?'Simulation paused. Press Resume to continue.':''
 $('part').setAttribute('transform','translate('+(68+q*470)+' 0)')
 $('blade').setAttribute('transform','translate(0 '+(-18+Math.max(0,24-Math.abs(223-(68+q*470))*.85))+')')
 $('beam').style.opacity=p.fault==='Vision offline'||p.stop?0:Math.abs(q-.69)<.09?.7:.18
 $('count').textContent=p.queue.length+'/4'
 $('lamp').setAttribute('fill',p.status==='Running'?'#4ee9a5':'#ff5d41')
 $('phase').textContent=['Feeding','Sawing','Inspecting','Unloading'][q<.27?0:q<.40?1:q<.78?2:3]
 $('progress').setAttribute('width',560*q)
 $('buffer').textContent='Buffer '+p.queue.length+' / 4'
 $('pct').textContent=p.rate+'%'
 $('jog').disabled=p.auto||p.jog||p.stop||!!p.fault||p.queue.length===4||paused
 $('inject').textContent=p.fault?'Clear fault':'Inject fault'
 $('fault').disabled=!!p.fault
 $('stop').textContent=p.stop?'Release stop':'■ Emergency stop'
 $('hold').textContent=p.hold?'Release robot':'Hold robot'
 $('pause').disabled=p.stop
 $('pause').textContent=paused?'Resume':'Pause'
 const path=new Set(p.path||[])
 Array.from($('map').children).forEach((b,i)=>{
  const bay=bays.indexOf(i)
  const type=i===p.robot?'bot':rack(i)?'rack':p.blocks.has(i)?'block':bay>=0||i===dock?'bay':path.has(i)?'path':''
  const label=type==='bot'?(p.load?'▣':'●'):type==='block'?'×':i===dock?'D':bay>=0?'ABC'[bay]:type==='path'?'•':''
  b.disabled=['bot','bay','rack'].includes(type)
  if(b.className!==type)b.className=type
  if(b.textContent!==label)b.textContent=label
 })
 $('cargo').textContent=p.load?'#'+p.load.id+' → Bay '+'ABC'[p.load.bay]:'Empty'
 $('travel').textContent=p.meters+' m traveled'
 $('stored').textContent=p.stored.map((n,i)=>'ABC'[i]+' · '+n).join('    ')
 $('temp').textContent=p.temp.toFixed(1)+' °C'
 const data=p.history.slice(-120)
 $('chart').innerHTML=[20,40,60,80].map(v=>`<text x="2" y="${144-v*1.6}">${v}°</text><path stroke="#e1e9eb" d="M38 ${140-v*1.6}H520"/>`).join('')+`<polyline fill="none" stroke="#098c81" stroke-width="3" points="${data.map((a,i)=>(520-(data.length-1-i)*4)+','+(140-a[1]*1.6)).join(' ')}"/>`
 if(lastEvent===p.events[0])return
 lastEvent=p.events[0]
 $('events').innerHTML=p.events.slice(0,60).map(([s,e])=>'<div><time>'+clock(s)+(s%1?String(s%1).slice(1):'')+'</time>'+e+'</div>').join('')
}
function init(){
 p=new Plant();paused=false;$('speed').value='2';$('fault').selectedIndex=0
 for(let i=0;i<420;i++)p.tick()
 $('mode').selectedIndex=0;$('feed').value=100;draw()
}
function action(id,fn){
 $(id).onclick=()=>{const msg=fn();if(msg)p.log(msg);draw()}
}
action('pause',()=>{paused=!paused;return paused?'Paused':'Resumed'})
action('stop',()=>{p.stop=!p.stop;paused=true;p.jog=false;return p.stop?'Emergency stop':'Stop released • Resume required'})
action('hold',()=>{p.hold=!p.hold;return p.hold?'Robot held':'Robot released'})
action('inject',()=>{p.fault=p.fault?'':$('fault').value;p.jog=false;return p.fault||'Fault cleared'})
action('clear',()=>{p.blocks.clear();p.plan();return 'Aisles cleared'})
action('jog',()=>{p.jog=true;return 'Manual cycle requested'})
$('mode').onchange=e=>{p.auto=!e.target.selectedIndex;p.jog=false;p.log(e.target.value+' mode');draw()}
$('feed').oninput=e=>{p.rate=Number(e.target.value);draw()}
$('reset').onclick=()=>{if(confirm('Clear session data and restart after warm-up?'))init()}
function download(name,header,rows){
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([header+'\n'+rows.map(r=>r.join(',')).join('\n')],{type:'text/csv'}))
 link.download=name+'.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),2000)
}
$('export').onclick=()=>download('telemetry','seconds,temp_C,feed_percent,accepted,rejected,queued,robot_m,oee_percent,line,robot',p.history)
$('logs').onclick=()=>download('events','seconds,event',p.events.slice().reverse())
init()
// Advance at most one cell per visual frame, including at 10x speed.
let budget=0
setInterval(()=>{
 if(paused){budget=0;return}
 budget+=Number($('speed').value)
 if(budget>=5){
  while(budget>=5){p.tick();budget-=5}
  draw()
 }
},50)
$('compare').onclick=()=>{
 $('compare').disabled=true
 $('compare').textContent='Simulating…'
 setTimeout(()=>{
  const rows=compareShifts()
  const headers=['Scenario','Accepted','Rejected','Stored','Idle (s)','Travel (m)','OEE (%)']
  $('report').innerHTML='<table><tr>'+headers.map(h=>'<th>'+h+'</th>').join('')+'</tr>'+rows.map(row=>'<tr>'+row.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</table><nav><small>Seed 42 · Full feed · Interruptions begin at shift start. Stored excludes queued and carried billets.</small><button class=push id=saveReport>↓ Results CSV</button></nav>'
  $('saveReport').onclick=()=>download('shifts',headers.join(','),rows)
  $('compare').disabled=false
  $('compare').textContent='Run comparison'
 },30)
}
