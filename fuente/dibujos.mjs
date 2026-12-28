// Los dibujos de la web, en SVG: rótulo, poste, cabeza del probador y plano. Los usa construir.mjs.
import fs from 'node:fs';
const R = JSON.parse(fs.readFileSync('fuente/rotulos.json', 'utf8')), P = JSON.parse(fs.readFileSync('fuente/plano.json', 'utf8'));

/* ---------- Rótulos ---------- */
function franjas(cx, cy, rx, ry) {
  const p = rx / 2.2, alto = ry * 2.4; let t = '';
  for (let i = -5; i < 5; i++) { const x = cx + i * p; t += `<path class="${i % 2 ? 'az' : 'ro'}" d="M${x.toFixed(1)} ${cy + ry * 1.2}l${(alto * .62).toFixed(1)} -${alto.toFixed(1)}h${(p * .5).toFixed(1)}l-${(alto * .62).toFixed(1)} ${alto.toFixed(1)}z"/>`; }
  return `<clipPath id="media"><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/></clipPath><ellipse class="bl" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/><g clip-path="url(#media)">${t}</g><ellipse class="aro" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" stroke-width="11"/>`;
}
const tijeras = ([x, y]) => { const una = (s) => `<g transform="scale(${s} 1)"><path class="tij" d="M-118 -26L6 10 58 26M-118 -26q50 26 118 40"/><ellipse class="tij-aro" cx="80" cy="33" rx="22" ry="14" transform="rotate(16 80 33)"/></g>`; return `<g transform="translate(${x} ${y})">${una(1)}${una(-1)}<path class="tij-aro" d="M-101 40q-18 8 -26 -4"/><circle class="tij-eje" cx="0" cy="9" r="4"/></g>`; };
export function rotulo(k, texto) {
  const r = R[k]; let s = `<svg viewBox="0 0 ${r.W} ${r.H || r.lado}" aria-hidden="true" focusable="false">`;
  if (r.poste) s += tijeras(r.tijeras) + franjas(...r.poste);
  s += `<path class="az" d="${r.chapa}"/><path class="bl" d="${r.palabra}"/>`;
  if (r.jean) s += `<path class="jean-borde" d="${r.jean}" stroke-width="22"/><path class="jean" d="${r.jean}" stroke-width="7"/>`;
  if (r.sello) { const [x, y, q] = r.sello; s += `<circle class="ro" cx="${x}" cy="${y}" r="${q}" stroke="#fff" stroke-width="6"/><text class="sello" x="${x}" y="${y - q * .16}" font-size="${q * .36}">desde</text><text class="sello" x="${x}" y="${y + q * .42}" font-size="${q * .56}">2004</text>`; }
  if (r.shop) s += `<path class="shop" d="${r.shop}" stroke-width="17"/>`;
  return `<h1 class="rotulo rotulo-${k}"><span class="oculto">${texto}</span>${s}</svg></h1>`;
}

