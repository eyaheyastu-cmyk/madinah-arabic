/* ---------- one verse: heading, buttons, saving, copying, the full-verse sheet, the picture ---------- */
let taf = store.get('taf', {});                                                   // saved verses and the Tafheem page's place
if (!taf || typeof taf != 'object' || Array.isArray(taf)) taf = {};
const isFav = k => (taf.fav || []).includes(k);
const setFav = k => {
  taf.fav = isFav(k) ? taf.fav.filter(x => x != k) : [k, ...(taf.fav || [])].slice(0, 200);
  store.set('taf', taf);
};
const star = (k, c = 'fv', t = '') => `<button class="${c}" data-fav="${k}" aria-pressed="${!BUILD && isFav(k)}" ${lab('সেভ করুন ' + bd(k), 'Save ' + k)}>${icon(I.star)}${t}</button>`;

const verseHead = q => {
  const [s, a] = ref(q.r);
  return `<header class="ch"><span class="num">${N(s)}</span><a class="cn" href="${to('read/' + s + ':' + a)}"><b>${solo(`সূরা ${QN[s - 1][0]} ${bd(q.r)}`, `Surah ${QN[s - 1][1]} ${q.r}`)}</b><small>${solo(
    `আয়াত ${bd(a)}, পারা ${bd(juz(s, a))}, ${city(s)[0]}`, `Verse ${a}, juz ${juz(s, a)}, ${city(s)[1]}`)}${q.o ? `<i>${solo('আয়াতের অংশ', 'part of the verse')}</i>` : ''}</small></a>${ar(QN[s - 1][3], 'qr')}</header>`;
};
const verseActs = k => `<div class="ac"><button data-rec="${k}">${icon(I.play)}${solo('শুনুন', 'Listen')}</button><button data-cite="${k}">${icon(I.cite)}<span>${solo('পুরো আয়াত<span class="wide"> ও সূত্র</span>', 'Full verse<span class="wide"> and source</span>')}</span></button>${tafLink(k)}${star(k)}</div>`;

const closeBtn = () => `<button class="ico" data-x ${lab('বন্ধ করুন', 'Close')}>${icon(I.x)}</button>`;
/* every dialog has a name and is read from its beginning */
const openDialog = (d, name = $('h2, .mn1', d)?.textContent.trim()) => {
  if (name) d.setAttribute('aria-label', name);
  pullable(d);
  if (!d.open) d.showModal();
  d.scrollTop = 0;
  d.focus();
};
const openSheet = name => openDialog($('#sheet'), name);
const translator = c => (mode == 'bn' || (mode == 'both' && c == 'bn') ? langOf(c).wb : langOf(c).w);
const surahLine = (k, c) => {
  const s = k.split(':')[0];
  return c == 'bn' ? `সূরা ${QN[s - 1][0]} ${bd(k)}, অনুবাদ: মুহিউদ্দীন খান` : `Qur’an ${k}, Surah ${QN[s - 1][1]}, ${langOf(c).w}`;
};
const citation = k => {
  const [s, a] = k.split(':').map(Number);
  return `﴿${verse(s, a)}﴾\n` + chosen().map(c => `${verse(s, a, c)}\n(${surahLine(k, c)})`).join('\n\n');
};

/* colour the quoted words inside the full verse */
function mark(v, q) {
  if (!q?.o) return v;
  const bare = t => t.replace(/[^\u0621-\u064a]/g, ''), W = v.split(' ');
  const T = W.map((w, i) => [bare(w), i]).filter(x => x[0]), P0 = q.w.map(bare).filter(Boolean);
  for (let i = 0; i + P0.length <= T.length; i++)
    if (P0.every((p, j) => T[i + j][0] == p)) {
      const a = T[i][1], b = T[i + P0.length - 1][1];
      return W.map((w, j) => (j == a ? '<b>' : '') + w + (j == b ? '</b>' : '')).join(' ');
    }
  return v;
}
const trLine = (s, a, c, tag = 'p') => `<${tag} class="trn" data-t="${c}" lang="${c}"${c == 'ur' ? ' dir="rtl"' : ''}>${verse(s, a, c)}</${tag}>`;

