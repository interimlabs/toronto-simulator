from routeData import *
from common import HERE
from pathlib import Path
from html import escape
import json
R=HERE.parents[1]/'public/data'
def local(pts):
 xs,zs=pts[::2],pts[1::2]
 return min(xs)<-1154 and max(xs)>-1504 and min(zs)<-994 and max(zs)>-1485
def path(pts):
 return 'M'+' '.join(str(round(f,1)).removesuffix('.0') for f in pts)
def ring_path(pts):
 # Clip the actual road, preserving all the holes for city blocks. The
 # even/odd SVG fill rule keeps concave rings across tile boundaries.
 ring=list(zip(pts[::2],pts[1::2]))
 for k,b,m in [(0,-1504,1),(0,-1154,-1),(1,-1485,1),(1,-994,-1)]:
  if not ring: return ''
  out=[]
  a=ring[-1]
  for p in ring:
   s=(a[k]-b)*m>=0
   t=(p[k]-b)*m>=0
   if s!=t:
    f=(b-a[k])/(p[k]-a[k])
    out.append((a[0]+f*(p[0]-a[0]),a[1]+f*(p[1]-a[1])))
   if t: out.append(p)
   a=p
  ring=out
 if len(ring)<3:return ''
 return path([n for p in ring for n in p])+'Z'
def inset():
 streets=json.loads((R/'streets.json').read_text())
 roads=[]
 for v in streets['road']:
  if not local(v['outer']): continue
  p=ring_path(v['outer'])+''.join(ring_path(r) for r in v.get('holes',[]) if local(r))
  if p: roads.append('<path d="'+p+'" fill-rule="evenodd" fill="#fffdf6"/>')
 buildings=json.loads((R/'buildings.json').read_text())['buildings']
 b=[path(e['outer'])+'Z' for e in buildings if e['y0']==0 and local(e['outer'])]
 return ''.join(roads)+'<path d="'+''.join(b)+'" fill="#bac8b7" stroke="#e6e7dc" stroke-width=".37"/>'
@lru_cache(None)
def city():
 return inset().replace('#fffdf6','#fffef8').replace('#bac8b7','#cbd1c6').replace('#e6e7dc','#e9ebe0')
view=(-1498,-1478,338,478)
mapCSS="""
.gps{background:#e7eae0;color:#1b3026;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;font-size:10.4px;font-weight:bold}
.gps path,.gps line{stroke-linecap:round;stroke-linejoin:round}
.gps .way{stroke:var(--accent);fill:none}
.gps .road{stroke:#eff0e8;stroke-width:2.7;paint-order:stroke;fill:#4f6354;font-size:8.55px;font-weight:600;letter-spacing:.26px}
.gps .labels{fill:#15281d}
.gps .pname{paint-order:stroke;stroke:#edf0e8;stroke-width:3;stroke-linejoin:round}
.gps .pinbox{stroke:#fbfbef;fill:#1a3025;stroke-width:1.05}
.gps .pos{pointer-events:none;fill:#fffef5;font-size:10.45px}
.gps .loc{cursor:pointer;outline:none}
.gps .loc:hover .pinbox,.gps .loc:focus-visible .pinbox,.gps .lit .pinbox{fill:var(--accent);stroke-width:1.8}
.gps .loc:hover .pname,.gps .loc:focus-visible .pname,.gps .lit .pname{fill:var(--accent);stroke:#fffdf4;stroke-width:5}
.gps .lit .stem,.gps .loc:hover .stem{stroke:var(--accent)}
.gps .loc:focus-visible .pinbox{stroke:#0f232f}
.gps .accentFill{fill:var(--accent)}
.gps .stem{fill:none;stroke:#69776d;stroke-width:.88}
.gps .stripDot{stroke:var(--accent);fill:var(--accent)}
"""
def roads():
 r=[]
 for x,y,text,ang in [
  (-1371,-1440,'Oxford St',0),(-1364,-1365.5,'Nassau St',0),
  (-1374,-1293,'Baldwin St',0),(-1357,-1197.5,'St Andrew St',0),(-1367,-1023.5,'Dundas St W',0),
  (-1394,-1306,'Augusta Ave',-90),
  (-1394,-1153,'Augusta Ave',-90),
  (-1256,-1082,'Kensington Ave',-90)]:
  r.append(f'<text transform="translate({x},{y}) rotate({ang})">{text}</text>')
 return '<g class="road">'+''.join(r)+'</g>'
def points(r,a,b):
 eye=plans[r]['eyes']
 return 'M'+' '.join(f'{p[0]:.1f} {p[1]:.1f}' for p in eye[a:b:2]+[eye[b]] if p)
