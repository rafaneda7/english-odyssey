# Documentación

**Candidato actual (PR #1):** [Release Candidate](RELEASE_CANDIDATE.md) · [Auditoría curricular](CURRICULUM_ACCEPTANCE.md) · [QA manual](PHASE04_MANUAL_QA.md) · [Validación humana MCER](CEFR_HUMAN_VALIDATION.md). Los informes de recuperación, ZIP y versión v1.0.0 que siguen son históricos; no describen el inventario completo del candidato.

| Para… | Consulta |
| --- | --- |
| Entender el juego y sus módulos | [Arquitectura](ARCHITECTURE.md) |
| Revisar lo que se enseña en cada nivel | [Currículo](CURRICULUM_STATUS.md) |
| Continuar el desarrollo | [Estado del proyecto](PROJECT_STATUS.md) y [próximos pasos](NEXT_STEPS.md) |
| Revisar una entrega | [Pruebas](TEST_REPORT.md) y [cambios](CHANGELOG.md) |
| Consultar el origen de un archivo | [Informe de recuperación](RECOVERY_REPORT.md) e [inventario SHA-256](RECOVERY_MANIFEST.json) |
| Revisar imágenes y voces | [Procedencia gráfica](art-provenance.json), [banco de audio](AUDIO_STATUS.md) y [procedencia sonora](audio-provenance.json) |

## Carpetas del repositorio

| Carpeta | Contenido |
| --- | --- |
| `dist/` | Aplicación lista para servir, con sus imágenes y audios. |
| `tests/` | Pruebas curriculares, de guardado y de interfaz. |
| `tools/` | Herramientas de verificación, preparación de recursos y respaldo. |
| `rescate/` | Copia congelada de los materiales recuperados. |

## Subir este ZIP a GitHub

Extrae la carpeta completa, incluida `.git/`, y abre Git Bash dentro de `english-odyssey/`. Comprueba con `git status` y `git branch --list` que Git reconoce el proyecto y sus tres ramas. Crea un repositorio privado vacío en GitHub. Si utilizas la cuenta `rafaneda7` y el nombre `english-odyssey`, ejecuta:

```sh
git remote add origin https://github.com/rafaneda7/english-odyssey.git
git push -u origin main develop rescue/original-transcription
git push origin --tags
```

La primera subida requiere acceso de escritura a ese repositorio. La etiqueta `v1.0.0` conserva la entrega publicada. La rama `main` incorpora la reorganización posterior de la documentación.
