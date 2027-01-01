/* ---------- a book: its cover and its chapters ---------- */
const chapterCard = ch => {
  const k = doneOf(ch.us), n = ch.us.length;
  return `<a class="sr-cc${k == n ? ' done' : ''}" href="${to('sirah/' + ch.id)}"><span class="sr-ci">${shot(ch.photo)}${ch.c ? `<i>${bd(ch.c)}</i>` : ''}</span><span class="sr-cx"><b>${T(ch.t)}</b><small>${T(ch.sub)}</small><span class="sr-cm">${k == n ? icon(I.tick) + 'পড়া শেষ' : `${bd(n)}টা ${BOOKS[ch.b].part}${k ? `, ${bd(k)}টা পড়েছেন` : ''}`}</span>${k && k < n ? bar(k, n) : ''}</span></a>`;
};
const contents = b => BOOKS[b].ch.map(ch => `<section><h3><a href="${to('sirah/' + ch.id)}">${ch.c ? `<i>${bd(ch.c)}</i>` : ''}${T(ch.t)}</a></h3><ol>${ch.us.map(u => `<li><a href="${to('sirah/' + u.id)}"${isRead(u.id) ? ' class="done"' : ''}><span>${T(u.t)}</span><small>পৃ. ${bd(u.p0)}</small></a></li>`).join('')}</ol></section>`).join('');

function book(b) {
  const B = BOOKS[b], k = doneOf(B.us), n = B.us.length, u = nextOf(b), vols = [...new Set(B.ch.map(c => c.vol))];
  show(`${band({
    k: 'sirah-' + b, c: 'sr-bh', up: [['', B.n]], t: B.two ? `${B.n}<small lang="en">${B.of}</small>` : B.n, p: T(B.d),
    row: `<p class="sr-by">${T(B.by)}</p><div class="row"><a class="btn g" href="${to('sirah/' + u.id)}">${k ? 'চালিয়ে যান' : 'প্রথম থেকে পড়ি'}</a>${k ? `<span class="sr-of">${bar(k, n)}${bd(n)}টার মধ্যে ${bd(k)}টা ${B.part} পড়েছেন</span>` : `<span class="sr-of">${bd(B.ch.length - 1)}টা অধ্যায়, ${bd(n)}টা ${B.part}</span>`}</div>`,
    side: B.two ? realCover(b) : cover(b, 'big'),
  })}${places(null)}
${block(`<div class="sr-vh">${seg('srv', [['0', 'ছবিসহ'], ['1', 'সূচিপত্র']], '0')}</div><div id="srcs">${vols.map(v => `${v ? `<h2 class="sr-vo">${VOL[v]}</h2>` : ''}<div class="sr-ccs">${B.ch.filter(c => c.vol == v).map(chapterCard).join('')}</div>`).join('')}</div>`, 'und')}${B.two ? block(credit(b), 'alt') : ''}`, b);
  const cards = $('#srcs').innerHTML;
  $('#srv').onclick = e => {
    const x = e.target.closest('[data-v]');
    if (!x) return;
    $$('#srv button').forEach(y => y.setAttribute('aria-pressed', y == x));
    $('#srcs').innerHTML = x.dataset.v == 1 ? `<div class="sr-toc">${contents(b)}</div>` : cards;
  };
  if (B.two) return meta(`${B.n} (${B.of}) বাংলায়`, `${B.by} এর বই “${B.of}” এর বাংলা অনুবাদ, প্রতিটা অনুচ্ছেদের পাশে মূল ইংরেজি। ${bare(B.d)}`);
  return meta(`${B.n}: সহজ বাংলায়`, `${B.by} এর বই “${B.n}” অবলম্বনে, সহজ বাংলায়: ${bd(B.ch.length - 1)}টা অধ্যায়, ছোট ছোট ${bd(n)}টা অংশে ভাগ করা।`);
}

