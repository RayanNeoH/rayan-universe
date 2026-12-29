'use strict';
const $=id=>document.getElementById(id),say=(id,t)=>$(id).textContent=t,
 unpack=s=>new Float32Array(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer),
 pct=x=>(100*x).toFixed(3)+'%',fmt=x=>x.toFixed(4),sci=x=>x.toExponential(2);
B.ref=unpack(B.ref);B.fields=B.fields.map(p=>p.map(unpack));
let models;const names={u:'速度 u',err:'绝对误差',r:'物理残差'},waves={speed:'速率',w:'涡度',p:'相对压力',err:'误差'};
let sea=false,j=0,x=112,y=40,key='u',dots=false,stage=0,k=0,timer=0,rate=1;
const points=unpack(B.points);
const palette=[[100,222,221],[19,116,144],[9,35,48],[186,69,58],[255,222,130]];
function map(id,z,n,h,max,still=false){
 let c=$(id).getContext('2d'),a=document.createElement('canvas');a.width=n;a.height=h;
 let d=a.getContext('2d'),im=d.createImageData(n,h);
 for(let i=0;i<n*h;i++){
 let u=Math.min(3.99999,Math.max(0,2+2*z[i]/max)),l=Math.floor(u);
 let k=4*(sea?(h-1-Math.floor(i/n))*n+i%n:i);
 for(let b=0;b<3;b++)im.data[k+b]=palette[l][b]+(palette[l+1][b]-palette[l][b])*(u-l);
 im.data[k+3]=255}
 d.putImageData(im,0,0);c.imageSmoothingEnabled=n>20;c.drawImage(a,0,0,660,332);
 if(still){if(id==='strip'){c.fillStyle='white';c.fillRect(0,(pos+.5)*332/81,660,2)}return}if(!sea&&dots&&id==='left'){
 for(let l=0;l<2120;l++){
 c.fillStyle=l<1800?'#ffffff99':l<1960?'#f9cf67':'#75fff6';
 let s=l<1800?2:5;c.fillRect(Math.max(0,Math.min(660-s,(1+points[2*l])*330)),Math.min(332-s,332*points[2*l+1]),s,s)
 }}
 let X=660*(x+.5)/(sea?100:257),Y=332*(sea?49.5-y:y+.5)/(sea?50:81);
 c.beginPath();c.moveTo(0,Y);c.lineTo(660,Y);c.moveTo(X,0);c.lineTo(X,332);c.strokeStyle='#ffffffaa';c.lineWidth=1;c.stroke();c.beginPath();c.arc(X,Y,8,0,7);c.strokeStyle='#132e38';c.lineWidth=6;c.stroke();c.strokeStyle='white';c.lineWidth=3;c.stroke();
}
function legend(max,pos){
 $('legend').innerHTML=(pos?'0':'−'+max)+' <i class="'+(pos?'pos':'')+'"></i> '+max+'　'+('x −1→1 · t 0↓1')}
