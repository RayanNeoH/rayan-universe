'use strict'
function blank(w,h=w){const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;return canvas}
function poster(s,lab,field,p){
 const paper='#f6f2e6',a=blank(2400,lab?3400:3000),g=a.getContext('2d')
 const {D:d,cfg:c}=s,[e,z,,,inv,en]=theory[c.model]
 const title=Palettes[p][0]+'　／　'+labels[c.preset],serial=String(c.seed).padStart(5,'0')
 function say(msg,x,y,size,color=ink,font='Consolas, monospace',align='left',max=2140){
  g.font=size+'px '+font;g.textAlign=align;g.fillStyle=color;g.fillText(msg,x,y,max)
 }
 function rule(y){g.fillStyle=ink;g.fillRect(120,y,2160,3)}
 const book='"Songti SC", SimSun, serif'
 g.fillStyle=paper;g.fillRect(0,0,2400,a.height)
 say('潮 生',120,148,80,ink,book)
 say('T U R B U L E N C E    A T E L I E R     /     '+(lab?'FIELD NOTES':'OCEAN PRINTS'),435,142,36)
 say('Nº '+serial,2280,146,48,red,undefined,'right')
 rule(202)
 const width=lab?1920:2160,x=lab?240:120,y=270
 const {lo,hi,symbol}=tile(g,s,field,p,x,y,width,!lab)
 if(!lab){
  say(title,120,2638,115,ink,book)
  say(Models[c.model]+'    '+c.n+'²    /    t = '+d.t.toFixed(4),2280,2608,43,ink,undefined,'right')
  say((field==='scalar'?symbol:Views[field])+'    ·    无量纲数值版画',2280,2680,40,ink,book,'right')
  rule(2750);say('R A Y A N ’ S    U N I V E R S E     /     潮 汐 星 系',120,2854,36)
  for(let j=0;j<9;j++){g.fillStyle='#'+Palettes[p][1][j];g.fillRect(1650+70*j,2813,70,41)}
  g.fillStyle=red;g.fillRect(120,2705,98,9)
  return a
 }
 for(let i=0;i<=4;i++){
  const off=i*width/4
  say(['0','π/2','π','3π/2','2π'][i],x-32,y+width-off+10,32,ink,undefined,'right')
  say(['0','π/2','π','3π/2','2π'][i],x+off,y+width+52,32,ink,undefined,'center')
 }
 say(c.model==='B'?'z':'y',107,350,41);say('x',2240,y+width+52,41)
 const bar=g.createLinearGradient(500,0,1900,0)
 Palettes[p][1].forEach((v,i)=>bar.addColorStop(i/8,'#'+v))
 g.fillStyle=bar;g.fillRect(500,2282,1400,25)
 say(symbol+'  '+num(lo,5),465,2307,36,ink,undefined,'right');say(num(hi,5),1935,2307,36)
 say(Models[c.model]+' / '+labels[c.preset]+' · '+(field==='scalar'?symbol:Views[field])+'    '+c.n+'²    K='+d.K+'    t='+d.t.toFixed(6)+'    step='+d.steps+'    Δt='+num(d.dt,5),120,2410,41)
 say(cfgNames(c.model).map(k=>k+'='+c[k]).join('   ')+'    /    '+inv,120,2470,38)
 say(en+'     '+e+'='+num(d.E,6)+'    '+z+'='+num(d.Z,6)+'    ΣT'+e+'='+num(d.tE)+'    ε='+num(d.residual),120,2532,37)
 rule(2574)
 for(const [j,f,name] of [[0,'e',e+'(k)   /   shell sum'],[1,'pe','Π'+e+'(k)   /   nonlinear']]){
  const left=120+1120*j;say(name,left,2662,44,j?red:green)
  plot(g,left,2690,1040,410,d[f],!j,j?red:green,false,d.K)
 }
 say('瞬时 · 无量纲  /  壳 m−1 < |k| ≤ m  /  灰区壳不完整  /  Π 正向高波数  /  ε 为累计收支残差',120,3190,37)
 say('2π PERIODIC    ·    FFT / RK3    ·    INTERPOLATED PRINT     /     RAYAN’S UNIVERSE',120,3280,36)
 return a
}
function download(data,name,type){
 const a=document.createElement('a')
 const url=URL.createObjectURL(data instanceof Blob?data:new Blob([data],{type}))
 a.href=url;a.download='atelier-'+name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),45000)
}
const png=a=>new Promise((resolve,reject)=>a.toBlob(blob=>blob?resolve(blob):reject(Error('PNG 编码失败')),'image/png'))
const version='atelier-1'
function validate(raw){
 if(raw?.version!==version||!Number.isSafeInteger(raw.end)||raw.end<0||raw.end>1000000||!Array.isArray(raw.events)||raw.events.length>20000)throw Error('记录版本或长度有误')
 const cfg=Ocean.safeOptions(raw.cfg)
 let last=0
 const events=raw.events.map(({i,x,y,r,s,dye})=>{
  if(!Number.isInteger(i)||i<last||i>raw.end||![x,y,r,s,dye].every(Number.isFinite)||x<0||x>1||y<0||y>1||r<.08||r>1||Math.abs(s)>10||Math.abs(dye)>5)throw Error('笔触超出范围')
  last=i;return {i,x,y,r,s,dye}
 })
 let look=null
 if(raw.look!==undefined){
  const {tone,lens,source,colors}=raw.look
  if(!Number.isInteger(tone)||tone<0||tone>6||typeof lens!=='string'||!Object.hasOwn(Views,lens))throw Error('无效显影')
  if(tone===6&&(!Number.isInteger(source)||source<0||source>=collection.length||!Array.isArray(colors)||colors.length!==9||!colors.every(c=>typeof c==='string'&&/^[a-f0-9]{6}$/i.test(c))))throw Error('无效色版')
  look=tone===6?{tone,lens,source,colors:colors.slice()}:{tone,lens}
 }
 return {cfg,events,end:raw.end,i:0,look}
}
function restoreTrace(trace){
 const v=trace.look
 if(v){
  view=v.lens;palette=v.tone
  if(palette===6){
   const swatch=[collection[v.source][0],v.colors]
   Palettes[6]=swatch;gradients[6]=tableFor(swatch)
   $('#borrowed')?.remove();paletteButton(swatch,6)
  }
 }
 dismissGuide();start(trace.cfg,trace)
}
$('#replay').onclick=()=>{
 const f=document.createElement('input');f.type='file';f.accept='.json,application/json'
 f.onchange=async()=>{
  const file=f.files[0];if(!file)return
  try{
   if(file.size>5000000)throw Error('文件过大')
   const trace=validate(JSON.parse(await file.text()))
   confirmNew('用这份记录替换当前实验？',()=>restoreTrace(trace))
  }catch{note('无法回放 · 请选择潮生 v1 或 v2 的实验记录 JSON')}
 }
 f.click()
}
function csv(s,average=null){
 const {cfg:c,D:d}=s,[e,z]=theory[c.model]
 const cols=['e','z','te','tz','pe','pz','cs','kin','tcs','pcs']
 const sample=average||d
 const head=['t_from','sample_count','model','grid','seed','preset','t','step',...cfgNames(c.model),'k','full',e,z,'T_'+e,'T_'+z,'Pi_'+e,'Pi_'+z,'halfVarC','KE','T_V','Pi_V']
 const meta=[average?.start??d.t,average?.size??1,c.model,c.n,c.seed,c.preset,d.t,d.steps,...cfgNames(c.model).map(k=>c[k])]
 return [head,...Array.from({length:d.e.length-1},(_,j)=>[...meta,j+1,+(j<d.K),...cols.map(k=>sample[k][j+1])])].map(row=>row.join(',')).join('\r\n')
}
function gridFile(s){
 const {cfg:c,D:d,fields}=s,vertical=c.model==='B',m=c.n
 const [active,dye,u,v,w,b,front]=fields
 const title=['i','j','x',vertical?'z':'y','u',vertical?'w':'v','omega','C','grad_C',...(c.model==='QG'?['q']:c.model==='SQG'?['theta']:vertical?['b']:[]),'model','grid','step','t']
 const body=[title.join(',')]
 const suffix=','+[c.model,m,d.steps,d.t].join(',')
 for(let j=0;j<m;j++)for(let i=0;i<m;i++){
  const k=j*m+i
  const arr=[i,j,2*Math.PI*i/m,2*Math.PI*j/m,u[k],v[k],w[k],dye[k],front[k]]
  if(c.model!=='NS')arr.push(vertical?b[k]:active[k])
  body.push(arr.join(',')+suffix)
 }
 return body.join('\r\n')
}
// ZIP STORE. ASCII filenames, DOS epoch, no machine paths or comments.
function bundle(files){
 const table=Uint32Array.from({length:256},(_,i)=>{for(let j=0;j<8;j++)i=(i&1)?(i>>>1)^0xedb88320:i>>>1;return i})
 const local=[],central=[]
 let offset=0,length=0
 function bytes(...nums){const a=[];for(const n of nums){if(Array.isArray(n))a.push(...n);else a.push(n&255,n>>>8&255)}return new Uint8Array(a)}
 const int=n=>[n&255,(n>>>8)&255,(n>>>16)&255,n>>>24]
 for(const [name,arr] of files){
  const str=new TextEncoder().encode(name)
  let crc=-1;for(const v of arr)crc=table[(crc^v)&255]^(crc>>>8)
  const fields=[20,0,0,0,33,int(~crc),int(arr.length),int(arr.length),str.length,0]
  const hdr=bytes(int(0x04034b50),...fields),dir=bytes(int(0x02014b50),20,...fields,0,0,0,int(0),int(offset))
  local.push(hdr,str,arr);central.push(dir,str)
  offset+=hdr.length+str.length+arr.length;length+=dir.length+str.length
 }
 return new Blob([...local,...central,bytes(int(0x06054b50),0,0,files.length,files.length,int(length),int(offset),0)],{type:'application/zip'})
}
async function settle(){
 play(false);brush=null
 const id=runId
 while(busy||queue.length||manual){
  if(!worker||id!==runId||$('#sheet').open)return false
  pump();await new Promise(r=>setTimeout(r,16))
 }
 return frame&&id===runId
}

