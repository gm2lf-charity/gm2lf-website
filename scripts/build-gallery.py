#!/usr/bin/env python3
import json, re
from pathlib import Path
root=Path(__file__).resolve().parents[1]
gallery=root/'gallery'
exts={'.jpg','.jpeg','.png','.webp','.gif'}
labels={'community-events':'Community Events','projects':'Projects','minibus':'Minibus','gracie':'Gracie'}
items=[]
for folder,label in labels.items():
    d=gallery/folder
    for p in sorted(d.iterdir(),key=lambda x:x.name.lower()):
        if p.is_file() and p.suffix.lower() in exts:
            caption=re.sub(r'[-_]+',' ',p.stem).strip()
            items.append({'src':p.relative_to(root).as_posix(),'category':folder,'categoryLabel':label,'caption':caption})
data={'items':items}
(root/'gallery-data.json').write_text(json.dumps(data,indent=2),encoding='utf-8')
(root/'gallery-data.js').write_text('window.GM2LF_GALLERY_DATA = '+json.dumps(data,indent=2)+';\n',encoding='utf-8')
print(f'Generated gallery-data.json with {len(items)} image(s).')
