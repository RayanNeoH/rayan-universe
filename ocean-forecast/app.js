let selectedModel=MODEL;
'use strict';
const $=s=>document.getElementById(s),say=(s,t)=>$(s).textContent=t,fmt=x=>Number.isFinite(x)?x.toFixed(4):'—',pct=x=>(100*x).toFixed(2)+'%';
let cache=[],n=0,wa,co,px=12,py=18,diff=false,span=1,timer=0,level=0,ms=0,page='view',ticket=0;

let flow=true,editing=false,sign=1,stack=[];
function traces(g,a){
 const [u,v]=lifts(F(a));
 function interp(z,x,y){
 let i=Math.floor(x),j=Math.floor(y),s=x-i,t=y-j;
 const at=(i,j)=>z[idx(j,32)*32+idx(i,32)];
 return (1-t)*((1-s)*at(i,j)+s*at(i+1,j))+t*((1-s)*at(i,j+1)+s*at(i+1,j+1))
 }
 g.save();g.lineCap='round';
 for(let pass=0;pass<2;pass++){
 g.beginPath();
 for(let i=1;i<=1200;i++){
 let x=(i*.754877666%1)*32,y=(i*.56984029%1)*32;
 for(let s=0;s<16;s++){
 let p=interp(u,x,y),q=interp(v,x,y),f=.155/Math.max(.07,Math.hypot(p,q));
 if(s===pass*10)g.moveTo(2+16*x,510-16*y);
 if(s>pass*10)g.lineTo(2+16*x,510-16*y);
 x+=p*f;y+=q*f;if(x<0||x>=32||y<0||y>=32)break
 }}
 g.lineWidth=pass?1.15:.8;g.strokeStyle=pass?'#fffae72e':'#cdf7ec33';g.stroke()
 }
 g.restore()
}
function tweak(){
 let a=cache[0].a;stack.push(a);if(stack.length>24)stack.shift();
 let b=R(band(F(a.map((v,i)=>v+sign*1.8*Math.exp((Math.cos((i%32-px)*TAU/32)+Math.cos(((i>>5)-py)*TAU/32)-2)/.1225))),32));
 let scale=Math.max(1,Math.hypot(...b)/32/.83,Math.max(...b.map(Math.abs))/5);
 reset(b.map(q=>q/scale));say('status','自绘 · 已去均值与限频 · 分布外 · 点完成后播放');
}
function mode(on){if(editing===on)return;
 editing=on;$('brush').hidden=!on;say('edit',on?'完成绘制':'改画初始场');$('edit').setAttribute('aria-pressed',on);
 $('a').classList.toggle('focus',on);
 if(on){level=3;guide();seek(0);diff=false;frame();$('a').classList.add('focus');$('a').scrollIntoView({block:'center'})}
}
$('edit').onclick=()=>{mode(!editing);frame()};
$('sign').onclick=()=>{sign=-sign;say('sign',sign>0?'＋ 逆时针':'− 顺时针')};
$('undo').onclick=()=>{if(stack.length)reset(stack.pop())};
$('restore').onclick=()=>{stack=[];reset()};
$('flow').onclick=()=>{flow=!flow;$('flow').setAttribute('aria-pressed',flow);frame()};

