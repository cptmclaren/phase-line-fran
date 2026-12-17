"use strict";
// Shared shader pieces, particles, tracers, debris, decals, lights and the post chain.
const rnd=(a=1,b)=>b==null?Math.random()*a:a+Math.random()*(b-a);
const U={uN:{value:null},uT:{value:0},sun:{value:new T3.Vector3(.5,.7,.4)},amb:{value:new T3.Color(.5,.5,.5)},key:{value:new T3.Color(1,1,1)}};
// tileable fractal noise in four channels
U.uN.value=(()=>{const S=256,d=new Uint8Array(S*S*4);for(let ch=0;ch<4;ch++){const f=new Float32Array(S*S);let lo=9,hi=-9;for(let o=0,am=1,c=[4,6,3,8][ch];o<5;o++,am*=.55,c*=2){const R=rng(ch*77+o*13+5);R();const g=Array.from({length:c*c},R),sm=t=>t*t*(3-2*t);for(let y=0;y<S;y++)for(let x=0;x<S;x++){const u=x/S*c,v=y/S*c,i=u|0,j=v|0,a=sm(u-i),b=sm(v-j),k=(i+1)%c,l=(j+1)%c;f[y*S+x]+=am*((g[j*c+i]*(1-a)+g[j*c+k]*a)*(1-b)+(g[l*c+i]*(1-a)+g[l*c+k]*a)*b)}}for(const v of f){lo=Math.min(lo,v);hi=Math.max(hi,v)}for(let i=0;i<S*S;i++)d[i*4+ch]=(f[i]-lo)/(hi-lo)*255}
  const t=new T3.DataTexture(d,S,S);t.wrapS=t.wrapT=T3.RepeatWrapping;t.magFilter=T3.LinearFilter;t.minFilter=T3.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t})();

