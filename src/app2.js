/* ========== thư viện biểu đồ SVG tự viết ========== */
const RENDER=[];const reg=fn=>{RENDER.push(fn);fn();return fn};
function niceTicks(lo,hi,n=5){if(hi===lo){hi=lo+1}const span=hi-lo,step0=span/n,mag=10**Math.floor(Math.log10(step0)),f=step0/mag;
 const step=(f<1.5?1:f<3?2:f<7?5:10)*mag,t=[];for(let v=Math.ceil(lo/step)*step;v<=hi+1e-9*step;v+=step)t.push(+v.toFixed(10));return t}
function logTicks(lo,hi){const t=[];for(let e=Math.floor(Math.log10(lo));e<=Math.ceil(Math.log10(hi));e++)for(const m of[1,2,5]){const v=m*10**e;if(v>=lo*0.999&&v<=hi*1.001)t.push(v)}return t}
const shortN=v=>{const a=Math.abs(v);return a>=1e3?nf(v/1e3,a>=1e4?0:1)+'k':a>=100?nf(v,0):a>=10?nf(v,a%1?1:0):nf(v,Math.abs(v%1)>1e-9?(a<1?2:1):0)};
const tip=$('tip');
function showTip(html,ev){tip.innerHTML=html;tip.style.display='block';const r=tip.getBoundingClientRect();let x=ev.pageX+14,y=ev.pageY-r.height-10;
 if(x+r.width>window.scrollX+document.documentElement.clientWidth-6)x=ev.pageX-r.width-14;if(y<window.scrollY+4)y=ev.pageY+16;tip.style.left=x+'px';tip.style.top=y+'px'}
