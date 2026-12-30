// 11段目からの相手の姿と、タバコを受け渡す手。絵は demo/img/foe_*.webp（832x1216 基準、背景なし）
const FOES=(()=>{
// m:口の位置（元絵の画素） s:大きさ hand:手の種類 r:表情を重ねる枠[左,上,右,下] ex:持っている表情
const EXS=['b','smug','laugh','shock','cry','angry','bliss','strain','side'];
const DAT={shi:{m:[420,553],s:1,hand:'pale',r:[244,286,570,580]},uri:{m:[425,572],s:1,hand:'glove',r:[233,310,573,598]},jou:{m:[424,520],s:1,hand:'tako',r:[294,299,561,556]},kou:{m:[444,632],s:1.04,hand:'sleeve',r:[237,365,582,675]}};
// ふだんの表情のくせ：待っている時にする顔、相手の灰が長い時の顔、自分の灰が長い時の顔
const HABIT={shi:{idle:['','','side','strain'],see:'strain',hold:'strain',rage:'angry'},uri:{idle:['','smug','side','smug'],see:'smug',hold:'strain',rage:'angry'},jou:{idle:['','','side'],see:'side',hold:'',rage:'angry'},kou:{idle:['','laugh','side','smug'],see:'laugh',hold:'strain',rage:'angry'}};
const G=new T.Group();G.position.set(0,-.86,0);G.visible=false;S.add(G);const B2=new T.Group();G.add(B2);
const X={},u2={t:{value:0},lean:{value:0},shake:{value:0},dim:{value:1}},M={};let who=null,mood='',mt=0,nx=2,bt=0,ex='',idle='',it=3,sq=1;
const vs=`uniform float t,lean,shake;varying vec2 u;void main(){u=uv;vec3 p=position;float h=uv.y,b=sin(t*1.5);p.y+=b*.014*h;p.x*=1.+b*.007*smoothstep(.1,.35,h)*(1.-smoothstep(.35,.6,h));p.x+=lean*.45*h*h+sin(t*1.2+h*5.)*.016*smoothstep(.12,.45,abs(uv.x-.5))+sin(t*61.)*shake*h;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`;
// 表情の絵は、枠の中かどうかに関係なく必ず読む（if の中で読むと、スマホでは枠の端に四角い線が出る）
for(const k in DAT){const g=new T.PlaneGeometry(W,H,16,24);g.translate(0,H/2,0);const m=new T.Mesh(g,new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:{...u2,m:{value:null},b:{value:null},k:{value:0},rc:{value:new T.Vector4(DAT[k].r[0]/832,1-DAT[k].r[3]/1216,(DAT[k].r[2]-DAT[k].r[0])/832,(DAT[k].r[3]-DAT[k].r[1])/1216)}},vertexShader:vs,fragmentShader:'uniform sampler2D m,b;uniform float k;uniform vec4 rc;varying vec2 u;void main(){vec2 q=(u-rc.xy)/rc.zw,e=smoothstep(vec2(0.),vec2(.012),q)*smoothstep(vec2(0.),vec2(.012),1.-q);vec4 c=texture2D(m,u),d=texture2D(b,q);c.rgb=mix(c.rgb,d.rgb,d.a*k*e.x*e.y);if(c.a<.04)discard;gl_FragColor=c;}'}));m.renderOrder=4;m.visible=false;B2.add(m);M[k]=m}
function set(w){w=DAT[w]?w:null;if(w===who)return;who=w;G.visible=!!w;for(const k in M)M[k].visible=k===w;if(w){if(!M[w].material.uniforms.m.value){M[w].material.uniforms.m.value=tex('foe_'+w);X[w]={};for(const e of EXS)X[w][e]=tex('foe_'+w+'_'+e)}ex=idle='';it=2;G.scale.setScalar(DAT[w].s);hands()}else hands()}
// 口の位置（世界座標）
const mouth=(v,dz=.05)=>{const[x,y]=DAT[who].m;return B2.localToWorld(v.set((x-416)*PX+u2.lean.value*.45*(1-y/1216)**2,(1216-y)*PX+Math.sin(u2.t.value*1.5)*.009,dz))};
// 気分：calm / shaky / cough / shock / smug。絵を動かして見せる
function step(t,dt,o){if(!who)return;u2.t.value=t;if(o.mood!==mood){mood=o.mood;mt=0}mt+=dt;nx-=dt;bt-=dt;it-=dt;if(nx<0){bt=who==='shi'?.24:.13;nx=(who==='shi'?1.1:2)+Math.random()*(who==='jou'?5:3)}
 // 表情を選ぶ：出来事 → 吸った後 → 灰の長さ → 本気 → 手持ちぶさた
 const H=HABIT[who];if(it<0){it=1.6+Math.random()*2.6;idle=H.idle[Math.random()*H.idle.length|0]}
 const want=it>1e8?idle:mood==='cough'?'strain':mood?mood:o.exh?'bliss':o.puff&&o.her?'b':it<1e8&&o.a>2.35?(o.her?H.hold:H.see):o.rage?H.rage:idle;
 if(want!==ex){ex=want;sq=0}sq=Math.min(1,sq+dt*3.2);const show=(!ex||/smug|side|angry|strain/.test(ex))&&bt>0?'b':ex,U_=M[who].material.uniforms;U_.k.value=show?1:0;if(show)U_.b.value=X[who][show];
 const e=(a,b,k)=>a+(b-a)*(1-Math.exp(-k*dt)),hit=mood==='shock'||mood==='cough'?Math.exp(-mt*4)*Math.cos(mt*19):0;
 u2.lean.value=e(u2.lean.value,ex==='smug'||ex==='laugh'?.07:ex==='strain'?-.05:ex==='side'?-.03:ex==='angry'?.09:.02*Math.sin(t*.5),7);u2.shake.value=e(u2.shake.value,mood==='cough'?.03:ex==='strain'?.007:ex==='laugh'?.004:ex==='cry'?.012:0,mood==='cough'?20:8);B2.rotation.z=e(B2.rotation.z,ex==='smug'?-.04:ex==='side'?.045:ex==='laugh'?-.03:.012*Math.sin(t*.7),5);{const p=Math.sin(sq*Math.PI)*.022*(1-sq);B2.scale.set(1+hit*.05+p,1-hit*.09-p*1.6,1)}B2.position.y=ex==='laugh'?-.018*Math.abs(Math.sin(t*9)):mood==='cough'?-.05*Math.abs(Math.sin(mt*13))*Math.exp(-mt*2.2):0}
