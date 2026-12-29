'use strict'
const dec=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0))
const weights=m=>m.weights.map(s=>new Float32Array(dec(s).buffer))
const ml=weights(NET.mlp),cn=weights(NET.cnn),examples=dec(NET.samples)
function dense(x,w,b,relu=true){
 const out=Float64Array.from(b)
 for(let i=0,j=0;i<x.length;i++)for(let k=0;k<b.length;k++)out[k]+=x[i]*w[j++]
 if(relu)return out.map(n=>Math.max(0,n))
 const max=Math.max(...out),p=out.map(n=>Math.exp(n-max)),sum=p.reduce((a,b)=>a+b)
 return p.map(n=>n/sum)
}
function conv(x,N,C,K,w,b){
 const M=1+Math.floor((N-K)/2),out=new Float64Array(M*M*b.length)
 for(let y=0;y<M;y++)for(let u=0;u<M;u++){
  let h=(y*M+u)*b.length,j=0;out.set(b,h)
  for(let a=0;a<K;a++)for(let d=0;d<K;d++)for(let c=0;c<C;c++){
   const z=x[((2*y+a)*N+2*u+d)*C+c]
   for(let f=0;f<b.length;f++)out[h+f]+=z*w[j++]
  }
 }
 return out.map(n=>Math.max(n,0))
}
function infer(x){
 const layer=conv(x,28,1,5,cn[0],cn[1]),deep=conv(layer,12,8,4,cn[2],cn[3])
 return {layer,cnn:dense(dense(deep,cn[4],cn[5]),cn[6],cn[7],false),mlp:dense(dense(x,ml[0],ml[1]),ml[2],ml[3],false)}
}
function sample(i){return Float64Array.from(examples.slice(784*i,784*(i+1)),x=>x/255)}
