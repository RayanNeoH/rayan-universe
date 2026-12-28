'use strict'
function measureAt(l,q){
 const {x,y,t}=q
 let gx=0,gy=0,phi=0,bad=false
 const parts=l.b.map((b,j)=>{
  const [X,Y]=Orbit.pos(b,t),dx=X-x,dy=Y-y,d=Math.hypot(dx,dy),mu=b[3],R=b[2]
  const data={i:j+1,X,Y,d,mu,R}
  if(d<=R){bad=true;return {...data,inside:true}}
  const mag=mu/(d*d),ax=mag*dx/d,ay=mag*dy/d
  gx+=ax;gy+=ay;phi-=mu/d
  return {...data,ax,ay,mag}
 })
 const m={x,y,t,parts,bad,d:Math.hypot(x-l.g[0],y-l.g[1])}
 if(bad)return m
 Object.assign(m,{gx,gy,mag:Math.hypot(gx,gy),phi})
 if(Number.isFinite(q.vx)&&Number.isFinite(q.vy)){
  const v=Math.hypot(q.vx,q.vy),K=v*v/2
  Object.assign(m,{v,K,E:K+phi,vx:q.vx,vy:q.vy})
 }
 return m
}
if(typeof module!=='undefined')module.exports=measureAt
