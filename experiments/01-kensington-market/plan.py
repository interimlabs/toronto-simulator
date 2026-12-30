"""Prepare the camera queues without opening Chrome or requiring a soundtrack."""
from pathlib import Path
import json
from cam import queue
from paths import group
from roll import roll, putcart
from north import queue_north
from shutterB import slight

def prepare():
    if Path('rise/manifest-rise.json').exists() or any(Path('routes').glob('manifest-ride*.json')):
        raise SystemExit('A plan or shoot already exists. Use a fresh experiment directory for another take.')
    for directory in ('q1920', 'roll1920'):
        for p in Path(directory).glob('*'):
            if p.name.endswith(('.run', '.json')) or p.name == 'stop':
                raise SystemExit(f'Existing capture queue at {p}. Finish it before replanning.')
    for folder, ids, n in [('oriel', ['A'], 3), ('primrose', ['D'], 4), ('rise', ['E'], 4),
                           ('weekend', ['C1', 'C2'], 3), ('yellow', [f'B{i}' for i in range(1,10)], 4)]:
        shots = group(ids, k=n)
        if folder == 'yellow':
            # Common.rush reads the separately framed sign take from plaque/.
            shots = [shot for shot in shots if shot['id'] != 'B4']
        queue(folder, shots, w=1920, warm=75)
    queue('plaque', [json.loads(Path('plaque.json').read_text())], w=1920, warm=72)
    # Each queue runs in filename order and closes its single browser on the last job.
    last = Path('q1920/yellow.json')
    job = json.loads(last.read_text())
    job['close'] = True
    last.write_text(json.dumps(job))
    putcart('rideA', [roll(k) for k in ('AV', 'Trompo', 'Patty', 'Cheese')])
    queue_north()
    putcart('rideB', [slight(k) for k in ('BX', 'BV')] + [roll(k) for k in ('Film','Exile','Meat')], close=True)

    # Keep planning independent of WebGPU, raw frames and the soundtrack.
    for job_path in [Path('q1920/rise.json'),*Path('roll1920').glob('ride*.json')]:
        job = json.loads(job_path.read_text())
        manifest = Path(job['out']) / ('manifest-' + job_path.name)
        manifest.parent.mkdir(exist_ok=True)
        manifest.write_text(json.dumps(job))

if __name__ == '__main__':
    prepare()