const hideTip=()=>tip.style.display='none';
function dims(box,o){const W=Math.max(300,box.clientWidth||640);const H=o.h||Math.round(Math.min(380,Math.max(210,W*0.56)));return{W,H}}
function color(c){return c&&c.startsWith('--')?css(c):c}
/* lineChart: series [{name,x,y,c,w,dash,dots,area,axis2}] bars [{x,y,c}] band {x,lo,hi} */
function lineChart(box,o){box.innerHTML='';const{W,H}=dims(box,o);const m={l:o.ml||44,r:o.y2?44:12,t:12,b:24};
 const svg=el('svg',{viewBox:`0 0 ${W} ${H}`,role:'img','aria-label':o.label||''},box);
 const S=o.series||[],B=o.bars||[];
 const xs=[];S.forEach(s=>xs.push(...s.x));B.forEach(b=>xs.push(b.x));if(o.band)xs.push(...o.band.x);
 if(!xs.length)xs.push(0,1);const x0=o.xmin??Math.min(...xs);let x1=o.xmax??Math.max(...xs);if(x1<=x0)x1=x0+1;
 const ys=[];S.filter(s=>!s.axis2).forEach(s=>s.y.forEach(v=>v!=null&&isFinite(v)&&ys.push(v)));B.forEach(b=>ys.push(b.y));if(o.band){ys.push(...o.band.lo,...o.band.hi)}
 if(!ys.length)ys.push(o.log?1e-3:0,o.log?1:1);if(!xs.length)xs.push(0,1);
 let y0=o.ymin??Math.min(...ys),y1=o.ymax??Math.max(...ys);if(!o.log&&o.zero!==false){y0=Math.min(0,y0);y1=Math.max(0,y1)}
 if(o.clip){y1=Math.min(y1,o.clip)}
 if(!(y1>y0)){if(o.log){y0/=2;y1*=2}else{y0-=1;y1+=1}}
 const pad=(y1-y0)*0.06;if(!o.log){y1+=pad;if(y0<0||o.zero===false)y0-=pad}
 const X=v=>m.l+(v-x0)/(x1-x0)*(W-m.l-m.r);
 const Y=o.log?v=>m.t+(Math.log(y1)-Math.log(Math.max(v,1e-9)))/(Math.log(y1)-Math.log(y0))*(H-m.t-m.b):v=>m.t+(y1-v)/(y1-y0)*(H-m.t-m.b);
 const g=el('g',{},svg);
 (o.log?logTicks(y0,y1):niceTicks(y0,y1,o.yt||5)).forEach(t=>{el('line',{x1:m.l,x2:W-m.r,y1:Y(t),y2:Y(t),class:t===0?'zl':'gl'},g);el('text',{x:m.l-6,y:Y(t)+4,'text-anchor':'end',class:'ax'},g,(o.yf||shortN)(t))});
 let Y2=null;if(o.y2){const v2=[];S.filter(s=>s.axis2).forEach(s=>s.y.forEach(v=>v!=null&&v2.push(v)));let a=0,b=Math.max(...v2)*1.06;Y2=v=>m.t+(b-v)/(b-a)*(H-m.t-m.b);
  niceTicks(a,b,5).forEach(t=>el('text',{x:W-m.r+6,y:Y2(t)+4,class:'ax'},g,shortN(t)))}
 const span=x1-x0;let xt;if(span>60)xt=niceTicks(x0,x1,W<520?4:6);else{const step=span>30?(W<520?10:5):span>12?(W<520?5:2):(W<520&&span>7?2:1);xt=[];for(let t=Math.ceil(x0/step)*step;t<=x1;t+=step)xt.push(t)}
 xt.forEach(t=>el('text',{x:X(t),y:H-6,'text-anchor':'middle',class:'ax'},g,t));
 el('line',{x1:m.l,x2:W-m.r,y1:H-m.b,y2:H-m.b,class:'zl'},g);
 if(o.shade){o.shade.forEach(s=>{el('rect',{x:X(s[0]),y:m.t,width:X(s[1])-X(s[0]),height:H-m.t-m.b,fill:color('--ink'),opacity:.05},g);if(s[2])el('text',{x:X(s[0])+4,y:m.t+12,class:'ax'},g,s[2])})}
 if(o.vline!=null){el('line',{x1:X(o.vline),x2:X(o.vline),y1:m.t,y2:H-m.b,stroke:color('--ink'),'stroke-dasharray':'2 3'},g);if(o.vlab)el('text',{x:X(o.vline)+4,y:H-m.b-6,class:'ax'},g,o.vlab)}
 if(o.band){const b=o.band;let d='M'+b.x.map((x,i)=>X(x)+','+Y(Math.min(b.hi[i],y1))).join('L')+'L'+b.x.map((x,i)=>X(x)+','+Y(b.lo[i])).reverse().join('L')+'Z';el('path',{d,fill:color(b.c||'--acc'),opacity:.14},g)}
 const bw=Math.max(2,(W-m.l-m.r)/(x1-x0+1)*0.7);
 B.forEach(b=>{const yb=Y(Math.max(0,Math.min(b.y,0))),yt=Y(Math.max(b.y,0));el('rect',{x:X(b.x)-bw/2,y:Math.min(Y(0),Y(b.y)),width:bw,height:Math.abs(Y(b.y)-Y(0)),fill:color(b.c||'--g2')},g)});
 if(o.hline!=null){el('line',{x1:m.l,x2:W-m.r,y1:Y(o.hline),y2:Y(o.hline),stroke:color('--acc'),'stroke-width':1.5,'stroke-dasharray':'5 3'},g);if(o.hlab)el('text',{x:W-m.r-4,y:Y(o.hline)-5,'text-anchor':'end',class:'ax',fill:color('--acc')},g,o.hlab)}
 S.forEach(s=>{const YY=s.axis2?Y2:Y;let d='',pen=false;s.x.forEach((x,i)=>{const v=s.y[i];if(v==null||!isFinite(v)||(o.clip&&v>y1*1.5)){pen=false;return}d+=(pen?'L':'M')+X(x).toFixed(1)+','+YY(Math.min(v,o.clip?y1*1.5:v)).toFixed(1);pen=true});
  if(s.area){el('path',{d:d+`L${X(s.x[s.x.length-1])},${Y(0)}L${X(s.x[0])},${Y(0)}Z`,fill:color(s.c),opacity:.12},g)}
  el('path',{d,fill:'none',stroke:color(s.c),'stroke-width':s.w||2,'stroke-dasharray':s.dash||'','stroke-linejoin':'round','stroke-linecap':'round'},g);
  if(s.dots)s.x.forEach((x,i)=>{const v=s.y[i];if(v!=null&&v<=y1)el('circle',{cx:X(x),cy:YY(v),r:s.r||2.6,fill:s.hollow?color('--plot'):color(s.c),stroke:color(s.c),'stroke-width':1.4},g)})});
 if(o.clip)el('rect',{x:0,y:0,width:W,height:m.t,fill:color('--plot')},svg);
 // tooltip
 const hv=el('line',{y1:m.t,y2:H-m.b,stroke:color('--acc'),'stroke-width':1,opacity:0},svg);
 const hit=el('rect',{x:m.l,y:m.t,width:W-m.l-m.r,height:H-m.t-m.b,fill:'transparent'},svg);
 const allX=[...new Set(xs)].sort((a,b)=>a-b);
 const mv=ev=>{const r=svg.getBoundingClientRect(),px=(ev.clientX-r.left)*W/r.width;let best=allX[0];allX.forEach(x=>{if(Math.abs(X(x)-px)<Math.abs(X(best)-px))best=x});
  hv.setAttribute('x1',X(best));hv.setAttribute('x2',X(best));hv.setAttribute('opacity',.8);
  let h=`<b>${best}</b>`;B.forEach(b=>{if(b.x===best)h+=`<br>${o.barName||''}: ${(o.tf||nf)(b.y)}`});
  S.forEach(s=>{const i=s.x.indexOf(best);if(i>=0&&s.y[i]!=null&&!s.notip)h+=`<br><span style="color:${color(s.c)==color('--ink')?'inherit':color(s.c)}">■</span> ${s.name}: ${(s.tf||o.tf||nf)(s.y[i])}`});
  if(o.band){const i=o.band.x.indexOf(best);if(i>=0)h+=`<br>Dải 95%: ${nf(o.band.lo[i],0)}–${nf(o.band.hi[i],0)}`}
  showTip(h,ev)};
 hit.addEventListener('pointermove',mv);hit.addEventListener('pointerdown',mv);hit.addEventListener('pointerleave',()=>{hideTip();hv.setAttribute('opacity',0)});
 return{svg,X,Y,W,H,m}}
function legend(id,items){$(id).innerHTML=items.map(i=>`<span><i class="${i.dash?'d':''}${i.sq?' sq':''}" style="${i.sq?'background':'border-color'}:${color(i.c)}"></i>${i.n}</span>`).join('')}
function spark(svgEl,arr,last){const W=200,H=26,v=arr.map((x,i)=>[i,x]).filter(p=>p[1]!=null),lo=Math.min(...v.map(p=>p[1])),hi=Math.max(...v.map(p=>p[1]));svgEl.setAttribute('viewBox',`0 0 ${W} ${H}`);svgEl.setAttribute('preserveAspectRatio','none');
 const X=i=>i/(arr.length-1)*(W-4)+2,Y=x=>H-3-(x-lo)/(hi-lo||1)*(H-6);el('path',{d:'M'+v.map(p=>X(p[0])+','+Y(p[1])).join('L'),fill:'none',stroke:color('--ink'),'stroke-width':1.3,'vector-effect':'non-scaling-stroke'},svgEl);
 const p=v[v.length-1];el('circle',{cx:X(p[0]),cy:Y(p[1]),r:2.5,fill:color('--acc')},svgEl)}
