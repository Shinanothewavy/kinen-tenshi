// 結果を1枚の画像にする。o:{n,title,rows:[],stamp,cause,box,day,mark}
const SHOT=o=>{const c=document.createElement('canvas'),g=c.getContext('2d');c.width=1080;c.height=1350;const F='"Hiragino Sans","Yu Gothic UI",Meiryo,sans-serif';
 g.fillStyle='#12131c';g.fillRect(0,0,1080,1350);R.render(S,cam);const e=R.domElement,k=Math.max(1080/e.width,760/e.height),w=e.width*k,h=e.height*k;g.drawImage(e,(1080-w)/2,h>760?-(h-760)*.3:0,w,h);
 const gr=g.createLinearGradient(0,0,0,240);gr.addColorStop(0,'#0a0a12e6');gr.addColorStop(1,'#0a0a1200');g.fillStyle=gr;g.fillRect(0,0,1080,240);
 const tx=(s,x,y,z,col,al='left',b=800)=>{g.font=`${b} ${z}px ${F}`;g.textAlign=al;g.fillStyle=col;let q=z;while(g.measureText(s).width>(al==='center'?940:880)&&q>16){q-=2;g.font=`${b} ${q}px ${F}`}g.fillText(s,x,y)};
 tx('禁煙天使',54,96,58,'#fff');if(o.mark){g.font=`800 30px ${F}`;const m=g.measureText(o.mark).width;g.fillStyle='#d63a26';g.fillRect(1026-m-36,52,m+36,54);g.fillStyle='#fff';g.textAlign='left';g.fillText(o.mark,1026-m-18,90)}
 g.save();g.translate(540,965);g.rotate(-.014);g.fillStyle='#06060b';g.fillRect(-492,-292,984,650);g.fillStyle='#eceaf0';g.fillRect(-484,-284,968,634);
 tx(o.head,-440,-218,40,'#1a1b27');g.fillStyle='#1a1b27';g.fillRect(-440,-196,880,4);tx(`${o.n}段目`,-440,-72,118,'#1a1b27','left',900);g.font=`900 118px ${F}`;
 tx(o.title,-440,-10,38,'#1a1b27','left',700);let y=48;for(const r of o.rows){tx(r,-440,y,32,'#33364a','left',600);g.fillStyle='#b4b7ca';g.fillRect(-440,y+14,880,2);y+=54}
 g.save();g.translate(250,268);g.rotate(-.06);g.strokeStyle=g.fillStyle='#c22f1d';g.lineWidth=6;let z=36;g.font=`800 ${z}px ${F}`;while(g.measureText(o.stamp).width>440){z-=2;g.font=`800 ${z}px ${F}`}const m=g.measureText(o.stamp).width+48;g.strokeRect(-m/2,-54,m,96);g.textAlign='center';g.fillText(o.stamp,0,0);g.font=`700 22px ${F}`;g.fillText('上司',m/2-44,32);g.restore();g.restore();
 return c.toDataURL('image/jpeg',.9)};
