import numpy as np, json,time,hashlib
from pathlib import Path
from scipy.io import loadmat
from scipy.optimize import minimize
from jets import Net,check
assert hashlib.sha256(Path('data/wake.mat').read_bytes()).hexdigest()=='99d9e1f9da7d2dff113ff2723373237b455e2de6c6747ac681846fe86fbba3d0'
raw=loadmat('data/wake.mat');X=raw['X_star'];T=raw['t'].ravel()[:21]
U=raw['U_star'][:,:,:21].transpose(2,0,1)
P=raw['p_star'][:,:21].T.copy();P-=P.mean(1,keepdims=True)
hold=[3,8,13,18]
rng=np.random.default_rng(1773)
obs=[rng.choice(len(X),90,False) if i not in hold else np.array([],int) for i in range(21)]
Y=np.vstack([a[o] for a,o in zip(U,obs)])
Z=np.vstack([np.c_[X[o],np.full(len(o),t)] for t,o in zip(T,obs)])
n=len(Y)
def features(z):
 x,y,t=z.T
 f=np.zeros((5,len(x),3))
 f[0]=np.stack([(x-4.5)/2,y,t-1],1)
 f[1,:,0]=.5;f[2,:,1]=1;f[3,:,2]=1
 return f
def net():return Net([3,36,36,36,36,3],331)
def train(phys):
 model=net();start=time.time()
 F=features(Z);v0=np.r_[model.init,1.]
 def loss(w,report=False):
  alpha=.2 if phys else 0.;nu=.025*w[-1]
  if phys:
   z=model.forward(w[:-1],F)
  else:
   # Ordinary dense forward. Pressure head receives no supervision.
   z=F[0];pairs=[];off=0
   for i,j in model.shapes:
    W=w[off:off+i*j].reshape(i,j);off+=i*j
    pairs.append((z,W));z=z@W+w[off:off+j];off+=j
    if j!=3:z=np.tanh(z)
  e=(z[0,:,:2] if phys else z[:,:2])-Y
  ld=(e*e).sum()/n
  if not phys:
   if report:return [ld]
   g=np.c_[2*e/n,np.zeros(n)];gr=[]
   for i in range(len(pairs)-1,-1,-1):
    a,W=pairs[i];gr.append(np.r_[(a.T@g).ravel(),g.sum(0)])
    if i:g=(g@W.T)*(1-a*a)
   return ld,np.r_[np.concatenate(gr[::-1]),0.]
  a,b,c,t,h=z
  r=t[:,:2]+a[:,0:1]*b[:,:2]+a[:,1:2]*c[:,:2]-nu*h[:,:2]+np.c_[b[:,2],c[:,2]]
  div=b[:,0]+c[:,1]
  lp=(np.sum(r*r)+div@div)/n
  if report:return [ld,lp,nu]
  g=np.zeros_like(z);q=2*alpha*r/n;d=2*alpha*div/n
  g[0,:,:2]=2*e/n;g[0,:,0]+=np.sum(q*b[:,:2],1);g[0,:,1]+=np.sum(q*c[:,:2],1)
  g[1,:,:2]=q*a[:,0:1];g[2,:,:2]=q*a[:,1:2]
  g[1,:,0]+=d;g[2,:,1]+=d
  g[1,:,2]=q[:,0];g[2,:,2]=q[:,1]
  g[3,:,:2]=q;g[4,:,:2]=-nu*q
  return ld+alpha*lp,np.r_[model.reverse(g),-.025*np.sum(q*h[:,:2])]
 grad=check(loss,v0);step=0;history=[]
 name='pinn' if phys else 'baseline'
 def cb(w):
  nonlocal step
  if step in [0,1,10,50,100,200,400,800,1200,1600,2000,2500,3000]:
   r=[step]+loss(w,True)+[time.time()-start];print(name,r,flush=True);history.append(r)
   np.save('data/'+name+'_'+str(step)+'.npy',w)
  step+=1
 cb(v0)
 opt=minimize(loss,v0,jac=True,method='L-BFGS-B',bounds=[(None,None)]*(len(v0)-1)+[(0,4)],callback=cb,options=dict(maxiter=3000,ftol=1e-15,gtol=1e-10,maxcor=25))
 duration=time.time()-start
 np.save('data/'+name+'.npy',opt.x)
 Path('data/'+name+'.json').write_text(json.dumps(dict(grad=grad,history=history,seconds=duration,it=opt.nit,final=loss(opt.x,True),message=str(opt.message))))
if __name__=='__main__':
 train(False);train(True)