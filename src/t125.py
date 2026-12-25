import re,json,os,sys
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));sys.path.insert(0,'src')
from ay2 import words
from chk import bare,find
Q={(v['chapter'],v['verse']) for v in json.load(open('vendor/quran/ara-quransimple.json'))['quran']}
Q=sorted(Q)
def vs(r):
    w=words(r); return w[4:] if r.endswith(':1') and r!='1:1' and w[0]=='بِسْمِ' else w
N=lambda x:__import__('unicodedata').normalize('NFC',x)
AL=[(f'{a}:{b}',vs(f'{a}:{b}')) for a,b in Q];AL=[(r,w,[bare(x) for x in w],[N(x.replace('\u0670','')) for x in w]) for r,w in AL]
def fx():
    # patterns contain | inside groups; normalise hamza seats
    pass
G=[];W=[]
import unicodedata
for ln in open('src/top125.txt'):
    ln=ln.rstrip('\n')
    if ln.startswith('G '): b,e,i=ln[2:].split('|');G.append(dict(b=b,e=e,i=i,n=0));continue
    # fields: first 6 simple, then regex (has |), then ref..
    f=ln.split('|');h=f[:6];k=next(i for i in range(6,len(f)) if re.fullmatch(r'\d+:\d+',f[i]));rx='|'.join(f[6:k]);t=f[k:]
    assert len(t)==5,ln
    G[-1]['n']+=1;W.append(dict(a=h[0],t=h[1],r=h[2],c=int(h[3]),b=h[4],e=h[5],g=len(G)-1,rx=rx,ref=t[0],ph=t[1],hl=[int(x) for x in t[2].split(',')],xb=t[3],xe=t[4]))
def hit(o,B,V):
    p=o['rx']
    if p[0]=='~':
        return [i for i,x in enumerate(V) if re.fullmatch(N(p[1:]),x)]
    return [i for i,x in enumerate(B) if re.fullmatch(p,x)]
used=set()
for f in ['content','content2','content3','content4','content5','content6','content7','content8']:
    used|=set(re.findall(r'(?m)^Q ([\d:]+)',open(f'src/{f}.txt').read()))
used|=set(re.findall(r'(?m)^[\d.]+\|([\d:]+)\|',open('src/more1.txt').read()))
used|={o['ref'] for o in W}
def build(T,n=3,rep=False):
    S=set(used)
    for o in W:
        w,a,b=find(o['ref'],o['ph'])
        if a is None: print('MISS',o['a'],o['ref'],o['ph'],' '.join(bare(x) for x in w)[:300]);continue
        o['w']=w[a:b+1];o['o']=int(b+1-a<len(vs(o['ref'])))
        H=[(r,ws,h) for r,ws,B,V in AL if (h:=hit(o,B,V))]
        tot=sum(len(h) for _,_,h in H)
        c=[]
        for r,ws,h in H:
            if r in S or not 3<=len(ws)<=(14 if len(H)<60 else 11): continue
            L=len(T['bn',r]) if T else 0
            if T and (L>130 or len(T['en',r])>125): continue
            c.append((abs(len(ws)-6)+ (int(r.split(':')[0])*7%5)*.3,r,ws,h))
        c.sort();o['x']=[];ch=set()
        for s,r,ws,h in c:
            if r.split(':')[0] in ch: continue
            ch.add(r.split(':')[0]);o['x'].append((r,ws,h));S.add(r)
            if len(o['x'])==n:break
        if rep: print(o['a'],'book',o['c'],'mine',tot,'##',' '.join(o['w'][x] for x in o['hl']),'##',' | '.join(r+' '+' '.join(ws[i] for i in h) for r,ws,h in o['x']))
    return G,W
if __name__=='__main__':
    T={}
    for lg in('bn','en'):
        for c in json.load(open(f'vendor/quran/quran_{lg}.json')):
            for v in c['verses']: T[lg,f"{c['id']}:{v['id']}"]=v['translation']
    print(len(W),[g['n'] for g in G],sum(o['c'] for o in W));build(T,3,True)
