// The voices are local mono recordings. All other layers are procedural.
const sound=(()=>{
 const button=$('sound'),caption=$('caption')
 let welcome=false,settle=0,ctx,bus,bed,amount,rolling,air,motor,motor2,pass,brakes,crowd,enabled=false,previousTime=-1,lastS=-100,paused=false
 let sources=new Set(),voices=[],lastBird=0,ready=false,announced=-1,catchup=false
 const gain=(level,to=bus)=>{
 const g=ctx.createGain();g.gain.value=level;g.connect(to);return g
 }
 function noise(hz,type,q,level,pan=0){
 const b=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate),y=b.getChannelData(0)
 for(let i=0;i<y.length;i++)y[i]=Math.random()*2-1
 const src=ctx.createBufferSource(),f=ctx.createBiquadFilter(),st=ctx.createStereoPanner(),g=gain(level,bed)
 st.pan.value=pan;f.type=type;f.frequency.value=hz;f.Q.value=q
 src.buffer=b;src.loop=true;src.connect(f).connect(st).connect(g);src.start()
 return {source:src,f,g,st}
 }
 function whirr(hz){
 const o=ctx.createOscillator(),g=gain(0,bed)
 o.frequency.value=hz;o.connect(g);o.start()
 return {o,g}
 }
 function once(o,t,length){
 sources.add(o);o.onended=()=>sources.delete(o);o.start(t)
 if(length)o.stop(t+length)
 }
 function ping(hz,vol,len,delay=0,to=bus,end=hz){
 const t=ctx.currentTime+delay,o=ctx.createOscillator(),g=gain(0,to)
 o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(end,t+len)
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.016)
 g.gain.exponentialRampToValueAtTime(.00001,t+len)
 o.connect(g);once(o,t,len+.02)
 }
 function clear(){
 for(let o of sources)try{o.stop()}catch(e){}
 sources.clear();caption.hidden=true
 if(bed){bed.gain.cancelScheduledValues(ctx.currentTime);bed.gain.setTargetAtTime(1,ctx.currentTime,.05)}
 }
 function speak(i){
 if(!ready||!enabled||i===announced)return
 clear();announced=i
 const t=ctx.currentTime
 for(let [hz,d] of [[659.25,0],[880,.18]]){
 ping(hz,.094,.74,d);ping(hz*2.01,.016,.44,d)
 }
 const v=ctx.createBufferSource(),g=gain(1.46)
 v.buffer=voices[isL1()?19+i:isL3()&&i>=10?i+4:i];v.connect(g)
 const echo=ctx.createDelay(.1);echo.delayTime.value=.051
 v.connect(echo).connect(gain(.122))
 once(v,t+.67)
 caption.textContent=i?'Next station, '+calls[i].name+'.':isL1()?'This is Central Grand Concourse.':'This is Circular Quay.';caption.hidden=false
 bed.gain.cancelScheduledValues(t);bed.gain.setTargetAtTime(.39,t,.075);bed.gain.setTargetAtTime(1,t+v.buffer.duration+.8,.27)
 v.onended=()=>{if(sources.delete(v))caption.hidden=true}
 }
 async function init(){
 ctx=new (window.AudioContext||window.webkitAudioContext)()
 const limit=ctx.createDynamicsCompressor()
 limit.threshold.value=-10;limit.ratio.value=5;limit.connect(ctx.destination)
 bus=gain(.0001,limit);bed=gain(1)
 amount=noise(370,'lowpass',.56,.16,-.3)
 air=noise(1720,'lowpass',.51,.025,.36)
 rolling=noise(170,'bandpass',1.4,0)
 crowd=noise(690,'bandpass',2.7,.018,-.45)
 pass=noise(540,'bandpass',.69,0)
 brakes=noise(2085,'bandpass',13,0)
 motor=whirr(74);motor2=whirr(238)
 await ctx.resume()
 voices=await Promise.all(recordings.map(data=>ctx.decodeAudioData(Uint8Array.from(atob(data),c=>c.charCodeAt(0)).buffer)))
 ready=true
 }
 button.onclick=async()=>{
 enabled=!enabled;button.setAttribute('aria-pressed',String(enabled))
 button.setAttribute('aria-label',enabled?'关闭声音':'开启声音')
 button.title=enabled?'静音 S':'开启环境声与广播 S'
 $('hint').style.opacity=0
 if(!enabled){clear();bus.gain.setTargetAtTime(0,ctx.currentTime,.025);return}
 try{
 if(!ctx)await init()
 else await ctx.resume()
 if(!enabled)return
 bus.gain.setTargetAtTime(.81,ctx.currentTime,.08);catchup=true;welcome=true;announced=-1
 }catch(e){caption.hidden=false;caption.textContent='此浏览器未能启用音频';console.error(e)}
 }
 function seek(){settle=performance.now()+190;clear();previousTime=-1;lastS=-100;announced=-1;catchup=true}
 function suspend(){
 if(!ctx||paused)return
 paused=true;ctx.suspend()
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()})
 function update(t,r,running,delta){
 if(!ready||!enabled||performance.now()<settle)return
 if(!running){suspend();return}
 if(paused){ctx.resume();paused=false}
 if(t<previousTime)seek()
 const now=ctx.currentTime,w=r.u/7.23,j=r.call
 const ease=(p,v,tau=.077)=>p.setTargetAtTime(v,now,tau)
 const cross=1/(1+Math.pow(delta/33,4))
 ease(amount.g.gain,.163+.041*sin(t*.35))
 ease(air.g.gain,.028+.017*w+.007*sin(t*.49))
 ease(crowd.g.gain,.022+.041*r.open)
 ease(rolling.g.gain,w*(.177+.019*cos(r.d*1.21)))
 ease(rolling.f.frequency,100+w*164)
 ease(motor.o.frequency,48+w*110)
 ease(motor2.o.frequency,145+289*w)
 ease(motor.g.gain,.019*sqrt(w))
 ease(motor2.g.gain,.0065*sqrt(w))
 ease(pass.g.gain,cross*.147)
 ease(pass.st.pan,mode===3?.65:-.65)
 ease(pass.f.frequency,370+clamp(delta,-40,40)*3.7)
 ease(brakes.g.gain,j&&r.left>0&&r.left<4?.047*sin(PI*r.left/4):0)
 if(lastS>=0&&Math.floor(r.d/12.5)!==Math.floor(lastS/12.5)&&w>.11){
 ping(112,.044*w,.113,0,bed,55);ping(103,.026*w,.127,.17,bed,46)
 }
 if(now>lastBird){
 lastBird=now+6+Math.random()*12
 ping(2100,.006,.14,0,bed,3420);ping(3040,.005,.21,.13,bed,1830)
 }
 if(j){
 const crossed=x=>previousTime>=0&&previousTime<x&&t>=x
 if((!j.i&&catchup&&r.left> -5)||crossed(j.announce)||catchup&&!r.at&&(welcome||r.left<13))speak(j.i)
 if(welcome&&r.left>43)announced=-1
 if(crossed(j.arrival+.36)){
 ping(560,.033,.36,0,bed,660);ping(710,.028,.36,.15,bed)
 }
 if(crossed(j.depart-3.16)){
 for(let n=0;n<3;n++)ping(918,.052,.195,n*.22,bed)
 }
 if(crossed(j.depart-.98))ping(131,.066,.176,0,bed,58)
 if(crossed(j.depart)){
 for(let offset of [0,.21])for(let [h,v] of [[783,.056],[1583,.018],[2314,.007]])ping(h,v,1.03,offset,bed)
 }
 }
 catchup=false;welcome=false;previousTime=t;lastS=r.d
 }
 return {update,seek}
})()
