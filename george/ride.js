const play=$('pause'),seek=$('seek'),speed=$('speed'),views=[...document.querySelectorAll('nav button')]
let shopFocus=null
let isPlaying=true,rate=1,mode=0
let time=0,previous=performance.now(),az=.56,tilt=.335,radius=17.5,azGoal=az,tiltGoal=tilt,radGoal=radius;
let bayIndex=0,autoIntro=true
const scenic=[...$('bayViews').querySelectorAll('button')]
function scenicView(i){
 bayIndex=i
 const settings=isL1()?[[.86,.405,495],[.04,.25,183],[1.18,.30,242],[2.55,.32,245]][i]:[[-.23,.248,665],[-1.43,.178,232],[1.17,.202,665],[-.43,.643,76]][i]
 ;[az,tilt,radius]=settings;azGoal=az;tiltGoal=tilt;radGoal=radius
 scenic.forEach((b,k)=>b.classList.toggle('active',i===k))
 resize()
}
scenic.forEach((b,i)=>b.onclick=()=>{autoIntro=false;isPlaying=false;showPlay();scenicView(i)})
function resize(){
 renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight
 camera.fov=mode===4?clamp(2*Math.atan((bayIndex===3?.81:bayIndex?.62:.72)/camera.aspect)*180/PI,36,123):camera.aspect<1?62:50;camera.updateProjectionMatrix()
}
function preset(i){
 shopFocus=null;$('openShops').classList.remove('selected')
 mode=i;resize();views.forEach((b,j)=>b.classList.toggle('on',i===j))
 $('bayViews').hidden=i!==4
 if(i===4){scenicView(0);return}
 const pr=[[.56,.335,17.5],[.53,.057,16],[.255,.72,95],[0,.036,1]][i]
 ;[azGoal,tiltGoal,radGoal]=pr
 az=azGoal;tilt=tiltGoal;radius=radGoal
}
function selectView(i){
 if(i===4){jump(isL1()?calls[4].arrival+2:0);isPlaying=false;showPlay();autoIntro=false;if(!$('plan').hidden)mapButton.click()}
 else if(mode===4&&!autoIntro){isPlaying=true;showPlay()}
 preset(i)
}
views.forEach((b,i)=>b.onclick=()=>selectView(i))
const world=$('world'),pointer=new Map()
function distance(){let [a,b]=[...pointer.values()];return hypot(a.x-b.x,a.y-b.y)}
world.onpointerdown=e=>{
 if(mode===4){isPlaying=false;autoIntro=false;showPlay()}
 pointer.set(e.pointerId,{x:e.clientX,y:e.clientY});world.setPointerCapture(e.pointerId);$('hint').style.opacity=0
}
function zoom(d){if(mode===4){isPlaying=false;autoIntro=false;showPlay();radGoal=clamp(radGoal*d,70,1150);return}if(shopFocus){radGoal=clamp(radGoal*d,2.2,16);return}if(mode===3){camera.fov=clamp(camera.fov*d,32,90);camera.updateProjectionMatrix()}else radGoal=clamp(radGoal*d,6.6,146)}
world.onpointermove=e=>{
 let prev=pointer.get(e.pointerId);if(!prev)return
 if(pointer.size===2){
 let old=distance();pointer.set(e.pointerId,{x:e.clientX,y:e.clientY});zoom(old/max(distance(),1));return
 }
 let dx=e.clientX-prev.x,dy=e.clientY-prev.y
 azGoal+=dx*.006*(mode===3&&!shopFocus?1:-1);tiltGoal=clamp(tiltGoal+dy*.005,mode===3||shopFocus?-.72:.015,1.49)
 if(mode===3&&!shopFocus)azGoal=clamp(azGoal,-1.45,1.45)
 pointer.set(e.pointerId,{x:e.clientX,y:e.clientY})
}
world.onlostpointercapture=world.onpointercancel=world.onpointerup=e=>pointer.delete(e.pointerId)
world.onwheel=e=>{e.preventDefault();zoom(Math.exp(clamp(e.deltaY*.0016,-.26,.26)))}
world.oncontextmenu=e=>e.preventDefault()
function showPlay(){
 play.innerHTML='<svg viewBox="0 0 20 20"><path d="'+(isPlaying?'M4 3H8V17H4ZM12 3H16V17H12Z':'M5 2L18 10 5 18Z')+'"/></svg>'
 play.setAttribute('aria-label',isPlaying?'暂停':'播放')
}
play.onclick=()=>{leaveShop();if(mode===4&&!isPlaying)preset(0);isPlaying=!isPlaying;showPlay()}
$('reset').onclick=()=>{jump(0);autoIntro=!isL1();isPlaying=true;showPlay();preset(isL1()?0:4)}
$('rate').onclick=()=>{rate=rate===1?2:rate===2?4:rate===4?.5:1;$('rate').textContent=rate+'×'}
function jump(t){leaveShop();if(mode===4)preset(0);time=clamp(t,0,duration-.001);sound.seek()}
seek.oninput=()=>jump(Number(seek.value)/10000*duration)
let labels
function stationButtons(){
 document.querySelector('.names').replaceChildren()
 document.querySelectorAll('.bar i').forEach(el=>el.remove())
 labels=calls.map((call,i)=>{
 let b=document.createElement('button'),m=document.createElement('i')
 b.textContent=call.short;b.title='跳到 '+call.name+' 进站前'
 let left=100*(call.arrival+3)/duration+'%'
 b.style.left=m.style.left=left
 b.onclick=()=>{jump(call.announce-.72);isPlaying=true;showPlay();if(!i&&!isL1()){autoIntro=true;preset(4)}}
 document.querySelector('.names').append(b);document.querySelector('.bar').append(m)
 return {b,m}
})

 }
