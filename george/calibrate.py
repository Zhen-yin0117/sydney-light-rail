from measure import *
from shapely.ops import substring
city=[(f['properties']['Name'],Point(proj(f['geometry']['coordinates']))) for f in read(23) if 'light' in f['properties']['Type'].lower()]
shared=[0,1,2,4,14,16,50,8,51,41,7,9,53,22,37,49,19,29]
import numpy as np
from scipy.optimize import minimize,LinearConstraint
data=[]
for k,ids in enumerate([[31,5,24,43,18,38,44,39,33,25,17],shared+[30,21,12,6,34,36,54,46,52,47,40,13,11,26,35],shared+[20,48,15,42,10,23,3,27,28,45]]):
 pts=[]
 for i in ids:
  l=lines[i]
  if i==31 or i==29 and k==2:
   l=substring(l,0,l.project(Point(lines[5 if i==31 else 20].coords[0])))
  cs=list(l.coords)
  if i in (37,49):cs.reverse()
  if pts:assert Point(pts[-1]).distance(Point(cs[0]))<1
  pts+=cs
 ref=LineString([p for i,p in enumerate(pts) if not i or p!=pts[i-1]])
 r=routes[k];rail=LineString(r['tracks'][0]);rows=[]
 for st in r['stations']:
  a=st['chain'][0];p=rail.interpolate(a)
  d,n,b=min((p.distance(b),n,b)for n,b in stations)
  e,m,c=min((p.distance(c),m,c)for m,c in city)
  rows.append([st['name'],a,ref.project(b),d,e if e<200 else None])
 data.append((rail,r,rows))
out=[]
for k,(rail,r,rows) in enumerate(data):
 original=np.array([a for _,a,*_ in rows])
 B=np.diff([b for _,a,b,*_ in rows])
 target=np.array([rail.project(min(stations,key=lambda st:rail.interpolate(a).distance(st[1]))[1]) for a in original])
 # Retain the original two terminus stopping clearances. Shared track has one solution.
 D=np.diff(np.eye(len(rows)),axis=0)
 bounds=[(None,None)]*len(rows)
 bounds[0]=bounds[-1]=(0,0)
 if k==2:
  for i in range(10):bounds[i]=(out[1][i],out[1][i])
 start=9 if k==2 else 0
 t=target-original
 result=minimize(lambda x:sum((x-t)**2+2*x*x),np.zeros(len(rows)),jac=lambda x:2*(3*x-t),
 constraints=LinearConstraint(D[start:],(.992*B-D@original)[start:],(1.008*B-D@original)[start:]),bounds=bounds,method='SLSQP',options={'ftol':1e-7})
 assert result.success,result.message
 x=result.x.round(4)
 assert np.max(np.abs(D@(original+x)/B-1))<.00801
 out.append(x.tolist())
 for i,st in enumerate(r['stations']):
  if abs(x[i])>.05:
   print(st['name'],x[i],round(original[i]+x[i],1),st.get('sd'),round(st['chain'][1]-x[i],2))
json.dump(out,open('adjust.json','w'))
