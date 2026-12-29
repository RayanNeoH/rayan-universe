'use strict'
const fs=require('fs'),assert=require('node:assert/strict')
const {Sea,FFT,safeOptions,defaults}=require('../../tide/core.js')
const records=[]
const max=a=>a.reduce((s,x)=>Math.max(s,Math.abs(x)),0)
const check=(title,error,limit)=>{records.push({title,error,limit});assert.ok(Number.isFinite(error)&&error<=limit,title+' '+error)}
const equal=(a,b)=>max(a.map((x,i)=>x-b[i]))
const single=(s,j=0,k=3,l=2,A=1)=>{
 const u=(l+s.n)%s.n*s.n+(k+s.n)%s.n
 s.a[j][2*u]=A/2;s.a[j][2*s.mirror[u]]=A/2
}
function run(s,t,dt=.03){
 while(t-s.t>1e-12)s.step(Math.min(dt,t-s.t))
 return s.snapshot().D
}
const sample={x:.19,y:.76,r:.34,s:1.4,dye:1.9}
const study=[]
for(const model of ['NS','QG','SQG','B']){
 const init={model,n:64,preset:'blank'}
 const zero=new Sea(init)
 check(model+' zero',run(zero,.4).E,0)
 const exact=new Sea({...init,nu:.004,alpha:0,kappa:.004,beta:1.7,N:2})
 single(exact);single(exact,1)
 if(model==='B')single(exact,2,3,2,-2/Math.sqrt(13))
 const i=2*(2*64+3)
 const rate=model==='QG'?3*1.7/(13+1/defaults.ld**2):model==='B'?-2*3/Math.sqrt(13):0
 run(exact,1,.004)
 const val=.5*Math.exp(-.004*13)
 check(model+' Fourier k=(3,2) at t=1',Math.hypot(exact.a[0][i]-val*Math.cos(rate),exact.a[0][i+1]-val*Math.sin(rate)),2e-8)
 check(model+' passive single mode',Math.abs(exact.a[1][i]-val)+Math.abs(exact.a[1][i+1]),2e-10)
 if(model==='B')check('B wave buoyancy',Math.abs(exact.a[2][i]+2*exact.a[0][i]/Math.sqrt(13)),2e-12)
 const inv=new Sea({model,n:64,nu:0,alpha:0,kappa:0})
 const a=inv.snapshot().D,r=run(inv,.3,.003)
 check(model+' Parseval',r.parseval,1e-12)
 check(model+' nonlinear sum',Math.max(Math.abs(r.tE),Math.abs(r.tZ)),1e-12)
 check(model+' invariant 1 drift',Math.abs(r.E/a.E-1),2e-6)
 if(model!=='B')check(model+' invariant 2 drift',Math.abs(r.Z/a.Z-1),2e-6)
 check(model+' tracer variance drift',Math.abs(r.V/a.V-1),1e-5)
 const trial=new Sea({model,n:64})
 trial.stamp(sample);run(trial,.15,.004);trial.stamp({...sample,x:.43,s:-1})
 const d=run(trial,.38,.004)
 check(model+' budget incl impulses',Math.abs(d.residual),8e-8)
 check(model+' Z budget incl conversion',Math.abs(d.residualZ),8e-7)
 check(model+' maximum CFL',d.peak,.75)
 check(model+' masked modes',max(trial.a[0].filter((_,j)=>!trial.k2[j>>1])),0)
 check(model+' V budget incl impulses',Math.abs(d.residualV),1e-6)
 check(model+' V nonlinear sum',Math.abs(d.tC),1e-11)
 const front=trial.snapshot().fields[6]
 check(model+' dye dissipation spectral vs physical',Math.abs(d.diffC-trial.cfg.kappa*front.reduce((s,x)=>s+x*x,0)/trial.m),1e-8)
 const ref=new Sea({model,n:32})
 ref.stamp(sample);run(ref,.05,.002)
 const rd=ref.snapshot().D
 fs.writeFileSync('tmp/'+model+'.json',JSON.stringify({cfg:ref.cfg,a:ref.a.map(v=>Array.from(v)),nl:ref.nl.map(v=>Array.from(v)),rhs:ref.r.map(v=>Array.from(v)),E:rd.E,Z:rd.Z,te:Array.from(rd.te),tz:Array.from(rd.tz),pe:Array.from(rd.pe),pz:Array.from(rd.pz),tc:Array.from(rd.tcs),pc:Array.from(rd.pcs),grad:Array.from(ref.snapshot().fields[6])}))
}
const alias=new Sea({n:32,preset:'blank'})
single(alias,0,9,1);single(alias,1,10,1)
alias.rhs(alias.a)
check('forbidden sum 19 aliases to -13',Math.abs(alias.nl[1][(2*32+19)*2]),0)
assert(max(alias.nl[1])>1e-5)
const b=new Sea({model:'B',n:64,preset:'blank',nu:0,kappa:0,alpha:0})
single(b);const b0=b.norm()[0],b1=run(b,.18,.002)
check('B conversion sign',b1.conv<0&&b1.KE<b0&&b1.APE>0?0:1,0)
for(const n of [32,64,128])for(const s of [-2,0,2])for(const dt of [.006,.003]){
 const v=new Sea({n,preset:'blank'})
 single(v);v.e0=v.norm()[0];v.z0=v.norm()[1]
 v.stamp({...sample,s})
 const d=run(v,.15,dt)
 study.push({n,s,dt,E:d.E,Z:d.Z,residual:d.residual,cfl:d.peak})
}
for(const n of [32,64,128]){
 const rows=study.filter(d=>d.n===n&&d.s===2)
 check('dt comparison n='+n,Math.abs(rows[0].E-rows[1].E),1e-8)
}
check('grid convergence 64 vs 128, sigma=.34',Math.abs(study[11].E-study[17].E),1e-8)
const pos=new Sea({preset:'blank',n:64}),neg=new Sea({preset:'blank',n:64})
pos.stamp(sample);neg.stamp({...sample,s:-sample.s})
check('signed impulse symmetry',max(pos.a[0].map((v,i)=>v+neg.a[0][i])),0)
check('mean of active anomaly',pos.a[0][0],0)
assert.throws(()=>safeOptions({...defaults,N:NaN}))
assert.throws(()=>pos.stamp({...sample,x:Infinity}))
// Pure shear u(y)=sin(y): particles translate horizontally; velocity is stationary.
const shear=new Sea({n:64,preset:'blank',nu:0,kappa:0,alpha:0})
single(shear,0,0,1,-1)
const base=new Float64Array(shear.threads)
run(shear,1,.015)
let dxErr=0,dyErr=0
for(let i=0;i<base.length;i+=2){
 const x=base[i],y=base[i+1],dx=shear.threads[i]-x-Math.sin(2*Math.PI*y)/(2*Math.PI)
 dxErr=Math.max(dxErr,Math.abs(dx-Math.round(dx)))
 dyErr=Math.max(dyErr,Math.abs(shear.threads[i+1]-y))
}
check('material line horizontal displacement vs exact shear',dxErr,.0002)
check('material line transverse displacement',dyErr,2e-13)
fs.writeFileSync('tmp/verification.json',JSON.stringify({records,study},null,2))
console.log('passed',records.length, 'checks',study.length,'comparisons')
