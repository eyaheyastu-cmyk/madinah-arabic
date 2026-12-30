"""The map of the Sirah section, made once.
   Coast, rivers and lakes between Egypt and Oman: Natural Earth (public domain, naturalearthdata.com) -> content/sirah/map.json
   Mountains: heights measured from space, from the open "Terrain Tiles" on AWS (SRTM and GMTED2010: USGS and NASA; ETOPO1: NOAA)
   -> pictures/sirah/map/NAME-day.webp and NAME-night.webp, the whole area once and the parts where most happened again, finer.

    python3 build/map.py FOLDER     with ne_10m_land, ne_10m_minor_islands, ne_10m_rivers_lake_centerlines, ne_10m_lakes (.geojson);
                                    the heights are fetched into FOLDER/terrain

A place is drawn at x = (longitude - 26) * 91.35, y = (38.5 - latitude) * 100, so 100 units are 111 km in both directions."""
import json, math, os, subprocess, sys

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W, E, N, S = 26, 60, 38.5, 11
KX, KY = 91.35, 100
xy = lambda p: ((p[0] - W) * KX, (N - p[1]) * KY)


def clip(ring):
    """Sutherland-Hodgman against the frame, a little larger than the picture"""
    m = .3
    for inside, cross in (
            (lambda p: p[0] >= W - m, lambda a, b: (W - m, a[1] + (b[1] - a[1]) * (W - m - a[0]) / (b[0] - a[0]))),
            (lambda p: p[0] <= E + m, lambda a, b: (E + m, a[1] + (b[1] - a[1]) * (E + m - a[0]) / (b[0] - a[0]))),
            (lambda p: p[1] >= S - m, lambda a, b: (a[0] + (b[0] - a[0]) * (S - m - a[1]) / (b[1] - a[1]), S - m)),
            (lambda p: p[1] <= N + m, lambda a, b: (a[0] + (b[0] - a[0]) * (N + m - a[1]) / (b[1] - a[1]), N + m))):
        out = []
        for a, b in zip(ring[-1:] + ring[:-1], ring):
            if inside(b):
                if not inside(a): out.append(cross(a, b))
                out.append(b)
            elif inside(a): out.append(cross(a, b))
        ring = out
        if not ring: break
    return ring


def thin(p, tol):
    """Douglas-Peucker"""
    if len(p) < 3: return p
    keep, stack = {0, len(p) - 1}, [(0, len(p) - 1)]
    while stack:
        a, b = stack.pop()
        (x1, y1), (x2, y2) = p[a], p[b]
        dx, dy = x2 - x1, y2 - y1
        n = math.hypot(dx, dy)
        far, at = tol, None
        for i in range(a + 1, b):
            x, y = p[i]
            d = abs(dy * (x - x1) - dx * (y - y1)) / n if n else math.hypot(x - x1, y - y1)
            if d > far: far, at = d, i
        if at: keep.add(at); stack += [(a, at), (at, b)]
    return [p[i] for i in sorted(keep)]


def line(p, close):
    """A path with relative steps in tenths of a unit, which is shorter"""
    q = [(round(x), round(y)) for x, y in p]
    out, (x, y) = [f'M{q[0][0]} {q[0][1]}l'], q[0]
    for a, b in q[1:]:
        if (a, b) != (x, y): out.append(f'{a - x} {b - y}'); x, y = a, b
    return (out[0] + ' '.join(out[1:]) + ('z' if close else '')).replace(' -', '-')


def shapes(name):
    for f in json.load(open(os.path.join(sys.argv[1], name + '.geojson')))['features']:
        g = f['geometry']
        if g: yield from ([(f['properties'], c) for c in g['coordinates']] if g['type'].startswith('Multi') else [(f['properties'], g['coordinates'])])


def area(p): return abs(sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(p, p[1:] + p[:1]))) / 2


def main():
    land, lake, river = [], [], []
    for name in ('ne_10m_land', 'ne_10m_minor_islands'):
        for _, poly in shapes(name):
            for i, ring in enumerate(poly):
                r = clip([tuple(p[:2]) for p in ring[:-1]])
                if len(r) < 3: continue
                p = thin([xy(q) for q in r], 1.1)
                if area(p) > 14: land.append((area(p), p))
    land.sort(key=lambda x: -x[0])
    for prop, poly in shapes('ne_10m_lakes'):
        r = clip([tuple(p[:2]) for p in poly[0][:-1]])
        if len(r) < 3: continue
        p = thin([xy(q) for q in r], 1.1)
        if area(p) > 60: lake.append(p)
    for prop, l in shapes('ne_10m_rivers_lake_centerlines'):
        if prop.get('scalerank', 9) > 6: continue
        part = []
        for q in l + [None]:
            if q and W - .3 <= q[0] <= E + .3 and S - .3 <= q[1] <= N + .3: part.append(xy(q))
            else:
                if len(part) > 5: river.append(thin(part, 1.2))
                part = []
    path = {'land': ''.join(line(p, 1) for _, p in land), 'lake': ''.join(line(p, 1) for p in lake), 'river': ''.join(line(p, 0) for p in river)}
    json.dump(path, open(os.path.join(HERE, 'content/sirah/map.json'), 'w'), separators=(',', ':'))
    print({k: f'{len(v) / 1024:.1f} KB' for k, v in path.items()}, len(land), 'pieces of land')


