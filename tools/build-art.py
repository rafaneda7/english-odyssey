#!/usr/bin/env python3
"""Build the 14 English Odyssey runtime graphics. Requires Python 3 and Pillow with WebP."""

import argparse
import hashlib
import json
from io import BytesIO
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageOps, __version__, features


ROOT = Path(__file__).resolve().parents[1]
ORIGINALS = Path('rescate/originales/generated_images')
RECREATIONS = Path('rescate/recreacion/generated_images')
# Full-source hashes also reject thumbnails, damaged copies and similarly named edits.
SOURCES = {
    'panorama': (ORIGINALS, 'exec-fc597b60-adf2-4554-a383-3dcd356cd4fb.png', '459f23da07a2a362268bc462e6ef9ae5db9c8920bf009e1f02e12c17da47d3ec'),
    'plaza': (ORIGINALS, 'exec-5a1b2354-0f86-4eb4-babb-714ae3e5c2c9.png', 'e461cd5d3defa642cdf1c791e5e701b4cb76881312cb3a06adeb5429293e6535'),
    'mapa': (ORIGINALS, 'exec-41b16f92-c327-4211-9646-5d7bef54e27c.png', '86bad20548c240ddfee1c277d5d7c2e55843ef25d0efa82ea7d9eedc6b232b7c'),
    'retrato-campana': (ORIGINALS, 'exec-2d9ab112-9d96-4636-840b-7f6c607810c3.png', 'd5eddf7f350cb2b56deb438e755d9675708307b44e926594cfa95f714ce123d3'),
    'objetos': (ORIGINALS, 'exec-e34a6495-924b-4f91-a571-d9d7f3160578.png', 'c054f75b04b7e8767e6355bd7ca17b51044f1b7b2e7b66e92809aabc8dfade89'),
    'protagonista': (RECREATIONS, 'exec-52f87341-8d1c-4410-b6da-82e79a9e0ddd.png', '22efdb1bf1f0a99a02bd5a45442fadfca22d1c334c6a6c432a9c281d15be9327'),
    'lina': (RECREATIONS, 'exec-ebbb3baf-b333-44d7-82ed-021008aa3562.png', 'a236f93b9bd841b87a5f2e2eafb1cc383b6bee7cb4514209a6d164764c5a4ac9'),
    'milo': (RECREATIONS, 'exec-365fbc6e-ff20-40b4-8ff5-7de99df11253.png', 'f0a1f8fc7168c703968a41fb9daaa35c615eb6abcf301ab28800aa67af657884'),
    'guardiana': (RECREATIONS, 'exec-04f79a18-2ef1-46a0-be7f-d05d94d4021d.png', '4fddf45f7b54cee7c31770cc4d2be39d988ec300c6c898bbc6e894c3161b3dc1'),
}

# Boxes and flood seeds use coordinates in the complete master, before cropping.
# Retain the pale ink and page highlights enclosed by the artwork's dark contours.
CUTOUTS = {
    'portrait': ('retrato-campana', (0, 0, 887, 887), (251, 242, 227), ()),
    'bell': ('retrato-campana', (887, 0, 1774, 887), (251, 242, 227), ((1498, 564), (1416, 471))),
    'book': ('objetos', (0, 0, 660, 610), (251, 244, 231), ()),
    'potion': ('objetos', (660, 0, 1254, 610), (251, 244, 231), ((793, 279), (811, 186))),
    'headphones': ('objetos', (0, 610, 590, 1254), (251, 244, 231), ((264, 819),)),
    'scroll': ('objetos', (590, 610, 1254, 1254), (251, 244, 231), ()),
}


def paper_cutout(master, box, paper, holes):
    region = master.crop(box)
    red, green, blue = ImageChops.difference(region, Image.new('RGB', region.size, paper)).split()
    distance = ImageChops.lighter(red, ImageChops.lighter(green, blue))
    mask = distance.point(lambda value: 255 if value > 22 else 0)
    seeds = [(0, 0)] + [(x - box[0], y - box[1]) for x, y in holes]
    for seed in seeds:
        if mask.getpixel(seed) == 0:
            ImageDraw.floodfill(mask, seed, 128)
    alpha = mask.point(lambda value: 0 if value == 128 else 255)
    region.putalpha(alpha)
    return region.crop(alpha.getbbox())


