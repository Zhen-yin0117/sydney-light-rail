import json
from projection import project
from shapely.geometry import LineString,Point
from shapely.ops import linemerge,unary_union
from collections import Counter
def read(n):return json.load(open('ref%d.txt'%n))['features']
def proj(p):return project(((p[0]-151.207)*92520,(-33.871-p[1])*110920))
def ls(f):
 c=f['geometry']['coordinates']
 return [LineString([proj(p)for p in a])for a in (c if f['geometry']['type']=='MultiLineString'else[c])]
lines=[p for f in read(13) if f['properties']['railway_type']=='Light Rail'for p in ls(f)]
stations=[(f['properties']['station_name'],Point(proj(f['geometry']['coordinates'])))for f in read(12)if f['properties']['railway_type']=='Light Rail']
s=json.load(open('sydney.json'))
routes=[json.load(open('west.json')),s,s['l3']]
if __name__=='__main__':
 print(len(lines),len(stations),sum(l.length for l in lines))
 for l in lines:print(round(l.length),[round(x)for x in l.coords[0]+l.coords[-1]])
 for r in routes:
  L=LineString(r['tracks'][0]);g=unary_union(lines)
  print('line',L.length)
  for st in r['stations']:
   q=L.interpolate(st['chain'][0]);d,n,b=min((q.distance(b),n,b)for n,b in stations)
   print(st['name'],round(d,2),round(L.project(b)-st['chain'][0],1),round(q.distance(g),1),n)
