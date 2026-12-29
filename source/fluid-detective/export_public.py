"""Public inference export. No reference or observation files are read."""
from pathlib import Path
import numpy as np
import json
steps=[0,1,10,50,100,200,400,800,1200,1600,2000,2500,3000]
def export(data,out):
 pairs=[]
 for i,n in enumerate(steps):
  pair=[]
  for name in ('baseline','pinn'):
   w=np.load(data/f'{name}_{n}.npy',allow_pickle=False)
   h=json.loads((data/f'{name}.json').read_text())['history'][i]
   assert w.shape==(4252,) and np.isfinite(w).all() and h[0]==n
   if n==3000:assert np.array_equal(w,np.load(data/f'{name}.npy',allow_pickle=False))
   item=dict(weights=w[:-1].tolist(),loss=h[1])
   if name=='pinn':
    assert abs(h[3]-.025*w[-1])<1e-12
    item.update(residual=h[2],nu=h[3])
   pair.append(item)
  pairs.append(dict(n=n,data=pair[0],pinn=pair[1]))
 out.write_bytes(('const snapshots='+json.dumps(pairs,separators=(',',':'),allow_nan=False)+';').encode())
if __name__=='__main__':
 Path('release').mkdir(exist_ok=True)
 export(Path('data'),Path('release/networks.js'))