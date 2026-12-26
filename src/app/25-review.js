/* ---------- words to review: a word comes back after 1, 3, 7, 16, then 35 days ---------- */
const GAP = [0, 1, 3, 7, 16, 35];
const ALL = [], BYA = {};
L.forEach((l, i) => l.v.forEach(v => {
  v.li = i;
  if (!BYA[v.a]) { BYA[v.a] = v; ALL.push(v); }
}));
function grade(a, ok) {
  if (!BYA[a]) return;
  const n = ok ? Math.min(5, (box[a] || [0])[0] + 1) : 0;
  box[a] = [n, today() + GAP[n]];
  store.set('box', box);
  hit();
  bump();
}
const due = () => ALL.filter(v => box[v.a] && box[v.a][1] <= today());
const learned = () => ALL.filter(v => box[v.a] && box[v.a][0] >= 1).length;
const setTop = (a, v) => {
  topk = v ? [...new Set([...topk, a])] : topk.filter(x => x != a);
  store.set('top', topk);
};
/* the next lesson: from the place the reader (or the level test) reached, then anything left behind */
const nextL = () => {
  const from = parseInt(store.get('pos', '')) || 1, left = L.map((_, i) => i + 1).filter(n => !done.includes(n));
  return left.find(n => n >= from) || left[0] || L.length;
};
