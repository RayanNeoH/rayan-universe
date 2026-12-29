from research import *
import cnn
def metrics(b,t):
 axes=(-1,-2)
 def diag(a):
  w=abs(fft(a))**2
  return (.5*(w/np.maximum(r,1)).sum(axes),.5*w.sum(axes))
 e,z=diag(b);E,Z=diag(t)
 diff=rel(b,t);over=diff>=.1;hit=over.any(1)
 first=np.where(hit,over.argmax(1),51)
 rE=(np.diff(e-E,axis=1)/DT+nu*((z-Z)[:,1:]+(z-Z)[:,:-1]))
 corr=(b*t).mean(axes)/(2*np.sqrt(z*Z))
 ratio=np.sqrt(z/Z)
 out=dict(censored=int((~hit).sum()),first=first.tolist(),e=diff.mean(0).tolist(),q=np.percentile(diff,[10,50,90],axis=0).tolist(),abs=np.sqrt(((b-t)**2).mean(axes)).mean(0).tolist(),rho=corr.mean(0).tolist(),amp=ratio.mean(0).tolist(),balance=np.abs(rE).mean(0).tolist(),maxPeak=float(abs(b).max()),E=e.mean(0).tolist(),Z=z.mean(0).tolist())
 assert np.isfinite(diff).all()
 return out
def score(name):
 t=np.load(d/'ref.npy');a=t[:,0];z=[a]
 if name=='coarse':return metrics(Solver(32).roll(a,50,4),t)
 if name=='sensitive':
  noise=np.stack([initial(3200+i) for i in range(32)])
  noise*=.001*np.linalg.norm(a,axis=(1,2),keepdims=True)/np.linalg.norm(noise,axis=(1,2),keepdims=True)
  return metrics(Solver(64).roll(a+noise,50,4),t)
 old=name in ['cnn','fno'];q=name.replace('tf','base')
 p=dict(np.load((Path('data') if old else d)/(q+'.npz')))
 log=json.loads(((Path('qa') if old else d)/(q+'.json')).read_text())
 fn=cnn.predict if name=='cnn' else predict
 for i in range(50):z.append(fn(p,t[:,i] if name.startswith('tf') else z[-1],sig))
 return dict(metrics(np.stack(z,1),t),training=log)
if __name__=='__main__':
 np.save(d/'ref.npy',Solver(64).roll(np.stack([initial(2000+i) for i in range(32)]),50,4))
 names=['coarse','sensitive','cnn','fno']+[k+str(i) for k in ['base','tf','roll','long','more','phys'] for i in [671,672,673]]
 with ProcessPoolExecutor(5) as ex:out=dict(zip(names,ex.map(score,names)))
 for k,v in out.items():print(k,np.round(np.array(v['e'])[[1,10,20,50]]*100,3),v['censored'],round(v['maxPeak'],2),flush=True)
 (d/'scores.json').write_text(json.dumps(out,allow_nan=False))