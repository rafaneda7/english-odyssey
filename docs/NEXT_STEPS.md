# Retomar desde otra sesión

## Referencia histórica — R1 remediation rc.2

Para continuar el candidato, consulta [PR #1](https://github.com/rafaneda7/english-odyssey/pull/1), usa `feature/basic-english-academy` y sigue [RELEASE_CANDIDATE.md](RELEASE_CANDIDATE.md). R1 obtuvo CONDITIONAL GO técnico por PM-R1-20261209; R2 fue autorizado expresamente por el propietario. El artefacto rc.2 sigue siendo la referencia histórica; los cambios posteriores se empaquetan como r2-dev. No amplíes contenido ni publiques etiquetas, no fusiones el PR y no modifiques `main` sin autorización. Mantén las partidas v1 y los 2.400 IDs. La preparación de la distribución no equivale a aprobación de lanzamiento.

## Instrucciones históricas de recuperación y primera subida

Las instrucciones siguientes documentan la preparación inicial del repositorio, no son órdenes para el candidato actual.

1. Consulta [el estado](PROJECT_STATUS.md) y [las pruebas](TEST_REPORT.md). La etiqueta `v1.0.0` identifica la versión del juego publicada. Las ramas `main` y `develop` incluyen la organización documental posterior.
2. Extrae todo el ZIP, abre una terminal en `english-odyssey/` y ejecuta `git status`. El propio directorio ya contiene el historial Git.
3. Ejecuta `python tools/manifest.py` y `npm test`. Cambia a la rama de trabajo con `git switch develop`.
4. Levanta el servidor siguiendo el [README principal](../README.md) y prueba con una partida desechable.
5. Al añadir una lección, asigna un ID permanente, conserva la posición de las palabras ya publicadas, añade alternativas de respuesta válidas y comprueba su audio en ambos índices. Registra el alcance en `CURRICULUM_STATUS.md`.
6. Para ampliar el contenido, empieza por una segunda secuencia A1 en el reino y una misión con un diálogo de varios turnos. Mantén identificables los totales históricos. Registra qué se evalúa automáticamente y qué requiere revisión.
7. Si se habilita un repositorio privado vacío en GitHub, conecta su URL como un nuevo remoto del clon. Publica `main`, `develop`, `rescue/original-transcription` y las etiquetas. Verifica los tres SHA remotos con `git ls-remote`.
8. Tras nuevas pruebas, actualiza informes, añade los archivos al índice Git, regenera `docs/RECOVERY_MANIFEST.json` con `python tools/manifest.py --write`, crea commit y etiqueta. `python tools/backup.py ETIQUETA /ruta/al/nuevo-respaldo.zip` genera y relee íntegramente un respaldo portátil.


## R1 — próxima aceptación independiente

Consulta [RELEASE_CANDIDATE.md](RELEASE_CANDIDATE.md) y [PR #1](https://github.com/rafaneda7/english-odyssey/pull/1). Comprueba la CI de HEAD, descarga el artefacto exacto, repite la corrupción de caché, verifica el hash congelado de IDs y las partidas. No declarar superadas las pruebas humanas, acústicas o físicas pendientes.


## Próxima puerta — aceptación independiente R2

Consultar [R2_LEARNING_ENGINE.md](R2_LEARNING_ENGINE.md), PR #1 y CI del HEAD exacto. QA 09 debe repetir la auditoría de IDs, equivalencia, integraciones, partidas v1, recuperación, offline, accesibilidad y rendimiento, y emitir dictamen independiente. PM debe aceptar formalmente antes de cerrar R2. No iniciar R3/R4 ni publicar; #2–#4 siguen separados.


## R2.8 — next independent acceptance
The original R2 candidate received NO-GO. Consult PM-R2-20261209 and QA-R2-20261209 in PR #1, [R2_8_REMEDIATION.md](R2_8_REMEDIATION.md), the R2.8-DEV delivery comment and exact new candidate CI/manifest. QA 09 must reproduce both P2 fixes and the expanded E2E matrix, review both P3 treatments and issue a new independent verdict. PM 01 alone can formally close R2; R3/R4 remain blocked.

## R2.9 — targeted independent reacceptance
QA-R2.8/PM-R2.8 identified residual DEF-006 P2 and UX-007/PERSIST-008/AN-009 P3. See [R2_9_REMEDIATION.md](R2_9_REMEDIATION.md) and R2.9-DEV PR comment. Verify exact SHA/CI/artifact and affected regressions, issue independent QA verdict, then PM decides. No R3/R4 until formal closure and new authorization. R1 risks #2–#4 remain separate.
