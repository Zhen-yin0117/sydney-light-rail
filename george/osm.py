import xml.etree.ElementTree as et,math
from shapely.geometry import Polygon
root=et.Element('osm')
for name in ['central','north','south','quay','centralstop','beyond']:
 root.extend(et.parse(name+'.osm').getroot())
def tags(e):return {t.get('k'):t.get('v') for t in e.findall('tag')}
def coord(n):return ((float(n.get('lon'))-151.207)*92520,(-33.871-float(n.get('lat')))*110920)
nodes={n.get('id'):coord(n) for n in root.findall('node')}
ways={w.get('id'):(tags(w),[nodes[n.get('ref')] for n in w.findall('nd')]) for w in root.findall('way')}
if __name__=='__main__':
 for i,(d,ps) in ways.items():
  if d.get('railway') in ['light_rail','tram','platform'] or 'Queen Victoria Building' in d.get('name','') or d.get('public_transport')=='platform' and 'QVB' in str(d):
   print(i,d.get('railway'),d.get('name'),[(round(x,2),round(z,2)) for x,z in ps][:35])
 for n in root.findall('node'):
  if 'QVB' in tags(n).get('name','') and tags(n).get('railway'):print(coord(n),tags(n))
