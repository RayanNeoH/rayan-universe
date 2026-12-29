from ns import *
from model import rel
S=Solver(64);a=np.array([initial(i) for i in [40,41,42,43]])
def diagnostics(s,w):
 z=abs(w)**2;f=s.rhs(w)
 div=real((s.x*s.u+s.y*s.v)*1j*w)
 g=(w.conj()*f).real
 inv=1/np.maximum(s.r,1)
 return dict(E=.5*(z*inv).sum(),Z=.5*z.sum(),div=np.max(abs(div)),parseval=abs(z.sum()-(real(w)**2).mean()),energy=abs((g*inv).sum()+nu*z.sum()),ens=abs(g.sum()+nu*(z*s.r).sum()))
d=diagnostics(S,project(fft(a[1]),64))
assert max(d[k] for k in ['div','parseval','energy','ens'])<1e-12
y,x=np.mgrid[:32,:32]*2*np.pi/32
tg=np.array([np.sin(2*x)*np.cos(2*y)])
d['TG']=float(np.max(abs(S.roll(tg,50,4)[:,-1]-tg*np.exp(-nu*8*50*DT))))
assert d['TG']<1e-10
base=S.roll(a,50,4)
half=S.roll(a,50,8)
fine=Solver(128).roll(a,50,16)
for label,b in [('half',half),('fine',fine)]:
 d[label]={str(i):rel(base[:,i],b[:,i]).tolist() for i in [1,10,20,50]}
print(d,flush=True)
d['cfl_advective_max_initial']=0.
for i in range(224):
 w=project(fft(initial(i)),64)
 d['cfl_advective_max_initial']=max(d['cfl_advective_max_initial'],float((abs(real(S.u*w))+abs(real(S.v*w))).max()*.04*64/(2*np.pi)))
Path('qa/ns.json').write_text(json.dumps(d,indent=2))
