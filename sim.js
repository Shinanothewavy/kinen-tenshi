// 禁煙天使「1本の回し吸い」のルールだけ。描画・音・乱数の種と切り離してある（node でも動く）
(function(root){
const R={ // 調整する数字はここだけ
 min:.17,max:.65,rate:.42,ramp:.3,      // 一口の最低量・上限(cm)、吸う速さ(cm/秒)、立ち上がり(秒)
 smolder:.022,                            // 持っているだけで伸びる速さ
 limit:4.43,limitVar:.04,                  // 静止した灰が持つ長さ(cm)と、1本ごとのばらつき
 w0:15,wl:.2,damp:.098,                 // 揺れの速さ、長さで遅くなる度合い、おさまり方
 kick:1.24,start:.27,shake:.14,fatigue:.315,// 離す衝撃、吸い始めの衝撃、手の震え、長く持つと増える震え
 sway:1.12,crackAt:.86,crack:3.2,snap:1.3,// 揺れの効き、ひびが入り始める負担、ひびの進み、即落下の負担
 beat:.64,                                // 吸っている間、灰が一定のリズムで揺れ続ける大きさ
 knot:1.3,knotCrack:.24,                     // 黒い節を燃やした時の揺れとひび
 pass:.7};                                // 受け渡しの時間(秒)
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// 道具などの効き目（人ごと）。何も持たない時の値
const M0={tough:1,kick:1,shake:1,rate:1,lung:0,skip:0,jolt:0,burn:0,calmK:0,gum:0,ear:0,shade:0,catch:0}; // ear:音で起きる揺れを減らす shade:見られる・煽られる揺れを減らす catch:受け取った揺れを消す
// o: {mods:[自分,相手], cig:{limit,w0,rate,gust}, rings:[{a,k:'red'|'black'}]}
function create(seed=1,first=0,rule=R,o={}){const r=rng(seed),c={limit:1,w0:1,rate:1,gust:0,phone:0,alarm:0,drunk:0,tease:0,cough:0,watch:0,taunt:0,rush:0,...(o.cig||{})};
 return{R:rule,r,c,m:[0,1].map(i=>({...M0,...((o.mods||[])[i]||{})})),rings:(o.rings||[]).map(x=>({...x})).sort((a,b)=>a.a-b.a),who:first,first,phase:'hold',a:.12,bet:[0,0],x:0,v:0,crack:0,puff:0,puffing:false,power:0,held:0,t:0,turn:1,stress:0,gt:1.5,ph:2.5+r()*2,bz:0,tz:-1,al:false,ct:3.5+r()*2.5,hem:0,wt:3+r()*2.5,eye:0,seen:false,tq:-1,tau:0,flu:0,limit:rule.limit*c.limit*(1+(r()*2-1)*rule.limitVar),pt:0,over:false,loser:-1,ev:[],n:0,nt:0}}
const omega=s=>s.R.w0*s.c.w0/(1+s.R.wl*s.a),maxPuff=s=>(s.R.max+s.m[s.who].lung)*Math.max(1,s.c.rate); // 火が速い時は、同じ息の長さで多く燃える
const kickOf=s=>s.R.kick*s.m[s.who].kick*(.35+.65*s.a/(s.R.limit*s.c.limit))*(s.puff>=maxPuff(s)-.001?1.7:1);     // 息の限界まで吸うと、むせて大きく揺れる
function press(s){if(s.over||s.phase!=='hold'||s.puffing)return;s.puffing=true;s.power=0;s.v+=s.R.start*(.4+s.a*.3);s.ev.push('press')}
function release(s){if(!s.puffing)return;s.puffing=false;const m=s.m[s.who];
 if(s.puff<s.R.min){if(m.skip>0){m.skip--;s.v+=kickOf(s)*.5;s.soft=false;s.phase='pass';s.pt=0;s.ev.push('skip');return}s.v+=kickOf(s)*.4;s.ev.push('short');return}
 const j=kickOf(s);s.soft=s.v<-j*.35;s.v+=j; // soft：灰が上へ戻る勢いで、衝撃の35%以上を打ち消せた
 s.weak=s.soft?m.burn:0;
 s.phase='pass';s.pt=0;s.ev.push(s.soft?'soft':'pass')}
function step(s,dt){if(s.over)return;const k=s.R,m=s.m[s.who],ear=1-Math.min(.85,m.ear),shd=1-Math.min(.85,Math.max(m.shade,m.ear*.6));s.t+=dt;const w=omega(s),a0=s.a;
 if(s.phase==='hold'){s.held+=dt;s.a+=k.smolder*dt;
  if(s.puffing){s.power=Math.min(1,s.power+dt/k.ramp);const g=k.rate*s.c.rate*m.rate*s.power*dt,mx=maxPuff(s);s.a+=g;s.puff+=g;s.bet[s.who]+=g;if(s.puff>=mx){s.puff=mx;s.ev.push('cough');release(s)}}
  // 巻紙の印：燃やした人に起きる
  while(s.rings.length&&s.rings[0].a<=s.a){const q=s.rings.shift();if(q.k==='red')s.ev.push('red');else{s.v+=k.knot*(1-m.calmK);s.crack+=k.knotCrack*(1-m.calmK);s.ev.push('black')}}}
 else{s.pt+=dt;if(s.pt>=k.pass){const j=m.jolt;s.phase='hold';s.who^=1;s.puff=0;s.held=0;s.turn++;s.v+=j;if(s.flu&&s.who===1){s.flu=0;s.v+=(s.r()<.5?-1:1)*.95;s.crack+=.1;s.ev.push('fluster')}const kc=Math.min(.8,s.m[s.who].catch);if(kc){s.x*=1-kc;s.v*=1-kc}s.al=false;s.tau=0;s.tq=s.who===0&&s.r()<s.c.taunt*(.55+.3*s.c.rush)?.12+s.r()*.35:-1;s.tz=s.who===0&&s.r()<s.c.tease?.5+s.r()*1.1:-1;s.ev.push('turn')}}
 // 段ごとの決まり：着信の振動、火災報知器、二日酔い、ヤニエルのちょっかい
 if(s.c.phone){s.ph-=dt;if(s.ph<=0){if(s.bz<=0){s.bz=1.5;s.ev.push('ring')}s.ph=4+s.r()*3}if(s.bz>0){s.bz-=dt;if(s.bz<.9)s.v+=(Math.sin(s.t*47)*(.5+.3*s.a)+(s.r()*2-1)*1.5)*s.c.phone*dt*ear}}
 if(s.c.alarm&&s.puffing&&!s.al&&s.puff>.5){s.al=true;s.v+=s.c.alarm*ear;s.crack+=.1*ear;s.ev.push('alarm')}
 if(s.c.drunk)s.v+=Math.sin(s.t*2.3)*s.c.drunk*dt*(1+s.a);
 if(s.tz>0&&s.phase==='hold'&&s.held>s.tz){s.tz=-1;s.v+=(s.r()<.5?-1:1)*.55*(1-Math.min(.85,m.shade));s.ev.push('blow')}
 if(s.c.gust){s.gt-=dt;if(s.gt<=0){s.gt=1.1+s.r()*2;s.v+=(s.r()<.5?-1:1)*s.c.gust*(.6+.5*s.r());s.ev.push('gust')}}
 // 死神の咳：前ぶれ(hem)の後、火を持っている人に関係なく出る。本人が持っていれば大きく揺れる
 if(s.c.cough){s.ct-=dt;if(!s.hem&&s.ct<1.4){s.hem=1;s.ev.push('hem')}if(s.ct<=0){const own=s.who===1&&s.phase==='hold';s.v+=(s.r()<.5?-1:1)*(own?1.35:(s.who===0?.3+.22*s.c.rush:.3)*ear)*s.c.cough;if(own)s.crack+=.15;s.hem=0;s.ct=(4.6+s.r()*3.2)*(1-.3*s.c.rush);s.ev.push(own?'hack':'hack0')}}
 // 上司の目：細く開き始め(eye1)、開いている間(eye2)に自分が吸っていると見つかる
 if(s.c.watch){s.wt-=dt;if(s.eye===0&&s.wt<1){s.eye=1;s.seen=false;s.ev.push('eye1')}else if(s.eye===1&&s.wt<=0){s.eye=2;s.wt=1.2+s.r()*.7;s.ev.push('eye2')}else if(s.eye===2&&s.wt<=0){s.eye=0;s.wt=(4+s.r()*3)*(1-.35*s.c.rush);s.ev.push('eye0')}
  if(s.eye===2&&s.who===0&&s.puffing&&!s.seen){s.seen=true;s.v+=(s.v<0?-1:1)*.8*s.c.watch*(1-Math.min(.85,m.shade));s.crack+=.13*(1-Math.min(.85,m.shade));s.ev.push('caught')}}
 // 後輩の煽り：煽られている間(tau)に吸うと、むきになって揺れる。最後まで無視すると、次に向こうがあせる(flu)
 if(s.tq>0&&s.phase==='hold'){if(s.puffing)s.tq=-1;else if(s.held>s.tq){s.tq=-1;s.tau=1.35;s.ev.push('taunt')}}
 if(s.tau>0){s.tau-=dt;if(s.puffing){s.tau=0;s.v+=(s.v<0?-1:1)*.8*shd;s.crack+=.1*shd;s.ev.push('bait')}else if(s.tau<=0){s.tau=0;s.flu=1;s.ev.push('ignored')}}
 // 吸う力で揺れが育つ（大きさは beat で頭打ち）。このリズムを読んで離す
 if(s.puffing){const A=k.beat*(.35+.65*s.a/(k.limit*s.c.limit)),E=Math.hypot(s.x*w,s.v);s.v+=s.v*(2*k.damp*w+3.2*s.power*(1-E/A))*dt}
 // 手の震え：なめらかな雑音。長く持つほど、長い灰ほど効く
 s.nt-=dt;if(s.nt<=0){s.nt=.07;s.n=(s.r()*2-1)}
 const tr=s.n*k.shake*m.shake*(1+k.fatigue*Math.max(0,s.held-1.2))*(s.puffing?1.35:1)*(.5+.35*s.a);
 s.v+=(-w*w*s.x-2*k.damp*w*s.v+tr*3)*dt;s.x+=s.v*dt;
 const L=s.a/(s.limit*m.tough*(1-(s.phase==='hold'?s.weak||0:0)));s.stress=L*L+Math.abs(s.x)*w*k.sway*L*1.6;
 if(s.stress>k.crackAt)s.crack+=(s.stress-k.crackAt)*k.crack*dt;
 if(s.crack>.6&&m.gum>0){m.gum--;s.crack=.12;s.ev.push('gum')}
 if(s.crack>=1||s.stress>=k.snap){s.over=true;s.loser=s.who;s.ev.push('drop')}}
// ---- 自動で吸う人。目で見える物（長さ・揺れ・ひび・印）だけで判断する
const LV={ // react:離す遅れのばらつき(秒) eye:限界の見積もり誤差 phase:揺れ戻りを待つ確率 plan:印と限界を考えて吸う量を決める確率
 expert:{react:.022,eye:.03,phase:1,plan:.95,calm:.10},mid:{react:.07,eye:.08,phase:.55,plan:.5,calm:.2},novice:{react:.13,eye:.16,phase:.1,plan:.1,calm:.6},
 me:{react:.28,eye:.2,phase:.35,plan:.1,calm:.35,hd:.35}, // 本人の記録（12/31、65本）に近い人
 y1:{react:.055,eye:.07,phase:.7,plan:.45,calm:.18},y2:{react:.04,eye:.05,phase:.88,plan:.75,calm:.14},y3:{react:.025,eye:.035,phase:.97,plan:.95,calm:.1}};
const near=(rings,a,p,w)=>{let v=0;for(const q of rings)if(q.a>a&&q.a<=a+p)v+=w[q.k];return v};
// 吸う量の良し悪し。落とす確率を長さから見積もり、賭け(bet)と印を合わせて、相手の次の一手まで読む
const riskAt=(a,lim)=>1/(1+Math.exp((lim-a)/.17)),W={red:1.4,black:-1};
function worth(s,p,lim){const me=s.who,op=me^1,a=s.a+p+.02,D=riskAt(a,lim*s.m[me].tough),mine=(s.bet[me]+p)*2,his=s.bet[op]*2;let best=-99;
 for(let q=s.R.min+.03;q<=s.R.max+s.m[op].lung-.04;q+=.08){const d=riskAt(a+q,lim*s.m[op].tough);best=Math.max(best,near(s.rings,a,q,W)-d*mine+(1-d)*(.5*q+riskAt(a+q+.35,lim)*(his+2*q)))}
 return near(s.rings,s.a,p+.02,W)-D*his-(1-D)*best}
function bot(lv,r){const p=typeof lv==='string'?LV[lv]:lv,g=()=>(r()+r()+r()+r()-2)*1.22;let turn=-1,target,cap,wait,rel,useP,hd=true,aw=r()<.3+p.plan;
 return s=>{const k=s.R;if(s.over||s.phase!=='hold')return;const mx=s.c.alarm&&aw?Math.min(.68,maxPuff(s)):maxPuff(s);
  if(turn!==s.turn){turn=s.turn;rel=-1;cap=9;hd=r()<(p.hd??.55+.4*p.phase);wait=.25+r()*.45;useP=r()<p.phase;
   const lim=k.limit*s.c.limit*.77*(1+g()*p.eye)*(1-.15*s.crack);
   if(r()<p.plan){let b=-99;for(let q=k.min+.02;q<mx-.2;q+=.05){const v=worth(s,q+.09,lim)+r()*.02;if(v>b){b=v;target=q}}
    const nx=s.rings.find(q=>q.a>s.a+target+.02);if(nx&&nx.k==='black')cap=Math.max(target+.04,nx.a-s.a-.05)}
   else target=k.min+r()*(mx-k.min-.08);
   if(p.fix)target=p.fix==='min'?k.min:p.fix==='max'?9:p.fix==='big'?mx-.13:(k.min+mx)/2}
  const w=omega(s);
  const watch=s.who===0&&hd&&s.eye>0,cgh=s.who===0&&hd&&s.hem; // 目が開く前に離す、咳の前ぶれで渡す
  if(watch&&!s.puffing&&s.held<6)return;if(s.who===0&&hd&&s.tau>0&&!s.puffing)return;if((watch||cgh)&&s.puffing&&rel<0&&s.puff>=k.min+.01){rel=s.t+.1+Math.abs(g()*p.react);return}
  if(!s.puffing){if(s.held>wait&&(Math.hypot(s.x*w,s.v)<p.calm+.05*s.a||s.held>wait+1.3))press(s);return}
  if(rel>=0){if(s.t>=rel)release(s);return}
  if(s.puff<Math.max(k.min,target-.03))return;
  const J=kickOf(s),good=!useP||s.v<-J*.42||Math.hypot(s.x*w,s.v)<J*.35&&s.v<=0||s.puff>Math.min(mx-.06,target+.3,cap);
  if(good)rel=s.t+Math.abs(g()*p.react)}}
function play(seed,A,B,first,rule,o){const s=create(seed,first,rule,o),r=rng(seed*7+3),b=[bot(A,r),bot(B,r)];let g=0;s.log=[0,0,0,0];while(!s.over&&g++<120*240){b[s.who](s);step(s,1/120);for(const e of s.ev){if(e==='red')s.log[s.who]++;if(e==='black')s.log[2+s.who]++}s.ev.length=0}return s}
root.SIM={R,LV,M0,create,press,release,step,bot,play,rng,omega,kickOf,maxPuff};if(typeof module!=='undefined')module.exports=root.SIM;
})(typeof window!=='undefined'?window:globalThis);
