from ns import *
def strong(a):
 y,x=np.mgrid[:32,:32]*np.pi/16
 return a*np.sin(y)+.38*np.sin(9*x+4*y)+.23*np.cos(6*x-7*y)
def meta(W):
 s=Solver(W.shape[-1]);w=real(W);v=np.max(abs(real(W*s.u))+abs(real(W*s.v)))
 return [float(abs(w).max()),float(v),float(v*.04*64/(2*np.pi)),float((abs(W)**2/np.maximum(s.r,1)).sum()/2),float((abs(W)**2).sum()/2)]
if __name__=='__main__':
 rows={};s=Solver(64)
 for m in [4,5,6,7,8,9]:
  a=strong(m);w=project(fft(a),64);out=[meta(w)]
  for j in range(200):
   h=.04;f=s.rhs
   r=f(w);b=f(w+h*r/2);c=f(w+h*b/2);d=f(w+h*c);w=w+h/6*(r+2*b+2*c+d)
   out.append(meta(w))
   if out[-1][0]>1e18:break
  print(m,len(out)-1,out[0],out[-1][0],flush=True);rows[m]=out
 Path('v7/qa/old.json').write_text(json.dumps(rows))