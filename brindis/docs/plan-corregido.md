# Brindis — Plan completo del proyecto

**Versión corregida** del documento «Brindis – Plan completo del proyecto». Se han corregido los defectos de maquetación del PDF original: la tabla de la sección 8.1 partía la fila de desarrollo nativo hacia la página 10, la tabla de riesgos aparecía dentro de la sección 16 y la checklist maestra estaba desordenada y repartida entre varias páginas. El contenido de producto, negocio y lanzamiento se mantiene; solo se ha ordenado y completado para que pueda usarse como documento de trabajo.

---

## 1. La idea en una frase

Una app para el móvil donde un grupo de amigos juega a juegos de fiesta con alcohol (Impostor, Yo nunca, ¿Quién es más probable?, entre otros) pasándose un único teléfono.

Todo funciona sin internet, sin cuentas y sin anuncios.

**Objetivo:** que en menos de 10 segundos desde que se abre la app el grupo esté jugando, sin cuentas ni configuraciones largas.

**Nombre de trabajo:** Brindis. Antes de fijarlo, comprueba que esté libre en las tiendas y como dominio.

---

## 2. Público y propuesta de valor

**Público principal:** adultos de 18 a 35 años en reuniones, previas, cumpleaños y viajes.

**Problema:** los juegos de bebida se improvisan, se repiten y requieren papel, cartas o discutir las reglas.

**Solución:** una sola app con varios juegos, contenido fresco, reglas explicadas en 15 segundos y cero preparación.

**Diferenciales posibles:**

- Votación anónima real (casi ninguna app la hace bien).
- Niveles de intensidad (suave, picante, extremo) para adaptarse al grupo.
- Funciona sin internet, sin cuentas y sin anuncios.
- Contenido que se renueva con cada actualización.
- Hasta 30 jugadores con un solo móvil.
- Alternativa sin alcohol: cada castigo se puede cambiar por agua o por un reto.

---

## 3. Catálogo de juegos

Los 14 juegos salen juntos en una sola versión. Todos comparten las mismas funciones de jugadores, turnos, pausa y ocultado automático.

### 3.1 Impostor

- **Jugadores:** 3 a 12.
- **Mecánica:** todos reciben la misma palabra menos el impostor, que solo sabe que lo es. Por turnos dicen una palabra relacionada. Luego se vota a quién se sospecha.
- **Reglas de bebida:** si descubren al impostor, bebe él. Si no, beben todos los demás. Si el impostor adivina la palabra tras ser descubierto, se salva.
- **Variantes incluidas:** 2 impostores, impostor con palabra parecida (modo difícil), temporizador de discusión y votación en pantalla.
- **Contenido:** categorías de palabras (comida, animales, lugares, objetos, profesiones, películas genéricas, cosas de fiesta). **Meta:** 20 categorías con 30 palabras cada una.

### 3.2 Yo nunca

- **Jugadores:** 2 a 20.
- **Mecánica:** sale una frase que empieza por «Yo nunca…». Quien lo haya hecho bebe.
- **Niveles:** suave, picante y extremo.
- **Extras:** categorías temáticas (viajes, citas, trabajo, universidad, fiesta) y un modo «mixto» que sube la intensidad poco a poco.
- **Contenido:** meta de 600 frases (200 por nivel) en el lanzamiento.

### 3.3 ¿Quién es más probable?

- **Jugadores:** 3 a 12.
- **Mecánica:** sale una pregunta («¿Quién nunca va a besar en la vida?»). Cada jugador vota en secreto a alguien. Salen los resultados de forma anónima y el más votado bebe.
- **Reglas:** en caso de empate beben los empatados. Opcional: se puede o no votarse a uno mismo.
- **Extras:** estadísticas finales de la noche («el más votado de la noche»).
- **Contenido:** meta de 300 preguntas.

### 3.4 Verdad o reto

- **Jugadores:** 2 a 20.
- **Mecánica:** la app elige a un jugador al azar o por turnos. Este elige verdad o reto. Si se niega, bebe.
- **Niveles:** igual que Yo nunca.
- **Contenido:** 300 verdades y 300 retos. Los retos deben poder hacerse en casa sin material especial.

