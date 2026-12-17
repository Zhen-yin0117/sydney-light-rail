from osm import coord,tags,et
from shapely.geometry import Polygon,LineString
import json
har=et.parse('harbour.osm')
points={n.get('id'):coord(n) for n in har.findall('node')}
ways={int(w.get('id')):(tags(w),[points[n.get('ref')]for n in w.findall('nd')]) for w in har.findall('way')}
def shape(p):
 return [[round(x,2),round(z,2)] for x,z in p]
def chain(*ids):
 p=[]
 for i in ids:
  line=ways[abs(i)][1][::1 if i>0 else -1]
  p+=line
 return shape(LineString(p).simplify(.6).coords)
west=chain(385081634,151429621,1241867637,385081636,1265753627)
east=chain(-151419541,-690839904,-1241867635,-690839905,-690839895)
land=[west+[[-250,-1930],[-270,-1106],[260,-1106]],east+[[880,-1400],[1460,-1110],[486,-1081]]]
buildings=[]
for i,(d,p) in ways.items():
 if not d.get('building') or d.get('building') in ('roof','bridge','construction') or len(p)<3:continue
 g=Polygon(p).buffer(0)
 if g.geom_type!='Polygon' or g.area<115:continue
 x,z=g.centroid.coords[0]
 if not (z< -1175 and z> -1795 and x>-75 and x<300 or 526<x<810 and -1400<z< -1105 or 350<x<840 and z< -2370):continue
 try:h=float(d.get('height','0').strip(' m')) or float(d.get('building:levels','3'))*3.28+1.8
 except:h=14
 if h<3:h=6
 buildings.append([i,shape(g.simplify(.9).exterior.coords),round(h,2)])
print(len(buildings),len(west),len(east))
trees=[points[n.get('id')]for n in har.findall('node') if tags(n).get('natural')=='tree']
print(len(trees))
print([p for p in east if p[1]>-1410][:15])
json.dump(dict(land=land,buildings=buildings,trees=shape([(x,z)for x,z in trees if -1860<z<-1190 and -80<x<835])),open('bay.json','w'),separators=(',',':'))
