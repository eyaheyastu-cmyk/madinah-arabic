import json,re,base64,subprocess,glob,os
from tr import tr
import sys; os.chdir('..'); sys.path.insert(0,'src'); os.makedirs('dist',exist_ok=True)
from ay2 import words
from chk import find
bnnames=dict((c['id'],(c['transliteration'])) for c in json.load(open('vendor/quran/quran_en.json')))
SN={12:'ইউসুফ',17:'আল-ইসরা',96:'আল-আলাক',2:'আল-বাকারা',50:'কাফ',16:'আন-নাহল',1:'আল-ফাতিহা',91:'আশ-শামস',55:'আর-রহমান',75:'আল-কিয়ামাহ',20:'ত্বহা',48:'আল-ফাতহ',110:'আন-নাসর',114:'আন-নাস',7:'আল-আরাফ',36:'ইয়াসীন',28:'আল-কাসাস',95:'আত-তীন',106:'কুরাইশ',56:'আল-ওয়াকিয়া',109:'আল-কাফিরুন',9:'আত-তাওবা',88:'আল-গাশিয়াহ',71:'নূহ',6:'আল-আনআম',3:'আলে ইমরান',84:'আল-ইনশিকাক',49:'আল-হুজুরাত',18:'আল-কাহফ',42:'আশ-শূরা',33:'আল-আহযাব',30:'আর-রূম',10:'ইউনুস',98:'আল-বাইয়িনাহ',43:'আয-যুখরুফ',24:'আন-নূর',39:'আয-যুমার',22:'আল-হাজ্জ',69:'আল-হাক্কাহ',41:'ফুসসিলাত',19:'মারইয়াম',61:'আস-সাফ',72:'আল-জিন',34:'সাবা',40:'গাফির',29:'আল-আনকাবুত',27:'আন-নামল',64:'আত-তাগাবুন',80:'আবাসা',78:'আন-নাবা',57:'আল-হাদীদ',46:'আল-আহকাফ',102:'আত-তাকাসুর',93:'আদ-দুহা',11:'হুদ',62:'আল-জুমুআ',31:'লুকমান',4:'আন-নিসা',101:'আল-কারিয়াহ',90:'আল-বালাদ',112:'আল-ইখলাস',94:'আল-ইনশিরাহ',38:'সাদ',97:'আল-কদর',111:'আল-মাসাদ',73:'আল-মুযযাম্মিল',105:'আল-ফীল',14:'ইবরাহীম',35:'ফাতির',23:'আল-মুমিনুন',81:'আত-তাকভীর',5:'আল-মায়িদা',13:'আর-রাদ',83:'আল-মুতাফফিফীন',26:'আশ-শুআরা',99:'আয-যিলযাল',47:'মুহাম্মাদ',87:'আল-আলা',59:'আল-হাশর',21:'আল-আম্বিয়া',108:'আল-কাওসার',89:'আল-ফাজর'}
SN={**dict(enumerate(['আল-ফাতিহা', 'আল-বাকারা', 'আলে-ইমরান', 'আন-নিসা', 'আল-মায়িদা', 'আল-আনআম', 'আল-আরাফ', 'আল-আনফাল', 'আত-তাওবা', 'ইউনুস', 'হুদ', 'ইউসুফ', 'আর-রাদ', 'ইবরাহীম', 'আল-হিজর', 'আন-নাহল', 'আল-ইসরা', 'আল-কাহফ', 'মারইয়াম', 'ত্বহা', 'আল-আম্বিয়া', 'আল-হাজ্জ', 'আল-মুমিনুন', 'আন-নূর', 'আল-ফুরকান', 'আশ-শুআরা', 'আন-নামল', 'আল-কাসাস', 'আল-আনকাবুত', 'আর-রূম', 'লুকমান', 'আস-সাজদা', 'আল-আহযাব', 'সাবা', 'ফাতির', 'ইয়াসীন', 'আস-সাফফাত', 'সোয়াদ', 'আয-যুমার', 'গাফির', 'ফুসসিলাত', 'আশ-শূরা', 'আয-যুখরুফ', 'আদ-দুখান', 'আল-জাসিয়া', 'আল-আহকাফ', 'মুহাম্মাদ', 'আল-ফাতহ', 'আল-হুজুরাত', 'কাফ', 'আয-যারিয়াত', 'আত-তূর', 'আন-নাজম', 'আল-কামার', 'আর-রহমান', 'আল-ওয়াকিয়া', 'আল-হাদীদ', 'আল-মুজাদালা', 'আল-হাশর', 'আল-মুমতাহিনা', 'আস-সাফ', 'আল-জুমুআ', 'আল-মুনাফিকুন', 'আত-তাগাবুন', 'আত-তালাক', 'আত-তাহরীম', 'আল-মুলক', 'আল-কলম', 'আল-হাক্কা', 'আল-মাআরিজ', 'নূহ', 'আল-জিন', 'আল-মুযযাম্মিল', 'আল-মুদ্দাসসির', 'আল-কিয়ামাহ', 'আল-ইনসান', 'আল-মুরসালাত', 'আন-নাবা', 'আন-নাযিআত', 'আবাসা', 'আত-তাকভীর', 'আল-ইনফিতার', 'আল-মুতাফফিফীন', 'আল-ইনশিকাক', 'আল-বুরূজ', 'আত-তারিক', 'আল-আলা', 'আল-গাশিয়া', 'আল-ফাজর', 'আল-বালাদ', 'আশ-শামস', 'আল-লাইল', 'আদ-দুহা', 'আশ-শারহ', 'আত-তীন', 'আল-আলাক', 'আল-কদর', 'আল-বাইয়িনা', 'আয-যিলযাল', 'আল-আদিয়াত', 'আল-কারিয়া', 'আত-তাকাসুর', 'আল-আসর', 'আল-হুমাযা', 'আল-ফীল', 'কুরাইশ', 'আল-মাউন', 'আল-কাউসার', 'আল-কাফিরুন', 'আন-নাসর', 'আল-মাসাদ', 'আল-ইখলাস', 'আল-ফালাক', 'আন-নাস'],1)),**SN}
EM=dict(x.strip().split('=') for x in open('src/em.txt'))
EM.update(fig='',sitting='person+chair',hankies='',openquran='open-book+sparkles',brokenleg='face-with-head-bandage',guard='man+door')
EM.setdefault('sc3','')
pc=lambda n:EM.get(n,n)
M=json.load(open('src/M.json'))
L=[]
LINES=[(1,x) for x in open('src/content.txt')]+[(2,x) for x in open('src/content2.txt')]+[(3,x) for x in open('src/content3.txt')]+[(4,x) for x in open('src/content4.txt')]+[(5,x) for x in open('src/content5.txt')]+[(6,x) for x in open('src/content6.txt')]+[(7,x) for x in open('src/content7.txt')]+[(8,x) for x in open('src/content8.txt')]
for bk,ln in LINES:
    ln=ln.rstrip('\n')
    if not ln: continue
    k,s=ln[0],ln[2:]
    if '‖' in s:
        g=[]
        for i,x in enumerate([s] if k=='N' else s.split('|')):
            h=[]
            for y in (x.split(';') if k=='P' and i==1 else [x]):
                if '‖' in y: y,z=(t.strip() for t in y.split('‖')); M['o' if k=='P' and i==1 else 'x' if k=='P' and i==3 else k][y]=z
                h.append(y)
            g.append(';'.join(h))
        s='|'.join(g)
    f=0; f=[x.strip() for x in s.split('|')]
    if k=='#': l=dict(bk=bk,no=int(f[0]),a=f[1],b=f[2],e=f[3],pg=f[4],im=pc(f[5]),sc=pc(f[6]) if len(f)>6 else '',v=[],r=[],d=[],q=[],p=[],w=[]); L.append(l)
    elif k=='>': l['i'],l['ie']=f
    elif k=='V':
        assert len(f)==5,ln
        l['v'].append(dict(a=f[0],b=f[1],e=f[2],i=pc(f[3]),p=f[4],t=tr(f[0])))
    elif k=='R': l['r'].append(dict(b=f[0],e=f[1],x=[]))
    elif k=='N': l['r'][-1]['x'].append(dict(k='N',b=s,e=M['N'][s]))
    elif k in'Tt': l['r'][-1]['x'].append(dict(k=k,b=s))
    elif k=='X': assert len(f)==3,ln; l['r'][-1]['x'].append(dict(k='X',a=f[0],b=f[1],e=f[2],t=tr(f[0])))
    elif k=='B':
        x=l['r'][-1]['x']
        if x and x[-1]['k']=='B': assert len(x[-1]['r'][0])==len(f),ln; x[-1]['r'].append(f); x[-1]['e'].append([M['B'].get(c,'') for c in f])
        else: x.append(dict(k='B',r=[f],e=[[M['B'].get(c,'') for c in f]]))
    elif k=='D': assert len(f)==4,ln; l['d'].append(dict(w=f[0],a=f[1],b=f[2],e=f[3],t=tr(f[1])))
    elif k=='Q':
        if bk>=2:
            assert len(f)==6,ln
            w,a,b=find(f[0],f[1]);assert a is not None,ln
            f=[f[0],a,b,','.join(str(a+int(x)) for x in f[2].split(','))]+f[3:]
        assert len(f)==7,ln
        w=words(f[0]);a,b=int(f[1]),int(f[2]);assert b<len(w),ln
        l['q'].append(dict(w=w[a:b+1],h=[int(x)-a for x in f[3].split(',')],b=f[4],e=f[5],n=f[6],ne=M['Q'].get(f[6],f[6]),r=f[0],o=int(b+1-a<len(w)-(4 if w[0]=='بِسْمِ' else 0)),sb=SN[int(f[0].split(':')[0])],se=bnnames[int(f[0].split(':')[0])]))
    elif k=='P': o=f[1].split(';'); assert len(o)==3 and int(f[2])<3,ln; o=[x.strip() for x in o]; l['p'].append(dict(q=f[0],qe=M['P'].get(f[0],f[0]),o=o,oe=[M['o'].get(x,'') for x in o],c=int(f[2]),x=f[3],xe=M['x'].get(f[3],f[3])))
    elif k=='W': l['w'].append(dict(q=f[0],qe=M['W'][f[0]],a=f[1],t=tr(f[1])))
    else: raise Exception(ln)
