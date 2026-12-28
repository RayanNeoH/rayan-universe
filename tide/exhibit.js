'use strict'
const external=(name,url)=>'<a target="_blank" rel="noopener noreferrer" href="'+url+'">'+name+' ↗</a>'
const nightUrl='https://commons.wikimedia.org/wiki/File:Van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg'
const study='https://doi.org/10.1063/5.0213627'
const met=id=>'https://www.metmuseum.org/art/collection/search/'+id
const collection=[
 ['星夜','Vincent van Gogh · 1889','MoMA / Google Art Project · 公共领域复制图',nightUrl,'把目光从最亮的星移向天空的暗部。弯曲的笔触把光晕串成了一条流动的带。'],
 ['神奈川冲浪里','葛饰北斋 · 约 1830–32','The Met · JP10 · CC0',met(36491),'浪花是枝状的，远山却很安定。看一看尖锐的边缘怎样把亮度起伏带向更细的尺度。'],
 ['麦田与柏树','Vincent van Gogh · 1889','The Met · 1993.132 · CC0',met(436535),'沿着云的下缘看过去。画笔弯折的方向与麦田不同，画面里像是叠着两种风。'],
 ['鸢尾花','Vincent van Gogh · 1890','The Met · 58.187 · CC0',met(436528),'花瓣与叶片也会给出丰富的尺度。没有任何流体的地方，仍能看见相似的纹理。'], 
 ['波罗的海藻华','海洋 · 2015/08/11','NASA Earth Observatory / USGS · 假彩色 · 公共领域','https://commons.wikimedia.org/wiki/File:Nodularia_bloom.jpg','亮纹来自蓝藻聚集的海面信号。这幅假彩色图像能显出细丝，生长、浮力与光学过程也会参与塑形。不能把颜色直接换算成流速。'],
 ['岛屿尾流','大气 · 1999/09/15','Robert Cahalan · NASA / GSFC · 公共领域','https://commons.wikimedia.org/wiki/File:Vortex-street-1.jpg','胡安·费尔南德斯群岛下游的云勾勒出冯·卡门涡街。周期画布没有岛屿边界，无法在这里复现绕流脱涡。'],
 ['木星大红斑','行星 · 1979/02/25','NASA · Voyager 1 · PIA00014 · 公共领域','https://commons.wikimedia.org/wiki/File:Great_Red_Spot_From_Voyager_1.jpg','从大红斑的边缘望向旁边的云带。小涡与大涡共享画面，但单帧亮度不能告诉我们能量是从哪边传来的。']
]
function sources(){
 return [
 ['二维双级联理论','Kraichnan (1967) · Inertial Ranges in Two-Dimensional Turbulence','10.1063/1.1762301'],
 ['有限网格通量','Boffetta (2007) · Energy and enstrophy fluxes in the double cascade of two-dimensional turbulence','10.1017/S0022112007008014'],
 ['高分辨率数值证据','Boffetta & Musacchio (2010) · Evidence for the double cascade scenario in two-dimensional turbulence','10.1103/PhysRevE.82.016307'],
 ['地转湍流','Charney (1971) · Geostrophic Turbulence','10.1175/1520-0469(1971)028%3C1087:GT%3E2.0.CO;2'],
 ['表面准地转','Held, Pierrehumbert, Garner & Swanson (1995) · Surface quasi-geostrophic dynamics','10.1017/S0022112095000012'],
 ['边界浮力导览','NOAA GFDL · Surface Quasi-Geostrophic Turbulence','https://www.gfdl.noaa.gov/surface-quasi-geostrophic-turbulence/'],
 ['海洋分层','NOAA · What is a thermocline?','https://oceanservice.noaa.gov/facts/thermocline.html'],
 ['大气结构','NOAA · Layers of the Atmosphere','https://www.noaa.gov/jetstream/atmosphere/layers-of-atmosphere'],
 ['行星图像对比','NASA / JPL · Earth’s Ocean and Jupiter’s Atmosphere (Animation) · PIA25069','https://science.nasa.gov/photojournal/earths-ocean-and-jupiters-atmosphere-animation/'],
 ['绘画亮度分析','Ma, Cheng, Huang, Schmitt, Lin & Huang (2024) · Hidden turbulence in van Gogh’s The Starry Night',study],
 ['预印本','arXiv · 2310.03415','https://arxiv.org/abs/2310.03415'],
 ['观测图像使用','NASA · Images and Media Guidelines','https://www.nasa.gov/nasa-brand-center/images-and-media/'],
 ['图像许可','The Met · Open Access','https://www.metmuseum.org/hubs/open-access']
 ].map(([label,title,url])=>'<p>'+label+'　'+external(title,url.startsWith('10.')?'https://doi.org/'+url:url)+'</p>').join('')
}

