# English Odyssey — Identidad gráfica y guía de desarrollo

Versión pública · 17 de diciembre de 2026 · Complementa el [roadmap](ROADMAP.md).

Esta rama es documental: no contiene una versión jugable ni autoriza cambios al juego. La dirección artística base se recoge de **EO-ART-DIRECTION-01 v1.0**. El anexo **v1.1** desarrolla propuestas pendientes de ratificación, no requisitos nuevos de la preliminar.

## Identidad gráfica

**English Odyssey — The Lost Words** es una aventura de fantasía medieval ilustrada en **2.5D**, con profundidad inspirada en HD-2D. La imagen debe sentirse pintada, cálida y artesanal, como un libro de aventuras que cobra vida. No exige migrar a 3D ni reproducir pixel art, mapas, personajes, logotipos o interfaces de otros juegos.

**The Path of Words / El Sendero de las Palabras** es la firma artística propuesta de v1.1, no un título nuevo:
- **Libro-sendero:** un libro abierto cuyas páginas forman un camino. El símbolo debe funcionar incluso en una tinta y a tamaño pequeño.
- **Tinta viva:** trazos cálidos y detalles de caligrafía en cartas, mapas y diarios. Ningún trazo decorativo sustituye texto, etiquetas o pistas.
- **Diorama artesanal:** planos ilustrados, una luz dominante y rutas enmarcadas por vegetación o arquitectura. El fondo nunca debe competir con el personaje ni ocultar la interacción.

| Color base propuesto | Uso |
|---|---|
| Bosque `#182B28` y noche `#24354B` | Navegación, superficies oscuras y atmósferas. |
| Heráldica `#784039` y oro `#C5A05B` | Sellos, acciones y ornamentos; oro como acento, no como texto pequeño sobre pergamino. |
| Pergamino `#E8D9B9` y madera `#38291F` | Diario, academia, cartas y texto oscuro. |

**Regiones reconocibles, un mismo lenguaje visual.** Pre-A1: huertos, pozo y faroles cálidos; A1: mercado de piedra y toldos; A2: valle de río, puentes y molinos; B1: archivo, madera y tinta; B1+: fortaleza pequeña entre bruma y abetos; B2: salón ceremonial con arcos, vidrieras y luz dorada. B1+ y B2 pueden ser capítulos compactos. Un hito memorable que ayude a orientarse vale más que un mapa grande sin propósito.

**Personajes.** Distinguir al protagonista y a cada NPC por forma, postura o accesorio, no solo por color. Concentrar detalles en retratos; comprobar el sprite a escala real en móvil y escritorio. Mantener coherencia entre sprite, retrato y voz. La geometría aprobada manda: los cambios artísticos no mueven pivotes, pies, colisiones, orientación ni destinos interactivos.

**Interfaz.** Pergamino para misiones y conocimiento; superficies oscuras y texto legible para navegación. Usar tipografía ornamental solo en títulos. Diseñar ES/EN y claro/oscuro sin recortar texto ni confundir idioma de interfaz con idioma o acento del material de aprendizaje. Ningún estado depende exclusivamente del color o del sonido. Mantener foco visible, teclado y táctil, subtítulos y una alternativa estática a los efectos de movimiento.

## Directrices de desarrollo

1. **Primero una ruta completa.** Reutilizar la aldea, atlas y recursos que ya cumplan su función. La preliminar debe poder jugarse desde The First Village hasta «La carta del mercado» y volver. Un cambio visual entra antes solo si soluciona una dificultad de lectura, orientación o control reproducible.
2. **El inglés cambia lo que ocurre.** Las pistas de Ben y Ada deben permitir deducir lugar y hora, orientar una acción y producir una consecuencia visible. El error orienta sin dar el éxito; respetar los requisitos de estudio vigentes. No convertir la aventura en una cadena de cuestionarios ni inventar interacciones no aprobadas.
3. **Proteger aprendizaje y partidas.** Mantener los 2.400 identificadores curriculares, la compatibilidad con guardado v1, el progreso histórico, los contratos de integridad y las reglas de XP y recompensas. Explorar o cambiar de atuendo no acredita aprendizaje ni duplica recompensas. Separar visuales, datos y reglas.
4. **Un núcleo común.** Web/PWA, móvil y escritorio comparten contenido y reglas. Adaptar disposición, zonas seguras, controles y recortes por entorno sin estirar el mundo ni cambiar decisiones. Ningún port, mando o dispositivo queda validado solo por una captura o emulación.
5. **Offline y rendimiento.** Usar recursos locales compatibles con la caché; evitar precargar zonas y audios ajenos al recorrido. Mantener los efectos como mejora opcional, con un perfil ligero que conserve el mismo contenido e información. Comparar carga, fluidez, transiciones y memoria en condiciones equivalentes; corregir regresiones, no maquillar resultados con resoluciones distintas.
6. **Voces por personaje.** Una identidad vocal por personaje y variante de idioma, con interpretación de fantasía medieval y pronunciación clara. Identificar cada línea por personaje y escena, no solo por texto. Usar audios pregenerados para poder jugar sin conexión; si no hay clip correcto, ofrecer subtítulo en vez de otra voz. No retrasar la preliminar por el doblaje completo.
7. **Producción reproducible.** Definir el cambio y su contrato; guardar fuente y licencia; preparar una muestra focal; congelar el máster y registrar su huella; exportar con parámetros documentados; revisar el derivado exacto y conservar referencias de QA. Reutilizar los recursos y las evidencias válidas. Las pruebas sintéticas no equivalen a integración.
8. **Aceptación por incremento.** Separar diseño propuesto, implementación, QA independiente, aceptación y publicación. Probar solo lo afectado y las regresiones relevantes. Para una ruta jugable: inicio, teclado/táctil, pistas, error recuperable, éxito legítimo, regreso, recarga v1, offline y no duplicación. Para arte: lectura a escala real, contraste/controles, contratos técnicos, procedencia y rendimiento.
9. **Academia y campaña originales gratuitas.** La academia y las seis regiones originales siguen siendo parte del producto base. Cosméticos, expansiones y ediciones opcionales se planifican para después; no dan ventajas educativas ni son requisitos para jugar.

## Referencias visuales, marca y distribución

Las propuestas v1.1 de calibración son: una escena de **La carta del mercado**, una hoja de lectura a escala real de **protagonista, Ben y Ada**, y una muestra del **Diario del viajero** en claro/oscuro. Se puede reutilizar evidencia equivalente; no son tareas aprobadas ni condiciones de la preliminar.

Cuando corresponda preparar distribución, usar másteres originales editables para logotipo, icono libro-sendero y arte principal. Hacer versiones claras, oscuras y de una tinta. Preparar recortes por plataforma sin perder el foco y mostrar en las fichas capturas del juego real, no conceptos presentados como funciones existentes. Verificar los requisitos vigentes y los derechos antes de publicar.

Esta guía no incluye material de custodia, claves, enlaces privados, artefactos sin publicar ni instrucciones de operación interna.