assert len(L)==123

for l in L:
    for v in l['v']: v['t']=v['t'].replace('ওয়া-রা','ওয়ারা').replace('ওয়া-লুন','ওয়াইলুন') if v['a']=='وَيْلٌ' else v['t'].replace('ওয়া-রা','ওয়ারা')
    for v in l['v']+l['d']+l['w']:
        if v['a'].startswith('وَيْلٌ'): v['t']=v['t'].replace('ওয়া-লুন','ওয়াইলুন')
        for p in ('وَسِيط','وَعَدَ','وَلَجَ','وَقَعَ','وَقَى','وَلَدَ','وَفَّق','وُلِدَ','وَثَنٌ','وَدَاعٌ','وَاصَلَ','وَصْفَةٌ','وَثِقَ'):
            if v['a'].startswith(p) or (' '+p) in v['a'] and p=='وَفَّق': v['t']=v['t'].replace('ওয়া-','ওয়া')
# --- more Quran
def vs(r):
    w=words(r); return w[4:] if r.endswith(':1') and r!='1:1' and w[0]=='بِسْمِ' else w
T={}
for lg in('bn','en'):
    for c in json.load(open(f'vendor/quran/quran_{lg}.json')):
        for v in c['verses']: t=v['translation'].replace('[','(').replace(']',')').strip(); T[lg,f"{c['id']}:{v['id']}"]=t.replace('"','') if t.count('"')%2 else t
