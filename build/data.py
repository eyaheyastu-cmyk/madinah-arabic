"""Reads everything in content/ and writes build/out/data.json: lessons, letters, surahs, prayers, the 125 words, pages.

Short names, because this ends up in every visitor's download:
  a Arabic, b Bangla, e English, t pronunciation in Bangla letters, l pronunciation in Latin letters,
  i picture, r verse ("2:255"), w words of a verse, h which of them to colour, o 1 when only part of a verse is quoted,
  n / ne a note in Bangla / English.
"""
import json, os, re, sys, unicodedata

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bangla import tr
from latin import rom
from quran import KEYS, SURAHS, arabic, at, bare, find, translation, verse_words, words

lines = lambda p: [x.rstrip('\n') for x in open(at('content', p)) if x.strip()]
strip = lambda s: re.sub(r'[\[\]]', '', s)

BN, EN = translation('bn'), translation('en')
key = lambda r: tuple(map(int, r.split('-')[0].split(':')))
# square brackets mark highlights in our own texts, so the translators' brackets travel as entities
safe = lambda t: t.replace('[', '&#91;').replace(']', '&#93;')
bn_of, en_of = (lambda r: safe(BN[key(r)])), (lambda r: safe(EN[key(r)]))

# ---------- pictures ----------
PIC = dict(x.split('=') for x in lines('picture-names.txt'))
PIC.update(fig='', sitting='person+chair', hankies='', openquran='open-book+sparkles', brokenleg='face-with-head-bandage', guard='man+door')
PIC.setdefault('sc3', '')
pic = lambda n: PIC.get(n, n)

# ---------- pronunciation ----------
WA = ('وَسِيط', 'وَعَدَ', 'وَلَجَ', 'وَقَعَ', 'وَقَى', 'وَلَدَ', 'وُلِدَ', 'وَثَنٌ', 'وَدَاعٌ', 'وَاصَلَ', 'وَصْفَةٌ', 'وَثِقَ')


def say_bn(a):
    """tr() with its few known slips put right: a first wāw that belongs to the word is not "and" """
    t = tr(a).replace('ওয়া-রা', 'ওয়ারা')
    if a.startswith('وَيْلٌ'): t = t.replace('ওয়া-লুন', 'ওয়াইলুন')
    if a.startswith(WA) or 'وَفَّق' in a: t = t.replace('ওয়া-', 'ওয়া')
    return t


say_en = lambda a: rom(strip(a))


# ---------- lessons ----------
# english.json holds the English of texts that are written in Bangla only: notes, table cells, questions
MORE = json.load(open(at('content/english.json')))


def split_pairs(kind, s):
    """"বাংলা‖English" inside a field: keep the Bangla, remember the English"""
    out = []
    for i, field in enumerate([s] if kind == 'N' else s.split('|')):
        option = kind == 'P' and i == 1
        parts = []
        for x in field.split(';') if option else [field]:
            if '‖' in x:
                x, e = (t.strip() for t in x.split('‖'))
                MORE['o' if option else 'x' if kind == 'P' and i == 3 else kind][x] = e
            parts.append(x)
        out.append(';'.join(parts))
    return '|'.join(out)


