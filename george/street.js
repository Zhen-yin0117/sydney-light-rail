const shadow=texture(128,128,(c,w,h)=>{
 let r=c.createRadialGradient(64,64,1,64,64,64)
 r.addColorStop(0,'#251d2dbe');r.addColorStop(.57,'#261e2f60');r.addColorStop(1,'#38324700')
 c.fillStyle=r;c.fillRect(0,0,w,h)
},false);shadow.transparent=true;shadow.depthWrite=false
function shade(g,x,y,z,w,d){let s=panel(g,x,y,z,w,d,shadow);s.rotation.x=-PI/2;return s}
const tactile=texture(128,128,(c,w,h)=>{
 c.fillStyle='#eae4d5';c.fillRect(0,0,w,h)
 for(let x=8;x<128;x+=16)for(let y=8;y<128;y+=16){c.fillStyle='#aba79e';c.fillRect(x-5,y-4,10,9);c.fillStyle='#fffaec';c.fillRect(x-4,y-5,8,7)}
})
const station='#a09a93',dark='#2a3541'
const timetable=texture(256,384,c=>{
 c.fillStyle='#f6f4e7';c.fillRect(0,0,256,384);c.fillStyle='#c61e35';c.fillRect(0,0,256,49)
 c.fillStyle='white';c.font='bold 27px Arial';c.fillText('L   Light Rail',11,34)
 for(let i=0;i<11;i++){
 const y=i*26+72
 c.fillStyle='#d62d43';c.fillRect(25,y,5,26);c.beginPath();c.arc(27,y,7,0,TAU);c.fill()
 c.fillStyle='#364658';c.fillRect(47,y-5,52+(i*27)%64,7);c.fillRect(198,y-5,33,7)
 }
},false)
// Keep poles, trees and shelters in separate batches, so that they can
// be excluded from the close-up camera without hiding architecture.
const fixtures=new Map()
function streetLayer(z){
 const idx=Math.floor((z+60)/120)
 if(!fixtures.has(idx))fixtures.set(idx,group(scene))
 return fixtures.get(idx)
}
function buildStop(st){
 const {name,island,platform,roofs}=st,platformGroup=district(st.z)
 const C=(k,z,d)=>rails[k].x(z)+(k?-1:1)*(island?-1:1)*d*sqrt(1+Math.pow((rails[k].x(z+1)-rails[k].x(z-1))/2,2))
 for(let k of [0,1]){
 let g=platformGroup
 const {low,high}=platform[k]
 for(let a=low;a<high;){
 let b=min(a+1.55,high),z=(a+b)/2,H=.326*min(1,(z-low)/3,(high-z)/3)
 if(!island)edge(g,[C(k,a,3.05),a],[C(k,b,3.05),b],3.32,H/2,H,station,0,false)
 else if(!k)block(g,[[C(0,a,1.39),a],[C(1,a,1.39),a],[C(1,b+.01,1.39),b+.01],[C(0,b+.01,1.39),b+.01]],H,station,0,false)
 edge(g,[C(k,a,1.83),a],[C(k,b,1.83),b],.53,H+.011,.019,tactile,0,false)
 edge(g,[C(k,a,1.485),a],[C(k,b,1.485),b],.092,H+.01,.02,'#ffca45',0,false)
 edge(g,[C(k,a,1.416),a],[C(k,b,1.416),b],.04,H+.01,.02,ink,0,false)
 a=b
 }
 if(island&&k)continue
 g=streetLayer(st.z)
 let r=roofs[k],z1=min(...r.map(p=>p[1])),z2=max(...r.map(p=>p[1]))
 block(g,r,.145,dark,3.46)
 for(let j=1;j<r.length;j++)edge(g,r[j-1],r[j],.075,3.51,.125,'#899797')
 const X=(z,d)=>island?midX(z):C(k,z,d)
 for(let z=z1+1.2;z<z2;z+=5.22){
 const f=group(g,X(z,4.08),0,z,tangent(z)+(k?PI:0))
 box(f,0,1.88,0,.26,3.17,.51,metal);box(f,0,.48,0,.32,.31,.58,dark)
 box(f,0,3.33,0,island?3.7:2.85,.23,.3,dark)
 for(let s of [-1,1]){
 box(f,s*.139,1.58,0,.031,1.28,.47,'#8f999a')
 box(f,s*.162,1.17,0,.027,.27,.21,red)
 if(island||s<0)box(f,s*.86,3.354,1.27,.12,.041,2.08,'#fff4ca')
 }
 if(z+4.5<z2){
 const bench=group(g,X(z+2.51,3.71),.31,z+2.51,tangent(z)+(k?PI:0))
 for(let j=-2;j<=2;j++)box(bench,j*.123,.448,0,.112,.083,3.1,'#a56e43')
 for(let j of [-1.29,0,1.29]){
 box(bench,0,.225,j,.43,.414,.086,metal)
 rod(bench,vec(-.24,.457,j),vec(-.24,.66,j),.025,dark)
 rod(bench,vec(-.24,.66,j),vec(.19,.66,j),.025,dark)
 }
 }
 }
 for(let z of [z1+.28,z2-.28]){
 let board=group(g,X(z,3.02),2.97,z,tangent(z))
 board.userData.board="LED"+name+k+Math.sign(z-(z1+z2)/2)
 box(board,0,0,0,2.55,.54,.156,ink)
 for(let d of [-1,1])box(board,d*.52,.37375,0,.048,.2075,.064,metal)
 for(let s of [-1,1])panel(board,0,0,.084*s,2.48,.46,sign((island?s===1:k)?'L2 · L3  Circular Quay':s>0?'L3   Kingsford':'L2   Randwick','#172330','#ffc757',6),s<0?PI:0)
 }
 for(let z of [low+5.6,high-5.6]){
 const f=group(g,X(z,2.91),.325,z,tangent(z))
 f.userData.board=name+k+Math.sign(z-st.z)
 stopMarker(f,name,island?2.92:name==='QVB'?1.52:2.18)
 }
 let kiosk=group(g,X(z1-1.65,3.8),.32,z1-1.65,tangent(z1))
 box(kiosk,0,1.04,0,.83,2.08,.14,metal)
 for(let s of [-1,1])panel(kiosk,0,1.3,s*.08,.77,1.23,timetable,s>0?0:PI)
 if(!island)for(let b of [high-11,low+10]){
 let tub=group(g,C(k,b,4.22),0,b,tangent(b))
 box(tub,0,.578,0,.71,.52,2.45,'#554e4c')
 for(let i=-3;i<=3;i++)ball(tub,0,.92,i*.29,.32,.26,.3,pick(['#638557','#53784d','#8aab53']))
 }
 }
}
stations.filter(st=>!st.extended).forEach(buildStop)
// South of Town Hall, suspended contact wire and transverse support ropes.
for(let z=325;z<1075;z+=6){
 const g=streetLayer(z)
 for(let r of rails)rod(g,vec(r.x(z),5.57,z),vec(r.x(z+6),5.57,z+6),.021,'#3c454c')
 if((z-325)%30===0&&!nearRoad(z,7)){
 let l=rails[1].x(z)-6.9,r=rails[0].x(z)+6.9
 for(let x of [l,r])cyl(g,x,3.73,z,.096,7.46,metal)
 rod(g,vec(l,6.65,z),vec(r,6.65,z),.021,ink)
 for(let t of rails){
 let x=t.x(z)
 rod(g,vec(x,5.57,z),vec(x,6.65,z),.021,ink)
 rod(g,vec(x,5.6,z),vec(x+1.52,6.65,z),.017,metal)
 cyl(g,x,6.35,z,.059,.22,dark)
 }
 }
}
const leaves=['#547646','#74954f','#83a955','#a6b950','#95b34d','#b2c764','#437654']
function tree(x,z,s){
 let t=group(streetLayer(z),x,0,z);t.scale.setScalar(s);shade(t,0,.035,0,5.6,4.6)
 box(t,0,.014,0,1.5,.062,1.5,metal)
 cyl(t,0,2.4,0,.159,4.8,'#66523d')
 for(let j=0;j<5;j++){
 let a=j*2.41
 rod(t,vec(0,2.22+j*.24,0),vec(1.28*cos(a),4.1+j*.28,1.28*sin(a)),.087,'#624d40')
 ball(t,1.27*cos(a),4.75+j*.27,1.27*sin(a),1.52,1.48,1.46,leaves[j])
 }
 for(let j=0;j<15;j++){
 let a=j*2.41,y=R(4.18,7.4),r=R(.6,2.38)*min(1,8.33-y)
 ball(t,r*cos(a),y,r*sin(a),R(.74,1.32),R(.63,1.22),R(.59,1.35),pick(y>6?leaves.slice(2,6):leaves))
 }
}
for(let [x,z] of map.trees)if(z>-960&&z<1050&&abs(x-midX(z))<52&&abs(x-rails[0].x(z))>3.32&&abs(x-rails[1].x(z))>3.32)tree(x,z,R(.71,1.03))
const banners=[sign('SYDNEY','#1661a0','#edf6ed',4),sign('SYDNEY','#bd2155','#fff6eb',4)]
for(let [k,path] of rails.entries()){
 let s=k?-1:1;
 for(let z=-944;z<1055;z+=24){
 if(nearRoad(z)||widthAt(z,k)<6.2||stations.some(st=>abs(st.z+41-z)<13))continue
 let t=group(streetLayer(z),path.x(z)+s*5.85,0,z);
 cyl(t,0,4.47,0,.103,8.94,'#7a8385')
 cyl(t,0,.5,0,.168,1,'#545d64')
 box(t,-s*1.21,8.4,0,2.42,.089,.084,metal)
 box(t,-s*2.09,8.36,0,.86,.145,.33,dark)
 box(t,-s*2.09,8.276,0,.79,.035,.26,'#fff8e5')
 if(!stations.some(st=>abs(st.z-z)<42)){
 let col=(z+128)%48===0?1:0
 box(t,-s*.54,5.73,0,.91,3.66,.032,col?'#bd2155':'#1661a0')
 for(let j of [-1,1])panel(t,-s*.54,5.73,j*.032,3.6,.91,banners[col],j>0?0:PI).rotateZ(-PI/2)
 }
 }
 for(let z of crossings.flatMap(z=>[z-11,z+11])){
 let t=group(streetLayer(z),path.x(z)+s*4.52,0,z)
 cyl(t,0,2,0,.083,4,metal)
 box(t,0,3.31,0,.47,1.06,.42,ink)
 for(let n of [-1,0,1])for(let j of [-1,1])cyl(t,0,3.31+n*.32,.235*j,.126,.071,n===-1?'#56e9b4':'#2f414c').rotation.x=PI/2
 }
}
// Victoria on her sandstone plinth
const statue=group(decor,-25.6,0,190.3)
for(let [y,w,h] of [[.18,4,.36],[.57,3.5,.46],[1.67,2.7,1.85],[2.66,3.09,.28]])box(statue,0,y,0,w,h,w,'#aea497')
obj(statue,new T.CylinderGeometry(.62,1,.0+1.69,10),'#354843',0,3.6,0)
ball(statue,0,4.91,0,.61,.83,.53,'#394e48');ball(statue,0,5.91,0,.32,.47,.32,'#354843');rod(statue,vec(-.84,3.62,.33),vec(-.84,5.51,.53),.051,brass)
batch(decor)
const walkerColors=['#ce4b3f','#49677d','#182c3f','#f2b657','#317872','#f3e3cb','#eee8dd','#47566f','#e88776','#829d96']
let walk=[]
function pedestrian(parent,x,z,dir,speed,base=0){
 let t=group(parent,x,base,z,dir),s=R(.91,1.11)
 t.scale.setScalar(s)
 let skin=pick(['#ecad82','#bd7354','#e6b493','#986043','#ebbd96','#784631']),coat=pick(walkerColors),pants=pick(['#384863','#36414e','#55555d','#262b36','#76655a','#648297'])
 shade(t,0,.032,0,.84,.62)
 cyl(t,0,1.08,0,.209,.64,coat).scale.z=.146
 ball(t,0,1.576,0,.146,.183,.157,skin)
 ball(t,0,1.668,-.032,.157,.129,.168,pick(['#463630','#302933','#855542','#302c2a','#c3986b']))
 cyl(t,0,1.402,0,.083,.126,skin)
 if(rnd()>.58){
 box(t,0,1.17,-.193,.31,.41,.172,pants)
 box(t,0,1.09,-.294,.252,.159,.059,'#44505b')
 for(let j of [-1,1])box(t,j*.128,1.22,0,.042,.317,.301,pants)
 }else if(!speed&&rnd()>.64){
 box(t,-.226,.663,.051,.152,.307,.271,'#bf9774')
 }
 
 let limbs=[]
 for(let j of [-1,1]){
 let a=group(t,j*.106,.818,0);limbs.push(a)
 cyl(a,0,-.363,0,.085,.741,pants);box(a,0,-.75,.053,.152,.123,.274,'#242838')
 let b=group(t,j*.231,1.31,0);limbs.push(b)
 cyl(b,0,-.16,0,.069,.352,coat);cyl(b,0,-.435,0,.059,.26,skin)
 }
 if(speed===null)return {t,limbs}
 if(speed)walk.push({t,x,z,speed,limbs,phase:R(0,6)})
}
for(let j=0;j<2;j++){
 const path=rails[j],s=j?-1:1
 for(let z=-902;z<1030;z+=R(2.6,7.3)){
 if(nearRoad(z,12))continue
 let limit=min(widthAt(z,j)-.68,9.76)
 let start=stations.some(st=>!st.island&&abs(st.z-z)<36)?5.13:3.35
 if(limit<start)continue
 pedestrian(district(z),path.x(z)+s*R(start,limit),z,R(0,TAU),0)
 }
 for(let st of stations.filter(st=>!st.extended)){
 for(let i=0;i<20;i++){
 let z=st.z-24+i*2.5+R(-.7,.7)
 let d=st.island?-R(2.16,2.76):R(2.34,3.18)
 pedestrian(district(z),path.x(z)+s*d,z,-s*PI/2+(st.island?PI:0)+R(-.78,.78),0,.327)
 }
 }
 for(let i=0;i<18;i++){
 let z=R(0,290),d=rnd()>.5?1:-1
 pedestrian(scene,s*R(5.2,7.92),z,d===1?0:PI,d*R(.85,1.55))
 }
}
function pedestrians(time,head){
 for(let w of walk){
 let z=w.z+time*w.speed
 z+=290*Math.round((head-z)/290)
 const k=w.x>0?0:1
 w.t.visible=z> -975&&z<1070&&!nearRoad(z,9)&&widthAt(z,k)>5.63
 w.t.position.z=z;w.t.position.x=rails[k].x(z)+(1-2*k)*min(abs(w.x),widthAt(z,k)-.59)
 let phase=.439*sin(time*6.3+w.phase)
 w.limbs.forEach((m,i)=>m.rotation.x=[phase,-phase,-phase,phase][i])
 }
}
const farther=group(scene)
for(let n=0;n<11;n++){
 let s=group(farther,-28.5+n*.54,0,249.6,PI/2-.13)
 box(s,0,1.24-n*.112,0,17.6,.25,.71,'#c3b39b')
}
for(let n=-4;n<=4;n++){
 let s=group(farther,-28.9+.28*n,0,249.6+2.13*n)
 cyl(s,0,6.8,0,.48,11.5,cream)
 for(let h of [1.6,2.08,11.9,12.35])cyl(s,0,h,0,.65,.34,stone)
}
let portico=group(farther,-29,0,249.6,PI/2-.13)
for(let y of [12.7,13.3,14.1])box(portico,0,y,0,20.72,.51,3.76,y===13.3?stone:cream)
for(let j=0;j<10;j++)box(portico,0,14.4+.32*j,0,20-1.98*j,.36,3.52,stone)
for(let s of [-1,1])box(portico,5.08*s,16.08,1.91,10.85,.43,.55,cream).rotation.z=-s*.312
// Waiting traffic on Park St and Market St, outside the tram envelope.
const tailLight=new T.MeshBasicMaterial({color:0xff4635})
function vehicle(x,z,a,color,bus=false,parent=farther){
 const t=group(parent,x,0,z,a),w=bus?2.46:1.86,d=bus?11.78:4.55
 shade(t,0,.024,0,w*1.54,d*1.32)
 box(t,0,.618,0,w,.74,d,color)
 box(t,0,bus?1.98:1.25,-.16,w-.12,bus?1.96:.63,bus?d-.35:d*.64,glass)
 box(t,0,bus?3.03:1.6,-.17,w-.14,.132,bus?d-.28:d*.61,color)
 for(let s of [-1,1]){
 for(let u of [-1,1]){
 cyl(t,s*(w/2-.05),.357,u*d*.325,.36,.18,'#26313b').rotation.z=PI/2
 cyl(t,s*(w/2+.056),.357,u*d*.325,.183,.018,'#b7c3c4').rotation.z=PI/2
 }
 box(t,s*w*.32,.67,d*.5,.36,.16,.056,'#fffbda')
 box(t,s*(w/2-.05),1.24,-.19,.085,.67,.105,color)
 if(bus){
 box(t,s*w*.493,1.23,0,.079,.445,d-.35,'#2288b8')
 for(let n=-4;n<=4;n++)box(t,s*w*.48,2.19,n*1.11,.085,1.5,.077,ink)
 }
 }
 if(bus)panel(t,0,2.54,d/2-.15,2.17,.46,sign('City','#182636','#ffbb55',6))
 for(let side of [-1,1])box(t,side*w*.32,.74,-d*.5,.32,.16,.056,tailLight)
 return t
}
vehicle(24,218.8,-1.73,'#b2e4ef',true)
vehicle(13.9,214.95,-1.73,'#e4e9de')
vehicle(34,220.4,-1.73,'#253d56')
vehicle(-19,211.22,1.18,'#e4e6e1')
vehicle(-26,208.36,1.18,'#a23931')
vehicle(-23,-20.8,1.67,'#475970')
vehicle(-31,-19.85,1.67,'#e7e2d9')
batch(farther)

buildExtensions()
buildExtensions(tracks3,stops3,true)
buildL2()
addNeighbourhood(0)
for(let g of zones.values())batch(g)

for(let g of fixtures.values())batch(g)