function plot(a,b,index,lo,hi){
 let c=$('plot').getContext('2d');c.clearRect(0,0,720,244);c.font='24px monospace';
 let X=i=>100+i*592/(a.length-1),Y=v=>205-175*(v-lo)/(hi-lo);
 for(let v of [lo,(lo+hi)/2,hi]){
 c.fillStyle='#415b62';c.fillText(v.toFixed(sea?2:1),0,Y(v)+7);c.fillStyle='#c6cdc7';c.fillRect(99,Y(v),600,2)}
 c.fillStyle='#20343c';c.fillRect(X(index),22,2,188);
 for(let [arr,color] of [[a,'#167282'],[b,'#cc4a22']]){
 c.strokeStyle=color;c.lineWidth=4;c.beginPath();arr.forEach((v,i)=>c.lineTo(X(i),Y(v)));c.stroke();c.setLineDash([11,6])}
 c.setLineDash([]);c.fillText('x −1',90,239);c.fillText('1',680,239)
}
function rows(list){$('numbers').innerHTML=list.map(([k,v])=>'<div class="row">'+k+'<span>'+v+'</span></div>').join('')}
function render(){
 say('axes','x −1 → 1　·　t 0 ↓ 1　·　无量纲');
 j=k;dashboard();$('step').value=j;$('time').value=y;
 for(const b of $('tools').children)b.setAttribute('aria-pressed',b.id==='dots'?dots:b.id==='f'+key)
 if(!sea){
 let [u,r]=B.fields[j],ref=B.ref,h=B.history[j],i=y*257+x,t=(y/80).toFixed(4),err=u.map((v,i)=>Math.abs(v-ref[i]));
 let max=1.1;
 say('control','迭代 '+h[0]+' 次');say('a','PINN　'+names[key]+'　'+fmt((key==='u'?u:key==='r'?r:err)[i]));say('b',key==='u'?'参考解　u　'+fmt(ref[i]):(key==='r'?'绝对误差　'+fmt(err[i]):'物理残差　'+fmt(r[i])));
 say('sub',key==='u'?'时间从上向下。看预测怎样一步步接近参考解。':'残差越接近零，越符合方程。误差越小，越接近参考解。');
 if(key==='u'){map('left',u,257,81,max);map('right',ref,257,81,max);legend(max,false)}
 else{
 let m=.3,e=.2;
 map('left',key==='r'?r:err,257,81,key==='r'?m:e);map('right',key==='r'?err:r,257,81,key==='r'?e:m);
 $('legend').innerHTML='残差 −'+m+' <i></i> '+m+'　绝对误差 0 <i class="pos"></i> '+e+'　越界饱和';}
 say('probe','x '+fmt(x/128-1)+'　t '+t+'　预测 '+fmt(u[i])+'　参考 '+fmt(ref[i])+'　差值绝对值 '+fmt(err[i])+'　残差 '+fmt(r[i]));
 if(dots)say('sub','白点检查方程，顶边金点约束初值，两侧青点约束边界。');say('clock','剖面 t '+t);say('lineTitle','沿 x 切开 · 速度 u');say('caption','青实线为参考解，橙虚线为模型。竖线是探针位置。');
 let m=Math.max(1.1,...u.map(Math.abs));plot(ref.slice(y*257,y*257+257),u.slice(y*257,y*257+257),x,-m,m);
 say('metric','全网格相对 L²　'+pct(h[5]));rows([['方程损失',sci(h[1])],['初值损失',sci(h[2])],['边界损失',sci(h[3])],['网格残差 RMS',sci(h[6])],['最大绝对误差',fmt(h[7])],['累计训练',h[4].toFixed(1)+' s']])
 }
}
const notes=[
`<h3>从初值推断整段演化</h3>
<p>uₜ + u uₓ − ν uₓₓ = 0，ν = 0.01/π。x ∈ [−1,1]，t ∈ [0,1]。初值 u(x,0) = −sin(πx)，边界 u(±1,t) = 0。对流使中心变陡，黏性使它保持光滑。</p>
<p>令 f 为方程左边。L = ⟨f²⟩ + 5⟨(u + sin πx)²⟩初 + 5⟨u²⟩边。三项分别在 1800、160、160 个固定点取均值。600 个方程点集中在 |x|≤0.06。网络输入 x、2t−1、asinh(60x)/5、tanh(22x)，三层各 28 个 tanh 单元。用 L-BFGS-B 优化，滑杆只切换真实存档。</p>
<p>Cole–Hopf 参考解取周期延拓的 −sin π(x−s) 加权平均，权重 exp[−cos π(x−s)/(2πν)−s²/(4νt)]。s 在 [−2,2) 取 2048 点，t=0 直接取初值。参考场未用于训练。相对 L² = √(Σ误差² / Σ参考²)，网格 257×81，含初边界。残差为网络微分结果，残差小不保证解准确。速度色标固定 ±1.1，越界饱和，绝对误差固定 0–0.2，残差固定 ±0.3，超出色标饱和，探针保留实际读数。</p>`];


