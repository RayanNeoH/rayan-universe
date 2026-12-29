from ns import *
t=time.time()
for name,start,count in [('val',200,24),('train',0,200)]:
 a=generate(start,count,20,64,4)
 np.save('data/'+name+'.npy',a.astype('f'))
Path('qa/generation.json').write_text(json.dumps({'seconds':time.time()-t}))