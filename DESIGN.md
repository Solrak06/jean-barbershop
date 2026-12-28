# Jean Barbershop · diseño «Última hora»

Dirección B, elegida el 28/12/2026 entre tres propuestas. Sustituye a la versión con dibujos, que se veía infantil.

**Encargo.** Web de una barbería de barrio de Guadalajara. La visita quiere saber el precio, si está abierta y pedir hora. Acción única: pedir cita.

**Idea.** El local a última hora: ya es de noche, el poste sigue encendido y todavía da tiempo. La luz la ponen las fotos; la web se queda a oscuras alrededor.

**Referencias de la galería.** `equinox` (el lugar real, de noche, como protagonista) y `rapha` (titular condensado enorme sobre la foto). El oscuro no es una moda aquí: sale de la hora y del poste.

| Color | Valor | Papel |
|---|---|---|
| Negro de madera quemada | `#110f0d` | fondo |
| Panel | `#1d1916` (`#332c26` al pasar) | fichas, diálogos |
| Crema | `#f3ecdf` | texto, lo elegido, botones que no reservan, foco |
| Gris cálido | `#b8ad9e` | texto secundario |
| Rojo | `#c8202c` | **solo** reservar (`#ff7a80` en avisos sobre negro) |
| Luz de bombilla | `#f2b35e` | **solo** la palabra de cada título que va a pincel |

**Letras: tres voces** (petición del equipo, 28/12/2026: «el formato de los textos es básico, con más personalidad»). Todas en local, licencia OFL.
- **Rótulo**, Sofia Sans Extra Condensed 600–800 en mayúsculas: todo lo que se toca o se lee de un vistazo (títulos, menú, botones, precios, horas, opciones, resguardo). El texto se escribe normal y las mayúsculas las pone el CSS.
- **Pincel**, Norican, color de bombilla, torcida 5° y cruzada sobre el bloque: **una sola palabra o grupo por título**, como el «Shop» del logo. En la confirmación es el nombre del cliente. Se escribe con `pincel('…')` en `construir.mjs`; con `'sobre'` si la palabra va delante. Nunca en botones, precios ni frases.
- **Texto**, Hanken Grotesk: solo frases.
- Los precios son de pizarra: el € pequeño y en alto (`pizarra()`), y se siguen leyendo «14 €». Los tamaños van en `rem`.

**Voz.** De barrio y corta: «Sales de trabajar y todavía llegas», «Mejor una llamada que un paseo en balde». Nada que no se sepa del local.

**Firma.** El titular que repite el logo (bloque, pincel, bloque) y el poste que gira de verdad en la portada. El **peine**: una púa por cada media hora abierta, y las que ya han pasado, apagadas; en pequeño dice por qué corte vas y qué le falta a la cita. Y el **muestrario**: aquí se elige mirando materia de verdad, no iconos. Seis caras, cinco trozos de pelo según el número de la máquina, cuatro barbas, un útil fotografiado por servicio y ocho objetos (sillón, calendario, reloj, libreta, datáfono, campanilla, cronómetro y teléfono) que marcan los pasos de la cita y las dudas.

**Fotos.** Las del local salen de las suyas, retocadas con ChatGPT con luz de noche. Las de personas son de IA y se dice en la pantalla. Reglas para las personas, que salen de lo que pidió el equipo el 28/12/2026 («que no salgan las caras tan censuradas»): **la cara se ve entera y nítida**, piel con poros y marcas, gente corriente de varias edades, un hombre distinto por corte, misma luz y mismo encuadre (tres cuartos), y la misma persona por detrás. Nunca caras borrosas, cortadas ni piel de cera. Los útiles van recortados, sin caja, sobre el negro. Los encargos están en `Imágenes/gpt/` y el recorte en `Imágenes/preparar.py`.

**Vídeo.** De Dreamina; `Vídeos/montaje/bucle-capas.py` lo hace repetirse sin salto (la escena se funde y el poste da una vuelta exacta).

**Forma.** Sin radios, sin sombras de adorno, líneas finas. Espacios en múltiplos de 4.

**Movimiento.** Una entrada por sección, la suya, y una sola vez (`data-entra` en la plantilla, `js/escena.js` avisa, el gesto está al final de `css/sitio.css`). Cada gesto sale del oficio: la portada se enciende; el pincel se pinta de izquierda a derecha; las fotos se descubren en diagonal, como si pasara la máquina; los cortes se abren como una persiana; los útiles se posan; las púas del peine crecen; los días caen como hojas de calendario; el plano se dibuja y cae el alfiler; al reservar suena la campanilla y sale el recibo. El poste de la barbería avanza por el borde de la barra de abajo según se baja.
- Solo `transform`, `opacity` y `clip-path`; una curva (`--curva`) y tres duraciones (0,16 s responde, 0,4 s cambia, 0,8 s entra).
- Con «reducir movimiento», sin JavaScript o al imprimir, todo está a la vista. Si `escena.js` no carga, a los 3 s se enseña todo. Lo comprueba `pruebas/web.mjs`.

**Cabecera.** Transparente sobre las fotos y maciza al bajar; en el móvil se aparta al bajar y vuelve al subir. «Pedir cita» en rojo, salvo en la portada, donde manda el botón grande.

**Barra de abajo.** WhatsApp, Cómo llegar, Reseñar y Asistente, pegada al borde. Los tres primeros enseñan antes una vista previa; sin JavaScript son enlaces normales.

**Caras.** En ninguna pantalla se corta una cara ni se le pone nada encima: la cara ocupa del 10 al 76 % del alto y del 15 al 84 % del ancho de cada retrato, y los nombres, títulos y botones van fuera de esa zona. `pruebas/web.mjs` lo mide en 14 tamaños; si se cambia una foto o un encuadre, tiene que seguir en verde.

**Reservas.** Se guardan en el navegador de quien reserva (`jean-reservas`) y la web relee lo escrito antes de decir que está guardada; si el navegador no deja, lo avisa. La próxima sale en la portada, las pestañas abiertas se ponen al día solas y una hora ya cogida no se puede repetir. No llegan a la barbería: es una demostración.

**Móvil.** La barra de abajo respeta la raya de inicio del iPhone y la muesca al tumbarlo. La foto de «Tu corte» se cambia con el dedo. El botón fijo de la cita dice qué falta. En Servicios, los cuatro grupos se quedan arriba y marcan dónde estás. Los cortes se arrastran con el pulgar; en «Tu corte» la foto y las seis miniaturas caben en la primera pantalla. El botón de reservar, con su precio, se queda a mano salvo en pantallas bajas (menos de 740 px), donde va al final para no tapar los cortes.

**No se hace.** Dibujos de objetos, caras tapadas o difuminadas, tarjetas con icono, antetítulos, rojo en algo que no reserve, más de una palabra a pincel por título, fotos de personas sin avisar de que son de ejemplo.
