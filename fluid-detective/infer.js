'use strict';
const $=id=>document.getElementById(id),put=(id,s)=>$(id).textContent=s
const nx=73,ny=41,N=nx*ny,L=[3,36,36,36,36,3]
let flow=false,k=0,t=0,mode='speed',probe=20*nx+36,timer=0,guide=0,last='',pair
// Propagate value and x,y derivatives together through the trained dense layers.
function infer(w,time){
 let z=new Float64Array(108),h=new Float64Array(108),out=new Float64Array(N*3),mean=0
 for(let i=0;i<N;i++){
  z.fill(0);z[0]=(i%nx*7/72-3.5)/2;z[1]=2-Math.floor(i/nx)/10;z[2]=time-1;z[36]=.5;z[73]=1
  let off=0
  for(let l=0;l<5;l++){
   const a=L[l],b=L[l+1]
   for(let j=0;j<b;j++){
    let y=w[off+a*b+j],x=0,d=0
    for(let m=0;m<a;m++){
     let r=w[off+m*b+j];y+=z[m]*r;x+=z[36+m]*r;d+=z[72+m]*r
    }
    if(l<4){y=Math.tanh(y);x*=1-y*y;d*=1-y*y}
    h[j]=y;h[36+j]=x;h[72+j]=d
   }
   off+=(a+1)*b;let tmp=z;z=h;h=tmp
  }
  out[i*3]=z[0];out[i*3+1]=z[1];out[i*3+2]=z[37]-z[72]
  if(w===snapshots[flow?12:k].pinn.weights){out.p??=new Float64Array(N);out.p[i]=z[2];mean+=z[2]/N}
 }
 if(out.p)for(let i=0;i<N;i++)out.p[i]-=mean
 return out
}
const tile=document.createElement('canvas');tile.width=nx;tile.height=ny
const c=tile.getContext('2d'),image=c.createImageData(nx,ny)
function value(i,a){
 if(mode==='pressure')return a.p[i]
 if(mode==='curl')return a[i*3+2]
 if(mode==='gap')return Math.hypot(a[i*3]-pair[0][i*3],a[i*3+1]-pair[0][i*3+1])
 return Math.hypot(a[i*3],a[i*3+1])
}
function paint(id,a,low,high){
 const b=$(id),g=b.getContext('2d')
 for(let i=0;i<N;i++){
  let u=Math.max(-1,Math.min(1,2*(value(i,a)-low)/(high-low)-1)),p=Math.abs(u)
  image.data.set([245-p*(u>0?65:226),239-p*(u>0?180:163),224-p*(u>0?198:120),255],i*4)
 }
 c.putImageData(image,0,0);g.drawImage(tile,0,0,b.width,b.height)
 g.beginPath();g.arc((probe%nx+.5)*8,(Math.floor(probe/nx)+.5)*8,9,0,7)
 g.strokeStyle='#122e38';g.lineWidth=6;g.stroke();g.strokeStyle='white';g.lineWidth=3;g.stroke()
}
function draw(){
 let n=flow?12:k,j=flow?t:8,S=snapshots[n],key=n+':'+j
 if(key!==last){pair=[infer(S.data.weights,j/10),infer(S.pinn.weights,j/10)];last=key}
 const dual=mode==='speed'||mode==='curl'
 let [label,lo,hi]=({speed:['流速 |V|',0,1.6],curl:['涡度 vₓ−uᵧ',-4,4],pressure:['PINN · p−空间均值',-.55,.55],gap:['速度差 ‖Vᴘɪɴɴ−V数据‖，非真值误差',0,.2]})[mode]
 $('maps').classList.toggle('single',!dual);$('rightBox').hidden=!dual
 put('leftTitle',dual?'纯数据 · MLP':label)
 paint('left',dual?pair[0]:pair[1],lo,hi);if(dual)paint('right',pair[1],lo,hi)
 put('scale',lo+' 蓝　→　'+hi+' 橙　·　'+label+'，超限色饱和')
 put('reading','探针 ('+(1+probe%nx*7/72).toFixed(2)+', '+(2-Math.floor(probe/nx)/10).toFixed(2)+')　'+(dual?'纯数据 '+value(probe,pair[0]).toFixed(4)+'　':'')+(mode==='gap'?'差值 ':'PINN ')+value(probe,pair[1]).toFixed(4))
 put('readout',flow?'物理 t = '+(j/10).toFixed(1)+'　·　固定 n = 3000':'训练 n = '+S.n+'　·　固定 t = 0.8')
 put('explain',flow?'冻结最终权重，查询 t = 0 至 2，每帧间隔 0.1。':'回放已完成的训练 · 第 '+(n+1)+'/13 档。只改变权重，观察同一时刻。')
 $('scrub').max=flow?20:12;$('scrub').value=flow?t:k
 put('play',timer?'Ⅱ 暂停':(flow?'▶ 播放流动':'▶ 回放训练'))
 for(let id of ['speed','curl','pressure','gap','trainTab','flowTab'])$(id).setAttribute('aria-pressed',id===mode||id===(flow?'flowTab':'trainTab'))
 $('history').hidden=flow
 if(!flow){
  put('nu','ν = '+S.pinn.nu.toFixed(7)+'　·　相对偏差 '+(100*Math.abs(S.pinn.nu/.01-1)).toFixed(2)+'%')
  put('loss','速度损失　纯数据 '+S.data.loss.toExponential(2)+'　PINN '+S.pinn.loss.toExponential(2)+'　物理损失 '+S.pinn.residual.toExponential(2))
  const g=$('trend').getContext('2d'),Y=v=>120-v*110/Math.max(.03,...snapshots.map(s=>s.pinn.nu)),X=i=>12+i*64
  g.clearRect(0,0,800,132);g.setLineDash([8,7]);g.strokeStyle='#158086';g.lineWidth=3;g.beginPath();g.moveTo(0,Y(.01));g.lineTo(800,Y(.01));g.stroke();g.setLineDash([])
  snapshots.forEach((s,i)=>{if(!i)return;g.beginPath();g.moveTo(X(i-1),Y(snapshots[i-1].pinn.nu));g.lineTo(X(i),Y(s.pinn.nu));g.strokeStyle=i<=k?'#ba4122':'#ccd2cc';g.lineWidth=5;g.stroke()})
  g.fillStyle='#ba4122';g.beginPath();g.arc(X(k),Y(S.pinn.nu),9,0,7);g.fill()
 }
}
function stop(){clearTimeout(timer);timer=0}
function tick(){
 if(flow)t++;else k++
 timer=(flow?t<20:k<12)?setTimeout(tick,flow?260:590):0;draw()
}
function point(){
 document.querySelector('.target')?.classList.remove('target')
 $('coach').hidden=guide>3;if(guide>3)return
 const [id,msg]=[['play','点回放训练，看同一时刻如何逐渐清晰。'],['curl','切到涡度，找一对反向旋涡。'],['left','点流场，读取两套网络的预测。'],['flowTab','切换物理时间，播放学成后的流动。']][guide]
 put('progress',(guide+1)+'/4');put('hint',msg);$(id).classList.add('target')
}
function advance(n){if(guide===n){guide++;point()}}
function setFlow(f){
 stop();flow=f;if(f)guide=4;point();draw()
}
$('trainTab').onclick=()=>setFlow(false);$('flowTab').onclick=()=>setFlow(true)
$('enter').onclick=()=>{$('bench').scrollIntoView()}
$('help').onclick=()=>{guide=k=t=0;mode='speed';setFlow(false);$('bench').scrollIntoView()}
$('skip').onclick=()=>{guide=4;point()}
$('play').onclick=()=>{
 if(timer)stop()
 else{if(flow&&t===20)t=0;if(!flow&&k===12)k=0;timer=setTimeout(tick,flow?260:590);advance(0)}
 draw()
}
function seek(v){
 stop();if(flow)t=Math.min(20,Math.max(0,v));else k=Math.min(12,Math.max(0,v));advance(0);draw()
}
$('scrub').oninput=e=>seek(+e.target.value)
$('next').onclick=()=>seek((flow?t:k)+1);$('prev').onclick=()=>seek((flow?t:k)-1)
for(let id of ['speed','curl','gap','pressure'])$(id).onclick=()=>{mode=id;if(id==='curl')advance(1);draw()}
for(let id of ['left','right']){
 const el=$(id)
 el.onpointerdown=e=>{let r=el.getBoundingClientRect();probe=Math.min(72,Math.floor(nx*(e.clientX-r.left)/r.width))+nx*Math.min(40,Math.floor(ny*(e.clientY-r.top)/r.height));advance(2);draw()}
 el.onkeydown=e=>{let dx={ArrowDown:nx,ArrowUp:-nx,ArrowRight:1,ArrowLeft:-1}[e.key];if(dx){e.preventDefault();probe=Math.max(0,Math.min(N-1,probe+dx));advance(2);draw()}}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();draw()}})
point();draw()
