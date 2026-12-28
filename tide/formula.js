'use strict'
function quantities(m){
 return [theory[m][5].split('　')[0],theory[m][5].split('　').at(-1),'V = ½〈(C − 〈C〉)²〉','U = √〈|u|²〉']
}
function formulas(m){
 const [e,z,,,inv,,note]=theory[m],b=m==='B',a=({NS:'ω',QG:'q',SQG:'θ',B:'ω'})[m]
 const W=({NS:'1/k²',QG:'1/(k² + Ld⁻²)',SQG:'1/k',B:'1/k²'})[m]
 const law='D'+a+'/Dt = ν Δ'+a+' − α '+a+(m==='QG'?' − β ∂ₓψ':b?' + ∂ₓb':'')
 return `<div class="equations">
 <p>无量纲 · 2π 周期方域 · 〈g〉= ∫ g dS / (2π)²</p>
 <div class="eq">${inv.split('　')[0]}<br>${law}<br>${b?'Db/Dt = −N²w + κ Δb<br>':''}DC/Dt = κ ΔC</div>
 <p>上式用于两次落笔之间。落笔瞬间直接改变状态，松手后没有持续注入。</p>
 <details id="impulse"><summary>一笔怎样改变方程与能量？</summary>
 <p id="lastStamp"></p>
 <p>手指划过时，沿路依次施加离散冲量。每个采样点可以同时搅动和滴墨。两者中心和宽度相同，振幅独立。</p>
 <div class="eq">Dg/Dt = ∂ₜg + J(ψ,g)
J(ψ,g) = ψₓ gᵧ − ψᵧ gₓ
u = (−ψᵧ, ψₓ)　∇·u = 0
ψ̂(p) = −â(p) W(p)
a = ${a}，W = ${W}，k = |p|</div>
 <p>${b?'本剖面把上式 y 换成 z，速度第二分量是 w。笔只改涡量和染料，δb = 0，浮力随后参与演化。':m==='SQG'?'笔改变表面浮力 θ，染料 C 只作示踪。':m==='QG'?'冲量作用于位涡异常 q，背景 β 不受笔触改变。':'正涡量对应逆时针，负值对应顺时针。'} ψ̂(0) = 0，反演只用于非零模。</p>
 <p>笔心 X₀ 位于 [0,2π)²。G 是把标准差 r 的高斯在两个方向以 2π 为周期求和。每方向 |pᵢ| &lt; n/3，P 为此去混叠截断。正变换按 n² 归一化。</p>
 <div class="eq">Ĝ(p) = r²/(2π) exp(−r²|p|²/2) exp(−i p·X₀)
δ${a} = s P(G − 〈G〉)
δC = d P G
${a}⁺ = ${a}⁻ + δ${a}　C⁺ = C⁻ + δC</div>
 <p>r 是笔幅，s 是有符号搅动振幅，d 是染料振幅。默认 r = 0.26，力度 1.15，d = 0.90。${m==='SQG'?'s = ±力度 × 0.75r，默认 +0.22425。':'s = ±力度，默认 +1.15。'}仅染料时 s = 0。染料保留平均增量 d r²/(2π)，不增加水量。</p>
 <p>下列量用落笔前的场计算。撇号表示减去空间平均值，星号表示复共轭。</p>
 <div class="eq">${m==='NS'||b?'ΔE = 〈u·δu〉 + ½〈|δu|²〉':'Δ'+e+' = Σₚ≠₀ W(p) [Re(â* δâ) + ½|δâ|²]'}
Δ${z} = 〈${a} δ${a}〉 + ½〈(δ${a})²〉
ΔV = 〈C′ δC′〉 + ½〈(δC′)²〉</div>
 <p>收支按每个冲量前后之差累计。若反向搅动抵消原来的运动，能量增量可以为负。这里是改变量，不是每秒给定的注入率，也不计入非线性通量。均为无量纲。</p>
 </details>
 <details><summary>符号、假设与观测量</summary>
 <p>D/Dt = ∂ₜ + u · ∇，Δ 为拉普拉斯算子。${b?'在 x–z 平面，(u,w) = (−ψ_z, ψₓ)。约定正法向为 −y，ω = ∂ₓw − ∂zu。':'在 x–y 平面，(u,v) = (−ψᵧ, ψₓ)。ω = ∂ₓv − ∂ᵧu。'}涡量是速度旋度的法向分量，ω = Δψ。散度 ∇·u = 0。这里没有三维螺旋度。</p>
 <p>${note} ψ 是流函数，|u| 是速度大小，|∇C| 是染料梯度模。ν、κ 为扩散系数，α 为线性阻尼。笔触按上方跳跃式单独处理。涡量和活跃量均忽略零模。</p>
 <p>${m==='SQG'?'Peθ = UL/ν':'Re = UL/ν'}，L = 1。${b?'Fr = U/(NH)，H = 1，N 为浮力频率。':'缺少垂向 N、H，不推算 Fr。'}没有独立指定科氏频率 f，不能给出 Ro = U/(|f|L)。β 不等于 f。地球图鉴中 Bu = (NH/(|f|L))² 仅用于假设尺度。</p></details>
 <details id="evolve"><summary>${e} 随时间怎样变？</summary><canvas id="timeline" width="660" height="210"></canvas><p id="spanTime"></p></details>
 </div>`
}
function historyPlot(m){
 if(!$('#evolve').open)return
 const line=$('#timeline'),g=line.getContext('2d'),label=$('#spanTime'),e=theory[m][0]
 g.clearRect(0,0,660,210)
 if(recent.length<2){label.textContent='点「继续」取得至少两个时间样本。';return}
 const t=recent[0].t,end=recent.at(-1).t,hi=Math.max(...recent.map(v=>v.E)),lo=Math.min(...recent.map(v=>v.E))
 const gap=hi-lo||1
 g.font='26px monospace';g.fillStyle=ink;g.fillText(e+' '+hi.toPrecision(5),0,26);g.fillText(lo.toPrecision(5),0,176)
 g.fillText(t.toFixed(3),170,206);g.fillText(end.toFixed(3),508,206)
 g.beginPath();for(const v of recent)g.lineTo(175+460*(v.t-t)/(end-t),170-150*(v.E-lo)/gap)
 g.strokeStyle=green;g.lineWidth=4;g.stroke()
 label.textContent='横轴 t，纵轴 '+e+'，按窗口范围缩放。最近 '+recent.length+' 个步末样本，不含单独的零时长笔触帧。'
}
function shellMath(m){
 const [e,z]=theory[m],b=m==='B'
 const W=({NS:'1/k²',QG:'1/(k² + Ld⁻²)',SQG:'1/k',B:'1/k²'})[m]
 return `<details class="equations"><summary>壳谱、转移与通量公式</summary>
 <p>â = Σ a(x) exp(−i k·x) / n²，n 为网格边长。a = ${({NS:'ω',B:'ω',QG:'q',SQG:'θ'})[m]}。k 表示波矢的模，W = ${W}。壳 m 包含 m−1 &lt; k ≤ m 的所有正负波矢，不除以模态数。</p>
 <div class="eq">${z}(m) = ½ Σₘ |â|²<br>${e}(m) = ½ Σₘ (W |â|²${b?' + |b̂|²/N²':''})<br>V(m) = ½ Σₘ |Ĉ|²，k &gt; 0</div>
 <p>令 R(g) 为 −u · ∇g 的去混叠傅里叶系数。星号表示复共轭，Re 表示实部。</p>
 <div class="eq">T<sub>${z}</sub> = Σₘ Re[â* R(a)]<br>T<sub>${e}</sub> = Σₘ Re[W â* R(a)${b?' + b̂* R(b)/N²':''}]<br>T<sub>V</sub> = Σₘ Re[Ĉ* R(C)]<br>Π<sub>X</sub>(K) = −Σ<sub>m≤K</sub> T<sub>X</sub>(m)</div>
 <p>X 取当前量。只算平流，排除线性波、外力和耗散。正通量流向高波数，负值流向低波数。均值按 Δt 加权，瞬时符号不足以判定级联。</p></details>`
}
function rateLabel(n,m){
 const [e,z]=theory[m]
 return ({'动能 KE':'½〈|u|²〉','可用势能':'½〈b²〉/N²','ν 耗率':'ν Σ k² W |â|²','α 耗率':'α Σ W |â|²','κ 势能耗率':m==='B'?'κ Σ k² |b̂|²/N²':'无 b 项，记 0',['ν 耗率 '+z]:'ν Σ k² |â|²',['α 耗率 '+z]:'2α '+z,'Z 浮力源':'〈ω ∂ₓb〉','角区占比':'Σ(k > K) '+e+'ₖ / '+e,'Δt':'tⱼ − tⱼ₋₁','Re (L=1)':'U/ν','Fr (H=1)':'U/N','Peθ (L=1)':'U/ν','稳定数峰值':'max(Δt × 最大阶段速率)','Parseval 误差':'max |物理均值 − 谱和|'})[n]||(
 n.startsWith('收支残差')?'X − X₀ − ΣΔX笔触 + ∫(耗散 − 源)dt':n.startsWith('累计笔触')?'Σ(X后 − X前)':n.startsWith('累计')?'∫ 耗率 dt':n.startsWith('Σ')?'全谱非线性和，理论为零':'')
}