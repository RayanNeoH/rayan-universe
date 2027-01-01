'use strict';
function grid(A,edge){
 const side=10*Math.sqrt(A),m=Math.ceil(150/side),all=[],dies=[]
 for(let j=-m;j<=m;j++)for(let i=-m;i<=m;i++){
  let x=i*side,y=j*side,a=Math.abs(x),b=Math.abs(y),h=side/2
  if(Math.hypot(Math.max(0,a-h),Math.max(0,b-h))>=150)continue
  const max=Math.hypot(a+h,b+h),kind=max>150?'cut':max>150-edge?'rim':'ok'
  let d={i,j,x,y,kind,r:Math.hypot(x,y),id:dies.length}
  all.push(d);if(kind==='ok')dies.push(d)
 }
 return {side,all,dies,edge,A}
}
function random(seed){
 let t=seed|0
 return ()=>{t=t+0x6D2B79F5|0;let z=Math.imul(t^t>>>15,t|1);z^=z+Math.imul(z^z>>>7,z|61);return ((z^z>>>14)>>>0)/4294967296}
}
function poisson(lambda,rng){
 let prod=1,k=0,limit=Math.exp(-lambda)
 do{prod*=rng();k++}while(prod>limit)
 return k-1
}
function simulate({A,D,edge,seed,pattern}){
 let w=grid(A,edge),rng=random(seed),good=0,sum=0
 for(let d of w.dies){
  let factor=[1,d.r>115?5:1,Math.abs(d.y-.46*d.x+12)<10?15:1,Math.hypot(d.x-48,d.y+35)<44?10:1][pattern]
  d.lambda=A*D*factor;d.count=poisson(d.lambda,rng)
  if(!d.count)good++
  sum+=Math.exp(-d.lambda)
 }
 let n=w.dies.length
 return Object.assign(w,{good,n,y:good/n,expected:sum/n,cost:good?5000/good:null})
}
function repeat(options){
 let ys=Array.from({length:100},(_,i)=>simulate({...options,seed:options.seed+i}).y)
 let avg=ys.reduce((a,b)=>a+b)/100
 return {ys,avg,sd:Math.sqrt(ys.reduce((a,v)=>a+(v-avg)**2,0)/99)}
}
function chart(base,rows){
 if(!base.length||[...base,...rows].some(({bad,n})=>!Number.isInteger(n)||!Number.isInteger(bad)||n<=0||bad<0||bad>n))throw RangeError('无效批次')
 const mean=base.reduce((a,b)=>a+b.bad,0)/base.reduce((a,b)=>a+b.n,0)
 return {mean,points:rows.map(({bad,n})=>{
  let r=3*Math.sqrt(mean*(1-mean)/n),lo=Math.max(0,mean-r),hi=Math.min(1,mean+r),p=bad/n
  return {bad,n,p,hi,lo,alarm:p>hi||p<lo}
 })}
}
function batch(D,pattern,seed,A=1){
 let w=simulate({A,D,edge:3,seed,pattern})
 return {bad:w.n-w.good,n:w.n,w}
}
function series(){
 const base=Array.from({length:12},(_,i)=>batch(.13,0,10+i,i%2?1.25:1))
 const rows=[...base,...[.13,.16,.19,.25,.34].map((D,i)=>batch(D,0,i?1200+i:1216,i%2?1.25:1))]
 return chart(base,rows)
}