# Lote curricular 01 — integración y QA

## Estado
- 116 archivos de datos y recursos, incluidos 100 MP3 originales, importados sin cambiar sus hashes Git.
- 6 lecciones y 3 evaluaciones; 60 prácticas + 30 comprobaciones + 24 actividades de evaluación (114 en total).
- 90 actividades de corrección controlada y 24 de producción evaluada mediante rúbrica declarada por el estudiante.
- 65 fichas en el índice original; la vista complementaria omite pares inglés/español idénticos al diccionario histórico. Se conservan todos los IDs.
- Acceso desde Academy, itinerario, temas, Practice y Dictionary. Las seis propuestas narrativas se muestran como diseño, no misiones activas.
- El progreso usa `learning.curriculumBatch01`, manteniendo el esquema de partida v1. No otorga XP ni cambia los identificadores del JRPG.
- Las grabaciones son sintéticas estadounidenses; su pronunciación no ha sido auditada mediante escucha humana.

## Pruebas ejecutadas
`node tests/expansion.mjs` pasó localmente con el motor exacto del repositorio (verificación de hash): 114 actividades, 100 hashes de audio y nueve políticas de evaluación. Tras reforzar la corrección, volvió a pasar, incluyendo mezcla de opciones sin mutar el contenido, rechazo de recuentos incompletos/incorrectos y resolución de todas las referencias de escucha.

Se añade un caso de guardado y restauración en `tests/release-state.mjs`. Este caso y la suite completa de navegador/regresión quedan pendientes de ejecución sobre un checkout completo. No declarar lista para publicar la rama hasta entonces.

## Pendiente
Consolidación en un único buscador de vocabulario, dominio temático, revisión humana del audio, grabación oral integrada en estas actividades, repetición de comprobaciones con ítems equivalentes, ampliación de gramática y tiempos verbales, misiones activas. No se ha modificado main ni fusionado el PR.
