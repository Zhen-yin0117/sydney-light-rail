'use strict';
const T=THREE,PI=Math.PI,TAU=PI*2,{cos,sin,atan2,abs,hypot,max,min,sqrt}=Math;
const $=id=>document.getElementById(id),vec=(x,y,z)=>new T.Vector3(x,y,z),clamp=(x,a,b)=>min(b,max(x,a)),mix=(a,b,t)=>a+(b-a)*t;
let seed=318;function rnd(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
const R=(a,b)=>mix(a,b,rnd()),pick=a=>a[Math.floor(a.length*rnd())];
const scene=new T.Scene(),camera=new T.PerspectiveCamera(52,1,.235,3350);
const renderer=new T.WebGLRenderer({antialias:true,canvas:$('world'),powerPreference:'high-performance'});
renderer.setPixelRatio(min(2,devicePixelRatio||1));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
scene.background=new T.Color(0xb0d9ec);scene.fog=new T.FogExp2(0xe3edf1,.0063);
const hemi=new T.HemisphereLight(0xe6f2ff,0xf5cfbf,1.92);
const sun=new T.DirectionalLight(0xffefd2,2.18);
scene.add(hemi,sun,sun.target);sun.castShadow=true;
Object.assign(sun.shadow.camera,{left:-62,right:62,bottom:-69,top:69,near:1,far:360});
sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.00012;sun.shadow.normalBias=.026;
function group(parent,x=0,y=0,z=0,rot=0){let g=new T.Group();parent.add(g);g.position.set(x,y,z);g.rotation.y=rot;return g}
const west=group(scene),east=group(scene),town=group(scene),road=group(scene),decor=group(scene),people=group(scene);
const boxG=new T.BoxGeometry(1,1,1),cylG=new T.CylinderGeometry(1,1,1,12),ballG=new T.DodecahedronGeometry(1,0),planeG=new T.PlaneGeometry(1,1);
const paint=new T.MeshLambertMaterial({flatShading:true}),mats=new Map();
function mat(color){
 if(color.isMaterial)return color;
 if(!mats.has(color))mats.set(color,new T.MeshLambertMaterial({color}));
 return mats.get(color)
}
function obj(g,geo,f,x=0,y=0,z=0,w=1,h=1,d=1,rot=0,shadow=true){
 let m=new T.Mesh(geo,mat(f));m.position.set(x,y,z);m.rotation.y=rot;m.scale.set(w,h,d);g.add(m);m.castShadow=shadow;m.receiveShadow=true;return m
}
function box(g,x,y,z,w,h,d,f,r=0,sh=true){return obj(g,boxG,f,x,y,z,w,h,d,r,sh)}
function cyl(g,x,y,z,r,h,f,sh=true){return obj(g,cylG,f,x,y,z,r,h,r,0,sh)}
function ball(g,x,y,z,w,h,d,f){return obj(g,ballG,f,x,y,z,w,h,d,R(-1,1))}
function rod(g,a,b,r,f){let v=b.clone().sub(a),mid=a.clone().lerp(b,.5);let m=cyl(g,mid.x,mid.y,mid.z,r,v.length(),f);m.quaternion.setFromUnitVectors(vec(0,1,0),v.normalize());return m}
function panel(g,x,y,z,w,h,m,r=0){return obj(g,planeG,m,x,y,z,w,h,1,r,false)}
// Batch the many architectural trim and paving pieces into GPU instances.
function batch(g){
 g.updateWorldMatrix(true,true);let inverse=g.matrixWorld.clone().invert(),buckets=new Map();
 g.traverse(o=>{
 if(!o.isMesh||o.isInstancedMesh)return;
 if(o.userData.wall){
 const k='wall'+o.material.id
 if(!buckets.has(k))buckets.set(k,{arr:[],wall:true})
 buckets.get(k).arr.push(o);return
 }
 const tint=!o.material.map&&o.material.type==='MeshLambertMaterial'&&!o.material.transparent;
 const key=o.geometry.id+':'+(tint?'color':o.material.id)+':'+o.castShadow;
 if(!buckets.has(key))buckets.set(key,{arr:[],tint});buckets.get(key).arr.push(o)
 });
 for(let {arr,tint,wall} of buckets.values()){
 if(wall&&arr.length>1){
 let xyz=[],norm=[],uv=[],indices=[]
 arr.forEach((o,i)=>{
 let geo=o.geometry.applyMatrix4(new T.Matrix4().multiplyMatrices(inverse,o.matrixWorld))
 xyz.push(...geo.attributes.position.array);norm.push(...geo.attributes.normal.array);uv.push(...geo.attributes.uv.array)
 for(let id of geo.index.array)indices.push(id+4*i)
 o.removeFromParent()
 })
 const geo=new T.BufferGeometry()
 for(let [k,vs,n] of [['position',xyz,3],['normal',norm,3],['uv',uv,2]])geo.setAttribute(k,new T.Float32BufferAttribute(vs,n))
 geo.setIndex(indices);obj(g,geo,arr[0].material,0,0,0,1,1,1,0,false)
 continue
 }
 if(arr.length<2)continue;
 let a=arr[0],inst=new T.InstancedMesh(a.geometry,tint?paint:a.material,arr.length);
 inst.castShadow=a.castShadow;inst.receiveShadow=true;
 arr.forEach((o,i)=>{inst.setMatrixAt(i,new T.Matrix4().multiplyMatrices(inverse,o.matrixWorld));if(tint)inst.setColorAt(i,o.material.color);o.removeFromParent()});g.add(inst)
 }
}
function texture(w,h,draw,lit=true){
 let canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;let c=canvas.getContext('2d');
 draw(c,w,h);let map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 map.wrapS=map.wrapT=T.RepeatWrapping;
 return lit?new T.MeshLambertMaterial({map}):new T.MeshBasicMaterial({map})
}
// Match the sky to the distance haze at street level.
const sky=new T.Mesh(new T.SphereGeometry(3090,28,16),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,uniforms:{high:{value:new T.Color()},low:{value:new T.Color()}},
 vertexShader:`varying float elevation;
 void main(){elevation=position.y/3090.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform vec3 high,low;varying float elevation;
 void main(){
 gl_FragColor=vec4(mix(low,high,smoothstep(-.04,.55,elevation)),1.);
 #include <colorspace_fragment>
 }`
}))
sky.renderOrder=-50;scene.add(sky)
let signs=new Map()
function sign(text,bg='#222b35',fg='#fffae9',aspect=5){
 let k=[text,bg,fg,aspect].join(':');if(signs.has(k))return signs.get(k)
 let m=texture(Math.ceil(aspect*112),112,(c,w,h)=>{
 c.fillStyle=bg;c.fillRect(0,0,w,h);c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle';c.font='bold 72px Arial';c.fillText(text,w/2,h*.535,w*.9)},false)
 signs.set(k,m);return m
}
function repeatPanel(g,x,y,z,w,h,m,nx,ny,r=0){
 let geo=planeG.clone(),uv=geo.attributes.uv;
 for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*nx,uv.getY(i)*ny)
 let mesh=obj(g,geo,m,x,y,z,w,h,1,r,false);mesh.userData.wall=true;return mesh
}
function block(g,poly,h,f,base=0,cast=true){
 const sh=new T.Shape(poly.map(([x,z])=>new T.Vector2(x,-z)))
 const geo=new T.ExtrudeGeometry(sh,{depth:h,bevelEnabled:false});geo.rotateX(-PI/2);
 return obj(g,geo,f,0,base,0,1,1,1,0,cast)
}
function edge(g,a,b,width,y,h,col,off=0,shadow=true){
 let dx=b[0]-a[0],dz=b[1]-a[1],l=hypot(dx,dz);if(l<.001)return
 return box(g,(a[0]+b[0])*.5+dz/l*off,y,(a[1]+b[1])*.5-dx/l*off,width,h,l+.003,col,atan2(dx,dz),shadow)
}
const metal='#495761',ink='#202939',cream='#ffe3b5',stone='#cf935f',red='#da1c34',glass='#243f50',brass='#d6a358';
function track(ps){
 let length=0,legs=[];
 for(let i=1;i<ps.length;i++){
 let [x,z]=ps[i-1],dx=ps[i][0]-x,dz=ps[i][1]-z,l=hypot(dx,dz)
 if(l<.0001)continue;
 legs.push({x,z,dx,dz,l,s:length});length+=l
 }
 const at=s=>{
 const a=legs.find(a=>a.s+a.l>=s)||legs.at(-1);return [a.x+a.dx*(s-a.s)/a.l,a.z+a.dz*(s-a.s)/a.l]
 }
 const station=z=>{
 const a=legs.find(a=>(z-a.z)*(z-a.z-a.dz)<=0)||legs.at(-1);
 return a.s+a.l*(z-a.z)/a.dz
 }
 const x=z=>at(station(z))[0]
 const nearest=(X,Z)=>{
 let best=Infinity,s=0
 for(const a of legs){
 const t=clamp(((X-a.x)*a.dx+(Z-a.z)*a.dz)/(a.l*a.l),0,1)
 const dd=(X-a.x-t*a.dx)**2+(Z-a.z-t*a.dz)**2
 if(dd<best){best=dd;s=a.s+t*a.l}
 }
 return s
 }
 const heading=s=>{const a=at(s-1),b=at(s+1);return atan2(b[0]-a[0],b[1]-a[1])}
 const offset=(s,d)=>{let [x,z]=at(s),a=heading(s);return [x+d*cos(a),z-d*sin(a)]}
 return {legs,at,station,x,nearest,heading,offset,length}
}
const calibrated=adjust&&new URLSearchParams(location.search).get('stops')!=='osm'
if(calibrated)placeStops(map,adjust)
const toggleStops=$('toggleStops')
$('localCalibration').hidden=!adjust
toggleStops.textContent=calibrated?'当前为州图层校准版 · 切换到原站位':'当前为原站位 · 切换到州图层校准版'
toggleStops.onclick=()=>{location.search=calibrated?'?stops=osm':'?stops=nsw'}
const tracks1=map.l1?.tracks.map(track),isL1=()=>lineCode==='L1'
const tracks2=map.tracks.map(track),tracks3=map.l3.tracks.map(track)
let rails=tracks2,lineCode='L2'
const isL3=()=>rails===tracks3
const zones=new Map()
function district(z){
 let idx=Math.floor((z+60)/120)
 if(!zones.has(idx))zones.set(idx,group(scene))
 return zones.get(idx)
}
function midX(z){return (rails[0].x(z)+rails[1].x(z))/2}
function tangent(z){return atan2(midX(z+1)-midX(z-1),2)}
function widthAt(z,k){return map.clearance[clamp(Math.round((z+960)/2),0,map.clearance.length-1)][k]}
const crossings=[-967,-817,-252,-24,216.7,373,598,753,972,1188]
const nearRoad=(z,pad=10)=>crossings.some(t=>abs(z-t)<pad)
function stopsFor(data,rails){return data.map((v,i)=>{
 const platform=v.edges.map((p,k)=>{
 const low=min(...p.map(t=>t[1])),high=max(...p.map(t=>t[1]))
 const line=rails[k],s=(line.station(low)+line.station(high))*.5
 return {low,high,s:v.chain[k]+33.5}
 })
 const [x,z]=rails[0].at(v.chain[0])
 return {...v,platform,i,x,z,extended:i===0||i>=6,short:i===7?'Central':v.name}
})
}
const stops1=map.l1?.stations.map((st,i)=>{const [x,z]=tracks1[0].at(st.chain[0]);return {...st,i,x,z,short:i?st.name:'Central',platform:st.chain.map(d=>({s:d+16.5}))}})
const stops2=stopsFor(map.stations,tracks2),stops3=stopsFor(map.l3.stations,tracks3)
let stations=stops2
const paving=texture(1024,1024,(c,w,h)=>{
 c.fillStyle='#aca59e';c.fillRect(0,0,w,h)
 for(let j=0;j<16;j++)for(let i=-1;i<8;i++){
 let x=i*128+(j%2)*64,y=j*64,n=Math.round(R(183,205));
 c.fillStyle='rgb('+n+','+(n-2)+','+(n-5)+')';c.fillRect(x+1,y+1,126,62);c.fillStyle='#fff3';c.fillRect(x+1,y+1,126,1)
 }
 for(let i=0;i<15000;i++){c.fillStyle=pick(['#0001','#fff2']);c.fillRect(rnd()*w,rnd()*h,2,2)}
});
repeatPanel(road,1400,-.029,2925,5400,8070,paving,600,897).rotation.x=-PI/2
for(let [ps,name,n] of map.roads){
 for(let i=1;i<ps.length;i++){
 let a=ps[i-1],b=ps[i]
 if(abs(a[0])>570||a[1]>1770||a[1]<-1150)continue
 edge(road,a,b,n*3.13+1.1,-.022,.024,'#889299',0,false)
 for(let s of [-1,1])edge(road,a,b,.114,-.007,.012,'#efece1',n*1.48*s,false)
 }
}
for(const set of [tracks2,tracks3])for(let [k,path] of set.entries()){
 const split=set===tracks3?map.fork[k]:0
 for(let {x,z,dx,dz,s,l} of path.legs){
 if((k?path.length-s-l:s)<split-.001)continue
 let road=district(z)
 const a=[x,z],b=[x+dx,z+dz]
 edge(road,a,b,3.11,-.006,.028,'#cfcac1',0,false)
 for(let v of [-1,1]){
 edge(road,a,b,.159,.011,.013,'#45474c',v*.737,false)
 edge(road,a,b,.066,.021,.009,'#9b9c9e',v*.7505,false)
 edge(road,a,b,.016,.027,.003,'#e2e4de',v*.721,false)
 }
 if(z<325){edge(road,a,b,.34,.012,.007,'#868787',0,false);edge(road,a,b,.126,.017,.007,'#545d61',0,false)}
 }
 for(let s=k?0:split;s<path.length-(k?split:0);s+=.84){
 let [x,z]=path.at(s),road=district(z)
 box(road,x,.009,z,3.09,.002,.013,'#aba8a1',path.heading(s),false)
 }
}
for(let z of crossings){
 for(let j=-6;j<=6;j++)box(road,midX(z)+j*1.25,.032,z,.57,.007,3.5,'#f5f4e9',0,false)
}
for(let p of map.branches){
 for(let j=1;j<p.length;j++){
 const g=district(p[j][1]),a=p[j-1],b=p[j]
 for(let side of [-1,1]){
 edge(g,a,b,.159,.012,.013,'#45474c',side*.737,false)
 edge(g,a,b,.066,.023,.009,'#a6abac',side*.7505,false)
 }
 if(a[1]>325)rod(g,vec(a[0],5.56,a[1]),vec(b[0],5.56,b[1]),.021,metal)
 }
}
batch(road)
