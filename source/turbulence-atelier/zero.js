const {Sea,defaults}=require('../../tide/core.js'),assert=require('assert'),fs=require('fs')
let worst=0,tests=[]
const near=(x,y)=>{const d=Math.abs(x-y);worst=Math.max(worst,d);assert(d<3e-12,[x,y])}
for(const model of ['NS','QG','SQG','B']){
 const opt={...defaults,model,preset:'blank',n:64},s=new Sea(opt)
 const p={x:.28,y:.61,r:.26,s:0,dye:.9}
 for(let i=0;i<5;i++)s.step()
 assert(s.snapshot().fields.every(a=>a.every(x=>x===0)))
 s.stamp(p)
 const start=s.norm()[2],ini=s.a[1].slice(),t0=s.t
 for(let i=0;i<20;i++)s.step()
 const d=s.snapshot().D
 assert(s.snapshot().fields[0].every(x=>x===0)&&d.E===0&&d.U===0&&d.Z===0&&d.V<start)
 for(let i=0;i<s.m;i++){
  const diff=Math.exp(-opt.kappa*s.k2[i]*(s.t-t0))
  for(let j=2*i;j<2*i+2;j++)assert(Math.abs(s.a[1][j]-ini[j]*diff)<2e-9)
 }
 const st=new Sea(opt)
 st.stamp({...p,s:1.15,dye:0})
 assert(st.norm()[0]>0&&st.norm()[2]===0)
 assert(model!=='B'||st.a[2].every(x=>x===0))
 const e=st.norm()[0]
 st.stamp({...p,s:-1.15,dye:0})
 assert(st.norm()[0]===0&&st.addE===0)
 st.stamp({...p,s:-1.15,dye:0})
 for(let j=0;j<15;j++)st.step()
 console.log(model,e,st.norm());assert(st.norm()[0]!==e&&st.norm()[2]===0&&st.snapshot().fields[1].every(x=>x===0))
 const y=new Sea({...opt,preset:'twin'})
 for(const a of [p,{...p,s:1.15},{...p,s:-2,dye:-.6},{...p,s:10,r:1,dye:5},{...p,s:-10,r:.08,dye:-5}]){
  const before=y.snapshot().D,first=y.a.map(t=>t.slice())
  y.stamp(a)
  const after=y.snapshot().D
  let E=0,Z=0,V=0
  for(let i=1;i<y.m;i++){
   const k=i%y.n,l=Math.floor(i/y.n),x=k>=32?k-64:k,z=l>=32?l-64:l
   const h=x*x+z*z,mask=Math.max(Math.abs(x),Math.abs(z))<64/3
   const val=mask?a.r**2/(2*Math.PI)*Math.exp(-h*a.r**2/2):0
   const phi=-2*Math.PI*(a.x*x+a.y*z)
   for(let j=0;j<2;j++){
    const at=i*2+j,g=val*(j?Math.sin(phi):Math.cos(phi)),da=g*a.s,dc=g*a.dye
    near(y.a[0][at]-first[0][at],da);near(y.a[1][at]-first[1][at],dc)
    const v=first[0][at]*da+da*da/2
    E+=v/(model==='SQG'?Math.sqrt(h):model==='QG'?h+opt.ld**-2:h)
    Z+=v;V+=first[1][at]*dc+dc*dc/2
   }
  }
  near(after.mean-before.mean,a.r**2*a.dye/(2*Math.PI))
  near(after.added-before.added,E);near(after.addedZ-before.addedZ,Z);near(after.addedV-before.addedV,V)
  for(let j=0;j<5;j++)y.step()
  assert(Number.isFinite(y.norm()[0]))
 }
 tests.push({model,initialV:start,finalV:d.V,U:d.U,E:e,reverseDelta:-e})
}
const presets=['blank','twin','gyre','jet','taylor'].map(preset=>new Sea({...defaults,preset}).norm())
assert(new Set(presets.map(x=>x[0])).size===5)
fs.writeFileSync('tmp/zero.json',JSON.stringify({tests,presets,worst},null,2));console.log(worst,presets)