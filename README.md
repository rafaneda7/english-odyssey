# English Odyssey — The Lost Words

Academia de inglés en español con una aventura de fantasía jugable. La campana de The First Village ha perdido la voz. Al presentarte a Lina, hacer un pedido a Milo y entender las indicaciones del pozo, consigues los objetos necesarios para el duelo del campanario.

## Jugar localmente

Con Python 3, abre una terminal en la carpeta que contiene este documento.

```sh
python -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Abre `http://127.0.0.1:8000/`. El sitio utiliza módulos JavaScript y necesita un servidor HTTP. Toda la práctica curricular, el combate y los MP3 funcionan con los archivos del proyecto. La grabación de voz requiere permiso del navegador y HTTPS o localhost.

Abre **Aventura** para crear el viajero. Puedes tocar un destino, usar la lista bajo el mapa o enfocar la plaza y moverte con flechas o WASD. Pulsa **Interactuar** o Intro al llegar a un personaje. El diario indica a quién visitar. **Mi progreso** reúne la mochila, los resultados y la exportación e importación del JSON de partida.

## Contenido

La base incluye **14 lecciones, 56 actividades, 42 fichas bilingües, 28 ejemplos y 24 preguntas de evaluación**. Las tres primeras lecciones conservan la transcripción del proyecto. Los niveles A1, A2, B1, B1+ y B2 tienen dos lecciones de muestra por nivel. Aprobarlas acredita los ejercicios realizados en esta aplicación.

## Recuperar y ampliar

- `RECOVERY_REPORT.md` y `RECOVERY_MANIFEST.json` identifican la procedencia de los archivos.
- `CURRICULUM_STATUS.md`, `ARCHITECTURE.md` y `CHANGELOG.md` explican el contenido y sus cambios.
- `TEST_REPORT.md`, `PROJECT_STATUS.md` y `NEXT_STEPS.md` recogen las pruebas, el estado de publicación y las instrucciones de continuidad.
- El ZIP completo incluye el árbol de trabajo, los materiales previos, un historial Git portátil y las sumas SHA-256. Tras descomprimirlo, `python tools/manifest.py` verifica los archivos de la versión con Python 3.11 o posterior.

