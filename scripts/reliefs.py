"""Genera los relieves 3D de producto a partir de recortes sin fondo.

Entrada: carpeta con PNG RGBA llamados  <ID_PRODUCTO>__<foto>.png
         (recortes hechos con rembg, modelo birefnet-general-lite).
Salida:  public/products/3d/<ID>.webp    color + transparencia
         public/products/3d/<ID>-d.webp  mapa de volumen (gris)
         src/config/reliefs.js           manifiesto { id: proporción }

El volumen se deriva de la silueta: distancia al borde -> perfil de cojín,
así cuerpos anchos se abomban más que cadenas o asas finas.

Uso: python scripts/reliefs.py <carpeta_recortes> [ID=foto ...]
"""
import os
import sys
from collections import defaultdict

import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'public', 'products', '3d')
MANIFEST = os.path.join(ROOT, 'src', 'config', 'reliefs.js')
COLOR_MAX = 900
DEPTH_MAX = 256


def score(alpha, is_main):
    m = alpha > 128
    area = m.mean()
    if area < 0.02:
        return -1e9, None
    lab, n = ndimage.label(m)
    sizes = ndimage.sum(m, lab, range(1, n + 1)) if n else np.array([0])
    largest = sizes.max() / max(1, m.sum())
    ys, xs = np.where(m)
    y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max()
    h, w = m.shape
    edge = 3
    touches = sum([y0 <= edge, x0 <= edge, y1 >= h - 1 - edge, x1 >= w - 1 - edge])
    bbox = (x1 - x0 + 1) * (y1 - y0 + 1)
    solidity = m.sum() / bbox
    s = (
        -2.0 * touches                       # producto cortado por el encuadre
        + 1.5 * largest                      # una sola pieza, no fragmentos
        + 1.0 * min(solidity, 0.75)          # cuerpo lleno
        + (0.6 if 0.06 < area < 0.65 else 0)  # tamaño razonable en el cuadro
        + (0.35 if is_main else 0)           # preferir la foto principal
    )
    return s, (x0, y0, x1, y1)


def build(pid, path, box):
    im = Image.open(path).convert('RGBA')
    x0, y0, x1, y1 = box
    pad = int(0.03 * max(x1 - x0, y1 - y0))
    im = im.crop((max(0, x0 - pad), max(0, y0 - pad), min(im.width, x1 + pad + 1), min(im.height, y1 + pad + 1)))
    a = np.array(im.split()[-1], dtype=np.float32) / 255.0
    # Quita motas sueltas (< 0.4% del área)
    m = a > 0.5
    lab, n = ndimage.label(m)
    if n > 1:
        sizes = ndimage.sum(m, lab, range(1, n + 1))
        keep = np.isin(lab, 1 + np.where(sizes >= 0.004 * m.sum())[0])
        a = np.where(ndimage.binary_dilation(keep, iterations=2), a, 0)  # conserva el borde suave
        m = a > 0.5
    rgba = np.array(im)
    rgba[..., 3] = (np.clip(a, 0, 1) * 255).astype(np.uint8)
    col = Image.fromarray(rgba)
    col.thumbnail((COLOR_MAX, COLOR_MAX), Image.LANCZOS)
    col.save(os.path.join(OUT, f'{pid}.webp'), 'WEBP', quality=84, method=6)

    # Volumen: distancia al borde normalizada -> perfil redondeado
    dist = ndimage.distance_transform_edt(m)
    ref = np.percentile(dist[m], 97) if m.any() else 1
    d = np.clip(dist / max(ref, 1), 0, 1)
    d = np.sqrt(1 - (1 - d) ** 2)  # cuarto de círculo: borde vertical, centro plano
    dep = Image.fromarray((d * 255).astype(np.uint8))
    dep = dep.filter(ImageFilter.GaussianBlur(max(1, 0.012 * max(dep.size))))
    dep.thumbnail((DEPTH_MAX, DEPTH_MAX), Image.LANCZOS)
    dep.save(os.path.join(OUT, f'{pid}-d.webp'), 'WEBP', lossless=True)
    return col.width / col.height


def main():
    src = sys.argv[1]
    forced = dict(a.split('=', 1) for a in sys.argv[2:])
    os.makedirs(OUT, exist_ok=True)
    groups = defaultdict(list)
    for f in sorted(os.listdir(src)):
        if f.endswith('.png') and '__' in f:
            pid, photo = f[:-4].split('__', 1)
            groups[pid].append(photo)
    manifest = {}
    for pid, photos in groups.items():
        if forced.get(pid) == 'none':
            continue
        best = None
        for i, ph in enumerate(photos):
            if pid in forced and ph != forced[pid]:
                continue
            alpha = np.array(Image.open(os.path.join(src, f'{pid}__{ph}.png')).split()[-1])
            s, box = score(alpha, is_main=(i == 0))
            if box and (best is None or s > best[0]):
                best = (s, ph, box)
        if not best:
            print(pid, 'sin recorte útil')
            continue
        aspect = build(pid, os.path.join(src, f'{pid}__{best[1]}.png'), best[2])
        manifest[pid] = round(aspect, 4)
        print(f'{pid}: {best[1]}  score={best[0]:.2f}  aspect={aspect:.2f}')
    with open(MANIFEST, 'w', encoding='utf-8') as fh:
        fh.write('// Generado por scripts/reliefs.py: relieves 3D (public/products/3d) y su proporción ancho/alto\n')
        fh.write('export const RELIEFS = {\n')
        for k, v in manifest.items():
            fh.write(f"  '{k}': {v},\n")
        fh.write('}\n')


if __name__ == '__main__':
    main()
