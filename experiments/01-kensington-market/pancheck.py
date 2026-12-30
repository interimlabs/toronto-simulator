from look import *
import sys
centers={'Trompo':[454,462,475],'Patty':[515,520,515],'Cheese':[553,577,555],
  'Film':[537,508,501],'Exile':[455,449,455],'Meat':[542,537,534]}
def guess(id,j):
 d={'Exile':'takes4','Meat':'marquees','Cheese':'takes4'}.get(id,'takes3')
 im=fit(Image.open(f'{d}/{id}-{j:03}.jpg').convert('RGB'),w=W)
 if id=='Cheese':
  if j==2:im=Image.open("rushCheck/Cheese-0642.jpg")
 if id=='Exile':
  im=fit(im,w=1711)
  bg=Image.new('RGB',wh,'#777777')
  putpos=((W-im.width)//2,(H-im.height)//2)
  bg.paste(im,putpos);im=bg
 return im
def panes(o,j,real):
 im=Image.new('RGB',wh,'#221c1a')
 for n,(id,a,b) in enumerate(strips[o]):
  frame=round(mix(a,b+wtime,j/4))
  base=shot(id,frame) if real else guess(id,j)
  y=round(np.interp(j,[0,2,4],centers[id]))
  im.paste(base.crop((0,y-178,W,y+178)),(0,360*n+2))
 return grade(j,im)
if __name__=='__main__':
 real=len(sys.argv)>1
 for id in ('AB' if not real else sys.argv[1]):
  for i in range(5):panes(id,i,real).save(f'qualities/strip{id}{i}.jpg',quality=94)
