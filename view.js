"use strict";
// Rendering, camera, world streaming, building collapse, aircraft visuals.
const cv=document.getElementById('c'),$=id=>document.getElementById(id),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const R3=new T3.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance'});R3.shadowMap.enabled=true;R3.shadowMap.type=T3.PCFSoftShadowMap;R3.info.autoReset=false;
const scene=new T3.Scene();scene.background=new T3.Color('#cdb48a');scene.fog=new T3.Fog('#d3bd97',300,800);
const cam=new T3.PerspectiveCamera(32,1,4,1200),sun=new T3.DirectionalLight('#ffe2b4',5.4),SD=new T3.Vector3(-.62,.78,-.5).normalize();
sun.castShadow=true;sun.shadow.mapSize.set(3072,3072);sun.shadow.bias=-.0006;sun.shadow.normalBias=.06;sun.shadow.radius=2;
scene.add(sun,sun.target,new T3.HemisphereLight('#bcd6f2','#a07a4c',1.6),FX.mesh,ST.mesh,DB.mesh,DC.mesh,...LT.L);
U.amb.value.set('#8d96a0');U.key.value.set('#ffe6bd').multiplyScalar(1.5);
const MOB=!!window.MOB;if(MOB){sun.shadow.mapSize.set(2048,2048);R3.shadowMap.type=T3.PCFShadowMap}
let res=Math.min(MOB?1.35:1.5,devicePixelRatio||1),T=0;
const fit=()=>{const w=innerWidth,h=innerHeight;R3.setPixelRatio(res);R3.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();POST.size(w*res,h*res)};fit();addEventListener('resize',fit);
const V={x:1450,z:1640,d:150,p:1.0,yaw:.18};

const CK=100,TX=MOB?512:768,CHK=new Map(),matB=patch(new T3.MeshLambertMaterial()),matS=patch(new T3.MeshLambertMaterial(),{still:true}),matV=patch(new T3.MeshStandardMaterial({roughness:.82,metalness:.05}),{local:true}),matC=patch(new T3.MeshStandardMaterial({roughness:.8,metalness:.05}),{local:true,clean:true}),matX=patch(new T3.MeshStandardMaterial({roughness:1,color:'#3a3029'}),{local:true,clean:true});
function buildChunk(i,j){const x0=i*CK,z0=j*CK,G=new Geo();near(x0-.001,z0-.001,x0+CK,z0+CK,b=>{if(!b.gone)building(G,b)});streetKit(G,x0,z0,x0+CK,z0+CK);const m=new T3.Mesh(G.mesh(),matB);m.castShadow=m.receiveShadow=true;return m}
function getChunk(i,j){const k=j*1000+i;let c=CHK.get(k);if(c)return c;const t=mk(TX,TX),g=t.getContext('2d'),s=TX/CK;g.setTransform(s,0,0,s,-i*CK*s,-j*CK*s);ground(g,i*CK,j*CK,(i+1)*CK,(j+1)*CK,true);
  const tex=new T3.CanvasTexture(t);tex.colorSpace=T3.SRGBColorSpace;tex.anisotropy=MOB?4:8;const geo=new T3.PlaneGeometry(CK,CK);geo.rotateX(-Math.PI/2);const gm=new T3.Mesh(geo,patch(new T3.MeshLambertMaterial({map:tex}),{ground:true}));gm.position.set((i+.5)*CK,0,(j+.5)*CK);gm.receiveShadow=true;
  c={i,j,g:gm,b:buildChunk(i,j),use:0};scene.add(c.g,c.b);CHK.set(k,c);return c}
function stream(n){const r=Math.min(340,V.d*1.1+70),L=[];for(let j=Math.max(0,(V.z-r)/CK|0);j<=Math.min(H/CK-1|0,(V.z+r)/CK|0);j++)for(let i=Math.max(0,(V.x-r)/CK|0);i<=Math.min(W/CK|0,(V.x+r)/CK|0);i++){const d=Math.hypot((i+.5)*CK-V.x,(j+.5)*CK-V.z);if(d<r+50){const c=CHK.get(j*1000+i);if(c)c.use=T;else L.push([d,i,j])}}
  L.sort((a,b)=>a[0]-b[0]);for(const[,i,j]of L.slice(0,n))getChunk(i,j).use=T;return L.length}

