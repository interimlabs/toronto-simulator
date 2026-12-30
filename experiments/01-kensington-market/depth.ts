import {launch,relay} from '../../tools/lib/browser.ts';
import {Season} from '../../src/shared/env.ts';
import {existsSync, mkdirSync, readFileSync, readdirSync, renameSync, writeFileSync} from 'node:fs';
const W=Number(process.argv[2]||960), H=W*9/16, port=4188, dir='q'+W;
mkdirSync(dir,{recursive:true});
const t0=performance.now();
const msg=(...m:any[])=>console.log(((performance.now()-t0)/1000).toFixed(1), ...m)
msg('setting up', W,H)
const {page,close}=await launch({width:W,height:H,patient:false}),errors=relay(page);
try{
 await page.goto('http://127.0.0.1:'+port+'/?ui=0&mode=fly&x=-1271&z=-1283&hour=11&season=summer&clock=0&weather=fair&device=tablet&quality=ultra&scale=1',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>(window as any).__sim?.state.ready,{timeout:260000,polling:200});
 await Bun.sleep(650);
 const info=await page.evaluate(()=>{const w=window as any, s=w.__sim;w.__real=w.requestAnimationFrame.bind(w);w.__next=[];w.__at=performance.now();w.requestAnimationFrame=(f:any)=>w.__next.push(f);s.quality.update=()=>false;s.quality.step=9;s.engine.setDivisor(1);s.engine.setPixels(innerWidth*innerHeight);s.world.renderer.output=innerWidth*innerHeight;s.world.renderer.scale=1;return [s.state.ready,s.engine.device.width,s.engine.device.height,s.state.level,s.engine.app.frame,s.state.mode,s.world.renderer.scale]})
 await Bun.sleep(250); msg('ready',info);
 const step=async(n:number,eye:any,ms:number,cut=false,ss:number=1)=>await page.evaluate(async(n,e,ms,cut,ss)=>{
  const w=window as any, S=w.__sim,P=S.player;if(!w.__next.length)throw Error('lost frame');
  if(cut) S.world.renderer.cut(.001);
  const start=S.engine.app.frame;
  for(let j=0;j<n;j++){
    P.mode='fly';P.place(...e.slice(0,5));S.engine.camera.camera.fov=e[5];
    const l=w.__next;w.__next=[];w.__at+=ms;for(const f of l)f(w.__at);await new Promise(r=>w.__real(r));
  }
  await new Promise(r=>w.__real(r));
  if(S.engine.app.frame-start!==n) throw Error('Frame count off '+[start,S.engine.app.frame,n]);
  const p=S.engine.camera.getPosition();return [p.x,p.y,p.z,S.engine.camera.camera.fov,S.state.renderW,S.state.renderH,S.quality.step,S.world.renderer.share,S.engine.app.frame];
 },n,eye,ms,cut,ss);
 const data=JSON.parse(readFileSync('rise/manifest-rise.json','utf8')).shots[0], frames=data.eyes;
 mkdirSync('sky',{recursive:true});
 await page.evaluate((season)=>{
  const S=(window as any).__sim,d=S.director;
  S.setCrowd('people',1.17);S.setCrowd('vehicles',.13);
  d.setSeason(season);d.setWeather('clear',true);d.setHour(16.09);d.env.mood=undefined;d.env.time=980;d.settle();S.world.renderer.cut();S.engine.setDivisor(1);
 },Season.Summer);
 await step(75,frames[0].eye,1000/30);
 msg('matte ready',await page.evaluate(()=>{
  const w=window as any,S=w.__sim,gpu=S.engine.device.wgpu;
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
  const h=768,size=width*h*4;
  const temp=gpu.createBuffer({size,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_SRC|GPUBufferUsage.COPY_DST});
  const read=gpu.createBuffer({size,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ});
  const group=gpu.createBindGroup({layout:pipe.getBindGroupLayout(0),entries:[{binding:0,resource:depth.impl.gpuTexture.createView({aspect:'depth-only'})},{binding:1,resource:{buffer:temp}}]});
  const canvas=document.createElement('canvas');canvas.width=width;canvas.height=h;
  const ctx=canvas.getContext('2d')!,image=ctx.createImageData(width,h);image.data.fill(255);
  w.__mask=async (eye:number[],samples:number)=>{
   const P=S.player;
   for(let i=0;i<samples;i++){
    P.mode='fly';P.place(...eye.slice(0,5));S.engine.camera.camera.fov=eye[5];
    const l=w.__next;w.__next=[];w.__at+=1000/(30*samples);for(const f of l)f(w.__at);
    const c=gpu.createCommandEncoder();if(!i)c.clearBuffer(temp);
    const pass=c.beginComputePass();pass.setPipeline(pipe);pass.setBindGroup(0,group);pass.dispatchWorkgroups(240,h/8);pass.end();
    if(i===samples-1)c.copyBufferToBuffer(temp,0,read,0,size);
    gpu.queue.submit([c.finish()]);
    await new Promise(r=>w.__real(r));
   }
   await read.mapAsync(GPUMapMode.READ);
   const a=new Uint32Array(read.getMappedRange());
   if(!a[4]||a[1920*740+310]>samples)throw Error('invalid depth readback');
   for(let i=0,j=0;i<a.length;i++,j+=4) image.data[j]=image.data[j+1]=image.data[j+2]=Math.round(255*a[i]/samples);
   read.unmap();
   ctx.putImageData(image,0,0);
   return canvas.toDataURL('image/png').split(',')[1];
  }
  return [width,height,depth.impl.gpuTexture.format];
 }));
 for(let i=56;i<=237;i++){
  const f='sky/E-'+String(i).padStart(3,'0')+'.png';
  if (existsSync(f))continue;
  const eye=frames[4*i+1].eye.map((x:number,k:number)=>(x+frames[4*i+2].eye[k])*.5);
  const mask=await page.evaluate((eye:any)=>(window as any).__mask(eye,8),eye);
  await Bun.write(f,Buffer.from(mask,'base64'));
  if(i===56||i%30===0) msg('depth',i,errors.length,'errors');
 }
}finally{await close();msg('closed')}
