import json,math,xml.etree.ElementTree as et
from shapely.geometry import LineString, Point
from projection import coords
def load(n):return json.load(open(n+'.json'))
m=load('randwick');k=load('kingsford')
lookup={}
for name in ['l2a','l2b','l2c','l2d','l2e','l3a','l3b']:
 for node in et.parse(name+'.osm').findall('node'):
  if not node.find("tag[@k='name']") is None:
   x,z=coords([((float(node.get('lon'))-151.207)*92520,(-33.871-float(node.get('lat')))*110920)])[0]
   lookup[round(x,2),round(z,2)]=node.get('id')
fork=[]
for i in range(2):
 a,b=[r['tracks'][i][::(-1 if i else 1)]for r in [m,k]]
 j=next(j for j,(x,y)in enumerate(zip(a,b))if x!=y)
 fork.append(LineString(b[:j]).length)
m['fork']=fork
m['l3']={key:k[key]for key in ['tracks','stations']}
m['branches']+=k['branches'][-2:]
for key in ['eastBuildings','groves','eastTrees','eastRoads','eastShops']:
 seen={str(r)for r in m[key]}
 m[key]+=[r for r in k[key]if str(r)not in seen]
for row in m['eastShops']:row.append(lookup.get(tuple(row[:2])))
print('buildings',len(m['eastBuildings']),'shops',len(m['eastShops']),'missing',sum(not q[-1]for q in m['eastShops']))
json.dump(m,open('sydney.json','w'),separators=(',',':'))
from shapely.geometry import Polygon
from shapely.ops import unary_union
from shapely.prepared import prep
from random import Random
rng=Random(37)
tracks=[LineString(p)for p in m['tracks']+k['tracks']]
structures=unary_union([b.buffer(0) for p,h,n in m['eastBuildings']if (b:=Polygon(p)).area>1])
occupied=prep(structures.buffer(.85))
collision=prep(unary_union([t.buffer(3.9) for t in tracks]+[Polygon(p).buffer(1)for stop in m['stations'][8:]+k['stations'][10:] for p in stop['edges']]))
roadways=prep(unary_union([LineString(p).buffer(n*1.6+.34)for p,name,n in m['eastRoads']]))
def clear(q):return not occupied.contains(q)and not collision.contains(q)
m['traffic']=cars=[];m['curb']=curb=[]
for p,name,n in m['eastRoads']:
 l=LineString(p)
 if l.length<13:continue
 main=name in ['Anzac Parade','High Street','Alison Road','Wansey Road','Devonshire Street','Anzac Parade Busway']
 for s in range(rng.randrange(6,17),int(l.length-5),rng.randrange(16,31)if main else 41):
  q=l.interpolate(s);a=l.interpolate(s+1);angle=math.atan2(a.x-q.x,a.y-q.y)
  if q.y<1700 or min(l.distance(q)for l in tracks)>68 or 1980<q.y<2320 and q.x>850:continue
  def pos(d):return Point(q.x+d*math.cos(angle),q.y-d*math.sin(angle))
  side=rng.choice([-1,1]);b=pos(side*(n-1)*1.45)
  if clear(b) and all(math.dist([b.x,b.y],v[:2])>8 for v in cars):
   cars.append([round(b.x,2),round(b.y,2),round(angle+(math.pi if side<0 else 0),3),bool(main and n>=2 and rng.random()<.047)])
  for side in [-1,1]:
   b=pos(side*(n*1.6+1.57))
   if clear(b)and not roadways.contains(b)and all(math.dist([b.x,b.y],v[:2])>8 for v in curb):
    curb.append([round(b.x,2),round(b.y,2),round(angle,3),rng.choice(['lamp','tree','tree','seat','people'])])
print('cars',len(cars),'curb',len(curb))
json.dump(m,open('sydney.json','w'),separators=(',',':'))
