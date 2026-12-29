from model import *
from concurrent.futures import ProcessPoolExecutor
d=Path('study')
sig=.6366490559906329
diff=np.exp(-nu*DT*r)
def grad(p,a,targets,phys=False):
 trajectory=[];loss=0.;L=len(targets)
 for ref in targets:
  z0,base=encode(a,sig);z=z0@p['L'];cache=[]
  for i in '012':
   f=spectral(z);t=z@p['A'+i]+p['b'+i]+inverse(f@p['W'+i])
   s=1/(1+np.exp(-np.clip(t,-100,100)))
   cache.append((z,f,s+t*s*(1-s)));z=t*s
  a=base+DT*sig*real(fft((z@p['Q']).reshape(a.shape))*mask)
  err=(a-ref)/(DT*sig)
  l=(err**2).mean()
  der=2*err/(err.size*DT*sig)
  if phys:
   # frequency-weighted complex spectrum + projected budget mismatch
   e=real(fft(err)*r/16)
   weight=(1/np.maximum(r,1)+nu*DT)*mask
   b=real(fft(a)*weight);c=real(fft(ref)*weight)
   delta=.5*(a*b-ref*c).mean((-2,-1),keepdims=True)/(DT*sig**2)
   l+=.25*(e*err).mean()+2*(delta**2).mean()
   der+=.5*e/(err.size*DT*sig)+4*delta*b/(err.size*DT*sig**2)
  trajectory.append((z0,z,cache,der/L));loss+=l/L
 g={k:np.zeros_like(v) for k,v in p.items()};carry=0
 for z0,z,cache,der in trajectory[::-1]:
  dy=fft(der+carry)
  dz=DT*sig*real(dy*mask).reshape(-1,1)
  g['Q']+=z.T@dz;dz=dz@p['Q'].T
  for i,(z,f,deriv) in zip('210',cache[::-1]):
   t=dz*deriv;g['b'+i]+=t.sum(0);g['A'+i]+=z.T@t
   h=spectral(t);gw=f.conj().transpose(0,2,1)@h*(2/N**2);gw[0]=gw[0].real*.5
   g['W'+i]+=gw
   dz=t@p['A'+i].T+inverse(h@p['W'+i].conj().transpose(0,2,1))
  g['L']+=z0.T@dz
  back=(dz@p['L'].T).reshape(-1,N,N,5).transpose(0,3,1,2)
  carry=real(dy*diff+(fft(back)*lift.conj()).sum(1)/sig)
 return loss,g
def check():
 p=init(4);rng=np.random.default_rng(2)
 a=np.load('data/train.npy')[:2,:6].astype(float).swapaxes(0,1)
 dp={k:rng.normal(size=v.shape)+(1j*rng.normal(size=v.shape) if k.startswith('W') else 0) for k,v in p.items()}
 for i in '012':dp['W'+i][0]=dp['W'+i][0].real
 results=[]
 for L,phys in [(1,True),(5,False)]:
  def fn(t):return grad({k:p[k]+t*dp[k] for k in p},a[0],a[1:L+1],phys)
  h=1e-6;fd=(fn(h)[0]-fn(-h)[0])/(2*h);_,g=fn(0);exact=sum(np.vdot(g[k],dp[k]).real for k in g)
  print(fd,exact,flush=True);assert abs(fd-exact)<1e-6;results.append([fd,exact])
 (d/'grad.json').write_text(json.dumps(results))
def run(job):
 kind,seed=job;name=kind+str(seed)
 L=5 if kind=='roll' else 1
 a=np.concatenate([np.load(d/f'{i}.npy')[:,:51 if kind=='long' else 21] for i in range(0,200,40)])
 if kind=='more':a=np.concatenate([a]+[np.load(d/f'{i}.npy') for i in range(1000,1600,40)])
 val=np.load('data/val.npy').astype(float)
 p=init(seed);rng=np.random.default_rng(seed+1322)
 m={k:0 for k in p};v=m.copy();hist=[];best=np.inf;losses=[];start=time.time()
 updates=1800;seen=set()
 for it in range(1,updates+1):
  i=rng.integers(len(a),size=3);j=rng.integers(a.shape[1]-L,size=3)
  seen.update(zip(i,j))
  seq=a[i[:,None],j[:,None]+np.arange(L+1)].astype(float).swapaxes(0,1)
  loss,g=grad(p,seq[0],seq[1:],kind=='phys');losses.append(loss)
  lr=.003*(.15+.85*np.cos(np.pi*.5*it/updates)**2)
  for k in p:
   m[k]=.9*m[k]+.1*g[k];v[k]=.999*v[k]+.001*abs(g[k])**2
   p[k]-=lr*m[k]/(1-.9**it)/(np.sqrt(v[k]/(1-.999**it))+1e-8)
  if it==1 or it%300==0:
   z=val[:,0]
   for _ in range(10):z=predict(p,z,sig)
   err=float(rel(z,val[:,10]).mean());assert np.isfinite(err)
   hist.append([it,float(np.mean(losses)),err,len(seen),time.time()-start]);losses=[]
   if err<best:np.savez(d/(name+'.npz'),**p);best=err;epoch=it
   (d/(name+'.json')).write_text(json.dumps(dict(best=epoch,hist=hist)))
 print(name,epoch,best,round(time.time()-start),flush=True)
if __name__=='__main__':
 check()
 with ProcessPoolExecutor(6) as ex:list(ex.map(run,[(k,i) for k in ['roll','base','more','long','phys'] for i in [671,672,673]]))
