'use strict'
// An illustrated transect. Hotspots are editorial landmarks, never inferred geographic positions.
const layers=[
 ['太空入口 · 木星','TO JUPITER',77,12,'离开地球，遥望木星','这是一处跨展区入口。木星不在地球大气层里，图中的圆盘提示你可以转到太空展区，对比两颗行星上的旋涡。','QG','jet','试着用 β 平面的剪切带看波与涡。它没有球面几何、深层对流或可压缩性，不能预报木星。',null,8],
 ['平流层','STRATOSPHERE',27,19,'越过对流层顶','稳定分层抑制大幅垂直位移。小振幅位移会激发恢复力，在层间传递波动。','B','wave','观察理想内部重力波的相位。二维剖面没有地球旋转，不能模拟全球环流。',[8,120,1,1,.02],7],
 ['高空急流','JET STREAM',62,27,'风的长河','高空急流常出现在对流层顶附近。宽广的水平剪切可以卷成波，纬向的行星涡度梯度又允许罗斯贝波传播。','QG','jet','小 Ro 的平衡运动可用 QG 作近似。这里只保留单层水平动力，无法产生多层斜压过程。',[32,1600,8,1,.01],7],
 ['对流层','TROPOSPHERE',15,34,'云的轮廓','大部分天气出现在这一层。云的边缘常被风拉长，凝结与蒸发也会不断改写轮廓。','NS','gyre','只做水平示踪剂拉伸的类比，不能解释湿对流。地面到对流层顶的距离随纬度和季节变化。',[12,600,6,1,.01],7],
 ['大气边界层','AIR / SURFACE',83,43,'风遇上海面','近地表的摩擦、热量与水汽交换很重要。边界层高度随稳定度和昼夜变化，强对流时 N² 甚至可为负。','NS','jet','只取水平剪切作类比。这里没有壁面、表面通量和不稳定层结，不是边界层模型。',null,7],
 ['海洋混合层','MIXED LAYER',30,51,'风浪留下的墨迹','风、浪和浮力交换会把近表层搅得较均匀。深度随季节改变，近中性时不能硬套稳定分层的内波公式。','NS','twin','观察二维水平搅动与染料细丝。V 只量化染料半方差，不能表示真实海洋垂向混合效率。',null,6],
 ['次中尺度锋','SURFACE FRONT',72,57,'沿着海面锋线走','在约公里量级的锋面，旋转与非线性的相对作用可迅速变化。强表面浮力梯度能组织成锐利的细丝。','SQG','gyre','稳定、近地转、内部位涡异常弱时可试 SQG。若 Ro 接近 1，地转平衡可能失效，SQG 只保留一种机制。',[.14,2,.08,1,.01],5],
 ['中尺度涡','MESOSCALE',19,65,'百公里的回旋','水平尺度常为数十至数百公里，并不对应固定深度。旋转和层结共同限制运动，变形半径影响涡的调整。','QG','twin','低 Ro、近静力且大致平衡时，可试单层 QG。改变 Ld 或 β 比较同一初态的反演与传播。',[.18,100,.8,1,.005],3],
 ['温跃层','THERMOCLINE',58,72,'温度陡变的地方','上层混合水与深层冷水之间，温度向下迅速降低。密度还受盐度影响，温跃层和密跃层未必重合。','B','wave','用局地恒定 N 的小片段看恢复力与位移。这里不解析温盐剖面，也不模拟自由表面。',[.05,12,.15,1,.012],6],
 ['海洋内部','INTERIOR',39,87,'光线以外的波','稳定分层支持内波。波的能量在水平、垂直运动和浮力异常之间往返，破碎和耗散涉及更小尺度。','B','wave','对比不同 N 下的相位。此处只含非旋转、二维周期的扰动，没有真实地形、内潮源或三维破碎。',[.04,8,.5,1,.002],6]
]
const launchColor={NS:0,QG:1,SQG:2,B:1}
function landscape(canvas){
 const g=canvas.getContext('2d'),R=Ocean.rng(977),tau=2*Math.PI
 g.scale(canvas.width/1000,canvas.height/1000)
 function gradient(x,y,X,Y,colors){
  const p=g.createLinearGradient(x,y,X,Y)
  colors.forEach((c,i)=>p.addColorStop(i/(colors.length-1),c));return p
 }
 function oval(x,y,rx,ry,fill,angle=0){
  g.beginPath();g.ellipse(x,y,rx,ry,angle,0,tau);g.fillStyle=fill;g.fill()
 }
 function arc(x){return 448+.00031*(x-505)**2}
 function curve(fn,c,w=1,x0=0,x1=1000,step=3){
  g.beginPath()
  for(let x=x0;x<=x1;x+=step)g.lineTo(x,fn(x))
  g.lineWidth=w;g.strokeStyle=c;g.stroke()
 }
 function region(fn,c){
  g.beginPath();g.moveTo(0,1000)
  for(let x=0;x<=1000;x+=2)g.lineTo(x,fn(x))
  g.lineTo(1000,1000);g.closePath();g.fillStyle=c;g.fill()
 }
 g.fillStyle=gradient(0,0,0,506,['#0a182a','#18324c','#34627e','#81b2b6','#ffd491']);g.fillRect(0,0,1000,1000)
 for(let i=0;i<660;i++){
  const x=R()*1000,y=R()**1.8*330,v=.35+R()**4*1.6
  oval(x,y,v,v,'#fff4cc'+(40+Math.floor(R()*175)).toString(16))
 }
 for(let i=1;i<14;i++)curve(x=>arc(x)-i*22-30,'#bcd6d33b',.8)
 // Jupiter: zonal bands painted inside a shaded disk.
 g.save();g.translate(867,114);g.rotate(.19);oval(0,0,84,81,'#dbb388');g.clip()
 for(let j=-82;j<=84;j+=.8){
  const q=j+3*Math.sin(.16*j),c=['#ad604e','#e2ab77','#efe6bd','#ffdcad','#c78059','#92544c'][Math.floor((q+88)/9)%6]
  curve(x=>j+.0009*x*x+Math.sin(.1*x+j*.15)*1.6+R()*1.5,c,1.7,-88,88,1)
 }
 oval(-21,23,23,10,'#fff1bc');oval(-22,23,18,8,'#ab513c');oval(-26,24,10,4,'#eaa264')
 const shadow=g.createRadialGradient(-47,-29,11,-35,-27,109);shadow.addColorStop(0,'#fff7cc55');shadow.addColorStop(.63,'#ffffff00');shadow.addColorStop(1,'#051831df');g.fillStyle=shadow;g.fillRect(-90,-90,180,180);g.restore()
 // A rising disk behind the limb; parallel engraved ribbons suggest wind.
 for(let v=0;v<26;v++)oval(388,444,147-v*2,147-v*2,'#ffdb7810')
 oval(388,444,93,93,'#fff0b5')
 for(let j=0;j<50;j++){
  const offset=j*1.7
  curve(x=>arc(x)-205+44*Math.sin(x*.0084+.7)+offset*(.53+.45*Math.sin(x*.009)),'#fcf0cc'+(52+Math.floor(R()*128)).toString(16),j%7===0?2.9:1)
 }
 for(let j=0;j<13;j++){
  const x=R()*1000,y=arc(x)-45-R()*98
  const w=25+R()*74
  for(let k=0;k<24;k++){
   const z=R()*2-1,rad=(1-z*z)*w
   oval(x+z*w,y-rad*R()*.3,rad*.55+2,rad*.13+1,'#fff3cd3a',-.045)
  }
  curve(t=>y+5+Math.sin(t/53)*3,'#fff4d5a9',1.3,x-w,x+w)
 }
 for(let i=0;i<80;i++){
  const x=R()*1000,h=R()*35
  curve(t=>arc(t)-h,'#fff4d58c',1.5,x,x+R()*87)
 }
 const sea=x=>arc(x)+Math.sin(x*.068)*1.7+Math.sin(x*.213)*.9
 region(sea,gradient(0,450,0,1000,['#439c98','#187c81','#175363','#123451','#071b2f']))
 curve(sea,'#fff3b9',4,0,1000,1)
 for(let i=0;i<620;i++){
  const x=R()*1000,h=4+R()**2*100
  curve(t=>arc(t)+h+2*Math.sin(t*.072+h),'#c5f3d349',1.3,x,x+R()*63)
 }
 function fold(x,h){return arc(x)+h+14*Math.sin(x*.017+h*.013)+17*Math.sin(x*.007-h*.018)+9*Math.cos(x*.034-h*.01)}
 for(let h=116;h<=420;h+=5.3){
  curve(x=>fold(x,h),h<252?'#9cddc484':'#6db9c37a',h<250?1.1:.85)
 }
 for(let j=0;j<18;j++)curve(x=>fold(x,220+j*2.6),'#f8e2a970',1.2)
 for(const [x,y,rx,ry] of [[265,624,146,57],[736,565,106,33],[536,542,64,27]]){
  for(let i=0;i<54;i++){
   g.beginPath()
   const shift=i*.13
   for(let j=0;j<=170;j++){
    const z=j/170,h=12*z+shift,r=.02+.96*z
    g.lineTo(x+rx*r*Math.cos(h),y+ry*r*Math.sin(h)-.11*rx*r*Math.cos(h))
   }
   g.strokeStyle=i%8?'#e1ebba48':'#ffe6a8';g.lineWidth=i%8?.9:2;g.stroke()
  }
 }
 for(let i=0;i<9;i++){
  const x=R()*1000,y=790+R()*60
  curve(t=>y+23*Math.sin(t*.031),'#c9f3dc7a',1.5,x,x+180)
 }
 const floor=x=>958-98*Math.exp(-((x-788)**2)/6700)-72*Math.exp(-((x-64)**2)/8000)+8*Math.sin(x*.034)+2*Math.cos(x*.14)
 region(floor,'#08192a')
 for(let i=0;i<9;i++)curve(x=>floor(x)+i*7,'#b3cfb560',1)
 // Fine deterministic print grain.
 const pic=g.getImageData(0,0,canvas.width,canvas.height)
 for(let i=0;i<pic.data.length;i+=4){const noise=19*(R()-.5);for(let j=0;j<3;j++)pic.data[i+j]+=noise}
 g.putImageData(pic,0,0)
}

