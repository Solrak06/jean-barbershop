# Jean Barbershop · propuesta de web

Demostración de ImpactWere. No es la web oficial de la barbería. Estática, sin dependencias, sin cookies y sin nada de terceros al cargar.

- **Pantallas:** Inicio, Servicios, El local y Cita, más privacidad y 404.
- **Cita:** se elige servicio, barbero, día y hora, y se confirma en Booksy, que es donde están las horas libres. La web no crea citas.
- **Asistente:** reglas fijas en el navegador, sin IA. Prepara la cita y la pasa a la pantalla Cita.

## Cambiar algo

Precios, horario, teléfono y equipo: `js/datos.js`, y después `node construir.mjs`. Las `.html` no se editan a mano.

    npm run construir
    npm test                                   # casos del asistente y recorridos en Chrome
    node pruebas/documento.mjs casos.md        # casos de uso con sus respuestas

Los recorridos usan el navegador de la carpeta de ImpactWere (`context/04_Pruebas_y_simulaciones/navegador.mjs`); en otro sitio, variable `NAVEGADOR`.
La 404 lleva `<base href="/jean-barbershop/">`: si cambia el nombre del repositorio, se cambia `CARPETA` en `construir.mjs`.

## Por confirmar con la barbería

Precios, horario, equipo y teléfono salen de sus fichas públicas (Booksy y Fresha, 28/12/2026). Fresha da otro horario (sin cierre a mediodía y sábados desde las 9:00): se usa el de Booksy, que es donde reservan.
Para que sea oficial faltan los datos del titular (nombre o razón social, NIF, correo), permiso para usar su nombre y su logo original, fotos propias y quitar `noindex` y el aviso de propuesta.
