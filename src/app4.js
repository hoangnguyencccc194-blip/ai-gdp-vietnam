/* ========== 4.1 Gradient Descent ========== */
const GD=(function(){const s=yrTr.map(sOf),my=mean(yTr),sy=stdp(yTr),z=yTr.map(v=>(v-my)/sy),n=s.length;
 const ols=polyFit(yrTr,yTr,1).beta;let w=0,b=0,step=0,loss=[],play=false,logL=[];
 const L=()=>s.reduce((a,si,i)=>a+(w*si+b-z[i])**2,0)/n;
 function one(){const lr=+$('gdLr').value;let gw=0,gb=0;for(let i=0;i<n;i++){const e=w*s[i]+b-z[i];gw+=2*e*s[i]/n;gb+=2*e/n}w-=lr*gw;b-=lr*gb;step++;const l=L();loss.push(l);
  if(step<=5||step%25===0)logL.push(`bước ${String(step).padStart(3)}  ∂w=${gw.toFixed(4).padStart(8)}  ∂b=${gb.toFixed(4).padStart(8)}  w=${w.toFixed(4)}  b=${b.toFixed(4)}  L=${l.toExponential(3)}`)}
 function reset(){w=0;b=0;step=0;loss=[L()];logL=[`bước   0  w=0  b=0  L=${loss[0].toFixed(4)}`];draw()}
 function draw(){const W1=w*sy,B1=b*sy+my;// đổi về đơn vị tỷ USD theo s
  const ex=v=>!isFinite(v)||Math.abs(v)>1e6;
  legend('lgGd',[{n:'GDP thật (train)',c:'--ink'},{n:'GDP thật (test)',c:'--g2'},{n:'Đường GD hiện tại',c:'--acc'},{n:'Nghiệm phương trình chuẩn',c:'--g2',dash:1}]);
  lineChart($('cGdFit'),{series:[{name:'Train',x:yrTr,y:yTr,c:'--ink',w:0,dots:true},{name:'Test',x:yrTe,y:yTe,c:'--g2',w:0,dots:true,hollow:true},
   {name:'OLS',x:YRS,y:polyPred(ols,YRS),c:'--g2',dash:'5 4',w:1.5},{name:'GD',x:YRS,y:ex(W1)?YRS.map(()=>null):YRS.map(y=>W1*sOf(y)+B1),c:'--acc',w:2.5}],tf:v=>nf(v,1)+' tỷ USD',vline:TRAIN_END+.5,vlab:'test →',ymin:-150,ymax:560,zero:false,clip:560});
  const lf=loss.map(v=>isFinite(v)?Math.max(v,1e-6):null);
  lineChart($('cGdLoss'),{series:[{name:'MSE',x:lf.map((_,i)=>i),y:lf.map(v=>v==null||v>1e8?null:v),c:'--acc',w:2}],log:true,h:150,tf:v=>v.toExponential(3),label:'Loss'});
  const Lols=s.reduce((a,si,i)=>a+(((ols[1]*si+ols[0])-my)/sy-z[i])**2,0)/n;
  $('gdRead').innerHTML=[['Bước',step],['w (chuẩn hoá)',isFinite(w)?w.toFixed(4):'∞'],['b (chuẩn hoá)',isFinite(b)?b.toFixed(4):'∞'],['MSE hiện tại',isFinite(loss[loss.length-1])?loss[loss.length-1].toFixed(5):'phân kỳ'],
   ['w* (pt chuẩn)',(ols[1]/sy).toFixed(4)],['b* (pt chuẩn)',((ols[0]-my)/sy).toFixed(4)],['MSE tối ưu',Lols.toFixed(5)],['Độ dốc, tỷ USD/năm',isFinite(W1)?nf(W1/18,2):'—']].map(([k,v])=>`<div><span>${k}</span><b>${v}</b></div>`).join('');
  const lg=$('gdLog');lg.textContent=logL.join('\n');lg.scrollTop=lg.scrollHeight}
 function loop(){if(!play)return;for(let k=0;k<3;k++)one();draw();if(step>=600||!isFinite(w)){play=false;$('gdPlay').textContent='Chạy';return}requestAnimationFrame(loop)}
 $('gdPlay').onclick=()=>{play=!play;$('gdPlay').textContent=play?'Dừng':'Chạy';if(play){if(step>=600||!isFinite(w))reset();requestAnimationFrame(loop)}};
 $('gdStep').onclick=()=>{one();draw()};$('gdReset').onclick=()=>{play=false;$('gdPlay').textContent='Chạy';reset()};
 $('gdLr').oninput=()=>{$('gdLrO').textContent=nf(+$('gdLr').value,2)};
 reset();RENDER.push(draw);return{run:k=>{for(let i=0;i<k;i++)one();draw();return{w,b,step,ols:[ols[1]/sy,(ols[0]-my)/sy]}},reset}})();

