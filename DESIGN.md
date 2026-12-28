# Jean Barbershop · diseño

**Encargo.** Web de una barbería de barrio de Guadalajara. La visita quiere saber el precio, si está abierta y pedir hora. Acción única: pedir cita. Material real: su rótulo, sus precios y su horario. Sin fotos por ahora.

**Mundo.** El local, según sus fotos del 28/12/2026: pared crema, listones de roble y negro, poste cromado, vinilo azul y rojo con «JEAN» universitario, «Shop» manuscrito y tijeras, y la cinta de franjas del escaparate.

**Idea.** Entrar en la web es entrar en el local. La portada es la esquina del poste; cada pantalla cuelga su rótulo en la pared de listones (`fuente/rotulos.py` deforma la palabra para seguir el arco).

**Referencias.** De Attrezzo'S: abierto o cerrado siempre a la vista, probador, plano propio, equipo y contacto fijo en el móvil. De la galería: `raycast` (una forma con color manda), `pitch` (una cosa y grande), `fontshare` (listas con línea, sin tarjetas).

| Color | Valor | Papel |
|---|---|---|
| Azul vinilo | `#1d5fae` | rótulos, enlaces, lo elegido, horario |
| Rojo vinilo | `#c4202b` | reservar, «Jean», foco, avisos |
| Pared | `#efe4d0` | fondo |
| Blanco | `#ffffff` | letra del rótulo, fichas, resumen |
| Negro listón | `#1b1a1c` | texto, marcos, pie |
| Marrón | `#554d42` | texto secundario |

**Letras.** Big Shoulders 800 (títulos, precios, horas) y Overpass 400–700 (texto), en local.

**Firma.** La cinta del escaparate: cierra la portada, abre el pie y, en pequeño, marca la pantalla en la que estás.

**Dibujos.** Rótulo, poste, cabeza y plano son SVG en `fuente/dibujos.mjs`. El degradado del probador mueve las paradas de un degradado (`js/corte.js`). El plano sale de OpenStreetMap con `fuente/plano.py`.

**Forma.** Sin radios. Botones y fichas con la esquina derecha cortada, como la chapa. Marcos negros gruesos, como el espejo. Espacios en múltiplos de 4.

**Movimiento.** El poste da dos vueltas al entrar y se para. Con «reducir movimiento», quieto.

**No se hace.** Tarjetas con icono, antetítulos en mayúsculas, sombras de adorno, fotos de banco, botones flotantes que tapen precios. Los listones, solo en la portada, la cabecera y el espejo.
