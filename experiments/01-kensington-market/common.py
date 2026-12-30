from pathlib import Path
import numpy as np
from math import *
import json,sys,os,random
from functools import lru_cache
from PIL import Image,ImageDraw,ImageFont,ImageFilter,ImageChops,ImageOps
from cam import clamp,mix,ease
W=1920;H=1080;wh=W,H
HERE=Path(__file__).resolve().parent
OUT=HERE/'outputs'
OUT.mkdir(exist_ok=True)
FONTS=Path('../../public/fonts')
SUPP=Path('/System/Library/Fonts/Supplemental')
outNames={'A':'01-Baldwin-Postcard','B':'02-Patty-Run','C':'03-Coffee-Break','D':'04-Garden-Party','E':'05-Above-the-Market'}
dirs={'A':('oriel',3),'B':('yellow',4),'C':('weekend',3),'D':('primrose',4),'E':('rise',4)}
def tiles(id,i):
 folder,k=dirs[id[0]]
 if id=='B4':folder='plaque'
 return [HERE/folder/(id+'-'+str(i*k+j).zfill(3)+'.jpg') for j in range(k)]
def rush(id,i):
 ps=tiles(id,i)
 if not ps[0].exists():
  return Image.open(HERE/'plates'/f'{id}-{i:03d}.jpg').convert('RGB')
 frames=[Image.open(p).convert('RGB') for p in ps]
 if len(frames)==4:
  return Image.blend(Image.blend(frames[0],frames[1],.5),Image.blend(frames[2],frames[3],.5),.5)
 if len(frames)==3:
  return Image.blend(Image.blend(frames[0],frames[2],.5),frames[1],.35)
 return frames[0]
def unit(t,a,b):return clamp((t-a)/(b-a))
def smooth(t,a,b):return ease(unit(t,a,b))
def span(t,a,b,c,d):return smooth(t,a,b)*(1-smooth(t,c,d))
def pop(t,bo=1.65):
 t=clamp(t)-1
 return 1+(bo+1)*t**3+bo*t*t
def out(t):return 1-(1-clamp(t))**3
def fit(im,w=None,h=None):
 w=w or im.width*h/im.height
 h=h or im.height*w/im.width
 return im.resize((max(1,round(w)),max(1,round(h))),Image.Resampling.LANCZOS)
@lru_cache(120)
def font(name,size,index=0,weight=None,wd=None):
 if name.endswith(('.ttc','.ttf')):p=SUPP/name
 else:p=next(FONTS.glob(name+'*.ttf'))
 ft=ImageFont.truetype(p,round(size),index)
 if weight is not None:
  axes=ft.get_variation_axes()
  ft.set_variation_by_axes([weight]+([wd or axes[1]['default']] if len(axes)>1 else []))
 return ft
def txt(s,ft,tracking=0,stroke=0):
 p=ft.size
 w=round(ft.getlength(s)+len(s)*max(0,tracking)+2*p+20)
 canvas=Image.new('L',(w,round(2.75*p)),0)
 d=ImageDraw.Draw(canvas)
 if not tracking:d.text((p,1.72*p),s,fill=255,font=ft,stroke_width=stroke,anchor='ls')
 else:
  x=p
  for i,c in enumerate(s):
   d.text((round(x),1.72*p),c,fill=255,font=ft,stroke_width=stroke,anchor='ls')
   x+=tracking+ft.getlength(c)
 return canvas.crop(canvas.getbbox()) if canvas.getbbox() else canvas
def colored(mask,fill):
 im=Image.new('RGBA',mask.size,fill)
 im.putalpha(mask)
 return im
