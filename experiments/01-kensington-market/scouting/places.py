import csv,json,re,unicodedata
from pathlib import Path
def clean(s):return re.sub('[^a-z0-9]','',unicodedata.normalize('NFD',s.lower()))
d={}
def add(n,s,c,m,num='',p=0):
 k=clean(n)+s
 if k in d:
  if num:d[k][4]=num
  if m=='Survey':d[k][3]=m
  return
 d[k]=[n,s,c,m,num,p]
names={'augusta ave':'Augusta','kensington ave':'Kensington','baldwin st':'Baldwin','½ baldwin st':'Baldwin','st andrew st':'St Andrew','nassau st':'Nassau','bellevue ave':'Bellevue','denison sq':'Denison Square','wales ave':'Wales','dundas st w':'Dundas','spadina ave':'Spadina','bathurst st':'Bathurst'}
food='Restaurants';bar='Cafés & bars';shop='Shops & services';market='Food shops';land='Landmarks';vintage='Fashion';art='Arts & culture'
aliases={'Eative Film Cafe':'Film Café','Burger Nator':'The Burgernator','The Burgernator/Kensington Market':'The Burgernator','Taco Gus':'Gus Tacos','Kensington Market':'Kensington Market Collective','Hi':'Hi Vintage','The Pearl':'The Pearl Harbor Gift Shop','Bazar':'Bazaar','ugly delicious':'Ugly Delicious','Marry me mochi':'Marry Me Mochi','rasta pasta':'Rasta Pasta','Sunnys Chinese':"Sunny’s Chinese","I Love Churro's/ El Pastorcito":"I Love Churros",'1931/2':'193½','Little Pebbles Bagels And Cafe':'Little Pebbles'}
def category(n,c):
 if re.search('cheese|baking|patty|meat locker|segovia|spice|fruit market|tutti frutti|sourdough|perolas|fish market|Caribbean Corner',n,re.I):return market
 if re.search('cafe|café|coffee|handlebar|arcade|Mystik|little pebbles|fika|Organic Press|milk & cookies|gelato',n,re.I):return bar
 if re.search('vintage|Exile|Bungalow|Urban Catwalk|Courage|Calista|butterfly|Space Vintage|Aion Amor|Lola|Tribal Eye|flaming|Workwear|Tom.s Place',n,re.I):return vintage
 if re.search('Society|Association|gallery|Orbital Arts',n,re.I):return art
 if re.search('Frank Ranalli|Ko.ox|Trompo|Chipotle|Mochi|El Pastorcito|Churros|Kitchen|Greelz|Tres Piggies|Berry Mexican',n,re.I):return food
 return dict(restaurant=food,fastfood=food,bakery=market,cafe=bar,bar=bar,fashion=vintage,gallery=art,grocery=market,theatre=art).get(c,shop)
for r in csv.reader(open('../../../tools/data/shops-lists.tsv'),delimiter='\t'):
 if not r or r[0].startswith('#'):continue
 st,num,n,_,c=r[:5];x,z=map(float,r[8:10])
 if not (-1750<x<-1130 and -1550<z<-1020) or n=='For Lease':continue
 s=names.get(st)
 if not s:
  s={'The Cottage Cheese':'Augusta','Aaamazing Salad':'Baldwin','Bazar':'Kensington','8090 KTV':'Dundas','Stuffed':'Dundas'}.get(n)
 if not s:continue
 n=aliases.get(n,n)
 add(n,s,category(n,c),'Directory',aliases.get(num,num),z if s in ['Kensington','Augusta','Spadina','Bathurst'] else x)
for r in csv.DictReader(open('../../../docs/kensington-streets.csv')):
 n=r['unit'];n=aliases.get(n,n)
 s=r['street'].split(' ')[0] or ('Kensington' if n in ['Lost Gen Vintage','Kensington Fruit Market'] else 'Augusta')
 if n in ['Augusta north bay','Augusta south bay','Vintage clothing','Dentist','252 Augusta','155A Augusta','Augusta mural entrance','Augusta kiosk']:continue
 add(n,s,category(n,''),'Survey','',float(r['x_m' if s=='Baldwin' else 'z_m']))
for s,items in {
'Augusta':'Garden Car|Augusta & Oxford|Augusta & Nassau|Augusta & Baldwin|Augusta & Denison Square|Augusta & Dundas|Augusta street lettering|Augusta & Wales',
'Kensington':'Kensington & St Andrew|Kensington & Dundas|Kensington & Baldwin|Victorian shopfronts and bay windows|Vintage clothing racks',
'Baldwin':'Baldwin & Spadina|Baldwin produce stands|Kensington Market pedestrian sign',
'Bellevue':'Bellevue Square Park|Al Waxman statue|Bellevue Square playground|Bellevue & Nassau',
'Denison Square':'Kiever Synagogue',
'St Andrew':'St Andrew & Spadina|St Andrew market stalls',
'College':'No. 8 Hose Station and clock tower|College & Augusta|College & Spadina|506 Carlton streetcar',
'St Andrew / St George':'Anshei Minsk Synagogue',
'Spadina':'Spadina streetcars|Spadina & Dundas',
'Skyline':'CN Tower reveal from Lost Gen Vintage|South Augusta skyline lift',
'Oxford':'Oxford Street houses','Nassau':'Nassau & Spadina|Nassau & Bellevue gardens',
'Leonard':'Former St Stephen’s Community House','Bathurst':'Toronto Western Hospital'
}.items():
 for n in items.split('|'):add(n,s,land,'Scout')
for s,items,c in [('Baldwin','Seven Lives Tacos y Mariscos|Kensington Jerk & Pasta',food),('Augusta','El Gordo food court|Latin American Emporium',market),('College','Quetzal|Free Times Cafe|Sneaky Dee’s|Fresca Pizza & Pasta|The Burger’s Priest',food),('College','Kensington Brewing Company|The Boat',bar),('Augusta','Supermarket|The Boat',bar),('Kensington','Blue Banana Market',shop),('Dundas','King’s Noodle|Swatow',food),('St Andrew','Moonbean Coffee Company',bar)]:
 for n in items.split('|'):
  if n in ['The Boat','Kensington Brewing Company','Blue Banana Market','Supermarket','The Burger’s Priest','King’s Noodle','Swatow','Moonbean Coffee Company','Latin American Emporium']:continue
  add(n,s,c,'Scout')
rows=list(d.values())
order='Skyline|Augusta|Baldwin|Kensington|St Andrew|Nassau|Bellevue|Denison Square|Wales|Oxford|Leonard|St Andrew / St George|College|Dundas|Spadina|Bathurst'.split('|')
rows.sort(key=lambda a:(order.index(a[1]),a[2]!=land,a[5],a[0]))
Path('locations.json').write_text(json.dumps([a[:5] for a in rows],ensure_ascii=False))
