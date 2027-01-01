/* Makes everything in dist/ from src/, content/ (through build/out/, see data.py and fonts.py), pictures/ and static/:

     dist/website/               the site: one folder per page, in English and under bn/ in Bangla
     dist/live/                  the same app with routes after "#", for hosting inside another page
     dist/Madinah-Arabic.html    the same app in one file

   node build/site.mjs           everything
   node build/site.mjs --quick   without saving the pages one by one (for working on the design)

   SITE_URL=https://example.org/ sets the public address; otherwise "url" in site.config.json. With an address known, pages
   also carry canonical links, language alternates, structured data and a sitemap. */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { pages } from './pages.mjs';

const require = createRequire(import.meta.url);
const esbuild = require('esbuild');
export const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const at = (...p) => path.join(ROOT, ...p);
const read = (...p) => fs.readFileSync(at(...p), 'utf8');
const quick = process.argv.includes('--quick');
const t0 = Date.now(), log = s => console.log(`${((Date.now() - t0) / 1000).toFixed(1).padStart(5)}s  ${s}`);

const cfg = JSON.parse(read('site.config.json'));
cfg.url = (process.env.SITE_URL || cfg.url || '').replace(/\/*$/, '/').replace(/^\/$/, '');
const DATA = JSON.parse(read('build/out/data.json'));
const SINDEX = JSON.parse(read('build/out/sirah/index.json'));
cfg.sirah = { ...Object.fromEntries(Object.entries(SINDEX.books).map(([k, v]) => [k, v.reduce((n, c) => n + c[6].length, 0)])), photos: SINDEX.photo.length };      // parts of each book
const PHOTOS = cfg.author.photo ? [cfg.author.photo, cfg.author.photo + '-small'] : [];      // static/author.webp, static/author-small.webp
const PICTURES = [...JSON.parse(read('build/out/pictures.json')), ...PHOTOS];
const picture = n => at(`${PHOTOS.includes(n) ? 'static' : 'pictures'}/${n}.webp`);
const FONTS = JSON.parse(read('build/out/fonts.json'));
const text = c => read('build/out/q', c + '.txt');

/* ---------- output ---------- */
const WEB = at('dist/website'), LIVE = at('dist/live');
for (const d of [WEB, LIVE]) { fs.rmSync(d, { recursive: true, force: true }); fs.mkdirSync(d, { recursive: true }); }
const put = (dir, file, body) => {
  const f = path.join(dir, file);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, body);
};
const hash = b => crypto.createHash('sha1').update(b).digest('hex').slice(0, 8);
/* files whose name carries their content can be kept by browsers for good */
const named = (file, body) => {
  const f = file.replace(/(\.\w+)$/, `.${hash(body)}$1`);
  put(WEB, f, body);
  return f;
};

/* ---------- data for one language ----------
   English pages do not carry the Bangla, and the other way round only the pronunciation differs */
