"""2-D periodic vorticity. Fourier coefficients normalized by N**2."""
import numpy as np,time,json
from pathlib import Path
nu=.008
DT=.16
def fft(a):return np.fft.fft2(a,norm='forward')
def real(a):return np.fft.ifft2(a,norm='forward').real
def grid(n):
 k=np.fft.fftfreq(n)*n
 x,y=np.meshgrid(k,k);r=x*x+y*y
 return x,y,r,(np.maximum(abs(x),abs(y))<n/3)&(r>0)
def project(a,n):
 m=a.shape[-1];b=np.zeros((*a.shape[:-2],n,n),complex)
 t=np.arange(-min(m,n)//3+1,min(m,n)//3+1)
 b[...,t[:,None],t]=a[...,t[:,None],t]
 return b*grid(n)[3]
def initial(i):
 rng=np.random.default_rng(202700+i)
 y,x=np.mgrid[:32,:32]*(2*np.pi/32)
 ax,ay=rng.uniform(0,2*np.pi,2)
 a=np.zeros_like(x)
 if i%4==3:
  a=np.sin(y+ay+.38*np.sin(2*x+ax))+.5*np.sin(3*y+ax)+.36*np.cos(3*x-y+ay)
 else:
  for l in range([4,12,21][i%4]):
   x0,y0=rng.uniform(0,2*np.pi,2)
   s=rng.uniform(.32,.74)
   a+=(-1)**l*rng.uniform(.6,1.4)*np.exp((np.cos(x-x0)+np.cos(y-y0)-2)/s**2)
 a=real(fft(a)*grid(32)[3])
 return a*rng.uniform(.48,.83)/a.std()
class Solver:
 def __init__(self,n):
  self.x,self.y,self.r,self.mask=grid(n)
  self.u=1j*self.y/np.maximum(self.r,1);self.v=-1j*self.x/np.maximum(self.r,1)
  self.mu=-nu*self.r
 def rhs(self,w):
  u=real(w*self.u);v=real(w*self.v)
  return -fft(u*real(w*(1j*self.x))+v*real(w*(1j*self.y)))*self.mask+self.mu*w
 def step(self,w,sub):
  h=DT/sub;f=self.rhs
  for _ in range(sub):
   a=f(w);b=f(w+h*a/2);c=f(w+h*b/2);d=f(w+h*c)
   w=w+(h/6)*(a+2*b+2*c+d)
  return w
 def roll(self,a,steps,sub):
  w=project(fft(a),self.r.shape[0])
  values=[a]
  for _ in range(steps):
   w=self.step(w,sub)
   values.append(real(project(w,32)))
  return np.stack(values,1)
def generate(start,count,steps,n,sub):
 t=time.time();sol=Solver(n);out=[]
 for i in range(start,start+count,4):
  a=np.array([initial(l) for l in range(i,min(start+count,i+4))])
  out.append(sol.roll(a,steps,sub))
  if (i-start)%40==0:print('grid',n,'index',i,round(time.time()-t,2),flush=True)
 arr=np.concatenate(out);assert np.isfinite(arr).all()
 print('generated',arr.shape,round(time.time()-t,2),flush=True)
 return arr
