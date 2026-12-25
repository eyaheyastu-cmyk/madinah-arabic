import json,re,os,shutil,hashlib,base64,sys
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
P=json.load(open('src/pieces.json'));S='dist/website';A='dist/website-live'
CR='<!-- Madinah Arabic: see README -->'
js=P['js'];i=js.index('const L=/*LESSONS*/');k=js.index('\n',i);js=js[:i]+'const IMG=window.PICS||new Proxy({},{get:(_,n)=>"img/"+n+".webp"});'+js[k:]
m=re.search(r'const TP=/\*TOP\*/.*?;\n',js);js=js.replace(m[0],'')
assert '/*' not in re.sub(r'/\* .*?\*/','',js) or print([x for x in re.findall(r'/\*[A-Z]+\*/',js)]) is None
def html(live):
    h=P['shell']
    h=re.sub(r'<style>.*?</style>','<link rel="preload" href="fonts/f7.woff2" as="font" type="font/woff2" crossorigin>\n<link rel="stylesheet" href="css/app.css">',h,flags=re.S)
    first='''<section class="hero" data-ph="day"><div class="wrap"><div class="tx"><h1>আরবি শিখি, কুরআন বুঝি</h1><p>মদিনা আরবি বই ১ থেকে ৮ ধরে ১২৩টা ছোট লেসন, কুরআনের ১২৫টা দরকারি শব্দ, পুরো কুরআন বাংলা আর ইংরেজি অনুবাদসহ, আর ২৪টা দোয়া।</p><p lang="en">Learn Arabic, understand the Qur’an: Madinah Arabic Books 1 to 8 in 123 short lessons, in Bangla and English.</p></div></div></section>'''
    h=h.replace('style="outline:0"></main>','style="outline:0">'+first+'</main>')
    sc=''.join(f'<script defer src="js/pics-{n}.js"></script>\n' for n in range(1,5)) if live else ''
    h=re.sub(r'<script>\s*/\*JS\*/\s*</script>',lambda _:sc+'<script defer src="js/data.js"></script>\n<script defer src="js/app.js"></script>'+('' if live else '\n<script defer src="js/pwa.js"></script>'),h)
    if live: h=h.replace('</title>','</title>\n<meta name="claude:search" content="Interactive Arabic course in Bangla and English that follows the Madinah Arabic Reader books 1 to 8. A learner studies 123 short lessons with word cards, rules, dialogues, quizzes and verses from the Qur’an, learns the 125 most useful Qur’an words, reads the whole Qur’an with Bangla and English translations, copies verses with full references, studies short surahs word by word and plays practice games. Green and gold design with an illustrated mosque whose sky follows the time of day.">',1)
    else: h=h.replace('<meta property="og:type" content="website">','<meta property="og:type" content="website"><meta property="og:image" content="https://YOUR-DOMAIN/icons/share.jpg"><meta name="twitter:card" content="summary_large_image">\n<link rel="manifest" href="manifest.webmanifest">\n<link rel="apple-touch-icon" href="icons/icon-180.png">\n<meta name="apple-mobile-web-app-title" content="মদিনা আরবি">')
    return h
def w(p,t):
    os.makedirs(os.path.dirname(p),exist_ok=True);open(p,'wb' if isinstance(t,bytes) else 'w').write(t)
css=''.join(f'@font-face{{font-family:"{f}";font-weight:{wt};font-display:swap;src:url(../fonts/f{i}.woff2) format("woff2");unicode-range:{u}}}\n' for i,(f,p,wt,u) in enumerate(P['F']))+P['css']
shutil.copytree('static/icons',S+'/icons',dirs_exist_ok=True)
for d,live in((S,0),(A,1)):
    pass
    w(d+'/index.html',html(live));w(d+'/css/app.css',css);w(d+'/js/data.js',P['data'].replace('<\\/','</'))
    w(d+'/js/quran.js','window.QZ="'+P['qz']+'";\n')
    a=js
    if not live: a=a.replace(' alt="">',' alt="" loading="lazy" decoding="async">')
    a=a.replace('<!--INST-->','' if live else '<p id="inst" hidden style="margin:12px 0"><button class="btn p" id="ib">${icon(I.down)}${inl("ফোনে অ্যাপ হিসেবে রাখুন","Install as an app")}</button></p>')
    w(d+'/js/app.js',a)
    for i in range(len(P['F'])): w(f'{d}/fonts/f{i}.woff2',open(f'src/f{i}.woff2','rb').read())
