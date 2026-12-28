'use strict'
// Flight plane: +x right, +y down. t in simulation units. Test particle.
const Orbit=(()=>{
 const dt=1/240,rad=Math.PI/180,dist=Math.hypot
 function ship(l,angle,speed){return {x:l.s[0],y:l.s[1],vx:speed*Math.cos(angle*rad),vy:-speed*Math.sin(angle*rad),t:0,end:'',miss:Infinity,near:Infinity}}
 function pos(b,t){
  if(!b[4])return b
  const a=b[5]+t*b[6]
  return [b[0]+b[4]*Math.cos(a),b[1]+b[4]*Math.sin(a)]
 }
 function field(l,s){
  let ax=0,ay=0,p=0
  for(const b of l.b){
   const u=pos(b,s.t),x=u[0]-s.x,y=u[1]-s.y,d=Math.sqrt(x*x+y*y)||1,g=b[3]/d
   ax+=g*x/(d*d);ay+=g*y/(d*d);p-=g
  }
  return {ax,ay,E:p+.5*(s.vx*s.vx+s.vy*s.vy)}
 }
 function segment(x,y,X,Y){
  let a=X-x,b=Y-y,k=Math.max(0,Math.min(1,-(a*x+b*y)/(a*a+b*b||1)))
  return dist(x+k*a,y+k*b)
 }
 function step(l,s,h=dt){
  if(s.end)return
  const {x,y,t}=s,f=field(l,s)
  s.vx+=f.ax*h/2;s.vy+=f.ay*h/2
  s.x+=h*s.vx;s.y+=h*s.vy;s.t+=h
  const u=field(l,s)
  s.vx+=u.ax*h/2;s.vy+=u.ay*h/2
  for(const b of l.b){
   const a=pos(b,t),c=pos(b,s.t),d=segment(x-a[0],y-a[1],s.x-c[0],s.y-c[1])
   if(b[4])s.near=Math.min(d,s.near)
   if(d<=b[2]+5){s.end='impact';return}
  }
  const [X,Y,r]=l.g,d=segment(x-X,y-Y,s.x-X,s.y-Y)
  s.miss=Math.min(s.miss,d)
  if(l.turn&&s.x>=l.turn)s.turn=true
  if(d<=r&&(!l.turn||s.turn)&&(!l.boost||s.near<105&&u.E-s.E0-s.burn>l.boost)){
   // Magnetic capture. Alignment is the perpendicular miss of incoming velocity.
   s.offset=Math.abs((s.x-X)*s.vy-(s.y-Y)*s.vx)/dist(s.vx,s.vy)
   s.end='win'
  }else if(Math.min(s.x,s.y,640-s.x,640-s.y)<0)s.end='out'
  else if(s.t>=12)s.end='late'
 }
 function launch(l,a,v){const s=ship(l,a,v);s.E0=field(l,s).E;s.burn=0;return s}
 return {step,launch,field,pos,dt}
})()
if(typeof module!=='undefined')module.exports=Orbit