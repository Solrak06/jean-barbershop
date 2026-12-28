// node pruebas/web.mjs [--capturas carpeta] : recorridos de personas en un Chrome real, sin salir a internet.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL, fileURLToPath } from 'node:url';
const DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { navegador } = await import(pathToFileURL(process.env.NAVEGADOR || path.join(DIR, '../../../context/04_Pruebas_y_simulaciones/navegador.mjs')));
const CAP = process.argv.includes('--capturas') ? process.argv[process.argv.indexOf('--capturas') + 1] : null;
const T = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', woff2: 'font/woff2', png: 'image/png', txt: 'text/plain' };
const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split(/[?#]/)[0]).replace(/^\/jean-barbershop/, '') || '/'; if (u.endsWith('/')) u += 'index.html'; const f = path.join(DIR, u); if (!f.startsWith(DIR) || !fs.existsSync(f)) { r.writeHead(404, { 'content-type': 'text/html' }); return r.end(fs.readFileSync(path.join(DIR, '404.html'))); } r.writeHead(200, { 'content-type': T[f.split('.').pop()] || 'text/plain' }); r.end(fs.readFileSync(f)); });
await new Promise((k) => srv.listen(0, '127.0.0.1', k));
const B = `http://127.0.0.1:${srv.address().port}/jean-barbershop/`;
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
const PAGS = ['', 'servicios.html', 'local.html', 'cita.html', 'privacidad.html', 'no-existe/a/b'];

await Promise.all([
  // cada pantalla en cuatro tamaños: sin desbordes, un h1, menú entero, sin errores
  (async () => { for (const r of PAGS) for (const [w, h, m] of [[1440, 900, false], [768, 1024, true], [390, 844, true], [320, 640, true]]) {
    const p = await abrir(r, w, h, m), id = `${r || 'inicio'} ${w}`;
    const d = await p.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: screen.width, h1: document.querySelectorAll('h1').length, menu: [...document.querySelectorAll('nav a')].map((a) => a.getBoundingClientRect()).every((b) => b.left >= 0 && b.right <= innerWidth && b.height >= 44), n: document.querySelectorAll('nav a').length }));
    ok(d.sw <= w, `${id} desborda ${d.sw}`); ok(d.h1 === 1, `${id} h1`); ok(d.menu && d.n === 4, `${id} menú cortado`);
    if (CAP && w !== 320) { await esperar(300); await p.screenshot({ path: `${CAP}/${(r || 'inicio').replace(/\W+/g, '_')}-${w}.png`, fullPage: w !== 768 }); if (w === 1440 || w === 390) await p.screenshot({ path: `${CAP}/${(r || 'inicio').replace(/\W+/g, '_')}-${w}-vista.png` }); }
    await cerrar(p, id);
  } })(),
  // el menú lleva a cada pantalla y marca dónde estás
  (async () => { const p = await abrir(''); for (const [t, u] of [['Servicios', 'servicios.html'], ['El local', 'local.html'], ['Cita', 'cita.html'], ['Inicio', '']]) {
    await Promise.all([p.waitForNavigation(), p.evaluate((x) => [...document.querySelectorAll('nav a')].find((a) => a.textContent === x).click(), t)]);
    ok(p.url() === B + u, `menú ${t} → ${p.url()}`); ok((await txt(p, 'nav [aria-current]')) === t, `marca ${t}`); } await cerrar(p, 'menú'); })(),
  // de la lista de precios a la cita, hasta el enlace de Booksy
  (async () => { const p = await abrir('servicios.html');
    await Promise.all([p.waitForNavigation(), p.evaluate(() => document.querySelector('a[href$="servicio=rapado"]').click())]);
    ok(await p.$eval('[value=rapado]', (e) => e.checked), 'servicio elegido desde la lista'); ok(/10 €/.test(await txt(p, '#total')), 'total');
    ok((await p.$eval('#confirmar', (a) => a.href)).endsWith('variantId=2656299'), 'enlace de Booksy al rapado');
    await p.click('[name=dia]:not(:disabled)'); await p.click('[name=hora]'); await p.click('[value=andres]');
    ok(/Andrés/.test(await txt(p, '#resumen')) && !/Sin elegir/.test(await txt(p, '#resumen')), 'resumen completo');
    ok(await p.$$eval('#dias label', (l) => l.filter((x) => /cerrado/.test(x.innerText)).every((x) => x.querySelector('input').disabled)), 'domingo no se puede elegir');
    await p.reload(); ok(!/Sin elegir/.test(await txt(p, '#resumen')), 'recuerda la cita al recargar');
    await p.click('[value=rapado]'); await p.click('[value=corte]'); await p.click('[value=recorte_barba]'); ok(/22 €/.test(await txt(p, '#total')), 'suma'); 
    await p.click('#consejo button'); ok(/20 €/.test(await txt(p, '#total')), 'cambia al conjunto'); await cerrar(p, 'cita'); })(),
  // asistente con teclado: prepara la cita, sigue al cambiar de pantalla y rellena «Tu cita»
  (async () => { const p = await abrir(''); await p.focus('#abrirChat'); await p.keyboard.press('Enter');
    const di = async (t) => { await p.type('#chatTexto', t); await p.keyboard.press('Enter'); await esperar(60); return txt(p, '#chatMsgs .msg:last-child'); };
    ok(/automático/.test(await txt(p, '#chatMsgs')), 'saludo automático'); ok(/14 €/.test(await di('cuanto cuesta el corte')), 'precio');
    const r = await di('cita corte y barba el lunes que viene a las 18 con hector'); ok(/Confirmar en Booksy/.test(r) && /18:00/.test(r) && /Héctor/.test(r), `ticket: ${r}`);
    await di('<img src=x onerror=alert(1)>'); ok(!(await p.$('#chatMsgs img')), 'sin HTML');
    if (CAP) await p.screenshot({ path: `${CAP}/chat-1440.png` });
    await p.goto(B + 'cita.html'); ok(!(await p.$eval('#chat', (e) => e.hidden)), 'el chat sigue abierto'); ok(/18:00/.test(await txt(p, '#resumen')) && /Héctor/.test(await txt(p, '#resumen')), 'la cita del chat llega a la pantalla');
    await p.focus('#chatTexto'); await p.keyboard.press('Escape'); ok(await p.$eval('#abrirChat', (e) => document.activeElement === e), 'Esc cierra y devuelve el foco'); await cerrar(p, 'chat'); })(),
  (async () => { const p = await abrir('', 390, 844, true); await p.tap('#abrirChat'); await esperar(100); await p.type('#chatTexto', 'cita rapado el lunes que viene a las 12'); await p.keyboard.press('Enter'); await esperar(100); if (CAP) await p.screenshot({ path: `${CAP}/chat-390.png` }); const b = await p.$eval('#chatForm button', (e) => e.getBoundingClientRect().bottom); ok(b <= 844, 'el envío del chat cabe'); await cerrar(p, 'chat móvil'); })(),
  // sin JavaScript se ven precios, horario, teléfono y Booksy; con almacenamiento roto no falla
  (async () => { const p = await abrir('cita.html', 390, 844, true, false); ok(/642 403 548/.test(await p.content()) && !!(await p.$('noscript, main a[href*=booksy]')), 'sin JavaScript'); await cerrar(p, 'sin JS'); })(),
  (async () => { const p = await abrir(''); await p.evaluate(() => { sessionStorage.setItem('jean-chat', '{"msgs":[{}],"estado":{}}'); sessionStorage.setItem('jean-cita', '{"servicios":"x","dia":5,"hora":"<b>"}'); }); await p.goto(B + 'cita.html#servicio=<script>'); ok(/Sin elegir/.test(await txt(p, '#resumen')), 'datos guardados corruptos'); await cerrar(p, 'corrupto'); })(),
]);
await nav.close(); srv.close(); console.log(`${n - mal}/${n} bien en la web`); process.exit(mal ? 1 : 0);
