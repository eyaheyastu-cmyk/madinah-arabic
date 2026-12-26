/* ---------- information pages: about, questions, sources, privacy, terms, contact, accessibility ----------
   The words are in content/pages.txt. [text](page) is a link to a page of this site or to another site. */
const linked = s => rich(s).replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, t, h) => /^https?:/.test(h) ? `<a href="${h}" target="_blank" rel="noopener">${t}</a>` : `<a href="${to(h)}">${t}</a>`);
const pair = (b, e) => mode == 'en' ? linked(e) : mode == 'bn' ? linked(b) : `<span class="b">${linked(b)}</span><span class="e" lang="en">${linked(e)}</span>`;
const faqList = (x, n = 99) => `<div class="fq">${x.slice(0, n).map((q, i) => `<details${i ? '' : ' open'}><summary>${st(q.b, q.e)}</summary><div>${pair(q.ab, q.ae)}</div></details>`).join('')}</div>`;
/* email and phone from site.config.json, as links: [address, picture, text] */
const REACH = [CFG.email && ['mailto:' + CFG.email, I.mail, CFG.email], CFG.phone && ['tel:' + CFG.phone.replace(/[^+\d]/g, ''), I.phone, CFG.phone]].filter(Boolean);
/* who made the site: a photo, or the first letters of the name */
const maker = links => {
  const a = CFG.author, [x, y] = a.about.bn.map((b, i) => solo(b, a.about.en[i]));
  const face = a.photo ? `<img class="mkp" src="${IMG[a.photo]}" alt="${a.name}" width="300" height="375">`
    : `<span class="mkm" aria-hidden="true">${rosette(12)}<i>${a.name.split(' ').filter(w => w != 'Md').map(w => w[0]).join('')}</i></span>`;
  return `<div class="mkr">${face}<p><small lang="en">${a.app} by</small><b lang="en">${a.name}</b><span>${x}</span><span>${y}</span>${links ? REACH.map(r => `<a href="${r[0]}">${icon(r[1])}${r[2]}</a>`).join('') : ''}</p></div>`;
};
const INFO = {
  maker: () => maker(true),
  translations: () => `<ul class="two">${ML.map(m => `<li><b>${solo(m.b, m.e)}</b> <span>${translator(m.c)}</span></li>`).join('')}</ul>`,
  reciters: () => `<ul class="two">${QARI.map(q => `<li>${solo(q[1], q[2])}</li>`).join('')}</ul>`,
  contact: () => `${maker()}<div class="row">${REACH.map((r, i) => `<a class="btn${i ? '' : ' p'}" href="${r[0]}">${icon(r[1])}${r[2]}</a>`).join('')}${CFG.repo ? `<a class="btn${REACH.length ? '' : ' p'}" href="${CFG.repo}/issues/new" target="_blank" rel="noopener">${icon(I.out)}${solo('GitHub এ লিখে জানান', 'Write to us on GitHub')}</a>` : ''}</div>${CFG.phone ? `<p class="ld">${solo('ফোন করার আগে বাংলাদেশের সময়টা দেখে নিন (UTC+6)।', 'If you call, please mind the time in Bangladesh (UTC+6).')}</p>` : ''}${REACH.length || !CFG.repo ? '' : `<p class="ld">${solo('GitHub এ লিখতে একটা ফ্রি অ্যাকাউন্ট লাগে। সেখানে যা লিখবেন সবাই দেখতে পাবে, তাই ব্যক্তিগত তথ্য লিখবেন না।', 'You need a free GitHub account for this. What you write there is public, so please leave out private details.')}</p>`}`,
};
const info = k => () => {
  const p = PG[k], list = k == 'faq' ? faqList(p.x) : p.x.reduce((o, x) => {
    if (x.k != 'L' && o.li) { o.h += '</ul>'; o.li = 0; }
    if (x.k == 'L' && !o.li) { o.h += '<ul class="tk">'; o.li = 1; }
    o.h += x.k == 'L' ? `<li>${icon(I.tick)}<span>${pair(x.b, x.e)}</span></li>` : x.k == 'H' ? `<h2>${st(x.b, x.e)}</h2>` : x.k == 'X' ? INFO[x.b]() : `<p>${pair(x.b, x.e)}</p>`;
    return o;
  }, { h: '', li: 0 });
  main.innerHTML = head({ k: 'info', star: 8, up: [['home', 'হোম', 'Home'], ['', ...p.t]], t: st(...p.t) })
    + sec(`<div class="ipg"><div class="prose">${list.h != null ? list.h + (list.li ? '</ul>' : '') : list}</div><aside><nav ${lab('এই সাইট নিয়ে', 'About this site')}><h2>${solo('এই সাইট নিয়ে', 'About this site')}</h2>${INFOPAGES.map(x => `<a href="${to(x)}"${nowIn(x, k)}>${solo(...PG[x].t)}</a>`).join('')}</nav>${k == 'contact' ? '' : `<div class="tell">${em('speech-balloon')}<p>${solo('ভুল চোখে পড়েছে, বা কিছু জানার আছে?', 'Seen a mistake, or have a question?')}</p><a class="btn" href="${to('contact')}">${solo('আমাদের জানান', 'Tell us')}</a></div>`}</aside></div>`, 'und');
  return { t: p.t, d: p.d };
};
/* an address that does not exist */
function lost() {
  main.innerHTML = head({ k: 'info', star: 8, up: [['home', 'হোম', 'Home']], t: st('এই পাতাটা নেই', 'This page does not exist'), p: st('লিংকটা হয়তো পুরনো, বা লিখতে ভুল হয়েছে। নিচের কোনো একটা দিয়ে আবার শুরু করুন।', 'The link may be old or mistyped. Start again from one of these.') })
    + sec(quick(['lessons', 'quran', 'top', 'review', 'words', 'abc']), 'und');
  return { t: ['পাতা পাওয়া যায়নি', 'Page not found'], d: ['এই ঠিকানায় কোনো পাতা নেই।', 'There is no page at this address.'], hide: true, one: true };
}
const INFOPAGES = ['about', 'faq', 'sources', 'contact', 'privacy', 'terms', 'accessibility'];
