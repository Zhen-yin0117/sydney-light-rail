from osm import *
from rel import routes
from rail import tracks as rawTracks
reference=list(rawTracks[0])
from shapely.geometry import LineString,Point
import json
m=json.load(open('cbd.json'))
from projection import coords,project
allWays={};old=LineString(m["tracks"][1]).length
for k,name in enumerate(['Randwick','Circular Quay']):
 root2=et.parse(['out','in'][k]+'.osm')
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
for key in 'abcde':
 rt=et.parse('l2'+key+'.osm')
 ns={n.get('id'):coord(n)for n in rt.findall('node')}
 for w in rt.findall('way'):
  d=tags(w)
  if w.get('id')=='1467902803':endPoints=[ns[n.get('ref')] for n in w.findall('nd')]
  if d.keys()&{'building','highway','railway','leisure','landuse'}:ws[w.get('id')]=(d,coords([ns[n.get('ref')]for n in w.findall('nd')]))
 for n in rt.findall('node'):
  d=tags(n);i=n.get('id')
  if d.get('natural')=='tree':trees[i]=project(ns[i])
  if 'name'in d and ('shop'in d or d.get('amenity')in ['restaurant','cafe','pub','bar','fast_food']):shops[i]=(project(ns[i]),d['name'])
m['tracks'][0]+=ws['1467902803'][1][1:]
m['tracks'][1]=ws['1467902802'][1][:-1]+m['tracks'][1]
m['branches']+=[ws[i][1] for i in ['694202523','694202524']]
reference.extend(endPoints[1:])
json.dump(reference,open('ref2.json','w'))
L,N=lines=list(map(LineString,m['tracks']))
for st in m['stations']:st['chain'][1]+=N.length-old
for name,i,j in [('Surry Hills',738409865,738409864),('Moore Park',738372864,0),('Royal Randwick',738363296,0),('Wansey Road',738105440,0),('UNSW High Street',738103275,738103276),('Randwick',738098631,0)]:
 edges=[allWays[str(a)][1] for a in [i,j or i]]
 chain=[l.project(Polygon(p).centroid) for l,p in zip(lines,edges)]
 if name=='Randwick':chain=[L.length-34.5,34.5]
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
 if 5<L.distance(q)<25 and L.project(q)>3200:m['eastShops'].append([*pts([pt])[0],name])
print([len(m[k])for k in list(m)[-5:]],m['eastShops'][:20])
print([(n,pts([Polygon(p).centroid.coords[0]])) for p,h,n in m['eastBuildings'] if n][:35])
json.dump(m,open('randwick.json','w'),separators=(',',':'))
