'use strict'
const $=q=>document.querySelector(q),c=$('canvas'),g=c.getContext('2d'),dlg=$('dialog'),pi=Math.PI,D=pi/180
let previous=[],level=0,L,s,angle=64,v=140,phase,drag=null,paused=false,guess=true,path=[],last=0,carry=0
const date=new Date(),day=Math.floor(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000)
let daily=false
$('#today').onclick=()=>{daily=true;select((day*5+3)%routes.length)}
let fuel=3,ghost=true,best={},score=0,storeOK=true,failed=0
const key='gravity-mail-v8'
try{
 const raw=JSON.parse(localStorage.getItem(key)||'{}')
 for(const [k,b] of Object.entries(raw)){
 if((+k<routes.length||(+k>=10&&+k<18)||+k===day+100000||+k===day+200000)&&/^\d+$/.test(k)&&Number.isFinite(b?.score)&&Array.isArray(b.path)&&b.path.length<=800&&b.path.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)))best[k]=b
 }
}catch{storeOK=false}
function save(){try{localStorage.setItem(key,JSON.stringify(best))}catch{storeOK=false}}
function bestId(){return daily?(hunting?200000:100000)+day:(hunting?10:0)+level}
const tips=['从左上方绕行，用 140 初速试 62° 至 65°','向右平射，让行星把你向上拉','这次从右往左，试着贴下缘飞','沿两星之间的斜缝穿过去','向右轻推，越线后靠引力回转','穿过上方与右侧之间的空隙','朝右平射，让卫星从你前方越过','几乎竖直发射，在左侧与蓝月交会']
const baseHints=[[64,140],[2,155],[174,120],[36,210],[0,110],[48,190],[-2,125],[86,115]]
function select(i){reference='';previous=[];phase='aim';level=i;angle=[64,10,157,39,8,50,4,77][i];v=[140,160,150,180,120,170,145,125][i];failed=0;dlg.close();reset()}
function choose(){
 show('<h2>选择航线 · '+(hunting?'星尘':'普通')+'</h2><p>任意出发 · 金色接收圈自动停靠</p>'+routes.map((l,i)=>'<button data-id="'+i+'"><b>'+(hunting&&best[i+10]?.complete?'✦ ':'')+(best[i+(hunting?10:0)]?.score||'—')+'</b>0'+(i+1)+'　'+l.name+'　'+(l.boost?'移动助推':l.turn?'折返':l.b.length+' 星')+'</button>').join('')+'<p>只在本机保留最佳分数和路线。'+(storeOK?'':'存储受限，本次仅在内存保存。')+'</p><button id="clear">清除本机纪录</button>')
 document.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>{daily=false;select(+b.dataset.id)})
 $('#clear').onclick=()=>{if($('#clear').textContent==='确认清除全部纪录'){best={};try{localStorage.removeItem(key)}catch{storeOK=false}hud();choose()}else $('#clear').textContent='确认清除全部纪录'}
}
$('#choose').onclick=choose
$('#ghost').onclick=()=>{$('#ghost').textContent='航迹 '+((ghost=!ghost)?'开':'关')}
$('#hint').onclick=()=>{
 show('<h2>领航提示</h2><p>'+(hunting?'先找紫色星尘，再进金圈。':tips[level])+'</p><p>'+gate()+'</p><details><summary>下一条提示</summary><p>先用初速 '+(hunting?Dust.targets[level][3]:baseHints[level][1])+'，打开轨道计算，只调角度，看看最近站距怎样变化。</p><button id="solve">查看参考解 · 不计纪录</button></details>')
 $('#solve').onclick=solution
}
function burn(x,y){
 if(reference==='演示'||!fuel||paused||phase!=='fly')return
 let d=Math.hypot(x,y)
 if(d<1)return
 const E=Orbit.field(L,s).E
 s.vx+=18*x/d;s.vy+=18*y/d
 s.burn+=Orbit.field(L,s).E-E
 boostAt=performance.now()/1000;effect('burn');fuel--;hud()
 $('#message').textContent=fuel?'已修正 · 还可推进 '+fuel+' 次':'燃料用完，交给引力吧'
}
function reset(){
 if(math){tool='flytool';sensor=null;lastReading=''}
 if(reference&&oldAim){[angle,v]=oldAim}
 reference='';live=null
 hush();picked=false;pickedAt=-10
 $('#dust').disabled=false;$('#dust').textContent=hunting?'✦ 星尘 开':'✧ 星尘 关'
 $('#dust').setAttribute('aria-pressed',hunting)
 if(['out','impact','late'].includes(phase))previous=path.slice()
 $('#adjust').hidden=false;$('#pause').hidden=true
 $('#launch').disabled=false;burstAt=boostAt=-100;fuel=3;score=0;$('#card').hidden=true;$('#tag').textContent=(daily?'每日 '+(date.getMonth()+1)+'·'+date.getDate():'ORBITAL MAIL')+'　/　0'+(level+1)
 L=routes[level];phase='aim';paused=false;drag=null;carry=0;path=[]
 s=Orbit.launch(L,angle,v)
 $('#name').textContent=L.name+(hunting?' · 星尘':'');$('#task').textContent=L.task+(L.boost?' · 近掠并达到借力值':'')
 $('#message').textContent=previous.length?'橙线是上次尝试。微调后点发射。':'从飞船往想飞的方向拖，越远越快。松开发射。'
 if(hunting&&!previous.length)$('#message').textContent='收集紫色星尘，抵港再加 250 分。'
 $('#pause').textContent='暂停';$('#launch').textContent='发射 ↗';hud();sync();if(math)useTool('flytool')
}
function hud(){
 $('#fuel').textContent='推进 '+('◆ '.repeat(fuel)+'◇ '.repeat(3-fuel))
 $('#best').textContent=(hunting?(best[bestId()]?.complete?'✦ 已集齐 ':'✧ '):'')+'最佳 '+(best[bestId()]?.score||'—')
 $('#angle').textContent='角度 '+Math.round(angle)+'°'
 $('#speed').textContent=(phase==='aim'?'初速 ':'速度 ')+Math.round(phase==='aim'?v:Math.hypot(s.vx,s.vy))
 $('#clock').textContent='t '+s.t.toFixed(2)+' T'
}
function launch(){
 if(phase!=='aim'||paused||$('#launch').disabled)return
 if(math)useTool('flytool')
 s=Orbit.launch(L,angle,v);$('#adjust').hidden=true;$('#pause').hidden=false;drag=null
 $('#dust').disabled=true;effect('launch');phase='fly';path=[[s.x,s.y]];carry=0;$('#message').textContent='按住慢瞄 · 松手向指尖推进，圈内取消。';$('#launch').textContent='飞行中';live=Track.create(L,s);Track.observe(live,s);sync()
 if(reference)$('#message').textContent=reference+'飞行 · 不计纪录'
 c.scrollIntoView({block:'nearest'})
}
function finish(){
 trim=null;$('#dust').disabled=false
 $('#launch').disabled=false;phase=s.end;drag=null;$('#pause').hidden=true;burstAt=performance.now()/1000;effect(phase);$('#card').hidden=phase!=='win'
 $('#message').textContent=({win:'✓ 信标送达',impact:'撞上行星 · 试着绕远一点',out:'飞出航区 · 调整角度再试',late:'错过窗口 · 试着加快速度'})[phase]
 if(reference){
  $('#card').hidden=true;$('#message').textContent=reference+(phase==='win'?'成功抵达':'结束')+' · 不计纪录，点重试自己飞'
  sync();return
 }
 if(phase==='win'){
 fails.delete(bestId())
 const accuracy=Math.max(0,1-s.offset/L.g[2])
 score=Math.round(400*accuracy+100*fuel+300*Math.max(0,1-s.t/12))
 if(picked)score+=250
 previous=[];const record=score>(best[bestId()]?.score??-1)
 if(record||picked){
 const prior=best[bestId()]
 best[bestId()]={score:record?score:prior.score,path:record?path.map(p=>p.map(Math.round)):prior.path,complete:picked||!!prior?.complete};save()
 }
 $('#message').textContent=(picked?'✦ 星尘 +250':record?'✦ 新纪录':'✓ 已送达')+' · '+score+' 分 · 对准 '+Math.round(100*accuracy)+'%'
 }else{
 fails.set(bestId(),failed+1)
 if(L.boost&&s.miss<L.g[2])$('#message').textContent='尚未完成借力，星港未解锁'
 if(s.miss>L.g[2]&&phase!=='impact')$('#message').textContent+=' · 最近差 '+Math.ceil(s.miss-L.g[2])
 if(L.turn&&!s.turn)$('#message').textContent='需要先越过右边的折返线'
 }
 if(phase!=='win'){
  $('#message').textContent=({impact:'撞星 · 净空 '+num(live.gap)+' ≤ 0',late:'超时',out:'越界'})[phase]+' · 站距最小 '+num(live.miss)+' / '+L.g[2]+(L.turn&&!s.turn?' · 未越线':L.boost&&live.miss<=L.g[2]?' · 未解锁':'')
 }
 sync()
}
function dot(x,y,r,f){g.fillStyle=f;g.beginPath();g.arc(x,y,r,0,pi*2);g.fill()}
function line(p,col,w=2){if(!p.length)return;g.strokeStyle=col;g.lineWidth=w;g.beginPath();for(const a of p)g.lineTo(...a);g.stroke()}
let backdrop,skyLevel=-1,burstAt=-100,boostAt=-100,showData=false,quiet=matchMedia('(prefers-reduced-motion: reduce)').matches
function draw(now){
 const t=now*.001,field=Orbit.field(L,s),gain=field.E-s.E0-s.burn
 if(skyLevel!==level){backdrop=Paint.sky(level%3);skyLevel=level}
 g.setTransform(c.width/640,0,0,c.height/640,0,0)
 g.drawImage(backdrop,0,0,640,640)
 if(math){update7();grid7();if(tool!=='flytool'){inspect7();return}}
 if(fieldOn)arrows()
 if(phase==='aim'&&previous.length&&!reference){g.setLineDash([2,7]);line(previous,'#ff9668bd',2.1);g.setLineDash([])}
 if(!reference&&ghost&&best[bestId()]){g.setLineDash([5,8]);line(best[bestId()].path,'#dec8ff88',2);g.setLineDash([])}
 if(L.turn){
  g.setLineDash([6,7]);line([[L.turn,0],[L.turn,640]],s.turn?'#73f3d9':'#f9bf67',2);g.setLineDash([])
  label(g,L.turn+57,49,s.turn?'✓ 已越线':'折返线 →','#ffdc96')
 }
 L.b.forEach((b,i)=>Paint.planet(g,b,s.t,b[4]?7:(level+i*3)%8))
 const [X,Y,r]=L.g,unlocked=(!L.turn||s.turn)&&(!L.boost||s.near<105&&gain>L.boost)
 Paint.dock(g,X,Y,r,quiet?0:t,unlocked)
 label(g,X,Y-r-19,unlocked?'接收站':'待解锁','#ffe3a5')
 if(L.boost)label(g,320,585,'近掠 '+(s.near<105?'✓':'○')+'    借力 '+Math.round(phase==="aim"?0:gain)+' / '+L.boost,'#92edeb')
 if(path.length){g.save();g.shadowColor='#4affe2';g.shadowBlur=13;line(path,'#54ffe569',6);line(path,'#c7fff6',2.6);g.restore()}
 if(phase==='aim'){
  if(math||lesson()||reference){route(g,plan())}else if(guess){
   let a=Orbit.launch(L,angle,v)
   for(let j=0;j<250&&!a.end;j++){Orbit.step(L,a);if(j%18===0)dot(a.x,a.y,2.8,'#a2ffed')}
  }
  const x=s.x+v/1.15*Math.cos(angle*D),y=s.y-v/1.15*Math.sin(angle*D)
  g.save();g.translate(x,y);g.rotate(-angle*D)
  line([[-10,-8],[0,0],[-10,8]],'#aaffee',3);g.restore()
  Paint.ring(g,s.x,s.y,31+(quiet?0:Math.sin(3*t)*3),'#95ffe8aa',1.5)
  if(drag){
   Paint.ring(g,x,y,11,'#ffd59d',2)
   line([[s.x,s.y],[x,y]],'#83efed66',2)
  }
  if(!drag)label(g,s.x,s.y+59,lesson()?'已瞄准':math||hold?'拖动瞄准':'拖动发射','#98fbe8')
 }
 if(math)tags7(s.t)
 overlay(field,t)
 Paint.ship(g,s.x,s.y,phase==='aim'?-angle*D:Math.atan2(s.vy,s.vx),phase==='fly'?(t-boostAt<.3?2:.45):0)
 const age=Math.max(0,t-burstAt)
 if(age<1.1&&!quiet){
  g.save();g.globalAlpha=Math.max(0,1-age/1.1)
  const col=phase==='win'?'#ffe798':'#ff9561'
  Paint.ring(g,s.x,s.y,age*83,col,2.2)
  for(let i=1;i<=32;i++)dot(s.x+Math.cos(9*i)*age*(30+i*3),s.y+Math.sin(9*i)*age*(30+i*3),2.3,col)
  g.restore()
 }
 if(showData||math){
  const a=Orbit.field(L,phase==='aim'?Orbit.launch(L,angle,v):s)
  label(g,320,33,'|g| '+Math.hypot(a.ax,a.ay).toFixed(1)+'     ε '+a.E.toFixed(1)+'     Δεg '+Math.round(phase==="aim"?0:gain),'#ceebff')

 }
 if(paused)label(g,320,300,'航行暂停','#fff')
}
function label(p,x,y,text,col){
 p.save();p.font='600 20px system-ui';p.textAlign='center';p.textBaseline='middle'
 p.lineWidth=5;p.strokeStyle='#061327';p.strokeText(text,x,y);p.fillStyle=col;p.fillText(text,x,y);p.restore()
}
let rendered=0
function frame(now){
 const elapsed=Math.min(.08,(now-last)/1000);last=now
 if(!paused&&!dlg.open&&phase==='fly'){
  carry+=elapsed*(trim?.25:1)
  while(carry>=Orbit.dt&&!s.end){const x=s.x,y=s.y,t=s.t;Orbit.step(L,s);Track.observe(live,s,x,y,t);pick(x,y);carry-=Orbit.dt;if(Math.round(s.t/Orbit.dt)%4===0||s.end)path.push([s.x,s.y])}
  if(s.end)finish()
  hud()
 }
 if(now-rendered>=((phase==='fly'&&!paused||drag||now/1000-burstAt<1.2)?0:33)){
  wash();draw(now);
  if(math&&tool==='flytool'&&phase!=='aim'&&live.point)Paint.ring(g,...live.point,9,'#ffcd80',3);if(math&&(!stamp||(phase==='fly'||drag)&&now-stamp>90)){refresh();stamp=now}
  rendered=now
 }
 requestAnimationFrame(frame)
}
function point(e){let r=c.getBoundingClientRect();return [640*(e.clientX-r.x)/r.width,640*(e.clientY-r.y)/r.height]}
function aim(e){
 if(!drag||drag.id!==e.pointerId)return
 const [x,y]=point(e),dx=x-drag.x,dy=y-drag.y
 drag.size=Math.hypot(dx,dy)
 if(drag.size<12){angle=drag.angle;v=drag.v;hud();return}
 angle=Math.atan2(-dy,dx)/D;v=Math.min(230,Math.max(45,drag.size*1.15));hud()
 if(lesson()===false&&!$('#lesson').hidden){training=false;$('#lesson').hidden=true}
 if(math){$('#deg').value=angle.toFixed(3);$('#vel').value=v.toFixed(3)}
}
c.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return
 if(math&&tool!=='flytool'){
  if(tool==='probe'){
   const box=c.getBoundingClientRect()
   sensor={x:Math.max(0,Math.min(640,640*(e.clientX-box.left-1)/(box.width-2))),y:Math.max(0,Math.min(640,640*(e.clientY-box.top-1)/(box.height-2)))}
   update7()
  }
  return
 }
 if(paused)return
 const [x,y]=point(e)
 if(phase==='fly'){if(reference!=='演示'&&fuel&&!trim){trim={x,y,id:e.pointerId};c.setPointerCapture(e.pointerId)}return}
 if(phase==='aim'){drag={id:e.pointerId,x,y,size:0,angle,v};c.setPointerCapture(e.pointerId)}
}
c.onpointermove=e=>trim?guide(e):aim(e)
c.onpointerup=e=>{if(trim){releaseTrim(e);return}if(drag&&drag.id===e.pointerId){aim(e);let fire=drag.size>=12;drag=null;if(fire){edit();if(!math&&!hold)launch()}else sync()}}
function cancelAim(){trim=null;if(drag){angle=drag.angle;v=drag.v;drag=null;hud();sync()}}
c.onpointercancel=c.onlostpointercapture=cancelAim
document.querySelectorAll('[data-n]').forEach(btn=>btn.onclick=()=>{
 const n=+btn.dataset.n
 if(Math.abs(n)===1)angle+=n
 else v=Math.max(45,Math.min(230,v+n))
 edit()
})
$('#retry').onclick=()=>{reset();c.scrollIntoView({block:'nearest'})}
$('#launch').onclick=()=>phase==='aim'?launch():phase==='win'&&!daily?select((level+1)%routes.length):(reset(),launch())
$('#guess').onclick=()=>{$('#guess').textContent='预测 '+((guess=!guess)?'开':'关')}
$('#pause').onclick=()=>{if(phase==='fly'){hush();$('#pause').textContent=(paused=!paused)?'继续':'暂停'}}
function show(html){hush();cancelAim();$('#content').innerHTML=html;dlg.showModal();dlg.scrollTop=0}
$('#close').onclick=()=>dlg.close()
$('#help').onclick=()=>show('<h2>星港速递</h2><p>从飞船拖向你想飞的方向，越远越快，松手发射。切换「松手仅瞄准」或打开轨道计算可先调后发。也可从画面空白处起拖，或用微调按钮后点发射。拖回起点附近取消。虚线预测起飞后一小段。让飞船进入金色接收圈，空间站自动捕获。</p><p>左右键调角度，上下键调速度，空格发射，R 重试。飞行时按住进入四分之一速，黄箭头是推力方向，浅黄点是修正后的短预报。松手推进，移回飞船小圈取消。也可直接轻点或按方向键，每次增加 18 单位速度矢量，共三次。</p><p>橙箭头表示总引力加速度，越长越强。展开仪表打开物理模式，蓝箭头为速度。星尘开关在起飞前切换，经过紫圈再送达加 250 分，单次有效，未收集仍可送达。两种模式独立排名。</p><p>停靠对准度最高 400 分，每格余量 100 分，12 个模拟时间内越快越好，时间最高 300 分。紫色虚线是自己的最佳航迹，橙线是上次失败的路线。每日按本地日期轮换八条已验证航线。</p><details><summary>引力与借力值</summary><p>平面、无量纲、质点飞船。橙线指向加速度，ε = |v|²/2 − Σ μ/r。固定引力场中，无推力时 ε 不变。天体接近时变快，远离时减速。</p><p>最后两关用中心体静止系和预设圆轨道卫星，忽略反作用。Δεg 是当前机械比能变化扣除推力做功。距卫星中心小于 105 且 Δεg 达标才能捕获。它是有限航段的能量账，不是无穷远速度测量。参考 NASA Cassini / Gravity Assists。</p></details>')
document.onkeydown=e=>{
 if(dlg.open||e.target.matches('input'))return
 if(e.key==='Escape'){cancelAim();if(math)useTool('flytool')}
 if(math&&tool!=='flytool')return
 if(phase==='fly'&&e.key.startsWith('Arrow')){
  e.preventDefault();if(!e.repeat)burn(({ArrowLeft:-1,ArrowRight:1}[e.key]||0),({ArrowUp:-1,ArrowDown:1}[e.key]||0))
 }
 if(e.key.toLowerCase()==='r')reset()
 if(e.code==='Space'&&!e.target.matches('button')){e.preventDefault();if(phase==='fly')$('#pause').click();else $('#launch').click()}
 if(phase==='aim'&&e.key.startsWith('Arrow')){
  e.preventDefault();angle+=({ArrowLeft:1,ArrowRight:-1}[e.key]||0);v=Math.max(45,Math.min(230,v+({ArrowUp:2,ArrowDown:-2}[e.key]||0)));edit()
 }
}
document.onvisibilitychange=()=>{if(document.hidden){hush();cancelAim();if(phase==='fly'&&!paused)$('#pause').click()}}
function card(){
 if(phase!=='win')return
 const sheet=document.createElement('canvas');sheet.width=1600;sheet.height=2000
 const p=sheet.getContext('2d')
 p.fillStyle='#071225';p.fillRect(0,0,1600,2000)
 p.fillStyle='#8af7dc';p.font='bold 42px monospace';p.fillText('ORBITAL MAIL   /   0'+(level+1)+(picked?'    +    STARDUST  +250':hunting?'    +   DUST RUN':'     +    DELIVERED'),110,126)
 p.save();p.translate(100,198);p.scale(1400/640,1400/640)
 p.drawImage(backdrop,0,0,640,640)
 L.b.forEach((b,i)=>Paint.planet(p,b,s.t,b[4]?7:(level+3*i)%8))
 Paint.dock(p,...L.g,0,true)
 p.shadowBlur=18;p.shadowColor='#85fff7';p.strokeStyle='#adfff3';p.lineWidth=2.3;p.beginPath()
 for(const pt of path)p.lineTo(...pt);p.stroke()
 p.shadowBlur=0;Paint.ship(p,...L.s,-angle*D,.5);Paint.ring(p,s.x,s.y,9,'#ffe0a3',4)
 if(hunting)star(p,...Dust.targets[level].slice(0,2),0);p.restore()
 p.font='bold 79px system-ui';p.fillStyle='white';p.fillText('引力弹弓   /   '+L.name,100,1740)
 p.font='bold 43px monospace';p.fillStyle='#ffc575';p.fillText(score+' PTS     T '+s.t.toFixed(3)+'     FUEL '+fuel+' / 3',110,1845)
 p.font='35px monospace';p.fillStyle='#abc9d9';p.fillText('TRAJECTORY   '+angle.toFixed(1)+'°   ×   '+v.toFixed(1)+'     //   星港速递',110,1933)
 sheet.toBlob(blob=>{
  if(!blob)return
  const url=URL.createObjectURL(blob)
  show('<h2>送达纪念卡</h2><img id="print" alt="已完成的真实航迹"><a id="download" download="orbital-mail.png">保存 PNG · 1600 × 2000</a><p>手机也可以长按图片保存。</p>')
  $('#print').src=$('#download').href=url
  dlg.addEventListener('close',()=>URL.revokeObjectURL(url),{once:true})
 })
}
$('#card').onclick=card
$('#data').onclick=()=>{$('#data').textContent='物理 '+((showData=!showData)?'开':'关')}
'use strict'
let hunting=false,picked=false,pickedAt=-10,fieldOn=true,trim=null,sound=false,ac,engine
function effect(type){if(sound&&engine&&!document.hidden)engine.effect(type)}
function hush(){engine?.quiet();trim=null}
$('#audio').onclick=()=>{
 try{
  if(!ac){ac=new AudioContext();engine=createDrive(ac)}
  sound=!sound
  if(sound){ac.resume();effect('burn')}else hush()
  $('#audio').textContent='声音 '+(sound?'开':'关')
  $('#audio').setAttribute('aria-pressed',sound)
 }catch{sound=false;$('#audio').textContent='无音频'}
}
$('#gravity').onclick=()=>{
 fieldOn=!fieldOn
 $('#gravity').textContent='引力 '+(fieldOn?'开':'关')
 $('#gravity').setAttribute('aria-pressed',fieldOn)
}
function challenge(){
 hunting=!hunting;previous=[];phase='aim';reset()
 $('#message').textContent=hunting?'收集紫色星尘，送达再加 250 分。':'普通速递 · 飞入金色接收圈。'
}
$('#dust').onclick=challenge
function pick(x,y){
 if(!hunting||picked||!Dust.crosses(level,x,y,s.x,s.y))return
 picked=true;live.dust=s.t;pickedAt=performance.now()*.001;effect('dust')
 $('#message').textContent=reference?'参考飞行 · 已捕获星尘，不计纪录':'✦ 捕获星尘 · 抵港兑现 250 分'
}
function star(p,x,y,t,done){
 p.save();p.translate(x,y)
 Paint.fog(p,0,0,36,'#c679ff',.65)
 Paint.ring(p,0,0,18,'#ecc7ff',1.4)
 p.rotate(quiet?0:t*.5)
 p.beginPath()
 for(let i=0;i<8;i++){const r=i%2?4:14;p.lineTo(r*Math.cos(i*pi/4),r*Math.sin(i*pi/4))}
 p.closePath();p.fillStyle='#ffeaff';p.fill()
 p.restore()
}
function vector(x,y,u,w,len,color,width=2){
 let a=Math.hypot(u,w)
 if(!a||len<1)return
 const dx=u/a,dy=w/a,X=x+dx*len,Y=y+dy*len,h=Math.min(9,len*.34)
 line([[x,y],[X,Y]],color,width)
 line([[X-dx*h-dy*h*.6,Y-dy*h+dx*h*.6],[X,Y],[X-dx*h+dy*h*.6,Y-dy*h-dx*h*.6]],color,width)
}
function arrows(time=s.t){
 const bodies=L.b.map(b=>Orbit.pos(b,time))
 for(let x=40;x<=600;x+=56)for(let y=48;y<=595;y+=56){
  if(bodies.some(([X,Y],j)=>Math.hypot(X-x,Y-y)<L.b[j][2]+24)||Math.hypot(s.x-x,s.y-y)<42||Math.hypot(L.g[0]-x,L.g[1]-y)<L.g[2]+18)continue
  const {ax,ay}=Orbit.field(L,{x,y,t:time}),z=Math.hypot(ax,ay),f=z/(55+z)
  vector(x,y,ax,ay,6+22*f,'rgba(255,188,111,'+(.21+.44*f)+')',1.7)
 }
}
function overlay(field,t){
 const z=Math.hypot(field.ax,field.ay)
 if(hunting){
  const [x,y]=Dust.targets[level]
  if(!picked)star(g,x,y,t)
  else if(t>=pickedAt&&t-pickedAt<.7&&!quiet){
   g.save();g.globalAlpha=1-(t-pickedAt)/.7;Paint.ring(g,x,y,18+70*(t-pickedAt),'#e5b1ff',3);g.restore()
  }
 }
 if(fieldOn||showData||math){
  vector(s.x,s.y,field.ax,field.ay,24+78*z/(80+z),'#ffae67',3.6)
  if(!showData&&!math)label(g,129,30,'|g|  '+z.toFixed(1),'#ffc087')
 }
 if(showData||math){
  const u=phase==='aim'?Orbit.launch(L,angle,v):s,vv=Math.hypot(u.vx,u.vy)
  vector(s.x,s.y,u.vx,u.vy,24+vv*.24,'#77deff',3)
 }
 if(trim){
  const x=trim.x-s.x,y=trim.y-s.y,d=Math.hypot(x,y)
  Paint.ring(g,s.x,s.y,26,'#f5edb7',2)
  if(d>26){
   vector(s.x,s.y,x,y,80,'#fffaa3',4)
   const f={...s,vx:s.vx+18*x/d,vy:s.vy+18*y/d}
   if(guess)for(let i=0;i<170&&!f.end;i++){Orbit.step(L,f);if(i%12===0)dot(f.x,f.y,2.7,'#fffaa3')}
  }
  label(g,320,82,d>26?'¼ 速 · 松手推进':'移出小圈瞄准 · 圈内取消','#fffaa3')
 }
}
function guide(e){
 if(!trim||e.pointerId!==trim.id)return
 const [x,y]=point(e);trim.x=x;trim.y=y
}
function releaseTrim(e){
 if(!trim||e.pointerId!==trim.id)return
 guide(e);const x=trim.x-s.x,y=trim.y-s.y;trim=null
 if(Math.hypot(x,y)>26)burn(x,y)
}
function wash(){
 if(!engine||!sound||document.hidden||dlg.open||paused)return
 if(phase==='aim'&&drag)engine.wash('charge',Math.min(1,drag.size/200))
 else if(phase==='fly'){
  const {ax,ay}=Orbit.field(L,s),z=Math.hypot(ax,ay)
  engine.wash('fly',z/(z+130))
 }else engine.stopBed()
}
window.addEventListener('blur',()=>{cancelAim();hush();if(phase==='fly'&&!paused)$('#pause').click()})
const fails=new Map()
let oldAim,math=false,hold=false,training=true,reference='',live,cache='',forecast,stamp=0
const num=x=>x.toFixed(2),pair=(x,y)=>'('+num(x)+', '+num(y)+')',speedOf=q=>Math.hypot(q.vx,q.vy)
function lesson(){return training&&!level&&!daily&&!hunting&&phase==='aim'&&!reference&&!math&&!failed&&angle===64&&v===140}
function gate(){
 return '固定站 '+pair(...L.g)+'，中心距 ≤ '+L.g[2]+' L 即可捕获，无速度限制。'+(L.turn?'须先到 x ≥ '+L.turn+'。':'')+(L.boost?'另须卫星最近中心距 < 105 且捕获时 Δεg > '+L.boost+'。':'')
}
function plan(){
 const k=[level,angle,v,hunting].join()
 if(k!==cache){forecast=Track.predict(L,level,angle,v,hunting);cache=k}
 return forecast
}
function route(p,r,mini=false){
 p.save();p.beginPath()
 for(const q of r.samples)p.lineTo(q.x,q.y)
 p.strokeStyle=r.q.end==='win'?'#80ffe3':'#ffae82';p.lineWidth=mini?5:3;p.setLineDash([10,6]);p.stroke();p.setLineDash([])
 let prev=[]
 for(const f of [.23,.48,.73]){
  const m=r.samples[Math.floor(f*r.samples.length)]
  if(prev.some(q=>Math.hypot(q.x-m.x,q.y-m.y)<65))continue
  prev.push(m);Paint.ring(p,m.x,m.y,6,'white',3)
  if(L.boost){const [x,y]=Orbit.pos(L.b[1],m.t);Paint.ring(p,x,y,L.b[1][2],'#b9ddff88',2)}
  label(p,Math.min(598,Math.max(42,m.x)),m.y<68?m.y+24:m.y-23,'t '+num(m.t),'#f2fff9')
 }
 Paint.ring(p,...r.point,9,'#ffcd80',3)
 p.restore()
}
function solution(){
 const [a,u]=hunting?Dust.targets[level].slice(2):baseHints[level],r=Track.predict(L,level,a,u,hunting)
 show('<h2>'+L.name+' · '+(hunting?'星尘':'送达')+'参考解</h2><div class="answer8"><span>角度'+val8(a+'°')+'</span><span>初速 L/T'+val8(fmt8(u))+'</span><span>推进次数'+val8('0')+'</span></div><canvas id="map" width="640" height="640"></canvas><button id="demo">▶ 播放完整演示 · '+r.q.t.toFixed(3)+' T</button><button id="setHint">加载这组参数</button><p>演示和载入的参考飞行不计纪录。自行改动初值或选「重试」后自由挑战。</p>'+results(r)+'<p>'+gate()+(L.boost?' 淡圈是三个标记时刻的卫星。最近中心距 '+num(r.q.near)+'，抵达借力 '+num(Orbit.field(L,r.q).E-r.q.E0)+'。':'')+'</p>')
 const p=$('#map').getContext('2d')
 p.drawImage(backdrop||Paint.sky(level%3),0,0,640,640)
 L.b.forEach((b,i)=>Paint.planet(p,b,0,b[4]?7:(level+i*3)%8))
 Paint.dock(p,...L.g,0,true);if(hunting)star(p,...Dust.targets[level].slice(0,2),0)
 route(p,r,true);Paint.ship(p,...L.s,-a*D,0)
 function load(play){
  dlg.close();training=false;if(!reference)oldAim=[angle,v];reference='';angle=a;v=u;reset();reference=play?'演示':'参考'
  $('#message').textContent='参考参数已加载 · 发射试飞，不计纪录';sync()
  if(play)launch()
  c.scrollIntoView({block:'nearest'})
 }
 $('#demo').onclick=()=>load(true);$('#setHint').onclick=()=>load(false)
}
function sync(){
 failed=fails.get(bestId())||0
 const flying=phase==='fly',ready=phase==='aim'
 $('#lesson').hidden=!lesson()
 $('#assist').hidden=!failed||flying
 $('#tries').textContent='本线连续失败 '+failed+' 次'+(failed<3?' · '+(3-failed)+' 次后显示答案':'')
 $('#answer').hidden=failed<3
 $('#stage').disabled=!ready||math
 $('#stage').textContent=hold||math?'松手仅瞄准':'松手发射'
 $('#stage').setAttribute('aria-pressed',hold||math)
 $('#params').hidden=!ready
 $('#note').textContent=ready?'松手只瞄准，确认后点发射。':'' 
 if(ready){$('#deg').value=angle;$('#vel').value=v}
 $('#launch').textContent=ready?(reference?'参考试飞':'发射 ↗'):flying?(reference||'飞行中'):phase==='win'?(daily?'再挑战':'下一站 →'):'原速重飞'
 $('#launch').disabled=flying
 stamp=0
}
function edit(){
 reference='';training=false
 angle=+(((angle+540)%360)-180).toFixed(3);v=+v.toFixed(3)
 hud();sync()
 $('#message').textContent=math||hold?'已瞄准 · 点发射起飞':'已调整 · 点发射或拖动试飞'
}
$('#skip').onclick=()=>{training=false;sync()}
$('#answer').onclick=solution
$('#stage').onclick=()=>{hold=!hold;sync();$('#message').textContent=hold?'拖动后再点发射，可先微调。':'拖动后松手直接发射。'}
$('#calc').onclick=()=>{
 math=!math;$('#panel').hidden=!math;$('#calc').textContent=math?'收起计算':'计算与测量'
 $('#calc').setAttribute('aria-expanded',math);sync()
 $('#tools').hidden=$('#instrument').hidden=!math
 useTool('flytool')
 if(math){refresh();$('#board').scrollIntoView({block:'start'})}else c.scrollIntoView({block:'nearest'})
}
for(const inp of [$('#deg'),$('#vel')]){
 inp.oninput=()=>{
  if(phase!=='aim')return
  if(![$('#deg'),$('#vel')].every(el=>el.value!==''&&el.validity.valid)){
   $('#note').textContent='请输入范围内的数值。下方保留上次有效预报。';$('#launch').disabled=true;return
  }
  angle=+$('#deg').value;v=+$('#vel').value
  reference='';training=false;$('#launch').disabled=false;$('#note').textContent='参数已更新 · 点发射验证';$('#message').textContent='当前为手动初值';$('#launch').textContent='发射 ↗';hud();stamp=0
 }
 inp.onkeydown=e=>{
  if(['ArrowDown','ArrowUp'].includes(e.key)){
   e.preventDefault();inp.value=Math.min(+inp.max,Math.max(+inp.min,+inp.value+(e.key==='ArrowUp'?1:-1)));inp.oninput()
  }
 }
}