// Soldier pose. iA: gait phase, stride, crouch, fall. iB: aim, recoil(+)/hands(-), prone, head yaw (falling: sign = direction). iC: pitch, lean.
const POSE=`attribute vec4 iA;attribute vec4 iB;attribute vec2 iC;attribute float pt;
void R2(inout vec2 p,inout vec2 n,vec2 o,float a){float c=cos(a),s=sin(a);p-=o;p=vec2(p.x*c-p.y*s,p.x*s+p.y*c)+o;n=vec2(n.x*c-n.y*s,n.x*s+n.y*c);}
void RZ(inout vec3 p,inout vec3 n,vec2 o,float a){vec2 q=p.xy,m=n.xy;R2(q,m,o,a);p.xy=q;n.xy=m;}
void RY(inout vec3 p,inout vec3 n,vec2 o,float a){vec2 q=p.xz,m=n.xz;R2(q,m,o,a);p.xz=q;n.xz=m;}
void RX(inout vec3 p,inout vec3 n,vec2 o,float a){vec2 q=p.yz,m=n.yz;R2(q,m,o,a);p.yz=q;n.yz=m;}
float footA(float th,float kn){return (th-kn)*.35;}
float depthOf(float th,float kn){float k=.44*cos(th),f=footA(th,kn);return max(k+.1,k+.4*cos(th-kn)+.08*cos(f)+max(-.2*sin(f),.08*sin(f)));}
void pose(inout vec3 p,inout vec3 n){
 float ph=iA.x,fa=clamp(iA.w,0.,1.),pr=iB.z*(1.-smoothstep(0.,.3,fa)),live=1.-smoothstep(0.,.35,fa),dir=iB.w<0.?-1.:1.,aim=iB.x*live,ln=iC.y*live*(1.-pr);
 float buck=smoothstep(0.,.4,fa),f2=smoothstep(.3,.95,fa),up=1.-f2,fw=dir>0.?f2:0.,bk=dir<0.?f2:0.;
 float cr=iA.z*(1.-pr)*live,k2=smoothstep(.5,1.,cr),cb=cr*(1.-k2),st=iA.y,s=st*(1.-.75*k2);
 float rec=max(iB.y,0.)*live,rl=max(-iB.y,0.)*live,rw=smoothstep(0.,.12,rl)*(1.-smoothstep(.88,1.,rl));
 vec2 th,kn;for(int i=0;i<2;i++){float a=ph+(i==1?3.14159:0.),l=i==1?1.:0.,sw=sin(a),ct=max(0.,cos(a-.25));
  float T=s*(.2+.92*sw)+cb*2.+k2*(1.-l)*1.5,K=s*(.22+1.45*ct)+cb*3.5+k2*mix(1.5,1.9,l);
  T=mix(T,.1,buck);K=mix(K,1.9,buck);
  T=mix(T,.13,max(pr,fw));K=mix(K,st*.75*max(0.,sw)+fw*.12,max(pr,fw));
  T=mix(T,.05+l*.75,bk);K=mix(K,.08+l*1.3+st*1.6*max(0.,sw)*(1.-l),bk);
  if(i==0){th.x=T;kn.x=K;}else{th.y=T;kn.y=K;}}
 float hip=max(depthOf(th.x,kn.x),depthOf(th.y,kn.y))+s*.07*abs(cos(ph))*up;
 float A=-1.5708*max(pr,fw)+1.5708*bk,h=hip*cos(A)+(pr*.24+fw*.24+bk*.17)*abs(sin(A));
 float L=s*.27+cb*1.05+k2*.1-rec*.06+buck*up*.55-pr*.3+bk*.24-fw*.04;
 if(pt>.5&&pt<2.5){bool rt=pt>1.5;float T=rt?th.y:th.x,K=rt?kn.y:kn.x,z=rt?.11:-.11,sd=rt?1.:-1.;
  if(p.y<.081)RZ(p,n,vec2(0.,.08),footA(T,K)*(1.-max(pr,fw))-(T-K)*(1.-max(pr,fw))-1.15*max(pr,fw));
  if(p.y<.495&&!(p.y>.43&&p.y<.47))RZ(p,n,vec2(0.,.48),-K);
  RZ(p,n,vec2(0.,.92),T);
  float ab=.07+cr*.1+pr*(.16+st*.55*max(0.,sin(ph+(rt?3.14159:0.))))+f2*(rt?.34:.14);RX(p,n,vec2(.92,z),-sd*ab);
  p.z+=ln*.1*clamp(p.y/.92,0.,1.);
 }else{
  vec3 hp=p,hn=n;bool arm=pt>2.5&&pt<5.5;float tw=sin(ph)*.38*s*up;
  if(pt>5.5){RY(p,n,vec2(.02,0.),iB.w*live+tw*.8+sin(ph*.7)*st*.5*f2);RZ(p,n,vec2(0.,1.5),L*.85*up+pr*1.35+fw*.12-bk*.15+iC.x*aim*.5);}
  if(arm){float low=1.-aim;low*=1.-pr;
   if(pt>3.5&&pt<4.5&&rw>0.){RZ(p,n,vec2(0.,1.39),-rw*(.55+.28*sin(rl*25.)));RY(p,n,vec2(0.,-.235),-rw*.2);}
   if(pt>4.5&&rw>0.)RX(p,n,vec2(1.42,.12),rw*.5);
   float g=iC.x*aim+rec*.1+rw*.2-low*(.78-.2*s)+sin(ph*2.+.6)*.11*s*low;
   p.x-=rec*.07;
   RZ(p,n,vec2(0.,1.39),(g+L*up+pr*1.5708)*up);
   RY(p,n,vec2(0.,0.),(-.42*low*(.35+.65*s)+sin(ph)*.42*s*(1.-.65*aim))*up);
   RX(p,n,vec2(1.39,.1),-ln*.45);
   if(pt<3.5){RZ(p,n,vec2(0.,1.39),-.1*f2);RY(p,n,vec2(0.,.235),f2*1.4);RX(p,n,vec2(1.39,.235),f2*(.35+sin(ph*.8)*st*.9));}
   else if(pt<4.5){RX(p,n,vec2(1.39,-.235),bk*2.8);RZ(p,n,vec2(0.,1.39),fw*1.5+bk*1.75);RX(p,n,vec2(1.39,-.235),-f2*(.55+sin(ph)*st*1.2));}
  }
  RY(p,n,vec2(0.,0.),tw);
  RX(p,n,vec2(.92,0.),ln*.45);p.z+=ln*.1;
  RZ(p,n,vec2(0.,.92),-L);
 }
 p.y-=.92;RZ(p,n,vec2(0.),A);p.y+=h;
 if(pt>4.5&&pt<5.5&&fa>0.){vec3 r=position-vec3(.42,1.42,.12),q,m=normal;float y=dir>0.?.35:-.5;q=vec3(r.x*cos(y)-r.y*sin(y),.045-r.z,r.x*sin(y)+r.y*cos(y));m=vec3(m.x*cos(y)-m.y*sin(y),-m.z,m.x*sin(y)+m.y*cos(y));q+=vec3(dir>0.?-.05:.25,0.,.74);float w=smoothstep(.08,.62,fa);p=mix(p,q,w);n=normalize(mix(n,m,w)+vec3(0.,1e-4,0.));}
 p.y=max(p.y,.012);}`;
