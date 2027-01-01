const $=id=>document.getElementById(id),on=(k,f)=>$(k).onclick=f,B=(id,s,c='')=>'<button id="'+id+'" class="'+c+'">'+s+'</button>'
let i=0,prog=Array(8).fill(0),bad=false,lab=false
const rect=(x,y,w,h,c='url(#metal)')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>',text=(x,y,t,c='')=>'<text class="'+c+'" x="'+x+'" y="'+y+'">'+t+'</text>',line=(x,y,a,b,c='#a7e9f3')=>'<path d="M'+x+' '+y+'L'+a+' '+b+'" stroke="'+c+'" stroke-width="2"/>',circ=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="#befaff"/>',cu='url(#copper)',blue='url(#glass)'
function svg(s){return '<svg viewBox="0 0 400 246" role="img" aria-label="工序示意，读数见图下"><defs>'+[['metal','#8faabc','#f8fcff','#61788d'],['copper','#bb673d','#ffcc99','#9d4925'],['glass','#63ede6','#2188a7','#105472']].map(([id,a,b,c])=>'<linearGradient id="'+id+'" x2=".25" y2="1"><stop stop-color="'+a+'"/><stop offset=".48" stop-color="'+b+'"/><stop offset="1" stop-color="'+c+'"/></linearGradient>').join('')+'<filter id="blur"><feGaussianBlur stdDeviation="4"/></filter><pattern id="mesh" patternUnits="userSpaceOnUse" width="20" height="20"><path d="M0 20V0H20" stroke="#8dcffd" opacity=".17" fill="none"/></pattern></defs>'+rect(0,0,400,246,'url(#mesh)')+s+'</svg>'}
function scene(n,b){
 let s='',r='',j=n+Number(b)
 if(i<2){
 let mode=i===0?(b?1:n):(n===2?2:0),[a,d]=stepPair(mode),h=x=>330-x*.5,A=h(a),D=h(d)
 s=rect(26,186,348,32)+rect(26,A,174,186-A,blue)+rect(200,D,174,186-D,blue)+rect(48,152,126,34,cu)+text(60,177,'铜线')+text(230,177,'绝缘膜')+text(54,235,'高 '+a+' nm')+text(240,235,'低 '+d+' nm')
 if(i===0)s+=text(26,32,'截面  /  新膜表面','cold')+line(180,A,218,A)+line(203,A,203,D)+line(185,D,222,D)+text(221,A-7,(a-d)+' nm','hot')
 else{
 let focus=b&&n===1?D:A
 s+=line(14,focus,386,focus,'#ffac68')+text(22,30,'橙线  /  焦平面','hot')
 for(let k=0;k<2;k++){let y=k?D:A;s+='<g '+(Math.abs(focus-y)>15?'filter="url(#blur)"':'')+'>'+Array.from({length:5},(_,x)=>rect(44+k*172+x*29,y-22,14,20,'#f0f8ff')).join('')+'</g>'}
 }
 r='台阶 '+(a-d)+' nm　·　'+(i?'清晰范围 ±30 nm':mode?'平均移除 60 nm':'初始高度差')
 }else if(i===2){
 s=rect(30,39,340,29)+rect(30,68,340,20,blue)+rect(30,171,340,32,'#408197')+text(48,30,'载具  ↓')+text(156,120,'晶圆朝下')+text(115,228,'抛光垫  →')
 let y=n===2?102:124;s+=rect(60,88,80,y-88,cu)+rect(243,88,90,14,cu)
 if(n===1)s+=rect(60,y-6,80,6,'#fff68c')+text(45,160,'浆料 · 磨粒')
 if(n===2)s+=text(45,160,'凸起被磨低');if(n)for(let k=0;k<10;k++)s+=circ(178+k*19,145+10*Math.sin(k),4,'#6ae9e8')
 r=b?(n?'只有反应，缺少滑动':'干磨 · 划伤风险'):['待供浆','黄色为改性层','凸起缩小 · 局部示意'][n]
 }else if(i===3||i===5){
 let spin=i===5||n>0&&j===2,w=i===5&&n<2?120:60
 s=circ(140,122,114,'url(#metal)')+circ(140,122,104,'#13384d')
 for(let a=10;a<100;a+=12)s+=circ(140,122,a,'none')
 s+=circ(203,122,47,cu)+line(140,122,203,122,'#021924')+circ(140,122,4,'#001520')+circ(203,122,4,'#001520')+text(73,61,'盘 ↺')+text(269,68,'晶圆 ↺','hot')+text(264,98,spin?'+'+w+' rpm':'静止')+text(257,200,'偏心 0.20 m')
 if(spin&&!matchMedia('(prefers-reduced-motion: reduce)').matches)for(let [cx,rr,period] of [[140,97,8],[203,34,480/w]])s+='<g><animateTransform attributeName="transform" type="rotate" from="0 '+cx+' 122" to="-360 '+cx+' 122" dur="'+period+'s" repeatCount="indefinite"/>'+circ(cx,122-rr,4,'#042f48')+'</g>'
 if(spin)s+=line(203,122,203,74,'#fff')+text(194,80,'↑')+text(74,187,'+60 rpm')
 if(i===5&&n)s+=circ(250,122,5,'#38ecec')+text(262,148,(n===2?100:edge).toFixed(2)+' nm','cold')
 r=i===3?(b&&!n?'空转 · 无有效接触':spin?'慢放 ×1/8 · 滑速 '+speed(60,60,0,0).toFixed(6)+' m/s':n?'已加载 · 静止':'待加载'):('中心去除 100 nm · '+(n?'青点为边缘':'边缘未测'))
 }else if(i===4){
 let [p,u,t]=[[0,0,0],[5,60,30],[10,60,30],[10,30,30],[10,60,60]][j]
 if(b&&n===1)p=5;if(b&&n===3)t=120
 let v=speed(u,u,0,0),m=rate(p,v),left=300-m*t/60
 s=text(24,30,p+' kPa   /   '+v.toFixed(3)+' m/s   /   '+t+' s')+rect(24,195,352,25)+rect(24,195-left*.45,352,left*.45,blue)+line(12,105,388,105,'#ff9c58')+text(35,99,'目标 200 nm','hot')+text(110,186,'剩余 '+left.toFixed(0)+' nm')
 r='速率 '+m.toFixed(1)+' nm/min · 去除 '+(300-left).toFixed(1)+' nm'
 }else if(i===6){
 let over=b&&n===1,top=over?108:85,h=over?132:85
 s=rect(24,85,352,122)+rect(80,85,240,top-85,'#102935')+text(25,30,'铜 / 橙色       介质 / 银色')
 for(let x of [105,230])s+=rect(x,top,63,h-top,'#102935')+rect(x,h,63,60+110-h,cu)
 if(!over&&n<2)s+=rect(24,n?75:50,352,n?10:35,cu)
 s+=text(70,232,over?'介质降低 · 铜面更低':n===2?'两条铜线相互隔离':'连续铜膜连接两槽')
 r=over?'过抛 · 侵蚀和凹陷':n===2?'示意终点 · 铜已清除至槽口':'有桥接风险'
 }else{
 s=circ(126,122,108,blue)
 if(!n)for(let k=0;k<18;k++)s+=circ(126+78*Math.cos(k*3.1),122+57*Math.sin(k*1.5),4,cu)
 ;[201,198,204].forEach((v,k)=>{if(n===2)s+=circ(126+k*51,122,5,cu)+line(126+k*51,122,265,60+k*65)+text(268,66+k*65,v+' nm')})
 r=['表面残留 · 放大示意','待测量','交接单 · 3 / 3 测点在范围内'][n]
 }
 return '<div class="machine">'+svg(s)+'<div class="read">'+r+'</div></div>'
}
function popup(s){$('info').innerHTML=s;$('box').showModal();$('box').scrollTop=0}
on('close',()=>$('box').close())
on('ref',()=>popup('<h2>从哪里读起</h2>外部资料，仅点击时联网。前两项介绍制造流程，第 4–6 章参考 Noh 与 Lai，第 1、7 章参考图形接触及铜互连论文。图例与数值设定为原创教学简化。'+['ASML · 制造步骤','ASML · 多层芯片',null,null,'MIT Noh · 旋转运动式 1–4','MIT Lai 第 2 章 · Preston','MIT Lai 第 5 章 · 铜凹陷','Lai 等 · 接触模型 DOI 10.1149/1.1420707'].map((t,k)=>[2,3,8].includes(k)?'':'<a target="_blank" rel="noopener noreferrer" href="'+links[k]+'">'+t+' ↗</a>').join('')))
on('map',()=>{popup('<h2>八站工艺线</h2>'+lessons.map((d,k)=>B('go'+k,(prog[k]===d[3].length?'✓ ':'')+(k+1)+'　'+d[0])).join(''));lessons.forEach((d,k)=>on('go'+k,()=>{$('box').close();visit(k)}))})
on('help',()=>lab?popup('<h2>自由实验</h2>先切换双轴同速与载具加倍。存一组对照，再改变一个参数，点图上的下拉菜单选择物理量。调查与液膜是独立实验。'):popup('<h2>跟着青色按钮做</h2>每次先猜，再看读数。白色按钮能试错，重学只重置当前章。进度只留在本页。<p>'+lessons[i][2]+'</p>'))
function visit(k){lab=false;$('lab').textContent='自由实验';i=k;bad=false;draw();scrollTo(0,0)}
function draw(msg=''){
 let [title,why,term,steps]=lessons[i],n=prog[i],done=n===steps.length,row=steps[Math.min(n,steps.length-1)]
 $('page').innerHTML='<div class="track">'+lessons.map((d,k)=>'<i class="'+(k===i?'at':prog[k]===d[3].length?'ok':'')+'"></i>').join('')+'</div><div class="tag">第 '+(i+1)+'/8 章　·　'+(done?'已完成':'操作 '+(n+1)+'/'+steps.length)+'</div><h1>'+title+'</h1><p>'+why+'</p><div class="grid"><div>'+scene(n,bad)+'</div><div class="card" id="act"><div role="status" class="msg '+(bad?'bad':'')+'">'+(msg||(n?steps[n-1][3]:''))+'</div><h2>'+(done?(i===7?'交接完成':'接下来 · '+lessons[i+1][0]):row[0])+'</h2><div class="ops">'+(done?B('next',i===7?'进入自由实验 →':'下一章 →','primary'):B('yes',row[1],'primary')+B('no',row[2]))+'</div><div class="row">'+B('hint','带我做')+ (i?B('prev','上章'):'')+B('reset','重学')+B('skip','跳过')+'</div></div></div><details><summary>术语与原理 · 为什么这样做？</summary>'+term+'</details>'
 $('page').insertAdjacentHTML('beforeend','<div id="demo"></div>');tryIt(n)
 if(done)on('next',()=>i===7?$('lab').click():visit(i+1))
 else{
 on('yes',()=>{prog[i]++;bad=false;draw(row[3]);move()})
 on('no',()=>{bad=true;draw(row[4]);move()})
 }
 if(i)on('prev',()=>visit(i-1))
 on('reset',()=>{prog[i]=0;visit(i)})
 on('hint',()=>{bad=false;draw(done?term:'试试「'+row[1]+'」。'+term);move()})
 on('skip',()=>i<7?visit(i+1):$('map').click())
}
function move(){let b=$('yes')||$('next');b.focus({preventScroll:true});if(b.getBoundingClientRect().bottom>innerHeight||$('act').getBoundingClientRect().top<0)$('act').scrollIntoView({block:'center'})}
visit(0)
let o={...defaults},mode=4,held,task=0
const descriptors=[['p','盘转速','rpm',-120,120,15],['w','载具转速','rpm',-120,120,15],['P','中心压力','kPa',0,20,1],['e','边缘压力 / 中心','%',60,140,1],['t','累计时间','s',0,120,.25],['H','初始厚度','nm',0,600,10]]
const keys=['接触压力','瞬时滑速','瞬时名义速率','剩余厚度','累计去除','历程平均滑速'],units=['kPa','m/s','nm/min','nm','nm','m/s']
function slider([k,label,u,a,b,h],val){return '<label for="'+k+'">'+label+' <output id="out'+k+'">'+val+' '+u+'</output></label><input type="range" id="'+k+'" min="'+a+'" max="'+b+'" step="'+h+'" value="'+val+'">'}
function mount(){
 lab=true;$('lab').textContent='回课程'
 $('page').innerHTML='<div class="tag">02　/　ROTARY BENCH</div><h1>同一片膜，两种速度</h1><p>先看 +120 的边缘。点「双轴同速」，去除量还会从中心向外增加吗？每次改动都从原膜重新计算。</p><div class="row">'+B('jump','↓ 调参数')+B('branch','调查与液膜 ↓')+'</div><div class="grid"><div><div class="machine"><select id="mode" aria-label="显示量">'+keys.map((k,j)=>'<option value="'+j+'" '+(mode===j?'selected':'')+'>'+k+' · '+units[j]+'</option>').join('')+'</select><canvas id="disc" width="800" height="656" aria-label="俯视圆片与正 x 半径剖面"></canvas><div class="read" id="values"></div></div><p id="stats"></p></div><section class="card"><div id="live" aria-live="polite"></div><div class="row">'+B('equal','双轴同速')+B('fast','载具加倍')+'</div><p>固定盘 +60，载具切换 +60 / +120。其余设置保留。</p>'+descriptors.map(d=>slider(d,o[d[0]])).join('')+'<div class="row">'+B('hold','存一组对照')+B('zero','复原参数')+B('back','回课程')+'</div><div id="compare"></div></section></div><div id="extend"></div><details><summary>怎么读图？速度、压力与厚度</summary><p>图上为最终时刻的实验室坐标，右为 +x，上为 +y。盘心在晶圆中心左方 0.20 m。晶圆半径 R=150 mm。正转逆时针。P(r)=P₀[1+(e/100−1)(r/R)²]，e 为边缘压力百分比。改变它不保持总载荷。</p><p>ω=2π rpm/60（rad/s）。盘相对晶圆的速度 v=ωₚ ẑ×d+(ωₚ−ω𝓌) ẑ×r，d 从盘心指向载具中心。晶圆材料点 r 随载具旋转。上图的速率对应接触位置此刻，下图是所选量沿右半径的剖面。</p><p>Preston 经验关系 MRR=Kₚ P |v|。Kₚ='+K.toExponential(5)+' Pa⁻¹，P 由 kPa 乘 1000 变 Pa，速度 m/s，结果 m/s 乘 60×10⁹ 得 nm/min。沿同一个材料点对速率积分得到去除量，按完整圈与余圈各 48 段，每段两点高斯求积计算。零时间的平均速度显示初始极限。达到膜底后停止去除，名义速率只表示原材料仍存在时的值。</p><p>非均匀性 U=(最大去除−最小去除)/(2×平均去除)，以百分数显示。圆内 81×81 网格有效点等权近似，均值为 0 时不定义。整圈理想情形仅有径向差异。均质单膜、恒定 K、持续供浆，无热效应或跨材料预测。不能由这条均匀膜关系单独推出局部台阶变平。</p></details>'
 for(let [k,l,u] of descriptors)$(k).oninput=()=>{o[k]=+$(k).value;$('out'+k).textContent=o[k]+' '+u;queue()}
 on('equal',()=>preset(60));on('fast',()=>preset(120));on('zero',()=>{o={...defaults};mode=4;held=null;mount()})
 on('hold',()=>{held={...o};refresh()});on('back',()=>visit(i))
 $('mode').onchange=()=>{mode=+$('mode').value;refresh()}
 on('jump',()=>$('equal').scrollIntoView({block:'center'}));on('branch',()=>$('extend').scrollIntoView({block:'center'}));more();refresh()
}
function preset(w){o.p=60;o.w=w;for(let k of ['p','w']){$(k).value=o[k];$('out'+k).textContent=o[k]+' rpm'}refresh()}
let pending=false
function queue(){if(!pending){pending=true;requestAnimationFrame(()=>{pending=false;if(lab)refresh()})}}
function fmt(x){return x==null?'无定义':x.toFixed(2)}
function refresh(){
 let start=performance.now(),{pix,mean,nu,end,profile}=frame(o)
 let g=$('disc').getContext('2d');g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,400,328)
 let lo=Infinity,hi=-Infinity
 for(let [x,y,b] of pix){lo=Math.min(lo,b[mode]);hi=Math.max(hi,b[mode])}
 const scale=x=>hi===lo?.5:(x-lo)/(hi-lo)
 function color(t){let a=t<.5?[24,82,148]:[93,228,212],b=t<.5?[93,228,212]:[255,151,79];return 'rgb('+a.map((v,j)=>Math.round(v+(b[j]-v)*(t<.5?t*2:t*2-1))).join(',')+')'}
 for(let [x,y,b] of pix){g.fillStyle=color(scale(b[mode]));g.fillRect(142+x*2.5,111-y*2.5,2.7,2.7)}
 g.font='18px system-ui';g.fillStyle='#ddffff';g.fillText('俯视',12,32);g.fillText(units[mode],268,43)
 for(let j=0;j<115;j++){g.fillStyle=color(1-j/114);g.fillRect(267,61+j,13,2)}
 g.fillStyle='white';g.fillText(fmt(hi),288,74);g.fillText(fmt(lo),288,176);g.fillText(hi===lo?'同值':'本图范围',266,204)
 g.strokeStyle='#092433';g.beginPath();g.moveTo(143,112);g.lineTo(243,112);g.stroke()
 g.fillText('中心 → 右缘',16,239);g.fillText('半径 0 – 150 mm',232,239)
 g.strokeStyle='#61f4dc';g.lineWidth=2;g.beginPath();profile.forEach((b,k)=>g.lineTo(18+k*9,307-51*scale(b[mode])));g.stroke()
 let u=units[mode],v=profile[0][mode],e=profile[40][mode]
 $('values').textContent='中心 '+fmt(v)+'　右缘 '+fmt(e)+' '+u
 $('stats').innerHTML='平均去除 '+fmt(mean)+' nm　·　U '+(nu===null?'无定义':fmt(nu)+'%')+'<br>边缘相对中心去除差 '+(profile[0][4]?fmt(100*(profile[40][4]/profile[0][4]-1))+'%':'无定义')+(end?'<br>已触及膜底 · 不再向下计算':'')
 $('live').textContent=keys[mode]+' · 中心 '+fmt(v)+' / 右缘 '+fmt(e)+' '+u+(end?' · 膜底':'')
 $('compare').textContent=held?'对照 · '+held.p+'/'+held.w+' rpm，'+held.P+' kPa，边缘 '+held.e+'%，'+held.t+' s，初厚 '+held.H+' nm。中心 / 右缘 '+[0,1].map(f=>fmt(at(held,f,0)[mode])).join(' / ')+' '+u:''
}
$('lab').hidden=false
on('lab',()=>{if(lab)visit(i);else{mount();scrollTo(0,0)}})

