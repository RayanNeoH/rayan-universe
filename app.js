'use strict'
const $=q=>document.querySelector(q),space=$('#space'),g=space.getContext('2d'),atlas=$('#atlas'),map=$('#map'),stick=$('#stick'),work=$('#work')
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
const ship={x:0,y:0,vx:0,vy:0,angle:0}
const keys=new Set(),visited=new Set(),scanned=new Map()
let lastZoom=1,local=null,goal=null,warp=null,nearest=systems[1]||systems[0],target=null,points=[],joy=[0,0]
let W,H,z=1,zoom=1,desired=1,now=0,until=0,pulse=null,home={x:0,y:0},reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const radar=$('#radar')
function instrument(){
 const c=$('#radar canvas'),p=c.getContext('2d'),t=local.color
 if(c.width!==220)c.width=c.height=220
 p.clearRect(0,0,220,220)
 p.save();p.translate(110,110);p.lineWidth=2
 const set=scanned.get(local.id)
 for(let j=0;j<3;j++){
 p.strokeStyle=set?.has(j)?t:'#567194'
 p.beginPath();p.arc(0,0,[30,59,89][j],0,tau);p.stroke()
 }
 p.strokeStyle='#6a97ac66';p.beginPath();p.moveTo(0,-103);p.lineTo(0,103);p.moveTo(-103,0);p.lineTo(103,0);p.stroke()
 flare(p,0,0,16,t)
 const factor=96/Math.max(984,dist(ship.x,ship.y))
 if(goal){p.strokeStyle=t;p.beginPath();p.arc(goal.x*factor,goal.y*factor,9,0,tau);p.stroke()}
 p.translate(ship.x*factor,ship.y*factor);p.rotate(ship.angle)
 p.beginPath();p.moveTo(0,-12);p.lineTo(8,8);p.lineTo(0,4);p.lineTo(-8,8);p.fillStyle='#fff';p.fill()
 p.restore()
}
radar.onclick=()=>{
 if(warp||!local)return
 const set=scanned.get(local.id),i=[0,1,2].find(j=>!set?.has(j))
 if(i==null){recenter();announce('三环扫描完成　·　返回核心');return}
 const angle=[1.57,-.72,2.7][i],r=[290,590,908][i]
 goal={x:r*Math.cos(angle),y:r*Math.sin(angle),survey:i}
 announce('前往'+['内环','中环','外环'][i])
}
const paused=()=>!!$('dialog[open]')
function fit(a){
 const d=Math.min(2,devicePixelRatio)
 a.width=a.clientWidth*d;a.height=a.clientHeight*d
 a.getContext('2d').setTransform(d,0,0,d,0,0)
}
function resize(){
 fit(space);W=space.clientWidth;H=space.clientHeight
 if(atlas.open)drawMap()
}
function layout(){
 const portrait=W<H*.85
 const sx=local?Math.min(1.18,W/790,H/1060):Math.min(W/1140,H/800,1.5)
 const sy=portrait&&!local?Math.min(H/984,sx*2.1):sx
 z=sx*zoom
 return [z,sy*zoom]
}
function position(p){
 const [sx,sy]=layout()
 return [W/2+(p.x-ship.x)*sx,H/2+(p.y-ship.y)*sy]
}
function distance(p){return dist(ship.x-p.x,ship.y-p.y)}
function nearestToShip(list){return list.reduce((a,b)=>!a||distance(b)<distance(a)?b:a,null)}
function announce(message,seconds=3){
 $('#notice').textContent=message;until=now+seconds
}
function updateMotion(){
 $('#motion').textContent=reduced?'动态效果已减少':'减少动态效果'
 $('#motion').setAttribute('aria-pressed',String(reduced))
}
$('#motion').onclick=()=>{reduced=!reduced;updateMotion()}
function stop(){keys.clear();joy=[0,0];stick.firstChild.style.transform=''}
function halt(){stop();goal=null;ship.vx=ship.vy=0}
function setZoom(v){desired=clamp(v,.54,2.5)}
$('#plus').onclick=()=>setZoom(desired*1.25)
$('#minus').onclick=()=>setZoom(desired/1.25)
space.onwheel=e=>{e.preventDefault();setZoom(desired*Math.exp(-e.deltaY*.0015))}
function recenter(){
 halt();warp=null;setZoom(1);goal={x:0,y:local?285:0}
}
$('#center').onclick=recenter
function show(dialog){
 stop();dialog.showModal();dialog.scrollTop=0
}
for(const b of document.querySelectorAll('[data-close]'))b.onclick=()=>b.closest('dialog').close()
$('#help').onclick=()=>show($('#manual'))
function drawMap(){
 fit(map)
 const a=map.clientWidth,b=map.clientHeight,m=map.getContext('2d')
 const sx=(a-80)/(2*Math.max(1,...systems.map(s=>Math.abs(s.x))))
 const sy=(b-78)/(2*Math.max(1,...systems.map(s=>Math.abs(s.y))))
 points=systems.map(s=>[a/2+s.x*sx,b/2+s.y*sy])
 m.textAlign='center';m.font='12px system-ui'
 for(const [i,s] of systems.entries()){
 const [x,y]=points[i]
 m.beginPath();m.moveTo(a/2,b/2);m.lineTo(x,y);m.strokeStyle=s.color+'47';m.stroke()
 galaxy(m,s,x,y,Math.min(39,a/9),0,false)
 m.fillStyle=s.color;m.fillText(s.alias,x,y+34)
 }
 const here=local||ship
 m.fillStyle='white';m.fillText('▲',clamp(a/2+here.x*sx,8,a-8),clamp(b/2+here.y*sy+(local?-17:0),10,b-5))
}
function openMap(){
 if(warp)return
 const nav=$('nav');nav.replaceChildren()
 $('#progress').textContent='已抵达 '+visited.size+' / '+systems.length+'　·　选择星系跃迁'
 systems.forEach((s,i)=>{
 const b=document.createElement('button')
 b.style.setProperty('--tone',s.color)
 const title=document.createElement('b'),sub=document.createElement('span'),mark=document.createElement('em')
 title.textContent=(i+1)+'　'+s.alias;sub.textContent=s.name;mark.textContent=s===local?'当前':visited.has(s.id)?'✓':'↗'
 b.append(title,sub,mark);b.onclick=()=>jump(s);nav.append(b)
 })
 for(const s of systems)for(const p of [...s.works].reverse()){
 if(p.type!=='page'&&s!==local)continue
 const b=document.createElement('button')
 b.textContent='✦ '+s.alias+'　·　'+p.title
 b.className='destination';b.dataset.work=p.id;b.style.setProperty('--tone',p.ink||s.color);if(p.ink){b.style.background='#0b2035';b.style.borderColor=p.ink+'66'}
 b.onclick=()=>{atlas.close();if(p.type==='page')openWork(p);else approach(p)};const row=document.createElement('div'),code=document.createElement('a')
 row.className='orbitLink';code.href='https://github.com/RayanNeoH/rayan-universe/tree/main/source/'+(p.id.startsWith('tide-')?'turbulence-atelier':p.id)
 code.target='_blank';code.rel='noopener noreferrer';code.textContent='源码 ↗';code.setAttribute('aria-label',p.title+' 源码与复现')
 row.append(b,code);nav.prepend(row)
 }
 show(atlas);drawMap()
}
$('#chart').onclick=openMap
map.onclick=e=>{
 let best=42,index=-1
 points.forEach(([x,y],i)=>{let d=dist(x-e.offsetX,y-e.offsetY);if(d<best){index=i;best=d}})
 if(index>=0)jump(systems[index])
}
function jump(s){
 if(atlas.open)atlas.close()
 if(warp)return
 if(local===s){recenter();return}
 halt()
 if(!local){home={x:ship.x,y:ship.y};lastZoom=zoom}
 warp={to:s,t:0,switched:false}
 if(reduced){switchArea();warp=null}
}
function switchArea(){
 local=warp.to;warp.switched=true
 if(local)visited.add(local.id)
 Object.assign(ship,local?{x:0,y:285}:home,{vx:0,vy:0,angle:0})
 zoom=desired=local?1:lastZoom;radar.hidden=$('#hud').hidden=!local;pulse=null;target=null
 $('#local').hidden=!local;$('#chipPath').hidden=local?.id!=='tech'
 $('h1').textContent=local?local.alias+' 星系':'Rayan’s Universe'
 $('#theme').textContent=local?.name||''
 document.body.style.setProperty('--tone',local?.color||'#90e6ff')
 announce(local?(local.works.length?'进入轨道　·　'+local.works.length+' 件作品':'轨道空闲　·　暂无公开作品'):'已返回深空',3.5)
 space.focus()
}
function back(){
 if(warp)return
 if(goal){halt();announce('已取消航行');return}
 if(local)jump(null);else recenter()
}
$('#back').onclick=()=>{goal=null;back()}
function scan(){
 if(warp)return
 pulse={x:ship.x,y:ship.y,start:now}
 if(!local){announce('附近星系　·　'+nearest.alias+'　/　'+nearest.name);return}
 const d=dist(ship.x,ship.y),i=d<420?0:d<770?1:2
 if(!scanned.has(local.id))scanned.set(local.id,new Set())
 const set=scanned.get(local.id);set.add(i)
 announce(['内环','中环','外环'][i]+'已扫描　·　'+set.size+' / 3　'+(local.works.length?'已登记 '+local.works.length+' 件作品':'暂无公开作品'))
}
$('#scan').onclick=scan
function approach(p){goal={x:p.x,y:p.y,item:p}}
function action(){
 if(warp)return
 if(goal){halt();return}
 if(!local)jump(nearest)
 else if(target)approach(target)
 else openMap()
}
$('#action').onclick=action
let cleanup
work.onclose=()=>{
 if(typeof cleanup==='function')cleanup()
 cleanup=null;$('#work section').replaceChildren()
}
function openWork(p){
 halt()
 if(p.type==='page'&&(p.src===p.id+'/index.html'||({'tide-art':'tide/index.html','tide-lab':'tide/lab.html','tide-atlas':'tide/atlas.html'})[p.id]===p.src&&typeof p.src==='string')){
 location.assign(p.src);return
 }
 const box=$('#work section')
 $('#work h2').textContent=p.title
 box.replaceChildren()
 if(p.type==='article')box.textContent=p.body
 else if(p.type==='video'&&/^media\/[a-z0-9-]+\.mp4$/.test(p.src)){
 const v=document.createElement('video');v.controls=true;v.playsInline=true;v.src=p.src;box.append(v)
 }else if(p.type==='link'&&URL.canParse(p.src)&&new URL(p.src).protocol==='https:'){
 const a=document.createElement('a');a.href=p.src;a.rel='noopener noreferrer';a.target='_blank';a.textContent='访问 '+a.hostname+' ↗';box.append(a)
 }else if(p.type==='module'&&modules.has(p.id))cleanup=modules.get(p.id)(box)
 else box.textContent='此作品暂不可用。'
 show(work)
}
function hit(x,y){
 let best=Infinity,item=null
 for(const p of local?local.works:systems){
 const [cx,cy]=position(p),r=local?28:iconSize()*.65,d=dist(cx-x,cy-y)
 if((d<Math.max(24,r)||Math.abs(cx-x)<38&&y>cy&&y<cy+r+32)&&d<best){item=p;best=d}
 }
 return item
}
space.onpointermove=e=>space.style.cursor=hit(e.offsetX,e.offsetY)?'pointer':'crosshair'
space.onclick=e=>{
 if(warp)return
 space.focus();const p=hit(e.offsetX,e.offsetY)
 if(p)return local?approach(p):jump(p)
 const [sx,sy]=layout()
 const x=ship.x+(e.offsetX-W/2)/sx,y=ship.y+(e.offsetY-H/2)/sy
 if(local&&dist(x,y)<120){scan();return}
 goal={x:clamp(x,-bound(),bound()),y:clamp(y,-bound(),bound())}
}
function steer(e){
 const b=stick.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2
 const k=Math.max(1,dist(x,y)/32)
 joy=[x/k/32,y/k/32];stick.firstChild.style.transform='translate('+x/k+'px,'+y/k+'px)'
}
stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);steer(e)}
stick.onpointermove=e=>{if(stick.hasPointerCapture(e.pointerId))steer(e)}
stick.onlostpointercapture=onblur=stop
onkeyup=e=>keys.delete(e.code)
onkeydown=e=>{
 if(e.metaKey||e.altKey||e.ctrlKey)return
 if(paused()){if(atlas.open&&e.code==='KeyM'&&!e.repeat)atlas.close();return}
 if(e.code==='Space'&&e.target.tagName==='BUTTON')return
 if(/^(Arrow(Left|Right|Up|Down)|Key[WASD]|Shift(Left|Right)|Space)$/.test(e.code)){
 keys.add(e.code);e.preventDefault();return
 }
 if(e.repeat)return
 if(e.key==='Escape')back()
 if(e.code==='KeyM')openMap()
 if(e.code==='KeyR')recenter()
 if(e.code==='KeyE')action()
 if(e.code==='KeyQ')scan()
 if(e.key==='+'||e.key==='=')$('#plus').click()
 if(e.key==='-')$('#minus').click()
 if(systems[+e.key-1])jump(systems[+e.key-1])
}
function bound(){return Math.max(1150,...(local?local.works:systems).map(p=>Math.max(Math.abs(p.x),Math.abs(p.y))+220))}
function move(dt){
 const down=(a,b)=>Number(keys.has(a)||keys.has(b))
 let x=down('KeyD','ArrowRight')-down('KeyA','ArrowLeft')+joy[0],y=down('KeyS','ArrowDown')-down('KeyW','ArrowUp')+joy[1]
 let v=dist(x,y),brake=keys.has('Space')
 if(v>.06||brake)goal=null
 let speed=down('ShiftLeft','ShiftRight')?620:310
 if(goal){
 x=goal.x-ship.x;y=goal.y-ship.y;v=dist(x,y)
 if(v<10){
 const item=goal.item
 if(goal.survey!=null)announce('已进入'+['内环','中环','外环'][goal.survey]+'　·　点击扫描')
 ship.x=goal.x;ship.y=goal.y;halt()
 if(item)openWork(item)
 return
 }
 speed=Math.min(700,v*3.1+35)
 }
 if(v>.05){
 const delta=Math.atan2(x,-y)-ship.angle
 ship.angle+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-dt*12))
 }
 const mix=1-Math.exp(-dt*(brake?16:goal?12:v>.05?5:2.3))
 const k=brake?0:speed/Math.max(1,v)
 ship.vx+=(x*k-ship.vx)*mix;ship.vy+=(y*k-ship.vy)*mix
 const lim=bound()
 ship.x=clamp(ship.x+ship.vx*dt,-lim,lim);ship.y=clamp(ship.y+ship.vy*dt,-lim,lim)
 if(Math.abs(ship.x)===lim)ship.vx=0
 if(Math.abs(ship.y)===lim)ship.vy=0
}
function iconSize(){return clamp(z*142,40,210)}
function label(x,y,title,c,size=14){
 g.save();g.shadowColor='#000';g.shadowBlur=8;g.font='600 '+size+'px system-ui';g.textAlign='center';g.fillStyle=c;g.fillText(title,x,y);g.restore()
}
function pointer(x,y,c){
 const dx=x-W/2,dy=y-H/2,k=Math.min((W/2-18)/Math.abs(dx),(H/2-22)/Math.abs(dy))
 g.save();g.translate(W/2+dx*k,H/2+dy*k);g.rotate(Math.atan2(dy,dx));g.fillStyle=c
 g.beginPath();g.moveTo(6,0);g.lineTo(-6,-4);g.lineTo(-6,4);g.fill();g.restore()
}
function ring(x,y,r,c){
 g.beginPath();g.arc(x,y,r,0,tau);g.strokeStyle=c;g.stroke()
}
function paint(t){
 layout()
 background(g,W,H,ship,t)
 g.save()
 if(warp){
 const f=Math.sin(Math.PI*warp.t/1.35)
 const k=warp.switched?.62+.38*(1-f):1+f**3*1.8
 g.translate(W/2,H/2);g.scale(k,k);g.translate(-W/2,-H/2)
 }
 if(local){
 const [cx,cy]=position({x:0,y:0})
 orbits(g,local,cx,cy,z,t)
 for(let j=0;j<3;j++){
 const a=-.78+j*2.1,r=[310,600,915][j]*z
 const x=cx+r*Math.cos(a),y=cy+r*Math.sin(a)
 const done=scanned.get(local.id)?.has(j)
 label(x,y,(done?'✓ ':'')+['I','II','III'][j],done?local.color:'#95a4c8',12)
 }
 galaxy(g,local,cx,cy,z*280,t)
 if(cx<0||cx>W||cy<0||cy>H)pointer(cx,cy,local.color)
 for(const p of local.works){
 const [x,y]=position(p)
 flare(g,x,y,51,p.ink||local.color)
 g.save();g.translate(x,y);g.rotate(p.ring??-.35)
 const planet=g.createRadialGradient(-6,-8,1,0,0,17)
 planet.addColorStop(0,'#fff9ec');planet.addColorStop(.35,p.ink||'#ffbf87')
 planet.addColorStop(.76,p.shade||'#cc6c78');planet.addColorStop(1,'#442146')
 g.fillStyle=planet;g.beginPath();g.arc(0,0,16,0,tau);g.fill()
 g.strokeStyle=p.ink||'#ffdfb5';g.lineWidth=1.5;g.beginPath();g.ellipse(0,0,26,7,0,-.55,3.7);g.stroke();g.restore()
 if(W<500&&local?.id==='tech'){
   const parts=p.title.split(' · ')
   parts.forEach((v,j)=>label(clamp(x,57,W-57),y+36+15*j,v,'white',12))
  }else label(clamp(x,86,W-86),y+39,p.title,'white',W<500?12:14)
 }
 if(pulse&&!reduced&&now-pulse.start<2){
 const [x,y]=position(pulse)
 g.save();g.globalAlpha=1-(now-pulse.start)/2;ring(x,y,(now-pulse.start)*450*z,local.color);g.restore()
 }
 }else{
 const r=iconSize()
 for(const s of systems){
 const [x,y]=position(s)
 if(x<0||x>W||y<0||y>H){pointer(x,y,s.color);continue}
 galaxy(g,s,x,y,r,t,s===nearest)
 label(x,y+.67*r+14,(visited.has(s.id)?'✓ ':'')+s.alias,s.color,W<600?14:18)
 if(s.works.length)label(x,y+.67*r+(W>=900&&H>620?57:34),'✦ '+s.works.length+' 件作品',s.color,12)
 if(W>=900&&H>620)label(x,y+.67*r+36,s.name,'#cfddf1',13)
 }
 }
 if(goal){
 let [x,y]=position(goal)
 g.save();g.setLineDash([4,11]);g.lineDashOffset=-t*44;g.beginPath();g.moveTo(W/2,H/2);g.lineTo(x,y);g.strokeStyle='#9ef4ffbd';g.stroke();g.restore();ring(x,y,10,'#c6faff')
 }
 g.restore()
 const speed=dist(ship.vx,ship.vy)
 g.save();g.translate(W/2,H/2);const scale=clamp(W/780,.72,1.23)
 g.scale(scale,scale);vessel(g,0,0,ship.angle,speed,t);g.restore()
 if(warp){
 const f=Math.sin(Math.PI*warp.t/1.35)
 g.save();g.translate(W/2,H/2);g.globalAlpha=Math.max(0,f)
 for(let j=0;j<175;j++){
 const a=j*2.4,r=42+((j*137+warp.t*890)%Math.max(W,H)),s=r+170*f*f
 g.beginPath();g.moveTo(r*Math.cos(a),r*Math.sin(a));g.lineTo(s*Math.cos(a),s*Math.sin(a));g.strokeStyle=j%3?'#8acfff8c':'white';g.stroke()
 }
 g.globalAlpha=Math.max(0,f**16);g.fillStyle='#d4eaff';g.fillRect(-W/2,-H/2,W,H);g.restore()
 }
}
function write(q,value){let a=$(q);if(a.textContent!==value)a.textContent=value}
function tick(dt){
 if(paused())return
 now+=dt
 if(now>until)write('#notice','')
 if(warp){
 warp.t+=dt
 if(warp.t>.675&&!warp.switched)switchArea()
 if(warp.t>=1.35)warp=null
 }else move(dt)
 zoom+=(desired-zoom)*(reduced?1:1-Math.exp(-dt*7))
 nearest=nearestToShip(systems);target=local?nearestToShip(local.works):null
 const v=Math.round(dist(ship.vx,ship.vy))
 write('#speed',v+' km/s　 '+zoom.toFixed(1)+'×')
 $('i').style.width=Math.min(100,v/6.2)+'%'
 const d=dist(ship.x,ship.y)
 if(local){
 instrument()
 const j=d<420?0:d<770?1:2,set=scanned.get(local.id)
 write('#hud strong',['内环','中环','外环'][j]+'　·　'+(set?.has(j)?'已扫描':'未扫描')+'　'+(set?.size||0)+'/3')
 write('#hud span',['I    内环','II   中环','III  外环'].map((s,i)=>(set?.has(i)?'◆ ':'◇ ')+s).join('\n'))
 }
 write('#mode',local?['内环','中环','外环'][d<420?0:d<770?1:2]+'　/　'+(scanned.get(local.id)?.size||0)+' OF 3':'DEEP SPACE　 /　'+visited.size+' OF '+systems.length)
 write('#guide',local?(target?'轻触行星或按 E 前往作品':'自由巡航　·　扫描内环、中环与外环'):W<760?'摇杆驾驶　·　轻触星系跃迁':'WASD 驾驶　·　点击星系跃迁　·　滚轮调焦')
 write('#action',goal?'取消航行':local?target?'前往作品':'选择星系':'跃迁 · '+nearest.alias)
 paint(reduced?0:now)
}
let previous=0
function loop(t){
 requestAnimationFrame(loop)
 if(document.hidden||t-previous<(reduced&&!goal&&!warp&&!keys.size&&!joy[0]&&!joy[1]&&dist(ship.vx,ship.vy)<1?65:15))return
 tick(Math.min(.05,(t-previous)/1000));previous=t
}
onresize=resize;resize();updateMotion();tick(0);requestAnimationFrame(loop)