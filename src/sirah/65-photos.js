/* ---------- the photos: all from Wikimedia Commons, each with its author, licence and source ---------- */
const GROUPS = ['', 'মক্কা', 'মদিনা', 'অন্য জায়গা', 'পাণ্ডুলিপি ও জিনিস'];
const commons = f => 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(f.replace(/ /g, '_'));
/* the name of a licence, with a link to its words: "CC BY-SA 3.0", "CC0". A photo in the public domain has none */
const licence = l => {
  const [, by, no, of] = l.match(/^CC (BY(?:-SA)?) ([\d.]+) ?(\w*)$/) || [], u = by ? `licenses/${by.toLowerCase()}/${no}/${of && of + '/'}` : l == 'CC0' ? 'publicdomain/zero/1.0/' : '';
  return u ? `<a href="https://creativecommons.org/${u}" target="_blank" rel="license noopener">${esc(l)}</a>` : esc(l);
};
const tile = i => { const p = S.photo[i]; return `<button data-srphoto="${i}"${written(i) ? ' class="sr-ms"' : ''} style="--r:${(p[9] / p[10]).toFixed(3)}">${shot(i)}<span>${T(p[0])}</span></button>`; };
let row = [];                                                                      // the photos the viewer turns through
function openPhoto(i, all) {
  if (all) row = all;
  const p = S.photo[i], d = $('#sheet'), k = row.indexOf(i), a = row[k - 1], b = row[k + 1], ids = list(p[4]);
  const turn = (x, t, ic) => `<button class="btn" ${x == null ? 'disabled' : `data-srphoto="${x}"`} aria-label="${t}">${icon(ic)}</button>`;
  d.innerHTML = `<div class="dl sr-pv"><div class="sh"><h2>${T(p[0])}</h2>${closeBtn()}</div><div class="sr-pi">${shot(i, { wide: true, now: true })}</div><div class="sr-px"><p>${T(p[8])}</p>
<p class="sr-pw">${[p[1], p[2] && bd(p[2]) + ' সালের ছবি'].filter(Boolean).map(T).join(', ')}</p>
${ids.filter(x => U[x]).map(x => linkRow(x)).join('')}
<p class="src">ছবি: ${esc(p[5])}, লাইসেন্স: ${licence(p[6])}, <a href="${commons(p[7])}" target="_blank" rel="noopener">Wikimedia Commons</a>। ছোট করে নেওয়া।</p></div>
<div class="foot2">${turn(a, 'আগের ছবি', I.left)}<span>${bd(k + 1)} / ${bd(row.length)}</span>${turn(b, 'পরের ছবি', I.right)}</div></div>`;
  openSheet(bare(p[0]));
  if (b != null) new Image().src = src(b, !narrow.matches);                        // the next one is ready when it is asked for
}
function photos(s = '') {
  const [g, n] = /^g\d$/.test(s) ? [+s[1], null] : [0, S.photo[s] ? +s : null], all = S.photo.map((_, i) => i);
  const draw = g => all.filter(i => !g || S.photo[i][3] == g).map(tile).join('');
  show(`${band({ up: [['', 'ছবি']], t: 'আসল জায়গা, আসল ছবি', p: `${bd(all.length)}টা ছবি। যেকোনোটায় চাপ দিলে বড় হবে, আর কোন ঘটনার সাথে জড়িত তা জানা যাবে।` })}${places('photos')}
${block(`<div class="chips sr-kd" id="srg">${GROUPS.map((t, i) => `<button data-v="${i}" aria-pressed="${i == g}">${t || 'সব'} <small>${bd(i ? all.filter(k => S.photo[k][3] == i).length : all.length)}</small></button>`).join('')}</div><div class="sr-ga" id="srga">${draw(g)}</div><p class="src">সব ছবি Wikimedia Commons থেকে, লাইসেন্স মেনে, ছোট করে নেওয়া। কে তুলেছেন, তা প্রতিটা ছবির সাথে লেখা আছে। মানুষের কোনো ছবি আঁকা হয়নি।</p>`)}`);
  $('#srg').onclick = e => {
    const b = e.target.closest('[data-v]');
    if (!b) return;
    $$('#srg button').forEach(x => x.setAttribute('aria-pressed', x == b));
    $('#srga').innerHTML = draw(+b.dataset.v);
    at('sirah/photos' + (+b.dataset.v ? '.g' + b.dataset.v : ''));
  };
  if (n != null && !BUILD) setTimeout(() => $('#srga') && openPhoto(n, all));
  return meta('সীরাতের ছবি: মক্কা, মদিনা, বদর, উহুদ', `সীরাতের আসল জায়গা আর পুরোনো পাণ্ডুলিপির ${bd(all.length)}টা ছবি, কোন ঘটনার সাথে জড়িত তা-সহ।`);
}
