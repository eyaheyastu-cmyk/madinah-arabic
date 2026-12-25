"""Latin pronunciation for vowelled Arabic: hādhā baytu r-rajuli ṣ-ṣāliḥi.

rom(text)            a word or a sentence, with the joining a reader makes (elided alif, sun letters)
rom(text, end=True)  the same, but the last word is said as readers stop on it: al-ʿālamīn
"""
import re, json, os

C = {'ب': 'b', 'ت': 't', 'ث': 'th', 'ج': 'j', 'ح': 'ḥ', 'خ': 'kh', 'د': 'd', 'ذ': 'dh', 'ر': 'r', 'ز': 'z', 'س': 's',
     'ش': 'sh', 'ص': 'ṣ', 'ض': 'ḍ', 'ط': 'ṭ', 'ظ': 'ẓ', 'ع': 'ʿ', 'غ': 'gh', 'ف': 'f', 'ق': 'q', 'ك': 'k', 'ل': 'l',
     'م': 'm', 'ن': 'n', 'ه': 'h', 'و': 'w', 'ي': 'y', 'ة': 't', 'ء': 'ʾ', 'أ': 'ʾ', 'إ': 'ʾ', 'ؤ': 'ʾ', 'ئ': 'ʾ'}
MARK = {'َ': 'a', 'ُ': 'u', 'ِ': 'i', 'ً': 'an', 'ٌ': 'un', 'ٍ': 'in', 'ْ': '0', 'ٰ': 'ā', 'ٓ': '', 'ٔ': ''}
LONG = {'a': 'ā', 'i': 'ī', 'u': 'ū'}
OPEN = {'الم': 'Alif Lām Mīm', 'الر': 'Alif Lām Rā', 'المر': 'Alif Lām Mīm Rā', 'المص': 'Alif Lām Mīm Ṣād', 'كهيعص': 'Kāf Hā Yā ʿAyn Ṣād',
        'طه': 'Ṭā Hā', 'طسم': 'Ṭā Sīn Mīm', 'طس': 'Ṭā Sīn', 'يس': 'Yā Sīn', 'ص': 'Ṣād', 'حم': 'Ḥā Mīm', 'عسق': 'ʿAyn Sīn Qāf',
        'ق': 'Qāf', 'ن': 'Nūn'}
BARE = lambda w: re.sub('[^\u0621-\u064a]', '', w)
# words whose first letter only looks like "and"
WAW = ('وصل', 'وقف', 'وضع', 'وهب', 'وزن', 'وجب', 'وجد', 'وقت', 'وجه', 'واجب', 'وزع', 'وفد', 'ورق', 'ولد', 'وزير', 'واحد', 'واقف', 'واسع',
       'وسخ', 'وسط', 'وعد', 'ولج', 'وقع', 'وقى', 'وفق', 'وثن', 'وداع', 'واصل', 'وصف', 'وثق', 'ولي', 'وصي', 'وحي', 'وكيل', 'وكل', 'ودود', 'وراء',
       'وارث', 'ورث', 'وسيل', 'وسوس', 'وزر', 'وعي', 'وقود', 'وقار', 'وهن', 'ويل', 'وحده', 'وحد', 'وفى', 'وفا', 'ودع', 'ورد', 'واد', 'وال',
       'وطن', 'وظيف', 'وضوء', 'وصول', 'وصفة', 'واضح', 'وفاة', 'ولادة', 'ولاية', 'وثيق', 'وجع', 'وتر', 'وطأ', 'وطر', 'وقر', 'وعظ', 'واعظ', 'وصب', 'وسيط')
# imperatives of verbs that end in wāw: udʿū, not idʿū
DEF = ('ادع', 'اعف', 'اتل', 'ارج', 'اغد', 'ادن', 'اخل', 'انج')
SUN = 'تثدذرزسشصضطظلن'


def toks(w):
    t = []
    for ch in w:
        if ch == 'ّ':
            if t: t[-1][1] = True
        elif ch in MARK:
            if t and MARK[ch]: t[-1][2] = MARK[ch]
        elif '\u0621' <= ch <= '\u064a': t.append([ch, False, ''])
    return t


