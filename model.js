// One simulation tick is 250 ms. Each grid cell represents one metre.
const W=15,H=9,dock=60,bays=[14,74,134]
const rack=i=>[3,4,7,8,11,12].includes(i%W)&&[1,2,3,5,6,7].includes(Math.floor(i/W))
function route(start,end,blocks){
 const distance=i=>Math.abs(i%W-end%W)+Math.abs(Math.floor(i/W)-Math.floor(end/W))
 const open=new Set([start]),prev={},cost={[start]:0}
 while(open.size){
  const score=i=>cost[i]+distance(i)
  const u=[...open].sort((a,b)=>score(a)-score(b)||distance(a)-distance(b))[0]
  if(u===end){
   const path=[]
   for(let a=u;a!==start;a=prev[a])path.unshift(a)
   return path
  }
  open.delete(u)
  for(const v of [u+1,u-1,u+W,u-W]){
   if(v<0||v>=W*H||Math.abs(v%W-u%W)>1||rack(v)||blocks.has(v))continue
   if(cost[u]+1<(cost[v]??Infinity)){
    cost[v]=cost[u]+1;prev[v]=u;open.add(v)
   }
  }
 }
 return null
}
class Plant{
 constructor(){
  Object.assign(this,{t:0,progress:0,rate:100,good:0,bad:0,down:0,queue:[],stored:[0,0,0],fault:'',stop:false,auto:true,jog:false,
   robot:dock,load:null,hold:false,blocks:new Set(),path:[],meters:0,events:[],history:[],temp:24,seed:42})
  this.log('Simulation initialized')
 }
 log(message){this.events.unshift([this.t/4,message])}
 get status(){return this.stop?'Emergency stop':this.fault||(!this.auto&&!this.jog?'Manual idle':this.queue.length>=4?'Buffer full':'Running')}
 get goal(){return this.load?bays[this.load.bay]:dock}
 get mode(){return this.stop?'Stopped':this.hold?'Held':!this.path?'No route':this.load?'Delivering':this.robot===dock?'Idle':'Returning'}
 get oee(){return this.t?100*80*this.good/this.t:0}
 block(i){
  if(i===this.robot||i===dock||rack(i)||bays.includes(i))return
  this.blocks.has(i)?this.blocks.delete(i):this.blocks.add(i)
  this.plan();this.log('Cell '+i+(this.blocks.has(i)?' blocked':' cleared')+(!this.path?' • No route':''))
 }
 plan(){this.path=route(this.robot,this.goal,this.blocks)}
 tick(){
  this.t++
  const moving=this.status==='Running'
  if(moving){
   this.progress+=this.rate
   if(this.progress>=8000){
    this.progress-=8000;this.jog=false
    this.seed=(1664525*this.seed+1013904223)>>>0
    if(this.seed/4294967296<0.06){this.bad++;this.log('Vision inspection • Rejected')}
    else{
     const part={id:this.good+1,bay:this.good%3}
     this.good++;this.queue.push(part);this.log('Billet '+part.id+' passed inspection')
    }
   }
  }else this.down++
  this.temp+=((moving?28+this.rate*.35+7*Math.sin(this.progress/1300):24)-this.temp)*.025
  if(!this.stop&&!this.hold&&this.t%2===0){
   if(this.path?.length){this.robot=this.path.shift();this.meters++}
   else if(!this.load&&this.robot===dock&&this.queue.length){
    this.load=this.queue.shift();this.plan();this.log('Picked up billet '+this.load.id)
   }else if(this.load&&this.robot===this.goal){
    this.stored[this.load.bay]++;this.log('Stored billet '+this.load.id+' in bay '+'ABC'[this.load.bay]);this.load=null;this.plan()
   }
  }
  if(this.t%4===0)this.history.push([this.t/4,this.temp.toFixed(2),moving?this.rate:0,this.good,this.bad,this.queue.length,this.meters,this.oee.toFixed(2),this.status,this.mode])
 }
}
if(typeof module!=='undefined')module.exports={Plant,route,rack,dock,bays}

// Compare policies from identical starting conditions without changing the live plant.
function compareShifts(){
 return ['Baseline','Aisle 67 closed','Dock blocked 10 min','Drive trip 10 min'].map((scenario,k)=>{
  const plant=new Plant()
  if(k===1)plant.block(67)
  for(let tick=0;tick<115200;tick++){
   if(tick===0||tick===2400){
    if(k===2)for(const cell of [45,61,75])plant.block(cell)
    if(k===3)plant.fault=tick===0?'Drive trip':''
   }
   plant.tick()
  }
  return [scenario,plant.good,plant.bad,plant.stored.reduce((a,b)=>a+b),plant.down/4,plant.meters,plant.oee.toFixed(2)]
 })
}
if(typeof module!=='undefined')module.exports.compareShifts=compareShifts
