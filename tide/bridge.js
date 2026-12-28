'use strict'
let painting=null,labBranch=entry==='lab.html',switching=false
const classics={
 taylor:['NS','Taylor–Green 型方格涡','ψ₀ = sin x sin y，ω₀ = −2 sin x sin y，C₀ = cos(2x) cos y','无笔触时 ω = ω₀ exp[−(2ν+α)t]。涡形不变，观察动能下降。色标会自动伸缩。'],
 jet:['NS','起伏剪切带','ω₀ = 3 cos(3y + 0.25 sin 2x) + 0.33 sin(5x + 4y) + 0.24 cos(4x − 6y)','染料 C₀ = tanh[3 sin(3y + 0.33 cos 4x)] + 0.22 cos 17y。带中加入扰动，观察染料的拉伸和弯曲，不预设必然失稳。'],
 rossby:['QG','单模罗斯贝波','q₀ = cos(3x + 2y)，C₀ = 0.6 sin 4y','线性角频率 σ = −3β/(13 + Ld⁻²)。观察位涡条纹向西移动，振幅按 exp[−(13ν+α)t] 衰减。'],
 fronts:['SQG','表面浮力双锋','θ₀ = 0.72 tanh[4 sin(y + 0.18 cos 3x)]，C₀ = cos 3y','观察弯曲锋线怎样搬运表面浮力。没有垂直环流或真实海岸。'],
 wave:['B','分层内波','ω₀ = cos(3x + 2z)，b₀ = −N ω₀/√13，C₀ = 0.6 sin 4z','无耗散极限下 |σ| = 3N/√13。看浮力相位传播，此处没有地形或自转。']
}
function rememberArt(){
 return new Promise((resolve,reject)=>{
  const current=worker
  const stop=()=>{clearTimeout(timer);current.removeEventListener('message',handle)}
  const timer=setTimeout(()=>{stop();reject(Error('timeout'))},5000)
  function handle(e){
   if(!e.data.park)return
   stop()
   painting={state:e.data.park,frame,records:records.slice(),palette,view,sign,history:recent.slice(),windowed,borrowed:Palettes[6]}
   resolve()
  }
  current.addEventListener('message',handle);current.postMessage({park:true})
 })
}
function restoreArt(tone){
 const a=painting
 if(!a)return
 painting=null;play(false);resumeTour=false
 palette=tone?6:a.palette;view=a.view;sign=a.sign
 const swatch=tone||a.borrowed
 if(swatch){
  Palettes[6]=swatch;gradients[6]=tableFor(swatch);$('#borrowed')?.remove();paletteButton(swatch,6)
 }
 start(a.frame.cfg,null,a.state)
 records=a.records;painted=!!records.length
 recent.push(...a.history);previousStep=a.frame.D.steps;windowed=a.windowed
 frame=a.frame;sync()
}
async function navigate(p,borrow=null){
 if(switching)return
 if(movie&&p==='science'){note('请先结束录像。');return}
 if(replay&&p!==page){note('请先等待回放完成。');return}
 if(p==='science'&&!labBranch){
  switching=true
  try{
   if(!await settle())return
   await rememberArt();labBranch=true;resumeTour=false
  }catch{note('无法保留原作，请重试。');return}
  finally{switching=false}
 }
 if(p==='studio'&&labBranch){
  if(painting)restoreArt(borrow)
  labBranch=false
 }
 switchRoom(p)
 if(p==='science')readLab(true)
 document.title='潮生 · '+(p==='studio'?'流场画室':p==='science'?'湍流实验室':'流场图鉴')
}
function newLab(cfg){
 const apply=async()=>{
  if(page!=='science')await navigate('science')
  if(page!=='science')return
  play(false);view=cfg.model==='B'?'buoy':cfg.model==='NS'?'vort':'scalar'
  start(cfg);scrollTo(0,0)
 }
 if(!records.length&&frame?.D.steps===0&&page==='science')apply()
 else if(!labBranch&&page!=='science')apply()
 else confirmNew('重开实验？当前实验将被替换',apply,true)
}
const bench=$('#bench')
bench.innerHTML='<h1>湍流实验室</h1><p id="origin"></p><div id="labBtns"><button id="classic">经典实验</button><button id="fromArt">从画室导入</button><button id="book">流场图鉴 ↗</button></div><details id="initial"><summary>初始场与参数</summary><div></div></details>'
$('#classic').onclick=()=>{
 show('从经典初态开始',Object.entries(classics).map(([key,[m,t,expr,goal]])=>'<section class="case"><button class="ink" data-case="'+key+'">'+Models[m]+' · '+t+'</button><p>'+expr+'</p><p>'+goal+'</p></section>').join('')+'<p>2π 周期方域，无量纲。点选后以 128² 网格、t = 0 暂停开始。当前实验已有演化或落笔时需确认。</p>')
 $all('[data-case]').forEach(el=>el.onclick=()=>{
  const key=el.dataset.case,m=classics[key][0]
  $('#sheet').addEventListener('close',()=>newLab({...Ocean.defaults,model:m,preset:key,nu:key==='taylor'?.01:.0016,alpha:key==='taylor'?0:.018}),{once:true})
  $('#sheet').close()
 })
}
$('#fromArt').onclick=()=>{
 show('从画室导入','<p>同页从画室进入时已沿用原流场。另开窗口时，请选择画室下载的 JSON 实验记录，按笔触重放。</p><button id="loadTrace" class="ink">选择实验记录</button>'+(painting?'<p>要重新使用进入时的原作？先返回画室，再点「用这片水做实验」。</p>':''))
 $('#loadTrace').onclick=()=>{$('#sheet').close();$('#replay').click()}
}
$('#book').onclick=()=>navigate('gallery')
let labConfig=null
function readLab(force=false){
 if(!frame||page!=='science')return
 const c=frame.cfg
 if(!force&&labConfig===c && $('#initial').dataset.run===String(runId))return
 if(!force&&$('#initial').dataset.run===String(runId))return
 labConfig=c;$('#initial').dataset.run=String(runId)
 const item=classics[c.preset],type=item?.[0]===c.model
 $('#origin').textContent=(painting?'画室原作已保留，回画室会舍弃实验分支。':'独立实验，可回画室接着画。')+' 点「继续」观察，或「走一步」逐帧读数。'
 $('#initial summary').textContent='初态 · '+(type?item[1]:labels[c.preset])+'　/　'+Models[c.model]
 $('#initial div').innerHTML='<p>'+(type?item[2]:c.preset==='blank'?'静水起点 · 活跃量、染料、速度和适用的浮力扰动均从零开始。之后的变化来自笔触与演化。':'程序初态 · 编号 '+c.seed+'。当前画面还可能含手动笔触。')+'</p><p>'+(type?item[3]:'')+'</p><p>起点 t = 0，边长 2π，双周期，初场投影至保留模态。网格 '+c.n+'²，ν = '+c.nu+'，α = '+c.alpha+'，κ = '+c.kappa+(c.model==='QG'?'，Ld = '+c.ld+'，β = '+c.beta:c.model==='B'?'，N = '+c.N:'')+'，Δt 上限 '+c.limit+'。</p>'
}
if(entry==='lab.html')navigate('science')
if(entry==='atlas.html')navigate('gallery')