import puppeteer from 'puppeteer-core';
import fs from 'fs';
const URL=process.argv[2]||'file:///workspace/ai_gdp/Nhom05_SanPham.html';
const OUT='/workspace/ai_gdp/screenshots';fs.mkdirSync(OUT,{recursive:true});
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-gpu']});
const res={errors:[],external:[]};
const p=await b.newPage();
await p.setRequestInterception(true);
p.on('request',r=>{const u=r.url();if(u.startsWith('file:')||u===URL||u.startsWith(URL.split('#')[0]))r.continue();else if(u.startsWith('data:'))r.continue();else{res.external.push(u);r.abort()}});
p.on('pageerror',e=>res.errors.push('pageerror: '+e.message));
p.on('console',m=>{if(m.type()==='error')res.errors.push('console: '+m.text())});
await p.setViewport({width:1440,height:900});
const resp=await p.goto(URL,{waitUntil:'load'});res.status=resp&&resp.status();
await new Promise(r=>setTimeout(r,800));
// biểu đồ
res.charts=await p.$$eval('.chart',cs=>cs.map(c=>({id:c.id,svg:!!c.querySelector('svg'),n:c.querySelectorAll('svg *').length})));
res.emptyCharts=res.charts.filter(c=>!c.svg||c.n<10).map(c=>c.id);
// tiêu đề không nghi vấn
const heads=await p.$$eval('h1,h2,h3,h4,nav a,title',hs=>hs.map(h=>h.textContent.trim()));
const bad=/\?|là gì|tại sao|vì sao|như thế nào|thế nào|ra sao|bao nhiêu|\bcó\b.*\bkhông\b|phải không|hay không|\bđâu\b|\bnào\b|\bgì\b/i;
res.headingCount=heads.length;res.badHeadings=heads.filter(h=>bad.test(h));
// slider dự báo
const fc0=await p.evaluate(()=>JSON.stringify(window.__fc));
await p.evaluate(()=>{const s=document.getElementById('fH');s.value=10;s.dispatchEvent(new Event('input'))});
const fc1=await p.evaluate(()=>window.__fc);
await p.evaluate(()=>{const s=document.getElementById('fG');s.value=3;s.dispatchEvent(new Event('input'))});
const fc2=await p.evaluate(()=>window.__fc);
await p.evaluate(()=>{const s=document.getElementById('fModel');s.value='poly';s.dispatchEvent(new Event('input'));const d=document.getElementById('fDeg');d.value=3;d.dispatchEvent(new Event('input'))});
const fc3=await p.evaluate(()=>window.__fc);
res.slider={before:JSON.parse(fc0).fy.length,afterH:fc1.fy.length,wiChanged:fc1.wi[0]!==fc2.wi[0],modelPolyDeg3:fc3.kind==='poly'&&fc3.deg===3,polyDegSynced:await p.evaluate(()=>document.getElementById('polyDeg').value),rowsTable:await p.$$eval('#fTable tbody tr',r=>r.length)};
await p.evaluate(()=>{const s=document.getElementById('fModel');s.value='holt';s.dispatchEvent(new Event('input'));const d=document.getElementById('fDeg');d.value=2;d.dispatchEvent(new Event('input'));const h=document.getElementById('fH');h.value=5;h.dispatchEvent(new Event('input'));const g=document.getElementById('fG');g.value=8;g.dispatchEvent(new Event('input'))});
// số liệu mô hình cho đối chiếu
res.js=await p.evaluate(()=>{const t=window.__test;const g=t.gd.run(600);t.gd.reset();const m=t.mlp.finish();return{EV:t.EV(),corr:t.CORR,corrYears:t.corrYears,holtFull:{a:t.holtFull.alpha,b:t.holtFull.beta,l:t.holtFull.level,t:t.holtFull.trend,s:t.holtFull.sigma},km:t.km(),gd:g,mulberry:t.mulberry(42,5),fc:t.fcAll(),mlpLoss:m.losses[m.losses.length-1]}});
// race
await p.evaluate(()=>window.__race.set(2007.5));
res.raceYear=await p.$eval('#raceYearO',e=>e.textContent);
await p.evaluate(()=>window.__race.set(2025));
// dark mode
await p.click('#themeBtn');res.dark=await p.evaluate(()=>document.documentElement.classList.contains('dark'));await p.click('#themeBtn');
res.hScroll=await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth);
await p.screenshot({path:OUT+'/desktop_1440.png'});
await p.screenshot({path:OUT+'/desktop_full.png',fullPage:true});
for(const id of ['s2','s4','s6']){const e=await p.$('#'+id);await e.screenshot({path:`${OUT}/desktop_${id}.png`})}
// mobile
const m=await b.newPage();m.on('pageerror',e=>res.errors.push('mobile pageerror: '+e.message));
await m.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await m.goto(URL,{waitUntil:'load'});await new Promise(r=>setTimeout(r,800));
res.mobileHScroll=await m.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
res.mobileWide=await m.evaluate(()=>[...document.querySelectorAll('body *')].filter(e=>{const r=e.getBoundingClientRect();return r.right>window.innerWidth+1&&!e.closest('.tw')&&!e.closest('nav')}).slice(0,10).map(e=>e.tagName+'#'+e.id+'.'+e.className));
await m.screenshot({path:OUT+'/mobile_390.png'});
await m.screenshot({path:OUT+'/mobile_full.png',fullPage:true});
for(const id of ['s2','s4','s6']){const e=await m.$('#'+id);await e.screenshot({path:`${OUT}/mobile_${id}.png`})}
await b.close();
fs.writeFileSync('/workspace/ai_gdp/tests/js_results.json',JSON.stringify(res.js));
delete res.js;delete res.charts;console.log(JSON.stringify(res,null,1));