const map = (o, f) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, f(v, k)]));
const drop = (o, ...k) => { const x = { ...o }; for (const i of k) delete x[i]; return x; };
function dataFor(lang) {
  const D = structuredClone(DATA);
  if (lang == 'all') return D;
  const verses = f => {
    for (const l of D.L) { l.q = l.q.map(f); for (const v of l.v) if (v.y) v.y = f(v.y); }
    for (const o of D.TP) { o.y = f(o.y); o.x = o.x.map(f); }
    D.DU = D.DU.map(f);
  };
  if (lang == 'bn') {                                            // Bangla readers get Bangla pronunciation, and the English too
    for (const l of D.L) {
      l.v = l.v.map(v => drop(v, 'l'));
      l.d = l.d.map(x => drop(x, 'l'));
      l.w = l.w.map(x => drop(x, 'l'));
      for (const r of l.r) r.x = r.x.map(x => drop(x, 'l'));
    }
    D.TP = D.TP.map(o => drop(o, 'l'));
    for (const s of D.SU) for (const y of s.y) y.w = y.w.map(w => w.slice(0, 3));
    verses(q => drop(q, 'l'));
    return D;
  }
  D.only = 'en';
  verses(q => drop(q, 'b', 'n', 'tb'));
  D.L = D.L.map(l => ({
    ...drop(l, 'b', 'i'),
    v: l.v.map(v => drop(v, 'b', 't')),
    d: l.d.map(x => drop(x, 'b', 't')),
    w: l.w.map(x => drop(x, 'q', 't')),
    p: l.p.map(p => ({ qe: p.qe, oe: p.oe.map((e, i) => e || p.o[i]), c: p.c, xe: p.xe })),
    r: l.r.map(r => ({ e: r.e, x: r.x.map(x => x.k == 'B' ? { k: 'B', r: x.r.map((row, i) => row.map((c, j) => x.e?.[i][j] || c)) } : drop(x, 'b', 't')) })),
  }));
  D.TP = D.TP.map(o => drop(o, 'b', 't'));
  D.TG = D.TG.map(g => drop(g, 'b'));
  D.SU = D.SU.map(s => ({ ...drop(s, 'b'), y: s.y.map(y => ({ ...drop(y, 'b'), w: y.w.map(w => [w[0], '', w[2], w[3]]) })) }));
  D.AL = D.AL.map(a => [a[0], '', '', a[3], a[4], a[5]]);
  D.QN = D.QN.map(q => q.map((x, i) => (i == 0 || i == 5 ? '' : x)));
  D.ML = D.ML.map(m => drop(m, 'b'));
  const en = x => ['', x[1]];
  D.PG = map(D.PG, (p, k) => k == 'books'
    ? p.map(b => ({ d: en(b.d), can: b.can.map(en) }))
    : { t: en(p.t), d: en(p.d), x: p.x.map(x => (x.k == 'X' ? x : drop(x, 'b', 'ab'))) });
  return D;
}
/* the names and numbers the information pages mention */
const share = Math.round(DATA.TP.reduce((n, o) => n + o.c, 0) / DATA.QW * 100), bnum = n => String(n).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);
const fill = (s, bn) => s.replaceAll('{name}', bn ? cfg.name.bn : cfg.name.en).replaceAll('{lessons}', bn ? bnum(DATA.L.length) : DATA.L.length).replaceAll('{cover}', bn ? bnum(share) : share);
const fillAll = o => Array.isArray(o)
  ? (o.length == 2 && o.every(x => typeof x == 'string') ? [fill(o[0], 1), fill(o[1], 0)] : o.map(fillAll))
  : typeof o == 'object' ? map(o, (v, k) => (typeof v == 'string' ? fill(v, k == 'b' || k == 'ab') : fillAll(v))) : o;
DATA.PG = fillAll(DATA.PG);

/* a long JSON text parses faster than the same thing written as JavaScript */
const asScript = (o, more = {}) => `window.CFG=${JSON.stringify({ ...drop(cfg, 'about'), ...more })};window.DATA=JSON.parse('${JSON.stringify(o).replace(/[\\']/g, '\\$&').replace(/[\u2028\u2029]/g, '')}');\n`;

/* ---------- code and styles ---------- */
const source = fs.readdirSync(at('src/app')).sort().map(f => read('src/app', f)).join('\n');
/* all parts share one scope, and of two functions with one name the later one would win without a word */
const names = [...source.matchAll(/^(?:async )?function (\w+)/gm)].map(m => m[1]), twice = names.filter((n, i) => names.indexOf(n) < i);
if (twice.length) throw new Error('src/app has two functions with the name ' + twice.join(', '));
const js = s => esbuild.transformSync(s, { minify: true, target: 'es2021', charset: 'utf8', legalComments: 'none' }).code;
const folder = (d, end) => fs.readdirSync(at(d)).filter(f => f.endsWith(end)).sort().map(f => read(d, f)).join('\n');
const app = js(`{${source}\n}`);
const boot = js(read('src/boot.js')).trim();
const styles = folder('src/css', '.css');
/* A finger that scrolls also touches what is under it, and a phone then switches the :hover styles of that thing on: it would lift
   and turn a book cover in the middle of a scroll. So every rule with :hover applies only where there is a mouse. */