def drawpath(r):
 suffix=lag

 s,e=('AV','AX') if r=='A' else ('BX','BV')
 pts=points(r,0,152)+points(r,*reels[s])+points(r,reels[e][0]+lag,N-1)
 tr=f'<path d="{pts}" stroke-width="6" stroke="#fffef9" fill="none"/><path d="{pts}" class="way" stroke-width="3.25"/>'
 for i in ([202,313,404,489,578,740,808] if r=='A' else [205,315,400,480,603,768,815,875]):
  x,z,_,_=eyeAt(r,i);xp,zp,_,_=eyeAt(r,i+1)
  ang=degrees(atan2(zp-z,xp-x))-90
  tr+=f'<g transform="translate({x},{z}) rotate({ang:.1f})"><path d="M-4 -3 L0 2 L4 -3" stroke-width="5" stroke="#fffef9" fill="none"/><path d="M-4 -3 L0 2 L4 -3" stroke-width="2.35" class="way"/></g>'
 return tr
# Labels sit outside the track so the moving camera is always visible.
placement={
 'lift':(-1248,-1190,1),'car':(-1406,-1452,-1),
 'film':(-1406,-1369,-1),'corner':(-1406,-1288,-1),'lao':(-1406,-1243,-1),'fu':(-1406,-1128,-1),
 'dundas':(-1406,-1041,-1),'exile':(-1248,-1220,1),'vintage':(-1248,-1249,1),'cheese':(-1248,-1278,1),
 'meat':(-1248,-1308,1),'patty':(-1315,-1314,0)}
def labels(r):
 out=''
 for j,s in enumerate(plans[r]['scenes']):
  if s['pos']=='panels':continue
  cx,cz,_,_=eyeAt(r,s['to'])
  x,y,away=placement[s['pos']]
  if r=='A' and s['pos']=='cheese':x=-1254
  if r=='B':
   if s['pos']=='cheese':y=-1265
   if s['pos']=='meat':y=-1302
   if s['pos']=='exile':y=-1226
  tx,ty,anchor=13.05*away,(3.4 if away else -14),('end' if away==-1 else 'start' if away==1 else 'middle')
  tag=escape(s['tag'])
  pin=s['pin']
  # Keep the whole name tappable, including its side bearings and spaces.
  w=75 if away else 72
  target=(f'<rect x="{-w if away<0 else 0}" y="-12.4" width="{w}" height="24.8" fill="transparent" pointer-events="all"/>' if away else '<rect x="-36" y="-26" width="72" height="27" fill="transparent" pointer-events="all"/>')
  out+=f'<g class="loc" role="button" tabindex="0" aria-label="{pin}. {escape(s["title"])} at {s["to"]/30:.1f} seconds" data-id="{j}" transform="translate({x},{y})"><title>{escape(s["title"])} · {s["to"]/30:.1f} s</title><path class="stem" d="M{cx-x:.2f} {cz-y:.2f} L0 0"/>{target}<circle r="11.7" fill="transparent"/><circle r="9.12" class="pinbox"/><text class="pos" y="3.53" text-anchor="middle">{pin}</text><text class="pname" x="{tx}" y="{ty}" text-anchor="{anchor}">{tag}</text></g>'
 return '<g class="labels">'+out+'</g>'
def key():
 return """<g transform="translate(-1239 -1054)" fill="#21372c">
 <path d="M0 -4 V0 H50 V-4" stroke="#21372c" fill="none" stroke-width="1.6"/>
 <text x="25" y="-8" text-anchor="middle" class="pname" font-size="9.5">50 m</text></g>"""
def cams(r):
 out=''
 if r=='A':arr=[(-1373.6,-1436.8),(-1311.,-1277.9),(-1281.5,-1263.15)]
 else:arr=[(-1389.8,-1363.34),(-1282,-1230.6),(-1279.3,-1289.6)]
 for (x,z),label in zip(arr,plans[r]['signs']):
  out+=f'<g transform="translate({x},{z})"><title>{label}</title><circle stroke="#fffef7" stroke-width="1.7" class="accentFill" r="6.5"/><g stroke="#fffef7" stroke-width="1.3"><path d="M-3 -2.5H3M-3 0H3M-3 2.5H3"/></g></g>'
 return f'<g class="signPositions" style="display:none">{out}</g>'
def layout(r):
 return drawpath(r)+roads()+key()+labels(r)+cams(r)
def svg(r,css=False,live=True):
 x,y,w,h=view
 cssBlock=''
 if css:cssBlock='<style>'+mapCSS.replace('var(--accent)',plans[r]['accent'])+'</style>'
 cam='<g id="lens" pointer-events="none" style="display:none"><path d="M-7.8 -10 L0 -20 L7.8 -10 Z" class="accentFill" stroke="#fffff8" stroke-width="1.6"/><circle r="7.35" fill="#fffef9" stroke="#152319" stroke-width="1"/><circle r="5.5" class="accentFill"/><circle r="1.55" fill="#fffef9"/></g>' if live else ''
 return f'<svg xmlns="http://www.w3.org/2000/svg" class="gps" viewBox="{x} {y} {w} {h}" role="group" aria-label="Camera route. Choose a numbered stop to see the frame.">{cssBlock}<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="#e7eae0"/><g>{city()}</g><g id="pathway">{layout(r)}</g>{cam}</svg>'
if __name__=='__main__':
 for r in 'AB':Path(f'map{r}.svg').write_text(svg(r,True,False))
