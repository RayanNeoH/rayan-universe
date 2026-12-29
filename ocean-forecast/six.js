const activeLabel=()=>$('operator').selectedOptions[0].text;
function operatorChange(){
 const k=$('operator').value;selectedModel=k==='old'?MODEL:weights[k];
 if(cache.length){stop();reset(cache[0].a);frame()}
}
$('operator').onchange=operatorChange;
function physicalReport(){
 const z=cache[n],r=n?cache[n-1]:null;
 function budget(k){return r?(z[k].E-r[k].E)/dt+nu*(z[k].Z+r[k].Z):null}
 let A=z.A,B=z.B,m=A.Z<1e-24,ratio=m?null:Math.sqrt(B.Z/A.Z);
 let ids=['base',$('ablation').value],seed=$('repeat').value,i=+$('instant').value;
 return {schema:'twin-report-v2',errorAtRejectedStep:null,acceptedStatuses:{reference:'valid',coarse:'valid',ai:n?'finite, not validated truth':'initial'},acceptedStep:n,attemptRejected:halt,solver:z.run||null,validThrough:n,forecastSource:$('operator').value,trainingRecord:exp7[$('operator').value+'671']?.training||'historical v6',safety:{substeps:24,hMax:.04,hMin:.000625,stageCFL:.6,targetCFL:.52,nuK2h:.45,peakAI:100,domain:'training range is not a confidence interval',currentRMS:rms(cache[0].a)},trace:cache.slice(0,n+1).map(x=>x.run||null),model:activeLabel(),initial:label,strokes:historyPen.length,omega0:fieldPack(cache[0].a),t:n*dt,n,nu,dt,reference:'periodic 64^2 adaptive RK4 projected to K10; zero mean, unforced, dimensionless',rms:rms(z.d),relativeL2:m?null:z.e,correlation:z.corr,amplitudeRatio:ratio,energy:[A.E,B.E],enstrophy:[A.Z,B.Z],projectedBalance:[budget('A'),budget('B')],shells:[Array.from(A.spec.slice(1,15)),Array.from(B.spec.slice(1,15))],first10:m?null:cache.slice(0,n+1).findIndex(q=>q.e>=.1),independentStudy:{cases:32,n:i,comparison:ids,seed:seed||'mean where available',relative:ids.map(k=>chartData(k,seed,'e')[i]/100)},limits:'Idealized 2D. Not an ocean forecast. Ordered pairs = reference then model. Shell k=1..14; incomplete above 10. Null = undefined, first10=-1 censored through current n. Independent study does not use this field.'}
}
function quickRead(){
 let z=cache[n],data=physicalReport();
 $('extraRead').innerHTML='<div>绝对 RMS<b>'+fmt(data.rms)+'</b></div><div>幅值比 R<b>'+(data.amplitudeRatio==null?'—':fmt(data.amplitudeRatio))+'</b></div><div>谱差 Σ|δEₖ|<b>'+Array.from(z.A.spec).reduce((s,x,i)=>s+Math.abs(x-z.B.spec[i]),0).toExponential(2)+'</b></div>';
 say('selected','画布模型 · '+activeLabel()+'　 /　t = '+(n*dt).toFixed(2))
}
$('report').onclick=()=>{stop();download(new Blob([JSON.stringify(physicalReport())],{type:'application/json'}),'twin-report.json')};
function poster(){
 stop();frame();
 let c=document.createElement('canvas');c.width=2000;c.height=1590;let g=c.getContext('2d'),z=physicalReport();
 g.fillStyle='#041b21';g.fillRect(0,0,c.width,c.height);
 function line(t,x,y,size=38,col='#bce4de'){g.fillStyle=col;g.font=size+'px "Microsoft YaHei",sans-serif';g.fillText(t,x,y,1840)}
 line('PELAGIC    /    TWIN FLOWS                                          n = '+n+'     t = '+z.t.toFixed(2),80,92,42,'#77dacc');
 line('预见海洋    /    '+label+'   ·   '+activeLabel(),80,199,67,'#ffe8bd');
 line('01    方程海    64² → 32²',80,287);line('02    '+(diff?'差值    预测 − 参考':'神经海    FNO 32²'),1020,287);
 for(let [id,x] of [['a',80],['b',1020]]){g.drawImage($(id),x,328,900,900);let s=id==='b'&&diff?span/4:span,m=g.createLinearGradient(x,0,x+900,0);cmap.forEach((p,i)=>m.addColorStop(i/4,'rgb('+p.join(',')+')'));g.fillStyle=m;g.fillRect(x,1244,900,14);line('−'+s+'                                  0                                  +'+s,x,1309,32)}
 line('误差 L²    '+(z.relativeL2===null?'—':pct(z.relativeL2))+'       RMS    '+fmt(z.rms)+'       E  参考 / 预测    '+z.energy.map(fmt).join(' / '),80,1396,45,'#ffd298');
 line('ω 涡度   ·   x →   y ↑   ·   [0, 2π)²   ·   ν = 0.008   ·   ΔT = 0.16   ·   无量纲二维实验，非实海预报',80,1478,34);
 line('独立测试集（非本图）  /  '+$('ablation').selectedOptions[0].text+'  ·  n='+z.independentStudy.n+'  ·  基线 / 对照  '+z.independentStudy.relative.map(pct).join(' / '),80,1544,32);
 c.toBlob(b=>{if(b)download(b,'twin-ocean.png')})
}
$('poster').onclick=poster;
$('labShortcut').onclick=()=>{if(dirty){reset(draft);dirty=false}$('desk').hidden=true;$('lab').hidden=false;show('research');scrollTo(0,0)};

