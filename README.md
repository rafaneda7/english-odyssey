# English Odyssey — The Lost Words

Aprende inglés explorando un mundo de fantasía. En la primera aldea conocerás a Lina, harás un pedido en el mercado y seguirás las indicaciones del pozo para recuperar la voz de la campana.

**[Jugar en el navegador](https://english-odyssey-the-lost-words.niftyholly8.chatgpt.site/)** · [Documentación](docs/README.md) · [Historial de cambios](docs/CHANGELOG.md)

La academia y la aventura comparten el progreso. La edición histórica v1.0.0 incluye 14 lecciones, 56 actividades y 6 evaluaciones. El enlace anterior corresponde a esa entrega documentada; su estado actual de publicación no se ha verificado en esta auditoría.

**Rama de desarrollo — candidato rc.1 (sin publicar):** 2.400 actividades inventariadas, 201 módulos de Practice Library (1.823 tareas), itinerario Pre-A1–B2, 394 audios y modo offline voluntario. B1+ es consolidación. No equivale a una certificación MCER ni a seis campañas JRPG completas. Consulta el [candidato y sus criterios de aceptación](docs/RELEASE_CANDIDATE.md) y el [registro de auditoría](docs/CURRICULUM_ACCEPTANCE.md).

## Ejecutar en local

Desde la raíz del proyecto, con Python 3:

```sh
python -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Abre [localhost:8000](http://localhost:8000/). Para ejecutar las pruebas de regresión, usa `npm test`.

## Modo sin conexión (rama de desarrollo)

En **Mi progreso → Estudiar sin conexión**, pulsa **Preparar o verificar paquete offline** mientras tengas conexión. Espera la confirmación de los recursos y comprueba la recarga sin red. Requiere HTTPS o localhost; no se instala automáticamente ni garantiza que las voces sintéticas del navegador funcionen offline. Los audios grabados incluidos sí forman parte del paquete. El navegador puede liberar la caché y el almacenamiento local: conserva una exportación JSON de tu partida.

Para desarrollar o preparar una nueva versión, si cambias un recurso de `dist/` incluido en el paquete o `sw.js`, actualiza la lista `dist/offline-assets.js` cuando proceda y ejecuta:

```sh
npm run offline:version
npm test
```

Incluye la versión generada en el commit; CI verifica la huella de los recursos y evita reutilizar una caché desactualizada. Los resultados de aceptación y limitaciones están en [CURRICULUM_ACCEPTANCE.md](docs/CURRICULUM_ACCEPTANCE.md). La rama de desarrollo no implica que esta función esté publicada en el sitio enlazado arriba.
