import numpy as np, json, sys
from pathlib import Path
import base64
def field(s):return np.frombuffer(base64.b64decode(s),'<f4')
def check(d):
 assert np.isfinite(d).all()
 return float(abs(d).max())
def plain(q,w):
 for k,(i,j) in enumerate(net().shapes):
  q=q@w[:i*j].reshape(i,j)+w[i*j:i*j+j]
  w=w[i*j+j:]
  if j!=3:q=np.tanh(q)
 return q
assert Path('release/front.js').read_bytes()!=b''
data=json.loads(Path('release/front.js').read_text()[8:-1])
assert len(data['history'])==17
for (u,r),h in zip(data['fields'],data['history']):
 ref=field(data['ref']).astype(float)
 assert abs(np.linalg.norm(field(u)-ref)/np.linalg.norm(ref)-h[5])<1e-6
 assert abs(np.sqrt(np.mean(field(r).astype(float)**2))-h[6])<1e-6
assert len(field(data['points']))==4240
print('Verified Burgers checkpoints:',len(data['history']))
if '--wake' not in sys.argv:sys.exit(0)
from wake import *
logs=[]
for k in range(13):
 models=json.loads(Path('release/f%d.js'%k).read_text()[12:-2])
 for d,name in zip(models,['baseline','pinn']):
  h=d['history'][k]
  w=np.load('data/'+name+'_'+str(h[0])+'.npy')
  if k==12:assert np.array_equal(np.load('data/'+name+'.npy'),w)
  if name=='pinn':assert abs(w[-1]*.025-h[3])<1e-13
  a=plain(features(Z)[0],w)
  assert abs(((a[:,:2]-Y)**2).sum()/n-h[1])<1e-10
  pred=np.array([plain(features(np.c_[X,np.full(5000,t)])[0],w) for t in T])
  e=check(np.linalg.norm(pred[:,:,:2],axis=2)-field(d['speed']).reshape(21,5000))
  assert e<1e-7
  l=np.linalg.norm((pred[:,:,:2]-U)[hold])/np.linalg.norm(U[hold])
  assert abs(l-d['scores']['time'])<1e-9
  if name=='pinn':
   p=pred[:,:,2];p-=p.mean(1,keepdims=True)
   assert check(p-field(d['p']).reshape(21,5000))<1e-7
   z=net().forward(w[:-1],features(Z));a,b,c,t,hess=z
   r=t[:,:2]+a[:,0:1]*b[:,:2]+a[:,1:2]*c[:,:2]-h[3]*hess[:,:2]+np.c_[b[:,2],c[:,2]]
   assert abs(np.mean((r*r).sum(1)+(b[:,0]+c[:,1])**2)-h[2])<1e-11
  logs.append([name,h[0],e,float(l)])
Path('tests/verification.json').write_text(json.dumps(logs,indent=2))
print(len(logs),max(i[2] for i in logs),logs[-2:])