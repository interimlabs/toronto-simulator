from roll import *
# Quicker exposure through the colourful row, focus on writing without strobing on the long straights.
def gate(x,a,b,c,d):return ease((x-a)/(b-a))*(1-ease((x-c)/(d-c)))
def shutter(id,i,k):
 t=i/30
 if id=='BX':
  # ease across the lettering without cutting
  zones=[(.284,5,5.3,6.15,6.65),(.285,6.44,6.57,7.02,7.36),(.312,7.2,7.46,9.43,9.96),
     (.276,9.4,9.75,11.48,12.02),(.286,12.04,12.9,14.18,14.62),(.216,14.04,14.37,14.99,15.43),
     (.291,15.07,15.35,16.42,16.78),(.275,17.34,17.77,19.12,19.32),(.218,18.83,19.09,20.57,21.05)]
 else:zones=[(.294,22.6,23.1,25.2,25.78),(.28,27.95,28.18,28.57,29)]
 return min(k,*[mix(k,v,gate(t,a,b,c,d)) for v,a,b,c,d in zones])
def slight(id):
 item=roll(id)
 for e in item["eyes"]:
  i=e['f'];n=len(e['samples'])
  k=shutter(id,i,lenses(id,i)[1])
  for j,s in enumerate(e['samples']):
   t=i+k*((j+.5)/n-.5)
   s.update(eye=flights[id].pose(t/30),ms=(t-prev)*1000/30 if j or i!=reels[id][0] else 1000/30)
   prev=t
 return item
if __name__=='__main__':
 jobs=[slight(id)for id in ('BX','BV')]+[roll(id) for id in ['Film','Exile','Meat']]
 putcart('rideB',jobs)
