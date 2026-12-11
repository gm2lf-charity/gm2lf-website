from pathlib import Path
import json

root = Path(__file__).resolve().parents[1]
gallery = root / 'gallery'
exts = {'.jpg', '.jpeg', '.png', '.webp', '.gif'}
items = []
if gallery.exists():
    for folder in sorted((p for p in gallery.iterdir() if p.is_dir()), key=lambda p: p.name.casefold()):
        photos = sorted((p for p in folder.iterdir() if p.is_file() and p.suffix.lower() in exts), key=lambda p: p.name.casefold())
        if not photos:
            continue
        cover = next((p for p in photos if p.name.lower() == 'cover.jpg'), photos[0])
        # Use JSON encoding to safely handle spaces, punctuation and Unicode in paths.
        def webpath(p):
            from urllib.parse import quote
            return '/'.join(quote(part) for part in p.relative_to(root).parts)
        items.append({'name': folder.name, 'cover': webpath(cover), 'photos': [{'src': webpath(p), 'name': p.stem} for p in photos if p != cover]})
        # cover.jpg is a thumbnail, not a gallery photograph unless it is the only image.
        if not items[-1]['photos']:
            items[-1]['photos'] = [{'src': webpath(cover), 'name': cover.stem}]
(root / 'gallery-data.js').write_text('window.GM2LF_GALLERY = ' + json.dumps(items, ensure_ascii=False, indent=2) + ';\n', encoding='utf-8')
print(f'Generated {len(items)} event galleries')
