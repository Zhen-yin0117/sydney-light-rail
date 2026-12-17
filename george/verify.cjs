const fs=require('fs'),map=JSON.parse(fs.readFileSync('sydney.json')),core=fs.readFileSync('core.js','utf8')
map.l1=JSON.parse(fs.readFileSync('west.json'))
let {hypot,min,max,abs}=Math,clamp=(x,a,b)=>min(b,max(a,x))
eval(core.slice(core.indexOf('function track'),core.indexOf('const calibrated'))+
"if(process.argv.includes('--local-calibration'))require('./placement.js')(map,require('./adjust.json'),track);\n"+core.slice(core.indexOf('const tracks1='),core.indexOf('const paving'))+'\n'+fs.readFileSync('schedule.js','utf8')+`
for(const third of [false,true,1,false]){
setSchedule(third)
if(process.argv.includes('--local-calibration')){
const expected=require('./targets.json')[third===1?0:third?2:1]
if(expected.length!==south.calls.length-1)throw Error('stop count')
const errors=expected.map((metres,i)=>{
 const pos=j=>south.sample(south.calls[j].arrival+3).d
 return Math.abs((pos(i+1)-pos(i))/metres-1)*100
})
console.log(lineCode,'over 1%',errors.filter(x=>x>1).length,'peak',Math.max(...errors))
if(process.argv.includes('--local-calibration')&&errors.some(e=>!(e<1)))throw Error('calibration failed')
}

console.log('travel',south.end-south.start,'duration',duration,'between stops',calls.at(-1).s-calls[0].s)
for(let schedule of [south,north]){
 for(let st of schedule.calls){
 let sample=schedule.sample(st.arrival+3);console.log(st.name,st.arrival.toFixed(3),Math.round((st.arrival+3)/schedule.duration*10000),st.side,sample.open,sample.u)
 if(sample.open!==1 || sample.u!==0|| sample.d!==st.s)throw Error("dwell")
 }
 let last=schedule.start
 for(let i=0;i<schedule.duration;i+=.02){
 let {d,u,open}=schedule.sample(i)
 if(!Number.isFinite(d)||d<last-.0001||d-last>.23||open&&u)throw Error('bad motion '+i)
 last=d
 }
}}`)
for(const data of [map,map.l3,map.l1]){
const audio=data===map.l1?Array.from({length:23},(_,i)=>19+i):data===map.l3?[5,0,1,2,3,4,6,7,8,9,14,15,16,17,18]:[5,0,1,2,3,4,6,7,8,9,10,11,12,13]
if(data.stations.length!==audio.length||data.tracks.length!==2)throw Error("route count")
for(const [i,st] of data.stations.entries()){
 const wav=fs.readFileSync('audio/'+audio[i]+'.wav')
 if(wav.toString('ascii',0,4)!=='RIFF'||wav.readUInt32LE(24)!==24000||wav.length<46000)throw Error('bad audio '+st.name)
 if(i&&!(st.chain[0]>data.stations[i-1].chain[0]&&st.chain[1]<data.stations[i-1].chain[1]))throw Error('station order')
}
console.log('Audio and stop order checked for '+audio.length+' stations.')}