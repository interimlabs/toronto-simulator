from pathlib import Path
from routePackage import photo,info,plans,directory,OUT
from PIL import Image,ImageDraw
from common import font,fit
import csv,base64,io,json,re,hashlib
from urllib.parse import urlsplit,unquote
from collections import defaultdict
def indexSheet(r):
 w=328;h=round(w*9/16);cut=27
 contact=Image.new('RGB',(4*w,(h+cut)*5),'#f8f6ef')
 draw=ImageDraw.Draw(contact)
 for j,(name,k,a,b) in enumerate(directory):
  i=a if r=='A' else b
  x=w*(j%4);y=(h+cut)*(j//4)
  if i:
   t=abs(i)
   p=Image.open(photo(r,t))
   contact.paste(fit(p,w,h),(x,y))
  else:draw.rectangle((x,y,x+w-1,y+h-1),fill='#dbdbd0')
  s=f'{name}   {i or "—"}'
  draw.text((x+6,y+h+6),s,font=font('Archivo',14,weight=550),fill='#14251f')
 contact.save('proof2/dir'+r+'.jpg',quality=94)
def verify():
 comp=(OUT/'Kensington-Routes.html').read_text()
 for page in [comp,(OUT/'Kensington-Films.html').read_text()]:
  for u in re.findall(' href="([^"]+)"',page):
   if u.startswith(('#','about:','http','data:')):continue
   assert (OUT/unquote(urlsplit(u).path)).is_file(),u
  assert '@@' not in page
 for r,d in plans.items():
  film=OUT/d['src']
  with film.open('rb') as f:assert hashlib.file_digest(f,'sha256').hexdigest()==info(r)['sha256']
 raw=base64.b64decode(comp.split('data:text/csv;charset=utf-8;base64,')[1].split('"')[0],validate=True)
 data=csv.DictReader(io.StringIO(raw.decode()))
 counts=defaultdict(list)
 total=0
 for row in data:
  i=int(row['frame_0_based'])
  assert abs(float(row['time_s'])*30-i)<.00002
  counts[row['route'],i].append(row)
  assert 0<float(row['vertical_fov_deg'])<90
  assert float(row['eye_y_m'])>0
  total+=1
 assert set(counts)=={(a,b) for a in 'AB' for b in range(912)}
 for pts in counts.values():
  assert len(pts)==len(set(p['layer'] for p in pts))
  assert any(p['layer']=='base' for p in pts) or sum(int(p['output_width_px'])*int(p['output_height_px']) for p in pts)==1920*1080
 print('Verified',total,'camera records and',len(counts),'frames and MP4 hashes.')
if __name__=='__main__':
 import sys
 for r in sys.argv[1:]:indexSheet(r)
 if len(sys.argv)==1:verify()