def nm(r): s=int(r.split(':')[0]); return dict(r=r,sb=SN[s],se=bnnames[s])
BY={(l['bk'],l['no']):l for l in L}
for ln in open('src/more1.txt'):
    k,r,ph,hi,bn,en,nb,ne=ln.rstrip('\n').split('|')
    full=vs(r)
    if ph=='*': p=full
    else: w,a,b=find(r,ph); p=w[a:b+1]
    l=BY[tuple(map(int,k.split('.')))]
    if any(q['r']==r and q['w']==p for q in l['q']): print('dup',k,r)
    l['q'].append(dict(w=p,h=[int(x) for x in hi.split(',')],b=bn,e=en,n=nb,ne=ne,o=int(len(p)<len(full)),**nm(r)))
drop=set();over={};note={}
for ln in open('src/ov.txt'):
    f=ln.rstrip('\n').split('|')
    if f[0]=='-': drop|=set(f[1:])
    elif f[0]=='=': over[f[1]]=(f[2],int(f[3]))
    else: note[f[1]]=f[2:]
WQ={a:(f'{k[0]}:{k[1]}',i) for a,en,form,k,i in json.load(open('src/wq.json')) if a not in drop}
WQ.update(over); seen=set(); ny=0
for l in L:
    for v in l['v']:
        if v['a'] in WQ and v['a'] not in seen:
            seen.add(v['a']); r,i=WQ[v['a']]; w=vs(r); n=note.get(v['a'],['','']); ny+=1
            v['y']=dict(w=w,h=[i],b=T['bn',r],e=T['en',r],n=n[0],ne=n[1],o=0,**nm(r))
