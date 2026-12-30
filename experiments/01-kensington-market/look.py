from common import *
from skyline import matte,keys
from roll import name,reels,strips,wtime
# 24 beats removed at the verse, followed by a short vocal decay.
N=912
lag=N-900
# Sunny, restrained warmth and a gently raised toe in the shaded windows.
grades['R']=(1.095,rgbCurves([13,43,92,145,194,237,255],[17,46,91,140,186,230,252],[23,49,92,135,179,221,246]),.155,.039)
# Cooler blues in the sky over the skyline.
skylut=rgbCurves([5,25,57,87,133,191,237],[22,44,78,110,159,206,241],[45,69,113,154,191,227,247])
def grade(i,base):
 im=develop('R',i,base)
 # small highlight halation, kept off the blacks
 down=im.resize((384,216),Image.Resampling.BILINEAR)
 halo=down.point([max(0,round((p-159)*.109)) for p in range(256)]*3)
 halo=halo.filter(ImageFilter.GaussianBlur(3.83)).resize(wh,Image.Resampling.BILINEAR)
 return ImageChops.screen(im,halo)
@lru_cache(1)
def typeface():
 # Render twice, then project the lettering with a subpixel crop for slow drift.
 m=txt("KENSINGTON",font('Anton',784),-10)
 return ImageOps.expand(m,16)
def label(i):
 x,y,z,yaw,p,fov=[(a+b)*.5 for a,b in zip(keys()[4*i+1]['eye'],keys()[4*i+2]['eye'])]
 scale=tan(radians(25.32)/2)/tan(radians(fov)/2)
 towerX=960+540/tan(radians(fov)/2)*tan(yaw-atan2(x+609.85,z-329.35))-7.6
 k=1-smooth(i,55,94)
 w=1456*scale;h=447*scale
 horizon=540+540/tan(radians(fov)/2)*tan(p)
 y0=horizon-scale*715+k*603
 x0=towerX-.7355*w
 m=typeface()
 left=floor(x0)-2;upper=floor(y0)-2;right=ceil(x0+w)+2;lower=ceil(y0+h)+2
 sx=(m.width-32)/w;sy=(m.height-32)/h
 bounds=(16+(left-x0)*sx,16+(upper-y0)*sy,16+(right-x0)*sx,16+(lower-y0)*sy)
 return m.resize((right-left,lower-upper),Image.Resampling.LANCZOS,box=bounds),left,upper
def titles(i):
 base=rush('E',i)
 im=grade(i,base)
 if i>=56:
  sky=matte(i,base)
  top=im.crop((0,0,W,768))
  tint=base.crop((0,0,W,768)).point(skylut)
  tint=ImageChops.multiply(tint,vignette(.179,.0).crop((0,0,W,768)).convert('RGB'))
  strength=smooth(i,56,97)*.716
  top=Image.composite(Image.blend(top,tint,strength),top,sky)
  l,x,y0=label(i)
  patch=Image.new('L',(1920,768))
  patch.paste(l,(round(x),round(y0)))
  u=unit(i,55,94)
  if 0<u<1:patch=patch.filter(ImageFilter.BoxBlur((0,6*u*(1-u)*603/39*.207)))
  visible=ImageChops.multiply(patch,sky)
  put(top,visible,0,0,'#fffefa',smooth(i,56,65),False)
  im.paste(top,(0,0))
 return grainy(im,1.865,i)
def shot(id,i):
 return Image.open(HERE/'routes'/f'{id}-{i:04}.jpg').convert('RGB')
if __name__=='__main__':
 dest=Path('qualities');dest.mkdir(exist_ok=True)
 for a in sys.argv[1:]:
  id=a.split('.')[0];i=int(a.split('.')[1])
  im=titles(i) if id=='title' else grade(i,shot(id,i))
  im.save(dest/f'{id}{i:04}.jpg',quality=96,subsampling=0)
