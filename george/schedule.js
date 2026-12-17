// All timings derive from chainage along the two independent polylines.
function schedule(k){
 const path=rails[k],dwell=8,order=k?[...stations].reverse():stations
 const calls=order.map(st=>({...st,s:st.platform[k].s,side:isL1()?st.sd[k]:st.island||st.i===14?-1:1}))
 const start=calls[0].s,end=calls.at(-1).s
 let elapsed=0,prev=start
 const runs=[]
 for(let idx=0;idx<calls.length;idx++){
 const call=calls[idx],s=call?call.s:end,len=s-prev
 let cruise=([0,stations.length-1].includes(call.i)||[0,stations.length-1].includes(calls[idx-1]?.i)?18:len>680?38:len>400?26:20)/3.6
 const acc=idx===0?0:cruise/.97,dec=idx?cruise/1.02:0
 const travel=len/cruise+(acc+dec)*.5
 const arrival=elapsed+travel,depart=arrival+(idx===0?7:idx===calls.length-1?12:dwell)
 if(call)Object.assign(call,{arrival,depart,announce:idx?arrival-10.5:.25})
 runs.push({prev,s,call,from:elapsed,cruise,acc,dec,arrival,depart})
 prev=s;elapsed=depart
 }
 function sample(t){
 const r=runs.find(r=>r.depart>t)||runs.at(-1)
 const {prev,s,call,from,cruise:v,acc,dec,arrival,depart}=r
 const dt=t-from,left=arrival-t
 let d=s,u=0,open=0
 if(left<=0&&call)open=clamp(min(-left-.35,depart-t-1.15)*.96,0,1)
 else if(dt<acc&&acc){u=v*dt/acc;d=prev+dt*u/2}
 else if(left<dec&&dec){u=v*left/dec;d=s-left*u/2}
 else{u=v;d=prev+v*(dt-acc*.5)}
 return {d,u,open,call,side:call?.side||1,at:left<=0&&!!call,left}
 }
 return {sample,calls,duration:elapsed,start,end}
}
let south,north,duration,path,calls
function setSchedule(third){
 const first=third===1
 rails=first?tracks1:third?tracks3:tracks2
 stations=first?stops1:third?stops3:stops2
 lineCode=first?'L1':third?'L3':'L2'
 south=schedule(0);north=schedule(1);duration=south.duration
 path=rails[0];calls=south.calls
}
setSchedule(false)
function opposing(time,s){
 const [x,z]=rails[0].at(s-(isL1()?16.5:33.5))
 const phase=time-calls[3].arrival+north.calls.at(-4).arrival-9
 let nearest=null,dist=Infinity
 for(let j=-20;j<=20;j++){
 const t=phase+j*102
 if(t<0||t>north.duration)continue
 const state=north.sample(t),pt=rails[1].at(state.d-(isL1()?16.5:33.5)),delta=hypot(pt[0]-x,pt[1]-z)
 if(isL1()&&(s<230||s>path.length-200)&&delta<135)continue
 if(delta<dist){nearest={...state,delta};dist=delta}
 }
 return nearest
}
