from burgers import *
import base64
def pack(a):return base64.b64encode(a.astype('<f4').tobytes()).decode()
def generate():
 net=Net([4,28,28,28,1],942)
 x=np.linspace(-1,1,257);t=np.linspace(0,1,81)
 ref=reference(x,t,2048);coarse=reference(x,t,1024)
 report=json.loads(Path('data/burgers_log.json').read_text())
 report['quad']=float(abs(coarse-ref).max())
 print('reference refinement',report['quad'],flush=True)
 checkpoints=np.load('data/burgers_weights.npz')
 X,T=np.meshgrid(x,t);f=features(X.ravel(),T.ravel())
 rng=np.random.default_rng(708)
 sx=np.r_[rng.uniform(-1,1,1200),rng.uniform(-.06,.06,600),rng.uniform(-1,1,160),np.tile([-1.,1.],80)]
 st=np.r_[rng.uniform(0,1,1800),np.zeros(160),rng.uniform(0,1,160)]
 fields=[]
 for r in report['history']:
  out=[]
  for k in range(0,X.size,2048):
   z=net.forward(checkpoints[str(r[0])],f[:,k:k+2048])
   u,dx,dt,lap=z[:,:,0];out.append(np.stack([u,dt+u*dx-nu*lap]))
  u,res=np.hstack(out).reshape(2,*X.shape)
  r.extend([float(np.linalg.norm(u-ref)/np.linalg.norm(ref)),float(np.sqrt((res**2).mean())),float(abs(u-ref).max())])
  fields.append([pack(u),pack(res)])
 print(report['history'][-1])
 Path('tests/burgers.json').write_text(json.dumps(report,indent=2))
 Path('release').mkdir(exist_ok=True)
 Path('release/front.js').write_text('const B='+json.dumps(dict(points=pack(np.c_[sx,st]),history=report['history'],seconds=report['seconds'],ref=pack(ref),fields=fields),separators=(',',':'))+';')
if __name__=='__main__':generate()