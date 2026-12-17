// Harbour scenery shares the George St origin. The shoreline, buildings,
// Bennelong Point and bridge alignment were traced from the OSM extract.
let operaLight
const bridgeGlow=new T.MeshBasicMaterial({color:0xffde97})
const waterfront=group(scene),ferries=[]
function harbourScenery(){
 const root=waterfront
 const masts='#425869',deck='#344552',ivory='#fffaf0'
 for(let p of bay.land){
 block(root,p,1.62,'#dbceaf',-.59,false)
 for(let i=1;i<p.length-3;i++)edge(root,p[i-1],p[i],1.18,.59,1.63,'#987859',0,false)
 }
 block(root,[[420,-2300],[760,-2247],[1000,-2220],[1430,-1920],[1550,-3000],[-380,-3000],[-140,-2400]],3,'#849c6b',-1,false)
 for(let [id,p,h] of bay.buildings){
 const x=p[0][0],z=p[0][1]
 if(id===556172798)h=13
 let f=group(root)
 let base=pick(['#d6b494','#e2c490','#b4805d','#efdfb9']),style=pick([1,2,4])
 const modern=x>495||id===152761368||id===556172798
 if(modern){base='#eae6d7';style=3}
 block(f,p,h,base,.91,false)
 walls(p,(X,Z,w,r)=>{
 if(w<4.6||h<4)return
 const side=group(f,X,0,Z,r)
 repeatPanel(side,0,h*.5+1,.09,w,h-.6,facades[style],max(1,Math.round(w/3.1)),max(1,Math.round(h/3.5)))
 if(modern&&w>8){
 for(let y=2;y<h+2;y+=3.6)box(side,0,y,.24,w+.4,.57,1.17,ivory,0,false)
 }else box(side,0,h+1,.01,w+.2,.66,.56,base,0,false)
 })
 }
 for(let [x,z] of bay.trees){
 if(x< -10||z< -1890||x>642&&z< -1390||z> -1210&&x<240)continue
 const h=R(6,13)
 cyl(root,x,h*.4,z,.41,h*.81,'#6b5a42',false)
 for(let i=0;i<3;i++)ball(root,x+R(-3,3),h+R(-1,2),z+R(-3,3),R(3,6),R(3,5),R(3,6),pick(['#527760','#668553','#719653','#95a758']))
 }
 addForeshore(root)
 // The two arches run parallel to the line connecting the OSM pylon pairs.
 // Deck clearance 53 m, 503 m main span, 134 m crown, 89 m pylons.
 const bridge=group(root,340,0,-2076,-.48)
 box(bridge,0,55,0,49,4,1149,deck,0,false)
 for(let s of [-1,1]){
 for(let d of [2,13,22])box(bridge,s*d,57.1,0,.34,.18,1149,'#d5cdc0',0,false)
 const face=group(bridge,s*15,0,0)
 for(let z of [-283,283]){
 box(face,0,19,z,19,38,37,'#b3a186')
 box(face,0,60,z,15,48,26,'#baaf98')
 for(let y of [34,37,80,83])box(face,0,y,z,18,1.5,29,'#dfcfaa')
 box(face,0,86,z,13.8,6,24,'#b6a589')
 for(let a of [-1,1]){
 for(let j=-1;j<=1;j++)box(face,0,68,z+a*13.14,1.23,14,.68,masts).position.x=j*3.6
 for(let j=-2;j<=2;j++)box(face,a*7.67,68,z+j*4,1.1,14,1.54,masts)
 }
 }
 for(let k of [-1,1])for(let j=0;j<6;j++){
 const z=k*(316+j*47)
 box(face,0,26,z,3.32,52,4.4,deck,0,false)
 rod(face,vec(0,45,z),vec(0,54,z+k*22),1.08,masts)
 rod(face,vec(0,45,z),vec(0,54,z-k*22),1.08,masts)
 }
 const pt=(i,top)=>{let t=i/14-1;return vec(0,top?131.76-68*t*t:113.76-107*t*t,t*251.5)}
 for(let i=0;i<=28;i++){
 let a=pt(i,0),b=pt(i,1)
 rod(face,a,b,1.27,deck)
 for(let n of [a,b])ball(face,n.x,n.y,n.z,1.29,1.29,1.29,bridgeGlow)
 if(a.y>56)rod(face,vec(0,56,a.z),a,.54,deck)
 if(s>0)rod(bridge,vec(-15,b.y,b.z),vec(15,b.y,b.z),1.06,masts)
 if(i===28)continue
 const c=pt(i+1,0),d=pt(i+1,1)
 rod(face,a,c,2.04,deck);rod(face,b,d,2.24,deck)
 rod(face,i<14?b:a,i<14?c:d,1.14,masts)
 if(s>0)rod(bridge,vec(-15,b.y,b.z),vec(15,d.y,d.z),.74,masts)
 }
 }
 for(let x of [-6,6]){
 cyl(bridge,x,143,0,.34,20,metal)
 box(bridge,x,150,3.63,.19,4,7.3,'#163969')
 }
 // Two halls and the smaller restaurant stand on a stepped sandstone podium.
 const opera=group(root,750,1.14,-1539,-.23)
 opera.scale.set(120/113,1,183/168.71)
 box(opera,0,4.9,-6,111,10.3,142,'#b2805c')
 box(opera,0,10.55,-6,113,1.13,144,'#f1dbbb')
 for(let i=0;i<35;i++)box(opera,-8,10.63-i*.286,65+i*.74,84,.66,1.1,i%2?'#c49c76':'#d2af89')
 for(let k of [-1,1]){
 box(opera,k*55.6,5.52,-8,1,4.45,121,glass)
 for(let j=-60;j<55;j+=3.1)box(opera,k*56,5.52,j,.86,4.76,.54,'#d4ae8b')
 }
 const tile=operaLight=new T.MeshLambertMaterial({color:0xfffbeb,emissive:0x25241d,side:T.DoubleSide})
 const shadowGlass=new T.MeshLambertMaterial({color:0x293e49,side:T.DoubleSide})
 function shell(x,z,h,w,l,dir){
 const g=group(opera,x,11,z,dir>0?0:PI)
 // Fan-shaped ribs meet at the springing on either side. Each roof is
 // an independent curved mesh, with a recessed glazed opening and lip.
 function roof(q,t){
 const v=abs(q)
 return vec(q*w*(1-.946*t*t),h*(1-v**1.59)*cos(t*PI*.5),
 l*(.23*t-.62*(1-t)**1.34+.54*v**1.6*(1-t)))
 }
 function surface(fn,m,rows,cols){
 let a=[],idx=[]
 for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
 let v=fn(i*2/cols-1,j/rows);a.push(v.x,v.y,v.z)
 let b=j*(cols+1)+i
 if(i&&j)idx.push(b-cols-2,b-1,b,b-cols-2,b,b-cols-1)
 }
 let geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(a,3));geo.setIndex(idx);geo.computeVertexNormals()
 obj(g,geo,m)
 }
 surface(roof,tile,36,56)
 function windowAt(q,v){
 let p=roof(q,0)
 p.z+=.3+v*l*.21;p.y*=1-v
 return p
 }
 surface(windowAt,shadowGlass,5,48)
 for(let y of [.31,.59,.85])for(let j=-15;j<15;j++)rod(g,windowAt(j/16,y),windowAt((j+1)/16,y),.095,brass)
 for(let i=-16;i<16;i++){
 const u=i/16
 rod(g,roof(u,0),roof(u+.0625,0),.76,ivory)
 if(i%2===0)rod(g,windowAt(u,0),windowAt(u,1),.22,'#977c54')
 }
 for(let q of [-.8,-.6,-.4,-.2,.2,.4,.6,.8])for(let j=0;j<9;j++)rod(g,roof(q,j/9),roof(q,(j+1)/9),.119,'#ecdebf')
 for(let j=0;j<12;j++)rod(g,roof(0,j/12),roof(0,(j+1)/12),.56,ivory)
 }
 for(let [x,z,r] of [[-25,-9,1],[26,5,.85]]){
 shell(x,z-45*r,28*r,21*r,27*r,1)
 shell(x,z-18*r,42*r,25*r,40*r,1)
 shell(x,z+7*r,55*r,27*r,53*r,1)
 shell(x,z+19*r,39*r,26*r,45*r,-1)
 }
 shell(33,52,18,14,23,-1)
 shell(33,45,14,13,16,1)
 // Small moving ferries for scale in the channel.
 for(let i=0;i<3;i++){
 const f=group(scene)
 ferries.push(f)
 box(f,0,.46,0,10.8,1.8,33,'#155447')
 box(f,0,1.53,0,11.16,.43,34,'#263e42')
 for(let y of [2.76,4.97]){
 box(f,0,y,0,9.94,2.15,27,'#eebd31')
 box(f,0,y+.14,0,10.09,1.11,27.13,glass)
 for(let n=-6;n<=6;n++)box(f,0,y+.12,n*2,10.14,1.23,.18,'#eee1ba')
 box(f,0,y+1.07,0,10.8,.26,28,'#fff9e6')
 }
 box(f,0,6.86,8,6.64,1.98,5.66,'#eaad34')
 box(f,0,7.19,8,6.87,1.12,5.82,glass)
 cyl(f,0,8.17,1,.145,4.88,metal)
 for(let k of [-1,1]){
 cyl(f,k*3.62,6.63,-7,.94,3.6,'#1d6455')
 box(f,k*8,.12,-30,.78,.096,31,'#c0e0d9',-k*.24,false)
 }
 batch(f)
 }
 batch(root)
}
function moveFerries(t,z){
 if(quayTrain){
 const dx=145-(t*5.1)%410
 quayTrain.position.set(277+dx,7.65,-1081+dx*.11)
 quayTrain.visible=z< -681
 }
 waterfront.visible=z< -545
 ferries.forEach((f,i)=>{
 f.visible=waterfront.visible
 const a=t*.026+i*2.08
 f.position.set(376+53*sin(a)+i*26,.2+.14*sin(1.87*t+i),-1520+264*cos(a))
 f.rotation.y=atan2(53*cos(a),-264*sin(a))
 })
}
harbourScenery()