// Off-screen copy of the simulation only. No camera, system capture, sound or DOM text.
let movie=null
function videoFormat(){
 if(!HTMLCanvasElement.prototype.captureStream||!window.MediaRecorder?.isTypeSupported)return ''
 return ['video/webm;codecs=vp8','video/webm;codecs=vp9','video/webm'].find(t=>MediaRecorder.isTypeSupported(t))||''
}
function frameToVideo(){
 if(!movie||!movie.keep)return
 movie.g.drawImage(art,0,0,960,960)
}
function endVideo(keep=true){
 if(!movie)return
 movie.keep=keep;clearTimeout(movie.timer)
 if(movie.rec.state!=='inactive')movie.rec.stop()
}
function screenClip(blob,name){
 const url=URL.createObjectURL(blob)
 show('回看画布　／　WebM','<video id="moviePreview" style="display:block;margin:auto;width:min(100%,55svh);aspect-ratio:1" loop muted autoplay playsinline controls></video><p>仅录下模拟画布。关闭预览即丢弃尚未保存的片段。</p><button class="ink" id="getMovie">保存 WebM · '+(blob.size/1048576).toFixed(1)+' MB</button>')
 const player=$('#moviePreview')
 player.muted=true;player.src=url
 $('#getMovie').onclick=()=>download(blob,name+'-live.webm')
 const dispose=()=>{
  URL.revokeObjectURL(url);player.pause();player.removeAttribute('src');player.load()
  $('#inside').replaceChildren()
  removeEventListener('pagehide',dispose)
 }
 $('#sheet').addEventListener('close',dispose,{once:true})
 addEventListener('pagehide',dispose,{once:true})
}
function makeVideo(name){
 $('#sheet').close()
 if(!['science','studio'].includes(page))navigate('studio')
 const a=blank(960),g=a.getContext('2d',{alpha:false})
 let stream
 try{
  const type=videoFormat()
  stream=a.captureStream(30)
  const rec=new MediaRecorder(stream,{mimeType:type,videoBitsPerSecond:5200000})
  const data=[],save=$('#save'),label=save.innerHTML
  const v={rec,g,keep:true,timer:0}
  function clear(){
   clearTimeout(v.timer)
   stream.getTracks().forEach(t=>t.stop())
   movie=null;save.innerHTML=label;save.classList.remove('recording')
  }
  rec.ondataavailable=e=>{if(e.data.size)data.push(e.data)}
  rec.onerror=()=>{v.keep=false;clear();note('录制失败，请使用连续静帧')}
  rec.onstop=()=>{
   clear()
   if(v.keep&&data.length){screenClip(new Blob(data,{type:'video/webm'}),name)}
   else if(v.keep)note('浏览器未提供画面，请使用连续静帧')
  }
  rec.start(500);movie=v
  save.textContent='■ 停止';save.classList.add('recording')
  draw();frameToVideo();play(true)
  v.timer=setTimeout(()=>endVideo(),8000)
  note('正在录制画布 · 8 秒后预览，可以继续落笔')
 }catch{
  stream?.getTracks().forEach(t=>t.stop());movie=null
  note('此浏览器无法录制 WebM，可导出连续静帧')
 }
}
addEventListener('pagehide',()=>endVideo(false))
addEventListener('visibilitychange',()=>{if(document.hidden&&movie)endVideo(false)})

