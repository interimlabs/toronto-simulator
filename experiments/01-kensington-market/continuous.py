"""Higher approach, continuous right turn at Golden Patty, no sign inserts."""
from crossing import Flight,submit,keys as old
keys=[
(0,-1384,10.4,-1286,144,2.3,47),
(1.65,-1384,12.5,-1286,145,4,44),
(3.35,-1384,21,-1286,146.8,7,33),
*[(t,*p) for t,*p in old if 4.7<t<11],
(11.73,-1314.4,2.4,-1286.1,148,6,51),
(12.38,-1311.4,2.21,-1286.1,175,6,43),
(12.91,-1309.7,2.23,-1286,191,6,43),
(14.15,-1295,2.7,-1284,262,3,53),
(14.85,-1283,2.8,-1284,269,2,53),
(15.4,-1276,2.85,-1283,251,2,54),
(16.4,-1273,2.75,-1272,187,2,54),
(17.05,-1272,2.6,-1258,189,2,52),
(17.68,-1272,2.44,-1246,219,4,49),
*[(t,x,y,z,b+360,p,f) for t,x,y,z,b,p,f in old if t>18.4]]
flight=Flight('continuous',12.4,keys,soft=.23)
if __name__=='__main__':submit('continuous',[flight.pose(i/60) for i in range(3601)],close=True)
