from pathlib import Path
import numpy as np,json
p=Path('generated');p.mkdir(exist_ok=True)
def save(n,t):(p/n).write_text(t,encoding='utf8')
def add(n):return Path(n).read_text()
data=json.loads(add('study/scores.json'))
for k,v in data.items():
 if 'training' in v:v['training']['params']=1544 if k=='cnn' else 43464
save('study.js','const study='+json.dumps(data,separators=(',',':'))+';')
models={}
for k in ['base','more','roll','long','phys']:
 params={i:np.ascontiguousarray(a).view(float).flatten().tolist() for i,a in np.load('study/'+k+'671.npz').items()}
 models[k]=dict(params=params,scale=.6366490559906329)
save('weights.js','const weights='+json.dumps(models,separators=(',',':'))+';')
