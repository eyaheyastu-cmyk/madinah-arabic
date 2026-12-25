import re
C=dict(zip("بتثجحخدذرزسشصضطظغفقكلمنه","ব ত ছ জ হ খ দ য র য স শ স দ ত য গ ফ ক ক ল ম ন হ".split()))
CONJ={'ব':'ব্ব','ত':'ত্ত','দ':'দ্দ','জ':'জ্জ','ক':'ক্ক','ল':'ল্ল','ম':'ম্ম','ন':'ন্ন','র':'র্র','স':'স্স','ফ':'ফ্ফ','ছ':'ছ্ছ'}
V={'a':'া','i':'ি','u':'ু','':''}; I={'a':'আ','i':'ই','u':'উ','':''}
def norm(t):
    t=re.sub(r'[\[\]]','',t).replace('آ','أَا').replace('هٰ','هَا').replace('ٰ','َا').replace('ٱ','ا').replace('ـ','')
    return t.replace('الله','اللَّه').replace('اللَّه','اللَّاه') if 0 else t
def word(w,first=True):
    # tokens: (letter, shadda, vowel)
    toks=[]
    for ch in w:
        if ch in 'ًٌٍَُِّْ':
            if toks:
                if ch=='ّ':toks[-1][1]=True
                else: toks[-1][2]={'َ':'a','ُ':'u','ِ':'i','ً':'an','ٌ':'un','ٍ':'in','ْ':'0'}[ch]
        elif '\u0621'<=ch<='\u064a': toks.append([ch,False,''])
    out='';prev='';i=0
    L=[t[0] for t in toks]
    def isv(j): return toks[j][2] not in('','0')
    while i<len(toks):
        c,s,v=toks[i]
        # wasl alif + lam
        if c=='ا' and i+1<len(toks) and toks[i+1][0]=='ل' and v=='' and (i==0 or i==1 and L[0] in 'وبف' ) and (toks[i+1][2]=='0' or (i+2<len(toks) and toks[i+2][1])):
            sun=toks[i+1][2]!='0'
            if i==0: out+='আ' if first else ''
            if not sun: out+='ল'
            i+=2; prev='a'; continue
        if c=='ا' and i==0:
            if first: out+=I.get(v or 'i','ই')
            i+=1;prev=v or 'i';continue
        if c=='ا' or c=='ى':
            if v=='' : i+=1; continue   # long a / silent
        if c=='ة': cc='ত'
        elif c in 'ءأإؤئ': cc=''
        elif c=='ع': cc='‘'
        elif c=='و':
            if v in('','0') and not s:
                if prev=='a': out+='ও'
                elif prev=='u' and out[-1] in 'ুউ': out=out[:-1]+{'ু':'ূ','উ':'ঊ'}[out[-1]]
                i+=1; continue
            cc='ও'
        elif c=='ي':
            if v in('','0') and not s:
                if prev=='a' : out+='ই'
                elif prev=='i' and out[-1] in 'িই': out=out[:-1]+{'ি':'ী','ই':'ঈ'}[out[-1]]
                i+=1; continue
            cc='য়'
        else: cc=C[c]
        n=v.endswith('n'); vv=v[:1] if v!='0' else ''
        if cc in('','‘'): 
            if cc=='' and out and out[-1] in 'াআ' and vv in('i','u'): out+='-'
            out+=cc+(I[vv] if vv else ('’' if cc=='' else ''))
        elif cc=='ও':
            if s: out+='ও'
            out+={'a':'ওয়া','i':'ওয়ি','u':'উ','':'ও'}[vv]
        elif cc=='য়':
            if s and prev=='i': out+='য়্য'+V[vv]
            elif (prev=='i' and vv=='a') or (prev=='u' and vv=='u' and not s): out+='য়'+V[vv]
            else: out+={'a':'ইয়া','i':'ইয়ি' if s else 'ই','u':'ইউ','':'ই'}[vv]
        else:
            if s: out+= (CONJ.get(cc,cc+cc))
            else: out+=cc
            out+=V[vv]
        if n: out+='ন'
        prev=vv; i+=1
    return out
