"""Forward jets (value, spatial derivatives, time, Laplacian), reverse adjoints."""
import numpy as np
class Net:
 def __init__(self,dims,seed):
  rng=np.random.default_rng(seed)
  self.shapes=list(zip(dims,dims[1:]))
  self.init=np.concatenate([np.r_[rng.normal(size=i*j)*np.sqrt(2/(i+j)),np.zeros(j)] for i,j in self.shapes])
 def forward(self,w,x):
  self.cache=[];off=0
  for k,(i,j) in enumerate(self.shapes):
   W=w[off:off+i*j].reshape(i,j);off+=i*j
   z=(x.reshape(-1,i)@W).reshape(*x.shape[:2],j)
   z[0]+=w[off:off+j];off+=j
   self.cache.append((x,W,z))
   if k==len(self.shapes)-1:return z
   y=np.tanh(z[0]);a=1-y*y
   x=z*a;x[0]=y;x[-1]-=2*y*a*(z[1:-2]**2).sum(0)
 def reverse(self,g):
  grads=[]
  for k in range(len(self.cache)-1,-1,-1):
   x,W,z=self.cache[k]
   if k<len(self.cache)-1:
    y=np.tanh(z[0]);a=1-y*y;b=-2*y*a;c=-2*a*a-2*y*b
    h=g*a
    h[0]+=b*(g[1:]*z[1:]).sum(0)+c*g[-1]*(z[1:-2]**2).sum(0)
    h[1:-2]+=2*b*z[1:-2]*g[-1]
    g=h
   flat=g.reshape(-1,W.shape[1])
   grads.append(np.r_[(x.reshape(-1,W.shape[0]).T@flat).ravel(),g[0].sum(0)])
   if k:g=(flat@W.T).reshape(x.shape)
  return np.concatenate(grads[::-1])
def check(fun,w):
 r=np.random.default_rng(29);d=r.normal(size=len(w));d/=np.linalg.norm(d)
 e=1e-6;a=(fun(w+e*d)[0]-fun(w-e*d)[0])/(2*e);b=fun(w)[1]@d
 print('gradient check',a,b,flush=True)
 assert abs(a-b)<1e-5*max(1,abs(b))
 return [float(a),float(b)]