print('word ayat',ny,'unused',set(note)-seen,set(over)-seen)
SU=[];i=0
for ln in open('src/sura.txt'):
    ln=ln.rstrip('\n')
    if ln[:2]=='S ':
        c=ln[2:];i=0;s=int(c.split(':')[0]);SU.append(dict(s=s,k=int(':' in c),b='আয়াতুল কুরসি' if ':' in c else SN[s],e='Ayat al-Kursi' if ':' in c else bnnames[s],y=[]));continue
    i+=1; r=c if ':' in c else f'{c}:{i}'; w=vs(r); g=[x.split('=') for x in ln.split('|')]; assert len(w)==len(g),r
    SU[-1]['y'].append(dict(w=[[x]+y for x,y in zip(w,g)],b=T['bn',r],e=T['en',r],n=int(r.split(':')[1])))
DU=[]
for ln in open('src/dua.txt'):
    r,ph,tb,te,bn,en=ln.rstrip('\n').split('|')
    if ph=='*': a,b=map(int,r.split(':')[1].split('-')); p=sum((vs(f'20:{x}') for x in range(a,b+1)),[]); assert p[0].startswith('ق'); p=p[1:]
    else: w,a,b=find(r,ph); p=w[a:b+1]
    DU.append(dict(w=p,h=[],b=bn,e=en,n='',ne='',o=0,tb=tb,te=te,**nm(r)))
