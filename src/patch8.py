import re
s=open('b7_app.js').read()
def r(a,b,n=1):
    global s
    c=s.count(a); assert c>=1 and (n==0 or c==n),(c,a[:90]); s=s.replace(a,b)
# icons
r("const I={","const I={down1:'<path d=\"M6 9l6 6 6-6\"/>',full:'<path d=\"M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5\"/>',sun:'<circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600L7 7M17 17l1.400 1.400M18.400 5.600L17 7M7 17l-1.400 1.400\"/>',chart:'<path d=\"M4 20h16M7 16v-4M12 16V6M17 16v-7\"/>',down:'<path d=\"M12 4v11M7 11l5 5 5-5M5 20h14\"/>',up:'<path d=\"M12 16V5M7 9l5-5 5 5M5 20h14\"/>',mask:'<path d=\"M8 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 20c0-4 2.500-6 6-6s6 2 6 6M16 5h5M16 9h5M18 13h3\"/>',")
r("""const pic=(n,c='')=>`<span class="pic ${c}"><img src="${IMG[n]}" alt=""></span>`;""","""const pic=(n,c='')=>{const a=(n||'').split('+').filter(Boolean);return a.length?`<span class="pic n${a.length} ${c}" aria-hidden="true">${a.map(x=>`<img src="${IMG[x]}" alt="">`).join('')}</span>`:''};const BKS=[1,2,3,4,5,6,7,8];""")
r("store.set('box',box);hit()}","store.set('box',box);hit();bump()}")
# flash
r("""<span class="mn">${st(v.b,v.e)}</span>${plural(v)}`:""","""<span class="mn">${st(v.b,v.e)}</span>${plural(v)}${v.q?`<span class="ar mid2" lang="ar" dir="rtl">${v.q.w.map((w,j)=>v.q.h.includes(j)?`<b>${w}</b>`:w).join(' ')}</span><span class="cap">${solo(v.q.b,v.q.e)}</span>`:''}`:""")
r("const ok=b.dataset.g=='1';grade(v.a,ok);","const ok=b.dataset.g=='1';if(v.top){setTop(v.a,ok);hit();bump()}else grade(v.a,ok);")
r("if(i>=vs.length){host.innerHTML=`<div class=\"fin\">","if(i>=vs.length){if(vs.length&&good/vs.length>=.7)party();host.innerHTML=`<div class=\"fin\">")
# quiz
r("else miss.push(q);if(q.w)grade(q.w,ok);","else miss.push(q);if(q.w)grade(q.w,ok);else bump();if(q.top&&ok)setTop(q.top,true);")
r("if(i>=qs.length){const p=score/qs.length;","if(i>=qs.length){const p=score/qs.length;if(p>=.7)party();")
r("const qa=$('#qa',host);","const qa=$('#qa',host);if(q.say)setTimeout(()=>host.isConnected&&speak(q.say),250);")
# home
i=s.index("const scene=()=>");j=s.index("const nextL=()");s=s[:i]+s[j:]
i=s.index("function home(){");j=s.index("const scard=(s,k)");s=s[:i]+open('new.js').read()+'\n'+open('v9.js').read()+'\n'+s[j:]
r("ধাপ","ধাপ",0) if "ধাপ" in s else 0
r("'Extra practice: places, tools, duals, sentence structure']]","'Extra practice: places, tools, duals, sentence structure'],['যদি, যখন, যেন, আর ক্রিয়ার পরিবার: শেষ ধাপ','If, when, let him, and verb families: the final step']]")
# quran page
r("const QT=","const SO=SU.map((_,i)=>i).sort((a,b)=>SU[a].s-SU[b].s),QT=")
r("${SU.map(scard).join('')}","${SO.map(k=>scard(SU[k],k)).join('')}")
r("'কুরআনের ১২টা দোয়া, কখন পড়বেন সহ।','Twelve prayers from the Qur’an, and when to use them.'","'কুরআনের '+bd(DU.length)+'টা দোয়া, কখন পড়বেন সহ।',DU.length+' prayers from the Qur’an, and when to use them.'")
r("...l.v.filter(v=>v.y).map(v=>({q:v.y,i,v}))]);","...l.v.filter(v=>v.y).map(v=>({q:v.y,i,v}))]).concat(TP.flatMap((o,j)=>[o.y,...o.x].map((q,z)=>({q,o:j,v:z}))));")
r("'লেসনের সব '+bd(A.length)+' টা উদাহরণ এক জায়গায়।","'লেসন আর ১২৫ শব্দের সব '+bd(A.length)+'টা উদাহরণ এক জায়গায়।");r("`All ${A.length} lesson examples in one place.","`All ${A.length} examples from the lessons and the 125 words in one place.")
r("({q,i,v})=>ayah(q,v?'mini':'',`<a class=\"wt\" href=\"#${i+1}/q\">${lname(L[i])}</a>`)","({q,i,v,o})=>ayah(q,v?'mini':'',o!=null?`<button class=\"wt\" data-open=\"${o}\">${ar(TP[o].a)}${inl(TP[o].b,TP[o].e)}</button>`:`<a class=\"wt\" href=\"#${i+1}/q\">${lname(L[i])}</a>`)")
r("${k?`<a class=\"btn\" href=\"#quran/${k-1}\">${icon(I.left)}${inl(SU[k-1].b,SU[k-1].e)}</a>`:'<span></span>'}${k<SU.length-1?`<a class=\"btn\" href=\"#quran/${k+1}\">${inl(SU[k+1].b,SU[k+1].e)}${icon(I.right)}</a>`:''}","${(z=>(z>0?`<a class=\"btn\" href=\"#quran/${SO[z-1]}\">${icon(I.left)}${inl(SU[SO[z-1]].b,SU[SO[z-1]].e)}</a>`:'<span></span>')+(z<SO.length-1?`<a class=\"btn\" href=\"#quran/${SO[z+1]}\">${inl(SU[SO[z+1]].b,SU[SO[z+1]].e)}${icon(I.right)}</a>`:''))(SO.indexOf(k))}")
r("${icon(I.play)}${solo('তিলাওয়াত','Recitation')}</a></div>","${icon(I.play)}${solo('তিলাওয়াত','Recitation')}</a>${tlink(q.r)}</div>")
r('<div class="m rich">${two(y.b,y.e)}</div></article>`).join','<div class="m rich">${two(y.b,y.e)}</div><div class="vt">${tlink((s.k?2:s.s)+":"+y.n)}</div></article>`).join')
r('<div id="qh"></div>','<a class="tfl" href="#tafheem">${icon(I.book)}<span><b>${inl("তাফহীমুল কুরআন","Tafheemul Quran")}</b>${solo("যেকোনো আয়াতের বাংলা অর্থ ও তাফসীর","Bangla meaning and commentary of any verse")}</span>${icon(I.right)}</a><div id="qh"></div>')
# lessons
r("[1,2,3,4,5,6,7].map(x=>`<button data-go=","BKS.map(x=>`<button data-go=")
r("""<section class="sec" data-bk="${b}"><div class="wrap"><div class="sh"><h1>${st('লেসন','Lessons')}</h1>""","""<section class="sec" data-bk="${b}"><div class="wrap"><div class="bhead">${rosette(b+4)}<div><h1>${st('বই '+bd(b),'Book '+b)}</h1><p>${st(...BK[b])}</p><a href="#tables">${inl('দরকারি ছক','Handy tables')}</a></div></div><div class="sh"><h2>${st('লেসন','Lessons')}</h2>""")
r("""<div class="sh"><p>${st(...BK[b])}</p><a class="btn" href="#tables">${icon(I.grid)}${inl('দরকারি ছক','Handy tables')}</a></div>""","")
r("(x,'Book '+x)}</button>`).join('')}</div></div>","(x,'Book '+x)}</button>`).join('')}</div></div>",0) if 0 else 0
r("solo('বই '+bd(x),'Book '+x)}</button>`","N(x)}</button>`");r("aria-pressed=\"${x==b}\">${N(x)}","aria-pressed=\"${x==b}\" aria-label=\"${plain('বই '+bd(x),'Book '+x)}\">${N(x)}")
r("B7=[6,6,7,7,8,9,9,10,11,11],","B7=[6,6,7,7,8,9,9,10,11,11],B8=[12,12,13,13,14,15,15,16,17],")
r("l.bk==7?[3,B7[l.no-1]]:","l.bk==7?[3,B7[l.no-1]]:l.bk==8?(l.no<10?[3,B8[l.no-1]]:0):")
r("l.bk==3&&l.no<12?[7,B7.indexOf(l.no)+1]:","l.bk==3&&l.no<12?[7,B7.indexOf(l.no)+1]:l.bk==3?[8,B8.indexOf(l.no)+1]:")
r("pic(l.im,l.im=='fingers'?'tall':'')","pic(l.im)")
r('`<img class="scn" src="${IMG[l.sc]}" alt="">`','`<div class="scn">${l.sc.split("+").map(x=>`<img src="${IMG[x]}" alt="">`).join("")}</div>`')
r("""$('#pa').onclick=()=>{let k=0;""","""$('#rp').onclick=()=>{const o=c.classList.toggle('role');$$('.open',c).forEach(x=>x.classList.remove('open'));$('#rp').setAttribute('aria-pressed',o);if(o)toast('ডান পাশের কথাগুলো আপনি আরবিতে বলুন, তারপর চাপ দিয়ে মিলিয়ে নিন।','Say the lines on the right in Arabic, then tap to check.')};
  $('#pa').onclick=()=>{let k=0;""")
