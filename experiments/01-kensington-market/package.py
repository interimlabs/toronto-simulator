from routePackage import image as cutStill
from brief import *
import subprocess as sp,base64,io,hashlib
target=OUT/'Kensington-Films.html'
asset=Path('boardframes')
asset.mkdir(exist_ok=True)
pictures={}
def collect(clip):
 id=clip['id']
 clip['src']=outNames[id]+'.mp4'
 src=OUT/clip['src']
 sha=hashlib.sha256(src.read_bytes()).hexdigest()
 assert sha==json.loads(Path('proof/'+id+'.json').read_text())['sha256']
 use=set([clip['cover'],clip['hero']]+[s[0] for s in clip['shots']])
 imgfile=lambda frame:asset/f"{id}{frame:03}-{sha[:7]}.jpg"
 missing=[i for i in sorted(use) if not imgfile(i).exists()]
 if missing:
  print(clip['name'],missing,flush=True)
  expr='+'.join('eq(n,'+str(n)+')' for n in missing)
  step=1920*1080*3
  cmd=['ffmpeg','-nostdin','-loglevel','error','-threads','3','-i',str(src),'-an','-vf',"select='"+expr+"',scale=1920:1080:in_color_matrix=bt709:flags=bicubic,format=rgb24",'-fps_mode','passthrough','-f','rawvideo','-']
  reader=sp.Popen(cmd,stdout=sp.PIPE)
  for frame in missing:
   buf=reader.stdout.read(step)
   assert len(buf)==step
   im=Image.frombytes('RGB',(1920,1080),buf)
   maxwidth=1440 if frame==clip['cover'] else 752
   fit(im,w=maxwidth).save(imgfile(frame),quality=90 if frame==clip['cover'] else 86,optimize=True,subsampling=0)
  reader.stdout.close()
  assert reader.wait()==0
 for i in use:pictures[id+str(i)]='data:image/jpeg;base64,'+base64.b64encode(imgfile(i).read_bytes()).decode()
for c in brief:collect(c)
h=Path('board.html').read_text()
logo=''.join(f'<ellipse cy="-9" ry="7.5" rx="4.3" transform="rotate({a})"/>'for a in range(0,360,45))+'<circle r="3.8" fill="#f8f6ef"/>'
inject={'FLOWER':logo,'CUT_A':cutStill('A',720,592),'CUT_B':cutStill('B',907,592),'CLIPS':brief,'IMAGES':pictures,'CODE':Path('review.js').read_text()}
for key,val in inject.items():
 h=h.replace('@@'+key+'@@',val if type(val)==str else json.dumps(val,ensure_ascii=False,separators=(',',':')))
assert '@@' not in h
Path('filmpage-stage.html').write_text(h)
Path('filmpage-stage.html').replace(target)
print(target,round(target.stat().st_size/1048576,2),'MiB')
