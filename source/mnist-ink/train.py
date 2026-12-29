import numpy as np, hashlib,json,time,base64
from pathlib import Path
assert hashlib.sha256(Path('mnist.npz').read_bytes()).hexdigest()=='731c5ac602752760c8e48fbffcf8c3b850d9dc2a2aedcf2cc48468fc17b673d1'
D=np.load('mnist.npz',allow_pickle=False)
rng=np.random.default_rng(41627)
perm=rng.permutation(60000)
X=D['x_train'][perm].astype('f')/255
Y=D['y_train'][perm]
np.save('split.npy',perm)
def patches(x,k):
 b,h,_,c=x.shape;n=(h-k)//2+1
 return np.lib.stride_tricks.as_strided(x,(b,n,n,k,k,c),tuple(x.strides[i]*m for i,m in [(0,1),(1,2),(2,2),(1,1),(2,1),(3,1)]),writeable=False).reshape(-1,k*k*c)
def forward(p,x,train=False):
 b=len(x);cache=[]
 if len(p)==8:
  for i,k,n,c in [(0,5,12,8),(2,4,5,16)]:
   a=patches(x.reshape(b,28,28,1) if i==0 else x,k)
   x=np.maximum(a@p[i]+p[i+1],0).reshape(b,n,n,c)
   cache.append((a,x))
 z=x.reshape(b,-1);h=np.maximum(z@p[-4]+p[-3],0)
 l=h@p[-2]+p[-1];f=np.exp(l-l.max(1,keepdims=True));f/=f.sum(1,keepdims=True)
 return f,z,h,cache
def batch(p,x,y):
 b=len(x);f,z,h,c=forward(p,x)
 f[np.arange(b),y]-=1;f/=b
 dh=(f@p[-2].T)*(h>0)
 g=[z.T@dh,dh.sum(0),h.T@f,f.sum(0)]
 if c:
  delta=(dh@p[-4].T).reshape(b,5,5,16)
  for i in [1,0]:
   a,o=c[i];delta=(delta*(o>0)).reshape(-1,o.shape[-1])
   g=[a.T@delta,delta.sum(0)]+g
   if i:
    da=(delta@p[2].T).reshape(b,5,5,4,4,8)
    delta=np.zeros_like(c[0][1])
    for j in range(4):
     for k in range(4):delta[:,j:j+10:2,k:k+10:2]+=da[:,:,:,j,k]
 return g
def evalset(p,x,y):
 probs=np.concatenate([forward(p,x[i:i+256])[0] for i in range(0,len(x),256)])
 return float(-np.log(probs[np.arange(len(y)),y]+1e-30).mean()),float((probs.argmax(1)==y).mean()),probs
def fit(name,dims,epochs):
 start=time.time();p=[]
 for d,n in dims:p.extend([(rng.standard_normal((d,n))*np.sqrt(2/d)).astype('f'),np.zeros(n,'f')])
 m=[np.zeros_like(w) for w in p];v=[np.zeros_like(w) for w in p];best=999;history=[];step=0
 for e in range(epochs):
  ids=rng.permutation(55000);lr=.002 if e<epochs-3 else .00065
  for j in range(0,len(ids),128):
   step+=1;idx=ids[j:j+128];grads=batch(p,X[idx],Y[idx])
   for i,w in enumerate(p):
    a=grads[i];m[i]=.9*m[i]+.1*a;v[i]=.999*v[i]+.001*a*a
    w-=lr*np.sqrt(1-.999**step)/(1-.9**step)*m[i]/(np.sqrt(v[i])+1e-8)
  loss,acc,_=evalset(p,X[55000:],Y[55000:]);history.append([e+1,loss,acc,time.time()-start])
  if loss<best:
   best=loss;ep=e+1;opt=[w.copy() for w in p]
  print(name,history[-1],flush=True)
  Path(name+'.history').write_text(json.dumps(history))
 np.savez(name+'.npz',*opt)
 return opt,dict(epoch=ep,seconds=round(time.time()-start,2),val=history[ep-1][2])
if __name__=='__main__':
 nets={'mlp':fit('mlp',[(784,64),(64,10)],10),'cnn':fit('cnn',[(25,8),(128,16),(400,48),(48,10)],11)}
 xt=D['x_test'].astype('f')/255;yt=D['y_test'];out={};refs={}
 ids=[np.where(Y[:55000]==i)[0][0] for i in range(10)]
 sample=(X[ids]*255).round().astype('uint8')
 for name,(p,info) in nets.items():
  _,acc,f=evalset(p,xt,yt);mat=np.zeros((10,10),int);np.add.at(mat,(yt,f.argmax(1)),1)
  info.update(acc=acc,matrix=mat.tolist());print(name,info['acc'],info['seconds'])
  out[name]={**info,'weights':[base64.b64encode(w.astype('<f4').tobytes()).decode() for w in p]}
  prob,_,_,c=forward(p,X[ids]);refs[name]=prob.tolist()
  if c:refs['layer']=c[0][1].reshape(10,-1).tolist()
 out['samples']=base64.b64encode(sample.tobytes()).decode()
 Path('release/net.js').write_text('const NET='+json.dumps(out,separators=(',',':'))+';')
 Path('refs.json').write_text(json.dumps(refs))
 Path('metrics.json').write_text(json.dumps({k:{a:b for a,b in v.items() if a!='weights'} for k,v in out.items() if k!='samples'},indent=2))
