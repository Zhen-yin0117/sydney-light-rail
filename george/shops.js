const shopWalls=[]
const extIds=new Set(tenants.map(t=>t.building).filter(Boolean))
function extensionWall(id,X,Z,w,r){
 if(!extIds.has(id)||w<3)return false
 const path=rails[0],s=path.nearest(X,Z),[x,z]=path.at(s),l=hypot(x-X,z-Z)
 return l<39&&((x-X)*sin(r)+(z-Z)*cos(r))>.62*l
}
function registerShopWall(face,id,X,Z,w,r,awning,name){
 const dx=X-midX(Z)
 if(extensionWall(id,X,Z,w,r)||abs(dx)<32 && abs(dx)>6 && dx*sin(r)<0 && abs(sin(r))>.71 && w>2.65)
 shopWalls.push({face,id,X,Z,w,r,awning,name,side:dx>0?'E':'W',distance:abs(dx)})
}
function registerQVB(face){
 registerShopWall(face,40717424,-28.9+15.2*cos(.0433),85.2-15.2*sin(.0433),186.6,PI/2+.0433,3.55,'QVB')
}
// Project each point onto one street-facing wall. Fit several tenants on a
// single frontage without crossing either end or reversing their order.
function layOutShops(){
 const placed=[]
 for(const t of tenants){
 let best=Infinity,match
 for(const f of shopWalls){
 if(t.building){
 if(f.id!==t.building||!extensionWall(f.id,f.X,f.Z,f.w,f.r))continue
 const desired=cos(f.r)*(t.x-f.X)-sin(f.r)*(t.z-f.Z)
 const score=hypot(max(0,abs(desired)-f.w/2)*1.6,(t.x-f.X)*sin(f.r)+(t.z-f.Z)*cos(f.r))+max(0,4.8-f.w)
 if(score<best){best=score;match={...t,f,desired}}
 continue
 }
 if(f.side!==t.side)continue
 const desired=(f.Z-t.z)/sin(f.r)
 const overflow=max(0,abs(desired)-f.w*.5)
 if(overflow>6)continue
 const score=overflow*3+f.distance*.14+(1-abs(sin(f.r)))*3+max(0,5-f.w)*.3-(t.ref==='w'+f.id?3:0)
 if(score<best){best=score;match={...t,f,desired}}
 }
 if(match)placed.push(match)
 }
 for(const f of shopWalls){
 const line=placed.filter(p=>p.f===f).sort((a,b)=>a.desired-b.desired)
 if(!line.length)continue
 const span=f.w/2-.18,gap=.26,available=span*2-gap*(line.length-1)
 for(const p of line)p.w=min(clamp(1.95+p.title.length*.38,3.55,10),max(3.7,2*(span-abs(p.desired)+1.2)))
 // Reduce only where adjacent signs compete for space.
 let right=span
 for(const p of line.slice().reverse()){
 p.x=min(right-p.w/2,p.desired)
 right=p.x-p.w/2-gap
 }
 let left=-span
 for(const p of line){
 p.x=max(left+p.w/2,p.x)
 left=p.x+p.w/2+gap
 }
 if(left-gap>span){
 const ratio=available/line.reduce((s,p)=>s+p.w,0)
 left=-span
 for(const p of line){p.w*=ratio;p.x=left+p.w/2;left+=p.w+gap}
 }
 for(const p of line){
 p.depth=f.id===40717424?.56:f.awning+.14
 p.X=f.X+cos(f.r)*p.x+sin(f.r)*p.depth
 p.Z=f.Z-sin(f.r)*p.x+cos(f.r)*p.depth
 const line=rails[0],s=line.nearest(p.X,p.Z),[xx,zz]=line.at(s)
 p.s=s

 p.road=p.building?(p.z< -1020&&p.X>200?'Alfred St':p.z>1380?'Chalmers St':p.z>1190?'Eddy Ave':p.z>1130?'Rawson Pl':'George St'):'George St'
 p.side=abs(p.X-xx)>abs(p.Z-zz)?(p.X>xx?'E':'W'):(p.Z>zz?'S':'N')
 p.station=stations.reduce((a,b)=>abs(a.chain[0]-s)<abs(b.chain[0]-s)?a:b).short
 }
 }
 return placed.sort((a,b)=>a.s-b.s)
}
// Lettering is rendered locally. No external images, fonts or API calls.
const typeStyles={
 dark:['1c2329'],black:['101214'],slim:['1b2429','f9f5e9','light'],
 pub:['482226','ffe2a0','serif'],gold:['14272a','efcf91','serif'],
 navy:['192741','f5e8c7','serif'],luxe:['f2ede4','252421','serif'],
 sand:['efdfbf','35251c'],script:['fff4de','97631e','script'],
 white:['faf7f0','222429'],olive:['283e36','fff1cd','serif'],
 chocolate:['462922','ffdeb0','serif'],books:['a50c29','fff6e2','serif'],
 red:['cf1e33'],green:['22863b'],pine:['075240'],teal:['116974'],
 yellow:['ffda31','20222d'],lime:['213a25','b4e456'],blue:['065994'],
 pink:['cb356f'],purple:['722179'],orange:['d8481b'],ochre:['f6cb69','783216'],
 westfield:['faf4e9','c72038','script'],porcelain:['fff2d5','1b2c46','serif']
}
function lettering(p,w,h,blade=false){
 const [ground,ink='fffbef',type]=typeStyles[p.style]
 return texture(Math.round(112*w/h),112,(c,W,H)=>{
 c.fillStyle='#'+ground;c.fillRect(0,0,W,H)
 c.fillStyle=c.strokeStyle='#'+ink;c.textAlign='center';c.textBaseline='middle'
 const serif=type==='serif'
 if(serif){
 c.globalAlpha=.76;c.lineWidth=1.6;c.strokeRect(5,5,W-10,H-10);c.globalAlpha=1
 }
 const slim=type==='light'
 c.font=type==='script'?'italic 95px "Snell Roundhand", Georgia, serif':serif?'bold 69px Georgia, serif':slim?'500 62px "Helvetica Neue", Arial':'bold 76px Arial, sans-serif'
 if('letterSpacing' in c)c.letterSpacing=slim?'10px':serif?'3px':'0px'
 const word=p.title,ww=min(W*.89,c.measureText(word).width)
 c.fillText(word,W/2,H*.54,ww)
 if(p.title==='nab'){
 c.fillStyle='#ea123a';c.beginPath()
 for(let i=0;i<14;i++){let a=i*PI/7-PI/2,d=i%2?15:33;c.lineTo(W/2-ww/2-48+cos(a)*d,H/2+sin(a)*d)}
 c.fill()
 }
 if(!blade&&p.style==='books'){
 for(let i of [0,1]){c.fillRect(i*(W-14),0,14,H)}
 }
 },false)
}
function installFront(p){
 const {f,x,w,depth:d}=p,g=f.face,qvb=f.id===40717424
 const [ground]=typeStyles[p.style]
 const large=p.view!=='-'||p.title==='LOUIS VUITTON'
 const h=qvb?.68:large?1.03:clamp(.5+w*.05,.68,.92)
 p.y=(qvb?4.05:4.29)-h*.5
 box(g,x,p.y,d-.11,w+.064,h+.05,.2,'#'+ground)
 panel(g,x,p.y,d+.004,w,h,lettering(p,w,h))
 if(qvb||f.awning<2.1)return
 displayWindow(p)
 // Hang a double-sided blade at selected entrances for the moving cab view.
 if((large||p.style==='pub'||p.style==='blue'||p.style==='orange')&&w>3.4){
 const bw=1.79,bh=.55,base=group(g,x-w/2+.21,2.98,1.66,PI/2)
 for(let k of [-.63,.63])cyl(base,k,.76,0,.025,1.1,'#2a3032')
 box(base,0,0,0,bw+.04,bh+.045,.115,'#'+ground)
 const m=lettering(p,bw,bh,true)
 for(let i of [-1,1])panel(base,0,0,.063*i,bw,bh,m,i>0?0:PI)
 }
 if(p.title==='DYMOCKS'){
 const blade=group(g,x+w/2-.1,7.32,1.02,PI/2)
 box(blade,0,0,0,1.18,5.2,.12,'#971626')
 const m=texture(128,560,(c,W,H)=>{
 c.fillStyle='#ad1531';c.fillRect(0,0,W,H);c.fillStyle='white';c.font='bold 74px Georgia';c.textAlign='center'
 ;[...p.title].forEach((letter,i)=>c.fillText(letter,64,75+i*72))
 },false)
 for(let i of [-1,1])panel(blade,0,0,.067*i,1.18,5.2,m,i>0?0:PI)
 }
}
function displayWindow(p){
 const books=p.title==='DYMOCKS'||p.title==='MILLIGRAM'
 const bar=['THE MORRISON','THE SHIP INN','PARAGON HOTEL','PALACE HOTEL','GREAT SOUTHERN HOTEL','BAR TOTTI’S','CHARLIE CHANS BAR','ALBION PLACE HOTEL','THE ROYAL GEORGE','ESTABLISHMENT','Cheers Bar'].includes(p.title)
 const luxe=p.title==='WATCHES of SWITZERLAND'||p.title==='ACEBEN PAWNBROKERS'||p.title==='Cartier'||p.title==='LOUIS VUITTON'
 if(!books&&!bar&&!luxe)return
 const trim=luxe?'#c1955e':bar?'#3d3027':'#703227'
 const g=group(p.f.face,p.x,0,.46),width=p.w-.16
 const dark=bar?'#1c3430':luxe?'#cdc2ab':'#241d1c'
 const cvr=['#bd4837','#e3ad5e','#337c7f','#efd8b2','#b84a36','#759fa1','#5a485d']
 const display=texture(512,512,(c,W,H)=>{
 const r=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 r(0,0,W,H,dark)
 if(luxe){
 for(let i=0;i<10;i++)r(i*52,0,7,H,'#d9cdb3')
 for(const j of [98,258,418]){
 const a=c.createRadialGradient(j,256,0,j,233,131)
 a.addColorStop(0,'#fff6d6');a.addColorStop(1,'#fff6d600')
 r(0,0,W,H,a);r(j-66,313,132,200,'#997451');r(j-63,317,126,200,'#e5d4b6')
 r(j-43,300,86,12,'#3d2730')
 c.beginPath();c.ellipse(j,267,35,43,0,0,2*PI);c.fillStyle='#652632';c.fill()
 c.beginPath();c.arc(j,248,29,.1,PI-.1);c.lineWidth=3;c.strokeStyle='#ffdf87';c.stroke()
 }
 }else for(let row=0;row<4;row++){
 const y=147+row*105
 r(0,y,W,10,'#916340');r(0,y+10,W,4,'#4b3628');r(0,y-90,W,4,'#ffe5a9')
 for(let i=0;i<(books?20:12);i++){
 let j=i*(books?25:42)+10,h=44+((i*17+row*21)%34)
 if(books){
 r(j,y-h,22,h,cvr[(i+row*4)%7]);r(j+3,y-h+6,16,4,'#efd99a');r(j+3,y-10,16,3,'#eed6ac')
 }else{
 r(j+7,y-h,9,25,'#a27242');r(j,y-h+20,23,h-20,['#887145','#46614f','#a05237'][i%3]);r(j,y-23,23,14,'#f5dfb5')
 }
 }
 }
 c.beginPath();c.moveTo(0,0);c.lineTo(296,0);c.lineTo(98,512);c.lineTo(0,512);c.fillStyle='#c5e5ff1f';c.fill()
 },false)
 for(let d of [-1,1]){
 const w=(width-1.37)/2
 const a=d*(w+1.37)/2
 box(g,a,1.52,.025,w,3.02,.1,trim)
 panel(g,a,1.69,.084,w-.11,2.53,display)
 box(g,a,.42,.111,w,.058,.14,'#cc9f61')
 box(g,d*.66,1.51,.03,.09,3.02,.18,trim)
 box(g,d*.13,1.16,.06,.04,.7,.08,'#cc9f61')
 }
 box(g,0,3.1,.025,width,.18,.14,trim)
}
