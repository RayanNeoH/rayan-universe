from ns import *
import concurrent.futures as cf
d=Path('study')
def make(job):
 i,count,n=job
 a=generate(i,count,n,64,4).astype('f')
 np.save(d/f'{i}.npy',a)
if __name__=='__main__':
 d.mkdir(exist_ok=True)
 jobs=[(i,40,50) for i in range(0,200,40)]+[(i,40,20) for i in range(1000,1600,40)]+[(2000,32,50)]
 with cf.ProcessPoolExecutor(5) as ex:list(ex.map(make,jobs))
 print('done')