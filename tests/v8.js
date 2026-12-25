const {chromium}=require('playwright');const F='file://'+require('path').resolve(__dirname,'..')+'/dist/Madinah-Arabic.html';
(async()=>{const b=await chromium.launch();
const play=async(mode,les,shot)=>{const p=await b.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});p.on('pageerror',e=>console.log('ERR',les[0],e.message));
 await p.goto(F);await p.evaluate(m=>localStorage.setItem('mdn_mode',JSON.stringify(m)),mode);await p.goto(F+'#'+les[0]+'/p');await p.reload();
 for(const n of les){await p.evaluate(n=>{location.hash=n+'/p'},n);await p.waitForTimeout(30);let k=0,types=[];
  while(await p.$('.qz .ask')){if(++k>14){console.log('LOOP',n);break}
   const t=await p.evaluate(()=>{const q=document.querySelector('#qa');if(q.querySelector('.tiles'))return 'build';if(q.querySelector('[data-s]'))return 'match';const o=[...q.querySelectorAll('.op')].map(x=>x.innerText.trim());if(new Set(o).size!=o.length||o.some(x=>!x)||(o.length!=4&&o.length!=3))return 'BADOPS '+o.join('|');return 'ops'});
   types.push(t[0]);if(t.startsWith('BAD'))console.log(n,t);
   if(shot&&k==1&&n==les[0])await p.screenshot({path:'shots/v_'+shot+'1.png'});
   if(t=='build'){while(await p.$('.tiles .tile:not([disabled])'))await p.click('.tiles .tile:not([disabled])');if(shot&&n==les[0])await p.screenshot({path:'shots/v_'+shot+'2.png'});await p.click('#ck')}
   else if(t=='match'){if(shot&&n==les[0])await p.screenshot({path:'shots/v_'+shot+'3.png'});const ws=await p.$$eval('[data-s=m]',e=>e.map(x=>x.dataset.w));for(const w of ws){await p.click(`[data-s=m][data-w="${w}"]`);await p.click(`[data-s=a][data-w="${w}"]`)}}
   else await p.click('.op');
   if(shot&&t=='build'&&n==les[0])await p.screenshot({path:'shots/v_'+shot+'4.png'});
   await p.click('#nx')}
  if(!await p.$('.sc0'))console.log('NOEND',n);if(n==les[0]){console.log(mode,n,types.join(''),(await p.innerText('.sc0')));if(shot)await p.screenshot({path:'shots/v_'+shot+'5.png'})}}
 await p.close()};
const R=(a,z)=>Array.from({length:z-a+1},(_,i)=>a+i);
const ui=async()=>{const p=await b.newPage({viewport:{width:390,height:844}});p.on('pageerror',e=>console.log('ERR ui',e.message));await p.goto(F+'#6/w');
 await p.click('[data-v=card]');await p.screenshot({path:'shots/v_c1.png'});await p.click('.card');await p.screenshot({path:'shots/v_c2.png'});let n=0;while(await p.$('.card')){await p.click(await p.$('[data-g]')?`[data-g="${n++%3?1:0}"]`:'.card')}
 console.log('cards',(await p.innerText('.fin h2,.fin h3')).replace(/\n/g,' '));await p.click('#fe');
 await p.evaluate(()=>{location.hash='6/d'});await p.waitForTimeout(60);await p.click('#hm');await p.click('.bub');await p.screenshot({path:'shots/v_d.png'});
 await p.click('#gr');await p.screenshot({path:'shots/v_s.png'});await p.click('[data-x=en]');await p.click('[data-x=dark]');await p.click('#cl');await p.screenshot({path:'shots/v_e.png'});
 await p.evaluate(()=>{location.hash='words'});await p.waitForTimeout(60);await p.fill('#s','كتاب');console.log('search',await p.$$eval('.vr',x=>x.length));await p.fill('#s','mosque');console.log(await p.$$eval('.vr',x=>x.length));
 await p.evaluate(()=>{location.hash='home'});await p.waitForTimeout(60);await p.close()};
const J=[()=>play('both',R(1,12),'a'),()=>play('en',R(13,24)),()=>play('bn',R(25,36)),()=>play('both',R(37,48)),()=>play('en',R(49,60)),()=>play('bn',R(61,71)),ui,()=>play('en',R(72,81)),()=>play('bn',R(72,81)),()=>play('en',R(82,92)),()=>play('bn',R(82,92)),()=>play('en',R(93,97)),()=>play('en',R(98,102)),()=>play('bn',R(93,97)),()=>play('bn',R(98,102)),()=>play('en',R(103,107)),()=>play('en',R(108,112)),()=>play('bn',R(103,107)),()=>play('bn',R(108,112)),()=>play('en',R(113,118)),()=>play('bn',R(119,123)),()=>play('bn',R(113,118)),()=>play('en',R(119,123))];await Promise.all(process.argv.slice(2).map(i=>J[i]()));console.log('ok',process.argv.slice(2).join());await b.close()})()