// ---- 手：人差し指と中指ではさむ。x が手前、z が火の方向
const H1=new T.Group(),H2=new T.Group();
// 輪郭を奥へずらす線。くっついた部品どうしの間には線が出ない
const back=w=>new T.ShaderMaterial({side:T.BackSide,uniforms:{w:{value:w}},vertexShader:'uniform float w;void main(){vec3 n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);p.xyz+=n*w;p.xyz*=1.+.09/length(p.xyz);gl_Position=projectionMatrix*p;}',fragmentShader:'void main(){gl_FragColor=vec4(.027,.027,.047,1.);}'});
const pill=(r,l)=>{const q=[];for(let i=0;i<=8;i++){const a=-Math.PI/2+i/8*Math.PI/2;q.push(new T.Vector2(Math.cos(a)*r+1e-5,Math.sin(a)*r))}for(let i=0;i<=8;i++){const a=i/8*Math.PI/2;q.push(new T.Vector2(Math.cos(a)*r*.9+1e-5,l+Math.sin(a)*r*.9))}return new T.LatheGeometry(q,18)};
const part=(o,g,c,d,x,y,z,rx=0,rz=0,w=.0075,deep=1)=>{const m=put(g,c,d,x,y,z,o,0);m.rotation.set(rx,0,rz);m.add(new T.Mesh(g,deep?back(w):line(w*.8)));return m};
function hand(o,c,d,cuff,cd,cloth,cld,L=.95){const p=part(o,new T.SphereGeometry(.09,24,18),c,d,0,-.19,-.005);p.scale.set(.62,1,1.02);part(o,pill(.056,.12),c,d,0,-.33,-.02);
 part(o,pill(.027,.2),c,d,-.046,-.15,.04,.02,-.02);                 // 奥の指
 part(o,pill(.029,.2),c,d,.047,-.155,.035,.03,.02,.0075,0);         // 手前の指
 part(o,pill(.027,.085),c,d,.05,-.185,-.03,1.45,0,.0075,0);part(o,pill(.025,.075),c,d,.046,-.235,-.028,1.4,0,.0075,0); // 折った薬指と小指
 part(o,pill(.03,.11),c,d,.03,-.2,-.075,-.12,-.05,.0075,0);         // 親指
 part(o,cyl(.082,.086,.065,24),cuff,cd,0,-.37,-.02);part(o,cyl(.084,.09+L*.055,L,24),cloth,cld,0,-.395-L/2,-.02)}
function tentacle(o){const c=0x3b4454,d=0x262d3a;const r=put(new T.TorusGeometry(.05,.021,10,26,5.4),c,d,0,0,.07,o,.007);r.rotation.z=-1.3;
 for(let i=0;i<16;i++){const k=i/15,y=-.06-k*.75,x=.035*Math.sin(k*5),z=.07-.12*k*k,s=.028+.045*k;put(new T.SphereGeometry(s,14,10),c,d,x,y,z,o,.007);if(i%2)put(new T.SphereGeometry(s*.42,10,8),0xd63a26,0x9a2a1b,x+s*.82,y,z+s*.2,o,.005)}}
const SK=[0xf2f0f4,0xb4b8cc],BK=[0x23242f,0x14151f],WH=[0xeceaf0,0xb9bdd2],RE=[0xd63a26,0x9a2a1b];
hand(H1,...SK,...WH,0x4a4f68,0x353950,2.6);
function hands(){H2.clear();const k=who?DAT[who].hand:'yani';k==='tako'?tentacle(H2):k==='glove'?hand(H2,...BK,...RE,...BK):k==='sleeve'?hand(H2,...SK,...WH,0x24252f,0x15161f):k==='pale'?hand(H2,...SK,...WH,...BK):hand(H2,...BK,...WH,0x34364a,0x23253a)}hands();
// k: 0=相手の口元 1=自分の手元。渡す途中で、離す手と受ける手が入れ替わる
const sm=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
function grip(k,on,t){const a=1-sm(.3,.62,k),b=sm(.38,.7,k);H1.visible=on&&a<.99;H2.visible=on&&b<.99;H1.position.set(.05*a,-.75*a,.045-.3*a);H1.rotation.set(.62+.3*a,0,-.1);H2.position.set(.04*b,-.6*b,.1);H2.rotation.set(-.2-.4*b+Math.sin(t*1.7)*.015,0,.28);}
return{hold(c){c.add(H1);c.add(H2)},set,step,mouth,grip,G,DAT,EXS,get ex(){return ex},force(e){it=1e9;idle=e},free(){it=0},get who(){return who}}})();
