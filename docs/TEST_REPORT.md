# Informe de pruebas

Las pruebas de interfaz se ejecutaron el 3 de diciembre de 2026 en Chrome, en una copia de la página de entrada con almacenamiento de prueba aislado. **Resultado observado del primer recorrido completo: 20 correctas y 0 fallos.** Las interacciones se hicieron sobre formularios, botones, rutas y diálogos de la aplicación en el navegador. El ajuste de ancho se hizo sobre una ventana de contenido del tamaño indicado.

| Prueba | Resultado | Qué se comprobó |
| --- | --- | --- |
| Inicio y navegación | Superada, navegador | Se abrieron academia, atlas, diccionario, progreso, repaso, escucha, escritura, gramática, práctica y voz. Se entró en las seis pruebas de unidad. |
| Presentación | Superada, navegador | Perfil nuevo, rechazo del nombre equivocado, presentación correcta, insignia, XP y recarga. |
| Mercado | Superada, navegador | El pedido de manzanas verdes produjo corrección. «Two red apples, please» otorgó el objeto y persistió. |
| Pozo y audio | Superada, navegador | El mismo MP3 local comenzó a reproducirse y avanzó a 1× y 0,75×. La indicación incorrecta conservó la misión. El norte entregó el mapa. |
| Campanario | Superada, navegador | Pista de un solo uso, derrota con dos errores, reintento, tres turnos correctos y campana. Volver a la torre y recargar conservó la recompensa única. |
| Lección | Superada, navegador | Dos aciertos de cuatro conservaron intentos y tarjetas. Tres aciertos superaron la lección y concedieron XP. |
| Evaluación | Superada, navegador | Se respondió una prueba completa, se guardó su porcentaje y se comprobó la XP correspondiente. |
| Exportación e importación | Superada, navegador | Se verificó el contenido del archivo ofrecido por el exportador, se rechazó JSON inválido y se confirmó la importación compatible en otro perfil de prueba. Se cotejó el contenido tras recargar. |
| Micrófono denegado | Superada, navegador | La interfaz explicó la indisponibilidad y permitió continuar con otra frase. |
| Escritorio y tableta | Superada, navegador | 1280 × 800 y 768 × 1024. Se comprobaron destinos, diálogos y desbordamiento horizontal. |
| Móvil vertical y horizontal | Superada, navegador | 320 × 640, 390 × 844, 430 × 932, 640 × 320, 844 × 390 y 932 × 430. Se accionaron los controles del menú y se comprobaron los destinos alternativos, el perfil y las páginas principales. |
| Errores de aplicación y recursos | Superada, navegador | El monitor del documento de juego y sus recursos terminó sin errores en el recorrido. |
| Rescate histórico | Simulada, 15 superadas | `node rescate/comprobaciones/verificar-rescate.cjs` ejercita DOM, almacenamiento, sonido y reloj simulados sobre la transcripción inalterada. |
| Contrato curricular | Superada, Node | Se cotejaron las primeras tres lecciones con el rescate completo y se comprobaron totales, niveles, respuestas, explicaciones y pistas. |
| Banco sonoro | Superada, archivos | FFmpeg decodificó los 294 MP3. Cada archivo presentó señal y duración positivas. Los hashes de archivo y de PCM son distintos entre grabaciones. |
| Cableado del reproductor | Simulada, Node | 1.634 pulsaciones comprobaron selección de archivo, voz y velocidad, además de cancelación. Los dos ritmos también se reprodujeron en Chrome. |
| Dispositivos físicos y voz humana | No ejecutada | Quedan la prueba táctil en un teléfono físico, la grabación con micrófono real, la escucha humana de las 294 pistas y una campaña real prolongada en Safari/iOS. |

## Repetir las pruebas

Ejecuta `node tests/curriculum.mjs` y `node rescate/comprobaciones/verificar-rescate.cjs`. En una copia de desarrollo, prepara la página aislada con `node tools/qa-preview.mjs install dist`. Sirve `dist/`, abre `qa-browser.html` y pulsa **Ejecutar pruebas**. Termina con `node tools/qa-preview.mjs clean dist`. El sistema usa un prefijo de almacenamiento diferente para cada ejecución. El sitio publicado excluye todas las páginas e instrumentos de prueba temporales.


## Regresión de la importación y del atlas

El 4 de diciembre de 2026 una prueba aislada detectó que un encargo importado sin lista de contactos bloqueaba el atlas. Se corrigió la lectura de la partida. Los nueve escenarios de `node tests/release-state.mjs` pasaron con el código de la entrega. Cubren la migración v1, IDs históricos, copias, protección ante versiones futuras y fallos de escritura, conflicto entre pestañas, los cinco sellos, los diez contactos, las puertas académicas y el encargo incompleto. Usan almacenamiento y controles de prueba en Node.