r("""<button class="btn" id="hm" aria-pressed="false">""","""<button class="btn" id="rp" aria-pressed="false">${icon(I.mask)}${inl('আমি বলব','My turn')}</button><button class="btn" id="hm" aria-pressed="false">""")
r("if(s=='r')h.innerHTML=l.r.map(rule).join('');","if(s=='r'){h.innerHTML=l.r.map(rule).join('');h.onclick=e=>{const b=e.target.closest('.cv');if(b){const a=b.closest('.rule'),o=a.classList.toggle('cover');b.setAttribute('aria-pressed',o);$$('td.on',a).forEach(x=>x.classList.remove('on'));$$('td:not(:first-child)',a).forEach(x=>o?(x.tabIndex=0,x.setAttribute('role','button')):(x.removeAttribute('tabindex'),x.removeAttribute('role')));return}const t=e.target.closest('.cover td:not(:first-child)');if(t)t.classList.add('on')};h.onkeydown=e=>{if(e.key=='Enter'||e.key==' '){const t=e.target.closest('.cover td');if(t){e.preventDefault();t.classList.add('on')}}}}")
r("""<h3>${st(r.b,r.e)}</h3>${ruleBody(r.x)}""","""<div class="rh"><h3>${st(r.b,r.e)}</h3>${r.x.some(x=>x.k=='B')?`<button class="btn cv" aria-pressed="false">${icon(I.eye)}${solo('ঢেকে যাচাই','Cover and test')}</button>`:''}</div>${ruleBody(r.x)}""")
r("+' টার মধ্যে '","+'টার মধ্যে '");r("+' টা জানেন'","+'টা জানেন'");r("+' টা। বাংলা","+'টা। বাংলা")
# review replaced
i=s.index("function review(){");j=s.index("const TB=");s=s[:i]+s[j:]
r("[7,10,3]];","[7,10,3],[8,1,1],[8,2,2],[8,3,2],[8,4,1],[8,5,1],[8,6,0],[8,7,0],[8,8,2],[8,9,0],[8,10,1],[8,11,0]];")
r("[0,1,2,3,4,5,6,7].map(x=>`<button data-b","[0,...BKS].map(x=>`<button data-b")
# nav
r("['review',I.again,'রিভিশন','Review'],['tables'","['top',I.star,'১২৫ শব্দ','125 words'],['review',I.pen,'প্র্যাকটিস','Practice'],['tafheem',I.moon,'তাফহীম','Tafheem'],['tables'")
r("filter(n=>n[0]!='tables')","slice(0,5)")
r("$('#lg').innerHTML=mode==","$('#mr1').innerHTML=ring(todayN()/goal,icon(I.chart));$('#lg').innerHTML=mode==")
r("review,tables,words:wordsPage,abc};","review,tables,words:wordsPage,abc,top:topPage,me,tafheem};")
r("if($('#sheet').open)$('#sheet').close();","if($('#sheet').open)$('#sheet').close();if($('#find').open)$('#find').close();window.topSync=null;")
r("sdone=[];store.set('sura',[]);","sdone=[];store.set('sura',[]);act={};store.set('act',{});topk=[];store.set('top',[]);best=0;store.set('best',0);")
r("const y=e.target.closest('[data-y]');","const tf=e.target.closest('[data-taf]');if(tf&&canFrame()&&navigator.onLine&&!e.ctrlKey&&!e.metaKey){e.preventDefault();tpeek(tf.dataset.taf);return}const o=e.target.closest('[data-open]');if(o){tsheet(+o.dataset.open);return}const y=e.target.closest('[data-y]');")
r("document.addEventListener('keydown',e=>{","$('#fb').onclick=finder;$('#find').addEventListener('click',e=>{if(e.target==$('#find')||e.target.closest('[data-x]'))$('#find').close()});\nconst foot=()=>{$('#ft').innerHTML=`<div class=\"wrap\"><div><b>${st('মদিনা আরবি','Madinah Arabic')}</b><p>${st('কুরআন বোঝার জন্য আরবি শেখার সঙ্গী।','A companion for learning Arabic to understand the Qur’an.')}</p></div><div><b>${st('উৎস','Sources')}</b><p>${st('লেসনের ক্রম: Madinah Arabic Reader, ড. ভি. আবদুর রহিম। ১২৫ শব্দের তালিকা আর সংখ্যা: “125 Words of the Qur’an”, ড. আব্দুল আজিজ আব্দুর রহীম, Understand Al-Qur’an Academy। এই পেজ তাঁদের সাথে যুক্ত নয়।','Lesson order: Madinah Arabic Reader by Dr. V. Abdur Rahim. The 125-word list and counts: “125 Words of the Qur’an” by Dr. Abdulazeez Abdulraheem, Understand Al-Qur’an Academy. This page is not affiliated with them.')}</p></div><div><b>${st('অনুবাদ ও ছবি','Translations and pictures')}</b><p>${st('পুরো আয়াতের অনুবাদ: মুহিউদ্দীন খান, Saheeh International। লেসনের ছোট অর্থগুলো শেখার সুবিধার জন্য, তাফসীর নয়। তাফহীম অংশ: amartafheem.com, সরাসরি সেখান থেকে। ছবি: Microsoft Fluent Emoji (MIT)।','Full-verse translations: Muhiuddin Khan, Saheeh International. Short lesson meanings are learning aids, not tafsir. Tafheem section: shown live from amartafheem.com. Pictures: Microsoft Fluent Emoji (MIT).')}</p></div></div>`};foot();\ndocument.addEventListener('keydown',e=>{if((e.key=='/'||(e.key=='k'&&(e.ctrlKey||e.metaKey)))&&!/INPUT/.test(e.target.tagName)&&!$('dialog[open]')){e.preventDefault();finder();return}if($('dialog[open]'))return;")