### 3.5 Rey de copas o Cascada

- **Jugadores:** 2 a 20.
- **Mecánica:** cada carta de la baraja tiene una regla (por ejemplo, un 8 es «compañero de bebida»). La app saca cartas virtuales y muestra la regla.
- **Importante:** muestra también el contador de cartas restantes y la regla de la carta final (la de «rey» o equivalente).
- **Personalización:** el grupo puede editar las reglas de cada carta.

### 3.6 Ruleta del trago

- **Mecánica:** una ruleta con castigos y premios (bebe 1, reparte 2, todos beben, nadie bebe, categoría, etc.).
- **Personalización:** el grupo puede editar las casillas.

### 3.7 Preferirías

- **Jugadores:** 2 a 20.
- **Mecánica:** salen dos opciones. Todos votan en secreto. La minoría bebe. Si hay empate, beben todos.
- **Contenido:** 300 dilemas.

### 3.8 Mentiroso

- **Jugadores:** 3 a 12.
- **Mecánica:** a un jugador le aparece una afirmación sobre sí mismo («he viajado a más de 5 países»). La dice en voz alta, verdadera o falsa. El grupo vota si miente.
- **Reglas:** si la mayoría acierta, bebe el protagonista; si falla, beben los demás. En caso de empate, la duda no salva a nadie: bebe el protagonista.

### 3.9 Categorías o Pensar rápido

- **Jugadores:** 2 a 20.
- **Mecánica:** sale una categoría («marcas de coche»). Por turnos cada jugador dice una antes de que se acabe el tiempo. Quien falle, bebe.
- **Variante implementada:** un jugador acumula palabras válidas tocando un botón; el grupo valida.

### 3.10 Dados y cartas de reto en vivo

- **Mecánica:** minijuegos con sensores del móvil (por ejemplo, «no muevas el móvil durante 10 segundos»).
- **Retos incluidos:** mantener quieto, agitar y tocar muchas veces.
- **Fallback:** si el sensor no está disponible, se cuenta a mano o decide el grupo.

### 3.11 Ruleta de jugadores

- **Mecánica:** la app gira una ruleta con los nombres de todos y señala a uno al azar. Quien sale cumple la consigna del momento: beber, repartir tragos, responder una pregunta o hacer un reto.
- **Uso:** sirve de comodín entre juegos y para decidir quién empieza.
- **Regla justa:** no repite al mismo jugador hasta que hayan salido todos.
- **Contenido:** 100 consignas cortas.

### 3.12 Patata caliente

- **Mecánica:** una bomba con temporizador oculto (entre 10 y 40 segundos, aleatorio) pasa de mano en mano. Quien la tiene cuando explota bebe o cumple un castigo.
- **Interacción:** cada jugador pulsa «pasar» para dársela al siguiente. Un tic-tac que acelera y una vibración final (desactivables) dan tensión.
- **Contenido:** 100 castigos cortos.

### 3.13 Confesionario

- **Mecánica:** cada jugador recibe una pregunta incómoda por turno. Puede confesar en voz alta o pasar y beber. Nadie está obligado a contar nada.
- **Privacidad:** el móvil se pasa y solo el jugador del turno lee la pregunta.
- **Contenido:** 50 consignas suaves, para no exponer a nadie sin querer.

> **Nota de alcance:** el plan original describía un confesionario anónimo por respuestas escritas. La versión implementada es un confesionario directo por turnos, más simple y sin almacenar respuestas. Si se quiere la versión anónima, se puede añadir como variante sin cambiar la base.

### 3.14 Tabú

- **Mecánica:** un jugador ve una palabra y cinco palabras prohibidas. Su equipo debe adivinarla en 60 segundos sin que diga ninguna prohibida.
- **Reglas de bebida:** cada palabra prohibida dicha o cada fallo hace beber al jugador que describe.
- **Contenido:** 150 palabras con sus prohibidas, escritas para el proyecto. No copies las cartas de juegos de mesa comerciales.

