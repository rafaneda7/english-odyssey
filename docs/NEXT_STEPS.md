# Retomar desde otra sesión

1. Consulta [el estado](PROJECT_STATUS.md) y [las pruebas](TEST_REPORT.md). La etiqueta `v1.0.0` identifica la versión del juego publicada. Las ramas `main` y `develop` incluyen la organización documental posterior.
2. Extrae todo el ZIP, abre una terminal en `english-odyssey/` y ejecuta `git status`. El propio directorio ya contiene el historial Git.
3. Ejecuta `python tools/manifest.py` y `npm test`. Cambia a la rama de trabajo con `git switch develop`.
4. Levanta el servidor siguiendo el [README principal](../README.md) y prueba con una partida desechable.
5. Al añadir una lección, asigna un ID permanente, conserva la posición de las palabras ya publicadas, añade alternativas de respuesta válidas y comprueba su audio en ambos índices. Registra el alcance en `CURRICULUM_STATUS.md`.
6. Para ampliar el contenido, empieza por una segunda secuencia A1 en el reino y una misión con un diálogo de varios turnos. Mantén identificables los totales históricos. Registra qué se evalúa automáticamente y qué requiere revisión.
7. Si se habilita un repositorio privado vacío en GitHub, conecta su URL como un nuevo remoto del clon. Publica `main`, `develop`, `rescue/original-transcription` y las etiquetas. Verifica los tres SHA remotos con `git ls-remote`.
8. Tras nuevas pruebas, actualiza informes, añade los archivos al índice Git, regenera `docs/RECOVERY_MANIFEST.json` con `python tools/manifest.py --write`, crea commit y etiqueta. `python tools/backup.py ETIQUETA /ruta/al/nuevo-respaldo.zip` genera y relee íntegramente un respaldo portátil.

