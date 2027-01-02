"""The Sirah section: content/sirah/*.txt -> build/out/sirah/index.json (what every page of the section needs: chapters, people,
places, timeline, photos, words) and one file of texts for every chapter. With books/ (see books.py) also the complete books, cut
into pieces of a size that loads quickly. BOOKS=0 leaves the complete books out."""
import json, os, re, shutil

from PIL import Image

import topics
import two
from quran import SIMPLE, arabic, translation

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
at = lambda p: os.path.join(HERE, p)
rows = lambda n: [l for l in open(at(f'content/sirah/{n}.txt'), encoding='utf-8').read().split('\n') if l and l[0] != '#']
cut = lambda l: [x.strip() for x in l.split(' | ')]
OUT = at('build/out/sirah')
BOOKS = ('life', 'raheeq', 'sahaba')                                     # the three books of the Sirah; their complete texts are in books/
TWO = ('simple',)                                                        # books in two languages, see two.py


def book(name):
    """[[line, second line, lessons, questions, [[line of a part, short text, long text]…]]…]"""
    out, part = [], None
    for l in rows(name):
        if l.startswith('== '): out.append([cut(l[3:]), '', [], [], []]); part = None
        elif l.startswith('> '): out[-1][1] = l[2:]
        elif l.startswith('* '): out[-1][2].append(l[2:])
        elif l.startswith('? '): out[-1][3].append(cut(l[2:]))
        elif l.startswith('-- '): out[-1][4].append(part := [cut(l[3:]), [], None])
        elif l == '+': part[2] = []
        else: (part[1] if part[2] is None else part[2]).append(l)
    return out


words = lambda ps: sum(len(p.split()) for p in ps)
minutes = lambda n, speed=170: max(1, round(n / speed))


