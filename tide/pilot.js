'use strict'
;(()=>{
 const rail=$('#pilot')
 let space='',idx=0,highlight=null,version=0,pass='',resize
 const active=()=>space==='lab'
 const steps={
  lab:[
   ['#initial summary','点「初态」展开','先认一认这片水从哪里开始。'],
   ['#seeField','点「查看流函数」','等值线就是此刻的流线。'],
   ['#step','点「走一步」','看画布上方的时间和步数增加。'],
   ['#graphs summary','展开「谱与通量」','看看大尺度和小尺度各占多少。'],
   ['#probe','拖动「波数 k」','右边尺度更小。点滑条别处或按方向键也可以。']
  ],
  book:[
   ['.catalog button:nth-child(2)','点圈中的参照图','也可点其他小图。只换参照，不改流场。'],
   ['#compare summary','展开「看五项差异」','横条越短，两张图这一项越像。'],
   ['#toEarth','点「保留原色，去地球」','想借色？点旁边的「借色回画室」结束。'],
   ['nav [data-page="space"]','点「太空」换一站','地球剖面的数字可随时点开探索。'],
   ['[data-body="2"]','点「土星」看六边形','或选任意天体，查看实拍影像。']
  ]
 }
 function remove(){
  if(!highlight)return
  highlight.classList.remove('beacon')
  highlight.removeAttribute('aria-describedby')
  highlight=null
 }
 function stop(message){
  ++version;remove();space='';pass='';rail.hidden=true
  document.body.classList.remove('piloting')
  document.documentElement.style.removeProperty('--noticeH')
  for(const id of ['#seeField','#colorPath'])$(id)?.remove()
  if(message)note(message)
 }
 function locate(){
  if(!highlight||rail.hidden||$('#sheet').open)return
  const top=rail.offsetHeight+24
  document.documentElement.style.setProperty('--noticeH',top+'px')
  const r=highlight.getBoundingClientRect()
  const room=innerHeight-top-18
  let y=top+Math.max(0,(room-r.height)*(idx===0&&active()?.25:idx===4&&active()?.8:.56))
  if(!active()&&idx===3)y=top+12
  if(active()&&idx===2){
   const stamp=$('#status').getBoundingClientRect()
   if(r.bottom-stamp.top<room)y=top+(r.top-stamp.top)
  }
  window.scrollBy(0,r.top-y)
 }
 function point(index){
  remove();idx=index;clearNote();if(active()&&index!==1)$('#seeField')?.remove()
  const current=++version
  const [selector,task,tip]=steps[space][idx]
  let tries=0
  function ready(){
   if(current!==version)return
   if(active()&&idx===1&&!$('#seeField')){
    const b=document.createElement('button');b.id='seeField';b.className='ink'
    const lens=view==='psi'?'speed':'psi'
    b.textContent=lens==='psi'?'查看流函数 ψ':'查看速度大小'
    b.onclick=()=>{$('#field').value=lens;$('#field').onchange({target:$('#field')});point(2)}
    $('#initial').after(b)
   }
   if(!active()&&idx===2&&$('#compare')&&!$('#colorPath')){
    $('#compare .dist').insertAdjacentHTML('afterend','<div id="colorPath"><button id="toEarth" class="ink">保留原色，去地球</button><button id="borrowNow" class="plain">借色回画室</button></div>')
    $('#borrowNow').onclick=()=>{stop();$('#take').click()}
    $('#toEarth').onclick=()=>{pass='atlas';navigate('atlas')}
   }
   const node=$(selector)
   if(!node||!node.getClientRects().length||!frame||(active()&&!$('#graphs'))){
    if(++tries<160){setTimeout(ready,35);return}
    stop('暂时无法定位。可点「帮助」重新开始。');return
   }
   highlight=node
   node.classList.add('beacon')
   node.setAttribute('aria-describedby','mission')
   $('#position').textContent='第 '+(idx+1)+'/5 步'
   $('#task').textContent=idx===1&&active()?'点「'+node.textContent+'」':task
   $('#purpose').textContent=tip
   if(idx===0&&active())$('#purpose').textContent='当前 · '+(classics[frame.cfg.preset]?.[1]||labels[frame.cfg.preset])+'。查看初始场与参数。'
   if(!active()&&idx===0)$('#purpose').textContent=$('#mine').nextElementSibling.querySelector('b').textContent+' 对照右图。点小图只换参照。'
   if(active()&&idx===1)$('#purpose').textContent='✓ 已展开初态。切换观察量不会重开。'
   if(active()&&idx===2)$('#purpose').textContent='✓ 已切到'+Views[view]+'。观察时间 t 与步数。'
   if(active()&&idx===3)$('#purpose').textContent='✓ 第 '+frame.D.steps+' 步 · t = '+frame.D.t.toFixed(3)+'。上图看谱，下图看通量。'
   if(!active()&&idx===1)$('#purpose').textContent='✓ 已选「'+$('[data-pic][aria-pressed=true]').textContent+'」。越短越像。'
   if(active()&&idx===4)$('#purpose').textContent='读黑线处的值。正通量流向小尺度。'
   rail.hidden=false;document.body.classList.add('piloting')
   node.focus({preventScroll:true});locate()
   requestAnimationFrame(()=>{if(current===version)locate()})
  }
  requestAnimationFrame(ready)
 }
 function start(){
  stop();if(movie||replay||solo){note('请先退出放大、录像或回放。');return}
  space=page==='science'?'lab':'book'
  if(active()){
   $('#initial').open=false
   if($('#graphs'))$('#graphs').open=false
   point(0)
  }else if(page!=='gallery'){pass='gallery';navigate('gallery')}
  else point(0)
 }
 window.startIntro=start;window.stopIntro=stop
 $('#stopPilot').onclick=()=>stop('已退出引导，可以自由探索。')
 $('#localGuide').onclick=start
 function room(p){
  $('#localGuide').hidden=p==='studio'
  $('#localGuide').textContent=p==='science'?'实验引导':'图鉴引导'
 }
 window.addEventListener('atelier-room',({detail:p})=>{
  room(p)
  if(!space)return
  if(p===pass||space==='book'&&p==='space'&&idx===3){
   pass='';point(p==='gallery'?0:p==='atlas'?3:4)
  }else stop()
 })
 document.addEventListener('keydown',e=>{
  if(space&&e.key==='Escape'&&!$('#sheet').open){e.preventDefault();stop('已退出引导。')}
 })
 window.addEventListener('resize',()=>{clearTimeout(resize);resize=setTimeout(locate,110)})
 window.addEventListener('atelier-new',()=>{if(space)stop()})
 document.addEventListener('toggle',e=>{
  if(!space)return
  const d=e.target
  if(active()&&d.id==='initial'&&idx===0&&d.open)point(1)
  if(active()&&d.id==='graphs'){
   if(idx===3&&d.open)point(4)
   if(idx===4&&!d.open)point(3)
  }
  if(!active()&&d.id==='compare'){
   if(idx===1&&d.open)point(2)
   if(idx===2&&!d.open)point(1)
  }
 },true)
 document.addEventListener('change',e=>{
  if(active()&&idx===1&&e.target.id==='field')point(2)
 })
 function finishProbe(){
  if(!active()||idx!==4)return
  stop('✓ 实验入门完成。可自由切换变量与通量。')
 }
 document.addEventListener('input',e=>{if(e.target.id==='probe')finishProbe()})
 document.addEventListener('click',e=>{
  if(!space)return
  const b=e.target.closest('button,summary,input')
  if(!b||$('#sheet').open)return
  if(b.id==='localGuide')return
  if(active()){
   if(idx===2&&b.id==='step'){
    const n=version
    const check=()=>{
     if(n!==version)return
     if(busy||manual){requestAnimationFrame(check);return}
     if($('#graphs').open)point(4);else point(3)
    };requestAnimationFrame(check)
   }else if(b.id==='probe')finishProbe()
   else if(b.id==='focus')stop()
  }else if(b.matches('[data-pic]'))point(1)
  else if(b.matches('[data-set]'))point(0)
  else if(idx===4&&b.matches('[data-body]')){
   stop('✓ 图鉴入门完成。点照片可放大。')
   $('#planet').scrollIntoView({block:'start'})
  }
 })
 room(page)
 if(entry==='lab.html'||entry==='atlas.html')start()
})()