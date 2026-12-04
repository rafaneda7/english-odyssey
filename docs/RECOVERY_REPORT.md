# Informe de recuperación

El ZIP de entrada contiene 20 archivos y su SHA-256 es `320aafd9ca94dc465d99ddfa17f8c7a71ca5c280a05b511a43b797a483d560db`. La copia original está en `rescate/English-Odyssey-rescate-parcial.zip`. En la rama `rescue/original-transcription` se conservan el ZIP, su extracción íntegra y la evidencia que se pudo recuperar al restablecer el entorno.

| Evidencia | Resultado verificable |
| --- | --- |
| Sitio original | En la investigación inicial conservaba su identidad y acceso de propietario. Tenía cero versiones guardadas. Se reutilizó ese mismo proyecto. |
| Directorio anterior | La ruta `/workspace/sites/english-odyssey` seguía ausente. El paquete aportado y las carpetas temporales recuperables se copiaron a un directorio diferente. |
| Código e interfaz | Siete módulos JavaScript, HTML, CSS y manifiesto de alojamiento intactos en `rescate/fuente/`. Su fuente es la transcripción anterior. La aplicación ejecutable parte de esas copias. |
| Material pedagógico | Tres lecciones transcritas completas y seis regiones. Los indicios del mercado, los horarios A1 y las huellas A2 se conservaron al reponer el currículo. |
| Diseño | El texto aportado y la copia del rescate coinciden. SHA-256 `172272593dfd906284879e8adc3632afc4eff6a9153ae0618b2fd55e5ed3c394`. Se conservan las dos láminas de referencia y la imagen adjunta. |
| Gráficos | Se recuperaron los cinco PNG originales del panorama, plaza, atlas, retrato/campana y objetos. Cuatro nuevos másteres de personajes completan protagonistas y animaciones. Las 14 salidas de producción están en `dist/art/`. |
| Sonido | Se conservaron todos los MP3 y archivos de trabajo anteriores. Los 392 MP3 de la caché incluyen versiones lentas. Se asignaron archivos por la identidad de texto y voz, y se midieron las salidas de la edición restaurada. |
| Partidas | El JSON personal queda en el navegador de cada jugador. Se probó con datos de control. Las copias del proyecto excluyen partidas personales. |
| GitHub | El conector disponible podía trabajar sobre repositorios existentes. La búsqueda de `english-odyssey` en la instalación no dio coincidencias y la CLI carecía de sesión. El respaldo independiente se entrega también como historial Git portátil. |

## Leer el inventario

Cada entrada de `RECOVERY_MANIFEST.json` contiene ruta, bytes, SHA-256, procedencia y motivo. ORIGINAL identifica evidencia obtenida directamente, TRANSCRIBED una transcripción conservada, RECONSTRUCTED una reposición o un archivo editado a partir del rescate y NEW una creación de esta etapa. Para distinguir los cambios dentro de una reposición se puede comparar la copia intacta en `rescate/` con `dist/`.

Las imágenes se pueden reproducir con `python tools/build-art.py` y Pillow con WebP. El archivo `docs/art-provenance.json` documenta los másteres, recortes y controles de cada recurso. El registro de audio indica qué grabaciones son idénticas a archivos de la caché. Los identificadores históricos de las lecciones que sólo existían fuera del rescate siguen abiertos a cotejo si aparece el currículo anterior.