// Presentation only. All calculations use the original state and samples.
const fmt8=(n,sign=false,d=2)=>{
 const f=Number(n.toFixed(d))
 return (f<0?'−':sign&&f>0?'+':'')+Math.abs(f).toFixed(d)
}
const unit8=u=>'<span class="u8">'+u+'</span>'
const val8=(v,u='')=>'<span class="num8">'+v+'</span>'+(u?' '+unit8(u):'')
const tick8=t=>val8(fmt8(t,false,3),'T')
const line8=(label,value)=>'<div class="line8"><span>'+label+'</span><div>'+value+'</div></div>'
const caption8=(title,meta)=>'<div class="cap8"><span>'+title+'</span>'+unit8(meta)+'</div>'
const axis8=()=>'<div class="vector8 axis8"><span>分量</span><span>X →</span><span>Y ↓</span></div>'
const vec8=(name,x,y,unit,sign=true)=>'<div class="vector8"><span>'+name+' '+unit8(unit)+'</span>'+val8(fmt8(x,sign))+val8(fmt8(y,sign))+'</div>'
const metric8=(label,n,unit,key)=>'<div class="meter8 '+key+'"><div>'+label+'</div>'+val8(fmt8(n),unit)+'</div>'
function display8(origin,m){
 const velocity=m.v!==undefined
 $('#origin').innerHTML='<span>'+origin+'</span><span>'+unit8('t')+' '+tick8(m.t)+'</span>'
 let stats=''
 if(!m.bad)stats='<div class="main8">'+metric8('引力加速度 |g|',m.mag,'L/T²','gold8')+(velocity?metric8('速率 |v|',m.v,'L/T','ice8'):metric8('站距',m.d,'L','mint8'))+'</div>'
 else stats='<div class="warning8">星体表面或内部 · 球外公式不适用</div>'
 stats+=axis8()+vec8('位置',m.x,m.y,'L',false)
 if(!m.bad)stats+=vec8('引力 g',m.gx,m.gy,'L/T²')+(velocity?vec8('速度 v',m.vx,m.vy,'L/T'):'')
 if(velocity||m.bad)stats+=line8('距接收站',val8(fmt8(m.d),'L'))
 if(velocity)stats+=caption8('单位质量能量','L²/T²')+'<div class="energy8">'+[['动能 K',m.K],['势能 Φ',m.phi],['比能 ε',m.E]].map(([k,n])=>'<div><span>'+k+'</span>'+val8(fmt8(n))+'</div>').join('')+'</div>'
 $('#sample').innerHTML=stats
 $('#breakdown').innerHTML=m.parts.map(b=>'<div class="star8">'+caption8('星 '+b.i,'μ '+b.mu+' L³/T²')+line8('半径 R',val8(fmt8(b.R),'L'))+line8('距星心',val8(fmt8(b.d),'L'))+axis8()+vec8('星心',b.X,b.Y,'L',false)+(b.inside?'<div class="warning8">表面或内部 · 不适用</div>':vec8('g'+b.i,b.ax,b.ay,'L/T²')+line8('加速度大小',val8(fmt8(b.mag),'L/T²'))+(b.d-b.R<5?'<div class="warning8">船体会碰撞</div>':''))+'</div>').join('')+
 (m.bad?'<div class="warning8">合引力不显示</div>':'<div class="sum8">'+caption8('Σ  分量相加','L/T²')+axis8()+vec8('Σgᵢ',m.gx,m.gy,'')+line8('合量 |g|',val8(fmt8(m.mag),'L/T²'))+'</div>')+
 '<p class="small8">gᵢ = μᵢ(rᵢ − r)/dᵢ³<br>分量分别相加后取模。显示值已舍入，末位可能有差异。</p>'
}
function results(r){
 const q=r.q
 return '<div class="result8">'+line8('最近站距',val8(fmt8(r.miss),'L'))+line8('捕获半径',val8(fmt8(L.g[2]),'L'))+line8('最近站距时刻',tick8(r.at))+'<div class="sep8"></div>'+line8('星 '+r.body+' 最小净空',val8(fmt8(r.gap),'L'))+line8('最近掠过时刻',tick8(r.peri))+line8((q.end?'末速':'当前速率')+' · 相对站',val8(fmt8(speedOf(q)),'L/T'))+(hunting?line8('星尘',r.dust===null?'未收集':tick8(r.dust)):'')+'</div>'
}
function curves8(r,pre){
 const arr=r.samples,end=r.q.t,last=arr.length-1
 const focus=tool==='scan'?arr[Math.min(last,+$('#time7').value)]:null
 const cursor=focus?focus.t:r.at
 const rows=[['a','引力加速度','L/T²','#ffc273'],['v','速率','L/T','#83d3ff'],['d','站距','L','#74e7cd']]
 const wrap=$('#plot')
 if(!wrap.childElementCount)wrap.innerHTML='<div class="cap8" id="plothead"></div>'+rows.map(([k,title,unit])=>'<div class="series8"><div class="line8"><span>'+title+' '+unit8(unit)+'</span><div>'+unit8('峰值')+' <span class="num8" id="peak'+k+'"></span></div></div><canvas aria-label="'+title+'随时间变化" width="800" height="124"></canvas></div>').join('')+'<div id="axis8"></div><div id="legend8"></div>'
 $('#plothead').innerHTML='<span>'+(pre?'预报曲线':'已飞曲线')+'</span>'+unit8('各纵轴从 0 起')
 const w=800,h=124,x=t=>10+780*t/(end||1)
 rows.forEach(([key,title,unit,tint],j)=>{
  const canvas=wrap.querySelectorAll('canvas')[j],p=canvas.getContext('2d')
  const peak=Math.max(...arr.map(m=>m[key])),y=v=>h-10-104*v/(peak||1)
  $('#peak'+key).textContent=fmt8(peak)
  p.clearRect(0,0,w,h)
  p.lineWidth=1.8;p.strokeStyle='#253f5b';p.beginPath()
  for(let a=0;a<=4;a++){p.moveTo(10+195*a,10);p.lineTo(10+195*a,114)}
  for(let Y of [10,62,114]){p.moveTo(10,Y);p.lineTo(790,Y)}
  p.stroke()
  p.beginPath();for(const m of arr)p.lineTo(x(m.t),y(m[key]))
  p.lineJoin='round';p.strokeStyle=tint;p.lineWidth=4;p.stroke()
  const fade=p.createLinearGradient(0,0,0,116);fade.addColorStop(0,tint+'38');fade.addColorStop(1,tint+'04')
  p.lineTo(x(arr[last].t),114);p.lineTo(10,114);p.closePath();p.fillStyle=fade;p.fill()
  const cx=x(cursor)
  p.strokeStyle='#ffe5a7';p.lineWidth=2.5;p.beginPath();p.moveTo(cx,2);p.lineTo(cx,122);p.stroke()
  if(focus){p.fillStyle='#08152a';p.beginPath();p.arc(cx,y(focus[key]),8,0,2*Math.PI);p.fill();p.stroke()}
 })
 $('#axis8').innerHTML='<span>0</span><span>t / T</span><span>'+end.toFixed(3)+'</span>'
 $('#legend8').innerHTML='<span>'+(focus?'● 选中样本':'│ 最近站距时刻')+'</span><div>'+tick8(cursor)+'</div>'
}
function refresh(){
 const pre=phase==='aim',r=pre?plan():live,q=r.q,u=pre?r.start:q
 const flag=$('#verdict'),result={win:'✓ 进站',late:'超时',impact:'撞星',out:r.miss<=L.g[2]?'未解锁 · 越界':'错站越界','':'飞行中'}[q.end]
 flag.className=q.end==='win'?'ok8':q.end?'risk8':''
 flag.innerHTML='<span>'+unit8(pre?'无修正预报':'实际航程')+'<b>'+result+'</b></span><span>'+unit8(q.end==='win'?'到站时刻':'模拟时间')+tick8(q.t)+'</span>'
 $('#numbers').innerHTML=results(r)
 curves8(r,pre)
 $('#bodies').innerHTML=gate()+caption8('初始条件','t = 0.000 T')+axis8()+vec8('位置',...L.s,'L',false)+vec8('速度',r.start.vx,r.start.vy,'L/T')+L.b.map((b,j)=>{
  const [x,y]=Orbit.pos(b,u.t),w=b[6]||0
  return caption8('星 '+(j+1),'t = '+u.t.toFixed(3)+' T')+line8('μ',val8(b[3],'L³/T²'))+line8('半径',val8(fmt8(b[2]),'L'))+axis8()+vec8('位置',x,y,'L',false)+vec8('速度',-(y-b[1])*w,(x-b[0])*w,'L/T')+(w?vec8('圆心',b[0],b[1],'L',false)+line8('轨道半径',val8(fmt8(b[4]),'L'))+line8('初相',val8(fmt8(b[5]),'rad'))+line8('角速度',val8(fmt8(w,true,6),'rad/T')):'')
 }).join('')
}
let tool='flytool',sensor=null,namesOn=false,reading=null,lastReading='',activePoint=null
const data7=()=>phase==='aim'?plan():live
function legend(){
 show(`<h2>读懂飞行图</h2>
 <h3>|g| · 水平方向也有引力吗？</h3>
 <p>橙箭头给出合引力加速度 g 的方向。|g| 是它的大小，单位 L/T²。通常取飞船所在点，点测时改取探针位置。若飞船质量为 m，受到的引力才是 F = m g。两颗星从相反方向拉，可能互相抵消。</p>
 <p class="eq7">dᵢ = |rᵢ − r|　μᵢ = GMᵢ<br>gᵢ = μᵢ(rᵢ − r) / dᵢ³<br>g = Σgᵢ　|g| = √(gₓ² + gᵧ²)<br>先把 x、y 分量分别相加，再取模。</p>
 <h3>t · 发射后走了多久？</h3>
 <p>t 从 0 开始，以模拟时间 T 计。它不等于现实秒数，慢瞄时更明显。航线上的 t 标记是无修正预报。滑块选择真实积分样本，每 1/30 T 一点，另含末点。拖动只读数，不倒带。飞行中可先暂停再测。</p>
 <h3>自己算第一关</h3><p>游戏长度用 L。左上 (0,0)，向右 +x，向下 +y。右方为 0°，逆时针到正上为 90°。每大格 100 L。</p>
 <p class="eq7">从 (92,502) 看向 (310,332)<br>差向量 (218, −170) L<br>d = √76424 ≈ 276.45 L<br>μ = 980000 L³/T²<br>|g| = μ/d² ≈ 12.82 L/T²<br>g ≈ (10.11, −7.89) L/T²</p>
 <p>如果短时间内 g 几乎不变，Δv ≈ g Δt。最初 0.1 T 的速度改变量粗估为 (+1.01, −0.79) L/T。飞船越靠近星体，越需要逐步重算。</p>
 <h3>颜色和轨迹</h3><p>蓝箭头是速度 v，橙箭头是引力加速度 a = g，箭长为便于阅读做了缩放。黄箭头是一次推进的方向，黄点是推进后短预报。浅绿虚线预报进站，橙色长虚线预报失败，青色实线是已飞路线。紫色虚线是最佳纪录，橙色细点线是上次失败。金色小圈标最近站距，浅蓝空圈标移动卫星的预报位置。</p>
 <h3>能量与捕获</h3><p>按单位飞船质量，K = |v|²/2，Φ = −Σ μᵢ/dᵢ，ε = K + Φ，单位 L²/T²。Δεg 是 ε 的变化扣除主动推进的增量。固定天体场中它理论为零，预设圆轨道的卫星能改变飞船比能。</p>
 <p>站距量到站心。净空从星心距扣除星体半径 R 和船半径 5，≤ 0 撞星。当前关卡采用游戏磁捕获。${gate()}</p>
 <p>二维试探粒子，无反作用。L 和 T 未标定现实尺度。开启轨道计算可查看逐星数据，点测星体内部不提供球外公式结果。</p>`)
}
$('#definitions').onclick=$('#guide7').onclick=legend
function useTool(id){
 cancelAim();tool=id;sensor=null;lastReading=''
 for(const k of ['probe','scan','flytool'])$('#'+k).setAttribute('aria-pressed',id===k)
 $('#scrub').hidden=id!=='scan';$('#back7').hidden=id==='flytool'
 $('#parts').open=id!=='flytool';stamp=0
 $('#tip7').textContent=id==='probe'?'点击星图测量 · 不会发射或推进':id==='scan'?'拖动时间轴取数 · 不影响实际飞行':'每格 100 L · x 向右，y 向下 · 逆时针为正'
 if(id==='scan')$('#time7').value=0
 if(math){update7();if(id==='scan'){$('#time7').value=Math.floor(+$('#time7').max/2);update7()}}
}
for(const id of ['flytool','probe','scan'])$('#'+id).onclick=()=>useTool(id)
$('#back7').onclick=()=>{useTool('flytool');c.scrollIntoView({block:'nearest'})}
$('#tags').onclick=()=>$('#tags').setAttribute('aria-pressed',namesOn=!namesOn)
$('#time7').oninput=()=>{update7();stamp=0}
function current7(){
 if(tool==='scan'){
  const a=data7().samples,slider=$('#time7')
  if(+slider.max!==a.length-1)slider.max=a.length-1
  return a[Math.min(+slider.value,a.length-1)]
 }
 if(tool==='probe'&&sensor)return {...sensor,t:s.t}
 return phase==='aim'?Orbit.launch(L,angle,v):s
}
function update7(){
 const q=current7(),p=tool==='probe'&&sensor
 const id=[tool,phase,level,q.t,q.x,q.y,q.vx,q.vy,paused].join()
 if(id===lastReading)return
 lastReading=id;activePoint=q
 const m=reading=measureAt(L,q),origin=tool==='scan'?(phase==='aim'?'预报取样':'已飞取样'):p?'空间探针':phase==='aim'?'发射起点':phase==='fly'?(paused?'暂停位置':'实时飞船'):'结束位置'
 const time='t = '+m.t.toFixed(3)+' T'
 $('#when').textContent=origin+' · '+time
 display8(origin,m)
 if(tool==='scan'&&phase!=='fly')stamp=0

}

