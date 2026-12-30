// 舞台：部屋と天使の板（demo/demo.js から部屋と部品だけを取り出したもの）
const T=THREE,INK=0x07070c,$=q=>document.querySelector(q);
const R=new T.WebGLRenderer({antialias:true});R.setPixelRatio(Math.min(devicePixelRatio,2));document.body.prepend(R.domElement);
const S=new T.Scene();S.background=new T.Color(0x191b29);
const cam=new T.PerspectiveCamera(38,1,.1,60);
const flat=c=>new T.MeshBasicMaterial({color:c});
// 太い輪郭線：裏返した少し大きい形を重ねる（キャラの線の太さに合わせる）
const line=(w=.018)=>new T.ShaderMaterial({side:T.BackSide,uniforms:{w:{value:w}},vertexShader:'uniform float w;void main(){vec3 n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);p.xyz+=n*w;gl_Position=projectionMatrix*p;}',fragmentShader:'void main(){gl_FragColor=vec4(.027,.027,.047,1.);}'});
// 3段階の影だけの平塗り
const toon=(c,d)=>new T.ShaderMaterial({uniforms:{c:{value:new T.Color(c)},d:{value:new T.Color(d)}},vertexShader:'varying vec3 n;void main(){n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 c,d;varying vec3 n;void main(){float l=dot(normalize(n),normalize(vec3(-.35,.8,.5)));gl_FragColor=vec4(l>.25?c:d,1.);}'});
function put(g,c,d,x,y,z,o=S,w){const m=new T.Mesh(g,toon(c,d));m.position.set(x,y,z);o.add(m);if(w!==0){const e=new T.Mesh(g,line(w));m.add(e)}return m}
const box=(w,h,d)=>new T.BoxGeometry(w,h,d),cyl=(a,b,h,n=32)=>new T.CylinderGeometry(a,b,h,n);
// 角の法線をなめらかにして、輪郭線の切れ目を防ぐ
function rbox(w,h,d){const s=new T.Shape(),r=.04,x=w/2,y=h/2;s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.quadraticCurveTo(x,-y,x,-y+r);s.lineTo(x,y-r);s.quadraticCurveTo(x,y,x-r,y);s.lineTo(-x+r,y);s.quadraticCurveTo(-x,y,-x,y-r);s.lineTo(-x,-y+r);s.quadraticCurveTo(-x,-y,-x+r,-y);const g=new T.ExtrudeGeometry(s,{depth:d-.06,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:2});g.translate(0,0,-d/2+.03);return g}
// ---- 部屋（深夜の喫煙所）
const fl=new T.Mesh(new T.PlaneGeometry(16,16),flat(0x22253a));fl.rotation.x=-Math.PI/2;fl.position.y=-1.15;S.add(fl);
const wall=new T.Mesh(new T.PlaneGeometry(16,7),flat(0x2b2e45));wall.position.set(0,2,-3.2);S.add(wall);
for(let i=-7;i<=7;i++){const l=new T.Mesh(box(.02,7,.01),flat(0x222539));l.position.set(i*1.05,2,-3.18);S.add(l)}
for(const y of[-.1,1,2.1,3.2]){const l=new T.Mesh(box(16,.02,.01),flat(0x222539));l.position.set(0,y,-3.18);S.add(l)}
// 窓と夜の街
put(rbox(3.5,2.1,.12),0x14151f,0x0f1018,-2.35,1.75,-3.1);
const sky=new T.Mesh(new T.PlaneGeometry(3.2,1.8),flat(0x3a3f60));sky.position.set(-2.35,1.75,-3.02);S.add(sky);
[[-3.7,.7,.45],[-3.2,1.1,.4],[-2.75,.55,.5],[-2.2,.95,.42],[-1.65,.7,.5],[-1.15,1.15,.4]].forEach(([x,h,w],i)=>{const b=new T.Mesh(new T.PlaneGeometry(w,h),flat(0x1c1e2e));b.position.set(x,.86+h/2,-3.0);S.add(b);for(let k=0;k<3;k++){const q=new T.Mesh(new T.PlaneGeometry(.06,.07),flat((i+k)%4==0?0xe2452e:0xb9bdd2));q.position.set(x-.1+(k%2)*.18,1+k*.17,-2.99);if(1+k*.17<.82+h)S.add(q)}});
for(const x of[-2.35]){put(box(.05,1.85,.05),0x14151f,0x0f1018,x,1.75,-2.98,S,0)}
// 自動販売機
const vm=new T.Group();vm.position.set(2.75,.35,-2.55);S.add(vm);
put(rbox(1.5,3,.8),0xc93622,0x8c2417,0,0,0,vm,.025);const vg=new T.Mesh(new T.PlaneGeometry(1.2,1.45),flat(0xe9ebf4));vg.position.set(0,.55,.42);vm.add(vg);
for(let r=0;r<3;r++)for(let i=0;i<5;i++){put(box(.15,.27,.05),[0x3a3d55,0xeceaf0,0xd63a26,0x8b90a8][(r*2+i)%4],0x2a2c3f,-.44+i*.22,1.02-r*.46,.45,vm,.01)}
put(rbox(1.1,.3,.06),0x1a1b27,0x12131c,0,-.95,.42,vm,.012);
// 看板（禁煙マーク）
const sg=new T.Group();sg.position.set(.65,2.55,-3.05);S.add(sg);put(cyl(.42,.42,.06),0xeceaf0,0xeceaf0,0,0,0,sg).rotation.x=Math.PI/2;
const ring=new T.Mesh(new T.TorusGeometry(.33,.055,8,40),flat(0xd63a26));ring.position.z=.06;sg.add(ring);const sl=new T.Mesh(box(.64,.09,.03),flat(0xd63a26));sl.rotation.z=-.78;sl.position.z=.07;sg.add(sl);const cg=new T.Mesh(box(.42,.075,.02),flat(0x1a1b27));cg.position.z=.05;sg.add(cg);
// つり下げ灯と光の筋
const lamp=new T.Group();lamp.position.set(0,3.75,.2);S.add(lamp);put(cyl(.02,.02,1.2,8),0x14151f,0x14151f,0,.6,0,lamp,0);put(cyl(.12,.5,.3),0x3a3d55,0x262838,0,-.05,0,lamp);
const beam=new T.Mesh(new T.ConeGeometry(2.6,4.4,40,1,true),new T.MeshBasicMaterial({color:0xffd9cf,transparent:true,opacity:.05,depthWrite:false,side:T.DoubleSide}));beam.position.y=-2.3;lamp.add(beam);
// テーブルと灰皿
const tb=new T.Group();tb.position.set(0,-.62,1.26);S.add(tb);const tg=cyl(1,1,.13,64),tTop=put(tg,0x4a3a44,0x2e2430,0,0,-.12,tb,.022);tTop.scale.set(2.5,1,1.12);const lg=put(cyl(.5,.7,.9),0x2b2330,0x211a26,0,-.5,-.1,tb,.02);
tb.traverse(m=>m.renderOrder=0);const ash=new T.Group();ash.position.set(.98,.07,.12);tb.add(ash);put(cyl(.27,.22,.1),0xb9bdd2,0x7d8199,0,.05,0,ash,.014);const hole=new T.Mesh(new T.CircleGeometry(.21,32),flat(0x3a3d55));hole.rotation.x=-Math.PI/2;hole.position.y=.102;ash.add(hole);
for(const[a,x,z]of[[.4,-.05,.05],[2,.07,-.04],[3.4,0,-.08]]){const s=put(cyl(.022,.022,.15,10),0xeceaf0,0xb9bdd2,x,.13,z,ash,.008);s.rotation.set(1.1,a,0)}
const pack=put(rbox(.3,.44,.12),0xeceaf0,0xb9bdd2,-1.05,.14,.2,tb,.014);pack.rotation.set(-Math.PI/2,0,.35);const pb=new T.Mesh(new T.PlaneGeometry(.29,.16),flat(0xd63a26));pb.position.set(0,.09,.062);pack.add(pb);
// ---- 天使：常にカメラを向く板。揺れは頂点で、表情は絵の差し替えで作る
const A=new T.Group();A.position.set(0,-.86,0);S.add(A);
const L=new T.TextureLoader(),tex=n=>{const t=L.load(window.IMG?IMG[n]:'../demo/img/'+n+'.webp');t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=8;return t};
const U={t:{value:0},br:{value:1},lean:{value:0},sq:{value:0},shake:{value:0}};
// 部品ごとの揺れ：体は呼吸とケープ、頭は髪、羽は先ほど遅れて大きく
const MOVE={
 wing:'float o=uv.x;p.y+=sin(t*1.7-o*1.6)*.13*o*o*br;p.x+=sin(t*1.7-o*1.6+.5)*.03*o;',
 body:'float b=sin(t*1.7);p.y+=b*.014*h*br;p.x*=1.+b*.008*smoothstep(.1,.35,h)*(1.-smoothstep(.35,.6,h));float cape=smoothstep(.42,0.,h)*smoothstep(.24,.5,abs(uv.x-.5));p.x+=sin(t*1.3+uv.y*6.)*.022*cape;p.x+=lean*.45*h*h;',
 head:'float hair=smoothstep(.72,.5,h)*smoothstep(.13,.3,abs(uv.x-.5));p.x+=sin(t*1.7-1.2+uv.y*6.)*.02*hair;p.y+=sin(t*1.7-1.6)*.006*hair;',
 hand:''};
