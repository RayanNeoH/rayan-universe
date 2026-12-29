const seeds=[671,672,673],explain={
 tf:'同一套权重，每次都给它上一步的参考答案。若误差明显回落，说明反馈很重要。实际预报拿不到这样的真值。',
 more:'200 条扩展到包含原组的 800 条，更新数相同。轨迹多了，每条被看见的机会也少了。',
 roll:'把预测反复送回网络，连续五步都计入损失，梯度穿过五步。更新次数相同，计算成本更高。',
 long:'仍是同一批 200 条，采样范围从前 20 步扩展到前 50 步。每条可见的物理时间更长。',
 phys:'强调高频偏差，同时惩罚预测和投影参考的动能收支之差。两个因素合并测试。',
 sensitive:'同一个 64² 积分器、同一黏性。仅初值叠加独立涡场，扰动相对范数 0.1%。只说明本组扰动如何演化。',
 coarse:'同一初值在 32² 上做 RK4，子步 0.04。网格与神经算子一致。',
 fno:'双生海实际使用的原版模型，5000 次更新、批量 6。选择第 4800 次。预算不同，不能直接归因。',
 cnn:'局部 3×3 卷积，1544 个参数。与原版共用输入特征及扩散先验，2400 次更新、批量 6。'
};
const identity=k=>!!study[k],group=(k,seed)=>identity(k)?[study[k]]:(seed?[study[k+seed]]:seeds.map(i=>study[k+i]));
function chartData(k,seed,m){
 let a=group(k,seed);
 return a[0][m].map((_,i)=>a.reduce((s,z)=>s+z[m][i],0)/a.length*(m==='e'?100:1))
}
function updateLab(){
 let k=$('ablation').value,m=$('metric').value,j=+$('instant').value,s=$('repeat').value;
 let curves=['base',k].map(q=>chartData(q,s,m)),start=m==='balance'?1:0;
 say('physical','第 '+j+' 步 · t = '+(j*dt).toFixed(2));say('why',explain[k]+(identity(k)?' 种子只切换青色基线。':''));
 plot('metricPlot',curves[0].map((_,i)=>i+start),curves,j-start);
 $('ranking').innerHTML=curves.map((a,i)=>'<div>'+(i?'所选对照':'单步 FNO')+'<strong>'+a[j-start].toPrecision(4)+(m==='e'?'%':'')+'</strong></div>').join('');
 say('meaning','横轴预测步 n · '+({e:'‖预测−参考‖₂ / ‖参考‖₂。越小越好。',abs:'√〈(预测−参考)²〉，单位同涡度。',rho:'归一化内积，接近 1 表示形状更吻合。',amp:'范数之比，低于 1 表示整体幅度偏弱。',E:'½〈|u|²〉，越大不代表越好。',Z:'½〈ω²〉，反映旋转强度。',balance:'B = (Eₙ−Eₙ₋₁)/ΔT + ν(Zₙ+Zₙ₋₁)。图示 |B预测−B参考|。投影参考与截断尺度交换能量，B参考不强制为零。'})[m]);
 let rows=['base',k].flatMap(q=>(identity(q)?['']:seeds).map(i=>{
 let v=study[q+i],runs=v.first.filter(x=>x<51).sort((a,b)=>a-b);
 return '<tr><td>'+(q==='base'?'基':'组')+(i||'单次')+'</td><td>'+pct(v.e[j])+'</td><td>'+pct(v.q[1][j])+'</td><td>'+v.censored+'/32</td></tr><tr><td colspan="4">P10–P90　'+pct(v.q[0][j])+' – '+pct(v.q[2][j])+'<br>全程峰值 '+v.maxPeak.toFixed(2)+'　'+(runs.length?'已越线中位步 '+((runs[(runs.length-1)>>1]+runs[runs.length>>1])/2):'均未越线')+'</td></tr>'
 }));
 $('scatter').innerHTML='<p>当前步相对 L²，基为单步 FNO，组为橙线实验。末列是全程未达到 10% 的轨迹数。峰值为全部轨迹和时间最大 |ω|。</p><table><tr><th>种子</th><th>均值</th><th>中位数</th><th>未达</th></tr>'+rows.join('')+'</table>';
 let a=group(k,s)[0].training;$('trainPlot').hidden=!a;
 say('arch',a?'训练迭代轴 · '+(identity(k)?'原版':('种子 '+(s||671)))+' · '+a.params+' 参数。青色 log₁₀ 区间平均训练损失，橙色 log₁₀ 验证十步相对误差。圆点为所选权重。':'数值求解器不训练。');
 if(a){let h=a.hist||a.history;
 plot('trainPlot',h.map(v=>v[0]),[1,a.hist?2:3].map(i=>h.map(v=>Math.log10(v[i]))),h.findIndex(v=>v[0]===a.best));
 say('logText','选中更新 '+a.best+' · 本次 '+h.at(-1)[4].toFixed(1)+' 秒。'+(a.hist?'实际抽取 5400 个窗口，去重 '+h.at(-1)[3]+' 个。'+(k==='roll'?'共 27000 个监督帧。':'共 5400 个监督帧。'):'历史模型，另计预算。'))}
 else say('logText','')
}
for(let k of ['ablation','metric','repeat','instant'])$(k).oninput=updateLab;
$('logPanel').ontoggle=updateLab;
$('research').onclick=()=>show('research');
