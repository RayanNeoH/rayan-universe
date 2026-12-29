from tune import *
def assess(job):
 k,s=job
 netp=dict(np.load(('data/fno.npz' if k=='v3' else 'study/roll%d.npz'%s) if k in ['v3','roll'] else d/f'{k}{s}.npz'))
 def physical(a):
  v=abs(fft(a))**2;gridk=grid(32)[2];sp=.5*v/np.maximum(gridk,1)
  return sp.sum((1,2)),v.sum((1,2))/2,np.stack([sp[:,np.rint(np.sqrt(gridk))==j].sum(1) for j in range(1,15)],1)
 out={}
 for i in (6000,6100):
  ref=samples(i);a=ref[:,0];valid=np.ones(len(a),bool);rows=[]
  E,Z,_=physical(a);e=E;z=Z;peak=abs(a).max()
  for n in range(1,51):
   y=net.predict(netp,a,net.sig);t=ref[:,n]
   valid&=np.isfinite(y).all((1,2))&(abs(y).max((1,2))<=100)
   a=np.where(valid[:,None,None],y,0)
   E1,Z1,S=physical(a);e1,z1,T=physical(t);peak=max(peak,abs(a).max())
   def mean(x):return float(x[valid].mean()) if valid.any() else None
   rows.append([n,int(valid.sum()),mean(net.rel(a,t)),mean(np.sqrt(((a-t)**2).mean((1,2)))),mean(np.sqrt(Z1/z1)),mean((a*t).mean((1,2))/(2*np.sqrt(np.maximum(Z1*z1,1e-30)))),mean(abs(E1-e1)),mean(abs(Z1-z1)),mean(abs(S-T).sum(1)),mean(abs((E1-E-e1+e)/DT+nu*(Z1+Z-z1-z)))])
   E,Z,e,z=E1,Z1,e1,z1
  out[str(i)]=dict(rows=rows,peak=float(peak))
 if k in ['wide','local']:out['training']=json.loads((d/f'{k}{s}.json').read_text())
 return out
if __name__=='__main__':
 jobs=[('v3',671)]+[(k,s) for k in ['roll','local','wide'] for s in range(671,674)]
 with ProcessPoolExecutor(4) as ex:out={k+str(s):v for (k,s),v in zip(jobs,ex.map(assess,jobs))}
 (d/'results.json').write_text(json.dumps(out,allow_nan=False))
 for k,v in out.items():print(k,[(v[i]['rows'][0][2],v[i]['rows'][-1][1:3]) for i in ('6000','6100')])
 for k in ('v3','roll','local','wide'):
  print(k,[np.mean([v[i]['rows'][-1][2:] for name,v in out.items() if name.startswith(k)],0).round(5) for i in ['6000','6100']])