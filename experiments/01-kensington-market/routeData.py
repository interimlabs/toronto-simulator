from assembly import N,track,lag
from roll import reels,name,strips,flights
from skyline import keys
from north import AN
from math import *
from functools import lru_cache
# Frame 0 is the first decoded frame. Each block starts at 'at', the still at 'to' is its best read.
def scene(at,to,pos,title,info,tag=None):
 return dict(at=at,to=to,pos=pos,title=title,info=info,tag=tag or title)
def beginning(i):
 return [
 scene(0,117,'lift','Above the market','Rise over Lost Gen Vintage. The tower comes through the T.','St Andrew'),
 scene(153,162 if i=='A' else 166,'car','Garden Car','Pick up the painted car and the flower mural on upper Augusta.'),
 scene(225,251 if i=='A' else 260,'film','Film Café','Slow along the mural and round the green doorway on the first greeting.'),
 scene(329,356 if i=='A' else 347,'corner','Augusta & Baldwin','Look east past the coffee deck, then keep moving south.' if i=='A' else 'Drop to the corner and turn east into Baldwin Street.','The corner')]
def lao(a,b):return scene(a,b,'lao','Lao-Chinese Association','Come level with the small red sign beside the blue mural.','Lao-Chinese')
def fukien(a,b):return scene(a,b,'fu','Fu-Kien Society','Hold on the green canopy and the lettering above the windows.','Fu-Kien')
def exile(a,b,i):
 return scene(a,b,'exile','Exile','Follow the clothing racks to the striped awning and red script.' if i=='A' else 'Let the vintage row lead to the yellow façade and striped awning.')
def sceneStack(a,b,info):return scene(a,b,'panels','Three signs',info)
def san(a,b,i):return scene(a,b,'meat','Sanagan’s Meat Locker','Ease in until the lettering fills the frame on the last word.' if i=='A' else 'Square up to the sign, then sweep around the painted intersection.','Sanagan’s')
plans={
 'A':dict(label='South on Augusta',accent='#b6381f',
 short='Stay on Augusta to Dundas, then finish at Sanagan’s.',
 overview='Cover 434 metres of Augusta in one 15.5-second take. Slow at Film Café, look east at Baldwin and pick up speed between stops. Three moving signs lead into a low pass north from Exile to Sanagan’s.',
 ends='Sanagan’s Meat Locker',signs=['El Trompo','Golden Patty','Global Cheese'],
 scenes=beginning('A')+[
 lao(397,434),fukien(493,537),
 scene(554,593,'dundas','Toward Dundas','Pass Handlebar and lift just enough to see the crossing.','Dundas'),
 sceneStack(594,635,'El Trompo, Golden Patty and Global Cheese take over in turn.'),
 exile(670,720,'A'),
 scene(750,772,'vintage','Vintage Depot','Pass Tutti Frutti and the clothing racks on the way north.','Vintage'),
 scene(789,805,'cheese','Global Cheese','Pick up the blue sign and follow the awnings to the pink corner.','Global Cheese'),
 san(840,893,'A')]),
 'B':dict(label='The Baldwin Turn',accent='#155b86',
 short='Turn east on Baldwin and finish above Dundas.',
 overview='In one 17.5-second take, leave the Garden Car, turn east at Baldwin and circle past Sanagan’s into the Exile block. The sign panels take us back to southern Augusta. Finish 22 metres above Dundas.',
 ends='CN Tower from Dundas',signs=['Film Café','Exile','Sanagan’s Meat Locker'],
 scenes=beginning('B')+[
 scene(386,440,'patty','Golden Patty','Follow the awnings past Tom’s Place to the yellow sign.','Golden Patty'),
 san(469,506,'B'),
 scene(540,562,'cheese','No. 80 & Global Cheese','Round the pink corner and look south down Kensington Avenue.','No. 80'),
 exile(597,643,'B'),
 sceneStack(651,691,'Film Café, Exile and Sanagan’s share the frame.'),
 lao(719,743),fukien(795,834),
 scene(860,907,'dundas','Above Dundas','Lift over the last block and find the tower again.','Dundas')])}
@lru_cache(None)
def eyeAt(r,i):
 id,f=track(r,i)
 if id is None:return None
 if id=='E':
  x,y,z,b,p,v=[(a+b)*.5 for a,b in zip(keys()[4*f+1]['eye'],keys()[4*f+2]['eye'])];b=-degrees(b)
 else:x,y,z,b,p,v=(AN if id=='AX' else flights[id]).curve(f/30)
 return [round(float(q),2) for q in [x,z,b%360,y]]
for r,data in plans.items():
 n=0
 data['src']=name[r]+'.mp4'
 for c in data['scenes']:
  if c['pos']!='panels':
   n+=1;c['pin']=str(n)
  else:c['pin']='≡'
 data['eyes']=[eyeAt(r,i) for i in range(N)]
 data['cross']=[strips[r][2][1]+7,strips[r][0][2]]
 data['handover']=reels['AX' if r=='A' else 'BV'][0]+lag
 assert len(data['scenes'])==12
 assert all(s['to']>=s['at'] and s['to']<e['at'] for s,e in zip(data['scenes'],data['scenes'][1:]+[dict(at=N)]))
# Each point links to a rendered frame and to the pre-existing model comparison for the site.
# A positive frame is a held view, a negative frame a quick pass.
directory=[
 ('Garden Car & mural','garden-flowers',162,166),
 ('El Trompo','garden-patio',635,None),
 ('Public Butter','butter',-169,-171),
 ('Film Café','film-doors',251,260),
 ('I Love Churros','churros-walk',-330,-328),
 ('Augusta & Baldwin','coffee',356,347),
 ('Lao-Chinese Association of Ontario','lao',434,743),
 ('Fu-Kien Society of Ontario','fu-kien',537,834),
 ('Handlebar','handlebar-159',-569,-865),
 ('Dundas end of Augusta','k25',-593,-885),
 ('Tom’s Place','toms',None,-421),
 ('Golden Patty','patty',635,-440),
 ('Sanagan’s Meat Locker','butcher',893,506),
 ('Love, Calista · No. 80','k13',-824,-562),
 ('Global Cheese','cheese',805,-572),
 ('Vintage Depot','depot',772,-585),
 ('Tutti Frutti','k19',-748,-601),
 ('Exile','k22',720,643),
 ('Kensington Market arcade','market-58',-678,-650),
 ('Lost Gen Vintage','vintage-55',6,6),
]
