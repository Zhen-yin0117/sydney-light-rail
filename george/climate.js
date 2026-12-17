// One simulated day per 16 minutes at normal speed. Weather evolves
// independently from the timetable, with gradual cloud and rain transitions.
const weatherPanel=$('climate'),clockRead=$('clockRead'),hourSlider=$('hourSlider')
let hour=14.5,cycle=true,weather='auto',weatherLeft=47,skyState=0,cloud=0,shower=0,clockWater=0

const shades=[0x80c9f4,0xff915f,0x101e45,0x94aab7,0xe2f0f3,0xffc091,0x35466c,0xc2d0d5].map(n=>new T.Color(n))
const topSky=sky.material.uniforms.high.value,horizon=sky.material.uniforms.low.value
const windowNight={value:0}
for(let m of facades)m.onBeforeCompile=shader=>{
 shader.uniforms.nightHeat=windowNight
 shader.fragmentShader='uniform float nightHeat;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',`
 #include <emissivemap_fragment>
 vec2 cell=floor(vMapUv);
 float isLit=step(.62,fract(sin(dot(cell,vec2(4.27,11.57)))*337.14));
 vec2 f=abs(fract(vMapUv)-.5);
 float panes=(1.-smoothstep(.30,.34,f.x))*(1.-smoothstep(.32,.36,f.y));
 totalEmissiveRadiance+=nightHeat*panes*mix(vec3(.03,.075,.12),vec3(.95,.57,.22),isLit)*.83;`)
}
const drops=new Float32Array(1450*6)
for(let j=0;j<drops.length;j+=6){
 const x=R(-24,24),z=R(-24,24),y=R(-17,17)
 drops.set([x,y,z,x+.09,y-.63,z+.035],j)
}
const rainGeometry=new T.BufferGeometry()
rainGeometry.setAttribute('position',new T.BufferAttribute(drops,3))
const rain=new T.LineSegments(rainGeometry,new T.LineBasicMaterial({color:0xd5eafa,transparent:true,opacity:.4,depthWrite:false}))
rain.frustumCulled=false;scene.add(rain)
$('weatherButton').onclick=()=>{weatherPanel.hidden=!weatherPanel.hidden;$('weatherButton').setAttribute('aria-expanded',String(!weatherPanel.hidden))}
$('weatherClose').onclick=()=>{if(!weatherPanel.hidden)$('weatherButton').click()}
function clockMode(auto){
 cycle=auto;$('cycle').setAttribute('aria-pressed',String(auto))
 $('cycle').textContent=auto?'自动流转 ✓':'自动流转'
}
hourSlider.oninput=()=>{hour=+hourSlider.value;clockMode(false)}
$('cycle').onclick=()=>clockMode(!cycle)
for(let b of document.querySelectorAll('#weatherOptions button'))b.onclick=()=>{
 weather=b.dataset.sky
 if(weather!=='auto')skyState=Number(weather)
 else weatherLeft=0
 for(let a of b.parentElement.children)a.setAttribute('aria-pressed',String(a===b))
}
for(let b of document.querySelectorAll('[data-hour]'))b.onclick=()=>{hour=+b.dataset.hour;clockMode(false)}
function climateFrame(dt,now,eye,center,running){
 if(cycle&&running)hour=(hour+dt*rate/40)%24
 if(weather==='auto'&&(running||weatherLeft===0)&&(weatherLeft-=dt)<0){
  skyState=pick([0,0,1,2].filter(v=>v!==skyState));weatherLeft=R(50,113)
 }
 const blend=1-Math.exp(-dt*(weather==='auto'?.26:2.6))
 cloud=mix(cloud,skyState?1:0,blend);shower=mix(shower,skyState===2?1:0,blend)
 const daylight=cos((hour-12.35)*TAU/24),sunUp=clamp((daylight+.26)*3.35,0,1)
 const dusk=clamp(1-abs(daylight+.01)*3.8,0,1)*(1-cloud*.69),night=1-sunUp
 hourSlider.value=hour
 clockRead.textContent=[Math.floor(hour),Math.floor(hour*60)%60].map(x=>String(x).padStart(2,'0')).join(':')+'  ·  '+['晴朗','多云','阵雨'][skyState]
 topSky.copy(shades[0]).lerp(shades[3],cloud).lerp(shades[2],night).lerp(shades[1],dusk*.39)
 horizon.copy(shades[4]).lerp(shades[7],cloud).lerp(shades[6],night).lerp(shades[5],dusk)
 scene.fog.color.copy(horizon);scene.fog.density*=1+cloud*.26+shower*.6
 hemi.color.set(0xeaf5ff).lerp(shades[6],night*.61)
 hemi.intensity=(1.87-.7*night)*(1-.15*cloud)
 sun.color.set(0xffefd2).lerp(shades[1],dusk*.68).lerp(shades[0],night)
 sun.intensity=.23+sunUp*(1.98-1.55*cloud)
 sun.position.x=sun.target.position.x+112*sin((hour-12)*TAU/24)
 sun.position.y=45+111*max(0,daylight)
 windowNight.value=night+.42*dusk
 operaLight.emissiveIntensity=1+night*11
 scene.background.copy(horizon)
 waterShader.uniforms.dark.value=night
 waterShader.uniforms.sunset.value=dusk
 if(running)clockWater+=dt
 rain.visible=shower>.012&&!(isL1()?tubes.some(([a,b])=>mode!==4&&mode!==2&&south.sample(time).d>a&&south.sample(time).d<b):time>calls[8].depart+60&&time<calls[8].depart+96&&mode!==2)
 if(rain.visible){
  rain.position.copy(eye);rain.material.opacity=shower*.38
  for(let i=0;i<drops.length;i+=6){
   drops[i+1]-=dt*21
   if(drops[i+1]<-17)drops[i+1]+=34
   drops[i+4]=drops[i+1]-.63
  }
  rainGeometry.attributes.position.needsUpdate=true
 }
}