---

## 4. Contenido: cómo producirlo

El contenido es el verdadero producto. Una app con buen contenido y diseño simple le gana a una app preciosa con frases repetidas.

### 4.1 Reglas de redacción

- Frases cortas: máximo 90 caracteres siempre que sea posible; nunca más de 140.
- Nada de nombres de famosos, marcas ni referencias que caduquen rápido.
- Nada de humor discriminatorio, machista, racista, homófobo o capacitista.
- Nada de retos peligrosos: no se pide conducir, beber de golpe, subir sitios altos ni usar fuego.
- Nada de contenido sexual explícito.
- Cada frase debe entenderse sin contexto y funcionar en grupos mixtos.
- Los retos deben poder hacerse en casa, sin material especial.

### 4.2 Metadatos por frase

Cada ítem debe incluir:

```json
{
  "id": "nunca-001",
  "game": "nunca",
  "level": "suave",
  "cat": "general",
  "lang": "es",
  "active": true,
  "text": "Yo nunca he perdido un vuelo"
}
```

- `id`: único dentro de todo el proyecto.
- `game`: identificador del juego.
- `level`: `suave`, `picante`, `extremo` o `mixto`.
- `cat`: categoría interna o tipo de reto.
- `lang`: idioma.
- `active`: permite retirar contenido sin borrarlo.

### 4.3 Volumen y revisión

- Escribe por bloques de 20 a 30 frases.
- Revisa en voz alta: si suena raro leerlo, sobra.
- Pasa cada bloque por otra persona antes de publicarlo.
- Marca las frases reportadas y sustitúyelas en la siguiente actualización.
- No repitas frases hasta agotar el banco.

### 4.4 Niveles

- **Suave:** apto para cualquier grupo, sin incomodar.
- **Picante:** sube el tono, pero sigue siendo juego.
- **Extremo:** solo para grupos que lo pidan expresamente; nunca es el nivel por defecto.
- **Mixto:** para juegos sin niveles (ruletas, cartas, retos físicos).

---

## 5. Experiencia de uso

### 5.1 Flujo principal

1. Aviso +18 con confirmación.
2. Alta rápida de jugadores (hasta 30), con opción de activar o desactivar.
3. Elección de juego, nivel y opciones.
4. Partida con pantallas de relevo y ocultado automático.
5. Resumen de la noche.
6. Volver a jugar o cambiar de juego.

### 5.2 Principios de diseño

- Un solo móvil: todo debe poder hacerse con una mano.
- Texto grande, contraste alto y botones amplios.
- Tema oscuro por defecto.
- Sonido y vibración opcionales.
- Sin registros, sin anuncios y sin interrupciones.
- Siempre debe haber una salida clara: pausar, pasar o terminar.

### 5.3 Accesibilidad

- Tamaño de letra ajustable (M, G, XL).
- Compatibilidad con lectores de pantalla en las acciones principales.
- Respeto a `prefers-reduced-motion` en animaciones.
- No depender solo del color para indicar estados.

---

## 6. Pantallas

- **Aviso +18:** confirmación obligatoria y mensaje de consumo responsable.
- **Inicio:** jugadores activos, partida en pausa, lista de juegos y ajustes.
- **Jugadores:** alta, activar/desactivar, borrar y grupos guardados.
- **Ajustes del juego:** nivel, categoría y opciones.
- **Partida:** pantallas de relevo, tarjetas, votaciones, ruletas y temporizadores.
- **Resumen:** estadísticas ligeras de la noche, sin contar tragos.
- **Ajustes:** tema, tamaño de letra, sonido, vibración, castigo alternativo, frases propias, favoritas, copia de seguridad y privacidad.
- **Copia de seguridad:** exportar e importar JSON.
- **Desbloqueo:** 3 juegos gratis y 11 extra, con pago único o 2 anuncios por 2 horas.

---

## 7. Reglas transversales

