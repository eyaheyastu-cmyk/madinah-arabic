import re
from ay2 import words
def bare(w):
    w=re.sub('[\u064b-\u065f\u0670\u0640]','',w)
    return w.translate(str.maketrans('أإآٱىؤئ','ااااييي')).replace('ئ','ي')
def find(ref,phrase):
    w=words(ref); b=[bare(x) for x in w]; p=[bare(x) for x in phrase.split()]
    for i in range(len(b)-len(p)+1):
        if b[i:i+len(p)]==p: return w,i,i+len(p)-1
    return w,None,None
if __name__=='__main__':
    for l in open('src/content2.txt'):
        for m in re.finditer(r'[\u0621-\u065f\u0670-\u06d3][\u0980-\u09ff]|[\u0980-\u09ff][\u0621-\u06d3]',l): print('MIX',l[max(0,m.start()-15):m.end()+8])
        if l.startswith('Q '):
            f=l[2:].split('|'); w,a,b=find(f[0],f[1])
            if a is None: print('NOTFOUND',f[0],f[1],'\n   ',' '.join(w)[:400])
            else: print(f[0],' '.join(w[a:b+1]),'##',' '.join(w[a:b+1][int(x)] for x in f[2].split(',')))
