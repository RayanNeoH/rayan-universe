const by=k=>document.getElementById(k),nn=Chip.nodes,idx=n=>String(n.i+1).padStart(2,'0')
let memory,current
function render(){
 memory=Chip.read()
 let last=nn.find(n=>n.id===memory.last),start=last||nn[0]
 if(last&&memory.at[last.id]===syllabus[last.i][6].length)start=nn.slice(last.i+1).concat(nn).find(n=>!memory.done.includes(n.id))||last
 by('resume').textContent=(last?memory.done.length===nn.length?'回顾':'继续学习':'开始学习')+' · '+idx(start)+' '+start.label+' →'
 by('resume').href=Chip.url(start)
 by('count').textContent='主线完成 '+memory.done.length+' / '+nn.length
 by('note').textContent=Chip.available()?Chip.note():'跨页进度不可用。文件模式或禁存储时，返回原章从头开始。'
 by('clear').hidden=!Chip.available()
 by('steps').innerHTML=nn.map(n=>'<button id="station'+n.i+'"><b>'+idx(n)+'</b>'+n.label+'<em>'+(memory.done.includes(n.id)?'✓':n.branch?'＋':'')+'</em></button>').join('')
 for(let n of nn)by('station'+n.i).onclick=()=>select(n,true)
 by('games').innerHTML=['wafer-detective',...nn.filter(n=>n.branch).map(n=>n.branch.work)].map((id,j)=>'<a href="../'+catalog.get(id).src+'">'+catalog.get(id).title+' ↗<small>'+['主线 · 从开关到封装，另有良率沙盒和五案','选做 · 从光影到对准，亲手印线路','选做 · 量台阶、调转速、追踪晶圆边缘'][j]+'</small></a>').join('')
 select(start)
}
function select(n,jump=false){
 current=n
 nn.forEach(m=>by('station'+m.i).setAttribute('aria-pressed',String(m===n)))
 let b=n.branch
 by('view').innerHTML='<div class="tag">第 '+(n.i+1)+' 章　/　'+n.label+(memory.done.includes(n.id)?'　✓ 已完成':'')+'</div>'+sketch(n.i)+'<h2>'+n.q+'</h2><p>'+n.why+'</p><a id="enter" class="start" href="'+Chip.url(n)+'">进入第 '+(n.i+1)+' 章 →</a><p class="next">'+n.next+'</p>'+(b?'<a class="branch" href="../'+catalog.get(b.work).src+'">选做 · '+catalog.get(b.work).title+' →</a>':'')
 if(jump){if(innerWidth<760)by('view').scrollIntoView({block:'start'});if(by('station'+n.i).matches(':focus-visible'))by('enter').focus({preventScroll:true})}
}
function sketch(i){
 let rect=(x,y,w,h,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>',s='',c='#fea972',a='#6deadb'
 if(i<3){
 s='<ellipse cx="160" cy="60" rx="112" ry="51" fill="#2f6d92" stroke="#95eafa"/>'
 for(let x=-6;x<=6;x++)for(let y=-3;y<=3;y++)if((x/6)**2+(y/3)**2<1)s+=rect(153+17*x,54+14*y,15,12,i===2&&x===1&&y===0?c:'#143951')
 }else{
 s=rect(32,75,256,32,'#436989')+rect(32,69,256,6,a)
 if(i>=4)s+=i<6?rect(32,49,256,20,c):rect(133,49,54,20,c)
 if(i===5)s+=rect(133,35,54,14,'#c6a5ff')
 if(i>=7)s+=rect(60,75,73,14,'#3fbcb2')+rect(187,75,73,14,'#3fbcb2')
 if(i>=8)s+=rect(32,36,101,33,'#75aace')+rect(187,36,101,33,'#75aace')+rect(133,36,54,13,'#75aace')
 if(i>=9)for(let x of [91,155,219])s+=rect(x,22,10,x===155?27:53,c)+rect(x-14,16,38,7,c)
 if(i===10)for(let x of [91,155,219])s+=rect(x+3,0,4,16,'#fff')
 if(i===11)s+='<rect x="13" y="6" width="294" height="109" rx="12" stroke="#7be3ea" stroke-width="4" fill="none"/>'
 }
 return '<svg viewBox="0 0 320 120" aria-hidden="true">'+s+'</svg><small>'+(i<3?'晶圆 · 俯视定位':'器件截面 · 层次示意')+' / 非等比例</small>'
}
by('clear').onclick=()=>by('confirm').showModal()
by('cancel').onclick=()=>by('confirm').close()
by('erase').onclick=()=>{by('confirm').close();if(Chip.clear()){render();by('resume').focus()}else by('note').textContent='浏览器拒绝删除，请在站点设置中核对。'}
render()
window.addEventListener('pageshow',e=>{if(e.persisted)render()})
window.addEventListener('storage',e=>{if(e.key===Chip.key)render()})
by('lineart').innerHTML='<svg viewBox="0 0 380 84"><defs><linearGradient id="shine" x2="1" y2=".8"><stop stop-color="#fdba88"/><stop offset=".4" stop-color="#93f7ff"/><stop offset="1" stop-color="#336592"/></linearGradient><pattern id="chip" width="9" height="9" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#173557" opacity=".7"/></pattern></defs><g transform="rotate(-16 60 42)"><ellipse cx="60" cy="45" rx="55" ry="29" fill="#264969"/><ellipse cx="60" cy="41" rx="55" ry="29" fill="url(#shine)"/><ellipse cx="60" cy="41" rx="53" ry="27" fill="url(#chip)"/></g><path stroke="#a3ede6" stroke-dasharray="3 4" d="M89 39H338"/><g transform="translate(146 8)"><path fill="#316380" d="M0 37H88V60H0Z"/><path stroke="#8afbea" stroke-width="6" d="M0 40H30M58 40H88"/><path stroke="#eafeee" stroke-width="3" d="M30 35H58"/><path stroke="#ffb385" stroke-width="13" d="M30 26H58"/><path fill="none" stroke="#ffcc99" stroke-width="4" d="M12 36V8H0M44 22V3M76 36V8H88"/></g><g transform="translate(291 16)"><rect width="68" height="52" rx="6" fill="#325378" stroke="#9acadc"/><rect x="8" y="7" width="52" height="38" rx="3" fill="#0a1929"/><path stroke="#f0b283" stroke-width="10" stroke-dasharray="4 4" d="M4 -5H66M4 57H66"/><text x="19" y="31" fill="#a4f9ee" font-size="13">IC 01</text></g></svg>'
