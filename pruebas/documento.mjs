// node pruebas/documento.mjs <archivo.md> : casos de uso con lo que contesta de verdad el asistente.
import fs from 'node:fs'; import { CASOS } from './casos.mjs'; import { charla, fallosDe } from './asistente.mjs'; import { lineasTicket, textoTotal } from '../js/motor.js';
const bien = CASOS.filter((c) => !fallosDe(c).f.length).length;
let m = `# Casos de uso del asistente · Jean Barbershop

Escrito por \`pruebas/documento.mjs\` el 28/12/2026 a partir de las pruebas: las respuestas son las del asistente, no ejemplos redactados. **${bien} de ${CASOS.length} casos en verde.** Reloj de las pruebas: lunes 28/12/2026, 12:00.

Salen de la plantilla de peluquería (\`BOT_peluqueria-bot\`) y de la memoria general de los bots (\`sectores/Peluquería.md\`, «Citas (base común)» y \`REGLAS.md\`). La columna Memoria dice de qué principio (P) o fallo real (C) viene cada uno.

## Qué hace hoy y qué haría el bot de WhatsApp

| Función | Asistente de esta web | Bot de WhatsApp de la plantilla |
|---|---|---|
| Precios, duración, horario, dirección, equipo | Sí | Sí |
| Preparar la cita (servicio, barbero, día, hora, para quién) | Sí, y se termina en la pantalla Cita. Es una demostración: la reserva se queda en el navegador | La crea en su propia agenda |
| Saber si una hora está libre | No: solo si está abierto, si da tiempo y si no choca con otra tuya | Sí, con su agenda |
| Cambiar o anular una cita | Lleva a la pantalla Cita, donde están los botones de cambiar y anular | Sí, por el número de quien escribe |
| Recordatorios y panel del negocio | No | Sí |
| Pasar a una persona | Da el teléfono | Avisa en el panel |

Si siguen con Booksy, un bot con agenda propia duplicaría las citas. Hay que decidir con ellos cuál manda antes de montar el de WhatsApp.

## Lo que hay que preguntar a la barbería

El asistente contesta «no lo tengo confirmado» a todo esto; con la respuesta pasa a ser un caso más:

1. Si aceptan efectivo. Tarjeta, Bizum, Apple Pay y Google Pay sí: están en los adhesivos del mostrador.
2. Si atienden sin cita y cuánto esperan a quien llega tarde.
3. Precio y edad del corte infantil, y si cortan a mujeres.
4. Qué diferencia hay entre «corte jubilado» y «corte jubilado con pelo».
5. Qué horario manda: el escaparate pone 9:30 a 21:00 (sábados hasta las 18:00) y Booksy, uno partido. Y qué hacen en festivos, Nochebuena y Nochevieja.
6. Aparcamiento, acceso sin escalones, tarjetas regalo, venta de productos.
7. Si el 642 403 548 tiene WhatsApp, y sus redes sociales.
8. Qué servicios hace cada barbero y qué días está.
9. Prueba de alergia antes de tinte: si la hacen y con cuánta antelación.

`;
let g = '';
for (const c of CASOS) {
  if (c.grupo !== g) { g = c.grupo; m += `## ${g}\n\n`; }
  const { t } = charla(c.dialogo);
  m += `### ${c.id} · ${c.titulo}\n\nMemoria: ${c.memoria}${fallosDe(c).f.length ? ' · **FALLA**' : ''}\n\n`;
  for (const [yo, r] of t) { m += `> **Cliente:** ${yo}\n>\n> **Asistente:** ${r.textos.join(' ').replace(/\n/g, ' · ')}${r.acciones.includes('ticket') ? ` _[Resumen: ${lineasTicket(r.estado.cita).map((x) => x.join(': ')).join(' · ')} · Total ${textoTotal(r.estado.cita.servicios)}]_` : ''}\n>\n`; }
  m = m.replace(/>\n$/, '') + '\n';
}
fs.writeFileSync(process.argv[2], m); console.log(`${bien}/${CASOS.length}`);
