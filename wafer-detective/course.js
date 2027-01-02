'use strict';
const names=['材料','开关','晶圆','栅氧','沉积','光刻','刻蚀','掺杂','找平','互连','电测','封装']
const refs=[
 ['ASML · 芯片制造概览','https://www.asml.com/en/technology/all-about-microchips/how-microchips-are-made'],
 ['ASML · 六项关键工艺','https://www.asml.com/en/company/stories/2021/semiconductor-manufacturing-process-steps'],
 ['ASML · 量测与检测','https://www.asml.com/en/technology/lithography-principles/measuring-accuracy'],
 ['Computer History Museum · MOS 晶体管','https://www.computerhistory.org/siliconengine/metal-oxide-semiconductor-mos-transistor-demonstrated/'],
 ['NIST · 不合格率控制图','https://www.itl.nist.gov/div898/handbook/pmc/section3/pmc332.htm']]
const extra=[['晶粒 Die','晶圆上的一块独立电路区域，切割后得到裸晶粒。'],['源极与漏极 Source / Drain','开关两端。这里源极接地，漏极连输出。'],['沟道 Channel','栅极电场控制的导电路径。'],['良率 Yield','通过的单位数除以受检单位数。一个单位可以有多个缺陷。'],['缺陷密度 Defect density','平均每单位面积的缺陷数。本实验只计致命缺陷。'],['控制图 Control chart','对照稳定过程的预期波动范围，筛查值得调查的变化。'],['反事实 Counterfactual','同样条件下换一种处置会怎样。本项目用合成模型作比较。']]
const finished=new Set(),steps=Array(12).fill(0)
let chapter=0,wrong=false,hints=true,backView=false
function showInfo(html){$('info').innerHTML=html;$('sheet').showModal();$('sheet').scrollTop=0}
bind('close',()=>$('sheet').close())
function dictionary(){
 showInfo('<h2>随身词典</h2>'+[...syllabus.map(d=>d.slice(3,5)),...extra].map(([n,s])=>'<details><summary>'+n+'</summary>'+s+'</details>').join(''))
}
bind('terms',dictionary);bind('dict',dictionary)
function directory(){
 showInfo('<h2>工厂地图 · 已完成 '+finished.size+'/12</h2><p>可以单独体验任一章。跳章时从示范样片开始，'+Chip.note()+' 重做本章不撤销已完成记录。</p>'+names.map((s,i)=>btn('part'+i,(finished.has(i)?'✓ ':'')+(i+1)+' · '+syllabus[i][0])).join(''))
 names.forEach((_,i)=>bind('part'+i,()=>{$('sheet').close();visit(i)}))
}
bind('atlas',directory)
function restoreRoute(){
 const saved=Chip.read()
 for(const n of Chip.nodes){steps[n.i]=saved.at[n.id]||0;if(saved.done.includes(n.id))finished.add(n.i);else finished.delete(n.i)}
}
restoreRoute()
const directStart=!location.hash
if(directStart)steps[0]=0
function visit(i){
 chapter=i
 if(location.protocol!=='file:'){
  try{history.replaceState(null,'','#chapter'+(i+1))}catch{}
  if(!opening)Chip.save(i,steps[i],false)
 }
 wrong=false;backView=false;drawLesson();scrollTo(0,0)}
function source(i){return [...new Set([i<2?3:i===10?2:i===2||i===11?0:1,0])].map(j=>'<a target="_blank" rel="noreferrer" href="'+refs[j][1]+'">'+refs[j][0]+' ↗</a>').join(' · ')}
const caption=[
 '铜线传电，玻璃阻断电流。试着把同一路径接通和断开。',
 '栅极 G 是控制端。把漏极 D 的电压当作输出，源极 S 接地。',
 '硅棒 → 晶圆 → 晶粒。一个格子代表一颗裸芯片的位置。',
 '蓝灰色是 p 型硅。青色薄层是绝缘的二氧化硅。',
 '金色是导电多晶硅，青色是下方的栅绝缘层。',
 '紫色是临时的正胶。受光的部分在显影时溶掉。',
 '金色薄膜留下的中央条是栅。紫色保护帽用完要移除。',
 '黄色点表示注入的施主，深色 n⁺ 区为退火后的源漏。',
 '浅蓝色是层间绝缘膜，找平时要保护下方的金色栅条。',
 '金色表示导体，浅蓝表示绝缘体。各端子要独立引出。',
 '每格一颗。? 未测，1 是第一次测得高电平，× 失效，✓ 两测通过。',
 '器件构成电路，电路做在晶粒上。裸晶粒经过封装后可连接系统。'
]
function adjust(i,n){
 const zone=$('try')
 if(!n||backView||wrong||n!==syllabus[i][6].length)return
 const actions={
  1:['栅压低 · 0','栅压高 · 1'],
  8:['未磨','磨到目标','过度去除'],
  10:['未测','仅测 0','再测 1']
 }[i]
 if(!actions)return
 zone.innerHTML='<div>自己试 · 不改变过关记录</div>'+actions.map((x,j)=>btn('set'+j,x)).join('')+'<div id="live" aria-live="polite"></div>'
 actions.forEach((x,j)=>bind('set'+j,()=>{
  const v=i===1?j?1:2:i===8?j===1?2:1:j
  $('drawing').innerHTML=scene(i,v,i===8&&j===2)
  $('live').textContent=i===1?'输入 '+j+' → 输出 '+(1-j)+' · '+(j?'接通下拉路径':'电阻把电压拉高'):i===8?['高低落差仍在','平整且有绝缘覆盖','露出栅极，需报废或返工'][j]:'已发现 '+grade(j).filter(x=>x==='×').length+' 颗异常，完整通过 '+grade(j).filter(x=>x==='✓').length+' 颗'
  $('material').textContent='对照 · '+x
  $('response').textContent=['','电阻把输出拉高，开关闭合则把它拉低。','','','','','','','目标是在平整度和绝缘覆盖之间取得平衡。','','两项都通过才算本轮合格。'][i]
  actions.forEach((_,k)=>$('set'+k).setAttribute('aria-pressed',k===j))
 }))
}

