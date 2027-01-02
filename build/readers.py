#!/usr/bin/env python3
"""Puts into the two books that are a page of their own (static/books/) the topics each part of them is about, as links to the page of
topics in the Sirah section, where the same topic is found in every other book. Run it after build/sirah.py, whenever the books or
content/sirah/topics.txt change, and keep the changed pages:

    python3 build/sirah.py && python3 build/readers.py

It only replaces what it put there before (<div class="tpx"> and <style id="tpx">), so it can run again and again."""
import json, os, re

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
at = lambda p: os.path.join(HERE, p)
TOPIC = json.load(open(at('build/out/sirah/index.json'), encoding='utf-8'))['topic']
STYLE = ('<style id="tpx">div.tpx{margin:34px 0 8px;padding:16px 18px;border-radius:18px;background:var(--tint);font:15px/1.6 var(--ui,system-ui)}'
         'div.tpx small{display:block;margin:0 0 9px;color:var(--gold);font-weight:700;font-size:13.5px}'
         'div.tpx a{display:inline-flex;align-items:center;min-height:36px;margin:0 6px 6px 0;padding:0 13px;border-radius:18px;border:1px solid var(--line);'
         'background:var(--bg);color:var(--ink);text-decoration:none}div.tpx a:hover{border-color:var(--gold);color:var(--accent)}'
         '@media print{div.tpx{display:none}}</style>')
LINK = '../bn/sirah/topics/#'


def nav(keys, what):
    names = {t[0]: t[1] for t in TOPIC}
    return (f'<div class="tpx" role="navigation" aria-label="{what}, অন্য বইয়ে"><small>{what}: একই বিষয় অন্য বইয়ে</small>'
            + ''.join(f'<a href="{LINK}{k}">{names[k]}</a>' for k in keys) + '</div>')


def topics_of(book, ids):
    """the topics whose places in this book fall in ids, those with the most such places first"""
    n = {}
    for k, _, _, places in TOPIC:
        for i, x in enumerate(places.get(book, [])):
            if x[0] in ids: n[k] = n.get(k, 0) + 6 - i
    return [k for k, _ in sorted(n.items(), key=lambda x: -x[1])][:6]

# On a phone the bar at the top reads like the app's own: a rounded “back” pill with the logo, the way every page of the app begins,
# and the two buttons for the size of the letters move into “সাজান”, so the bar is not crowded. Marked appx, so it can be put in again.
APPX_STYLE = ('<style id="appx">#sizegroup{display:none}'
              '@media(max-width:650px){#home{display:inline-flex;align-items:center;gap:3px;padding:4px 10px 4px 6px!important;border-radius:22px;'
              'background:var(--tint);text-decoration:none}#home::before{content:"";width:9px;height:9px;margin:0 3px 0 5px;border:solid var(--accent);'
              'border-width:0 0 2.4px 2.4px;rotate:45deg}#home svg{width:28px!important;height:28px!important}'
              '#minus,#plus{display:none}#sizegroup{display:block}}</style>')
APPX_SIZE = ('<fieldset id="sizegroup"><legend>অক্ষরের মাপ</legend><button type="button" data-appx="minus">অ− ছোট</button>'
             '<button type="button" data-appx="plus">অ+ বড়</button></fieldset>')
APPX_JS = ('<script id="appx">document.addEventListener("click",e=>{const b=e.target.closest("[data-appx]");'
           'if(b)document.getElementById(b.dataset.appx).click()})</script>')


def appbar(s):
    s = re.sub(r'<style id="appx">.*?</style>|<script id="appx">.*?</script>|<fieldset id="sizegroup">.*?</fieldset>', '', s, flags=re.S)
    s = s.replace('</head>', APPX_STYLE + '</head>', 1) if '</head>' in s else s.replace('<body', APPX_STYLE + '<body', 1)
    s = re.sub(r'(<div id="preferences"[^>]*>)', lambda m: m[1] + APPX_SIZE, s, count=1)
    return s.replace('</body>', APPX_JS + '</body>', 1) if '</body>' in s else s + APPX_JS


def patch(page, book, part_re, what):
    s = open(at(page), encoding='utf-8').read()
    s = re.sub(r'<(nav|div) class="tpx".*?</\1>', '', s, flags=re.S)
    s = re.sub(r'<style id="tpx">.*?</style>', '', s, flags=re.S)
    s = s.replace('</head>', STYLE + '</head>', 1) if '</head>' in s else s.replace('<body', STYLE + '<body', 1)
    done = 0

    def add(m):
        nonlocal done
        inside = m[0]
        ids = {m[1], *re.findall(r'<h4 id="(h\d+)"', inside), *re.findall(r'<section id="((?:ch\d+-\d+)|(?:study\d+))"', inside)}
        keys = topics_of(book, ids)
        if not keys: return inside
        done += 1
        end = inside.rfind(m[2])
        return inside[:end] + nav(keys, what) + inside[end:]
    s = re.sub(part_re, add, s, flags=re.S)
    s = appbar(s)
    open(at(page), 'w', encoding='utf-8').write(s)
    print(f'{page}: topics at the end of {done} parts')


if __name__ == '__main__':
    # Khuluqun Azim: each part (its notes stay last); the lectures: each lecture
    patch('static/books/khuluqun-azim.html', 'khq', r'<section class="part[^"]*" id="(c\d+-\d+)"[^>]*>.*?(<aside class="notes"|</section>)', 'এই পরিচ্ছেদের বিষয়')
    patch('static/books/islamic-civilization.html', 'civ', r'<article id="(ch\d+)">.*?(</article>)', 'এই বক্তৃতার বিষয়')
