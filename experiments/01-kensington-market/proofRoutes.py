from common import *
from roll import name as outNames
from scipy.ndimage import median_filter
import subprocess,hashlib
def ff(args):return subprocess.check_output(['ffmpeg','-v','error','-nostdin','-threads','3','-filter_threads','2',*args])
def check(f,id):
 data=json.loads(subprocess.check_output(['ffprobe','-count_frames','-v','error','-show_streams','-show_format','-of','json',str(f)]))
 video,audio=data['streams']
 assert len(data['streams'])==2 and video['pix_fmt']=='yuv420p' and video['color_space']=='bt709' and audio['sample_rate']=='48000' and video['time_base']=='1/30000'
 assert 'Houssam Haidar' in data['format']['tags']['comment'] and 'Notes to Self' in data['format']['tags']['comment']
 with f.open('rb') as fp:header=fp.read(131072)
 assert header.index(b'moov')<header.index(b'mdat')
 print(f.name,video['width'],video['height'],video['avg_frame_rate'],video['nb_read_frames'],video['duration'],video['pix_fmt'],audio['codec_name'],audio['sample_rate'],audio['duration'],round(f.stat().st_size/1048576,2),'MiB',flush=True)
 assert int(video['nb_read_frames'])==912 and video['width']==1920 and video['height']==1080 and video['avg_frame_rate']=='30/1' and abs(float(video['duration'])-30.4)<1e-5 and abs(float(audio['duration'])-30.4)<.001 and audio['channels']==2 and video['codec_name']=='h264' and audio['codec_name']=='aac'
 stamps=np.fromstring(subprocess.check_output(['ffprobe','-v','error','-select_streams','v:0','-show_entries','packet=pts','-of','csv=p=0',str(f)]),sep=' ')
 assert len(stamps)==912 and np.all(np.diff(np.sort(stamps))==1000)
 pic=np.frombuffer(ff(['-i',str(f),'-an','-vf','scale=320:180:flags=area,format=gray','-f','rawvideo','-']),dtype='uint8').reshape(-1,180,320)
 levels=pic.mean((1,2));d=np.array([np.abs(pic[i+1].astype('i2')-pic[i]).mean() for i in range(len(pic)-1)])
 outliers=np.where((d/(.001+median_filter(d,9))>1.55)|(d<.10))[0]+1
 print('Mean pixel changes','%.2f to %.2f'%(d.min(),d.max()),'luma','%.2f to %.2f'%(levels.min(),levels.max()),'discontinuities',[(int(x),round(float(d[x-1]),2)) for x in outliers[:24]],flush=True)
 assert len(pic)==912 and levels.min()>20 and levels.max()<244 and d.min()>.01
 s=np.frombuffer(ff(['-i',str(f),'-map','0:a:0','-ar','48000','-ac','2','-f','f32le','-']),np.float32).reshape(-1,2)[:1459200]
 ref=np.frombuffer(ff(['-i','music/route.wav','-ar','48000','-ac','2','-f','f32le','-']),np.float32).reshape(-1,2)
 assert s.shape==ref.shape
 corr=np.corrcoef(s.ravel(),ref.ravel())[0,1]
 print('stereo alignment %.5f'%corr,'peak %+.1f dBFS'%(20*np.log10(abs(s).max())), 'audio rms %+.1f dBFS'%(10*np.log10((s*s).mean())),flush=True)
 assert corr>.977 and abs(s).max()<1
 dest=Path('proof2');dest.mkdir(exist_ok=True)
 np.savez(dest/(id+'.npz'),d=d,levels=levels)
 (dest/(id+'.json')).write_text(json.dumps(dict(data=data,minMotion=float(d.min()),maxMotion=float(d.max()),audioMatch=float(corr),sha256=hashlib.sha256(f.read_bytes()).hexdigest()),indent=2))
if __name__=='__main__':
 for i in sys.argv[1:]:check(Path('masters')/(outNames[i]+'.mp4'),i)
