from common import *
paper='#fff2cb';ink='#103f37';leaf='#168467';orange='#ff5d36';butter='#ffce45';pink='#ff91a0';mint='#8edeb4'
@lru_cache(None)
def petal(type):
 k=3;c=130
 im=Image.new('RGBA',(k*c*2,k*c*2))
 d=ImageDraw.Draw(im)
 def line(arr,col,w=5):
  d.line([(k*x,k*y) for x,y in arr],fill=col,width=w*k,joint='curve')
 def circle(x,y,r,col,border=None,w=0):
  d.ellipse(((x-r)*k,(y-r)*k,(x+r)*k,(y+r)*k),fill=col,outline=border,width=w*k)
 n=[7,8,6,5][type]
 fill,col=[(orange,butter),(paper,orange),(pink,butter),(butter,orange)][type]
 ring=[]
 for a in np.arange(0,2*pi+.003,.002):
  r=86+21*cos(n*a+.15*sin(a*3)) + 4*sin(a*2.1)
  ring.append((k*(c+r*sin(a)),k*(c+r*cos(a))))
 d.polygon(ring,fill=fill,outline=ink,width=6*k)
 for i in range(n):
  a=2*pi*i/n
  p,q=sin(a),cos(a)
  line([(c+33*p,c+33*q),(c+53*p-2*q,c+53*q+2*p)],ink,4)
 circle(c,c,37,col,ink,6)
 if type in [0,2]:
  circle(c-12,c-9,4,ink);circle(c+12,c-9,4,ink)
  d.arc(((c-18)*k,(c-9)*k,(c+18)*k,(c+17)*k),start=8,end=172,fill=ink,width=4*k)
 return fit(im,w=248)
@lru_cache(None)
def label(word):
 is2=word=='Car'
 ft=font('TitanOne',231 if is2 else 193)
 c=Image.new('RGBA',(1080,370))
 d=ImageDraw.Draw(c)
 box=d.textbbox((0,0),word,font=ft,anchor='mm')
 x=540-(box[0]+box[2])/2
 y=161-(box[1]+box[3])/2
 for ox,oy,sw,col in [(0,19,29,paper),(0,0,29,paper),(0,19,21,ink),(0,0,20,ink),(0,13,7,orange if not is2 else leaf),(0,0,4,ink),(0,0,0,butter if not is2 else paper)]:
  d.text((x+ox,y+oy),word,anchor='mm',font=ft,fill=col,stroke_width=sw,stroke_fill=col)
 c=c.crop(c.getbbox())
 c=ImageOps.expand(c,50)
 mesh=[]
 for i in range(0,c.width,8):
  a=i;b=min(c.width,i+8)
  y1=19*cos((a/c.width-.5)*pi*2)
  y2=19*cos((b/c.width-.5)*pi*2)
  mesh.append(((a,0,b,c.height),(a,y1,a,c.height+y1,b,c.height+y2,b,y2)))
 return c.transform(c.size,Image.Transform.MESH,mesh,resample=Image.Resampling.BICUBIC)
def deco(im,i,f1,f2,x,y,w,kind,angle=0):
 if i<=f1 or i>=f2:return
 k=pop(unit(i,f1,f1+9),1.6)*(1-smooth(i,f2-9,f2))
 r=i-f1
 m=turn(fit(petal(kind),w=max(2,w*k*(1+.035*cos(r*.23)))),angle+21*sin(.044*r)+52*(1-k))
 put(im,m,x,y+10*sin(.16*r))
def garden(i):
 im=develop('D',i,rush('D',i))
 # Cartoon blossoms flanking the words already painted in the road.
 for a in [(3,79,379,674,172,1,5),(11,75,272,794,113,3,-10),(22,72,1507,575,186,0,-6),(27,66,1631,463,116,1,11)]:
  deco(im,i,*a)
 if 133<=i<=242:
  t=i-134
  drift=t*.25
  a=9.25-2.4*sin(.061*t)
  base=464+drift
  for s,t0,t1,r,w,ox,oy in [('Garden',136,228,1,726,0,0),('Car',146,235,.98,497,0,170)]:
   u=pop(unit(i,t0,t0+10),1.28)*(1-smooth(i,t1-8,t1))
   if u>.001:
    el=turn(fit(label(s),w=max(1,w*u)),a*r)
    put(im,el,base+ox+12*sin(t*.079),234+oy+5*cos(t*.14))
  for b in [(144,228,base+286,353,151,1,-8),(148,223,base+368,254,89,0,14),(151,233,base-248,464,126,2,-11)]:
   deco(im,i,*b)
 return finish('D',i,im)