function switchRoute(third,initial=false){
 const wasFirst=isL1(),first=third===1
 const beyond=south.sample(time).d>=map.fork[0]
 if(!initial&&first===wasFirst&&(first||third===isL3()))return
 if(!initial)leaveShop()
 setSchedule(third)
 views[4].title=first?'查看达令港':'查看悉尼港';inner.visible=first;cbdLayer.visible=!first
 document.body.classList.toggle('innerwest',first)
 scenic.forEach((b,i)=>b.textContent=(first?['达令港','皮尔蒙特桥','海事博物馆','ICC 会展中心']:['环形码头','悉尼歌剧院','海港大桥','轻轨站'])[i])
 if(first!==wasFirst){if(mode===4){isPlaying=true;showPlay()}time=first?0:calls[7].arrival+2;autoIntro=false;preset(0)}
 else if(beyond&&!initial){time=calls[9].arrival+2;showPlay()}
 displays.forEach(change=>change(third))
 sound.seek()
 document.body.classList.toggle('kingsford',isL3())
 for(const n of [1,2,3])$('line'+n).setAttribute('aria-pressed',String(lineCode==='L'+n))
 $('plan').setAttribute('aria-label',lineCode+' 北向地图')
 $('routeCredit').textContent=first?'L1 DULWICH HILL':third?'L3 KINGSFORD':'L2 RANDWICK'
 stationButtons()
}
$('line1').onclick=()=>switchRoute(1)
$('line2').onclick=()=>switchRoute(false)
$('line3').onclick=()=>switchRoute(true)
switchRoute(false,true)
$('info').onclick=()=>$('notes').showModal()
$('close').onclick=()=>$('notes').close()
$('geo').href=URL.createObjectURL(new Blob([JSON.stringify(map)],{type:'application/json'}))
$('hide').onclick=$('reveal').onclick=()=>document.body.classList.toggle('clear')
window.onkeydown=e=>{
 if($('notes').open||shopDialog.open)return
 if(e.key==='Escape'){weatherPanel.hidden=true;$('weatherButton').setAttribute('aria-expanded','false');leaveShop()}
 if(e.key.toLowerCase()==='b')$('openShops').click()
 if(e.code==='Space'){e.preventDefault();play.click()}
 if(e.key.toLowerCase()==='s')$('sound').click()
 if(e.key.toLowerCase()==='m')mapButton.click()
 if(e.key.toLowerCase()==='h')$('hide').click()
 if('12345'.includes(e.key))selectView(+e.key-1)
 if(e.target===seek||e.target===hourSlider)return
 if(e.key==='ArrowLeft')azGoal-=.17
 if(e.key==='ArrowRight')azGoal+=.17
 if(mode===3&&!shopFocus)azGoal=clamp(azGoal,-1.45,1.45)
}
function frame(now){
 let dt=min(.25,max(0,(now-previous)/1000));previous=now
 const running=isPlaying&&!$('notes').open&&!shopDialog.open&&!document.hidden
 if(running)time=(time+dt*rate)%duration
 if(mode===4&&running&&time>=6.9)preset(0)
 const ride=south.sample(time),{d:s,u,call,open,at}=ride,[x,z]=path.at(s)
 const other=opposing(time,s)
 trains[0].place(s,open,ride.side,!shopFocus)
 trains[1].place(other?.d||0,other?.open||0,other?.side,!!other&&!shopFocus)
 plotTrains(s,other?.d)
 pedestrians(time,z)
 sound.update(time,ride,running,other?.delta??500)
 const name=mode===4&&isL1()?'Darling Harbour':shopFocus?.station||call?.short||calls.at(-1).short,remaining=call?Math.round(max(0,call.s-s)):0
 if($('stationName').textContent!==name)$('stationName').textContent=name
 $('journey').textContent=mode===4&&isL1()?['Cockle Bay','Pyrmont Bridge','Maritime Museum','ICC Sydney'][bayIndex]:mode===4?['Sydney Harbour','Sydney Opera House','Sydney Harbour Bridge','Alfred Street'][bayIndex]:shopFocus?shopFocus.title+' · '+sideLabel(shopFocus):at&&isL1()?(open>.1?'停站 · 车门已开':call.i===22?'终点站':'停站 · L1'):at?(call.i===7?'Central Chalmers Street':open>.1?'停站 · 车门已开':'停站 · '+(call.i>=8?(isL3()?['Devonshire St','Moore Park','Anzac Pde','Anzac Pde','Anzac Pde','Anzac Pde','终点站']:['Devonshire St','Moore Park','Alison Rd','Wansey Rd','High St','终点站'])[call.i-8]:call.i===0?'Alfred St':call.i===6?'Rawson Pl':'George St')):call?'下一站  ·  '+remaining+' m':'抵达 '+calls.at(-1).short
 labels.forEach(({b,m},i)=>{
 const active=name===calls[i].short
 if(active&&!b.classList.contains('current')&&innerWidth<720)b.parentNode.scrollLeft=b.offsetLeft-b.parentNode.clientWidth/2+b.offsetWidth/2
 b.classList.toggle('current',active)
 m.classList.toggle('done',time>=calls[i].arrival)
 })
 for(const [idx,g] of zones)g.visible=abs(idx*120-z)<(mode===2?530:375)
 for(const [idx,g] of fixtures)g.visible=!(shopFocus&&abs(idx*120-shopFocus.Z)<85)&&abs(idx*120-z)<(mode===2?530:375)
 speed.textContent=shopFocus?0:Math.round(u*3.6)
 seek.value=time/duration*10000;seek.style.setProperty('--p',(time/duration*100)+'%')
 let f=1-Math.exp(-dt*15)
 const approach=(a,b)=>abs(a-b)<.000025?b:mix(a,b,f)
 az=approach(az,azGoal);tilt=approach(tilt,tiltGoal);radius=approach(radius,radGoal)
 const [a1,b1]=path.at(s-4),[a2,b2]=path.at(s+4),bearing=atan2(a2-a1,b2-b1)
 let center,eye
 if(shopFocus){
 const p=shopFocus
 center=vec(p.X,p.y-.52,p.Z)
 const dist=radius*max(1,1.5/(camera.aspect*Math.tan(camera.fov*PI/360)*2))
 eye=center.clone().add(vec(dist*sin(az)*cos(tilt),max(2.56-center.y,dist*sin(tilt)),dist*cos(az)*cos(tilt)))
 }else if(mode===4){
 center=isL1()?[vec(-658,14,5),vec(-638,10,-50),vec(-744,13,-168),vec(-708,22,265)][bayIndex]:[vec(587,6,-1705),vec(749,29,-1540),vec(340,58,-2076),vec(280,2,-1062)][bayIndex]
 const a=az+(autoIntro?.003*time:0)
 eye=center.clone().add(vec(radius*sin(a)*cos(tilt),radius*sin(tilt),radius*cos(a)*cos(tilt)))
 }else if(mode===3){
 eye=vec(x+.28*sin(bearing),2.47,z+.28*cos(bearing));center=vec(x+sin(bearing+az)*cos(tilt)*29,2.47-sin(tilt)*29,z+29*cos(tilt)*cos(az+bearing))
 }else{
 let back=mode===2?22:mode===1?3:min(innerWidth<=770?2.55:3.8,radius*.24)
 let [cx,cz]=path.at(s-back)
 center=vec(cx,mode===2?9:mode===1?1.88:2,cz)
 if(mode===2)center.x-=6
 let r=radius*(camera.aspect<.82?1.19:1)
 eye=center.clone().add(vec(r*sin(az+bearing)*cos(tilt),r*sin(tilt),r*cos(az+bearing)*cos(tilt)))

 const freeEye=eye.clone()
 if(isL1()){
  const h=railHeight(x,z)
  center.y+=h;eye.y+=h
  if(mode!==2){
   let covered=max(...tubes.map(([a,b])=>clamp(min(s-a+36,b+30-s)/21,0,1)))
   const t=clamp(1-abs(az-(mode===1?.53:.56))/.66,0,1)
   let [u,v]=path.offset(s+min(14,radius*.82),mix(mode===1?1.9:mix(.26,3.35,clamp((s-48)/35,0,1)),.22,covered))
   eye.x=mix(eye.x,u,t);eye.z=mix(eye.z,v,t)
   eye.y=mix(eye.y,h+(mode===1?2.65:mix(min(12,3.2+radius*.34),4.67,covered)),t)
  }
 }else if(s>315&&s<2390){
 const mid=(path.x(eye.z)+rails[1].x(eye.z))*.5
 // Ease the standard tracking view through the station, clear of signposts and canopies.
 const smooth=t=>{let u=clamp(t,0,1);return u*u*(3-2*u)}
 if(mode===0){
 const follow=1-smooth(abs(az-.56)/.41)
 const st=stations.reduce((a,b)=>abs(a.z-z)<abs(b.z-z)?a:b)
 let platform=st.island?0:smooth((z-st.z+53)/19)*smooth((st.z+33-z)/19)
 let avenue=max(smooth((z-98)/11)*smooth((171-z)/19),smooth((abs(st.z-z)-38)/19)*.76)
 eye.x=mix(eye.x,mid+.85,platform*follow)
 eye.x=mix(eye.x,path.x(eye.z)+1.57,avenue*follow)
 eye.y+=follow*(platform*.9+avenue*1.6)
 if(st.i===2||st.i===4){
 const close=smooth((z-st.z-5)/22)*smooth((st.z+64-z)/22)
 eye.x=mix(eye.x,path.x(eye.z)+(st.i===2?3.26:4.55),close*follow)
 }
 if(st.island){
 // Through an island station steer to the open side as the cab clears the shelter.
 let u=z-st.z,lead=smooth((u+78)/39)*smooth((95-u)/46)
 let turn=smooth((u-2)/31)
 let offset=mix(st.i===1?2.26:3.55,-7.9,turn)
 eye.x=mix(eye.x,path.x(eye.z)+offset,lead*follow)
 eye.y+=lead*follow*(.65+1.4*sin(PI*turn))
 }

 }
 if(mode===1){
 const guide=1-smooth(abs(az-.53)/.39)
 eye.x=mix(eye.x,path.x(eye.z)+min(4.05,widthAt(eye.z,0)-1.28),guide)
 }
 const extra=max(0,eye.y-10)*.09
 const span=k=>{
 let width=28
 for(let j=-14;j<=14;j+=2)width=min(width,widthAt(eye.z+j,k)+abs(j)*.32)
 return min(9.25+extra,width-1.14+abs(mid-rails[k].x(eye.z)))
 }
 eye.x=clamp(eye.x,mid-span(1),mid+span(0))
 const blend=smooth(min(s-315,2390-s)/50)
 eye.lerp(freeEye,1-blend)
 }else if(mode!==2){
 const smooth=t=>{const v=clamp(t,0,1);return v*v*(3-2*v)}
 const follow=smooth(1-abs(az-(mode===1?.53:.56))/.52)
 const bridge=max(smooth((s-4218)/30)*smooth((4645-s)/24),...[2580,2714,2766].map((t,i)=>smooth((abs(s-t+5)*(i===1?1.25:1)-28)/-17+1)))
 const bend=smooth((s-2360)/40)
 const dist=min(15,radius*.83)
 const offset=mode===1?2.1:mix(6.6,3.6,bend)
 const [xx,zz]=path.offset(s+dist,mix(offset,.36,bridge))
 const adjust=follow*smooth(min(abs(s-315),abs(s-2390))/42)
 eye.x=mix(eye.x,xx,adjust)
 eye.z=mix(eye.z,zz,adjust)
 eye.y=mix(eye.y,mode===1?2.67:mix(min(10.2,2.5+radius*.32),4.72,bridge),adjust)
 }
 }
 if(!isL1()&&mode===2&&!shopFocus&&s>2420&&s<2930){
 let u=clamp(min(s-2420,2930-s)/155,0,1)
 u=u*u*(3-2*u)
 let a=az+1.91
 const broad=vec(-41,29,1260)
 center.lerp(broad,u)
 eye.lerp(broad.clone().add(vec(1.92*radius*sin(a)*cos(tilt),1.92*radius*sin(tilt),1.92*radius*cos(a)*cos(tilt))),u)
 }
 if(isL1()){
 if(mode===3&&!shopFocus){const h=railHeight(x,z);center.y+=h;eye.y+=h}
 for(let g of tiles.values())g.visible=hypot(center.x-g.userData.x,center.z-g.userData.z)<(mode===4?1060:mode===2?640:465)
 }
 const near=mode===4?max(1.5,radius*.024):mode===2?1.2:.235
 if(camera.near!==near){camera.near=near;camera.updateProjectionMatrix()}
 scene.fog.density=mode===4?.00048:z< -960?(mode===2?.0014:.0028):mode===2?.0032:.0051
 sky.position.copy(eye);camera.position.copy(eye);camera.lookAt(center)
 sun.position.set(x+46,156,z+62);sun.target.position.set(x-6,0,z-20)
 cityMotion(dt,running,center,z)
 climateFrame(dt,now,eye,center,running)
 reflectHarbour(eye,center,now,mode===4||!isL1()&&mode===2&&z< -876);renderer.render(scene,camera);requestAnimationFrame(frame)
}
window.addEventListener('resize',resize);function routeEntry(){
 const hash=location.hash.slice(1)
 const marker=hash==='l3'?'moore-park':hash
 const first=['l1','darling','pyrmont','icc'].includes(hash)||stops1.slice(1).some(c=>c.short.toLowerCase().replaceAll(' ','-')===marker)
 switchRoute(first?1:hash==='l3'||hash==='fork'||stops3.slice(10).some(c=>c.short.toLowerCase().replaceAll(' ','-')===marker))
 const target=calls.find(c=>c.short.toLowerCase().replaceAll(' ','-')===marker)
 if(first&&['darling','pyrmont','icc'].includes(hash)){
  time=calls[4].arrival+2;autoIntro=false;preset(4);scenicView(hash==='icc'?3:hash==='pyrmont'?1:0)
  isPlaying=false;showPlay();return
 }
 if(first&&!target){time=0;autoIntro=false;preset(0)}
 else if(marker==='fork'||marker==='tunnel'||target?.i){
  preset(0)
  time=marker==='fork'?calls[9].depart+51:marker==='tunnel'?calls[8].depart+52:target.announce-1
  autoIntro=false
 }else{time=0;autoIntro=true;preset(4)}
 isPlaying=true;showPlay()
}
window.addEventListener('hashchange',routeEntry)
routeEntry()
requestAnimationFrame(frame)
setTimeout(()=>$('loading').style.display='none',160)
setTimeout(()=>$('hint').style.opacity=0,6000)