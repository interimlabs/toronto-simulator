// Step the simulator at 30 fps and capture the 1080p canvas and opening sky masks.
import {launch,relay} from '../../tools/lib/browser.ts'
import {existsSync,renameSync,readFileSync,appendFileSync,mkdirSync} from 'node:fs'
const width=Number(process.argv[2]||1920),height=width*9/16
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
 await page.exposeFunction('saveSky',(n:number,s:string)=>Bun.write(dir+'/mask'+n+'.png',Buffer.from(s,'base64')))
 await page.goto('http://127.0.0.1:4188/?ui=0&mode=fly&x=-1381&z=-1455&hour=12.4&season=summer&clock=0&weather=fair&device=tablet&quality=ultra&scale=1',{waitUntil:'domcontentloaded'})
 await page.waitForFunction(()=>(window as any).__sim?.state.ready,{timeout:260000,polling:200})
 console.log(await page.evaluate(()=>{
  const S=(window as any).__sim
  S.quality.update=()=>false;S.quality.step=9;S.engine.setDivisor(1);S.engine.setPixels(innerWidth*innerHeight)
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
   const real=w.requestAnimationFrame.bind(w)
   let next:any[]=[],at=performance.now()
   w.requestAnimationFrame=(fn:any)=>next.push(fn)
   await new Promise(r=>real(r))
   const draw=(t:number)=>{
     const fns=next;next=[];at+=1000/30
     const before=app.frame;set(t)
     for(const fn of fns)fn(at)
     if(app.frame!==before+1)throw Error('missing simulator frame')
   }
   S.world.renderer.cut()
   for(let i=0;i<100;i++){draw(0);await new Promise(r=>real(r))}
   const gpu=S.engine.device.wgpu
  const {w:width,h:height,depth}=S.world.renderer.images;
  if(width!==1920||height!==1080)throw Error('unexpected depth '+width+' x '+height);
  const module=gpu.createShaderModule({code:`
   @group(0) @binding(0) var depth: texture_depth_2d;
   @group(0) @binding(1) var<storage, read_write> sky: array<u32>;
   @compute @workgroup_size(8,8,1)
   fn main(@builtin(global_invocation_id) g: vec3u) {
    let index = g.y * 1920u + g.x;
    let z = textureLoad(depth, vec2i(g.xy), 0);
    sky[index] = sky[index] + select(0u,1u,z <= 0.0);
   }`});
  const pipe=gpu.createComputePipeline({layout:'auto',compute:{module,entryPoint:'main'}});
  const h=1080,size=width*h*4;
  const temp=gpu.createBuffer({size,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_SRC|GPUBufferUsage.COPY_DST});
  const reads:any[]=[]
  function capture(n:number){
    const read=gpu.createBuffer({size,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ});
    const group=gpu.createBindGroup({layout:pipe.getBindGroupLayout(0),entries:[{binding:0,resource:depth.impl.gpuTexture.createView({aspect:'depth-only'})},{binding:1,resource:{buffer:temp}}]})
    const c=gpu.createCommandEncoder();c.clearBuffer(temp)
    const pass=c.beginComputePass();pass.setPipeline(pipe);pass.setBindGroup(0,group);pass.dispatchWorkgroups(width/8,h/8);pass.end()
    c.copyBufferToBuffer(temp,0,read,0,size)
    gpu.queue.submit([c.finish()])
    reads.push({n,read})
  }
  async function flushSky(){
   const surface=document.createElement('canvas');surface.width=width;surface.height=h
   const ctx=surface.getContext('2d')!,im=ctx.createImageData(width,h);im.data.fill(255)
   for(const {n,read} of reads.splice(0)){
    await read.mapAsync(GPUMapMode.READ)
    const pixels=new Uint32Array(read.getMappedRange())
    for(let i=0;i<pixels.length;i++)im.data[4*i]=im.data[4*i+1]=im.data[4*i+2]=pixels[i]*255
    read.unmap();read.destroy()
    ctx.putImageData(im,0,0)
    await w.saveSky(n,surface.toDataURL().split(',')[1])
   }
  }

   const canvas=S.engine.device.canvas, fps=30
   const chunks:Uint8Array[]=[]
   let err:any, count=0
   const encoder=new VideoEncoder({output(c){const bytes=new Uint8Array(c.byteLength);c.copyTo(bytes);chunks.push(bytes)},error(e){err=e}})
   encoder.configure({codec:'avc1.420029',width:canvas.width,height:canvas.height,framerate:fps,bitrate:36000000,latencyMode:'quality',avc:{format:'annexb'}})
   const start=performance.now()
   async function send(){
    if(!chunks.length)return
    const bytes=new Uint8Array(await new Blob(chunks.splice(0)).arrayBuffer());let s=''
    for(let i=0;i<bytes.length;i+=16384)s+=String.fromCharCode(...bytes.subarray(i,i+16384))
    await w.saveVideoChunk(name,btoa(s))
   }
   for(count=0;count<seconds*fps;count++){
     if(err)throw err
     while(encoder.encodeQueueSize>=6&&!err)await new Promise(r=>real(r))
     draw(count/fps)
     if(count>=100&&count<=225)capture(count)
     const frame=new VideoFrame(canvas,{timestamp:Math.round(count*1000000/fps)})
     encoder.encode(frame,{keyFrame:count%fps===0});frame.close()
     await new Promise(r=>real(r))
     if(reads.length>=3)await flushSky()
     if(count%30===29){await encoder.flush();await send();console.log('take',count+1)}
   }
   await encoder.flush();encoder.close();await send()
   const elapsed=performance.now()-start
   await flushSky();return [name,count,elapsed,P.x,P.z]
  },job),errors.length,'errors')
  await Bun.write(dir+'/'+job.name+'.done','ok')
  if(job.close || job.name==='tour')break
  until=Date.now()+720000
 }
}finally{await close()}
