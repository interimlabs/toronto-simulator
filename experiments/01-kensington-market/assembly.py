from look import *
from pancheck import centers
# Images for the last 12 frames of sound come from under the three strips.
def track(r,i):
 if i<153:return 'E',i
 a,b=('AV','AX') if r=='A' else ('BX','BV')
 if i<=reels[a][1]:return a,i
 if i<reels[b][0]+lag:return None,None
 return b,i-lag
def pct(x):
 # smooth through both wipe edges, leaving a little speed at the ends
 return .26*clamp(x)+.74*ease(x)
def box(i,a,b,row):
 u=pct((i-a)/wtime);v=pct((i-b)/wtime)
 if row==1:return (round(W*v),round(W*u))
 return round(W*(1-u)),round(W*(1-v))
def stripsOn(r,i):
 return strips[r][0][1]<i<strips[r][-1][2]+wtime
def split(frame,r,i):
 draw=ImageDraw.Draw(frame)
 for j,(id,a,b) in enumerate(strips[r]):
  lo,hi=box(i,a,b,j)
  if hi<=lo:continue
  plate=shot(id,i)
  q=unit(i,a,b+wtime)
  y=round(np.interp(q,[0,.5,1],centers[id]))
  cut=plate.crop((lo,y-180,hi,y+180)).filter(ImageFilter.UnsharpMask(radius=2.25,percent=32,threshold=3))
  yy=j*360
  frame.paste(cut,(lo,yy))
  if lo>0:
   draw.rectangle((lo-3,yy,lo+1,yy+359),fill='#f9f8ed')
  if hi<W:
   draw.rectangle((hi-2,yy,hi+2,yy+359),fill='#f9f8ed')
 for j in range(2):
  x1,x2=box(i,*strips[r][j][1:],j)
  u1,u2=box(i,*strips[r][j+1][1:],j+1)
  points=[(lo,hi-1) for lo,hi in [(x1,x2),(u1,u2)] if hi>lo]
  y=(j+1)*360
  for lo,hi in points:
   draw.rectangle((lo,y-5,hi,y+4),fill='#0e0e10')
   draw.rectangle((lo,y-2,hi,y+1),fill='#fffff5')
 return frame
def imageAt(r,i):
 id,n=track(r,i)
 if id=='E':return titles(n)
 if id:im=shot('AN' if id=='AX' else id,n)
 else:
  assert all(box(i,a,b,j)==(0,W) for j,(s,a,b) in enumerate(strips[r]))
  im=Image.new('RGB',wh)
 if stripsOn(r,i):im=split(im,r,i)
 return grainy(grade(i,im),1.865,i)
if __name__=='__main__':
 dest=Path('sample2');dest.mkdir(exist_ok=True)
 for a in sys.argv[1:]:
  id=a[0];i=int(a[1:])
  imageAt(id,i).save(dest/f'{id}{i:04}.jpg',quality=96,subsampling=0)