W1=('وصل','وقف','وضع','وهب','وزن','وجب','وجد','وقت','وجه','واجب','وزع','وفد')
W0=('ورق','ولد','وزير','واحد','واحدة','واقف','واسع','وسخ')
def art(core):
    """after ال : returns (linking consonant, rest)"""
    r=core
    if len(r)>1 and 'ّ' in r[1:3]:           # sun letter
        c=C.get(r[0],'ল'); r=r[0]+r[1:].replace('ّ','',1)
        return c,word(r)
    return 'ল',word(r)
def link(res,c,rest,sep):
    if res[-1] and res[-1][-1] in 'ীূ': res[-1]=res[-1][:-1]+{'ী':'ি','ূ':'ু'}[res[-1][-1]]
    res[-1]+=c; res.append(rest) if sep==' ' else None
def tr(t):
    t=norm(t).replace('مِائَ','مِئَ')
    t=re.sub('ا(ً)',r'\1',t); t=re.sub('ً(ا|ى)','ً',t)
    res=[];first=True;last=''
    for w in t.split():
        p=re.sub(r'[^.،؟!…]','',w); core=re.sub(r'[.،؟!…/←]','',w)
        if not core:
            res.append('/' if w=='/' else '→'); first=True; continue
        pre=''
        k=re.sub('[^\u0621-\u064a]','',core)
        if core.startswith('وَ') and len(k)>2 and k not in W0 and not k.startswith(W1): pre='ওয়া'; core=core[2:]; k=k[1:]
        e={'ُ':'ু','ِ':'ি','َ':'া'}.get(core[-1],'')
        if core.startswith('ا') and not first and not pre and res and last[-1:] in 'ًٌٍ' and last: res[-1]+='ি'
        if pre and core.startswith('لْ'): res.append(pre+'ল-'+word(core[2:]))
        elif k=='لله': res.append((pre and pre+'-')+'লিল্লাহ'+e)
        elif k=='الله':
            if pre: res.append('ওয়াল্লাহ'+e)
            elif first: res.append('আল্লাহ'+e)
            else: res.append('ল্লাহ'+e) if 0 else res.__setitem__(-1,(res[-1][:-1]+{'ী':'ি','ূ':'ু'}[res[-1][-1]] if res[-1][-1] in 'ীূ' else res[-1])+'ল্লাহ'+e)
        elif k in('الذي','التي','الذين','اللاتي'):
            x='ল্লা'+{'الذي':'যী','التي':'তী','الذين':'যীনা','اللاتي':'তী'}[k]
            if first: res.append('আ'+x)
            else: link(res,x,'','')
        elif re.match('ال',core) and k!='ال':
            c,r=art(re.sub('^الْ?','',core))
            if pre: res+=[pre+c,r]
            elif first: res.append('আ'+c+'-'+r)
            else: link(res,c,r,' ')
        elif re.match('لِلْ|لِل.ّ',core):
            c,r=art(re.sub('^لِلْ?','',core)); res+=[(pre and pre+'-')+'লি'+c,r]
        elif core.startswith('ا') and not first and not pre: res[-1]+=word(core,False)
        elif core.startswith('ا') and pre: res.append(pre+word(core,False))
        else: res.append((pre and pre+'-')+word(core))
        first=bool(p); last=core
        res[-1]+=p.replace('،',',').replace('؟','?').replace('.','।')
    return ' '.join(res).replace('বানগলা','বাংলা').replace('ঊলা','উলা')
if __name__=='__main__':
    for l in open('content.txt'):
        if l[:2] in('V ','X '): print(l.split('|')[0][2:],'=>',tr(l[2:].split('|')[0]))
        if l[:2]=='D ': print(l.split('|')[1],'=>',tr(l.split('|')[1]))
