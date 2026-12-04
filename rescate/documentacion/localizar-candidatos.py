"""Busca nombres de activos conocidos en una carpeta recuperada o en un ZIP.
Uso: python localizar-candidatos.py ruta
Solo enumera coincidencias. No ejecuta comandos ni modifica o extrae archivos.
"""
import argparse
from pathlib import Path, PurePosixPath
from zipfile import ZipFile, is_zipfile

NOMBRES = {
    'curriculum.js', 'hero-sprites.png', 'village.webp', 'atlas.webp',
    'village-lines.json', 'build-audio.py', 'english-odyssey-partida.json',
    'exec-5a1b2354-0f86-4eb4-babb-714ae3e5c2c9.png',
    'exec-41b16f92-c327-4211-9646-5d7bef54e27c.png',
    'exec-2d9ab112-9d96-4636-840b-7f6c607810c3.png',
    'exec-e34a6495-924b-4f91-a571-d9d7f3160578.png',
    'exec-fc597b60-adf2-4554-a383-3dcd356cd4fb.png',
}

def coincide(nombre):
    ruta = PurePosixPath(nombre.replace('\\', '/').lower())
    return ruta.name in NOMBRES or any(
        parte in ('english-odyssey', 'jrpg-english') for parte in ruta.parts[:-1]
    )

def buscar(origen):
    if origen.is_dir():
        for archivo in origen.rglob('*'):
            if archivo.is_file() and coincide(archivo.as_posix()):
                yield str(archivo)
    elif is_zipfile(origen):
        with ZipFile(origen) as copia:
            for entrada in copia.infolist():
                if not entrada.is_dir() and coincide(entrada.filename):
                    yield entrada.filename
    else:
        raise SystemExit('Elige una carpeta o un ZIP existente.')

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('origen', type=Path)
    for candidato in buscar(parser.parse_args().origen):
        print(candidato)
