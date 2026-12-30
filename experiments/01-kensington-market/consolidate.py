from common import *
from paths import takes
import hashlib
def verify_out():
 for id,name in outNames.items():
  path=OUT/(name+'.mp4')
  proof=json.loads((HERE/'proof'/(id+'.json')).read_text())
  assert path.is_file() and hashlib.sha256(path.read_bytes()).hexdigest()==proof['sha256']
def compact():
 dest=HERE/'plates'
 dest.mkdir(exist_ok=True)
 for id,(n,*_) in takes.items():
  for i in range(n):
   p=dest/f'{id}-{i:03d}.jpg'
   if p.exists():continue
   im=rush(id,i)
   assert im.size==wh
   im.save(p,quality=95,subsampling=0)
   with Image.open(p) as check:
    check.load()
    assert check.size==wh
  print('clean plate',id,n,flush=True)

if __name__ == '__main__':
 verify_out()
 compact()
