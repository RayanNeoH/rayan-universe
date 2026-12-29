from model import *
import sys,shutil
def export(folder,ids):
 dest=Path(folder)/'release'
 p=dict(np.load('data/fno.npz'));log=json.loads(Path('qa/fno.json').read_text())
 p={k:np.ascontiguousarray(v).view(float).flatten().tolist() for k,v in p.items()}
 cases=[initial(i).tolist() for i in ids]
 (dest/'data.js').write_text('const MODEL='+json.dumps(dict(log,params=p,size=log['params'],cases=cases,ids=ids),separators=(',',':'))+';')