/* ========== 4.2 Đa thức ========== */
function drawPoly(){const d=ST.deg;$('polyDegO').textContent=d;const f=polyFit(yrTr,yTr,d),fine=[];for(let y=1990;y<=LAST;y+=0.25)fine.push(y);
 legend('lgPoly',[{n:'Train',c:'--ink'},{n:'Test',c:'--g2'},{n:`Đa thức bậc ${d}`,c:'--acc'}]);
 lineChart($('cPoly'),{series:[{name:'Train',x:yrTr,y:yTr,c:'--ink',w:0,dots:true},{name:'Test',x:yrTe,y:yTe,c:'--g2',w:0,dots:true,hollow:true},{name:'Đa thức',x:fine,y:polyPred(f.beta,fine),c:'--acc',w:2.4,notip:true}],
  tf:v=>nf(v,1)+' tỷ USD',vline:TRAIN_END+.5,vlab:'test →',ymin:-100,ymax:800,zero:false,clip:800});
 $('polyCoef').innerHTML='<thead><tr><th>Hệ số</th><th class="n">Giá trị</th></tr></thead><tbody>'+f.beta.map((b,k)=>`<tr><td>β<sub>${k}</sub> · s<sup>${k}</sup></td><td class="n">${nf(b,3)}</td></tr>`).join('')+'</tbody>';
 $('polyXtX').innerHTML='<tbody>'+f.XtX.map(r=>'<tr>'+r.map(v=>`<td class="n">${nf(v,2)}</td>`).join('')+'</tr>').join('')+'</tbody>';
 const E=EV().polyAll,ds=[1,2,3,4,5,6];
 lineChart($('cPolyDeg'),{bars:ds.map(x=>({x,y:E[x].RMSE,c:x===d?'--acc':'--g3'})),barName:'RMSE test',tf:v=>nf(v,1)+' tỷ USD',h:150,xmin:.5,xmax:6.5})}
$('polyDeg').oninput=()=>{ST.deg=+$('polyDeg').value;$('fDeg').value=ST.deg;$('fDegO').textContent=ST.deg;drawPoly();drawMetrics();drawFc()};