// Vehicles
const DISC=new T3.Mesh(new T3.CircleGeometry(7,40),new T3.MeshBasicMaterial({color:'#1b1a17',transparent:true,opacity:.22,depthWrite:false,side:T3.DoubleSide}));DISC.rotation.x=-Math.PI/2;
const turn=(a,b,m)=>{const d=((b-a+Math.PI*3)%TAU+TAU)%TAU-Math.PI;return a+clamp(d,-m,m)},adiff=(a,b)=>Math.abs(((b-a+Math.PI*3)%TAU+TAU)%TAU-Math.PI);
const AIRK=new Set(['heli','jet','f16','a10','uav','tech','vbied']);
const mkVeh=k=>{const d=VEH[k](),o=new T3.Group(),add=(G,p,c)=>{const m=new T3.Mesh(G.mesh(),c?matC:matV);m.castShadow=m.receiveShadow=true;p.add(m);return m};add(d.hull,o,AIRK.has(k));const v={k,d,o,x:0,z:0,a:0,ta:0,sp:0,rec:0};
  if(d.tur){v.t=add(d.tur,o,1);v.t.position.set(d.tx,d.ty,0)}if(d.rot&&k=='heli'){v.r=add(d.rot,o,1);v.r.add(DISC.clone());v.r.position.set(-.6,1.95,0);v.q=add(d.tail,o,1);v.q.position.set(-8.1,2.45,.15)}scene.add(o);return v};
const gunPos=(v,fx,fy)=>{const c=Math.cos(v.a),s=Math.sin(v.a),A=v.a+v.ta;return[v.x+c*v.d.tx+Math.cos(A)*fx,v.d.ty+fy,v.z+s*v.d.tx+Math.sin(A)*fx,Math.cos(A),Math.sin(A)]};
const wreck=v=>{v.o.traverse(m=>{if(m.isMesh)m.material=matX});v.ta+=.5;if(v.t){v.t.rotation.y=-v.ta;v.t.rotation.z=.06;v.t.position.y-=.1}};

// Soldiers
const MEN_CAP=160,matM=patch(new T3.MeshLambertMaterial(),{limb:true}),limb=limbDepth(),SOL=LOOK.map(l=>{const g=soldier(l);for(const[n,w]of[['iA',4],['iB',4],['iC',2]]){const a=new T3.InstancedBufferAttribute(new Float32Array(MEN_CAP*w),w);a.setUsage(T3.DynamicDrawUsage);g.setAttribute(n,a)}const m=new T3.InstancedMesh(g,matM,MEN_CAP);m.customDepthMaterial=limb;m.castShadow=true;m.receiveShadow=true;m.frustumCulled=false;m.count=0;scene.add(m);return m});
const MX=new T3.Matrix4(),QX=new T3.Quaternion(),YY=new T3.Vector3(0,1,0),PV=new T3.Vector3(),SV=new T3.Vector3(1.35,1.35,1.35);
function drawMen(list){const n=[0,0,0,0];for(const m of list){const M=SOL[m.l],i=n[m.l];if(i>=MEN_CAP)continue;n[m.l]++;MX.compose(PV.set(m.x,m.y,m.z),QX.setFromAxisAngle(YY,-m.a),SV);M.setMatrixAt(i,MX);const A=M.geometry.attributes,a=A.iA.array,b=A.iB.array,c=A.iC.array,k=i*4;a[k]=m.ph;a[k+1]=clamp(m.sp/4.2,0,1);a[k+2]=m.cr;a[k+3]=m.fall;b[k]=m.aim||0;b[k+1]=m.rl>0?-m.rl:m.rc||0;b[k+2]=m.pr||0;b[k+3]=m.fall>0?m.dv||1:m.hy||0;c[i*2]=m.pit||0;c[i*2+1]=m.ln||0}SOL.forEach((M,i)=>{M.count=n[i];M.instanceMatrix.needsUpdate=true;for(const n of['iA','iB','iC'])M.geometry.attributes[n].needsUpdate=true})}

