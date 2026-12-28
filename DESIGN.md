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

**Letras.** Sofia Sans Extra Condensed 700–800 en mayúsculas (títulos, precios, horas, cortes) y Hanken Grotesk (texto). En local, licencia OFL.

**Firma.** El poste que gira de verdad en la portada y las palabras enormes. Y el **muestrario**: aquí se elige mirando materia de verdad, no iconos. Seis caras, cinco trozos de pelo según el número de la máquina, cuatro barbas y un útil fotografiado por servicio.

**Fotos.** Las del local salen de las suyas, retocadas con ChatGPT con luz de noche. Las de personas son de IA y se dice en la pantalla. Reglas para las personas, que salen de lo que pidió el equipo el 28/12/2026 («que no salgan las caras tan censuradas»): **la cara se ve entera y nítida**, piel con poros y marcas, gente corriente de varias edades, un hombre distinto por corte, misma luz y mismo encuadre (tres cuartos), y la misma persona por detrás. Nunca caras borrosas, cortadas ni piel de cera. Los útiles van recortados, sin caja, sobre el negro. Los encargos están en `Imágenes/gpt/` y el recorte en `Imágenes/preparar.py`.

**Vídeo.** De Dreamina; `Vídeos/montaje/bucle-capas.py` lo hace repetirse sin salto (la escena se funde y el poste da una vuelta exacta).

**Forma.** Sin radios, sin sombras de adorno, líneas finas. Espacios en múltiplos de 4.

**Movimiento.** El vídeo, con su botón para pararlo, la tira de cortes, que se abre al pasar por encima mientras las demás se apagan, y el sillón de la portada, que se asienta al pasar por la pantalla (solo CSS). Los útiles se ladean un poco al señalar su servicio. Nada aparece al bajar. Todo se apaga con «reducir movimiento».

**Cabecera.** Transparente sobre las fotos y maciza al bajar; en el móvil se aparta al bajar y vuelve al subir. «Pedir cita» en rojo, salvo en la portada, donde manda el botón grande.

**Barra de abajo.** WhatsApp, Cómo llegar, Reseñar y Asistente, pegada al borde. Los tres primeros enseñan antes una vista previa; sin JavaScript son enlaces normales.

**Caras.** En ninguna pantalla se corta una cara ni se le pone nada encima: la cara ocupa del 10 al 76 % del alto y del 15 al 84 % del ancho de cada retrato, y los nombres, títulos y botones van fuera de esa zona. `pruebas/web.mjs` lo mide en 14 tamaños; si se cambia una foto o un encuadre, tiene que seguir en verde.

**Móvil.** Los cortes se arrastran con el pulgar; en «Tu corte» la foto y las seis miniaturas caben en la primera pantalla. El botón de reservar, con su precio, se queda a mano salvo en pantallas bajas (menos de 740 px), donde va al final para no tapar los cortes.

**No se hace.** Dibujos de objetos, caras tapadas o difuminadas, tarjetas con icono, antetítulos, rojo en algo que no reserve, fotos de personas sin avisar de que son de ejemplo.