function grid7(){
 g.save()
 for(let j=100;j<=600;j+=100){
  line([[0,j],[640,j]],'#a6dfff42',1.3);line([[j,0],[j,640]],'#a6dfff42',1.3)
  if(j<600){label(g,j,620,j,'#a4cbdc');label(g,24,j,j,'#a4cbdc')}
 }
 label(g,33,30,'0,0','#a4cbdc')
 line([[515,624],[515,616],[615,616],[615,624]],'#d5faff',3)
 label(g,566,598,'100 L','#b5ebff')
 g.restore()
}
function tags7(t){
 if(!namesOn)return
 L.b.forEach((b,j)=>{
  const [x,y]=Orbit.pos(b,t),X=Math.max(128,Math.min(512,x)),Y=y<150?y+b[2]+24:y-b[2]-54
  label(g,X,Y,'星 '+(j+1)+' · μ '+b[3]+' · R '+b[2],'#ffdfb3')
  label(g,X,Y+25,'('+x.toFixed(1)+', '+y.toFixed(1)+')','#c6ebff')
 })
}
function inspect7(){
 const m=reading,t=m.t,r=data7(),sel=tool==='scan'
 if(fieldOn)arrows(t)
 L.b.forEach((b,i)=>Paint.planet(g,b,t,b[4]?7:(level+i*3)%8))
 Paint.dock(g,...L.g,0,true)
 if(hunting&&(!r.dust||r.dust>t))star(g,...Dust.targets[level].slice(0,2),0)
 if(phase==='aim')g.setLineDash([10,6])
 line(r.samples.map(q=>[q.x,q.y]),phase==='aim'&&r.q.end!=='win'?'#ffae82':'#80ffe3',3)
 g.setLineDash([])
 if(!sel)Paint.ship(g,s.x,s.y,phase==='aim'?-angle*D:Math.atan2(s.vy,s.vx),0)
 if(!m.bad){
  vector(m.x,m.y,m.gx,m.gy,24+78*m.mag/(80+m.mag),'#ffae67',4)
  if(m.v!==undefined)vector(m.x,m.y,m.vx,m.vy,24+.24*m.v,'#77deff',3)
 }
 tags7(t)
 Paint.ring(g,m.x,m.y,14,'#fff2a5',3);dot(m.x,m.y,4,'#fff')
 label(g,332,29,(sel?(phase==='aim'?'预报':'已飞'):'点测')+'  t '+t.toFixed(3)+' T   '+(m.bad?'球内无读数':'|g| '+num(m.mag)),'#ffefc5')
}

reset();requestAnimationFrame(frame)
