"""The topics that link the books of the Sirah section (content/sirah/topics.txt): for every topic, the places in each book that are most
about it. A place is a part of a book of the section, a part of the book in two languages, a heading of Khuluqun Azim or a section of the
lectures (the last two are pages of their own, static/books/). A place counts when the topic's words come often in it for its length, or
stand in its title; the places where they come most densely are kept, a few for each book.

    import topics; topics.read(); topics.find(places) -> {key: {book: [place id…]}}"""
import html, os, re

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
at = lambda p: os.path.join(HERE, p)
KEEP = 6                                                                  # places of one book for one topic


def same(s):
    """one spelling for letters that are written in two ways, no joiners, and the apostrophes alike"""
    s = s.replace('\u09af\u09bc', 'য়').replace('\u09a1\u09bc', 'ড়').replace('\u09a2\u09bc', 'ঢ়')
    return re.sub('[\u200b-\u200d\ufeff]', '', s).replace('’', "'").replace('‘', "'").lower()


def read():
    """[[key, name, what it is about, [pattern…]]…]"""
    out = []
    for l in open(at('content/sirah/topics.txt'), encoding='utf-8').read().split('\n'):
        if l.startswith('== '): out.append([x.strip() for x in l[3:].split(' | ')] + [[]])
        elif l.startswith(('bn: ', 'en: ')):
            words = [re.escape(same(w.strip())) for w in l[4:].split('|') if w.strip()]
            out[-1][3] += words
    for t in out: assert len(t) == 4 and t[3], t[0]
    return out


TOPICS = read()
ANY = re.compile(r'(?<![\u0980-\u09ff\w])(?:' + '|'.join(f'(?P<t{i}>' + '|'.join(sorted(t[3], key=len, reverse=True)) + ')' for i, t in enumerate(TOPICS)) + ')')   # one pass, tried only where a word starts, finds every topic


def count(s):
    n = [0] * len(TOPICS)
    for m in ANY.finditer(s): n[int(m.lastgroup[1:])] += 1
    return n


def find(places):
    """places: [(book, id, title, text, our own words on it)…] -> {key: {book: [id…]}}, the densest first. Our own words weigh three times:
    they say what a part is about, where the book itself also tells of much around it"""
    seen = {}
    for book, pid, title, text, *own in places:
        x, o = same(text), same(' '.join(own))
        n, top = max(len(x.split()) + 3 * len(o.split()), 250), count(same(title))
        hits = [a + 3 * b for a, b in zip(count(x), count(o))]
        for i, (key, *_) in enumerate(TOPICS):
            if top[i] or hits[i] >= (2 if n < 700 else 3):
                seen.setdefault(key, {}).setdefault(book, []).append((top[i] * 6 + hits[i] * 1000 / n, pid))
    return {k: {b: [pid for _, pid in sorted(v, key=lambda x: -x[0])[:KEEP]] for b, v in books.items()} for k, books in seen.items()}


def flat(x):
    """every piece of text in a nested list"""
    if isinstance(x, str): return [x]
    if isinstance(x, (list, tuple)): return [s for y in x for s in flat(y)]
    return []


def plain(s):
    return html.unescape(re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', re.sub(r'<div class="tpx".*?</div>', '', s, flags=re.S))))


def title(s):
    """a heading without its footnotes and page numbers"""
    return re.sub(r'\s+([-,:।])', r'\1', plain(re.sub(r'<a class="fn".*?</a>|<span class="pg".*?</span>', '', s))).strip()


def khuluq(page):
    """the headings of Khuluqun Azim, each with its text: [(anchor, title, the part it is in, text)…]"""
    body = page[page.find('<main'):]
    out = []
    for part in re.finditer(r'<section class="part[^"]*" id="(c\d+-\d+|intro-1)"[^>]*>(.*?)</section>', body, re.S):
        pid, s = part.groups()
        head = re.search(r'<h3>(.*?)</h3>', s)
        name = title(head[1]) if head else ''
        s = re.sub(r'<aside class="notes".*?</aside>', '', s, flags=re.S)
        cuts = [(m.start(), m[1], title(m[2])) for m in re.finditer(r'<h4 id="(h\d+)">(.*?)</h4>', s, re.S)]
        first = cuts[0][0] if cuts else len(s)
        if len(plain(s[:first]).split()) > 120: out.append((pid, name, pid, plain(s[:first])))
        for (a, h, t), nxt in zip(cuts, cuts[1:] + [(len(s),)]):
            out.append((h, t, pid, plain(s[a:nxt[0]])))
    return out


def lectures(page):
    """the sections of the lectures, each with its text: [(anchor, title, text)…]"""
    body = page[page.find('<main'):]
    out = []
    for m in re.finditer(r'<section id="((?:ch\d+-\d+)|(?:study\d+))"[^>]*>(.*?)</section>', body, re.S):
        h = re.search(r'<h3>(.*?)</h3>', m[2])
        out.append((m[1], title(h[1]) if h else '', plain(m[2])))
    return out