function forMouse(css) {
  const rules = s => {                                                             // [what stands before "{", what is inside], or a statement
    const out = [];
    for (let i = 0, from = 0, depth = 0, open = 0; i < s.length; i++) {
      const c = s[i];
      if (c == '"' || c == "'") { while (s[++i] != c) if (s[i] == '\\') i++; }
      else if (c == '{') { if (!depth++) open = i; }
      else if (c == '}') { if (!--depth) { out.push([s.slice(from, open), s.slice(open + 1, i)]); from = i + 1; } }
      else if (c == ';' && !depth) { out.push([s.slice(from, i + 1)]); from = i + 1; }
    }
    return out;
  };
  const parts = s => {                                                             // selectors, cut at the commas outside brackets
    const out = [''];
    let depth = 0;
    for (const c of s) { if ('(['.includes(c)) depth++; else if (')]'.includes(c)) depth--; if (c == ',' && !depth) out.push(''); else out[out.length - 1] += c; }
    return out;
  };
  let out = '', held = '';
  const flush = () => { if (held) out += `@media (hover:hover) and (pointer:fine){${held}}`; held = ''; };
  for (const [head, body] of rules(css)) {
    const mouse = body != null && head[0] != '@' ? parts(head).filter(x => x.includes(':hover')) : [], rest = mouse.length ? parts(head).filter(x => !x.includes(':hover')) : [head];
    if (rest.length) { flush(); out += body == null ? head : `${rest.join(',')}{${/^@(media|supports)/.test(head) ? forMouse(body) : body}}`; }
    if (mouse.length) held += `${mouse.join(',')}{${body}}`;
  }
  flush();
  return out;
}
const styled = s => forMouse(esbuild.transformSync(s, { loader: 'css', minify: true, target: ['chrome100', 'safari15.4', 'firefox100'], charset: 'utf8' }).code.trim());
const css = styled(styles);
const face = url => FONTS.map((f, i) => `@font-face{font-family:${f.family};font-weight:${f.weight};font-display:swap;src:url(${url(f, i)}) format("woff2");unicode-range:${f.range}}`).join('');
const font = f => fs.readFileSync(at('build/out/fonts', f.file));
const shell = read('src/shell.html');

const files = {};                                                // what the pages refer to
files.fonts = FONTS.map(f => named('fonts/' + f.file, font(f)));
files.css = named('css/app.css', face((f, i) => '../' + files.fonts[i]) + css);
files.app = named('js/app.js', app);
files.data = { en: named('js/data-en.js', asScript(dataFor('en'))), bn: named('js/data-bn.js', asScript(dataFor('bn'))) };
for (const n of PICTURES) fs.cpSync(picture(n), path.join(WEB, `img/${n}.webp`));

/* ---------- the Sirah section (see src/app/76-sirah.js) ----------
   Its code and styles, an index of everything in it, and its texts in pieces: a chapter, or a stretch of a complete book */
