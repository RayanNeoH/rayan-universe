from evaluate import *
from ns import *
s=Solver(64)
def diffuse(a,t):
 return real(fft(a)*np.exp(-nu*grid(32)[2]*t))
y,x=np.mgrid[:32,:32]*2*np.pi/32
a=np.cos(x)+np.cos(2*y)
p=dict(np.load('data/fno.npz'));sig=json.loads(Path('qa/fno.json').read_text())['scale']
def amp(z):return [float(z[i,1].real*2) for i in (-2,2)]
w=project(fft(a),64)
rate=amp(s.rhs(w));h=1e-5

import ns
ns.DT=h
fd=amp((s.step(w.copy(),1)-w)/h)
ns.DT=.16
result=dict(rate=rate,fd=fd,dt=h,ref=amp(s.step(w,4)),diff=amp(fft(diffuse(a,DT))),fno=amp(fft(model.predict(p,a[None],sig)[0])))
assert np.allclose(fd,[.75,-.75],atol=1e-6)
print(result,flush=True)
for label,init0 in [('test',np.stack([initial(i) for i in range(224,256)])),('stress',stress())]:
 ref=s.roll(init0,50,4)
 t=perf_counter();z=np.stack([diffuse(init0,i*DT) for i in range(51)],axis=1);result[label+'Time']=perf_counter()-t
 result[label]=rel(z,ref).mean(0).tolist()
 print(label,np.array(result[label])[[1,10,20,50]],flush=True)
Path('qa/diffusion.json').write_text(json.dumps(result))