const VS=k=>`uniform float t,br,lean,sq,shake;varying vec2 u;void main(){u=uv;vec3 p=position;float h=uv.y;${MOVE[k]}gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`;
const FS='uniform sampler2D m;varying vec2 u;void main(){vec4 c=texture2D(m,u);if(c.a<.04)discard;gl_FragColor=c;}';
// 羽は、先から灰になって欠けていく（burn 0〜1）。境目は火種のように赤い
const BURN={value:0},FW='uniform sampler2D m;uniform float burn;varying vec2 u;float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}void main(){vec4 c=texture2D(m,u);if(c.a<.04)discard;float d=length((u-vec2(.05,.55))*vec2(1.,.8))+(n(u*9.)-.5)*.22+(n(u*26.)-.5)*.09,e=1.12-burn*.72-d;if(e<0.)discard;float g=smoothstep(.22,0.,e)*step(.001,burn);c.rgb=mix(c.rgb,vec3(.42,.43,.5)*(.55+.6*n(u*40.)),g*.8);c.rgb=mix(c.rgb,vec3(1.,.32,.14)*c.a,smoothstep(.018,.004,e)*step(.001,burn));gl_FragColor=c;}';
const H=2.95,W=H*832/1216;
const PX=W/832,mk=(w,h,k)=>{const g=new T.PlaneGeometry(w,h,18,26);g.translate(k=='wing'?w/2:0,h/2,0);return new T.Mesh(g,new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:{...U,burn:BURN,m:{value:null}},vertexShader:VS(k),fragmentShader:k=='wing'?FW:FS}))};
const B=new T.Group();A.add(B);                       // 全身（つぶれ・伸びはここに掛ける）
const body=mk(W,H,'body');body.material.uniforms.m.value=tex('body');body.renderOrder=4;B.add(body);
const NY=(1216-640)*PX,HD=new T.Group();HD.position.set(0,NY,-.012);B.add(HD);   // 頭：首を軸に動く
const head=mk(W,H,'head');head.position.y=-NY;head.renderOrder=3;head.material.uniforms.m.value=tex('head');HD.add(head);
const ft=new T.CanvasTexture(FACE.c);ft.minFilter=T.LinearMipmapLinearFilter;ft.anisotropy=8;const face=new T.Mesh(new T.PlaneGeometry(FACE.FW*PX,FACE.FH*PX),new T.MeshBasicMaterial({map:ft,transparent:true,depthWrite:false}));face.position.set((FACE.X0+FACE.FW/2-416)*PX,(1216-FACE.Y0-FACE.FH/2)*PX-NY,.002);face.renderOrder=3.5;HD.add(face);
const wg=[1,-1].map(s=>{const p=new T.Group(),m=mk(1024*PX,1024*PX,'wing');p.position.set(s*84*PX,-58*PX,-.12);p.scale.x=s;p.add(m);m.material.uniforms.m.value=tex('wing');m.renderOrder=2;B.add(p);return p});
// 煙の輪：本物の3Dなので、見る角度で形が変わる
const HY=2.66-NY,halo=new T.Group(),hm=SMOKE.ring(.56,.095);halo.add(hm);HD.add(halo);halo.position.set(0,HY,-.3);halo.rotation.x=1.2;
