'use strict'
const $=id=>document.getElementById(id)
const $$=sel=>Array.from(document.querySelectorAll(sel))
const v=$('movie')
const text=(id,s)=>$(id).textContent=s
const key=r=>Object.hasOwn(routes,r)
const cl=n=>Math.min(911,Math.max(0,n))
const pad=t=>(t/30).toFixed(1)+' s'
const still=(r,f)=>images[r+f]
let current='',cover=true,running=false,previousScene=-1,drawn=-1,token=0
let cards=[],locations=[],jumps
function playlist(on){
 running=on
 const b=$('both')
 b.setAttribute('aria-pressed',String(on))
 b.querySelector('path').setAttribute('d',on?'M1 1H13V13H1Z':'M2 0L14 7 2 14Z')
 b.querySelector('span').textContent=on?'Stop':'Play both'
}
function mapFrame(t,force=false){
 if(!current)return
 const i=cover&&v.paused&&t===0?117:cl(Math.floor(t*30+.001))
 if(drawn===i&&!force)return
 drawn=i
 if(!scrubbing)place(cover?0:i)
 const data=routes[current],eye=data.eyes[i]
 let j=0
 for(const [k,shot] of data.scenes.entries())if(i>=shot.at)j=k
 const s=data.scenes[j]
 if(j!==previousScene){
  previousScene=j
  for(const [k,card] of cards.entries())card.setAttribute('aria-current',String(j===k))
  for(const g of locations)g.classList.toggle('lit',+g.dataset.id===j)
  text('count',s.pin)
  text('name',i<58?'Lost Gen Vintage':s.title)
 }else if(j===0)text('name',i<58?'Lost Gen Vintage':s.title)
 const mid=i>=data.cross[0]&&i<=data.cross[1]
 $('lens').style.display=mid||!eye?'none':''
 jumps.style.display=mid?'':'none'
 if(!mid&&eye)$('lens').setAttribute('transform','translate('+eye[0]+','+eye[1]+') rotate('+eye[2]+')')
}
function revealPlayer(){
 const frame=$('movie').getBoundingClientRect()
 if(frame.top<0||frame.bottom>innerHeight-12){
  const watch=$('watch')
  if(innerHeight>frame.bottom-watch.getBoundingClientRect().top+48)watch.scrollIntoView({block:'start'})
  else v.scrollIntoView({block:'center'})
 }
}
function jump(r,f){
 playlist(false)
 show(r,f,false)
 revealPlayer()
}
function storyboard(r){
 const data=routes[r]
 $('boards').replaceChildren()
 data.scenes.forEach((s,i)=>{
  const btn=document.createElement('button')
  btn.type='button'
  btn.className='still'
  btn.dataset.frame=s.to
  btn.setAttribute('aria-label','Pause at '+s.title+', '+pad(s.to))
  btn.innerHTML='<figure><img width="672" height="378" alt="" src="'+still(r,s.to)+'"><time>'+pad(s.to)+'</time></figure><h3><b>'+s.pin+'</b>'+s.title+'</h3><p>'+s.info+'</p>'
  btn.addEventListener('click',()=>jump(r,s.to))
  $('boards').appendChild(btn)
 })
 cards=$$('.still')
 $('pathway').innerHTML=paths[r]
 locations=$$('.loc')
 jumps=document.querySelector('.signPositions')
 for(const g of locations){
  const action=()=>jump(r,data.scenes[+g.dataset.id].to)
  g.addEventListener('click',action)
  g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();action()}})
 }
}
function beginPlay(){
 const n=token
 v.play().catch(e=>{if(n===token&&e.name!=='AbortError')playlist(false)})
}
function show(r,frame=null,play=false){
 if(!key(r))return
 cover=frame===null
 const n=++token,changed=current!==r
 const data=routes[r]
 if(changed){
  v.pause()
  current=r
  previousScene=-1
  drawn=-1
  $('fault').hidden=true
  document.documentElement.style.setProperty('--accent',data.accent)
  for(const b of $$('.choice'))b.setAttribute('aria-pressed',String(b.dataset.route===r))
  text('tag','Route '+r)
  text('title',data.label)
  text('overview',data.overview)
  v.setAttribute('aria-label',r+' · '+data.label)
  v.poster=still('A',117)
  v.src=data.src
  $('open').href=$('retry').href=data.src
  $('open').textContent='Open '+r+' MP4 ↗'
  storyboard(r)
  v.load()
 }
 const t=frame===null?0:(cl(frame)+.2)/30
 if(!play)v.pause()
 if(frame!==null){
  if(v.readyState>0)v.currentTime=t
  else{
   const loaded=()=>{if(n===token&&v.readyState>0)v.currentTime=t}
   v.addEventListener('loadedmetadata',loaded,{once:true})
  }
 }
 if(play)beginPlay()
 mapFrame(t,true)
 try{history.replaceState(null,'','#'+current)}catch{}
}
function choose(r){
 const playing=!v.paused&&!v.ended
 const first=v.ended||v.currentTime<.025
 const f=first?0:cl(Math.floor(v.currentTime*30))
 playlist(false)
 if(r===current&&!first)return
 show(r,f,playing||first)
}
for(const b of $$('.choice'))b.onclick=()=>choose(b.dataset.route)
for(const b of $$('.timing'))b.onclick=()=>jump(b.dataset.route,Number(b.dataset.frame))
$('both').onclick=()=>{
 if(running){playlist(false);v.pause();return}
 playlist(true)
 show('A',0,true)
}
$('mapToggle').onclick=()=>{
 const shown=$('cartography').classList.toggle('show')
 $('mapToggle').setAttribute('aria-expanded',String(shown))
 text('mapToggle',shown?'Hide map':'Show map')
}
v.addEventListener('play',()=>{cover=false})
v.addEventListener('seeking',()=>{cover=false})
v.addEventListener('error',()=>{if(v.error){$('fault').hidden=false;playlist(false)}})
v.addEventListener('ended',()=>{
 if(!running)return
 if(current==='A')show('B',0,true)
 else playlist(false)
})
for(const event of ['loadeddata','seeked','pause','timeupdate','play']){
 v.addEventListener(event,()=>{if(!v.seeking)mapFrame(v.currentTime)})
}
if(v.requestVideoFrameCallback){
 const render=(now,info)=>{if(!v.seeking&&!v.paused)mapFrame(info.mediaTime);v.requestVideoFrameCallback(render)}
 v.requestVideoFrameCallback(render)
}else{
 let tag=0
 v.addEventListener('play',()=>{
  const advance=()=>{if(!v.paused&&!v.ended){mapFrame(v.currentTime);tag=requestAnimationFrame(advance)}}
  cancelAnimationFrame(tag)
  advance()
 })
}
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey)return
 if(e.key===','||e.key==='.'){
  e.preventDefault()
  playlist(false)
  const step=e.key===','?-1:1
  const f=cl(Math.floor(v.currentTime*30+.001))
  v.pause()
  v.currentTime=(cl(f+step)+.2)/30
  mapFrame(v.currentTime,true)
  revealPlayer()
  return
 }
 if(e.repeat)return
 const k=e.key.toUpperCase()
 if(key(k)){e.preventDefault();choose(k);revealPlayer()}
})
window.addEventListener('hashchange',()=>{const r=location.hash.slice(1);if(key(r)){choose(r);revealPlayer()}})
for(const a of $$('a'))if(!a.getAttribute('href').startsWith('#'))a.addEventListener('click',()=>{playlist(false);v.pause()})
// Keep every pixel of the film visible on pause, including the lowest sign.
const range=$('seek'),play=$('play'),sound=$('sound'),full=$('full')
const seekbar=document.querySelector('.transport')
let scrubbing=false,restart=false
function place(f){
 const frame=cl(f),p=frame/911
 if(!scrubbing)range.value=frame
 range.style.setProperty('--done',(p*100)+'%')
 const sec=(frame/30).toFixed(1)
 range.setAttribute('aria-valuetext',sec+' seconds, frame '+(frame+1)+' of 912')
 text('elapsed','0:'+sec.padStart(4,'0'))
}
function describe(btn,word){
 btn.title=word
 btn.setAttribute('aria-label',word)
}
function syncButtons(){
 const still=v.paused||v.ended
 describe(play,v.ended?'Replay':still?'Play':'Pause')
 play.querySelector('path').setAttribute('d',still?'M5 2L18 10L5 18Z':'M4 3H8V17H4ZM12 3H16V17H12Z')
 const mute=v.muted||v.volume===0
 describe(sound,mute?'Unmute':'Mute')
 sound.querySelector('.waves').setAttribute('d',mute?'M16 9L22 15 M16 15L22 9':'M15 8Q19 12 15 16 M18 5Q25 12 18 19')
}
function toggle(){
 if(v.paused||v.ended)beginPlay()
 else v.pause()
}
play.addEventListener('click',toggle)
v.addEventListener('click',()=>{if(!v.controls)toggle()})
sound.onclick=()=>{if(v.volume===0){v.volume=1;v.muted=false}else v.muted=!v.muted}
for(const ev of ['volumechange','play','pause','ended','loadedmetadata','emptied'])v.addEventListener(ev,syncButtons)
function fullscreenChange(){
 v.controls=document.fullscreenElement===v||document.webkitFullscreenElement===v||!!v.webkitDisplayingFullscreen
}
document.addEventListener('fullscreenchange',fullscreenChange)
document.addEventListener('webkitfullscreenchange',fullscreenChange)
v.addEventListener('webkitendfullscreen',()=>{v.controls=false})
if(!(v.requestFullscreen||v.webkitEnterFullscreen||v.webkitRequestFullscreen))full.hidden=true
full.addEventListener('click',async()=>{
 try{
  if(v.requestFullscreen)await v.requestFullscreen()
  else if(v.webkitEnterFullscreen)v.webkitEnterFullscreen()
  else v.webkitRequestFullscreen()
 }catch{if(v.webkitEnterFullscreen)v.webkitEnterFullscreen();else $('open').click()}
})
range.addEventListener('pointerdown',e=>{
 restart=!v.paused&&!v.ended
 scrubbing=true
 range.setPointerCapture(e.pointerId)
 if(restart)v.pause()
})
range.addEventListener('input',()=>{
 const f=cl(+range.value)
 cover=false
 if(v.readyState>=1)v.currentTime=(f+.2)/30
 else show(current,f,false)
 place(f)
 mapFrame((f+.2)/30,true)
})
function release(){
 if(!scrubbing)return
 scrubbing=false
 if(restart)beginPlay()
 restart=false
}
range.addEventListener('lostpointercapture',release)
window.addEventListener('pointerup',release)
window.addEventListener('pointercancel',release)
document.addEventListener('keydown',e=>{
 if(e.repeat||e.ctrlKey||e.shiftKey||e.altKey||e.metaKey||v.controls)return
 if(e.key===' '&&[v,range,document.body].includes(e.target)){
  e.preventDefault()
  toggle()
 }
})
syncButtons()
v.controls=false
seekbar.hidden=false

const initial=location.hash.slice(1)
show(key(initial)?initial:'A')
if(initial==='index')requestAnimationFrame(()=>{$('index').scrollIntoView()})
