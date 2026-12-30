import numpy as np
from scipy import signal,ndimage
sr=22050
x=np.fromfile('track.f32','f')
hop=110
step=hop/sr
spec=[]
for start in range(0,len(x)-1024,hop*1024):
 p=np.lib.stride_tricks.sliding_window_view(x[start:start+hop*1024+1023],1024)[::hop]
 spec.append(np.abs(np.fft.rfft(p*np.hanning(1024),axis=1)).astype('f'))
spec=np.vstack(spec)
t=(np.arange(len(spec))*hop+512)/sr
f=np.fft.rfftfreq(1024,1/sr)
def flux(amp):
 p=ndimage.maximum_filter1d(np.log(1+amp*1.5),3,axis=1)
 d=np.maximum(p[3:]-p[:-3],0).mean(1)
 return np.r_[0,0,0,d]
onset=flux(spec[:,3:450])
lo=flux(spec[:,1:7])
hi=flux(spec[:,100:410])
o=onset/(.18+ndimage.gaussian_filter1d(onset,130))+hi/(.25+ndimage.gaussian_filter1d(hi,130))*.35+lo/(.32+ndimage.gaussian_filter1d(lo,100))*.35
def tempo(start,end):
 a=o[(t>start)&(t<end)]
 a=a-np.mean(a)
 ac=signal.correlate(a,a,mode='full')[len(a)-1:]
 stack=np.linspace(.39,.90,5101)
 val=sum(np.interp(stack*b/step,np.arange(len(ac)),ac/ac[0]) for b in [1,2,4,8,12,16,24])
 beat=stack[np.argmax(val)]
 print('%s-%s'%(start,end), 'beat',beat, 'bpm',round(60/beat,3))
 def grid(phase):
  ts=np.arange(phase+start,end,beat)
  return np.interp(ts,t,ndimage.gaussian_filter1d(o,2.1)).mean()
 phases=np.arange(0,beat,.001)
 start=start+phases[np.argmax([grid(p) for p in phases])]
 print('first bar',np.round(start+np.arange(8)*beat,3))
 return beat,start
beat,start=tempo(14,239)
np.savez('hits.npz',t=t,o=o,lo=lo,hi=hi,beat=beat,start=start)
for a,b in [(13.5,26),(30,62),(62,78),(100,119),(187,208),(228,244)]:
 ix=signal.find_peaks(o,distance=26,prominence=.48)[0]
 ix=ix[(t[ix]>a)&(t[ix]<b)]
 print('peaks',a,','.join(f'{t[j]:.3f}'+('*' if o[j]>1.52 else '') for j in ix))
