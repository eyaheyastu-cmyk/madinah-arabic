/* Keeps the site working without the internet. Pages come from the network first; a page seen before, or the app itself, takes
   over when there is none. Files whose name carries their content never change, so those come from the cache. */
const VERSION = '%VERSION%', ROOT = registration.scope, NAME = 'madinah ' + new URL(ROOT).pathname + ' ';
const SHELL = [/*SHELL*/], DATA = [/*DATA*/], PARTS = [/*PARTS*/];      // DATA: the lessons in English, in Bangla, then the Sirah section; PARTS: the texts of that section, in s/
const FILES = NAME + 'files ' + VERSION, PAGES = NAME + 'pages', KEPT = NAME + 'kept';      // "kept" holds what the reader saved on purpose

addEventListener('install', e => e.waitUntil((async () => {
  /* the lessons in the language this reader already has, so that an update never leaves the site without them */
  const had = [];
  for (const k of await caches.keys()) if (k.startsWith(NAME)) had.push(...(await (await caches.open(k)).keys()).map(r => r.url));
  const data = DATA.filter(f => had.some(u => u.startsWith(ROOT + f.split('.')[0] + '.')));
  await (await caches.open(FILES)).addAll([...SHELL, ...data].map(f => new Request(ROOT + f, { cache: 'reload' })));
  await skipWaiting();
})()));
addEventListener('activate', e => e.waitUntil((async () => {
  /* older files of ours, also those of the first version of the site; other sites at this address keep theirs */
  for (const k of await caches.keys()) if ((k.startsWith(NAME + 'files') && k != FILES) || /^madinah-[0-9a-f]{10}$/.test(k)) await caches.delete(k);
  /* texts that have a newer version */
  const kept = await caches.open(KEPT);
  for (const { url } of await kept.keys()) if (url.startsWith(ROOT + 's/') && !PARTS.includes(url.slice(ROOT.length + 2))) await kept.delete(url);
  await clients.claim();
})()));

/* the first visit loads its files before this worker runs, so the page sends their names */
addEventListener('message', e => {
  if (!e.data?.keep) return;
  e.waitUntil(Promise.all(e.data.keep.map(async u => {
    if (!u.startsWith(ROOT) || await caches.match(u)) return;
    const r = await fetch(u).catch(() => null);
    if (r?.ok) await (await caches.open(place(u))).put(u, r);
  })));
});
const isFile = u => /^\/(js|css|fonts|img|icons|q|s)\//.test(u.slice(ROOT.length - 1));
const place = u => (isFile(u) ? (/^\/(img|q|s)\//.test(u.slice(ROOT.length - 1)) ? KEPT : FILES) : PAGES);

async function page(req) {
  const u = req.url.split('#')[0], book = u.startsWith(ROOT + 'books/'), c = await caches.open(book ? KEPT : PAGES);     // a book that is a page of its own stays, like the texts
  const slow = new Promise(ok => setTimeout(ok, 4000));
  const net = fetch(req).then(async r => {
    if (r.ok && r.type == 'basic') {
      await c.put(u, r.clone());
      const k = await c.keys();
      if (!book && k.length > 120) await c.delete(k[0]);
    }
    return r;
  });
  const old = await c.match(u);
  if (old) return (await Promise.race([net.catch(() => null), slow])) || old;
  try { return await net; } catch {
    const at = u.slice(ROOT.length), bn = /^bn(\/|$)/.test(at), have = l => caches.match(ROOT + DATA[l]);       // DATA: English, Bangla
    if (!await have(+bn) && await have(+!bn)) return Response.redirect(ROOT + (bn ? at.replace(/^bn\/?/, '') : 'bn/' + at));     // only the other language is here
    const t = await (await caches.match(ROOT + `offline-${bn ? 'bn' : 'en'}.html`)).text();
    return new Response(t.replaceAll('__ROOT__', ROOT), { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
  }
}
async function file(req) {
  const old = await caches.match(req, { ignoreVary: true });
  const net = () => fetch(req).then(async r => { if (r.ok) await (await caches.open(place(req.url))).put(req, r.clone()); return r; });
  if (!old) return /\/img\//.test(req.url) ? net().catch(() => new Response('<svg xmlns="http://www.w3.org/2000/svg"/>', { headers: { 'Content-Type': 'image/svg+xml' } })) : net();     // an empty place, not a broken picture
  /* pictures and texts keep their name when they change: look for a newer copy once a month */
  if (place(req.url) == KEPT && Date.now() - Date.parse(old.headers.get('date') || 0) > 26e8) net().catch(() => {});
  return old;
}
addEventListener('fetch', e => {
  const { request: r } = e;
  if (r.method != 'GET' || !r.url.startsWith(ROOT)) return;
  if (r.mode == 'navigate') e.respondWith(page(r));
  else if (isFile(r.url)) e.respondWith(file(r));
});
