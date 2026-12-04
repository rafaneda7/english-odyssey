"""Inventory a release checkout, with a byte-level comparison to the rescue."""
from __future__ import annotations

import argparse
import hashlib
import json
from pathlib import Path
import subprocess

BASE = Path(__file__).resolve().parents[1]
NAME = "docs/RECOVERY_MANIFEST.json"

def digest(path):
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()

def origin(name, checksum, cached_audio):
    if name.startswith("rescate/originales/"):
        return "ORIGINAL", "Árbol de trabajo anterior de imágenes y audio."
    if name.startswith("rescate/recreacion/"):
        return "NEW", "Máster de personaje creado durante la recuperación."
    if name.startswith("rescate/fuente/") or name == "rescate/fragmentos/curriculum-pre-a1.mjs":
        return "TRANSCRIBED", "Transcripción intacta del código anterior, cotejada con el ZIP."
    if name in {"rescate/documentacion/diseno-original.txt", "rescate/referencia-adjunta.png"} or name.startswith("rescate/referencias/"):
        return "ORIGINAL", "Documento o imagen de referencia recuperados directamente."
    if name == "rescate/English-Odyssey-rescate-parcial.zip":
        return "ORIGINAL", "ZIP de entrada conservado íntegramente."
    if name.startswith("rescate/SHA256-"):
        return "NEW", "Comprobación de integridad realizada durante la recuperación."
    if name.startswith("rescate/"):
        return "RECONSTRUCTED", "Documentación, huellas o prueba preparadas en el rescate parcial anterior."
    if name == ".openai/hosting.json":
        return "TRANSCRIBED", "Manifiesto del ZIP, vinculado al sitio existente."
    if name == "dist/curriculum-pre-a1.mjs":
        return "TRANSCRIBED", "Copia exacta de rescate/fragmentos/curriculum-pre-a1.mjs."
    source = BASE / "rescate" / "fuente" / name
    if source.is_file():
        if digest(source) == checksum:
            return "TRANSCRIBED", "Idéntico a rescate/fuente/" + name + "."
        return "RECONSTRUCTED", "Edición incremental sobre rescate/fuente/" + name + "."
    if name.endswith(".mp3") and name.startswith("dist/audio/"):
        if checksum in cached_audio:
            return "ORIGINAL", "Coincidencia binaria con " + cached_audio[checksum] + "."
        return "RECONSTRUCTED", "Frase sintetizada para la edición restaurada."
    if name.startswith(("dist/art/", "dist/audio/")) or name == "dist/curriculum.js":
        return "RECONSTRUCTED", "Derivado de los másteres, el banco recuperado o los contratos documentados."
    return "NEW", "Añadido en esta etapa de desarrollo."

def entries():
    names = subprocess.check_output(["git", "ls-files", "-z"], cwd=BASE).decode().split("\0")
    cached = {digest(f): f.relative_to(BASE).as_posix() for f in sorted((BASE / "rescate/originales/audio-work/encoded").glob("*.mp3"))}
    for name in sorted(n for n in names if n and n != NAME):
        path = BASE / name
        sha = digest(path)
        category, basis = origin(name, sha, cached)
        yield dict(path=name, bytes=path.stat().st_size, sha256=sha, provenance=category, basis=basis)

def verify(manifest):
    for entry in manifest["files"]:
        path = BASE / entry["path"]
        if not path.is_file() or path.stat().st_size != entry["bytes"] or digest(path) != entry["sha256"]:
            raise SystemExit("FAIL " + entry["path"])
    print("PASS", len(manifest["files"]), "archivos con tamaño y SHA-256 verificados")

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--write", action="store_true", help="Regenerar desde el índice Git del proyecto")
    args = parser.parse_args()
    target = BASE / NAME
    if args.write:
        records = list(entries())
        data = {"algorithm": "SHA-256", "scope": "Archivos versionados salvo el propio manifiesto. El ZIP incluye un segundo índice que también cubre el manifiesto y el historial portátil.", "files": records}
        target.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n")
    verify(json.loads(target.read_text()))

