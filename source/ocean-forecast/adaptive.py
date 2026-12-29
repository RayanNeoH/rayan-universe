from ns import *
from replay import strong
from concurrent.futures import ProcessPoolExecutor
def run(a,n=64,nsteps=50,factor=1):
 s=Solver(n);w=project(fft(a),n);K=n//3
 frames=[a];log=[]
 def diag(w):
  q=abs(w)**2
  return np.stack([(q/np.maximum(s.r,1)).sum((-2,-1))/2,q.sum((-2,-1))/2,(q*s.r).sum((-2,-1))])
 def speed(z):return np.max(abs(real(z*s.u))+abs(real(z*s.v)))
 g=diag(w)
 for step in range(nsteps):
  left=DT;sub=0;maxc=0
  while left>1e-14:
   v=speed(w);h=left/max(1,int(np.ceil(left/min(.04,.52*2*np.pi/n/max(v,1e-10),.45/(nu*2*K*K))*factor)))
   for retry in range(8):
    f=s.rhs;r=f(w);wb=w+h*r/2;b=f(wb);wc=w+h*b/2;c=f(wc);wd=w+h*c;d=f(wd)
    t=w+h/6*(r+2*b+2*c+d)
    G=diag(t)
    B=(g+2*diag(wb)+2*diag(wc)+diag(wd))/6
    defect=abs(G[:2]-g[:2]+h*nu*np.array([2*B[1],B[2]]))/np.maximum(g[:2],1e-18)
    if np.isfinite(t).all() and (G[:2]<=g[:2]*(1+1e-10)+1e-20).all() and defect.max()<1e-5:break
    h*=.5
   else:raise ArithmeticError('rejected')
   w=t;g=G;left-=h;sub+=1;maxc=max(maxc,h*v*n/(2*np.pi))
   assert sub<=320
  frames.append(real(project(w,32)));log.append([sub,maxc,h,float(g[0].max()),float(g[1].max())])
 return np.stack(frames,1),np.array(log)
def family(i,hard):
 if not hard:return initial(i)
 rng=np.random.default_rng(44400+i);y,x=np.mgrid[:32,:32]*np.pi/16
 a=initial(i)
 if i%3==0:a=a+.65*np.sin(y+rng.random()*5)+.16*np.cos(7*x+4*y)
 if i%3==1:
  a*=.6
  for j in range(12):
   h=rng.uniform(.21,.72)
   a+=(-1)**j*np.exp((np.cos(x-6*rng.random())+np.cos(y-6*rng.random())-2)/h**2)
 a=real(fft(a)*grid(32)[3])
 return a*min(rng.uniform(.85,1.55)/a.std(),7.5/np.abs(a).max())
def check(job):
 n,f=job;y,x=np.mgrid[:32,:32]*np.pi/16
 a=np.array([strong(4),strong(6),initial(4201),family(4205,True),np.sin(2*x)*np.cos(2*y),0*x])
 z,l=run(a,n,50,f)
 np.savez('v7/qa/ref%d-%d.npz'%(n,f),z=z,log=l)
 return l[:,0].max()
if __name__=='__main__':
 jobs=[(64,1),(64,2),(128,1)]
 with ProcessPoolExecutor(3) as ex:print(list(ex.map(check,jobs)),flush=True)
 z,b,c=[np.load('v7/qa/ref%d-%d.npz'%j)['z'] for j in jobs]
 err=lambda b:np.linalg.norm(b-z,axis=(-1,-2))/np.maximum(np.linalg.norm(b,axis=(-1,-2)),1e-12)
 tg=float(abs(z[4,-1]-z[4,0]*np.exp(-nu*8*8)).max())
 q={'half':err(b).max(1).tolist(),'fine':err(c).max(1).tolist(),'TG':tg}
 print(q);Path('v7/qa/convergence.json').write_text(json.dumps(q))
 assert tg<1e-9 and max(q['half'])<.002 and max(q['fine'][2:])<.003