// Film the WebGPU canvas in real time. No screenshot loop or intermediate image files.
import {launch,relay} from '../../tools/lib/browser.ts'
import {existsSync,renameSync,readFileSync,appendFileSync,mkdirSync} from 'node:fs'
const width=Number(process.argv[2]||832),height=width*9/16
const dir='live'
mkdirSync(dir,{recursive:true})
const {page,close}=await launch({width,height,patient:true})
const errors=relay(page)
page.on("console",msg=>{if(msg.text().startsWith("take "))console.log(msg.text())})
try{
 await page.exposeFunction('saveVideoChunk',(name:string,s:string)=>{
  if(!/^[a-zA-Z0-9_-]+$/.test(name))throw Error('bad name')
  appendFileSync(dir+'/'+name+'.h264',Buffer.from(s,'base64'))
 })
 await page.goto('http://127.0.0.1:4188/?ui=0&mode=fly&x=-1381&z=-1455&hour=12.4&season=summer&clock=0&weather=fair&device=tablet&quality=balanced&scale=1',{waitUntil:'domcontentloaded'})
 await page.waitForFunction(()=>(window as any).__sim?.state.ready,{timeout:260000,polling:200})
 console.log(await page.evaluate(()=>{
  const S=(window as any).__sim
  S.quality.update=()=>false;S.engine.setDivisor(1);S.engine.setPixels(innerWidth*innerHeight)
  S.world.renderer.scale=1;S.world.renderer.output=innerWidth*innerHeight
  S.setCrowd('people',1.15);S.setCrowd('vehicles',.018)
  return [S.engine.device.canvas.width,S.engine.device.canvas.height,S.state.level]
 }))
 let until=Date.now()+720000
 while(Date.now()<until&&!existsSync(dir+'/stop')){
  const f=dir+'/job.json'
  if(!existsSync(f)){await Bun.sleep(350);continue}
  const job=JSON.parse(readFileSync(f,'utf8'))
  if(existsSync(dir+'/'+job.name+'.h264'))throw Error('Take already exists')
  renameSync(f,dir+'/'+job.name+'.json')
  console.log('Rolling',job.name)
  console.log(await page.evaluate(async({name,path,seconds,speed,hour})=>{
   const w=window as any,S=w.__sim,app=S.engine.app,cam=S.engine.camera.camera,P=S.player
   S.director.setHour(hour||12.4);S.director.settle()
   const set=(t:number)=>{
    const q=Math.min(t*60,path.length-1),i=Math.floor(q),a=path[i],b=path[Math.min(i+1,path.length-1)]
    const v=a.map((x:number,j:number)=>x+(b[j]-x)*(q-i))
    P.mode='fly';P.place(...v.slice(0,5));cam.fov=v[5]
   }
   set(0);S.world.renderer.cut()
   await new Promise(r=>setTimeout(r,2800))
   const canvas=S.engine.device.canvas, fps=10
   const chunks:Uint8Array[]=[]
   let err:any, count=0
   const encoder=new VideoEncoder({output(c){const bytes=new Uint8Array(c.byteLength);c.copyTo(bytes);chunks.push(bytes)},error(e){err=e}})
   encoder.configure({codec:'avc1.42001f',width:canvas.width,height:canvas.height,framerate:fps,bitrate:2800000,latencyMode:'realtime',avc:{format:'annexb'}})
   const start=performance.now()
   await new Promise<void>((resolve,reject)=>{
    let ready=false
    const tick=()=>{
      ready=encoder.encodeQueueSize<5
      if(ready)set(count/fps)
    }
    const done=()=>{
      if(err){reject(err);return}
      if(!ready)return
      try{
       const frame=new VideoFrame(canvas,{timestamp:Math.round(count*1000000/fps)})
       encoder.encode(frame,{keyFrame:count%fps===0});frame.close();count++;if(count%100===0) console.log('take',count)
       if(count===seconds*fps){app.off('frameupdate',tick);app.off('frameend',done);resolve()}
      }catch(e){reject(e)}
    }
    app.on('frameupdate',tick);app.on('frameend',done)
   })
   await encoder.flush();encoder.close()
   if(chunks.length!==count)throw Error('Incomplete capture '+chunks.length)
   const elapsed=performance.now()-start
   for(let j=0;j<chunks.length;j+=30){
    const bytes=new Uint8Array(await new Blob(chunks.slice(j,j+30)).arrayBuffer());let s=''
    for(let i=0;i<bytes.length;i+=16384)s+=String.fromCharCode(...bytes.subarray(i,i+16384))
    await w.saveVideoChunk(name,btoa(s))
   }
   return [name,count,elapsed,P.x,P.z]
  },job),errors.length,'errors')
  await Bun.write(dir+'/'+job.name+'.done','ok')
  if(job.close || job.name==='tour')break
  until=Date.now()+720000
 }
}finally{await close()}
