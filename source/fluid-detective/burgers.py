import numpy as np, time,json
from pathlib import Path
from scipy.optimize import minimize
from jets import Net,check
nu=.01/np.pi
def features(x,t):
 z=np.zeros((4,len(x),4));s=60*x;h=np.tanh(22*x)
 z[0]=np.stack([x,2*t-1,np.arcsinh(s)/5,h],1)
 z[1,:,0]=1;z[1,:,2]=12/np.sqrt(1+s*s);z[1,:,3]=22*(1-h*h)
 z[2,:,1]=2;z[3,:,2]=-720*s/(1+s*s)**1.5;z[3,:,3]=-2*22**2*h*(1-h*h)
 return z
def reference(x,t,n):
 # Cole-Hopf, below: Gaussian convolution of the periodic extension.
 y=np.linspace(-2,2,n,endpoint=False)
 out=[-np.sin(np.pi*x)]
 for a in t[1:]:
  z=x[:,None]-y
  log=-np.cos(np.pi*z)/(2*np.pi*nu)-y**2/(4*nu*a)
  r=np.exp(log-log.max(1,keepdims=True))
  out.append(-(r*np.sin(np.pi*z)).sum(1)/r.sum(1))
 return np.array(out)
def train():
 net=Net([4,28,28,28,1],942)
 rng=np.random.default_rng(708)
 n=1800;m=160
 x=np.r_[rng.uniform(-1,1,1200),rng.uniform(-.06,.06,600),rng.uniform(-1,1,m),np.tile([-1.,1.],m//2)]
 t=np.r_[rng.uniform(0,1,n),np.zeros(m),rng.uniform(0,1,m)]
 F=features(x,t);target=-np.sin(np.pi*x[n:n+m])
 def loss(w,stats=False):
  z=net.forward(w,F);u,v,a,b=z[:,:n,0];f=a+u*v-nu*b
  ic=z[0,n:n+m,0]-target;bc=z[0,n+m:,0]
  terms=np.array([np.mean(q*q) for q in [f,ic,bc]])
  if stats:return terms.tolist()
  g=np.zeros_like(z);g[:,:n,0]=np.stack([v,u,np.ones(n),np.full(n,-nu)])*(2*f/n)
  g[0,n:n+m,0]=10*ic/m;g[0,n+m:,0]=10*bc/m
  return terms@[1,5,5],net.reverse(g)
 grad=check(loss,net.init)
 start=time.time();history=[];saved={};step=0
 def cb(w):
  nonlocal step
  if step in [0,1,5,15,30,60,100,200,400,600,900,1200,1600,2000,2500,3000,3500]:
   rec=[step]+loss(w,True)+[time.time()-start]
   history.append(rec);saved[str(step)]=w.copy()
   print(rec,flush=True)
  step+=1
 cb(net.init)
 opt=minimize(loss,net.init,jac=True,method='L-BFGS-B',callback=cb,options=dict(maxiter=3500,ftol=1e-15,gtol=1e-10,maxcor=35))
 duration=time.time()-start
 if str(opt.nit) not in saved:
  history.append([opt.nit]+loss(opt.x,True)+[duration]);saved[str(opt.nit)]=opt.x
 np.savez('data/burgers_weights.npz',**saved)
 Path('data/burgers_log.json').write_text(json.dumps(dict(grad=grad,history=history,seconds=duration,message=str(opt.message))))
if __name__=='__main__':train()
