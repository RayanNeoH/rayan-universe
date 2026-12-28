'use strict'
const skyLinks={
 "venus":"https://science.nasa.gov/venus/facts/",
 "venus10":"https://science.nasa.gov/photojournal/venus-from-mariner-10/",
 "mars":"https://science.nasa.gov/mars/facts/",
 "dust":"https://science.nasa.gov/photojournal/mars-before-and-after-dust-storm/",
 "satB": "https://science.nasa.gov/photojournal/basking-in-light/",
 "satC": "https://commons.wikimedia.org/wiki/File:PIA20513_-_Basking_in_Light.jpg",
 "saturn": "https://science.nasa.gov/saturn/facts/",
 "neptune": "https://science.nasa.gov/neptune/facts/",
 "neppic2": "https://commons.wikimedia.org/wiki/File:Neptune_Full.jpg",
 "solpic": "https://commons.wikimedia.org/wiki/File:The_Sun_by_the_Atmospheric_Imaging_Assembly_of_NASA%27s_Solar_Dynamics_Observatory_-_20100819.jpg",
 "fire": "https://science.nasa.gov/sun/solar-storms-and-flares/",
 "sun": "https://science.nasa.gov/sun/facts/",
 "geomag": "https://www.swpc.noaa.gov/phenomena/geomagnetic-storms",
 "cme": "https://www.swpc.noaa.gov/phenomena/coronal-mass-ejections",
 "flare": "https://www.swpc.noaa.gov/phenomena/solar-flares-radio-blackouts",
 "wind": "https://www.swpc.noaa.gov/phenomena/solar-wind",
 "nasa": "https://www.nasa.gov/nasa-brand-center/images-and-media/",
 "jupiter": "https://science.nasa.gov/jupiter/facts/"
}
const stops=[
 ['太阳','SOL','磁场在发光',Observations[0],'NASA / SDO · AIA 304 Å · 2010.08.19','solpic','这是极紫外伪彩色影像。沿右上边缘找向外拱起的亮丝。它描绘高温等离子体的辐射，不能当成可见光下的黑子图或磁场测量。','光球下方的热物质上升，冷却后下沉，留下米粒状对流。强磁场抑制局部对流，较冷的黑子在可见光中显得暗。活动区储存的磁能可以突然释放。','fire'],
 ['木星','JUPITER','涡旋与条带',Plates[6],'NASA / Voyager 1 · PIA00014 · 1979.02.25',null,'先找椭圆形的大红斑，再沿上下云带找更小的卷曲。大红斑是一场长寿命的反气旋风暴，周围的条带由不同方向的高速气流划分。','快速自转、变化的行星涡度和剪切有助于组织涡与喷流。试着看一条直带如何弯折。单层平面没有木星的深对流与球面，不能预测大红斑寿命。','jupiter','QG','jet'],
 ['土星','SATURN','风怎样拐出六个角',Observations[1],'NASA / JPL-Caltech / Space Science Institute · Cassini · 2016.09.09','satB','看左上方的极区。绕着中央小暗点的深灰区域，边界有六个角。那是北极外围的波状急流，中心另有极涡。这张近红外照片里，暗处的云顶较低。','沿弯曲的急流找有规律的起伏。局地 β 平面能用来研究有剪切的带状流，却不能围成真实的极区，也不能据此推导六个角。','saturn','QG','jet'],
 ['海王星','NEPTUNE','暗斑会消失',Observations[2],'NASA / Voyager 2 · 1989.08','neppic2','找蓝色圆盘上靠近亮云的大块暗斑。旅行者 2 号记录的这场风暴后来消失了。其他时期的暗斑可能出现在不同纬度。','换看一群旋涡彼此拉伸，观察有些结构保留得更久。二维水流缺少大气的垂直结构、甲烷云和辐射过程，不能把染料深浅解释为风速。','neptune','NS','gyre']
,['金星','VENUS','云比地面跑得快',Observations[3],'NASA / JPL-Caltech · Mariner 10 · 1974.02 · PIA23791','venus10','沿浅色云层找斜纹。两边来自同一组观测，右边增强了对比度，云纹才更清楚。单张图量不出风速。','金星固体自转一周约需 243 个地球日，高空云层绕行却只需约 4.5 天。这就是大气超旋转。试着看剪切怎样拉长染料。画布没有全球尺度的角动量输送，无法解释这种高速环流的成因。','venus','NS','jet'],
 ['火星','MARS','尘埃让地表隐去',Observations[4],'NASA / JPL-Caltech / MSSS · MRO / MARCI · 2018 · PIA22487','dust','看左图暗色的地表标志。到右图，大范围悬浮尘埃遮住了它们。这里比较的是不同时期，地形并没有消失。','风把细尘卷起，又将它带向远方。尘埃吸收阳光会改变大气加热，反过来影响风。画布上的染料只随流动搬运、扩散，不会加热空气，也没有起沙与沉降。','mars','NS','gyre']
]
const paths=[
 ['耀斑','光先抵达','磁能快速释放，辐射增强。光到地球约需 8 分钟。强 X 射线能改变向阳面电离层，干扰短波无线电。耀斑不一定伴随物质抛射。','flare'],
 ['日冕物质抛射','物质带着磁场出发','大团等离子体和磁场离开日冕。方向合适才可能撞上地球，最快约 15–18 小时，慢的需要几天。并非每次抛射都会引发强地磁暴。','cme'],
 ['地磁暴','地球磁层的回应','太阳风持续吹过地球。高速太阳风流或来自抛射的扰动，尤其在行星际磁场持续向南时，能向地球磁层输入能量，引发地磁暴，极光也可能增强。这是地球附近的响应。','geomag']
]
function orbitMap(){
 const c=$('#orbit'),g=c.getContext('2d'),r=Ocean.rng(1979),pi=Math.PI*2
 g.scale(2,2)
 const wash=g.createLinearGradient(0,0,500,540)
 wash.addColorStop(0,'#102124');wash.addColorStop(1,'#163e4a');g.fillStyle=wash;g.fillRect(0,0,600,540)
 function oval(x,y,a,b,style,line=0,angle=0){
  g.beginPath();g.ellipse(x,y,a,b,angle,0,pi)
  if(line){g.lineWidth=line;g.strokeStyle=style;g.stroke()}else{g.fillStyle=style;g.fill()}
 }
 for(let j=0;j<4000;j++)oval(600*r(),540*r(),.28+r()**6,.6,'#ecf4df6a')
 for(let j=0;j<200;j++)oval(70,401,55+j*.43,55+j*.43,'#fd814004')
 for(const d of [92,144,207,350,380,550])oval(70,401,d,d,'#a4dcd460',.85)
 for(let j=0;j<480;j++)oval(70,401,55+r()**3*55,34+r()*20,'#ffd67720',1,r()*pi)
 for(const [i,[x,y,a,col]] of [[70,401,56,'#f3ab47'],[238,94,50,'#e8ae7b'],[434,293,40,'#ead39c'],[497,54,28,'#75b6e4'],[204,350,32,'#f0cd8f'],[73,194,30,'#d48660']].entries()){
  g.save();g.translate(x,y);g.rotate(i===2?-.33:.18)
  oval(0,0,a,a,col);g.clip()
  if(i===0){
   for(let j=0;j<9000;j++)oval(r()*114-57,r()*114-57,1,1.6,j%2?'#fff6ca7d':'#ec492355')
  }else if(i>=4){
   for(let j=0;j<650;j++){
    const u=r()*2*a-a,v=r()*2*a-a
    oval(u,v,i===4?13:7,1.8,i===4?'#fff8dc40':Math.cos(.17*u+Math.sin(v*.27))>.5?'#612c242b':'#faac7317',0,i===4?-.5:.2)
   }
   if(i===5)oval(0,-28,14,4,'#ffebccbf')
   const tint=g.createLinearGradient(-a,0,a,0)
   tint.addColorStop(0,'#fff1c522');tint.addColorStop(1,'#201921c7');oval(0,0,a,a,tint)
  }else{
   for(let j=-a;j<a;j++){
    g.beginPath()
    for(let u=-a;u<=a;u++)g.lineTo(u,j+.001*u*u+(i===1?Math.sin(u*.17+j*.2)*1.7:.5))
    g.strokeStyle=(i===3?'#143bc6':i===2?'#6c4833':'#7d371e')+Math.floor(30+Math.sin(.5*j)*26+80*r()).toString(16).padStart(2,'0');g.lineWidth=1+r()*2;g.stroke()
   }
   if(i===1)for(let h=17;h>0;h--)oval(-13,16,h,h*.59,h>13?'#fee3b9':h%3?'#ae4526':'#cf7141')
   const q=g.createRadialGradient(-a*.6,a*.4,a*.1,0,0,a)
   q.addColorStop(0,'#ffffff22');q.addColorStop(1,'#071728a6');oval(0,0,a,a,q)
  }
  g.restore()
  if(i===2)for(let j=51;j<80;j++)if(j!==68)oval(x,y,j,j*.22,'#efd79995',.9,-.33)
 }
}
function space(){
 $('#space').innerHTML=`<div class="kicker"><span>太空 · 追风航线</span><button class="plain" id="land">← 回到画布</button></div>
 <p class="tourTip">点天体或名字换一站。金星看云跑得多快，火星看尘埃怎样遮住地表。</p>
 <div class="cosmos"><div><div class="sky"><canvas id="orbit" width="1200" height="1080" aria-label="太阳、金星、火星、木星、土星与海王星示意"></canvas>
 ${stops.map(([name],i)=>'<button data-body="'+i+'" style="left:'+ [12,40,72,83,34,12][i]+'%;top:'+ [91,34,74,26,82,52][i]+'%">'+name+'</button>').join('')}
 <span>航线示意 · 距离与大小不按比例</span></div></div><div id="planet"></div></div>`
 orbitMap()
 $('#land').onclick=()=>navigate('studio')
 $all('[data-body]').forEach(b=>b.onclick=()=>station(+b.dataset.body,true))
 station(1)
}
function station(i,jump=false){
 const [name,en,title,src,credit,url,look,mechanism,link,model,preset]=stops[i]
 $all('[data-body]').forEach(b=>b.setAttribute('aria-pressed',String(i===+b.dataset.body)))
 const source=url?skyLinks[url]:collection[6][3]
 $('#planet').innerHTML=`<div class="kicker"><span>${name}　/　${en}</span><button class="plain" id="mapBack">回到星图 ↑</button></div>
 <h2 tabindex="-1">${title}</h2><button id="plateZoom" class="${i>=4?'widePair':''}" aria-label="放大${name}影像"><img src="${src}" alt="${name}探测影像">${i>=4?'<span>'+(i===4?'左 · 常规处理　　 右 · 增强对比':'左 · 2018 年 5 月　　 右 · 7 月')+'</span>':''}</button><p>${look}</p>
 <div class="rule"><b>${i?'画布上能试什么？':'磁暴发生在哪里？'}</b></div><p>${mechanism}</p>
 ${i?'<button class="ink" id="demo">只看 '+Models[model]+' · '+labels[preset]+' 示例</button>':'<div id="weather">'+paths.map(([topic],j)=>'<button data-weather="'+j+'">'+topic+'</button>').join('')+'</div><div id="weatherText" aria-live="polite"></div><p>太阳等离子体与磁场互相作用，需考虑磁流体力学等过程。本站仅作概念导览，画布不求解磁场。</p>'}
 <p class="credit">影像 · ${external(credit,source)}<br>资料 · ${external('NASA '+name,skyLinks[link])} · ${external('影像使用说明',skyLinks.nasa)} ${i===2?external('图像权利',skyLinks.satC):''}</p>`
 $('#plateZoom').onclick=()=>show(name,'<img style="width:100%" src="'+src+'" alt="'+name+'"><p>'+external(credit,source)+'</p>')
 $('#mapBack').onclick=()=>{$('[data-body][aria-pressed=true]').focus({preventScroll:true});$('.sky').scrollIntoView({block:'center'})}
 if(i)$('#demo').onclick=()=>example(model,preset)
 else{
  const change=j=>{
   const [,h,t,u]=paths[j]
   $all('[data-weather]').forEach((b,n)=>b.setAttribute('aria-pressed',String(n===j)))
   $('#weatherText').innerHTML='<h3>'+h+'</h3><p>'+t+' '+external('NOAA ↗',skyLinks[u])+'</p>'
  }
  $all('[data-weather]').forEach((b,j)=>b.onclick=()=>change(j));change(0)
 }
 if(jump){$('#planet h2').focus({preventScroll:true});$('#planet').scrollIntoView({block:'start'})}
}