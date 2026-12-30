from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
import sys
def sheet(paths,width=360,n=3,output="sheet.jpg",labels=True):
 h=round(width*9/16)
 img=Image.new("RGB",(width*n,(h+int(labels)*17)*((len(paths)+n-1)//n)),(12,12,14))
 draw=ImageDraw.Draw(img)
 font=ImageFont.truetype('/System/Library/Fonts/Menlo.ttc',12)
 for i,p in enumerate(paths):
  x=(i%n)*width;y=i//n*(h+int(labels)*17)
  if p:
   with Image.open(p) as im:
    im.draft('RGB',(width,h))
    img.paste(im.resize((width,h),Image.Resampling.LANCZOS),(x,y))
   if labels: draw.text((x+4,y+h+1),Path(p).stem,font=font)
 img.save(output,quality=92)
if __name__=='__main__':
 import glob
 sheet([p for g in sys.argv[3:] for p in sorted(glob.glob(g))],int(sys.argv[1]),int(sys.argv[2]))
