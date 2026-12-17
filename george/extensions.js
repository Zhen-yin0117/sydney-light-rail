// Additional stops use distances along the track, including on Alfred St,
// where a single northing can intersect the line more than once.
function buildExtensions(rails=tracks2,stations=stops2,branch=false){
 const line=rails[0]
 function local(g,s,x=0,k=0,y=0){
 const p=rails[k],[X,Z]=p.offset(s,x)
 return group(g,X,y,Z,p.heading(s))
 }
 function stop(st){
 const {z,i,chain,short}=st,quay=st.island,central=i===7
 const g=streetLayer(z)
 for(const [k,s] of chain.entries()){
 if(quay&&k)continue
 const terminal=i===14
 const half=i===0?3.55:hypot(...line.at(s).map((q,j)=>q-rails[1].at(rails[1].nearest(...line.at(s)))[j]))/2
 const f=local(g,s,terminal?(k?-4.7:-3.7):quay?-half:3.18,k)
 const W=terminal?(k?6.4:4.4):quay?2*half-2.94:3.4,L=quay?73:66
 box(f,0,.159,0,W,.318,L,station)
 for(let v of [-1,1]){
 if(terminal?v>0:v<0||quay||central&&!k){
 box(f,v*(W/2-.39),.33,0,.52,.018,L,tactile)
 box(f,v*(W/2-.12),.35,0,.075,.019,L,'#ffca45')
 }
 for(let b=0;b<7;b++){
 const r=box(f,0,.15-b*.022,v*(L/2+b*.45+.22),W,.3-b*.044,.46,station)
 }
 }
 const sz=quay?24:central?(k?24:49):(k?18:46)
 const shift=i===6?(k?0:3):0
 const roof=group(f,0,3.64,shift)
 box(roof,0,0,0,W+.14,.17,sz,metal)
 for(let v of [-1,1]){
 box(roof,v*(W*.5),0,0,.13,.23,sz,'#b4bec2')
 box(roof,v*.91,-.104,0,.085,.024,sz-.14,'#ffe8b0')
 }
 let bays=Math.ceil(sz/5.2)
 for(let n=0;n<=bays;n++){
 const t=shift+sz*(n/bays-.5),x=quay?0:.68
 box(f,x,1.92,t,.26,3.24,.38,metal)
 box(f,0,3.47,t,W,.12,.19,'#8b9394')
 box(f,x,1.35,t,.31,.42,.196,red)
 if(n<bays&&n%2===0){
 const b=group(f,x-.4,.73,t+sz/bays/2)
 box(b,0,0,0,.58,.11,3.5,'#bf8750')
 for(let j of [-1.4,1.4])box(b,0,-.2,j,.43,.4,.12,metal)
 }
 }
 for(let v of [-1,1]){
 const t=v*(L/2-3.15)
 const post=group(f,quay||terminal?0:-.055,.32,t)
 post.userData.board=short+k+v
 stopMarker(post,central?'Central Chalmers St':short,min(W-.35,central?3.02:short.length>12?2.96:2.48))
 const board=group(f,0,3,shift+v*(sz/2-.6))
 board.userData.board="LED"+short+k+v
 const bw=safeSignWidth(board,2.91)
 box(board,0,0,0,bw,.58,.18,ink)
 for(let d of [-1,1])box(board,d*bw*.213,.4225,0,.056,.265,.07,metal)
 for(let j of [-1,1])panel(board,0,0,.099*j,bw-.08,.52,sign(i<10?(k||quay&&j===1?'L2 · L3   Circular Quay':j===1?'L3   Kingsford':'L2   Randwick'):branch?(terminal||k||j===1?'L3   Circular Quay':'L3   Kingsford'):(i===13||k||j===1?'L2   Circular Quay':'L2   Randwick'),'#17232a','#ffca62',(bw-.08)/.52),j<0?PI:0)
 }
 for(let n=0;n<21;n++)pedestrian(f,(n%2?-1:1)*R(.81,1.23),R(-29,29),R(-PI,PI),0,.33)
 }
 }
 for(let st of stations)if(st.extended&&(!branch||st.i>=10))stop(st)
 if(!branch){
 for(const ps of map.extras)block(streetLayer(ps[0][1]),ps,.31,station)
 // End-of-track stops in front of Customs House.
 for(let p of [rails[0],rails[1]]){
 const s=p===line?0:p.length,[x,z]=p.at(s),f=group(streetLayer(z),x,0,z,p.heading(s))
 for(let j of [-.74,.74])box(f,j,.42,0,.18,.84,.85,'#50575b')
 box(f,0,.8,0,2.3,.29,.29,red)
 for(let j of [-.9,0,.9])box(f,j,.8,0,.29,.3,.32,'#fffbec')
 }
 }
 for(let k of [0,1]){
 const p=rails[k],start=k?0:branch?map.fork[0]:p.station(1075),end=k?(branch?p.length-map.fork[1]:p.station(1075)):p.length
 for(let s=start;s<end;s+=4){
 const a=p.at(s),b=p.at(min(end,s+4)),g=streetLayer(a[1])
 rod(g,vec(a[0],5.56,a[1]),vec(b[0],5.56,b[1]),.025,metal)
 if(Math.round(s-start)%28===0&&!(k?s>4270&&s<4640:s>4250&&s<4635)&&!stations.some(st=>abs(st.chain[k]-s)<36)&&abs(a[1]-1215)>16&&abs(a[1]-1310)>25){
 let f=local(g,s,0,k)
 cyl(f,7,3.48,0,.106,6.96,metal)
 rod(f,vec(7,6.3,0),vec(-1,5.88,0),.052,metal)
 cyl(f,0,5.77,0,.048,.42,ink)
 }
 }
 }
 if(branch)return
 for(let [x,z] of map.trees){
 if(!(z>1050||z< -960)||z< -1100)continue
 const s=line.nearest(x,z),[cx,cz]=line.at(s),d=hypot(cx-x,cz-z)
 if(d<8||d>75||z< -1030&&x>214&&z< -1066||abs(z-1250)<98&&x<cx)continue
 const other=rails[1],t=other.nearest(x,z),[u,v]=other.at(t)
 if(hypot(x-u,z-v)>5.2)tree(x,z,R(.75,1.2))
 }
 for(let n=0;n<110;n++){
 const s=n<54?R(22,349):R(2270,2980)
 if(s>2560&&s<2810)continue
 const d=(n%2?1:-1)*R(7.8,10.8)
 if(s<220&&d<0)continue
 const [x,z]=line.offset(s,d)
 pedestrian(district(z),x,z,R(0,TAU),0)
 }
 buildQuay()
 buildCentral(local)
}
let quayTrain
function buildQuay(){
 const g=district(-1075),quay=group(g,277,0,-1081,-.110)
 const steel='#58656d',sand='#d5c8af',rail='#454e53'
 // Circular Quay station below the Cahill Expressway.
 box(quay,2,6.85,0,458,1.48,22.4,steel)
 box(quay,2,13.55,0,462,1.2,24.4,'#8a8c89')
 for(let j of [-1,1]){
 box(quay,0,7.35,j*11.12,250,2.65,.56,'#c5bfae')
 box(quay,0,8.74,j*11.32,250,.18,.4,'#717973')
 box(quay,0,13.07,j*12.24,462,.66,.4,rail)
 for(let y of [14.38,15.13])box(quay,0,y,12.21*j,462,.071,.084,metal)
 for(let n=-46;n<=46;n++)box(quay,n*5,14.63,12.23*j,.07,1.16,.075,metal)
 for(let n=-17;n<=17;n++){
 box(quay,12.7*n,3.19,7.52*j,1.42,6.38,1.52,'#aaa99f')
 box(quay,12.7*n,5.67,7.52*j,2.32,1.07,2.38,'#c7c6bc')
 cyl(quay,12.7*n,10.14,9.96*j,.39,5.94,sand)
 }
 }
 // A suburban double-decker passing between the road and station decks.
 quayTrain=group(scene,0,7.65,-1111.6,-.11)
 for(let j=-3;j<=3;j++){
 const f=group(quayTrain,j*20.65,0,0)
 box(f,0,2.16,0,20.26,3.78,3.22,'#bcc6c8')
 box(f,0,4.11,0,19.84,.21,3.12,'#899699')
 for(let k of [-1,1]){
 for(let h of [1.43,3.19])box(f,0,h,k*1.63,12.6,.93,.09,'#253b49')
 for(let i=-5;i<=5;i+=2)box(f,i,2.22,k*1.69,.104,2.99,.062,'#c0cbcd')
 for(let side of [-1,1]){
 box(f,side*7.44,1.98,k*1.68,1.84,3.22,.085,'#fab534')
 box(f,side*7.44,2.52,k*1.74,1.51,1.06,.071,glass)
 box(f,side*9.11,2.51,k*1.68,1.23,1.28,.09,glass)
 }
 }
 if(abs(j)===3){
 const s=j/3
 box(f,s*10.08,2.03,0,.59,3.6,3.21,'#f4ac23')
 box(f,s*10.41,2.6,0,.17,1.82,2.81,ink)
 }
 }
 batch(quayTrain)
 for(let j=-2;j<=2;j++)for(let i=-19;i<=19;i++)
 box(quay,10.3*i,14.162,j*3.43,5.48,.024,.12,'#f4ebcb',0,false)
 for(let j=-14;j<=14;j++){
 const f=group(quay,j*14+R(-4,4),14.19,pick([-8.4,-5.1,-1.67,1.67,5.1,8.4]))
 box(f,0,.53,0,4.3,.72,1.83,pick(['#8fa2b7','#f7f4e1','#506278','#c36945']))
 box(f,0,1.1,0,2.78,.65,1.72,glass)
 box(f,0,1.49,0,2.37,.19,1.69,'#c3ccd0')
 }
 for(let i=-3;i<=4;i++){
 const b=group(quay,i*17.4,0,7)
 if(i===0||i===-2||i===3){
 box(b,0,4.58,2.27,12.8,1.14,.44,ink)
 panel(b,0,4.58,2.51,12.6,1.01,sign('T    Circular Quay    •    Trains','#222f3b','#ffeacd',12))
 }else{
 box(b,0,2.91,0,12.2,5.82,6.88,'#a39c8d')
 repeatPanel(b,0,2.03,3.47,12,4.04,lobby,2,1)
 }
 }
 for(let i=0;i<5;i++){
 const x=i*45-98,jet=group(quay,x,0,-55)
 box(jet,0,.12,-11,19,.68,80,'#b9ad92')
 box(jet,0,4.91,-10,16,.53,68,'#afc3bf')
 for(let i=-5;i<=5;i++)box(jet,0,5.21,i*5.8-10,16.08,.12,.21,'#70868c')
 box(jet,0,5.31,-10,1.57,.19,67.9,'#e9eeee')
 for(let k of [-1,1])box(jet,k*9,.68,-14,.26,.51,72,'#ebc363')
 for(let k of [-1,1])for(let t=-44;t<=23;t+=7)cyl(jet,k*7,2.2,t,.24,5,steel)
 panel(jet,0,3.58,24.5,10,.97,sign('F   Wharf '+(6-i),'#126745','#fff6dc',9))
 if(i%2){
 let f=group(jet,18,0,-29)
 box(f,0,.68,0,11,1.3,33,'#21574a')
 box(f,0,1.46,0,11.5,.46,34,'#253c3b')
 for(let h of [2.9,5.5]){
 box(f,0,h,0,9.9,2.36,27,'#edc543')
 box(f,0,h+.24,0,10.05,1.4,27.2,glass)
 for(let t=-13;t<=13;t+=2)box(f,0,h+.24,t,10.12,1.43,.14,'#f6e7c0')
 box(f,0,h+1.2,0,11,.26,29,'#f8eed6')
 }
 for(let k of [-1,1])cyl(f,3.25*k,7.42,-4,.77,3.5,'#356349')
 cyl(f,0,8.3,6,.105,5.5,metal)
 }
 }
 seaPlane=panel(scene,0,-.29,-2570,7200,2920,waterShader)
 seaPlane.rotation.x=-PI/2
 box(quay,4,.02,-37,590,.22,2,sand)
 for(let x=-125;x<=130;x+=19){
 let p=group(quay,x,0,15)
 cyl(p,4,4.9,0,.11,9.8,steel)
 cyl(p,4,9.85,0,.53,.16,'#fffaf1')
 box(p,4.84,6.73,0,1.4,3.4,.064,pick(['#369da0','#c34f78','#efb34b']))
 box(p,-2,.51,0,4.2,.19,.74,'#ae7440')
 for(let k of [-1,1])box(p,-2+1.53*k,.26,0,.17,.47,.56,metal)
 }
 // Set the glass towers back from the low heritage fronts.
 function tower(x,z,w,d,h,style){
 const f=group(g,x,0,z,-.11)
 box(f,0,h/2,0,w,h,d,'#65818c')
 for(let i=0;i<4;i++){
 const a=i*PI/2,b=group(f,0,0,0,a),W=i%2?d:w,D=i%2?w:d
 repeatPanel(b,0,h/2,D/2+.05,W,h,facades[style],Math.round(W/3),Math.round(h/3.6))
 for(let n=-1;n<=1;n+=2)box(b,n*W/2,h/2,D/2,.57,h,.54,'#ddd7c9')
 }
 }
 tower(261,-985,46,52,164,0);tower(49,-1038,38,50,126,3)
 for(const [x,z,w] of [[228,-1033,26],[309,-1024,17]]){
 const f=group(g,x,0,z,PI-.11)
 repeatPanel(f,0,9.09,.48,w,8.9,arches,Math.round(w/6),1)
 for(let y of [4.65,9.03,13.4,13.92])box(f,0,y,.62,w+.3,.31,.41,'#fff0d4')
 for(let n=-2;n<=2;n++)box(f,n*w*.237,9.02,.66,.26,8.8,.44,'#f7ead5')
 }
 const customs=group(g,356,0,-998,PI-.11)
 repeatPanel(customs,0,11.2,1.45,46,22.4,arches,7,1)
 for(let n=-3;n<=3;n++)cyl(customs,n*3.23,8.5,2.44,.52,16.8,cream)
 box(customs,0,17.2,2,23,.94,2.82,cream)
 for(let n=0;n<12;n++)box(customs,0,17.85+n*.34,2,24-n*1.96,.36,2.1,stone)
 // Copper bay windows at Johnson's Building, and sloping stone awning.
 const pub=group(g,37.6,0,-865,1.597)
 for(let t of [-6,0,6]){
 cyl(pub,t,9.1,.12,1.14,8.2,'#48635d')
 for(let y of [7.02,11.04])cyl(pub,t,y,.14,1.16,2.96,glass)
 for(let y of [4.98,9,13.12])cyl(pub,t,y,.14,1.28,.26,'#75806a')
 }
 const watch=group(g,75,0,-1015,2.04)
 box(watch,0,5.48,1.46,14,.38,3.94,'#dfccaa').rotation.x=.62
}
function buildCentral(local){
 const g=district(1270),buff='#d7b486',sand='#b28a61',trim='#f3d6a5',copper='#52716b'
 // Central Clocktower. Four independent dial planes face the approaches.
 const tower=group(g,-95.56,0,1256.34,-.58)
 box(tower,0,33,0,11.8,66,11.8,buff)
 for(let n of [22,26,33,52,55,57,69,70.3,76.8]){
 box(tower,0,n,0,13.3,.61,13.3,sand)
 box(tower,0,n+.43,0,13.56,.32,13.56,trim)
 }
 const dial=texture(384,384,(c,w,h)=>{
 c.translate(w/2,h/2);c.fillStyle='#795337';c.fillRect(-192,-192,384,384)
 c.beginPath();c.arc(0,0,181,0,TAU);c.fillStyle='#fff6db';c.fill()
 c.fillStyle='#26333a';c.textAlign='center';c.textBaseline='middle';c.font='bold 32px Georgia'
 for(let i=0;i<60;i++){
 c.fillRect(-2,-176,i%5?3:5,i%5?8:17)
 if(i%5===0)c.fillText(['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][i/5],0,-134)
 c.rotate(PI/30)
 }
 for(let [a,l] of [[-1.01,93],[1.05,142]]){c.save();c.rotate(a);c.fillRect(-6,-l,12,l+23);c.restore()}
 },false)
 box(tower,0,63.2,0,12.22,12.4,12.22,buff)
 box(tower,0,73.8,0,10.8,6.2,10.8,'#5e5043')
 for(let i=0;i<4;i++){
 const f=group(tower,0,0,0,i*PI/2)
 for(let x of [-5.32,5.32])box(f,x,44,5.92,.8,48,.67,trim)
 for(let x of [-2.35,0,2.35]){
 box(f,x,44,5.94,1.3,17,.22,sand)
 box(f,x,44,6.1,.8,16,.22,glass)
 for(let y of [37,42,47,51])box(f,x,y,6.21,1.24,.38,.36,trim)
 }
 for(let x=-4.8;x<=4.9;x+=2.4)cyl(f,x,73.9,5.76,.42,6.5,trim)
 panel(f,0,63.48,6.19,8.4,8.4,dial)
 obj(f,new T.TorusGeometry(4.13,.23,6,44),trim,0,63.48,6.28)
 }
 obj(tower,new T.CylinderGeometry(2.9,9.4,5.4,4),copper,0,80.03,0,1,1,1,PI/4)
 cyl(tower,0,83.58,0,1.26,2.96,copper);cyl(tower,0,86,0,.12,4.6,brass)
 // The sandstone colonnade is parallel to Eddy Avenue.
 // Concourse barrel roof, parallel mainline platform awnings and trains.
 const terminal=group(g,-79,0,1349,-.58)
 const canopy=new T.CylinderGeometry(48,48,75,36,1,true,0,PI)
 const skin=new T.MeshLambertMaterial({color:0x819997,side:T.DoubleSide})
 const vault=obj(terminal,canopy,skin,0,15.4,-23,1,1,.32)
 vault.rotation.x=-PI/2
 box(terminal,0,7,-23,96,15,75,'#b49771')
 for(let j=-7;j<=7;j++){
 const a=j*PI/16
 box(terminal,48*sin(a),15.72+15.43*cos(a),-23,.49,.69,75,j%4?'#637c7a':'#d2e5dc')
 }
 for(let n=0;n<11;n++){
 const x=-65+n*12.3
 box(terminal,x,1.75,130,12.3,3.5,248,'#746f69')
 for(let k of [-1,1])box(terminal,x+4.15+.74*k,3.57,128,.11,.11,236,ink)
 box(terminal,x-.88,4.01,115,5.45,1.08,202,'#aeaba0')
 box(terminal,x-.88,8.95,116,6.77,.42,193,n%2?'#b4b7ad':'#828f8e')
 for(let m=0;m<16;m++)box(terminal,x-.88,6.36,24+12*m,.27,4.96,.35,metal)
 if(n%3!==0)for(let m=0;m<6;m++){
 const z=34+m*21
 box(terminal,x+4.13,5.27,z,3.26,3.36,20.6,'#d2d1c5')
 box(terminal,x+4.13,5.89,z,3.34,1.2,20.68,'#3a4a50')
 box(terminal,x+4.13,7,z,3.43,.15,20.78,'#d7a341')
 box(terminal,x+4.13,7.29,z,2.29,.45,12,'#97988f')
 }
 }
 const gallery=group(g,-27.1,0,1274.35,PI-.58)
 for(let y of [5.03,7.55,17.8,18.34,20.03])box(gallery,0,y,1.45,115,.39,1.05,y===17.8?sand:trim)
 for(let j=-8;j<=8;j++){
 let x=j*6.6
 box(gallery,x,12.65,1.2,5.76,9.5,.61,'#443930')
 box(gallery,x,8.92,1.62,5.97,1.86,.32,buff)
 for(let l=0;l<8;l++)box(gallery,x-2.5+l*.71,9.24,1.84,.25,.82,.15,sand)
 for(let y of [9.85,16.93])box(gallery,x,y,1.83,6.63,.21,.52,trim)
 box(gallery,x+3.3,11.81,1.66,.96,12.7,1.2,buff)
 for(let y of [7.12,10.33,16.66])box(gallery,x+3.3,y,1.75,1.38,.46,1.45,trim)
 }
 box(gallery,0,5.1,2.74,114,.18,5.58,copper)
 box(gallery,0,4.93,5.46,114,.48,.24,'#3c5e55')
 panel(gallery,1,6.24,2.04,19.4,1.66,sign('C E N T R A L    S T A T I O N','#36554f','#ffe9ba',12))
 // Put the track through actual open barrel vaults, leaving a separate
 // parallel span for road traffic. Local Z is the tram's direction.
 function viaduct(s,len,width,height){
 const f=local(g,s,-1.75),H=height+5.8
 box(f,0,H-.44,0,width*2+5.8,1.37,len,buff)
 for(let k of [-1,1]){
 const v=group(f,k*(width+.99),0,0)
 box(v,0,4.3,0,1.98,8.6,len,sand)
 for(let y=.43;y<7.2;y+=.9)box(v,0,y,0,2.01,.85,len+.033,buff)
 }
 const arch=(x,w)=>{
 const n=30
 for(let i=0;i<n;i++){
 let a=PI*i/n,b=PI*(i+1)/n,x1=w*cos(a),x2=w*cos(b),y1=4.65+height*sin(a),y2=4.65+height*sin(b)
 const wall=new T.Shape()
 wall.moveTo(x+x1,y1);wall.lineTo(x+x2,y2);wall.lineTo(x+x2,4.68+height);wall.lineTo(x+x1,4.68+height)
 obj(f,new T.ExtrudeGeometry(wall,{depth:len,bevelEnabled:false}),buff,0,0,-len/2)
 const seg=box(f,x+(x1+x2)/2,(y1+y2)/2,0,hypot(x2-x1,y2-y1)+.04,.155,len,'#675f52')
 seg.rotation.z=atan2(y2-y1,x2-x1)
 for(let k of [-1,1]){
 const rim=box(f,x+(x1+x2)/2,(y1+y2)/2,k*len/2,hypot(x2-x1,y2-y1)+.004,.54,.39,i%3===1?sand:trim)
 rim.rotation.z=seg.rotation.z
 }
 }
 }
 arch(0,width)
 for(let k of [-1,1]){
 arch(k*(width+10),8)
 box(f,k*(width+19),4.48,0,2,9,len,buff)
 box(f,k*(width+30),4.21,0,20,8.42,len,sand)
 box(f,0,4.87+height,k*len/2,2*width+78,.54,.44,trim)
 box(f,0,5.89+height,k*len/2,2*width+78,1.64,.37,metal)
 for(let j=-45;j<46;j+=3)box(f,j,5.95+height,k*(len/2+.2),.091,1.79,.11,'#969b97')
 }
 box(f,0,5.44+height,0,width*2+80,1.6,len,'#8b785e')
 for(let k of [-1,1])for(let r of [-.75,.75])box(f,0,6.28+height,k*2.19+r,width*2+78,.12,.15,ink)
 }
 viaduct(2579.7,25.45,8.76,3.87)
 viaduct(2766,30.74,6.67,3.66)
 const narrow=local(g,2713,-1.7)
 box(narrow,0,8.9,0,71,1.75,6,metal)
 for(let j of [-10,14])box(narrow,j,4,0,1.42,8,5.6,buff)
 for(let j of [-1,1])box(narrow,0,10.1,j*2.92,71,.98,.25,copper)
 // Belmore Park and the transport interchange.
 block(g,[[-66,1172],[-8,1086],[111,1138],[69,1266]],.053,'#91b477',-.018,false)
 for(let n=0;n<4;n++){
 let a=[-56+n*33,1170+n*21.7],b=[a[0]+46,a[1]-71]
 edge(g,a,b,2.68,.047,.033,'#e9d1ac')
 }
 for(let n=0;n<29;n++)tree(-48+R(0,116),R(1127,1174),R(1,1.75))
 for(let n=0;n<4;n++){
 const [x,z]=rails[0].offset(2613+n*23,19)
 vehicle(x,z,1,'#c7ebf3',true)
 }
 // Glass strips and rounded north corner of Sydney Dental Hospital.
 const hospital=group(g,78,0,1470,-2.15)
 for(let j=0;j<8;j++){
 const y=5.88+j*3.66
 box(hospital,0,y,1.64,72,1.89,.64,'#90a6b2')
 box(hospital,0,y+1.83,1.63,72,1.8,.65,'#eee9db')
 for(let m=-35;m<=35;m+=2.52)box(hospital,m,y,2,.14,2.2,.18,'#e0e2d8')
 }
 const end=group(g,100,0,1440)
 cyl(end,0,16.8,0,2,32,'#ccd1c8')
 for(let j=0;j<9;j++)cyl(end,0,1.86+j*3.71,0,2.29,3.27,'#94a8ad')
 // Station edge, rail sheds and trains beyond Chalmers Street.
 const concourse=local(g,2940,-19)
 box(concourse,0,2.07,0,1.2,4.14,134,'#ac9071')
 for(let i=0;i<31;i++){
 box(concourse,.7,2.12,-62+i*4,.37,4.32,.37,'#ccaf87')
 box(concourse,.65,3.9,-62+i*4,.44,.38,4.04,trim)
 }
 for(let j=0;j<5;j++){
 let x=-9-j*11
 box(concourse,x,2.12,55,10.76,4.22,201,'#a69c8c')
 box(concourse,x,9.23,55,9.37,.47,187,'#737e85')
 for(let i=0;i<17;i++)box(concourse,x,6.67,-34+i*11,.48,5,.41,metal)
 }
}
