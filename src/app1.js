"use strict";
/* ========== tiện ích ========== */
const $=id=>document.getElementById(id);
const YRS=DATA.years, N=YRS.length, LAST=YRS[N-1], TRAIN_END=2018;
const V=c=>DATA.vn[c];
const GDP=V('NY.GDP.MKTP.CD').map(v=>v/1e9);
const nf=(v,d=1)=>v==null||!isFinite(v)?'—':v.toLocaleString('vi-VN',{minimumFractionDigits:d,maximumFractionDigits:d});
const css=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const NS='http://www.w3.org/2000/svg';
function el(tag,attrs,parent,text){const e=document.createElementNS(NS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(text!=null)e.textContent=text;if(parent)parent.appendChild(e);return e}
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const sOf=y=>(y-2008)/18;
const mean=a=>a.reduce((s,v)=>s+v,0)/a.length;
const stdp=a=>{const m=mean(a);return Math.sqrt(a.reduce((s,v)=>s+(v-m)*(v-m),0)/a.length)};
function metrics(y,p){const n=y.length,m=mean(y);let ae=0,se=0,st=0,pe=0;for(let i=0;i<n;i++){const e=y[i]-p[i];ae+=Math.abs(e);se+=e*e;st+=(y[i]-m)**2;pe+=Math.abs(e/y[i])}
 return{MAE:ae/n,RMSE:Math.sqrt(se/n),R2:1-se/st,MAPE:pe/n*100}}
/* giải hệ Ax=b bằng khử Gauss chọn phần tử trội */
function solve(A,b){const n=b.length,M=A.map((r,i)=>[...r,b[i]]);
 for(let c=0;c<n;c++){let p=c;for(let r=c+1;r<n;r++)if(Math.abs(M[r][c])>Math.abs(M[p][c]))p=r;[M[c],M[p]]=[M[p],M[c]];
  for(let r=c+1;r<n;r++){const f=M[r][c]/M[c][c];for(let k=c;k<=n;k++)M[r][k]-=f*M[c][k]}}
 const x=new Array(n).fill(0);for(let r=n-1;r>=0;r--){let s=M[r][n];for(let k=r+1;k<n;k++)s-=M[r][k]*x[k];x[r]=s/M[r][r]}return x}
function normalEq(X,y){const p=X[0].length,A=[...Array(p)].map(()=>new Array(p).fill(0)),b=new Array(p).fill(0);
 for(let i=0;i<X.length;i++)for(let a=0;a<p;a++){b[a]+=X[i][a]*y[i];for(let c=0;c<p;c++)A[a][c]+=X[i][a]*X[i][c]}return{beta:solve(A,b),XtX:A}}
/* ========== mô hình (giống hệt gdp_models.py) ========== */
const vander=(yrs,d)=>yrs.map(y=>{const s=sOf(y),r=[];for(let k=0;k<=d;k++)r.push(s**k);return r});
function polyFit(yrs,y,d){return normalEq(vander(yrs,d),y)}
function polyPred(beta,yrs){return vander(yrs,beta.length-1).map(r=>r.reduce((s,v,k)=>s+v*beta[k],0))}
function loglinFit(yrs,y){return polyFit(yrs,y.map(Math.log),1).beta}
function loglinPred(b,yrs){return polyPred(b,yrs).map(Math.exp)}
function holtRun(x,a,b,trace){let l=x[0],t=x[1]-x[0],sse=0;const tr=[];
 for(let i=1;i<x.length;i++){const f=l+t,e=x[i]-f;sse+=e*e;const ln=a*x[i]+(1-a)*(l+t);t=b*(ln-l)+(1-b)*t;l=ln;if(trace)tr.push({i,x:x[i],f,e,l,t})}
 return{l,t,sse,tr}}
function holtModel(y,a,b){const x=y.map(Math.log),r=holtRun(x,a,b,true);return{alpha:a,beta:b,level:r.l,trend:r.t,sse:r.sse,sigma:Math.sqrt(r.sse/(x.length-1)),trace:r.tr}}
function holtGrid(y){const x=y.map(Math.log),G=[];let best=null;
 for(let i=1;i<20;i++){const row=[];for(let j=1;j<20;j++){const a=i/20,b=j/20,s=holtRun(x,a,b).sse;row.push(s);if(!best||s<best.sse-1e-12)best={a,b,sse:s}}G.push(row)}return{G,best}}
function holtFit(y){const g=holtGrid(y);return holtModel(y,g.best.a,g.best.b)}
const holtPred=(m,hs)=>hs.map(h=>Math.exp(m.level+h*m.trend));
function holtBand(m,H){const lo=[],hi=[];for(let h=1;h<=H;h++){let v=1;for(let j=1;j<h;j++)v+=(m.alpha*(1+j*m.beta))**2;const f=m.level+h*m.trend,d=1.96*m.sigma*Math.sqrt(v);lo.push(Math.exp(f-d));hi.push(Math.exp(f+d))}return{lo,hi}}
const MLP_H=8,MLP_LR=0.1,MLP_EP=4000;
function mlpInit(yrs,y,seed=42){const r=mulberry32(seed),W1=[],b1=[],W2=[];for(let j=0;j<MLP_H;j++){W1.push((r()*2-1)*2);b1.push(r()*2-1);W2.push((r()*2-1)*0.5)}
 const s=yrs.map(sOf),ly=y.map(Math.log),mu=mean(ly),sd=stdp(ly);return{W1,b1,W2,b2:0,mu,sd,s,z:ly.map(v=>(v-mu)/sd),losses:[],ep:0}}
function mlpTrain(m,epochs){const n=m.s.length,H=MLP_H;
 for(let e=0;e<epochs;e++){const gW1=new Array(H).fill(0),gb1=new Array(H).fill(0),gW2=new Array(H).fill(0);let gb2=0,loss=0;
  const A=m.s.map(s=>m.W1.map((w,j)=>Math.tanh(w*s+m.b1[j])));
  const g=[];for(let i=0;i<n;i++){let p=m.b2;for(let j=0;j<H;j++)p+=A[i][j]*m.W2[j];const er=p-m.z[i];loss+=er*er;g.push(2*er/n)}
  m.losses.push(loss/n);
  for(let i=0;i<n;i++){gb2+=g[i];for(let j=0;j<H;j++){gW2[j]+=A[i][j]*g[i];const dA=g[i]*m.W2[j]*(1-A[i][j]*A[i][j]);gW1[j]+=dA*m.s[i];gb1[j]+=dA}}
  for(let j=0;j<H;j++){m.W1[j]-=MLP_LR*gW1[j];m.b1[j]-=MLP_LR*gb1[j];m.W2[j]-=MLP_LR*gW2[j]}m.b2-=MLP_LR*gb2;m.ep++}return m}
function mlpPred(m,yrs){return yrs.map(y=>{const s=sOf(y);let p=m.b2;for(let j=0;j<MLP_H;j++)p+=Math.tanh(m.W1[j]*s+m.b1[j])*m.W2[j];return Math.exp(p*m.sd+m.mu)})}
function multiFit(X,y){const p=X[0].length,mu=[],sd=[];for(let k=0;k<p;k++){const c=X.map(r=>r[k]);mu.push(mean(c));sd.push(stdp(c))}
 const Z=X.map(r=>[1,...r.map((v,k)=>(v-mu[k])/sd[k])]);return{beta:normalEq(Z,y).beta,mu,sd}}
const multiPred=(m,X)=>X.map(r=>m.beta[0]+r.reduce((s,v,k)=>s+m.beta[k+1]*(v-m.mu[k])/m.sd[k],0));
const KM_FEATS=['NY.GDP.MKTP.KD.ZG','BX.KLT.DINV.WD.GD.ZS','NE.EXP.GNFS.ZS','NV.AGR.TOTL.ZS'];
const d2=(a,b)=>a.reduce((s,v,k)=>s+(v-b[k])**2,0);
function kmInitPP(X,k,seed=7){const r=mulberry32(seed),n=X.length,C=[X[Math.floor(r()*n)].slice()];
 while(C.length<k){const D=X.map(x=>Math.min(...C.map(c=>d2(x,c))));const u=r()*D.reduce((s,v)=>s+v,0);let acc=0,idx=n-1;for(let i=0;i<n;i++){acc+=D[i];if(acc>=u){idx=i;break}}C.push(X[idx].slice())}
 return{C,lab:null,hist:[],it:0,done:false}}
function kmStep(X,st){const k=st.C.length;const nl=X.map(x=>{let b=0,bd=Infinity;st.C.forEach((c,j)=>{const d=d2(x,c);if(d<bd){bd=d;b=j}});return b});
 const inertia=X.reduce((s,x,i)=>s+d2(x,st.C[nl[i]]),0);st.hist.push(inertia);
 if(st.lab&&nl.every((v,i)=>v===st.lab[i])){st.done=true;return st}
 st.lab=nl;st.C=st.C.map((c,j)=>{const m=X.filter((x,i)=>nl[i]===j);return m.length?c.map((_,q)=>mean(m.map(x=>x[q]))):c});st.it++;return st}
function kmRunAll(X,k){const st=kmInitPP(X,k);for(let i=0;i<50&&!st.done;i++)kmStep(X,st);return st}

/* ========== tập dữ liệu dùng chung ========== */
const trI=[],teI=[];YRS.forEach((y,i)=>(y<=TRAIN_END?trI:teI).push(i));
const pick=(a,I)=>I.map(i=>a[i]);
const yTr=pick(GDP,trI),yTe=pick(GDP,teI),yrTr=pick(YRS,trI),yrTe=pick(YRS,teI);
const MX=YRS.map((y,i)=>[V('NE.EXP.GNFS.CD')[i]/1e9,V('BX.KLT.DINV.CD.WD')[i]/1e9,V('SP.POP.TOTL')[i]/1e6]);
const ST={deg:2};
function evalAll(deg){const out={};
 out.lin=metrics(yTe,polyPred(polyFit(yrTr,yTr,1).beta,yrTe));
 out.poly=metrics(yTe,polyPred(polyFit(yrTr,yTr,deg).beta,yrTe));
 out.loglin=metrics(yTe,loglinPred(loglinFit(yrTr,yTr),yrTe));
 const h=holtFit(yTr);out.holt=metrics(yTe,holtPred(h,yrTe.map((_,i)=>i+1)));out.holtParams=[h.alpha,h.beta];
 const m=mlpTrain(mlpInit(yrTr,yTr),MLP_EP);out.mlp=metrics(yTe,mlpPred(m,yrTe));out.mlpLoss=m.losses[m.losses.length-1];
 const mr=multiFit(pick(MX,trI),yTr);out.multi=metrics(yTe,multiPred(mr,pick(MX,teI)));
 out.polyAll={};for(let d=1;d<=6;d++)out.polyAll[d]=metrics(yTe,polyPred(polyFit(yrTr,yTr,d).beta,yrTe));
 return out}