// Buildings giving way
const FALL=[];
function collapse(b){if(b.dead)return;const p=plan(b),G=new Geo();building(G,b);const m=new T3.Mesh(G.mesh(),matB);m.castShadow=true;const g=new T3.Group();g.position.set(b.x,0,b.y);m.position.set(-b.x,0,-b.y);g.add(m);scene.add(g);b.dead=true;
  const c=CHK.get((b.y/CK|0)*1000+(b.x/CK|0));if(c){scene.remove(c.b);c.b.geometry.dispose();c.b=buildChunk(c.i,c.j);scene.add(c.b)}FALL.push({g,t:0,H:p.H+3,b,rx:rnd(-.16,.16),rz:rnd(-.16,.16)});
  for(let i=0;i<46;i++){const e=rnd(TAU),s=rnd(3,11);FX.emit({x:b.x+Math.cos(e)*b.w*.45,y:rnd(.3,p.H*.8),z:b.y+Math.sin(e)*b.h*.45,vx:Math.cos(e)*s,vy:rnd(0,2),vz:Math.sin(e)*s,s0:1.6,s1:rnd(4.5,8),life:rnd(3,7.5),c:i%4?DUST:[.42,.36,.29],a:.72,dr:1.25,g:.12,in:.05})}
  for(let i=0;i<60;i++){const e=rnd(TAU),s=rnd(2,9);DB.add(b.x+rnd(-.4,.4)*b.w,rnd(1,p.H),b.y+rnd(-.4,.4)*b.h,Math.cos(e)*s,rnd(0,6),Math.sin(e)*s,rnd(.2,.75),0)}
  burn(b.x+rnd(-2,2),1.4,b.y+rnd(-2,2),rnd(.8,1.3),rnd(25,45));shake=Math.min(1.8,shake+.5)}
const burn=(x,y,z,s,d)=>{FIRES.push({x,y,z,s,t:0,d});if(FIRES.length>9)FIRES[0].d=0};
const bAt=(x,z,m=.8)=>{let r=null;near(x-30,z-30,x+30,z+30,b=>{if(b.dead)return;const dx=x-b.x,dz=z-b.y;if(Math.abs(dx*b.c+dz*b.s)<b.w/2+m&&Math.abs(-dx*b.s+dz*b.c)<b.h/2+m)r=b});return r};

// Projectiles
const PR=[];
const shoot=(A,B,v,o)=>{const D=Math.hypot(B[0]-A[0],B[1]-A[1],B[2]-A[2])||1;PR.push({p:A.slice(),u:B.map((q,i)=>(q-A[i])/D),D,d:0,v,wob:rnd(6),...o})};
function projectiles(dt){for(let i=PR.length-1;i>=0;i--){const p=PR[i];if(p.wait>0){p.wait-=dt;continue}const s=Math.min(p.v*dt,p.D-p.d),n=Math.max(1,Math.ceil(s/1.1));
  for(let k=0;k<n;k++){p.d+=s/n;for(let a=0;a<3;a++)p.p[a]+=p.u[a]*s/n;if(p.trail)FX.emit({x:p.p[0]+Math.sin(p.d*.4+p.wob)*.12,y:p.p[1],z:p.p[2]+Math.cos(p.d*.5+p.wob)*.12,vx:rnd(-.3,.3),vy:rnd(-.1,.5),vz:rnd(-.3,.3),s0:.18*p.trail,s1:rnd(.6,1)*p.trail,life:rnd(.8,1.9),c:WHT,a:.5,h:k==n-1?.9:0,hd:12,w:.5})}
  if(p.trail)FX.emit({x:p.p[0],y:p.p[1],z:p.p[2],s0:.4,s1:.3,life:.05,c:WHT,a:1,h:1.4});if(p.d>=p.D-.01){PR.splice(i,1);p.hit(p.p)}}}