- **Hasta 30 jugadores.** Los juegos de votación pueden limitar a 12 por ritmo.
- **Turnos justos.** Orden aleatorio al empezar; se recorre sin repetir hasta completar la vuelta.
- **Pausa y retomar.** Se guarda el juego, el nivel, los jugadores y la configuración. La ronda en curso se reinicia al retomar.
- **Ocultado automático.** Las tarjetas secretas se ocultan solas y hay pantalla de relevo.
- **Pantalla encendida** solo durante la partida.
- **Sin repetición** de frases hasta agotar el banco.
- **Favoritas y reportadas.** Las favoritas salen más; las reportadas se excluyen.
- **Alternativa sin alcohol.** «Bebe» se sustituye por «bebe agua» o «cumple un reto» en toda la app.
- **Sin contar tragos.** El resumen mide momentos, no consumo.

---

## 8. Tecnología

### 8.1 Elegir tecnología

| Opción | Ventajas | Inconvenientes | Cuándo elegirla |
|---|---|---|---|
| **Web + Capacitor** | Reutilizas el prototipo HTML. Un solo código para iOS y Android. | Rendimiento algo menor; animaciones limitadas. | Si quieres sacar la v1 rápido. |
| **React Native (Expo)** | Sensación nativa, gran comunidad y buen soporte de compras y anuncios. | Curva de aprendizaje si no sabes React. | Recomendada si vas a crecer y añadir compras. |
| **Flutter** | Muy buen rendimiento y diseño uniforme. | Aprender Dart. | Si prefieres un framework de UI propio. |
| **Nativo (Swift y Kotlin)** | Máxima calidad. | Doble trabajo y doble coste. | No recomendado para empezar. |

**Recomendación:** empieza con Capacitor si quieres aprovechar el prototipo HTML. Migra a Expo (React Native) si el proyecto crece y necesitas más fluidez.

### 8.2 Estructura de la app (modo local)

- **Capa de datos:** archivos JSON de contenido cargados al abrir. Almacenamiento local para jugadores, ajustes y premium.
- **Capa de lógica:** una función por juego que recibe el estado y devuelve el siguiente. Esto facilita probar y reutilizar entre juegos.
- **Capa de pantalla:** componentes que solo dibujan el estado.
- **Contenido incluido:** todo el contenido va dentro de la app, así que no hace falta servidor ni internet. Las frases nuevas llegan con cada actualización de la app.

### 8.3 Guardado local

Todo se guarda en el móvil: jugadores, grupos, frases propias, favoritas, reportadas, frases ya usadas, ajustes y la partida en curso.

- **Dónde:** para pocos datos basta el almacenamiento de preferencias de Capacitor. Si las frases propias crecen mucho, usa una base de datos local (SQLite).
- **Sin internet:** ninguna pantalla depende de la red.
- **Pantalla encendida y vibración:** plugins de Capacitor (Keep Awake y Haptics). Comprueba su estado y compatibilidad antes de elegirlos.
- **Copia de seguridad:** un archivo JSON exportable con el menú de compartir del sistema, que se puede importar en otro móvil.

### 8.4 Modelo de datos orientativo (local)

```text
settings: { lang, theme, sound, haptics, textSize, ageConfirmed, drinkMode }
groups: [ { id, name, players: [name, ...] } ]
players (partida): [ { name, active } ]
customItems: [ { id, game, level, text } ]
favorites: [ itemId ]
reported: [ itemId ]
seen: { "game:level": [ itemId ] }
session: { game, level, round, turnOrder, state }   // para pausar y retomar
```

### 8.5 Otros componentes

- **Sin analítica ni rastreadores en la v1:** simplifica la privacidad. Las descargas, la retención y los fallos los dan las consolas de Apple y Google.
- **Compras:** solo si más adelante activas un premium. Usa las compras nativas o un servicio como RevenueCat.
- **Idiomas:** prepara todos los textos con un sistema de traducción desde el principio (español, inglés y portugués como primeros objetivos).
- **Sonidos:** archivos de audio ligeros incluidos en la app.
- **Pruebas automáticas de la lógica de cada juego:** turnos justos, frases sin repetir y votos anónimos.

