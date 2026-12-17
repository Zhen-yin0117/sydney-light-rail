// The roundel is a circular mesh on both sides, with no square decal behind the letter.
const roundFace=new T.CircleGeometry(.393,64),roundCase=new T.CylinderGeometry(.411,.411,.138,64)
const roundPrint=texture(256,256,(c,w,h)=>{
 c.fillStyle='#d81939';c.fillRect(0,0,w,h)
 c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.font='bold 181px Arial'
 c.fillText('L',126,139)
},false)
const namePrints=new Map()
function namePrint(text,w,h){
 const k=text+w+h
 if(!namePrints.has(k))namePrints.set(k,texture(Math.round(192*w/h),192,(c,W,H)=>{
  c.fillStyle='#c71736';c.fillRect(0,0,W,H)
  c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff'
  c.font='bold 114px Arial'
  const size=Math.min(114,114*(W-60)/c.measureText(text).width)
  c.font='bold '+size+'px Arial';c.fillText(text,W/2,H*.53)
 },false))
 return namePrints.get(k)
}
// The nearest rail sets the available half-width. Allow for mirrors, curvature and case depth.
function safeSignWidth(f,w,west=false){
 const p=f.getWorldPosition(vec())
 for(const l of west?tracks1:[...tracks2,...tracks3]){
  const [x,z]=l.at(l.nearest(p.x,p.z))
  w=min(w,2*(hypot(x-p.x,z-p.z)-1.72))
 }
 return w
}
function stopMarker(f,text,width,west=false,low=false){
 const h=west?.48:.51,y=low?3.01:west?3.41:3.22
 const bottom=west?.38:0,top=west?y-h/2:y+.48
 cyl(f,0,(bottom+top)/2,0,.079,top-bottom,metal)
 cyl(f,0,bottom+.09,0,.127,.18,'#5f6a72')
 width=safeSignWidth(f,width,west)
 box(f,0,y,0,width,h,.138,'#932038')
 const face=namePrint(text,width-.035,h-.026)
 if(!west){
  const badge=obj(f,roundCase,'#8f1831',0,y+.81,0)
  badge.rotation.x=PI/2
  box(f,0,1.1,0,.292,.5,.265,ink)
 }
 for(const d of [-1,1]){
  const a=d===1?0:PI
  panel(f,0,y,d*.076,width-.035,h-.026,face,a)
  if(!west){
   obj(f,roundFace,roundPrint,0,y+.81,d*.077,1,1,1,a)
   box(f,0,1.18,d*.135,.208,.142,.02,'#63c6bc')
   cyl(f,0,1.01,d*.146,.066,.02,'#77d9d0').rotation.x=PI/2
  }
 }
}
