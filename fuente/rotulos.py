"""Dibuja los rótulos de la web: la palabra se deforma para seguir el arco de la chapa, como en el rótulo de la barbería.
   python fuente/rotulos.py <carpeta con bigsh.ttf, graduate.ttf y yellowtail.ttf>   -> fuente/rotulos.json
   Las letras (SIL OFL y Apache 2.0) solo se usan para sacar los trazados."""
import json, math, sys
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.recordingPen import DecomposingRecordingPen

F = Path(sys.argv[1]); AQUI = Path(__file__).parent
gorda = instantiateVariableFont(TTFont(F / 'bigsh.ttf'), {'wght': 900, 'opsz': 72})
univ, script = TTFont(F / 'graduate.ttf'), TTFont(F / 'yellowtail.ttf')


def sin_quiebros(v):
    """Quita los vértices entre dos rectas casi alineadas (la A y la V los traen): a este tamaño se ven como un quiebro."""
    out = []
    for i, (op, a) in enumerate(v):
        if op == 'lineTo' and out and i + 1 < len(v) and v[i + 1][0] == 'lineTo' and out[-1][0] in ('lineTo', 'moveTo'):
            p, q, r = out[-1][1][0], a[0], v[i + 1][1][0]
            g = abs(math.degrees(math.atan2(q[1] - p[1], q[0] - p[0]) - math.atan2(r[1] - q[1], r[0] - q[0]))) % 360
            if min(g, 360 - g) < 4: continue
        out.append((op, a))
    return out


def contornos(fuente, texto, tracking=0, espacio=None):
    """Contornos en puntos sueltos (curvas troceadas), con x desde 0 y la y hacia arriba."""
    gs, cmap, hmtx = fuente.getGlyphSet(), fuente.getBestCmap(), fuente['hmtx']
    x, out = 0, []
    for ch in texto:
        if ch == ' ' and espacio: x += espacio; continue
        g = cmap[ord(ch)]; pen = DecomposingRecordingPen(gs); gs[g].draw(pen); act = []
        for op, a in sin_quiebros(pen.value):
            if op == 'moveTo': act = [a[0]]
            elif op == 'lineTo':
                p, q = act[-1], a[0]; n = max(1, int(math.dist(p, q) / 60))
                act += [(p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n) for i in range(1, n + 1)]
            elif op == 'qCurveTo':
                pts = list(a); p = act[-1]
                for i in range(len(pts) - 1):
                    c = pts[i]; q = pts[i + 1] if i == len(pts) - 2 else ((c[0] + pts[i + 1][0]) / 2, (c[1] + pts[i + 1][1]) / 2)
                    for k in range(1, 6):
                        t = k / 5; act.append(tuple((1 - t) ** 2 * p[j] + 2 * t * (1 - t) * c[j] + t * t * q[j] for j in (0, 1)))
                    p = q
            elif op == 'curveTo':
                p = act[-1]; c, d, q = a
                for k in range(1, 8):
                    t = k / 7; act.append(tuple((1 - t) ** 3 * p[j] + 3 * t * (1 - t) ** 2 * c[j] + 3 * t * t * (1 - t) * d[j] + t ** 3 * q[j] for j in (0, 1)))
            elif op in ('closePath', 'endPath'): out.append([(px + x, py) for px, py in act])
        x += hmtx[g][0] + tracking
    x0 = min(p[0] for c in out for p in c)
    return [[(a - x0, b) for a, b in c] for c in out]


def caja(cs):
    xs = [p[0] for c in cs for p in c]; ys = [p[1] for c in cs for p in c]
    return min(xs), min(ys), max(xs), max(ys)


def trazo(cs):
    return ''.join('M' + 'L'.join(f'{x:.1f} {y:.1f}' for x, y in c) + 'Z' for c in cs).replace('.0 ', ' ').replace('.0L', 'L').replace('.0Z', 'Z')


def recta(fuente, texto, x, y, alto, giro=0, tracking=0):
    """Palabra sin deformar: esquina superior izquierda en (x, y) y altura pedida."""
    cs = contornos(fuente, texto, tracking); x0, y0, x1, y1 = caja(cs); e = alto / (y1 - y0); r = math.radians(giro)
    f = lambda a, b: ((a - x0) * e, (y1 - b) * e)
    return trazo([[(x + u * math.cos(r) - v * math.sin(r), y + u * math.sin(r) + v * math.cos(r)) for u, v in (f(*p) for p in c)] for c in cs])


def rotulo(texto, W, arriba, lado, centro, margen, chaflan, aire):
    """Chapa con la esquina derecha cortada y la base en arco; dentro, la palabra que crece hacia los lados."""
    k = lambda x: ((x - W / 2) / (W / 2)) ** 2
    base = lambda x: centro + (lado - centro) * k(x)
    cs = contornos(gorda, texto, 24, 190); x0, _, x1, _ = caja(cs)
    alto = gorda['OS/2'].sCapHeight
    def f(a, b):
        x = margen + (a - x0) / (x1 - x0) * (W - 2 * margen); t = 1 - b / alto; y0 = arriba + aire
        return x, y0 + t * (base(x) - aire - y0)
    arco = 2 * centro - lado
    chapa = f'M0 {arriba}H{W - chaflan}L{W} {arriba + chaflan * .8:.0f}V{lado}Q{W / 2:.0f} {arco:.0f} 0 {lado}Z'
    return {'W': W, 'chapa': chapa, 'palabra': trazo([[f(*p) for p in c] for c in cs]), 'centro': centro, 'lado': lado}


out = {}
for clave, texto in {'servicios': 'SERVICIOS', 'cita': 'PEDIR CITA', 'local': 'EL LOCAL', 'error': 'NO EXISTE'}.items():
    out[clave] = {'ancho': rotulo(texto, 1400, 0, 270, 216, 44, 44, 34), 'movil': rotulo(texto, 390, 0, 146, 122, 16, 18, 16)}
a = rotulo('BARBER', 1400, 50, 446, 366, 44, 48, 46)
a.update(jean=recta(univ, 'JEAN', 44, 0, 84, 0, 60), shop=recta(script, 'Shop', 1010, 330, 176, -14), sello=[640, 60, 52], poste=[700, 362, 176, 132], H=500)
m = rotulo('BARBER', 390, 26, 226, 192, 14, 20, 24)
m.update(jean=recta(univ, 'JEAN', 14, 0, 42, 0, 60), shop=recta(script, 'Shop', 238, 176, 84, -14), sello=[196, 32, 25], poste=[195, 190, 78, 62], H=258)
out['inicio'] = {'ancho': a, 'movil': m}
(AQUI / 'rotulos.json').write_text(json.dumps(out), encoding='utf8')
print({k: len(json.dumps(v)) for k, v in out.items()})