function drawLesson(){
 $('memo').textContent=Chip.note()
 const fromKey=document.activeElement?.closest('#room')&&document.activeElement.matches(':focus-visible');let i=chapter,d=syllabus[i],n=steps[i],list=d[6],end=n===list.length,row=list[Math.min(n,list.length-1)],j=backView?0:n
 let controls=end?btn('nextLesson',i===11?'去测一片晶圆 →':'下一章 · '+names[i+1]+' →','main'):btn('apply',row[1],'main')+btn('alternative',row[2])
 if(!hints&&(i+n)%2&&!end)controls=btn('alternative',row[2])+btn('apply',row[1],'main')
 let msg=wrong?'观察反例 · '+row[4]:n?list[n-1][3]:''
 $('room').innerHTML='<div class="rail">'+names.map((s,k)=>'<button id="ch'+k+'" aria-label="第'+(k+1)+'章 '+s+'" aria-current="'+(i===k)+'">'+(finished.has(k)?'✓ ':k+1+' ')+s+'</button>').join('')+'</div><div class="breadcrumb">第 '+(i+1)+'/12 章　·　第 '+Math.min(n+1,list.length)+'/'+list.length+' 步　·　'+names[i]+' '+(end?'✓ 已完成':'')+'</div><h1>'+(i===0&&n===0?'造出你的第一颗芯片':d[0])+'</h1><p class="why">'+d[1]+'</p><div class="bench"><div class="instrument"><div class="serial">SILICON FILES　 /　'+names[i]+'　·　教学示意</div><div id="drawing">'+scene(i,j,wrong&&!backView)+'</div><div class="material" id="material">'+(backView?'本章开始时':wrong?'反例预演，样片未损坏':n?'已操作 · '+list[n-1][1]:'起点 · '+d[2])+'</div><div class="caption">'+caption[i]+'</div><div id="try"></div></div><div class="work"><div id="response" role="status">'+msg+'</div><h2>'+(end?(i===11?'接下来，为什么一片晶圆会有好坏之分？':syllabus[i+1][1]):row[0])+'</h2><div class="commands">'+controls+'</div><div class="minor">'+(end?'':btn('show','我不懂，带我做'))+btn('again','重做本章')+(n?btn('before',backView?'看操作后':'对比起点'):'')+'</div><div id="advice"></div></div></div><div class="under"><details><summary>'+d[3]+' · 点开看白话解释</summary>'+d[4]+'</details><details><summary>物理含义、简化和来源</summary>'+d[5]+'<p>这是传统平面 nMOS 教学片段，先用外接上拉电阻演示逻辑。工艺会循环，顺序随器件变化。</p>'+source(i)+'</details></div><div class="minor">'+(i?btn('prevLesson','← 上一章'):'')+btn('skipLesson','跳过本章')+btn('quiet',hints?'关闭高亮':'开启高亮')+'</div>'
 adjust(i,n)
 Chip.invitation(i)
  names.forEach((_,k)=>bind('ch'+k,()=>visit(k)))
 let active=end?'nextLesson':'apply'
 if(hints)$(active).classList.add('target');else if(!end)$('apply').classList.remove('main')
 if(wrong)$('response').classList.add('trouble')
 if(backView){$('response').textContent='正在对比本章起点。点「看操作后」返回。';$('before').classList.add('target')}
 if(end)bind('nextLesson',()=>i===11?enterLab(0):visit(i+1))
 else{
 bind('apply',()=>{wrong=backView=false;steps[i]++;if(steps[i]===list.length)finished.add(i);Chip.save(i,steps[i],steps[i]===list.length);drawLesson()})
 bind('alternative',()=>{wrong=true;backView=false;drawLesson()})
 bind('show',()=>{$('advice').textContent=d[4]+' 所以请点「'+row[1]+'」。';$('advice').scrollIntoView({block:'nearest'});$('apply').classList.add('target')})
 }
 if(n)bind('before',()=>{backView=!backView;drawLesson()})
 if(i)bind('prevLesson',()=>visit(i-1))
 bind('again',()=>{steps[i]=0;Chip.save(i,0,false);visit(i)})
 bind('skipLesson',()=>i===11?enterLab(0):visit(i+1))
 bind('quiet',()=>{hints=!hints;drawLesson()})
 if(fromKey)$(active).focus({preventScroll:true})
 if(n||wrong){let r=$(active).getBoundingClientRect();if(r.bottom>innerHeight-8||r.top<0)$(active).scrollIntoView({block:'center'})}
}
function enterLab(i){$('legacy').hidden=false;$('room').hidden=true;document.querySelector('.mast').hidden=true;openView(i);scrollTo(0,0)}
function home(){document.querySelector('.mast').hidden=false;$('room').hidden=false;$('legacy').hidden=true;visit(chapter)}
bind('home',home)
bind('free',()=>{showInfo('<h2>选择课后实验</h2><p>随时回课程。'+Chip.note()+'</p>'+tabs.map((s,i)=>btn('lab'+i,s+' →')).join(''));tabs.forEach((_,i)=>bind('lab'+i,()=>{$('sheet').close();enterLab(i)}))})
function briefing(i=view){
 const title=['先弄清楚一格代表什么','为什么大芯片更容易遇到缺陷？','先找证据，再决定是否调整'][i]
 const body=[
 '每个格子是一颗晶粒。要决定哪些值得封装，得先逐颗检查。点中央格，会看到两个致命缺陷，但只损失一颗晶粒。未测不代表合格。随后放大看看内部。',
 '每片晶圆大小相同。先保持缺陷密度不变，把每颗面积从 1 改为 2 cm²。看完整格变少、理论通过率下降。单片有运气成分，所以要再抽 100 片。图中红点为失效，青色通过。每柱一片，越高越好。',
 ['上一次良率较高，今天少了一些。我们要判断是否需要停下来调查。看蓝线，它画的是坏品占比，越高越差。和前 12 片比较，再用新样本验证。','失效看起来靠近边缘。外圈和中心格数不同，要比较各自失效比例。检查设备记录，再比较旁路与启用。','同一方向串起许多红点。比较斜带内外的比例，再让相同来料走不同搬运路线。','订单不同，受检总数也不同。先看各批失效比例有没有持续超限，再用独立仪表查证。横轴是批次，纵轴是坏品占比。控制限只是统计提醒，不是合格标准。','历史上两台设备总被一起换掉。检查热点后做交叉对照，看只换其中一台时结果跟着谁走。'][file]
 ][i]
 const demo=[
 '测中央 → 放大晶粒 → 选光刻。两个缺陷落在同一格，只计一颗坏品。',
 '点下方示范，将用种子 2027 的均匀场。先看 A=1 的理论良率 81.87%，接着点「面积翻倍」，再运行 100 片。',
 ['看基准 → 查记录 → 正常抽样波动 → 独立复抽 → 放行并监测。一次下降不足以证明故障。','测内外圈 → 查记录 → 边缘模块 → 启用与旁路 → 暂扣并调整。','测斜带 → 查记录 → 搬运接触 → 同批分流 → 暂扣并调整。','画 p 图 → 查记录 → 模块漂移 → 独立仪表复核 → 暂扣并调整。','测热点 → 查记录 → 暂猜 B2 → 交叉分流 → 确认后暂扣调整。'][file]
 ][i]
 showInfo('<h2>'+title+'</h2><p>'+body+'</p><details><summary>我不懂，逐步示范</summary>'+demo+(i===1?btn('demo','重置为示范参数'):'')+'</details>'+btn('begin','开始动手','main')+btn('solo','自由操作 · 跳过提示'))
 if(i===1)bind('demo',()=>{Object.assign(lab,{A:1,D:.2,edge:3,pattern:0,seed:2027});guide=true;sandbox();$('sheet').close();$('double').focus()})
 bind('begin',()=>{$('sheet').close();guide=true;if(i===2&&!solved)decide();else if(i===1)refresh();else if(!i)lesson()})
 bind('solo',()=>{$('sheet').close();guide=false;teach(0,0);paint()})
}
bind('brief',()=>briefing())

function route(){const m=/^#chapter([1-9]|1[0-2])$/.exec(location.hash);if(m)chapter=+m[1]-1;let i=['#fab','#lab','#cases'].indexOf(location.hash);if(i<0)home();else enterLab(i)}
let opening=directStart
window.onhashchange=route;route();opening=false
function syncRoute(){if(!Chip.available())return;restoreRoute();if($('legacy').hidden)drawLesson()}
window.addEventListener('pageshow',e=>{if(e.persisted)syncRoute()})
window.addEventListener('storage',e=>{if(e.key===Chip.key)syncRoute()})