'use strict'
// Tidal Lanterns. The two beds start on the same audio-clock sample.
// All PCM is local, including direct offline use.
let scene=null,enabled=false,quietTimer
const musicButton=document.querySelector('#sound'),slider=document.querySelector('#volume')
function approach(param,value,now,tau){
 param.cancelScheduledValues(now)
 param.setTargetAtTime(value,now,tau)
}
async function soundscape(ctx){
 const main=ctx.createGain(),shade=ctx.createBiquadFilter()
 main.gain.value=0;main.connect(ctx.destination)
 shade.type='lowpass';shade.Q.value=-3;shade.frequency.value=3300;shade.connect(main)
 function channel(parent){
  const gain=ctx.createGain()
  gain.gain.value=0;gain.connect(parent);return gain
 }
 const veil=channel(shade),felt=channel(shade),dawn=channel(main)
 async function decode(name){
  const binary=atob(recordings[name]),pcm=new Uint8Array(binary.length)
  for(let i=0;i<pcm.length;i++)pcm[i]=binary.charCodeAt(i)
  return await ctx.decodeAudioData(pcm.buffer)
 }
 const a=await decode('veil'),b=await decode('felt'),bloom=await decode('dawn')
 const start=ctx.currentTime+.05
 for(const [buf,out] of [[a,veil],[b,felt]]){
  const stem=ctx.createBufferSource()
  stem.buffer=buf;stem.loop=true;stem.loopStart=0;stem.loopEnd=buf.duration
  stem.connect(out);stem.start(start)
 }
 return {ctx,main:main.gain,shade:shade.frequency,veil:veil.gain,felt:felt.gain,dawn:dawn.gain,dawnNode:dawn,bloom,last:'',start}
}
function level(){
 if(!scene?.main)return
 const {ctx,main}=scene
 clearTimeout(quietTimer)
 const playing=enabled&&!paused&&!document.hidden&&+slider.value>0
 approach(main,playing?.74*(+slider.value/100)**1.25:0,ctx.currentTime,playing?.45:.13)
 if(!ctx.suspend||ctx.startRendering)return
 if(playing){if(ctx.state!=='running')ctx.resume().catch(()=>{})}
 else quietTimer=setTimeout(()=>{if(scene?.ctx===ctx)ctx.suspend().catch(()=>{})},1150)
}
const colors={
 title:[.64,.73,2700],launch:[.78,.71,3400],archive:[.54,.95,3150],
 letting:[.57,.32,980],flight:[.71,.8,4600],cross:[.84,.52,2450],
 course:[.58,.95,3950],ignite:[.72,.52,2650],birth:[.23,.13,1800],finale:[.57,.78,2600]
}
function ambience(id,age,k){
 if(!scene?.main||!enabled)return
 const s=scene,t=s.ctx.currentTime
 if(s.last===id&&id!=='ignite')return
 const [strings,keys,cut]=colors[id]
 const fade=id==='birth'?.67:id==='ignite'?.68:id==='finale'?3.5:1.85
 const lift=id==='ignite'?k:0
 approach(s.veil,strings+.18*lift,t,fade)
 approach(s.felt,keys-.31*lift,t,fade)
 approach(s.shade,cut+2200*lift,t,fade)
 if(id==='birth'&&s.last!=='birth'){
  if(s.flare){try{s.flare.stop()}catch{}}
  s.flare=s.ctx.createBufferSource();s.flare.buffer=s.bloom
  s.flare.connect(s.dawnNode)
  s.flare.start(t+.01)
  approach(s.dawn,.97,t,.48)
 }
 s.last=id
}
function stopScore(){
 if(!scene?.main)return
 scene.last=''
 approach(scene.dawn,0,scene.ctx.currentTime,.15)
 if(scene.flare){
  try{scene.flare.stop(scene.ctx.currentTime+.88)}catch{}
  scene.flare=null
 }
}
function reflect(){
 musicButton.textContent=enabled?'音乐 开':'音乐 关'
 musicButton.setAttribute('aria-pressed',String(enabled))
 slider.hidden=!enabled
}
musicButton.onclick=async()=>{
 enabled=!enabled
 if(enabled&&+slider.value===0)slider.value='63'
 reflect()
 if(!enabled){level();return}
 try{
  if(!scene){
   const ctx=new (window.AudioContext||window.webkitAudioContext)()
   scene={ctx}
   const awaken=ctx.resume()
   musicButton.textContent='载入中'
   const prepared=await soundscape(ctx)
   await awaken
   scene=prepared
  }
  if(!scene.main)return
  if(scene.ctx.state!=='running')await scene.ctx.resume()
  reflect();ambience(mode,age,charge);level()
 }catch{
  scene?.ctx.close().catch(()=>{});scene=null;enabled=false
  reflect();musicButton.textContent='音乐不可用'
 }
}
slider.oninput=()=>{slider.setAttribute('aria-valuetext',slider.value+'%');level()}
document.addEventListener('visibilitychange',level)
addEventListener('pagehide',()=>{enabled=false;stopScore();level();reflect()})
