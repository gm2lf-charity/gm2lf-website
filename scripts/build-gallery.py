#!/usr/bin/env python3
"""Generate event album data without replacing the four original gallery cards."""
import json
import re
from pathlib import Path

root = Path(__file__).resolve().parents[1]
base = root / 'gallery' / 'community-events'
exts = {'.jpg', '.jpeg', '.png', '.webp', '.gif'}
original = [
    {'src': 'images/Community Events.jpeg', 'category': 'community-events', 'categoryLabel': 'Community Events', 'caption': 'Community Events'},
    {'src': 'images/Projects.jpeg', 'category': 'projects', 'categoryLabel': 'Projects', 'caption': 'Community Projects'},
    {'src': 'gallery/minibus/Community Minibus Hire.jpg', 'category': 'minibus', 'categoryLabel': 'Minibus', 'caption': 'Community Minibus Hire'},
    {'src': 'gallery/gracie/Meet Gracie.jpg', 'category': 'gracie', 'categoryLabel': 'Gracie', 'caption': 'Meet Gracie'},
]
# Retain the existing four cards, including any edited image paths or captions.
existing = root / 'gallery-data.json'
if existing.exists():
    try:
        old = json.loads(existing.read_text(encoding='utf-8'))
        cards = old.get('items', [])
        if len(cards) >= 4 and all(isinstance(x, dict) and 'src' in x for x in cards[:4]):
            original = cards[:4]
    except (ValueError, OSError):
        pass
else:
    js = root / 'gallery-data.js'
    if js.exists():
        try:
            text = js.read_text(encoding='utf-8')
            old = json.loads(text.split('=', 1)[1].strip().rstrip(';'))
            cards = old.get('items', [])
            if len(cards) >= 4 and all(isinstance(x, dict) and 'src' in x for x in cards[:4]):
                original = cards[:4]
        except (ValueError, OSError, IndexError):
            pass
albums = []
if base.is_dir():
    for folder in sorted(base.iterdir(), key=lambda x: x.name.casefold()):
        if not folder.is_dir():
            continue
        cover = folder / 'cover.jpg'
        if not cover.is_file():
            print(f'Skipping {folder.name}: cover.jpg missing')
            continue
        photos = []
        for image in sorted(folder.iterdir(), key=lambda x: x.name.casefold()):
            if image.is_file() and image.suffix.lower() in exts and image.name.lower() != 'cover.jpg':
                photos.append({'src': image.relative_to(root).as_posix(), 'caption': re.sub(r'[-_]+', ' ', image.stem).strip()})
        albums.append({'title': folder.name, 'cover': cover.relative_to(root).as_posix(), 'photos': photos})
data = {'items': original, 'events': albums}
(root / 'gallery-data.json').write_text(json.dumps(data, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
(root / 'gallery-data.js').write_text('window.GM2LF_GALLERY_DATA = ' + json.dumps(data, indent=2, ensure_ascii=False) + ';\n', encoding='utf-8')
print(f'Preserved {len(original)} gallery cards; generated {len(albums)} event albums.')