// Selected equations, not a calibrated slurry model.
let F={U:1,h:50,mu:2,G:0},phase=0,claim=''
function more(){
 $('extend').innerHTML='<div class="row">'+B('detect','工艺挑战 · 谁磨多了？')+B('liquid','液膜实验 · 浆料怎么动？')+'</div><section id="sub"></section>'
 on('detect',()=>{phase=0;claim='';investigate();reveal()})
 on('liquid',()=>{liquid();reveal()})
}
function reveal(){$('sub').scrollIntoView({block:'start'})}
function liquid(){
 $('sub').innerHTML='<div class="tag">流体支线　/　理想液膜</div><h2>垫在动，整层液体都跟着走吗？</h2><p>跟着晶圆看一小块间隙。先把上壁调到静止，再设负压强梯度，看液体能否自己向右流。</p><div class="grid"><div class="machine"><div id="film"></div><div id="stress" class="read"></div></div><div class="card">'+[['U','垫的速度','m/s',-2,2,.1],['h','膜厚','μm',10,100,5],['mu','动力黏度','mPa·s',1,8,.5],['G','液压梯度','MPa/m',-2,2,.1]].map(d=>slider(d,F[d[0]])).join('')+B('couette','恢复纯拖动')+'</div></div><details><summary>液体剪切和固体接触有何区别？</summary>固定晶圆 y=0，平行垫 y=h 以 U 移动。稳态、充分发展、不可压牛顿流体，无滑移。由 μu″=G=dp/dx 两次积分得 u=Uy/h−Gy(h−y)/(2μ)，τ=μdu/dy。使用 SI 制，负梯度驱动正向流。此处没有磨粒、孔隙、入口、粗糙接触或完整旋转流场。液压梯度不是固体接触压力，剖面不会反过来代替去除模型。</details>'
 for(let k in F)$(k).oninput=()=>{F[k]=+$(k).value;$('out'+k).textContent=F[k]+' '+({U:'m/s',h:'μm',mu:'mPa·s',G:'MPa/m'})[k];flow()}
 on('couette',()=>{F={U:1,h:50,mu:2,G:0};liquid()});flow()
}
function flow(){
 let a=Array.from({length:61},(_,j)=>film(F.U,F.h*1e-6,F.mu*.001,F.G*1e6,j/60)),m=Math.max(.1,...a.map(x=>Math.abs(x.u)))
 let s=rect(30,36,340,12,cu)+rect(30,198,340,12)+text(30,26,'垫 · y = h')+text(30,235,'晶圆 · y = 0')+line(200,48,200,198)
 a.forEach(({u},j)=>{let x=200+150*u/m,y=198-2.5*j;if(j%5===0)s+=line(200,y,x,y,'#35adaf');s+=circ(x,y,2,'#7ffff1')})
 $('film').innerHTML=svg(s+text(214,235,'右正 · u (m/s)'))
 $('stress').textContent='横轴 ±'+fmt(m)+' m/s · 平均 '+fmt(a[0].avg)+' m/s · 下壁 τ '+fmt(a[0].tau)+' Pa'
}
function investigate(msg=''){
 let obs=survey(120),control=survey(60),comp=survey(120,87),list=x=>x.map(fmt).join(' / ')+' nm'
 let prompts=['先量哪里才能查出径向差异？','哪种机制值得用对照片检验？','保持载具压力、时间、供浆不变，只改变什么？','同速对照已达标。恢复原转速，用分区压力补偿。','交接 · 两种方法都能改善这三个测点']
 let actions=[['量三个半径','只量中心'],['检验转速差','认定边压过大'],['只降载具至 +60','同时降速和降压'],['边缘压力改为 87%','全片降到 87%'],['重新调查','回课程']]
 $('sub').innerHTML='<div class="card"><div class="tag">调查 '+Math.min(4,phase+1)+'/4　·　独立合成批次</div><h2>中心合格，边缘投诉</h2>要求去除 100±5 nm。盘 +60、载具 +120 rpm，标称 10 kPa、60 秒。记录不能证明实际边压。<p>中心 / 半径中点 / 右缘</p><p>原片　'+(phase?list(obs):'100 / ? / ? nm')+'</p>'+(phase>=3?'<p>同速　'+list(control)+'</p>':'')+(phase===4?'<p>分区　'+list(comp)+'</p>':'')+'<p class="msg" role="status">'+msg+'</p><h2>'+prompts[phase]+'</h2><div class="ops">'+B('tryA',actions[phase][0],'primary')+B('tryB',actions[phase][1])+'</div></div>'
 on('tryA',()=>{phase=(phase+1)%5;investigate(['','边缘超限。压力与滑速都可能影响去除。','先做单因素对照，才能分辨两个变化。','本例由速度差产生。真实图样仍需独立量压。','保持中心压力、边缘减压，抵消更快的滑速。只核对三个测点，不保证整片。'][phase]);reveal()})
 on('tryB',()=>{if(phase===4)return visit(i);investigate(['中心已知。只重复测它无法代表边缘。','仅凭图样无法唯一锁定压力。先改变一个条件做对照。','两个量一起变，无法分辨哪个起作用。','整片降压使中心只去除 87 nm，低于下限。'][phase]);reveal()})
}

