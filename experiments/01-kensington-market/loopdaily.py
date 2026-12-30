"""Run loop.py, live.ts, loopmix.py and then loopdaily.py with the sign frame directory."""
from pathlib import Path
import sys,subprocess as sp
from PIL import Image,ImageDraw,ImageFont
routes=Path(sys.argv[1])
W,H=768,432
def ease(x):
    x=max(0,min(1,x))
    return x*x*(3-2*x)
def word(txt,font,size):
    f=ImageFont.truetype('../../public/fonts/'+font+'.ttf',size*3)
    im=Image.new('L',(3000,size*5))
    ImageDraw.Draw(im).text((0,0),txt,255,font=f,anchor='lt')
    im=im.crop(im.getbbox())
    return im.resize((round(im.width/3),round(im.height/3)),Image.Resampling.LANCZOS)
title=word('KENSINGTON','Anton-Regular',110)
by=word('a project by','Playball-Regular',26)
name=word('SACHA SAYAN','Anton-Regular',58)
ink=Image.new('RGB',(W,H),'#081724')
black=Image.new('RGB',(W,H))
def stamp(img,mask,x,y,alpha):
    img.paste('white',(round(x-mask.width/2),round(y)),mask.point(lambda v:v*alpha))
strips=[
 (16.9,19.55,[('Film',651,712,[537,508,501]),('Exile',660,719,[455,449,455]),('Meat',669,726,[542,537,534])]),
 (46.25,49.85,[('Trompo',594,662,[454,462,475]),('Patty',603,669,[515,520,515]),('Cheese',612,676,[553,577,555])])]
def details(img,t,start,end,rows):
    for j,(tag,first,last,ys) in enumerate(rows):
        a=ease((t-start-j*.115)/.26)
        b=ease((end-t-(2-j)*.115)/.26)
        if a*b==0:continue
        u=(t-start)/(end-start)
        cy=ys[1]+(ys[int(u>.5)*2]-ys[1])*abs(u*2-1)
        with Image.open(routes/f'{tag}-{round(first+(last-first)*u):04}.jpg') as src:
            src.draft('RGB',(910,490))
            ratio=src.height/1080
            pane=src.resize((W,144),Image.Resampling.LANCZOS,box=(0,(cy-180)*ratio,src.width,(cy+180)*ratio))
        if j:ImageDraw.Draw(pane).line((0,0,W,0),'white',2)
        x=round(W*(a-b)*(-1 if j==1 else 1))
        img.paste(pane,(x,144*j))

import numpy as np
strips=[(29.7,32.2,strips[0][2])]
title=title.resize((572,174),Image.Resampling.LANCZOS)
def reveal(img,t):
    alpha=ease((t-4.85)/.55)*ease((7.42-t)/.49)
    if not alpha:return img
    from loop import flight
    from math import atan2,tan,radians
    x,y,z,yaw,pitch,fov=flight.pose(int(t*10)/10)
    px=384+216*tan(yaw-atan2(x+609.85,z-329.35))/tan(radians(fov/2))
    letters=Image.new('L',(W,H))
    letters.paste(title,(round(px-421),round(88+125*(1-alpha))))
    rgb=np.asarray(img,dtype=float)
    r,g,b=rgb.transpose(2,0,1)
    sky=np.clip((b-140)/20,0,1)
    sky[:150]=1
    for yy in range(86,150):
        w=2 if yy<135 else 3
        xx=round(px)
        sky[yy,xx-w:xx+w]=np.clip((b[yy,xx-w:xx+w]-123)/52,0,1)
    img=Image.blend(img,ink,alpha*.17)
    img.paste('white',(0,0,W,H),Image.fromarray((np.asarray(letters)*sky*alpha).astype('uint8')))
    return img
ff=['ffmpeg','-y','-loglevel','error','-threads','3','-filter_threads','2']
src=sp.Popen(ff+['-framerate',sys.argv[2] if len(sys.argv)>2 else '10','-i','live/loop.h264','-vf','select=not(eq(n\\,124)),scale=768:432,fps=30,format=rgb24','-f','rawvideo','-'],stdout=sp.PIPE)
out=sp.Popen(ff+'-f rawvideo -pix_fmt rgb24 -video_size 768x432 -framerate 30 -i - -vf eq=contrast=1.04:brightness=0.014:saturation=1.05,format=yuv420p -c:v libx264 -preset veryfast -threads 3 -crf 17 -g 30 -keyint_min 30 -sc_threshold 0 -bf 0 live/loop-picture.mp4'.split(),stdin=sp.PIPE)
for i in range(1800):
    t=i/30
    data=src.stdout.read(W*H*3)
    if len(data)!=W*H*3:raise ValueError(i)
    if 4.8<t<7.5 or t>=53.3 or any(s<=t<=e for s,e,_ in strips):
        img=Image.frombytes('RGB',(W,H),data)
        if 4.8<t<7.5:
            img=reveal(img,t)
        for s,e,rows in strips:
            if s<=t<=e:details(img,t,s,e,rows)
        if t>=53.3:
            a=ease((t-53.3)/.68)
            img=Image.blend(Image.blend(img,ink,.34*a),black,ease((t-59)/.96))
            b=ease((59.96-t)/.96)
            stamp(img,by,384,245+8*(1-a),a*b)
            stamp(img,name,384,281+11*(1-a),ease((t-53.42)/.58)*b)
        data=img.tobytes()
    out.stdin.write(data)
out.stdin.close()
if src.wait() or out.wait():raise RuntimeError("transcode failed")
sp.run(ff+'-i live/loop-picture.mp4 -i live/loop.wav -c:v copy -c:a aac -b:a 192k -t 60 -movflags +faststart live/Kensington-Dundas-Loop.mp4'.split(),check=True)
