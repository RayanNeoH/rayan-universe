from evaluate import *
def bundle(path):
 export(path,[224,225,226,227])
 f=Path(path)/'release/data.js'
 d=json.loads(f.read_text()[12:-1]);d['cases'].append(stress()[0].tolist())
 d['tests']={n:{k:v['mean'] for k,v in json.loads(Path('qa/'+n+'.json').read_text()).items()} for n in ['test','stress']}
 f.write_text('const MODEL='+json.dumps(d,separators=(',',':'))+';')
if __name__=='__main__':
 bundle('generated')