# Retomar desde otra sesión

1. Empieza por `PROJECT_STATUS.md`, `TEST_REPORT.md` y `verificacion/version.json` del ZIP. Este último da la revisión exacta y el sitio correspondiente al respaldo.
2. Descomprime el ZIP en una carpeta nueva. Ejecuta `python tools/manifest.py` y `node tests/curriculum.mjs`. Las 15 comprobaciones históricas se ejecutan con `node rescate/comprobaciones/verificar-rescate.cjs`.
3. Para recuperar las ramas y etiquetas con Git, ejecuta desde la carpeta descomprimida `git clone historial/english-odyssey.bundle ../english-odyssey`. En el clon, cambia a `develop` con `git switch develop`. La copia congelada está en `origin/rescue/original-transcription`.
4. Levanta el servidor usando el comando del README. Haz las pruebas con un navegador de desarrollo y una partida de prueba. En producción, cada viajero puede exportar su partida desde **Mi progreso**.
5. Al añadir una lección, asigna un ID permanente, conserva la posición de las palabras ya publicadas, añade alternativas de respuesta válidas y comprueba su audio en ambos índices. Registra el alcance en `CURRICULUM_STATUS.md`.
6. Para ampliar el contenido, empieza por una segunda secuencia A1 en el reino y una misión con un diálogo de varios turnos. Mantén identificables los totales históricos. Registra qué se evalúa automáticamente y qué requiere revisión.
7. Si se habilita un repositorio privado vacío en GitHub, conecta su URL como un nuevo remoto del clon. Publica `main`, `develop`, `rescue/original-transcription` y las etiquetas. Verifica los tres SHA remotos con `git ls-remote`.
8. Tras nuevas pruebas, actualiza informes, añade los archivos al índice Git, regenera `RECOVERY_MANIFEST.json` con `python tools/manifest.py --write`, crea commit y etiqueta. `python tools/backup.py ETIQUETA /ruta/al/nuevo-respaldo.zip` genera y relee íntegramente un respaldo portátil.

