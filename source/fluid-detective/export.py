from wake import *
import base64
def pack(a):return base64.b64encode(a.astype('<f4').tobytes()).decode()
assert np.allclose(X,np.array([(x,y) for y in np.linspace(-2,2,50) for x in np.linspace(1,8,100)]),atol=.0001)
assert np.allclose(T,np.arange(21)/10)
mask=np.ones(U.shape[:2],bool)
for i,o in enumerate(obs):mask[i,o]=False
tem=np.zeros_like(mask);tem[hold]=True
bundle=dict(hold=hold,obs=[o.tolist() for o in obs])
report={'baseline':[],'pinn':[]}
limits={}
rng=np.random.default_rng(708)
sx=np.r_[rng.uniform(-1,1,1200),rng.uniform(-.06,.06,600),rng.uniform(-1,1,160),np.tile([-1.,1.],80)]
st=np.r_[rng.uniform(0,1,1800),np.zeros(160),rng.uniform(0,1,160)]
bundle['points']=pack(np.c_[sx,st])
for k,row in enumerate(json.loads(Path('data/pinn.json').read_text())['history']):
 step=row[0]
 print(step,flush=True)
 for name in ['baseline','pinn']:
  w=np.load('data/'+name+'_'+str(step)+'.npy')
  m=net()
  z=np.stack([m.forward(w[:-1],features(np.c_[X,np.full(len(X),t)])) for t in T])
  V=z[:,0,:,:2];vort=z[:,1,:,1]-z[:,2,:,0]
  e=((V-U)**2).sum(2);scale=(U**2).sum(2)
  def rel(a):return float(np.sqrt(e[a].sum()/scale[a].sum()))
  def blocks(a):return a.reshape(21,10,5,20,5).sum((2,4))
  block=np.sqrt(blocks(e*mask)/blocks(mask))
  meta=json.loads(Path('data/'+name+'.json').read_text())
  scores=dict(train=rel(~mask),space=rel(mask&~tem),time=rel(tem),div=float(np.sqrt(((z[:,1,:,0]+z[:,2,:,1])[tem]**2).mean())),seconds=meta['history'][k][-1],frame=np.sqrt((e*mask).sum(1)/(scale*mask).sum(1)).tolist())
  data=dict(speed=pack(np.linalg.norm(V,axis=2)),w=pack(vort),err=pack(block),scores=scores,history=meta['history'])
  if name=='pinn':
   p=z[:,0,:,2];p-=p.mean(1,keepdims=True)
   scores.update(nu=.025*w[-1],pressure=float(np.linalg.norm((p-P)[tem])/np.linalg.norm(P[tem])))
   data['p']=pack(p)
  assert step==meta['history'][k][0]
  if step==3000:assert np.array_equal(w,np.load('data/'+name+'.npy'))
  bundle[name]=data
  report[name].append(scores)
  for var in ['speed','w','p','err']:
   if var in data:limits[var]=max(limits.get(var,0),float(np.abs(np.frombuffer(base64.b64decode(data[var]),'<f4')).max()))
 
 Path('release/f%d.js'%k).write_text('frames.push('+json.dumps([bundle.pop('baseline'),bundle.pop('pinn')],separators=(',',':'))+');')
bundle['limits']=limits
Path('tests/results.json').write_text(json.dumps(report,indent=2))
Path('release/wake.js').write_text('const frames=[],W='+json.dumps(bundle,separators=(',',':'))+';')
print(limits)