/* ========== 4.3 Holt ========== */
const HG=holtGrid(yTr);
function drawHolt(){const a=+$('hA').value,b=+$('hB').value;$('hAO').textContent=nf(a,2);$('hBO').textContent=nf(b,2);
 const m=holtModel(yTr,a,b),fit=[null,...m.trace.map(r=>Math.exp(r.f))],fc=holtPred(m,yrTe.map((_,i)=>i+1)),mt=metrics(yTe,fc);
 legend('lgHolt',[{n:'Thật',c:'--ink'},{n:'Dự báo một bước (train)',c:'--g2',dash:1},{n:'Dự báo 2019–'+LAST,c:'--acc'}]);
 lineChart($('cHolt'),{series:[{name:'Thật',x:YRS,y:GDP,c:'--ink',w:1.6,dots:true,r:2},{name:'Một bước',x:yrTr,y:fit,c:'--g2',dash:'5 4'},{name:'Dự báo',x:[TRAIN_END,...yrTe],y:[yTr[yTr.length-1],...fc],c:'--acc',w:2.4}],tf:v=>nf(v,1)+' tỷ USD',vline:TRAIN_END+.5});
 $('hRead').innerHTML=[['α',nf(a,2)],['β',nf(b,2)],['SSE train (ln)',m.sse.toFixed(5)],['ℓ cuối (ln)',m.level.toFixed(4)],['b cuối',m.trend.toFixed(4)],['Tăng/năm ngầm định',nf((Math.exp(m.trend)-1)*100,2)+'%'],['RMSE test',nf(mt.RMSE,1)],['MAPE test',nf(mt.MAPE,2)+'%']].map(([k,v])=>`<div><span>${k}</span><b>${v}</b></div>`).join('');
 $('hTable').innerHTML='<thead><tr><th>Năm</th><th class="n">x = ln GDP</th><th class="n">x̂ (một bước)</th><th class="n">Sai số</th><th class="n">ℓ</th><th class="n">b</th></tr></thead><tbody>'+m.trace.slice(-5).map(r=>`<tr><td>${yrTr[r.i]}</td><td class="n">${r.x.toFixed(4)}</td><td class="n">${r.f.toFixed(4)}</td><td class="n">${r.e.toFixed(4)}</td><td class="n">${r.l.toFixed(4)}</td><td class="n">${r.t.toFixed(4)}</td></tr>`).join('')+'</tbody>';
 // lưới
 const box=$('cHoltGrid');box.innerHTML='';const W=Math.max(300,box.clientWidth||600),ml=34,gt=8,cs=Math.min(22,(W-ml-8)/19),H=gt+cs*19+30;const svg=el('svg',{viewBox:`0 0 ${W} ${H}`},box);
 const flat=HG.G.flat(),srt=[...flat].sort((p,q)=>p-q),rank=v=>srt.indexOf(v)/(srt.length-1);
 HG.G.forEach((row,i)=>row.forEach((v,j)=>{const q=rank(v);const r=el('rect',{x:ml+j*cs,y:gt+i*cs,width:cs-1,height:cs-1,fill:color('--acc'),opacity:(1-q)*.92+.05,style:'cursor:pointer'},svg);
  const sh=ev=>showTip(`α = ${nf((i+1)/20,2)}, β = ${nf((j+1)/20,2)}<br>SSE = ${v.toFixed(5)}`,ev);r.addEventListener('pointermove',sh);r.addEventListener('pointerleave',hideTip);
  r.addEventListener('click',()=>{$('hA').value=(i+1)/20;$('hB').value=(j+1)/20;drawHolt()})}));
 const ia=Math.round(a*20)-1,jb=Math.round(b*20)-1;el('rect',{x:ml+jb*cs-1,y:gt+ia*cs-1,width:cs+1,height:cs+1,fill:'none',stroke:color('--ink'),'stroke-width':2},svg);
 [0,4,9,14,18].forEach(k=>{el('text',{x:ml-4,y:gt+k*cs+cs/2+4,'text-anchor':'end',class:'ax'},svg,nf((k+1)/20,2));el('text',{x:ml+k*cs+cs/2,y:gt+19*cs+13,'text-anchor':'middle',class:'ax'},svg,nf((k+1)/20,2))});
 el('text',{x:ml+19*cs/2,y:H-3,'text-anchor':'middle',class:'ax'},svg,'β (xu hướng) →');el('text',{x:4,y:gt+8,class:'ax'},svg,'α')}
['hA','hB'].forEach(id=>$(id).oninput=drawHolt);$('hBest').onclick=()=>{$('hA').value=HG.best.a;$('hB').value=HG.best.b;drawHolt()};
reg(drawHolt);

