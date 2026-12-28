// DOM test double for controller wiring only. No CSS or browser emulation.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const elements={}
class Element{
 constructor(){this.children=[];this.style={}}
 setAttribute(k,v){this[k]=v}
 append(child){this.children.push(child)}
 set innerHTML(html){
  for(const m of html.matchAll(/\bid="?([A-Za-z]+)\b/g)) elements[m[1]]=new Element()
 }
}
new Element().innerHTML=fs.readFileSync('index.html','utf8')
let step
const context=vm.createContext({document:{getElementById:id=>elements[id],createElement:()=>new Element()},setInterval:f=>step=f,setTimeout:f=>f(),confirm:()=>true})
for(const f of ['model.js','ui.js'])vm.runInContext(fs.readFileSync(f,'utf8'),context)
const e=elements
e.speed.value=2;e.fault.value='Drive trip'
assert.equal(e.map.children.length,135)
e.pause.onclick();const stamp=e.timer.textContent;step();assert.equal(stamp,e.timer.textContent)
e.pause.onclick();e.inject.onclick();step();assert.equal(e.status.textContent,'Drive trip')
e.inject.onclick();e.stop.onclick();assert.ok(e.pause.disabled)
e.stop.onclick();assert.equal(e.pause.textContent,'Resume')
e.pause.onclick();step();e.map.children[67].onclick()
assert.equal(e.map.children[67].className,'block')
e.clear.onclick();assert.notEqual(e.map.children[67].className,'block')
e.hold.onclick();assert.equal(e.state.textContent,'Held')
e.reset.onclick();e.compare.onclick();assert.ok(e.saveReport.onclick)
console.log('Control wiring passed')
