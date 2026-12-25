const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const O='shots/';const g=async(n,w,h,H,f,c='light')=>{const x=await b.newContext({viewport:{width:w,height:h},colorScheme:c,permissions:['clipboard-read','clipboard-write']});const p=await x.newPage();p.on('pageerror',e=>console.log(n,'ERR',e.message));await p.goto('http://localhost:8123/website/#'+H);await p.waitForTimeout(1200);await f(p);await p.waitForTimeout(900);await p.screenshot({path:O+n+'.png'});await x.close()};
await Promise.all([
g('e0',1280,900,'8/q',async p=>{await p.click('.ay [data-cite]');await p.waitForTimeout(700);await p.click('[data-cp]');console.log(await p.evaluate(()=>navigator.clipboard.readText()))}),
g('e1',1280,900,'read/2:255',async p=>{await p.click('.rv[data-k="2:255"] [data-cite]');await p.waitForTimeout(500);await p.click('[data-img]');await p.waitForTimeout(1500);const d=await p.evaluate(()=>document.querySelector('.vp img').src);require('fs').writeFileSync(O+'vp.png',Buffer.from(d.split(',')[1],'base64'))}),
g('e2',1280,900,'quran',async p=>{await p.fill('#ls','ধৈর্য');await p.waitForTimeout(1500);console.log(await p.evaluate(()=>document.querySelector('#lv h2')?.innerText))}),
g('e3',390,844,'8/q',async p=>{await p.click('.ay [data-cite]')}),
g('e4',1280,900,'read/18',async p=>{await p.click('[data-m="1"]')},'dark'),
g('e5',1280,900,'read/18:100',async p=>{console.log('scr',await p.evaluate(()=>[scrollY,document.querySelector('#ra1').value,document.querySelectorAll('.rv').length]));await p.click('[data-fav="18:100"]')},'dark')]);await b.close()})()
