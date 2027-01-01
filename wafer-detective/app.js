'use strict';
const $=id=>document.getElementById(id),map=$('map'),c=map.getContext('2d'),tabs=['初入工厂','良率沙盒','工艺侦探'],pct=x=>(100*x).toFixed(2)+'%'
const btn=(id,s,cls='')=>'<button id="'+id+'" class="'+cls+'">'+s+'</button>'
const bind=(id,fn)=>$(id).onclick=fn
let view=0,wafer,sel,stage=0,guide=true,measured=new Set(),zoom=false
function paint(){
 const {side,all,edge}=wafer
 c.resetTransform();c.clearRect(0,0,1080,1080);c.translate(540,540)
 for(let k=0;k<180;k++){c.rotate(Math.PI/90);c.fillStyle=k%5?'#5a717c':'#d8dfdd';c.fillRect(498,0,k%5?6:15,2)}
 c.save();c.beginPath();c.arc(0,0,465,0,7);c.clip()
 const g=c.createConicGradient(-.6,0,0)
 ;['#89c2c9','#6b78ad','#f3c6ad','#aee4d9','#37566c','#a2a3da','#e1f7e6','#6794aa','#e6b78f','#a38bca','#89c2c9'].forEach((x,i)=>g.addColorStop(i/10,x))
 c.fillStyle='#293643';c.fillRect(-466,-466,932,932)
 const w=side*3.1-2
 for(const d of all){
  let x=d.x*3.1-w/2,y=d.y*3.1-w/2,seen=view||measured.has(d.id)
  c.fillStyle=g;c.fillRect(x,y,w,w)
  c.fillStyle=d.kind==='ok'?(seen?(d.count?'#d63712':'#05414a9c'):'#132d4940'):'#152330c9';c.fillRect(x,y,w,w)
  c.fillStyle='#ffffff3b';c.fillRect(x+2,y+2,w*.32,w*.65);c.fillRect(x+w*.45,y+2,w*.45,w*.16)
  c.fillStyle='#0f2b463d';c.fillRect(x+w*.45,y+w*.3,w*.45,w*.48)
  if(d.kind==='ok'&&seen&&d.count){c.fillStyle='#fff5d1';c.beginPath();c.arc(x+w/2,y+w/2,w*.18,0,7);c.fill()}
 }
 let sheen=c.createLinearGradient(-430,-140,430,140)
 ;['#080e2b42','#ffffff08','#eaffff3b','#ffffff00','#05153a22'].forEach((v,i)=>sheen.addColorStop(i/4,v))
 c.fillStyle=sheen;c.fillRect(-465,-465,930,930)
 c.restore()
 for(let r of [465,465-3.1*edge]){c.strokeStyle='#edf8ffbc';c.lineWidth=r===465?4:1;c.beginPath();c.arc(0,0,r,0,7);c.stroke()}
 let x=sel.x*3.1,y=sel.y*3.1
 for(let [color,l] of [['#122332',10],['#fff',5]]){c.strokeStyle=color;c.lineWidth=l;c.strokeRect(x-w/2-3,y-w/2-3,w+6,w+6)}
 if(!view&&stage===0&&guide){c.strokeStyle='#ffab54';c.lineWidth=7;c.beginPath();c.arc(x,y,68,0,7);c.stroke()}
 $('serial').textContent='Ø 300 mm';$('status').textContent='DIE  '+sel.i+' / '+sel.j
}
function inspect(d){
 if(!d){$('read').textContent='外圈是切边或禁布区，请点内圈完整晶粒。';return}
 sel=d
 if(!view){measured.add(d.id);if(stage===0)stage=1;lesson()}
 else analyze()
 paint()
 $('read').innerHTML='<b>'+ (d.count?'<span class="red">● 失效</span>':'✓ 通过')+'</b>　致命缺陷 '+d.count+' 个<br>中心 ('+d.x.toFixed(1)+', '+(-d.y).toFixed(1)+') mm'+(view?' · λ '+d.lambda.toFixed(3):'')+'<div class="micro">'+(d.count?'致命缺陷　'+'✕ '.repeat(Math.min(8,d.count))+(d.count>8?'…':'')+' → 1 颗失效':'未命中致命缺陷 · 教学判据')+'</div>'
 if(!view&&guide&&stage===1&&innerWidth<=780&&!map.matches(':focus-visible'))$('zoom').scrollIntoView({block:'center'})
}
map.onclick=e=>{let r=map.getBoundingClientRect(),coord=u=>Math.round((u/r.width-.5)*1080/3.1/wafer.side)
 inspect(wafer.dies.find(d=>d.i===coord(e.clientX-r.left)&&d.j===coord(e.clientY-r.top)))}
