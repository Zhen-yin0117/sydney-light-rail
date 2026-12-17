// Eastern suburbs. Distances refer to the southbound OSM centreline.
function buildL2(){
 const line=rails[0],near=(x,z)=>line.nearest(x,z)
 function local(s,d=0){
  const [x,z]=line.offset(s,d)
  return group(district(z),x,0,z,line.heading(s))
 }
 for(const p of map.groves)block(district(p[0][1]),p,.008,pick(['#aaba80','#b5c98b','#adc48a']),-.032,false)
 for(const [ps,name,n] of map.eastRoads){
  for(let i=1;i<ps.length;i++){
   let a=ps[i-1],b=ps[i],g=district(a[1])
   if(near(...a)<3120||name==='South Dowling Street'&&near(...a)<4240)continue
   edge(g,a,b,n*3.2+1,-.016,.016,'#859199',0,false)
   for(let d of [-1,1])edge(g,a,b,.13,.001,.004,'#ffefcf',d*n*1.51,false)
  }
 }
 // A small shared set of shop interiors keeps the draw calls bounded.
 const shopWindows=['grocer','cafe','services','bakery'].map((kind,m)=>texture(512,384,(c,w,h)=>{
  function rect(x,y,a,b,col){c.fillStyle=col;c.fillRect(x,y,a,b)}
  const accent=['#567863','#9d5234','#527482','#b97b43'][m]
  rect(0,0,w,h,'#25353c')
  for(let i=0;i<19;i++)rect(28*i,0,2,h,'#4d5653')
  if(m===0||m===3){
   for(let j=0;j<4;j++){
    const y=111+j*68
    for(let k=0;k<17;k++){
     let x=k*30+4,H=29+(k*17+j*13)%21
     if(!m){
      rect(x,y-H,25,H,['#b1553d','#deb65b','#618476','#d6ceab','#aa6244'][(k+j)%5])
      rect(x+3,y-H+6,19,10,'#f7e3b2')
     }else{
      c.beginPath();c.ellipse(x+13,y-14,14,11,-.6,0,TAU);c.fillStyle=k%2?'#cb8849':'#e9bb70';c.fill()
      rect(x+11,y-20,3,12,'#fff4b4')
     }
    }
    rect(0,y,w,9,'#ac7547');rect(0,y+8,w,3,'#fbdda2')
   }
  }else{
   for(let k=0;k<3;k++){
    let x=20+k*166
    rect(x,54,137,120,'#cda570');rect(x+6,60,125,108,m===1?'#303938':'#dad8c1')
    for(let j=0;j<7;j++)rect(x+16,76+12*j,68+j%3*14,4,m===1?'#f4e7cb':accent)
    rect(x+60,0,3,36,'#151e26');rect(x+37,33,48,14,'#ffda84')
    rect(x+14,222,115,9,'#d6ab74');rect(x+60,230,9,114,'#473d31')
    for(let s of [0,90]){rect(x+s,254,49,8,accent);rect(x+s+22,260,6,87,'#b5a27e')}
   }
  }
  rect(0,13,w,5,'#ffe9ac');rect(0,349,w,35,accent)
  for(let i=0;i<3;i++){c.beginPath();c.moveTo(170*i,0);c.lineTo(170*i+109,0);c.lineTo(170*i-12,h);c.lineTo(170*i-85,h);c.fillStyle='#d0f4ff22';c.fill()}
 },false))
 const faces=[]
 const locationAt=(x,z)=>{
  let best={dist:Infinity}
  for(let l of [tracks2[0],tracks3[0]]){
   const s=l.nearest(x,z),[u,v]=l.at(s),dist=hypot(u-x,v-z)
   if(dist<best.dist)best={s,u,v,dist,third:l===tracks3[0]}
  }
  return best
 }
 for(let [p,h,name] of map.eastBuildings){
  const g=district(p[0][1]),{s,third,dist:range}=locationAt(...p[0]),small=h<12&&(s<4200||third&&s>5900||s>8000)
  const style=small?pick([2,4,5]):pick([0,1,2,3,4])
  block(g,p,h,facadeColors[style][0])
  walls(p,(x,z,w,r)=>{
   if(w<1.4)return
   const {u,v,dist}=locationAt(x,z)
   if(dist>148)return
   const f=group(g,x,0,z,r),street=dist<46&&h>3.5&&w>2.6
   const base=street?3.26:0
   repeatPanel(f,0,(base+h)/2,.035,w,h-base,facades[style],max(1,Math.round(w/3.2)),max(1,Math.round((h-base)/3.45)))
   if(dist>85)return
   box(f,0,h,.02,w+.11,.34,.32,small?'#f7e3c8':'#e7e5d9')
   if(dist<65&&w>3.6){
    const bays=min(8,Math.ceil(w/5)),pitch=w/bays
    for(let j=0;j<=bays;j++)box(f,-w/2+j*pitch,h*.5,.09,.17,h,.24,style===5?'#c7ae91':'#eee9db')
    if(h>7)for(let y=3.6;y<h-.8;y+=3.6){
     box(f,0,y,.19,w,.17,.46,'#e0d7c6')
     if(h>10&&dist<42&&style!==0&&style!==3){
      box(f,0,y+.06,.61,w,.21,1.25,'#efebdf')
      box(f,0,y+.6,1.14,w,.93,.07,'#708c95')
      box(f,0,y+1.1,1.14,w,.065,.11,ink)
      for(let j=0;j<=bays;j++)box(f,-w/2+j*pitch,y+.6,1.14,.09,1.09,.12,'#c0c5c0')
     }
    }
    if(h>10&&w>8){
     box(f,0,h+.62,-2.4,3.2,1.24,2.66,'#b1b9b9')
     for(let j of [-.8,.8])cyl(f,j,h+1.29,-2.4,.57,.17,metal)
    }
   }
   if(!street)return
   repeatPanel(f,0,1.6,.06,w,3.2,small?shop:lobby,max(1,Math.round(w/5)),1)
   box(f,0,3.24,.59,w,.18,1.32,'#ebdfca')
   const trim=pick(['#356064','#a1533c','#323e47','#85623c'])
   box(f,0,3.1,1.22,w,.3,.12,trim)
   for(let t of [-1,1])box(f,t*(w/2-.13),1.57,.13,.23,3.14,.29,'#eee4ca')
   if(dist<34&&w>3&&w<26&&rnd()<.66){
    for(let i=0;i<Math.ceil(w/.46);i++){
     let step=w/Math.ceil(w/.46)
     box(f,(i+.5)*step-w/2,2.93,1.68,step,.09,1.15,i%2?trim:'#ffe8bc').rotation.x=.34
     box(f,(i+.5)*step-w/2,2.65,2.21,step,.23,.07,i%2?trim:'#ffe8bc')
    }
   }
   if(small&&h>5){
    box(f,0,3.78,.99,w,.07,.07,ink)
    for(let j=.14;j<w;j+=.39)box(f,j-w/2,3.53,.99,.033,.58,.034,ink)
    box(f,0,h-.44,.2,w,.14,.36,cream)
   }
   if((u-x)*sin(r)+(v-z)*cos(r)>0)faces.push({x,z,f,w,r,trim})
  })
 }
 for(let [x,z,name,id] of map.eastShops){
  let best=19,face,at
  for(let a of faces){
   const t=clamp((x-a.x)*cos(a.r)-(z-a.z)*sin(a.r),-a.w*.5+1.3,a.w*.5-1.3)
   let d=hypot(x-a.x-t*cos(a.r),z-a.z+t*sin(a.r))
   if(d<best&&!(a.used||[]).some(q=>abs(q-t)<3.9)){best=d;face=a;at=t}
  }
  if(!face)continue
  const {f,w,trim,r}=face,W=min(4.9,w-.08,w-2*abs(at))
  ;(face.used??=[]).push(at)
  const X=face.x+at*cos(r)+1.42*sin(r),Z=face.z-at*sin(r)+1.42*cos(r)
  const {s,third,u,v}=locationAt(X,Z)
  const list=third?stops3:stops2,station=list.reduce((a,b)=>abs(a.chain[0]-s)<abs(b.chain[0]-s)?a:b)
  const style=/hotel|bar|pub/i.test(name)?'pub':pick(['gold','navy','dark','luxe','porcelain','slim'])
  const entry={X,Z,s,y:3.23,w:W,style,title:name,ref:'n'+id,f:{r},route:s<map.fork[0]?0:third?3:2,
   road:s<4200?'Surry Hills':third?'L3 · Kingsford':'L2 · Randwick',station:station.short,
   side:abs(X-u)>abs(Z-v)?(X>u?'E':'W'):(Z>v?'S':'N')}
  storefronts.push(entry)
  const kind=/market|grocer|foodworks|mart|pharmacy|7-eleven/i.test(name)?0:/bake|bread|pastry|cake/i.test(name)?3:/hair|salon|massage|bank|interior|realty/i.test(name)?2:1
  const windowFrame=group(f,at,0,.32)
  const sw=(W-1.13)/2
  box(windowFrame,0,1.4,0,W,2.8,.29,'#35444a')
  for(let j of [-1,1]){
   panel(windowFrame,j*(sw+1.08)/2,1.47,.16,sw-.045,2.35,shopWindows[kind])
   box(windowFrame,j*.53,1.42,.18,.068,2.76,.09,trim)
   box(windowFrame,j*.1,1.23,.21,.041,.57,.08,'#d0b97e')
   box(windowFrame,j*(sw+1.1)/2,.29,.2,sw,.12,.24,'#d1b590')
  }
  box(windowFrame,0,.08,.23,1.09,.12,.42,'#c6c0b6')
  const paint='#'+typeStyles[style][0]
  box(f,at,3.23,1.32,W,.78,.16,paint)
  panel(f,at,3.23,1.42,W,.75,lettering(entry,W,.75))
  const blade=group(f,at-W*.43,4.35,.94,PI/2),board=lettering(entry,1.85,.62,true)
  box(blade,0,0,0,1.86,.64,.14,paint)
  for(let side of [-1,1])panel(blade,0,0,side*.08,1.85,.62,board,side<0?PI:0)
  const table=group(f,at+W*.37,0,2.15)
  box(table,0,.42,0,.57,.84,.55,'#825138')
  ball(table,0,.97,0,.48,.47,.43,'#57855a')
  if(W>3.4){
   const m=group(f,at-1,0,2.41,.42)
   for(let side of [-1,1])box(m,0,.54,.22*side,.78,1.14,.08,'#b48a52').rotation.x=-side*.3
   box(m,0,.58,.28,.68,.97,.05,ink).rotation.x=-.3
   for(let j=0;j<5;j++)box(m,0,.85-.13*j,.25+.04*j,.49-j%3*.08,.023,.03,cream)
  }
 }
 function gum(g,x,z,h){
  if(busyGround[0](g.position.x+x,g.position.z+z))return
  let c=pick(['#66885c','#78975a','#60806d','#8ba76c','#517963'])
  cyl(g,x,h*.34,z,.19,h*.68,'#957b62')
  ball(g,x,h*.77,z,h*.36,h*.34,h*.33,c)
  ball(g,x+h*.21,h*.9,z-.53,h*.24,h*.27,h*.28,'#94b46d')
  ball(g,x-h*.19,h*.66,z+.83,h*.22,h*.26,h*.22,c)
 }
 for(let [x,z,a,bus] of life.parked)vehicle(x,z,a,bus?'#b2e4ef':pick(['#e3e6df','#c14238','#364858','#9dbccc','#43484d','#f9f5e6']),bus,district(z))
 for(let [x,z,r,type]of map.curb){
  const g=group(streetLayer(z),x,0,z,r)
  if(type==='tree')gum(g,0,0,R(5,10))
  if(type==='lamp'){
   cyl(g,0,3.26,0,.086,6.52,metal)
   box(g,.66,6.47,0,1.4,.1,.14,metal)
   box(g,1.26,6.4,0,.84,.13,.41,'#fff1c3')
  }
  if(type==='seat'){
   for(let t=-1;t<=1;t++)box(g,t*.19,.51,0,.16,.11,1.94,'#b67b48')
   for(let d of [-.72,.72])box(g,0,.24,d,.43,.5,.09,metal)
   cyl(g,.14,.54,1.55,.31,1.08,'#385961')
   cyl(g,.14,1.06,1.55,.34,.09,ink)
  }
  if(type==='people'||type==='seat')pedestrian(g,.4,-1.1,R(-PI,PI),0)
 }
 for(let [x,z] of map.eastTrees)gum(district(z),x,z,R(6,13))
 for(let s=3230;s<8480;s+=R(11,18)){
  if(s>5390&&s<5940)continue
  if(s>4140&&s<4640||stations.some(st=>abs(st.chain[0]-s)<43))continue
  const green=s>4640&&s<7900
  for(let v of [-1,1]){
   const d=v>0?(green?9:7.6):(green?-12:-10.6)
   if(green||rnd()<.46)gum(local(s,d),0,0,R(5,green?12:8))
   if(green&&s<7200){
    for(let j=0;j<4;j++)gum(local(s+R(-7,7),v*R(23,114)),0,0,R(8,18))
   }else if(!green){
    const [x,z]=line.offset(s,d*.82)
    pedestrian(district(z),x,z,line.heading(s),0)
   }
  }
 }
 for(let s=4640;s<7910;s+=6){
  const f=local(s,-1.85)
  box(f,0,-.017,0,12,.025,6.4,'#a3b675',0,false)
  if(s<7210)box(f,0,-.022,0,290,.009,7.7,'#b0c687',0,false)
  if(s>5460&&s<5750||stations.some(st=>abs(st.chain[0]-s)<53))continue
  for(let d of [-4.6,4.6]){
   box(f,d,.14,0,.3,.28,6.2,'#cbc6af')
   cyl(f,d,.71,0,.054,1.42,metal)
   for(let y of [.62,1.26])box(f,d,y,0,.07,.075,6.1,metal)
  }
 }
 // Moore Park cut-and-cover tunnel, with a light strip along each walkway.
 const light=new T.MeshBasicMaterial({color:0xfff2c5})
 for(let s=4266;s<4623;s+=3){
  const f=local(s+1.5,-1.85)
  box(f,0,-.006,0,11.5,.012,3.4,"#63656a",0,false)
  box(f,0,6.65,0,12.7,.78,3.36,'#424f58')
  for(let v of [-1,1]){
   box(f,5.8*v,3.2,0,.56,6.5,3.4,'#596674')
   box(f,5.41*v,3.12,0,.16,6.27,.17,'#394653')
   box(f,5.4*v,1.35,0,.17,.17,3.36,'#e8b35f')
   box(f,4.92*v,.31,0,1.24,.61,3.4,'#92918b')
   if((s-4266)%9===0)box(f,4.75*v,5.88,0,.29,.18,2.5,light)
  }
 }
 for(let s of [4266,4623]){
  const f=local(s,-1.85)
  box(f,0,7.1,0,17,1.69,1.26,'#c7c2b5')
  for(let v of [-1,1]){
   box(f,v*7,3.2,0,3,6.4,1.25,'#d7d0bf')
   box(f,v*6.1,3.2,0,.44,6.4,1.32,'#dda345')
  }
 }
 for(let s=4180;s<4234;s+=3)for(let v of [-1,1]){
  const f=local(s,v>0?3.4:-7)
  box(f,0,.48,0,.52,.96,3.12,'#dad5cd')
  box(f,0,1.32,0,.11,.89,.11,metal)
  box(f,0,1.73,0,.09,.09,3.15,metal)
 }
 // White running rails along the racecourse, university banners and terminus.
 for(let s=6530;s<7870;s+=5){
  let f=local(s,-17)
  for(let y of [.68,1.33])box(f,0,y,0,.12,.12,5.28,'#fffbe3')
  cyl(f,0,.68,0,.068,1.36,'#fcf5dc')
 }
 for(let s=7970;s<8120;s+=18){
  let f=local(s,-11)
  cyl(f,0,3,0,.084,6,metal)
  box(f,0,4.57,0,.11,2.55,1.24,'#ffcd31')
  panel(f,.065,4.56,0,1.14,.42,sign('UNSW','#ffcd31','#161e26',3),PI/2)
 }
 // Furnish the space between the two terminal platforms.
 const terminal=stops3.at(-1),p3=tracks3[0]
 for(const offset of [-24,-12,0,12,24]){
  const s=terminal.chain[0]+offset,[x,z]=p3.offset(s,-13.3)
  const garden=group(district(z),x,0,z,p3.heading(s))
  box(garden,0,.255,0,3.55,.51,6.2,'#d0c3ae')
  box(garden,0,.52,0,3.25,.08,5.89,'#72895b')
  gum(garden,0,0,R(6,9))
  for(let v of [-1,1]){
   box(garden,v*1.9,.5,0,.54,.14,4.21,'#ae7440')
   for(let j of [-1.9,1.9])ball(garden,.1,.85,j,.9,.58,.88,'#739659')
   pedestrian(garden,v*2.9,R(-2,2),R(-PI,PI),0)
  }
 }
 // Anzac Parade median and pedestrian refuges
 for(let k of [0,1]){
  const p=tracks3[k]
  for(let s=k?0:5850;s<(k?p.length-5850:p.length);s+=4){
   let [x,z]=p.offset(s,1.86)
   if(stops3.slice(10).some(st=>abs(st.chain[k]-s)<48))continue
   const g=group(district(z),x,0,z,p.heading(s))
   box(g,0,.103,0,.49,.2,4.17,'#c6c0ae')
   if(Math.round(s/4)%4===0){
    box(g,0,.54,0,.14,.96,.15,'#dfc892')
    box(g,0,.94,0,.16,.15,.17,'#fffbe3')
   }
  }
 }
 for(let st of [...stops2.slice(8),...stops3.slice(10)]){
  const p=stops3.includes(st)?tracks3[0]:line
  for(let signSide of [-1,1]){
   const s=st.chain[0]+signSide*45
   if(s>p.length)continue
   const [x,z]=p.offset(s,-1.8),g=group(district(z),x,0,z,p.heading(s))
   for(let j=-9;j<=9;j++)box(g,j*1.15,.042,0,.49,.01,3.26,'#fffbee',0,false)
   for(let v of [-1,1]){
    const b=group(g,v*9.28,0,signSide*2.6,signSide<0?PI:0)
    cyl(b,0,2.21,0,.089,4.42,metal)
    box(b,0,3.76,.14,.47,1.39,.33,ink)
    for(let j=0;j<3;j++)cyl(b,0,4.18-j*.42,.34,.146,.07,j===0?'#f04b38':'#2a3737').rotation.x=PI/2
   }
  }
 }
 for(let d of [0,-7.46]){
  let f=local(line.length,d)
  box(f,0,.69,0,2.6,.46,.49,red)
  for(let j of [-.81,.81])box(f,j,.48,0,.26,.96,.53,'#fff7e3')
 }
}
