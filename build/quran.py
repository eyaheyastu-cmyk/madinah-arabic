"""The text of the Qur'an: Arabic from Tanzil (simple), translations from tanzil.net/trans, surah names."""
import json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
at = lambda *p: os.path.join(ROOT, *p)

SIMPLE = {(v['chapter'], v['verse']): v['text'] for v in json.load(open(at('vendor/quran/ara-quransimple.json')))['quran']}
BASMALA = 'بِسْمِ'

# [number, Bangla name, English name, Arabic name, verses, meccan or medinan, what the name means in Bangla, in English]
SURAHS = []
for ln in open(at('content/surah-names.txt')):
    n, bn, en, ar, verses, place, mbn, men = ln.rstrip('\n').split('|')
    SURAHS.append((int(n), bn, en, ar, int(verses), place, mbn, men))
KEYS = [(s[0], a + 1) for s in SURAHS for a in range(s[4])]
assert len(SURAHS) == 114 and len(KEYS) == 6236 and set(KEYS) == set(SIMPLE)


def translation(code):
    """verse -> text, with the punctuation of the source. Three Bangla letters can be written as one character or as two; the
    rest of the site uses two, so that searching finds them everywhere"""
    t = {}
    for ln in open(at(f'vendor/quran/translations/{code}.txt'), encoding='utf-8-sig'):
        m = re.match(r'(\d+)\|(\d+)\|(.*)', ln)
        if m: t[int(m[1]), int(m[2])] = ' '.join(m[3].split()).replace('\u09df', '\u09af\u09bc').replace('\u09dc', '\u09a1\u09bc').replace('\u09dd', '\u09a2\u09bc')
    assert set(t) == set(KEYS) and all(t.values()), code
    return t


def words(r):
    """the words of a verse ("2:255"), without pause marks"""
    s, a = map(int, r.split(':'))
    return re.sub('[\u06d6-\u06ed]', '', SIMPLE[s, a]).split()


def verse_words(r):
    """the same, without the basmala that Tanzil writes before the first verse"""
    w = words(r)
    return w[4:] if r.endswith(':1') and r != '1:1' and w[0] == BASMALA else w


def arabic(s, a):
    """the verse as it is shown in the reader"""
    t = SIMPLE[s, a].replace('۞', '').split()
    return ' '.join(t[4:] if a == 1 and s not in (1, 9) else t)


def bare(w):
    """letters only, so a phrase can be found without vowel signs"""
    w = re.sub('[\u064b-\u065f\u0670\u0640]', '', w)
    return w.translate(str.maketrans('أإآٱىؤئ', 'ااااييي'))


def find(r, phrase):
    """where a phrase stands in a verse: (words, first, last)"""
    w = words(r)
    b, p = [bare(x) for x in w], [bare(x) for x in phrase.split()]
    for i in range(len(b) - len(p) + 1):
        if b[i:i + len(p)] == p: return w, i, i + len(p) - 1
    return w, None, None
