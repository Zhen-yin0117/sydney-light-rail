from osm import *
from shapely.geometry import LineString
ids=[[1238809366,720896378,1238809368,720896377,1238809369,700774593,1226648683,703376361,1093059586,1436644379,1436644378,701214527,1238809373],[740842636,740842633,701214526,1093059585,701216862,701216859,700774594,1238809372,1238809381,1238809371]]
ids[0]=[1467902907,702219823,702219817,720896379]+ids[0]+[659541203,1238809374,1011170384,1011170383,1238809375,1011170390,1238809376,1011170389,663678986,1105426651,659549702,1105426650,1590343636,663678981,1436644377,1239859303]
ids[1]=[1238809377,663678980,1590343635,1105426652,659549701,1226649565,1105426653,663678983,1011170392,1238809378,1011170391,1011170382,1238809379,1011170381,701216864,1238809380,659541202]+ids[1]+[1238809370,1238809367,692558977,702219818,1467902906]
tracks=[]
for route in ids:
 path=[]
 for i in route:
  points=ways[str(i)][1]
  if path:assert path[-1]==points[0]
  path.extend(points[1:] if path else points)
 tracks.append(path)
stations=[('Bridge Street',[1241295277,702219814],[740088552]),('Wynyard',[701216856,701216855],[740038205,740038206]),('QVB',[701216858,701216857],[740037207,740037206]),('Town Hall',[701216860,701216861],[740034333,740034334]),('Chinatown',[1241295278,739711386],[739711387])]
stations=[('Circular Quay',[1238817148,702219824],[740063944])]+stations+[('Haymarket',[739706579,739706578],[739706577,739706576]),('Central Chalmers Street',[704452866,704452867],[740598383,740598382])]
if __name__=='__main__':
 for name,st,roof in stations:
  print(name)
  for k in st+roof:print(k,[(round(x,1),round(z,1))for x,z in ways[str(k)][1]][:18])
  z=Polygon(ways[str(st[0])][1]).centroid.y
  for p in tracks:print(LineString(p).intersection(LineString([(-200,z),(150,z)])))
 for i,(d,ps) in ways.items():
  if len(ps)<3 or 'building' not in d or not d.get('name') or not -980<ps[0][1]<1010 or abs(ps[0][0])>230:continue
  p=Polygon(ps).buffer(0);dist=LineString(tracks[0]).distance(p)
  if dist<18:print(i,d['name'],round(p.centroid.x),round(p.centroid.y),round(dist),d.get('height',d.get('building:levels','-')))
