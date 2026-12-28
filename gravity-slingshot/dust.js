'use strict'
const Dust=(()=>{
 const targets=[[375,408,10,135],[223,300,74,105],[437,244,100,130],[206,174,90,135],[416,372,-10,105],[174,172,106,100],[146,153,112,105],[456,225,88,105]]
 function crosses(i,x,y,X,Y){
  const [a,b]=targets[i],u=X-x,v=Y-y
  const t=Math.max(0,Math.min(1,((a-x)*u+(b-y)*v)/(u*u+v*v||1)))
  return Math.hypot(x+t*u-a,y+t*v-b)<=18
 }
 return {targets,crosses}
})()
if(typeof module!=='undefined')module.exports=Dust