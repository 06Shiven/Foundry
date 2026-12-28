const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'})
 try{
 const page=await browser.newPage({viewport:{width:1360,height:1100}})
 page.setDefaultTimeout(3500)
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.setContent(require('fs').readFileSync(__dirname+'/dist/Foundry.html','utf8'))
 await page.click('#pause')
 await page.click('#jump')
 await page.locator('#logic').screenshot({path:'/tmp/logic.png'})
 await page.click('#collapse');assert.ok(await page.isHidden('#diagram'))
 await page.click('#jump');assert.ok(await page.isVisible('#diagram'))
 await page.evaluate(()=>{
  const a=new Plant()
  for(let n=0;n<128;n++){
   a.auto=!!(n&1);a.jog=!!(n&2);a.stop=!!(n&4);a.hold=!!(n&8)
   a.fault=n&16?'Jam':'';a.queue=n&32?[1,2,3,4]:[];a.path=n&64?null:[61]
   const b=ladder(a).bits
   if(b.LineRun!==(a.status==='Running')||b.RobotEnable!==(!a.stop&&!a.hold))throw Error('Incorrect ladder state')
  }
  const sim=new Plant()
  for(let n=0;n<450;n++){
   sim.tick()
   const b=ladder(sim).bits
   if(b.Travel!==!!sim.path?.length||b.Store!==!!(sim.load&&sim.robot===sim.goal))throw Error('Robot rung mismatch')
  }
 })
 for(const q of [0,.33,.69,.99]){
  await page.evaluate(q=>{p.progress=q*8000;draw()},q)
  assert.equal(await page.locator('[fill="url(#metal)"]').count(),1)
  const y=await page.evaluate(()=>document.querySelector('#blade').transform.baseVal[0].matrix.f)
  assert.ok(q===.33 ? y>5&&y<=6 : y===-18)
  const part=await page.locator('#part').boundingBox()
  const count=await page.locator('#count').boundingBox()
  assert.ok(part.y>count.y+count.height)
  await page.locator('#line').screenshot({path:'/tmp/line'+q+'.png'})
 }
 await page.click('#inject');assert.match(await page.innerText('#notice'),/jam/)
 await page.click('#inject');await page.click('#stop');assert.ok(await page.isDisabled('#pause'))
 await page.click('#stop');assert.equal(await page.innerText('#pause'),'Resume')
 await page.click('#pause')
 await page.evaluate(()=>{init()})
 await page.screenshot({path:'/tmp/fixed.png',fullPage:true})
 for(const width of [1024,941,768,390,320]){
  await page.setViewportSize({width,height:844})
  const m=await page.locator('#map').boundingBox()
  console.log(width,m.width,m.height)
  assert.equal(await page.evaluate(()=>document.body.scrollWidth),width)
  assert.ok(Math.abs(m.width/m.height-15/9)<.02)
  if(width===390)await page.screenshot({path:'/tmp/mobile.png',fullPage:true})
 }
 await page.click('#hold')
 await page.click('[aria-label="Cell 67"]')
 assert.equal(await page.evaluate(()=>p.blocks.size),1)
 await page.click('#clear');await page.click('#hold')
 await page.selectOption('#mode','Manual')
 await page.click('#jog')
 await page.selectOption('#speed','10')
 await page.waitForFunction(()=>p.status==='Manual idle')
 await page.click('#compare');await page.waitForSelector('#saveReport')
 for(const id of ['saveReport','export','logs']){
  const [download]=await Promise.all([page.waitForEvent('download'),page.click('#'+id)])
  assert.equal(await download.failure(),null)
 }
 assert.deepEqual(errors,[])
 console.log('Browser checks passed')
 }finally{await browser.close()}
})()
