/* The saved pages, read as files: links, titles, languages, search engine data. No browser. */
import fs from 'node:fs';
import path from 'node:path';
import { WEB, check, finish, pages, read } from './help.mjs';

const all = ['404.html', 'bn/404.html', ...pages.map(p => p + 'index.html')];
const text = {}, ids = {};
for (const f of all) {
  text[f] = read(f);
  ids[f] = [...text[f].matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
}
const attr = (tag, a) => tag.match(new RegExp(`\\s${a}="([^"]*)"`))?.[1];
const url = text['index.html'].match(/<link rel="canonical" href="([^"]+)"/)?.[1];
const seen = { en: new Map(), bn: new Map() }, asked = new Map();
/* the parts of the site that are in Bangla only, and the pages whose places the app itself draws when they are asked for */
const bangla = p => /^(bn\/)?(tafheem|sirah)\//.test(p), drawn = f => /^(bn\/)?(tafheem\/|sirah\/(map|photos|timeline|people|topics)\/)/.test(f);
const exists = f => { if (!asked.has(f)) asked.set(f, fs.existsSync(path.join(WEB, f)) && fs.statSync(path.join(WEB, f)).isFile()); return asked.get(f); };

for (const f of all) {
  const t = text[f], lang = f.startsWith('bn/') ? 'bn' : 'en', lost = f.endsWith('404.html');
  const title = t.match(/<title>([^<]*)/)[1], desc = t.match(/<meta name="description" content="([^"]*)"/)[1];
  const body = t.slice(t.indexOf('<body')), shown = body.replace(/<script[\s\S]*?<\/script>|<noscript>[\s\S]*?<\/noscript>/g, '');
  check(f + ' language', t.includes(`<html lang="${lang}"`));
  check(f + ' title', title.length > 8 && title.length < 110, title);
  check(f + ' description', lost || (desc.length > 18 && desc.length < 330), desc.length + ' ' + desc);
  if (!lost) {
    check(f + ' title used twice', !seen[lang].has(title), title + ' ' + seen[lang].get(title));
    seen[lang].set(title, f);
  }
  check(f + ' one main heading', (shown.match(/<h1[\s>]/g) || []).length == 1);
  check(f + ' ids', new Set(ids[f]).size == ids[f].length, ids[f].filter((x, i) => ids[f].indexOf(x) != i));
  check(f + ' leftovers', !/undefined|\bNaN\b|\[object [A-Z]|\{(name|lessons|cover)\}|\bnull\b(?! and void)|root\.invalid|build\.invalid/.test(t.replace(/<script[\s\S]*?<\/script>/g, '')), t.match(/.{40}(undefined|\bNaN\b|\[object|root\.invalid|build\.invalid).{30}/)?.[0]);
  for (const m of shown.matchAll(/<img\b[^>]*>/g)) check(f + ' picture without alt', attr(m[0], 'alt') != null, m[0]);
  /* English pages show Bangla only where they say so */
  if (lang == 'en') {
    const plain = shown.replace(/<(\w+)[^>]*\slang="bn"[^>]*>[\s\S]*?<\/\1>/g, '');
    check(f + ' Bangla on an English page', !/[\u0980-\u09ff]/.test(plain), plain.match(/.{0,60}[\u0980-\u09ff].{0,30}/)?.[0]);
  }
  /* links and files */
  const dir = path.posix.dirname('/' + f);
  for (const m of t.matchAll(/<(a|link|script|img|source)\b[^>]*>/g)) {
    const h = attr(m[0], m[1] == 'a' || m[1] == 'link' ? 'href' : 'src');
    if (h == null) continue;
    check(f + ' empty link', h != '' || m[1] != 'a', m[0]);
    if (/^(https?:|mailto:|tel:|data:)/.test(h)) {
      if (m[1] == 'a' && /^http/.test(h) && !(url && h.startsWith(url))) check(f + ' outside link', /rel="[^"]*noopener/.test(m[0]) || !/target=/.test(m[0]), m[0]);
      continue;
    }
    if (lost && h.startsWith('/')) continue;                      // checked with a known address only
    const [p, hash] = h.split('#'), to = p ? path.posix.join(dir, decodeURI(p)) + (p.endsWith('/') || /(^|\/)\.\.?$/.test(p) ? '/index.html' : '') : '/' + f;
    const g = path.posix.normalize(to).slice(1);
    check(f + ' broken link', exists(g), h);
    if (hash && text[g] && m[1] == 'a') check(f + ' link to a missing place', ids[g].includes(decodeURIComponent(hash)) || drawn(g) || (hash == 'quiz' && ids[g].includes('srqz')), h);
  }
  /* structured data */
  for (const m of t.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    let g;
    try { g = JSON.parse(m[1])['@graph']; } catch {}
    check(f + ' structured data', g?.length && !/undefined|root\.invalid/.test(m[1]));
  }
  if (url && !lost && !/name="robots" content="noindex"/.test(t)) {
    const here = url + f.replace('index.html', '');
    check(f + ' canonical', t.includes(`<link rel="canonical" href="${here}">`));
    const alt = Object.fromEntries([...t.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map(m => [m[1], m[2]]));
    if (!bangla(f)) {
      check(f + ' other language', alt[lang] == here && alt.en && alt.bn && alt['x-default'] == alt.en, alt);
      for (const l of ['en', 'bn']) check(f + ' other language exists', exists((alt[l] || '').slice(url.length) + 'index.html'), alt[l]);
    }
    const og = t.match(/property="og:image" content="([^"]+)"/)?.[1];
    check(f + ' share picture', og && exists(og.slice(url.length)), og);
  }
}
/* the same pages in both languages */
const en = pages.filter(p => !p.startsWith('bn/')), bn = pages.filter(p => p.startsWith('bn/')).map(p => p.slice(3));
const alone = bn.filter(p => !en.includes(p));
check('pages only in one language', alone.includes('tafheem/') && alone.includes('sirah/') && alone.every(bangla) && en.every(p => bn.includes(p)), { en: en.filter(p => !bn.includes(p)), bn: alone.filter(p => !bangla(p)) });
check('no English page leads to a part that is only in Bangla', !en.some(p => /href="[^"]*sirah\//.test(text[p + 'index.html'].replace(/<link[^>]*>/g, ''))));
/* the whole Qur'an is there */
for (const l of ['', 'bn/']) {
  const n = pages.filter(p => new RegExp(`^${l}quran/\\d+-`).test(p)).reduce((k, p) => k + (text[p + 'index.html'].match(/<article class="rv"/g) || []).length, 0);
  check(l + ' verses', n == 6236, n);
}
/* files for the site as a whole */
for (const f of ['en.webmanifest', 'bn.webmanifest']) {
  const m = JSON.parse(read(f));
  for (const i of m.icons) check(f + ' icon', exists(i.src), i.src);
  for (const u of [m.start_url, ...m.shortcuts.map(s => s.url)]) check(f + ' address', exists(path.posix.normalize(u + '/index.html')), u);
}
const sw = read('sw.js');
check('service worker', !/%VERSION%|\/\*(SHELL|DATA)\*\//.test(sw));
for (const m of sw.matchAll(/(\w+) ?= ?(\["[^\]]+\])/g)) for (const x of JSON.parse(m[2])) check('service worker file', exists(x) || exists('s/' + x), x);
check('service worker files', (sw.match(/\w+ ?= ?\["/g) || []).length == 3);
if (url) {
  const map = read('sitemap.xml'), locs = [...map.matchAll(/<loc>([^<]+)/g)].map(m => m[1]);
  const open = pages.filter(p => !/name="robots" content="noindex"/.test(text[p + 'index.html']));
  check('sitemap', locs.length == open.length && open.every(p => locs.includes(url + p)), [locs.length, open.length]);
  check('robots.txt', read('robots.txt').includes(url + 'sitemap.xml'));
}
finish(`pages (${all.length} files${url ? ', address known' : ''})`);
