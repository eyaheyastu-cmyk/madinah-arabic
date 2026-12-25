const {chromium}=require('playwright');
const F='file://'+require('path').resolve(__dirname,'..')+'/dist/Madinah-Arabic.html';
const run=async(b,w,h,n,mode)=>{
  const p=await b.newPage({viewport:{width:w,height:h},colorScheme:n=='k'?'dark':'light'});
  p.on('pageerror',e=>console.log(n,'ERR',e.message));p.on('console',m=>m.type()=='error'&&console.log(n,m.text()));
  await p.goto(F);await p.evaluate(m=>localStorage.setItem('mdn_mode',JSON.stringify(m)),mode);await p.reload();
  const rs=['home','lessons/1','lessons/2','lessons/3','lessons/4','lessons/5','lessons/6','lessons/7','lessons/8','top','me','tafheem','tafheem/36','tafheem/2:255','tafheem/999','tafheem/2:999','review','review/cards','review/pairs','review/sprint','review/gap','review/listen','review/mix','tables','words','abc','quran','quran/dua','quran/all',...Array.from({length:21},(_,i)=>'quran/'+i)];
  const [A,Z]=(process.argv[2]||'1-123').split('-').map(Number);for(let i=A;i<=Z;i++)for(const s of 'wrdqp')rs.push(i+'/'+s);
  const bad=await p.evaluate(async rs=>{const out=[];for(const r of rs){location.hash=r;await new Promise(f=>setTimeout(f,12));const m=document.querySelector('#main'),t=m.innerText;
    const o=[];if(document.documentElement.scrollWidth>innerWidth)o.push('wide '+document.documentElement.scrollWidth);if(/undefined|NaN|\[|\]/.test(t))o.push('txt '+t.match(/.{0,25}(undefined|NaN|\[|\]).{0,20}/)[0]);
    if(document.body.className.includes('m-en')&&/[\u0980-\u09ff]/.test([...m.querySelectorAll(':not(.tr)')].filter(e=>!e.children.length&&e.offsetParent&&!e.closest('.tr')).map(e=>e.innerText).join(' ')))o.push('bangla '+[...m.querySelectorAll('*')].filter(e=>!e.children.length&&e.offsetParent&&!e.closest('.tr')&&/[\u0980-\u09ff]/.test(e.innerText)).map(e=>e.innerText).slice(0,3).join('/'));
    if(document.body.className.includes('m-en')&&[...m.querySelectorAll('.e')].some(e=>!e.textContent.trim()&&e.offsetParent!==null))o.push('empty en');
    for(const e of m.querySelectorAll('.op,.vc,.vr,.btn,.bb,.lc,.tip,.wd,.sc1,.ay,.qb,.wt,.tb1,.gc,.now>a,.bdg>div,.mg4>div'))if(e.scrollWidth>e.clientWidth+2){o.push('clip '+e.className+' '+e.innerText.slice(0,30));break}
    if(o.length)out.push(r+': '+o.join('; '))}return out},rs);
  console.log(n,rs.length,'routes, problems:',bad.length);console.log(bad.slice(0,14).join('\n'));
  if(n!='x'&&n!='k'||n=='k')for(const r of []){await p.evaluate(r=>{location.hash=r},r);await p.waitForTimeout(450);await p.evaluate(()=>scrollTo(0,0));await p.screenshot({path:`u_${n}_${r.replace('/','')}.png`,fullPage:true,clip:{x:0,y:0,width:w,height:w<500?2100:1500}})}
  await p.close()};
(async()=>{const b=await chromium.launch();await Promise.all([run(b,1280,860,'d','both'),run(b,390,844,'m','both'),run(b,390,844,'k','en'),run(b,720,900,'x','bn')]);await b.close()})();
