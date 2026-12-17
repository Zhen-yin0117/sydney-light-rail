import json
from collections import Counter
from shapely.geometry import LineString,Point
from shapely.ops import unary_union
from projection import project
def proj(p):return project(((p[0]-151.207)*92520,(-33.871-p[1])*110920))
s=json.load(open('sydney.json'))
routes=[json.load(open('west.json')),s,s['l3']]
from shapely import Polygon,MultiLineString,box,STRtree
from shapely.prepared import prep
import xml.etree.ElementTree as ET,glob,random,math
rng=random.Random(431)
result=[]
for west in [0,1]:
 r=routes[west-1] if west else s
 buildings=[Polygon(t[1]).buffer(0) for t in r['blocks']] if west else [Polygon(t[0]).buffer(0) for t in s['eastBuildings']]
 tracks=unary_union([LineString(p) for p in (r['tracks'] if west else s['tracks']+s['l3']['tracks'])])
 area=tracks.buffer(140)
 if not west:area=area.intersection(box(-500,1720,3500,6400))
 if west:area=area.difference(box(-1100,-650,-400,420))
 mask=prep(area)
 tree=STRtree(buildings)
 for route in ([r] if west else routes[1:]):
  line=LineString(route['tracks'][0])
  print(sorted((len(tree.query(line.interpolate(t),predicate='dwithin',distance=70)),st['name']) for st in route['stations'] if (t:=st['chain'][0])> (0 if west else 3250))[:6])
 blocked=tracks.buffer(7).union(unary_union([b.buffer(.75) for b in buildings if mask.intersects(b)]))
 roads=r['roads'] if west else r['eastRoads']
 road=unary_union([LineString(p).buffer(n*1.6+.8)for p,name,n in roads if mask.intersects(LineString(p))])
 blocked=blocked.union(road)
 if west:blocked=blocked.union(unary_union([Polygon(p).buffer(1)for p in r['water']]))
 allowed=area.difference(blocked)
 seen=set();paths=[];fields=[];spots=[]
 for fn in sorted(glob.glob('l1?.osm')if west else glob.glob('l[23]?.osm')):
  root=ET.parse(fn);ns={n.get('id'):(float(n.get('lon')),float(n.get('lat')))for n in root.findall('node')}
  for w in root.findall('way'):
   tags={t.get('k'):t.get('v') for t in w.findall('tag')}
   if w.get('id') in seen or tags.get('access')=='private' or any(k in tags for k in ['tunnel','bridge','indoor','level']):continue
   way=tags.get('highway');pitch=tags.get('leisure')=='pitch'
   if not pitch and way not in ('footway','cycleway','path','pedestrian'):continue
   seen.add(w.get('id'))
   ps=[proj(ns[n.get('ref')])for n in w.findall('nd')if n.get('ref')in ns]
   if len(ps)<2:continue
   l=LineString(ps)
   if not mask.intersects(l):continue
   if pitch and len(ps)>3 and l.is_ring:
    b=Polygon(ps).buffer(0)
    if b.area>155 and not b.intersects(tracks.buffer(5)) and b.geom_type=='Polygon':
     fields.append([[[round(x,2),round(z,2)]for x,z in b.simplify(.8).exterior.coords],tags.get('sport','')])
    continue
   if way is None:continue
   g=l.intersection(allowed)
   for t in getattr(g,'geoms',[g]):
    if t.geom_type!='LineString' or t.length<16:continue
    t=t.simplify(.35)
    paths.append([[[round(x,2),round(z,2)]for x,z in t.coords],way=='cycleway',round(t.distance(tracks))])
 obstacles=STRtree([LineString(p).buffer(1.85) for p,*_ in paths]+[Polygon(p).buffer(1)for p,n in fields]+[Point(q).buffer(3) for q in (r['trees']if west else s['eastTrees'])])
 ok=prep(allowed.buffer(-1.2))
 for route in ([r]if west else routes[1:]):
  l=LineString(route['tracks'][0])
  for d in range(0 if west else (3200 if route is s else 5500),int(l.length),9):
   a=l.interpolate(d);b=l.interpolate(d+1);dx=b.x-a.x;dz=b.y-a.y
   for side in [-1,1]:
    for j in range(2):
     off=side*(rng.uniform(9,20)if not j else rng.uniform(24,84))
     p=Point(a.x+off*dz,a.y-off*dx)
     if not ok.contains(p) or len(obstacles.query(p,predicate='intersects')):continue
     sparse=len(tree.query(p,predicate='dwithin',distance=50))<5
     if rng.random()>(.66 if sparse else .23):continue
     spots.append([round(p.x,2),round(p.y,2),rng.choice([0,1,1,2])if sparse else rng.choice([0,2])])
 print('paths pitches planting',len(paths),len(fields),len(spots),Counter(n for p,n in fields))
 result.append(dict(paths=paths,fields=fields,spots=spots))
json.dump(result,open('neighbourhood.json','w'),separators=(',',':'))