L = []
for book in range(1, 9):
    for ln in lines(f'lessons/book-{book}.txt'):
        k, s = ln[0], ln[2:]
        if '‖' in s: s = split_pairs(k, s)
        f = [x.strip() for x in s.split('|')]
        if k == '#':
            l = dict(bk=book, no=int(f[0]), a=f[1], b=f[2], e=f[3], pg=f[4], im=pic(f[5]), sc=pic(f[6]) if len(f) > 6 else '',
                     v=[], r=[], d=[], q=[], p=[], w=[])
            L.append(l)
            continue
        rules = l['r']
        if k == '>': l['i'], l['ie'] = f
        elif k == 'V':
            a, b, e, i, p = f
            l['v'].append(dict(a=a, b=b, e=e, i=pic(i), p=p, t=say_bn(a), l=say_en(a)))
        elif k == 'R': rules.append(dict(b=f[0], e=f[1], x=[]))
        elif k == 'N': rules[-1]['x'].append(dict(k='N', b=s, e=MORE['N'][s]))
        elif k == 'T': rules[-1]['x'].append(dict(k='T', b=s, e=''))
        elif k == 't':
            assert rules[-1]['x'][-1]['k'] == 'T' and not rules[-1]['x'][-1]['e'], ln
            rules[-1]['x'][-1]['e'] = s
        elif k == 'X':
            a, b, e = f
            rules[-1]['x'].append(dict(k='X', a=a, b=b, e=e, t=say_bn(a), l=say_en(a)))
        elif k == 'B':
            x, row = rules[-1]['x'], [MORE['B'].get(c, '') for c in f]
            if x and x[-1]['k'] == 'B':
                assert len(x[-1]['r'][0]) == len(f), ln
                x[-1]['r'].append(f)
                x[-1]['e'].append(row)
            else: x.append(dict(k='B', r=[f], e=[row]))
        elif k == 'D':
            who, a, b, e = f
            l['d'].append(dict(w=who, a=a, b=b, e=e, t=say_bn(a), l=say_en(a)))
        elif k == 'Q':
            r = f[0]
            if book > 1:                                        # the phrase is written out; book 1 gives word numbers
                w, first, last = find(r, f[1])
                assert first is not None, ln
                hl = [int(x) for x in f[2].split(',')]
                f = f[3:]
            else:
                w, first, last = words(r), int(f[1]), int(f[2])
                assert last < len(w), ln
                hl = [int(x) - first for x in f[3].split(',')]
                f = f[4:]
            b, e, n = f
            whole = len(verse_words(r)) if w[0] == 'بِسْمِ' else len(w)
            l['q'].append(dict(w=w[first:last + 1], h=hl, b=b, e=e, n=n, ne=MORE['Q'].get(n, n), r=r, o=int(last + 1 - first < whole)))
        elif k == 'P':
            o = [x.strip() for x in f[1].split(';')]
            assert len(o) == 3 and int(f[2]) < 3, ln
            l['p'].append(dict(q=f[0], qe=MORE['P'].get(f[0], f[0]), o=o, oe=[MORE['o'].get(x, '') for x in o], c=int(f[2]), x=f[3], xe=MORE['x'].get(f[3], f[3])))
        elif k == 'W': l['w'].append(dict(q=f[0], qe=MORE['W'][f[0]], a=f[1], t=say_bn(f[1]), l=say_en(f[1])))
        else: raise SystemExit('unknown line: ' + ln)
assert len(L) == 123
for l in L:
    for r in l['r']:
        for x in r['x']: assert x['k'] == 'B' or x['e'], x
        for x in r['x']:
            if x['k'] == 'B' and not any(any(row) for row in x['e']): del x['e']

# ---------- more verses ----------
BY = {(l['bk'], l['no']): l for l in L}
for ln in lines('more-verses.txt'):
    k, r, phrase, hl, b, e, n, ne = ln.split('|')
    full = verse_words(r)
    if phrase == '*': p = full
    else:
        w, first, last = find(r, phrase)
        p = w[first:last + 1]
    q = BY[tuple(map(int, k.split('.')))]['q']
    assert not any(x['r'] == r and x['w'] == p for x in q), ln
    q.append(dict(w=p, h=[int(x) for x in hl.split(',')], b=b, e=e, n=n, ne=ne, r=r, o=int(len(p) < len(full))))

# one verse for a lesson word, where the Qur'an has it in the same form
drop, over, note = set(), {}, {}
for ln in lines('word-verse-notes.txt'):
    f = ln.split('|')
    if f[0] == '-': drop |= set(f[1:])
    elif f[0] == '=': over[f[1]] = (f[2], int(f[3]))
    else: note[f[1]] = f[2:]
WORD_VERSE = {a: (f'{k[0]}:{k[1]}', i) for a, _, _, k, i in json.load(open(at('content/word-verses.json'))) if a not in drop}
WORD_VERSE.update(over)
seen = set()
for l in L:
    for v in l['v']:
        if v['a'] not in WORD_VERSE or v['a'] in seen: continue
        seen.add(v['a'])
        r, i = WORD_VERSE[v['a']]
        n, ne = note.get(v['a'], ['', ''])
        v['y'] = dict(w=verse_words(r), h=[i], b=bn_of(r), e=en_of(r), n=n, ne=ne, r=r, o=0)
assert not set(note) - seen and not set(over) - seen

