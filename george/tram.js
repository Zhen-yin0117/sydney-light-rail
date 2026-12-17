const interior=texture(256,480,(c,w,h)=>{
 function rect(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
 rect(0,0,w,h,'#535e68');rect(0,16,w,10,'#fff3bf')
 rect(0,53,w,274,'#8e989f');rect(10,72,236,155,'#223444')
 rect(0,331,w,149,'#303849');rect(124,54,8,277,'#445465')
 for(let i of [0,176]){
 rect(i,211,80,107,'#1a4573');rect(i,291,80,14,'#35638a')
 rect(i+28,303,12,37,'#9da4ac')
 }
 for(let x of [31,219]){
 rect(x,20,6,369,'#ecbc58');rect(x+1,20,1,369,'#fff3bc')
 }
 rect(0,43,256,5,'#e5b253');rect(0,450,w,12,'#7c8790')
 rect(0,462,w,10,'#d79d3a')
},false)
const black='#101c28',mask='#172231',silver='#d0d7da',white='#f5f2e8',tramRed='#e51930',wine='#9c1731';
function glazing(windshield){
 return texture(512,512,(c,w,h)=>{
 let grad=c.createLinearGradient(0,0,0,h);
 for(let [v,f] of [[0,'#172634'],[.12,'#3d5c74'],[.42,'#53728a'],[.43,'#314a5e'],[1,'#172634']])grad.addColorStop(v,f)
 c.fillStyle=grad;c.fillRect(0,0,w,h)
 for(let i=0;i<10;i++){
 let x=i*52,y=R(82,315)
 c.fillStyle=pick(['#8da6b425','#13213167','#18283580','#18394c85']);c.fillRect(x,y,52,512)
 for(let j=0;j<9;j++){c.fillStyle='#bfd5d618';c.fillRect(x+3,y+12*j,44,6)}
 }
 for(let i=0;i<4;i++){
 let x=i*158,y=R(296,418);c.fillStyle='#091522b0';c.beginPath();c.ellipse(x,y,26,37,0,0,TAU);c.fill();c.beginPath();c.ellipse(x,y+75,58,55,0,0,TAU);c.fill()
 }
 c.fillStyle='#cae3ee40';c.beginPath();c.moveTo(157,0);c.lineTo(357,0);c.lineTo(217,512);c.lineTo(152,512);c.lineTo(231,259);c.lineTo(11,259);c.fill()
 c.fillStyle='#d7f4ff42';c.fillRect(0,44,512,6)
 if(!windshield){c.fillStyle='#ffecdba3';c.fillRect(14,70,485,5)}
 },false)
}
const pane=glazing(false),screen=glazing(true)
const lampWhite=new T.MeshBasicMaterial({color:0xffffdf}),lampRed=new T.MeshBasicMaterial({color:0xff3033})
const doorSticker=texture(128,172,(c,w,h)=>{
 c.fillStyle='#ecece2';c.fillRect(0,0,w,h);c.fillStyle='#ce233a';c.fillRect(7,10,114,15)
 c.fillStyle='#283749';for(let i=0;i<5;i++)c.fillRect(9,34+i*10,109,5)
 c.fillStyle='#3476a5';c.beginPath();c.arc(65,124,27,0,TAU);c.fill()
})
function quad(g,coords,m){
 let geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(coords.flat(),3));geo.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));geo.setIndex([0,1,2,2,3,0]);geo.computeVertexNormals()
 let a=mat(m);a.side=T.DoubleSide;return obj(g,geo,a)
}
function cab(g,start,dest,tail,number){
 const rings=[
 [.14,.91,-.26,-.5,1.12],[.32,1.04,-.075,-.37,1.25],[.79,1.066,0,-.31,1.302],[1.1,1.093,-.018,-.37,1.308],[1.275,1.10,-.082,-.44,1.308],[2.93,1.05,-.733,-1.065,1.308],[3.23,1.02,-.872,-1.242,1.285],[3.46,.87,-1.10,-1.50,1.14]
 ]
 function row(a){
 let [y,w,z,d,r]=a
 return [[-r,y,-1.99],[-r,y,d],[-w,y,z-.12],[-w*.64,y,z-.034],[0,y,z],[w*.64,y,z-.034],[w,y,z-.12],[r,y,d],[r,y,-1.99]].map(([x,y,z])=>[x,y,z+start])
 }
 for(let j=0;j<rings.length-1;j++){
 let a=row(rings[j]),b=row(rings[j+1])
 for(let i=0;i<8;i++){
 let front=i>=2&&i<=5,corner=i===1||i===6
 let color=front?(j===4?screen:black):j<3||j===6?tramRed:corner&&j>=1&&j<=5?silver:j===4?'#253949':mask
 if(corner&&j>=1&&j<=5)color=silver
 if(front&&j===4)continue
 quad(g,[a[i],a[i+1],b[i+1],b[i]],color)
 }
 }
 let a=row(rings[4]),b=row(rings[5]);quad(g,[a[2],a[6],b[6],b[2]],screen)
 quad(g,[[-1.14,3.46,start-1.99],[1.14,3.46,start-1.99],[1.14,3.46,start-1.45],[-1.14,3.46,start-1.45]],tramRed)
 quad(g,[[-1.14,3.46,start-1.5],[1.14,3.46,start-1.5],[.87,3.46,start-1.2],[-.87,3.46,start-1.2]],tramRed)
 const led=panel(g,0,2.822,start-.749,1.88,.303,destinationSign(dest.includes('Circular'),'#111b25','#ffbb3b'))
 led.rotation.x=-.376
 panel(g,0,1.028,start-.001,.94,.158,sign('NSW    Transport','#111c27','#f2f6f3',6)).rotation.x=-.09
 box(g,0,.767,start-.018,1.82,.043,.03,wine)
 for(let s of [-1,1]){
 box(g,s*1.026,.811,start-.123,.157,.39,.044,black)
 for(let j=0;j<3;j++)box(g,s*1.044,.714+.097*j,start-.079,.082,.049,.035,tail?lampRed:lampWhite)
 for(let i=0;i<6;i++)box(g,s*.767,.401+i*.036,start-.121,.351,.016,.013,'#43505b')
 rod(g,vec(s*1.225,2.727,start-1.197),vec(s*1.422,2.61,start-1.264),.036,black)
 box(g,s*1.407,2.548,start-1.275,.11,.118,.224,mask)
 let lamp=box(g,s*1.043,.817,start-.106,.096,.255,.048,tail?lampRed:lampWhite);lamp.rotation.z=-s*.041
 rod(g,vec(.18*s,1.244,start-.083),vec(.778*s,1.97,start-.372),.019,black)
 rod(g,vec(.064*s,1.293,start-.082),vec(.568*s,1.798,start-.301),.011,metal)
 rod(g,vec(s*1.096,.435,start-.123),vec(s*1.108,1.21,start-.183),.051,silver)
 }
 panel(g,.859,1.462,start-.251,.17,.156,sign(number,'#203846','#ffffff',1.4)).rotation.x=-.38
}
const lengths=[7.25,6.04,5.7,6.04,7.25]
function carriage(k,j,len,doors,tail){
 let car=group(scene),g=group(car),cabEnd=j===0||j===4,F=len/2,cut=cabEnd?1.947:0,b=F-cut,a=-F,d=b-a,z=(a+b)/2,color=cabEnd?tramRed:white
 if(j===4)g.rotation.y=PI
 box(g,0,.42,z,2.548,.57,d,color)
 box(g,0,1.824,z,2.56,2.281,d,mask)
 box(g,0,3.104,z,2.59,.355,d,color)
 box(g,0,3.348,z,2.366,.239,d,white)
 box(g,0,3.507,z,1.84,.163,d*.78,'#9da6ad')
 box(g,0,3.646,z-.42,1.5,.132,d*.47,'#bfc9c9')
 for(let x of [-.5,.5])for(let i=0;i<9;i++)box(g,x,3.727,z-.42+(i-4)*.187,.67,.044,.094,metal)
 for(let s of [-1,1]){
 box(g,s*1.29,3.012,z,.035,.075,d,'#576270')
 box(g,s*1.29,1.026,z,.035,.069,d,'#60717d')
 box(g,s*1.291,.819,z,.039,.261,d,color)
 box(g,s*1.297,.267,z,.022,.068,d,cabEnd?wine:'#a3adb6')
 let count=Math.max(2,Math.round(d/1.48)),span=(d-.22)/count
 for(let l=0;l<count;l++){
 let u=a+.11+(l+.5)*span
 panel(g,1.289*s,1.989,u,span-.085,1.545,pane,s*PI/2)
 }
 if(cabEnd){
 let l=group(g,s*1.314,.645,b-.81,s*PI/2)
 panel(l,0,0,0,1.22,.245,sign('NSW   Transport','#c31933','#fff5ed',5))
 }
 let portals=cabEnd?[a+1.39]:j===2?[]:[-1.24,1.24]
 for(let q of portals){
 let frame=group(g,s*1.299,1.637,q,s*PI/2)
 box(frame,0,0,0,1.54,2.642,.022,black)
 panel(frame,0,.026,.014,1.35,2.51,interior)
 box(frame,0,-1.2,.019,1.39,.063,.037,'#efc43c')
 for(let side of [-1,1]){
 let leaf=group(frame,side*.362,0,.026)
 box(leaf,0,0,0,.706,2.532,.021,'#28313a')
 panel(leaf,0,.301,.013,.62,1.656,pane)
 panel(leaf,0,-.83,.015,.251,.37,doorSticker)
 box(leaf,0,-.578,.017,.616,.026,.022,'#e2bc4b')
 box(leaf,side*.328,0,.014,.028,2.53,.019,'#a1acb1')
 cyl(leaf,-side*.22,-.443,.033,.043,.025,'#ffe272').rotation.x=PI/2
 doors.push({leaf,side,platformSide:j===4?-s:s});leaf.userData.moving=true;batch(leaf)
 }
 }
 }
 for(let q of [-1,1])for(let s of [-1,1])cyl(g,s*.77,.245,q*1.37,.244,.19,'#18212b').rotation.z=PI/2
 for(let side of [-1,1]){
 box(g,side*1.244,3.341,z,.04,.077,d,'#aeb7bd')
 for(let dz of [-1,1])box(g,side*1.234,.231,z+dz*d*.31,.088,.141,d*.23,'#3e4852')
 if(!cabEnd&&j===2){
 let f=group(g,1.303*side,2.5,0,side*PI/2)
 panel(f,0,0,0,1.319,.203,destinationSign(k,'#101c28','#ffc461'))
 }
 }
 shade(g,0,.052,-.28,3.84,len*1.46)
 if(cabEnd)cab(g,F,k?'L2   Circular Quay':'L2   Randwick',tail,k?'26':'19')
 // Keep each sliding leaf independent when batching.
 const keep=doors.filter(({leaf})=>leaf.parent.parent===g)
 keep.forEach(o=>{o.frame=o.leaf.parent;o.leaf.removeFromParent()})
 batch(g);keep.forEach(o=>o.frame.add(o.leaf))
 return car
}
function consist(k){
 const parts=[],doors=[]
 let distance=0;const collectors=[]
 for(let u=0;u<2;u++){
 for(let j=0;j<5;j++){
 let l=lengths[j]
 let m=carriage(k,j,l,doors,j===4)
 if(j===2){
 const pant=group(m,0,3.76,0)
 for(let x of [-.37,.37]){
 rod(pant,vec(x,0,-.76),vec(x,.78,.665),.038,metal)
 rod(pant,vec(x,.78,.665),vec(x,1.71,-.401),.029,dark)
 cyl(pant,x,.016,-.76,.073,.16,wine)
 }
 for(let dz of [-.115,.115])box(pant,0,1.73,-.401+dz,1.567,.048,.064,ink)
 batch(pant);collectors.push({m,pant})
 }
 parts.push({m,d:distance+l/2,l});distance+=l
 if(j<4){
 let joint=group(scene);box(joint,0,1.797,0,2.38,3.16,.39,'#30343a')
 for(let i=-2;i<=2;i++)box(joint,0,1.8,i*.057,2.462,3.19,.031,'#6a7071')
 batch(joint);parts.push({m:joint,d:distance+.09,l:.32});distance+=.18
 }
 }
 if(u===0){
 let joint=group(scene);box(joint,0,.5,0,.6,.38,1.68,metal)
 parts.push({m:joint,d:distance+.5,l:1});distance+=1
 }
 }
 return {length:distance,place(s,open,sideAtStop,visible=true){
 const path=rails[k]
 for(let {m,d,l} of parts){
 m.visible=visible&&(!isL1()||d<33);if(!m.visible)continue
 let a=path.at(s-d-l*.5),b=path.at(s-d+l*.5)
 const h1=isL1()?railHeight(...a):0,h2=isL1()?railHeight(...b):0
 m.position.set((a[0]+b[0])/2,.038+(h1+h2)*.5,(a[1]+b[1])/2)
 m.rotation.set(-atan2(h2-h1,l),atan2(b[0]-a[0],b[1]-a[1]),0,'YXZ')
 }
 for(let {leaf,side,platformSide} of doors)leaf.position.x=side*(.362+(sideAtStop===platformSide?open*.642:0))
 for(let {m,pant} of collectors)pant.scale.y=isL1()?1:.08+.92*clamp((m.position.z-307)/18,0,1)
 }}
}
const displays=[]
function destinationSign(northbound,bg,fg){
 const choices=['L2','L3','L1'].map(code=>sign(code+'  '+(code==='L1'?(northbound?'Central':'Dulwich Hill'):northbound?'Circular Quay':code==='L3'?'Kingsford':'Randwick'),bg,fg,7))
 const m=choices[0].clone()
 displays.push(third=>{m.map=choices[third===1?2:+third].map;m.needsUpdate=true})
 return m
}
let trains=[consist(0),consist(1)]