# ---- v9
r("const I={","const I={pause:'<path d=\"M8 5v14M16 5v14\"/>',cite:'<path d=\"M5 5h14v11h-7l-4 4v-4H5z\"/><path d=\"M9 9h6M9 12h4\"/>',copy:'<rect x=\"8\" y=\"8\" width=\"12\" height=\"12\" rx=\"2\"/><path d=\"M16 8V4H4v12h4\"/>',pic:'<rect x=\"3\" y=\"5\" width=\"18\" height=\"14\" rx=\"2\"/><circle cx=\"8.5\" cy=\"10\" r=\"1.6\"/><path d=\"M4 18l6-5 4 3 3-2 4 3\"/>',")
i=s.index("const ayah=(q,c='',top='')=>");j=s.index("const wtop=",i)
s=s[:i]+"""const AYQ=new Map;let ayn=0;const ayah=(q,c='',top='')=>{const k=rk(q.r),id=String(++ayn);AYQ.set(id,q);if(AYQ.size>900)AYQ.delete(AYQ.keys().next().value);return `<article class="ay ${c}" data-q="${id}">${top}${chead(q,k)}<div><span class="ar txt" lang="ar" dir="rtl">${q.w.map((w,i)=>q.h.includes(i)?`<b>${w}</b>`:w).join(' ')}<span class="med">${N(q.r.split(':')[1].split('-')[0])}</span></span><div class="m rich">${two(q.b,q.e)}</div></div>${q.n?`<div class="note rich">${two(q.n,q.ne)}</div>`:''}${acts(k)}</article>`};
"""+s[j:]
r("const QT=[" if "const QT=[" in s else "QT=[['','সূরা','Surahs'],","QT=[['','সূরা','Surahs'],['words','শব্দে শব্দে','Word by word'],")
r("['all','সব আয়াত','All verses']]","['all','উদাহরণ','Examples'],['saved','সেভ করা','Saved']]")
r("if(!t)h.innerHTML=","if(!t)slist(h);if(t=='saved')saved(h);if(t=='words')h.innerHTML=")
r('<div class="crumb"><a href="#quran">','<div class="crumb"><a href="#quran/words">',0)
r('<h2>${st(\'কুরআন শব্দে শব্দে\',\'The Qur’an, word by word\')}</h2><a class="btn" href="#quran">','<h2>${st(\'কুরআন শব্দে শব্দে\',\'The Qur’an, word by word\')}</h2><a class="btn" href="#quran/words">')
r('<div class="vt">${tlink((s.k?2:s.s)+":"+y.n)}</div>','${acts((s.k?2:s.s)+":"+y.n)}')
r("me,tafheem};","me,tafheem,read:reader};")
r("lesson(+h,s);shell(h);","lesson(+h,s);shell(h=='read'?'quran':h);")
r("window.topSync=null;","window.topSync=window.readTo=window.rscroll=null;if(RE.k&&!RE.flow)rstop();")
r("...ALL.map(v=>({g:4,","...QN.map((q,i)=>({g:3,h:'read/'+(i+1),a:q[3],b:'সূরা '+q[0],e:'Surah '+q[1],s:bd(q[2])+' আয়াত',z:q[2]+' verses'})),...ALL.map(v=>({g:4,")
r("(s.k?'':'Surah ')+s.e,s:bd(s.s),z:String(s.s)}","(s.k?'':'Surah ')+s.e,s:'শব্দে শব্দে',z:'word by word'}")
r("R=qs.length?SX.filter(x=>qs.every(w=>x.k.includes(w))):[];","R=qs.length?SX.filter(x=>qs.every(w=>x.k.includes(w))):[],tr0=tref(q.replace(/[০-৯]/g,d=>'০১২৩৪৫৬৭৮৯'.indexOf(d)));if(tr0)R.unshift({g:3,h:'read/'+tr0.join(':'),a:QN[tr0[0]-1][3],b:'সূরা '+QN[tr0[0]-1][0]+' '+bd(tr0.join(':')),e:'Surah '+QN[tr0[0]-1][1]+' '+tr0.join(':'),s:'আয়াত',z:'verse'});")
r("'Muhiuddin Khan, Saheeh International. Short" if 0 else "Full-verse translations: Muhiuddin Khan, Saheeh International.","Arabic text: Tanzil (tanzil.net). Full-verse translations: Muhiuddin Khan, Saheeh International. Recitation: Mishary Alafasy, streamed from everyayah.com.")
r("'পুরো আয়াতের অনুবাদ: মুহিউদ্দীন খান, Saheeh International।","'আরবি লেখা: Tanzil (tanzil.net)। পুরো আয়াতের অনুবাদ: মুহিউদ্দীন খান, Saheeh International। তিলাওয়াত: মিশারী আলাফাসী, everyayah.com থেকে সরাসরি।")
r("'তাফহীম অংশে সেভ হলো।'","'সেভ হলো।'");r("'Saved in the Tafheem section.'","'Saved.'")
r("let tt;function toast(b,e){const t=$('#toast');","let tt,TE;function toast(b,e){const t=TE??=$('#toast');($('dialog[open]')||document.body).append(t);")
r("<nav class=\"lk\">${[[","<nav class=\"lk\">${[['quran',I.moon,'পুরো কুরআন','The whole Qur’an','১১৪টা সূরা, অর্থ আর সূত্রসহ','All 114 surahs, with meanings and references'],[")
s=s.replace("ring(todayN()/goal,icon(I.chart))","ring(todayN()/goal,icon(I.chart),'sm')")
i=s.rindex('}')
s=s[:i]+"const ttl=()=>{const h=$('#main h1'),b=mode=='en'?'Madinah Arabic':'মদিনা আরবি',t=h&&(location.hash.slice(1)||'home')!='home'?(h.querySelector(mode=='en'?'.e':'.b')||h).textContent.trim():'';document.title=t&&t!=b?t+' | '+b:b};addEventListener('hashchange',()=>setTimeout(ttl,60));setTimeout(ttl,60);\n"+s[i:]
open('app.js','w').write(s)
h=open('shell.html').read() if not __import__('os').path.exists('b7_shell.html') else open('b7_shell.html').read()
open('b7_shell.html','w').write(h)
def q(a,b):
    global h; assert a in h,a; h=h.replace(a,b)
