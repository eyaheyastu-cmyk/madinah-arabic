/* ---------- the collection of Shaykh Muhammad Salih Al-Munajjid: his book Khuluqun Azim (How He Treated Them?), volume 1, in the Bangla of
   Darut Tazkiyah, with the publisher's leave. The whole book is a page of its own, with its fonts inside: static/books/khuluqun-azim.html ---------- */
const KHQ = {
  n: 'খুলুকুন আজিম', sub: 'কেমন ছিলেন নবীজি ﷺ', by: 'শায়খ মুহাম্মদ সালেহ আল মুনাজ্জিদ', tr: 'শায়খ আবু সাঈদ মুহাম্মদ নু’মান',
  url: (SITE ? ROOT : CFG.url || '') + 'books/khuluqun-azim.html', img: (SITE ? ROOT : CFG.url || '') + 'books/khuluqun-azim-cover.webp',
  d: 'স্ত্রী, সন্তান, নাতি-নাতনি, প্রতিবেশী, অতিথি, খাদেম, গরিব, ধনী আর প্রতিবন্ধী মানুষের সাথে নবীজি ﷺ কেমন আচরণ করতেন, হাদিস আর সীরাতের ঘটনা দিয়ে। প্রথম খণ্ডের পুরো লেখা, টীকা আর ছাপা বইয়ের পৃষ্ঠাসহ।',
  ch: [
    ['বিশ্ববাসীর জন্য নবীজি ﷺ এর উত্তম আদর্শ', [['c1-1', 'হেদায়াতের আলোকবর্তিকা'], ['c1-2', 'তাঁকে অনুসরণের নানা দিক']]],
    ['পরিবার, আত্মীয় আর কাছের মানুষদের সাথে', [['c2-1', 'স্ত্রীদের সাথে'], ['c2-2', 'স্ত্রীদের শিক্ষা দেওয়া'], ['c2-3', 'ঘরের সমস্যার সমাধান'], ['c2-4', 'ছেলেমেয়েদের সাথে'], ['c2-5', 'নাতি-নাতনিদের সাথে'],
      ['c2-6', 'আত্মীয়দের সাথে'], ['c2-7', 'প্রতিবেশীর সাথে'], ['c2-8', 'অতিথি আর মেজবানের সাথে'], ['c2-9', 'বিশেষ সাহাবিদের সাথে'], ['c2-10', 'খাদেম আর দাসীদের সাথে']]],
    ['সমাজের নানা মানুষের সাথে', [['c3-1', 'প্রতিবন্ধীদের সাথে'], ['c3-2', 'বিপদে পড়া মানুষের সাথে'], ['c3-3', 'গরিবদের সাথে'], ['c3-4', 'ধনীদের সাথে'], ['c3-5', 'নেতৃস্থানীয় মানুষের সাথে'],
      ['c3-6', 'প্রতিভাবান মানুষের সাথে'], ['c3-7', 'বাদী আর বিবাদীর সাথে']]],
  ],
};
const khqAt = (id = '') => KHQ.url + (id && '#' + id);
/* where the reader stopped in the book, and how much of it is read: the book's own page keeps these in the same browser (khq-at, khq-read) */
const khqWhere = () => {
  if (BUILD) return null;
  try {
    const at = JSON.parse(localStorage.getItem('khq-at')), R = JSON.parse(localStorage.getItem('khq-read')) || {};
    const v = Object.entries(R).filter(([k]) => /^c\d/.test(k)).map(([, x]) => +x || 0), done = v.length ? v.reduce((a, b) => a + b, 0) / khqParts : 0;
    return at && Number.isInteger(at.i) ? { i: at.i, done: Math.min(1, done) } : null;
  } catch { return null; }
};
const khqParts = KHQ.ch.reduce((n, c) => n + c[1].length, 0);
const khqCover = (c = '') => `<span class="sr-rc sr-kq ${c}"><img src="${KHQ.img}" alt="${attr(KHQ.n)}, বইয়ের প্রচ্ছদ" width="519" height="832" decoding="async"></span>`;
const khqCard = () => `<article class="sr-b2" data-sb="khq"><a class="sr-b2c" href="${khqAt()}" aria-label="${attr(KHQ.n)}">${khqCover()}</a><div><h3><a href="${khqAt()}">${KHQ.n}</a></h3><p class="sr-b2e">${T(KHQ.sub)} • ${KHQ.by}</p><p>${T(KHQ.d)}</p>
<p class="sr-b2f">${[`${bd(KHQ.ch.length)}টা অধ্যায়, ${bd(khqParts)}টা পরিচ্ছেদ`, '১১৩২টা টীকা, এক চাপে খোলে', 'ছাপা বইয়ের পৃষ্ঠা ধরে খোঁজা যায়'].map(x => `<span>${icon(I.tick)}${x}</span>`).join('')}</p>
${(w => (w ? `<p class="sr-of"><span class="bar"><i style="width:${Math.max(2, Math.round(w.done * 100))}%"></i></span><small>${bd(Math.round(w.done * 100))}% পড়া হয়েছে</small></p>` : ''))(khqWhere())}<div class="row"><a class="btn g" href="${(w => (w ? khqAt('b' + w.i) : khqAt('c1')))(khqWhere())}">${khqWhere() ? 'চালিয়ে যাই' : 'পড়া শুরু করি'}</a><a class="btn gl" href="${khqAt('about')}">${icon(I.list)}বইটি সম্পর্কে</a></div></div><ol class="sr-b2p">${[['স্ত্রীদের সাথে', 'দাম্পত্যের আদর্শ', 'c2-1'], ['প্রতিবেশী', 'প্রতিবেশীর হক', 'c2-7'], ['গরিবদের সাথে', 'দয়া আর সমতা', 'c3-3']].map(([t, s, r], i) => `<li><a href="${khqAt(r)}"><i>${bd(i + 1)}</i><span><b>${t}</b>${s}</span></a></li>`).join('')}</ol></article>`;

