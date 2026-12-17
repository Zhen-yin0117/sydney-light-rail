const tenants=require("./tenants.json")
const fs=require('fs'),map=JSON.parse(fs.readFileSync('sydney.json')),core=fs.readFileSync('core.js','utf8'),arch=fs.readFileSync('architecture.js','utf8')
const {hypot,min,max,abs,atan2,PI,cos,sin}=Math,clamp=(x,a,b)=>min(b,max(a,x))
eval(core.slice(core.indexOf('function track'),core.indexOf('const calibrated'))+core.slice(core.indexOf('const tracks1='),core.indexOf('const paving'))+arch.slice(0,arch.indexOf('const arches'))+fs.readFileSync('shops.js','utf8')+`
for(const [id,ps,h,name] of map.buildings){
 if(h<=5||[104948254,104948253,1577336301].includes(id)||id>=1577335708&&id<=1577335713||!extIds.has(id)&&abs(ps.reduce((n,[x])=>n+x/ps.length,0)-midX(ps.reduce((n,[,z])=>n+z/ps.length,0)))>82)continue
 walls(ps,(X,Z,w,r)=>registerShopWall(null,id,X,Z,w,r,extIds.has(id)?3.14:clamp(abs(X-rails[X>midX(Z)?0:1].x(Z))-3.92,.5,3.14),name))
}
registerQVB(null)
if(process.argv[2]==='walls')for(let f of shopWalls.sort((a,b)=>a.Z-b.Z)){
 let {id,X,Z,w,r,name}=f
 console.log(id,X>midX(Z)?'E':'W',Math.round(abs(X-midX(Z))),Math.round(Z-abs(sin(r))*w/2),Math.round(Z+abs(sin(r))*w/2),name||'')
}
else (${auditShopfronts.toString()})()
`)
function auditShopfronts(){
 const data=layOutShops()
 for(const t of tenants)if(!data.some(p=>p.title===t.title&&p.z===t.z))console.log('MISSING',t.title);if(data.length!==tenants.length)throw Error('unmatched shop')
 const report={}
 let worst=0
 for(const p of data){
 if(!typeStyles[p.style]||!(p.w>1.5)||abs(p.x)+p.w/2>p.f.w/2||!Number.isFinite(p.Z))throw Error(p.title)
 if(p.building&&process.argv[2]==='log')console.log(p.title,Math.round(p.X),Math.round(p.Z),Math.round(p.w),Math.round(p.s));if(p.ref.startsWith('w')&&p.ref!=='w'+p.f.id)throw Error('building mismatch '+p.title)
 for(const q of data)if(q!==p&&q.f===p.f&&abs(p.x-q.x)<(p.w+q.w)/2)throw Error('overlap '+p.title)
 report[p.station]=(report[p.station]||0)+1
 worst=max(worst,abs(p.Z-p.z))
 }
 console.log(data.length,'signs,',data.filter(p=>p.view!=='-').length,'Street View references',report)
 console.log('Largest model shift along z from input anchor (m)',worst.toFixed(2))
 if(worst>6)throw Error('large displacement')
}
