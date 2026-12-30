from common import *
cream='#ffefc6';sun='#ffb668';ink='#331d23'
@lru_cache(None)
def letters():
 im=txt('Kensington',font('LibreCaslon',428),-6,2)
 mk=txt('MARKET',font('Jost',86,weight=500),29)
 return fit(im,w=1220),fit(mk,w=375)
def soft(mask):
 return ImageOps.expand(mask,48).filter(ImageFilter.GaussianBlur(15))
@lru_cache(None)
def crown(n):
 k=4;d=155*k;cx=cy=d//2
 im=Image.new('RGBA',(d,d));a=ImageDraw.Draw(im)
 def ring(x,y,r,stroke,fill=None,line=cream):
  a.ellipse((x-r*k,y-r*k,x+r*k,y+r*k),fill=fill,outline=line,width=round(stroke*k))
 for i in range(n):
  t=i*pi/4
  x=cx+sin(t)*30*k;y=cy-cos(t)*30*k
  ring(x,y,18.5,3.3,None,cream);ring(cx+sin(t+pi/8)*56*k,cy-cos(t+pi/8)*56*k,2,1,sun,sun)
 ring(cx,cy,13,2,'#ec7253',cream);ring(cx,cy,4,1,cream,cream)
 return fit(im,w=155)
def postcard(i):
 im=develop('A',i,rush('A',i))
 strength=1-smooth(i,83,127)
 if strength>.001:
  im=wash(im,'#2e1821',strength*.245)
  im=ImageChops.multiply(im,vignette(.29*round(strength*12)/12).convert('RGB'))
  # The letterforms float up independently on the three brass entries.
  a,b=letters()
  big=span(i,4,28,90,115);little=span(i,24,43,85,105)
  mark=span(i,0,15,88,110)
  s=.96+.078*i/116
  y=521+35*(1-out(unit(i,3,33)))-14*smooth(i,83,114)
  if big:
   a=scaled(a,s)
   put(im,soft(a),960,y+6,ink,.78*big)
   put(im,a,960,y,cream,big)
  if little:
   b=scaled(b,s)
   y=745+9*(1-little)-18*i/116
   put(im,soft(b),960,y+6,ink,.69*little)
   put(im,b,960,y,cream,little)
   length=140*smooth(i,29,51)*little
   if length>1:
    line=Image.new('L',(int(length),3),223)
    for side in (-1,1):put(im,line,960+side*(244*s+length/2),y,sun,little)
  if mark:
   rosette=crown(min(8,1+int(i/1.8)))
   put(im,turn(scaled(rosette,s),-27*out(unit(i,0,87))),960,278-13*i/115,None,mark)
 return finish('A',i,im)
