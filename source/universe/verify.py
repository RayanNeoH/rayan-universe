from pathlib import Path
import re
root=Path(__file__).resolve().parents[2]
text=(root/'registry.js').read_text(encoding='utf8')
urls=re.findall(r"src:'([^']+)'",text)
assert urls
for x in urls:
 p=(root/x).resolve()
 assert root in p.parents and p.is_file(),x
 print(x)