let depth=7
function atlas(){
 const el=$('#atlas')
 el.innerHTML=`<div class="kicker"><span>地球 · 海与天</span><button id="backPlate" class="plain">← 回到画布</button></div>
 <p class="tourTip">点数字，往上看风，往下看水。「太空 ↗」通往木星。站点只标示主题，不能从画面判断真实高度或深度。</p><div class="globe">
 <div><div class="transect"><canvas width="1500" height="1500" id="earth" aria-label="从行星大气到深海的手绘式剖面示意"></canvas>
 <span class="engraving">地 球 剖 面　 /　A — A′</span>
 ${layers.map(([title,,x,y],i)=>'<button class="pin" data-level="'+i+'" aria-label="'+title+'" style="left:'+x+'%;top:'+y+'%">'+(i===0?'太空 ↗':String(i+1).padStart(2,'0'))+'</button>').join('')}
 </div><div class="rule"><b>沿剖面旅行</b><small>示意绘制 · 不按比例</small></div><div class="route">${layers.map(([title],i)=>'<button data-level="'+i+'">'+(i===0?'太空 ↗':title)+'</button>').join('')}</div></div>
 <div id="insight"></div></div>`
 landscape($('#earth'))
 $('#backPlate').onclick=()=>navigate('studio')
 $all('[data-level]').forEach(b=>b.onclick=()=>{visit(+b.dataset.level);if(innerWidth<=900)$('#insight').scrollIntoView({block:"start"})})
 visit(depth)
}
function visit(id){
 depth=id
 const [title,en,,,subtitle,desc,model,preset,reason,vals,source]=layers[id]
 $all('[data-level]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.level===id)))
 const index=String(id+1).padStart(2,'0')
 const inputs=['U　速度 m/s','L　水平尺度 km','H　垂直尺度 km','|f|　10⁻⁴ s⁻¹','N　s⁻¹']
 const limits=[[.001,200],[.01,10000],[.001,100],[.001,1.46],[.00001,.5]]
 const ref=id===0?6:id<5?5:4
 const analogy=[
 '看大红斑旁的带纹。若画里也有平行细带，可以比较弯折的位置。木星还有深层运动。',
 '图中是低空岛屿尾云，不是平流层。云丝能显出风的方向，却看不见上方稳定层里的浮力振荡。',
 '找云带两侧交替的回旋。岛屿是障碍物，真实高空急流没有这座岛，弯曲的成因可能不同。',
 '看云丝怎样绕过海岛。画上的染料也能拉出细丝，但不会像水汽那样凝结成云。',
 '图里的尾流来自风绕过岛屿。画里可以剪切出旋涡，却没有地面摩擦。',
 '看藻华的明暗条带。海表物质随水运动，也受生长、光照影响。海面照片看不见混合层底。',
 '找亮暗急变的锋利边缘。藻华的边缘不一定是密度锋，后者还需要温盐资料验证。',
 '沿亮色藻带找绕圈的部分，再看你的线条有没有卷进去。弯曲可能来自水平搅动，单张图无法确定涡的尺度或旋向。',
 '图中是表面藻华。温跃层要从水下温度随深度的变化辨认，试试下面的剖面实验，观察竖向起伏。',
 '图中是海表，深处的波不一定在这里留下痕迹。打开示例看垂直剖面，别把表面的条带当成内波证据。']
 const more=sources().split('</p>')[source]+'</p>'
 $('#insight').innerHTML=`<div class="kicker"><span>${index}　／　${en}</span><div><button class="prev" aria-label="上一站">↑</button> <button class="next" aria-label="下一站">↓</button></div></div>
 <h2>${title}</h2>${id===0?'<button class="ink" id="skyJump">前往太空 · 看木星大红斑 →</button>':''}<h3>${subtitle}</h3><p>${desc}</p>
 <div class="duo"><figure><canvas id="yourSea" width="384" height="384"></canvas><figcaption>你的画 · ${Models[settings.model]}</figcaption></figure><figure><img src="${Plates[ref]}" alt="${collection[ref][0]}"><figcaption>${external(collection[ref][0],collection[ref][3])}</figcaption></figure></div>
 <p>${analogy[id]}</p><p class="credit">${collection[ref][2]}。图像只供辨认形态，不能量出风速、深度或层结。</p>
 <div class="rule"><b>为什么试 ${Models[model]}？</b></div>
 <p>${reason}</p><button id="peek">查看「${labels[preset]}」示例</button> <button class="plain" id="try">应用参数并重开…</button>
 <p class="credit">查看示例用独立副本。应用需确认，会重置画布和物理参数，保留种子和网格。</p>
 ${vals?`<details id="ratios"><summary>改一改速度与尺度，试算 Ro 和 Fr</summary><p>试着把速度 U 加倍，Ro 和 Fr 都加倍，Bu 不变。这里是假设情景。Ro 衡量惯性相对旋转的强弱，Fr 衡量惯性相对分层的强弱。Bu 比较分层与旋转决定的长度 NH/|f| 和水平尺度 L 的平方比。f 是科氏参数，N 是浮力频率。数字不会写入画布。</p><div class="scenario">${inputs.map((n,i)=>'<label>'+n+'<input type="number" autocomplete="off" step="any" min="'+limits[i][0]+'" max="'+limits[i][1]+'" value="'+vals[i]+'"></label>').join('')}</div>
 <div id="groups"></div>
 <details><summary>尺度与平衡的条件</summary><p>用 SI 单位换算，Ro = U/(|f|L)，Fr = U/(NH)，Bu = (NH/(|f|L))²。Bu 是基于尺度的估算，非实际模态求解。小 Ro 表示相对旋转较强；薄层、稳定、大致平衡且 Ro 与 Fr 都小、Bu 约为一量级时，经典 QG 标度才有依据。赤道 f 接近 0 时比值失去适用性。SQG 还需要内部位涡异常可忽略等条件。</p><p>试算不等于观测或自动分类。实验本身不设 f，故无直接的 Ro。垂直模型才以 N 给出 Fr，观测页 U/ν 为按单位水平尺度计算的模拟 Re，只用于涡量黏性模型，SQG 为活跃量 Péclet 数。</p></details></details>`:'<p>此处没有预设稳定的地球层结参数，跳过 Ro / Fr 试算。可在「中尺度涡」一站调整它们。</p>'}
 <div class="sourceLine">${more}</div>`
 tile($('#yourSea').getContext('2d'),frame,view,palette,0,0,384)
 if(id===0)$('#skyJump').onclick=()=>navigate('space')
 $('#peek').onclick=()=>example(model,preset)
 $('.prev').onclick=()=>visit((id+layers.length-1)%layers.length)
 $('.next').onclick=()=>visit((id+1)%layers.length)
 $('#try').textContent='在实验室重开…'
 $('#try').onclick=()=>newLab({...Ocean.defaults,n:settings.n,seed:settings.seed,preset,model})
 if(!vals)return
 function recalc(){
  const arr=$all('.scenario input')
  if(arr.some(a=>!Number.isFinite(a.valueAsNumber)||!a.validity.valid)){$('#groups').textContent='请填入范围内的正值。';return}
  const [u,l,h,f,n]=arr.map(a=>a.valueAsNumber),ro=u/(f*l*.1),fr=u/(1000*h*n),bu=(ro/fr)**2
  $('#groups').innerHTML='<div class="stats">'+[['Ro',ro],['Fr',fr],['Bu',bu],['H / L',h/l]].map(([n,v])=>'<div>'+n+'<strong>'+num(v)+'</strong></div>').join('')+'</div><p>'+(ro>.3?'平流相对旋转不可忽略，谨慎使用地转近似。':fr>.3?'惯性相对浮力较强，检查弱扰动假设。':h/l>.1?'厚宽比不小，请检查薄层近似。':'进一步检查平衡程度和位涡来源，不能仅凭比值选模型。')+'</p>'
 }
 $all('.scenario input').forEach(a=>a.oninput=recalc);recalc()
}
function example(model,preset){
 const cfg={...Ocean.defaults,n:settings.n,seed:settings.seed,preset,model}
 const sea=new Ocean.Sea(cfg)
 const field=model==='B'?'buoy':model==='SQG'?'scalar':'dye'
 show(Models[model]+' · '+labels[preset],'<p>独立试算 · 种子 '+cfg.seed+' · '+cfg.n+'² 网格。'+(model==='B'?'看浮力异常怎样在垂直剖面里传播。':'看水平染料怎样被拉长。')+'</p><div class="duo" id="trial"></div><p>这是无量纲模型。关闭后仍是原来的画布。</p>')
 $('#inside').insertAdjacentHTML('beforeend','<button class="ink" id="takeTrial">在实验室运行这个示例</button>')
 $('#takeTrial').onclick=()=>{$('#sheet').addEventListener('close',()=>newLab(cfg),{once:true});$('#sheet').close()}
 for(let i=0;i<=24;i++){
  if(i===0||i===24){
   const s=sea.snapshot(),c=blank(512),fig=document.createElement('figure')
   tile(c.getContext('2d'),s,field,launchColor[model],0,0,512)
   fig.append(c)
   fig.insertAdjacentHTML('beforeend','<figcaption>'+i+' 步 · t '+s.D.t.toFixed(3)+'</figcaption>')
   $('#trial').append(fig)
  }
  if(i<24)sea.step()
 }
}
