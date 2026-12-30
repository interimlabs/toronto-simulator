import json
from pathlib import Path
rows=json.loads(Path('locations.json').read_text())
result=[]
for n,s,c,m,num in rows:
 if n in ('Seven Lives Tacos y Mariscos','Nassau & Bellevue gardens','Former St Stephen’s Community House'):continue
 if n in ['Augusta Coffee Bar','I Love Churros','Okay Maguey','Love, Calista'] and s=='Baldwin':continue
 if n=='Bike House' and s=='Dundas':continue
 if n=='Anshei Minsk Synagogue':s='St Andrew';num='10'
 if n in ['La Cevichería','Momo Kensington Market','Tibetan Village','Okay Maguey','Yekun']:c='Restaurants'
 if n=='Little Pebbles' and s=='Augusta':n='Little Pebbles Bagels and Cafe'
 if n=='Moonbean':n='Moonbean Coffee Company'
 if n=='1931/2':num='193½'
 if num=='1931/2':num='193½'
 if n=='Film Café':num='230'
 if n=='Kensington Jerk & Pasta':s='Check street'
 if n=='Tutti Frutti' and s=='Augusta':continue
 result.append([n,s,c,m,num])
order=list(dict.fromkeys(a[1] for a in result))
result.sort(key=lambda r:(r[1]=='Check street',order.index(r[1]),r[2]!='Landmarks'))
print(len(result),len(set((r[0],r[1]) for r in result)))
Path('Kensington-Checklist.html').write_text(Path('template.html').read_text().replace('DATAHERE',json.dumps(result,ensure_ascii=False).replace('</','<\\/')))
