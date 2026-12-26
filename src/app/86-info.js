/* ---------- information pages: about, questions, sources, privacy, terms, contact, accessibility ----------
   The words are in content/pages.txt. [text](page) is a link to a page of this site or to another site. */
const linked = s => rich(s).replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, t, h) => /^https?:/.test(h) ? `<a href="${h}" target="_blank" rel="noopener">${t}</a>` : `<a href="${to(h)}">${t}</a>`);
const pair = (b, e) => mode == 'en' ? linked(e) : mode == 'bn' ? linked(b) : `<span class="b">${linked(b)}</span><span class="e" lang="en">${linked(e)}</span>`;
const faqList = (x, n = 99) => `<div class="fq">${x.slice(0, n).map((q, i) => `<details${i ? '' : ' open'}><summary>${st(q.b, q.e)}</summary><div>${pair(q.ab, q.ae)}</div></details>`).join('')}</div>`;
const INFO = {
  translations: () => `<ul class="two">${ML.map(m => `<li><b>${solo(m.b, m.e)}</b> <span>${translator(m.c)}</span></li>`).join('')}</ul>`,
  reciters: () => `<ul class="two">${QARI.map(q => `<li>${solo(q[1], q[2])}</li>`).join('')}</ul>`,
  contact: () => `<div class="row">${CFG.email ? `<a class="btn p" href="mailto:${CFG.email}">${icon(I.mail)}${CFG.email}</a>` : ''}${CFG.repo ? `<a class="btn${CFG.email ? '' : ' p'}" href="${CFG.repo}/issues/new" target="_blank" rel="noopener">${icon(I.out)}${solo('GitHub এ লিখে জানান', 'Write to us on GitHub')}</a>` : ''}</div>${CFG.email || !CFG.repo ? '' : `<p class="ld">${solo('GitHub এ লিখতে একটা ফ্রি অ্যাকাউন্ট লাগে। সেখানে যা লিখবেন সবাই দেখতে পাবে, তাই ব্যক্তিগত তথ্য লিখবেন না।', 'You need a free GitHub account for this. What you write there is public, so please leave out private details.')}</p>`}`,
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
    + sec(quick(), 'und');
  return { t: ['পাতা পাওয়া যায়নি', 'Page not found'], d: ['এই ঠিকানায় কোনো পাতা নেই।', 'There is no page at this address.'], hide: true, one: true };
}
const INFOPAGES = ['about', 'faq', 'sources', 'contact', 'privacy', 'terms', 'accessibility'];
