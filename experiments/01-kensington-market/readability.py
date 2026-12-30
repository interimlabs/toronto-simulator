"""Shortlist real frames to inspect for the coverage index. Geometry suggests candidates and never establishes visibility."""
from math import *
from pathlib import Path
import csv,json
data={}
for sheet in Path('routes').glob('manifest-ride*.json'):
 for sh in json.loads(sheet.read_text())['shots']:
  if sh['id'] not in ['AV','AN','BX','BV']:continue
  offset=12 if sh['id'] in ['AN','BV'] else 0
  data[sh['id']]=[(e['f']+offset,e['eye'],e['samples'][0]['eye'],e['samples'][-1]['eye']) for e in sh['eyes'] if e['f']+offset not in range(595,676) or sh['id'][0]=='B']
  if sh['id'][0]=='B':data[sh['id']]=[v for v in data[sh['id']] if v[0] not in range(652,725)]
def proj(cam,x,z):
 ox,y,oz,yaw,p,field=cam
 f=540/tan(radians(field)/2)
 dx,dz=x-ox,z-oz
 depth=-sin(yaw)*dx-cos(yaw)*dz
 h=3.3-y
 front=cos(p)*depth+sin(p)*h
 if front<.1:return -20000
 return 960+f*(cos(yaw)*dx-sin(yaw)*dz)/front
def profile(r,row):
 x,z,nx,nz,width=map(float,[row[k] for k in ('x_m','z_m','normal_x','normal_z','model_front_m')])
 best=[]
 for id,track in data.items():
  if not id.startswith(r):continue
  for i,cam,early,late in track:
   ox,_,oz=cam[:3]
   dist=hypot(ox-x,oz-z)
   if dist>37 or dist<5:continue
   dot=((ox-x)*nx+(oz-z)*nz)/dist
   if dot<.23:continue
   mid=proj(cam,x,z)
   if mid<110 or mid>1810:continue
   a,b=sorted([proj(cam,x+nz*t*width,z-nx*t*width) for t in [-.44,.44]])
   if a<0 or b>1920 or b-a<94:continue
   shake=abs(proj(early,x,z)-proj(late,x,z))
   if b<a:continue
   clarity=6200/dist*(dot**.6)*(1-.16*abs(960-mid)/960)/(1+shake/16)
   best.append((clarity,i,round(mid),round(b-a),round(shake,1)))
 return max(best) if best else None,len(best)
if __name__=='__main__':
 for row in csv.DictReader(open("../../docs/kensington-streets.csv")):
  shots=[]
  for r in 'AB':
   choice,duration=profile(r,row)
   if choice is not None:
    c,i,mid,w,blur=choice
    shots.append(f"{r}@{i} {duration/30:.1f}s  w{w} b{blur:.0f}")
  if shots:print(row['unit'].ljust(32),' '.join(shots))