$('#save').onclick=async()=>{
 if(movie){endVideo();return}
 if(!await settle())return
 const s=frame,d=s.D,p=palette,field=view,mean=timeMean()
 const look={tone:p,lens:field}
 if(p===6){look.source=collection.findIndex(v=>v[0]===Palettes[6][0]);look.colors=Palettes[6][1].slice()}
 const trace={version,cfg:s.cfg,events:records.slice(),end:d.steps,look}
 const name=s.cfg.model+'-'+s.cfg.seed+'-'+d.steps
 show('保存作品',`<button id="predictSea" class="ink" style="width:100%;margin:6px 0 12px;border-radius:16px;padding:8px" ${s.cfg.model==='NS'&&s.cfg.n===128?'':'disabled'}>预测这片海 ↗<small style="display:block;font-size:14px;line-height:1.6;color:#c4e8e1">${s.cfg.model==='NS'&&s.cfg.n===128?'只交接涡度 · 原作保留在画室':'需要 NS 模型与 128² 网格'}</small></button><p id="transport" role="status"></p><div class="printChoice">
 <div><canvas id="proof" aria-label="当前作品的低分辨率版画构图预览"></canvas><p class="proofLabel">版画预览 · ${Palettes[p][0]}</p></div>
 <div class="shelf">
 <button id="printArt" class="ink">下载艺术版画<small>带标题和色条 · 2400 × 3000</small></button>
 <button id="pure">只下载画面<small>正方形 PNG · 2160 × 2160</small></button>
 <button id="largePrint">打开高清图<small>下载没反应？试试长按或右键保存</small></button></div></div><div id="fullPrint" hidden></div><details id="recordingMenu"><summary>录一段水流</summary><div class="shelf"><button id="video" ${videoFormat()?'':'disabled'}>录一段水流<small>${videoFormat()?'继续播放 8 秒，再预览保存':'当前浏览器不支持 WebM'}</small></button>
 </div></details><p id="job" role="status">画面已定格。关闭后点「继续」恢复流动。</p>
 <details id="files"><summary>保存实验记录，下次接着画</summary>
 <p>记录包含模型、初态、落笔位置、色版与观察方式。下次在自由创作中展开「调整画笔」，点「打开实验记录」，就能回放到当前进度。</p>
 <div class="shelf"><button id="trace">下载回放记录<small>JSON · ${records.length} 次落笔采样</small></button></div></details>
 <details id="reports"><summary>下载科学海报、数据和连续静帧</summary>
 <p>模拟网格 ${d.n}²，模拟时间 ${d.t.toFixed(4)}。海报与静帧经过插值，物理精度不变。</p>
 <div class="shelf">
 <button id="printLab">下载科学海报<small>含参数、谱和通量 · PNG</small></button>
 <button id="numbers">下载当前壳谱<small>各尺度的数据 · CSV</small></button>
 ${mean?'<button id="average">下载时间平均谱<small>最近 '+mean.size+' 步，按步长加权</small></button>':''}
 <button id="exportGrid">下载格点场<small>原网格上的数值 · CSV</small></button>
 <button id="seq">下载连续静帧<small>独立演算 8 帧，附时间表 · ZIP</small></button>
 </div></details>`)
 $('#predictSea').onclick=()=>launchTwin(s);const proof=$('#proof');proof.width=416;proof.height=520
 const gc=proof.getContext('2d');gc.fillStyle='#f6f2e6';gc.fillRect(0,0,416,520)
 tile(gc,s,field,p,20,47,376)
 gc.fillStyle=ink;gc.font='bold 15px serif';gc.fillText('潮 生　　TURBULENCE ATELIER',20,26)
 gc.font='21px serif';gc.fillText(Palettes[p][0]+'　／　'+labels[s.cfg.preset],20,459)
 gc.fillRect(20,478,376,1);gc.fillRect(20,35,376,1)
 gc.font='12px monospace';gc.fillText('RAYAN’S UNIVERSE',20,501)
 Palettes[p][1].forEach((v,i)=>{gc.fillStyle='#'+v;gc.fillRect(288+12*i,492,12,7)})
 if(d.steps>1e6){$('#trace').disabled=true;$('#job').textContent='回放限一百万步'}
 $('#video').onclick=()=>makeVideo(name)
 const tag=$('#job')
 const bind=(id,fn)=>$('#'+id).onclick=async()=>{
  const buttons=$all('.shelf button:not([disabled])');buttons.forEach(b=>b.disabled=true);tag.textContent='正在印制…'
  try{await fn();tag.textContent='已请求浏览器下载。'}catch(e){tag.textContent='未能导出，请尝试较小的网格。'}
  finally{buttons.forEach(b=>b.disabled=false)}
 }
 $('#largePrint').onclick=async()=>{
  const box=$('#fullPrint')
  if(!box.hidden){box.hidden=true;return}
  box.hidden=false;box.textContent='正在制作高清图…'
  try{
   const image=new Image();image.alt='当前流场高清版画'
   const url=URL.createObjectURL(await png(poster(s,false,field,p)))
   image.src=url;await image.decode()
   if(!box.isConnected){URL.revokeObjectURL(url);return}
   paperCleanup()
   function paperCleanup(){$('#sheet').addEventListener('close',()=>URL.revokeObjectURL(url),{once:true})}
   box.innerHTML='<p>在图片上长按或点右键保存。若当前浏览器不支持，请用系统浏览器打开本页。</p>'
   box.append(image);box.scrollIntoView({block:'center'})
  }catch{box.textContent='高清图生成失败，请尝试只下载画面。'}
 }
 bind('printArt',async()=>download(await png(poster(s,false,field,p)),name+'-art.png'))
 bind('printLab',async()=>download(await png(poster(s,true,field,p)),name+'-science.png'))
 bind('pure',async()=>{const a=blank(2160);tile(a.getContext('2d'),s,field,p,0,0,2160);download(await png(a),name+'.png')})
 bind('exportGrid',()=>download(gridFile(s),name+'-field.csv','text/csv'))
 if(mean)bind('average',()=>download(csv(s,mean),name+'-mean.csv','text/csv'))
 bind('numbers',()=>download(csv(s),name+'.csv','text/csv'))
 bind('trace',()=>download(JSON.stringify(trace),name+'.json','application/json'))
 bind('seq',async()=>{
  const copy=await new Promise((ok,no)=>{
   const w=worker
   const stop=()=>{w.removeEventListener('message',got);clearTimeout(delay)}
   const got=e=>{if(e.data.clone){stop();ok(e.data)}}
   const delay=setTimeout(()=>{stop();no(Error())},8000)
   w.addEventListener('message',got);w.postMessage({clone:true})
  })
  const sea=new Ocean.Sea(s.cfg);copy.clone.forEach((v,i)=>sea.a[i].set(v));sea.threads.set(copy.threads);sea.steps=d.steps;sea.t=d.t
  const a=blank(960),files=[],times=['frame,step,t,min,max']
  for(let i=0;i<8;i++){
   if(!tag.isConnected||!$('#sheet').open)return
   tag.textContent='正在印制 '+(i+1)+' / 8'
   if(i)for(let j=0;j<3;j++)sea.step()
   const {lo,hi}=tile(a.getContext('2d'),sea.snapshot(),field,p,0,0,960)
   files.push(['frame-0'+i+'.png',new Uint8Array(await (await png(a)).arrayBuffer())])
   times.push([i,sea.steps,sea.t,lo,hi].join(','))
  }
  files.push(['times.csv',new TextEncoder().encode(times.join('\r\n'))])
  download(bundle(files),name+'-frames.zip')
 })
}