from pathlib import Path
import json, numpy as np, shutil, re
d=Path('v7/data')
runtime=Path('../../ocean-forecast')
out=Path('generated/release')
out.mkdir(parents=True,exist_ok=True)
for name in ['index.html','style.css','app.js','core.js','desk.js','six.js','lab.js','stats.js','stability.js']:
 shutil.copyfile(runtime/name,out/name)
for name in ['study.js','weights.js']:
 shutil.copyfile(Path('generated')/name,out/name)
app=(runtime/'app.js').read_text(encoding='utf8')
diff=json.loads(Path('qa/diffusion.json').read_text())['test']
app,n=re.subn(r'const diffuseTest=\[[^\]]*\]', 'const diffuseTest='+json.dumps(diff,separators=(',',':')).replace('e-','E-'),app)
assert n==1
(out/'app.js').write_text(app,encoding='utf8')
models={}
for kind in ['local','wide']:
 params={i:np.ascontiguousarray(a).view(float).flatten().tolist() for i,a in np.load(d/(kind+'671.npz')).items()}
 models[kind]=dict(params=params,scale=.6366490559906329)
tail=(runtime/'new.js').read_text(encoding='utf8')
tail=tail[tail.index('let rollTimer=0;'):]
(out/'new.js').write_text('Object.assign(weights,'+json.dumps(models,separators=(',',':'))+');const exp7='+(d/'results.json').read_text(encoding='utf8')+';\n'+tail,encoding='utf8')
