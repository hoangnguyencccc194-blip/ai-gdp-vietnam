/* ========== 05 So sánh ========== */
const EVC={};function EV(){return EVC[ST.deg]||(EVC[ST.deg]=evalAll(ST.deg))}
const MNAME={lin:'Hồi quy tuyến tính (GD = pt chuẩn)',poly:'Hồi quy đa thức',loglin:'Log-tuyến tính (tăng trưởng mũ)',holt:'Holt trên ln GDP',mlp:'MLP 1–8–1',multi:'Hồi quy bội (nowcast)'};
function testPreds(){const d=ST.deg,h=holtFit(yTr);return{lin:polyPred(polyFit(yrTr,yTr,1).beta,yrTe),poly:polyPred(polyFit(yrTr,yTr,d).beta,yrTe),loglin:loglinPred(loglinFit(yrTr,yTr),yrTe),holt:holtPred(h,yrTe.map((_,i)=>i+1)),mlp:mlpPred(mlpTrain(mlpInit(yrTr,yTr),MLP_EP),yrTe),multi:multiPred(multiFit(pick(MX,trI),yTr),pick(MX,teI))}}
let TP=null,TPdeg=null;
function drawMetrics(){const E=EV(),keys=['lin','poly','loglin','holt','mlp','multi'];const best=keys.reduce((a,k)=>E[k].RMSE<E[a].RMSE?k:a,keys[0]);
 $('mTable').innerHTML='<thead><tr><th>Mô hình</th><th>Tham số</th><th class="n">MAE</th><th class="n">RMSE</th><th class="n">R²</th><th class="n">MAPE</th></tr></thead><tbody>'+keys.map(k=>{const e=E[k];
  const par=k==='poly'?'bậc '+ST.deg:k==='holt'?`α=${nf(E.holtParams[0],2)}, β=${nf(E.holtParams[1],2)}`:k==='mlp'?'8 nơ-ron, 4000 epoch':k==='multi'?'3 biến':k==='lin'?'bậc 1':'ln y = a + b·s';
  return`<tr class="${k===best?'best':''}" data-k="${k}"><td>${MNAME[k]}</td><td>${par}</td><td class="n">${nf(e.MAE,2)}</td><td class="n">${nf(e.RMSE,2)}</td><td class="n">${nf(e.R2,3)}</td><td class="n">${nf(e.MAPE,2)}%</td></tr>`}).join('')+'</tbody>';
 if(TPdeg!==ST.deg){TP=testPreds();TPdeg=ST.deg}const C={lin:'--g2',poly:'--acc',loglin:'--g3',holt:'--ink',mlp:'--acc',multi:'--g2'},D={lin:'2 3',poly:'',loglin:'6 3',holt:'4 2',mlp:'1 3',multi:'8 3 2 3'};
 legend('lgTest',[{n:'Thật',c:'--ink'},...keys.map(k=>({n:MNAME[k].replace(/ \(.*\)/,''),c:C[k],dash:!!D[k]}))]);
 lineChart($('cTest'),{series:[{name:'Thật',x:YRS.slice(-12),y:GDP.slice(-12),c:'--ink',w:3.2,dots:true},...keys.map(k=>({name:MNAME[k],x:yrTe,y:TP[k],c:C[k],dash:D[k],w:k==='holt'?1.6:2}))],tf:v=>nf(v,1)+' tỷ USD',zero:false,vline:TRAIN_END+.5,vlab:'test →'})}
reg(drawPoly);reg(drawMetrics);

/* ========== 06 Dự báo ========== */
const cagr=(GDP[N-1]/GDP[iOf(2015)])**(1/(LAST-2015))-1;$('cagr').textContent=nf(cagr*100,2)+'%/năm';$('fG').value=Math.round(cagr*200)/2;
const FULL={holt:holtFit(GDP),loglin:loglinFit(YRS,GDP),mlp:null};
function fcModel(kind,deg,H){const fy=[...Array(H)].map((_,i)=>LAST+1+i);let fit=null,fc,band=null,par='';
 if(kind==='holt'){const m=FULL.holt;fc=holtPred(m,fy.map((_,i)=>i+1));band=holtBand(m,H);par=`α=${nf(m.alpha,2)}, β=${nf(m.beta,2)}, σ=${m.sigma.toFixed(4)}`}
 else if(kind==='poly'||kind==='lin'){const d=kind==='lin'?1:deg,b=polyFit(YRS,GDP,d).beta;fit=polyPred(b,YRS);fc=polyPred(b,fy);par='bậc '+d}
 else if(kind==='loglin'){fit=loglinPred(FULL.loglin,YRS);fc=loglinPred(FULL.loglin,fy);par=`tăng ${nf((Math.exp(FULL.loglin[1]/18)-1)*100,2)}%/năm`}
 else{if(!FULL.mlp)FULL.mlp=mlpTrain(mlpInit(YRS,GDP),MLP_EP);fit=mlpPred(FULL.mlp,YRS);fc=mlpPred(FULL.mlp,fy);par='8 nơ-ron, 4000 epoch'}
 return{fy,fc,fit,band,par}}
