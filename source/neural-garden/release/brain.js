'use strict'
function random(seed){return ()=>((seed=seed*16807%2147483647)-1)/2147483646}
function field(kind,n,noise,seed){
 const u=random(seed),rand=()=>2*u()-1,out=[]
 for(let i=0;i<n;i++){
  let x=rand()*.9,y=rand()*.9,c=i%2,a=2*Math.PI*u()
  if(kind==='xor')c=+(x*y>0)
  if(kind==='line')c=+(y>.6*x)
  if(kind==='ring'){let r=c?.59+u()*.33:Math.sqrt(u())*.4;x=r*Math.cos(a);y=r*Math.sin(a)}
  if(kind==='spiral'){let r=.06+u()*.86;a=r*7+c*Math.PI;x=r*Math.cos(a);y=r*Math.sin(a)}
  x+=noise*rand();y+=noise*rand()
  if(Math.abs(x)>1||Math.abs(y)>1){i--;continue}
  out.push({x,y,c})
 }
 return out
}
class Garden{
 constructor(depth,width,act,seed){
  this.act=act;this.steps=0;this.layers=[];const u=random(seed)
  for(let l=0;l<=depth;l++){
   let I=l?width:2,O=l===depth?1:width,n=(I+1)*O
   let arr=()=>new Float64Array(n)
   const w=arr()
   for(let k=0;k<I*O;k++)w[k]=(2*u()-1)*Math.sqrt(6/(I+O))
   this.layers.push({I,O,w,g:arr(),m:arr(),v:arr(),a:new Float64Array(O),d:new Float64Array(O)})
  }
  this.input=new Float64Array(2)
 }
 run(x,y){
  const a=this.input;a[0]=x;a[1]=y
  let z=a
  for(const b of this.layers){
   const {w,I,O,a}=b
   for(let j=0;j<O;j++){
    let v=w[I*O+j]
    for(let i=0;i<I;i++)v+=z[i]*w[i*O+j]
    if(O===1){this.logit=v;a[j]=1/(1+Math.exp(-v))}
    else a[j]=this.act==='tanh'?Math.tanh(v):Math.max(0,v)
   }
   z=a
  }
  return z[0]
 }
 loss(data,back=false,reg=0){
  if(back)for(const l of this.layers)l.g.fill(0)
  let total=0,count=0
  for(const {x,y,c} of data){
   const p=this.run(x,y),v=this.logit
   total+=Math.max(v,0)-v*c+Math.log1p(Math.exp(-Math.abs(v)));count+=(p>=.5)===!!c
   if(!back)continue
   this.layers[this.layers.length-1].d[0]=(p-c)/data.length
   for(let k=this.layers.length-1;k>=0;k--){
    const {w,I,O,d,g}=this.layers[k],last=this.layers[k-1],z=k?last.a:this.input
    for(let j=0;j<O;j++)g[I*O+j]+=d[j]
    for(let i=0;i<I;i++){
     let s=0
     for(let j=0;j<O;j++){g[i*O+j]+=z[i]*d[j];s+=w[i*O+j]*d[j]}
     if(k)last.d[i]=s*(this.act==='tanh'?1-z[i]*z[i]:+(z[i]>0))
    }
   }
  }
  let penalty=0
  for(const l of this.layers)for(let k=0;k<l.I*l.O;k++){penalty+=reg*l.w[k]**2/2;if(back)l.g[k]+=reg*l.w[k]}
  return {loss:total/data.length,acc:count/data.length,penalty}
 }
 step(data,lr,reg){
  this.loss(data,true,reg)
  const t=++this.steps
  for(const {g,m,v,w} of this.layers)for(let i=0;i<w.length;i++){
   m[i]=.9*m[i]+.1*g[i];v[i]=.999*v[i]+.001*g[i]**2
   w[i]-=lr*m[i]/(1-.9**t)/(Math.sqrt(v[i]/(1-.999**t))+1e-8)
  }
 }
}
if(typeof module!=='undefined')module.exports={Garden,field}
