'use strict'
const Palettes=[
 ['海松',['071724','073548','09535e','147a77','7bb9a2','e4e6be','f7ce8b','e26d38','7d2c39']],
 ['群青',['080d30','101951','143b88','386ab1','89bcdf','dce5e0','fce6a6','d79b32','fcf3ca']],
 ['胭脂',['261632','572344','993653','da5d53','f7a268','ffe3b0','feecca','92c0a7','285d65']],
 ['玄墨',['0c1c21','324046','546162','8b9893','b9bfaf','dbd9c8','e9e5d4','faf5eb','bab0a0']],
 ['绛雪',['132e62','1b558e','469ec7','a6d3d3','f6f1dd','f5c48c','e47749','b83c32','611737']],
 ['藻光',['030a1e','071630','0a2042','123254','064652','146451','3e985c','b6de77','f4ffcb']]
]
const Views={psi:'流函数 ψ',dye:'被动染料',thread:'漂流刻线',front:'染料梯度',vort:'相对涡量',speed:'速度大小',stream:'瞬时流线',scalar:'活跃量',buoy:'浮力'}
const Models={NS:'2D NS',QG:'1 层 QG',SQG:'SQG',B:'Boussinesq'}
const symbols={NS:'ω',QG:'q',SQG:'θ',B:'ω'}
const bound=(v,a,b)=>Math.max(a,Math.min(v,b))
const $=q=>document.querySelector(q)
function num(x,n=3){return !Number.isFinite(x)?'—':x===0?'0':Math.abs(x)<.001||Math.abs(x)>=1e4?x.toExponential(2):+x.toPrecision(n)+''}
const ramp=i=>'linear-gradient(90deg,'+Palettes[i][1].map(x=>'#'+x).join(',')+')'
function tableFor([,colors]){
 const table=new Uint8ClampedArray(4096*3)
 for(let i=0;i<4096;i++){
  const x=i/4095*(colors.length-1),k=Math.min(colors.length-2,Math.floor(x)),f=x-k
  for(let c=0;c<3;c++){
   const a=parseInt(colors[k].slice(2*c,2*c+2),16),b=parseInt(colors[k+1].slice(2*c,2*c+2),16)
   table[3*i+c]=a+(b-a)*f
  }
 }
 return table
}
const gradients=Palettes.map(tableFor)
function rangeOf(s,field){
 const [a,c,u,v,w,b,front]=s.fields
 const speed=field==='speed'||field==='stream'
 const data=speed?u.map((x,i)=>Math.hypot(x,v[i])):({dye:c,thread:c,front,psi:s.fields[7],vort:w,scalar:a,buoy:b})[field]
 const symbol=speed?'|u|':({dye:'C',thread:'C',psi:'ψ',front:'|∇C|',vort:'ω',scalar:symbols[s.cfg.model],buoy:'b'})[field]
 let lo=Infinity,hi=-Infinity
 for(let i=0;i<data.length;i++){lo=Math.min(lo,data[i]);hi=Math.max(hi,data[i])}
 if(field==='dye'||field==='thread'){
  if(hi-lo<1e-7){lo-=1;hi+=1}
 }else{
  hi=Math.max(1e-6,Math.abs(lo),Math.abs(hi));lo=speed||field==='front'?0:-hi
 }
 return {data,lo,hi,symbol}
}
function cubic(x,a,b,c,d){return b+.5*x*((c-a)+x*((2*a-5*b+4*c-d)+x*(3*b-3*c+d-a)))}
function tile(ctx,s,field,palette,x0,y0,width,artistic=true){
 const {data,lo,hi,symbol}=rangeOf(s,field)
 const n=s.D.n,m=n-1,img=ctx.createImageData(width,width),out=img.data
 const table=gradients[palette],row=new Float64Array(n)
 const order=field==='dye'&&artistic&&hi-lo>1e-6&&s.D.V>1e-13
 const bloom=order&&palette===5
 const factor=4095/(hi-lo)
 const outCoord=(i)=>((i+.5)/width*n)
 const lines=new Float32Array(4096)
 for(let i=0;i<4096;i++){
  const z=i/4095
  lines[i]=order?Math.pow(.5+.5*Math.cos(z*161),14)*22+Math.sin(z*49)*6:0
 }
 // Subtle combs of ink along C levels. No physical spectrum uses this texture.
 const floatInk=new Float32Array(8192)
 if(bloom){
  const noise=Ocean.rng(39343)
  for(let i=0;i<floatInk.length;i++){
   const x=i*.001
   floatInk[i]=Math.pow(.5+.5*Math.sin(54*x+.8*Math.sin(23*x)),7)*35+Math.pow(.5+.5*Math.sin(110*x+Math.cos(77*x)),15)*81+Math.pow(.5+.5*Math.cos(167*x),18)*59+12*noise()
  }
 }
 let idx=0,seed=8741
 for(let y=0;y<width;y++){
  const fy=n-outCoord(y),iy=fy|0,r=fy-iy
  const a=((iy-1)&m)*n,b=(iy&m)*n,c=((iy+1)&m)*n,d=((iy+2)&m)*n
  for(let j=0;j<n;j++)row[j]=cubic(r,data[a+j],data[b+j],data[c+j],data[d+j])
  for(let x=0;x<width;x++){
   const fx=outCoord(x),j=fx|0
   const value=cubic(fx-j,row[(j-1)&m],row[j],row[(j+1)&m],row[(j+2)&m])
   const h=Math.max(0,Math.min(4095,(value-lo)*factor))|0,p=3*h
   seed=Math.imul(seed,1664525)+1013904223|0
   if(bloom){
    const off=(seed>>22)*.011
    const t=h+1212+Math.round(.45*off)
    const v=floatInk[t]*(.31+.42*Math.abs(seed/2147483648))
    out[idx++]=table[p]+.7*v+off;out[idx++]=table[p+1]+1.15*v+off;out[idx++]=table[p+2]+1.25*v+off;out[idx++]=255
    continue
   }
   const grain=artistic?lines[h]+(seed>>23)*.019:0
   out[idx++]=table[p]+grain;out[idx++]=table[p+1]+grain;out[idx++]=table[p+2]+grain;out[idx++]=255
  }
 }
 ctx.putImageData(img,x0,y0)
 if(field==='thread')filaments(ctx,s,x0,y0,width)
 if(field==='stream')streamlines(ctx,s,x0,y0,width)
 return {lo,hi,symbol}
}
function streamlines(g,s,X,Y,W){
 const [,,u,v]=s.fields,n=s.D.n,m=n-1,R=Ocean.rng(317)
 function lerp(a,x,y){
  const i=Math.floor(x),j=Math.floor(y),f=x-i,h=y-j
  const k=(j&m)*n,l=((j+1)&m)*n
  return (1-h)*((1-f)*a[k+(i&m)]+f*a[k+((i+1)&m)])+h*((1-f)*a[l+(i&m)]+f*a[l+((i+1)&m)])
 }
 g.save();g.translate(X,Y);g.scale(W/n,W/n);g.beginPath();g.rect(0,0,n,n);g.clip()
 g.lineWidth=n/870;g.strokeStyle='#fffde9cf';g.shadowColor='#071634';g.shadowBlur=W/850
 const step=n*.003
 for(let i=0;i<740;i++){
  let x=R()*n,y=R()*n
  g.beginPath();g.moveTo(x,n-y)
  const count=10+Math.floor(R()*23)
  for(let j=0;j<count;j++){
   let a=lerp(u,x,y),b=lerp(v,x,y),mag=Math.hypot(a,b)
   if(mag<1e-7)break
   const z=x+a*step/(2*mag),w=y+b*step/(2*mag)
   a=lerp(u,z,w);b=lerp(v,z,w);mag=Math.max(Math.hypot(a,b),1e-9)
   x+=a*step/mag;y+=b*step/mag;g.lineTo(x,n-y)
   if(x<0||y<0||x>n||y>n)break
   if(j===count-1&&i%3===0){
    for(let t of [1,-1]){g.moveTo(x,n-y);g.lineTo(x-step*(a+t*.59*b)/mag,n-y+step*(b-t*.59*a)/mag)}
   }
  }
  g.stroke()
 }
 g.restore()
}

function filaments(g,s,X,Y,W){
 const a=s.threads,cols=192,rows=a.length/2/cols
 g.save();g.translate(X,Y);g.beginPath();g.rect(0,0,W,W);g.clip()
 for(let row=0;row<rows;row++){
  g.beginPath()
  for(let col=0;col<cols;col++){
   const j=2*(row*cols+col),k=2*(row*cols+(col+1)%cols)
   const x=a[j],y=1-a[j+1],dx=a[k]-x,dy=a[j+1]-a[k+1]
   const u=dx-Math.round(dx),v=dy-Math.round(dy)
   if(u*u+v*v>.00053)continue
   g.moveTo(x*W,y*W);g.lineTo((x+u)*W,(y+v)*W)
   if(u!==dx||v!==dy){g.moveTo(a[k]*W,(1-a[k+1])*W);g.lineTo((a[k]-u)*W,(1-a[k+1]-v)*W)}
  }
  g.lineWidth=W*(row%7?.0022:.0036);g.strokeStyle='#00172954';g.stroke()
  g.lineWidth=W*(row%7?.00095:.0019);g.strokeStyle=row%7?'#fff9e7bd':'#fbd282';g.stroke()
 }
 g.restore()
}
