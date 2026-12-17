import json
from shapely import LineString,Polygon,Point,MultiLineString,line_merge,union_all
from collections import defaultdict
w=json.load(open('west.json'));s=json.load(open('sydney.json'))
flows=[]
for west in [0,1]:
 roads=w['roads'] if west else s['eastRoads']+s['roads']
 tracks=union_all([LineString(p)for p in (w['tracks']if west else s['tracks']+s['l3']['tracks'])])
 buildings=[a[1]for a in w['blocks']]if west else [a[0]for a in s['eastBuildings']]+[a[1]for a in s['buildings']]
 excluded=tracks.buffer(5.8).union(union_all([Polygon(p).buffer(1.35)for p in buildings]))
 area=tracks.buffer(165).difference(excluded)
 ways=defaultdict(list)
 for i,(p,n,k) in enumerate(roads):
  if n and k>=1 and len(p)>1:ways[n].append(p)
 active=[]
 for n,ps in ways.items():
  for l in [line_merge(MultiLineString(ps)).intersection(area)]:
   for path in getattr(l,'geoms',[l]):
    if path.length<95 or path.distance(tracks)>98 or path.geom_type!='LineString':continue
    if not west and path.centroid.y<1680:continue
    flows.append([west,n,[[round(x,2),round(z,2)]for x,z in path.coords]])
    active.append(path)
 mask=union_all(active).buffer(4.8)
 if west:skip=[i for i,(p,n,k) in enumerate(roads) if mask.intersects(LineString(p))]
 else:parked=[v for v in s['traffic'] if not mask.contains(Point(v[:2]))]
 print(west,len(active),round(sum(l.length for l in active)),len(parked))
json.dump(dict(flows=flows,parked=parked,skip=skip),open('life.json','w'),separators=(',',':'))
