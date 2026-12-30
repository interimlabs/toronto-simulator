"""Master the continuous film using the renderer's sky-only masks."""
from PIL import Image,ImageDraw,ImageFont,ImageChops,ImageFilter
import subprocess as sp,math
from pathlib import Path
W,H=1920,1080
root=Path('live')
def smooth(i,start,end):
    a=min(1,max(0,(i-start)/(end-start)))
    return a*a*(3-2*a)
def typeface(text,size,tracking,font='../../public/fonts/Anton-Regular.ttf'):
    ft=ImageFont.truetype(font,size)
    canvas=Image.new('L',(5500,850))
    draw=ImageDraw.Draw(canvas)
    x=30
    for c in text:
        draw.text((round(x),620),c,fill=255,font=ft,anchor='ls')
        x+=ft.getlength(c)+tracking
    return canvas.crop(canvas.getbbox())
title=typeface('KENSINGTON',392,-5)
by=typeface('a project by',50,0.625,'/System/Library/Fonts/Supplemental/Georgia Italic.ttf')
name=typeface('SACHA SAYAN',130,6.25)
black=Image.new('RGB',(W,H))
shade=Image.new('RGB',(W,H),'#081724')
wash=Image.new('L',(1,H))
wash.putdata([round((i/H)**1.65*178) for i in range(H)])
wash=wash.resize((W,H))
def stamp(im,mask,y,a):
    im.paste('#fffefa',((W-mask.width)//2,y),mask.point(lambda v:v*a))
def end(im,n):
    a=smooth(n,1590,1620)
    im=Image.composite(shade,im,wash.point(lambda v:v*a))
    stamp(im,by,663,a)
    stamp(im,name,755,smooth(n,1594,1620))
    lines=ImageDraw.Draw(im)
    for x in [750,1170]:
        if a:lines.line((x-round(37*a),688,x+round(37*a),688),fill=tuple(round((1-a)*v+a*235) for v in im.getpixel((x,688))),width=2)
    return Image.blend(im,black,smooth(n,1770,1799))
def opening(im,n):
    mask=Image.open(root/f'mask{n}.png').convert('L')
    if not mask.getpixel((960,10)):raise ValueError('Empty sky mask')
    # Lock the T on the tower during the hold. Only move vertically.
    cx=1242
    travel=1-smooth(n,113,155)+smooth(n,184,223)
    y=round(161+590*travel)
    stencil=Image.new('L',(W,H))
    stencil.paste(word,(round(cx-1054),y))
    motion=abs(math.sin(math.pi*travel))
    if motion>.05:stencil=stencil.filter(ImageFilter.BoxBlur((0,motion*4)))
    visible=ImageChops.multiply(stencil,mask.filter(ImageFilter.GaussianBlur(.55)))
    im.paste('#fffefa',(0,0,W,H),visible)
    return im
word=title.resize((1430,437),Image.Resampling.LANCZOS)
ff=['ffmpeg','-loglevel','error','-y','-threads','3','-filter_threads','2']
def render():
    src=sp.Popen(ff+'-framerate 30 -i live/master.h264 -vf eq=contrast=1.04:brightness=0.014:saturation=1.05,format=rgb24 -f rawvideo -'.split(),stdout=sp.PIPE)
    out=sp.Popen(ff+'-f rawvideo -pix_fmt rgb24 -video_size 1920x1080 -framerate 30 -i - -i live/crossing.wav -c:v libx264 -preset veryfast -crf 15 -threads 4 -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -vf scale=out_color_matrix=bt709 -c:a aac -b:a 256k -movflags +faststart -t 60 live/Kensington-Market.mp4'.split(),stdin=sp.PIPE)
    for i in range(1800):
        pixels=src.stdout.read(W*H*3)
        if len(pixels)!=W*H*3:raise ValueError(i)
        if 113<=i<=223 or i>=1590:
            im=Image.frombytes('RGB',(W,H),pixels)
            pixels=(opening(im,i) if i<=223 else end(im,i)).tobytes()
        out.stdin.write(pixels)
    out.stdin.close()
    if src.wait() or out.wait():raise RuntimeError('encoding failed')
if __name__=='__main__':render()
