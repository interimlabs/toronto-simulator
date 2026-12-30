from pathlib import Path
import json
original=Path('routes/manifest-rideB.json')
task=json.loads(original.read_text())
assert [s['id']for s in task['shots']]==['BX','BV','Film','Exile','Meat']
task['shots']=task['shots'][1:]
task['close']=True
def ready(i):
 f=Path(f'routes/BX-{i:04}.jpg')
 return f.is_file() and f.stat().st_size>110000
assert all(ready(i)for i in range(153,679))
assert not Path("roll1920/rideB.json.run").exists() and not Path('roll1920/stop').exists()
target=Path('roll1920/tailB.json')
target.write_text(json.dumps(task))
print('Saved continuous first shot. Queued',len(task['shots']),'remaining shots',sum(len(s['eyes'])for s in task['shots']),'frames in the same order.')
