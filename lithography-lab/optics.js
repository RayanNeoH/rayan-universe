'use strict'
const N=128,L=1024,dx=L/N,S=N*N,field=()=>new Float64Array(S)
function fft(a,b,inverse=false){
 for(let stride of [1,N])for(let m=0;m<N;m++){
  let o=stride===1?m*N:m
  for(let i=1,j=0;i<N;i++){
   let h=N>>1
   while(j&h){j^=h;h>>=1}j^=h
   if(i<j){let p=o+i*stride,q=o+j*stride,t=a[p];a[p]=a[q];a[q]=t;t=b[p];b[p]=b[q];b[q]=t}
  }
  for(let len=2;len<=N;len*=2)for(let j=0;j<len/2;j++){
   let angle=(inverse?2:-2)*Math.PI*j/len,r=Math.cos(angle),s=Math.sin(angle)
   for(let p=o+j*stride;p<o+N*stride;p+=len*stride){
    let q=p+len/2*stride,x=a[q]*r-b[q]*s,y=a[q]*s+b[q]*r
    a[q]=a[p]-x;b[q]=b[p]-y;a[p]+=x;b[p]+=y
   }
  }
 }
 if(inverse)for(let k=0;k<S;k++){a[k]/=S;b[k]/=S}
}
function shape(kind,w=16,gap=12){
 let a=field()
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  let u=Math.abs(x-63.5),v=Math.abs(y-63.5)
  a[y*N+x]=Number(kind==='bars'?u>=gap/2&&u<gap/2+w&&v<44:kind==='line'?u<w/2&&v<44:kind==='grating'?x%32<16:kind==='grid'?x%32<6||y%32<6:kind==='H'?u>=28&&u<40&&v<44||u<32&&v<6:kind==='wire'?u<w/2&&v<44||u<18&&v>=30&&v<46:kind==='open')
 }
 return a
}
function image(m,{wave=193,na=.8,z=0}={}){
 if(!(wave>0&&na>0&&na/wave<=.5/dx&&na<=1&&Number.isFinite(z)))throw RangeError('光瞳超出采样范围')
 let a=m.slice(),b=field(),spec=field(),I=field(),fc=na/wave
 fft(a,b)
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  let k=y*N+x,f2=(Math.min(x,N-x)**2+Math.min(y,N-y)**2)/L**2
  spec[((y+64)%N)*N+(x+64)%N]=Math.hypot(a[k],b[k])/S
  if(f2>fc*fc){a[k]=b[k]=0;continue}
  let theta=-Math.PI*wave*z*f2,r=Math.cos(theta),s=Math.sin(theta),u=a[k]
  a[k]=u*r-b[k]*s;b[k]=u*s+b[k]*r
 }
 fft(a,b,true)
 for(let k=0;k<S;k++)I[k]=a[k]**2+b[k]**2
 return {I,spec,fc}
}
function measure(I,dose,target,row=64){
 let print=field(),intersection=0,union=0,low=Infinity,high=0,runs=[]
 for(let k=0;k<S;k++){
  const yes=I[k]*dose>=.4
  print[k]=+yes;if(yes&&target[k])intersection++;if(yes||target[k])union++
 }
 for(let x=0;x<N;x++){
  let k=row*N+x
  low=Math.min(low,I[k]);high=Math.max(high,I[k])
  if(print[k]){if(!x||!print[k-1])runs.push([x,x]);else runs.at(-1)[1]=x}
 }
 let widths=runs.filter(([l,r])=>l>0&&r<127).map(([l,r])=>{
  let y=row*N,level=.4/dose
  return dx*(r-l+(I[y+l]-level)/(I[y+l]-I[y+l-1])+(I[y+r]-level)/(I[y+r]-I[y+r+1]))
 })
 return {print,iou:union?intersection/union:null,contrast:high+low>1e-12?(high-low)/(high+low):null,runs,widths,cd:runs.length===1&&widths.length===1?widths[0]:null}
}
function overlay(x,y){
 const area=center=>Math.max(0,Math.min(x+32,center+64)-Math.max(x-32,center-64))*Math.max(0,Math.min(y+32,64)-Math.max(y-32,-64))
 let contact=area(0),other=area(160)
 return {contact,other,state:other>0&&contact>0?'短路':other>0?'错接':!contact?'断路':contact>=3072?'通过':'接触不足'}
}
function connected(mask,start=24*N+64){
 // Four-neighbour path from pad centre to pad centre
 let goal=103*N+64
 if(!mask[start]||!mask[goal])return false
 let seen=new Uint8Array(S),stack=[start]
 while(stack.length){
  let a=stack.pop();if(a===goal)return true
  if(seen[a])continue;seen[a]=1
  for(let b of [a-N,a+N,a-1,a+1])if(mask[b]&&!seen[b]&&Math.abs(a%N-b%N)<2)stack.push(b)
 }
 return false
}
function search(){
 let target=shape('wire',14),best={iou:-1}
 for(let width=6;width<=26;width+=2){
  let q=measure(image(shape('wire',width)).I,1,target)
  if(q.iou>best.iou&&connected(q.print))best={width,iou:q.iou}
 }
 return best
}
function processWindow(m,p,target){
 let values=[]
 for(let z=-400;z<=400;z+=100){
  let out=image(m,{...p,z})
  for(let j=0;j<9;j++){
   let dose=.4+.2*j,s=measure(out.I,dose,target)
   values.push({z,dose,ok:s.iou>=.7,iou:s.iou})
  }
 }
 return values
}