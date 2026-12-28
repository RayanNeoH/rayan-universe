'use strict'
// Non-musical sound design. Synthesized locally, no samples or requests.
function createDrive(ctx){
 const tau=2*Math.PI,mix=ctx.createGain(),master=ctx.createWaveShaper(),nodes=new Set(),cache=new Map()
 master.curve=Float32Array.from({length:4097},(_,j)=>.62*Math.tanh(1.45*(j/2048-1)))
 mix.connect(master);master.connect(ctx.destination)
 const lengths={launch:1.46,burn:.44,dust:1.08,win:2.15,impact:1.05,out:.95,late:1.27}
 function buffer(type){
  if(cache.has(type))return cache.get(type)
  const rate=ctx.sampleRate,len=lengths[type],buf=ctx.createBuffer(2,Math.ceil(rate*len),rate)
  for(let side=0;side<2;side++){
   let seed=1093+side*21,lp=0,low=0
   const a=buf.getChannelData(side)
   for(let j=0;j<a.length;j++){
    const t=j/rate,p=t/len
    seed=(1664525*seed+1013904223)>>>0
    lp+=(seed/2147483648-1-lp)*.109;low+=(lp-low)*.021
    const wind=lp-low,air=low*1.8+wind*.22
    const env=(attack,rate)=>Math.min(1,t/attack)**2*Math.exp(-p*rate)*(1-p*p)**2
    const wave=(f,slope=0)=>Math.sin(tau*(f*t+.5*slope*t*t))
    const bloom=(delay,f,amp)=>{
     const d=t-delay-side*.009
     return d<0?0:amp*(1-Math.exp(-d*32))*Math.exp(-d*3.8)*(1-p*p)**2*Math.sin(tau*(f+side*.43)*d)
    }
    if(type==='launch'){
     const push=Math.sin(tau*(55*t+4.4*(1-Math.exp(-t*18))))
     a[j]=env(.048,6)*(.18*push+.32*air)+env(.16,2.6)*(.23*air+.048*wave(86,24))+bloom(.17,175,.045)
    }else if(type==='burn'){
     a[j]=env(.036,3.6)*(.25*air+.077*wave(112,-117))
    }else if(type==='dust'||type==='win'){
     const f=type==='dust'?492:196
     a[j]=bloom(0,f,.12)+bloom(.026,1.502*f,.048)+bloom(.093,2.012*f,.024)+bloom(.21,f,.032)+env(.155,1.35)*(.105*air+.033*wave(f/2,1))
    }else{
     const f=type==='impact'?92:type==='late'?152:127
     a[j]=env(.054,3.4)*(.105*wave(f,-.55*f/len)+(type==='impact'?.35:.15)*air)+bloom(.09,f*.68,.063)
    }
   }
  }
  cache.set(type,buf);return buf
 }
 let bed
 function fade(node,d=.055){
  const t=ctx.currentTime
  node.g.gain.cancelScheduledValues(t);node.g.gain.setTargetAtTime(0,t,d/5)
  for(const src of node.voices)try{src.stop(t+d)}catch{}
  nodes.delete(node)
 }
 function quiet(){for(const node of nodes)fade(node);bed=null}
 function stopBed(){if(bed){fade(bed,.13);bed=null}}
 function wash(type,value){
  value=Math.min(1,Math.max(0,value))
  if(!bed||type!==bed.type){
   stopBed()
   const g=ctx.createGain();g.gain.value=0;g.connect(mix)
   const voices=[1,1.507,2.014].map((n,i)=>{
    const a=ctx.createOscillator(),v=ctx.createGain()
    v.gain.value=[.68,.24,.08][i];a.frequency.value=55*n
    a.connect(v);v.connect(g);a.start();return a
   })
   bed={type,g,voices};nodes.add(bed)
  }
  const t=ctx.currentTime,charge=type==='charge'
  bed.g.gain.setTargetAtTime(charge?.013+.055*value:.081*value,t,.075)
  bed.voices.forEach((a,i)=>a.frequency.setTargetAtTime((charge?76+69*value:54+37*value)*[1,1.507,2.014][i],t,.1))
 }
 function effect(type){
  if(type!=='burn'&&type!=='dust')stopBed()
  const g=ctx.createGain(),src=ctx.createBufferSource(),node={g,voices:[src]}
  g.connect(mix);src.buffer=buffer(type);src.connect(g);nodes.add(node)
  src.onended=()=>{nodes.delete(node);g.disconnect()}
  src.start()
 }
 return {wash,quiet,stopBed,effect,master,buffer}
}