def sound(t):
    """letters -> Latin; t is a list of [letter, doubled, vowel]"""
    o = []                                   # list of sounds, so the last vowel can be lengthened
    for i, (c, dd, v) in enumerate(t):
        p = o[-1] if o else ''
        if c == 'ا' and v in ('', '0'):
            if p == 'a': o[-1] = 'ā'
            continue                         # after -an, after a plural wāw, or already long: silent
        if c == 'ا' and v == 'an': o.append('an'); continue
        if c == 'ى' and v in ('', '0', 'ā', 'an'):
            if p == 'a': o[-1] = 'ā' if v != 'an' else 'an'
            elif p == 'i' and v in ('', '0'): o[-1] = 'ī'
            continue
        if c == 'و' and not dd and v in ('', '0') and p == 'u': o[-1] = 'ū'; continue
        if c == 'ي' and not dd and v in ('', '0') and p == 'i': o[-1] = 'ī'; continue
        if c == 'و' and v == 'ā' and p == 'a': o[-1] = 'ā'; continue       # الصَّلَوٰة
        k = C.get(c, '')
        if c == 'ا': k = ''
        if c == 'ة' and v in ('', '0'): k = 'h'
        if k == 'ʾ' and not o: k = ''
        if k: o.append(k + k if dd else k)
        if v and v != '0': o.append(v)
    return ''.join(o)


def norm(s):
    """one spelling for everything: shadda before the vowel, plain alif for a joined one, Allāh with its long ā"""
    s = re.sub(r'[\[\]«»ـ۞\u06d6-\u06ed]', '', s).replace('آ', 'أَا').replace('ٱ', 'ا').replace('اً', 'ًا').replace('ىً', 'ًى')
    s = re.sub('([\u064b-\u0650\u0652\u0670]+)\u0651', '\u0651\\1', s)
    end = '(?=[\u064b-\u0652]|$| |م\u0651)'
    s = re.sub('لِل[\u0651\u064e\u0670]*ه' + end, 'لِاللّٰه', s)
    s = re.sub('ال[\u0652\u0651]?ل[\u0651\u064e\u0670]*ه' + end, 'اللّٰه', s)
    return re.sub('أُول(?=ِي|ُو|َ?ٰئ|َاء|َات)', 'أُل', s)          # the wāw of ulāʾika, ulū, ulī is only written


