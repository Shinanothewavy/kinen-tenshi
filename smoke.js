// 煙：①立ちのぼる煙＝渦に流される細い筒の膜 ②吐いた煙＝ほどける雲 ③天使の輪＝渦輪の体積描画
const SMOKE=(T=>{
 const NOISE=`float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
 float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
 float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+vec3(1.7,9.2,3.1);a*=.5;}return s;}`;
 // 非圧縮の流れ（ABC流）を3つの大きさで重ねる：膜が引き伸ばされ、折りたたまれる
 const SC=[[2.1,.115,.35],[4.6,.085,-.5],[9.7,.07,.8],[19,.05,-1.3],[37,.028,1.9]];
 function flow(x,y,z,t,m,o){let a=0,b=0,c=0;for(const[k,v,w]of SC){const X=x*k+w*t*.7,Y=y*k-t*(.55*k*.32),Z=z*k+w*t+1.3;a+=v*(Math.sin(Z)+.8*Math.cos(Y));b+=v*.55*(Math.sin(X)+Math.cos(Z));c+=v*(.8*Math.sin(Y)+Math.cos(X))}o[0]=a*m;o[1]=b*m;o[2]=c*m}
 class Plume{
  constructor(scene,{rows=210,k=14,rate=62,rise=.5,r0=.0085,calm=.55,gain=1}={}){
   Object.assign(this,{rows,k,rate,rise,r0,calm,n:0,acc:0,on:0});this.p=new Float32Array(rows*k*3);this.age=new Float32Array(rows).fill(99);this.str=new Float32Array(rows);
   const g=this.g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(rows*(k+1)*3),3));g.setAttribute('d',new T.BufferAttribute(new Float32Array(rows*(k+1)),1));
   const ix=[];for(let r=0;r<rows-1;r++)for(let i=0;i<k;i++){const a=r*(k+1)+i,b=a+k+1;ix.push(a,b,a+1,a+1,b,b+1)}g.setIndex(ix);
   this.m=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,extensions:{derivatives:true},uniforms:{g:{value:gain}},
    vertexShader:'attribute float d;varying float D;varying vec3 v;void main(){D=d;vec4 q=modelViewMatrix*vec4(position,1.);v=q.xyz;gl_Position=projectionMatrix*q;}',
    // 膜を斜めに見るほど通る厚みが増える → 折り目が絹のように光る
    fragmentShader:'uniform float g;varying float D;varying vec3 v;void main(){vec3 n=normalize(cross(dFdx(v),dFdy(v)));float c=abs(dot(n,normalize(v)));float a=1.-exp(-D*g*(.35+.65/(c*2.2+.16)));gl_FragColor=vec4(mix(vec3(.62,.68,.86),vec3(.97,.97,1.),clamp(a*1.6,0.,1.)),a);}'}));
   this.m.frustumCulled=false;this.m.renderOrder=7;scene.add(this.m)}
  step(dt,t,src,on,wind=0){const{rows,k,p,age,str}=this;this.on+=(on-this.on)*(1-Math.exp(-5*dt));const o=[0,0,0];
   for(let r=0;r<rows;r++){if(age[r]>90)continue;age[r]+=dt;const a=age[r],s=Math.max(0,Math.min(1,(a-this.calm)/1.15)),m=.04+s*s*(3-2*s)*1.05,up=this.rise*(1-.32*s);
    for(let i=0;i<k;i++){const j=(r*k+i)*3;flow(p[j],p[j+1],p[j+2],t,m,o);const w=i/k*6.2832+r*.013,e=.012+.05*s;p[j]+=(o[0]+wind*s+Math.cos(w)*e)*dt;p[j+1]+=(up+o[1])*dt;p[j+2]+=(o[2]+Math.sin(w)*e)*dt}}
   this.acc+=dt*this.rate;const c=Math.floor(this.acc);this.acc-=c;
   for(let q=0;q<c;q++){this.n=(this.n+1)%rows;const r=this.n,lag=(c-1-q+this.acc)/this.rate;age[r]=lag;str[r]=this.on*(.86+.14*Math.sin(t*3.1)*Math.sin(t*1.7));
    for(let i=0;i<k;i++){const w=i/k*6.2832+t*.6,j=(r*k+i)*3;p[j]=src.x+Math.cos(w)*this.r0;p[j+1]=src.y+lag*this.rise;p[j+2]=src.z+Math.sin(w)*this.r0*.75}}
   const P=this.g.attributes.position,D=this.g.attributes.d,L=rows/this.rate;
   for(let v=0;v<rows;v++){const r=(this.n-v+rows)%rows,a=age[r];let per=0;
    for(let i=0;i<=k;i++){const j=(r*k+i%k)*3,q=(v*(k+1)+i)*3;P.array[q]=p[j];P.array[q+1]=p[j+1];P.array[q+2]=p[j+2];if(i){const dx=P.array[q]-P.array[q-3],dy=P.array[q+1]-P.array[q-2],dz=P.array[q+2]-P.array[q-1];per+=Math.sqrt(dx*dx+dy*dy+dz*dz)}}
    const thin=Math.min(1,Math.pow(this.r0*6/(per+1e-5),.5)),f=a>90?0:Math.min(1,a*9)*Math.max(0,1-Math.pow(a/L,1.6));for(let i=0;i<=k;i++)D.array[v*(k+1)+i]=.5*str[r]*thin*f}
   P.needsUpdate=D.needsUpdate=true}}
 class Breath{
  constructor(scene,n=44){this.i=0;this.a=[...Array(n)].map((_,i)=>{const m=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{k:{value:1},s:{value:i*7.31},o:{value:.5},c:{value:new T.Color(0xe9ecf8)}},
    vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:NOISE+`uniform float k,s,o;uniform vec3 c;varying vec2 u;void main(){float r=length(u);if(r>1.)discard;vec3 p=vec3(u*1.5,s+k*1.1);vec2 w=vec2(fbm(p+3.1),fbm(p+8.7))-.5;float n=fbm(vec3(u*1.7+w*1.9,s+k*.7));
     float d=smoothstep(.30+k*.24,.78,n+(1.-r)*.42-.12)*smoothstep(1.,.35,r);float l=.74+.26*smoothstep(-.5,.7,u.y+w.y);gl_FragColor=vec4(c*l,d*o*smoothstep(0.,.08,k)*pow(1.-k,1.3));}`}));m.visible=false;m.renderOrder=8;scene.add(m);return{m,l:9,L:1}})}
  add(p,v,s,L,o=.5,c=0xe9ecf8){const q=this.a[this.i++%this.a.length];q.m.position.copy(p);q.v=v.clone();q.s=s;q.L=L;q.l=0;q.r=Math.random()*6.28;q.w=(Math.random()-.5)*.5;q.m.material.uniforms.o.value=o;q.m.material.uniforms.c.value.set(c)}
  step(dt,t,cam){for(const q of this.a){if(q.l>=q.L){q.m.visible=false;continue}q.m.visible=true;q.l+=dt;const k=Math.min(1,q.l/q.L),d=Math.exp(-1.9*dt);q.v.multiplyScalar(d);q.v.y+=.16*dt;q.m.position.addScaledVector(q.v,dt);q.m.scale.setScalar(q.s*(.35+2.1*Math.pow(k,.55)));q.m.quaternion.copy(cam.quaternion);q.m.rotateZ(q.r+q.w*q.l);q.m.material.uniforms.k.value=k}}}
 function ring(R=.6,a=.1){const m=new T.Mesh(new T.BoxGeometry((R+a*2.4)*2,(R+a*2.4)*2,a*4.6),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.BackSide,uniforms:{t:{value:0},k:{value:0},e:{value:new T.Vector3()},R:{value:R},a:{value:a}},
   vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:NOISE+`uniform float t,k,R,a;uniform vec3 e;varying vec3 p;
    float den(vec3 q){float th=atan(q.y,q.x),l=length(q.xy)-R;float wb=a*(.35+k*.9)*sin(th*3.+t*.9)*.5;vec2 s=vec2(l,q.z-wb);float r=length(s)/a,ph=atan(s.y,s.x)+t*1.5-r*2.4;
     vec3 c=vec3(cos(th)*3.2,sin(th)*3.2,0.)+vec3(cos(ph)*r*.9,sin(ph)*r*.9,t*.16);float n=fbm(c*1.7);return smoothstep(1.75,.25,r+(n-.5)*(2.1+k*1.2))*(.55+.9*n);}
    void main(){vec3 d=normalize(p-e);vec3 b=vec3(R+a*2.4,R+a*2.4,a*2.3),i=1./d,n0=-i*e-abs(i)*b;float A=max(max(n0.x,n0.y),n0.z),L=distance(p,e)-A,s=L/30.,T=1.,g=0.;float j=h3(vec3(gl_FragCoord.xy,1.));
     for(int q=0;q<30;q++){vec3 x=e+d*(A+s*(float(q)+j));float v=den(x)*s*17.;if(v>.001){float w=T*(1.-exp(-v));g+=w*(.80+.2*smoothstep(-a,a,x.z));T*=exp(-v);if(T<.02)break;}}
     float al=1.-T;gl_FragColor=vec4(vec3(.95,.96,1.)*g/max(al,.001),al);}`}));m.renderOrder=1;const v=new T.Vector3();m.onBeforeRender=(r,s,c)=>{m.material.uniforms.e.value.copy(m.worldToLocal(v.setFromMatrixPosition(c.matrixWorld)))};return m}
 return{Plume,Breath,ring}})(THREE);
