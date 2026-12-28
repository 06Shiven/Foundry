const test=require('node:test'),assert=require('node:assert/strict')
const {Plant,route,rack,dock,bays}=require('./model')
function advance(p,n){
 for(let i=0;i<n;i++){
  p.tick()
  assert.equal(p.good,p.stored.reduce((a,b)=>a+b)+Number(!!p.load)+p.queue.length)
  assert.ok(!p.blocks.has(p.robot)&&!rack(p.robot)&&p.queue.length<=4)
 }
}
test('A* detours around blocked centre aisle',()=>{
 assert.equal(route(dock,74,new Set()).length,14)
 assert.equal(route(dock,74,new Set([67])).length,22)
})
test('isolation stalls line, unblocking recovers and conserves inventory',()=>{
 const p=new Plant()
 for(const i of [45,61,75])p.block(i)
 advance(p,800);assert.equal(p.load.id,1);assert.equal(p.mode,'No route');assert.equal(p.status,'Buffer full')
 p.block(61);advance(p,800);assert.ok(p.stored.every(n=>n>0))
})
test('manual cycle and latched stop',()=>{
 const p=new Plant();p.auto=false;p.jog=true;advance(p,90)
 assert.equal(p.good,1);assert.equal(p.progress,0)
 p.stop=true;const position=p.robot;advance(p,100);assert.equal(p.robot,position)
})
test('line trip leaves warehouse running',()=>{
 const p=new Plant();advance(p,85);p.fault='Drive trip';advance(p,80)
 assert.equal(p.stored[0],1);assert.equal(p.progress,500)
})
test('seeded eight hour shift',()=>{
 const p=new Plant();advance(p,115200)
 assert.equal(p.history.length,28800);assert.equal(p.good+p.bad,1440)
 console.log({accepted:p.good,rejected:p.bad,stored:p.stored,meters:p.meters})
})
test('comparing identical seeded shifts exposes backpressure',()=>{
 const [base,aisle,dock,trip]=require('./model').compareShifts()
 assert.ok(aisle[5]>base[5]);assert.equal(aisle[4],base[4])
 assert.ok(dock[4]>0&&dock[4]<600)
 assert.equal(trip[4],600)
})
