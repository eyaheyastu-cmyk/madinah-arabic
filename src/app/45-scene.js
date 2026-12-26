/* ---------- the opening picture: the sky over Masjid an-Nabawi follows the clock ---------- */
const PH = [
  ['fajr', 'ভোর', 'Dawn'],
  ['day', 'দিন', 'Day'],
  ['maghrib', 'সন্ধ্যা', 'Sunset'],
  ['night', 'রাত', 'Night'],
];
const phase = () => {
  if (BUILD) return 1;
  const h = new Date().getHours();
  return h < 4 || h >= 19 ? 3 : h < 7 ? 0 : h < 16 ? 1 : 2;
};
const sky = () => {
  const G = 430;
  const arch = (x, y, w, h, f) =>
    `<path d="M${x} ${y}v${-h * 0.55}q0 ${-h * 0.3} ${w / 2} ${-h * 0.45}q${w / 2} ${h * 0.15} ${w / 2} ${h * 0.45}v${h * 0.55}z" fill="${f}"/>`;
  const min = (x, s, c, d) =>
    `<g transform="translate(${x} ${G}) scale(${s})"><path d="M-17 0V-150H17V0z" fill="${c}"/><path d="M4 0V-150H17V0z" fill="${d}"/><path d="M-25-150h50l-6-14h-38z" fill="${d}"/><path d="M-13-164h26v-92h-26z" fill="${c}"/><path d="M3-164h10v-92H3z" fill="${d}"/><path d="M-20-256h40l-5-12h-30z" fill="${d}"/><path d="M-9-268h18v-46H-9z" fill="${c}"/><path d="M2-268h7v-46H2z" fill="${d}"/><path d="M-12-314q0-20 12-34 12 14 12 34z" fill="#e9b24a"/><path d="M0-348v-14" stroke="#e9b24a" stroke-width="3"/><path d="M5-374a8 8 0 1 0 0 11 7 7 0 0 1 0-11z" fill="#e9b24a"/><g class="win"><path d="M-6-190v-22q6-9 12 0v22zM-6-228v-14q6-7 12 0v14zM-7-96v-28q7-10 14 0v28zM-4-284v-12q4-5 8 0v12z"/></g></g>`;
  const palm = (x, y, s) =>
    `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-4 0Q-1-50 3-88l7 1Q7-46 7 0z" fill="#6b4a2a"/><g fill="#1c7d50"><path d="M6-88Q-26-116-50-82-22-98 6-88z"/><path d="M6-88Q38-118 62-84 34-100 6-88z"/><path d="M6-88Q-14-134-42-124-10-120 6-88z"/><path d="M6-88Q22-136 52-126 20-120 6-88z"/></g><g fill="#125c3a"><path d="M6-88Q-20-86-30-50-14-78 6-88z"/><path d="M6-88Q32-86 42-50 26-78 6-88z"/></g></g>`;
  const umb = (x, y, s) =>
    `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-3 0V-104H3V0z" fill="#b99a63"/><path d="M-9 0h18v-7H-9z" fill="#d9c394"/><g class="uo"><path d="M-74-118Q-38-96 0-88 38-96 74-118 38-126 0-108-38-126-74-118z" fill="#fffaf0"/><path d="M0-108Q38-126 74-118 38-96 0-88z" fill="#e8d9b8"/><path d="M-74-118Q-38-96 0-88 38-96 74-118" fill="none" stroke="#c9a65c" stroke-width="2"/></g><g class="uc"><path d="M-9-62Q-12-100-3-128h6Q12-100 9-62 0-54-9-62z" fill="#fffaf0"/><path d="M0-58Q9-54 9-62 12-100 3-128H0z" fill="#e0cda2"/></g></g>`;
  const S = [
    [70, 50],
    [150, 120],
    [240, 40],
    [330, 96],
    [420, 34],
    [505, 110],
    [590, 60],
    [660, 24],
    [790, 58],
    [1010, 40],
    [1090, 110],
    [1165, 54],
    [200, 190],
    [380, 180],
    [985, 150],
  ];
  const H = `<svg class="sc" viewBox="0 0 1200 520" preserveAspectRatio="xMaxYMax slice" role="img" ${lab('মসজিদে নববী, মদিনা', 'The Prophet’s Mosque in Madinah')}><defs><linearGradient id="dm" x1="0" x2="1"><stop offset="0" stop-color="#35a873"/><stop offset=".55" stop-color="#1c8455"/><stop offset="1" stop-color="#0c5535"/></linearGradient><pattern id="pt" width="26" height="26" patternUnits="userSpaceOnUse"><path d="M13 3l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#d9be86"/></pattern><pattern id="fl" width="80" height="22" patternUnits="userSpaceOnUse"><path d="M40 1L79 11 40 21 1 11z" fill="none" stroke="#cdb684" stroke-width="1.500"/></pattern></defs>
<g class="stars" fill="#ffe9ad">${S.map((p, i) => `<path style="--i:${i}" d="M${p[0]} ${p[1] - 6}l1.700 4.300 4.300 1.700-4.300 1.700-1.700 4.300-1.700-4.300-4.300-1.700 4.300-1.700z"/>`).join('')}</g>
<g class="mn"><path transform="translate(536 -12) scale(.72)" d="M560 70a50 50 0 1 0 48 68 41 41 0 1 1-48-68z" fill="#ffe9ad"/></g><g class="sn"><circle cx="938" cy="82" r="50" fill="#fff" opacity=".18"/><circle cx="938" cy="82" r="31" fill="#ffd873"/></g>
<g class="cl" fill="#fff"><path transform="translate(120 74) scale(.8)" d="M930 62q6-22 30-20 12-22 36-15 22 5 22 22 20-3 24 13z"/><path transform="translate(-60 40) scale(.9)" d="M640 92q5-20 26-18 10-20 32-14 20 4 20 20 18-2 22 12z"/></g>
<path class="hill" d="M0 400q90-70 210-38t230-34 260 20 240-30 260 26v176H0z"/>
<g class="bld">${min(1128, 0.86, '#e6d6ae', '#c8b07c')}${min(560, 0.74, '#e6d6ae', '#c8b07c')}
<path d="M0 306h1200v124H0z" fill="#f4e6c6"/><path d="M0 306h1200v11H0z" fill="#d9bf87"/><path d="M0 318h1200v22H0z" fill="url(#pt)"/>${Array.from({ length: 30 }, (_, i) => `<path d="M${30 + i * 40} 306v-11h8v-8h12v8h8v11z" fill="#f4e6c6"/>`).join('')}
${Array.from({ length: 23 }, (_, i) => (i == 13 || i == 19 ? '' : arch(14 + i * 52, G, 38, 76, '#c39d62') + `<g class="win">${arch(19 + i * 52, G, 28, 66, '')}</g>`)).join('')}
<path d="M770 296h150v-48H770z" fill="#f4e6c6"/><path d="M862 296h58v-48h-58z" fill="#dcc592"/><g class="win">${[784, 810, 836, 862, 888].map(x => arch(x, 290, 14, 32, '')).join('')}</g><path d="M760 250h170v-10H760z" fill="#d9bf87"/>
<path d="M768 241C746 162 790 118 845 96c55 22 99 66 77 145z" fill="url(#dm)"/><path d="M845 96q-40 54-30 145M845 96q40 54 30 145M845 96q-80 60-60 145M845 96q80 60 60 145" fill="none" stroke="#0d4e32" stroke-width="1.700" opacity=".5"/><path d="M797 156q-17 27-14 62" fill="none" stroke="#a5ecc8" stroke-width="7" stroke-linecap="round" opacity=".5"/>
<path d="M845 98v-38" stroke="#e9b24a" stroke-width="4"/><circle cx="845" cy="86" r="6" fill="#e9b24a"/><circle cx="845" cy="73" r="4" fill="#e9b24a"/><path d="M852 40a13 13 0 1 0 0 18 11 11 0 0 1 0-18z" fill="#e9b24a"/>
<path d="M980 306c-6-34 12-50 34-60 22 10 40 26 34 60z" fill="#dfe6ea"/><path d="M1014 246c22 10 40 26 34 60h-20c8-28 2-46-14-60z" fill="#b9c4cb"/><path d="M1014 247v-16" stroke="#e9b24a" stroke-width="3"/>
${min(690, 1.02, '#fbf0d4', '#dcc592')}${min(1010, 0.98, '#fbf0d4', '#dcc592')}</g>
<g class="gr"><path d="M0 430h1200v90H0z" fill="#ecdcb6"/><path d="M0 430h1200v90H0z" fill="url(#fl)"/><path d="M0 430h1200v6H0z" fill="#c9ad74"/>${umb(600, 470, 0.8)}${umb(745, 470, 0.8)}${umb(890, 470, 0.8)}${umb(1035, 470, 0.8)}${umb(1180, 470, 0.8)}${umb(672, 500, 1)}${umb(850, 500, 1)}${umb(1028, 500, 1)}${palm(520, 474, 0.95)}${palm(1150, 512, 1.25)}</g></svg>`,
    m = H.match(/<g class="bld">[\s\S]*?(?=\n<g class="gr">)/)[0];
  /* every colour of the buildings is a variable with the name of its daytime colour; 40-home.css has the other hours */
  return H.replace(m, () => m + m.replace('"bld"', '"nw"')).replace(/"(#[0-9a-f]{6})"/g, (_, c) => `"var(--${c.slice(1)},${c})"`);
};
