from common import *
from assembly import N,name as assets,imageAt as draw
from routeData import plans
import subprocess,time
credit="Based on Toronto by Houssam Haidar • https://github.com/hhaidar/toronto-simulator"
source="T.Ode — Abdominal feat. Notes to Self"
def export(id):
 start=time.time()
 name=assets[id]
 title=id+' · '+plans[id]['label']
 path=Path('masters')/(name+'.mp4')
 path.parent.mkdir(exist_ok=True)
 cmd=['ffmpeg','-nostdin','-loglevel','error','-y',
  '-filter_threads','2','-f','rawvideo','-pix_fmt','rgb24','-video_size','1920x1080','-framerate','30','-i','pipe:0',
  '-i','music/route.wav','-map','0:v:0','-map','1:a:0','-t','30.400',
  '-vf','scale=out_color_matrix=bt709:in_range=full:out_range=limited:flags=lanczos+accurate_rnd+full_chroma_int,format=yuv420p,setsar=1',
  '-c:v','libx264','-preset','slow','-threads','3','-x264-params','lookahead_threads=1:rc-lookahead=36','-crf','16.2','-g','60','-profile:v','high','-level:v','4.1','-maxrate','34M','-bufsize','42M','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-color_range','tv',
  '-video_track_timescale','30000','-c:a','aac','-b:a','256k','-ar','48000','-ac','2',
  '-metadata','title=Kensington Market | '+title,
  '-metadata','album=Kensington Market • Camera routes',
  '-metadata','artist=Interim Labs',
  '-metadata','comment='+credit+' | Music • '+source,
  '-metadata','description=Kensington Market, Toronto. '+credit+'. Music • '+source,
  '-metadata:s:a:0','handler_name='+source,
  '-movflags','+faststart',str(path)]
 proc=subprocess.Popen(cmd,stdin=subprocess.PIPE)
 try:
  for i in range(N):
   frame=draw(id,i)
   assert frame.mode=='RGB' and frame.size==(1920,1080),[id,i,frame.mode,frame.size]
   proc.stdin.write(frame.tobytes())
   if (i+1)%60==0:print(id,i+1,round(time.time()-start,2),flush=True)
 finally:
  proc.stdin.close();result=proc.wait()
 if result: raise RuntimeError(result)
 print(id,'done',path,path.stat().st_size,'bytes',round(time.time()-start,2),'s',flush=True)
if __name__=='__main__':
 for id in sys.argv[1:]:
  export(id)