# whole words that begin with fa-, bi-, li-, la-, ka- or wa- (checked word by word against the text of the Qur'an)
KEEP = re.compile("""(
fa(ʿal(a|ahu|at|na|nā|ta|tahu|tu|tuhu|tuhā|tum|ū|ūhu)$|ʿʿ|ʿl|ḍl|ḍḍ|hhama$|hhamt|him|hm|jr|jw|jj|khūr|khr|khidh|kih|kk|ll|m(un|u|ī)$|qīr|qr|qaṭ$|qad(a|at|nā|tu)$|rd|riḥ|riy|rj
  |rq|rraq|rr(a|at|ū)$|rraṭ|rsh|rth|raqn|rar|rash|raḍ|ragh(a|ta|tu)$|rīq|rīḍ|rīsa|ransā|sad|sād|saq(a|ū|at)$|shil|shal
  |tan$|tann|tant|tanū|taq|day|dā$|dāhu|tayā|taḥ(a|ā|nā|ū|at|ta|tu|tuhā)$|tr|tā(hā|hu|tun|tu|tan|tin|tī|nā)?$|tīl|tḥ|wj|wq|wr|wt|wz|wāk|wāḥish|wāq|wḍ|zaʿ|ziʿ|ṣal(a|ati)$|ṣl|ṣṣ|ṣīl|ṣīḥ|ṭar|ṭin|ẓẓ|ʾr|ʾs)
|bi(hi|him|himu|himā|hinna|hā|ka|ki|kum|kumu|nā|ya|ma|mā|smi|la)$|bi(nāʾ|ʾs|ʾr|ḍāʿ|ḍʿ|ṭān|ṭāq|ṭṭ|kr|sāṭ|dʿ|nt|lād|lāl|dāy|dār|ghāʾ[aiu]$|yaʿun$)
|laban(|a|u|i|an|in|un)$|la(dā|hu|hum|humu|humā|hunna|hā|ka|ki|kum|kumu|kumā|kunna|m|n|nā)$
|la(bith|bis(a|ū|nā|ta|tu|hu)$|bs|būs|day|dun|dhdh|dhīdh|dagh|hab|hw|jj|jaʾa|mas(a|ū|ūhu|nā|ahu)$|bas|mm|qiy|qū|qī|st|sn|w(i|l|m|n|w|ḥ)|wāqiḥ|yl|ys|yt|yy|yāl|ʾin|ʿall|ʿan(a|ahu|ahum|ahumu|at|nāhum)$|ʿib(a|an|un|ū|nā|ta|tu)$|ʿn|ʿiq
  |ḥm|ḥn|ḥiq|ḥẓ|ṭīf|ẓā$|fīf|fẓ|ghw|ghā$)
|law$|li(ma|mā|ya|nta|ntum)$|li(bad|bās|qāʾ|sān|wādh|wāʾ|zām|ʾallā|ḥy|ṣṣ|thām|jām|dhāl)
|ka(bad|bur|bāʾir|bīr|dhab|dhdh|dhib|dhālik[ai]$|dḥ|f|hf|hl|lb|lim|ll|lāl|lām|m$|mā$|nz|naz[tn]|nūd|nīs|nas(a|at)$|rb|rh|rih|rra|rīm|rīh|sab(a|at|ta|tum|ā|ū)$|saw|shaf|shf|sād|sar(a|ahu|at|tu|nā)$|sal(an|un|in)$|slān|ssar
  |tab|tam|thr|thur|thīb|thīr|wkab|wā$|wāʿib|y|ʾs|ẓīm|ẓm|ʿb|bbar|bsh|fīl)
|wa(dd(a|an|at|ū)$|ddaʿ|dāʿ|dūd|fd|ff|hab[atnū]|han|hh|hn|jab|jad(?!d)|jh|jīh|jjah|jil|kk|kīl|kaz|saṭn|lad(a|an|i|ihi|ihā|in|u|un|uhu|ī|nahum|at|āni|ayni|ayhi)$|līd|līj|liyy|llā|llaw|llay|laj(a|at)$|lāyat|qaʿ(a|at|ati|nā|ta)$|qār(an|un)$|qūd|qr|qf|qaf[atnū]|qt|qab(a)?$|qā(hu|hum|humu|nā)?$
  |rad(?!d)|raq|rath|rd|rith|riq|rāʾ|saṭ(an|a)$|saq(a)$|siʿ|sikh|sīṭ|sīla|swas|than|thāq|thīq|thiq[atn](?!ā)|yl|yk|zan|zar(a)$|zn|zīr|zz|ʿad(a$|ahā$|ak|an|n|t|ū)|ʿd|ʿīd|ʿaẓ|ḍaʿ|ḥd|ḥy|ḥīd|ṣaf|ṣal(a|at|nā|ta|tu|tum|tumā)$
  |ṣf|ṣiy|ṣīl|ṣīd|ṣṣ|ṭar|ṭʾ|ṭan|bīl|bāl|thm|ẓīf)
)""".replace('\n', '').replace(' ', ''))
KNOWN = None; QUR = set()
def known():
    """every word that stands alone somewhere in the course or the Qur'an, to tell a prefix from a first letter"""
    global KNOWN
    if KNOWN is None:
        KNOWN = set()
        here = os.path.dirname(os.path.abspath(__file__))
        for x in json.load(open(here + '/../vendor/quran/ara-quransimple.json'))['quran']: KNOWN.update(norm(x['text']).split())
        QUR.update(KNOWN)
        for n in ('content.txt', *(f'content{i}.txt' for i in range(2, 9))):
            KNOWN.update(re.sub(r'[.،؟!]', '', w) for w in norm(open(f'{here}/{n}').read()).split() if '\u0621' <= w[:1] <= '\u064a')
        KNOWN.update(norm(MORE).split())
        KNOWN.difference_update([w for w in KNOWN if len(BARE(w)) < 2 or w[1:2] in '\u0652\u0651'])
    return KNOWN