# ---------- short surahs, word by word ----------
SU = []
for ln in lines('surahs-word-by-word.txt'):
    if ln[:2] == 'S ':
        c, n = ln[2:], 0
        s = int(c.split(':')[0])
        part = ':' in c
        SU.append(dict(s=s, k=int(part), b='আয়াতুল কুরসি' if part else SURAHS[s - 1][1], e='Ayat al-Kursi' if part else SURAHS[s - 1][2], y=[]))
        continue
    n += 1
    r = c if part else f'{c}:{n}'
    w, g = verse_words(r), [x.split('=') for x in ln.split('|')]
    assert len(w) == len(g), r
    # the words as they are joined in reading, with the last one as readers stop on it
    lat = rom(' '.join(w), end=True).split()
    if len(lat) != len(w): lat = [rom(x) for x in w]
    SU[-1]['y'].append(dict(w=[[x, *y, z] for x, y, z in zip(w, g, lat)], b=bn_of(r), e=en_of(r), n=key(r)[1]))

# ---------- prayers ----------
letters = lambda t: re.sub('[^\u0621-\u064a ]', '', t).split()
DU = []
for ln in lines('prayers.txt'):
    r, phrase, tb, te, b, e = ln.split('|')
    s, v = r.split(':')
    v = v.split('-')
    if phrase == '*':
        p = sum((verse_words(f'{s}:{x}') for x in range(int(v[0]), int(v[-1]) + 1)), [])
        assert p[0].startswith('ق')
        p = p[1:]                                               # without "he said"
    else:
        w, first, last = find(r, phrase)
        p = w[first:last + 1]
    whole = [x for n in range(int(v[0]), int(v[-1]) + 1) for x in letters(' '.join(verse_words(f'{s}:{n}')))]
    DU.append(dict(w=p, h=[], b=b, e=e, n='', ne='', r=r, o=int(letters(' '.join(p)) != whole), tb=tb, te=te))

# ---------- letters ----------
AL = []
for ln in lines('letters.txt'):
    c, name, sound, arname, en = ln.split('|')
    AL.append([c, name, sound, f'{c} ـ{c}' if c in 'ادذرزو' else f'{c}ـ ـ{c}ـ ـ{c}', arname, en])

# ---------- the 125 words, each with three more short verses that contain it ----------
nfc = lambda x: unicodedata.normalize('NFC', x)
TG, TP = [], []
for ln in lines('words-125.txt'):
    if ln.startswith('G '):
        b, e, i = ln[2:].split('|')
        TG.append(dict(b=b, e=e, i=i))
        continue
    f = ln.split('|')                                           # the pattern itself may contain "|"
    j = next(i for i in range(6, len(f)) if re.fullmatch(r'\d+:\d+', f[i]))
    a, kind, root, count, b, e = f[:6]
    r, phrase, hl, xb, xe = f[j:]
    w, first, last = find(r, phrase)
    assert first is not None, ln
    TP.append(dict(a=a, k=kind, r=root, c=int(count), b=b, e=e, g=len(TG) - 1, t=say_bn(a).replace('ওয়া-', 'ওয়া'), l=say_en(a), rx='|'.join(f[6:j]),
                   y=dict(w=w[first:last + 1], h=[int(x) for x in hl.split(',')], b=xb, e=xe, n='', ne='', r=r, o=int(last + 1 - first < len(verse_words(r))))))
assert len(TP) == 125
VERSES = {f'{s}:{a}': verse_words(f'{s}:{a}') for s, a in KEYS}
PLAIN, EXACT = {}, {}                                           # word -> where it stands, without and with vowels
for r, w in VERSES.items():
    for i, x in enumerate(w):
        PLAIN.setdefault(bare(x), []).append((r, i))
        EXACT.setdefault(nfc(x.replace('\u0670', '')), []).append((r, i))
