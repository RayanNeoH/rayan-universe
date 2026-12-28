'use strict'
const $all=q=>Array.from(document.querySelectorAll(q))
const art=$('#art'),ctx=art.getContext('2d',{alpha:false})
const settings={...Ocean.defaults}
let frame=null,busy=false,playing=true,worker,queue=[],records=[],palette=0,view='dye',sign=1,page='studio',solo=false
let protectSource=false;let timer,runId=0,manual=0,replay=null,brush=null,cursor=[.5,.5],notice=0,frameCount=0,fpsAt=0,lastDispatch=0,lastDraw=0
const labels={taylor:'方格涡',rossby:'罗斯贝波',fronts:'浮力双锋',twin:'双涡织流',gyre:'群涡',jet:'剪切急流',wave:'内波',blank:'静水'}
function options(obj){return Object.entries(obj).map(([key,v])=>'<option value="'+key+'">'+v+'</option>').join('')}
function note(s){clearTimeout(notice);$('#toast').textContent=s;$('#toast').hidden=false;notice=setTimeout(()=>$('#toast').hidden=true,3500)}
function error(s){busy=false;play(false);replay=null;worker?.terminate();worker=null;$('#status').textContent='实验中止';note(s+' · 请重置')}
function clearNote(){clearTimeout(notice);$('#toast').hidden=true}
function show(title,content){
 clearNote()
 play(false);brush=null;dismissGuide()
 $('.dialoghead strong').textContent=title
 $('#inside').innerHTML=content
 $('#sheet').showModal();$('#sheet').scrollTop=0
}
$('#close').onclick=()=>$('#sheet').close()
$('#sheet').addEventListener('close',()=>{if(!$('#sheet').open)$('#inside').replaceChildren()})
function play(on){
 playing=on;$('#pause').textContent=on?'Ⅱ 暂停':'▷ 继续';$('#pause').setAttribute('aria-pressed',String(!on))
 explain()
 if(on)pump()
}
function start(config=settings,trace=null,resume=null){
 window.dispatchEvent(new Event('atelier-new'))
 protectSource=!!(trace||resume)
 const cfg=Ocean.safeOptions(config)
 Object.assign(settings,cfg)
 painted=false;brush=null;worker?.terminate();const id=++runId
 busy=false;frame=null;manual=0;queue=[];records=[];replay=trace
 $('#status').textContent='正在布场…'
 sync()
 if(typeof resetHistory==='function')resetHistory()
 const url=URL.createObjectURL(new Blob(['('+oceanKernel.toString()+')()'],{type:'text/javascript'}))
 try{worker=new Worker(url)}finally{URL.revokeObjectURL(url)}
 worker.onerror=e=>{if(runId===id)error(e.message||'后台计算不可用')}
 worker.onmessage=e=>{
  if(id!==runId||e.data.clone||e.data.park)return
  busy=false
  if(e.data.error){error(e.data.error);return}
  frame=e.data
  remember(frame.D)
  if(!Number.isFinite(frame.D.E)){error('非有限值');return}
  if(replay&&frame.D.steps>=replay.end&&replay.i===replay.events.length){replay=null;painted=!!records.length;play(false);note('已还原画面，点「继续」或直接落笔')}
  const now=performance.now()
  if(!replay||now-lastDraw>120||!playing)draw()
  if(replay&&playing)pump()
 }
 busy=true;worker.postMessage(resume?{resume,count:0}:{init:cfg,count:0})
 play(trace?true:playing)
}
function pump(){
 if(!frame||busy||!worker||document.hidden||$('#sheet').open)return
 if(page==='studio'&&settings.preset==='blank'&&!manual&&!records.length&&!queue.length&&!replay&&!frame.D.steps)return
 let count=manual?1:playing?1:0
 if(replay&&playing)count=12
 const events=[]
 const step=frame.D.steps
 if(replay){
  while(replay.i<replay.events.length&&replay.events[replay.i].i===step)events.push(replay.events[replay.i++])
  count=Math.min(count,(replay.events[replay.i]?.i??replay.end)-step)
 }else{
  events.push(...queue.splice(0,10))
 }
 if(!count&&!events.length)return
 for(const evt of events)records.push({...evt,i:step})
 busy=true;manual=0
 worker.postMessage({events,count})
}
function draw(){
 if(!frame||$("#lab").hidden)return
 const {D,cfg}=frame
 const width=Math.max(256,Math.min(1060,Math.round(art.clientWidth*Math.min(1.5,devicePixelRatio))))
 if(art.width!==width)art.width=art.height=width
 const {lo,hi,symbol}=tile(ctx,frame,view,palette,0,0,width,page!=="science")
 frameToVideo()
 $('#low').textContent=num(lo);$('#high').textContent=num(hi);$('#unit').textContent=symbol+' · 无量纲'
 $('#strip').style.background=ramp(palette)
 const center=-lo/(hi-lo)
 $('#zero').hidden=!(center>.04&&center<.96)
 $('#zero').style.left=center*100+'%'
 probeCell()
 $('#status').textContent=(replay?'回放　':'')+'t '+D.t.toFixed(3)+'  /  '+D.steps+' 步'
 $('#tag').textContent=Models[cfg.model]+' · '+D.n+'² · 编号 '+cfg.seed
 $('#orient').textContent=cfg.model==='B'?'z ↑  x →':'y ↑  x →'
 if(page==='science'){diagnostics();window.readLab?.()}
 lastDraw=performance.now();frameCount++
}
function animate(ms){
 requestAnimationFrame(animate)
 if(ms-fpsAt>1400){
  $('#fps').textContent=playing&&!$('#sheet').open&&['science','studio'].includes(page)?(frameCount*1000/(ms-fpsAt)).toFixed(1)+' 次场更新 / s　·　Δt '+num(frame?.D.dt):'场已定格'
  frameCount=0;fpsAt=ms
 }
 if(!['science','studio'].includes(page))return
 if(!busy&&(ms-lastDispatch>22||queue.length||manual)){lastDispatch=ms;pump()}
}
function sync(){
 const {model,preset,seed}=settings
 $('#still').setAttribute('aria-pressed',String(preset==='blank'))
 $('#starts').textContent='选起点 · 5 种 ▾'
 $('#model').value=model;$('#seed').value=seed
 $('#preset').innerHTML=options(Object.fromEntries(Object.entries(labels).filter(([key])=>!['wave','taylor','rossby','fronts'].includes(key)||key===({NS:'taylor',B:'wave',QG:'rossby',SQG:'fronts'})[model])))
 $('#preset').value=preset
 $('#shortnote').textContent=({
 NS:'水平切片 · 涡量被流动搬运，黏性逐渐抹平小尺度。',
 QG:'等效单层 · 有限变形半径与 β 效应改变位涡的传播。',
 SQG:'活跃边界 · 表面浮力决定速度，染料只作示踪。',
 B:'垂直剖面 · 恒定稳定层结，动能与可用势能相互转换。'
 })[model]
 const o={...Views};o.scalar=({NS:'涡量',B:'涡量',QG:'位涡异常',SQG:'表面浮力'})[model]
 if(model!=='B')delete o.buoy
 if(model!=='QG'&&model!=='SQG')delete o.scalar
 if(!o[view])view='dye'
 $('#field').innerHTML=options(o);$('#field').value=view
 fieldText();explain()
 $all('[data-sign]').forEach((b,j)=>{
  b.textContent=model==='QG'?['＋ 位涡','− 位涡','仅染料'][j]:model==='SQG'?['＋ 浮力','− 浮力','仅染料'][j]:['↺ 逆时针','↻ 顺时针','仅染料'][j]
  b.setAttribute('aria-pressed',String(+b.dataset.sign===sign))
 })
 $all('#palettes button').forEach((b,j)=>b.setAttribute('aria-pressed',String(palette===j)))
}
$('#model').innerHTML=options({NS:'二维水流 · NS',QG:'旋转与波 · QG',SQG:'表面锋线 · SQG',B:'分层内波 · Boussinesq'})
$('#model').onchange=e=>{const m=e.target.value;confirmNew('换模型并重开实验？',()=>start({...settings,model:m,preset:({NS:'taylor',B:'wave',QG:'rossby',SQG:'fronts'})[m]}),true)}
$('#preset').onchange=e=>{const preset=e.target.value;confirmNew('更换起始图案？',()=>start({...settings,preset}),true)}
let manualLens=false;$('#field').onchange=e=>{manualLens=true;view=e.target.value;explain();draw()}
$('#shuffle').onclick=()=>confirmNew('换一片新海？',()=>start({...settings,preset:settings.preset==='twin'?'twin':'gyre',seed:crypto.getRandomValues(new Uint32Array(1))[0]}),true)
$('#plant').onclick=()=>{const n=$('#seed').valueAsNumber;if(!Number.isInteger(n)||n<0||n>4294967295)return note('种子范围 0 至 4294967295 的整数');confirmNew('用此编号重开？',()=>start({...settings,seed:n}),true)}
$('#reset').onclick=()=>confirmNew('清空笔触，回到本次起点？',()=>start(),true)
$('#pause').onclick=()=>{play(!playing);draw()}
$('#step').onclick=()=>{play(false);manual=1;pump()}
$('#focus').onclick=()=>{solo=!solo;$('#focus').setAttribute('aria-label',solo?'退出放大':'放大画布');$('#focus').textContent=solo?'退出放大':'放大画布';document.body.classList.toggle('solo',solo);draw();if(solo)scrollTo(0,0)}
$all('[data-sign]').forEach(b=>b.onclick=()=>{manualLens=false;sign=+b.dataset.sign;sync()})
function paletteButton([name],j){
 const b=document.createElement('button');b.innerHTML='<i></i>'+name
 if(j===6)b.id='borrowed'
 b.firstChild.style.background=ramp(j);b.onclick=()=>{palette=j;sync();draw();if(!document.body.dataset.stage)note('已换成「'+name+'」色版')};$('#palettes').append(b)
}
Palettes.forEach(paletteButton)
$all('.slider input').forEach(el=>{el.addEventListener('input',()=>{manualLens=false;explain()});el.oninput=()=>{el.style.setProperty('--f',((el.value-el.min)/(el.max-el.min)*100)+'%');el.nextElementSibling.textContent=(+el.value).toFixed(2)};el.oninput()})
function probeCell(){
 const active=frame&&page==='science'&&$('#reticle').style.display==='block'
 const el=$('#local');el.hidden=!active
 if(!active)return
 const {D,fields}=frame,n=D.n,i=Math.round(cursor[0]*n)%n,j=Math.round(cursor[1]*n)%n,k=j*n+i
 const [a,c,u,v,w,b,front]=fields
 const value=({dye:c,thread:c,scalar:a,vort:w,buoy:b,psi:fields[7],front})[view]
 el.textContent='['+i+','+j+']  '+(value?value[k]:Math.hypot(u[k],v[k])).toPrecision(4)
 el.style.bottom=cursor[1]<.3?'auto':'10px';el.style.top=cursor[1]<.3?'10px':'auto'
}
function tip(x,y){
 cursor=[x,y];const r=$('#reticle')
 r.style.cssText='display:block;left:'+x*100+'%;top:'+(1-y)*100+'%;width:'+$('#radius').value/Math.PI*100+'%;aspect-ratio:1'
 probeCell()
}
function mark(x,y){
 if(replay||!frame||queue.length>=10||records.length+queue.length>=20000){if(records.length>=20000)note('已达到两万次脉冲上限');return}
 const r=+$('#radius').value
 if((!sign||!+$('#force').value)&&!+$('#dye').value){note('这支笔没有力度或染料，请调高至少一项');return}
 const {s}=brushState()
 dismissGuide()
 if(!painted){painted=true;explain()}
 if(page==='studio'&&!manualLens&&!+$('#dye').value&&s&&['dye','thread','front'].includes(view)){
  view='vort';$('#field').value=view;explain();note('只搅水，已切到涡量图')
 }else if(page==='studio'&&!manualLens&&!s&&view!=='dye'){
  view='dye';$('#field').value=view;explain();note('仅染色，已切到染料图')
 }
 queue.push({x,y,r,s,dye:+$('#dye').value})
 window.dispatchEvent(new Event('atelier-stroke'))
 pump()
}
function pointer(e){
 const rect=art.getBoundingClientRect()
 const x=bound((e.clientX-rect.left)/rect.width,0,1),y=bound(1-(e.clientY-rect.top)/rect.height,0,1)
 tip(x,y)
 if(brush&&brush.id===e.pointerId){
  const dist=Math.hypot(brush.x-x,brush.y-y)
  if(dist>=+$('#radius').value*.069){
   const m=Math.min(5,Math.ceil(dist/(+$('#radius').value*.145)))
   for(let i=1;i<=m;i++)mark(brush.x+(x-brush.x)*i/m,brush.y+(y-brush.y)*i/m)
   brush.x=x;brush.y=y
  }
 }
}
art.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return
 art.setPointerCapture(e.pointerId);pointer(e);brush={id:e.pointerId,x:cursor[0],y:cursor[1]};mark(...cursor)
}
art.onpointermove=pointer
art.onpointerup=art.onlostpointercapture=art.onpointercancel=()=>{brush=null;$('#reticle').style.display='none';probeCell()}
art.onpointerleave=()=>{if(!brush)$('#reticle').style.display='none';probeCell()}
art.oncontextmenu=e=>e.preventDefault()
onkeydown=e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||$('#sheet').open||e.target.matches('input,select,textarea,summary'))return
 if(e.key==='Escape'&&solo)$('#focus').click()
 if(!['studio','science'].includes(page))return
 if(e.code==='Space'&&!e.target.matches('button')){e.preventDefault();if(!e.repeat)$('#pause').click()}
 if(e.target===art){
  const dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key]
  if(dir){e.preventDefault();tip(...cursor.map((v,i)=>(v+dir[i]*.025+1)%1))}
  if(e.key==='Enter'){e.preventDefault();if(!e.repeat)mark(...cursor)}
 }
}
function switchRoom(p){
 window.dispatchEvent(new CustomEvent('atelier-room',{detail:p}))
 clearNote()
 if(movie&&!['science','studio'].includes(p))endVideo()
 const wasAway=$('#lab').hidden
 if(!wasAway&&['gallery','atlas','space'].includes(p))resumeTour=playing
 dismissGuide()
 page=p
 if(window.placeActions)window.placeActions(p)
 document.body.dataset.room=p
 $('#pro').hidden=p!=='science'
 fieldText()
 window.scrollTo(0,0)
 $all('nav button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.page===p)))
 for(const id of ['studio','science','gallery','atlas','space'])$('#'+id).hidden=p!==id
 $('#lab').hidden=['gallery','atlas','space'].includes(p)
 if($('#lab').hidden){$('#'+p).replaceChildren();play(false);settle().then(ok=>{if(ok&&page===p){if(p==='gallery')gallery();else if(p==='space')space();else atlas()}})}
 else {if(wasAway&&resumeTour)play(true);draw()}
}
$all('nav button').forEach(b=>b.onclick=()=>navigate(b.dataset.page))
onresize=()=>{if(!$('#lab').hidden)draw()}
addEventListener('pagehide',()=>{worker?.terminate();++runId;resetHistory();frame=null;records=[];queue=[];replay=null})
addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
let resumeTour=false, painted=false, guideTimer
function dismissGuide(){
 clearTimeout(guideTimer);$('#gesture').hidden=true;$('#skip').hidden=true
}
$('#skip').onclick=dismissGuide
dismissGuide()
function explain(){
 const m=settings.model,field=$('#field')
 const meanings={psi:'流函数 ψ 的等值线表示瞬时流线。',dye:'看颜色被水流拉长、卷起。',thread:'金线和白线起初是水平的。它们跟着同一批水点移动。',stream:'线条指向此刻的流动方向，不是水点走过的路。',front:'数值越大，附近的染料浓度变化越快。',speed:'数值越大，水流越快。',vort:'看哪里在打转。正值逆时针，负值顺时针。',scalar:m==='QG'?'位涡把旋转和层厚变化联系起来，这里只看偏离背景的部分。':'表面浮力的分布会决定水怎么流。',buoy:'看水团更倾向上浮还是下沉。正值表示向上的浮力。'}
 $('#meaning').textContent=meanings[view]
 const ink=+$('#dye').value,spin=sign*+$('#force').value
 $('#impact').textContent=!spin&&!ink?'力度和染料都为零。请调高一项。':!spin?'只滴墨，不搅水。静水中墨迹只会扩散，已有水流才会带它走。':!ink?'只搅水，不加墨。落笔后用涡量图看旋转。':m==='QG'?'同时改变位涡和染料。位涡决定流动，墨水随水走。':m==='B'?'在剖面打旋并滴墨，不直接注入浮力。':m==='NS'?'像用手轻搅一下，同时滴入墨水。墨会随水走，却不会推着水流动。':sign===0?'只加颜色，让原来的水流带着它走。':m==='SQG'?'改变表面浮力，让周围的水跟着流动。':'落笔时，附近的水会'+(sign>0?'逆':'顺')+'时针旋转。'
 $('#force').disabled=sign===0
 $('#brushInfo').textContent=!spin?'不搅动水流':m==='SQG'?'改变浮力':'搅动水流'
 $('#title').textContent=painted?(playing?'让水流接着画':'水面已定格'):'在水面上，画一道弧'
 $('#lead').textContent=!playing?'暂停时也能落笔，点「继续」看它流动。':painted?'试试换一种颜色，或反向再画一笔。':'按住拖动，再松手。看水流把颜色拉成细丝。'
 if(replay){
  $('#title').textContent=playing?'正在还原这片海':'回放已暂停'
  $('#lead').textContent='回放到记录终点后，就可以接着画。'
  return
 }
 if(m==='SQG'&&painted)$('#lead').textContent=playing?'换一种浮力，再看水流怎样拉伸颜色。':'水面已暂停，点「继续」看它流动。'
}
function confirmNew(title,action,force=false){
 if(!force&&!records.length&&!queue.length&&!replay){action();return}
 const was=playing
 show(title,'<p>当前画面和笔触会被清空。想保留它们，可以先取消，再点「保存作品」。</p><div class="choices"><button id="retain" autofocus>保留当前画面</button><button class="ink" id="restart">确认重开</button></div>')
 let apply=false
 $('#sheet').addEventListener('close',()=>{
  if(apply){if(was)playing=true;action()}
  else{sync();play(was)}
 },{once:true})
 $('#retain').onclick=()=>$('#sheet').close()
 $('#restart').onclick=()=>{apply=true;$('#sheet').close()}
}
function fieldText(){
 const names={psi:'看流函数',dye:'染料的颜色',thread:'跟着水点走',vort:'看旋转方向',speed:'看流速快慢',stream:'看此刻流向',front:'找颜色的边界',buoy:'看浮力变化',scalar:settings.model==='QG'?'看位涡变化':'看表面浮力'}
 for(const o of $('#field').options)o.textContent=page==='science'?(o.value==='scalar'?(settings.model==='QG'?'位涡异常':'表面浮力'):Views[o.value]):names[o.value]
 $('#lens label').textContent=page==='science'?'观察量':'看水怎么流'
}
function brushState(){
 const r=+$('#radius').value,d=+$('#dye').value
 return {r,d,s:sign*+$('#force').value*(settings.model==='SQG'?.75*r:1)}
}
const entry=location.pathname.split('/').pop()
if(entry==='lab.html'){playing=false;view='vort';Object.assign(settings,{preset:'taylor',nu:.01,alpha:0})}
start()
requestAnimationFrame(animate)