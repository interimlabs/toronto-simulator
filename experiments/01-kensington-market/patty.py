from common import *
red='#ed3620';yellow='#ffce13';cream='#fff0c7';black='#171111'
def torn(w,h,seed):
 rng=random.Random(seed)
 points=[]
 for x1,y1,x2,y2,dx,dy in [(14,10,w-13,15,0,1),(w-13,15,w-18,h-16,1,0),(w-18,h-16,11,h-10,0,1),(11,h-10,14,10,1,0)]:
  length=hypot(x2-x1,y2-y1);span=0
  while span<length:
   t=span/length
   bump=rng.uniform(-4,4)+rng.choice([-1,4,-1,1,0,-1,0,0])
   points.append((round(mix(x1,x2,t)+bump*dx),round(mix(y1,y2,t)+bump*dy)))
   span+=rng.randint(2,8)
 im=Image.new('L',(w,h));d=ImageDraw.Draw(im);d.polygon(points,fill=255)
 return im
@lru_cache(None)
def logo(word):
 a=word=='KENSINGTON'
 sign=fit(txt(word,font('Anton',280),-3 if a else 1),w=1310 if a else 745,h=240 if a else 180)
 w,h=sign.width+132,sign.height+88
 m=torn(w,h,52 if a else 98)
 paper=Image.new('RGB',(w,h),yellow if a else red)
 put(paper,sign,w/2+1,h/2+4,black,.32)
 put(paper,sign,w/2-3,h/2-3,black if a else cream)
 yy,xx=np.mgrid[:h,:w]
 dots=lut(((np.sin((xx+yy)*.85)+np.cos((xx-yy)*.85))>1.35)*14)
 put(paper,dots,w/2,h/2,black)
 dots=lut((np.random.default_rng(76).random((h,w))>.981)*64)
 put(paper,dots,w/2,h/2,cream)
 paper=paper.convert('RGBA');paper.putalpha(m)
 c=Image.new('RGBA',(w+42,h+50))
 put(c,m,c.width/2+16,c.height/2+17,black)
 put(c,m,c.width/2-8,c.height/2-12,cream)
 put(c,paper,c.width/2,c.height/2)
 return c
@lru_cache(None)
def star():
 im=Image.new('RGBA',(400,400))
 d=ImageDraw.Draw(im)
 for dx,dy,r,c in [(13,12,180,black),(0,0,184,cream),(0,0,169,red)]:
  pts=[]
  for i in range(20):
   a=(i/20+.065)*2*pi
   k=r*(.62 if i%2==0 else 1)
   pts.append((200+dx+k*cos(a),200+dy+k*sin(a)))
  d.polygon(pts,c)
 s=turn(fit(txt('T.O.',font('Knewave',109)),w=181),11)
 put(im,s,200,206,cream)
 return im
def masthead(im,i):
 if i>71 or i<2:return im
 factor=.9+.08*unit(i,2,36)-.09*smooth(i,38,45)
 starK=pop(unit(i,35,41),1.56)*(1-smooth(i,57,62))
 if i<=69:
  u=pop(unit(i,2,8),1.141)
  leave=unit(i,58,65)
  y=389-52*smooth(i,38,43)
  x=910-1600*(1-u)-2200*leave**2
  a=4.5+.58*sin(i*.18)+1.5*smooth(i,36,43)
  el=turn(scaled(logo('KENSINGTON'),factor),a)
  put(im,el,x,y)
 if 20<i<=71:
  k=pop(unit(i,20,26),1.22)
  leave=unit(i,61,69)
  x=1127+1500*(1-k)+1900*leave**2
  y=696-75*smooth(i,38,43)
  a=-2.7+.7*sin(.24*i)
  put(im,turn(scaled(logo('MARKET'),factor*1.054),a),x,y)
 if starK>.009:
  el=turn(fit(star(),w=269*starK),-9+14*(1-starK))
  put(im,el,541,668)
 return im
def panel(f):
 a=rush('B3',f)
 add1=out(unit(f,17,22))
 add2=out(unit(f,35,40))
 h1=round(H*(1-.50*add1-.167*add2))
 h2=round((1080-h1)*(1-.5*add2))
 h3=H-h1-h2
 if h2+h3<=0:return a
 mixim=Image.new('RGB',wh,black)
 y=0
 for name,h,c,offset in [('B3',h1,553,0),('B4',h2,486,1),('B5',h3,445,2)]:
  if h<1:continue
  t=a if offset==0 else rush(name,f)
  start=max(0,min(H-h,round(c-h/2)))
  mixim.paste(t.crop((0,start,W,start+h)),(0,y))
  y+=h
 d=ImageDraw.Draw(mixim)
 for y in (h1,h1+h2):
  if y==H:continue
  d.rectangle((0,y-7,W,y+7),fill=black)
  d.rectangle((0,y-3,W,y+2),fill=cream)
 return mixim
def patty(i):
 if i<40:im=rush('B1',i)
 elif i<77:im=rush('B2',i-40)
 elif i<133:im=panel(i-77)
 elif i<170:im=rush('B6',i-133)
 elif i<226:im=rush('B7',i-170)
 elif i<263:im=rush('B8',i-226)
 else:im=rush('B9',i-263)
 im=develop('B',i,im)
 if i<72:
  im=wash(im,black,.19*span(i,1,9,56,67))
  im=masthead(im,i)
 if i in (39,132,225,262):
  im=wash(im,cream,.12)
 return finish('B',i,im)
