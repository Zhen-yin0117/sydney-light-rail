import json
osm={(z,side):i for z,side,_,n,a,i in json.load(open('storelist.json'))}
extra={-679:685763567,-630:409035079,-583:1093306607,-175:195460154,-119:544415835,-82:214485734,-48:214485734,26:40717424,90:270316692,137:270316691,261:387741340,715:547012466}
rows=[]
for line in open('tenants.txt'):
 if line.startswith('#'):continue
 z,side,style,view,title=line.strip().split(' ',4)
 z=float(z)
 ref='w'+str(extra[z]) if z in extra else osm[z,side]
 rows.append(dict(z=z,side=side,style=style,view=view,title=title,ref=ref))
from extendedshops import rows as extensions
rows.extend(extensions)
json.dump(rows,open('tenants.json','w'),ensure_ascii=False,indent=1)
print(len(rows),sum(r['view']!='-' for r in rows))
