"""Genera public/f/img/<ID>.jpg (miniaturas JPEG para la vista previa de WhatsApp).
Uso: bun scripts/share-map.mjs | python scripts/share-previews.py"""
import json, sys, pathlib
from PIL import Image
root = pathlib.Path(__file__).resolve().parent.parent
out = root / 'public' / 'f' / 'img'; out.mkdir(parents=True, exist_ok=True)
for pid, src in json.load(sys.stdin).items():
    p = root / 'public' / src
    if not p.exists():
        print('sin foto local:', pid, src); continue
    im = Image.open(p).convert('RGB'); im.thumbnail((600, 600))
    im.save(out / f'{pid}.jpg', 'JPEG', quality=80, optimize=True, progressive=True)
    print(pid, im.size)
