from osm import *
routes={}
for r in et.parse('beyond.osm').findall('relation'):
 d=tags(r)
 if d.get('ref')=='L3' and d.get('to'):routes[d['to']]=(r.get('id'),[m.get('ref')for m in r.findall('member')if m.get('type')=='way' and not m.get('role')])
from rail import tracks as rawTracks
reference=list(rawTracks[0])
from shapely.geometry import LineString,Point
import json
m=json.load(open('cbd.json'))
from projection import coords,project
allWays={};old=LineString(m["tracks"][1]).length
for k,name in enumerate(['Juniors Kingsford','Circular Quay']):
 root2=et.parse(['out3','in3'][k]+'.osm')
 ns={n.get('id'):coord(n)for n in root2.findall('node')}
 ws={w.get('id'):(tags(w),coords([ns[n.get('ref')] for n in w.findall('nd')])) for w in root2.findall('way')}
 raw={w.get('id'):[ns[n.get('ref')]for n in w.findall('nd')]for w in root2.findall('way')}
 allWays.update(ws)
 ids=routes[name][1]
 ids=ids[:ids.index('1238809377')] if k else ids[ids.index('1239859303')+1:]
 path=m['tracks'][k]
 if k:path.reverse();ids.reverse()
 for i in ids:
  d,p=ws[i]
  if math.dist(path[-1],p[0])>math.dist(path[-1],p[-1]):p.reverse();raw[i].reverse()
  if math.dist(path[-1],p[0])>.01:raise ValueError('gap',i,math.dist(path[-1],p[0]))
  if d.get('tunnel') or d.get('bridge'):print('feature',i,d.get('tunnel'),d.get('bridge'),int(LineString(path).length),int(LineString(p).length))
  path.extend(p[1:])
  if not k:reference.extend(raw[i][1:])
 if k:path.reverse()
ws={};trees={};shops={}
for key in ['l2a','l2b','l2c','l2e','l3a','l3b']:
 rt=et.parse(key+'.osm')
 ns={n.get('id'):coord(n)for n in rt.findall('node')}
 for w in rt.findall('way'):
  d=tags(w)
  if w.get('id')=='1467902803':endPoints=[ns[n.get('ref')] for n in w.findall('nd')]
  if d.keys()&{'building','highway','railway','leisure','landuse'}:ws[w.get('id')]=(d,coords([ns[n.get('ref')]for n in w.findall('nd')]))
 for n in rt.findall('node'):
  d=tags(n);i=n.get('id')
  if d.get('natural')=='tree':trees[i]=project(ns[i])
  if 'name'in d and ('shop'in d or d.get('amenity')in ['restaurant','cafe','pub','bar','fast_food']):shops[i]=(project(ns[i]),d['name'])
print('ends',m['tracks'][0][-1],m['tracks'][1][0])
def extend(k,ids):
 path=m['tracks'][k]
 if k:path.reverse()
 for i in ids:
  p=ws[str(i)][1]
  if math.dist(path[-1],p[-1])<.01:p.reverse()
  assert math.dist(path[-1],p[0])<.01
  path.extend(p[1:])
  if not k:reference.extend([ns[n.get('ref')] for n in rt.find("way[@id='%s']"%i).findall('nd')][1:])
 if k:path.reverse()
extend(0,[1467903062,1573807341,712899118,1098995175])
extend(1,[659533267,712899119,1098995176])
m['branches']+=[ws[i][1]for i in ['1239859321','1573807340']]
json.dump(reference,open('ref3.json','w'))
L,N=lines=list(map(LineString,m['tracks']))
for st in m['stations']:st['chain'][1]+=N.length-old
for name,i,j in [('Surry Hills',738409865,738409864),('Moore Park',738372864,0),('ES Marks',822287354,0),('Kensington',822364732,0),('UNSW Anzac Parade',822292589,0),('Kingsford',822368373,0),('Juniors Kingsford',822366745,822366744)]:
 edges=[allWays[str(a)][1] for a in [i,j or i]]
 chain=[l.project(Polygon(p).centroid) for l,p in zip(lines,edges)]
 print(name,'remaining',L.length-chain[0],chain[1])
 print(name,chain,L.interpolate(chain[0]).distance(N))
 m['stations'].append(dict(name=name,edges=edges,chain=chain,island=not j,roofs=[]))
from shapely.ops import substring
region=substring(L,3200,L.length).buffer(165)
m.update(eastBuildings=[],eastRoads=[],groves=[],eastTrees=[],eastShops=[])
def pts(p):return [[round(x,2),round(y,2)]for x,y in p]
for d,p in ws.values():
 if len(p)<2 or not region.intersects(LineString(p)):continue
 if d.get('highway')in ['residential','tertiary','primary','secondary','trunk','motorway','unclassified','primary_link','trunk_link'] and 'tunnel' not in d:
  m['eastRoads'].append([pts(p),d.get('name',''),int(d['lanes'])if d.get('lanes','').isdigit()else 2])
 if len(p)<4 or p[0]!=p[-1]:continue
 b=Polygon(p)
 if not b.is_valid or b.area<14:continue
 if d.get('leisure')in ['park','golf_course','pitch','track','garden','sports_centre'] or d.get('landuse')in ['grass','recreation_ground']:
  m['groves'].append(pts(b.simplify(1).exterior.coords))
 if d.get('building','roof')in ['roof','bridge','train_station']or d.get('location')=='underground' or min(l.distance(b)for l in lines)<3.5 or L.project(b.centroid)<3140:continue
 try:h=float(d.get('height',3.3*float(d.get('building:levels',2 if b.area<300 else 4))))
 except:h=9
 m['eastBuildings'].append([pts(b.simplify(.35).exterior.coords),max(3,h),d.get('name','')])
for pt in trees.values():
 q=Point(pt)
 if region.contains(q)and 6<min(l.distance(q)for l in lines)<100 and L.project(q)>3210:m['eastTrees']+=pts([pt])
for pt,name in shops.values():
 q=Point(pt)
 if 5<L.distance(q)<38 and L.project(q)>3200:m['eastShops'].append([*pts([pt])[0],name])
print([len(m[k])for k in list(m)[-5:]],m['eastShops'][:20])
print([(n,pts([Polygon(p).centroid.coords[0]])) for p,h,n in m['eastBuildings'] if n][:35])
json.dump(m,open('kingsford.json','w'),separators=(',',':'))

other=json.load(open('randwick.json'))
for k in [0,1]:
 a,b=[v['tracks'][k][::(-1 if k else 1)]for v in [other,m]]
 j=next(i for i,t in enumerate(zip(a,b))if t[0]!=t[1])
 print('fork',k,j,LineString(a[:j]).length,a[j-1],a[j],b[j])
print('length',L.length,N.length)
