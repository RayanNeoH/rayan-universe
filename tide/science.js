'use strict'
const red='#b94020',ink='#172f34',green='#006968'
const theory={
 NS:['E','Z','动能','涡量平方均值的一半','ω = Δψ','E = ½〈|u|²〉　 Z = ½〈ω²〉','没有拉伸项。局部脉冲停止后，能量会因黏性与拖曳衰减。常数 f 在这个二维不可压平面可并入压力。'],
 QG:['E','P','总能','位涡异常平方均值的一半','q = Δψ − ψ/Ld²　 ·　 Dq/Dt 另加 −βψₓ','E = ½〈|u|² + ψ²/Ld²〉　 P = ½〈q²〉','等效单层准地转。β 是背景位涡梯度，只在演化中加入线性项，不把 βy 接到周期边界。Ld 是变形半径，β 与 Ld 独立指定。ν 和 α 作用于 q。'],
 SQG:['A','B','表面作用量','表面浮力方差的一半','ψ̂ = −θ̂ / |k|　 ·　 Λ = (−Δ)¹ᐟ²','A = ½〈θ Λ⁻¹θ〉　 B = ½〈θ²〉','理想化半无限内区零位涡，边界浮力已吸收常数比例，采用 θ = −Λψ 的符号。A 是正定二次不变量，不是水平动能。此尺度下 B 恰好等于水平动能。'],
 B:['E','Z','动能 + 可用势能','涡量二次量 · 非不变量','ω = Δψ　 ·　 Dω/Dt 另加 ∂ₓb','E = ½〈|u|² + b²/N²〉　 Z = ½〈ω²〉','二维 x–z 垂直平面，w=ψₓ。Db/Dt = −N²w + κΔb，背景分层稳定且恒定，周期的是扰动。〈bw〉为正表示势能转为动能。Z 还有〈ω ∂ₓb〉来源，不守恒。没有横向流速与旋转。']
}
function plot(g,x,y,w,h,a,log=false,tint=green,ref=false,cut=a.length-1,k=0){
 const last=a.length-1,s=w/420,L=57,R=16,W=420-L-R,H=h/s-36,top=11
 if(!x&&!y&&g.canvas.width===w&&g.canvas.height===h)g.clearRect(0,0,w,h)
 g.save();g.translate(x,y);g.scale(s,s)
 g.lineWidth=1;g.font='12px Consolas, monospace'
 const scale=Math.max(...a.map(Math.abs)),max=log?(scale||1):Math.max(scale,1e-14)
 const e=Math.ceil(Math.log10(max)),base=e-8
 const X=i=>L+W*(log?Math.log(i)/Math.log(last):(i-1)/(last-1))
 const Y=v=>top+H*(log?(e-Math.log10(v))/8:.5-v/max*.5)
 g.fillStyle='#e6e2d7';g.fillRect(X(cut),top,420-R-X(cut),H)
 function line(x,y,r,b,c){g.strokeStyle=c;g.beginPath();g.moveTo(x,y);g.lineTo(r,b);g.stroke()}
 for(let i=0;i<=4;i++){
  const v=log?10**(e-2*i):max*(1-i/2),py=Y(v)
  line(L,py,420-R,py,v===0?'#718480':'#cad0c6')
  g.fillStyle=ink;g.textAlign='right';g.fillText(log?'1e'+(e-2*i):num(v,2),L-6,py+4)
 }
 const ticks=log?[1,2,4,8,16,32,64].filter(i=>i<last*.8):[1,...[.25,.5,.75].map(t=>Math.round(last*t))]
 for(const i of ticks.concat(last)){
  g.textAlign='center';g.fillText(i,X(i),H+top+17)
  line(X(i),top+H,X(i),top+H+4,ink)
 }
 g.textAlign='left';g.fillText('k →',8,H+top+17)
 g.beginPath();g.rect(L-1,top-2,W+2,H+4);g.clip()
 if(log&&ref){
  for(const [m,l,z] of [[5/3,'−5/3',1.5],[3,'−3',3.4]]){
   const p=10**(e-z)
   g.setLineDash([5,4]);line(X(2),Y(p),X(last),Y(p*(last/2)**(-m)),red)
   g.setLineDash([]);g.fillStyle=red;g.fillText(l,X(2)+3,Y(p)-5)
  }
 }
 g.beginPath();let down=false
 for(let i=1;i<=last;i++){
  if(log&&a[i]<=0){down=false;continue}
  if(!down)g.moveTo(X(i),Y(a[i]));else g.lineTo(X(i),Y(a[i]))
  down=true
 }
 g.strokeStyle=tint;g.lineWidth=2;g.stroke()
 if(k)line(X(k),top,X(k),top+H,ink)
 g.restore()
}
const chart=(id,height)=>'<canvas class="chart" id="'+id+'" width="840" height="'+height+'"></canvas>'

