import xml.etree.ElementTree as et, math,json
from shapely.geometry import LineString,Point,Polygon
from projection import coords
def tags(n):return {a.get('k'):a.get('v')for a in n.findall('tag')}
def read(f):
 root=et.parse(f+'.osm')
 ns={n.get('id'):((float(n.get('lon'))-151.207)*92520,(-33.871-float(n.get('lat')))*110920)for n in root.findall('node')}
 ws={w.get('id'):(tags(w),coords([ns[n.get('ref')]for n in w.findall('nd')]))for w in root.findall('way')}
 return root,ns,ws
data=dict(tracks=[],stations=[],blocks=[],roads=[],parks=[],trees=[],water=[],shops=[])
for k,f in enumerate(['out1','in1']):
 root,ns,ws=read(f)
 r=next(r for r in root.findall('relation') if tags(r).get('ref')=='L1')
 ids=[];platform=[]
 for t in r.findall('member'):
  i=t.get('ref')
  if t.get('type')=='way':
   if 'platform'in t.get('role'):platform.append(i)
   elif not t.get('role'):ids.append(i)
 path=[]
 for i in ids:
  d,p=ws[i]
  if not path:
   if p[0] in ws[ids[1]][1]:p.reverse()
   path=[p[0]]
  if math.dist(p[-1],path[-1])<math.dist(p[0],path[-1]):p.reverse()
  if math.dist(p[0],path[-1])>.05:print('gap',i,math.dist(p[0],path[-1]))
  if not k and ('bridge'in d or 'tunnel'in d):print('b'if 'bridge'in d else 't',round(LineString(path).length if len(path)>1 else 0),round(LineString(p).length))
  path+=p[1:]
 L=LineString(path)
 print(k,round(L.length),path[0],path[-1],L.bounds)
 for i in platform:
  d,p=ws[i];q=LineString(p).centroid;s=L.project(q);a=L.interpolate(s);b=L.interpolate(s+1)
  print(d.get('name','?'),i,*map(round,[s,q.x,q.y]),round((q.x-a.x)*(b.y-a.y)-(q.y-a.y)*(b.x-a.x),1))
 for t in r.findall('member'):
  if t.get('type')=='node' and 'stop' in t.get('role'):
   q=t.get('ref');n=root.find("node[@id='%s']"%q);pt=coords([ns[q]])[0]
   name=tags(n)['name'];s=L.project(Point(pt))
   if not k:data['stations'].append(dict(name=name,chain=[s],edges=[[],[]],roofs=[],island=False))
   else:next(s1 for s1 in data['stations'] if s1['name']==name)['chain'].append(s)
 data['tracks'].append(path)

from shapely.ops import linemerge,unary_union,polygonize
from shapely.prepared import prep
from shapely.geometry import box
lines=list(map(LineString,data['tracks']));L=lines[0]
# Cover the complete car at both termini.
for k,l in enumerate(lines):
 for st in data['stations']:
  st['chain'][k]=max(17.5,min(l.length-17.5,st['chain'][k]))
region=prep(unary_union([L.buffer(287),box(-1650,-620,-25,990),box(-240,900,202,1470)]))
extract={};waterways=set();points={}
for f in ['centralstop']+['l1'+str(i)for i in range(7)]:
 rt,ns,ws=read(f);extract.update(ws)
 for r in rt.findall('relation'):
  d=tags(r)
  if d.get('natural')=='water' or d.get('water')=='tidal' or d.get('name')in ['Sydney Harbour','Port Jackson','Darling Harbour','Cockle Bay']:
   print('water',r.get('id'),d.get('name'),len(r.findall('member')))
   waterways.update(t.get('ref') for t in r.findall('member') if t.get('role')=='outer')
 for n in rt.findall('node'):
  d=tags(n)
  if d.get('natural')=='tree' or 'name'in d and ('shop'in d or d.get('amenity')in ['restaurant','cafe','bar','pub','fast_food']):
   points[n.get('id')]=(d,coords([ns[n.get('id')]])[0])
