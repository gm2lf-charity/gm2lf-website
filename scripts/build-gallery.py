from pathlib import Path
from urllib.parse import quote
import json
root=Path(__file__).resolve().parents[1]
albums=[]
def url(p):return '/'.join(quote(x) for x in p.relative_to(root).parts)
for folder in sorted((x for x in (root/'gallery').iterdir() if x.is_dir()),key=lambda x:x.name.casefold()) if (root/'gallery').exists() else []:
    # Existing legacy minibus/gracie photographs remain in gallery-data.js.
    # Exclude these folders from automatic albums to avoid duplicate entries.
    if folder.name.casefold() in ('minibus','gracie'):continue
    photos=sorted((x for x in folder.iterdir() if x.is_file() and x.suffix.lower() in ('.jpg','.jpeg','.png','.webp','.gif')),key=lambda x:x.name.casefold())
    if not photos:continue
    cover=next((x for x in photos if x.name.casefold()=='cover.jpg'),photos[0]);gallery=[x for x in photos if x!=cover] or [cover]
    albums.append({'name':folder.name,'cover':url(cover),'photos':[{'src':url(x),'name':x.stem} for x in gallery]})
(root/'gallery-albums.js').write_text('window.GM2LF_ALBUMS = '+json.dumps(albums,ensure_ascii=False,indent=2)+';\n',encoding='utf-8')
