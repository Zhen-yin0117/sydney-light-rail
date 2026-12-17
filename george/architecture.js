// Street elevations. All horizontal coordinates are in metres.
const isCW=ps=>ps.reduce((k,a,i)=>{let b=ps[(i+1)%ps.length];return k+a[0]*b[1]-b[0]*a[1]},0)<0
function walls(ps,fn){
 let s=isCW(ps)?-1:1;
 for(let i=1;i<ps.length;i++){
 let a=ps[i-1],b=ps[i],dx=b[0]-a[0],dz=b[1]-a[1],w=hypot(dx,dz)
 if(w>.13)fn((a[0]+b[0])/2,(a[1]+b[1])/2,w,atan2(s*dz,-s*dx))
 }
}
const arches=texture(768,1024,(c,w,h)=>{
 let rect=(x,y,W,H,f)=>{c.fillStyle=f;c.fillRect(x,y,W,H)}
 let arc=(x,y,r,f,l)=>{c.beginPath();c.arc(x,y,r,PI,2*PI);c.strokeStyle=f;c.lineWidth=l;c.stroke()}
 let circle=(x,y,r,f)=>{c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=f;c.fill()}
 rect(0,0,w,h,'#c8905f')
 for(let j=0;j<32;j++)for(let i=0;i<10;i++){rect(85*i-42*(j%2),j*32,84,31,pick(['#d9a370','#d9a06c','#dca874','#d6a06e']))}
 const t='#875133',a='#ffe1aa'
 for(let x of [192,576]){
 for(let [r,f,l] of [[177,t,9],[168,a,8],[153,t,14],[146,a,7],[129,t,9]])arc(x,356,r,f,l)
 circle(x,261,35,a);circle(x,262,28,t);circle(x,261,19,'#392c24')
 for(let X of [x-60,x+60]){
 circle(X,362,48,'#332b29');rect(X-48,359,96,503,'#332b29')
 for(let [r,f,l] of [[57,t,9],[52,a,6]])arc(X,362,r,f,l)
 for(let j=0;j<2;j++){
 rect(X-40,361+255*j,80,219,'#304048');rect(X-36,381+255*j,68,188,'#536168')
 rect(X-4,363+255*j,7,218,'#272d29');rect(X-38,400+255*j,76,6,'#252a2a')
 rect(X-60,581+257*j,120,27,t);rect(X-60,584+257*j,120,13,a)
 }
 }
 for(let X of [x-137,x,x+137]){
 rect(X-18,365,36,507,t);rect(X-12,365,23,507,'#e6af74');rect(X-9,365,7,507,a)
 for(let y of [361,372,803,834,859]){rect(X-23,y,46,10,t);rect(X-23,y,46,5,a)}
 }
 }
 for(let i=0;i<20;i++){
 let x=i*38.4+19
 arc(x,108,15,t,7);rect(x-14,108,29,27,t);rect(x-11,106,21,33,'#dda571')
 rect(x,26,16,19,t);rect(x-2,26,14,17,a)
 }
 for(let i=0;i<10;i++){let x=i*76.8+38;circle(x,943,29,t);circle(x,941,24,a);circle(x,943,17,'#7e4b31')}
 for(let y of [5,50,67,139,160,867,897,990]){rect(0,y,768,10,t);rect(0,y,768,4,a)}
})
const shop=texture(768,384,(c,w,h)=>{
 c.fillStyle='#24272b';c.fillRect(0,0,w,h)
 for(let i=0;i<12;i++){
 c.fillStyle=pick(['#bb8152','#8d7357','#79887c','#d2be87']);c.fillRect(i*64+5,19,55,49)
 c.fillStyle='#403f3c';c.fillRect(i*64+28,18,5,56)
 }
 for(let i=0;i<4;i++){
 let x=9+i*190;const grad=c.createLinearGradient(0,100,0,350)
 grad.addColorStop(0,'#263436');grad.addColorStop(.48,'#a47e58');grad.addColorStop(1,'#fed793')
 c.fillStyle=grad;c.fillRect(x,86,179,263);c.fillStyle='#ffe7b1';c.fillRect(x+30,97,117,5)
 c.fillStyle='#674132';c.fillRect(x+23,318,139,32)
 const fabric=pick(['#893636','#efe8cc','#196578','#c6893f'])
 const rect=(X,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x+X,y,w,h)}
 const disk=(X,y,r,f)=>{c.fillStyle=f;c.beginPath();c.arc(x+X,y,r,0,TAU);c.fill()}
 for(let X of [20,90,160]){rect(X,99,1,27,'#233940');disk(X,126,6,'#ffedad')}
 if(i%2){
 for(let j=0;j<3;j++){
 let y=179+j*57
 rect(4,y,172,5,'#41342a');rect(5,y+5,169,2,'#f7d19b')
 for(let k=0;k<3;k++){
 let X=17+53*k
 c.strokeStyle='#463427';c.lineWidth=3;c.beginPath();c.arc(x+X+15,y-20,9,PI,TAU);c.stroke()
 rect(X,y-21,31,21,(k+j)%3===0?fabric:'#6c4936');rect(X+13,y-15,5,4,'#ffe8a8')
 }
 }
 }else{
 for(let dx of [-1,1]){
 let X=90+dx*34,y=dx<0?156:170
 disk(X,y,10,'#e9cba5');rect(X-5,y+7,10,11,'#e9cba5')
 rect(X-13,y+65,10,314-y-65,'#252c32');rect(X+3,y+65,10,314-y-65,'#252c32')
 rect(X-17,y+15,34,58,dx<0?fabric:'#f5dfc2')
 for(let k of [-1,1])rect(X+21*k-4,y+17,8,47,dx<0?fabric:'#f5dfc2')
 rect(X-15,y+49,30,3,'#553823');rect(X-20,313,40,5,'#413332')
 }
 }
 rect(0,333,179,3,'#c0955a')
 c.fillStyle='#d6ecf82b';c.beginPath();c.moveTo(x,86);c.lineTo(x+115,86);c.lineTo(x+19,349);c.lineTo(x,349);c.fill()
 }
})
const facadeColors=[['#abbfcd','#7392a8','#456077'],['#d6d3c6','#6f8797','#394d61'],['#ccb9a3','#696a6e','#3d4b59'],['#94b2bf','#437187','#22465d'],['#ebe4d1','#9aabb3','#506474'],['#a9927f','#62707c','#384956']]
const facades=facadeColors.map(([wall,window,frame],idx)=>texture(256,256,(c,w,h)=>{
 let glassy=idx===0||idx===3,m=glassy?3:27,k=glassy?3:33
 c.fillStyle=wall;c.fillRect(0,0,w,h);c.fillStyle=frame;c.fillRect(m,k,w-2*m,h-k*2)
 let grad=c.createLinearGradient(0,10,0,233);grad.addColorStop(0,window);grad.addColorStop(1,frame)
 c.fillStyle=grad;c.fillRect(m+7,k+10,w-2*m-14,h-k*2-10);c.fillStyle='#e4f7ff2d';c.fillRect(m+9,k+11,56,h-k*2-13)
 c.fillStyle=wall;c.fillRect(124,k,7,h-2*k);c.fillRect(m,k+47,w-2*m,6)
 c.fillStyle='#16162247';c.fillRect(0,0,w,9);c.fillStyle='#ffffff85';c.fillRect(0,h-6,w,6)
}))
const lobby=texture(768,384,(c,w,h)=>{
 const rect=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)}
 rect(0,0,w,h,'#172e37')
 for(let i=0;i<6;i++){
 const x=i*128
 const grad=c.createLinearGradient(0,30,0,372)
 grad.addColorStop(0,'#18303e');grad.addColorStop(.56,'#53717a');grad.addColorStop(1,'#263231')
 rect(x+4,32,120,322,grad);rect(x+4,106,122,5,'#111c24')
 rect(x+15,80,98,5,'#fbdfaa')
 rect(x+6,34,19,317,'#c2ddeb30');rect(x+97,34,2,317,'#c2ddeb50')
 if(i===2||i===3){rect(x+6,119,116,228,'#1a344390');rect(x+(i===2?101:23),215,4,61,'#d1b989')}
 else{
 rect(x+24,261,83,48,'#152633');rect(x+39,243,55,17,'#2b3e42')
 rect(x+4,213,120,6,'#ffde9180')
 }
 }
})
const foodShop=texture(768,384,(c,w,h)=>{
 const rect=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)}
 rect(0,0,w,h,'#493429')
 for(let j=0;j<3;j++){
 let x=j*256
 rect(x+8,56,240,298,'#231f22');rect(x+11,114,234,172,'#956548')
 for(let l=0;l<5;l++){
 let X=x+19+l*45
 rect(X,70,40,75,'#bf7749');rect(X+3,73,34,67,'#fff0c2')
 rect(X+8,117,24,5,'#c64231');rect(X+8,127,18,4,'#c64231')
 c.fillStyle='#dc9551';c.beginPath();c.arc(X+20,97,13,0,TAU);c.fill()
 }
 rect(x+8,210,240,7,'#ffdc93')
 for(let j=0;j<8;j++){
 rect(x+15+j*29,238,21,24,'#422c26');rect(x+18+j*29,242,15,10,'#d8b16c')
 }
 rect(x+8,257,240,12,'#ffc177');rect(x+8,269,240,72,'#5b3c2d')
 for(let i=0;i<24;i++)rect(x+8+i*10,271,3,69,'#ad865a')
 rect(x+10,60,39,284,'#b6d5e831')
 }
})
const sandstone=texture(256,512,(c,w,h)=>{
 const rect=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)}
 rect(0,0,w,h,'#d1a87a')
 for(let y=0;y<32;y++){
 rect(0,y*16,256,1,'#ac8359')
 for(let i=0;i<4;i++)rect(i*82+y%2*41,y*16,1,16,'#b28d65')
 }
 for(let [r,f] of [[93,'#88603e'],[87,'#f7d8a1'],[74,'#795837'],[65,'#233b4b']]){
 c.fillStyle=f;c.beginPath();c.moveTo(128-r,446);c.lineTo(128-r,184);c.quadraticCurveTo(128-r,118,128,61+(93-r));c.quadraticCurveTo(128+r,118,128+r,184);c.lineTo(128+r,446);c.fill()
 }
 for(let x of [95,128,161])rect(x-3,158,6,291,'#ddb987')
 for(let y of [209,298,390])rect(62,y,132,6,'#bf9869')
 for(let y of [20,458]){rect(0,y,256,11,'#98704a');rect(0,y,256,6,'#fbdfa8')}
})