function parseTide(src){
 const rows=src.trim().split(/\r?\n/);
 const head=rows.shift().replace(/^﻿/,'');
 const wide=head==='i,j,x,y,u,v,omega,C,grad_C,model,grid,step,t';
 if((!wide&&head!=='i,j,x,y,omega,C,model,grid,step,t')||rows.length!==128*128)throw Error('需要潮生 128² 格点 CSV');
 const v=new Array(128*128),ok=/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i;
 let stamp;
 for(const row of rows){
 let p=row.split(',').map(x=>x.trim());
 if(wide){
 if(p.length!==13||![4,5,8].every(i=>ok.test(p[i])&&Number.isFinite(+p[i])))throw Error('附加格点列无效');
 p=[...p.slice(0,4),p[6],p[7],...p.slice(9)]}
 if(p.length!==10||p[6]!=='NS'||!p.every((x,i)=>i===6||i===7||ok.test(x)&&Number.isFinite(+x))||!/^128(?:[x×]128)?$/.test(p[7]))throw Error('仅接受单一 NS 格点快照，检查数值、模型和网格');
 let [i,j,x,y,w]=p.map(Number),n=j*128+i;
 if(![i,j].every(z=>Number.isInteger(z)&&z>=0&&z<128)||v[n]!==undefined||Math.abs(w)>1e4)throw Error('格点重复、越界或强度异常');
 let key=p[8]+'_'+p[9];if(stamp&&stamp!==key)throw Error('混合了多个时刻');stamp=key;v[n]=w
 }
 return {...fieldPack([]),n:128,values:v}
}
$('file').onchange=async e=>{
 let f=e.target.files[0];if(!f)return;
 try{
 if(f.size>4000000)throw Error('文件超过 4 MB');
 let csv=/\.csv$/i.test(f.name),txt=await f.text();
 unpack(csv?parseTide(txt):JSON.parse(txt));
 displaySource(csv?'潮生 · NS 格点':'外部 NS');if(csv){importInfo+=' 潮生格点 · 仅取 ω，忽略 C。源黏性与拖曳未知。新实验 t=0，ν=0.008。';drawDesk()}
 }catch(err){say('note','未导入。'+(err instanceof SyntaxError?'JSON 无效':err.message))}e.target.value=''
};

let previousUrl;
download=function(blob,name){
 const box=$(name==='omega.json'?'read':'out');
 let ui=box.querySelector('.saved');if(!ui){ui=document.createElement('div');ui.className='saved';box.append(ui)}
 if(ui.dataset.url)URL.revokeObjectURL(ui.dataset.url);
 ui.replaceChildren();let a=document.createElement('a');a.href=ui.dataset.url=URL.createObjectURL(blob);a.download=name;a.textContent='再次保存 '+name;
 ui.append(a);
 if(blob.type==='image/png'){let img=new Image();img.src=a.href;img.alt='导出预览，可长按保存';ui.append(img)}
 ui.append(document.createTextNode('  如未自动下载，请点文件名或长按保存。'));
 a.click()
};
function displaySource(t){
 const select=$('seedCase');let option=select.querySelector('[data-import]');
 if(!option){option=new Option(t);option.dataset.import='true';option.disabled=true;select.append(option)}
 option.textContent=t;option.selected=true
}
window.receiveTide=function(values){
 if(window===parent||!values||values.length!==16384)throw Error();
 unpack({...fieldPack([]),n:128,values:Array.from(values)});
 importInfo+=' 仅取当前涡度，固定 ν=0.008，无外力。';drawDesk();
 displaySource('潮生 · 原作快照');
 $('coach').childNodes[1].textContent='　已载入这片海，直接预测。';
 say('family','潮生 · t = 0　原作已定格 · 分布外探索');
 window.receiveTide=null
}

if(self!==top)document.getElementById('routes')?.remove();
