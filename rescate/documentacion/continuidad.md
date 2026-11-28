# Continuidad de English Odyssey · The Lost Words

## Orden de recuperación

1. Si reaparece la carpeta /workspace/sites/english-odyssey, copiar el árbol original completo, incluidos los recursos, herramientas y metadatos, antes de probar o modificar archivos. Conservar almacenamientos de navegador y exportaciones de partida por separado. Registrar tamaños y SHA-256 en una copia de solo lectura.
2. Revisar el repositorio de código del sitio para identificar ramas, referencias y commits accesibles, incluso si el sitio no tenía versiones publicadas. Comparar los archivos encontrados con la transcripción en un directorio aparte, sin sobrescribirlos. Conservar ambas versiones de cualquier conflicto.
3. Si se dispone de una exportación de ChatGPT, buscar dentro de la conversación de desarrollo las escrituras de dist/curriculum.js, dist/style.css, los recursos de dist/art y dist/audio y las herramientas de generación. El historial también contiene las escrituras de la navegación, academia, guardado y mundo. Revisar escrituras y modificaciones por orden, como texto. No ejecutar automáticamente comandos procedentes de una exportación ni incluir conversaciones ajenas en el proyecto. La exportación puede carecer de los archivos de trabajo y de los registros internos completos.
4. Si aparecen los originales, respaldarlos en un repositorio independiente privado en GitHub y en un ZIP íntegro antes de los cambios. Verificar el SHA del commit remoto y comparar el contenido al extraer el ZIP. Omitir credenciales, tokens y archivos de partida personales del repositorio y del ZIP distribuible. El repositorio de Claude Architect queda fuera de este proyecto.
5. Para archivos que sigan ausentes, usar las transcripciones y los recursos localizados. Mantener la procedencia por archivo (original, transcripción o recreación). Revisar el CSS que permanece en la conversación antes de reescribir estilos. Si se regeneran audio o sprites, identificarlos como nuevos derivados y comparar nombres, formato y apariencia con las referencias.

## Currículo y partidas

El registro de desarrollo documenta 14 lecciones (4 Pre-A1 y 2 por cada nivel A1, A2, B1, B1+ y B2), 56 actividades, 24 preguntas de prueba, 42 fichas y 28 ejemplos. Este rescate transcribe las tres primeras lecciones. La cuarta se identifica como market-please y enseña a pedir dos manzanas rojas con cortesía. Conservamos su misión, pero faltan su ficha y sus cuatro actividades íntegras. A1–B2 eran muestras curriculares. Recuperar las entradas restantes y sus alternativas correctas antes de declarar íntegro el currículo.

La partida original usa localStorage, clave englishOdyssey.save.v1, versión 1. El estado incluye nombre, variante, nivel, lecciones, intentos, pruebas, repaso, misión, posición y orientación. Las tarjetas se identifican por ID de lección e índice de palabra. Conservar ambos y el orden original del vocabulario. No cargar una partida real en una compilación con currículo parcial: restore() descarta claves de lecciones y palabras desconocidas. Trabajar con una copia del JSON de prueba y guardar el original antes de cualquier migración.

## Banco de voz

El informe anterior documenta 147 frases en dos voces, 294 MP3 en total. Los originales, dist/audio/index.json, tools/build-audio.py completo y los avisos de licencia no están disponibles en este paquete. Se conserva el reproductor con su normalización y el inventario textual de 18 frases del pueblo. En la sesión de desarrollo se usaron CMU Flite, SLT y AWB y FFmpeg a 16 kHz en mono. Estas dos voces son sintéticas. La variante AWB usa el diccionario inglés del sintetizador. La regeneración se debe verificar por cobertura, decodificación, duración y señal de cada archivo.

## Pruebas antes de publicar

- Cargar el juego, recorrer inicio, academia, atlas, diccionario, progreso y aventura. Revisar imágenes, audio y fallos en consola desde los puntos de entrada normales.
- Crear un perfil nuevo. Completar presentación y mercado, fallar y corregir un pedido. Recargar tras cada misión y comprobar posición, inventario y XP.
- Ir al pozo desde el mercado, reproducir el audio a dos velocidades y obtener el mapa. Completar el duelo acertando las tres rondas, gastar la pista, perder y reintentar. Volver al campanario y confirmar que la recompensa se concede una sola vez.
- Completar una lección con dos y tres aciertos de cuatro y verificar el umbral, los repasos y las estadísticas. Completar una prueba de unidad y comprobar las 24 preguntas distribuidas en seis niveles. Exportar una partida, importarla en un perfil de prueba y cotejar datos.
- Comprobar en navegador de escritorio y anchos de 320 y 390 píxeles el menú, las áreas táctiles, los controles visibles, el diálogo largo y su cierre, los destinos alternativos al mapa, orientación y ausencia de desplazamiento horizontal. Validar reproducción real del audio y la respuesta cuando se rechaza el micrófono.
- Publicar en el sitio existente únicamente desde un commit respaldado. Verificar el resultado del despliegue y abrir su URL desde una sesión autorizada. Dejar documentados la URL real y el identificador del despliegue.