/* ---------- a chapter: its parts, what we learn from it, its people, a quiz ---------- */
const unitRow = (u, p) => {
  const o = pack[`${u.b}-${u.c}`]?.t[u.n], line = o ? first(o[0].join(' ')) : '';
  return `<a class="sr-ur${isRead(u.id) ? ' done' : ''}" href="${to('sirah/' + u.id)}"><span class="num">${isRead(u.id) ? icon(I.tick) : bd(u.n)}</span><span class="sr-ux"><b>${T(u.t)}</b>${line && `<span>${T(line)}</span>`}<small>পৃষ্ঠা ${pages(u)}${u.min ? `, ${mins(u.min)}` : ''}</small></span>${p != null ? shot(p) : ''}</a>`;
};
/* the opening of a text, cut at the end of a sentence */
const first = t => { const m = t.match(/^.{40,150}?[।?!]”?(?=\s|$)/); return m ? m[0] : t.length > 150 ? t.slice(0, 140).replace(/\s\S*$/, '') + '...' : t; };
const photosOf = u => (u.b == 'sahaba' ? has(u.id, 'photo') : [...has(u.id, 'photo'), ...has(u.twin, 'photo')]);
const crowd = us => { const n = {}; for (const u of us) for (const [k, c] of u.who) n[k] = (n[k] || 0) + +c; return Object.keys(n).sort((a, b) => n[b] - n[a]); };
const steps = (a, b, name) => `<nav class="foot sr-ft" aria-label="আগে ও পরে">${a ? `<a class="btn" href="${to('sirah/' + a.id)}">${icon(I.left)}<span><small>আগের ${name}</small>${T(a.t)}</span></a>` : '<span></span>'}${b ? `<a class="btn" href="${to('sirah/' + b.id)}"><span><small>পরের ${name}</small>${T(b.t)}</span>${icon(I.right)}</a>` : ''}</nav>`;

