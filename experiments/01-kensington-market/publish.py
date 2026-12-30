from common import *
import shutil,hashlib
for id in sys.argv[1:]:
 p=Path('masters')/(outNames[id]+'.mp4')
 dest=OUT/p.name
 record=json.loads(Path('proof/'+id+'.json').read_text())
 same=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()==record['sha256']
 assert same(p)
 shutil.copyfile(p,dest)
 assert same(dest)
 print(dest)
