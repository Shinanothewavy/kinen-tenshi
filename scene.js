// 段ごとに変わる場所の見た目：窓の天気、換気扇、電話、報知器、増える看板、禁煙マークになる輪
const SCENE=(()=>{
const LOOK=[ // wall:壁 fl:床 sky:空 win:窓(0なし 1雨 2朝 3赤い月 4灰の雪) beam:灯り tilt:輪の傾き signs:看板の数
 {wall:0x2b2e45,fl:0x22253a,sky:0x3a3f60,win:0,beam:.05,tilt:0,signs:1},{wall:0x283248,fl:0x1f2839,sky:0x2e3a55,win:1,beam:.045,tilt:.05,signs:1},
 {wall:0x32324a,fl:0x262640,sky:0x444a70,win:0,beam:.055,tilt:.1,signs:2},{wall:0x2c2a44,fl:0x222036,sky:0x33305a,win:0,beam:.04,tilt:.04,signs:2},
 {wall:0x1b1d2c,fl:0x151724,sky:0x20243a,win:0,beam:0,tilt:.12,signs:2},{wall:0x46506a,fl:0x343d54,sky:0x5a6486,win:0,beam:.03,tilt:.02,signs:9},
 {wall:0x3a2d42,fl:0x2b2134,sky:0x453a5c,win:1,beam:.05,tilt:.16,signs:3},{wall:0x58506e,fl:0x40394f,sky:0xc98a94,win:2,beam:.02,tilt:.3,signs:3},
 {wall:0x2a2a38,fl:0x20202c,sky:0x3c3c4c,win:4,beam:.05,tilt:.08,signs:14,slash:1},{wall:0x2c1a26,fl:0x20121b,sky:0x4c1c28,win:3,beam:.04,tilt:.22,signs:1}];
// 相手ごとの部屋：死神＝夜の事務所、悪魔＝赤い路地、上司＝海の底
const ROOM={shi:{wall:0x23303a,fl:0x18222b,sky:0x3b4d58,win:1,beam:.06,tilt:.1,signs:2},uri:{wall:0x3a1c24,fl:0x27121a,sky:0x63242c,win:3,beam:.035,tilt:.14,signs:1},kou:{wall:0x3a4a6a,fl:0x2a3650,sky:0x6a86b8,win:4,beam:.07,tilt:.06,signs:5},jou:{wall:0x12303a,fl:0x0c2129,sky:0x1d4c58,win:5,beam:.05,tilt:.08,signs:1}};
const w=new T.Mesh(new T.PlaneGeometry(3.2,1.8),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:0},m:{value:0},o:{value:1}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform float t,m,o;varying vec2 u;float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
 void main(){vec4 c=vec4(0.);if(m>.5&&m<1.5){for(int i=0;i<3;i++){float k=float(i),s=26.+k*16.;vec2 p=vec2(u.x*s+u.y*3.,u.y*2.2+t*(2.6+k*.7));float r=h(vec2(floor(p.x),k));p.y+=r*9.;float d=smoothstep(.09,.0,abs(fract(p.x)-.5))*smoothstep(.0,.3,fract(p.y))*step(fract(p.y),.42)*step(.45,h(vec2(floor(p.x),floor(p.y)+k)));c=max(c,vec4(.72,.78,.95,.5-k*.12)*d);}}
 else if(m>1.5&&m<2.5){float r=length((u-vec2(.62,.12))*vec2(1.78,1.));c=vec4(1.,.9,.88,smoothstep(.2,.19,r));c=mix(vec4(1.,.55,.45,.55*(1.-u.y)),c,c.a);}
 else if(m>2.5&&m<3.5){vec2 q=(u-vec2(.68,.66))*vec2(1.78,1.);float r=length(q);c=vec4(mix(vec3(.86,.2,.14),vec3(.66,.12,.1),smoothstep(.0,.05,sin(q.x*31.+q.y*17.)*sin(q.y*27.))),smoothstep(.235,.225,r));c=max(c,vec4(.86,.2,.14,.28*smoothstep(.55,.22,r)));}
 else if(m>3.5){for(int i=0;i<3;i++){float k=float(i),s=9.+k*5.;vec2 p=vec2(u.x*s*1.78+sin(t*.6+u.y*5.+k)*.4,u.y*s+t*(.8+k*.3));vec2 f=fract(p)-.5;float r=h(floor(p)+k);c=max(c,vec4(.75,.76,.82,.8)*smoothstep(.16,.1,length(f-(r-.5)*.5))*step(.62,r));}}
 if(m>4.5){vec2 q=(u-.5)*vec2(1.78,1.);float e=abs(q.y)-(.36*(1.-q.x*q.x*1.7))*(o>1.5?smoothstep(-1.,-.86,-abs(sin(t*.55+.3))):o);vec4 k=vec4(.03,.03,.05,1.);if(e<0.){k=vec4(.86,.87,.9,1.);vec2 i=q-vec2(sin(t*.7)*.16,0.);float r=length(i);if(r<.25)k=mix(vec4(.84,.2,.14,1.),vec4(.45,.07,.06,1.),step(.5,fract(r*18.)));if(length(i*vec2(2.6,.85))<.17)k=vec4(.03,.03,.05,1.);if(e>-.02)k=vec4(.03,.03,.05,1.);}c=k;}
 gl_FragColor=c;}`}));w.position.set(-2.35,1.75,-2.93);S.add(w);
// 増える禁煙の看板
const R0=(()=>{let s=7;return()=>(s=s*16807%2147483647)/2147483647})(),extra=[...Array(13)].map((_,i)=>{const c=sg.clone();const p=[[-.45,1.2],[1.45,2.75],[-.1,3.05],[1.5,.65],[-4.3,2.5],[.35,.6],[1.65,1.75],[-.35,2.2],[3.9,2.8],[-4.4,1.1],[2.8,3.05],[-1.2,3.15],[4.2,1.4]][i];c.position.set(p[0],p[1],-3.05);c.scale.setScalar(.45+R0()*.5);c.visible=false;S.add(c);return c});
// 換気扇
const fan=new T.Group();fan.position.set(1.55,2.62,-3.02);S.add(fan);put(rbox(1,.98,.1),0x565b78,0x3a3e56,0,0,0,fan);const hole2=new T.Mesh(new T.CircleGeometry(.42,36),flat(0x14151f));hole2.position.z=.07;fan.add(hole2);const bl=new T.Group();bl.position.z=.1;fan.add(bl);for(let i=0;i<4;i++){const q=new T.Mesh(new T.CircleGeometry(.38,12,0,.95),flat(0x8b90a8));q.rotation.z=i*Math.PI/2;bl.add(q)}put(cyl(.07,.07,.05),0xb9bdd2,0x7d8199,0,0,.02,bl,.008).rotation.x=Math.PI/2;for(let i=-1;i<2;i++){const b=new T.Mesh(box(.02,.84,.01),flat(0x3a3e56));b.position.set(i*.22,0,.14);fan.add(b)}
// 電話
const ph=new T.Group();ph.position.set(-.5,.085,-.02);tb.add(ph);const pb2=put(rbox(.2,.38,.035),0x23242f,0x14151f,0,0,0,ph,.01);pb2.rotation.set(-Math.PI/2,0,0);const scr=new T.Mesh(new T.PlaneGeometry(.165,.33),flat(0x3a3f60));scr.rotation.x=-Math.PI/2;scr.position.y=.024;ph.add(scr);const pb3=new T.Mesh(new T.CircleGeometry(.045,20),flat(0xd63a26));pb3.rotation.x=-Math.PI/2;pb3.position.set(0,.026,.08);ph.add(pb3);
// 火災報知器
const al=new T.Group();al.position.set(-.38,2.75,-3.05);S.add(al);put(cyl(.2,.2,.1),0xd63a26,0x9a2a1b,0,0,0,al).rotation.x=Math.PI/2;const lamp2=put(new T.SphereGeometry(.09,18,12),0x7a2018,0x5a1610,0,0,.08,al,.01);
// 輪に入る赤い斜線（禁煙マークに見えてくる）
const slash=new T.Mesh(box(1.1,.085,.05),new T.MeshBasicMaterial({color:0xd63a26,transparent:true,opacity:.92}));slash.rotation.z=-.78;slash.visible=false;slash.renderOrder=1.5;halo.add(slash);
let L=LOOK[0],c={},eo=2,watch=false,buzz=0,alarm=0,gust=0;const col=(m,h,dt)=>m.color.lerp(new T.Color(h),1-Math.exp(-3*dt));
// 海の底の泡
const bub=new T.Group();bub.visible=false;S.add(bub);for(let i=0;i<22;i++){const b=new T.Mesh(new T.RingGeometry(.03+i%3*.018,.04+i%3*.02,20),new T.MeshBasicMaterial({color:0x7fb2bd,transparent:true,opacity:.6,depthWrite:false}));b.userData.x=((i*37)%80)/10-4;b.position.set(b.userData.x,((i*53)%44)/10-1,-2.6+i%5*.35);bub.add(b)}
function eye(on){w.material.uniforms.o.value=eo=watch?eo:2;w.material.uniforms.m.value=on?5:w.userData.m||0}
// 上司の目の開き具合（0〜1）
const lid=v=>{eo=v};
function set(n,cond,who){L=ROOM[who]||LOOK[n<LOOK.length?n:(n*7)%9];watch=who==='jou';eo=watch?0:2;bub.visible=watch;c=cond||{};fan.visible=!!c.gust;ph.visible=!!c.phone;al.visible=!!c.alarm;extra.forEach((e,i)=>e.visible=i<L.signs-1&&!(fan.visible&&Math.hypot(e.position.x-1.55,e.position.y-2.62)<.8)&&!(al.visible&&Math.hypot(e.position.x+.38,e.position.y-2.75)<.6));slash.visible=!!L.slash;w.userData.m=w.material.uniforms.m.value=c.w0&&c.w0<.9&&!L.win?1:L.win}
function step(t,dt){col(wall.material,L.wall,dt);col(fl.material,L.fl,dt);col(sky.material,L.sky,dt);beam.material.opacity=ease2(beam.material.opacity,c.dark?0:L.beam,3,dt);w.material.uniforms.t.value=t;const oo=w.material.uniforms.o;oo.value=eo>1.5?2:ease2(Math.min(1,oo.value),eo,eo>.5?16:7,dt);if(bub.visible)bub.children.forEach((b,i)=>{b.position.y+=dt*(.18+i%4*.07);if(b.position.y>3.4)b.position.y=-1;b.position.x=b.userData.x+Math.sin(t*.9+i)*.08});gust=Math.max(0,gust-dt);bl.rotation.z-=dt*(4+22*gust);
 buzz=Math.max(0,buzz-dt);const b=buzz>0&&buzz<.95;ph.position.x=-.5+(b?Math.sin(t*90)*.012:0);ph.rotation.y=.25+(b?Math.sin(t*77)*.03:0);scr.material.color.setHex(buzz>0?0xc9d2f0:0x3a3f60);alarm=Math.max(0,alarm-dt);lamp2.material.uniforms.c.value.setHex(alarm>0&&Math.sin(t*26)>0?0xff8064:0x7a2018);
 if(L.slash)extra.forEach((e,i)=>e.rotation.z=Math.sin(t*.7+i)*.5);else extra.forEach(e=>e.rotation.z=0);halo.rotation.z=ease2(halo.rotation.z,L.tilt,2,dt)}
const ease2=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
// 顔に足す物：禁煙外来のパッチ、徹夜のくま
function face2(n){const g=FACE.c.getContext('2d');if(n===5||n===6){g.save();g.translate(494,517);g.rotate(-.12);g.fillStyle='#e9c9b8';g.strokeStyle='#06060b';g.lineWidth=2.6;g.beginPath();g.rect(-14,-10,28,20);g.fill();g.stroke();g.fillStyle='#d6492f';g.fillRect(-7,-1.6,14,3.2);g.restore()}
 if(n===7||n===8){g.save();g.strokeStyle='#8f93ac';g.lineWidth=2.6;g.lineCap='round';for(const x of[331,481]){g.beginPath();g.moveTo(x-19,501);g.quadraticCurveTo(x,509,x+19,500);g.stroke()}g.restore()}}
return{lid,set,step,eye,face2,ring(){buzz=1.5},alarm(){alarm=1.6},gust(){gust=1}}})();