print('total ayat',sum(len(l['q']) for l in L)+ny+sum(len(s['y']) for s in SU)+len(DU))
N="ا আলিফ আ|ب বা ব|ت তা ত|ث ছা ছ (th)|ج জীম জ|ح হা হ (গলা থেকে)|خ খা খ|د দাল দ|ذ যাল য (dh)|ر রা র|ز যা য (z)|س সীন স|ش শীন শ|ص সোয়াদ স (মোটা)|ض দোয়াদ দ (মোটা)|ط তোয়া ত (মোটা)|ظ যোয়া য (মোটা)|ع আইন আ (গলা থেকে)|غ গাইন গ (নরম)|ف ফা ফ|ق ক্বাফ ক (গলার গভীর)|ك কাফ ক|ل লাম ল|م মীম ম|ن নূন ন|ه হা হ|و ওয়াও ও, উ|ي ইয়া ই, য়"
SY="أَلِف بَاء تَاء ثَاء جِيم حَاء خَاء دَال ذَال رَاء زَاي سِين شِين صَاد ضَاد طَاء ظَاء عَيْن غَيْن فَاء قَاف كَاف لَام مِيم نُون هَاء وَاو يَاء".split()
EN='alif: ā|bā: b|tā: t|thā: th as in think|jīm: j|ḥā: deep breathy h|khā: kh as in loch|dāl: d|dhāl: th as in this|rā: rolled r|zāy: z|sīn: s|shīn: sh|ṣād: heavy s|ḍād: heavy d|ṭā: heavy t|ẓā: heavy dh|‘ayn: from the throat|ghayn: gargled gh|fā: f|qāf: k from deep in the throat|kāf: k|lām: l|mīm: m|nūn: n|hā: h|wāw: w, ū|yā: y, ī'.split('|')
AL=[]
for x,y,z in zip(N.split('|'),SY,EN):
    c,n,b=x.split(' ',2); AL.append([c,n,b,(f'{c} ـ{c}' if c in 'ادذرزو' else f'{c}ـ ـ{c}ـ ـ{c}'),y,z])
import t125
G125,W125=t125.build(T)
Q0=lambda r,w,h,o=0,bn=None,en=None:dict(w=w,h=h,b=bn or T['bn',r],e=en or T['en',r],n='',ne='',o=o,**nm(r))
TP=[dict(a=o['a'],t=o['t'],r=o['r'],c=o['c'],b=o['b'],e=o['e'],g=o['g'],tr=tr(o['a']),y=Q0(o['ref'],o['w'],o['hl'],o['o'],o['xb'],o['xe']),x=[Q0(r,w,h) for r,w,h in o['x']]) for o in W125]
for o in TP: o['tr']=o['tr'].replace('ওয়া-','ওয়া')
nq=sum(1+len(o['x']) for o in TP);print('top125 ayat',nq,'all',nq+sum(len(l['q']) for l in L)+ny+sum(len(s['y']) for s in SU)+len(DU))
TG=[dict(b=g['b'],e=g['e'],i=g['i']) for g in G125]
UI=open('src/icx.txt').read().split()
used={x for s in [v['i'] for l in L for v in l['v']]+[l['im'] for l in L]+[l['sc'] for l in L]+[g['i'] for g in TG]+UI for x in s.split('+')};used.discard('')
IMG={n:'data:image/webp;base64,'+base64.b64encode(open(f'pictures/{n}.webp','rb').read()).decode() for n in sorted(used)}
j=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
QN=[[SN[c['id']],c['transliteration'],c['total_verses'],c['name'],int(c['type']=='medinan')] for c in json.load(open('vendor/quran/quran_en.json'))];assert len(QN)==114 and sum(x[2] for x in QN)==6236
_n=lambda t:re.sub('[^\u0621-\u064a ]','',t).split()
for x in DU:
    s_,v_=x['r'].split(':');v_=v_.split('-')
    if _n(' '.join(x['w']))!=[w for k in range(int(v_[0]),int(v_[-1])+1) for w in _n(' '.join(vs(f'{s_}:{k}')))]: x['o']=1
print('partial duas',sum(x['o'] for x in DU),'of',len(DU))
h=open('src/shell.html').read().replace('/*JS*/',open('src/app.js').read()).replace('/*CSS*/',open('src/app.css').read()).replace('/*LESSONS*/',j(L)).replace('/*LETTERS*/',j(AL)).replace('/*SURAS*/',j(SU)).replace('/*DUAS*/',j(DU)).replace('/*TOP*/',j(TP)).replace('/*QNAMES*/',j(QN)).replace('/*TOPG*/',j(TG)).replace('/*QWORDS*/',str(sum(len(x[1]) for x in t125.AL)))
import zlib
from ay2 import d as SIMPLE
BS='بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ '
def arv(s_,a):
    t=SIMPLE[s_,a].replace('۞','').strip()
    return ' '.join(t.split()[4:]) if a==1 and s_ not in(1,9) else t