const cmap=[[166,254,237],[17,147,161],[8,33,51],[198,82,53],[255,242,178]];
function surface(id,a,range,probe=true){
 const canvas=$(id),g=canvas.getContext('2d'),N=128,h=R(band(F(a),N)),tmp=document.createElement('canvas');tmp.width=tmp.height=N;
 let u=tmp.getContext('2d'),d=u.createImageData(N,N);
 for(let i=0;i<h.length;i++){
 let r=h[i]/range,t=Math.min(3.9999,Math.max(0,2+2*r)),l=t|0,o=4*((N-1-(i>>7))*N+i%N);
 for(let k=0;k<3;k++)d.data[o+k]=cmap[l][k]*(1-t+l)+cmap[l+1][k]*(t-l);
 d.data[o+3]=255}
 u.putImageData(d,0,0);g.drawImage(tmp,0,0,512,512);
 if(flow&&!(diff&&id==='b'))traces(g,a);
 if(probe){
 let x=px*16+2,y=510-py*16;
 g.strokeStyle='#ffffff80';g.lineWidth=1.4;g.beginPath();g.moveTo(x,0);g.lineTo(x,512);g.moveTo(0,y);g.lineTo(512,y);g.stroke();g.beginPath();g.arc(x,y,9,0,7);g.lineWidth=5;g.strokeStyle='#021317';g.stroke();g.lineWidth=2;g.strokeStyle='#fff';g.stroke()}
}
const scaleText=r=>'−'+r+'<i></i>+'+r;
function frame(){
 let z=cache[n];surface('a',z.a,span);surface('b',diff?z.d:z.b,diff?span/4:span);
 say('status',editing?'自绘模式 · 点左图添加旋涡':diff?'右图放大差值 · 橙色偏高，青色偏低':stack.length?'自绘 · 分布外 · 预测可靠性未知':$('kind').selectedIndex===4?'分布外 · 高频压力测试，模型可能迅速失准':'同一初始涡度 · 每步 ΔT = 0.16 · t 为物理时间');
 say('clock','t = '+(n*dt).toFixed(2));say('index',n+' / 50 步');$('time').value=n;
 say('right',diff?'差值 · AI − 参考':'AI · '+$('operator').selectedOptions[0].text);$('scale').innerHTML='ω '+scaleText(span)+(diff?'　差值 '+scaleText(span/4):'')+' · 越界饱和';
 say('play',timer||working?'Ⅱ 暂停':n===50?'↻ 重播':'▶ 播放');$('next').disabled=n>=50;
 $('diff').setAttribute('aria-pressed',diff);say('diff',diff?'看预测':'看误差');
 probe();$('undo').disabled=!stack.length;
 let first=cache.findIndex(q=>q.e>=.1);
 say('cross',first>=0&&first<=n?'首次越过 10%　·　第 '+first+' 步，t = '+(first*dt).toFixed(2):'分叉观察　·　截至此步，误差低于 10%');
 $('stats').innerHTML='相对 L² <b>'+pct(z.e)+'</b>　相关系数 '+fmt(z.corr)+'　参考动能 '+fmt(z.A.E);
 if(z.A.Z<1e-24){say('stats','静水 · 绝对误差 0 · 相对误差及相关无定义');say('cross','零场保持静止，跳过网络与阈值判定')}
 refreshStability();say('perf','最近一步联合计算 '+ms.toFixed(1)+' ms · 已算至第 '+(cache.length-1)+' 步 · 色图仅作谱放大')
}
function probe(){
 let i=py*32+px,s=cache[n];
 say('point','探针 ('+(px/16).toFixed(3)+'π, '+(py/16).toFixed(3)+'π)　ω参考 '+fmt(s.a[i])+'　ω预测 '+fmt(s.b[i])+'　差 '+fmt(s.d[i]))
}
function stop(){working=false;say('progress','');if($('result').textContent.startsWith('计算中'))say('result','已中断，可重新选择');clearTimeout(timer);timer=0;ticket++;$('time').value=n;say('play',n===50?'↻ 重播':'▶ 播放')}
function reset(input){halt=null;
 stop();say('result','');let a=input||Float64Array.from(MODEL.cases[$('kind').selectedIndex].flat());
 span=Math.max(1,Math.ceil(Math.max(...a.map(Math.abs))*2)/2);
 n=0;wa=band(F(a),64);co=F(a);cache=[state(a,a,a)];ms=0;diff=false;
 say('status',stack.length?'自绘 · 分布外 · 预测可靠性未知':$('kind').selectedIndex===4?'分布外 · 高频压力测试，模型可能迅速失准':'同一初始涡度 · 每步 ΔT = 0.16 · t 为物理时间');
 frame()
}
let halt=null,working=false;
function refreshStability(){
 const q=cache[n],s=q.run;
 $('retry').hidden=!halt;
 const tag=s?('64² · '+s.ref.sub+' 子步　CFL '+s.ref.cfl.toFixed(2)+'　h '+s.ref.h.toFixed(4)):'t = 0 · 同一起点';
 say('stepTag',tag);
 say('other',s?'粗网格 32² · '+s.coarse.sub+' 子步 · CFL '+s.coarse.cfl.toFixed(3)+' · h '+s.coarse.h.toFixed(5)+'。全网格 64² 最大全谱收支偏差 '+s.ref.maxDefect.toExponential(2)+'。':'播放后显示各自实际步长。');
 if(halt){say('stats','失败步无可用对照 · L² —');say('cross','以下为最后有效读数');
 say('status',halt.side+' · '+halt.reason+'。请减弱初值，当前为第 '+n+' 步有效快照，未计算失败步误差。');
 }else if(cache[0].A.Z<1e-24)say('status','零场解析解 · 无需积分，相对误差无定义');
 else if(diff)say('status','差值图 · 橙色偏高，青色偏低');
 else if(q.e>=.1)say('status','AI 已偏离参考 ≥10% · 误差越线不等于积分失稳');
 else if(Math.sqrt(cache[0].A.Z*2)>.83)say('status','强场外推 · AI 图像平滑也可能不准');
}
function* stepper(){
 let side='参考 64²',ref,coarse;
 try{
 ref=yield* integrate(wa,24);side='粗网格 32²';coarse=yield* integrate(co,24);
 side='AI 预测';
 let ai=cache[0].A.Z<1e-24?arr(1024):network(cache.at(-1).b,selectedModel);
 if(!ai.every(Number.isFinite)||Math.max(...ai.map(Math.abs))>100)throw Error('非有限或峰值超过数值保护线 100');
 let z=state(R(band(ref.w,32)),ai,R(coarse.w.slice()));
 if(!Number.isFinite(z.e+z.coarse+z.A.E+z.B.E))throw Error('诊断异常');
 z.run={ref:ref.info,coarse:coarse.info,ai:{finite:true,peak:Math.max(...ai.map(Math.abs))}};
 return {z,ref,coarse}
 }catch(err){return {error:{side,reason:err.message,attempt:cache.length,ref:ref?.info||null,coarse:coarse?.info||null,ai:side==='AI 预测'?'guard':'not evaluated'}}}
}
function compute(id,done){
 const g=stepper();let cost=0,lastInfo=null;working=true;halt=null;
 say('play','Ⅱ 暂停');
 function tick(){
 if(ticket!==id)return;
 let start=performance.now(),x;
 do{x=g.next();if(!x.done)lastInfo={...x.value}}while(!x.done&&performance.now()-start<11);
 cost+=performance.now()-start;
 if(!x.done){say('progress','第 '+cache.length+' 步 · '+x.value.side+'² 正在积分 '+Math.round(100*x.value.elapsed/dt)+'%');requestAnimationFrame(tick);return}
 working=false;say('progress','');ms=cost;
 if(x.value.error){halt={...x.value.error,partial:lastInfo};stop();n=cache.length-1;frame();$('tour').hidden=true;document.querySelectorAll('.focus').forEach(el=>el.classList.remove('focus'));return}
 wa=x.value.ref.w;co=x.value.coarse.w;cache.push(x.value.z);done()
 }tick()
}
function seek(goal){
 stop();halt=null;const id=ticket;
 function go(){
 if(ticket!==id)return;
 if(cache.length<=goal){compute(id,()=>{n=cache.length-1;frame();if(n<goal){$('time').value=goal;requestAnimationFrame(go)}});return}
 n=goal;frame()
 }go()
}
function play(){
 if(editing)mode(false);if(timer||working){stop();return}
 stop();halt=null;if(n===50)n=0;const id=ticket;
 function step(){
 if(ticket!==id)return;
 if(n+1===cache.length){compute(id,step);return}
 n++;advance(1);if(n===50)stop();else timer=setTimeout(step,matchMedia('(prefers-reduced-motion: reduce)').matches?480:100);
 frame()
 }
 timer=setTimeout(step,0);say('play','Ⅱ 暂停')
}
$('retry').onclick=()=>{let goal=halt.attempt;halt=null;seek(goal)};
function guide(){
 document.querySelectorAll('.focus').forEach(b=>b.classList.remove('focus'));
 $('tour').hidden=level>=3;if(level>=3)return;
 let [id,t]=[['play','点播放。两片海从同一张图出发。'],['play','播放预测。两边分别计算下一帧。'],['diff','看误差，找出开始分叉的区域。']][level];
 say('step','第 '+(level+1)+'/3 步');say('hint',t);let el=$(id);el.classList.add('focus');
 let r=el.getBoundingClientRect();if(r.top<83||r.bottom>innerHeight-10)el.scrollIntoView({block:'center'})
}
function advance(i){if(level===i){level++;if(level>=3)tutorial=false;guide()}}
for(let id of ['a','b']){
 let c=$(id);
 c.onclick=e=>{let r=c.getBoundingClientRect();px=Math.min(31,Math.round((e.clientX-r.left)*32/r.width));py=Math.min(31,Math.round((r.bottom-e.clientY)*32/r.height));if(editing&&id==="a"){tweak();return}frame()};
 c.onkeydown=e=>{if(editing&&id==='a'&&e.key==='Enter'){tweak();return}if(!e.key.startsWith('Arrow'))return;e.preventDefault();px=(px+(e.key==='ArrowRight')-(e.key==='ArrowLeft')+32)%32;py=(py+(e.key==='ArrowUp')-(e.key==='ArrowDown')+32)%32;frame()}
}
$('play').onclick=play;$('next').onclick=()=>{mode(false);seek(Math.min(50,n+1))};$('zero').onclick=()=>seek(0);
$('time').oninput=e=>{mode(false);seek(+e.target.value)};$('kind').onchange=()=>{mode(false);stack=[];reset()};
$('diff').onclick=()=>{diff=!diff;frame();advance(2)};
function show(p){
 stop();if(editing)mode(false);page=p;$('labNotes').hidden=p!=='research';$('research').setAttribute('aria-pressed',p==='research');$('live').hidden=p!=='view';$('diagnostics').hidden=p!=='science';$('learn').hidden=p!=='ai';$('tour').hidden=true;
 for(let k of ['view','science','ai'])$(k).setAttribute('aria-pressed',k===p);
 if(p==='view'){frame();guide()}else if(p==='ai')learn();else if(p==='research')updateLab();else diagnostic()
}
for(let k of ['view','science','ai'])$(k).onclick=()=>show(k);
function openLab(){diff=false;document.querySelector('main').hidden=$('brief').hidden=true;$('lab').hidden=false;scrollTo(0,0);level=tutorial?1:3;show('view')}
$('enter').onclick=$('help').onclick=openLab;
$('home').onclick=()=>{stop();surface('cover',cache[0].a,span,false);$('cs').innerHTML=scaleText(span);document.querySelector('main').hidden=$('brief').hidden=false;$('lab').hidden=true;scrollTo(0,0)};
$('skip').onclick=()=>{level=3;guide()};
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
reset();surface('cover',cache[0].a,span,false);$('cs').innerHTML=scaleText(span);