// One analysis protocol for both sides: square centre crop, 128 samples, no physical calibration.
function normHist(v){
 const mass=v.reduce((a,b)=>a+b,0)
 if(mass>0)v.forEach((x,i)=>v[i]=x/mass)
 return v
}
function describe(source){
 const n=128,m=n*n,a=blank(n),g=a.getContext('2d'),u=Math.min(source.width,source.height)
 g.imageSmoothingQuality='high'
 g.drawImage(source,(source.width-u)/2,(source.height-u)/2,u,u,0,0,n,n)
 const data=g.getImageData(0,0,n,n).data,L=new Float64Array(m)
 const vec=k=>new Float64Array(k),spec=vec(65),scale=vec(7),orient=vec(12),turn=vec(8),colors=vec(24),texture=vec(9)
 let mean=0
 for(let i=0;i<m;i++){
  const [r,g,b]=[0,1,2].map(c=>data[4*i+c]/255)
  L[i]=.2126*r+.7152*g+.0722*b;mean+=L[i]/m
  ;[r,g,b].forEach((v,j)=>colors[8*j+Math.min(7,v*8|0)]++)
 }
 const raw=vec(m*2),win=Array.from({length:n},(_,i)=>.5-.5*Math.cos(2*Math.PI*i/(n-1)))
 const dx=vec(m),dy=vec(m),mag=vec(m)
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const k=j*n+i
  raw[k*2]=(L[k]-mean)*win[i]*win[j]
  if(!i||!j||i===n-1||j===n-1)continue
  dx[k]=.5*(L[k+1]-L[k-1]);dy[k]=.5*(L[k+n]-L[k-n])
  const v=mag[k]=Math.hypot(dx[k],dy[k])
  orient[Math.floor((Math.atan2(dy[k],dx[k])/Math.PI+1)*12)%12]+=v
  texture[Math.min(8,v*40|0)]++
 }
 for(let i=0;i<m-n;i++)for(const j of [i+1,i+n]){
  const w=mag[i]*mag[j]
  if(w>1e-10){
   const diff=Math.acos(Math.min(1,Math.abs(dx[i]*dx[j]+dy[i]*dy[j])/w))
   turn[Math.min(7,Math.floor(diff*16/Math.PI))]+=Math.sqrt(w)
  }
 }
 new Ocean.FFT(n).run(raw)
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const k=Math.ceil(Math.hypot(Math.min(x,n-x),Math.min(y,n-y))),j=2*(n*y+x)
  if(k>0&&k<=64)spec[k]+=raw[j]**2+raw[j+1]**2
 }
 normHist(spec)
 for(let i=1;i<=64;i++)scale[Math.floor(Math.log2(i))]+=spec[i]
 return {spec,features:[scale,orient,turn,texture,colors].map(normHist)}
}
const featureNames=['明暗块大小','边缘朝向','轮廓弯折','纹理强弱','颜色分布']
const weights=[.32,.22,.16,.16,.14]
function distance(a,b){
 const parts=a.features.map((h,j)=>.5*h.reduce((s,x,i)=>s+Math.abs(x-b.features[j][i]),0))
 return {parts,total:parts.reduce((s,x,i)=>s+x*weights[i],0)}
}
let catalog
async function museum(){
 if(!catalog)catalog=Promise.all(Plates.map(async(src,id)=>{
  const img=new Image();img.src=src;await img.decode()
  return {img,id,...describe(img)}
 }))
 return catalog
}
async function gallery(group=0){
 const el=$('#gallery');el.textContent='正在比对七幅图像…'
 const s=frame,field=view,p=palette
 const src=blank(896);tile(src.getContext('2d'),s,field,p,0,0,896)
 const mine=describe(src)
 let plates
 try{plates=await museum()}catch{el.textContent='未能解码图像，请确认离线版包含 plates.js';return}
 if(page!=='gallery'||s!==frame)return
 const ranked=plates.filter(o=>!group||(group===1?o.id<4:o.id>=4)).map(o=>({...o,...distance(mine,o)})).sort((a,b)=>a.total-b.total).slice(0,4)
 el.innerHTML=`<div class="kicker"><span>看图借色</span><button class="plain" id="return">← 回到画布</button></div>
 <p class="tourTip">左侧 · ${labBranch?'当前实验':entry==='atlas.html'&&!records.length?'默认双涡示例':'画室画面'}　右侧 · 参照图。点小图换参照，借色才会换配色。</p><div class="echo">
 <div>
 <div class="diptych"><div><div class="mat" id="mine"></div><div class="caption"><b>${labBranch?'当前实验':entry==='atlas.html'&&!records.length?'默认双涡示例':'画室画面'}</b><small>${Views[field]} · ${Palettes[p][0]} · t ${s.D.t.toFixed(3)}</small></div></div><div><button class="mat" id="found" aria-label="放大完整图像"></button><div class="caption" id="caption"></div></div></div>
 <div class="pickGroup"><button data-set="0">全库前四</button><button data-set="1">绘画 · 4</button><button data-set="2">观测 · 3</button><small>按图像差异从小到大排列</small></div>
 <div class="catalog">${ranked.map(({id,total},i)=>'<button data-pic="'+i+'"><img alt="" src="'+Plates[id]+'"><span>'+collection[id][0]+'</span></button>').join('')}</div>
 </div>
 <div id="review"></div></div>`
 $all('[data-set]').forEach((b,i)=>{b.setAttribute('aria-pressed',String(group===i));b.onclick=()=>{if(i!==group)gallery(i)}})
 $('#mine').append(src)
 $('#return').onclick=()=>navigate('studio')
 function pair(i){
  const {id,img,spec,parts,total}=ranked[i], [title,artist,credit,url,comment]=collection[id]
  $all('[data-pic]').forEach((btn,j)=>btn.setAttribute('aria-pressed',String(i===j)))
  $('#found').replaceChildren(img)
  $('#found').onclick=()=>{show(title,'<img style="display:block;width:100%" src="'+Plates[id]+'" alt="'+title+'"><p>'+artist+'　'+external(credit,url)+'</p>')}
  $('#caption').innerHTML='<b>参照 · '+title+' ⤢</b><small>'+artist+'</small>'
  const sorted=parts.map((v,j)=>[v,j]).sort((a,b)=>a[0]-b[0])
  $('#review').innerHTML=`<div class="kicker"><span>已选参照　／　${id<4?"绘画":"观测"}</span></div><h2>${title}</h2>
  <p>${comment}</p><p class="credit">图源及许可 · ${external(credit,url)}</p>
  <div class="rule"><b>喜欢它的颜色？</b></div><div id="pigment"><i></i><button class="plain" id="take">用这组颜色 →</button></div><p class="credit">点上方按钮，把这九种深浅不同的颜色用到你的画上。只换颜料，水流、笔触和时间都保留。</p>
  <div class="rule"><b>两幅图哪里像？</b></div>
  <p>按画面统计，${featureNames[sorted[0][1]]}和${featureNames[sorted[1][1]]}的距离较小，${featureNames[sorted[4][1]]}的差异最大。</p>
  <details id="compare"><summary>看五项差异 · 距离 ${total.toFixed(3)}</summary><p>距离从 0 到 1，越小越像。0 表示分布相同，1 表示完全不重叠。横条越短，差异越小。这个数不能当成相似百分比，也不能证明流动相同。</p><div class="dist">${parts.map((v,j)=>'<span>'+featureNames[j]+'</span><i style="--len:'+v*100+'%"></i><small>'+v.toFixed(3)+'</small>').join('')}</div>
  <details><summary>这五项分别看什么？</summary><p>明暗块大小看大色块和细碎亮点各占多少。边缘朝向看轮廓多往哪里延伸。轮廓弯折看相邻边缘转了多大角度。纹理强弱看邻近像素明暗跳变有多大。颜色分布看红、绿、蓝各通道的深浅比例。两幅画的构图即使不同，也可能得到很小的距离。</p></details><details><summary>距离怎样算出来？</summary><p>仅检索本地四幅绘画和三幅航天图像。「全库前四」取总距离最低四幅。比较中心正方形的亮度谱倍频程、梯度方向、邻点梯度转角、梯度强度与 RGB 直方图。用各归一化直方图差的绝对值之和的一半，按 32、22、16、16、14 的百分比加权。权重来自策展选择，不是概率。转角是轮廓弯曲的代理，不能推断速度。平坦图像的方向比较无意义。</p></details></details>
  <details><summary>比较明暗的粗细 · 亮度谱</summary><p>左边看大块明暗，右边看细纹。拖动 k，在同一粗细下读两条线。线越高，这种粗细在各自图中占比越大。这里比的是明暗，不是水流的能量。</p><div class="rule"><b>亮度谱</b><small><em>━ 你的图</em>　<span>━ 对照图</span></small></div>${chart('brightness',340)}
  <label class="probe flex">k<input type="range" min="1" max="64" value="4" id="lum" aria-label="图像波数"><output id="values"></output></label>
  <p class="credit">点击对照图可看全幅。两侧均取中央方形。k 按每幅周期数计，纵轴为各壳的相对亮度功率。</p>
  <details><summary>星夜里的旋涡，能证明湍流吗？</summary><p>不能。画作记录笔触，影像记录光学信号。这里没有用对照图反演速度。参见 ${external('Ma 等（2024）',study)} 对《星夜》亮度统计的研究。这里使用独立的简化全幅裁剪方法，不复现论文拟合。</p><p>统一缩至 128²，取 sRGB 编码值的 0.2126 R + 0.7152 G + 0.0722 B（亮度代理），去均值，乘可分 Hann 窗，FFT 后按 m−1 &lt; |k| ≤ m 求功率和。在 1…64 壳归一化，省略 DC 与角区。两图共用双对数坐标。色版、裁切与重采样都会影响结果。观测页的染料谱直接来自周期 C 场，不受色版影响。</p></details></details>`
  if(id===0)$('#review .credit').insertAdjacentHTML('beforeend',' · '+external('《星夜》亮度研究 ↗',study))
  if($('#coach').hidden&&innerWidth<=900&&document.activeElement?.matches('[data-pic]'))$('.diptych').scrollIntoView({block:'start'})
  const colors=pigment(img)
  $('#pigment i').style.background='linear-gradient(90deg,'+colors.map(v=>'#'+v).join(',')+')'
  $('#take').onclick=()=>{
   const swatch=[title,colors],j=6
   Palettes[j]=swatch;gradients[j]=tableFor(swatch)
   $('#borrowed')?.remove();paletteButton(swatch,j)
   palette=j;sync();navigate('studio',swatch);scrollTo(0,0)
   note('已装入「'+title+'」色版 · 原有数值场保持不变')
  }
  const probe=$('#lum')
  probe.oninput=()=>{
   const k=+probe.value
   $('#values').textContent=k+'　'+num(mine.spec[k])+' / '+num(spec[k])
   drawComparison($('#brightness').getContext('2d'),mine.spec,spec,k)
  }
  probe.oninput()
 }
 $all('[data-pic]').forEach((b,i)=>b.onclick=()=>pair(i));pair(0)
}
function drawComparison(g,a,b,k){
 g.clearRect(0,0,840,340)
 const zero=new Float64Array(65)
 plot(g,0,0,840,340,zero,true,green,false,64,k)
 g.save();g.scale(2,2);g.beginPath();g.rect(56,10,350,136);g.clip()
 for(const [v,c] of [[a,green],[b,red]]){
  g.strokeStyle=c;g.lineWidth=2;g.beginPath();let down=false
  for(let i=1;i<=64;i++){
   const x=57+347*Math.log(i)/Math.log(64),y=11-134*Math.log10(v[i])/8
   if(!Number.isFinite(y)){down=false;continue}
   if(down)g.lineTo(x,y);else g.moveTo(x,y)
   down=true
  }
  g.stroke()
 }
 g.restore()
}