KEY=[(s_+1,a+1) for s_,q in enumerate(QN) for a in range(q[2])]
bare=lambda t:re.sub('[^\u0621-\u064a ]','',t).replace('ٱ','ا').split()[:4]
print('odd basmala',[(s_,SIMPLE[s_,a][:44]) for s_,a in KEY if a==1 and s_ not in(1,9) and bare(SIMPLE[s_,a])!=bare(BS)])
assert all(a!=1 or s_ in(1,9) or bare(SIMPLE[s_,a])==bare(BS) for s_,a in KEY)
QT=[arv(*k) for k in KEY]+[T['bn',f'{a}:{b}'] for a,b in KEY]+[T['en',f'{a}:{b}'] for a,b in KEY]
QT=[' '.join(x.split()) for x in QT];assert len(QT)==18708 and all(QT)
QZ=base64.b64encode(zlib.compress('\n'.join(QT).encode(),9)).decode()
txt=''.join(sorted(set(h)|set(''.join(QT))|set('০১২৩৪৫৬৭৮৯।‘’')))
open('src/chars.txt','w').write(txt)
BU='U+964-965,U+980-9FF,U+200C-200D,U+25CC';LU='U+20-FF,U+2010-201F,U+2026';EU='U+100-17F,U+1E00-1EFF,U+2B0-2FF'
D2=''
F=[('Amiri','amiri/amiri-arabic-400-normal','400','U+600-6FF'),('Quran',D2+'scheherazade-new/scheherazade-new-arabic-400-normal','400','U+600-6FF,U+FD3E-FD3F')]
nn=D2+'noto-sans-bengali/noto-sans-bengali-';nb=D2+'noto-serif-bengali/noto-serif-bengali-'
F+=[('NSn',nn+f'{x}-{w}-normal',w,u) for x,u in(('bengali',BU),('latin',LU)) for w in('400','600')]+[('NSn',nn+'latin-ext-400-normal','400',EU)]+[('NSB',nb+'bengali-700-normal','700',BU),('NSB',nb+'latin-700-normal','700',LU),('NSB',nb+'latin-ext-700-normal','700',EU)]
css=''
for i,(fam,p,w,ur) in enumerate(F):
    o=f'src/f{i}.woff2'
    subprocess.run(['pyftsubset',f'vendor/fonts/{p}.woff2','--text-file=src/chars.txt','--layout-features=*','--flavor=woff2','--no-hinting',f'--output-file={o}'],check=True)
    print(p,os.path.getsize(o))
    css+=f'@font-face{{font-family:"{fam}";font-weight:{w};font-display:swap;src:url(data:font/woff2;base64,{base64.b64encode(open(o,"rb").read()).decode()}) format("woff2");unicode-range:{ur}}}\n'
h=h.replace('<noscript>','<script type="text/plain" id="qz">'+QZ+'</script>\n<noscript>',1)
h=h.replace('/*FONTS*/',css).replace('/*IMAGES*/',j(IMG))
open('dist/Madinah-Arabic.html','w').write(h)
print(os.path.getsize('dist/Madinah-Arabic.html')/1024,'KB', sum(len(l['v']) for l in L),'words')

json.dump(dict(js=open('src/app.js').read().replace('/*QNAMES*/',j(QN)),css=open('src/app.css').read(),shell=open('src/shell.html').read(),data='const L='+j(L)+',AL='+j(AL)+',SU='+j(SU)+',DU='+j(DU)+',TP='+j(TP)+',TG='+j(TG)+',QW='+str(sum(len(x[1]) for x in t125.AL))+';',imgs=sorted(used),qz=QZ,F=[[a,p,w,u] for a,p,w,u in F]),open('src/pieces.json','w'))
