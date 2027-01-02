(()=>{
const n=Chip.nodes.find(x=>x.branch&&document.getElementById(x.branch.returnId))
const link=document.getElementById(n.branch.returnId),bar=link.parentElement
const index=document.createElement('a')
index.href='../learn/index.html';index.id='learning';index.textContent='航线'
link.before(index)
const foot=document.createElement('a')
foot.id='rejoin'
document.querySelector('footer').before(foot)
if(n.id==='polish'){
 const light=document.getElementById('light')
 foot.after(light)
 light.className='extraLight'
 light.textContent='前置实验 · 以光刻芯 →'
}
bar.classList.add('chipLinks')
function update(){
 const s=Chip.read().at[n.id]||0
 link.href=foot.href=Chip.url(n)
 link.textContent='回第 '+(n.i+1)+' 章'+(s===syllabus[n.i][6].length?' · 已完成':s?' · 第 '+(s+1)+' 步':'')+' →'
 foot.textContent='← 返回硅晶侦探 · '+n.label+(s===syllabus[n.i][6].length?'已完成，回主线继续':s?'，继续第 '+(s+1)+' 步':'，从本章开始')
}
update();window.addEventListener('pageshow',update);window.addEventListener('storage',update)
})()