def pts(ps):return [[round(x,2),round(z,2)]for x,z in ps]
coasts=[extract[i][1] for i in sorted(waterways) if i in extract and len(extract[i][1])>1]
if coasts:
 for c in getattr(linemerge(coasts),'geoms',[]):
  if c.length>80:print('shore',round(c.length),*map(round,c.bounds),*map(round,c.coords[0]+c.coords[-1]))
json.dump(coasts,open('shores.json','w'))
for i,(d,p) in extract.items():
 if len(p)<2:continue
 if d.get('railway')=='platform'and L.distance(LineString(p))<10:print('pf',i,d.get('name'),round(L.project(LineString(p).centroid)))
 if not region.intersects(LineString(p)):continue
 if d.get('highway')in ['motorway','trunk','tertiary','residential','primary','secondary','unclassified']and 'tunnel'not in d:
  data['roads'].append([pts(LineString(p).simplify(.38).coords),d.get('name',''),int(d.get('lanes','2'))if d.get('lanes','2').isdigit()else 2])
 if len(p)<4 or p[0]!=p[-1]:continue
 b=Polygon(p).buffer(0)
 if b.geom_type!='Polygon'or b.area<24:continue
 if d.get('leisure')in ['park','garden','pitch','golf_course']or d.get('landuse')in ['recreation_ground','grass']:data['parks'].append(pts(b.simplify(1).exterior.coords))
 if d.get('building','roof')in ['roof','bridge','construction','platform','train_station']or d.get('location')=='underground':continue
 dist=min(l.distance(b)for l in lines)
 if dist<3.6 or (dist>100 and b.area<98) or i in ['166230547','166230548','173565454','488590389','1241545478']:continue
 try:h=float(d.get('height','0').strip(' m')) or float(d.get('building:levels',2 if b.area<350 else 5))*3.4
 except:h=10
 data['blocks'].append([int(i),pts(b.simplify(.55).exterior.coords),max(3.8,min(235,h)),d.get('name',''),round(dist)])
for i,(d,p)in points.items():
 q=Point(p)
 if not region.contains(q):continue
 s=L.project(q)
 if 1845<s<2840 or 4343<s<5085:continue
 if d.get('natural')=='tree':
  if 6<min(l.distance(q)for l in lines)<118:data['trees']+=pts([p])
 elif 5<L.distance(q)<26:data['shops'].append([*pts([p])[0],d['name'],i])
print({k:len(v)for k,v in data.items()})

cs=list(linemerge(coasts).geoms)
def shore(n):return list(min(cs,key=lambda c:abs(c.length-n)).coords)
for sea in [shore(10095)+shore(2253)[::-1]+shore(5101)+[(-1500,-1500),(-540,-1500)],shore(1346)+shore(2922)+shore(938)+[(-6030,-880),(-4492,-850)]]:
 poly=Polygon(sea).buffer(0)
 if poly.geom_type=='MultiPolygon':poly=max(poly.geoms,key=lambda p:p.area)
 print('water extent',poly.bounds,poly.contains(Point(-600,52)),poly.contains(Point(-1090,-140)))
 data['water'].append(pts(poly.simplify(.65).exterior.coords))
for st in data['stations']:
 st['sd']=[]
 for k,l in enumerate(lines):
  s=st['chain'][k];a=l.interpolate(s);b=l.interpolate(s+1)
  options=[]
  for d,p in extract.values():
   if d.get('railway')!='platform' or len(p)<2:continue
   q=LineString(p).centroid;dist=q.distance(a)
   if dist>70:continue
   t=l.project(q);u=l.interpolate(t);v=l.interpolate(t+1)
   offset=(q.x-u.x)*(v.y-u.y)-(q.y-u.y)*(v.x-u.x)
   options.append((abs(offset)+dist*.038,offset,p))
  if options:
   _,offset,p=min(options)
   st['edges'][k]=pts(p)
   side=1 if offset>0 else -1
  else:side=1
  st['sd'].append(side)
 print(st['name'],st['sd'])
# Shared platform link between the ends of the two route relations.
link=extract['1469631997'][1]
assert link[0]==data['tracks'][1][-1]and link[-1]==data['tracks'][0][0]
data['tracks'][0]=link[:-1]+data['tracks'][0]
for st in data['stations'][1:]:st['chain'][0]+=LineString(link).length
json.dump(data,open('west.json','w'),separators=(',',':'))
