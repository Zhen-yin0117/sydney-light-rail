const fs=require('fs'),read=p=>fs.readFileSync(p,'utf8'),json=p=>JSON.parse(read(p+'.json'))
const THREE=require('../three.js'),map={...json('sydney'),l1:json('west')},life=json('life'),wharf=json('wharf'),adjust=process.argv[2]==='nsw'?json('adjust'):null,bay=json('bay'),tenants=json('tenants'),neighbourhood=json('neighbourhood')
const location={search:process.argv[2]==='osm'?'?stops=osm':''},document={getElementById:()=>({}),createElement:()=>({getContext:()=>ctx})}
const ctx=new Proxy({measureText:s=>({width:String(s).length*35})},{get:(t,p)=>t[p]||(()=>ctx)})
const devicePixelRatio=1
THREE.WebGLRenderer=class{shadowMap={};setPixelRatio(){}}
let src=['placement','core','neighbourhood','shops','architecture','extensions','seafront','harbour','l2','wayfinding','street','inner'].map(f=>read(f+'.js')).join('\n')
src=src.replace('function batch(g){','function batch(g){return;').replace('return obj(g,geo,f,0,base,0,1,1,1,0,cast)','let ob=obj(g,geo,f,0,base,0,1,1,1,0,cast);ob.userData.poly=poly;return ob')
eval(src+`
scene.updateMatrixWorld(true)
const records=[],labels=[]
function scan(o,west=false,key=''){
 if(o===inner)west=true
 key=o.userData.board||key
 if(o.userData.board)labels.push(key)
 if(o.isMesh){
  const e=o.matrixWorld.elements,x=e[12],y=e[13],z=e[14]
  const geo=o.geometry
  if(geo===ballG||geo===boxG||geo===cylG||geo===planeG||o.userData.poly||key){
   if(!geo.boundingBox)geo.computeBoundingBox()
   const bb=geo.boundingBox,ht=bb.clone().applyMatrix4(o.matrixWorld)
   if(ht.max.y>.4&&ht.min.y<11.5){
    let p=o.userData.poly
    if(p)p=p.map(([x,z])=>{const a=vec(x,0,z).applyMatrix4(o.matrixWorld);return [a.x,a.z]})
    if(!p){
     p=[]
     for(const u of [bb.min.x,bb.max.x])for(const v of [bb.min.y,bb.max.y])for(const w of [bb.min.z,bb.max.z]){
      const a=vec(u,v,w).applyMatrix4(o.matrixWorld)
      p.push([a.x,a.z])
     }
    }
    records.push([+west,key,ht.min.y,ht.max.y,!!o.userData.poly,p])
   }
  }
 }
 for(const child of o.children)scan(child,west,key)
}
scan(scene)
if(new Set(labels).size!==labels.length)console.log('duplicate',labels.filter((x,i)=>labels.indexOf(x)!==i))
fs.writeFileSync('check-signs.tmp',JSON.stringify(records))
`)