---

## 9. Plan de trabajo en una sola versión

Todo se construye y se lanza en una sola versión. Los tiempos son orientativos para una persona trabajando a tiempo parcial. El orden de la construcción es el que menos retrabajo genera: primero la base común, luego los juegos.

### Preparación (1 semana)

- Confirmar nombre y comprobar disponibilidad.
- Crear cuentas de desarrollador (Apple y Google).
- Definir identidad visual básica.
- Escribir el contenido inicial (100 por juego).

### Construcción (10 a 14 semanas)

- **Base común (semanas 1 a 3):** aviso +18, jugadores con alta rápida hasta 30, activar o desactivar, grupos guardados, orden de turnos justo, ajustes, pausa y retomar, pantalla encendida, ocultado automático, tema, sonido, vibración, cambio de «bebe» por «reto» o «agua» y sistema de textos para idiomas.
- **Juegos de votación y palabra (semanas 4 a 7):** Impostor, Yo nunca, ¿Quién es más probable?, Preferirías, Confesionario y Mentiroso.
- **Juegos de reto y de turnos (semanas 8 a 11):** Verdad o reto, Ruleta de jugadores, Ruleta del trago, Patata caliente, Rey de copas (reglas editables), Tabú, Categorías o Pensar rápido y Dados y cartas de reto.
- **Contenido y personalización (semanas 10 a 12):** frases sin repetición, pasar frase, frases propias, favoritas y reportadas, resumen de la noche y copia de seguridad.
- **Contenido escrito y revisado en paralelo** a todo lo anterior, según las metas de la sección 4.
- **Traducción al inglés** cuando el contenido en español esté cerrado.

### Pulido y pruebas (3 a 4 semanas)

- Pruebas con grupos reales de 4, 10 y de 15 a 30 personas.
- Ajuste del contenido según lo que digan los grupos de prueba.
- Tamaño de letra ajustable y revisión de accesibilidad.
- Optimización de rendimiento y batería.
- Textos, estados vacíos y mensajes de error revisados.
- Revisión de privacidad y de los requisitos de las tiendas.

### Publicación (1 a 2 semanas)

- Política de privacidad, términos y cuestionarios de las tiendas.
- Capturas, vídeo, título y descripción.
- Prueba cerrada corta antes de enviar.
- Envío a Google Play y a App Store con la misma versión.

### Después del lanzamiento

- Contenido nuevo con cada actualización de la app.
- Packs temáticos (cumpleaños, parejas, universidad, Navidad).
- Más idiomas.
- Decidir más adelante si se añade un premium de pago único, sin anuncios.

---

## 10. Modelo de negocio

### 10.1 Opciones

| Modelo | Cómo funciona | Pros | Contras |
|---|---|---|---|
| **Gratis, sin anuncios** | Todo desbloqueado. | Mejor boca a boca y más reseñas. | Sin ingresos directos. |
| **Gratis + premium único** | Base gratis y pago único por packs y nivel extremo. | Ingreso simple que no rompe el ritmo del juego. | Hay que decidir qué es de pago sin frustrar al grupo. |
| **Pago único por la app** | Se paga al descargar. | Sin dudas sobre el precio. | Menos descargas frente a apps gratuitas. |
| **Packs temáticos** | Compra por pack (cumpleaños, parejas, universidad). | Ingresos graduales. | Hay que producir contenido nuevo siempre. |
| **Anuncios** | Descartados por ahora. | Ninguno por ahora. | Rompen el ritmo y complican la privacidad. |

### 10.2 Decisión (diciembre de 2026)

3 juegos gratis (Impostor, Yo nunca y Rey de la barra) y 11 extra. Los extra se abren con un pago único (todos, para siempre) o viendo 2 anuncios (un juego, 2 horas). Nunca hay anuncios en mitad de una partida. Sustituye a la recomendación original, que se conserva debajo.

### 10.3 Recomendación original

