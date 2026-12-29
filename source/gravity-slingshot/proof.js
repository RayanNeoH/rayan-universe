global.Orbit=require('../../gravity-slingshot/orbit')
global.Dust=require('../../gravity-slingshot/dust')
const T=require('../../gravity-slingshot/track'),M=require('../../gravity-slingshot/measure'),ls=require('../../gravity-slingshot/routes'),assert=require('assert'),fs=require('fs')
const hints=JSON.parse(fs.readFileSync('../../gravity-slingshot/game.js','utf8').match(/const baseHints=(.*)/)[1])
let N=0,worst=0,energy=0,bad=0
for(let [i,l] of ls.entries()){
 function check(q){
  let m=M(l,q)
  if(m.bad){bad++;assert(!('gx' in m));return}
  let f=Orbit.field(l,q)
  worst=Math.max(worst,Math.hypot(m.gx-f.ax,m.gy-f.ay))
  energy=Math.max(energy,Math.abs(f.E-m.E))
  N++
 }
 for(const b of l.b)for(let t of [0,1.451,4.9,11]){
  let [x,y]=Orbit.pos(b,t);assert(M(l,{x,y,t}).bad)
  for(let X=0;X<=640;X+=40)for(let Y=0;Y<=640;Y+=40)check({x:X,y:Y,t,vx:0,vy:0})
 }
 for(const star of [false,true]){
  const [a,v]=star?Dust.targets[i].slice(2):hints[i],r=T.predict(l,i,a,v,star),q=Orbit.launch(l,a,v)
  for(const p of r.samples){
   while(q.t<p.t&&!q.end)Orbit.step(l,q)
   for(const k of ['x','y','vx','vy','t'])assert.strictEqual(q[k],p[k])
   check(p)
  }
 }
}
let symmetric={g:[0,0,1],b:[[10,0,2,100],[-10,0,2,100]]}
assert.strictEqual(M(symmetric,{x:0,y:0,t:0}).mag,0)
assert(worst<1e-8&&energy<1e-8)
let metrics={N,worst,energy,bad};console.log(metrics);fs.writeFileSync('proof.json',JSON.stringify(metrics))