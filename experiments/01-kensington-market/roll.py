from signs import *
name={'A':'Kensington-A-South-on-Augusta','B':'Kensington-B-Baldwin-Turn'}
reels={'AV':(153,618),'AX':(619,899),'BX':(153,678),'BV':(679,899)}
strips={'A':[('Trompo',594,655),('Patty',603,662),('Cheese',612,669)],'B':[('Film',651,705),('Exile',660,712),('Meat',669,719)]}
wtime=7
striprng={s:(a,b+wtime) for rows in strips.values() for s,a,b in rows}
def lenses(id,i):
 f=flights[id]
 t=i/30
 d=f.curve(t,1)
 v=np.linalg.norm(d[:3])
 pan=hypot(d[3],d[4])
 # More samples around quick turns and at peak speed in the straights.
 motion=v*.26+pan*.074+abs(d[5])*.1
 k=max(5,min(19,ceil(motion+2.2)))
 shutter=.44-.098*ease((motion-8)/13)
 return k,shutter,lambda at:f.pose(at/30)
def inserts(id,i):
 a,b=striprng[id];fn=plate(id)
 return 5,.42,lambda at:fn((at-a)/(b-a))
def roll(id,first=None,last=None,trial=False):
 if id in reels:
  a,b=reels[id];lens=lenses;shot=flights[id].info()
 else:
  a,b=striprng[id];lens=inserts;shot=dict(id=id,hour=boards[id][0],time=1120,sky='fair',people=.64,vehicles=.0,warm=42)
 if first is not None:a=first
 if last is not None:b=last
 steps=[];prev=None
 for i in range(a,b+1):
  k,r,pose=lens(id,i)
  if trial and i==a:k=1
  samples=[]
  for j in range(k):
   at=i+r*((j+.5)/k-.5)
   ms=(at-prev)*1000/30 if prev is not None else 1000/30
   samples.append(dict(eye=pose(at),ms=ms))
   prev=at
  steps.append(dict(f=i,eye=pose(i),samples=samples))
 return dict(**shot,eyes=steps)
def putcart(nm,shots,out='routes',test=False,close=False):
 folder=Path('roll1920');folder.mkdir(exist_ok=True)
 task=dict(shots=shots,out=out,warm=68,close=close,test=test)
 fn=folder/(nm+'.json')
 tmp=fn.with_suffix('.tmp')
 tmp.write_text(json.dumps(task))
 tmp.replace(fn)
 print(fn,len(shots),sum(len(s['eyes']) for s in shots),'frames',sum(len(i['samples']) for s in shots for i in s['eyes']),'exposures')
if __name__=='__main__':
 if sys.argv[1]=='pre':
  putcart('pre',[roll('AV',243,252,True),roll('BX',462,470,True),roll('Cheese',641,646,True)],'rushCheck',True)
 else:putcart(sys.argv[1],[roll(i) for i in sys.argv[2:]])
