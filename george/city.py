from rail import *
from shapely.geometry import LineString,box
import json
# East, altitude, south coordinates of the local tangent plane at George St.
def xyz(phi,lam):
 phi,lam=map(math.radians,[phi,lam]);e2=6.6943799901413165e-3;N=6378137/(1-e2*math.sin(phi)**2)**.5
 return N*math.cos(phi)*math.cos(lam),N*math.cos(phi)*math.sin(lam),N*(1-e2)*math.sin(phi)
ref=xyz(-33.871,151.207);p,l=map(math.radians,[-33.871,151.207])
def project(pt,p=p,l=l):
 x,y,z=[u-v for u,v in zip(xyz(-33.871-pt[1]/110920,151.207+pt[0]/92520),ref)]
 return [-math.sin(l)*x+math.cos(l)*y,math.sin(p)*math.cos(l)*x+math.sin(p)*math.sin(l)*y-math.cos(p)*z]
def coords(ps):return [[round(v,4) for v in project(k)] for k in ps]
city=dict(buildings=[],domes=[],roads=[],trees=[],tracks=[],stops=[],shelters=[],copyright='© OpenStreetMap contributors, ODbL 1.0 https://www.openstreetmap.org/copyright',origin=[-33.871,151.207])
city['tracks']=[coords(p) for p in tracks]
routes=[LineString(t) for t in city['tracks']]
corridor=routes[0].buffer(240)
city['stations']=[dict(name=name,island=len(roofs)==1,edges=[coords(ways[str(k)][1]) for k in edges],roofs=[coords(ways[str(k)][1]) for k in roofs]) for name,edges,roofs in stations]
for st in city['stations']:
 st['chain']=[]
 for line,path in zip(st['edges'],routes):
  from shapely.geometry import Point
  ss=[path.project(Point(pt)) for pt in line]
  st['chain'].append(round((min(ss)+max(ss))/2,3))
 print(st['name'],st['chain'])
city['extras']=[coords(ways[str(k)][1]) for k in (702219822,1238818426)]
for i,(d,ps) in ways.items():
 if len(ps)<2:continue
 if d.get('highway') in ('unclassified','residential','primary','secondary','tertiary','trunk') and d.get('name')!='George Street' and corridor.intersects(LineString(coords(ps))) and d.get('tunnel')!='yes':
  city['roads'].append([coords(ps),d.get('name',''),int(d.get('lanes','2')) if d.get('lanes','2').isdigit() else 2])
 if 'building' not in d and 'building:part' not in d: continue
 if len(ps)<3:continue
 shape=Polygon([project(v) for v in ps]).buffer(0)
 if shape.geom_type!='Polygon' or shape.is_empty:continue
 x,z=shape.centroid.coords[0]
 if d.get('roof:shape')=='dome' and -55<x<0 and -11<z<191:
  city['domes'].append([round(x,3),round(z,3),round((shape.area/math.pi)**.5,3),int(d.get('building:levels',5))]);continue
 if i=='40717424':city['qvb']=coords(ps);continue
 if 'building' not in d and (not d.get('height') or d.get('min_height') and abs(x)>170):continue
 if d.get('building') in ('roof','construction','bridge') or d.get('location')=='underground' or shape.area<58 or int(i) in (740037206,740037207,740034333,740034334) or not corridor.intersects(shape) or z>1690 or z< -1180 or x>475 or x< -397 or min(route.distance(shape) for route in routes)<2.4:continue
 try:h=float(d.get('height','0').strip(' m')) or float(d.get('building:levels','5'))*3.55+2
 except:h=24
 city['buildings'].append([int(i),coords(ps),round(h,2),d.get('name','')])
city['branches']=[coords(ways[str(i)][1]) for i in [663680329,663680328,1239389906,1239389907,1239389904,907361357,907361358,407224854,702219819,702219820,702219821,1467902908,1218970173,712190480,712190481,1098989888,712190482,712190483,1239389905,143528245,236257777,1305382523,407645177]]
city['trees']=coords(sorted(set(coord(n) for n in root.findall('node') if tags(n).get('natural')=='tree' and abs(coord(n)[0])<304 and -1160<coord(n)[1]<1600)))
# Compute a visibility corridor from the nearest facade on either side of the line.
from shapely.ops import unary_union
masses=[Polygon(p).buffer(0) for i,p,h,name in city['buildings'] if h>4]+[Polygon(city['qvb'])]
frontage=unary_union([s for s in masses if s.distance(routes[0])<38])
from shapely.geometry import Point
city['clearance']=[]
for z in range(-960,928,2):
 row=[]
 for k,g in enumerate(routes):
  centre=g.intersection(LineString([(-300,z),(200,z)]))
  ray=LineString([(centre.x,z),(centre.x+(1-2*k)*28,z)])
  p=ray.intersection(frontage)
  row.append(round(centre.distance(p),1) if not p.is_empty else 28)
 city['clearance'].append(row)
print(len(masses),len(city['trees']),len(city['roads']))
for name,edges,roofs in stations:
 for k,i in enumerate(edges):
  p=Polygon(coords(ways[str(i)][1]));print(name,k,p.bounds, routes[k].distance(p))
for road,name,n in city['roads']:
 if name:
  p=LineString(road).intersection(routes[0])
  if not p.is_empty:print(name,round(p.centroid.x,2),round(p.centroid.y,2))
open('sydney.json','w').write(json.dumps(city,ensure_ascii=False,separators=(',',':')))