# name: west, east, south, north, units a pixel shows, zoom of the tiles, how much the heights are raised, width of the soft edge
RELIEF = {
    'all': (W, E, S, N, 2.0, 7, 15, 0),
    'hijaz': (35.0, 43.2, 19.7, 29.1, .76, 9, 7, 60),
    'makkah': (39.4, 40.6, 21.0, 21.75, .092, 11, 2.6, 90),
    'madinah': (39.36, 39.9, 24.26, 24.74, .046, 12, 2.4, 110),
}
DAY = [(0, (.95, .905, .795)), (400, (.932, .868, .725)), (1000, (.905, .812, .635)), (1800, (.858, .738, .54)), (3000, (.79, .655, .465))]
NIGHT = [(0, (.215, .19, .145)), (400, (.255, .22, .16)), (1000, (.31, .257, .178)), (1800, (.37, .296, .194)), (3000, (.44, .343, .222))]


def heights(w, e, s, n, z, shape):
    """metres above the sea on a grid of our map, from tiles in the projection of the web"""
    k, folder = 2 ** z, os.path.join(sys.argv[1], 'terrain')
    os.makedirs(folder, exist_ok=True)
    col = (np.linspace(w, e, shape[1]) + 180) / 360 * k * 256
    row = (1 - np.arcsinh(np.tan(np.radians(np.linspace(n, s, shape[0])))) / math.pi) / 2 * k * 256
    x0, x1, y0, y1 = int(col[0] / 256), int((col[-1] + 1) / 256), int(row[0] / 256), int((row[-1] + 1) / 256)
    tiles = [(i, j, os.path.join(folder, f'{z}-{i}-{j}.png')) for i in range(x0, x1 + 1) for j in range(y0, y1 + 1)]
    want = ''.join(f'url = "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{i}/{j}.png"\noutput = "{f}"\n' for i, j, f in tiles if not os.path.exists(f))
    if want: subprocess.run(['curl', '-Z', '--parallel-max', '8', '-sS', '--fail', '--retry', '3', '-K', '-'], input=want.encode(), check=True)
    a = np.zeros(((y1 - y0 + 1) * 256, (x1 - x0 + 1) * 256))
    for i, j, f in tiles:
        t = np.asarray(Image.open(f).convert('RGB'), float)
        a[(j - y0) * 256:(j - y0 + 1) * 256, (i - x0) * 256:(i - x0 + 1) * 256] = t[..., 0] * 256 + t[..., 1] + t[..., 2] / 256 - 32768
    col, row = col - x0 * 256 - .5, row - y0 * 256 - .5
    c, r = np.clip(col.astype(int), 0, a.shape[1] - 2), np.clip(row.astype(int), 0, a.shape[0] - 2)
    u, v = np.clip(col - c, 0, 1)[None], np.clip(row - r, 0, 1)[:, None]
    at = lambda i, j: a[np.ix_(r + i, c + j)]
    return np.maximum(0, (at(0, 0) * (1 - u) + at(0, 1) * u) * (1 - v) + (at(1, 0) * (1 - u) + at(1, 1) * u) * v)


def soft(a, r):
    g = np.exp(-(np.arange(-3 * r, 3 * r + 1) / r) ** 2 / 2)
    g /= g.sum()
    for _ in (0, 1):
        a = np.apply_along_axis(lambda v: np.convolve(np.pad(v, 3 * r, mode='edge'), g, 'valid'), 0, a).T
    return a


def light(h, cell, raised):
    """how much brighter (above 0) or darker each spot is than flat ground, with the light from the north-west and a little from its sides"""
    dy, dx = np.gradient(h * raised, cell)
    n = np.sqrt(dx * dx + dy * dy + 1)
    total = 0
    for az, share in ((315, .55), (270, .2), (0, .25)):
        t = math.radians(az)
        total += share * ((-dx * math.sin(t) + dy * math.cos(t)) * .72 + .69) / n
    return total - .69


def relief(name):
    w, e, s, n, unit, z, raised, edge = RELIEF[name]
    size = round((e - w) * KX / unit), round((n - s) * KY / unit)
    h = heights(w, e, s, n, z, (size[1] * 2, size[0] * 2))
    cell = unit / 2 * 1110
    d = .72 * light(h, cell, raised) + .45 * light(soft(h, 5), cell, raised * 1.6)
    said = []
    for look, ramp, dark, bright in (('day', DAY, .95, .5), ('night', NIGHT, 1.15, 1.5)):
        x = np.stack([np.interp(h, [r[0] for r in ramp], [r[1][i] for r in ramp]) for i in range(3)], 2)
        t = d[..., None]
        x = np.where(t < 0, x * (1 + t * dark * np.array([.92, 1, 1.12])), x + (np.minimum(1, x * 1.9) - x) * np.minimum(1, t * bright * 2))
        im = Image.fromarray((np.clip(x, 0, 1) * 255).astype('uint8')).resize(size, Image.LANCZOS)
        if edge:                                                              # it fades into the coarser picture below it
            q = lambda k: np.minimum(1, np.minimum(np.arange(k), np.arange(k)[::-1]) / edge)
            a = np.minimum.outer(q(size[1]), q(size[0]))
            im.putalpha(Image.fromarray((255 * a * a * (3 - 2 * a)).astype('uint8')))
        f = os.path.join(HERE, f'pictures/sirah/map/{name}-{look}.webp')
        os.makedirs(os.path.dirname(f), exist_ok=True)
        im.save(f, quality=58 if look == 'day' else 62, alpha_quality=60, method=6)
        said.append(f'{os.path.getsize(f) >> 10} KB')
    print(name, size, *said)


for k in sys.argv[2:] or [main, *RELIEF]: k() if callable(k) else relief(k)