// Aircraft are only on station when called
const HEL=[0,1].map(i=>{const h=mkVeh('heli');h.o.visible=false;h.i=i;return h}),JETS=[0,1,2,3].map(()=>mkVeh('f16')),A10S=[0,1,2,3].map(()=>mkVeh('a10')),JET=JETS[0],A10=A10S[0],UAV=mkVeh('uav');for(const v of[...JETS,...A10S,UAV]){v.o.visible=false;v.q_=[]}
const BOMBG=(()=>{const G=new Geo();G.cyl(-1.1,0,0,.2,1.7,'#5e6648',2,{ax:'x',n:9});G.cyl(.6,0,0,.2,.6,'#5e6648',2,{ax:'x',n:9,r2:.02});G.box(-1.15,-.42,0,.5,.84,.04,'#4c5240',2);G.box(-1.15,-.02,0,.5,.04,.84,'#4c5240',2);return G.mesh()})(),BOMBS=[];
const dropBomb=(A,B,T_,a,hit)=>{const m=new T3.Mesh(BOMBG,matC);m.castShadow=true;m.scale.setScalar(1.5);scene.add(m);BOMBS.push({m,A,B,T:T_,t:0,a,hit})};
const airReset=()=>{for(const h of HEL){h.job=null;h.o.visible=false}for(const v of[...JETS,...A10S]){v.run=null;v.q_.length=0;v.o.visible=false}UAV.o.visible=false;for(const b of BOMBS)scene.remove(b.m);BOMBS.length=0};
const fly=(v,x,y,z,a,pitch,roll)=>{v.x=x;v.z=z;v.a=a;v.o.position.set(x,y,z);v.o.rotation.set(roll,-a,pitch,'YXZ')};
const vapor=(v,span,n,a=.35)=>{const c=Math.cos(v.a),s=Math.sin(v.a),p=v.o.position,r=v.o.rotation.x;for(const k of[-1,1])for(let i=0;i<n;i++)FX.emit({x:p.x-c*(2+i*1.6)-s*k*span*Math.cos(r),y:p.y+k*span*Math.sin(r)*-1,z:p.z-s*(2+i*1.6)+c*k*span*Math.cos(r),s0:.25,s1:1.1,life:rnd(.5,1.1),c:WHT,a,dr:1,w:.2})};
const burner=(v,len,r,off=0)=>{const c=Math.cos(v.a),s=Math.sin(v.a),p=v.o.position;FX.emit({x:p.x-c*len-s*off,y:p.y-Math.sin(v.o.rotation.z)*len,z:p.z-s*len+c*off,s0:r,s1:r*.5,life:.05,c:WHT,a:.9,h:1.3})};
let ambT=45;
function air(dt){
  for(const h of HEL){const k=h.job;if(!k)continue;k.t+=dt;h.o.visible=k.t>0;if(k.t<=0)continue;const q=k.t*.2+h.i*Math.PI,ex=k.t>k.dur;let X=k.x+Math.cos(q)*(48+h.i*12),Z=k.z+Math.sin(q)*(42+h.i*12),A=null;if(ex){X=h.x+Math.cos(h.a)*80;Z=h.z+Math.sin(h.a)*80;if(k.t>k.dur+9){h.job=null;h.o.visible=false;continue}}
    k.cd-=dt;const t=ex?null:k.aim&&k.aim();if(t){A=Math.atan2(t.z-h.z,t.x-h.x);if(k.cd<0&&adiff(h.a,A)<.2){k.n=(k.n||0)+1;const y=h.o.position.y-.8;if(k.rk>0){k.rk--;k.cd=k.rk%3?.22:1.5;const s=k.n%2?1:-1,x=h.x-Math.sin(h.a)*s*1.6,z=h.z+Math.cos(h.a)*s*1.6;puffAt(x,y,z,4,1.5,WHT,.5);SND&&SND.play('rocket',x,z);shoot([x,y,z],[t.x+rnd(-4,4),t.y+.5,t.z+rnd(-4,4)],95,{trail:1.1,hit:p=>k.hit(p,0)})}else{k.cd=k.n%12?.07:rnd(.8,1.6);const x=h.x+Math.cos(h.a)*4.4,z=h.z+Math.sin(h.a)*4.4,B=[t.x+rnd(-2.2,2.2),t.y+rnd(0,1),t.z+rnd(-2.2,2.2)];muzzle(x,y-.5,z,Math.cos(h.a),Math.sin(h.a),.8);SND&&SND.play('gau',x,z);ST.tracer([x,y-.5,z],B,[9,3,1],260,.07,8,()=>k.hit(B,1))}}}
    const vx=X-h.x,vz=Z-h.z,L=Math.hypot(vx,vz)||1,s=Math.min(L*1.2,ex||k.t<4?34:15);h.x+=vx/L*s*dt;h.z+=vz/L*s*dt;if(A==null)A=Math.atan2(vz,vx);h.a=turn(h.a,A,dt*1.7);h.pit=(h.pit||0)+((ex?-.22:-.07)-(h.pit||0))*dt*2;h.o.position.set(h.x,30+h.i*5+Math.sin(T*.7+h.i)*1.1,h.z);h.o.rotation.set(Math.sin(q)*.12,-h.a,h.pit,'YXZ');h.r.rotation.y=T*34;h.q.rotation.z=T*40}
  // F-16: banks in low, releases short of the target and climbs away while the bomb falls
  for(const L of[JETS,A10S])for(const v of L)if(L[0].q_.length&&(!v.run||v.run.amb))v.run=L[0].q_.shift();
  for(const JET of JETS){const j=JET.run;if(!j)continue;j.t+=dt;const S=150,u=(j.t-3.4)*S,c=Math.cos(j.a),s=Math.sin(j.a),w=u<-130?Math.pow((-u-130)/400,2):0,e=u>60?Math.pow((u-60)/330,2):0,lat=w*110-e*130,X=j.x+c*u-s*lat,Z=j.z+s*u+c*lat;
    const y=j.amb?96+Math.abs(u)*.03:42+Math.max(0,-u-120)*.13+Math.max(0,u-20)*.3,ya=-(w?220*Math.sqrt(w)/400:0)-(e?260*Math.sqrt(e)/330:0);JET.o.visible=Math.abs(u)<600;fly(JET,X,y,Z,j.a+ya*.8,u>20&&!j.amb?.28:u<-120?-.1:0,clamp(-w*3-e*5,-1.25,1.25));
    if(JET.o.visible){burner(JET,7.4,.95);burner(JET,9,.6);if(w>.02||e>.02)vapor(JET,4.6,2);else if(Math.random()<.5)vapor(JET,4.6,1,.16)}
    if(!j.s&&j.t>.15){j.s=1;SND&&SND.play('f16pass',j.x,j.z)}
    if(!j.rel&&j.hit&&u>-170){j.rel=1;dropBomb([X,y-1.6,Z],[j.x,1,j.z],1.55,j.a,j.hit);SND&&SND.play('bombfall',j.x,j.z)}if(j.t>7.6){JET.run=null;JET.o.visible=false}}
  for(let i=BOMBS.length-1;i>=0;i--){const b=BOMBS[i];b.t+=dt;const q=Math.min(1,b.t/b.T),f=1-Math.pow(1-q,1.35);b.m.position.set(b.A[0]+(b.B[0]-b.A[0])*f,b.A[1]+(b.B[1]-b.A[1])*Math.pow(q,1.8),b.A[2]+(b.B[2]-b.A[2])*f);b.m.rotation.set(b.t*2,-b.a,-.12-q*1.05,'YXZ');if(q>=1){BOMBS.splice(i,1);scene.remove(b.m);b.hit(b.B)}}
  // A-10: shallow dive down the strip, two-second burst, pull-up with flares
  for(const A10 of A10S){const k=A10.run;if(!k)continue;k.t+=dt;const S=112,u=(k.t-4.2)*S,c=Math.cos(k.a),s=Math.sin(k.a),e=u>-30?Math.pow((u+30)/230,2):0,w=u<-380?Math.pow((-u-380)/260,2):0,lat=e*120+w*70,X=k.x+c*u-s*lat,Z=k.z+s*u+c*lat,up=Math.max(0,u+75),y=k.amb?104:u<-75?34+(-u-75)*.17:34+up*up*.0017+up*.03;
    A10.o.visible=Math.abs(u)<620;fly(A10,X,y,Z,k.a+(e?240*Math.sqrt(e)/230*.75:0)-(w?.35*Math.sqrt(w):0),k.amb?0:u<-75?-.17:clamp(-.17+up*.006,-.17,.34),clamp(e*4-w*3,-1.1,1.15));
    if(A10.o.visible&&Math.random()<dt*26)vapor(A10,8.4,1,.14);if(!k.s&&k.t>.1){k.s=1;SND&&SND.play('a10pass',k.x,k.z)}
    const F0=-330,F1=F0+2.2*S,N=46;if(k.fire&&u>F0){k.n=k.n||0;const gx=X+c*8.6,gy=y-1.9,gz=Z+s*8.6;if(u<F1){FX.emit({x:gx+c*1.2,y:gy,z:gz+s*1.2,s0:rnd(1.5,2.4),s1:2.6,life:.05,c:WHT,a:1,h:1.45});LT.flash(gx,gy,gz,700,.06);for(let i=0;i<2;i++)FX.emit({x:gx-c*i*2,y:gy-.4,z:gz-s*i*2,vx:c*26+rnd(-3,3),vy:rnd(-3,1),vz:s*26+rnd(-3,3),s0:1.1,s1:rnd(2.6,4.6),life:rnd(1.2,2.6),c:[.74,.72,.68],a:.5,dr:1.6,h:i?0:.5,hd:9})}
      const want=Math.min(N,Math.ceil((u-F0)/(F1-F0)*N));while(k.n<want){const q=k.n/N*70-35+rnd(-2,2),l=rnd(-4.2,4.2),x=k.x+c*q-s*l,z=k.z+s*q+c*l,b=bAt(x,z,0),h=b?plan(b).H:.15;k.n++;const D=Math.hypot(gx-x,gy-h,gz-z),last=k.n;ST.tracer([gx,gy,gz],[x,h,z],[10,4.5,1.6],Math.max(420,D*2.1),.11,15,()=>{puffAt(x,h+.1,z,4,2.6,DUST,.75);FX.emit({x,y:h+.2,z,vy:rnd(5,11),s0:.5,s1:rnd(2.6,4.4),life:rnd(1.1,2.2),c:DUST,a:.7,dr:1.8,g:.5});FX.emit({x,y:h+.3,z,s0:.9,s1:.5,life:.07,c:WHT,a:1,h:1.35});for(let i=0;i<5;i++){const a=rnd(TAU);ST.spark(x,h+.3,z,Math.cos(a)*rnd(3,12),rnd(3,11),Math.sin(a)*rnd(3,12),rnd(.2,.6),[8,4,1.2])}if(last%3==0)DB.add(x,h+.3,z,rnd(-5,5),rnd(4,9),rnd(-5,5),rnd(.1,.28),0);if(last%5==0)LT.flash(x,h+1,z,320,.09);shake=Math.min(1,shake+.035);k.fire(x,z)})}
      if(!k.g&&u>F0+.5*S){k.g=1;SND&&SND.play('a10gun',k.x,k.z)}}
    if(!k.amb&&u>-40&&(k.fl||0)<8&&u>-40+(k.fl||0)*16){k.fl=(k.fl||0)+1;const sd=k.fl%2?1:-1,A=[X-c*6,y-1,Z-s*6];shoot(A,[A[0]+c*22-s*sd*20,Math.max(1,y-38),A[2]+s*22+c*sd*20],24,{trail:.9,hit:()=>{}})}
    if(k.t>8.6){A10.run=null;A10.o.visible=false}}
  // Predator orbits whatever it is watching
  const g_=typeof G!='undefined'&&G,ub=g_&&!g_.over&&g_.uav[0];UAV.o.visible=!!ub;if(ub){const q=T*.16;fly(UAV,ub.x+Math.cos(q)*50,68,ub.z+12+Math.sin(q)*50,q+Math.PI/2,0,.3)}
  if(g_&&!g_.over&&(ambT-=dt)<0){ambT=rnd(60,120);const v=Math.random()<.6?JET:A10;if(!v.run)v.run={x:V.x+rnd(-60,60),z:V.z+rnd(-60,60),a:rnd(TAU),t:0,amb:1}}}
