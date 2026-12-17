from measure import *
from shapely.ops import substring
city=[(f['properties']['Name'],Point(proj(f['geometry']['coordinates']))) for f in read(23) if 'light' in f['properties']['Type'].lower()]
shared=[0,1,2,4,14,16,50,8,51,41,7,9,53,22,37,49,19,29]
offsets=json.load(open('adjust.json'))
targets=[];passed=0;before=0
html='''<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width"><title>Sydney · 轨道校核</title>
<style>body{background:#f4f3ed;color:#182f3b;max-width:900px;margin:auto;padding:4vw;font:15px/1.6 system-ui;font-variant-numeric:tabular-nums}section{background:white;border-radius:18px;padding:3vw;margin:24px auto;overflow:auto}b{color:#117869;font-size:32px}a{color:#177c7f}table{width:100%;font-size:14px;white-space:nowrap;margin-top:20px}td,th{padding:6px;text-align:right;border-bottom:1px solid #ddd}td:first-child,th:first-child{text-align:left}</style>
<small>SYDNEY　/　LIGHT RAIL　　 01 — 03</small><h1>轻轨里程与站点校核</h1>
对比模型出城方向的停车中心与 <a href="https://www.arcgis.com/home/item.html?id=7e82978a46f146c791eaf79af4cfc071">Transport for NSW 轨道和站点</a>，另列 <a href="https://www.arcgis.com/home/item.html?id=1d9f62232b174d6abe8f1b932dfa6404">City of Sydney 站点</a>作交叉检查。均按 WGS84 本地水平投影计算。按最近站点配对，州站点投影到参考线，取首末站之间沿线长度，误差为差值绝对值除以参考长度。每 5 米和末端量一次模型到参考线的最近距离。双轨与单一参考线、分向站台和车站标注位置都可能带来偏差。
<p>校准前有 22 段超过 1%（共线段按线路分别统计）。校准后以同一州数据为拟合目标，固定两端和轨道几何，沿实有轨道平移停车中心。结果表示与目标的一致性，不是独立实地测量。正值表示向终点移动。Exhibition Centre 原站位距市标注 2.9 m，州图层校准版与市标注偏差较大。请同时看米数和分段，全程误差可能相互抵消。市数据仅列 210 米内点位，Bank Street 对应 Fish Market。此表不衡量立面、高程或实景相似度。</p>'''
for k,ids in enumerate([[31,5,24,43,18,38,44,39,33,25,17],shared+[30,21,12,6,34,36,54,46,52,47,40,13,11,26,35],shared+[20,48,15,42,10,23,3,27,28,45]]):
 pts=[]
 for i in ids:
  l=lines[i]
  if i==31 or i==29 and k==2:
   l=substring(l,0,l.project(Point(lines[5 if i==31 else 20].coords[0])))
  cs=list(l.coords)
  if i in (37,49):cs.reverse()
  if pts:assert Point(pts[-1]).distance(Point(cs[0]))<1
  pts+=cs
 ref=LineString([p for i,p in enumerate(pts) if not i or p!=pts[i-1]])
 r=routes[k];rail=LineString(r['tracks'][0]);rows=[];original=[]
 for st in r['stations']:
  a=st['chain'][0];p=rail.interpolate(a)
  original.append(a)
  d,n,b=min((p.distance(b),n,b)for n,b in stations)
  e,m,c=min((p.distance(c),m,c)for m,c in city)
  a+=offsets[k][len(rows)]
  p=rail.interpolate(a);d=p.distance(b);e=p.distance(c)
  rows.append([st['name'],a,ref.project(b),d,e if e<210 else None])
  if not k:print(st['name'],round(d,1),round(e,1),m)
 targets.append([b[2]-a[2] for a,b in zip(rows,rows[1:])])
 x,y=rows[0][1:3];u,v=rows[-1][1:3]
 model=substring(rail,x,u);survey=substring(ref,y,v)
 ds=sorted(survey.distance(model.interpolate(j))for j in range(0,int(model.length)+1,5))
 print(k+1,u-x,v-y,100*((u-x)/(v-y)-1),ds[int(len(ds)*.95)],ds[-1])
 import math
 assert all(a[2]<b[2] for a,b in zip(rows,rows[1:]))
 err=abs(model.length/survey.length-1)*100
 assert err<1
 html+=f'<section><h2>L{k+1}　{rows[0][0]} → {rows[-1][0]}</h2><b>{err:.3f}%</b>　全程绝对相对误差<p>模型 {model.length:,.2f} m　参考 {survey.length:,.2f} m　差 {model.length-survey.length:+.2f} m</p>'
 vals=[survey.distance(model.interpolate(j)) for j in range(0,int(model.length)+1,5)]+[model.interpolate(model.length).distance(survey)]
 html+=f'<p>{len(vals)} 个轨道样本中，95% 距参考线不超过 {sorted(vals)[math.ceil(.95*len(vals))-1]:.2f} m，最大 {max(vals):.2f} m。</p>'
 html+='<svg viewBox="0 0 900 105" width="100%"><path fill="#1d9282" d="M0 100 '+ ' '.join(f'L{i*900/(len(vals)-1):.1f} {100-v*2.9:.1f}'for i,v in enumerate(vals))+' L900 100 Z"/><path stroke="#d36d4d" stroke-dasharray="4 3" d="M0 71H900"/></svg><small>起点 → 终点　轨道偏距，虚线为 10 m</small><table><tr><th>车站</th><th>校准后州站点差 m</th><th>校准后市站点差 m</th><th>移动 m</th><th>原误差</th><th>校准后 m</th><th>参考 m</th><th>段误差</th></tr>'
 for i,(name,a,b,d,e) in enumerate(rows):
  assert e is None or i<12
  html+=f'<tr><td>{name}</td><td>{d:.1f}</td><td>{e if e is None else round(e,1)}</td>'.replace('None','—')
  html+=f'<td>{a-original[i]:+.2f}</td>'
  if i:
   A=a-rows[i-1][1];B=b-rows[i-1][2];E=abs(A/B-1)*100
   old=abs((original[i]-original[i-1])/B-1)*100
   before+=int(old>1);passed+=int(E<1)
   assert E<1,(k,name,E)
   html+=f'<td style="color:{"#b34727" if old>1 else "#566777"}">{old:.3f}%</td>'
   html+=f'<td>{A:.1f}</td><td>{B:.1f}</td><td style="color:{"#b34727" if E>1 else "#147868"}">{E:.2f}%</td>'
  else:html+='<td colspan="4">—</td>'
  html+='</tr>'
 html+='</table></section>'
assert before==22 and passed==49
json.dump(targets,open('targets.json','w'))
open('audit.html','w').write(html)
