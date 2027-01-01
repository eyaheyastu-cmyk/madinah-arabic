/* ---------- what the reader kept: saved parts, marks and notes ---------- */
/* everything of the section for reading without the internet: texts, map and photos; with full = 2 the complete books of the Sirah too */
const wanted = full => [...Object.entries(S.files).filter(([n]) => full == 2 || !SEERAH.some(b => n.startsWith('full-' + b))).map(x => x[1]),
  ...S.photo.map((_, i) => src(i)), ...S.pics.map(f => src(f)), ...(narrow.matches ? [] : S.wide.map(i => src(i, true))), ...['all', 'hijaz', 'makkah', 'madinah'].flatMap(n => ['day', 'night'].map(t => `${ROOT}img/sirah/map/${n}-${t}.webp`)), ROOT + 'img/sirah/map.webp'].map(u => u.replace(ROOT, ''));
const keepBox = () => (!BUILD && SITE && !HASH && window.caches ? '<div class="inst" id="srof"></div>' : '');
async function showKept() {
  const h = $('#srof'), had = store.get('sroff', 0), mb = n => bd(Math.round(n)) + ' MB';
  if (!h) return;
  const draw = fresh => {
    h.innerHTML = `${icon(had && !fresh ? I.tick : I.down)}<span><b>${!had ? 'ইন্টারনেট ছাড়া পড়ার জন্য সেভ করুন' : fresh ? 'কিছু নতুন লেখা এসেছে' : 'এই ডিভাইসে সেভ করা আছে'}</b><small>সীরাহ ও সাহাবার সব লেখা, মানচিত্র আর ${bd(S.photo.length)}টা ছবি, প্রায় ${mb(S.mb[0])}।${FULL ? ` মূল বইগুলোসহ নিলে প্রায় ${mb(S.mb[0] + S.mb[1])}।` : ''}</small></span><button class="btn${had && !fresh ? '' : ' p'}" data-keep="${had || 1}">${had ? 'আবার সেভ করুন' : 'সেভ করুন'}</button>${FULL && had < 2 ? '<button class="btn" data-keep="2">মূল বইসহ</button>' : ''}`;
  };
  draw();
  h.onclick = async e => {
    const b = e.target.closest('[data-keep]');
    if (!b) return;
    const full = +b.dataset.keep, line = document.createElement('span');
    for (const x of $$('button', h)) x.disabled = true;
    line.className = 'bar';
    line.innerHTML = '<i style="width:0"></i>';
    h.append(line);
    try {
      await saveKept(wanted(full), p => { line.firstChild.style.width = p * 100 + '%'; });
      store.set('sroff', full);
      toast('সেভ হয়েছে। এই অংশ এখন ইন্টারনেট ছাড়াও চলবে।', '');
    } catch { toast('সেভ হয়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন।', ''); }
    showKept();
  };
  if (!had) return;
  const there = await Promise.all(wanted(had).map(u => caches.match(ROOT + u)));
  if (h.isConnected && there.some(x => !x)) draw(true);
}
function savedPage() {
  const L = saved.filter(id => U[id]), G = Object.keys(marks).filter(id => U[id] && marks[id].length).sort((a, b) => U[a].b.localeCompare(U[b].b) || U[a].i - U[b].i), n = G.reduce((s, id) => s + marks[id].length, 0);
  const all = () => G.map(id => marks[id].map(k => cited(U[id], k[0], k[5], '', k[1]) + (k[6] ? `\nআমার নোট: ${k[6]}` : '')).join('\n\n')).join('\n\n');
  show(`${band({ up: [['', 'সেভ করা']], t: 'আপনার সেভ করা', p: 'সেভ করা পাতা, রঙের দাগ আর নোট। সব শুধু এই ডিভাইসে থাকে।' })}${places('saved')}
${block(`<div class="sr-prs">${Object.values(BOOKS).map(B => { const k = doneOf(B.us); return `<a href="${to('sirah/' + B.k)}" data-sb="${B.k}"><b>${B.n}</b>${bar(k, B.us.length)}<small>${bd(B.us.length)}টার মধ্যে ${bd(k)}টা পড়েছেন</small></a>`; }).join('')}</div>
${L.length ? heading('সেভ করা পাতা') + `<div class="sr-svl">${L.map(id => `<div>${linkRow(id)}<button class="ico g" data-srsave="${id}" aria-pressed="true" aria-label="সেভ থেকে সরান">${icon(I.star)}</button></div>`).join('')}</div>` : ''}
${n ? heading('দাগ আর নোট', `${bd(n)}টা দাগ`, `<button class="btn" id="srcp">${icon(I.copy)}সব কপি করুন</button>`) + `<div class="sr-mk">${G.map(id => `<section><h3><a href="${to('sirah/' + id)}">${T(U[id].t)}</a><small>${BOOKS[U[id].b].n}</small></h3>${marks[id].map((k, i) => `<div class="m${k[4]}"><a href="${to(`sirah/${id}.${k[0]}${k[1]}`)}">${T(k[5].length > 260 ? k[5].slice(0, 250) + '...' : k[5])}</a>${k[6] ? `<p>${icon(I.pen)}${T(k[6])}</p>` : ''}<button class="ico g" data-off="${id}:${i}" aria-label="দাগ মুছুন">${icon(I.x)}</button></div>`).join('')}</section>`).join('')}</div>` : ''}
${L.length || n ? '' : `<div class="emp">${icon(I.mark)}<h2>এখনো কিছু সেভ করেননি</h2><p>পড়ার সময় তারায় চাপ দিলে পাতাটা এখানে থাকবে। আর কোনো লাইন চেপে ধরে বাছাই করলে রঙ দিয়ে দাগ দেওয়া আর নোট লেখা যাবে।</p><a class="btn p" href="${to('sirah')}">পড়া শুরু করি</a></div>`}${keepBox()}`)}`);
  showKept();
  if ($('#srcp')) $('#srcp').onclick = () => copyText(all(), 'সব দাগ আর নোট কপি হয়েছে।', '');
  main.onclick = e => {
    const b = e.target.closest('[data-off]');
    if (!b) return;
    const [id, i] = b.dataset.off.split(':');
    marks[id].splice(+i, 1);
    saveMarks(id);
    const y = scrollY;
    redraw();
    jump(y);
  };
  return meta('সেভ করা পাতা ও নোট', 'সীরাহ অংশে সেভ করা পাতা, দাগ আর নোট।');
}