let buildings=0
for(const [id,ps,height,name] of map.buildings){
 let x=0,z=0
 for(let v of ps){x+=v[0]/ps.length;z+=v[1]/ps.length}
 if([51065527,408117952,408117953,537514607,1159883632,1159883633,506597798].includes(id))continue
 let g=district(z),near=extIds.has(id)||abs(x-midX(z))<82
 let theme=pick([0,1,2,3,4,5]),h=height,glazed=[270316691,270316692,548828430,214485734].includes(id)
 if(glazed)theme=id===270316691?3:0;
 if(id===104948253){theme=2;h=21}
 if(id===387743065)theme=4
 if([282238525,544415851,544428486,553860270,104948253].includes(id))theme=2
 if([1093306607,537523565,685763567,387786462].includes(id))theme=3
 const cathedral=(id===104948254||id>=1577335708&&id<=1577335713),hall=id===104948253||id===1577336301
 if(id===1269027222)h=4.4
 if(id===335687879){theme=2;h=13}
 if(id===544428486||id===188105512)theme=1
 if([16748116,173175353,351374509,553852849].includes(id))theme=2
 if(id===95040866)theme=3
 if(id===173170867)h=46
 let color=(cathedral||hall)?'#d6b181':facadeColors[theme][0]
 block(g,ps,h,color,0,false);buildings++
 const trim=glazed?'#c2cfcc':'#ece0ca'
 walls(ps,(X,Z,w,r)=>{
 if(cathedral||hall){
 let side=group(g,X,0,Z,r)
 if(w>1.3)repeatPanel(side,0,h*.5,.075,w,h,cathedral?sandstone:arches,max(1,Math.round(w/(cathedral?4.9:8))),1)
 for(let y of [h-.2,h*.13])box(side,0,y,.04,w+.36,.42,.6,cream)
 return
 }
 if(w<1.8||abs(X-midX(Z))>195)return;
 const face=group(g,X,0,Z,r),shopside=extensionWall(id,X,Z,w,r)||Z> -1030&&Z<1110&&abs(X-midX(Z))<32&&h>5&&abs(sin(r))>.46
 let base=shopside?4.35:.1
 if(near&&shopside&&theme===2&&h>15&&w>6){
 const H=min(h-4.4,14)
 repeatPanel(face,0,4.42+H*.5,.107,w,H,arches,max(1,Math.round(w/8.45)),1)
 for(let y of [4.51,5.9,4.4+H])box(face,0,y,.25,w,.28,.55,cream)
 }
 if(h>base)repeatPanel(face,0,(h+base)/2,.053,w,h-base,facades[theme],max(1,Math.round(w/(glazed?2.63:3.15))),max(1,Math.round((h-base)/3.62)))
 if(near){
 box(face,0,h,.04,w+.06,.52,.43,trim,0,false)
 if(shopside){
 const awning=extIds.has(id)?3.14:clamp(abs(X-rails[X>midX(Z)?0:1].x(Z))-3.92,.5,3.14)
 repeatPanel(face,0,2.18,.088,w,4.36,Z>690&&Z<1130&&![553852853,553852839,553843809,553843834,173175353,548918503].includes(id)?foodShop:glazed||Z<-415||theme===3?lobby:shop,max(1,Math.round(w/6)),1)
 box(face,0,4.39,.02+awning*.5,w,.26,awning,metal)
 box(face,0,4.48,awning-.04,w,.17,.13,trim)
 let n=Math.ceil(w/4.9)
 for(let j=0;j<=n;j++){
 let a=w*(j/n-.5)
 box(face,a,2.15,.16,.32,4.3,.5,theme===3?ink:trim)
 if(glazed)box(face,a,(h+5)*.5,.22,.16,h-5,.34,'#b0bec2')
 }
 registerShopWall(face,id,X,Z,w,r,awning,name)
 if(w>5.1){
 if(![553852853,553852839,553843809,553843834,173175353,548918503].includes(id)&&w>10&&Z>695&&Z<1100&&awning>2.9){
 for(let i=-1;i<=1;i++){
 const x=i*2.9
 cyl(face,x,3.86,2.83,.028,.84,ink)
 ball(face,x,3.16,2.83,.32,.391,.32,'#e44732')
 cyl(face,x,2.79,2.83,.16,.093,brass);cyl(face,x,2.66,2.83,.044,.21,brass)
 }
 }
 if(w>12&&h>15&&Z<0&&theme===3){
 for(let i=0;i<min(14,Math.floor(h/3.6)-1);i++)box(face,0,4.45+i*3.6,.18,w,.28,.39,'#bcced1')
 }
 }
 }
 }
 })
}
// The cathedral nave and transept follow the mapped roof polygons.
const church=district(319)
for(const [id,p,h] of map.buildings){
 if(![1577335711,1577335712,1577335713].includes(id))continue
 const cross=id!==1577335711
 let xs=p.map(a=>a[0]),zs=p.map(a=>a[1]),x=(max(...xs)+min(...xs))/2,z=(min(...zs)+max(...zs))/2
 let g=group(church,x,15,z,-.13+(cross?PI/2:0)),length=cross?15:51
 for(let side of [-1,1]){
 box(g,0,1.58,side*2.11,length,.31,5.67,'#607883').rotation.x=side*.682
 box(g,0,.07,side*4.24,length,.38,.46,cream)
 }
 box(g,0,3.44,0,length,.24,.25,'#8e9c96')
}
for(let side of [-1,1]){
 let tower=group(church,-89.1-side*.92,0,319.9+side*7.02,-.13)
 box(tower,0,14.1,0,7.07,28.2,7.07,'#bc905e')
 for(let h of [10,15,21,27.86])box(tower,0,h,0,7.5,.43,7.5,cream)
 for(let j=0;j<4;j++){
 let g=group(tower,0,0,0,j*PI*.5)
 repeatPanel(g,0,20.86,3.56,6.84,12.64,sandstone,2,2)
 box(g,3.28,15,3.28,.87,30,.87,'#c59f70')
 obj(g,new T.ConeGeometry(.75,4.6,4),cream,3.28,32,3.28)
 for(let i=-2;i<=2;i++)box(g,i*1.25,28.8,3.24,.67,1.33,.62,'#cca56f')
 }
}
for(let side of [-1,1]){
 let g=group(church,-62.45,0,322.98,-.13)
 for(let j=0;j<8;j++){
 let t=group(g,j*6.41-26,0,side*10.26)
 box(t,0,5.33,0,.64,10.66,1.19,stone)
 box(t,0,10.47,0,.82,.36,1.24,cream)
 obj(t,new T.ConeGeometry(.53,2.6,4),cream,0,11.82,0)
 }
}

