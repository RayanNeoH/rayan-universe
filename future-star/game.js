'use strict'
const $=q=>document.querySelector(q),view=$('#skyline'),g=view.getContext('2d'),ship={x:0,y:0,vx:0,vy:0},keys=new Set()
const sections=[...document.querySelectorAll('main section')]
const short=()=>H<=500&&W>H
let W,H,D,mode='title',age=0,time=0,previous=0,seed,choice=[],route=0,target=null,drag=null,p,texture,charge=0,holding=false,easy=false,activePointer=null,reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
let cue='',cueEnd=0,printBusy=false
let stars=[],trails=[],dust=[],iTime=0
function resize(){
 W=innerWidth;H=innerHeight;D=min(2,devicePixelRatio,2000/max(W,H))
 view.width=W*D;view.height=H*D;g.setTransform(D,0,0,D,0,0)
 if(mode==='flight'){ship.x=clamp(ship.x,22,W-22);ship.y=clamp(ship.y,H*.2,H*.82)}
}
function motion(){
 document.body.classList.toggle('reduce',reduced)
 $('#motion').setAttribute('aria-pressed',String(reduced));$('#motion').textContent=reduced?'动态已减弱':'减弱动态'
}
$('#motion').onclick=()=>{reduced=!reduced;motion()}
let paused=false,alias='',drift=false,spent=0
const note=()=>({alias,moment:$('#moment').value,gain:$('#gain').value,wish:$('#wish').value})
const memories=()=>choice.map(i=>memory[i]).join(' · ')
function wipe(){
 for(const id of ['moment','gain','leave','wish','alias'])$('#'+id).value=''
 document.querySelectorAll('dialog[open]').forEach(d=>d.close())
 for(const id of ['past','reply','gainText','ink','starname','blessing','destination','ending','bearing','picked span','guide','feedback','cargo','number'])$('#'+id).textContent=''
 alias='';$('#consent').checked=false;$('#card img').removeAttribute('src')
}
function legend(el){
 el.replaceChildren()
 choice.forEach(i=>{
 const tag=document.createElement('span')
 tag.style.color=palette[i];tag.textContent=sigil[i]+' '+memory[i];el.append(tag)
 })
}
function letter(){
 $('#number').textContent='2027  /  来自过去的信'
 $('#starname').textContent=alias||p.name
 
 $('#past').textContent=note().moment||memories()
 $('#gainText').textContent=note().gain?'留下的收获 · '+note().gain:''
 $('#destination').textContent='2027　/　'+bearings[route]+(note().wish?'　·　写给自己':'　·　航向')
 $('#reply').textContent=note().wish||subtitle[route]
 $('#ending').textContent=endings[route]
 $('#ending').style.color=accents[route]
 legend($('#cargo'))
}
$('#rename').onclick=()=>{$('#alias').value=alias;$('#naming').showModal()}
$('#apply').onclick=()=>{alias=$('#alias').value.trim();letter();$('#naming').close()}
$('#alias').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)$('#apply').click()}
$('#seal').onclick=()=>stage('letting')
$('#letgo').onclick=()=>{
 if(drift){stage('flight');return}
 $('#leave').value='';$('#leave').hidden=true;drift=true;spent=0
 $('#soft').textContent='停一会儿也好。准备好，再出发。'
 $('#letting h2').textContent='这一刻，可以空出来了。'
 $('#letgo').textContent='去找明年的星光　→';$('#pass').hidden=true;$('#letting aside').hidden=true
}
$('#pass').onclick=()=>{$('#leave').value='';stage('flight')}
$('#clear').onclick=()=>$('#confirm').showModal()
$('#wipe').onclick=()=>{$('#confirm').close();reset()}
$('#pause').onclick=()=>{
 paused=!paused;level();release(true);keys.clear();drag=null
 $('#pause').textContent=paused?'继续':'暂停'
 $('main').inert=paused;view.inert=paused;$('#fast').disabled=paused
 document.body.classList.toggle('paused',paused)
}
$('#fast').onclick=()=>stage(mode==='cross'?'course':'finale')
function meditate(t){
 const letting=mode==='letting',r=min(W*.36,H*.235)
 const x=W*.5,y=H*(short()?.44:.424),k=letting&&drift?ease(spent/5):0
 const color=letting?'#b599fa':'#ffd0ac'
 g.save();g.translate(x,y);g.globalCompositeOperation='lighter'
 glow(g,0,0,r*1.58,color,.28*(1-k))
 const rand=random(321)
 for(let j=0;j<740;j++){
 const a=rand()*TAU+t*.045,rho=r*(.32+rand()*.37+.04*sin(3*a+t*.28))
 const d=rho+k*r*(.3+rand()*2)
 g.globalAlpha=(1-k)*(.15+rand()*.75);g.fillStyle=color
 g.fillRect(d*cos(a)+k*r*.4,d*sin(a)-k*r*rand(),1+rand(),1+rand())
 }
 g.globalAlpha=1-k
 for(let i=0;i<8;i++)ellipse(g,0,0,r*(.45+.039*i),r*.45,color+'72',.8,i*.39+t*.09)
 spark(g,0,0,r*.34,color);g.restore()
}
function stage(id){
 mode=id;age=0;keys.clear();target=drag=null
 sections.forEach(s=>s.hidden=s.id!==id)
 if(document.activeElement instanceof HTMLElement)document.activeElement.blur()
 if(id==='flight'){
 ship.x=W*(short()?.345:.5);ship.y=H*.775;ship.vx=ship.vy=0;trails=[]
 $('#picked span').textContent='';$('#undo').hidden=true;$('#proceed').hidden=true
 buttons.forEach(b=>b.hidden=false)
 $('#controls').textContent=matchMedia('(pointer:coarse)').matches?'拖动星舰驾驶　·　轻触碎片自动靠近':'拖动或方向键驾驶　·　数字 1–6 导航'
 
 }

 if(id==='course')setDirection(route)
 if(id==='ignite'){charge=0;holding=false;easy=false;refreshHold()}

 if(id==='finale'){letter();$('#feedback').textContent='';$('#finale').scrollTop=0}
 $('#fast').hidden=!['birth','cross'].includes(id)
 $('#clear').hidden=id==='title'
 if(id==='letting'){
 drift=false;spent=0;$('#leave').hidden=$('#pass').hidden=$('#letting aside').hidden=false
 $('#letting h2').textContent='有什么，可以暂时放一放？';$('#soft').textContent='不必说清楚。也可以只在心里想一想。';$('#letgo').textContent='让它散去'
 }
 if(id==='ignite')$('#ink').textContent=note().wish||subtitle[route]
 if(id==='birth')$('#blessing').textContent=note().wish||endings[route]
}
function reset(){
 stopScore();if(enabled)$('#sound').click();slider.value='63';slider.removeAttribute('aria-valuetext')
 if(paused)$("#pause").click();wipe()
 $('#card img').onload=null;$('#card img').style.visibility='hidden';$('#export').disabled=true
 document.querySelectorAll('.routes button').forEach((b,j)=>b.setAttribute('aria-pressed',String(j===0)))
 buttons.forEach(b=>b.hidden=false)
 $('#picked span').textContent='';$('#undo').hidden=true;$('#proceed').hidden=true;charge=0;holding=false;drift=false
 $('#wish').value='';$('#consent').checked=false;$('#card img').removeAttribute('src')
 $('#share textarea').value='';$('#copied').textContent=''
 seed=null;trails=[];ship.x=ship.y=ship.vx=ship.vy=0;choice=[];route=0;texture=null;p=null;cue='';cueEnd=0
 activePointer=null;reservedUntil=0;stage('title');draw()
}
$('#begin').onclick=()=>{
 seed=crypto.getRandomValues(new Uint32Array(1))[0]
 $('#call').textContent='离开这一年以前，'
 stage(reduced?'archive':'launch')

}
$('#skip').onclick=()=>stage('archive')
$('#finish').onclick=$('#again').onclick=reset
addEventListener('pageshow',e=>{if(e.persisted||mode==='title')reset()})
function shard(i,t){
 const mobile=W<620&&!short(),span=min(W*.77,1050),h=H
 let x,y
 if(mobile){
 x=W*(i%2?.756:.244);y=h*[.30,.495,.675][floor(i/2)]
 }else{
 x=W/2+span*([-.44,0,.44][i%3]);y=h*((i<3?.344:.566)+(i%3===1?.016:0))
 }
 return [x+min(14,W*.018)*sin(t*.46+i*4),y+min(12,H*.013)*cos(t*.65+i)]
}
const buttons=memory.map((label,i)=>{
 const b=document.createElement('button')
 b.innerHTML='<em>'+(i+1)+'</em> '+sigil[i]+label;b.style.setProperty('--col',palette[i])
 b.onclick=()=>navigate(i);$('#crystals').append(b);return b
})
let reservedUntil=0
function navigate(i){
 if(mode!=='flight'||choice.includes(i)||choice.length>=3)return
 target=i;drag=null;keys.clear();
}
function collect(i){
 const [x,y]=shard(i,iTime)
 choice.push(i);buttons[i].hidden=true
 cue=sigil[i]+' '+memory[i]+'，会成为一条'+['朱红','浅紫','青绿','冰蓝','琥珀','玫瑰色'][i]+'轨道。';cueEnd=time+(choice.length===3?3.8:2.2);target=null;drag=null;ship.vx=ship.vy=0
 reservedUntil=time+.5
 trails.push({x,y,c:palette[i],start:time})
 $('#undo').hidden=false
 $('#picked span').textContent=choice.map(k=>memory[k]).join('　✧　')
 $('#proceed').hidden=!choice.length
 
 
}
$('#undo').onclick=()=>{
 if(mode!=='flight'||!choice.length)return
 buttons[choice.pop()].hidden=false;trails.pop()
 keys.clear();drag=target=null;ship.vx=ship.vy=0
 reservedUntil=time+.6;cueEnd=0
 $('#picked span').textContent=choice.map(k=>memory[k]).join('　✧　')
 $('#proceed').hidden=!choice.length;$('#undo').hidden=!choice.length
 
}
function depart(){
 if(mode!=='flight'||!choice.length)return
 stage('cross')
}
$('#proceed').onclick=depart
function stepShip(dt){
 const axis=(a,b)=>Number(keys.has(a)||keys.has(b))
 let dx=axis('ArrowRight','KeyD')-axis('ArrowLeft','KeyA'),dy=axis('ArrowDown','KeyS')-axis('ArrowUp','KeyW')
 const manual=dx||dy
 if(manual){target=null;drag=null}
 if(choice.length===3){
 
 return
 }
 if(time<reservedUntil)return
 let v=min(360,max(188,H*.41)),point=target!==null?shard(target,iTime):drag
 if(point){
 dx=point[0]-ship.x;dy=point[1]-ship.y
 v=min(v,hypot(dx,dy)*3.8)
 }
 const d=max(1,hypot(dx,dy)),k=1-exp(-dt*(point?9:6))
 ship.vx+=(v*dx/d-ship.vx)*k;ship.vy+=(v*dy/d-ship.vy)*k
 ship.x=clamp(ship.x+dt*ship.vx,24,W-24);ship.y=clamp(ship.y+dt*ship.vy,H*.2,H*.81)
 if(point||manual)for(let j=0;j<6;j++){
 if(choice.includes(j)||(target!==null&&j!==target))continue
 const [x,y]=shard(j,iTime)
 if(hypot(ship.x-x,ship.y-y)<min(41,W*.088,H*.058)){collect(j);break}
 }
}
view.onpointerdown=e=>{
 if(paused||mode!=='flight'||!e.isPrimary)return
 view.setPointerCapture(e.pointerId);target=null;drag=[e.clientX,e.clientY]
}
view.onpointermove=e=>{if(drag&&view.hasPointerCapture(e.pointerId))drag=[e.clientX,e.clientY]}
view.onlostpointercapture=()=>drag=null
function setDirection(i){
 route=i;document.querySelectorAll('.routes button').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
 $('#bearing').textContent=subtitle[i]
 p=imprint(seed,choice,route)
}
document.querySelectorAll('.routes button').forEach((b,i)=>b.onclick=()=>{setDirection(i);})
$('#lock').onclick=()=>{if(mode==='course'){stage('ignite');}}
function refreshHold(){
 $('#hold').classList.toggle('charging',holding)
 $('#hold').textContent=holding?(charge>=1?(easy?'点击释放':'松开发射'):'聚合中…'):(easy?'点击聚星':'按住聚星')
 $('#holdHint').textContent=easy?'点击一次开始，星核变亮后再点一次':'按住按钮或空格，星核变亮后松开'
 $('#easy').textContent=easy?'改用长按':'改用两次点击'
 $('#prompt').textContent=holding&&charge>=1?'现在，放手吧。':'让你的记忆，成为引力。'
}
function press(){
 if(mode!=='ignite'||holding)return
 holding=true;refreshHold();
}
function release(cancel=false){
 if(mode!=='ignite'||!holding)return
 holding=false;activePointer=null;
 if(!cancel&&charge>=1){stage('birth');return}
 refreshHold()
 charge=0
 if(!cancel)$('#holdHint').textContent='还差一点光。再试一次，等到星核明亮。'
}
const hold=$('#hold')
hold.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0||easy||holding)return
 activePointer=e.pointerId;hold.setPointerCapture(activePointer);press()
}
hold.onpointerup=e=>{if(!easy&&e.pointerId===activePointer)release()}
hold.onpointercancel=hold.onlostpointercapture=e=>{if(e.pointerId===activePointer)release(true)}
hold.oncontextmenu=e=>e.preventDefault()
hold.onclick=e=>{if(mode==='ignite'&&easy){if(holding)release();else press()}}
$('#easy').onclick=()=>{release(true);charge=0;easy=!easy;refreshHold()}
onkeydown=e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||$('dialog[open]')||paused||e.target.tagName==='INPUT')return
 if(mode==='launch'&&e.code==='Escape')stage('archive')
 if(mode==='flight'){
 if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyA','KeyW','KeyD','KeyS'].includes(e.code)){keys.add(e.code);e.preventDefault()}
 if(+e.key>=1&&+e.key<=6&&!e.repeat)navigate(+e.key-1)
 if(e.code==='Escape'){target=null;drag=null}
 }
 if(mode==='ignite'&&!easy&&(e.code==='Space'||(e.code==='Enter'&&e.target===hold))&&(e.target.tagName!=='BUTTON'||e.target===hold)){
 e.preventDefault();if(!e.repeat)press()
 }
}
onkeyup=e=>{keys.delete(e.code);if(!easy&&activePointer===null&&['Space','Enter'].includes(e.code))release()}
onblur=()=>{keys.clear();drag=null;release(true)}
document.addEventListener('visibilitychange',()=>{if(document.hidden)onblur()})
addEventListener('pagehide',()=>{wipe();reset()})
function flightScene(t){
 const shortSide=min(W,H)
 const speed=hypot(ship.vx,ship.vy)
 for(let i=0;i<6;i++){
 if(choice.includes(i))continue
 const [x,y]=shard(i,t)
 const b=buttons[i]
 b.style.left=x+'px';b.style.top=(y+(short()?10:14))+'px'
 if(i===target){
 g.save();g.strokeStyle=palette[i]+'be';g.setLineDash([2,9]);g.lineDashOffset=-t*43
 g.beginPath();g.moveTo(ship.x,ship.y);g.quadraticCurveTo((ship.x+x)/2,(ship.y+y)/2+30,x,y);g.stroke();g.restore()
 }
 crystal(g,i,x,y,clamp(shortSide*.05,short()?18:24,42),t,i===target)
 }
 for(const trail of trails){
 const a=(time-trail.start)/1.38
 if(a>=1)continue
 g.save();g.globalAlpha=1-a
 ellipse(g,trail.x,trail.y,26+77*a,26+77*a,trail.c,1.7)
 glow(g,trail.x,trail.y,100,trail.c,.64)
 g.restore()
 }
 shipArt(g,ship.x,ship.y,clamp(shortSide/1350,.36,.65),ship.vx*.0015,t,speed/350)
 choice.forEach((i,k)=>{let a=k*TAU/3+t*1.36;spark(g,ship.x+cos(a)*31,ship.y+sin(a)*14+23,11,palette[i])})
 let guide=time<cueEnd?cue:choice.length===3?'三条轨道已经点亮，准备好再出发。':choice.length?'可以再选，也可以出发。':'轻触或靠近，带走一至三枚碎片'
 if($('#guide').textContent!==guide)$('#guide').textContent=guide
}
function origin(t){
 const landscape=short(),x=landscape?W*.734:W/2,y=landscape?H*.49:H*.684,r=min(W*.51,H*.52)
 g.save()
 g.globalCompositeOperation='lighter'
 const horizon=H*.81,rad=max(W*.94,H*1.65)
 let grd=g.createRadialGradient(x,horizon+rad,rad*.95,x,horizon+rad,rad*1.11)
 grd.addColorStop(0,'#0e162800');grd.addColorStop(.45,'#9eebff');grd.addColorStop(.461,'#50b6ee72');grd.addColorStop(.62,'#2c76dd4f');grd.addColorStop(1,'#030c1f00')
 g.fillStyle=grd;g.fillRect(0,0,W,H)
 glow(g,x,y-r*.16,r*.8,'#5a9ce7',.48)
 g.restore()
 g.save();g.fillStyle='#02050d';g.beginPath();g.arc(x,horizon+rad,rad,0,TAU);g.fill();g.restore()
 const gate=r*.238
 portal(g,x,y-r*.15,gate,t,'#89c8ff')
 spark(g,x,y-r*.15,gate*.85,'#c6e9ff')
 for(let i=0;i<6;i++){
 let a=i*TAU/6+.18+t*.035
 spark(g,x+cos(a)*gate*1.22,y-r*.15+sin(a)*gate*1.22,gate*.23,palette[i])
 }
 shipArt(g,x,y+r*.09+sin(t)*3,clamp(r/420,.55,1.4),.04*sin(t),t,.55)
}
function launch(t){
 const a=ease(age/7.4),x=W*.5,y=H*(.55-.16*a),r=min(W,H)*.42
 if(age>2.7&&$('#call').textContent!=='让一段记忆慢慢浮现。')$('#call').textContent='让一段记忆慢慢浮现。'
 g.save()
 g.globalCompositeOperation='lighter'
 const rand=random(2026)
 for(let j=0;j<210;j++){
   const theta=rand()*TAU,l=((rand()+age*.048+a*.82)%1)**2
   const dist=r*(.18+l*2.6),z=dist*(1+.33*a)
   g.globalAlpha=sin(l*Math.PI)*(.32+rand()*.53)
   g.strokeStyle=palette[j%6];g.lineWidth=.48+rand()*1.1
   g.beginPath();g.moveTo(x+cos(theta)*dist,y+sin(theta)*dist);g.lineTo(x+cos(theta)*z,y+sin(theta)*z);g.stroke()
 }
 g.globalAlpha=1
 const scale=r*(.36+1.7*a)
 portal(g,x,y,scale,t,'#89c8ff')
 for(let j=0;j<6;j++){
   const theta=j*TAU/6+t*.17
   spark(g,x+cos(theta)*scale,y+sin(theta)*scale,scale*.15,palette[j])
 }
 glow(g,x,y,r*(.64+a*.8),'#7ecaff',.48)
 g.restore()
 shipArt(g,x,H*(.754+.06*a),clamp(r/300,.48,1.15)*(1-.55*a),sin(t)*.09,t,.8+a)
}
function cloud(t,cx,cy,r,progress){
 const k=ease(progress),tight=1-k*.92
 g.save();g.translate(cx,cy);g.globalCompositeOperation='lighter'
 const col=accents[route]
 if(mode==='ignite'&&texture){
   const span=r*1.51*(1-k*.94)
   g.save();g.scale(1,.62);g.rotate(.18*t+k*4.1)
   g.globalAlpha=.48+.32*k;g.drawImage(texture,-span,-span,span*2,span*2)
   g.restore()
 }
 glow(g,0,0,r*.88,col,.22+k*.24)
 for(let i=0;i<choice.length;i++){
 let a=i*TAU/choice.length+t*.16+k*3.7
 let dx=cos(a)*r*.51*tight,dy=sin(a)*r*.29*tight
 glow(g,dx,dy,r*.5*tight+12,palette[choice[i]],.44)
 if(progress<.84)crystal(g,choice[i],dx,dy,min(31,r*.13)*tight,t,false)
 }
 for(const [a,dist0,speed,jitter,color,size] of dust){
 let d=dist0*r*tight,angle=a+t*speed+dist0*3.6+3.3*k+(.22*sin(t*speed+a))
 let x=cos(angle)*d,y=sin(angle)*d*(.33+route*.088)+jitter*d*.13
 g.fillStyle=palette[choice[color%choice.length]];g.globalAlpha=.17+.46*size
 g.fillRect(x,y,size*1.5+.4,size*1.35+.32)
 }
 g.globalAlpha=1
 for(let i=0;i<16;i++){
 const a=t*.14+i*.9+k*3,d=r*tight*(.45+i*.027)
 ellipse(g,0,0,d,d*(.25+.01*i),palette[choice[i%choice.length]]+'83',.86,.16*sin(i*.7+t*.2),a,a+1.3)
 }
 glow(g,0,0,r*(.29+k*.43),progress>.55?'#ffdacf':col,.74)
 spark(g,0,0,r*(.16+k*.49),'#e7faff')
 const core=r*(.026+.072*k)
 g.fillStyle='#fff';g.beginPath();g.arc(0,0,core,0,TAU);g.fill()
 if(progress>=1)ellipse(g,0,0,core*(1.5+.14*sin(4*t)),core*(1.5+.14*sin(4*t)),col,2)
 g.restore()
}
function reveal(t,final){
 const wide=final?(W>=800||short()):short(),x=W*(wide?.245:.5),y=H*(wide?.49:final?.245:.371)
 const r=min(W*(wide?.29:.67),H*(wide?.55:final?.202:.43))
 const a=final?1:ease(age/5.6)
 const scale=reduced?1:1+1.32*(1-a)
 if(!final&&!reduced){
 const v=ease(age/2.4)
 g.save();g.globalAlpha=1-v
 ellipse(g,x,y,W*v,H*v,'#edfff9',2)
 g.restore()
 }
 starArt(g,texture,p,x,y,r*scale,t)
 if(!final){
 const b=$('#birth .bottom')
 b.style.opacity=ease((age-2.15)/1.9)
 if(!reduced&&age<1.7){
 g.save();g.globalAlpha=.80*(1-ease(age/1.7))
 glow(g,x,y,max(W,H)*1.55,'#def6ff')
 g.restore()
 }
 }
}
function update(dt){
 time+=dt;age+=dt
 iTime=reduced?0:time
 if(mode==='launch'&&(age>7.4||reduced))stage('archive')
 if(drift)spent+=dt
 ambience(mode,age,charge,paused)
 if(mode==='ignite')$('#ink').style.setProperty('--k',reduced?0:charge)
 if(mode==='flight')stepShip(dt)
 if(mode==='cross'&&age>(reduced?.8:4.6))stage('course')
 if(mode==='ignite'){
 if(!texture)texture=plasma(p,700)
 const last=charge
 charge=clamp(charge+dt*(holding?.31:-.52))
 if(last<1&&charge===1){refreshHold();}

 }
 if(mode==='birth'&&age>(reduced?4:9.7))stage('finale')
}
function draw(){
 const t=iTime
 let dx=mode==='flight'?(ship.x/W-.5)*1.8:.45*sin(t*.069)
 let dy=mode==='flight'?(ship.y/H-.5)*1.8:.4*cos(t*.057)
 backdrop(g,W,H,t,mode==='flight'?.67:.87,dx,dy)
 if(mode==='title')origin(t)
 if(mode==='archive'||mode==='letting')meditate(t)
 if(mode==='launch')launch(t)
 if(mode==='flight')flightScene(t)
 if(mode==='cross'){
 let a=reduced?.35:ease(age/4.6),r=min(W,H)*.29
 portal(g,W/2,H*.44,r*(.3+a*1.3),t,'#76ccff')
 cloud(t,W/2,H*.44,r,a)
 shipArt(g,W/2,H*(.69-.25*a),.68*(1-a),0,t,1)
 }
 if(mode==='course'){
 const bottom=$('#course .bottom').getBoundingClientRect().top
 const y=short()?H*.46:(bottom+$('#course .top').getBoundingClientRect().bottom)/2
 const r=short()?min(W*.22,H*.38):min(W*.41,max(74,(bottom-H*.17)*.49))
 portal(g,short()?W*.21:W*.5,y,r*.72,t,accents[route])
 cloud(t,short()?W*.21:W*.5,y,r,0)
 }
 if(mode==='ignite'){
 const x=W/2,y=H*(short()?.48:.48),r=min(W*.48,H*.375)
 cloud(t,x,y,r,charge)
 ribbons(g,p,x,y,r,t,1-.86*ease(charge))
 }
 if(mode==='birth'||mode==='finale')reveal(t,mode==='finale')
}
function frame(ms){
 requestAnimationFrame(frame)
 const step=ms-previous
 if(paused||document.hidden||$('dialog[open]')||step<(reduced&&!holding&&mode!=='flight'?48:15))return
 previous=ms;update(min(.08,step/1000));draw()
}
function createCard(privateNote=false){
 return compose(p,privateNote?note():null)
}
function refreshCard(){
 $('#edition').textContent=$('#consent').checked?'私人版 · 请自己保管':'公开版 · 不含任何书写'
 $('#export').disabled=true
 const picture=$('#card img')
 picture.style.visibility='hidden'
 picture.onload=()=>{picture.style.visibility='visible';$('#export').disabled=false}
 $('#card img').src=createCard($('#consent').checked).toDataURL('image/png')
 $('#export').textContent=$('#consent').checked?'下载私人 PNG':'下载公开 PNG'
}
function showCard(){
 $('#consent').checked=false;$('#card label').hidden=false
 refreshCard();$('#card').showModal()
}
$('#preview').onclick=showCard
$('#consent').onchange=refreshCard
$('#export').onclick=()=>{
 const img=$('#card img')
 if(!img.complete||!img.naturalWidth||$('#export').disabled)return
 const a=document.createElement('a')
 a.href=img.src
 a.download='Future-Star-'+p.id+($('#consent').checked?'-private':'')+'.png'
 a.click()
 $('#feedback').textContent='已请求保存 · 若未下载，请长按预览图片'
}
$('#card').onclose=()=>{if($('#card').open)return;$('#consent').checked=false;$('#card img').removeAttribute('src')}
function invitation(){
 const live=location.protocol==='https:'&&location.hostname!=='localhost'&&location.hostname!=='127.0.0.1'
 return live?new URL('./',location.href).href:'给未来的自己发射一颗星。一起回望 2026，放下一点牵挂，再走向 2027。'
}
$('#invite').onclick=()=>{
 $('#share textarea').value=invitation()
 $('#shareTip').textContent=invitation().includes('https://')?'只分享游戏入口，不含你的愿望。':'离线预览只复制邀请文字，游戏暂未上线。'
 $('#copied').textContent='';$('#share').showModal()
}
$('#copy').onclick=async()=>{
 try{await navigator.clipboard.writeText(invitation());$('#copied').textContent='已复制'}
 catch{$('#share textarea').select();$('#copied').textContent='文字已选中，请手动复制。'}
}
document.querySelectorAll('.close').forEach(b=>b.onclick=()=>b.closest('dialog').close())
const prng=random(1217)
dust=Array.from({length:1350},(_,i)=>[(i%3)*TAU/3+prng()*.8,prng()**.65,prng()*.18+.06,prng()-.5,i,prng()])
onresize=resize
resize();motion();reset();requestAnimationFrame(frame)