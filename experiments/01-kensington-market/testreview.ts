import {launch} from '../../tools/lib/browser.ts'
import assert from 'node:assert/strict'
const root=import.meta.dir+'/outputs'
const {page,close}=await launch({width:1440,height:950})
const errors:string[]=[];const name=process.argv[2]||'qa',quick=process.argv.includes('--fast')
page.on('pageerror',e=>errors.push(String(e)));page.on('requestfailed',r=>{if(!r.failure()?.errorText.includes('ERR_ABORTED'))errors.push(r.url().slice(0,80))})
const shot=async(suffix:string,full=false)=>page.screenshot({path:(name+'-'+suffix+'.jpg') as `${string}.jpg`,type:'jpeg',quality:91,fullPage:full})
const ready=async()=>await page.waitForFunction(()=>{const v=document.querySelector('video')!;return v.readyState>=1&&!v.error&&v.duration===10&&v.videoWidth===1920&&v.videoHeight===1080},{timeout:8000})
try{
 const url='file://'+root+'/Kensington-First-Board.html'
 await page.goto(url,{waitUntil:'load'})
 await ready()
 await page.evaluate(async()=>{await Promise.all(Array.from(document.images).map(i=>i.decode()))})
 console.log('review ready',await page.evaluate(()=>[document.body.scrollWidth,document.body.scrollHeight,document.images.length,location.hash]))
 assert.equal(await page.$$eval('.choice',r=>r.length),5)
 assert.equal(await page.$$eval('.bite',r=>r.length),5)
 assert.equal(await page.$$eval('.leg',r=>r.length),7)
 await shot('desktop',true)
 for(let i=1;i<=5;i++){
  await page.click('#takes button:nth-child('+i+')');await ready()
  await page.waitForFunction(()=>{const v=document.querySelector('video')!;return !v.paused&&v.currentTime>.16},{timeout:5000})
  const res=await page.evaluate(()=>{const v=document.querySelector('video')!;v.pause();return [location.hash,v.currentSrc.split('/').at(-1),document.querySelector<HTMLAnchorElement>('#download')?.href===v.currentSrc,document.querySelector('#current')?.textContent]})
  console.log(res)
  assert.equal(res[0],'#take-'+i);assert.equal(res[2],true)
  await page.click('#frames button:nth-child(4)')
  await page.waitForFunction(()=>{const v=document.querySelector('video')!;return v.paused&&!v.seeking&&v.currentTime>3&&v.readyState>=2},{timeout:5000})
  if(i===2||i===5)await shot('seek'+i)
  for(const j of [1,2,3,5]){
   const x='#frames button:nth-child('+j+')'
   const tar=await page.$eval(x,e=>Number.parseFloat(e.querySelector('time')!.textContent!))
   await page.click(x)
   await page.waitForFunction((t)=>{const v=document.querySelector('video')!;return !v.seeking&&v.paused&&Math.abs(v.currentTime-t)<.061&&v.readyState>=2},{timeout:7000},tar)
  }
  await page.evaluate(()=>window.scrollTo(0,0))
 }
 await page.keyboard.press('3');await ready();await page.waitForFunction(()=>document.querySelector('video')!.currentTime>.51,{timeout:6000})
 assert.equal(await page.evaluate(()=>location.hash),'#take-3')
 await page.evaluate(()=>document.querySelector('video')?.pause())
 for(const w of [1140,990,820,390,340]){
  await page.setViewport({width:w,height:w>690?930:820})
  await page.evaluate(()=>window.scrollTo(0,0));await Bun.sleep(120)
  const dims=await page.evaluate(()=>[innerWidth,document.body.scrollWidth,document.querySelector('video')!.getBoundingClientRect().width,document.querySelector('video')!.getBoundingClientRect().height])
  console.log('viewport',dims);assert.equal(dims[0],dims[1])
  await shot(String(w),w===390||w===990)
 }
 await page.setViewport({width:1340,height:935})
 assert.equal(await page.$eval('.header a',e=>e.getAttribute('href')),'Kensington-Storyboards.jpg')
 await page.click('.header a[href="#plan"]')
 await Bun.sleep(160);await shot('route')
 await page.evaluate(()=>window.scrollTo(0,0))
 await page.goto(url+'#take-4',{waitUntil:'load'});await ready();await Bun.sleep(200)
 assert.equal(await page.$eval('.choice[aria-pressed=true]',e=>e.getAttribute('aria-label')),'Play 04  /  Garden Party')
 if(!quick){
  await page.evaluate(()=>{const v=document.querySelector('video')!;(window as any).seen=[];v.addEventListener('ended',()=>{(window as any).seen.push(1)})})
  await page.click('#all')
  await page.waitForFunction(()=>(window as any).seen.length===5&&document.getElementById('all')!.getAttribute('aria-pressed')==='false',{timeout:88000,polling:400})
  console.log('all five played',await page.evaluate(()=>[document.querySelector('video')!.duration,location.hash]))
 }
 console.log('errors',errors);assert.equal(errors.length,0)
}finally{await close()}
