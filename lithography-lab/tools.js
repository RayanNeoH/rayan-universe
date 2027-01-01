function raster(canvas,v,type,fc=0,row=-1){
 let g=canvas.getContext('2d'),tmp=document.createElement('canvas');tmp.width=tmp.height=N
 const h=tmp.getContext('2d'),pixels=h.createImageData(N,N)
 for(let k=0;k<S;k++){
  let u=type==='freq'?Math.log1p(1e4*v[k])/Math.log(10001):type==='I'?Math.min(1,v[k]/1.5):v[k]
  let rgb=type==='print'?[65,242,215]:type==='mask'?[208,214,243]:[159,140,255]
  pixels.data.set([6+rgb[0]*u,13+rgb[1]*u,31+rgb[2]*u,255],k*4)
 }
 h.putImageData(pixels,0,0);let W=canvas.width
 const zoom=type==='freq'&&!studio&&chapter===3
 g.imageSmoothingEnabled=false;if(zoom)g.drawImage(tmp,56,56,17,17,0,0,W,W);else g.drawImage(tmp,0,0,W,W)
 if(type==='freq'){
  let d=W/(zoom?17:N);g.strokeStyle='#ffd178';g.lineWidth=2;g.beginPath();g.arc(zoom?W/2:64.5*d,zoom?W/2:64.5*d,fc*L*d,0,7);g.stroke()
 }else if(row>=0){g.fillStyle='#ffb563';g.fillRect(0,(row+.5)*W/N,W,2)}
}
function tile(id,title){return '<div><canvas width="384" height="384" id="'+id+'" aria-label="'+title+'"></canvas>'+title+'</div>'}
const fmt=x=>x==null?'不适用':x.toFixed(1),percent=x=>x==null?'未定义':(100*x).toFixed(1)+'%'
const machines=[[365,.55,'汞灯 i-line · 透射掩模 / 透镜'],[193,.8,'ArF DUV · 准分子激光 / 透镜'],[13.5,.33,'EUV · 锡等离子体 / 真空反射光路']]
let params,m,r,q,operate
function compute(a,p,target=a,y=64){
 m=a;params=p;r=image(a,p);q=measure(r.I,p.dose,target,y)
}
function opticsNote(){return '<details><summary>光学公式、单位与模型边界</summary>周期视场 1024 × 1024 nm，128² 格，Δx = 8 nm。横向 x 向右，y 向下，原点在左上。每幅实空间图同尺度。透射振幅 M ∈ {0,1} 已换算到晶圆侧。<p>相干平面波，M̂ = FFT(M)，圆光瞳 P 在 |f| ≤ NA/λ₀ 内为 1。I = |IFFT[M̂ P exp(−iπλ₀ z |f|²)]|²。λ₀、z 单位 nm，f 单位 cycles/nm。标量近轴近似 n=1。高 NA 时精度有限，未模拟偏振、部分相干、像差、随机性和胶的深度反应。</p>零频在中心，频率间隔 1/1024，Nyquist 为 0.0625 cycles/nm。频谱对数显示 |M̂|/128²。无补零，边缘会周期相接。入射强度为 1，图像紫色标 0–1.5，超出仅显示饱和，不改变计算。正胶为理想二值薄层，DI ≥ 0.4 时形成开口。CD 仅在选定行有唯一且两边有阈值穿越时线性插值，边界或多段不报单值。</details>'}
function setup(i,s,bad,end){
 if(i===6)return alignment(s,bad,end)
 if(i===7)return design(s,bad,end)
 let index=i===5?s:1,z=0,dose=1,gap=8,kind='bars'
 if(i===2){gap=s?4:16;if(s===2)index=2}
 if(i===3)kind='grating'
 if(i===4){kind='line';z=s?0:400;dose=s===2?1:bad&&s===1?2.5:.15}
 let [wave,na,name]=machines[index]
 if(i===3&&s===1)na=bad?.25:.4
 function show({wave,na,z,dose,gap}){
 compute(shape(kind,16,gap),{wave,na,z,dose})
 $('image').innerHTML='<div class="tiles">'+tile('mask','透光模板 M')+tile('freq',i===3?'中心 ±8 阶 · 光瞳':'频谱 · 黄圈通带')+tile('light','光强 I · 0–1.5')+tile('print','显影开口')+'</div>'
 showFields()
 $('reading').innerHTML=wave+' nm · NA '+na.toFixed(2)+' · z '+z+' nm · D '+dose+'<br>'+(i===2?'暗缝 '+gap*dx+' nm　':'')+(i===3?'截止 '+r.fc.toFixed(5)+' cycles/nm · 对比度 '+percent(q.contrast):i===4?'开口 CD '+fmt(q.cd)+(q.cd===null?'':' nm'):'中央横线 · '+q.runs.length+' 段开口')+(i===5?'<br>'+name+'<br>经验尺度 '+fmt(.5*wave/na)+' nm · k₁=0.5 示例':'')
 }
 const cfg={wave,na,z,dose,gap};show(cfg)
 $('extra').innerHTML=opticsNote()
 experiment(i,s,end,show,cfg)
 operate=bad=>bad?render(true):success()
}
function showFields(y=64){raster($('mask'),m,'mask');raster($('freq'),r.spec,'freq',r.fc);raster($('light'),r.I,'I',0,y);raster($('print'),q.print,'print',0,y)}
const range=(id,label,min,max,step,val)=>'<label>'+label+' <output id="'+id+'Out">'+val+'</output><input id="'+id+'" type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+val+'"></label>'
let shift=[80,76],width=14,registered=null,wonWidth=16
function alignment(s,bad,end){
 if(bad)shift=[80,0];else if(!end)shift=[80,76];else shift=registered.slice()
 $('image').innerHTML='<canvas width="760" height="428" id="pad" aria-label="拖动白色接触孔，或使用下方双轴调节"></canvas>'
 $('adjust').innerHTML=range('dx','Δx · nm',-104,240,1,shift[0])+range('dy','Δy · nm',-100,100,1,shift[1])+btn('align','示范居中')
 function update(){
  const [x,y]=shift,g=$('pad').getContext('2d')
  g.setTransform(2,0,0,2,220,214);g.clearRect(-110,-107,380,214)
  for(let j=-100;j<270;j+=20){
   g.fillStyle='#233b5a';g.fillRect(j,-107,1,214);g.fillRect(-110,j,380,1)
  }
  g.fillStyle='#0e807a';g.fillRect(-64,-64,128,128);g.fillStyle='#a14b3c';g.fillRect(96,-64,128,128)
  g.fillStyle='#fff';g.font='16px system-ui';g.fillText('目标 A',-24,-75);g.fillText('邻线 B',134,-75)
  g.fillStyle='#eee7ff45';g.fillRect(x-32,y-32,64,64);g.strokeStyle='#fff';g.lineWidth=3;g.strokeRect(x-32,y-32,64,64)
  g.fillStyle='#fff';g.fillRect(-93,89,40,2);g.fillText('40 nm',-45,95)
  const a=overlay(x,y);$('reading').textContent=a.state+' · 目标 '+percent(a.contact/4096)+' / 邻线 '+percent(a.other/4096)
  ;['dx','dy'].forEach((id,j)=>{$(id).value=shift[j];$(id+'Out').textContent=shift[j]})
 }
 ;['dx','dy'].forEach((id,j)=>$(id).oninput=()=>{shift[j]=+$(id).value;update()})
 bind('align',()=>{shift=[0,0];update()})
 let drag=false,b=$('pad')
 function place(e){let a=b.getBoundingClientRect();shift=[Math.max(-104,Math.min(240,Math.round(380*(e.clientX-a.left)/a.width-110))),Math.max(-100,Math.min(100,Math.round(214*(e.clientY-a.top)/a.height-107)))];update()}
 b.onpointerdown=e=>{drag=true;b.setPointerCapture(e.pointerId);place(e)}
 b.onpointermove=e=>{if(drag)place(e)};b.onpointerup=b.onpointercancel=()=>drag=false
 operate=wrong=>{
  if(wrong)return render(true)
  if(overlay(...shift).state!=='通过')return $('feedback').textContent='对准条件还没满足。移向左侧，目标覆盖至少 75%，邻线必须为零。'
  registered=shift.slice();success()
 }
 update()
 if(end){$('adjust').innerHTML='';b.onpointerdown=b.onpointermove=null}
}
function design(s,bad,end){
 width=end?wonWidth:bad?(s?26:6):14
 const target=shape('wire',14)
 $('image').innerHTML='<div class="tiles">'+tile('ref','目标线路')+tile('mask','透光模板')+tile('light','光强 I')+tile('print','显影开口')+'</div>'
 $('adjust').innerHTML=s&&!end?range('width','模板宽度 · nm',48,208,16,width*8)+btn('search','搜索 11 种宽度'):''
 function update(){
  compute(shape('wire',width),{wave:193,na:.8,z:0,dose:1},target)
  raster($('ref'),target,'mask');raster($('mask'),m,'mask');raster($('light'),r.I,'I',0,64);raster($('print'),q.print,'print',0,64)
  $('reading').textContent='模板 '+width*8+' nm · IoU '+percent(q.iou)+' · '+(connected(q.print)?'导通':'断路')+' · 中央 CD '+fmt(q.cd)+(q.cd===null?'':' nm')
  if($('width')){$('width').value=width*8;$('widthOut').textContent=width*8}
 }
 if($('width')){
  $('width').oninput=()=>{width=+$('width').value/8;update()}
  bind('search',()=>{width=search().width;update()})
 }
 operate=wrong=>{
  if(wrong)return render(true)
  if(!s){width=14;return success()}
  if(q.iou>=.73&&connected(q.print)){wonWidth=width;return success()}
  $('feedback').textContent='还没达到 73%。从 112 nm 加宽一格，或让计算机逐一试印。'
 }
 update()
 $('extra').innerHTML='193 nm · NA 0.80 · z = 0 nm · D = 1 · 基准 IoU '+percent(measure(image(target).I,1,target).iou)+opticsNote()
 if(end){
  const a=registered&&overlay(...registered)
  $('adjust').innerHTML='<div class="receipt"><b>虚拟电测 · 双层线路</b><p>开口填充后的两端路径 '+(connected(q.print)?'导通':'断路')+'。'+(a?'下层目标重叠 '+percent(a.contact/4096)+'，邻线 '+percent(a.other/4096)+'，偏移 '+registered.join(', ')+' nm。':'跳过了套刻关，接触尚未检验。')+'</p>只检验几何连通，不是实际器件性能。</div>'
  $('image').innerHTML='<canvas id="circuit" width="512" height="512" aria-label="上下层线路叠图"></canvas>'
  $('reading').textContent=assembly()+' · IoU '+percent(q.iou)
 }
}