def put(img,el,x,y,col=None,opacity=1,center=True):
 if opacity<=.001:return
 if center:x-=el.width/2;y-=el.height/2
 x,y=round(x),round(y)
 mk=el.getchannel('A') if el.mode=='RGBA' else el
 mk=mk if opacity>=.999 else mk.point(lambda p: p*opacity)
 if img.mode=='RGBA':
  if col:
   layer=colored(mk,col)
  else:
   layer=el.copy();layer.putalpha(mk)
  img.alpha_composite(layer,(x,y))
 elif col:img.paste(col,(x,y,x+el.width,y+el.height),mk)
 else:img.paste(el,(x,y),mk)
def scaled(el,scale):
 if abs(scale-1)<.00015:return el
 return fit(el,w=el.width*scale)
def turn(el,a):return el.rotate(a,resample=Image.Resampling.BICUBIC,expand=True)
def curve(points):
 return np.round(np.interp(np.arange(256),[0,35,80,125,172,220,255],points)).astype('int').tolist()
def rgbCurves(r,g,b):return curve(r)+curve(g)+curve(b)
def sat(s):return tuple((w*(1-s)+(s if j==i else 0)) if j<3 else 0 for i in range(3) for j,w in enumerate([.24,.66,.1,0]))
def shade(xx,yy,power=1.55):
 return (np.clip((xx**2+yy**2)/2,0,1)**power).astype(np.float32)
def lut(mask):return Image.fromarray(np.clip(mask+.5,0,255).astype('uint8'))
@lru_cache(None)
def vignette(strength,low=0):
 y,x=np.mgrid[-1:1:1080j,-1:1:1920j]
 return lut(255*(1-strength*shade(x,y)-low*np.clip(y,0,1)**2))
@lru_cache(40)
def grain(strength,i):
 arr=np.random.default_rng(i+4534).normal(128,strength,(H,W)).clip(0,255).astype('uint8')
 return Image.fromarray(arr).convert('RGB')
def grainy(im,strength,i):
 if not strength:return im
 # Bounded, no obvious cycle
 add=grain(strength,i%7)
 if (i//7)%2:add=add.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
 if (i//5)%2:add=add.transpose(Image.Transpose.FLIP_TOP_BOTTOM)
 return ImageChops.add(im,add,1,-128)
grades={
 'A':(.98, rgbCurves([15,43,91,146,197,239,255],[18,42,88,137,183,227,251],[25,49,92,134,175,213,241]),.16,.055),
 'B':(1.15,rgbCurves([5,33,87,141,194,241,255],[8,34,82,132,181,231,253],[13,36,79,124,170,221,241]),.105,.025),
 'C':(.91,rgbCurves([29,55,99,152,203,246,255],[29,51,93,139,187,227,246],[33,51,84,122,159,201,228]),.215,.09),
 'D':(1.13,rgbCurves([11,38,93,149,196,240,255],[27,51,98,148,193,234,252],[33,54,91,133,176,223,244]),.14,.02),
 'E':(1,rgbCurves([7,26,72,138,199,239,255],[9,30,76,141,201,240,255],[13,36,83,145,201,235,247]),.14,.025)
}
def develop(id,i,base):
 s,lut3,v,lo=grades[id]
 if id=='E':im=base.convert('L',(.26,.67,.07,0)).convert('RGB')
 else:im=base.convert('RGB',sat(s))
 im=im.point(lut3)
 im=ImageChops.multiply(im,vignette(v,lo).convert('RGB'))
 if id in ('A','C','D'):
  sm=im.resize((480,270),Image.Resampling.BILINEAR)
  halo=sm.point([max(0,round((p-138)*(.195 if id=='C' else .106))) for p in range(256)]*3)
  halo=halo.filter(ImageFilter.GaussianBlur(4.4)).resize(wh,Image.Resampling.BILINEAR)
  im=ImageChops.screen(im,halo)
 return im
def wash(img,col,opacity):
 if opacity<=0:return img
 return Image.blend(img,Image.new('RGB',img.size,col),min(opacity,1))
def finish(id,i,frame):
 return grainy(frame,dict(A=2.25,B=3.6,C=4.95,D=1.68,E=2.76)[id],i)
