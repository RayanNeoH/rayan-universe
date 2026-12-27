'use strict'
const TAU=Math.PI*2,{cos,sin,pow,exp,abs,floor,max,min,hypot,atan2,sqrt}=Math
const clamp=(v,a=0,b=1)=>min(b,max(a,v))
const ease=v=>clamp(v)**2*(3-2*clamp(v))
function random(seed){
 let a=seed>>>0
 return ()=>{a=(Math.imul(1664525,a)+1013904223)>>>0;return a/4294967296}
}
const rgb=c=>c.slice(1).match(/../g).map(k=>parseInt(k,16))
const palette=['#ff7757','#b493ff','#54f7ac','#59dfff','#ffc35a','#ff79be']
const memory=['勇气','遗憾','成长','好奇','坚持','爱']
const recollection=['那一步，你还是迈出去了。','没能告别的，也跟着你启航了。','你已走得比想象中更远。','那个问号，成了新的坐标。','没有人看见的日子，也算数。','有人让这片宇宙有了温度。']
const bearings=['向未知','向内心','向彼此']
const subtitle=['去看看地图以外的地方。','回到那个不必证明自己的地方。','让两条遥远的轨道，再靠近一点。']
const paths=['远航','归港','双生']
const names=memory
const accents=['#39caff','#ae82ff','#ff8286']
function surface(w,h=w){let a=document.createElement('canvas');a.width=w;a.height=h;return a}
function glow(g,x,y,r,c,alpha=1){
 if(r<.1)return
 g.save();g.globalAlpha*=clamp(alpha)
 let f=g.createRadialGradient(x,y,0,x,y,r)
 f.addColorStop(0,c);f.addColorStop(.15,c+'a2');f.addColorStop(.46,c+'40');f.addColorStop(1,c+'00')
 g.fillStyle=f;g.fillRect(x-r,y-r,2*r,2*r);g.restore()
}
function ellipse(g,x,y,a,b,c,w=1,tilt=0,from=0,to=TAU){
 g.beginPath();g.ellipse(x,y,abs(a),abs(b),tilt,from,to);g.lineWidth=w;g.strokeStyle=c;g.stroke()
}
function poly(g,c,...p){
 g.fillStyle=c;g.beginPath();for(const [x,y] of p)g.lineTo(x,y);g.closePath();g.fill()
}
function spark(g,x,y,s,c){
 g.save();g.translate(x,y)
 glow(g,0,0,s*.88,c,.6)
 for(let j=0;j<2;j++){
 poly(g,c,[-s,0],[-s*.08,-s*.045],[s*.08,-s*.045],[s,0],[s*.08,s*.045],[-s*.08,s*.045])
 g.rotate(TAU/4);s*=.73
 }
 g.restore()
}
function backdrop(g,w,h,t,strength=1,dx=0,dy=0){
 g.fillStyle='#030717';g.fillRect(0,0,w,h)
 if(sky.naturalWidth){
 const a=max(w/2180,h/1500)*1.12
 g.save();g.globalAlpha=strength
 g.drawImage(sky,(w-2180*a)/2+dx*w*.047,(h-1500*a)/2+dy*h*.046,2180*a,1500*a);g.restore()
 }
 const fade=g.createLinearGradient(0,0,0,h)
 fade.addColorStop(0,'#01040ee6');fade.addColorStop(.38,'#03081925');fade.addColorStop(.61,'#050b211a');fade.addColorStop(1,'#01040efc')
 g.fillStyle=fade;g.fillRect(0,0,w,h)
 let rand=random(1901)
 g.save();g.globalCompositeOperation='lighter'
 for(let i=0;i<min(930,w+200);i++){
 let u=rand(),v=rand(),k=rand(),r=1+(t%1000)*.003*k
 let x=((u-.5)*r+.5+dx*k*.04)*w,y=((v-.5)*r+.5+dy*k*.04)*h
 g.globalAlpha=(.55+.35*sin(i+t*.77))*(.23+.77*k)
 g.fillStyle='#c0dfff'
 if(k>.979)spark(g,x,y,(3+rand()*8)*max(.7,w/1600),'#d6eaff')
 else g.fillRect(x,y,.4+k,.4+k)
 }
 g.restore()
}
function shipArt(g,x,y,u,theta,t,heat=0){
 g.save();g.translate(x,y);g.rotate(theta);g.scale(u,u)
 for(const s of [-1,1]){
 g.save();g.scale(s,1)
 const p=(c,...pts)=>poly(g,c,...pts)
 const beam=g.createLinearGradient(0,30,0,153+heat*80)
 beam.addColorStop(0,'#f4ffff');beam.addColorStop(.1,'#8bf5ff');beam.addColorStop(.27,'#379ffca1');beam.addColorStop(1,'#198cff00')
 g.globalCompositeOperation='lighter';glow(g,14,44,37,'#1abfff',.75)
 p(beam,[8,29],[17,29],[27,153+heat*90],[11,98])
 p(beam,[34,28],[36,27],[47,84+heat*59]);g.globalCompositeOperation='source-over'
 p('#283b5d',[4,-26],[45,27],[11,21],[0,35])
 p('#94a9c4',[9,-22],[43,25],[31,19],[7,9])
 p('#e0f3ff',[10,-15],[32,13],[10,4])
 p('#172a47',[34,2],[40,27],[30,18])
 p('#68dafb',[37,17],[39,25],[34,22])
 p('#19273b',[5,3],[21,13],[18,36],[8,34])
 p('#abc1d4',[8,-29],[17,12],[10,26],[0,31])
 p('#516683',[0,-54],[11,-18],[8,27],[0,35])
 p('#eefbff',[0,-57],[5,-22],[0,-11])
 p('#071831',[0,-26],[6,-7],[0,10])
 p('#48b6de',[0,-20],[3,-10],[0,-4])
 p('#182941',[0,4],[5,17],[0,33])
 p('#ff875f',[11,-7],[17,4],[12,1])
 p('#c7ffff',[8,32],[17,32],[17,35],[8,35])
 glow(g,13,36,12,'#83f5ff');g.restore()
 }
 spark(g,0,7,3+sin(t*4),'#fffafa');g.restore()
}
function crystal(g,i,x,y,size,t,focus){
 g.save();g.translate(x,y);g.scale(size/37,size/37)
 const col=palette[i],n=[3,5,4,6,8,5][i]
 g.globalCompositeOperation='lighter';glow(g,0,0,75,col,focus?.6:.28)
 ellipse(g,0,0,41,41,col+'a4',1,0,t*.32,t*.32+1.8)
 ellipse(g,0,0,41,41,col+'a4',1,0,t*.32+Math.PI,t*.32+Math.PI+1.8)
 if(focus)ellipse(g,0,0,48,48,col,1.3)
 g.rotate(t*.27+i*.5)
 for(let j=0;j<n;j++){
 let a=j*TAU/n,b=(j+1)*TAU/n
 const A=[cos(a)*29,sin(a)*29],B=[cos(b)*29,sin(b)*29],C=[cos((a+b)/2)*12,sin((a+b)/2)*12]
 poly(g,col+(j%2?'94':'36'),A,B,C)
 poly(g,col+'68',A,[0,0],C)
 g.lineWidth=1.1;g.strokeStyle=col;g.stroke()
 }
 spark(g,0,0,18,col);g.restore()
}
function portal(g,x,y,r,t,col){
 g.save();g.translate(x,y);g.globalCompositeOperation='lighter';glow(g,0,0,r*1.8,col,.22)
 for(let i=0;i<5;i++)ellipse(g,0,0,r*(.89+i*.045),r*(.89+i*.045),col+(i===2?'ea':'52'),i===2?1.6:.7,0,t*.1+i,t*.1+i+5.7)
 for(let j=0;j<84;j++){g.rotate(TAU/84);g.fillStyle=col+(j%7?'65':'df');g.fillRect(r*1.14,0,r*(j%7?.023:.078),1)}
 spark(g,cos(t*.35)*r,sin(t*.35)*r,r*.3,col)
 g.restore()
}