function tryIt(n){
 if(i===4&&n>=1){
 $('demo').innerHTML='<details open><summary>试磨台 · 亲手停在 200±5 nm</summary><p>另取一片 300 nm 膜。双轴 +60 rpm，10 kPa。拖动计时器，看看什么时候该停。这里不会改变上方课程。</p>'+slider(['seconds','试磨时长','s',0,120,1],15)+'<div id="timeBar" class="machine"></div></details>'
 function clock(){
 let t=+$('seconds').value,h=300-center*t/60
 $('outseconds').textContent=t+' s'
 $('timeBar').innerHTML=svg(rect(24,196,352,22)+rect(24,196-h*.53,352,h*.53,blue)+line(13,90,387,90,'#ffb063')+text(27,27,'目标线 200 nm','hot')+text(90,184,'剩余 '+fmt(h)+' nm'))+'<div class="read">'+(Math.abs(h-200)<=5?'到达窗口 · 可以停机':h>205?'膜还太厚 · 多磨一会':'过抛 · 回退重做对照')+'</div>'
 }
 $('seconds').oninput=clock;clock()
 }
 
 if(i===0&&n===2){
 $('demo').innerHTML='<details><summary>亲手分配同一份去除量</summary>两块等面积区域每轮平均各去掉 30 nm。滑动接触偏重程度，看高处优先去除的效果。'+slider(['bias','偏重系数','%',0,60,1],55)+'<p id="pair"></p>两轮示意。每轮高、低分别去掉 30±βΔh/2 nm，β 为滑杆百分比，Δh 取轮前落差。两处共用 K 和速度，去除差代表有效压力差。标准示例 β=1−√0.2。此处限 β≤60%，保证首次低处去除量非负。</details>'
 $('bias').max=60
 function pair(){let k=+$('bias').value/100,g=100*(1-k),last=g*(1-k);$('outbias').textContent=$('bias').value+'%';$('pair').textContent='落差 100 → '+fmt(g)+' → '+fmt(last)+' nm。最终高度 '+fmt(390+last/2)+' / '+fmt(390-last/2)+' nm。'}
 $('bias').oninput=pair;pair()
 }
 if(i===5&&n>0){
 $('demo').innerHTML='<details open><summary>沿边缘跟踪一点 · 对比原试片</summary><p>盘 +60、载具 +120 rpm。拖动角度，观察白点和相对滑速。每转一圈只用 0.5 秒。</p><div class="machine"><div id="path"></div><div class="read" id="trace"></div></div>'+slider(['angle','从右侧逆时针','°',0,360,1],0)+'<p>即时滑速从 0.314159 到 2.199115 m/s。沿材料点平均为 '+orbit(60,120,.15,0,60).toFixed(6)+' m/s。每整圈用时相同，磨 60 秒，边缘比中心多去除 '+fmt((edge/center-1)*100)+'%。</p></details>'
 function spin(){
 let deg=+$('angle').value,a=deg*pi/180,v=speed(60,120,.15*Math.cos(a),.15*Math.sin(a)),x=108+78*Math.cos(a),y=123-78*Math.sin(a)
 let s=circ(108,123,78,cu)+line(108,123,x,y)+circ(x,y,6,'white')+text(22,26,'晶圆 · 俯视')+text(223,26,'滑速 m/s')+text(224,231,'0° → 360°')
 for(let j=0;j<=120;j++){let z=j*pi/60,V=speed(60,120,.15*Math.cos(z),.15*Math.sin(z));s+=rect(218+j*1.3,198-66*V,2,3,'#5ceade')}
 $('path').innerHTML=svg(s+circ(218+deg*1.3/3,198-v*66,5,'#ffb95b'))
 $('outangle').textContent=deg+'°';$('trace').textContent='t = '+(deg/720).toFixed(3)+' s　·　'+v.toFixed(6)+' m/s'
 }
 $('angle').oninput=spin;spin()
 }
}

if(location.hash==='#lab')$('lab').click()
