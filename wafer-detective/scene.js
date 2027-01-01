function testDie(id,input){
 return id===2?0:id===9?1:1-input
}
function grade(round){
 return Array.from({length:12},(_,id)=>[0,1].slice(0,round).some(x=>testDie(id,x)!==1-x)?'×':round===2?'✓':round?'1':'?')
}
function scene(i,n,f){
 let g='<svg viewBox="0 0 360 216" role="img" aria-label="'+syllabus[i][0]+' · '+(f?syllabus[i][6][n][4]:n?syllabus[i][6][n-1][3]:syllabus[i][2])+'"><defs><linearGradient id="metal"><stop stop-color="#a47a66"/><stop offset=".55" stop-color="#ffcf81"/><stop offset="1" stop-color="#aa6450"/></linearGradient><linearGradient id="si" x2="0.4" y2="1"><stop stop-color="#7297a7"/><stop offset=".6" stop-color="#456489"/><stop offset="1" stop-color="#57878e"/></linearGradient><pattern id="lines" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M0 0H12V12" stroke="#112e44" stroke-width="1.4" fill="none"/></pattern></defs>'
 const copper='url(#metal)',silicon='url(#si)',oxide='#56cfca',resist='#bc88dc',on='#ffdd7b',off='#65889b',bad='#ff785d'
 function box(x,y,w,h,color,r=0){g+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+color+'"/>'}
 function line(d,color=off,w=3){g+='<path fill="none" d="'+d+'" stroke="'+color+'" stroke-width="'+w+'"/>'}
 function dot(x,y,r,color){g+='<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+color+'"/>'}
 function label(x,y,s){g+='<text text-anchor="middle" x="'+x+'" y="'+y+'">'+s+'</text>'}
 if(i===0){
  const closed=n===1||n===2&&f
  const lit=closed
  let what=['缺口','铜线','玻璃','晶体管'][n]
  if(f)what=['玻璃','铜线','铜线'][n]
  line('M52 92V52H127M233 52H310V154H52V114',lit?on:off,5)
  line('M31 92H73M41 112H63','#fff',5)
  label(54,80,'+');label(99,190,'电源与限流')
  if(what!=='缺口')box(125,40,110,24,what==='铜线'?copper:what==='玻璃'?oxide:silicon,5)
  label(180,29,what);if(n===3){line('M180 66V99',oxide);label(180,118,'控制端')}
  if(lit)dot(310,102,37,'#ffc75e30')
  dot(310,102,23,lit?on:'#294250');line('M295 87l30 30m0-30-30 30','#fff')
  label(299,190,lit?'灯亮':'灯灭')
 }else if(i===1){
  const high=n===1
  line('M204 20V33l-7 5 14 6-14 6 14 6-7 5V102M204 145V184',high?on:off,4)
  line('M204 103L'+(high?204:239)+' 145',high?on:off,5)
  line('M183 99V148M58 123H183',high?on:off,4)
  line('M204 80H309',high?off:on,5)
  line('M180 184h48m-38 6h28m-20 6h12','#fff')
  label(138,24,'电源');label(128,55,'上拉电阻');label(81,112,'输入 '+Number(high));label(295,65,'输出 '+Number(!high));label(98,158,high?'导通':'关断')
  label(277,122,'漏 D');label(277,159,'源 S');label(98,183,'栅极 G')
 }else if(i===2){
  if(!n){box(81,61,195,96,silicon);for(let x of [81,276])g+='<ellipse cx="'+x+'" cy="109" rx="28" ry="48" fill="'+(x===81?'#a3d9d8':silicon)+'"/>';label(180,38,'单晶硅棒');if(f)line('M118 85l69 39 59-24',bad,7)}
  else{
   dot(180,106,91,silicon)
   if(n===1)for(let x=110;x<250;x+=14)line('M'+x+' 68l17 75','#d7ffff6b',3)
   if(n===2&&f||n===3){dot(180,106,91,'url(#lines)');box(174,100,12,12,on);if(f)box(263,100,19,12,bad)}
   label(47,108,'300 mm');label(180,213,n===1?'锯切面':n===2?'洁净表面':'中央一颗晶粒')
  }
 }else if(i<10){
  let a=i*10+n
  const gate=a>=61,implant=a>=71,live=a>=72,cover=a>=81,flat=a>=82,holes=a>=91,wire=a>=92
  box(19,141,322,61,silicon,3);label(180,190,'p 型硅')
  if(implant){
   for(let x of [49,228]){
    box(x,141,83,31,live?'#153f57':'#446883',5)
    if(live)label(x+41,163,x===49?'源 n⁺':'漏 n⁺')
    else for(let j=0;j<11;j++)dot(x+5+j*7,149+j%3*7,2.5,on)
   }
  }
  if(a>=31)box(19,133,322,8,oxide)
  if(a>=41)box(gate?132:19,98,gate?96:322,35,copper)
  if(a>=51&&a<62&&!(i===6&&n===0&&f))box(a>=53?132:19,76,a>=53?96:322,22,resist)
  if(i===5&&n===2&&f)box(19,76,322,22,'#173342')
  if(i===5&&(n===2||n===1&&f)){
   let inverse=n===1;box(inverse?19:132,39,inverse?113:96,11,'#bed3dd');if(inverse)box(228,39,113,11,'#bed3dd')
   for(let x=40;x<330;x+=22)if((x>132&&x<228)===inverse)line('M'+x+' 28v60',on,3)
  }
  if(i===3&&f||i===7&&n===0&&f)box(22,i===3?120:109,103,22,bad)
  if(i===4&&f)box(19,110,322,23,oxide)
  if(cover){
   box(19,flat?55:81,113,flat?78:52,'#78c2d4');box(132,flat?55:46,96,flat?43:52,'#78c2d4');box(228,flat?55:81,113,flat?78:52,'#78c2d4')
  }
  if(i===8&&f){box(19,39,322,72,'#153446');line('M19 111H341',bad,4)}
  if(holes)for(let x of [85,180,275])box(x-10,54,20,x===180?44:87,wire||f?copper:'#173342')
  if(i===9&&f)box(39,42,282,13,bad)
  if(i===7&&n===1&&!f){for(let dx of [64,94,264,294])line('M'+dx+' 42v72l-5 -8m5 8 5 -8',on,2)}
  if(i===5&&n===3&&!f){line('M177 46v23',resist,2);label(179,40,'保护区')}
  if(wire){for(let x of [85,180,275]){box(x-28,40,56,16,copper);label(x,29,x===180?'栅 G':x===85?'源 S':'漏 D')}}
  else label(180,20,f?'反例 · 可重新操作':i===3?n?'绝缘层 SiO₂':'洁净硅面':i===4?n?'导电多晶硅':'绝缘层':i===5?n>1?n===3?'中央胶条':'掩模遮住中央':n?'正胶覆盖':'待涂胶':i===6?n===2?'栅条成形':'刻蚀窗口':i===7?n===1?'施主离子进入硅中':n?'源漏区':'栅极两侧待掺杂':i===8?'层间绝缘与找平':'选择性开孔')
 }else if(i===10||!n){
  const round=i===11?2:n
  for(let j=0;j<12;j++){
   const x=42+j%4*71,y=19+Math.floor(j/4)*51
   let result=grade(round)[j],failed=result==='×'
   box(x,y,61,42,failed?'#ad4228':round===2?'#09766d':'#49647b',5)
   label(x+30,y+27,result)
  }
  label(180,198,['? 待测 · 共 12 颗','输入 0 · × 输出异常','两项通过 10 颗 · × 失效 2 颗'][round])
 }else{
  const packaged=n>=2
  if(packaged||f)box(82,53,196,108,'#4f6670',9)
  box(132,78,96,58,silicon);box(132,78,96,58,'url(#lines)')
  for(let y of [83,106,129]){if(packaged||f)line('M43 '+y+'H85M275 '+y+'H317',copper,8);if(packaged)line('M85 '+y+'q24 -24 47 0M228 '+y+'q24 -24 47 0',on)}
  label(180,30,n===3?'最终测试通过':'已通过晶圆测试')
  label(180,193,n===3?'0 → 1　　1 → 0':packaged?'引脚与键合线':f?'未连接':'裸晶粒')
 }
 return g+'</svg>'
}