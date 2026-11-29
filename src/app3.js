/* ========== khung trang ========== */
document.querySelectorAll('.ly').forEach(e=>e.textContent=LAST);
$('lu').textContent=DATA.meta['NY.GDP.MKTP.CD'].lastupdated;document.querySelectorAll('.lu2').forEach(e=>e.textContent=DATA.meta['NY.GDP.MKTP.CD'].lastupdated);$('fetched').textContent=DATA.fetched;
const secs=[...document.querySelectorAll('section.sec')];
$('toc').innerHTML=secs.map((s,i)=>`<a href="#${s.id}"><span>${String(i+1).padStart(2,'0')}</span>${s.dataset.nav}</a>`).join('');
const navA=[...document.querySelectorAll('#toc a')];
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){navA.forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+e.target.id));const a=navA.find(a=>a.classList.contains('on'));if(a)a.scrollIntoView({block:'nearest',inline:'nearest'})}}),{rootMargin:'-45% 0px -50% 0px'});
secs.forEach(s=>io.observe(s));
const themeBtn=$('themeBtn');
function setTheme(d){document.documentElement.classList.toggle('dark',d);themeBtn.textContent=d?'NỀN SÁNG':'NỀN TỐI';try{localStorage.setItem('gdpvn_theme',d?'dark':'light')}catch(e){}RENDER.forEach(f=>f())}
themeBtn.onclick=()=>setTheme(!document.documentElement.classList.contains('dark'));
try{if(localStorage.getItem('gdpvn_theme')==='dark')document.documentElement.classList.add('dark'),themeBtn.textContent='NỀN SÁNG'}catch(e){}
let rzT,lastW=window.innerWidth;window.addEventListener('resize',()=>{if(Math.abs(window.innerWidth-lastW)<4)return;lastW=window.innerWidth;clearTimeout(rzT);rzT=setTimeout(()=>RENDER.forEach(f=>f()),150)});
const iOf=y=>YRS.indexOf(y);const at=(c,y)=>V(c)[iOf(y)];

/* ========== 01 tổng quan ========== */
(function(){const g0=GDP[0],g1=GDP[N-1];
 $('overviewLead').innerHTML=`Năm ${LAST}, GDP Việt Nam đạt <b>${nf(g1,1)} tỷ USD</b>, gấp <b>${nf(g1/g0,0)} lần</b> năm 1990 (${nf(g0,1)} tỷ USD). Tăng trưởng thực bình quân 1990–${LAST} là <b>${nf(mean(V('NY.GDP.MKTP.KD.ZG')),2)}%/năm</b>; chỉ hai năm 2020–2021 tụt dưới 3%.`;
 const K=[['GDP','NY.GDP.MKTP.CD',v=>nf(v/1e9,1),'tỷ USD'],['Tăng trưởng thực','NY.GDP.MKTP.KD.ZG',v=>nf(v,2),'%'],['GDP bình quân đầu người','NY.GDP.PCAP.CD',v=>nf(v,0),'USD'],['FDI ròng vào','BX.KLT.DINV.CD.WD',v=>nf(v/1e9,2),'tỷ USD'],
  ['Xuất khẩu','NE.EXP.GNFS.ZS',v=>nf(v,1),'% GDP'],['Lạm phát CPI','FP.CPI.TOTL.ZG',v=>nf(v,2),'%'],['Dịch vụ','NV.SRV.TOTL.ZS',v=>nf(v,1),'% GDP'],['Dân số','SP.POP.TOTL',v=>nf(v/1e6,1),'triệu']];
 const L=$('ledger');function draw(){L.innerHTML='';K.forEach(([l,c,f,u])=>{const a=V(c),v=a[N-1],p=a[N-2];const d=document.createElement('div');d.className='kpi';
  const diff=v-p,rel=/ZS|ZG/.test(c)?`${diff>=0?'+':''}${nf(diff,2)} điểm %`:`${diff>=0?'+':''}${nf(diff/p*100,1)}%`;
  d.innerHTML=`<div class="l">${l}</div><b>${f(v)} <small>${u}</small></b><div class="d">so với ${LAST-1}: <span class="${diff>=0?'up':''}">${rel}</span></div>`;const s=el('svg',{'aria-hidden':'true'},d);L.appendChild(d);spark(s,a)})}
 reg(draw)})();

