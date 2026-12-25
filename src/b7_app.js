{
const L=/*LESSONS*/,IMG=/*IMAGES*/,AL=/*LETTERS*/,SU=/*SURAS*/,DU=/*DUAS*/;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const bd=n=>String(n).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]);
const store={get(k,d){try{return JSON.parse(localStorage.getItem('mdn_'+k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem('mdn_'+k,JSON.stringify(v))}catch(e){}}};
let done=store.get('done',[]),seen=store.get('seen',{}),box=store.get('box',{}),days=store.get('days',[]),sdone=store.get('sura',[]);
let mode=store.get('mode','both'),view=store.get('view','grid'),rate=store.get('rate',.8);
const today=()=>{const d=new Date();return Math.round(new Date(d.getFullYear(),d.getMonth(),d.getDate(),12)/864e5)};
const hit=()=>{const t=today();if(!days.includes(t)){days.push(t);days=days.slice(-400);store.set('days',days)}};
const streak=()=>{let t=today(),n=0;if(!days.includes(t))t--;while(days.includes(t)){n++;t--}return n};
const shuf=a=>{a=[...a];for(let i=a.length;i>1;){const j=Math.random()*i--|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const clean=s=>s.replace(/[\[\]]/g,'');

/* text helpers */
const BN=/[\u0980-\u09ff]/,LT=/[A-Za-z]/,ARB=/[\u0600-\u06ff]/;
const hl=s=>s.replace(/\[/g,'<b class="h">').replace(/\]/g,'</b>');
const ar=(s,c='',x='')=>`<span class="ar ${c}" lang="ar" dir="rtl"${x}>${hl(s)}</span>`;
const RUN=/[\u0621-\u06d3ـ\[](?:[\u0600-\u06ff\[\]\s.…←+=]*[\u0600-\u06ff\]…])?/g;
const rich=s=>ARB.test(s)&&!BN.test(s)&&!LT.test(s)?ar(s):s.replace(RUN,m=>ARB.test(m)?ar(m):m);
const two=(b,e)=>`<span class="b" lang="bn">${rich(b)}</span><span class="e" lang="en">${rich(e)}</span>`;
const st=(b,e)=>`<span class="st">${two(b,e)}</span>`,inl=(b,e)=>`<span class="in">${two(b,e)}</span>`,solo=(b,e)=>`<span class="solo">${two(b,e)}</span>`;
const N=n=>`<span class="solo">${two(bd(n),String(n))}</span>`;
const plain=(b,e)=>mode=='en'?e:b;
const icon=p=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const I={say:'<path d="M5 9v6h4l5 4V5L9 9zM17.5 8.5a5 5 0 0 1 0 7"/>',moon:'<path d="M19.500 14.500A8 8 0 1 1 10 4.300a6.500 6.500 0 0 0 9.500 10.200z"/><path d="M17 4l.9 2.100L20 7l-2.100.9L17 10l-.9-2.100L14 7l2.100-.9z"/>',home:'<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>',book:'<path d="M12 6c-2-1.6-5-2-8-1.6V19c3-.4 6 0 8 1.6 2-1.6 5-2 8-1.6V4.400c-3-.4-6 0-8 1.600zM12 6v14.500"/>',again:'<path d="M20 12a8 8 0 1 1-2.500-5.800M20 4v5h-5"/>',grid:'<path d="M4 5h16v14H4zM4 10h16M4 14.500h16M10 5v14"/>',find:'<circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/>',gear:'<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.200"/><circle cx="9" cy="17" r="2.200"/>',tick:'<path d="M5 12.500l4.500 4.500L19 7.500"/>',tip:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.500 10.900c.6.5 1 1.200 1 2.100h5c0-.9.4-1.600 1-2.100A6 6 0 0 0 12 3z"/>',play:'<path d="M8 5l11 7-11 7z"/>',left:'<path d="M15 5l-7 7 7 7"/>',right:'<path d="M9 5l7 7-7 7"/>',talk:'<path d="M4 5h16v11H10l-5 4v-4H4z"/>',star:'<path d="M12 3l2.600 6.300L21 10l-5 4.300L17.500 21 12 17.300 6.500 21 8 14.300 3 10l6.400-.7z"/>',eye:'<path d="M2.500 12S6 6 12 6s9.500 6 9.500 6-3.500 6-9.500 6-9.500-6-9.500-6z"/><circle cx="12" cy="12" r="2.600"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',pen:'<path d="M4 20l1-4L16 5l3 3L8 19zM14 7l3 3"/>'};
const say=s=>`<button class="sp" data-say="${clean(s)}" aria-label="শুনুন / Listen">${icon(I.say)}</button>`;
const pic=(n,c='')=>`<span class="pic ${c}"><img src="${IMG[n]}" alt=""></span>`;
const lname=l=>inl('বই '+bd(l.bk)+', লেসন '+bd(l.no),'Book '+l.bk+', Lesson '+l.no);

/* voice */
let voices=[];const lv=()=>{voices=speechSynthesis.getVoices()};
if(window.speechSynthesis){lv();speechSynthesis.onvoiceschanged=lv}
let tt;function toast(b,e){const t=$('#toast');t.innerHTML=solo(b,e);t.hidden=false;clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,4500)}
function speak(t,end){
  if(!window.speechSynthesis){toast('এই ব্রাউজারে শোনার সুবিধা নেই। Chrome এ খুলে দেখুন।','This browser cannot speak. Try Chrome.');return false}
  const v=voices.find(v=>/^ar/i.test(v.lang));
  if(voices.length&&!v){toast('আপনার ডিভাইসে আরবি voice নেই। ফোনের Text-to-speech সেটিং থেকে Arabic নামিয়ে নিন।','No Arabic voice on this device. Add Arabic in your Text-to-speech settings.');return false}
  const u=new SpeechSynthesisUtterance(clean(t).replace(/[←/]/g,'،').replace(/هٰ/g,'هَا').replace(/ذٰ/g,'ذَا').replace(/ـ/g,''));
  u.lang='ar-SA';if(v)u.voice=v;u.rate=rate;if(end)u.onend=end;speechSynthesis.cancel();speechSynthesis.speak(u);return true}

/* spaced review */
const GAP=[0,1,3,7,16,35];
const ALL=[],seenW=new Set;L.forEach((l,i)=>l.v.forEach(v=>{v.li=i;if(!seenW.has(v.a)){seenW.add(v.a);ALL.push(v)}}));
const BYA=Object.fromEntries(ALL.map(v=>[v.a,v]));
function grade(a,ok){if(!BYA[a])return;const b=box[a]||[0,0],n=ok?Math.min(5,b[0]+1):0;box[a]=[n,today()+GAP[n]];store.set('box',box);hit()}
const due=()=>ALL.filter(v=>box[v.a]&&box[v.a][1]<=today());
const known=()=>ALL.filter(v=>box[v.a]&&box[v.a][0]>=1).length;

/* pieces */
const plural=v=>v.p?`<span class="pl">${v.p[0]=='~'?solo('বর্তমান','present'):v.p[0]=='^'?solo('একবচন','singular'):solo('বহুবচন','plural')} ${ar(v.p.replace(/[~^]/,''))}</span>`:'';
const qb=v=>v.y?`<button class="qb" data-y="${v.a}">${icon(I.moon)}${solo('কুরআনে','In the Qur’an')}</button>`:'';
const word=v=>v.i?`<div class="vc"><button class="hit" data-say="${v.a}">${pic(v.i)}${ar(v.a,'big')}<span class="tr">${v.t}</span>${st(v.b,v.e)}${plural(v)}</button>${qb(v)}</div>`
 :`<div class="vr"><button class="hit" data-say="${v.a}">${st(v.b,v.e)}<span class="r">${ar(v.a,'big')}<span class="tr">${v.t}</span>${plural(v)}</span></button>${qb(v)}</div>`;
const words=vs=>`<div class="vg">${vs.filter(v=>v.i).map(word).join('')}</div><div class="vl">${vs.filter(v=>!v.i).map(word).join('')}</div>`;
const mean=x=>`<div class="mean"><span class="tr">${x.t}</span>${st(x.b,x.e)}</div>`;
const ex=x=>`<div class="ex">${say(x.a)}${mean(x)}${ar(x.a,'big')}</div>`;
function cell(b,e){
  if(!e||b==e)return ARB.test(b)&&!BN.test(b)&&!LT.test(b)&&b.length>1&&!/ـ/.test(b)?ar(b,'',` data-say="${clean(b)}"`):rich(b);
  if(bd(e)==b)return N(e);
  const mb=b.match(/^([^()]*[\u0600-\u06ff][^()]*) \((.+)\)$/),me=e.match(/^([^()]*[\u0600-\u06ff][^()]*) \((.+)\)$/);
  if(mb&&me&&mb[1]==me[1]&&!BN.test(mb[1]))return `${ar(mb[1],'',` data-say="${clean(mb[1])}"`)} <span class="in">(${two(mb[2],me[2])})</span>`;
  return st(b,e)}
const table=x=>`<div class="tw"><table>${x.r.map((r,i)=>`<tr>${r.map((c,j)=>i?`<td>${cell(c,x.e[i][j])}</td>`:`<th scope="col">${cell(c,x.e[0][j]).replace(/ data-say="[^"]*"/,'')}</th>`).join('')}</tr>`).join('')}</table></div>`;
function ruleBody(xs){let h='';for(let i=0;i<xs.length;i++){const x=xs[i];
  if(x.k=='T'){const n=xs[i+1];h+=`<div class="t rich">${two(x.b,n&&n.k=='t'?n.b:'')}</div>`;if(n&&n.k=='t')i++}
  else if(x.k=='X')h+=ex(x);else if(x.k=='B')h+=table(x);
  else if(x.k=='N')h+=`<div class="tip">${icon(I.tip)}<div class="rich">${two(x.b,x.e)}</div></div>`}return h}
const rule=r=>`<article class="rule"><h3>${st(r.b,r.e)}</h3>${ruleBody(r.x)}</article>`;
const ayah=(q,c='',top='')=>`<article class="ay ${c}">${top}<div class="t0">${solo('সূরা '+q.sb+' '+bd(q.r)+(q.o?' (অংশ)':''),'Surah '+q.se+' '+q.r+(q.o?' (part)':''))}<a href="https://quran.com/${q.r.replace(':','/')}" target="_blank" rel="noopener">${icon(I.play)}${solo('তিলাওয়াত','Recitation')}</a></div>
<div><span class="ar txt" lang="ar" dir="rtl">${q.w.map((w,i)=>q.h.includes(i)?`<b>${w}</b>`:w).join(' ')}<span class="med">${N(q.r.split(':')[1].split('-')[0])}</span></span><div class="m rich">${two(q.b,q.e)}</div></div>${q.n?`<div class="note rich">${two(q.n,q.ne)}</div>`:''}</article>`;
const wtop=v=>`<div class="wt">${ar(v.a)}${inl(v.b,v.e)}</div>`;

/* flashcards */
let fkey=null;
function flash(host,vs,onend){let i=0,open=false,good=0;const again=[];
  const draw=()=>{
    if(i>=vs.length){host.innerHTML=`<div class="fin"><span class="sc0">${N(good)}</span><h3>${st(vs.length?bd(vs.length)+' টার মধ্যে '+bd(good)+' টা জানেন':'কার্ড নেই',`You knew ${good} of ${vs.length}`)}</h3><div class="row">${again.length?`<button class="btn" id="fa">${icon(I.again)}${inl('ভুলগুলো আবার','Repeat missed')}</button>`:''}<button class="btn p" id="fe">${inl('ঠিক আছে','Done')}</button></div></div>`;
      if($('#fa',host))$('#fa',host).onclick=()=>flash(host,shuf(again),onend);$('#fe',host).onclick=onend;return}
    const v=vs[i];host.innerHTML=`<div class="fc"><div class="cnt"><div class="bar"><i style="width:${i/vs.length*100}%"></i></div><span>${N(i+1)} / ${N(vs.length)}</span></div>
<button class="card ${open?'open':'in'}" aria-live="polite">${open&&v.i?pic(v.i):''}${ar(v.a,'big')}${open?`<span class="tr">${v.t}</span><span class="mn">${st(v.b,v.e)}</span>${plural(v)}`:`<span class="hint">${st('অর্থ মনে করুন, তারপর চাপ দিন','Recall the meaning, then tap')}</span>`}</button>
<div class="two">${open?`<button class="btn" data-g="0">${inl('আবার দেখব','Again')}</button><button class="btn p" data-g="1">${inl('জানি','I know it')}</button>${v.y?`<button class="btn w" data-y="${v.a}">${icon(I.moon)}${inl('কুরআনে দেখুন','See it in the Qur’an')}</button>`:''}`:`<button class="btn" data-say="${v.a}">${icon(I.say)}${inl('শুনুন','Listen')}</button><button class="btn p" id="ff">${inl('উল্টান','Flip')}</button>`}</div></div>`;
    const flip=()=>{open=!open;draw()};$('.card',host).onclick=flip;if($('#ff',host))$('#ff',host).onclick=flip;
    $$('[data-g]',host).forEach(b=>b.onclick=()=>{const ok=b.dataset.g=='1';grade(v.a,ok);if(ok)good++;else again.push(v);i++;open=false;draw()});
    const c=$('.card',host);let x0=null;c.ontouchstart=e=>x0=e.touches[0].clientX;c.ontouchmove=e=>{if(open&&x0!=null){const d=e.touches[0].clientX-x0;c.style.transform=`translateX(${d}px) rotate(${d/30}deg)`}};c.ontouchend=e=>{const d=e.changedTouches[0].clientX-x0;x0=null;c.style.transform='';if(open&&Math.abs(d)>80)$(`[data-g="${d>0?1:0}"]`,host).click()};
    fkey=k=>{if(k==' '||k=='ArrowUp')flip();else if(open&&k=='ArrowRight')$('[data-g="1"]',host).click();else if(open&&k=='ArrowLeft')$('[data-g="0"]',host).click();else return;return true}};draw()}

/* quiz */
const tok=s=>clean(s).replace(/[.،؟!…]/g,' ').split(/\s+/).filter(Boolean);
function others(v,n){const l=L[v.li],near=l.v.concat(L[v.li-1]?.v||[],L[v.li+1]?.v||[],ALL.filter(x=>L[x.li].bk==l.bk));const o=[];for(const x of shuf(near.slice(0,30)).concat(shuf(near)))if(x.a!=v.a&&x.b!=v.b&&x.e!=v.e&&!o.some(y=>y.b==x.b||y.e==x.e||y.a==x.a)){o.push(x);if(o.length==n)break}return o}
function qWord(v){const k=v.i&&Math.random()<.5?'pic':Math.random()<.5?'am':'ma',o=shuf([v,...others(v,3)]);
  return k=='am'?{w:v.a,ask:ar(v.a,'big',` data-say="${v.a}"`)+st('এর অর্থ কোনটা?','What does this mean?'),ops:o.map(x=>st(x.b,x.e)),c:o.indexOf(v),x:`<span class="tr">${v.t}</span>`+inl(v.b,v.e)}
  :{w:v.a,ask:(k=='pic'?pic(v.i):`<span class="hd">${st('“'+v.b+'”','“'+v.e+'”')}</span>`)+st('আরবিতে কোনটা?','Which one is it in Arabic?'),ops:o.map(x=>ar(x.a)),c:o.indexOf(v),x:ar(v.a)+`<span class="tr">${v.t}</span>`}}
const qGram=p=>{const o=shuf(p.o.map((b,i)=>({b,e:p.oe[i],i})));return{ask:st(p.q,p.qe),ops:o.map(x=>BN.test(x.b)?st(x.b,x.e):rich(x.b)),c:o.findIndex(x=>x.i==p.c),x:p.x?solo(p.x,p.xe):''}};
const qAyah=(q,pool)=>{const o=shuf([q,...uniqB(shuf(pool.filter(x=>x.b!=q.b&&x.e!=q.e))).slice(0,2)]);return{ask:`<span class="ref">${inl('সূরা '+q.sb+' '+bd(q.r),'Surah '+q.se+' '+q.r)}</span>`+ar(q.w.join(' '),'mid')+st('আয়াতটার অর্থ কোনটা?','What does this verse mean?'),ops:o.map(x=>st(x.b,x.e)),c:o.indexOf(q),x:solo(q.n,q.ne)}};
const sents=l=>[...l.w.map(w=>({a:w.a,b:w.q,e:w.qe,t:w.t})),...l.d,...l.r.flatMap(r=>r.x.filter(x=>x.k=='X'))].filter(x=>{const n=tok(x.a).length;return n>2&&n<8&&!/[←/]/.test(x.a)});
const qBuild=x=>({build:tok(x.a),full:x.a,ask:st('বাক্যটা সাজান','Build the sentence')+`<span class="hd">${st('“'+x.b+'”','“'+x.e+'”')}</span>`,x:x.t});
const qMatch=vs=>({match:vs,ask:st('জোড়া মেলান','Match the pairs')});
function lessonQs(l){const v=shuf(l.v),s=shuf(sents(l));return[...v.slice(0,3).map(qWord),qGram(l.p[0]),...(v.length>=7?[qMatch(uniqB(v.slice(3)).slice(0,4))]:[]),...s.slice(0,1).map(qBuild),...l.p.slice(1).map(qGram),...v.slice(3,5).map(qWord),...s.slice(1,2).map(qBuild),...shuf(l.q).slice(0,2).map(q=>qAyah(q,l.q))]}
const uniqB=vs=>vs.filter((v,i)=>vs.findIndex(x=>x.b==v.b||x.e==v.e)==i);
let keyer=null;
function quiz(host,qs,onend){let i=0,score=0;const miss=[];
  const next=()=>{i++;draw();host.scrollIntoView({block:'nearest'})};
  function answer(ok,q,extra=''){if(ok)score++;else miss.push(q);if(q.w)grade(q.w,ok);
    const f=document.createElement('div');f.className='fb '+(ok?'ok':'no');f.setAttribute('role','status');
    f.innerHTML=`<div><div class="hd">${inl(ok?'ঠিক হয়েছে!':'হয়নি',ok?'Correct!':'Not quite')}</div>${extra||q.x?`<div>${extra||q.x}</div>`:''}</div><button class="btn p" id="nx">${inl(i+1<qs.length?'পরেরটা':'ফলাফল',i+1<qs.length?'Continue':'See result')}</button>`;
    $('.qz',host).append(f);const b=$('#nx',f);b.onclick=next;b.focus({preventScroll:true});f.scrollIntoView({block:'nearest'})}
  function draw(){keyer=null;document.body.classList.toggle('inq',i<qs.length);
    if(i>=qs.length){const p=score/qs.length;host.innerHTML=`<div class="qz fin"><div class="stars" aria-hidden="true">${[.01,.6,.9].map(t=>`<svg viewBox="0 0 24 24" class="${p>=t?'y':''}">${I.star}</svg>`).join('')}</div><span class="sc0">${N(score)}/${N(qs.length)}</span><h2>${st(p>=.9?'মাশাআল্লাহ, দারুণ!':p>=.6?'ভালো হয়েছে!':'আরেকবার চেষ্টা করুন',p>=.9?'Ma sha’ Allah, excellent!':p>=.6?'Well done!':'Give it another try')}</h2><div class="row">${miss.length?`<button class="btn" id="rm">${icon(I.again)}${inl('ভুলগুলো আবার','Retry mistakes')}</button>`:''}<button class="btn" id="rn">${inl('নতুন প্রশ্ন','New questions')}</button><button class="btn p" id="rd">${inl('চালিয়ে যান','Continue')}</button></div></div>`;
      onend.score?.(p);hit();if($('#rm'))$('#rm').onclick=()=>quiz(host,shuf(miss),{...onend,score:null});$('#rn').onclick=onend.again;$('#rd').onclick=onend.done;return}
    const q=qs[i];host.innerHTML=`<div class="qz"><div class="cnt"><div class="bar"><i style="width:${i/qs.length*100}%"></i></div><span>${N(i+1)} / ${N(qs.length)}</span></div><div class="ask">${q.ask}</div><div id="qa"></div></div>`;const qa=$('#qa',host);
    if(q.ops){qa.innerHTML=`<div class="ops ${q.ops.length==3?'one':''}">${q.ops.map((o,j)=>`<button class="op" data-j="${j}">${o}</button>`).join('')}</div>`;const bs=$$('.op',qa);
      bs.forEach((b,j)=>b.onclick=()=>{bs.forEach(x=>x.disabled=true);bs[q.c].classList.add('ok');if(j!=q.c)b.classList.add('no');keyer=null;answer(j==q.c,q)});keyer=k=>bs[k-1]?.click()}
    else if(q.build){const t=shuf(q.build.map((w,j)=>({w,j})));let pick=[];
      qa.innerHTML=`<div class="slot" aria-label="আপনার বাক্য / Your sentence"></div><div class="tiles"></div><div class="row" style="justify-content:center;margin-top:22px"><button class="btn p" id="ck" disabled>${inl('মিলিয়ে দেখুন','Check')}</button></div>`;
      const sync=()=>{$('.slot',qa).innerHTML=pick.map((x,k)=>`<button class="tile" lang="ar" data-r="${k}">${x.w}</button>`).join('');$('.tiles',qa).innerHTML=t.map((x,k)=>`<button class="tile" lang="ar" data-a="${k}" ${pick.includes(x)?'disabled':''}>${x.w}</button>`).join('');$('#ck',qa).disabled=pick.length!=t.length};sync();
      qa.onclick=e=>{const a=e.target.closest('[data-a]'),r=e.target.closest('[data-r]');if(a&&!a.disabled){pick.push(t[a.dataset.a]);sync()}else if(r){pick.splice(r.dataset.r,1);sync()}else if(e.target.closest('#ck')){qa.onclick=null;$$('.tile,#ck',qa).forEach(x=>x.disabled=true);$('.tiles',qa).hidden=true;$('#ck',qa).hidden=true;const ok=pick.map(x=>x.w).join(' ')==q.build.join(' ');answer(ok,q,ar(q.full,'big')+`<span class="tr">${q.x}</span>`)}}}
    else{const vs=q.match,L1=shuf(vs),R1=shuf(vs);let sel=null,n=0,bad=0;
      qa.innerHTML=`<div class="ops">${L1.map((v,k)=>`<button class="op" data-s="m" data-w="${v.a}">${st(v.b,v.e)}</button><button class="op" data-s="a" data-w="${R1[k].a}">${ar(R1[k].a)}</button>`).join('')}</div>`;
      qa.onclick=e=>{const b=e.target.closest('.op');if(!b||b.disabled)return;$$('.no',qa).forEach(x=>x.classList.remove('no'));if(!sel||sel.dataset.s==b.dataset.s){sel?.classList.remove('sel');sel=b;b.classList.add('sel');return}
        sel.classList.remove('sel');if(sel.dataset.w==b.dataset.w){[sel,b].forEach(x=>{x.classList.add('ok','gone');x.disabled=true});grade(b.dataset.w,true);if(++n==vs.length)answer(!bad,q,bad?solo('সব মিলেছে, তবে '+bd(bad)+' বার ভুল হয়েছিল',`All matched, with ${bad} slip${bad>1?'s':''}`):solo('এক বারেই সব মিলেছে','All matched first time'))}else{bad++;[sel,b].forEach(x=>x.classList.add('no'))}sel=null}}}
  draw()}

/* pages */
const main=$('#main');
const scene=()=>{const arch=(x,y,w,h,f)=>`<path d="M${x} ${y}v${-h*.55}q0 ${-h*.3} ${w/2} ${-h*.45}q${w/2} ${h*.15} ${w/2} ${h*.45}v${h*.55}z" fill="${f}"/>`;
const min=(x,s,c,d)=>`<g transform="translate(${x} 440) scale(${s})"><path d="M-17 0V-150H17V0z" fill="${c}"/><path d="M4 0V-150H17V0z" fill="${d}"/><path d="M-25-150h50l-6-14h-38z" fill="${d}"/><path d="M-13-164h26v-92h-26z" fill="${c}"/><path d="M3-164h10v-92H3z" fill="${d}"/><path d="M-20-256h40l-5-12h-30z" fill="${d}"/><path d="M-9-268h18v-46H-9z" fill="${c}"/><path d="M2-268h7v-46H2z" fill="${d}"/><path d="M-12-314q0-20 12-34 12 14 12 34z" fill="#f5b82e"/><path d="M0-348v-14" stroke="#f5b82e" stroke-width="3"/><path d="M5-374a8 8 0 1 0 0 11 7 7 0 0 1 0-11z" fill="#f5b82e"/><path d="M-6-190v-22q6-9 12 0v22zM-6-228v-14q6-7 12 0v14z" fill="${d}"/><path d="M-7-96v-28q7-10 14 0v28z" fill="${d}"/></g>`;
const palm=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-4 0Q-1-50 3-88l7 1Q7-46 7 0z" fill="#6b4a2a"/><g fill="#1c7d50"><path d="M6-88Q-26-116-50-82-22-98 6-88z"/><path d="M6-88Q38-118 62-84 34-100 6-88z"/><path d="M6-88Q-14-134-42-124-10-120 6-88z"/><path d="M6-88Q22-136 52-126 20-120 6-88z"/></g><g fill="#125c3a"><path d="M6-88Q-20-86-30-50-14-78 6-88z"/><path d="M6-88Q32-86 42-50 26-78 6-88z"/></g></g>`;
const umb=(x,s)=>`<g transform="translate(${x} 470) scale(${s})"><path d="M-3 0V-70H3V0z" fill="#c9b48c"/><path d="M-58-92Q-30-70 0-66 30-70 58-92 30-96 0-84-30-96-58-92z" fill="#fff6e0"/><path d="M0-84Q30-96 58-92 30-70 0-66z" fill="#e6d3a8"/></g>`;
return `<svg class="sc" viewBox="0 0 640 500" role="img" aria-label="Al-Masjid an-Nabawi, Madinah"><defs><linearGradient id="dm" x1="0" x2="1"><stop offset="0" stop-color="#35a873"/><stop offset=".55" stop-color="#1f8a5a"/><stop offset="1" stop-color="#0f5c3b"/></linearGradient><pattern id="pt" width="26" height="26" patternUnits="userSpaceOnUse"><path d="M13 3l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#ddc48f"/></pattern></defs>
<path d="M128 52a52 52 0 1 0 50 70 42 42 0 1 1-50-70z" fill="#ffe9ad"/>
${[[60,40],[230,60],[330,34],[420,90],[560,46],[600,130],[210,150],[40,200]].map(p=>`<path d="M${p[0]} ${p[1]-5}l1.600 3.400 3.400 1.600-3.400 1.600-1.600 3.400-1.600-3.400-3.400-1.600 3.400-1.600z" fill="#ffe9ad"/>`).join('')}
<path d="M0 372q60-46 130-30t140-24 150 14 220-20v190H0z" fill="#2d62b8"/>
${min(560,.72,'#c9d3ea','#9fb0d6')}${min(92,.62,'#c9d3ea','#9fb0d6')}
<path d="M40 330h560v130H40z" fill="#f3e3be"/><path d="M40 330h560v12H40z" fill="#d9bf87"/><path d="M40 342h560v20H40z" fill="url(#pt)"/>
${Array.from({length:14},(_,i)=>`<path d="M${40+i*40} 330v-12h8v-8h12v8h8v12z" fill="#f3e3be"/>`).join('')}
${Array.from({length:10},(_,i)=>arch(52+i*55,460,41,86,'#b9935a')+arch(57+i*55,460,31,76,'#6a4a2b')).join('')}
<path d="M250 318h132v-44H250z" fill="#f3e3be"/><path d="M330 318h52v-44h-52z" fill="#dcc592"/>${[262,286,310,334,358].map(x=>arch(x,312,13,30,'#7a5a35')).join('')}<path d="M242 276h148v-9H242z" fill="#d9bf87"/>
<path d="M248 268C228 196 268 156 316 136c48 20 88 60 68 132z" fill="url(#dm)"/><path d="M316 136c48 20 88 60 68 132h-36c14-60 2-104-32-132z" fill="#0f5c3b" opacity=".35"/><path d="M316 136q-34 50-26 132M316 136q34 50 26 132M316 136q-68 56-52 132M316 136q68 56 52 132" fill="none" stroke="#0d4e32" stroke-width="1.600" opacity=".55"/><path d="M274 190q-14 24-12 54" fill="none" stroke="#8fe0b8" stroke-width="6" stroke-linecap="round" opacity=".5"/>
<path d="M316 138v-34" stroke="#f5b82e" stroke-width="4"/><circle cx="316" cy="126" r="6" fill="#f5b82e"/><circle cx="316" cy="114" r="4" fill="#f5b82e"/><path d="M323 84a12 12 0 1 0 0 17 10 10 0 0 1 0-17z" fill="#f5b82e"/>
${min(470,1.02,'#fbf0d4','#dcc592')}
<path d="M0 456h640v44H0z" fill="#e9d6ab"/><path d="M0 456h640v7H0z" fill="#c9ad74"/>${umb(150,.95)}${umb(300,.95)}${umb(400,.7)}${palm(40,486,1.1)}${palm(585,492,1.25)}</svg>`};
const nextL=()=>{const i=L.findIndex((_,i)=>!done.includes(i+1));return i<0?L.length:i+1};
const lcard=(l,i)=>`<a class="lc ${done.includes(i+1)?'done':''}" data-bk="${l.bk}" href="#${i+1}"><span class="num">${done.includes(i+1)?icon(I.tick):N(l.no)}</span><span>${ar(l.a,'big')}<span class="bt">${st(l.b,l.e)}</span><span class="dots" aria-hidden="true">${STEPS.map(s=>`<i class="${(seen[i+1]||[]).includes(s[0])?'v':''}"></i>`).join('')}</span></span>${pic(l.im)}</a>`;
const BK=[,['শব্দ আর ছোট বাক্য','Words and short sentences'],['ক্রিয়া আর বড় বাক্য','Verbs and longer sentences'],['গভীর ব্যাকরণ, শব্দের ছাঁচ','Deeper grammar, word patterns'],['বর্তমান ক্রিয়া আর কথোপকথনের বাড়তি চর্চা','Extra practice: present tense and conversation'],['দুর্বল অক্ষরের ক্রিয়া আর বড় সংখ্যার বাড়তি চর্চা','Extra practice: weak verbs and big numbers'],['শব্দের শেষ, “করা হলো” আর “যে করে”: বাড়তি চর্চা','Extra practice: endings, the passive, doer and done-to'],['জায়গা আর যন্ত্রের নাম, দ্বিবচন, বাক্যের গঠন: বাড়তি চর্চা','Extra practice: places, tools, duals, sentence structure']];
const QA=L.flatMap(l=>l.q);
function home(){const pos=store.get('pos',''),pn=parseInt(pos),n=pn&&!done.includes(pn)?pn:nextL(),l=L[n-1],d=due().length,fresh=!done.length&&!Object.keys(seen).length;
main.innerHTML=`<section class="hero"><div class="wrap"><div class="tx">${ar('دُرُوسُ اللُّغَةِ الْعَرَبِيَّةِ','big')}<h1>${st('আরবি শিখি, কুরআন বুঝি','Learn Arabic, understand the Qur’an')}</h1><p>${st('মদিনা আরবি বই ১ থেকে ৭ ধরে ১১২টা ছোট লেসন।','112 short lessons based on Madinah Arabic Books 1 to 7.')}</p>
<div class="row"><a class="btn g" href="#${fresh?'abc':n==pn?pos:n}">${fresh?inl('অক্ষর থেকে শুরু','Start with the letters'):inl('চালিয়ে যান','Continue')}</a>${fresh?`<a class="btn" href="#1">${inl('লেসন ১','Lesson 1')}</a>`:''}${d?`<a class="btn" href="#review">${inl('রিভিশন: '+bd(d)+' শব্দ',`Review: ${d} words`)}</a>`:''}</div>${fresh?'':`<p>${st('এখন: '+'বই '+bd(l.bk)+', লেসন '+bd(l.no),`Up next: Book ${l.bk}, Lesson ${l.no}`)}</p>`}</div><div class="art">${scene()}</div></div></section>
<div class="stats wrap"><div><b>${N(done.length)}</b>${st('লেসন শেষ','lessons done')}</div><div><b>${N(known())}</b>${st('শব্দ শেখা হয়েছে','words learned')}</div><div><b>${N(streak())}</b>${st('টানা দিন','day streak')}</div></div>
<section class="sec"><div class="wrap"><h2>${st('সাতটা বই','The seven books')}</h2><div class="books"><a class="book abc0" href="#abc"><span class="n">${ar('ا')}</span><span class="hd" style="font-size:21px">${st('অক্ষর ও হরকত','Letters and vowel signs')}</span><span>${inl('একদম নতুন হলে এখান থেকে','Start here if you are new')}</span></a>${[1,2,3,4,5,6,7].map(b=>{const ls=L.map((l,i)=>[l,i]).filter(x=>x[0].bk==b),k=ls.filter(x=>done.includes(x[1]+1)).length;return `<a class="book" data-bk="${b}" href="#lessons/${b}"><span class="n">${N(b)}</span><span class="hd" style="font-size:21px">${st(...BK[b])}</span><span>${inl(bd(ls.length)+' টা লেসন, '+bd(k)+' টা শেষ',`${ls.length} lessons, ${k} done`)}</span><span class="bar"><i style="width:${k/ls.length*100}%"></i></span></a>`}).join('')}</div></div></section>
<section class="sec alt"><div class="wrap"><div class="sh"><h2>${st('কুরআন শব্দে শব্দে','The Qur’an, word by word')}</h2><a class="btn" href="#quran">${inl('সব দেখুন','See all')}${icon(I.right)}</a></div><p class="ld">${st('নামাজে যা পড়েন তার প্রতিটা শব্দের অর্থ জানুন।','Know the meaning of every word you recite in prayer.')}</p><div class="su">${[0,1,12,13,14,15].map(k=>scard(SU[k],k)).join('')}</div></div></section>
<section class="sec"><div class="wrap"><h2>${st('প্রতিটা লেসন পাঁচ ধাপে','Every lesson in five steps')}</h2><div class="how">${[[I.grid,'শব্দ','Words','ছবি আর কার্ড দিয়ে শব্দ শিখুন','Learn with pictures and cards'],[I.tip,'নিয়ম','Rules','সহজ করে বোঝানো, লাল অংশে বদল','Plain explanations; changes in red'],[I.talk,'কথাবার্তা','Talk','ছোট আলাপ পড়ুন ও শুনুন','Read and hear a short dialogue'],[I.book,'কুরআন','Qur’an','একই নিয়ম আয়াতে দেখুন','See the same rule in verses'],[I.pen,'প্র্যাকটিস','Practice','খেলার মতো প্রশ্ন, সাথে সাথে উত্তর','Game-like questions, instant answers']].map(h=>`<div>${icon(h[0])}<b>${inl(h[1],h[2])}</b>${st(h[3],h[4])}</div>`).join('')}</div></div></section>
<section class="sec alt"><div class="wrap"><h2>${st('আজকের আয়াত','Verse of the day')}</h2>${ayah(QA[today()*37%QA.length],'fine')}</div></section>`}
const scard=(s,k)=>`<a class="sc1 ${sdone.includes(k)?'done':''}" href="#quran/${k}"><span class="num">${sdone.includes(k)?icon(I.tick):N(s.k?'2:255':s.s)}</span><span>${st((s.k?'':'সূরা ')+s.b,(s.k?'':'Surah ')+s.e)}</span>${ar(s.y[0].w.slice(0,3).map(x=>x[0]).join(' '))}</a>`;
const QT=[['','সূরা','Surahs'],['dua','দোয়া','Prayers'],['all','সব আয়াত','All verses']];
function quran(s=''){if(SU[s])return sura(+s);const t=QT.some(x=>x[0]==s)?s:'';
main.innerHTML=`<section class="sec"><div class="wrap"><div class="sh"><h1>${st('কুরআন','The Qur’an')}</h1><div class="seg">${QT.map(x=>`<button data-go="quran${x[0]?'/'+x[0]:''}" aria-pressed="${x[0]==t}">${solo(x[1],x[2])}</button>`).join('')}</div></div><div id="qh"></div></div></section>`;const h=$('#qh');
if(!t)h.innerHTML=`<p class="ld">${st('প্রতিটা শব্দের নিচে তার অর্থ। অর্থ লুকিয়ে নিজেকে যাচাই করুন, তারপর কুইজ দিন।','Each word has its meaning below it. Hide the meanings to test yourself, then take the quiz.')}</p><div class="su">${SU.map(scard).join('')}</div>`;
if(t=='dua')h.innerHTML=`<p class="ld">${st('কুরআনের ১২টা দোয়া, কখন পড়বেন সহ।','Twelve prayers from the Qur’an, and when to use them.')}</p>`+DU.map(d=>ayah(d,'',`<div class="wt">${inl(d.tb,d.te)}</div>`)).join('');
if(t=='all'){const A=L.flatMap((l,i)=>[...l.q.map(q=>({q,i})),...l.v.filter(v=>v.y).map(v=>({q:v.y,i,v}))]);let lim=12;
h.innerHTML=`<p class="ld">${st('লেসনের সব '+bd(A.length)+' টা উদাহরণ এক জায়গায়। সূরার নাম, অর্থ বা আরবি শব্দ লিখে খুঁজুন।',`All ${A.length} lesson examples in one place. Search by surah, meaning or Arabic word.`)}</p><div class="f"><input type="search" id="qs" autocomplete="off" aria-label="আয়াত খুঁজুন / Search verses" placeholder="${plain('ইউসুফ, রহমত, الله','Yusuf, mercy, الله')}"></div><div id="ql"></div>`;
const f=()=>{const k=strip($('#qs').value.trim()),r=A.filter(({q})=>strip(q.w.join(' ')+' '+q.b+' '+q.e+' '+q.sb+' '+q.se+' '+q.r).includes(k));$('#ql').innerHTML=r.length?r.slice(0,lim).map(({q,i,v})=>ayah(q,v?'mini':'',`<a class="wt" href="#${i+1}/q">${lname(L[i])}</a>`)).join('')+(r.length>lim?`<div class="row mid"><button class="btn" id="mq">${inl('আরও দেখুন','Show more')}</button></div>`:''):`<p>${st('এমন আয়াত এখানে নেই। অন্য শব্দে খুঁজুন।','No verse found. Try another word.')}</p>`;if($('#mq'))$('#mq').onclick=()=>{lim+=20;f()}};$('#qs').oninput=()=>{lim=12;f()};f()}}
function sura(k){const s=SU[k];hit();let hide=false;
main.innerHTML=`<section class="sec"><div class="wrap nr"><div class="crumb"><a href="#quran">${inl('কুরআন','The Qur’an')}</a></div><div class="sh"><h1>${st((s.k?'':'সূরা ')+s.b,(s.k?'':'Surah ')+s.e)}</h1><div class="row"><button class="btn" id="hg" aria-pressed="false"></button><button class="btn p" id="sq">${icon(I.pen)}${solo('কুইজ','Quiz')}</button></div></div><div id="sv"></div>
<div class="foot">${k?`<a class="btn" href="#quran/${k-1}">${icon(I.left)}${inl(SU[k-1].b,SU[k-1].e)}</a>`:'<span></span>'}${k<SU.length-1?`<a class="btn" href="#quran/${k+1}">${inl(SU[k+1].b,SU[k+1].e)}${icon(I.right)}</a>`:''}</div></div></section>`;const h=$('#sv');
const lab=()=>$('#hg').innerHTML=icon(I.eye)+(hide?solo('অর্থ দেখান','Show meanings'):solo('অর্থ লুকান','Hide meanings'));
const read=()=>{h.className='wbw'+(hide?' hideg':'');h.innerHTML=(s.s!=1&&!s.k?`<div class="bsm">${ar('بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ')}</div>`:'')+s.y.map(y=>`<article class="va"><div class="ws" dir="rtl">${y.w.map((w,j)=>(j==y.w.length-1?'<span class="lw">':'')+`<button class="wd" ${hide?'':'tabindex="-1"'}>${ar(w[0])}<span class="gl" dir="ltr">${st(w[1],w[2])}</span></button>`).join('')}<span class="med">${N(y.n)}</span></span></div><div class="m rich">${two(y.b,y.e)}</div></article>`).join('')+`<p class="src">${st('পুরো আয়াতের অনুবাদ: মুহিউদ্দীন খান।','Verse translation: Saheeh International.')} <a href="https://quran.com/${s.k?'2/255':s.s}" target="_blank" rel="noopener">${inl('তিলাওয়াত শুনুন','Hear it recited')}</a></p>`};
h.onclick=e=>{if(hide)e.target.closest('.wd')?.classList.toggle('on')};
$('#hg').onclick=()=>{hide=!hide;$('#hg').setAttribute('aria-pressed',hide);lab();document.body.classList.remove('inq');read()};
const go=()=>{const W=s.y.flatMap(y=>y.w).map(w=>({a:w[0],b:w[1],e:w[2]})),U=W.filter((v,i)=>W.findIndex(x=>x.a==v.a)==i),P=[...U,...SU.flatMap(x=>x.y.flatMap(y=>y.w)).map(w=>({a:w[0],b:w[1],e:w[2]}))];
const qw=v=>{const o=shuf([v,...uniqB(shuf(P.slice(0,60)).filter(x=>x.a!=v.a&&x.b!=v.b&&x.e!=v.e)).slice(0,3)]);return{ask:ar(v.a,'big')+st('এর অর্থ কোনটা?','What does this mean?'),ops:o.map(x=>st(x.b,x.e)),c:o.indexOf(v),x:''}},q=shuf(U),B=shuf(s.y.filter(y=>y.w.length>2&&y.w.length<8)).slice(0,2).map(y=>({build:y.w.map(w=>w[0]),full:y.w.map(w=>w[0]).join(' '),ask:st('আয়াতটা ঠিক ক্রমে সাজান','Put the verse in order')+`<span class="hd sm">${st('“'+y.b+'”','“'+y.e+'”')}</span>`,x:''}));
h.className='';quiz(h,[...q.slice(0,4).map(qw),qMatch(uniqB(q).slice(0,4)),...q.slice(4,7).map(qw),...B],{score:p=>{if(p>=.7&&!sdone.includes(k)){sdone.push(k);store.set('sura',sdone)}},again:go,done:()=>{document.body.classList.remove('inq');read();scrollTo(0,0)}})};
$('#sq').onclick=go;lab();read()}
function lessons(b){b=+b||L[nextL()-1].bk;main.innerHTML=`<section class="sec" data-bk="${b}"><div class="wrap"><div class="sh"><h1>${st('লেসন','Lessons')}</h1><div class="seg" role="group">${[1,2,3,4,5,6,7].map(x=>`<button data-go="lessons/${x}" aria-pressed="${x==b}">${solo('বই '+bd(x),'Book '+x)}</button>`).join('')}</div></div><div class="sh"><p>${st(...BK[b])}</p><a class="btn" href="#tables">${icon(I.grid)}${inl('দরকারি ছক','Handy tables')}</a></div><div class="lg">${b==1?`<a class="lc" data-bk="1" href="#abc"><span class="num">${ar('ا')}</span><span>${ar('الْحُرُوفُ','big')}${st('অক্ষর ও হরকত','Letters and vowel signs')}</span><span></span></a>`:''}${L.map((l,i)=>l.bk==b?lcard(l,i):'').join('')}</div></div></section>`}
const STEPS=[['w','শব্দ','Words'],['r','নিয়ম','Rules'],['d','কথা','Talk'],['q','কুরআন','Qur’an'],['p','প্র্যাকটিস','Practice']];
const B6=[1,1,1,2,2,3,3,4,4,5],B7=[6,6,7,7,8,9,9,10,11,11],tw=l=>{const o=l.bk==6?[3,B6[l.no-1]]:l.bk==7?[3,B7[l.no-1]]:l.bk>3?[2,l.no+(l.bk==4?10:20)]:l.bk==3&&l.no<6?[6,B6.indexOf(l.no)+1]:l.bk==3&&l.no<12?[7,B7.indexOf(l.no)+1]:l.bk==2&&l.no>10?(l.no<21?[4,l.no-10]:[5,l.no-20]):0;if(!o)return '';const i=L.findIndex(x=>x.bk==o[0]&&x.no==o[1]);return `<a class="twn" href="#${i+1}">${l.bk>3?solo('আগে সহজ করে: বই '+bd(o[0])+', লেসন '+bd(o[1]),'Easier first: Book '+o[0]+', Lesson '+o[1]):solo('আরও চর্চা: বই '+bd(o[0])+', লেসন '+bd(o[1]),'More practice: Book '+o[0]+', Lesson '+o[1])}</a>`};
function lesson(n,s){const l=L[n-1];s=STEPS.some(x=>x[0]==s)?s:'w';const si=STEPS.findIndex(x=>x[0]==s);
seen[n]=[...new Set([...(seen[n]||[]),s])];store.set('seen',seen);store.set('pos',n+'/'+s);hit();
main.innerHTML=`<div data-bk="${l.bk}"><div class="lh ${si?'s':''}"><div class="wrap"><div><div class="crumb"><a href="#lessons/${l.bk}">${inl('বই '+bd(l.bk),'Book '+l.bk)}</a><span>${inl('লেসন '+bd(l.no),'Lesson '+l.no)}</span><span>${solo('মূল বইয়ের পৃষ্ঠা '+l.pg,'Book pages '+l.pg.replace(/[০-৯]/g,d=>'০১২৩৪৫৬৭৮৯'.indexOf(d)))}</span>${tw(l)}</div><h1>${ar(l.a,'big')}${st(l.b,l.e)}</h1>${si?'':`<div class="in0 rich">${two(l.i,l.ie)}</div>`}</div>${si?'':pic(l.im,l.im=='fingers'?'tall':'')}</div></div>
<div class="steps"><div class="wrap" role="tablist">${STEPS.map(x=>`<button role="tab" data-go="${n}/${x[0]}" aria-selected="${x[0]==s}" class="${seen[n].includes(x[0])?'v':''}"><i>${seen[n].includes(x[0])&&x[0]!=s?icon(I.tick):N(STEPS.indexOf(x)+1)}</i>${st(x[1],x[2])}</button>`).join('')}</div></div>
<div class="body wrap" id="sb"></div>
<div class="foot wrap">${si?`<button class="btn" data-go="${n}/${STEPS[si-1][0]}">${icon(I.left)}${inl(STEPS[si-1][1],STEPS[si-1][2])}</button>`:n>1?`<a class="btn" href="#${n-1}">${icon(I.left)}${inl('আগের লেসন','Previous lesson')}</a>`:'<span></span>'}
${si<4?`<button class="btn p" data-go="${n}/${STEPS[si+1][0]}">${inl('পরের ধাপ: '+STEPS[si+1][1],'Next: '+STEPS[si+1][2])}${icon(I.right)}</button>`:`<span class="row"><button class="btn" id="dn"></button>${n<L.length?`<a class="btn p" href="#${n+1}">${inl('পরের লেসন','Next lesson')}${icon(I.right)}</a>`:''}</span>`}</div></div>`;
const h=$('#sb');
if(s=='w'){const draw=()=>{h.innerHTML=`<div class="sh"><p>${st('চাপ দিলে উচ্চারণ শুনবেন। শেষে কার্ড দিয়ে নিজেকে যাচাই করুন।','Tap a word to hear it. Then test yourself with cards.')}</p><div class="seg"><button data-v="grid" aria-pressed="${view=='grid'}">${inl('তালিকা','List')}</button><button data-v="card" aria-pressed="${view=='card'}">${inl('কার্ড','Cards')}</button></div></div><div id="vw"></div>`;
  if(view=='grid')$('#vw').innerHTML=words(l.v);else flash($('#vw'),shuf(l.v),()=>{view='grid';draw()});
  $$('[data-v]',h).forEach(b=>b.onclick=()=>{view=b.dataset.v;store.set('view',view);draw()})};draw()}
if(s=='r')h.innerHTML=l.r.map(rule).join('');
if(s=='d'){const A=l.d[0].w;h.innerHTML=`<div class="sh"><p>${st('আগে নিজে পড়ুন, তারপর অর্থ দেখুন।','Read it first, then check the meaning.')}</p><div class="row"><button class="btn" id="pa">${icon(I.play)}${inl('পুরোটা শুনুন','Play all')}</button><button class="btn" id="hm" aria-pressed="false">${icon(I.eye)}${inl('অর্থ লুকান','Hide meaning')}</button></div></div>
${l.sc?`<img class="scn" src="${IMG[l.sc]}" alt="">`:""}<div class="chat">${l.d.map(x=>`<div class="bub ${x.w==A?'':'r'}"><span class="av" aria-hidden="true">${x.w.replace(/^الْ?/,'')[0]}</span><div class="bb" data-h="${plain('চাপ দিয়ে অর্থ দেখুন','Tap to see the meaning')}">${ar(x.w,'who')}${ar(x.a,'big')}<div class="row" style="flex-wrap:nowrap">${say(x.a)}${mean(x)}</div></div></div>`).join('')}</div>`;
  const c=$('.chat',h);$('#hm').onclick=e=>{const o=c.classList.toggle('hidem');$$('.open',c).forEach(x=>x.classList.remove('open'));$('#hm').setAttribute('aria-pressed',o);$('#hm').innerHTML=icon(I.eye)+(o?inl('অর্থ দেখান','Show meaning'):inl('অর্থ লুকান','Hide meaning'))};
  c.onclick=e=>{if(!e.target.closest('.sp'))e.target.closest('.bub')?.classList.toggle('open')};
  $('#pa').onclick=()=>{let k=0;const bs=$$('.bb',c),go=()=>{bs.forEach(b=>b.classList.remove('now'));if(k>=l.d.length||!c.isConnected)return;bs[k].classList.add('now');if(!speak(l.d[k++].a,go))bs.forEach(b=>b.classList.remove('now'))};go()}}
if(s=='q')h.innerHTML=`<div class="sh"><p>${st('এই লেসনের শব্দ আর নিয়ম কুরআনে। রঙিন শব্দগুলো খেয়াল করুন।','This lesson’s words and rules in the Qur’an. Watch the coloured words.')}</p></div>`+l.q.map(q=>ayah(q)).join('')+(l.v.some(v=>v.y)?`<div class="sh nx"><h2>${st('এই লেসনের শব্দ, কুরআনে','This lesson’s words in the Qur’an')}</h2></div>`+l.v.filter(v=>v.y).map(v=>ayah(v.y,'mini',wtop(v))).join(''):'');
if(s=='p'){const setd=v=>{done=v?[...new Set([...done,n])]:done.filter(x=>x!=n);store.set('done',done);db()},db=()=>{$('#dn').innerHTML=done.includes(n)?icon(I.tick)+inl('শেষ হয়েছে','Completed'):inl('শেষ হিসেবে রাখুন','Mark as done')};db();$('#dn').onclick=()=>setd(!done.includes(n));
  const go=()=>quiz(h,lessonQs(l),{score:p=>{if(p>=.7)setd(true)},again:go,done:()=>{location.hash=n<L.length?String(n+1):'home'}});go()}}
function review(){const d=due(),lr=[...new Set([...Object.keys(seen).map(Number),...done])];const pool=ALL.filter(v=>lr.includes(v.li+1));
main.innerHTML=`<section class="sec"><div class="wrap"><h1>${st('রিভিশন','Review')}</h1><p style="margin:10px 0 24px;max-width:66ch">${st('যে শব্দ ভুল হয় সেটা তাড়াতাড়ি ফিরে আসে, যেটা জানেন সেটা কয়েক দিন পরে। দিনে ৫ মিনিটই যথেষ্ট।','Words you miss come back soon, words you know return days later. Five minutes a day is enough.')}</p><div id="rv"></div></div></section>`;
const h=$('#rv'),menu=()=>{h.innerHTML=`<div class="row"><button class="btn p" id="r1" ${d.length?'':'disabled'}>${icon(I.again)}${inl('আজকের শব্দ: '+bd(Math.min(20,due().length)),`Today’s words: ${Math.min(20,due().length)}`)}</button><button class="btn" id="r2" ${pool.length?'':'disabled'}>${icon(I.pen)}${inl('মিশ্র কুইজ','Mixed quiz')}</button></div>${pool.length?(d.length?'':`<p style="margin-top:18px">${st('আজ আর কোনো শব্দ বাকি নেই। মিশ্র কুইজ দিতে পারেন।','Nothing is due today. Try a mixed quiz.')}</p>`):`<p style="margin-top:18px">${st('আগে একটা লেসন পড়ুন, তার শব্দ এখানে জমা হবে।','Study a lesson first and its words will appear here.')}</p><a class="btn" style="margin-top:14px" href="#1">${inl('লেসন ১','Lesson 1')}</a>`}`;
$('#r1').onclick=()=>flash(h,shuf(due()).slice(0,20),review);$('#r2').onclick=mix},mix=()=>{const ls=lr.map(n=>L[n-1]),v=shuf(pool);quiz(h,shuf([...v.slice(0,5).map(qWord),...shuf(ls.flatMap(l=>l.p)).slice(0,3).map(qGram),...shuf(ls.flatMap(sents)).slice(0,2).map(qBuild)]),{again:mix,done:review})};menu()}
const TB=[[1,7,0],[1,15,1],[1,3,2],[1,20,0],[2,24,0],[2,8,0],[2,13,0],[2,14,1],[2,22,0],[2,22,1],[2,25,1],[2,27,0],[3,1,1],[3,1,3],[3,3,0],[3,4,0],[3,6,0],[3,7,0],[3,16,0],[3,17,0],[4,1,0],[4,3,0],[4,8,0],[4,9,0],[4,6,1],[5,2,0],[5,4,1],[5,7,0],[5,8,0],[5,8,1],[5,9,0],[5,10,1],[6,1,1],[6,2,0],[6,2,1],[6,4,0],[6,6,1],[6,7,0],[6,10,3],[7,1,0],[7,2,0],[7,4,2],[7,5,2],[7,6,0],[7,7,3],[7,8,0],[7,10,3]];
function tables(){main.innerHTML=`<section class="sec"><div class="wrap"><h1>${st('দরকারি ছক','Handy tables')}</h1><p style="margin:10px 0 22px">${st('পড়তে পড়তে আটকে গেলে এখানে দেখে নিন। আরবি শব্দে চাপ দিলে শোনা যায়।','Look things up here when you get stuck. Tap an Arabic word to hear it.')}</p>${TB.map(([b,n,k],i)=>{const li=L.findIndex(l=>l.bk==b&&l.no==n),l=L[li],r=l.r[k];return `<details data-bk="${b}" ${i?'':'open'}><summary>${inl(r.b,r.e)}</summary><div>${r.x.filter(x=>x.k=='B').map(table).join('')}<a href="#${li+1}/r">${lname(l)}</a></div></details>`}).join('')}</div></section>`}
const strip=t=>t.replace(/[\u064b-\u0652\u0670]/g,'').replace(/[أإآ]/g,'ا').toLowerCase();
function wordsPage(){let b=0,lim=40,oq=false;main.innerHTML=`<section class="sec"><div class="wrap"><h1>${st('সব শব্দ','All words')}</h1><p style="margin:8px 0 18px">${st('মোট '+bd(ALL.length)+' টা। বাংলা, English বা আরবিতে খুঁজুন।',`${ALL.length} words. Search in Bangla, English or Arabic.`)}</p><div class="f"><input type="search" id="s" autocomplete="off" aria-label="শব্দ খুঁজুন / Search words" placeholder="${plain('বই, book, كتاب','book, বই, كتاب')}"><div class="seg">${[0,1,2,3,4,5,6,7].map(x=>`<button data-b="${x}" aria-pressed="${!x}" aria-label="${x?plain('বই '+bd(x),'Book '+x):plain('সব বই','All books')}">${x?N(x):solo('সব বই','All books')}</button>`).join('')}</div><button class="btn" id="oq" aria-pressed="false">${icon(I.moon)}${inl('শুধু কুরআনের','In the Qur’an only')}</button></div><div id="wl"></div></div></section>`;
const f=()=>{const q=strip($('#s').value.trim()),r=ALL.filter(v=>(!oq||v.y)&&(!b||L[v.li].bk==b)&&strip(v.b+' '+v.e+' '+v.a+' '+v.p+' '+v.t).includes(q));$('#wl').innerHTML=r.length?`<div class="vl">${r.slice(0,lim).map(v=>word({...v,i:''})).join('')}</div>${r.length>lim?`<div class="row" style="justify-content:center;margin-top:20px"><button class="btn" id="mr">${inl('আরও দেখুন','Show more')}</button></div>`:''}`:`<p>${st('এই শব্দ এখানে নেই। অন্য বানানে চেষ্টা করুন।','No match. Try another spelling.')}</p>`;if($('#mr'))$('#mr').onclick=()=>{lim+=60;f()}};
$('#oq').onclick=()=>{oq=!oq;lim=40;$('#oq').setAttribute('aria-pressed',oq);f()};$('#s').oninput=()=>{lim=40;f()};$$('[data-b]').forEach(x=>x.onclick=()=>{b=+x.dataset.b;lim=40;$$('[data-b]').forEach(y=>y.setAttribute('aria-pressed',y==x));f()});f()}
function abc(){const H=[['بَ','যবর','fatḥah','আ','a','كَتَبَ'],['بِ','জের','kasrah','ই','i','مِنْ'],['بُ','পেশ','ḍammah','উ','u','هُوَ'],['بْ','সাকিন','sukūn','স্বর নেই, থেমে যায়','no vowel, stop','بَيْتٌ'],['بّ','তাশদীদ','shaddah','অক্ষর ডাবল হয়','the letter doubles','رَبٌّ'],['بً بٍ بٌ','তানউইন','tanwīn','আন, ইন, উন','an, in, un','كِتَابٌ'],['بَا بِي بُو','মাদ','long vowel','টেনে আ, ঈ, ঊ','long ā, ī, ū','فِي']];
main.innerHTML=`<div data-bk="1"><div class="lh"><div class="wrap"><div><h1>${ar('الْحُرُوفُ','big')}${st('অক্ষর ও হরকত','Letters and vowel signs')}</h1><div class="in0 rich">${two('আরবি ডান থেকে বামে লেখা হয়। ২৮টা অক্ষর, আর ছোট চিহ্ন দিয়ে আ-ই-উ বোঝানো হয়। আগে থেকে কুরআন পড়তে পারলে সোজা লেসন ১ এ যান।','Arabic is written from right to left. It has 28 letters, and small signs show the vowels. If you can already read the Qur’an, go straight to Lesson 1.')}</div></div></div></div>
<div class="body wrap"><h2>${st('২৮টা অক্ষর','The 28 letters')}</h2><p style="margin:6px 0 16px">${st('নিচের ছোট লেখাটা শব্দের শুরু, মাঝ ও শেষের রূপ।','The small line shows how the letter looks at the start, middle and end of a word.')}</p><div class="al">${AL.map(a=>`<button class="vc" data-say="${a[4]}">${ar(a[0],'big')}${st(a[1]+': '+a[2],a[5])}${ar(a[3],'fm')}</button>`).join('')}</div>
<h2 style="margin-top:44px">${st('হরকত','Vowel signs')}</h2>${table({r:[['চিহ্ন','নাম','শব্দ','উদাহরণ'],...H.map(h=>[h[0],h[1],h[3],h[5]])],e:[['Sign','Name','Sound','Example'],...H.map(h=>['',h[2],h[4],''])]})}
<div class="tip">${icon(I.tip)}<div class="rich">${two('বাংলা উচ্চারণ শুধু সাহায্যের জন্য। ح ع ص ض ط ظ ق এর মতো অক্ষর বাংলায় ঠিকমতো লেখা যায় না, একজন শিক্ষকের কাছে শুনে নেওয়া ভালো।','The Bangla pronunciation is only a guide. Letters like ح ع ص ض ط ظ ق cannot be written exactly in Bangla, so learn them from a teacher.')}</div></div></div>
<div class="foot wrap"><span></span><a class="btn p" href="#1">${inl('লেসন ১','Lesson 1')}${icon(I.right)}</a></div></div>`}

/* shell */
const NAV=[['home',I.home,'হোম','Home'],['lessons',I.book,'লেসন','Lessons'],['quran',I.moon,'কুরআন','Qur’an'],['review',I.again,'রিভিশন','Review'],['tables',I.grid,'ছক','Tables'],['words',I.find,'শব্দ','Words']];
function shell(cur){const k=/^\d+$|^abc$/.test(cur)?'lessons':cur;
$('#nv').innerHTML=NAV.map(n=>`<a href="#${n[0]}" ${n[0]==k?'aria-current="page"':''}>${solo(n[2],n[3])}</a>`).join('');
$('#tb').innerHTML=NAV.filter(n=>n[0]!='tables').map(n=>`<a href="#${n[0]}" ${n[0]==k?'aria-current="page"':''}>${icon(n[1])}${solo(n[2],n[3])}</a>`).join('');
$('#lg').innerHTML=mode=='both'?'বাং+EN':mode=='bn'?'বাংলা':'English'}
let cur='',popped=false,lastY=0;const pos={};if(history.scrollRestoration)history.scrollRestoration='manual';
addEventListener('scroll',()=>{lastY=scrollY},{passive:true});addEventListener('popstate',()=>{popped=!clicked;clicked=false});let clicked=false;
function route(force){const[h0,s]=(location.hash.slice(1)||'home').split('/');let h=h0;const P={home,lessons,quran,review,tables,words:wordsPage,abc};if(!P[h]&&!L[h-1])h='home';
const key=h+'/'+(s||'');if(key==cur&&!force)return;const same=cur.split('/')[0]==h&&/^\d/.test(h),back=popped;popped=false;if(cur&&!force)pos[cur]=lastY;cur=key;keyer=fkey=null;document.body.classList.remove('inq');if($('#sheet').open)$('#sheet').close();if(window.speechSynthesis)speechSynthesis.cancel();
P[h]?P[h](s):lesson(+h,s);shell(h);if(!force){main.classList.remove('go');void main.offsetWidth;main.classList.add('go')}
if(!force){if(same){const y=$('.steps').offsetTop-62;scrollTo(0,s&&s!='w'?y:0)}else scrollTo(0,back?pos[key]||0:0);main.focus({preventScroll:true})}}
function setMode(m){mode=m;store.set('mode',m);document.body.classList.remove('m-bn','m-en','m-both');document.body.classList.add('m-'+m);document.documentElement.lang=m=='en'?'en':'bn'}
const R=document.documentElement.style;
function settings(){const d=$('#set'),sg=(id,o,v)=>`<div class="seg" data-set="${id}">${o.map(x=>`<button data-x="${x[0]}" aria-pressed="${x[0]==v}">${x[1]}</button>`).join('')}</div>`,th=document.documentElement.dataset.theme,sz=store.get('arz',1);
d.innerHTML=`<div class="dl"><div class="sh"><h2>${st('সেটিং','Settings')}</h2><button class="ico" id="cl" aria-label="বন্ধ করুন / Close">${icon(I.x)}</button></div>
<div class="fd"><span>${inl('ভাষা','Language')}</span>${sg('mode',[['bn','বাংলা'],['both','বাংলা + EN'],['en','English']],mode)}</div>
<div class="fd"><span>${inl('রং','Theme')}</span>${sg('theme',[['light',inl('সাদা','Light')],['dark',inl('গাঢ়','Dark')]],th)}</div>
<div class="fd"><label for="az">${inl('আরবি লেখার আকার','Arabic text size')}</label><input type="range" id="az" min=".8" max="1.5" step=".05" value="${sz}">${ar('بِسْمِ اللَّهِ','big')}</div>
<div class="fd"><label for="sr">${inl('উচ্চারণের গতি','Voice speed')}</label><input type="range" id="sr" min=".5" max="1.1" step=".1" value="${rate}"></div>
<div class="sw"><label for="ptr">${inl('বাংলা উচ্চারণ দেখান','Show Bangla pronunciation')}</label><input type="checkbox" id="ptr" ${document.body.classList.contains('x-tr')?'':'checked'}></div>
<button class="btn" id="rs">${inl('সব অগ্রগতি মুছুন','Reset all progress')}</button></div>`;
$('#cl').onclick=()=>d.close();$$('[data-x]',d).forEach(b=>b.onclick=()=>{const k=b.parentNode.dataset.set,v=b.dataset.x;if(k=='mode'){setMode(v);route(true)}else{document.documentElement.dataset.theme=v;store.set('dark',v=='dark')}settings()});
$('#az').oninput=e=>{R.setProperty('--arz',e.target.value);store.set('arz',+e.target.value)};$('#sr').onchange=e=>{rate=+e.target.value;store.set('rate',rate);speak('السَّلَامُ عَلَيْكُمْ')};
$('#ptr').onchange=e=>{document.body.classList.toggle('x-tr',!e.target.checked);store.set('notr',!e.target.checked)};
let arm=0;$('#rs').onclick=()=>{if(!arm){arm=1;$('#rs').innerHTML=inl('নিশ্চিত? আবার চাপ দিন','Sure? Tap again');return}done=[];seen={};box={};days=[];sdone=[];store.set('sura',[]);store.set('pos','');['done','seen','box','days'].forEach(k=>store.set(k,k=='done'||k=='days'?[]:{}));d.close();location.hash='home';route(true)};
if(!d.open)d.showModal()}
document.addEventListener('click',e=>{if(e.target.closest('a[href^="#"],[data-go]')){clicked=true;setTimeout(()=>clicked=false,80)}const y=e.target.closest('[data-y]');if(y){const v=BYA[y.dataset.y];$('#sheet').innerHTML=`<div class="dl"><div class="sh"><h2>${ar(v.a)} ${solo(v.b,v.e)}</h2><button class="ico" data-x aria-label="বন্ধ করুন / Close">${icon(I.x)}</button></div>${ayah(v.y,'mini')}<p class="src">${st('অনুবাদ: মুহিউদ্দীন খান','Translation: Saheeh International')}</p></div>`;$('#sheet').showModal()}const s=e.target.closest('[data-say]');if(s)speak(s.dataset.say);const g=e.target.closest('[data-go]');if(g)location.hash=g.dataset.go});
$('#set').addEventListener('click',e=>{if(e.target==$('#set'))$('#set').close()});$('#sheet').addEventListener('click',e=>{if(e.target==$('#sheet')||e.target.closest('[data-x]'))$('#sheet').close()});
$('#gr').onclick=settings;$('#lg').onclick=()=>{setMode({both:'bn',bn:'en',en:'both'}[mode]);route(true);toast(mode=='bn'?'শুধু বাংলা':'বাংলা ও English দুটোই',mode=='en'?'English only':'Both')};
document.addEventListener('keydown',e=>{if(fkey&&!/INPUT/.test(e.target.tagName)&&!(e.key==' '&&e.target.closest('button'))&&fkey(e.key))e.preventDefault();if(keyer&&/^[1-4]$/.test(e.key)&&!/INPUT/.test(e.target.tagName))keyer(+e.key)});
setMode(mode);document.documentElement.dataset.theme=store.get('dark',matchMedia('(prefers-color-scheme:dark)').matches)?'dark':'light';R.setProperty('--arz',store.get('arz',1));document.body.classList.toggle('x-tr',store.get('notr',false));
addEventListener('hashchange',()=>route());route();
}
