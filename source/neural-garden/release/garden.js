'use strict'
const $=s=>document.querySelector(s),val=id=>$('#'+id).value,land=$('#land'),p=land.getContext('2d')
const surface=new Float32Array(6400)
const mini=document.createElement('canvas');mini.width=mini.height=80
const mp=mini.getContext('2d'),img=mp.createImageData(80,80)
let model,train,test,running=false,series=[],pen=0,hand=null,px=.21,py=.18,guide=0,latest=0,dirty=true
const teal='#6dffe1',rose='#ff998f',pct=a=>(100*a).toFixed(1)+'%'
function tip(i){
 guide=i;$('#progress').textContent=i<3?(i+1)+'/3':'✓'
 $('#advice').textContent=['点开始，让底色贴合同色的点','看边界变化，随时点暂停','点验收，看看新点能否分对','选一种花，在画布上种下新点'][i]
 $('#skip').hidden=i===3;$('#play').classList.toggle('focus',i<2);$('#exam').classList.toggle('focus',i===2)
}
function run(on){
 running=on;$('#play').textContent=on?'Ⅱ 暂停':'▶ '+(model.steps?'继续训练':'开始训练')
 $('#play').setAttribute('aria-pressed',on)
 if(guide<2)tip(on?1:model.steps?2:0)
 if(!on&&guide===2&&innerWidth<=760&&!document.hidden)$('#exam').scrollIntoView({block:'nearest'})
}
function reset(fresh){
 if(fresh){
  train=field(val('kind'),240,+val('noise'),3127)
  test=field(val('kind'),120,+val('noise'),57193)
  hand=null
 }
 model=new Garden(+val('depth'),+val('width'),val('act'),79)
 run(false);series=[];$('#result').textContent='';dirty=true
 if(guide<3)tip(0)
 $('#width').disabled=$('#act').disabled=val('depth')==='0'
}
function draw(){
 for(let y=0,k=0;y<80;y++)for(let x=0;x<80;x++){
  const q=model.run((x+.5)/40-1,1-(y+.5)/40),s=2*Math.abs(q-.5),h=q<.5?[15,101,91]:[133,58,74]
  surface[y*80+x]=q
  img.data[k++]=17+(h[0]-17)*s;img.data[k++]=30+(h[1]-30)*s;img.data[k++]=42+(h[2]-42)*s;img.data[k++]=255
 }
 mp.putImageData(img,0,0);p.drawImage(mini,0,0,600,600)
 const haze=p.createRadialGradient(300,300,125,300,300,435);haze.addColorStop(0,'#04141d00');haze.addColorStop(1,'#00142099')
 p.fillStyle=haze;p.fillRect(0,0,600,600)
 // Linear interpolation of the actual model's 0.5 probability contour.
 p.beginPath()
 for(let j=0;j<79;j++)for(let i=0;i<79;i++){
  const k=j*80+i,a=surface[k],b=surface[k+1],c=surface[k+81],d=surface[k+80]
  if((a>=.5)===(b>=.5)&&(a>=.5)===(c>=.5)&&(a>=.5)===(d>=.5))continue
  let points=[]
  if((a>=.5)!==(b>=.5))points.push([(.5-a)/(b-a),0])
  if((b>=.5)!==(c>=.5))points.push([1,(.5-b)/(c-b)])
  if((c>=.5)!==(d>=.5))points.push([(.5-d)/(c-d),1])
  if((d>=.5)!==(a>=.5))points.push([0,(.5-a)/(d-a)])
  for(let n=0;n<points.length;n++){
   const [x,y]=points[n];p[n%2?'lineTo':'moveTo']((i+.5+x)*7.5,(j+.5+y)*7.5)
  }
 }
 p.lineWidth=2;p.strokeStyle='#ffe7a4';p.shadowBlur=9;p.shadowColor='#ffdc89';p.stroke();p.shadowBlur=0
 p.lineWidth=1;p.strokeStyle='#d3ffdd19'
 for(let i=60;i<600;i+=60){p.beginPath();p.moveTo(i,0);p.lineTo(i,600);p.moveTo(0,i);p.lineTo(600,i);p.stroke()}
 for(const {x,y,c} of train){
  p.save();p.translate(300+x*300,300-y*300);p.fillStyle=c?rose:teal;p.beginPath()
  if(c){p.rotate(.7854);p.rect(-5,-5,10,10)}else p.arc(0,0,5.6,0,7)
  p.fill();p.strokeStyle='#0b1725';p.lineWidth=1.6;p.stroke()
  p.beginPath();p.arc(0,0,1.8,0,7);p.fillStyle=c?'#612539':'#104b4a';p.fill();p.restore()
 }
 p.beginPath();p.arc(300+px*300,300-py*300,13,0,7);p.lineWidth=2;p.strokeStyle='#fff8d1';p.stroke()
 const stat=model.loss(train)
 $('#acc').textContent=pct(stat.acc);$('#loss').textContent=stat.loss.toFixed(4);$('#epoch').textContent=model.steps+' 步'
 $('#undo').disabled=train.length===240
 if(!series.length||series.at(-1)[0]!==model.steps)series.push([model.steps,stat.loss])
 if(series.length>180)series.shift()
 const ctx=$('#history').getContext('2d'),peak=Math.max(.01,...series.map(a=>a[1]))
 ctx.clearRect(0,0,700,124);ctx.beginPath()
 for(const [t,l] of series)ctx.lineTo(5+690*(t-series[0][0])/Math.max(1,model.steps-series[0][0]),115-l*105/peak)
 ctx.strokeStyle='#c9fda0';ctx.lineWidth=4;ctx.stroke()
 $('#legend').textContent='训练 '+train.length+' 点 · 损失曲线 '+series[0][0]+'–'+model.steps+' 步 · 峰值 '+peak.toFixed(3)
 nodes()
}
function nodes(){
 if(!$('#wires').open)return
 const q=model.run(px,py)
 $('#probe').textContent='探针 ('+px.toFixed(2)+', '+py.toFixed(2)+') · 桃花分数 '+pct(q)
 const h=$('#tree').getContext('2d');h.clearRect(0,0,740,380)
 const loc=(k,j,n)=>[35+670*k/model.layers.length,190+(j-(Math.min(n,8)-1)/2)*44]
 model.layers.forEach(({w,I,O},k)=>{
  for(let i=0;i<Math.min(I,8);i++)for(let j=0;j<Math.min(O,8);j++){
   const z=w[i*O+j]
   h.beginPath();h.moveTo(...loc(k,i,I));h.lineTo(...loc(k+1,j,O))
   h.globalAlpha=Math.min(.8,.06+Math.abs(z)*.42);h.lineWidth=.7+Math.min(5,Math.abs(z)*3);h.strokeStyle=z<0?rose:teal;h.stroke()
  }
 })
 h.globalAlpha=1
 ;[model.input,...model.layers.map(l=>l.a)].forEach((a,k)=>{
  for(let j=0;j<Math.min(8,a.length);j++){
   let [x,y]=loc(k,j,a.length)
   h.beginPath();h.arc(x,y,16,0,7);h.fillStyle='#081e26';h.fill();h.strokeStyle=a[j]<0?rose:teal;h.lineWidth=2;h.stroke()
   h.globalAlpha=Math.min(1,Math.abs(a[j]));h.fillStyle=h.strokeStyle;h.fill();h.globalAlpha=1
  }
 })
}
function step(){
 model.step(train,+val('lr'),+val('reg'));$('#result').textContent=''
}
function frame(t){
 if((dirty||running)&&t-latest>=(matchMedia('(prefers-reduced-motion:reduce)').matches?130:55)){
  if(running){let start=performance.now();for(let i=0;i<4;i++){step();if(performance.now()-start>7)break}}
  draw();latest=t;dirty=false
 }
 requestAnimationFrame(frame)
}
$('#play').onclick=()=>run(!running)
$('#once').onclick=()=>{step();run(false);dirty=true}
$('#restart').onclick=()=>reset(false)
for(let k of ['kind','noise','depth','act','width'])$('#'+k).onchange=()=>reset(k==='kind'||k==='noise')
$('#exam').onclick=()=>{
 run(false);const r=model.loss(test)
 $('#result').textContent=(r.acc>=.95?'✦ 挑战达成':'继续试试')+' · 测试 '+pct(r.acc)+' · 损失 '+r.loss.toFixed(4)
 tip(3);$('#result').scrollIntoView({block:'nearest'})
}
function brush(c){pen=c;$('#a').setAttribute('aria-pressed',!c);$('#b').setAttribute('aria-pressed',!!c)}
$('#a').onclick=()=>brush(0);$('#b').onclick=()=>brush(1)
function modify(){series=[];dirty=true;$('#result').textContent=''}
function plant(){
 if(train.length>=640){$('#result').textContent='已达 640 点上限，可撤销。';return}
 train.push({x:px,y:py,c:pen});modify()
}
$('#undo').onclick=()=>{if(train.length>240){train.pop();modify()}}
function point(e){
 let r=land.getBoundingClientRect();px=Math.min(1,Math.max(-1,2*(e.clientX-r.left)/r.width-1));py=Math.min(1,Math.max(-1,1-2*(e.clientY-r.top)/r.height))
 if(hand&&hand.id===e.pointerId&&Math.hypot(hand.x-px,hand.y-py)>.065){plant();hand.x=px;hand.y=py}
 dirty=true
}
land.onpointerdown=e=>{if(!e.isPrimary||e.button)return;land.setPointerCapture(e.pointerId);hand={id:e.pointerId,x:-5,y:-5};point(e)}
land.onpointermove=point;land.onpointerup=land.onpointercancel=land.onlostpointercapture=()=>hand=null
land.onkeydown=e=>{
 if(e.key.startsWith('Arrow')||e.key===' '){
  e.preventDefault();px=Math.min(1,Math.max(-1,px+({ArrowLeft:-.05,ArrowRight:.05}[e.key]||0)))
  py=Math.min(1,Math.max(-1,py+({ArrowDown:-.05,ArrowUp:.05}[e.key]||0)))
  if(e.key===' ')plant();dirty=true
 }
}
$('#skip').onclick=()=>tip(3)
$('#help').onclick=()=>{run(false);$('dialog').showModal()}
$('#close').onclick=()=>$('dialog').close()
$('#again').onclick=()=>{$('dialog').close();tip(0);$('#coach').scrollIntoView({block:'start'})}
$('#wires').ontoggle=()=>dirty=true
document.onvisibilitychange=()=>{if(document.hidden)run(false)}
reset(true);draw();requestAnimationFrame(frame)
