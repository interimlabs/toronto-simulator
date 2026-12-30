from cameraRecords import manifest
from pathlib import Path
from math import *
import json
M=manifest()
B=json.loads(Path('../../public/data/buildings.json').read_text())['buildings']
blocks=[]
for b in B:
 pts=b['outer'];xs=pts[::2];zs=pts[1::2]
 if min(xs)>-1230 or max(xs)<-1424 or min(zs)>-985 or max(zs)<-1500:continue
 if b['y0']!=0:continue
 pts=list(zip(xs,zs))
 blocks.append((min(xs),min(zs),max(xs),max(zs),list(zip(pts[-1:]+pts[:-1],pts))))
def checkWall(x,z):
 d=50
 for x0,z0,x1,z1,pts in blocks:
  if x<x0-d or x>x1+d or z<z0-d or z>z1+d:continue
  crossings=0
  for (a,b),(c,g) in pts:
   if (b>z)!=(g>z) and x<(c-a)*(z-b)/(g-b)+a:crossings+=1
   ax,az=x-a,z-b;dx,dz=c-a,g-b
   q=min(1,max(0,(ax*dx+az*dz)/max(.000001,dx*dx+dz*dz)))
   d=min(d,hypot(ax-dx*q,az-dz*q))
  if crossings%2==1:return -1
 return d
for shot,(data,frames) in M.items():
 chain=[e for e,k in frames.values()]
 a=[(checkWall(t[0],t[2]),i)for i,t in enumerate(chain)]
 segments=[hypot(b[0]-a[0],b[2]-a[2]) for a,b in zip(chain,chain[1:])]
 print(shot, 'frames',len(chain),'horizontal',round(sum(segments),1),'height',round(min(t[1] for t in chain),1),round(max(t[1] for t in chain),1),'min. wall distance',round(min(a)[0],2),'frame',min(a)[1]+list(frames)[0],'inside',sum(v<0 for v,i in a))
 assert all(0<p[1] and 0<p[5]<89 for p in chain)
 for path in Path('routes').glob(shot+'-*.jpg'):
  with path.open('rb') as f:
   assert f.read(2)==bytes([255,216])
   f.seek(-2,2)
   assert f.read(2)==bytes([255,217])
