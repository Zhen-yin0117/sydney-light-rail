// A low resolution mirrored render drives the broken highlights on the water.
// It is only updated while an elevated harbour view is active.
const reflection=new T.WebGLRenderTarget(576,384,{depthBuffer:true})
const mirrored=new T.PerspectiveCamera(),mirrorVP=new T.Matrix4()
const waterShader=new T.ShaderMaterial({
 uniforms:{dark:{value:0},sunset:{value:0},photo:{value:reflection.texture},vp:{value:mirrorVP},clock:{value:0},reflecting:{value:0}},
 vertexShader:`
 varying vec3 pt;
 void main(){
  vec4 w=modelMatrix*vec4(position,1.);
  pt=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;
 }`,
 fragmentShader:`
 varying vec3 pt;
 uniform sampler2D photo;
 uniform mat4 vp;
 uniform float clock;
 uniform float reflecting,dark,sunset;
 float hash(vec2 p){return fract(sin(dot(p,vec2(35.62,11.34)))*4327.541);}
 void main(){
  vec2 p=pt.xz;
  float t=clock;
  float d=distance(cameraPosition,pt);
  float a=sin(p.y*2.37+t*1.42+sin(p.x*.41+t*.56))*cos(p.x*.68-t*.65);
  float b=cos(p.y*1.11-t+sin(p.x*.52))*sin(p.x*.18+t);
  float c=.5+.5*sin(p.y*.62+sin(p.x*.35+t*.28));
  vec3 deep=vec3(.025,.178,.255);
  vec3 v=mix(vec3(.042,.31,.355),deep,smoothstep(0.,650.,d));
  v+=.016*a+.013*b+vec3(.018,.026,.025)*c;
  vec3 cityLights=vec3(0.);
  if(reflecting>.5){
   vec4 q=vp*vec4(pt,1.);
   vec2 uv=.5+.5*q.xy/q.w;
   uv+=vec2(a*.003,.014*b+.013*(c-.5)+.006*a);
   vec3 col=texture2D(photo,clamp(uv,.002,.998)).rgb;
   cityLights=col*vec3(.86,.69,.49)*smoothstep(.11,.54,col.r)*(.58+.4*b);
   float light=smoothstep(.1,.58,col.g);
   v=mix(v,col*vec3(.59,.79,.82),.46-.26*light);
  }
  v+=.12*smoothstep(.70,.96,a*.73+b*.21+c*.22)*(1.-smoothstep(60.,460.,d));
  v=mix(v,v*vec3(.16,.2,.33),dark);
  v+=sunset*vec3(.38,.145,.06)*(.47+.27*b+.18*c);
  v+=dark*cityLights;
  gl_FragColor=vec4(mix(v,mix(vec3(.60,.75,.83),vec3(.032,.054,.102),dark),smoothstep(850.,2650.,d)),1.);
  #include <colorspace_fragment>
 }`
})
let seaPlane
function reflectHarbour(eye,center,now,active){
 const u=waterShader.uniforms
 u.clock.value=clockWater;u.reflecting.value=active?1:0
 if(!active)return
 mirrored.projectionMatrix.copy(camera.projectionMatrix)
 const surface=isL1()?.006:-.58
 mirrored.position.copy(eye);mirrored.position.y=-eye.y+surface
 mirrored.up.set(0,-1,0)
 mirrored.lookAt(center.x,-center.y+surface,center.z);mirrored.updateMatrixWorld()
 mirrorVP.multiplyMatrices(mirrored.projectionMatrix,mirrored.matrixWorldInverse)
 seaPlane.visible=false;for(const m of westWater)m.visible=false;const wet=rain.visible;rain.visible=false
 const shadowUpdate=renderer.shadowMap.autoUpdate
 renderer.shadowMap.autoUpdate=false
 renderer.setRenderTarget(reflection)
 renderer.render(scene,mirrored)
 renderer.setRenderTarget(null)
 renderer.shadowMap.autoUpdate=shadowUpdate
 seaPlane.visible=true;for(const m of westWater)m.visible=true;rain.visible=wet
}
function addForeshore(g){
 const iron='#425961',white='#faf4df'
 function grove(x,z,r){
 cyl(g,x,2.8,z,.46,6,'#644c3d',false)
 for(let i=0;i<3;i++)ball(g,x+R(-r*.45,r*.45),r*.82+R(.5,3.2),z+R(-r*.45,r*.45),r,R(.61,1)*r,r*.85,pick(['#96aa5c','#728f51','#45795e','#49715c','#839d56']))
 }
 // Botanical garden edge, low forecourt wall and waterside promenade.
 block(g,[[588,-1348],[691,-1430],[806,-1403],[1070,-1368],[1330,-1070],[795,-1110],[614,-1220]],.33,'#87a866',.91,false)
 for(let i=0;i<154;i++){
 let x=R(622,1082),z=R(-1370,-1180)
 if(x<690&&z< -1310||x>835||x>650&&z< -1280)grove(x,z,R(5,12))
 }
 for(let i=0;i<19;i++)grove(170+R(-56,55),-1173+R(-5,62),R(4,8))
 for(let i=0;i<29;i++)grove(243+R(-61,55),-1726+R(-33,17),R(4,10))
 for(let p of bay.land){
 for(let j=1;j<p.length-3;j++){
 const a=p[j-1],b=p[j]
 const len=hypot(b[0]-a[0],b[1]-a[1])
 if(len>360)continue
 edge(g,a,b,.15,2.19,.15,iron,0,false)
 for(let i=0;i<len;i+=5.5)cyl(g,mix(a[0],b[0],i/len),1.65,mix(a[1],b[1],i/len),.105,1.36,iron,false)
 }
 }
 // Overseas Passenger Terminal, glass gallery and the end rotunda.
 const pier=group(g,277,1,-1429,-.157)
 box(pier,18,7.54,0,15,15,158,'#d5d2bd')
 box(pier,26,10.75,0,2,5.9,158,'#55717a')
 for(let k=0;k<=27;k++)box(pier,27,10.75,-78+k*5.8,.55,6,.41,white)
 for(let h of [7.6,14.1,15.41])box(pier,20,h,0,20,.44,160,white)
 cyl(pier,20,10,-81,7.11,20,iron)
 cyl(pier,20,19,-81,8.1,.86,white)
 cyl(pier,20,20.34,-81,5.3,2.12,glass)
 cyl(pier,20,22,-81,7.6,.71,white)
 for(let i=0;i<5;i++)box(pier,26,5,-58+i*29,7,9.6,5,iron)
 // North shore. Tiered greenery and modelled windows keep the far bank legible.
 const land=[[260,-2372],[426,-2319],[528,-2313],[593,-2287],[745,-2320],[804,-2272],[1180,-2184],[1760,-1997],[2190,-2274],[2420,-1450],[3200,-1550],[3150,-3400],[-1750,-3400],[-1750,-2220],[-440,-2288],[100,-2470]]
 block(g,land,3,'#809b5f',-1,false)
 block(g,[[-1600,-1900],[-205,-1970],[35,-1918],[30,-1190],[-1480,-1130]],2.2,'#809e67',-1,false)
 for(let i=0;i<285;i++){
 const x=R(-905,1750),z=-2490+max(0,x-470)*.31+R(-49,61)
 grove(x,z,R(8,19))
 }
 for(let i=0;i<121;i++){
 const x=R(-800,1920),z=-2635+max(0,x-660)*.29+R(-185,52),w=R(17,61),h=R(19,105)
 const f=group(g,x,0,z,R(-.3,.3))
 box(f,0,h/2,0,w,h,w*.88,pick(['#d7a98a','#c0bdb1','#dbcab1','#f4eacd']),0,false)
 for(let j=0;j<2;j++){
 const side=group(f,0,0,0,j?-PI/2:0)
 repeatPanel(side,0,h/2,w*(j?.5:.44)+.12,j?.88*w:w,h,facades[i%5],Math.round(w/3),Math.round(h/3.5))
 }
 }
 for(let i=0;i<65;i++)grove(R(2075,2500),R(-1970,-1635),R(14,28))
 // Foreshore streets behind the approaches.
 for(let i=0;i<158;i++){
 const x=R(-1250,-90),z=R(-1835,-1420)
 if(i%2)grove(x,z,R(8,16))
 else{
 let h=R(9,49)
 box(g,x,h/2,z,26,h,34,pick(['#d8bd98','#d6a484','#9dafa8']),0,false)
 repeatPanel(g,x+13.07,h/2,z,34,h,facades[i%5],10,Math.round(h/3),PI/2)
 }
 }
 for(let j=0;j<92;j++)grove(R(503,826),R(-2410,-2320),R(7,13))
 for(let j=0;j<36;j++){
 const f=group(g,475+R(70,400),0,R(-2440,-2354),R(-.22,.22))
 const h=R(6,26)
 box(f,0,h/2,0,17,h,22,'#eee2be',0,false)
 repeatPanel(f,0,h/2,11.18,17,h,facades[j%5],6,Math.round(h/3))
 box(f,0,h,0,17.8,1.3,22.6,'#a65c45',0,false)
 }
 for(let j=0;j<62;j++)grove(R(48,182),R(-1865,-1680),R(5,11))
 // Milsons Point wheel to the west of the bridge.
 let wheel=group(g,255,25,-2450,.36)
 for(let z of [-2.3,2.3])obj(wheel,new T.TorusGeometry(21,.62,6,40),white,0,0,z)
 for(let i=0;i<20;i++){
 const x=21*cos(i*PI/10),y=21*sin(i*PI/10)
 rod(wheel,vec(0,0,0),vec(x,y,0),.25,white)
 box(wheel,x,y,0,2.85,2.91,4.51,i%2?'#eeb243':'#ce442b')
 }
 for(let s of [-1,1])rod(wheel,vec(s*12,-24,0),vec(0,0,0),1,iron)
 // Glass screens, serrated terrace and small crowd on the Opera House steps.
 const plaza=group(g,750,1.2,-1539,-.23)
 for(let k of [-1,1]){
 for(let j=0;j<4;j++){
 box(plaza,k*57.6,1.7+j*.6,-1,4-j*.15,.66,117,'#c49d75')
 }
 for(let n=0;n<6;n++){
 const z=-52+n*18
 box(plaza,k*57,5.6,z,1.24,3.6,13,glass)
 for(let q=-6;q<=6;q+=2)box(plaza,k*57.65,5.6,z+q,.33,4.4,.23,iron)
 }
 }
 for(let i=0;i<170;i++){
 let x=R(-46,32),z=R(66,102),y=max(.1,10.96-(z-65)*.386)
 const c=pick(['#ad4d2f','#e8dbbd','#344854','#29445e','#677169'])
 box(plaza,x,y+.8,z,.57,1.42,.45,c,0,false)
 ball(plaza,x,y+1.68,z,.22,.25,.22,'#9e7054')
 }
 for(let j=0;j<11;j++){
 let x=-65,z=-25+j*7
 cyl(plaza,x,1.9,z,.07,3.4,iron)
 obj(plaza,new T.ConeGeometry(2.68,.93,8),white,x,3.71,z)
 }
 for(let j=0;j<17;j++){
 const x=R(855,1310),z=R(-2060,-1586)
 const f=group(g,x,.07,z,R(0,PI))
 box(f,0,.64,0,4,1.21,11,white)
 cyl(f,0,7,0,.117,14,iron)
 const sail=new T.Shape([new T.Vector2(.2,2),new T.Vector2(.2,14),new T.Vector2(6,2)])
 const m=new T.MeshBasicMaterial({color:0xfff9e9,side:T.DoubleSide})
 obj(f,new T.ShapeGeometry(sail),m)
 }
}
