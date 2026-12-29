"""Local 3x3 periodic CNN using the same fixed feature lift and diffusion prior."""
from model import encode,rel,mask,fft,real,DT,np,json,time,Path
def patches(z):
 a=z.reshape(-1,32,32,z.shape[-1])
 return np.concatenate([np.roll(a,(i,j),axis=(1,2)) for i in (-1,0,1) for j in (-1,0,1)],axis=-1).reshape(len(z),-1)
def predict(p,a,scale,target=None):
 z,base=encode(a,scale);cache=[]
 for i in '012':
  f=patches(z);t=f@p[i]+p[i+'b']
  s=1/(1+np.exp(-np.clip(t,-100,100)))
  cache.append((f,s+t*s*(1-s)))
  z=t*s
 out=base+DT*scale*real(fft((z@p['Q']).reshape(a.shape))*mask)
 if target is None:return out
 e=(out-target)/(DT*scale);grad=2*real(fft(e)*mask).reshape(-1,1)/e.size
 g={'Q':z.T@grad};grad=grad@p['Q'].T
 for i,(f,d) in zip('210',cache[::-1]):
  t=grad*d;g[i]=f.T@t;g[i+'b']=t.sum(0)
  if i!='0':
   h=(t@p[i].T).reshape(-1,32,32,9,8)
   grad=sum(np.roll(h[:,:,:,3*k+l,:],(1-k,1-l),axis=(1,2)) for k in range(3) for l in range(3)).reshape(-1,8)
 return np.mean(e*e),g
def init():
 rng=np.random.default_rng(671);p={'Q':rng.normal(size=(8,1))*.36}
 for i in '012':
  n=45 if i=='0' else 72
  p[i]=rng.normal(size=(n,8))*np.sqrt(2/n);p[i+'b']=np.zeros(8)
 return p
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
   Path('qa/'+name+'.json').write_text(json.dumps(dict(scale=scale,history=hist,best=epoch,params=sum(z.size for z in p.values()))))

if __name__=='__main__':train(np.load('data/train.npy'),np.load('data/val.npy'),2400,'cnn')