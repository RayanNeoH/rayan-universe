"""Real FNO residual operator. Matrix layout [in,out]; complex gradients encode dR+i dI."""
from ns import *
N=32;C=8;M=7
modes=[(j,i) for j in range(M+1) for i in range(-M,M+1) if j or i>=0]
pos=np.array([j*N+i%N for j,i in modes])
neg=np.array([(-j)%N*N+(-i)%N for j,i in modes])
x,y,r,mask=grid(N)
lift=np.stack([np.ones_like(x),1j*y/np.maximum(r,1),-1j*x/np.maximum(r,1),1j*x*.36,1j*y*.36])
def encode(a,scale):
 w=fft(a);z=real(w[:,None]*lift)/scale
 return z.transpose(0,2,3,1).reshape(-1,5),real(w*np.exp(-nu*DT*r))
def spectral(z):
 return np.fft.fft2(z.reshape(-1,N,N,C),axes=(1,2)).reshape(-1,N*N,C)[:,pos].transpose(1,0,2)
def inverse(z):
 a=np.zeros((z.shape[1],N*N,C),complex)
 a[:,pos]=z.transpose(1,0,2);a[:,neg]=z.conj().transpose(1,0,2)
 return np.fft.ifft2(a.reshape(-1,N,N,C),axes=(1,2)).real.reshape(-1,C)
def init(seed=671):
 rng=np.random.default_rng(seed);p={'L':rng.normal(size=(5,C))*.44,'Q':rng.normal(size=(C,1))*.36}
 for i in '012':
  p['A'+i]=rng.normal(size=(C,C))*.32
  p['b'+i]=np.zeros(C)
  w=(rng.normal(size=(len(pos),C,C))+1j*rng.normal(size=(len(pos),C,C)))*.048
  w[0]=w[0].real
  p['W'+i]=w
 return p
def predict(p,a,scale,target=None):
 z,base=encode(a,scale);z0=z
 z=z@p['L'];cache=[]
 for i in '012':
  f=spectral(z)
  t=z@p['A'+i]+p['b'+i]+inverse(f@p['W'+i])
  s=1/(1+np.exp(-np.clip(t,-100,100)))
  cache.append((z,f,s+t*s*(1-s)))
  z=t*s
 delta=(z@p['Q']).reshape(a.shape)
 out=base+DT*scale*real(fft(delta)*mask)
 if target is None:return out
 e=(out-target)/(DT*scale)
 grad=2*real(fft(e)*mask).reshape(-1,1)/e.size
 g={'Q':z.T@grad};grad=grad@p['Q'].T
 for i,(z,f,deriv) in zip('210',cache[::-1]):
  t=grad*deriv
  g['b'+i]=t.sum(0);g['A'+i]=z.T@t
  h=spectral(t);gw=f.conj().transpose(0,2,1)@h*(2/N**2);gw[0]=gw[0].real*.5
  g['W'+i]=gw
  grad=t@p['A'+i].T+inverse(h@p['W'+i].conj().transpose(0,2,1))
 g['L']=z0.T@grad
 return np.mean(e*e),g
def rel(a,b):return np.sqrt(((a-b)**2).sum((-1,-2))/(b*b).sum((-1,-2)))
def train(train,val,updates,name):
 scale=float(train.std(dtype='d'));p=init();rng=np.random.default_rng(1993)
 train=train.astype(float);val=val.astype(float);start=time.time()
 m={k:0 for k in p};v=m.copy();hist=[];best=1e9;losses=[]
 for it in range(1,updates+1):
  i=rng.integers(len(train),size=6);j=rng.integers(train.shape[1]-1,size=6)
  loss,g=predict(p,train[i,j],scale,train[i,j+1]);losses.append(loss)
  lr=.003*(.15+.85*np.cos(np.pi*.5*it/updates)**2)
  for k in p:
   m[k]=.9*m[k]+.1*g[k];v[k]=.999*v[k]+.001*abs(g[k])**2
   p[k]-=lr*m[k]/(1-.9**it)/(np.sqrt(v[k]/(1-.999**it))+1e-8)
  if it in (1,50,updates) or it%200==0:
   a=val[:,0]
   for n in range(10):
    a=predict(p,a,scale)
    if n==0:single=float(rel(a,val[:,1]).mean())
   err=float(rel(a,val[:,10]).mean())
   row=[it,float(np.mean(losses)),single,err,time.time()-start];losses=[]
   print(row,flush=True);hist.append(row)
   if err<best:
    best=err;epoch=it;np.savez('data/'+name+'.npz',**p)
   Path('qa/'+name+'.json').write_text(json.dumps(dict(scale=scale,history=hist,best=epoch,params=sum(z.size for z in p.values())+3*(len(pos)-1)*C*C)))
