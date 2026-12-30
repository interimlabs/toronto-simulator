import numpy as np
from pathlib import Path
import wave
from scipy import signal
sr=48000
src=np.memmap("source.f32",mode='r',dtype=np.float32).reshape(-1,2)
N=sr*30
beat=.62017
def piece(t):
 n=round(t*sr);return np.array(src[n:n+N])
def ramp(a,b):
 return (.5-.5*np.cos(np.pi*np.clip((np.arange(N)-a*sr)/((b-a)*sr),0,1)))[:,None].astype('f')
def blend(a,b,x,y):
 r=ramp(x,y);return a*(1-r)+b*r
def intro(t,off,start,end):
 return blend(piece(t-off*beat),piece(t),start-t,end-t)
def tail(x,t,at,width,amt):
 # keep the phrase decay over the end of the cut
 pre=(x*(1-ramp(at-t-width,at-t))).copy()
 echo=signal.butter(2,[280,7800],btype='bandpass',fs=sr,output='sos')
 source=signal.sosfilt(echo,pre,axis=0).astype('f')
 echo=np.zeros_like(pre)
 for n in range(1,5):
  shift=round(sr*beat*.5*n)
  echo[shift:]+=(amt*.49**(n-1))*source[:-shift,::(-1)**n]
 return pre+echo*ramp(at-t-.18,at-t+.05)
def lay(name,x,fi=.055,fo=.16):
 x=x*ramp(0,fi)*(1-ramp(30-fo,30))
 # keep level across the alternatives, allow lossy encode headroom
 x=x*.716
 for c in range(2):
  true_peak=np.abs(signal.resample_poly(x[:,c],4,1)).max()
  if true_peak>.861:x=x*.861/true_peak
 y=(x*32767).round().astype('<i2')
 print(name,'peak',round(float(np.abs(x).max()),3),'average',round(10*np.log10(np.mean(x*x)),2))
 with wave.open('music/'+name+'.wav','wb') as w:
  w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes(y.tobytes())
t=14.644
d=24*beat

N=int(sr*30.4)
def write(track,x):
 x=x*ramp(0,.08)*(1-ramp(30.25,30.40))
 x=x*.716
 print(track,'max peak',abs(x).max(),abs(signal.resample_poly(x,4,1,axis=0)).max())
 with wave.open('music/'+track+'.wav','wb') as w:
  w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes((x*32767).round().astype('<i2').tobytes())

d=24*beat
for key,x1,x2 in [('bar',41.984,42.055),('blend',42.006,42.105),('relax',42.036,42.124)]:
 x=blend(piece(t),piece(t+d),x1-t,x2-t)
 write(key,tail(x,t+d,59.638,.052,.455))

Path('music/route.wav').write_bytes(Path('music/blend.wav').read_bytes())