/* ---------- El poste de la pared: cromo, cristal y franjas ---------- */
export function poste() {
  let f = ''; for (let i = -1; i < 6; i++) for (const [c, d] of [['ro', 0], ['az', 70]]) { const y = 70 + i * 140 + d; f += `<path class="${c}" d="M30 ${y + 62}L110 ${y}V${y + 36}L30 ${y + 98}Z"/>`; }
  const aro = (y, w, h) => `<rect x="${70 - w / 2}" y="${y}" width="${w}" height="${h}" rx="${Math.min(5, h / 2)}" fill="url(#cromo)"/>`;
  return `<svg class="poste" viewBox="0 0 140 470" aria-hidden="true" focusable="false"><defs>
<linearGradient id="cromo"><stop offset="0" stop-color="#4c4f55"/><stop offset=".14" stop-color="#e9ecf0"/><stop offset=".3" stop-color="#8d9299"/><stop offset=".46" stop-color="#fff"/><stop offset=".62" stop-color="#7b8087"/><stop offset=".82" stop-color="#d9dde2"/><stop offset="1" stop-color="#3c3f45"/></linearGradient>
<linearGradient id="cristal"><stop offset="0" stop-color="#0b1230" stop-opacity=".5"/><stop offset=".2" stop-color="#fff" stop-opacity=".25"/><stop offset=".3" stop-color="#fff" stop-opacity=".62"/><stop offset=".38" stop-color="#fff" stop-opacity=".05"/><stop offset=".72" stop-color="#0b1230" stop-opacity="0"/><stop offset="1" stop-color="#0b1230" stop-opacity=".55"/></linearGradient>
<clipPath id="tubo"><rect x="30" y="92" width="80" height="286"/></clipPath></defs>
<path d="M36 74Q34 18 70 14Q106 18 104 74Z" fill="url(#cromo)"/>${aro(66, 92, 12)}${aro(78, 104, 16)}
<rect class="bl" x="30" y="92" width="80" height="286"/><g clip-path="url(#tubo)"><g class="giro">${f}</g></g><rect x="30" y="92" width="80" height="286" fill="url(#cristal)"/>
${aro(376, 104, 16)}${aro(392, 92, 12)}<path d="M36 402H104Q106 446 70 456Q34 446 36 402Z" fill="url(#cromo)"/></svg>`;
}

/* ---------- Cabeza del probador ----------
   Perfil mirando a la izquierda. Los lados son la misma mancha de pelo con un degradado: js/corte.js mueve sus paradas. */
const CRANEO = 'M150 196C166 128 220 92 286 92C362 92 412 150 412 232C412 300 398 352 372 398C368 420 368 440 372 470';
const LADOS = 'M152 192C166 128 220 92 286 92C362 92 412 150 412 232C412 300 398 352 374 396C371 416 370 432 371 446C352 440 338 420 332 396C328 384 326 378 322 372C334 350 336 316 322 300C306 284 280 290 274 316L268 392L240 392C240 356 236 318 232 292C222 262 206 246 190 244C186 224 172 204 152 192Z';
export const cabeza = (id = '') => `<svg class="cabeza" id="cabeza${id}" viewBox="60 0 420 560" role="img" aria-label="Cabeza de perfil con el corte elegido"><defs>
<linearGradient id="fade${id}" gradientUnits="userSpaceOnUse" x1="0" y1="80" x2="0" y2="450"><stop class="f0" offset="0" stop-color="#1b1a1c"/><stop class="f1" offset=".4" stop-color="#1b1a1c"/><stop class="f2" offset=".7" stop-color="#1b1a1c" stop-opacity=".3"/><stop class="f3" offset="1" stop-color="#1b1a1c" stop-opacity=".1"/></linearGradient></defs>
<path class="capa" d="M176 560C178 520 200 500 232 488L372 462C420 480 462 510 476 560Z"/>
<path class="piel" d="${CRANEO}L376 486C340 516 270 520 226 500C228 484 228 470 226 456C200 466 172 470 152 462C132 454 128 438 132 424C124 416 124 408 130 402C122 398 122 390 128 384C120 378 118 370 124 362C112 360 100 354 98 344C98 332 122 300 128 280C124 262 132 226 150 196Z"/>
<path class="cuello" d="M226 500C270 520 340 516 376 486L382 508C340 536 262 540 220 520Z"/>
<path class="sombra-piel" d="M226 456C262 444 286 424 300 396C300 440 280 480 227 486Z"/>
<g class="barbas">
<path data-barba="perfilada" class="pelo" opacity=".62" d="M240 390L268 390C268 420 250 446 222 458C200 466 172 471 152 463C136 456 130 444 132 430C142 424 152 428 156 436C176 444 214 436 230 416C238 406 240 398 240 390ZM124 362C136 356 156 362 164 382C152 380 138 382 128 384C122 378 119 370 124 362Z"/>
<path data-barba="corta" class="pelo ver" opacity=".86" d="M238 372L270 372C274 414 256 448 224 460C200 470 170 478 148 468C130 458 126 442 130 424C140 418 150 416 158 404C150 394 138 392 128 392L124 362C140 354 166 362 178 384C206 392 232 392 238 372Z"/>
<path data-barba="larga" class="pelo" d="M236 366L270 366C280 420 262 470 230 500C204 526 164 532 140 512C122 494 120 452 130 424C140 418 150 416 158 404C150 394 138 392 126 392L122 362C140 352 168 360 180 382C206 390 230 388 236 366Z"/>
</g>
<path class="lados" d="${LADOS}" fill="url(#fade${id})"/>
<g class="oreja"><path class="piel" d="M278 306C292 284 324 292 324 322C324 344 308 352 304 372C298 388 278 384 278 366Z"/><path class="raya" d="M290 316C300 304 314 312 312 326C310 338 298 340 298 354"/></g>
<g class="arribas">
<path data-arriba="rapado" class="pelo" opacity=".55" d="M152 192C166 128 220 90 286 90C346 90 392 124 406 176C360 160 300 158 250 168C214 176 184 192 176 214Q166 200 152 192Z"/>
<path data-arriba="corto" class="pelo" d="M146 196C146 126 206 70 288 72C354 72 402 112 405 178C364 166 300 164 252 174C216 182 190 200 184 224Q168 204 146 196Z"/>
<path data-arriba="medio" class="pelo ver" d="M136 190C112 142 136 84 196 60C262 34 344 44 386 92C402 114 408 146 407 180C364 168 304 166 256 176C218 184 192 202 186 226Q166 202 136 190Z"/>
<path data-arriba="largo" class="pelo" d="M146 194C124 142 150 78 214 52C290 24 374 46 408 106C436 156 440 232 424 300C408 296 400 262 396 232C384 204 330 186 262 186C222 190 196 204 188 228Q168 204 146 194Z"/>
<g class="mechones ver" data-mechon="medio"><path d="M160 172C176 122 236 86 320 84M178 188C204 142 270 116 366 120M150 140C166 104 206 78 256 70"/></g>
<g class="mechones" data-mechon="largo"><path d="M168 176C190 112 270 74 352 96C396 112 412 170 414 236M190 192C222 142 300 116 362 138C390 152 402 190 404 236"/></g>
<g class="mechones" data-mechon="corto"><path d="M176 168l8-26M206 138l12-24M242 120l12-24M282 112l10-24M324 114l6-24M364 130l2-24"/></g>
</g>
<path class="raya" d="M150 270Q168 260 184 268M160 286Q170 282 180 288M130 402Q142 402 152 398M112 350Q120 344 126 350"/>
</svg>`;

