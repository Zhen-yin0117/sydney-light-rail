// Public Google Maps panorama links open the imagery available at click time.
// The month below records the reference image, not a forced panorama date.
const panoramas={
 watches:[-33.86193,151.207908,270,'2024.07'],morrison:[-33.863147,151.20753,272,'2020.09'],
 palace:[-33.879565,151.205346,70,'2024.08'],pasteur:[-33.880656,151.204946,252,'2024.06'],
 ivy:[-33.86656,151.20717,82],west:[-33.86668,151.20721,264],
 king:[-33.868548,151.206968,94],strand:[-33.869422,151.206892,92],
 books:[-33.869990,151.206892,90],tech:[-33.870414,151.206892,91],
 north:[-33.871153,151.207054,272],bon:[-33.87155,151.20696,90],
 town:[-33.87337,151.20703,99,'2015.08'],kfc:[-33.874570,151.206773,281],
 albion:[-33.875508,151.206406,283],koko:[-33.87565,151.20648,102],
 film:[-33.876139,151.206222,106],chin:[-33.87852,151.20554,280,'2024.08']
}
const gatewayDirectory='https://www.gatewaysydney.com.au/-/media/retail-sites/gateway/files/gateway-directory.pdf'
const sideLabel=p=>({N:'北侧',S:'南侧',E:'东侧',W:'西侧'})[p.side]
const directories={
 'THE SHIP INN':'https://www.gatewaysydney.com.au/dining-and-more/ship-inn.html',
 'FOUR FROGS CRÊPERIE':gatewayDirectory,'AUSTRALIA THE GIFT':gatewayDirectory,'PARAGON HOTEL':gatewayDirectory,
 'Foot Locker':'https://stores.footlocker.com.au/au-nsw/sydney/542-george-st-1059_24_94818.html',
 'DECATHLON':'https://decathlon-aus.reamaze.com/kb/stores/what-is-your-phone-number',
 'MILLIGRAM':'https://milligram.com/pages/george-st-store',
 'Workshop Espresso':'https://www.thegaleries.com/stores/workshop-espresso',
 'THE GROUNDS OF THE CITY':'https://www.thegaleries.com/dining/food-dining/cafes-restaurants',
 'COACH':'https://www.qvb.com.au/stores/coach',
 'POLO RALPH LAUREN':'https://www.qvb.com.au/shopping',
 'JIMMY CHOO':'https://www.qvb.com.au/shopping'
}
const shopDialog=$('directory'),query=$('shopQuery'),results=$('shopResults')
const normalise=s=>s.toLowerCase().replace(/[ ’'.-]/g,'')
const shopRows=storefronts.map(p=>{
 const item=document.createElement('div'),button=document.createElement('button')
 const marker=document.createElement('i'),title=document.createElement('b'),meta=document.createElement('small')
 const source=document.createElement('div')
 marker.style.background='#'+typeStyles[p.style][0]
 title.textContent=p.title
 meta.textContent=p.station+'　'+p.road+' · '+sideLabel(p)
 button.append(marker,title,meta);button.onclick=()=>visitShop(p)
 function link(label,url){
 const a=document.createElement('a')
 a.textContent=label;a.href=url;a.target='_blank';a.rel='noopener noreferrer';source.append(a)
 }
 if(panoramas[p.view]){
 const [lat,lon,h,month='2024.09']=panoramas[p.view]
 link('街景 '+month+' ↗','https://www.google.com/maps/@?api=1&map_action=pano&viewpoint='+lat+'%2C'+lon+'&heading='+h+'&pitch=3&fov=100')
 }
 if(directories[p.title])link('商户资料 ↗',directories[p.title])
 if(!source.childElementCount)link('OSM ↗','https://www.openstreetmap.org/'+(p.ref[0]==='n'?'node/':'way/')+p.ref.slice(1))
 item.append(button,source);results.append(item)
 return {item,key:normalise(p.title+meta.textContent+source.textContent)}
})
function filterShops(){
 const q=normalise(query.value.trim())
 let n=0
 for(const {key,item} of shopRows){item.hidden=!key.includes(q);if(!item.hidden)n++}
 $('shopCount').textContent=n+' / '+shopRows.length
 $('noResults').hidden=n!==0;results.scrollTop=0
}
query.oninput=filterShops
$('openShops').onclick=()=>{shopDialog.showModal();query.focus();query.select()}
$('closeShops').onclick=()=>shopDialog.close()
filterShops()
function visitShop(p){
 shopDialog.close()
 if(p.route||isL1())switchRoute(p.route===1?1:p.route===3)
 if(!$('plan').hidden)mapButton.click()
 let lo=0,hi=duration,target=p.s-12
 for(let i=0;i<30;i++){
 const mid=(lo+hi)/2
 if(south.sample(mid).d<target)lo=mid
 else hi=mid
 }
 jump(lo);isPlaying=false;showPlay()
 shopFocus=p
 views.forEach(v=>v.classList.remove('on'))
 $('openShops').classList.add('selected')
 $('hint').style.opacity=0
 resize()
 az=azGoal=p.f.r+.26
 tilt=tiltGoal=-.12
 radius=radGoal=max(5.4,p.w*1.01+1.0)
}
function leaveShop(){
 if(!shopFocus)return
 shopFocus=null;preset(mode)
}
