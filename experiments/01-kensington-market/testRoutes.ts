import {launch} from '../../tools/lib/browser.ts'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
const root=pathToFileURL(import.meta.dir+'/outputs/').href
const url=root+'Kensington-Routes.html'
const {page,close}=await launch({width:1440,height:942})
const errors:string[]=[]
const tag=process.argv[2]||'routeQA'
const quick=process.argv.includes('--brief')
page.on('pageerror',e=>errors.push(String(e)))
page.on('requestfailed',r=>{if(!r.failure()?.errorText.includes('ERR_ABORTED'))errors.push(r.url().slice(0,93))})
page.on('request',r=>{if(r.url().startsWith('http'))errors.push('unexpected network '+r.url().slice(0,60))})
const grab=async(name:string,fullPage=false)=>page.screenshot({type:'jpeg',quality:92,path:(tag+'-'+name+'.jpg')as `${string}.jpg`,fullPage})
const ready=async (r:string)=>await page.waitForFunction(r=>{
 const v=document.querySelector('video')!
 return v.readyState>=1&&!v.error&&Math.abs(v.duration-30.4)<.001&&v.videoWidth===1920&&v.videoHeight===1080&&v.currentSrc.includes('/Kensington-'+r+'-')&&document.querySelector<HTMLAnchorElement>('#open')!.href===v.currentSrc&&document.querySelector('.choice[aria-pressed="true"]')?.getAttribute('data-route')===r
},{timeout:18000},r)
const precise=async (f:number,r:string)=>await page.waitForFunction((t,r)=>{
 const v=document.querySelector('video')!
 return v.readyState>=2&&!v.seeking&&v.paused&&Math.abs(v.currentTime*30-t)<.72&&v.currentSrc.includes('/Kensington-'+r+'-')
},{timeout:10000},f,r)
const seekList=async(sel:string,ids?:number[])=>{
 const aims=await page.$$eval(sel,bs=>bs.map(b=>[Number(b.getAttribute('data-frame')),b.getAttribute('data-route')||document.querySelector('.choice[aria-pressed="true"]')!.getAttribute('data-route')!]))
 for(const i of ids||aims.map((_,i)=>i)){
  const [f,r]=aims[i]!
  await page.$$eval(sel,(bs,i)=>(bs[i]as HTMLButtonElement).click(),i)
  await precise(Number(f),String(r))
 }
 return aims.length
}
const waitPics=async()=>await page.evaluate(async()=>{await Promise.all(Array.from(document.images).map(i=>i.decode()))})
const zero=async()=>await page.evaluate(()=>scrollTo(0,0))
try{
 await page.goto(url,{waitUntil:'load'})
 await ready('A')
 await waitPics()
 assert(!await page.$eval('video',v=>v.muted||v.controls))
 await page.click('#sound')
 await page.waitForFunction(()=>document.querySelector('video')!.muted&&document.getElementById('sound')?.getAttribute('aria-label')==='Unmute',{timeout:3100})
 assert.equal(await page.$$eval('video',r=>r.length),1)
 assert.equal(await page.$$eval('.loc',r=>r.length),11)
 assert.equal(await page.$$eval('.still',r=>r.length),12)
 assert.equal(await page.$$eval('tbody tr',r=>r.length),20)
 assert.equal(await page.$$eval('.timing',r=>r.length),38)
 await grab('overview',true)
 await grab('player')
 console.log('Loaded A with one player, 12 boards, 11 map points and 20 entries')
 await page.click('#play')
 await page.waitForFunction(()=>{const v=document.querySelector('video')!;return !v.paused&&v.currentTime>.35},{timeout:5300})
 await page.click('video')
 await page.waitForFunction(()=>document.querySelector('video')!.paused&&!document.querySelector('video')!.controls,{timeout:2500})
 await page.click('#seek')
 const middle=Number(await page.$eval('#seek',i=>i.value))
 assert(Math.abs(middle-455)<3)
 await precise(middle,'A')
 const bounds=await page.$eval('#seek',s=>{const a=s.getBoundingClientRect();return [a.x,a.y+a.height/2,a.width] as const})
 await page.mouse.move(bounds[0]+bounds[2]/2,bounds[1])
 await page.mouse.down()
 await page.mouse.move(bounds[0]+bounds[2]*.81,bounds[1],{steps:7})
 await page.mouse.up()
 const scrubbed=Number(await page.$eval('#seek',i=>i.value))
 assert(scrubbed>722&&scrubbed<760)
 await precise(scrubbed,'A')
 await page.keyboard.press('ArrowLeft')
 await precise(scrubbed-1,'A')
 await page.click('#full')
 await page.waitForFunction(()=>document.fullscreenElement===document.querySelector('video')&&document.querySelector('video')!.controls,{timeout:3500})
 await page.evaluate(async()=>{await document.exitFullscreen()})
 await page.waitForFunction(()=>document.fullscreenElement===null&&!document.querySelector('video')!.controls,{timeout:3500})
 console.log('Playback, sound, pointer drag, one-frame arrow and full-screen checks passed.')
 await page.click('.loc[data-id="2"] .pinbox')
 await precise(251,'A')
 assert.equal(await page.$eval('#name',e=>e.textContent),'Film Café')
 await grab('film')
 await page.keyboard.press('b')
 await ready('B')
 await precise(251,'B')
 await page.keyboard.press('a')
 await precise(251,'A')
 await page.keyboard.press('.')
 await precise(252,'A')
 await page.keyboard.press(',')
 await precise(251,'A')
 console.log('Both keyboard switches retained the frame. Single-frame controls OK.')
 await seekList('.still',quick?[7,8]:undefined)
 if(!quick){
  for(const id of await page.$$eval('.loc',gs=>gs.map(g=>Number(g.getAttribute('data-id'))))){
   const [frame,title]=await page.$eval('.still:nth-child('+(id+1)+')',b=>[Number(b.getAttribute('data-frame')),b.querySelector('h3')?.lastChild?.textContent] as const)
   await page.click('.loc[data-id="'+id+'"] .pinbox')
   await precise(frame,'A')
   await page.waitForFunction(title=>document.querySelector('#name')!.textContent===title,{timeout:2600},title)
  }
  console.log('Route A pins land on all eleven named stops.')
 }
 await seekList('.still',[7])
 const mapOK=await page.evaluate(()=>[getComputedStyle(document.getElementById('lens')!).display,getComputedStyle(document.querySelector('.signPositions')!).display])
 assert.equal(mapOK[0],'none')
 assert.notEqual(mapOK[1],'none')
 await grab('stack')
 await page.click('.choice[data-route=B]')
 await ready('B')
 await precise(635,'B')
 await waitPics()
 await grab('alternate',true)
 await seekList('.still',quick?[6,11]:undefined)
 const numbers=await page.$$eval('.loc',gs=>gs.map(g=>Number(g.getAttribute('data-id'))))
 for(const i of quick?[1,6]:numbers){
  const n=await page.$eval('.still:nth-child('+(i+1)+')',b=>Number(b.getAttribute('data-frame')))
  await page.click('.loc[data-id="'+i+'"] .pinbox')
  await precise(n,'B')
 }
 console.log('All selected frames seek correctly. The split map displays the three signs.')
 const entries=await seekList('button.timing',quick?[0,5,19,33]:undefined)
 console.log(entries,'index time links')
 await page.click('.choice[data-route=A]')
 await ready('A')
 await zero()
 for(const [w,h] of [[1440,785],[1280,768],[1090,863],[950,810],[820,920],[768,900],[430,900],[390,843],[340,745]]){
   await page.setViewport({width:w,height:h})
   await zero()
   await Bun.sleep(95)
   const dims=await page.evaluate(()=>{
    const v=document.querySelector('video')!.getBoundingClientRect(),map=document.querySelector('svg.gps')!.getBoundingClientRect()
    const clipped=Array.from(document.querySelectorAll('td,th,a,.choice,.still')).filter(e=>e.scrollWidth>e.clientWidth+3&&e.clientWidth>0).map(t=>t.textContent?.trim().slice(0,38))
    return [innerWidth,document.body.scrollWidth,Math.round(v.bottom),Math.round(map.height),Math.round(v.height),clipped] as const
   })
   console.log('view',dims)
   assert.equal(dims[0],dims[1])
   if(w>=791)assert(Math.abs(dims[3]-dims[4])<=2)
   if([1440,1090,820,390,340].includes(w))await grab('w'+w,w===390||w===1090)
   if(w===390){
    await page.click('#mapToggle')
    assert.equal(await page.$eval('#mapToggle',t=>t.getAttribute('aria-expanded')),'true')
    await grab('mobilemap')
    await page.click('#mapToggle')
   }
 }
 await page.setViewport({width:1320,height:867})
 await page.goto('about:blank')
 await page.goto(url+'#B',{waitUntil:'load'})
 await ready('B')
 await page.evaluate(()=>{document.querySelector('video')!.muted=true})
 await page.click('.choice[data-route=A]')
 await page.waitForFunction(()=>{const v=document.querySelector('video')!;return !v.paused&&v.currentTime>.48},{timeout:5500})
 await page.keyboard.press('b')
 await ready('B')
 await page.waitForFunction(()=>{const v=document.querySelector('video')!;return !v.paused&&v.currentTime>.87},{timeout:6000})
 await page.evaluate(()=>document.querySelector('video')!.pause())
 if(!quick){
   await page.evaluate(()=>{
    const win=window as any
    win.ends=[]
    const v=document.querySelector('video')!
    v.addEventListener('ended',()=>{
     const p=v.getVideoPlaybackQuality()
     win.ends.push([v.currentSrc.split('/').at(-1),p.totalVideoFrames,p.droppedVideoFrames])
    },{capture:true})
   })
   await zero()
   await page.click('#both')
   await ready('A')
   await page.waitForFunction(()=>{const t=document.querySelector('video')!.currentTime;return t>8.12&&t<9.3&&document.querySelector('#name')!.textContent==='Film Café'},{timeout:15000})
   for(const name of ['Augusta & Baldwin','Three signs','Sanagan’s Meat Locker']){
    await page.waitForFunction(x=>document.querySelector('#name')!.textContent===x,{timeout:12500},name)
   }
   await ready('B')
   await page.waitForFunction(()=>{const t=document.querySelector('video')!.currentTime;return t>16.36&&t<17.96&&document.querySelector('#name')!.textContent==='Sanagan’s Meat Locker'},{timeout:21500})
   for(const name of ['Exile','Three signs','Lao-Chinese Association','Above Dundas']){
    await page.waitForFunction(x=>document.querySelector('#name')!.textContent===x,{timeout:12500},name)
   }
   console.log('Both route maps followed playback through both splits and the selected stops.')

   await page.waitForFunction(()=>(window as any).ends.length===2&&document.getElementById('both')!.getAttribute('aria-pressed')==='false',{timeout:107000,polling:330})
   console.log('played both',await page.evaluate(()=>(window as any).ends))
 }else{
   await page.click('#both')
   await ready('A')
   await page.click('#both')
   assert.equal(await page.$eval('#both',b=>b.getAttribute('aria-pressed')),'false')
 }
 await page.goto(root+'Kensington-Films.html',{waitUntil:'load'})
 await page.waitForFunction(()=>document.querySelector('video')!.duration===10)
 await waitPics()
 assert.equal(await page.$$eval('.choice',bs=>bs.length),5)
 assert.equal(await page.$$eval('#plan a',bs=>bs.length),3)
 await page.$eval('#plan',e=>e.scrollIntoView())
 await grab('newlinks')
 await page.click('#plan a[href$="#B"]')
 await ready('B')
 console.log('screen tests linked through to B')
 console.log('errors',errors)
 assert.equal(errors.length,0)
}catch(e){
 console.log('ERROR',String(e),errors)
 await grab('issue').catch(()=>{})
 console.log('at',await page.evaluate(()=>{const v=document.querySelector('video');return [location.href,v?.currentTime,v?.duration,v?.readyState,v?.paused,v?.currentSrc,v?.error?.message]}).catch(()=>[]))
 throw e
}finally{await close()}