/* ---------- Plano ---------- */
export const plano = () => `<svg class="plano" viewBox="0 0 ${P.W} ${P.H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><path class="m-verde" d="${P.verde}"/><path class="m-casa" d="${P.casa}"/><path class="m-senda" d="${P.senda}"/><path class="m-borde" d="${P.calle}"/><path class="m-calle" d="${P.calle}"/><path class="m-grande" d="${P.grande}"/>
<g class="m-nombre"><text transform="translate(511 262)">Felipe Solano Antelo</text><text transform="translate(125 268) rotate(33)">Avda. Eduardo Guitián</text><text transform="translate(492 73) rotate(-34)">Layna Serrano</text></g>
<g transform="translate(${P.W / 2} ${P.H / 2})"><path class="az" d="M-58 -78H50L58 -70V-32Q24 -40 10 -36L0 -10L-10 -36Q-24 -40 -58 -32Z"/><path class="bl" transform="translate(-24 -72)" d="M7 4h9v14q0 8-9 8-8 0-9-7l5-1q1 3 3.500 3 3 0 3-4V8h-2.500zM22 4h8q8 0 8 6 0 3-3 4 4 1 4 5 0 6-8 6h-9zm5 4v4h3q3 0 3-2t-3-2zm0 8v5h3q4 0 4-2.500t-4-2.500z"/><circle class="ro" r="8" stroke="#fff" stroke-width="3"/></g></svg>`;