/* ========== 4.4 MLP ========== */
const MLP=(function(){let m,play=false;function reset(){m=mlpInit(yrTr,yTr);draw()}
 function draw(){$('mlpEp').textContent=m.ep;const fine=[];for(let y=1990;y<=LAST;y+=0.25)fine.push(y);
  legend('lgMlp',[{n:'Train',c:'--ink'},{n:'Test',c:'--g2'},{n:'Đầu ra của mạng',c:'--acc'}]);
  lineChart($('cMlp'),{series:[{name:'Train',x:yrTr,y:yTr,c:'--ink',w:0,dots:true},{name:'Test',x:yrTe,y:yTe,c:'--g2',w:0,dots:true,hollow:true},{name:'MLP',x:fine,y:mlpPred(m,fine),c:'--acc',w:2.4,notip:true}],tf:v=>nf(v,1)+' tỷ USD',vline:TRAIN_END+.5,vlab:'test →',ymax:700,clip:700});
  const L=m.losses;lineChart($('cMlpLoss'),{series:[{name:'MSE',x:L.map((_,i)=>i),y:L,c:'--acc'}],log:true,h:140,xmin:0,xmax:Math.max(100,L.length),tf:v=>v.toExponential(3)});
  const mt=metrics(yTe,mlpPred(m,yrTe));
  $('mlpRead').innerHTML=[['Epoch',m.ep],['MSE train',L.length?L[L.length-1].toExponential(3):'—'],['RMSE test',nf(mt.RMSE,1)],['MAPE test',nf(mt.MAPE,2)+'%'],['Tham số',MLP_H*3+1]].map(([k,v])=>`<div><span>${k}</span><b>${v}</b></div>`).join('');
  // sơ đồ mạng
  const box=$('cMlpNet');box.innerHTML='';const W=Math.max(300,box.clientWidth||400),H=250,svg=el('svg',{viewBox:`0 0 ${W} ${H}`},box);const xi=40,xh=W/2,xo=W-40,yh=j=>20+j*(H-40)/7;
  const mx=Math.max(...m.W1.map(Math.abs),...m.W2.map(Math.abs));
  for(let j=0;j<MLP_H;j++){[[xi,H/2,xh,yh(j),m.W1[j]],[xh,yh(j),xo,H/2,m.W2[j]]].forEach(([a,b,c,d,w])=>el('line',{x1:a,y1:b,x2:c,y2:d,stroke:w>=0?color('--acc'):color('--g2'),'stroke-width':.5+3.5*Math.abs(w)/mx,opacity:.85},svg))}
  for(let j=0;j<MLP_H;j++){el('circle',{cx:xh,cy:yh(j),r:9,fill:color('--plot'),stroke:color('--ink'),'stroke-width':1.5},svg);el('text',{x:xh+14,y:yh(j)+4,class:'ax'},svg,`w₂=${m.W2[j].toFixed(2)}`)}
  [[xi,'s (năm)'],[xo,'ln GDP']].forEach(([x,t])=>{el('circle',{cx:x,cy:H/2,r:11,fill:color('--ink')},svg);el('text',{x,y:H/2+28,'text-anchor':'middle',class:'ax'},svg,t)})}
 function loop(){if(!play)return;mlpTrain(m,Math.min(40,MLP_EP-m.ep));draw();if(m.ep>=MLP_EP){play=false;$('mlpPlay').textContent='Huấn luyện';return}requestAnimationFrame(loop)}
 $('mlpPlay').onclick=()=>{if(m.ep>=MLP_EP)reset();play=!play;$('mlpPlay').textContent=play?'Tạm dừng':'Huấn luyện';if(play)requestAnimationFrame(loop)};
 $('mlpReset').onclick=()=>{play=false;$('mlpPlay').textContent='Huấn luyện';reset()};
 reset();RENDER.push(draw);return{get:()=>m,finish:()=>{mlpTrain(m,MLP_EP-m.ep);draw();return m}}})();

