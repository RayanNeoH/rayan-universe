import numpy as np,json
from pathlib import Path
result={}
for name in ['NS','QG','SQG','B']:
 s=json.loads(Path('tmp/'+name+'.json').read_text())
 c=s['cfg'];n=c['n']
 def load(key):
  a=np.array(s[key]);return (a[:,::2]+1j*a[:,1::2]).reshape(-1,n,n)
 a=load('a');q=a[0]
 k,l=np.meshgrid(np.fft.fftfreq(n)*n,np.fft.fftfreq(n)*n)
 h=k*k+l*l
 mask=(abs(k)<n/3)&(abs(l)<n/3)&(h>0)
 weight=mask/np.where(mask,np.sqrt(h) if name=='SQG' else h+(c['ld']**-2 if name=='QG' else 0),1)
 psi=-weight*q
 def real(a):return np.fft.ifft2(a).real*n*n
 u=real(-1j*l*psi);v=real(1j*k*psi)
 # Independent conservative form -div(u f) versus the JS advective form.
 nl=-1j*mask*(k*np.fft.fft2(real(a)*u)+l*np.fft.fft2(real(a)*v))/(n*n)
 rhs=nl-c['kappa']*h*a
 rhs[0]=nl[0]-(c['nu']*h+c['alpha'])*q
 if name=='QG':rhs[0]-=c['beta']*1j*k*psi
 if name=='B':
  rhs[0]+=1j*k*a[2]
  rhs[2]-=c['N']**2*1j*k*psi
 e=(abs(q)**2*weight+(abs(a[2])**2/c['N']**2 if name=='B' else 0)).sum()/2
 tz=(q.conj()*nl[0]).real
 te=tz*weight+((a[2].conj()*nl[2]).real/c['N']**2 if name=='B' else 0)
 def shell(y):return np.bincount(np.ceil(np.sqrt(h)).astype(int).ravel(),weights=y.ravel())[:len(s['te'])]
 tc=(a[1].conj()*nl[1]).real
 grad=np.hypot(real(1j*k*a[1]),real(1j*l*a[1]))
 assert np.max(abs(grad.astype(np.float32).ravel()-s["grad"]))<1e-6
 values={'tc':max(abs(shell(tc)-s["tc"])),'pc':max(abs(-shell(tc).cumsum()-s["pc"])),'nl':np.max(abs(nl-load('nl'))),'rhs':np.max(abs(rhs-load('rhs'))),'energy':abs(e-s['E']),'te':max(abs(shell(te)-s['te'])),'tz':max(abs(shell(tz)-s['tz'])),'pe':max(abs(-shell(te).cumsum()-s['pe'])),'pz':max(abs(-shell(tz).cumsum()-s['pz']))}
 result[name]=values
 print(name,max(values.values()))
 assert max(values.values())<3e-13
Path('tmp/independent.json').write_text(json.dumps(result,indent=2))