function munajjid() {
  show(`${band({
    k: 'sirah-munajjid', c: 'sr-bh', up: [['', 'শায়খ সালেহ আল-মুনাজ্জিদ সংগ্রহ']], t: 'শায়খ সালেহ আল-মুনাজ্জিদ সংগ্রহ',
    p: 'সৌদি আরবের আলেম শায়খ মুহাম্মদ সালেহ আল মুনাজ্জিদের বই, বাংলায়। নবীজি ﷺ মানুষের সাথে কেমন আচরণ করতেন, সেটা নিয়ে তাঁর বই খুলুকুন আজিম, দারুত তাযকিয়ার অনুবাদে, প্রকাশকের অনুমতি নিয়ে।',
    row: `<div class="row"><a class="btn g" href="${khqAt('c1')}">${KHQ.n}</a><a class="btn gl" href="${khqAt('about')}">বইটি সম্পর্কে</a></div>`,
    side: khqCover(),
  })}${places(null)}
${block(heading('তাঁর বই', 'বইটা নিজের পাতায় খোলে। একবার খুললে ইন্টারনেট ছাড়াও পড়া যায়।') + khqCard(), 'und')}
${block(heading(`${KHQ.n}: সূচিপত্র`, 'যেকোনো পরিচ্ছেদে চাপ দিলে বইটা সেখান থেকেই খুলবে।') + `<div class="sr-toc">${KHQ.ch.map(([t, ps], c) => `<section><h3><i>${bd(c + 1)}</i>${T(t)}</h3><ol>${ps.map(([id, s], i) => `<li><a href="${khqAt(id)}"><span>${s}</span><small>পরিচ্ছেদ ${bd(i + 1)}</small></a></li>`).join('')}</ol></section>`).join('')}</div>`, 'alt')}`);
  return meta('শায়খ সালেহ আল-মুনাজ্জিদ সংগ্রহ: খুলুকুন আজিম বাংলায়', 'শায়খ মুহাম্মদ সালেহ আল মুনাজ্জিদের বই খুলুকুন আজিম (কেমন ছিলেন নবীজি ﷺ), প্রথম খণ্ড, বাংলায় পুরো লেখা: পরিবার, প্রতিবেশী আর সমাজের নানা মানুষের সাথে নবীজির আচরণ।');
}