map.onkeydown=e=>{let dir={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0],Enter:[0,0],' ':[0,0]}[e.key]
 if(dir){e.preventDefault();inspect(wafer.dies.find(d=>d.i===sel.i+dir[0]&&d.j===sel.j+dir[1]))}}
function teach(step,total,message,target){
 document.querySelectorAll('.target').forEach(x=>x.classList.remove('target'));$('coach').innerHTML=''
 if(!guide||step>=total)return
 $('coach').innerHTML='<b>'+(step+1)+'/'+total+'</b><span>'+message+'</span>'+btn('skip','跳过')
 $(target).classList.add('target');
 if(innerWidth<=780&&target!=='map'&&step>0){
  let r=$(target).getBoundingClientRect()
  if(r.bottom>innerHeight-12||r.top<90)$(target).scrollIntoView({block:'center'})
 }
 bind('skip',()=>{guide=false;teach(0,0);paint()})
}
const ops=['沉积','光刻','刻蚀','注入','CMP','检测'],facts=['在表面形成一层薄膜，材料可以绝缘或导电。','用光把图案转移到光刻胶上，留下选择性保护。','选择性移除暴露材料，形成沟槽或孔。','把掺杂离子引入选定区域，改变导电特性。','化学机械平坦化，减少起伏以利后续对准和成膜。','检查图形、膜厚或电性能。检测本身也可能漏检。']
function lesson(){
 let passed=wafer.dies.filter(d=>measured.has(d.id)&&!d.count).length
 $('panel').innerHTML='<h2>从晶圆到晶粒</h2>一片硅圆片上，重复排列着 '+wafer.dies.length+' 个可用位置。每格是一颗待切割的晶粒（die）。<div class="note">通过 '+passed+'　失效 '+(measured.size-passed)+'　未测 '+(wafer.dies.length-measured.size)+'</div><p>银彩代表未测。橙红带点代表失效。一次测量可能发现多个致命缺陷，但只算一颗坏晶粒。</p>'+btn('zoom','放大晶粒 · 看内部','main')+'<div id="inside"></div>'
 bind('zoom',()=>{zoom=true;if(stage<2)stage=2;lesson();$('zoom').scrollIntoView({block:'center'})})
 if(zoom){
 $('inside').innerHTML='<svg viewBox="0 0 350 146" role="img" aria-label="晶体管示意与多层互连"><path fill="#90bacc" d="M0 90h350v56H0z"/><path fill="#286980" d="M38 90h70v23H38zM157 90h70v23h-70z"/><path fill="#202f43" d="M104 68h57v19h-57z"/><path fill="none" stroke="#c47845" stroke-width="12" d="M67 90V20h120M192 90V51h60V20h94"/><text x="206" y="42">互连</text><text x="101" y="61">栅极</text><text x="76" y="135">硅衬底 · 结构示意，非等比例</text></svg><p>栅极控制沟道通断，金属互连把晶体管连成电路。</p><h3>工艺放大镜</h3><div class="row">'+ops.map((v,i)=>btn('op'+i,v)).join('')+'</div><div id="layer"></div><p id="fact">选一道工艺。真实流程会多次循环，顺序随产品而变。</p>'
 ops.forEach((_,i)=>bind('op'+i,()=>{
 const sketch=[
 '<path fill="#67d6b9" d="M10 46H330V60H10Z"/>',
 '<path fill="#ffc46b" d="M40 28h85v32H40zM210 28h85v32h-85z"/><path stroke="#fff" stroke-width="4" d="M150 5v41m18-41v41m18-41v41"/>',
 '<path fill="#202f3a" d="M120 59h90v22h-90z"/><path stroke="#ffa476" d="M134 20l26 37m24-37-16 37"/>',
 Array.from({length:14},(_,k)=>'<circle fill="#ff9965" cx="'+(65+k*15)+'" cy="'+(68+9*Math.sin(k))+'" r="4"/>').join(''),
 '<path fill="#c1dbd7" d="M65 21h218v37H65z"/><path stroke="#ffab65" stroke-width="4" d="M33 59H305"/>',
 '<path stroke="#ff9967" stroke-width="4" d="M100 5l25 54m110-54-25 54"/><circle cx="125" cy="60" r="6"/><circle cx="210" cy="60" r="6"/>'
 ]
 $('layer').innerHTML='<svg viewBox="0 0 340 96" aria-label="'+ops[i]+'示意"><rect width="340" height="96" rx="10" fill="#202f3a"/><path fill="#7a9aa9" d="M10 60h320v26H10z"/>'+sketch[i]+'</svg>'
 ops.forEach((_,j)=>$('op'+j).setAttribute('aria-pressed',i===j))
 $('fact').textContent=facts[i]+' 真实流程会反复循环。';stage=3;teach(3,3);if($('tab1')&&!$('go')){$('inside').insertAdjacentHTML('beforeend',btn('go','进入良率沙盒 →','main'));bind('go',()=>openView(1))}}))
 }
 teach(stage,3,['点晶圆内格，测一颗。','点「放大晶粒」，看看里面有什么。','点「光刻」或其他工艺，了解它的作用。'][stage],['map','zoom','op1'][stage])
}
function openView(v){
 $('nav').setAttribute('aria-label','切换实验');
 view=v;guide=true;$('more').innerHTML='';$('read').textContent='点中央或其他格子测量 · 方向键也可移动探针'
 $('nav').innerHTML=tabs.map((s,i)=>btn('tab'+i,'<span>0'+(i+1)+'</span> '+s)).join('')
 tabs.forEach((_,i)=>{$('tab'+i).setAttribute('aria-pressed',i===v);bind('tab'+i,()=>{if(i!==v){openView(i);scrollTo(0,0)}})})
 $('mission').innerHTML='<h1>能切出几颗好芯片？</h1>'
 if(!v){wafer=grid(2.25,4);sel=wafer.dies.find(d=>!d.i&&!d.j);wafer.dies.forEach(d=>d.count=d===sel?2:(d.id*31%13<3?1:0));lesson();paint()}
 else if(v===1)sandbox();else cases()
 briefing(v)
}
bind('help',()=>{if(view===0){stage=0;zoom=false}if(view===2){guide=true;if(solved){cases()}else decide();briefing(2)}else openView(view);scrollTo(0,0)})