def main():
    shutil.rmtree(OUT, ignore_errors=True)
    os.makedirs(OUT)
    save = lambda n, o: open(f'{OUT}/{n}.json', 'w', encoding='utf-8').write(json.dumps(o, ensure_ascii=False, separators=(',', ':')))
    texts = {n: book(n) for n in BOOKS}
    ids = {f'{n}.{c}.{p}' for n in BOOKS for c, ch in enumerate(texts[n]) for p in range(1, len(ch[4]) + 1)}
    facts = {f[0]: f[1:] for f in map(lambda l: [x.strip() for x in l.split('|')], rows('index'))}
    assert set(facts) == ids, 'content/sirah/index.txt is out of date: run build/books.py again'

    # a heading of Hayatus by its number -> the page it is on
    first = [(int(p[0][1]), f'sahaba.{c}.{n}') for c, ch in enumerate(texts['sahaba']) for n, p in enumerate(ch[4], 1)]
    page = lambda i: [k for a, k in first if a <= i][-1]
    def reads(s):
        out = []
        for x in s.split():
            x = page(int(x[1:])) if re.fullmatch(r's\d+', x) else x
            assert x in ids, x
            if x not in out: out.append(x)
        return ' '.join(out)

    links = {}
    for l in rows('links'):
        k, v = cut(l)
        links[k] = reads(' '.join('sahaba.' + x for x in v.split()))
        assert k in ids, k

    who = {}
    for l, t in pairs('people'):
        assert len(l) == 8, l
        who[l[0]] = [l[1], l[2], l[3], l[4], l[5], -1 if l[6] == '-' else int(l[6]), ' '.join(t)]

    photo = []
    for i, l in enumerate(rows('photos')):
        f = cut(l)
        assert int(f[0]) == i and f[5] in ids and len(f) == 10, l
        w, h = Image.open(at(f'pictures/sirah/{i:03d}.webp')).size
        photo.append([f[1], f[2] if f[2] != f[1] else '', int(f[3]), int(f[4]), f[5], f[6], f[7], f[8].replace('https://commons.wikimedia.org/wiki/File:', ''), f[9], w, h])

    place, way = {}, []
    kind = None
    for l in rows('places'):
        if l.startswith('== '): f = cut(l[3:]); kind = place[f[0]] = [f[1], float(f[2]), float(f[3]), int(f[4]), int(f[5]), f[6], reads(f[7]), '']
        elif l.startswith('>> '): f = cut(l[3:]); kind = [f[0], f[1], f[2], int(f[3]), reads(f[4]), '', []]; way.append(kind)
        elif l.startswith('- '):
            f = cut(l[2:])
            k = f[0]
            how, k = (k[0], k[1:]) if k[0] in '~*=' else ('', k)
            kind[6].append([how, k, f[1] if len(f) > 1 else ''])
        else: kind[-1 if len(kind) == 8 else 5] += l
    for w in way:
        for how, k, t in w[6]: assert how == '~' or k in place, (w[0], k)

    time = []
    for l, t in pairs('time'):
        assert len(l) == 7 and l[4] in place, l
        time.append([int(l[0]), l[1], l[2], l[3], l[4], int(l[5]), reads(l[6]), ' '.join(t)])

    word = []
    for l in rows('words'):
        w, a, e, m = cut(l)
        w, *more = [x.strip() for x in w.split('/')]
        word.append([w, a, e, m, more])

    belt = [cut(l) for l in rows('belt')]
    for r, t, _ in belt: assert t in SIMPLE[tuple(map(int, r.split(':')))], r

    # a few verses of a part are shown with it; the others open when they are asked for. Long passages would bury the text
    bangla = translation('bn')
    def quoted(refs):
        out = []
        for r in refs.split():
            s, a, b = map(int, re.fullmatch(r'(\d+):(\d+)(?:-(\d+))?', r).groups(default=0))
            ar = [arabic(s, x) for x in range(a, (b or a) + 1)]
            if 25 < sum(map(len, ar)) < 420 and len(ar) < 5 and len(out) < 3: out.append([r, ar, ' '.join(bangla[s, x] for x in range(a, (b or a) + 1))])
        return out

    books, quiz, told = {}, {}, 0
    for n in BOOKS:
        books[n], quiz[n] = [], []
        for c, (f, sub, lessons, ask, parts) in enumerate(texts[n]):
            units, own, ayat = [], {}, {}
            for p, (g, short, long) in enumerate(parts, 1):
                k = f'{n}.{c}.{p}'
                pages, count, names, verses, *more = facts[k]
                a, _, b = pages.rpartition(':')[2].partition('-')
                assert all(x.split(':')[0] in who for x in names.split()), names
                twin = '' if n == 'sahaba' or len(g) < 3 else ('raheeq.' if n == 'life' else 'life.') + g[2]
                assert not twin or twin in ids, k
                told += bool(short)
                units.append([g[0], int(a), int(b or a), minutes(words(short) + words(long or [])) if short else 0, int(count), twin, names, verses,
                              links.get(k) or links.get(twin, '') if n != 'sahaba' else ' '.join('sahaba.' + x for x in more[1].split())] + ([more[0], int(more[2])] if n == 'sahaba' else []))
                if short: own[str(p)] = [short, long] if long else [short]
                if v := quoted(verses): ayat[str(p)] = v
            chapter = [f[0], sub, *([int(f[1]), f[4]] if n == 'sahaba' else [0, '']), int(f[3] if n == 'sahaba' else f[2]), len(ask), units]
            books[n].append(chapter)
            quiz[n].append(ask)
            save(f'{n}-{c}', {'l': lessons, 't': own, 'v': ayat})
    both, pics = {}, []
    for n in filter(two.here, TWO):
        books[n], both[n] = [], {}
        for c, (title, en, pic, sub, parts) in enumerate(two.book(n)):
            units, own, drawn = [], {}, []
            for p, (t, t_en, a, b, blocks) in enumerate(parts, 1):
                units.append([t, a, b, minutes(two.words(blocks)), two.words(blocks), '', '', ' '.join(two.verses(blocks)), '', '', 0, t_en])
                own[str(p)] = [[two.opening(blocks)]]
                drawn += [[p, i, x[5]] for i, x in enumerate(blocks) if x[0] == 'f' and x[4] != 'pic']
                both[n][f'{c}.{p}'] = blocks
            books[n].append([title, sub, 0, '', pic, 0, units, en])
            save(f'{n}-{c}', {'l': [], 't': own, 'v': {}, 'f': drawn})
        pics += [f'{n}/{f[:-5]}' for f in sorted(os.listdir(at(f'pictures/sirah/{n}')))]
    save('quiz', quiz)
    shutil.copy(at('content/sirah/map.json'), OUT + '/map.json')
    wide = sorted(int(f[:3]) for f in os.listdir(at('pictures/sirah/wide')))

    pack, size = {}, 0
    def pieces(n, full):
        """a complete book in files of a size that loads quickly; pack[n] is the first part of each"""
        now, length, all_ = {}, 0, 0
        pack[n] = []
        for k, v in list(full.items()) + [(None, None)]:
            add = len(json.dumps(v, ensure_ascii=False).encode()) if k else 0
            if now and (k is None or length + add > 260_000):
                save(f'full-{n}-{len(pack[n]) - 1}', now)
                now, length = {}, 0
            if k is None: return all_
            if not now: pack[n].append(k)
            now[k] = v; length += add; all_ += add
    if os.environ.get('BOOKS') != '0' and os.path.isdir(at('books')):
        for n in BOOKS:
            full = json.load(open(at(f'books/{n}.json'), encoding='utf-8'))
            for c, chapter in enumerate(books[n]):                                # the book itself opens first: its reading time
                for p, u in enumerate(chapter[-1], 1):
                    if u[3] and (x := full.get(f'{c}.{p}')): u[3] = minutes(sum(len(y[1].split()) for y in (x[0] if n == 'sahaba' else x) if y[0] not in '#ianc'))
            assert {f'{n}.{k}' for k in full} == {k for k in ids if k.startswith(n)}
            size += pieces(n, full)
    for n in both: pieces(n, both[n])
    # the topics that link the books (topics.py): every part of the books here, and the two books that are a page of their own
    places, full = [], {}
    if os.environ.get('BOOKS') != '0' and os.path.isdir(at('books')):
        full = {n: json.load(open(at(f'books/{n}.json'), encoding='utf-8')) for n in BOOKS}
    for n in BOOKS:
        for c, (f, sub, lessons, ask, parts) in enumerate(texts[n]):
            for p, (g, short, long) in enumerate(parts, 1):
                inside = full.get(n, {}).get(f'{c}.{p}')
                places.append((n, f'{n}.{c}.{p}', g[0], ' '.join(topics.flat((inside[0] if n == 'sahaba' else inside) if inside else [])), ' '.join(topics.flat([short, long or []]))))
    for n in both:
        for k, blocks in both[n].items(): places.append((n, f'{n}.{k}', '', ' '.join(topics.flat(blocks))))
    names = {}
    for bk, page, read_ in (('khq', 'static/books/khuluqun-azim.html', topics.khuluq), ('civ', 'static/books/islamic-civilization.html', topics.lectures)):
        if not os.path.exists(at(page)): continue
        for x in read_(open(at(page), encoding='utf-8').read()):
            names[bk, x[0]] = list(x[1:-1]); places.append((bk, x[0], x[1], x[-1]))
    found = topics.find(places)
    topic = [[k, name, what, {b: [[x, *names[b, x]] if (b, x) in names else x for x in v] for b, v in found.get(k, {}).items()}] for k, name, what, _ in topics.TOPICS]
    save('index', {'topic': topic, 'books': books, 'who': who, 'place': place, 'way': way, 'time': time, 'word': word, 'photo': photo, 'wide': wide, 'belt': belt, 'pack': pack, 'pics': pics})
    print(f'Sirah: {len(ids)} parts, {told} told in our words, {len(who)} people, {len(place)} places, {len(way)} journeys, {len(time)} events, {len(photo)} photos, '
          f'{len(topic)} topics in {sum(len(v) for t in topic for v in t[3].values())} places, index {os.path.getsize(OUT + "/index.json") >> 10} KB' + (f', complete books {size / 1e6:.0f} MB in {sum(len(pack[n]) for n in BOOKS)} pieces' if size else ', without the complete books')
          + ''.join(f'; {n} in two languages, {len(both[n])} parts, {sum(two.words(b) for b in both[n].values())} words' for n in both))


def pairs(name):
    """A line with "== " and the lines of text under it"""
    out = []
    for l in rows(name):
        if l.startswith('== '): out.append((cut(l[3:]), []))
        else: out[-1][1].append(l)
    return out


if __name__ == '__main__': main()