// Luma order statistics on the full, aspect-preserving image, independent of the matching crop.
function pigment(image){
 const ratio=192/Math.max(image.width,image.height)
 const c=blank(Math.round(image.width*ratio),Math.round(image.height*ratio)),g=c.getContext('2d')
 g.imageSmoothingQuality='high';g.drawImage(image,0,0,c.width,c.height)
 const pixels=g.getImageData(0,0,c.width,c.height).data
 const bins=Array.from({length:256},()=>[0,0,0,0])
 for(let j=0;j<pixels.length;j+=4){
  const h=Math.round(pixels[j]*.2126+pixels[j+1]*.7152+pixels[j+2]*.0722)
  const b=bins[h];b[0]+=pixels[j];b[1]+=pixels[j+1];b[2]+=pixels[j+2];b[3]++
 }
 let rank=0,k=0
 const levels=[.015,.08,.21,.39,.61,.79,.92,.985,1]
 const colors=levels.map(()=>[0,0,0,0])
 for(const b of bins){
  for(let t=0;t<b[3];t++){
   if(rank>=c.width*c.height*levels[k])k++
   for(let i=0;i<3;i++)colors[k][i]+=b[i]/b[3]
   colors[k][3]++;rank++
  }
 }
 return colors.map(v=>v.slice(0,3).map(u=>Math.round(u/v[3]).toString(16).padStart(2,'0')).join(''))
}