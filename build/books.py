#!/usr/bin/env python3
"""Reads the two files the Sirah section was made from and writes the complete books into books/ (kept out of git, see
README): books/life.json, books/raheeq.json and books/sahaba.json. From the same files it also makes
content/sirah/index.txt, which holds only facts about the books: pages, length, who is named where, which verses are quoted.

    python3 -I build/books.py HAYATUS.html SIRAH.html

Without books/ the site is built with our own texts only, and the button for the complete book is not shown."""
import base64, json, os, re, sys, zlib

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
at = lambda p: os.path.join(HERE, p)
read = lambda p: open(p, encoding='utf-8').read()
BN = str.maketrans('০১২৩৪৫৬৭৮৯', '0123456789')


def parts(name):
    """The chapters of a list in content/sirah: [[line of the chapter, [line of a part, its paragraphs…]…]…]"""
    out = []
    for l in read(at(f'content/sirah/{name}.txt')).split('\n'):
        if l.startswith('== '): out.append([l[3:].split(' | ')])
        elif l.startswith('-- '): out[-1].append([l[3:].split(' | '), []])
        elif l and l[0] not in '#>*?+' and out and len(out[-1]) > 1: out[-1][-1][1].append(l)
    return out


def same(s):
    """One spelling for signs that are written in two ways"""
    return re.sub('[\u200b-\u200d\ufeff]', '', s.replace('\u09af\u09bc', 'য়').replace('\u09a1\u09bc', 'ড়').replace('\u09a2\u09bc', 'ঢ়')).replace('’', "'").replace('‘', "'")


def people():
    out = []
    for l in read(at('content/sirah/people.txt')).split('\n'):
        if l.startswith('== '):
            f = l[3:].split(' | ')
            out.append((f[0], re.compile('|'.join(sorted((re.escape(same(w)) for w in f[-1].split('|')), key=len, reverse=True)))))
    return out


WHO = people()


def named(own, full, title=''):
    """Who is named in a part, the most often named first"""
    own, full, title = same(own), same(full), same(title)
    n = {k: 3 * len(p.findall(own)) + len(p.findall(full)) + 5 * len(p.findall(title)) for k, p in WHO}
    return ' '.join(f'{k}:{c}' for k, c in sorted(n.items(), key=lambda x: -x[1]) if c > 1)


def ranges(vs):
    """[(surah, first, last)…] as "2:255 3:102-103", every one once"""
    out = []
    for s, a, b in vs:
        x = f'{s}:{a}' + (f'-{b}' if b > a else '')
        if x not in out: out.append(x)
    return ' '.join(out)


def sirah(html):
    D = json.JSONDecoder().raw_decode(html, html.index('const D=') + 8)[0]
    lines = []
    for name, first in (('life', 0), ('raheeq', 22)):
        list_, book = parts(name), {}
        for c, chapter in enumerate(list_):
            units = [u for u in D['U'] if u['c'] == first + c]
            assert len(units) == len(chapter) - 1, (name, c, len(units), len(chapter) - 1)
            for n, (u, (head, own)) in enumerate(zip(units, chapter[1:]), 1):
                assert int(head[1]) == u['p'], (name, c, n, head, u['p'])
                blocks, page, verses, tr = [], None, [], u.get('tr') or {}
                for i, (kind, text, ref, r, p) in enumerate(u['b']):
                    if p and p != page: page = p; blocks.append(['#', p])
                    if kind == 'i': blocks.append(['i', int(ref)])
                    elif kind == 'v': blocks.append(['v', text, ref]); r and verses.append(r)
                    elif kind == 'a': blocks.append(['a', *r]); verses.append(r)
                    elif kind == 'q': blocks.append(['q', text, ref] if ref else ['q', text])
                    else: blocks.append([kind, text])
                    if str(i) in tr: blocks[-1] += tr[str(i)]
                book[f'{c}.{n}'] = blocks
                text = ' '.join(b[1] for b in u['b'])
                last = max([p for *_, p in u['b'] if p] or [u['p']])
                lines.append(f'{name}.{c}.{n} | {u["p"]}-{max(last, u["p"])} | {len(text.split())} | {named(" ".join(own), text, head[0])} | {ranges(verses)}')
        write(name, book)
    return lines


