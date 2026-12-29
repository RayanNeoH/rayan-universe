import cnn,model
from model import *
from export import export
from time import perf_counter
def rollout(name,a):
 op={'fno':model,'cnn':cnn}[name]
 p=dict(np.load('data/'+name+'.npz'));log=json.loads(Path('qa/'+name+'.json').read_text())
 seq=[a]
 for _ in range(50):seq.append(op.predict(p,seq[-1],log['scale']))
 return np.stack(seq,axis=1)
def stress():
 y,x=np.mgrid[:32,:32]*2*np.pi/32
 return np.stack([.8*np.sin(9*x+i)*np.cos(7*y)+1.3*initial(i+801) for i in range(4)])
def test(label,a):
 result={};seq={}
 for name,fn in [('reference',lambda:Solver(64).roll(a,50,4)),('coarse',lambda:Solver(32).roll(a,50,4)),('persist',lambda:np.repeat(a[:,None],51,1)),('fno',lambda:rollout('fno',a)),('cnn',lambda:rollout('cnn',a))]:
  t=perf_counter();seq[name]=fn();elapsed=perf_counter()-t
  z=rel(seq[name],seq['reference'])
  result[name]=dict(seconds=elapsed,mean=z.mean(0).tolist(),per_case=z.tolist())
  print(name,round(elapsed,3),z.mean(0)[[1,10,20,50]],flush=True)
  assert np.isfinite(seq[name]).all()
 Path('qa/'+label+'.json').write_text(json.dumps(result))
 return seq
if __name__=='__main__':
 test('test',np.stack([initial(i) for i in range(224,256)]))
 test('stress',stress())