const part = f => read('build/out/sirah', f), SPARTS = Object.fromEntries(fs.readdirSync(at('build/out/sirah')).filter(f => f != 'index.json').map(f => [f.slice(0, -5), part(f)]));
const sirahJs = js(`window.SIRAHAPP=M=>{${folder('src/sirah', '.js')}\n}`), sirahCss = styled(folder('src/sirah', '.css'));
/* how much there is to keep on a device, in MB: our own texts and translations with the pictures, and the complete books of the Sirah */
const sizeOf = d => fs.readdirSync(d, { withFileTypes: true }).reduce((n, f) => n + (f.isDirectory() ? sizeOf(path.join(d, f.name)) : fs.statSync(path.join(d, f.name)).size), 0);
const heavy = f => Object.entries(SPARTS).filter(([n]) => f(n)).reduce((n, x) => n + Buffer.byteLength(x[1]), 0);
const large = n => /^full-(life|raheeq|sahaba)/.test(n);
SINDEX.mb = [heavy(n => !large(n)) + sizeOf(at('pictures/sirah')), heavy(large)].map(n => +(n / 1048576).toFixed(1));
const sindex = files => `window.SIRAHPACKS??={};window.SIRAHPACK=(n,o)=>{SIRAHPACKS[n]=o};\nwindow.SIRAH=JSON.parse('${JSON.stringify({ ...SINDEX, files }).replace(/[\\']/g, '\\$&')}');\n`, spart = n => `SIRAHPACK(${JSON.stringify(n)},${SPARTS[n]});\n`;
files.sirah = { js: named('js/sirah.js', sirahJs), css: named('css/sirah.css', sirahCss), parts: Object.fromEntries(Object.keys(SPARTS).map(n => [n, named(`s/${n}.js`, spart(n))])) };
files.sirah.index = named('s/index.js', sindex(files.sirah.parts));
for (const d of [WEB, LIVE]) fs.cpSync(at('pictures/sirah'), path.join(d, 'img/sirah'), { recursive: true });
put(WEB, 'icons/icon.svg', read('static/icons/icon.svg'));
/* books that are a page of their own, with their fonts inside (static/books/): Dr. Tareq Al-Suwaidan's collection, see src/sirah/37-tareq.js */
for (const f of fs.readdirSync(at('static/books'))) put(WEB, 'books/' + f, fs.readFileSync(at('static/books', f)));
const NOTICE = {
  ar: 'Tanzil Quran Text (Simple). Copyright (C) 2007-2024 Tanzil Project. License: Creative Commons Attribution 3.0. This copy of the Quran text is carefully produced, highly verified and continuously monitored by a group of specialists at Tanzil Project. Permission is granted to copy and distribute verbatim copies of this text, but changing it is not allowed. Please check updates at: http://tanzil.net/updates/',
  lat: 'Reading help in Latin letters, made from the Tanzil text above by build/latin.py',
};
const textFile = c => `/* ${NOTICE[c] || `Translation of the Qur'an: ${DATA.ML.find(m => m.c == c).w}. From https://tanzil.net/trans/, for non-commercial use only. Faults of our copy are put right: content/translation-fixes.txt`} */\n(window.QTEXT??={})[${JSON.stringify(c)}]=${JSON.stringify(text(c))};\n`;
const CODES = ['ar', 'lat', ...DATA.ML.map(m => m.c)];
for (const c of CODES) for (const d of [WEB, LIVE]) put(d, `q/${c}.js`, textFile(c));
log(`code ${app.length >> 10} KB, styles ${css.length >> 10} KB, Sirah ${sirahJs.length >> 10} and ${sirahCss.length >> 10} KB, data ${['en', 'bn'].map(l => (fs.statSync(path.join(WEB, files.data[l])).size >> 10) + ' KB ' + l).join(', ')}`);

/* ---------- the site ---------- */
const oneCss = face(f => 'data:font/woff2;base64,' + font(f).toString('base64')) + css;
await pages({ WEB, put, cfg, DATA, files, shell, boot, styles, css: oneCss, quick, log, read, PICTURES });

/* ---------- the copy for inside another page: no data-root, so routes stay after "#" ---------- */
const uri = n => 'data:image/webp;base64,' + fs.readFileSync(picture(n)).toString('base64');
const about = read('src/about-app.txt').trim();
const NAME = `${cfg.name.en} · ${cfg.name.bn}`;
{
  const part = Math.ceil(PICTURES.length / 4), pics = [0, 1, 2, 3].map(i => `js/pics-${i + 1}.js`);
  pics.forEach((f, i) => put(LIVE, f, `window.PICS=Object.assign(window.PICS||{},${JSON.stringify(Object.fromEntries(PICTURES.slice(i * part, (i + 1) * part).map(n => [n, uri(n)])), null, 0)});\n`));
  FONTS.forEach(f => put(LIVE, 'fonts/' + f.file, font(f)));
  put(LIVE, 'css/app.css', face(f => '../fonts/' + f.file) + css);
  put(LIVE, 'js/app.js', app);
  put(LIVE, 'js/data.js', asScript(dataFor('all')));
  put(LIVE, 'js/sirah.js', sirahJs);
  put(LIVE, 'css/sirah.css', sirahCss);
  put(LIVE, 's/index.js', sindex());
  for (const n in SPARTS) put(LIVE, `s/${n}.js`, spart(n));
  put(LIVE, 'index.html', `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${NAME}</title>
<meta name="claude:search" content="${about}">
<link rel="stylesheet" href="css/app.css">
<script>${boot}</script>
${[...pics, 'js/data.js', 'js/app.js'].map(f => `<script defer src="${f}"></script>`).join('\n')}
</head>
<body>
${shell}</body>
</html>
`);
}

