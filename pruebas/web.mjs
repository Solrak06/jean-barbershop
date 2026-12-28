// node pruebas/web.mjs [--parte 1/3] [--capturas carpeta] : recorridos de personas en un Chrome real, sin salir a internet.
// Con --parte se reparten los recorridos: las tres partes a la vez hacen lo mismo que una sola pasada y acaban antes.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL, fileURLToPath } from 'node:url';
const DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { navegador } = await import(pathToFileURL(process.env.NAVEGADOR || path.join(DIR, '../../../context/04_Pruebas_y_simulaciones/navegador.mjs')));
const CAP = process.argv.includes('--capturas') ? process.argv[process.argv.indexOf('--capturas') + 1] : null;
const T = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', woff2: 'font/woff2', png: 'image/png', webp: 'image/webp', mp4: 'video/mp4', txt: 'text/plain' };
const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split(/[?#]/)[0]).replace(/^\/jean-barbershop/, '') || '/'; if (u.endsWith('/')) u += 'index.html'; const f = path.join(DIR, u); if (!f.startsWith(DIR) || !fs.existsSync(f)) { r.writeHead(404, { 'content-type': 'text/html' }); return r.end(fs.readFileSync(path.join(DIR, '404.html'))); } r.writeHead(200, { 'content-type': T[f.split('.').pop()] || 'text/plain' }); r.end(fs.readFileSync(f)); });
await new Promise((k) => srv.listen(0, '127.0.0.1', k));
const B = `http://127.0.0.1:${srv.address().port}/jean-barbershop/`;
const [PARTE, PARTES] = process.argv.includes('--parte') ? process.argv[process.argv.indexOf('--parte') + 1].split('/').map(Number) : [1, 1];
let mal = 0, n = 0; const ok = (b, t) => { n++; if (!b) { mal++; console.log('MAL', t); } };
const nav = await navegador(); const esperar = (ms) => new Promise((k) => setTimeout(k, ms));
async function abrir(ruta, w = 1440, h = 900, movil = false, js = true) {
  const ctx = await (nav.createBrowserContext || nav.createIncognitoBrowserContext).call(nav), p = await ctx.newPage(); p.errores = []; p.fuera = [];
  await p.setViewport({ width: w, height: h, isMobile: movil, hasTouch: movil, deviceScaleFactor: 1 }); await p.setJavaScriptEnabled(js);
  p.on('pageerror', (e) => p.errores.push(e.message)); p.on('console', (m) => m.type() === 'error' && !/404/.test(m.text()) && p.errores.push(m.text()));
  p.on('request', (q) => { if (!q.url().startsWith(B) && !q.url().startsWith('data:')) p.fuera.push(q.url()); });
  await p.goto(B + ruta, { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready); return p;
}
const cerrar = async (p, t) => { ok(!p.errores.length, `${t}: ${p.errores[0]}`); ok(!p.fuera.length, `${t} pide fuera: ${p.fuera[0]}`); await p.browserContext().close(); };
const txt = (p, s) => p.$eval(s, (e) => e.innerText.replace(/\s+/g, ' '));
const PAGS = ['', 'servicios.html', 'corte.html', 'local.html', 'cita.html', 'privacidad.html', 'no-existe/a/b'];

const RECORRIDOS = [
  // cada pantalla en cuatro tamaños: sin desbordes, un h1, menú entero, sin errores
  ...PAGS.flatMap((r) => [[1440, 900, false], [768, 1024, true], [390, 844, true], [320, 640, true]].map(([w, h, m]) => async () => {
    const p = await abrir(r, w, h, m), id = `${r || 'inicio'} ${w}`;
    const d = await p.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: screen.width, h1: document.querySelectorAll('h1').length, menu: [...document.querySelectorAll('.menu a')].filter((a) => a.offsetParent).map((a) => a.getBoundingClientRect()).every((b) => b.left >= 0 && b.right <= innerWidth && b.height >= 44), n: document.querySelectorAll('.menu a').length }));
    ok(d.sw <= w, `${id} desborda ${d.sw}`); ok(d.h1 === 1, `${id} h1`); ok(d.menu && d.n === 5, `${id} menú cortado`);
    if (CAP && w !== 320) { await esperar(300); await p.screenshot({ path: `${CAP}/${(r || 'inicio').replace(/\W+/g, '_')}-${w}.png`, fullPage: w !== 768 }); if (w === 1440 || w === 390) await p.screenshot({ path: `${CAP}/${(r || 'inicio').replace(/\W+/g, '_')}-${w}-vista.png` }); }
    await cerrar(p, id); })),
  // el menú lleva a cada pantalla y marca dónde estás
  async () => { const p = await abrir(''); for (const [t, u] of [['Servicios', 'servicios.html'], ['Tu corte', 'corte.html'], ['El local', 'local.html'], ['Pedir cita', 'cita.html'], ['Inicio', '']]) {
    await Promise.all([p.waitForNavigation(), p.evaluate((x) => [...document.querySelectorAll('.menu a')].find((a) => a.innerText === x).click(), t)]);
    ok(p.url() === B + u, `menú ${t} → ${p.url()}`); ok((await txt(p, '.menu [aria-current]')) === t, `marca ${t}`); } await cerrar(p, 'menú'); },
  // reserva entera: de la lista de precios a la confirmación, y luego cambiarla y anularla
  async () => { const p = await abrir('servicios.html');
    await Promise.all([p.waitForNavigation(), p.evaluate(() => document.querySelector('a[href$="servicio=rapado"]').click())]);
    ok(await p.$eval('[value=rapado]', (e) => e.checked), 'servicio elegido desde la lista'); ok(/10 €/.test(await txt(p, '#total')), 'total');
    await p.click('#reservar'); ok(/Elige el día/.test(await txt(p, '#aviso')), 'pide el día'); ok(await p.evaluate(() => document.activeElement.name === 'dia'), 'lleva el foco al día');
    ok(await p.$$eval('#dias label:nth-child(7n) input', (l) => l.every((x) => x.disabled)), 'los domingos no se pueden elegir');
    const dias = await p.$$eval('[name=dia]:not(:disabled)', (l) => l.map((x) => x.value)); const dia = dias[1];
    await p.click(`[name=dia][value="${dia}"]`); await p.click('#reservar'); ok(/Elige la hora/.test(await txt(p, '#aviso')), 'pide la hora');
    ok(await p.$eval('[name=hora]', (e) => e.value === '570'), 'la primera hora es 9:30');
    await p.click('[name=hora][value="720"]'); await p.click('[value=andres]'); await p.click('#reservar'); ok(/Escribe tu nombre/.test(await txt(p, '#aviso')), 'pide el nombre');
    await p.type('#nombre', '<b>Prueba</b>'); await p.reload(); ok(!/Sin elegir/.test(await txt(p, '#resumen')), 'recuerda lo elegido al recargar'); await p.$eval('#nombre', (e) => { e.value = ''; }); await p.type('#nombre', '<b>Prueba</b>'); await p.keyboard.press('Enter'); await esperar(80);
    ok(!(await p.$eval('#hecha', (e) => e.hidden)) && /Reservada, <b>Prueba/i.test(await txt(p, '#hechaTitulo')), 'reserva hecha con Intro, sin interpretar HTML'); ok(/12:00/.test(await txt(p, '#hechaHora')), 'hora en grande');
    ok(/demostración/.test(await txt(p, '#hecha')) && (await p.$eval('#booksy', (a) => a.href)).endsWith('variantId=2656299'), 'dice que es demostración y enlaza a Booksy');
    if (CAP) await p.screenshot({ path: `${CAP}/hecha-1440.png` });
    await p.evaluate(() => { URL.createObjectURL = (b) => { b.text().then((t) => { window.ics = t; }); return '#'; }; }); await p.click('#calendario'); await esperar(60);
    ok(await p.evaluate((d) => window.ics.includes('BEGIN:VEVENT') && window.ics.includes(d) && /DTSTART:\d{8}T1[01]0000Z/.test(window.ics), dia.replaceAll('-', '')), 'archivo de calendario con su hora');
    await p.goto(B + 'cita.html'); ok(await p.$$eval('#listaMias li', (l) => l.length === 1), 'la reserva sigue al volver');
    await p.click('[value=corte]'); await p.click(`[name=dia][value="${dia}"]`); ok(await p.$eval('[name=hora][value="720"]', (e) => e.disabled) && await p.$eval('[name=hora][value="690"]', (e) => !e.disabled), 'no deja dos citas a la vez');
    await p.click('#listaMias button'); await p.click('[name=hora][value="1020"]'); await p.click('#reservar'); await esperar(60);
    ok(/Cambiada/i.test(await txt(p, '#hechaTitulo')) && /17:00/.test(await txt(p, '#hechaHora')) && await p.$$eval('#listaMias li', (l) => l.length === 1), 'cambiar no duplica');
    await p.click('#listaMias li button:last-child'); ok(await p.$$eval('#listaMias li', (l) => l.length === 1), 'anular pide confirmación'); await p.click('#listaMias li button:last-child'); ok(await p.$eval('#mias', (e) => e.hidden), 'anulada'); ok(!(await p.$eval('#mesa', (e) => e.hidden)), 'vuelve al formulario');
    await cerrar(p, 'reserva'); },
  async () => { const p = await abrir('cita.html'); await p.click('[value=corte]'); await p.click('[value=recorte_barba]'); ok(/22 €/.test(await txt(p, '#total')), 'suma'); await p.click('#consejo button'); ok(/20 €/.test(await txt(p, '#total')), 'cambia al conjunto'); await cerrar(p, 'suma'); },
  // «Tu corte»: cada corte enseña su foto y viaja a la cita; en el móvil se reserva desde el botón de abajo
  async () => { const p = await abrir('corte.html', 390, 844, true); const vistas = new Set();
    for (const k of ['rapado', 'bajo', 'medio', 'alto', 'clasico', 'largo']) { await p.evaluate((k) => document.querySelector(`[name=estilo][value=${k}]`).click(), k); await esperar(700);
      const v = await p.$$eval('#espejo img', (l) => l.filter((i) => getComputedStyle(i).opacity === '1' && i.naturalWidth > 0).map((i) => i.dataset.estilo)); ok(v.length === 1 && v[0] === k, `foto de ${k}: ${v}`); vistas.add(await txt(p, '#corteTexto')); }
    ok(vistas.size === 6, `cada corte se describe distinto (${vistas.size})`); ok((await p.$eval('#espejo', (e) => e.getAttribute('aria-label'))).endsWith('largo'), 'la foto dice qué corte es');
    await p.evaluate(() => { document.querySelector('[name=barba][value=no]').click(); }); ok(/14 €/.test(await txt(p, '#cortePrecio')) && !/barba/.test(await txt(p, '#corteTexto')), 'sin barba, precio de corte');
    await p.evaluate(() => { document.querySelector('[name=barba][value=corta]').click(); }); ok(/20 €/.test(await txt(p, '#cortePrecio')), 'con barba, 20 €');
    await Promise.all([p.waitForNavigation(), p.tap('#corteCita')]); await esperar(50); ok(/Largo arriba, lados al 4/.test(await txt(p, '#resumen')) && /Corte \+ barba/.test(await txt(p, '#resumen')), 'el corte llega a la cita');
    await p.tap('#reservarMovil'); await esperar(60); await p.evaluate(() => document.querySelectorAll('[name=dia]:not(:disabled)')[1].click()); await p.evaluate(() => document.querySelector('[name=hora]:not(:disabled)').click()); await p.type('#nombre', 'Prueba'); if (CAP) await p.screenshot({ path: `${CAP}/cita-llena-390.png`, fullPage: true });
    await p.tap('#reservarMovil'); await esperar(100); ok(/Reservada/i.test(await txt(p, '#hechaTitulo')) && /Largo arriba/.test(await txt(p, '#hechaResumen')), 'reserva en el móvil con el corte'); if (CAP) await p.screenshot({ path: `${CAP}/hecha-390.png`, fullPage: true }); await cerrar(p, 'probador'); },
  // de la portada a «Tu corte» con el corte puesto, se ve de frente y por detrás, y su foto acompaña a la cita
  async () => { const p = await abrir(''); ok(await p.$$eval('.tira a', (l) => l.length === 6), 'seis cortes en la portada');
    await Promise.all([p.waitForNavigation(), p.click('.tira a[href$="estilo=alto"]')]); await esperar(700);
    const ve = () => p.$$eval('#espejo img', (l) => l.filter((i) => getComputedStyle(i).opacity === '1' && i.naturalWidth > 0).map((i) => `${i.dataset.estilo} ${i.dataset.vista}`).join());
    ok(await ve() === 'alto frente' && await p.$eval('[name=estilo][value=alto]', (e) => e.checked), 'llega con el corte puesto'); await p.click('[data-ver=atras]'); await esperar(700);
    ok(await ve() === 'alto atras' && await p.$eval('[data-ver=atras]', (b) => b.getAttribute('aria-pressed') === 'true') && /por detrás/.test(await p.$eval('#espejo', (e) => e.getAttribute('aria-label'))), 'se ve por detrás');
    await Promise.all([p.waitForNavigation(), p.click('#corteCita')]); await esperar(200); ok(await p.$eval('#ticketFoto', (i) => !i.hidden && i.src.endsWith('alto-m.webp') && i.naturalWidth > 0), 'la foto del corte sale en la cita'); await p.click('#quitarCorte'); ok(await p.$eval('#ticketFoto', (i) => i.hidden), 'y se quita con él'); await cerrar(p, 'cortes'); },
  // los próximos días abren la cita con el día puesto; un día inventado no rompe nada
  async () => { const p = await abrir('servicios.html'); const n = await p.$$eval('.proximos li a', (l) => l.map((a) => a.getAttribute('href').split('=')[1])); ok(n.length === 5 && n.every((f) => new Date(`${f}T12:00Z`).getUTCDay() !== 0), `cinco días sin domingos: ${n}`);
    await Promise.all([p.waitForNavigation(), p.click('.proximos li:nth-child(3) a')]); ok(await p.$eval('[name=dia]:checked', (e) => e.value) === n[2], 'el día llega a la cita');
    for (const f of ['2020-01-01', '2026-99-99', '<b>', '9999-12-31']) await p.goto(`${B}cita.html?${n.length}${Math.abs(f.length)}#dia=${encodeURIComponent(f)}`); ok(!!(await p.$('[name=dia]:not(:disabled)')), 'día inventado'); await cerrar(p, 'días'); },
  // las caras se ven enteras y sin nada encima (lo pidió el equipo el 28/12/2026). En las seis fotos la cara ocupa del 10 al 76 % del alto y del 15 al 84 % del ancho
  ...[[1920, 1080], [1440, 900], [1366, 650], [1280, 600], [1024, 768], [820, 1180], [768, 1024], [430, 932], [412, 780], [390, 844], [390, 664], [375, 667], [360, 640], [320, 568]].map(([w, h]) => async () => {
    for (const [u, marco, encima] of [['corte.html', '.visor', '.giro, .mandos h1, .cabecera'], ['', '.tira a', '.tira span']]) { const p = await abrir(u, w, h, w < 900);
      const mal = await p.evaluate((marco, encima) => [...document.querySelectorAll(marco)].flatMap((m) => { const img = m.querySelector('img'), M = m.getBoundingClientRect(), e = Math.max(M.width / 900, M.height / 1200), [px, py] = getComputedStyle(img).objectPosition.split(' ').map((v) => parseFloat(v) / 100);
        const x = M.x + (M.width - 900 * e) * px, y = M.y + (M.height - 1200 * e) * py, c = { l: x + 135 * e, r: x + 756 * e, t: y + 120 * e, b: y + 912 * e }, f = [];
        if (c.l < M.left - 2 || c.r > M.right + 2) f.push('cortada de lado'); if (c.t < M.top - 2 || c.b > M.bottom + 2) f.push(`cortada en alto ${Math.round(M.top - c.t)} ${Math.round(c.b - M.bottom)}`);
        for (const t of document.querySelectorAll(encima)) { if (marco === '.tira a' && !m.contains(t)) continue; const R = document.createRange(); R.selectNodeContents(t); const r = R.getBoundingClientRect(); if (r.left < c.r && r.right > c.l && r.top < c.b - 4 && r.bottom > c.t + 4) f.push(`tapada por ${t.className || t.tagName} ${Math.round(c.b - r.top)}`); } return f; }), marco, encima);
      ok(!mal.length, `caras enteras ${u || 'portada'} ${w}x${h}: ${[...new Set(mal)].join(', ')}`); await cerrar(p, 'caras'); } }),
  // en el móvil nunca hay dos botones de reservar a la vez
  async () => { const p = await abrir('cita.html#servicio=corte', 390, 844, true); await p.evaluate(() => document.querySelector('[name=servicio][value=corte], [value=corte]')?.checked || document.querySelector('[value=corte]').click()); await esperar(200); const se = () => p.$eval('#reservarMovil', (b) => getComputedStyle(b).visibility + getComputedStyle(b).display);
    ok(await se() === 'visibleflex', 'botón fijo a mano al empezar'); await p.evaluate(() => document.getElementById('reservar').scrollIntoView({ block: 'center' })); await esperar(300); ok((await se()).startsWith('hidden'), 'y se aparta al llegar al de la cita'); await cerrar(p, 'botón fijo'); },
  // en el móvil la cabecera se aparta al bajar y vuelve al subir
  async () => { const p = await abrir('servicios.html', 390, 844, true); const arriba = () => p.$eval('.cabecera', (e) => Math.round(e.getBoundingClientRect().bottom)); await p.evaluate(() => scrollTo(0, 900)); await esperar(400); ok(await arriba() <= 0, 'cabecera apartada al bajar'); await p.evaluate(() => scrollTo(0, 700)); await esperar(400); ok(await arriba() > 40, 'cabecera de vuelta al subir'); await cerrar(p, 'cabecera'); },
  // estado de la cabecera y equipo
  async () => { const p = await abrir('local.html'); ok(/^(Abierto|Cerrado|Hoy es)/.test(await txt(p, '.estado')), 'abierto o cerrado'); ok(await p.$$eval('.es-hoy', (l) => l.length === 1), 'marca hoy'); await Promise.all([p.waitForNavigation(), p.click('.equipo li:nth-child(2) a')]); ok(await p.$eval('[value=andres]', (e) => e.checked), 'barbero elegido desde el equipo'); await cerrar(p, 'local'); },
  // asistente con teclado: prepara la cita, sigue al cambiar de pantalla y rellena «Tu cita»
  async () => { const p = await abrir(''); await p.focus('#abrirChat'); await p.keyboard.press('Enter');
    const di = async (t) => { await p.type('#chatTexto', t); await p.keyboard.press('Enter'); await esperar(60); return txt(p, '#chatMsgs .msg:last-child'); };
    ok(/automático/.test(await txt(p, '#chatMsgs')), 'saludo automático'); ok(/14 €/.test(await di('cuanto cuesta el corte')), 'precio');
    const r = await di('cita corte y barba el lunes que viene a las 18 con hector'); ok(/Terminar la reserva/.test(r) && /18:00/.test(r) && /Héctor/.test(r), `ticket: ${r}`);
    await di('<img src=x onerror=alert(1)>'); ok(!(await p.$('#chatMsgs img')), 'sin HTML');
    if (CAP) await p.screenshot({ path: `${CAP}/chat-1440.png` });
    await p.goto(B + 'cita.html'); ok(!(await p.$eval('#chat', (e) => e.hidden)), 'el chat sigue abierto'); ok(/18:00 a 18:40/.test(await txt(p, '#resumen')) && /Héctor/.test(await txt(p, '#resumen')), 'la cita del chat llega a la pantalla');
    await p.focus('#chatTexto'); await p.keyboard.press('Escape'); ok(await p.$eval('#abrirChat', (e) => document.activeElement === e), 'Esc cierra y devuelve el foco'); await cerrar(p, 'chat'); },
  async () => { const p = await abrir('', 390, 844, true); await p.tap('#abrirChat'); await esperar(100); await p.type('#chatTexto', 'cita rapado el lunes que viene a las 12'); await p.keyboard.press('Enter'); await esperar(100); if (CAP) await p.screenshot({ path: `${CAP}/chat-390.png` }); const b = await p.$eval('#chatForm button', (e) => e.getBoundingClientRect().bottom); ok(b <= 844, 'el envío del chat cabe'); await cerrar(p, 'chat móvil'); },
  // barra de abajo: el primer toque enseña la vista previa, el segundo sale; Esc y la aspa cierran y devuelven el foco
  ...[[1440, 900, false], [390, 844, true]].map(([w, h, m]) => async () => { const p = await abrir('servicios.html', w, h, m), id = `barra ${w}`;
    ok(await p.$$eval('.contacto > *', (l) => l.length === 4 && l.every((e) => { const b = e.getBoundingClientRect(); return b.height >= 44 && b.left >= 0 && b.right <= innerWidth && b.bottom <= innerHeight; })), `${id}: cuatro botones a la vista`);
    for (const [d, u] of [['p-wa', 'https://wa.me/34642403548?text='], ['p-mapa', 'https://www.google.com/maps/search/'], ['p-res', 'https://share.google/']]) {
      await p.click(`[data-previa=${d}]`); await esperar(300); ok(p.url().endsWith('servicios.html') && await p.$eval(`#${d}`, (e) => e.open), `${id}: ${d} abre vista previa`);
      ok(await p.$eval(`#${d} .boton`, (a, u) => a.href.startsWith(u) && a.target === '_blank' && a.rel.includes('noopener') && document.activeElement === a, u), `${id}: ${d} enlaza bien`);
      ok(await p.$eval(`#${d}`, (e) => { const b = e.getBoundingClientRect(), x = e.querySelector('.boton').getBoundingClientRect(); return b.left >= 0 && b.right <= innerWidth && x.bottom <= innerHeight; }), `${id}: ${d} cabe`);
      if (CAP) await p.screenshot({ path: `${CAP}/${d}-${w}.png` });
      if (d === 'p-mapa') await p.click(`#${d} .cerrar`); else await p.keyboard.press('Escape'); await esperar(60);
      ok(await p.evaluate((d) => !document.getElementById(d).open && document.activeElement.dataset.previa === d, d), `${id}: ${d} cierra y devuelve el foco`); }
    await p.click('[data-previa=p-wa]'); await esperar(250); await p.evaluate(() => { window.salio = 0; const a = document.querySelector('#p-wa .boton'); a.addEventListener('click', (e) => { window.salio = e.defaultPrevented ? 0 : 1; e.preventDefault(); }); }); await p.click('#p-wa .boton'); ok(await p.evaluate(() => window.salio === 1 && !document.getElementById('p-wa').open), `${id}: el segundo toque sale a WhatsApp`);
    await cerrar(p, id); }),
  // vídeo de la portada: el de cada tamaño, se para con su botón; con «reducir movimiento» ni se pide
  ...[[1440, 900, false, 'portada.mp4'], [390, 844, true, 'portada-movil.mp4']].map(([w, h, m, f]) => async () => { const p = await abrir('', w, h, m); await p.waitForFunction(() => document.getElementById('video').classList.contains('va'), { timeout: 8000 }).catch(() => {});
    ok(await p.$eval('#video', (v, f) => v.src.endsWith('/' + f) && !v.paused && v.muted, f), `vídeo ${w}`); await p.click('#parar'); await esperar(60); ok(await p.$eval('#video', (v) => v.paused), `vídeo ${w} se para`); await p.click('#parar'); await esperar(100); ok(await p.$eval('#video', (v) => !v.paused), `vídeo ${w} sigue`); await cerrar(p, `vídeo ${w}`); }),
  async () => { const p = await abrir('servicios.html'); await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]); await p.goto(B, { waitUntil: 'load' }); await esperar(500); ok(await p.$eval('#video', (v) => !v.src) && await p.$eval('#parar', (b) => b.hidden), 'con «reducir movimiento» no hay vídeo'); await cerrar(p, 'quieto'); },
  // sin JavaScript se ven precios, horario, teléfono y Booksy; con almacenamiento roto no falla
  async () => { const p = await abrir('cita.html', 390, 844, true, false); ok(/642 403 548/.test(await p.content()) && !!(await p.$('noscript, main a[href*=booksy]')), 'sin JavaScript'); await cerrar(p, 'sin JS'); },
  async () => { const p = await abrir(''); await p.evaluate(() => { sessionStorage.setItem('jean-chat', '{"msgs":[{}],"estado":{}}'); sessionStorage.setItem('jean-cita', '{"servicios":"x","dia":5,"hora":"<b>","corte":{"arriba":"__proto__"},"nombre":7}'); localStorage.setItem('jean-reservas', '[null,3,{"id":1,"dia":"2099-99-99"}]'); sessionStorage.setItem('jean-corte', '[]'); }); await p.goto(B + 'cita.html#servicio=<script>'); ok(/Sin elegir/.test(await txt(p, '#resumen')), 'datos guardados corruptos'); await cerrar(p, 'corrupto'); },
  // las reservas se guardan: siguen al cerrar la pestaña y volver, y la portada recuerda la próxima
  async () => { const p = await abrir('cita.html#servicio=corte', 390, 844, true), ctx = p.browserContext(); const otra = await ctx.newPage(); await otra.goto(B + 'cita.html');
    ok((await txt(p, '#reservarQue')) === 'Elige el día', `el botón fijo dice qué falta: ${await txt(p, '#reservarQue')}`); ok(/14 €/.test(await txt(p, '#reservarPrecio')), 'y lo que llevas'); ok(await p.$$eval('#reservarMovil .va', (l) => l.length === 1), 'un paso de cuatro');
    const dia = await p.$$eval('[name=dia]:not(:disabled)', (l) => l[2].value); await p.evaluate((d) => document.querySelector(`[name=dia][value="${d}"]`).click(), dia); ok((await txt(p, '#reservarQue')) === 'Elige la hora', 'luego la hora'); await p.evaluate(() => document.querySelector('[name=hora][value="690"]').click()); await p.type('#nombre', 'Prueba'); ok((await txt(p, '#reservarQue')) === 'Reservar' && await p.$$eval('#reservarMovil .va', (l) => l.length === 4), 'y al final, reservar');
    await p.tap('#reservarMovil'); await esperar(150); ok(/^Guardada en este navegador/.test(await txt(p, '#guardada')) && !(await p.$eval('#guardada', (e) => e.classList.contains('error'))), 'dice que está guardada'); ok(await p.evaluate((d) => { const l = JSON.parse(localStorage.getItem('jean-reservas')); return l.length === 1 && l[0].dia === d && l[0].hora === 690; }, dia), 'y lo está de verdad');
    ok(await otra.$$eval('#listaMias li', (l) => l.length === 1), 'aparece en la otra pestaña abierta'); await otra.close();
    const q = await ctx.newPage(); await q.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true }); await p.close(); await q.goto(B); ok(/^Tu cita: .* a las 11:30$/.test(await txt(q, '.mia')), `la portada la recuerda: ${await txt(q, '.mia')}`);
    await Promise.all([q.waitForNavigation(), q.tap('.mia a')]); ok(/11:30/.test(await txt(q, '#listaMias')) && await q.$eval('.numero', (e, d) => +e.textContent === +d.slice(8), dia), 'y en Cita está con su día'); await ctx.close(); },
  // si el navegador no deja guardar, lo dice en vez de darla por buena
  async () => { const p = await abrir('servicios.html'); await p.evaluateOnNewDocument(() => { Object.defineProperty(window, 'localStorage', { configurable: true, get() { throw new DOMException('no', 'SecurityError'); } }); }); await p.goto(B + 'cita.html#servicio=corte');
    await p.evaluate(() => document.querySelectorAll('[name=dia]:not(:disabled)')[2].click()); await p.evaluate(() => document.querySelector('[name=hora][value="690"]').click()); await p.type('#nombre', 'Prueba'); await p.click('#reservar'); await esperar(80); ok(await p.$eval('#guardada', (e) => e.classList.contains('error') && /no deja guardar/.test(e.textContent)), 'avisa de que no se ha guardado'); await cerrar(p, 'sin guardar'); },
  // la foto de «Tu corte» se cambia con el dedo, y bajar la página con el dedo encima no la cambia
  async () => { const p = await abrir('corte.html', 390, 844, true), cdp = await p.createCDPSession(), cual = () => p.$eval('[name=estilo]:checked', (e) => e.value); await esperar(400);
    const dedo = async (x1, y1, x2, y2) => { await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x1, y: y1 }] }); for (let i = 1; i <= 6; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x1 + (x2 - x1) * i / 6, y: y1 + (y2 - y1) * i / 6 }] }); await esperar(12); } await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await esperar(700); };
    const a = await cual(); await dedo(300, 300, 90, 300); const b = await cual(); ok(a !== b, `deslizar cambia el corte: ${a} → ${b}`); await dedo(90, 300, 300, 300); ok(await cual() === a, 'y al revés vuelve'); await dedo(200, 380, 210, 160); ok(await cual() === a && await p.evaluate(() => scrollY > 50), 'bajar con el dedo encima no lo cambia'); await cerrar(p, 'dedo'); },
  // el peine del día: una púa por media hora, apagadas las que ya han pasado
  ...[['2027-01-11T12:10:00+01:00', 23, 5, /^Quedan 8 h 50 min$/], ['2027-01-16T17:20:00+01:00', 17, 15, /^Quedan 40 min$/], ['2027-01-17T12:00:00+01:00', 23, 0, /^Abre mañana a las 9:30$/], ['2027-01-11T08:00:00+01:00', 23, 0, /^Abre hoy a las 9:30$/i]].map(([t, puas, fue, dice]) => async () => { const p = await abrir('privacidad.html');
    await p.evaluateOnNewDocument((t) => { const D = Date, d = new D(t).getTime() - D.now(); window.Date = class extends D { constructor(...a) { if (a.length) super(...a); else super(D.now() + d); } static now() { return D.now() + d; } }; }, t); await p.goto(B + 'local.html');
    const v = await p.$eval('[data-peine]', (e) => [e.querySelectorAll('.puas i').length, e.querySelectorAll('.fue').length, e.querySelector('strong').textContent.replace(/\s+/g, ' ')]); ok(v[0] === puas && v[1] === fue && dice.test(v[2]), `peine ${t}: ${v}`); await cerrar(p, 'peine'); }),
  // después de recorrer cada pantalla no queda nada escondido; con «reducir movimiento» está todo a la vista desde el principio, y si el movimiento no carga, a los 3 segundos
  ...['', 'servicios.html', 'corte.html', 'local.html', 'cita.html'].flatMap((r) => [[1440, 900, 'normal'], [390, 844, 'normal'], [390, 844, 'quieto'], ...(r === '' ? [[390, 844, 'sin escena']] : [])].map(([w, h, modo]) => async () => { const p = await abrir('privacidad.html', w, h, w < 500), id = `${r || 'inicio'} ${w} ${modo}`;
    if (modo === 'quieto') await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
    if (modo === 'sin escena') { await p.setRequestInterception(true); p.on('request', (q) => (/escena\.js/.test(q.url()) ? q.respond({ status: 200, contentType: 'text/javascript', body: '' }) : q.continue())); }
    await p.goto(B + r, { waitUntil: 'load' }); if (modo === 'normal') { await p.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight * .6) { scrollTo(0, y); await new Promise((k) => setTimeout(k, 260)); } }); await esperar(2600); } else await esperar(modo === 'quieto' ? 200 : 3300);
    const f = await p.evaluate(() => [...document.querySelectorAll('main [data-entra], main [data-entra] *')].filter((e) => { if (!e.getClientRects().length || e.closest('.tira')?.scrollWidth > innerWidth + 40) return false; const c = getComputedStyle(e), t = c.clipPath; return +c.opacity === 0 || /inset\([^)]*1\d\d%/.test(t) || /polygon\(0(px|%) 0(px|%), 0(px|%) 0(px|%)/.test(t); }).map((e) => `${e.tagName}.${e.className.baseVal ?? e.className}`));
    ok(!f.length, `${id}: escondido ${[...new Set(f)].slice(0, 4)}`); if (modo === 'quieto') ok(await p.evaluate(() => !document.documentElement.classList.contains('mueve') && document.getAnimations().every((a) => a.playState !== 'running' || a.effect.getComputedTiming().duration < 5)), `${id}: nada se mueve`); await cerrar(p, id); })),
  // Servicios: los saltos llevan a su grupo, lo marcan y no lo tapan
  async () => { const p = await abrir('servicios.html', 390, 844, true); for (const i of [2, 3, 1]) { await p.evaluate((i) => document.querySelectorAll('.saltos a')[i].click(), i); await esperar(1100); const v = await p.evaluate((i) => { const a = document.querySelectorAll('.saltos a')[i], t = document.getElementById(decodeURIComponent(a.hash.slice(1))), b = document.querySelector('.saltos').getBoundingClientRect(); return [a.getAttribute('aria-current'), document.activeElement === t, Math.round(t.getBoundingClientRect().top - Math.max(b.bottom, 0))]; }, i); ok(v[0] === 'true' && v[1] && v[2] >= 0 && v[2] < 200, `salto ${i}: ${v}`); } await cerrar(p, 'saltos'); },
];
// en cola, seis a la vez: así cada recorrido tiene máquina de sobra y no falla por ir despacio
const cola = RECORRIDOS.filter((_, i) => i % PARTES === PARTE - 1); await Promise.all(Array.from({ length: 6 }, async () => { for (let f; (f = cola.shift());) await f().catch((e) => ok(false, `se ha parado: ${e.message.split('\n')[0]} · ${f.toString().slice(0, 90)}`)); }));
await nav.close(); srv.close(); console.log(`${n - mal}/${n} bien en la web`); process.exit(mal ? 1 : 0);
