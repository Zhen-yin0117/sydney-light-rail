// Paths and playing fields are sourced from the corridor extracts. Furniture and plantings are illustrative.
function addNeighbourhood(west){
 const {paths,fields,spots}=neighbourhood[west]
 const layer=(x,z)=>west?tile(x,z):district(z)
 const saved=seed
 for(const [poly,sport] of fields){
  const g=layer(...poly[0]),court=/tennis|netball|basketball/.test(sport)
  block(g,poly,.04,court?(sport==='tennis'?'#527f85':'#b28268'):'#81aa6c',.014,false)
  for(let i=1;i<poly.length;i++)edge(g,poly[i-1],poly[i],.14,.066,.016,'#fff6d5',0,false)
  if(poly.length!==5)continue
  const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2]
  let [a,b,c,d]=poly
  if(hypot(a[0]-b[0],a[1]-b[1])>hypot(a[0]-d[0],a[1]-d[1]))[a,b,c,d]=[b,c,d,a]
  let u=mid(a,b),v=mid(d,c),m=mid(u,v)
  const len=hypot(v[0]-u[0],v[1]-u[1]),w=hypot(b[0]-a[0],b[1]-a[1])
  if(w<5||len<11)continue
  const f=group(g,m[0],.071,m[1],atan2(v[0]-u[0],v[1]-u[1]))
  box(f,0,0,0,w,.023,.13,cream)
  if(sport==='tennis'){
   for(let i=0;i<7;i++)box(f,0,.12+i*.13,0,w,.041,.036,i===6?cream:ink)
   for(let side of [-1,1]){
    cyl(f,side*w/2,.5,0,.075,1,metal)
    box(f,side*w*.37,0,0,.1,.019,len,cream)
    box(f,0,0,side*len*.265,w*.74,.018,.1,cream)
   }
   box(f,0,0,0,.1,.016,len*.53,cream)
  }else if(/soccer|hockey/.test(sport)){
   for(let side of [-1,1]){
    const end=group(f,0,0,side*len*.49)
    for(let j of [-1,1])cyl(end,j*3,1.17,0,.083,2.34,'#fff8da')
    box(end,0,2.34,0,6.1,.15,.15,'#fff8da')
   }
  }
 }
 for(const [ps,cycle,dist] of paths){
  const l=track(ps)
  for(let i=1;i<ps.length;i++){
   const g=layer(...ps[i-1])
   edge(g,ps[i-1],ps[i],cycle?2.85:1.85,.043,.028,cycle?'#728882':'#d4c6ac',0,false)
  }
  if(dist>78)continue
  for(let s=8;s<l.length-5;s+=26){
   const [x,z]=l.at(s),f=group(layer(x,z),x,.064,z,l.heading(s))
   if(cycle)for(let j=-4;j<5;j++)box(f,0,0,j*2,.083,.02,1,cream,0,false)
   if(rnd()<.38){
    cyl(f,.79,1.97,0,.054,3.94,metal)
    box(f,.55,3.95,0,.68,.12,.23,ink)
    box(f,.48,3.87,0,.48,.061,.18,'#fff2b6')
   }else if(rnd()<.45){
    for(let j of [-1,1])cyl(f,.75,.47,j*.65,.075,.94,metal)
    for(let h of [.32,.52,.91])box(f,.75,h,0,.061,.052,1.38,'#67878c')
   }
  }
 }
 for(const [x,z,t] of spots){
  const f=group(layer(x,z),x,0,z,R(0,TAU))
  const c=pick(['#566f55','#688962','#879947','#627e70','#6b8f57'])
  if(t===1){
   const h=R(5,11)
   cyl(f,0,h*.33,0,.16,h*.66,'#aa9075')
   for(let j of [-1,1]){
    rod(f,vec(0,h*.42,0),vec(j*h*.17,h*.77,0),.092,'#9d846b')
    ball(f,j*h*.16,h*(j===1?.86:.72),0,h*.24,h*.28,h*.29,j===1?'#88a263':c)
   }
  }else if(!t){
   for(let j=-1;j<=1;j++)ball(f,j*.92,.45,R(-.35,.35),1.06,R(.58,1.22),.92,j?c:'#99aa65')
  }else{
   for(let j=-2;j<=2;j++)box(f,j*.27,.36,0,.16,R(.62,1.2),.13,j%2?c:'#b4ad69',0,false).rotation.z=-j*.33
  }
 }
 seed=saved
}
function parkTraffic(){
 const lanes=neighbourhood.map(n=>n.paths.flatMap(([p,bike,d],i)=>{
  const l=track(p)
  if(l.length<32||d>85)return []
  return [{l,bike,i,phase:R(0,l.length),speed:bike?4.3:R(.99,1.49)}]
 }))
 const walkers=Array.from({length:22},(_,i)=>{
  const rider=i>=16
  const {t,limbs}=pedestrian(scene,0,0,0,null,.07)
  if(rider){
   for(const j of [-1,1]){
    const ring=obj(t,new T.TorusGeometry(.32,.035,6,18),ink,0,.33,.57*j)
    ring.rotation.y=PI/2
    rod(t,vec(0,.35,.57*j),vec(0,.82,.27*j),.03,red)
    rod(t,vec(0,.35,.57*j),vec(0,.32,0),.033,red)
   }
   rod(t,vec(0,.32,0),vec(0,1.06,.41),.04,'#4b7880')
   box(t,0,1.05,.41,.58,.042,.045,metal)
   ball(t,0,1.77,0,.18,.12,.21,'#f8bf3b')
   limbs[1].rotation.x=limbs[3].rotation.x=-.91
  }
  return {t,limbs,rider,id:-1}
 })
 return (time,c)=>{
  const active=[]
  for(const {l,bike,i,speed,phase} of lanes[+isL1()]){
   const a=l.at(0)
   if(abs(a[0]-c.x)>l.length+96||abs(a[1]-c.z)>l.length+96)continue
   const u=(phase+time*speed)%(l.length*2),s=min(u,l.length*2-u)
   const [x,z]=l.at(s),d=hypot(c.x-x,c.z-z)
   if(d<95)active.push({i,x,z,d,bike,yaw:l.heading(s)+(u>l.length?PI:0),step:time*speed*(bike?1.4:5)+phase})
  }
  active.sort((a,b)=>a.d-b.d)
  const ids=new Set(active.map(a=>a.i))
  for(const w of walkers)w.t.visible=false
  for(const a of active){
   const w=walkers.find(w=>w.id===a.i&&w.rider===a.bike)||walkers.find(w=>!w.t.visible&&w.rider===a.bike&&!ids.has(w.id))
   if(!w)continue
   w.id=a.i;w.t.visible=true;w.t.position.set(a.x,.073,a.z);w.t.rotation.y=a.yaw
   const u=sin(a.step)*.42
   if(w.rider){w.limbs[0].rotation.x=-.52+u;w.limbs[2].rotation.x=-.52-u}
   else w.limbs.forEach((m,j)=>m.rotation.x=j===1||j===2?-u:u)
  }
 }
}
// Spatial index for keeping older decorative trees clear of the new paths and playing fields.
function pathClearance(data){
 const grid=new Map(),key=(x,z)=>Math.floor(x/16)*10000+Math.floor(z/16)
 function insert(ps,test){
  const xs=ps.map(p=>p[0]),zs=ps.map(p=>p[1])
  for(let x=min(...xs)-2;x<max(...xs)+18;x+=16)for(let z=min(...zs)-2;z<max(...zs)+18;z+=16){
   const id=key(x,z)
   if(!grid.has(id))grid.set(id,[])
   grid.get(id).push(test)
  }
 }
 for(const [p,cycle]of data.paths)for(let j=1;j<p.length;j++){
  const [a,b]=p[j-1],dx=p[j][0]-a,dz=p[j][1]-b
  insert([p[j-1],p[j]],(x,z)=>{
   const t=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1),0,1)
   return hypot(x-a-dx*t,z-b-dz*t)<(cycle?1.81:1.29)
  })
 }
 for(const [p]of data.fields)insert(p,(x,z)=>{
  let inside=false
  for(let j=1;j<p.length;j++){
   const [a,b]=p[j-1],[u,v]=p[j]
   if((b>z)!==(v>z)&&x<a+(u-a)*(z-b)/(v-b))inside=!inside
  }
  return inside
 })
 return (x,z)=>grid.get(key(x,z))?.some(test=>test(x,z))
}
const busyGround=neighbourhood.map(pathClearance)