/* ========== 4.5 K-means ========== */
const KM=(function(){const F=KM_FEATS.map(c=>V(c)),mu=F.map(mean),sd=F.map(stdp),X=YRS.map((_,i)=>F.map((f,q)=>(f[i]-mu[q])/sd[q]));let st=null;
 const COLS=['--acc','--ink','--g2','--acc','--ink'],SH=['circle','square','tri','diamond','cross'];
 function mark(svg,sh,x,y,r,c,fill){if(sh==='circle')return el('circle',{cx:x,cy:y,r,fill:fill?c:'none',stroke:c,'stroke-width':1.6},svg);
  if(sh==='square')return el('rect',{x:x-r,y:y-r,width:2*r,height:2*r,fill:fill?c:'none',stroke:c,'stroke-width':1.6},svg);
  const p=sh==='tri'?[[0,-r*1.2],[r*1.1,r*.8],[-r*1.1,r*.8]]:sh==='diamond'?[[0,-r*1.3],[r*1.1,0],[0,r*1.3],[-r*1.1,0]]:null;
  if(p)return el('polygon',{points:p.map(q=>(x+q[0])+','+(y+q[1])).join(' '),fill:fill?c:'none',stroke:c,'stroke-width':1.6},svg);
  el('line',{x1:x-r,y1:y-r,x2:x+r,y2:y+r,stroke:c,'stroke-width':2},svg);return el('line',{x1:x-r,y1:y+r,x2:x+r,y2:y-r,stroke:c,'stroke-width':2},svg)}
 function init(){st=kmInitPP(X,+$('kmK').value);draw()}
 function draw(){const k=st.C.length;$('kmKO').textContent=k;const lab=st.lab;
  const box=$('cKm');box.innerHTML='';const W=Math.max(300,box.clientWidth||600),H=Math.round(Math.min(380,Math.max(240,W*.6))),m={l:40,r:12,t:12,b:30};const svg=el('svg',{viewBox:`0 0 ${W} ${H}`},box);
  const gx=F[0],gy=F[2],x0=Math.min(...gx)-.5,x1=Math.max(...gx)+.5,y0=Math.min(...gy)-4,y1=Math.max(...gy)+4,Xp=v=>m.l+(v-x0)/(x1-x0)*(W-m.l-m.r),Yp=v=>m.t+(y1-v)/(y1-y0)*(H-m.t-m.b);
  niceTicks(y0,y1,5).forEach(t=>{el('line',{x1:m.l,x2:W-m.r,y1:Yp(t),y2:Yp(t),class:'gl'},svg);el('text',{x:m.l-5,y:Yp(t)+4,'text-anchor':'end',class:'ax'},svg,t)});
  niceTicks(x0,x1,6).forEach(t=>el('text',{x:Xp(t),y:H-14,'text-anchor':'middle',class:'ax'},svg,t));el('text',{x:W-m.r,y:H-2,'text-anchor':'end',class:'ax'},svg,'tăng trưởng GDP thực, %');
  YRS.forEach((y,i)=>{const c=lab?lab[i]:-1,cc=c<0?color('--g3'):color(COLS[c]);const sh=mark(svg,c<0?'circle':SH[c],Xp(gx[i]),Yp(gy[i]),4.5,cc,c>=0&&c<3);
   if(W>460&&(y%5===0||y===LAST))el('text',{x:Xp(gx[i])+7,y:Yp(gy[i])-5,class:'ax'},svg,y)});
  st.C.forEach((c,j)=>{const cx=c[0]*sd[0]+mu[0],cy=c[2]*sd[2]+mu[2];el('line',{x1:Xp(cx)-9,x2:Xp(cx)+9,y1:Yp(cy),y2:Yp(cy),stroke:color(COLS[j]),'stroke-width':3},svg);el('line',{x1:Xp(cx),x2:Xp(cx),y1:Yp(cy)-9,y2:Yp(cy)+9,stroke:color(COLS[j]),'stroke-width':3},svg)});
  const hit=el('rect',{x:0,y:0,width:W,height:H,fill:'transparent'},svg);hit.addEventListener('pointermove',ev=>{const r=svg.getBoundingClientRect(),px=(ev.clientX-r.left)*W/r.width,py=(ev.clientY-r.top)*H/r.height;let bi=0,bd=1e9;
   YRS.forEach((y,i)=>{const d=(Xp(gx[i])-px)**2+(Yp(gy[i])-py)**2;if(d<bd){bd=d;bi=i}});if(bd<900)showTip(`<b>${YRS[bi]}</b><br>Tăng trưởng ${nf(gx[bi],2)}%<br>FDI ${nf(F[1][bi],2)}% GDP<br>Xuất khẩu ${nf(gy[bi],1)}% GDP<br>Nông nghiệp ${nf(F[3][bi],1)}%${lab?'<br>Cụm '+(lab[bi]+1):''}`,ev);else hideTip()});hit.addEventListener('pointerleave',hideTip);
  legend('lgKm',[...Array(k)].map((_,j)=>({n:'Cụm '+(j+1),c:COLS[j],sq:1})));
  $('kmStrip').innerHTML=YRS.map((y,i)=>`<div title="${y}" style="background:${lab?color(COLS[lab[i]]):color('--g3')};opacity:${lab&&lab[i]>=3?.55:1}">${y%5===0?String(y).slice(2):''}</div>`).join('');
  const J=st.hist.length?st.hist[st.hist.length-1]:null;
  $('kmRead').innerHTML=[['k',k],['Vòng lặp',st.it],['J (quán tính)',J==null?'—':J.toFixed(3)],['Trạng thái',st.done?'Đã hội tụ':lab?'Đang lặp':'Mới khởi tạo']].map(([a,b])=>`<div><span>${a}</span><b>${b}</b></div>`).join('')+
   `<div style="grid-column:1/-1"><span>J qua các vòng</span><b>${st.hist.map(v=>v.toFixed(2)).join(' → ')||'—'}</b></div>`;
  $('kmTable').innerHTML=lab?'<thead><tr><th>Cụm</th><th>Các năm</th><th class="n">Tăng trưởng</th><th class="n">FDI %GDP</th><th class="n">XK %GDP</th><th class="n">Nông nghiệp</th></tr></thead><tbody>'+[...Array(k)].map((_,j)=>{const I=YRS.map((y,i)=>i).filter(i=>lab[i]===j);if(!I.length)return'';
   const yr=I.map(i=>YRS[i]),runs=[];yr.forEach(y=>{const r=runs[runs.length-1];if(r&&y===r[1]+1)r[1]=y;else runs.push([y,y])});
   return`<tr><td>${j+1}</td><td>${runs.map(r=>'<span class="nw">'+(r[0]===r[1]?r[0]:r[0]+'–'+String(r[1]).slice(2))+'</span>').join(', ')}</td>${[0,1,2,3].map(q=>`<td class="n">${nf(mean(I.map(i=>F[q][i])),1)}</td>`).join('')}</tr>`}).join('')+'</tbody>':'<tbody><tr><td>Bấm “+1 vòng lặp” để gán các năm vào cụm.</td></tr></tbody>'}
 $('kmK').oninput=init;$('kmInit').onclick=init;$('kmStep').onclick=()=>{if(!st.done)kmStep(X,st);draw()};$('kmRun').onclick=()=>{for(let i=0;i<50&&!st.done;i++)kmStep(X,st);draw()};
 init();for(let i=0;i<50&&!st.done;i++)kmStep(X,st);RENDER.push(draw);draw();return{X,state:()=>st}})();

