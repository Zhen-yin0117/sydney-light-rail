from shapely import Polygon,MultiPoint,STRtree
import json,sys
from collections import defaultdict
rows=json.load(open('check-signs.tmp'))
labels=defaultdict(list)
for i,(west,key,y,Y,poly,ps) in enumerate(rows):
 if key:labels[key].append(i)
print('signs',len(labels))
cells=set()
for ids in labels.values():
 for i in ids:
  w,k,y,Y,poly,ps=rows[i]
  for a,b in ps:cells.add((w,int(a//10),int(b//10)))
def near(w,ps):
 xs,zs=zip(*ps)
 return any((w,x,z)in cells for x in range(int((min(xs)-.1)//10),int((max(xs)+.1)//10)+1) for z in range(int((min(zs)-.1)//10),int((max(zs)+.1)//10)+1))
ids=[i for i,(w,k,y,Y,p,ps)in enumerate(rows)if near(w,ps)]
shapes={i:(Polygon(rows[i][-1]).buffer(0)if rows[i][-2]else MultiPoint(rows[i][-1]).convex_hull)for i in ids}
tree=STRtree(list(shapes.values()))
found={}
for k,parts in labels.items():
 hits=set()
 for i in parts:
  w,_,y,Y,p,ps=rows[i]
  for ix in tree.query(shapes[i],predicate='intersects'):
   j=ids[ix];u,K,a,A,P,q=rows[j]
   if k==K or u!=w or min(A,Y)-max(a,y)<.003:continue
   if "--debug" in sys.argv:print(k,"part",round(y,2),round(Y,2),list(map(lambda v:round(v,2),shapes[i].bounds)),"intruder",round(a,2),round(A,2),list(map(lambda v:round(v,2),shapes[j].bounds)))
   hits.add((round(a,2),round(A,2),K or ('poly' if P else 'box')))
 if hits:found[k]=sorted(hits)
for k,v in found.items():print(k,v[:4])
print('overlaps',len(found))
if '--strict' in sys.argv:assert len(labels)==196 and not found
from shapely import LineString
s=json.load(open('sydney.json'));w=json.load(open('west.json'))
tracks=[[LineString(p)for p in s['tracks']+s['l3']['tracks']],[LineString(p)for p in w['tracks']]]
minimum=100
for k,parts in labels.items():
 d=min(l.distance(shapes[i]) for i in parts for l in tracks[rows[i][0]])
 minimum=min(d,minimum)
 if d<1.56:print(k,round(d,3))

print("minimum horizontal rail clearance",round(minimum,3))
if '--strict' in sys.argv:assert minimum>=1.56
