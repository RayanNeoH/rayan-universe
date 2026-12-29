from adaptive import *
import research as net
d=Path('v7/data')
def make(q):
 i,c,h,L=q;z,log=run(np.array([family(j,h) for j in range(i,i+c)]),64,L)
 assert np.isfinite(z).all() and np.isfinite(log).all()
 np.savez(d/f'{i}.npz',z=z,log=log)
def samples(i):return np.load(d/f'{i}.npz')['z']
def train(job):
 kind,s=job
 p=dict(np.load('study/roll%d.npz'%s));rng=np.random.default_rng(9000+s)
 data=np.concatenate([samples(j) for j in range(5000,5096,8)])
 if kind=='wide':data[48:]=np.concatenate([samples(j) for j in range(5200,5248,8)])
 val=np.concatenate([samples(5400),samples(5500)])
 m={k:0 for k in p};v=m.copy();hist=[];best=np.inf;start=time.time();seen=set();ls=[]
 for it in range(601):
  if it:
   i=rng.integers(96,size=3);j=rng.integers(8,size=3);seen.update(zip(i,j))
   a=data[i[:,None],j[:,None]+np.arange(6)].swapaxes(0,1)
   loss,g=net.grad(p,a[0],a[1:]);ls.append(loss);assert np.isfinite(loss)
   rate=.00035*(.1+.9*np.cos(np.pi*it/1200)**2)
   for k in p:
    m[k]=.9*m[k]+.1*g[k];v[k]=.999*v[k]+.001*abs(g[k])**2
    p[k]-=rate*m[k]/(1-.9**it)/(np.sqrt(v[k]/(1-.999**it))+1e-8)
  if it%100==0:
   z=val[:,0]
   for _ in range(10):z=net.predict(p,z,net.sig)
   err=net.rel(z,val[:,10]);assert np.isfinite(err).all()
   hist.append([it,float(np.mean(ls)) if ls else None,*err.reshape(2,-1).mean(1),len(seen),time.time()-start]);ls=[]
   if err.mean()<best:
    best=err.mean();epoch=it;np.savez(d/f'{kind}{s}.npz',**p)
   (d/f'{kind}{s}.json').write_text(json.dumps(dict(best=epoch,hist=hist)))
 print(job,epoch,best,round(time.time()-start),flush=True)
if __name__=='__main__':
 jobs=[(i,8,False,12) for i in range(5000,5096,8)]+[(i,8,True,12) for i in range(5200,5248,8)]+[(5400,8,False,10),(5500,8,True,10),(6000,16,False,50),(6100,16,True,50)]
 with ProcessPoolExecutor(5) as e:list(e.map(make,jobs))
 print('validated generation',flush=True)
 with ProcessPoolExecutor(6) as e:list(e.map(train,[(k,s) for k in ['local','wide'] for s in [671,672,673]]))