import re
c=open('b7_app.css').read()
light="--bg:#f6f8f5;--pan:#fff;--soft:#ebf1ec;--ink:#12231c;--mut:#51645a;--line:#d9e3db;--c0:#0b6b4a;--c0s:#dff1e7;--c1:#1c4587;--c1s:#e6eefb;--c2:#17714c;--c2s:#e0f3e9;--c3:#8a2a66;--c3s:#f9e8f2;--c4:#a04410;--c4s:#fdeee3;--c5:#0b6c7d;--c5s:#dcf2f6;--c6:#4b3fa8;--c6s:#ecebfb;--c7:#5c6210;--c7s:#f1f2d8;--c8:#a81d38;--c8s:#fce8ea;"
dark="--bg:#0c1512;--pan:#14201b;--soft:#111c18;--ink:#e8f2ec;--mut:#a0b5aa;--line:#2a3b33;--c0:#69d6a5;--c0s:#163a2b;--c1:#8db4ff;--c1s:#1b2c4d;--c2:#6fd3a5;--c2s:#143a2c;--c3:#f29ad0;--c3s:#42203a;--c4:#f5ac7d;--c4s:#44291b;--c5:#6fd0e2;--c5s:#133a43;--c6:#b9b0ff;--c6s:#2d2a55;--c7:#cfd678;--c7s:#33371b;--c8:#ff9dab;--c8s:#471f28;"
k="--c1k:#1a3f7c;--c2k:#115a42;--c3k:#702353;--c4k:#8c3f16;--c5k:#0b5866;--c6k:#3e3687;--c7k:#545a16;--c8k:#8b1a31;"
c=re.sub(r':root\{color-scheme:light;.*?--gold:',':root{color-scheme:light;'+light+k+'--gold:',c,1,re.S)
c=re.sub(r'(:root\[data-theme=dark\]\{color-scheme:dark;).*?--red:',lambda m:m[1]+dark+'--red:',c,1,re.S)
c=c.replace('--gold:#f5b82e','--gold:#f4b740').replace('--a:var(--c1);--as:var(--c1s);--arz','--a:var(--c0);--as:var(--c0s);--arz')
c=c.replace('--on:#0f1420','--on:#0c1512')
# drop old home/hero
i=c.index('/* home */');j=c.index('/* lessons */')
keep='''.sec{padding-block:clamp(34px,5vw,64px)}
.sec>.wrap>h2{margin-bottom:18px}
.alt{background:var(--soft)}
.books{display:grid}
.book{text-decoration:none;display:grid;gap:8px;position:relative}
.book::before{content:"";position:absolute;inset:0 auto 0 0}
.book .n{font:700 52px/1 Anek,sans-serif}
.bar{border-radius:9px;background:var(--line);overflow:hidden}
.bar i{display:block;height:100%;background:var(--gold);border-radius:9px;transition:width .4s}
.book .bar{background:#ffffff40}
'''
c=c[:i]+'/* home */\n'+keep+c[j:]
c=re.sub(r'\n@media\(min-width:640px\) and \(max-width:1100px\)\{\.books.*','',c,flags=re.S)
c=re.sub(r'\n\.scn\{.*?\n','\n',c)
c=c.replace(".hero .wrap{grid-template-columns:1fr;min-height:0;gap:0}.hero .tx{padding:28px 0 6px}.hero .art{margin-inline:-16px;-webkit-mask-image:none;mask-image:none}\n.books{grid-template-columns:1fr}.book{min-height:150px}\n","")
c=re.sub(r'\.stats[^}]*\}','',c);c=re.sub(r'\.how[^}]*\}','',c)
c=c.replace('var(--c1)}.tabs','var(--c0)}.tabs').replace('.tabs a[aria-current]{color:var(--c1)','.tabs a[aria-current]{color:var(--c0)').replace('accent-color:var(--c1)','accent-color:var(--c0)').replace('#sheet h2 .ar{color:var(--c1)','#sheet h2 .ar{color:var(--c0)')
for n in range(1,9):
    c=c.replace(f'[data-bk="{n}"]{{',f'[data-bk="{n}"]{{--ak:var(--c{n}k);',1)
v=open('v8.css').read()+'\n'+open('v9.css').read()
v=v.replace('[data-bk="1"]{--a','[data-bk="1"]{--ak:var(--c1k);--a',1).replace('[data-bk="8"]{--a','[data-bk="8"]{--ak:var(--c8k);--a',1)
i=c.index('@media(prefers-reduced-motion')
o=c[:i]+v+'\n'+c[i:]
o=o.replace('Anek,Hind,sans-serif','NSB,serif').replace('Anek,sans-serif','NSB,serif').replace('Hind,sans-serif','NSn,sans-serif')
assert 'Hind' not in o and 'Anek' not in o
open('app.css','w').write(o)
