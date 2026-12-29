'use strict';
let draft,origin,label,historyPen=[],orientation=1,tutorial=true,importInfo='',dirty=true;
const peak=a=>Math.max(...a.map(Math.abs)),rms=a=>Math.hypot(...a)/32,project=a=>R(band(F(a),32));
function fieldPack(a){return {schema:'ocean-omega-v1',model:'NS',quantity:'omega',domain:'2pi-periodic',order:'y-up-x-fast',units:'nondimensional',n:32,values:Array.from(a)}}
function download(blob,name){
 let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function energy(a){
 let w=F(a),m=Math.sqrt(a.length),E=0,Z=0;
 for(let j=1;j<a.length;j++){let d=(w[2*j]**2+w[2*j+1]**2)/2;E+=d/(freq(j%m,m)**2+freq(j/m|0,m)**2);Z+=d}
 return [E,Z]
}
function unpack(q){
 if(!q||![32,64,128].includes(q.n))throw Error('网格不符');
 let spec=fieldPack([]);delete spec.n;delete spec.values;
 if(Object.keys(q).length!==8||Object.keys(spec).some(k=>q[k]!==spec[k])||!Array.isArray(q.values)||q.values.length!==q.n**2||!q.values.every(v=>Number.isFinite(v)&&Math.abs(v)<=1e4))throw Error('格式或物理量不符');
 const a=Float64Array.from(q.values),b=project(a),u=energy(a),v=energy(b);
 if(peak(b)>10)throw Error('投影后峰值超过 10，请减小输入强度；未自动缩放');
 const loss=i=>u[i]>1e-24?pct(Math.max(0,1-v[i]/u[i])):'无定义';
 setField(rms(b)<1e-12?arr(1024):b,'外部 NS');
 importInfo=q.n+'² → 32² · 去均值 '+fmt(a.reduce((p,c)=>p+c,0)/a.length)+'，截去 E '+loss(0)+' / Z '+loss(1)+'（非零模）。沿用原始强度，非续算。';drawDesk()
}
$('file').onchange=async e=>{
 let f=e.target.files[0];if(!f)return;
 try{if(f.size>4000000)throw Error('文件超过 4 MB');unpack(JSON.parse(await f.text()))}
 catch(err){say('note','未导入。'+(err instanceof SyntaxError?'JSON 无效':err.message))}e.target.value=''
};
$('field').onclick=()=>download(new Blob([JSON.stringify(fieldPack(draft))],{type:'application/json'}),'omega.json');
function setField(a,t){
 draft=a;origin=a;label=t;importInfo='';historyPen=[];drawDesk()
}
function drawDesk(){
 dirty=true;let p=peak(draft),s=Math.max(.5,Math.ceil(p*2)/2),z=measures(draft),r=rms(draft);
 surface('sea',draft,s,false);$('legend').innerHTML='顺时针 '+scaleText(s)+' 逆时针';
 say('family',(historyPen.length?'手绘 · ':'')+label+'　'+(r<1e-12?'静水 · 轻点海面落笔':!historyPen.length&&['四涡相遇','十二涡群','二十一涡','剪切扰动'].includes(label)?'未见样本':'分布外探索'));
 $('meters').innerHTML=['涡度 RMS','绝对峰值','E 动能','Z 拟涡能'].map((t,i)=>'<div>'+t+'<b>'+fmt([r,p,z.E,z.Z][i])+'</b></div>').join('');
 say('note',importInfo+' '+(r<.48||r>.83?'RMS 超出训练初始范围 [0.48, 0.83]。':'RMS 落在训练范围，但形状与频率仍可能超出。')+' 训练初值为 4/12/21 涡及剪切扰动。');
 $('backstroke').disabled=!historyPen.length;
 if($('shelf').open)plot('initial',Array.from({length:14},(_,i)=>i+1),[Array.from(z.spec.slice(1,15),v=>Math.log10(Math.max(1e-12,v)))])
}
$('shelf').ontoggle=()=>{let old=dirty;drawDesk();dirty=old};
function spot(a,x,y,s,k){for(let i=0;i<1024;i++)a[i]+=k*Math.exp((Math.cos((i%32-x)*TAU/32)+Math.cos(((i>>5)-y)*TAU/32)-2)/(s*s))}
function choose(){
 let j=$('seedCase').selectedIndex,a=j<5?Float64Array.from(MODEL.cases[j].flat()):arr(1024);
 if(j===8||j===9)for(let i=0;i<1024;i++){let x=i%32*TAU/32,y=(i>>5)*TAU/32;a[i]=(j===8?4:9)*Math.sin(y)+.38*Math.sin(9*x+4*y)+.23*Math.cos(6*x-7*y)}
 if(j===5)for(let i=0;i<1024;i++)a[i]=1.4*Math.sin(i%32*TAU/16)*Math.cos((i>>5)*TAU/16);
 if(j===6){spot(a,11,16,.58,3);spot(a,21,16,.58,-3)}
 setField(j<5?a:project(a),$('seedCase').selectedOptions[0].text);importInfo=j>=8?'ω₀ = A sin y + 0.38 sin(9x+4y) + 0.23 cos(6x−7y)，A = '+(j===8?'4 · 强外推':'9 · 演示预算停止'):j===5?'ω₀ = 1.4 sin(2x) cos(2y)，精确按 exp(−8νt) 衰减。':j===6?'两团等强反向周期涡，中心相距 10π/16，尺度 0.58。':'';drawDesk()
}
$('seedCase').onchange=choose;
function sliders(id,config){
 for(let [k,t,a,b,s,v] of config){
 let l=document.createElement('label');l.innerHTML=t+' <input type="'+(k==='seed'?'number':'range')+'" id="'+k+'" min="'+a+'" max="'+b+'" step="'+s+'" value="'+v+'"><output>'+v+'</output>';$(id).append(l);
 $(k).oninput=()=>{if(!$(k).checkValidity()||!$(k).value)return;l.lastChild.textContent=$(k).value;if(id==='rng')randomize()}
 }}
sliders('rng',[['seed','种子',0,999999,1,271],['count','数量',2,32,1,12],['size','尺度',.2,.85,.01,.5],['strength','强度',.1,2,.1,1.1],['fraction','正涡占比',0,1,.05,.5]]);
sliders('pen',[['radius','半径',.18,.9,.01,.38],['power','强度',.1,3,.1,1.6]]);
function randomize(){
 let state=+$('seed').value,rand=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296),a=arr(1024),N=+$('count').value;
 for(let j=0;j<N;j++)spot(a,32*rand(),32*rand(),+$('size').value,(j<Math.round(N*$('fraction').value)?1:-1)*$('strength').value);
 a=project(a);if(peak(a)>10){say('note','峰值过高，保留原场。请降低强度。');return}setField(a,'随机 #'+$('seed').value)
}
$('shuffle').onclick=()=>{$('seed').value=(+$('seed').value+1)%1000000;$('seed').dispatchEvent(new Event('input'))};
$('direction').onclick=()=>{orientation*=-1;say('direction',orientation>0?'＋ 逆时针':'− 顺时针')};
$('wipe').onclick=()=>{draft=origin;historyPen=[];drawDesk()};
$('backstroke').onclick=()=>{if(historyPen.length){draft=historyPen.pop();drawDesk()}};
let lastPoint=null;
function stroke(e){
 let el=$('sea'),r=el.getBoundingClientRect(),x=32*(e.clientX-r.x)/r.width,y=32*(r.bottom-e.clientY)/r.height;
 if(x<0||y<0||x>32||y>32)return;
 if(lastPoint&&Math.hypot(lastPoint[0]-x,lastPoint[1]-y)<2)return;
 if(!lastPoint){historyPen.push(draft);if(historyPen.length>32)historyPen.shift()}
 lastPoint=[x,y];let a=draft.slice();spot(a,x,y,+$('radius').value,orientation*$('power').value);a=project(a);
 if(peak(a)>10){say('note','局部峰值超过 10，此笔暂停。');return}
 draft=a;drawDesk()
}
$('sea').onpointerdown=e=>{if(!e.isPrimary)return;lastPoint=null;$('sea').setPointerCapture(e.pointerId);stroke(e)};
$('sea').onpointermove=e=>{if(e.buttons&&$('sea').hasPointerCapture(e.pointerId))stroke(e)};
function desk(){
 stop();$('lab').hidden=$('brief').hidden=document.querySelector('main').hidden=true;$('desk').hidden=false;
 $('coach').hidden=!tutorial;$('launch').classList.toggle('focus',tutorial);scrollTo(0,0)
}
$('launch').onclick=()=>{
 if(dirty){stack=[];reset(draft);dirty=false}
 $('desk').hidden=true;openLab()
};
$('dismiss').onclick=()=>{tutorial=false;desk()};
$('about').onclick=()=>{$('desk').hidden=true;$('home').onclick()};
$('home').onclick=()=>{stop();$('desk').hidden=true;$('lab').hidden=true;document.querySelector('main').hidden=$('brief').hidden=false;scrollTo(0,0)};
$('help').onclick=()=>{tutorial=true;desk()};
$('enter').onclick=$('edit').onclick=desk;
$('skip').onclick=()=>{tutorial=false;level=3;guide()};
choose();desk();document.body.dataset.ready='yes';
$('againDesk').onclick=desk;