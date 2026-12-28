'use strict'
const Paint=(()=>{
 const tau=Math.PI*2,cache=new Map()
 function layer(n){const canvas=document.createElement('canvas');canvas.width=canvas.height=n;return canvas.getContext('2d')}
 function rng(x){return ()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296}}
 const rand=rng(87),arr=Float32Array.from({length:65536},()=>rand())
 function N(x,y){
  let i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j
  a*=a*(3-2*a);b*=b*(3-2*b)
  let z=i+256*j
  return (arr[z&65535]*(1-a)+arr[z+1&65535]*a)*(1-b)+(arr[z+256&65535]*(1-a)+arr[z+257&65535]*a)*b
 }
 function F(x,y){let r=0,p=.5;for(let j=0;j<6;j++){r+=p*N(x,y);let t=x;x=1.83*x+.9*y+13;y=1.83*y-.9*t;p*=.51}return r}
 function fog(g,x,y,r,t,opacity=1){
  let a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,t);a.addColorStop(1,t+'00')
  g.save();g.globalAlpha=opacity;g.fillStyle=a;g.fillRect(x-r,y-r,2*r,2*r);g.restore()
 }
 function sky(n){
  let g=layer(800),buf=g.createImageData(800,800),a=buf.data,r=rng(155+n)
  for(let j=0,p=0;j<800;j++)for(let i=0;i<800;i++){
   const x=i/800,y=j/800,w=F(x*4+n,y*4),v=F(x*5-w,y*6+w*2)
   const z=Math.exp(-Math.pow((x+y*.74-.83+.54*(v-.5))*3.1,2)),k=z*(.12+Math.pow(v,3)*4)*(.25+w),h=F(x*14+v,y*15-w),m=(r()-.5)*5
   a[p++]=4+m+k*(12+43*x)*h
   a[p++]=10+m+k*(70-42*x)*h
   a[p++]=25+m+k*(70+52*h)
   a[p++]=255
  }
  g.putImageData(buf,0,0)
  for(let i=0;i<1880;i++){
   const x=r()*800,y=r()*800,b=r()**6,f=r()>.85?'#ffddb8':'#b9dcff'
   if(b>.93)fog(g,x,y,5+b*5,f,.19)
   g.globalAlpha=.18+.72*b;g.fillStyle=f;g.fillRect(x,y,.7+b*1.15,.7+b*1.15)
   if(b>.986){g.fillRect(x-4,y,10,.8);g.fillRect(x,y-5,.8,12)}
  }
  g.globalAlpha=1;return g.canvas
 }
 const colors=[[43,168,194],[221,115,56],[129,103,203],[59,130,197],[233,152,86],[169,69,68],[225,132,49],[87,176,219]]
 function body(n){
  if(cache.has(n))return cache.get(n)
  let g=layer(400),im=g.createImageData(400,400),a=im.data,r=rng(1+n)
  const color=colors[n%8]
  for(let j=0,p=0;j<400;j++)for(let i=0;i<400;i++,p+=4){
   const x=(i-199.5)/200,y=(j-199.5)/200,h=x*x+y*y
   if(h>1)continue
   let z=Math.sqrt(1-h),u=Math.atan2(x,z),v=Math.asin(y),l=Math.max(0,-.54*x-.72*y+.43*z),rim=(1-z)**2
   let w=F(u*3+9*n,v*5),b=F(4*u+w*4,v*17+w*2),lat=v+Math.sin(u*3)*.025+.11*(b-.5)
   const wind=F(u*4+w*2,lat*32),f=.6*wind+.4*b,cloud=Math.max(0,(f-.5)*3),gloss=.09+.96*l**.75
   for(let t=0;t<3;t++){
    const value=color[t]*(.36+f*.85+.1*Math.sin(lat*44))+cloud*(232-color[t]*.68)+10*(r()-.5)
    a[p+t]=[4,7,18][t]+value*gloss+rim*(.14+l)*[110,182,224][t]
   }
   a[p+3]=255
  }
  g.putImageData(im,0,0);cache.set(n,g.canvas);return g.canvas
 }
 function stroke(g,c,w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}
 function ring(g,x,y,r,c,w=1,a=0,b=tau){g.beginPath();g.arc(x,y,r,a,b);stroke(g,c,w)}
 function planet(g,b,t,n){
  const [x,y]=Orbit.pos(b,t),r=b[2],hue=n%2?'#ff9959':'#48c7ff'
  g.save()
  if(b[4]){
   g.setLineDash([3,6]);ring(g,b[0],b[1],b[4],'#8ac9ef77',1.3);g.setLineDash([])
   const a=b[5]+t*b[6],dir=Math.sign(b[6])
   g.save();g.translate(x,y);g.rotate(a+dir*Math.PI/2)
   g.beginPath();g.moveTo(r+6,-6);g.lineTo(r+14,0);g.lineTo(r+6,6);stroke(g,'#bceaff',2.3);g.restore()
  }
  g.translate(x,y);g.rotate(n%2?.26:-.35)
  fog(g,0,0,r*1.9,hue,.39)
  function belt(front){
   for(let i=0;i<32;i++){
    const R=r*(1.22+i*.018)
    g.beginPath();g.ellipse(0,0,R,R*.245,0,front?0:Math.PI,front?Math.PI:tau)
    stroke(g,'rgba(209,229,243,'+(.05+.3*Math.sin(i*.37)**4)+')',.85)
   }
  }
  if(!b[4]&&r>60)belt(false)
  g.drawImage(body(n),-r,-r,2*r,2*r)
  ring(g,0,0,r,'#b5efffaa',1.2,Math.PI*.98,Math.PI*1.77)
  if(!b[4]&&r>60)belt(true)
  g.restore()
 }
 function ship(g,x,y,angle,power){
  g.save();g.translate(x,y);g.rotate(angle);g.scale(1.12,1.12)
  function shape(points,c){
   g.fillStyle=c;g.beginPath();for(const p of points)g.lineTo(...p);g.closePath();g.fill()
  }
  fog(g,-12,0,power?34:22,'#49f6ff',.68)
  if(power)shape([[-10,-4],[-30-power*9,0],[-10,4]],'#9efffe')
  for(let m of [-1,1]){
   g.scale(1,m)
   shape([[11,0],[-14,15],[-10,6],[-18,4],[-11,0]],'#719ad2')
   shape([[9,1],[-13,12],[-8,4]],'#ebf6ff')
   shape([[-2,6],[-13,12],[-10,9]],'#f9814c')
  }
  shape([[21,0],[1,6],[-12,4],[-12,-4],[1,-6]],'#ebfcff')
  shape([[13,0],[0,3],[-3,0],[0,-3]],'#15304a')
  g.fillStyle='#43cfc2';g.fillRect(-11,-4,3,8)
  g.restore()
 }
 function dock(g,X,Y,r,time,open){
  g.save();g.translate(X,Y)
  let color=open?'#ffce82':'#b3b7ca'
  fog(g,0,0,r*1.8,color,.26);ring(g,0,0,r,color+'77',1.3)
  g.save();g.rotate(time*.4)
  for(let j=0;j<4;j++){g.rotate(tau/4);ring(g,0,0,r,color,3,-.22,.22)}
  g.restore();g.rotate(-.3)
  for(let i=0;i<2;i++){
   g.rotate(Math.PI);g.fillStyle='#bbc8da';g.fillRect(0,-2,26,4)
   g.fillStyle='#618bd4';g.fillRect(14,-12,12,24)
   for(let j=0;j<2;j++)for(let k=0;k<4;k++){g.fillStyle='#203b73';g.fillRect(15+5.6*j,-11+k*5.8,4.6,4.8)}
  }
  ring(g,0,0,11,'#dceafa',5);ring(g,0,0,6,color,3);fog(g,0,0,10,'#fff2bf')
  g.restore()
 }
 return {sky,planet,ship,dock,ring,fog}
})()