function locked(){return !!timer}
function dashboard(){
 $('step').disabled=$('jump').disabled=locked();
 if(!sea)say('axes','整幅 x–t 解 · x −1 → 1，t 0 ↓ 1 · 剖面 t = '+(y/80).toFixed(4));if(sea)say('axes','物理 t = '+(j/10).toFixed(1)+'　x 1 → 8　y −2 ↑ 2 · 无量纲');
 $('time').disabled=locked();$('goFlow').hidden=k!==(sea?12:16);
 if(locked()&&stage===1)say('hint','整幅时空图一起学习，白线剖面固定。播完或暂停后继续。');
 let a=B.history,h=a[k];$('epoch').max=a.length-1;$('epoch').value=k;
 say('iter','迭代 '+h[0]+' 次');say('frame',(k+1)+' / '+a.length);
 say('play',timer?'Ⅱ 暂停训练':k===a.length-1?'↻ 重播训练':k?'▶ 继续训练':'▶ 播放训练')
 say('summary',sea?'ν '+h[3].toFixed(6)+'　参考 0.01　偏差 '+pct(Math.abs(h[3]-.01)/.01):'全场误差 '+pct(h[5])+'　方程损失 '+sci(h[1]))

 let items=[['全场相对 L²',a,5],['方程 PDE',a,1],['初值 IC',a,2],['边界 BC',a,3]];
 if(!$('curves').children.length)for(let i=0;i<4;i++)$('curves').insertAdjacentHTML('beforeend','<div><div class="datum"><span id="n'+i+'"></span><output id="d'+i+'"></output></div><canvas width="600" height="128" id="c'+i+'"></canvas></div>')
 items.forEach(([name,hist,col],i)=>{
 let nu=sea&&!i,v=hist[k][col],s=hist.map(r=>nu?r[col]:Math.log10(r[col]));
 say('n'+i,name);say('d'+i,nu?v.toFixed(7):!i?pct(v):sci(v));
 let c=$('c'+i).getContext('2d'),X=r=>102+r*480/(s.length-1),lo=Math.min(...s),hi=Math.max(...s),Y=r=>112-(r-lo)*96/(hi-lo);
 c.clearRect(0,0,600,128);
 c.fillStyle='#c6d5d1';for(let q of [16,64,112])c.fillRect(99,q,500,2);c.font='22px monospace';c.fillStyle='#38555a';for(let v of [hi,lo])c.fillText(nu?v.toFixed(4):(10**v).toExponential(0),1,Y(v)+6);
 if(nu){c.fillStyle='#b23b25';for(let q=100;q<600;q+=20)c.fillRect(q,Y(.01),11,3)}
 c.fillStyle='#c44c22';c.fillRect(X(k)-1,0,3,128);
 for(let end of [s.length-1,k]){
 c.strokeStyle=end===k?'#076577':'#a7bab6';c.lineWidth=4;c.beginPath();
 for(let q=0;q<=end;q++)c.lineTo(X(q),Y(s[q]));c.stroke()}
 s.forEach((r,q)=>{c.fillStyle=q===k?'#da501d':q<k?'#076577':'#90a6a3';c.beginPath();c.arc(X(q),Y(r),q===k?9:4,0,7);c.fill()})
 })
 say('teach','初值告诉网络水从哪里出发，边界规定两端静止，方程检查中间每个采样点的变化。')
}
function stop(){let a=locked()&&stage===1;clearTimeout(timer);timer=0;if(a)advance(1)}
function seek(q){stop();k=Math.max(0,Math.min(+q,+$('epoch').max));render()}
function tick(){
 k++;timer=k<+$('epoch').max?setTimeout(tick,670/rate):0;render();if(!timer)advance(1)
}
$('play').onclick=()=>{
 if(timer){stop();render();advance(1);return}
 if(k===+$('epoch').max)k=0;
 timer=setTimeout(tick,670/rate);render();if(stage===0){stage=1;guide(false);render()}
};
$('epoch').onpointerdown=()=>{if(timer){stop();render()}};
$('epoch').oninput=e=>seek(e.target.value);$('prev').onclick=()=>seek(k-1);$('next').onclick=()=>seek(k+1);$('reset').onclick=()=>seek(0);
$('rate').onclick=()=>{rate=rate===1?2:rate===2?.5:1;say('rate',rate+'×')};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&timer){stop();render()}});

