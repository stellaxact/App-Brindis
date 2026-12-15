# Publicar Brindis en Google Play

La app ya sabe cobrar, restaurar compras y enseñar anuncios. Faltan los datos que solo se crean en tus cuentas.

## 0. Antes de subir nada

- [ ] Confirma el identificador `com.brindis.app`. **Después de la primera subida no se puede cambiar.**
- [ ] Crea la clave de firma en Android Studio: abre la carpeta `android/` y ve a Build → Generate Signed App Bundle. Guarda el archivo y la contraseña fuera del proyecto, con copia de seguridad. No se los pases a nadie.

## 1. Google Play Console: el pago único

- [ ] Crea la app «Brindis» y configura el perfil de pagos (datos bancarios y fiscales).
- [ ] Sube el archivo `.aab` firmado a Test and release → Testing → **Internal testing**.
- [ ] En Monetize with Play → Products → **One-time products**, crea este producto y actívalo:

| Campo | Valor |
|---|---|
| ID del producto | `brindis_completo` (exacto; no se puede reutilizar ni cambiar) |
| Nombre | Brindis completo |
| Descripción | Abre todos los juegos para siempre, sin anuncios |
| Precio | El que elijas |

- [ ] En Settings → **License testing**, añade tu correo de Google. Así pruebas la compra sin pagar.

Con eso, el APK de depuración ya enseña el precio y el pago de prueba de Google, si el móvil usa esa cuenta.

Qué probar: comprar, cancelar, el pago lento (queda pendiente y no debe abrir nada) y reinstalar (debe recuperarse solo o con «Restaurar compra»).

## 2. AdMob: los anuncios

- [ ] Añade la app de Android y crea un bloque de tipo **Bonificado** (Rewarded).
- [ ] En Privacidad y mensajes, crea y publica el mensaje para la normativa europea.
- [ ] Cambia estos dos datos, que no son secretos:

| Dato | Dónde va |
|---|---|
| ID de la app (`ca-app-pub-…~…`) | `android/app/src/main/AndroidManifest.xml`, en `APPLICATION_ID` |
| ID del bloque (`ca-app-pub-…/…`) | `www/js/core/shop.js`, en `AD_UNIT.android` |

- [ ] Cuando la app esté publicada, vincúlala en AdMob y verifica el archivo `app-ads.txt` en la web que pongas en la ficha. Hasta que pase la revisión, los anuncios pueden salir poco.

No pulses tus propios anuncios reales. Las versiones de depuración usan siempre los de prueba.

## 3. Ficha y revisión

- [ ] Publica una política de privacidad en una web y enlázala.
- [ ] Declara que la app tiene anuncios y usa el identificador de publicidad, y rellena Seguridad de los datos.
- [ ] En la clasificación de contenido, declara las referencias al alcohol. Público: mayores de edad.
- [ ] Presenta Brindis como juego social, con los modos agua y reto a la vista.
- [ ] Si tu cuenta es personal y se creó después del 13 de noviembre de 2023, necesitas una prueba cerrada con 12 personas durante 14 días seguidos antes de publicar.

## iPhone, más adelante

El proyecto aún no tiene la parte de iOS: hace falta un Mac con Xcode. La compra usa el mismo ID en App Store Connect (tipo no consumible), y en `Info.plist` van `GADApplicationIdentifier` y `SKAdNetworkItems`.

## Fuentes

- [Probar compras en Google Play](https://developer.android.com/google/play/billing/test)
- [Versión mínima de pagos](https://developer.android.com/google/play/billing/deprecation-faq)
- [Prueba cerrada con 12 personas](https://support.google.com/googleplay/android-developer/answer/14151465)
- [Verificar la app en AdMob](https://support.google.com/admob/answer/9363762)