- La versión 1 es totalmente gratuita y sin anuncios, para ganar usuarios y reseñas.
- Más adelante, si decides monetizar, un premium de pago único que desbloquee packs extra y el nivel extremo.
- Packs temáticos de pago único (cumpleaños, parejas, universidad, Navidad).
- Sin suscripciones y sin anuncios mientras no cambies de decisión.
- Decide los precios mirando apps similares en tu país en el momento del lanzamiento, ya que varían mucho.

---

## 11. Requisitos de las tiendas y legales

Esta es la parte que más proyectos pasan por alto. Comprueba siempre las políticas vigentes antes de enviar la app, porque cambian.

### 11.1 Apple App Store

- Cuenta de desarrollador de pago anual.
- Las normas de revisión restringen apps que fomenten un consumo excesivo de alcohol. Plantea la app como juego social y no como incentivo a beber sin límite. Añade el aviso de consumo responsable y la alternativa sin alcohol.
- Clasificación de edad alta (normalmente 17+ o 18+ según tu región).
- Política de privacidad pública y formulario de privacidad de la App Store completo.
- Una cuenta de prueba o instrucciones si hay funciones que el revisor no puede ver.

### 11.2 Google Play

- Cuenta de desarrollador con pago único.
- Cuestionario de clasificación de contenido (declara el alcohol).
- Formulario de seguridad de datos.
- Política de privacidad enlazada.
- Revisa la política de contenido sobre alcohol y sobre apps para adultos.
- Las cuentas nuevas personales pueden tener requisitos de pruebas cerradas antes de publicar: infórmate de los vigentes.

### 11.3 Legal general

- **Edad mínima:** aviso y confirmación de mayoría de edad. No dirijas la app ni su marketing a menores.
- **Protección de datos (RGPD si hay usuarios en la Unión Europea):** política de privacidad, base legal y derecho de borrado. Los nombres de los jugadores y las frases propias se guardan solo en el móvil y no se envían a ningún servidor; dilo claramente en la política de privacidad.
- **Anuncios:** los juegos extra usan anuncios de AdMob, así que hay que pedir consentimiento en la Unión Europea (la app ya lo solicita; falta crear el mensaje en AdMob).
- **Marcas y propiedad intelectual:** no uses nombres, imágenes ni reglas con marca registrada de otros juegos. «Impostor» y «Yo nunca» son nombres genéricos, pero evita copiar arte o mecánicas con derechos de otros títulos.
- **Responsabilidad:** términos de uso que aclaren que la app es entretenimiento y que cada persona decide cuánto bebe.
- Consulta a un abogado antes del lanzamiento si planeas monetizar fuerte o vender en varios países.

---

## 12. Lanzamiento y marketing

### 12.1 Antes de publicar

- Lista de espera sencilla en una página web.
- Prueba cerrada con 20 a 50 personas del público objetivo.
- Vídeos cortos del juego en acción para redes.

### 12.2 Presencia en tiendas (ASO)

- Título claro con la palabra clave principal (por ejemplo, «Brindis: juegos para beber»).
- Capturas con frases reales del juego y subtítulos grandes.
- Vídeo de vista previa de 15 a 30 segundos.
- Descripción que explique cada juego en una línea.
- Palabras clave: juegos para beber, yo nunca, impostor, previas, fiesta.

### 12.3 Canales de difusión

- TikTok e Instagram Reels: vídeos de grupos jugando, reacciones y «la pregunta de hoy».
- Creadores de contenido del nicho de fiesta y humor con un código o enlace propio.
- Universidades y grupos de amigos: el boca a boca es el canal más fuerte en este tipo de apps.
- Comunidad propia: un canal donde el público proponga frases y vote las mejores.

### 12.4 Cuidado con la publicidad

Las plataformas de anuncios tienen reglas estrictas con el alcohol. Planifica el crecimiento orgánico y el contenido propio antes que anuncios de pago.

---

## 13. Costes estimados

Las cifras son orientativas y dependen de tu país y de lo que hagas tú mismo.