// Right-endpoint quadrature. Only consecutive completed steps enter the trailing window.
const historyKeys=['e','z','te','tz','pe','pz','cs','kin','tcs','pcs']
const recent=[]
let windowed=false, previousStep=-1
function resetHistory(){recent.length=0;previousStep=-1;windowed=false}
function remember(d){
 if(d.steps===previousStep)return
 if(d.steps!==previousStep+1)recent.length=0
 else if(d.steps>0&&d.dt>0){
  recent.push(d)
  if(recent.length>120)recent.shift()
 }
 previousStep=d.steps
}
function timeMean(){
 if(!recent.length)return null
 const t=recent.at(-1).t,span=recent.reduce((s,a)=>s+a.dt,0)
 const out={t,start:t-span,span,size:recent.length}
 for(const key of historyKeys){
  const a=new Float64Array(recent[0][key].length)
  for(const d of recent){
   const w=d.dt/span,v=d[key]
   for(let i=1;i<a.length;i++)a[i]+=v[i]*w
  }
  out[key]=a
 }
 return out
}

function diagnostics(){
 const {cfg:c,D:d}=frame,m=c.model,[e,z,l1,l2]=theory[m]
 const el=$('#science')
 if(el.dataset.model!==m){
  el.dataset.model=m
  el.innerHTML='<div class="kicker"><h3>读懂这片水</h3><button class="plain" id="method">公式与文献 ↗</button></div><p id="reading"></p><button class="explainNow" data-ask="model">？ 模型与物理量</button><div class="stats"></div><details id="graphs"><summary>看不同尺度的谱与通量</summary><p>左边是大旋涡的尺度，右边是小尺度。拖动波数，黑线会标出你正在看的位置。</p><div class="flex"><select id="what" aria-label="选择观测量">'+options({e:e+' · '+l1,z:z+' · '+l2,cs:'V · 染料半方差'})+'</select><select id="how" aria-label="选择非线性图">'+options({p:'Π · 跨尺度通量',t:'T · 该尺度的净转移'})+'</select></div><div class="period"><button id="mean" class="plain"></button><small id="span"></small></div><div id="plots"></div><label class="flex probe">波数 k<input type="range" id="probe" min="1" max="122" value="5" aria-label="波数"><output></output></label><div id="detail"></div></details><details><summary>数值收支与误差</summary><div id="budget"></div></details>'
  $('#reading').insertAdjacentHTML('afterend',formulas(m))
  $('#graphs').insertAdjacentHTML('beforeend',shellMath(m))
  $('#budget').insertAdjacentHTML('beforebegin','<p>笔触外 dX/dt = 源 − 耗散。系数 W、â 见壳谱公式。K = ⌊(n−1)/3⌋。'+(m==='B'?'动能与势能交换率分别为 +〈bw〉 与 −〈bw〉，Z 有浮力源。':'')+'</p>')
  $('#evolve').ontoggle=()=>historyPlot(m)
  $('#what').onchange=$('#how').onchange=$('#probe').oninput=diagnostics
  $('#mean').onclick=()=>{windowed=!windowed;diagnostics()}
  $('#method').onclick=manualPage
  $('#graphs').ontoggle=()=>{if(frame&&page==='science')diagnostics()}
  $('#graphs').insertAdjacentHTML('beforebegin','<details><summary>这些数值代表什么？</summary><p>'+l1+'用 '+e+' 表示。'+z+' 是'+l2+'。染料 V 衡量颜色分布有多不均匀。均方根速度反映整片水流动的快慢。</p><p>数据来自当前无量纲模拟。鼠标移入画面可读格点编号和对应的观察量。</p></details>')
 }
 const pen=records.at(-1)
 $('#lastStamp').textContent=(pen?'最近一次采样 · 第 '+pen.i+' 步，r = '+num(pen.r)+'，s = '+num(pen.s)+'，d = '+num(pen.dye):'尚未落笔')+'。累计笔触 Δ'+e+' = '+num(d.added)+'，Δ'+z+' = '+num(d.addedZ)+'，ΔV = '+num(d.addedV)
 const mean=windowed?timeMean():null
 const spectra=mean||d
 $('#mean').setAttribute('aria-pressed',String(windowed))
 $('#mean').textContent=windowed?'切回瞬时谱':'取时间平均'
 $('#span').textContent=mean?'谱均值 · '+mean.size+' 步 / t '+mean.start.toFixed(3)+'–'+mean.t.toFixed(3):windowed?'推进一步开始取样':'瞬时谱 · t '+d.t.toFixed(3)
 const f=$('#what').value,h=$('#how').value,a=spectra[f],b=spectra[h+f],name=f==='e'?e:f==='z'?z:'V'
 $('#probe').max=a.length-1
 const k=+$('#probe').value
 $('#how').hidden=!b
 $('.probe output').textContent=k
 const band=d.e.indexOf(Math.max(...d.e))
 const sentence=d.E>0?(band<=3?'大尺度的运动更突出。':'较细的结构更突出。')+l1+'的谱峰在第 '+band+' 个波数带。':'当前没有流动能量。试着用旋转笔触搅动一下。'
 if($('#reading').textContent!==sentence)$('#reading').textContent=sentence
 $('#reading').title='波数带 m 包含 m−1 < |k| ≤ m 的模态，第一图对应 '+e
 historyPlot(m)
 $('#science .stats').innerHTML=[[(m==='SQG'?'作用量':m==='NS'?'动能':'总能量')+' '+e,d.E],[(m==='SQG'?'浮力半方差':m==='QG'?'位涡半方差':'涡量半方差')+' '+z,d.Z],['染料半方差 V',d.V],['均方根速度',d.U]].map(([n,v],i)=>'<div>'+n+'<strong>'+num(v,4)+'</strong><small>'+quantities(m)[i]+'</small></div>').join('')
 if(!$('#lineA'))$('#plots').innerHTML='<button class="explainNow" data-ask="a">？ 这个谱值是什么意思</button><div class="cap" id="la"></div>'+chart('lineA',310)+'<button class="explainNow" data-ask="b">？ 这个正负号怎么看</button><div class="cap" id="lb"></div>'+chart('lineB',286)
 $('#la').textContent=name+'('+k+') = '+num(a[k],5)+'　 /　双对数 · 壳和'
 if($('#graphs').open)plot($('#lineA').getContext('2d'),0,0,840,310,a,true,green,m==='NS'&&f==='e',d.K,k)
 $('#lb').hidden=$('#lineB').hidden=!b
 if(b){
  $('#lb').textContent=(h==='p'?'Π':'T')+' '+name+'('+k+') = '+num(b[k],5)+(h==='p'?'　 /　正向小尺度，负向大尺度':'　 /　正为该壳获得')
  if($('#graphs').open)plot($('#lineB').getContext('2d'),0,0,840,286,b,false,red,false,d.K,k)
 }
 $('#detail').textContent=(h==='p'?'正值表示净流向小尺度，负值表示净流向大尺度。单次读数不能证明级联。':'正值表示所选尺度获得，负值表示失去。')+(mean?'只平均图谱 · ':'')+'灰区 k > '+d.K+' 壳不完整。'+(f==='cs'?'V = ½〈(C−〈C〉)²〉，扩散耗率 '+num(d.diffC)+'。只计平流转移。':'只计非线性项。')+(m==='NS'&&f==='e'?'虚线只示斜率。':'')+(b&&Math.max(...b.map(Math.abs))<1e-14?' 极小量，可能为舍入误差。':'')+(m==='B'?' 〈bw〉= '+num(d.conv)+'，Z 另有浮力源。':'')
 window.refreshReading?.()
 const stats=[['动能 KE',d.KE],...(m==='B'?[['可用势能',d.APE]]:[]),['ν 耗率',d.visc],['α 耗率',d.drag],['κ 势能耗率',d.thermal],['累计笔触 Δ'+e,d.added],['累计耗散',d.lost],['收支残差 '+e,d.residual],['收支残差 '+z,d.residualZ],['ν 耗率 '+z,d.zVisc],['α 耗率 '+z,2*c.alpha*d.Z],['累计笔触 Δ'+z,d.addedZ],...(m==='B'?[['Z 浮力源',d.zSource]]:[]),['κ〈|∇C|²〉',d.diffC],['累计笔触 ΔV',d.addedV],['累计扩散 ΔV',d.lostV],['收支残差 V',d.residualV],['Σ T V',d.tC],['Σ T '+e,d.tE],['Σ T '+z,d.tZ],['Parseval 误差',d.parseval],['角区占比',d.E?d.tail/d.E:0],['Δt',d.dt],['稳定数峰值',d.peak],[m==='SQG'?'Peθ (L=1)':'Re (L=1)',c.nu?d.U/c.nu:null],...(m==='B'?[['Fr (H=1)',d.U/c.N]]:[])]
 $('#budget').innerHTML=stats.map(([n,v])=>'<div>'+n+' <b>'+num(v,4)+'</b><small>'+rateLabel(n,m)+'</small></div>').join('')
}
const bounds={nu:['ν　活跃量扩散',0,.02],alpha:['α　线性拖曳',0,.3],kappa:['κ　染料 / 浮力 b 扩散',0,.02],limit:['Δt　步长上限',.002,.06],ld:['Ld　变形半径',.15,4],beta:['β　位涡梯度',0,8],N:['N　浮力频率',.2,15]}
function cfgNames(m){return ['nu','alpha','kappa','limit',...({QG:['ld','beta'],B:['N']}[m]||[])]}
$('#adjust').onclick=()=>{
 const prior=playing
 let applied=false
 $('#sheet').addEventListener('close',()=>{if(!applied&&prior)play(true)},{once:true})
 const m=settings.model,keys=cfgNames(m)
 show('调整实验　／　'+Models[m],'<p>'+theory[m][6]+'</p><label class="param">网格边长<select id="grid">'+options({64:'64 · 轻量',128:'128 · 标准',256:'256 · 精细'})+'</select></label>'+keys.map(key=>{
  const [name,min,max]=bounds[key]
  const hint={nu:'越大，活跃场的细节消散越快。',alpha:'越大，流动衰减越快。',kappa:'越大，染料越快变均匀。',limit:'越小通常越精确，推进也越慢。',ld:'影响涡旋调整的空间尺度。',beta:'背景位涡的梯度，会改变波的传播。',N:'越大，稳定层结的恢复力越强。'}[key]
  return '<label class="param">'+name+'<small>'+min+' – '+max+'</small><input type="number" step="any" min="'+min+'" max="'+max+'" value="'+settings[key]+'" id="p_'+key+'"></label><p class="explain">'+hint+'</p>'
 }).join('')+'<p>无量纲周期方域 · 边长 2π。应用后清空笔触，用相同种子重建初态。256² 计算量较大。</p><button class="ink" id="apply">应用并重置</button>　<button class="plain" id="defaults">填入默认值</button><p id="warning" role="alert"></p>')
 $('#grid').value=settings.n
 $('#defaults').onclick=()=>{$('#grid').value=Ocean.defaults.n;keys.forEach(k=>$('#p_'+k).value=Ocean.defaults[k])}
 $('#apply').onclick=()=>{
  const cfg={...settings,n:+$('#grid').value}
  for(const key of keys)cfg[key]=$('#p_'+key).valueAsNumber
  try{Ocean.safeOptions(cfg)}catch(e){$('#warning').textContent=e.message;return}
  applied=true;$('#sheet').close();start(cfg);play(true)
 }
}

