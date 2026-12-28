"""Crea las versiones de 400 y 800 px de cada foto de public/products (para celulares). Uso: python scripts/fotos-400.py"""
from pathlib import Path
from PIL import Image
for f in sorted(Path('public/products').glob('*-1200.webp')):
    for w in (400, 800):
        out = f.with_name(f.name.replace('-1200.webp', f'-{w}.webp'))
        if out.exists(): continue
        im = Image.open(f)
        im.thumbnail((w, 4000), Image.LANCZOS)
        im.save(out, 'WEBP', quality=76, method=6)