function guide(scroll=true){
 document.querySelectorAll('.focus').forEach(el=>el.classList.remove('focus'));
 let steps=[['left','随机网络还不懂水流。点预测图，和参考解比一比。'],
 ['play','点「播放训练」，看预测怎样接近参考解。'],
 ['fr','点「物理残差」，找不符合方程的地方。'],
 ['peak','点「找最大误差」，看它和最大残差是否重合。'],
 ['fu','切回「速度 u」，比较探针处的两个读数。']];
 $('guide').hidden=stage>=steps.length;if($('guide').hidden)return;
 let [id,text]=steps[stage];if(id==='left'&&key==='p')id='right';
 if(stage===1&&k)text='点高亮的播放键，继续回放训练。';
 say('count',(stage+1)+' / '+steps.length);say('hint',text);
 let el=$(id);el.classList.add('focus');
 if(scroll)requestAnimationFrame(()=>{if($('training').hidden||physical||$('workspace').hidden)return;
 let r=el.getBoundingClientRect(),top=$('guide').getBoundingClientRect().bottom;
 if(r.bottom>innerHeight-12)window.scrollBy(0,r.bottom-innerHeight+20);
 else if(r.top<top+9)window.scrollBy(0,r.top-$('guide').offsetHeight-26)
 })
}
function advance(n){if(stage===n){stage++;guide()}}
$('time').oninput=e=>{y=+e.target.value;render()};
for(const id of ['left','right']){
 let c=$(id);
 function sample(e){if(locked())return;
 let r=c.getBoundingClientRect(),nx=sea?100:257,ny=sea?50:81;
 if(e.type==='keydown'){
 if(!e.key.startsWith('Arrow'))return;e.preventDefault();
 x+=(e.key==='ArrowRight')-(e.key==='ArrowLeft');y+=((e.key==='ArrowDown')-(e.key==='ArrowUp'))*(sea?-1:1)
 }else{
 x=Math.floor((e.clientX-r.x)*nx/r.width);y=Math.floor((e.clientY-r.y)*ny/r.height);if(sea)y=49-y
 }
 x=Math.max(0,Math.min(nx-1,x));y=Math.max(0,Math.min(ny-1,y));render();if(e.type==='keydown')finish()}
 function finish(){if(locked())return;if(sea&&stage===4&&id==='right'){advance(4)}else if(stage===0){advance(0);if(timer&&!sea)advance(1);if(sea)render()}}
 c.onpointerdown=e=>{e.preventDefault();c.setPointerCapture(e.pointerId);sample(e)};
 c.onpointerup=e=>{e.preventDefault();finish()};
 c.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});c.onpointermove=e=>{if(e.buttons)sample(e)};c.onkeydown=sample
}
function openCase(w){
 stop();k=0;sea=w;j=0;stage=0;x=w?47:112;y=w?25:40;key='u';dots=w;
 $('one').setAttribute('aria-pressed',!w);
 $('left').parentElement.hidden=false;$('slice').hidden=w;$('water').hidden=!w;
 $('compare').hidden=!w;$('verdict').hidden=true;say('title','两股流，在哪里相遇？');
 say('sub','Burgers 方程 · 时间从上向下流。左边从随机权重起步，右边是参考答案。');
 say('jump','看终轮');$('text').innerHTML=notes[+w];$('math').open=false;
 $('tools').replaceChildren();
 for(let [k,t] of Object.entries(w?{...waves,dots:'观测点'}:{...names,dots:'采样点'})){
 let b=document.createElement('button');b.id=k==='dots'?k:'f'+k;b.textContent=t;
 b.onclick=()=>{if(k==='dots')dots=!dots;else key=k;render();if(sea&&k==='err')advance(3);if(!sea&&k==='r')advance(2);if(!sea&&k==='u')advance(4);guide(false)};
 $('tools').append(b)}
 if(!w){let btn=document.createElement('button');btn.id='peak';btn.textContent='找最大误差';btn.onclick=()=>{
 stop();let u=B.fields[j][0],k=0;for(let i=1;i<u.length;i++)if(Math.abs(u[i]-B.ref[i])>Math.abs(u[k]-B.ref[k]))k=i;
 x=k%257;y=Math.floor(k/257);key='err';render();advance(3)};$('tools').append(btn)}
 $('water').hidden=!w;
 render();guide()
}

