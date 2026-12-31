"""The text of the Qur'an: Arabic from Tanzil (simple), translations from tanzil.net/trans, surah names."""
import json, os, re, unicodedata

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


nfc = lambda s: unicodedata.normalize('NFC', ' '.join(s.split()))

def translation(code):
    """verse -> text. The copy in vendor/ stays as it came; content/translation-fixes.txt says what is put right here. Letters
    that can be written as one character or as two are always written the same way, so that searching finds them everywhere"""
    t, key = {}, lambda v: tuple(map(int, v.split(':')))
    for ln in open(at(f'vendor/quran/translations/{code}.txt'), encoding='utf-8-sig'):
        m = re.match(r'(\d+)\|(\d+)\|(.*)', ln)
        if m: t[int(m[1]), int(m[2])] = nfc(m[3])
    assert set(t) == set(KEYS) and all(t.values()), code
    for ln in open(at('content/translation-fixes.txt'), encoding='utf-8'):
        if ln[0] == '#' or ln.split('|')[0].strip() != code: continue
        _, verse, old, *new = map(nfc, ln.split('|'))
        if new:
            k = key(verse)
            assert t[k].count(old) == 1, ln
            t[k] = nfc(t[k].replace(old, new[0]))
        else:                                                                     # a sentence goes back to its own verse
            k, to = map(key, verse.split(' > '))
            assert t[k].startswith(old) or t[k].endswith(old), ln
            t[k] = (t[k][len(old):] if t[k].startswith(old) else t[k][:-len(old)]).strip()
            old += '' if old[-1] in '।?!' else '।'
            t[to] = f'{t[to]} {old}' if to < k else f'{old} {t[to]}'
    broken = [k for k, x in t.items() if re.search(r'\d{3,4};|<|>|ঃঃ', x)]
    assert not broken, f'broken letters in {code}: {broken}'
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
