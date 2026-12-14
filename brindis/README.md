# Brindis

14 juegos de fiesta para jugar con un solo móvil. Funciona sin internet, sin cuentas y sin anuncios.

## Requisitos

- Node.js 18+ (probado en Node 25.x)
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
npm run check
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

## Estructura

- `www/` — app web (HTML/CSS/JS). `index.html` entra primero.
- `content/es/` — contenido en JSON por juego.
- `scripts/build-content.mjs` — valida y genera `www/data/content.js`.
- `scripts/check.mjs` — valida sintaxis JS y JSON.
- `scripts/serve.mjs` — servidor local en el puerto 5173.
- `scripts/build-android.ps1` — compila el APK de depuración (JDK 21 + Android SDK).
- `android/` — proyecto nativo de Capacitor.
- `capacitor.config.json` — configuración de Capacitor.
- `docs/plan-corregido.md` — plan del proyecto con la maquetación del PDF corregida.

## Privacidad

Todo se guarda en el dispositivo (localStorage). No hay cuentas, no hay red obligatoria y no hay analítica.