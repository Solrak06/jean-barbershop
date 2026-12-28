"""Dibuja el plano del barrio con datos de OpenStreetMap (ODbL). python fuente/plano.py <respuesta de Overpass.json> -> fuente/plano.svg.txt"""
import json, math, sys
from pathlib import Path
LAT, LON, W, H, M = 40.62263, -3.16237, 640, 460, 1.02  # px por metro
d = json.load(open(sys.argv[1], encoding='utf8'))['elements']
xy = lambda p: (W / 2 + (p['lon'] - LON) * 111320 * math.cos(math.radians(LAT)) * M, H / 2 - (p['lat'] - LAT) * 110574 * M)
def simple(ps, tol):
    if len(ps) < 3: return ps
    a, b = ps[0], ps[-1]; n = math.dist(a, b) or 1
    ds = [abs((b[0] - a[0]) * (a[1] - p[1]) - (a[0] - p[0]) * (b[1] - a[1])) / n if a != b else math.dist(a, p) for p in ps[1:-1]]
    m = max(range(len(ds)), key=ds.__getitem__)
    return [a, b] if ds[m] < tol else simple(ps[:m + 2], tol)[:-1] + simple(ps[m + 1:], tol)
dentro = lambda ps: any(-20 < x < W + 20 and -20 < y < H + 20 for x, y in ps)
tr = lambda ps, z='': 'M' + 'L'.join(f'{x:.0f} {y:.0f}' for x, y in ps) + z
capas = {'verde': [], 'casa': [], 'senda': [], 'calle': [], 'grande': []}; nombres = {}
for w in d:
    t = w.get('tags', {}); ps = [xy(p) for p in w['geometry']]
    if not dentro(ps): continue
    h = t.get('highway')
    if t.get('building'): capas['casa'].append(tr(simple(ps, .8), 'z'))
    elif not h: capas['verde'].append(tr(simple(ps, 1), 'z'))
    else:
        k = 'grande' if h in ('primary', 'secondary', 'tertiary', 'trunk', 'primary_link', 'secondary_link') else 'calle' if h in ('residential', 'living_street', 'unclassified', 'service', 'pedestrian') else 'senda'
        if h == 'service' or k == 'senda': capas['senda'].append(tr(simple(ps, 1)))
        else:
            capas[k].append(tr(simple(ps, .8)))
        if t.get('name') and k != 'senda' and h != 'service': nombres.setdefault(t['name'], []).append(ps)
print({k: len(v) for k, v in capas.items()})
def tramo(partes):
    best = None
    for ps in partes:
        for a, b in zip(ps, ps[1:]):
            c = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
            if 70 < c[0] < W - 70 and 30 < c[1] < H - 30:
                L = math.dist(a, b)
                if best is None or L > best[0]: best = (L, c, a, b)
    return best
for n, p in sorted(nombres.items(), key=lambda x: -(tramo(x[1]) or [0])[0]): t = tramo(p); print(n, t and (round(t[0]), [round(v) for v in t[1]], round(math.degrees(math.atan2(t[3][1] - t[2][1], t[3][0] - t[2][0])))))
json.dump({'W': W, 'H': H, **{k: ''.join(v) for k, v in capas.items()}}, open(Path(__file__).parent / 'plano.json', 'w'))
