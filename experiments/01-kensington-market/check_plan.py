"""Verify the approved pair of camera paths offline, without any media."""
import hashlib
from pathlib import Path
from cameraRecords import cameraCSV
from routeData import directory, plans

expected = '059c7c585d28f094f3792241e47a5cc0a3a97570627b83415b34b55ee8779dcc'
if __name__ == '__main__':
    if not Path('roll1920').exists():
        raise SystemExit('Run python plan.py first.')
    payload = cameraCSV(False)
    assert len(plans) == 2 and len(directory) == 20
    assert all(len(p['scenes']) == 12 and len(p['eyes']) == 912 for p in plans.values())
    assert hashlib.sha256(payload).hexdigest() == expected, 'Camera export differs from the filmed paths'
    print('Both routes match the original camera export.')