async function openVerse(k, q) {
  const d = $('#sheet'), [s, a] = k.split(':').map(Number), n = QN[s - 1][2];
  if (!hasText('ar', s) || !chosen().every(c => hasText(c, s))) d.innerHTML = `<div class="dl"><p>${solo('আসছে...', 'Loading…')}</p></div>`;
  openSheet(verseName(k));
  try { await need(s, wanted()); } catch {
    d.innerHTML = `<div class="dl">${textFailed()}<button class="btn" data-x>${solo('বন্ধ করুন', 'Close')}</button></div>`;
    return;
  }
  const w = uses(k);
  d.innerHTML = `<div class="dl vs"><div class="vsh">${verseHead({ r: k })}${closeBtn()}</div>
<div class="fr"><span class="ar txt" lang="ar" dir="rtl">${mark(verse(s, a), q)}<span class="med">${N(a)}</span></span>${showLat() ? `<p class="lat" lang="ar-Latn">${verse(s, a, 'lat')}</p>` : ''}</div>
<dl class="trs">${chosen().map(c => `<div><dt>${translator(c)}</dt>${trLine(s, a, c, 'dd')}</div>`).join('')}</dl>
<div class="row vb"><button class="btn p" data-rec="${k}">${icon(I.play)}${solo('শুনুন', 'Listen')}</button><button class="btn" data-cp="${k}">${icon(I.copy)}${solo('সূত্রসহ কপি', 'Copy with reference')}</button><button class="btn" data-img="${k}">${icon(I.pic)}${solo('ছবি বানান', 'Make a picture')}</button>${star(k, 'btn', solo('সেভ', 'Save'))}</div>
<div class="row vl2"><a href="${to('read/' + k)}">${icon(I.book)}${solo('সূরার ভেতরে পড়ুন', 'Read it in the surah')}</a>${tafLink(k)}<a href="https://quran.com/${s}/${a}" target="_blank" rel="noopener">${icon(I.out)}quran.com</a></div>
${w.length ? `<div class="wh"><h3>${solo('এই আয়াত যেখানে শিখবেন', 'Where you learn this verse')}</h3><div class="row">${w.slice(0, 8).map(([h, x]) => `<a class="btn sm" href="${to(h)}">${solo(...x)}</a>`).join('')}</div></div>` : ''}
<div class="foot2"><button class="btn" data-cite="${s}:${a - 1}" ${a < 2 ? 'disabled' : ''} ${lab('আগের আয়াত', 'Previous verse')}>${icon(I.left)}</button><span>${solo(`আয়াত ${bd(a)} / ${bd(n)}`, `Verse ${a} of ${n}`)}</span><button class="btn" data-cite="${s}:${a + 1}" ${a >= n ? 'disabled' : ''} ${lab('পরের আয়াত', 'Next verse')}>${icon(I.right)}</button></div></div>`;
  d.scrollTop = 0;
  rbar();
}

