import requests,concurrent.futures
def get(t):
 k,url=t
 try:
  r=requests.get('https://api.openstreetmap.org/api/0.6/'+url,timeout=48)
  print(k,r.status_code,len(r.content),flush=True)
  if r.ok:open(k+'.osm','wb').write(r.content)
 except Exception as e:print(e)
areas=['151.193,-33.886,151.207,-33.874','151.189,-33.874,151.205,-33.861','151.177,-33.883,151.194,-33.868','151.161,-33.882,151.178,-33.866','151.146,-33.884,151.162,-33.868','151.137,-33.896,151.153,-33.880','151.136,-33.911,151.153,-33.894']
with concurrent.futures.ThreadPoolExecutor(2) as ex:list(ex.map(get,[('out1','relation/964748/full'),('in1','relation/9678583/full')]+[('l1'+str(i),'map?bbox='+v) for i,v in enumerate(areas)]))
