from brief import *
R=HERE.parents[1]/'public/data'
def local(pts):
 xs,zs=pts[::2],pts[1::2]
 return min(xs)<-1180 and max(xs)>-1494 and min(zs)<-1056 and max(zs)>-1491
def path(pts):
 return 'M'+' '.join(str(round(f,1)).removesuffix('.0') for f in pts)
def ring_path(pts):
 # Clip the actual road, preserving all the holes for city blocks. The
 # even/odd SVG fill rule keeps concave rings across tile boundaries.
 ring=list(zip(pts[::2],pts[1::2]))
 for k,b,m in [(0,-1494,1),(0,-1180,-1),(1,-1491,1),(1,-1055,-1)]:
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
def base():
 return inset().replace('#fffdf6','#fffdf4').replace('#bac8b7','#c7cec5').replace('#e6e7dc','#e2e5d9')
def mapview():
 pins=[]
 for i,(_,label,_,_,_,x,z) in enumerate(route,1):
  pins.append(f'<g transform="translate({x} {z})" class="dot" data-stop="{i}"><title>{i} · {label}</title><circle r="11"/><text text-anchor="middle" y="3.85">{i}</text></g>')
 roads='''<path d="M-1381 -1445.5 L-1382 -1365 M-1276.7 -1107 Q-1276 -1170 -1278.6 -1200.3 L-1273.4 -1257.7 Q-1276 -1271 -1267.9 -1288.1 L-1309.2 -1286.34" fill="none" stroke="#b23724" stroke-linecap="round" stroke-width="2.35" stroke-dasharray="3 5"/>
 <g fill="none" stroke="#b23724" stroke-linejoin="round" stroke-width="2.6" stroke-linecap="round">
 <path d="M-1386 -1408 l4.6 5 l4.6 -5 M-1281 -1150 l4.4 -5 l4.7 5 M-1280 -1225 l4.7 -5 l4.6 5 M-1285 -1292 l-5 4.6 l5 4.6"/></g>
 <g class="lab">
 <text x="-1402" y="-1251" transform="rotate(-90 -1402 -1251)">Augusta Ave</text>
 <text x="-1258" y="-1184" transform="rotate(-90 -1258 -1184)">Kensington Ave</text>
 <text x="-1371" y="-1273">Baldwin St</text>
 <text x="-1355" y="-1195">St Andrew St</text>
 <text x="-1367" y="-1367">Nassau St</text>
 <text x="-1370" y="-1432">Oxford St</text></g>
 <g fill="#213931"><path d="M-1458 -1104 v-3 h50 v3Z"/><text x="-1458" y="-1113" font-size="10" font-weight="bold">50 m</text></g>'''
 return '<svg id="map" viewBox="-1480 -1473 296 403" role="img" aria-label="Plan of the seven camera stops in Kensington Market. The first two are on Augusta. A cut moves the camera to Kensington Avenue before it heads north and then west on Baldwin."><rect x="-1480" y="-1473" width="296" height="403" fill="#e4e7dd"/>'+base()+roads+''.join(pins)+'</svg>'
if __name__=='__main__':print(len(mapview()))
