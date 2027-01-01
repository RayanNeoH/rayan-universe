'use strict'
// Noh et al., rotary kinematics, Eqs. 1–4. d along x. MIT links in course.js.
// Lai ch.2, Preston. Absolute coefficient and pressure profile are illustrative.
const pi=Math.PI,rad=rpm=>rpm*pi/30, K=100e-9/(60*10000*.2*rad(60))
function speed(p,w,x,y){return Math.hypot((rad(w)-rad(p))*y,.2*rad(p)+(rad(p)-rad(w))*x)}
function rate(P,V){return K*P*1000*V*60e9} // kPa -> nm/min
function orbit(p,w,r,angle,t,n=256){
 if(!w||!t||!r||p===w)return speed(p,w,r*Math.cos(angle),r*Math.sin(angle))
 let turns=w*t/60,cycles=Math.trunc(turns),rest=turns-cycles
 // Composite 2-point Gauss rule. Even n.
 function mean(a,len){let s=0;for(let i=0;i<n;i++){let q=a+2*pi*len*(i-(i%2)+1+(i%2?1:-1)/Math.sqrt(3))/n;s+=speed(p,w,r*Math.cos(q),r*Math.sin(q))}return s/n}
 return (cycles*(cycles?mean(0,1):0)+rest*(rest?mean(angle,rest):0))/turns
}
// Two equal areas, mean removal 30 per increment; pressure contrast relaxes with height.
function stepPair(mode){
 let high=500,low=400
 for(let j=0;j<2;j++){let a=mode===2?(1-Math.sqrt(.2))*(high-low)/2:0
 if(mode){high-=30+a;low-=30-a}}
 return [high,low].map(x=>Math.round(x))
}
const center=rate(10,speed(60,60,0,0)),edge=rate(10,orbit(60,120,.15,0,60))
// Axisymmetric effective pressure. Raster indexes final lab position; integrate backward to its starting angle.
const defaults={p:60,w:120,P:10,e:100,t:60,H:300}
function at(o,f,a,mean){
 let {p,w,P,e,t,H}=o
 if(![p,w,P,e,t,H,f,a].every(Number.isFinite)||t<0||P<0||e<0||H<0||f<0||f>1)throw RangeError('检查单位与输入范围')
 let R=f*.15,v=speed(p,w,R*Math.cos(a),R*Math.sin(a)),press=P*(1+(e/100-1)*f*f)
 let avg=mean??orbit(p,w,R,a-rad(w)*t,t,96)
 let raw=rate(press,avg)*t/60
 return [press,v,rate(press,v),Math.max(0,H-raw),Math.min(H,raw),avg,raw]
}
// Precompute rotation at quadrature nodes once per wafer. Use dot product for speed magnitude.
function pathAverage(o){
 const turns=o.t*o.w/60,k=Math.trunc(turns),r=turns-k,A=.2*rad(o.p),B=rad(o.p-o.w)
 const nodes=new Float64Array(192)
 for(let j=0;j<96;j++){
  let a=2*pi*r*((j-j%2+1+(j%2?1:-1)/Math.sqrt(3))/96-1)
  nodes[2*j]=Math.cos(a);nodes[2*j+1]=Math.sin(a)
 }
 const full=new Map()
 return (f,a)=>{
 if(!turns||!B||!f)return undefined
 let id=Math.round(f*f*1e6)
 if(k&&!full.has(id))full.set(id,orbit(o.p,o.w,.15*f,0,60/Math.abs(o.w),96))
 let sum=0
 if(r){
 let b=B*.15*f,h=A*A+b*b,g=2*A*b*Math.cos(a),z=2*A*b*Math.sin(a)
 for(let j=0;j<192;j+=2)sum+=Math.sqrt(Math.max(0,h+g*nodes[j]-z*nodes[j+1]))
 }
 return (k*(full.get(id)||0)+r*sum/96)/turns
 }
}
function frame(o){
 let pix=[],sum=0,lo=Infinity,hi=-Infinity,end=false,avg=pathAverage(o)
 function point(f,a){return at(o,f,a,avg(f,a))}
 for(let y=-40;y<=40;y++)for(let x=-40;x<=40;x++){
 let f=Math.hypot(x,y)/40;if(f>1)continue
 let b=point(f,Math.atan2(y,x));pix.push([x,y,b]);sum+=b[4];lo=Math.min(lo,b[4]);hi=Math.max(hi,b[4]);if(b[3]===0)end=true
 }
 let mean=sum/pix.length
 return {pix,mean,nu:mean?(hi-lo)/(2*mean)*100:null,end,profile:Array.from({length:41},(_,k)=>point(k/40,0))}
}
// Steady, incompressible Newtonian film. y measured from stationary wall.
// mu u''=dp/dx, u(0)=0, u(h)=U. SI units.
function film(U,h,mu,dp,s){
 if(![U,h,mu,dp,s].every(Number.isFinite)||mu<=0||h<=0||s<0||s>1)throw RangeError('液膜范围')
 return {u:U*s-dp*h*h*s*(1-s)/(2*mu),tau:mu*U/h+dp*h*(s-.5),avg:U/2-dp*h*h/(12*mu)}
}
function survey(w,e=100){return [0,.5,1].map(f=>at({...defaults,w,e},f,0)[4])}