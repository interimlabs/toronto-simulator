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
 let until=Date.now()+720000,stop=false;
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
      const frame=await step(p.n||1,p.eye,p.ms||1000/30,!!p.cut);
      if(frame.at(-1)!==last+1 && i>0 && !p.n)msg('check frame',frame.at(-1),last);
      last=frame.at(-1);
      if(p.skip)continue; if(frame.at(-2)>0&&i>1) msg("dissolve",i,frame.at(-2));
      await Bun.write(out+'/'+shot.id+'-'+String(p.f).padStart(3,'0')+'.jpg',await page.screenshot({type:'jpeg',quality:task.q||98,captureBeyondViewport:false,fromSurface:true}));
      if((i+1)%60===0||i===shot.eyes.length-1)msg(shot.id,i+1,'of',shot.eyes.length,'at',((i+1)*1000/(performance.now()-first)).toFixed(1),'fps',errors.length,'errors')
    }
    if(stop)break;
   }
   msg(stop?'aborted':'done',f);renameSync(file+'.run',file+(stop?'.aborted':'.done'));
   until=Date.now()+720000;if(task.close)break;
 }
}finally{await close();msg('closed')}
