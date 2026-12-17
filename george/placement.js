// Apply longitudinal shifts before creating the platform meshes, route map and timetable.
function placeStops(map,adjust,makeTrack=track){
 for(const [index,line] of [map.l1,map,map.l3].entries()){
  const pair=line.tracks.map(makeTrack)
  line.stations.forEach((st,i)=>{
   const delta=adjust[index][i]
   if(!delta)return
   for(let k of [0,1]){
    const p=pair[k],old=st.chain[k],next=old+(k?-delta:delta)
    const a=p.at(old),b=p.at(next)
    st.chain[k]=next
    for(const polygons of [st.edges,st.roofs]){
     for(const v of polygons?.[k]||[]){v[0]+=b[0]-a[0];v[1]+=b[1]-a[1]}
    }
   }
  })
 }
}
if(typeof module!=='undefined'&&module.exports)module.exports=placeStops
