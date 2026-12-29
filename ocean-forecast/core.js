'use strict';
// Normalized forward DFT. Row j increases along physical +y.
const TAU=2*Math.PI,dt=.16,nu=.008,arr=n=>new Float64Array(n),idx=(i,n)=>(i+n)%n,freq=(i,n)=>i<n/2?i:i-n;
const twiddle=new Map();
function fft(a,n,back=false){
 if(!twiddle.has(n)){
  let co=arr(n),si=arr(n),rev=arr(n);
  for(let i=0;i<n;i++){co[i]=Math.cos(TAU*i/n);si[i]=Math.sin(TAU*i/n);rev[i]=(rev[i>>1]>>1)|((i&1)*n/2)}
  twiddle.set(n,[co,si,rev])
 }
 let [co,si,rev]=twiddle.get(n);
 for(let axis=0;axis<2;axis++){
  let stride=axis?2*n:2;
  for(let l=0;l<n;l++){
   let start=axis?2*l:2*l*n;
   for(let i=0;i<n;i++)if(i<rev[i]){
    let p=start+i*stride,q=start+rev[i]*stride,v=a[p],u=a[p+1];a[p]=a[q];a[p+1]=a[q+1];a[q]=v;a[q+1]=u
   }
   for(let m=1;m<n;m*=2)for(let i=0;i<n;i+=2*m)for(let j=0;j<m;j++){
    let p=start+(i+j)*stride,q=p+m*stride,k=j*n/(2*m),c=co[k],s=back?si[k]:-si[k],r=c*a[q]-s*a[q+1],v=s*a[q]+c*a[q+1];
    a[q]=a[p]-r;a[q+1]=a[p+1]-v;a[p]+=r;a[p+1]+=v
   }
  }
 }
 if(!back)for(let i=0;i<a.length;i++)a[i]/=n*n;
 return a
}
function F(a){let z=arr(a.length*2);for(let i=0;i<a.length;i++)z[2*i]=a[i];return fft(z,Math.sqrt(a.length))}
function R(z){let n=Math.sqrt(z.length/2),a=arr(n*n);fft(z,n,true);for(let i=0;i<a.length;i++)a[i]=z[i*2];return a}
function band(a,n){
 let m=Math.sqrt(a.length/2),b=arr(n*n*2),l=Math.floor(Math.min(m,n)/3);
 for(let j=-l;j<=l;j++)for(let i=-l;i<=l;i++)if(i||j){
  let p=2*(idx(j,m)*m+idx(i,m)),q=2*(idx(j,n)*n+idx(i,n));b[q]=a[p];b[q+1]=a[p+1]
 }
 return b
}
function lifts(z){
 let n=Math.sqrt(z.length/2),fields=Array.from({length:4},()=>arr(z.length));
 for(let i=0;i<n*n;i++){
  let x=freq(i%n,n),y=freq(i/n|0,n),r=Math.max(1,x*x+y*y),v=[y/r,-x/r,x,y];
  for(let j=0;j<4;j++){fields[j][i*2]=-z[2*i+1]*v[j];fields[j][i*2+1]=z[2*i]*v[j]}
 }
 return fields.map(R)
}
function rhs(z){
 let n=Math.sqrt(z.length/2),[u,v,wx,wy]=lifts(z);
 for(let i=0;i<u.length;i++)u[i]=-u[i]*wx[i]-v[i]*wy[i];
 let g=band(F(u),n);
 for(let i=0;i<n*n;i++){let x=freq(i%n,n),y=freq(i/n|0,n),m=nu*(x*x+y*y);g[i*2]-=m*z[2*i];g[i*2+1]-=m*z[2*i+1]}
 return g
}
function solve(w,sub=4){
 let h=dt/sub,t=arr(w.length);
 function add(q,f){for(let i=0;i<w.length;i++)t[i]=w[i]+f*q[i];return rhs(t)}
 for(let l=0;l<sub;l++){
  let a=rhs(w),b=add(a,h/2),c=add(b,h/2),d=add(c,h);
  for(let i=0;i<w.length;i++)w[i]+=h/6*(a[i]+2*b[i]+2*c[i]+d[i])
 }
 return w
}
function network(input,model){
 let p=model.params,w=F(input),n=32,u=[input,...lifts(w)],z=Array.from({length:8},()=>arr(1024));
 for(let b=0;b<8;b++)for(let a=0;a<5;a++){
  let weight=p.L[8*a+b]*(a>2?.36:1)/model.scale;
  for(let i=0;i<1024;i++)z[b][i]+=weight*u[a][i]
 }
 for(let l=0;l<3;l++){
  let h=z.map(F),y=Array.from({length:8},()=>arr(2048)),A=p['A'+l],W=p['W'+l],bias=p['b'+l],q=0;
  for(let j=0;j<=7;j++)for(let i=j?-7:0;i<=7;i++){
   let f=2*(j*32+idx(i,n)),g=2*(idx(-j,n)*32+idx(-i,n));
   for(let a=0;a<8;a++)for(let b=0;b<8;b++){
    let wr=W[q++],wi=W[q++],x=h[a][f],v=h[a][f+1];
    y[b][f]+=wr*x-wi*v;y[b][f+1]+=wi*x+wr*v
   }
   for(let b=0;b<8;b++){y[b][g]=y[b][f];y[b][g+1]=-y[b][f+1]}
  }
  y=y.map(R);
  for(let b=0;b<8;b++){
   for(let a=0;a<8;a++){let t=A[8*a+b];for(let i=0;i<1024;i++)y[b][i]+=t*z[a][i]}
   for(let i=0;i<1024;i++){let t=y[b][i]+bias[b];y[b][i]=t/(1+Math.exp(-Math.min(100,Math.max(-100,t))))}
  }
  z=y
 }
 let d=arr(1024);
 for(let a=0;a<8;a++)for(let i=0;i<1024;i++)d[i]+=z[a][i]*p.Q[a];
 let delta=band(F(d),32);
 for(let i=0;i<1024;i++){
  let g=Math.exp(-nu*dt*(freq(i%32,32)**2+freq(i/32|0,32)**2));
  for(let b of [2*i,2*i+1])w[b]=w[b]*g+dt*model.scale*delta[b]
 }
 return R(w)
}
