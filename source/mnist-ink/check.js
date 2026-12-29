const fs=require('fs'),vm=require('vm'),ref=require('./refs.json')
const code=['net','infer'].map(n=>fs.readFileSync('release/'+n+'.js','utf8')).join('\n')
let max=0,act=0
for(let i=0;i<10;i++){
 const r=vm.runInNewContext(code+'\ninfer(sample('+i+'))',{atob})
 for(const k of ['mlp','cnn','layer'])r[k].forEach((v,j)=>{let d=Math.abs(v-ref[k][i][j]);if(k==='layer')act=Math.max(act,d);else max=Math.max(max,d)})
}
console.log({max,act});if(max>1e-5||act>1e-5)throw Error('mismatch')