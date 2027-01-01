/* Public catalog. Stable keys are independent of title, order and coordinates. */
const systems=[
 {id:'tech',alias:'硅谷',name:'计算机与电子科技',color:'#69e9ff',shape:'lattice',x:-398,y:-164,tilt:-.32,works:[
  {id:'mnist-ink',title:'墨迹 · AI 眼中的数字',description:'写一位数字，比较两种神经网络。',type:'page',src:'mnist-ink/index.html',x:-198,y:116,ink:'#f4b888',shade:'#723d57',ring:-.42},
  {id:'neural-garden',title:'神经园丁 · 训练大脑',description:'种下两种花，教神经网络为它们分界。',type:'page',src:'neural-garden/index.html',x:194,y:166,ink:'#96f7bb',shade:'#216451',ring:.32},
  {id:'wafer-detective',title:'硅晶侦探 · 晶圆良率实验室',description:'从开关到封装，跟着十二章造芯课测晶圆、算良率、查异常。',type:'page',src:'wafer-detective/index.html',x:-205,y:-140,ink:'#ffc892',shade:'#94483f',ring:.58},
  {id:'lithography-lab',title:'以光刻芯 · 纳米光刻实验室',description:'分开两条光带，调焦、对准，再修正自己的纳米线路。',type:'page',src:'lithography-lab/index.html',x:198,y:-130,ink:'#c1adff',shade:'#413698',ring:-.54},
  {id:'cmp-lab',title:'硅上之流 · 晶圆抛光实验室',description:'为什么磨得一样多，却磨不平？追踪晶圆边缘，调查去除量差异。',type:'page',src:'cmp-lab/index.html',x:-32,y:315,ink:'#75f6e6',shade:'#91462a',ring:.16}
 ]},
 {id:'ideas',alias:'曙光',name:'创意想象',color:'#ffbd78',shape:'sun',x:0,y:-260,tilt:.14,works:[
  {id:'future-star',title:'给未来的自己发射一颗星',type:'page',src:'future-star/index.html',x:181,y:110}
 ]},
 {id:'ocean',alias:'潮汐',name:'海洋与湍流',color:'#5aafff',shape:'whirlpool',x:398,y:-164,tilt:-.5,works:[
  {id:'tide-art',title:'潮生 · 流场画室',type:'page',src:'tide/index.html',x:-202,y:113,ink:'#43eed3',shade:'#085675',ring:-.38},
  {id:'tide-lab',title:'潮生 · 湍流实验室',type:'page',src:'tide/lab.html',x:212,y:175,ink:'#8ebaff',shade:'#353594',ring:.44},
  {id:'fluid-detective',title:'流体侦探 · PINN 实验室',description:'通过 Burgers 方程与圆柱尾流，探索物理信息神经网络如何求解流动和反演参数。',type:'page',src:'fluid-detective/index.html',x:210,y:-100,ink:'#ff905b',shade:'#115e72',ring:.51},
  {id:'tide-atlas',title:'潮生 · 流场图鉴',type:'page',src:'tide/atlas.html',x:-54,y:466,ink:'#ffca7d',shade:'#933f5d',ring:-.85}
 ]},
 {id:'science',alias:'弦月',name:'数学与物理',color:'#bd9afe',shape:'crescent',x:-290,y:164,tilt:.42,works:[
  {id:'gravity-slingshot',title:'引力弹弓 · 星港速递',description:'驾驶快递飞船借力绕星，收集星尘，沿航迹测量引力。',type:'page',src:'gravity-slingshot/index.html',x:176,y:124,ink:'#82ffe1',shade:'#5331a1',ring:-.62}
 ]},
 {id:'simulation',alias:'镜像',name:'仿真模拟与数字孪生',color:'#ff8fae',shape:'binary',x:290,y:164,tilt:-.22,works:[
  {id:'ocean-forecast',title:'预见海洋 · 双生流场',description:'从同一片海出发，对照神经算子和数值积分的未来。',type:'page',src:'ocean-forecast/index.html',x:177,y:125,ink:'#67ffe2',shade:'#88425d',ring:-.46}
 ]}
]
const modules=new Map()
const catalog=new Map()
for(const item of systems.flatMap(s=>[s,...s.works])){
 if(!/^[a-z][a-z0-9-]*$/.test(item.id)||catalog.has(item.id))throw Error('Invalid or duplicate ID')
 catalog.set(item.id,item)
}