# words that open like a prefix but are whole words
ONE = set(norm("""كَمَا لِمَا لَمَّا كَلَّا فَلَكٍ بَلَى بِمَا كَذَٰلِكَ كَذٰلِكَ لِذٰلِكَ لِذَٰلِكَ كَمْ فَلَقَ كَرَمٌ
لَدُنْ لَدُنَّا لَدَى لَبَنٌ لَبَنٍ لَمَسَ أَبِي أَخِي أَمِنَ لِمَ لِسَانٌ لَهُ لَهَا لَهُمْ لَهُمُ لَهُمَا لَهُنَّ لَكَ لَكِ لَكُمْ لَكُمُ لَكُمَا لَكُنَّ لَنَا
بِنَا بِهَا أَنَا أَكُنْ أَلِفٌ أَبَا أَبُو كِلَا سَنَةٌ فَلَكَ لِيَ لَيَالٍ لَوْلَا لَعَلَّ لَدَيْهِ لَدَيْهِمْ لَدَيْنَا
بِهِمْ بِهِمُ بِكُمْ بِكُمُ بِهِنَّ بِهِمَا سَنَا سَنَابِلَ لَقُوا كَافَّةً أَبَيْنَ أَجَاءَهَا أَقُلْ أَعِزَّةٍ أَحَقُّ أَحَقَّ أَضَلَّ أَضَلُّوا أَحَلَّ أَسَاءَ أَقَامُوا أَقَامَ أَزَاغَ أَقَلَّ أَمَاتَ أَحُجَّ أَعَادَ""").split())
# words that only appear in the course with a prefix on them
MORE = """دِرْهَمٍ كَمِ كُسَالَى مَرِيضٍ مُهَنْدِسٍ مِيزَانِنَا رِيَالَيْنِ سَبْعٍ سُرْعَةٍ وُضُوحٍ حَزِينٍ طَبِيبٍ وَجَدْتُهُ يَدْرُسْنَ مِثْلِ سَاعَتِكَ نَدِمْتُ زُرْتُكَ
خَالِدٍ نَقْرَأِ يَبْدَأْ يَجْلِسْ عِيَادَةِ ذَهَبْتُنَّ كَتَبْتُمُ شَرِبْتُنَّ سَمِعْتِ تَلْعَبْنَ تَنَامُ تُرِيدُهَا يُمْكِنُنَا يُمْكِنُنِي عَقْرَبٌ عِنْدَكِ قَرَأْتُمُ كَوَيْتِ لَدَيْكَ
صَائِمٌ دَعِ تَوْأَمَانِ نِعْمَةِ تَحُجُّ"""
WASL = 'ا(لِا|ل[\u0652]?.\u0651|ل\u0652.|.\u0652|.\u0651|للّٰ)'


def split(w):
    """peel a-, wa-, fa-, bi-, li-, ka-, la-, sa- from the front; returns (prefixes, rest)"""
    pre = []; known(); qur = w in QUR
    while len(pre) < 4:
        m = re.match('([وفبلكسأت])([َِ])(.+)', w)
        if not m or w in ONE: break
        c, v, r = m.groups(); b = BARE(w); rb = BARE(r); cv = c + v
        art = bool(re.match('ل(ْ|.ّ)', r))                                  # لِلْبَيْتِ, لَلْحَقُّ
        art = art or r[:2] == 'لّ' and rb[1:2] in ('ذ', 'ت')                # لِلَّذِي
        amr = cv in ('وَ', 'فَ') and bool(re.match('ل\u0652[يتن]', r))          # وَلْيَكْتُبْ
        hmz = cv in ('وَ', 'فَ') and r[:2] == 'أْ'                             # فَأْتِ
        if len(rb) < 2 or r[0] == 'ا' and not re.match(WASL, r) or r[0] == 'ٰ' or v == 'ِ' and re.match('ي(?![\u064b-\u0652])', r): break
        if r[1:2] in '\u0651\u0652' and r[0] != 'ا' and not (c == 'ل' and art) and not amr and not hmz: break
        if cv in ('وَ', 'فَ', 'بِ', 'لِ', 'لَ', 'كَ') and KEEP.match(rest(w)[2]) and r[0] != 'ا': break
        k = r in KNOWN or bool(re.match(WASL, r)) or bool(re.match('[أإ][َُِ]', r)) and len(rb) > 2
        if qur and cv in ('وَ', 'فَ', 'بِ', 'لِ', 'لَ', 'كَ'): ok = True
        elif cv == 'وَ': ok = k or amr or hmz or not any(b.startswith(x) for x in WAW)
        elif cv == 'فَ': ok = k or amr or hmz or bool(split(r)[0])
        elif cv in ('بِ', 'كَ'): ok = k
        elif c == 'ل': ok = k or art
        elif cv == 'سَ': ok = bool(re.match('[يتنأ][َُ](?!ّ)', r)) and (len(rb) > 3 or r in KNOWN) and not b.startswith(('سأل', 'سنت', 'سنو', 'سنة'))
        elif cv == 'أَ': ok = r in KNOWN or bool(split(r)[0]) and r[0] in 'وفلس' or bool(re.match('[أإ][َُِ]', r))
        elif cv == 'تَ': ok = r.startswith('اللّٰ')
        else: ok = False
        if not ok: break
        pre.append(C[c].replace('ʾ', '') + MARK[v]); w = r
        if amr: pre.append('l'); w = w[2:]; break
    return pre, w