q('<title>মদিনা আরবি</title>','''<title>মদিনা আরবি</title>
<meta name="description" content="মদিনা আরবি বই ১ থেকে ৮ ধরে বাংলায় ও ইংরেজিতে আরবি শেখা, কুরআনের আয়াত আর ১২৫টা শব্দ সহ। Learn Arabic in Bangla and English with examples from the Qur’an.">
<meta property="og:title" content="মদিনা আরবি | Madinah Arabic"><meta property="og:description" content="আরবি শিখি, কুরআন বুঝি। Learn Arabic, understand the Qur’an."><meta property="og:type" content="website">
<meta name="theme-color" content="#0c5e43">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Crect width='40' height='40' rx='10' fill='%230c5e43'/%3E%3Cpath d='M8 32V25C8 16 14 12 20 9c6 3 12 7 12 16v7z' fill='%2362c999'/%3E%3Cpath d='M20 9V4' stroke='%23f2b33d' stroke-width='2.400' stroke-linecap='round'/%3E%3C/svg%3E">''')
q('fill="#123a8c"','fill="#0c5e43"');q('fill="#2a9a68"','fill="#62c999"');q('fill="#0f5c3b"','fill="#2f9d6c"');q('stroke="#f5b82e"','stroke="#f2b33d"')
q('<nav id="nv" aria-label="Main"></nav>','<nav id="nv" aria-label="Main"></nav>\n<button class="ico" id="fb" aria-label="খুঁজুন / Search"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/></svg></button>')
q('<button class="ico" id="gr"','<a class="ico" id="mr1" href="#me" aria-label="আমার অগ্রগতি / My progress"></a>\n<button class="ico" id="gr"')
q('</main>','</main>\n<footer id="ft"></footer>')
q('<div id="toast"','<div id="rb" role="region" aria-label="তিলাওয়াত / Recitation" hidden></div>\n<div id="toast"')
q('<dialog id="sheet"','<dialog id="find" aria-label="খুঁজুন / Search"></dialog>\n<dialog id="sheet"')
q('<header class="top">','<a class="skip" href="#main" onclick="event.preventDefault();document.getElementById(\'main\').focus()">লেখায় যান / Skip to content</a>\n<header class="top">')
open('shell.html','w').write(h)
b=open('build.py').read()
if 'QWORDS' not in b:
    b=b.replace(".replace('/*TOPG*/',j(TG))",".replace('/*TOPG*/',j(TG)).replace('/*QWORDS*/',str(sum(len(x[1]) for x in t125.AL)))");open('build.py','w').write(b)