/* ========== 02 bar chart race ========== */
(function(){const C=Object.keys(DATA.asean),box=$('race');let t=1990,play=false,last=0,pos={};const ys=$('raceYear'),yo=$('raceYearO');
 const val=(c,tt)=>{const a=DATA.asean[c],i=Math.min(N-2,Math.floor(tt-1990)),f=tt-1990-i;return(a[i]*(1-f)+a[i+1]*f)/1e9};
 function frame(){box.innerHTML='';const W=Math.max(300,box.clientWidth||640),rowH=W<520?26:32,H=rowH*C.length+56,ml=W<520?82:100,mr=W<520?58:76;
  const svg=el('svg',{viewBox:`0 0 ${W} ${H}`,role:'img','aria-label':'Biểu đồ động GDP ASEAN'},box);
  const vs=C.map(c=>({c,v:val(c,t)})).sort((a,b)=>b.v-a.v);const log=$('raceScale').value==='log';
  const mx=vs[0].v*1.02,mn=0.5;const X=v=>log?ml+(Math.log(v/mn))/(Math.log(mx/mn))*(W-ml-mr):ml+v/mx*(W-ml-mr);
  (log?logTicks(mn,mx):niceTicks(0,mx,W<520?3:5)).forEach(tk=>{el('line',{x1:X(tk),x2:X(tk),y1:22,y2:H-26,class:'gl'},svg);el('text',{x:X(tk),y:16,'text-anchor':'middle',class:'ax'},svg,shortN(tk))});
  vs.forEach((o,r)=>{const tgt=28+r*rowH;pos[o.c]=pos[o.c]==null||!play?tgt:pos[o.c]+(tgt-pos[o.c])*0.25;const y=pos[o.c],isVN=o.c==='Việt Nam';
   const w=Math.max(1,X(Math.max(o.v,mn))-ml);el('rect',{x:ml,y,width:w,height:rowH-7,fill:isVN?color('--acc'):(r%2?color('--g3'):color('--g2'))},svg);
   el('text',{x:ml-6,y:y+rowH/2,'text-anchor':'end',fill:color('--ink'),'font-size':W<520?11:13,'font-weight':isVN?700:400},svg,o.c);
   el('text',{x:ml+w+5,y:y+rowH/2,fill:color('--ink'),'font-size':W<520?11:12,'font-weight':isVN?700:400},svg,nf(o.v,o.v<100?1:0))});
  el('text',{x:W-10,y:H-34,'text-anchor':'end',fill:color('--ink'),'font-size':W<520?34:52,'font-weight':700,'font-family':'Georgia,serif',opacity:.85},svg,Math.floor(t+1e-6));
  const rk=vs.findIndex(o=>o.c==='Việt Nam')+1,tot=vs.reduce((s,o)=>s+o.v,0);
  el('text',{x:W-10,y:H-10,'text-anchor':'end',class:'ax'},svg,`Tổng ASEAN: ${nf(tot,0)} tỷ USD · Việt Nam hạng ${rk}`);
  el('text',{x:ml,y:H-10,class:'ax'},svg,'tỷ USD');
  ys.value=t;yo.textContent=Math.floor(t+1e-6)}
 function loop(ts){if(!play)return;const dt=last?(ts-last)/1000:0;last=ts;t=Math.min(LAST,t+dt*0.9*+$('raceSpeed').value);frame();if(t>=LAST){play=false;$('racePlay').textContent='Phát';return}requestAnimationFrame(loop)}
 $('racePlay').onclick=()=>{if(t>=LAST)t=1990;play=!play;$('racePlay').textContent=play?'Tạm dừng':'Phát';last=0;if(play)requestAnimationFrame(loop)};
 $('raceReset').onclick=()=>{play=false;t=1990;$('racePlay').textContent='Phát';frame()};
 ys.oninput=()=>{play=false;$('racePlay').textContent='Phát';t=+ys.value;frame()};$('raceScale').onchange=frame;
 const r90=C.map(c=>[c,DATA.asean[c][0]]).sort((a,b)=>b[1]-a[1]).findIndex(a=>a[0]==='Việt Nam')+1,rL=C.map(c=>[c,DATA.asean[c][N-1]]).sort((a,b)=>b[1]-a[1]).findIndex(a=>a[0]==='Việt Nam')+1;
 $('raceNote').textContent=`Việt Nam xếp hạng ${r90} năm 1990 và hạng ${rL} năm ${LAST} trong 10 nước.`;
 window.__race={set:v=>{t=v;frame()}};reg(frame)})();

