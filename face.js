// 顔の部品：目・まゆ・口・汗・涙・赤みを数値で描く。座標は元絵の画素（832x1216）
const FACE=(()=>{
 const X0=262,Y0=380,FW=286,FH=220,K=3,INK='#06060b',RED='#e2452c',RED2='#b52c1b',SH='#7d8294',WH='#eff1f4';
 const c=document.createElement('canvas');c.width=FW*K;c.height=FH*K;const g=c.getContext('2d');
 const base={o:1,cy:0,gx:0,gy:0,ir:1,ba:.6,bh:0,mw:12,mc:-3,ma:0,wob:0,teeth:0,sweat:0,tear:0,blush:0,ring:1,low:1};
 const q=(a,b,m,t)=>(1-t)*(1-t)*a+2*(1-t)*t*m+t*t*b;
 function stroke(P,w,col=INK){g.strokeStyle=col;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();P.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke()}
 // s=-1:画面の左目 / 1:右目。外側が+x になるように反転して描く
 function eye(s,cx,cy,p,t){
  g.save();g.translate(cx,cy);g.scale(s,1);
  const o=Math.max(0,p.o),N=22,up=[],lo=[];
  const ou=[42,9-4*(1-Math.min(1,o))],inn=[-37,8];                           // 目尻と目頭
  const flat=1-Math.min(1,o),yu=(-84*o)+flat*(p.cy<0?-30:44),yl=(66*Math.min(1.05,o))+flat*(p.cy<0?-30:44);
  for(let i=0;i<=N;i++){const k=i/N;up.push([ou[0]+(inn[0]-ou[0])*k+Math.sin(k*Math.PI)*3,q(ou[1],inn[1],yu,k)]);lo.push([ou[0]+(inn[0]-ou[0])*k,q(ou[1],inn[1],yl,k)])}
  if(o>.04){g.save();g.beginPath();up.forEach((v,i)=>i?g.lineTo(...v):g.moveTo(...v));[...lo].reverse().forEach(v=>g.lineTo(...v));g.closePath();g.clip();
   g.fillStyle=WH;g.fillRect(-60,-60,120,120);g.fillStyle='#8f93ac';g.beginPath();g.moveTo(-60,-60);g.lineTo(60,-60);g.lineTo(60,14);g.quadraticCurveTo(0,2,-60,10);g.fill();
   // 火種のような輪の目。我慢するほど輪がはっきり脈打つ
   const ix=p.gx*13*s-3,iy=p.gy*9,R=[23.5*p.ir,29*p.ir];g.translate(ix,iy);
   const el=(k,f,w)=>{g.beginPath();g.ellipse(0,0,R[0]*k,R[1]*k,0,0,7);if(f){g.fillStyle=f;g.fill()}if(w){g.lineWidth=w;g.strokeStyle=INK;g.stroke()}};
   el(1,RED,4.6);g.save();g.beginPath();g.ellipse(0,0,R[0],R[1],0,0,7);g.clip();g.fillStyle=RED2;g.fillRect(-40,-40,80,24+4*(1-o));g.restore();el(1,null,4.6);
   const pu=.03*Math.sin(t*5)*p.ring;el(.67+pu,null,2.6*Math.min(1,.45+p.ring*.55));el(.36-pu,null,2.6);el(.09,INK);
   if(p.ring<.9){g.globalAlpha=1-p.ring;g.fillStyle='#fff';g.beginPath();g.ellipse(-8*s,-11,5,6.5,0,0,7);g.fill();g.globalAlpha=1}
   g.restore()}
  // 上まつげ：外側ほど太い
  const th=k=>(1-k)*(1-k)*13*(.45+.55*Math.min(1,o))+4.2,top=[],bot=[];
  up.forEach((v,i)=>{const k=i/N;top.push([v[0]+(1-k)*5,v[1]-th(k)*.75]);bot.push([v[0]-(1-k)*1.5,v[1]+th(k)*.28])});
  g.fillStyle=INK;g.beginPath();top.forEach((v,i)=>i?g.lineTo(...v):g.moveTo(...v));bot.reverse().forEach(v=>g.lineTo(...v));g.closePath();g.fill();
  const E=up[0],spike=(x,y,dx,dy,w)=>{g.beginPath();g.moveTo(x-w,y-w*.4);g.quadraticCurveTo(x+dx*.5,y+dy*.25,x+dx,y+dy);g.quadraticCurveTo(x+dx*.35,y+dy*.8,x-w*.4,y+w);g.fill()};
  spike(E[0]+1,E[1]-2,15,p.cy<0&&o<.3?7:-7,5);spike(E[0],E[1]+2,11,p.cy<0&&o<.3?12:3,4);
  const M=up[N-2];if(o>.3)spike(M[0],M[1],-9,7,2.5);
  if(o>.25){g.globalAlpha=Math.min(1,(o-.25)*3);stroke(lo.slice(3,17).map(v=>[v[0],v[1]+1.5]),2.4);stroke([[lo[4][0]+2,lo[4][1]+3],[lo[4][0]+9,lo[4][1]+9]],2);g.globalAlpha=1}
  g.restore()}
 function brow(s,cx,cy,p){g.save();g.translate(cx,cy-p.bh);g.scale(s,1);g.rotate(p.ba*.3);g.fillStyle=INK;g.beginPath();g.moveTo(-26,-1);g.quadraticCurveTo(2,-9,34,3);g.quadraticCurveTo(2,-2,-25,5);g.fill();g.restore()}
 function mouth(p,t){const x=406,y=556,w=p.mw,n=26,wob=k=>p.wob*Math.sin(k*Math.PI*5+t*9)*2.6,U=[],D=[];
  for(let i=0;i<=n;i++){const k=i/n*2-1,e=1-k*k;U.push([x+k*w,y+p.mc*(e-.5)-p.ma*.42*e+wob(k)]);D.push([x+k*w,y+p.mc*(e-.5)+p.ma*(p.mc>=0?1:.75)*Math.pow(e,.6)+wob(k)])}
  if(p.ma>1.2){g.beginPath();U.forEach((v,i)=>i?g.lineTo(...v):g.moveTo(...v));[...D].reverse().forEach(v=>g.lineTo(...v));g.closePath();g.fillStyle=p.teeth>.5?'#fbfbfd':'#5d1511';g.fill();g.save();g.clip();
   if(p.teeth>.5){stroke([[x-w,y+wob(-1)*.5],[x+w,y]],1.8);for(let i=-3;i<=3;i++)stroke([[x+i*w/3.4,y-20],[x+i*w/3.4,y+20]],1.5)}else{g.fillStyle='#e2604c';g.beginPath();g.ellipse(x,y+p.ma*1.02,w*.62,p.ma*.5,0,0,7);g.fill()}g.restore();stroke([...U,...[...D].reverse(),U[0]],3.2)}
  else stroke(U,3.2)}
 function drop(x,y,k){g.beginPath();g.moveTo(x-5*k,y-6*k);g.lineTo(x-5*k,y+2*k);g.arc(x,y+2*k,5*k,Math.PI,0,true);g.lineTo(x+5*k,y-7*k);g.fillStyle=WH;g.fill();g.strokeStyle=INK;g.lineWidth=3;g.lineCap='round';g.stroke()}
 function draw(p,t){g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,c.width,c.height);g.setTransform(K,0,0,K,-X0*K,-Y0*K);
  if(p.blush>.02){g.globalAlpha=Math.min(1,p.blush);for(const x of[325,485]){g.fillStyle='#f0a596';g.beginPath();g.ellipse(x,519,17,6.5,0,0,7);g.fill();for(let i=-1;i<2;i++)stroke([[x+i*8+3,515],[x+i*8-3,523]],2,'#d6492f')}g.globalAlpha=1}
  stroke([[406,508],[405.6,510.5]],2.4);
  if(p.tear>.02){g.globalAlpha=Math.min(1,p.tear);for(const[s,x]of[[-1,322],[1,490]]){const f=i=>Math.sin(t*6+i*.9)*1.6;g.beginPath();for(let i=0;i<=10;i++)g.lineTo(x-8+f(i)-s*i*.5,494+i*6.6);for(let i=10;i>=0;i--)g.lineTo(x+8+f(i)-s*i*.5,494+i*6.6);g.closePath();g.fillStyle='#cfe0f2';g.fill();g.strokeStyle=INK;g.lineWidth=2.6;g.stroke();const h=(t*1.4+(s+1)*.2)%1;stroke([[x-2,500+h*46],[x-2,508+h*46]],3,'#fff')}g.globalAlpha=1}
  eye(-1,331,463,p,t);eye(1,481,460,p,t);brow(-1,336,404,p);brow(1,470,403,p);
  mouth(p,t);
  if(p.sweat>.05){const S=Math.min(1,p.sweat),h=(t*.45)%1;g.globalAlpha=S*(h<.85?1:(1-h)/.15);drop(306,516+h*14,1);if(p.sweat>1.2){const j=(t*.6+.5)%1;g.globalAlpha=j<.85?1:(1-j)/.15;drop(497,522+j*20,.9)}g.globalAlpha=1}}
 return{c,draw,base,X0,Y0,FW,FH}})();
