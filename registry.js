/* Public catalog. Stable keys are independent of title, order and coordinates. */
const systems=[
 {id:'tech',alias:'硅谷',name:'计算机与电子科技',color:'#69e9ff',shape:'lattice',x:-398,y:-164,tilt:-.32,works:[]},
 {id:'ideas',alias:'曙光',name:'创意想象',color:'#ffbd78',shape:'sun',x:0,y:-260,tilt:.14,works:[
  {id:'future-star',title:'给未来的自己发射一颗星',type:'page',src:'future-star/index.html',x:181,y:110}
 ]},
 {id:'ocean',alias:'潮汐',name:'海洋与湍流',color:'#5aafff',shape:'whirlpool',x:398,y:-164,tilt:-.5,works:[]},
 {id:'science',alias:'弦月',name:'数学与物理',color:'#bd9afe',shape:'crescent',x:-290,y:164,tilt:.42,works:[]},
 {id:'simulation',alias:'镜像',name:'仿真模拟与数字孪生',color:'#ff8fae',shape:'binary',x:290,y:164,tilt:-.22,works:[]}
]
const modules=new Map()
const catalog=new Map()
for(const item of systems.flatMap(s=>[s,...s.works])){
 if(!/^[a-z][a-z0-9-]*$/.test(item.id)||catalog.has(item.id))throw Error('Invalid or duplicate ID')
 catalog.set(item.id,item)
}