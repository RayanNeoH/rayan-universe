'use strict'
;(()=>{
 const coach=$('#coach'),sheet=$('#sheet'),artwork=$('#art')
 let lesson='',index=0,hot=null,run=0,inked=false,returnFromProof=false
 const nav=p=>'[data-page="'+p+'"]'
 const group=()=>palette===1?0:1
 const night=()=>$all('[data-pic]').find(b=>b.textContent.includes('星夜'))
 const firstPositive=()=>!!sign&&+$('#force').value>0
 const lessons={
  color:[
   [nav('gallery'),'点「流场图鉴」','暂时定格画布，去借一组颜色。'],
   ['[data-set="1"]','点「绘画」找一幅画','这里可以看四幅画，也能换到卫星图。'],
   [night,'点选《星夜》的缩略图','看完整画作里的深蓝与淡黄怎样排成色带。'],
   ['#compare summary','点「看五项差异」','条越短，这一项越接近。只比较外观，不判断水流。'],
   ['#compare .dist','哪一条最短？看完点「下一步」','这是两张图最接近的一项。数字越大，差异越大。'],
   ['#take','点「用这组颜色」','回到自己的画面，只改变配色。']
  ],
  atlas:[
   [nav('atlas'),'点「地球」','看看海水和空气里不同尺度的运动。'],
   ['.pin[data-level="7"]','点海里的 08 号圆点','这里介绍能横跨数十公里的海洋旋涡。'],
   ['#peek','点「查看『双涡织流』示例」','先看两张试算图，关掉示例后再来改速度。你的画不会被替换。'],
   ['#ratios summary','展开「改一改速度与尺度」','接下来改的是假设情景，不会改变你的画。'],
   ['.scenario input','改一改速度 U','速度增大时，惯性相对旋转更强，Ro 也会增大。']
  ],
  space:[
   [nav('space'),'点「太空」','从木星的风暴出发。'],
   ['[data-body="0"]','点星图上的「太阳」','准备看看太阳上的爆发与地球的关系。'],
   ['#plateZoom','点太阳照片放大观察','看看右上边缘的亮丝。关掉照片，再去追踪太阳活动。'],
   ['[data-weather="1"]','点「日冕物质抛射」','看哪些物质会和磁场一起出发。'],
   ['[data-weather="2"]','点「地磁暴」','看看这些扰动抵达地球后会怎样。']
  ],
  energy:[
   [nav('science'),'点「湍流实验室」','用同一幅画读数据，不必重开。'],
   ['#graphs summary','展开「看不同尺度的谱与通量」','第一张图按尺度分组，左边大，右边小。'],
   ['#what','选第一个量，读上面的谱','看曲线在哪儿最高。在二维水流里，这就是动能谱。'],
   ['#probe','拖动「波数 k」','让黑线从左往右移动，读出各个尺度的数值。']
  ],
  flux:[
   [nav('science'),'点「湍流实验室」','看看不同尺度之间怎样交换。'],
   ['#graphs summary','展开「看不同尺度的谱与通量」','第二张图显示转移或通量。'],
   ['#how','选「跨尺度通量」','正值流向小尺度，负值流向大尺度。'],
   ['#probe','拖动 k，观察第二张图','读黑线处的正负号。单次读数不足以证明级联。']
  ],
  model:[
   [nav('science'),'点「湍流实验室」','先看模型入口，现有作品会保留。'],
   ['#config > summary','展开「换模型或调整参数」','不同模型对应不同的流动机制。'],
   ['#model','打开模型列表，看看四种选择','选择其他模型会重开。只想了解入口，可保持原样并点「完成」。']
  ]
 }
 function free(){}
 function clearHot(){
  if(hot){hot.classList.remove('spot');if(hot===artwork)hot.setAttribute('aria-describedby','lead');else hot.removeAttribute('aria-describedby')}
  hot=null
  dismissGuide()
 }
 function exit(message=''){
  if(!lesson)return
  ++run;clearHot();lesson='';inked=false
  coach.hidden=true;document.body.classList.remove('teaching')
  document.documentElement.style.removeProperty('--rail')
  if(!$('#lab').hidden)draw()
  if(message)note(message)
 }
 function startLesson(id){
  exit();free();clearNote()
  if(movie||replay){note('请先完成录像或回放，再从帮助开启引导。');return}
  if(solo)$('#focus').click()
  if(page!=='studio')navigate('studio')
  window.openRooms(true);lesson=id;index=0;coach.hidden=false;document.body.classList.add('teaching')
  display()
 }
 function locate(focus=true){
  if(!lesson||!hot||sheet.open)return
  const height=coach.offsetHeight
  document.documentElement.style.setProperty('--rail',height+'px')
  if(!$('#lab').hidden)draw()
  if(focus)hot.focus({preventScroll:true})
  const top=height+13,bottom=innerHeight-12
  const r=hot.getBoundingClientRect()
  if(r.top<top||r.bottom>bottom-44){
   const delta=r.top-top-Math.max(0,(bottom-top-r.height)/2)
   window.scrollBy(0,delta)
  }
 }
 function display(){
  clearHot();inked=false;clearNote()
  const sequence=++run
  const all=lessons[lesson]
  if(!all)return
  let [target,verb,why]=all[index]
  const last=index===all.length-1
  if(target==='#compare summary'&&$('#compare')?.open)verb='分项已展开，点「下一步」'
  if(target==='#graphs summary'&&$('#graphs')?.open)verb='图表已展开，点「下一步」'
  if(target==='#config > summary'&&$('#config').open)verb='参数已展开，点「下一步」'
  if(target==='#ratios summary'&&$('#ratios')?.open)verb='试算已展开，点「下一步」'
  const selected=(target==='#what'&&$('#what')?.value==='e')||(target==='#how'&&$('#how')?.value==='p')
  if(selected)verb=target==='#what'?'已选第一项，点「下一步」':'已选通量，点「下一步」'
  if(target==='#compare .dist'&&$('#compare .dist')){
   const bars=$all('#compare .dist small')
   const best=bars.sort((a,b)=>Number(a.textContent)-Number(b.textContent))[0]
   if(best)why='「'+best.previousElementSibling.previousElementSibling.textContent+'」差异最小。这里只比较外观。'
  }
  if(lesson==='energy'&&index===2)why=theory[settings.model][2]+'的谱峰标出该量最集中的波数带。'
  $('#progress').textContent=(index+1)+' / '+all.length
  $('#action').textContent=verb
  $('#reason').textContent=why
  $('#prevStep').disabled=index===0
  $('#nextStep').textContent=(last&&lesson==='model')?'完成':(selected||verb.includes('下一步'))?'下一步':'跳过这步'
  let tries=0
  function find(){
   if(sequence!==run)return
   if(lesson==='color'&&index===2&&!night()&&$('[data-set="1"]'))gallery(1)
   let el=typeof target==='function'?target():$(target)
   if(!el||!el.getClientRects().length){
    if(++tries<45){setTimeout(find,45);return}
    $('#action').textContent='找不到这一步？';$('#reason').textContent='点「上一步」重试，或跳过这一步继续。';return
   }
   if(el.matches('.dist'))el.tabIndex=-1
   hot=el;hot.classList.add('spot');hot.setAttribute('aria-describedby','lessonText')
   if(el===artwork){
    $('#gesture').hidden=false
    $('#gesture animateMotion')?.beginElement?.()
   }
   locate()
  }
  requestAnimationFrame(find)
 }
 function position(i){
  const id=lesson;if(!id)return
  const n=lessons[id].length
  if(i>=n){exit(id==='draw'?'可以自由创作了。需要时点「？ 帮助」。':'练习结束，可以继续探索。');return}
  index=Math.max(0,i)
  if(index===0&&page!=='studio'){moving=true;navigate('studio');window.openRooms(true);moving=false}
  if(index>0&&id!=='draw'){
   const p=id==='color'?'gallery':id==='atlas'?'atlas':lesson==='space'?'space':'science'
   if(page!==p){moving=true;navigate(p);moving=false}
   if(index>=2){
    if(id==='color'&&index===4&&$('#compare'))$('#compare').open=true
    if(id==='space'&&$('#planet')&&!$('#weather'))station(0)
    if(id==='atlas'&&$('#insight')&&depth!==7)visit(7)
    if(id==='model')$('#config').open=true
    if((id==='flux'||id==='energy')&&$('#graphs'))$('#graphs').open=true
    if(id==='atlas'&&index===4&&$('#ratios'))$('#ratios').open=true
   }
  }
  display()
 }
 let moving=false
 const advance=()=>position(index+1)
 $('#prevStep').onclick=()=>position(index-1)
 $('#nextStep').onclick=advance
 $('#leave').onclick=()=>exit('已退出引导，画面已保留。')
 window.addEventListener('atelier-new',()=>{free();exit()})
 window.addEventListener('atelier-room',({detail:p})=>{
  free()
  if(!lesson||moving)return
  if(index===0&&lesson!=='draw'&&p===(lesson==='color'?'gallery':lesson==='atlas'?'atlas':lesson==='space'?'space':'science')){
   const sequence=run
   queueMicrotask(()=>{if(run===sequence)advance()})
  }else if(lesson==='color'&&index>=3&&p==='studio'&&palette===6)exit()
  else exit('已切换页面，可从帮助重开引导。')
 })
 document.addEventListener('click',e=>{
  const b=e.target.closest('button,summary');if(!b)return
  if(b.matches('#pause,#save,#focus,#palettes button,[data-sign],#reset,#shuffle,#replay'))free()
  if(!lesson||sheet.open||b.closest('#coach,#invite'))return
  if(b.id==='focus'){exit();return}
  if(lesson==='draw'){
   if(index===1&&b.id==='pause'){if(!playing)advance();else display()}
   else if(index===2&&b.closest('#palettes'))advance()
   else if(index===1&&b.id==='step')display()
  }else if(lesson==='color'){
   if(b.matches('[data-set]')){if(b.dataset.set==='1')position(2);else position(1)}
   else if(b.matches('[data-pic]')){if(b===night())position(3);else position(2)}
  }else if(lesson==='space'){
   if(b.matches('[data-body]'))position(b.dataset.body==='0'?2:1)
   if(b.matches('[data-weather]')){if(b.dataset.weather==='2'&&index===4)exit();else position(b.dataset.weather==='1'?4:3)}
  }else if(lesson==='atlas'&&b.matches('[data-level],.prev,.next')){
   position(depth===7?2:1)
  }
 })
 document.addEventListener('toggle',e=>{
  if(!lesson||!e.target.matches('details'))return
  const id=e.target.id
  const step=id==='compare'&&lesson==='color'?3:(id==='ratios'&&lesson==='atlas')?3:(id==='graphs'&&['energy','flux'].includes(lesson)||id==='config'&&lesson==='model')?1:-1
  if(step<0)return
  if(index===step&&e.target.open)advance()
  else if(index>step&&!e.target.open)position(step)
 },true)
 document.addEventListener('change',e=>{
  if(index===2&&((lesson==='flux'&&e.target.id==='how')||(lesson==='energy'&&e.target.id==='what'))){
   if(e.target.value===(lesson==='flux'?'p':'e'))advance();else display()
  }
 })
 document.addEventListener('input',e=>{
  if(index!==(lesson==='atlas'?4:3))return
  if(e.target.id==='probe'&&['energy','flux'].includes(lesson))exit('看黑线旁的读数，继续拖动可比较其他尺度。')
  else if(lesson==='atlas'&&e.target.matches('.scenario input')&&e.target.validity.valid&&e.target.value)exit('下方的比值已更新。画布没有改变。')
 })
 sheet.addEventListener('close',()=>{if(!lesson)return
  if(lesson==='atlas'&&index===2&&$('#sheetTitle').textContent.endsWith('双涡织流'))advance()
  else if(lesson==='space'&&index===2&&$('#sheetTitle').textContent==='太阳')advance()
  else display()
 })
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&lesson&&!sheet.open){e.preventDefault();exit('已退出引导。')}
 })
 let resizing
 window.addEventListener('resize',()=>{clearTimeout(resizing);resizing=setTimeout(()=>locate(false),100)})
 $('#againHelp').onclick=()=>$('#help').click()
 document.addEventListener('keydown',event=>{
  if(event.key==='?'&&!sheet.open&&!event.target.matches('input,textarea,select'))$('#help').click()
 })
 $('#help').onclick=()=>{
  window.stopIntro?.()
  free();exit()
  const prior=playing
  let chosen=''
  show('想学哪一步？',`<button data-ask="home" class="ink">问问潮生 · 离线答疑</button> <button class="ink" data-lesson="draw">重播 · 画一张海　→</button>
  <p>在当前作品上练习。不会自动清空画面或下载文件。</p>
  <details id="learnMore"><summary>深入探索 · 分主题练习</summary><div id="topics"><button data-lesson="color">借用《星夜》的颜色</button><button data-lesson="atlas">探索海洋里的旋涡</button>
  <button data-lesson="space">追踪一场太阳风暴</button><button data-lesson="energy">看懂能谱的高低</button><button data-lesson="flux">读出通量的方向</button><button data-lesson="model">找到更换模型的入口</button></div></details>
  <details><summary>键盘操作与保存记录</summary><p>按 ? 打开帮助。Tab 选择，回车操作，Esc 退出。水面上用方向键移动笔尖，回车落笔，空格暂停。保存作品中可下载实验记录，使用「打开实验记录」恢复。刷新会清空当前画面。</p></details><button id="read" class="plain">科学手册与参考文献 →</button><p><a href="../index.html" style="color:#005953">← 返回 Rayan’s Universe</a>　离开前请先保存作品。</p>`)
  if(page!=='studio'){
   const button=$('[data-lesson=draw]')
   button.dataset.lesson='here';button.textContent='重播 · '+(page==='science'?'湍流实验室':'流场图鉴')+'入门 →'
   $('#learnMore').hidden=true
   $('#inside p').textContent=page==='science'?'在当前实验上练习，保留初始条件和笔触。':'从当前画面开始比较。借色是可选操作。'
  }
  $('#read').onclick=manualPage
  $all('[data-lesson]').forEach(b=>b.onclick=()=>{chosen=b.dataset.lesson;sheet.close()})
  sheet.addEventListener('close',()=>{if(prior)play(true);if(chosen==='here')window.startIntro();else if(chosen==='draw')window.beginFlow();else if(chosen)startLesson(chosen)},{once:true})
 }
})()