from pathlib import Path
from math import *
import json, os, sys
def clamp(x):return max(0,min(1,x))
def mix(a,b,u):return a+(b-a)*u
def ease(x):
 x=clamp(x)
 return x*x*(3-2*x)
def lerp(a,b,u):return [mix(x,y,u) for x,y in zip(a,b)]
def see(a):
 x,y,z,X,Z,p,f=a
 return [x,y,z,atan2(x-X,z-Z),p,f]
def look(a):
 x,y,z,X,Y,Z,f=a
 return see([x,y,z,X,Z,atan2(Y-y,hypot(x-X,z-Z)),f])
def tower(x,y,z,p,f,pan=0):
 return [x,y,z,atan2(x+609.85,z-329.35)+pan,p,f]
def queue(nm,shots,w=960,out=None,q=98,close=False,warm=31):
 out=out or nm
 folder=Path('q'+str(w));folder.mkdir(exist_ok=True)
 task=dict(shots=shots,out=out,q=q,warm=warm,close=close)
 fn=folder/(nm+'.json')
 tmp=fn.with_suffix('.tmp')
 tmp.write_text(json.dumps(task,indent=1))
 tmp.replace(fn)
 print(fn, len(shots),sum(len(s['eyes']) for s in shots))
def test(i,poses,h=11,sky='fair',n=12,time=980,**args):
 return dict(id=i,eyes=[dict(f=k,eye=e,n=n if k else 1,cut=False) for k,e in enumerate(poses)],hour=h,sky=sky,time=time,**args)
def testp(i,poses,h=11,**args): return test(i,[see(a) for a in poses],h,**args)
def testl(i,poses,h=11,**args): return test(i,[look(a) for a in poses],h,**args)
def garden(angle,r,h,focus=1.3,f=40,dx=0,dz=0):
 t=radians(angle);x,z=-1386.103,-1445.64
 return look([x+sin(t)*r,h,z-cos(t)*r,x+dx,focus,z+dz,f])