def rest(w, li=False):
    """the word after its prefixes: (kind, opening vowel, sound without it)"""
    b = BARE(w); t = toks(w)
    if li and re.match('لْ|ل.ّ', w):            # لِلْبَيْتِ, لِلنَّاسِ
        w = 'ا' + w; b = 'ا' + b; t = toks(w)
    if re.match('ا?للّٰه', w): return 'ism', 'A', 'llā' + sound(t[b.index('ه'):])
    if re.match('ال(ذ|ت|لا|لو|لذ|لت)', b) and re.match('ا(ل|لل)', b) and any(b.startswith(x) for x in ('الذي', 'الذين', 'التي', 'اللات', 'اللائ', 'اللذ', 'اللت')) and not t[1][2] == '0':
        return 'rel', 'a', 'l' + sound([['ل', False, 'a']] + t[3 if b[2] == 'ل' else 2:])
    if b.startswith('الا') and t[0][2] == '' and t[1][2] == 'i': return 'art', 'a', 'l-i' + sound(t[3:])        # الِاسْمُ
    if b.startswith('ال') and t[0][2] == '' and len(t) > 2 and (t[1][2] == '0' and t[2][0] not in SUN or t[2][1]):
        if t[1][2] == '0': return 'art', 'a', 'l-' + sound(t[2:])
        c = C[t[2][0]]; t[2] = [t[2][0], False, t[2][2]]
        return 'art', 'a', c + '-' + sound(t[2:])
    if t and t[0][0] == 'ا':
        v = t[0][2]
        if v in ('', '0'):
            v = 'i'
            if len(t) > 2 and t[2][2] == 'u' and t[1][2] == '0' and t[1][0] != 'ئ' and not b.startswith(('ابن', 'امرؤ', 'اسم')) and (b[3:] not in ('وا', 'ون') or b[:3] in DEF): v = 'u'
            if len(t) > 2 and t[1][1] and t[1][2] == 'u': v = 'u'
        x = t[1:]
        return 'wasl', v, sound2(x)
    if w[:2] == 'أْ': return '', '', 'ʾ' + sound(t[1:])
    return '', '', sound(t)


def sound2(t):
    """like sound(), for letters that follow a dropped alif, so a first hamza is heard"""
    if t and C.get(t[0][0]) == 'ʾ': return 'ʾ' + (t[0][2] if t[0][2] not in ('', '0') else '') + sound([['ب', False, '']] + t[1:])[1:]
    return sound(t)


def stop(w):
    """the Arabic word as it is said when the voice stops on it: -an becomes -ā, -tun becomes -h, short endings go"""
    if BARE(w)[-1:] == 'ة': return re.sub('[\u064b-\u0650\u0652]+$', '', w)
    if re.search('\u064b[اى]?$', w): return re.sub('\u064b([اى]?)$', lambda m: '\u064e' + (m[1] or 'ا'), w)
    return re.sub('[\u064c-\u0650]$', '\u0652', w)


WHOLE = {norm(k): v for k, v in {'آلْآنَ': 'āl-āna', 'آلذَّكَرَيْنِ': 'ādh-dhakarayni', 'آللَّهُ': 'āllāhu'}.items()}


def rom(text, end=False):
    s = norm(text)
    out = []; first = True; tan = False; vow = False
    ws = s.split()
    if end and ws: ws[-1] = stop(ws[-1])
    for w in ws:
        q = ''.join(re.findall(r'[.،؟!…:؛]', w)); core = re.sub(r'[^\u0621-\u0652\u0670]', '', re.sub(r'[.،؟!…:؛]', '', w))
        if not core or not BARE(core):
            out.append({'←': '→', '→': '→'}.get(w, w.replace('،', ',').replace('؟', '?').replace('؛', ';'))); first = True; continue
        if core == BARE(core) and BARE(core) in OPEN: out.append(OPEN[BARE(core)]); first = True; continue
        if core in WHOLE: out.append(WHOLE[core]); first = False; vow = True; tan = False; continue
        pre, r = split(core)
        kind, v, body = rest(r, li=bool(pre) and pre[-1] in ('li', 'la'))
        if pre: x = '-'.join(pre) + '-' + body
        elif kind:
            if first or not (vow or tan):
                x = ('A' if v == 'A' else v) + body if kind != 'ism' else 'A' + body
            else:
                if tan: out[-1] = out[-1] + 'i'
                x = body
        else: x = body
        if x.startswith('bi-sm'): x = 'bism' + x[5:]
        x += q.replace('،', ',').replace('؟', '?').replace('؛', ';')
        out.append(x)
        last = core[-1]
        tan = last in 'ًٌٍ' or core[-2:] in ('ًا', 'ًى'); vow = bool(re.search('[aiuāīū]$', body)) and not tan
        first = bool(q)
        if first: tan = vow = False
    return ' '.join(out)


if __name__ == '__main__':
    import sys
    for l in sys.stdin: print(rom(l.strip()))
