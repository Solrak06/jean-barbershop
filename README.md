# Jean Barbershop · propuesta de web

Demostración de ImpactWere. No es la web oficial de la barbería. Estática, sin dependencias, sin cookies y sin nada de terceros al cargar.

- **Pantallas:** Inicio, Servicios, Tu corte, El local y Cita, más privacidad y 404.
- **Cita:** servicio, barbero, día, hora y nombre; se reserva, se cambia, se anula y se añade al calendario. **Es una demostración:** la reserva se guarda en el navegador y no llega a la barbería. Para que sea real hace falta un servidor con su agenda, o seguir con Booksy.
- **Tu corte:** seis cortes en foto, de frente y por detrás (de ejemplo, hechas con IA), número de la máquina y barba con muestras de pelo. Lo elegido viaja a la cita con su foto. `corte.html#estilo=alto` abre un corte concreto.
- **¿Qué día te viene bien?:** los cinco próximos días abiertos; cada uno abre la cita con el día puesto (`cita.html#dia=AAAA-MM-DD`). Es horario de apertura, no huecos reales.
- **Barra de abajo:** WhatsApp, Cómo llegar y Reseñar enseñan una vista previa y desde ahí se sale; Asistente abre el chat.
- **Portada en vídeo:** se para con su botón y no se descarga con «reducir movimiento» ni con ahorro de datos.
- **Asistente:** reglas fijas en el navegador, sin IA. Prepara la cita y la pasa a la pantalla Cita.

## Cambiar algo

Imágenes: los PNG de GPT están en `../Imágenes/gpt/` y `python ../Imágenes/preparar.py` los recorta y los deja en `img/`.

Precios, horario, teléfono y equipo: `js/datos.js`, y después `node construir.mjs`. Las `.html` no se editan a mano.

    npm run construir
    npm test                                   # casos del asistente y recorridos en Chrome
    node pruebas/web.mjs --parte 1/3           # los recorridos por partes: 1/3, 2/3 y 3/3 a la vez tardan unos 40 s
    node pruebas/documento.mjs casos.md        # casos de uso con sus respuestas

Los recorridos usan el navegador de la carpeta de ImpactWere (`context/04_Pruebas_y_simulaciones/navegador.mjs`); en otro sitio, variable `NAVEGADOR`.
La 404 lleva `<base href="/jean-barbershop/">`: si cambia el nombre del repositorio, se cambia `CARPETA` en `construir.mjs`.

## Por confirmar con la barbería

Precios y equipo salen de su ficha de Booksy; el teléfono, de Fresha; el horario y los pagos, de las fotos del local (28/12/2026). Booksy publica un horario partido y el escaparate uno seguido: se usa el del escaparate.
Para que sea oficial faltan los datos del titular (nombre o razón social, NIF, correo), permiso por escrito para usar su nombre, su logo y las fotos del local, el logo original y quitar `noindex` y el aviso de propuesta.
