from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
fonts=Path('../../public/fonts')
other=Path('/System/Library/Fonts/Supplemental')
def sample(x):
 return [f for f in fonts.glob(x+'*') if f.is_file()][0]
fs='LibreCaslon DMSerif Playfair Abril Playball MrDafoe GrandHotel CaveatBrush Sacramento Pacifico Knewave Kaushan Reenie Sedgwick Anton TitanOne Fredoka Dela Chango Modak'.split()
im=Image.new('RGB',(1120,71*10),'#181419')
d=ImageDraw.Draw(im)
for i,f in enumerate(fs):
 font=ImageFont.truetype(sample(f),54 if i<14 else 46)
 x,y=560*(i%2),71*(i//2)
 d.text((x+5,y+4),f,font=ImageFont.load_default(size=12))
 d.text((x+100,y+35),('Kensington' if i<4 else 'Coffee Break' if i<14 else 'Garden Car'),font=font,fill='#ffe8bc',anchor='lm')
im.save('typetest.jpg',quality=95)
