/* shared by the tests: a browser, a place to report, the pages of the built site */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

export const require = createRequire(import.meta.url);
export const DIST = fileURLToPath(new URL('../dist/', import.meta.url));
export const BASE = process.env.BASE || 'http://localhost:8123/website/';
export const WEB = path.join(DIST, 'website');
export const read = f => fs.readFileSync(path.join(WEB, f), 'utf8');

/* every page as its address inside the site: "", "lessons/", "bn/quran/1-al-fatihah/" */
export const pages = fs.readdirSync(WEB, { recursive: true }).filter(f => f.endsWith('index.html')).map(f => f.slice(0, -10).replaceAll('\\', '/')).sort();

let bad = 0, good = 0;
const t0 = Date.now(), kinds = {};
/* check('lessons/index.html broken link', ...): the first word says where, the rest what; three of a kind are printed */
export function check(what, ok, more = '') {
  if (ok) return void good++;
  bad++;
  const k = what.slice(what.indexOf(' '));
  if ((kinds[k] = (kinds[k] || 0) + 1) <= 3) console.log(`  FAILED  ${what}${more === '' ? '' : ': ' + (typeof more == 'string' ? more : JSON.stringify(more)).slice(0, 400)}`);
}
export function finish(name) {
  for (const [k, n] of Object.entries(kinds)) if (n > 3) console.log(`          ... ${n} times:${k}`);
  console.log(`${bad ? 'FAILED' : 'ok    '}  ${name}: ${good} checks passed${bad ? `, ${bad} failed` : ''}  (${((Date.now() - t0) / 1000).toFixed(0)}s)`);
  process.exit(bad ? 1 : 0);
}

const { chromium } = require('playwright');
export const browser = () => chromium.launch();
/* a visitor: saved values, screen, and nothing from other sites */
export async function visitor(b, { store = {}, width = 1280, height = 800, outside, ...more } = {}) {
  const c = await b.newContext({ viewport: { width, height }, serviceWorkers: 'block', ...more });
  await c.addInitScript(s => { for (const [k, v] of Object.entries(s)) if (localStorage.getItem('mdn_' + k) == null) localStorage.setItem('mdn_' + k, JSON.stringify(v)); }, store);
  await c.route(u => !/^(localhost|127\.)/.test(u.hostname) && !/^(data|blob|file):/.test(u.protocol), r => (outside ? outside(r) : r.abort()));
  const p = await c.newPage();
  p.problems = [];
  p.on('pageerror', e => p.problems.push(e.stack?.split('\n').slice(0, 3).join(' ') || e.message));
  return p;
}
/* do the jobs with a few workers side by side */
export async function many(list, n, worker) {
  let i = 0;
  await Promise.all(Array.from({ length: n }, async (_, k) => {
    const go = await worker(k);
    while (i < list.length) await go(list[i++]);
  }));
}
export const wait = ms => new Promise(r => setTimeout(r, ms));
