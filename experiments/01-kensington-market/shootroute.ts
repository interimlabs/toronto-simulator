import sharp from 'sharp';
import {launch,relay} from '../../tools/lib/browser.ts';
import {Season} from '../../src/shared/env.ts';
import {existsSync, mkdirSync, readFileSync, readdirSync, renameSync, writeFileSync} from 'node:fs';
const W=Number(process.argv[2]||960), H=W*9/16, port=4188, dir='roll'+W;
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
 msg('shutter',await page.evaluate(async()=>{
  const w=window as any,S=w.__sim,D=S.engine.device,gpu=D.wgpu;
  const width=D.width,height=D.height,format=D.canvasConfig.format,pixels=width*height;
  const tex=gpu.createTexture({size:[width,height],format,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST});
  const samples=gpu.createBuffer({size:pixels*16,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST});
  const out=gpu.createBuffer({size:pixels*4,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_SRC});
  const raw=gpu.createBuffer({size:pixels*4,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ});
  const wgsl=`
    @group(0) @binding(0) var view: texture_2d<f32>;
    @group(0) @binding(1) var<storage,read_write> samples:array<vec4f>;
    @group(0) @binding(2) var<storage,read_write> result:array<u32>;
    @compute @workgroup_size(8,8,1)
    fn add(@builtin(global_invocation_id) p: vec3u) {
     let i=p.x+p.y*textureDimensions(view).x;
     let c=textureLoad(view,vec2i(p.xy),0);
     samples[i]=samples[i]+vec4f(pow(c.rgb,vec3f(1.84)),1.);
    }
    @compute @workgroup_size(8,8,1)
    fn develop(@builtin(global_invocation_id) p: vec3u) {
     let i=p.x+p.y*textureDimensions(view).x;
     let a=samples[i];
     result[i]=pack4x8unorm(vec4f(pow(a.rgb/a.w,vec3f(1./1.84)),1.));
    }`;
  const module=gpu.createShaderModule({code:wgsl});
  const check=await module.getCompilationInfo();
  if(check.messages.length)throw Error(check.messages.map((m:any)=>m.message).join(','));
  const build=(entryPoint:string)=>gpu.createComputePipeline({layout:'auto',compute:{module,entryPoint}});
  const add=build('add'),finish=build('develop');
  const binds=(p:GPUComputePipeline)=>gpu.createBindGroup({layout:p.getBindGroupLayout(0),entries:[{binding:0,resource:tex.createView()},{binding:1,resource:{buffer:samples}},...(p===finish?[{binding:2,resource:{buffer:out}}]:[])]});
  const as=binds(add),fs=binds(finish);
  const dispatch=(c:GPUCommandEncoder,pl:GPUComputePipeline,bg:GPUBindGroup)=>{
   const pass=c.beginComputePass();pass.setPipeline(pl);pass.setBindGroup(0,bg);pass.dispatchWorkgroups(width/8,height/8);pass.end();
  };
  const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
  const ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:true})!,im=ctx.createImageData(width,height);
  w.__expose=async (steps:any[])=>{
   const P=S.player,app=S.engine.app,start=app.frame;
   for(const [j,d] of steps.entries()){
    const eye=d.eye;
    P.mode='fly';P.place(...eye.slice(0,5));S.engine.camera.camera.fov=eye[5];
    const q=w.__next;w.__next=[];w.__at+=d.ms;for(const f of q)f(w.__at);
    const c=gpu.createCommandEncoder();
    c.copyTextureToTexture({texture:D.gpuContext.getCurrentTexture()},{texture:tex},[width,height,1]);
    if(!j)c.clearBuffer(samples);
    dispatch(c,add,as);
    if(j===steps.length-1){dispatch(c,finish,fs);c.copyBufferToBuffer(out,0,raw,0,pixels*4);}
    gpu.queue.submit([c.finish()]);
    await new Promise(r=>w.__real(r));
   }
   if(app.frame-start!==steps.length)throw Error('Missed subframe');
   if(S.state.renderW!==width||S.state.renderH!==height)throw Error('resolution changed');
   await raw.mapAsync(GPUMapMode.READ);
   const a=new Uint8Array(raw.getMappedRange());
   im.data.set(a);raw.unmap();
   let val=0;
   for(let i=0; i<im.data.length;i+=4*7919)val+=im.data[i];
   if(val<1320)throw Error('check pixels '+val);
   ctx.putImageData(im,0,0);
   return [canvas.toDataURL('image/png').split(',')[1],app.frame,S.world.renderer.share,S.state.level];
  };
  return [width,height,format,S.quality.step,S.quality.level];
 }));
 let until=Date.now()+1200000,stop=false;
 while(!stop&&Date.now()<until){
   if(existsSync(dir+'/stop')){renameSync(dir+'/stop',dir+'/stop-'+Date.now());break;}
   const f=readdirSync(dir).filter(f=>/^[a-zA-Z0-9_-]+\.json$/.test(f)).sort()[0];
   if(!f){await Bun.sleep(350);continue}
   const file=dir+'/'+f, task=JSON.parse(readFileSync(file,'utf8'));renameSync(file,file+'.run');
   const out=task.out; if(!/^[a-zA-Z0-9_-]+$/.test(out)) throw Error('local output only');
   mkdirSync(out,{recursive:true});writeFileSync(out+'/manifest-'+f,JSON.stringify(task));
   msg('begin',f,task.shots.length);let last=0;
   for(const shot of task.shots){
    if(!/^[a-zA-Z0-9_-]+$/.test(shot.id))throw Error('shot name');
    const first=performance.now();
    await page.evaluate((h,wthr,season,t,mood,people,vehicles)=>{
      const S=(window as any).__sim,d=S.director;
      if(S.state.crowd.people!==people||S.state.crowd.vehicles!==vehicles){S.setCrowd('people',people);S.setCrowd('vehicles',vehicles);}d.setSeason(season);d.setWeather(wthr,true);d.setHour(h);d.env.mood=mood||undefined;d.env.time=t;d.settle();S.world.renderer.cut();S.engine.setDivisor(1);
    },shot.hour,shot.sky||'fair',Season.Summer,shot.time||980,shot.mood,shot.people??1.04,shot.vehicles??.23);
    const eye=await step(shot.warm||task.warm||38,shot.eyes[0].eye,1000/30);
    msg(shot.id,'set',eye.map((x:number)=>Number(x.toFixed(2))).join(' '));
    for(const [i,p] of shot.eyes.entries()){
      if(existsSync(dir+'/stop')){stop=true;break}
      const [png,frame,share,quality]=await page.evaluate(async es=>await (window as any).__expose(es),p.samples);
      if((i>0&&frame-last!==p.samples.length)||share>.001)throw Error('Frame integrity '+[i,frame,last,share]);
      last=frame;
      const dest=out+'/'+shot.id+'-'+String(p.f).padStart(4,'0')+'.jpg';
      const buf=Buffer.from(png,'base64');
      const result=await sharp(buf).removeAlpha().jpeg({quality:98,chromaSubsampling:'4:4:4'}).toBuffer();
      await Bun.write(dest,result);
      if(task.test&&i===0)await Bun.write(dest+'.capture.jpg',await page.screenshot({type:'jpeg',quality:98,captureBeyondViewport:false,fromSurface:true}));
      if(i===0||(i+1)%45===0||i===shot.eyes.length-1)msg(shot.id,p.f,i+1,'of',shot.eyes.length,'at',((i+1)*1000/(performance.now()-first)).toFixed(2),'fps',errors.length,'errors',quality);
    }
    if(stop)break;
   }
   msg(stop?'aborted':'done',f);renameSync(file+'.run',file+(stop?'.aborted':'.done'));
   until=Date.now()+1200000;if(task.close)break;
 }
}finally{await close();msg('closed')}