/* ---------- everything in one file; the large texts are packed and opened by the browser ---------- */
{
  const pack = s => zlib.deflateSync(Buffer.from(s), { level: 9 }).toString('base64');
  const one = ['ar', 'lat', 'bn', 'en'], safe = s => s.replace(/<\/(script|style)/gi, '<\\/$1');
  /* the Sirah section: its texts packed like the others, its photos under their numbers, the pictures of the map and of the books under their names */
  const spic = f => 'data:image/webp;base64,' + fs.readFileSync(at('pictures/sirah', f)).toString('base64');
  const spics = Object.fromEntries([...SINDEX.photo.map((_, i) => [i, spic(String(i).padStart(3, '0') + '.webp')]), ...fs.readdirSync(at('pictures/sirah/map')).map(f => [f.slice(0, -5), spic('map/' + f)]), ...SINDEX.pics.map(f => [f, spic(f + '.webp')])]);
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${NAME}</title>
<meta name="description" content="${DATA.PG.about.d[1]}">
<link rel="icon" href="data:image/svg+xml,${encodeURIComponent(read('static/icons/icon.svg').trim())}">
<style>${oneCss}</style>
<style id="s-css">${sirahCss.replace('../img/sirah/map.webp', spic('map.webp'))}</style>
<script>${boot}</script>
</head>
<body>
${shell}<noscript>JavaScript চালু করুন। Please turn on JavaScript.</noscript>
<script>window.IMGS=${JSON.stringify(Object.fromEntries(PICTURES.map(n => [n, uri(n)])))}</script>
<!-- ${NOTICE.ar} Translations: Muhiuddin Khan (bn) and Saheeh International (en), from tanzil.net/trans, for non-commercial use only. -->
${one.map(c => `<script type="text/plain" id="q-${c}">${pack(text(c))}</script>`).join('\n')}
<script type="text/plain" id="data">${pack(JSON.stringify(dataFor('all')))}</script>
<script type="text/plain" id="s-index">${pack(JSON.stringify(SINDEX))}</script>
${Object.keys(SPARTS).map(n => `<script type="text/plain" id="s-${n}">${pack(SPARTS[n])}</script>`).join('\n')}
<script>window.SIRAHPICS=${JSON.stringify(spics)};
${safe(sirahJs)}</script>
<script>window.CFG=${JSON.stringify({ ...drop(cfg, 'about'), texts: ['bn', 'en'] })};
(async()=>{let t;try{const z=document.getElementById('data');t=await new Response(new Blob([Uint8Array.from(atob(z.textContent),x=>x.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('deflate'))).text();z.remove()}catch{document.getElementById('main').textContent='এই ফাইল খুলতে নতুন ব্রাউজার লাগবে: Chrome, Edge, Safari বা Firefox আপডেট করে নিন। Please update your browser to open this file.';return}
window.DATA=JSON.parse(t);run()})();
function run(){${safe(app)}}</script>
</body>
</html>
`;
  put(at('dist'), 'Madinah-Arabic.html', html);
  log(`one file: ${(html.length / 1048576).toFixed(1)} MB`);
}
const size = d => fs.readdirSync(d, { recursive: true }).reduce((n, f) => n + (fs.statSync(path.join(d, f)).isFile() ? fs.statSync(path.join(d, f)).size : 0), 0);
log(`website ${(size(WEB) / 1048576).toFixed(1)} MB, live copy ${(size(LIVE) / 1048576).toFixed(1)} MB`);