/* the verse as a picture to share */
async function picture(k) {
  const [s, a] = k.split(':').map(Number), W = 1080, H = 1350;
  await need(s, ['ar', ...chosen()]);
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const x = c.getContext('2d'), body = 'Commissioner, NSn, sans-serif', headf = 'Alegreya, NSB, serif';
  await Promise.all([['60px Quran', verse(s, a)], [`400 30px ${body}`, 'আয়াত a'], [`700 40px ${headf}`, 'আয়াত Surah']].map(f => document.fonts.load(...f)));
  const g = x.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, '#0d5a42');
  g.addColorStop(1, '#052a20');
  x.fillStyle = g;
  x.fillRect(0, 0, W, H);
  x.strokeStyle = '#e9c0691c';
  x.lineWidth = 2;
  for (let i = 0; i < 9; i++)
    for (let j = 0; j < 11; j++) {
      x.save();
      x.translate(i * 135, j * 135);
      x.strokeRect(-48, -48, 96, 96);
      x.rotate(Math.PI / 4);
      x.strokeRect(-48, -48, 96, 96);
      x.restore();
    }
  x.strokeStyle = '#e9c069';
  x.lineWidth = 3;
  x.strokeRect(44, 44, W - 88, H - 88);
  x.lineWidth = 1.2;
  x.strokeRect(58, 58, W - 116, H - 116);
  for (const [p, q] of [[51, 51], [W - 51, 51], [51, H - 51], [W - 51, H - 51]]) {
    x.beginPath();
    for (let i = 0; i < 16; i++) {
      const t = (i * Math.PI) / 8 - Math.PI / 2, r = i % 2 ? 19.2 : 24;
      x.lineTo(p + r * Math.cos(t), q + r * Math.sin(t));
    }
    x.closePath();
    x.fillStyle = '#0a4634';
    x.fill();
    x.strokeStyle = '#e9c069';
    x.lineWidth = 2;
    x.stroke();
  }
  const wrap = (t, f, w) => {
    x.font = f;
    const o = [''];
    for (const p of /[\u4e00-\u9fff]/.test(t) ? t : t.split(' ')) {
      const l = o[o.length - 1], n = l ? l + (/[\u4e00-\u9fff]/.test(t) ? '' : ' ') + p : p;
      if (x.measureText(n).width > w && l) o.push(p); else o[o.length - 1] = n;
    }
    return o;
  };
  const cs = chosen().slice(0, 2);
  let z = 76, A, B, h;
  for (; z > 20; z -= 2) {                                                        // the largest size that fits
    A = wrap(verse(s, a), `${z}px Quran`, W - 220);
    B = cs.map((l, i) => {
      const m = Math.max(17, z * 0.46) * (i ? 0.9 : 1);
      return [wrap(verse(s, a, l), `400 ${m}px ${body}`, W - 240), m, l];
    });
    h = A.length * z * 1.95 + B.reduce((n, [l, m]) => n + l.length * m * 1.6 + m, 30);
    if (h < H - 450) break;
  }
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillStyle = '#ffdf96';
  x.direction = 'rtl';
  x.font = '50px Quran';
  x.fillText('سُورَةُ ' + QN[s - 1][3], W / 2, 150);
  let y = (H - 90 - h) / 2 + 75;
  x.fillStyle = '#fff';
  x.font = `${z}px Quran`;
  for (const l of A) { x.fillText(l, W / 2, y + z * 0.95); y += z * 1.95; }
  y += 30;
  B.forEach(([ls, m, l], i) => {
    x.direction = l == 'ur' ? 'rtl' : 'ltr';
    x.font = `400 ${m}px ${body}`;
    x.fillStyle = i ? '#c6dacf' : '#fff';
    for (const t of ls) { x.fillText(t, W / 2, y + m * 0.8); y += m * 1.6; }
    y += m;
  });
  x.direction = 'ltr';
  x.fillStyle = '#ffdf96';
  x.font = `700 32px ${headf}`;
  x.fillText(plain(`সূরা ${QN[s - 1][0]} ${bd(k)}`, `Qur’an ${k}, Surah ${QN[s - 1][1]}`), W / 2, H - 168);
  x.fillStyle = '#c6dacf';
  x.font = `400 22px ${body}`;
  x.fillText(plain('অনুবাদ: ', 'Translation: ') + cs.map(translator).join(', '), W / 2, H - 118);
  const u = c.toDataURL('image/png'), file = `quran-${s}-${a}.png`;
  $('#sheet').innerHTML = `<div class="dl vp"><div class="sh"><h2>${solo('আয়াতের ছবি', 'Verse picture')}</h2>${closeBtn()}</div><img src="${u}" alt="${plain(...surahName(s))} ${plain(bd(k), k)}"><div class="row"><a class="btn p" download="${file}" href="${u}">${icon(I.down)}${solo('নামিয়ে নিন', 'Download')}</a><button class="btn" id="vps" hidden>${icon(I.share)}${solo('শেয়ার', 'Share')}</button><button class="btn" data-cite="${k}">${icon(I.left)}${solo('আয়াতে ফিরুন', 'Back to the verse')}</button></div><p class="src">${solo('না নামলে ছবির ওপর চেপে ধরে সেভ করুন।', 'If it does not download, press and hold the picture to save it.')}</p></div>`;
  openSheet();
  c.toBlob(b => {
    const f = new File([b], file, { type: 'image/png' }), v = $('#vps');
    if (!v || !navigator.canShare?.({ files: [f] })) return;
    v.hidden = false;
    v.onclick = () => navigator.share({ files: [f] }).catch(() => {});
  });
}
