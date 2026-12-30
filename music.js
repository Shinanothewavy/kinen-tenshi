// 静かな曲。和音の上に、まばらに音を置く。段が進むほど音程とリズムが崩れる。音声部品が止まれば一緒に止まる
const MUSIC=(()=>{
let C=null,out,lp,next=0,bar=0,beat=0,st={n:0,who:'yani',hush:0,mode:'title'},on=true;
const CH=[[45,60,64,67,71],[41,57,60,64,67],[38,57,60,65,69],[40,56,59,64,69]],
 UR=[[45,57,61,64,68],[44,56,60,63,67],[43,55,59,62,66],[40,56,59,62,68]],JO=[[33,57,59,63,69],[32,56,60,62,68],[33,57,61,63,71],[30,54,60,62,66]];
const f=m=>440*2**((m-69)/12);
function note(m,t,len,vol,type='triangle',det=0){const o=C.createOscillator(),g=C.createGain();o.type=type;o.frequency.value=f(m);o.detune.value=det;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+(len>2?.5:.012));g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g).connect(lp);if(st.n>6&&Math.random()<.3)o.detune.linearRampToValueAtTime(det-20-st.n*3,t+len);o.start(t);o.stop(t+len+.05)}
function init(ac,dest){if(C)return;C=ac;lp=C.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1300;out=C.createGain();out.gain.value=on?.34:0;const d=C.createDelay(1),fb=C.createGain(),wet=C.createGain();d.delayTime.value=.47;fb.gain.value=.34;wet.gain.value=.3;lp.connect(out);lp.connect(d);d.connect(fb).connect(d);d.connect(wet).connect(out);out.connect(dest);next=C.currentTime+.3;setInterval(tick,180)}
function tick(){if(!C||C.state!=='running'||!on)return;const now=C.currentTime;if(next<now-.5)next=now+.1;while(next<now+.5){play(next);next+=60/((st.rage?1.22:1)*(st.who==='uri'?84:st.who==='kou'?96:st.who==='jou'?44:st.who==='shi'?50:58))/2*(1+(Math.random()-.5)*Math.min(.16,st.n*.012))}
 out.gain.setTargetAtTime(now<st.hush?0:.34,now,now<st.hush?.05:1.2);lp.frequency.setTargetAtTime(st.mode==='dark'?420:st.who==='jou'?700:1300,now,.6)}
function play(t){const A=st.who==='uri'?UR:st.who==='jou'?JO:CH,c=A[bar%4],w=Math.min(1,st.n/12),det=()=>(Math.random()-.5)*(6+44*w);
 if(beat===0){note(c[0]-(st.who==='jou'?0:0),t,4.2,.17,'sine',det()/3);for(const m of c.slice(1,4))note(m-12,t+.03,4,.022,'sawtooth',det()*.5)}
 const p=[.75,.12,.4,.3,.55,.12,.45,.25][beat];if(Math.random()<p*(st.who==='shi'?.55:1)){let m=c[1+(Math.random()*4|0)]+(Math.random()<.35?12:0);if(Math.random()<w*.22)m+=Math.random()<.5?1:-1;note(m,t+(st.who==='uri'&&beat%2?.1:0),1.7,.06+Math.random()*.03,'triangle',det())}
 if(++beat>7){beat=0;bar++}}
return{init,set(o){Object.assign(st,o)},hush(s){if(C)st.hush=C.currentTime+s},on(v){on=v;if(out)out.gain.setTargetAtTime(v?.34:0,C.currentTime,.1)},get st(){return st}}})();