function drawFc(){const kind=$('fModel').value,deg=+$('fDeg').value,H=+$('fH').value,g=+$('fG').value/100;$('fDegO').textContent=deg;$('fHO').textContent=H+' năm';$('fGO').textContent=nf(g*100,1)+'%';
 $('fDeg').closest('label').style.opacity=kind==='poly'?1:.45;
 const r=fcModel(kind,deg,H),wi=r.fy.map((_,i)=>GDP[N-1]*(1+g)**(i+1));
 const S=[{name:'GDP thật',x:YRS,y:GDP,c:'--ink',w:2.2,dots:true,r:1.8}];if(r.fit)S.push({name:'Khớp lịch sử',x:YRS,y:r.fit,c:'--g2',dash:'3 3',w:1.4});
 S.push({name:'Dự báo mô hình',x:[LAST,...r.fy],y:[GDP[N-1],...r.fc],c:'--acc',w:2.6,dots:true,r:2.4},{name:'Kịch bản g',x:[LAST,...r.fy],y:[GDP[N-1],...wi],c:'--ink',dash:'6 4',w:1.8});
 legend('lgFc',[{n:'GDP thật',c:'--ink'},...(r.fit?[{n:'Khớp lịch sử',c:'--g2',dash:1}]:[]),{n:'Dự báo mô hình',c:'--acc'},{n:'Kịch bản g = '+nf(g*100,1)+'%',c:'--ink',dash:1},...(r.band?[{n:'Dải 95% (Holt)',c:'--acc',sq:1}]:[])]);
 lineChart($('cFc'),{series:S,band:r.band?{x:r.fy,lo:r.band.lo,hi:r.band.hi}:null,tf:v=>nf(v,1)+' tỷ USD',xmin:2000,xmax:LAST+H,vline:LAST+.5,vlab:'dự báo →',zero:false});
 const i30=r.fy.indexOf(2030),yE=r.fy[H-1];
 $('fRead').innerHTML=[[`Mô hình, ${yE}`,nf(r.fc[H-1],1)+' tỷ'],[`Kịch bản g, ${yE}`,nf(wi[H-1],1)+' tỷ'],['Chênh lệch',nf((r.fc[H-1]/wi[H-1]-1)*100,1)+'%'],['Tham số',r.par]].map(([k,v])=>`<div><span>${k}</span><b>${v}</b></div>`).join('');
 $('fTable').innerHTML='<thead><tr><th>Năm</th><th class="n">Mô hình (tỷ USD)</th>'+(r.band?'<th class="n">Dải 95%</th>':'')+'<th class="n">Kịch bản g</th><th class="n">Tăng so năm trước</th></tr></thead><tbody>'+
  r.fy.map((y,i)=>`<tr class="${y===2030?'best':''}"><td>${y}</td><td class="n">${nf(r.fc[i],1)}</td>${r.band?`<td class="n">${nf(r.band.lo[i],0)}–${nf(r.band.hi[i],0)}</td>`:''}<td class="n">${nf(wi[i],1)}</td><td class="n">${nf(((r.fc[i]/(i?r.fc[i-1]:GDP[N-1]))-1)*100,1)}%</td></tr>`).join('')+'</tbody>';
 $('fcCap').innerHTML=`<b>${$('fModel').selectedOptions[0].text}</b>, học lại trên toàn bộ 1990–${LAST}. ${kind==='poly'&&deg>=4?'Đa thức bậc cao thường cong ngược hoặc bùng nổ khi ra ngoài vùng dữ liệu. ':''}${kind==='mlp'?'MLP bão hoà ngoài vùng dữ liệu nên đường dự báo bị dẹt. ':''}${kind==='loglin'?'Tốc độ mũ được ước trên cả giai đoạn tăng rất nhanh của thập niên 1990. ':''}Số liệu dự báo không phải số liệu chính thức.`;
 window.__fc={kind,deg,H,g,fy:r.fy,fc:r.fc,wi}}
['fModel','fDeg','fH','fG'].forEach(id=>$(id).addEventListener('input',()=>{if(id==='fDeg'){ST.deg=+$('fDeg').value;$('polyDeg').value=ST.deg;drawPoly();drawMetrics()}drawFc()}));
reg(drawFc);

/* ========== 07 ứng dụng: số liệu chèn ========== */
$('agr0').textContent=nf(V('NV.AGR.TOTL.ZS')[0],1)+'% (1990)';$('agr1').textContent=nf(V('NV.AGR.TOTL.ZS')[N-1],1)+'% ('+LAST+')';$('exp1').textContent=nf(V('NE.EXP.GNFS.ZS')[N-1],1)+'%';

