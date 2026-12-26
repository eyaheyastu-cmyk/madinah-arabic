/* ---------- recitation, streamed verse by verse from everyayah.com ---------- */
const QARI = [
  ['Alafasy_64kbps', 'মিশারী রাশিদ আলাফাসী', 'Mishary Rashid Alafasy'],
  ['Husary_64kbps', 'মাহমুদ খলিল আল-হুসারি', 'Mahmoud Khalil Al-Husary'],
  ['Husary_Muallim_128kbps', 'আল-হুসারি, ধীরে, শেখার জন্য', 'Al-Husary, slow, for learners'],
  ['Abdul_Basit_Murattal_64kbps', 'আবদুল বাসিত আবদুস সামাদ', 'Abdul Basit Abdus Samad'],
  ['Minshawy_Murattal_128kbps', 'মুহাম্মদ সিদ্দিক আল-মিনশাবি', 'Muhammad Siddiq Al-Minshawi'],
  ['Abdurrahmaan_As-Sudais_64kbps', 'আবদুর রহমান আস-সুদাইস', 'Abdur-Rahman As-Sudais'],
  ['Saood_ash-Shuraym_64kbps', 'সৌদ আশ-শুরাইম', 'Saud Ash-Shuraim'],
  ['Ghamadi_40kbps', 'সাদ আল-গামিদি', 'Saad Al-Ghamdi'],
  ['Hudhaify_64kbps', 'আলী আল-হুযাইফি', 'Ali Al-Hudhaify'],
];
const canFrame = () => !BUILD && !HOSTED && window.top === self;
const qari = () => QARI.find(q => q[0] == store.get('qari')) || QARI[0];
const pad = n => String(n).padStart(3, 0);
const RE = { k: '', on: false, flow: false, rep: store.get('rep', 0), el: null };

function recite(k, flow) {
  if (!canFrame()) {
    openVerse(k).then(() => toast('এই পাতায় তিলাওয়াত বাজে না। নিচের quran.com লিংকে শুনুন।', 'Recitation cannot play on this page. Use the quran.com link below.'));
    return;
  }
  if (!navigator.onLine) return toast('তিলাওয়াত শুনতে ইন্টারনেট লাগে।', 'Recitation needs the internet.');
  if (window.speechSynthesis) speechSynthesis.cancel();
  if (!RE.el) {
    const el = (RE.el = new Audio());
    el.onended = () => {
      if (RE.rep) { el.currentTime = 0; el.play(); }
      else if (RE.flow) rstep(1);
      else rstop();
    };
    el.onerror = () => {
      if (!RE.k) return;
      rstop();
      toast('তিলাওয়াত আসেনি। অন্য ক্বারী বেছে নিন, বা একটু পরে চেষ্টা করুন।', 'The recitation did not load. Choose another reciter, or try again later.');
    };
    el.onplay = el.onpause = () => { RE.on = !el.paused; rbar(); };
    if (navigator.mediaSession) {
      const on = (a, f) => { try { navigator.mediaSession.setActionHandler(a, f); } catch {} };
      on('previoustrack', () => rstep(-1));
      on('nexttrack', () => rstep(1));
    }
  }
  RE.k = k;
  RE.flow = !!flow;
  const [s, a] = k.split(':').map(Number);
  RE.el.src = `https://everyayah.com/data/${qari()[0]}/${pad(s)}${pad(a)}.mp3`;
  RE.el.play().catch(() => {});
  if (navigator.mediaSession && window.MediaMetadata)
    navigator.mediaSession.metadata = new MediaMetadata({ title: plain(...surahName(s)) + ' ' + plain(bd(k), k), artist: plain(qari()[1], qari()[2]) });
  rbar();
  if (RE.flow) window.readTo?.(k);
}
function rstep(d) {
  const [s, a] = RE.k.split(':').map(Number);
  if (a + d < 1 || a + d > QN[s - 1][2]) return rstop();
  recite(s + ':' + (a + d), true);
}
function rstop() {
  RE.k = '';
  RE.on = false;
  if (RE.el) { RE.el.pause(); RE.el.removeAttribute('src'); }
  rbar();
}
const rtoggle = () => (RE.el.paused ? RE.el.play() : RE.el.pause());
function rbar() {
  const b = $('#rb');
  b.hidden = !RE.k;
  document.body.classList.toggle('playing', !!RE.k);
  if (RE.k)
    b.innerHTML = `<button class="ico g" data-r="t" ${RE.on ? lab('থামান', 'Pause') : lab('চালান', 'Play')}>${icon(RE.on ? I.pause : I.play)}</button><span><b>${verseName(RE.k)}</b><small>${solo(qari()[1], qari()[2])}</small></span><button class="ico" data-r="p" ${lab('আগের আয়াত', 'Previous verse')}>${icon(I.left)}</button><button class="ico" data-r="n" ${lab('পরের আয়াত', 'Next verse')}>${icon(I.right)}</button><button class="ico" data-r="r" aria-pressed="${!!RE.rep}" ${lab('একই আয়াত বারবার', 'Repeat this verse')}>${icon(I.again)}</button><button class="ico" data-r="x" ${lab('বন্ধ করুন', 'Close')}>${icon(I.x)}</button>`;
  for (const x of $$('[data-rec]')) {
    const on = x.dataset.rec == RE.k && RE.on;
    if (x.classList.contains('on') == on) continue;
    x.classList.toggle('on', on);
    const v = $('svg', x);
    if (v) v.innerHTML = on ? I.pause : I.play;
  }
  for (const x of $$('.rv')) x.classList.toggle('now1', x.dataset.k == RE.k);
}
