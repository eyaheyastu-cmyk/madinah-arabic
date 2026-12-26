/* ---------- short messages, the device's Arabic voice, celebration ---------- */
let toastT;
function toast(b, e) {
  const t = $('#toast');
  ($('dialog[open]') || document.body).append(t);
  t.innerHTML = solo(b, e);
  t.hidden = false;
  clearTimeout(toastT);
  toastT = setTimeout(() => (t.hidden = true), 4500);
}

let voices = [];
if (window.speechSynthesis) {
  const read = () => { voices = speechSynthesis.getVoices(); };
  read();
  speechSynthesis.onvoiceschanged = read;
}
const canHear = () => !!window.speechSynthesis && (!voices.length || voices.some(v => /^ar/i.test(v.lang)));
function speak(t, end) {
  if (!window.speechSynthesis) {
    toast('এই ব্রাউজারে শোনার সুবিধা নেই। Chrome এ খুলে দেখুন।', 'This browser cannot speak. Try Chrome.');
    return false;
  }
  const v = voices.find(v => /^ar/i.test(v.lang));
  if (voices.length && !v) {
    toast('আপনার ডিভাইসে আরবি voice নেই। ফোনের Text-to-speech সেটিং থেকে Arabic নামিয়ে নিন।', 'No Arabic voice on this device. Add Arabic in your Text-to-speech settings.');
    return false;
  }
  const u = new SpeechSynthesisUtterance(clean(t).replace(/[←/]/g, '،').replace(/هٰ/g, 'هَا').replace(/ذٰ/g, 'ذَا').replace(/ـ/g, ''));
  u.lang = 'ar-SA';
  if (v) u.voice = v;
  u.rate = rate;
  if (end) u.onend = end;
  speechSynthesis.cancel();
  speechSynthesis.speak(u);
  return true;
}

/* one answer more today */
function bump() {
  const t = today();
  act[t] = (act[t] || 0) + 1;
  store.set('act', act);
  if (act[t] == goal) {
    toast('আজকের লক্ষ্য পূরণ!', 'Today’s goal reached!');
    party();
  }
  freshWeek();
}
function party() {
  if (calm.matches || document.hidden) return;
  const d = document.createElement('div');
  d.className = 'party';
  d.setAttribute('aria-hidden', 'true');
  const r = n => Math.random() * n;
  d.innerHTML = Array.from({ length: 36 }, (_, i) =>
    `<i style="--x:${(r(2) - 1).toFixed(2)};--y:${r(1).toFixed(2)};--r:${r(720) | 0}deg;--c:var(--c${(i % 8) + 1}k);--d:${r(0.25).toFixed(2)}s"></i>`).join('');
  document.body.append(d);
  setTimeout(() => d.remove(), 2200);
}

async function copyText(t, b, e) {
  try { await navigator.clipboard.writeText(t); } catch {
    const x = document.createElement('textarea');
    x.value = t;
    ($('dialog[open]') || document.body).append(x);
    x.select();
    document.execCommand('copy');
    x.remove();
  }
  toast(b, e);
}
/* share the page, or copy its link where the browser has no share sheet */
async function share(title, url) {
  if (navigator.share) {
    try { await navigator.share({ title, url }); } catch {}
    return;
  }
  copyText(url, 'লিংক কপি হয়েছে।', 'Link copied.');
}
const shareBtn = (r = cur, c = 'btn') => (SITE && !HASH || BUILD ? `<button class="${c}" data-share="${r}">${icon(I.share)}${solo('শেয়ার', 'Share')}</button>` : '');
const printBtn = (c = 'btn') => (HOSTED ? '' : `<button class="${c}" data-print>${icon(I.print)}${solo('প্রিন্ট', 'Print')}</button>`);
