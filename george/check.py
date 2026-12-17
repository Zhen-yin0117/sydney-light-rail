from rail import tracks
import json,math
from shapely.geometry import LineString,Point
d=json.load(open('sydney.json'))
import sys
third='--l3' in sys.argv
if third:d=d['l3']
ps=d['tracks'][0];ref=json.load(open('ref3.json'if third else 'ref2.json'));assert len(ps)==len(ref)
line=LineString(ps)
start=d['stations'][0]['chain'][0];finish=d['stations'][-1]['chain'][0]
def refLength(a,b):
    lat=math.radians(-33.871-(a[1]+b[1])/(2*110920))
    e2=6.6943799901413165e-3
    q=1-e2*math.sin(lat)**2
    m=6378137*(1-e2)/q**1.5
    n=6378137/math.sqrt(q)
    return math.hypot(m*math.radians((a[1]-b[1])/110920),n*math.cos(lat)*math.radians((a[0]-b[0])/92520))
L=D=0;errs=[]
for i,(a,b) in enumerate(zip(ps,ps[1:])):
    seg=math.dist(a,b)
    f=(min(D+seg,finish)-max(D,start))/seg
    D+=seg
    if f<=0:continue
    raw=refLength(ref[i],ref[i+1]);errs.append(abs(seg/raw-1)*100)
    L+=raw*f
print('OSM',L,'scene',finish-start,'delta (%)',100*abs((finish-start)/L-1),'max segment (%)',max(errs))
assert max(errs)<1