const SMOKES=[];
function ambience(dt){for(let i=FIRES.length-1;i>=0;i--){const f=FIRES[i];f.t+=dt;if(f.t>f.d){FIRES.splice(i,1);continue}const k=Math.min(1,(f.d-f.t)/8);if(Math.random()<dt*20*k)FX.emit({x:f.x+rnd(-1.3,1.3)*f.s,y:f.y,z:f.z+rnd(-1.3,1.3)*f.s,vy:rnd(2,4.5),s0:.8*f.s,s1:.5*f.s,life:rnd(.4,.95),c:SOOT,a:.9,h:1.1,hd:.95,w:.5});if(Math.random()<dt*4*k)FX.emit({x:f.x+rnd(-1,1),y:f.y+1.4,z:f.z+rnd(-1,1),vx:rnd(-.3,.3),vy:rnd(3.2,5),vz:rnd(-.3,.3),s0:.8*f.s,s1:rnd(2.8,4.4)*f.s,life:rnd(4,6.5),c:i%2?SOOT:SMK,a:.45,h:.4,hd:14,dr:.12,w:1.5,in:.03})}
  for(let i=SMOKES.length-1;i>=0;i--){const s=SMOKES[i];s.t+=dt;if(s.t>s.d){SMOKES.splice(i,1);continue}if(s.t<s.d-5&&Math.random()<dt*9){const a=rnd(TAU),r=rnd(s.r*.75);FX.emit({x:s.x+Math.cos(a)*r,y:rnd(.4,1.6),z:s.z+Math.sin(a)*r,vx:rnd(-.4,.4),vy:rnd(.2,.7),vz:rnd(-.4,.4),s0:1.4,s1:rnd(3.6,5.2),life:rnd(4.5,6.5),c:[.86,.86,.85],a:.62,dr:.5,w:.22,in:.08})}}
  if(Math.random()<dt*2){const a=rnd(TAU),r=rnd(V.d*.6);FX.emit({x:V.x+Math.cos(a)*r,y:.8,z:V.z+Math.sin(a)*r,s0:2.5,s1:7,life:rnd(4,7),c:DUST,a:.09,w:1.8,in:.4})}
  for(let i=FALL.length-1;i>=0;i--){const f=FALL[i];f.t+=dt;const u=f.t*f.t*1.1;f.g.position.y=-Math.min(f.H,u*f.H*.75);f.g.rotation.set(f.rx*u,0,f.rz*u);f.g.position.x=f.b.x+Math.sin(f.t*60)*.06;if(u>1.35){scene.remove(f.g);f.g.children[0].geometry.dispose();FALL.splice(i,1)}}}