/* ========== 4.6 Hồi quy bội ========== */
reg(()=>{const mr=multiFit(pick(MX,trI),yTr),p=multiPred(mr,MX);
 legend('lgMulti',[{n:'GDP thật',c:'--ink'},{n:'Ước lượng hồi quy bội',c:'--acc',dash:1}]);
 lineChart($('cMulti'),{series:[{name:'Thật',x:YRS,y:GDP,c:'--ink',dots:true,r:2},{name:'Hồi quy bội',x:YRS,y:p,c:'--acc',dash:'6 4',w:2.2}],tf:v=>nf(v,1)+' tỷ USD',vline:TRAIN_END+.5,vlab:'test →'});
 const nm=['Hệ số chặn β₀','Xuất khẩu (tỷ USD)','FDI (tỷ USD)','Dân số (triệu)'];
 $('multiCoef').innerHTML='<thead><tr><th>Biến</th><th class="n">β (tỷ USD / 1σ)</th><th class="n">TB train</th><th class="n">σ train</th></tr></thead><tbody>'+mr.beta.map((b,k)=>`<tr><td>${nm[k]}</td><td class="n">${nf(b,2)}</td><td class="n">${k?nf(mr.mu[k-1],2):''}</td><td class="n">${k?nf(mr.sd[k-1],2):''}</td></tr>`).join('')+'</tbody>'});