const sigil=['▲','☾','◆','✧','✳','♥']
const endings=['下一站，去一处从没到过的地方。','下一站，回到自己的节奏。','下一站，和想念的人见一面。']
function ribbons(g,p,x,y,r,t,shrink=1){
 g.save();g.translate(x,y);g.scale(shrink,r>800?shrink*.71:shrink)
 const route=p.direction
 for(const [j,i] of p.choice.entries()){
  const c=palette[i],a=r*(.63+j*.127),b=a*[.29,.68,.38][route]
  const tilt=[-.53,.12,.55][route]+(j-.8)*[.21,.41,.83][route]
  const angle=t*(.17+i*.027)*(i%2?-1:1)+j*TAU/p.choice.length+i*.21
  g.save();g.rotate(tilt)
  ellipse(g,0,0,a,b,c+'bc',max(1,r*.003))
  ellipse(g,0,0,a,b,c,max(1.5,r*.006),0,angle-.58,angle)
  const u=a*cos(angle),v=b*sin(angle)
  glow(g,u,v,r*.119,c,.85)
  g.translate(u,v);g.rotate(-tilt);if(r>800)g.scale(1,1/.71)
  g.fillStyle='#030a1f';g.beginPath();g.arc(0,0,max(9,r*.046),0,TAU);g.fill()
  g.fillStyle=c;g.textBaseline='middle';g.textAlign='center';g.font=max(13,r*.068)+'px "Segoe UI Symbol",sans-serif'
  g.fillText(sigil[i],0,0);g.restore()
 }
 g.restore()
}
function imprint(seed,choice,direction){
 const id='27-'+choice.map(i=>i+1).join('')+(direction+1)
 return {id,seed,choice:[...choice],direction,name:names[choice[0]]+' · '+paths[direction],
 colors:[...choice.map(i=>palette[i]),accents[direction]]}
}
function plasma(p,size){
 const canvas=surface(size),g=canvas.getContext('2d')
 const rand=random(p.seed),field=Float32Array.from({length:65536},rand),colors=p.colors.map(rgb)
 const phase=rand()*TAU,arms=2+(p.choice[0]+p.direction)%4,shear=2.6+rand()*3,tilt=rand()*2.1-.95
 const noise=(x,y)=>{
 const a=floor(x),b=floor(y),i=a&255,j=(a+1)&255,k=(b&255)<<8,l=((b+1)&255)<<8
 const f=x-a,h=y-b
 return ((1-f)*field[k+i]+f*field[k+j])*(1-h)+((1-f)*field[l+i]+f*field[l+j])*h
 }
 const fb=(x,y)=>noise(x,y)+.52*noise(x*2.2,y*2.2)+.29*noise(x*4.6,y*4.6)+.17*noise(x*9.7,y*9.7)+.1*noise(x*21,y*21)-1
 const img=g.createImageData(size,size),data=img.data
 const core=.181+.023*p.direction+.024*rand(),u=cos(tilt),v=sin(tilt)
 for(let j=0;j<size;j++){
 const y=j*2/size-1
 for(let i=0;i<size;i++){
 const x=i*2/size-1,d=sqrt(x*x+y*y)
 if(d>1)continue
 const a=atan2(y,x),b=x*u+y*v,h=-x*v+y*u
 const f=fb(5*x+3,5*y+4),q=fb(b*8+1.22*f,h*8-f)
 const swirl=d*shear+q*.32+f*.31,cs=cos(swirl),sn=sin(swirl)
 const wisps=fb((cs*x-sn*y)*12+f,(sn*x+cs*y)*12+q)
 const armsign=sin(arms*(a+swirl)+phase)
 const gas=exp(1.52*wisps+.55*q)*(.61+.39*armsign)
 const shell=abs(d-core)
 const prominence=exp(-shell*13+q*1.4+wisps*.7)
 const ring=exp(-abs(sqrt(b*b+h*h*(5+p.direction*7))-.57-.048*f)*40)
 const corona=exp(-d*4)*gas*1.55+prominence*.48+exp(-shell*66)*.61+ring*gas*.34
 let lum=corona*.95+exp(-d*2.6)*.17
 let white=exp(-shell*185)*.9+max(0,lum-1.25)*.19
 if(d<core){
 const z=sqrt(1-(d/core)**2),grain=fb(58*x+q,58*y+f)
 lum=.42+.19*z+.26*grain+.12*wisps+.18*prominence
 white=.12+z*.23+max(0,grain)*.36+exp(-shell*132)*.62
 }
 if(d<core)white*=.62
 const phase2=((a/TAU+1.5+swirl*.185)*colors.length)%colors.length
 const ci=floor(phase2),cf=ease(phase2-ci)
 const A=colors[ci],B=colors[(ci+1)%colors.length]
 const off=(j*size+i)*4,fade=ease((1-d)*3.5),grain=rand()*6
 for(let k=0;k<3;k++)data[off+k]=(lum*(d<core?colors[colors.length-1][k]:(A[k]*(1-cf)+B[k]*cf))+white*196+grain)*fade
 data[off+3]=255
 }}
 g.putImageData(img,0,0)
 g.translate(size/2,size/2);g.scale(size/2,size/2);g.rotate(tilt);g.globalCompositeOperation='lighter'
 for(let j=0;j<95;j++){
 const r=.32+rand()*.55,a=rand()*TAU
 ellipse(g,0,0,r,r*(.18+.017*fuzz(rand)),p.colors[j%p.colors.length]+'38',.00065,0,a,a+rand()*1.6)
 }
 for(let j=0;j<1250;j++){
 let a=rand()*TAU,d=.28+rand()*.57
 const x=d*cos(a),y=d*sin(a)*(.17+rand()*.07)
 const s=.0006+rand()**6*.0035
 g.fillStyle=p.colors[j%p.colors.length]+'ab';g.fillRect(x,y,s,s)
 }
 spark(g,-core*.81,-core*.55,.16,'#ffe6e7')
 return canvas
}
function fuzz(rand){return rand()*2-1}
function starArt(g,texture,p,x,y,r,t,alpha=1){
 g.save();g.translate(x,y);g.globalCompositeOperation='lighter';g.globalAlpha=alpha
 g.rotate(.036*sin(t*.23))
 g.drawImage(texture,-r,-r,2*r,2*r)
 g.restore()
 ribbons(g,p,x,y,r,t)
}
function compose(p,note){
 const c=surface(1800,2700),g=c.getContext('2d')
 const x=900,rand=random(p.seed)
 backdrop(g,1800,2700,0,.72,-.4,0)
 g.fillStyle='#03081963';g.fillRect(0,0,1800,2700)
 function txt(s,y,size,color='#eff7ff',font='serif',spacing=0){
 g.font=size+'px '+font;g.textAlign='center';g.fillStyle=color
 g.letterSpacing=spacing+'px'
 if(size>35&&Array.from(s).length>29){
 const a=Array.from(s),mid=Math.ceil(a.length/2);g.font='43px '+font
 g.fillText(a.slice(0,mid).join(''),x,y-27,1540);g.fillText(a.slice(mid).join(''),x,y+23,1540)
 }else g.fillText(s,x+spacing/2,y,1540);g.letterSpacing='0px'
 }
 const serif='"Songti SC",SimSun,serif',mono='Consolas,monospace'
 g.lineWidth=2;g.strokeStyle='#cce9ff58';g.strokeRect(72,72,1656,2556)
 txt('F U T U R E   S T A R     /     2 0 2 6   →   2 0 2 7',193,32,'#b4d8ea',mono)
 txt('2027',510,303,'#ecf8ff','Georgia,serif',29)
 g.save();g.translate(x,1160)
 for(let i=0;i<120;i++){
 g.rotate(TAU/120);g.fillStyle=i%10?'#e0efff72':'#e0efff';g.fillRect(616,-1,i%10?9:30,2)
 }
 g.restore()
 starArt(g,plasma(p,1660),p,x,1160,974,0)
 txt(note?.alias||p.name,1872,77,'#eff9ff',serif,15)
 const n=p.choice.length
 for(let j=0;j<n;j++){
   g.save();g.translate((j-(n-1)/2)*386,0)
   txt(sigil[p.choice[j]]+' '+memory[p.choice[j]],1970,46,p.colors[j],'"Segoe UI Symbol",sans-serif')
   g.restore()
 }
 txt('2026   /   '+(note?.moment||'从这一年，带着星光启程。'),2052,46,'#e4f1ff',serif)
 if(note?.gain)txt(note.gain,2142,39,'#bed4eb',serif)
 txt('2027   /   '+bearings[p.direction],2235,44,accents[p.direction],serif,5)
 txt(note?.wish||endings[p.direction],2320,48,'#fff4e4',serif)
 for(let i=0;i<316;i++){
 let h=18+rand()**4*80
 g.fillStyle=p.colors[floor(i*p.choice.length/316)];g.globalAlpha=.23+rand()*.75
 g.fillRect(268+4*i,2445-h/2,rand()*2+1,h)
 }
 g.globalAlpha=1;txt((note?'PRIVATE':'SPECTRUM')+'    /    '+p.id,2550,36,'#c9dff3',mono,4)
 return c
}
