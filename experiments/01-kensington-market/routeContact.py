from routePackage import photo,plans,OUT
from common import *
W=2880;edge=94;gap=17;mapw=710;maph=round(mapw*478/338)
width=(W-2*edge-mapw-38-3*gap)//4;height=round(width*9/16)
top=242;rhead=133;bh=rhead+maph+42
H=top+2*bh+174
paper='#f8f6ef';ink='#1c3027';muted='#485a4f';accent='#b63820';hair='#bdbfb1'
im=Image.new('RGB',(W,H),paper)
d=ImageDraw.Draw(im)
def textat(x,y,s,f,col=ink,anc='ls'):
 d.text((round(x),round(y)),s,font=f,fill=col,anchor=anc)
def caps(x,y,s,h=21,col=accent,right=False,space=4):
 m=txt(s,font('Archivo',h,weight=670),tracking=space)
 put(im,m,x-m.width if right else x,y-m.height,col,center=False)
def rule(y,strong=False):
 d.line((edge,y,W-edge,y),fill=ink if strong else hair,width=2)
def flower(x,y):
 for j in range(8):
  a=j*pi/4
  alpha=Image.new('L',(76,76))
  ImageDraw.Draw(alpha).ellipse((31,4,45,36),fill=255)
  put(im,turn(alpha,a*180/pi),x,y,accent)
 d.ellipse((x-5,y-5,x+5,y+5),fill=paper)
def dot(x,y,r,s,bg,sz):
 d.ellipse((x-r,y-r,x+r,y+r),fill=bg)
 if s=='≡':
  for j in [-1,0,1]: d.line((x-r/2,y+6*j,x+r/2,y+6*j),fill=paper,width=3)
 else:textat(x,y,s,font('Archivo',sz,weight=670),paper,'mm')
flower(edge+32,59)
caps(edge+95,70,'TORONTO     /     CAMERA ROUTES',25,accent)
caps(W-edge,70,'TWO FILMS     /     30.4 SEC EACH     /     1080P     /     30 FPS',23,ink,True)
textat(edge-6,199,'Kensington Market',font('LibreCaslon',122))
textat(W-edge,196,'T.Ode   /   Abdominal feat. Notes to Self',font('Archivo',39,weight=470),ink,'rs')
rule(top,True)
alt={'A':'Follow Augusta from the Garden Car to Dundas. Head north past Exile to Sanagan’s.',
 'B':'Turn east on Baldwin. Circle past Sanagan’s and Exile, then rise over Dundas.'}
for i,r in enumerate('AB'):
 p=plans[r]
 y=top+i*bh;ac=p['accent']
 if i:rule(y)
 dot(edge+33,y+65,33,r,ac,36)
 textat(edge+88,y+86,p['label'],font('DMSerif',66))
 textat(W-edge,y+81,alt[r],font('Archivo',35,weight=450),muted,'rs')
 start=y+rhead
 im.paste(fit(Image.open(f'map{r}.png').convert('RGB'),mapw,maph),(edge,start))
 for j,scene in enumerate(p['scenes']):
  a,b=divmod(j,4);f=scene['to']
  x=edge+mapw+38+b*(width+gap);v=start+a*((maph-height-58)//2)
  if len(sys.argv)>1:
   from assembly import imageAt
   try:picture=imageAt(r,f)
   except Exception:picture=imageAt('A',p['scenes'][j]['to']) if r=='B' else imageAt('A',117)
  else:picture=Image.open(photo(r,f))
  im.paste(fit(picture,width,height),(x,v))
  yy=v+height+32;label=scene['title']
  dot(x+17,yy,17,scene['pin'],ac,19)
  typ=font('Archivo',27,weight=620)
  if typ.getlength(label)>width-137:typ=font('Archivo',24,weight=620)
  assert typ.getlength(label)<width-126, (r,label,typ.getlength(label),width-126)
  textat(x+46,yy+1,label,typ,ink,'lm')
  textat(x+width-1,yy+1,f'{f/30:.1f} s',font('Archivo',24,weight=610),ac,'rm')
rule(H-174,True)
dot(edge+17,H-123,17,'≡',ink,19)
textat(edge+51,H-113,'Three moving signs join the two street shots. Numbers mark camera positions.',font('Archivo',27,weight=470))
textat(W-edge,H-113,'The opening lift and music cue are the same in both cuts.',font('Archivo',27,weight=470),ink,'rs')
textat(edge,H-53,'Based on Toronto by Houssam Haidar    /    github.com/hhaidar/toronto-simulator',font('Archivo',24,weight=500),muted)
textat(W-edge,H-53,'Map geometry © OpenStreetMap contributors and City of Toronto',font('Archivo',24,weight=500),muted,'rs')
target=OUT/'Kensington-Route-Boards.jpg' if len(sys.argv)==1 else Path('previewBoards.jpg')
im.save(target,quality=94,optimize=True,subsampling=0)
print(target,im.size)