taken = {q['r'] for l in L for q in l['q']} | {o['y']['r'] for o in TP}
for o in TP:
    p, table = o.pop('rx'), PLAIN
    if p[0] == '~': p, table = nfc(p[1:]), EXACT                # "~": the vowels matter too
    p, H = re.compile(p), {}
    for x, places in table.items():
        if p.fullmatch(x):
            for r, i in places: H.setdefault(r, []).append(i)
    most = 14 if len(H) < 60 else 11
    c = sorted((abs(len(VERSES[r]) - 6) + (key(r)[0] * 7 % 5) * .3, r, sorted(h)) for r, h in H.items()
               if r not in taken and 3 <= len(VERSES[r]) <= most and len(BN[key(r)].replace('\u09bc', '')) <= 130 and len(EN[key(r)]) <= 125)
    o['x'], used = [], set()
    for _, r, h in c:
        if r.split(':')[0] in used: continue                    # three different surahs
        used.add(r.split(':')[0])
        taken.add(r)
        o['x'].append(dict(w=VERSES[r], h=h, b=bn_of(r), e=en_of(r), n='', ne='', r=r, o=0))
        if len(o['x']) == 3: break

# ---------- information pages ----------
PG, page = {}, None
mode = ''
pair = lambda s: [x.strip() for x in s.split(' | ')]
for ln in lines('pages.txt'):
    if ln == '# books': mode, PG['books'] = 'books', []; continue
    if ln.startswith('# '):
        mode = 'page'
        k, tb, te, db, de = pair(ln[2:])
        page = PG[k] = dict(t=[tb, te], d=[db, de], x=[])
        continue
    if mode == 'books':
        if ln.isdigit(): PG['books'].append(dict(d=None, can=[])); continue
        b = PG['books'][-1]
        if ln[0] == 'd': b['d'] = pair(ln[2:])
        else: b['can'].append(pair(ln[2:]))
        continue
    k, s = ln[0], ln[2:]
    if k == 'X': page['x'].append(dict(k='X', b=s.strip())); continue
    b, e = pair(s)
    if k == 'A': page['x'][-1].update(ab=b, ae=e)
    else: page['x'].append(dict(k=k, b=b, e=e))
assert len(PG['books']) == 8 and all(b['d'] and len(b['can']) > 1 for b in PG['books'])

# ---------- translations of the Qur'an ----------
ML = []
for ln in lines('translations.txt'):
    c, native, b, e, by, by_bn = ln.split('|')
    ML.append(dict(c=c, n=native, b=b, e=e, w=by, wb=by_bn, v=translation(c)[54, 17]))
ML[0]['ar'] = arabic(54, 17)

QN = [[bn, en, n, ar, int(p == 'medinan'), mbn, men] for _, bn, en, ar, n, p, mbn, men in SURAHS]
UI = [x for ln in lines('picture-extra.txt') for x in ln.split()]
DATA = dict(L=L, AL=AL, SU=SU, DU=DU, TP=TP, TG=TG, QN=QN, QW=sum(map(len, VERSES.values())), PG=PG, ML=ML)
# the Latin reading of every quoted verse
for q in [q for l in L for q in l['q'] + [v['y'] for v in l['v'] if 'y' in v]] + [q for o in TP for q in [o['y'], *o['x']]] + DU:
    q['l'] = rom(' '.join(q['w']), end=True)

IMGS = {x for s in [v['i'] for l in L for v in l['v']] + [l['im'] for l in L] + [l['sc'] for l in L] + [g['i'] for g in TG] + UI for x in s.split('+')} - {''}
for n in IMGS: assert os.path.exists(at(f'pictures/{n}.webp')), n

if __name__ == '__main__':
    os.makedirs(at('build/out/q'), exist_ok=True)
    out = lambda p, t: open(at('build/out', p), 'w').write(t)
    out('data.json', json.dumps(DATA, ensure_ascii=False, separators=(',', ':')))
    out('pictures.json', json.dumps(sorted(IMGS)))
    out('q/ar.txt', '\n'.join(arabic(*k) for k in KEYS))
    out('q/lat.txt', '\n'.join(rom(arabic(*k), end=True) for k in KEYS))
    for m in ML:
        text = translation(m['c'])
        out(f"q/{m['c']}.txt", '\n'.join(text[k] for k in KEYS))
    verses = sum(len(l['q']) + sum('y' in v for v in l['v']) for l in L) + sum(len(s['y']) for s in SU) + len(DU) + sum(1 + len(o['x']) for o in TP)
    print(f'{len(L)} lessons, {len({v["a"] for l in L for v in l["v"]})} words, {len(SU)} surahs word by word, {len(DU)} prayers, {verses} verses quoted, {len(IMGS)} pictures')