/* ========== 03 EDA ========== */
reg(()=>lineChart($('cGdp'),{series:[{name:'GDP',x:YRS,y:GDP,c:'--acc',w:2.4,area:true}],tf:v=>nf(v,1)+' tỷ USD',label:'GDP Việt Nam'}));
reg(()=>{const g=V('NY.GDP.MKTP.KD.ZG'),mn=Math.min(...g);lineChart($('cGrowth'),{bars:YRS.map((x,i)=>({x,y:g[i],c:g[i]===mn?'--acc':'--g2'})),barName:'Tăng trưởng',tf:v=>nf(v,2)+'%',hline:mean(g),hlab:'TB '+nf(mean(g),2)+'%',label:'Tăng trưởng'})});
reg(()=>lineChart($('cPc'),{series:[{name:'GDP/người',x:YRS,y:V('NY.GDP.PCAP.CD'),c:'--ink',w:2.2,dots:true,r:2}],log:true,tf:v=>nf(v,0)+' USD',label:'GDP bình quân đầu người'}));
reg(()=>{legend('lgSector',[{n:'Dịch vụ',c:'--ink'},{n:'Công nghiệp và xây dựng',c:'--acc'},{n:'Nông, lâm, thuỷ sản',c:'--g2',dash:1}]);
 lineChart($('cSector'),{series:[{name:'Dịch vụ',x:YRS,y:V('NV.SRV.TOTL.ZS'),c:'--ink'},{name:'Công nghiệp',x:YRS,y:V('NV.IND.TOTL.ZS'),c:'--acc'},{name:'Nông nghiệp',x:YRS,y:V('NV.AGR.TOTL.ZS'),c:'--g2',dash:'6 4'}],tf:v=>nf(v,1)+'%',ymax:50})});
reg(()=>{legend('lgTrade',[{n:'FDI, % GDP (trái)',c:'--acc'},{n:'Xuất khẩu, % GDP (phải)',c:'--ink',dash:1}]);
 lineChart($('cTrade'),{y2:true,series:[{name:'FDI',x:YRS,y:V('BX.KLT.DINV.WD.GD.ZS'),c:'--acc',w:2.2},{name:'Xuất khẩu',x:YRS,y:V('NE.EXP.GNFS.ZS'),c:'--ink',dash:'6 4',axis2:true}],tf:v=>nf(v,1)+'%'})});