function plot(id,x,lines,at){
 const c=$(id),g=c.getContext('2d'),w=c.width=c.clientWidth<500?500:840,H=c.height=310;
 let min=Math.min(...lines.flat()),max=Math.max(...lines.flat());if(min===max)max+=.01;
 let X=j=>88+(w-120)*(x[j]-x[0])/Math.max(1,x.at(-1)-x[0]),Y=v=>260-230*(v-min)/(max-min);
 g.font='21px system-ui';g.textAlign='right';g.fillStyle='#aecfcc';g.strokeStyle='#22464a';
 for(let i=0;i<=4;i++){let v=min+(max-min)*i/4;g.fillText(v.toFixed(2),83,Y(v)+6);g.fillRect(87,Y(v),2,2);g.beginPath();g.moveTo(88,Y(v));g.lineTo(w-32,Y(v));g.stroke()}
 g.textAlign='center';for(let i of new Set([0,x.length>>1,x.length-1]))g.fillText(x[i],X(i),296);
 lines.forEach((l,k)=>{g.beginPath();l.forEach((v,i)=>g.lineTo(X(i),Y(v)));g.lineWidth=3;g.strokeStyle=g.fillStyle=k?'#ffb372':'#5cdecc';g.stroke();if(at!=null){g.beginPath();g.arc(X(at),Y(l[at]),6,0,7);g.fill()}})
}
function diagnostic(){quickRead();
 let z=cache[n],p=cache[n-1],budget=k=>n?((z[k].E-p[k].E)/dt+nu*(z[k].Z+p[k].Z)).toExponential(2):'—';
 say('fixed','第 '+n+' 步　t = '+(n*dt).toFixed(2)+'　·　相关 '+fmt(z.corr));
 $('values').innerHTML='<table><tr><th>无量纲</th><th>参考</th><th>FNO</th></tr>'+['E 动能','Z 拟涡能','收支偏差'].map((q,i)=>'<tr><td>'+q+'</td>'+['A','B'].map(k=>'<td>'+[fmt(z[k].E),fmt(z[k].Z),budget(k)][i]+'</td>').join('')+'</tr>').join('')+'</table><p>相对误差　FNO <b>'+pct(z.e)+'</b>　32² 谱法 '+pct(z.coarse)+' · 曲线显示已计算区间，圆点为当前步。</p>';
 if(z.A.Z<1e-24)say('values','零参考范数，误差曲线占零位，相关和相对误差均无定义。E = Z = 0。');plot('history',cache.map((z,i)=>i),['coarse','e'].map(k=>cache.map(d=>100*d[k])),n);
 plot('spec',Array.from({length:14},(_,i)=>i+1),[z.A,z.B].map(o=>Array.from(o.spec.slice(1,15),v=>Math.log10(Math.max(1e-12,v)))));
 $('formulas').innerHTML=`<details open><summary>读图 · 尺度与误差</summary><p>波数 k 越大，细节越小，波长约 2π/k。壳 k 汇总 k−½ ≤ |q| &lt; k+½ 的动能。k &gt; 10 只剩方形截断的角落，谱显示下限 10⁻¹²。</p>
 <div class="eq">E(k) = ½ Σ壳 |ω̂(q)|² / |q|²</div><p>ω̂ = N⁻² Σ ω(x) exp(−i q·x)。相对误差 ‖预测−参考‖₂ / ‖参考‖₂。相关系数是两个零均值场的归一化内积，只衡量形状一致性。</p></details>
 <details><summary>涡度如何决定速度？</summary><p>粘性、不可压、无外力。流函数 ψ 满足 Δψ = ω，速度 u = (−ψᵧ, ψₓ)，均流与平均涡度为零。</p><div class="eq">∂ₜω + u·∇ω = 0.008 ∇²ω</div><p>周期伪谱法保留各轴 |qᵢ| &lt; N/3，抑制混叠。每个预测步 ΔT = 0.16 由 RK4 按速度和黏性自适应细分，h ≤ 0.04。参考在 64² 独立演化，只在输出时谱投影到 32²，与粗网格及 FNO 对齐。</p></details>
 <details><summary>能量为什么会减少？</summary><div class="eq">E = ½〈|u|²〉　Z = ½〈ω²〉<br>dE/dt = −2νZ　 dZ/dt = −ν〈|∇ω|²〉</div><p>尖括号表示空间平均。黏性耗散使动能和涡度平方均值降低。偏差 = (Eₙ−Eₙ₋₁)/ΔT + ν(Zₙ+Zₙ₋₁)。全场预算成立。两者均在相同谱带上计算。参考场与截去的小尺度仍交换能量，因此投影后预算不必为零，另有时间求积误差。请对照两列，不要把偏差都归于模型。</p></details>`
}
function learn(){
 let v=cache[n].B.z,g=$('modes').getContext('2d'),mag=Array.from({length:1024},(_,i)=>Math.hypot(v[2*i],v[2*i+1])),peak=Math.max(1e-16,...mag),ratio=0;
 for(let y=-16;y<16;y++)for(let x=-16;x<16;x++){
 let a=mag[idx(y,32)*32+idx(x,32)];if(Math.max(Math.abs(x),Math.abs(y))<=7)ratio+=a*a;
 g.fillStyle='hsl(174,62%,'+(6+85*Math.log1p(100*a/peak)/Math.log(101))+'%)';g.fillRect((x+16)*12,(15-y)*12,11,11)}
 g.strokeStyle='#ffc283';g.lineWidth=2;g.strokeRect(108,96,180,180);
 $('frequency').innerHTML='<p>第 '+n+' 步的神经海 ω · 横向 kₓ →，纵向 kᵧ ↑，各轴 −16 至 15。亮度按 log(1+100|ω̂|/峰值) 映射。金框覆盖输入拟涡能的 '+(cache[n].B.Z<1e-24?'—':pct(ratio/(2*cache[n].B.Z)))+'。</p>';
 $('model').innerHTML=`<p>这是实际输入频谱。每层的谱分支只混合框内的模态，局部分支仍能传递细节。看见大尺度不等于能长期保持小尺度。</p>
 <details><summary>拆开 FNO · 43,464 个可训练实参数</summary><p>由整张 ω 计算两个速度分量和空间导数。输入 (ω,u,v,0.36ωₓ,0.36ωᵧ) / σ，训练集 σ ≈ 0.63665。线性升维 5 → 8，经过三层，再投影 8 → 1。</p>
 <div class="eq">h′ = SiLU(Ah + b + ℱ⁻¹[Wₖ ℱ(h)ₖ])</div><p>SiLU(z) = z/(1+e⁻ᶻ)。每层各轴 |kᵢ| ≤ 7，每个独立模态一组复数 8 × 8 权重。113 个代表波数，负波数共轭，零模实数。傅里叶正变换除以 32²，逆变换求和。</p>
 <div class="eq">ω′ = exp(νΔT Δ) ω + ΔT σ P₁₀ Qh₃</div><p>扩散由解析因子推进，网络学习剩余修正。P₁₀ 截去零模及各轴超过 10 的频率。每次预测重新作为输入，期间不读参考答案。</p></details>`;
 let h=MODEL.history;plot('loss',h.map(q=>q[0]),[1,3].map(i=>h.map(q=>Math.log10(q[i]))));
 $('bench').innerHTML='<p>Adam · 每批 6 对 · 训练目标为 [(预测−参考)/(ΔT σ)]² 的均值。200 条训练轨迹各 20 对。按另 24 条验证轨迹的十步误差选第 4800 次更新。</p><h3>未见轨迹 · 平均相对误差 %</h3><table><tr><th>步数</th><th>1</th><th>10</th><th>20</th><th>50</th></tr>'+['fno','cnn','coarse','persist','diffuse','stress'].map((k,i)=>'<tr><td>'+['FNO','CNN','32² 谱法','原场不变','仅扩散','高频 FNO'][i]+'</td>'+[1,10,20,50].map(j=>'<td>'+((k==='stress'?MODEL.tests.stress.fno:k==='diffuse'?diffuseTest:MODEL.tests.test[k])[j]*100).toFixed(j===1&&k==='coarse'?4:2)+'</td>').join('')+'</tr>').join('')+'</table><p>前五行同一批 32 条，仅扩散保留 exp(−ν|k|²t) 衰减，忽略平流。末行为另 4 条高频场。CNN 是训练预算不同的局部卷积对照。50 步时 CNN 更准，粗网格积分在这里最可靠。只对固定黏性和网格测试。</p>'
}
$('history').onclick=e=>{
 let c=$('history'),r=c.getBoundingClientRect();
 n=Math.round(Math.max(0,Math.min(1,((e.clientX-r.left)*c.width/r.width-88)/(c.width-120)))*(cache.length-1));
 show('view');scrollTo(0,0)
};
['early','mid','late'].forEach((k,i)=>$(k).onclick=()=>{
 if(cache[0].A.Z<1e-24){say('result','静水无相对误差，先画一笔。');return}mode(false);stop();halt=null;let id=ticket;n=0;diff=false;
 function check(){
 if(ticket!==id)return;
 
 let hit=cache[n].e>=.1;
 if(hit||n===50){
 let ans=n<=10?0:n<=30?1:2;
 say('result',(i===ans?'猜中了！':'再试一种初始场？')+(hit?'第 '+n+' 步达到 '+pct(cache[n].e):'至第 50 步仍未达到')+'。已停在对应时刻。');diff=true;frame();return}
 say('result','计算中 · '+n+' / 50');frame();requestAnimationFrame(()=>{if(ticket===id){let follow=()=>{n++;check()};if(n+1===cache.length)compute(id,follow);else follow()}})
 }check()
});

const diffuseTest=[2.38558830271911E-16,0.06559574349606254,0.12902607539564,0.18953848756096758,0.24654820392444263,0.2996391080489777,0.3485513924403087,0.39316306776497534,0.4334702678661176,0.4695688906591766,0.501638235845345,0.529926218323975,0.5547355285850433,0.5764100664998094,0.5953207701533739,0.6118500033647938,0.6263742702344899,0.6392462972564743,0.6507788344725486,0.6612327526417071,0.6708109771677423,0.6796581179645481,0.6878643085923042,0.6954721093025636,0.7024865160623128,0.708887935495679,0.7146468837142174,0.7197387506587947,0.7241574557832581,0.7279276196257378,0.7311148997861631,0.7338320844339369,0.7362339290296558,0.7384910056551771,0.7407459609742245,0.743082039535666,0.7455260350766829,0.7480686126965924,0.7506828463007992,0.7533400129597272,0.756021754241189,0.7587252186249772,0.7614608411416812,0.7642445829015665,0.7670870988813475,0.7699839689665804,0.7729125564695423,0.7758378235816258,0.7787228056273006,0.7815369590602655,0.7842590539241587];