function manualPage(){
 const [e,z,,,inv,energy,note]=theory[settings.model]
 show('观测手册　／　'+Models[settings.model],`
 <h3>一笔能改变什么？</h3>
 <p>按住拖动，沿路径投放一串周期高斯脉冲。半径是标准差，方域边长 2π。活跃量去掉平均值，染料允许有正负与平均。SQG 的力度乘以 0.75 倍半径。暂停后也能落笔，适合看单次注入。键盘选中画面后用方向键移动，回车落笔，空格切换暂停。纯画布模式按 Esc 退出。</p>
 <p>实验页悬停或落笔可看最近网格点的 [i,j] 与原始值，坐标由左下角起算。显影随当前极值缩放，带符号场以零为中心，速度从零起。艺术染料有等值纹理与纸粒，藻光色版的亮纹是装饰，不模拟发光生物，观测与科学图去除纹理。「绛雪」色版适合区分正负，零值居中的场用浅色表示零。图像回声可以把完整图像的九阶统计色带回画布。瞬时流线沿冻结速度积分。漂流刻线则来自开场时 56 条水平物质线，叠在染料上，每条 192 个无扩散示踪点，用周期双线性速度和同一 RK3 推进。每七条描金，拉伸过大时不连接远邻，断线是采样限制。</p>
 <h3>正在求解 · ${Models[settings.model]}</h3>
 <p class="math">${inv}<br>${energy}</p>
 <p>令 a = ${symbols[settings.model]}，D/Dt = ∂t + u·∇。基本式 Da/Dt = νΔa − αa + 笔触，另加上列项。u = (−ψᵧ, ψₓ)，垂直剖面把 y 换为 z。DC/Dt = κΔC。主动场与流函数均去零模。</p><p>${note}</p>
 <h3>在波数之间流动</h3><p>时间平均只作用于图谱。取最近至多 120 个连续完成步的步末谱，按各自 Δt 加权。暂停时的笔触不会占用模拟时间，原步末样本保持不变。快速回放跳步时清空不连续窗口。场图、顶部总量和误差始终取当前状态。</p>
 <p>周期方域，x 向右，y 或 z 向上。波数 1 对应整幅宽度，波长 2π/k。正变换除以网格点总数。壳 m 汇总 m−1 &lt; |k| ≤ m 的全部模，含正负波数。线性图最小半幅 10⁻¹⁴。谱图只画峰值所在数量级向下 8 阶，零值不取对数，原值见探针和 CSV。</p>
 <p>只用平流项 F = −FFT(u·∇a)。每模 T${z} = Re(â* F)，T${e} = −Re(ψ̂* F)，垂直模型还加 Re(b̂* F_b)/N²。Π(K) = −Σₘ≤ₖ T(m)。V 的转移采用 Re(Ĉ* F_C)。正号表示净流往较高波数。拖曳、扩散、脉冲及线性波不计入。总和接近机器精度时，正负号未必有物理意义。</p>
 <p>二维 NS 的 −5/3、−3 是特定条件下能量谱的理论参照。瞬时通量会换向，短时局地搅动不保证出现稳定级联。二维平面速度与涡量向量正交，无法从这里测三维螺旋度 〈u·curl u〉。</p>
 <h3>数值边界</h3>
 <p>双精度伪谱 · 每方向 |kᵢ| &lt; n/3，角区仍参与积分。SSP RK3 自适应步长，稳定数峰值计入平流、最快波、扩散及拖曳。收支残差 = 当前量 − 初值 − 累计笔触改变量 + RK 积分损失，B 的 Z 已扣浮力源。Parseval 报告动能、第二二次量和染料半方差的物理域 / 谱域最大绝对差。U 是 rms 速度，Re 用 L=1，Fr 用 H=1。均为无量纲教学实验。</p>
 <p>染料梯度以谱微分求得。无笔触时，dV/dt = −κ〈|∇C|²〉，是二维示踪剂混合指标，不能冒充三维垂向混合效率。高波数堆积或无黏性截断会影响细节。可在不同网格和步长下交叉检查。放大出图只提升印刷采样。</p>
 <details><summary>出处与延伸阅读 ↗</summary>${sources()}</details>
 <p>在本页内存运行。离开或刷新清空实验，主动导出的文件由你保管。仅手动打开参考链接才会前往外部站点。</p>`)
}
$('#help').onclick=manualPage