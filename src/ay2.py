import json,re
d={(v['chapter'],v['verse']):v['text'] for v in json.load(open('vendor/quran/ara-quransimple.json'))['quran']}
def words(r):
    s,a=map(int,r.split(':'))
    return re.sub('[\u06d6-\u06ed]','',d[s,a]).split()
if __name__=='__main__':
  refs="12:19 17:9 96:4 2:2 50:42 16:66 1:2 91:1 91:2 55:5 17:1 75:10 20:5 48:29 110:1 114:1 114:2 7:73 36:63 2:115 2:252 28:83 95:3 106:3 2:35 1:6 56:77 96:1 109:6 20:12 9:40 88:12 71:28 6:76 3:35 84:1 2:24 49:10 2:5 18:13 3:110 42:15 55:13 33:34 30:4 10:48 98:3 3:140 43:51 24:35 88:13 39:73 22:19 55:50 18:19 69:7 41:10 12:43 28:27 19:10 30:22 49:13 61:6 72:18 2:69 36:80 2:136 48:24 34:13 41:12".split()
  for r in refs:
    w=words(r); print(r,' '.join(f'{x}/{i}' if i%3==0 else x for i,x in enumerate(w)))