- Cuenta de Apple Developer: pago anual (en torno a 99 USD).
- Cuenta de Google Play: pago único (en torno a 25 USD).
- Servidor: ninguno, porque todo es local.
- Página de la política de privacidad: gratis en un hosting sencillo, o unos pocos euros al año con dominio propio.
- Diseño del icono y capturas: gratis si lo haces tú, o un pago único a un diseñador.
- Revisión legal (opcional pero recomendable): consulta puntual con abogado.

---

## 14. Métricas de éxito

Sin analítica dentro de la app, las descargas, la retención, los fallos y las valoraciones salen de las consolas de las tiendas. El juego más usado y las frases más saltadas solo los sabrás preguntando a tus grupos de prueba. Mide desde el primer día:

- Descargas semanales.
- Retención: porcentaje que vuelve al día 1, 7 y 30. Este tipo de app suele tener uso concentrado en fines de semana.
- Sesiones por semana y duración media de cada partida.
- Juego más usado y frases más saltadas (para mejorar el contenido).
- Conversión a premium.
- Valoración en tiendas (mantenla por encima de 4,3).
- Frases reportadas.

---

## 15. Riesgos y cómo reducirlos

| Riesgo | Qué hacer |
|---|---|
| Rechazo de la tienda por alcohol | Aviso +18, consumo responsable, alternativa sin alcohol, descripción prudente. |
| Contenido ofensivo | Reglas de redacción, revisión manual, botón de reportar. |
| Contenido repetitivo | Mucho volumen y no repetir frases hasta agotar el banco. |
| Competencia | Diferénciate con votación anónima real, hasta 30 jugadores y buen diseño. |
| Proyecto que nunca se termina | Construir por bloques con revisión semanal, cerrar la base común antes de los juegos y recortar los juegos más costosos si el tiempo se alarga. |
| Problemas de privacidad | Todo local, sin cuentas ni rastreadores, política clara. |
| Partidas lentas con muchos jugadores | Modo rápido de votación, turnos cortos y botón de pasar. |
| Espiar la pantalla al pasar el móvil | Ocultado automático y pantalla de relevo. |
| Perder datos al cambiar de móvil | Copia de seguridad con exportar e importar. |

---

## 16. Lista de tareas (checklist maestro)

### 16.1 Preparación

- [ ] Confirmar nombre y disponibilidad (tiendas, dominio, redes).
- [ ] Crear cuentas de Apple Developer y Google Play.
- [ ] Elegir tecnología (Capacitor o Expo).
- [ ] Preparar repositorio y entorno de desarrollo.
- [ ] Definir paleta, tipografía e icono.
- [ ] Redactar las primeras 100 frases por juego.

### 16.2 Base común

- [ ] Pantalla de aviso +18 con confirmación.
- [ ] Jugadores: alta rápida hasta 30, activar o desactivar y grupos guardados.
- [ ] Orden de turnos justo y aleatorio.
- [ ] Ajustes: sonido, vibración, tema, idioma y tamaño de letra.
- [ ] Cambio de «bebe» por «reto» o «agua».
- [ ] Pausa y retomar, confirmación al salir y pantalla siempre encendida.
- [ ] Ocultado automático de contenido secreto y pantalla de relevo.
- [ ] Sistema de textos preparado para idiomas.

### 16.3 Juegos de votación y palabra

- [ ] Impostor (1 o 2 impostores, ocultado automático).
- [ ] Yo nunca con 3 niveles.
- [ ] ¿Quién es más probable? con votación anónima y modo rápido para grupos grandes.
- [ ] Preferirías.
- [ ] Confesionario.
- [ ] Mentiroso.

### 16.4 Juegos de reto y de turnos

- [ ] Verdad o reto.
- [ ] Ruleta de jugadores.
- [ ] Ruleta del trago.
- [ ] Patata caliente.
- [ ] Rey de copas editable.
- [ ] Tabú.
- [ ] Categorías o Pensar rápido.
- [ ] Dados y cartas de reto.

### 16.5 Contenido y personalización

