from rail import *
from shapely.geometry import Point,Polygon
import json
t=LineString(tracks[0])
out=[]
seen=set()
def go(id,d,x,z):
 n=d.get('name') or d.get('brand') or d.get('name:en')
 if not n or not -865<z<965 or not any(d.get(k) for k in ['shop','amenity','tourism','office','building','leisure']):return
 if d.get('amenity') in ('bicycle_parking','parking','bench','parking_entrance','vending_machine','telephone','post_box','bus_station','atm','taxi','toilets','drinking_water') or d.get('location')=='underground' or d.get('level','0') not in ('0','G','0;1','1;0','0;1;2','-1;0','0;1;2;3','0;-1'):return
 mid=t.intersection(LineString([(-400,z),(400,z)])).x
 dx=x-mid
 if abs(dx)> (31 if dx<0 else 24) or id in seen:return
 seen.add(id)
 out.append((round(z,1),'E' if dx>0 else 'W',str(round(abs(dx))),n,d.get('addr:housenumber','')+' '+d.get('addr:street','').replace('George Street','G'),id))
for node in root.findall('node'):go('n'+node.get('id'),tags(node),*coord(node))
for i,(d,p) in ways.items():
 if len(p)<3 or not d.get('name'):continue
 pp=Polygon(p).centroid
 if not pp.is_empty:go('w'+i,d,pp.x,pp.y)
for s in sorted(out):print(*s)
json.dump(out,open('storelist.json','w'),ensure_ascii=False)
