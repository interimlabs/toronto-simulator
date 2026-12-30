from common import *
def draw(id,i):
 if id=="A":from postcard import postcard as make
 if id=="B":from patty import patty as make
 if id=="C":from coffee import coffee as make
 if id=="D":from garden import garden as make
 if id=="E":from skyline import skyline as make
 return make(i)
if __name__=='__main__':
 Path('prev').mkdir(exist_ok=True)
 for a in sys.argv[1:]:
  id,i=a[0],int(a[1:])
  draw(id,i).save(f'prev/{id}{i:03}.jpg',quality=97,subsampling=0)
