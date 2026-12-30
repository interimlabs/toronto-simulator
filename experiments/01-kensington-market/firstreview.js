const $=id=>document.getElementById(id)
const v=$('movie')
const art=(film,n)=>pictures[film+n]
const pad=i=>String(i).padStart(2,'0')
const label=i=>pad(i+1)+'  /  '+films[i].name
let selected=-1, continuous=false
const set=(id,s)=>$(id).textContent=s
const active=(b,value)=>b.setAttribute('aria-pressed',String(value))
function playlist(on){
  continuous=on
  active($('all'),on)
  $('all').querySelector('span').textContent=on?'Stop reel':'Play all'
  $('all').querySelector('path').setAttribute('d',on?'M2 2H12V12H2Z':'M2 0L14 7L2 14Z')
}
function start(){
  const p=v.play()
  if(p)p.catch(err=>{if(err.name!=='AbortError')playlist(false)})
}
function seekTo(f){
  const keepPlaying=!v.paused
  playlist(false)
  const jump=()=>{
   v.currentTime=(f+.12)/30
   if(keepPlaying)start()
  }
  if(v.readyState>=1)jump()
  else v.addEventListener('loadedmetadata',jump,{once:true})
  const area=v.getBoundingClientRect()
  if(area.top<0||area.bottom>window.innerHeight)v.scrollIntoView({block:'center',behavior:'instant'})
}
function strip(film){
  const frames=$('frames')
  frames.replaceChildren()
  for(const [frame,name,copy] of film.shots){
    const el=document.createElement('button')
    el.type='button'
    el.className='bite'
    const seconds=(frame/30).toFixed(1)
    el.setAttribute('aria-label','Go to '+name+' at '+seconds+' seconds')
    el.innerHTML='<span class="still"><img alt="" src="'+art(film.id,frame)+'"><time>'+seconds+' s</time></span><strong>'+name+'</strong><small>'+copy+'</small>'
    el.onclick=()=>seekTo(frame)
    frames.appendChild(el)
  }
  frames.scrollLeft=0
}
function show(i,play=false){
  if(i<0||i>=films.length)return
  const f=films[i]
  const changed=i!==selected
  selected=i
  $('fault').hidden=true
  if(changed){
    v.pause()
    v.poster=art(f.id,f.cover)
    v.src=f.src
    v.setAttribute('aria-label',f.name+' · 10-second screen test')
    v.load()
    $('download').href=$('retry').href=f.src
    $('download').setAttribute('aria-label','Open '+f.name+' MP4')
    Array.from($('takes').children).forEach((button,j)=>active(button,i===j))
    set('current',label(i))
    for(const key of ['deck','camera','cue','sound'])set(key,f[key])
    set('direction',f.style)
    strip(f)
    const link='#take-'+(i+1)
    try{history.replaceState(null,'',link)}catch(e){}
  }else if(play) v.currentTime=0
  if(play)start()
}
films.forEach((f,i)=>{
  const el=document.createElement('button')
  el.className='choice'
  el.type='button'
  el.title=label(i)
  el.setAttribute('aria-label','Play '+label(i))
  el.innerHTML='<img alt="" src="'+art(f.id,f.cover)+'"><span><span class="count">'+pad(i+1)+'</span><strong>'+f.name+'</strong><span class="approach">'+f.short+'</span></span>'
  el.onclick=()=>{playlist(false);show(i,true)}
  $('takes').appendChild(el)
})
$('all').onclick=()=>{
 if(continuous){playlist(false);v.pause();return}
 playlist(true);show(0,true)
}
v.addEventListener('ended',()=>{
 if(!continuous)return
 if(selected===films.length-1)playlist(false)
 else show(selected+1,true)
})
v.addEventListener('error',()=>{if(v.error){$('fault').hidden=false;playlist(false)}})
function fromLocation(){
 const m=/^#take-([1-5])$/.exec(location.hash)
 return m?+m[1]-1:0
}
window.addEventListener('hashchange',()=>{if(location.hash.startsWith('#take-')){playlist(false);show(fromLocation())}})
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||e.repeat)return
 if(/^[1-5]$/.test(e.key)){
  playlist(false);show(Number(e.key)-1,true)
 }
})
stops.forEach(([seconds,name,copy,id,still],i)=>{
 const leg=document.createElement('li')
 leg.className='leg'
 leg.innerHTML='<span class="pin">'+(i+1)+'</span><time>'+seconds+'</time><img alt="" src="'+art(id,still)+'"><div><h3>'+name+'</h3><p>'+copy+'</p></div>'
 const marker=document.querySelector('[data-stop="'+(i+1)+'"]')
 const light=on=>marker.classList.toggle('lit',on)
 leg.addEventListener('mouseenter',()=>light(true))
 leg.addEventListener('mouseleave',()=>light(false))
 $('route').appendChild(leg)
})
for(const [idx,f] of films.entries()){
 const row=document.createElement('div')
 row.className='printrow'
 row.innerHTML='<div><h3>'+label(idx)+'</h3><p>'+f.camera+'<br><b>'+f.cue+'</b></p></div>'+f.shots.map(([frame,title])=>'<figure><img alt="" src="'+art(f.id,frame)+'"><figcaption>'+(frame/30).toFixed(1)+' s · '+title+'</figcaption></figure>').join('')
 $('print').appendChild(row)
}
$('print').insertAdjacentHTML('beforeend','<p class="printby">Based on <a href="https://github.com/hhaidar/toronto-simulator">Toronto by Houssam Haidar</a> &nbsp; · &nbsp; Music &nbsp; <i>T.Ode</i> by Abdominal feat. Notes to Self. Main cue times are shown in the original recording.</p>')
const initialPlan=location.hash==='#plan'
show(fromLocation())
if(initialPlan)requestAnimationFrame(()=>{$('plan').scrollIntoView();history.replaceState(null,'','#plan')})
