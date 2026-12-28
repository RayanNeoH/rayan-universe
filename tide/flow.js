'use strict'
;(()=>{
 const body=document.body,paper=$('#sheet'),pause=$('#pause'),save=$('#save')
 const prompts=[
 ['自由创作','继续搅动水面，或换一组颜色。'],
 ['在水面上，画一道弧','按住拖动，松手看水流把颜色拉开。'],
 ['看，水流在接着画','喜欢这一刻，就点「暂停」。'],
 ['定格了，选一种颜色','点下方色样，只换颜色，保留水流。'],
 ['把这片海印下来','点「预览作品」，看看完成的版画。']]
 let n=1,stroke=false
 $('#tray').append($('#palettes'))
 function showStep(step){
  n=step;clearNote()
  if(n)body.dataset.stage=String(n);else delete body.dataset.stage
  const [title,hint]=prompts[n]
  $('#stage').textContent=n?'第 '+n+'/4 步':'OCEAN PRINTS'
  document.querySelectorAll('.studioAim').forEach(el=>el.classList.remove('studioAim'))
  const pick=$('#palettes button:not([aria-pressed=true])')
  const target=[null,art,pause,pick,save][n]
  target?.classList.add('studioAim')
  $('#folio i').style.setProperty('--fill',n*25+'%')
  $('#prompt').textContent=n===4?'「'+Palettes[palette][0]+'」可以印了':n===2&&!playing?'点「继续」，让水流动':title
  $('#hint').textContent=n===2&&!playing?'观察一会儿，再点「暂停」定格。':n===4?'点「预览作品」，看看完成的版画。':!n&&!playing?'画面已定格。点「继续」让水流动。':hint
  if(n===1){$('#prompt').textContent='顺着虚线，画一道弧';$('#hint').textContent='拖动再松手，像轻搅水面，同时滴墨。'}
  if(n===2&&playing){$('#prompt').textContent='点「暂停」定格水流';$('#hint').textContent='✓ 已落笔。让水流动一会儿再停。'}
  if(n===2&&playing&&settings.preset==='blank'&&!sign)$('#hint').textContent='✓ 只加了墨。观察它在静水里慢慢散开。'
  if(n===3){$('#prompt').textContent='点「'+pick.textContent+'」换颜色';$('#hint').textContent='✓ 已定格。也可以选其他色样。'}
  if(n===4){$('#prompt').textContent='点「预览作品」看成品';$('#hint').textContent='✓ 已选「'+Palettes[palette][0]+'」。不用下载也能看。'}
  if(n===1&&settings.preset==='blank'&&!records.length)$('#hint').textContent='水和墨都从零开始。拖动，轻搅并滴墨。'
  if(n===1&&(!sign||!+$('#force').value))$('#hint').textContent='拖动只滴墨。静水里，墨迹会慢慢散开。'
  if(n===1&&!+$('#dye').value)$('#hint').textContent='拖动只搅水，在涡量图里看旋转。'
  $('#bypass').hidden=!n;$('#tools').hidden=n>1
  $('#tray').hidden=n===1||n===2
  save.hidden=!!n&&n!==4&&page==='studio'
  $('#gesture').hidden=n!==1
  if(n===1&&!matchMedia('(prefers-reduced-motion: reduce)').matches)$('#gesture animateMotion')?.beginElement?.()
  if(n&&!matchMedia('(prefers-reduced-motion: reduce)').matches)$('#direction').animate([{opacity:.55,transform:'translateY(4px)'},{opacity:1}],{duration:210})
  if(page==='studio')draw()
 }
 function fresh(preset){
  if(movie||replay||switching)return note('请等待当前操作结束')
  const first=n===1
  confirmNew('重新开一张画？',()=>{
   view='dye';manualLens=false;stroke=false
   start({...settings,preset})
   play(true);showStep(first?1:0)
   if(!first)$('#hint').textContent=preset==='blank'?'静水 · 从第一笔开始。点「调整画笔」可只滴墨或只搅水。':'已从「'+labels[preset]+'」开始，可随时落笔。'
   scrollTo(0,0)
  },!!(records.length||queue.length||painted||replay||labBranch||protectSource))
 }
 $('#still').onclick=()=>fresh('blank')
 $('#starts').onclick=()=>{
  if(movie||replay||switching||!frame)return note('请稍后再选起点')
  const m=settings.model,was=playing
  const list=[
   ['blank','空白静水','零流速、零染料，第一笔由你决定。'],
   ['twin','双涡织流','两道大旋臂，试着在中间添一笔。'],
   ['gyre','群涡','大小旋涡交错，看墨迹怎样分岔。'],
   ['jet','起伏剪切带','横向条带相互错动，试着竖画一笔。'],
   ({NS:['taylor','方格涡','四格交替打转，轻点一格打破对称。'],B:['wave','分层内波','斜向波纹中有浮力和垂直运动。'],QG:['rossby','罗斯贝波','观察斜条纹随背景梯度传播。'],SQG:['fronts','浮力双锋','两条蜿蜒的锋面牵动水流。']})[m]
  ]
  let choice=null
  show('选一片水开始','<p>起点的染料图 · '+Models[m]+' · '+settings.n+'²</p><div id="startsList"></div>')
  const host=$('#startsList')
  for(const [id,label,desc] of list){
   const b=document.createElement('button')
   b.dataset.start=id
   b.innerHTML='<canvas width="140" height="140" aria-hidden="true"></canvas><span><b>'+label+(settings.preset===id?' · 当前':'')+'</b>'+desc+'</span>'
   host.append(b)
   b.onclick=()=>{choice=id;paper.close()}
  }
  const items=[...host.children]
  function preview(){
   if(!items.length||!host.isConnected)return
   const b=items.shift()
   const init=new Ocean.Sea(Ocean.safeOptions({...settings,preset:b.dataset.start})).snapshot()
   tile(b.querySelector('canvas').getContext('2d'),init,'dye',palette,0,0,140,true)
   requestAnimationFrame(preview)
  }
  requestAnimationFrame(preview)
  paper.addEventListener('close',()=>{if(was)play(true);if(choice)fresh(choice)},{once:true})
 }
 window.openRooms=on=>{
  if(on&&n)showStep(0)
  $('#chapters').hidden=!on
  $('#more').setAttribute('aria-expanded',String(on))
  if(page==='studio'){
   $('[data-page=gallery]').textContent='流场图鉴'
   $('[data-page=science]').textContent='湍流实验室'
  }
  if(on){scrollTo(0,0);$('nav button[data-page="gallery"]').focus({preventScroll:true})}
 }
 window.placeActions=p=>{
  $('[data-page=gallery]').textContent='看图借色'
  $('[data-page=science]').textContent='做实验'
  $('#tools').textContent='调整画笔'
  body.classList.remove('toolOpen');$('#tools').setAttribute('aria-expanded','false');$('#tools').textContent='调整画笔'
  if(p==='studio'){
   $('#actions').append(pause,save)
   if(!movie)save.textContent='预览作品'
  }else{
   $('.player').prepend(pause);$('.topend').append(save)
   if(!movie)save.textContent='保存作品'
  }
  $('#chapters').hidden=p==='studio'||p==='science'
  $('#more').setAttribute('aria-expanded','false')
 }
 window.beginFlow=()=>{
  if(movie||replay){note('请先完成录像或回放。');return}
  if(solo)$('#focus').click()
  if(page!=='studio')navigate('studio')
  window.placeActions('studio');stroke=false
  if((!sign||!+$('#force').value)&&!+$('#dye').value){$('#dye').value=1;$('#dye').oninput();note('已恢复染料，方便练习。')}
  showStep(1);scrollTo(0,0);art.focus({preventScroll:true})
 }
 window.addEventListener('atelier-room',()=>{if(n)showStep(0)})
 window.addEventListener('atelier-new',()=>{if(n)showStep(0)})
 function settled(){
  if(stroke&&n===1&&!brush){
   stroke=false;showStep(2)
   if(document.activeElement===art)pause.focus({preventScroll:true})
  }
 }
 window.addEventListener('atelier-stroke',()=>{if(n===1){stroke=true;queueMicrotask(settled)}})
 for(const event of ['pointerup','lostpointercapture','pointercancel'])art.addEventListener(event,settled)
 pause.addEventListener('click',()=>{
  if(page!=='studio')return
  if(n===2&&!playing){
   showStep(3);$('#palettes button:not([aria-pressed=true])')?.focus({preventScroll:true})
  }else if(n===3&&playing)showStep(2)
  else showStep(n)
 })
 $('#palettes').addEventListener('click',e=>{
  if(n>=3&&e.target.closest('button')){showStep(4);save.focus({preventScroll:true})}
 })
 $('#tools').onclick=()=>{
  if(n)showStep(0)
  const on=body.classList.toggle('toolOpen')
  $('#tools').setAttribute('aria-expanded',String(on))
  $('#tools').textContent=on?'收起画笔':'调整画笔'
  if(!on)scrollTo(0,0)
  if(on){$('#brushTools').open=true;$('#brushInfo').scrollIntoView({block:'center'})}
 }
 $('#more').onclick=()=>window.openRooms($('#chapters').hidden)
 $('#home').onclick=()=>navigate('studio')
 $('#bypass').onclick=()=>{showStep(0);art.focus({preventScroll:true})}
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!paper.open&&page==='studio'){
   if(n)showStep(0)
   else window.openRooms(false)
  }
 })
 new MutationObserver(()=>{
  if(!paper.open||!$('#proof')||$('#finishFlow'))return
  const done=n===4
  if(done)showStep(0)
  const bar=document.createElement('div');bar.id='finishFlow'
  bar.innerHTML='<button id="backFlow" class="plain">返回</button><button id="goDeep" class="plain">到图鉴找灵感</button>'
  if(page==='studio'){
   const lab=document.createElement('button');lab.id='toLab';lab.className='plain';lab.textContent='用这片水做实验'
   bar.append(lab);lab.onclick=()=>{paper.close();navigate('science')}
  }
  if(done)$('#sheetTitle').textContent='✓ 4/4 完成 · 海洋版画'
  $('.printChoice').before(bar)
  $('#backFlow').onclick=()=>{paper.close();if(page==='studio')scrollTo(0,0)}
  $('#goDeep').onclick=()=>{paper.close();navigate("gallery")}
 }).observe($('#inside'),{childList:true})
 paper.addEventListener('close',()=>{if(!n&&page==='studio'&&!movie)showStep(0)})
 window.placeActions('studio');showStep(entry==='lab.html'||entry==='atlas.html'?0:1)
})()