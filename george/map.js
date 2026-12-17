const plan=$('plan'),mapButton=$('mapButton'),pc=plan.getContext('2d')
const atlas=document.createElement('canvas')
atlas.width=4100;atlas.height=8300
let a=atlas.getContext('2d')
function paper(c){c.setTransform(1,0,0,1,650,1660)}
function strokePath(c,p,color,width=0){
 c.beginPath()
 for(let [x,z] of p)c.lineTo(x,z)
 if(width){c.strokeStyle=color;c.lineWidth=width;c.stroke()}
 else{c.fillStyle=color;c.fill()}
}
a.fillStyle='#f9f8f1';a.fillRect(0,0,atlas.width,atlas.height)
paper(a)
strokePath(a,[[-60,-1165],[520,-1101],[800,-1700],[-60,-1700]],'#a8d4e0')
for(let x of [220,267,313,358,402])strokePath(a,[[x,-1088],[x+10,-1175]],'#b1b6af',18)
strokePath(a,[[-71,1178],[-10,1090],[113,1137],[64,1270]],'#ccdfbe')
for(let p of map.groves)strokePath(a,p,'#cce0b9')
for(let [p] of map.eastBuildings)strokePath(a,p,'#c5ced1')
for(let [x,z] of map.eastTrees){a.fillStyle='#97ba8b';a.fillRect(x-2,z-2,4,4)}
for(let [p,name,n] of [...map.roads,...map.eastRoads])strokePath(a,p,'#e3e3dd',n*3.13+1.1)
for(let [id,p] of map.buildings){
 strokePath(a,p,'#d9dddc');strokePath(a,p,'#b7c4c5',.47)
}
strokePath(a,map.qvb,'#f0cf9a');strokePath(a,map.qvb,'#c59458',.8)
for(let [x,y,r] of map.domes){
 a.beginPath();a.arc(x,y,r,0,TAU);a.fillStyle='#70a299';a.fill()
}
for(let [x,y] of map.trees){a.beginPath();a.arc(x,y,1.9,0,TAU);a.fillStyle='#9fbf8d';a.fill()}
for(let line of [...map.tracks,...map.l3.tracks,...map.branches])strokePath(a,line,'#766d70',.94)
function atlasLabel(x,z,s,ang=0,heavy=false){
 a.save();a.translate(x,z);a.rotate(ang);a.textAlign='center';a.textBaseline='middle'
 a.font=(heavy?'bold 11':'500 10')+'px Arial'
 a.lineWidth=3;a.strokeStyle='#fffef6ee';a.strokeText(s,0,0)
 a.fillStyle='#304455';a.fillText(s,0,0);a.restore()
}
for(let st of [...stops2,...stops3.slice(10)]){
 for(let p of st.edges)strokePath(a,p,'#4a5358',.58)
 for(let p of st.roofs)strokePath(a,p,'#7b8c96')
 atlasLabel(st.x-(st.i===0||st.i>=8?0:42),st.z+(st.i===0||st.i>=8?22:0),st.short,0,true)
}
for(let [z,n] of [[-817,'Grosvenor'],[-252,'King'],[-24,'Market'],[216.7,'Park'],[373,'Bathurst'],[598,'Liverpool'],[753,'Goulburn']])atlasLabel(midX(z)+51,z,n+' St')
for(let [x,z,n] of [[286,-1009,'Gateway'],[173,-1110,'Circular Quay'],[-82,1265,'Central Station'],[9,1197,'Belmore Park'],[-123,952,'Capitol Square'],[50,62,'Hilton'],[57,145,'The Galeries'],[-51,249,'Town Hall'],[52,-357,'GPO'],[-5,-674,'MetCentre'],[-26,-579,'Brookfield'],[47,-176,'Strand Arcade']])atlasLabel(x,z,n)
function innerMap(x,z){
 pc.fillStyle='#faf8f1';pc.fillRect(0,0,424,780)
 pc.setTransform(2,0,0,2,212-2*x,390-2*z)
 for(let p of map.l1.water)strokePath(pc,p,'#a2d5e6')
 for(let p of map.l1.parks)strokePath(pc,p,'#c5e0bc')
 for(let [p,,n] of map.l1.roads)if(abs(p[0][0]-x)<470&&abs(p[0][1]-z)<510)strokePath(pc,p,'#deddd9',n*3.3)
 for(let [,p]of map.l1.blocks)if(abs(p[0][0]-x)<310&&abs(p[0][1]-z)<400)strokePath(pc,p,'#c9ced0')
 for(let p of map.l1.tracks)strokePath(pc,p,'#847b7a',1.4)
 for(let st of stops1){
  if(abs(st.z-z)>220||abs(st.x-x)>164)continue
  pc.font='bold 10px Arial';pc.fillStyle='#1d3141';pc.lineWidth=3;pc.strokeStyle='white'
  pc.strokeText(st.short,st.x-25,st.z-12);pc.fillText(st.short,st.x-25,st.z-12)
 }
}
function plotTrains(s1,s2){
 if(plan.hidden||document.body.classList.contains('clear'))return
 const [x,z]=rails[0].at(s1-16)
 pc.setTransform(1,0,0,1,0,0);if(isL1())innerMap(x,z);else pc.drawImage(atlas,650+x-106,1660+z-195,212,390,0,0,424,780)
 pc.setTransform(2,0,0,2,212-2*x,390-2*z)
 if(isL1()||z>2850){
 const line=[]
 for(let s=max(0,s1-266);s<min(rails[0].length,s1+245);s+=3)line.push(rails[0].at(s))
 strokePath(pc,line,'#d6193966',2.2)
 }
 for(let k of [1,0]){
 let path=rails[k],s=k?s2:s1,f=k?'#245e92':'#d91732',line=[]
 if(s==null)continue
 for(let j=0;j<=(isL1()?33:67);j++)line.push(path.at(s-j))
 strokePath(pc,line,'#fffdf6',4);strokePath(pc,line,f,2.68)
 let [x,z]=line[0]
 pc.beginPath();pc.arc(x,z,4.2,0,TAU);pc.fillStyle=f;pc.fill();pc.strokeStyle='white';pc.lineWidth=1.4;pc.stroke()
 let offset=k?-19:19
 pc.fillStyle=f;pc.beginPath();pc.roundRect(x+offset-11.5,z-6,23,13,4);pc.fill()
 pc.fillStyle='white';pc.textAlign='center';pc.font='bold 9px Arial';pc.fillText(lineCode,x+offset,z+3.5)
 }
 pc.setTransform(2,0,0,2,0,0)
 pc.fillStyle='#122a40';pc.fillRect(12,374,50,2.5);pc.fillRect(12,370,1.6,6);pc.fillRect(61,370,1.6,6)
 pc.font='bold 10px Arial';pc.fillText('50 m',30,365)
 pc.fillText('N',196,19);strokePath(pc,[[196,23],[201,39],[196,36],[191,39]],'#13293b')
}
mapButton.onclick=()=>{
 plan.hidden=!plan.hidden;mapButton.setAttribute('aria-pressed',String(!plan.hidden))
}
plan.onclick=()=>mapButton.click()
