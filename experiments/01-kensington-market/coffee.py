from common import *
vanilla='#fff5cf';honey='#ffc651';brown='#371911'
def spline(a,b,c,d,n=56):
 u=np.linspace(0,1,n)[:,None]
 return (1-u)**3*np.asarray(a)+3*(1-u)**2*u*np.asarray(b)+3*(1-u)*u**2*np.asarray(c)+u**3*np.asarray(d)
def pen(draw,pts,width,fill=255,progress=1):
 n=len(pts);progress=clamp(progress)
 if not progress:return
 for j in range(1,round(n*progress)):
  x,y=pts[j]
  k=(.48+.52*sin(pi*j/n))*(1+.08*sin(j*.27))
  r=.5*width*k
  draw.line([tuple(pts[j-1]),(x,y)],fill=fill,width=max(1,round(2*r)))
  draw.ellipse((x-r,y-r,x+r,y+r),fill)
@lru_cache(None)
def script():
 # Italic words are separated to give the pen a breath after Coffee.
 mask=Image.new('L',(1770,462))
 d=ImageDraw.Draw(mask);f=font('MrDafoe',256)
 d.text((84,294),'Coffee',font=f,fill=255,anchor='ls',stroke_width=1)
 d.text((132+f.getlength('Coffee '),294),'Break',font=f,fill=255,anchor='ls',stroke_width=1)
 bb=mask.getbbox()
 word=mask.crop(bb)
 return fit(word,w=1172)
def caption(i):
 a=script()
 j,k=a.size
 mask=Image.new('L',(1370,490))
 y=69
 if i<=62:
  gy,gx=np.ogrid[:k,:j]
  lead=clamp(unit(i,6,62))*1.15-.067
  t=(gx+.45*(gy-k*.52))/j
  w=lut(np.clip((lead-t)*36,0,1)*255)
  a=ImageChops.multiply(a,w)
 mask.paste(a,(99,y))
 # curve of a pencil stroke
 line=Image.new('L',mask.size)
 d=ImageDraw.Draw(line)
 pen(d,spline([220,368],[390,326],[824,342],[1156,397],128),13,progress=out(unit(i,63,84)))
 pen(d,spline([699,389],[795,373],[974,388],[1097,423]),7,progress=unit(i,75,88))
 m=turn(mask,6.25);u=turn(line,6.25)
 return m,u
@lru_cache(None)
def window():
 mask=Image.new('L',wh,0)
 d=ImageDraw.Draw(mask)
 d.rounded_rectangle((22,16,W-23,H-17),radius=43,fill=255)
 return mask.filter(ImageFilter.GaussianBlur(1.55))
@lru_cache(None)
def leak(k,rev=False):
 y,x=np.mgrid[-1:1:270j,-1:1:480j].astype('f')
 a=k/10
 hot=(np.exp(-((x+.9+.17*y-.23*a)**2/.15))*.68*a+np.exp(-((x+.86-.15*y)**2/.026))*.52*a**2)
 hot+=.05*a*(y+1)
 dim=hot+.6*a**9
 frame=Image.merge('RGB',tuple(lut(255*v) for v in [dim*1.31,hot**1.9*.95+dim*.30,hot**3*.65+dim*.14]))
 return frame.resize(wh,Image.Resampling.BILINEAR)
def coffee(i):
 im=develop('C',i,rush('C1',i) if i<139 else rush('C2',i-139))
 if i<133:
  m,u=caption(i)
  strength=span(i,4,16,105,127)
  im=wash(im,'#3c1c19',span(i,3,26,103,130)*.21)
  x=931-54*i/122
  y=447+3*sin(.09*i)
  # Keep handwritten accents lightly imperfect
  x+=[0,1,0,-1,0,2,0,-1][(i//4)%8]
  y+=[0,0,2,1,0,-1,1][(i//4)%7]
  sh=ImageChops.lighter(m,u)
  put(im,sh.filter(ImageFilter.GaussianBlur(14)),x,y+8,brown,.82*strength)
  put(im,m,x-1,y+3,brown,.29*strength)
  put(im,m,x,y,vanilla,strength)
  put(im,u,x,y,honey,strength)
 k=round(10*max(span(i,-7,-1,1,11)*.56,span(i,128,138,138,148)))
 if k:im=ImageChops.screen(im,leak(k))
 im=finish('C',i,im)
 im=Image.composite(im,Image.new('RGB',wh,'#12100e'),window())
 return im
