const fs=require('fs'),get=f=>fs.readFileSync(f,'utf8')
const local=process.argv.includes('--local-calibration')
let lib=get('../three.js').replace(/^console.warn\([^\n]*\),/,'!')
let app=['placement','core','neighbourhood','shops','architecture','extensions','seafront','harbour','l2','wayfinding','street','inner','tram','map','schedule','sound','climate','motion','ride','directory'].map(f=>get(f+'.js')).join('\n')
app='const neighbourhood='+get('neighbourhood.json')+';const adjust='+(local?get('adjust.json'):'null')+';const wharf='+get('wharf.json')+';const life='+get('life.json')+';const bay='+get('bay.json')+';const tenants='+get('tenants.json')+';const recordings='+JSON.stringify([5,0,1,2,3,4,6,7,8,9,10,11,12,13,14,15,16,17,18,...Array.from({length:23},(_,i)=>19+i)].map(i=>fs.readFileSync('audio/'+i+'.wav').toString('base64')))+';'+app;
let page=get('ui.html').replace('/*LIB*/',()=>lib).replace('/*GEO*/',()=>JSON.stringify({...JSON.parse(get('sydney.json')),l1:JSON.parse(get('west.json'))})).replace('/*APP*/',()=>app)
page+='\n<!-- '+get('../LICENSE')+'\nOSM contributors · ODbL 1.0 · https://www.openstreetmap.org/copyright\n'+get('THREE-LICENSE.txt')+' -->\n'
if(local)page=page.replace('id="surveyLink"', 'id="surveyLink" download="Sydney-Rail-Audit.html" href="data:text/html;charset=utf-8;base64,'+fs.readFileSync('audit.html').toString('base64')+'"')
new Function(app)
const dir=local?'site-private':'site'
fs.mkdirSync(dir,{recursive:true})
fs.writeFileSync(dir+'/index.html',page)