function patch(m,{local,limb,ground,clean,still}={}){m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uN:U.uN,uT:U.uT});
  s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
${ground?'':'attribute vec4 cl;'}varying vec4 vC;varying vec3 vP;varying vec3 vG;uniform float uT;${limb?POSE:''}`)
   .replace('#include <beginnormal_vertex>',limb?'vec3 objectNormal=normal;vec3 PP=position;pose(PP,objectNormal);':'vec3 objectNormal=normal;')
   .replace('#include <begin_vertex>',`vec3 transformed=${limb?'PP':'position'};${ground?'vC=vec4(0.);':'vC=vec4(cl.rgb/255.,cl.a);'}
${limb||local||ground?'':'if(vC.a>'+(still?'4.5':'3.5')+'&&vC.a<5.5){float w=sin(uT*1.9+position.x*.6+position.z*.4)+.5*sin(uT*4.3+position.z*1.3);w*=clamp(position.y*.45,0.,1.);transformed.x+=w*.07;transformed.z+=w*.05;}'}
vP=${local||limb?'transformed':'(modelMatrix*vec4(transformed,1.)).xyz'};vG=objectNormal;`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec4 vC;varying vec3 vP;varying vec3 vG;uniform sampler2D uN;')
   .replace('#include <color_fragment>',ground?`
{vec4 a=texture2D(uN,vP.xz*.021),b=texture2D(uN,vP.xz*.19),c=texture2D(uN,vP.xz*.9);float l=dot(diffuseColor.rgb,vec3(.33)),sand=smoothstep(.16,.34,l);diffuseColor.rgb*=.78+.16*a.r+.16*b.g+.2*c.b;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.40,.29,.17),smoothstep(.6,.86,a.g)*mix(.5,.25,sand));vec4 k=texture2D(uN,vP.xz*.06+.4);diffuseColor.rgb*=1.-(1.-sand)*.35*smoothstep(.04,.0,abs(k.r-.5));}`:`
{vec3 c=vC.rgb*vC.rgb;float k=vC.a;bool up=abs(vG.y)>.6;vec2 uv=up?vP.xz:vec2(vP.x+vP.z,vP.y);
${local||limb?`vec4 n=texture2D(uN,uv*.23),m=texture2D(uN,uv*.9);c*=.5+.5*n.r+.3*m.g;${clean?'':'c=mix(c,vec3(.42,.3,.17),smoothstep(1.5,.1,vP.y+n.g*.5)*.5);'}`:`
if(k<.5){vec4 n=texture2D(uN,uv*.07),m=texture2D(uN,uv*.5);c*=.7+.38*n.r+.24*m.g;
 if(!up){float st=texture2D(uN,vec2(uv.x*.42,uv.y*.025)).b;c*=1.-.38*smoothstep(.55,.9,st);float lo=smoothstep(2.2,0.,vP.y+n.g*1.2);c=mix(c,vec3(.36,.26,.16),lo*.55);float fl=smoothstep(.7,.74,texture2D(uN,uv*.16+.37).a);vec2 br=vec2(uv.x*3.2+floor(uv.y*7.)*.5,uv.y*7.);vec2 bf=fract(br);float mo=step(.1,bf.x)*step(.16,bf.y);c=mix(c,mix(vec3(.4,.34,.27),vec3(.34,.17,.09),mo),fl*.85);}
 else{c*=.86+.3*smoothstep(.3,.7,texture2D(uN,uv*.21).b);c=mix(c,c*vec3(.55,.5,.45),smoothstep(.66,.86,n.a)*.6);}}
else if(k<2.5){vec4 n=texture2D(uN,uv*.4);c*=.72+.5*n.r;c=mix(c,vec3(.3,.14,.06),smoothstep(.68,.86,n.g)*.55);}
else if(k<3.5){c=mix(c,vec3(.2,.3,.36),smoothstep(.35,.8,texture2D(uN,uv*.05+vP.y*.11).r)*.5);}
else if(k>5.5){vec4 n=texture2D(uN,uv*.3);c*=.55+.8*n.r;}
else c*=.8+.4*texture2D(uN,uv*.6).r;`}
diffuseColor.rgb*=c;}`)};m.customProgramCacheKey=()=>[!!local,!!limb,!!ground,!!clean,!!still].join();return m}
const limbDepth=()=>{const m=new T3.MeshDepthMaterial({depthPacking:T3.RGBADepthPacking});m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+POSE).replace('#include <begin_vertex>','vec3 transformed=position;vec3 NN=vec3(0.,1.,0.);pose(transformed,NN);')};return m};

// Particles: premultiplied blending so smoke and fire share one sorted draw
const FX=(()=>{const CAP=3600,L=[],g=new T3.InstancedBufferGeometry();g.setAttribute('position',new T3.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));g.setIndex([0,1,2,0,2,3]);
  const A=n=>{const a=new T3.InstancedBufferAttribute(new Float32Array(CAP*4),4);a.setUsage(T3.DynamicDrawUsage);g.setAttribute(n,a);return a.array},pa=A('a0'),pb=A('a1'),pc=A('a2');
  const m=new T3.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:T3.CustomBlending,blendSrc:T3.OneFactor,blendDst:T3.OneMinusSrcAlphaFactor,
   vertexShader:`attribute vec4 a0,a1,a2;varying vec2 q;varying vec4 c,d;void main(){q=position.xy;c=a1;d=a2;float r=a2.z,s=sin(r),k=cos(r);vec4 v=modelViewMatrix*vec4(a0.xyz,1.);v.xy+=vec2(q.x*k-q.y*s,q.x*s+q.y*k)*a0.w;v.z+=a0.w*.45;gl_Position=projectionMatrix*v;}`,
   fragmentShader:`uniform sampler2D uN;uniform vec3 sun,amb,key;varying vec2 q;varying vec4 c,d;void main(){float r=length(q);if(r>1.)discard;float seed=d.w,t=d.y;vec2 o=vec2(seed*.37,seed*.71);
    vec4 n=texture2D(uN,q*.16+o+t*.05),m=texture2D(uN,q*.42-o.yx-t*.09);float f=n.r*.62+m.g*.38;float e=mix(.02,.5,t);
    float den=(1.-r*r)*1.15+(f-.5)*1.9-e-.12;float a=smoothstep(0.,.62,den)*c.a;if(a<.004)discard;
    vec2 gr=vec2(texture2D(uN,(q+vec2(.12,0.))*.16+o+t*.05).r-n.r,texture2D(uN,(q+vec2(0.,.12))*.16+o+t*.05).r-n.r)+.5*vec2(texture2D(uN,(q+vec2(.07,0.))*.42-o.yx-t*.09).g-m.g,texture2D(uN,(q+vec2(0.,.07))*.42-o.yx-t*.09).g-m.g);
    vec3 N=normalize(vec3(q*.85-gr*5.5,.75));float l=clamp(dot(N,sun)*.6+.42,0.,1.3);vec3 col=c.rgb*(amb+key*l*(.65+.5*f));
    float h=d.x*smoothstep(.0,.75,den*.8+f*.35);vec3 em=h*h*5.5*mix(vec3(1.,.13,.015),vec3(1.,.62,.24),smoothstep(.25,.95,h));
    gl_FragColor=vec4(col*a+em*a,a);}`});
  const mesh=new T3.Mesh(g,m);mesh.frustumCulled=false;mesh.renderOrder=5;
  const emit=o=>{if(L.length<CAP)L.push({x:o.x,y:o.y,z:o.z,vx:o.vx||0,vy:o.vy||0,vz:o.vz||0,s0:o.s0,s1:o.s1,t:0,life:o.life,c:o.c,a:o.a==null?1:o.a,h:o.h||0,hd:o.hd||1,g:o.g||0,dr:o.dr||0,w:o.w==null?1:o.w,in:o.in||0,r:rnd(TAU),rv:rnd(-.5,.5),s:rnd(50),k:0})};
  const update=(dt,cam)=>{const d=cam.getWorldDirection(new T3.Vector3()),cp=cam.position;for(let i=L.length-1;i>=0;i--){const p=L[i];p.t+=dt;if(p.t>=p.life){L[i]=L[L.length-1];L.pop();continue}const e=Math.exp(-p.dr*dt);p.vx=p.vx*e;p.vz=p.vz*e;p.vy=p.vy*e+p.g*dt;p.x+=(p.vx+WIND[0]*p.w*Math.min(1,p.t))*dt;p.y+=p.vy*dt;p.z+=(p.vz+WIND[1]*p.w*Math.min(1,p.t))*dt;if(p.y<.1){p.y=.1;p.vy=Math.abs(p.vy)*.1}p.r+=p.rv*dt;p.k=(p.x-cp.x)*d.x+(p.y-cp.y)*d.y+(p.z-cp.z)*d.z}
   L.sort((a,b)=>b.k-a.k);L.forEach((p,i)=>{const t=p.t/p.life,j=i*4,fade=t<p.in?t/p.in:1-Math.pow(t,2.2);pa[j]=p.x;pa[j+1]=p.y;pa[j+2]=p.z;pa[j+3]=p.s0+(p.s1-p.s0)*(1-(1-t)*(1-t));pb[j]=p.c[0];pb[j+1]=p.c[1];pb[j+2]=p.c[2];pb[j+3]=p.a*fade;pc[j]=p.h*Math.max(0,1-t*p.hd);pc[j+1]=t;pc[j+2]=p.r;pc[j+3]=p.s});g.instanceCount=L.length;for(const n of['a0','a1','a2'])g.attributes[n].needsUpdate=true};
  return{mesh,emit,update,L}})();
const WIND=[1.5,.6],DUST=[.6,.47,.32],SOOT=[.055,.05,.047],SMK=[.2,.185,.17],WHT=[.75,.73,.7];

// Tracers and sparks
const ST=(()=>{const CAP=900,L=[],g=new T3.InstancedBufferGeometry();g.setAttribute('position',new T3.BufferAttribute(new Float32Array([0,-1,0,1,-1,0,1,1,0,0,1,0]),3));g.setIndex([0,1,2,0,2,3]);const A=(n,k)=>{const a=new T3.InstancedBufferAttribute(new Float32Array(CAP*k),k);a.setUsage(T3.DynamicDrawUsage);g.setAttribute(n,a);return a.array},a=A('a0',4),b=A('a1',3),c=A('a2',3);
  const m=new T3.ShaderMaterial({transparent:true,depthWrite:false,blending:T3.AdditiveBlending,side:T3.DoubleSide,vertexShader:`attribute vec4 a0;attribute vec3 a1,a2;varying vec3 c;varying vec2 q;void main(){c=a2;q=position.xy;vec4 A=viewMatrix*vec4(a0.xyz,1.),B=viewMatrix*vec4(a1,1.);vec2 d=normalize(B.xy-A.xy+1e-5);vec4 v=mix(A,B,position.x);float w=max(a0.w,-v.z*.0011);v.xy+=vec2(-d.y,d.x)*position.y*w;gl_Position=projectionMatrix*v;}`,fragmentShader:`varying vec3 c;varying vec2 q;void main(){float a=1.-q.y*q.y;gl_FragColor=vec4(c*a*q.x,a*q.x);}`});const mesh=new T3.Mesh(g,m);mesh.frustumCulled=false;mesh.renderOrder=6;
  const tracer=(A,B,col,v=230,w=.05,len=7,hit)=>{const D=Math.hypot(B[0]-A[0],B[1]-A[1],B[2]-A[2])||1;if(L.length<CAP)L.push({k:0,A,u:[(B[0]-A[0])/D,(B[1]-A[1])/D,(B[2]-A[2])/D],D,d:0,v,w,len,col,hit})};
  const spark=(x,y,z,vx,vy,vz,life,col,w=.035)=>{if(L.length<CAP)L.push({k:1,x,y,z,vx,vy,vz,t:0,life,col,w})};
  const update=dt=>{let n=0;for(let i=L.length-1;i>=0;i--){const p=L[i];let h,t,f=1;if(p.k){p.t+=dt;p.vy-=9.8*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.y<.05){p.y=.05;p.vy*=-.35;p.vx*=.6;p.vz*=.6}f=1-p.t/p.life;h=[p.x,p.y,p.z];t=[p.x-p.vx*.035,p.y-p.vy*.035,p.z-p.vz*.035];if(f<=0){L[i]=L[L.length-1];L.pop();continue}}
    else{p.d+=p.v*dt;if(p.d-p.len>p.D){if(p.hit)p.hit();L[i]=L[L.length-1];L.pop();continue}const a=Math.min(p.D,p.d),b=Math.max(0,p.d-p.len);h=p.A.map((q,j)=>q+p.u[j]*a);t=p.A.map((q,j)=>q+p.u[j]*b)}
    a.set(t,n*4);a[n*4+3]=p.w;b.set(h,n*3);c[n*3]=p.col[0]*f;c[n*3+1]=p.col[1]*f;c[n*3+2]=p.col[2]*f;n++}g.instanceCount=n;for(const q of['a0','a1','a2'])g.attributes[q].needsUpdate=true};
  return{mesh,tracer,spark,update}})();

// Flying debris
const DB=(()=>{const CAP=520,L=[],m=new T3.InstancedMesh(new T3.BoxGeometry(1,.6,.8),new T3.MeshLambertMaterial(),CAP),M=new T3.Matrix4(),Q=new T3.Quaternion(),E=new T3.Euler(),V=new T3.Vector3(),S=new T3.Vector3();m.castShadow=true;m.frustumCulled=false;m.count=0;const C=['#9f9078','#c2b08e','#7a6c57','#8f5b42','#5c5247'].map(c=>new T3.Color(c));m.setColorAt(0,C[0]);
  return{mesh:m,add(x,y,z,vx,vy,vz,s,trail){if(L.length>=CAP)L.shift();L.push({x,y,z,vx,vy,vz,s,trail,a:rnd(6),b:rnd(6),ra:rnd(-9,9),rb:rnd(-9,9),t:0,c:C[rnd(5)|0],rest:false})},
   update(dt){for(let i=L.length-1;i>=0;i--){const p=L[i];p.t+=dt;if(p.t>14){L.splice(i,1);continue}if(!p.rest){p.vy-=11*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.a+=p.ra*dt;p.b+=p.rb*dt;if(p.trail&&p.t<1.6&&Math.random()<dt*45)FX.emit({x:p.x,y:p.y,z:p.z,s0:.25*p.trail,s1:1.1*p.trail,life:rnd(.8,1.6),c:SMK,a:.55,h:p.t<.5?.7:0,hd:3});if(p.y<p.s*.3){p.y=p.s*.3;if(Math.abs(p.vy)<2.2)p.rest=true;p.vy*=-.3;p.vx*=.5;p.vz*=.5;p.ra*=.4;p.rb*=.4}}}
    L.forEach((p,i)=>{const k=p.t>13?14-p.t:1;M.compose(V.set(p.x,p.y,p.z),Q.setFromEuler(E.set(p.a,p.b,0)),S.setScalar(p.s*k));m.setMatrixAt(i,M);m.setColorAt(i,p.c)});m.count=L.length;m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}}})();

// Scorch marks
const DC=(()=>{const S=256,c=mk(S,S),g=c.getContext('2d'),R=rng(42);R();for(let i=0;i<150;i++){const a=R()*TAU,r=Math.pow(R(),.8)*74,s=14+R()*34,x=128+Math.cos(a)*r,y=128+Math.sin(a)*r,q=g.createRadialGradient(x,y,0,x,y,s);q.addColorStop(0,'rgba(22,15,9,.16)');q.addColorStop(1,'rgba(22,15,9,0)');g.fillStyle=q;g.fillRect(0,0,S,S)}for(let i=0;i<60;i++){const a=R()*TAU,l=70+R()*52;g.strokeStyle='rgba(20,14,8,.16)';g.lineWidth=1+R()*5;g.beginPath();g.moveTo(128+Math.cos(a)*34,128+Math.sin(a)*34);g.lineTo(128+Math.cos(a)*l,128+Math.sin(a)*l);g.stroke()}
  const t=new T3.CanvasTexture(c);t.colorSpace=T3.SRGBColorSpace;const geo=new T3.PlaneGeometry(1,1);geo.rotateX(-Math.PI/2);const m=new T3.InstancedMesh(geo,new T3.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}),140);m.count=0;m.frustumCulled=false;m.renderOrder=1;let n=0;const M=new T3.Matrix4(),Q=new T3.Quaternion(),Y=new T3.Vector3(0,1,0);return{mesh:m,add(x,z,s){M.compose(new T3.Vector3(x,.03,z),Q.setFromAxisAngle(Y,rnd(6.3)),new T3.Vector3(s,1,s));m.setMatrixAt(n%140,M);n++;m.count=Math.min(n,140);m.instanceMatrix.needsUpdate=true}}})();

// Flash lights
const LT=(()=>{const L=Array.from({length:5},()=>{const l=new T3.PointLight('#ffb066',0,90,1.9);l.u={t:1,d:1,i:0};return l});return{L,flash(x,y,z,i,d=.35){let b=L[0];for(const l of L)if(l.intensity<b.intensity)b=l;b.position.set(x,y,z);b.u={t:0,d,i}},update(dt){for(const l of L){l.u.t+=dt;const f=Math.max(0,1-l.u.t/l.u.d);l.intensity=l.u.i*f*f}}}})();

let shake=0;const FIRES=[];
function boom(x,y,z,s,o={}){const e=FX.emit,g=y<2.5,q=Math.sqrt(s);LT.flash(x,y+1.5*q,z,900*s,.18+.12*q);shake=Math.min(1.6,shake+s*.16);
  e({x,y:y+q*.5,z,s0:1.6*q,s1:3.4*q,life:.13,c:WHT,a:1,h:1.5,hd:.4});
  for(let i=0;i<9+s*6;i++){const a=rnd(TAU),u=rnd(.1,1),v=rnd(2,7.5)*q;e({x:x+Math.cos(a)*q*.4,y:y+.3,z:z+Math.sin(a)*q*.4,vx:Math.cos(a)*v*(1-u*.55),vy:u*v*1.15,vz:Math.sin(a)*v*(1-u*.55),s0:.55*q,s1:rnd(1.3,2.3)*q,life:rnd(.55,1.35)*Math.pow(s,.16),c:SOOT,a:.95,h:rnd(.8,1.2),hd:rnd(1.5,2.4),dr:2.4,g:2.2,w:.3})}
  if(s>2)for(let i=0;i<s*4;i++){const a=rnd(TAU),r=rnd(q*1.1);e({x:x+Math.cos(a)*r,y:y+rnd(q),z:z+Math.sin(a)*r,vx:Math.cos(a)*rnd(1,4),vy:rnd(3,11)*q*.55,vz:Math.sin(a)*rnd(1,4),s0:.9*q,s1:rnd(1.9,3)*q,life:rnd(1.1,2.3),c:SOOT,a:.95,h:rnd(1,1.35),hd:rnd(1.05,1.6),dr:1.5,g:1.4,w:.4})}
  for(let i=0;i<5+s*3;i++){const a=rnd(TAU),v=rnd(.5,2.4)*q;e({x:x+Math.cos(a)*q*.7,y:y+rnd(q*1.2),z:z+Math.sin(a)*q*.7,vx:Math.cos(a)*v,vy:rnd(1,4.2)*q,vz:Math.sin(a)*v,s0:1*q,s1:rnd(2.8,4.6)*q,life:rnd(2.4,5.5)*Math.pow(s,.22),c:i%3?SMK:SOOT,a:.62,h:.35,hd:7,dr:1.1,g:.5,in:.04})}
  if(g||o.dust){for(let i=0;i<10+s*5;i++){const a=rnd(TAU),v=rnd(5,13)*q,u=rnd(.15,1.1);e({x,y:y+.3,z,vx:Math.cos(a)*v*.55,vy:v*u*.75,vz:Math.sin(a)*v*.55,s0:.5*q,s1:rnd(1.7,3)*q,life:rnd(1.3,3.2),c:DUST,a:.7,dr:1.9,g:-3.6,w:.6})}
   const n=14+s*5;for(let i=0;i<n;i++){const a=i/n*TAU+rnd(.2),v=rnd(15,21)*q;e({x,y:.5,z,vx:Math.cos(a)*v,vz:Math.sin(a)*v,vy:rnd(.6),s0:.6*q,s1:2.1*q,life:rnd(.9,1.9),c:DUST,a:.42,dr:3.4})}DC.add(x,z,5.5*q+rnd(2))}
  for(let i=0;i<8+s*9;i++){const a=rnd(TAU),v=rnd(4,15)*q,u=rnd(.35,1.4);DB.add(x,y+.5,z,Math.cos(a)*v*.7,v*u*.8,Math.sin(a)*v*.7,rnd(.08,.2)+rnd(.16)*q,i<s*1.8?q*.75:0)}
  for(let i=0;i<14+s*9;i++){const a=rnd(TAU),v=rnd(8,26)*Math.pow(s,.3);ST.spark(x,y+.6,z,Math.cos(a)*v*.8,rnd(2,17),Math.sin(a)*v*.8,rnd(.3,1),[7,3,.8])}}
const puffAt=(x,y,z,n,s,c=DUST,a=.5)=>{for(let i=0;i<n;i++)FX.emit({x:x+rnd(-.2,.2),y,z:z+rnd(-.2,.2),vx:rnd(-1.6,1.6),vy:rnd(.4,2.4),vz:rnd(-1.6,1.6),s0:s*.35,s1:s*rnd(.9,1.6),life:rnd(.5,1.3),c,a,dr:2.4,w:.5})};
const muzzle=(x,y,z,dx,dz,s)=>{FX.emit({x:x+dx*s*.5,y,z:z+dz*s*.5,s0:s*.5,s1:s*.85,life:.055+s*.02,c:WHT,a:1,h:1.35,hd:.3});if(s>1){LT.flash(x+dx*2,y+.5,z+dz*2,190*s,.14);for(let i=0;i<s*7;i++){const v=rnd(4,17),q=rnd(-.35,.35);FX.emit({x:x+dx,y,z:z+dz,vx:(dx-dz*q)*v,vy:rnd(-.3,1.6),vz:(dz+dx*q)*v,s0:.35*s,s1:rnd(1,1.9)*s*.8,life:rnd(.7,2),c:WHT,a:.42,h:i<3?1:0,hd:8,dr:3.2})}for(let i=0;i<16;i++){const a=rnd(TAU);FX.emit({x:x+dx,y:.3,z:z+dz,vx:Math.cos(a)*9,vz:Math.sin(a)*9,s0:.5,s1:2.4,life:rnd(.8,1.6),c:DUST,a:.42,dr:3})}}};

// Post: bloom, filmic curve, grade
const POST=(()=>{const cam=new T3.OrthographicCamera(-1,1,1,-1,0,1),sc=new T3.Scene(),q=new T3.Mesh(new T3.PlaneGeometry(2,2));q.frustumCulled=false;sc.add(q);const V='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',M=(f,u)=>new T3.ShaderMaterial({uniforms:u,vertexShader:V,fragmentShader:f,depthTest:false,depthWrite:false});
  const br=M('uniform sampler2D t;uniform vec2 p;uniform float th;varying vec2 v;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,mod(float(i),2.)*2.-1.)*p;vec3 s=min(texture2D(t,v+o).rgb,vec3(12.));c+=s*smoothstep(th,th+.8,max(s.r,max(s.g,s.b)));}gl_FragColor=vec4(c*.25,1.);}',{t:{value:null},p:{value:new T3.Vector2()},th:{value:1.15}});
  const bl=M('uniform sampler2D t;uniform vec2 p;varying vec2 v;void main(){vec3 c=texture2D(t,v).rgb*.227;c+=(texture2D(t,v+p*1.385).rgb+texture2D(t,v-p*1.385).rgb)*.316;c+=(texture2D(t,v+p*3.23).rgb+texture2D(t,v-p*3.23).rgb)*.0703;gl_FragColor=vec4(c,1.);}',{t:{value:null},p:{value:new T3.Vector2()}});
  const co=M(`uniform sampler2D t,a,b,c;uniform float ex,as;uniform vec2 px;varying vec2 v;vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}void main(){vec3 s=texture2D(t,v).rgb;vec3 n=(texture2D(t,v+vec2(px.x,0.)).rgb+texture2D(t,v-vec2(px.x,0.)).rgb+texture2D(t,v+vec2(0.,px.y)).rgb+texture2D(t,v-vec2(0.,px.y)).rgb)*.25;s=max(vec3(0.),s+clamp(s-n,-.25,.25)*.45);s+=texture2D(a,v).rgb*.32+texture2D(b,v).rgb*.26+texture2D(c,v).rgb*.2;s=aces(s*ex);float l=dot(s,vec3(.21,.72,.07));s=mix(vec3(l),s,1.1);s*=mix(vec3(.95,.99,1.06),vec3(1.03,1.,.95),smoothstep(.1,.7,l));vec2 q=(v-.5)*vec2(as>1.?1.:as,1.);s*=1.-dot(q,q)*.34;s=pow(clamp(s,0.,1.),vec3(1./2.2));gl_FragColor=vec4(s,1.);}`,{t:{value:null},a:{value:null},b:{value:null},c:{value:null},ex:{value:1.08},as:{value:1},px:{value:new T3.Vector2()}});
  let rt,B=[];const mkT=(w,h,o)=>new T3.WebGLRenderTarget(Math.max(1,w|0),Math.max(1,h|0),{type:T3.HalfFloatType,...o});
  return{size(w,h){if(rt)rt.dispose();B.flat().forEach(b=>b.dispose());rt=mkT(w,h,{samples:window.MOB?2:4});B=[4,8,16].map(d=>[mkT(w/d,h/d),mkT(w/d,h/d)]);co.uniforms.as.value=w/h;co.uniforms.px.value.set(1/w,1/h)},
   render(R,scene,camera){const go=(m,t)=>{q.material=m;R.setRenderTarget(t);R.render(sc,cam)};R.setRenderTarget(rt);R.render(scene,camera);let src=rt;B.forEach(([x,y],i)=>{const u=i?bl:br;u.uniforms.t.value=src.texture;u.uniforms.p.value.set((i?0:1)/src.width,(i?0:1)/src.height);go(u,x);bl.uniforms.t.value=x.texture;bl.uniforms.p.value.set(1/x.width,0);go(bl,y);bl.uniforms.t.value=y.texture;bl.uniforms.p.value.set(0,1/x.height);go(bl,x);src=x});co.uniforms.t.value=rt.texture;['a','b','c'].forEach((k,i)=>co.uniforms[k].value=B[i][0].texture);go(co,null)}}})();
