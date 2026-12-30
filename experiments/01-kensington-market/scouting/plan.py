from pathlib import Path
import json
s=Path('Kensington-Loop.html').read_text()
names=["Garden Car","Trinity Common","Wanda's Pie in the Sky","El Trompo","Model Citizen","Public Butter","Bungalow","The Burgernator","Bunner's Bakeshop","Augusta Fruit Market","Film Café","Daniel Safety Workwear","Jumbo Empanadas","Segovia Foods","Perolas Supermarket","Pancho's Bakery","The Embassy","King's Café","Carlos House of Spice","Grey Gardens","Fu-Kien Society of Ontario","Handlebar","Tom's Place","Cheese Magic","Sanagan's Meat Locker","Blackbird Baking Co","Tutti Frutti","Exile","Kensington Market Collective","Kensington Fruit Market","Rasta Pasta","Lola","The Pearl Harbor Gift Shop","Crows Nest","El Rey"]
names[14]="Perola’s Supermarket"
names[33]="Crow’s Nest"
names[25]="Blackbird Baking Co."
groups=[
('Baldwin east','00–13',[22,23,24,25],'Start looking southwest. Sweep through southeast for the tower reveal on the greeting at 6 seconds. Track east and frame Blackbird beyond the butcher only if visible before turning.'),
('Kensington south','13–22',[26,27,28,30,29],'Follow the vintage row, hold on Exile, then turn once toward the produce stands at St Andrew.'),
('Lower Kensington','22–29',[31,32,33,34],'Stay with the shop windows. Let the two businesses at the foot of Kensington lead the turn.'),
('Dundas west','29–33',[],'Keep the intersection visible on both turns. Use only sign details seen along the route.'),
('Lower Augusta','33–40',[21,20,19,18,17,16],'Use a wide view for Handlebar and the society frontage. Slow at Grey Gardens and drift across to the spice shop and café.'),
('Baldwin to Nassau','40–47',[15,11,12,13,14,10],'Group the food counters. Hold on Film Café. Keep travelling north through Nassau.'),
('Upper Augusta','47–54',[8,7,6,5,3,4,0,2,1],'Hold on El Trompo. Let the Garden Car anchor the reverse view. Begin the backward climb here. Wanda’s and Trinity Common depend on an Augusta extension.'),
('Skyline and credit','54–60',[],'Hold the elevated southeast view. Music out by 54 seconds. Quiet city sound, five seconds of credit and one second to black.')]
assert sorted(sum([g[2] for g in groups],[]))==[n for n in range(35) if n!=9]
spots=[(230,238),(275,310),(276,446),(204,541),(158,399),(109,230),(108,143),(160,65)]
hold={3,10,27,24,29,0}
gap={1,2,4,9,14,15,30}
s=s[:s.index('<section>')].replace('12 possible stops','35 places').replace('The Dundas loop</h1>','The Dundas loop</h1>').replace('One lap, then north past the starting corner. No repeated blocks. No rooftop shortcut.','34 on-route candidates · 6 longer looks · 1 continuous flight. Times are targets for layout review.').replace('</style>','main>div{position:sticky;top:12px}h3{margin:0}section p{font-size:14px}article{margin-bottom:14px;padding:12px;border-radius:10px;background:white}summary{cursor:pointer;font-size:15px;font-weight:650}em{color:#a43a1d;font-style:normal;font-weight:bold}article p{margin:6px 0}article:target{outline:3px solid #e1a61f}@media(max-width:740px){main>div{position:static}}</style>')
pins=''
body='<section><h2>Flight plan</h2><p>Tap a map pin to jump to a leg. <em>Bold</em> means linger. † means placement or signage needs checking.</p>'
for i,(title,time,ids,notes) in enumerate(groups,1):
 x,y=spots[i-1]
 pins+=f'<a href="#leg{i}"><circle cx="{x}" cy="{y}" r="13" fill="#ffda68"/><text x="{x}" y="{y+4}" text-anchor="middle" font-size="12" font-weight="700" fill="#123e36">{i}</text></a>'
 body+=f'<article id="leg{i}"><h3>{i} · {title} &nbsp; <b>{time}s</b></h3><p>{notes}</p>'
 if ids:
  body+='<details open><summary>'+str(len(ids))+' places</summary><p>'+' · '.join(('<em>'+names[j]+'</em>' if j in hold else names[j])+('†' if j in gap else '') for j in ids)+'</p></details>'
 body+='</article>'
s=s.replace('<g id="pins"></g>',pins).replace('Rise facing downtown ↘','Rise facing downtown ↘').replace('x="162" y="86"','x="178" y="96"')
Path('Kensington-Flight.html').write_text(s+body+'''<p><strong>Coverage check</strong> · 26 names match the shop data. The Garden Car and Collective sign are separate visual features. Six need verification or work. The current road stops before Wanda’s and Trinity Common. Names alone do not establish legibility. At nearly 910 m in 48 seconds, use passing groups and inserts. A longer runtime would allow more legible signs.</p>
<p><strong>Sources</strong> · <a href="https://www.destinationtoronto.com/leisure-blog/post/guide-to-kensington-market">Visitor guide</a> · <a href="https://www.destinationtoronto.com/leisure-blog/post/iconic-kensington-market-food">Food guide</a> · <a href="https://www.perolassupermarket.com/">Perola’s</a> · <a href="https://guide.michelin.com/en/ontario/toronto/restaurant/grey-gardens">Grey Gardens</a></p></section></main></html>'''.replace('here-are-five','here-are-5'))
