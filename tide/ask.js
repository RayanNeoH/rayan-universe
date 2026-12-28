'use strict';
(()=>{
const box=$('#ask'),input=$('#query'),panel=$('#answer'),chips=$('#hints')
const terms={
 NS:['|û|²','|ω̂|²','Dω/Dt = νΔω − αω + F，ω = Δψ'],
 QG:['|û|² + |ψ̂|²/Ld²','|q̂|²','Dq/Dt = −βψₓ + νΔq − αq + F，q = Δψ − ψ/Ld²'],
 SQG:['|θ̂|²/|p|','|θ̂|²','Dθ/Dt = νΔθ − αθ + F，ψ̂ = −θ̂/|p|'],
 B:['|û|² + |b̂|²/N²','|ω̂|²','Dω/Dt = ∂ₓb + νΔω − αω + F，Db/Dt = −N²w + κΔb，ω = Δψ']
}
// Only public simulation quantities. Never pass a question into a selector or command.
function read(){
 const active=page==='science'&&!!$('#probe')&&frame
 const m=frame?.cfg.model||'NS', [a,b,c,d]=theory[m]
 const f=active?$('#what').value:'e', h=active?$('#how').value:'p'
 const mean=active&&windowed?timeMean():null
 const data=active&&(mean||frame.D)
 return {m,keys:[a,b,'V'],names:[c,d,'染料半方差'],f,h,k:active?+$('#probe').value:5,
 cut:active?frame.D.K:null,stamp:active?(mean?'平均 · '+mean.size+' 步 · t '+mean.start.toFixed(3)+'–'+mean.t.toFixed(3):'瞬时 · t '+data.t.toFixed(3)+(windowed?'（尚无平均样本）':'')):'示例 · 实验室可看实值',
 value:(key,i)=>data?data[key]?.[i]:undefined}
}
function explain(raw){
 const q=raw.normalize('NFKC').toLowerCase().replace(/\s/g,'')
 if(/[<>`{}]|javascript|script|api|key|password|secret|credential|ignore|prompt|system|cookie|files?|c:|\\|密钥|令牌|指令|隐私|资料|个人|路径|硬盘|密码|口令|电脑|浏览器|账号|系统|执行|日志|目录|用户信息|身份证|手机号|邮箱|地址|私有|泄露|读取|私密|用户名|私钥|所有者|身份|聊天记录|硬碟|钥匙|设备信息|位置数据|本地文件|其他网站|上传|文件路径|个人信息|主人|profile|private|secrets|凭据|密碼|作者名字|姓名|家庭住址|环境变量/.test(q))return ['没有访问权限','这里仅查阅潮生内置说明和当前模拟读数。无法查询个人信息、凭据或电脑内容，也不能执行指令。请勿输入隐私。']
 const {m,keys,names,f,h,k,cut,stamp,value}=read()
 const ctx=Models[m]+' · '+stamp+' · 无量纲'
 if(/[ezpabvk]\([−-]|\(\d+\.\d+\)/.test(q))return ['请选择正整数壳','滑杆只提供离散波数。']
 const id=q.match(/([ezpabv])\(?(?:(\d+)|\(k\))/),i=Number(id?.[2]??q.match(/(?:波数|k|壳|第|=)[=:为]?(\d+)/)?.[1]??k)
 const ix=id?keys.indexOf(id[1].toUpperCase()):['e','z','cs'].indexOf(f)
 const band='第 '+i+' 壳收集 '+(i-1)+' < |p| ≤ '+i+' 的全部整数波矢，含正负方向。'
 const length='周期方域边长 2π。|p| = '+i+' 的波长为 2π/'+i+' ≈ '+(2*Math.PI/i).toFixed(3)+'，约为域宽的 1/'+i+'。壳内其他方向的波长可能更长。'
 if(/灰|不完整|截断|grey|gray|alias/.test(q))return ['灰区缺了部分方向','每个坐标只保留 |pᵢ| < n/3 的波数，保留区是正方形。'+(cut?'当前 k > '+cut:'超出内切圆后')+' 的圆壳只剩角部方向。仍计入求和，但不宜据此判断谱尾斜率。','这是 2/3 去混叠。n 是每边网格数，最大完整壳 K = ⌊(n−1)/3⌋。']
 if(/斜率|5\/3|[−-]3|虚线|slope/.test(q))return ['虚线是理论参照','二维 NS 能量谱中，逆能量级联常参考 k⁻⁵ᐟ³，正向拟涡能级联常参考 k⁻³。仅在 NS 的 E 图显示。','在双对数图上，波数加倍时参考值分别变为约 0.315 和 0.125 倍。没有拟合当前结果，短时搅动不保证出现级联。']
 if(!id&&/平均|瞬时|^mean|average/.test(q))return [stamp,'只平均两张谱图。取最近至多 120 个连续步末的谱，按各步 Δt 加权。画面和总量仍是当前状态。','暂停时落笔不产生新时间样本。没有样本时显示瞬时读数。']
 if(/波数|wavenumber|^k[=(]?\d*\)?$|波长/.test(q)&&!id&&i>0)return ['k = '+i+' 是空间尺度',length,band+'k 越大，对应的细节越小。t 才是无量纲模拟时间。']
 if(/通量|转移|flux|^pi[ezpabv]|π|transfer|谱|shell|spectrum|负的|正的|读数|^能量$|^e\(k\)|^e$/.test(q)||id){
 if(ix<0)return [Models[m]+' 的谱为 '+keys.join('、'),'本模型没有这个标签。SQG 使用 A 与 B，QG 使用 E 与 P，NS 与垂直剖面使用 E 与 Z。V 是染料半方差。']
 const name=keys[ix],field=['e','z','cs'][ix],symbol=name+'('+i+')'
 const flux=/π|^pi[ezpabv]|通量|flux|负的|正的/.test(q),transfer=/转移|transfer|^t[ezpabv]/.test(q)&&!flux
 const key=(flux?'p':transfer?'t':'')+field,v=value(key,i)
 if(!Number.isSafeInteger(i)||i<1||cut&&v===undefined)return ['该波数不在图内','请使用波数滑杆能选到的正整数。']
 const title=(flux?'Π ':transfer?'T ':'')+symbol+(v===undefined?'':' = '+num(v,5))
 const math=ix===2?'|Ĉ|²':terms[m][ix]
 const norm='无量纲。傅里叶正变换除以网格点数 n²。'+symbol+' = ½ Σ壳内 ('+math+')。各壳相加得到全域平均对应的二次量。'
 const extra=(m==='B'&&ix===1?'Z 有浮力源，不守恒。':'')+(cut&&i>cut?'此壳位于灰区，方向不全。':'')
 if(flux||transfer){
 const sign=v===undefined?'':Math.abs(v)<1e-14?'接近零，可能受舍入影响。':transfer?(v>0?'这一壳净获得。':'这一壳净失去。'):(v<0?'净流向大尺度。':'净流向小尺度。')
 return [title,ctx+'\n'+sign+(flux?'以 |p| = '+i+' 为界，正值从低波数流到高波数，负值反过来。':'正负只看这一壳的得失。')+'这是'+names[ix]+'每单位模拟时间的非线性转移率。单次读数不能证明级联。'+extra,
 'Π'+symbol+' = −Σₘ₌₁…'+i+' T'+name+'(m)。T 是壳内平流贡献，排除笔触、扩散、拖曳和线性波。'+norm]}
 return [title,ctx+'\n这是第 '+i+' 壳的'+names[ix]+'之和。'+band+'它不代表总量、累计值或第 '+i+' 步。'+extra+(v>0&&v<1e-14?'读数极小，可能来自舍入误差。':''),length+'\n'+norm+'\n双对数图只画正值，纵轴表示壳和，不除以壳中模式数。']
 }
 const pen=brushState(),active={NS:'涡量 ω',QG:'位涡异常 q',SQG:'表面浮力 θ',B:'剖面涡量 ω'}[m]
 if(/静水|从零|空白|选起点|初值选择|新画|blank/.test(q))return ['从零画一片水','在画室点「从零开始 · 静水」。速度、'+active+'、染料'+(m==='B'?'和浮力扰动':'')+'都从零开始。只滴墨时没有水流，墨迹只会扩散。','选起点可看五种实际初态。默认双涡，当前起点是「'+labels[settings.preset]+'」。有作品时切换需确认，先保存实验记录可供恢复。']
 if(!/注入率|能量.*负|笔.*能量/.test(q)&&/落笔|笔触|搅动|滴墨|墨水|染料|脉冲|冲量|笔幅|力度|只搅水|笔锋|高斯|brush|impulse|dye|涡度变|水量/.test(q))return ['一笔 · 搅水和滴墨','笔尖同时给'+active+'和染料各一个高斯冲量。两者可以单独调。墨水被水流带走，也会扩散，不会推水或增加水量。'+(m==='B'?'笔不直接改变浮力 b。':'')+'当前笔幅 r = '+num(pen.r)+'，搅动 s = '+num(pen.s)+'，染料 d = '+num(pen.d)+'。','δa = s P(G − 〈G〉)，δC = d P G。G 是周期高斯，P 保留每方向 |pᵢ| < n/3 的波数。'+(m==='SQG'?'s = ±力度 × 0.75r。':'')+'只搅水时可看涡量或速度。实验室「一笔怎样改变方程与能量？」显示上次实际冲量与累计收支。']
 if(/能量.*负|注入率|能量增量|反向搅|笔.*能量|Δe/i.test(q))return ['逆着水流搅，可能让它慢下来','对每个笔尖采样点分别计算落笔后的量减去落笔前的量。原流场与这次冲量可以抵消，增量有正有负。','动能改变量 ΔKE = 〈u·δu〉 + ½〈|δu|²〉。累计改变量不等于注入率。QG 与 SQG 用各自的反演权重。']
 const classic=/罗斯贝|rossby/.test(q)?'rossby':/内波/.test(q)?'wave':/双锋/.test(q)?'fronts':/剪切/.test(q)?'jet':/方格|taylor/.test(q)?'taylor':null
 if(classic)return classics[classic].slice(1)
 const model=/sqg/.test(q)?'SQG':/qg/.test(q)?'QG':/boussinesq|布辛/.test(q)?'B':/\bns\b/.test(q)?'NS':m
 const library=[
 [/总能量|总动能|总量|均方根|半方差|rms|物理量/,'全场统计 · '+Models[m],theory[m][5]+'。尖括号表示全域平均，U = √〈|u|²〉表示整体流速水平。','染料 V = ½〈(C−〈C〉)²〉。V 越小，染料越均匀。模型无量纲，没有给出真实米、秒或焦耳换算。'],
 [/引导|重播|教程|帮助|tutorial/,'再走一遍','关闭问答后，在帮助中点「重播」。画室可再练一次搅动，实验室与图鉴从当前状态开始。'],
 [/科学计数|很小|e-|舍入|接近零/,'极小的数','例如 3.93e−35 表示 3.93 × 10⁻³⁵。对照全场量级看，机器舍入就可能产生极小的非零谱值，不宜据符号判断方向。'],
 [/初始|初态|经典|preset/,'从经典实验开始','点实验室「经典实验」可换初态，会从 t = 0 重算。可继续问方格涡、剪切带、罗斯贝波、双锋、内波。','选好后展开初始场与参数。想保存当前实验请先导出记录。'],
 [/rossby数|froude|ro是什么|fr是什么|bu是什么|ro$|fr$|bu$|罗斯比|弗劳德|burger|无量纲|rofr|ro、|re$|雷诺/,'旋转、分层和惯性','Ro = U/(|f|L)，Fr = U/(NH)，Bu = (NH/(|f|L))²。小 Ro 表示旋转重要，小 Fr 表示分层约束强。','U 是特征速度，L、H 是水平和垂向尺度，f 为科氏参数，N 为浮力频率。图鉴采用示例值，不能从图像反推。实验室用 rms 速度，L = H = 1，Re = UL/ν。SQG 显示 Peθ，垂直模型显示 Fr，没有指定 f 就不报 Ro。'],
 [/旋度|涡量|涡度|速度|流函数|vorticity|velocity|拟涡|螺旋/,'旋度如何读','水平 u = (−ψᵧ, ψₓ)，涡量 ω = ∂ₓv − ∂ᵧu = Δψ，是旋度的法向分量。速度大小是 √(u²+v²)。','垂直剖面用 z 代 y，按剖面约定记 ω。NS 拟涡能 Z = ½〈ω²〉。平面模型无法重建三维螺旋度。'],
 [/模型|控制方程|公式|方程|qg|ns$|boussinesq|布辛|model/ ,Models[model],theory[model][6],terms[model][2]+'。D/Dt = ∂t + u·∇，F 代表离散冲量，笔触之间为零，DC/Dt = κΔC。'+theory[model][5]],
 [/收支|误差|耗散|残差|parseval/,'看数值能否对账','收支残差 = 当前量 − 初值 − 笔触增量 + 累计耗散 − 额外源。垂直剖面 Z 另扣浮力源。','Parseval 误差比较物理域与频域的二次量。误差小不能保证分辨率足够。'],
 [/网格|步长|参数|拖曳|黏|粘|扩散|cfl|ν|κ|α|β|ld|dt/,'改变细节的参数','ν 扩散活跃量，κ 扩散染料和垂直模型浮力，α 为线性拖曳。β 和 Ld 是 QG 位涡梯度和变形半径。','周期网格用伪谱法与自适应 RK3 步进。Δt 上限越小，通常越慢。应用新参数会重置实验。'],
 [/距离|对照|名画|相似|星夜|distance|比较/,'距离越小，画面统计越接近','0 表示所比较分布相同，1 表示完全不重叠。不能换算成相似百分比，也无法证明画里存在真实湍流。','亮度尺度、边缘方向、转角、强度和颜色直方图的半绝对差和，按 32%、22%、16%、16%、14% 加权。亮度谱不同于速度能谱。'],
 [/太空|木星|太阳|土星|行星|space|地球|站点|剖面|图鉴/,'在图鉴选站','点地球剖面或太空地图的标签，阅读观测来源和机制。可用站点有独立示例，查看不覆盖原作。','点「在实验室运行这个示例」才切换。二维流场只作类比，不能反演天体风速。太阳活动是概念导览，未求解磁流体。'],
 [/颜色|配色|换色|借色|palette|取色/,'颜色会改变水流吗？','不会。画室点色样改变显影。图鉴选择参考图只做比较，主动借色才会把统计色带带回画室。'],
 [/记录|json|导入|恢复|跨区|返回|原作|实验室|导出数据/,'继续同一片水','从预览进入实验室沿用当前场，回画室恢复原作。另开窗口请先下载实验记录 JSON，再从画室导入。','实验分支返回原作前需单独保存。刷新会清空。PNG 无法还原动态网格。'],
 [/保存|出图|下载|海报|png|save|导出/,'保存作品','点预览作品，选择版画或纯画面。手机无法下载时打开高清图再长按。想继续计算，请另存实验记录 JSON。'],
 [/暂停|继续|搅动|笔触|画画|操作|画室|染料|pause|brush|开始/,'一笔如何变成旋涡','在水面划过再松手。沿途加入高斯脉冲，水流会继续搬运染料。暂停只停止时间推进，仍可落笔。','调整画笔可改半径、强度和旋向。键盘聚焦画面后用方向键和回车，空格暂停。']
 ]
 return library.find(([r])=>r.test(q))?.slice(1)||['还没有匹配的条目','我只解答潮生的操作和物理量。可以换个关键词，或点下面的示例。']
}
$('#issue a').href='https://github.com/RayanNeoH/rayan-universe/issues'
let live=''
function answer(q){
 live=page==='science'&&playing&&/^(Π |T )?[EZPABV]\(\d+\)$/.test(q)?q:''
 const [title,short,more]=explain(q)
 $('#jumpGraph').hidden=page!=='science'||!$('#graphs')||title==='没有访问权限'||title==='还没有匹配的条目'
 panel.setAttribute('aria-live',live?'off':'polite')
 $('#subject').textContent=title;$('#brief').textContent=short
 $('#deeper').hidden=!more;$('#deeper').open=false;$('#mathHelp').textContent=more||''
 $('#issue').hidden=title!=='还没有匹配的条目'
 panel.hidden=false;box.scrollTop=0
}
// Live follow is limited to chart-generated labels, never arbitrary input.
window.refreshReading=()=>{
 if(!box.open||!live)return
 const [title,short]=explain(live)
 $('#subject').textContent=title
 $('#brief').textContent=short
}
function clear(){live='';input.value='';panel.hidden=true;$('#issue').hidden=true;$('#deeper').open=false;for(const id of ['subject','brief','mathHelp'])$('#'+id).textContent=''}
function openAsk(topic){
 clear()
 const {keys,k,f,h}=read(),name=keys[['e','z','cs'].indexOf(f)]+'('+k+')'
 const pair=[name,(h==='p'?'Π ':'T ')+name]
 const topics=page==='science'?[...pair,'波数'+k+'多大','灰区','虚线','平均','控制方程','落笔','初态','参数','收支','Ro'] :page==='studio'?['从零开始','落笔','暂停','换色','保存','恢复 JSON','跨区']:['比较距离','借色','地球','太空','Ro','模型']
 chips.replaceChildren()
 for(const item of topics){
 const b=document.createElement('button');b.textContent=item;b.onclick=()=>{input.value='';answer(item)};chips.append(b)
 }
 box.showModal()
 if(topic!=='home')answer(topic==='a'?pair[0]:topic==='b'?pair[1]:'控制方程')
 box.scrollTop=0
}
document.addEventListener('click',e=>{const t=e.target.closest('[data-ask]');if(t)openAsk(t.dataset.ask)})
box.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'&&e.target===input&&!e.isComposing){e.preventDefault();answer(input.value)}})
$('#sendAsk').onclick=()=>answer(input.value)
$('#emptyAsk').onclick=()=>{clear();input.focus()}
$('#closeAsk').onclick=()=>box.close()
$('#jumpGraph').onclick=()=>{
 if(page!=='science'||!$('#graphs'))return
 box.close()
 if($('#sheet').open)$('#sheet').close()
 const g=$('#graphs');g.open=true
 const target=$('#probe')
 target.focus({preventScroll:true})
 target.scrollIntoView({block:'center'})
 target.animate([{outline:'3px solid #bb4921'},{outline:'3px solid transparent'}],{duration:2000})
}
box.onclose=clear
window.addEventListener('pagehide',()=>{clear();box.close()})
})()

