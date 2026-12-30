from routeatlas import *
from cameraRecords import csvURL
from common import OUT,Image,fit,ImageDraw,ImageOps,ImageChops,ImageFont
import subprocess as sp,io,hashlib,base64,sys
asset=Path('boardframes2')
asset.mkdir(exist_ok=True)
def info(r):return json.loads(Path('proof2/'+r+'.json').read_text())
def photo(r,i):
 return asset/f"{r}{i:03}-{info(r)['sha256'][:9]}.jpg"
def extract(r):
 src=OUT/plans[r]['src']
 record=info(r)
 with src.open('rb') as file:
  assert hashlib.file_digest(file,'sha256').hexdigest()==record['sha256']
 frames=sorted(set([s['to'] for s in plans[r]['scenes']]+[s['at'] for s in plans[r]['scenes']]+[abs(x) for _,_,a,b in directory for x in [a if r=='A' else b] if x is not None]+[0,911]))
 missing=[i for i in frames if not photo(r,i).exists()]
 if not missing:return
 print(src.name,len(missing),'locations',flush=True)
 expr='+'.join('eq(n,'+str(n)+')' for n in missing)
 w,h=1920,1080
 cmd=['ffmpeg','-nostdin','-loglevel','error','-threads','3','-i',str(src),'-an','-vf',"select='"+expr+"',scale=1920:1080:in_color_matrix=bt709:flags=bicubic,format=rgb24",'-fps_mode','passthrough','-f','rawvideo','-']
 reader=sp.Popen(cmd,stdout=sp.PIPE)
 for i in missing:
  buf=reader.stdout.read(w*h*3)
  assert len(buf)==w*h*3
  im=Image.frombytes('RGB',(w,h),buf)
  im.save(photo(r,i),quality=96,subsampling=0)
 reader.stdout.close()
 assert reader.wait()==0
def image(r,i,w=704):
 im=Image.open(photo(r,i)).convert('RGB')
 b=io.BytesIO()
 fit(im,w=w).save(b,format='JPEG',quality=90,subsampling=0,optimize=True)
 return 'data:image/jpeg;base64,'+base64.b64encode(b.getvalue()).decode()
def choices():
 return ''.join(f"""<button type="button" class="choice" data-route="{r}" aria-pressed="{'true' if r=='A' else 'false'}" aria-label="Route {r}. {p['label']}. {p['short']}"><span class="tile">{r}</span><span><strong>{p['label']}</strong><em>{p['short']}</em></span></button>"""for r,p in plans.items())
def indexTables():
 have={s.split('|')[0] for s in (HERE/'plates.txt').read_text().splitlines() if '|' in s}
 html=''
 for section,rows in [('Augusta',directory[:10]),('Baldwin & Kensington',directory[10:])]:
  html+=f'<table aria-label="Landmarks along {section}"><thead><tr><th scope="col">{escape(section)}</th><th scope="col">Route A</th><th scope="col">Route B</th></tr></thead><tbody>'
  for label,key,a,b in rows:
   assert key in have,key
   html+=f'<tr><th scope="row"><a href="../../../docs/kensington.md#photographic-references">{escape(label)}&nbsp;<span class="refmark" aria-hidden="true">↗</span></a></th>'
   for r,code in zip('AB',[a,b]):
    if code is None:html+='<td><span>—</span></td>';continue
    f=abs(code)
    t=f/30
    how='Split' if f in (635,691) else 'Hold' if code>0 else 'Pass'
    assert 0<=f<912
    html+=f'<td><button class="timing" type="button" data-route="{r}" data-frame="{f}" aria-label="Route {r}, {escape(label)}, {how.lower()} at {t:.1f} seconds"><time>{t:.1f} s</time><span>{how}</span></button></td>'
   html+='</tr>'
  html+='</tbody></table>'
 return html
def package():
 for r in plans:extract(r)
 art={r+str(s['to']):image(r,s['to'],1600 if r=='A' and s['to']==117 else 704) for r in plans for s in plans[r]['scenes']}
 # The two cuts share the identical first shot.
 art.pop('B117')
 logo=''.join(f'<ellipse cy="-9" ry="7.5" rx="4.3" transform="rotate({a})"/>'for a in range(0,360,45))+'<circle r="3.8" fill="#f8f6ef"/>'
 h=Path('compare.html').read_text()
 js=Path('compare.js').read_text().replace('=>images[r+f]','=>images[(f===117?"A":r)+f]')
 css=Path('compare.css').read_text()+'\n'+mapCSS
 inject={'CAMERAS':csvURL(),'CSS':css,'FLOWER':logo,'SVG':svg('A'),'JS':js,'CHOICES':choices(),'INDEX':indexTables(),'FILEA':plans['A']['src'],'FILEB':plans['B']['src'],'PLANS':plans,'IMAGES':art,'PATHS':{r:layout(r) for r in plans}}
 for key,data in inject.items():
  val=data if isinstance(data,str) else json.dumps(data,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
  h=h.replace('@@'+key+'@@',val)
 assert '@@' not in h
 target=OUT/'Kensington-Routes.html'
 stage=Path('readyPage.html')
 stage.write_text(h)
 stage.replace(target)
 print(target,round(target.stat().st_size/1048576,2),'MiB')
if __name__=='__main__':
 if len(sys.argv)>1:
  for r in sys.argv[1:]:extract(r)
 else:package()
