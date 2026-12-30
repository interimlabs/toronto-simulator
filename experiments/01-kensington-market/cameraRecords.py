"""Export lens centres for repeatable before/after shoots in the same build. No graphics or audio in the CSV."""
from pathlib import Path
from math import *
import io,csv,json,hashlib,base64
from collections import Counter
def manifest():
 shots={}
 for path in [Path('rise/manifest-rise.json'),*sorted(Path('routes').glob('manifest-ride*.json'))]:
  for s in json.loads(path.read_text())['shots']:
   sid=s['id']
   if sid=='AX':continue
   if sid=='E':
    frames={}
    for j in range(153):
     group=s['eyes'][j*4:(j+1)*4]
     middle=[(a+b)*.5 for a,b in zip(group[1]['eye'],group[2]['eye'])]
     frames[j]=(middle,4)
   else:
    frames={e['f']:(e['eye'],len(e['samples'])) for e in s['eyes']}
   shots[sid]=s,frames
 return shots
def cameraCSV(verifyFiles=True):
 from assembly import track,box,N,strips,centers,wtime,unit
 from routeData import plans
 import numpy as np
 data=manifest()
 buf=io.StringIO(newline='')
 writer=csv.writer(buf,lineterminator='\r\n')
 writer.writerow(['route','frame_0_based','time_s','shot','layer','eye_x_m','eye_y_m','eye_z_m','simulator_yaw_rad','pitch_rad','vertical_fov_deg','summer_hour_local','weather','samples_per_frame','source_top_px','output_left_px','output_top_px','output_width_px','output_height_px'])
 counts=Counter()
 def record(r,i,name,layer,id,f,crop=0,left=0,y=0,width=1920,height=1080):
  s,frames=data[id]
  eye,k=frames[f]
  if verifyFiles and id!='E':
   assert Path(f'routes/{id}-{f:04}.jpg').is_file()
  if layer=='base':
   x,z,bearing,h=plans[r]['eyes'][i]
   assert abs(eye[0]-x)<.012 and abs(eye[1]-h)<.012 and abs(eye[2]-z)<.012
   assert abs((degrees(-eye[3])-bearing+180)%360-180)<.015
  writer.writerow([r,i,f'{i/30:.6f}',name,layer]+[round(a,8)for a in eye]+[s['hour'],s.get('sky','fair'),k,crop,left,y,width,height])
  counts[(r,i)]+=1
 for r in 'AB':
  for i in range(N):
   id,f=track(r,i)
   if id:
    if id=='AX':id='AN'
    scene={'E':'Kensington lift','AV':'Augusta south','AN':'Exile to Baldwin','BX':'Augusta to Exile','BV':'Augusta to Dundas'}[id]
    record(r,i,scene,'base',id,f)
   for j,(sub,a,b) in enumerate(strips[r]):
    lo,hi=box(i,a,b,j)
    if hi<=lo:continue
    crop=round(np.interp(unit(i,a,b+wtime),[0,.5,1],centers[sub]))-180
    record(r,i,plans[r]['signs'][j],['top','middle','bottom'][j],sub,i,crop,lo,j*360,hi-lo,360)
   assert counts[(r,i)]>=1
   if not id:assert counts[(r,i)]==3
 body=buf.getvalue().encode('utf8')
 print('camera records',sum(counts.values()),'rows for',len(counts),'route frames,',len(body),'bytes')
 return body
def csvURL():
 return 'data:text/csv;charset=utf-8;base64,'+base64.b64encode(cameraCSV()).decode()
if __name__=='__main__':
 Path('Kensington-Camera-Paths.csv').write_bytes(cameraCSV(False))