let drawing=shape('bars',16,8),historyMasks=[],tools={wave:193,na:.8,z:0,dose:1},point=[64,64],erase=false,brush=6,dirty=false
function workshop(){
 studio=true;$('studio').textContent='回课程'
 $('room').innerHTML='<div class="kicker">自由画室　/　1 格 = 8 nm</div><h1>把你的图案印出来</h1><p>在左上角画亮区，点其他实空间图读数。黄圆是通过的频率范围，橙线是取样行。</p><div class="board"><div class="device"><div class="tiles">'+tile('mask','① 掩模 · 可绘制')+tile('freq','② 频谱 · 黄圈截止')+tile('light','③ 光强 I')+tile('print','④ 正胶开口')+'</div><div id="reading"></div></div><div class="action"><div class="line">'+btn('pen','画笔')+btn('rub','橡皮')+btn('undo','撤销')+btn('clear','清空')+'</div><div class="buttons">'+['双窗','线栅','网格','字母 H','互连','全开'].map((x,i)=>btn('preset'+i,x)).join('')+'</div><label>光源 <select id="machine">'+machines.map(([w])=>'<option>'+w+' nm</option>').join('')+'</select></label>'+range('na','数值孔径 NA',.1,.8,.01,tools.na)+range('z','离焦 z · nm',-400,400,10,tools.z)+range('dose','相对剂量 D',0,3,.05,tools.dose)+'<div class="line">'+btn('windowBtn','计算工艺窗')+btn('save','导出实验 PNG')+'</div><div id="saved"></div></div></div><div id="window"></div><div class="panel"><div id="probe"></div><canvas id="plot" width="820" height="220"></canvas><p>横轴 x 0–1024 nm，纵轴相对曝光 DI。青色曲线为选中行，橙色虚线为 0.4 阈值。绘图区上限按峰值标注。</p></div>'+opticsNote()
 const b=$('mask')
 for(let id of ['mask','light','print'])$(id).tabIndex=0
 function recalc(){
  if(!studio||!$('plot'))return
  dirty=false;compute(drawing,tools,drawing,point[1]);showFields(point[1])
  $('na').max=tools.wave===13.5?.55:.8
  for(let id of ['na','dose','z']){$(id).value=tools[id];$(id+'Out').textContent=tools[id]}
  $('reading').textContent='截止 '+r.fc.toFixed(5)+' cycles/nm · IoU '+percent(q.iou)+' · 行对比度 '+percent(q.contrast)+' · 开口 CD '+(q.cd===null?'不可定义':fmt(q.cd)+' nm')
  let [x,y]=point,k=y*N+x
  $('probe').textContent='中心坐标 ('+(8*x+4)+', '+(8*y+4)+') nm · M '+m[k]+' · I '+r.I[k].toFixed(4)+' · DI '+(tools.dose*r.I[k]).toFixed(4)+' · '+(q.print[k]?'开口':'保留')
  let g=$('plot').getContext('2d'),line=r.I.slice(y*N,(y+1)*N).map(a=>a*tools.dose),top=Math.max(1.5,Math.ceil(Math.max(...line)*10)/10)
  g.clearRect(0,0,820,220);g.fillStyle='#ddd';g.font='24px system-ui';g.fillText(top,1,24);g.fillText('0',2,214)
  g.strokeStyle='#ffb66a';g.lineWidth=3;g.setLineDash([8,8]);g.beginPath();g.moveTo(56,203-76/top);g.lineTo(810,203-76/top);g.stroke()
  g.setLineDash([]);g.strokeStyle='#78f8e8';g.beginPath();line.forEach((v,j)=>g.lineTo(56+754*(j+.5)/128,203-190*v/top));g.stroke()
  g.fillRect(56+754*(x+.5)/128,10,2,194)
  let cursor=b.getContext('2d');cursor.strokeStyle='#ffbb72';cursor.lineWidth=2;cursor.strokeRect((x-3)*3,(y-3)*3,18,18)
  $('pen').setAttribute('aria-pressed',!erase);$('rub').setAttribute('aria-pressed',erase)
 }
 function edit(){ $('window').innerHTML='';$('saved').innerHTML='';if(!dirty){dirty=true;requestAnimationFrame(recalc)}}
 function push(){historyMasks.push(drawing.slice());if(historyMasks.length>30)historyMasks.shift()}
 function set(next){push();drawing=next;edit()}
 ;['bars','grating','grid','H','wire','open'].forEach((key,i)=>bind('preset'+i,()=>set(shape(key))))
 bind('clear',()=>set(field()));bind('undo',()=>{if(historyMasks.length)drawing=historyMasks.pop();edit()})
 bind('pen',()=>{erase=false;recalc()});bind('rub',()=>{erase=true;recalc()})
 function coords(e){let b=e.currentTarget.getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top].map(v=>Math.max(0,Math.min(127,Math.floor(v*N/b.width))))}
 function stamp([x,y]){for(let j=-3;j<3;j++)for(let i=-3;i<3;i++)if(x+i>=0&&y+j>=0&&x+i<N&&y+j<N)drawing[(y+j)*N+x+i]=+!erase}
 let down=false
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);push();down=true;point=coords(e);stamp(point);edit()}
 b.onpointermove=e=>{if(!down)return;let [x,y]=coords(e),[a,b]=point,n=Math.max(Math.abs(x-a),Math.abs(y-b));for(let j=1;j<=n;j++)stamp([Math.round(a+(x-a)*j/n),Math.round(b+(y-b)*j/n)]);point=[x,y];edit()}
 b.onpointerup=b.onpointercancel=()=>down=false
 for(let id of ['light','print'])$(id).onpointerdown=e=>{point=coords(e);recalc()}
 for(let id of ['mask','print','light'])$(id).onkeydown=e=>{
  let d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
  if(d){e.preventDefault();point=point.map((v,i)=>Math.min(127,Math.max(0,v+d[i])));recalc()}
  if(id==='mask'&&['Enter',' '].includes(e.key)){e.preventDefault();push();stamp(point);edit()}
 }
 $('machine').selectedIndex=machines.findIndex(a=>a[0]===tools.wave)
 $('machine').onchange=()=>{[tools.wave,tools.na]=machines[$('machine').selectedIndex];edit()}
 for(let id of ['na','dose','z'])$(id).oninput=()=>{tools[id]=+$(id).value;edit()}
 bind('windowBtn',()=>{
  let t=performance.now(),cells=processWindow(drawing,tools,drawing),elapsed=performance.now()-t
  $('window').innerHTML='<h2>工艺窗 · 同一掩模</h2>横向剂量 0.4 → 2.0，每格 0.2。纵向 z −400 → +400 nm，每格 100 nm。青色为 IoU ≥ 70% 的课堂区间。点格应用。<div id="matrix">'+cells.map((v,i)=>btn('cell'+i,v.ok?'✓':'·',v.ok?'hot':'')).join('')+'</div>81 点 · '+elapsed.toFixed(1)+' ms · '+cells.filter(v=>v.ok).length+' 格达标'
  cells.forEach((v,i)=>{let a=$('cell'+i);a.title='z '+v.z+' nm, D '+v.dose.toFixed(1)+' · IoU '+percent(v.iou);a.setAttribute('aria-label',a.title);a.onclick=()=>{tools.z=v.z;tools.dose=+v.dose.toFixed(1);recalc();$('reading').scrollIntoView({block:'center'})}})
  $('window').scrollIntoView({block:'center'})
 })
 bind('save',()=>{
  recalc();raster($('mask'),m,'mask');let a=document.createElement('canvas');a.width=1600;a.height=1900;let g=a.getContext('2d')
  g.fillStyle='#091630';g.fillRect(0,0,1600,1900);g.fillStyle='#9df5e9';g.font='bold 62px system-ui';g.fillText('LIGHTWRITER    /    以光刻芯',80,98)
  g.fillStyle='#edf3ff';g.font='32px system-ui';g.fillText(tools.wave+' nm     NA '+tools.na+'     z '+tools.z+' nm     D '+tools.dose+'     IoU '+percent(q.iou),80,168)
  ;['mask','freq','light','print'].forEach((id,i)=>{let x=80+i%2*760,y=220+Math.floor(i/2)*760;g.drawImage($(id),x,y,660,660);g.fillText(['M   掩模振幅','FFT   对数幅度 · 黄圈光瞳','I   强度 0–1.5','DI ≥ 0.4   正胶开口'][i],x,y+708)})
  g.fillText('1024 nm × 1024 nm   /   128²   /   Δx = 8 nm   /   周期相干标量近轴模型',80,1784)
  g.fillText('行 y = '+(point[1]*8+4)+' nm    CD '+(q.cd==null?'不可定义':fmt(q.cd)+' nm')+'   ·   频率间隔 1/1024 cycles/nm   ·   教学示意',80,1844)
  recalc();$('saved').textContent='正在生成海报…'
  a.toBlob(blob=>{if(!$('saved'))return;if(!blob){$('saved').textContent='编码失败，请重试';return}let link=document.createElement('a');link.download='Lightwriter.png';link.href=URL.createObjectURL(blob);link.textContent='另存 PNG';$('saved').replaceChildren(link);link.click()})
 })
 $('room').insertAdjacentHTML('beforeend','<p>三种光源带入示例孔径。自由调节只供比较，非真实设备的可调范围。</p>')
 $('room').insertAdjacentHTML('beforeend','<details><summary>怎么读图？ · 画笔、图案误差与强度</summary>橙框为 6×6 格画笔。在掩模图用方向键移动，按空格盖章。参考目标取当前模板本身，IoU 为开口与目标的交并比，两者均空时不定义。行对比度 (I最高−I最低)/(I最高+I最低)，全暗时不定义。角度与波长组合仅用于教学。第 4 章频谱仅放大中心 17×17 阶，画室显示全谱。</details>')
 recalc();scrollTo(0,0)
}
function experiment(i,s,end,show,config){
 if(i===5){
  const euv=config.wave===13.5
  $('extra').insertAdjacentHTML('afterbegin','<div class="path"><svg viewBox="0 0 360 100" role="img" aria-label="曝光光路示意">'+(euv?'<path d="M20 55L95 18 170 78 260 18 329 78" fill="none" stroke="#bc8bff" stroke-width="4"/><path d="M64 15h60M148 82h45M228 15h60" stroke="#c5d8f3" stroke-width="6"/><text x="47" y="98">反射掩模与反射镜 · 真空</text>':'<path d="M23 49H334" stroke="#99ceff" stroke-width="5"/><path d="M104 15v66" stroke="#a88eff" stroke-width="9"/><ellipse cx="206" cy="49" rx="9" ry="33" fill="#b3d9ff99"/><text x="67" y="98">透射掩模与透镜</text>')+'<circle cx="19" cy="52" r="10" fill="#ffd896"/><path d="M306 84h48" stroke="#fff" stroke-width="6"/></svg>光路为概念示意。紫外光不可见，颜色只用于区分。</div>')
  return
 }
 let items=i===2?[['gap','暗缝宽度 nm',16,256,16,config.gap*8]]:i===3?[['na','数值孔径',.2,.9,.01,config.na]]:[['z','离焦 nm',-400,400,10,config.z],['dose','相对剂量',0,3,.05,config.dose]]
 $('extra').insertAdjacentHTML('afterbegin','<div class="panel"><b>自己试一试 · 拖动后实时观察</b>'+items.map(a=>range(...a)).join('')+'下一个教学动作将恢复本步的标准对照参数。</div>')
 for(let [id] of items)$(id).oninput=()=>{
  config[id]=+$(id).value/(id==='gap'?8:1);$(id+'Out').textContent=$(id).value;show(config)
  $('feedback').textContent='自由观察 · 当前为滑杆结果。'+(i===2?'数一数横线经过几处开口。':i===3?'比较亮点进出黄圈时的图案。':'试着让开口宽度接近 128 nm。')
 }
}
function assembly(){
 const v=$('circuit'),g=v.getContext('2d')
 g.setTransform(.5,0,0,.5,256,256)
 g.fillStyle='#07101e';g.fillRect(-512,-512,1024,1024)
 const [x,y]=registered||[0,0],cy=-316
 g.fillStyle='#ebae6c';g.fillRect(-400,cy-32,400,64);g.fillRect(-64,cy-64,128,128)
 g.fillStyle='#e56367';g.fillRect(96,cy-64,128,128)
 g.fillStyle='#55f7e2aa'
 q.print.forEach((v,i)=>{if(v)g.fillRect(8*(i%128)-512,8*Math.floor(i/128)-512,8,8)})
 if(registered){g.strokeStyle='white';g.lineWidth=9;g.strokeRect(x-32,cy+y-32,64,64)}
 g.font='38px system-ui';g.fillStyle='#fff';g.fillText('下层 A',-451,-390);g.fillText('邻线 B',150,-404);g.fillText('上层线路',170,295)
 if(!registered)return '未检套刻'
 const a=overlay(x,y)
 let hit=false
 if(a.state==='通过')for(let j=0;j<128&&!hit;j++)for(let l=0;l<128&&!hit;l++){
  let y0=8*j-512,x0=8*l-512
  if(x0<x+32&&x0+8>x-32&&y0<cy+y+32&&y0+8>cy+y-32&&q.print[j*N+l])hit=connected(q.print,j*N+l)
 }
 return hit?'通过 · A 经白框接入上层终点':'未接通'
}