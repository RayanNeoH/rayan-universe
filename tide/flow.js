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
  if(n===1){$('#prompt').textContent='顺着虚线，画一道弧';$('#hint').textContent='按住水面拖动，松手。轻点也可以。'}
  if(n===2&&playing){$('#prompt').textContent='点「暂停」定格水流';$('#hint').textContent='✓ 已落笔。让水流动一会儿再停。'}
  if(n===3){$('#prompt').textContent='点「'+pick.textContent+'」换颜色';$('#hint').textContent='✓ 已定格。也可以选其他色样。'}
  if(n===4){$('#prompt').textContent='点「预览作品」看成品';$('#hint').textContent='✓ 已选「'+Palettes[palette][0]+'」。不用下载也能看。'}
  $('#bypass').hidden=!n;$('#tools').hidden=!!n
  $('#tray').hidden=n===1||n===2
  save.hidden=!!n&&n!==4&&page==='studio'
  $('#gesture').hidden=n!==1
  if(n===1&&!matchMedia('(prefers-reduced-motion: reduce)').matches)$('#gesture animateMotion')?.beginElement?.()
  if(n&&!matchMedia('(prefers-reduced-motion: reduce)').matches)$('#direction').animate([{opacity:.55,transform:'translateY(4px)'},{opacity:1}],{duration:210})
  if(page==='studio')draw()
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
  const on=body.classList.toggle('toolOpen')
  $('#tools').setAttribute('aria-expanded',String(on))
  $('#tools').textContent=on?'收起画笔':'调整画笔'
  if(on)$('#brushInfo').scrollIntoView({block:'nearest'})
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