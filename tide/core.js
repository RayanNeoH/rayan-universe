function oceanKernel(){
'use strict'
// Interleaved, full-complex spectra. Forward carries the entire 1/N² normalization.
const PI=Math.PI,T=2*PI
const made=n=>new Float64Array(n)
class FFT {
 constructor(n){
  this.n=n;this.rev=new Uint16Array(n);this.cos=made(n);this.sin=made(n)
  for(let i=0;i<n;i++){
   this.rev[i]=(this.rev[i>>1]>>1)|((i&1)*(n>>1))
   this.cos[i]=Math.cos(T*i/n);this.sin[i]=Math.sin(T*i/n)
  }
 }
 run(a,inverse=false){
  const {n,rev,cos,sin}=this
  for(let step=2;step<=2*n;step*=n){
   const gap=step===2?n*2:2
   for(let base=0;base<n*gap;base+=gap){
    for(let k=1;k<n;k++)if(rev[k]>k){
     const i=base+k*step,j=base+rev[k]*step,x=a[i],y=a[i+1]
     a[i]=a[j];a[i+1]=a[j+1];a[j]=x;a[j+1]=y
    }
    for(let m=1;m<n;m*=2){
     const skip=n/(2*m),span=m*step
     for(let p=base;p<base+step*n;p+=span*2){
      for(let i=p,j=p+span,h=0;i<p+span;i+=step,j+=step,h+=skip){
       const r=cos[h],s=inverse?sin[h]:-sin[h]
       const x=r*a[j]-s*a[j+1],y=s*a[j]+r*a[j+1]
       a[j]=a[i]-x;a[j+1]=a[i+1]-y;a[i]+=x;a[i+1]+=y
      }
     }
    }
   }
  }
  if(!inverse)for(let j=0;j<a.length;j++)a[j]/=n*n
  return a
 }
}
function rng(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
const defaults={model:'NS',n:128,seed:729,preset:'twin',nu:.0016,alpha:.018,kappa:.001,ld:.72,beta:1.4,N:3,limit:.045}
class Sea {
 constructor(opt={}){
  const cfg=this.cfg={...defaults,...opt}
  const {n,model,ld}=cfg
  if(![16,32,64,128,256].includes(n)||!['NS','QG','SQG','B'].includes(model))throw Error('Unsupported grid or model')
  for(const k of ['nu','alpha','kappa','ld','beta','N','limit','seed'])if(!Number.isFinite(cfg[k])||cfg[k]<0)throw Error('Invalid coefficient')
  if(ld<.05||cfg.N<.05||cfg.limit<=0)throw Error('Invalid scale')
  this.bouss=model==='B'
  this.n=n;this.m=n*n;this.K=Math.floor((n-1)/3);this.fft=new FFT(n)
  this.t=this.steps=this.cfl=this.dt=this.maxrate=this.wave=0
  this.addV=this.lossV=this.addE=this.addZ=this.lossE=this.lossZ=this.peakCFL=0
  this.shells=Math.ceil(this.K*Math.SQRT2)+1
  this.dim=this.bouss?3:2
  const vec=()=>Array.from({length:this.dim},()=>made(2*this.m))
  this.a=vec();this.tmp=vec();this.r=vec();this.nl=vec()
  for(const name of ['uv','d','dc','pair','aux'])this[name]=made(2*this.m)
  for(const name of ['kx','ky','k2','inv','bin','mirror'])this[name]=made(this.m)
  let modes=[]
  for(let i=0;i<this.m;i++){
   const x=i%n,y=(i/n)|0,k=x<n/2?x:x-n,l=y<n/2?y:y-n,h=k*k+l*l
   this.mirror[i]=((n-y)%n)*n+(n-x)%n
   if(h===0||Math.max(Math.abs(k),Math.abs(l))>this.K)continue
   this.kx[i]=k;this.ky[i]=l;this.k2[i]=h;this.bin[i]=Math.ceil(Math.sqrt(h))
   this.inv[i]=1/(model==='SQG'?Math.sqrt(h):h+(model==='QG'?1/(ld*ld):0))
   if(model==='QG')this.wave=Math.max(this.wave,Math.abs(cfg.beta*k*this.inv[i]))
   modes.push(i)
  }
  if(this.bouss)this.wave=cfg.N
  this.ids=Int32Array.from(modes)
  this.initial();this.initLines()
  const b=this.norm();this.e0=b[0];this.z0=b[1];this.v0=b[2]
 }
 initial(){
  const {n,cfg,a,fft,m}=this,{model,preset}=cfg,R=rng(cfg.seed)
  if(preset==='blank')return
  const f=made(2*m),c=made(2*m),b=made(2*m)
  let spots=[]
  for(let j=0;j<26;j++)spots.push([R()*T,R()*T,.14+.4*R(),(R()>.5?1:-1)*(1+2.2*R())])
  for(let j=0;j<m;j++){
   const x=j%n*T/n,y=(j/n|0)*T/n
   let w=0,ink=0
   if(preset==='taylor'){
    w=-2*Math.sin(x)*Math.sin(y);ink=Math.cos(2*x)*Math.cos(y)
   }else if(preset==='rossby'){
    w=Math.cos(3*x+2*y);ink=.6*Math.sin(4*y)
   }else if(preset==='fronts'){
    w=4*Math.tanh(4*Math.sin(y+.18*Math.cos(3*x)));ink=Math.cos(3*y)
   }else if(preset==='wave'){
    w=Math.cos(3*x+2*y);b[2*j]=-cfg.N/Math.sqrt(13)*w
    ink=.6*Math.sin(4*y)
   }else if(preset==='jet'){
    w=3*Math.cos(3*y+.25*Math.sin(2*x))+.33*Math.sin(5*x+4*y)+.24*Math.cos(4*x-6*y)
    ink=Math.tanh(3*Math.sin(3*y+.33*Math.cos(4*x)))+.22*Math.cos(17*y)
   }else{
    let phase=0
    for(const [xx,yy,s,z] of spots){
     const dx=x-xx-T*Math.round((x-xx)/T),dy=y-yy-T*Math.round((y-yy)/T)
     const blob=Math.exp(-(dx*dx+dy*dy)/(2*s*s))
     w+=z*blob;phase+=1.8*z*blob
    }
    w+=.54*Math.sin(2*x+3*y)+.43*Math.cos(x-4*y)
    const u=3*y+1.4*Math.cos(2*x)+phase,v=2*x-y+.8*Math.sin(3*y)+.86*phase
    ink=.76*Math.sin(u)+.45*Math.cos(v)+.22*Math.sin(2*u+v)+.12*Math.cos(3*v)
    // A twisted tracer initial condition, advected thereafter with no procedural animation.
    if(preset==='twin'){
     let X=x,Y=y
     w*=.48
     for(const [cx,cy,strength,s] of [[2.21,3.99,1,.98],[4.57,2.06,-1,.81],[.75,.94,-1,.4]]){
      const dx=X-cx-T*Math.round((X-cx)/T),dy=Y-cy-T*Math.round((Y-cy)/T)
      const d=(dx*dx+dy*dy)/(s*s)
      const angle=-strength*6.3*Math.exp(-d*.49)*Math.max(0,1-(d/9)**3)**2
      X+=dx*(Math.cos(angle)-1)-dy*Math.sin(angle);Y+=dy*(Math.cos(angle)-1)+dx*Math.sin(angle)
      w+=strength*3.7*Math.exp(-1.47*d)
     }
     const a=3*Y-X+.96*Math.sin(2*X+Y)+phase*.28
     const b=X+Y+.81*Math.cos(3*Y-X)
     ink=.76*Math.cos(a)+.39*Math.sin(2*b)+.2*Math.sin(3*a-b)+.14*Math.cos(6*Y)+.15*Math.sin(phase)
    }
   }
   f[2*j]=w*(model==='SQG'?.18:1)
   c[2*j]=ink
  }
  fft.run(f);fft.run(c);if(this.bouss)fft.run(b)
  for(const i of this.ids)for(let j=i*2;j<=i*2+1;j++){
   a[0][j]=f[j];a[1][j]=c[j];if(this.bouss)a[2][j]=b[j]
  }
  a[1][0]=c[0]
 }
 // Exact Fourier coefficients of a periodized Gaussian impulse. Active mean stays zero.
 stamp({x,y,r,s,dye}){
  if(![x,y,r,s,dye].every(Number.isFinite)||x<0||x>1||y<0||y>1||r<.08||r>1||Math.abs(s)>10||Math.abs(dye)>5)throw Error('Invalid impulse')
  const before=this.norm(),[q,c]=this.a,f=r*r/T
  c[0]+=f*dye
  for(const i of this.ids){
   const j=2*i,z=-T*(this.kx[i]*x+this.ky[i]*y),v=f*Math.exp(-.5*r*r*this.k2[i])
   const l=v*Math.cos(z),h=v*Math.sin(z)
   q[j]+=l*s;q[j+1]+=h*s;c[j]+=l*dye;c[j+1]+=h*dye
  }
  const after=this.norm()
  this.addE+=after[0]-before[0];this.addZ+=after[1]-before[1];this.addV+=after[2]-before[2]
 }
 norm(){
  let E=0,Z=0,V=0
  const [q,c,b]=this.a
  for(const i of this.ids){
   const j=i*2,u=(q[j]*q[j]+q[j+1]*q[j+1])*.5
   V+=.5*(c[j]**2+c[j+1]**2)
   E+=u*this.inv[i]+(b ? .5*(b[j]**2+b[j+1]**2)/this.cfg.N**2:0)
   Z+=u
  }
  return [E,Z,V]
 }
 // Two real inverses in one complex transform: ux + i uy, fx + i fy.
 grad(a,out,velocity=false){
  const {kx,ky,inv,ids}=this
  out.fill(0)
  for(let t=0;t<ids.length;t++){
   const i=ids[t],j=2*i,x=velocity?ky[i]*inv[i]:kx[i],y=velocity?-kx[i]*inv[i]:ky[i]
   out[j]=-x*a[j+1]-y*a[j];out[j+1]=x*a[j]-y*a[j+1]
  }
  this.fft.run(out,true)
 }
 adv(a,b,n1,n2){
  const {m,uv,d,dc,pair,fft,ids,mirror}=this
  this.grad(a,d);if(b)this.grad(b,dc)
  for(let j=0;j<2*m;j+=2){
   pair[j]=-uv[j]*d[j]-uv[j+1]*d[j+1]
   pair[j+1]=b?-uv[j]*dc[j]-uv[j+1]*dc[j+1]:0
  }
  fft.run(pair)
  for(let t=0;t<ids.length;t++){
   const i=ids[t],j=2*i,l=2*mirror[i]
   n1[j]=(pair[j]+pair[l])*.5;n1[j+1]=(pair[j+1]-pair[l+1])*.5
   if(b){n2[j]=(pair[j+1]+pair[l+1])*.5;n2[j+1]=(pair[l]-pair[j])*.5}
  }
 }
 rhs(a){
  const {uv,m,cfg,ids,kx,k2,inv,nl,r}=this,[q,c,b]=a
  this.grad(q,uv,true)
  let umax=0
  for(let j=0;j<2*m;j+=2)umax=Math.max(umax,Math.abs(uv[j])+Math.abs(uv[j+1]))
  this.umax=umax
  this.adv(q,c,nl[0],nl[1]);if(b)this.adv(b,null,nl[2],null)
  const beta=cfg.model==='QG'?cfg.beta:0
  let loss=0,zloss=0,vloss=0
  for(let t=0;t<ids.length;t++){
   const i=ids[t],h=k2[i],v=inv[i],l=cfg.nu*h+cfg.alpha,k=kx[i]
   for(let j=2*i;j<=2*i+1;j++){
    const o=j^1,sg=(j&1)?1:-1
    r[0][j]=nl[0][j]-l*q[j]+sg*k*(beta*v*q[o]+(b?b[o]:0))
    r[1][j]=nl[1][j]-cfg.kappa*h*c[j]
    vloss+=cfg.kappa*h*c[j]*c[j]
    loss+=l*v*q[j]*q[j];zloss+=l*q[j]*q[j]
    if(b){
     r[2][j]=nl[2][j]-cfg.kappa*h*b[j]+sg*k*cfg.N*cfg.N*v*q[o]
     loss+=cfg.kappa*h*b[j]*b[j]/(cfg.N*cfg.N)
     zloss-=sg*k*q[j]*b[o]
    }
   }
  }
  this.rate=this.K*umax+this.wave+2*this.K**2*Math.max(cfg.nu,cfg.kappa)+cfg.alpha
  this.diss=loss;this.dissZ=zloss;this.dissV=vloss
 }

 // Passive material lines. Unwrap during an SSP step to avoid averaging across a seam.
 initLines(){
  const cols=192,rows=56
  this.threads=made(2*cols*rows);this.interim=made(this.threads.length)
  for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
   const j=2*(row*cols+col),x=col/cols,y=(row+.5)/rows
   this.threads[j]=x
   this.threads[j+1]=y
  }
 }
 carryLines(stage,dt,f){
  const {n,uv,threads,interim}=this,mask=n-1
  const v=stage?interim:threads,target=stage===2?threads:interim
  for(let j=0;j<v.length;j+=2){
   const x=v[j]*n,y=v[j+1]*n,i=Math.floor(x),l=Math.floor(y),a=x-i,b=y-l
   const r=(l&mask)*n,t=((l+1)&mask)*n,p=i&mask,q=(i+1)&mask
   for(let k=0;k<2;k++){
    const u=(1-b)*((1-a)*uv[2*(r+p)+k]+a*uv[2*(r+q)+k])+b*((1-a)*uv[2*(t+p)+k]+a*uv[2*(t+q)+k])
    const pos=(1-f)*threads[j+k]+f*(v[j+k]+u*dt/T)
    target[j+k]=stage===2?pos-Math.floor(pos):pos
   }
  }
 }

 step(cap=this.cfg.limit){
  const {a,tmp,r,dim}=this
  let dt=cap,loss=0,zloss=0,vloss=0,rate=0
  for(let stage=0;stage<3;stage++){
   const src=stage===0?a:tmp
   this.rhs(src)
   if(!stage)dt=Math.min(cap,.69/Math.max(1e-9,this.rate))
   rate=Math.max(rate,this.rate)
   const w=stage===2?2/3:1/6
   loss+=w*this.diss;zloss+=w*this.dissZ;vloss+=w*this.dissV
   const f=stage===0?1:stage===1?.25:2/3
   this.carryLines(stage,dt,f)
   for(let j=0;j<dim;j++){
    const orig=a[j],v=src[j],d=r[j],dest=stage===2?a[j]:tmp[j]
    for(let i=0;i<v.length;i++)dest[i]=(1-f)*orig[i]+f*(v[i]+dt*d[i])
   }
  }
  if(!Number.isFinite(rate)||dt<=0||rate*dt>1.4)throw Error('CFL limit')
  this.lossE+=loss*dt;this.lossZ+=zloss*dt;this.lossV+=vloss*dt
  this.cfl=rate*dt;this.peakCFL=Math.max(this.peakCFL,this.cfl)
  this.t+=dt;this.steps++;this.dt=dt
 }
 // Shell n covers n-1 < |k| <= n. QG and SQG use the inversion weight.
 snapshot(){
  this.rhs(this.a)
  const {cfg,n,m,K,ids,kx,k2,inv,bin,uv,fft,pair,nl}=this,[q,c,b]=this.a
  const arrays=Array.from({length:10},()=>made(this.shells))
  const [e,z,te,tz,pe,pz,cs,kin,tcs,pcs]=arrays
  const fields=Array.from({length:8},()=>new Float32Array(m))
  const [scalar,dye,u,v,vort,buoy,front]=fields
  const D={e,z,te,tz,pe,pz,cs,kin,tcs,pcs,E:0,Z:0,V:0,U:0,KE:0,APE:0,conv:0,visc:0,drag:0,thermal:0,tail:0,zVisc:0,zSource:0}
  const ns=cfg.N**2
  let tE=0,tZ=0,tC=0
  for(const i of ids){
   const h=k2[i],l=bin[i],w=inv[i]
   for(let j=2*i;j<2*i+2;j++){
    const sq=q[j]*q[j]*.5,ke=h*w*w*sq,ape=b ? .5*b[j]**2/ns:0
    const S=sq*w+ape,A=q[j]*nl[0][j],B=A*w+(b?b[j]*nl[2][j]/ns:0)
    kin[l]+=ke;e[l]+=S;z[l]+=sq;te[l]+=B;tz[l]+=A;cs[l]+=.5*c[j]*c[j]
    tcs[l]+=c[j]*nl[1][j];D.zVisc+=2*cfg.nu*h*sq
    if(b)D.zSource+=q[j]*((j&1)?1:-1)*kx[i]*b[j^1]
    D.E+=S;D.Z+=sq;D.KE+=ke;D.APE+=ape;D.V+=.5*c[j]*c[j]
    D.visc+=2*cfg.nu*h*w*sq;D.drag+=2*cfg.alpha*w*sq;D.thermal+=2*cfg.kappa*h*ape
    if(b)D.conv+=q[j]*w*((j&1)?1:-1)*kx[i]*b[j^1]
    if(h>K*K)D.tail+=S
   }
  }
  for(let j=1;j<e.length;j++){tE+=te[j];tZ+=tz[j];pe[j]=-tE;pz[j]=-tZ;tC+=tcs[j];pcs[j]=-tC}
  pair.fill(0)
  for(let j=0;j<2*m;j+=2){
   pair[j]=q[j]-c[j+1];pair[j+1]=q[j+1]+c[j]
  }
  fft.run(pair,true)
  let ke=0,zz=0,dc=0
  for(let i=0;i<m;i++){
   const j=2*i
   front[i]=Math.sqrt(this.dc[j]**2+this.dc[j+1]**2)
   scalar[i]=pair[j];dye[i]=pair[j+1];u[i]=uv[j];v[i]=uv[j+1]
   ke+=.5*(uv[j]**2+uv[j+1]**2)/m;zz+=.5*pair[j]**2/m;dc+=.5*(pair[j+1]-c[0])**2/m
   pair[j]=q[j]*k2[i]*inv[i]-(b?b[j+1]:0);pair[j+1]=q[j+1]*k2[i]*inv[i]+(b?b[j]:0)
  }
  fft.run(pair,true)
  for(let i=0;i<m;i++){vort[i]=pair[2*i];buoy[i]=b?pair[2*i+1]:0}
  // Read-only streamfunction diagnostic from the same active Fourier field.
  for(let i=0;i<m;i++){pair[2*i]=-q[2*i]*inv[i];pair[2*i+1]=-q[2*i+1]*inv[i]}
  fft.run(pair,true)
  for(let i=0;i<m;i++)fields[7][i]=pair[2*i]
  Object.assign(D,{U:Math.sqrt(2*D.KE),tE,tZ,tC,diffC:this.dissV,addedV:this.addV,lostV:this.lossV,residualV:D.V-this.v0-this.addV+this.lossV,parseval:Math.max(Math.abs(ke-D.KE),Math.abs(zz-D.Z),Math.abs(dc-D.V)),
   added:this.addE,addedZ:this.addZ,lost:this.lossE,residual:D.E-this.e0-this.addE+this.lossE,
   residualZ:D.Z-this.z0-this.addZ+this.lossZ,mean:c[0],dt:this.dt,cfl:this.cfl,peak:this.peakCFL,
   t:this.t,steps:this.steps,n,K})
  return {cfg:{...cfg},D,fields,threads:Float32Array.from(this.threads)}
 }
}
function runEvents(state,records){
 for(const rec of records)state.stamp(rec)
}
function safeOptions(opts){
 if(!opts||![64,128,256].includes(opts.n)||!['NS','QG','SQG','B'].includes(opts.model)||!['blank','gyre','jet','wave','taylor','rossby','fronts','twin'].includes(opts.preset))throw Error('实验设置不合法')
 const v={}
 for(const k of ['model','n','preset'])v[k]=opts[k]
 for(const [k,lo,hi] of [['nu',0,.02],['kappa',0,.02],['ld',.15,4],['N',.2,15],['alpha',0,.3],['beta',0,8],['limit',.002,.06],['seed',0,4294967295]]){
  if(!Number.isFinite(opts[k])||opts[k]<lo||opts[k]>hi)throw Error('参数超出范围')
  v[k]=opts[k]
 }
 if(({taylor:'NS',rossby:'QG',fronts:'SQG'})[v.preset]&&({taylor:'NS',rossby:'QG',fronts:'SQG'})[v.preset]!==v.model)throw Error('初态与模型不匹配')
 if(!Number.isInteger(v.seed)||v.preset==='wave'&&v.model!=='B')throw Error('无效种子或波动模型')
 return v
}
const Ocean={Sea,FFT,rng,defaults,safeOptions,runEvents}
if(typeof module!=='undefined')module.exports=Ocean
if(typeof WorkerGlobalScope!=='undefined'&&self instanceof WorkerGlobalScope){
 let state
 self.onmessage=({data})=>{
  try{
   if(data.park){self.postMessage({park:state});return}
   if(data.resume){
    state=Object.setPrototypeOf(data.resume,Sea.prototype)
    Object.setPrototypeOf(state.fft,FFT.prototype)
   }
   if(data.clone){self.postMessage({clone:state.a,threads:state.threads});return}
   if(data.init)state=new Sea(safeOptions(data.init))
   if(data.events)runEvents(state,data.events)
   for(let i=0;i<data.count;i++)state.step()
   const snap=state.snapshot()
   self.postMessage(snap,snap.fields.map(x=>x.buffer).concat(snap.threads.buffer))
  }catch(error){self.postMessage({error:String(error.message)})}
 }
}

return Ocean
}
const Ocean=oceanKernel()
