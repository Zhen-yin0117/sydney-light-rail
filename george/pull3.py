import requests,concurrent.futures
def get(t):
 k,url=t
 try:
  r=requests.get('https://api.openstreetmap.org/api/0.6/'+url,timeout=48)
  print(k,r.status_code,len(r.content),flush=True)
  if r.ok:open(k+'.osm','wb').write(r.content)
 except Exception as e:print(e)
with concurrent.futures.ThreadPoolExecutor(2) as ex:list(ex.map(get,[('out3','relation/10411682/full'),('in3','relation/10411681/full'),('l3a','map?bbox=151.219,-33.917,151.233,-33.900'),('l3b','map?bbox=151.219,-33.928,151.233,-33.916')]))
