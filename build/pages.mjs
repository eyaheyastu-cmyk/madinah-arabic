/* Saves every page of the site as plain HTML, so it can be read, found and shared before any script runs.
   The app itself draws the pages, in a browser without a network; this file writes the <head> and puts them in folders.
   It also makes what belongs to a site as a whole: manifests, service worker, sitemap, robots.txt, 404, headers. */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

import { icons, shareCards } from './cards.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const BASE = 'https://root.invalid/', PAGE = 'https://build.invalid/';
const esc = s => s.replace(/&(?!#?\w+;)/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const LANGS = ['en', 'bn'];

export async function pages({ WEB, put, cfg, DATA, files, shell, boot, styles, css, quick, log, read, PICTURES }) {
  const browser = await chromium.launch();
  /* where the app finds the Sirah section, on the pages that lead there */
  const sirah = l => (l == 'bn' ? ` data-sirah="${files.sirah.js} ${files.sirah.css} ${files.sirah.index}"` : '');
  const mime = { '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.woff2': 'font/woff2' };

  /* one tab per language, showing the app with nothing to download */
  async function open(lang) {
    const page = await (await browser.newContext()).newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.stack || e.message));
    await page.route('**/*', r => {
      const u = r.request().url();
      if (u == PAGE) return r.fulfill({ contentType: 'text/html', body: `<!DOCTYPE html><html lang="${lang}" data-root="${BASE}" data-route="home"${sirah(lang)}><head><meta charset="utf-8"><title></title><script>window.PRERENDER=true</script><script defer src="${BASE}${files.data[lang]}"></script><script defer src="${BASE}${files.app}"></script></head><body>${shell}</body></html>` });
      const f = u.startsWith(BASE) && path.join(WEB, u.slice(BASE.length));
      return f && /\.js$/.test(f) && fs.existsSync(f) ? r.fulfill({ contentType: mime[path.extname(f)], body: fs.readFileSync(f) }) : r.abort();
    });
    await page.goto(PAGE);
    if (!errors.length) await page.waitForFunction(() => window.APP, null, { timeout: 20000 }).catch(() => {});
    if (errors.length) throw new Error(`${lang}: ${errors.join('\n')}`);
    await page.evaluate(() => APP.ready());
    page.errors = errors;
    return page;
  }

  const tabs = Object.fromEntries(await Promise.all(LANGS.map(async l => [l, await open(l)])));
  await tabs.bn.evaluate(() => APP.sirah.open(''));
  const inSirah = await tabs.bn.evaluate(() => APP.sirah.routes().map(r => [r, APP.path(r)]));
  const all = await tabs.en.evaluate(() => {
    const { L, SU } = APP;
    return [
      'home', 'lessons', ...[1, 2, 3, 4, 5, 6, 7, 8].map(b => 'lessons/' + b), ...L.map((_, i) => String(i + 1)), 'abc', 'level', 'top',
      'quran', 'quran/words', 'quran/dua', 'quran/all', 'quran/saved', ...SU.map((_, i) => 'quran/' + i), ...Array.from({ length: 114 }, (_, i) => 'read/' + (i + 1)),
      'review', 'review/cards', 'review/pairs', 'review/sprint', 'review/gap', 'review/listen', 'review/mix',
      'tables', 'words', 'me', 'tafheem', 'about', 'faq', 'sources', 'contact', 'privacy', 'terms', 'accessibility',
    ].map(r => [r, APP.path(r)]);
  });
  const some = ['home', 'lessons', 'lessons/1', '1', '8', 'top', 'quran', 'read/1', 'read/112', 'faq', 'about', ...['', '/life', '/life.5', '/life.5.3', '/raheeq.7.2', '/sahaba', '/sahaba.3', '/sahaba.3.2', '/simple', '/simple.1', '/simple.1.1', '/simple.2.1', '/tareq', '/munajjid', '/library', '/map', '/time', '/people', '/p.umar'].map(r => 'sirah' + r)];
  const routes = [...all, ...inSirah].filter(([r]) => !quick || some.includes(r));

  const folder = l => (l == 'bn' ? 'bn/' : '');
  const url = cfg.url, image = r => (/^\d+$/.test(r) ? 'book-' + DATA.L[r - 1].bk : r.startsWith('lessons/') ? 'book-' + r.slice(8) : /^(quran|read|tafheem)/.test(r) ? 'quran' : r == 'top' ? 'words' : r.startsWith('sirah') ? 'sirah' : 'home');
  const hidden = r => r == 'me' || r == 'quran/saved' || r.startsWith('review/') || /^sirah\/(saved|search|g\.)/.test(r);
  const only = r => (/^(tafheem|sirah)/.test(r) ? 'bn' : '');     // pages that exist in one language
  const name = l => cfg.name[l];

  /* the colour of the bar on top of a page, looked up in the styles; a phone gives its own bar the same */
  const value = v => (v.startsWith('var(') ? value(styles.match(RegExp(v.slice(4, -1) + ': ([^;]+);'))[1]) : v);
  const colour = ({ k, bk } = {}) => value(bk ? `var(--c${bk}k)` : styles.match(RegExp(`\\[data-k="${k}"\\] \\{ --ak: ([^;]+);`))?.[1] || 'var(--deep)');

  /* ---------- <head> ---------- */
  const head = ({ lang, route, at, title, desc, up, meta, bar, body = '', extra = '', parts = [] }) => {
    const alt = url && !hidden(route) && route != 'lost', here = url + folder(lang) + at;
    return `<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
${hidden(route) || route == 'lost' ? '<meta name="robots" content="noindex">\n' : ''}${alt ? `<link rel="canonical" href="${here}">
${only(route) ? '' : [...LANGS.map(l => [l, url + folder(l) + at]), ['x-default', url + at]].map(([l, h]) => `<link rel="alternate" hreflang="${l}" href="${h}">`).join('\n') + '\n'}` : ''}<meta property="og:type" content="${/^\d+$|^sirah\/\w+\.\d+\./.test(route) ? 'article' : 'website'}">
<meta property="og:site_name" content="${esc(name(lang))}">
<meta property="og:title" content="${esc(meta?.t ? meta.t[lang == 'bn' ? 0 : 1] : title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:locale" content="${lang == 'bn' ? 'bn_BD' : 'en_US'}">
${url ? `<meta property="og:url" content="${here}">
<meta property="og:image" content="${url}share/${lang}-${image(route)}.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
` : ''}<meta name="author" content="${cfg.author.name}">
<meta name="theme-color" content="${colour(bar)}">
<link rel="icon" href="${up}icons/icon.svg" type="image/svg+xml">
<link rel="icon" href="${up}icons/icon-48.png" sizes="48x48" type="image/png">
<link rel="apple-touch-icon" href="${up}icons/icon-180.png">
<link rel="manifest" href="${up}${lang}.webmanifest">
${[...(lang == 'bn' ? [6, 8] : [0, 2]), ...(!body.includes('lang="ar"') ? [] : /^(read\/|quran\/(\d|dua|all))/.test(route) ? [5] : [4])].map(i => `<link rel="preload" href="${up}${files.fonts[i]}" as="font" type="font/woff2" crossorigin>`).join('\n')}
<link rel="stylesheet" href="${up}${files.css}">${route.startsWith('sirah') ? `\n<link rel="stylesheet" href="${up}${files.sirah.css}">` : ''}
<script>${boot}</script>
${[files.data[lang], ...(route.startsWith('sirah') ? [files.sirah.index, files.sirah.js, ...parts.map(n => files.sirah.parts[n])] : []), files.app].map(f => `<script defer src="${up}${f}"></script>`).join('\n')}${extra}`;
  };
  const page = (lang, route, up, inHead, cls, body) => `<!DOCTYPE html>
<html lang="${lang}" data-root="${up}" data-route="${route}"${sirah(lang)}>
<head>
${inHead}
</head>
<body class="${cls}">
${body}
<noscript><p class="nojs">${lang == 'bn' ? 'খেলা, খোঁজা আর অগ্রগতির জন্য JavaScript চালু করুন। লেসন আর সূরা এমনিতেই পড়া যাবে।' : 'Turn on JavaScript for games, search and progress. You can read the lessons and surahs without it.'}</p></noscript>
</body>
</html>
`;

  /* ---------- facts for search engines ---------- */
  const facts = (lang, route, at, title, desc, crumbs) => {
    if (!url || hidden(route)) return '';
    const here = url + folder(lang) + at, i = lang == 'bn' ? 0 : 1, home = url + folder(lang), G = [];
    const [work, place] = cfg.author.about[lang], person = { '@type': 'Person', name: cfg.author.name, ...(cfg.author.photo && { image: `${url}img/${cfg.author.photo}.webp` }), description: work, affiliation: { '@type': 'CollegeOrUniversity', name: place } };
    const by = { '@type': 'Organization', name: name(lang), url: home, logo: url + 'icons/icon-512.png', founder: person, ...(cfg.email && { email: cfg.email }) };
    if (route == 'about') G.push({ '@type': 'AboutPage', name: title, url: here, inLanguage: lang, mainEntity: person });
    const course = b => ({
      '@type': 'Course', '@id': home + `lessons/book-${b}/#course`, name: lang == 'bn' ? `মদিনা আরবি বই ${b}` : `Madinah Arabic Book ${b}`, description: DATA.PG.books[b - 1].d[i],
      url: home + `lessons/book-${b}/`, inLanguage: lang, isAccessibleForFree: true, provider: by, teaches: 'Arabic',
      offers: { '@type': 'Offer', category: 'Free', price: 0, priceCurrency: 'USD' },
      hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'Online', courseWorkload: `PT${Math.round(DATA.L.filter(l => l.bk == b).length * 20 / 60)}H` },
    });
    if (route == 'home') G.push({ '@type': 'WebSite', name: name(lang), alternateName: name(lang == 'bn' ? 'en' : 'bn'), url: home, inLanguage: lang, description: desc, publisher: by });
    if (route == 'lessons') G.push({ '@type': 'ItemList', itemListElement: [1, 2, 3, 4, 5, 6, 7, 8].map(b => ({ '@type': 'ListItem', position: b, item: course(b) })) });
    if (/^lessons\/\d$/.test(route)) G.push(course(+route.slice(8)));
    if (/^\d+$/.test(route)) {
      const l = DATA.L[route - 1];
      G.push({ '@type': 'LearningResource', name: title, description: desc, url: here, inLanguage: lang, isAccessibleForFree: true, learningResourceType: 'Lesson', teaches: l.r.map(r => r[lang == 'bn' ? 'b' : 'e'].replace(/[[\]]/g, '')), isPartOf: { '@id': home + `lessons/book-${l.bk}/#course` } });
    }
    if (route == 'faq') G.push({ '@type': 'FAQPage', mainEntity: DATA.PG.faq.x.map(q => ({ '@type': 'Question', name: q[lang == 'bn' ? 'b' : 'e'], acceptedAnswer: { '@type': 'Answer', text: q[lang == 'bn' ? 'ab' : 'ae'].replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') } })) });
    if (crumbs.length > 1) G.push({ '@type': 'BreadcrumbList', itemListElement: crumbs.map((c, n) => ({ '@type': 'ListItem', position: n + 1, name: c[0], ...(c[1] ? { item: c[1].replace(BASE, url) } : {}) })) });
    return G.length ? `\n<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': G }).replace(/</g, '\\u003c')}</script>` : '';
  };

  /* ---------- draw and save ---------- */
  const listed = [];
  await Promise.all(LANGS.map(async lang => {
    const tab = tabs[lang];
    for (const [route, at] of [...routes, ['lost', '404.html']]) {
      if (only(route) && only(route) != lang) continue;
      const d = await tab.evaluate(async r => {
        const s = r.startsWith('sirah') && r.slice(6);
        if (s !== false) await APP.sirah.open(s);
        document.documentElement.dataset.route = r;
        APP.route(true);
        await 0;
        return {
          parts: s === false ? [] : APP.sirah.needs(s), title: document.title, meta: APP.meta(), cls: document.body.className, body: document.body.innerHTML, bar: { ...document.querySelector('.top').dataset },
          crumbs: [...document.querySelectorAll('.crumb > *')].map(x => [x.textContent, x.href || '']),
        };
      }, route).catch(e => { throw new Error(`${lang} ${route}: ${e.message}`); });
      if (tab.errors.length) throw new Error(`${lang} ${route}: ${tab.errors.join('\n')}`);
      const lost = route == 'lost', file = folder(lang) + (lost ? '404.html' : at + 'index.html');
      /* the page for wrong addresses can be shown at any depth, so it needs the full path of the site */
      const up = lost ? (url ? new URL(url).pathname : '/') : '../'.repeat(file.split('/').length - 1) || './';
      const body = d.body.replaceAll(BASE + folder(lang) + at + '#', '#').replaceAll(BASE, up).trim();
      const desc = d.meta.d?.[lang == 'bn' ? 0 : 1] || '';
      put(WEB, file, page(lang, route, up, head({ lang, route, at, title: d.title, desc, up, meta: d.meta, bar: d.bar, body, parts: d.parts, extra: facts(lang, route, at, d.title, desc, d.crumbs) }), d.cls, body));
      if (!hidden(route) && !lost && !(lang == 'bn' && !only(route))) listed.push([route, at]);
    }
  }));

  /* the page the service worker shows for addresses that were never opened: the app draws it from the address */
  for (const lang of LANGS) {
    const cls = 'm-' + lang, up = '__ROOT__';
    /* the app fills this page; the message shows only when the lessons are not on the device yet */
    const [h, t, again] = lang == 'bn'
      ? ['ইন্টারনেট নেই', 'এই পাতাটা এখনো আপনার ডিভাইসে নেই। ইন্টারনেট এলে আবার খুলুন।', 'আবার চেষ্টা করুন']
      : ['You are offline', 'This page is not on your device yet. Open it again when you are connected.', 'Try again'];
    put(WEB, `offline-${lang}.html`, page(lang, 'lost', up, head({ lang, route: 'lost', at: '', title: name(lang), desc: '', up }), cls,
      shell.replace('<b></b>', `<b>${name(lang)}</b>`).replace(/(<main[^>]*>)/, `$1<div class="wrap late"><h1>${h}</h1><p>${t}</p><p><a class="btn p" href="">${again}</a></p></div>`)));
  }
  log(`${listed.length} pages in ${LANGS.length} languages`);
  await icons({ browser, WEB });
  if (!quick) await shareCards({ browser, tab: tabs.en, WEB, cfg, DATA, css, log });
  await browser.close();

  /* ---------- the site as a whole ---------- */
  for (const lang of LANGS) {
    const bn = lang == 'bn', to = p => './' + folder(lang) + p, T = (b, e) => (bn ? b : e);
    put(WEB, `${lang}.webmanifest`, JSON.stringify({
      id: './' + folder(lang), name: name(lang), short_name: name(lang), lang, dir: 'ltr', start_url: to(''), scope: './', display: 'standalone',
      description: DATA.PG.about.d[bn ? 0 : 1].replaceAll('{name}', name(lang)), background_color: '#f6f8f5', theme_color: '#0b4634', categories: ['education', 'books'],
      icons: [
        { src: 'icons/icon.svg', sizes: 'any', type: 'image/svg+xml' }, { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
        { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' }, { src: 'icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ],
      shortcuts: [[T('লেসন', 'Lessons'), 'lessons/'], [T('কুরআন', 'Qur’an'), 'quran/'], [T('প্র্যাকটিস', 'Practice'), 'practice/']].map(([n, p]) => ({ name: n, url: to(p) })),
    }, null, 1));
  }
  put(WEB, 'img/list.json', JSON.stringify(PICTURES));
  const parts = [files.sirah.index, ...Object.values(files.sirah.parts)];
  const shellFiles = [files.css, files.app, ...files.fonts, 'icons/icon.svg', 'icons/icon-192.png', 'offline-en.html', 'offline-bn.html'];
  const v = crypto.createHash('sha1').update(JSON.stringify([shellFiles, files.data, boot, shell])).digest('hex').slice(0, 8);
  put(WEB, 'sw.js', read('src/sw.js').replace("'%VERSION%'", JSON.stringify(v)).replace('[/*SHELL*/]', JSON.stringify(shellFiles)).replace('[/*DATA*/]', JSON.stringify([...Object.values(files.data), files.sirah.js, files.sirah.css, files.sirah.index])).replace('[/*PARTS*/]', JSON.stringify(parts.map(f => f.slice(2)))));
  put(WEB, '.nojekyll', '');
  put(WEB, 'robots.txt', `User-agent: *\nAllow: /\n${url ? `\nSitemap: ${url}sitemap.xml\n` : ''}`);
  if (url) put(WEB, 'sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${listed.flatMap(([r, p]) => (only(r) ? [only(r)] : LANGS).map(l => `<url><loc>${url}${folder(l)}${p}</loc>${only(r) ? '' : [...LANGS.map(k => [k, folder(k)]), ['x-default', '']].map(([k, f]) => `<xhtml:link rel="alternate" hreflang="${k}" href="${url}${f}${p}"/>`).join('')}</url>`)).join('\n')}
</urlset>
`);
  /* read by Netlify and Cloudflare Pages; other hosts ignore it */
  const sum = s => `'sha256-${crypto.createHash('sha256').update(s).digest('base64')}'`;
  put(WEB, '_headers', `/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()
  X-Frame-Options: SAMEORIGIN
  Strict-Transport-Security: max-age=31536000
  Content-Security-Policy: default-src 'self'; script-src 'self' ${sum(boot)}; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; media-src https://everyayah.com https://*.everyayah.com; frame-src https://amartafheem.com https://*.amartafheem.com; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'; frame-ancestors 'self'
/js/*
  Cache-Control: public, max-age=31536000, immutable
/css/*
  Cache-Control: public, max-age=31536000, immutable
/fonts/*
  Cache-Control: public, max-age=31536000, immutable
/s/*
  Cache-Control: public, max-age=31536000, immutable
/img/*
  Cache-Control: public, max-age=604800
/q/*
  Cache-Control: public, max-age=604800
`);
}
