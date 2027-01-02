'use strict'
const Chip=(()=>{
const branches={
 litho:{work:'lithography-lab',button:'toLight',returnId:'toFab',why:'胶上两条细线离得太近，会印成一条吗？试着缩小间距，再调光圈。'},
 polish:{work:'cmp-lab',button:'toCMP',returnId:'fab',why:'两边都磨掉同样厚度，台阶会变小吗？亲手量一量，再比较晶圆中心和边缘。'}
}
const nodes=[
 ['material','材料','为什么选硅？','金属善于导电，绝缘体阻挡电流。要做开关，需要一种导电能力可以调节的材料。','试过通断，下一步让电压代表信息。'],
 ['logic','开关与逻辑','一个开关怎么计算？','能通电还不够。给开关接上拉电阻，观察输入高低怎样反转输出。','有了电路原理，需要一块能同时造出很多开关的底板。'],
 ['wafer','制备晶圆','为什么用一整片硅？','单个器件太小，很难逐个加工。切片、抛光、清洗，在同一片硅上划分晶粒。','干净的表面还缺一层能隔开栅极与硅的薄膜。'],
 ['oxide','氧化','怎么隔着一层材料控制电流？','栅极直接接触硅会有漏电风险。这个示例用硅表面生长的氧化层隔开两者。','绝缘层能隔开电流，还需要能加电压的栅极。'],
 ['film','沉积','怎样给栅极加电压？','在绝缘层上加一层导电薄膜。氧化会消耗表层硅，沉积则从外部添加材料。','整面薄膜还没形状，需要先标出要保留的位置。'],
 ['litho','光刻','在哪里留下栅极？','直接整面刻蚀会把想保留的部分一起移走。用光把图案写进临时保护胶。','图案还在胶上，接下来把它转移到薄膜。'],
 ['etch','刻蚀','怎样让图案留下来？','胶最终要去掉。先利用它保护下方的膜，选择性移走暴露部分，再去胶。','栅极成形，还需要在两边做电流的入口和出口。'],
 ['dope','掺杂','电流从哪里进出？','只做栅极还没有源、漏。在硅中引入杂质并退火，让两侧形成合适的导电区域。','结构有了高低差，下一层要怎样铺平？'],
 ['polish','平坦化 CMP','盖一层膜就能变平吗？','覆盖绝缘膜后仍可能留下台阶。下一层图形需要平坦的加工面，试着优先移走高处。','平面准备好后，还要穿过绝缘层接线。'],
 ['connect','金属互连','怎样只接通该接的地方？','绝缘膜也挡住了接点。开孔、填导体、布线，让栅、源、漏各走各的路。','线路看起来完整，仍需要验证它能否工作。'],
 ['probe','晶圆电测','为什么先测再切？','封装也要成本。在晶圆上检查通断和开关功能，记录每颗晶粒的测试结果。','找出合格晶粒后，再把它们接到外部系统。'],
 ['package','切割与封装','怎样接入真实系统？','裸晶粒很脆弱。分离、保护、引出连接，再测一次，检查封装后是否仍能工作。','接下来可以自由测一片晶圆、做良率实验或调查异常。']
].map(([id,label,q,why,next],i)=>({id,label,q,why,next,i,branch:branches[id]}))
const key='rayan-universe.chip-route.v1'
let enabled=false,blocked=false
const blank=()=>({v:1,last:null,at:{},done:[]})
function read(){
 try{
 if(blocked||!/^https?:$/.test(location.protocol))throw 0
 const store=window.localStorage,raw=store.getItem(key)
 enabled=true
 if(!raw||raw.length>1800)return blank()
 let a=JSON.parse(raw)
 if(a?.v!==1||!Array.isArray(a.done)||typeof a.at!=='object'||!a.at)return blank()
 const clean=blank()
 for(let n of nodes){
 let k=n.id,lim=syllabus[n.i][6].length,s=a.at[k]
 if(a.last===k)clean.last=k
 if(a.done.includes(k))clean.done.push(k)
 if(Number.isInteger(s)&&s>=0&&(s<lim||s===lim&&clean.done.includes(k)))clean.at[k]=s
 }
 return clean
 }catch{enabled=false;return blank()}
}
function save(i,s,completed){
 const a=read(),id=nodes[i].id
 if(!enabled)return
 a.last=id;a.at[id]=s
 if(completed&&!a.done.includes(id))a.done.push(id)
 try{localStorage.setItem(key,JSON.stringify(a))}catch{enabled=false;blocked=true}
}
function clear(){try{localStorage.removeItem(key);return true}catch{return false}}
const note=()=>enabled?'仅本浏览器记住主线章节、步数和完成标记。无登录，不同步。':'进度只在本页。跨页返回时从该章开头开始。'
const url=n=>'../wafer-detective/index.html#chapter'+(n.i+1)
function invitation(i){
 let b=nodes[i].branch;if(!b)return
 let a=document.createElement('a');a.id=b.button;a.className='toLight';a.href='../'+b.work+'/index.html'
 a.textContent=catalog.get(b.work).title
 let aside=document.createElement('aside');aside.className='deep';aside.append('选做　'+b.why,a,enabled?'可随时返回本步，直接继续下方主线也可以。':'跨页返回本章开头。也可直接继续下方主线。')
 document.querySelector('#room .why').after(aside)
}
return {nodes,key,read,save,clear,note,url,invitation,available:()=>enabled}
})()