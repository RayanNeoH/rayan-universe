'use strict'
const $=s=>document.querySelector(s),pad=$('#pad'),ctx=pad.getContext('2d',{willReadFrequently:true}),D=336
let original=null;let erasing=false,drag=null,raw=null,base=null,result=null,scored=false,hits=0,rounds=0,which=2,tour=0
const steps=[['.page','写一位数字，或点示例'],['#digits','点你写的数字，核对答案'],['#change','打开「变一变」拖动滑杆']]
function guide(i){
 tour=i;document.querySelectorAll('.focus').forEach(e=>e.classList.remove('focus'))
 $('#skip').hidden=i>=3;$('#step').textContent=i<3?(i+1)+'/3':'✓'
 $('#hint').textContent=i<3?steps[i][1]:'自由实验 · 换个数字，再试试'
 if(i<3)$(steps[i][0]).classList.add('focus')
}
function tool(e){erasing=e;$('#pen').setAttribute('aria-pressed',!e);$('#rub').setAttribute('aria-pressed',e)}
$('#pen').onclick=()=>tool(false);$('#rub').onclick=()=>tool(true)
function normalize(){
 const a=ctx.getImageData(0,0,D,D).data
 let x0=D,x1=0,y0=D,y1=0,m=0,u=0,v=0
 for(let y=0,i=3;y<D;y++)for(let x=0;x<D;x++,i+=4){
  const w=a[i];if(!w)continue
  m+=w;u+=w*x;v+=w*y;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)
 }
 if(m<255*30)return null
 const k=20/Math.max(x1-x0+1,y1-y0+1),b=new Float64Array(784)
 const clamp=(n,l,h)=>Math.max(l,Math.min(h,n))
 let ox=clamp(13.5-u*k/m,-x0*k,27-x1*k),oy=clamp(13.5-v*k/m,-y0*k,27-y1*k)
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
  const X=ox+k*x,Y=oy+k*y,j=Math.floor(X),h=Math.floor(Y),w=a[4*(y*D+x)+3]/255*k*k
  for(let r=h;r<=h+1;r++)for(let c=j;c<=j+1;c++)if(c>=0&&r>=0&&c<28&&r<28)b[r*28+c]+=w*(1-Math.abs(c-X))*(1-Math.abs(r-Y))
 }
 return b.map(z=>Math.min(z,1))
}
function disturb(a){
 let rad=+$('#rot').value*Math.PI/180,n=+$('#noise').value/100,seed=353
 return a.map((_,i)=>{
  let x=i%28-13.5,y=Math.floor(i/28)-13.5,X=13.5+x*Math.cos(rad)+y*Math.sin(rad),Y=13.5+y*Math.cos(rad)-x*Math.sin(rad),w=0
  for(let j=Math.floor(Y);j<=Math.floor(Y)+1;j++)for(let k=Math.floor(X);k<=Math.floor(X)+1;k++)if(j>=0&&k>=0&&j<28&&k<28)w+=(1-Math.abs(j-Y))*(1-Math.abs(k-X))*a[j*28+k]
  seed=seed*16807%2147483647
  return Math.max(0,Math.min(1,w+n*(2*seed/2147483647-1)))
 })
}
function raster(canvas,b,cap=1,ink=false){
 const p=canvas.getContext('2d'),s=canvas.width,data=p.createImageData(s,s)
 for(let i=0;i<b.length;i++){
  const q=b[i]/cap
  data.data.set(ink?[27,59,179,255*q]:[13+218*q,33+209*q,80+166*q,255],4*i)
 }
 p.putImageData(data,0,0)
}
const best=a=>a.indexOf(Math.max(...a)),pct=x=>x>.9995?'>99.9%':x>0&&x<.0005?'<0.1%':(100*x).toFixed(1)+'%'
function update(){
 $('#rotv').textContent=$('#rot').value+'°';$('#nv').textContent=$('#noise').value+'%'
 const x=base&&disturb(base);result=x&&infer(x)
 raster($('#input'),x||new Float64Array(784))
 $('#blank').hidden=!!base
 $('#caption').textContent=raw?'MNIST 训练示例 · 标签 '+original:'单指书写 · 笔迹只在本页'
 $('#compare summary').textContent=x?'比较两种猜法　 CNN '+best(result.cnn)+'  /  MLP '+best(result.mlp):'同一张图 · 两个模型'
 $('#top').textContent=x?best(result.cnn):'?'
 $('#confidence').textContent=x?'模型分数 '+pct(Math.max(...result.cnn)):'等待落笔'
 for(const btn of $('#digits').children)btn.disabled=!x||scored
 $('#points').textContent='本轮 '+hits+' / '+rounds
 $('#bars').innerHTML=x?'<div><b>CNN　'+best(result.cnn)+'</b><b>MLP　'+best(result.mlp)+'</b></div>'+Array.from({length:10},(_,i)=>'<div><strong>'+i+'</strong>'+['cnn','mlp'].map(k=>'<span><meter min="0" max="1" value="'+result[k][i]+'"></meter>'+pct(result[k][i])+'</span>').join('')+'</div>').join(''):'请先写数字'
 const cap=x?Math.max(...result.layer)||1:1
 document.querySelectorAll('#features canvas').forEach((c,i)=>raster(c,x?result.layer.filter((_,j)=>j%8===i):new Float64Array(144),cap))
}
for(let i=0;i<8;i++)$('#features').insertAdjacentHTML('beforeend','<figure><canvas width="12" height="12"></canvas>CH 0'+(i+1)+'</figure>')
for(let i=0;i<10;i++){
 const b=document.createElement('button');b.textContent=i;$('#digits').append(b)
 b.onclick=()=>{
  if(!result||scored)return
  scored=true;rounds++;const y=best(result.cnn);hits+=+(y===i)
  $('#feedback').textContent='你选 '+i+' · 当时 CNN 猜 '+y+(y===i?'，猜对了。':'，看走眼了。')+' 清空后再答。'
  if(tour<2){guide(2);$('#change').open=true;$('#change').scrollIntoView({block:'nearest'})}update()
 }
}
function clear(){
 ctx.clearRect(0,0,D,D);tool(false);scored=false;raw=base=null;$('#noise').value=$('#rot').value=0
 $('#feedback').textContent='选真实标签，看看 CNN 能否认出来。'
 if(tour<3)guide(0);update()
}
function example(i){
 clear();original=i;raw=base=sample(i)
 const c=document.createElement('canvas');c.width=c.height=28;raster(c,raw,1,true)
 ctx.globalCompositeOperation='source-over';ctx.drawImage(c,0,0,D,D)
 if(tour===0)guide(1);update()
}
$('#example').onclick=()=>example(which=(which+1)%10)
$('#clear').onclick=clear;$('#reset').onclick=()=>{hits=rounds=0;clear()}
pad.onkeydown=e=>{if(/^\d$/.test(e.key))example(+e.key)}
function paint(e){
 if(!drag||e.pointerId!==drag.id)return
 let r=pad.getBoundingClientRect(),x=D*(e.clientX-r.x)/r.width,y=D*(e.clientY-r.y)/r.height
 ctx.beginPath();ctx.globalCompositeOperation=erasing?'destination-out':'source-over';ctx.strokeStyle='#1b3bb3';ctx.lineWidth=erasing?50:28;ctx.lineCap='round'
 ctx.moveTo(drag.x??x-.01,drag.y??y);ctx.lineTo(x,y);ctx.stroke()
 drag.x=x;drag.y=y
}
pad.onpointerdown=e=>{if(!e.isPrimary||e.button)return;drag={id:e.pointerId};pad.setPointerCapture(e.pointerId);paint(e);$('#blank').hidden=true}
pad.onpointermove=paint
pad.onlostpointercapture=pad.onpointerup=pad.onpointercancel=e=>{
 if(!drag||e.pointerId!==drag.id)return
 drag=null;raw=null;base=normalize()
 if(tour===0&&base)guide(1)
 if(!base){scored=false;if(tour<3)guide(0)}
 update()
}
for(let k of ['rot','noise'])$('#'+k).oninput=()=>{update();if(tour===2)guide(3)}
$('#restore').onclick=()=>{$('#rot').value=$('#noise').value=0;update()}
$('#scores').textContent='CNN '+(100*NET.cnn.acc).toFixed(2)+'%　MLP '+(100*NET.mlp.acc).toFixed(2)+'%'
function matrix(){
 const a=NET[$('#net').value].matrix
 $('#matrix').innerHTML='<table><tr><th>↓</th>'+a.map((_,i)=>'<th>'+i+'</th>').join('')+'</tr>'+a.map((r,i)=>'<tr><th>'+i+'</th>'+r.map((v,j)=>'<td class="'+(i===j?'ok':v?'bad':'')+'">'+v+'</td>').join('')+'</tr>').join('')+'</table>'
}
$('#net').onchange=matrix;matrix()
$('#skip').onclick=()=>guide(3)
$('#help').onclick=()=>$('dialog').showModal()
$('#close').onclick=()=>$('dialog').close()
$('#again').onclick=()=>{$('dialog').close();guide(base?(scored?2:1):0)}
clear()

// A browser can suppress the compatibility click immediately after a pen stroke.
for(const button of document.querySelectorAll('button, #returnHome')){
 let touch=null,timer
 button.addEventListener('pointerdown',e=>{
  if(e.pointerType==='touch'&&e.isPrimary)touch=[e.clientX,e.clientY]
 })
 button.addEventListener('click',()=>clearTimeout(timer),true)
 button.addEventListener('pointercancel',()=>touch=null)
 button.addEventListener('pointerup',e=>{
  if(touch&&e.pointerType==='touch'&&Math.hypot(e.clientX-touch[0],e.clientY-touch[1])<8){
   const box=button.getBoundingClientRect()
   if(e.clientX>=box.left&&e.clientX<=box.right&&e.clientY>=box.top&&e.clientY<=box.bottom){
    timer=setTimeout(()=>button.click(),120)
   }
  }
  touch=null
 })
}