// Camera
const ray=new T3.Raycaster(),PL=new T3.Plane(YY,0),NDC=new T3.Vector2(),HP=new T3.Vector3();
const groundAt=(x,y,h=0)=>{NDC.set(x/innerWidth*2-1,1-y/innerHeight*2);ray.setFromCamera(NDC,cam);PL.constant=-h;return ray.ray.intersectPlane(PL,HP)?HP.clone():null};
const toScr=(x,y,z)=>{PV.set(x,y,z).project(cam);return[(PV.x+1)/2*innerWidth,(1-PV.y)/2*innerHeight,PV.z<1]};
const pan=(dx,dy)=>{const k=V.d*Math.tan(cam.fov*Math.PI/360)*2/innerHeight,c=Math.cos(V.yaw),s=Math.sin(V.yaw),y=k/Math.sin(V.p);V.x-=dx*c*k+dy*y*s;V.z-=-dx*s*k+dy*y*c;V.x=clamp(V.x,ZNX[0],ZNX[1]);V.z=clamp(V.z,ZNZ[0]+10,ZNZ[1])};
function camera(dt){V.dd=(V.dd||V.d)+(V.d-(V.dd||V.d))*Math.min(1,dt*9);const d=V.dd,h=Math.cos(V.p)*d;cam.position.set(V.x+Math.sin(V.yaw)*h,Math.sin(V.p)*d,V.z+Math.cos(V.yaw)*h);if(!still&&shake>.01){const s=shake*shake*.26;cam.position.x+=rnd(-s,s);cam.position.y+=rnd(-s,s);cam.position.z+=rnd(-s,s)}shake*=Math.exp(-dt*3.2);cam.lookAt(V.x,0,V.z);cam.updateMatrixWorld();
  const e=clamp(d*.72,38,230),o=sun.shadow.camera,tx=e*2/3072;if(o.right!=e){o.left=o.bottom=-e;o.right=o.top=e;o.near=20;o.far=720;o.updateProjectionMatrix()}const X=Math.round(V.x/tx/8)*tx*8,Z=Math.round(V.z/tx/8)*tx*8;sun.target.position.set(X,0,Z);sun.position.set(X,0,Z).addScaledVector(SD,320);U.sun.value.copy(SD).transformDirection(cam.matrixWorldInverse)}