def icon_square(art, size):
    margin = max(1, size // 48)
    art = ImageOps.contain(art, (size - 2 * margin, size - 2 * margin), Image.Resampling.LANCZOS)
    canvas = Image.new('RGBA', (size, size))
    canvas.alpha_composite(art, ((size - art.width) // 2, (size - art.height) // 2))
    return canvas


def sprite_cell(art, ratio=None):
    # Transparent masters contain scattered alpha values of 1–8 beyond the bodies.
    alpha = art.getchannel('A').point(lambda value: 0 if value < 32 else value)
    art.putalpha(alpha)
    art = art.crop(alpha.getbbox())
    ratio = ratio or min(30 / art.width, 38 / art.height)
    size = (round(art.width * ratio), round(art.height * ratio))
    art = art.resize(size, Image.Resampling.LANCZOS)
    art.putalpha(art.getchannel('A').point(lambda value: 255 if value >= 112 else 0))
    cell = Image.new('RGBA', (32, 40))
    cell.alpha_composite(art, ((32 - art.width) // 2, 39 - art.height))
    return cell


def build_sheet(master):
    sheet = Image.new('RGBA', (128, 160))
    # The west celebration's spark is left of the mathematical fourth column.
    xs = (0, 282, 560, 812, 1122)
    ys = (0, 350, 701, 1052, 1402)
    for row in range(4):
        for column in range(4):
            box = (xs[column], ys[row], xs[column + 1], ys[row + 1])
            cell = sprite_cell(master.crop(box), ratio=38 / 306)
            sheet.alpha_composite(cell, (32 * column, 40 * row))
    return sheet


def check_sprite(cell):
    alpha = cell.getchannel('A')
    count = alpha.histogram()[255]
    if alpha.getextrema() != (0, 255) or not 220 <= count <= 1120:
        raise ValueError(f'Unexpected sprite occupancy: {count} of 1280 pixels')
    left, top, right, bottom = alpha.getbbox()
    if left < 1 or right > 31 or top < 1 or bottom != 39:
        raise ValueError(f'Sprite infringes the margin or foot baseline: {alpha.getbbox()}')
    return count


def build(originals, recreations, output_root):
    art_dir = output_root / 'dist/art'
    docs_dir = output_root / 'docs'
    art_dir.mkdir(parents=True, exist_ok=True)
    docs_dir.mkdir(parents=True, exist_ok=True)
    masters = {}
    assets = {}
    for key, (location, filename, digest) in SOURCES.items():
        full_path = (originals if location == ORIGINALS else recreations) / filename
        data = full_path.read_bytes()
        if hashlib.sha256(data).hexdigest() != digest:
            raise ValueError(f'Master checksum mismatch: {full_path}')
        with Image.open(BytesIO(data)) as original:
            masters[key] = original.copy()

    def write(filename, art, source, operation, **options):
        path = art_dir / filename
        art.save(path, **options)
        folder, master_file, master_hash = SOURCES[source]
        with Image.open(path) as result:
            result.load()
            if result.size != art.size or result.mode != art.mode:
                raise ValueError(f'{filename} changed dimensions or mode during encoding')
            alpha = 'A' in result.getbands()
            if alpha and result.getchannel('A').getextrema() != (0, 255):
                raise ValueError(f'{filename} lacks a complete transparent-to-opaque range')
            details = {
                'fuente': (folder / master_file).as_posix(), 'sha256_fuente': master_hash,
                'procedencia': 'derivado de un máster original recuperado' if folder == ORIGINALS else 'derivado de un máster de personaje recreado el 28-11-2026',
                'transformacion': operation, 'dimensiones_px': list(result.size), 'alfa': alpha,
                'sha256': hashlib.sha256(path.read_bytes()).hexdigest(),
            }
            if filename == 'hero-sprites.png':
                cells = [result.crop((x, y, x + 32, y + 40)) for y in range(0, 160, 40) for x in range(0, 128, 32)]
                if len({cell.tobytes() for cell in cells}) != 16:
                    raise ValueError('Repeated character animation frames')
                details['pixeles_opacos_por_celda'] = [check_sprite(cell) for cell in cells]
            elif filename in ('lina.png', 'milo.png', 'guardiana.png'):
                details['pixeles_opacos'] = check_sprite(result)
            assets[filename] = details

    for name, source in [('hero', 'panorama'), ('village', 'plaza'), ('atlas', 'mapa')]:
        write(f'{name}.webp', masters[source], source, 'Imagen completa. WebP con calidad 90 y método 6.', quality=90, method=6)
    for name, (source, box, paper, holes) in CUTOUTS.items():
        art = paper_cutout(masters[source], box, paper, holes)
        detail = f'Recorte {list(box)}. Extracción del papel, centrado y reducción proporcional.'
        write(f'{name}.webp', icon_square(art, 384 if name == 'portrait' else 320), source, detail, lossless=True, method=6, exact=True)
        if name == 'bell':
            write('favicon.png', icon_square(art, 80), source, f'{detail} Interpretación de la campana como icono de pestaña.', optimize=False, compress_level=9)
    write('hero-sprites.png', build_sheet(masters['protagonista']), 'protagonista',
          'Dieciséis recortes en celdas de 32 × 40. Filas: sur, oeste, este, norte. Columnas: reposo, paso izquierdo, paso derecho, celebración.', compress_level=9)
    for name in ('lina', 'milo', 'guardiana'):
        write(f'{name}.png', sprite_cell(masters[name]), name,
              'Encuadre por opacidad, proporción original, una fila de margen bajo los pies y alfa binaria.', compress_level=9)
    if len(assets) != 14:
        raise ValueError(f'Expected 14 assets; wrote {len(assets)}')
    manifest = {
        'reproducir': 'python3 tools/build-art.py',
        'versiones': {'Pillow': __version__, 'libwebp': features.version('webp')},
        'nota': 'Los 14 archivos de producción son derivados nuevos. Los cinco másteres del 27-11-2026 se corresponden con la lista de recursos originales. Los cuatro másteres de personajes se recrearon el 28-11-2026.',
        'archivos': {f'dist/art/{name}': assets[name] for name in sorted(assets)},
    }
    (docs_dir / 'art-provenance.json').write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--originals', type=Path, default=ROOT / ORIGINALS)
    parser.add_argument('--recreations', type=Path, default=ROOT / RECREATIONS)
    parser.add_argument('--output-root', type=Path, default=ROOT)
    args = parser.parse_args()
    build(args.originals, args.recreations, args.output_root)