reg(()=>{const a=V('FP.CPI.TOTL.ZG');const xs=YRS.filter((y,i)=>a[i]!=null);lineChart($('cInf'),{bars:xs.map(x=>({x,y:at('FP.CPI.TOTL.ZG',x),c:at('FP.CPI.TOTL.ZG',x)>10?'--acc':'--g2'})),barName:'Lạm phát',tf:v=>nf(v,2)+'%',xmin:1990,xmax:LAST})});
/* tương quan */
const CORR_VARS=[['GDP','NY.GDP.MKTP.CD'],['Tăng trưởng','NY.GDP.MKTP.KD.ZG'],['GDP/người','NY.GDP.PCAP.CD'],['Nông nghiệp','NV.AGR.TOTL.ZS'],['Công nghiệp','NV.IND.TOTL.ZS'],['Dịch vụ','NV.SRV.TOTL.ZS'],['FDI %GDP','BX.KLT.DINV.WD.GD.ZS'],['Xuất khẩu %GDP','NE.EXP.GNFS.ZS'],['Lạm phát','FP.CPI.TOTL.ZG']];
function pearson(a,b){const ma=mean(a),mb=mean(b);let s=0,sa=0,sb=0;for(let i=0;i<a.length;i++){s+=(a[i]-ma)*(b[i]-mb);sa+=(a[i]-ma)**2;sb+=(b[i]-mb)**2}return s/Math.sqrt(sa*sb)}
const corrIdx=YRS.map((y,i)=>i).filter(i=>CORR_VARS.every(v=>V(v[1])[i]!=null));
const CORR=CORR_VARS.map(a=>CORR_VARS.map(b=>pearson(pick(V(a[1]),corrIdx),pick(V(b[1]),corrIdx))));
$('corrYears').textContent=`${YRS[corrIdx[0]]}–${YRS[corrIdx[corrIdx.length-1]]}`;
(function(){const p=[];for(let i=0;i<9;i++)for(let j=i+1;j<9;j++)p.push([CORR[i][j],i,j]);p.sort((a,b)=>b[0]-a[0]);const n=p[p.length-1];
 const f=q=>`${CORR_VARS[q[1]][0]} và ${CORR_VARS[q[2]][0]} (r = ${nf(q[0],2)})`;
 $('corrText').innerHTML=`Cặp dương mạnh nhất: <b>${f(p[0])}</b>, tiếp theo là ${f(p[1])}. Cặp âm mạnh nhất: <b>${f(n)}</b>: khi xuất khẩu và quy mô kinh tế tăng, tỷ trọng nông nghiệp giảm, đúng với quá trình công nghiệp hoá.`})();
reg(()=>{const box=$('cCorr');box.innerHTML='';const BW=Math.max(300,box.clientWidth||600),n=9,ml=BW<520?78:104,mt=BW<520?78:96,cs=Math.min(48,(BW-ml-6)/n),W=ml+cs*n+6,H=mt+cs*n+6;
 const svg=el('svg',{viewBox:`0 0 ${W} ${H}`},box);const acc=color('--acc'),ink=color('--g1');
 CORR_VARS.forEach((v,i)=>{el('text',{x:ml-6,y:mt+cs*i+cs/2+4,'text-anchor':'end',class:'ax'},svg,v[0]);const tx=ml+cs*i+cs/2;el('text',{x:tx,y:mt-6,transform:`rotate(-55 ${tx} ${mt-6})`,class:'ax'},svg,v[0])});
 CORR.forEach((r,i)=>r.forEach((c,j)=>{const rc=el('rect',{x:ml+cs*j,y:mt+cs*i,width:cs-1,height:cs-1,fill:c>=0?acc:ink,opacity:Math.max(.05,Math.abs(c))},svg);
  if(cs>34)el('text',{x:ml+cs*j+cs/2,y:mt+cs*i+cs/2+4,'text-anchor':'middle','font-size':10,fill:Math.abs(c)>.55?color('--paper'):color('--ink'),'pointer-events':'none'},svg,nf(c,2));
  const sh=ev=>showTip(`${CORR_VARS[i][0]} × ${CORR_VARS[j][0]}<br>r = ${nf(c,3)}`,ev);rc.addEventListener('pointermove',sh);rc.addEventListener('pointerdown',sh);rc.addEventListener('pointerleave',hideTip)}))});
