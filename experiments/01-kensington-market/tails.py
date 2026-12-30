"""Edit the supplied recording locally, with space for phrase endings."""
import numpy as np, wave,sys,subprocess
from pathlib import Path
from scipy import signal
sr=48000
N=60*sr
base=14.644
def audio(start,n=N):
    return np.array(source[round(start*sr):round(start*sr)+n])
def ramp(n):
    return (.5-.5*np.cos(np.pi*np.linspace(0,1,n))).astype('f')[:,None]
def frames(t):return round(t*sr)
def splice(x,t,start):
    a=frames(t);n=frames(.083)
    y=audio(start,N-a)
    y[:n]=x[a:a+n]*(1-ramp(n))+y[:n]*ramp(n)
    x[a:]=y
def finish(x,t,delay):
    i=frames(t);n=frames(.075)
    x[i-n:i]*=1-ramp(n);x[i:]=0
    filtered=signal.sosfilt(signal.butter(2,[280,6000],fs=sr,btype='bandpass',output='sos'),x[i-sr:i],axis=0)
    for k in range(1,7):
        at=i-sr+frames(k*delay)
        if at>=len(x):break
        x[at:at+sr]+=(filtered[:,::(-1)**k]*ramp(sr)**2)[:len(x)-at]*(.38*.56**(k-1))
def save(x,key):
    x[:3840]*=ramp(3840)
    x[-12000:]*=1-ramp(12000)
    x*=.716
    assert np.max(abs(x))<1
    with wave.open('live/'+key+'.wav','wb') as w:
        w.setparams((2,2,sr,0,'NONE','NONE'))
        w.writeframes(np.rint(x*32767).astype('<i2').tobytes())
source=np.frombuffer(subprocess.check_output(['ffmpeg','-loglevel','error','-i',sys.argv[1],'-ar',str(sr),'-ac','2','-f','f32le','-']),np.float32).reshape(-1,2)
x=audio(base,N+frames(.7))
finish(x,74.336-base,.31)
# Give the last line a little more air by easing the tempo up after the first verse.
a=frames(45.35)
end=np.frombuffer(subprocess.check_output(['ffmpeg','-loglevel','error','-f','f32le','-ar','48000','-ac','2','-i','-','-af','atempo=1.053','-f','f32le','-'],input=x[a:].tobytes()),np.float32).reshape(-1,2)
x[a:a+len(end)]=end;x[a+len(end):]=0
save(x[:N],'cafe')
x=audio(base)
splice(x,53.96,102.055)
finish(x,53.96+106.961-102.055,.465)
save(x,'tower')
x=audio(base)
splice(x,53.96,233.56)
save(x,'scratch')
