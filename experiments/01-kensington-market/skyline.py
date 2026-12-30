from common import *
@lru_cache(1)
def word():
 return txt("KENSINGTON",font('Anton',392),-5)
@lru_cache(1)
def keys():return json.loads(Path('rise/manifest-rise.json').read_text())['shots'][0]['eyes']
def label(i):
 x,y,z,yaw,p,fov=keys()[4*i+1]['eye']
 scale=tan(radians(25.32)/2)/tan(radians(fov)/2)
 xf=1920/2+540/tan(radians(fov)/2)*tan(yaw-atan2(x+609.85,z-329.35)-.127)
 apex=1-smooth(i,64,106)+smooth(i,188,229)
 w=1575*scale;h=423*scale
 horizon=540+540/tan(radians(fov)/2)*tan(p)
 y0=horizon-scale*741+apex*544
 return fit(word(),w=w,h=h),xf-w/2,y0
def matte(i,rgb):
 path=Path(f'sky/E-{i:03}.png')
 if path.exists():
  mk=Image.open(path).convert('L')
  return mk.filter(ImageFilter.GaussianBlur(.49))
 if not os.environ.get("TEMP_SKY"):raise RuntimeError(path)
 # A rough guide to placement only while the depth pass is pending
 pix=np.asarray(rgb.crop((0,0,1920,768)),np.int16)
 r,g,b=pix.transpose(2,0,1)
 return lut(255*np.minimum(np.minimum(np.clip((b-r-11)/17,0,1),np.clip((g-r-3)/9,0,1)),np.clip((b-157)/13,0,1)))
def skyline(i):
 base=rush("E",i)
 im=develop('E',i,base)
 if 64<=i<=229:
  l,x,y0=label(i)
  sky=matte(i,base)
  patch=Image.new('L',(1920,768))
  patch.paste(l,(round(x),round(y0)))
  visible=ImageChops.multiply(patch,sky)
  put(im,visible,0,0,'#f0321f',span(i,64,74,217,229)*.969,False)
 return finish('E',i,im)
