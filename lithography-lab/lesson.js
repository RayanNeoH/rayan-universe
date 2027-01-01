'use strict'
const $=id=>document.getElementById(id),bind=(id,f)=>$(id).onclick=f,btn=(id,text,cls='')=>'<button id="'+id+'" class="'+cls+'">'+text+'</button>'
const chapters=[
['光与影','印出你的第一块电路','芯片上有大量重复的微小图案。逐条画太慢，能不能用一块模板，把一片图案同时复制过去？','掩模 Mask','掩模像一张有透明窗的底片。这里先用几何光影讲复制，后面才算衍射。1 nm 是十亿分之一米。',[
['先让光只照两条带。','放入双缝掩模','整面透光','挡住中间，两侧留下两条光带。','没有模板，整片都亮，无法区分线路。'],
['掩模上每条窗宽 800 nm，如何缩到 200 nm？','切到 4 倍缩小','原尺寸投影','投影倍率 1/4，窗宽变成 200 nm。关灯后影子会消失，怎样把它留下？','原尺寸依然是 800 nm。模板可以在较大尺度制作，再缩小投影。']]],
['正胶','让光留下痕迹','晶圆是加工芯片的圆片。上面已有一层待加工的膜，光照过却留不住影子。我们要把两条缝转进膜里。','正光刻胶 Positive resist','正胶受足够曝光后，更容易被显影液溶解。这里假定均匀厚度、垂直边壁和选择性刻蚀，剖面不按比例。',[
['先给薄膜加一层能感光的材料。','涂正胶','直接照裸膜','紫色临时层可以记录光。','这里的薄膜本身不感光，不能直接显影。'],
['把刚才的两道光投到胶上。','曝光','不曝光','亮区的胶变得容易溶解，厚度暂时没变。','暗处的胶仍会保留，下一步洗不出窗口。'],
['把受光的正胶溶掉。','显影','剥掉全部胶','胶上出现开口，下面的金色膜仍然完整。','没有保护区，下一步会整面刻掉。'],
['把开口复制到下层薄膜。','选择性刻蚀','直接去胶','开口下方的膜被移除，其他位置由胶保护。','先去胶会丢掉图案，膜还没有变化。'],
['临时保护层完成任务了。','去胶','留着胶','两条窗口已经转移到膜上。把它们再靠近些会怎样？','残胶可能妨碍后续成膜和接触。']]]
]
let chapter=0,guided=true,studio=false
const progress=Array(8).fill(0),done=new Set()
function diagram(i,s,bad){
 let v='<svg viewBox="0 0 360 220" role="img" aria-label="光路与晶圆剖面示意"><defs><linearGradient id="silver"><stop stop-color="#769aba"/><stop offset=".46" stop-color="#e4eaff"/><stop offset="1" stop-color="#827fac"/></linearGradient><linearGradient id="beam" x2="0" y2="1"><stop stop-color="#8157ff"/><stop offset="1" stop-color="#82eaff"/></linearGradient></defs>'
 function box(x,y,w,h,color){v+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+color+'"/>'}
 function txt(x,y,a){v+='<text x="'+x+'" y="'+y+'" text-anchor="middle">'+a+'</text>'}
 let silver='url(#silver)',blue='url(#beam)'
 if(!i){
  txt(180,18,'均匀入射光 ↓')
  box(36,26,288,23,'#7863d8')
  if(s){
   for(let [a,b] of [[36,48],[148,64],[276,48]])box(a,49,b,11,silver)
   for(let x of [84,212]){
    let l=s===2?180+(x-180)/4:x,r=l+(s===2?16:64)
    v+='<path d="M'+x+' 49h64V98L'+r+' 186H'+l+'L'+x+' 98Z" fill="'+blue+'" opacity=".84"/>'
   }
  }else box(36,49,288,137,blue)
  v+='<ellipse cx="180" cy="98" rx="158" ry="10" stroke="#badfff" fill="#94ddff32"/>'
  box(25,186,310,8,silver);txt(180,214,!s?'晶圆 · 整面受光':s===1?'1 : 1　/　窗宽 800 nm':'1 : 4　/　窗宽 200 nm')
 }else{
  let split=(y,h,color)=>{for(let [x,w] of [[20,68],[132,96],[272,68]])box(x,y,w,h,color)}
  box(20,158,320,38,silver)
  if(s>=4)split(129,29,'#d1904c');else box(20,129,320,29,'#d1904c')
  if(s&&s<5&&!(bad&&[2,3].includes(s))){
   if(s>=3)split(88,41,'#aa77d8');else box(20,88,320,41,'#aa77d8')
   if(s===2)for(let x of [88,228]){box(x,31,44,57,blue);box(x,88,44,41,'#9cf7ef')}
  }
  txt(180,20,bad&&[2,3].includes(s)?'保护已丢失':['裸膜','正胶覆盖','青色区域已受光','显影后 · 两处开口','刻蚀后 · 膜已断开','去胶后 · 图案保留'][s]);txt(180,216,'银色基底　 /　金色薄膜　 /　紫色胶')
 }
 return v+'</svg>'
}
function panel(s){$('content').innerHTML=s;$('modal').showModal();$('modal').scrollTop=0}
bind('close',()=>$('modal').close())
bind('book',()=>panel('<h2>随身词典</h2>'+chapters.map(d=>'<details><summary>'+d[3]+'</summary>'+d[4]+'</details>').join('')))
bind('menu',()=>{panel('<h2>光刻路线</h2>'+chapters.map((d,i)=>btn('part'+i,(done.has(i)?'✓ ':'')+(i+1)+'　'+d[1])).join(''));chapters.forEach((_,i)=>bind('part'+i,()=>{$('modal').close();visit(i)}))})
function visit(i){studio=false;chapter=i;$('studio').textContent='画室';render();scrollTo(0,0)}
function success(){progress[chapter]++;render()}
function render(bad=false){
 const keyboard=document.activeElement.matches(':focus-visible')&&document.activeElement.closest('#room')
 const i=chapter,d=chapters[i],s=progress[i],n=d[5].length,end=s===n,row=d[5][Math.min(s,n-1)]
 if(end)done.add(i)
 const last=i===chapters.length-1
 let action=end?btn('next',last?(window.workshop?'去自由画室 →':'从头复习'):'下一章 · '+chapters[i+1][0]+' →','hot'):btn('apply',row[1],guided?'hot':'')+btn('wrong',row[2])
 $('room').innerHTML='<div class="rail">'+chapters.map((a,j)=>btn('tab'+j,(done.has(j)?'✓ ':j+1+' ')+a[0])).join('')+'</div><div class="kicker">第 '+(i+1)+'/'+chapters.length+' 章　·　操作 '+Math.min(s+1,n)+'/'+n+'　'+(end?'✓ 完成':d[0])+'</div><h1>'+d[1]+'</h1><p>'+d[2]+'</p><div class="board"><div class="device"><div class="cap">LIGHTWRITER　/　'+(i<2?'光路示意 · 非等比例':'数值实验 · 晶圆尺度')+'</div><div id="image"></div><div id="reading"></div></div><div class="action"><div id="feedback" class="msg '+(bad?'warn':'')+'" role="status">'+(bad?'反例 · '+row[4]:s?d[5][s-1][3]:'')+'</div><h2>'+(end?(last?'完成本轮实验':chapters[i+1][1]):row[0])+'</h2><div id="adjust"></div><div class="buttons">'+action+'</div><div class="line">'+(end?'':btn('aid','我不懂，带我做'))+btn('reset','重学本章')+'</div><div id="explain"></div></div></div><div id="extra"></div><details><summary>'+d[3]+' · 原理与边界</summary>'+d[4]+'</details><div class="line">'+(i?btn('prev','上一章'):'')+btn('skip','跳过本章')+btn('guide',guided?'关闭提示':'恢复提示')+'</div>'
 chapters.forEach((_,j)=>{bind('tab'+j,()=>visit(j));$('tab'+j).dataset.step=done.has(j)?'✓':j+1;$('tab'+j).setAttribute('aria-pressed',i===j);$('tab'+j).setAttribute('aria-label','第 '+(j+1)+' 章 '+chapters[j][0])})
 if(i<2)$('image').innerHTML=diagram(i,s,bad)
 else setup(i,s,bad,end)
 const move=()=>last?(window.workshop?workshop():visit(0)):visit(i+1)
 if(end)bind('next',move)
 else{
  bind('apply',()=>i<2?success():operate(false));bind('wrong',()=>i<2?render(true):operate(true))
  bind('aid',()=>{$('explain').textContent=d[4]+' 现在点「'+row[1]+'」。';$('apply').classList.add('target');$('explain').scrollIntoView({block:'nearest'})})
 }
 if(i<2)$('reading').textContent=i?'银色基底上的金膜是目标，紫胶只是临时模板。':'空隙透光，挡板遮光。蓝紫仅为示意。'
 if(i===7&&end&&!registered)$('feedback').textContent='已检验上层线路。你跳过了套刻，回第 7 章后可再检查双层连接。'
 let active=$(end?'next':'apply');if(guided)active.classList.add('target')
 bind('reset',()=>{progress[i]=0;visit(i)});bind('skip',move);bind('guide',()=>{guided=!guided;render()})
 if(i)bind('prev',()=>visit(i-1))
 if(keyboard)active.focus({preventScroll:true})
 if(end){$('image').scrollIntoView({block:'nearest'})}else if(s||bad){let r=active.getBoundingClientRect();if(r.bottom>innerHeight||r.top<0)active.scrollIntoView({block:'end'})}
}
chapters.push(
['分辨','两条缝，怎么变成一条？','模板上明明有两条透光窗。光会绕过边缘扩散，邻近的亮区可能连成一片。试着压缩中间的暗缝。','衍射 Diffraction','波遇到边界后会向不同方向传播。下面在中央横线上数显影开口，亮区看起来分开也未必能印出两条缝。',[
['把两窗间的暗缝缩到 32 nm。','缩到 32 nm','保留 128 nm','同一曝光下，两处开口并成一处。怎样保住这条细暗缝？','宽暗缝还能分开两窗。试试把它缩小四倍。'],
['试用短波长系统恢复分离。','换用 EUV','保持 ArF','在这组光瞳和剂量下，两窗又分开了。为什么短波能带来更多细节？','现在中央仍超过显影阈值。短波长能让更多细节进入成像系统。']]],
['频谱','镜头收到了哪些细节？','把重复条纹想成一段节拍。越密的条纹，空间频率越高。镜头只能接收一定角度内的光，漏掉关键频率就只剩均匀亮度。','光瞳 Pupil','频谱中心是平均振幅，离中心越远代表变化越密。周期 256 nm 的基频是 1/256 ≈ 0.00391 cycles/nm。圆内才通过，圆外被滤除。',[
['先把圆形光瞳缩到只剩平均分量。','收至 NA 0.40','保持 NA 0.80','中心以外的一级亮点落在圆外，光强变得均匀。','此时一级频率仍在光瞳内，条纹尚可见。'],
['把左右一级亮点收进光瞳。','开至 NA 0.80','继续缩小','一级频率回来了，但边缘仍因更高次谐波缺失而变圆。','缩小只会挡掉更多成分。']]],
['调焦','为什么图案对了，胶却没打开？','镜头能收到细节，晶圆却可能偏离焦平面。先把单条窗对焦，再让胶得到足够曝光。','离焦 Defocus 与关键尺寸 CD','z 是晶圆偏离焦面的距离，不是焦距。相对剂量 D 乘光强 I，达到 0.4 即溶解。中心截面目标为 128 nm，课堂容差 ±16 nm。',[
['把晶圆移回焦面 z = 0。','回到焦面','偏离 +400 nm','光集中起来了，剂量仍不足，开口还没出现。','光强分布被离焦改变。先在最佳焦面检查剂量。'],
['把相对剂量调到 1，测量开口。','曝光 D = 1','过曝 D = 2.5','中心开口进入课堂容差。相邻结构和剂量都会影响尺寸。','剂量越大，边缘更多位置越过阈值，开口可能过宽。']]],
['光源','为什么要换掉整条光路？','更短的波长可以扩大通带，但材料也会改变对光的吸收。比较同一张模板在三种教学系统上的成像。','数值孔径 NA','NA=n sin θ，θ 为物方或像方对应光锥半角，此处用晶圆侧。Rayleigh 经验尺度 CD=k₁ λ₀/NA。k₁ 反映工艺，不是常数定律；这里只举 k₁=0.5 的例子。',[
['从汞灯切换到 ArF 准分子激光。','换 193 nm','保持 365 nm','相同模板下，DUV 改善了条纹分离。再试更短波长。','i-line 教学光瞳未能分开两窗。'],
['EUV 易被材料吸收。该选哪条光路？','真空与反射镜','普通透射透镜','EUV 使用等离子体光源、反射掩模和多层反射镜。下一步要让不同层对齐。','普通透镜和空气会强烈吸收 EUV，无法沿用这条透射光路。']]])
chapters.push(
['套刻','上一层的接点，在哪里？','一张图清楚还不够。新一层的接触孔必须落在下层目标焊盘上，碰到邻线还可能让两条电路短接。','套刻 Overlay','Δx 向右为正，Δy 向下为正。两块边长 128 nm 的焊盘中心相距 160 nm。64 nm 方孔与目标重叠至少 75% 且不碰邻盘才通过。按正面积交叠判断。教学几何约定，不是量产规格。',[
['拖动白框到左侧青色焊盘，再检测。','检测接触','试一次跨接','接触孔已落在目标上。还要把上下两端连成一条线。','白框同时覆盖两块焊盘。若填入金属，会把它们短接。']]],
['反向设计','为什么故意把模板画宽？','光学系统会改变边缘。先印一条和目标一样宽的连接线，再调模板，让显影结果更接近设计。','邻近效应修正 OPC','这里只优化一个线宽。IoU=开口与目标的交集像素数/并集像素数。假设开口理想填入导体，四邻接路径连通才算导通；忽略电阻、材料和可靠性。',[
['目标宽 112 nm。先用同宽模板试印。','记录原样印刷','试极窄模板','开口出现了，但端部和线宽都有偏差。现在提高重叠度。','窄线可能在中央断开。先恢复原尺寸建立基准。'],
['调模板宽度，兼顾导通与 IoU ≥ 73%。','检验我的线路','试过宽模板','你完成了掩模、显影、层间对准与布线检验。','继续加宽会侵占目标外的区域，覆盖更多不代表更准确。']]])
function start(){
 $('studio').hidden=false
 bind('studio',()=>studio?visit(chapter):workshop())
 if(location.hash==='#studio')workshop();else visit(/^#[1-8]$/.test(location.hash)?Number(location.hash[1])-1:0)
}
start()
window.addEventListener('hashchange',start)