def sahaba(html):
    script = lambda i: re.search(rf'<script[^>]*id="{i}"[^>]*>(.*?)</script>', html, re.S)[1].strip('\n')
    get = lambda n: json.JSONDecoder().raw_decode(html, re.search(rf'\b{n}\s*=\s*(?=[\[{{])', html).end())[0]
    sec, crops = [], {}
    for v in '123':
        for i, c in enumerate(json.loads(script('d-a' + v))): crops[f'{v}.{i}'] = c
        for l in zlib.decompress(base64.b64decode(script('d-t' + v)), -15).decode().split('\n'):
            if l.startswith('#'):
                c, p, t = l[1:].split('|', 2)
                sec.append(dict(v=int(v), p=int(p), t=t, b=[]))
            elif l: sec[-1]['b'].append(l)
    ayah, source, related = get('AYA'), get('SRC'), get('REL')
    list_ = parts('sahaba')
    start = [(int(p[0][1]), c, n) for c, ch in enumerate(list_) for n, p in enumerate(ch[1:], 1)]
    assert start == sorted(start) and start[0][0] == 0
    of = {}
    for (a, c, n), (b, *_) in zip(start, start[1:] + [(len(sec),)]):
        for i in range(a, b): of[i] = f'{c}.{n}'
    book, lines = {}, []
    for (a, c, n), (b, *_) in zip(start, start[1:] + [(len(sec),)]):
        blocks, use, page = [], {}, None
        own = list_[c][n][1]
        for i in range(a, b):
            s = sec[i]
            if s['p'] != page and not (s['b'] and re.match(r'.\{\d+\}', s['b'][0])): blocks.append(['#', s['p']])
            page = s['p']
            blocks.append(['h', s['t'], i])
            for l in s['b']:
                kind, text = l[0], l[1:]
                for m in re.findall(r'\{(\d+)\}', text): page = int(m)
                ids = re.findall(r'\d+', re.sub(r'\{\d+\}', '', text)) if kind == 'A' else re.findall(r'\[(\d+)\]', text)
                for x in ids: use[f'{s["v"]}.{x}'] = crops[f'{s["v"]}.{x}']
                if kind == 'A': blocks += [['#', int(m)] for m in re.findall(r'\{(\d+)\}', text)] + [['c', *(f'{s["v"]}.{x}' for x in ids)]]
                else: blocks.append([{'P': 'p', 'R': 'r', 'N': 'o', 'H': 's'}[kind], re.sub(r'\[(\d+)\]', rf'[{s["v"]}.\1]', text)])
        last = max([sec[b - 1]['p']] + [int(m) for l in sec[b - 1]['b'] for m in re.findall(r'\{(\d+)\}', l)])
        text = ' '.join(x[1] for x in blocks if x[0] in 'pros')
        titles = ' '.join(x[1] for x in blocks if x[0] == 'h')
        verses = []
        for q in ayah:
            if a <= q[3] < b:
                for x in q[2].translate(BN).replace('–', '-').split(','):
                    m = re.match(r'\s*(\d+)(?:\s*-\s*(\d+))?', x)
                    if m: verses.append((q[0], int(m[1]), int(m[2] or m[1])))
        src = sorted(((sum(a <= x[0] < b for x in v), k) for k, v in source.items()), reverse=True)
        rel = {}
        for i in range(a, b):
            for x in related[i]:
                if x in of and of[x] != f'{c}.{n}': rel[of[x]] = rel.get(of[x], 0) + 1
        book[f'{c}.{n}'] = [blocks, use]
        lines.append(f'sahaba.{c}.{n} | {sec[a]["v"]}:{sec[a]["p"]}-{last} | {len(text.split())} | {named(" ".join(own), text, titles)} | {ranges(verses)} | '
                     + ', '.join(k for x, k in src[:5] if x) + ' | ' + ' '.join(k for k, x in sorted(rel.items(), key=lambda x: -x[1])[:4]) + f' | {b - a}')
    write('sahaba', book)
    return lines


def write(name, book):
    os.makedirs(at('books'), exist_ok=True)
    s = json.dumps(book, ensure_ascii=False, separators=(',', ':'))
    open(at(f'books/{name}.json'), 'w', encoding='utf-8').write(s)
    print(f'books/{name}.json: {len(book)} parts, {len(s.encode()) / 1e6:.1f} MB')


if __name__ == '__main__':
    lines = sirah(read(sys.argv[2])) + sahaba(read(sys.argv[1]))
    open(at('content/sirah/index.txt'), 'w', encoding='utf-8').write(
        '# Made by build/books.py: part | pages (sahaba: volume:pages) | words in the book | who is named, how often | verses quoted'
        '\n# sahaba also: | sources named most | pages on related things | headings\n' + '\n'.join(lines) + '\n')
    print(f'content/sirah/index.txt: {len(lines)} parts')