/* ========== 09 thuyết trình ========== */
const SEG=[['Mở đầu: bài toán, dữ liệu mở World Bank, cấu trúc trang',0.09,'Mục 01: đọc bảng số liệu năm '+LAST,'Lý do chọn World Bank thay vì nhập tay'],
 ['Cuộc đua GDP ASEAN',0.08,'Mục 02: bấm Phát, đổi thang logarit','Ý nghĩa của GDP USD giá hiện hành và tỷ giá'],
 ['Khám phá dữ liệu: xu hướng, cơ cấu ngành, tương quan',0.12,'Mục 03: rê lên biểu đồ, chạm ma trận tương quan','Khác biệt giữa tương quan và nhân quả'],
 ['Hồi quy tuyến tính bằng Gradient Descent, hồi quy đa thức',0.14,'Mục 4.1: Chạy, tăng η trên 1; mục 4.2: kéo bậc 1→6','Hiện tượng quá khớp và vai trò tập kiểm tra'],
 ['Holt và MLP',0.13,'Mục 4.3: Tìm α, β tốt nhất; mục 4.4: Huấn luyện','Ý nghĩa α, β; lan truyền ngược'],
 ['K-means và hồi quy bội',0.11,'Mục 4.5: +1 vòng lặp đến hội tụ; đổi k','Cách chọn k, chuẩn hoá z-score'],
 ['So sánh mô hình và dự báo 2030',0.13,'Mục 05 bảng chỉ số; mục 06 kéo tầm dự báo và kịch bản g','Cách đọc MAE, RMSE, R², MAPE; dải 95%'],
 ['Ứng dụng Chương 4 và đạo đức Chương 5',0.11,'Mục 07 và 08','Giới hạn của dự báo, trách nhiệm khi công bố số liệu'],
 ['Kết luận và điều phối hỏi đáp',0.09,'Quay về mục 06, tóm tắt mô hình tốt nhất','Hướng phát triển: thêm biến, dữ liệu quý']];
function drawPlan(){const n=+$('pN').value,T=+$('pT').value*60;const own=SEG.map((_,i)=>Math.min(n-1,Math.floor(i*n/SEG.length)));let acc=0;
 $('pTable').innerHTML='<thead><tr><th>Mốc</th><th>Thành viên</th><th>Nội dung</th><th class="n">Thời lượng</th><th>Thao tác demo</th><th>Chuẩn bị trả lời</th></tr></thead><tbody>'+SEG.map((s,i)=>{const sec=Math.round(s[1]*T/5)*5;const st=acc;acc+=sec;const mm=v=>Math.floor(v/60)+':'+String(v%60).padStart(2,'0');
  return`<tr><td class="mono">${mm(st)}</td><td><b>TV${own[i]+1}</b></td><td>${s[0]}</td><td class="n">${mm(sec)}</td><td>${s[2]}</td><td>${s[3]}</td></tr>`}).join('')+`<tr><td class="mono"></td><td></td><td><b>Tổng</b></td><td class="n"><b>${Math.floor(acc/60)}:${String(acc%60).padStart(2,'0')}</b></td><td></td><td></td></tr></tbody>`}
$('pN').onchange=drawPlan;$('pT').onchange=drawPlan;drawPlan();

/* ========== 10 nguồn ========== */
const SRC=[['NY.GDP.MKTP.CD','GDP, USD giá hiện hành'],['NY.GDP.MKTP.KD.ZG','Tăng trưởng GDP thực, %/năm'],['NY.GDP.PCAP.CD','GDP bình quân đầu người, USD'],['NV.AGR.TOTL.ZS','Nông, lâm, thuỷ sản, % GDP'],['NV.IND.TOTL.ZS','Công nghiệp gồm xây dựng, % GDP'],['NV.SRV.TOTL.ZS','Dịch vụ, % GDP'],['BX.KLT.DINV.CD.WD','FDI ròng vào, USD'],['BX.KLT.DINV.WD.GD.ZS','FDI ròng vào, % GDP'],['NE.EXP.GNFS.CD','Xuất khẩu hàng hoá và dịch vụ, USD'],['NE.EXP.GNFS.ZS','Xuất khẩu, % GDP'],['FP.CPI.TOTL.ZG','Lạm phát CPI, %/năm'],['SP.POP.TOTL','Dân số']];
$('srcTable').innerHTML='<thead><tr><th>Mã chỉ tiêu</th><th>Tên tiếng Việt</th><th>Tên gốc World Bank</th><th>Năm có số liệu</th></tr></thead><tbody>'+SRC.map(([c,n])=>{const a=V(c),ys=YRS.filter((y,i)=>a[i]!=null);return`<tr><td class="mono"><a href="https://data.worldbank.org/indicator/${c}?locations=VN" rel="noopener">${c}</a></td><td>${n}</td><td>${DATA.meta[c].name}</td><td>${ys[0]}–${ys[ys.length-1]}</td></tr>`}).join('')+'</tbody>';

/* ========== móc kiểm thử ========== */
window.__test={EV:()=>evalAll(2),CORR,corrYears:corrIdx.map(i=>YRS[i]),holtFull:FULL.holt,km:()=>{const s=kmRunAll(KM.X,3);return{lab:s.lab,hist:s.hist}},gd:GD,mlp:MLP,mulberry:(s,n)=>{const r=mulberry32(s);return[...Array(n)].map(r)},
 fcAll:()=>['holt','poly','lin','loglin','mlp'].map(k=>[k,fcModel(k,2,5).fc]),ST};
