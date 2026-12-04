# Audio de English Odyssey

La edición incluye 294 MP3, con una grabación por voz para cada una de las 147 frases o palabras distintas después de normalizar el texto. Las 153 entradas originales incluyen ejemplos de lecciones, actividades, evaluaciones, vocabulario y frases de la aldea. Una frase que aparece en dos actividades puede compartir la misma grabación.

| Perfil del juego | Voz de CMU Flite 2.2 | MP3 | Idénticos a la caché original | Sintetizados para la restauración |
| --- | --- | ---: | ---: | ---: |
| Estadounidense | `cmu_us_slt` | 147 | 17 | 130 |
| Británico | `cmu_us_awb` | 147 | 0 | 147 |

El índice contiene 152 claves en el perfil estadounidense y 147 en el británico. Por ejemplo, `neighbor` y `neighbour` seleccionan la misma grabación dentro del perfil estadounidense. Cada perfil usa una voz sintética distinta. La naturalidad y la pronunciación regional siguen pendientes de una revisión auditiva humana.

## Grabaciones y controles

Los MP3 ocupan 2.890.620 bytes y suman 9 minutos y 1,21 segundos de sonido decodificado. Son archivos mono de 16 kHz a 40 kb/s. Las duraciones individuales van de 0,595 a 7,120 segundos. FFmpeg decodificó cada archivo completo. Los 294 tienen señal y huellas SHA-256 distintas tanto en MP3 como en las muestras PCM.

El botón **Escuchar** reproduce el MP3 a velocidad 1×. **Lento** usa el mismo archivo a 0,75×. La prueba en Node ejecuta el constructor de botones y el manejador de clics del juego con un reproductor simulado. Verificó la URL y la velocidad en 1.634 pulsaciones, incluidas variantes de mayúsculas, puntuación, apóstrofos y ortografía. Todas seleccionaron el MP3 local. También verificó que una segunda selección rápida sustituye a la primera y que la orden de detener pausa la reproducción.

## Procedencia

Se cotejaron los 392 MP3 de la caché de rescate con el inventario de evidencias. Los 17 archivos reutilizados coinciden byte por byte y conservan la combinación de voz y texto que identificaba la toma original. Para las demás frases, la restauración sintetizó el texto con Flite y conservó la receta de recorte, ajuste de volumen y codificación del generador original. Las 18 frases documentadas de la aldea y las tres añadidas para el epílogo se cuentan por separado en el informe. [Procedencia, transcripción y medidas por archivo](audio-provenance.json).

La síntesis utiliza las voces SLT y AWB que distribuye el paquete `libflite1`. El aviso del paquete atribuye Flite al Language Technologies Institute de Carnegie Mellon University y detalla los créditos y condiciones de otros componentes. El producto web reproduce los MP3 generados. Las bibliotecas de Flite, los modelos y el codificador se utilizan durante la construcción. El aviso adjunto es una copia íntegra del que acompaña a la distribución instalada. [Aviso de derechos de autor y condiciones](licenses/FLITE-COPYRIGHT.txt).

## Reproducir la comprobación

Desde la raíz del proyecto, el primer comando genera el banco y su informe. Requiere Python 3 con NumPy, Node.js, FFmpeg con `libmp3lame` y las bibliotecas de Flite 2.2 para SLT y AWB. El segundo repite la prueba de controles sobre el índice y el informe ya generados.

```sh
python tools/build-audio.py --jobs 4
node tools/check-audio-controls.mjs
```