- [ ] Frases sin repetición y botón de pasar frase.
- [ ] Frases propias, favoritas y reportadas.
- [ ] Resumen de la noche.
- [ ] Copia de seguridad (exportar e importar).
- [ ] Contenido cargado y revisado según las metas.

### 16.6 Pulido y pruebas

- [ ] Traducción al inglés.
- [ ] Pruebas con grupos reales (incluido uno de 15 a 30 personas) y corrección de errores.
- [ ] Revisión de accesibilidad y tamaño de letra.
- [ ] Optimización de rendimiento y batería.
- [ ] Textos, estados vacíos y mensajes de error revisados.

### 16.7 Publicación

- [ ] Política de privacidad y términos de uso publicados.
- [ ] Cuestionarios de clasificación y privacidad en ambas tiendas.
- [ ] Capturas, vídeo, título y descripción.
- [ ] Prueba cerrada y corrección.
- [ ] Envío a revisión y lanzamiento.

### 16.8 Después del lanzamiento

- [ ] Contenido nuevo con cada actualización.
- [ ] Packs temáticos.
- [ ] Más idiomas.
- [ ] Decidir si se añade un premium de pago único (sin anuncios).

---

## 17. Cómo seguir desde aquí

1. **Preparación:** nombre, cuentas y las primeras 100 frases por juego.
2. **Base común:** usa el prototipo HTML como referencia de pantallas y reglas.
3. **Tecnología:** elige con la tabla de la sección 8 y arranca la construcción.
4. **Contenido y pruebas:** cierra el contenido, prueba con grupos reales y publica.

Cuando algo se atasque (compras, publicación, guardado local), vuelve a preguntar y se resuelve paso a paso.

---

## 18. Estado de la implementación

La base jugable ya existe en este repositorio:

- 14 juegos completos con un solo móvil, hasta 30 jugadores, turnos justos, pausa, ocultado automático y modo agua/reto.
- Contenido en JSON por juego (`content/es/`), compilado a la app sin conexión.
- Proyecto Capacitor listo y APK de depuración compilado para Android.
- Navegador y `file://` soportados; sin cuentas, sin red obligatoria y sin analítica.

Pendiente antes de publicar en tiendas:

- Ampliar el contenido hasta las metas de la sección 4 (ahora hay 746 ítems frente a la meta de 3273).
- Pruebas con grupos reales y ajuste de frases.
- Firma y compilación de la versión release de Android; iOS requiere macOS y Xcode.
- Política de privacidad, términos y cuestionarios de las tiendas.

> **Matiz sobre pausa y retomar:** se conservan juego, nivel, jugadores y configuración, pero la ronda en curso empieza de nuevo al retomar. Está documentado así en el README y en la app.

---

## Anexo: correcciones aplicadas al PDF original

1. **Sección 8.1:** la tabla de tecnologías estaba partida y la fila «Nativo (Swift y Kotlin)» aparecía sola en la página 10, después de la sección 8.3. Se ha reunificado la tabla con sus cuatro opciones.
2. **Sección 10.1:** la tabla de modelos de negocio aparecía después del apartado 10.2 por el orden de maquetación. Se ha movido a su lugar.
3. **Sección 15 y 16:** la tabla de riesgos estaba insertada dentro de la checklist maestra y la checklist aparecía desordenada, con tareas repartidas entre páginas. Se ha separado la tabla de riesgos (sección 15) y se ha reconstruido la checklist por fases (sección 16).
4. **Sección 17:** la lista de pasos estaba mezclada con tareas sueltas de otras secciones. Se ha reducido a los cuatro pasos reales y se ha enlazado con la checklist.
5. **Coherencia de nombres:** se usa «Confesionario» en lugar de «Confesionario anónimo» para la versión implementada, y se documenta la diferencia con la idea original.
6. **Alternativa sin alcohol:** se explicita en el flujo y en las reglas transversales, no solo en los requisitos legales.
7. **Límite de caracteres:** se unifica en 140 caracteres máximo, con recomendación de 90.
8. **Resume:** se aclara que al retomar una partida se reinicia la ronda en curso, no el estado exacto de cada turno.
