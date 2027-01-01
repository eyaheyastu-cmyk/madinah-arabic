/* ---------- the collection of Dr. Tareq Al-Suwaidan: his lectures on the Islamic civilization of tomorrow, told in Bangla with the
   editor's studies (a page of its own, with its fonts inside: static/books/), and his book Islam Simplified (see 36-two.js) ---------- */
const CIV = {
  n: 'আগামী দিনের ইসলামী সভ্যতা', by: 'ড. তারেক আল-সুওয়াইদান', url: (SITE ? ROOT : CFG.url || '') + 'books/islamic-civilization.html',
  d: 'মুসলিমরা আবার কীভাবে একটা সভ্যতা গড়ে তুলতে পারে, আর সেটা কি অতীতের মতোই হবে? বারোটা বক্তৃতার বাংলা বয়ান, প্রতিটা অংশের পাশে মূল ভিডিওর সময়।',
  ch: ['পুনর্জাগরণের স্বপ্ন', 'মূলনীতি ও চিন্তার ভিত্তি', 'বিশ্বজনীন এক সভ্যতা', 'চিন্তা, বিজ্ঞান ও শিক্ষার স্তম্ভ', 'বিশেষজ্ঞতা ও বিজ্ঞানে উৎকর্ষ', 'পরিবার, ন্যায় ও সামাজিক বন্ধন',
    'বৈচিত্র্য, সংস্কৃতি ও মানুষের মর্যাদা', 'অর্থনীতির ভিত ও ওয়াক্\u200cফ', 'বাজার, জীবিকা ও উন্নয়ন', 'শাসন, ন্যায়বিচার ও নেতৃত্ব', 'শাসনকৌশল ও জবাবদিহি', 'শক্তি ও জিহাদ'],
  study: [['freedom', 'স্বাধীনতার প্রশ্নে ফিরে দেখা'], ['change', 'পতনের একাধিক ইতিহাস'], ['ideas', 'দুই চিন্তাবিদ, একটি পাঠাগার'], ['today', 'তিনটি সমকালীন সিদ্ধান্ত'], ['plan', 'পরিকল্পনা ও ফল যাচাই']],
};
const civAt = (id = '') => CIV.url + (id && '#' + id);
const civCover = (c = 'big') => `<span class="sr-bk ${c}" data-sb="civ" aria-hidden="true">${rosette(12)}<b>${CIV.n}</b><small>${CIV.by}</small></span>`;
const civCard = () => `<article class="sr-b2" data-sb="civ"><a class="sr-b2c" href="${civAt()}" aria-label="${attr(CIV.n)}">${civCover()}</a><div><h3><a href="${civAt()}">${CIV.n}</a></h3><p class="sr-b2e">${CIV.by} এর বক্তৃতা, বাংলা বয়ান আর গবেষণাপাঠ</p><p>${T(CIV.d)}</p>
<p class="sr-b2f">${[`${bd(CIV.ch.length)}টা বক্তৃতা, অধ্যায় ধরে`, `${bd(CIV.study.length)}টা গবেষণাপ্রবন্ধ আর ৪০টা সূত্র`, 'একবার খুললে ইন্টারনেট ছাড়াও পড়া যায়'].map(x => `<span>${icon(I.tick)}${x}</span>`).join('')}</p>
<div class="row"><a class="btn g" href="${civAt('ch1')}">পড়া শুরু করি</a><a class="btn gl" href="${civAt('freedom')}">${icon(I.list)}গবেষণাপাঠ</a></div></div><ol class="sr-b2p">${[['স্বপ্ন', CIV.ch[0], 'ch1'], ['ইতিহাস', CIV.study[1][1], 'change'], ['পরিকল্পনা', CIV.study[4][1], 'plan']].map(([t, s, r], i) => `<li><a href="${civAt(r)}"><i>${bd(i + 1)}</i><span><b>${t}</b>${s}</span></a></li>`).join('')}</ol></article>`;
/* the whole collection, as the first page and this page show it */
const collection = () => civCard() + TWO.map(twoCard).join('');

function tareq() {
  const simple = BOOKS.simple;
  show(`${band({
    k: 'sirah-tareq', c: 'sr-bh', up: [['', 'ড. তারেক আল-সুওয়াইদান সংগ্রহ']], t: 'ড. তারেক আল-সুওয়াইদান সংগ্রহ',
    p: 'কুয়েতের লেখক ও বক্তা ড. তারেক আল-সুওয়াইদানের বক্তৃতা আর বই, সহজ বাংলায়, এক জায়গায়। ইসলামী সভ্যতার ইতিহাস আর নেতৃত্ব নিয়ে তাঁর কথা আরব দুনিয়ায় বহু মানুষ শোনেন।',
    row: `<div class="row"><a class="btn g" href="${civAt('ch1')}">${CIV.n}</a>${simple ? `<a class="btn gl" href="${to('sirah/simple')}">${simple.n}</a>` : ''}</div>`,
    side: civCover(),
  })}${places(null)}
${block(heading(simple ? 'দুটো কাজ, একই লক্ষ্য' : 'তাঁর বক্তৃতা', simple ? 'একটায় আগামী দিনের সভ্যতার ছবি, অন্যটায় ইসলামের মূল লক্ষ্য। যেকোনোটা দিয়ে শুরু করা যায়।' : '') + collection(), 'und')}
${block(heading(`${CIV.n}: সূচিপত্র`, 'যেকোনো অধ্যায়ে চাপ দিলে বইটা সেখান থেকেই খুলবে।') + `<div class="sr-toc"><section><h3>মূল বক্তৃতা</h3><ol>${CIV.ch.map((t, i) => `<li><a href="${civAt('ch' + (i + 1))}"><span>${t}</span><small>অধ্যায় ${bd(i + 1)}</small></a></li>`).join('')}</ol></section>
<section><h3>সম্পাদকের গবেষণাপাঠ</h3><ol>${CIV.study.map(([id, t], i) => `<li><a href="${civAt(id)}"><span>${t}</span><small>প্রবন্ধ ${bd(i + 1)}</small></a></li>`).join('')}<li><a href="${civAt('sources')}"><span>তথ্য যাচাই ও গ্রন্থপঞ্জি</span><small>৪০টা সূত্র</small></a></li></ol></section></div>`, 'alt')}`);
  return meta('ড. তারেক আল-সুওয়াইদান সংগ্রহ: বক্তৃতা আর বই বাংলায়', 'ড. তারেক আল-সুওয়াইদানের বারোটা বক্তৃতা “আগামী দিনের ইসলামী সভ্যতা” সহজ বাংলায়, গবেষণাপাঠসহ, আর তাঁর বই “সহজ ইসলাম” বাংলা ও ইংরেজিতে পাশাপাশি।');
}
