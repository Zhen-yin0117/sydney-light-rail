import math
def xyz(phi,lam):
 phi,lam=map(math.radians,[phi,lam]);e2=6.6943799901413165e-3;N=6378137/(1-e2*math.sin(phi)**2)**.5
 return N*math.cos(phi)*math.cos(lam),N*math.cos(phi)*math.sin(lam),N*(1-e2)*math.sin(phi)
ref=xyz(-33.871,151.207);p,l=map(math.radians,[-33.871,151.207])
def project(pt,p=p,l=l):
 x,y,z=[u-v for u,v in zip(xyz(-33.871-pt[1]/110920,151.207+pt[0]/92520),ref)]
 return [-math.sin(l)*x+math.cos(l)*y,math.sin(p)*math.cos(l)*x+math.sin(p)*math.sin(l)*y-math.cos(p)*z]
def coords(ps):return [[round(v,4) for v in project(k)] for k in ps]
