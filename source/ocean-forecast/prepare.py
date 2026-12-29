from pathlib import Path
for d in ('data','qa','study','v7/data','v7/qa','generated/release'):
 Path(d).mkdir(exist_ok=True,parents=True)
