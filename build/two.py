"""The books of the Sirah section that are here in two languages, each paragraph with our Bangla beside the English of the book:
content/sirah/NAME.txt with the texts and NAME-figs.txt with the pictures. Used by sirah.py.

The lines of NAME.txt
  == number | chapter | in English | its photo (photos.txt) | what it is about
  -- part | in English | pages
  @ 26                     a page of the book begins
  p b g r d                a paragraph, one in a box, a line in gold, at the right edge, a hadith. Under it
  a …  e …                 its Arabic, if there is any, and the English of the book
  v 2:255                  a verse as the app has it, or  v 2:255 | words of the translation | words of the verse;  e … the book's English
  h heading | in English   w who speaks | in English   n a note of ours   f a picture of NAME-figs.txt
  t heads || in English    and its rows:  . cells || in English
  k term | Arabic | Bangla | English     an entry of the glossary

What a block becomes: [kind, Bangla, English, Arabic…]; kinds with more: v [.., reference, whole?], k [.., term], f and t (see below)."""
import os, re

from PIL import Image

from quran import SIMPLE, arabic, translation

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
at = lambda p: os.path.join(HERE, p)
rows = lambda n: [l for l in open(at(f'content/sirah/{n}.txt'), encoding='utf-8').read().split('\n') if l and l[0] != '#']
cut = lambda l: [x.strip() for x in l.split('|')]
here = lambda name: os.path.exists(at(f'content/sirah/{name}.txt'))


def figures(name):
    """place -> [file, width, height, kind, title, in English, line under the title, [[part, small line, Arabic, pale?, [[…]…]]…]]"""
    out, f = {}, None
    for l in rows(f'{name}-figs'):
        if l.startswith('== '):
            places, kind, title, en = [x.strip() for x in l[3:].split(' | ')]
            file = f'{name}/{places.split()[0]}'
            w, h = Image.open(at(f'pictures/sirah/{file}.webp')).size
            f = [file, w, h, kind, title, en, '', []]
            for p in places.split(): assert p not in out, p; out[p] = f
        elif l.startswith('> '): f[6] = l[2:]
        else:
            mark, text = l.split(' ', 1)
            assert mark in ('-', '~', '--', '---'), l
            x = (cut(text) + ['', '', ''])[:3]
            deep = mark.count('-') - 1 if mark != '~' else 0
            if deep: x = [x[0], '', x[1]]
            to = f[7]
            for _ in range(deep): to = to[-1][4]
            to.append([*x, int(mark == '~'), []])
    return out


def book(name):
    """[[title, in English, photo, what it is about, [[title, in English, first page, last page, [block…]]…]]…]"""
    out, blocks, figs, bangla, told = [], None, figures(name), translation('bn'), set()
    for l in rows(name):
        k, _, t = l.partition(' ')
        if k == '==':
            c, bn, en, photo, sub = cut(t)
            assert int(c) == len(out), f'{name}: chapter {c} is not the next one'
            out.append([bn, en, int(photo), sub, []])
        elif k == '--':
            bn, en, span = cut(t)
            a, _, b = span.partition('-')
            out[-1][4].append([bn, en, int(a), int(b or a), blocks := []])
        elif k == '@': blocks.append(['@', int(t)])
        elif k in 'pbgrd': blocks.append([k, t, ''])
        elif k == 'a': assert len(blocks[-1]) == 3, l; blocks[-1].append(t)
        elif k == 'e': assert blocks[-1][0] in 'pbgrdv' and not blocks[-1][2], l; blocks[-1][2] = t
        elif k == 'v':
            ref, bn, ar = (cut(t) + [None, None])[:3]
            s, a, b = map(int, re.fullmatch(r'(\d+):(\d+)(?:-(\d+))?', ref).groups(default=0))
            A = range(a, (b or a) + 1)
            whole = ' '.join(bangla[s, x] for x in A)
            if bn: assert bn in whole and ar and all(w in ' '.join(arabic(s, x) for x in A) for w in [ar]), f'{name}: not the words of {ref}: {l}'
            blocks.append(['v', bn or whole, '', ar or [arabic(s, x) for x in A], ref])
        elif k in 'hw': bn, en = cut(t); blocks.append([k, bn, en])
        elif k == 'n': blocks.append(['n', t])
        elif k == 'f': told.add(t); blocks.append(['f', *figs[t]])
        elif k == 't': blocks.append(['t', *[[x] for x in map(cut, t.split(' || '))]])
        elif k == '.':
            for side, x in zip(blocks[-1][1:], map(cut, t.split(' || '))): assert len(x) == len(side[0]), l; side.append(x)
        elif k == 'k': term, ar, bn, en = cut(t); blocks.append(['k', bn, en, ar, term])
        else: raise ValueError(f'{name}: {l}')
    for ch in out:
        for u in ch[4]:
            for x in u[4]: assert x[0] not in 'pbgrdv' or x[2] or x[0] == 'r', f'{name}: no English: {x[1][:80]}'
    assert told == set(figs), f'{name}: pictures without a place {set(figs) - told}'
    return out


def verses(blocks):
    """the verses of a part, each once"""
    return list(dict.fromkeys(x[4] for x in blocks if x[0] == 'v'))


words = lambda blocks: sum(len(x[1].split()) for x in blocks if x[0] in 'pbgrdvhwkn')
opening = lambda blocks: next((x[1] for x in blocks if x[0] in 'pdv'), '')
