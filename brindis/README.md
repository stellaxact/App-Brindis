# Brindis

14 juegos de fiesta para jugar con un solo móvil. Sin cuentas. Se juega sin internet: solo hace falta para ver anuncios y desbloquear juegos extra.

## Requisitos

- Node.js 22+
- npm 11+
- Para compilar Android: JDK 21 y Android SDK (Capacitor 7 no compila con Java 17)

## Instalación

```bash
npm install
```

## Desarrollo (navegador)

1. Genera el contenido (obligatorio antes del primer arranque y tras editar archivos en `content/es/*.json`):

```bash
npm run content
```

2. Inicia el servidor local:

```bash
npm run dev
```

3. Abre `http://localhost:5173` en el navegador.

También puedes abrir `www/index.html` directamente; la app funciona desde `file://`.

## Validación

```bash
npm run check   # sintaxis de JS y JSON
npm test        # partidas completas, seguridad de la importación y límites
```

## Probar en el móvil (Capacitor)

### Android: APK en un comando

```bash
npm run android:apk
```

El script `scripts/build-android.ps1` busca un JDK 21 (si no lo encuentra, lo descarga en `.tools/`), detecta el Android SDK, regenera el contenido, sincroniza `www/` y compila. El APK queda en:

```text
android/app/build/outputs/apk/debug/app-debug.apk
```

Para instalarlo en un móvil conectado por USB con depuración activada:

```bash
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
```

También puedes copiar el APK al teléfono y abrirlo (hay que permitir «instalar apps desconocidas»).

### Android desde Android Studio

```bash
npm run open:android
```

### iOS (requiere macOS)

```bash
npm run content
npm run cap:sync
npm run cap:ios
npm run open:ios
```

Xcode necesita firma de desarrollador y CocoaPods. Desde Windows no se puede compilar iOS.

> **Nota de resume:** si retomas una partida, la ronda en curso se reinicia. Se conservan el juego, el nivel y los jugadores.

## Contenido actual

Los archivos fuente están en `content/es/*.json`. Ejecuta `npm run content` para regenerar `www/data/content.js`.

Volúmenes actuales (pueden crecer antes del lanzamiento):

| Juego | Ítems |
|---|---:|
| Impostor | 128 |
| Yo nunca | 90 |
| ¿Quién es más probable? | 60 |
| Verdad o reto | 72 |
| Preferirías | 60 |
| Mentiroso | 48 |
| Categorías | 45 |
| Rey de la barra | 13 |
| Ruleta del trago | 14 |
| Ruleta de jugadores | 60 |
| La patata | 60 |
| Confesionario | 40 |
| Tabú | 40 |
| Dados de acción | 16 |

## Diseño

Fondo carbón, tarjetas redondeadas, un color por juego y objetos ilustrados con volumen. Sin emojis.

- Los colores y tamaños están al principio de `www/css/app.css`.
- El color de cada juego está en `PALETTE`, en `www/js/core/art.js`, y tiñe su tarjeta y la partida.
- Los dibujos (un objeto por juego) y los iconos están en `www/js/core/art.js`.
- `assets/icon-1024.png` es el icono maestro para las tiendas.
- Las fuentes Gabarito y Figtree van en `www/fonts/` con su licencia OFL.

En los juegos con castigos (Rey, Patata y las dos ruletas), una frase que hable de beber necesita las variantes `"agua"` y `"reto"`; `npm run content` avisa si faltan.

## Juegos gratis y extra

| Siempre gratis | Extra |
|---|---|
| Impostor, Yo nunca, Rey de la barra | ¿Quién es más probable?, Verdad o reto, Preferirías, Mentiroso, Confesionario, Ruleta del trago, Ruleta de jugadores, La patata, Categorías, Tabú, Dados de acción |

Un juego extra se abre con un pago único (todos, para siempre) o viendo 2 anuncios (ese juego, 2 horas). Si el tiempo se acaba a media partida, la partida sigue. La lista, el número de anuncios y la duración están al principio de `www/js/core/shop.js`.

En el navegador los anuncios y la compra son simulados. En el APK de depuración los anuncios son siempre los de prueba de Google, y la compra usa la tienda si el producto `brindis_completo` existe; si no, se simula. En una versión publicada nunca se simula: sin producto no sale el botón de compra.

Los pasos para publicar están en [docs/publicar.md](docs/publicar.md).

## Estructura

- `www/` — app web (HTML/CSS/JS). `index.html` entra primero.
- `content/es/` — contenido en JSON por juego.
- `scripts/build-content.mjs` — valida y genera `www/data/content.js`.
- `tests/` — pruebas automáticas (`npm test`).
- `../.github/workflows/pruebas.yml` — GitHub ejecuta las pruebas en cada subida.
- `scripts/check.mjs` — valida sintaxis JS y JSON.
- `scripts/serve.mjs` — servidor local en el puerto 5173.
- `scripts/build-android.ps1` — compila el APK de depuración (JDK 21 + Android SDK).
- `android/` — proyecto nativo de Capacitor.
- `capacitor.config.json` — configuración de Capacitor.
- `docs/publicar.md` — pasos en Google Play y AdMob.
- `docs/plan-corregido.md` — plan del proyecto con la maquetación del PDF corregida.

## Privacidad

Todo se guarda en el dispositivo (localStorage). No hay cuentas ni analítica. Los anuncios los sirve Google AdMob, se piden no personalizados y el SDK solo se inicia cuando alguien elige ver uno.