B=lambda n:open(f'pictures/{n}.webp','rb').read()
I=P['imgs']
for n in I: w(f'{S}/img/{n}.webp',B(n))
q=-(-len(I)//4)
for c in range(4): w(f'{A}/js/pics-{c+1}.js','window.PICS=Object.assign(window.PICS||{},'+json.dumps({n:'data:image/webp;base64,'+base64.b64encode(B(n)).decode() for n in I[c*q:c*q+q]},indent=0)+');\n')
w(S+'/manifest.webmanifest',json.dumps(dict(id='./',name='মদিনা আরবি | Madinah Arabic',short_name='মদিনা আরবি',description='আরবি শিখি, কুরআন বুঝি',lang='bn',start_url='./',scope='./',display='standalone',background_color='#f6f8f5',theme_color='#0c5e43',icons=[dict(src=f'icons/icon-{z}.png',sizes=f'{z}x{z}',type='image/png',purpose=pp) for z,pp in((192,'any'),(512,'any'))]+[dict(src='icons/maskable-512.png',sizes='512x512',type='image/png',purpose='maskable')],shortcuts=[dict(name='১২৫ শব্দ',url='./#top'),dict(name='প্র্যাকটিস',url='./#review'),dict(name='কুরআন',url='./#quran')]),ensure_ascii=False,indent=1))
w(S+'/js/pwa.js','''// Keeps the site working offline and offers "Install as an app".
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
let ask = null;
const show = () => { const p = document.getElementById('inst'); if (p) p.hidden = !ask; };
addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; show(); });
addEventListener('appinstalled', () => { ask = null; show(); });
new MutationObserver(show).observe(document.getElementById('main'), { childList: true });
document.addEventListener('click', async e => { if (!ask || !e.target.closest('#ib')) return; const a = ask; ask = null; a.prompt(); await a.userChoice.catch(() => {}); show(); });
''')
w(S+'/404.html','<!DOCTYPE html><html lang="bn"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>পাতাটা নেই | মদিনা আরবি</title><meta name="robots" content="noindex"><style>body{margin:0;min-height:100vh;display:grid;place-content:center;gap:12px;text-align:center;padding:24px;background:#0a4a35;color:#fff;font:18px/1.6 sans-serif}h1{margin:0}a{justify-self:center;background:#f4b740;color:#2a1c00;padding:12px 22px;border-radius:14px;text-decoration:none;font-weight:700}</style><h1>এই পাতাটা নেই</h1><p>ঠিকানাটা হয়তো ভুল। Page not found.</p><a href="/">প্রথম পাতায় যান</a></html>')
w(S+'/robots.txt','User-agent: *\nAllow: /\n')
w(S+'/_headers','/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n/img/*\n  Cache-Control: public, max-age=2592000\n/fonts/*\n  Cache-Control: public, max-age=2592000\n/sw.js\n  Cache-Control: no-cache\n')
fs=sorted(os.path.relpath(os.path.join(r,f),S) for r,_,x in os.walk(S) for f in x)
ver=hashlib.sha1(b''.join(open(f'{S}/{f}','rb').read() for f in fs if f!='sw.js')).hexdigest()[:10]
core=['./','css/app.css','js/data.js','js/app.js','js/quran.js','js/pwa.js','manifest.webmanifest','icons/icon-192.png']+[f'fonts/f{i}.woff2' for i in range(len(P['F']))]
w(S+'/sw.js',f'''// Offline copy of the site. Change VERSION whenever any file changes.
const VERSION = 'madinah-{ver}';
const CORE = {json.dumps(core)};
const PICS = {json.dumps(I)}.map(n => 'img/' + n + '.webp');
self.addEventListener('install', e => e.waitUntil((async () => {{
  const c = await caches.open(VERSION);
  await c.addAll(CORE.map(u => new Request(u, {{ cache: 'reload' }})));
  await Promise.allSettled(PICS.map(u => c.add(u)));
  self.skipWaiting();
}})()));
self.addEventListener('activate', e => e.waitUntil((async () => {{
  for (const k of await caches.keys()) if (k.startsWith('madinah-') && k !== VERSION) await caches.delete(k);
  await self.clients.claim();
}})()));
self.addEventListener('fetch', e => {{
  const r = e.request;
  if (r.method !== 'GET' || !r.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {{
    const c = await caches.open(VERSION);
    if (r.mode === 'navigate') {{
      try {{ return await fetch(r); }} catch (x) {{ return (await c.match('./')) || Response.error(); }}
    }}
    return (await c.match(r)) || fetch(r);
  }})());
}});
''')
print(ver,len(fs),'files',sum(os.path.getsize(f'{S}/{f}') for f in fs)//1024,'KB')
