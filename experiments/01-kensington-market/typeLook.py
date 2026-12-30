import look
from look import *
old=look.label
for i in (99,149):
 for j,(dx,dy,s,h) in enumerate([(0,0,1,1),(-65,23,.99,1.075),(-42,31,.925,1.057),(-6,34,.845,.983),(0,20,1,1.063)]):
  def adjusted(n):
   a,x,y=old(n);ww=round(a.width*s);hh=round(a.height*h)
   z=fit(word(),w=ww,h=hh)
   if j==4:
    el=Image.new('L',(ww+24,hh))
    k=round(ww*.688)
    el.paste(z.crop((0,0,k,hh)),(0,0))
    el.paste(z.crop((k,0,ww,hh)),(k+24,0));z=el;dx1=-19
   else:dx1=dx
   return z,x+dx1+(a.width-ww)*.5,y+dy
  look.label=adjusted
  im=titles(i);im=fit(im,w=900);im.crop((0,0,900,345)).save(f'qualities/T{j}-{i:03}.jpg',quality=94,subsampling=0)
