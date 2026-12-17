// Inner West has a separate city layer so its viaducts and cuttings need
// not share the flattened George Street model at the Central interchange.
const westWater=[]
const cbdLayer=group(scene),inner=group(scene),tiles=new Map()
for(const o of [...scene.children])if(o!==inner&&o!==cbdLayer&&o!==sky&&!o.isLight&&o!==sun.target)cbdLayer.add(o)
function tile(x,z){
 const i=Math.round(x/245),j=Math.round(z/245),key=i+','+j
 if(!tiles.has(key)){let g=group(inner);g.userData={x:i*245,z:j*245};tiles.set(key,g)}
 return tiles.get(key)
}
const tubes=[[1208,1289],[1845,2129],[2150,2499],[2583,2834],[3283,3335],[4343,5085],[7288,7591]].map(t=>t.map(d=>d+35.47))
function railHeight(x,z){
 const fade=(u)=>clamp(u,0,1)
 if(x> -170&&z>960)return 6.2*fade((z-986)/133)
 if(x< -1140&&x> -1840&&z>360)return 6.9*fade((-x-1240)/100)*fade((1770+x)/112)
 if(x< -2530&&x> -3120&&z>70)return 6.4*fade((-x-2650)/120)*fade((3100+x)/145)
 return 0
}
function innerScene(){
 const W=map.l1,p=tracks1[0],q=tracks1[1]
 function local(l,s,d=0){
  const [x,z]=l.offset(s,d)
  return group(tile(x,z),x,railHeight(...l.at(s)),z,l.heading(s))
 }
 repeatPanel(inner,-3150,-.065,1670,8400,6600,paving,930,732).rotation.x=-PI/2
 for(const poly of W.water){
  const sh=new T.Shape(poly.map(([x,z])=>new T.Vector2(x,-z)))
  const geo=new T.ShapeGeometry(sh);geo.rotateX(-PI/2)
  westWater.push(obj(inner,geo,waterShader,0,.003,0,1,1,1,0,false))
  for(let i=1;i<poly.length;i++){
   const a=poly[i-1],b=poly[i]
   if(hypot(a[0]-b[0],a[1]-b[1])<112)edge(tile(...a),a,b,1.1,.23,.57,'#bfab90',0,false)
  }
 }
 for(const poly of W.parks)block(tile(...poly[0]),poly,.014,'#a6bf83',-.056,false)
 const colors=['#465968','#dde1da','#b34d3e','#9aadaf','#f6f2e7']
 const movingRoads=new Set(life.skip)
 for(const [roadId,[ps,name,n]]of W.roads.entries())for(let i=1;i<ps.length;i++){
  const a=ps[i-1],b=ps[i],g=tile(...a),w=3.1*n+1
  edge(g,a,b,w,-.033,.02,'#869197',0,false)
  for(let v of [-1,1])edge(g,a,b,.11,-.019,.005,'#fff3d6',v*(w/2-.34),false)
  if(hypot(a[0]-b[0],a[1]-b[1])>22&&rnd()<.48&&!movingRoads.has(roadId)){
   let x=(a[0]+b[0])/2,z=(a[1]+b[1])/2
   if([p,q].every(l=>{let [u,v]=l.at(l.nearest(x,z));return hypot(x-u,z-v)>8}))vehicle(x,z,atan2(b[0]-a[0],b[1]-a[1]),pick(colors),false,g)
  }
 }
 const fronts=[],ivoryMarket='#fff0c9'
 for(let [id,poly,h,name,dist] of W.blocks){
  const [x,z]=poly[0],g=tile(x,z),s=p.nearest(x,z)
  if(id===826091625||id===16598528||id===485656099||id===1361888445)continue
  const home=s>4000&&h<11,icc=id===501890909
  if(icc)h=22
  if(id===1188776135)h=13
  if(x> -500&&z<340&&h===17)h=R(26,89)
  const style=icc?3:home?pick([2,4,5]):pick([0,1,2,3,4,5])
  block(g,poly,h,facadeColors[style][0])
  if(home)block(g,poly,.55,pick(['#ae7256','#706961','#9a604c']),h)
  let signed=false
  walls(poly,(u,v,w,r)=>{
   if(w<1.6)return
   const f=group(g,u,0,v,r),shopfront=dist<38&&s<3500&&h>4.8&&w>3
   const base=shopfront?3.52:0
   repeatPanel(f,0,(base+h)/2,.075,w,h-base,facades[style],max(1,Math.round(w/3.22)),max(1,Math.round((h-base)/3.47)))
   if(dist<43||icc||s<3200){
    box(f,0,h,.12,w,.37,.61,'#e5dace')
    if(h>9)for(let y=3.68;y<h;y+=icc?5:7.4)box(f,0,y,.18,w,.22,.59,'#e6e0d2')
    if(icc)for(let j=2;j<w;j+=5.3){
     box(f,j-w/2,h/2,1.24,.54,h,2.18,'#edf1ee',.32)
     box(f,j-w/2,15,2.23,.23,13,.15,'#99bdce').rotation.z=.27
    }
   }
   if((id===173170862||id===173175353||id===16765958)&&w>6){
    repeatPanel(f,0,h/2+.2,.26,w,h-.4,arches,max(1,Math.round(w/5.2)),1)
    for(let i=0;i<w;i+=5.2)box(f,i-w/2,h/2,.39,.52,h,.56,'#c48460')
    if(w>16&&!signed&&name){signed=true;panel(f,0,h-1.36,.82,min(w-1,26),1.7,sign(name.toUpperCase(),'#723838',ivoryMarket,11))}
   }
   if(!shopfront)return
   repeatPanel(f,0,1.76,.11,w,3.52,shop,max(1,Math.round(w/5.8)),1)
   // Recess the shop awnings along Hay Street clear of the station furniture.
   const depth=v>850&&v<1030&&u> -540&&u< -60?.56:2
   box(f,0,3.48,depth/2-.04,w,.2,depth,'#e6dbc2')
   box(f,0,3.36,depth-.03,w,.28,.13,pick(['#853c32','#2e544d',ink]))
   let [a,b]=p.at(p.nearest(u,v))
   if((a-u)*sin(r)+(b-v)*cos(r)>0)fronts.push({x:u,z:v,r,f,w,depth})
  })
 }
 for(const [x,z,title,id] of W.shops){
  let found,d=17
  for(let a of fronts){
   const t=clamp((x-a.x)*cos(a.r)-(z-a.z)*sin(a.r),1.45-a.w/2,a.w/2-1.45)
   let l=hypot(x-a.x-t*cos(a.r),z-a.z+t*sin(a.r))
   if(l<d&&!(a.used||[]).some(u=>abs(t-u)<4)){found={a,t};d=l}
  }
  if(!found)continue
  const {a,t}=found,{f,r}=a,w=min(a.w-2*abs(t),5)
  ;(a.used??=[]).push(t)
  const depth=a.depth+.09,X=a.x+t*cos(r)+depth*sin(r),Z=a.z-t*sin(r)+depth*cos(r),s=p.nearest(X,Z)
  const item={f:{r},X,Z,s,y:3.39,title,w,ref:'n'+id,road:'L1',route:1,station:stops1.reduce((a,b)=>abs(a.chain[0]-s)<abs(b.chain[0]-s)?a:b).short,style:pick(['gold','pub','navy','slim']),side:abs(sin(r))>.7?sin(r)>0?'W':'E':cos(r)>0?'N':'S'}
  storefronts.push(item)
  panel(f,t,3.39,depth,w,.79,lettering(item,w,.79))
 }
 function elm(g,h){
  if(g.position.y<1&&busyGround[1](g.position.x,g.position.z))return
  cyl(g,0,h*.38,0,.18,h*.76,'#80604a')
  ball(g,0,h*.8,0,h*.41,h*.37,h*.39,pick(['#598369','#749960','#8ca358','#627d5a']))
  ball(g,h*.19,h,0,h*.25,h*.24,h*.27,'#98ae69')
 }
 for(const [x,z]of W.trees)elm(group(tile(x,z),x,0,z),R(5,11))
 for(const [k,l]of tracks1.entries()){
  for(let s=0;s<l.length;s+=3){
   let b=min(l.length,s+3),a=l.at(s),c=l.at(b),y=railHeight(...a),end=railHeight(...c)
   const f=local(l,(s+b)/2),g=group(f)
   g.rotation.x=-atan2(end-y,b-s)
   let grass=a[0]<-1700
   box(g,0,-.17,0,3.24,.35,b-s+.09,grass?'#938d80':'#c8c4bc')
   if(grass)for(let j=-1.2;j<1.5;j+=.6)box(g,0,.021,j,2.33,.045,.18,'#645948')
   for(let v of [-1,1]){
    box(g,v*.72,.055,0,.114,.093,b-s+.07,'#3e4851')
    box(g,v*.72,.105,0,.084,.018,b-s+.07,'#c3c6bf')
   }
   if(y>.25){
    box(g,0,-.66,0,3.66,1.07,3.11,'#a69887')
    if(!stops1.some(st=>abs(st.chain[k]-s)<21))box(g,1.81,.51,0,.17,1.21,3.13,metal)
    if(s%15===0)cyl(f,0,-y/2,0,.89,y,'#b6aa9a')
   }
   rod(g,vec(0,5.54,-1.51),vec(0,5.54,1.51),.022,metal)
   const stop=stops1.some(st=>abs(st.chain[k]-s)<26)
   if(s%27===0&&!stop){
    cyl(g,2.64,3.15,0,.092,6.3,metal)
    box(g,1.19,5.93,0,3.48,.09,.11,metal)
    cyl(g,0,5.72,0,.03,.34,metal)
   }
  }
 }
 for(let s=0;s<p.length;s+=4){
  const f=local(p,s,-1.83),inTunnel=tubes.some(([a,b])=>s>=a&&s<b)
  if(inTunnel){
   const under=stops1.some(st=>abs(st.chain[0]-s)<30),w=under?8.9:5.9
   if(s<2900){box(f,0,7.39,0,2*w+.83,.14,4.9,"#a7afa6");if(s%12===0)elm(group(f,w-1.1,7.46,0),5.5)}
   box(f,0,7,0,2*w+.7,.76,4.68,'#454852')
   for(let v of [-1,1]){
    box(f,v*w,3.3,0,.42,6.6,4.86,'#59636b')
    if(s<2900)box(f,v*(w+.3),3.56,0,.26,7.1,4.98,'#b5aa96')
    if(under&&s%8===0)box(f,v*w,3.3,0,.8,6.6,.26,'#67707a')
    box(f,v*(w-.26),1.2,0,.11,.13,4.8,'#dfb24c')
    if(s%12===0)box(f,v*4.5,6.45,0,.24,.15,2.4,glow)
   }
  }else if(s>3600){
   box(f,0,-f.position.y-.043,0,17,.046,4.8,'#90a86e')
   for(let v of [-1,1]){
    if(s%12===0&&!stops1.some(st=>abs(st.chain[0]-s)<29))elm(local(p,s,v*R(9,14)-2),R(6,13))
    if(s%8===0)elm(local(p,s+R(-4,4),v*R(15,42)),R(7,16))
   }
  }
 }
 for(let st of stops1)for(let k of [0,1]){
  if(k&&[13,22].includes(st.i))continue
  const l=tracks1[k],s=st.chain[k],v=st.sd[k],f=local(l,s,3.15*v)
  if(!st.i){
   box(f,6,2,-.2,7.4,4.1,36,'#c69c76')
   box(f,4.65,4.09,0,10.3,.34,36.2,'#c8d3cf')
   for(let j=-17;j<=17;j+=4.25){
    box(f,1.67,2,j,.43,4.26,.51,'#e1c29c')
    box(f,1.67,3.67,j,.81,.46,.81,'#f1d6a9')
   }
   repeatPanel(f,2.14,2.7,0,36,5.4,arches,8,1,-PI/2)
   box(f,3.6,-3.12,0,8.65,6.26,36.35,'#c8a57d')
  }
  if(f.position.y>2)box(f,0,-f.position.y/2,0,3.22,f.position.y,36.39,"#b49c7b")
  box(f,0,.19,0,3.25,.38,36.4,'#b9afa1')
  for(let j of st.i===13?[-1,1]:[-v])box(f,j*1.3,.395,0,.36,.022,36.3,'#ffcb51')
  box(f,0,3.63,0,3.56,.21,18.5,'#47717a')
  for(let j of [-1,1]){
   box(f,j*1.69,3.64,0,.18,.29,18.55,'#c8d7d5')
   box(f,j,3.492,0,.11,.06,16,glow)
   const end=s+j*14.65,point=l.offset(end,3.15*v)
   const b=group(tile(...point),point[0],f.position.y,point[1],l.heading(end))
   b.userData.board=st.name+k+j
   stopMarker(b,st.short,st.i===0?1.95:st.short.length>13?2.67:2.32,true,!st.i)
  }
  for(let u=-8;u<=8;u+=4){
   box(f,v*.71,2,u,.22,3.25,.22,metal)
   box(f,0,3.44,u,3.37,.13,.17,metal)
   if(u<8)box(f,v*.42,.79,u+2,.55,.15,3.3,'#b57943')
  }
  for(let i=0;i<12;i++)pedestrian(f,R(-1,1),R(-14,14),R(-PI,PI),0,.39)
 }
 darlingLandmarks()
 addNeighbourhood(1)
 for(const g of tiles.values())batch(g)
}
const glow=new T.MeshBasicMaterial({color:0xffe9ad})
function darlingLandmarks(){
 const g=group(inner),ivory='#fff7dc',steel='#3c5864',teal='#357c87',slate='#345060'
 function span(x,z,X,Z){
  return [group(g,(x+X)/2,0,(z+Z)/2,atan2(X-x,Z-z)),hypot(X-x,Z-z)]
 }
 const [bridge,len]=span(-772,-84,-410.54,-9.77)
 box(bridge,0,7.38,0,14.4,.68,len,'#b68a65')
 for(let j=-7;j<=7;j++)box(bridge,j,7.735,0,.052,.025,len,'#ecce97')
 for(let side of [-1,1]){
  const f=group(bridge,side*7,0,0)
  for(let y of [4.35,7,8.86])box(f,0,y,0,.29,.24,len,y>8?teal:ivory)
  for(let j=-180;j<180;j+=6){
   box(f,0,8.25,j,.15,1.22,.15,teal)
   rod(f,vec(0,4.35,j),vec(0,7,j+3),.15,ivory)
   rod(f,vec(0,7,j+3),vec(0,4.35,j+6),.15,ivory)
   if(j%24===0){
    cyl(f,0,10.25,j,.096,5.25,steel)
    ball(f,0,13,j,.42,.61,.42,glow)
    if(abs(j+49)>38)for(let u of [-1,1])cyl(f,-side,2.2,j+u,.69,4.55,'#835e42')
   }
  }
 }
 cyl(bridge,0,2.29,-49,8.25,4.71,'#887965')
 cyl(bridge,0,4.72,-49,8.41,.51,steel)
 const tower=group(bridge,0,7.72,-49)
 cyl(tower,0,3,0,2.24,6,ivory)
 cyl(tower,0,6,0,3.64,.52,teal)
 cyl(tower,0,7.44,0,3.2,2.68,slate)
 for(let j=0;j<12;j++){
  let a=j*PI/6
  cyl(tower,3.19*sin(a),7.47,3.19*cos(a),.13,2.85,ivory)
 }
 obj(tower,new T.ConeGeometry(4.5,3.46,12),'#446e69',0,10.43,0)
 cyl(tower,0,12.83,0,.087,3.69,ivory)
 // Aquarium precinct and zoo boundaries, OSM 16598675 and 1303443734.
 for(const [id,poly] of wharf){
  const zoo=id==='1303443734',h=zoo?14:9
  block(g,poly,h,zoo?'#647965':'#28738c')
  block(g,poly,.55,zoo?'#97a798':'#dae0d7',h)
  walls(poly,(x,z,w,a)=>{
   if(w<3)return
   const f=group(g,x,0,z,a)
   box(f,0,h-.6,.21,w,.61,.64,ivory)
   for(let j=1;j<w;j+=2.6)box(f,j-w/2,h/2,.19,.28,h,.51,zoo?'#b7a275':'#b6dbe0')
  })
 }
 const aqua=group(g,-462,0,-104,-.385)
 for(let j=-2;j<=2;j++){
  const f=group(aqua,j*20,9.55,-18)
  for(let k=0;k<8;k++){
   const a=k*PI/8,b=(k+1)*PI/8
   const dx=9.85*(cos(b)-cos(a)),dy=4.6*(sin(b)-sin(a))
   box(f,9.85*cos(a)+dx/2,4.6*sin(a)+dy/2,0,hypot(dx,dy)+.1,.28,34,k%2?'#d6e3e1':'#f9f7e6').rotation.z=atan2(dy,dx)
  }
 }
 panel(aqua,0,6,1.5,31,5,sign('SEA LIFE','#04538b','#fffcde',5))
 for(let j=0;j<9;j++){
  const f=group(g,-488+j*7,14.7,-200+j*2,-.39)
  box(f,0,2,0,7.2,.42,27,'#c5cbb6').rotation.z=.42
  box(f,3.1,1.6,0,.19,3.2,27,slate)
 }
 for(let j=0;j<18;j++){
  const f=group(g,-429+j*1.39,0,-72-j*5.1)
  cyl(f,0,3,0,.18,6,'#785c42')
  ball(f,0,6.4,0,2.76,3.36,2.68,j%2?'#698355':'#89a268')
 }
 // Maritime museum: curved white vaults, dark clerestories and the wharf.
 let museum=group(g,-762,0,-176,.08)
 box(museum,0,6,0,62,12,141,'#bfc9cb')
 for(let i=-2;i<=2;i++){
  const b=group(museum,0,0,i*28),h=i===0?20:13
  box(b,0,13,0,61,5.4,27,slate)
  for(let j=0;j<22;j++){
   let arc=u=>vec(34*cos(u*PI/22),15+h*sin(u*PI/22),0),a=arc(j),c=arc(j+1),mid=a.clone().lerp(c,.5)
   box(b,mid.x,mid.y,0,a.distanceTo(c)+.21,.77,26.6,'#f9f6e8').rotation.z=atan2(c.y-a.y,c.x-a.x)
   for(let v of [-13,13])rod(b,a.clone().setZ(v),c.clone().setZ(v),.46,'#a1b2b7')
  }
  for(let j=-12;j<=12;j+=4)box(b,31,7,j,.55,14,.44,ivory)
 }
 panel(museum,31.5,9,0,54,4.3,sign('AUSTRALIAN NATIONAL MARITIME MUSEUM',slate,ivory,13),PI/2)
 box(g,-714,.7,-186,13,1.28,163,'#b68f6b')
 function hull(x,z,l,w,a,navy){
  const ship=group(g,x,.1,z,a)
  const outline=[[-w/2,-l*.5],[w/2,-l*.5],[w*.48,l*.26],[w*.3,l*.42],[0,l*.52],[-w*.3,l*.42],[-w*.48,l*.26]]
  block(ship,outline,navy?4.8:2.4,navy?'#6b818e':'#764331')
  block(ship,outline,.29,navy?'#9babb1':'#d5b681',navy?4.8:2.4)
  if(navy){
   for(let j=0;j<3;j++)box(ship,0,6.7+j*3.06,4+j*6,w-2-j*2,3.3,l*.52-j*17,'#96a8b1')
   for(let u of [-1,1]){
    cyl(ship,0,12,u*15-7,2.56,11,'#87969f')
    cyl(ship,0,17.64,u*15-7,2.63,1.4,ink)
    box(ship,0,6.54,u*43,5,3.3,6,'#8f9da4')
    for(let x of [-1,1])rod(ship,vec(x,7,u*43),vec(x,8.72,u*52),.21,steel)
   }
   cyl(ship,0,21,13,.37,27,steel)
   for(let j of [22,26,30])box(ship,0,j,13,12,.39,.47,steel)
  }else{
   for(let i=-1;i<=1;i++){
    const t=group(ship,0,2.65,i*l*.26),h=i===0?37:29
    cyl(t,0,h*.5,0,.29,h,'#9a673e')
    for(let j=0;j<4;j++)box(t,0,h*(.45+.15*j),0,19-3*j,.24,.33,ivory)
    for(let v of [-1,1])rod(t,vec(0,h,0),vec(v*w*.5,0,v*9),.054,steel)
   }
  }
 }
 hull(-664,-202,117,13,-.81,true)
 
 const sub=group(g,-682,0,-224,-.78)
 ball(sub,0,.81,0,4,3.3,42,'#2b3941')
 box(sub,0,3,-4,3,6,9,'#28353b')
 for(let a of [-3,-5])cyl(sub,0,7,a,.18,6,steel)
 hull(-681,-296,45,10,-.41,false)
 for(let j=0;j<6;j++){
  const f=group(g,-495-j*3,.15,40+j*19,1.44)
  box(f,0,.83,0,6.4,1.54,14,ivory);box(f,0,2.17,0,5,1.48,8,slate)
  box(f,0,3.1,0,5.9,.47,9,ivory);cyl(f,0,8,0,.079,16,ivory)
 }
 // Hotel curtain wall and illuminated vertical fins.
 const hotel=group(g,-773,0,187,-.13)
 box(hotel,0,58,0,38,116,54,slate)
 for(let j=0;j<4;j++){
  let f=group(hotel,0,0,0,j*PI/2),w=j%2?54:38,d=j%2?19:27
  repeatPanel(f,0,58,d+.12,w,116,facades[3],Math.round(w/3.2),34)
  for(let u=-w/2;u<=w/2;u+=3.25)box(f,u,58,d+.32,.28,116,.84,'#bbb9a8')
  for(let u of [-1,1])box(f,u*(w/2-.65),59,d+.92,.22,117,.28,glow)
  panel(f,0,110,d+1.12,20,3.8,sign('S O F I T E L',slate,ivory,5),0)
 }
 const icc=group(g,-717,22,272,-.22)
 box(icc,0,6,0,107,12,94,'#769cab')
 box(icc,0,12.58,0,113,1.26,98,ivory)
 for(let u=-51;u<52;u+=4)box(icc,u,6,-47.84,.51,12,2.92,ivory,.49)
 for(let v of [-1,1])panel(icc,54.12*v,6,0,39,7,sign('ICC   SYDNEY','#165269','#ffffff',6),v*PI/2)
 for(let j=0;j<6;j++)box(g,-684+j*9,24,428,6,3,158,'#8dabb1')
 // Tree-lined pedestrian concourse, dock fingers and waterfront lights.
 function promenade(x,z,X,Z,count){
  const [f,d]=span(x,z,X,Z)
  box(f,0,.22,0,9,.52,d,'#d0b69b')
  for(let i=0;i<count;i++){
   const u=d*((i+.5)/count-.5)
   cyl(f,3,2.91,u,.095,5.63,steel)
   ball(f,3,5.78,u,.28,.46,.28,glow)
   box(f,-2,.65,u,3.7,.54,4.1,'#e1d8c1')
   cyl(f,-2,3.65,u,.26,6.26,'#866947')
   ball(f,-2,7.34,u,3.35,3.88,3.29,pick(['#66836a','#809e68','#6d955d']))
   for(let j=0;j<3;j++)pedestrian(f,R(.2,2.4),u+R(-4,4),R(-PI,PI),0,.49)
  }
 }
 promenade(-725,-64,-705,85,10);promenade(-704,85,-659,192,8)
 promenade(-656,194,-567,250,7);promenade(-487,188,-449,3,12)
 for(let j=0;j<4;j++)box(g,-688,.59,-120-j*42,43,.64,3.2,'#c49061')
 for(let j=0;j<18;j++)pedestrian(bridge,R(-5,5),R(-165,165),R(-PI,PI),0,7.75)
 for(let x of [-658,-602,-549]){
  const f=group(g,x,0,256,.1)
  for(let j=0;j<6;j++)box(f,0,j*.31,j*.74,48,.32,.81,'#c6af92')
 }
 // The ANZAC Bridge, twin concrete portal pylons with cable fans.
 const [anzac,al]=span(-1657,-126,-2319,-328)
 box(anzac,0,31,0,32,3,al,'#84939a')
 for(let side of [-1,1]){
  let f=group(anzac,0,0,side*172)
  for(let v of [-1,1]){
   rod(f,vec(v*18,0,0),vec(v*2.2,119,0),3.25,'#d7d6cc')
   for(let i=1;i<=16;i++)for(let end of [-1,1])rod(f,vec(v*(2+i*.32),117-i*2.3,0),vec(15*v,32,end*(169-i*9)),.17,ivory)
  }
  box(f,0,32,0,36,6,6,'#e5dfd2')
 }
 // The Star podium straddles the underground alignment.
 const star=group(g,-1091,0,-342,.67)
 box(star,0,15,0,132,15,162,'#c0af98')
 for(let i=0;i<4;i++){
  const a=group(star,0,0,0,i*PI/2),w=i%2?162:132,d=i%2?66:81
  repeatPanel(a,0,15,d+.15,w,14.8,facades[3],Math.round(w/3.2),4)
  for(let j=-w/2;j<w/2;j+=6)box(a,j,15,d+.9,.79,15,2.2,ivory,.48)
  for(let y of [8,22])box(a,0,y,d+.3,w+1,1,2.82,ivory)
  panel(a,0,18,d+2.5,36,6.4,sign('THE   STAR','#213448','#fff2c2',6))
 }
 for(let j of [-1,1]){
  const f=group(star,31*j,22.5,28*j)
  box(f,0,17,0,46,34,61,'#7b949b')
  for(let i=0;i<4;i++){
   const a=group(f,0,0,0,i*PI/2),w=i%2?61:46,d=i%2?23:30.5
   repeatPanel(a,0,17,d+.09,w,34,facades[1],Math.round(w/3.2),10)
   for(let y=0;y<=34;y+=3.4)box(a,0,y,d+.21,w+.8,.31,.89,ivory)
  }
 }
 // Sydney Fish Market undulating canopy.
 const fish=group(g,-1520,0,381,-.49)
 box(fish,0,8,0,178,16,103,'#698d99')
 for(let j=-51;j<=51;j++){
  const x=j*1.88,y=23+4.6*sin(j*.103)
  box(fish,x,y,0,2.17,.85,119,'#eeeadd')
  for(let i of [-1,1])box(fish,x,y-2,i*55,.55,4.2,1.04,'#bc8055')
 }
 // Central colonnade and clock face.
 const hall=group(g,-69,0,1302,-.57)
 box(hall,0,10,0,116,20,58,'#bf936b')
 for(let v of [-1,1]){
  repeatPanel(hall,0,11,29.2*v,115,17,arches,16,1,v===1?0:PI)
  for(let j=-56;j<=56;j+=7)box(hall,j,10,v*29.6,1.17,21,1.34,'#e3bb8b')
 }
 const clock=group(g,-153,0,1264,-.57)
 for(let [y,w,h]of [[28,12,56],[54,14,2],[62,11,14],[69,13,1.8],[72,9,5]])box(clock,0,y,0,w,h,w,'#d7aa7c')
 const dial=texture(256,256,c=>{
  c.translate(128,128);c.fillStyle='#fff1ce';c.beginPath();c.arc(0,0,127,0,TAU);c.fill()
  c.fillStyle=ink
  for(let j=0;j<12;j++){c.rotate(PI/6);c.fillRect(-4,-116,8,19)}
  c.rotate(.76);c.fillRect(-5,-88,10,92);c.rotate(-2);c.fillRect(-6,-60,12,65)
 },false)
 for(let j=0;j<4;j++)panel(group(clock,0,0,0,j*PI/2),0,61,5.61,8,8,dial)
 for(let j=-4;j<=4;j++){
  const f=group(g,20+j*5.3,0,1380+j*3.36,-.57)
  box(f,0,.35,0,3.7,.67,162,'#948b7c')
  for(let d of [-.72,.72])box(f,d,.73,0,.17,.15,162,metal)
  if(j%2===0){
   box(f,0,5.9,0,5,.41,133,'#b4c0bc')
   for(let u=-60;u<=60;u+=12)cyl(f,0,3,u,.14,6,steel)
  }
 }
 // Low masonry viaduct and terminus marker at Dulwich Hill.
 const end=tracks1[0],[ex,ez]=end.at(end.length),terminal=group(g,ex,0,ez,end.heading(end.length))
 box(terminal,0,.84,.23,2.42,.31,.49,red)
 for(let v of [-1,1])box(terminal,.84*v,.49,.26,.22,.96,.47,ivory)
 for(let j=0;j<3;j++){
  box(terminal,0,.17,12+5*j,174,.36,4.72,'#84847b')
  for(let d of [-.72,.72])box(terminal,0,.42,12+5*j+d,174,.14,.13,metal)
 }
 batch(g)
}
innerScene()
inner.visible=false