let ocean=false,show=0,review=false;
function drawTask(){
 const q=+$('moment').value,c=$('picture').getContext('2d'),d=$('section').getContext('2d');
 c.clearRect(0,0,800,400);c.font='30px sans-serif';c.fillStyle='#f9f2d8';c.strokeStyle='#edcf83';c.lineWidth=2
 say('now','t = '+(ocean?(q/10).toFixed(1):(q/80).toFixed(4)));
 let a=document.createElement('canvas');a.width=257;a.height=81;
 let z=a.getContext('2d'),im=z.createImageData(257,81);
 B.ref.forEach((v,i)=>{let f=Math.min(3.99999,2+2*v),l=Math.floor(f);for(let b=0;b<3;b++)im.data[i*4+b]=palette[l][b]+(palette[l+1][b]-palette[l][b])*(f-l);im.data[i*4+3]=255});
 z.putImageData(im,0,0);c.drawImage(a,100,55,650,285);
 c.fillText('参考速度 u　·　位置 x →',202,36);c.fillText('0',61,73);c.fillText('1',61,342);c.fillText('t ↓',18,202);c.fillText('−1',84,380);c.fillText('0',416,380);c.fillText('1',734,380);
 c.fillRect(96,54+285*q/80,659,3);
 d.clearRect(0,0,800,270);d.font='30px sans-serif';d.fillStyle='#133640';d.fillText('速度 u',0,29);d.fillText(q?'初始 · 虚线　当前 · 实线':'初始剖面 t = 0',308,29);d.fillText('+1',0,66);d.fillText('−1',0,226);d.fillText('−1',54,261);d.fillText('x = 0',367,261);d.fillText('1',740,261);
 d.fillRect(70,138,680,2);
 for(let t of [0,q]){d.setLineDash(t===0&&q?[12,9]:[]);d.lineWidth=5;d.strokeStyle=t===0&&q?'#a29278':'#117180';d.beginPath();for(let i=0;i<257;i++)d.lineTo(70+i*680/256,138-82*B.ref[t*257+i]);d.stroke()}
 d.fillStyle='#aa421c';d.fillText('→',220,129);d.fillText('←',560,174);
 say('see',q===0?'先拖动时间。白线是当前剖面，左右两股流正在靠近。':q<26?'速度大的部分追上前面的慢流，中心的斜率越来越陡。':'两股流在中心形成很薄的过渡层。黏性让速度仍然连续。')
}
function halt(){clearInterval(show);show=0;say('anim','▶ 演示')}
$('moment').oninput=()=>{halt();drawTask()};
$('anim').onclick=()=>{
 if(show)return halt();
 let m=$('moment');if(+m.value===+m.max)m.value=0;
 say('anim','Ⅱ 暂停');show=setInterval(()=>{m.stepUp();drawTask();if(+m.value===+m.max)halt()},ocean?340:80)
};
function brief(w,again=false){freeze();card(w);
 stop();halt();ocean=w;review=again;$('mission').hidden=false;$('workspace').hidden=true;$('help').hidden=true;
 $('one').setAttribute('aria-pressed',!w);
 say('question','只看第一刻，能算出之后的速度吗？');
 say('intro','想象一条直线上的水，左半边向右，右半边向左。给 AI 第一刻的速度和流动方程，让它预测每个位置、每个时刻的速度。')
 $('section').hidden=w;$('moment').max=w?20:80;$('moment').value=0;
 $('key').innerHTML='← −1 <i></i> +1 →　深色为 0';
 $('facts').innerHTML='<p><b>已知</b>初始速度 −sin(πx)，两端 x = ±1 始终静止。黏性 ν = 0.01/π ≈ 0.003183。</p><p><b>要找</b>输入 (x,t)，输出带方向的速度 u。x 从 −1 到 1，时间 t 从 0 向下到 1。各量均无量纲。</p><p><b>怎样核对</b>训练只用初值、边界和 Burgers 方程。上方参考解只用于检验。</p>';
 $('basis').innerHTML=notes[+w];say('enter',again?'回到刚才的实验 →':'进入实验 →');drawTask();scrollTo(0,0)
}
function enter(){
 halt();$('mission').hidden=true;$('workspace').hidden=false;$('help').hidden=false;scrollTo(0,0);
 if(review&&chosen){switchMode(physical)}else{
 chosen=false;physical=false;sea=ocean;pos=0;phase=0;channel='speed';$('mapToggle').open=false;
 $('training').hidden=$('physical').hidden=$('help').hidden=true;
 $('trainTab').setAttribute('aria-pressed',false);$('flowTab').setAttribute('aria-pressed',false);
 $('workspace').classList.add('choice');$('choose').hidden=false;
 say('choose','选一种看法。先看网络怎样学会整幅时空图，或直接看终轮模型的 81 帧速度剖面。');
 $('modes').scrollIntoView({block:'start'})
}
}
$('enter').onclick=$('pass').onclick=enter;$('about').onclick=()=>brief(sea,true);

