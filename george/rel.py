import xml.etree.ElementTree as E
routes={}
for r in E.parse('beyond.osm').findall('relation'):
 d={t.get('k'):t.get('v')for t in r.findall('tag')}
 if d.get('ref')=='L2' and d.get('to'):routes[d['to']]=(r.get('id'),[m.get('ref') for m in r.findall('member') if m.get('type')=='way' and not m.get('role')])
if __name__=='__main__': print(routes)
