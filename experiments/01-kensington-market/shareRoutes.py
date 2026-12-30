from common import *
from roll import name as outNames
import shutil,hashlib
for id in sys.argv[1:]:
 p=Path('masters')/(outNames[id]+'.mp4')
 dest=OUT/p.name
 record=json.loads(Path('proof2/'+id+'.json').read_text())
 same=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()==record['sha256']
 assert same(p)
 staging=OUT/("."+dest.name+".tmp")
 shutil.copyfile(p,staging)
 assert same(staging)
 staging.replace(dest)
 assert same(dest)
 print(dest)
