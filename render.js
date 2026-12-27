/* Procedural space and planets. All textures are generated once in memory. */
const tau=2*Math.PI, dist=Math.hypot
let seed=2027
function rnd(){seed=seed*16807%2147483647;return seed/2147483647}
const noiseTable=Float32Array.from({length:65536},rnd)
function noise(x,y){
 const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j
 const at=(a,b)=>noiseTable[(a&255)+((b&255)<<8)]
 return (1-v)*((1-u)*at(i,j)+u*at(i+1,j))+v*((1-u)*at(i,j+1)+u*at(i+1,j+1))
}
function fbm(x,y){
 let v=0
 for(let i=1;i<=32;i*=2)v+=noise(x*i,y*i)/i
 return v
}
function surface(n,paint){
 const a=document.createElement('canvas');a.width=a.height=n
 const g=a.getContext('2d'),pixels=g.createImageData(n,n)
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
 const rgb=paint(i/n,j/n)
 if(rgb)pixels.data.set(rgb,(j*n+i)*4)
 }
 g.putImageData(pixels,0,0);return a
}

const sky=surface(820,(x,y)=>{
 const u=x*5,v=y*5,f=fbm(u+2,v),s=fbm(u+f,v-f),ridge=1-Math.abs(s-1.07)
 const band=Math.exp(-Math.pow((y-.7+x*.51+.18*(f-1))*5,2))
 const m=(.16+band)*Math.max(0,ridge-.46)**2*3.5*fbm(u*3,v*3)
 return [3+m*(19+x*39),6+m*(37-y*17),17+m*73,255]
})
const stars=Array.from({length:1400},()=>[rnd(),rnd(),rnd()**5])
function background(g,W,H,ship,t){
 const a=Math.max(W,H)*1.45
 g.drawImage(sky,(W-a)/2-ship.x*.027,(H-a)/2-ship.y*.027,a,a)
 g.fillStyle='#d4edff'
 for(let i=0;i<Math.min(stars.length,500+W);i++){
 const [u,v,z]=stars[i],k=.055+.5*z,x=((u*W-ship.x*k)%W+W)%W,y=((v*H-ship.y*k)%H+H)%H
 g.globalAlpha=.29+z*.5+.14*Math.sin(t+v*500)
 const r=.65+z*1.45
 g.fillRect(x,y,r,r)
 if(z>.96){g.fillRect(x-3,y+.6,8,1);g.fillRect(x+.6,y-3,1,8)}
 }
 g.globalAlpha=1
}
function flare(g,x,y,r,c){
 const light=g.createRadialGradient(x,y,0,x,y,r)
 light.addColorStop(0,'#fff');light.addColorStop(.06,c);light.addColorStop(.25,c+'65');light.addColorStop(1,c+'00')
 g.fillStyle=light;g.fillRect(x-r,y-r,r*2,r*2)
}
function texture(s){
 const rgb=s.color.slice(1).match(/../g).map(k=>parseInt(k,16))
 const {sin,cos,abs,exp,pow}=Math
 const a=surface(520,(u,v)=>{
 const x=u*2-1,y=v*2-1,d=Math.sqrt(x*x+y*y)
 if(d>1)return
 const ang=Math.atan2(y,x),f=fbm(x*4+3,y*4),gas=fbm(x*10+f,y*10-f)
 const r=Math.sqrt(x*x+y*y*2.8),theta=Math.atan2(y*1.67,x)
 const arms=.5+.5*cos(3*theta+13*r+f*3)
 let light=0,white=0
 if(s.shape==='whirlpool'){
 light=(.25+arms**2*1.5)*gas**2*exp(-r*2.4)+exp(-r*8)*2
 white=exp(-r*11)+.4*light**2
 }else if(s.shape==='sun'){
 const ray=fbm(cos(ang)*11+d,sin(ang)*11-d)
 light=exp(-abs(d-.31)*9)*gas**2+ray**3*.3*exp(-d*2.2)
 if(d<.31){light=1.1+.26*gas;white=.2+f*.27+.14*gas}
 light+=exp(-abs(y)*90)*.55
 }else if(s.shape==='binary'){
 for(let k of [-1,1]){
 const q=Math.sqrt((x+k*.32)**2+y*y)
 light+=exp(-abs(q-.145)*33)*1.7+exp(-q*5)*gas
 if(q<.134)return [2,4,14,255]
 }
 light+=exp(-abs(y+.115*sin(6*x))*34)*gas
 white=.25*light**2
 }else if(s.shape==='crescent'){
 const q=Math.sqrt((x-.145)**2+(y+.065)**2)
 light=exp(-d*3.3)*f**2+exp(-abs(d-.4)*34)
 if(d<.4){if(q<.37)return [12,12,37,246];light=1.1+.45*gas;white=.5*f}
 }else{
 const h=Math.max(abs(x)*.866+abs(y)*.5,abs(y))
 light=gas**2*exp(-d*3.2)+.9*exp(-abs(h-.31)*48)+1.5*exp(-d*6)
 white=exp(-d*9)
 }
 light*=Math.min(1,(1-d)*4)
 return [...rgb.map(k=>k*Math.min(1,light+.24)+white*168),Math.min(255,light*260)]
 })
 const g=a.getContext('2d')
 g.translate(260,260);g.globalCompositeOperation='lighter'
 g.fillStyle=s.color
 for(let j=0;j<3100;j++){
 let p=rnd()*tau,d=rnd()**.56*250
 if(s.shape==='whirlpool')p=(j%3)*tau/3-d*.017+rnd()*.58
 const x=d*cos(p),y=d*sin(p)*(s.shape==='whirlpool'?.61:.89)
 if(s.shape==='crescent'&&dist(x,y)<111||s.shape==='binary'&&dist(abs(x)-83,y)<38)continue
 g.globalAlpha=.55*(1-d/265);g.fillRect(x,y,rnd()*3,rnd()*3)
 }
 g.globalAlpha=1;g.lineWidth=1.3;g.strokeStyle=s.color+'ad'
 if(s.shape==='lattice'){
 for(let n=0;n<5;n++){
 const r=48+n*26
 g.beginPath()
 for(let j=0;j<=6;j++){
 const p=j*tau/6+n*.19,x=r*cos(p),y=r*sin(p)
 g.lineTo(x,y);flare(g,x,y,12,s.color)
 }
 g.stroke()
 }
 flare(g,0,0,78,s.color)
 }else if(s.shape==='sun'){
 for(let j=0;j<88;j++){g.rotate(tau/88);g.fillStyle=s.color+'83';g.fillRect(102,0,j%11?rnd()*20:78,1.4)}
 }else{
 for(let j=0;j<3;j++){
 g.beginPath();g.ellipse(0,0,186+j*12,39+j*15,s.shape==='crescent'?j*.87:0,0,tau);g.stroke()
 }
 }
 return a
}
const art=new Map(systems.map(s=>[s.id,texture(s)]))
function galaxy(g,s,x,y,r,t,selected=false){
 g.save();g.translate(x,y);g.rotate(s.tilt+Math.sin(t*.18)*.04)
 g.drawImage(art.get(s.id),-r,-r,2*r,2*r)
 if(selected){
 g.strokeStyle=s.color;g.lineWidth=1.4
 for(let k=0;k<4;k++){let a=t*.35+k*tau/4;g.beginPath();g.arc(0,0,r*.83,a,a+.27);g.stroke()}
 }
 g.restore()
}
const belt=Array.from({length:360},()=>[rnd()*tau,460+65*rnd(),rnd()*3])
function orbits(g,s,x,y,z,t){
 g.save();g.translate(x,y);g.scale(z,z)
 for(let r of [310,600,915]){
 g.beginPath();g.arc(0,0,r,0,tau);g.strokeStyle=s.color+'40';g.lineWidth=1.2/z;g.stroke()
 g.setLineDash([2/z,12/z]);g.beginPath();g.arc(0,0,r+10,0,tau);g.stroke();g.setLineDash([])
 }
 g.rotate(t*.009);g.fillStyle=s.color+'84'
 for(let [a,r,k] of belt)g.fillRect(Math.cos(a)*r,Math.sin(a)*r,k*1.5,k)
 g.restore()
}
function vessel(g,x,y,angle,speed,t){
 g.save();g.translate(x,y);g.rotate(angle)
 const path=(color,...pts)=>{g.beginPath();pts.forEach(p=>g.lineTo(...p));g.fillStyle=color;g.fill()}
 const tail=16+speed*.045+Math.sin(38*t)*3
 g.shadowColor='#50ebff';g.shadowBlur=13
 for(const k of [-6,6]){
 path('#18bcff',[k-4,13],[k,tail+15],[k+4,13])
 path('#caffff',[k-2,12],[k,tail*.8+9],[k+2,12])
 }
 g.shadowBlur=0
 for(const s of [-1,1]){
 path('#6384a6',[0,-24],[s*24,18],[s*6,12],[0,17])
 path('#e1f4ff',[0,-25],[s*22,14],[s*8,7])
 path('#20324c',[s*9,14],[s*4,-6],[0,15])
 path('#ff8846',[s*21,15],[s*16,3],[s*15,12])
 }
 path('#d6f3ff',[0,-30],[6,6],[0,13],[-6,6])
 path('#17547f',[0,-16],[4,1],[0,5],[-4,1])
 path('#56ebff',[0,-13],[2,-2],[-2,0]);g.restore()
}