let chosen=false,physical=false,pos=0,clockwork=0,phase=0,channel='speed';
function card(w){
 let name='3 层 × 28 · 全连接 MLP';
 let html='<p>网络把坐标映射到场值。每次直接查询一个时刻，无需把上一帧喂回网络。PINN 指在训练中加入物理约束。</p><div class="net">'+('(x, t) → 4 特征')+' → <b>'+name+'</b> → '+('u')+'</div><p>结构示意 · 隐藏层 h = tanh(Wh₀ + b)，输出层为线性映射。L-BFGS-B 优化。</p>'+
 ('<p>输入 x、2t−1、asinh(60x)/5、tanh(22x)。共 1,793 个参数，优化 3,500 次。方程检查 1,800 点，初始和边界各 160 点。目标 L = Lᴘᴅᴇ + 5 L初 + 5 L边，分别为方程残差与两项约束的均方误差。</p>');
 $('architecture').innerHTML=$('modelBody').innerHTML=html;
 say('modelHeader','模型 · '+name+'　查看结构');
 $('physMath').innerHTML=notes[+w];document.querySelectorAll('.arch').forEach(el=>el.open=false)
}
function profile(){
 const c=$('curve').getContext('2d'),a=B.ref.subarray(pos*257,pos*257+257),b=B.fields[16][0].subarray(pos*257,pos*257+257);
 c.clearRect(0,0,850,380);c.font='36px monospace';c.fillStyle='#163943';
 for(let i=-1;i<=1;i++){
 c.fillText(i,20,185-i*131);c.fillText(i,432+i*362,354);
 c.fillStyle='#b7cbc7';c.fillRect(82,176-i*131,720,2);c.fillRect(82+i*360+360,30,1,292);c.fillStyle='#163943'}
 c.fillText('u',22,27);c.fillText('x',822,354);
 for(let z of [a,b]){
 c.beginPath();c.lineWidth=z===a?8:5;c.strokeStyle=z===a?'#087882':'#ce4417';
 c.setLineDash(z===a?[]:[15,10]);z.forEach((q,i)=>c.lineTo(82+i*720/256,176-131*q));c.stroke()}
 let e=0,s=0,peak=0;
 a.forEach((q,i)=>{let d=Math.abs(q-b[i]);e+=d*d;s+=q*q;peak=Math.max(peak,d)});
 say('current','当前剖面相对 L² '+pct(Math.sqrt(e/s))+'　最大绝对误差 '+fmt(peak));
 say('context','两端固定为 0。正速度向右，负速度向左。中心附近越陡，速度在越短的距离内改变方向。');
 if($('mapToggle').open)map('strip',B.fields[16][0],257,81,1.1,true)
}
function paint(){
 let n=sea?20:80;
 $('instant').max=n;$('instant').value=pos;
 say('tick','t = '+(pos/(sea?10:80)).toFixed(sea?1:4));say('length',(pos+1)+' / '+(n+1));
 say('move',clockwork?'Ⅱ 暂停流动':'▶ 播放流动');
 say('frozen','权重已冻结 · 第 '+(sea?3000:3500)+' 次迭代');
 say('cadence','物理 t = 0–1 · 每帧 0.0125 · 末帧停止');
 profile()
}

