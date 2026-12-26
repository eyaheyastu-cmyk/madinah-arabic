/* Runs the tests side by side against the built site:   node tests/run.mjs [name ...]
   Build first (./build.sh). The site is served from a folder, as it would be on GitHub Pages. */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { serve } from '../build/serve.mjs';

const here = fileURLToPath(new URL('.', import.meta.url)), dist = fileURLToPath(new URL('../dist', import.meta.url));
const only = process.argv.slice(2);
const files = fs.readdirSync(here).filter(f => /\.mjs$/.test(f) && !['run.mjs', 'help.mjs'].includes(f) && (!only.length || only.includes(f.slice(0, -4))));
const server = serve(dist, 0);
await new Promise(r => server.on('listening', r));
const BASE = `http://localhost:${server.address().port}/website/`;
const run = f => new Promise(done => {
  const p = spawn(process.execPath, [here + f], { env: { ...process.env, BASE } });
  let out = '';
  p.stdout.on('data', d => { out += d; });
  p.stderr.on('data', d => { out += d; });
  p.on('close', code => { console.log(out.trimEnd()); done(code); });
});
const codes = [], queue = [...files];
await Promise.all(Array.from({ length: +process.env.JOBS || 3 }, async () => { while (queue.length) codes.push(await run(queue.shift())); }));
server.close();
process.exit(codes.some(Boolean) ? 1 : 0);
