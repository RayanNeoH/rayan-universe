const {Garden,field}=require('./release/brain')
for(const kind of ['ring','line','xor','spiral']){
const tr=field(kind,240,.04,3127),te=field(kind,120,.04,57193),m=new Garden(2,8,'tanh',79)
const t=performance.now(),initial=m.loss(tr)
for(let i=0;i<400;i++)m.step(tr,.02,0)
console.log(kind,Math.round(performance.now()-t),initial.loss,m.loss(tr).loss,m.loss(te))}