function freeze(){clearInterval(clockwork);clockwork=0}
function tips(){
 document.querySelectorAll('.focus').forEach(e=>e.classList.remove('focus'));
 $('fg').hidden=phase>=3;if(phase>=3)return;
 let id=['move','forward','mapToggle'][phase];
 say('fc',(phase+1)+' / 3');say('fh',['播放流动，只有物理时间在变。','点后一帧，停下来细看。','展开时空图，白线就是当前时刻。'][phase]);
 let el=id==='mapToggle'?$('mapToggle').firstElementChild:$(id);
 el.classList.add('focus');
 let r=el.getBoundingClientRect();if(r.bottom>innerHeight-14||r.top<$('fg').getBoundingClientRect().bottom+5)el.scrollIntoView({block:'center'})
}
function switchMode(f){
 let first=!chosen;chosen=true;$('workspace').classList.remove('choice');$('choose').hidden=true;$('help').hidden=false;if(first)openCase(ocean);
 clearTimeout(timer);timer=0;freeze();physical=f;
 $('training').hidden=f;$('physical').hidden=!f;
 $('flowTab').setAttribute('aria-pressed',f);$('trainTab').setAttribute('aria-pressed',!f);
 document.querySelectorAll('.focus').forEach(e=>e.classList.remove('focus'));
 if(!f){render();guide(true)}else{
 $('profile').hidden=$('mapToggle').hidden=sea;$('space').hidden=!sea;
 paint();tips()}
 $('modes').scrollIntoView({block:'start'})
}
$('move').onclick=()=>{
 if(clockwork){freeze();paint();return}
 if(pos===(sea?20:80))pos=0;
 clockwork=setInterval(()=>{pos=(pos+1)%(sea?21:81);if(!sea&&pos===80)freeze();paint()},sea?360:110);
 paint();if(phase===0){phase++;tips()}
};
function jumpTime(i){freeze();pos=Math.max(0,Math.min(sea?20:80,i));paint()}
$('instant').onpointerdown=()=>jumpTime(pos);$('instant').oninput=e=>jumpTime(+e.target.value);
$('back').onclick=()=>jumpTime(pos-1);$('origin').onclick=()=>jumpTime(0);
$('forward').onclick=()=>{jumpTime(pos+1);if(phase===1){phase++;tips()}};
$('mapToggle').ontoggle=()=>{if(physical&&!sea&&$('mapToggle').open){profile();if(phase===2){phase++;tips()}}};
$('fs').onclick=()=>{phase=3;tips()};
$('flowTab').onclick=$('goFlow').onclick=()=>switchMode(true);
$('trainTab').onclick=()=>switchMode(false);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&clockwork){freeze();paint()}});
$('one').onclick=()=>brief(false);
$('help').onclick=()=>{if(physical){phase=0;pos=0;$('mapToggle').open=false;switchMode(true)}else{openCase(sea);switchMode(false)}};
$('skip').onclick=()=>{stage=6;guide();render()};
brief(false);