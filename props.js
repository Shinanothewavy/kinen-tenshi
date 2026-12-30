// 机に並ぶ道具の3Dと、選ぶ画面の小さな絵
const PROPS=(()=>{
const cy=(o,a,b,h,c,d,x=0,y=0,z=0,rx=0,rz=0,n=20)=>{const m=put(cyl(a,b,h,n),c,d,x,y,z,o,.007);m.rotation.set(rx,0,rz);return m},bx=(o,w,h,q,c,d,x=0,y=0,z=0,ry=0)=>{const m=put(rbox(w,h,q),c,d,x,y,z,o,.007);m.rotation.y=ry;return m},H=Math.PI/2;
const W=0xeceaf0,G=0xb9bdd2,G2=0x7d8199,K=0x23242f,K2=0x14151f,RE=0xd63a26,RD=0x9a2a1b,BR=0x7a5242,BD=0x553629,dot=(o,r,c,d,x,y,z,s=[1,1,1])=>{const m=put(new T.SphereGeometry(r,18,14),c,d,x,y,z,o,.007);m.scale.set(...s);return m};
const M={
 filter:o=>{for(const[x,z,a]of[[-.05,0,.3],[.06,.05,-.5]]){const m=cy(o,.036,.036,.16,0xc9654a,RD,x,.04,z,0,H);m.rotation.y=a}bx(o,.2,.02,.12,W,G,0,.01,-.07,.2)},
 holder:o=>{cy(o,.02,.02,.24,G,G2,-.05,.05,0,0,H);cy(o,.034,.026,.09,K,K2,.11,.05,0,0,H);cy(o,.012,.012,.05,K,K2,-.19,.05,0,0,H)},
 leaf:o=>{for(let i=0;i<7;i++){const m=put(new T.DodecahedronGeometry(.05),i%2?BR:0x6a6a55,BD,Math.cos(i*2.1)*.08,.03+i%3*.018,Math.sin(i*2.1)*.06,o,.006);m.scale.set(1.3,.45,.8);m.rotation.y=i}},
 ruler:o=>{const g=new T.Group();g.rotation.y=.35;o.add(g);bx(g,.36,.025,.08,0xa98468,0x7a5c47,0,.02,0);for(let i=0;i<8;i++)put(box(.007,.006,i%2?.03:.05),K,K,-.15+i*.043,.043,.012,g,0)},
 heap:o=>{cy(o,.15,.11,.06,G,G2,0,.03,0);for(let i=0;i<9;i++){const m=cy(o,.017,.017,.09,i%3?W:0xc9654a,G,Math.cos(i*2.4)*.06,.075+i*.007,Math.sin(i*2.4)*.05,1.2);m.rotation.y=i*1.3}},
 cigar:o=>{const g=new T.Group();g.rotation.y=-.3;o.add(g);cy(g,.042,.042,.28,0x4a3028,0x2e1d18,0,.045,0,0,H);cy(g,.045,.045,.04,RE,RD,.05,.045,0,0,H);cy(g,.034,.042,.03,G,G2,-.15,.045,0,0,H)},
 match:o=>{for(const[a,z]of[[.35,0],[-.3,.03]]){const g=new T.Group();g.rotation.y=a;g.position.set(0,.03+z,0);o.add(g);put(box(.3,.018,.018),W,G,0,0,0,g,.006);dot(g,.026,RE,RD,.16,0,0,[1.3,1,1])}},
 tray:o=>{cy(o,.05,.09,.06,K,K2,0,.03,0);cy(o,.15,.12,.035,G,G2,0,.08,0);const t=put(new T.TorusGeometry(.15,.012,8,30),RE,RD,0,.1,0,o,.005);t.rotation.x=H},
 breath:o=>{dot(o,.09,W,G,0,.1,0,[1,.85,.8]);dot(o,.065,W,G,.09,.07,.03);dot(o,.06,W,G,-.09,.07,.02);dot(o,.035,RE,RD,0,.1,.075)},
 lighter:o=>{bx(o,.13,.17,.06,G,G2,0,.09,0,.3);const l=bx(o,.13,.06,.06,G,G2,.05,.22,-.02,.3);l.rotation.z=-.9;const c=put(box(.008,.13,.004),K,K,-.01,.09,.034,o,0);c.rotation.set(0,.3,.5);const e=put(box(.007,.07,.004),K,K,.025,.07,.03,o,0);e.rotation.set(0,.3,-.7)},
 photo:o=>{const g=new T.Group();g.rotation.x=-.22;o.add(g);bx(g,.2,.25,.03,K,K2,0,.13,0);put(box(.14,.18,.01),W,W,0,.13,.018,g,0);dot(g,.034,G2,G2,0,.155,.02,[1,1.1,.2]);dot(g,.055,G2,G2,0,.08,.02,[1,.6,.2])},
 tako:o=>{cy(o,.13,.09,.06,0x4d5a66,0x333d47,0,.07,0);dot(o,.03,W,G,0,.075,.125);dot(o,.013,RE,RD,0,.075,.152);for(let i=0;i<6;i++){const a=i*1.05+.5,t=put(new T.TorusGeometry(.055,.015,8,14,3.4),0x4d5a66,0x333d47,Math.cos(a)*.14,.03,Math.sin(a)*.12,o,.006);t.rotation.set(0,-a,i%2?.3:-.2)}},
 belt:o=>{bx(o,.16,.12,.07,G,G2,0,.08,0);const d=cy(o,.045,.045,.03,RE,RD,0,.08,.045,H);put(new T.TorusGeometry(.055,.01,8,26),K,K2,0,.08,.05,o,.004);for(const s of[-1,1])bx(o,.09,.05,.03,K,K2,s*.12,.08,0);put(box(.012,.07,.012),W,W,0,.08,.068,o,0).rotation.z=.6},
 last1:o=>{cy(o,.022,.022,.27,W,G,0,.215,0);cy(o,.023,.023,.08,0xc9654a,RD,0,.04,0)},
 lip:o=>{cy(o,.05,.05,.1,K,K2,0,.05,0);cy(o,.042,.042,.05,G,G2,0,.12,0);cy(o,.034,.034,.05,RE,RD,0,.165,0);dot(o,.034,RE,RD,0,.19,0,[1,.9,1])},
 lens:o=>{const g=new T.Group();g.rotation.set(-1.1,0,.6);g.position.y=.08;o.add(g);put(new T.TorusGeometry(.085,.016,10,32),K,K2,0,.06,0,g,.006);const d=new T.Mesh(new T.CircleGeometry(.08,28),flat(0x8fa2c8));d.position.y=.06;g.add(d);cy(g,.017,.021,.15,RE,RD,0,-.11,0)},
 glove:o=>{const g=new T.Group();g.rotation.set(-1.2,0,.25);g.position.y=.05;o.add(g);bx(g,.13,.13,.04,K,K2,0,0,0);for(let i=0;i<4;i++)cy(g,.017,.018,.12,K,K2,-.048+i*.032,.11+(i==1||i==2?.015:0),0);cy(g,.018,.018,.1,K,K2,.09,.02,0,0,-.8);bx(g,.14,.03,.05,W,G,0,-.085,0)},
 lung:o=>{for(const s of[-1,1])dot(o,.075,0xc96a60,RD,s*.07,.1,0,[.8,1.35,.7]);cy(o,.017,.017,.12,W,G,0,.2,0);for(const s of[-1,1]){const m=cy(o,.013,.013,.07,W,G,s*.03,.14,0);m.rotation.z=s*.7}},
 dice:o=>{for(const[x,z,r,q]of[[-.05,.02,.4,W],[.09,-.03,-.5,RE]]){const g=new T.Group();g.position.set(x,.055,z);g.rotation.y=r;o.add(g);bx(g,.11,.11,.11,q,q===W?G:RD);const k=q===W?RE:W;dot(g,.021,k,k,0,.055,0,[1,.3,1]);for(const[a,b]of[[-.026,.026],[.026,-.026]])dot(g,.013,K,K,a,b,.055,[1,1,.3])}},
 coin:o=>{for(let i=0;i<4;i++)cy(o,.075,.075,.018,i%2?G:W,G2,-.06+i*.004,.012+i*.021,.02);const g=new T.Group();g.position.set(.09,.085,-.02);g.rotation.set(.12,-.35,.12);o.add(g);cy(g,.08,.08,.018,G,G2,0,0,0,H);const r=put(new T.TorusGeometry(.055,.006,8,28),K,K2,0,0,.012,g,0);put(box(.07,.012,.006),K,K,0,0,.012,g,0).rotation.z=.78},
 gum:o=>{bx(o,.2,.035,.09,W,G,-.02,.02,-.04,.25);bx(o,.17,.03,.035,RE,RD,.02,.055,-.04,.1);dot(o,.05,0xb9a7b4,0x8a7a88,.06,.04,.07,[1.2,.75,1]);dot(o,.028,0xb9a7b4,0x8a7a88,.1,.03,.09)},
 mirror:o=>{const g=new T.Group();g.rotation.set(-.35,.25,0);g.position.y=.02;o.add(g);const r=put(new T.TorusGeometry(.085,.015,10,32),G,G2,0,.17,0,g,.006);r.scale.y=1.2;const d=new T.Mesh(new T.CircleGeometry(.083,30),flat(0x6d7490));d.position.set(0,.17,0);d.scale.y=1.2;g.add(d);const e=new T.Mesh(new T.CircleGeometry(.05,24),flat(0x959bb5));e.position.set(-.012,.18,.004);g.add(e);cy(g,.014,.018,.09,G,G2,0,.02,0)},
 ear:o=>{for(const[x,z,r]of[[-.06,.03,.5],[.07,-.02,-.4]]){const g=new T.Group();g.position.set(x,.045,z);g.rotation.y=r;o.add(g);cy(g,.042,.042,.08,RE,RD,0,0,0,0,H);const d=dot(g,.042,RE,RD,-.045,0,0,[.9,1,1]);cy(g,.026,.03,.05,W,G,.06,0,0,0,H)}},
 shade:o=>{const g=new T.Group();g.position.set(0,.075,.03);g.rotation.set(-.35,.25,0);o.add(g);for(const s of[-1,1]){const m=cy(g,.068,.068,.022,K,K2,s*.082,0,0,H);m.scale.set(1.12,1,.9);bx(g,.014,.014,.16,K,K2,s*.155,.02,-.08);const h=new T.Mesh(new T.PlaneGeometry(.045,.012),flat(0x959bb5));h.position.set(s*.082-.02,.025,.014);h.rotation.z=.6;g.add(h)}bx(g,.04,.016,.02,K,K2,0,.018,0)},
 cloth:o=>{bx(o,.26,.03,.18,W,G,0,.018,0,.25);bx(o,.24,.03,.15,W,G,.005,.047,-.006,.2);bx(o,.05,.034,.155,RE,RD,.07,.048,.012,.2);for(const[x,z]of[[-.14,.09],[.15,.07],[.1,.12]])dot(o,.016,0x8fa2c8,0x6d7da8,x,.008,z,[1,.5,1])},
 clock:o=>{const g=new T.Group();g.position.set(0,.115,0);g.rotation.y=.25;o.add(g);cy(g,.095,.095,.06,RE,RD,0,0,0,H);cy(g,.076,.076,.064,W,G,0,0,.002,H);put(box(.008,.05,.006),K,K,0,.022,.037,g,0);put(box(.04,.008,.006),K,K,.017,0,.037,g,0);for(const s of[-1,1]){const b=dot(g,.038,G,G2,s*.062,.098,0,[1,.75,1]);b.rotation.z=-s*.6;cy(g,.01,.012,.05,K,K2,s*.06,-.095,0,0,s*.4)}cy(g,.007,.007,.05,K,K2,0,.115,0)},
 salt:o=>{cy(o,.12,.08,.03,K,K2,0,.018,0);put(new T.ConeGeometry(.085,.16,26),W,G,0,.11,0,o,.007);put(box(.05,.012,.1),RE,RD,.0,.036,.1,o,.004)},
 slip:o=>{for(let i=0;i<4;i++)bx(o,.15,.012,.22,i%2?G:W,G2,(i%2)*.008,.01+i*.014,0,.15+i*.05);const g=new T.Group();g.position.set(0,.062,0);g.rotation.y=.3;o.add(g);for(let i=0;i<3;i++)put(box(.1-.03*(i==2),.004,.01),K,K,-.005,.004,-.06+i*.035,g,0);put(box(.05,.004,.05),RE,RD,.03,.005,.065,g,0);const c=put(new T.TorusGeometry(.03,.006,8,18),G2,K,-.05,.02,-.1,g,0);c.rotation.x=1.2},
 box:o=>{bx(o,.24,.13,.17,0x8a6a55,0x634a3b,0,.065,0,.2);for(const[s,r]of[[-1,.7],[1,-.7]]){const f=bx(o,.24,.012,.09,0x9c7a63,0x6f5444,0,.15,s*.1,.2);f.rotation.x=r}bx(o,.05,.09,.02,RE,RD,.03,.17,0,.5);cy(o,.014,.014,.14,W,G,-.05,.17,.01,.3,.3);put(box(.1,.045,.004),W,W,.018,.07,.088,o,0).rotation.y=.2}};
const make=id=>{const g=new T.Group();M[id](g);return g};
// 机の上：5つまで。ヤニエルの前に弧を描いて並べる
const slot=[[-.74,-.38],[-.4,-.56],[0,-.62],[.4,-.56],[.72,-.4]].map(([x,z])=>{const g=new T.Group();g.position.set(x,.07,z);tb.add(g);return{g,id:null,p:0}});
function show(ids){slot.forEach((s,i)=>{const id=ids[i]||null;if(s.id!==id){s.g.clear();s.id=id;if(id){s.g.add(make(id));s.p=.001}}})}
function step(dt){for(const s of slot)if(s.p&&s.p<1){s.p=Math.min(1,s.p+dt*2.6);const e=s.p;s.g.position.y=.07+(1-e)*(1-e)*.5;s.g.scale.setScalar(1.15*(1+.18*Math.sin(e*9)*(1-e)))}}
const icon={};
function icons(){const sc=new T.Scene(),c=new T.PerspectiveCamera(30,1,.1,10);sc.background=new T.Color(0x1d1f2d);c.position.set(.12,.5,.82);c.lookAt(0,.09,0);R.setPixelRatio(1);R.setSize(144,144,false);for(const id in M){const g=make(id);sc.add(g);R.render(sc,c);icon[id]=R.domElement.toDataURL('image/png');sc.remove(g)}}
return{show,step,icons,icon}})();