function chapter(ch, spot) {
  const B = BOOKS[ch.b], o = pack[`${ch.b}-${ch.c}`], k = doneOf(ch.us), n = ch.us.length, u = ch.us.find(u => !isRead(u.id)) || ch.us[0], who = crowd(ch.us).slice(0, 10);
  const shown = new Set(), fresh = u => photosOf(u).find(x => !shown.has(x) && shown.add(x));      // no photo twice in the list
  const pics = [...new Set(ch.us.flatMap(photosOf))], time = ch.us.reduce((s, u) => s + u.min, 0), rel = [...new Set(ch.us.flatMap(u => (ch.b == 'sahaba' ? backs[u.id] || [] : u.more)))].slice(0, 6);
  /* a short chapter has its photos and its questions under its parts, beside the boxes; a long one has them below, as wide as the page */
  const few = n < 6;
  const learn = o?.l.length ? `<section class="sr-bx ls"><h2>${icon(I.tip)}এখান থেকে যা শিখি</h2><ul>${o.l.map(x => `<li>${T(x)}</li>`).join('')}</ul></section>` : '';
  const people = who.length ? `<section class="sr-bx"><h2>${icon(I.people)}যাঁদের কথা আছে</h2><div class="sr-pns">${who.map(person).join('')}</div></section>` : '';
  const like = rel.length ? `<section class="sr-bx"><h2>${icon(I.book)}${ch.b == 'sahaba' ? 'সীরাহর যে ঘটনার সাথে মেলে' : 'হায়াতুস সাহাবাহ্ থেকে'}</h2>${rel.map(x => linkRow(x)).join('')}</section>` : '';
  const places1 = pics.length > 1 ? heading('এই অধ্যায়ের জায়গাগুলো') + (few ? `<div class="sr-ga">${pics.map(tile).join('')}</div>` : photoRow(pics)) : '';
  const quiz1 = ch.asks ? `<div id="srqz" class="sr-qz"><div class="fin">${rosette(12)}<h2>কতটা মনে আছে?</h2><p>এই অধ্যায় থেকে ${bd(ch.asks)}টা ছোট প্রশ্ন।</p><button class="btn p" id="srq0">শুরু করি</button></div></div>` : '';
  show(`${band({
    k: 'sirah-' + ch.b, c: 'sr-hc' + (written(ch.photo) ? ' sr-by' : ''), up: [['sirah/' + ch.b, B.n], ['', ch.c ? ch.name : ch.t]], t: `${ch.c ? `<small>${B.n}, ${ch.name}</small>` : ''}${T(ch.t)}${ch.en && `<small lang="en" class="sr-e1">${esc(ch.en)}</small>`}`, p: T(ch.sub),
    row: `<div class="row"><a class="btn g" href="${to('sirah/' + u.id)}">${k && k < n ? 'চালিয়ে যান' : k == n ? 'আবার পড়ি' : 'পড়া শুরু করি'}</a><span class="sr-of">${bd(n)}টা ${B.part}${time ? `, ${mins(time)}` : ''}${k ? `, ${bd(k)}টা পড়া হয়েছে` : ''}</span></div>`,
    back: `<div class="sr-cv">${shot(ch.photo, { wide: true, now: true, alt: '' })}</div>`,
  })}
<div class="wrap sr-2${n > 9 ? ' m' : ''}"><div><div class="sr-us">${ch.us.map(u => unitRow(u, fresh(u))).join('')}</div>${few ? places1 + quiz1 : ''}</div>
<aside class="sr-as${learn && people && rel.length > 3 ? ' sr-two' : ''}">${B.two ? inChapter(ch, o) : n > 9 ? learn + like + people : learn + people + like}</aside></div>
${few || !places1 ? '' : block(places1, 'alt sr-pc')}
${few || !quiz1 ? '' : block(quiz1, 'und')}
<div class="wrap">${steps(B.ch[ch.c - 1], B.ch[ch.c + 1], 'অধ্যায়')}</div>`, ch.b);
  if (ch.asks) {
    $('#srq0').onclick = () => chapterQuiz(ch);
    if (spot == 'quiz' && !BUILD) chapterQuiz(ch);
  }
  return meta(`${bare(ch.t)} | ${B.n}${ch.c ? `, ${ch.name}` : ''}`, `${bare(ch.sub)} ${B.n}, ${ch.name}: ${ch.us.slice(0, 6).map(u => bare(u.t)).join(', ')}।`.slice(0, 240), { at: spot == 'quiz' && (() => $('#srqz')) });
}
/* another part, named with its book */
const linkRow = (id, note = '') => { const u = U[id]; return `<a class="sr-lk" data-sb="${u.b}" href="${to('sirah/' + id)}"><i></i><span><b>${T(u.t)}</b><small>${note || `${BOOKS[u.b].n}, ${u.ch.c ? u.ch.name : T(u.ch.t)}`}</small></span>${icon(I.right)}</a>`; };
/* a photo with writing from the Qur'an or from hadith: titles stand beside it, never over the writing. Manuscripts, and 30, 39: the cloth and
   the door of the Kaaba, 64: a wall of the Prophet's mosque */
const written = i => S.photo[i][3] == 4 || [30, 39, 64].includes(i);
const photoRow = ps => `<div class="sr-prw">${ps.map(i => `<button data-srphoto="${i}">${shot(i)}<span>${T(S.photo[i][0])}</span></button>`).join('')}</div>`;

async function chapterQuiz(ch) {
  const h = $('#srqz');
  try { await get('quiz'); } catch { return toast('প্রশ্নগুলো আনা গেল না। ইন্টারনেট দেখে আবার চেষ্টা করুন।', ''); }
  const go = () => quiz(h, shuf(pack.quiz[ch.b][ch.c]).map(asked), { again: go, done: () => { const n = BOOKS[ch.b].ch[ch.c + 1]; nav('sirah/' + (n ? n.id : ch.b)); } });
  go();
}
/* [question, right answer, wrong…] as the app's quiz wants it */
const asked = ([q, ...a]) => { const o = shuf(a.map((t, i) => [t, i])); return { ask: `<span class="hd">${T(q)}</span>`, ops: o.map(x => T(x[0])), c: o.findIndex(x => !x[1]), x: '' }; };
