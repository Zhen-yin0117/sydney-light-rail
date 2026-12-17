// A separate clock keeps the harbour alive while the sightseeing camera is parked.
const cityMotion=(()=>{
 const ivory='#fff9ec'
 const animateParks=parkTraffic()
 let clock=0
 const routes=life.flows.map(([west,name,p],id)=>{
  const path=track(p),count=Math.ceil(path.length/58)
  const xs=p.map(a=>a[0]),zs=p.map(a=>a[1])
  return {west,name,path,count,id,speed:R(5.6,10),lo:min(...xs),hi:max(...xs),top:min(...zs),bottom:max(...zs)}
 })
 const fleet=Array.from({length:56},(_,i)=>{
  const bus=i>=51
  const f=vehicle(0,0,0,bus?'#a9dcea':pick(['#e7e1d8','#b63c37','#95baca','#faf7eb','#384451','#527477']),bus,scene)
  for(let side of [-1,1])box(f,side*(bus?.78:.6),.7,bus?5.93:2.31,.41,.15,.08,glow)
  batch(f)
  f.traverse(o=>{
   if(!o.isMesh)return
   o.material=o.material.clone()
   o.userData.baseOpacity=o.material.opacity
   o.userData.blended=o.material.transparent
  })
  return f
 })
 function drive(c){
  const nearby=[]
  for(const r of routes){
   if(!!r.west!==isL1()||c.x<r.lo-180||c.x>r.hi+180||c.z<r.top-180||c.z>r.bottom+180)continue
   const {path,count,id}=r
   for(let i=0;i<count;i++){
    const s=((clock*r.speed+(i+id*.618)*path.length/count)%path.length)
    const [x,z]=path.at(s)
    if(hypot(x-c.x,z-c.z)>175)continue
    const bus=r.name.includes('Busway')||(/Anzac Parade|Alison Road|High Street/.test(r.name)&&(id+i)%7===0)
    nearby.push({key:id+','+i,x,z,s,path,bus,dist:hypot(x-c.x,z-c.z)})
   }
  }
  nearby.sort((a,b)=>a.dist-b.dist)
  const wanted=new Set(nearby.map(a=>a.key))
  for(const f of fleet)f.visible=false
  for(const {key,x,z,s,path,bus} of nearby){
    const f=fleet.find(v=>v.userData.key===key)||fleet.find((v,j)=>bus===(j>=51)&&!v.visible&&!wanted.has(v.userData.key))
    if(!f)continue
    f.userData.key=key
    f.visible=true;f.position.set(x,0,z);f.rotation.y=path.heading(s)
    const fade=min(1,s/7,(path.length-s)/7)
    if(f.userData.fade!==fade)f.traverse(o=>{
     if(!o.isMesh)return
     const m=o.material,blend=o.userData.blended||fade<1
     if(m.transparent!==blend){m.transparent=blend;m.needsUpdate=true}
     m.opacity=fade*o.userData.baseOpacity
    })
    f.userData.fade=fade
  }
 }
 const port=group(inner),boats=[],walkers=[],flock=[]
 const pier=group(port)
 for(const [x,z,X,Z] of [[-725,-64,-705,85],[-704,85,-659,192],[-656,194,-567,250],[-487,188,-449,3],[-772,-84,-410.54,-9.77]]){
  const d=hypot(X-x,Z-z),a=atan2(X-x,Z-z),high=d>300
  const lane=group(port,x,high?7.77:.51,z,a)
  for(let i=0;i<Math.round(d/18);i++){
   let side=i%2?1:-1
   const w=pedestrian(lane,high?side*R(2.6,5.9):.3+side*R(.45,1.02),0,side>0?0:PI,null)
   walkers.push({...w,d,side,phase:R(0,d),speed:R(.96,1.54)})
  }
  if(high)continue
  const seats=group(pier,x,.51,z,a)
  for(let j=6;j<d-5;j+=12){
   const f=group(seats,1.97,0,j)
   for(let k=0;k<4;k++)box(f,k*.115,.46,0,.1,.085,2.15,'#a16542')
   for(let k of [-1,1])box(f,.17,.2,.83*k,.51,.41,.13,'#344658')
   cyl(f,1.85,.59,1,.082,1.18,'#325166')
   box(f,1.85,1.15,0,.08,.09,12,'#d4dbd6')
   if(j%24===6){
    cyl(f,1.85,3.37,1,.043,4.88,'#536874')
    box(f,1.85,4.53,1.51,.055,2.21,1,pick(['#f06042','#137e99','#e6b545']))
   }
  }
 }
 batch(pier)
 for(let i=0;i<3;i++){
  const f=group(port)
  box(f,0,.52,0,3.85,1.12,10,'#183c52')
  box(f,0,1.12,0,4,.31,10.4,'#f7edd6')
  box(f,0,1.52,0,3.71,.64,9.94,i===0?'#edb531':'#eeeeea')
  box(f,0,2.29,.62,3.35,1.14,6.9,'#305361')
  box(f,0,2.93,.62,3.74,.22,7.48,'#fcf7ec')
  cyl(f,0,3.52,.2,.065,1.15,ivory)
  for(let v of [-1,1]){
   ball(f,1.64*v,3,3,.13,.11,.12,v>0?'#49d4a6':'#ff6246')
   for(let j=-2;j<=3;j++)box(f,v*1.7,2.3,j,.09,1.1,.093,ivory)
   for(let j=0;j<19;j++)ball(f,v*(1.48+j*.26),.14,-4-j*.89,.22+j*.012,.064,.74,'#cfebe4')
  }
  batch(f);boats.push(f)
 }
 for(let i=0;i<18;i++){
  const f=group(scene),wings=[]
  ball(f,0,0,0,.13,.12,.39,ivory)
  for(const side of [-1,1]){
   const wing=group(f);wings.push(wing)
   box(wing,.32*side,0,0,.66,.055,.23,ivory)
   box(wing,.77*side,-.08,-.06,.32,.044,.17,'#435365').rotation.z=-.41*side
  }
  flock.push({f,wings})
 }
 return (dt,running,c,z)=>{
  if(running||mode===4&&!document.hidden&&!$('notes').open&&!shopDialog.open)clock+=dt*(running?rate:1)
  animateParks(clock,c);drive(c);moveFerries(clock,z)
  port.visible=isL1()&&hypot(c.x+615,c.z)<720
  if(port.visible){
   boats.forEach((f,i)=>{
    const a=clock*(i===2?.034:.041)+i*PI
    f.position.set((i===2?-564:-591)+42*sin(a),.07+.07*sin(clock*2+i),(i===2?-222:86)+83*cos(a))
    f.rotation.y=atan2(42*cos(a),-83*sin(a))
    f.rotation.z=.03*sin(clock*1.8+i)
   })
   for(const w of walkers){
    const s=(clock*w.speed+w.phase)%w.d
    w.t.position.z=w.side>0?s:w.d-s
    const swing=.43*sin(clock*5*w.speed+w.phase)
    w.limbs.forEach((g,i)=>g.rotation.x=i===1||i===2?-swing:swing)
   }
  }
  flock.forEach(({f,wings},i)=>{
   f.visible=port.visible||!isL1()&&z< -720
   if(!f.visible)return
   const a=clock*.094+i*.18+Math.floor(i/6)*1.3,r=58+i*2
   f.position.set((isL1()?-605:459)+r*sin(a),17+i*.79+3*sin(a*3),(isL1()?2:-1370)+r*cos(a))
   f.rotation.y=a+PI/2
   wings[0].rotation.z=-(wings[1].rotation.z=.16+.53*sin(clock*6+i)*max(0,sin(a*5)))
  })
 }
})()
