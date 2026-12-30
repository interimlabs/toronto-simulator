from brief import *
W=2440;edge=92;gap=14
width=(W-2*edge-4*gap)//5;height=round(width*9/16)
bh=height+145;top=248
H=top+bh*5+121
paper='#f8f6ef';ink='#1c3027';muted='#485a4f';accent='#b63820';hair='#bdbfb1'
im=Image.new('RGB',(W,H),paper)
d=ImageDraw.Draw(im)
def textat(x,y,s,f,col=ink,anc='ls'):
 d.text((round(x),round(y)),s,font=f,fill=col,anchor=anc)
def caps(x,y,s,h=21,col=accent,right=False,space=4):
 m=txt(s,font('Archivo',h,weight=670),tracking=space)
 put(im,m,x-m.width if right else x,y-m.height,col,center=False)
def rule(y,strong=False):
 d.line((edge,y,W-edge,y),fill=ink if strong else hair,width=2 if strong else 1)
def flower(x,y):
 for j in range(8):
  a=j*pi/4
  alpha=Image.new('L',(76,76))
  ImageDraw.Draw(alpha).ellipse((31,4,45,36),fill=255)
  put(im,turn(alpha,a*180/pi),x,y,accent)
 d.ellipse((x-5,y-5,x+5,y+5),fill=paper)
flower(edge+32,55)
caps(edge+95,66,'TORONTO     /     CAMERA STUDIES',25,accent)
caps(W-edge,66,'FIVE FILMS     /     10 SEC EACH     /     30 FPS',23,ink,True)
textat(edge-6,202,'Kensington Market',font('LibreCaslon',126))
textat(W-edge,195,'T.Ode   /   Abdominal feat. Notes to Self',font('Archivo',36,weight=470),ink,'rs')
rule(top,True)
styles=['An ivory title over the street painting, then one slow descent to No. 80.',
 'Cut on the drums and hold on Golden Patty as the verse names Kensington.',
 'Glide past the gables and cut from the red umbrellas to the café terrace.',
 'Orbit the planted car. Land on the mural as the record scratches fade.',
 'Lift above the gables and raise one red word behind the black-and-white skyline.']
for i,film in enumerate(brief):
 id=film['id'];y=top+i*bh
 if i:rule(y)
 textat(edge,y+61,str(i+1).zfill(2),font('Archivo',36,weight=700),accent)
 textat(edge+87,y+62,film['name'],font('DMSerif',53))
 textat(W-edge,y+57,styles[i],font('Archivo',30,weight=450),muted,'rs')
 for j,(frame,label,_) in enumerate(film['shots']):
  x=edge+(width+gap)*j
  im.paste(fit(Image.open(next(Path('boardframes').glob(id+str(frame).zfill(3)+'-*.jpg'))),width,height),(x,y+84))
  a=y+84+height+35
  textat(x,a,f'{frame/30:03.1f}s',font('Archivo',23,weight=600),accent)
  textat(x+73,a,label,font('Archivo',25,weight=570),ink)
rule(H-121,True)
textat(edge,H-55,'Based on Toronto by Houssam Haidar    /    github.com/hhaidar/toronto-simulator',font('Archivo',23,weight=500),muted)
caps(W-edge,H-56,'KENSINGTON MARKET     /     TORONTO',21,muted,True)
im.save(OUT/'Kensington-Storyboards.jpg',quality=94,optimize=True,subsampling=0)
