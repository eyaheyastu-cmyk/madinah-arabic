"""Cuts each font down to the characters the site really uses, and writes build/out/fonts.json for the style sheet."""
import json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor

from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
at = lambda *p: os.path.join(ROOT, *p)
read = lambda *p: open(at(*p), encoding='utf-8').read()

text = read('build/out/data.json') + ''.join(read('build/out/q', f'{c}.txt') for c in ('ar', 'lat', 'bn', 'en', 'id', 'tr', 'fr', 'es', 'sv'))
for d, _, fs in [*os.walk(at('src')), *os.walk(at('build/out/sirah'))]:
    text += ''.join(read(d, f) for f in fs if f.endswith(('.js', '.html', '.json')))
chars = set(text) | set('০১২৩৪৫৬৭৮৯।‘’“”…') | set(map(chr, range(0x20, 0x7f)))

BENGALI, LATIN, EXTRA = 'U+964-965,U+980-9FF,U+200C-200D,U+25CC', 'U+20-FF,U+2010-201F,U+2026', 'U+100-17F,U+1E00-1EFF,U+2B0-2FF'
ARABIC = 'U+600-6FF'
# family, file, weights, range, and for a few files the only text they are for
FONTS = [
    ('Commissioner', 'commissioner/commissioner-latin-wght-normal', '400 700', LATIN),
    ('Commissioner', 'commissioner/commissioner-latin-ext-wght-normal', '400 700', EXTRA),
    ('Alegreya', 'alegreya/alegreya-latin-wght-normal', '700 800', LATIN),
    ('Alegreya', 'alegreya/alegreya-latin-ext-wght-normal', '700 800', EXTRA),
    ('Amiri', 'amiri/amiri-arabic-400-normal', '400', ARABIC + ',U+FDFA'),
    ('Quran', 'scheherazade-new/scheherazade-new-arabic-400-normal', '400', ARABIC + ',U+FD3E-FD3F'),
    ('NSn', 'noto-sans-bengali/noto-sans-bengali-bengali-400-normal', '400', BENGALI),
    ('NSn', 'noto-sans-bengali/noto-sans-bengali-bengali-600-normal', '600', BENGALI),
    ('NSB', 'noto-serif-bengali/noto-serif-bengali-bengali-700-normal', '700', BENGALI),
    # the few Bangla words on English pages: a whole Bangla font would be too much for them
    ('Names', 'noto-sans-bengali/noto-sans-bengali-bengali-600-normal', '600', BENGALI, 'বাংলা এই সাইট বাংলায়ও আছে। বাংলায় দেখুন'),
    # Urdu, for readers whose device has no Nastaliq font
    ('Urdu', 'scheherazade-new/scheherazade-new-arabic-400-normal', '400', ARABIC, 'اردو' + ''.join(sorted(set(read('build/out/q/ur.txt'))))),
]


def upright_digits(f):
    """Alegreya's usual digits are old-style: "60" looks like "6o". Its full-height ones become the usual ones."""
    gsub = f['GSUB'].table
    full = {}
    for r in gsub.FeatureList.FeatureRecord:
        if r.FeatureTag == 'lnum':
            for i in r.Feature.LookupListIndex:
                for s in gsub.LookupList.Lookup[i].SubTable: full.update(getattr(s, 'ExtSubTable', s).mapping)
    for t in f['cmap'].tables:
        for c in range(0x30, 0x3a):
            if c in t.cmap: t.cmap[c] = full.get(t.cmap[c], t.cmap[c])


def cut(i):
    family, path, weight, span, *only = FONTS[i]
    out = at(f'build/out/fonts/f{i}.woff2')
    src = at(f'vendor/fonts/{path}.woff2')
    want = at(f'build/out/fonts/f{i}.txt')
    open(want, 'w', encoding='utf-8').write(only[0] if only else ''.join(sorted(chars)))
    if ' ' in weight:                                           # a variable font: keep only the weights we use
        f = TTFont(src, recalcTimestamp=False)                  # no new date inside, so an unchanged font keeps its file name
        f = instantiateVariableFont(f, {'wght': tuple(map(int, weight.split()))})
        if family == 'Alegreya': upright_digits(f)
        src = at(f'build/out/fonts/v{i}.ttf')
        f.flavor = None
        f.save(src)
    subprocess.run([sys.executable, '-m', 'fontTools.subset', src, f'--text-file={want}', '--layout-features=*', '--flavor=woff2', '--no-hinting', f'--output-file={out}'], check=True)
    return dict(family=family, weight=weight, range=span, file=f'f{i}.woff2', size=os.path.getsize(out))


if __name__ == '__main__':
    os.makedirs(at('build/out/fonts'), exist_ok=True)
    with ThreadPoolExecutor(4) as pool: made = list(pool.map(cut, range(len(FONTS))))
    for f in os.listdir(at('build/out/fonts')):
        if not f.endswith('.woff2'): os.remove(at('build/out/fonts', f))
    json.dump(made, open(at('build/out/fonts.json'), 'w'), indent=1)
    print('fonts:', ', '.join(f"{x['family']} {x['weight']} {x['size'] // 1024} KB" for x in made))