const q=group(west),qm=group(q,-28.9,0,85.2,.0433);
block(q,map.qvb,17.32,'#ca8e59')
function elevation(face,w,y,H,bays,endcap=false){
 let stride=w/bays
 for(let i=0;i<bays;i++){
 let x=-w/2+(i+.5)*stride
 panel(face,x,y+H/2,.044,stride+.012,H,arches)
 for(let j of [-.5,0]){
 let k=x+j*stride
 cyl(face,k,y+H*.39,.145,.182,H*.58,'#e6b27e')
 for(let b of [.097,.18,.66,.69])cyl(face,k,y+H*b,.132,.251,.19,b===.69?cream:stone)
 }
 if(!endcap){
 panel(face,x,2.17,.065,stride-.14,4.33,shop)
 box(face,x-stride/2,2.29,.15,.43,4.58,.68,'#987050')
 }
 }
 for(let [a,v,h,d] of [[0,'#a56b40',.57,.64],[.12,cream,.16,.51],[.84,'#945737',.23,.45],[.875,cream,.19,.56],[.94,stone,.24,.5],[1,cream,.28,.73]])box(face,0,y+H*a,.15,w,h,d,v)
 if(!endcap){
 box(face,0,4.43,1.75,w,.15,3.63,'#9b7554').rotation.x=.088
 box(face,0,4.25,3.55,w,.24,.12,'#ebbf87')
 for(let i=0;i<bays;i++){
 let x=stride*(i+.5)-w/2
 box(face,x,4.46,1.8,.04,.23,3.57,'#755e46').rotation.x=.088
 rod(face,vec(x,4.18,.1),vec(x,4.23,3.48),.046,ink)
 }
 }
}
for(let i of [-1,1]){
 let face=group(qm,15.20*i,0,0,i*PI/2)
 if(i===1)registerQVB(face)
 elevation(face,186.6,4.65,12.75,23)
 for(let z of [-82,-44,0,44,82]){
 let w=abs(z)>66?22:abs(z)<1?25:16,h=abs(z)>66?7.5:abs(z)<1?5.8:2.3
 let g=group(face,z,0,.32)
 box(g,0,17.42+h/2,-1.73,w,h,4.03,'#ce915b')
 elevation(group(g,0,0,.37),w,17.43,h,abs(z)<1?4:3,true)
 box(g,0,17.5+h,.18,w+.25,.46,1.05,'#ebbd8e')
 for(let side of [-1,1]){
 cyl(g,side*(w/2-.23),11.1,.08,.47,13.1,stone)
 for(let h of [5,14.3,16.4,17.3])cyl(g,side*(w/2-.23),h,.08,.62,.36,cream)
 }
 }
 let end=group(qm,0,0,93.63*i,i===1?0:PI)
 elevation(end,29.45,4.65,12.75,4)
 elevation(end,29.45,17.45,7.45,4,true)
 panel(end,0,4.27,3.66,8.8,.62,sign('Q U E E N   V I C T O R I A   B U I L D I N G','#b9864c','#fff1c3',15))
 box(qm,0,21,82*i,29.4,7.88,22.6,'#c98a58')
 box(qm,0,25,82*i,29.76,.47,22.81,'#edbf8a')
}
box(qm,0,18.45,0,13,2.3,152,'#879b9e')
for(let s of [-1,1]){
 const pane=box(qm,s*3.1,20.17,0,6.68,.18,151,'#a6c6cb');pane.rotation.z=-s*.32
 for(let z=-75;z<75;z+=3)box(qm,s*3.1,20.29,z,6.65,.18,.12,metal).rotation.z=-s*.32
}
function dome(g,x,y,z,r,main=false){
 let ring=group(g,x,y,z)
 let shell=new T.SphereGeometry(r,main?40:16,10,0,TAU,0,PI/2)
 obj(ring,shell,'#589f8d',0,0,0,1,main?1.04:.93,1)
 for(let j=0;j<6;j++){
 let a=j*.23,rr=cos(a)*r
 obj(ring,new T.TorusGeometry(rr+.018,main?.068:.044,5,main?40:32),'#34736c',0,sin(a)*r*(main?1.04:.93),0).rotation.x=PI/2
 }
 let count=main?20:9
 for(let i=0;i<count;i++){
 let a=i*TAU/count
 for(let j=0;j<(main?7:3);j++){
 let point=n=>{let u=n*(PI*.5/(main?7:3));return vec(cos(u)*cos(a)*(r+.075),sin(u)*r*(main?1.04:.93),cos(u)*sin(a)*(r+.075))}
 rod(ring,point(j),point(j+1),main?.087:.059,'#78bda6')
 }
 }
 cyl(ring,0,-.18,0,r+.31,.44,'#654a39');cyl(ring,0,-.55,0,r+.4,.28,cream)
 if(!main){cyl(ring,0,r,0,.072,.9,metal);ball(ring,0,r+.45,0,.19,.33,.19,brass)}
}
for(let [x,z,r,n] of map.domes){
 if(n===11)continue
 let y=n===9?31:n===6?26.8:21.4
 cyl(q,x,(y+16)/2,z,r*.98,y-16,stone)
 if(n!==9){
 for(let i=0;i<12;i++){
 let a=(i+.5)*PI/6,drum=group(q,x+sin(a)*r*.949,y-1.99,z+cos(a)*r*.949,a)
 box(drum,0,0,0,r*.29,1.91,.13,'#775439')
 box(drum,0,0,.081,r*.222,1.72,.08,glass)
 box(drum,0,0,.13,.062,1.72,.08,brass)
 cyl(drum,r*.215,0,.072,.091,2.68,cream)
 }
 cyl(q,x,y-3.12,z,r+.09,.24,cream)
 }
 if(n===9){
 for(let j=0;j<32;j++){
 let a=j*TAU/32
 let w=group(q,x+sin(a)*r,26,z+cos(a)*r,a)
 box(w,0,0,0,1.72,7.6,.3,'#704730');box(w,0,0,.17,1.21,6.82,.26,glass)
 cyl(w,-.89,0,.17,.18,8,cream)
 }
 for(let h of [22,29.6,30.3])cyl(q,x,h,z,r+.42,.32,cream)
 cyl(q,x,43,z,2,4.5,glass)
 for(let i=0;i<12;i++)cyl(q,x+cos(i*PI/6)*2.24,43.8,z+sin(i*PI/6)*2.24,.18,3.2,cream)
 dome(q,x,45.5,z,2.37)
 }
 dome(q,x,y,z,r,n===9)
}
// Sandstone clock tower on the Town Hall end of George St
let clock=group(west,-40.16,0,249.6,-.132)
for(let [y,w,h,f] of [[25,8.2,21,stone],[34,9,1.2,cream],[38,7.6,7,stone],[42,8,.65,cream],[44,5.8,4,stone]])box(clock,0,y,0,w,h,w,f)
for(let i=0;i<4;i++){
 let side=group(clock,0,38,0,i*PI/2)
 cyl(side,0,0,3.95,2.5,.28,metal).rotation.x=PI/2
 cyl(side,0,0,4.13,2.21,.16,'#fff2c7').rotation.x=PI/2
 rod(side,vec(0,0,4.26),vec(-.84,1,4.26),.089,ink);rod(side,vec(0,0,4.26),vec(1.71,.45,4.26),.065,ink)
}
obj(clock,new T.ConeGeometry(4.3,8,8),'#5c837e',0,50,0)
cyl(clock,0,55,0,.14,3,brass)
const storefronts=layOutShops()
storefronts.forEach(installFront)
batch(west);batch(east)