const lab={A:1,D:.2,edge:3,pattern:0,seed:2027}
let progress=0
function analyze(){if(view===2&&solved)$('serial').textContent='REVIEW'}
function sandbox(){
 progress=0;$('mission').innerHTML='<h1>芯片大一倍，良率会怎样？</h1>'
 $('panel').innerHTML='<div id="stats"></div><button id="double">面积翻倍 · 1 → 2 cm²</button><div id="controls">'+[['A','面积 A · cm²',.5,4,.25],['D','基础密度 D₀ · cm⁻²',0,2,.05],['edge','边缘排除 · mm',0,20,1]].map(([k,s,min,max,step])=>'<label>'+s+'　<b id="out'+k+'"></b><input id="'+k+'" type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+lab[k]+'"></label>').join('')+'</div><label>缺陷分布　<select id="pattern"><option>均匀随机</option><option>边缘环 ×5</option><option>斜划痕 ×15</option><option>局部热点 ×10</option></select></label><div class="row"><label>种子 <input id="seed" type="number" min="0" max="999999" value="'+lab.seed+'"></label>'+btn('fresh','换一批')+'</div>'+btn('hundred','重复模拟 100 片','main')+'<div id="samples"></div>'
 bind('double',()=>{lab.A=2;$('A').value=2;progress=1;refresh()});$('pattern').selectedIndex=lab.pattern
 for(let k of ['A','D','edge'])$(k).oninput=()=>{lab[k]=+$(k).value;if(progress===0)progress++;refresh()}
 $('pattern').onchange=()=>{lab.pattern=$('pattern').selectedIndex;refresh()}
 $('seed').onchange=()=>{lab.seed=Math.round(Math.min(999999,Math.max(0,+$('seed').value||0)));refresh()}
 bind('fresh',()=>{lab.seed=(lab.seed+101)%1000000;refresh()})
 bind('hundred',()=>{
  progress=2;teach(2,2)
  const {ys,avg,sd}=repeat(lab)
  $('samples').innerHTML='<b>平均 '+pct(avg)+'　样本标准差 '+(100*sd).toFixed(2)+' 个百分点</b><svg viewBox="0 0 400 100" aria-label="一百片模拟良率，橙线为理论期望">'+ys.map((y,i)=>'<rect x="'+4*i+'" y="'+100*(1-y)+'" width="3" height="'+100*y+'" fill="#177979"/>').join('')+'<path d="M0 '+100*(1-wafer.expected)+'h400" stroke="#ef7332" stroke-width="3"/></svg>每柱一片，纵轴 0–100%，橙线为期望。种子从当前起连续取 100 个。'
  if($('tab2')){$('samples').insertAdjacentHTML('beforeend',btn('solve','带着证据破案 →'));bind('solve',()=>openView(2))}
 })
 $('more').innerHTML='<details><summary>为什么面积也会影响良率？ · 公式与假设</summary>独立、均匀分布时，致命缺陷数 N 服从 Poisson 分布。P(N=k)=exp(−λ)λᵏ/k!，λ=A D₀。一处就足以致废，故通过概率 Y=P(N=0)=exp(−A D₀)。A=1 或 2 cm²、D₀=0.2 cm⁻² 时，分别为 0.81873 与 0.67032。<p>非均匀场 λᵢ=∫晶粒 D(x,y)dA ≈ A D(中心)。边缘环半径超过 115 mm，热点半径 44 mm，斜带按纵向偏差小于 10 mm。倍率增加局部密度，未固定总缺陷数。各格通过概率 exp(−λᵢ)，取算术平均得期望良率。</p>方形晶粒，忽略切割道、缺口、参数失效与封装损失。固定每片 5000 虚拟币，只计晶圆摊销。相同参数与种子重现同一片，改参数会重新采样，不追踪同一颗粒。</details>'
 refresh()
}
function refresh(){
 wafer=simulate(lab);sel=wafer.dies.find(d=>!d.i&&!d.j)
 for(let k of ['A','D','edge'])$('out'+k).textContent=lab[k]
 $('double').textContent=lab.A===1?'面积翻倍 · 1 → 2 cm²':'设为 2 cm²';$('seed').value=lab.seed;$('samples').innerHTML=''
 const {good,n,y,expected,cost,all}=wafer
 $('stats').innerHTML='<div class="row"><div>本片通过 '+good+' / '+n+'<b class="stat">'+pct(y)+'</b></div><div>理论期望<b class="stat">'+pct(expected)+'</b></div></div>每颗良品成本 '+(cost===null?'无良品，无法摊销':cost.toFixed(2)+' 币')
 $('read').textContent='红点失效 · 青色通过 · 点格查缺陷。暗边不计入受检数，截断 '+all.filter(d=>d.kind==='cut').length+'，排除 '+all.filter(d=>d.kind==='rim').length+'。'
 teach(progress,2,['拖动面积滑杆，比较本片与理论值。','点「重复模拟 100 片」，看批间波动。'][progress],['A','hundred'][progress]);paint()
}

const files=[
 ['失踪的良率','比上一片低，就该停线吗？','同产品，同工艺。基准期 12 片，暂无设备报警。','正常抽样波动','发现特殊原因','独立复抽 20 片','只重读本片','稳定随机场，复抽均值与基准相近。单片下降尚不足以定位故障。'],
 ['边缘红环','失效集中在外圈还是全片？','边缘监测器本班次出现偏移，中心读数稳定。','全片等幅变坏','怀疑边缘模块','对照启用与旁路边缘模块','只看中心','合成真相是边缘模块让外圈密度升高。真实场景还需排除边缘量测偏差。'],
 ['神秘划痕','失效方向和哪条记录吻合？','机械手 B 换夹爪，接触路径沿右下斜线。炉温记录平稳。','怀疑搬运接触','怀疑均匀温漂','同批分流到夹爪 A / B','只复查炉温','模拟接触路径引起局部缺陷。仅凭条纹不能区分搬运、清洗与其他机制。'],
 ['突然漂移','最近的几批是否偏离原基准？','第 13 批之后传感器读数逐渐偏离，受检数随产品变化。','所有变化都由批量不同造成','怀疑监测模块漂移','把异常期并入控制限','独立仪表复核与复位对照','合成偏移逐批加重。控制图能报警，独立对照才支持本案的解释。'],
 ['到底哪台设备','两台可疑设备总是一起出现。','历史路线只出现 A1+B1 和 A2+B2。两台同时变化，不能从历史分清。','怀疑 A2','怀疑 B2','相同来料交叉分流，单独改变一台','只重复原两条路线','只有 B2 引入局部热点。交叉对照在本合成实验中排除了 A2 单独导致失效的解释。']
]
const cut=[0,1,0,1,1],doses=[.13,.13,.13,.34,.13],patterns=[0,1,2,0,3],seeds=[1216,1201,1202,1204,1205]
let file=0,done=new Set(),evidence=0,verified=false,solved=false,spend=0,guess=-1,trial=''
function measure(){
 const inside=d=>[false,d.r>115,Math.abs(d.y-.46*d.x+12)<10,false,Math.hypot(d.x-48,d.y+35)<44][file]
 const rate=a=>a.filter(d=>d.count).length+' / '+a.length+' 失效 · '+pct(a.filter(d=>d.count).length/a.length)
 if(file===0||file===3)return control()
 return ['','半径 >115 mm','斜带内 |y+0.46x−12|<10 mm','','中心 (48,35) 半径 44 mm 内'][file]+'：'+rate(wafer.dies.filter(inside))+'<br>其余：'+rate(wafer.dies.filter(d=>!inside(d)))
}
function control(){
 let {points,mean}=series();if(!file)points=points.slice(0,13)
 const xy=(i,v)=>(26+i*24)+','+(165-v*450),z=points[points.length-1]
 return '<b>p 图 · 不合格比例 ↑</b><svg viewBox="0 0 440 200"><rect x="308" y="0" width="132" height="165" fill="#f9ebdc"/>'+['hi','lo','p'].map(k=>'<polyline fill="none" stroke="'+(k==='p'?'#116375':'#b66744')+'" stroke-width="2" points="'+points.map((d,i)=>xy(i,d[k])).join(' ')+'"/>').join('')+'<path stroke="#586977" stroke-dasharray="4 3" d="M26 '+(165-450*mean)+'h390"/>'+points.map((d,i)=>'<circle cx="'+(26+i*24)+'" cy="'+(165-d.p*450)+'" r="4" fill="'+(d.alarm?'#ed4011':'#116375')+'"/>').join('')+'<text x="0" y="33" font-size="13">30%</text><text x="0" y="165" font-size="13">0%</text><text x="22" y="189">1</text><text x="263" y="189">12</text><text x="315" y="189">监测期</text></svg>蓝线为每批不合格率，红点超限。前 12 批加权基准 '+pct(mean)+'，末批 '+pct(z.p)+'，上下限范围 '+pct(z.lo)+' – '+pct(z.hi)+'。<details><summary>展开各批读数和公式</summary>'+points.map((d,i)=>'批 '+(i+1)+'　'+d.bad+'/'+d.n+'　'+pct(d.p)+'　['+pct(d.lo)+' – '+pct(d.hi)+'] '+(d.alarm?'超限':'')).join('<br>')+'<p>p̄=Σ不合格数/Σ受检数（稳定基准期）。每批 n 颗，控制限为 p̄ ± 3√[p̄(1−p̄)/n]，裁到 [0,1]。独立二项近似，空间聚集或相关时可能失准。控制限不是规格限，超限可能误报。p 图按不合格单位计，c 图用于固定机会下的缺陷数。</p></details>'
}
function historyRate(pattern,seed){
 let b=0,n=0
 for(let i=0;i<8;i++){let w=batch(.13,pattern,seed+i);b+=w.bad;n+=w.n}
 return pct(b/n)
}
function compare(){
 const group=(pattern,D,seed,n=8)=>{
  let b=0,total=0
  for(let i=0;i<n;i++){let x=batch(D,pattern,seed+i);b+=x.bad;total+=x.n}
  return pct(b/total)
 }
 if(!file)return '复抽 20 片不合格率 '+group(0,.13,5000,20)+'，比较基准 '+pct(series().mean)+'。'
 if(file===4)return '每组 8 片，随机种子独立。<br>'+[0,1,2,3].map(i=>'A'+(1+(i>>1))+' + B'+(1+i%2)+'　不合格 '+group(i%2?3:0,.13,6000+i*10)).join('<br>')
 return '每组 8 片不合格率。'+['','启用','夹爪 B','独立仪表确认偏移，复位前'][file]+' '+group(patterns[file],doses[file],7000)+'，'+['','旁路','夹爪 A','复位后'][file]+' '+group(0,.13,8000)+'。'
}
function cases(){
 evidence=spend=0;verified=solved=false;guess=-1;trial=''
 $('mission').innerHTML='<label>案件　<select id="file" aria-label="选择案件">'+files.map((f,i)=>'<option>'+(done.has(i)?'✓ ':'')+(i+1)+' · '+f[0]+'</option>').join('')+'</select></label>'
 $('file').selectedIndex=file;$('file').onchange=()=>{file=$('file').selectedIndex;guide=true;cases();briefing(2)}
 wafer=batch(doses[file],patterns[file],seeds[file]).w;sel=wafer.dies.find(d=>!d.i&&!d.j)
 $('read').textContent='橙红点为失效 · 已通过 '+wafer.good+' / '+wafer.n+'　良率 '+pct(wafer.y)
 $('panel').innerHTML='<h2>'+files[file][1]+'</h2><div class="row">'+btn('test',['看基准','测内外圈','测斜带','画 p 图','测热点'][file])+btn('log','查设备记录')+'</div><div id="clue"></div><div id="record"></div><div id="action"></div><div role="status" id="feedback"></div>'
 $('more').innerHTML='模拟调查 · 已结案 '+done.size+' / 5。切案重开本案。请结合记录和对照，图案不能唯一确定真实原因。所有操作仅用于教学。'
 bind('test',()=>{if(solved)return;evidence|=1;$('clue').innerHTML=measure();decide()})
 bind('log',()=>{if(solved)return;evidence|=2;$('record').textContent='记录 · '+files[file][2]+(file===4?' A1+B1 与 A2+B2 各 8 片，不合格率 '+historyRate(0,4000)+' 和 '+historyRate(3,4100)+'。':'');decide()})
 paint();decide()
}
function decide(){
 const f=files[file],a=$('action')
 $('test').setAttribute('aria-pressed',!!(evidence&1));$('log').setAttribute('aria-pressed',!!(evidence&2))
 let n=evidence!==3?Number(!!evidence):guess<0?2:verified?4:3
 const ids=[evidence===1?'log':'test',evidence===1?'log':'test','hyp','tests','choice']
 a.innerHTML=''
 if(evidence===3){
  a.innerHTML='<div id="hyp">提出假设<div class="row">'+btn('g0',f[3])+btn('g1',f[4])+'</div></div>'
  for(let i of [0,1]){
   $('g'+i).setAttribute('aria-pressed',guess===i)
   bind('g'+i,()=>{guess=i;$('feedback').textContent=verified&&i!==cut[file]?'这个假设与对照不符，请再比较两组。':'';decide()})
  }
  if(guess>=0){
   a.insertAdjacentHTML('beforeend','<div id="tests">怎样验证？<div class="row">'+btn('v0',f[5])+btn('v1',f[6])+'</div></div><p id="result">'+trial+'</p>')
   for(let i of [0,1])bind('v'+i,()=>{
    if(verified)return
    const valid=[0,0,0,1,0][file];spend+=i===valid?20:5
    if(i!==valid){$('feedback').textContent='这次花了 5 币，仍无法区分两种解释。试试独立样本或只改变可疑因素。';return}
    trial=compare();verified=true;decide();$('feedback').textContent=guess===cut[file]?'证据支持当前假设。':'结果不支持当前假设，请对照后重选。'
   })
  }
  if(verified){
   $('v0').disabled=$('v1').disabled=true
   a.insertAdjacentHTML('beforeend','<div id="choice">处置本批 · 已花 '+spend+' 币<div class="row">'+btn('release','放行并监测')+btn('hold','暂扣并虚拟调整')+'</div></div>')
   for(let id of ['release','hold'])bind(id,()=>{
    if(guess!==cut[file]||(id==='hold')!==!!file){$('feedback').textContent='还不能结案。先确认假设与对照吻合，再判断是否有异常需要暂扣。';return}
    let next=batch(.13,0,9000+file),counter=batch(doses[file],patterns[file],9000+file)
    done.add(file);solved=true;teach(5,5)
    $('panel').innerHTML='<h2>✓ 结案 · '+f[0]+'</h2>'+f[7]+'<p>'+trial+'</p><div class="note">下一片良率 <b class="stat">'+pct(next.w.y)+'</b>维持原状的反事实 '+pct(counter.w.y)+'。同种子重新抽样，非同一颗粒。<p>净效益 '+((next.w.good-counter.w.good)*10-spend-(file?50:0))+' 币 · 每多一颗良品 +10，验证 −'+spend+'，调整 −'+(file?50:0)+'。</p></div>'+btn('flip','查看下一片','main')+btn('nextCase',file===4?'回到沙盒':'下一案 →')
    bind('flip',()=>{wafer=wafer===next.w?counter.w:next.w;sel=wafer.dies.find(d=>!d.i&&!d.j);paint();$('read').textContent=(wafer===next.w?'处置后':'未调整')+' · '+pct(wafer.y);$('flip').textContent=wafer===next.w?'查看未调整结果':'查看下一片'})
    bind('nextCase',()=>{if(file===4)openView(1);else{file++;openView(2)}scrollTo(0,0)})
    $('flip').click();$('panel').scrollIntoView({block:'nearest'});$('more').textContent='已结案 '+done.size+' / 5 · 模拟教学，不用于实际放行决定。'
   })
  }
 }
 teach(n,5,['选择一项量测，先找异常。','补齐另一条证据。','选择你怀疑的原因。','挑一个能区分原因的验证。','根据验证结果，修正假设并处置。'][n],ids[n])
}
