'use strict'
const Track=(()=>{
 const mag=Math.hypot
 function create(l,q){
  return {l,start:{...q},samples:[],gap:Infinity,miss:Infinity,at:0,dust:null}
 }
 function observe(r,q,x=q.x,y=q.y,t=q.t){
  const l=r.l
  function closest(a,b,X,Y){
   const u=X-a,w=Y-b,k=Math.max(0,Math.min(1,-(a*u+b*w)/(u*u+w*w||1)))
   return [mag(a+k*u,b+k*w),k]
  }
  const [X,Y]=l.g,[d,k]=closest(x-X,y-Y,q.x-X,q.y-Y)
  if(d<r.miss){r.miss=d;r.at=t+k*(q.t-t);r.point=[x+k*(q.x-x),y+k*(q.y-y)]}
  for(const [j,b] of l.b.entries()){
   const a=Orbit.pos(b,t),c=Orbit.pos(b,q.t),[z,h]=closest(x-a[0],y-a[1],q.x-c[0],q.y-c[1])
   if(z-b[2]-5<r.gap){r.gap=z-b[2]-5;r.body=j+1;r.peri=t+h*(q.t-t)}
  }
  if(Math.round(q.t*240)%8===0||q.end){
   const f=Orbit.field(l,q)
   r.samples.push({vx:q.vx,vy:q.vy,x:q.x,y:q.y,t:q.t,a:mag(f.ax,f.ay),v:mag(q.vx,q.vy),d:mag(q.x-X,q.y-Y)})
  }
  r.q=q
 }
 function predict(l,i,a,v,star){
  const q=Orbit.launch(l,a,v),r=create(l,q)
  observe(r,q)
  while(!q.end){
   const {x,y,t}=q;Orbit.step(l,q);observe(r,q,x,y,t)
   if(star&&r.dust===null&&Dust.crosses(i,x,y,q.x,q.y))r.dust=q.t
  }
  return r
 }
 return {create,observe,predict}
})()
if(typeof module!=='undefined')module.exports=Track
